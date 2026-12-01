/* Service worker — lưu toàn bộ tệp để học offline */
const CACHE='takt-v5';
const ASSETS=['./','./index.html','./manifest.json','./css/app.css','./js/lessons.js','./js/data.js','./js/store.js','./js/speech.js','./js/voice.js','./js/acoustic.js','./js/asr.js','./js/asr-worker.js','./js/core.js','./js/app.js','./js/views1.js','./js/views2.js',
  './icons/icon-192.png','./icons/icon-512.png','./icons/icon-192-maskable.png','./icons/icon-512-maskable.png','./icons/apple-touch-icon.png','./icons/favicon-32.png'];
self.addEventListener('install',ev=>{ ev.waitUntil((async()=>{ const c=await caches.open(CACHE); await c.addAll(ASSETS); await self.skipWaiting(); })()); });
self.addEventListener('activate',ev=>{ ev.waitUntil((async()=>{ const keys=await caches.keys(); await Promise.all(keys.filter(k=>k.startsWith('takt-')&&k!==CACHE).map(k=>caches.delete(k))); await self.clients.claim(); })()); });
self.addEventListener('fetch',ev=>{
  const req=ev.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(url.origin!==self.location.origin) return;
  ev.respondWith((async()=>{
    const cached=await caches.match(req,{ignoreSearch:true});
    if(cached){ ev.waitUntil(fetch(req).then(res=>{ if(res&&res.ok) caches.open(CACHE).then(c=>c.put(req,res.clone())); }).catch(()=>{})); return cached; }
    try{ const res=await fetch(req); if(res&&res.ok){ const c=await caches.open(CACHE); c.put(req,res.clone()); } return res; }
    catch(e){ if(req.mode==='navigate'){ const f=await caches.match('./index.html'); if(f) return f; } throw e; }
  })());
});
