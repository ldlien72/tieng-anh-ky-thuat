/* Service worker — mạng trước cho HTML/JS/CSS để luôn nhận bản mới; cache trước chỉ cho ảnh và mô hình */
const APP_VERSION='v8';
const CACHE='takt-v8';
const MODEL_CACHE='takt-models';
const AUDIO_CACHE='takt-audio';
const ASSETS=['./','./index.html','./manifest.json',
  './css/app.css?v=8',
  './js/lessons.js?v=8','./js/data.js?v=8','./js/store.js?v=8','./js/speech.js?v=8','./js/tts.js?v=8','./js/voice.js?v=8',
  './js/acoustic.js?v=8','./js/asr.js?v=8','./js/asr-worker.js?v=8','./js/core.js?v=8','./js/app.js?v=8',
  './js/views1.js?v=8','./js/views2.js?v=8',
  './icons/icon-192.png','./icons/icon-512.png','./icons/icon-192-maskable.png','./icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png','./icons/favicon-32.png'];

function isModel(url){
  return url.origin!==self.location.origin && /huggingface|hf-mirror|xenova|onnxmodel|\.onnx($|\?)|\.wasm($|\?)/i.test(url.href);
}
function isAppShell(req, url){
  if(req.mode==='navigate') return true;
  const p=url.pathname;
  return /\/(index\.html)?$/.test(p) || p.endsWith('/sw.js') || p.includes('/js/') || p.includes('/css/');
}

self.addEventListener('install',ev=>{
  ev.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await c.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',ev=>{
  ev.waitUntil((async()=>{
    const keys=await caches.keys();
    const old=keys.filter(k=>k.startsWith('takt-') && k!==CACHE && k!==MODEL_CACHE && k!==AUDIO_CACHE);
    await Promise.all(old.map(k=>caches.delete(k)));
    await self.clients.claim();
    /* Tải lại vỏ ứng dụng từ mạng (không qua SW cũ) để cache không bị nhiễm bản cũ */
    try{
      const c=await caches.open(CACHE);
      const shell=ASSETS.filter(u=>/index\.html|\/js\/|\/css\/|\?v=/.test(u)||u==='./');
      await Promise.all(shell.map(async u=>{ try{ const res=await fetch(u,{cache:'no-store'}); if(res&&res.ok) await c.put(u,res.clone()); }catch(e){} }));
    }catch(e){}
    if(old.length){
      const cl=await self.clients.matchAll({type:'window',includeUncontrolled:true});
      await new Promise(r=>setTimeout(r,200));
      await Promise.all(cl.map(c=>{
        try{
          const u=new URL(c.url);
          u.searchParams.set('sw', APP_VERSION);
          return c.navigate(u.href);
        }catch(e){ return null; }
      }));
    }
  })());
});

self.addEventListener('fetch',ev=>{
  const req=ev.request; if(req.method!=='GET') return;
  const url=new URL(req.url);

  if(/\/audio\//.test(url.pathname)){
    ev.respondWith((async()=>{
      const c=await caches.open(AUDIO_CACHE);
      const cached=await c.match(req,{ignoreSearch:true});
      if(cached) return cached;
      const res=await fetch(req);
      if(res&&res.ok) c.put(req,res.clone());
      return res;
    })());
    return;
  }
  if(isModel(url)){
    ev.respondWith((async()=>{
      const cached=await caches.match(req);
      if(cached) return cached;
      const res=await fetch(req);
      if(res&&res.ok){ const c=await caches.open(MODEL_CACHE); c.put(req,res.clone()); }
      return res;
    })());
    return;
  }
  if(url.origin!==self.location.origin) return;

  if(isAppShell(req,url)){
    ev.respondWith((async()=>{
      try{
        const res=await fetch(req,{cache:'no-store'});
        if(res&&res.ok){ const c=await caches.open(CACHE); c.put(req,res.clone()); }
        return res;
      }catch(e){
        const cached=await caches.match(req)||await caches.match(req,{ignoreSearch:true});
        if(cached) return cached;
        if(req.mode==='navigate'){ const f=await caches.match('./index.html')||await caches.match('./index.html?v=8'); if(f) return f; }
        throw e;
      }
    })());
    return;
  }

  ev.respondWith((async()=>{
    const cached=await caches.match(req,{ignoreSearch:true});
    if(cached){
      ev.waitUntil(fetch(req).then(res=>{ if(res&&res.ok) caches.open(CACHE).then(c=>c.put(req,res.clone())); }).catch(()=>{}));
      return cached;
    }
    try{
      const res=await fetch(req);
      if(res&&res.ok){ const c=await caches.open(CACHE); c.put(req,res.clone()); }
      return res;
    }catch(e){ throw e; }
  })());
});
