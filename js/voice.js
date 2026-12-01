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

  /* ---- Thông báo lỗi tiếng Việt cho từng trường hợp ---- */
  const MSG={
    'insecure':'Micro chỉ chạy khi mở ứng dụng qua HTTPS (link github.io). Hãy mở lại bằng link https.',
    'no-media':'Trình duyệt này không cho thu âm. Hãy mở bằng Chrome trên Android hoặc máy tính.',
    'not-allowed':'Micro đang bị chặn. Trên Android: bấm biểu tượng ổ khóa (hoặc ⋮ → Cài đặt trang / Thông tin ứng dụng → Quyền) → cho phép Micro, rồi đóng hẳn ứng dụng và mở lại.',
    'service-not-allowed':'Chrome không cho dùng dịch vụ nhận dạng giọng. Kiểm tra quyền Micro của Chrome và ứng dụng “Google” (Cài đặt → Ứng dụng → Google → Quyền → Micro).',
    'no-device':'Không tìm thấy micro trên máy. Kiểm tra tai nghe / micro rồi thử lại.',
    'busy':'Micro đang bị ứng dụng khác dùng (gọi điện, ghi âm, Zalo…). Tắt ứng dụng đó rồi thử lại.',
    'audio-capture':'Máy không cho vừa ghi âm vừa nhận dạng giọng cùng lúc. Ứng dụng đã tự chuyển sang chế độ chỉ nhận dạng — hãy nhấn micro và nói lại.',
    'network':'Nhận dạng giọng của Chrome cần mạng (Wi-Fi/4G). Kiểm tra mạng rồi thử lại — có thể nghe lại giọng mình và tự chấm bên dưới.',
    'no-rec':'Trình duyệt này không có nhận dạng giọng (thường gặp trên iPhone/Safari, Firefox, Cốc Cốc). Hãy dùng Chrome. Tạm thời: nghe lại giọng mình và tự chấm bên dưới.',
    'no-speech':'Chưa nghe thấy giọng. Nhấn micro, chờ vòng đỏ sáng rồi nói to, rõ, gần máy hơn.',
    'no-text':'Máy có nghe thấy giọng nhưng không nhận ra chữ nào. Nói chậm, rõ từng từ, gần micro hơn rồi thử lại.',
    'language-not-supported':'Máy chưa có gói nhận dạng tiếng Anh (en-US). Vào Cài đặt → Google → Giọng nói → Ngôn ngữ, thêm English (US).',
    'no-text-switch':'Máy thu được âm thanh nhưng bộ nhận dạng không trả chữ (Android không cho dùng micro cho 2 việc cùng lúc). Ứng dụng đã chuyển sang chế độ chỉ nhận dạng — nhấn micro và nói lại.',
    'start-fail':'Không khởi động được micro. Đóng hẳn ứng dụng rồi mở lại.'
  };
  w.ENMicMsg=MSG;
  const LS='ta_mic_mode';
  function micMode(){ try{ return localStorage.getItem(LS)||'both'; }catch(e){ return 'both'; } }
  function setMicMode(m){ try{ localStorage.setItem(LS,m); }catch(e){} }
  function gumErr(e){ const n=(e&&e.name)||''; if(/NotAllowed|Permission|Security/i.test(n)) return 'not-allowed'; if(/NotFound|DevicesNotFound|Overconstrained/i.test(n)) return 'no-device'; if(/NotReadable|TrackStart|Abort/i.test(n)) return 'busy'; return 'start-fail'; }
  function isSecure(){ return w.isSecureContext||location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1'; }
  /* Android Chrome hay trả kết quả lặp kiểu "I am", "I am a student" — gộp lại */
  function collapse(list){ const out=[]; list.forEach(t=>{ t=t.trim(); if(!t) return; const last=out[out.length-1]; if(last!=null && (t.toLowerCase().startsWith(last.toLowerCase()))) out[out.length-1]=t; else if(last!=null && last.toLowerCase().startsWith(t.toLowerCase())) {} else out.push(t); }); return out; }

  function openAudio(sess, stream){
    sess.stream=stream;
    const AC=w.AudioContext||w.webkitAudioContext; if(!AC) return;
    try{
      const ac=new AC(); sess.ac=ac;
      const src=ac.createMediaStreamSource(stream);
      const hp=ac.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=85;
      const lp=ac.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3800;
      const an=ac.createAnalyser(); an.fftSize=2048;
      const mute=ac.createGain(); mute.gain.value=0;
      src.connect(hp); hp.connect(lp); lp.connect(an); an.connect(mute); mute.connect(ac.destination); /* nối ra loa (tắt tiếng) để Android luôn xử lý */
      sess.an=an; sess.buf=new Float32Array(an.fftSize);
      if(ac.state==='suspended'){ ac.resume().catch(()=>{}); }
    }catch(e){ sess.an=null; }
    if(w.MediaRecorder){
      try{
        let mime=''; const T=MediaRecorder.isTypeSupported?t=>MediaRecorder.isTypeSupported(t):()=>false;
        if(T('audio/webm;codecs=opus')) mime='audio/webm;codecs=opus'; else if(T('audio/webm')) mime='audio/webm'; else if(T('audio/mp4')) mime='audio/mp4';
        sess.mr=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
        sess.mr.ondataavailable=e=>{ if(e.data&&e.data.size) sess.chunks.push(e.data); };
        sess.mr.start(250);
      }catch(e){ sess.mr=null; }
    }
  }
  function releaseAudio(sess){
    try{ if(sess.mr&&sess.mr.state!=='inactive') sess.mr.stop(); }catch(e){}
    try{ sess.stream&&sess.stream.getTracks().forEach(t=>t.stop()); }catch(e){}
    try{ sess.ac&&sess.ac.state!=='closed'&&sess.ac.close(); }catch(e){}
    sess.stream=null; sess.an=null; sess.ac=null;
  }

  /* Mỗi lần (khởi động lại) tạo một bộ nhận dạng MỚI — Android không cho start() lại đối tượng cũ ngay trong onend */
  function startRec(sess){
    if(!sess.active||sess.stopping) return;
    const r=w.ENSpeech.createRec(); if(!r){ sess.recErr=sess.recErr||'no-rec'; return; }
    const inst={r, finals:[], interim:'', ended:false};
    sess.recs.push(inst); sess.rec=inst;
    r.onstart=()=>{ sess.recStarted=true; };
    r.onspeechstart=()=>{ const now=performance.now(); sess.lastVoice=now; if(!sess.speechAt) sess.speechAt=now; };
    r.onresult=ev=>{
      const fin=[]; let interim='';
      for(let i=0;i<ev.results.length;i++){ const res=ev.results[i]; if(res.isFinal){ const alts=[]; for(let k=0;k<res.length;k++) alts.push({text:res[k].transcript,conf:res[k].confidence}); fin.push(alts); } else interim+=res[0].transcript; }
      inst.finals=fin; inst.interim=interim;
      const now=performance.now(); sess.lastVoice=now; if(!sess.speechAt) sess.speechAt=now; sess.gotText=true; sess.lastTextAt=now; if(fin.length) sess.hasFinal=true;
      live(sess.card, textOf(sess));
    };
    r.onerror=ev=>{
      const code=ev.error||'error';
      if(code==='no-speech'||code==='aborted') return;
      sess.recErr=code;
      if(code==='audio-capture'&&sess.stream){
        /* Android: micro đang bị bộ ghi âm giữ → nhả micro, chuyển chế độ chỉ nhận dạng (nhớ cho lần sau) */
        sess.audioCaptureFix=true; setMicMode('rec-only'); releaseAudio(sess);
        live(sess.card,'Đang chuyển sang chế độ chỉ nhận dạng…');
      }
      if(code==='not-allowed'||code==='service-not-allowed'||code==='language-not-supported'){ sess.fatal=code; setTimeout(()=>stop('error'),0); }
      if(code==='network'){ sess.netErrs=(sess.netErrs||0)+1; setState(sess.card,sess.speechAt?'listening':'waiting',MSG.network); }
    };
    r.onend=()=>{ inst.ended=true;
      if(sess.active && !sess.stopping && !sess.fatal && (sess.netErrs||0)<2){ sess.restarts=(sess.restarts||0)+1; if(sess.restarts<40) setTimeout(()=>startRec(sess),sess.audioCaptureFix?250:80); } };
    try{ r.start(); }catch(e){ inst.ended=true; sess.recErr=sess.recErr||'start-fail'; }
  }
  function textOf(sess){ const parts=[]; sess.recs.forEach(x=>{ x.finals.forEach(a=>parts.push(a[0].text)); if(x.interim) parts.push(x.interim); }); return collapse(parts).join(' '); }

  async function start(card, opts){
    if(S&&S.active){ await stop('tap'); return; }
    opts=opts||{};
    try{ w.ENSpeech.stopSpeak(); }catch(e){}
    const cfg=settings(), sens=SENS[cfg.sensitivity]||SENS.medium;
    const recOK=w.ENSpeech.recSupported() && !opts.noRec;
    const sess={active:true, card, opts, recs:[], frames:[], hist:[], t0:performance.now(), speechAt:0, lastVoice:0, floor:0.004, calib:[], chunks:[], ended:false, cfg};
    S=sess;
    const box=card&&card.querySelector('.speak-res'); if(box) box.innerHTML='';
    live(card,'');
    if(!isSecure()){ return fail(sess,'insecure'); }
    const mediaOK=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
    if(!mediaOK && !recOK){ return fail(sess,'no-media'); }
    setState(card,'waiting','Đang mở micro…');
    /* Nếu máy từng báo xung đột micro (audio-capture) thì chỉ dùng bộ nhận dạng */
    const useGum=mediaOK && !(recOK && micMode()==='rec-only');
    if(useGum){
      try{
        const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
        if(!sess.active||S!==sess){ stream.getTracks().forEach(t=>t.stop()); return; }
        openAudio(sess, stream);
      }catch(e){
        const code=gumErr(e);
        if(code==='not-allowed'||!recOK){ return fail(sess,code); }
        sess.gumErr=code; /* vẫn thử nhận dạng */
      }
    }
    if(recOK) startRec(sess); else sess.recErr='no-rec';
    setState(card,'waiting','Đang nghe… hãy nói');
    const loop=()=>{
      if(!sess.active||S!==sess) return;
      const now=performance.now(), el=now-sess.t0;
      let v=0;
      if(sess.an&&sess.stream){
        sess.an.getFloatTimeDomainData(sess.buf); v=rmsOf(sess.buf);
        if(el<400){ sess.calib.push(v); sess.floor=Math.max(0.002, sess.calib.reduce((a,b)=>a+b,0)/sess.calib.length); }
        const thr=sess.floor*sens.mul+sens.add;
        const voiced=v>thr && el>=400;
        let f0=0; if(voiced){ const h=sess.buf.length>>1, d=sess.dec||(sess.dec=new Float32Array(h)); for(let i=0;i<h;i++) d[i]=(sess.buf[2*i]+sess.buf[2*i+1])*0.5; f0=pitch(d,sess.ac.sampleRate/2); }
        sess.frames.push({t:el,rms:v,f0});
        if(voiced){ sess.lastVoice=now; if(!sess.speechAt) sess.speechAt=now; sess.vadVoice=true; }
        sess.hist.push(v);
      } else {
        /* chế độ chỉ nhận dạng: vạch sóng giả khi có chữ */
        sess.hist.push(sess.lastVoice&&now-sess.lastVoice<500?0.05+Math.random()*0.05:0.004);
      }
      if(sess.hist.length>120) sess.hist.shift();
      drawMeter(card,sess.hist);
      if(sess.speechAt && card.getAttribute('data-mic')!=='listening') setState(card,'listening','Đang nghe… nói xong máy tự dừng');
      const sil=now-(sess.lastVoice||sess.t0);
      /* chỉ nhận dạng thì chờ lâu hơn một chút vì kết quả về chậm */
      const silLimit=cfg.silenceMs+(sess.an?0:800);
      if(sess.speechAt && sil>silLimit){ stop('silence'); return; }
      /* phòng ồn: VAD tưởng còn giọng, nhưng bộ nhận dạng đã trả chữ xong và im lâu → dừng */
      if(sess.hasFinal && sess.lastTextAt && now-sess.lastTextAt>cfg.silenceMs+600){ stop('silence'); return; }
      if(!sess.speechAt && el>cfg.preSpeechMs){ stop('timeout-pre'); return; }
      if(el>cfg.maxMs){ stop('timeout-max'); return; }
      sess.raf=requestAnimationFrame(loop);
    };
    sess.raf=requestAnimationFrame(loop);
  }
  function fail(sess, code){
    sess.active=false; releaseAudio(sess); if(S===sess) S=null;
    setState(sess.card,'ready','Nhấn micro để thử lại');
    if(sess.opts.onResult) sess.opts.onResult({error:code, errMsg:MSG[code]||MSG['start-fail'], alts:[], frames:[], recUsed:false, spoke:false});
  }
  async function stop(reason){
    const sess=S; if(!sess||!sess.active||sess.stopping) return;
    sess.stopping=true; cancelAnimationFrame(sess.raf);
    setState(sess.card,'scoring','Đang chấm…');
    /* dừng bộ nhận dạng và CHỜ kết quả cuối (Android trả kết quả sau khi dừng) */
    const cur=sess.rec;
    if(cur&&!cur.ended){ try{ cur.r.stop(); }catch(e){}
      await new Promise(res=>{ const t0=performance.now(); const t=setInterval(()=>{ if(cur.ended||performance.now()-t0>2500){ clearInterval(t); res(); } },50); });
      if(!cur.ended){ try{ cur.r.abort(); }catch(e){} } }
    let url=null;
    if(sess.mr && sess.mr.state!=='inactive'){ await new Promise(r=>{ sess.mr.onstop=r; try{ sess.mr.stop(); }catch(e){ r(); } setTimeout(r,1200); }); }
    if(sess.chunks.length){ try{ url=URL.createObjectURL(new Blob(sess.chunks,{type:(sess.mr&&sess.mr.mimeType)||sess.chunks[0].type||'audio/webm'})); }catch(e){} }
    releaseAudio(sess);
    sess.active=false; sess.ended=true;
    /* gộp kết quả */
    const alts=[]; const main=textOf(sess);
    if(main){ const fins=[].concat(...sess.recs.map(x=>x.finals)); alts.push({text:main,conf:fins.length?avg(fins.map(a=>a[0].conf||0.8)):0.6});
      if(fins.length===1) fins[0].slice(1).forEach(a=>alts.push({text:a.text,conf:a.conf||0.6})); }
    let err=null;
    if(!alts.length){
      if(sess.fatal) err=sess.fatal;
      else if(sess.recErr==='network') err='network';
      else if(sess.recErr==='no-rec') err='no-rec';
      else if(sess.recErr==='audio-capture') err='audio-capture';
      else if(sess.recErr==='start-fail'&&!sess.recStarted) err='start-fail';
      else if(sess.gumErr&&!sess.recStarted) err=sess.gumErr;
      else if(!sess.speechAt||reason==='timeout-pre') err='no-speech';
      else err='no-text';
    }
    if(err==='no-text' && sess.an){ let k=0; try{ k=Number(localStorage.getItem('ta_mic_notext')||0)+1; localStorage.setItem('ta_mic_notext',String(k)); }catch(e){}
      if(k>=2){ setMicMode('rec-only'); err='no-text-switch'; try{ localStorage.setItem('ta_mic_notext','0'); }catch(e){} } }
    else if(alts.length){ try{ localStorage.setItem('ta_mic_notext','0'); }catch(e){} }
    const res={reason, alts, frames:sess.frames, audioUrl:url, recErr:sess.recErr, recUsed:sess.recs.length>0, spoke:!!sess.speechAt, error:err, errMsg:err?MSG[err]:null, mode:sess.an?'both':'rec-only'};
    setState(sess.card,'ready',err?'Nhấn micro để thử lại':'Nhấn micro để nói lại');
    if(S===sess) S=null;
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
  w.ENVoice={start, stop, isActive:()=>!!(S&&S.active), intonation, contourSVG, micMode, setMicMode, isSecure, collapse, MSG};
})(window);
