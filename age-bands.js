"use strict";
/* Three age-responsive interfaces: K–2 (early), Grades 3–4 (middle), Grades 5–6 (upper).
   Scored rounds stay at 20 questions because the server marks exactly 20. */
window.MQAge=(()=>{
 const $=id=>document.getElementById(id);
 const BANDS={early:{lengths:[5,10,20],suggested:10},middle:{lengths:[10,15,20],suggested:15},upper:{lengths:[15,20],suggested:20}};
 const band=()=>{const i=$('grade').selectedIndex;return i<=2?'early':i<=4?'middle':'upper'};
 const signedIn=()=>typeof profile!=='undefined'&&!!profile;
 const chosen={};
 const key=()=>band()+(signedIn()?':in':':guest');
 const roundLength=()=>chosen[key()]||(signedIn()?20:BANDS[band()].suggested);

 const row=document.createElement('label');row.className='grade-label';row.textContent='Questions in a game round ';
 const select=document.createElement('select');select.id='roundLength';row.append(select);
 function sync(){
  document.body.dataset.age=band();
  select.replaceChildren(...BANDS[band()].lengths.map(n=>new Option(n+(signedIn()?(n<20?' (quick practice, not saved)':' (saved)'):''),n)));
  select.value=roundLength();
 }
 select.onchange=()=>{chosen[key()]=Number(select.value);selectRound()};

 // Spoken questions for K–2, with a switch that is remembered on this device.
 let voice=true;try{voice=localStorage.getItem('mqc-voice')!=='off'}catch{}
 const canSpeak=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);
 function speak(text){
  if(!canSpeak||!text)return;
  speechSynthesis.cancel();
  const line=new SpeechSynthesisUtterance(text.replaceAll('×',' times ').replaceAll('÷',' divided by ').replaceAll('−',' minus '));
  line.lang='en-GB';line.rate=.85;speechSynthesis.speak(line);
 }
 const toggle=document.createElement('button');toggle.type='button';toggle.className='secondary-button mq-voice';
 const label=()=>{toggle.textContent=voice?'🔊 Voice on':'🔇 Voice off';toggle.setAttribute('aria-pressed',String(voice))};
 toggle.onclick=()=>{voice=!voice;try{localStorage.setItem('mqc-voice',voice?'on':'off')}catch{}label();if(voice)speak($('question').textContent);else speechSynthesis.cancel()};
 label();

 document.addEventListener('DOMContentLoaded',()=>{
  $('grade').closest('label').after(row);
  if(canSpeak)$('bankStatus').before(toggle);
  $('grade').addEventListener('change',sync);
  new MutationObserver(sync).observe($('workspace'),{attributes:true,subtree:false,attributeFilter:['class']});
  // Read a new question only when the pupil can see it.
  new MutationObserver(()=>setTimeout(()=>{
   if(voice&&band()==='early'&&$('question').offsetParent)speak($('question').textContent);
  })).observe($('question'),{childList:true});
  document.addEventListener('mq:section-change',()=>{sync();if(window.speechSynthesis)speechSynthesis.cancel()});
  sync();
 });
 return {band,roundLength,sync};
})();
