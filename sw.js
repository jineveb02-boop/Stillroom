const CACHE='stillroom-v10-living-garden-20261229';
const ASSETS=['/','/index.html','/style.css','/app.js','/sync.js','/manifest.webmanifest','/icon-192.png','/icon-512.png','/editorial.woff'];
const STATIC=new Set(ASSETS.map(x=>new URL(x,self.location.origin).pathname));
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('stillroom-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==location.origin||!STATIC.has(url.pathname))return;
 e.respondWith(fetch(req).then(async r=>{if(r.ok&&!r.redirected){const c=await caches.open(CACHE);await c.put(url.pathname,r.clone());return r}if(req.mode==='navigate'){return (await caches.match('/'))||r}return r}).catch(async()=> (await caches.match(url.pathname))||(req.mode==='navigate'?await caches.match('/index.html'):Response.error())))});
