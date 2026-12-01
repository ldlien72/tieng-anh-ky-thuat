/* Micro kiểu ELSA: nhấn 1 lần để nói, tự dừng khi im lặng (VAD lọc ồn), ghi âm để nghe lại, phân tích cao độ/ngữ điệu trên máy */
(function(w){
  const SENS={low:{mul:4.2,add:0.010},medium:{mul:3.0,add:0.006},high:{mul:2.0,add:0.003}};
  let S=null; /* phiên hiện tại */
  function settings(){ try{ return w.ENStore.micSettings(); }catch(e){ return {sensitivity:'medium',silenceMs:2000,preSpeechMs:8000,maxMs:18000}; } }
  function rmsOf(buf){ let s=0; for(let i=0;i<buf.length;i++) s+=buf[i]*buf[i]; return Math.sqrt(s/buf.length); }
  /* Ước lượng F0 bằng tự tương quan chuẩn hóa (70–400 Hz) */
  function pitch(buf, sr){
    const n=buf.length, minL=Math.floor(sr/400), maxL=Math.min(Math.floor(sr/70), n>>1);
    let best=0, bestL=0;
    let e0=0; for(let i=0;i<n-maxL;i++) e0+=buf[i]*buf[i];
    if(e0<1e-6) return 0;
    for(let L=minL;L<=maxL;L++){
      let c=0,e1=0; for(let i=0;i<n-maxL;i++){ c+=buf[i]*buf[i+L]; e1+=buf[i+L]*buf[i+L]; }
      const r=c/Math.sqrt(e0*e1+1e-9);
      if(r>best){ best=r; bestL=L; }
    }
    return best>0.55&&bestL? sr/bestL : 0;
  }
  function setState(card, st, msg){
    if(!card) return;
    card.setAttribute('data-mic', st);
    const b=card.querySelector('.mic-btn'); if(b){ b.classList.toggle('hot', st==='listening'||st==='waiting'); b.classList.toggle('scoring', st==='scoring'); b.textContent= st==='scoring'?'…':'🎤'; }
    const h=card.querySelector('.mic-hint'); if(h&&msg!=null) h.textContent=msg;
    const stop=card.querySelector('.mic-stop'); if(stop) stop.hidden=!(st==='listening'||st==='waiting');
  }
  function drawMeter(card, hist){
    const c=card&&card.querySelector('canvas.mic-meter'); if(!c) return;
    const ctx=c.getContext('2d'); const W=c.width,H=c.height; ctx.clearRect(0,0,W,H);
    const n=hist.length, bw=W/60;
    const col=getComputedStyle(document.documentElement).getPropertyValue('--mic')||'#d1265d';
    ctx.fillStyle=col.trim()||'#d1265d';
    for(let i=0;i<Math.min(60,n);i++){ const v=Math.min(1,hist[n-1-i]*9); const h=Math.max(2,v*H); ctx.fillRect(W-(i+1)*bw, (H-h)/2, bw-2, h); }
  }
  function live(card, text){ const el=card&&card.querySelector('.mic-live'); if(el) el.textContent=text||''; }

  async function start(card, opts){
    if(S&&S.active){ await stop('tap'); return; }
    opts=opts||{};
    try{ w.ENSpeech.stopSpeak(); }catch(e){}
    const cfg=settings(), sens=SENS[cfg.sensitivity]||SENS.medium;
    S={active:true, card, opts, alts:[], finals:[], interim:'', frames:[], hist:[], t0:performance.now(), speechAt:0, lastVoice:0, floor:0.004, calib:[], chunks:[], ended:false};
    setState(card,'waiting','Đang nghe… hãy nói');
    live(card,'');
    /* Micro + bộ lọc dải tần giọng người */
    try{
      S.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      const AC=w.AudioContext||w.webkitAudioContext; S.ac=new AC();
      const src=S.ac.createMediaStreamSource(S.stream);
      const hp=S.ac.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=85;
      const lp=S.ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3800;
      S.an=S.ac.createAnalyser(); S.an.fftSize=2048;
      src.connect(hp); hp.connect(lp); lp.connect(S.an);
      S.buf=new Float32Array(S.an.fftSize);
      try{ S.mr=new MediaRecorder(S.stream); S.mr.ondataavailable=e=>{ if(e.data&&e.data.size) S.chunks.push(e.data); }; S.mr.start(); }catch(e){ S.mr=null; }
    }catch(e){
      S.stream=null;
      if(!w.ENSpeech.recSupported()){ S.active=false; setState(card,'ready','Không mở được micro. Hãy cho phép micro, mở bằng Chrome qua HTTPS. Có thể tự chấm bên dưới.'); if(opts.onResult) opts.onResult({error:'nomic', alts:[]}); return; }
    }
    /* Nhận dạng giọng nói (máy chủ của trình duyệt) */
    if(w.ENSpeech.recSupported() && !opts.noRec){
      try{
        const r=w.ENSpeech.createRec(); S.rec=r;
        r.onresult=ev=>{
          let interim='';
          for(let i=ev.resultIndex;i<ev.results.length;i++){
            const res=ev.results[i];
            if(res.isFinal){ const alts=[]; for(let k=0;k<res.length;k++) alts.push({text:res[k].transcript,conf:res[k].confidence}); S.finals.push(alts); }
            else interim+=res[0].transcript;
          }
          S.interim=interim; S.lastVoice=performance.now(); if(!S.speechAt) S.speechAt=S.lastVoice;
          live(card, S.finals.map(a=>a[0].text).join(' ')+' '+interim);
        };
        r.onerror=ev=>{ S.recErr=ev.error; if(ev.error==='audio-capture'&&S.stream){ /* nhường micro cho bộ nhận dạng */ try{S.stream.getTracks().forEach(t=>t.stop());}catch(e){} S.stream=null; try{ r.start(); }catch(e){} } };
        r.onend=()=>{ S.recEnded=true; if(S.active && !S.ended && !S.stopping){ try{ r.start(); }catch(e){} } };
        r.start();
      }catch(e){ S.rec=null; }
    }
    const loop=()=>{
      if(!S||!S.active) return;
      const now=performance.now(), el=now-S.t0;
      let v=0;
      if(S.an&&S.stream){
        S.an.getFloatTimeDomainData(S.buf); v=rmsOf(S.buf);
        if(el<400){ S.calib.push(v); S.floor=Math.max(0.002, S.calib.reduce((a,b)=>a+b,0)/S.calib.length); }
        const thr=S.floor*sens.mul+sens.add;
        const voiced=v>thr && el>=400;
        let f0=0; if(voiced){ const h=S.buf.length>>1, d=S.dec||(S.dec=new Float32Array(h)); for(let i=0;i<h;i++) d[i]=(S.buf[2*i]+S.buf[2*i+1])*0.5; f0=pitch(d,S.ac.sampleRate/2); }
        S.frames.push({t:el,rms:v,f0});
        if(voiced){ S.lastVoice=now; if(!S.speechAt) S.speechAt=now; }
        S.hist.push(v); if(S.hist.length>120) S.hist.shift();
        drawMeter(card,S.hist);
      }
      if(S.speechAt){ setState(card,'listening','Đang nghe… nói xong máy tự dừng'); }
      const sil=now-(S.lastVoice||S.t0);
      if(S.speechAt && sil>cfg.silenceMs){ stop('silence'); return; }
      if(!S.speechAt && el>cfg.preSpeechMs){ stop('timeout-pre'); return; }
      if(el>cfg.maxMs){ stop('timeout-max'); return; }
      S.raf=requestAnimationFrame(loop);
    };
    S.raf=requestAnimationFrame(loop);
  }
  async function stop(reason){
    if(!S||!S.active||S.stopping) return;
    const sess=S; sess.stopping=true; cancelAnimationFrame(sess.raf);
    setState(sess.card,'scoring','Đang chấm…');
    if(sess.rec){ try{ sess.rec.stop(); }catch(e){} await new Promise(r=>{ let n=0; const t=setInterval(()=>{ if(sess.recEnded||++n>25){ clearInterval(t); r(); } },60); }); }
    let url=null;
    if(sess.mr && sess.mr.state!=='inactive'){ await new Promise(r=>{ sess.mr.onstop=r; try{ sess.mr.stop(); }catch(e){ r(); } }); }
    if(sess.chunks.length){ try{ url=URL.createObjectURL(new Blob(sess.chunks,{type:sess.chunks[0].type||'audio/webm'})); }catch(e){} }
    try{ sess.stream&&sess.stream.getTracks().forEach(t=>t.stop()); }catch(e){}
    try{ sess.ac&&sess.ac.close(); }catch(e){}
    sess.active=false; sess.ended=true;
    /* gộp kết quả: ghép các đoạn final, lấy các phương án */
    let alts=[];
    if(sess.finals.length){
      const first=sess.finals.map(a=>a[0].text).join(' ');
      alts.push({text:first,conf:avg(sess.finals.map(a=>a[0].conf||0.8))});
      if(sess.finals.length===1) sess.finals[0].slice(1).forEach(a=>alts.push({text:a.text,conf:a.conf||0.6}));
    }
    if(sess.interim) alts.push({text:(alts[0]?alts[0].text+' ':'')+sess.interim,conf:0.6});
    const res={reason, alts, frames:sess.frames, audioUrl:url, recErr:sess.recErr, recUsed:!!sess.rec, spoke:!!sess.speechAt};
    setState(sess.card,'ready',reason==='timeout-pre'?'Chưa nghe thấy giọng. Nhấn micro để thử lại.':'Nhấn micro để nói lại');
    S=null;
    if(sess.opts.onResult) sess.opts.onResult(res);
  }
  function avg(a){ return a.length?a.reduce((x,y)=>x+y,0)/a.length:0; }
  /* Ngữ điệu: so sánh cao độ phần cuối với phần giữa */
  function intonation(frames){
    const v=(frames||[]).filter(f=>f.f0>0);
    if(v.length<8) return null;
    const f=v.map(x=>12*Math.log2(x.f0/100)); /* nửa cung */
    const med=f.slice().sort((a,b)=>a-b)[f.length>>1];
    const sm=f.map((x,i)=>{ const a=f.slice(Math.max(0,i-2),i+3); return a.reduce((p,c)=>p+c,0)/a.length; });
    const n=sm.length, tail=sm.slice(Math.floor(n*0.8)), mid=sm.slice(Math.floor(n*0.3),Math.floor(n*0.75));
    const d=avg(tail)-avg(mid.length?mid:sm);
    const range=Math.max(...sm)-Math.min(...sm);
    return {contour:sm.map(x=>x-med), t:v.map(x=>x.t), endDelta:d, range, dir:d>1.5?'up':d<-1.5?'down':'flat'};
  }
  function contourSVG(into, width, height){
    if(!into) return '';
    width=width||300; height=height||80;
    const c=into.contour, n=c.length, mn=Math.min(...c,-6), mx=Math.max(...c,6);
    const pts=c.map((y,i)=>((i/(n-1))*width).toFixed(1)+','+(height-((y-mn)/(mx-mn))*height).toFixed(1)).join(' ');
    return '<svg class="pitch-svg" viewBox="0 0 '+width+' '+height+'" width="100%" height="'+height+'" role="img" aria-label="Đường cao độ giọng"><polyline fill="none" stroke="var(--violet)" stroke-width="3" stroke-linejoin="round" points="'+pts+'"/></svg>';
  }
  w.ENVoice={start, stop, isActive:()=>!!(S&&S.active), intonation, contourSVG};
})(window);
