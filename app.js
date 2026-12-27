"use strict";

const $ = (id) => document.getElementById(id);
const strandNames = {
  number: "Number Sense",
  measurement: "Understanding Measurement",
  geometry: "Geometric Thinking",
  data: "Data Handling"
};


// Original, illustrated Caribbean heritage locations for Game Practice.
// Sub-strands share original OECS scenes. Whole-strand practice uses one scene
// from that strand. The artwork is interpretive, not a historical photograph.
const gameBackgrounds = {
  "number": {
    "UN": {
      "site": "Pigeon Island National Landmark",
      "island": "Saint Lucia",
      "image": "assets/sites/pigeon-island.svg"
    },
    "OS": {
      "site": "Brimstone Hill Fortress",
      "island": "Saint Kitts",
      "image": "assets/sites/brimstone-hill.svg"
    },
    "PR": {
      "site": "Nelson’s Dockyard",
      "island": "Antigua",
      "image": "assets/sites/nelsons-dockyard.svg"
    },
    "NP": {
      "site": "Pigeon Island National Landmark",
      "island": "Saint Lucia",
      "image": "assets/sites/pigeon-island.svg"
    }
  },
  "measurement": {
    "LM": {
      "site": "Fort Shirley, Cabrits",
      "island": "Dominica",
      "image": "assets/sites/fort-shirley.svg"
    },
    "MA": {
      "site": "Brimstone Hill Fortress",
      "island": "Saint Kitts",
      "image": "assets/sites/brimstone-hill.svg"
    },
    "MC": {
      "site": "Fort George",
      "island": "Grenada",
      "image": "assets/sites/fort-george-grenada.svg"
    },
    "MM": {
      "site": "Nelson’s Dockyard",
      "island": "Antigua",
      "image": "assets/sites/nelsons-dockyard.svg"
    },
    "UT": {
      "site": "Fort Shirley, Cabrits",
      "island": "Dominica",
      "image": "assets/sites/fort-shirley.svg"
    },
    "MW": {
      "site": "Fort George",
      "island": "Grenada",
      "image": "assets/sites/fort-george-grenada.svg"
    }
  },
  "geometry": {
    "PL": {
      "site": "Plymouth Ruins",
      "island": "Montserrat",
      "image": "assets/sites/plymouth-ruins.svg"
    },
    "UA": {
      "site": "Morne Fortune",
      "island": "Saint Lucia",
      "image": "assets/sites/morne-fortune.svg"
    },
    "PS": {
      "site": "Pigeon Island National Landmark",
      "island": "Saint Lucia",
      "image": "assets/sites/pigeon-island.svg"
    },
    "SS": {
      "site": "Brimstone Hill Fortress",
      "island": "Saint Kitts",
      "image": "assets/sites/brimstone-hill.svg"
    },
    "DS": {
      "site": "Nelson’s Dockyard",
      "island": "Antigua",
      "image": "assets/sites/nelsons-dockyard.svg"
    }
  },
  "data": {
    "DC": {
      "site": "Plymouth Ruins",
      "island": "Montserrat",
      "image": "assets/sites/plymouth-ruins.svg"
    },
    "DR": {
      "site": "Fort Shirley, Cabrits",
      "island": "Dominica",
      "image": "assets/sites/fort-shirley.svg"
    },
    "DI": {
      "site": "Morne Fortune",
      "island": "Saint Lucia",
      "image": "assets/sites/morne-fortune.svg"
    }
  }
};

// Keep archived photos out of the live game.
// The incrementing token prevents slow image loads from overriding a newly selected topic.
let gameSceneRequest = 0;
function applyGameBackground() {
  const panel = document.querySelector(".practice-panel");
  const caption = $("gameSceneCaption");
  if (!panel || !caption) return;
  const requestId = ++gameSceneRequest;
  if (mode !== "game") {
    panel.classList.remove("game-background-mode");
    panel.style.removeProperty("--game-scene");
    caption.textContent = "";
    caption.hidden = true;
    return;
  }
  const scenes = gameBackgrounds[strand] || {};
  const chosen = scenes[sub] || Object.values(scenes)[0];
  if (!chosen) {
    panel.classList.remove("game-background-mode");
    panel.style.removeProperty("--game-scene");
    caption.hidden = true;
    return;
  }
  const setScene = (path, isPhoto) => {
    if (requestId !== gameSceneRequest || mode !== "game") return;
    panel.style.setProperty("--game-scene", 'url("' + path + '")');
    caption.textContent = "🏛️ " + chosen.site + " · " + chosen.island +
      (isPhoto ? " — historical-site photograph" : " — illustrated heritage scene");
    caption.hidden = false;
  };
  panel.classList.add("game-background-mode");
  setScene(chosen.image, false);
  // Use original illustrations until photo publication rights are documented.
}

let bank = [];
let focused = [], groups = {}, sub = '';
function refreshTopics(){const el=$('substrand');el.replaceChildren(new Option('Whole-strand practice',''));for(const [code,name,min] of groups[strand]||[]){if(Number(gradeCode(grade)==='K'?0:gradeCode(grade))>=min)el.add(new Option(name,code));}el.value=sub; if(el.selectedIndex<0){sub='';el.value='';}}
function roundTitle(){return strandNames[strand]+(sub?' — '+(groups[strand].find(x=>x[0]===sub)||[])[1]:'');}
let strand = "number";
let grade = "Grade 3";
let mode = "game";
let items = [];
let pos = 0;
let score = 0;
let locked = false;
let finished = false;
let correctCount=0;
let profile=null;
let reportCache={students:[],results:[]};
let answersSelected=[];
let saved=false,saving=false;
function decorateQuestions(questions) {
  const counters=new Map();
  return questions.map(raw=>{const q=window.MQC_formatQuestion(raw);
    const k=q.grade+":"+q.strand+":"+(q.substrand||"all");
    const index=counters.get(k)||0;counters.set(k,index+1);
    return {...q,qid:k+":"+index};
  });
}
async function login(role){
  let email=$('loginEmail').value.trim(),password=$('loginPassword').value;
  const name=$('loginName').value.trim(),code=$('loginCode').value.trim().toUpperCase();
  const notice=$('loginNotice');
  notice.textContent='';
  if(role==='student'&&$('accountRole').value==='class'){
    if(!/^[A-Z0-9]{6}$/.test(code)||!/^[a-z0-9_-]{3,24}$/i.test(name)||!password){notice.textContent='Enter your class code, nickname and private password.';return;}
    if($('authAction').value==='signup'){notice.textContent='Ask your teacher to create your nickname first.';return;}
    email='mq.'+code.toLowerCase()+'.'+name.toLowerCase()+'@students.example.invalid';
  }
  if(!email||!password){notice.textContent='Enter your account email and password.';return;}
  if(role==='student'&&code&&!/^[A-Z0-9]{6}$/.test(code)){notice.textContent='Enter a valid six-character class code, or leave it empty for an individual account.';return;}
  $('signIn').disabled=true;
  try{
    if($('authAction').value==='signup'){
      if(!name)throw Error('Enter a display name when creating an account.');
      const authenticated=await MQC_API.register(email,password);
      if(!authenticated){notice.textContent='Account created. Verify your email, then select Sign in and enter your details again.';return;}
    }else await MQC_API.signIn(email,password);
    let p=await MQC_API.profile();
    if(p.role==='new'){
      if(!name)throw Error('Enter a display name to set up your profile.');
      p=await MQC_API.enroll(role,name,code);
    }else if(p.role!==role){
      throw Error('This account belongs to a '+p.role+'. Select the correct login.');
    }
    if(role==='student' && !p.standalone && !(await MQC_API.verifyStudentCode(code))){
      throw Error('This class code does not match your student account.');
    }
    window.MQC_CPEA?.reset();
    profile=p;$('loginView').classList.remove('guest-open');
    $('loginView').classList.add('hidden');
    $('workspace').classList.remove('hidden');
    $('signedIn').textContent=profile.name+' · '+role+(role==='teacher'?' · Class '+profile.classCode:'');
    $('classCodeDisplay').textContent=role==='teacher'?profile.classCode:'';
    showView(role);
    coachSeries.clear();coachAwards.clear();coachControls(profile);
    if(p.standalone){
      $('studentView').classList.add('hidden');
      $('signedIn').textContent=profile.name+' · Individual CPEA Practice account';
    }
    if(role==='student'&&!p.standalone)refreshTopics();
    await dashboard();
    if(window.MQC_CPEA)window.MQC_CPEA.refresh().catch(error=>console.warn("CPEA access check:",error.message));
  }catch(error){
    notice.textContent=error.message;
    profile=null;
    window.MQC_CPEA?.refresh();
    $('workspace').classList.add('hidden');$('loginView').classList.remove('hidden');
  }finally{$('signIn').disabled=false;}
}
async function logout(){
  ++loadSerial;draftKey='';roundKey='';items=[];answersSelected=[];syncState('');saving=false;
  $('answers').replaceChildren();$('explain').replaceChildren();$('feedback').textContent='';$('question').textContent='Choose a question set.';
  mode='game';
  coachSeries.clear();coachAwards.clear();formalReminder=false;coachSpeak('reset');
  window.mqPortal?.(null,[]);window.MQPath?.update(null,[]);profile=null;locked=true;$('loginName').value='';$('loginEmail').value='';$('practiceHistory').replaceChildren();$('processBadges').textContent='';
  if(window.MQC_CPEA)window.MQC_CPEA.reset();
  $('workspace').classList.add('hidden');$('loginView').classList.remove('hidden');
  $('studentView').classList.add('hidden');$('teacherView').classList.add('hidden');
  $('loginPassword').value='';$('loginCode').value='';$('loginNotice').textContent='';
  try{await MQC_API.signOut();}catch(error){$('loginNotice').textContent='Local session cleared. '+error.message;}
  if(window.MQC_CPEA)window.MQC_CPEA.refresh().catch(error=>console.warn('CPEA refresh:',error.message));
}
function visualTools(){
  const v=$('visualTool');v.replaceChildren();
  const type=$('toolChoice').value;
  const range=document.createElement('input');range.type='range';range.min=1;
  range.max=type==='clock'?12:type==='fraction'?8:10;range.value=3;range.setAttribute('aria-label','Change model');
  const display=document.createElement('div');display.className='visual-display';
  function draw(){
    const n=Number(range.value);display.replaceChildren();
    const label=document.createElement('p');
    label.textContent=type==='clock'?n+':00':type==='fraction'?n+'/8':type==='money'?'EC dollars: '+n:n+' counters';
    display.append(label);
    if(type==='clock'){
      const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
      svg.setAttribute('viewBox','0 0 160 160');svg.setAttribute('width','160');
      const circle=document.createElementNS(ns,'circle');
      for(const [k,val] of Object.entries({cx:80,cy:80,r:73,fill:'white',stroke:'#08776c','stroke-width':4}))circle.setAttribute(k,val);
      svg.append(circle);
      for(let i=1;i<=12;i++){const t=document.createElementNS(ns,'text');t.setAttribute('x',80+58*Math.sin(i*Math.PI/6));t.setAttribute('y',85-58*Math.cos(i*Math.PI/6));t.setAttribute('text-anchor','middle');t.textContent=i;svg.append(t);}
      for(const [len,angle,width] of [[38,n*Math.PI/6,5],[53,0,3]]){const line=document.createElementNS(ns,'line');for(const [k,val] of Object.entries({x1:80,y1:80,x2:80+len*Math.sin(angle),y2:80-len*Math.cos(angle),stroke:'#123e46','stroke-width':width}))line.setAttribute(k,val);svg.append(line);}
      display.append(svg);
    }else{
      for(let i=0;i<(type==='fraction'?8:n);i++){const cell=document.createElement('span');cell.className='model-cell '+(type==='fraction'&&i>=n?'unfilled':'');if(type==='money')cell.innerHTML='<img width=42 alt="EC$1" src="ec/1.webp">';else cell.textContent=type==='fraction'?'':'●';display.append(cell);}
    }
  }
  range.addEventListener('input',draw);v.append(range,display);draw();
}
function updateJourneySummary(results) {
  const completed = results.length;
  const correct = results.reduce((sum,record)=>sum+Number(record.correct||0),0);
  const badges = results.filter(record=>record.total>0&&record.correct===record.total).length;
  const counts={completedRounds:completed,correctAnswers:correct,badgesEarned:badges};
  for(const [id,value] of Object.entries(counts)){
    const element=$(id);
    if(element)element.textContent=String(value);
  }
  const stops=[...document.querySelectorAll('#journeyStops .journey-stop')];
  const nextStop=stops.find(stop=>completed<Number(stop.dataset.milestone));
  stops.forEach(stop=>{
    const required=Number(stop.dataset.milestone);
    const achieved=completed>=required;
    stop.classList.toggle('completed',achieved);
    stop.classList.toggle('current',nextStop===stop);
    if(nextStop===stop)stop.setAttribute('aria-current','step');
    else stop.removeAttribute('aria-current');
  });
  const message=completed===0?'Your island adventure begins in Saint Lucia. Finish a round to collect your first stamp.':
    nextStop?'🏝️ '+completed+' completed round'+(completed===1?'':'s')+'! '+(Number(nextStop.dataset.milestone)-completed)+' more to reach '+nextStop.querySelector('strong').textContent+'.':
    '🏆 Island champion! You reached every journey milestone. Keep practising!';
  $('journey').textContent=message+' '+badges+' perfect-round star badge'+(badges===1?'':'s')+' earned.';
}
const BLOOM_SCORE_LEVELS=["Remember","Understand","Apply","Analyse","Evaluate"];
function bloomDetail(scores){
  if(!scores)return "Not recorded (earlier assessment)";
  return BLOOM_SCORE_LEVELS.map(level=>level+": "+(Number(scores[level])||0)).join(" · ");
}
async function dashboard(){
  if(!profile)return;
  const owner=profile;const data=await MQC_API.report(profile.role,profile.role==='teacher'?profile.classId:profile.id);
  if(owner!==profile)return;
  if(!owner)return;
  const activities=(await MQC_API.history()).map(x=>({...x,topic:x.topic+' · Unverified'}));
  if(profile!==owner)return;
  if(owner.role==='student'){
    $('processBadges').textContent='Process badges · '+([...new Set(activities.map(x=>x.badge).filter(Boolean))].join(' • ')||'Try a Lab mission or Reasoning Mode.');
    $('practiceHistory').replaceChildren(...activities.slice(0,20).map(x=>{
      const li=document.createElement('li');li.textContent=new Date(x.completed_at).toLocaleDateString()+' · '+x.topic+' · '+x.correct+'/'+x.total+(x.points!=null?' · '+x.points+' points':'')+(x.seconds!=null?' · '+x.seconds+' s':'');return li;
    }));
  }
  window.mqPortal?.(owner,data.results);
  window.MQPath?.update(owner,data.results);
  data.results.push(...activities);
  data.results.sort((a,b)=>b.completed_at.localeCompare(a.completed_at));
  reportCache=data;
  const h=data.results,total=h.reduce((a,b)=>a+b.total,0),correct=h.reduce((a,b)=>a+b.correct,0);
  if(profile.role==='student')updateJourneySummary(h);
  const out=$('report');out.replaceChildren();
  const tbody=$('assessmentRows');tbody.replaceChildren();
  if(profile.role==='teacher'){
    const names=new Map(data.students.map(x=>[x.id,x.display_name]));
    for(const x of h){const tr=document.createElement('tr');
      for(const val of [names.get(x.student_id)||'Student',x.grade==='K'?'Kindergarten':'Grade '+x.grade,x.topic,x.mode==='test'?'Formal':x.mode==='game'?'Game':x.mode,x.correct+'/'+x.total,Math.round(100*x.correct/x.total)+'%',bloomDetail(x.bloom_scores),new Date(x.completed_at).toLocaleDateString()]){
        const td=document.createElement('td');td.textContent=val;
        if(tr.children.length===2){
          const group=x.grade+':'+x.strand+':'+(x.substrand||'all');
          const note=document.createElement('small');note.style.display='block';
          note.textContent=x.standard ? "Curriculum reference · "+MQCurriculum.tag(x.standard) : window.mqCandidates?.[group]?[...new Set(window.mqCandidates[group])].map(MQCurriculum.tag).join("; "):(x.points!=null?x.points+' points':'');
          td.append(note);
        }tr.append(td);
      }tbody.append(tr);
    }
    $('studentCounts').textContent=data.students.length+' students enrolled · '+h.length+' completed rounds. Bloom classifications are provisional.';
  }
  for(const [key,name] of Object.entries(strandNames)){
    const rows=h.filter(x=>x.strand===key),n=rows.reduce((a,b)=>a+b.total,0),c=rows.reduce((a,b)=>a+b.correct,0);
    const p=document.createElement('p');p.textContent=name+': '+(n?c+'/'+n+' correct ('+Math.round(c/n*100)+'%)':'No completed rounds');out.append(p);
  }
  $('reportSummary').textContent=total?correct+' of '+total+' answers correct ('+Math.round(correct/total*100)+'%).':'No completed rounds yet.';
  const cpea=data.cpeaResults||[];
  const cpeaBody=$('cpeaAssessmentRows');
  if(cpeaBody){
    cpeaBody.replaceChildren();
    const names=new Map((data.students||[]).map(x=>[x.id,x.display_name]));
    for(const x of cpea){
      const tr=document.createElement('tr');
      const fields=[profile.role==='teacher'?(names.get(x.student_id)||'Student'):'My score',[x.practice_mode,strandNames[x.strand]||'All strands',x.revision_topics?.length?'Review: '+x.revision_topics.join(', '):''].filter(Boolean).join(' · '),x.correct+'/'+x.total,Math.round(x.correct*100/x.total)+'%',new Date(x.completed_at).toLocaleDateString()];
      fields.forEach(value=>{const td=document.createElement('td');td.textContent=value;tr.append(td);});
      cpeaBody.append(tr);
    }
    $('cpeaReportSummary').textContent=cpea.length+' saved CPEA Practice rounds. '+(profile.role==='teacher'?'Results from students assigned to your class.':'Your personal practice history.');
  }

}
function exportCpeaReport(){
  if(profile?.role!=='teacher'||!reportCache?.cpeaResults)return;
  const names=new Map((reportCache.students||[]).map(x=>[x.id,x.display_name]));
  const rows=[['Student','Strand','Correct','Total','Percentage','Completed at'],
    ...reportCache.cpeaResults.map(x=>[
      names.get(x.student_id)||'Student',
      strandNames[x.strand]||'All strands',x.correct,x.total,
      Math.round(100*x.correct/x.total),x.completed_at
    ])];
  const quote=value=>'"'+String(value).replace(/^[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';
  const csv=rows.map(row=>row.map(quote).join(',')).join('\n');
  const blob=new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='maths-quest-cpea-'+profile.classCode+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportReport(){
  if(profile?.role!=='teacher')return;
  const names=new Map(reportCache.students.map(x=>[x.id,x.display_name]));
  const rows=[['Class code','Student','Date','Grade','Strand','Assessment','Mode','Correct','Total','Percentage','Remember correct','Understand correct','Apply correct','Analyse correct','Evaluate correct'],
    ...reportCache.results.map(x=>[profile.classCode,names.get(x.student_id)||'Student',x.completed_at,x.grade,x.strand,x.topic,x.mode,x.correct,x.total,Math.round(100*x.correct/x.total),...BLOOM_SCORE_LEVELS.map(level=>x.bloom_scores?.[level]??"")])];
  const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"').join(',')).join('\n');
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='maths-quest-'+profile.classCode+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function saveRound(){
  if(saved||saving||!profile||profile.role!=='student')return;
  const owner=profile,round=items,key=draftKey;
  syncState('Sending answers…');
  saving=true;$('next').disabled=true;$('standardCode').textContent='Saving assessment to the online classroom...';
  try{

    const result=await MQC_API.submit(gradeCode(grade),strand,sub,mode,answersSelected);
    discard(key);
    if(owner!==profile||items!==round)return;
    saved=true;syncState('Saved to your class');
    const verified=mode==='test'?result.correct:result;
    if(mode==='test')result.feedback.forEach((f,i)=>window.MQPath?.mark(round[i].qid,f.right));
    if(mode==='test'){
      const review=document.createElement('ol');
      result.feedback.forEach((f,i)=>{
        const li=document.createElement('li');
        li.textContent=(f.right?'Correct. ':'Review. ')+round[i].question+' — '+(round[i].pictureFeedback?.(f.why)??f.why);
        if(!f.right&&window.MQTeaching){
          const why=round[i].pictureFeedback?.(f.why)??f.why;
          li.textContent=round[i].question+'\n'+window.MQTeaching.explain(round[i],why,null,true);
        }
        if(round[i].pictures)MQPictures.draw(li,round[i].pictures);
        review.append(li);
      });
      $('explain').replaceChildren(review);
    }
    score=mode==='game'?verified*10:verified;
    $('points').textContent=String(score);
    $('feedback').textContent='Verified score: '+verified+'/'+items.length+' ('+Math.round(verified/items.length*100)+'%).';
    $('standardCode').textContent='Assessment saved securely to your class.';
    saved=true;
    try{await dashboard();}catch(error){$('standardCode').textContent='Score saved online. The progress panel could not refresh: '+error.message;}
  }catch(error){
    if(owner!==profile||items!==round)return;
    if(saved){$('standardCode').textContent='Saved. Refresh your class history to see the score.';return;}
    syncState('Save not confirmed · check class history before retrying');
    $('standardCode').textContent='Save failed: '+error.message;
    $('next').disabled=false;$('next').textContent='Retry saving →';
  }finally{if(items===round)saving=false;}
}

const loadedBanks=new Map();
let loadSerial=0,roundKey='',draftState='',draftKey='';
const setVersion='practice26c';
function connection(){
 const el=$('connectionStatus');
 if(el)el.textContent=(navigator.onLine===false?'Offline · downloaded sets only':'Connection: online')+(draftState?' · '+draftState:'');
}
function syncState(text){draftState=text;connection()}
function init(){
 groups={"number":[["UN","Understanding Numbers",0],["OS","Operational Sense",0],["PR","Proportional Reasoning",1],["NP","Number Pattern",0]],"measurement":[["LM","Linear Measurement",0],["MA","Measuring Area",4],["MC","Measuring Capacity",0],["MM","Measuring Mass",0],["UT","Understanding Time",0],["MW","Money Works",0]],"geometry":[["PL","Points and Lines",3],["UA","Understanding Angles",3],["PS","Plane Shapes",0],["SS","Solid Shapes",0],["DS","Directional Sense",0]],"data":[["DC","Data Collection",0],["DR","Data Representation",0],["DI","Data Interpretation",0]]};
 refreshTopics();connection();
 window.addEventListener('offline',connection);
 window.addEventListener('online',connection);
}
async function loadSet(code,area,formal){
 const key=code+'-'+area+'-'+(formal?'b':'a');
 if(loadedBanks.has(key))return loadedBanks.get(key);
 const allowed=['',...groups[area].filter(([,name,min])=>Number(code==='K'?0:code)>=min).map(([id])=>id)];
 const data=await MQSets.read('sets/'+key+'.json?v='+setVersion,rows=>Array.isArray(rows)&&
  rows.length===20*allowed.length&&allowed.every(id=>rows.filter(q=>(q.substrand||'')===id).length===20)&&
  rows.every(q=>q.grade===code&&q.strand===area&&q.question&&Array.isArray(q.options)&&q.options.length>=2&&
   (formal?!('answer' in q||'explanation' in q):Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length)));
 const rows=decorateQuestions(data);
 if(!loadedBanks.has(key)){
  loadedBanks.set(key,rows);
  if(!formal){
   bank.push(...rows.filter(q=>!q.substrand));
   focused.push(...rows.filter(q=>q.substrand));
  }
 }
 return loadedBanks.get(key);
}
function checkpoint(){
 if(!draftKey||saved||!answersSelected.length)return;
 try{
  sessionStorage.setItem(draftKey,JSON.stringify({order:items.map(q=>({id:q.qid,original:q.original})),answers:answersSelected}));
  syncState('Answers kept in this tab · awaiting submission');
 }catch{syncState('Answers in memory only · keep this page open')}
}
function discard(key){
 if(key)try{sessionStorage.removeItem(key)}catch{}
}
function resumeDraft(){
 if(!draftKey)return;
 let data;
 try{data=MQSets.restore(sessionStorage.getItem(draftKey),items)}catch{}
 if(!data)return;
 items=data.items;answersSelected=data.answers;
 pos=Math.min(answersSelected.length,items.length-1);
 syncState('Resumed '+answersSelected.length+' answers · awaiting submission');
}
function selectRound(restart=false){
 const code=gradeCode(grade),area=strand,formal=mode==='test';
 const key=[setVersion,profile?.id||'guest',code,area,sub,mode].join('/');
 const serial=++loadSerial;
 const status=$('bankStatus');
 if(formal&&key===roundKey&&items.length&&!restart&&!saved)return;
 if(saving&&key===roundKey)return;
 if(restart&&formal&&answersSelected.length&&!saved&&!confirm('Start again and clear your answers for this assessment?'))return;
 if(restart&&formal)discard('mq-draft/'+key);
 items=[];answersSelected=[];locked=true;finished=false;roundKey='';draftKey='';
 syncState('');
 for(const id of ['answers','questionVisual','feedback','explain','qMeta','topic','standardCode'])$(id).replaceChildren();
 $('next').disabled=true;updateProgress(0);
 const label=grade+' · '+strandNames[area]+' · '+(formal?'Formal Practice':'Game Practice');
 $('question').textContent='Loading questions…';
 status.textContent='Loading '+label+'…';
 const owner=profile;
 return loadSet(code,area,formal).then(rows=>{
  if(serial!==loadSerial||owner!==profile)return;
  status.replaceChildren();
  roundKey=key;
  if(formal&&owner?.id)draftKey='mq-draft/'+key;
  prepareRound(rows);
 }).catch(()=>{
  if(serial!==loadSerial||owner!==profile)return;
  roundKey='';items=[];locked=true;
  $('question').textContent='Choose another set or try this one again.';
  status.textContent='Could not load '+label+'. ';
  const retry=document.createElement('button');retry.type='button';retry.textContent='Retry '+label;
  retry.onclick=()=>selectRound();status.append(retry);
 });
}
function gradeCode(value) {
  return value === "Kindergarten" ? "K" : value.replace("Grade ", "");
}

function prepareRound(rows) {
  coachSpeak('reset');
  if(mode==='test'&&profile?.role==='student'){
    const owner=profile;
    formalReminder=false;
    if(owner.classId&&MQC_API.coachSettings)MQC_API.coachSettings().then(v=>{
      if(profile===owner&&mode==='test')formalReminder=v===true;
    }).catch(()=>{});
  }
  applyGameBackground();
  items=MQPractice.shuffled(rows.filter(q=>(q.substrand||'')===sub)).map(raw=>{
    const q=MQPictures.student(raw);
    const original=MQPractice.shuffled(q.options.map((_,i)=>i));
    const copy={...q,original,options:original.map(i=>q.options[i])};
    if(mode!=='test')copy.answer=original.indexOf(q.answer);
    return copy;
  });
  if(mode==='game')items=items.slice(0,window.MQAge?.roundLength()||items.length);
  window.MQAge?.sync();
  pos = 0;
  score = 0;
  reviewTopics.clear();
  correctCount=0;answersSelected=[];saved=false;saving=false;
  finished = false;
  $("scoreUnit").textContent = mode === "game" ? "stars" : "points";
  if (!items.length) {
    $("topic").textContent = "No questions available";
    $("question").textContent = "There are no questions for this grade and strand yet.";
    $("answers").replaceChildren();
    renderQuestionVisual(null);
    $("feedback").textContent = "Please choose another grade or strand.";
    $("explain").textContent = "";
    $("standardCode").textContent = "";
    $("next").disabled = true;
    updateProgress(0);
    return;
  }
  resumeDraft();
  render();
  if(mode==='test'&&answersSelected.length===items.length){
   locked=true;updateProgress(items.length);
   [...$('answers').children].forEach((b,i)=>{
    b.disabled=true;
    b.setAttribute('aria-pressed',String(items[pos].original[i]===answersSelected[pos].choice));
   });
   $('feedback').textContent='All answers restored. Check your class history if a previous save was interrupted.';
   $('next').disabled=false;$('next').textContent='Submit restored assessment';
  }
}

// On phones, bring the question card to the top so the answers are on screen.
function showQuestionOnPhone() {
  if(!window.matchMedia?.('(max-width:540px)').matches)return;
  requestAnimationFrame(()=>($('question').closest('.question-pair')||$('question')).scrollIntoView({block:'start'}));
}

function updateProgress(done) {
  const total=items.length;
  const percent=total?100*done/total:0;
  $("meterFill").style.width = percent + "%";
  const bar=$('progressBar');
  bar.setAttribute('aria-valuemax',String(total||1));
  bar.setAttribute('aria-valuenow',String(done));
  bar.setAttribute('aria-valuetext',done+' of '+total+' completed');
  $('roundSummary').textContent=total?'Completed — '+done+' · Remaining — '+(total-done)+' · Progress — '+Math.round(percent)+'%':'';
}

function render() {
  firstCoachChoice=null;coachMisses=0;coachSpeak('dismiss');
  const question = items[pos];
  if (!question) return;
  locked = false;
  finished = false;
  const level=Number(gradeCode(grade))||0;
  document.querySelector('.practice-panel').dataset.band=level<=2?'early':level<=4?'middle':'upper';
  $("strandTitle").textContent = roundTitle();
  $("modeKicker").textContent = mode === "game" ? "GAME PRACTICE" : "FORMAL PRACTICE";
  applyGameBackground();
  $("qMeta").textContent = grade + " • Question " + (pos + 1) + " of " + items.length;
  $("points").textContent = String(score);
  updateProgress(pos);
  $("topic").textContent = question.topic;
  $("question").textContent = question.model ? question.question.split('\n')[0] : question.question;
  window.MQBook?.bind($('question'),question);
  renderQuestionVisual(question);
  if(question.skill==='MW'&&question.grade!=='K'){
    const host=$('questionVisual');host.hidden=false;
    const ref=document.createElement('details');ref.innerHTML='<summary>View EC coins and notes</summary>'+mqMoney(question.grade);host.append(ref);
  }
  $("answers").replaceChildren();
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("explain").textContent = "";
  $("standardCode").textContent = "";
  $("next").disabled = true;
  $("next").textContent = pos === items.length - 1 ? "Finish round →" : "Next question →";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer";
    button.textContent = String.fromCharCode(65 + index) + ". " + option;
    const row=MQPictures.choice(question,option);
    if(row){
      button.textContent=String.fromCharCode(65+index)+'. ';
      MQPictures.draw(button,row);
    }else if(/^[■□]+$/.test(option)){
      button.textContent=String.fromCharCode(65+index)+'. ';
      const chart=document.createElement('span');button.append(chart);renderQuestionVisual({model:option},chart);
    }
    button.addEventListener("click", () => answer(index));
    $("answers").appendChild(button);
  });
}

// Coach keeps first-attempt scoring independent of practice retries.
const coachLessons={
 UN:['Look at each digit or count each object once.','🍌 🍌 🍌  →  3','Start with counting and place value.'],
 OS:['What changes? Choose the operation before calculating.','🥭🥭 + 🥭 → 🥭🥭🥭','Practise adding and taking away small groups.'],
 NP:['Compare neighbours. What repeats or changes?','2 → 4 → 6 → 8   (+2 each time)','Try counting in twos.'],
 LM:['Check both end marks and the unit.','2 cm → 3 cm → 4 cm   ·   2 spaces','Measure a pencil from zero.'],
 MC:['Check how much the container holds and read its unit.','½ cup + ½ cup → 1 cup','Compare full, half-full and empty cups.'],
 MM:['Use the same unit before comparing masses.','500 g + 500 g → 1 kg','Practise comparing heavier and lighter objects.'],
 UT:['Check the hours and minutes separately.','🕒 3:00 → 🕞 3:30   ·   30 minutes','Practise whole and half hours.'],
 MW:['Separate dollars and cents. Check whether you need a total or change.','25¢ + 25¢ + 25¢ + 25¢ → EC$1','Practise making one dollar with coins.'],
 PS:['Trace the outline. Count straight sides and corners.','△   3 sides     □   4 sides','Sort shapes by their sides.'],
 SS:['Imagine turning the solid. Look for flat faces and curved surfaces.','🎲 → a cube with 6 square faces','Compare a ball, a box and a tin.'],
 DS:['Find the starting point and the direction you face.','↑ → ↓   ·   two quarter turns right','Try a quarter turn with a pencil.'],
 DC:['Decide what to record. Each response needs one mark.','🥭 🥭 🍌 → Mango Ⅱ   Banana Ⅰ','Sort objects and tally each group.'],
 DR:['Read the labels and key. What does one symbol represent?','🍎 = 2 votes    🍎🍎🍎 = 6 votes','Make a picture chart with one vote per symbol.'],
 DI:['Check the scale and decide whether to compare or combine.','A ●●●   B ●   ·   A has 2 more','Compare two short rows of counters.'],
 PR:['Find one equal share first, then build the number of shares you need.','●● | ●● | ●● | ○○   ·   ¾ of 8 is 6','Start by halving even numbers.'],
 PL:['Look at the endpoints and whether the lines meet.','•────•   two endpoints make a segment','Draw a point, a segment and a ray.'],
 UA:['Compare the opening with a square corner.','∟ 90°    ·    two right angles make 180°','Find right angles on a book.'],
 MA:['For area count square units. For perimeter trace the edge.','□□□\n□□□\n2 rows × 3 squares = 6 square units','Cover a rectangle with equal squares.']
};
const reviewTopics=new Map();
let firstCoachChoice=null;
let coachMisses=0,coachSeries=new Map(),coachAwards=new Set(),formalReminder=false;
function coachSpeak(type,message){
 window.dispatchEvent(new CustomEvent('mq:avatar-react',{detail:{source:'app.js',type,message}}));
}
function patternLesson(q){
 if(!/breaks the equal[- ]step rule/i.test(q.question))return null;
 const raw=String(q.model||q.question.split('?').pop()).trim().replace(/−/g,'-');
 const tokens=raw.split(/(?:\s*[,;→]\s*|\s{2,}|\n)/).filter(Boolean);
 const parts=tokens.length>=4?tokens:raw.split(/\s+/);
 const number=x=>/^-?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(x)?Number(x.replace(/\s/g,'')):NaN;
 const a=parts.map(number);
 if(a.length<4||!a.every(Number.isSafeInteger))return null;
 // At most one of the first three terms is wrong. Try each pair independently.
 for(const [i,j] of [[0,1],[1,2],[0,2]]){
  const d=(a[j]-a[i])/(j-i);
  if(!Number.isSafeInteger(d)||!d)continue;
  const expected=a.map((_,k)=>a[i]+(k-i)*d);
  const bad=expected.findIndex((v,k)=>v!==a[k]);
  if(bad<0||!expected.every((v,k)=>Number.isSafeInteger(v)&&(k===bad||v===a[k])))continue;
  if(number(String(q.options[q.answer]))!==a[bad])continue;
  const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const change=v=>(v>0?'+':'−')+fmt(Math.abs(v));
  const pair=a.findIndex((_,k)=>k+1<a.length&&k!==bad&&k+1!==bad);
  const sum=(v,delta)=>fmt(v)+' '+change(delta)[0]+' '+fmt(Math.abs(delta));
  const equation=sum(bad?a[bad-1]:a[1],bad?d:-d)+' = '+fmt(expected[bad]);
  const rule='The numbers '+(d>0?'increase':'decrease')+' by '+fmt(Math.abs(d))+' each time.';
  const why=fmt(a[bad])+' does not belong because it should be '+fmt(expected[bad])+'.';
  return {rows:expected.map(fmt),bad,change:change(d),rule,equation,why,
   hint:'Look at '+fmt(a[pair])+' and '+fmt(a[pair+1])+'. '+sum(a[pair],d)+' = '+fmt(a[pair+1])+'. Which number breaks that pattern?',
   example:rule+'\n'+expected.map((v,k)=>k===bad?'□':fmt(v)).join(' → ')+'\nWhat number fits in the box?'};
 }
 return null;
}
function showPatternLesson(host,q){
 const lesson=patternLesson(q);
 if(!lesson)return false;
 host.textContent='';
 function add(parent,tag,value){
  const el=document.createElement(tag);
  el.textContent=value;
  parent.append(el);
  return el;
 }
 add(host,'strong','Let’s solve it together!');
 const table=add(host,'table','');
 table.style.cssText='margin:10px auto;border-collapse:collapse;width:100%;max-width:22rem;color:#143f48;background:white';
 function row(a,b,highlight,tag='td'){
  const tr=add(table,'tr','');
  if(highlight)tr.style.cssText='background:#cef6e6;font-weight:800';
  for(const value of [a,b]){
   const cell=add(tr,tag,value);
   if(tag==='th')cell.scope='col';
   cell.style.cssText='border:1px solid #8ababa;padding:5px;text-align:center';
  }
 }
 row('Number','Change',false,'th');
 lesson.rows.forEach((value,k)=>row(value,k?lesson.change:'Start',k===lesson.bad));
 add(host,'p',lesson.rule);
 add(host,'strong',lesson.equation);
 add(host,'p',lesson.why);
 add(host,'strong','✅ Correct answer — '+String.fromCharCode(65+q.answer)+'. '+q.options[q.answer]);
 return true;
}
function coachHint(q){
 const s=q.question+' '+(q.model||'');
 if(/\b\d+\s*\/\s*\d+\s+of\s+\d+/i.test(s))return ['Divide into as many equal groups as the bottom number. Then count the groups named by the top number.',...coachLessons.PR.slice(1)];
 if(/\bHCF\b|common factor/i.test(s))return ['List the factors for each number. Circle the ones on both lists.','6 → 1, 2, 3, 6\n8 → 1, 2, 4, 8\nLargest shared factor → 2','Practise finding factor pairs.'];
 if(/\bLCM\b|common multiple/i.test(s))return ['Skip-count with each number until the lists meet.','3 → 3, 6, 9, 12\n4 → 4, 8, 12\nFirst shared multiple → 12','Practise counting in threes and fours.'];
 if(/%|per cent|percent/i.test(s))return ['Percent means out of 100. Can you use a familiar fraction?','25% = 25/100 = ¼\n¼ of 12 → 12 ÷ 4 = 3','Compare half, a quarter and a whole.'];
 if(/mixed number/i.test(s))return ['How many whole groups of the denominator fit in the numerator?','7/3 → 3/3 + 3/3 + 1/3 → 2⅓','Make whole groups from thirds.'];
 if(/\d+\/\d+/.test(s)&&['OS','UN'].includes(q.skill))return ['Check the size of the parts. Equal denominators mean equal-sized pieces.','¼ = ■□□□\n½ = ■■□□ = 2/4','Shade equal parts of a rectangle.'];
 if(/decimal|hundredths|tenths|\d+\.\d+/.test(s)&&['OS','UN'].includes(q.skill))return ['Check the place value of each digit before calculating.','2.35 → 2 ones + 3 tenths + 5 hundredths','Read a decimal one place at a time.'];
 if(/L-shaped/i.test(s)&&q.skill==='MA')return ['Find the area of the full rectangle. Which part is missing?','■■□□\n■■■■\n■■■■\n4 × 3 − 2 = 10 square units','Find areas of rectangles first.'];
 if(/triangle/i.test(s)&&q.skill==='MA')return ['Find the perpendicular height. How much of a matching rectangle does the triangle cover?','◩   Half a rectangle\nBase 4 × height 3 ÷ 2 = 6 square units','Compare a rectangle with two matching triangles.'];
 if(q.skill==='OS'){
  if(/×|multiply|times/i.test(s))return ['Use equal rows. Count how many are in each row.','●●●   ●●●   ·   2 groups of 3 make 6','Practise skip-counting in equal steps.'];
  if(/÷|divide|share equally/i.test(s))return ['Share one at a time into equal groups.','●● | ●● | ●●   ·   6 shared among 3 gives 2 each','Try sharing six counters equally.'];
  if(/−|subtract|take away/i.test(s))return ['Count back or find the gap.','●●●● → ●●●   ·   4 − 1 = 3','Try taking one away from small groups.'];
 }
 return coachLessons[q.skill]||['Look for the information you need.','Read → draw → solve → check','Try a simpler question on this topic.'];
}
function coachResult(q,right){
 const key=q.grade+'-'+q.skill;
 if(!right){coachSeries.delete(key);return ''}
 const series=coachSeries.get(key)||new Set();
 series.add(q.qid||q.question);coachSeries.set(key,series);
 if(series.size<3||coachAwards.has(key))return '';
 coachAwards.add(key);
 return '🏅 '+q.topic+' badge! Three different first-try successes. Challenge yourself to explain another way to solve the next question.';
}
function hundredths(q){
 const m=q.question.match(/^Which decimal means (\d+) hundredths\?/);
 if(!m||+m[1]>=100||Number(q.options[q.answer])!==+m[1]/100)return null;
 return +m[1];
}
function workedSteps(q){
 const h=hundredths(q);
 if(h!==null)return h+' hundredths = '+h+'/100 = '+(h/100).toFixed(2)+'. The first digit after the decimal point shows '+Math.floor(h/10)+' tenths. The next shows '+h%10+' hundredths.';
 const trip=q.question.match(/morning bus timetable shows (\d+):(\d+) to (\d+):(\d+)/);
 if(trip){
  const first=60-Number(trip[2]),last=Number(trip[4]);
  if(+trip[3]===+trip[1]+1&&first+last===Number(q.options[q.answer]))
   return 'Count '+first+' minutes to '+trip[3]+':00, then '+last+' more minutes. '+first+' + '+last+' = '+(first+last)+' minutes.';
 }

 const fallback=q.explanation||'';
 const num=s=>Number(String(s).replaceAll(' ',''));
 const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
 const pattern=patternLesson(q);
 if(pattern)return [pattern.rule,pattern.equation,pattern.why].join(' ');
 const m=q.question.match(/^(\d+)\s*\+\s*(\d+)\s*=\s*\?/);
 if(m){
  const a=+m[1],b=+m[2],ones=a%10+b%10;
  if(ones>=10&&a+b===num(q.options[q.answer])&&a<100&&b<100)
   return 'Add the ones: '+a%10+' + '+b%10+' = '+ones+'. Exchange 10 ones for 1 ten. Add the tens: '+Math.floor(a/10)+' + '+Math.floor(b/10)+' + 1 = '+Math.floor((a+b)/10)+'. The sum is '+(a+b)+'.';
 }
 return fallback;
}
function coachTry(q,index){
 let [hint,example,foundation]=coachHint(q);
 if(window.MQTeaching&&coachHint(q)===coachLessons[q.skill]){
  [hint,example]=window.MQTeaching.strategy(q);
  foundation='Use the same method with your own numbers.';
 }
 const h=hundredths(q);
 if(h!==null){
  hint=Number(q.options[index])===h/10?'Check the place value. Are you counting tenths or hundredths?':'Check both digits after the decimal point. Count the hundredths again.';
  example='7 hundredths = 7/100 = 0.07. One tenth is 0.10.';
 }
 const pattern=patternLesson(q);
 if(pattern){
  hint=pattern.hint;
  example=pattern.example;
  foundation='Check each step against the corrected pattern.';
 }
 if(!coachMisses)firstCoachChoice=q.options[index];
 coachMisses++;
 const step=coachMisses;
 const message=step===1?hint:step===2?'Look at this example, then try again.':'Let’s work through it. '+foundation;
 coachSpeak('incorrect',message);
 $('feedback').textContent='Coach · '+message;
 $('feedback').className='feedback try';
 const host=$('explain');host.textContent='';
 if(step===2){
  const visual=document.createElement('span');
  visual.style.cssText='display:block;background:#e8f7f2;color:#144843;border-radius:14px;padding:14px;white-space:pre-line;font-size:1.2rem';
  visual.textContent='Example\n'+example;host.append(visual);
 }
 if(step<3){
  const show=document.createElement('button');show.type='button';show.className='secondary-button';
  show.textContent='Show me the solution';
  show.onclick=()=>{if(mode==='game'&&items[pos]===q&&!locked){locked=true;$('feedback').textContent='Worked example · Your first answer still counts.';coachSolve(q);}};
  host.append(document.createElement('br'),show);
  $('answers').children[index].classList.add('wrong');
  $('feedback').textContent+=' Only your first answer counts.';
  locked=false;
 }else coachSolve(q);
}
function coachSolve(q){
 locked=true;
 [...$('answers').children].forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.classList.add('correct')});
 if(!showPatternLesson($('explain'),q)){
  const host=$('explain');
  const [hint,example]=coachHint(q);
  host.textContent=window.MQTeaching?.explain(q,workedSteps(q),firstCoachChoice)||workedSteps(q)||hint;
  if(host.textContent===hint&&example){
   const sample=document.createElement('p');
   sample.style.whiteSpace='pre-line';
   sample.textContent='Example\n'+example;
   host.append(sample);
  }
  window.MQBook?.solution(host,q);
 }
 $('next').disabled=false;
}
async function coachControls(owner){
 formalReminder=false;
 if(!owner?.classId||!MQC_API.coachSettings)return;
 const teacher=owner.role==='teacher';
 let input,note;
 if(teacher){
  document.getElementById('mq-coach-settings')?.remove();
  const panel=document.createElement('section');panel.id='mq-coach-settings';panel.className='panel';
  panel.innerHTML='<h3>Avatar Coach · Formal Practice</h3><label><input type="checkbox" disabled> Allow a reminder to check work</label><p>Off keeps the coach quiet during formal rounds. Answers and hints stay hidden until submission. Math Adventure keeps its guided retries.</p><p role="status"></p>';
  $('classCodeDisplay').parentElement.after(panel);
  input=panel.querySelector('input');note=panel.querySelector('[role=status]');
 }
 try{
  const enabled=await MQC_API.coachSettings();
  if(profile!==owner)return;
  if(!teacher){formalReminder=enabled===true;return}
  input.checked=enabled===true;input.disabled=false;
  input.onchange=async()=>{
   input.disabled=true;note.textContent='Saving…';
   try{input.checked=await MQC_API.coachSettings(input.checked);note.textContent='Saved for your class. Changes apply on the next formal round.'}
   catch{input.checked=!input.checked;note.textContent='Unable to confirm the change. Please sign in again.'}
   finally{input.disabled=false}
  };
 }catch{if(note)note.textContent='Class settings unavailable. Sign in again to retry.'}
}

function canPractise(){
 return profile?.role==='student'&&!profile.standalone||(!profile&&mode==='game'&&$('loginView').classList.contains('guest-open'));
}
function answer(selectedIndex) {
  if (!canPractise() || locked || finished) return;
  const question = items[pos];
  if (!question || !Array.isArray(question.options) || selectedIndex < 0 || selectedIndex >= question.options.length) return;
  locked = true;

  if(!coachMisses){
    answersSelected[pos]={id:question.qid,choice:question.original[selectedIndex]};
    if(mode==='test')checkpoint();
    updateProgress(pos+1);
  }
  if(mode==='test'){
    [...$('answers').children].forEach((b,i)=>{b.disabled=true;b.setAttribute('aria-pressed',String(i===selectedIndex));if(i===selectedIndex)b.style.outline='3px solid #087e75'});
    if(formalReminder&&pos===0)coachSpeak('reminder','Take your time. Check your work before choosing your next answer.');
    $('feedback').textContent='Answer recorded. Feedback follows the full round.';
    $('next').disabled=false;return;
  }
  const correct = selectedIndex === question.answer;
  const first=coachMisses===0;
  if(first&&!correct){
    const topic=question.topic;
    reviewTopics.set(topic,(reviewTopics.get(topic)||0)+1);
  }
  if(first)window.MQPath?.mark(question.qid,correct);
  const award=first?coachResult(question,correct):'';
  if(!correct){coachTry(question,selectedIndex);return}
  if(first){correctCount++;score+=10}
  const message=award||(first?'Correct! You earned 10 stars.':'You solved it on a retry! Your first score stays the same.');
  coachSpeak(first?'correct':'retry',message);
  document.querySelectorAll('#answers .answer').forEach((button,index)=>{
    button.disabled=true;
    if(index===question.answer)button.classList.add('correct');
  });
  $('points').textContent=String(score);
  $('feedback').textContent=message;
  $('feedback').className='feedback good';
  if(!coachMisses)$('explain').textContent=workedSteps(question);
  else if(!showPatternLesson($('explain'),question)){
    $('explain').textContent=window.MQTeaching?.explain(question,workedSteps(question),firstCoachChoice)||workedSteps(question);
  }
  $("next").disabled = false;
}

function next() {
  if(!canPractise())return;
  if(finished){if(!saved)saveRound();return;}
  if(!locked)return;
  if(pos < items.length-1){pos+=1;render();showQuestionOnPhone();return;}
  finished=true;coachSpeak('reset');
  $('topic').textContent='Round complete!';
  $('question').textContent='You have completed all '+items.length+' questions in '+roundTitle()+'.';
  $('answers').replaceChildren();
  renderQuestionVisual(null);
  $('feedback').textContent='Checking your answers...';
  $('feedback').className='feedback good';
  $('explain').textContent='Your final score is verified by the online classroom.';
  $('standardCode').textContent='Preparing submission...';
  $('next').disabled=true;$('next').textContent='Round completed';
  updateProgress(items.length);
  if(mode==='game'){
    const review=[...reviewTopics].filter(([,misses])=>misses>=2).sort((a,b)=>b[1]-a[1]);
    if(review.length)$('roundSummary').textContent+=' · Try more practice in '+review[0][0]+' ('+review[0][1]+' first answers to revisit).';
  }
  if(!profile){$('feedback').textContent=correctCount+' of '+items.length+' correct.';$('explain').textContent='Guest round complete.';$('standardCode').textContent='Guest scores stay on this page.';return}
  if(mode==='game'&&items.length<20){$('feedback').textContent=correctCount+' of '+items.length+' correct. Well done!';$('explain').textContent='Quick practice complete.';$('standardCode').textContent='Quick practice is not saved. Choose 20 questions to save your score.';return}
  saveRound();
}

function setMode(nextMode) {
  if(nextMode==='test'&&!profile)return;
  mode = nextMode;
  $("gameMode").classList.toggle("active", mode === "game");
  $("testMode").classList.toggle("active", mode === "test");
  $("scoreUnit").textContent = mode === "game" ? "stars" : "points";
  selectRound();
}

function showView(view) {
  if(!profile||profile.role!==view)return;
  const student = view === "student";
  $("studentView").classList.toggle("hidden", !student);
  $("teacherView").classList.toggle("hidden", student);
  $("roleStudent").classList.toggle("active", student);
  $("roleTeacher").classList.toggle("active", !student);
}

function bindEvents() {
  $('refreshReport').addEventListener('click',async()=>{try{await dashboard();$('assignmentNotice').textContent='Class results updated.';}catch(error){$('assignmentNotice').textContent='Could not refresh: '+error.message;}});
  $('copyClassCode').addEventListener('click',async()=>{if(profile?.role!=='teacher')return;try{await navigator.clipboard.writeText(profile.classCode);$('copyNotice').textContent='Class code copied.'}catch{$('copyNotice').textContent='Select and copy the displayed code manually.'}});
  $('signIn').addEventListener('click',()=>login($('accountRole').value==='teacher'?'teacher':'student'));$('logout').addEventListener('click',logout);$('toolChoice').addEventListener('change',visualTools);$('exportReport').addEventListener('click',exportReport);$('cpeaExportReport').addEventListener('click',exportCpeaReport);visualTools();
  $("substrand").addEventListener("change",event=>{sub=event.target.value;if(!window.mqSection||['game','test'].includes(window.mqSection))selectRound();});
  $("next").addEventListener("click", next);
  $("restart").addEventListener("click", ()=>{selectRound(true);showQuestionOnPhone();});
  $("grade").addEventListener("change", (event) => {
    grade = event.target.value; sub=""; refreshTopics();
    if(window.mqSection && !['game','test'].includes(window.mqSection))return;
    selectRound();
  });
  document.querySelectorAll(".strand").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".strand").forEach((item) => {item.classList.remove("active");item.setAttribute("aria-pressed","false");});
      button.setAttribute("aria-pressed","true");
      button.classList.add("active");
      strand = button.dataset.strand; sub=""; refreshTopics();
      if(window.mqSection==='advanced')return;
      selectRound();
      showQuestionOnPhone();
    });
  });
  $("gameMode").addEventListener("click", () => setMode("game"));
  $("testMode").addEventListener("click", () => setMode("test"));
  $("roleStudent").addEventListener("click", () => showView("student"));
  $("roleTeacher").addEventListener("click", () => showView("teacher"));
  $("previewAssessment").addEventListener("click", () => {
    const title = $("assessTitle").value.trim() || "Untitled practice activity";
    $("assignmentNotice").textContent = "Preview prepared: " + title + " • " + $("assessGrade").value + " • " + $("assessStrand").value + ". Choose Publish to class to share this activity.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  init();
  if(window.MQC_CPEA)window.MQC_CPEA.onSaved=async()=>{if(profile)await dashboard();};
});