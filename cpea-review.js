'use strict';
// CPEA Review Questions: original three-option items. Rounds are marked in the browser and are not saved.
document.addEventListener('DOMContentLoaded',()=>{
 const el=id=>document.getElementById(id);
 let bank=[],round=[],index=0,score=0;
 const status=text=>{el('reviewStatus').textContent=text};
 let access='',generation=0;
 function permitted(){
  return access && access===window.mqReviewGrade && window.mqSection==='review';
 }
 function matches(){
  if(!permitted())return [];
  const strand=el('reviewStrand').value,grade=access==='preview'?el('reviewGrade').value:access;
  return bank.filter(q=>(strand==='all'||q.strand===strand)&&(grade==='all'||q.grade===grade));
 }
 function count(){el('reviewStart').disabled=!matches().length;status(matches().length+' questions available.');el('reviewQuiz').hidden=true}
 function show(){
  const q=round[index];
  el('reviewMeta').textContent='Question '+(index+1)+' of '+round.length+' · Grade '+q.grade+' · '+q.strand+': '+q.substrand;
  MQRef.show(el('reviewMeta'),MQRef.review(q));
  el('reviewScore').textContent='Score: '+score;
  el('reviewPrompt').textContent=q.question;
  el('reviewFeedback').textContent='';
  // Diagrams are our own static SVG markup from data/cpea-review.json.
  const figure=el('reviewFigure');figure.hidden=!q.figure;figure.innerHTML=q.figure||'';
  if(q.figure)figure.setAttribute('aria-label',q.alt);
  el('reviewNext').hidden=true;
  el('reviewChoices').replaceChildren(...q.options.map((option,i)=>{
   const b=document.createElement('button');b.type='button';b.className='cpea-option';b.textContent='ABC'[i]+'. '+option;
   b.onclick=()=>answer(i);return b;
  }));
 }
 function answer(choice){
  if(!permitted()||!round[index])return;
  const q=round[index],buttons=[...el('reviewChoices').children],right=choice===q.answer;
  if(right)score++;
  buttons.forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.classList.add('is-correct');else if(i===choice)b.classList.add('is-incorrect')});
  el('reviewScore').textContent='Score: '+score;
  el('reviewFeedback').textContent=(right?'Correct. ':'Not quite. The answer is '+'ABC'[q.answer]+'. ')+q.explanation;
  el('reviewNext').textContent=index+1<round.length?'Next question':'Finish round';
  el('reviewNext').hidden=false;
 }
 el('reviewStart').onclick=()=>{
  round=matches();if(!round.length)return;
  for(let i=round.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[round[i],round[j]]=[round[j],round[i]]}
  if(el('reviewLength').value!=='all')round=round.slice(0,Number(el('reviewLength').value));
  index=score=0;el('reviewQuiz').hidden=false;status('');show();
 };
 el('reviewNext').onclick=()=>{
  if(!permitted()||!round.length)return;
  if(++index<round.length){show();return}
  el('reviewQuiz').hidden=true;status('Round complete: '+score+' out of '+round.length+'.');
 };
 for(const id of ['reviewStrand','reviewGrade'])el(id).onchange=count;
 document.addEventListener('mq:review-access',async event=>{
  const next=event.detail;
  if(next===access)return;
  access=next;
  const ticket=++generation;
  bank=[];round=[];index=score=0;
  el('reviewStart').disabled=true;
  el('reviewQuiz').hidden=true;
  for(const id of ['reviewMeta','reviewScore','reviewPrompt','reviewChoices','reviewFeedback','reviewFigure'])el(id).replaceChildren();
  status('');
  if(!permitted())return;
  const selector=el('reviewGrade');
  selector.disabled=access!=='preview';
  selector.value=selector.disabled?access:'all';
  status('Loading questions…');
  try{
   const response=await fetch('data/cpea-review.json?v=mathstems1');
   if(!response.ok)throw Error();
   const data=await response.json();
   if(ticket!==generation||!permitted())return;
   bank=data.filter(q=>['5','6'].includes(q.grade)&&(access==='preview'||access===q.grade));
   count();
  }catch{
   if(ticket===generation)status('Questions could not load. Reopen CPEA Review to retry.');
  }
 });
});
