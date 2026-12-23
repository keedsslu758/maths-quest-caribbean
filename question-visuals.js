// Infant picture models. All artwork is local. The original item and scoring order stay intact.
const MQPictures=(()=>{
 const art={
  mango:['mangoes',['#ffb521','M5 30C11 24 5 11 19 7C36 3 41 25 28 33Q12 42 5 30Z'],['#fa6835','M6 30Q24 35 33 16Q39 34 18 36Q10 36 6 30'],['#178858','M19 8Q16 0 4 4Q10 13 19 8Z'],['#fff7ad','M12 21Q12 10 21 11Q15 14 12 21']],
  banana:['bananas',['#ffd440','M4 23Q29 31 29 5L34 4Q42 36 12 35Q4 33 4 23Z'],['#ed961d','M5 26Q19 41 35 19Q28 40 9 34Z'],['#735026','M28 3H35V7H28ZM2 22H7V27H2Z']],
  pineapple:['pineapples',['#17885b','M15 18L6 6L16 10L19 1L24 10L34 5L25 19Z'],['#ffbf28','M8 25Q8 12 20 12Q32 12 32 25Q33 38 20 38Q7 38 8 25Z'],['#b87313','M11 21l4 -4 4 4 -4 4ZM21 21l4 -4 4 4 -4 4ZM16 29l4 -4 4 4 -4 4ZM10 29l4 4 -3 1ZM30 29l-4 4 3 1Z']],
  melon:['melon slices',['#118b59','M2 27L20 3L38 27Q20 46 2 27Z'],['#d9f89e','M4 25L20 3L36 25Q20 42 4 25Z'],['#fa485b','M6 23L20 3L34 23Q20 38 6 23Z'],['#461f32','M13 22l2 -4 1 5ZM19 16l1 -5 2 5ZM24 23l1 -5 2 4ZM19 27l1 -4 2 4Z']],
  kite:['kites',['#fd6a38','M3 13L19 2L35 13L19 31Z'],['#2e70c7','M3 13H19V31ZM19 2V13H35Z'],['#144772','M18 30Q19 42 34 34L33 32Q20 39 20 30Z'],['#ffb51d','M24 30L33 38L34 29L24 39Z']],
  ball:['balls',['#f65353','M2 20a18 18 0 1 0 36 0a18 18 0 1 0 -36 0'],['#ffdf45','M4 12Q14 14 21 17Q11 24 12 36Q3 31 2 20Z M21 17Q29 16 35 10Q30 3 22 2Z'],['#1475bc','M21 17Q36 21 36 28Q30 39 18 38Q16 26 21 17Z'],['#fff','M16 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0']],
  car:['cars',['#0877c2','M2 29V19L8 17L14 8H27L33 18L38 20V29Z'],['#b5f4ff','M10 18L15 11H19V18ZM22 11H26L30 18H22Z'],['#173655','M5 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M25 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0'],['#fff','M8 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M28 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],['#ffe168','M33 21H38V25H33Z']],
  bear:['bears',['#b76431','M2 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M24 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M4 22a16 15 0 1 0 32 0a16 15 0 1 0 -32 0'],['#ffdfa3','M10 27a10 8 0 1 0 20 0a10 8 0 1 0 -20 0'],['#302035','M11 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M25 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M16 22Q20 19 24 22Q20 30 16 22Z']]
 };
 const names=Object.keys(art);
 function prepare(q){
  if(!['K','1','2'].includes(q.grade)||!['UN','OS','DC','DR','DI'].includes(q.skill)||!/[●■]/.test(q.model||''))return q;
  const data=['DC','DR','DI'].includes(q.skill);
  const rows=q.model.trim().split('\n').map(s=>s.trim().match(/^([a-z]*)\s*([●○■□+ ]+)$/i));
  if(!rows.every(Boolean))return q;
  const vote=data&&rows.length===3;
  const seed=Array.from(q.qid+q.question).reduce((h,c)=>Math.imul(31,h)+c.charCodeAt(0)|0,0)>>>0;
  const first=seed%8;
  const keys=rows.map((_,i)=>names[data?(first+i*(1+seed%3))%8:first]);
  const labels=keys.map(k=>vote?k==='melon'?'melon slice':k:art[k][0]);
  const map=new Map();
  if(data)rows.forEach((r,i)=>map.set(r[1].toLowerCase(),labels[i]));
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const words=s=>{
   if(!s)return s;
   if(data)return s.replace('Which row has the longest bar?', 'Which row shows the most votes?').replace(/\b[a-z]+\b/gi,w=>{
    const v=map.get(w.toLowerCase());return !v?w:/^[A-Z]/.test(w)?cap(v):v;
   }).replace(/Each ■ stands for 1 vote\./,'Each picture stands for 1 vote.').replace(/\bbar(s?)\b/gi,'row$1').replace(/\bblock(s?)\b/gi,'picture$1').replace(/One dot stands for one animal\./,'Each picture shows one item.').replace(/\bdot(s?)\b/gi,'picture$1');
   return s.replace(/\b(dots|shells|stars|coconuts|plums|flowers|stickers|cups|flags|beads|grapes|pebbles|buttons|coins|cards|cherries|crayons)\b/gi,labels[0])
    .replace(/one more shell/g,'one more '+(keys[0]==='melon'?'melon slice':keys[0])).replace(/the string/g,'the row').replace(/each dot/gi,'each picture');
  };
  const pictures=rows.map(([,label,marks],i)=>({key:keys[i],label:data?cap(labels[i]):label,marks:marks.trim()}));
  function option(s){
   return optionFromLabel(words(s));
  }
  function optionFromLabel(v){
   if(!data||vote||!v.startsWith('1 '))return v;
   const i=labels.indexOf(v.slice(2).toLowerCase());
   return i<0?v:'1 '+(keys[i]==='melon'?'melon slice':keys[i]);
  }
  const stem=words(q.question.slice(0,-q.model.length).trim()).replace(/“(1 [^”]+)”/g,(_,v)=>'“'+optionFromLabel(v)+'”').replace(/\b1 go in a box/g,'1 goes in a box');
  const out={...q,pictures,question:stem,options:q.options.map(option),pictureFeedback:words};
  if(q.explanation)out.explanation=words(q.explanation);
  return out;
 }
 function draw(host,rows){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  function add(type,attrs,parent=svg,text){
   const el=document.createElementNS('http://www.w3.org/2000/svg',type);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(text!==undefined)el.textContent=text;
   parent.append(el);return el;
  }
  const lines=[];
  for(const {key,label,marks} of rows){
   const grouped=marks.replace(/ {4,}/g,'+');
   const parts=grouped.split(/(\s*\+\s*| +)/);
   let line=[];
   for(const part of parts){
    if(!part)continue;
    if(part.trim()==='+'){line.push('+');continue}
    if(!part.trim()){if(line.length && marks.includes('●●'))line.push(' ');continue}
    if(rows.length===1&&!label&&line.length>=10&&line.at(-1)===' '){
     lines.push({key,label,line:line.slice(0,-1)});line=[];
    }
    for(const c of part){
     if(rows.length===1 && !label && line.length===10 && !line.includes('+') && !line.includes(' ')){lines.push({key,label,line});line=[];}
     line.push(c);
    }
   }
   lines.push({key,label,line});
  }
  const left=rows.some(r=>r.label.length>1)?126:rows.some(r=>r.label)?42:10;
  const step=c=>c===' '?14:45;
  const width=l=>l.reduce((n,c)=>n+step(c),0);
  const w=Math.max(240,left+Math.max(...lines.map(r=>width(r.line)))+10);
  svg.setAttribute('viewBox','0 0 '+w+' '+(lines.length*58+6));
  svg.setAttribute('width',w);svg.setAttribute('role','img');
  svg.setAttribute('style','max-width:100%;height:auto;display:block;margin:auto');
  const alt=[];
  lines.forEach(({key,label,line},i)=>{
   const y=i*58+3;
   add('rect',{x:1,y,width:w-2,height:54,rx:14,fill:i%2?'#fff5de':'#e6f8f5'});
   const text=(x,t)=>add('text',{x,y:y+33,'font-family':'system-ui','font-size':16,'font-weight':700,fill:'#123957','text-anchor':'middle'},svg,t);
   if(label)text(left/2,label);
   let x=label?left:Math.round((w-width(line))/2);
   alt.push((label?label+': ':'')+line.filter(c=>c!==' ').map(c=>c==='+'?'plus':/[○□]/.test(c)?'empty':key==='melon'?'melon slice':key).join(', '));
   for(const c of line){
    if(c==='+')text(x+20,'+');
    else if(/[○□]/.test(c))add('rect',{x:x+3,y:y+10,width:34,height:34,rx:8,fill:'white',stroke:'#42716c','stroke-width':2,'stroke-dasharray':'4 3'});
    else if(c!==' '){
     const g=add('g',{transform:'translate('+x+' '+(y+7)+')','data-picture':key});
     for(const [fill,d] of art[key].slice(1))add('path',{fill,d},g);
    }
    x+=step(c);
   }
  });
  svg.setAttribute('aria-label',alt.join('. '));
  host.append(svg);host.hidden=false;
 }
 return {prepare,draw};
})();
"use strict";
// Accessible SVG diagrams drawn from question data; no external images required.
function renderQuestionVisual(question,target){
  const host=target||document.getElementById("questionVisual");
  if(!host)return;
  host.replaceChildren();
  host.hidden=true;
  if(!question)return;
  const q=question;
  if(q.pictures)return MQPictures.draw(host,q.pictures);
  if(q.coin){
    const img=document.createElement('img');img.src='ec/'+q.coin+'c.webp';img.alt='EC coin marked '+q.coin;img.width=100;host.append(img);host.hidden=false;return;
  }
  const bars=q.model?.includes('■')&&q.model.split('\n').map(row=>row.match(/^([^■□]*?)([■□]+)\s*$/));
  if(q.clock||q.tiles||q.line||bars&&bars.every(Boolean)){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const add=(type,props,txt)=>{
      const item=document.createElementNS('http://www.w3.org/2000/svg',type);
      for(const [k,v] of Object.entries(props))item.setAttribute(k,v);
      if(txt!=null)item.textContent=String(txt);svg.append(item);
    };
    const label=(x,y,t)=>add('text',{x,y,'text-anchor':'middle','font-size':16,fill:'#123957'},t);
    const rule=(x1,y1,x2,y2,width=2)=>add('line',{x1,y1,x2,y2,stroke:'#066259','stroke-width':width,'stroke-linecap':'round'});
    let w=360,h=180,alt='';
    if(q.clock){
      const [hour,min]=q.clock;w=h=220;
      add('circle',{cx:110,cy:110,r:106,fill:'#fffcf1',stroke:'#0a6059','stroke-width':3});
      const xy=(n,r)=>[110+r*Math.sin(n*Math.PI/6),110-r*Math.cos(n*Math.PI/6)];
      for(let i=1;i<=12;i++){const [x,y]=xy(i,86);label(x,y+6,i)}
      rule(110,110,...xy(hour+min/60,46),7);rule(110,110,...xy(min/5,72),3);
      alt='Short hand '+(min?'between '+hour+' and '+(hour%12+1):'at '+hour)+', long hand at '+(min?6:12);
    }else if(q.line){
      const top=Math.max(...q.line)+2;let prev;
      rule(27,8,27,144);rule(27,144,344,144);
      q.line.forEach((v,i)=>{const x=56+85*i,y=144-128*v/top;
        if(prev)rule(...prev,x,y,3);prev=[x,y];
        add('circle',{cx:x,cy:y,r:5,fill:'#ac3f13'});label(x,y-10,v);label(x,166,['Mon','Tue','Wed','Thu'][i]);
      });alt='Sales from Monday through Thursday: '+q.line.join(', ');
    }else{
      const rows=q.tiles?[['','','■'.repeat(q.tiles[0])+'□'.repeat(q.tiles[1]-q.tiles[0])]]:bars;
      const left=rows.some(r=>r[1].trim())?96:4;
      const step=Math.min(46,(w-left-4)/Math.max(...rows.map(r=>r[2].length)));
      h=rows.length*44+6;
      rows.forEach(([,name,str],i)=>{
        if(name.trim())label(46,30+i*44,name.trim());
        [...str].forEach((c,j)=>add('rect',{x:left+j*step,y:7+i*44,width:step-3,height:32,rx:2,fill:c==='■'?'#1964ae':'white',stroke:'#12416a'}));
      });alt=rows.map(([,name,str])=>name.trim()+' '+[...str].filter(c=>c==='■').length+' filled out of '+str.length).join(', ');
    }
    svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('width',w);svg.setAttribute('role','img');svg.setAttribute('aria-label',alt);
    host.append(svg);host.hidden=false;return;
  }
  if(question?.model){
    const card=document.createElement('div');
    card.style='font:600 clamp(16px,3.2vw,23px)/1.55 system-ui;white-space:pre-wrap;overflow-wrap:anywhere;text-align:center;background:#edfaf8;color:#064c51;border-radius:12px;padding:12px';
    card.textContent=window.MQC_formatNumberGroups(question.model);
    host.append(card);host.hidden=false;return;
  }
  const info=question&&question.visual;
  if(!info||!info.kind)return;
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  svg.setAttribute("viewBox","0 0 640 210");
  svg.setAttribute("role","img");
  svg.setAttribute("focusable","false");
  svg.setAttribute("aria-label",info.title||"Mathematics diagram supporting this question");
  function el(tag,attributes={},label){
    const e=document.createElementNS(ns,tag);
    for(const [key,val] of Object.entries(attributes))e.setAttribute(key,String(val));
    if(label!==undefined)e.textContent=window.MQC_formatNumberGroups(String(label));
    svg.appendChild(e);
    return e;
  }
  function label(x,y,value,opts={}){
    return el("text",{x,y,"text-anchor":opts.anchor||"middle","font-size":opts.font||18,fill:opts.color||"#153b45","font-weight":opts.weight||700},value);
  }
  function line(x1,y1,x2,y2,color="#18697b",weight=3){return el("line",{x1,y1,x2,y2,stroke:color,"stroke-width":weight,"stroke-linecap":"round"});}
  function dot(x,y,r=10,color="#40a881"){return el("circle",{cx:x,cy:y,r,fill:color,stroke:"#166c75","stroke-width":2});}
  function rect(x,y,w,h,fill="#75cdbc"){return el("rect",{x,y,width:w,height:h,rx:7,fill,stroke:"#176b7b","stroke-width":2});}
  const type=info.kind;
  if(type==="array"){
    const rows=Math.max(1,Math.min(12,Number(info.rows)||2)),cols=Math.max(1,Math.min(12,Number(info.cols)||3));
    const spacing=Math.min(43,145/rows,550/cols),x0=320-(cols-1)*spacing/2,y0=100-(rows-1)*spacing/2;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)dot(x0+j*spacing,y0+i*spacing,Math.min(10,spacing*.28),i%2?"#ffd27d":"#55b8ac");
    label(320,196,rows+" rows × "+cols+" columns",{font:15});
  } else if(type==="dots"){
    const count=Math.max(1,Math.min(20,Number(info.count)||5));
    for(let i=0;i<count;i++)dot(70+(i%10)*55,75+Math.floor(i/10)*65,14,i%2?"#ffe0a4":"#60beb8");
    if(info.title)label(320,195,info.title,{font:16});
  } else if(type==="numberLine"||type==="ruler"){
    const start=Number(info.start)||0,step=Number(info.step)||1,units=Math.max(5,Math.min(20,Number(info.units)||10));
    const length=type==="ruler"?Math.min(units,12):5;
    line(55,112,580,112);
    for(let i=0;i<=length;i++){
      const x=55+i*525/length;line(x,102,x,122,"#195e70",3);
      const val=type==="ruler"?i:start+i*step;label(x,149,val,{font:15});
    }
    label(320,50,type==="ruler"?"Length scale (centimetres)":"Number line",{font:16});
  } else if(type==="bars"){
    const labels=Array.isArray(info.labels)?info.labels.slice(0,4):["A","B"];
    const values=Array.isArray(info.values)?info.values.slice(0,4).map(Number):[1,2];
    const max=Math.max(1,...values);
    const w=90,gap=25,start=320-(labels.length*w+(labels.length-1)*gap)/2;
    line(75,170,565,170,"#417887",2);
    labels.forEach((name,i)=>{
      const x=start+i*(w+gap),height=110*Math.max(0,values[i])/max;
      rect(x,170-height,w,height,i%2?"#f4ba70":"#66c9bb");
      label(x+w/2,161-height,values[i],{font:16});
      label(x+w/2,196,String(name).slice(0,12),{font:14});
    });
    if(info.title)label(320,29,info.title,{font:15});
  } else if(type==="polygon"){
    const sides=Math.max(3,Math.min(8,Number(info.sides)||4)),points=[];
    for(let i=0;i<sides;i++){const t=-Math.PI/2+i*2*Math.PI/sides;points.push([320+72*Math.cos(t),98+72*Math.sin(t)]);}
    el("polygon",{points:points.map(p=>p.join(",")).join(" "),fill:"#9ce1cf",stroke:"#197888","stroke-width":5});
    label(320,196,sides+" straight sides",{font:16});
  } else if(type==="angle"){
    const deg=Math.max(5,Math.min(170,Number(info.degrees)||60)),theta=deg*Math.PI/180;
    line(245,160,405,160);line(245,160,245+155*Math.cos(theta),160-155*Math.sin(theta));
    el("path",{d:"M284 160 A39 39 0 0 0 "+(245+39*Math.cos(theta))+" "+(160-39*Math.sin(theta)),fill:"none",stroke:"#ef9e50","stroke-width":6});
    label(320,196,deg+"°",{font:20});
  } else if(type==="clock"){
    el("circle",{cx:320,cy:103,r:83,fill:"#fff9e4",stroke:"#167688","stroke-width":5});
    for(let i=1;i<=12;i++){const a=i*Math.PI/6;label(320+68*Math.sin(a),108-68*Math.cos(a),i,{font:14});}
    const hour=Number(info.hour)||2,minute=Number(info.minute)||0;
    const ah=(hour+minute/60)*Math.PI/6,am=minute*Math.PI/30;
    line(320,103,320+48*Math.sin(ah),103-48*Math.cos(ah),"#124c66",6);
    line(320,103,320+65*Math.sin(am),103-65*Math.cos(am),"#c47c38",3);dot(320,103,5,"#124c66");
  } else if(type==="compass"){
    const points=[["N",320,35],["E",435,106],["S",320,194],["W",205,106]];
    for(const [t,x,y] of points)label(x,y,t,{font:20});
    line(320,51,320,174);line(240,108,401,108);
    el("polygon",{points:"320,54 308,106 332,106",fill:"#ee9667"});
    el("polygon",{points:"320,164 308,109 332,109",fill:"#6abfac"});
    dot(320,108,5,"#fff9df");
  } else if(type==="cubes"){
    const n=Math.max(1,Math.min(7,Number(info.count)||3));
    for(let i=0;i<n;i++){
      const x=80+i*78,y=78;
      rect(x,y,55,55,i%2?"#fbd696":"#89d5c7");
      el("polygon",{points:`${x},${y} ${x+17},${y-18} ${x+72},${y-18} ${x+55},${y}`,fill:"#c7f0df",stroke:"#176b7b","stroke-width":2});
      el("polygon",{points:`${x+55},${y} ${x+72},${y-18} ${x+72},${y+37} ${x+55},${y+55}`,fill:"#51adab",stroke:"#176b7b","stroke-width":2});
    }
    label(320,191,n+" separate cubes",{font:17});
  } else if(type==="money"){
    host.innerHTML=mqMoney();host.hidden=false;return;
  } else return;
  host.appendChild(svg);
  host.hidden=false;
}
