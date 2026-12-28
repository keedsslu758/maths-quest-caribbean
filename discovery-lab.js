"use strict";
/* Original Math Quest Caribbean interactive manipulatives; not MLC software. */
(()=>{
 const $=id=>document.getElementById(id),ns="http://www.w3.org/2000/svg";
 const names={money:"EC Dollar Model",fractions:"Fraction Studio",geoboard:"Pegboard Geometry",clock:"Time Explorer",vocabulary:"Math Word Cards",chart:"Number Chart",frames:"Ten-Frame Builder",line:"Number Line",pieces:"Base-Ten Builder",rack:"Bead Rack",products:"Array Multiplication",shapes:"Pattern Tiles",whiteboard:"Math Whiteboard"};
 const bloom=["Knowing","Organizing","Applying","Analyzing","Evaluating"];
 let bank,tool="fractions",state={},index=0,score=0,answered=false,marks=[];
 function E(tag,attributes={},parent){const e=document.createElementNS(ns,tag);Object.entries(attributes).forEach(([k,v])=>e.setAttribute(k,String(v)));if(parent)parent.append(e);return e;}
 function T(svg,x,y,value,size=16){const e=E("text",{x,y,"text-anchor":"middle","font-size":size,"font-weight":600,fill:"#204958"},svg);e.textContent=value;return e;}
 function L(s,x,y,X,Y,color="#296c80",width=3){E("line",{x1:x,y1:y,x2:X,y2:Y,stroke:color,"stroke-width":width,"stroke-linecap":"round"},s);}
 function R(s,x,y,w,h,color="#a7dcd0"){return E("rect",{x,y,width:w,height:h,rx:3,fill:color,stroke:"#367882","stroke-width":1.3},s);}
 function C(s,x,y,r,color="#6ebcb5"){return E("circle",{cx:x,cy:y,r,fill:color,stroke:"#367882","stroke-width":1.2},s);}
 function B(title,click){const e=document.createElement("button");e.type="button";e.className="discovery-tool-btn";e.textContent=title;e.addEventListener("click",click);return e;}
 function S(name,min,max,key,step=1){const label=document.createElement("label");label.className="discovery-slider";const text=document.createElement("span");const val=document.createElement("strong");text.textContent=name+": ";val.textContent=state[key];const control=document.createElement("input");control.type="range";control.min=min;control.max=max;control.step=step;control.value=state[key];control.setAttribute("aria-label",name);control.addEventListener("input",()=>{state[key]=Number(control.value);val.textContent=state[key];draw();});label.append(text,val,control);$("discoveryControls").append(label);}
 const presets={money:{},fractions:{num:2,den:4},geoboard:{pts:[]},clock:{hour:3,minute:30},vocabulary:{term:0},chart:{multiple:3,marked:[]},frames:{count:8},line:{start:1,jump:3},pieces:{hundreds:2,tens:3,ones:6},rack:{count:8},products:{rows:4,cols:6},shapes:{tiles:[]},whiteboard:{}};
 const gradeNow=()=>$('grade').value==='Kindergarten'?'K':$('grade').value.replace('Grade ','');
function addDefs(s) {
  const d = E("defs", {}, s);
  // Warm wood grain gradient for Pegboard & Bead Rack
  const wood = E("linearGradient", { id: "dlWood", x1: "0%", y1: "0%", x2: "0%", y2: "100%" }, d);
  [["0%", "#d9a96c"], ["50%", "#b88246"], ["100%", "#8a5c2c"]].forEach(([o, col]) =>
    E("stop", { offset: o, "stop-color": col }, wood)
  );
  // Metallic bezel gradient for Clock
  const brass = E("linearGradient", { id: "dlBrass", x1: "0%", y1: "0%", x2: "100%", y2: "100%" }, d);
  [["0%", "#fff0ad"], ["45%", "#d6a236"], ["100%", "#8a6012"]].forEach(([o, col]) =>
    E("stop", { offset: o, "stop-color": col }, brass)
  );
  // 3D Sphere gloss for pegs, beads, and counters
  const bead = E("radialGradient", { id: "dlGloss", cx: "32%", cy: "28%", r: "68%" }, d);
  [["0%", "#ffffff", "0.75"], ["45%", "#ffffff", "0.15"], ["100%", "#0a2a33", "0.28"]].forEach(([o, col, op]) =>
    E("stop", { offset: o, "stop-color": col, "stop-opacity": op }, bead)
  );
  // Soft drop shadow
  const sh = E("filter", { id: "dlShadow", x: "-15%", y: "-15%", width: "135%", height: "135%" }, d);
  E("feDropShadow", { dx: 0, dy: 3, stdDeviation: 2.5, "flood-color": "#093038", "flood-opacity": 0.25 }, sh);
}
 function glossy(s,x,y,r,color){
  const base=C(s,x,y,r,color);
  E('circle',{cx:x,cy:y,r,fill:'url(#dlGloss)','pointer-events':'none','aria-hidden':'true'},s);
  return base;
 }
 function wood(s,x,y,w,h){
  E('rect',{x,y,width:w,height:h,rx:12,fill:'url(#dlWood)',stroke:'#764421','stroke-width':2,filter:'url(#dlShadow)'},s);
 }
 function measure(points){
  const n=points.length;if(n<3)return null;
  const cross=([x,y],[a,b],[c,d])=>(a-x)*(d-y)-(b-y)*(c-x);
  let area=0,rectangle=n===4;const sides=[];
  for(let i=0;i<n;i++){
   const a=points[i],b=points[(i+1)%n],c=points[(i+2)%n];
   if((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])!==0)rectangle=false;
   sides.push(Math.hypot(b[0]-a[0],b[1]-a[1]));area+=cross([0,0],a,b);
   for(let j=0;j<n;j++){
    const d=points[j],e=points[(j+1)%n];
    if(d!==a&&d!==b&&!cross(a,b,d)&&[0,1].every(k=>(d[k]-a[k])*(d[k]-b[k])<=0))return null;
    if(cross(a,b,d)*cross(a,b,e)<0&&cross(d,e,a)*cross(d,e,b)<0)return null;
   }
  }
  return area?{area:Math.abs(area)/2,rectangle,sides,perimeter:sides.reduce((a,b)=>a+b)}:null;
 }
 function svgModel(s){
  addDefs(s);
  switch(tool){
   case "fractions":{
    const n=Math.min(state.num,state.den),d=state.den,w=510/d;T(s,320,33,n+"/"+d+" of one whole",24);
    for(let i=0;i<d;i++)R(s,65+i*w,63,w,90,i<n?"#55c3a7":"#f3faf7");
    T(s,320,201,"Move the sliders to investigate equivalent equal shares.");break;
   }
   case "geoboard":{
    T(s,320,27,"Click pegs to connect a polygon",17);
    wood(s,208,33,224,205);
    if(+gradeNow()>=5)for(let i=0;i<=4;i++){T(s,234+i*43,252,i,12);T(s,196,225-i*43,i,13)}
    for(let y=0;y<5;y++)for(let x=0;x<5;x++){
     const px=234+x*43,py=221-y*43,p=glossy(s,px,py,11,state.pts.some(z=>z[0]===x&&z[1]===y)?"#dc9861":"#6ebfb2");
     p.style.cursor="pointer";p.setAttribute("tabindex","0");p.setAttribute("role","button");p.setAttribute("aria-label","Peg "+x+", "+y);
     const select=()=>{if(!state.pts.some(([a,b])=>a===x&&b===y)){state.pts.push([x,y]);draw();}};
     p.addEventListener("click",select);p.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();select();}});
    }
    if(state.pts.length>1){const p=state.pts.map(z=>(234+z[0]*43)+","+(221-z[1]*43));E("polyline",{"pointer-events":"none",points:p.join(" ")+(p.length>2?" "+p[0]:""),fill:p.length>2?"#b6e9d76a":"none",stroke:"#19718a","stroke-width":4},s);}
    const shape=measure(state.pts);
    T(s,520,75,state.pts.length+" vertices");
    if(shape){T(s,520,108,"Area "+shape.area);T(s,520,141,"Perimeter "+shape.perimeter.toFixed(2))}
    else if(state.pts.length>=3)T(s,520,108,"Check for crossings",13);break;
   }
   case "clock":{
    E('circle',{cx:320,cy:124,r:109,fill:'url(#dlBrass)',filter:'url(#dlShadow)'},s);
    C(s,320,124,98,"#fff9e4");
    for(let i=0;i<60;i++){
     const a=i*Math.PI/30,inner=i%5?93:89;
     L(s,320+inner*Math.sin(a),124-inner*Math.cos(a),320+96*Math.sin(a),124-96*Math.cos(a),'#6e5323',i%5?1:2);
    }
    for(let i=1;i<=12;i++){const a=i*Math.PI/6;T(s,320+78*Math.sin(a),129-78*Math.cos(a),i,16);}
    const a=(state.hour+state.minute/60)*Math.PI/6,b=state.minute*Math.PI/30;
    L(s,320,124,320+55*Math.sin(a),124-55*Math.cos(a),"#16536d",6);L(s,320,124,320+76*Math.sin(b),124-76*Math.cos(b),"#ce8551",4);
    C(s,320,124,5,"#174457");T(s,525,135,state.hour+":"+String(state.minute).padStart(2,"0"),21);break;
   }
   case "vocabulary":{
    const words=[["Fraction","Equal parts of a whole"],["Factor","Numbers that multiply to a product"],["Perimeter","Distance around a shape"],["Area","Surface inside a boundary"],["Product","Result of multiplication"],["Sum","Result of addition"],["Prime","Number with two positive factors"],["Symmetry","Matching parts across a line"],["Ratio","Comparison of two quantities"],["Equivalent","Equal in value"]];
    const p=words[state.term];R(s,114,42,412,158,"#fcf0c9");T(s,320,97,p[0],29);T(s,320,147,p[1],16);T(s,320,223,"Card "+(state.term+1)+" of ten",15);break;
   }
   case "chart":{
    T(s,320,25,"Multiples of "+state.multiple+" are highlighted · tap a cell to mark it",16);
    for(let n=1;n<=100;n++){
     const x=26+(n-1)%20*29.7,y=40+Math.floor((n-1)/20)*39;
     const r=R(s,x,y,27,36,n%state.multiple===0||state.marked.includes(n)?"#68c4aa":"#ffffff");r.style.cursor="pointer";
     r.setAttribute("tabindex","0");r.setAttribute("role","button");r.setAttribute("aria-label","Toggle "+n);
     T(s,x+13.5,y+25,n,12).style.pointerEvents="none";
     const toggle=()=>{state.marked=state.marked.includes(n)?state.marked.filter(v=>v!==n):[...state.marked,n];draw();};
     r.addEventListener("click",toggle);r.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggle();}});
    }break;
   }
   case "frames":{
    T(s,320,25,state.count+" counters in ten-frames",19);
    for(let i=0;i<20;i++){
     const x=90+(i%5)*90,y=47+Math.floor(i/10)*90+Math.floor(i%10/5)*39;
     R(s,x,y,85,35,"#fff");if(i<state.count)glossy(s,x+43,y+17,13,i%10<5?"#e6ad76":"#5ebcaf");
    }break;
   }
   case "line":{
    const lo=state.kind==="Integers"?-10:0,hi=state.kind==="Tenths"?2:10;
    const x=n=>55+530*(n-lo)/(hi-lo),fmt=n=>hi===2?n.toFixed(1):n;
    const end=state.start+state.jump;
    L(s,55,133,585,133);
    for(let j=0;j<=10;j++){let n=lo+(hi-lo)*j/10;L(s,x(n),125,x(n),142);T(s,x(n),164,fmt(n),14)}
    T(s,320,35,fmt(state.start)+(state.jump<0?" − ":" + ")+fmt(Math.abs(state.jump))+" = "+fmt(end),20);
    L(s,x(state.start),97,x(end),97,"#de9556",5);C(s,x(state.start),97,6);C(s,x(end),97,8,"#d57d4e");break;
   }
   case "pieces":{
    const a=[state.hundreds,state.tens,state.ones];T(s,320,27,a[0]*100+a[1]*10+a[2]+" = "+a[0]+" hundreds, "+a[1]+" tens, "+a[2]+" ones",18);
    a.forEach((n,j)=>{for(let i=0;i<n;i++)R(s,56+j*202+i%5*31,65+Math.floor(i/5)*60,j===0?28:j===1?15:10,j===1?39:j===0?29:10,["#6dc1c2","#f2bb7d","#a6daa0"][j]);
      T(s,146+j*203,229,["Hundreds","Tens","Ones"][j],16);});break;
   }
   case "rack":{
    T(s,320,28,"Beads grouped in fives",17);
    wood(s,48,43,549,178);
    R(s,64,56,517,152,'#fff7e8');
    for(let row=0;row<2;row++){L(s,64,89+row*94,581,89+row*94,'#596876',4);
     for(let i=0;i<10;i++){const n=row*10+i;glossy(s,100+i*45+(n>=state.count?30:0),89+row*94,14,i<5?"#d66a64":"#efc77f");}}
    T(s,320,239,state.count+" selected beads",17);break;
   }
   case "products":{
    const w=Math.min(40,480/state.cols),h=Math.min(36,155/state.rows),x=320-state.cols*w/2;
    for(let i=0;i<state.rows;i++)for(let j=0;j<state.cols;j++)R(s,x+j*w,42+i*h,w-1,h-1,i%2?"#efc893":"#9ad9c7");
    T(s,320,222,state.rows+" × "+state.cols+" = "+state.rows*state.cols,23);break;
   }
   case "shapes":{
    T(s,320,26,"Build your own geometric pattern",17);
    state.tiles.forEach((type,i)=>{
     const x=61+(i%7)*82,y=58+Math.floor(i/7)*71;
     if(type==="square")R(s,x,y,52,52,"#edc77f");
     else {const sides=type==="triangle"?3:type==="hexagon"?6:4,points=[];
       for(let k=0;k<sides;k++){const a=-Math.PI/2+2*Math.PI*k/sides;points.push((x+27+26*Math.cos(a))+","+(y+27+26*Math.sin(a)));}
       E("polygon",{points:points.join(" "),fill:type==="triangle"?"#9bdfbf":"#d7b1d4",stroke:"#367882","stroke-width":2},s);}
    });
    if(!state.tiles.length)T(s,320,141,"Add a shape to begin",21);
    T(s,320,238,state.tiles.length+" tiles",16);break;
   }
  }
 }
 function whiteboard(host){
  const p=document.createElement("p");p.textContent="Draw your reasoning with a mouse, finger or stylus.";host.append(p);
  const canvas=document.createElement("canvas");canvas.width=720;canvas.height=300;canvas.className="discovery-whiteboard";canvas.setAttribute("aria-label","Math freehand drawing area");host.append(canvas);
  const ctx=canvas.getContext("2d");if(!ctx)return;ctx.fillStyle="#fff";ctx.fillRect(0,0,720,300);ctx.strokeStyle="#226980";ctx.lineWidth=4;ctx.lineCap="round";let on=false;
  const coord=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*300/r.height];};
  const history=[];let shape="Pen",start;
  const restore=()=>{if(history.length)ctx.putImageData(history.at(-1),0,0)};
  for(const color of ["teal","crimson","navy","black"])p.append(B(color,()=>{ctx.strokeStyle=color;shape="Pen"}));
  for(const name of ["Pen","Eraser","Ruler","Rectangle","Circle"])p.append(B(name,()=>shape=name));
  p.append(B("Undo",()=>{restore();history.pop()}));
  canvas.addEventListener("pointerdown",e=>{if(on)return;
   history.push(ctx.getImageData(0,0,720,300));if(history.length>15)history.shift();
   start=coord(e);on=true;const p=coord(e);ctx.beginPath();ctx.moveTo(p[0],p[1]);canvas.setPointerCapture?.(e.pointerId);});
  canvas.addEventListener("pointermove",e=>{if(on){const p=coord(e);ctx.save();
   if(shape==="Pen"||shape==="Eraser"){if(shape==="Eraser"){ctx.lineWidth=20;ctx.strokeStyle="white"}ctx.lineTo(...p)}
   else{restore();ctx.beginPath();const [x,y]=start,w=p[0]-x,h=p[1]-y;
    if(shape==="Ruler"){ctx.moveTo(x,y);ctx.lineTo(...p)}
    if(shape==="Rectangle")ctx.rect(x,y,w,h);
    if(shape==="Circle")ctx.arc(x,y,Math.hypot(w,h),0,Math.PI*2)}
   ctx.stroke();ctx.restore();}});
  ["pointerup","pointercancel","pointerleave"].forEach(t=>canvas.addEventListener(t,()=>on=false));
 }
 function draw(){const stage=$("discoveryStage");stage.replaceChildren();if(tool==="money"){stage.innerHTML=mqMoney(gradeNow());return}if(tool==="whiteboard"){whiteboard(stage);return;}const s=E("svg",{viewBox:"0 0 640 254",role:"img","aria-label":names[tool]+" model"},stage);svgModel(s);
 if(tool==="geoboard"){
  const m=measure(state.pts),note=document.createElement("p");
  note.textContent=(+gradeNow()>=5?state.pts.map(p=>"("+p.join(", ")+")").join(" → "):"")+(m?" • Side lengths "+m.sides.map(x=>+x.toFixed(2)).join(", ")+" units":"");
  stage.append(note)
 }}
 function controls(){
  const box=$("discoveryControls");box.replaceChildren();
  switch(tool){
   case "fractions":S("Denominator",2,12,"den");S("Numerator",0,12,"num");break;
   case "geoboard":box.append(B("Undo last peg",()=>{state.pts.pop();draw()}),B("Clear pegs",()=>{state.pts=[];draw();}));break;
   case "clock":S("Hours",1,12,"hour");if(!["K","1"].includes(gradeNow()))S("Minutes",0,gradeNow()==="2"?30:55,"minute",gradeNow()==="2"?30:5);break;
   case "vocabulary":box.append(B("Previous",()=>{state.term=(state.term+9)%10;draw();}),B("Next card",()=>{state.term=(state.term+1)%10;draw();}));break;
   case "chart":S("Highlight every",2,12,"multiple");box.append(B("Clear marks",()=>{state.marked=[];draw();}));break;
   case "frames":S("Counters",0,20,"count");break;
   case "line":{
    for(const kind of ["Addition","Subtraction",...(+gradeNow()>=4?["Tenths"]:[]),...(+gradeNow()>=6?["Integers"]:[])])
     box.append(B(kind,()=>{state={kind,start:kind==="Subtraction"?7:1,jump:0};controls();draw()}));
    const decimal=state.kind==="Tenths",signed=state.kind==="Integers",left=state.kind==="Subtraction",step=decimal?0.1:1;
    S("Starting number",signed?-5:left?5:0,decimal?1:left?10:5,"start",step);
    S("Jump",decimal?-1:signed||left?-5:0,decimal?1:left?0:5,"jump",step);break;}
   case "pieces":S("Hundreds",0,9,"hundreds");S("Tens",0,9,"tens");S("Ones",0,9,"ones");break;
   case "rack":S("Selected beads",0,20,"count");break;
   case "products":S("Rows",1,10,"rows");S("Columns",1,12,"cols");break;
   case "shapes":["triangle","square","hexagon","rhombus"].forEach(t=>box.append(B("Add "+t,()=>{if(state.tiles.length<14){state.tiles.push(t);draw();}})));box.append(B("Clear",()=>{state.tiles=[];draw();}));break;
   case "whiteboard":box.append(B("Erase board",draw));break;
  }
 }
 let mission=[];
 function questions(){return mission;}
 function nextQuestion(){
  const q=questions()[index];if(!q){finish();return;}answered=false;
  $("discoveryQuestion").dataset.reference=q.reference;
  $("discoveryTaxonomy").textContent="Question "+(index+1)+" of 10";
  $("discoveryQuestion").textContent=window.MQC_formatNumberGroups(q.question.split("\n")[0]);window.MQBook?.bind($("discoveryQuestion"),q);renderQuestionVisual(MQPictures.prepare(q),$("labModel"));$("discoveryScore").textContent=score+" / "+index+" correct";
  $("discoveryNext").hidden=true;$("discoveryFeedback").replaceChildren();
  const holder=$("discoveryAnswers");holder.replaceChildren();
  const g=+gradeNow()||0;
  const tasks={
   fractions:g>=3?["Shade three quarters using four equal parts.",()=>state.num===3&&state.den===4]:["Shade one half using two equal parts.",()=>state.num===1&&state.den===2],
   pieces:g>=3?["Build 245 with base-ten blocks.",()=>state.hundreds===2&&state.tens===4&&state.ones===5]:["Build 14 with blocks.",()=>100*state.hundreds+10*state.tens+state.ones===14],
   clock:["Set the clock to "+(g>=3?"4:15":g===2?"4:30":"4:00")+".",()=>state.hour===4&&state.minute===(g>=3?15:g===2?30:0)],
   geoboard:g>=4&&["Plot a rectangle of area 12 square units.",()=>{const m=measure(state.pts);return m?.rectangle&&m.area===12}]
  };
  if(index===0&&tasks[tool]){
   const [prompt,check]=tasks[tool];$("discoveryQuestion").dataset.reference=MQRef.lab(gradeNow(),tool,19);$("labModel").replaceChildren();$("discoveryQuestion").textContent=prompt;window.MQBook?.bind($("discoveryQuestion"),{});MQPictures.banner($("labModel"),prompt);
   holder.append(B("Check my model",()=>{
    if(answered)return;answered=true;const right=check();if(right)score++;
    marks.push({level:"Applying",right});holder.replaceChildren();
    $("discoveryFeedback").textContent=right?"Correct!":({clock:"Check both hands. Each number represents five minutes for the long hand.",pieces:"Read hundreds, tens and ones from left to right.",fractions:"The denominator counts equal parts. The numerator counts shaded parts.",geoboard:"Try joining the four corners of a 3 by 4 rectangle in order."})[tool];
    $("discoveryScore").textContent=score+" / 1 correct";$("discoveryNext").hidden=false;$("discoveryNext").textContent="Next question";
   }));return
  }
  // Randomise option positions per question while tracking the original correct answer.
  // Fisher-Yates shuffles all choices, so scoring remains accurate after reordering.
  const shuffled=q.options.map((text,originalIndex)=>({text,originalIndex}));
  for(let i=shuffled.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  const correctIndex=shuffled.findIndex(x=>x.originalIndex===q.answer);
  shuffled.forEach(({text},i)=>{
   const b=B(window.MQC_formatNumberGroups(String.fromCharCode(65+i)+". "+text),()=>{
    if(answered)return;answered=true;const right=i===correctIndex;if(right)score++;
window.dispatchEvent(new CustomEvent("mq:avatar-react",{detail:{type:right?"correct":"incorrect",source:"discovery-lab.js"}}));
    for(const [j,x] of [...holder.children].entries()){x.disabled=true;x.classList.toggle("is-correct",j===correctIndex);x.classList.toggle("is-incorrect",j===i&&!right);}
    const fb=$("discoveryFeedback");const h=document.createElement("strong");h.textContent=right?"Correct!":"Correct choice: "+String.fromCharCode(65+correctIndex);const p=document.createElement("p");p.textContent=window.MQC_formatNumberGroups(right?q.explanation:(window.MQTeaching?.explain({...q,tool},q.explanation,text)||q.explanation));fb.append(h,p);
    marks.push({level:q.level,right});$("discoveryScore").textContent=score+" / "+(index+1)+" correct";
    $("discoveryNext").hidden=false;$("discoveryNext").textContent=index===9?"View results":"Next question";
   });b.classList.add("discovery-option");holder.append(b);
  });
 }
 function finish(){
  mqSave('Lab',names[tool],score,marks.length,{grade:gradeNow()});renderQuestionVisual(null,$('labModel'));
  $("discoveryAnswers").replaceChildren();$("discoveryNext").hidden=true;
  $("discoveryTaxonomy").textContent="Practice results";
  delete $("discoveryQuestion").dataset.reference;
  $("discoveryQuestion").textContent="Mission complete: "+score+"/10 ("+(score*10)+"%).";
  $("discoveryScore").textContent=score+" / 10 correct";
  $("discoveryFeedback").textContent=bloom.filter(x=>marks.some(m=>m.level===x)).map(x=>x+": "+marks.filter(m=>m.level===x&&m.right).length +"/"+marks.filter(m=>m.level===x).length).join(" · ")+"";
 }
 function restart(){
  const source=bank?.tools.find(t=>t.id===tool)?.grades[gradeNow()];
  if(!source)return;
  mission=MQPractice.shuffled(source.map((q,i)=>({...q,reference:MQRef.lab(gradeNow(),tool,i)})));
  index=0;score=0;marks=[];answered=false;nextQuestion();}
 function choose(){tool=$("discoveryTool").value;state=JSON.parse(JSON.stringify(presets[tool]));if(["K","1"].includes(gradeNow())&&tool==="clock")state.minute=0;controls();draw();restart();}
 async function init(){
  if(!$("discoveryLab2"))return;
  const select=$("discoveryTool");select.replaceChildren();
  $('discoveryQuestion').insertAdjacentHTML('afterend','<div id="labModel"></div>');
  select.insertAdjacentHTML('beforebegin','<label>Lab grade <select id="labGrade"></select></label>');
  const pick=$('labGrade');pick.innerHTML=$('grade').innerHTML;pick.value=$('grade').value;
  pick.onchange=()=>{$('grade').value=pick.value;$('grade').dispatchEvent(new Event('change',{bubbles:true}))};
  function refresh(){
  pick.value=$('grade').value;if(!bank)return;
  select.replaceChildren();
  Object.entries(names).forEach(([id,label])=>{if(!bank.tools.find(t=>t.id===id)?.grades[gradeNow()])return;const opt=document.createElement("option");opt.value=id;opt.textContent=label;select.append(opt);});
  if([...select.options].some(o=>o.value===tool))select.value=tool;
  document.querySelectorAll('#islandLab details').forEach((d,i)=>{d.hidden=pick.selectedIndex<[2,3,6][i]});
  choose();
  }
  $('grade').addEventListener('change',refresh);
  select.addEventListener("change",choose);
  $("discoveryReset").addEventListener("click",()=>{state=JSON.parse(JSON.stringify(presets[tool]));if(["K","1"].includes(gradeNow())&&tool==="clock")state.minute=0;controls();draw();});
  $("discoveryRestart").addEventListener("click",restart);
  $("discoveryNext").addEventListener("click",()=>{if(!answered)return;index++;nextQuestion();});
  let busy=false;
  async function openLab(){
   if(bank||busy||window.mqSection!=='lab')return;
   busy=true;$('discoveryQuestion').textContent='Loading Discovery Lab…';
   try{
    bank=await MQSets.read('data/discovery-missions.json?v=mathstems1',data=>data.tools?.length===13&&data.tools.every(t=>Object.values(t.grades).every(qs=>qs.length===10)));
    refresh();
   }catch{
    bank=null;const host=$('discoveryQuestion');host.textContent='Discovery Lab could not load. ';
    const retry=document.createElement('button');retry.textContent='Retry Discovery Lab';retry.onclick=openLab;host.append(retry);
   }finally{busy=false}
  }
  document.addEventListener('mq:section-change',openLab);
  openLab();

 }
 if(["interactive","complete"].includes(document.readyState))init();else document.addEventListener("DOMContentLoaded",init);
})();