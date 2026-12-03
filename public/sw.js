const CACHE='amiganradio-__BUILD_SHA__';
const SHELL=['./','index.html','style.css','app.js','hls.min.js','manifest.webmanifest','default_playlist.csv','stream-alternatives.json','icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('amiganradio-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||r.headers.has('range'))return;
e.respondWith((async()=>{const c=await caches.open(CACHE);if(r.mode==='navigate'){const shell=await c.match('index.html');if(shell)return shell;return fetch(r)}const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok&&u.pathname.includes('/picons/'))await c.put(r,res.clone());return res})())});
