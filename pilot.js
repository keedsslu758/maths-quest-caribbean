'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const el=id=>document.getElementById(id);
 const role=el('accountRole');
 function switchRole(){
  const teacher=role.value==='teacher', pupil=role.value==='class';
  el('loginEmail').hidden=document.querySelector('label[for=loginEmail]').hidden=pupil;
  el('signIn').textContent='Sign in';
  for(const [id,hidden] of [['authAction',pupil],['loginCode',teacher]]){
   el(id).hidden=document.querySelector('label[for="'+id+'"]').hidden=hidden;
  }
  el('authAction').value='signin';el('authAction').onchange();
  for(const id of ['loginName','loginPassword','loginCode','loginEmail','loginNotice'])el(id).value='';
  el('loginNotice').textContent='';
  document.querySelector('label[for=loginName]').textContent=pupil?'Nickname':'Display name for new profiles';
  el('roleHelp').textContent=pupil?'Use the nickname and six-character code from your teacher.':
   teacher?'New teachers need approval before setting up a class. Contact keedsslu@gmail.com from your registered email.':
   'Use your account email. Leave the class code empty for individual practice.';
 }
 el('authAction').onchange=()=>{const create=el('authAction').value==='signup';el('signIn').textContent=create?'Create account':'Sign in';el('loginPassword').autocomplete=create?'new-password':'current-password'};
 role.onchange=switchRole;
 el('logout').addEventListener('click',()=>{role.value='class';switchRole()});
 switchRole();
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
 const speech=window.speechSynthesis;
 const stop=()=>speech.cancel();
 for(const id of ['next','advNext','logout','basicStop','grade'])el(id)?.addEventListener('click',stop);
 document.addEventListener('mq:section-change',stop);
 for(const [prompt,choices] of [['question','answers'],['basicPrompt','reasonChoices'],['advQuestion','advChoices'],['discoveryQuestion','discoveryAnswers'],['cpeaPrompt','cpeaChoices']]){
  const p=el(prompt);if(!p)continue;
  const read=document.createElement('button');
  read.type='button';read.className='secondary-button';read.textContent='🔊 Read aloud';
  // Use one button: replace the toolbar's own Read aloud when it already exists.
  const own=[...((p.closest('.question-pair')||p.parentElement).querySelectorAll('.mq-tools button'))].find(b=>b.textContent.includes('Read aloud'));
  if(own){read.classList.add(...own.classList);own.replaceWith(read)}else p.after(read);
  new MutationObserver(stop).observe(p,{childList:true,characterData:true,subtree:true});
  read.onclick=()=>{
   if(speech.speaking||speech.pending){stop();return}
   const text=[p.innerText,prompt==='question'?el('questionVisual').querySelector('div')?.innerText:'',el(choices)?.innerText].filter(Boolean).join('. ')
    .replace(/(\d) (?=\d{3}\b)/g,'$1').replaceAll('×',' times ').replaceAll('÷',' divided by ').replaceAll('−',' minus ').replaceAll('+',' plus ').replaceAll('=',' equals ').replaceAll('□',' blank ').replaceAll('\n','. ');
   const line=new SpeechSynthesisUtterance(text);line.lang='en-GB';line.rate=.85;speech.speak(line);
  };
 }
});
