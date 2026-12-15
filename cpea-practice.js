"use strict";
(() => {
 const labels={number:"Number Sense",measurement:"Understanding Measurement",geometry:"Geometric Thinking",data:"Data Handling"};
 const state={questions:[],sources:{},items:[],pos:0,correct:0,answered:false};
 const $=id=>document.getElementById(id);
 const set=(id,value)=>{$(id).textContent=value};
 const shuffle=(arr)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const matching=()=>state.questions.filter(q=>{
  const strand=$("cpeaStrand").value,year=$("cpeaYear").value,query=$("cpeaSearch").value.toLowerCase().trim();
  return (strand==="all"||q.strand===strand)&&(year==="all"||String(state.sources[q.sourceCode].year)===year)&&(!query||(q.question+" "+q.topic+" "+state.sources[q.sourceCode].title).toLowerCase().includes(query));
 });
 function progress(n,total){$("cpeaProgress").style.width=(100*n/total)+"%";$("cpeaProgressBar").setAttribute("aria-valuenow",String(Math.round(100*n/total)))}
 function render(){
  const q=state.items[state.pos];if(!q){finish();return}
  const s=state.sources[q.sourceCode];state.answered=false;
  $("cpeaQuiz").hidden=false;$("cpeaNext").hidden=true;
  set("cpeaQuestionMeta","Question "+(state.pos+1)+" of "+state.items.length+" · "+labels[q.strand]+" · "+q.topic);
  set("cpeaPrompt",q.question);
  set("cpeaSource",s.title+" · Original question "+q.originalQuestion+(q.adapted?" · Adapted for click-to-answer practice":""));
  set("cpeaAdaptation",q.adapted?"Adapted question: the original paper used written working, diagrams, or a different answer format.":"");
  set("cpeaScore",state.correct+" / "+state.pos+" correct");progress(state.pos,state.items.length);
  $("cpeaFeedback").replaceChildren();
  const choices=$("cpeaChoices");choices.replaceChildren();
  q.options.forEach((answer,i)=>{
    const b=document.createElement("button");b.type="button";b.className="cpea-option";b.textContent=String.fromCharCode(65+i)+". "+answer;
    b.addEventListener("click",()=>choose(i));choices.append(b);
  });
 }
 function choose(i){
  if(state.answered)return;const q=state.items[state.pos],correct=i===q.answer;
  state.answered=true;if(correct)state.correct++;
  for(const [index,b] of [...$("cpeaChoices").children].entries()){
   b.disabled=true;if(index===q.answer)b.classList.add("is-correct");
   if(index===i&&!correct)b.classList.add("is-incorrect");
  }
  const output=$("cpeaFeedback");output.replaceChildren();
  const verdict=document.createElement("strong");verdict.className=correct?"cpea-result-good":"cpea-result-wrong";
  verdict.textContent=correct?"Correct!":"Not quite — the correct choice is "+String.fromCharCode(65+q.answer)+".";
  const expl=document.createElement("p");expl.textContent=q.explanation||"Review this topic.";
  output.append(verdict,expl);
  set("cpeaScore",state.correct+" / "+(state.pos+1)+" correct");progress(state.pos+1,state.items.length);
  $("cpeaNext").hidden=false;$("cpeaNext").textContent=state.pos===state.items.length-1?"See my results":"Next question";
 }
 function finish(){
  $("cpeaNext").hidden=true;$("cpeaChoices").replaceChildren();$("cpeaFeedback").replaceChildren();
  set("cpeaQuestionMeta","CPEA Practice · Completed");set("cpeaPrompt","Practice round complete!");
  set("cpeaSource","Select a strand or year and start a new round.");
  set("cpeaAdaptation","");
  set("cpeaScore",state.correct+" / "+state.items.length+" correct · "+Math.round(100*state.correct/state.items.length)+"%");
  set("cpeaStatus","Round complete. Your result is not stored in the class dashboard.");
 }
 function start(){
  const filtered=matching();if(!filtered.length){
   $("cpeaQuiz").hidden=true;set("cpeaStatus","No questions match these filters. Choose another strand or year.");return;
  }
  const limit=$("cpeaLength").value==="all"?filtered.length:Number($("cpeaLength").value)||20;
  state.items=shuffle(filtered).slice(0,limit);state.pos=0;state.correct=0;
  set("cpeaStatus",filtered.length+" matching questions · "+state.items.length+" selected for this round.");
  render();
 }
 async function init(){
  if(!$("cpeaPractice"))return;
  const controls=["cpeaStrand","cpeaYear","cpeaLength","cpeaSearch","cpeaStart"];
  controls.forEach(id=>$(id).disabled=true);set("cpeaStatus","Loading past-paper practice…");
  try{
   const resp=await fetch("data/cpea-practice.json?v=1",{cache:"no-cache"});
   if(!resp.ok)throw Error("Question bank unavailable (HTTP "+resp.status+").");
   const bank=await resp.json();if(!bank.sources||!Array.isArray(bank.questions)||!bank.questions.length)throw Error("Invalid question bank.");
   const valid=q=>labels[q.strand]&&bank.sources[q.sourceCode]&&Array.isArray(q.options)&&q.options.length===4&&new Set(q.options).size===4&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<=3;
   if(!bank.questions.every(valid))throw Error("The question bank contains an invalid item.");
   state.questions=bank.questions;state.sources=bank.sources;
   const years=[...new Set(bank.questions.map(q=>bank.sources[q.sourceCode].year))].sort((a,b)=>b-a);
   years.forEach(year=>{const opt=document.createElement("option");opt.value=year;opt.textContent=year;$("cpeaYear").append(opt)});
   controls.forEach(id=>$(id).disabled=false);
   $("cpeaStart").addEventListener("click",start);
   $("cpeaNext").addEventListener("click",()=>{if(!state.answered)return;state.pos++;render()});
   for(const id of ["cpeaStrand","cpeaYear","cpeaLength","cpeaSearch"]){
    $(id).addEventListener(id==="cpeaSearch"?"input":"change",()=>set("cpeaStatus",matching().length+" matching questions. Start a new practice round to use these filters."));
   }
   start();
  }catch(err){set("cpeaStatus","Unable to load CPEA Practice: "+err.message);$("cpeaQuiz").hidden=true;}
 }
 document.addEventListener("DOMContentLoaded",init);
})();