/* Giọng đọc AI Kokoro (en-US) + so sánh ngữ điệu với mẫu */
(function(w){
  const BASE='./audio/';
  const UNV=127;
  let manifest=null, refs=null, loading=null, cur=null, curAudio=null, seqTok=0;

  function canon(s){
    s=String(s==null?'':s).replace(/\s*\/[^/\n]{1,40}\/\s*/g,' ');
    s=s.replace(/[’‘`]/g,"'").replace(/[“”]/g,'"').replace(/…/g,'...');
    return s.replace(/\s+/g,' ').trim();
  }
  /* SHA-1 đồng bộ (16 hex đầu, khớp tools/gen_tts.py) */
  function sha1hex(str){
    function rot(n,s){ return (n<<s)|(n>>> (32-s)); }
    const utf=unescape(encodeURIComponent(str));
    const n=utf.length; let i,j;
    const words=[]; for(i=0;i<n;i++) words[i>>2]|=utf.charCodeAt(i)<<((3-i%4)*8);
    words[n>>2]|=0x80<<((3-n%4)*8);
    const bits=n*8; const l=((n+8)>>6)+1;
    words[l*16-1]=bits;
    let h0=0x67452301,h1=0xEFCDAB89,h2=0x98BADCFE,h3=0x10325476,h4=0xC3D2E1F0;
    const w=new Array(80);
    for(i=0;i<l;i++){
      for(j=0;j<16;j++) w[j]=words[i*16+j]|0;
      for(j=16;j<80;j++) w[j]=rot(w[j-3]^w[j-8]^w[j-14]^w[j-16],1);
      let a=h0,b=h1,c=h2,d=h3,e=h4,f,k,t;
      for(j=0;j<80;j++){
        if(j<20){ f=(b&c)|((~b)&d); k=0x5A827999; }
        else if(j<40){ f=b^c^d; k=0x6ED9EBA1; }
        else if(j<60){ f=(b&c)|(b&d)|(c&d); k=0x8F1BBCDC; }
        else { f=b^c^d; k=0xCA62C1D6; }
        t=(rot(a,5)+f+e+k+(w[j]|0))|0; e=d; d=c; c=rot(b,30); b=a; a=t;
      }
      h0=(h0+a)|0; h1=(h1+b)|0; h2=(h2+c)|0; h3=(h3+d)|0; h4=(h4+e)|0;
    }
    function hx(x){ return ('00000000'+(x>>>0).toString(16)).slice(-8); }
    return hx(h0)+hx(h1)+hx(h2)+hx(h3)+hx(h4);
  }
  function hashOf(s){ return sha1hex(canon(s)).slice(0,16); }

  function voice(){ try{ return (w.ENStore.load().settings.ttsVoice==='m')?'m':'f'; }catch(e){ return 'f'; } }
  function setVoice(v){
    try{ const st=w.ENStore.load(); st.settings=st.settings||{}; st.settings.ttsVoice=(v==='m'?'m':'f'); w.ENStore.save(st); }catch(e){}
    document.querySelectorAll('[data-act=tts-voice]').forEach(b=>b.classList.toggle('on', b.getAttribute('data-v')===(v==='m'?'m':'f')));
  }
  function getSpeed(){ try{ return Number(w.ENStore.load().settings.speed)||0.9; }catch(e){ return 0.9; } }

  function load(){
    if(manifest) return Promise.resolve(true);
    if(loading) return loading;
    loading=Promise.all([
      fetch(BASE+'manifest.json',{cache:'default'}).then(r=>{ if(!r.ok) throw new Error('manifest'); return r.json(); }),
      fetch(BASE+'ref.json',{cache:'default'}).then(r=>r.ok?r.json():null).catch(()=>null)
    ]).then(([m,r])=>{ manifest=m; refs=r; return true; }).catch(()=>{ loading=null; return false; });
    return loading;
  }

  function itemFor(text){
    if(!manifest||!manifest.items) return null;
    return manifest.items[hashOf(text)]||null;
  }
  function urlFor(text, v){
    const it=itemFor(text); if(!it) return null;
    const rel=it[v||voice()];
    return rel? BASE+rel.replace(/^\.\//,'') : null;
  }
  function refFor(text, v){
    if(!refs||!refs.items) return null;
    const rec=refs.items[hashOf(text)];
    return rec&&rec[v||voice()]||null;
  }

  function stop(){
    seqTok++;
    try{ if(curAudio){ curAudio.onended=null; curAudio.onerror=null; curAudio.pause(); curAudio.removeAttribute('src'); curAudio.load(); } }catch(e){}
    curAudio=null; cur=null;
    try{ if('speechSynthesis' in w) speechSynthesis.cancel(); }catch(e){}
  }

  function playUrl(url, rate, onend){
    const a=new Audio();
    a.preload='auto'; a.playsInline=true; a.setAttribute('playsinline',''); a.setAttribute('webkit-playsinline','');
    a.src=url;
    const r=(typeof rate==='number'&&isFinite(rate))?rate:getSpeed();
    a.playbackRate=Math.max(0.5, Math.min(1.5, r||1));
    a.defaultPlaybackRate=a.playbackRate;
    curAudio=a; cur=url;
    const done=(ok)=>{ if(curAudio===a){ curAudio=null; cur=null; } if(onend) onend(ok); };
    a.onended=()=>done(true);
    a.onerror=()=>done(false);
    const p=a.play();
    if(p&&p.then) p.catch(()=>done(false));
    return true;
  }

  function splitParts(text){
    const t=canon(text);
    if(!t) return [];
    if(itemFor(t)) return [t];
    const parts=t.split(/(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean);
    if(parts.length>1 && parts.every(p=>itemFor(p))) return parts;
    return [];
  }

  function speakDevice(text, rate, onend){
    if(w.ENSpeech&&w.ENSpeech.speakDevice) return w.ENSpeech.speakDevice(text, rate, onend);
    if(!('speechSynthesis' in w)){ if(onend) onend(); return false; }
    try{
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(canon(text));
      u.lang='en-US';
      u.rate=(typeof rate==='number'&&isFinite(rate))?rate:getSpeed();
      if(onend){ u.onend=onend; u.onerror=onend; }
      speechSynthesis.speak(u);
      return true;
    }catch(e){ if(onend) onend(); return false; }
  }

  function playSeq(parts, rate, onend){
    const tok=++seqTok;
    let i=0;
    const next=(ok)=>{
      if(tok!==seqTok) return;
      if(ok===false || i>=parts.length){ if(onend) onend(ok!==false); return; }
      const url=urlFor(parts[i++]);
      if(!url){ speakDevice(parts[i-1], rate, ev=>next(true)); return; }
      playUrl(url, rate, next);
    };
    next(true);
  }

  function speak(text, rate, onend){
    stop();
    const go=()=>{
      const parts=splitParts(text);
      if(parts.length){ playSeq(parts, rate, onend); return true; }
      return speakDevice(text, rate, onend);
    };
    if(manifest) return go();
    load().then(ok=>go()).catch(()=>speakDevice(text, rate, onend));
    return true;
  }

  /* ----- So sánh ngữ điệu / trọng âm ----- */
  function dtw(a,b){
    const n=a.length, m=b.length; if(!n||!m) return 9;
    const INF=1e9;
    let prev=new Float64Array(m+1), cur=new Float64Array(m+1);
    prev.fill(INF); cur.fill(INF); prev[0]=0;
    for(let i=1;i<=n;i++){
      cur[0]=INF;
      const ai=a[i-1];
      for(let j=1;j<=m;j++){
        const cost=Math.abs(ai-b[j-1]);
        const x=prev[j], y=cur[j-1], z=prev[j-1];
        cur[j]=cost+(x<y?(x<z?x:z):(y<z?y:z));
      }
      const t=prev; prev=cur; cur=t;
    }
    return prev[m]/Math.max(n,m);
  }
  function decodeContour(rec){
    if(!rec||!rec.c||!rec.c.length) return null;
    const medSt=rec.m?12*Math.log2(rec.m/100):0;
    const pts=[];
    rec.c.forEach((v,i)=>{
      if(v===UNV||v==null) return;
      pts.push({t:i*0.01, st:v/2, abs:v/2+medSt});
    });
    return pts.length>=6?{pts, med:rec.m, end:rec.e, dur:(rec.d||0)/1000, syl:rec.s||[], range:rec.r||0}:null;
  }
  function userContour(res){
    if(!res) return null;
    let frames=res.frames;
    if((!frames||frames.filter(f=>f.f0>0).length<6) && res.pcm && w.ENVoice && w.ENVoice.trackPitch){
      frames=w.ENVoice.trackPitch(res.pcm, res.sampleRate||48000);
    }
    const into=w.ENVoice&&w.ENVoice.intonation(frames||[]);
    if(!into||!into.contour||into.contour.length<6) return null;
    return {pts:into.contour.map((st,i)=>({t:(into.t&&into.t[i])||i*0.02, st})), end:into.dir, range:into.range, dur:into.t&&into.t.length?into.t[into.t.length-1]-into.t[0]:into.contour.length*0.02};
  }
  function scoreProsody(text, res){
    const R=decodeContour(refFor(text));
    const U=userContour(res);
    if(!R||!U) return null;
    const a=U.pts.map(p=>p.st), b=R.pts.map(p=>p.st);
    const dist=dtw(a,b);               /* nửa cung trung bình sau căn DTW */
    const pitch=Math.max(0, Math.min(100, Math.round(100-dist*14)));
    const ratio=U.dur&&R.dur? U.dur/R.dur : 1;
    let rhythm=100, rTip='';
    if(ratio>1.7){ rhythm=55; rTip='Bạn nói chậm hơn mẫu — đọc liền mạch hơn.'; }
    else if(ratio<0.55){ rhythm=50; rTip='Bạn nói nhanh hơn mẫu — hãy chậm lại, nhấn rõ từ chính.'; }
    else if(ratio>1.35||ratio<0.7){ rhythm=75; }
    const endOk=U.end===R.end || (R.end==='flat'&&U.end!=='up') || (U.end==='flat'&&R.end==='down');
    const endSc=endOk?100:(U.end==='flat'||R.end==='flat'?70:40);
    let endTip='';
    if(!endOk){
      endTip=R.end==='up'?'Cuối câu mẫu đi lên ↗ (câu hỏi). Hãy nâng giọng ở cuối.':
        R.end==='down'?'Cuối câu mẫu đi xuống ↘. Hãy hạ giọng ở cuối câu.':
        'Ngữ điệu cuối câu chưa khớp mẫu.';
    }
    const sc=Math.round(0.62*pitch+0.2*rhythm+0.18*endSc);
    return {score:sc, pitch, rhythm, endOk, endSc, dist:+dist.toFixed(2), refEnd:R.end, userEnd:U.end, ratio:+ratio.toFixed(2), rTip, endTip, ref:R, user:U};
  }

  function overlaySVG(pro, width, height){
    if(!pro||!pro.ref||!pro.user) return '';
    width=width||320; height=height||90;
    const A=pro.user.pts.map(p=>p.st), B=pro.ref.pts.map(p=>p.st);
    const all=A.concat(B); const mn=Math.min(-6,...all), mx=Math.max(6,...all);
    const y=v=> (height-8)-((v-mn)/(mx-mn||1))*(height-16);
    const xs=(arr)=>arr.map((v,i)=>{
      const x=((arr.length===1?0:i/(arr.length-1))*width).toFixed(1);
      return x+','+y(v).toFixed(1);
    }).join(' ');
    const dir=s=>s==='up'?'đi lên ↗':s==='down'?'đi xuống ↘':'ngang →';
    return '<svg class="pitch-svg overlay" viewBox="0 0 '+width+' '+height+'" width="100%" height="'+height+'" role="img" aria-label="So ngữ điệu">'+
      '<polyline fill="none" stroke="var(--violet,#6b4ce0)" stroke-width="3" stroke-dasharray="6 5" stroke-linejoin="round" points="'+xs(B)+'"/>'+
      '<polyline fill="none" stroke="var(--mic,#d1265d)" stroke-width="3" stroke-linejoin="round" points="'+xs(A)+'"/></svg>'+
      '<p class="muted mini pitch-legend"><span class="swatch ref"></span> Giọng mẫu ('+dir(pro.refEnd)+') · <span class="swatch you"></span> Giọng bạn ('+dir(pro.userEnd)+')</p>';
  }

  function filesForVoice(v){
    if(!manifest) return [];
    v=v||voice();
    const out=[]; const seen={};
    Object.keys(manifest.items).forEach(h=>{
      const rel=manifest.items[h][v];
      if(rel&&!seen[rel]){ seen[rel]=1; out.push(BASE+rel.replace(/^\.\//,'')); }
    });
    return out;
  }
  async function prefetch(v, onprog){
    await load();
    v=v||voice();
    const files=filesForVoice(v);
    let ok=0, fail=0;
    const conc=4;
    let i=0;
    async function worker(){
      while(i<files.length){
        const u=files[i++];
        try{ const r=await fetch(u,{cache:'reload'}); if(r.ok) ok++; else fail++; }catch(e){ fail++; }
        if(onprog) onprog({ok, fail, total:files.length, done:ok+fail, voice:v});
      }
    }
    await Promise.all(Array.from({length:conc}, worker));
    return {ok, fail, total:files.length, voice:v};
  }

  /* khởi động sớm để lần nhấn ▶ đầu tiên đã có manifest */
  if(w.document){ if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',()=>load()); else load(); }

  w.ENTts={canon, hashOf, load, voice, setVoice, urlFor, itemFor, refFor, speak, stop, speakDevice, scoreProsody, overlaySVG, prefetch, filesForVoice, manifest:()=>manifest};
})(window);
