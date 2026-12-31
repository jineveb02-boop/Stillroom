/* Scope-aware offline shell for GitHub Pages and installed Stillroom. */
const ROOT=new URL(self.registration.scope),CACHE='stillroom-google-v11-'+ROOT.pathname+'-20261231-mandala-v112';
const ASSETS=['./','index.html','style.css','app.js','sync.js','manifest.webmanifest','icon-192.png','icon-512.png','editorial.woff','favicon.svg','focus-lofi.wav','journal-handwriting.woff'].map(x=>new URL(x,ROOT).href);
const PATHS=new Set(ASSETS.map(x=>new URL(x).pathname));
const SDK_CACHE='stillroom-google-sdk-13.5.1';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(ASSETS.map(x=>new Request(x,{cache:'reload'})));await self.skipWaiting()})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(((k.startsWith('stillroom-google-v11-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-10-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-9-1-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-9-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-8-2-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-8-1-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-8-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-7-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-6-1-'+ROOT.pathname+'-')||k.startsWith('stillroom-google-v10-6-'+ROOT.pathname+'-'))&&k!==CACHE)||k.startsWith('stillroom-google-v10-4-'+ROOT.pathname+'-')||k==='stillroom-v10-living-garden-20261229')await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET')return;
if(u.origin===ROOT.origin&&u.pathname===new URL('focus-lofi.wav',ROOT).pathname){
 e.respondWith((async()=>{
  const c=await caches.open(CACHE),key=new URL('focus-lofi.wav',ROOT).href;
  let response=await c.match(key);
  if(!response){try{response=await fetch(key);if(!response.ok||response.status!==200)return response;await c.put(key,response.clone())}catch{return Response.error()}}
  const range=req.headers.get('Range');if(!range)return response;
  const data=await response.arrayBuffer(),size=data.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(range);
  let first,last;
  if(m&&(m[1]||m[2])){if(!m[1]){first=Math.max(0,size-Number(m[2]));last=size-1}else{first=Number(m[1]);last=m[2]?Math.min(size-1,Number(m[2])):size-1}}
  if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<0||first>=size||last<first)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(data.slice(first,last+1),{status:206,headers:{'Content-Type':'audio/wav','Accept-Ranges':'bytes','Content-Range':'bytes '+first+'-'+last+'/'+size,'Content-Length':String(last-first+1)}})
 })());return
}
if(u.origin===ROOT.origin&&PATHS.has(u.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE),key=new URL(u.pathname,ROOT).href;try{const r=await fetch(req);if(r.ok&&!r.redirected)await c.put(key,r.clone());return r}catch{const cached=await c.match(key);return cached||(req.mode==='navigate'?await c.match(new URL('index.html',ROOT).href):null)||Response.error()}})());return}
// Only cache public pinned SDK scripts, never auth tokens or Firestore requests.
if(u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/13.5.1/')&&/\.js$/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(SDK_CACHE);const cached=await c.match(req);if(cached)return cached;const r=await fetch(req);if(r.ok)await c.put(req,r.clone());return r})())}
});
