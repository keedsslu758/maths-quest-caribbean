const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const d=require('../learning-path.js'),pool=require('../data/substrand-bank.json').questions;
const {window}=vm.runInNewContext(fs.readFileSync('practice-quality.js','utf8')+';({window})',{window:{}});
const keys={};
for(const q of pool){
 const k=[q.grade,q.strand,q.substrand].join(':');
 q.qid=k+':'+(keys[k]||'').length;keys[k]=(keys[k]||'')+q.answer;
 assert(d.foundations[q.substrand]);assert.equal(q.options.length,3);
}
const sql=fs.readFileSync(process.argv[2]||'supabase/migrations/20261224190000_diagnostic_centre.sql','utf8');
for(const [key,answers] of Object.entries(keys))assert(sql.includes("('"+key+"','"+answers+"')"));
for(const g of ['K',...'123456']){
 const n=d.sizeFor(g);
 for(let round=0;round<20;round++){
  const list=d.diagnosticSet(pool,g,window.MQPractice.shuffled,n);
  assert.equal(new Set(list.map(q=>q.qid)).size,4*n);
  for(const strand of ['number','measurement','geometry','data']){
   const rows=list.filter(q=>q.strand===strand);
   assert.equal(rows.length,n);
   assert.equal(new Set(rows.map(q=>q.skill)).size,new Set(pool.filter(q=>q.grade===g&&q.strand===strand).map(q=>q.skill)).size);
   for(const q of rows){
    assert.equal(q.grade,g);
    const copy=window.MQPractice.options(q);
    assert.equal(copy.original[copy.answer],q.answer);
   }
  }
 }
}
assert.equal(d.prerequisitePlan([{id:'DI',pair:[0,2]},{id:'DR',pair:[1,2]}]).base.id,'DR');
assert.equal(d.approach([1,1]),'Confirm with another example');
assert.deepEqual(d.totalOf({DC:[1,2],DR:[1,3]}),[2,5]);
console.log('140 balanced diagnostics · all grades, skills, scoring keys and shuffled choices passed');
