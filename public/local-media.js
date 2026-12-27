/* Local media library. Files never leave the browser. IndexedDB stores blobs and
 * playlist IDs; the existing app owns the only playback graph. */
(function(root){
'use strict';
const formats=/\.(mp3|flac|wav|m4a|aac|ogg|opus|aiff|aif|mp4)$/i;
const isAudio=f=>formats.test(f.name)||/^audio\//i.test(f.type);
const clean=s=>String(s||'').replace(/\0/g,'').trim().slice(0,300);
const decode=(b,encoding='utf-8')=>{try{return clean(new TextDecoder(encoding).decode(b))}catch{return ''}};
const u32=(b,p)=>new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(p);
const sync=(b,p)=>((b[p]&127)<<21)|((b[p+1]&127)<<14)|((b[p+2]&127)<<7)|(b[p+3]&127);
const textFrame=b=>b.length?decode(b.subarray(1),['windows-1252','utf-16','utf-16be','utf-8'][b[0]]||'utf-8'):'';
function picture(bytes,mime){if(bytes.length>0&&bytes.length<=8*1024*1024&&/^image\/(jpeg|png|webp|gif)$/i.test(mime))return new Blob([bytes],{type:mime.toLowerCase()});return null}
function parseId3(b){
 const result={};if(b.length<10||decode(b.subarray(0,3))!=='ID3'||![3,4].includes(b[3])||(b[5]&0xc0))return result;
 const end=Math.min(b.length,10+sync(b,6));
 for(let p=10;p+10<=end;){
  const name=decode(b.subarray(p,p+4)),len=b[3]===4?sync(b,p+4):u32(b,p+4),flags=b[p+9];p+=10;
  if(!/^[A-Z0-9]{4}$/.test(name)||len<=0||p+len>end)break;
  const data=b.subarray(p,p+len);p+=len;if(flags)continue;
  const field={TIT2:'title',TPE1:'artist',TALB:'album',TRCK:'trackNumber'}[name];if(field)result[field]=textFrame(data);
  if(name==='APIC'&&!result.cover&&data.length>5){
   const mimeEnd=data.indexOf(0,1);if(mimeEnd<0||mimeEnd+2>=data.length)continue;
   const mime=decode(data.subarray(1,mimeEnd));let q=mimeEnd+2;
   if(data[0]===1||data[0]===2){while(q+1<data.length&&(data[q]||data[q+1]))q+=2;q+=2}
   else{const z=data.indexOf(0,q);q=z<0?data.length:z+1}
   result.cover=picture(data.subarray(q),mime);
  }
 }
 return result;
}
function parseFlac(b){
 const result={};if(b.length<8||decode(b.subarray(0,4))!=='fLaC')return result;
 const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
 for(let p=4;p+4<=b.length;){
  const flag=b[p],kind=flag&127,len=(b[p+1]<<16)|(b[p+2]<<8)|b[p+3];p+=4;
  const end=p+len;if(end>b.length)break;
  try{
   if(kind===4){let q=p;const read=()=>{if(q+4>end)throw Error();const n=dv.getUint32(q,true);q+=4;return n};const vendor=read();q+=vendor;const count=Math.min(read(),10000);
    for(let i=0;i<count;i++){const n=read();if(q+n>end)break;const tag=decode(b.subarray(q,q+n));q+=n;const eq=tag.indexOf('=');const key={TITLE:'title',ARTIST:'artist',ALBUM:'album',TRACKNUMBER:'trackNumber'}[tag.slice(0,eq).toUpperCase()];if(key&&!result[key])result[key]=tag.slice(eq+1)}
   }else if(kind===6&&!result.cover){let q=p+4;const read=()=>{if(q+4>end)throw Error();const n=dv.getUint32(q);q+=4;return n};const ml=read();if(q+ml>end)throw Error();const mime=decode(b.subarray(q,q+ml));q+=ml;const dl=read();q+=dl+16;const size=read();if(q+size<=end)result.cover=picture(b.subarray(q,q+size),mime)}
  }catch{}
  p=end;if(flag&128)break;
 }
 return result;
}
async function metadata(file){
 let tags={};try{const bytes=new Uint8Array(await file.slice(0,12*1024*1024).arrayBuffer());tags={...parseId3(bytes),...parseFlac(bytes)}}catch{}
 return {title:clean(tags.title)||file.name.replace(/\.[^.]+$/,''),artist:clean(tags.artist),album:clean(tags.album),trackNumber:clean(tags.trackNumber),cover:tags.cover||null};
}
const trackKey=f=>JSON.stringify([f.webkitRelativePath||f.name,f.size,f.lastModified]);
const order=(a,b)=>a.artist.localeCompare(b.artist)||a.album.localeCompare(b.album)||(parseInt(a.trackNumber)||0)-(parseInt(b.trackNumber)||0)||a.title.localeCompare(b.title);
function nextId(queue,id,n,random=false,repeat=false,automatic=false,rng=Math.random){
 if(!queue.length)return null;const i=queue.indexOf(id);
 if(automatic&&repeat==='one'&&i>=0)return id;
 if(random&&queue.length>1){const other=queue.filter(x=>x!==id);return other[Math.min(other.length-1,Math.floor(rng()*other.length))]}
 if(i<0)return n<0?queue[queue.length-1]:queue[0];
 const j=i+n;if(j>=0&&j<queue.length)return queue[j];
 return automatic&&!repeat?null:queue[(j+queue.length)%queue.length];
}
const time=s=>{s=Math.max(0,Math.floor(Number(s)||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
if(typeof module!=='undefined'&&module.exports){module.exports={parseId3,parseFlac,trackKey,nextId,time,isAudio};return}
if(!root.document)return;
const d=root.document,$=id=>d.getElementById(id),engine=()=>root.LocalMediaEngine;
let tracks=[],lists=[],selected=null,active=null,queue=[],view='radio',busy=false,random=false,repeat=false,db=null,coverUrls=[],played=new Set(),mediaListHidden=false;
const notice=s=>{$('mediaNotice').textContent=s};
function openDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open('amiganradio-local-media',1);req.onupgradeneeded=()=>{const db=req.result;db.createObjectStore('tracks',{keyPath:'id'});db.createObjectStore('lists',{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('blocked'))})}
function tx(store,mode,operation){return new Promise((resolve,reject)=>{if(!db){reject(Error('no storage'));return}const t=db.transaction(store,mode);let request;try{request=operation(t.objectStore(store))}catch(e){reject(e);return}t.oncomplete=()=>resolve(request?.result);t.onerror=()=>reject(t.error||request?.error);t.onabort=()=>reject(t.error||Error('aborted'))})}
const put=(store,record)=>tx(store,'readwrite',s=>s.put(record));
const del=(store,id)=>tx(store,'readwrite',s=>s.delete(id));
const getList=() => lists.find(l=>l.id===$('mediaPlaylist').value);
function visibleTracks(){
 const q=$('mediaSearch').value.toLocaleLowerCase(),artist=$('mediaArtist').value,album=$('mediaAlbum').value,list=getList();
 let found=tracks.filter(t=>(!artist||artist===t.artist)&&(!album||album===t.album)&&(!list||list.ids.includes(t.id))&&[t.title,t.artist,t.album].some(x=>x.toLocaleLowerCase().includes(q)));
 return list?found.sort((a,b)=>list.ids.indexOf(a.id)-list.ids.indexOf(b.id)):found.sort(order);
}
function options(el,values,label){const prior=el.value;el.replaceChildren();const blank=d.createElement('option');blank.value='';blank.textContent=label;el.append(blank);for(const [value,name] of values){const o=d.createElement('option');o.value=value;o.textContent=name;o.setAttribute('data-i18n-ignore','');el.append(o)}if([...el.options].some(o=>o.value===prior))el.value=prior}
function refreshFilters(){
 options($('mediaArtist'),[...new Set(tracks.map(t=>t.artist).filter(Boolean))].sort().map(x=>[x,x]),'Wszyscy wykonawcy');
 options($('mediaAlbum'),[...new Set(tracks.map(t=>t.album).filter(Boolean))].sort().map(x=>[x,x]),'Wszystkie albumy');
 options($('mediaPlaylist'),lists.map(x=>[x.id,x.name]),'Wszystkie utwory');
}
function buttons(){
 const has=tracks.some(t=>t.id===selected),list=getList();
 $('mediaAddToList').disabled=!has||!lists.length;
 $('mediaRemoveFromList').disabled=!has||!list||!list.ids.includes(selected);
 $('mediaRemoveTrack').disabled=!has;$('mediaDeleteList').disabled=!list;
}
function render(){
 const out=d.createDocumentFragment(),visible=visibleTracks();
 for(const u of coverUrls)URL.revokeObjectURL(u);coverUrls=[];
 for(const t of visible){
  const row=d.createElement('div');row.className='station mediaTrack'+(selected===t.id?' selected':'')+(active===t.id?' playing':'');row.setAttribute('role','listitem');row.dataset.id=t.id;
  const tune=d.createElement('button');tune.type='button';tune.className='tune';tune.setAttribute('aria-label',t.title+' '+t.artist);tune.setAttribute('aria-pressed',active===t.id?'true':'false');
  const img=d.createElement('img');img.alt='';img.loading='lazy';img.src=t.cover?URL.createObjectURL(t.cover):'icon.png';if(t.cover)coverUrls.push(img.src);
  const label=d.createElement('span'),name=d.createElement('strong'),detail=d.createElement('small');name.textContent=t.title;detail.textContent=[t.artist,t.album].filter(Boolean).join(' · ');label.append(name,detail);tune.append(img,label);
  tune.onclick=()=>{selected=t.id;playSelected()};
  const choose=d.createElement('button');choose.type='button';choose.className='mediaChoose';choose.textContent='⋯';choose.setAttribute('aria-label','Zaznacz utwór');choose.setAttribute('aria-pressed',String(selected===t.id));choose.onclick=()=>{selected=t.id;mark();buttons()};row.append(tune,choose);out.append(row);
 }
 if(!visible.length){const empty=d.createElement('p');empty.className='test-empty';empty.textContent=tracks.length?'Brak utworów spełniających kryteria.':'Dodaj pliki muzyczne lub folder.';out.append(empty)}
 $('mediaTracks').replaceChildren(out);buttons();
}
function mark(){for(const row of $('mediaTracks').querySelectorAll('.mediaTrack')){row.classList.toggle('selected',row.dataset.id===selected);row.classList.toggle('playing',row.dataset.id===active);row.querySelector('.tune').setAttribute('aria-pressed',row.dataset.id===active?'true':'false');row.querySelector('.mediaChoose').setAttribute('aria-pressed',String(row.dataset.id===selected))}}
function selectView(next){
 if(next===view)return;
 if(view==='media')mediaListHidden=$('mediaPanel').hidden;
 view=next;d.documentElement.dataset.contentView=view;
 $('sourceRadio').setAttribute('aria-pressed',String(view==='radio'));$('sourceMedia').setAttribute('aria-pressed',String(view==='media'));
 $('mediaPanel').hidden=view!=='media'||mediaListHidden;$('mediaSeekPanel').hidden=view!=='media';$('listToggle').setAttribute('aria-expanded',String(view==='media'?!$('mediaPanel').hidden:!$('playlist').hidden));
 $('prev').setAttribute('aria-label',view==='media'?'Poprzedni utwór':'Poprzednia stacja');$('next').setAttribute('aria-label',view==='media'?'Następny utwór':'Następna stacja');
 if(view==='radio')engine()?.chooseRadio(); // explicit source switch ends local playback, not palette/mode changes.
 if(view==='media'){refreshFilters();render()}
}
function start(id,replaceQueue=true){const t=tracks.find(t=>t.id===id);if(!t||!engine())return;selected=id;if(replaceQueue){queue=visibleTracks().map(t=>t.id);if(!queue.includes(id))queue=[id,...queue];played=new Set()}played.add(id);active=id;engine().start(t);mark();buttons()}
function playSelected(){if(engine()?.active()&&active===selected){engine().play();return}const visible=visibleTracks();const id=visible.some(t=>t.id===selected)?selected:visible[0]?.id;if(id)start(id);else notice('Dodaj pliki muzyczne.')}
function step(n,automatic=false){const candidates=queue.filter(id=>tracks.some(t=>t.id===id));const ids=engine()?.active()&&candidates.length?candidates:visibleTracks().map(t=>t.id);let id;if(random&&automatic&&repeat!=='one'){let remaining=ids.filter(x=>!played.has(x));if(!remaining.length&&repeat==='all'){played=new Set([active]);remaining=ids.filter(x=>!played.has(x));if(!remaining.length)remaining=ids}id=nextId(remaining,active,n,true,repeat,automatic)}else id=nextId(ids,active,n,random,repeat,automatic);if(id)start(id,!engine()?.active());else if(automatic)engine()?.stop()}
function syncState(s){
 const changed=active!==s.id;active=s.id;
 $('mediaSeekPanel').hidden=view!=='media';
 $('mediaSeek').disabled=!s.duration;$('mediaSeek').max=String(s.duration||0);
 if(d.activeElement!==$('mediaSeek')||!seeking)$('mediaSeek').value=String(s.position||0);
 $('mediaElapsed').textContent=time(s.position);$('mediaDuration').textContent=time(s.duration);
 if(changed)mark();
}
let seeking=false;
$('mediaSeek').addEventListener('pointerdown',()=>{seeking=true});
for(const event of ['pointerup','pointercancel','blur'])$('mediaSeek').addEventListener(event,()=>{seeking=false});
$('mediaSeek').oninput=()=>engine()?.seek(Number($('mediaSeek').value));
async function importFiles(files){
 if(busy||!db)return;busy=true;let added=0,skipped=0,failed=0;
 $('mediaImportFiles').disabled=$('mediaImportFolder').disabled=true;
 try{
  if(navigator.storage?.persist)try{await navigator.storage.persist()}catch{}
  for(const file of files){if(!isAudio(file)){skipped++;continue}const id=trackKey(file);if(tracks.some(t=>t.id===id)){skipped++;continue}
   notice('Import: '+file.name);
   try{const tags=await metadata(file),record={id,file,...tags};await put('tracks',record);tracks.push(record);added++}catch(e){failed++;if(e?.name==='QuotaExceededError')break}
  }
 }finally{busy=false;$('mediaImportFiles').disabled=$('mediaImportFolder').disabled=false;refreshFilters();render();notice('Dodano: '+added+' · Pominięto: '+skipped+' · Błędy: '+failed+(failed?' · Sprawdź wolne miejsce w pamięci.':''))}
}
$('sourceRadio').onclick=()=>selectView('radio');$('sourceMedia').onclick=()=>selectView('media');
$('mediaImportFiles').onclick=()=>$('mediaFiles').click();$('mediaImportFolder').onclick=()=>$('mediaFolder').click();
if(!('webkitdirectory' in $('mediaFolder')))$('mediaImportFolder').hidden=true;
for(const id of ['mediaFiles','mediaFolder'])$(id).onchange=e=>{const files=[...e.target.files];e.target.value='';importFiles(files)};
for(const id of ['mediaArtist','mediaAlbum','mediaPlaylist'])$(id).onchange=render;$('mediaSearch').oninput=render;
let listDialogMode='new',pendingTrack=null;
function openListDialog(mode){
 listDialogMode=mode;pendingTrack=selected;
 const creating=mode==='new';
 $('mediaListTitle').textContent=creating?'Nowa playlista':'Dodaj do playlisty';
 $('mediaListNameLabel').hidden=$('mediaListName').hidden=!creating;$('mediaListName').required=creating;$('mediaListName').value='';
 $('mediaListChoiceLabel').hidden=$('mediaListChoice').hidden=creating;$('mediaListChoice').required=!creating;
 options($('mediaListChoice'),lists.map(x=>[x.id,x.name]),'Wybierz playlistę');if(!creating&&getList())$('mediaListChoice').value=getList().id;
 $('mediaListDialog').showModal();(creating?$('mediaListName'):$('mediaListChoice')).focus();
}
$('mediaListCancel').onclick=()=>$('mediaListDialog').close();
$('mediaNewList').onclick=()=>{if(db)openListDialog('new')};
$('mediaListForm').onsubmit=async e=>{
 e.preventDefault();if(!db)return;
 try{
  if(listDialogMode==='new'){
   const name=$('mediaListName').value.trim();if(!name)return;
   const list={id:crypto.randomUUID?.()||String(Date.now()),name:name.slice(0,100),ids:[]};await put('lists',list);lists.push(list);refreshFilters();$('mediaPlaylist').value=list.id;
  }else{
   const list=lists.find(l=>l.id===$('mediaListChoice').value);if(!list||!tracks.some(t=>t.id===pendingTrack))return;
   if(!list.ids.includes(pendingTrack)){const changed={...list,ids:[...list.ids,pendingTrack]};await put('lists',changed);lists=lists.map(l=>l.id===changed.id?changed:l)}
  }
  $('mediaListDialog').close();render();
 }catch{notice('Nie udało się zapisać playlisty.')}
};
$('mediaDeleteList').onclick=async()=>{const list=getList();if(!list||!confirm('Usunąć playlistę?'))return;try{await del('lists',list.id);lists=lists.filter(x=>x.id!==list.id);refreshFilters();render()}catch{notice('Nie udało się usunąć playlisty.')}};
$('mediaAddToList').onclick=()=>{if(selected&&lists.length)openListDialog('add')};
$('mediaRemoveFromList').onclick=async()=>{const list=getList();if(!list||!selected)return;const changed={...list,ids:list.ids.filter(x=>x!==selected)};try{await put('lists',changed);lists=lists.map(l=>l.id===changed.id?changed:l);render()}catch{notice('Nie udało się zapisać playlisty.')}};
$('mediaRemoveTrack').onclick=async()=>{const id=selected;if(!id||!confirm('Usunąć utwór z biblioteki? Oryginalny plik pozostanie.'))return;try{if(active===id){engine()?.chooseRadio();active=null}await del('tracks',id);tracks=tracks.filter(t=>t.id!==id);selected=null;queue=queue.filter(x=>x!==id);for(const list of lists.filter(l=>l.ids.includes(id))){const changed={...list,ids:list.ids.filter(x=>x!==id)};await put('lists',changed);lists=lists.map(l=>l.id===changed.id?changed:l)}refreshFilters();render()}catch{notice('Nie udało się usunąć utworu.')}};
$('mediaShuffle').onclick=()=>{random=!random;$('mediaShuffle').setAttribute('aria-pressed',String(random))};
$('mediaRepeat').onclick=()=>{repeat=repeat===false?'all':repeat==='all'?'one':false;$('mediaRepeat').setAttribute('aria-pressed',String(!!repeat));$('mediaRepeat').textContent=repeat==='one'?'Powtarzaj 1':'Powtarzaj'};
root.LocalMedia={visible:()=>view==='media',sync:syncState,step,ended:()=>step(1,true),playSelected};
$('mediaImportFiles').disabled=$('mediaImportFolder').disabled=$('mediaNewList').disabled=true;
(async()=>{try{db=await openDb();tracks=await tx('tracks','readonly',s=>s.getAll());lists=await tx('lists','readonly',s=>s.getAll());$('mediaImportFiles').disabled=$('mediaImportFolder').disabled=$('mediaNewList').disabled=false;refreshFilters();render();notice('Muzyka jest przechowywana lokalnie.')}catch{notice('Pamięć lokalna niedostępna.')}})();
})(typeof window!=='undefined'?window:globalThis);
