const assert=require('node:assert/strict');
const fs=require('node:fs');
const {model,currency}=require('../activity-book.js');
const cents=[5,10,25,100,500,1000,2000,5000,10000];
assert.deepEqual(Object.keys(currency).map(Number),cents);
for(const n of cents){
 const file=currency[n];
 assert.equal(file.split('.')[0],n<100?n+'c':String(n/100));
 assert.ok(fs.statSync('ec/'+file).size>1000);
}
assert.deepEqual(model('Kelsey has EC$10, EC$5, EC$1, 25¢ and 25¢.').values,[1000,500,100,25,25]);
assert.equal(model('A book costs EC$3.75. What is the change from EC$10?'),undefined);
assert.deepEqual(model('A rectangular garden is 12 m by 8 m.').values,[12,8,'m']);
assert.deepEqual(model('Add 1/4 and 1/4.').values,[[1,4],[1,4]]);
assert.equal(model('Which is greater, 4/0 or 2/0?'),undefined);
assert.equal(model('Which part?', '△  ▭  △').values.length,3);
assert.deepEqual(model('What is the total?', 'Lace   2 blocks\nBelt   3 blocks').values,[['Lace',2,'blocks'],['Belt',3,'blocks']]);
// A number-word question must show the word itself, not a counting picture.
assert.equal(model('Which number matches the word?\none','one'),undefined);
let total=0,visuals=0;
for(const family of ['question','substrand']){
 const a=require('../data/'+family+'-bank.json').questions;
 const b=require('../data/'+family+'-bank-b.json').questions;
 assert.equal(a.length,b.length);
 a.forEach((q,i)=>{
  for(const k of ['standard','blueprintLevel','grade','strand','substrand'])assert.equal(q[k],b[i][k],family+' '+i+' '+k);
  assert(!('answer' in b[i]||'explanation' in b[i]));
  for(const item of [q,b[i]]){
   total++;
   const spec=model(item.question,item.model);
   if(item.coin)assert(currency[item.coin]);
   if(item.tiles)assert(item.tiles[0]>=0&&item.tiles[0]<=item.tiles[1]);
   if(item.clock)assert(item.clock[0]>=0&&item.clock[0]<=24&&item.clock[1]>=0&&item.clock[1]<60);
   if(!spec)continue;
   visuals++;
   assert(!('answer' in spec||'explanation' in spec));
   if(spec.kind==='cash')for(const n of spec.values)assert(currency[n]);
   if(spec.kind==='bars')for(const [,n] of spec.values)assert(Number.isFinite(n)&&n>=0);
   if(spec.kind==='rectangle')assert(spec.values[0]>0&&spec.values[1]>0);
   if(spec.kind==='fractions')for(const [n,d] of spec.values)assert(n>=0&&n<=d&&d>0);
  }
 });
}
console.log('Activity book · '+total+' questions checked · '+visuals+' model matches');
