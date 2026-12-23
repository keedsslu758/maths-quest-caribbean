const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx={};ctx.window=ctx;vm.createContext(ctx);
for(const file of ['number-display-format.js','practice-quality.js','codes.js'])vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
const read=path=>JSON.parse(fs.readFileSync(path,'utf8')).questions;
const seen=new Set(),sets=new Map(),api=ctx.MQPractice;
for(const type of ['question','substrand']){
 const load=suffix=>read('data/'+type+'-bank'+suffix+'.json').map(ctx.MQC_formatQuestion);
 const a=load(''),b=load('-b');assert.equal(a.length,b.length);
 for(const [i,q] of a.entries()){
  const key=[q.grade,q.strand,q.substrand||'all'].join(':');
  const list=sets.get(key)||[];
  assert.equal(ctx.mqCandidates[key][list.length],q.standard);
  for(const field of ['grade','strand','substrand','bloomLevel','standard'])assert.equal(q[field],b[i][field]);
  assert(Number.isInteger(q.answer)&&q.options[q.answer]&&q.explanation, `Missing practice key: ${key} #${i}`);
  assert(!('answer' in b[i])&&!('explanation' in b[i]), `Formal key exposed: ${key} #${i}`);
  for(const v of [q,b[i]]){
   const sig=v.grade+' '+v.question.trim().toLowerCase().replace(/\s+/g,' ');
   assert(!seen.has(sig),sig);seen.add(sig);
   assert(!/first attempt never|larger number is always|alternative scenario|unchecked estimate|calculation is not necessary/i.test(v.question+' '+v.options.join(' ')));
   assert.equal(new Set(v.options.map(x=>x.trim().toLowerCase())).size,3);
   assert(v.question);
   if(v.model)assert(v.question.endsWith(v.model),v.question);
  }
  list.push({...q,alternate:b[i]});sets.set(key,list);
 }
}
assert.equal(sets.size,143);
for(const [key,list] of sets){
 assert.equal(list.length,20);
 for(const level of ['Remember','Understand','Apply','Analyse','Evaluate'])assert.equal(list.filter(q=>q.bloomLevel===level).length,4);
 for(const form of ['a','b','a']){
  const round=api.round(list,key);api.remember(round[0]);
  assert.equal(new Set(round.map(q=>q.question)).size,20);
  for(const q of round){
   assert.equal(q.form,form);const source=list.find(x=>(form==='a'?x:x.alternate).question===q.question);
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
console.log(seen.size+' unique grade/prompt pairs, 143 paired rounds, answer reordering and 150 advanced items passed');
