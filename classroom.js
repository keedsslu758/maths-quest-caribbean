(()=>{
 const el=id=>document.getElementById(id);
 function add(parent,tag,text=''){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
 }
 function button(parent,text,action){
  const b=add(parent,'button',text);b.type='button';b.className='secondary-button';b.onclick=action;return b
 }
 const notice=el('assignmentNotice'),strandKeys=Object.keys(strandNames);
 const focus=el('taskSub'),pickGrade=el('assessGrade'),pickStrand=el('assessStrand');
 const key=()=>strandKeys[pickStrand.selectedIndex];
 function refresh(){
  focus.replaceChildren(new Option('Whole strand',''));
  for(const [id,label,min] of groups[key()]||[])if(pickGrade.selectedIndex>=min)focus.add(new Option(label,id))
 }
 pickGrade.onchange=pickStrand.onchange=refresh;
 const panel=document.createElement('section');panel.id='teacherWork';panel.className='panel';
 el('signedIn').parentElement.after(panel);
 const classroom=document.createElement('section');notice.after(classroom);
 const school=document.createElement('section');school.id='schoolSeats';classroom.after(school);
 function open(a){
  el('grade').value=a.grade==='K'?'Kindergarten':'Grade '+a.grade;
  el('grade').dispatchEvent(new Event('change',{bubbles:true}));
  document.querySelector('.strand[data-strand="'+a.strand+'"]').click();
  el('substrand').value=a.substrand;
  el('substrand').dispatchEvent(new Event('change',{bubbles:true}));
  window.mqOpenPractice(a.mode);el('question').scrollIntoView({block:'center'})
 }
 let epoch=0;
 async function assignments(owner,task){
  const version=++epoch,teacher=owner.role==='teacher',box=teacher?classroom:panel;
  const list=await MQC_API.classwork(task);
  if(profile!==owner||epoch!==version)return;
  box.replaceChildren();add(box,'h3',teacher?'Published assignments':'My teacher assignments');
  if(list.length)box.dataset.regular='yes';else delete box.dataset.regular;
  window.mountBloom(add(box,'section'),owner);
  for(const a of list){
   const row=add(box,'p',a.title+' · '+(a.grade==='K'?'K':'Grade '+a.grade)+' · '+strandNames[a.strand]+' '+a.substrand+' · '+(a.mode==='test'?'Formal':'Game')+(a.due?' · Due '+a.due:'')+' · ');
   add(row,'strong',teacher?a.completed+' completed':a.completed?'Completed':'Pending');
   if(!teacher&&!a.completed)button(row,'Start',()=>open(a))
  }
 }
 el('publishTask').onclick=async e=>{
  const b=e.currentTarget,title=el('assessTitle').value.trim();
  if(!title){notice.textContent='Enter a title.';return}
  b.disabled=true;
  try{await assignments(profile,{title,grade:gradeCode(pickGrade.value),strand:key(),substrand:focus.value,mode:el('taskMode').value,due:el('taskDue').value||null});notice.textContent='Published to class.'}
  catch(error){notice.textContent=error.message}finally{b.disabled=false}
 };
 async function membership(owner,change,member){
  try{
   const result=await MQC_API.school(change,member);if(profile!==owner)return;
   school.replaceChildren();add(school,'p','Your teacher ID · '+owner.id);
   if(!result)return;
   add(school,'h3','School seats · '+result.seats+' / 400');
   const field=add(add(school,'label','Teacher ID'),'input');
   button(school,'Link teacher',()=>membership(owner,'link',field.value.trim()));
   for(const id of result.teachers||[])button(school,'Unlink '+id,()=>{if(confirm('Unlink this teacher?'))membership(owner,'unlink',id)})
  }catch(e){notice.textContent=e.message}
 }
 const mastery=document.createElement('details');mastery.id='myMastery';mastery.className='panel';
 const register=add(el('teacherView'),'section');
 register.hidden=true;
 register.className='local-report';
 el('classCodeDisplay').closest('.class-code-box').after(register);
 let generation=0;
 function showClass(owner){
  const current=++generation;
  register.replaceChildren();
  register.hidden=owner?.role!=='teacher';
  if(register.hidden)return;
  add(register,'h3','My Class');
  const count=add(register,'p');
  const label=add(register,'label','Search by name or email ');
  const input=add(label,'input');input.type='search';input.autocomplete='off';
  input.style.cssText='width:min(100%,22rem);padding:10px;font:inherit';
  const status=add(register,'p');status.role='status';
  const list=add(register,'div');
  const date=x=>x?new Date(x).toLocaleDateString('en-GB',{timeZone:'America/St_Lucia'}):'Unknown';
  let version=0,timer;
  const valid=()=>generation===current&&profile===owner;
  const call=params=>MQC_API.registerView({cid:owner.classId,...params});
  async function render(reveal=null){
   const request=++version;
   list.replaceChildren();status.textContent='Loading class…';
   try{
    const {total,students}=await call({search_text:input.value.trim(),reveal});
    if(!valid()||request!==version)return;
    count.textContent=total+' of 35 enrolled · '+Math.max(0,35-total)+' teacher places remaining';
    status.textContent=students.length+' shown · Last activity uses recorded practice and assessments.';
    const csv=[['Name','Enrolled','Last activity','Assessments','Pending assignments']];
    if(students.length)button(list,'Export shown rows (CSV without emails)',()=>{
     const quote=value=>'"'+String(value).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
     const file=new Blob([csv.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
     const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='class-register.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    });
    for(const s of students){
     const scores=s.scores||[],active=s.active?date(s.active):'None recorded';
     csv.push([s.name,date(s.joined),active,scores.length,s.pending.length]);
     const row=add(list,'article');
     row.style.cssText='padding:14px 0;border-top:1px solid #9bc8bf;overflow-wrap:anywhere;text-align:left';
     add(row,'strong',s.name);
     add(row,'p','Enrolled · '+date(s.joined)+' | Last activity · '+active);
     if(reveal===s.id)add(row,'p',s.email||'No email available');
     button(row,reveal===s.id?'Hide email':'Show email',()=>render(reveal===s.id?null:s.id));
     const detail=add(row,'details');
     add(detail,'summary',scores.length+' assessments · '+s.pending.length+' pending assignments');
     for(const title of s.pending)add(detail,'p','Pending · '+title);
     for(const [topic,correct,total,when] of scores)add(detail,'p',date(when)+' · '+topic+' · '+correct+'/'+total);
     button(detail,'Remove from class',async event=>{
      if(!valid()||!confirm('Remove '+s.name+' from this class? Their account and work will be kept. They can rejoin with your code.'))return;
      event.currentTarget.disabled=true;
      try{
       await call({detach:s.id});
       if(valid()){render();await dashboard()}
      }catch(e){if(valid()){status.textContent=e.message;button(status,'Reload class',()=>render())}}
     });
    }
   }catch(e){if(valid()&&request===version){status.textContent=e.message;button(status,'Retry',()=>render())}}
  }
  input.oninput=()=>{version++;list.replaceChildren();clearTimeout(timer);timer=setTimeout(()=>{if(valid())render()},300)};
  render();
 }
 window.mqPortal=(owner,rows)=>{
  showClass(owner);
  for(const node of [panel,mastery,classroom,school])node.replaceChildren();
  panel.hidden=!owner||owner.role==='teacher'||owner.standalone;mastery.hidden=!owner;
  if(!owner)return;
  const teacher=owner.role==='teacher';
  if(teacher){refresh();membership(owner);school.after(mastery)}else panel.after(mastery);
  if(!owner.standalone)assignments(owner).catch(e=>{if(owner===profile)(teacher?notice:panel).textContent=e.message});
  add(mastery,'summary',teacher?'Class mastery • skills under 60%':'My mastery and practice history');
  const stats=new Map();
  function count(label,correct,total,task){
   const v=stats.get(label)||{correct:0,total:0,task};v.correct+=correct;v.total+=total;stats.set(label,v)
  }
  const totals=new Map();
  for(const item of [...bank,...focused])for(const [mode,q] of [['game',item],['test',item.alternate]]){
   if(!q)continue;
   const k=[mode,q.grade,q.strand,q.substrand||'',q.bloomLevel].join('/');
   totals.set(k,(totals.get(k)||0)+1)
  }
  for(const r of rows){
   if(!strandNames[r.strand])continue;
   count(strandNames[r.strand],r.correct,r.total);
   if(teacher)count('Grade '+r.grade+' • '+strandNames[r.strand]+' '+(r.substrand||'whole strand'),r.correct,r.total,r);
   if(r.total===20&&r.bloom_scores){
    const entries=Object.entries(r.bloom_scores).map(([level,n])=>[level,+n,totals.get([r.mode,r.grade,r.strand,r.substrand||'',level].join('/'))??(['Remember','Understand','Apply','Analyse','Evaluate'].includes(level)?4:undefined)]);
    if(entries.every(([,n,total])=>total&&n>=0&&n<=total)&&entries.reduce((sum,x)=>sum+x[2],0)===20)
     for(const [level,n,total] of entries)count(level,n,total)
   }
  }
  if(!stats.size)add(mastery,'p','Complete a strand round to see your results.');
  for(const [label,v] of stats){
   const ratio=v.correct/v.total,row=add(mastery,'p',label+' · '+Math.round(100*ratio)+'% ('+v.correct+'/'+v.total+') ');
   const bar=add(row,'meter');bar.value=ratio;bar.setAttribute('aria-label',label);
   if(ratio<.6){add(row,'strong',' Needs practice ');
    if(v.task)button(row,'Prepare practice',()=>{
     const t=v.task;pickGrade.selectedIndex=Number(t.grade)||0;pickStrand.selectedIndex=strandKeys.indexOf(t.strand);refresh();focus.value=t.substrand||'';
     el('assessTitle').value='Practise '+label;el('taskMode').value='game';el('taskDue').value='';el('publishTask').focus()
    })
   }
  }
  if(!teacher)button(mastery,'Clear my unverified practice history',async()=>{
   if(prompt('Permanently clear your activity log? School assessments and your login remain. Type CLEAR MY PRACTICE')!=='CLEAR MY PRACTICE')return;
   try{await MQC_API.clearActivity('CLEAR MY PRACTICE');await dashboard()}catch(e){add(mastery,'p',e.message)}
  })
 };
 panel.hidden=true;
 const status=el('loginNotice');
 const forgot=button(status.parentElement,'Forgot password?',async()=>{
  if(el('accountRole').value==='class'){status.textContent='Ask your teacher for help with a class login.';return}
  const email=el('loginEmail').value.trim();if(!email){status.textContent='Enter your email first.';return}
  try{await MQC_API.recover(email);status.textContent='If registered, check your email for a reset link.'}catch(e){status.textContent=e.message}
 });status.before(forgot);
 const toggleRecovery=()=>forgot.hidden=el('accountRole').value==='class'||el('authAction').value==='signup';
 for(const id of ['accountRole','authAction'])el(id).addEventListener('change',()=>queueMicrotask(toggleRecovery));
 toggleRecovery();
 const params=new URLSearchParams(location.hash.slice(1));
 if(params.get('type')==='recovery'&&params.has('access_token')){
  const token=params.get('access_token');history.replaceState(null,'',location.pathname);
  const form=document.createElement('form');status.before(form);
  const pw=add(add(form,'label','New password (8 or more characters)'),'input');pw.type='password';pw.autocomplete='new-password';pw.minLength=8;pw.required=true;
  add(form,'button','Set new password');pw.focus();
  form.onsubmit=async e=>{e.preventDefault();try{await MQC_API.reset(token,pw.value);form.remove();status.textContent='Password changed. Sign in again.'}catch(e){status.textContent=e.message}}
 }
})();