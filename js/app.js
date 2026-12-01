/* Router, hiển thị bộ chạy bài, xử lý sự kiện */
(function(w){
  const E=w.EA, esc=E.esc, SP=w.ENSpeech, ST=w.ENStore;
  const V=E.views=E.views||{};
  const app=()=>document.getElementById('app');

  /* ---------- Thẻ nói (speak card) ---------- */
  E.speakCard=function(it, opts){
    opts=opts||{};
    const big=it.sentence?'target sent':'target';
    return '<div class="card speak-card" data-mic="ready" data-text="'+esc(it.text)+'"'+(opts.id?' id="'+opts.id+'"':'')+'>'+
      (it.focus?'<p class="muted" style="margin:0">'+esc(it.focus)+'</p>':'')+
      '<div class="speak-stage"><div class="'+big+'">'+esc(it.text)+'</div>'+
      (it.ipa?'<div class="tpy">'+esc(it.ipa)+'</div>':'')+
      (it.forms?'<div class="muted">'+esc(it.forms)+'</div>':'')+
      (it.vi?'<div class="mean">'+esc(it.vi)+(it.typ?' <span class="tag">'+esc(it.typ)+'</span>':'')+'</div>':'')+
      '<p style="margin:10px 0 0">'+E.play(it.text)+' '+E.play(it.text,0.6).replace('▶','🐢')+'</p></div>'+
      '<div class="mic-wrap"><div class="mic-rings"><i></i><i></i></div><button type="button" class="mic-btn" data-act="mic" aria-label="Nhấn để nói">🎤</button>'+
      '<canvas class="mic-meter" width="300" height="36"></canvas><div class="mic-hint">Nhấn micro một lần rồi đọc to</div><div class="mic-live muted"></div>'+
      '<button type="button" class="btn sm ghost mic-stop" data-act="mic-stop" hidden>Kết thúc</button></div>'+
      '<div class="speak-res"></div>'+
      '<details class="hint-box self"><summary>Không dùng được micro? Tự chấm</summary><p class="muted">Nghe mẫu, đọc theo rồi tự đánh giá.</p><div class="flex"><button type="button" class="btn sm teal" data-act="self" data-s="90">Giống mẫu · 90</button> <button type="button" class="btn sm ghost" data-act="self" data-s="65">Tạm · 65</button> <button type="button" class="btn sm ghost" data-act="self" data-s="40">Chưa được · 40</button></div></details>'+
      '</div>';
  };
  function expectedDir(t){ t=t.trim(); if(!/\?$/.test(t)) return 'down'; return /^(what|where|who|whose|which|why|how|when)\b/i.test(t)?'down':'up'; }
  E.speakResultHTML=function(text, res, sentence){
    if(!(res.alts&&res.alts.length)){
      const msg=res.errMsg||(w.ENMicMsg&&w.ENMicMsg[res.error||'no-speech'])||'Chưa nghe được. Thử lại.';
      return '<div class="notice mic-err" data-err="'+esc(res.error||'')+'">⚠️ '+esc(msg)+'</div>'+
        (res.audioUrl?'<p><audio controls src="'+res.audioUrl+'" style="width:100%"></audio><br><small class="muted">Giọng bạn vừa ghi · so với mẫu '+E.play(text)+' · rồi tự chấm ở mục “Tự chấm” bên dưới</small></p>':'')+
        '<p class="muted mini"><a href="#/kiem-tra-mic">Kiểm tra micro &amp; nhận dạng giọng</a></p>';
    }
    const sc=SP.scoreSpeech(text,res.alts);
    const b=E.band(sc.score);
    let h='<div class="score-block center"><div class="ring '+b+'">'+sc.score+'<small>điểm</small></div>'+
      '<div class="syl-row">'+sc.items.map(x=>'<span class="syl '+x.band+'">'+esc(x.w)+'<small>'+(x.rec&&x.band!=='green'?esc(x.rec):x.band==='green'?'✓':'—')+'</small></span>').join('')+'</div>'+
      '<p class="rec-line">Máy nghe được: “'+esc(sc.heard||'…')+'”</p></div>';
    const tips=sc.items.filter(x=>x.tip).map(x=>'<li><strong>'+esc(x.w)+'</strong>: '+esc(x.tip)+'</li>');
    if(tips.length) h+='<ul class="tips">'+tips.slice(0,4).join('')+'</ul>'; else h+='<p class="ok-msg">Rất tốt! Phát âm rõ từng từ.</p>';
    if(sentence){
      const into=w.ENVoice.intonation(res.frames);
      if(into){ const exp=expectedDir(text); const ok=(exp===into.dir)||(exp==='down'&&into.dir==='flat');
        h+='<div class="voice-panel"><h3>Ngữ điệu (phân tích trên máy)</h3>'+w.ENVoice.contourSVG(into,300,70)+
        '<p class="muted">Cuối câu giọng bạn '+(into.dir==='up'?'đi lên ↗':into.dir==='down'?'đi xuống ↘':'gần như ngang →')+'. Câu này nên '+(exp==='up'?'lên giọng ↗ (câu hỏi Yes/No)':'xuống giọng ↘')+'. '+(ok?'<strong class="green">Đúng ngữ điệu.</strong>':'<strong class="yellow">Thử lại ngữ điệu.</strong>')+(into.range<3?' Giọng hơi đều — hãy nhấn mạnh từ chính.':'')+'</p></div>'; }
    }
    if(res.audioUrl) h+='<p class="center"><audio controls src="'+res.audioUrl+'" style="width:100%"></audio><br><small class="muted">Nghe lại giọng bạn · so với mẫu '+E.play(text)+'</small></p>';
    return {html:h, score:sc.score, items:sc.items};
  };
  function bindMic(card, onScore){
    const text=card.getAttribute('data-text');
    w.ENVoice.start(card,{onResult:res=>{
      const out=E.speakResultHTML(text,res,/\s/.test(text.trim()));
      const box=card.querySelector('.speak-res');
      if(typeof out==='string'){ box.innerHTML=out; const sb=card.querySelector('details.self'); if(sb) sb.open=true; return; }
      box.innerHTML=out.html;
      if(onScore) onScore(out.score,out.items);
    }});
  }
  E.bindMic=bindMic;

  /* ---------- Hiển thị bộ chạy bài ---------- */
  V.run=function(){
    const R=E.RUN; if(!R) return '<p>Chưa có bài. <a href="#/hom-nay">Về Hôm nay</a></p>';
    const crumbs='<p class="crumbs"><a href="'+R.back+'">← Quay lại</a></p>';
    if(R.i>=R.items.length){
      const f=R.final||E.endRun();
      const wrong=R.results.filter(r=>typeof r.score==='number'&&r.score<80&&r.label);
      return crumbs+'<div class="hero center"><h1>'+esc(R.title)+'</h1><div class="ring '+E.band(f.score)+'">'+f.score+'<small>%</small></div>'+
        '<p>'+f.n+' câu · +'+f.xp+' XP</p>'+
        (R.regen?'<p><button type="button" class="btn block" data-act="run-again">Làm lại (câu mới)</button></p>':'')+
        '<p><a class="btn ghost block" href="'+R.back+'">Xong</a></p></div>'+
        (wrong.length?'<div class="card"><h3>Cần xem lại</h3>'+wrong.map(r=>'<p>'+r.label+'</p>').join('')+'</div>':'');
    }
    const it=R.items[R.i], st=R.state;
    const prog='<div class="progress"><span style="width:'+Math.round(R.i/R.items.length*100)+'%"></span></div><p class="muted">'+(R.i+1)+' / '+R.items.length+(R.endless?' · liên tục':'')+'</p>';
    let body='';
    const next='<p style="margin-top:12px"><button type="button" class="btn block" data-act="next"'+(st.done||it.type==='info'||it.type==='speak'?'':' disabled')+'>'+(R.i+1>=R.items.length&&!R.more?'Xem kết quả':'Tiếp')+'</button></p>';
    if(it.type==='info') body='<div class="card">'+it.html+'</div>'+next;
    else if(it.type==='speak') body=E.speakCard(it)+(st.best!=null?'<p class="muted center">Điểm cao nhất lần này: <strong>'+st.best+'</strong></p>':'')+next+'<p class="center"><button type="button" class="btn sm ghost" data-act="skip">Bỏ qua</button></p>';
    else if(it.type==='mc'){
      const shown=!it.hideQ||st.done;
      body='<div class="card">'+(it.head?'<p class="muted" style="margin-top:0">'+esc(it.head)+'</p>':'')+(it.ctx||'')+
        (it.say?'<p class="center">'+E.play(it.say)+' '+E.play(it.say,0.6).replace('▶','🐢')+'</p>':'')+
        (shown?'<div class="'+(it.qcls||'qtext')+'" style="'+(it.qcls?'text-align:center':'font-size:1.15rem;font-weight:700')+'">'+esc(it.q)+'</div>':'<p class="muted center">(Nghe rồi chọn)</p>')+
        (it.sub&&shown?'<div class="tpy center">'+esc(it.sub)+'</div>':'')+
        '<div style="margin-top:12px">'+it.o.map((o,i)=>{ let c='qopt'; if(st.done){ if(i===it.a) c+=' good'; else if(i===st.pick) c+=' bad'; } return '<button type="button" class="'+c+'" data-act="opt" data-i="'+i+'"'+(st.done?' disabled':'')+'>'+esc(o)+'</button>'; }).join('')+'</div>'+
        (st.done&&it.reveal?'<p class="muted">'+esc(it.reveal)+'</p>':'')+
        (st.done&&it.sayAfter?'<p>'+E.play(it.sayAfter)+' <span class="muted">'+esc(it.sayAfter)+'</span></p>':'')+'</div>'+next;
    }
    else if(it.type==='type'){
      body='<div class="card">'+'<p class="muted" style="margin-top:0">'+esc(it.head||'Gõ đáp án')+'</p>'+
        (it.prompt?'<div style="font-size:1.25rem;font-weight:700;text-align:center">'+esc(it.prompt)+'</div>':'')+
        (it.say?'<p class="center">'+E.play(it.say)+' '+E.play(it.say,0.6).replace('▶','🐢')+'</p>':'')+
        '<input type="text" class="fill-in" id="typ" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ tiếng Anh…"'+(st.done?' disabled value="'+esc(st.val||'')+'"':'')+'>'+
        (st.done?st.fb:'<p class="flex" style="margin-top:8px"><button type="button" class="btn sm" data-act="check-type">Kiểm tra</button> <button type="button" class="btn sm ghost" data-act="hint">Gợi ý</button></p><p class="muted" id="hint" hidden>'+esc(it.hint||'')+'</p>')+'</div>'+next;
    }
    else if(it.type==='order'){
      if(!st.pool){ const toks=it.answer.split(/\s+/); let sh=E.shuffle(toks.map((t,i)=>({t,i}))); if(sh.every((x,i)=>x.i===i)&&sh.length>1) sh=sh.reverse(); st.pool=sh; st.picked=[]; }
      body='<div class="card"><p class="muted" style="margin-top:0">Xếp từ thành câu đúng</p><p style="font-weight:700">'+esc(it.vi)+'</p>'+
        '<div class="slot">'+st.picked.map((x,k)=>'<button type="button" class="chipbtn on" data-act="unpick" data-k="'+k+'"'+(st.done?' disabled':'')+'>'+esc(x.t)+'</button>').join('')+'</div>'+
        '<div class="chips">'+st.pool.map((x,k)=>x.used?'':'<button type="button" class="chipbtn" data-act="pick" data-k="'+k+'"'+(st.done?' disabled':'')+'>'+esc(x.t)+'</button>').join('')+'</div>'+
        (st.done?st.fb:'<p><button type="button" class="btn sm" data-act="check-order"'+(st.picked.length===st.pool.length?'':' disabled')+'>Kiểm tra</button></p>')+'</div>'+next;
    }
    return crumbs+'<div class="hero"><h1>'+esc(R.title)+'</h1>'+prog+'</div>'+body;
  };
  function afterRunRender(){
    const it=E.cur(); if(!it||E.RUN.state.done) return;
    if(it.autoSay&&it.say&&!E.RUN.state.said){ E.RUN.state.said=true; setTimeout(()=>SP.speak(it.say),350); }
    const t=document.getElementById('typ'); if(t){ t.focus(); t.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); checkType(); } }); }
  }
  /* chuẩn hóa để chấm bài viết: I'm = I am, don't = do not … */
  E.expand=function(t,alt){ let s=SP.norm(t); if(alt) s=s.replace(/\b(he|she|it|that|there|what|where|who)'s\b/g,'$1 has').replace(/'d\b/g,' had');
    s=s.replace(/\bcan't\b/g,'can not').replace(/\bcannot\b/g,'can not').replace(/\bwon't\b/g,'will not').replace(/\bshan't\b/g,'shall not').replace(/n't\b/g,' not')
     .replace(/'m\b/g,' am').replace(/'re\b/g,' are').replace(/'ve\b/g,' have').replace(/'ll\b/g,' will').replace(/'d\b/g,' would')
     .replace(/\b(he|she|it|that|there|what|where|who|how|here)'s\b/g,'$1 is').replace(/\blet's\b/g,'let us');
    return s.replace(/\s+/g,' ').trim(); };
  function checkType(){
    const it=E.cur(), st=E.RUN.state; const inp=document.getElementById('typ'); if(!inp||st.done) return;
    const val=inp.value.trim(); st.val=val; let score;
    const X=E.expand;
    if(it.sentence&&(X(it.answer)===X(val)||X(it.answer,1)===X(val,1))){ score=100; st.fb='<p class="ok-msg">Chính xác! '+esc(it.answer)+'</p>'; }
    else if(it.sentence){ score=Math.round(SP.textSim(X(it.answer),X(val))*100); const al=SP.align(it.answer,val);
      st.fb='<div class="syl-row" style="justify-content:flex-start">'+al.map(x=>{ const s=x.r?SP.sim(x.t,x.r):0; const b=s>=0.99?'green':s>=0.6?'yellow':'red'; return '<span class="syl '+b+'">'+esc(x.t)+'<small>'+(b==='green'?'✓':esc(x.r||'—'))+'</small></span>'; }).join('')+'</div><p><strong>'+score+'%</strong> · Đáp án: '+esc(it.answer)+'</p>'; }
    else { const a=X(it.answer), v=X(val); const s=SP.sim(a,v); score=(a===v||X(it.answer,1)===X(val,1))?100:s>=0.8?60:0;
      st.fb=score===100?'<p class="ok-msg">Chính xác! '+esc(it.answer)+' '+esc(it.reveal||'')+'</p>':'<p class="'+(score?'yellow':'red')+'"><strong>'+(score?'Gần đúng':'Chưa đúng')+'.</strong> Đáp án: <strong>'+esc(it.answer)+'</strong> '+esc(it.reveal||'')+'</p>'; }
    E.finishItem(score,{label:esc(it.answer)+(val?' (bạn gõ: '+esc(val)+')':'')}); E.render(); if(score===100&&it.answer.split(' ').length<4) SP.speak(it.answer);
  }

  /* ---------- Router ---------- */
  const routes=[];
  E.route=(re,fn,tab)=>routes.push({re,fn,tab});
  E.render=function(){
    const raw=(location.hash||'#/hom-nay').replace(/^#/,'');
    let html='<p>Không tìm thấy trang. <a href="#/hom-nay">Về Hôm nay</a></p>', tab='', after=null;
    if(w.ENVoice.isActive()) w.ENVoice.stop('nav');
    for(const r of routes){ const m=r.re.exec(raw); if(m){ const out=r.fn.apply(null,m.slice(1)); if(out&&typeof out==='object'){ html=out.html; after=out.after; } else html=out; tab=r.tab||''; break; } }
    app().innerHTML=html;
    document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.getAttribute('data-tab')===tab));
    const s=ST.load(); const pill=document.getElementById('chrome-stats'); if(pill) pill.textContent='🔥 '+(s.streak.count||0)+' · Lv.'+ST.levelOf(s.xp);
    if(raw==='/run') afterRunRender();
    if(after) try{ after(); }catch(e){ console.error(e); }
  };
  E.route(/^\/run$/,()=>V.run(),'');

  /* ---------- Sự kiện ---------- */
  document.addEventListener('click',ev=>{
    const el=ev.target.closest('[data-act]'); if(!el) return;
    const act=el.getAttribute('data-act');
    if(act==='say'){ ev.preventDefault(); SP.speak(el.getAttribute('data-t'), el.getAttribute('data-rate')?Number(el.getAttribute('data-rate')):undefined); return; }
    if(act==='mic'){ const card=el.closest('.speak-card'); const inRun=location.hash==='#/run'&&E.RUN&&E.cur()&&E.cur().type==='speak';
      bindMic(card,(score,items)=>{ if(inRun){ const st=E.RUN.state; st.best=Math.max(st.best||0,score); st.items=items; } if(E.onCardScore) E.onCardScore(card,score,items); }); return; }
    if(act==='mic-stop'){ w.ENVoice.stop('tap'); return; }
    if(act==='self'){ const s=Number(el.getAttribute('data-s')); const card=el.closest('.speak-card');
      if(location.hash==='#/run'&&E.RUN&&E.cur()&&E.cur().type==='speak'){ E.RUN.state.best=Math.max(E.RUN.state.best||0,s); }
      if(E.onCardScore) E.onCardScore(card,s,null);
      const box=card.querySelector('.speak-res'); if(box) box.innerHTML='<p class="center">Tự chấm: <strong>'+s+'</strong></p>'; return; }
    if(act==='next'){ const it=E.cur(); if(it&&it.type==='speak'&&!E.RUN.state.done){ const b=E.RUN.state.best; E.finishItem(b!=null?b:(it.learn?100:null),{label:esc(it.text)}); } E.nextItem(); window.scrollTo(0,0); return; }
    if(act==='skip'){ E.RUN.state.done=true; E.RUN.results.push({score:null}); E.nextItem(); return; }
    if(act==='opt'){ const it=E.cur(), st=E.RUN.state; if(st.done) return; const i=Number(el.getAttribute('data-i')); st.pick=i; const ok=i===it.a; E.finishItem(ok?100:0,{label:esc(it.q)+' → <strong>'+esc(it.o[it.a])+'</strong>'}); E.render(); if(it.sayAfter&&ok) SP.speak(it.sayAfter); return; }
    if(act==='check-type'){ checkType(); return; }
    if(act==='hint'){ const h=document.getElementById('hint'); if(h) h.hidden=false; return; }
    if(act==='pick'||act==='unpick'){ const st=E.RUN.state, k=Number(el.getAttribute('data-k'));
      if(act==='pick'){ st.pool[k].used=true; st.picked.push(Object.assign({k},st.pool[k])); } else { const x=st.picked.splice(k,1)[0]; st.pool[x.k].used=false; }
      E.render(); return; }
    if(act==='check-order'){ const it=E.cur(), st=E.RUN.state; const got=st.picked.map(x=>x.t).join(' '); const ok=SP.norm(got)===SP.norm(it.answer);
      st.fb=ok?'<p class="ok-msg">Chính xác!</p>':'<p class="red"><strong>Chưa đúng.</strong> Đáp án: '+esc(it.answer)+'</p>';
      E.finishItem(ok?100:0,{label:esc(it.answer)}); E.render(); SP.speak(it.answer); return; }
    if(act==='run-again'){ const R=E.RUN; const cfg=Object.assign({},R,{items:R.regen(),i:0,results:[],state:{},final:null}); E.RUN=cfg; E.render(); return; }
    if(E.onAct) E.onAct(act,el,ev);
  });
  /* Giao diện sáng/tối */
  function applyTheme(){ const t=ST.load().settings.theme; if(t==='dark'||t==='light') document.documentElement.setAttribute('data-theme',t); else document.documentElement.removeAttribute('data-theme'); const b=document.getElementById('theme-btn'); if(b){ const dark=t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches); b.textContent=dark?'☀️':'🌙'; } }
  E.applyTheme=applyTheme;
  E.toggleTheme=()=>{ const s=ST.load(); const dark=s.settings.theme==='dark'||(!s.settings.theme&&matchMedia('(prefers-color-scheme: dark)').matches); s.settings.theme=dark?'light':'dark'; ST.save(s); applyTheme(); };
  w.addEventListener('hashchange',E.render);
  w.addEventListener('DOMContentLoaded',()=>{ applyTheme(); const tb=document.getElementById('theme-btn'); if(tb) tb.addEventListener('click',E.toggleTheme); ST.srsResetNewCounterIfNeeded(); E.render();
    if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost')){ navigator.serviceWorker.register('./sw.js').catch(()=>{}); } });
})(window);
