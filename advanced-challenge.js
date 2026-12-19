/* Advance Challenge: 150 deterministic original practice questions, Grades 5–6.
   Pilot-only session scores. Standard Practice is deliberately unchanged. */
(()=>{"use strict";
const $=id=>document.getElementById(id);
const limit={number:25,measurement:20,geometry:15,data:15};
const names={number:"Number Sense",measurement:"Understanding Measurement",geometry:"Geometric Thinking",data:"Data Handling"};
const all=[];
function add(g,s,i,question,correct,explanation,topic){
 if(!Number.isInteger(correct)||correct<0)throw Error("Invalid "+g+s+i);
 const options=[correct,correct+4+i%5,correct+12+i%6,Math.max(0,correct-5-i%3)];
 while(new Set(options).size<4)options[3]+=2;
 const rot=(i+g)%4,ordered=options.slice(rot).concat(options.slice(0,rot));
 all.push(window.MQC_formatQuestion({id:"ADV-"+g+"-"+s+"-"+(i+1),grade:String(g),strand:s,topic,question,options:ordered.map(String),answer:ordered.indexOf(correct),explanation,bloomLevel:["Apply","Analyse","Evaluate"][i%3],difficulty:"Advanced"}));
}
for(const g of [5,6])for(const s of Object.keys(limit))for(let i=0;i<limit[s];i++){
 const k=Math.floor(i/5),t=i%5,z=g-5;
 if(s==="number"){
  if(t===0){const v=120*(2+k+z)+k+2;add(g,s,i,"A number lies between "+(v-9)+" and "+(v+10)+". It leaves remainder "+(k+2)+" when divided by 8, 10 and 12. Find it.",v,"Subtracting "+(k+2)+" gives a multiple of 120, divisible by 8, 10 and 12.","Remainder clues");}
  if(t===1){const a=4+k+z,b=5+k+z,T=2*a+3*b;add(g,s,i,T+" pupils sit at full desks. "+a+" desks seat 2 pupils each; all remaining desks seat 3. How many three-seat desks are full?",b,"("+T+" − "+(2*a)+") ÷ 3 = "+b+".","Grouping reasoning");}
  if(t===2){const x=15+3*k+7*z,b=4+k+z,m=3+k,Y=(x+b)*m-b;add(g,s,i,"A secret number is increased by "+b+", multiplied by "+m+", then reduced by "+b+". The result is "+Y+". Find the original number.",x,"Undo the operations: ("+Y+" + "+b+") ÷ "+m+" − "+b+" = "+x+".","Reverse operations");}
  if(t===3){const a=11+4*k+7*z,u=2+k,v=4+k+z,seq=[a,a+u,a+u+v,a+2*u+v],ans=a+2*u+2*v;add(g,s,i,"Find the next number in "+seq.join(", ")+", __. The steps alternate.",ans,"The steps alternate +"+u+" and +"+v+"; next is "+ans+".","Alternating patterns");}
  if(t===4){const a=5+k+z,b=7+k+z,c=3+k+z,ans=a*b+c;add(g,s,i,"A community group gives away "+a+" full baskets of "+b+" mangoes each and keeps "+c+" extra mangoes. If it began with "+ans+" mangoes, how many mangoes did it give away?",a*b,a+" × "+b+" = "+(a*b)+" mangoes; the "+c+" kept mangoes are not given away.","Two-step quantity reasoning");}
 }
 if(s==="measurement"){
  if(t===0){const a=12+6*k+13*z,b=a+6;const gcd=(x,y)=>y?gcd(y,x%y):x,ans=a*b/gcd(a,b);add(g,s,i,"Two buses leave a terminal together and return every "+a+" and "+b+" minutes respectively. After how many minutes do they next leave together?",ans,"The least common multiple of "+a+" and "+b+" is "+ans+".","Time cycles");}
  if(t===1){const l=12+2*k+11*z,w=8+k+7*z,p=1+k%2,ans=(l+2*p)*(w+2*p)-l*w;add(g,s,i,"A "+l+" m by "+w+" m garden has a path "+p+" m wide built outside all four sides. What is the area of the path in square metres?",ans,"Outer area "+((l+2*p)*(w+2*p))+" minus "+(l*w)+" = "+ans+".","Composite area");}
  if(t===2){const L=5+2*k+2*z,used=1000+500*k,ans=(L*1000-used)/500;add(g,s,i,"A "+L+"-litre container is full. "+used+" mL is poured out. How many complete 500-mL bottles can be filled from the rest?",ans,"("+L*1000+" − "+used+") ÷ 500 = "+ans+".","Capacity conversion");}
  if(t===3){const p=12+4*k+3*z,q=3+k,pay=150+50*z,ans=pay-p*q;add(g,s,i,"At a school book fair, "+q+" books cost EC$"+p+" each. A buyer pays EC$"+pay+". What change in EC dollars is owed?",ans,pay+" − "+q+" × "+p+" = "+ans+".","Money reasoning");}
  if(t===4){const a=4+k+z,b=6+k+z,p=2+k,ans=a*b-p;add(g,s,i,a+" cartons weigh "+b+" kg each with packaging. Removing "+p+" kg of total packaging leaves how many kilograms?",ans,a+" × "+b+" − "+p+" = "+ans+".","Mass reasoning");}
 }
 if(s==="geometry"){
  if(t===0){const w=8+2*k+4*z,l=13+3*k+5*z,P=2*(w+l);add(g,s,i,"A rectangle has perimeter "+P+" m and width "+w+" m. What is its length in metres?",l,P+" ÷ 2 − "+w+" = "+l+".","Reverse perimeter");}
  if(t===1){const a=4+k+z,ans=a**3-(a-2)**3;add(g,s,i,"A solid "+a+" × "+a+" × "+a+" array of unit cubes is painted on every outside face. How many unit cubes have paint on them?",ans,a**3+" total cubes minus "+(a-2)**3+" inner cubes = "+ans+".","Spatial visualisation");}
  if(t===2){const a=45+6*k+8*z,b=65+4*k+5*z,ans=180-a-b;add(g,s,i,"Two triangle angles are "+a+"° and "+b+"°. Find the third angle in degrees.",ans,"180 − "+a+" − "+b+" = "+ans+".","Angle deduction");}
  if(t===3){const a=9+2*k+3*z,P=6*a,ans=4*a;add(g,s,i,"A regular hexagonal garden has perimeter "+P+" cm on a model. Two sides need no fencing because they meet a wall. How many centimetres of fencing are needed for the other four sides?",ans,"Each side is "+a+" cm, so four sides require "+ans+" cm.","Polygon deduction");}
  if(t===4){const l=9+3*k+4*z,w=7+k+2*z,c=2+k,ans=l*w-c*c;add(g,s,i,"From a "+l+" cm by "+w+" cm rectangle, a "+c+" cm by "+c+" cm square is cut out. What area remains in square centimetres?",ans,l*w+" − "+c*c+" = "+ans+".","Composite shapes");}
 }
 if(s==="data"){
  if(t===0){const a=16+3*k+4*z,v=[a,a+4,a+8,a+12],missing=a+6,total=v.reduce((x,y)=>x+y,0)+missing;add(g,s,i,"Five classes collected "+total+" bottles. Four collected "+v.join(", ")+". How many did the fifth collect?",missing,total+" − "+(total-missing)+" = "+missing+".","Missing frequency");}
  if(t===1){const a=10+3*k+4*z,v=[a,a+4,a+8,a+12],ans=a+6,target=ans+2,missing=target*5-v.reduce((x,y)=>x+y,0);add(g,s,i,"The mean of five survey counts is "+target+". Four counts are "+v.join(", ")+". What is the missing fifth count?",missing,"Total required is "+(target*5)+". Subtract known total "+v.reduce((x,y)=>x+y,0)+" to get "+missing+".","Reverse mean from data");}
  if(t===2){const a=34+5*k+8*z,b=16+3*k+4*z,c=23+2*k+4*z,ans=b+c-a;add(g,s,i,"A school survey recorded "+a+" votes for cricket, "+b+" for football and "+c+" for netball. How many more votes did football and netball together receive than cricket?",ans,b+" + "+c+" − "+a+" = "+ans+".","Combining chart categories");}
  if(t===3){const total=60+10*k+20*z,ans=3*total/5;add(g,s,i,"Two-fifths of "+total+" pupils chose cocoa tea. How many chose other drinks?",ans,"Three-fifths of "+total+" = "+ans+".","Fractional survey data");}
  if(t===4){const a=8+2*k+4*z,seq=[a+9,a,a+12,a+3,a+6],ans=a+6;add(g,s,i,"A library recorded "+seq.join(", ")+" visits on five days, in that order. After arranging the values, what is the median?",ans,"Arrange the values in increasing order; the middle value is "+ans+".","Ordering data to find median");}
 }
}
if(all.length!==150)throw Error("Expected 150 questions");
for(const q of all)if(q.options.length!==4||new Set(q.options).size!==4||q.answer<0)throw Error("Invalid options "+q.id);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let round=[],n=0,score=0,wrong=0,selected=false;
function start(){const g=$("grade").value.replace("Grade ",""),s=$("advStrand").value;if(!["5","6"].includes(g))return;round=shuffle(all.filter(q=>q.grade===g&&q.strand===s)).slice(0,Math.min(20,limit[s]));n=0;score=0;wrong=0;$("advResults").hidden=true;$("advGame").hidden=false;render();}
function render(){if(n>=round.length){finish();return;}const q=round[n];selected=false;$("advProgress").textContent="Question "+(n+1)+" of "+round.length+" • "+q.bloomLevel;$("advQuestion").textContent=q.question;$("advTopic").textContent=q.topic;$("advScore").textContent=score+" correct";$("advFeedback").textContent="";$("advExplanation").textContent="";$("advNext").disabled=true;$("advChoices").replaceChildren();q.options.forEach((option,i)=>{const b=document.createElement("button");b.className="answer";b.type="button";b.textContent=String.fromCharCode(65+i)+". "+option;b.onclick=()=>answer(i);$("advChoices").append(b);});}
function answer(i){if(selected)return;selected=true;const q=round[n],correct=i===q.answer;if(correct)score++;else wrong++;
window.dispatchEvent(new CustomEvent("mq:avatar-react",{detail:{type:correct?"correct":"incorrect",source:"advanced-challenge.js"}}));[...$("advChoices").children].forEach((b,j)=>{b.disabled=true;if(j===q.answer)b.classList.add("correct");if(j===i&&!correct)b.classList.add("wrong");});$("advScore").textContent=score+" correct";$("advFeedback").textContent=correct?"Correct!":"Try learning from the explanation below.";$("advExplanation").textContent=q.explanation;$("advNext").disabled=false;}
function finish(){$("advGame").hidden=true;$("advResults").hidden=false;$("advResultText").textContent="You scored "+score+" of "+round.length+" ("+Math.round(score/round.length*100)+"%). Your results are local to this session and are not recorded in teacher reports.";}
function init(){if(!$("advMode"))return;
 $("advStart").disabled=true;
 const files=["5","6"].flatMap(g=>["number","measurement","geometry","data"].map(strand=>"data/advanced/grade"+g+"-"+strand+".json"));
 Promise.all(files.map(async path=>{const response=await fetch(path+"?v=pilot-1",{cache:"no-cache"});if(!response.ok)throw Error(path+" returned "+response.status);return response.json();}))
 .then(banks=>{const questions=banks.flatMap(b=>b.questions||[]);if(questions.length!==150)throw Error("Expected 150 advanced questions");for(const q of questions){if(!["5","6"].includes(q.grade)||q.answer<0||q.answer>=q.options.length)throw Error("Invalid question bank item");}all.splice(0,all.length,...questions.map(window.MQC_formatQuestion));$("advLoadNotice").textContent="150 advanced questions available. Choose a strand to begin.";$("advStart").disabled=false;})
 .catch(error=>{$("advLoadNotice").textContent="Using local fallback questions; review the advanced bank files. "+error.message;$("advStart").disabled=false;});

 const refresh=()=>{const valid=/^Grade [56]$/.test($("grade").value);$("advMode").disabled=!valid;if(!valid&&$("advMode").checked){$("advStandard").checked=true;toggle();}$("advGradeHelp").hidden=valid;};
 const toggle=()=>{const use=$("advMode").checked;document.querySelector(".practice-panel").classList.toggle("hidden",use);$("advanceChallengePanel").classList.toggle("hidden",!use);$("advStrand").value=document.querySelector(".strand.active")?.dataset.strand||"number";$("advGame").hidden=true;$("advResults").hidden=true;};
 $("grade").addEventListener("change",refresh);$("advMode").onchange=toggle;$("advStandard").onchange=toggle;$("advStart").onclick=start;$("advNext").onclick=()=>{n++;render()};$("advRestart").onclick=start;
 document.querySelectorAll(".strand").forEach(b=>b.addEventListener("click",()=>{if($("advMode").checked){$("advStrand").value=b.dataset.strand;$("advGame").hidden=true;$("advResults").hidden=true;}}));
 refresh();toggle();
}
document.addEventListener("DOMContentLoaded",init);
window.MQC_ADVANCED_QUESTION_COUNT=all.length;
})();