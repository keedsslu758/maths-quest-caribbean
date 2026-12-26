// Run from the repository root with node tests/picture-subjects.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=vm.runInNewContext(fs.readFileSync('question-visuals.js','utf8')+'\nMQPictures');
for(const [prompt,key] of [
 ['How many bags?','bag'],['5 bags. Hide 1. How many remain?','bag'],
 ['Pack 190 mangoes in bags of 9. How many full bags?','bag'],
 ['3 bags of mangoes. How many mangoes?','mango'],
 ['One of 5 cards falls out. How many stay in the bag?','card'],
 ['How many hats?','hat'],['How many drums?','drum'],
 ['How many kites?','kite'],['How many pens?','pen'],
 ['4 + 2 = ?',null],['How many unknowns?',null]
])assert.equal(api.subjectOf(prompt),key,prompt);
let checked=0,models=0,bags=0;
function audit(q){
 const view=api.student(q);
 checked++;
 assert.deepEqual(view.options,q.options);
 if(!view.pictures)return;
 models++;
 const symbols=s=>s.replace(/[^●■○□]/g,'');
 assert.equal(symbols(view.pictures.map(x=>x.marks).join('')),symbols(q.model));
 for(const row of view.pictures){
  if(row.label.length>1)assert.equal(row.key,api.identify(row.label),q.question);
  if(row.key==='mango')assert.match(q.question+' '+q.model,/\bmango/i);
  if(row.key==='counter')assert.match(q.question,/^(Make \d+|\d+ [−+])/);
  if(/\bbags\b/i.test(q.question)){assert.equal(row.key,'bag');bags++}
  if(/puts \d+ cherries/.test(q.question))assert.equal(row.key,'cherry');
  if(/puts \d+ stars/.test(q.question))assert.equal(row.key,'star');
 }
}
for(const f of fs.readdirSync('sets').filter(f=>/-[ab]\.json$/.test(f)))require('../sets/'+f).forEach(audit);
for(const t of require('../data/discovery-missions.json').tools)Object.values(t.grades).flat().forEach(audit);
for(const grade of [5,6])for(const area of ['number','measurement','geometry','data'])
 require('../data/advanced/grade'+grade+'-'+area+'.json').questions.forEach(audit);
assert(checked>=6560&&models>=515&&bags>=2);
console.log({checked,models,bags});
