/* Bộ nhận dạng dự phòng khi Chrome không trả chữ: tải một lần (~41 MB), sau đó chạy ngay trên máy, không cần mạng */
(function(w){
  const KEY='ta_asr_ok';
  let worker=null, state='none', waiters=[], prog={}, onProg=null, seq=0; const pend={};
  function flag(){ try{ return localStorage.getItem(KEY)==='1'; }catch(e){ return false; } }
  function supported(){ return !!(w.Worker && w.WebAssembly && w.fetch); }
  function ensure(){
    if(worker) return worker;
    worker=new Worker('./js/asr-worker.js',{type:'module'});
    worker.onmessage=e=>{ const m=e.data||{};
      if(m.type==='progress'){ if(m.file&&m.total) prog[m.file]={l:m.loaded,t:m.total}; const L=Object.values(prog).reduce((s,x)=>s+x.l,0), T=Object.values(prog).reduce((s,x)=>s+x.t,0); onProg&&onProg(L,T); }
      else if(m.type==='ready'){ state='ready'; try{ localStorage.setItem(KEY,'1'); }catch(e){} waiters.splice(0).forEach(f=>f.res()); }
      else if(m.type==='result'){ const p=pend[m.id]; if(p){ delete pend[m.id]; p.res({text:m.text,ms:m.ms}); } }
      else if(m.type==='error'){ if(m.id&&pend[m.id]){ pend[m.id].rej(new Error(m.msg)); delete pend[m.id]; } else { state='error'; w.ENAsr.lastError=m.msg; waiters.splice(0).forEach(f=>f.rej(new Error(m.msg))); } }
    };
    worker.onerror=e=>{ state='error'; w.ENAsr.lastError=e.message||'worker'; waiters.splice(0).forEach(f=>f.rej(new Error(w.ENAsr.lastError))); };
    return worker;
  }
  function load(progress){
    onProg=progress||onProg;
    if(state==='ready') return Promise.resolve();
    if(state==='error'){ try{ worker&&worker.terminate(); }catch(e){} worker=null; }
    state='loading'; prog={};
    return new Promise((res,rej)=>{ waiters.push({res,rej}); ensure().postMessage({type:'load'}); });
  }
  /* về 16 kHz mono, cắt phần có giọng (+0.3 s) */
  function to16k(pcm, sr){
    const r=sr/16000, n=Math.floor(pcm.length/r), o=new Float32Array(n);
    for(let i=0;i<n;i++){ const x=i*r, k=Math.floor(x), f=x-k; o[i]=(pcm[k]||0)*(1-f)+(pcm[k+1]||0)*f; }
    /* cắt lấy đoạn có giọng, đệm 0.5 s im lặng hai đầu (Whisper nhận tốt hơn), chuẩn hóa âm lượng */
    const hop=160, E=[]; for(let i=0;i+hop<=o.length;i+=hop){ let e=0; for(let k=0;k<hop;k++) e+=o[i+k]*o[i+k]; E.push(e/hop); }
    const mxE=Math.max(...E,1e-9); let a=E.findIndex(e=>e>mxE*0.01), b=E.length-1-[...E].reverse().findIndex(e=>e>mxE*0.01);
    if(a<0){ a=0; b=E.length-1; }
    const s0=Math.max(0,(a-30)*hop), s1=Math.min(o.length,(b+30)*hop);
    const pad=8000, out=new Float32Array((s1-s0)+2*pad); out.set(o.subarray(s0,s1),pad);
    let mx=0; for(let i=0;i<out.length;i++) mx=Math.max(mx,Math.abs(out[i]));
    if(mx>0){ const g=0.7/mx; for(let i=0;i<out.length;i++) out[i]*=g; }
    return out;
  }
  async function transcribe(pcm, sr, opts){
    opts=opts||{};
    if(state!=='ready') await load();
    const audio=to16k(pcm,sr); const id=++seq;
    const prompt=String(opts.prompt||'').replace(/[^ -~]/g,' ').trim().slice(0,80);
    return new Promise((res,rej)=>{ pend[id]={res,rej}; worker.postMessage({type:'run',id,audio,prompt},[audio.buffer]); setTimeout(()=>{ if(pend[id]){ delete pend[id]; rej(new Error('timeout')); } },60000); });
  }
  w.ENAsr={supported, load, transcribe, state:()=>state, downloaded:flag, lastError:''};
})(window);
