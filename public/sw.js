const BUILD='__BUILD_SHA__', CACHE='amiganradio-'+BUILD;
const SHELL=['index.html','style.css','app.js','hls.min.js','mpg123-decoder.min.js','aac-decoder.min.js','wasm-stream.js','pcm-worklet.js','manifest.webmanifest','default_playlist.csv','stream-alternatives.json','icon.png','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','launcher-192.png','launcher-512.png','launcher-maskable-192.png','launcher-maskable-512.png','i18n.js','radio-skins.js','radio-artwork.js','local-media.js'];
const scoped=name=>new URL(name,self.registration.scope);
async function fresh(name){
 const u=scoped(name);u.searchParams.set('build',BUILD);
 const res=await fetch(u,{cache:'reload'});
 if(!res.ok)throw Error('Missing '+name+' '+res.status);
 return res;
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const v=await (await fresh('version.json')).json();
 if(v.commit!==BUILD)throw Error('Deployment not yet consistent');
 const responses=await Promise.all(SHELL.map(fresh));
 const html=await responses[0].clone().text();
 if(!html.includes('content="'+BUILD+'"'))throw Error('Stale index');
 const js=await responses[2].clone().text();
 if(!js.includes(BUILD))throw Error('Stale app');
 const c=await caches.open(CACHE);
 await Promise.all(SHELL.map((name,i)=>c.put(scoped(name),responses[i])));
 await c.put(scoped(''),await c.match(scoped('index.html')));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('amiganradio-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||r.headers.has('range'))return;
 if(u.pathname===scoped('version.json').pathname){e.respondWith(fetch(r,{cache:'no-store'}));return}
 e.respondWith((async()=>{const c=await caches.open(CACHE);
 if(r.mode==='navigate'){const shell=await c.match(scoped('index.html'));if(shell)return shell;return fetch(r)}
 const hit=await c.match(r);if(hit)return hit;
 const res=await fetch(r);if(res.ok&&u.pathname.includes('/picons/'))await c.put(r,res.clone());return res})());
});

self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});const client=list.find(c=>c.url.startsWith(self.registration.scope));if(client){await client.focus();return}await self.clients.openWindow(self.registration.scope)})())});
