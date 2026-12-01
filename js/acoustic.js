/* Chấm theo âm thanh khi bộ nhận dạng không trả chữ (giống app tiếng Trung: phân tích tín hiệu trên máy).
   Đếm âm tiết (đỉnh năng lượng), so với số âm tiết trong IPA, kiểm tra trọng âm (âm tiết to/dài/cao nhất), tốc độ, độ rõ. */
(function(w){
  const V='aeiouæɑɒɔəɚɝɛɜɪʊʌɐᵻ';
  function ipaSyl(ipa){
    ipa=String(ipa||'').replace(/[\/\[\]]/g,'');
    let n=0, stressAt=-1, inV=false, pendingStress=false;
    for(const ch of ipa){
      if(ch==='ˈ'){ pendingStress=true; inV=false; continue; }
      if(ch==='ˌ'||ch==='.'||ch===' '){ inV=false; continue; }
      const isV=V.includes(ch);
      if(isV&&!inV){ if(pendingStress){ stressAt=n; pendingStress=false; } n++; }
      if(ch!=='ː') inV=isV;
    }
    return {n:Math.max(1,n), stress:n>1?Math.max(0,stressAt):-1};
  }
  function spellSyl(word){ const m=word.toLowerCase().replace(/e$/,'').match(/[aeiouy]+/g); return {n:Math.max(1,m?m.length:1),stress:-1}; }
  function expected(text){
    const SP=w.ENSpeech; const words=SP.words?SP.words(text):text.toLowerCase().split(/\s+/);
    const raw=text.split(/\s+/).filter(Boolean);
    return words.map((wd,i)=>{ const lx=SP.lookup&&SP.lookup(wd); const s=lx&&lx.ipa?ipaSyl(lx.ipa):spellSyl(wd); return {w:raw[i]||wd, key:wd, n:s.n, stress:s.stress, ipa:lx&&lx.ipa||''}; });
  }
  function down16(pcm, sr){ const f=Math.max(1,Math.round(sr/16000)); if(f===1) return {x:pcm,sr}; const n=Math.floor(pcm.length/f), o=new Float32Array(n); for(let i=0;i<n;i++){ let s=0; for(let k=0;k<f;k++) s+=pcm[i*f+k]; o[i]=s/f; } return {x:o,sr:sr/f}; }
  function pct(a,p){ const b=a.slice().sort((x,y)=>x-y); return b[Math.min(b.length-1,Math.max(0,Math.floor(p*(b.length-1))))]; }
  function analyze(pcm, sr){
    const d=down16(pcm,sr), x=d.x, R=d.sr, win=Math.round(R*0.025), hop=Math.round(R*0.01);
    const E=[]; for(let i=0;i+win<=x.length;i+=hop){ let s=0; for(let k=0;k<win;k++) s+=x[i+k]*x[i+k]; E.push(10*Math.log10(s/win+1e-10)); }
    if(E.length<10) return null;
    const floor=pct(E,0.1), top=pct(E,0.98);
    if(top-floor<10) return {silent:true};
    const thr=floor+Math.max(8,(top-floor)*0.3);
    const sm=E.map((_,i)=>{ let s=0,c=0; for(let k=-3;k<=3;k++){ const j=i+k; if(j>=0&&j<E.length){ s+=E[j]; c++; } } return s/c; });
    let a=-1,b=-1; for(let i=0;i<sm.length;i++) if(sm[i]>thr){ if(a<0) a=i; b=i; }
    if(a<0) return {silent:true};
    /* đỉnh năng lượng = nhân âm tiết */
    let peaks=[];
    for(let i=Math.max(1,a);i<=Math.min(b,sm.length-2);i++){ if(sm[i]>=sm[i-1]&&sm[i]>sm[i+1]&&sm[i]>thr+2) peaks.push(i); }
    /* gộp đỉnh không có khe lõm rõ (< 2.5 dB) hoặc quá gần (< 90 ms) */
    const merged=[];
    peaks.forEach(p=>{ const q=merged[merged.length-1]; if(q==null){ merged.push(p); return; }
      let dip=Infinity; for(let k=q;k<=p;k++) dip=Math.min(dip,sm[k]);
      if(p-q<9 || Math.min(sm[p],sm[q])-dip<2.5){ if(sm[p]>sm[q]) merged[merged.length-1]=p; } else merged.push(p); });
    peaks=merged;
    const P=w.ENVoice&&w.ENVoice.pitch;
    const nuc=peaks.map(p=>{ let l=p,r=p; const lim=sm[p]-6; while(l>a&&sm[l-1]>lim&&sm[l-1]<=sm[l]+0.5) l--; while(r<b&&sm[r+1]>lim&&sm[r+1]<=sm[r]+0.5) r++;
      let f0=0; if(P){ const st=p*hop; const seg=x.subarray(st,Math.min(x.length,st+Math.round(R*0.04))); if(seg.length>200) f0=P(seg,R); }
      return {i:p,t:p*0.01,e:sm[p],dur:(r-l+1)*0.01,f0}; });
    /* bỏ tiếng bật hơi/xì (không có cao độ, rất ngắn hoặc yếu hơn hẳn đỉnh chính) */
    const emax=Math.max(...nuc.map(n=>n.e));
    const keep=nuc.filter(n=>!( n.e<emax-18 || (n.f0===0 && (n.dur<0.06 || n.e<emax-12)) ));
    return {nuc:keep.length?keep:nuc, dur:(b-a+1)*0.01, t0:a*0.01, t1:b*0.01, snr:top-floor};
  }
  function score(text, pcm, sr){
    if(!pcm||pcm.length<sr*0.15) return null;
    const ex=expected(text), an=analyze(pcm,sr);
    if(!an) return null;
    if(an.silent) return {silent:true};
    const nExp=ex.reduce((s,x)=>s+x.n,0), nDet=an.nuc.length;
    const diff=nDet-nExp;
    const countSc=Math.max(0,100-Math.abs(diff)*(nExp<=2?35:Math.max(12,60/nExp)));
    const rate=nExp/Math.max(0.15,an.dur);
    let durSc=100, rateTip='';
    if(rate>7){ durSc=55; rateTip='Nói hơi nhanh — đọc chậm, rõ từng âm tiết.'; }
    else if(rate<(nExp<=2?1.0:1.6)){ durSc=65; rateTip='Nói hơi chậm/ngắt quãng — đọc liền mạch hơn.'; }
    /* chia đỉnh cho từng từ theo thời gian dự kiến (tỉ lệ số âm tiết) */
    let acc=0; const bounds=ex.map(x=>{ const s=an.t0+(an.t1-an.t0)*acc/nExp; acc+=x.n; return [s,an.t0+(an.t1-an.t0)*acc/nExp]; });
    const per=ex.map(()=>[]);
    if(nDet===nExp){ let k=0; ex.forEach((x,i)=>{ for(let j=0;j<x.n;j++) per[i].push(an.nuc[k++]); }); }
    else an.nuc.forEach(n=>{ let i=bounds.findIndex(bd=>n.t>=bd[0]-0.001&&n.t<=bd[1]+0.001); if(i<0) i=n.t<an.t0?0:ex.length-1; per[i].push(n); });
    let stressN=0, stressOk=0;
    const items=ex.map((x,i)=>{
      const got=per[i]; let band='green', tip='';
      if(!got.length){ band='red'; tip='Không nghe rõ từ này — đọc to, đủ âm.'; }
      else if(got.length!==x.n){ band='yellow'; tip=got.length<x.n?'Hình như thiếu âm tiết ('+got.length+'/'+x.n+') — đọc đủ từng âm tiết'+(x.ipa?' '+x.ipa:'')+'.':'Hình như thừa âm tiết ('+got.length+'/'+x.n+') — đừng thêm “ơ” sau phụ âm cuối.'; }
      if(x.stress>=0 && got.length===x.n){
        stressN++;
        const prom=got.map(n=>n.e+n.dur*20+(n.f0?n.f0/40:0));
        const mx=prom.indexOf(Math.max(...prom));
        if(mx===x.stress) stressOk++;
        else { band=band==='green'?'yellow':band; const sy=['thứ nhất','thứ hai','thứ ba','thứ tư','thứ năm']; tip='Trọng âm nên ở âm tiết '+(sy[x.stress]||(x.stress+1))+(x.ipa?' ('+x.ipa+')':'')+' — nhấn to, dài, cao hơn ở đó.'; }
      }
      return {w:x.w, band, tip, rec:''};
    });
    const needStress=ex.some(x=>x.stress>=0);
    const stressSc=stressN?Math.round(100*stressOk/stressN):(needStress?45:85);
    const voiced=an.nuc.length?an.nuc.filter(n=>n.f0>0).length/an.nuc.length:0;
    const clarSc=Math.round(60+40*Math.min(1,voiced))-(an.snr<18?15:0);
    let sc=Math.round(0.45*countSc+0.2*durSc+0.25*stressSc+0.1*clarSc);
    sc=Math.max(10,Math.min(80,sc));
    return {score:sc, items, acoustic:true, nExp, nDet, dur:an.dur, rateTip, snr:an.snr};
  }
  w.ENAcoustic={score, analyze, ipaSyl, expected};
})(window);
