const C='deen-v9';
const FILES=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('deen-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// Use the saved copy; only go online for things not saved yet.
// To release an update, change the version number in C above.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  if(u.origin===location.origin&&u.pathname.endsWith('duas-extra.json')){e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request)));return}
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:u.origin===location.origin});
    if(hit)return hit;
    const r=await fetch(e.request);
    if(r.ok||r.type==='opaque')c.put(e.request,r.clone());
    return r;
  }));
});
