/* Advanced Challenge: 150 deterministic original practice questions, Grades 5–6.
   Student practice scores. Standard Practice is deliberately unchanged. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
const limit={number:25,measurement:20,geometry:15,data:15};
const names={number:"Number Sense",measurement:"Understanding Measurement",geometry:"Geometric Thinking",data:"Data Handling"};
const all=[];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let round=[],n=0,score=0,wrong=0,selected=false;
function start(){const g=$("grade").value.replace("Grade ",""),s=$("advStrand").value;if(!["5","6"].includes(g))return;const recent=new Set(round.map(q=>q.id));round=shuffle(all.filter(q=>q.grade===g&&q.strand===s)).sort((a,b)=>Number(recent.has(a.id))-Number(recent.has(b.id))).slice(0,Math.min(20,limit[s])).map(q=>MQPractice.options(q));n=0;score=0;wrong=0;$("advResults").hidden=true;$("advGame").hidden=false;render();}
function render(){if(n>=round.length){finish();return;}const q=round[n];selected=false;$("advQuestion").dataset.reference=MQRef.advanced(q);$("advProgress").textContent="Question "+(n+1)+" of "+round.length;$("advQuestion").textContent=q.question;window.MQBook?.bind($("advQuestion"),q);MQPictures.banner($("advQuestion"),q.question);$("advTopic").textContent=q.topic;$("advScore").textContent=score+" correct";$("advFeedback").textContent="";$("advExplanation").textContent="";$("advNext").disabled=true;$("advChoices").replaceChildren();q.options.forEach((option,i)=>{const b=document.createElement("button");b.className="answer";b.type="button";b.textContent=String.fromCharCode(65+i)+". "+option;b.onclick=()=>answer(i);$("advChoices").append(b);});}
function answer(i){if(selected)return;selected=true;const q=round[n],correct=i===q.answer;if(correct)score++;else wrong++;
window.dispatchEvent(new CustomEvent("mq:avatar-react",{detail:{type:correct?"correct":"incorrect",source:"advanced-challenge.js"}}));[...$("advChoices").children].forEach((b,j)=>{b.disabled=true;if(j===q.answer)b.classList.add("correct");if(j===i&&!correct)b.classList.add("wrong");});$("advScore").textContent=score+" correct";$("advFeedback").textContent=correct?"Correct!":"Try learning from the explanation below.";$("advExplanation").textContent=correct?q.explanation:(window.MQTeaching?.explain(q,q.explanation,q.options[i])||q.explanation);$("advNext").disabled=false;}
function finish(){$("advGame").hidden=true;$("advResults").hidden=false;$("advResultText").textContent="You scored "+score+" of "+round.length+" ("+Math.round(score/round.length*100)+"%). Practice score · unverified.";mqSave('Advanced','Advanced Challenge · '+names[round[0].strand],score,round.length,{grade:round[0].grade});}
function init(){if(!$("advMode"))return;
 let serial=0;
 async function openChallenge(){
  const g=$('grade').value.replace('Grade ',''),area=$('advStrand').value;
  if(!['5','6'].includes(g)||!Object.hasOwn(limit,area))return;
  const ticket=++serial;
  $('advStart').disabled=true;$('advLoadNotice').textContent='Loading '+names[area]+'…';
  try{
   const data=await MQSets.read('data/advanced/grade'+g+'-'+area+'.json?v=mathstems1',data=>
    data.questions?.length===limit[area]&&data.questions.every(q=>q.grade===g&&q.strand===area&&q.options.length===3&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length));
   if(ticket!==serial||$('grade').value!=='Grade '+g||$('advStrand').value!==area)return;
   all.splice(0,all.length,...data.questions.map(window.MQC_formatQuestion));
   $('advLoadNotice').textContent=all.length+' questions ready.';start();
  }catch{
   if(ticket===serial)$('advLoadNotice').textContent='Could not load this challenge. Select Start to retry.';
  }finally{if(ticket===serial)$('advStart').disabled=false}
 }
 $('advStart').disabled=false;
 const refresh=()=>{const valid=/^Grade [56]$/.test($("grade").value);$("advMode").disabled=!valid;if(!valid&&$("advMode").checked){$("advStandard").checked=true;toggle();}$("advGradeHelp").hidden=valid;document.querySelector(".advance-mode-choice").hidden=!valid;};
 const toggle=()=>{const use=$("advMode").checked;document.querySelector(".practice-panel").classList.toggle("hidden",use);$("advanceChallengePanel").classList.toggle("hidden",!use);$("advStrand").value=document.querySelector(".strand.active")?.dataset.strand||"number";$("advGame").hidden=true;$("advResults").hidden=true;};
 $("grade").addEventListener("change",refresh);$("advMode").onchange=toggle;$("advStandard").onchange=toggle;$("advStart").onclick=openChallenge;$("advNext").onclick=()=>{n++;render()};$("advRestart").onclick=openChallenge;
 document.querySelectorAll(".strand").forEach(b=>b.addEventListener("click",()=>{if($("advMode").checked){$("advStrand").value=b.dataset.strand;$("advGame").hidden=true;$("advResults").hidden=true;}}));
 refresh();toggle();
}
document.addEventListener("DOMContentLoaded",init);
window.MQC_ADVANCED_QUESTION_COUNT=all.length;
})();
