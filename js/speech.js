/* TTS (en-US), nhận dạng giọng nói, chấm điểm từng từ, từ điển tra nhanh */
(function(w){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  /* ---------- TTS ---------- */
  let voices=[];
  function loadVoices(){ try{ voices=(speechSynthesis.getVoices()||[]).filter(v=>/^en[-_]/i.test(v.lang)); }catch(e){ voices=[]; } }
  if('speechSynthesis' in w){ loadVoices(); try{ speechSynthesis.onvoiceschanged=loadVoices; }catch(e){} }
  function listVoices(){ loadVoices(); return voices; }
  function pickVoice(){
    const st=w.ENStore?w.ENStore.load().settings:{};
    loadVoices();
    if(st.voice){ const v=voices.find(v=>v.name===st.voice); if(v) return v; }
    const us=voices.filter(v=>/en[-_]US/i.test(v.lang));
    return us.find(v=>/Google|Samantha|Aria|Jenny|Natural/i.test(v.name)) || us[0] || voices[0] || null;
  }
  function getSpeed(){ try{ return Number(w.ENStore.load().settings.speed)||0.9; }catch(e){ return 0.9; } }
  function speakDevice(text, rate, onend){
    if(!('speechSynthesis' in w)){ if(onend) onend(); return false; }
    try{
      speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(String(text).replace(/\s*\/.*?\//g,''));
      const v=pickVoice(); if(v){ u.voice=v; u.lang=v.lang; } else u.lang='en-US';
      u.rate=(typeof rate==='number'&&isFinite(rate))?rate:getSpeed();
      if(onend){ u.onend=onend; u.onerror=onend; }
      speechSynthesis.speak(u);
      return true;
    }catch(e){ if(onend) onend(); return false; }
  }
  function speak(text, rate, onend){
    if(w.ENTts&&w.ENTts.speak) return w.ENTts.speak(text, rate, onend);
    return speakDevice(text, rate, onend);
  }
  function stopSpeak(){ try{ if(w.ENTts&&w.ENTts.stop) w.ENTts.stop(); }catch(e){} try{ speechSynthesis.cancel(); }catch(e){} }

  /* ---------- Chuẩn hóa & chấm điểm ---------- */
  const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  function numWord(n){ n=Number(n); if(n<20) return ONES[n]; if(n<100) return TENS[Math.floor(n/10)]+(n%10?' '+ONES[n%10]:''); if(n<1000) return ONES[Math.floor(n/100)]+' hundred'+(n%100?' '+numWord(n%100):''); return String(n); }
  const ORD={'1st':'first','2nd':'second','3rd':'third','4th':'fourth','5th':'fifth','10th':'tenth','15th':'fifteenth'};
  function norm(s){
    s=String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/\b(\d+(st|nd|rd|th))\b/g,m=>ORD[m]||m);
    s=s.replace(/(\d+)\s*%/g,'$1 percent').replace(/\bo'clock\b/g,'oclock').replace(/\bok\b|\bokay\b/g,'ok').replace(/\be-?mail\b/g,'email');
    s=s.replace(/\b\d{1,3}\b/g,m=>numWord(m));
    s=s.replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
    return s;
  }
  function words(s){ const n=norm(s); return n?n.split(' '):[]; }
  function lev(a,b){
    const m=a.length,n=b.length; if(!m) return n; if(!n) return m;
    let prev=new Array(n+1), cur=new Array(n+1);
    for(let j=0;j<=n;j++) prev[j]=j;
    for(let i=1;i<=m;i++){ cur[0]=i; for(let j=1;j<=n;j++){ cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1)); } [prev,cur]=[cur,prev]; }
    return prev[n];
  }
  function letterSim(a,b){ if(a===b) return 1; const A=a.replace(/'/g,''),B=b.replace(/'/g,''); if(A===B) return 1; const L=Math.max(A.length,B.length)||1; return Math.max(0,1-lev(A,B)/L); }
  /* metaphone rút gọn + nhóm phụ âm dễ nhầm (n/m, p/b, t/d, k/g, f/th, s/sh) */
  function meta(w){
    w=String(w||'').toLowerCase().replace(/[^a-z]/g,''); if(!w) return '';
    w=w.replace(/^kn|^gn|^pn/,'n').replace(/^wr/,'r').replace(/^x/,'s').replace(/^wh/,'w').replace('ph','f').replace('q','k');
    w=w.replace(/tion/g,'shn').replace(/sion/g,'shn').replace(/tch/g,'ch').replace(/dge/g,'j');
    let o='', prev='';
    const map={a:'',e:'',i:'',o:'',u:'',y:'',b:'P',p:'P',c:'K',k:'K',q:'K',g:'K',d:'T',t:'T',f:'F',v:'F',s:'S',z:'S',m:'N',n:'N',l:'L',r:'R',w:'W',h:'',x:'KS',j:'J'};
    for(let i=0;i<w.length;i++){
      const c=w[i]; let g;
      if(c==='s'&&w[i+1]==='h'){ g='S'; i++; }
      else if(c==='c'&&w[i+1]==='h'){ g='C'; i++; }
      else if(c==='t'&&w[i+1]==='h'){ g='F'; i++; }
      else if(c==='g'&&w[i+1]==='h'){ g=''; i++; }
      else if(c==='c'&&(w[i+1]==='i'||w[i+1]==='e'||w[i+1]==='y')) g='S';
      else g=map[c]!==undefined?map[c]:c.toUpperCase();
      if(g&&g!==prev) o+=g; if(g) prev=g;
    }
    return o||w.toUpperCase();
  }
  function ipaKey(w){
    const lx=lookup(w); let ipa=(lx&&lx.ipa)?lx.ipa: '';
    ipa=String(ipa).replace(/[\/\[\]ˈˌ.\s]/g,'').toLowerCase();
    return ipa.replace(/[ːˑ]/g,'');
  }
  function ipaSim(a,b){
    const A=ipaKey(a), B=ipaKey(b); if(!A||!B) return 0;
    if(A===B) return 1;
    const close={'n':'m','m':'n','p':'b','b':'p','t':'d','d':'t','k':'g','g':'k','s':'z','z':'s','f':'θ','θ':'f','v':'ð','ð':'v','ɪ':'i','i':'ɪ','iː':'i','ʊ':'u','u':'ʊ','ɛ':'e','e':'ɛ','æ':'a','ə':'ʌ','ʌ':'ə','ɑ':'ɔ','ɔ':'ɑ','r':'ɹ','ɹ':'r','ɾ':'r'};
    const L=Math.max(A.length,B.length)||1;
    /* căn chỉnh nhẹ: lev trên IPA, coi cặp gần là 0.5 lỗi */
    const m=A.length,n=B.length; const D=Array.from({length:m+1},()=>new Array(n+1).fill(0));
    for(let i=0;i<=m;i++) D[i][0]=i; for(let j=0;j<=n;j++) D[0][j]=j;
    for(let i=1;i<=m;i++) for(let j=1;j<=n;j++){
      const ca=A[i-1], cb=B[j-1];
      const cost=ca===cb?0: (close[ca]===cb?0.35:1);
      D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+cost);
    }
    return Math.max(0,1-D[m][n]/L);
  }
  function phoneSim(a,b){
    const A=String(a||'').toLowerCase().replace(/'/g,''), B=String(b||'').toLowerCase().replace(/'/g,'');
    if(!A||!B) return 0; if(A===B) return 1;
    const let_=letterSim(A,B);
    const mA=meta(A), mB=meta(B);
    const msim=(!mA||!mB)?0: mA===mB?0.84: Math.max(0,1-lev(mA,mB)/Math.max(mA.length,mB.length))*0.8;
    const ip=ipaSim(A,B);
    return Math.max(let_, msim, ip);
  }
  function sim(a,b){ return phoneSim(a,b); }
  function tipFor(t,r,s){
    if(!r) return 'Máy chưa nghe thấy từ này — đọc rõ và đủ âm hơn.';
    if(t.endsWith('s') && r===t.slice(0,-1)) return 'Thiếu âm -s cuối /s/ /z/.';
    if(t.endsWith('ed') && (r===t.slice(0,-2)||r===t.slice(0,-1))) return 'Thiếu đuôi -ed /t/ /d/ /ɪd/.';
    if(t.startsWith('th') && /^[tdfs]/.test(r)) return 'Âm "th": đặt lưỡi giữa hai răng.';
    if(r.length<t.length && t.startsWith(r)) return 'Thiếu âm cuối — giữ phụ âm cuối rõ hơn.';
    if(/^v/.test(t) && /^[bw]/.test(r)) return '/v/: răng trên chạm môi dưới.';
    if(/^r/.test(t) && /^l/.test(r) || /^l/.test(t) && /^r/.test(r)) return 'Phân biệt /r/ (cong lưỡi) và /l/ (chạm lợi).';
    if(s>=0.52) return 'Máy nghe thành "'+r+'" — khá giống (có thể bộ nhận dạng viết nhầm). Nghe lại giọng bạn và so với mẫu.';
    return 'Máy nghe thành "'+r+'". Nghe mẫu rồi thử lại.';
  }
  /* Căn chỉnh từ (DP) giữa câu mẫu và câu nhận dạng */
  function align(target, heard){
    const T=words(target), H=words(heard);
    const m=T.length,n=H.length;
    const D=[],B=[];
    for(let i=0;i<=m;i++){ D.push(new Array(n+1).fill(0)); B.push(new Array(n+1).fill(0)); }
    for(let i=1;i<=m;i++){ D[i][0]=i; B[i][0]=1; }
    for(let j=1;j<=n;j++){ D[0][j]=j*0.6; B[0][j]=2; }
    for(let i=1;i<=m;i++) for(let j=1;j<=n;j++){
      const s=sim(T[i-1],H[j-1]);
      const sub=D[i-1][j-1]+(1-s), del=D[i-1][j]+1, ins=D[i][j-1]+0.6;
      if(sub<=del&&sub<=ins){ D[i][j]=sub; B[i][j]=0; } else if(del<=ins){ D[i][j]=del; B[i][j]=1; } else { D[i][j]=ins; B[i][j]=2; }
    }
    const out=[]; let i=m,j=n;
    while(i>0||j>0){
      if(i>0&&j>0&&B[i][j]===0){ out.unshift({t:T[i-1],r:H[j-1]}); i--; j--; }
      else if(i>0&&(j===0||B[i][j]===1)){ out.unshift({t:T[i-1],r:''}); i--; }
      else { j--; }
    }
    return out;
  }
  function scoreSpeech(target, alts){
    alts=(alts&&alts.length)?alts:[{text:'',conf:0}];
    let best=null;
    alts.forEach(a=>{
      const al=align(target,a.text);
      const items=al.map(x=>{ const s=x.r?sim(x.t,x.r):0; const ls=x.r?letterSim(x.t,x.r):0; const band=(ls>=0.9||s>=0.96)?'green':s>=0.52?'yellow':'red'; return {w:x.t,rec:x.r,band,score:band==='green'?100:band==='yellow'?Math.round(50+s*40):Math.round(s*45),tip:band==='green'?'':tipFor(x.t,x.r,s)}; });
      const avg=items.length?items.reduce((p,c)=>p+c.score,0)/items.length:0;
      let sc=Math.round(avg*(0.92+0.08*Math.min(1,(a.conf||0.8))));
      if(items.length&&items.every(i=>i.band==='green')) sc=Math.max(sc,95);
      if(!best||sc>best.score) best={score:sc,items,heard:a.text};
    });
    return best;
  }
  function textSim(a,b){ /* độ giống của 2 câu theo từ (0..1) */
    const al=align(a,b); if(!al.length) return 0;
    const s=al.reduce((p,x)=>p+(x.r?sim(x.t,x.r):0),0)/al.length;
    const extra=Math.max(0,words(b).length-words(a).length);
    return Math.max(0,s-extra*0.05);
  }

  /* ---------- Nhận dạng giọng nói ---------- */
  function recSupported(){ return !!(w.SpeechRecognition||w.webkitSpeechRecognition); }
  function createRec(o){
    o=o||{}; const C=w.SpeechRecognition||w.webkitSpeechRecognition; if(!C) return null;
    const r=new C(); r.lang=o.lang||'en-US'; r.interimResults=true; r.continuous=o.continuous!==false; r.maxAlternatives=5; return r;
  }

  /* ---------- Từ điển tra nhanh ---------- */
  const FUNC={a:["/ə/","một"],an:["/ən/","một"],the:["/ðə/","(mạo từ xác định)"],i:["/aɪ/","tôi"],you:["/juː/","bạn"],he:["/hiː/","anh ấy"],she:["/ʃiː/","cô ấy"],it:["/ɪt/","nó"],we:["/wiː/","chúng tôi"],they:["/ðeɪ/","họ"],me:["/miː/","tôi (tân ngữ)"],him:["/hɪm/","anh ấy (tân ngữ)"],her:["/hɜːr/","cô ấy; của cô ấy"],us:["/ʌs/","chúng tôi (tân ngữ)"],them:["/ðem/","họ (tân ngữ)"],my:["/maɪ/","của tôi"],your:["/jɔːr/","của bạn"],our:["/ˈaʊər/","của chúng tôi"],their:["/ðer/","của họ"],its:["/ɪts/","của nó"],
  is:["/ɪz/","là, thì"],are:["/ɑːr/","là, thì"],am:["/æm/","là"],was:["/wʌz/","đã là"],were:["/wɜːr/","đã là"],be:["/biː/","là"],been:["/bɪn/","(V3 của be)"],being:["/ˈbiːɪŋ/","đang được"],do:["/duː/","làm; trợ động từ"],does:["/dʌz/","trợ động từ (ngôi 3)"],did:["/dɪd/","đã (trợ động từ quá khứ)"],have:["/hæv/","có; đã"],has:["/hæz/","có; đã (ngôi 3)"],had:["/hæd/","đã có"],will:["/wɪl/","sẽ"],can:["/kæn/","có thể"],could:["/kʊd/","có thể (lịch sự)"],would:["/wʊd/","sẽ (giả định)"],shall:["/ʃæl/","sẽ (đề nghị)"],
  not:["/nɑːt/","không"],no:["/noʊ/","không"],yes:["/jes/","vâng, có"],and:["/ænd/","và"],or:["/ɔːr/","hoặc"],to:["/tuː/","đến, để"],of:["/ʌv/","của"],in:["/ɪn/","trong"],on:["/ɑːn/","trên; vào (ngày)"],at:["/æt/","tại, lúc"],with:["/wɪð/","với"],by:["/baɪ/","bởi"],about:["/əˈbaʊt/","về; khoảng"],this:["/ðɪs/","này"],that:["/ðæt/","đó; rằng"],these:["/ðiːz/","những cái này"],those:["/ðoʊz/","những cái đó"],here:["/hɪr/","ở đây"],there:["/ðer/","ở đó"],
  what:["/wʌt/","cái gì"],where:["/wer/","ở đâu"],who:["/huː/","ai"],why:["/waɪ/","tại sao"],how:["/haʊ/","thế nào"],very:["/ˈveri/","rất"],too:["/tuː/","cũng; quá"],please:["/pliːz/","làm ơn"],thanks:["/θæŋks/","cảm ơn"],thank:["/θæŋk/","cảm ơn"],sorry:["/ˈsɑːri/","xin lỗi"],hello:["/həˈloʊ/","xin chào"],hi:["/haɪ/","chào"],ok:["/oʊˈkeɪ/","được"],good:["/ɡʊd/","tốt"],great:["/ɡreɪt/","tuyệt"],new:["/nuː/","mới"],old:["/oʊld/","cũ"],
  one:["/wʌn/","một"],two:["/tuː/","hai"],three:["/θriː/","ba"],four:["/fɔːr/","bốn"],five:["/faɪv/","năm"],ten:["/ten/","mười"],every:["/ˈevri/","mỗi, mọi"],some:["/sʌm/","một vài"],many:["/ˈmeni/","nhiều"],more:["/mɔːr/","nhiều hơn"],then:["/ðen/","sau đó"],first:["/fɜːrst/","trước tiên"],today:["/təˈdeɪ/","hôm nay"],day:["/deɪ/","ngày"],week:["/wiːk/","tuần"],morning:["/ˈmɔːrnɪŋ/","buổi sáng"],hour:["/ˈaʊər/","giờ"],hours:["/ˈaʊərz/","giờ"],minute:["/ˈmɪnɪt/","phút"],second:["/ˈsekənd/","giây"],seconds:["/ˈsekəndz/","giây"],
  go:["/ɡoʊ/","đi"],come:["/kʌm/","đến"],coming:["/ˈkʌmɪŋ/","đang đến"],say:["/seɪ/","nói"],speak:["/spiːk/","nói"],like:["/laɪk/","thích; giống"],want:["/wɑːnt/","muốn"],see:["/siː/","thấy"],look:["/lʊk/","nhìn"],stop:["/stɑːp/","dừng"],stops:["/stɑːps/","dừng"],keep:["/kiːp/","giữ"],use:["/juːz/","dùng"],used:["/juːzd/","đã dùng"],
  nice:["/naɪs/","vui, đẹp"],sure:["/ʃʊr/","chắc chắn"],nobody:["/ˈnoʊbədi/","không ai"],anybody:["/ˈenibɑːdi/","bất cứ ai"],something:["/ˈsʌmθɪŋ/","cái gì đó"],everything:["/ˈevriθɪŋ/","mọi thứ"],well:["/wel/","tốt; à"],still:["/stɪl/","vẫn"],only:["/ˈoʊnli/","chỉ"],also:["/ˈɔːlsoʊ/","cũng"],
  sensor:["/ˈsensər/","cảm biến"],sensors:["/ˈsensərz/","các cảm biến"],plc:["/ˌpiː el ˈsiː/","bộ điều khiển lập trình"],plcs:["/ˌpiː el ˈsiːz/","các PLC"],start:["/stɑːrt/","bắt đầu; khởi động"],fan:["/fæn/","quạt"],coffee:["/ˈkɔːfi/","cà phê"],email:["/ˈiːmeɪl/","thư điện tử"],phone:["/foʊn/","điện thoại"],photos:["/ˈfoʊtoʊz/","ảnh"],
  germany:["/ˈdʒɜːrməni/","nước Đức"],japan:["/dʒəˈpæn/","Nhật Bản"],quoc:["/kwɒk/","Quốc (tên)"]};
  let LEX=null;
  function buildLex(){
    LEX={};
    Object.keys(FUNC).forEach(k=>LEX[k]={w:k,ipa:FUNC[k][0],vi:FUNC[k][1],src:'cơ bản'});
    const add=(v,src)=>{ const k=norm(v.w); if(k && !LEX[k]) LEX[k]={w:v.w,ipa:v.ipa,vi:v.vi,src}; else if(k) LEX[k]=Object.assign({},LEX[k],{w:v.w,ipa:v.ipa,vi:v.vi,src}); };
    (w.EN_TECH?w.EN_TECH.words:[]).forEach(v=>add(v,'từ kỹ thuật (bổ sung)'));
    (w.EN_LESSONS||[]).forEach(L=>{ L.bonus.forEach(v=>add(v,'Bài '+L.n+' · bổ sung')); L.vocab.forEach(v=>add(v,'Bài '+L.n)); });
  }
  function lookup(word){
    if(!LEX) buildLex();
    let k=norm(word); if(!k) return null;
    if(LEX[k]) return LEX[k];
    const stems=[k.replace(/'s$/,''),k.replace(/s$/,''),k.replace(/es$/,''),k.replace(/ed$/,''),k.replace(/d$/,''),k.replace(/ing$/,''),k.replace(/ing$/,'e'),k.replace(/ies$/,'y'),k.replace(/(.)\1ing$/,'$1'),k.replace(/(.)\1ed$/,'$1')];
    for(const s of stems){ if(s&&LEX[s]) return Object.assign({},LEX[s],{note:'dạng của "'+LEX[s].w+'"'}); }
    return null;
  }
  function allLex(){ if(!LEX) buildLex(); return LEX; }

  w.ENSpeech={esc,speak,speakDevice,stopSpeak,listVoices,pickVoice,getSpeed,norm,words,sim,letterSim,phoneSim,align,scoreSpeech,textSim,recSupported,createRec,lookup,allLex,numWord};
})(window);
