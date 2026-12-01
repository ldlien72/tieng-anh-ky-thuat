// Build js/lessons.js from src/u/*.js (unit content following Essential Grammar in Use 3rd ed.)
const fs=require('fs'), path=require('path'), cp=require('child_process');
const dir=path.join(__dirname,'u'); const units=[];
global.U=(n,t,vi,sec,o)=>units.push(Object.assign({n,t,vi,sec},o));
fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort().forEach(f=>{ eval(fs.readFileSync(path.join(dir,f),'utf8')); });
units.sort((a,b)=>a.n-b.n);
const sp=(s,sep)=>(s||'').split(sep).map(x=>x.trim()).filter(Boolean);
// vocab: "word|typ|vi" or "word=ipa|typ|vi"
const words=new Set();
units.forEach(u=>{ u.voc=sp(u.voc,';').map(x=>{ const [a,typ,vi]=x.split('|').map(s=>s.trim()); let [w,ipa]=a.split('='); if(!ipa) words.add(w); return {w,ipa:ipa||null,typ,vi}; }); });
fs.writeFileSync('/tmp/words.json',JSON.stringify([...words]));
const ipaMap=JSON.parse(cp.execFileSync('python3',[path.join(__dirname,'ipa.py'),'/tmp/words.json']).toString());
const bad=[];
units.forEach(u=>{
  u.voc.forEach(v=>{ if(!v.ipa){ v.ipa=ipaMap[v.w]; if(!v.ipa||v.ipa.includes('*')) bad.push(u.n+':'+v.w+' '+v.ipa); } v.ipa='/'+v.ipa.replace(/\*/g,'')+'/'; });
  u.eg=sp(u.eg,'|').map(x=>{ const [en,vi]=x.split('='); return {en:en.trim(),vi:(vi||'').trim()}; });
  u.q=sp(u.q,'|').map(x=>{ const i=x.lastIndexOf('='); const q=x.slice(0,i).trim(); const o=x.slice(i+1).split('~').map(s=>s.trim()); return {q,o,a:0}; });
  u.w=sp(u.w,'|').map(x=>{ const [p,a]=x.split('=>'); return {p:p.trim(),a:(a||'').trim()}; });
  u.ex=(u.ex||[]).map(e=>({h:e[0],t:e[1],b:e[2],tb:e[3]||null}));
  if(u.p){ const [t,b,it]=u.p.split('|'); u.p={t,b,items:sp(it,';')}; }
  ['eg','q','w'].forEach(k=>{ if(!u[k].length) bad.push(u.n+': empty '+k); });
  u.q.forEach(q=>{ if(!q.q.includes('___')&&!/\?$/.test(q.q)) bad.push(u.n+': q no gap '+q.q); if(q.o.length<2) bad.push(u.n+': q opts '+q.q); });
  u.w.forEach(x=>{ if(!x.a) bad.push(u.n+': w no answer '+x.p); });
});
const ns=units.map(u=>u.n); const miss=[]; for(let i=1;i<=115;i++) if(!ns.includes(i)) miss.push(i);
fs.writeFileSync(path.join(__dirname,'..','js','lessons.js'),'/* Nội dung 115 unit theo Essential Grammar in Use (R. Murphy, bản 3) — diễn giải lại bằng tiếng Việt. Sinh bởi src/build.js */\nwindow.EN_UNITS='+JSON.stringify(units)+';\n'+fs.readFileSync(path.join(__dirname,'adapter.js'),'utf8'));
console.log('units',units.length,'missing',miss.join(',')||'none'); if(bad.length) console.log('WARN\n'+bad.join('\n'));
