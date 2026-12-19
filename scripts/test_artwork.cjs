'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(process.env.ARTWORK_TEST_SOURCE || require('node:path').join(__dirname,'../public/radio-artwork.js'),'utf8');
const uuid=n=>'00000000-0000-4000-8000-'+n.toString(16).padStart(12,'0');
const artist='Tanita Tikaram', title='Twist in My Sobriety';
const credit=(name=artist,id=uuid(1))=>[{name,artist:{name,id}}];
const groupAlbum=uuid(10),groupSingle=uuid(20),groupCompilation=uuid(30);
const path=id=>'release-group/'+id;
const recording={id:uuid(2),title,'artist-credit':credit()};
function release(id,group,name,type,own=true){
 const who=own?credit():credit('Various Artists','89ad4ac3-39f7-470e-963a-56509c546377');
 return {id:uuid(id),title:name,status:'Official',date:'1988',
  'artist-credit':who,'release-group':{id:group,title:name,'primary-type':type,
  'secondary-types':own?[]:['Compilation'],'first-release-date':'1988','artist-credit':who}};
}
const album=Array.from({length:8},(_,i)=>release(101+i,groupAlbum,'Ancient Heart','Album'));
const single=release(200,groupSingle,title,'Single');
const compilation=release(300,groupCompilation,'Dance Anthems Classics','Album',false);
async function run(releases,working,raw=artist+' – '+title,match=recording){
 const calls=[],events=[],requests=[],writes=[],window={localStorage:{getItem:()=>null,setItem(key,value){writes.push(JSON.parse(value))}}};
 class Image {
  set src(url){
   if(!url)return;
   const p=new URL(url).pathname.slice(1).replace(/\/front-250$/,'');
   calls.push(p);
   queueMicrotask(()=>{this.naturalWidth=250;this.naturalHeight=250;
    if(working.includes(p))this.onload?.();else this.onerror?.();});
  }
 }
 const fetch=async s=>{const url=new URL(s);requests.push(url.pathname);let data;
  if(url.pathname.endsWith('/recording'))data={recordings:[match]};
  else if(url.pathname.endsWith('/release'))data={releases};
  else if(url.pathname.startsWith('/ws/2/artist/'))data={relations:[]};
  else throw Error('Unexpected mocked request '+url);
  return {ok:true,status:200,json:async()=>data};
 };
 vm.runInNewContext(source,{window,Image,fetch,AbortController,URL,URLSearchParams,Date,
  setTimeout:(fn,ms)=>setTimeout(fn,ms>=6500?ms:0),clearTimeout});
 let art;
 await new Promise((resolve,reject)=>{
  const deadline=setTimeout(()=>{window.RadioArtwork.cancel();reject(Error('Mocked lookup stalled'))},1000);
  let applications=0;
  window.RadioArtwork.update('station',raw,value=>{
   if(++applications===1)return;
   art=value;clearTimeout(deadline);resolve();
  },{report:(code,detail)=>events.push({code,detail})});
 });
 return {art,calls,events,requests,writes};
}
test('original album beats the single and a Various Artists compilation',async()=>{
 const x=await run([compilation,single,...album],[path(groupAlbum),path(groupSingle),path(groupCompilation)]);
 assert.deepEqual(x.calls,[path(groupAlbum),'release/'+uuid(101)]);
 assert.match(x.art.credit,/Ancient Heart/);
});
test('album editions cannot starve the official single',async()=>{
 const x=await run([compilation,...album,single],[path(groupSingle),path(groupCompilation)]);
 assert.deepEqual(x.calls,[path(groupAlbum),'release/'+uuid(101),'release/'+uuid(102),path(groupSingle),'release/'+uuid(200)]);
 assert.match(x.art.source,new RegExp(groupSingle+'$'));
});
test('probe budget is distinguished from confirmed no artwork',async()=>{
 const groups=Array.from({length:9},(_,i)=>release(500+i,uuid(1000+i),'Album '+i,'Album'));
 const limited=await run([...album,...groups,single],[]);
 assert.equal(limited.art,null);
 assert.equal(limited.calls.length,8);
 assert.ok(limited.events.some(x=>x.code==='IMAGE_BUDGET'));
 assert.ok(!limited.events.some(x=>x.code==='NO_IMAGE'));
 assert.ok(limited.events.some(x=>x.code==='INCOMPLETE'));
 assert.equal(limited.writes.length,0,'incomplete search must not populate negative cache');
 const noImage=await run([album[0]],[]);
 assert.ok(noImage.events.some(x=>x.code==='NO_IMAGE'));
 assert.equal(noImage.writes.length,1);
 assert.equal(Object.values(noImage.writes[0])[0].art,null);
});
test('internal spaced dashes compare without loosening artist or title',async()=>{
 const x=await run(album,[path(groupAlbum)],artist+' – Example – Song',{...recording,title:'Example — Song'});
 assert.match(x.art.credit,/Ancient Heart/);
});
test('verified embedded original album avoids a release browse request',async()=>{
 const x=await run([], [path(groupAlbum)],artist+' – '+title,{...recording,releases:[compilation,album[0]]});
 assert.match(x.art.credit,/Ancient Heart/);
 assert.equal(x.requests.filter(p=>p.endsWith('/release')).length,0);
 assert.ok(x.events.some(e=>e.code==='RELEASE_EMBEDDED'));
});
test('incomplete embedded metadata is not accepted as proof of album ownership',async()=>{
 const unverified={...album[0],'artist-credit':undefined,'release-group':{...album[0]['release-group'],'artist-credit':undefined}};
 const x=await run([single,compilation], [path(groupSingle),path(groupAlbum)],artist+' – '+title,{...recording,releases:[unverified]});
 assert.match(x.art.source,new RegExp(groupSingle+'$'));
 assert.ok(x.requests.some(p=>p.endsWith('/release')));
 assert.ok(!x.calls.includes(path(groupAlbum)));
});
test('broadcaster corrections retain precise artist and title matching',()=>{
 const window={localStorage:{getItem:()=>null}};
 vm.runInNewContext(source,{window});
 const a=window.RadioArtwork;
 for(const [raw,expectedArtist,expectedTitle] of [
  ['Gypsy Kings – Volare','Gipsy Kings','Volare'],
  ["Guns N'Roses – November Rain","Guns N' Roses","November Rain"],
  ['George Harrisson – I Got My Mind Set on You','George Harrison','Got My Mind Set on You'],
  ['ENYA – ORINOCCO FLOW','Enya','Orinoco Flow'],
  ["Billy Joel – We Didn`t Start the Fire","Billy Joel","We Didn't Start the Fire"]
 ]){
  const [name,title]=a.candidates(raw)[0];
  assert.ok(a.same(name,expectedArtist));
  assert.ok(a.same(title,expectedTitle));
 }
 assert.ok(a.candidates('Artist – Song (Radio Edit)').some(x=>x.join('|')==='Artist|Song'));
 assert.ok(!a.candidates("Simple Minds – Don't You (Forget About Me)").some(x=>x[1]==="Don't You"));
 assert.ok(!a.same('Like a Prayer','Like a Virgin'));
});
