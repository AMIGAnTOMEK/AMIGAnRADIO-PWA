'use strict';
// Finite look-ahead scheduling of PCM from the independent mpg123 WebAssembly decoder.
// No HTMLMediaElement is created here. Fetch still requires HTTPS and valid CORS.
(function(){
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function deadline(p,ms,label){
  let timer;
  return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label)),ms);})]).finally(()=>clearTimeout(timer));
 }
 // Continuous headroom and soft knee: no discontinuous block gain.
 function shapePCM078(x){const v=x*0.78,a=Math.abs(v);return a<=0.85?v:Math.sign(v)*(0.85+0.13*Math.tanh((a-0.85)/0.13));}
 class AmigaWasmStream {
  constructor(context,log,engine='legacy',options={}){
   this.ctx=context;this.log=log;this.input=context.createGain();
   this.controller=new AbortController();this.nodes=new Set();this.stopped=false;
   this.reader=null;this.next=0;this.decoder=null;this.ready=false;this.engine=engine;this.worklet=null;this.paused=false;this.options=options;this.codec='mp3';
  }
  pause(){this.paused=true;this.input.gain.value=0;}
  async waitWhilePaused(){while(this.paused&&!this.stopped)await sleep(250);this.check();}
  stop(){
   if(this.stopped)return;this.stopped=true;this.controller.abort();
   if(this.reader)this.reader.cancel().catch(()=>{});
   for(const node of this.nodes){try{node.stop();node.disconnect();}catch{}}
   this.nodes.clear();if(this.worklet){try{this.worklet.port.postMessage({clear:true});this.worklet.port.close();this.worklet.disconnect();}catch{}this.worklet=null;}try{this.input.disconnect();}catch{}
  }
  check(){if(this.stopped)throw new DOMException('Sesja anulowana','AbortError');}
  async run(url,resume,connect,onPlaying,onBuffering){
   let decoder,compiled=false,played=false,bytes=0,total=0,peak=0,rate=0,channels=0,gaps=0,errors=0;
   let lastLog=performance.now(),lastPCM=performance.now(),contextSuspendedAt=0;
   let buffering=false,normalizedPeak=0,normalizedBlocks=0,invalidSamples=0;
   const pending=[];let pendingFrames=0;
   // Interval diagnostics: distinguish starvation, slow decoding and audio-clock stalls.
   let minBuffer=Infinity,maxReadMs=0,maxDecodeMs=0,maxFlushMs=0,maxNodes=0;
   let clockWall=performance.now(),clockAudio=this.ctx.currentTime;
   const observe=()=>{if(played){minBuffer=Math.min(minBuffer,Math.max(0,this.next-this.ctx.currentTime));maxNodes=Math.max(maxNodes,this.nodes.size);}};
   const maxBuffer=Math.max(2.7,Math.min(12,Number(this.options.bufferSeconds)||2.7));
   const flush=()=>{
    if(!pendingFrames)return;
    observe();const flushStarted=performance.now();
    const buffer=this.ctx.createBuffer(channels,pendingFrames,rate);
    for(let c=0;c<channels;c++){let offset=0;const out=buffer.getChannelData(c);for(const data of pending){out.set(data[c]||data[0],offset);offset+=data[0].length;}}
    const now=this.ctx.currentTime;
    if(!this.next||this.next<now+0.03){
     // Fade in only at a real discontinuity, not every contiguous PCM block.
     const n=Math.min(buffer.length,Math.round(rate*0.012));for(let c=0;c<channels;c++){const d=buffer.getChannelData(c);for(let j=0;j<n;j++)d[j]*=j/Math.max(1,n-1);}
     if(this.next){gaps++;this.log('WASM_UNDERRUN','count='+gaps);}
     this.next=now+0.85;
    }
    const begin=this.next;
    if(this.worklet){
     const outRate=this.ctx.sampleRate,first=Math.round(begin*outRate),frames=Math.max(1,Math.round(pendingFrames*outRate/rate));
     const data=Array.from({length:channels},(_,c)=>{
      const input=buffer.getChannelData(c),out=new Float32Array(frames);
      for(let j=0;j<frames;j++){const pos=j*rate/outRate,i=Math.min(input.length-1,Math.floor(pos)),k=Math.min(input.length-1,i+1);out[j]=input[i]+(input[k]-input[i])*(pos-i);}
      return out;
     });
     this.worklet.port.postMessage({first,data},data.map(x=>x.buffer));this.next=(first+frames)/outRate;
    }else{
     const node=this.ctx.createBufferSource();node.buffer=buffer;node.connect(this.input);
     this.next+=buffer.duration;this.nodes.add(node);
     node.onended=()=>{this.nodes.delete(node);try{node.disconnect();}catch{}};
     node.start(begin);
    }
    pending.length=0;pendingFrames=0;
    maxFlushMs=Math.max(maxFlushMs,performance.now()-flushStarted);observe();
   };
   try{
    this.codec=this.options.allowAAC&&this.options.knownCodec==='aac'?'aac':'mp3';
    const makeDecoder=codec=>{
     const C=codec==='aac'?window['aac-decoder']?.AACDecoder:window['mpg123-decoder']?.MPEGDecoder;
     if(!C||typeof WebAssembly==='undefined')throw Error('Dekoder WASM '+codec+' niedostępny');
     return codec==='aac'?new C():new C({enableGapless:false});
    };
    decoder=makeDecoder(this.codec);this.decoder=decoder;
    // Free only after compilation (even when initialization times out).
    const ready=decoder.ready.then(()=>{compiled=true;});
    ready.catch(()=>{});
    await deadline(Promise.all([resume,ready]),8000,'Timeout uruchamiania AudioContext/WASM');
    this.check();this.log('WASM_READY','context='+this.ctx.state);
    if(this.engine==='B'){
     if(!this.ctx.audioWorklet||typeof AudioWorkletNode==='undefined')throw Error('AudioWorklet niedostępny');
     await deadline(this.ctx.audioWorklet.addModule(new URL('pcm-worklet.js',location.href).href),8000,'AudioWorklet timeout');
     this.check();
     this.worklet=new AudioWorkletNode(this.ctx,'amiga-pcm-player',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});
     this.worklet.connect(this.input);this.log('IOS_WORKLET_READY','sampleRate='+this.ctx.sampleRate);
    }
    let response;
    try{response=await deadline(fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:this.controller.signal}),10000,'Timeout HTTP');}
    catch(e){this.controller.abort();throw e;}
    this.check();
    const mime=response.headers.get('content-type')||'';
    this.log('WASM_HTTP','status='+response.status+'; mime='+mime);
    if(!response.ok||!response.body)throw Error('HTTP '+response.status+' / brak strumienia');
    const isAAC=/^audio\/(aac|aacp|x-aac)(?:[;\s]|$)/i.test(mime);
    if(isAAC&&!this.options.allowAAC)throw Error('Format nieobsługiwany: '+mime);
    if(mime&&!isAAC&&!/audio\/(mpeg|mp3|x-mpeg|mpeg3|mpg)(?:[;\s]|$)|application\/octet-stream/i.test(mime))throw Error('Format nieobsługiwany: '+mime);
    const actualCodec=isAAC?'aac':mime&&/audio\/(mpeg|mp3|x-mpeg|mpeg3|mpg)(?:[;\s]|$)/i.test(mime)?'mp3':this.codec;
    if(actualCodec!==this.codec){
     decoder.free();decoder=null;compiled=false;this.codec=actualCodec;
     decoder=makeDecoder(this.codec);this.decoder=decoder;
     const readyNew=decoder.ready.then(()=>{compiled=true;});readyNew.catch(()=>{});
     await deadline(readyNew,8000,'Timeout dekodera '+this.codec);
     this.check();
    }
    if(this.codec==='aac')this.log('WASM_AAC_READY','ADTS/ADIF');
    if(Number(response.headers.get('icy-metaint')||0)>0)throw Error('Strumień zawiera wtrącone metadane ICY');
    this.reader=response.body.getReader();
    connect();lastPCM=performance.now();
    while(!this.stopped){
     if(this.paused)await this.waitWhilePaused();
     while(this.next-this.ctx.currentTime>maxBuffer||this.ctx.state!=='running'){
      this.check();if(this.paused)await this.waitWhilePaused();
      if(this.ctx.state!=='running'){
       if(!contextSuspendedAt)contextSuspendedAt=performance.now();
       if(performance.now()-contextSuspendedAt>15000)throw Error('AudioContext wstrzymany przez system');
      }else contextSuspendedAt=0;
      await sleep(80);
     }
     let packet;const readStarted=performance.now();observe();
     try{packet=await deadline(this.reader.read(),12000,'Timeout danych MP3');}
     catch(e){this.controller.abort();throw e;}
     this.check();if(this.paused)await this.waitWhilePaused();
     maxReadMs=Math.max(maxReadMs,performance.now()-readStarted);observe();
     if(packet.done)throw Error('Strumień zakończony');
     if(!packet.value?.length)continue;
     // Small feed blocks bound synchronous decoding and decoded PCM allocations.
     for(let offset=0;offset<packet.value.length;offset+=8192){
      this.check();
      if(this.paused)await this.waitWhilePaused();
      while(this.next-this.ctx.currentTime>maxBuffer){this.check();if(this.paused)await this.waitWhilePaused();if(this.ctx.state!=='running'){if(this.engine==='legacy'&&!this.options.bufferSeconds)throw Error('AudioContext wstrzymany');if(!contextSuspendedAt)contextSuspendedAt=performance.now();if(performance.now()-contextSuspendedAt>15000)throw Error('AudioContext wstrzymany przez system');}else contextSuspendedAt=0;await sleep(60);}
      const chunk=packet.value.subarray(offset,offset+8192);bytes+=chunk.length;
      observe();const decodeStarted=performance.now();
      const decoded=this.codec==='aac'?await decoder.decode(chunk):decoder.decode(chunk);
      maxDecodeMs=Math.max(maxDecodeMs,performance.now()-decodeStarted);observe();
      if(this.codec==='aac')this.check();
      errors+=decoded.errors?.length||0;
      if(!decoded.samplesDecoded){
       if(performance.now()-lastPCM>12000||(!total&&bytes>262144))throw Error('Brak zdekodowanych próbek MP3');
       continue;
      }
      const n=decoded.samplesDecoded,r=decoded.sampleRate,c=decoded.channelData.length;
      if(!Number.isInteger(n)||n<1||!Number.isFinite(r)||r<8000||r>192000||c<1||c>2||decoded.channelData.some(x=>x.length<n))throw Error('Nieprawidłowy format PCM');
      if(pendingFrames&&(r!==rate||c!==channels))flush();
      rate=r;channels=c;
      const data=decoded.channelData.map(x=>x.slice(0,n));
      let blockPeak=0;
      for(const ch of data)for(let j=0;j<ch.length;j++){if(!Number.isFinite(ch[j])){ch[j]=0;invalidSamples++;}blockPeak=Math.max(blockPeak,Math.abs(ch[j]));}
      peak=Math.max(peak,blockPeak);
      if(this.options.normalizePCM){
       normalizedBlocks++;for(const ch of data)for(let j=0;j<ch.length;j++){ch[j]=shapePCM078(ch[j]);normalizedPeak=Math.max(normalizedPeak,Math.abs(ch[j]));}
      }else normalizedPeak=Math.max(normalizedPeak,blockPeak);
      pending.push(data);pendingFrames+=n;total+=n;lastPCM=performance.now();
      if(pendingFrames>=rate*0.18)flush();
      if(!played&&peak>0.0001&&this.next-this.ctx.currentTime>0.4){
       played=true;clockWall=performance.now();clockAudio=this.ctx.currentTime;observe();this.hasPCM078=true;this.log('WASM_PCM_CONFIRMED',JSON.stringify({rate,channels,samples:total,peak,normalizedPeak,normalizedBlocks,invalidSamples,bytes,errors,codec:this.codec}));onPlaying();
      }
      if(!played&&total>rate*12)throw Error('Dekoder zwraca ciszę');
      if(played&&this.options.heartbeat)this.options.heartbeat();
      if(played){const low=this.next-this.ctx.currentTime<0.08;if(low!==buffering){buffering=low;onBuffering(low);}}
      if(performance.now()-lastLog>=15000){
       lastLog=performance.now();observe();
       this.log('WASM_STATS',JSON.stringify({rate,channels,samples:total,peak,normalizedPeak,normalizedBlocks,invalidSamples,bytes,errors,codec:this.codec,gaps,bufferSec:Math.max(0,this.next-this.ctx.currentTime),
        minObservedBufferSec:Number.isFinite(minBuffer)?+minBuffer.toFixed(3):null,maxReadMs:Math.round(maxReadMs),maxDecodeMs:Math.round(maxDecodeMs),maxFlushMs:Math.round(maxFlushMs),maxNodes,
        wallElapsedSec:+((lastLog-clockWall)/1000).toFixed(3),audioElapsedSec:+(this.ctx.currentTime-clockAudio).toFixed(3),context:this.ctx.state}));
       minBuffer=Infinity;maxReadMs=0;maxDecodeMs=0;maxFlushMs=0;maxNodes=0;clockWall=lastLog;clockAudio=this.ctx.currentTime;
      }
     }
    }
   }finally{
    this.stop();
    if(decoder){
     if(compiled){try{decoder.free();}catch{}}
     else decoder.ready.then(()=>decoder.free()).catch(()=>{});
    }
    this.decoder=null;
   }
  }
 }
 window.AmigaWasmStream=AmigaWasmStream;
})();
