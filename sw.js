/* Scope-aware offline shell for GitHub Pages and installed Stillroom. */
const ROOT=new URL(self.registration.scope),CACHE='stillroom-google-v10-8-2-'+ROOT.pathname+'-20261229-library-v1082';
const ASSETS=['./','index.html','style.css','app.js','sync.js','manifest.webmanifest','icon-192.png','icon-512.png','editorial.woff','favicon.svg'].map(x=>new URL(x,ROOT).href);
const PATHS=new Set(ASSETS.map(x=>new URL(x).pathname));
const SDK_CACHE='stillroom-google-sdk-13.5.1';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(x=>new Request(x,{cache:'reload'})));await self.skipWaiting()})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(((k.startsWith('stillroom-google-v10-8-2-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-8-1-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-8-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-7-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-6-1-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-6-'+ROOT.pathname+'-'))&&k!==CACHE)||k.startsWith('stillroom-google-v10-4-'+ROOT.pathname+'-')||k==='stillroom-v10-living-garden-20261229')await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET')return;
if(u.origin===ROOT.origin&&PATHS.has(u.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE),key=new URL(u.pathname,ROOT).href;try{const r=await fetch(req);if(r.ok&&!r.redirected)await c.put(key,r.clone());return r}catch{const cached=await c.match(key);return cached||(req.mode==='navigate'?await c.match(new URL('index.html',ROOT).href):null)||Response.error()}})());return}
// Only cache public pinned SDK scripts, never auth tokens or Firestore requests.
if(u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/13.5.1/')&&/\.js$/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(SDK_CACHE);const cached=await c.match(req);if(cached)return cached;const r=await fetch(req);if(r.ok)await c.put(req,r.clone());return r})())}
});
