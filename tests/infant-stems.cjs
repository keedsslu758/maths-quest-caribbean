const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const api=vm.runInNewContext(fs.readFileSync('question-visuals.js','utf8')+';MQPictures');
const totals={};
for(const type of ['question','substrand'])for(const suffix of ['','-b']){
 const counters={};
 for(const row of require('../data/'+type+'-bank'+suffix+'.json').questions){
  const key=[row.grade,row.strand,row.substrand||'all'].join(':');
  const q={...row,qid:key+':'+(counters[key]??0)};
  counters[key]=(counters[key]??0)+1;
  const original=api.prepare(q),shown=api.student(q);
  if(!['K','1','2'].includes(q.grade)){if(original.pictures)assert.deepEqual(shown.pictures,original.pictures);else assert.equal(shown,q);continue}
  for(const field of ['qid','options','answer','explanation','standard','bloomLevel','pictures','model','clock','tiles','coin'])
   assert.deepEqual(shown[field],original[field],q.qid+' '+field);
  const stem=shown.question.split('\n')[0].trim();
  assert(stem && !/undefined|Choose from all three|Explain your choice|Can you .*prove it/.test(stem),stem);
  const words=stem.split(/\s+/).length;
  assert(words<=(q.grade==='K'?8:12),stem);
  const t=totals[q.grade]??={count:0,words:0,max:0};
  t.count++;t.words+=words;t.max=Math.max(t.max,words);
 }
}
console.log('Infant stems',totals);
