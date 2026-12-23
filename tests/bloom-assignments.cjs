const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
class Node {
 constructor(tag){this.tag=tag;this.children=[];this.value='';this.isConnected=true}
 get childNodes(){return this.children}
 append(n){this.children=this.children.filter(x=>x!==n);this.children.push(n);n.parentElement=this}
 add(o){if(!this.children.length)this.value=o.value;this.append(o)}
 replaceChildren(){this.children=[]}
 setAttribute(){} scrollIntoView(){} focus(){} querySelector(){return null}
 all(){return [this,...this.children.flatMap(n=>n.all())]}
 find(label){return this.all().find(n=>n.textContent===label)}
}
const item={num:1,stem:'Sample question',picture:'☆',options:['A','B'],standard:'Demo',bloom:'Apply'};
const task={title:'Test',grade:'K',id:'example',total:1,count:0};
const calls=[];
const context={document:{createElement:t=>new Node(t)},Option:class extends Node{constructor(t,v){super('option');this.value=v;this.textContent=t}},
 MQC_API:{bloom:async req=>{
  calls.push(req);
  if(req.op==='preview')return [{...item,answer:'Teacher key',rubric:'Teacher rubric'}];
  if(req.op==='list')return [task];
  if(req.op==='open')return {items:[item]};
  return true;
 }}};
context.window=context;
vm.runInNewContext(fs.readFileSync('bloom.js','utf8'),context);
async function mount(role){
 const root=new Node('section');context.profile={role};context.mountBloom(root,context.profile);
 await new Promise(resolve=>setImmediate(resolve));return root;
}
(async()=>{
 const t=await mount('teacher');await t.find('Load questions').onclick();
 assert(t.find('Teacher key'));await t.find('Select all').onclick();
 await t.find('Assign selected questions to my class').onclick();
 const pub=calls.find(x=>x.op==='publish');assert.equal(pub.grade,'K');assert.equal(pub.nums.join(','),'1');
 const s=await mount('student');assert(!s.find('Load questions'));await s.find('Start or continue').onclick();
 assert(!s.find('Teacher key'));assert(s.find('1. Sample question'));
 s.all().find(n=>n.tag==='select').value='B';
 await s.find('Save draft').onclick();assert.equal(calls.at(-1).responses[0],'B');
 await s.find('Submit to teacher').onclick();assert(calls.some(r=>r.op==='submit'));
 console.log('Teacher selection, pupil draft and submission passed');
})().catch(e=>{console.error(e);process.exitCode=1});
