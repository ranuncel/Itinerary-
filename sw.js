const V='itin-aa064d9c29';const F=["./", "index.html", "manifest.webmanifest", "fonts/jersey10.woff2", "fonts/geistmono500.woff2", "fonts/geist400.woff2", "fonts/geist500.woff2", "fonts/geist600.woff2", "fonts/geist700.woff2", "fonts/geist800.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('data.enc'))return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>{const net=fetch(e.request).then(res=>{if(res.ok){const cl=res.clone();caches.open(V).then(c=>c.put(e.request,cl))}return res}).catch(()=>r);return r||net}))});
