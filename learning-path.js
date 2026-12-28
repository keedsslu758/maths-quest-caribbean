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
function diagnosticSet(pool,code,shuffle,n=5){
 const strands=Object.keys(STRANDS),sets=[],used=new Set();
 for(const strand of strands){
  const candidates=shuffle(pool.filter(q=>q.grade===code&&q.strand===strand&&q.qid&&Number.isInteger(q.answer)&&q.options?.[q.answer]!=null));
  const picked=[],skills=new Set();
  for(const diverse of [true,false]){
   for(const q of candidates){
    if(picked.length===n)break;
    const id=q.substrand||q.skill||q.topic;
    if(used.has(q.qid)||(diverse&&skills.has(id)))continue;
    used.add(q.qid);skills.add(id);picked.push(q);
   }
  }
  if(picked.length!==n)return [];
  sets.push(picked);
 }
 return Array.from({length:n},(_,i)=>sets.map(s=>s[i])).flat();
}
const stages=['Beginning','Middle','End'];
const sizeFor=g=>['K','1','2'].includes(g)?5:['3','4'].includes(g)?6:8;
const foundations={
 UN:'Match objects to numbers and compare place values.',OS:'Model joining and separating small groups before writing equations.',
 PR:'Share objects into equal groups and name each part.',NP:'Find the repeating unit or count the change between neighbours.',
 LM:'Line up equal units at zero and count the intervals.',MA:'Cover a rectangle with unit squares, then count rows and columns.',
 MC:'Compare containers using the same measuring cup.',MM:'Compare objects on a balance and read the scale.',
 UT:'Practise hour and minute hands separately.',MW:'Match EC coins to values and make one dollar.',
 PL:'Trace lines and mark endpoints.',UA:'Compare openings with a right angle.',PS:'Trace outlines and count sides and corners.',
 SS:'Sort real objects by flat faces and curved surfaces.',DS:'Use turns and arrows to follow a short path.',
 DC:'Sort objects and record one tally per object.',DR:'Match each picture to its value using the key.',
 DI:'Read the scale and compare two categories before combining values.'
};
function totalOf(skills){
 return Object.values(skills).reduce(([a,b],[x,y])=>[a+x,b+y],[0,0]);
}
function approach([right,count]){
 if(!count)return 'Not assessed';
 if(count===1)return right?'Confirm with another example':'Check the prerequisite together';
 return BANDS.find(b=>right*100>=b.min*count).action;
}
function termPicker(host,reload){
 const now=new Date(),year=now.getFullYear()-(now.getMonth()<8?1:0);
 function choose(label,entries,current){
  const select=add(add(host,'label',label+' '),'select');
  for(const [value,name] of entries)add(select,'option',name).value=value;
  select.value=current;select.onchange=reload;return select;
 }
 const y=choose('School year',Array.from({length:6},(_,i)=>[String(year+1-i),(year+1-i)+'–'+(year+2-i)]),String(year));
 const t=choose('Term',['1','2','3'].map(v=>[v,v]),now.getMonth()>=8?'1':now.getMonth()<3?'2':'3');
 return ()=>y.value+'-'+t.value;
}
function prerequisitePlan(list){
 const before={OS:'UN',PR:'OS',NP:'UN',LM:'UN',MA:'LM',MM:'UN',MC:'UN',UT:'NP',MW:'OS',SS:'PS',UA:'PL',DR:'DC',DI:'DR'};
 const missed=list.filter(x=>x.pair&&x.pair[0]<x.pair[1]);
 for(const target of missed){
  const base=missed.find(x=>x.id===before[target.id]);
  if(base)return {base,target};
 }
 return {base:missed[0]};
}
function compare(host,records,pupil=false){
 if(!records.length){add(host,'p','No saved checks for this grade and term.');return}
 const cells=stages.map(stage=>records.find(x=>x.stage===stage));
 const latest=cells.filter(Boolean).at(-1);
 const wrap=add(host,'div');wrap.style.overflowX='auto';
 const table=add(wrap,'table');table.style.cssText='width:100%;text-align:left;border-spacing:8px';
 const header=add(table,'tr');
 for(const title of ['Area',...stages])add(header,'th',title).scope='col';
 function row(name,get){
  const tr=add(table,'tr');add(tr,'th',name).scope='row';
  for(const rec of cells){
   const pair=rec&&get(rec.skills);
   add(tr,'td',pair?pair.join('/'):'—');
  }
 }
 row('Total',s=>totalOf(Object.values(s).map(totalOf)));
 for(const [strand,label] of Object.entries(STRANDS))row(label,s=>totalOf(s[strand]));
 add(host,'p',records.map(r=>r.stage+' · '+new Date(r.recorded).toLocaleDateString()).join('   '));
 const [first,last]=[cells.find(Boolean),latest];
 if(first!==last){
  const score=r=>totalOf(Object.values(r.skills).map(totalOf))[0];
  const diff=score(last)-score(first);
  add(host,'strong',first.stage+' to '+last.stage+' · '+(diff>0?'+':'')+diff+' correct answers');
 }
 const details=add(host,'details');add(details,'summary','Skill results and next steps · '+latest.stage);
 const list=[];
 for(const [strand,label] of Object.entries(STRANDS)){
  for(const [id,name] of groups[strand]||[]){
   if(!records.some(r=>r.skills[strand]?.[id]))continue;
   const pair=latest.skills[strand][id];
   const item={id,name,strand,pair};
   list.push(item);
  }
 }
 list.sort((a,b)=>(a.pair?a.pair[0]/a.pair[1]:2)-(b.pair?b.pair[0]/b.pair[1]:2));
 for(const {id,name,strand,pair} of list){
  const container=add(details,'div');
  add(container,'strong',name);
  add(container,'p',stages.map((x,i)=>x+' '+(cells[i]?.skills[strand]?.[id]?.join('/')||'—')).join(' · '));
  if(!pair)continue;
  const weak=pair[0]<pair[1];
  add(container,'p',approach(pair)+'. '+(weak?foundations[id]:'Explain your method and solve a different example.'));
  if(pupil&&weak)button(container,'Practise '+name,()=>start({strand,sub:id,mode:'game'}));
 }
 const {base:priority,target}=prerequisitePlan(list);
 if(priority)add(host,'p','Start with '+priority.name+'. '+foundations[priority.id]+(target?' Then revisit '+target.name+'.':''));
 else add(host,'p','Try a more challenging question and explain the steps.');
}
function teacherDiagnostics(who){
 $('classDiagnostics')?.remove();
 if(who?.role!=='teacher')return;
 const panel=document.createElement('section');panel.id='classDiagnostics';panel.className='panel';
 $('classCodeDisplay').parentElement.after(panel);
 add(panel,'h3','Diagnostic Assessment Centre');
 add(panel,'p','Compare the latest check at each stage. Use short skill samples to plan follow-up, not to assign a grade.');
 const select=add(add(panel,'label','Grade '),'select');
 for(const g of ['K','1','2','3','4','5','6'])add(select,'option',g==='K'?'Kindergarten':'Grade '+g).value=g;
 const term=termPicker(panel,reload);select.onchange=reload;
 button(panel,'View class report',reload);
 const host=add(panel,'div');let seq=0;
 async function reload(){
  const ticket=++seq;
  host.textContent='Loading…';
  try{
   const records=await MQC_API.diagnostic({op:'list',grade:select.value,term:term()});
   if(ticket!==seq||!panel.isConnected||profile!==who)return;
   host.replaceChildren();
   const people=new Map();
   for(const r of records){if(!people.has(r.pupil))people.set(r.pupil,[]);people.get(r.pupil).push(r)}
   add(host,'p',people.size+' pupils with saved checks for this selection.');
   const absent=(reportCache.students||[]).filter(s=>!people.has(s.id));
   if(absent.length)add(host,'p','No result for this selection · '+absent.map(s=>s.display_name).join(', '));
   for(const rows of people.values()){
    const section=add(host,'details');
    add(section,'summary',rows[0].name+' · '+rows.length+' of 3 checkpoints');
    compare(section,rows);
   }
  }catch{if(ticket===seq)host.textContent='Unable to load this class report. Try again.'}
 }
}

function diagnosticPanel(panel){
 const code=gradeOf(grade),person=owner.id,key='mqc:check:v1:'+person+':'+code;
 const count=sizeFor(code);
 const box=add(panel,'details');add(box,'summary','Diagnostic Assessment Centre · '+grade+' · '+(4*count)+' questions');
 const host=add(box,'div');
 const valid=()=>owner?.id===person&&gradeOf(grade)===code&&box.isConnected;
 let version=0,term,stage;
 function intro(){
  host.replaceChildren();
  add(host,'p',count+' questions per strand. Choose your school year, term and checkpoint. Finish in one sitting. Results save to your class account separately from formal scores.');
  term=termPicker(host,reload);
  stage=add(add(host,'label','Checkpoint '),'select');
  for(const name of stages)add(stage,'option',name);
  const launch=button(host,'Start diagnostic',begin);
  const report=add(host,'div');
  add(host,'p','Comparisons use your latest result for each checkpoint. Questions vary between checks.');
  const archive=add(host,'details');add(archive,'summary','Earlier device-only summaries');
  try{
   const old=JSON.parse(localStorage.getItem(key)||'[]');
   if(!Array.isArray(old)||!old.length)archive.remove();
   else {
    for(const h of old.slice(-6))add(archive,'p',h.date+' · '+Object.keys(STRANDS).map(k=>STRANDS[k]+' '+h[k]+'/5').join(' · '));
    button(archive,'Clear earlier device summaries',()=>{if(confirm('Clear only older summaries on this device?')){localStorage.removeItem(key);archive.remove()}});
   }
  }catch{archive.remove()}
  async function reload(){
   const id=++version;report.textContent='Loading…';launch.disabled=true;
   try{
    const data=await MQC_API.diagnostic({op:'list',grade:code,term:term()});
    if(!valid()||id!==version)return;
    report.replaceChildren();compare(report,data,true);
    stage.value=stages.find(x=>!data.some(r=>r.stage===x))||'End';
   }catch{if(id===version)report.textContent='Could not load previous results. Check your connection.'}
   finally{if(id===version)launch.disabled=false}
  }
  reload();
 }
 function begin(){
  if(!valid())return;
  const set=diagnosticSet(focused,code,a=>MQPractice.shuffled(a),count);
  if(!set.length){add(host,'p','The full set is unavailable. Try again after the questions load.');return}
  const miss=[],payload={id:crypto.randomUUID(),op:'save',stage:stage.value,grade:code,term:term(),responses:[]};
  async function save(){
   const id=++version;
   host.textContent='Saving your check…';
   try{
    const data=await MQC_API.diagnostic(payload);
    if(!valid()||id!==version)return;
    host.replaceChildren();
    add(host,'h3','Saved · '+payload.stage+' · '+(set.length-miss.length)+'/'+set.length);
    button(host,'Back to checkpoints',intro);
    compare(host,data,true);
   }catch{
    if(valid()&&id===version){
     host.textContent='Save not confirmed. Stay on this page and retry when connected.';
     button(host,'Retry saving',save);
    }
    return;
   }
   for(const item of miss){
    const q=item.q;
    const prompt=add(host,'h4',q.model?q.question.split('\n')[0]:q.question);
    prompt.dataset.reference=q.reference||'';prompt.className='path-prompt';
    renderQuestionVisual(q,add(host,'div'));
    add(host,'p','Your answer · '+q.options[item.choice]+' · Correct answer · '+q.options[q.answer]);
    if(q.explanation)add(host,'p',window.MQTeaching?.explain(q,q.explanation,q.options[item.choice])||q.explanation);
   }
   host.scrollIntoView({block:'start'});
  }
  function show(i){
   if(!valid())return;
   host.replaceChildren();
   if(i===set.length){save();return}
   const {alternate,...plain}=set[i],q=MQPractice.options(MQPictures.student(plain));
   add(host,'p',(i+1)+' of '+set.length+' · '+STRANDS[q.strand]);
   const title=add(host,'h3',q.model?q.question.split('\n')[0]:q.question);
   title.dataset.reference=q.reference||'';title.className='path-prompt';title.tabIndex=-1;title.style.whiteSpace='pre-line';
   renderQuestionVisual(q,add(host,'div'));
   const actions=add(host,'div');actions.style.cssText='display:grid;gap:10px';
   let selected=-1;
   const buttons=q.options.map((v,j)=>button(actions,v,()=>{
    selected=j;next.disabled=false;
    buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',String(j===k));b.textContent=(j===k?'✓ ':'')+q.options[k]});
   }));
   const next=button(host,i===set.length-1?'Save and see results':'Next question',()=>{
    if(!valid()||selected<0||!next.isConnected)return;
    const right=selected===q.answer;
    payload.responses.push({id:q.qid,choice:q.original[selected]});
    if(!right)miss.push({q,choice:selected});
    show(i+1);
   });next.disabled=true;
   button(host,'Exit check',()=>{if(confirm('Leave without saving this check?'))intro()});
   title.focus();
  }
  show(0);
 }
 intro();
}
const core={prerequisitePlan,sizeFor,totalOf,approach,foundations,diagnosticSet,classify,plan,weekStart,BANDS};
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
 const prompt=add(host,'h4',q.model?q.question.split('\n')[0]:q.question);
    prompt.dataset.reference=q.reference||'';prompt.className='path-prompt';
 const picture=add(host,'div');renderQuestionVisual(q,picture);
 const choices=add(host,'div'),note=add(host,'p');note.setAttribute('role','status');
 q.options.forEach((option,i)=>{
  const b=button(choices,option,()=>{
   const right=i===q.answer;
   mark(q.qid,right);
   for(const other of choices.children)other.disabled=true;
   note.textContent=!right&&window.MQTeaching?window.MQTeaching.explain(q,q.explanation,option):(right?'Correct! ':'Not yet. The answer is '+q.options[q.answer]+'. ')+(q.explanation||'');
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
 if(owner&&window.mqSection==='path'&&typeof loadSet==='function'){
  const code=gradeOf(grade);
  const missing=Object.keys(STRANDS).filter(area=>!loadedBanks.has(code+'-'+area+'-a'));
  if(missing.length){
   const box=add(panel,'div','Loading this grade for your learning path…');
   function get(area){
    const note=add(box,'p',area+'…');
    loadSet(code,area,false).then(()=>{
     if(!box.isConnected)return;
     note.remove();
     if(missing.every(s=>loadedBanks.has(code+'-'+s+'-a')))render();
    }).catch(()=>{note.textContent='Could not load '+area+'. ';button(note,'Retry '+area,()=>{note.remove();get(area)})});
   }
   missing.forEach(get);return;
  }
 }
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
  teacherDiagnostics(who);
  owner=who?.role==='student'&&!who.standalone?who:null;
  rows=owner?results.slice():[];
  render();
 }
};
document.addEventListener('mq:section-change',render);
})();

