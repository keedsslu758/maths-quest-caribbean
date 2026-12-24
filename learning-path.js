'use strict';
// My Learning Path: mastery from saved rounds, a diagnostic check and suggested next steps.
(()=>{
const STRANDS={number:'Number Sense',measurement:'Measurement',geometry:'Geometry',data:'Data Handling'};
const BANDS=[
 {min:90,key:'mastery',icon:'🔵',label:'Mastery',action:'Extension activities'},
 {min:75,key:'proficient',icon:'🟢',label:'Proficient',action:'Consolidation'},
 {min:60,key:'progressing',icon:'🟡',label:'Progressing',action:'Additional exercises'},
 {min:40,key:'developing',icon:'🟠',label:'Developing',action:'Guided practice'},
 {min:0,key:'intervention',icon:'🔴',label:'Intervention',action:'Foundational instruction'}];
const LAB={number:'Ten-Frame Builder, Number Line or Bead Rack',measurement:'Time Explorer or EC Dollar Model',
 geometry:'Pegboard Geometry or Pattern Tiles',data:'Maths Whiteboard'};
const gradeOf=value=>value==='Kindergarten'?'K':value.replace('Grade ','');
function weekStart(now){
 const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d;
}
// Mastery uses the last three rounds. It needs three rounds, one of them Formal Practice.
function classify(rounds){
 const recent=[...rounds].sort((a,b)=>String(b.completed_at).localeCompare(String(a.completed_at))).slice(0,3);
 const total=recent.reduce((n,r)=>n+Number(r.total),0);
 if(!total)return null;
 const percent=Math.floor(100*recent.reduce((n,r)=>n+Number(r.correct),0)/total);
 let band=BANDS.find(b=>percent>=b.min), need='';
 if(band.key==='mastery'){
  const short=3-recent.length, formal=recent.some(r=>r.mode==='test');
  if(short>0||!formal){
   band=BANDS[1];
   need=(short>0?short+' more round'+(short===1?'':'s'):'A Formal Practice round')+(short>0&&!formal?', including Formal Practice,':'')+' to confirm mastery';
  }
 }
 return {...band,percent,rounds:rounds.length,need};
}
// skills: [{strand,sub,name}] available to this grade.
function plan({grade,skills,results,missed=0,now=Date.now()}){
 const mine=results.filter(r=>r.grade===grade&&Number(r.total)>0);
 const rated=(strand,sub)=>classify(mine.filter(r=>r.strand===strand&&(r.substrand||'')===sub));
 const all=[...Object.keys(STRANDS).map(strand=>({strand,sub:'',name:STRANDS[strand]+' (mixed)'})),...skills]
  .map(s=>({...s,level:rated(s.strand,s.sub)}));
 const tried=all.filter(s=>s.level).sort((a,b)=>a.level.percent-b.level.percent);
 const diagnostic=Object.keys(STRANDS).map(strand=>({strand,name:STRANDS[strand],done:mine.some(r=>r.strand===strand)}));
 const weak=tried.filter(s=>s.level.percent<75), mastered=tried.filter(s=>s.level.key==='mastery');
 const fresh=all.filter(s=>s.sub&&!s.level);
 const steps=[];
 const check=diagnostic.find(d=>!d.done);
 if(check)steps.push({title:'Starting check: '+check.name,why:'20 mixed questions to find your strengths.',strand:check.strand,sub:'',mode:'test'});
 for(const s of weak.slice(0,2)){
  const low=s.level.percent<40;
  steps.push({title:(low?'Build the basics: ':'Practise: ')+s.name,
   why:low?'First explore '+LAB[s.strand]+' in the Discovery Lab, then play a round.':'You scored '+s.level.percent+'%. Practise with feedback after each question.',
   strand:s.strand,sub:s.sub,mode:'game',lab:low});
 }
 if(missed)steps.push({title:'Try your missed questions again',why:missed+' waiting for you.',review:true});
 for(const s of tried.filter(s=>s.level.key==='proficient'))
  steps.push({title:(s.level.need?'Confirm: ':'Keep it strong: ')+s.name,why:s.level.need||'One more round keeps this skill fresh.',strand:s.strand,sub:s.sub,mode:'test'});
 if(fresh.length&&!check){
  const next=fresh.find(s=>mastered.some(m=>m.strand===s.strand))||fresh[0];
  steps.push({title:'New skill: '+next.name,why:'You have not tried this yet.',strand:next.strand,sub:next.sub,mode:'game'});
 }
 const since=weekStart(now);
 const week=mine.filter(r=>new Date(r.completed_at)>=since).length;
 return {diagnostic,tried,weak,mastered,steps:steps.slice(0,3),week,target:3+Math.min(2,weak.length),
  lab:[...new Set(weak.map(s=>s.strand))].map(strand=>STRANDS[strand]+': '+LAB[strand]),
  extension:mastered.map(s=>s.name)};
}
function diagnosticSet(pool,code,shuffle){
 const strands=Object.keys(STRANDS),sets=[],used=new Set();
 for(const strand of strands){
  const candidates=shuffle(pool.filter(q=>q.grade===code&&q.strand===strand&&q.qid&&Number.isInteger(q.answer)&&q.options?.[q.answer]!=null));
  const picked=[],skills=new Set();
  for(const diverse of [true,false]){
   for(const q of candidates){
    if(picked.length===5)break;
    const id=q.substrand||q.skill||q.topic;
    if(used.has(q.qid)||(diverse&&skills.has(id)))continue;
    used.add(q.qid);skills.add(id);picked.push(q);
   }
  }
  if(picked.length!==5)return [];
  sets.push(picked);
 }
 return Array.from({length:5},(_,i)=>sets.map(s=>s[i])).flat();
}
function diagnosticPanel(panel){
 const code=gradeOf(grade),person=owner.id,key='mqc:check:v1:'+person+':'+code;
 const box=add(panel,'details');add(box,'summary','20-question diagnostic · '+grade);
 const host=add(box,'div');
 const valid=()=>owner?.id===person&&gradeOf(grade)===code&&box.isConnected;
 let history=[];
 try{const h=JSON.parse(localStorage.getItem(key));if(Array.isArray(h))history=h.filter(x=>x&&typeof x.date==='string'&&Object.keys(STRANDS).every(s=>Number.isInteger(x[s])&&x[s]>=0&&x[s]<=5)).slice(-6)}catch{}
 function intro(){
  host.replaceChildren();
  add(host,'p','Five questions per strand. Finish in one sitting. Only the last six summaries are kept on this device. This check does not change formal scores or mastery.');
  if(history.length){
   for(const h of history)add(host,'p',h.date+' · '+Object.keys(STRANDS).map(s=>STRANDS[s]+' '+h[s]+'/5').join(' · '));
   const last=history.at(-1);
   for(const s of Object.keys(STRANDS).sort((a,b)=>last[a]-last[b])){
    if(last[s]>=4)continue;
    add(host,'p','Practise '+STRANDS[s]+' with '+LAB[s]+'.');
    button(host,'Start '+STRANDS[s],()=>start({strand:s,sub:'',mode:'game'}));
   }
   button(host,'Clear these summaries',()=>{if(confirm('Clear diagnostic summaries for this grade on this device?')){try{localStorage.removeItem(key)}catch{}history=[];intro()}});
  }
  button(host,'Start diagnostic',begin);
 }
 function begin(){
  if(!valid())return;
  const set=diagnosticSet([...focused,...bank],code,a=>MQPractice.shuffled(a));
  if(!set.length){add(host,'p','The full set is unavailable. Try again after the questions load.');return}
  const totals={date:new Date().toLocaleDateString(),number:0,measurement:0,geometry:0,data:0},miss=[];
  function show(i){
   if(!valid())return;
   host.replaceChildren();
   if(i===set.length){
    history=[...history,totals].slice(-6);
    let stored=true;try{localStorage.setItem(key,JSON.stringify(history))}catch{stored=false}
    intro();
    if(!stored)add(host,'p','This summary could not be saved on this device.');
    add(host,'h3','Your check · '+(20-miss.length)+'/20');
    if(!miss.length)add(host,'p','All correct! Try another skill or challenge.');
    for(const item of miss){
     const q=item.q;
     add(host,'h4',q.model?q.question.split('\n')[0]:q.question).className='path-prompt';
     renderQuestionVisual(q,add(host,'div'));
     add(host,'p','Your answer · '+q.options[item.choice]+' · Correct answer · '+q.options[q.answer]);
     if(q.explanation)add(host,'p',q.explanation);
    }
    host.scrollIntoView({block:'center'});return;
   }
   const {alternate,...plain}=set[i],q=MQPractice.options(MQPictures.student(plain));
   add(host,'p',(i+1)+' of 20 · '+STRANDS[q.strand]);
   const title=add(host,'h3',q.model?q.question.split('\n')[0]:q.question);
   title.className='path-prompt';title.tabIndex=-1;title.style.whiteSpace='pre-line';
   renderQuestionVisual(q,add(host,'div'));
   const actions=add(host,'div');actions.style.cssText='display:grid;gap:10px';
   let selected=-1;
   const buttons=q.options.map((v,j)=>button(actions,v,()=>{
    selected=j;next.disabled=false;
    buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',String(j===k));b.textContent=(j===k?'✓ ':'')+q.options[k]});
   }));
   const next=button(host,i===19?'See my results':'Next question',()=>{
    if(!valid()||selected<0||!next.isConnected)return;
    const right=selected===q.answer;
    if(right)totals[q.strand]++;else miss.push({q,choice:selected});
    show(i+1);
   });next.disabled=true;
   button(host,'Exit check',()=>{if(confirm('Leave without saving this check?'))intro()});
   title.focus();
  }
  show(0);
 }
 intro();
}
const core={diagnosticSet,classify,plan,weekStart,BANDS};
if(typeof module!=='undefined'){module.exports=core;return;}

// Missed questions stay in this browser only: {questionId: true}.
let owner=null,rows=[];
const storeKey=()=>'mqc:missed:v1:'+owner.id;
const memory={};
function readMissed(){
 if(!owner)return {};
 try{return JSON.parse(localStorage.getItem(storeKey()))||{};}catch{return memory[owner.id]||{};}
}
function writeMissed(value){
 memory[owner.id]=value;
 try{localStorage.setItem(storeKey(),JSON.stringify(value));}catch{}
}
function mark(id,right){
 if(!owner||!id)return;
 const all=readMissed();
 if(right)delete all[id];else all[id]=true;
 writeMissed(all);
}
const $=id=>document.getElementById(id);
function add(parent,tag,text=''){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;}
function button(parent,label,action){const b=add(parent,'button',label);b.type='button';b.className='secondary-button';b.onclick=action;return b;}
const gradeQuestions=()=>[...bank,...focused].filter(q=>q.grade===gradeOf(grade));
const skillList=()=>Object.keys(STRANDS).flatMap(strand=>(groups[strand]||[])
 .filter(([code])=>focused.some(q=>q.grade===gradeOf(grade)&&q.strand===strand&&q.substrand===code))
 .map(([sub,name])=>({strand,sub,name})));
function start(step){
 document.querySelector('.strand[data-strand="'+step.strand+'"]').click();
 $('substrand').value=step.sub;
 $('substrand').dispatchEvent(new Event('change',{bubbles:true}));
 window.mqOpenPractice(step.mode);
}
function review(host){
 const missed=readMissed(),list=gradeQuestions().filter(q=>missed[q.qid]);
 host.replaceChildren();
 if(!list.length){add(host,'p','No missed questions to retry. Well done!');return;}
 const {alternate,...plain}=list[0];
 const q=MQPractice.options(MQPictures.student(plain));
 add(host,'p',list.length+' left').className='kicker';
 add(host,'h4',q.model?q.question.split('\n')[0]:q.question).className='path-prompt';
 const picture=add(host,'div');renderQuestionVisual(q,picture);
 const choices=add(host,'div'),note=add(host,'p');note.setAttribute('role','status');
 q.options.forEach((option,i)=>{
  const b=button(choices,option,()=>{
   const right=i===q.answer;
   mark(q.qid,right);
   for(const other of choices.children)other.disabled=true;
   note.textContent=(right?'Correct! ':'Not yet. The answer is '+q.options[q.answer]+'. ')+(q.explanation||'');
   button(host,'Continue',()=>{review(host);if(!Object.keys(readMissed()).length)render();});
  });
  if(/^[■□]+$/.test(option)){b.textContent='';renderQuestionVisual({model:option},add(b,'span'));}
 });
}
function render(){
 const panel=$('learningPath');
 if(!panel)return;
 panel.replaceChildren();
 add(panel,'h2','My Learning Path');
 if(!owner||!bank.length){add(panel,'p','Sign in as a class pupil to see your path.');return;}
 const label=add(panel,'label','Grade ');
 const pick=$('grade').cloneNode(true);pick.id='pathGrade';pick.value=grade;label.append(pick);
 pick.onchange=()=>{$('grade').value=pick.value;$('grade').dispatchEvent(new Event('change',{bubbles:true}));render();};
 const ids=new Set(gradeQuestions().map(q=>q.qid)),missed=Object.keys(readMissed()).filter(id=>ids.has(id)).length;
 const p=plan({grade:gradeOf(grade),skills:skillList(),results:rows,missed});
 diagnosticPanel(panel);
 add(panel,'h3','Today');
 const today=add(panel,'ol');
 const host=document.createElement('div');
 for(const step of p.steps){
  const li=add(today,'li');add(li,'strong',step.title);add(li,'p',step.why);
  if(step.lab)button(li,'Open Discovery Lab',()=>window.mqOpenSection('lab'));
  button(li,step.review?'Retry now':'Start',()=>step.review?review(host):start(step));
 }
 if(!p.steps.length)add(panel,'p','You have mastered every skill here. Try an extension activity.');
 panel.append(host);
 add(panel,'h3','This week');
 add(panel,'p',Math.min(p.week,p.target)+' of '+p.target+' rounds done'+(p.week>=p.target?'. Target reached! ⭐':''));
 const meter=add(panel,'progress');meter.max=p.target;meter.value=Math.min(p.week,p.target);meter.setAttribute('aria-label','Weekly rounds');
 add(panel,'h3','Strands practised');
 add(panel,'p',p.diagnostic.map(d=>(d.done?'✅ ':'⬜ ')+d.name).join(' · '));
 add(panel,'h3','My skills');
 if(!p.tried.length)add(panel,'p','Finish a round to see your levels.');
 const list=add(panel,'ul');
 for(const s of p.tried)add(list,'li',s.level.icon+' '+s.name+': '+s.level.label+' ('+s.level.percent+'%). '+(s.level.need||s.level.action)+'.');
 add(panel,'h3','Missed questions');
 add(panel,'p',missed?missed+' to retry. These are remembered on this device only.':'None waiting on this device.');
 if(missed)button(panel,'Retry missed questions',()=>{panel.insertBefore(host,meter.nextSibling);review(host);host.scrollIntoView({block:'center'});});
 if(p.lab.length){add(panel,'h3','Recommended in the Discovery Lab');for(const text of p.lab)add(panel,'p',text);button(panel,'Open Discovery Lab',()=>window.mqOpenSection('lab'));}
 if(p.extension.length){
  add(panel,'h3','Extension');
  add(panel,'p','You have mastered: '+p.extension.join(', ')+'.');
  const senior=['5','6'].includes(gradeOf(grade));
  button(panel,senior?'Try an Advanced Challenge':'Explore the Discovery Lab',()=>window.mqOpenSection(senior?'advanced':'lab'));
 }
}
window.MQPath={
 ...core,mark,render,
 update(who,results){
  owner=who?.role==='student'&&!who.standalone?who:null;
  rows=owner?results.slice():[];
  render();
 }
};
document.addEventListener('mq:section-change',render);
})();

