'use strict';
window.mountBloom=function(root,owner){
 const teacher=owner.role==='teacher';
 const active=()=>profile===owner&&root.isConnected;
 const call=(op,args={})=>MQC_API.bloom({op,...args});
 function add(parent,tag,text=''){
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
 }
 root.className='bloom-tasks';
 const alert=add(root,'p');alert.setAttribute('role','status');
 function button(p,label,action){
  const b=add(p,'button',label);b.type='button';b.className='secondary-button';
  b.onclick=async()=>{
   if(!active())return;
   b.disabled=true;alert.textContent='';
   try{await action()}catch(e){alert.textContent=e.message;alert.scrollIntoView({block:'center'})}finally{b.disabled=false}
  };
  return b;
 }
 function field(p,label,tag='input'){
  const l=add(p,'label',label+' ');return add(l,tag);
 }
 add(root,'style',`
 .bloom-tasks article.bq{--wash:#e7f4ff;--ink:#145490;margin:18px 0;padding:clamp(12px,3vw,24px);background:white;color:#123350;border:1px solid #cee2ea;border-radius:20px;box-shadow:0 5px 18px #163c5510;text-align:left;font:1rem/1.5 Nunito,system-ui,sans-serif}
 .bloom-tasks .bq.cash{--wash:#fff3d8;--ink:#814907}
 .bloom-tasks .bq.shape{--wash:#e0f8ee;--ink:#08614e}
 .bq-money{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
 .bq-money a{background:white;color:#163851;border-radius:12px;padding:6px;max-width:29%;font-size:1rem}
 .bq-money img{display:block;width:100px;max-width:100%;height:110px;object-fit:contain}
 .bq-money img[hidden]{display:none}
 .bq .sr-model{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 .bq strong{display:block;font-size:clamp(1.15rem,3vw,1.5rem);line-height:1.35;margin:12px 0;white-space:pre-line}
 .bq .bloom-model{background:var(--wash);font:600 clamp(1rem,3vw,1.28rem)/1.55 system-ui;padding:14px;white-space:pre-wrap;color:#14384c}
 .bq svg{display:block;margin:auto;width:100%;max-width:380px;max-height:200px}
 .bq .objects{font-size:clamp(26px,5vw,40px);word-break:normal}
 .bq .tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:10px}
 .bloom-tasks .bq .tile{box-sizing:border-box;display:flex;align-items:center;gap:10px;border:2px solid #d4e4ed;border-radius:14px;background:white;color:#123350;padding:12px;text-align:left;margin:0;font:600 1.06rem/1.4 system-ui;white-space:normal;overflow-wrap:anywhere;min-height:54px}
 .bq .tile span{padding:5px 10px;border-radius:9px;color:var(--ink);background:var(--wash)}
 .bloom-tasks .bq .tile[aria-pressed=true]{background:var(--ink);color:white}
 .bq textarea{box-sizing:border-box;border:2px solid #afc9d7;border-radius:12px}
 .bq .tile:focus-visible{outline:3px solid #f90}
 `);
 // Only the teacher review path receives answer keys. Ambiguous cases stay unmarked.
 function assess(q,value){
  const key=String(q.answer??'').trim().replace(/^'(?=[+=])/,'');
  if(!key||!value||value.startsWith('✎1:'))return null;
  if(q.options.length){
   const choices=q.options.filter(v=>v===key||v.replace(/^[A-Z][.)] +/,'').trim().toLowerCase()===key.toLowerCase());
   return choices.length===1&&q.options.includes(value)?choices[0]===value:null;
  }
  if(/explain|draw|show|why|sketch|estimate|justify|simplest|in words|round|decimal places|as a fraction|write a|prove|or more/i.test(q.stem)||q.stem.split('?').length>2||q.picture?.includes('?'))return null;
  const rational=s=>{
   const m=s.trim().replace(/−/g,'-').replace(/(?<=\d)[ \u00a0](?=\d{3}\b)/g,'').match(/^(-?\d{1,10})(?:\.(\d{1,8})|\s*\/\s*([1-9]\d{0,7}))?$/);
   if(!m)return null;
   return [BigInt(m[1]+(m[2]||'')),BigInt(m[3]||'1'+'0'.repeat((m[2]||'').length))];
  };
  const a=rational(key),b=rational(value);
  if(!a||!b)return null;
  return a[0]*b[1]===a[1]*b[0];
 }
 function readSketch(value){
  if(!value.startsWith('✎1:'))return null;
  const [path,...rest]=value.slice(3).split('\n');
  if(path.length>1997||!path.split(';').every(p=>/^[RGB]?(?:[0-9a-f]{4})+$/.test(p)))return null;
  return {path,note:rest.join('\n')};
 }
 function board(card,value,editable){
  const saved=readSketch(value);
  if(!editable&&!saved)return;
  const area=add(card,'div'),canvas=add(area,'canvas');
  canvas.width=768;canvas.height=768;
  canvas.setAttribute('aria-label','Drawing grid. You may describe your drawing in the answer box instead.');
  canvas.style.cssText='display:block;width:100%;max-width:390px;height:auto;border:1px solid #87a9ba;background:white;'+(editable?'touch-action:none':'');
  const ctx=canvas.getContext('2d');
  let strokes=saved?saved.path.split(';'):[],current='',pointer=null,tool='Pen',ink='';
  const colours={'':'#174562',R:'#ba233b',G:'#00754b',B:'#5939cc'},past=[],future=[];
  const draw=()=>{
   ctx.clearRect(0,0,768,768);ctx.lineWidth=1;ctx.strokeStyle='#d6e4ea';
   for(let i=0;i<769;i+=48){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(768,i);ctx.moveTo(i,0);ctx.lineTo(i,768);ctx.stroke()}
   ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
   for(const raw of [...strokes,current]){
    const prefix=/^[RGB]/.test(raw)?raw[0]:'';
    const path=raw.slice(prefix.length);
    ctx.strokeStyle=colours[prefix];
    if(!path)continue;
    ctx.beginPath();
    for(let i=0;i<path.length;i+=4){
     const x=parseInt(path.slice(i,i+2),16)*3,y=parseInt(path.slice(i+2,i+4),16)*3;
     if(!i)ctx.moveTo(x,y);ctx.lineTo(x+.1,y);
    }
    ctx.stroke();
   }
  };
  draw();
  if(!editable)return;
  const info=add(area,'p','Use the grid or type a description. Save your draft to keep the drawing.');
  const encode=path=>path?'✎1:'+path+'\n'+editable.value:editable.value;
  editable.response=()=>encode(strokes.join(';'));
  function fit(path){
   if(encode(path).length>2000){info.textContent='Drawing or note too long. Undo a stroke or shorten your note.';return false}
   editable.maxLength=path?2000-path.length-4:2000;
   return true;
  }
  fit(strokes.join(';'));
  const point=e=>{
   const rect=canvas.getBoundingClientRect();
   return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height].map(x=>Math.max(0,Math.min(255,Math.round(x*255))).toString(16).padStart(2,'0')).join('');
  };
  function change(next,from=past,to=future){
   if(!fit(next.join(';')))return;
   from.push(strokes);
   if(from.length>80)from.shift();
   if(to===future)future.length=0;
   strokes=next;draw();
  }
  const xy=p=>[parseInt(p.slice(0,2),16),parseInt(p.slice(2,4),16)];
  const hex=n=>Math.round(n).toString(16).padStart(2,'0');
  function touches(raw,x,y){
   const p=raw.replace(/^[RGB]/,'');
   let [a,b]=xy(p);
   for(let i=0;i<p.length;i+=4){
    const [c,d]=xy(p.slice(i)),u=c-a,v=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));
    if(Math.hypot(x-a-u*t,y-b-v*t)<7)return true;
    a=c;b=d;
   }
   return false;
  }
  let start;
  canvas.onpointerdown=e=>{
   if(pointer!==null||editable.matches(':disabled'))return;
   start=point(e);
   if(tool==='Eraser'){
    const i=strokes.findLastIndex(p=>touches(p,...xy(start)));
    if(i>=0)change(strokes.filter((_,j)=>j!==i));
    return;
   }
   pointer=e.pointerId;canvas.setPointerCapture(pointer);current=ink+start;draw();
  };
  canvas.onpointermove=e=>{
   if(e.pointerId!==pointer)return;
   const end=point(e),[x,y]=xy(start),[u,v]=xy(end);
   let p=start+end;
   if(tool==='Pen'){
    if(current.endsWith(end))return;
    p=current.slice(ink.length)+end;
   }
   if(tool==='Rectangle')p=start+hex(u)+hex(y)+end+hex(x)+hex(v)+start;
   if(tool==='Triangle')p=hex((x+u)/2)+hex(y)+hex(x)+hex(v)+end+hex((x+u)/2)+hex(y);
   if(tool==='Oval')p=Array.from({length:33},(_,i)=>{
    const a=i*Math.PI/16;
    return hex((x+u+(u-x)*Math.cos(a))/2)+hex((y+v+(v-y)*Math.sin(a))/2)
   }).join('');
   if(fit([...strokes,ink+p].join(';')))current=ink+p;
   draw();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
   if(e.pointerId!==pointer)return;
   const done=current;current='';pointer=null;
   if(e.type!=='pointercancel')change([...strokes,done]);
   fit(strokes.join(';'));draw();
  };
  for(const mode of ['Pen','Line','Rectangle','Triangle','Oval','Eraser'])
   button(area,mode,()=>{if(pointer===null){tool=mode;info.textContent=mode==='Eraser'?'Tap a stroke or shape to erase it.':mode+' selected. Drag on the grid.'}});
  for(const [name,key] of Object.entries({Navy:'',Red:'R',Green:'G',Purple:'B'}))
   button(area,name,()=>{if(pointer===null){ink=key;if(tool==='Eraser')tool='Pen';info.textContent=name+' '+tool}});
  function restore(src,dest){
   if(pointer===null&&src.length&&fit(src.at(-1).join(';'))){dest.push(strokes);strokes=src.pop();draw()}
  }
  button(area,'Undo',()=>restore(past,future));
  button(area,'Redo',()=>restore(future,past));
  button(area,'Clear grid',()=>{if(pointer===null&&confirm('Clear this drawing?'))change([])});
 }
 function promptKey(q){
  return q.stem.toLowerCase().replace(/\d+(?:\.\d+)?/g,'#').replace(/\s+/g,' ').trim();
 }
 function learningModel(panel,s){
  const svg=(art,w=320,h=170)=>{
   const node=add(panel,'div');
   node.setAttribute('aria-hidden','true');
   node.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" fill="#123350" font-size="13" text-anchor="middle">'+art+'</svg>';
   return true;
  };
  const line=(x,y,a,b,c='#156d67',width=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+width+'"/>';
  const text=(x,y,v)=>'<text x="'+x+'" y="'+y+'">'+v+'</text>';
  const files={'5¢':'5c.webp','10¢':'10c.webp','25¢':'25c.jpg','$1':'1.webp','$5':'5.webp','$10':'10.jpg','$20':'20.webp','$50':'50.jpg','$100':'100.webp'};
  function money(values,letters=false){
   const group=add(panel,'div');group.className='bq-money';
   values.forEach((v,i)=>{
    const card=add(group,'a');card.href='ec/'+files[v];card.target='_blank';card.rel='noopener';
    const img=add(card,'img');img.loading='lazy';img.alt='';img.onerror=()=>{img.hidden=true};img.src=card.href;
    add(card,'span',(letters?String.fromCharCode(65+i)+' · ':'')+(v.startsWith('$')?'EC':'')+v);
   });
   return true;
  }
  let m;
  if((m=s.match(/^EC coins • A: (5¢|10¢|25¢)\s+B: (5¢|10¢|25¢)/)))return money(m.slice(1),true);
  if(/^One each: /.test(s)){
   const list=s.slice(10).split(/, | and /);
   if(list.length<=6&&list.every(v=>Object.hasOwn(files,v)))return money(list);
  }
  if((m=s.match(/Change: ((?:\d+¢ \+ ){1,5}\d+¢)$/))){
   const list=m[1].split(' + ');
   if(list.every(v=>Object.hasOwn(files,v))){add(panel,'div','Change shown');return money(list)}
  }
  if((m=s.match(/^Clock • (\d{1,2}):(\d\d)$/))&&+m[1]<=23&&+m[2]<60){
   let art='<circle cx="85" cy="85" r="81" fill="white" stroke="#156d67" stroke-width="4"/>';
   for(let i=1;i<=12;i++)art+=text(85+64*Math.sin(i*Math.PI/6),90-64*Math.cos(i*Math.PI/6),i);
   const hand=(deg,len,c,w)=>line(85,85,85+len*Math.sin(deg*Math.PI/180),85-len*Math.cos(deg*Math.PI/180),c,w);
   return svg(art+hand(m[1]*30+m[2]*.5,37,'#123350',6)+hand(m[2]*6,53,'#c13f18',3)+'<circle cx="85" cy="85" r="4"/>',170);
  }
  if((m=s.match(/^Ribbon pieces • A = (\d+)\/(\d+) m, B = (\d+)\/(\d+) m$/))){
   const pairs=[[+m[1],+m[2]],[+m[3],+m[4]]];
   if(pairs.some(([n,d])=>!d||d>24||n>d))return false;
   return svg(pairs.map(([n,d],i)=>text(15,30+i*44,i?'B':'A')+Array.from({length:d},(_,j)=>'<rect x="'+(32+j*280/d)+'" y="'+(10+i*44)+'" width="'+280/d+'" height="30" fill="'+(j<n?'#3ca89a':'white')+'" stroke="#123350"/>').join('')).join(''),320,100);
  }
  if((m=s.match(/^Use a unit grid\. A\((\d+), (\d+)\), B\((\d+), (\d+)\), C\((\d+), (\d+)\)/))){
   const a=m.slice(1).map(Number),n=Math.max(...a,5)+1;
   if(n>15)return false;
   let art='';
   for(let i=0;i<=n;i++){
    const x=22+20*i,y=22+20*(n-i),end=22+20*n;
    art+=line(x,22,x,end,i?'#acd1cd':'#123350',1)+line(22,y,end,y,i?'#acd1cd':'#123350',1)+text(x,end+16,i)+text(10,y+4,i);
   }
   for(let i=0;i<6;i+=2){
    const x=22+20*a[i],y=22+20*(n-a[i+1]);
    art+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#b6360d"/>'+text(x+(i?10:-10),y-4,'ABC'[i/2]);
   }
   return svg(art,44+n*20,44+n*20);
  }
  if((m=s.match(/^Turn A = (\d+)° clockwise\. Turn B = (\d+)° clockwise\./))&&m.slice(1).every(v=>v>0&&v<360)){
   return svg(m.slice(1).map((v,i)=>{
    const x=80+160*i,r=v*Math.PI/180,a=x+48*Math.sin(r),b=77-48*Math.cos(r);
    return line(x,77,x,16,'#456')+line(x,77,a,b)+'<path d="M'+x+' 29 A48 48 0 '+(v>180?1:0)+' 1 '+a+' '+b+'" fill="none" stroke="#c13f18" stroke-width="3"/><path transform="translate('+a+' '+b+') rotate('+v+')" d="M3 0L-6 -5V5Z" fill="#c13f18"/>'+text(x,150,i?'B':'A');
   }).join(''));
  }
  if((m=s.match(/^Right triangle ABC • A = (\d+)°, C = 90°/))&&m[1]>=10&&m[1]<=80){
   const t=Math.tan(m[1]*Math.PI/180),w=Math.min(220,115/t),h=t*w;
   return svg(line(40,135,40+w,135)+line(40+w,135,40+w,135-h)+line(40,135,40+w,135-h)+text(28,150,'A')+text(50+w,150,'C')+text(50+w,135-h,'B')+line(30+w,125,40+w,125)+line(30+w,125,30+w,135));
  }
  return false;
 }
 function diagram(p,s){
  if(learningModel(p,s))return;
  // Only fixed drawings and numeric captures enter the SVG. Keep supplied text separate.
  let m,art='';
  const label=(x,y,v)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="17" fill="#133554">'+v+'</text>';
  const coin=(x,v)=>'<circle cx="'+x+'" cy="61" r="38" fill="#d5dce0" stroke="#677888" stroke-width="3"/><circle cx="'+x+'" cy="61" r="33" fill="none" stroke="white" stroke-width="2"/>'+label(x,54,'EC')+label(x,77,v);
  if((m=s.match(/^EC coins • A: (\d+¢)\s+B: (\d+¢)/))){
   art=coin(95,m[1])+coin(225,m[2])+label(95,124,'A')+label(225,124,'B');
  }else if(s==='One each: $20, $10 and $5'){
   art=[20,10,5].map((v,i)=>'<g transform="translate('+ (6+i*105)+' 5)"><rect width="94" height="128" rx="9" fill="'+['#75479e','#215fa4','#187556'][i]+'"/><path fill="#ffffff88" d="M6 82L32 37L56 66L70 45L88 82Z"/><rect x="5" y="87" width="84" height="30" rx="6" fill="white"/>'+label(47,108,'EC$'+v)+'</g>').join('');
  }else if((m=s.match(/^Rectangular garden • (\d+) m by (\d+) m/))){
   const scale=Math.min(225/m[1],98/m[2]),w=m[1]*scale,h=m[2]*scale;
   art='<rect x="'+(145-w/2)+'" y="'+(82-h/2)+'" width="'+w+'" height="'+h+'" fill="#91cd68" stroke="#805331" stroke-width="4"/>'+label(145,21,m[1]+' m')+label(179+w/2,88,m[2]+' m');
  }else if((m=s.match(/^Circle with centre O and radius (\d+) cm\. A and B are opposite/))){
   art='<circle cx="160" cy="70" r="62" fill="#fff" stroke="#197e70" stroke-width="3"/><path stroke="#197e70" stroke-width="3" d="M98 70H222"/><circle cx="160" cy="70" r="4"/>'+label(83,76,'A')+label(237,76,'B')+label(160,94,'O')+label(184,61,m[1]+' cm');
  }else if((m=s.match(/^Model: (ball|tin|party hat|die|cereal box)\./))){
   art=({ball:'<circle cx="160" cy="70" r="58" fill="#ee7734"/><path d="M122 93Q109 44 164 27" stroke="#ffd896" stroke-width="10" fill="none"/>',tin:'<path fill="#19978f" d="M118 22H202V116Q160 142 118 116Z"/><ellipse cx="160" cy="22" rx="42" ry="13" fill="#8ed7cc"/>','party hat':'<path fill="#eb6953" d="M160 7L101 113Q160 149 219 113Z"/><path stroke="#ffd354" stroke-width="14" d="M121 80L177 47"/>'})[m[1]];
   if(!art){
    const die=m[1]==='die';
    art='<g transform="'+(die?'translate(0 22) scale(1 .8)':'translate(48 0) scale(.7 1)')+'"><path fill="#2983bc" d="M100 32H190V132H100Z"/><path fill="#8ed2ec" d="M100 32L130 7H220L190 32Z"/><path fill="#16578b" d="M190 32L220 7V107L190 132Z"/>'+(die?'<g fill="white"><circle cx="122" cy="56" r="8"/><circle cx="168" cy="108" r="8"/><circle cx="145" cy="82" r="8"/></g>':label(145,88,'Cereal'))+'</g>';
   }
  }
  if(!art&&(m=s.match(/Change: (\d+¢) \+ (\d+¢) \+ (\d+¢)$/))){
   art=label(160,128,'Change')+coin(60,m[1])+coin(160,m[2])+coin(260,m[3]);
  }
  if(art){
   const el=add(p,'div');el.setAttribute('aria-hidden','true');
   el.innerHTML='<svg viewBox="0 0 320 140">'+art+'</svg>';
  }
 }
 function teacherRows(s){
  const lines=s.trim().split('\n');
  const chart=lines.map(line=>line.match(/^([a-z]+) +([■●★]+)$/i));
  if(chart.every(m=>m&&MQPictures.identify(m[1])))return chart.map(([,label,marks])=>({label,key:MQPictures.identify(label),marks:marks.replaceAll('★','●')}));
  const icons={'🥭':'mango','⭐':'star','🥥':'coconut','🍌':'banana','🟢':'lime','🔴':'cherry'};
  if(!/^[🥭⭐🥥🍌\s]+$/u.test(s)&&!/^Bananas\n[🍌\s]+Limes\n[🟢\s]+Cherries\n[🔴\s]+$/u.test(s))return;
  const rows=[];
  for(const line of lines){
   const marks=Array.from(line.replace(/\s/g,''));
   if(!marks.length||!icons[marks[0]])continue;
   if(!marks.every(c=>c===marks[0]))return;
   rows.push({key:icons[marks[0]],label:'',marks:'●'.repeat(marks.length)});
  }
  if(rows.length)return rows;
 }
 function tiles(p,q,input){
  const grid=add(p,'div');grid.className='tiles';
  const nodes=q.options.map((value,i)=>{
   const el=add(grid,input?'button':'div');el.className='tile';
   if(!/^[A-Z][.)] /.test(value))add(el,'span',String.fromCharCode(65+i));
   const group=value.match(/^[A-Z]\. (\d+) coconuts, then (\d+) coconuts below them$/);

   const shells=value.match(/^[A-Z]\. ([34]) shells (with 1 crossed out|and 1 more shell added)/);
   if(shells&&typeof MQPictures!=='undefined'){
    const minus=shells[2].startsWith('with');
    add(el,'span',value[0]);
    MQPictures.draw(el,[{key:'shell',label:'',marks:'●'.repeat(+shells[1])+(minus?'':'+●')}]);
    const svg=el.querySelector('svg');
    if(minus){
     const last=Array.from(svg.querySelectorAll('g[data-picture]')).at(-1);
     const cross=document.createElementNS(svg.namespaceURI,'path');
     cross.setAttribute('d','M1 1L39 39M1 39L39 1');
     cross.setAttribute('stroke','#aa1639');cross.setAttribute('stroke-width','4');last.append(cross);
    }
    svg.setAttribute('aria-label',value.slice(3));
   }else if(group&&group.slice(1).every(n=>Number(n)<=10)){
    add(el,'span',value[0]);
    MQPictures.draw(el,group.slice(1).map(n=>({key:'coconut',label:'',marks:'●'.repeat(Number(n))})));
   }else add(el,'div',value);
   if(input){el.type='button';el.onclick=()=>{input.value=value;sync()}}
   return el;
  });
  function sync(){nodes.forEach((el,i)=>el.setAttribute('aria-pressed',String(input.value===q.options[i])))}
  if(input){sync();input.parentElement.hidden=true;input.parentElement.setAttribute("style","display:none");input.focus=()=>nodes[0].focus()}
 }
 const LABELS={approved:'Approved',changes:'Needs changes',rejected:'Rejected'};
 function review(row,box,g,q,found){
  const state=add(row,'p');
  const show=status=>{
   state.textContent='Teacher review: '+(LABELS[status]||'Not yet reviewed');
   box.disabled=status==='changes'||status==='rejected';
   if(box.disabled&&box.checked){box.checked=false;box.onchange?.()}
  };
  const verdict=field(row,'Your verdict on question '+q.num,'select');
  verdict.add(new Option('Choose',''));
  for(const [value,label] of Object.entries(LABELS))verdict.add(new Option(label,value));
  const note=field(row,'Review note (optional)');note.maxLength=1000;
  verdict.value=found?.mine||'';note.value=found?.note||'';
  button(row,'Save review',async()=>{
   if(!verdict.value)throw Error('Choose a verdict first.');
   const num=Number(box.value);
   await MQC_API.bloomReview({op:'set',grade:g,num,status:verdict.value,note:note.value});
   const rows=await MQC_API.bloomReview({op:'list',grade:g});
   show(rows.find(v=>v.num===num)?.status);
  });
  show(found?.status);
 }
 function showScene(p,q,required){
  const names='beach fishing bus cricket bakery classroom farm fair kitchen marina market garden shop supermarket'.split(' ');
  // Only authored illustrations supply quantities or price tags.
  const story=q.stem+' '+(q.picture||'');
  const backdrop=typeof MQPictures!=='undefined'?MQPictures.sceneFor(story):null;
  const scene=q.scene||backdrop;
  if(!names.includes(scene))return;
  const essential=q.scene&&['market','garden','shop','supermarket'].includes(scene);
  if(Boolean(essential)!==required)return;
  if(!essential&&q.scene&&backdrop!==scene)return;
  if(essential)p.className+=' with-picture';
  else{p=add(p,'div');p.className='scene-frame'}
  const side=add(p,'div');side.className=essential?'scene-side picture-data':'scene-after';
  const img=add(side,'img');
  img.alt=essential?q.sceneAlt||'':'';
  img.loading='lazy';img.decoding='async';
  img.onerror=()=>essential?img.replaceWith(document.createTextNode(img.alt)):side.remove();
  img.src='assets/scenes/'+scene+'.webp';
 }
 function workbench(card){
  const box=add(card,'details');
  add(box,'summary','Explore with maths tools');
  box.ontoggle=()=>{
   if(!box.open||box.dataset.ready)return;
   box.dataset.ready='yes';
   add(box,'p','Try your own numbers here. Only your answer and drawing are saved.');
   const menu=field(box,'Model','select'),panel=add(box,'div');
   const models={
    Clock:[['Hour',0,23,3],['Minute',0,59,15]],
    Fractions:[['Equal parts',1,16,4],['Shade',0,16,1]],
    Sharing:[['Mangoes',1,40,12],['Groups',1,10,3]],
    Array:[['Rows',1,10,3],['Columns',1,10,4]],
    Graph:[['Mangoes',0,10,4],['Bananas',0,10,6],['Pears',0,10,2]],
    Measurement:[['Length in cm',0,10,5],['Mass in kg',0,10,3],['Volume in mL',0,1000,400]],
    'Base ten':[['Number',0,999,123]],
    Geometry:[['Width',1,12,6],['Height',1,10,4]]
   };
   for(const name of Object.keys(models))add(menu,'option',name).value=name;
   menu.value='Clock';
   menu.onchange=()=>{
    panel.replaceChildren();
    const controls=models[menu.value].map(([name,min,max,value])=>{
     const el=field(panel,name);Object.assign(el,{type:'range',min,max,value});
     el.style.width='100%';return el;
    });
    const view=add(panel,'div');
    const render=()=>{
     view.replaceChildren();
     if(menu.value==='Fractions')controls[1].max=controls[0].value;
     const values=controls.map(el=>Number(el.value)),[a,b]=values;
     const bar=(name,n,max,unit='')=>{
      const line=add(view,'div',name+' '+n+unit);
      const fill=add(line,'div');
      fill.style.cssText='height:18px;background:#117567;border-radius:4px;width:'+100*n/max+'%';
     };
     switch(menu.value){
      case 'Clock':{
       const time='Clock • '+values.map(v=>String(v).padStart(2,'0')).join(':');
       learningModel(view,time);add(view,'strong',time);break;
      }
      case 'Sharing':
       for(let i=0;i<b;i++)add(view,'div','Group '+(i+1)+'  '+'🥭'.repeat(Math.floor(a/b)));
       add(view,'div','Left over  '+'🥭'.repeat(a%b));break;
      case 'Array':
       for(let i=0;i<a;i++)add(view,'div','🥭'.repeat(b)).style.fontSize='min(4vw,18px)';
       add(view,'p',a+' rows of '+b);break;
      case 'Fractions':
       add(view,'strong',b+' of '+a+' parts');
       for(let i=0;i<a;i++)add(view,'span').style.cssText='display:inline-block;height:40px;box-sizing:border-box;border:1px solid navy;width:'+100/a+'%;background:'+(i<b?'#14a998':'white');
       break;
      case 'Graph':
       values.forEach((n,i)=>bar(models.Graph[i][0],n,10));break;
      case 'Measurement':
       bar('Length',a,10,' cm');bar('Mass',b,10,' kg');bar('Volume',values[2],1000,' mL');
       add(view,'small','Full bars represent 10 cm, 10 kg and 1 000 mL respectively.');break;
      case 'Base ten':
       add(view,'strong',String(a));
       ['Hundreds','Tens','Ones'].forEach((label,i)=>add(view,'div',label+'  '+String(a).padStart(3,'0')[i]+'  '+['▦','▮','▪'][i].repeat(+String(a).padStart(3,'0')[i])));break;
      case 'Geometry':
       add(view,'div','Width '+a+' units × height '+b+' units');
       add(view,'div').style.cssText='border:2px solid #12665c;background:#c9f3ef;width:'+a*8+'%;aspect-ratio:'+a+'/'+b;
     }
    };
    controls.forEach(el=>el.oninput=render);render();
   };
   menu.onchange();
  };
 }
 function question(p,q,key,grade){
  const s=q.picture||'';
  p.className='bq'+(/¢|\$|coin|money/i.test(s+q.stem)?' cash':/garden|triangle|Model:|Circle|angle|grid/i.test(s+q.stem)?' shape':'');
  const splitParts=value=>value.replace(/\?\s+(?=[A-Z])/g,'?\n');
  const inPicture=s.includes('?') && /^(Explain|Show) your answer\.$/.test(q.stem);
  const pair=add(p,'div');pair.className='question-pair';
  const copy=add(pair,'div');copy.className='question-copy';
  const prompt=add(copy,'strong',q.num+'. '+splitParts(inPicture?s:q.stem));
  if(prompt.dataset){
   prompt.dataset.reference=MQRef.teacher(grade,q);
   prompt.dataset.strand=q.standard||'';
   prompt.dataset.topic=q.topic||'';
  }
  showScene(pair,q,true);
  const rows=typeof MQPictures!=="undefined"&&s&&teacherRows(s);
  if(rows){
   MQPictures.draw(add(copy,'div'),rows);
  }else if(typeof MQPictures!=="undefined"&&!q.scene&&!s.startsWith('Class poll')&&!/with counters/i.test(q.stem)&&!q.options?.some(o=>/coconuts, then/.test(o))){
   MQPictures.context(copy,q.stem+' '+s,false);
  }
  if(s&&!rows){
   const panel=add(copy,'div');panel.className='bloom-model';
   diagram(panel,s);
   if(s.startsWith('Class poll • Choose one fruit:')){
    const fruit={banana:'🍌',mango:'🥭',melon:'🍈',orange:'🍊',pear:'🍐',lime:'🍋‍🟩'};
    const names=s.slice(s.indexOf(':')+1).trim().replace('.','').split(/, | or /);
    if(names.every(n=>Object.hasOwn(fruit,n))){
     const line=add(panel,'div',names.map(n=>fruit[n]).join('   '));line.className='objects';line.setAttribute('aria-hidden','true');
    }
   }
   const caption=add(panel,'div',inPicture?q.stem:splitParts(s));
   if(/^Clock • (?:[01]?\d|2[0-3]):[0-5]\d$/.test(s)){
    const [hour,minute]=s.split('• ')[1].split(':').map(Number);
    caption.className='sr-model';
    caption.textContent='Clock. Short hand '+(minute?'past ':'on ')+(hour%12||12)+'. Long hand at minute mark '+minute+'.';
   }
   if(/^[🥭⭐\s]+$/u.test(s))caption.className='objects';
  }
  if(typeof p.replaceChildren==='function')workbench(p);
  if(key){
   if(q.options.length)tiles(p,q);
   showScene(p,q,false);
   const details=add(p,'details');add(details,'summary','Answer and marking note');
   const answer=String(q.answer??'').replace(/^'(?=[+=])/,'');
   const match=q.options.filter(v=>v===answer||v.replace(/^[A-Z][.)] +/,'').trim().toLowerCase()===answer.trim().toLowerCase());
   add(details,'p',match.length===1?match[0]:answer);
   if(q.options.length&&match.length!==1)add(details,'small','Check the explanation against the options before marking.');
   add(details,'p',q.rubric);
  }
 }
 const gradeName=g=>g==='K'?'Kindergarten':'Grade '+g;
 if(teacher){
  const guide=add(root,'details');
  guide.className='bloom-builder';
  add(guide,'summary','Getting started • Assign your first questions');
  const steps=add(guide,'ol');
  function step(action,label,after='.'){
   const line=add(steps,'li',action+' ');
   add(line,'strong',label);
   add(line,'span',after);
  }
  step('Open','Teacher Dashboard');
  step('Expand','Assign from the OECS Bloom’s bank');
  step('Select the grade, click','Load questions',', then choose the learning standard.');
  step('Review and select questions. Open','Answer and marking note',' to check each answer.');
  step('Confirm your review if prompted, then click','Assign selected questions to my class','.');
  add(guide,'p','Students will find the work under My Teacher Assignments.');
  const guideKey='mqc:bloom-guide:v1:'+owner.id;
  guide.open=true;
  try{if(owner.id&&localStorage.getItem(guideKey)==='closed')guide.open=false}catch{}
  guide.ontoggle=()=>{
   if(!active()||!owner.id)return;
   try{localStorage.setItem(guideKey,guide.open?'open':'closed')}catch{}
  };
  const builder=add(root,'details');builder.className='bloom-builder';add(builder,'summary','Assign from the OECS Bloom’s bank • K–6');
  add(builder,'p','Choose a grade and load questions. Select Island Stories for illustrated mixed practice, or choose a learning standard. Tick the questions you want. You mark the work after pupils submit it.');
  const grade=field(builder,'Grade','select');
  for(const g of 'K123456')grade.add(new Option(gradeName(g),g));
  const catalogue=add(builder,'div');
  const choices=add(builder,'div');
  let revision=0;
  grade.onchange=()=>{revision++;catalogue.replaceChildren();choices.replaceChildren()};
  button(builder,'Load questions',async()=>{
   const rev=++revision,g=grade.value;
   const sets=await call('catalogue',{grade:g});
   if(!active()||rev!==revision)return;
   catalogue.replaceChildren();
   const select=field(catalogue,'Learning standard or illustrated set','select');
   for(const set of sets)select.add(new Option(set.code.startsWith("Island Stories")?set.code:set.code+' • '+(set.description||'Original set'),set.code));
   const stories=sets.find(set=>set.code.startsWith('Island Stories'));
   if(stories)button(catalogue,'View Island Stories',async()=>{select.value=stories.code;await preview(g,stories.code)});
   select.onchange=()=>preview(g,select.value).catch(e=>{alert.textContent=e.message});
   await preview(g,select.value);
  });
  async function preview(g,standard){
   const rev=++revision;
   choices.replaceChildren();
   const items=await call('preview',{grade:g,standard});
   // Stays null until the review migration is applied; assigning then works as before.
   const verdicts=await Promise.resolve(MQC_API.bloomReview?.({op:'list',grade:g}))
    .then(rows=>Array.isArray(rows)?new Map(rows.map(v=>[v.num,v])):null,()=>null);
   if(!items?.length)throw Error('No questions found for this standard.');
   if(!active()||rev!==revision)return;
   choices.replaceChildren();
   add(choices,'h4',(items[0].standard.startsWith('Island Stories')?items[0].standard:MQCurriculum.tag(items[0].standard))+' · '+gradeName(g));
   const draft=!!items[0].slot;
   if(draft){
    add(choices,'p',items[0].description);
    add(choices,'p','Draft set. Check each selected question, answer, grade range and thinking level before assigning.');
    if(['MT.K.UM.LM.3','MT.K.UM.UT.2','MT.K.UM.UT.3','MT.5.NS.OS.10','MT.5.NS.OS.11'].includes(standard))
     add(choices,'p','This source code is missing from the local curriculum list. Confirm the standard before use.');
   }
   const title=field(choices,'Title');title.maxLength=80;title.value=gradeName(g)+' maths assignment'+(draft?' • '+standard:'');
   const due=field(choices,'Due date (optional)');due.type='date';
   const checks=[];
   const count=add(choices,'p');
   const selected=()=>checks.filter(c=>c.checked).map(c=>Number(c.value));
   const update=()=>{count.textContent=selected().length+' selected';if(reviewed)reviewed.checked=false};
   for(const [name,on] of [['Select all',true],['Clear',false]])button(choices,name,()=>{checks.forEach(x=>x.checked=on&&!x.disabled);update()});
   const firstPrompt=new Map();
   const levels=new Map();
   for(const q of items)levels.set(q.bloom,(levels.get(q.bloom)||0)+1);
   add(choices,'p','Thinking levels • '+Array.from(levels,([k,n])=>k+' '+n).join(' · '));
   if(items.length===20&&(levels.size!==5||Array.from(levels.values()).some(n=>n!==4)))
    add(choices,'p','Check the distribution of thinking levels before assigning.');

   button(choices,'Choose varied questions',()=>{
    const seen=new Set();
    checks.forEach((box,i)=>{
     const key=promptKey(items[i]);
     box.checked=!box.disabled&&!seen.has(key);
     if(box.checked)seen.add(key);
    });
    update();
   });
   let level;
   for(const q of items){
    if(level!==q.bloom)add(choices,'h4',level=q.bloom);
    const row=add(choices,'article');
    const box=field(row,'Include question '+q.num);box.type='checkbox';box.value=q.slot??q.num;box.onchange=update;checks.push(box);
    question(row,q,true,g);
    const signature=promptKey(q);
    if(firstPrompt.has(signature))add(row,'small','Similar wording to question '+firstPrompt.get(signature)+'. Compare the examples before assigning both.');
    else firstPrompt.set(signature,q.num);
    if(q.stem.includes('?')&&q.stem.indexOf('?')!==q.stem.lastIndexOf('?')||q.picture?.includes('?'))
     add(row,'p','Review the separate parts and check that the marking note covers each one.');
    if(verdicts)review(row,box,g,q,verdicts.get(Number(box.value)));
   }
   const reviewed=draft?field(choices,items[0].scene?'I checked the illustrated questions and answers for my class.':'I checked the selected questions and answers against this standard.'):null;
   update();
   if(reviewed){
    reviewed.type='checkbox';
   }
   button(choices,'Assign selected questions to my class',async()=>{
    if(!title.value.trim()||!selected().length)throw Error('Enter a title and select at least one question.');
    if(rev!==revision||!active())return;
    if(draft&&!reviewed.checked)throw Error('Please review your selection first.');
    await call('publish',{grade:g,standard,reviewed:!!reviewed?.checked,title:title.value.trim(),nums:selected(),due:due.value||null});
    if(!active())return;
    builder.open=false;catalogue.replaceChildren();choices.replaceChildren();alert.textContent='Published to My teacher assignments.';
    await refresh();
   });
  }
  builder.append(choices);
 }
 const list=add(root,'div');
 function summarise(catalogue,records){
  const standards=new Map(catalogue.filter(c=>!c.code.startsWith("Island Stories")).map(c=>[c.code,{code:c.code,description:c.description,tasks:0,questions:0,submitted:0,marked:0,points:0,possible:0,mixed:0}]));
  const totals={tasks:0,submitted:0,marked:0},gaps=[];
  for(const {items,work} of records){
   const codes=new Set(items.map(q=>q.standard)),marked=work.filter(w=>Number.isInteger(w.score));
   totals.tasks++;totals.submitted+=work.length;totals.marked+=marked.length;
   for(const code of codes){
    if(!standards.has(code))continue;
    const row=standards.get(code);
    row.tasks++;row.questions+=items.filter(q=>q.standard===code).length;
    row.submitted+=work.length;row.marked+=marked.length;
    if(codes.size===1){
     row.points+=marked.reduce((n,w)=>n+w.score,0);
     row.possible+=marked.length*items.length;
    }else row.mixed++;
   }
   items.forEach((q,i)=>{
    const checks=work.map(w=>assess(q,w.responses[i]));
    const differences=checks.filter(x=>x===false).length;
    if(differences)gaps.push({code:q.standard,num:q.num,stem:q.stem,differences,checked:checks.filter(x=>x!==null).length});
   });
  }
  return {standards:[...standards.values()],totals,gaps:gaps.sort((a,b)=>b.differences-a.differences)};
 }
 function coverage(tasks){
  const box=add(list,'details');
  add(box,'summary','Curriculum coverage and marking report');
  const gradePick=field(box,'Report grade','select');
  for(const g of ['K','1','2','3','4','5','6'])gradePick.add(new Option(gradeName(g),g));
  const report=add(box,'div');
  let revision=0;
  gradePick.onchange=()=>{revision++;report.replaceChildren()};
  button(box,'Load class report',async()=>{
   const grade=gradePick.value,current=++revision;
   const valid=()=>active()&&report.isConnected&&current===revision;
   report.replaceChildren();
   const message=add(report,'p','Loading standards…');
   const catalogue=await call('catalogue',{grade});
   const selected=tasks.filter(t=>t.grade===grade),records=[];
   for(const task of selected){
    if(!valid())return;
    message.textContent='Checking assignment '+(records.length+1)+' of '+selected.length;
    records.push(await call('open',{id:task.id}));
   }
   if(!valid())return;
   const {standards,totals,gaps}=summarise(catalogue,records);
   const covered=standards.filter(s=>s.tasks);
   message.textContent=gradeName(grade)+' · '+covered.length+' of '+standards.length+' bank standards assigned · '+totals.tasks+' assignments · '+totals.submitted+' submissions · '+totals.marked+' marked · '+(totals.submitted-totals.marked)+' awaiting marking.';
   add(report,'p','Island Stories counts towards assignment totals only. Assignment coverage does not establish mastery. Scores use only marked, single-standard assignments. Refresh teacher assignments after publishing or marking.');
   const weak=add(report,'details');
   add(weak,'summary','Questions to revisit ('+gaps.length+')');
   for(const q of gaps)add(weak,'p',q.code+' · Question '+q.num+' · '+q.stem+' — '+q.differences+' of '+q.checked+' automatically checked responses differed from the key.');
   const used=add(report,'details'),unused=add(report,'details');
   add(used,'summary','Assigned standards ('+covered.length+')');
   add(unused,'summary','Standards still to assign ('+(standards.length-covered.length)+')');
   for(const s of standards){
    const title=MQCurriculum.tag(s.code)+' · '+(s.description||'');
    if(!s.tasks){add(unused,'p',title);continue}
    add(used,'strong',title);
    add(used,'p',s.tasks+' assigned activities · '+s.questions+' questions · '+s.submitted+' submitted · '+s.marked+' marked · '+(s.possible?Math.round(s.points*100/s.possible)+'% ('+s.points+'/'+s.possible+')':'No separate mark yet'));
   }
   button(report,'Download coverage CSV',()=>{
    const cell=x=>'"'+String(x).replace(/^[\s]*[=+@-]/,m=>"'"+m).replace(/"/g,'""')+'"';
    const rows=[['Grade','Standard','Curriculum status','Assignments','Questions','Submissions','Marked','Single-standard points','Possible points'],...standards.map(s=>[grade,s.code,MQCurriculum.label(s.code),s.tasks,s.questions,s.submitted,s.marked,s.points,s.possible])];
    const a=document.createElement('a');a.download='coverage-'+grade+'.csv';
    a.href=URL.createObjectURL(new Blob([rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
   });
  });
 }
 async function refresh(){
  const tasks=await call('list');
  if(!active())return;
  list.replaceChildren();
  if(teacher)coverage(tasks);
  if(!tasks.length&&!teacher&&!root.parentElement.querySelector('[data-regular]'))add(list,'p','No assignments yet.');
  for(const a of tasks){
   const row=add(list,'article');
   add(row,'strong',a.title+' · '+gradeName(a.grade)+' · '+a.total+' question'+(a.total===1?'':'s')+(a.due?' · Due '+a.due:''));
   add(row,'p',teacher?a.count+' submitted':a.score!=null?'Marked · '+a.score+'/'+a.total:a.submitted?'Submitted for marking':a.submitted===false?'Draft saved':'Pending');
   if(!teacher&&a.feedback)add(row,'p','Teacher feedback — '+a.feedback);
   const body=add(row,'div');
   button(row,teacher?'Review work':a.submitted?'View my work':'Start or continue',async()=>{
    if(body.childNodes.length){body.hidden=!body.hidden;return}
    const {items,work}=await call('open',{id:a.id});
    if(!active())return;
    if(teacher){
     if(!work.length)add(body,'p','No submissions yet.');
     for(const w of work){
      const review=add(body,'details');const summary=add(review,'summary',w.name+' · '+(w.score??'Unmarked'));
      let correct=0,checked=0;
      items.forEach((q,i)=>{
       const card=add(review,'article');question(card,q,true,a.grade);
       const value=w.responses[i]||'',sketch=readSketch(value);
       add(card,'p','Pupil answer — '+(sketch?sketch.note||'Drawing':value));
       if(sketch)board(card,value,null);
       const result=assess(q,value);
       if(result!==null)checked++;
       if(result)correct++;
       add(card,'strong',result===null?'Teacher review needed':result?'Matches key':'Check difference from key');
      });
      add(review,'p',correct+' matched · '+(checked-correct)+' differences · '+(items.length-checked)+' for manual marking. Confirm the final mark before saving.');
      const mark=field(review,'Score out of '+items.length);mark.type='number';mark.min=0;mark.max=items.length;mark.value=w.score??(checked===items.length?correct:'');
      const note=field(review,'Feedback','textarea');note.maxLength=2000;note.value=w.feedback||'';
      button(review,'Save mark',async()=>{
       if(mark.value===''||!mark.checkValidity())throw Error('Enter a whole-number score within the range.');
       await call('mark',{id:a.id,pupil:w.pupil,score:Number(mark.value),feedback:note.value});
       summary.textContent=w.name+' · '+mark.value+'/'+items.length+' saved';review.open=false;
      });
     }
     return;
    }
    const form=add(body,'fieldset');
    add(form,'legend','Your work');
    add(form,'p','Type your answers. Use the drawing grid when offered. For spoken answers, tell your teacher and type “Done”.');
    const fields=items.map((q,i)=>{
     const card=add(form,'article');question(card,q,false,a.grade);
     const prompt=card.querySelector?.('.question-copy>strong');
     if(prompt?.dataset)prompt.dataset.position=(i+1)+' of '+items.length;
     const input=field(card,'Answer '+q.num,q.options.length?'select':'textarea');
     if(q.options.length){input.add(new Option('Choose an answer',''));q.options.forEach(x=>input.add(new Option(x,x)))}
     else input.maxLength=2000;
     const val=work?.responses[i]||'',sketch=readSketch(val);
     input.value=sketch?sketch.note:val;
     if(q.options.length)tiles(card,q,input);
     else if(sketch||/\b(draw|sketch|plot|illustrate)\b/i.test(q.stem+' '+(q.picture||''))){
      if(work?.submitted)board(card,val,null);
      else board(card,val,input);
     }
     showScene(card,q,false);
     return input;
    });
    if(work?.submitted){form.disabled=true;return}
    const status=add(form,'p');status.setAttribute('role','status');
    for(const [label,op] of [['Save draft','save'],['Submit to teacher','submit']])button(form,label,async()=>{
     const responses=fields.map(x=>(x.response?x.response():x.value).trim());
     if(op==='submit'&&responses.includes('')){status.textContent='Answer every question first.';fields[responses.indexOf('')].focus();return}
     form.disabled=true;
     try{
      await call(op,{id:a.id,responses});
      if(op==='submit'){alert.textContent='Work submitted.';await refresh()}else status.textContent='Draft saved.';
     }finally{form.disabled=false}
    });
   });
   row.append(body);
  }
 }
 button(root,'Refresh teacher assignments',refresh);
 refresh().catch(e=>{if(active())alert.textContent=e.message});
};
