'use strict';
class AmigaPCMPlayer extends AudioWorkletProcessor {
 constructor(){
  super();this.queue=[];
  this.port.onmessage=({data:m})=>{
   if(m.clear){this.queue.length=0;return;}
   if(!Number.isSafeInteger(m.first)||!m.data?.[0]?.length)return;
   this.queue.push({first:m.first,data:m.data,end:m.first+m.data[0].length});
  };
 }
 process(inputs,outputs){
  const out=outputs[0];if(!out?.length)return true;
  const start=currentFrame,end=start+out[0].length;
  for(const channel of out)channel.fill(0);
  while(this.queue.length&&this.queue[0].end<=start)this.queue.shift();
  for(const block of this.queue){
   if(block.first>=end)break;
   const lo=Math.max(start,block.first),hi=Math.min(end,block.end);
   if(hi<=lo)continue;
   for(let c=0;c<out.length;c++){
    const source=block.data[c]||block.data[0];
    out[c].set(source.subarray(lo-block.first,hi-block.first),lo-start);
   }
  }
  while(this.queue.length&&this.queue[0].end<=end)this.queue.shift();
  return true;
 }
}
registerProcessor('amiga-pcm-player',AmigaPCMPlayer);
