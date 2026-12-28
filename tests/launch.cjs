const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const elements={},callbacks=[];
class Element{ dataset={};
 selectedOptions=[{}];children=[];style={};options=[{},{},{}];value='';hidden=false;set textContent(v){this.children=[];this.txt=v}get textContent(){return this.txt||''}
 set innerHTML(v){this.textContent=v.replace(/<[^>]+>/g,'');this.children=[]}
 setAttribute(){} insertAdjacentHTML(){} focus(){} addEventListener(key,f){this[key]=f}
 append(...xs){for(const x of xs){x.parent=this;this.children.push(x)}}
 appendChild(x){this.append(x)}
 remove(){this.parent.children=this.parent.children.filter(x=>x!==this)}
 replaceChildren(...xs){this.children=[];this.append(...xs)}
 click(){(this.onclick||this.onClick||this.listener)?.()}
}
Element.prototype.addEventListener=function(k,f){if(k==='click')this.listener=f}
const el=id=>elements[id]??=new Element();
const logs=[];
const ctx=vm.createContext({Option:class{constructor(text,value){Object.assign(this,{text,value})}},console,crypto,performance,clearTimeout,clearInterval,setTimeout:()=>0,setInterval:()=>{throw Error('Timer enabled')},document:{getElementById:el,createElement:()=>new Element(),createElementNS:()=>new Element(),addEventListener:(k,f)=>callbacks.push(f)},CustomEvent:class{},dispatchEvent(){},profile:{role:'student',id:'mock'},MQC_API:{activity:async x=>logs.push(x)},dashboard(){},grade:'Grade 2',gradeCode:()=> '2'});
ctx.window=ctx;
for(const file of ['question-refs','number-display-format','question-visuals','codes','missions','basic-math-skill'])vm.runInContext(read(file+'.js'),ctx);
callbacks.at(-1)();
const total={};
for(const f of ['question','substrand']){
 for(const q of JSON.parse(read('data/'+f+'-bank.json')).questions){
 if(!(q.model||q.visual||q.coin||q.tiles||q.line||q.clock))continue;
 ctx.renderQuestionVisual(q);
 assert.equal(el('questionVisual').hidden,false);
 total[q.grade]=(total[q.grade]||0)+1;
 }}
assert.equal(Object.values(ctx.mqCandidates).flat().filter(Boolean).length,2860);
for(const n of [0,0,0,1,1,3])el('steps').children[n].click();
while(el('fruit').children.length){let f=el('fruit').children[0];f.click();el('fruitBins').children.find(x=>x.textContent.startsWith(f.textContent)).click()}
el('cash').children[1].click();el('cash').children[0].click();
assert.deepEqual(logs.slice(0,3).map(x=>x.correct),[1,9,1]);
for(const g of ['K','1','2','3','4','5','6']){
 el('skillGrade').value=g;el('skillGrade').onchange();
 assert.equal(el('skillMode').options[2].disabled,['K','1','2'].includes(g));
}
el('skillGrade').value='1';el('skillMode').value='Reasoning';el('basicCount').value='10';
el('basicStart').click();assert.equal(el('basicTimer').textContent,'Untimed');
const choices=el('basicInput').children.slice(1).map(o=>o.value);assert.equal(new Set(choices).size,4);assert(choices.includes(String(el('basicPrompt').textContent.match(/\d+/g).reduce((a,b)=>a+Number(b),0))));el('basicInput').value=choices[0];el('basicSubmit').click();
assert.equal(el('reasonChoices').children.length,4);
console.log('Visual renders',total,'Lab, grade controls, reasoning and mappings passed');
