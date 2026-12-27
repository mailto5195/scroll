// Saves the app on the device. Opens from the saved copy; when online, fetches any newer copy for next time.
const CACHE='scroll-maker';
const FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  const key=e.request.mode==='navigate'&&/\/(index\.html)?$/.test(url.pathname)?'./':e.request;
  const fresh=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await (await caches.open(CACHE)).put(key,r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(hit=>hit||fresh));
});
