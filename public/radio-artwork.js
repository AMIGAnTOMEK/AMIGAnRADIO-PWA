/* Artwork follows verified live track RDS; never changes the audio or station list. */
(function(root){
 'use strict';
 const KEY='amiganradio.artwork.v2', TTL=7*86400000, MISS=15*60000, MAX=100;
 const normalize=s=>String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 const fold=s=>normalize(s).normalize('NFD').replace(/\p{M}/gu,'');
 const same=(a,b)=>normalize(a)===normalize(b)||fold(a)===fold(b);
 // Preserve internal dashes; try both orders only against exact recording evidence.
 function candidates(raw,reverseFirst=false){
  const parts=String(raw||'').trim().split(/\s+[-–—]\s+/).map(x=>x.trim());
  if(parts.length<2||parts.length>6||parts.some(x=>!x))return [];
  const pairs=[],seen=new Set();
  const add=(a,t)=>{const k=normalize(a)+'|'+normalize(t);if(a&&t&&a.length<=160&&t.length<=200&&!seen.has(k)&&!same(a,t)){seen.add(k);pairs.push([a,t])}};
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
 function save(key,art,ttl){
  cache[key]={art,until:Date.now()+ttl,at:Date.now()};
  cache=Object.fromEntries(Object.entries(cache).filter(([,v])=>v?.until>Date.now()).sort((a,b)=>b[1].at-a[1].at).slice(0,MAX));
  try{root.localStorage.setItem(KEY,JSON.stringify(cache))}catch{}
 }
 function delay(ms,signal){return new Promise((resolve,reject)=>{if(signal.aborted)return reject(signal.reason);const abort=()=>{clearTimeout(timer);reject(signal.reason)};const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve()},ms);signal.addEventListener('abort',abort,{once:true});})}
 async function json(url,signal,mb=false){
  if(mb){if(Date.now()<blockedUntil)throw Error('Artwork rate limited');await delay(Math.max(0,mbNext-Date.now()),signal);mbNext=Date.now()+1150;}
  const res=await fetch(url,{signal,headers:{Accept:'application/json'},credentials:'omit'});
  if(res.status===429||res.status>=500){const raw=res.headers.get('Retry-After');const ms=raw?(Number.isFinite(Number(raw))?Number(raw)*1000:Date.parse(raw)-Date.now()):60000;blockedUntil=Math.max(blockedUntil,Date.now()+Math.max(30000,ms||60000));throw Error('Artwork temporary HTTP '+res.status);}
  if(!res.ok)throw Error('Artwork HTTP '+res.status);
  return res.json();
 }
 function imageWorks(url,signal){return new Promise(resolve=>{
  if(signal.aborted)return resolve(false);
  const img=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);signal.removeEventListener('abort',abort);img.onload=img.onerror=null;resolve(ok)};
  const abort=()=>{finish(false);img.src=''};const timer=setTimeout(abort,6500);signal.addEventListener('abort',abort,{once:true});img.onload=()=>finish(img.naturalWidth>=80&&img.naturalHeight>=80);img.onerror=()=>finish(false);img.src=url;
 })}
 const credits=r=>(r['artist-credit']||[]).map(c=>(c.name||c.artist?.name||'')+(c.joinphrase||'')).join('');
 function exact(r,artist,title){return same(r.title,title)&&(same(credits(r),artist)||r['artist-credit']?.length===1&&same(r['artist-credit'][0]?.artist?.name,artist))}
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
   const found=(data.recordings||[]).filter(r=>exact(r,a,t));
   if(found.length){rows=found;artist=a;title=t;break}
  }
  if(!rows.length){report('NO_RECORDING','No exact artist/title match in either order');return null}
  report('MATCH',artist+' – '+title);
  const releases=[...new Map(rows.flatMap(r=>r.releases||[]).filter(x=>mbid(x.id)).map(x=>[x.id,x])).values()];
  releases.sort((a,b)=>Number(b.status==='Official')-Number(a.status==='Official')||Number(b['release-group']?.['primary-type']==='Album')-Number(a['release-group']?.['primary-type']==='Album'));
  const paths=[...new Set(releases.flatMap(r=>['release/'+r.id,...(mbid(r['release-group']?.id)?['release-group/'+r['release-group'].id]:[])]))].slice(0,8);
  for(const path of paths){
   if(signal.aborted)return null;
   const url='https://coverartarchive.org/'+path+'/front-250';
   if(await imageWorks(url,signal))return {kind:'album',url,credit:'Cover Art Archive · '+artist+' – '+title,source:'https://musicbrainz.org/'+path};
  }
  const photo=await artistPhoto(rows,artist,signal);
  if(!photo)report('NO_IMAGE','Recording matched, no usable album or artist image');
  return photo;
 }
 function cancel(){active?.controller.abort();active=null}
 function update(station,raw,apply,options={}){
  const pairs=candidates(raw,options.reverseFirst),key=pairs.length?normalize(raw).replace(/\s+[-–—]\s+/g,' – '):'';
  if(active?.station===station&&active.key===key){active.apply=apply;apply(active.art);return}
  cancel();apply(null);if(!pairs.length)return;
  if(Date.now()<blockedUntil)return;
  const controller=new AbortController(),job={station,key,controller,apply,art:null};active=job;
  const report=(code,detail)=>{if(active===job)try{options.report?.(code,detail)}catch{}};
  const prior=cache[key];
  if(prior?.until>Date.now()){job.art=prior.art;if(prior.art){apply(prior.art);report('CACHE',prior.art.kind)}else report('CACHE_MISS','Recent negative result');return}
  const timeout=setTimeout(()=>{if(active===job){report('TIMEOUT','Artwork lookup timed out');active=null}controller.abort()},40000);
  resolve(pairs,controller.signal,report).then(art=>{if(active!==job||controller.signal.aborted)return;job.art=art;save(key,art,art?TTL:MISS);job.apply(art);if(art)report('FOUND',art.kind+' · '+art.credit)}).catch(e=>{if(active===job){report('ERROR',String(e?.message||e).slice(0,180));blockedUntil=Math.max(blockedUntil,Date.now()+15000);active=null}}).finally(()=>clearTimeout(timeout));
 }
 root.RadioArtwork={update,cancel,split,candidates,same,exact};
})(window);
