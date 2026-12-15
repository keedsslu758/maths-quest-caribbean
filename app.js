"use strict";

const $ = (id) => document.getElementById(id);
const strandNames = {
  number: "Number Sense",
  measurement: "Understanding Measurement",
  geometry: "Geometric Thinking",
  data: "Data Handling"
};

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
const storageKey='mqc-progress-v4';
let profile=null;
const classKey='mqc-classes-v1';
function classes(){try{return JSON.parse(localStorage.getItem(classKey)||'[]')}catch{return []}}
function newCode(existing){const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let code;do{code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>letters[v%32]).join('')}while(existing.some(c=>c.code===code)||!/[A-Z]/.test(code)||!/[0-9]/.test(code));return code}
function login(role){const name=$('loginName').value.trim(), entered=$('loginCode').value.trim().toUpperCase(), notice=$('loginNotice');notice.textContent='';if(!name){notice.textContent='Enter a fictional test profile name.';return;}const list=classes();let cls;if(role==='teacher'){cls=list.find(c=>c.teacher.toLowerCase()===name.toLowerCase());if(cls&&entered!==cls.code){notice.textContent='Enter your existing class code to reopen this class.';return;}if(!cls){if(entered){notice.textContent='Leave the code blank when creating a new teacher class.';return;}cls={teacher:name,code:newCode(list)};try{localStorage.setItem(classKey,JSON.stringify([...list,cls]))}catch{notice.textContent='Class could not be saved. Enable browser storage.';return;}}}else{cls=list.find(c=>c.code===entered);if(!cls){notice.textContent='Enter a valid class code provided by your teacher.';return;}}profile={name,role,classCode:cls.code};$('loginView').classList.add('hidden');$('workspace').classList.remove('hidden');$('signedIn').textContent=name+' · '+role+' · Class '+cls.code;$('classCodeDisplay').textContent=cls.code;showView(role);dashboard();if(role==='student')selectRound();}
function logout(){profile=null;locked=true;$('workspace').classList.add('hidden');$('loginView').classList.remove('hidden');$('studentView').classList.add('hidden');$('teacherView').classList.add('hidden');$('loginName').value='';$('loginCode').value='';$('loginNotice').textContent='';}
function visualTools(){const v=$('visualTool');v.replaceChildren();const type=$('toolChoice').value;const range=document.createElement('input');range.type='range';range.min=1;range.max=type==='clock'?12:type==='fraction'?8:10;range.value=3;range.setAttribute('aria-label','Change model');const display=document.createElement('div');display.className='visual-display';function draw(){const n=Number(range.value);display.replaceChildren();const label=document.createElement('p');label.textContent=type==='clock'?n+':00':type==='fraction'?n+'/8':type==='money'?'EC dollars: '+n:n+' counters';display.append(label);if(type==='clock'){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 160 160');svg.setAttribute('width','160');svg.innerHTML='<circle cx="80" cy="80" r="73" fill="white" stroke="#08776c" stroke-width="4"/>';for(let i=1;i<=12;i++){const t=document.createElementNS(svg.namespaceURI,'text');t.setAttribute('x',80+58*Math.sin(i*Math.PI/6));t.setAttribute('y',85-58*Math.cos(i*Math.PI/6));t.setAttribute('text-anchor','middle');t.textContent=i;svg.append(t)}for(const [len,angle,width] of [[38,n*Math.PI/6,5],[53,0,3]]){const l=document.createElementNS(svg.namespaceURI,'line');for(const [k,val] of Object.entries({x1:80,y1:80,x2:80+len*Math.sin(angle),y2:80-len*Math.cos(angle),stroke:'#123e46','stroke-width':width}))l.setAttribute(k,val);svg.append(l)}display.append(svg)}else for(let i=0;i<(type==='fraction'?8:n);i++){const cell=document.createElement('span');cell.className='model-cell '+(type==='fraction'&&i>=n?'unfilled':'');cell.textContent=type==='money'?'$1':type==='fraction'?'':'●';display.append(cell)}}range.addEventListener('input',draw);v.append(range,display);draw();}
function history(){try{return JSON.parse(localStorage.getItem(storageKey)||'[]')}catch{return []}}
function saveRound(){const h=history();if(!profile||profile.role!=='student')return false;h.push({classCode:profile.classCode,student:profile.name,date:new Date().toISOString(),grade,strand:strandNames[strand],topic:roundTitle(),mode,correct:correctCount,total:items.length});try{localStorage.setItem(storageKey,JSON.stringify(h));return true}catch{return false}}
function dashboard(){const h=history().filter(x=>profile && x.classCode===profile.classCode && (profile.role==='teacher'||x.student===profile.name));const total=h.reduce((a,b)=>a+b.total,0), correct=h.reduce((a,b)=>a+b.correct,0);$('journey').textContent=`🏝️ ${h.length} missions completed · ${correct} correct answers · ${h.filter(x=>x.correct===x.total).length} perfect-round badges`;const out=$('report');out.replaceChildren();const tbody=$('assessmentRows');tbody.replaceChildren();if(profile?.role==='teacher'){for(const x of h.slice().reverse()){const tr=document.createElement('tr');for(const val of [x.student,x.grade,x.topic,x.mode==='test'?'Formal':'Game',x.correct+'/'+x.total,Math.round(100*x.correct/x.total)+'%',new Date(x.date).toLocaleDateString()]){const td=document.createElement('td');td.textContent=val;tr.append(td)}tbody.append(tr)}$('studentCounts').textContent=[...new Set(h.map(x=>x.student))].map(name=>name+': '+h.filter(x=>x.student===name).length+' completed').join(' • ')||'No student results yet.';}for(const name of Object.values(strandNames)){const rows=h.filter(x=>x.strand===name), n=rows.reduce((a,b)=>a+b.total,0), c=rows.reduce((a,b)=>a+b.correct,0);const p=document.createElement('p');p.textContent=name+': '+(n?`${c}/${n} correct (${Math.round(c/n*100)}%)`:'No completed rounds');out.append(p)}$('reportSummary').textContent=total?`${correct} of ${total} answers correct (${Math.round(correct/total*100)}%).`:'No completed rounds yet.';}
function exportReport(){if(profile?.role!=='teacher')return;const rows=[['Class code','Student','Date','Grade','Strand','Topic','Mode','Correct','Total'],...history().filter(x=>x.classCode===profile.classCode).map(x=>[x.classCode,x.student,x.date,x.strand,x.topic,x.mode,x.correct,x.total])];const csv=rows.map(row=>row.map(v=>'"'+String(v).replace(/^[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='maths-quest-'+profile.classCode+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}

async function init() {
  try {
    const response = await fetch("data/question-bank.json");
    if (!response.ok) throw new Error("Question bank request failed (" + response.status + ")");
    const data = await response.json();
    if (!data || !Array.isArray(data.questions)) throw new Error("The question bank has an invalid format.");
    bank = data.questions;
    const extra = await fetch('data/substrand-bank.json');
    if (!extra.ok) throw new Error('Sub-strand bank unavailable');
    const additional = await extra.json(); focused=additional.questions; groups=additional.groups; refreshTopics();
    selectRound();
  } catch (error) {
    $("question").textContent = "We could not load the question bank. Please check your connection and refresh the page.";
    $("feedback").textContent = "Loading error: " + error.message;
    $("next").disabled = true;
    console.error(error);
  }
}

function gradeCode(value) {
  return value === "Kindergarten" ? "K" : value.replace("Grade ", "");
}

function selectRound() {
  if (!bank.length) return;
  const code = gradeCode(grade);
  items = (sub ? focused : bank).filter((question) => question.grade === code && question.strand === strand && (!sub || question.substrand === sub));
  pos = 0;
  score = 0;
  correctCount=0;
  finished = false;
  $("scoreUnit").textContent = mode === "game" ? "stars" : "points";
  if (!items.length) {
    $("topic").textContent = "No questions available";
    $("question").textContent = "There are no questions for this grade and strand yet.";
    $("answers").replaceChildren();
    $("feedback").textContent = "Please choose another grade or strand.";
    $("explain").textContent = "";
    $("standardCode").textContent = "";
    $("next").disabled = true;
    updateProgress(0);
    return;
  }
  render();
}

function updateProgress(value) {
  $("meterFill").style.width = value + "%";
  $("progressBar").setAttribute("aria-valuenow", String(Math.min(10, Math.max(0, Math.round(value / 10)))));
}

function render() {
  const question = items[pos];
  if (!question) return;
  locked = false;
  finished = false;
  $("strandTitle").textContent = roundTitle();
  $("modeKicker").textContent = mode === "game" ? "GAME PRACTICE" : "FORMAL PRACTICE";
  $("qMeta").textContent = grade + " • Question " + (pos + 1) + " of " + items.length + " • " + question.bloomLevel;
  $("points").textContent = String(score);
  updateProgress((pos / items.length) * 100);
  $("topic").textContent = question.topic;
  $("question").textContent = question.question;
  $("answers").replaceChildren();
  $("feedback").textContent = "";
  $("feedback").className = "feedback";
  $("explain").textContent = "";
  $("standardCode").textContent = question.standard + " · " + question.standardText;
  $("next").disabled = true;
  $("next").textContent = pos === items.length - 1 ? "Finish round →" : "Next question →";

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "answer";
    button.textContent = String.fromCharCode(65 + index) + ". " + option;
    button.addEventListener("click", () => answer(index));
    $("answers").appendChild(button);
  });
}

function answer(selectedIndex) {
  if (!profile || profile.role!=='student' || locked || finished) return;
  const question = items[pos];
  if (!question || !Array.isArray(question.options) || selectedIndex < 0 || selectedIndex >= question.options.length) return;
  locked = true;
  const correct = selectedIndex === question.answer;
  document.querySelectorAll(".answer").forEach((button, index) => {
    button.disabled = true;
    if (index === question.answer) button.classList.add("correct");
    if (index === selectedIndex && !correct) button.classList.add("wrong");
  });
  if(correct)correctCount++;
  if (correct) score += mode === "game" ? 10 : 1;
  $("points").textContent = String(score);
  $("feedback").textContent = correct
    ? (mode === "game" ? "Correct! You earned 10 stars." : "Correct. Well done!")
    : "Not quite. Review the explanation and try the next one.";
  $("feedback").classList.add(correct ? "good" : "try");
  $("explain").textContent = question.explanation || "";
  $("next").disabled = false;
  updateProgress(((pos + 1) / items.length) * 100);
}

function next() {
  if (!locked || finished) return;
  if (pos < items.length - 1) {
    pos += 1;
    render();
    return;
  }
  finished = true;
  $("topic").textContent = "Round complete!";
  $("question").textContent = "You have completed all " + items.length + " questions in " + roundTitle() + ".";
  $("answers").replaceChildren();
  $("feedback").textContent = "Your score: " + score + (mode === "game" ? " stars." : " correct point(s).");
  $("feedback").className = "feedback good";
  $("explain").textContent = "Great effort. Restart the round or choose another strand to keep practising.";
  $("standardCode").textContent = saveRound()?"Assessment saved on this browser.":"Assessment could not be saved.";dashboard();
  $("next").disabled = true;
  $("next").textContent = "Round completed";
  updateProgress(100);
}

function setMode(nextMode) {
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
  $('copyClassCode').addEventListener('click',async()=>{if(profile?.role!=='teacher')return;try{await navigator.clipboard.writeText(profile.classCode);$('copyNotice').textContent='Class code copied.'}catch{$('copyNotice').textContent='Select and copy the displayed code manually.'}});
  $('loginStudent').addEventListener('click',()=>login('student'));$('loginTeacher').addEventListener('click',()=>login('teacher'));$('logout').addEventListener('click',logout);$('toolChoice').addEventListener('change',visualTools);$('exportReport').addEventListener('click',exportReport);visualTools();
  $("substrand").addEventListener("change",event=>{sub=event.target.value;selectRound();});
  $("next").addEventListener("click", next);
  $("restart").addEventListener("click", selectRound);
  $("grade").addEventListener("change", (event) => {
    grade = event.target.value; sub=""; refreshTopics();
    selectRound();
  });
  document.querySelectorAll(".strand").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".strand").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      strand = button.dataset.strand; sub=""; refreshTopics();
      selectRound();
    });
  });
  $("gameMode").addEventListener("click", () => setMode("game"));
  $("testMode").addEventListener("click", () => setMode("test"));
  $("roleStudent").addEventListener("click", () => showView("student"));
  $("roleTeacher").addEventListener("click", () => showView("teacher"));
  $("previewAssessment").addEventListener("click", () => {
    const title = $("assessTitle").value.trim() || "Untitled practice activity";
    $("assignmentNotice").textContent = "Preview prepared: " + title + " • " + $("assessGrade").value + " • " + $("assessStrand").value + ". Publishing requires teacher accounts and a connected backend.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  init();
});
