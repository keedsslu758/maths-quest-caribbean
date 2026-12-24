'use strict';
// Class performance grid, drill-down, curriculum coverage, pupil groups and printable reports.
(()=>{
const STRANDS={number:'Number',measurement:'Measurement',geometry:'Geometry',data:'Data'};
const BANDS=[[90,'🔵','Mastery'],[75,'🟢','Proficient'],[60,'🟡','Progressing'],[40,'🟠','Developing'],[0,'🔴','Intervention']];
const ADVICE={
 number:'Model with a Ten-Frame, Number Line or Base-Ten pieces in the Discovery Lab, then Basic Math Skills.',
 measurement:'Measure real objects; use Time Explorer and the EC Dollar Model.',
 geometry:'Build and sort shapes with Pegboard Geometry and Pattern Tiles.',
 data:'Collect class data, draw a picture or bar graph, and ask pupils to explain it.'};
const NEXT={Intervention:'Reteach the basics in a small group.',Developing:'Practise together with worked examples.',Progressing:'Set extra practice.',Proficient:'Revisit occasionally to consolidate.',Mastery:'Give an extension or investigation.'};
const band=p=>BANDS.find(b=>p>=b[0]);
const strandOf=code=>({NS:'number',UM:'measurement',M:'measurement',GT:'geometry',DH:'data'})[String(code||'').split('.')[2]];
// Practice: the last five rounds in a strand. Assignments: every marked question.
function summarise(students,results,answers){
 return students.map(s=>{
  const strands={};let got=0,of=0;
  for(const strand of Object.keys(STRANDS)){
   const rounds=results.filter(r=>r.student_id===s.id&&r.strand===strand)
    .sort((a,b)=>String(b.completed_at).localeCompare(String(a.completed_at))).slice(0,5);
   const marked=answers.filter(a=>a.pupil===s.id&&strandOf(a.standard)===strand&&a.mark!=null);
   const c=rounds.reduce((n,r)=>n+Number(r.correct),0)+marked.reduce((n,a)=>n+a.mark,0);
   const t=rounds.reduce((n,r)=>n+Number(r.total),0)+marked.reduce((n,a)=>n+a.marks,0);
   strands[strand]=t?Math.round(100*c/t):null;got+=c;of+=t;
  }
  return {id:s.id,name:s.display_name,strands,overall:of?Math.round(100*got/of):null};
 });
}
const core={summarise,strandOf,band};
if(typeof module!=='undefined'){module.exports=core;return;}

function add(parent,tag,text=''){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;}
function button(parent,label,action){const b=add(parent,'button',label);b.type='button';b.className='secondary-button';b.onclick=action;return b;}
function table(parent,headings){
 const wrap=add(parent,'div');wrap.className='mq-scroll';const t=add(wrap,'table');
 const head=add(add(t,'thead'),'tr');for(const h of headings)add(head,'th',h);
 return add(t,'tbody');
}
let owner=null,data={students:[],results:[]},answers=[],coverage=[],groupList=[],codes={},version=0;
const box=()=>document.getElementById('mqDashboard');
const gradeName=g=>g==='K'?'Kindergarten':'Grade '+g;
function standardsFor(result){
 const found=[...focused,...bank].filter(q=>q.grade===result.grade&&q.strand===result.strand&&(q.substrand||'')===(result.substrand||''));
 return [...new Set(found.map(q=>q.standard))];
}
const describe=code=>code+(codes[code]?.summary?' — '+codes[code].summary:'');
function detail(host,row,strand){
 host.replaceChildren();
 const value=row.strands[strand];
 add(host,'h4',row.name+' · '+STRANDS[strand]+(value==null?'':' · '+value+'% ('+band(value)[2]+')'));
 const practised=[...new Set(data.results.filter(r=>r.student_id===row.id&&r.strand===strand&&r.correct<r.total*.75).flatMap(standardsFor))];
 const wrong=answers.filter(a=>a.pupil===row.id&&strandOf(a.standard)===strand&&a.mark!=null&&a.mark<a.marks);
 const standards=[...new Set([...wrong.map(a=>a.standard),...practised])].slice(0,8);
 add(host,'h5','Standards to revisit');
 if(practised.length)add(host,'p','Practice rounds give one score per round, so this lists every standard in a low-scoring round.');
 if(!standards.length)add(host,'p','None identified.');
 for(const code of standards)add(host,'p',describe(code));
 add(host,'h5','Incorrect answers from assignments');
 if(!wrong.length)add(host,'p','None recorded. Practice rounds save scores only, not each answer.');
 for(const a of wrong.slice(-10))add(host,'p',a.stem+' — answered “'+([].concat(a.response).join(', ')||'(blank)')+'”'+(a.answer?', expected “'+a.answer+'”':'')+' ('+a.mark+'/'+a.marks+')');
 add(host,'h5','Recommended next step');
 add(host,'p',value==null?'No evidence yet. Set a short assignment or a practice round.':NEXT[band(value)[2]]+' '+(value<75?ADVICE[strand]:''));
}
function report(sheet,row){
 add(sheet,'h2','Pupil report: '+row.name);
 add(sheet,'p','Math Quest Caribbean · '+new Date().toLocaleDateString());
 const rows=table(sheet,['Strand','Result','Level','Suggested next step']);
 for(const [strand,label] of Object.entries(STRANDS)){
  const v=row.strands[strand],tr=add(rows,'tr');
  for(const text of [label,v==null?'No evidence yet':v+'%',v==null?'—':band(v)[2],v==null?'Try this strand':NEXT[band(v)[2]]+(v<75?' '+ADVICE[strand]:'')])add(tr,'td',text);
 }
 add(sheet,'p','Overall: '+(row.overall==null?'no evidence yet':row.overall+'%'));
 add(sheet,'h3','Marked assignments');
 const tasks=new Map();
 for(const a of answers.filter(a=>a.pupil===row.id&&a.mark!=null)){
  const t=tasks.get(a.task)||{title:a.title,got:0,of:0};t.got+=a.mark;t.of+=a.marks;tasks.set(a.task,t);
 }
 if(!tasks.size)add(sheet,'p','None yet.');
 for(const t of tasks.values())add(sheet,'p',t.title+': '+t.got+'/'+t.of);
 add(sheet,'p','These results come from practice activities and are a guide for discussion, not an examination grade.');
}
function renderCoverage(host){
 host.replaceChildren();
 const pick=add(add(host,'label','Grade '),'select');
 for(const g of 'K123456')pick.add(new Option(gradeName(g),g));
 const out=add(host,'div');
 const draw=()=>{
  out.replaceChildren();
  const g=pick.value,all=Object.entries(codes).filter(([,m])=>String(m.grade)===g).map(([code])=>code);
  const practised=new Set(data.results.filter(r=>r.grade===g).flatMap(standardsFor));
  const set=new Map(coverage.filter(c=>c.grade===g).map(c=>[c.standard,c]));
  const list=[...new Set([...all,...set.keys()])].sort();
  const done=list.filter(c=>set.has(c)||practised.has(c)).length;
  add(out,'p',done+' of '+list.length+' listed standards have been assigned or practised.');
  const rows=table(out,['Standard','Assigned','Assessed','Practised']);
  for(const code of list){
   const c=set.get(code),tr=add(rows,'tr');
   for(const text of [describe(code),c?c.assignments+'×':'—',c?.assessed?'✓':'—',practised.has(code)?'✓':'—'])add(tr,'td',text);
  }
 };
 pick.onchange=draw;draw();
}
function renderGroups(host,rows){
 host.replaceChildren();
 const current=add(host,'div');
 for(const g of groupList){
  const p=add(current,'p',g.name+': '+g.pupils.map(id=>data.students.find(s=>s.id===id)?.display_name||'Former pupil').join(', ')+' ');
  button(p,'Delete group',async()=>{await MQC_API.bloom({op:'group_delete',id:g.id});await load()});
 }
 const name=add(add(host,'label','Group name '),'input');name.maxLength=40;
 const checks=data.students.map(s=>{const label=add(host,'label',s.display_name+' ');const c=add(label,'input');c.type='checkbox';c.value=s.id;return c});
 const strand=add(add(host,'label','Or tick pupils below 60% in '),'select');
 strand.add(new Option('Choose a strand',''));for(const [k,v] of Object.entries(STRANDS))strand.add(new Option(v,k));
 strand.onchange=()=>{if(!strand.value)return;for(const c of checks){const v=rows.find(r=>r.id===c.value)?.strands[strand.value];c.checked=v!=null&&v<60}name.value=name.value||STRANDS[strand.value]+' support'};
 const note=add(host,'p');note.setAttribute('role','status');
 button(host,'Save group',async()=>{
  const pupils=checks.filter(c=>c.checked).map(c=>c.value);
  if(!name.value.trim()||!pupils.length){note.textContent='Enter a name and tick at least one pupil.';return}
  try{await MQC_API.bloom({op:'group_save',name:name.value.trim(),pupils});await load()}catch(e){note.textContent=e.message}
 });
}
function render(){
 const root=box();if(!root)return;
 const open=new Set([...root.querySelectorAll('details[open]')].map(d=>d.dataset.key));
 root.replaceChildren();
 if(!owner)return;
 add(root,'h3','Class performance');
 const rows=summarise(data.students,data.results,answers);
 if(!rows.length){add(root,'p','Add pupils to see the class dashboard.');return}
 add(root,'p','Select a result to see standards, mistakes and next steps. 🔴 under 40 · 🟠 40–59 · 🟡 60–74 · 🟢 75–89 · 🔵 90+');
 const body=table(root,['Pupil',...Object.values(STRANDS),'Overall','Report']);
 const info=add(root,'div');info.setAttribute('aria-live','polite');
 for(const row of rows){
  const tr=add(body,'tr');add(tr,'th',row.name);
  for(const strand of Object.keys(STRANDS)){
   const v=row.strands[strand],td=add(tr,'td');
   button(td,v==null?'—':band(v)[1]+' '+v+'%',()=>{detail(info,row,strand);info.scrollIntoView({block:'nearest'})}).setAttribute('aria-label',row.name+' '+STRANDS[strand]+' '+(v==null?'no results':v+' percent '+band(v)[2]));
  }
  add(tr,'td',row.overall==null?'—':row.overall+'%');
  button(add(tr,'td'),'Print',()=>window.MQPrint(sheet=>report(sheet,row)));
 }
 const section=(key,title,fill)=>{const d=add(root,'details');d.dataset.key=key;d.open=open.has(key);add(d,'summary',title);fill(add(d,'div'))};
 section('coverage','Curriculum coverage',renderCoverage);
 section('groups','Pupil groups',host=>renderGroups(host,rows));
}
async function load(){
 const mine=++version,who=owner;if(!who)return;
 const [a,c,g]=await Promise.all(['report','coverage','groups'].map(op=>Promise.resolve(MQC_API.bloom({op})).then(x=>Array.isArray(x)?x:[],()=>[])));
 if(!Object.keys(codes).length)codes=await fetch('validation/learning-codes.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
 if(mine!==version||owner!==who)return;
 answers=a;coverage=c;groupList=g.filter(x=>x.pupils);
 window.dispatchEvent(new CustomEvent('mq:groups',{detail:groupList}));
 render();
}
window.MQDash={
 ...core,
 update(who,next){
  owner=who?.role==='teacher'?who:null;
  data=owner?{students:next.students||[],results:(next.results||[]).slice()}:{students:[],results:[]};
  if(!owner){version++;answers=[];coverage=[];groupList=[];render();return}
  render();load();
 }
};
})();
