'use strict';
// Run the actual checked-out PWA in Chromium at the production origin.
// Only the app shell is intercepted; radio/RDS requests use real networking/CORS.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve('dist');
const origin='https://amigantomek.github.io/AMIGAnRADIO-PWA/';
const out=path.resolve('radio-audit');
const integer=(s,lo,hi,label)=>{const n=Number(s);assert(Number.isInteger(n)&&n>=lo&&n<=hi,'Invalid '+label);return n;};
const scope=process.env.AUDIT_SCOPE||'test';
const engine=process.env.AUDIT_ENGINE||'both';
const seconds=integer(process.env.AUDIT_SECONDS||20,20,300,'seconds');
const workers=integer(process.env.AUDIT_WORKERS||3,1,3,'workers');
const names=(process.env.AUDIT_NAMES||'').split('\n').map(s=>s.trim().toLocaleLowerCase('pl')).filter(Boolean);
assert(['test','all','new'].includes(scope),'Invalid scope');
assert(['wasm','standard','direct','both'].includes(engine),'Invalid engine');
fs.mkdirSync(out,{recursive:true});
const log=path.join(out,'results.jsonl');fs.writeFileSync(log,'');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.csv':'text/plain; charset=utf-8','.png':'image/png','.txt':'text/plain; charset=utf-8'};
async function open(browser){
 const context=await browser.newContext({serviceWorkers:'block',timezoneId:'Europe/Warsaw',locale:'pl-PL'});
 try{
  await context.route(origin+'**',async route=>{
   const url=new URL(route.request().url());
   let relative;
   try{relative=decodeURIComponent(url.pathname.slice(new URL(origin).pathname.length))||'index.html';}catch{return route.fulfill({status:400,body:'Invalid path'});}
   const file=path.resolve(root,relative);
   if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:'Missing local app asset'});
   await route.fulfill({path:file,contentType:mime[path.extname(file)]||'application/octet-stream'});
  });
  const page=await context.newPage();
  await page.goto(origin,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>typeof stations!=='undefined'&&stations.length>0&&typeof startAutoTest==='function'&&typeof testAudioHealthy074==='function',null,{timeout:30000});
  return {context,page};
 }catch(e){await context.close();throw e;}
}
async function runStation(browser,station,requested){
 let context,page,diagnostics=[],timedOut=false;
 const started=new Date().toISOString();
 try{
  ({context,page}=await open(browser));
  page.on('pageerror',e=>{if(diagnostics.length<20)diagnostics.push(String(e.message));});
  await page.evaluate(({station,requested})=>{
   const s=stations.find(s=>s.name===station.name&&s.url===station.url);
   if(!s)throw Error('Station disappeared from app playlist');
   wasmEnabled=requested==='wasm';
   aacWasmEnabled=requested==='wasm';
   $('autoTestDirect089').checked=requested==='direct';
   // Set a long test slot, then stop independently after the requested observed playback.
   // Preserve the production decoder, source selection, RDS and fallback code.
   startAutoTest(false,[s],60,true,'all');
  },{station,requested});
  try{
   await page.waitForFunction(target=>!autoTest?.active||(autoTest.item?.playingMs||0)>=target,seconds*1000,{timeout:(seconds+100)*1000,polling:500});
  }catch(e){if(e.name!=='TimeoutError')throw e;timedOut=true;}
  const sample=await page.evaluate(()=>{
   const t=autoTest,i=t?.item,r=t?.results?.[0];
   if(!i&&!r)throw Error('Missing test evidence');
   const events=i?.events||r.events||[];
   const summary=i?autoTestSummary(events,i.titles,i.playingMs):r;
   const playback={status:mode,context:ctx?.state||'none',position:audio?.currentTime??null,bridgePaused:wasmBridge?.element.paused??null,wasm:!!wasmSession,display:$('songTitle').textContent,sourcePCM:sourcePcm,outputSampleRate:ctx?.sampleRate??null};
   const actualModes=[...new Set(events.filter(e=>['PLAYING','DSP_CONFIRMED','WASM_PCM_CONFIRMED'].includes(e.result)).map(e=>e.result==='WASM_PCM_CONFIRMED'?'WASM':e.mode==='DSP'?'STANDARD_DSP':'HTML5_DIRECT'))];
   const rdsReasons=events.filter(e=>/^RDS_.*(?:RESULT|ERROR|UNAVAILABLE|FILTERED)$/.test(e.result)).map(e=>({result:e.result,source:e.url,detail:e.detail}));
   const network=events.filter(e=>['START','WASM_START','WASM_HTTP','PLAYING','FAILED','WASM_FALLBACK','DSP_NO_SIGNAL','WASM_PCM_CONFIRMED','DSP_CONFIRMED','RDS_PRIMARY_RESULT','RDS_DIRECT_082_RESULT','RDS_WORKER_RESULT','RDS_SCHEDULE_CACHE','RDS_SCHEDULE_READY'].includes(e.result));
   const observedMs=Math.round(i?.playingMs??r.playingMs??0);
   if(t.active)finishAutoTest('zakończony przez audyt zdalny');
   return {summary,events,observedMs,actualModes,playback,network,rdsReasons};
  });
  return {station:station.name,url:station.url,requested,started,finished:new Date().toISOString(),targetSeconds:seconds,
   status:sample.observedMs>=seconds*1000?'COMPLETE':timedOut?'TIMEOUT':'INCOMPLETE',...sample,diagnostics};
 }catch(e){return {station:station.name,url:station.url,requested,started,finished:new Date().toISOString(),status:'HARNESS_ERROR',observedMs:0,diagnostics:[...diagnostics,String(e.stack||e)]};}
 finally{if(context)await context.close().catch(()=>{});}
}
async function main(){
 const browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const results=[];
 try{
  const {context,page}=await open(browser);
  const all=await page.evaluate(scope=>stations.filter(s=>scope==='all'||(scope==='new'?isImported090(s):isTestStation(s))).map(s=>({name:s.name,url:s.url})),scope);
  // One bounded, real browser CORS probe per verified RCAST candidate.
  // This is diagnostic only; not a production route or continuous polling.
  if(process.env.AUDIT_RMF_HISTORY==='true'){
   const rcast=[['RMF Polska alternatywa',1014807,'235'],['RMF MAXX Hop Bęc',254510,'22'],['RMF - RADIO RMF24',233701,'190'],['RMF Rock progresywny',236461,'84']];
   for(const [name,rid,rmfId] of rcast){
    const row=await page.evaluate(async({name,rid,rmfId})=>{
     const url='https://meta.rcast.net/'+rid;
     try{
      const response=await fetch(url,{mode:'cors',credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8000)});
      if(!response.ok)return {stage:'rcast-browser',name,rid,status:response.status};
      const j=await response.json(),d=j?.data;
      let same=false;try{const u=new URL(d.stream_url),mount=u.pathname.replace(/^\/+|\/+$/g,'').toLowerCase();same=(u.hostname.endsWith('.rmfstream.pl')||['rmfstream1.interia.pl','rmfstream2.interia.pl'].includes(u.hostname)||/^(195\.150\.20\.|31\.192\.216\.|217\.74\.72\.)/.test(u.hostname))&&BROADCASTER_RMF_MOUNTS[mount]===rmfId;}catch{}
      return {stage:'rcast-browser',name,rid,status:response.status,identity:d?.id===rid&&same,source:d?.source,raw:typeof d?.raw==='string'?d.raw.slice(0,300):''};
     }catch(e){return {stage:'rcast-browser',name,rid,error:String(e.message||e)};}
    },{name,rid,rmfId});
    console.log(JSON.stringify(row));fs.appendFileSync(log,JSON.stringify(row)+'\n');
    if(row.status===429)break;
   }
  }
  await context.close();
  const stations=all.filter(s=>!names.length||names.includes(s.name.toLocaleLowerCase('pl')));
  if(names.length){const missing=names.filter(n=>!stations.some(s=>s.name.toLocaleLowerCase('pl')===n));assert(!missing.length,'Unknown station(s) in scope: '+missing.join(', '));}
  assert(stations.length,'No stations selected');
  const modes=engine==='both'?['wasm','standard']:[engine];
  const tasks=stations.flatMap(s=>modes.map(m=>[s,m]));
  console.log(JSON.stringify({version:fs.readFileSync('VERSION','utf8').trim(),commit:process.env.GITHUB_SHA,scope,engine,seconds,workers,stations:stations.length,tasks:tasks.length,origin,chromium:browser.version()}));
  let next=0;
  await Promise.all(Array.from({length:Math.min(workers,tasks.length)},async()=>{
   while(next<tasks.length){
    const idx=next++;const [s,m]=tasks[idx];
    const r=await runStation(browser,s,m);results.push(r);fs.appendFileSync(log,JSON.stringify(r)+'\n');
    console.log(JSON.stringify({station:r.station,requested:r.requested,status:r.status,observedMs:r.observedMs,actualModes:r.actualModes,pcm:r.summary?.pcm,sourcePCM:r.playback?.sourcePCM,outputSampleRate:r.playback?.outputSampleRate,rds:r.summary?.rds,rdsReasons:r.rdsReasons,network:r.summary?.pcm!=='OK'?r.network?.slice(-35):undefined,tracks:r.summary?.tracks,programmes:r.summary?.programmes,diagnostics:r.diagnostics}));
   }
  }));
 }finally{await browser.close();}
 const counts={};for(const r of results)counts[r.status]=(counts[r.status]||0)+1;
 const esc=s=>String(s??'').replace(/[|\r\n]/g,' ');
 const report=['# AMIGAnRADIO — remote Chromium audit','','Commit: '+(process.env.GITHUB_SHA||'local'),'','Results: '+JSON.stringify(counts),'','| Station | Requested | Actual | Playback (s) | PCM | RDS | Result |','|---|---|---|---:|---|---|---|',...results.map(r=>'| '+[r.station,r.requested,r.actualModes?.join(', '),(r.observedMs/1000).toFixed(1),r.summary?.pcm,r.summary?.rds,r.status].map(esc).join(' | ')+' |'),'','Desktop headless Chromium; production origin and real CORS; not a mobile lifecycle or audible output test. One title is not proof of freshness. Fallback does not count as WASM success.'];
 fs.writeFileSync(path.join(out,'summary.md'),report.join('\n')+'\n');
 if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,report.join('\n')+'\n');
 if(results.some(r=>r.status==='HARNESS_ERROR'))process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1;});
