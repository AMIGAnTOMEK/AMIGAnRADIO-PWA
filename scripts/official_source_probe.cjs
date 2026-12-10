// Read-only official-source reconnaissance. Does not relay or record audio.
const {chromium}=require('playwright');
const fs=require('node:fs');
const targets=[
 ['Katowice','https://radio.katowice.pl/player'],
 ['Lodz','https://radiolodz.pl/na-zywo/'],
 ['Krakow Kultura','https://rkk.pl/ramowka/czwartek'],
 ['Olsztyn','https://radioolsztyn.pl/posluchaj/'],
 ['Rzeszow player','https://player.radio.rzeszow.pl/'],
 ['Rzeszow schedule','https://radio.rzeszow.pl/program/'],
 ['Gdansk schedule','https://radiogdansk.pl/ramowka-radia-gdansk/'],
 ['Gdansk local','https://radiogdansk.pl/sluchaj-online/'],
 ['Zachod schedule','https://zachod.pl/ramowka/'],
 ['Polskie Radio','https://player.polskieradio.pl/'],
 ['Polskie Radio API','https://apipr.polskieradio.pl/api/stacje']
];
const label=/aktualnie gramy|teraz gramy|na antenie|wkrótce|za chwilę|current track|now playing|program poniedziałek|program sobota|program niedziela|stacja kaszuby|radio gdańsk regiony/i;
const paths=/metadata|now.?playing|current|song|track|schedule|ramow|program|player|playlist|onair|api|ajax|rds|live/i;
function safeUrl(s){try{const u=new URL(s);return u.origin+u.pathname+(u.search?'?'+[...new Set(u.searchParams.keys())].map(k=>encodeURIComponent(k)+'=[redacted]').join('&'):'')}catch{return ''}}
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
    const h=await res.allHeaders(),mime=h['content-type']||'',size=Number(h['content-length']||0);
    if(!/json|text|xml|javascript/i.test(mime)||size>750000)return;
    const row={url:safeUrl(res.url()),method:req.method(),status:res.status(),type,mime,cors:h['access-control-allow-origin']||null,cache:h['cache-control']||null};
    if(/json/i.test(mime)&&size>0&&size<=750000){try{const b=await res.body();if(b.length<=750000)row.shape=shape(JSON.parse(b.toString('utf8')))}catch{}}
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
   return {rows,ranges,scripts:[...document.scripts].map(s=>s.src).filter(Boolean).slice(0,50)};
  },{source:label.source,flags:label.flags});
  result.dom=dom.rows;result.ranges=dom.ranges;result.scripts=dom.scripts.map(safeUrl).filter(s=>paths.test(s)).slice(0,20);
 }catch(e){result.errors.push(String(e.message).slice(0,300))}
 await Promise.race([Promise.allSettled(pending),new Promise(r=>setTimeout(r,3500))]);
 await context.close();
 console.log(JSON.stringify(result));
 return result;
}
(async()=>{const browser=await chromium.launch({headless:true});const rows=[];try{for(let i=0;i<targets.length;i+=3)rows.push(...await Promise.all(targets.slice(i,i+3).map(t=>inspect(browser,t))))}finally{await browser.close()}fs.mkdirSync('source-probe',{recursive:true});fs.writeFileSync('source-probe/results.json',JSON.stringify({checkedAt:new Date().toISOString(),results:rows},null,2));})().catch(e=>{console.error(e.message);process.exitCode=1});
