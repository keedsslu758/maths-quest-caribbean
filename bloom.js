'use strict';
window.mountBloom=function(root,owner){
 const teacher=owner.role==='teacher';
 const active=()=>profile===owner&&root.isConnected;
 const call=(op,args={})=>MQC_API.bloom({op,...args});
 function add(parent,tag,text=''){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 root.className='bloom-tasks';
 const alert=add(root,'p');alert.setAttribute('role','status');
 function button(p,label,action){
  const b=add(p,'button',label);b.type='button';b.className='secondary-button';
  b.onclick=async()=>{
   if(!active())return;
   b.disabled=true;alert.textContent='';
   try{await action()}catch(e){alert.textContent=e.message;alert.scrollIntoView({block:'center'})}finally{b.disabled=false}
  };
  return b;
 }
 function field(p,label,tag='input'){
  const l=add(p,'label',label+' ');return add(l,tag);
 }
 function question(p,q,key){
  if(q.slot&&q.picture)add(p,'div',q.picture).className='bloom-model';
  add(p,'strong',q.num+'. '+q.stem);
  if(!q.slot&&q.picture)add(p,'div',q.picture).className='bloom-model';
  if(key){
   q.options.forEach(x=>add(p,'div',x));
   const details=add(p,'details');add(details,'summary','Answer and marking note');
   add(details,'p',q.answer);add(details,'p',q.rubric);
  }
 }
 const gradeName=g=>g==='K'?'Kindergarten':'Grade '+g;
 if(teacher){
  const guide=add(root,'details');
  guide.className='bloom-builder';
  add(guide,'summary','Getting started • Assign your first questions');
  const steps=add(guide,'ol');
  function step(action,label,after='.'){
   const line=add(steps,'li',action+' ');
   add(line,'strong',label);
   add(line,'span',after);
  }
  step('Open','Teacher Dashboard');
  step('Expand','Assign from the OECS Bloom’s bank');
  step('Select the grade, click','Load questions',', then choose the learning standard.');
  step('Review and select questions. Open','Answer and marking note',' to check each answer.');
  step('Confirm your review if prompted, then click','Assign selected questions to my class','.');
  add(guide,'p','Students will find the work under My Teacher Assignments.');
  const guideKey='mqc:bloom-guide:v1:'+owner.id;
  guide.open=true;
  try{if(owner.id&&localStorage.getItem(guideKey)==='closed')guide.open=false}catch{}
  guide.ontoggle=()=>{
   if(!active()||!owner.id)return;
   try{localStorage.setItem(guideKey,guide.open?'open':'closed')}catch{}
  };
  const builder=add(root,'details');builder.className='bloom-builder';add(builder,'summary','Assign from the OECS Bloom’s bank • K–6');
  add(builder,'p','Choose a grade and tick the questions you want. You mark the work after pupils submit it.');
  const grade=field(builder,'Grade','select');
  for(const g of 'K123456')grade.add(new Option(gradeName(g),g));
  const catalogue=add(builder,'div');
  const choices=add(builder,'div');
  let revision=0;
  grade.onchange=()=>{revision++;catalogue.replaceChildren();choices.replaceChildren()};
  button(builder,'Load questions',async()=>{
   const rev=++revision,g=grade.value;
   const sets=await call('catalogue',{grade:g});
   if(!active()||rev!==revision)return;
   catalogue.replaceChildren();
   const select=field(catalogue,'Learning standard','select');
   for(const set of sets)select.add(new Option(set.code+' • '+(set.description||'Original set'),set.code));
   select.onchange=()=>preview(g,select.value).catch(e=>{alert.textContent=e.message});
   await preview(g,select.value);
  });
  async function preview(g,standard){
   const rev=++revision;
   choices.replaceChildren();
   const items=await call('preview',{grade:g,standard});
   if(!items?.length)throw Error('No questions found for this standard.');
   if(!active()||rev!==revision)return;
   choices.replaceChildren();
   add(choices,'h4',items[0].standard+' · '+gradeName(g));
   const draft=!!items[0].slot;
   if(draft){
    add(choices,'p',items[0].description);
    add(choices,'p','Draft set. Check each selected question, answer, grade range and thinking level before assigning.');
    if(['MT.K.UM.LM.3','MT.K.UM.UT.2','MT.K.UM.UT.3','MT.5.NS.OS.10','MT.5.NS.OS.11'].includes(standard))
     add(choices,'p','This source code is missing from the local curriculum list. Confirm the standard before use.');
   }
   const title=field(choices,'Title');title.maxLength=80;title.value=gradeName(g)+' maths assignment'+(draft?' • '+standard:'');
   const due=field(choices,'Due date (optional)');due.type='date';
   const checks=[];
   const count=add(choices,'p');
   const selected=()=>checks.filter(c=>c.checked).map(c=>Number(c.value));
   const update=()=>{count.textContent=selected().length+' selected';if(reviewed)reviewed.checked=false};
   for(const [name,on] of [['Select all',true],['Clear',false]])button(choices,name,()=>{checks.forEach(x=>x.checked=on);update()});
   let level;
   for(const q of items){
    if(level!==q.bloom)add(choices,'h4',level=q.bloom);
    const row=add(choices,'article');
    const box=field(row,'Include question '+q.num);box.type='checkbox';box.value=q.slot??q.num;box.onchange=update;checks.push(box);
    question(row,q,true);
   }
   const reviewed=draft?field(choices,'I checked the selected questions and answers against this standard.'):null;
   update();
   if(reviewed){
    reviewed.type='checkbox';
   }
   button(choices,'Assign selected questions to my class',async()=>{
    if(!title.value.trim()||!selected().length)throw Error('Enter a title and select at least one question.');
    if(rev!==revision||!active())return;
    if(draft&&!reviewed.checked)throw Error('Please review your selection first.');
    await call('publish',{grade:g,standard,reviewed:!!reviewed?.checked,title:title.value.trim(),nums:selected(),due:due.value||null});
    if(!active())return;
    builder.open=false;catalogue.replaceChildren();choices.replaceChildren();alert.textContent='Published to My teacher assignments.';
    await refresh();
   });
  }
  builder.append(choices);
 }
 const list=add(root,'div');
 async function refresh(){
  const tasks=await call('list');
  if(!active())return;
  list.replaceChildren();
  if(!tasks.length&&!teacher&&!root.parentElement.querySelector('[data-regular]'))add(list,'p','No assignments yet.');
  for(const a of tasks){
   const row=add(list,'article');
   add(row,'strong',a.title+' · '+gradeName(a.grade)+' · '+a.total+' question'+(a.total===1?'':'s')+(a.due?' · Due '+a.due:''));
   add(row,'p',teacher?a.count+' submitted':a.score!=null?'Marked · '+a.score+'/'+a.total:a.submitted?'Submitted for marking':a.submitted===false?'Draft saved':'Pending');
   if(!teacher&&a.feedback)add(row,'p','Teacher feedback — '+a.feedback);
   const body=add(row,'div');
   button(row,teacher?'Review work':a.submitted?'View my work':'Start or continue',async()=>{
    if(body.childNodes.length){body.hidden=!body.hidden;return}
    const {items,work}=await call('open',{id:a.id});
    if(!active())return;
    if(teacher){
     if(!work.length)add(body,'p','No submissions yet.');
     for(const w of work){
      const review=add(body,'details');const summary=add(review,'summary',w.name+' · '+(w.score??'Unmarked'));
      items.forEach((q,i)=>{const card=add(review,'article');question(card,q,true);add(card,'p','Pupil answer — '+w.responses[i])});
      const mark=field(review,'Score out of '+items.length);mark.type='number';mark.min=0;mark.max=items.length;mark.value=w.score??'';
      const note=field(review,'Feedback','textarea');note.maxLength=2000;note.value=w.feedback||'';
      button(review,'Save mark',async()=>{
       if(mark.value===''||!mark.checkValidity())throw Error('Enter a whole-number score within the range.');
       await call('mark',{id:a.id,pupil:w.pupil,score:Number(mark.value),feedback:note.value});
       summary.textContent=w.name+' · '+mark.value+'/'+items.length+' saved';review.open=false;
      });
     }
     return;
    }
    const form=add(body,'fieldset');
    add(form,'legend','Your work');
    add(form,'p','Type your answers. For drawings or spoken answers, show your teacher and type “Done”.');
    const fields=items.map((q,i)=>{
     const card=add(form,'article');question(card,q,false);
     const input=field(card,'Answer '+q.num,q.options.length?'select':'textarea');
     if(q.options.length){input.add(new Option('Choose an answer',''));q.options.forEach(x=>input.add(new Option(x,x)))}
     else input.maxLength=2000;
     input.value=work?.responses[i]||'';return input;
    });
    if(work?.submitted){form.disabled=true;return}
    const status=add(form,'p');status.setAttribute('role','status');
    for(const [label,op] of [['Save draft','save'],['Submit to teacher','submit']])button(form,label,async()=>{
     const responses=fields.map(x=>x.value.trim());
     if(op==='submit'&&responses.includes('')){status.textContent='Answer every question first.';fields[responses.indexOf('')].focus();return}
     form.disabled=true;
     try{
      await call(op,{id:a.id,responses});
      if(op==='submit'){alert.textContent='Work submitted.';await refresh()}else status.textContent='Draft saved.';
     }finally{form.disabled=false}
    });
   });
   row.append(body);
  }
 }
 button(root,'Refresh teacher assignments',refresh);
 refresh().catch(e=>{if(active())alert.textContent=e.message});
};
