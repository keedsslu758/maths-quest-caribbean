"use strict";
/* Purpose-built maths diagrams redrawn from verified uploaded-paper figures. */
function renderCpeaIllustration(spec,host){
 if(!host)return;
 host.replaceChildren();host.hidden=true;
 if(!spec||!spec.kind)return;
 const ns="http://www.w3.org/2000/svg";
 const svg=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 720 225");svg.setAttribute("role","img");
 svg.setAttribute("aria-label", "Supporting illustration: "+spec.kind);
 function node(tag,attrs={},parent=svg,value){
  const e=document.createElementNS(ns,tag);
  Object.entries(attrs).forEach(([key,v])=>e.setAttribute(key,String(v)));
  if(value!==undefined)e.textContent=window.MQC_formatNumberGroups(String(value));
  parent.append(e);return e;
 }
 function line(x,y,X,Y){node("line",{x1:x,y1:y,x2:X,y2:Y,stroke:"#1c6170","stroke-width":3,"stroke-linecap":"round"});}
 function box(x,y,w,h,color="#9bd7c2"){return node("rect",{x,y,width:w,height:h,fill:color,stroke:"#1b6470","stroke-width":1.5,rx:1});}
 function label(x,y,t,size=15){node("text",{x,y,fill:"#184450","font-size":size,"font-weight":"600","text-anchor":"middle"},svg,t);}
 const kind=spec.kind;
 if(kind==="stepSquares"){
  const counts=[6,9,12];
  counts.forEach((total,j)=>{
   const cx=70+j*240,cols=3+j;
   for(let row=0;row<3;row++)for(let col=0;col<cols;col++){
    const shade=col<cols-(2-row);
    box(cx+col*23,36+row*23,23,23,shade?"#7aa7a1":"#fff");
   }
   label(cx+45,150,"Figure "+(j+1));label(cx+45,174,total+" shaded squares",13);
  });
 }else if(kind==="matchstick"||kind==="triangles"){
  const counts=[1,2,3];
  counts.forEach((n,j)=>{
   const ox=70+j*235,cy=98;
   for(let i=0;i<n;i++){
    const x=ox+i*40;
    if(kind==="matchstick"){
     // Triangles share their complete boundary edge, adding only two sticks.
     if(i===0){
      const A=[ox,cy+20],B=[ox+32,cy-20],C=[ox+64,cy+20];
      line(...A,...B);line(...B,...C);line(...C,...A);
     }else{
      const a=[ox+32*i,cy+(i%2? -20:20)];
      const b=[ox+32*(i+1),cy+((i+1)%2?-20:20)];
      const next=[ox+32*(i+2),cy+((i+2)%2?-20:20)];
      line(...a,...next);line(...b,...next);
     }
    } else {
     line(x,cy+20,x+20,cy-15);line(x+20,cy-15,x+40,cy+20);line(x,cy+20,x+40,cy+20);
    }
   }
   label(ox+55,158,"Figure "+(j+1));
   label(ox+55,180,kind==="matchstick"?(3+2*j)+" sticks":n+" triangles",13);
  });
 }else if(kind==="numberCards"){
  const vals=spec.values||["?","145","180","215","?"];
  vals.forEach((v,i)=>{const x=42+i*135;box(x,66,110,75,"#fff5ce");label(x+55,110,v,24);});
  label(360,34,"Increase by 35 each time");
 }else if(kind==="rectArea"){
  box(210,45,300,120,"#f1f8d5");label(360,32,spec.length+" m");
  label(360,104,"Area = "+spec.area+" m²",22);label(523,108,"?",20);
 }else if(kind==="rhombus"){
  node("polygon",{points:"360,21 420,111 360,201 300,111",fill:"#e4f4eb",stroke:"#216476","stroke-width":4});
  line(300,111,420,111);line(360,21,360,201);
  label(360,15,"B");label(435,116,"C");label(360,221,"D");label(285,116,"A");
  label(205,116,"AC = "+spec.ac+" cm",18);label(515,116,"BD = "+spec.bd+" cm",18);
 }else if(kind==="kite"){
  node("polygon",{points:"360,20 470,99 360,202 250,99",fill:"#e4f4eb",stroke:"#216476","stroke-width":4});
  line(360,20,360,202);line(250,99,470,99);
  label(360,16,"B");label(482,104,"C");label(360,220,"D");label(238,104,"A");
  label(360,118,"AC = "+spec.ac+" cm",12);label(415,158,"BD = "+spec.bd+" cm",12);
 }else if(kind==="buttonPattern"){
  const counts=spec.counts||[1,3,5,7];
  counts.forEach((n,j)=>{
   const x0=75+j*165;
   for(let i=0;i<n;i++){
    const row=i%Math.ceil(n/2),col=Math.floor(i/Math.ceil(n/2));
    node("circle",{cx:x0+col*23,cy:82+row*19,r:7,fill:"#6ea8bb",stroke:"#164f68","stroke-width":1});
   }
   label(x0+30,166,"Figure "+(j+1));label(x0+30,190,n+" buttons",13);
  });
 }else if(kind==="massTable"){
  const names=spec.labels||[],values=spec.values||[];
  label(360,27,"Children's mass table");
  names.forEach((name,i)=>{
    const y=41+i*31;
    box(193,y,333,31,i%2?"#f4faf4":"#e5f7f2");
    label(284,y+21,name,15);
    label(452,y+21,values[i]+" kg",15);
  });

 }else if(kind==="clock"){
  const cx=350,cy=111,r=84;
  node("circle",{cx,cy,r,fill:"#f8fff9",stroke:"#1b6470","stroke-width":4});
  for(let hour=1;hour<=12;hour++){
   const t=hour*Math.PI/6;label(cx+68*Math.sin(t),cy+5-68*Math.cos(t),hour,13);
  }
  const hour=Number(spec.hour)||2,minute=Number(spec.minute)||30;
  const a=(hour+minute/60)*Math.PI/6,m=minute*Math.PI/30;
  line(cx,cy,cx+45*Math.sin(a),cy-45*Math.cos(a));
  line(cx,cy,cx+67*Math.sin(m),cy-67*Math.cos(m));
  node("circle",{cx,cy,r:5,fill:"#174f5a"});
 }else if(kind==="angleLine"){
  line(220,171,525,171);line(380,171,380,39);
  line(380,171,480,48);
  label(290,158,"90°",16);label(463,158,String(spec.angle||63)+"°",17);label(405,88,"x°",17);
 }else if(kind==="triangleAngles"){
  node("polygon",{points:"142,179 586,179 275,45",fill:"#effaf6",stroke:"#1a6370","stroke-width":4});
  label(203,161,String(spec.a||60)+"°",19);label(282,88,String(spec.b||80)+"°",19);label(535,162,"?",22);
 }else if(kind==="tallyTable"||kind==="moneyTable"){
  const names=spec.labels||[],values=spec.values||[];
  const col=Math.min(5,names.length),cell=600/col;
  label(360,29,spec.title||"Values from the source table");
  names.forEach((name,i)=>{
   const x=60+i*cell;
   box(x,60,cell-4,55,i%2?"#fff6db":"#e7f7ef");
   label(x+(cell-4)/2,83,name,Math.min(16,135/(name.length+1)+7));
   label(x+(cell-4)/2,103,values[i],17);
  });
 }else if(kind==="priceCards"){
  const names=spec.labels||["Cupcake","Juice"],values=spec.values||["$300","$150"];
  names.forEach((name,i)=>{
   const x=160+i*250;
   box(x,54,180,100,i?"#fff1c9":"#e5f7f0");
   label(x+90,91,name,21);label(x+90,127,values[i],24);
  });
 }else if(kind==="multGrid"){
  const x=240,y=51,sz=64,nums=[["×","?","?"],["7","56","42"],["?","72","54"]];
  for(let row=0;row<3;row++)for(let col=0;col<3;col++){
   box(x+col*sz,y+row*45,sz-2,43,row===0||col===0?"#e5f5ea":"#fff");
   label(x+col*sz+31,y+row*45+28,nums[row][col],20);
  }
 }else if(kind==="solidPair"){
  // Sketches are schematic: a cuboid and a square-based pyramid.
  node("polygon",{points:"120,93 220,93 251,67 153,67",fill:"#d5f0df",stroke:"#256471","stroke-width":3});
  node("polygon",{points:"220,93 251,67 251,164 220,188",fill:"#96cbbc",stroke:"#256471","stroke-width":3});
  node("polygon",{points:"120,93 220,93 220,188 120,188",fill:"#f4fbef",stroke:"#256471","stroke-width":3});
  label(186,217,"A: cuboid",17);
  node("polygon",{points:"485,43 407,170 561,170",fill:"#d0eae6",stroke:"#266a76","stroke-width":3});
  line(485,43,485,186);line(407,170,485,186);line(561,170,485,186);
  label(485,215,"B: square pyramid",17);

 }else if(kind==="dotSquares"){
  const counts=spec.counts||[1,4,9,16];
  counts.forEach((n,j)=>{
   const side=Math.round(Math.sqrt(n)),ox=55+j*170,oy=55;
   for(let row=0;row<side;row++)for(let col=0;col<side;col++){
     node("circle",{cx:ox+col*20,cy:oy+row*20,r:6,fill:"#216c80"});
   }
   label(ox+28,156,"Figure "+(j+1));label(ox+28,180,n+" dots",13);
  });
 }else if(kind==="fractionCards"){
  const names=spec.labels||[],values=spec.values||[];
  names.forEach((name,i)=>{
    const x=70+i*215;box(x,52,170,103,i%2?"#d9f5e6":"#fff3d8");
    label(x+85,93,name,18);label(x+85,125,values[i],23);
  });
 }else if(kind==="tank"){
  const x=236,y=70,w=220,h=102;
  node("polygon",{points:`${x},${y} ${x+55},${y-40} ${x+w+55},${y-40} ${x+w},${y}`,fill:"#d9eef5",stroke:"#2b6d80","stroke-width":3});
  node("polygon",{points:`${x+w},${y} ${x+w+55},${y-40} ${x+w+55},${y+h-40} ${x+w},${y+h}`,fill:"#a0ccdc",stroke:"#2b6d80","stroke-width":3});
  box(x,y,w,h,"#dcf2f8");label(x+w/2,y+h+27,spec.length+" m",18);
  label(x+w+77,y+20,spec.width+" m",17);label(x-30,y+h/2,spec.height+" m",17);
 }else if(kind==="pipe"){
  node("circle",{cx:360,cy:109,r:87,fill:"#9dcbcb",stroke:"#1a6073","stroke-width":3});
  node("circle",{cx:360,cy:109,r:47,fill:"#ffffff",stroke:"#1a6073","stroke-width":3});
  line(360,109,447,109);line(360,109,407,109);
  label(535,80,"Outer radius "+spec.outer+" cm",15);
  label(535,105,"Inner radius "+spec.inner+" cm",15);
 }else if(kind==="fractionCircles"){
  const total=Number(spec.total)||16,shaded=Number(spec.shaded)||6;
  for(let i=0;i<total;i++){
    const col=i%4,row=Math.floor(i/4);
    node("circle",{cx:280+col*49,cy:38+row*44,r:16,fill:i<shaded?"#376b7f":"white",stroke:"#27647b","stroke-width":2});
  }
  label(360,214,shaded+" shaded · "+(total-shaded)+" unshaded",15);

 }else if(kind==="coordinateGrid"){
  const ox=230,oy=193,step=32;
  for(let i=0;i<=6;i++){
    line(ox+i*step,oy,ox+i*step,oy-6*step);
    line(ox,oy-i*step,ox+6*step,oy-i*step);
    label(ox+i*step,210,i,12);
    if(i>0)label(ox-14,oy-i*step+4,i,12);
  }
  label(ox+215,209,"x",16);label(ox-15,10,"y",16);
  if(Array.isArray(spec.points)){
   spec.points.forEach(([x,y])=>{
     node("circle",{cx:ox+x*step,cy:oy-y*step,r:6,fill:"#d35b49",stroke:"#923e37","stroke-width":2});
   });
  }
 }else if(kind==="triangleArea"){
   node("polygon",{points:"210,182 510,182 345,42",fill:"#e3f5e7",stroke:"#246e75","stroke-width":3});
   node("line",{x1:345,y1:42,x2:345,y2:182,stroke:"#a05b41","stroke-width":2,"stroke-dasharray":"5 4"});
   label(360,207,"Base "+spec.base+" mm",17);
   label(400,116,"Height "+spec.height+" mm",16);
 }else return;
 host.append(svg);host.hidden=false;
}
