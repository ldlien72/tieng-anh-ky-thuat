/* Lõi: tiện ích, sinh câu hỏi, bộ chạy bài (runner) */
(function(w){
  const E=w.EA={};
  const esc=w.ENSpeech.esc;
  E.esc=esc;
  E.L=n=>w.EN_LESSONS.find(l=>l.n===Number(n));
  E.lessons=()=>w.EN_LESSONS;
  E.shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
  E.sample=(a,n)=>E.shuffle(a).slice(0,n);
  E.go=h=>{ if(location.hash===h) w.dispatchEvent(new HashChangeEvent('hashchange')); else location.hash=h; };
  E.band=s=>s>=80?'green':s>=60?'yellow':'red';
  E.play=(t,rate)=>'<button type="button" class="play" data-act="say" data-t="'+esc(t)+'"'+(rate?' data-rate="'+rate+'"':'')+' aria-label="Nghe">▶</button>';
  E.allVocab=()=>{ const out=[]; w.EN_LESSONS.forEach(L=>{ L.vocab.forEach(v=>out.push(Object.assign({lesson:L.n,src:'textbook'},v))); L.bonus.forEach(v=>out.push(Object.assign({lesson:L.n,src:'bonus',bonus:true},v))); }); return out; };
  E.lessonVocab=(ns,withBonus)=>{ ns=[].concat(ns); const out=[]; ns.forEach(n=>{ const L=E.L(n); if(!L) return; L.vocab.forEach(v=>out.push(Object.assign({lesson:n,src:'textbook'},v))); if(withBonus) L.bonus.forEach(v=>out.push(Object.assign({lesson:n,src:'bonus',bonus:true},v))); }); return out; };
  E.sentences=ns=>{ ns=[].concat(ns); const out=[]; ns.forEach(n=>{ const L=E.L(n); if(!L) return; L.dialogue.forEach(d=>out.push({en:d.en,vi:d.vi,lesson:n})); L.grammar.forEach(g=>g.examples.forEach(x=>out.push({en:x.en,vi:x.vi,lesson:n}))); }); return out; };
  function distract(pool, correct, key, n){ const seen={}; seen[correct[key]]=1; const out=[]; E.shuffle(pool).forEach(v=>{ if(out.length<n && !seen[v[key]]){ seen[v[key]]=1; out.push(v[key]); } }); return out; }
  function mcFrom(correctText, others){ const o=E.shuffle([correctText].concat(others)); return {o, a:o.indexOf(correctText)}; }

  /* ---------- Sinh câu hỏi ---------- */
  const G=E.gen={};
  G.vocabMC=(ns,n)=>{ const pool=E.lessonVocab(ns,true), all=E.allVocab(); return E.sample(pool,n).map((v,i)=>{
      if(i%2===0){ const m=mcFrom(v.vi, distract(all.filter(x=>x.w!==v.w),v,'vi',3)); return {type:'mc',skill:'tuvung',q:v.w,qcls:'target',sub:v.ipa,say:v.w,o:m.o,a:m.a,words:[v.w],head:'Chọn nghĩa đúng'}; }
      const m=mcFrom(v.w, distract(all.filter(x=>x.w!==v.w),v,'w',3)); return {type:'mc',skill:'tuvung',q:v.vi,head:'Từ tiếng Anh nào có nghĩa:',o:m.o,a:m.a,words:[v.w],sayAfter:v.w}; }); };
  G.ipaMC=(ns,n)=>{ const pool=E.lessonVocab(ns,false), all=E.allVocab(); return E.sample(pool,n).map(v=>{ const m=mcFrom(v.w, distract(all.filter(x=>x.w!==v.w),v,'w',3)); return {type:'mc',skill:'phatam',head:'Phiên âm này là từ nào?',q:v.ipa,qcls:'tpy big',o:m.o,a:m.a,words:[v.w],sayAfter:v.w}; }); };
  G.listenMC=(ns,n)=>{ const pool=E.lessonVocab(ns,true), all=E.allVocab(); return E.sample(pool,n).map(v=>{ const m=mcFrom(v.vi, distract(all.filter(x=>x.w!==v.w),v,'vi',3)); return {type:'mc',skill:'nghe',head:'Nghe và chọn nghĩa',say:v.w,autoSay:true,hideQ:true,q:v.w,o:m.o,a:m.a,words:[v.w],reveal:v.w+' '+v.ipa}; }); };
  G.listenSentMC=(ns,n)=>{ const pool=E.sentences(ns); return E.sample(pool,n).map(s=>{ const m=mcFrom(s.vi, distract(pool.filter(x=>x.en!==s.en),s,'vi',2)); return {type:'mc',skill:'nghe',head:'Nghe câu và chọn nghĩa',say:s.en,autoSay:true,hideQ:true,q:s.en,o:m.o,a:m.a,reveal:s.en}; }); };
  G.grammar=(ns,n)=>{ const pool=[]; [].concat(ns).forEach(k=>{ const L=E.L(k); L.gq.forEach(g=>pool.push(Object.assign({lesson:k},g))); }); return E.sample(pool,n).map(g=>{ const m=mcFrom(g.o[g.a], g.o.filter((_,i)=>i!==g.a)); return {type:'mc',skill:'nguphap',head:'Chọn đáp án đúng · Bài '+g.lesson,q:g.q,o:m.o,a:m.a,sayAfter:g.q.replace('___',g.o[g.a]).replace(/^Choose.*:$/,g.o[g.a])}; }); };
  G.order=(ns,n)=>{ const pool=E.sentences(ns).filter(s=>{ const k=s.en.split(/\s+/).length; return k>=4&&k<=10; }); return E.sample(pool,n).map(s=>({type:'order',skill:'viet',vi:s.vi,answer:s.en})); };
  G.dictWord=(ns,n)=>{ const pool=E.lessonVocab(ns,true).filter(v=>/^[a-z' -]+$/i.test(v.w)); return E.sample(pool,n).map(v=>({type:'type',skill:'viet',head:'Nghe và gõ lại từ',say:v.w,autoSay:true,answer:v.w,hint:v.vi,words:[v.w],reveal:v.ipa})); };
  G.typeMeaning=(ns,n)=>{ const pool=E.lessonVocab(ns,true).filter(v=>/^[a-z' -]+$/i.test(v.w)); return E.sample(pool,n).map(v=>({type:'type',skill:'viet',head:'Gõ từ tiếng Anh có nghĩa',prompt:v.vi,answer:v.w,hint:v.ipa+' · '+v.w.length+' chữ cái, bắt đầu bằng "'+v.w[0]+'"',words:[v.w]})); };
  G.dictSent=(ns,n)=>{ const pool=E.sentences(ns).filter(s=>s.en.split(/\s+/).length<=9); return E.sample(pool,n).map(s=>({type:'type',skill:'nghe',head:'Nghe chép chính tả câu',say:s.en,autoSay:true,answer:s.en,sentence:true,hint:s.vi})); };
  G.speakWords=(ns,n)=>{ const pool=E.lessonVocab(ns,true); return E.sample(pool,n).map(v=>({type:'speak',skill:'phatam',text:v.w,ipa:v.ipa,vi:v.vi,forms:v.forms,words:[v.w]})); };
  G.learnWords=(ns,n,offset)=>{ const pool=E.lessonVocab(ns,false); const sl=pool.slice(offset||0,(offset||0)+n); return sl.map(v=>({type:'speak',skill:'tuvung',learn:true,text:v.w,ipa:v.ipa,vi:v.vi,typ:v.typ,forms:v.forms,words:[v.w]})); };
  G.speakSent=(ns,n)=>{ const pool=E.sentences(ns).filter(s=>s.en.split(/\s+/).length<=10); return E.sample(pool,n).map(s=>({type:'speak',skill:'phatam',text:s.en,vi:s.vi,sentence:true})); };
  G.pron=(ns)=>{ const out=[]; [].concat(ns).forEach(k=>{ const L=E.L(k); L.pron.forEach(p=>{ out.push({type:'info',html:'<h3>'+esc(p.title)+'</h3><p>'+esc(p.body)+'</p>'}); p.items.forEach(t=>{ const lx=w.ENSpeech.lookup(t); out.push({type:'speak',skill:'phatam',text:t,ipa:lx&&t.split(' ').length===1?lx.ipa:'',vi:lx&&t.split(' ').length===1?lx.vi:'',sentence:t.split(' ').length>1,focus:p.title}); }); }); }); return out; };
  G.read=(ns,n)=>{ const out=[]; [].concat(ns).forEach(k=>{ const L=E.L(k); const ctx='<details class="hint-box"><summary>Xem lại hội thoại Bài '+k+'</summary>'+L.dialogue.map(d=>'<p><strong>'+d.who+':</strong> '+esc(d.en)+'</p>').join('')+'</details>'; L.read.forEach(r=>{ const m=mcFrom(r.o[r.a], r.o.filter((_,i)=>i!==r.a)); out.push({type:'mc',skill:'doc',head:'Đọc hiểu · Bài '+k,q:r.q,ctx,o:m.o,a:m.a}); }); }); return E.sample(out,n); };
  G.pairs=n=>E.sample(w.EN_PAIRS,n).map(p=>{ const pick=Math.random()<0.5?p.a:p.b; const m=mcFrom(pick.w,[pick===p.a?p.b.w:p.a.w]); return {type:'mc',skill:'nghe',head:'Nghe phân biệt: '+p.focus,say:pick.w,autoSay:true,hideQ:true,q:pick.w,o:m.o,a:m.a,reveal:pick.w+' '+pick.ipa+' — '+pick.vi}; });

  /* Bộ đề */
  E.quizFor=id=>{
    let m=/^luyen-(\d+)$/.exec(id);
    if(m){ const n=Number(m[1]); return {title:'Luyện tập Bài '+n,items:[].concat(G.vocabMC(n,4),G.ipaMC(n,2),G.listenMC(n,2),G.grammar(n,5),G.order(n,2),G.dictWord(n,1),G.read(n,2))}; }
    const W={'tuan-1':[1,2,3],'tuan-2':[4,5,6,7],'tuan-3':[8,9,10,11],'tuan-4':[12,13,14,15]};
    if(W[id]){ const ns=W[id]; return {title:'Kiểm tra '+id.replace('tuan-','tuần ')+' · Bài '+ns[0]+'–'+ns[ns.length-1],test:true,items:E.shuffle([].concat(G.vocabMC(ns,5),G.listenMC(ns,3),G.listenSentMC(ns,2),G.grammar(ns,6),G.order(ns,2),G.dictWord(ns,1),G.read(ns,1)))}; }
    if(id==='cuoi'){ const ns=w.EN_LESSONS.map(l=>l.n); return {title:'Thi cuối khóa · 15 bài',test:true,items:E.shuffle([].concat(G.vocabMC(ns,8),G.ipaMC(ns,2),G.listenMC(ns,4),G.listenSentMC(ns,3),G.grammar(ns,10),G.order(ns,3),G.dictWord(ns,2),G.read(ns,3)))}; }
    return null;
  };

  /* ---------- Runner ---------- */
  E.RUN=null;
  E.startRun=cfg=>{ E.RUN=Object.assign({i:0,results:[],state:{},back:'#/hom-nay'},cfg); E.go('#/run'); };
  E.cur=()=>E.RUN&&E.RUN.items[E.RUN.i];
  E.finishItem=(score, extra)=>{
    const R=E.RUN, it=E.cur(); if(!R||!it||R.state.done) return;
    R.state.done=true; R.state.score=score;
    R.results.push(Object.assign({score, skill:it.skill, words:it.words},extra||{}));
  };
  E.nextItem=()=>{
    const R=E.RUN; if(!R) return;
    try{ w.ENSpeech.stopSpeak(); }catch(e){}
    if(R.items[R.i] && !R.state.done && R.items[R.i].type==='info') R.state.done=true;
    R.i++; R.state={};
    if(R.i>=R.items.length && R.more){ const add=R.more(); if(add&&add.length) R.items=R.items.concat(add); }
    E.render();
  };
  E.endRun=()=>{
    const R=E.RUN; const graded=R.results.filter(r=>typeof r.score==='number');
    const score=graded.length?Math.round(graded.reduce((a,b)=>a+b.score,0)/graded.length):100;
    const bySkill={};
    graded.forEach(r=>{ (bySkill[r.skill]=bySkill[r.skill]||[]).push(r); });
    Object.keys(bySkill).forEach(k=>{ const a=bySkill[k]; const sc=Math.round(a.reduce((p,c)=>p+c.score,0)/a.length); const ws=[]; a.forEach(r=>(r.words||[]).forEach(x=>ws.push({w:x,score:r.score}))); w.ENStore.recordAttempt({skill:k,score:sc,kind:R.kind||'run',words:ws}); });
    const xp=Math.round(graded.length*(score/100)*2)+5; w.ENStore.addXP(xp);
    if(R.unitKey) w.ENStore.markUnit(R.unitKey,score,xp);
    if(R.dayN) w.ENStore.recordDayPractice(R.dayN,score,graded.length);
    R.final={score,xp,n:graded.length};
    if(R.onDone) R.onDone(R.final);
    return R.final;
  };
})(window);
