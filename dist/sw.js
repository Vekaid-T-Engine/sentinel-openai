const CACHE='sentinel-shell-1.0.0';
const FILES=['./','./index.html','./style.css','./app.js','./model.js','./storage.js','./i18n.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sentinel-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 // Only our explicitly known public shell. Never cache auth endpoints or user exports.
 const allowed=FILES.map(f=>new URL(f,self.registration.scope).href);
 if(!allowed.includes(url.href))return;
 event.respondWith(caches.open(CACHE).then(async cache=>{
   const hit=await cache.match(event.request);
   if(hit)return hit;
   return fetch(event.request);
 }));
});
