const fs=require('fs');
const vm=require('vm');
const crypto=require('crypto');
const path=require('path');
const root=path.resolve(__dirname,'..');
const ctx={window:{},console}; vm.createContext(ctx); ctx.window=ctx;
vm.runInContext(fs.readFileSync(path.join(root,'js/lessons.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(root,'js/data.js'),'utf8'),ctx);
const w=ctx.window;

function canon(s){
  s=String(s==null?'':s).replace(/\s*\/[^/\n]{1,40}\/\s*/g,' ');
  s=s.replace(/[’‘`]/g,"'").replace(/[“”]/g,'"').replace(/…/g,'...');
  s=s.replace(/\s+/g,' ').trim();
  return s;
}
function hashOf(s){ return crypto.createHash('sha1').update(canon(s),'utf8').digest('hex').slice(0,16); }
function isEn(s){
  s=canon(s);
  if(s.length<1 || s.length>420) return false;
  if(/^\.\.\./.test(s) || /^[-–]/.test(s)) return false;
  const letters=(s.match(/[A-Za-z]/g)||[]).length;
  if(letters<1) return false;
  // chữ Việt đặc thù (không tính é của café)
  if(/[ăâêôơưđĂÂÊÔƠƯĐ]/.test(s)) return false;
  if(/[ạảãắằẳẵặấầẩẫậèẻẽẹếềểễệìỉĩịòỏõọốồổỗộớờởỡợùủũụứừửữựỳỷỹỵ]/i.test(s)) return false;
  return true;
}

const seen=new Map(); // hash -> {t, sources}
function add(text, src){
  if(!isEn(text)) return;
  const t=canon(text);
  if(!t) return;
  const h=hashOf(t);
  if(!seen.has(h)) seen.set(h,{t,sources:[src]});
  else {
    const it=seen.get(h);
    if(it.sources.length<6 && !it.sources.includes(src)) it.sources.push(src);
    // keep shorter canonical if equal meaning? already canon
  }
}

const L=w.EN_LESSONS||[];
L.forEach(u=>{
  (u.vocab||[]).concat(u.bonus||[]).forEach(v=>{
    add(v.w, 'voc:'+u.n);
    if(v.forms) v.forms.split(/[/;,]+/).forEach(x=>add(x,'form:'+u.n));
  });
  (u.examples||[]).forEach(x=>add(x.en,'eg:'+u.n));
  (u.dialogue||[]).forEach(d=>add(d.en,'dlg:'+u.n));
  (u.pron||[]).forEach(p=>(p.items||[]).forEach(t=>add(t,'pron:'+u.n)));
  (u.w||[]).forEach(x=>add(x.a,'write:'+u.n));
  // joined examples ("Nghe tất cả")
  const all=(u.examples||[]).map(x=>x.en).filter(Boolean).join(' ');
  if(all) add(all,'all:'+u.n);
});
// raw units written answers if not on lessons
(w.EN_UNITS||[]).forEach(u=> (u.w||[]).forEach(x=>add(x.a,'writeu:'+u.n)));

(w.EN_CLASSROOM||[]).forEach(c=>add(c.en,'classroom'));
(w.EN_PAIRS||[]).forEach(p=>{ add(p.a.w,'pair'); add(p.b.w,'pair'); });
(w.EN_STRESS||[]).forEach(g=>(g.items||[]).forEach(x=>add(x.w,'stress')));
((w.EN_TECH&&w.EN_TECH.words)||[]).forEach(v=>add(v.w,'tech'));

function walkScen(nodes){
  if(!nodes) return;
  Object.keys(nodes).forEach(k=>{
    const n=nodes[k];
    if(n.npc&&n.npc.en) add(n.npc.en,'scen');
    (n.opts||[]).forEach(o=>{ if(o.en) add(o.en,'scen'); });
  });
}
(w.EN_SCEN||[]).forEach(s=>walkScen(s.nodes));

(w.EN_APPX||[]).forEach(a=>{
  if(a.verbs) a.verbs.split('|').forEach(row=>row.split(/\s+/).forEach(wrd=>add(wrd,'irr')));
  (a.tb||[]).forEach((row,i)=>{
    if(i===0) return;
    row.forEach(cell=>{
      // English example-like cells
      if(/^[A-Za-z][A-Za-z0-9' ,.:;!?\-]{6,}$/.test(canon(cell))) add(cell,'appx');
    });
  });
});

['Hello, how are you?','This is the new speed.','Hello, I am your new voice.','near'].forEach(t=>add(t,'ui'));

const items=[...seen.entries()].map(([h,v])=>({h,...v})).sort((a,b)=>a.t.localeCompare(b.t));
const out={n:items.length, items};
const dest=path.join(root,'tools/tts-texts.json');
fs.writeFileSync(dest, JSON.stringify(out,null,0));
const lens=items.map(x=>x.t.length);
const avg=lens.reduce((a,b)=>a+b,0)/lens.length;
const srcCount={};
items.forEach(it=>it.sources.forEach(s=>{ const k=s.split(':')[0]; srcCount[k]=(srcCount[k]||0)+1; }));
console.log(JSON.stringify({unique:items.length, avgLen:+avg.toFixed(1), max:Math.max(...lens), min:Math.min(...lens), srcCount, samples:items.slice(0,5).map(x=>x.t)},null,2));
