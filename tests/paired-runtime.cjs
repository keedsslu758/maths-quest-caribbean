const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map();
class Element{
 children=[];classList={add(){},remove(){},toggle(){},contains(c){return c==='guest-open'}};
 style={setProperty(){},removeProperty(){}};dataset={};append(...c){this.children.push(...c)} add(){} setAttribute(){} addEventListener(){}
 appendChild(c){this.append(c)} replaceChildren(...c){this.children=c}
}
const element=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id)};
let submissions=0;
const ctx=vm.createContext({assert,console,AbortSignal,AbortController,setTimeout,clearTimeout,navigator:{onLine:true},addEventListener(){},sessionStorage:{getItem(){return null},setItem(){},removeItem(){}},Option:class{},CustomEvent:class{},dispatchEvent(){},
 document:{getElementById:element,querySelector:s=>s==='.practice-panel'?element(s):null,querySelectorAll:()=>[],createElement:()=>new Element(),createElementNS:()=>new Element(),addEventListener(){}},
 fetch:async url=>({ok:true,json:()=>JSON.parse(fs.readFileSync(url.split('?')[0]))}),
 mqMoney:()=>'',MQC_API:{submit:async(g,s,sub,m,answers)=>{
  assert.equal(m,'test');assert.equal(new Set(answers.map(a=>a.id)).size,20);submissions++;
  return {correct:12,feedback:answers.map(()=>({right:true,why:'example'}))};
 }}});
ctx.window=ctx;
for(const file of ['question-refs','number-display-format','question-visuals','practice-quality','set-loader','app'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),ctx);
vm.runInContext(`(async()=>{
 dashboard=async()=>{};
 await init();
 assert.equal(loadedBanks.size,0);
 await selectRound();
 assert.equal(loadedBanks.size,1);
 assert(loadedBanks.has('3-number-a'));
 for(const code of ['K','1','2','3','4','5','6'])for(const area of Object.keys(strandNames))await loadSet(code,area,false);
 assert.equal(bank.length,560);assert.equal(focused.length,2300);
 for(const list of [bank,focused]){
  const sets=new Set(list.map(q=>q.qid.split(':').slice(0,3).join(':')));
  for(const key of sets){
   const [g,s,u]=key.split(':');grade=g==='K'?'Kindergarten':'Grade '+g;strand=s;sub=u==='all'?'':u;
   mode='game';profile=null;await selectRound();assert.equal(items.length,20);
   for(let i=0;i<20;i++){answer(items[i].answer);next()}
   assert.equal(correctCount,20);
   mode='test';profile={role:'student',id:'test'};await selectRound();
   for(let i=0;i<20;i++){
    assert(!('answer' in items[i]||'explanation' in items[i]));
    answer(0);assert.equal(score,0);next();
   }
   await Promise.resolve();await Promise.resolve();await Promise.resolve();
   assert.equal(score,12);
  }
 }
})()`,ctx).then(()=>{assert.equal(submissions,143);console.log('143 guest and 143 formal rounds passed')}).catch(e=>{console.error(e);process.exitCode=1});
