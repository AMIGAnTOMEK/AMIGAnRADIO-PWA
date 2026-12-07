/* Free, browser-only metadata adapters; no audio or playback changes. */
'use strict';
(function(root){
 const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
 const clean=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim().slice(0,300):'';
 const strip=s=>{if(typeof s!=='string')return '';if(!s.includes('<')&&!s.includes('&'))return clean(s);if(typeof DOMParser==='undefined')return clean(s.replace(/<[^>]*>/g,' '));return clean(new DOMParser().parseFromString(s,'text/html').body.textContent)};
 const valid=(s,t)=>!!t&&normalize(t)!==normalize(s.name)&&! /^(unknown|undefined|null|error|brak danych|radio online|teraz gramy|live|stream)$/i.test(t);
 const pr={'polskie radio jedynka':1,'polskie radio dwojka':2,'polskie radio trojka':3,'polskie radio czworka':4};
 const obr={'radio zet':'pl.radiozet','antyradio':'pl.antyradio94','radio hit':'pl.radiohit1076'};
 const history={
  'radio zet':[1,['ZET','Radio ZET'],'https://zt01.cdn.eurozet.pl/zet-net.mp3?redirected=01'],
  'rmf - maxxx':[4,['RMF MAXX','RMF MAXXX','Radio RMF MAXX'],'https://rs103-krk.rmfstream.pl/rmf_maxxx'],
  'antyradio':[5,['Antyradio'],'https://an02.cdn.eurozet.pl/ant-web.mp3'],
  'radio plus':[8,['Plus','Radio Plus'],'https://waw.ic.smcdn.pl/4070-1.mp3'],
  'radio eska':[3,['Eska','Radio Eska'],'https://waw.ic.smcdn.pl/2070-1.mp3'],
  'meloradio fm':[51,['Meloradio','Meloradio FM'],'https://ml.cdn.eurozet.pl/mel-net.mp3'],
  'mc radio':[15,['MC Radio','MC'],'https://stream4.nadaje.com:8625/mcradio'],
  'muzyczne radio':[23,['Muzyczne Radio'],'https://stream.rcs.revma.com/umvz3dg5072vv']
 };
 const pages={
  'radio krakow':['https://radiokrakow.pl/player','mixed'],
  'radio tok fm':['https://audycje.tokfm.pl/player/v2/-1','programme'],
  'pop radio':['https://popradio.pl/sluchaj-online/','programme'],
  'radio dla ciebie - rdc':['https://www.rdc.pl/player','rdc'],
  'mc radio':['https://slucham.mcradio.pl/lista','history-page'],
  'radio poznan':['https://radiopoznan.fm/','mixed']
 };
 function clock(now=new Date()){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Warsaw',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
  return {date:p.year+'-'+p.month+'-'+p.day,historyDate:p.day+'-'+p.month+'-'+p.year,hour:Number(p.hour),seconds:Number(p.hour)*3600+Number(p.minute)*60+Number(p.second)};
 }
 function seconds(s){const m=String(s||'').match(/(?:^|[^0-9])([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?/);return m?Number(m[1])*3600+Number(m[2])*60+Number(m[3]||0):null}
 function current(a,b,now,allowOvernight=true){const x=seconds(a),y=seconds(b);return x!==null&&y!==null&&x!==y&&(x<y?now>=x&&now<y:now>=x||(allowOvernight&&now<y))}
 function result(s,text,kind,detail=''){text=clean(text);return valid(s,text)?{title:text,kind,reason:'OK',detail}:{title:'',reason:'EMPTY_OR_INVALID'};}
 function fromPR(s,data,program,now=clock()){
  const rows=Array.isArray(data)?data:data?.Data||data?.data||data?.Schedule;
  if(!Array.isArray(rows))return {title:'',reason:'PR_SCHEMA'};
  const matches=rows.filter(r=>Number(r?.AntenaId)===program&&current(r.StartHour,r.StopHour,now.seconds,false)&&strip(r.Title));
  if(matches.length!==1)return {title:'',reason:'PR_NO_UNIQUE_CURRENT'};
  const row=matches[0],authors=Array.isArray(row.Leaders)?row.Leaders.filter(x=>typeof x==='string').map(strip).join(', '):strip(row.Leaders);
  return result(s,strip(row.Title)+(authors?' — '+authors:''),'programme');
 }
 function fromRDC(s,obj,now=clock()){
  const row=obj?.live_scheduling_current,times=String(row?.time||'').match(/(?:[01]\d|2[0-3]):[0-5]\d/g)||[];
  if(times.length!==2||!current(times[0],times[1],now.seconds)||!strip(row?.title))return {title:'',reason:'RDC_NO_CURRENT'};
  const authors=strip(row.autors);return result(s,strip(row.title)+(authors?' — '+authors:''),'programme');
 }
 function fromOBR(s,data,alias,now=Date.now()){
  const age=Math.floor(now/1000)-Number(data?.updated);
  if(data?.alias!==alias||!Number.isFinite(age)||age<0||age>600||!clean(data?.iArtist)||!clean(data?.iName))return {title:'',reason:'OBR_STALE_OR_MISMATCH'};
  return result(s,clean(data.iArtist)+' - '+clean(data.iName),'song','ageSec='+age);
 }
 function fromHistory(s,data,aliases,now=clock()){
  if(data?.success!==true||!aliases.some(a=>normalize(a)===normalize(data.name))||data.date!==now.historyDate||!Array.isArray(data.summary))return {title:'',reason:'HISTORY_SCHEMA_OR_STATION'};
  let best=null;
  for(const row of data.summary){const t=seconds(row?.time),title=clean(row?.title);if(t===null||t>now.seconds||now.seconds-t>360||!valid(s,title))continue;if(!best||t>best.t)best={t,title,time:String(row.time).slice(0,5)}}
  return best?result(s,best.title,'history',best.time):{title:'',reason:'HISTORY_NO_RECENT_TRACK'};
 }
 function candidates(s){
  const n=normalize(s.name),out=[],add=(kind,url,rank,extra={})=>out.push({id:kind+':'+url,kind,url,rank,...extra});
  if(n==='radio plus gniezno')add('network-icy','https://waw.ic.smcdn.pl/4070-1.mp3',25);
  if(obr[n])add('obr','https://scraper2.onlineradiobox.com/'+obr[n]+'?l=0',30,{alias:obr[n]});
  if(n==='muzyczne radio')add('artist','https://www.muzyczneradio.pl/current_playing.txt',35);
  if(pr[n])add('pr','https://apipr.polskieradio.pl/api/mainschedule/',50,{program:pr[n]});
  if(n==='radio dla ciebie - rdc')add('rdc','https://www.rdc.pl/radioscheduling/player_info',50);
  if(n==='radio 7')add('radio7','https://radio7.pl/player/schedule.php',50);
  if(pages[n]&&pages[n][1]!=='history-page')add('page',pages[n][0],pages[n][1]==='mixed'?28:55,{pageType:pages[n][1]});
  const h=history[n];if(h&&s.url===h[2])add('history','https://ods.lynx.re/playlist.php',40,{stationId:h[0],aliases:h[1]});
  return out;
 }
 async function boundedText(url,controller,limit=1048576){
  const timeout=setTimeout(()=>controller.abort(),8000);let reader;
  try{
   const res=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:controller.signal});
   if(!res.ok)throw Error('HTTP_'+res.status);
   if(!res.body)throw Error('NO_BODY');
   reader=res.body.getReader();const parts=[];let n=0;
   for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>limit)throw Error('TOO_LARGE');parts.push(value)}
   const bytes=new Uint8Array(n);let off=0;for(const p of parts){bytes.set(p,off);off+=p.length}return new TextDecoder().decode(bytes);
  }finally{clearTimeout(timeout);if(reader)reader.cancel().catch(()=>{});}
 }
 function embeddedRDC(doc){
  for(const el of doc.querySelectorAll('script')){
   const raw=el.textContent||'',m=/"live_scheduling_current"\s*:\s*/.exec(raw);if(!m)continue;
   const start=m.index+m[0].length;if(raw[start]!=='{')continue;
   let depth=0,quote=false,escaped=false;
   for(let i=start;i<raw.length;i++){
    const c=raw[i];if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quote=false;continue;}
    if(c==='"')quote=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0){try{return {live_scheduling_current:JSON.parse(raw.slice(start,i+1))}}catch{break}}
   }
  }return null;
 }
 function fromPage(s,raw,type,now=clock()){
  const doc=new DOMParser().parseFromString(raw,'text/html');
  if(type==='rdc'){const obj=embeddedRDC(doc);if(obj)return fromRDC(s,obj,now);}
  const field=(selector,attr)=>{const el=doc.querySelector(selector);return strip(el?.getAttribute(attr)||el?.textContent)};
  if(type==='mixed'){
   const a=field('[data-current-artist], .now-playing .artist, .current-song .artist, .now-playing-artist','data-current-artist');
   const t=field('[data-current-title], .now-playing .title, .current-song .title, .now-playing-title','data-current-title');
   if(a&&t)return result(s,a+' - '+t,'song');
  }
  // Accept only explicit current-show fields. Generic headings/history are not live metadata.
  const programme=field('[data-current-programme], .current-programme .title, .current-program .title, .current-show .title, .now-on-air .title','data-current-programme');
  return programme?result(s,programme,'programme'):{title:'',reason:'PAGE_NO_EXPLICIT_CURRENT'};
 }
 async function read(s,src,controller){
  const now=clock();let url=src.url;
  if(src.kind==='pr')url+='?Program='+src.program+'&SelectedDate='+now.date;
  if(src.kind==='history')url+='?r='+src.stationId+'&date='+now.historyDate+'&time_from='+Math.max(0,now.hour-1)+'&time_to='+Math.min(23,now.hour+1);
  try{
   const raw=await boundedText(url,controller,src.kind==='page'?2097152:1048576);
   switch(src.kind){
    case 'pr':return fromPR(s,JSON.parse(raw),src.program,clock());
    case 'rdc':return fromRDC(s,JSON.parse(raw),clock());
    case 'obr':return fromOBR(s,JSON.parse(raw),src.alias);
    case 'history':return fromHistory(s,JSON.parse(raw),src.aliases,clock());
    case 'artist':{const t=strip(raw);return t.length<=80&&/\p{L}/u.test(t)&&!/<(?:html|body|script|!doctype)\b/i.test(raw)&&!/error|not found|forbidden/i.test(t)?result(s,t,'partial'):{title:'',reason:'ARTIST_INVALID'};}
    case 'radio7':{
     const doc=new DOMParser().parseFromString(raw,'text/html');const t=clean(doc.body.textContent);
     // The official schedule fragment begins with an interval, then "zobacz więcej", then the show.
     const m=t.match(/^((?:[01]\d|2[0-3]):[0-5]\d)\s*[–—-]\s*((?:[01]\d|2[0-3]):[0-5]\d)\s*zobacz więcej\s*(.+)$/i);
     if(!m||!current(m[1],m[2],clock().seconds))return {title:'',reason:'RADIO7_NO_CURRENT'};
     const candidates=[...doc.querySelectorAll('h1,h2,h3,h4,strong,b')].map(e=>clean(e.textContent)).filter(x=>x&&m[3].startsWith(x)&&x.length<=120);
     const title=[...new Set(candidates)].sort((a,b)=>a.length-b.length)[0];
     return title?result(s,title,'programme'):{title:'',reason:'RADIO7_SCHEMA'};
    }
    case 'page':return fromPage(s,raw,src.pageType,clock());
    default:return {title:'',reason:'UNKNOWN_SOURCE'};
   }
  }catch(e){return {title:'',reason:controller.signal.aborted?'CANCELLED_OR_TIMEOUT':e instanceof TypeError?'CORS_OR_NETWORK':String(e.message||e).slice(0,160)};}
 }
 root.AmigaRds={candidates,read,clock,fromPR,fromRDC,fromOBR,fromHistory};
})(typeof globalThis!=='undefined'?globalThis:window);
