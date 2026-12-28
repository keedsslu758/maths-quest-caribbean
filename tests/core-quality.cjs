// Run from the project root with node tests/core-quality.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=name=>JSON.parse(fs.readFileSync('data/'+name+'.json','utf8')).questions;
const normalize=s=>s.trim().toLowerCase().replace(/\s+/g,' ');
let total=0, checked=0, sets=0;
for(const name of ['question-bank','substrand-bank']){
 const a=read(name), b=read(name+'-b');
 assert.equal(a.length,b.length);
 const levels=new Map();
 for(const [form,rows] of [a,b].entries()){
  const seen=new Set();
  rows.forEach((q,i)=>{
   const at=name+' form '+(form?'B':'A')+' item '+(i+1);
   const key=[q.grade,q.strand,q.substrand].join('/');
   for(const k of ['grade','strand','substrand','standard','skill','blueprintLevel'])assert.equal(q[k],a[i][k],at+' '+k);
   assert(q.standard&&q.question.trim()&&q.options.length>=2,at);
   const choices=q.options.map(normalize);
   assert(choices.every(Boolean)&&new Set(choices).size===choices.length,at+' options');
   const signature=JSON.stringify([key,normalize(q.question),choices.sort()]);
   assert(!seen.has(signature),at+' duplicate');seen.add(signature);
   total++;
   if(form){assert(!('answer' in q||'explanation' in q),at);return}
   assert(Number.isInteger(q.answer)&&q.options[q.answer]&&q.explanation.trim(),at);
   if(!levels.has(key))levels.set(key,{});
   const counts=levels.get(key);
   counts[q.blueprintLevel]=(counts[q.blueprintLevel]||0)+1;
   let expected;
   const calc=q.question.match(/^(\d+)\s*([+−×÷-])\s*(\d+)\s*=\s*\?$/m);
   const decimal=q.question.match(/^Which decimal means (\d+) hundredths\?$/);
   const bus=q.question.match(/^The morning bus timetable shows (\d+):(\d+) to (\d+):(\d+)\. How many minutes is the trip\?$/);
   if(calc){
    const x=+calc[1],y=+calc[3];
    expected={'+':x+y,'-':x-y,'−':x-y,'×':x*y,'÷':x/y}[calc[2]];
   }else if(decimal)expected=+decimal[1]/100;
   else if(bus)expected=60*(bus[3]-bus[1])+Number(bus[4])-Number(bus[2]);
   else if(q.question.includes('breaks the equal-step rule')){
    const seq=q.model.split(/\s{2,}/).map(x=>Number(x.replaceAll(' ','')));
    const errors=seq.filter((n,j)=>n!==seq[0]+j*(seq[1]-seq[0]));
    assert.equal(errors.length,1,at);expected=errors[0];
   }
   if(expected!==undefined){
    assert.equal(Number(q.options[q.answer].replaceAll(' ','')),expected,at);
    checked++;
   }
  });
 }
 for(const [key,counts] of levels){
  for(const level of ['Remember','Understand','Apply','Analyse','Evaluate'])assert.equal(counts[level],4,key+' '+level);
  sets++;
 }
}
assert.equal(sets,143);
console.log({total,sets,checked});
