/* Artwork follows verified live track RDS; never changes the audio or station list. */
(function(root){
 'use strict';
 const KEY='amiganradio.artwork.v5', TTL=30*86400000, MISS=15*60000, MAX=100;
 const INCOMPLETE=Symbol('incomplete artwork search');
 const apostrophes=s=>String(s||'').normalize('NFKC').replace(/[‘’ʼ＇\x60´]/g,"'");
 const normalize=s=>apostrophes(s).trim().replace(/\s+/g,' ').replace(/ [-–—] /g,' - ').toLowerCase();
 const fold=s=>normalize(s).normalize('NFD').replace(/\p{M}/gu,'');
 const same=(a,b)=>normalize(a)===normalize(b)||fold(a)===fold(b);
 // Preserve internal dashes; try both orders only against exact recording evidence.
 function candidates(raw,reverseFirst=false){
  const parts=String(raw||'').trim().split(/\s+[-–—]\s+/).map(x=>x.trim());
  if(parts.length<2||parts.length>6||parts.some(x=>!x))return [];
  const pairs=[],seen=new Set();
  const push=(a,t)=>{a=apostrophes(a);t=apostrophes(t);const k=normalize(a)+'|'+normalize(t);if(a&&t&&a.length<=160&&t.length<=200&&!seen.has(k)&&!same(a,t)){seen.add(k);pairs.push([a,t])}};
  const add=(a,t)=>{
   // Explicit, verified corrections for recurring broadcaster metadata errors.
   const names={"gypsy kings":"Gipsy Kings","george harrisson":"George Harrison","guns n'roses":"Guns N' Roses"};
   const corrected=names[normalize(a)]||a;
   if(normalize(corrected)==='gipsy kings'&&normalize(t)==='volare'){
    push(corrected,'Volare');push(corrected,'Volare (Nel blu dipinto di blu)');
   }
   if(normalize(corrected)==='george harrison'&&normalize(t)==='i got my mind set on you')push(corrected,'Got My Mind Set on You');
   if(normalize(corrected)==='enya'&&normalize(t)==='orinocco flow')push(corrected,'Orinoco Flow');
   push(corrected,t);
   // Only explicit edit annotations, never arbitrary parentheses.
   const clean=t.replace(/\s*(?:\((?:radio edit|radio version|single edit|album version)\)|\[(?:radio edit|radio version|single edit|album version)\])\s*$/i,'').trim();
   if(clean!==t)push(corrected,clean);
   push(a,t);
  };
  for(const i of [...new Set([1,parts.length-1])]){
   const left=parts.slice(0,i).join(' - '),right=parts.slice(i).join(' - ');
   if(reverseFirst){add(right,left);add(left,right)}else{add(left,right);add(right,left)}
  }
  return pairs;
 }
 const split=s=>candidates(s)[0]||null;
 const mbid=s=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(s||'');
 const quote=s=>'"'+s.replace(/[\\"]/g,'\\$&')+'"';
 let cache={};try{cache=JSON.parse(root.localStorage.getItem(KEY))||{}}catch{}
 let active=null,blockedUntil=0,mbNext=0;
 const mbMemo=new Map();
 function save(key,art,ttl){
  cache[key]={art,until:Date.now()+ttl,at:Date.now(),revision:6};
  cache=Object.fromEntries(Object.entries(cache).filter(([,v])=>v?.until>Date.now()).sort((a,b)=>b[1].at-a[1].at).slice(0,MAX));
  try{root.localStorage.setItem(KEY,JSON.stringify(cache))}catch{}
 }
 function delay(ms,signal){return new Promise((resolve,reject)=>{if(signal.aborted)return reject(signal.reason);const abort=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms);signal.addEventListener('abort',abort,{once:true});})}
 async function json(url,signal,mb=false){
  if(mb){
   const memo=mbMemo.get(url);
   if(memo&&memo.until>Date.now())return memo.data;
   if(Date.now()<blockedUntil)throw Error('Artwork rate limited');
   await delay(Math.max(0,mbNext-Date.now()),signal);
   if(Date.now()<blockedUntil)throw Error('Artwork rate limited');
   mbNext=Date.now()+2500;
  }
  let res;
  try{res=await fetch(url,{signal,headers:{Accept:'application/json'},credentials:'omit'});}
  finally{if(mb)mbNext=Math.max(mbNext,Date.now()+2000);}
  if(res.status===429||res.status>=500){const raw=res.headers.get('Retry-After');const ms=raw?(Number.isFinite(Number(raw))?Number(raw)*1000:Date.parse(raw)-Date.now()):60000;blockedUntil=Math.max(blockedUntil,Date.now()+Math.max(30000,ms||60000));throw Error('Artwork temporary HTTP '+res.status+' · '+new URL(url).hostname+new URL(url).pathname+' · retry in '+Math.ceil(Math.max(0,blockedUntil-Date.now())/1000)+'s');}
  if(!res.ok)throw Error('Artwork HTTP '+res.status+' · '+new URL(url).hostname+new URL(url).pathname);
  const data=await res.json();
  if(mb){mbMemo.delete(url);mbMemo.set(url,{data,until:Date.now()+600000});while(mbMemo.size>32)mbMemo.delete(mbMemo.keys().next().value);}
  return data;
 }
 function imageWorks(url,signal){return new Promise(resolve=>{
  if(signal.aborted)return resolve(false);
  const img=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',abort);img.onload=img.onerror=null;resolve(ok)};
  const abort=()=>{finish(false);img.src=''};const timer=setTimeout(abort,6500);signal.addEventListener('abort',abort,{once:true});img.onload=()=>finish(img.naturalWidth>=80&&img.naturalHeight>=80);img.onerror=()=>finish(false);img.src=url;
 })}
 const credits=r=>(r['artist-credit']||[]).map(c=>(c.name||c.artist?.name||'')+(c.joinphrase||'')).join('');
 function exact(r,artist,title){return same(r.title,title)&&(same(credits(r),artist)||r['artist-credit']?.length===1&&same(r['artist-credit'][0]?.artist?.name,artist))}
 // Release credits, not the recording's track credit, identify the cover owner.
 const VA='89ad4ac3-39f7-470e-963a-56509c546377';
 const ids=x=>(x?.['artist-credit']||[]).map(c=>c.artist?.id).filter(mbid);
 function ownRelease(r,artist,recordings){
  const g=r['release-group']||{},credit=g['artist-credit']?.length?g:r;
  const releaseIds=ids(credit);
  if([...releaseIds,...ids(r)].includes(VA)||/^(various artists|various|różni wykonawcy|verschiedene interpreten)$/i.test(credits(credit).trim()))return false;
  const ownIds=recordings.map(ids).filter(x=>x.length);
  const sameIds=releaseIds.length>0&&ownIds.some(x=>x.length===releaseIds.length&&x.every((id,i)=>id===releaseIds[i]));
  return sameIds||same(credits(credit),artist)||credit['artist-credit']?.length===1&&same(credit['artist-credit'][0]?.artist?.name,artist);
 }
 function rankReleases(releases,artist,recordings){
  const date=r=>{const d=r['release-group']?.['first-release-date']||r.date||'';return /^\d{4}/.test(d)?d:'9999'};
  const rank=r=>{
   const g=r['release-group']||{},types=g['secondary-types'];
   if(!Array.isArray(types)||!ownRelease(r,artist,recordings)||r.status&&r.status!=='Official')return 99;
   if(types.some(t=>['DJ-mix','Mixtape/Street','Remix','Live','Soundtrack','Interview','Spokenword','Audiobook','Demo'].includes(t)))return 99;
   if(types.includes('Compilation'))return 3;
   return g['primary-type']==='Album'?0:g['primary-type']==='Single'?1:g['primary-type']==='EP'?2:99;
  };
  return releases.filter(r=>mbid(r.id)&&rank(r)<99).sort((a,b)=>rank(a)-rank(b)||date(a).localeCompare(date(b))||(a.date||'9999').localeCompare(b.date||'9999')||a.id.localeCompare(b.id));
 }
 const mb=(path,params)=>'https://musicbrainz.org/ws/2/'+path+'?'+new URLSearchParams({fmt:'json',...params});
 const plain=s=>{const d=new DOMParser().parseFromString(String(s||''),'text/html');return (d.body.textContent||'').trim()};
 async function artistPhoto(rows,artist,signal){
  let ids=[...new Set(rows.filter(r=>r['artist-credit']?.length===1).map(r=>r['artist-credit'][0]?.artist?.id).filter(mbid))];
  if(!ids.length){const a=await json(mb('artist',{query:'artist:'+quote(artist),limit:'10'}),signal,true);if(a.count>(a.artists||[]).length)return null;ids=[...new Set((a.artists||[]).filter(x=>same(x.name,artist)).map(x=>x.id).filter(mbid))]}
  if(ids.length!==1)return null;
  const artistData=await json(mb('artist/'+ids[0],{inc:'url-rels'}),signal,true);
  const file=(artistData.relations||[]).map(x=>x.url?.resource).map(x=>{try{const u=new URL(x);return u.hostname==='commons.wikimedia.org'&&u.pathname.startsWith('/wiki/File:')?decodeURIComponent(u.pathname.slice(6)):null}catch{return null}}).find(Boolean);
  if(!file)return null;
  const api='https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',origin:'*',titles:file,prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'320'});
  const data=await json(api,signal),info=Object.values(data.query?.pages||{})[0]?.imageinfo?.[0],meta=info?.extmetadata;
  const url=info?.thumburl||info?.url;const credit=plain(meta?.Artist?.value),license=plain(meta?.LicenseShortName?.value);
  if(!url||!credit||!license||!(/^(CC BY(?:-SA)?|CC0|Public domain)/i.test(license)))return null;
  if(new URL(url).hostname!=='upload.wikimedia.org'||!await imageWorks(url,signal))return null;
  return {kind:'artist',url,credit:credit+' · '+license,source:'https://commons.wikimedia.org/wiki/'+encodeURIComponent(file.replaceAll(' ','_'))};
 }
 async function resolve(pairs,signal,report){
  let rows=[],artist='',title='';
  for(const [a,t] of pairs){
   if(signal.aborted)return null;
   const q='recording:'+quote(t)+' AND (artist:'+quote(a)+' OR artistname:'+quote(a)+' OR creditname:'+quote(a)+')';
   const data=await json(mb('recording',{query:q,limit:'20'}),signal,true);
   const found=(data.recordings||[]).filter(r=>exact(r,a,t)&&r.video!==true);
   if(found.length){rows=found;artist=a;title=t;break}
  }
  if(!rows.length){report('NO_RECORDING','No exact artist/title match in either order');return null}
  report('MATCH',artist+' – '+title);
  // Recording search embeds incomplete release metadata. Browse official releases
  // attached to the exact recording before selecting artwork; never trust a
  // compilation merely because the recording occurs on it.
  const embedded=rows.flatMap(r=>r.releases||[]).filter(r=>r.status==='Official'&&Array.isArray(r['release-group']?.['secondary-types'])&&(r['artist-credit']?.length||r['release-group']?.['artist-credit']?.length));
  const verified=[...embedded];
  let incomplete=false,lookupError=null;
  const hasAlbum=()=>rankReleases(verified,artist,rows).some(r=>r['release-group']?.['primary-type']==='Album'&&!r['release-group']?.['secondary-types']?.length);
  // Prefer recordings that already point at a plausible artist album or single,
  // then recordings with more known releases. Verify actual release credits below.
  const evidence=r=>(r.releases||[]).reduce((score,x)=>{
   const g=x['release-group']||{},types=g['secondary-types']||[];
   if(types.some(t=>['Compilation','Live','Remix','DJ-mix','Soundtrack'].includes(t)))return score;
   if(x['artist-credit']?.length&&!ownRelease(x,artist,rows))return score;
   return Math.max(score,g['primary-type']==='Album'?3:g['primary-type']==='Single'?2:g['primary-type']==='EP'?1:0);
  },0);
  const preferred=[...rows].sort((a,b)=>evidence(b)-evidence(a)||(b.releases||[]).length-(a.releases||[]).length);
  const recordingIds=[...new Set(preferred.map(r=>r.id).filter(mbid))].slice(0,2);
  if(hasAlbum())report('RELEASE_EMBEDDED','Verified official artist album already in recording search');
  else for(const recording of recordingIds){
   if(signal.aborted)return null;
   try{
    const data=await json(mb('release',{recording,inc:'artist-credits+release-groups',status:'official',limit:'100'}),signal,true);
    verified.push(...(data.releases||[]));
    if(Number(data['release-count'])>(data.releases||[]).length)incomplete=true;
    if(hasAlbum())break;
   }catch(e){if(signal.aborted)return null;incomplete=true;lookupError=e;report('RELEASE_PARTIAL',String(e?.message||e));break}
  }
  const releases=rankReleases([...new Map(verified.map(x=>[x.id,x])).values()],artist,rows);
  report('RELEASES','Eligible artist releases: '+releases.length+' / '+verified.length);
  if(!releases.length&&verified.length)report('RELEASE_FILTER',verified.slice(0,8).map(r=>[r.title,credits(r),r['release-group']?.['primary-type'],r['release-group']?.['secondary-types']?.join(',')||'',r.status].join(' / ')).join('; ').slice(0,900));
  // Keep the published ranking, but don't let editions of a single album
  // consume the budget for later groups (including the official single).
  const attempted=new Set(),groups=new Map();
  let limited=false;
  for(const r of releases){
   const g=r['release-group']?.id,key=mbid(g)?'release-group/'+g:'release/'+r.id;
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(r);
  }
  // Two concurrent probes of the same ranked album; preserve album priority.
  for(const [key,editions] of groups){
   if(signal.aborted)return null;
   const first=editions[0],paths=[...new Set([key,'release/'+first.id,...editions.slice(1).map(r=>'release/'+r.id)])];
   if(paths.length>3)limited=true;
   const available=paths.slice(0,3).filter(p=>!attempted.has(p));
   for(let i=0;i<available.length;i+=2){
    if(signal.aborted)return null;
    const batch=available.slice(i,i+Math.min(2,8-attempted.size));
    if(!batch.length){limited=true;break}
    for(const p of batch)attempted.add(p);
    const images=await Promise.all(batch.map(async path=>{
     const url='https://coverartarchive.org/'+path+'/front-250';
     return await imageWorks(url,signal)?{path,url}:null;
    }));
    const found=images.find(Boolean);
    if(found&&!signal.aborted){
     const album=first['release-group']?.title||first.title;
     report('RELEASE_SELECTED',album+' · '+(first.date||'')+' · '+found.path);
     return {kind:'album',url:found.url,credit:'Cover Art Archive · '+artist+' – '+album,source:'https://musicbrainz.org/'+found.path};
    }
   }
   if(attempted.size>=8){limited=true;break}
  }
  if(signal.aborted)return null;
  if(limited)report('IMAGE_BUDGET','Skipped album editions after the image probe limit');
  if(lookupError)throw lookupError;
  const photo=await artistPhoto(rows,artist,signal);
  if(!photo&&(limited||incomplete))return INCOMPLETE;
  if(!photo)report('NO_IMAGE','Recording matched, no usable album or artist image');
  return photo;
 }
 function cancel(){active?.controller.abort();active=null}
 function update(station,raw,apply,options={}){
  const pairs=candidates(raw,options.reverseFirst),key=pairs.length?normalize(raw).replace(/\s+[-–—]\s+/g,' – '):'';
  if(active?.station===station&&active.key===key&&(!active.retryAt||Date.now()<active.retryAt)){active.apply=apply;active.report=options.report;apply(active.art);return}
  cancel();apply(null);if(!pairs.length)return;
  const controller=new AbortController(),job={station,key,controller,apply,report:options.report,art:null};active=job;
  const report=(code,detail)=>{if(active===job)try{job.report?.(code,detail)}catch{}};
  const prior=cache[key];
  if(prior?.until>Date.now()&&(prior.art||prior.revision===6)){job.art=prior.art;if(prior.art){apply(prior.art);report('CACHE',prior.art.kind)}else{job.retryAt=prior.until;report('CACHE_MISS','Recent negative result')}return}
  if(Date.now()<blockedUntil&&!pairs.some(([a,t])=>{const q='recording:'+quote(t)+' AND (artist:'+quote(a)+' OR artistname:'+quote(a)+' OR creditname:'+quote(a)+')';return mbMemo.get(mb('recording',{query:q,limit:'20'}))?.until>Date.now()})){job.retryAt=blockedUntil;report('COOLDOWN','Retry after '+Math.ceil((blockedUntil-Date.now())/1000)+'s');return}
  const timeout=setTimeout(()=>{if(active===job){report('TIMEOUT','Artwork lookup timed out');active=null}controller.abort()},45000);
  resolve(pairs,controller.signal,report).then(art=>{if(active!==job||controller.signal.aborted)return;if(art===INCOMPLETE){job.retryAt=Date.now()+120000;report('INCOMPLETE','Release/image search limited; retry after 120s');job.apply(null);return}job.art=art;save(key,art,art?TTL:MISS);if(!art)job.retryAt=Date.now()+MISS;job.apply(art);if(art)report('FOUND',art.kind+' · '+art.credit)}).catch(e=>{if(active===job){report('ERROR',String(e?.message||e).slice(0,180));job.retryAt=Math.max(blockedUntil,Date.now()+30000)}}).finally(()=>clearTimeout(timeout));
 }
 root.RadioArtwork={update,cancel,split,candidates,same,exact,rankReleases};
})(window);
