/* Easy Record service worker. Cache name carries the version; user data lives in IndexedDB/localStorage and is never touched here. */
const V='5.0.0-beta.56',CACHE='er-shell-'+V;
const SHELL=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png?v=5.0.0-beta.56','./icons/icon-512.png?v=5.0.0-beta.56','./icons/icon-maskable-512.png?v=5.0.0-beta.56','./icons/apple-touch-icon.png?v=5.0.0-beta.56'];
/* Network-first with a timeout: on a stalled connection (weak signal, captive wifi) a fetch may never fail, so after TO ms we serve the cached copy if there is one.
   The network response still updates the cache in the background. No cached copy (first visit) -> keep waiting for the network. Network error -> cache, as before.
   Once a request has timed out, the next ones (config.js right after the page) don't wait again for 15s, so the app shows in ~3s instead of 3s per file. */
const TO=3000;let stall=0;
function fresh(e,net,cb){e.waitUntil(net.catch(()=>{}));const fb=()=>cb().catch(()=>null);return new Promise(ok=>{let t;const go=x=>{clearTimeout(t);ok(x)};
  t=setTimeout(()=>{stall=Date.now();fb().then(m=>{if(m)go(m)})},Date.now()-stall<15000?0:TO);
  net.then(x=>{stall=0;go(x)},()=>fb().then(m=>go(m||Response.error())))})}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('er-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(!['script','style','image','font','document','manifest',''].includes(r.destination))return;
  if(u.pathname.endsWith('/config.js')){e.respondWith(fresh(e,fetch(r).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(r,c)))}return x}),()=>caches.match(r)));return}
  if(r.mode==='navigate'&&!/\/(privacy|terms)\.html$/.test(u.pathname)){e.respondWith(fresh(e,fetch(r).then(x=>{if(x.ok&&(x.headers.get('content-type')||'').includes('text/html')&&(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))){const c=x.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put('./index.html',c)))}return x}),()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){const c=x.clone();caches.open(CACHE).then(k=>k.put(r,c))}return x})))});
