(()=>{const $=s=>document.querySelector(s), login=$('#loginView'), work=$('#workspace'), student=$('#studentView'), teacher=$('#teacherView');const defs=[['home','Home'],['path','My Learning Path'],['game','Math Adventure'],['test','Formal Practice'],['review','CPEA Review Questions'],['lab','Math Discovery Lab'],['basic','Basic Math Skills'],['journey','Caribbean Learning Journey'],['advanced','Advanced Challenge'],['arcade','Math Arcade'],['avatar','My Avatar'],['work','Work from My Teacher'],['progress','My Progress'],['teacher','Teacher Dashboard'],['account','My Account']];const groups={home:[],path:['#learningPath'],game:['.setup-panel','.practice-panel'],test:['.setup-panel','.practice-panel'],review:['#cpeaReview'],lab:['#discoveryLab2'],basic:['#basicMathSkill'],journey:['.journey-panel'],work:['#teacherWork'],progress:['#myMastery','.journey-panel'],account:['#mqAccount','#schoolSeats'],advanced:['.setup-panel','#advanceChallengePanel'],arcade:['#mathArcade'],avatar:['#mqAvatarPanel'],teacher:['#teacherView','#myMastery']};const nav=document.createElement('nav');nav.className='mq-tabs';nav.setAttribute('aria-label','Learning sections');login.after(nav);const home=document.createElement('section');home.className='panel';home.id='mqHome';home.innerHTML='<h2>Welcome, Math Explorer!</h2><button type="button" class="primary-button mq-continue" hidden></button><p>Choose a learning section to begin your adventure.</p><div class="mq-tiles"></div><div class="mq-more"></div>';nav.after(home);const account=document.createElement('section');account.id='mqAccount';account.className='panel';account.innerHTML='<h2>My Account</h2><p></p><p>Membership details, if your account has any, appear on this page.</p>';home.after(account);const av=document.createElement('section');av.id='mqAvatarPanel';av.className='panel';av.innerHTML='<h2>My Avatar</h2><p>Personalise your island adventurer.</p><button type="button" class="primary-button">Customise avatar</button>';student.append(av);const lp=document.createElement('section');lp.id='learningPath';lp.className='panel';student.append(lp);av.querySelector('button').onclick=()=>document.querySelector('.mq-coach-stage')?.click();let active='home',previous='';const buttons={};for(const [id,label] of defs){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>select(id);b.dataset.section=id;nav.append(b);buttons[id]=b}const adminButton=document.createElement('button');
adminButton.type='button';
adminButton.textContent='Admin Dashboard';
adminButton.hidden=true;
function consoleVisible(signedTeacher){
  return signedTeacher && typeof profile!=='undefined' && profile?.role==='teacher' && profile.canOpenConsole===true;
}
adminButton.onclick=()=>{if(consoleVisible(previous==='teacher'))location.assign('admin.html')};
nav.append(adminButton);
const all=[...new Set(Object.values(groups).flat())];
// Student dashboard: large tiles, a few smaller links, and Continue Learning.
const tiles=[['game','🏝️','Math Adventure'],['arcade','🎮','Math Games'],['basic','⚡','Basic Math Skills'],['lab','🔬','Discovery Lab'],['review','🎓','CPEA Review Questions','Grades 5 and 6'],['advanced','🏆','Advanced Challenge','Grades 5 and 6'],['work','📚','Work from My Teacher'],['progress','📊','My Progress']];
const tileButtons={},moreButtons={},resume=home.querySelector('.mq-continue');
for(const [id,icon,label,need] of tiles){const b=document.createElement('button');b.type='button';b.innerHTML='<span aria-hidden="true">'+icon+'</span><strong></strong><small></small>';b.querySelector('strong').textContent=label;b.dataset.need=need||'';b.onclick=()=>select(id);home.querySelector('.mq-tiles').append(b);b.dataset.section=id;tileButtons[id]=b}
for(const id of ['test','path','journey','avatar']){const b=document.createElement('button');b.type='button';b.className='secondary-button';b.textContent=defs.find(d=>d[0]===id)[1];b.onclick=()=>select(id);home.querySelector('.mq-more').append(b);moreButtons[id]=b}
const activities=['game','test','basic','lab','advanced','arcade','path'];
const lastKey=()=>'mqc-last-'+(window.MQC_API?.accountId?.()||'device');
function readLast(){try{return JSON.parse(localStorage.getItem(lastKey()))}catch{return null}}
function remember(){
  if(previous!=='student'||!activities.includes(active))return;
  try{localStorage.setItem(lastKey(),JSON.stringify({id:active,grade:$('#grade').value,strand:$('.strand.active')?.dataset.strand,sub:$('#substrand')?.value||''}))}catch{}
}
for(const type of ['click','change'])student.addEventListener(type,()=>setTimeout(remember));
resume.onclick=()=>{
  const last=readLast();if(!last)return;
  const change=(el,value)=>{el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}))};
  change($('#grade'),last.grade);
  if(last.id==='game'||last.id==='test'){$('.strand[data-strand="'+last.strand+'"]')?.click();change($('#substrand'),last.sub)}
  select(last.id);
};
window.mqOpenSection=id=>select(id);window.mqOpenPractice=id=>{if(id==="game"||id==="test")select(id)};function select(id){if(id==='review'&&!window.mqReviewGrade)return;window.mqSection=active=id;if(id==='game'||id==='test'){ $('#advStandard')?.click();$(id==='game'?'#gameMode':'#testMode')?.click()}if(id==='advanced'){const g=$('#grade');if(g&&!['Grade 5','Grade 6'].includes(g.value)){g.value='Grade 5';g.dispatchEvent(new Event('change',{bubbles:true}))}$('#advMode')?.click()}render();remember();if(id==='progress'){const m=$('#myMastery');if(m)m.open=true}nav.scrollIntoView({block:'start',behavior:'smooth'});document.dispatchEvent(new Event('mq:section-change'))}function render(){const signed=login.classList.contains('hidden')&&!work.classList.contains('hidden'),guest=login.classList.contains('guest-open'),isTeacher=signed&&!teacher.classList.contains('hidden'),isStudent=signed&&!student.classList.contains('hidden');const state=isTeacher?'teacher':isStudent?'student':guest?'guest':signed?'individual':'login';adminButton.hidden=!consoleVisible(state==='teacher');if(state!==previous){active=state==='teacher'?'teacher':state==='guest'?'game':state==='individual'?'basic':'home';previous=state}const grade=$('#grade').selectedIndex;
const selected=state==='individual'?$('#skillGrade').value:$('#grade').value.replace(/^Grade /,'');
const access=state==='teacher'?'preview':['student','guest','individual'].includes(state)&&['5','6'].includes(selected)?selected:'';
window.mqReviewGrade=access;
const allowed=(state==='student'?defs.map(d=>d[0]).filter(x=>x!=='teacher'&&(grade>2||['home','path','game','test','lab','basic','avatar','arcade','work','progress','account'].includes(x))&&(grade>=5||!['advanced','review'].includes(x))):state==='teacher'?['teacher','review','account']:state==='individual'?['review','basic','progress','account']:state==='guest'?['game','review','lab','basic']:[]).filter(id=>id!=='review'||access);
if(active==='review'&&!access)active=allowed[0]||'home';
document.dispatchEvent(new CustomEvent('mq:review-access',{detail:active==='review'?access:''}));
if(!allowed.includes(active)&&state==='student')active='home';window.mqSection=active;nav.hidden=!allowed.length;home.hidden=!(state==='student'&&active==='home');for(const [id] of defs){buttons[id].hidden=!allowed.includes(id)||(state==='student'&&id!=='home'&&id!=='account');buttons[id].setAttribute('aria-current',active===id?'page':'false')}for(const s of all){const el=$(s);if(el)el.classList.toggle('mq-tab-off',!allowed.includes(active)||!groups[active].includes(s))}$('.process-note')?.classList.toggle('mq-tab-off',!['game','test'].includes(active));account.classList.toggle('mq-tab-off',!allowed.includes('account')||active!=='account');$('#annualPricing').classList.toggle('mq-tab-off',allowed.includes('account')&&active!=='account');account.querySelector('p').textContent=$('#signedIn').textContent;for(const [id,b] of Object.entries(tileButtons)){b.disabled=!allowed.includes(id);if(id==='review')b.hidden=b.disabled;b.querySelector('small').textContent=b.disabled?b.dataset.need:''}for(const [id,b] of Object.entries(moreButtons))b.hidden=!allowed.includes(id);const last=state==='student'?readLast():null;resume.hidden=!last||!allowed.includes(last.id);if(!resume.hidden)resume.textContent='▶ Continue Learning: '+defs.find(d=>d[0]===last.id)[1];}const style=document.createElement('style');style.textContent='.mq-tab-off{display:none!important}.mq-tabs{position:sticky;top:0;z-index:20;background:#e8faf4;padding:10px;display:flex;flex-wrap:wrap;gap:6px;border-radius:12px;margin:12px 0}.mq-tabs[hidden],.mq-tabs button[hidden]{display:none!important}.mq-tabs button{border:1px solid #087e75;border-radius:9px;padding:9px 12px;background:white;color:#075b60;font-weight:700;cursor:pointer}.mq-tabs button[aria-current=page]{background:#075b60;color:white}.mq-continue{font-size:1.15rem;margin:4px 0 8px}.mq-continue[hidden]{display:none!important}.mq-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}.mq-tiles button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:18px 8px;border:2px solid #087e75;border-radius:16px;background:white;color:#075b60;font:inherit;font-size:1.05rem;cursor:pointer}.mq-tiles span{font-size:2.2rem}.mq-tiles button[hidden]{display:none!important}.mq-tiles button:disabled{opacity:.55;cursor:default;border-style:dashed}.mq-more{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}';document.head.append(style);new MutationObserver(render).observe(login,{attributes:true,attributeFilter:['class']});for(const el of [work,student,teacher])new MutationObserver(render).observe(el,{attributes:true,attributeFilter:['class']});const pick=$('#grade').cloneNode(true);pick.id='homeGrade';pick.value=$('#grade').value;
const gradeLabel=document.createElement('label');gradeLabel.htmlFor='homeGrade';gradeLabel.textContent='Choose your grade ';home.querySelector('.mq-tiles').before(gradeLabel,pick);
pick.onchange=()=>{$('#grade').value=pick.value;$('#grade').dispatchEvent(new Event('change',{bubbles:true}))};
$('#skillGrade').addEventListener('change',render);$('#grade').addEventListener('change',()=>{pick.value=$('#grade').value;render()});render()})();
;(()=>{
 const status=document.createElement('div');
 status.setAttribute('role','status');
 document.querySelector('.mq-tabs').after(status);
 const scripts=new Map();
 function load(src){
  if(!scripts.has(src))scripts.set(src,new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src=src;
   script.onload=resolve;
   script.onerror=()=>{script.remove();scripts.delete(src);reject(Error('Unavailable'))};
   document.head.append(script);
  }));
  return scripts.get(src);
 }
 async function open(){
  const id=window.mqSection;
  status.replaceChildren();
  const assets=[...document.querySelectorAll('script[data-activity]')].filter(s=>s.dataset.activity===id);
  if(!assets.length)return;
  status.textContent='Opening activity…';
  try{
   for(const asset of assets)await load(asset.dataset.src);
   if(id==='arcade'){
    document.dispatchEvent(new Event('mq:arcade-ready'));
    document.getElementById('mathArcade')?.classList.toggle('mq-tab-off',window.mqSection!==id);
   }
   if(id===window.mqSection)status.replaceChildren();
  }catch{
   if(id!==window.mqSection)return;
   status.textContent='This activity could not load. ';
   const retry=document.createElement('button');retry.type='button';retry.textContent='Retry activity';retry.onclick=open;status.append(retry);
  }
 }
 document.addEventListener('mq:section-change',open);
})();
