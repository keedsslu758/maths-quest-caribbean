const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const file of ['number-display-format.js','practice-quality.js','codes.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
const read=path=>JSON.parse(fs.readFileSync(path,'utf8')).questions;
const prompts=new Set(),issues=new Map();
function report(rule,location){
 if(!issues.has(rule))issues.set(rule,[]);
 issues.get(rule).push(location);
}
function identity(q){
 const stem=q.question.trim().toLowerCase().replace(/\s+/g,' ');
 const choices=/which number is (smallest|prime)/i.test(stem)?q.options.slice().sort():null;
 return JSON.stringify([stem,q.clock,q.coin,q.tiles,q.line,q.model,choices]);
}
const seen=new Set(),sets=new Map(),api=ctx.MQPractice;
for(const type of ['question','substrand']){
 const load=suffix=>read('data/'+type+'-bank'+suffix+'.json').map(ctx.MQC_formatQuestion);
 const a=load(''),b=load('-b');assert.equal(a.length,b.length);
 for(const [i,q] of a.entries()){
  const key=[q.grade,q.strand,q.substrand||'all'].join(':');
  const list=sets.get(key)||[];
  if(ctx.mqCandidates[key][list.length]!==q.standard)report('Candidate code mismatch',key+' #'+i);
  for(const field of ['grade','strand','substrand','bloomLevel','standard'])if(q[field]!==b[i][field])report('A/B mismatch '+field,key+' #'+i);
  assert(Number.isInteger(q.answer)&&q.options[q.answer]&&q.explanation, `Missing practice key: ${key} #${i}`);
  assert(!('answer' in b[i])&&!('explanation' in b[i]), `Formal key exposed: ${key} #${i}`);
  for(const v of [q,b[i]]){
   // The same words with a different clock, coin or diagram make a different question.
   const prompt=JSON.stringify([v.grade,v.question.trim().toLowerCase().replace(/\s+/g,' '),v.clock,v.coin,v.tiles,v.line,v.model,v.visual]);
   if(prompts.has(prompt))report('Repeated grade wording',key+' #'+i);
   prompts.add(prompt);
   const sig=JSON.stringify([key,v===q?'a':'b',identity(v)]);
   assert(!seen.has(sig),sig);seen.add(sig);
   assert(!/first attempt never|larger number is always|alternative scenario|unchecked estimate|calculation is not necessary/i.test(v.question+' '+v.options.join(' ')));
   assert.equal(new Set(v.options.map(x=>x.trim().toLowerCase())).size,3);
   assert(v.question);
   if(v.model)assert(v.question.endsWith(v.model),v.question);
  }
  list.push({...q,row:list.length,alternate:{...b[i],row:list.length}});sets.set(key,list);
 }
}
assert.equal(sets.size,143);
for(const [key,list] of sets){
 assert.equal(list.length,20);
 for(const level of ['Remember','Understand','Apply','Analyse','Evaluate'])for(const form of ['a','b']){
  if(list.filter(q=>(form==='a'?q:q.alternate).bloomLevel===level).length!==4)report('Bloom distribution '+form,key+' '+level);
 }
 for(const form of ['a','b','a']){
  const round=api.round(list,key);api.remember(round[0]);
  assert.equal(new Set(round.map(identity)).size,20);
  for(const q of round){
   assert.equal(q.form,form);const source=form==='a'?list[q.row]:list[q.row].alternate;
   assert.equal(identity(q),identity(source));
   assert.equal(new Set(q.original).size,3);
   for(let i=0;i<3;i++)assert.equal(q.options[i],source.options[q.original[i]]);
   if(form==='a')for(let i=0;i<3;i++)assert.equal(i===q.answer,q.original[i]===source.answer);
   else assert(!('answer' in q)&&!('explanation' in q));
  }
 }
}
for(const grade of [5,6])for(const strand of ['number','measurement','geometry','data']){
 const rows=read('data/advanced/grade'+grade+'-'+strand+'.json');
 assert.equal(rows.length,{number:25,measurement:20,geometry:15,data:15}[strand]);
 assert.equal(new Set(rows.map(q=>q.question.replace(/\d+/g,'#'))).size,rows.length);
 for(const q of rows){assert.equal(new Set(q.options).size,4);assert(q.options[q.answer]);}
}
for(const [rule,locations] of issues)console.error(rule,locations.length,locations.slice(0,4));
if(issues.size)process.exitCode=1;
console.log(seen.size+' items checked for duplicates within each form, 143 paired rounds, answer reordering and 150 advanced items passed');
