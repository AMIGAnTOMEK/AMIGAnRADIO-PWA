'use strict';
const APP_BUILD='__BUILD_SHA__';
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('amiganradio.'+k))??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem('amiganradio.'+k,JSON.stringify(v))}catch{}};
const FREQ=[31,62,125,250,500,1000,2000,4000,8000,16000], LABELS=['PRE','31','62','125','250','500','1k','2k','4k','8k','16k'];
const PRESETS={'Neutralny':[0,0,0,0,0,0,0,0,0,0],'Rock':[5,4,2,0,-2,-1,2,4,5,4],'Pop':[-1,1,3,4,2,0,-1,-1,1,2],'Jazz':[3,2,1,2,-1,-1,0,2,3,4],'Klasyka':[4,3,2,1,0,0,1,2,3,4],'Dance':[6,5,2,0,0,-2,-1,2,4,5],'Elektroniczna':[5,4,1,-1,-2,1,2,3,4,4],'Wzmocnienie basów':[6,6,4,2,0,0,0,0,0,0],'Wysokie tony':[0,0,0,0,0,0,2,4,5,6],'Wokal':[-3,-2,-1,2,4,4,3,1,0,-1],'Loudness':[6,5,3,1,0,0,1,3,5,6]};
const flat=()=>({enabled:false,preamp:0,bands:Array(10).fill(0),preset:'Neutralny'});
// Results from the device logs (PLAYING, not necessarily PCM verified).
const SEED_MODES={"http://audio.radiownet.pl:8000/stream":"dsp","https://online.nasze.fm:8443/stream":"dsp","https://an03.cdn.eurozet.pl/ANTCOV.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTGRE.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTPOL.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTMAK.mp3":"dsp","https://an03.cdn.eurozet.pl/ANTUNP.mp3":"dsp","https://an01.cdn.eurozet.pl/ANTBAL.mp3":"dsp","https://an05.cdn.eurozet.pl/ANTHAR.mp3":"dsp","https://stream2.nadaje.com:11141/rdc":"dsp","https://stream.weekendfm.pl/weekendfm_najlepsza":"direct","https://www.radioexpress.pl/stream1":"dsp","https://radio.afera.com.pl/afera128.mp3":"dsp","https://rs6-krk2.rmfstream.pl/rmf_2010":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_nostalgia":"dsp","https://rs102-krk-cyfronet.rmfstream.pl/rmf_chillout":"dsp","https://rs6-krk2.rmfstream.pl/rmf_dance":"dsp","https://rs6-krk2.rmfstream.pl/rmf_4":"dsp","http://195.150.20.242:8000/rmf_fitness":"dsp","https://rs6-krk2.rmfstream.pl/rmf_fitness_rock":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_funk":"dsp","https://rs6-krk2.rmfstream.pl/rmf_gamemusic":"dsp","https://rs201-krk-cyfronet.rmfstream.pl/rmf_gold":"dsp","http://rmfstream2.interia.pl:8000/rmf_hard_heavy":"dsp","http://rmfstream1.interia.pl:8000/rmf_hip_hop":"dsp","http://rmfstream2.interia.pl:8000/rmf_hot_new":"dsp","http://195.150.20.5:8000/rmf_koledy":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_latino":"dsp","https://rs6-krk2.rmfstream.pl/rmf_love":"dsp","https://rs6-krk2.rmfstream.pl/rmf_muzyka_klasyczna":"dsp","https://rs9-krk2-cyfronet.rmfstream.pl/NIEZAPOMNIANEMELODIE":"dsp","https://rs201-krk-cyfronet.rmfstream.pl/rmf_party":"dsp","https://rs103-krk-cyfronet.rmfstream.pl/rmf_piosenka_filmowa":"dsp","https://rs101-krk.rmfstream.pl/rmf_piosenka_literacka":"dsp","https://rs203-krk-cyfronet.rmfstream.pl/rmf_polska_prywatka":"dsp","https://rs6-krk2.rmfstream.pl/rmf_polski_rock":"dsp","http://rmfstream1.interia.pl:8000/rmf_polskie_przeboje":"dsp","https://rs6-krk2.rmfstream.pl/rmf_prl":"dsp","https://rs203-krk.rmfstream.pl/rmf_relaks":"dsp","https://rs203-krk.rmfstream.pl/rmf_smooth_jazz":"dsp","https://rs101-krk-cyfronet.rmfstream.pl/rmf_szanty":"dsp","https://rs6-krk2.rmfstream.pl/rmf_w_pracy":"dsp","https://ic2.smcdn.pl/6140-1.mp3":"dsp","https://waw.ic.smcdn.pl/6030-1.mp3":"dsp","https://waw.ic.smcdn.pl/6190-1.mp3":"dsp","https://waw.ic.smcdn.pl/6040-1.mp3":"dsp","https://waw.ic.smcdn.pl/5380-1.mp3":"dsp","https://waw.ic.smcdn.pl/6070-1.mp3":"dsp","https://waw.ic.smcdn.pl/6010-1.mp3":"dsp","https://waw.ic.smcdn.pl/6090-1.mp3":"dsp","https://waw.ic.smcdn.pl/2980-1.mp3":"dsp","https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5":"dsp","https://stream.rcs.revma.com/umvz3dg5072vv":"dsp","http://stream1.radiopik.pl:9004/;":"dsp","http://sn500.wiara.pl:8000/;":"dsp","https://sluchaj.radiorodzina.pl/RadioRodzinaWroclawLIVE.mp3":"dsp","http://stream.v4.radiovictoria.pl:8176/;":"dsp","https://ssl-1.radiohost.pl:9162/;":"dsp","https://sluchaj.link:5443/wasze":"dsp","https://stream4.nadaje.com:8309/ostrowiec":"dsp","https://stream.rcs.revma.com/q18ty3qhwzzuv":"dsp","https://stream.rcs.revma.com/cvswvmyewzzuv":"dsp","https://stream.rcs.revma.com/0004tehdxzzuv":"dsp","http://online.jard.pl:8744/jard1":"dsp","http://shot4.inten.pl:8888/rcfm.mp3":"dsp","http://62.133.128.22:8000/;":"dsp","http://65.ip-51-77-59.eu:8100/stream.mp3":"dsp","https://stream4.nadaje.com:15275/live":"dsp","https://stream.radio7.pl:443/radio7.mp3":"dsp","https://sluchaj2.radiopark.biz.pl:8443/tpsapp":"dsp","https://s1.slotex.pl:7358/;":"dsp","https://stream.radioimperium.pl:8443/stream":"dsp","https://srv1.streamradiowy.eu/radio90":"dsp","https://play.radiofest.pl:8443/fest":"dsp","https://streaming.g-news.pl/radio/8050/leliwa":"dsp","https://s1.slotex.pl:7446/;":"dsp","https://stream2.prw.pl:8001/radioram":"dsp","https://stream.rcs.revma.com/zbq79057xd3vv":"dsp","https://streaming.g-news.pl:8030/fr1":"dsp","https://stream4.nadaje.com:8625/mcradio":"dsp","https://rs103-krk-cyfronet.rmfstream.pl/radio_gra":"dsp","http://stream.super.fm:8000/superfm.mp3":"dsp","https://sluchaj2.radiopark.biz.pl:8443/twojapolskastacja":"dsp","https://sluchaj.link:5443/popradio":"dsp","http://streaming.inten.pl:8022/bonton.mp3":"dsp","https://srv0.streamradiowy.eu/radioalex?1797150692":"dsp","http://streams.radio90.pl:8000/jura_128kbps_stereo.mp3":"dsp","https://play.strefa.fm:8443/strefa.mp3":"dsp","http://media.aniolbeskidow.pl:22000/aniolbeskidow":"dsp","http://oxr85.internetdsl.tpnet.pl:8000/;":"dsp","http://stream3.nadaje.com:8028/radiooko":"dsp","https://stream1.dabcom.pl/rdn_mpl":"dsp","https://streaming.radio5.com.pl:8888/bayerfm":"dsp","https://stream.rcs.revma.com/yxv344rra2zuv":"dsp","https://ssl-1.radiohost.pl:8018/stream":"dsp","http://stream.trendyradio.pl:8000/h":"dsp","http://mp3.polskieradio.pl:8902/;":"dsp","https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01":"dsp","https://an02.cdn.eurozet.pl/ant-web.mp3":"dsp","http://mp3.polskieradio.pl:8904/;":"dsp","https://n05-eu3.rcs.revma.com/uwey4ye0gfcwv?rj-ttl=5&rj-tok=AAABohKHLLUAtso1eAP2GGaJ7w&n=81edfcdf728f0d808210":"dsp","https://zt.cdn.eurozet.pl/ZETHIT.mp3":"dsp","http://stream3.polskieradio.pl:8900/;":"dsp","http://mp3.polskieradio.pl:8906/;":"dsp","https://rs6-krk2.rmfstream.pl/rmf_fm":"dsp","https://waw.ic.smcdn.pl/4070-1.mp3":"dsp","https://radiostream.pl/tuba8914-1.mp3":"dsp","https://waw.ic.smcdn.pl/2070-1.mp3":"dsp","https://stream3.nadaje.com:9117/radiokrakow":"dsp","https://waw.ic.smcdn.pl/3990-1.mp3":"dsp","https://rs203-krk.rmfstream.pl/rmf_classic":"dsp","https://waw.ic.smcdn.pl/1070-1.mp3":"dsp","https://ml.cdn.eurozet.pl/mel-net.mp3":"dsp","http://stream3.polskieradio.pl:8918/;":"dsp","https://rs103-krk.rmfstream.pl/rmf_maxxx":"dsp","https://radiostream.pl/tuba10-1.mp3":"dsp","https://radiostream.pl/tuba139-1.mp3":"dsp","https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0":"dsp","https://stream.rcs.revma.com/ypqt40u0x1zuv":"dsp","https://radiostream.pl/tuba9000-1.mp3":"dsp","https://rs101-krk.rmfstream.pl/50S":"dsp","http://195.150.20.5:8000/rmf_70s":"dsp","https://rs9-krk2-cyfronet.rmfstream.pl/80S":"dsp","https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":"dsp","http://31.192.216.5:8000/rmf_90s":"dsp","https://rs6-krk2.rmfstream.pl/rmf_90s_dance":"dsp","https://rs6-krk2.rmfstream.pl/rmf_2000":"dsp"};
const PREFERRED_DSP={"https://an03.cdn.eurozet.pl/ANTCOV.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTCOV.mp3","https://an03.cdn.eurozet.pl/ANTGRE.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTGRE.mp3","https://an03.cdn.eurozet.pl/ANTPOL.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTPOL.mp3","https://an03.cdn.eurozet.pl/ANTMAK.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTMAK.mp3","https://an03.cdn.eurozet.pl/ANTUNP.mp3":"https://a.tunzilla.com/http://an03.cdn.eurozet.pl/ANTUNP.mp3","https://an01.cdn.eurozet.pl/ANTBAL.mp3":"https://a.tunzilla.com/http://an01.cdn.eurozet.pl/ANTBAL.mp3","https://an05.cdn.eurozet.pl/ANTHAR.mp3":"https://a.tunzilla.com/http://an05.cdn.eurozet.pl/ANTHAR.mp3","https://radio.afera.com.pl/afera128.mp3":"https://a.tunzilla.com/http://radio.afera.com.pl/afera128.mp3","https://an02.cdn.eurozet.pl/ant-web.mp3":"https://n-4-2.dcs.redcdn.pl/sc/o2/Eurozet/live/antyradio.livx?audio=5","https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01":"https://r.dcs.redcdn.pl/sc/o2/Eurozet/live/audio.livx?audio=5","http://mp3.polskieradio.pl:8902/;":"https://stream12.polskieradio.pl/pr2/pr2.sdp/playlist.m3u8","http://audio.radiownet.pl:8000/stream":"https://a.tunzilla.com/http://audio.radiownet.pl:8000/stream","https://stream2.nadaje.com:11141/rdc":"https://a.tunzilla.com/http://stream2.nadaje.com:11140/rdc","https://www.radioexpress.pl/stream1":"https://stream.rcs.revma.com/yx6cub73kwzuv","http://mp3.polskieradio.pl:8904/;":"https://stream13.polskieradio.pl/pr3/pr3.sdp/playlist.m3u8","https://zt.cdn.eurozet.pl/ZETHIT.mp3":"https://zt.cdn.eurozet.pl/ZETHIT.mp3","http://stream3.polskieradio.pl:8900/;":"https://stream11.polskieradio.pl/pr1/pr1.sdp/playlist.m3u8","http://mp3.polskieradio.pl:8906/;":"https://stream14.polskieradio.pl/pr4/pr4.sdp/playlist.m3u8","https://rs6-krk2.rmfstream.pl/rmf_fm":"https://rs6-krk2.rmfstream.pl/rmf_fm","https://waw.ic.smcdn.pl/4070-1.mp3":"https://waw.ic.smcdn.pl/4070-1.mp3","https://radiostream.pl/tuba8914-1.mp3":"https://radiostream.pl/tuba8914-1.mp3","https://waw.ic.smcdn.pl/2070-1.mp3":"https://waw.ic.smcdn.pl/2070-1.mp3","https://stream3.nadaje.com:9117/radiokrakow":"https://stream3.nadaje.com:9117/radiokrakow","https://waw.ic.smcdn.pl/3990-1.mp3":"https://waw.ic.smcdn.pl/3990-1.mp3","https://rs203-krk.rmfstream.pl/rmf_classic":"https://rs203-krk.rmfstream.pl/rmf_classic","https://waw.ic.smcdn.pl/1070-1.mp3":"https://waw.ic.smcdn.pl/1070-1.mp3","https://ml.cdn.eurozet.pl/mel-net.mp3":"https://ml.cdn.eurozet.pl/mel-net.mp3","http://stream3.polskieradio.pl:8918/;":"https://stream10.polskieradio.pl/prk/rdk.sdp/playlist.m3u8","https://rs103-krk.rmfstream.pl/rmf_maxxx":"https://rs103-krk.rmfstream.pl/rmf_maxxx","https://radiostream.pl/tuba10-1.mp3":"https://radiostream.pl/tuba10-1.mp3","https://radiostream.pl/tuba139-1.mp3":"https://radiostream.pl/tuba139-1.mp3","https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0":"https://n-11-26.dcs.redcdn.pl/sc/o2/radio357/live/radio357_pr.livx?preroll=0","https://stream.rcs.revma.com/ypqt40u0x1zuv":"https://stream.rcs.revma.com/ypqt40u0x1zuv","https://radiostream.pl/tuba9000-1.mp3":"https://radiostream.pl/tuba9000-1.mp3","https://rs101-krk.rmfstream.pl/50S":"https://rs101-krk.rmfstream.pl/50S","http://195.150.20.5:8000/rmf_70s":"https://rs6-krk2.rmfstream.pl/rmf_70s","https://rs9-krk2-cyfronet.rmfstream.pl/80S":"https://rs9-krk2-cyfronet.rmfstream.pl/80S","https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco":"https://rs202-krk-cyfronet.rmfstream.pl/rmf_80s_disco","http://31.192.216.5:8000/rmf_90s":"https://rs6-krk2.rmfstream.pl/rmf_90s","https://rs6-krk2.rmfstream.pl/rmf_90s_dance":"https://rs6-krk2.rmfstream.pl/rmf_90s_dance","https://rs6-krk2.rmfstream.pl/rmf_2000":"https://rs6-krk2.rmfstream.pl/rmf_2000"};
// Unverified alternatives are restricted to explicit DSP tests.
const DSP_TRIAL_URLS={"https://stream.weekendfm.pl/weekendfm_najlepsza":["https://stream.weekendfm.pl/weekendfm_najlepsza?amigan_dsp=1","https://stream.weekendfm.pl/weekendfm_najlepsza.aac","https://stream.weekendfm.pl/weekendfm_dobra.aac"]};
const SLOW_NAMES=new Set(['Radio Wnet','Polskie Radio PiK','Radio Centrum','Radio Fara','Twoje Radio','Nasze Radio','Radio dla Ciebie - RDC','Trendy Radio']);
let dspChecks=read('dspChecks',{});if(!dspChecks||typeof dspChecks!=='object'||Array.isArray(dspChecks))dspChecks={};
let playbackLog=read('playbackLog',[]);if(!Array.isArray(playbackLog))playbackLog=[];
function logAttempt(s,url,cors,attempt,started,result,detail=''){playbackLog.push({time:new Date().toISOString(),version:'0.1.19',station:s.name,url,mode:cors?'DSP':'bez DSP',attempt,ms:Math.round(performance.now()-started),result,detail});playbackLog=playbackLog.slice(-250);write('playbackLog',playbackLog);}
let eq=read('eq',flat()),custom=read('custom',{}),stations=[],fav=new Set(),current=null,tab='all',shuffle=read('shuffle',false),volume=Number(read('volume',80)),editTarget=null;
let alternatives={},goodStreams=read('goodStreams',{}),goodModes=read('goodModes',{}),hls=null,retryPlan=null;
let retryDirect=false,ctx=null,graph=null,audio=null,seq=0,mode='stop',installPrompt=null,updateReg=null,toastTimer=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function safeUrl(s){try{let u=new URL(s);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}}
function parsePlaylist(text){let list=[],favorites=[],isFav=false,pending='';for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){const l=line.trim();if(!l)continue;if(l==='#FAVORITES'){isFav=true;continue}if(l.startsWith('#EXTINF:')){pending=l.slice(l.indexOf(',')+1);continue}if(l.startsWith('#'))continue;if(isFav){if(safeUrl(l))favorites.push(l);continue}let [name,url,flag,picon]=l.split('\t');if(!url&&safeUrl(l)){url=l;name=pending||new URL(l).hostname;pending=''}if(safeUrl(url)&&name&&!list.some(s=>s.url===url))list.push({name,url,picon:picon||'',favorite:flag==='1'});}return {list,favorites:[...new Set([...favorites,...list.filter(s=>s.favorite).map(s=>s.url)])]}}
function saveList(){write('stations',stations);write('favorites',[...fav])}
function icon(s){return s&&s.picon?'picons/'+encodeURIComponent(s.picon):'icon.png'}
function notify(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,5000)}
function stationMode(s){
 const state=dspChecks[s.url];
 const baseline=SEED_MODES[s.url]||'unknown';
 if(state?.confirmed)return 'dsp';
 // A newly published, proven replacement supersedes old results for a different URL.
 if(PREFERRED_DSP[s.url]&&state?.url!==PREFERRED_DSP[s.url]&&state?.preferred!==PREFERRED_DSP[s.url])return 'dsp';
 if(state?.failed)return 'failed';
 if(state?.needs)return 'direct';
 const remembered=goodModes[s.url];
 if(remembered?.cors===false)return 'direct';
 // Preserve accepted earlier results; new stations require PCM, not merely PLAYING.
 if(baseline==='dsp')return 'dsp';
 if(state?.started||remembered?.cors===true)return 'pending';
 return baseline;
}
function needsDSP(s){return stationMode(s)!=='dsp'}
function recordDSP(s,url,confirmed,started=false,failed=false){
 dspChecks={...dspChecks,[s.url]:{url,confirmed,started,failed,needs:!confirmed&&!started&&!failed,preferred:PREFERRED_DSP[s.url]||null}};
 write('dspChecks',dspChecks);
}
function visibleStations(){return stations.filter(s=>tab==='test'?needsDSP(s):tab==='dsp'?stationMode(s)==='dsp':tab==='fav'?fav.has(s.url):true)}
function updateList(){let q=$('search').value.toLocaleLowerCase('pl'),out=document.createDocumentFragment();$('all').textContent='WSZYSTKIE ('+stations.length+')';$('favorites').textContent='★ ULUBIONE ('+fav.size+')';$('all').setAttribute('aria-pressed',tab==='all');$('favorites').setAttribute('aria-pressed',tab==='fav');$('dsp').textContent='DSP ('+stations.filter(s=>stationMode(s)==='dsp').length+')';$('dsp').setAttribute('aria-pressed',tab==='dsp');$('test').textContent='TESTY ('+stations.filter(needsDSP).length+')';$('test').setAttribute('aria-pressed',tab==='test');for(const s of visibleStations().filter(s=>s.name.toLocaleLowerCase('pl').includes(q))){let row=document.createElement('div');row.className='station'+(current?.url===s.url?' selected':'');row.setAttribute('role','listitem');let tune=document.createElement('button');tune.className='tune';let image=document.createElement('img');image.src=icon(s);image.alt='';image.loading='lazy';image.onerror=()=>{image.onerror=null;image.src='icon.png'};let label=document.createElement('span');label.textContent=s.name+(tab==='test'?({'failed':' · brak połączenia','unknown':' · niesprawdzona','direct':' · bez DSP','pending':' · DSP do potwierdzenia'}[stationMode(s)]||''):'');if(tab==='dsp')label.title=dspChecks[s.url]?.confirmed?'PCM potwierdzone':'Uruchomiono DSP; PCM do potwierdzenia';tune.append(image,label);tune.onclick=()=>start(s,false,null,0,tab==='test'||tab==='dsp');let star=document.createElement('button');star.className='star';star.textContent=fav.has(s.url)?'★':'☆';star.setAttribute('aria-label','Ulubione: '+s.name);star.setAttribute('aria-pressed',fav.has(s.url));star.onclick=()=>{fav.has(s.url)?fav.delete(s.url):fav.add(s.url);saveList();updateList()};row.append(tune,star);out.append(row)}$('stations').replaceChildren(out)}
function setStatus(message,state){$('status').textContent=message;mode=state;$('live').textContent=state==='play'?'LIVE':state==='loading'?'BUFOROWANIE':state==='pause'?'PAUZA':'STOP';$('play').classList.toggle('active',state==='play');$('pause').classList.toggle('active',state==='pause');if('mediaSession' in navigator){try{navigator.mediaSession.playbackState=state==='play'?'playing':state==='pause'?'paused':'none'}catch{}}}
function dispose(){if(audio)audio.onplaying=audio.onwaiting=audio.onpause=audio.onerror=audio.onended=null;if(hls){const instance=hls;hls=null;try{instance.destroy()}catch{}}if(audio){audio.onplaying=audio.onwaiting=audio.onpause=audio.onerror=audio.onended=null;audio.pause();audio.removeAttribute('src');audio.load();audio.remove();audio=null}if(graph){for(const node of graph.nodes){try{node.disconnect()}catch{}}graph=null}}
function createAudio(cors){let a=document.createElement('audio');a.preload='none';a.playsInline=true;a.setAttribute('playsinline','');if(cors)a.crossOrigin='anonymous';a.hidden=true;document.body.append(a);return a}
function ensureContext(){if(!ctx){let C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Web Audio niedostępne');ctx=new C()}return ctx.resume()}
function createGraph(a){const source=ctx.createMediaElementSource(a),pre=ctx.createGain(),filters=FREQ.map(f=>{let b=ctx.createBiquadFilter();b.type='peaking';b.frequency.value=Math.min(f,ctx.sampleRate*.48);b.Q.value=Math.SQRT2;return b}),lim=ctx.createDynamicsCompressor(),master=ctx.createGain(),split=ctx.createChannelSplitter(2),an=[ctx.createAnalyser(),ctx.createAnalyser()];let p=source;p.connect(pre);p=pre;for(const f of filters){p.connect(f);p=f}p.connect(lim);lim.threshold.value=-2;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.003;lim.release.value=.15;lim.connect(master);master.connect(ctx.destination);lim.connect(split);for(let i=0;i<2;i++){split.connect(an[i],i);an[i].fftSize=1024}graph={nodes:[source,pre,...filters,lim,master,split,...an],pre,filters,master,an,buffers:an.map(x=>new Float32Array(x.fftSize))};applyEq();applyVolume()}
function applyEq(){if(graph){const t=ctx.currentTime;graph.pre.gain.setTargetAtTime(eq.enabled?10**(eq.preamp/20):1,t,.02);graph.filters.forEach((f,i)=>f.gain.setTargetAtTime(eq.enabled&&FREQ[i]<ctx.sampleRate*.48?eq.bands[i]:0,t,.02))}write('eq',eq);$('eqEnabled').textContent=eq.enabled?'WŁ.':'WYŁ.';$('eqEnabled').setAttribute('aria-pressed',eq.enabled);$('presetLabel').textContent=eq.preset;document.querySelectorAll('.fader').forEach((el,i)=>{const v=i===0?eq.preamp:eq.bands[i-1];el.querySelector('input').value=v;el.querySelector('output').textContent=v>0?'+'+v:String(v)})}
function applyVolume(){volume=clamp(Number(volume)||0,0,100);$('volume').value=volume;$('volValue').textContent=volume+'%';$('knobPointer').style.transform='rotate('+(-135+volume*2.7)+'deg)';if(graph)graph.master.gain.setTargetAtTime(volume/100,ctx.currentTime,.02);else if(audio){try{audio.volume=volume/100}catch{}}write('volume',volume)}
function setDsp(text){$('dspStatus').textContent=text;$('format').textContent=graph?'— kbps · PCM '+(ctx.sampleRate/1000).toFixed(1)+' kHz · L/R':'— kbps · — kHz · —'}
function media(s){if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:s.name,artist:'AMIGAnRADIO',artwork:[{src:new URL(icon(s),location.href).href}]})}catch{}}}
// Preserve the original URL as the stable station and favourites key.
function streamCandidates(s,testDSP=false){
 const original=new URL(s.url);
 const key=s.name==='Radio Fara'&&/^https?:\/\/62\.133\.128\.22:8000\//.test(s.url)?'http://62.133.128.22:8000/;':s.url;
 const known=Object.prototype.hasOwnProperty.call(alternatives,key)&&Array.isArray(alternatives[key])?alternatives[key]:[];
 let primary=original.href;
 if(original.protocol==='http:'&&location.protocol==='https:'){
  if(/^\d+\.\d+\.\d+\.\d+$/.test(original.hostname)||original.hostname.startsWith('['))primary=null;
  else{original.protocol='https:';primary=original.href}
 }
 if((s.url.startsWith('http:')&&known.length)||(s.name==='Radio Fara'&&key==='http://62.133.128.22:8000/;'))primary=null;
 const sources=[PREFERRED_DSP[s.url],...(s.url.startsWith('http:')?known:[]),primary,...known].filter(u=>u&&safeUrl(u)&&(location.protocol!=='https:'||u.startsWith('https:')));
 const verified=dspChecks[s.url];
 const trials=(DSP_TRIAL_URLS[s.url]||[]).filter(u=>safeUrl(u)&&u.startsWith('https:'));
 if(verified?.confirmed&&trials.includes(verified.url))sources.unshift(verified.url);
 const last=Object.prototype.hasOwnProperty.call(goodStreams,s.url)?goodStreams[s.url]:null;
 const stable=[...new Set([...(verified?.confirmed&&sources.includes(verified.url)?[verified.url]:[]),PREFERRED_DSP[s.url],...(sources.includes(last)?[last]:[]),...sources].filter(Boolean))];
 return testDSP?[...new Set([...stable,...trials])]:stable;
}
function attachStream(a,url,engine='auto'){
 if(!/\.m3u8(?:$|[?#])/i.test(url)||(engine!=='hlsjs'&&a.canPlayType('application/vnd.apple.mpegurl'))){a.src=url;return}
 if(!window.Hls||!Hls.isSupported())throw Error('HLS niedostępny w tej przeglądarce');
 const instance=new Hls({enableWorker:true});hls=instance;
 instance.on(Hls.Events.ERROR,(_event,data)=>{if(data.fatal&&hls===instance&&audio===a)a.dispatchEvent(new Event('error'))});
 instance.loadSource(url);instance.attachMedia(a);
}
function playWithTimeout(a,timeout){
 let timer,onError;
 const failure=new Promise((_,reject)=>{onError=()=>reject(Error('Błąd strumienia'));a.addEventListener('error',onError,{once:true});timer=setTimeout(()=>reject(Error('Przekroczono czas połączenia')),timeout)});
 return Promise.race([Promise.resolve().then(()=>a.play()),failure]).finally(()=>{clearTimeout(timer);a.removeEventListener('error',onError)});
}
async function verifyPCM(id,ms=5000){
 const until=performance.now()+ms;let peak=0,positive=0;
 while(id===seq&&performance.now()<until){
  if(graph&&ctx?.state==='running'){
   let rms=0;
   for(let i=0;i<graph.an.length;i++){
    const b=graph.buffers[i];graph.an[i].getFloatTimeDomainData(b);
    let sum=0;for(const x of b)sum+=x*x;
    rms=Math.max(rms,Math.sqrt(sum/b.length));
   }
   peak=Math.max(peak,rms);
   if(rms>0.0001&&++positive>=3)return {ok:true,db:Math.round(20*Math.log10(peak))};
  }
  await new Promise(resolve=>setTimeout(resolve,150));
 }
 return {ok:false,db:peak>0?Math.round(20*Math.log10(peak)):null};
}
async function start(s,forceDirect=false,plan=null,index=0,testDSP=(tab==='test'||tab==='dsp')){
 if(!s)return;
 const id=++seq;retryDirect=false;retryPlan=null;dispose();current=s;write('last',s.url);
 $('stationName').textContent=s.name;$('stationIcon').src=icon(s);$('stationIcon').onerror=()=>{$('stationIcon').onerror=null;$('stationIcon').src='icon.png'};
 updateList();media(s);
 const directFirst=stationMode(s)==='direct'&&!testDSP;
 const sources=streamCandidates(s);
 const testSources=streamCandidates(s,true);
 const hlsAvailable=!!(window.Hls&&Hls.isSupported());
 const dspAttempts=url=>{
  const native={url,cors:true,engine:'auto'};
  if(!/\.m3u8(?:$|[?#])/i.test(url)||!hlsAvailable)return [native];
  const mse={url,cors:true,engine:'hlsjs'};
  return document.createElement('audio').canPlayType('application/vnd.apple.mpegurl')?[mse,native]:[mse];
 };
 const tries=plan||(testDSP&&!forceDirect?[...testSources.flatMap(dspAttempts),...sources.map(url=>({url,cors:false,engine:'auto'}))]:sources.flatMap(url=>{
  const remembered=goodModes[s.url];
  const modes=forceDirect?[false]:url===PREFERRED_DSP[s.url]?[true,false]:directFirst?[false,true]:stationMode(s)==='dsp'?[true,false]:remembered?.url===url&&typeof remembered.cors==='boolean'?[remembered.cors,!remembered.cors]:[true,false];
  return modes.flatMap(cors=>cors&&/\.m3u8(?:$|[?#])/i.test(url)&&hlsAvailable?dspAttempts(url):[{url,cors,engine:'auto'}]);
 }));
 if(!tries.length){logAttempt(s,s.url,false,0,performance.now(),'BLOCKED','Brak zweryfikowanego adresu HTTPS');setStatus('Brak bezpiecznego adresu HTTPS','stop');setDsp('DSP niedostępne.');notify('Stacja wymaga adresu HTTPS.');return}
 let lastError=null;
 for(let i=index;i<tries.length;i++){
  if(id!==seq)return;
  const {url,cors,engine='auto'}=tries[i];const started=performance.now();logAttempt(s,url,cors,i+1,started,'START',engine==='hlsjs'?'HLS.js / MSE':'');
  setStatus('Łączenie… '+(i+1)+'/'+tries.length,'loading');setDsp(cors?'Sprawdzanie dostępu do DSP…':'Próba bez DSP…');
  try{
   const a=audio=createAudio(cors);let resume;
   if(cors){resume=ensureContext();resume.catch(()=>{});createGraph(a)}else applyVolume();
   attachStream(a,url,engine);const known=goodStreams[s.url]===url;const playback=playWithTimeout(a,(testDSP&&s.name==='Weekend FM'&&(DSP_TRIAL_URLS[s.url]||[]).includes(url))?8000:(testDSP||SLOW_NAMES.has(s.name)||directFirst||url===PREFERRED_DSP[s.url])?12000:/\.m3u8(?:$|[?#])/i.test(url)?10000:known?8000:cors?4500:5500);
   if(resume)await Promise.all([playback,resume]);else await playback;
   if(id!==seq)return;
   if(cors&&testDSP){
    setStatus('Weryfikacja sygnału DSP…','loading');
    const signal=await verifyPCM(id);
    if(id!==seq)return;
    if(!signal.ok){logAttempt(s,url,true,i+1,started,'DSP_NO_SIGNAL','Brak potwierdzonego sygnału PCM w ciągu 5 s; możliwa cisza lub problem CORS');throw Error('Nie potwierdzono sygnału PCM')}
    logAttempt(s,url,true,i+1,started,'DSP_CONFIRMED','Rzeczywisty sygnał PCM; RMS do '+signal.db+' dBFS');
    recordDSP(s,url,true);
   }else if(!cors){recordDSP(s,url,false);}else if(!dspChecks[s.url]?.confirmed||dspChecks[s.url]?.url!==url){recordDSP(s,url,false,true);}
   goodStreams={...goodStreams,[s.url]:url};write('goodStreams',goodStreams);goodModes={...goodModes,[s.url]:{url,cors,engine}};write('goodModes',goodModes);logAttempt(s,url,cors,i+1,started,'PLAYING',engine==='hlsjs'?'HLS.js / MSE':'');updateList();
   setDsp(cors?'DSP / rzeczywiste poziomy PCM L/R':'Tryb bez DSP (CORS lub Web Audio).');
   const playing=()=>{if(id===seq)setStatus(cors?'Odtwarzanie · DSP':'Odtwarzanie · bez DSP','play')};playing();
   a.onwaiting=()=>{if(id===seq&&mode!=='pause')setStatus('Buforowanie…','loading')};a.onplaying=playing;
   const next=()=>{if(id===seq){logAttempt(s,url,cors,i+1,started,'INTERRUPTED',a.error?.message||'Strumień przerwany');delete goodModes[s.url];write('goodModes',goodModes);delete goodStreams[s.url];write('goodStreams',goodStreams);start(s,false,tries,i+1,testDSP)}};
   a.onerror=next;a.onended=next;
   if(cors&&!testDSP&&!dspChecks[s.url]?.confirmed){
    verifyPCM(id).then(signal=>{if(id===seq&&signal.ok&&audio===a){recordDSP(s,url,true);logAttempt(s,url,true,i+1,started,'DSP_CONFIRMED','Rzeczywisty sygnał PCM; RMS do '+signal.db+' dBFS');updateList()}}).catch(()=>{});
   }
   return;
  }catch(e){
   if(id!==seq)return;lastError=e;logAttempt(s,url,cors,i+1,started,'FAILED',e.name+': '+e.message+(audio?.error?' | media '+audio.error.code+' '+audio.error.message:''));dispose();
   if(e.name==='NotAllowedError'){retryDirect=!cors;retryPlan={plan:tries,index:i,testDSP};setStatus('Naciśnij ▶, aby odtworzyć','stop');setDsp('Oczekiwanie na potwierdzenie odtwarzania.');return}
  }
 }
 delete goodStreams[s.url];write('goodStreams',goodStreams);delete goodModes[s.url];write('goodModes',goodModes);
 recordDSP(s,s.url,false,false,true);updateList();setStatus('Brak połączenia ze stacją','stop');setDsp('DSP niedostępne.');notify('Sprawdzono dostępne adresy. '+(lastError?.message||'Strumień niedostępny.'));
}
function stop(){seq++;retryPlan=null;retryDirect=false;dispose();setStatus('Zatrzymano','stop');setDsp('DSP dostępne dla strumieni z CORS.')}
function pause(){if(audio){seq++;audio.pause();setStatus('Pauza','pause')}}
function play(){if(mode==='pause'||mode==='stop'||!audio){const p=retryPlan;start(current||visibleStations()[0],retryDirect,p?.plan||null,p?.index||0,p?.testDSP??(tab==='test'||tab==='dsp'))}}
function step(n){let visible=visibleStations();if(!visible.length&&tab==='all')visible=stations;if(!visible.length)return;let i=visible.findIndex(x=>x.url===current?.url);if(shuffle&&visible.length>1){let next;do{next=Math.floor(Math.random()*visible.length)}while(next===i);i=next}else i=i<0?(n<0?visible.length-1:0):(i+n+visible.length)%visible.length;start(visible[i])}
let smooth=[0,0];function meter(canvas,value,label){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;let g=c.createRadialGradient(w/2,h*.45,4,w/2,h*.45,w*.6);g.addColorStop(0,'#ffe7b0');g.addColorStop(1,'#c0883e');c.fillStyle=g;c.fillRect(0,0,w,h);const px=w/2,py=h*.90;function pt(db,r){let a=(-157+134*(db+40)/40)*Math.PI/180;return [px+Math.cos(a)*w*.45*r,py+Math.sin(a)*h*.72*r]}function line(a,b,col,width){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=col;c.lineWidth=width;c.stroke()}c.font='15px Arial';c.textAlign='center';for(let db=-40;db<=0;db+=2){let major=db%10===0;line(pt(db,major?.65:.74),pt(db,.84),db>=-5?'#a0271b':'#403022',major?2:1);if(major){const p=pt(db,1.01);c.fillStyle='#422b17';c.fillText(String(db),p[0],p[1]+4)}}c.font='bold 20px Arial';c.fillStyle='#432b17';c.fillText(label+' VU',px,h*.60);c.font='12px Arial';c.fillText('dBFS',px,h*.73);let tip=pt(-40+value*40,.88);line([px,py],tip,'#392b20',2.2);line(pt(-40+value*40,.70),tip,'#bc3928',2);c.beginPath();c.arc(px,py,8,0,Math.PI*2);c.fillStyle='#514134';c.fill()}
function tick(){for(let i=0;i<2;i++){let target=0;if(graph&&mode==='play'&&ctx.state==='running'){let b=graph.buffers[i];graph.an[i].getFloatTimeDomainData(b);let rms=Math.sqrt(b.reduce((s,v)=>s+v*v,0)/b.length);target=clamp((20*Math.log10(Math.max(1e-8,rms))+40)/40,0,1)}smooth[i]+=(target-smooth[i])*(target>smooth[i]?.34:.12);meter($(i===0?'leftMeter':'rightMeter'),smooth[i],i===0?'L':'R')}requestAnimationFrame(tick)}
function makeFaders(){LABELS.forEach((label,i)=>{let el=document.createElement('label');el.className='fader';let val=document.createElement('output'),input=document.createElement('input'),name=document.createElement('span');input.type='range';input.min=-12;input.max=12;input.step=.5;input.setAttribute('aria-label',label);name.textContent=label;input.oninput=()=>{if(i===0)eq.preamp=Number(input.value);else eq.bands[i-1]=Number(input.value);eq.preset='Własne';applyEq()};el.append(val,input,name);$('faders').append(el)});applyEq()}
function openPresets(){const el=$('presets');el.replaceChildren();for(const [name,settings] of [...Object.entries(PRESETS).map(([name,bands])=>[name,{enabled:true,preamp:0,bands,preset:name}]),...Object.entries(custom).map(([name,s])=>['★ '+name,s])]){let b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{eq=JSON.parse(JSON.stringify(settings));eq.enabled=true;applyEq();$('presetDialog').close()};el.append(b)}$('presetDialog').showModal()}
function editStation(s){editTarget=s;$('stationDialogTitle').textContent=s?'Edytuj stację':'Dodaj stację';$('editName').value=s?.name||'';$('editUrl').value=s?.url||'';$('stationDialog').showModal()}
function exportList(){let lines=['#AMIGAnRADIO-PLAYLIST',...stations.map(s=>[s.name.replace(/[\t\r\n]/g,' '),s.url,'0',s.picon||''].join('\t')),'#FAVORITES',...fav];let url=URL.createObjectURL(new Blob([lines.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download='AMIGAnRADIO-playlist.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function init(){makeFaders();applyVolume();try{const [playlistResponse,sourceResponse]=await Promise.all([fetch('default_playlist.csv'),fetch('stream-alternatives.json').catch(()=>null)]);if(!playlistResponse.ok)throw Error('Brak playlisty');if(sourceResponse?.ok){try{alternatives=await sourceResponse.json()}catch{alternatives={}}}const initial=parsePlaylist(await playlistResponse.text());if(!initial.list.length)throw Error('Pusta playlista');stations=read('stations',initial.list);fav=new Set(read('favorites',initial.favorites));current=visibleStations().find(s=>s.url===read('last',''))||null;if(current){$('stationName').textContent=current.name;$('stationIcon').src=icon(current)}updateList()}catch{notify('Nie udało się wczytać playlisty. Odśwież stronę.')}tick()}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('play').onclick=play;$('pause').onclick=pause;$('stop').onclick=stop;$('volume').oninput=e=>{volume=Number(e.target.value);applyVolume()};$('shuffle').setAttribute('aria-pressed',shuffle);$('shuffle').onclick=()=>{shuffle=!shuffle;write('shuffle',shuffle);$('shuffle').setAttribute('aria-pressed',shuffle)};
for(const [button,panel] of [['eqToggle','equalizer'],['listToggle','playlist']])$(button).onclick=()=>{$(panel).hidden=!$(panel).hidden;$(button).setAttribute('aria-expanded',!$(panel).hidden)};
$('search').oninput=updateList;$('dsp').onclick=()=>{tab='dsp';$('search').value='';updateList()};$('test').onclick=()=>{tab='test';$('search').value='';updateList()};$('all').onclick=()=>{tab='all';updateList()};$('favorites').onclick=()=>{tab='fav';updateList()};$('sort').onclick=()=>{stations.sort((a,b)=>a.name.localeCompare(b.name,'pl'));saveList();updateList()};
$('eqEnabled').onclick=()=>{eq.enabled=!eq.enabled;applyEq()};$('resetEq').onclick=()=>{let on=eq.enabled;eq=flat();eq.enabled=on;applyEq()};$('presetButton').onclick=openPresets;$('savePreset').onclick=()=>{let n=$('presetName').value.trim();if(!n)return;custom[n]={...eq,bands:[...eq.bands],preset:n};eq.preset=n;write('custom',custom);applyEq();$('presetDialog').close()};
$('add').onclick=()=>editStation(null);$('edit').onclick=()=>current?editStation(current):notify('Wybierz stację');$('remove').onclick=()=>{if(!current)return;if(confirm('Usunąć '+current.name+'?')){stop();stations=stations.filter(s=>s.url!==current.url);fav.delete(current.url);current=null;$('stationName').textContent='AMIGAnRADIO';$('stationIcon').src='icon.png';saveList();updateList()}};$('cancelEdit').onclick=()=>$('stationDialog').close();$('stationForm').onsubmit=e=>{e.preventDefault();let name=$('editName').value.trim(),url=$('editUrl').value.trim();if(!name||!safeUrl(url)){notify('Podaj poprawny adres HTTP lub HTTPS.');return}if(stations.some(s=>s.url===url&&s!==editTarget)){notify('Stacja już istnieje.');return}if(editTarget){if(current===editTarget)stop();if(fav.delete(editTarget.url))fav.add(url);Object.assign(editTarget,{name,url});if(current===editTarget)$('stationName').textContent=name}else stations.push({name,url,picon:''});saveList();updateList();$('stationDialog').close()};
$('import').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>2e6)throw Error();let p=parsePlaylist(await f.text());if(!p.list.length)throw Error();if(confirm('Zastąpić playlistę? '+p.list.length+' stacji.')){stop();stations=p.list;fav=new Set(p.favorites);current=null;$('stationName').textContent='AMIGAnRADIO';$('stationIcon').src='icon.png';saveList();updateList()}}catch{notify('Nieprawidłowy plik playlisty.')}e.target.value=''};$('export').onclick=exportList;$('options').onclick=()=>$('settings').showModal();
if('mediaSession' in navigator){for(const [action,handler] of Object.entries({play,pause,stop,previoustrack:()=>step(-1),nexttrack:()=>step(1)})){try{navigator.mediaSession.setActionHandler(action,handler)}catch{}}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else notify('W menu przeglądarki wybierz Dodaj do ekranu głównego / Zainstaluj.');};
let reloading=false,controllerAtLoad=navigator.serviceWorker?.controller||null,refreshNeeded=false;
function reloadVersion(){if(reloading)return;reloading=true;location.reload()}
function newController(){if(!controllerAtLoad){controllerAtLoad=navigator.serviceWorker.controller;return}if(navigator.serviceWorker.controller===controllerAtLoad)return;refreshNeeded=true;$('updateStatus').textContent='Aktualizacja gotowa. Odświeżanie…';if(mode==='play'||mode==='loading'){if(confirm('Nowa wersja jest gotowa. Przerwać odtwarzanie i odświeżyć?'))reloadVersion();else $('updateStatus').textContent='Aktualizacja gotowa. Wybierz Sprawdź aktualizacje, aby odświeżyć.'}else reloadVersion()}
navigator.serviceWorker?.addEventListener('controllerchange',newController);
const registrationPromise='serviceWorker' in navigator?navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{updateReg=r;return r}).catch(e=>{console.warn(e);return null}):Promise.resolve(null);
function awaitInstall(worker){return new Promise(resolve=>{if(!worker||['installed','activated','redundant'].includes(worker.state)){resolve(worker?.state);return}let timer;const finish=()=>{clearTimeout(timer);worker.removeEventListener('statechange',changed);resolve(worker.state)};const changed=()=>{if(['installed','activated','redundant'].includes(worker.state))finish()};worker.addEventListener('statechange',changed);timer=setTimeout(finish,20000);changed()})}
$('checkUpdate').onclick=async()=>{const status=$('updateStatus'),button=$('checkUpdate');if(refreshNeeded){reloadVersion();return}button.disabled=true;status.textContent='Sprawdzanie serwera…';try{
 const r=await registrationPromise;if(!r)throw Error('Brak service workera');
 let remote=null;try{const v=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(v.ok)remote=await v.json()}catch{}
 if(r.waiting){r.waiting.postMessage('SKIP_WAITING');status.textContent='Aktywowanie aktualizacji…';return}
 await r.update();
 if(r.installing){status.textContent='Pobieranie aktualizacji…';await awaitInstall(r.installing)}
 if(r.waiting){r.waiting.postMessage('SKIP_WAITING');status.textContent='Aktywowanie aktualizacji…';return}
 if(refreshNeeded){reloadVersion();return}
 status.textContent=remote?.commit&&remote.commit!==APP_BUILD?'Serwer ma wersję '+remote.version+'. Aktualizacja nie jest jeszcze gotowa; spróbuj ponownie.':remote?'Masz aktualną wersję '+remote.version+'.':'Nie udało się potwierdzić wersji serwera.';
 }catch(e){status.textContent='Błąd aktualizacji: '+e.message}finally{button.disabled=false}};
$('showLogs').onclick=()=>{$('logText').value=playbackLog.map(x=>JSON.stringify(x)).join('\n');$('logDialog').showModal()};$('copyLogs').onclick=async()=>{const t=$('logText');try{await navigator.clipboard.writeText(t.value);notify('Skopiowano logi')}catch{t.focus();t.select();notify('Zaznaczono logi — skopiuj ręcznie')}};$('downloadLogs').onclick=()=>{const u=URL.createObjectURL(new Blob([$('logText').value],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='AMIGAnRADIO-log.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};$('clearLogs').onclick=()=>{if(confirm('Wyczyścić logi?')){playbackLog=[];write('playbackLog',playbackLog);$('logText').value=''}};
init();
