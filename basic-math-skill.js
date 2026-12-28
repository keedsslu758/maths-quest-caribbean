/* Timed Basic Math Skill: original practice inspired by user-supplied worksheet types. */
(function(){
"use strict";
const el=id=>document.getElementById(id),rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a,choose=a=>a[rand(0,a.length-1)];
let qs=[],i=0,correct=0,wrong=0,active=false,locked=true,deadline=0,timer=null,nextTimer=null,log=[];
function stopClocks(){clearInterval(timer);clearTimeout(nextTimer);timer=null;nextTimer=null;}
let started,practice,level;
function question(){
 if(practice==='Reasoning'){
  const a=rand(5,9),b=rand(11-a,9),gap=10-a,left=b-gap;
  return {prompt:a+' + '+b+' = ?',answer:a+b,topic:'Make ten',a,b,gap,left,why:a+' + '+gap+' = 10, then 10 + '+left+' = '+(a+b)+'.'};
 }
 const cat=el("basicCategory").value;
 const mode=cat==="mixed"&&["K","1","2"].includes(level)?choose(["add","subtract"]):cat==="mixed"?choose(["multiply","divide","add","subtract","patterns","families"]):cat;
 const table=Number(el("basicTable").value)||rand(2,12);
 const make=(prompt,answer,why,topic)=>({prompt,answer,why,topic});
 if(mode==="multiply"){const b=rand(1,12);return make(table+" × "+b+" = ?",table*b,table+" × "+b+" = "+(table*b)+".","Multiplication tables");}
 if(mode==="divide"){const b=rand(1,12),product=table*b;return rand(0,1)?make(product+" ÷ "+table+" = ?",b,product+" ÷ "+table+" = "+b+".","Division facts"):make(product+" ÷ "+b+" = ?",table,product+" ÷ "+b+" = "+table+".","Alternative division facts");}
 if(mode==="add"||mode==="subtract"){
  const max=level==="K"?9:Number(el("basicSum").value),a=rand(0,max),b=rand(0,max-a),sum=a+b;
  if(mode==="add")return rand(0,1)?make(a+" + □ = "+sum,b,a+" + "+b+" = "+sum+".","Addition fact family"):make(a+" + "+b+" = ?",sum,a+" + "+b+" = "+sum+".","Addition fact family");
  return rand(0,1)?make(sum+" − □ = "+a,b,sum+" − "+b+" = "+a+".","Subtraction fact family"):make(sum+" − "+a+" = ?",b,sum+" − "+a+" = "+b+".","Subtraction fact family");
 }
 if(mode==="families"){
  const a=rand(2,12),b=rand(2,12),p=a*b,v=rand(0,3);
  if(v===0)return make(a+" × □ = "+p,b,a+" × "+b+" = "+p+".","Multiplication fact family");
  if(v===1)return make("□ × "+a+" = "+p,b,b+" × "+a+" = "+p+".","Multiplication fact family");
  if(v===2)return make(p+" ÷ "+a+" = ?",b,p+" ÷ "+a+" = "+b+".","Division fact family");
  return make(p+" ÷ □ = "+a,b,p+" ÷ "+b+" = "+a+".","Division fact family");
 }
 const d=rand(1,8)*(rand(0,1)?1:-1),start=d>0?rand(1,55):rand(Math.abs(d)*5+3,78);
 const seq=Array.from({length:4},(_,j)=>start+j*d);
 const ans=start+4*d;
 return make(seq.join(", ")+", ?",ans,"Change by "+d+" each time.","Growing or shrinking patterns");
}
function explainFact(q,value){
 const match=q.prompt.match(/^(\d+) ([+−×÷]) (\d+) = \?$/);
 if(!match)return q.why;
 const a=Number(match[1]),b=Number(match[3]);
 switch(match[2]){
  case '+':
   if(a%10+b%10>=10){
    const gap=10-a%10;
    return (value===q.answer-10?'Check the extra ten. ':'')+'Make a ten first: '+a+' + '+gap+' = '+(a+gap)+'. Then add '+(b-gap)+' to get '+q.answer+'.';
   }
   return q.why+' Check: '+q.answer+' − '+b+' = '+a+'.';
  case '−':return q.why+' Add back to check: '+q.answer+' + '+b+' = '+a+'.';
  case '×':return (value===a+b?'Count equal groups. ':'')+a+' groups of '+b+' make '+q.answer+'. Check: '+q.answer+' ÷ '+a+' = '+b+'.';
  case '÷':return q.why+' Multiply to check: '+q.answer+' × '+b+' = '+a+'.';
 }
 return q.why;
}
function status(){el("basicQuestionNumber").textContent=(i+1)+" / "+qs.length;el("basicScore").textContent=correct+" correct";el("basicMissed").textContent=wrong+" missed";}
function show(){
 stopClocks();
 if(i>=qs.length){finish();return;}
 active=true;locked=false;const q=qs[i];el("basicPrompt").dataset.reference=MQRef.generated(level,"BS",q.prompt);el("basicPrompt").textContent=window.MQC_formatNumberGroups(q.prompt);el("basicTopic").textContent=q.topic;el("basicFeedback").textContent="";el("basicFeedback").className="basic-feedback";
 const input=el('basicInput');
 const offsets=[-1,1,-2,2,-10,10].filter(d=>q.answer+d>=0 && (level!=='K'||q.answer+d<=9));
 const choices=[q.answer];
 while(choices.length<(level==='K'?3:4))choices.push(q.answer+offsets.splice(rand(0,offsets.length-1),1)[0]);
 for(let j=choices.length-1;j>0;j--){
  const k=rand(0,j);[choices[j],choices[k]]=[choices[k],choices[j]];
 }
 input.replaceChildren(new Option('Choose an answer',''),...choices.map(x=>new Option(String(x),String(x))));
 el("basicInput").value="";el("basicInput").disabled=false;el("basicSubmit").disabled=false;el("basicTimer").textContent="10.0 s";el("basicTimerFill").style.width="100%";status();
 el('reasonChoices').replaceChildren();
 const art=typeof MQPictures!=='undefined'?MQPictures:null;

 if(['K','1','2','3'].includes(level)&&!/[×÷−□]/.test(q.prompt)&&!window.MQBook?.model(q.prompt)){
 const div=document.createElement('div');
 const numbers=q.prompt.match(/\d+/g).map(Number);
 if(art&&numbers.every(n=>n<=10)&&numbers.length<=2){
  art.draw(div,numbers.map(n=>({key:'counter',label:String(n),marks:'●'.repeat(n)})));
 }else{
  div.textContent=numbers.map(n=>n<10?String(n):n+' = '+Math.floor(n/10)+' tens + '+n%10+' ones').join('   •   ');
 }
 el('reasonChoices').append(div);
 }
 if(practice!=='Timed'){
 deadline=Infinity;el('basicTimer').textContent='Untimed';el('basicInput').focus({preventScroll:true});return;
 }
 deadline=performance.now()+10000;el("basicInput").focus({preventScroll:true});
 timer=setInterval(()=>{if(!active||locked)return;const remain=Math.max(0,deadline-performance.now());el("basicTimer").textContent=(remain/1000).toFixed(1)+" s";el("basicTimerFill").style.width=(remain/100)+"%";if(remain<=0)grade(null,true);},40);
}
function grade(value,expired,reason){
 if(!active||locked)return;
 if(performance.now()>=deadline){expired=true;value=null;}
 const q=qs[i];
 if(practice==='Reasoning'&&reason===undefined){
 el('basicInput').disabled=el('basicSubmit').disabled=true;
 el('basicFeedback').textContent='Which explanation makes ten and keeps the same total?';
 for(const d of (rand(0,1)?[0,1,-1]:rand(0,1)?[1,0,-1]:[-1,1,0])){
 const b=document.createElement('button');b.type='button';
 b.textContent='I split '+q.b+' into '+q.gap+' and '+(q.left+d)+'. I make ten, then add '+(q.left+d)+'.';
 b.onclick=()=>{el('reasonChoices').replaceChildren();grade(value,false,d===0)};el('reasonChoices').append(b);
 }
 return;
 }
 locked=true;const ok=reason!==false&&!expired&&Number.isFinite(value)&&value===q.answer;
 if(ok)correct++;else wrong++;
window.dispatchEvent(new CustomEvent("mq:avatar-react",{detail:{type:ok?"correct":"incorrect",source:"basic-math-skill.js"}}));
 const reasonText=ok?q.why:explainFact(q,value);
 log.push({reference:el("basicPrompt").dataset.reference,why:reasonText,q:q.prompt,a:q.answer,value:value,ok:ok,expired:!!expired});
 el("basicFeedback").textContent=(ok?"✅ Correct! ":expired?"⏱ Time is up. ":"Not quite. ")+window.MQC_formatNumberGroups(reasonText);el("basicFeedback").className="basic-feedback "+(ok?"basic-good":"basic-try");
 el("basicInput").disabled=true;el("basicSubmit").disabled=true;el("basicTimerFill").style.width="0%";el("basicTimer").textContent=practice==="Timed"?"0.0 s":"Untimed";stopClocks();status();i++;nextTimer=setTimeout(show,practice==="Reasoning"?3000:950);
}
function finish(){
 const seconds=Math.round((performance.now()-started)/1000);
 mqSave(practice==='Timed'?'Fluency':practice,practice+' · '+qs[0].topic,correct,qs.length,{grade:level,seconds,badge:practice==='Reasoning'&&correct>=qs.length*.8?'Reasoning':null});
 active=false;locked=true;stopClocks();el("basicPlay").hidden=true;el("basicResults").hidden=false;el("basicStart").disabled=false;el("basicStart").textContent="Play another round";
 el("basicFinishSummary").textContent="Score: "+correct+" / "+qs.length+" ("+Math.round(correct/qs.length*100)+"%). Missed: "+wrong+" · "+seconds+" seconds.";
 const list=el("basicReview");list.replaceChildren();log.forEach(x=>{const li=document.createElement("li");li.textContent=(x.ok?"✓ ":"✗ ")+x.q+" Answer: "+x.a+(x.expired?" (time expired)":x.ok?"":" (you chose "+(x.value===null?"nothing":x.value)+")");if(!x.ok)li.textContent+=" · "+x.why;li.textContent=window.MQC_formatNumberGroups(li.textContent);MQRef.show(li,x.reference);list.append(li);});
}
function stop(){active=false;locked=true;stopClocks();el("basicPlay").hidden=true;el("basicResults").hidden=true;el("basicStart").disabled=false;el("basicStart").textContent="Start practice";}
function start(){
 started=performance.now();level=el('skillGrade').value;practice=el('skillMode').value;
 if(['K','1','2'].includes(level)&&practice==='Timed')practice='Fluency';
 stopClocks();const total=Number(el("basicCount").value),seen=new Set();qs=[];
 for(let tries=0;qs.length<total&&tries<total*50;tries++){const q=question();if(seen.has(q.prompt))continue;seen.add(q.prompt);qs.push(q);}
 // A single multiplication table has only twelve facts. End at the unique
 // pool size rather than silently padding 20- or 30-item rounds with repeats.
 if(!qs.length)return;
 i=0;correct=0;wrong=0;log=[];el("basicPlay").hidden=false;el("basicResults").hidden=true;el("basicStart").disabled=true;show();
}
function init(){
 if(!el("basicStart"))return;
 el('basicPrompt').insertAdjacentHTML('afterend','<div id="reasonChoices"></div>');
 function configure(){
 stop();const young=['K','1','2'].includes(el('skillGrade').value),m=el('skillMode');
 const cat=el('basicCategory'),k=el('skillGrade').value==='K';
 for(const o of cat.options)o.hidden=o.disabled=young&&!['add','subtract','mixed'].includes(o.value);
 if(cat.selectedOptions[0]?.disabled)cat.value='mixed';
 el('basicTableRow').hidden=young;
 el('basicSumRow').hidden=k;
 m.options[1].disabled=m.options[1].hidden=k;
 if(k)m.value='Fluency';
 m.options[2].hidden=m.options[2].disabled=young;
 if(young&&m.value==='Timed')m.value='Fluency';
 el('basicCategory').disabled=m.value==='Reasoning';
 }
 configure();
 el('skillGrade').onchange=el('skillMode').onchange=configure;
 el('grade').addEventListener('change',()=>{el('skillGrade').value=gradeCode(el('grade').value);configure()});
 el('basicCount').insertAdjacentHTML('afterend','<small>Short skill sets end when all different questions have been used.</small>');
 el("basicStart").addEventListener("click",start);el("basicStop").addEventListener("click",stop);
 el("basicSubmit").addEventListener("click",()=>{const v=el("basicInput").value.trim();if(!/^\d+$/.test(v)){el("basicFeedback").textContent="Choose an answer.";return;}grade(Number(v),false);});
 el("basicInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();el("basicSubmit").click();}});
 el("basicCategory").addEventListener("change",()=>{const c=el("basicCategory").value;el("basicTableRow").hidden=["K","1","2"].includes(el("skillGrade").value)||!["multiply","divide","mixed"].includes(c);el("basicSumRow").hidden=el("skillGrade").value==="K"||!["add","subtract","mixed"].includes(c);if(active)stop();});
 ["basicTable","basicSum","basicCount"].forEach(id=>el(id).addEventListener("change",()=>{if(active)stop();}));
}
if(["interactive","complete"].includes(document.readyState))init();else document.addEventListener("DOMContentLoaded",init);
})();