const fs=require('node:fs'), assert=require('node:assert/strict');
let total=0,upper=0;
function check(q){
 if(Array.isArray(q))return q.forEach(check);
 if(!q || typeof q!=='object')return;
 if(!q.question)return Object.values(q).forEach(check);
 total++;
 if(!['3','4','5','6'].includes(String(q.grade)))return;
 upper++;
 assert.equal(q.options.length,3,q.question);
 assert.equal(new Set(q.options.map(o=>o.trim().toLowerCase()).filter(Boolean)).size,3,q.question);
 if('answer' in q)assert(Number.isInteger(q.answer)&&q.answer>=0&&q.answer<3,q.question);
}
for(const dir of ['data','data/advanced']){
 for(const name of fs.readdirSync(dir).filter(x=>x.endsWith('.json')))check(JSON.parse(fs.readFileSync(dir+'/'+name)));
}
assert.equal(total,6920);assert.equal(upper,4480);
console.log({total,upper});
