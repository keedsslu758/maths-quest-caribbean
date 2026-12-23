"use strict";
// Fruit and toy pictures replace counting dots, and the vote blocks in Grades K-2.
// Only the display changes: question data and answer keys stay as they are.
window.MQPictures=(()=>{
  const FRUIT=['🍌','🍍','🥭','🍉','🥥'],TOY=['⚽','🚗','🎈','🧸'];
  // Objects named in a question must match what is drawn.
  const NAMED=[[/shells?\b/i,'🐚'],[/flags?\b/i,'🚩'],[/coconuts?\b/i,'🥥'],[/flowers?\b/i,'🌺'],[/cherr(y|ies)\b/i,'🍒'],
    [/stars?\b/i,'⭐'],[/grapes?\b/i,'🍇'],[/mango(es)?\b/i,'🥭'],[/crayons?\b/i,'🖍️']];
  // Named objects with no suitable picture keep their dots.
  const KEEP=/\b(pebbles?|stickers?|cards?|beads?|buttons?|cups?|plums?)\b/i;
  const ROW={fish:'🐠',birds:'🦜'};
  const OTHER=/[◆★♥▲△▭]/; // shape patterns: a dot there is a shape, not a counter
  const young=q=>['K','1','2'].includes(q.grade);
  function parse(q,text){
    if(!text||q.tiles||q.line||OTHER.test(text))return null;
    const rows=[];
    for(const line of text.split('\n')){
      const m=line.match(/^([^●○■□]*?)\s*((?:[●○] *)+|[■□]+)\s*$/);
      if(!m||/[■□]/.test(m[2])&&!young(q))return null;
      rows.push({name:m[1].trim(),marks:m[2].trim()});
    }
    return rows;
  }
  function picture(q,rows){
    const stem=q.question.split('\n')[0];
    const pick=list=>list[[...stem+q.model].reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,7)%list.length];
    if(rows.some(r=>/[■□]/.test(r.marks))){
      // Vote rows share one toy, never the thing a row is named after.
      const names=rows.map(r=>r.name.toLowerCase());
      return pick(TOY.filter(t=>!(t==='⚽'&&names.includes('ball'))&&!(t==='🚗'&&names.includes('car'))));
    }
    const named=NAMED.find(([re])=>re.test(stem));
    if(named)return named[1];
    return KEEP.test(stem)?null:pick(FRUIT.concat(TOY));
  }
  function draw(q,target,text){
    const rows=parse(q,text);
    if(!rows)return false;
    const shared=picture({...q,model:q.model||text},rows);
    if(!shared&&!rows.every(r=>ROW[r.name.toLowerCase()]))return false;
    const card=document.createElement('div');
    card.style='display:inline-block;text-align:left;background:#edfaf8;color:#064c51;border-radius:12px;padding:10px 12px;max-width:100%';
    for(const {name,marks} of rows){
      const row=document.createElement('div');
      row.style='display:flex;align-items:center;flex-wrap:wrap;row-gap:4px;margin:4px 0';
      const icon=ROW[name.toLowerCase()]||shared;
      const marksList=[...marks.replace(/ {2,}/g,'|').replace(/ /g,'')];
      const filled=marksList.filter(c=>c==='●'||c==='■').length;
      row.setAttribute('role','img');
      row.setAttribute('aria-label',(name?name+': ':'')+filled+' pictures'+(marksList.some(c=>c==='○'||c==='□')?' and some empty spaces':''));
      if(name){const label=document.createElement('span');label.textContent=name;label.style='font-weight:700;min-width:3.8em';row.append(label);}
      for(const mark of marksList){
        const cell=document.createElement('span'),empty=mark==='○'||mark==='□';
        const size='display:inline-block;width:1.45em;height:1.45em;line-height:1.45em;text-align:center;font-size:clamp(17px,5vw,28px)';
        cell.style=mark==='|'?'display:inline-block;width:14px':size+(empty?';border:2px dashed #66a9a0;border-radius:50%;box-sizing:border-box':'');
        if(!empty&&mark!=='|')cell.textContent=icon;
        row.append(cell);
      }
      card.append(row);
    }
    target.append(card);target.hidden=false;return true;
  }
  // Keep the wording in step with what is on screen.
  function words(q,text){
    const rows=q&&text&&parse(q,q.model);
    if(!rows)return text;
    if(rows.some(r=>/[■□]/.test(r.marks)))
      return text.replace(/■/g,'picture').replace(/\bblock(s?)\b/gi,'picture$1').replace(/\bbar(s?)\b/gi,'row$1');
    if(!picture(q,rows)&&!rows.every(r=>ROW[r.name.toLowerCase()]))return text;
    return text.replace(/\bdot(s?)\b/g,'picture$1');
  }
  return {draw,words};
})();
// Accessible SVG diagrams drawn from question data; no external images required.
function renderQuestionVisual(question,target){
  const host=target||document.getElementById("questionVisual");
  if(!host)return;
  host.replaceChildren();
  host.hidden=true;
  if(!question)return;
  const q=question;
  if(window.MQPictures.draw(q,host,q.model))return;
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
