const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Node {
 constructor(tag){this.tag=tag;this.style={};this.children=[];this.value='';this.isConnected=true}
 get childNodes(){return this.children}
 append(n){this.children=this.children.filter(x=>x!==n);this.children.push(n);n.parentElement=this}
 add(o){if(!this.children.length)this.value=o.value;this.append(o)}
 replaceChildren(){this.children=[]}
 setAttribute(){} scrollIntoView(){} focus(){} querySelector(){return null}
 all(){return [this,...this.children.flatMap(n=>n.all())]}
 find(label){return this.all().find(n=>n.tag==='button'&&n.textContent===label)||this.all().find(n=>n.textContent===label)}
}
const item={num:1,stem:'Sample question',picture:'☆',options:['A','B'],standard:'Demo',bloom:'Apply'};
const task={title:'Test',grade:'K',id:'example',total:1,count:0};
const calls=[];
const context={document:{createElement:t=>new Node(t)},Option:class extends Node{constructor(t,v){super('option');this.value=v;this.textContent=t}},
 MQC_API:{bloom:async req=>{
  calls.push(req);
  if(req.op==='catalogue')return [{code:'Demo'},{code:'New'}];
  if(req.op==='preview'&&req.standard==='New')return [{...item,standard:'New',slot:21,description:'New standard',answer:'New key',rubric:'Review'}];
  if(req.op==='preview')return [{...item,answer:'Teacher key',rubric:'Teacher rubric'}];
  if(req.op==='list')return [task];
  if(req.op==='open')return {items:[item],work:context.profile.role==="teacher"?[]:null};
  return true;
 }}};
let verdicts=[];
context.MQC_API.bloomReview=async req=>{
 if(req.op==='set'){verdicts=[{num:req.num,status:req.status,mine:req.status,note:req.note}];return true}
 return verdicts;
};
const saved=new Map();
context.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
context.window=context;
vm.runInNewContext(fs.readFileSync('curriculum-status.js','utf8'),context);
vm.runInNewContext(fs.readFileSync('bloom.js','utf8'),context);
async function mount(role,id=1){
 const root=new Node('section');context.profile={role,id};context.mountBloom(root,context.profile);
 await new Promise(resolve=>setImmediate(resolve));return root;
}
(async()=>{
 const t=await mount('teacher');await t.find('Load questions').onclick();
 assert(t.find('Teacher key'));await t.find('Select all').onclick();
 await t.find('Assign selected questions to my class').onclick();
 const pub=calls.find(x=>x.op==='publish');assert.equal(pub.grade,'K');assert.equal(pub.nums.join(','),'1');
 const t2=await mount('teacher');await t2.find('Load questions').onclick();
 const select=t2.all().filter(n=>n.tag==='select')[1];select.value='New';await select.onchange();
 assert(t2.find('New key'));await t2.find('Select all').onclick();
 const publish=t2.find('Assign selected questions to my class');
 await publish.onclick();assert.equal(calls.filter(x=>x.op==='publish').length,1);
 t2.all().filter(n=>n.type==='checkbox').at(-1).checked=true;await publish.onclick();
 const fresh=calls.filter(x=>x.op==='publish').at(-1);
 assert.equal(fresh.standard,'New');assert.equal(fresh.nums.join(','),'21');assert.equal(fresh.reviewed,true);
 const guideLabel='Getting started • Assign your first questions';
 const guide=t2.find(guideLabel).parentElement;
 assert(guide.open);assert.equal(guide.all().filter(n=>n.tag==='li').length,5);
 guide.open=false;guide.ontoggle();
 assert.equal((await mount('teacher')).find(guideLabel).parentElement.open,false);
 assert((await mount('teacher',2)).find(guideLabel).parentElement.open);
 const s=await mount('student');assert(!s.find(guideLabel));assert(!s.find('Load questions'));await s.find('Start or continue').onclick();
 assert(!s.find('Teacher key'));assert(s.find('1. Sample question'));
 s.all().filter(n=>n.tag==='button'&&n.className==='tile')[1].onclick();
 await s.find('Save draft').onclick();assert.equal(calls.at(-1).responses[0],'B');
 await s.find('Submit to teacher').onclick();assert(calls.some(r=>r.op==='submit'));
 const r=await mount('teacher');await r.find('Load questions').onclick();
 const box=r.all().find(n=>n.type==='checkbox');
 r.all().find(n=>n.tag==='select'&&n.parentElement.textContent.startsWith('Your verdict')).value='rejected';await r.find('Save review').onclick();
 assert(box.disabled);await r.find('Select all').onclick();assert(!box.checked);
 assert(r.find('Teacher review: Rejected'));
 assert(!s.find('Load class report'));
 await r.find('Load class report').onclick();
 assert(r.all().some(n=>n.textContent?.includes('bank standards assigned')));
 await r.find('Choose varied questions').onclick();assert(!box.checked);
 verdicts=[];
 const api=context.MQC_API.bloom;
 context.MQC_API.bloom=async req=>req.op==='preview'?[1,2,3].map(num=>({...item,num,stem:num===3?'Other question':'Add '+num,answer:'A',rubric:'key'})):api(req);
 const v=await mount('teacher');await v.find('Load questions').onclick();
 await v.find('Choose varied questions').onclick();
 assert.deepEqual(v.all().filter(n=>n.type==='checkbox').map(n=>n.checked),[true,false,true]);
 item.picture='Clock • 5:30';
 const clock=await mount('student');await clock.find('Start or continue').onclick();
 assert(!clock.find(item.picture));assert(clock.all().some(n=>n.innerHTML?.includes('<svg')));
 Object.assign(item,{scene:'market',sceneAlt:'Two trays',picture:''});
 for(const role of ['student','teacher']){
  const page=await mount(role);await page.find(role==='student'?'Start or continue':'Load questions').onclick();
  const img=page.all().find(n=>n.tag==='img');assert.equal(img.src,'assets/scenes/market.webp');assert.equal(img.alt,'Two trays');
  assert.equal(img.parentElement.className,'scene-side picture-data');
 }
 item.scene='../invalid';const bad=await mount('student');await bad.find('Start or continue').onclick();assert(!bad.all().some(n=>n.tag==='img'));
 console.log('Teacher selection, pupil draft and submission passed');
})().catch(e=>{console.error(e);process.exitCode=1});

