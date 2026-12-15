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
  if(value!==undefined)e.textContent=String(value);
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
 }else return;
 host.append(svg);host.hidden=false;
}
