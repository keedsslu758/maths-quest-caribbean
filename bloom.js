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
 add(root,'style',`
 .bloom-tasks article.bq{--wash:#e7f4ff;--ink:#145490;margin:18px 0;padding:clamp(12px,3vw,24px);background:white;color:#123350;border:1px solid #cee2ea;border-radius:20px;box-shadow:0 5px 18px #163c5510;text-align:left;font:1rem/1.5 Nunito,system-ui,sans-serif}
 .bloom-tasks .bq.cash{--wash:#fff3d8;--ink:#814907}
 .bloom-tasks .bq.shape{--wash:#e0f8ee;--ink:#08614e}
 .bq strong{display:block;font-size:clamp(1.15rem,3vw,1.5rem);line-height:1.35;margin:12px 0;white-space:pre-line}
 .bq .bloom-model{background:var(--wash);font:600 clamp(1rem,3vw,1.28rem)/1.55 system-ui;padding:14px;white-space:pre-wrap;color:#14384c}
 .bq svg{display:block;margin:auto;width:100%;max-width:380px;max-height:200px}
 .bq .objects{font-size:clamp(26px,5vw,40px);word-break:normal}
 .bq .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:10px}
 .bloom-tasks .bq .tile{box-sizing:border-box;display:flex;align-items:center;gap:10px;border:2px solid #d4e4ed;border-radius:14px;background:white;color:#123350;padding:12px;text-align:left;margin:0;font:600 1.06rem/1.4 system-ui;white-space:normal;overflow-wrap:anywhere;min-height:54px}
 .bq .tile span{padding:5px 10px;border-radius:9px;color:var(--ink);background:var(--wash)}
 .bloom-tasks .bq .tile[aria-pressed=true]{background:var(--ink);color:white}
 .bq textarea{box-sizing:border-box;border:2px solid #afc9d7;border-radius:12px}
 .bq .tile:focus-visible{outline:3px solid #f90}
 `);
 function diagram(p,s){
  // Only fixed drawings and numeric captures enter the SVG. Keep supplied text separate.
  let m,art='';
  const label=(x,y,v)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="17" fill="#133554">'+v+'</text>';
  const coin=(x,v)=>'<circle cx="'+x+'" cy="61" r="38" fill="#d5dce0" stroke="#677888" stroke-width="3"/><circle cx="'+x+'" cy="61" r="33" fill="none" stroke="white" stroke-width="2"/>'+label(x,54,'EC')+label(x,77,v);
  if((m=s.match(/^EC coins • A: (\d+¢)\s+B: (\d+¢)/))){
   art=coin(95,m[1])+coin(225,m[2])+label(95,124,'A')+label(225,124,'B');
  }else if(s==='One each: $20, $10 and $5'){
   art=[20,10,5].map((v,i)=>'<g transform="translate('+ (6+i*105)+' 5)"><rect width="94" height="128" rx="9" fill="'+['#75479e','#215fa4','#187556'][i]+'"/><path fill="#ffffff88" d="M6 82L32 37L56 66L70 45L88 82Z"/><rect x="5" y="87" width="84" height="30" rx="6" fill="white"/>'+label(47,108,'EC$'+v)+'</g>').join('');
  }else if((m=s.match(/^Rectangular garden • (\d+) m by (\d+) m/))){
   const scale=Math.min(225/m[1],98/m[2]),w=m[1]*scale,h=m[2]*scale;
   art='<rect x="'+(145-w/2)+'" y="'+(82-h/2)+'" width="'+w+'" height="'+h+'" fill="#91cd68" stroke="#805331" stroke-width="4"/>'+label(145,21,m[1]+' m')+label(179+w/2,88,m[2]+' m');
  }else if((m=s.match(/^Circle with centre O and radius (\d+) cm\. A and B are opposite/))){
   art='<circle cx="160" cy="70" r="62" fill="#fff" stroke="#197e70" stroke-width="3"/><path stroke="#197e70" stroke-width="3" d="M98 70H222"/><circle cx="160" cy="70" r="4"/>'+label(83,76,'A')+label(237,76,'B')+label(160,94,'O')+label(184,61,m[1]+' cm');
  }else if((m=s.match(/^Model: (ball|tin|party hat|die|cereal box)\./))){
   art=({ball:'<circle cx="160" cy="70" r="58" fill="#ee7734"/><path d="M122 93Q109 44 164 27" stroke="#ffd896" stroke-width="10" fill="none"/>',tin:'<path fill="#19978f" d="M118 22H202V116Q160 142 118 116Z"/><ellipse cx="160" cy="22" rx="42" ry="13" fill="#8ed7cc"/>','party hat':'<path fill="#eb6953" d="M160 7L101 113Q160 149 219 113Z"/><path stroke="#ffd354" stroke-width="14" d="M121 80L177 47"/>'})[m[1]];
   if(!art){
    const die=m[1]==='die';
    art='<g transform="'+(die?'translate(0 22) scale(1 .8)':'translate(48 0) scale(.7 1)')+'"><path fill="#2983bc" d="M100 32H190V132H100Z"/><path fill="#8ed2ec" d="M100 32L130 7H220L190 32Z"/><path fill="#16578b" d="M190 32L220 7V107L190 132Z"/>'+(die?'<g fill="white"><circle cx="122" cy="56" r="8"/><circle cx="168" cy="108" r="8"/><circle cx="145" cy="82" r="8"/></g>':label(145,88,'Cereal'))+'</g>';
   }
  }
  if(!art&&(m=s.match(/Change: (\d+¢) \+ (\d+¢) \+ (\d+¢)$/))){
   art=label(160,128,'Change')+coin(60,m[1])+coin(160,m[2])+coin(260,m[3]);
  }
  if(art){
   const el=add(p,'div');el.setAttribute('aria-hidden','true');
   el.innerHTML='<svg viewBox="0 0 320 140">'+art+'</svg>';
  }
 }
 function tiles(p,q,input){
  const grid=add(p,'div');grid.className='tiles';
  const nodes=q.options.map((value,i)=>{
   const el=add(grid,input?'button':'div');el.className='tile';
   if(!/^[A-Z][.)] /.test(value))add(el,'span',String.fromCharCode(65+i));
   add(el,'div',value);
   if(input){el.type='button';el.onclick=()=>{input.value=value;sync()}}
   return el;
  });
  function sync(){nodes.forEach((el,i)=>el.setAttribute('aria-pressed',String(input.value===q.options[i])))}
  if(input){sync();input.parentElement.hidden=true;input.parentElement.setAttribute("style","display:none");input.focus=()=>nodes[0].focus()}
 }
 const LABELS={approved:'Approved',changes:'Needs changes',rejected:'Rejected'};
 function review(row,box,g,q,found){
  const state=add(row,'p');
  const show=status=>{
   state.textContent='Teacher review: '+(LABELS[status]||'Not yet reviewed');
   box.disabled=status==='changes'||status==='rejected';
   if(box.disabled&&box.checked){box.checked=false;box.onchange?.()}
  };
  const verdict=field(row,'Your verdict on question '+q.num,'select');
  verdict.add(new Option('Choose',''));
  for(const [value,label] of Object.entries(LABELS))verdict.add(new Option(label,value));
  const note=field(row,'Review note (optional)');note.maxLength=1000;
  verdict.value=found?.mine||'';note.value=found?.note||'';
  button(row,'Save review',async()=>{
   if(!verdict.value)throw Error('Choose a verdict first.');
   const num=Number(box.value);
   await MQC_API.bloomReview({op:'set',grade:g,num,status:verdict.value,note:note.value});
   const rows=await MQC_API.bloomReview({op:'list',grade:g});
   show(rows.find(v=>v.num===num)?.status);
  });
  show(found?.status);
 }
 function question(p,q,key){
  const s=q.picture||'';
  p.className='bq'+(/¢|\$|coin|money/i.test(s+q.stem)?' cash':/garden|triangle|Model:|Circle|angle|grid/i.test(s+q.stem)?' shape':'');
  add(p,'strong',q.num+'. '+q.stem+(q.marks>1?' ('+q.marks+' marks)':''));
  if(s){
   const panel=add(p,'div');panel.className='bloom-model';
   diagram(panel,s);
   if(s.startsWith('Class poll • Choose one fruit:')){
    const fruit={banana:'🍌',mango:'🥭',melon:'🍈',orange:'🍊',pear:'🍐',lime:'🍋‍🟩'};
    const names=s.slice(s.indexOf(':')+1).trim().replace('.','').split(/, | or /);
    if(names.every(n=>Object.hasOwn(fruit,n))){
     const line=add(panel,'div',names.map(n=>fruit[n]).join('   '));line.className='objects';line.setAttribute('aria-hidden','true');
    }
   }
   const caption=add(panel,'div',s);
   if(/^[🥭⭐\s]+$/u.test(s))caption.className='objects';
  }
  if(key){
   if(q.options.length)tiles(p,q);
   const details=add(p,'details');add(details,'summary','Answer and marking note');
   if(q.parts)q.parts.forEach((x,j)=>add(details,'p','Step '+(j+1)+': '+x.prompt+' → '+x.answer+' ('+x.marks+')'));
   else add(details,'p',q.answer);
   add(details,'p',q.rubric);
  }
 }
 const gradeName=g=>g==='K'?'Kindergarten':'Grade '+g;
 const when=t=>new Date(t).toLocaleString([], {dateStyle:'medium',timeStyle:'short'});
 const lines=v=>v.split('\n').map(x=>x.trim()).filter(Boolean);
 // Delivery settings are shared by bank questions and the teacher's own questions.
 let delivery=()=>({}), custom=[], groupList=[], fillGroups=()=>{};
 function printSheet(title,items){
  window.MQPrint(sheet=>{
   add(sheet,'h2',title);add(sheet,'p','Name: ______________________    Date: ______________');
   items.forEach((q,i)=>{
    const card=add(sheet,'article');card.className='bq';question(card,{...q,num:i+1},false);
    if(q.parts)q.parts.forEach((part,j)=>add(card,'p','Step '+(j+1)+': '+part.prompt+'   ______________'));
    else{if(q.options.length)tiles(card,q);add(card,'p',q.marking==='manual'?'Working and answer:\n\n\n______________________________':'Answer: ______________')}
   });
  });
 }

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
  add(builder,'p','Choose a grade, tick questions or write your own, set how pupils receive them, then assign.');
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

  // Own questions
  const own=add(builder,'details');add(own,'summary','Write your own questions');
  const kind=field(own,'Question type','select');
  for(const [v,l] of [['number','Short answer (marked automatically)'],['choice','Multiple choice (marked automatically)'],['steps','Multi-step with part marks'],['written','Explanation or investigation (you mark it)']])kind.add(new Option(l,v));
  kind.value='number';
  const stem=field(own,'Question','textarea');stem.maxLength=500;
  const choiceBox=field(own,'Choices, one per line (2 to 6)','textarea');
  const answer=field(own,'Correct answer');
  const accept=field(own,'Other accepted answers, one per line (optional)','textarea');
  const stepBox=field(own,'Steps, one per line as: prompt | answer | marks','textarea');
  const marks=field(own,'Marks');marks.type='number';marks.min=1;marks.max=10;marks.value=1;
  const rubric=field(own,'Marking guide (rubric)','textarea');rubric.maxLength=1000;
  const showKind=()=>{const k=kind.value;
   for(const [node,on] of [[choiceBox,k==='choice'],[answer,k==='number'||k==='choice'],[accept,k==='number'],[stepBox,k==='steps'],[marks,k!=='steps']])node.parentElement.hidden=!on;
  };
  kind.onchange=showKind;showKind();
  const mine=add(own,'ol');
  function listCustom(){
   mine.replaceChildren();
   custom.forEach((q,i)=>{const li=add(mine,'li',q.stem+' ('+(q.parts?q.parts.reduce((n,p)=>n+p.marks,0):q.marks)+' marks) ');button(li,'Remove',()=>{custom.splice(i,1);listCustom()})});
  }
  button(own,'Add question',()=>{
   const k=kind.value,q={stem:stem.value.trim(),marks:Number(marks.value)||1,rubric:rubric.value.trim(),marking:k==='written'?'manual':'auto',options:[]};
   if(!q.stem)throw Error('Type the question first.');
   if(k==='choice'){q.options=lines(choiceBox.value);q.answer=answer.value.trim();if(q.options.length<2||q.options.length>6||!q.options.includes(q.answer))throw Error('Give 2 to 6 choices and type the correct one exactly.')}
   if(k==='number'){q.answer=answer.value.trim();q.accept=lines(accept.value);if(!q.answer)throw Error('Add the correct answer.')}
   if(k==='steps'){
    q.parts=lines(stepBox.value).map(line=>{const [prompt,ans,m]=line.split('|').map(x=>x.trim());return {prompt,answer:ans,marks:Number(m||1)}});
    if(q.parts.length<2||q.parts.length>5||q.parts.some(p=>!p.prompt||!p.answer||!Number.isInteger(p.marks)||p.marks<1||p.marks>10))throw Error('Give 2 to 5 steps as: prompt | answer | marks');
   }
   if(k==='written'&&!q.rubric)throw Error('Add a marking guide so you can mark it fairly.');
   custom.push(q);listCustom();
   for(const x of [stem,choiceBox,answer,accept,stepBox,rubric])x.value='';
  });
  button(own,'Assign only my own questions',async()=>{
   if(!custom.length)throw Error('Add at least one question first.');
   await send({grade:grade.value,nums:[]});
  });

  const setup=add(builder,'details');add(setup,'summary','Delivery settings: title, group, dates and limits');
  const title=field(setup,'Title');title.maxLength=80;title.value='Maths assignment';
  const group=field(setup,'Pupils','select');
  const opens=field(setup,'Opens on (optional, to schedule ahead)');opens.type='datetime-local';
  const due=field(setup,'Due date (optional)');due.type='date';
  const limit=field(setup,'Time limit in minutes (optional)');limit.type='number';limit.min=1;limit.max=180;
  const tries=field(setup,'Attempts allowed');tries.type='number';tries.min=1;tries.max=5;tries.value=1;
  fillGroups=()=>{const was=group.value;group.replaceChildren();group.add(new Option('Whole class',''));for(const x of groupList)group.add(new Option(x.name,x.id));group.value=groupList.some(x=>x.id===was)?was:''};
  fillGroups();
  window.addEventListener?.('mq:groups',event=>{groupList=event.detail;fillGroups()});
  Promise.resolve(call('groups')).then(x=>{if(active()&&Array.isArray(x)){groupList=x.filter(g=>g.pupils);fillGroups()}}).catch(()=>{});
  delivery=()=>({title:title.value.trim(),group:group.value||null,opens_at:opens.value?new Date(opens.value).toISOString():null,
   due:due.value||null,time_limit:limit.value?Number(limit.value):null,attempts:Number(tries.value)||1});
  async function send(extra){
   const settingsNow=delivery();
   if(!settingsNow.title){setup.open=true;throw Error('Enter a title in Delivery settings.')}
   await call('publish',{...settingsNow,...extra,custom});
   if(!active())return;
   custom=[];listCustom();builder.open=false;catalogue.replaceChildren();choices.replaceChildren();
   alert.textContent=settingsNow.opens_at?'Scheduled. Pupils will see it from '+when(settingsNow.opens_at)+'.':'Published to My teacher assignments.';
   await refresh();
  }

  async function preview(g,standard){
   const rev=++revision;
   choices.replaceChildren();
   const items=await call('preview',{grade:g,standard});
   if(!items?.length)throw Error('No questions found for this standard.');
   if(!active()||rev!==revision)return;
   // Stays null until the review migration is applied; assigning then works as before.
   const verdicts=await Promise.resolve(MQC_API.bloomReview?.({op:'list',grade:g}))
    .then(rows=>Array.isArray(rows)?new Map(rows.map(v=>[v.num,v])):null,()=>null);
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
   title.value=gradeName(g)+' maths assignment'+(draft?' • '+standard:'');
   const checks=[],settings={},byBox=new Map();
   const count=add(choices,'p');
   const selected=()=>checks.filter(c=>c.checked).map(c=>Number(c.value));
   const update=()=>{count.textContent=selected().length+' selected';if(reviewed)reviewed.checked=false};
   for(const [name,on] of [['Select all',true],['Clear',false]])button(choices,name,()=>{checks.forEach(x=>x.checked=on&&!x.disabled);update()});
   button(choices,'Print selected as a worksheet',()=>{
    if(!selected().length)throw Error('Tick the questions to print.');
    printSheet(title.value,checks.filter(c=>c.checked).map(c=>byBox.get(c)));
   });
   let level;
   for(const q of items){
    if(level!==q.bloom)add(choices,'h4',level=q.bloom);
    const row=add(choices,'article');
    const box=field(row,'Include question '+q.num);box.type='checkbox';box.value=q.slot??q.num;box.onchange=update;checks.push(box);byBox.set(box,q);
    question(row,q,true);
    const how=field(row,'Marking for question '+q.num,'select');how.add(new Option('Automatic','auto'));how.add(new Option('I will mark it','manual'));how.value=q.marking||'manual';
    const worth=field(row,'Marks for question '+q.num);worth.type='number';worth.min=1;worth.max=10;worth.value=q.marks||1;
    const keep=()=>{settings[box.value]={marking:how.value,marks:Number(worth.value)||1}};
    how.onchange=keep;worth.onchange=keep;
    if(verdicts)review(row,box,g,q,verdicts.get(Number(box.value)));
   }
   const reviewed=draft?field(choices,'I checked the selected questions and answers against this standard.'):null;
   update();
   if(reviewed)reviewed.type='checkbox';
   button(choices,'Assign selected questions to my class',async()=>{
    if(!selected().length)throw Error('Select at least one question.');
    if(rev!==revision||!active())return;
    if(draft&&!reviewed.checked)throw Error('Please review your selection first.');
    await send({grade:g,standard,reviewed:!!reviewed?.checked,nums:selected(),settings});
   });
  }
  builder.append(own);builder.append(setup);
 }

 function reviewWork(body,a,items,work){
  button(body,'Print worksheet',()=>printSheet(a.title,items));
  button(body,'Question analysis',async()=>{
   const rows=(await call('report')).filter(r=>r.task===a.id);
   const out=add(body,'div');add(out,'h4','Question analysis');
   if(!rows.some(r=>r.mark!=null))add(out,'p','No marked answers yet.');
   items.forEach((q,i)=>{
    const got=rows.filter(r=>r.stem===q.stem&&r.answer===q.answer&&r.mark!=null);
    if(!got.length)return;
    const full=got.filter(r=>r.mark===r.marks).length,wrong=new Map();
    for(const r of got)if(r.mark<r.marks){const text=[].concat(r.response).join(', ')||'(blank)';wrong.set(text,(wrong.get(text)||0)+1)}
    const common=[...wrong].sort((x,y)=>y[1]-x[1]).slice(0,3).map(([t,n])=>'“'+t+'” × '+n).join(', ');
    add(out,'p',(i+1)+'. '+q.stem+' — '+Math.round(100*full/got.length)+'% fully correct ('+full+'/'+got.length+')'+(common?'. Common errors: '+common:''));
   });
  });
  if(!work.length)add(body,'p','No submissions yet.');
  for(const w of work){
   const total=items.reduce((n,q)=>n+(q.marks||1),0);
   const review=add(body,'details');const summary=add(review,'summary',w.name+' · '+(w.score??'Needs marking'));
   const inputs=items.map((q,i)=>{
    const card=add(review,'article');question(card,q,true);
    add(card,'p','Pupil answer — '+([].concat(w.responses[i]).join(', ')||'(blank)'));
    const mark=field(card,'Mark for question '+(i+1)+' (out of '+(q.marks||1)+')');mark.type='number';mark.min=0;mark.max=q.marks||1;mark.value=w.marks?.[i]??'';
    return mark;
   });
   const note=field(review,'Feedback','textarea');note.maxLength=2000;note.value=w.feedback||'';
   button(review,'Save mark',async()=>{
    if(inputs.some(x=>x.value===''||!x.checkValidity()))throw Error('Give every question a whole-number mark within its range.');
    const marks=inputs.map(x=>Number(x.value)),score=marks.reduce((n,x)=>n+x,0);
    await call('mark',{id:a.id,pupil:w.pupil,marks,score,feedback:note.value});
    summary.textContent=w.name+' · '+score+'/'+total+' saved';review.open=false;
   });
  }
 }

 function answerForm(body,a,{items,work,seconds_left}){
  const form=add(body,'fieldset');
  add(form,'legend','Your work');
  add(form,'p','Type your answers. For drawings or spoken answers, show your teacher and type “Done”.');
  const clock=seconds_left!=null?add(form,'p'):null;if(clock)clock.setAttribute('role','timer');
  const fields=items.map((q,i)=>{
   const card=add(form,'article');question(card,q,false);
   const saved=work?.responses[i];
   if(q.parts){
    const boxes=q.parts.map((part,j)=>{const x=field(card,'Step '+(j+1)+': '+part.prompt);x.maxLength=200;x.value=Array.isArray(saved)?saved[j]||'':'';return x});
    return {read:()=>boxes.map(x=>x.value.trim()),focus:()=>boxes[0].focus()};
   }
   const input=field(card,'Answer '+q.num,q.options.length?'select':'textarea');
   if(q.options.length){input.add(new Option('Choose an answer',''));q.options.forEach(x=>input.add(new Option(x,x)))}
   else input.maxLength=2000;
   input.value=typeof saved==='string'?saved:'';if(q.options.length)tiles(card,q,input);
   return {read:()=>input.value.trim(),focus:()=>input.focus()};
  });
  if(work?.submitted){form.disabled=true;return}
  const status=add(form,'p');status.setAttribute('role','status');
  const responses=()=>fields.map(x=>x.read());
  let done=false;
  async function finish(){
   form.disabled=true;
   try{
    const result=await call('submit',{id:a.id,responses:responses()});
    done=true;
    alert.textContent=result?.score!=null?'Work submitted and marked: '+result.score+' marks.':'Work submitted.';
    await refresh();
   }finally{form.disabled=done}
  }
  button(form,'Save draft',async()=>{await call('save',{id:a.id,responses:responses()});status.textContent='Draft saved.'});
  button(form,'Submit to teacher',async()=>{
   const list=responses(),empty=list.findIndex(x=>Array.isArray(x)?x.includes(''):x==='');
   if(empty>=0){status.textContent='Answer every question first.';fields[empty].focus();return}
   await finish();
  });
  if(clock){
   const end=Date.now()+seconds_left*1000;let ticks=0;
   const tick=()=>{
    if(done||!active()||!body.isConnected)return;
    const left=Math.max(0,Math.ceil((end-Date.now())/1000));
    clock.textContent='Time left: '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
    if(!left){status.textContent='Time is up. Sending your answers.';finish().catch(e=>{status.textContent=e.message});return}
    if(++ticks%15===0)call('save',{id:a.id,responses:responses()}).catch(()=>{});
    setTimeout(tick,1000);
   };
   tick();
  }
 }

 const list=add(root,'div');
 async function refresh(){
  const tasks=await call('list');
  if(!active())return;
  list.replaceChildren();
  if(!tasks.length&&!teacher&&!root.parentElement.querySelector('[data-regular]'))add(list,'p','No assignments yet.');
  for(const a of tasks){
   const row=add(list,'article'),marks=a.marks??a.total;
   add(row,'strong',a.title+' · '+gradeName(a.grade)+' · '+a.total+' question'+(a.total===1?'':'s')+(a.due?' · Due '+a.due:''));
   const facts=[a.opens_at&&new Date(a.opens_at)>new Date()?'Scheduled for '+when(a.opens_at):'',a.time_limit?a.time_limit+' minute limit':'',a.attempts>1?a.attempts+' attempts':'',teacher&&a.group_size?'Group of '+a.group_size:''].filter(Boolean);
   if(facts.length)add(row,'p',facts.join(' · '));
   add(row,'p',teacher?a.count+' submitted':a.score!=null?'Marked · '+a.score+'/'+marks:a.submitted?'Submitted for marking':a.submitted===false?'Draft saved':'Pending');
   if(!teacher&&a.feedback)add(row,'p','Teacher feedback — '+a.feedback);
   const body=add(row,'div');
   async function show(){
    const data=await call('open',{id:a.id});
    if(!active())return;
    body.replaceChildren();body.hidden=false;
    if(teacher)return reviewWork(body,a,data.items,data.work);
    if(data.needs_start){
     add(body,'p','This assignment has '+data.total+' questions and a '+data.time_limit+' minute limit. The clock keeps running once you start.');
     button(body,'Start the timer',async()=>{await call('start',{id:a.id});await show()});
     return;
    }
    answerForm(body,a,data);
   }
   button(row,teacher?'Review work':a.submitted?'View my work':'Start or continue',async()=>{
    if(body.childNodes.length){body.hidden=!body.hidden;return}
    await show();
   });
   if(!teacher&&a.submitted&&a.attempt<a.attempts)button(row,'Try again ('+(a.attempts-a.attempt)+' left)',async()=>{
    await call('retry',{id:a.id});await refresh();
   });
   if(teacher)button(row,'Reuse this assignment',async()=>{
    const s=delivery();
    await call('duplicate',{id:a.id,title:'',group:s.group,opens_at:s.opens_at,due:s.due});
    alert.textContent='Copy created using the group and dates in Delivery settings.';await refresh();
   });
   row.append(body);
  }
 }
 button(root,'Refresh teacher assignments',refresh);
 refresh().catch(e=>{if(active())alert.textContent=e.message});
};
// Prints only the sheet or report that was asked for.
window.MQPrint=fill=>{
 document.getElementById('mqPrint')?.remove();
 const sheet=document.createElement('div');sheet.id='mqPrint';sheet.className='bloom-tasks';document.body.append(sheet);
 fill(sheet);window.print();
};
