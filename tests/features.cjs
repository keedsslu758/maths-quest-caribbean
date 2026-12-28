const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const lab=fs.readFileSync('discovery-lab.js','utf8');
const names=vm.runInNewContext('('+lab.match(/const names=([^;]+)/)[1]+')');
const {tools}=require('../data/discovery-missions.json');
assert.equal(tools.length,13);
assert.deepEqual(tools.map(t=>t.id).sort(),Object.keys(names).sort());
for(const t of tools){
 assert(Object.keys(t.grades).length);
 for(const [grade,items] of Object.entries(t.grades)){
  assert.match(grade,/^[K1-6]$/);assert.equal(items.length,10);
  for(const q of items){assert.equal(q.grade,grade);assert(q.question&&q.explanation&&q.options[q.answer]!=null)}
 }
}
for(const suffix of ['','-b']){
 const bank=require('../data/substrand-bank'+suffix+'.json');
 assert.equal(bank.groups.number.find(([id])=>id==='PR')[2],1);
 const qs=bank.questions.filter(q=>q.grade==='1'&&q.substrand==='PR');
 assert.equal(qs.length,20);
 if(suffix)assert(bank.questions.every(q=>!('answer' in q||'explanation' in q)));
}
const measure=vm.runInNewContext('('+lab.slice(lab.indexOf('function measure('),lab.indexOf('function svgModel('))+')');
const rectangle=measure([[0,0],[4,0],[4,3],[0,3]]);
assert.equal(rectangle.area,12);assert.equal(rectangle.perimeter,14);assert(rectangle.rectangle);
assert.equal(measure([[0,0],[4,4],[0,4],[3,0]]),null);
const src=fs.readFileSync('math-arcade.js','utf8');
const elements={};
const el=id=>elements[id]??={children:[],options:[],style:{},add(x){this.options.push(x)},get selectedOptions(){return [this.options[this.selectedIndex||0]]},append(x){this.children.push(x)},replaceChildren(){this.children=[]},get firstChild(){return this.children[0]},getContext(){return {}},focus(){},addEventListener(){},classList:{contains(){return false}}};
const results=[];
const context={MQArcadeValidator:require('../validation/arcade-validator.js'),window:{addEventListener(){},dispatchEvent(){}},CustomEvent:class{},document:{createElement:()=>el(Symbol()),querySelector:el,getElementById:el,addEventListener(){}},Option:class{},performance,requestAnimationFrame(){},mqSave:(...a)=>results.push(a)};
el('maTopic').options=Array.from({length:5},()=>({}));
vm.runInNewContext(src.replace('requestAnimationFrame(tick)})();','window.current=()=>q;requestAnimationFrame(tick)})();'),context);
assert.equal(el('maMenu').children.length,8);
el('maCalm').checked=true;
for(const game of el('maMenu').children){
 game.onclick();
 for(const topic of el('maTopic').disabled?['Arithmetic']:['Arithmetic','Fractions','Geometry','Time','Data']){
  el('maTopic').value=topic;el('maStart').onclick();
  for(let i=0;i<10;i++){
   const q=context.window.current();assert.equal(new Set(q.opts).size,3);
   el('maControls').children[q.opts.indexOf(q.ans)].onclick()
  }
  assert.equal(results.at(-1)[2],10);assert.equal(results.at(-1)[3],10);
  el('maExit').onclick()
 }
}
console.log('Lab schema, Grade 1 PR, pegboard and '+results.length+' calm arcade rounds passed')

// Practice and shared play never write a pupil's score.
for(const style of ['free','pair']){
 el('maStyle').value=style;el('maStyle').onchange();
 for(const game of el('maMenu').children){
  game.onclick();const before=results.length;
  el('maStart').onclick();
  for(let n=0;n<15;n++){
   const q=context.window.current();
   const buttons=el('maControls').children;
   const right=q.opts.indexOf(q.ans);
   buttons[n<5?(right+1)%3:right].onclick();
   if(style==='pair'&&n<14)assert.match(el('maHud').textContent,new RegExp('Player '+((n+1)%2+1)));
  }
  assert.equal(results.length,before);
  assert.match(el('maHud').textContent,style==='free'?/Practice complete/:/Player 1: 5 .*Player 2: 5/);
 }
}
el('maStyle').value='score';el('maStyle').onchange();
for(const lives of [1,3,5]){
 el('maLevel').value=String(lives);el('maLevel').onchange();
 el('maMenu').children[0].onclick();el('maStart').onclick();
 for(let i=0;i<lives;i++){
  const q=context.window.current();
  el('maControls').children[(q.opts.indexOf(q.ans)+1)%3].onclick();
 }
 assert.deepEqual(results.at(-1).slice(2,4),[0,lives]);
}
console.log('All eight games passed practice and cooperative turns. Difficulty totals passed.');
