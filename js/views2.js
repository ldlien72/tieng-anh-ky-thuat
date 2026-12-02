/* Luyện: nghe, viết, đọc, nhớ (SRS), hội thoại đối đáp, luyện nói; Kiểm tra; Tiến độ */
(function(w){
  const E=w.EA, esc=E.esc, SP=w.ENSpeech, ST=w.ENStore, G=E.gen;
  const allN=()=>E.lessons().map(l=>l.n);
  function lessonPick(base, cur){ return '<select class="search" style="margin:6px 0 10px" aria-label="Chọn unit" onchange="location.hash=\''+base+'/\'+this.value">'+['all'].concat(allN()).map(n=>'<option value="'+n+'"'+(String(cur)===String(n)?' selected':'')+'>'+(n==='all'?'Tất cả unit đã tới (theo ngày đang học)':'Unit '+n+'. '+esc(E.L(n).title_en))+'</option>').join('')+'</select>'; }
  function ns(sel){ return sel&&sel!=='all'?[Number(sel)]:(()=>{ const f=E.dayPlan(ST.focusDay()).lessons; const upto=Math.max(...f); return allN().filter(n=>n<=upto); })(); }
  function runPage(title,back,make,extra){ setTimeout(()=>E.startRun(Object.assign({title,items:make(),regen:make,back,more:make},extra||{})),0); return '<p>Đang tạo bài…</p>'; }

  /* ---------- Tab Luyện ---------- */
  E.route(/^\/luyen$/,()=>{ const due=ST.srsDueCount();
    return '<div class="hero"><h1>Luyện</h1><p>Năm kỹ năng: nghe, viết, đọc, nhớ từ (SRS) và hội thoại đối đáp. Cộng thêm luyện nói chấm điểm từng từ kiểu ELSA.</p></div><div class="card list">'+
      '<a class="rowlink" href="#/nghe-luyen"><div class="badge">👂</div><div class="grow"><strong>Luyện nghe</strong><span class="muted">Nghe chép, nghe chọn, shadowing, phân biệt âm</span></div></a>'+
      '<a class="rowlink" href="#/viet"><div class="badge">✍️</div><div class="grow"><strong>Luyện viết</strong><span class="muted">Chính tả, gõ từ theo nghĩa, xếp câu</span></div></a>'+
      '<a class="rowlink" href="#/doc"><div class="badge">📖</div><div class="grow"><strong>Luyện đọc</strong><span class="muted">Chạm từ xem IPA/nghĩa, câu hỏi hiểu, đọc thành tiếng</span></div></a>'+
      '<a class="rowlink" href="#/nho"><div class="badge">🃏</div><div class="grow"><strong>Luyện nhớ từ vựng</strong><span class="muted">'+(due?due+' thẻ đến hạn hôm nay':'Lặp cách quãng SM-2')+'</span></div>'+(due?'<span class="tag green">'+due+'</span>':'')+'</a>'+
      '<a class="rowlink" href="#/hoi-thoai-tn"><div class="badge">💬</div><div class="grow"><strong>Hội thoại đối đáp</strong><span class="muted">Tình huống rẽ nhánh: nhà máy, điện thoại, an toàn…</span></div></a></div>'+
      '<div class="card"><h3>Luyện nói (chấm điểm)</h3><div class="list">'+
      '<a class="rowlink" href="#/luyen-noi/tu"><div class="badge">🔤</div><div class="grow"><strong>Phát âm từ</strong><span class="muted">Từ trong giáo trình + kỹ thuật</span></div></a>'+
      '<a class="rowlink" href="#/luyen-noi/cau"><div class="badge">🗨️</div><div class="grow"><strong>Nói câu & ngữ điệu</strong><span class="muted">Chấm từng từ, đường cao độ giọng</span></div></a>'+
      '<a class="rowlink" href="#/luyen-noi/cap"><div class="badge">👯</div><div class="grow"><strong>Cặp âm dễ nhầm</strong><span class="muted">ship/sheep, three/tree, light/right…</span></div></a>'+
      '<a class="rowlink" href="#/luyen-noi/trong-am"><div class="badge">🎵</div><div class="grow"><strong>Trọng âm từ</strong><span class="muted">Oo, oO, Ooo, oOo, đuôi -tion</span></div></a>'+
      '<a class="rowlink" href="#/luyen-noi/the"><div class="badge">🃏</div><div class="grow"><strong>Thẻ lật</strong><span class="muted">Lật xem nghĩa, nghe, nói</span></div></a>'+
      '<a class="rowlink" href="#/tu-ky-thuat"><div class="badge">⚙️</div><div class="grow"><strong>Từ kỹ thuật nhà máy</strong><span class="muted">Bổ sung ngoài giáo trình</span></div></a></div></div>';
  },'luyen');

  /* ---------- Luyện nghe ---------- */
  E.route(/^\/nghe-luyen(?:\/(\w+))?(?:\/(\w+))?$/,(mode,sel)=>{
    mode=mode||'chep'; const sp=ST.load().settings.speed;
    const tabs='<div class="seg">'+[['chep','Nghe chép'],['chon','Nghe chọn'],['shadow','Shadowing'],['cap','Phân biệt âm']].map(t=>'<button type="button" class="'+(mode===t[0]?'on':'')+'" data-act="nav" data-h="#/nghe-luyen/'+t[0]+'/'+(sel||'all')+'">'+t[1]+'</button>').join('')+'</div>';
    const desc={chep:'Nghe câu rồi gõ lại. Máy so từng từ.',chon:'Nghe từ hoặc câu, chọn nghĩa đúng.',shadow:'Nghe mẫu rồi nói đuổi theo ngay, máy chấm và vẽ ngữ điệu.',cap:'Nghe một từ trong cặp tối thiểu, chọn từ bạn nghe được.'}[mode];
    return '<p class="crumbs"><a href="#/luyen">← Luyện</a> · Luyện nghe</p><div class="hero"><h1>Luyện nghe</h1>'+tabs+'<p>'+desc+'</p><p class="muted">Tốc độ giọng máy:</p>'+E.speedSeg(sp)+(mode!=='cap'?'<p class="muted">Chọn bài:</p>'+lessonPick('#/nghe-luyen/'+mode,sel||'all'):'')+
      '<button type="button" class="btn block" data-act="nghe-start" data-m="'+mode+'" data-s="'+(sel||'all')+'">Bắt đầu (10 câu, có thể luyện tiếp)</button></div>';
  },'luyen');
  function ngheMake(mode,sel){ const L=ns(sel);
    if(mode==='chep') return ()=>G.dictSent(L,10);
    if(mode==='chon') return ()=>E.shuffle([].concat(G.listenMC(L,6),G.listenSentMC(L,4)));
    if(mode==='shadow') return ()=>G.speakSent(L,8).map(x=>Object.assign(x,{skill:'nghe',focus:'Shadowing: nghe mẫu ▶ rồi nói ngay theo'}));
    return ()=>G.pairs(10);
  }

  /* ---------- Luyện viết ---------- */
  E.route(/^\/viet(?:\/([\w-]+))?(?:\/(\w+))?$/,(mode,sel)=>{ mode=mode||'chinh-ta';
    const tabs='<div class="seg">'+[['chinh-ta','Chính tả'],['go-tu','Gõ từ'],['xep-cau','Xếp câu']].map(t=>'<button type="button" class="'+(mode===t[0]?'on':'')+'" data-act="nav" data-h="#/viet/'+t[0]+'/'+(sel||'all')+'">'+t[1]+'</button>').join('')+'</div>';
    const desc={'chinh-ta':'Nghe từ rồi gõ đúng chính tả (luyện cả âm cuối -s, -ed).','go-tu':'Xem nghĩa tiếng Việt + IPA, gõ từ tiếng Anh.','xep-cau':'Chạm các từ để xếp thành câu đúng.'}[mode];
    return '<p class="crumbs"><a href="#/luyen">← Luyện</a> · Luyện viết</p><div class="hero"><h1>Luyện viết</h1>'+tabs+'<p>'+desc+'</p>'+lessonPick('#/viet/'+mode,sel||'all')+'<button type="button" class="btn block" data-act="viet-start" data-m="'+mode+'" data-s="'+(sel||'all')+'">Bắt đầu</button></div>';
  },'luyen');
  function vietMake(mode,sel){ const L=ns(sel); if(mode==='chinh-ta') return ()=>G.dictWord(L,10); if(mode==='go-tu') return ()=>G.typeMeaning(L,10); return ()=>G.order(L,8); }

  /* ---------- Luyện đọc ---------- */
  E.route(/^\/doc$/,()=>'<p class="crumbs"><a href="#/luyen">← Luyện</a> · Luyện đọc</p><div class="hero"><h1>Luyện đọc</h1><p>Chọn unit (câu mẫu của sách). Chạm vào từ bất kỳ để xem IPA, nghĩa và nghe phát âm.</p></div><div class="card list">'+E.lessons().map(L=>'<a class="rowlink" href="#/doc/'+L.n+'"><div class="badge">'+L.n+'</div><div class="grow"><strong>'+esc(L.title_en)+'</strong><span class="muted">'+esc(L.title_vi)+'</span></div></a>').join('')+'</div>','luyen');
  E.route(/^\/doc\/(\d+)$/,n=>{ const L=E.L(n); const s=ST.load().settings; const showIpa=!!s.docIpa, showVi=s.docVi!==false;
    const line=d=>{ const toks=d.en.split(/(\s+)/); return '<div class="rd-line"><span class="who">'+d.who+'</span><div class="grow"><div class="rd-zh">'+toks.map(t=>{ if(/^\s+$/.test(t)) return ' '; const m=/^([^A-Za-z0-9']*)([A-Za-z0-9']+(?:-[A-Za-z0-9']+)*)([^A-Za-z0-9']*)$/.exec(t); if(!m) return '<span class="rd-punc">'+esc(t)+'</span>'; const lx=SP.lookup(m[2]); return esc(m[1])+'<button type="button" class="rd-w" data-act="rd-w" data-w="'+esc(m[2])+'">'+esc(m[2])+(showIpa&&lx?'<small>'+esc(lx.ipa.replace(/\//g,''))+'</small>':'')+'</button>'+esc(m[3]); }).join('')+'</div>'+(showVi?'<div class="muted">'+esc(d.vi)+'</div>':'')+'<p style="margin:4px 0">'+E.play(d.en)+'</p></div></div>'; };
    return '<p class="crumbs"><a href="#/doc">← Luyện đọc</a></p><div class="hero"><h1>Đọc · Unit '+n+'</h1><p>'+esc(L.title_en)+'</p><p class="flex"><button type="button" class="btn sm '+(showIpa?'':'ghost')+'" data-act="doc-toggle" data-k="docIpa">IPA '+(showIpa?'bật':'tắt')+'</button> <button type="button" class="btn sm '+(showVi?'':'ghost')+'" data-act="doc-toggle" data-k="docVi">Tiếng Việt '+(showVi?'bật':'tắt')+'</button></p></div>'+
      '<div class="card rd-pass">'+L.dialogue.map(line).join('')+'</div><div class="rd-pop" id="rdpop"></div>'+
      '<div class="card"><h3>Câu hỏi hiểu bài</h3><button type="button" class="btn block" data-act="doc-quiz" data-n="'+n+'">Làm 3 câu hỏi</button><h3 style="margin-top:14px">Đọc thành tiếng</h3><p class="muted">Đọc từng câu, máy chấm từng từ.</p><button type="button" class="btn ghost block" data-act="doc-aloud" data-n="'+n+'">Đọc to cả bài</button></div>';
  },'luyen');

  /* ---------- Nhớ từ vựng (SRS) ---------- */
  function deckItems(){ const d=ST.srsGetDecks(), out=[];
    E.lessons().forEach(L=>{ if(d.textbook) L.vocab.forEach(v=>out.push({src:'textbook',w:v.w,ipa:v.ipa,vi:v.vi,lesson:L.n})); if(d.bonus) L.bonus.forEach(v=>out.push({src:'bonus',w:v.w,ipa:v.ipa,vi:v.vi,lesson:L.n,bonus:true})); });
    if(d.tech) w.EN_TECH.words.forEach(v=>out.push({src:'tech',w:v.w,ipa:v.ipa,vi:v.vi,bonus:true}));
    return out; }
  function srsNext(){ const due=ST.srsDueCards(); const d=ST.srsGetDecks(); const ok=due.filter(c=>d[c.src]!==false); if(ok.length) return ok[0];
    if(ST.srsNewRemaining()>0){ const s=ST.load(); const mode=s.settings.srsMode||'en-vi'; const nxt=deckItems().find(v=>!s.srsCards[ST.srsId(v.src,mode,v.w)]); if(nxt){ return ST.srsIntroduce(Object.assign({typ:mode},nxt)); } }
    return null; }
  let srsShow=false, srsCard=null;
  E.route(/^\/nho$/,()=>{ const st=ST.srsStats(), d=ST.srsGetDecks(), s=ST.load(); const mode=s.settings.srsMode||'en-vi';
    srsCard=srsNext();
    const decks=[['textbook','Sách: 115 unit'],['tech','Từ kỹ thuật mở rộng '+w.EN_TECH.words.length+' (bổ sung)']].map(x=>'<label class="chk"><input type="checkbox" data-act="deck" data-id="'+x[0]+'"'+(d[x[0]]?' checked':'')+'> '+x[1]+'</label>').join('');
    let card;
    if(!srsCard) card='<div class="card center"><h3>Xong lượt hôm nay 🎉</h3><p>Không còn thẻ đến hạn và đã hết thẻ mới trong ngày. Quay lại ngày mai nhé.</p></div>';
    else { const front=srsCard.typ==='vi-en'?esc(srsCard.vi):esc(srsCard.w); const back=srsCard.typ==='vi-en'?esc(srsCard.w):esc(srsCard.vi);
      card='<div class="deck" style="height:240px"><div class="fcard center'+(srsShow?' flipped':'')+'"><div class="front"><div class="han" style="font-size:'+(front.length>14?'1.6rem':'2.4rem')+'">'+front+'</div>'+(srsCard.typ==='vi-en'?'<p class="muted">Nhớ từ tiếng Anh?</p>':'<div class="tpy">'+esc(srsCard.ipa)+'</div><p class="muted">Nghĩa là gì?</p>')+'</div>'+
        '<div class="back"><div class="han" style="font-size:2rem">'+esc(srsCard.w)+'</div><div class="tpy">'+esc(srsCard.ipa)+'</div><div class="mean">'+esc(srsCard.vi)+'</div>'+(srsCard.bonus?'<span class="tag yellow">bổ sung</span>':'')+'<p>'+E.play(srsCard.w)+'</p></div></div></div><div>'+
        (srsShow?'<div class="srs-grades"><button type="button" class="btn ghost" data-act="srs" data-q="1">Lại<small>quên</small></button><button type="button" class="btn ghost" data-act="srs" data-q="3">Khó<small>nhớ chậm</small></button><button type="button" class="btn teal" data-act="srs" data-q="4">Được<small>nhớ</small></button><button type="button" class="btn" data-act="srs" data-q="5">Dễ<small>rất nhanh</small></button></div>':'<p><button type="button" class="btn block" data-act="srs-show">Hiện đáp án</button></p>')+'</div>'; }
    return '<p class="crumbs"><a href="#/luyen">← Luyện</a> · Luyện nhớ</p><div class="hero"><h1>Luyện nhớ từ vựng</h1><div class="seg"><button type="button" data-act="srs-mode" data-m="en-vi" class="'+(mode==='en-vi'?'on':'')+'">Anh → Việt</button><button type="button" data-act="srs-mode" data-m="vi-en" class="'+(mode==='vi-en'?'on':'')+'">Việt → Anh</button></div>'+
      '<div class="stat-row"><span>Đến hạn <strong>'+st.due+'</strong></span> <span>Mới còn <strong>'+st.newLeft+'</strong></span> <span>Đã ôn <strong>'+st.reviewedToday+'</strong></span> <span>Đã thuộc <strong>'+st.learned+'</strong></span></div></div>'+card+
      '<div class="card"><h3>Bộ thẻ</h3>'+decks+'<p class="muted">Thẻ mới mỗi ngày: '+(s.settings.srsNewPerDay||15)+' · Thuật toán SM-2: trả lời tốt thì giãn lịch ôn.</p></div>';
  },'luyen');

  /* ---------- Hội thoại đối đáp ---------- */
  E.route(/^\/hoi-thoai-tn$/,()=>{ const cats={}; w.EN_SCEN.forEach(s=>(cats[s.cat]=cats[s.cat]||[]).push(s));
    return '<p class="crumbs"><a href="#/luyen">← Luyện</a> · Hội thoại</p><div class="hero"><h1>Hội thoại đối đáp tự nhiên</h1><p>Máy đóng vai đối phương (đọc bằng giọng máy), bạn đáp bằng giọng nói hoặc gõ. Máy chấp nhận nhiều cách nói, góp ý kiểu lịch sự / tự nhiên / thân mật rồi rẽ nhánh tiếp.</p><p class="muted">Không cần mạng cho phần chấm (nhận dạng giọng cần Chrome).</p></div>'+
      Object.keys(cats).map(c=>'<div class="card"><h3>'+esc(c)+'</h3><div class="list">'+cats[c].map(s=>'<a class="rowlink" href="#/tn/'+s.id+'"><div class="badge">💬</div><div class="grow"><strong>'+esc(s.title)+'</strong><span class="muted">Bài '+s.lesson+' · cấp '+s.level+'</span></div></a>').join('')+'</div></div>').join('');
  },'luyen');
  let TN=null;
  const STYLE={polite:['Lịch sự','green'],natural:['Tự nhiên','green'],casual:['Thân mật','yellow'],weak:['Chưa phù hợp','red']};
  function tnRender(){ const sc=TN.sc, node=sc.nodes[TN.node];
    const chat=TN.log.map(m=>'<div class="bubble '+(m.me?'me':'npc')+'">'+(m.me?'':E.play(m.en)+' ')+'<strong>'+esc(m.en)+'</strong>'+(m.vi?'<div class="muted">'+esc(m.vi)+'</div>':'')+(m.fb?'<div class="mini">'+m.fb+'</div>':'')+'</div>').join('');
    let ctl='';
    if(node.end){ const avg=TN.scores.length?Math.round(TN.scores.reduce((a,b)=>a+b,0)/TN.scores.length):100; ctl='<div class="card center"><h3>Hoàn thành hội thoại</h3><div class="ring '+E.band(avg)+'">'+avg+'<small>%</small></div><p><a class="btn block" href="#/tn/'+sc.id+'">Làm lại (thử nhánh khác)</a></p><p><a class="btn ghost block" href="#/hoi-thoai-tn">Tình huống khác</a></p></div>'; if(!TN.saved){ TN.saved=true; ST.recordAttempt({skill:'hoithoai',score:avg,kind:'scen-'+sc.id}); ST.addXP(10); } }
    else ctl='<div class="card speak-card" data-mic="ready" data-text="'+esc(node.opts[0].en)+'" id="tncard"><p class="muted" style="margin-top:0">Lượt của bạn — nói hoặc gõ câu trả lời</p>'+
      '<div class="mic-wrap"><div class="mic-rings"><i></i><i></i></div><button type="button" class="mic-btn" data-act="tn-mic" aria-label="Nói">🎤</button><canvas class="mic-meter" width="300" height="36"></canvas><div class="mic-hint">Nhấn micro rồi trả lời</div><div class="mic-live muted"></div><button type="button" class="btn sm ghost mic-stop" data-act="mic-stop" hidden>Kết thúc</button></div>'+
      '<input type="text" class="fill-in" id="tnin" placeholder="…hoặc gõ tiếng Anh ở đây" autocomplete="off"><p class="flex"><button type="button" class="btn sm" data-act="tn-send">Gửi</button> <button type="button" class="btn sm ghost" data-act="tn-hint">'+(TN.hint?'Ẩn gợi ý':'Gợi ý')+'</button></p><div id="tnmsg"></div>'+
      (TN.hint?'<div class="list">'+node.opts.map((o,i)=>'<button type="button" class="qopt" data-act="tn-opt" data-i="'+i+'">'+esc(o.en)+'<div class="muted mini">'+esc(o.vi)+'</div></button>').join('')+'</div>':'')+'</div>';
    return '<p class="crumbs"><a href="#/hoi-thoai-tn">← Hội thoại</a></p><div class="hero"><h1>'+esc(sc.title)+'</h1><p>'+esc(sc.intro)+'</p></div><div class="card chat">'+chat+'</div>'+ctl;
  }
  function tnNpc(){ const node=TN.sc.nodes[TN.node]; TN.log.push({en:node.npc.en,vi:node.npc.vi}); setTimeout(()=>SP.speak(node.npc.en),300); }
  E.route(/^\/tn\/([\w-]+)$/,id=>{ if(!TN||TN.sc.id!==id||TN.fresh===false&&location.hash!=='#/tn/'+id){} const sc=w.EN_SCEN.find(s=>s.id===id); if(!sc) return '<p>Không có tình huống.</p>';
    if(!TN||TN.sc.id!==id||TN.reset){ TN={sc,node:'s',log:[],scores:[],hint:false}; tnNpc(); }
    TN.reset=true; /* lần mở sau từ danh sách sẽ bắt đầu lại */
    return tnRender(); },'luyen');
  function tnAnswer(text, viaOpt){
    const node=TN.sc.nodes[TN.node]; let best=-1,bs=0;
    node.opts.forEach((o,i)=>{ const s=SP.textSim(o.en,text); if(s>bs){ bs=s; best=i; } });
    const msg=document.getElementById('tnmsg');
    if(viaOpt==null && bs<0.5){ if(msg) msg.innerHTML='<div class="notice">Máy chưa hiểu “'+esc(text)+'”. Thử nói lại, hoặc bấm <strong>Gợi ý</strong>. '+(best>=0&&bs>0.3?'Có phải ý bạn: <em>'+esc(node.opts[best].en)+'</em>?':'')+'</div>'; return; }
    if(viaOpt!=null){ best=viaOpt; bs=1; }
    const o=node.opts[best]; const stl=STYLE[o.style]||STYLE.natural;
    const sc=Math.round((o.style==='weak'?60:100)*(viaOpt!=null?0.85:Math.min(1,0.55+bs*0.5)));
    TN.scores.push(sc);
    TN.log.push({me:true,en:text,fb:'<span class="tag '+stl[1]+'">'+stl[0]+'</span> '+(o.fb?esc(o.fb):(SP.norm(text)!==SP.norm(o.en)?'Mẫu: '+esc(o.en):'Rất tốt!'))});
    TN.node=o.next; TN.reset=false; tnNpc(); E.render();
  }

  /* ---------- Luyện nói ---------- */
  E.route(/^\/luyen-noi$/,()=>{ setTimeout(()=>E.go('#/luyen'),0); return ''; },'luyen');
  E.route(/^\/luyen-noi\/tu$/,()=>runPage('Phát âm từ','#/luyen',()=>G.speakWords(ns(),8),{kind:'noi'}),'luyen');
  E.route(/^\/luyen-noi\/cau$/,()=>runPage('Nói câu & ngữ điệu','#/luyen',()=>G.speakSent(ns(),6),{kind:'noi'}),'luyen');
  E.route(/^\/luyen-noi\/bai\/(\d+)$/,n=>runPage('Phát âm · Unit '+n,'#/bai/'+n,()=>G.pron(Number(n)),{kind:'noi'}),'bai-hoc');
  E.route(/^\/luyen-noi\/cap$/,()=>{ const rows=w.EN_PAIRS.map(p=>'<div class="card"><p class="muted" style="margin:0">'+esc(p.focus)+'</p><div class="flex" style="justify-content:space-around;margin:8px 0">'+[p.a,p.b].map(x=>'<div class="center">'+E.play(x.w)+'<div style="font-size:1.4rem;font-weight:800">'+esc(x.w)+'</div><div class="tpy">'+esc(x.ipa)+'</div><div class="muted">'+esc(x.vi)+'</div></div>').join('')+'</div></div>').join('');
    return '<p class="crumbs"><a href="#/luyen">← Luyện</a></p><div class="hero"><h1>Cặp âm dễ nhầm</h1><p>Nghe hai từ, chú ý khác biệt. Sau đó luyện nói hoặc làm bài nghe phân biệt.</p><p class="flex"><button type="button" class="btn sm" data-act="pairs-speak">Luyện nói các cặp</button> <a class="btn sm teal" href="#/nghe-luyen/cap/all">Nghe phân biệt</a></p></div>'+rows; },'luyen');
  E.route(/^\/luyen-noi\/trong-am$/,()=>'<p class="crumbs"><a href="#/luyen">← Luyện</a></p><div class="hero"><h1>Trọng âm từ</h1><p>Tiếng Anh không có thanh điệu nhưng có trọng âm: âm tiết được nhấn đọc to, dài và cao hơn. O lớn = âm nhấn.</p><button type="button" class="btn" data-act="stress-run">Luyện nói có chấm điểm</button></div>'+
    w.EN_STRESS.map(s=>'<div class="card"><h3>'+esc(s.hint)+'</h3><p>'+s.items.map(x=>'<button type="button" class="chipbtn" data-act="say" data-t="'+esc(x.w)+'">▶ '+esc(x.w)+' <small class="muted">'+esc(x.ipa)+'</small></button>').join(' ')+'</p></div>').join(''),'luyen');
  let FC={i:0,list:null,flip:false};
  E.route(/^\/luyen-noi\/the$/,()=>{ if(!FC.list){ FC.list=E.shuffle(E.lessonVocab(ns(),true)); FC.i=0; }
    if(FC.i>=FC.list.length) return '<p class="crumbs"><a href="#/luyen">← Luyện</a></p><div class="hero center"><h1>Hết bộ thẻ</h1><p>Bạn đã duyệt hết lượt này.</p><button type="button" class="btn" data-act="fc-reset">Xáo lại</button></div>';
    const v=FC.list[FC.i];
    return '<p class="crumbs"><a href="#/luyen">← Luyện</a></p><div class="hero"><h1>Thẻ từ vựng</h1><p class="muted">'+(FC.i+1)+' / '+FC.list.length+' · từ Bài 1 đến bài đang học</p></div>'+
      '<div class="deck"><div class="fcard center'+(FC.flip?' flipped':'')+'" data-act="fc-flip"><div class="front"><div class="han">'+esc(v.w)+'</div><div class="tpy">'+esc(v.ipa)+'</div><p class="muted">Chạm để lật</p></div><div class="back"><div class="mean" style="font-size:1.5rem">'+esc(v.vi)+'</div><p class="muted">Bài '+v.lesson+(v.bonus?' · bổ sung':'')+'</p></div></div></div><div class="card">'+
      '<p class="center">'+E.play(v.w)+'</p><p class="flex"><button type="button" class="btn ghost" data-act="fc-prev">← Trước</button> <button type="button" class="btn" data-act="fc-next">Tiếp →</button></p></div>'+E.speakCard({text:v.w,ipa:'',vi:''});
  },'luyen');
  E.route(/^\/tu-ky-thuat$/,()=>{ const T=w.EN_TECH; return '<p class="crumbs"><a href="#/luyen">← Luyện</a></p><div class="hero"><h1>Từ kỹ thuật nhà máy <span class="tag yellow">bổ sung</span></h1><p>'+T.words.length+' từ ngoài giáo trình. Bật bộ thẻ này trong <a href="#/nho">Luyện nhớ</a> để học theo SRS.</p><button type="button" class="btn sm" data-act="tech-run">Luyện nói 10 từ ngẫu nhiên</button></div>'+
    Object.keys(T.groups).map(g=>'<div class="card"><h3>'+esc(T.groups[g])+'</h3>'+T.words.filter(x=>x.grp===g).map(v=>E.vocRow(v,false)).join('')+'</div>').join('')+
    (E.lessons().some(L=>L.bonus.length)?'<div class="card"><h3>Trong các unit</h3>'+E.lessons().map(L=>L.bonus.map(v=>E.vocRow(v,true).replace('</div></div>',' · <a href="#/bai/'+L.n+'">Unit '+L.n+'</a></div></div>')).join('')).join('')+'</div>':''); },'luyen');

  /* ---------- Kiểm tra ---------- */
  E.route(/^\/kiem-tra$/,()=>{ const s=ST.load(); const best=id=>{ const a=(s.attempts||[]).filter(x=>x.kind==='quiz-'+id); return a.length?Math.max(...a.map(x=>x.score)):null; };
    const row=(id,t,ic)=>{ const b=best(id); return '<a class="rowlink" href="#/quiz/'+id+'"><div class="badge">'+ic+'</div><div class="grow"><strong>'+esc(t)+'</strong>'+(b!=null?'<span class="muted">Cao nhất '+b+'%</span>':'')+'</div>'+(b!=null?'<span class="tag '+E.band(b)+'">'+b+'</span>':'')+'</a>'; };
    return '<div class="hero"><h1>Kiểm tra</h1><p>Mỗi lần mở đề, câu hỏi được trộn mới từ ngân hàng câu của các unit (điền chỗ trống, chọn câu đúng, viết câu kiểu sách, nghe, xếp câu). Chấm tự động.</p></div>'+
      '<div class="card"><h3>Đề tuần & cuối khóa</h3><div class="list">'+Object.keys(w.EN_TEST_DAYS).map(d=>{ const id=w.EN_TEST_DAYS[d], u=w.EN_TEST_UNITS[id]; return id==='cuoi'?row('cuoi','Thi cuối khóa · Ngày '+d+' · Unit 1–115','🏁'):row(id,'Tuần '+id.slice(5)+' · Ngày '+d+' · Unit '+u[0]+'–'+u[u.length-1],id.slice(5)); }).join('')+'</div></div>'+
'<div class="card"><h3>Luyện tập từng unit</h3><div class="list">'+E.lessons().map(L=>row('luyen-'+L.n,'Unit '+L.n+'. '+L.title_en,'📝')).join('')+'</div><p><a class="btn ghost block" href="#/tu-luyen">Tự luyện không giới hạn</a></p></div>';
  },'kiem-tra');
  E.route(/^\/quiz\/([\w-]+)$/,id=>{ const q=E.quizFor(id); if(!q) return '<p>Không tìm thấy đề. <a href="#/kiem-tra">Về kiểm tra</a></p>';
    setTimeout(()=>E.startRun({title:q.title,items:q.items,regen:()=>E.quizFor(id).items,back:'#/kiem-tra',kind:'quiz-'+id,onDone:f=>ST.recordAttempt({skill:'nguphap',score:f.score,kind:'quiz-'+id})}),0); return '<p>Đang tạo đề…</p>'; },'kiem-tra');
  E.route(/^\/tu-luyen$/,()=>{ const s=ST.load().settings; const t=s.selfType||'tron', n=s.selfN||10;
    const types=[['tron','Trộn'],['tuvung','Từ vựng'],['nghe','Nghe'],['nguphap','Ngữ pháp'],['viet','Viết'],['noi','Nói']];
    return '<p class="crumbs"><a href="#/kiem-tra">← Kiểm tra</a></p><div class="hero"><h1>Tự luyện</h1><p>Chọn dạng bài và số câu. Bật “liên tục” để luyện không dừng.</p><div class="chips typ-wrap">'+types.map(x=>'<button type="button" class="chipbtn'+(t===x[0]?' on':'')+'" data-act="self-type" data-v="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>'+
      '<div class="seg">'+[10,20,50].map(k=>'<button type="button" data-act="self-n" data-v="'+k+'" class="'+(n===k?'on':'')+'">'+k+' câu</button>').join('')+'</div>'+
      '<p class="muted">Phạm vi: các bài đã chọn ở <a href="#/chon-ngay">Chọn ngày</a>, nếu chưa chọn thì từ Bài 1 đến bài đang học.</p>'+
      '<button type="button" class="btn block" data-act="self-go">Bắt đầu</button> <p><button type="button" class="btn ghost block" data-act="self-go" data-endless="1">Luyện liên tục</button></p></div>'; },'kiem-tra');
  function selfMake(){ const s=ST.load().settings; const t=s.selfType||'tron', n=s.selfN||10; const sel=ST.selectedDays();
    const L=sel.length?[...new Set([].concat(...sel.map(d=>E.dayPlan(d).lessons)))]:ns();
    const per=Math.max(1,Math.round(n/5));
    const M={tuvung:()=>[].concat(G.vocabMC(L,n-per),G.ipaMC(L,per)),nghe:()=>[].concat(G.listenMC(L,Math.ceil(n/2)),G.listenSentMC(L,Math.floor(n/2))),nguphap:()=>G.grammar(L,n),viet:()=>[].concat(G.dictWord(L,Math.ceil(n/2)),G.order(L,Math.floor(n/2))),noi:()=>[].concat(G.speakWords(L,Math.ceil(n/2)),G.speakSent(L,Math.floor(n/2))),
      tron:()=>[].concat(G.vocabMC(L,per),G.listenMC(L,per),G.grammar(L,per),G.order(L,per),G.dictWord(L,n-4*per))};
    return ()=>E.shuffle(M[t]()).slice(0,n); }

  /* ---------- Tiến độ ---------- */
  E.route(/^\/tien-do$/,()=>{ const s=ST.load(); const done=Object.keys(s.days).filter(k=>s.days[k]).length; const st=ST.srsStats();
    const sk=[['phatam','Phát âm'],['tuvung','Từ vựng'],['nguphap','Ngữ pháp'],['nghe','Nghe'],['viet','Viết'],['doc','Đọc'],['nho','Nhớ (SRS)'],['hoithoai','Hội thoại']].map(x=>{ const a=ST.skillAvg(x[0],10); return '<div class="skill-row"><span>'+x[1]+'</span><div class="bar"><span style="width:'+(a||0)+'%"></span></div><strong class="'+(a==null?'':E.band(a))+'">'+(a==null?'—':a+'%')+'</strong></div>'; }).join('');
    const ms=ST.micSettings();
    return '<div class="hero"><h1>Tiến độ</h1><div class="stat-row"><span>🔥 Chuỗi <strong>'+(s.streak.count||0)+'</strong> ngày</span> <span>⭐ <strong>'+s.xp+'</strong> XP</span> <span>Cấp <strong>'+ST.levelOf(s.xp)+'</strong></span> <span>Xong <strong>'+done+'/'+E.DAYS()+'</strong> ngày</span> <span>Đã thuộc <strong>'+st.learned+'</strong> từ</span></div></div>'+
      '<div class="card"><h3>Kỹ năng (10 lần gần nhất)</h3>'+sk+'</div>'+
      '<div class="card list"><a class="rowlink" href="#/on-yeu"><div class="badge">🔁</div><div class="grow"><strong>Từ cần ôn</strong></div></a><a class="rowlink" href="#/ke-hoach"><div class="badge">📅</div><div class="grow"><strong>Kế hoạch 60 ngày</strong></div></a><a class="rowlink" href="#/tu-dien"><div class="badge">📖</div><div class="grow"><strong>Từ điển giáo trình</strong></div></a><a class="rowlink" href="#/huong-dan"><div class="badge">ℹ️</div><div class="grow"><strong>Hướng dẫn & cách học</strong></div></a></div>'+
      '<div class="card"><h3>Cài đặt</h3><p>Giao diện: <button type="button" class="btn sm ghost" data-act="theme">Đổi sáng/tối</button></p><p>Tốc độ giọng máy:</p>'+E.speedSeg(s.settings.speed)+
      '<p>Giọng đọc AI (tiếng Anh Mỹ, nghe như người bản ngữ):</p>'+E.voiceSeg()+
      '<p class="muted mini">Chọn giọng nữ hoặc nam. Máy dùng cùng giọng này làm mẫu khi chấm ngữ điệu và trọng âm.</p>'+
      '<p><button type="button" class="btn sm teal" data-act="tts-dl">Tải toàn bộ giọng đọc để học offline</button></p><p class="muted mini" id="tts-dl-msg">Tải giọng đang chọn (khoảng vài chục MB) để nghe khi không có mạng. Tiến độ học không bị ảnh hưởng.</p>'+
      '<p>Độ nhạy micro:</p><div class="seg">'+[['low','Thấp (nơi ồn)'],['medium','Vừa'],['high','Cao (nói nhỏ)']].map(x=>'<button type="button" data-act="mic-sens" data-v="'+x[0]+'" class="'+(ms.sensitivity===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
      '<p>Tự dừng sau khi im lặng:</p><div class="seg">'+[1200,2000,3000].map(x=>'<button type="button" data-act="mic-sil" data-v="'+x+'" class="'+(ms.silenceMs===x?'on':'')+'">'+(x/1000)+' giây</button>').join('')+'</div><p style="margin-top:8px"><a class="btn sm ghost" href="#/kiem-tra-mic">🎤 Kiểm tra micro</a></p>'+
      '<p>Thẻ mới mỗi ngày (SRS):</p><div class="seg">'+[10,15,25].map(x=>'<button type="button" data-act="srs-new" data-v="'+x+'" class="'+((s.settings.srsNewPerDay||15)===x?'on':'')+'">'+x+'</button>').join('')+'</div>'+
      '<p style="margin-top:14px"><button type="button" class="btn sm ghost" data-act="export">Sao lưu tiến độ</button> <button type="button" class="btn sm ghost" data-act="reset">Xóa tiến độ</button></p></div>'+'<p class="ver-foot muted">Phiên bản <strong>'+(w.APP_VERSION||'v8')+'</strong> · <button type="button" class="btn sm ghost" data-act="app-update">Cập nhật / tải lại bản mới</button></p>';
  },'tien-do');
  E.route(/^\/ke-hoach$/,()=>{ const todayN=ST.planDayNumber(); return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Kế hoạch 60 ngày</h1><p>01/12/2026 → 29/01/2027 · 115 unit theo thứ tự sách (2–3 unit/ngày), 8 ngày ôn + kiểm tra tuần, 2 ngày tổng ôn, thi cuối ngày 60.</p></div><div class="card">'+
    w.EN_PLAN.map(p=>{ const stt=ST.dayStatus(p.n); return '<div class="day'+(p.n===todayN?' today':'')+'"><label class="chk"><input type="checkbox" data-act="mark-day" data-n="'+p.n+'"'+(stt==='done'?' checked':'')+'></label><div class="grow"><a href="#/ngay/'+p.n+'"><strong>Ngày '+p.n+'</strong></a> <span class="date muted">'+p.wday+', '+p.date_vi+'</span>'+(p.kind==='test'?' <span class="tag red">Kiểm tra</span>':p.kind==='review'?' <span class="tag yellow">Ôn</span>':'')+'<div><strong>'+esc(p.title)+'</strong></div><div class="muted">'+esc(p.detail)+'</div><div class="mini">'+(p.kind==='study'||p.kind==='foundation'?p.lessons.map(n=>'<a href="#/bai/'+n+'">Unit '+n+'</a>').join(', '):E.rng(p.lessons))+(w.EN_TEST_DAYS[p.n]?' · <a href="#/quiz/'+w.EN_TEST_DAYS[p.n]+'">Đề</a>':'')+'</div></div></div>'; }).join('')+'</div>'; },'tien-do');
  E.route(/^\/on-yeu$/,()=>{ const ws=ST.weakWords(30); if(!ws.length) return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Từ cần ôn</h1><p>Chưa có từ dưới 80% hoặc tới hạn ôn.</p></div>';
    return '<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Từ cần ôn</h1><p>Các từ điểm dưới 80% hoặc tới hạn.</p><button type="button" class="btn" data-act="weak-run">Luyện nói các từ này</button></div><div class="card">'+ws.map(x=>{ const lx=SP.lookup(x.w)||{}; return '<p>'+E.play(x.w)+' <strong>'+esc(x.w)+'</strong> <span class="tpy">'+esc(lx.ipa||'')+'</span> — '+esc(lx.vi||'')+' <span class="tag '+E.band(x.score)+'">'+x.score+'</span></p>'; }).join('')+'</div>'; },'tien-do');
  E.route(/^\/tu-dien$/,()=>{ return {html:'<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Từ điển giáo trình</h1><input type="text" class="search" id="dictq" placeholder="Tìm tiếng Anh hoặc tiếng Việt…" autocomplete="off"></div><div class="card" id="dictres"></div>',after:()=>{ const q=document.getElementById('dictq'); const all=E.allVocab().concat(w.EN_TECH.words.map(v=>Object.assign({bonus:true,src:'tech'},v)));
      const draw=()=>{ const t=q.value.trim().toLowerCase(); const r=all.filter(v=>!t||v.w.toLowerCase().includes(t)||v.vi.toLowerCase().includes(t)).slice(0,80); document.getElementById('dictres').innerHTML=r.map(v=>E.vocRow(v,v.bonus).replace('</div></div>',(v.lesson?' · <a href="#/bai/'+v.lesson+'">Unit '+v.lesson+'</a>':'')+'</div></div>')).join('')||'<p class="muted">Không thấy.</p>'; };
      q.addEventListener('input',draw); draw(); }}; },'tien-do');
  /* ---------- Kiểm tra micro ---------- */
  E.route(/^\/kiem-tra-mic$/,()=>{ const V=w.ENVoice; const ok=(b,t,f)=>'<p>'+(b?'✅ ':'❌ ')+esc(b?t:f)+'</p>';
    const mode=V.micMode();
    return {html:'<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Kiểm tra micro</h1><p>Dùng khi chế độ nói không chấm được.</p><p class="muted">Phiên bản <strong>'+(w.APP_VERSION||'v8')+'</strong></p><p><button type="button" class="btn sm" data-act="app-update">Cập nhật / tải lại bản mới</button></p></div>'+
      '<div class="card"><h3>Trạng thái máy</h3>'+ok(V.isSecure(),'Đang mở qua HTTPS','Không phải HTTPS — micro sẽ bị chặn')+
      ok(!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia),'Trình duyệt cho thu âm','Trình duyệt không cho thu âm')+
      ok(SP.recSupported(),'Có nhận dạng giọng (en-US)','Không có nhận dạng giọng — dùng Chrome')+
      ok(navigator.onLine!==false,'Đang có mạng','Mất mạng — nhận dạng của Chrome cần mạng')+
      '<p id="micperm" class="muted">Quyền micro: đang kiểm tra…</p></div>'+
      '<div class="card"><h3>Chế độ micro</h3><p class="muted">“Tự động” (khuyên dùng): ghi âm + nhận dạng; nếu Chrome không trả chữ thì tự thử lại chỉ nhận dạng, rồi chấm theo âm thanh / bộ nhận dạng offline. Máy nhớ cách nào chạy được.'+(V.pref()?' Đang nhớ: <strong>'+(V.pref()==='rec-only'?'chỉ nhận dạng':V.pref())+'</strong>.':'')+'</p><div class="seg">'+[['auto','Tự động'],['both','Ghi âm + nhận dạng'],['rec-only','Chỉ nhận dạng']].map(x=>'<button type="button" data-act="mic-mode" data-v="'+x[0]+'" class="'+(mode===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div></div>'+
      '<div class="card"><h3>Bộ nhận dạng offline (dự phòng)</h3><p class="muted">Whisper tiny (tiếng Anh), khoảng 41 MB, tải một lần và chạy ngay trên máy khi Chrome không nhận ra chữ. Trên máy tính mất khoảng 2 giây cho một câu ngắn; điện thoại tầm trung ước khoảng 4–8 giây (lần đầu nạp lâu hơn).</p><p>Trạng thái: <strong id="asrst">'+(w.ENAsr&&w.ENAsr.supported()?(w.ENAsr.state()==='ready'?'✅ sẵn sàng':w.ENAsr.downloaded()?'✅ đã tải (nạp khi cần)':'chưa tải'):'máy không hỗ trợ')+'</strong></p>'+(w.ENAsr&&w.ENAsr.supported()&&!w.ENAsr.downloaded()?'<div class="asr-box"><button type="button" class="btn sm teal" data-act="asr-dl">Tải bộ nhận dạng offline (41 MB)</button></div>':'')+'</div>'+
      E.speakCard({text:'Hello, how are you?',vi:'Xin chào, bạn khỏe không?',sentence:true,focus:'Nói thử câu này'})+
      '<div class="card"><h3>Nếu vẫn không được</h3><ol><li>Đóng hẳn ứng dụng (vuốt bỏ khỏi đa nhiệm) rồi mở lại.</li><li>Cho phép Micro: Cài đặt → Ứng dụng → Chrome → Quyền → Micro → Cho phép. Trong Chrome: ⋮ → Cài đặt → Cài đặt trang web → Micro → cho phép ldlien72.github.io.</li><li>Ứng dụng “Google” cũng cần quyền Micro (Chrome dùng nó để nhận dạng giọng).</li><li>Tắt ứng dụng đang dùng micro (gọi điện, Zalo, ghi âm).</li><li>Bật mạng Wi-Fi/4G.</li></ol></div>',
      after:()=>{ const el=document.getElementById('micperm'); if(!el) return; if(!(navigator.permissions&&navigator.permissions.query)){ el.textContent='Quyền micro: trình duyệt không cho xem — nhấn 🎤 để được hỏi.'; return; }
        navigator.permissions.query({name:'microphone'}).then(p=>{ const m={granted:'✅ Quyền micro: đã cho phép',denied:'❌ Quyền micro: ĐANG BỊ CHẶN — vào Cài đặt trang để cho phép',prompt:'Quyền micro: chưa hỏi — nhấn 🎤, chọn “Cho phép”'}; el.textContent=m[p.state]||p.state; }).catch(()=>{ el.textContent='Quyền micro: nhấn 🎤 để được hỏi.'; }); }}; },'tien-do');
  E.route(/^\/huong-dan$/,()=>'<p class="crumbs"><a href="#/tien-do">← Tiến độ</a></p><div class="hero"><h1>Hướng dẫn</h1><p>Ứng dụng học ngữ pháp tiếng Anh theo sách <em>Essential Grammar in Use</em> trong 60 ngày, mô phỏng cách học của ELSA: bài ngắn mỗi ngày, nói và được chấm từng từ, theo dõi tiến độ.</p></div>'+
    '<div class="card"><h2>Mỗi ngày (khoảng 40–60 phút)</h2><ol><li>Vào <a href="#/hom-nay">Hôm nay</a> — học 2–3 unit: Ngữ pháp (trang trái) → Bài tập (trang phải) → Từ mới → Nghe → Nói.</li><li>Lần đầu: làm <a href="#/danh-gia">đánh giá đầu vào</a>.</li><li>Ôn thẻ trong <a href="#/nho">Luyện nhớ</a> (5–10 phút).</li><li>Một tình huống <a href="#/hoi-thoai-tn">hội thoại đối đáp</a>.</li><li>Ngày 7, 14, …, 56: ôn tuần và làm đề trong <a href="#/kiem-tra">Kiểm tra</a>.</li></ol></div>'+
    '<div class="card"><h2>Micro</h2><p>Nhấn 🎤 một lần rồi nói; nói xong im khoảng 2 giây máy tự dừng (chỉnh trong Tiến độ). Máy lọc ồn, chỉ giữ dải tần giọng người. Từng từ được tô màu: <span class="tag green">xanh</span> đúng, <span class="tag yellow">vàng</span> gần đúng, <span class="tag red">đỏ</span> chưa đúng, kèm mẹo cho lỗi người Việt hay gặp (âm cuối, -s, -ed, th). Với câu, máy vẽ đường cao độ giọng để xem lên/xuống giọng cuối câu.</p><p class="muted">Nhận dạng giọng dùng dịch vụ có sẵn của Chrome/Edge (cần mạng và HTTPS). Không có thì vẫn nghe mẫu, ghi âm nghe lại và tự chấm 90/65/40.</p><p>Nếu micro không chấm được: mở <a href="#/kiem-tra-mic">Kiểm tra micro</a> để xem lỗi và đổi sang chế độ “Chỉ nhận dạng”.</p></div>'+
    '<div class="card"><h2>Tài liệu</h2><p>Nội dung bám theo <em>Essential Grammar in Use</em> (Raymond Murphy, Cambridge, bản 3) trong thư mục Drive: đủ 115 unit đúng thứ tự, tên và điểm ngữ pháp của sách, số trang ghi ở mỗi unit (unit n ở trang 2n–2n+1). Phần giải thích là diễn giải bằng tiếng Việt; câu ví dụ và bài tập soạn theo cùng dạng và độ khó của sách (không chép nguyên văn). Phụ lục 1–7 có trong mục Bài học. Từ kỹ thuật và câu dùng ở công ty là phần bổ sung (nhãn “bổ sung”).</p><p><a href="'+w.EN_META.driveFolder+'" target="_blank" rel="noopener">Mở thư mục Drive</a></p></div>'+
    '<div class="card"><h2>Cài lên điện thoại</h2><p>Mở link bằng Chrome → ⋮ → “Thêm vào màn hình chính”. Sau lần mở đầu, ứng dụng dùng được khi không có mạng (trừ nhận dạng giọng).</p></div>','tien-do');

  /* ---------- Xử lý nút riêng ---------- */
  E.onCardScore=(card,score)=>{ if(card&&card.id==='tncard'){} };
  E.onAct=function(act,el){
    const g=k=>el.getAttribute(k);
    const s=()=>ST.load();
    switch(act){
      case 'nav': E.go(g('data-h')); break;
      case 'sel-day': ST.toggleSelectedDay(Number(g('data-n'))); E.render(); break;
      case 'sel-clear': ST.setSelectedDays([]); E.render(); break;
      case 'focus-reset': ST.setFocusDay(null); E.go('#/hom-nay'); break;
      case 'place-start': E.startPlacement(); break;
      case 'speed': ST.setSpeed(Number(g('data-v'))); E.render(); SP.speak('This is the new speed.'); break;
      case 'classroom-run': E.startRun({title:'Câu dùng hằng ngày',items:w.EN_CLASSROOM.map(c=>({type:'speak',skill:'phatam',text:c.en,vi:c.vi,sentence:true})),back:'#/cau-hang-ngay',kind:'noi'}); break;
      case 'nghe-start': { const mk=ngheMake(g('data-m'),g('data-s')); E.startRun({title:'Luyện nghe',items:mk(),regen:mk,more:mk,endless:true,back:'#/nghe-luyen/'+g('data-m')+'/'+g('data-s'),kind:'nghe'}); break; }
      case 'viet-start': { const mk=vietMake(g('data-m'),g('data-s')); E.startRun({title:'Luyện viết',items:mk(),regen:mk,back:'#/viet/'+g('data-m')+'/'+g('data-s'),kind:'viet'}); break; }
      case 'doc-toggle': { const st=s(); const k=g('data-k'); st.settings[k]=k==='docVi'?(st.settings.docVi===false):!st.settings[k]; ST.save(st); E.render(); break; }
      case 'rd-w': { const wd=g('data-w'); const lx=SP.lookup(wd); SP.speak(wd); const pop=document.getElementById('rdpop'); if(pop) pop.innerHTML='<div class="card"><strong style="font-size:1.3rem">'+esc(lx?lx.w:wd)+'</strong> <span class="tpy">'+esc(lx?lx.ipa:'')+'</span> '+E.play(wd)+'<div>'+(lx?esc(lx.vi)+' <span class="muted mini">· '+esc(lx.note||lx.src)+'</span>':'<span class="muted">Chưa có trong từ điển của ứng dụng.</span>')+'</div></div>'; break; }
      case 'doc-quiz': { const n=Number(g('data-n')); const mk=()=>G.read(n,3); E.startRun({title:'Đọc hiểu · Bài '+n,items:mk(),regen:mk,back:'#/doc/'+n,kind:'doc'}); break; }
      case 'doc-aloud': { const n=Number(g('data-n')); E.startRun({title:'Đọc to · Bài '+n,items:E.L(n).dialogue.map(d=>({type:'speak',skill:'doc',text:d.en,vi:d.vi,sentence:true})),back:'#/doc/'+n,kind:'doc'}); break; }
      case 'srs-show': srsShow=true; E.render(); if(srsCard) SP.speak(srsCard.w); break;
      case 'srs': if(srsCard){ ST.srsReview(srsCard.id,Number(g('data-q'))); } srsShow=false; E.render(); break;
      case 'srs-mode': { const st=s(); st.settings.srsMode=g('data-m'); ST.save(st); srsShow=false; E.render(); break; }
      case 'deck': ST.srsSetDeck(g('data-id'),el.checked); E.render(); break;
      case 'tn-hint': TN.hint=!TN.hint; TN.reset=false; E.render(); break;
      case 'tn-opt': tnAnswer(TN.sc.nodes[TN.node].opts[Number(g('data-i'))].en, Number(g('data-i'))); break;
      case 'tn-send': { const v=(document.getElementById('tnin')||{}).value||''; if(v.trim()) tnAnswer(v.trim()); break; }
      case 'tn-mic': { const card=el.closest('.speak-card'); w.ENVoice.start(card,{onResult:res=>{ if(res.willRetry){ const m=document.getElementById('tnmsg'); if(m) m.innerHTML='<div class="notice">🔁 Chrome chưa trả về chữ — đang thử lại lần 2, hãy nói lại ngay.</div>'; return; } const t=res.alts&&res.alts[0]&&res.alts[0].text; if(t) tnAnswer(t); else if(res.spoke&&res.pcm&&w.ENAsr&&w.ENAsr.downloaded()){ const m=document.getElementById('tnmsg'); if(m) m.innerHTML='<p class="muted">🧠 Đang nhận dạng offline…</p>'; w.ENAsr.transcribe(res.pcm,res.sampleRate).then(r=>{ if(r.text&&/[a-z]/i.test(r.text)) tnAnswer(r.text); else if(m) m.innerHTML='<div class="notice">Chưa nghe rõ. Nói lại hoặc gõ câu trả lời.</div>'; }).catch(()=>{ if(m) m.innerHTML='<div class="notice">Chưa nghe rõ. Nói lại hoặc gõ câu trả lời.</div>'; }); } else { const m=document.getElementById('tnmsg'); if(m) m.innerHTML='<div class="notice">'+esc(res.errMsg||'Chưa nghe rõ. Nói lại hoặc gõ câu trả lời.')+' Có thể gõ câu trả lời hoặc dùng Gợi ý.'+'</div>'; } }}); break; }
      case 'pairs-speak': E.startRun({title:'Nói các cặp âm',items:[].concat(...w.EN_PAIRS.map(p=>[p.a,p.b].map(x=>({type:'speak',skill:'phatam',text:x.w,ipa:x.ipa,vi:x.vi,focus:p.focus})))),back:'#/luyen-noi/cap',kind:'noi'}); break;
      case 'stress-run': E.startRun({title:'Trọng âm từ',items:[].concat(...w.EN_STRESS.map(s=>s.items.map(x=>({type:'speak',skill:'phatam',text:x.w,ipa:x.ipa,vi:x.vi,focus:s.hint})))),back:'#/luyen-noi/trong-am',kind:'noi'}); break;
      case 'tech-run': { const mk=()=>E.sample(w.EN_TECH.words,10).map(v=>({type:'speak',skill:'tuvung',learn:true,text:v.w,ipa:v.ipa,vi:v.vi,words:[v.w]})); E.startRun({title:'Từ kỹ thuật',items:mk(),regen:mk,back:'#/tu-ky-thuat',kind:'noi'}); break; }
      case 'weak-run': E.startRun({title:'Ôn từ yếu',items:E.weakItems(12),back:'#/on-yeu',kind:'onyeu'}); break;
      case 'fc-flip': FC.flip=!FC.flip; E.render(); if(FC.flip) SP.speak(FC.list[FC.i].w); break;
      case 'fc-next': FC.i++; FC.flip=false; E.render(); break;
      case 'fc-prev': FC.i=Math.max(0,FC.i-1); FC.flip=false; E.render(); break;
      case 'fc-reset': FC.list=null; E.render(); break;
      case 'self-type': { const st=s(); st.settings.selfType=g('data-v'); ST.save(st); E.render(); break; }
      case 'self-n': { const st=s(); st.settings.selfN=Number(g('data-v')); ST.save(st); E.render(); break; }
      case 'self-go': { const mk=selfMake(); E.startRun({title:'Tự luyện',items:mk(),regen:mk,more:g('data-endless')?mk:null,endless:!!g('data-endless'),back:'#/tu-luyen',kind:'tuluyen'}); break; }
      case 'theme': E.toggleTheme(); break;
      case 'mic-sens': ST.setMicSettings({sensitivity:g('data-v')}); E.render(); break;
      case 'app-update': E.forceUpdate(el); break;
      case 'mic-mode': w.ENVoice.setMicMode(g('data-v')); E.render(); break;
      case 'mic-sil': ST.setMicSettings({silenceMs:Number(g('data-v'))}); E.render(); break;
      case 'srs-new': { const st=s(); st.settings.srsNewPerDay=Number(g('data-v')); ST.save(st); E.render(); break; }
      case 'mark-day': { const st=s(); st.days[g('data-n')]=el.checked; ST.save(st); break; }
      case 'export': { const blob=new Blob([JSON.stringify(s(),null,1)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='tieng-anh-ky-thuat-tien-do.json'; a.click(); break; }
      case 'reset': if(confirm('Xóa toàn bộ tiến độ, XP và thẻ SRS?')){ localStorage.removeItem('tienganh_kt_v1'); E.go('#/hom-nay'); } break;
    }
  };
  document.addEventListener('change',ev=>{ if(ev.target&&ev.target.id==='voicesel'){ const st=ST.load(); st.settings.voice=ev.target.value; ST.save(st); } });
  document.addEventListener('keydown',ev=>{ if(ev.key==='Enter'&&ev.target&&ev.target.id==='tnin'){ ev.preventDefault(); const v=ev.target.value.trim(); if(v) tnAnswer(v); } });
})(window);
