"use strict";
// Question quality audit. Usage: node validation/quality-audit.cjs [teacher-bank-export.json]
// Without a file it audits the public practice banks. Difficulty, Bloom and format
// results are screening aids for a teacher, not verification.
const fs=require('fs'), path=require('path');
const {review}=require('./curriculum-rules.cjs');
const root=path.join(__dirname,'..');
const legacyLevel=l=>({Knowing:'Remember',Organizing:'Understand',Applying:'Apply',Analyzing:'Analyse',Evaluating:'Evaluate'})[l]||l;
const LEVELS=['Remember','Understand','Apply','Analyse','Evaluate','Create'];
const TARGET={'multiple choice':35,'short numerical':20,'interactive visual':15,'drag-and-drop / matching':10,'reasoning':10,'extended / investigative':10};
const CUES=[
 ['Create',/\b(create|design|invent|make up|plan an?)\b/i],
 ['Evaluate',/\b(do you agree|is .* (correct|right)|who is (correct|right)|justify|which (method|claim|explanation)|check the)\b/i],
 ['Analyse',/\b(what is the (mistake|error|effect)|why|pattern|which does not belong|missing|what rule|if .* continues|best estimate|which could|explain how)\b/i],
 ['Apply',/\b(solve|calculate|evaluate|estimate|find the (sum|product|difference|quotient)|how many more|how much change|altogether|left|total)\b|\d\s*[+−×÷]\s*\d/i],
 ['Understand',/\b(which (number|shape|picture|label) (matches|shows)|compare|classify|sort|in order|same as|express .* as|match|describe|means|represents)\b/i],
 ['Remember',/\b(name|what is this|which (number|shape|coin) is|illustrates|word form|standard form)\b/i]];
const stem=q=>String(q.stem??q.question??q.prompt??'');
const picture=q=>String(q.picture??q.model??'');
const norm=s=>s.toLowerCase().replace(/\s+/g,' ').trim();
const template=s=>norm(s).replace(/\d+([ .]\d+)*/g,'#');
const tokens=s=>new Set(norm(s).match(/[\p{L}\p{N}¢$+−×÷=]+/gu)??[]);
const jaccard=(a,b)=>{let n=0;for(const x of a)if(b.has(x))n++;return n/(a.size+b.size-n||1);};
const correct=q=>Array.isArray(q.options)&&Number.isInteger(q.answer)?String(q.options[q.answer]):String(q.answer??'');

function format(q){
 if(q.format)return q.format;
 if(q.options?.length)return 'multiple choice';
 if(/^\s*(EC)?\$?\s*\d[\d .\/]*\s*(¢|cm|m|g|kg|mL|L|°)?\.?\s*$/.test(String(q.answer??'')))return 'short numerical';
 if(/\b(explain|justify|why|how do you know)\b/i.test(stem(q)))return 'reasoning';
 return 'other written';
}
function cue(q){return CUES.find(([,re])=>re.test(stem(q)))?.[0]??'';}
function demand(q){
 const text=stem(q)+' '+picture(q);
 const biggest=Math.max(0,...(text.replace(/(\d) (?=\d{3}\b)/g,'$1').match(/\d+/g)??[]).map(Number));
 return Math.log10(biggest+1)+(text.match(/[+−×÷]/g)?.length??0)+text.split(/\s+/).length/15+Math.max(0,LEVELS.indexOf(legacyLevel(q.bloom??q.bloomLevel)));
}
// Misconception distractors for plain "a op b = ?" items only.
function distractors(q){
 const m=stem(q).replace(/(\d) (?=\d{3}\b)/g,'$1').match(/(?<![\d.\/])(\d+)\s*([+−×÷-])\s*(\d+)\s*=\s*\?/);
 if(!m)return '';
 const a=+m[1],b=+m[3],op=m[2],out=[];
 const add=(v,why)=>{if(Number.isInteger(v)&&v>=0)out.push([v,why]);};
 const digitwise=f=>{const x=String(a).split('').reverse(),y=String(b).split('').reverse();
  return Number(Array.from({length:Math.max(x.length,y.length)},(_,i)=>f(+(x[i]??0),+(y[i]??0))).reverse().join(''));};
 let right;
 if(op==='+'){right=a+b;add(digitwise((x,y)=>(x+y)%10),'forgot to regroup');add(Math.abs(a-b),'subtracted instead');}
 else if(op==='×'){right=a*b;add(a+b,'added instead');add(a*(b-1),'one group short');}
 else if(op==='÷'){right=a/b;add(a-b,'subtracted instead');add(a*b,'multiplied instead');}
 else{right=a-b;add(digitwise((x,y)=>Math.abs(x-y)),'took smaller digit from larger');add(a+b,'added instead');}
 const seen=new Set([right]);
 return out.filter(([v])=>!seen.has(v)&&seen.add(v)).map(([v,why])=>v+' ('+why+')').join('; ');
}
function audit(items){
 const rows=items.map((q,i)=>({id:q.id??String(i),grade:String(q.grade),standard:q.standard??'',format:format(q),
  bloom:q.bloom??q.bloomLevel??'',cueBloom:cue(q),difficulty:'',exactDuplicateOf:'',nearDuplicateOf:'',sameTemplateCount:1,
  distractorIdeas:distractors(q),
  rangeFlags:review({...q,question:stem(q)+'\n'+picture(q)}).map(x=>x.code).filter(c=>c!=='symbolic-algebra').join('; '),stem:stem(q),picture:picture(q),answer:correct(q),q}));
 const exact=new Map(), templates=new Map(), groups=new Map();
 for(const r of rows){
  // Same grade, wording, picture and set of choices = exact duplicate.
  const k=[r.grade,norm(r.stem),norm(r.picture),...(r.q.options??[]).map(x=>norm(String(x))).sort()].join('|');
  if(exact.has(k))r.exactDuplicateOf=exact.get(k);else exact.set(k,r.id);
  const t=r.grade+'|'+template(r.stem);(templates.get(t)??templates.set(t,[]).get(t)).push(r);
  const g=r.grade+'|'+r.standard;(groups.get(g)??groups.set(g,[]).get(g)).push(r);
 }
 for(const list of templates.values())for(const r of list)r.sameTemplateCount=list.length;
 for(const list of groups.values()){
  // Near duplicate: same numbers, picture and answer, with almost the same words.
  const prepared=list.map(r=>({r,t:tokens(r.stem),n:(r.stem.match(/\d+/g)??[]).join()}));
  prepared.forEach((x,i)=>{
   if(x.r.exactDuplicateOf)return;
   const hit=prepared.slice(0,i).find(y=>x.n===y.n&&x.r.picture===y.r.picture&&x.r.answer===y.r.answer&&jaccard(x.t,y.t)>=0.8);
   if(hit)x.r.nearDuplicateOf=hit.r.id;
  });
  // Provisional difficulty: thirds by demand score inside one standard.
  const scores=list.map(r=>demand(r.q)).sort((a,b)=>a-b);
  const low=scores[Math.floor(scores.length/3)], high=scores[Math.floor(scores.length*2/3)];
  for(const r of list){const s=demand(r.q);r.difficulty=low===high?'2':s<low?'1':s<high?'2':'3';}
 }
 return rows;
}
function load(file){
 if(file){
  let data=JSON.parse(fs.readFileSync(file,'utf8'));
  data=data.questions??data;
  if(!Array.isArray(data)||!data.length)throw Error('Expected a non-empty JSON array of questions');
  return data.map(q=>({...q,id:q.id??q.grade+':'+(q.slot??q.num)}));
 }
 return ['question-bank','substrand-bank'].flatMap(name=>JSON.parse(fs.readFileSync(path.join(root,'data',name+'.json'),'utf8'))
  .questions.map((q,i)=>({...q,id:name+':'+i})));
}
function csv(rows){
 const cols=['id','grade','standard','format','bloom','cueBloom','difficulty','exactDuplicateOf','nearDuplicateOf','sameTemplateCount','distractorIdeas','rangeFlags','stem','picture','answer'];
 const cell=v=>'"'+String(v).replace(/^[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';
 return '\ufeff'+[cols.map(cell),...rows.map(r=>cols.map(c=>cell(r[c])))].map(x=>x.join(',')).join('\n');
}
function summary(rows){
 const out={};
 for(const g of 'K123456'){
  const x=rows.filter(r=>r.grade===g);if(!x.length)continue;
  out[g]={questions:x.length,wordings:new Set(x.map(r=>norm(r.stem))).size,templates:new Set(x.map(r=>template(r.stem))).size,
   exact:x.filter(r=>r.exactDuplicateOf).length,near:x.filter(r=>r.nearDuplicateOf).length,
   multipleChoice:x.filter(r=>r.format==='multiple choice').length,
   bloomToCheck:x.filter(r=>r.cueBloom&&Math.abs(LEVELS.indexOf(r.cueBloom)-LEVELS.indexOf(legacyLevel(r.bloom)))>1).length};
 }
 const formats={};
 for(const name of new Set([...Object.keys(TARGET),...rows.map(r=>r.format)]))
  formats[name]={actualPercent:+(100*rows.filter(r=>r.format===name).length/rows.length).toFixed(1),targetPercent:TARGET[name]??0};
 return {total:rows.length,grades:out,formats};
}
module.exports={audit,summary,csv,distractors};
if(require.main===module){
 const rows=audit(load(process.argv[2]));
 fs.writeFileSync('quality-audit.csv',csv(rows));
 console.log(JSON.stringify(summary(rows),null,1));
}
