"use strict";
/* Paid CPEA Practice — question delivery and final score are verified by Supabase. */
(() => {
 const labels={number:"Number Sense",measurement:"Understanding Measurement",geometry:"Geometric Thinking",data:"Data Handling"};
 const state={questions:[],items:[],pos:0,correct:0,answered:false,answers:[],paid:false,loading:false,strand:"all",submitting:false};
 const $=id=>document.getElementById(id);
 const set=(id,value)=>{$(id).textContent=window.MQC_formatNumberGroups(value);};
 const shuffle=values=>{const a=values.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 let timer,deadline,mode,completed,key,record;
 const code=q=>window.cpeaCandidates?.[q.topic]||"Unassigned";
 function historyText(){
   set("examHistory",record.marks.length+" bookmarks · Revisit: "+(record.weak.join(", ")||"none yet")+" · Latest first: "+(record.scores.join(" | ")||"no completed rounds"));
   try{(MQC_API.hasSession()?localStorage:sessionStorage).setItem(key,JSON.stringify(record));}catch{}
 }
 function prepare(){
   key="mqc-exam-"+(MQC_API.hasSession()?MQC_API.accountId()||crypto.randomUUID():"guest");
   record={marks:[],weak:[],scores:[]};
   try{record=JSON.parse((MQC_API.hasSession()?localStorage:sessionStorage).getItem(key))||record;}catch{}
   historyText();
   for(const [id,values] of [["examTopic",state.questions.map(q=>q.topic)],["examCode",state.questions.map(code)]]){
     $(id).replaceChildren(new Option("All",""));
     for(const v of [...new Set(values)].sort())$(id).add(new Option(v,v));
   }
 }
 function selected(q){
   const list=$("examList").value;
   return (!$("examTopic").value||q.topic===$("examTopic").value)&&
    (!$("examCode").value||code(q)===$("examCode").value)&&
    (!list||(list==="marks"?record.marks.includes(q.id):record.weak.includes(q.topic)));
 }
 function markLabel(){
   set("examMark",record.marks.includes(state.items[state.pos].id)?"Remove bookmark":"Bookmark");
 }
 function tick(){
   const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
   set("examClock",Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" remaining ");
   if(!left&&!completed){
     for(const q of state.items.slice(state.answers.length))state.answers.push({id:q.id,choice:-1});
     finish();
   }
 }
 function review(){
   const topics=new Map(), panel=$("examReview");
   panel.replaceChildren();
   function add(parent,tag,text){
     const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
   }
   add(panel,"h3","Review your answers");
   state.items.forEach((q,i)=>{
     const pick=q.original.indexOf(state.answers[i].choice),ok=pick===q.answer;
     topics.set(q.topic,ok&&(topics.get(q.topic)??true));
     const row=add(panel,"details","");
     add(row,"summary",(i+1)+". "+q.topic+" · "+(ok?"Correct":pick<0?"Blank":"Review"));
     add(row,"p",q.question);
     if(q.illustration)renderCpeaIllustration(q.illustration,add(row,"div",""));
     add(row,"p","Your answer: "+(q.options[pick]??"Blank"));
     add(row,"p","Working: "+q.explanation);
     add(row,"strong","Answer: "+q.options[q.answer]);
   });
   record.weak=[...new Set([...record.weak,...topics.keys()])].filter(t=>!topics.get(t));
   record.scores.unshift(new Date().toLocaleDateString()+" "+mode+" "+state.correct+"/"+state.items.length+" ("+Math.round(100*state.correct/state.items.length)+"%)");
   record.scores.length=Math.min(record.scores.length,12);
   historyText();
 }
 function examInit(){
   $("examMode").onchange=()=>controls(state.paid&&!state.submitting);
   $("examMark").onclick=()=>{
     const id=state.items[state.pos].id;
     record.marks=record.marks.includes(id)?record.marks.filter(x=>x!==id):[...record.marks,id];
     markLabel();historyText();
   };
   $("examPrint").onclick=()=>{
     const page=window.open("","_blank");
     if(!page){set("cpeaStatus","Allow pop-ups to print your answer sheet.");return;}
     const doc=page.document;
     doc.title="Math Quest Caribbean · CPEA answer sheet";
     doc.body.innerHTML="<h2>Math Quest Caribbean · CPEA</h2><p>Name ______________________ Date __________</p><div style='columns:2;font:16px/2 monospace'></div>";
     state.items.forEach((q,i)=>{
       const row=doc.createElement("div");
       row.textContent=(i+1)+".   "+["A","B","C","D"].slice(0,q.options.length).join("    ");
       doc.querySelector("div").append(row);
     });
     page.print();
   };
 }
 const controlIds=["examMode","examTopic","examCode","examList","cpeaStrand","cpeaYear","cpeaPaper","cpeaLength","cpeaSearch","cpeaStart"];
 function controls(active){controlIds.forEach(id=>{$(id).disabled=!active;});$("examMinutes").disabled=!active||$("examMode").value==="practice";}
 function matching(){
  const strand=$("cpeaStrand").value,year=$("cpeaYear").value,paper=$("cpeaPaper").value,keyword=$("cpeaSearch").value.trim().toLocaleLowerCase();
  return state.questions.filter(q=>selected(q)&&(strand==="all"||q.strand===strand)&&(year==="all"||String(q.sourceYear)===year)&&(paper==="all"||q.sourceTitle===paper)&&(!keyword||(q.question+" "+q.topic+" "+q.sourceTitle).toLocaleLowerCase().includes(keyword)));
 }
 function progress(n,total){
  $("cpeaProgress").style.width=(100*n/total)+"%";
  $("cpeaProgressBar").setAttribute("aria-valuenow",String(Math.round(100*n/total)));
 }
 function render(){
  const q=state.items[state.pos];if(!q){finish();return;}
  state.answered=false;markLabel();
  $("cpeaQuiz").hidden=false;$("cpeaNext").hidden=true;
  set("cpeaQuestionMeta","Question "+(state.pos+1)+" of "+state.items.length+" · "+labels[q.strand]+" · "+q.topic+(window.cpeaCandidates?.[q.topic]?" · Topic candidate "+window.cpeaCandidates[q.topic]:" · Standard pending review"));
  set("cpeaPrompt",q.question);window.MQBook?.bind($("cpeaPrompt"),q);MQPictures.banner($("cpeaPrompt"),q.question);
  set("cpeaSource",q.sourceTitle+" · Original question "+q.sourceQuestion+(q.adapted?" · Adapted for online practice":""));
  set("cpeaAdaptation",q.adapted?"Adapted question: the source paper used written working, a diagram or a different response format.":"");
  set("cpeaScore",deadline?state.pos+" answered":state.correct+" / "+state.pos+" correct");
  progress(state.pos,state.items.length);
  $("cpeaFeedback").replaceChildren();
  if(typeof renderCpeaIllustration==="function")renderCpeaIllustration(q.illustration,$("cpeaFigure"));
  const holder=$("cpeaChoices");holder.replaceChildren();
  q.options.forEach((text,i)=>{
   const button=document.createElement("button");button.type="button";button.className="cpea-option";
   button.textContent=window.MQC_formatNumberGroups(String.fromCharCode(65+i)+". "+text);
   button.addEventListener("click",()=>choose(i));
   holder.append(button);
  });
 }
 function choose(choice){
  if(completed)return;
  if(deadline&&Date.now()>=deadline){tick();return;}
  if(state.answered||state.submitting||!state.paid)return;
  const q=state.items[state.pos],correct=choice===q.answer;
  state.answered=true;state.answers.push({id:q.id,choice:q.original[choice]});
  if(correct)state.correct++;
  if(deadline){
    for(const b of $("cpeaChoices").children)b.disabled=true;
    if(state.answers.length===state.items.length)finish();else{state.pos++;render();}
    return;
  }
window.dispatchEvent(new CustomEvent("mq:avatar-react",{detail:{type:correct?"correct":"incorrect",source:"cpea-practice.js"}}));
  for(const [i,b] of [...$("cpeaChoices").children].entries()){
   b.disabled=true;
   if(i===q.answer)b.classList.add("is-correct");
   if(i===choice&&!correct)b.classList.add("is-incorrect");
  }
  const box=$("cpeaFeedback");box.replaceChildren();
  const verdict=document.createElement("strong");verdict.className=correct?"cpea-result-good":"cpea-result-wrong";
  verdict.textContent=correct?"Correct!":"The correct choice is "+String.fromCharCode(65+q.answer)+".";
  const explanation=document.createElement("p");explanation.textContent=window.MQC_formatNumberGroups(q.explanation||"Review this topic.");
  box.append(verdict,explanation);
  set("cpeaScore",state.correct+" / "+(state.pos+1)+" correct");
  progress(state.pos+1,state.items.length);
  $("cpeaNext").hidden=false;$("cpeaNext").textContent=state.pos===state.items.length-1?"Save and view results":"Next question";
 }
 async function finish(){
  if(state.submitting||!state.answers.length)return;
  clearInterval(timer);deadline=0;completed=true;
  $("examTools").hidden=true;progress(state.items.length,state.items.length);
  state.answers[0].mode=mode;
  state.submitting=true;$("cpeaNext").hidden=true;controls(false);
  if(!MQC_API.hasSession()){
   // Free guest pilot: feedback and results remain local to this browser session.
   $("cpeaChoices").replaceChildren();$("cpeaFeedback").replaceChildren();
   if(typeof renderCpeaIllustration==="function")renderCpeaIllustration(null,$("cpeaFigure"));
   set("cpeaQuestionMeta","CPEA Practice · Pilot round complete");
   MQPictures.banner($("cpeaPrompt"),"");set("cpeaPrompt","Practice round complete!");
   set("cpeaSource","Sign in as a student to save future CPEA Practice scores for teacher reporting.");
   set("cpeaAdaptation","");
   set("cpeaScore",state.correct+" / "+state.items.length+" correct · "+Math.round(state.correct*100/state.items.length)+"%");
   set("cpeaStatus","Free guest pilot round complete. The score was not saved; start another round to continue.");
   review();state.submitting=false;controls(state.paid);
   return;
  }
  set("cpeaStatus","Verifying and saving your CPEA Practice score securely…");
  try{
   const result=await MQC_API.cpeaSubmit(state.strand,state.answers);
   $("cpeaChoices").replaceChildren();$("cpeaFeedback").replaceChildren();
   if(typeof renderCpeaIllustration==="function")renderCpeaIllustration(null,$("cpeaFigure"));
   set("cpeaQuestionMeta","CPEA Practice · Round complete");
   MQPictures.banner($("cpeaPrompt"),"");set("cpeaPrompt","Practice round complete!");
   set("cpeaSource","Your results have been securely saved. Your teacher can view them in the class dashboard.");
   set("cpeaAdaptation","");
   set("cpeaScore",result.correct+" / "+result.total+" correct · "+result.percent+"%");
   set("cpeaStatus","Saved successfully. Select Start new practice round to continue.");
   review();
   window.MQC_CPEA.onSaved?.().catch(console.warn);
  }catch(error){
   set("cpeaStatus","Could not save your results: "+error.message+". Select Retry save.");
   $("cpeaNext").hidden=false;$("cpeaNext").textContent="Retry save";
  }finally{state.submitting=false;controls(state.paid);}
 }
 function start(){
  if(!state.paid){set("cpeaStatus","CPEA Practice is unavailable until pilot or paid access is enabled.");return;}
  mode=$("examMode").value;
  const minutes=$("examMinutes").valueAsNumber;
  if(mode!=="practice"&&(!Number.isInteger(minutes)||minutes<1||minutes>180)){set("cpeaStatus","Choose 1 to 180 whole minutes.");return;}
  const list=mode==="mock"?state.questions:matching();
  if(mode==="mock"&&(list.length<50||Object.keys(labels).some(k=>!list.some(q=>q.strand===k)))){set("cpeaStatus","A mixed mock is unavailable.");return;}
  $("examReview").replaceChildren();$("examTools").hidden=true;
  if(!list.length){$("cpeaQuiz").hidden=true;set("cpeaStatus","No questions match these filters. Choose another strand or year.");return;}
  const count=$("cpeaLength").value==="all"?list.length:Number($("cpeaLength").value)||20;
  const previous=new Set(state.items.map(q=>q.id));
  const pool=shuffle(list).sort((a,b)=>Number(previous.has(a.id))-Number(previous.has(b.id)));
  let chosen=pool.slice(0,count);
  if(mode==="mock"){
    const groups=Object.keys(labels).map(k=>pool.filter(q=>q.strand===k));
    chosen=[];
    while(chosen.length<50)for(const group of groups)if(group.length&&chosen.length<50)chosen.push(group.pop());
    chosen=shuffle(chosen);
  }
  state.items=chosen.map(q=>q.illustration||q.diagram||q.figure||q.image||q.visual?
    {...q,original:q.options.map((_,i)=>i)}:MQPractice.options(q));state.pos=0;state.correct=0;state.answers=[];state.answered=false;
  completed=false;$("examTools").hidden=false;
  set("examClock","");
  if(mode!=="practice"){
    controls(false);deadline=Date.now()+minutes*60000;timer=setInterval(tick,500);tick();
  }
  state.strand=mode==="mock"?"all":$("cpeaStrand").value;
  set("cpeaStatus",list.length+" matching questions · "+state.items.length+" selected for this round.");
  render();
 }
 function showAccessMode(isPilot){
  const price=$("annualPricing");
  if(price)price.hidden=isPilot;
  const badge=$("cpeaAccessBadge");
  if(badge)badge.textContent=isPilot?"Free pilot access":"Paid membership";
  const intro=$("cpeaAccessIntro");
  if(intro)intro.textContent=isPilot
   ? "CPEA Practice is open to everyone free of charge during the pilot test. No payment or sign-in is required to practise. Sign in to save completed scores and allow teachers to monitor progress. Questions are grouped by the four OECS math strands. Click A–C or A–D to answer."
   : "CPEA Practice requires an active, verified Student, Teacher or School subscription. Sign in to access the questions and save results; click A–C or A–D to answer.";
  const foot=$("cpeaAccessFootnote");
  if(foot)foot.textContent=isPilot
   ? "Visitors can practise without registering; guest scores are not saved. Signed-in students’ scores are saved and visible to their class teacher. Every teacher account is limited to 35 enrolled students."
   : "CPEA Practice requires a verified subscription. Scores from completed signed-in assessments are saved for the student's teacher. Each teacher account is limited to 35 enrolled students.";
 }
 function reset(){
  clearInterval(timer);deadline=0;completed=true;
  $("examTools").hidden=true;$("examReview").replaceChildren();set("examHistory","");
  $("examMode").value="practice";$("examList").value="";
  state.questions=[];state.items=[];state.answers=[];state.paid=false;state.submitting=false;
  controls(false);$("cpeaQuiz").hidden=true;
  if($("cpeaFigure"))$("cpeaFigure").hidden=true;
  set("cpeaStatus","Checking CPEA Practice availability…");
 }
 async function refresh(){
  if(state.loading)return;
  reset();
  state.loading=true;set("cpeaStatus","Checking CPEA Practice access…");
  try{
   const pilot=await MQC_API.cpeaPilotEnabled();
   if(typeof pilot!=='boolean')throw Error('Access status unavailable.');
   showAccessMode(pilot);
   set('pilotNotice',pilot?'Free CPEA practice ends 1 January 2027 at midnight, Saint Lucia time. Use test accounts and made-up names.':'CPEA Practice requires membership.');
   const entitled=await MQC_API.cpeaEntitled();
   if(!entitled){set("cpeaStatus","Access is unavailable for this account. Check your membership or contact your teacher.");return;}
   const questions=await MQC_API.cpeaQuestions();
   if(!Array.isArray(questions)||!questions.length)throw Error("No questions available.");
   if(!questions.every(q=>labels[q.strand]&&Array.isArray(q.options)&&(q.options.length===3||q.options.length===4)&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length))throw Error("Invalid question data.");
   state.questions=questions.map(window.MQC_formatQuestion);state.paid=true;
   $("cpeaYear").replaceChildren();
   const all=document.createElement("option");all.value="all";all.textContent="All years";$("cpeaYear").append(all);
   $("cpeaPaper").replaceChildren();
   const allPapers=document.createElement("option");allPapers.value="all";allPapers.textContent="All uploaded papers";$("cpeaPaper").append(allPapers);
   [...new Set(questions.map(q=>q.sourceTitle))].sort((a,b)=>a.localeCompare(b)).forEach(name=>{
     const option=document.createElement("option");option.value=name;option.textContent=name;$("cpeaPaper").append(option);
   });
   [...new Set(questions.map(q=>q.sourceYear))].sort((a,b)=>b-a).forEach(y=>{
    const o=document.createElement("option");o.value=String(y);o.textContent=Number(y)===0?"Undated paper":String(y);$("cpeaYear").append(o);
   });
   prepare();controls(true);start();
   }catch(error){
   set('cpeaStatus','Could not load CPEA Practice. Check your connection. ');
   const retry=document.createElement('button');retry.textContent='Retry access';retry.onclick=refresh;
   $('cpeaStatus').append(retry);
  }
  finally{state.loading=false;}
 }
 function init(){
  if(!$("cpeaPractice"))return;
  examInit();window.MQC_CPEA={refresh,reset,onSaved:async()=>{if(typeof dashboard==="function"&&typeof profile!=="undefined"&&profile)await dashboard();}};
  $("cpeaStart").addEventListener("click",start);
  $("cpeaNext").addEventListener("click",()=>{if(completed){if(!$("cpeaNext").hidden)finish();return;}if(!state.answered)return;if(state.pos===state.items.length-1)finish();else{state.pos++;render();}});
  for(const id of ["examTopic","examCode","examList","cpeaStrand","cpeaYear","cpeaPaper","cpeaLength","cpeaSearch"]){
   $(id).addEventListener(id==="cpeaSearch"?"input":"change",()=>{
    if(state.paid)set("cpeaStatus",$("examMode").value==="mock"?"Full mock uses all four strands.":matching().length+" matching questions. Select Start new practice round.");
   });
  }
  reset();refresh();
 }
 document.addEventListener("DOMContentLoaded",init);
})();