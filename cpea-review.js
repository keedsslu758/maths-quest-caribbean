'use strict';
// CPEA Review Questions: original three-option items. Rounds are marked in the browser and are not saved.
document.addEventListener('DOMContentLoaded',()=>{
 const el=id=>document.getElementById(id);
 let bank=[],round=[],index=0,score=0;
 const status=text=>{el('reviewStatus').textContent=text};
 function matches(){
  const strand=el('reviewStrand').value,grade=el('reviewGrade').value;
  return bank.filter(q=>(strand==='all'||q.strand===strand)&&(grade==='all'||q.grade===grade));
 }
 function count(){status(matches().length+' questions available.');el('reviewQuiz').hidden=true}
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
  const q=round[index],buttons=[...el('reviewChoices').children],right=choice===q.answer;
  if(right)score++;
  buttons.forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.classList.add('is-correct');else if(i===choice)b.classList.add('is-incorrect')});
  el('reviewScore').textContent='Score: '+score;
  el('reviewFeedback').textContent=(right?'Correct. ':'Not quite. The answer is '+'ABC'[q.answer]+'. ')+q.explanation;
  el('reviewNext').textContent=index+1<round.length?'Next question':'Finish round';
  el('reviewNext').hidden=false;
 }
 el('reviewStart').onclick=()=>{
  round=matches();
  for(let i=round.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[round[i],round[j]]=[round[j],round[i]]}
  if(el('reviewLength').value!=='all')round=round.slice(0,Number(el('reviewLength').value));
  index=score=0;el('reviewQuiz').hidden=false;status('');show();
 };
 el('reviewNext').onclick=()=>{
  if(++index<round.length){show();return}
  el('reviewQuiz').hidden=true;status('Round complete: '+score+' out of '+round.length+'.');
 };
 for(const id of ['reviewStrand','reviewGrade'])el(id).onchange=count;
 fetch('data/cpea-review.json?v=mathstems1').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(data=>{
  bank=data;el('reviewStart').disabled=false;count();
 }).catch(()=>status('The questions could not be loaded. Please refresh the page.'));
});
