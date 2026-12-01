/* Chuyển unit sách -> cấu trúc bài học mà giao diện dùng */
(function(w){
  const SEC={'Present':'Hiện tại','Past':'Quá khứ','Present perfect':'Hiện tại hoàn thành','Passive':'Bị động','Verb forms':'Dạng động từ','Future':'Tương lai','Modals, imperative etc.':'Động từ khuyết thiếu, mệnh lệnh','There and it':'There và it','Auxiliary verbs':'Trợ động từ','Questions':'Câu hỏi','Reported speech':'Câu tường thuật','-ing and to ...':'-ing và to ...','Go, get, do, make and have':'Go, get, do, make, have','Pronouns and possessives':'Đại từ và sở hữu','A and the':'A/an và the','Determiners and pronouns':'Từ hạn định và đại từ','Adjectives and adverbs':'Tính từ và trạng từ','Word order':'Trật tự từ','Conjunctions and clauses':'Liên từ và mệnh đề','Prepositions':'Giới từ','Phrasal verbs':'Cụm động từ'};
  w.EN_SECTIONS=SEC;
  w.EN_LESSONS=w.EN_UNITS.map(u=>({
    n:u.n, title_en:u.t, title_vi:u.vi, units:'Unit '+u.n, unitNos:[u.n], page:u.n*2, sec:u.sec, topic:(SEC[u.sec]||u.sec),
    dialogue:u.eg.map((x,i)=>({who:i%2?'B':'A',en:x.en,vi:x.vi})),
    vocab:u.voc, bonus:[], bonus_note:'',
    grammar:u.ex.map(e=>({title:e.h+'. '+e.t, unit:u.n, body:e.b, tb:e.tb, examples:[]})),
    examples:u.eg,
    pron:[u.p?{title:u.p.t,body:u.p.b,items:u.p.items}:{title:'Đọc to câu mẫu',body:'Nghe mẫu rồi đọc theo từng câu. Chú ý âm cuối (-s, -ed, -t) và nhấn đúng từ chính.',items:u.eg.slice(0,4).map(x=>x.en)}],
    gq:u.q, wr:u.w, pronCustom:!!u.p,
    read:u.eg.slice(0,3).map((x,i)=>{ const others=u.eg.filter(y=>y!==x).map(y=>y.vi).slice(0,3); return {q:'“'+x.en+'” nghĩa là gì?',o:[x.vi].concat(others.slice(0,2)),a:0}; })
  }));
})(window);
