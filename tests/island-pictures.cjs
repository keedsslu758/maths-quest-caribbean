// Run from repository root with node tests/island-pictures.cjs
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const pictures=vm.runInNewContext(fs.readFileSync('question-visuals.js','utf8')+'\nMQPictures');
let models=0,choices=0;
for(const bank of ['question-bank','substrand-bank','question-bank-b','substrand-bank-b']){
 for(const q of JSON.parse(fs.readFileSync('data/'+bank+'.json')).questions){
  const a=pictures.student(q);
  assert.deepEqual(a.options,q.options);
  if(/[●■]/.test(q.model)&&q.skill!=='NP'){
   assert.ok(a.pictures,q.question);
   assert.equal(a.pictures.map(r=>r.marks).join('').replace(/[^●■○□]/g,''),q.model.replace(/[^●■○□]/g,''));
   if(/coconuts/i.test(q.question))assert.ok(a.pictures.every(r=>r.key==='coconut'));
   if(q.question.includes('stands for'))assert.equal(a.pictures[0].vote,Number(q.question.match(/stands for (\d+)/)[1]));
   models++;
  }
  for(const o of q.options){
   if(!['UN','DR'].includes(q.skill)||!/^([●■ ]+)$/.test(o))continue;
   const row=pictures.choice(a,o);
   assert.equal(row[0].marks,o);
   if(/coconuts/i.test(q.question))assert.equal(row[0].key,'coconut');
   choices++;
  }
 }
}
assert.ok(models>=512&&choices>=51);
console.log({models,choices});
