const C='molouk-elbahr-v5';
const CORE=['./','index.html','assets/menu-data.js','assets/prices.js','assets/logo.svg','assets/icon-192.png','assets/fonts/tajawal-500.woff2','assets/fonts/tajawal-800.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('molouk-elbahr')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/prices/'))return;
  const fresh=e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('menu-data.js')||u.pathname.endsWith('prices.js');
  const key=u.pathname.endsWith('prices.js')?u.origin+u.pathname:e.request;
  if(fresh){ // network first so prices stay up to date
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(key,cp));return r}).catch(()=>caches.match(key).then(r=>r||caches.match('index.html'))));
  }else{
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res})));
  }
});
