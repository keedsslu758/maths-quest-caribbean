// Verify the displayed units against both forms, including regrouping.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Element {
 children=[];dataset={};style={};
 append(el){this.children.push(el)}
 setAttribute(k,v){this[k]=v}
}
const ctx=vm.createContext({window:{},document:{addEventListener(){},createElement:()=>new Element()}});
const book=fs.readFileSync('activity-book.js','utf8').replace('window.MQBook={model','window.MQBook={drawCounters,model');
vm.runInContext(fs.readFileSync('question-visuals.js','utf8')+book+';window.p=MQPictures',ctx);
const {MQBook,p}=ctx.window;
let count=0;
for(const file of fs.readdirSync('sets').filter(f=>/^[K123]-number-[ab]\.json$/.test(f))){
 for(const raw of require('../sets/'+file)){
  const q=p.student(raw),spec=MQBook.model(q.question,q.model);
  if(!['bars','missing','fractions','part'].includes(spec?.kind))continue;
  const host=new Element();
  assert(MQBook.drawCounters(host,spec.kind,spec.values),q.question);
  const grids=host.children.filter(x=>x.className.includes('mq-count-grid'));
  const totals=grids.map(g=>g.children.reduce((n,c)=>n+c.dataset.weight,0));
  if(spec.kind==='bars'){
   const crossed=grids[0].children.filter(c=>c.className.includes('mq-cross')).length;
   if(crossed)totals.push(crossed);
   assert.equal(totals.join(),spec.values.map(v=>v[1]).join(),q.question);
  }
  if(spec.kind==='missing'){
   const [a,op,b]=spec.values;
   const known=op==='+'?a:b;
   assert.equal(totals[0],op==='+'?b:a);
   assert.equal(totals[1]??grids[0].children.filter(c=>!c.className.includes('mq-open')).length,known);
  }
  count++;
 }
}
assert(count>=114);
console.log(count,'K–3 quantity and fraction models passed');
