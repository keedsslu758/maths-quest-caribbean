(()=>{const host=document.createElement('section');host.id='mathArcade';host.className='panel mq-tab-off';document.querySelector('#studentView').append(host);host.innerHTML='<h2>🎮 Math Arcade</h2><p>Choose a game. Read the instructions before starting.</p><div id="maMenu"></div><h3 id="maTitle"></h3><p id="maHelp"></p><label>Grade <select id="maGrade"></select></label> <label>Topic <select id="maTopic"><option>Arithmetic</option><option>Fractions</option><option>Time</option><option>Geometry</option><option>Data</option></select></label> <div class="ma-settings"><label>Play style<select id="maStyle"><option value="score">Passport round</option><option value="free">Unlimited practice</option><option value="pair">Two players · take turns</option></select></label><label>Difficulty<select id="maLevel"><option value="5">Explorer · 5 lives</option><option selected value="3">Adventurer · 3 lives</option><option value="1">Expert · 1 life</option></select></label><label><input type="checkbox" id="maCalm"> Calm mode • no timer</label></div><p id="maRules" role="status">Passport rounds save your result. Choose unlimited practice to play without losing lives.</p> <button id="maSound">Sound off</button> <button id="maStart" disabled>Start game</button> <button id="maPause">Pause / resume</button> <button id="maExit">Exit game</button><div id="maTip" role="status"></div><ol id="maReview"></ol><p id="maHud" aria-live="polite"></p><label>Game speed <select id="maSpeed"><option value="0.5">Gentle (recommended)</option><option value="0.7">Steady</option><option value="1">Challenge</option></select></label><label>Graphics <select id="maQuality"><option value="auto">Auto</option><option value="1">Standard</option><option value="2.4">High</option></select></label><canvas id="maCanvas" width="800" height="420" style="width:100%;max-width:800px;touch-action:none;border-radius:12px;background:#123d63" hidden></canvas><label><input type="checkbox" id="maShowControls"> Show optional movement buttons</label><div id="maBook" hidden><p id="maBookPrompt"></p></div><div id="maControls" hidden></div><p>Only Passport rounds count towards your Island Passport.</p>';const $=id=>document.getElementById(id),c=$('maCanvas'),ctx=c.getContext('2d'),menu=$('maMenu'),controls=$('maControls');const games=[['Mathematics Adventure','Jump to collect the correct numbered coins. Avoid incorrect coins.','jump'],['Math Racing','Steer into the lane with the correct answer to accelerate.','race'],['Caribbean Treasure Hunt','Tap the chest containing the correct answer.','chest'],['Caribbean Shopping Challenge','Select the correct EC dollar change or total.','shop'],['Multiplication Blaster','Move your ship and fire at the correct multiplication or division answer.','blast'],["Jacquot’s Island Adventure",'Fly up or down to collect the correct numbered fruit.','fly'],['Odd & Even Stomper','Jump onto numbered enemies matching ODD or EVEN mode. Switch mode with M. Avoid side collisions.','odd'],['Factors & Multiples Asteroids','Rotate and thrust your ship. Shoot factors OR multiples of the target. Avoid collisions.','space']];const gestures={jump:'Drag sideways to move; swipe up or tap to jump.',race:'Swipe or drag sideways to steer.',chest:'Tap the correct chest.',shop:'Tap the correct answer.',blast:'Drag sideways to aim; tap to fire.',fly:'Drag in any direction to fly.',odd:'Drag sideways to move; swipe up to jump; double-tap to switch odd/even.',space:'Drag to steer; hold to thrust; tap to fire.'};let finger=null,lastTap=0,touchThrust=false;function clearGesture(){finger=null;touchThrust=false;lastTap=0} $('maShowControls').onchange=()=>{controls.hidden=!calm()&&!$('maShowControls').checked;};let game=null,running=false,paused=false,score=0,lives=3,round=0,q,objects=[],shots=[],p={},keys={},last=0,spawn=0,mode='ODD',target=6,inv=0;const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rand(0,a.length-1)],shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};for(let i=0;i<=6;i++)$('maGrade').add(new Option(i?'Grade '+i:'Kindergarten',i));$('maGrade').value=3;for(const g of games){let b=document.createElement('button');b.textContent=g[0]+({odd:' • Grade 3',space:' • Grade 6',blast:' • Grade 5',shop:' • Grades 2–6'}[g[2]]||' • K–6');b.className='secondary-button';b.style.margin='4px';b.style.backgroundImage='url("assets/scenes/'+({jump:'fair',race:'bus',chest:'beach',shop:'shop',blast:'cricket',fly:'farm',odd:'garden',space:'marina'}[g[2]])+'.webp")';b.onclick=()=>{stop();game=g;$('maTitle').textContent=g[0];$('maHelp').textContent='How to play: '+g[1]+' Correct answers earn points. Touch: '+gestures[g[2]]+' Keyboard: arrows, Space, and M to switch odd/even. Optional buttons can be enabled below. Ten correct answers complete a round (except survival games).';$('maStart').disabled=false;$('maGrade').disabled=['odd','space','blast'].includes(g[2]);if($('maGrade').disabled)$('maGrade').value=g[2]==='odd'?3:g[2]==='space'?6:5;
if(g[2]==='shop'&&+$('maGrade').value<2)$('maGrade').value=2;
showCode();};menu.append(b)}let misses=[],audio,sound=false;
const paired=()=>$('maStyle').value==='pair';
const training=()=>paired()||$('maStyle').value==='free';
const calm=()=>paired()||$('maCalm').checked;
let allowance=3,turn=0,team=[0,0];
function rules(){
 $('maLevel').disabled=training();
 $('maCalm').disabled=paired();
 $('maSpeed').disabled=calm();
 $('maRules').textContent=paired()?'Share one screen. Swap after every answer. Get ten right together. No lives or saved scores.':
 training()?'Get ten right at your own pace. Mistakes cost no lives. This practice stays off your Passport.':
 'Passport round · '+($('maLevel').value||3)+' lives. Your result counts towards your journey.';
}
for(const id of ['maStyle','maLevel'])$(id).onchange=()=>{stop();rules()};
rules();
function cue(hz){
 if(!sound||!audio)return;
 const osc=audio.createOscillator(),gain=audio.createGain();
 osc.frequency.value=hz;gain.gain.value=.06;gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+.17)
}
$('maSound').onclick=()=>{
 if(!window.AudioContext){$('maSound').textContent='Audio unavailable';return}
 audio??=new AudioContext();audio.resume();sound=!sound;$('maSound').textContent=sound?'Sound on':'Sound off';cue(720)
};
$('maCalm').onchange=()=>{stop();rules()};$('maTopic').onchange=()=>{stop();showCode()};
function showCode(){
 if(!game)return;
 const g=+$('maGrade').value;
 const topics=$('maTopic');
 topics.disabled=['shop','blast','odd','space'].includes(game[2]);
 topics.options[1].disabled=g<1;
 if(topics.disabled||topics.selectedOptions[0]?.disabled)topics.selectedIndex=0;
 if(topics.selectedIndex>0){$('maTitle').textContent=game[0]+' · '+topics.value;return}
 $('maTitle').textContent=game[0]+' · '+(g?'Grade '+g:'Kindergarten')+' · '+(game[2]==='shop'&&g<2?'Select Grade 2 or higher':{odd:'Understanding Numbers',space:'Understanding Numbers',blast:'Operations',shop:'Money'}[game[2]]||'Operations');
}
$('maGrade').onchange=()=>{stop();showCode()};
$('grade').addEventListener('change',()=>{stop();if(!$('maGrade').disabled)$('maGrade').value=$('grade').selectedIndex;showCode()});
function extra(g){
 const k=game[2],topic=$('maTopic').value;
 const build=(t,ans,why,unit='',step=1)=>{
  const options=[ans+step,ans+2*step];if(ans>=step)options[1]=ans-step;
  return {t,ans,why,unit,opts:shuffle([ans,...options]),extra:true}
 };
 if(k==='shop'){
  const cents=rand(0,1),total=rand(0,1),unit=cents?'¢':'EC$',money=n=>cents?n+'¢':'EC$'+n;
  const a=cents?pick([10,25]):rand(2,10),b=cents?pick([5,10]):rand(1,a);
  return build(total?money(a)+' + '+money(b)+' total?':money(a)+' paid − '+money(b)+' cost?',total?a+b:a-b,total?'Add both prices.':'Subtract the cost from the payment.',unit,cents?5:1)
 }
 if(topic==='Fractions'){
  const d=g<3?pick([2,4]):pick([2,3,4,5,6,8,10]),n=g<3?1:rand(1,d-1);
  return build(g<3?'How many equal parts make '+(d===2?'halves?':'quarters?'):'Denominator of '+n+'/'+d+'?',d,'Count the equal parts in one whole.')
 }
 if(topic==='Time'){
  const h=rand(1,10);
  return g<3?build('Hour hand at '+h+', minute hand at 12. What hour?',h,'Read the short hand.'):build(h+' hours = ? minutes',60*h,'Multiply hours by 60.','',30)
 }
 if(topic==='Geometry'){
  const [shape,n]=pick(g<3?[['triangle',3],['rectangle',4],['square',4]]:[['pentagon',5],['hexagon',6],['octagon',8],['triangle',3]]);
  return build('Straight sides of a '+shape+'?',n,'Each straight boundary segment is one side.')
 }
 if(topic==='Data'){
  const a=rand(2,g<2?6:10),b=rand(1,4);
  return build('Votes • Red '+a+' • Blue '+b+' • How many in all?',a+b,'Add both vote counts.')
 }
 if(calm()&&['odd','space'].includes(k)){
  const isOdd=k==='odd',good=n=>MQArcadeValidator.matches(k,n,isOdd?mode:target);
  const pool=Array.from({length:36},(_,i)=>i+1),ans=pick(pool.filter(good));
  return {t:isOdd?'Choose an odd number':'Factor or multiple of '+target+'?',ans,opts:shuffle([ans,...shuffle(pool.filter(n=>!good(n))).slice(0,2)]),extra:true,why:isOdd?'Odd numbers end in 1, 3, 5, 7 or 9.':'One number divides the other exactly.'}
 }
}
function candidate(){const special=extra(+$('maGrade').value);if(special)return special;let g=+$('maGrade').value,a=rand(1,[4,10,20,50,100,200,500][g]),b=rand(1,Math.min(a,12)),ans=a+b,t=a+' + '+b;if(game[2]==='blast'){a=rand(2,12);b=rand(2,12);if(rand(0,1)){ans=a*b;t=a+' × '+b}else{ans=b;t=a*b+' ÷ '+a}}else if(game[2]==='shop'){ans=a-b;t='EC$'+a+' paid − EC$'+b+' cost = ?'}else if(g>=2&&rand(0,1)){ans=a-b;t=a+' − '+b}// Use a neighbouring fact, missed carry or operation mix-up.
const max=MQArcadeValidator.limits[g];
const errors=t.includes('×')?[ans-a,ans+a,ans-b,ans+b,a+b]:
 t.includes('÷')?[b-1,b+1,a,a*b-b]:
 ans===a+b?[a-b,ans-1,ans+1,ans-10,ans+10]:
 [a+b,ans-1,ans+1,ans+10,ans-10];
const near=shuffle([...new Set(errors.filter(n=>n>=0&&n<=max&&n!==ans))]);
const opts=[ans,...near.slice(0,2)];
return {t,ans,opts:shuffle(opts)}}
const recentFacts=[];
function question(){
 const g=+$('maGrade').value;
 for(let i=0;i<150;i++){
  const q=candidate();
  if(q.extra?new Set(q.opts).size!==3||!q.opts.includes(q.ans)||q.opts.some(n=>!Number.isInteger(n)||n<0||n>MQArcadeValidator.limits[g]):MQArcadeValidator.validate(g,game[2],q).length)continue;
  if(recentFacts.includes(q.t)&&i<140)continue;
  recentFacts.push(q.t);if(recentFacts.length>10)recentFacts.shift();
  return q
 }
 throw Error('No valid arcade question available')
}
const display=n=>q.unit==='¢'?n+'¢':(q.unit||'')+n;
function choices(){
 const book=$('maBook'),prompt=$('maBookPrompt');
 if(book&&prompt&&prompt.dataset){
  book.hidden=false;book.append(controls);
  prompt.dataset.reference=MQRef.generated(+$('maGrade').value||'K','AR',game[2]+'|'+q.t);prompt.dataset.topic=game[0];prompt.dataset.position=(round+1)+' of 10';prompt.textContent=q.t;
 }
 controls.replaceChildren();controls.hidden=false;controls.style.display='flex';
 q.opts.forEach(n=>{const b=document.createElement('button');b.textContent=display(n);b.onclick=()=>{if(!paused&&running&&controls.children.length)hit(n===q.ans)};controls.append(b)});
 controls.firstChild.focus()
}
function closeBook(){
 const book=$('maBook');
 if(book?.after){book.after(controls);book.hidden=true;controls.classList.remove('mq-grid');$('maBookPrompt').textContent=''}
}
function stop(){closeBook();$('maTip').textContent='';$('maReview').replaceChildren();controls.style.display='';controls.hidden=!$('maShowControls').checked;clearGesture();running=false;paused=false;keys={};c.hidden=true;controls.replaceChildren();$('maHud').textContent=''}function next(){q=!calm()&&['odd','space'].includes(game[2])?{t:'',ans:0,opts:[]}:question();objects=[];shots=[];spawn=0;if(calm()){inv=0;choices();hud();return}if(['race','chest','shop','blast','fly','jump'].includes(game[2]))q.opts.forEach((n,i)=>objects.push({n,label:display(n),x:game[2]==='race'?160+i*240:game[2]==='fly'?690:180+i*220,y:game[2]==='fly'?110+i*110:game[2]==='jump'?330:game[2]==='race'?100:game[2]==='blast'?120:230,vx:0,vy:0}));}function start(){clearGesture();if(!game)return;if(game[2]==='shop'&&+$('maGrade').value<2){$('maHud').textContent='Shopping Challenge is available from Grade 2.';return}misses=[];$('maReview').replaceChildren();$('maTip').textContent='';score=round=turn=0;team=[0,0];allowance=Number($('maLevel').value)||3;lives=allowance;mode='ODD';target=pick([6,8,10,12,15]);p={x:game[2]==='odd'||game[2]==='jump'?100:400,y:game[2]==='space'?210:game[2]==='fly'?210:game[2]==='blast'||game[2]==='race'?365:350,vx:0,vy:0,a:-Math.PI/2};inv=0;keys={};next();running=true;paused=false;c.hidden=calm();if(calm())return;controls.replaceChildren();for(const [label,k] of [['◀','ArrowLeft'],['▶','ArrowRight'],['▲','ArrowUp'],['▼','ArrowDown'],['Jump / Fire',' '],['Switch odd/even','m']]){let b=document.createElement('button');b.textContent=label;b.style.margin='4px';b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>delete keys[k];controls.append(b)}last=performance.now();hud()}function hud(){ $('maHud').textContent=(paired()?'Player '+(turn+1)+' · Team '+round+'/10':training()?'Practice · '+round+'/10':'Score: '+score+' | Lives: '+lives)+' | '+(calm()?q.t:game[2]==='odd'?'Mode: '+mode:game[2]==='space'?'Target: '+target:q.t)}$('logout').addEventListener('click',stop);function end(){if(!running)return;closeBook();
 controls.replaceChildren();for(const note of misses){const li=document.createElement('li');li.textContent=note;$('maReview').append(li)}
 if(!training())mqSave('Arcade',game[0],round,round+allowance-lives,{points:score,grade:$('maGrade').value==='0'?'K':$('maGrade').value});clearGesture();running=false;keys={};$('maHud').textContent=paired()?'Team badge earned! Player 1: '+team[0]+' · Player 2: '+team[1]+' · Together: 10':training()?'Practice complete! Ten correct. Try a Passport round when ready.':(lives?'Round complete!':'Game over!')+' Score: '+score+' — select Start game to retry.'}function hit(ok,points=10){if(!running)return;window.dispatchEvent(new CustomEvent('mq:avatar-react',{detail:{type:ok?'correct':'incorrect',source:'arcade'}}));cue(ok?880:135);
 if(paired()){if(ok)team[turn]++;turn=1-turn}
 if(ok){$('maTip').textContent='';score+=points;round++}else if(inv<=0){if(!training())lives--;inv=60;
 const fact=q.t.split(' '),why=q.why||(fact[1]==='÷'?q.ans+' × '+fact[2]+' = '+fact[0]:'');
 const note=q.t?q.t+' → '+display(q.ans)+' '+why:game[2]==='odd'?'Land from above on an '+mode.toLowerCase()+' number.':'Avoid collisions. Shoot factors or multiples of '+target+'.';
 if(misses.length<10)misses.push(note);$('maTip').textContent=note}hud();if(lives<=0||((training()||calm()||!['odd','space'].includes(game[2]))&&round>=10)){end();return}if(calm()||!['odd','space'].includes(game[2])){next();hud()}}function press(k){if(calm()||!running||paused)return;keys[k]=true;let m=game[2];if(k==='m'&&m==='odd'){mode=mode==='ODD'?'EVEN':'ODD';hud()}if(k===' '){cue(440);if(['odd','jump'].includes(m)&&p.y>=349)p.vy=-13;if(['blast','space'].includes(m)){let a=m==='blast'?-Math.PI/2:p.a;shots.push({x:p.x,y:p.y,vx:Math.cos(a)*9,vy:Math.sin(a)*9})}}}document.addEventListener('keydown',e=>{if(running&&!host.classList.contains('mq-tab-off')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','m'].includes(e.key)&&!['INPUT','SELECT','BUTTON'].includes(e.target.tagName)){e.preventDefault();if(!e.repeat)press(e.key)}});document.addEventListener('keyup',e=>delete keys[e.key]);window.addEventListener('blur',()=>{clearGesture();keys={};if(running)paused=true});document.addEventListener('mq:section-change',()=>{if(host.classList.contains('mq-tab-off')){paused=true;clearGesture();keys={}}});$('maStart').onclick=start;$('maExit').onclick=stop;$('maPause').onclick=()=>{if(running){paused=!paused;clearGesture();keys={};if(paused)$('maHud').textContent='Paused — select Pause / resume to continue.';else hud()}};function point(e){const r=c.getBoundingClientRect();return {x:(e.clientX-r.left)*800/r.width,y:(e.clientY-r.top)*420/r.height}}function usable(){return running&&!paused&&!host.classList.contains('mq-tab-off')&&!host.closest('.hidden')}function action(k){press(k);delete keys[k]}c.addEventListener('pointerdown',e=>{if(!usable()||finger||e.button!==0)return;e.preventDefault();const a=point(e);finger={id:e.pointerId,x:a.x,y:a.y,lastX:a.x,lastY:a.y,time:performance.now(),moved:false,jumped:false};c.setPointerCapture(e.pointerId)});c.addEventListener('pointermove',e=>{if(!finger||finger.id!==e.pointerId||!usable())return;e.preventDefault();const a=point(e),dx=a.x-finger.lastX,dy=a.y-finger.lastY,m=game[2];if(Math.hypot(a.x-finger.x,a.y-finger.y)>18)finger.moved=true;if(m==='space'){if(finger.moved)p.a=Math.atan2(a.y-p.y,a.x-p.x)}else if(!['shop','chest'].includes(m)){p.x=Math.max(30,Math.min(770,p.x+dx));if(m==='fly')p.y=Math.max(65,Math.min(365,p.y+dy));if(['odd','jump'].includes(m)&&!finger.jumped&&a.y-finger.y< -28){action(' ');finger.jumped=true}}finger.lastX=a.x;finger.lastY=a.y});c.addEventListener('pointerup',e=>{if(!finger||finger.id!==e.pointerId)return;const f=finger,a=point(e),elapsed=performance.now()-f.time;finger=null;touchThrust=false;if(!usable())return;e.preventDefault();const m=game[2];if(['chest','shop'].includes(m)){if(!f.moved){const o=objects.find(o=>Math.abs(o.x-a.x)<85&&Math.abs(o.y-a.y)<55);if(o)hit(o.n===q.ans)}return}if(f.moved||elapsed>350)return;if(m==='odd'){const now=performance.now();if(lastTap&&now-lastTap<350){action('m');lastTap=0}else lastTap=now}else if(['jump','blast','space'].includes(m))action(' ')});for(const ev of ['pointercancel','lostpointercapture'])c.addEventListener(ev,e=>{if(finger?.id===e.pointerId)clearGesture()});
function draw(){
  const m=game[2],quality=$('maQuality').value,scale=quality==='auto'?Math.max(1,Math.min(2,window.devicePixelRatio||1)):+quality,w=Math.round(800*scale),h=Math.round(420*scale);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  ctx.setTransform(w/800,0,0,h/420,0,0);
  const t=performance.now(),art=window.MQArcadeArt;
  ctx.drawImage(art.backdrop(m,scale),0,0,800,420);

  // Live animated water shimmer on coastal stages or scrolling lane dashes in race
  if(m==='race'){
    const offset=(t*0.18*(Number($('maSpeed').value)||0.5))%64;
    ctx.fillStyle='rgba(242,248,250,0.85)';
    for(const x of [280,520])for(let y=-64+offset;y<420;y+=64)ctx.fillRect(x-3,y,6,34);
  }else if(['jump','fly','odd','chest','shop'].includes(m)){
    ctx.fillStyle='rgba(255,255,240,0.28)';
    for(let i=0;i<14;i++){
      const sx=((i*97+t*0.025*(i%2?1:-0.7))%800+800)%800;
      const sy=190+(i*13)%50;
      ctx.fillRect(sx,sy,18+(i%3)*10,1.5);
    }
  }

  for(const o of objects)art.item(ctx,m,o,t);
  if(!['shop','chest'].includes(m))art.actor(ctx,m,p,t);

  if(inv>0&&!['shop','chest'].includes(m)){ctx.save();ctx.strokeStyle='rgba(77,230,255,'+(.6+.3*Math.sin(t/160))+')';ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,38,0,Math.PI*2);ctx.stroke();ctx.restore()}
  // Glowing plasma bolts
  for(const b of shots){
    ctx.save();
    ctx.shadowBlur=16;ctx.shadowColor='#5bf4ff';
    ctx.strokeStyle='#b8fbff';ctx.lineWidth=6;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*2.3,b.y-b.vy*2.3);ctx.stroke();
    ctx.strokeStyle='#ffffff';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x-b.vx*1.8,b.y-b.vy*1.8);ctx.stroke();
    ctx.restore();
  }

  // Sleek beveled HUD prompt bar
  ctx.save();
  ctx.fillStyle='rgba(9, 28, 46, 0.88)';
  ctx.strokeStyle='rgba(255, 227, 148, 0.6)';
  ctx.lineWidth=1.5;
  ctx.beginPath();ctx.roundRect(85,8,630,42,13);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.font='bold 28px system-ui, -apple-system, sans-serif';ctx.textAlign='center';
  ctx.fillText(m==='odd'?'Stomp '+mode:m==='space'?'Factors or multiples of '+target:q.t,400,38,600);
  ctx.restore();
}
function tick(now){requestAnimationFrame(tick);if(calm()||!running||paused||host.classList.contains('mq-tab-off')||host.closest('.hidden')){last=now;return}let dt=Math.min(2,(now-last)/16.67);last=now;let m=game[2];const pace=Number($('maSpeed').value)||0.5,worldDt=dt*pace;inv=Math.max(0,inv-worldDt);if(m==='space'){p.a+=((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*.08*dt;if(keys.ArrowUp||(finger&&now-finger.time>350)){p.vx+=Math.cos(p.a)*.15*worldDt;p.vy+=Math.sin(p.a)*.15*worldDt}p.vx*=.99;p.vy*=.99;p.x=(p.x+p.vx*worldDt+800)%800;p.y=(p.y+p.vy*worldDt+420)%420}else{p.x=Math.max(30,Math.min(770,p.x+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*5*dt));if(m==='fly')p.y=Math.max(65,Math.min(365,p.y+((keys.ArrowDown?1:0)-(keys.ArrowUp?1:0))*5*dt));if(['odd','jump'].includes(m)){p.vy+=.65*dt;p.y=Math.min(350,p.y+p.vy*dt);if(p.y===350)p.vy=0}}spawn+=worldDt;if(m==='odd'&&spawn>90){spawn=0;objects.push({x:830,y:350,n:rand(1,20),vx:-4,vy:0})}if(m==='space'&&spawn>65){spawn=0;let a=rand(0,628)/100;objects.push({x:rand(0,1)?0:800,y:rand(60,390),n:rand(1,30),vx:Math.cos(a)*2,vy:Math.sin(a)*2})}for(const o of [...objects]){if(m==='odd'||m==='space'){o.x+=o.vx*worldDt;o.y+=o.vy*worldDt;if(m==='space'){o.x=(o.x+800)%800;o.y=(o.y+420)%420}else if(o.x< -40){objects=objects.filter(z=>z!==o);continue}}if(m==='race')o.y+=2.5*worldDt;if(m==='fly')o.x-=2.5*worldDt;if(m==='jump')o.x-=1.5*worldDt;let d=Math.hypot(o.x-p.x,o.y-p.y);if(m==='odd'&&d<42){objects=objects.filter(z=>z!==o);let stomp=p.vy>0&&p.y<o.y-10;hit(stomp&&MQArcadeValidator.matches('odd',o.n,mode));if(stomp)p.vy=-9}else if(m==='space'&&d<37&&inv<=0){objects=objects.filter(z=>z!==o);hit(false)}else if(['race','fly','jump'].includes(m)&&d<42){hit(o.n===q.ans);break}}if(['race','fly','jump'].includes(m)&&objects.every(o=>m==='race'?o.y>440:o.x< -40))hit(false);for(const b of [...shots]){b.x+=b.vx*dt;b.y+=b.vy*dt;let o=objects.find(o=>Math.hypot(o.x-b.x,o.y-b.y)<30);if(o){shots=shots.filter(z=>z!==b);objects=objects.filter(z=>z!==o);hit(m==='space'?MQArcadeValidator.matches('space',o.n,target):o.n===q.ans,m==='space'?20:10);if(m!=='space')break}else if(b.x<0||b.x>800||b.y<0||b.y>420)shots=shots.filter(z=>z!==b)}draw()}requestAnimationFrame(tick)})();