const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({});ctx.window=ctx;
vm.runInContext(fs.readFileSync('question-visuals.js','utf8'),ctx);
class El{children=[];style='';textContent='';attrs={};append(...x){this.children.push(...x)}setAttribute(k,v){this.attrs[k]=v}}
ctx.document={createElement:()=>new El()};
const draw=(q,text=q.model)=>{const host=new El();return ctx.MQPictures.draw(q,host,text)?host.children[0].children:null};
let drawn=0;
for(const f of ['question-bank','question-bank-b','substrand-bank','substrand-bank-b'])
 for(const q of JSON.parse(fs.readFileSync('data/'+f+'.json','utf8')).questions){
  const rows=q.model&&draw(q);if(!rows)continue;drawn++;
  const lines=q.model.split('\n');assert.equal(rows.length,lines.length);
  rows.forEach((row,i)=>{
   // Every picture row must show exactly as many pictures as the data has marks.
   const marks=(lines[i].match(/[●■]/g)||[]).length;
   assert.equal(Number(row.attrs['aria-label'].match(/(\d+) pictures/)[1]),marks,q.question);
  });
 }
const q={grade:'K',question:'Count the fish.',model:'Fish   ● ●\nBirds   ●'};
assert.equal(ctx.MQPictures.words(q,'Touch each dot.'),'Touch each picture.');
assert.equal(draw({grade:'4',question:'Longest bar?',model:'sun ■■'}),null,'Upper-grade bar graphs stay as bars');
assert.equal(draw({grade:'1',question:'Which fraction?',model:'■□',tiles:[1,2]}),null,'Fraction tiles stay as tiles');
assert.equal(draw({grade:'2',question:'Which shape comes next?',model:'● ◆ ●'}),null,'Shape patterns stay as shapes');
assert(drawn>0);
console.log('Picture rows match their data for '+drawn+' questions');
