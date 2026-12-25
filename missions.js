"use strict";
const node=id=>document.getElementById(id);
function mqMoney(g){
 return '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;background:white;color:#134354;padding:10px">'+
 ['5c.webp','10c.webp','25c.jpg','1.webp','5.webp','10.jpg','20.webp','50.jpg','100.webp'].map((f,i)=>{
 if(g==="K"&&i>1||g==="1"&&(i===2||i>5)||g==="2"&&i>6)return "";
 const label=i<3?f.split('c')[0]+'¢':'EC$'+f.split('.')[0];
 return '<a href="ec/'+f+'" target="_blank" rel="noopener"><img loading="lazy" style="display:block;width:auto;height:'+(i<4?54:112)+'px" alt="'+label+'" src="ec/'+f+'">'+label+'</a>'
 }).join('')+'</div>';
}
async function mqSave(mode,topic,correct,total,extra={}){
 if(profile?.role!=='student'||!total)return;
 const owner=profile,el=node('saveNotice');
 el.textContent='Saving…';
 try{
 await MQC_API.activity({id:crypto.randomUUID(),student_id:owner.id,mode,topic,correct,total,grade:gradeCode(grade),...extra});
 if(profile!==owner)return;
 el.textContent='Saved to your Passport';
 await dashboard();
 }catch(e){if(profile===owner)el.textContent='Check your Passport · '+e.message}
}
node('signedIn').insertAdjacentHTML('afterend','<small id="saveNotice" role="status"></small>');
node('teacherView').insertAdjacentHTML('afterbegin',`<details class="panel"><summary>Create a student nickname (approved teachers only)</summary>
<p>Use a unique nickname without personal details. Give each pupil a different private password. Confirm school or parent authorisation before enrolling.</p>
<form id="pupilForm"><label>Nickname <input required name="alias" pattern="[a-zA-Z0-9_\\-]{3,24}" placeholder="e.g. BlueParrot7"></label>
<label>Password <input required type="password" name="pass" autocomplete="new-password" minlength="8" maxlength="64"></label>
<label><input type="checkbox" required> I have school and parent permission for this test account.</label><button class="primary-button">Enrol in my class</button></form><p id="enrolStatus" role="status"></p></details>`);
node('pupilForm').onsubmit=async e=>{
 e.preventDefault();const f=e.target,b=f.querySelector('button');b.disabled=true;
 try{node('enrolStatus').textContent=(await MQC_API.createPupil({name:f.alias.value,password:f.pass.value,code:profile.classCode})).message;f.reset();await dashboard()}
 catch(err){node('enrolStatus').textContent=err.message}finally{b.disabled=false}
};
node('discoveryHeading').insertAdjacentHTML('afterend',`<p>Enrichment activities • Grade and OECS mappings are under review.</p><style>
#islandLab details{margin:10px auto;border:1px solid #9accc7;padding:14px;border-radius:14px;background:#f2fbfa;color:#174951}
#islandLab summary{font-weight:800;cursor:pointer}#islandLab button,#reasonChoices button{background:#075b60;color:white;border:none;border-radius:10px;padding:12px;margin:4px;cursor:pointer;font-size:1rem}
#islandLab button:disabled{opacity:.6}#islandLab button[aria-pressed=true]{background:#944306}
#trail{display:grid;grid-template-columns:repeat(5,1fr);max-width:290px}#trail span{display:grid;place-items:center;border:1px solid #80bfba;aspect-ratio:1;background:white;font-size:1.45rem}
#trail .path{background:#ffe7a8}#fruitBins button{display:block;width:95%;text-align:left}#fruitBins i{display:inline-block;height:14px;background:#ffc646}
</style><div id="islandLab">
<details><summary>🧭 Directional Sense · Grade 2</summary><p id="route"></p><div id="trail"></div><div id="steps"></div><p id="plan" role="status"></p></details>
<details><summary>🥭 Tally and graph · Grade 3</summary><p>Drag each fruit to its row, or tap a fruit and then a row. Each bar block stands for one fruit.</p><div id="fruit"></div><div id="fruitBins"></div><p id="sorted" role="status"></p></details>
<details><summary>💵 Money Works · Grade 6</summary>${mqMoney()}<p>Round the shop total to the nearest 5 cents. Choose the amount and explain why.</p><div id="cash"></div><p id="receipt" role="status"></p></details></div>`);
function button(parent,text,action){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;node(parent).append(b);return b;
}
function directions(up=3,right=2){
 let moves=[],done=false;
 node('route').textContent='Face up. Move '+up+' strides forward, then '+right+' to the right. Build your route and run it.';
 node('steps').replaceChildren();
 function draw(run=false){
 let at=20;const path=[at];
 if(run)for(const m of moves){if((m==='↑'&&at<5)||(m==='→'&&at%5===4))break;at+=m==='↑'?-5:1;path.push(at)}
 node('trail').replaceChildren(...Array.from({length:25},(_,i)=>{const s=document.createElement('span');s.textContent=i===at?'🦜':i===20-up*5+right?'⭐':'';if(path.includes(i))s.className='path';return s}));
 node('plan').textContent=moves.join(' ');
 if(run){
 done=moves.join('')==='↑'.repeat(up)+'→'.repeat(right);
 node('plan').textContent+=done?' · You followed both instructions!':' · Check the order and number of strides.';
 if(done){mqSave('Lab','Directional Sense',1,1,{grade:'2',standard:'MT.2.GT.DS.2',badge:'Problem Solving'});node('steps').replaceChildren();button('steps','Next route',()=>directions(up%4+1,right%4+1))}
 }
 }
 for(const m of ['↑','→'])button('steps',m==='↑'?'↑ Forward':'→ Right',()=>{if(moves.length<8)moves.push(m);draw()});
 button('steps','Undo',()=>{moves.pop();draw()});button('steps','Run',()=>draw(true));draw()
}
function fruit(){
 const icons=['🥭','🍌','🍍'],counts=[0,0,0];let selected=null,errors=0;
 for(const id of ['fruit','fruitBins','sorted'])node(id).replaceChildren();
 const fruits=[0,1,2,...Array.from({length:6},()=>Math.floor(Math.random()*3))];
 for(const i of fruits){
 const pick=()=>{selected?.setAttribute('aria-pressed','false');selected=b;b.setAttribute('aria-pressed','true')};
 const b=button('fruit',icons[i],pick);b.draggable=true;b.ondragstart=e=>{pick();e.dataTransfer.setData('text/plain',icons[i])}
 }
 icons.forEach((icon,i)=>{
 const paint=()=>{const n=counts[i];b.innerHTML=icon+'　'+('||||╱ '.repeat(Math.floor(n/5)))+'Ⅰ'.repeat(n%5)+'　'+n+'　'+'<i style="width:15px"></i> '.repeat(n)};
 const put=()=>{
 if(!selected)return;
 if(selected.textContent!==icon){errors++;node('sorted').textContent='Find the matching fruit.';return}
 selected.remove();selected=null;counts[i]++;paint();node('sorted').textContent='';
 if(!node('fruit').children.length){
 mqSave('Lab','Fruit tally',9,9+errors,{grade:'3',standard:'MT.3.DH.DR.1',badge:'Representing'});
 node('sorted').textContent='All nine fruits represented! ';button('sorted','Sort again',fruit);const most=Math.max(...counts);if(counts.filter(v=>v===most).length===1){const prompt=document.createElement('div');prompt.id='describe';prompt.textContent='Which sentence describes your graph? ';node('sorted').append(prompt);icons.forEach((v,j)=>button('describe',v+' occurs most often.',()=>{const ok=counts[j]===most;prompt.textContent=icons[counts.indexOf(most)]+' occurs most often ('+most+').';mqSave('Lab','Describe a graph',Number(ok),1,{grade:'3',badge:ok?'Communicating':null})}))}
 }
 };
 const b=button('fruitBins',icon,put);paint();b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();put()}
 })
}
function cash(n=1298){
 const lo=n-n%5,hi=lo+5,ans=Math.round(n/5)*5,fmt=v=>'EC$'+(v/100).toFixed(2);
 node('receipt').textContent='';node('cash').textContent=fmt(n)+' → ';
 for(const x of [lo,hi])button('cash',fmt(x),()=>{
 node('cash').textContent=fmt(n)+' → '+fmt(x)+' · Why? ';
 for(const y of [hi,lo])button('cash',fmt(y)+' is only '+Math.abs(y-n)+'¢ away',()=>{
 const ok=x===ans&&y===ans;node('cash').replaceChildren();
 node('receipt').textContent=(ok?'Correct! ':'Look again. ')+fmt(n)+' is '+(n-lo)+'¢ from '+fmt(lo)+' and '+(hi-n)+'¢ from '+fmt(hi)+'. Choose '+fmt(ans)+'.';
 mqSave('Lab','Money Works',Number(ok),1,{grade:'6',standard:'MT.6.UM.MW.5',badge:ok?'Connecting':null});
 button('cash','Next total',()=>cash(100+5*Math.floor(Math.random()*1000)+1+Math.floor(Math.random()*4)))
 })
 })
}
directions();fruit();cash();
node('logout').addEventListener('click',()=>{node('pupilForm').reset();node('enrolStatus').textContent=node('saveNotice').textContent='';node('basicStop').click();node('discoveryRestart').click();directions();fruit();cash()});
let paypalLoading;
async function checkout(plan){
 const owner=profile,status=node('paymentStatus'),box=node('paymentButtons');
 box.replaceChildren();
 if(!owner){status.textContent='Sign in first.';return}
 try{
  const access=await MQC_API.membershipSnapshot(true);
  if(profile!==owner)return;
  if(access.pilot||access.allowed||access.directUntil){await window.MQC_CPEA.refresh();return}
 }catch{status.textContent='Could not verify membership. Please try again.';return}
 const key='mqc-order-'+owner.id+'-'+plan;
 const call=(action,order)=>{if(profile!==owner)throw Error('Please sign in again.');return MQC_API.checkout({action,order,plan})};
 async function verify(order){
 localStorage.setItem(key,order);
 try{
 const result=await call('capture',order);
 if(profile!==owner)return;
 localStorage.removeItem(key);box.replaceChildren();status.textContent=result.message;
 await window.MQC_CPEA?.refresh()
 }catch(e){if(profile!==owner)return;status.textContent=e.message+' · Order '+order;box.replaceChildren();button('paymentButtons','Retry verification',()=>verify(order))}
 }
 const pending=localStorage.getItem(key);
 if(pending){button('paymentButtons','Verify previous order',()=>verify(pending));return}
 try{
 status.textContent='Preparing '+plan+' checkout…';
 const {client}=await call('config');
 if(!paypalLoading)paypalLoading=new Promise((resolve,reject)=>{
 const script=document.createElement('script');script.src='https://www.paypal.com/sdk/js?currency=USD&client-id='+encodeURIComponent(client);
 script.onload=resolve;script.onerror=()=>{paypalLoading=null;reject(Error('Could not load PayPal.'))};document.head.append(script)
 });
 await paypalLoading;if(profile!==owner)return;
 status.textContent='PayPal · '+plan;
 await window.paypal.Buttons({createOrder:async()=>(await call('create')).id,onApprove:data=>verify(data.orderID),onError:()=>{status.textContent='Check your PayPal activity before retrying.'}}).render(box)
 }catch(e){status.textContent=e.message}
}
function renderMembership(info){
 const plans=node('plans'),owner=profile;
 plans.replaceChildren();
 node('annualPricing').hidden=info.pilot||Boolean(owner?.classId&&owner.role==='student');
 if(node('annualPricing').hidden||info.directUntil||info.allowed){
  node('paymentButtons').replaceChildren();
  node('paymentStatus').textContent='';
 }
 if(node('annualPricing').hidden)return;
 if(info.directUntil){
  node('pricingHeading').textContent='Your membership';
  plans.textContent=(info.allowed?'Membership ends ':'Scheduled membership ends ')+membershipDate(info.directUntil)+'. You can renew after it ends.';
  return;
 }
 node('pricingHeading').textContent=info.allowed?'Access through your school':'CPEA membership';
 if(info.allowed){plans.textContent='Your school provides access. No additional payment is needed.';return}
 const names={student:'Student',teacher:'Teacher',school:'School'};
 for(const {code,cents,months} of info.plans){
  if(!Object.hasOwn(names,code)||!Number.isInteger(cents)||cents<=0||!Number.isInteger(months)||months<=0)continue;
  if(owner&&(code==='student'?!owner.standalone:owner.role!=='teacher'))continue;
  const seats=code==='teacher'?' · 35 students':code==='school'?' · 400 students':'';
  const label=names[code]+' · US$'+(cents/100)+' / '+(months===12?'year':months+' months')+seats;
  if(owner)button('plans',label,()=>checkout(code)).className='primary-button';
  else{const row=document.createElement('p');row.textContent=label;plans.append(row)}
 }
 if(!plans.children.length)plans.textContent='No checkout options available for this account.';
}
function membershipDate(value){
 return new Date(value).toLocaleString('en-GB',{timeZone:'America/St_Lucia',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})+' Saint Lucia time';
}
node('logout').addEventListener('click',()=>{node('paymentButtons').replaceChildren();node('paymentStatus').textContent=''});
