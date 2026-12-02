/* Hôm nay, chọn ngày, đơn vị học mỗi ngày, đánh giá đầu vào, bài học */
(function(w){
  const E=w.EA, esc=E.esc, SP=w.ENSpeech, ST=w.ENStore, G=E.gen, V=E.views;
  const PLAN=()=>w.EN_PLAN;
  const TEST=w.EN_TEST_DAYS;
  E.dayPlan=n=>PLAN()[Math.max(1,Math.min(PLAN().length,n))-1];
  E.DAYS=()=>PLAN().length;
  const rng=ls=>ls.length>1?'Unit '+ls[0]+'–'+ls[ls.length-1]:'Unit '+ls[0];
  E.rng=rng;
  E.dayUnits=function(n){
    const p=E.dayPlan(n), ls=p.lessons;
    const U=[];
    if(p.kind==='foundation') U.push({id:'nentang',ic:'🧭',label:'Nền tảng: IPA & cách học',make:()=>[{type:'info',html:'<h3>Cách học với ứng dụng</h3><p>Mỗi ngày học 2–3 unit của sách <em>Essential Grammar in Use</em> theo đúng thứ tự. Mỗi unit gồm: <strong>giải thích</strong> (trang trái của sách) → <strong>bài tập</strong> (trang phải) → từ mới → nghe → nói.</p><p>Phiên âm IPA đặt trong /…/, dấu ˈ là trọng âm. Nhấn ▶ để nghe, 🐢 để nghe chậm, 🎤 để nói — máy chấm từng từ (xanh: đúng, vàng: gần đúng, đỏ: chưa đúng).</p><p>Ba lỗi phổ biến của người Việt: <strong>bỏ âm cuối</strong> (-s, -ed, -t, -d), <strong>âm th</strong> /θ ð/, và <strong>đọc đều từng tiếng</strong>.</p>'}].concat(E.sample(w.EN_CLASSROOM,4).map(c=>({type:'speak',skill:'phatam',text:c.en,vi:c.vi,sentence:true})))});
    if(p.kind==='test'){
      U.push({id:'ontap',ic:'📘',label:'Ôn ngữ pháp '+rng(ls),make:()=>[].concat(G.grammar(ls,6),G.write(ls,3))});
      U.push({id:'test',ic:'📝',label:p.n===E.DAYS()?'Thi cuối khóa (Unit 1–115)':'Bài kiểm tra tuần',test:TEST[p.n]});
      U.push({id:'onyeu',ic:'🔁',label:'Ôn từ yếu',make:()=>weakItems(8)}); return U; }
    if(p.kind==='review'){
      U.push({id:'nguphap',ic:'📘',label:'Ôn ngữ pháp '+rng(ls),make:()=>G.grammar(ls,10)});
      U.push({id:'baitap',ic:'✍️',label:'Bài tập viết tổng hợp',make:()=>[].concat(G.write(ls,6),G.order(ls,2))});
      U.push({id:'tuvung',ic:'🔤',label:'Ôn từ vựng',make:()=>[].concat(G.vocabMC(ls,5),G.ipaMC(ls,2))});
      U.push({id:'nghe',ic:'👂',label:'Nghe',make:()=>[].concat(G.listenMC(ls,3),G.listenSentMC(ls,2),G.dictSent(ls,2))});
      U.push({id:'phatam',ic:'🗣️',label:'Nói câu mẫu',make:()=>G.speakSent(ls,5)});
      U.push({id:'phuluc',ic:'📎',label:'Phụ lục sách',make:()=>[{type:'info',html:E.appendixHtml(p.n===58?[1,2,3,4]:[5,6,7])}]});
      return U;
    }
    U.push({id:'nguphap',ic:'📘',label:'Ngữ pháp · '+rng(ls)+' (trang trái)',make:()=>{ let out=[]; ls.forEach(k=>{ out=out.concat(E.unitInfo(k),G.grammar(k,2)); }); return out; }});
    U.push({id:'baitap',ic:'✍️',label:'Bài tập kiểu sách (trang phải)',make:()=>{ let out=[]; ls.forEach(k=>{ out=out.concat(G.grammar(k,ls.length>2?2:3),G.write(k,ls.length>2?3:4,true)); }); return out; }});
    U.push({id:'tuvung',ic:'🔤',label:'Từ mới của '+rng(ls),make:()=>{ let out=[]; ls.forEach(k=>{ out=out.concat(G.learnWords(k,ls.length>2?4:5)); }); return out.concat(G.vocabMC(ls,4)); }});
    U.push({id:'nghe',ic:'👂',label:'Nghe câu mẫu',make:()=>[].concat(G.listenSentMC(ls,3),G.listenMC(ls,2),G.dictSent(ls,2))});
    U.push({id:'phatam',ic:'🗣️',label:'Nói & phát âm',make:()=>{ const cust=ls.filter(k=>E.L(k).pronCustom); return [].concat(cust.length?G.pron(cust[0]):[],G.speakSent(ls,cust.length?3:5)); }});
    return U;
  };
  function weakItems(n){
    const ws=ST.weakWords(n), all=E.allVocab().concat(w.EN_TECH.words);
    const items=ws.map(x=>all.find(v=>v.w===x.w)).filter(Boolean).map(v=>({type:'speak',skill:'tuvung',learn:true,text:v.w,ipa:v.ipa,vi:v.vi,words:[v.w]}));
    return items.length?items:[{type:'info',html:'<p>Chưa có từ yếu. Tuyệt vời! Làm thêm phần luyện khác nhé.</p>'}];
  }
  E.weakItems=weakItems;
  E.startUnit=function(n,id){
    const u=E.dayUnits(n).find(x=>x.id===id); if(!u) return;
    if(u.test){ E.go('#/quiz/'+u.test); return; }
    E.startRun({title:'Ngày '+n+' · '+u.label,items:u.make(),regen:u.make,back:'#/ngay/'+n,unitKey:'d'+n+'-'+id,dayN:n,kind:'unit',
      onDone:()=>{ const all=E.dayUnits(n).filter(x=>!x.test); const s=ST.load(); if(all.every(x=>s.units['d'+n+'-'+x.id])) ST.markDay(n); }});
  };

  /* ---------- Hôm nay ---------- */
  function home(dn){
    const todayN=ST.planDayNumber(); const dayN=dn?Number(dn):ST.focusDay(); const p=E.dayPlan(dayN); const s=ST.load();
    const units=E.dayUnits(dayN);
    const done=Object.keys(s.days).filter(k=>s.days[k]).length;
    const urows=units.map(u=>{ const r=s.units['d'+dayN+'-'+u.id]; return '<a class="rowlink" href="#/unit/'+u.id+'/'+dayN+'"><div class="badge">'+u.ic+'</div><div class="grow"><strong>'+esc(u.label)+'</strong><span class="muted">'+(r?'Đã làm · '+r.score+'%':u.test?'Chấm tự động':'Chưa làm')+'</span></div>'+(r?'<span class="tag '+E.band(r.score)+'">'+r.score+'</span>':'')+'</a>'; }).join('');
    const lessonBtns=(p.kind==='study'||p.kind==='foundation'?p.lessons:[]).map(n=>'<a class="btn sm ghost" href="#/bai/'+n+'">Unit '+n+'</a>').join(' ')||'<a class="btn sm ghost" href="#/bai-hoc">Xem danh sách 115 unit</a>';
    const place=s.placement?'<a class="rowlink" href="#/danh-gia/ket-qua"><div class="badge">📍</div><div class="grow"><strong>Điểm đầu vào '+s.placement.score+'%</strong><span class="muted">Gợi ý bắt đầu từ Bài '+s.placement.startLesson+'</span></div></a>':'<a class="rowlink" href="#/danh-gia"><div class="badge">📍</div><div class="grow"><strong>Làm bài đánh giá đầu vào</strong><span class="muted">16 câu, khoảng 5 phút — để biết nên bắt đầu từ đâu</span></div></a>';
    const rec=dayN!==todayN?'<div class="notice">Bạn đang xem <strong>Ngày '+dayN+'</strong>. Hôm nay gợi ý Ngày '+todayN+'. Không bị khóa — có thể ôn lại hoặc học trước. <a href="#/ngay/'+todayN+'">Về ngày gợi ý</a> · <a href="#/chon-ngay">Chọn ngày</a></div>':'<p class="muted">Muốn ôn Ngày 1 hoặc học trước? <a href="#/chon-ngay">Chọn ngày tự do</a>.</p>';
    const due=ST.srsDueCount();
    return '<div class="hero"><h1>Hôm nay · Ngày '+dayN+'/'+E.DAYS()+'</h1><p class="muted">'+p.date_vi+' ('+p.wday+')</p><p><strong>'+esc(p.title)+'</strong></p><p>'+esc(p.detail)+'</p>'+rec+
      '<div class="progress"><span style="width:'+Math.round(done/E.DAYS()*100)+'%"></span></div><p class="muted">'+done+'/'+E.DAYS()+' ngày đã xong.</p>'+
      '<p style="margin-top:10px"><a class="btn sm" href="#/chon-ngay">Chọn ngày học</a> <a class="btn sm teal" href="#/bai-tap">Bài tập</a> <a class="btn sm ghost" href="#/tu-luyen">Tự luyện</a></p></div>'+
      (TEST[dayN]?'<a class="rowlink card" href="#/quiz/'+TEST[dayN]+'"><div class="badge">📝</div><div class="grow"><strong>Hôm nay có kiểm tra</strong><span class="muted">Mở đề trong ứng dụng, chấm tự động</span></div></a>':'')+
      '<div class="card"><h3>'+units.length+' phần học hôm nay</h3><div class="list">'+urows+'</div></div>'+
      '<div class="card list">'+place+'</div>'+
      '<div class="card"><h3>Unit hôm nay (theo sách)</h3><p>'+lessonBtns+'</p><p style="margin-top:10px"><a class="btn sm ghost" href="#/nho">Nhớ từ vựng'+(due?' ('+due+')':'')+'</a> <a class="btn sm ghost" href="#/luyen-noi/the">Thẻ lật</a> <a class="btn sm ghost" href="#/ke-hoach">Kế hoạch 60 ngày</a></p></div>';
  }
  E.route(/^\/hom-nay$/,()=>home(),'hom-nay');
  E.route(/^\/ngay\/(\d+)$/,n=>{ ST.setFocusDay(Number(n)); return home(n); },'hom-nay');
  E.route(/^\/unit\/([a-z]+)\/(\d+)$/,(id,n)=>{ setTimeout(()=>E.startUnit(Number(n),id),0); return '<p>Đang mở…</p>'; },'hom-nay');

  /* ---------- Chọn ngày ---------- */
  E.route(/^\/chon-ngay$/,()=>{
    const todayN=ST.planDayNumber(), f=ST.focusDay(), sel=ST.selectedDays();
    const cells=PLAN().map(p=>{ const stt=ST.dayStatus(p.n), sc=ST.dayScore(p.n);
      return '<div class="day-cell '+(p.n===todayN?'today ':'')+(p.n===f?'focus ':'')+stt+(sel.includes(p.n)?' sel':'')+'"><a class="day-main" href="#/ngay/'+p.n+'"><strong>'+p.n+'</strong><span class="muted mini">'+p.date_vi.slice(0,5)+'</span>'+(p.kind==='test'?'<span class="tag red">KT</span>':p.kind==='review'?'<span class="tag yellow">Ôn</span>':'')+(sc!=null?'<span class="tag green">'+sc+'</span>':'')+'</a><label class="day-check"><input type="checkbox" data-act="sel-day" data-n="'+p.n+'"'+(sel.includes(p.n)?' checked':'')+'> chọn</label></div>'; }).join('');
    return '<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a></p><div class="hero"><h1>Chọn ngày học</h1><p>Chạm số ngày để mở ngày đó (ôn lại hay học trước đều được). Tick nhiều ngày rồi bấm <strong>Bài tập</strong> để luyện gộp.</p>'+
      '<div class="legend"><i class="g"></i> xong · vàng: đang học · viền tím: hôm nay</div></div>'+
      '<div class="day-grid">'+cells+'</div>'+
      '<div class="sel-bar card"><p>Đã chọn: <strong>'+(sel.length?sel.join(', '):'chưa chọn')+'</strong></p><p><a class="btn sm teal" href="#/bai-tap">Bài tập cho ngày đã chọn</a> <button type="button" class="btn sm ghost" data-act="sel-clear">Bỏ chọn</button> <button type="button" class="btn sm ghost" data-act="focus-reset">Về ngày gợi ý</button></p></div>';
  },'hom-nay');

  /* ---------- Bài tập theo ngày đã chọn ---------- */
  E.route(/^\/bai-tap$/,()=>{
    const sel=ST.selectedDays(); const days=sel.length?sel:[ST.focusDay()];
    const ls=[...new Set([].concat(...days.map(d=>E.dayPlan(d).lessons)))];
    const make=()=>E.shuffle([].concat(G.vocabMC(ls,4),G.listenMC(ls,2),G.grammar(ls,4),G.order(ls,2),G.dictWord(ls,1),G.speakSent(ls,2)));
    setTimeout(()=>E.startRun({title:'Bài tập · Ngày '+days.join(', '),items:make(),regen:make,back:'#/hom-nay',kind:'baitap',dayN:days[0]}),0);
    return '<p>Đang tạo bài…</p>';
  },'hom-nay');

  /* ---------- Đánh giá đầu vào ---------- */
  E.route(/^\/danh-gia$/,()=>'<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a></p><div class="hero"><h1>Đánh giá đầu vào</h1><p>16 câu ngữ pháp lấy từ các unit trải đều cuốn sách (Unit 1 → 103). Không tính vào điểm. Kết quả gợi ý nên tập trung từ unit nào.</p><button type="button" class="btn block" data-act="place-start">Bắt đầu</button></div>','hom-nay');
  E.startPlacement=function(){
    const items=w.EN_PLACEMENT_UNITS.map(k=>{ const g=E.L(k).gq[0]; const it=G.grammar(k,1)[0]; const ok=g.o[g.a]; const o=E.shuffle(g.o.slice()); return Object.assign(it,{q:g.q,o,a:o.indexOf(ok),lesson:k}); });
    items.forEach((it,i)=>it.head='Câu '+(i+1)+'/16 · chọn đáp án đúng');
    E.startRun({title:'Đánh giá đầu vào',items,back:'#/danh-gia/ket-qua',kind:'placement',onDone:f=>{
      const R=E.RUN; let start=999; R.results.forEach((r,i)=>{ if(r.score<100 && items[i]) start=Math.min(start,items[i].lesson); });
      ST.setPlacement({score:f.score,startLesson:start>115?103:start,at:ST.todayISO()}); }});
  };
  E.route(/^\/danh-gia\/ket-qua$/,()=>{ const p=ST.load().placement; if(!p) return '<p>Chưa làm đánh giá. <a href="#/danh-gia">Làm ngay</a></p>';
    const day=(PLAN().find(d=>d.kind!=='test'&&d.kind!=='review'&&d.lessons.includes(p.startLesson))||{n:1}).n;
    return '<p class="crumbs"><a href="#/hom-nay">← Hôm nay</a></p><div class="hero center"><h1>Kết quả đánh giá</h1><div class="ring '+E.band(p.score)+'">'+p.score+'<small>%</small></div><p>Gợi ý: tập trung từ <strong>Unit '+p.startLesson+'</strong> (Ngày '+day+' trong kế hoạch). Các unit trước đó học nhanh để ôn.</p><a class="btn block" href="#/bai/'+p.startLesson+'">Mở Unit '+p.startLesson+'</a><p><a class="btn ghost block" href="#/ngay/'+day+'">Mở Ngày '+day+'</a></p><p><a class="btn ghost block" href="#/danh-gia">Làm lại</a></p></div>'; },'hom-nay');

  /* ---------- Bài học: 115 unit theo sách, nhóm theo chương ---------- */
  E.route(/^\/bai-hoc$/,()=>{ let html='', cur='';
    E.lessons().forEach(L=>{ if(L.sec!==cur){ if(cur) html+='</div>'; cur=L.sec; html+='<h3 class="sec-h">'+esc(L.topic)+' <span class="muted mini">'+esc(L.sec)+'</span></h3><div class="card list">'; }
      html+='<a class="rowlink" href="#/bai/'+L.n+'"><div class="badge" style="font-weight:800">'+L.n+'</div><div class="grow"><strong>'+esc(L.title_en)+'</strong><span class="muted">'+esc(L.title_vi)+' · trang '+L.page+'–'+(L.page+1)+'</span></div></a>'; });
    html+='</div>';
    return '<div class="hero"><h1>Bài học</h1><p>115 unit theo đúng thứ tự sách <em>Essential Grammar in Use</em> (Raymond Murphy, bản 3). Mỗi unit: giải thích (trang trái) + bài tập (trang phải) + từ vựng có IPA.</p><p><a class="btn sm ghost" href="#/phu-luc">Phụ lục 1–7</a> <a class="btn sm ghost" href="#/tu-ky-thuat">Từ kỹ thuật (bổ sung)</a> <a class="btn sm ghost" href="#/cau-hang-ngay">Câu hằng ngày</a></p></div>'+html+
    '<div class="card list"><a class="rowlink" href="#/phu-luc"><div class="badge">📎</div><div class="grow"><strong>Phụ lục (Appendix 1–7)</strong><span class="muted">Bị động, động từ bất quy tắc, dạng rút gọn, chính tả, cụm động từ</span></div></a>'+
    '<a class="rowlink" href="#/cau-hang-ngay"><div class="badge">🏢</div><div class="grow"><strong>Câu dùng hằng ngày ở công ty</strong><span class="muted">Hỏi lại, nhờ nói chậm, gửi email… (bổ sung)</span></div></a>'+
    '<a class="rowlink" href="#/tu-ky-thuat"><div class="badge">⚙️</div><div class="grow"><strong>Từ kỹ thuật mở rộng</strong><span class="muted">'+w.EN_TECH.words.length+' từ điện, PLC, cơ khí, an toàn, QC (bổ sung, ngoài sách)</span></div></a></div>'; },'bai-hoc');
  function vocRow(v,bonus){ return '<div class="voc-item"><div>'+E.play(v.w)+'</div><div class="grow"><strong>'+esc(v.w)+'</strong> <span class="tpy">'+esc(v.ipa)+'</span> <span class="tag">'+esc(v.typ||'')+'</span>'+(bonus?' <span class="tag yellow">bổ sung</span>':'')+(v.forms?'<div class="muted">'+esc(v.forms)+'</div>':'')+'<div>'+esc(v.vi)+'</div></div></div>'; }
  E.vocRow=vocRow;
  E.route(/^\/bai\/(\d+)$/,n=>{ const L=E.L(n); if(!L) return '<p>Không có unit này.</p>';
    const day=(PLAN().find(d=>d.kind!=='test'&&d.kind!=='review'&&d.lessons.includes(L.n))||{n:1}).n;
    const nav='<p class="flex">'+(L.n>1?'<a class="btn sm ghost" href="#/bai/'+(L.n-1)+'">← Unit '+(L.n-1)+'</a>':'')+(L.n<115?'<a class="btn sm ghost" href="#/bai/'+(L.n+1)+'">Unit '+(L.n+1)+' →</a>':'')+'</p>';
    return '<p class="crumbs"><a href="#/bai-hoc">← Bài học</a></p><div class="hero"><h1>Unit '+L.n+'. '+esc(L.title_en)+'</h1><p class="muted">'+esc(L.title_vi)+'</p><p>'+esc(L.topic)+' · sách trang <strong>'+L.page+'–'+(L.page+1)+'</strong> · học vào <a href="#/ngay/'+day+'">Ngày '+day+'</a></p>'+
      '<div class="stack"><a class="btn block" href="#/bai/'+n+'/bai-tap">Làm bài tập Unit '+n+' (kiểu sách)</a><a class="btn ghost block" href="#/bai/'+n+'/nghe">Nghe câu mẫu</a><a class="btn ghost block" href="#/quiz/luyen-'+n+'">Luyện tập tổng hợp</a><a class="btn ghost block" href="#/doc/'+n+'">Luyện đọc hiểu</a></div>'+
      '<p><a href="'+w.EN_META.bookLink+'" target="_blank" rel="noopener">Mở sách gốc trên Drive</a> <span class="muted">(cần mạng)</span></p>'+nav+'</div>'+
      '<div class="card box grammar"><h2>Giải thích (trang trái)</h2>'+L.grammar.map(g=>'<h3>'+esc(g.title)+'</h3>'+E.gBody(g)).join('')+'</div>'+
      '<div class="card"><h2>Câu mẫu</h2>'+L.examples.map(x=>'<p>'+E.play(x.en)+' <strong>'+esc(x.en)+'</strong><br><span class="muted">'+esc(x.vi)+'</span></p>').join('')+'<a class="btn sm ghost" href="#/hoi-thoai/'+n+'">Đọc theo vai A/B</a></div>'+
      '<div class="card"><h2>Từ vựng của unit ('+L.vocab.length+')</h2>'+L.vocab.map(v=>vocRow(v)).join('')+'</div>'+
      '<div class="card"><h2>Bài tập (trang phải)</h2><p class="muted">'+L.gq.length+' câu điền/chọn + '+(L.wr||[]).length+' câu viết, chấm tự động.</p><ol class="ex-list">'+(L.wr||[]).slice(0,3).map(x=>'<li>'+esc(x.p)+'</li>').join('')+'</ol><a class="btn sm" href="#/bai/'+n+'/bai-tap">Làm bài tập</a></div>'+
      '<div class="card"><h2>Phát âm</h2>'+L.pron.map(p=>'<h3>'+esc(p.title)+'</h3><p>'+esc(p.body)+'</p><p>'+p.items.map(t=>'<button type="button" class="chipbtn" data-act="say" data-t="'+esc(t)+'">▶ '+esc(t)+'</button>').join(' ')+'</p>').join('')+'<a class="btn sm" href="#/luyen-noi/bai/'+n+'">Luyện nói có chấm điểm</a></div>'+
      (L.bonus.length?'<div class="card box bonus"><h2>Từ kỹ thuật <span class="tag yellow">bổ sung</span></h2>'+L.bonus.map(v=>vocRow(v,true)).join('')+'</div>':'')+nav;
  },'bai-hoc');
  E.route(/^\/bai\/(\d+)\/bai-tap$/,n=>{ const k=Number(n); const make=()=>G.unitExercises(k);
    setTimeout(()=>E.startRun({title:'Bài tập Unit '+k,items:make(),regen:make,back:'#/bai/'+k,kind:'baitap'}),0); return '<p>Đang mở…</p>'; },'bai-hoc');
  E.route(/^\/bai\/(\d+)\/nghe$/,n=>{ const L=E.L(n); const sp=ST.load().settings.speed;
    const all=L.examples.map(d=>d.en).join(' ');
    return '<p class="crumbs"><a href="#/bai/'+n+'">← Unit '+n+'</a></p><div class="hero"><h1>Nghe Unit '+n+': '+esc(L.title_en)+'</h1><p>Giọng AI tiếng Anh Mỹ (nữ/nam). Chọn giọng và tốc độ:</p>'+E.voiceSeg()+speedSeg(sp)+'<p><button type="button" class="btn block" data-act="say" data-t="'+esc(all)+'">▶ Nghe tất cả câu mẫu</button></p></div>'+
      '<div class="card"><h3>Từng câu</h3>'+L.examples.map(d=>'<p>'+E.play(d.en)+' '+E.play(d.en,0.6).replace('▶','🐢')+' '+esc(d.en)+'<br><span class="muted">'+esc(d.vi)+'</span></p>').join('')+'</div>'+
      '<div class="card"><h3>Từ vựng</h3><p>'+L.vocab.concat(L.bonus).map(v=>'<button type="button" class="chipbtn" data-act="say" data-t="'+esc(v.w)+'">▶ '+esc(v.w)+'</button>').join(' ')+'</p></div>';
  },'bai-hoc');
  function speedSeg(sp){ return '<div class="seg">'+[[0.7,'Chậm'],[0.9,'Vừa'],[1.1,'Nhanh']].map(x=>'<button type="button" data-act="speed" data-v="'+x[0]+'" class="'+(Math.abs(sp-x[0])<0.05?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'; }
  E.speedSeg=speedSeg;
  E.route(/^\/cau-hang-ngay$/,()=>'<p class="crumbs"><a href="#/bai-hoc">← Bài học</a></p><div class="hero"><h1>Câu dùng hằng ngày ở công ty</h1><p>Nghe mẫu, đọc theo. Dùng được khi không mạng.</p><button type="button" class="btn" data-act="classroom-run">Luyện nói cả bộ</button></div><div class="card">'+w.EN_CLASSROOM.map(c=>'<p>'+E.play(c.en)+' <strong>'+esc(c.en)+'</strong><br><span class="muted">'+esc(c.vi)+'</span></p>').join('')+'</div>','bai-hoc');

  /* ---------- Đóng vai hội thoại bài học ---------- */
  E.route(/^\/hoi-thoai\/(\d+)(?:\/([AB]))?$/,(n,role)=>{ const L=E.L(n);
    if(!role) return '<p class="crumbs"><a href="#/bai/'+n+'">← Unit '+n+'</a></p><div class="hero"><h1>Đọc theo vai · Unit '+n+'</h1><p>'+esc(L.title_en)+'</p><p>Câu mẫu của unit được chia lượt A/B. Chọn vai của bạn. Máy đọc vai còn lại, bạn nói vai mình — máy chấm từng câu.</p><a class="btn block" href="#/hoi-thoai/'+n+'/A">Tôi là A</a><p><a class="btn ghost block" href="#/hoi-thoai/'+n+'/B">Tôi là B</a></p></div>';
    const items=[]; L.dialogue.forEach(d=>{ if(d.who===role) items.push({type:'speak',skill:'hoithoai',text:d.en,vi:d.vi,sentence:true,focus:'Lượt của bạn ('+role+')',prev:true}); else items.push({type:'info',html:'<p class="muted">Đối phương ('+d.who+') nói:</p><p style="font-size:1.2rem">'+E.play(d.en)+' <strong>'+esc(d.en)+'</strong></p><p class="muted">'+esc(d.vi)+'</p>',say:d.en,autoSay:true}); });
    setTimeout(()=>E.startRun({title:'Đọc theo vai '+role+' · Unit '+n,items,back:'#/bai/'+n,kind:'roleplay'}),0); return '<p>Đang mở…</p>'; },'bai-hoc');
  /* ---------- Phụ lục 1–7 ---------- */
  E.appendixHtml=function(only){ const esc2=esc; return w.EN_APPX.filter(a=>!only||only.includes(a.n)).map(a=>'<h3>Appendix '+a.n+'. '+esc2(a.t)+'</h3><p class="muted">'+esc2(a.vi)+'</p><p>'+esc2(a.b)+'</p>'+
    (a.tb?'<div class="tbl-wrap"><table class="gtable">'+a.tb.map((r,i)=>'<tr>'+r.map(c=>i===0?'<th>'+esc2(c)+'</th>':'<td>'+esc2(c)+'</td>').join('')+'</tr>').join('')+'</table></div>':'')+
    (a.verbs?'<div class="tbl-wrap"><table class="gtable"><tr><th>V1</th><th>Quá khứ (V2)</th><th>V3</th></tr>'+a.verbs.split('|').map(x=>{ const c=x.split(' '); return '<tr><td>'+E.play(c[0])+' '+esc2(c[0])+'</td><td>'+esc2(c[1])+'</td><td>'+esc2(c[2])+'</td></tr>'; }).join('')+'</table></div>':'')).join('')+(only?'<p><a href="#/phu-luc">Mở trang Phụ lục đầy đủ</a></p>':''); };
  E.route(/^\/phu-luc$/,()=>'<p class="crumbs"><a href="#/bai-hoc">← Bài học</a></p><div class="hero"><h1>Phụ lục (Appendix 1–7)</h1><p>Bảng tra cứu ở cuối sách: bị động, động từ bất quy tắc, dạng rút gọn, chính tả, cụm động từ.</p><p class="flex">'+w.EN_APPX.map(a=>'<a class="btn sm ghost" href="#/phu-luc/'+a.n+'">'+a.n+'</a>').join('')+'</p></div>'+w.EN_APPX.map(a=>'<div class="card" id="apx'+a.n+'">'+E.appendixHtml([a.n]).replace(/<p><a href="#\/phu-luc">Mở trang Phụ lục đầy đủ<\/a><\/p>$/,'')+'</div>').join(''),'bai-hoc');
  E.route(/^\/phu-luc\/(\d)$/,n=>'<p class="crumbs"><a href="#/phu-luc">← Phụ lục</a></p><div class="card">'+E.appendixHtml([Number(n)]).replace(/<p><a href="#\/phu-luc">Mở trang Phụ lục đầy đủ<\/a><\/p>$/,'')+'</div>','bai-hoc');
})(window);
