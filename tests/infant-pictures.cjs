const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Element{
 constructor(tag){this.tag=tag;this.attrs={};this.children=[]}
 setAttribute(k,v){this.attrs[k]=v}
 append(child){this.children.push(child)}
 replaceChildren(){this.children=[]}
}
const ctx=vm.createContext({document:{createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag)}});
const pictures=vm.runInContext(fs.readFileSync('question-visuals.js','utf8')+';MQPictures',ctx);
const designs=new Set();
let count=0;
for(const bank of ['question','substrand'])for(const form of ['','-b']){
 const ids={};
 for(const raw of require('../data/'+bank+'-bank'+form+'.json').questions){
  const group=[raw.grade,raw.strand,raw.substrand||'all'].join(':');
  const q={...raw,qid:group+':'+(ids[group]??0)};
  ids[group]=(ids[group]??0)+1;
  const shown=pictures.prepare(q);
  if(q.skill==='UN'&&q.options.some(v=>/^[● ]+$/.test(v))){assert.deepEqual(shown.options,q.options);continue;}
  if(!['UN','OS','DC','DR','DI'].includes(q.skill)||!/[●■]/.test(q.model||'')){
   assert.equal(shown,q);continue;
  }
  count++;
  assert.equal(shown.answer,q.answer);
  assert.equal(shown.qid,q.qid);
  assert.equal(new Set(shown.options).size,3);
  assert(!/●|■|\bdots?\b|\bblocks?\b|\bbars?\b/i.test(shown.question));
  if(form)assert(!('answer' in shown||'explanation' in shown));
  const host=new Element('div');ctx.renderQuestionVisual(shown,host);
  assert.equal(host.children[0].className,"island-strip");const svg=host.children[1];
  assert(svg.attrs['aria-label']);
  const icons=svg.children.filter(c=>c.attrs['data-picture']);
  assert.equal(icons.length,q.model.match(/[●■]/g).length);
  assert.equal(svg.children.filter(c=>c.attrs['stroke-dasharray']).length,(q.model.match(/[○□]/g)||[]).length);
  for(const icon of icons)designs.add(icon.attrs['data-picture']);
  if(q.skill==='OS'&&/\d+ \+ \d+/.test(q.question))assert(svg.children.some(c=>c.textContent==='+'));
 }
}
assert(count>=379);assert(designs.size>=60);assert(designs.has('coconut'));
console.log(count,'infant picture models checked across both forms');
