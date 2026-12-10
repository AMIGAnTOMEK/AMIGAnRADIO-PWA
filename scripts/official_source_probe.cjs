// Read-only official-source reconnaissance. Does not relay or record audio.
const {chromium}=require('playwright');
const fs=require('node:fs');
const targets=[
 ['Katowice','https://radio.katowice.pl/player'],
 ['Lodz alternate','https://myradioonline.pl/radio-lodz'],
 ['Lodz historical','https://www.odsluchane.eu/szukaj.php?r=62'],
 ['Krakow Kultura','https://rkk.pl/ramowka/czwartek'],
 ['Olsztyn','https://radioolsztyn.pl/posluchaj/'],
 ['Rzeszow player','https://player.radio.rzeszow.pl/'],
 ['Rzeszow schedule','https://radio.rzeszow.pl/program/'],
 ['Gdansk schedule','https://radiogdansk.pl/ramowka-radia-gdansk/'],
 ['Gdansk local','https://radiogdansk.pl/sluchaj-online/'],
 ['Zachod alternate','https://myradioonline.pl/radio-zachod/program'],
 ['Polskie Radio','https://player.polskieradio.pl/'],
 ['Polskie Radio API','https://apipr.polskieradio.pl/api/stacje']
];
const label=/aktualnie gramy|teraz gramy|na antenie|wkrótce|za chwilę|current track|now playing|program poniedziałek|program sobota|program niedziela|stacja kaszuby|radio gdańsk regiony/i;
const paths=/metadata|now.?playing|current|song|track|schedule|ramow|program|player|playlist|onair|api|ajax|rds|live/i;
function safeUrl(s){try{const u=new URL(s);return u.origin+u.pathname+(u.search?'?'+[...new Set(u.searchParams.keys())].map(k=>encodeURIComponent(k)+'=[redacted]').join('&'):'')}catch{return ''}}
function sample(u,body){
 const str=v=>typeof v==='string'?v.slice(0,240):null;
 if(u.hostname==='www.radio.katowice.pl'&&u.pathname==='/linia3.txt')return {utf8:body.toString('utf8').slice(0,600),windows1250:new TextDecoder('windows-1250').decode(body).slice(0,600)};
 if(u.hostname==='radioolsztyn.pl'&&/ajax-mobi-onair\.php|\/ajaxnow$/.test(u.pathname))return {html:body.toString('utf8').slice(0,6500)};
 let j;try{j=JSON.parse(body)}catch{return null}
 if(u.hostname==='rkk.pl'&&/articleroadmap\/dayarr$/.test(u.pathname))return {rows:(j.roadmap||[]).slice(0,24).map(x=>({start:str(x.start),end:str(x.end),name:str(x.name),title:str(x.obj?.title)}))};
 if(u.hostname==='streaming.g-news.pl'&&u.pathname==='/status-json.xsl'){const a=j.icestats?.source;return {sources:(Array.isArray(a)?a:[a]).filter(Boolean).map(x=>({listenurl:str(x.listenurl),title:str(x.title),artist:str(x.artist),yp:str(x.yp_currently_playing),updated:str(x.metadata_updated)}))}}
 if(u.hostname==='apipr.polskieradio.pl'&&/\/mainschedule\/?$/.test(u.pathname))return {date:str(j.ScheduleDay),weekday:j.Weekday,rows:(j.Schedule||[]).slice(0,3).map(x=>({id:x.AntenaId,start:str(x.StartHour),end:str(x.StopHour),title:str(x.Title)}))};
 if(u.hostname==='apipr.polskieradio.pl'&&u.pathname==='/api/stacje'&&Array.isArray(j))return {stations:j.map(x=>({name:str(x.Name),streams:(x.Streams||[]).filter(s=>typeof s==='string').slice(0,1).map(safeUrl)}))};
 return null;
}
function shape(v,d=0){if(d>3)return typeof v;if(Array.isArray(v))return {type:'array',length:v.length,example:v.length?shape(v[0],d+1):null};if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).slice(0,45).map(k=>[k,shape(v[k],d+1)]));return typeof v}
async function inspect(browser,[name,url]){
 const result={name,url,requests:[],dom:[],scripts:[],errors:[]};
 const context=await browser.newContext({serviceWorkers:'block',ignoreHTTPSErrors:false});
 const page=await context.newPage();
 const pending=[];
 await page.route('**/*',r=>['media','image','font'].includes(r.request().resourceType())?r.abort():r.continue());
 page.on('response',res=>{
  const task=(async()=>{
   try{
    const req=res.request(),type=req.resourceType(),u=new URL(res.url());
    if(!['xhr','fetch','document'].includes(type)||!/^https:$/.test(u.protocol)||/google|facebook|analytics|doubleclick|consent|cookie|hotjar|sentry|telemetry|matomo|clarity/i.test(u.hostname+u.pathname))return;
    if(type==='document'&&req.frame()!==page.mainFrame())return;
    if(/cdn-cgi|challenge|turnstile|onesignal|skynettechnologies|elementor/i.test(u.hostname+u.pathname))return;
    const h=await res.allHeaders(),mime=h['content-type']||'',size=Number(h['content-length']||0);
    if(!/json|text|xml|javascript/i.test(mime)||size>750000)return;
    const row={url:safeUrl(res.url()),method:req.method(),status:res.status(),type,mime,cors:h['access-control-allow-origin']||null,cache:h['cache-control']||null};
    if(/json/i.test(mime)&&size>0&&size<=750000){try{const b=await res.body();if(b.length<=750000)row.shape=shape(JSON.parse(b.toString('utf8')))}catch{}}
    if(res.status()===200&&/^(www\.radio\.katowice\.pl|radioolsztyn\.pl|rkk\.pl|streaming\.g-news\.pl|apipr\.polskieradio\.pl)$/.test(u.hostname)&&/linia3\.txt|ajax-mobi-onair\.php|\/ajaxnow$|articleroadmap\/dayarr|status-json\.xsl|\/api\/mainschedule\/?$|\/api\/stacje$/.test(u.pathname)&&size<=750000){
     try{const b=await res.body();if(b.length<=750000){row.sample=sample(u,b);row.publicParams=Object.fromEntries([...u.searchParams].filter(([k,v])=>/^(date|Program)$/.test(k)&&/^[0-9T: .-]{1,30}$/.test(v)));}}catch{}
    }
    if(result.requests.length<60)result.requests.push(row);
   }catch{}
  })();pending.push(task);
 });
 try{
  const res=await page.goto(url,{waitUntil:'domcontentloaded',timeout:18000});
  result.http=res?.status();
  await page.waitForTimeout(6000);
  result.finalUrl=safeUrl(page.url());
  const dom=await page.evaluate(({source,flags})=>{
   const re=new RegExp(source,flags);
   const normalize=s=>(s||'').replace(/\s+/g,' ').trim();
   const selected=[...document.querySelectorAll('body *')].filter(e=>{
    const t=normalize(e.innerText);if(t.length>280||!re.test(t))return false;
    return ![...e.children].some(c=>re.test(normalize(c.innerText)));
   }).slice(0,35);
   const rows=selected.map(e=>({tag:e.tagName,id:e.id||null,cls:typeof e.className==='string'?e.className.slice(0,150):null,text:normalize(e.innerText).slice(0,240),parent:normalize(e.parentElement?.innerText).slice(0,360),parentTag:e.parentElement?.tagName,parentId:e.parentElement?.id||null,parentClass:typeof e.parentElement?.className==='string'?e.parentElement.className.slice(0,150):null}));
   const ranges=[...document.querySelectorAll('p,li,h2,h3,h4,td,div')].filter(e=>e.children.length<=2&&/^\s*\d{1,2}[:.]\d{2}\s*[-–—]\s*\d{1,2}[:.]\d{2}/.test(normalize(e.innerText))).slice(0,35).map(e=>({tag:e.tagName,cls:typeof e.className==='string'?e.className.slice(0,150):null,text:normalize(e.innerText).slice(0,240)}));
   const schedule=[...document.querySelectorAll('.GNews__Title3,.rr-ramowka')].slice(0,35).map(e=>({class:e.className,text:normalize(e.innerText).slice(0,220),ancestors:[e.parentElement,e.parentElement?.parentElement,e.parentElement?.parentElement?.parentElement].filter(Boolean).map(a=>({tag:a.tagName,cls:typeof a.className==='string'?a.className.slice(0,150):null,text:normalize(a.innerText).slice(0,900)}))}));
   return {rows,ranges,schedule,scripts:[...document.scripts].map(s=>s.src).filter(Boolean).slice(0,50)};
  },{source:label.source,flags:label.flags});
  result.dom=dom.rows;result.ranges=dom.ranges;result.schedule=dom.schedule;result.scripts=dom.scripts.map(safeUrl).filter(s=>paths.test(s)).slice(0,20);
 }catch(e){result.errors.push(String(e.message).slice(0,300))}
 await Promise.race([Promise.allSettled(pending),new Promise(r=>setTimeout(r,3500))]);
 await context.close();
 console.log(JSON.stringify(result));
 return result;
}
(async()=>{const browser=await chromium.launch({headless:true});const rows=[];try{for(let i=0;i<targets.length;i+=3)rows.push(...await Promise.all(targets.slice(i,i+3).map(t=>inspect(browser,t))))}finally{await browser.close()}fs.mkdirSync('source-probe',{recursive:true});fs.writeFileSync('source-probe/results.json',JSON.stringify({checkedAt:new Date().toISOString(),results:rows},null,2));})().catch(e=>{console.error(e.message);process.exitCode=1});
