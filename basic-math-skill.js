/* Timed Basic Math Skill: original practice inspired by user-supplied worksheet types. */
(function(){
"use strict";
const el=id=>document.getElementById(id),rand=(a,b)=>Math.floor(Math.random()*(b-a+1))+a,choose=a=>a[rand(0,a.length-1)];
let qs=[],i=0,correct=0,wrong=0,active=false,locked=true,deadline=0,timer=null,nextTimer=null,log=[];
function stopClocks(){clearInterval(timer);clearTimeout(nextTimer);timer=null;nextTimer=null;}
function question(){
 const cat=el("basicCategory").value;
 const mode=cat==="mixed"?choose(["multiply","divide","add","subtract","patterns","families"]):cat;
 const table=Number(el("basicTable").value)||rand(2,12);
 const make=(prompt,answer,why,topic)=>({prompt,answer,why,topic});
 if(mode==="multiply"){const b=rand(1,12);return make(table+" × "+b+" = ?",table*b,table+" × "+b+" = "+(table*b)+".","Multiplication tables");}
 if(mode==="divide"){const b=rand(1,12),product=table*b;return rand(0,1)?make(product+" ÷ "+table+" = ?",b,product+" ÷ "+table+" = "+b+".","Division facts"):make(product+" ÷ "+b+" = ?",table,product+" ÷ "+b+" = "+table+".","Alternative division facts");}
 if(mode==="add"||mode==="subtract"){
  const max=Number(el("basicSum").value),a=rand(0,max),b=rand(0,max-a),sum=a+b;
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
function status(){el("basicQuestionNumber").textContent=(i+1)+" / "+qs.length;el("basicScore").textContent=correct+" correct";el("basicMissed").textContent=wrong+" missed";}
function show(){
 stopClocks();
 if(i>=qs.length){finish();return;}
 active=true;locked=false;const q=qs[i];el("basicPrompt").textContent=window.MQC_formatNumberGroups(q.prompt);el("basicTopic").textContent=q.topic;el("basicFeedback").textContent="";el("basicFeedback").className="basic-feedback";
 el("basicInput").value="";el("basicInput").disabled=false;el("basicSubmit").disabled=false;el("basicTimer").textContent="10.0 s";el("basicTimerFill").style.width="100%";status();
 deadline=performance.now()+10000;el("basicInput").focus({preventScroll:true});
 timer=setInterval(()=>{if(!active||locked)return;const remain=Math.max(0,deadline-performance.now());el("basicTimer").textContent=(remain/1000).toFixed(1)+" s";el("basicTimerFill").style.width=(remain/100)+"%";if(remain<=0)grade(null,true);},40);
}
function grade(value,expired){
 if(!active||locked)return;
 if(performance.now()>=deadline){expired=true;value=null;}
 locked=true;const q=qs[i],ok=!expired&&Number.isFinite(value)&&value===q.answer;
 if(ok)correct++;else wrong++;
window.dispatchEvent(new CustomEvent("mq:avatar-react",{detail:{type:ok?"correct":"incorrect",source:"basic-math-skill.js"}}));
 log.push({q:q.prompt,a:q.answer,value:value,ok:ok,expired:!!expired});
 el("basicFeedback").textContent=(ok?"✅ Correct! ":expired?"⏱ Time is up. ":"Not quite. ")+window.MQC_formatNumberGroups(q.why);el("basicFeedback").className="basic-feedback "+(ok?"basic-good":"basic-try");
 el("basicInput").disabled=true;el("basicSubmit").disabled=true;el("basicTimerFill").style.width="0%";el("basicTimer").textContent="0.0 s";stopClocks();status();i++;nextTimer=setTimeout(show,950);
}
function finish(){
 active=false;locked=true;stopClocks();el("basicPlay").hidden=true;el("basicResults").hidden=false;el("basicStart").disabled=false;el("basicStart").textContent="Play another round";
 el("basicFinishSummary").textContent="Score: "+correct+" / "+qs.length+" ("+Math.round(correct/qs.length*100)+"%). Incorrect or timed out: "+wrong+".";
 const list=el("basicReview");list.replaceChildren();log.forEach(x=>{const li=document.createElement("li");li.textContent=(x.ok?"✓ ":"✗ ")+x.q+" Answer: "+x.a+(x.expired?" (time expired)":x.ok?"":" (you entered "+(x.value===null?"nothing":x.value)+")");li.textContent=window.MQC_formatNumberGroups(li.textContent);list.append(li);});
}
function stop(){active=false;locked=true;stopClocks();el("basicPlay").hidden=true;el("basicResults").hidden=true;el("basicStart").disabled=false;el("basicStart").textContent="Start ten-second challenge";}
function start(){
 stopClocks();const total=Number(el("basicCount").value),seen=new Set();qs=[];
 for(let tries=0;qs.length<total&&tries<total*50;tries++){const q=question();if(seen.has(q.prompt))continue;seen.add(q.prompt);qs.push(q);}
 while(qs.length<total)qs.push(question());
 i=0;correct=0;wrong=0;log=[];el("basicPlay").hidden=false;el("basicResults").hidden=true;el("basicStart").disabled=true;show();
}
function init(){
 if(!el("basicStart"))return;
 el("basicStart").addEventListener("click",start);el("basicStop").addEventListener("click",stop);
 el("basicSubmit").addEventListener("click",()=>{const v=el("basicInput").value.trim();if(!/^\d+$/.test(v)){el("basicFeedback").textContent="Enter a whole number.";return;}grade(Number(v),false);});
 el("basicInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();el("basicSubmit").click();}});
 el("basicCategory").addEventListener("change",()=>{const c=el("basicCategory").value;el("basicTableRow").hidden=!["multiply","divide","mixed"].includes(c);el("basicSumRow").hidden=!["add","subtract","mixed"].includes(c);if(active)stop();});
 ["basicTable","basicSum","basicCount"].forEach(id=>el(id).addEventListener("change",()=>{if(active)stop();}));
}
document.addEventListener("DOMContentLoaded",init);
})();