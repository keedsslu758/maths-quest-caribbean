'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const el=id=>document.getElementById(id), start=el('pictureStart'), notice=el('loginNotice');
 if(!start)return;
 const icons=Array.from('🍎⚽🌞🐢🚗🌴⭐🥭🐬🦜🍇🎁🚲🐸🌸🍌');
 const labels='Apple Ball Sun Turtle Car Palm Star Mango Dolphin Parrot Grapes Gift Bicycle Frog Flower Banana'.split(' ');
 const avatars=icons.concat(Array.from('🐝🦋🐠🐙🦀🐳🐞🐧🐰🐯🦁🐵🐼🐨🐮🐶🐱🦊🐷🐥'));
 function add(parent,type,txt='',cls=''){
  const x=document.createElement(type);x.textContent=txt;x.className=cls;parent.append(x);return x;
 }
 function button(parent,title,fn,cls=''){
  const b=add(parent,'button',title,cls);b.type='button';b.onclick=fn;return b;
 }
 let version=0,expiry;
 function screen(title,back){
  version++;clearTimeout(expiry);
  start.replaceChildren();notice.textContent='';
  el('traditional').hidden=true;
  el('loginPassword').value='';el('loginCode').value='';
  if(back)button(start,'← Back',back,'minor');
  const line=add(start,'p','🦜 '+title,'guide');
  if(window.speechSynthesis&&window.SpeechSynthesisUtterance)
   button(line,'🔊 Listen',()=>{speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(title))},'minor');
 }
 function traditional(role,create=false){
  screen(create?'Choose your account type.':role==='class'?'Use your classroom nickname and password.':'Use your email and password.',home);
  el('traditional').hidden=false;
  el('accountRole').value=role;el('accountRole').dispatchEvent(new Event('change'));
  if(create){el('authAction').value='signup';el('authAction').dispatchEvent(new Event('change'))}
  for(const x of [el('accountRole'),document.querySelector('label[for=accountRole]')])x.hidden=!create;
 }
 function home(){
  el('accountRole').value='class';el('accountRole').dispatchEvent(new Event('change'));
  screen('How would you like to sign in?');
  button(start,'🏫  Class Code',()=>room(),'route green');
  button(start,'🦜  Nickname',()=>traditional('class'),'route blue');
  button(start,'✉️  Email',()=>traditional('individual'),'route gold');
  button(start,'Teacher Sign In',()=>traditional('teacher'),'minor');
  button(start,'Create Account',()=>traditional('individual',true),'minor');
 }
 function room(previous=''){
  screen('Enter your class code.',home);
  let saved='';try{saved=localStorage.getItem('mqRoom')||''}catch{}
  const input=add(start,'input','','roomCode');input.maxLength=6;input.value=previous||saved;
  input.placeholder='ABC123';input.autocomplete='off';input.setAttribute('aria-label','Class code');
  const label=add(start,'label'),box=add(label,'input');box.type='checkbox';box.checked=!!saved;
  label.append(' Remember code on this classroom device');
  box.onchange=()=>{if(!box.checked)try{localStorage.removeItem('mqRoom')}catch{}};
  const id=version;
  const find=button(start,'Find My Class',async()=>{
   const code=input.value.trim().toUpperCase();
   if(!/^[A-Z0-9]{6}$/.test(code)){notice.textContent='Enter six letters or numbers.';return}
   find.disabled=true;notice.textContent='Finding your class…';
   try{
    const rows=await MQC_API.pictureList(code);
    if(id!==version)return;
    if(!rows?.length){notice.textContent='Check your code or ask your teacher to open the class.';return}
    if(box.checked)try{localStorage.setItem('mqRoom',code)}catch{}
    roster(code,rows);
   }catch{if(id===version)notice.textContent='Could not find your class. Check your connection and try again.'}
   finally{find.disabled=false}
  },'route green');
  input.onkeydown=e=>{if(e.key==='Enter')find.click()};
 }
 function roster(code,rows){
  screen('Find your name!',()=>room(code));
  expiry=setTimeout(home,90000);
  const grid=add(start,'div','','names');
  for(const row of rows)button(grid,avatars[row.avatar]+'\n'+row.name,()=>choose(code,rows,row));
 }
 function choose(code,rows,row){
  screen('Tap your three secret pictures in order.',()=>roster(code,rows));
  expiry=setTimeout(home,90000);
  add(start,'strong',avatars[row.avatar]+' '+row.name);
  const dots=add(start,'p','○ ○ ○','dots'),grid=add(start,'div','','symbols');
  let pin='';
  icons.forEach((icon,i)=>{
   const b=button(grid,icon,()=>{if(pin.length<3){pin+=i.toString(16);dots.textContent='● '.repeat(pin.length)+'○ '.repeat(3-pin.length)}});
   b.setAttribute('aria-label',labels[i]);
  });
  button(start,'Clear',()=>{pin='';dots.textContent='○ ○ ○'},'minor');
  button(start,"Let’s Go!",async()=>{
   if(pin.length!==3){notice.textContent='Choose three pictures.';return}
   clearTimeout(expiry);start.inert=true;el('guestPractice').disabled=true;
   el('loginCode').value=code;
   try{await login('student',{tag:row.tag,pin})}
   finally{
    start.inert=false;el('guestPractice').disabled=false;
    if(profile)home();
    else{choose(code,rows,row);notice.textContent='Try again or ask your teacher. Five misses pause sign-in for 15 minutes.'}
   }
  },'route green');
 }
 const forgot=notice.previousElementSibling;if(forgot?.textContent==='Forgot password?')el('traditional').append(forgot);
 home();
 const panel=add(el('teacherView'),'details','','local-report pictureAdmin');
 el('classCodeDisplay').closest('.class-code-box').after(panel);
 add(panel,'summary','Classroom Sign-In Management');
 const body=add(panel,'div');
 let generation=0;
 function reset(){
  generation++;body.replaceChildren();panel.open=false;home();
 }
 new MutationObserver(reset).observe(el('classCodeDisplay'),{childList:true});
 el('logout').addEventListener('click',reset);
 panel.ontoggle=()=>{if(panel.open)manage();else{generation++;body.replaceChildren()}};
 async function manage(action='view',row,avatar){
  const owner=profile,id=++generation;
  if(owner?.role!=='teacher')return;
  const code=owner.classCode;
  body.textContent='Loading…';
  const current=()=>id===generation&&owner===profile;
  try{
   const result=await MQC_API.pictureManage({action,code,id:row?.id,avatar});
   if(!current())return;
   body.replaceChildren();
   if(result.pin){
    const card=add(body,'div','','secretCard');
    add(card,'h3','Math Quest Caribbean');
    add(card,'p',code+' • '+avatars[avatar]+' '+row.name);
    add(card,'p',Array.from(result.pin,x=>icons[parseInt(x,16)]).join('  '),'dots');
    add(card,'small','Keep your pictures secret. Repeated pictures are OK.');
    button(body,'Print private card',()=>{if(card.isConnected)window.print()});
    button(body,'Hide card',()=>manage());
    setTimeout(()=>{if(current())card.remove()},120000);
    add(body,'p','Print now. This card disappears after two minutes. To replace it, reset the pictures.');
   }
   const open=Date.parse(result.closes)>Date.now();
   add(body,'p',open?'Open until '+new Date(result.closes).toLocaleTimeString():'Roster closed');
   button(body,'Open for 60 minutes',()=>manage('open'));
   button(body,'Close now',()=>manage('close'));
   add(body,'p','Only issue cards for approved classroom nicknames. Anyone with the code can see those nicknames during the lesson. Closing stops new sign-ins.');
   for(const r of result.rows){
    const line=add(body,'div','','pupilLine');add(line,'strong',r.name);
    if(!r.eligible){add(line,'span','Email sign-in');continue}
    const pick=add(line,'select');pick.setAttribute('aria-label','Avatar for '+r.name);
    avatars.forEach((v,i)=>add(pick,'option',v).value=i);
    pick.value=r.avatar??result.rows.indexOf(r)%avatars.length;
    button(line,r.avatar==null?'Issue pictures':'Reset pictures',()=>{
     if(r.avatar==null||confirm('Replace the private card for '+r.name+'?'))manage('issue',r,Number(pick.value));
    });
    if(r.avatar!=null)button(line,'Remove card',()=>{if(confirm('Disable picture sign-in for '+r.name+'?'))manage('remove',r)});
   }
   add(body,'h4','Register classroom nicknames');
   add(body,'p','One nickname per line, 3–24 letters, numbers, underscores or hyphens. Avoid full names. Each gets a random password. Use the password reset tool for typed sign-in.');
   const names=add(body,'textarea');names.setAttribute('aria-label','New nicknames');names.rows=4;
   const log=add(body,'div');log.role='status';
   body.inert=false;button(body,'Register pupils',async()=>{
    const list=[...new Set(names.value.trim().split(/\s+/))];
    if(list.some(x=>!/^[-_a-z0-9]{3,24}$/i.test(x))){log.textContent='Check the nickname format.';return}
    if(!confirm('Register '+list.length+' pupils in '+code+'?'))return;
    body.inert=true;log.replaceChildren();
    try{
     for(const name of list){
      if(!current())break;
      try{await MQC_API.createPupil({name,code,password:crypto.randomUUID()+'Aa1!'});add(log,'p',name+' enrolled')}
      catch(e){add(log,'p',name+' — '+e.message)}
     }
     button(log,'Refresh class list',()=>manage());
    }finally{body.inert=false}
   });
  }catch(e){if(current())body.textContent=e.message}
 }
});
