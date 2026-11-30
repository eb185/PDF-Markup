const V='pdf-markup-v6';
const FILES=['./','index.html','manifest.webmanifest','pdf.min.js','pdf.worker.min.js','pdf-lib.min.js','icon-192.png','icon-512.png','icon-maskable.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='pm-shared').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.pathname.endsWith('/share')){
    e.respondWith((async()=>{try{const fd=await e.request.formData(),f=fd.get('file');
      if(f){const c=await caches.open('pm-shared');await c.put('shared-file',new Response(f,{headers:{'x-name':encodeURIComponent(f.name||'shared.pdf')}}))}}catch(err){}
      return Response.redirect('./?shared=1',303)})());return}
  if(e.request.method!=='GET')return;
  if(u.origin!==location.origin){ // Google Fonts: cache when online, use cache offline
    e.respondWith(caches.open(V).then(async c=>{try{const r=await fetch(e.request);c.put(e.request,r.clone());return r}catch(err){return (await c.match(e.request))||Response.error()}}));return}
  if(e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){
    e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const c=n.clone();caches.open(V).then(x=>x.put(e.request,c));return n})));
});
