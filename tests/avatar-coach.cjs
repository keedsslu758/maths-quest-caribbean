'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('app.js','utf8');
const node=()=>({children:[],set textContent(v){this.children=[];this.text=v},get textContent(){return this.text},append(...els){this.children.push(...els)},style:{},classList:{add(){}},setAttribute(){}});
const marks=[],events=[],nodes={answers:node(),feedback:node(),explain:node(),points:node(),next:node()};
const sample={question:'What is 3/4 of 20?',grade:'5',skill:'PR',topic:'Fractions',qid:'a',answer:1,original:[2,0,1],options:['10','15','5'],explanation:'20 ÷ 4 = 5. Three groups of 5 make 15.'};
const ctx={document:{createElement:node,querySelectorAll:()=>nodes.answers.children},$:id=>nodes[id],profile:{role:'student'},pos:0,finished:false,items:[sample],score:0,correctCount:0,window:{MQPath:{mark:(...a)=>marks.push(a)},dispatchEvent:e=>events.push(e.detail)},CustomEvent:class{constructor(n,o){this.detail=o.detail}},checkpoint(){},updateProgress(){}};
const run=s=>vm.runInNewContext(s,ctx);
run(src.slice(src.indexOf('const coachLessons='),src.indexOf('function next()')));
function reset(mode='game'){
 Object.assign(ctx,{mode,locked:false,answersSelected:[]});run('coachMisses=0;formalReminder=false');
 nodes.answers.children=[node(),node(),node()];nodes.explain=node();nodes.next.disabled=true;events.length=0;
}
reset();ctx.answer(0);assert.match(nodes.feedback.textContent,/equal groups/);assert.equal(ctx.locked,false);
ctx.answer(2);assert.match(nodes.explain.children[0].textContent,/Example/);
ctx.answer(0);assert.equal(nodes.explain.textContent,sample.explanation);assert(ctx.locked);assert.equal(ctx.answersSelected[0].choice,2);assert.equal(marks.length,1);
reset();ctx.answer(2);ctx.answer(1);assert.equal(ctx.score,0);assert.equal(ctx.answersSelected[0].choice,1);assert.equal(marks.length,2);
reset();ctx.answer(0);nodes.explain.children.at(-1).onclick();assert(ctx.locked);assert.equal(nodes.next.disabled,false);
for(const id of ['a','a','b','c']){reset();sample.qid=id;ctx.answer(1);assert.equal(nodes.feedback.textContent.includes('badge'),id==='c')}
assert.equal(ctx.score,40);
delete sample.answer;delete sample.explanation;
reset('test');ctx.answer(1);assert.equal(events.length,0);assert(ctx.locked);assert(!nodes.explain.textContent);
reset('test');run('formalReminder=true');ctx.answer(0);assert.deepEqual(events.map(e=>e.type),['reminder']);assert(!nodes.explain.textContent);
let total=0;
for(const file of ['question-bank','substrand-bank'])for(const q of require('../data/'+file+'.json').questions){
 const hints=ctx.coachHint(q);assert(hints.length===3&&hints.every(Boolean));total++;
}
console.log('Coach passed: retries, score, solution, badge, formal mode and '+total+' hint mappings');
