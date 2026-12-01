/* Nhận dạng giọng offline (Whisper tiny.en, lượng tử hóa ~41 MB) — chạy trong Worker để không đứng màn hình */
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
env.allowLocalModels = false;
env.useBrowserCache = true;
let asr = null, loading = null;
async function load(){
  if(asr) return asr;
  if(!loading) loading = pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny.en', {
    dtype: 'q8', device: 'wasm',
    progress_callback: p => { if(p && (p.status==='progress' || p.status==='done')) self.postMessage({type:'progress', file:p.file, loaded:p.loaded||0, total:p.total||0, status:p.status}); }
  }).then(x => { asr = x; return x; });
  return loading;
}
self.onmessage = async e => {
  const m = e.data || {};
  try{
    if(m.type === 'load'){ await load(); self.postMessage({type:'ready'}); }
    else if(m.type === 'run'){
      const a = await load(); const t0 = performance.now();
      const opts={ chunk_length_s: 30, language:'english', task:'transcribe' };
      if(m.prompt){ opts.initial_prompt=m.prompt; opts.prompt=m.prompt; }
      const out = await a(m.audio, opts);
      self.postMessage({type:'result', id:m.id, text:(out && out.text || '').trim(), ms:Math.round(performance.now()-t0)});
    }
  }catch(err){ loading = null; self.postMessage({type:'error', id:m.id, msg:String(err && err.message || err)}); }
};
