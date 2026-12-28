const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const levels=['Knowing','Organizing','Applying','Analyzing','Evaluating'];
let seen=0;
function check(q){
 if(!q||typeof q!=='object')return;
 if(!q.question)return Object.values(q).forEach(check);
 assert(levels.includes(q.bloomLevel),q.question);
 if('level' in q)assert.equal(q.level,q.bloomLevel);
 seen++;
}
for(const dir of ['data','data/advanced'])for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.json')))check(JSON.parse(fs.readFileSync(dir+'/'+name)));
assert.equal(seen,6920);
const window={};vm.runInNewContext(fs.readFileSync('demand-counts.js','utf8'),{window});
const totals={},sets={};
for(const file of fs.readdirSync('sets').filter(f=>f.endsWith('.json'))){
 for(const q of require('../sets/'+file)){
 const set=[file.endsWith('-b.json')?'test':'game',q.grade,q.strand,q.substrand||''].join('/');
 const key=set+'/'+q.bloomLevel;
 totals[key]=(totals[key]||0)+1;sets[set]=(sets[set]||0)+1;
 }
}
assert.deepEqual(JSON.parse(JSON.stringify(window.MQDemandCounts)),totals);
assert.equal(Object.keys(sets).length,286);assert(Object.values(sets).every(n=>n===20));
console.log(seen,'public labels, 286 reporting groups checked');
