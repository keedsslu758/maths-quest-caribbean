"use strict";
const base="https://szuszyrcnyfpjhgdlhmm.supabase.co",key="sb_publishable_GHZAzllLGsmAvqQLXmJYvg_3uuQojnr";
const $=id=>document.getElementById(id);let token=null,pilot=null,busy=false;
async function request(path,body,auth=true){const headers={apikey:key,"Content-Type":"application/json"};if(auth){if(!token)throw Error("Sign in required");headers.Authorization="Bearer "+token;}const res=await fetch(base+path,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store"});if(!res.ok)throw Error("Request denied or unavailable ("+res.status+").");return res.status===204?null:res.json();}
function clear(){teacherRows.replaceChildren();teacherEmail.value="";teacherStatus.textContent="";token=null;pilot=null;$("dashboard").hidden=true;$("login").hidden=false;$("metrics").replaceChildren();$("audit").textContent="";$("pilot").textContent="";}
async function run(fn){if(busy)return;busy=true;document.querySelectorAll("button").forEach(b=>b.disabled=true);try{await fn();$("status").textContent="";}catch(e){clear();$("status").textContent=e.message;}finally{busy=false;document.querySelectorAll("button").forEach(b=>b.disabled=false);}}
async function load(){const d=await request("/rest/v1/rpc/mqc_console_overview",{});$("metrics").replaceChildren();for(const [k,label] of Object.entries({students:"Students",teachers:"Teachers",classes:"Classes",active_subscriptions:"Active subscriptions",practice_rounds:"Practice rounds",cpea_rounds:"CPEA rounds"})){const div=document.createElement("div"),n=document.createElement("strong");div.className="metric";n.textContent=String(d[k]);div.append(n,document.createTextNode(label));$("metrics").append(div);}pilot=d.pilot_enabled;$("pilot").textContent=pilot===true?"Free pilot enabled":pilot===false?"Free pilot disabled":"Setting unavailable";$("audit").textContent=(d.audit||[]).map(a=>a.created_at+" | "+a.action+" | "+JSON.stringify(a.detail)).join("\n")||"No changes recorded.";$("login").hidden=true;$("dashboard").hidden=false;await refreshTeachers();}
$("signin").addEventListener("submit",e=>{e.preventDefault();run(async()=>{const password=$("password").value;$("password").value="";const s=await request("/auth/v1/token?grant_type=password",{email:$("email").value,password},false);token=s.access_token;await load();});});
$("refresh").onclick=()=>run(load);
$("toggle").onclick=()=>{if(typeof pilot!=="boolean"||!confirm("Confirm "+(pilot?"disabling":"enabling")+" free CPEA pilot access?"))return;run(async()=>{await request("/rest/v1/rpc/mqc_console_set_pilot",{p_enabled:!pilot});await load();});};
$("logout").onclick=()=>run(async()=>{try{await request("/auth/v1/logout",{});}finally{clear();}});

$("retention").onclick=()=>run(async()=>{
 const path="/rest/v1/rpc/mqc_retention", {count,cutoff}=await request(path,{});
 const note=$("retentionResult");
 note.textContent=count+" practice, assessment and CPEA records before "+new Date(cutoff).toLocaleString();
 if(!count)return;
 const phrase="PURGE "+count;
 if(prompt(note.textContent+". Permanently delete across all classes? Type "+phrase)!==phrase)return;
 const result=await request(path,{confirmation:phrase});
 note.textContent=result.count+" records deleted.";await load();
});

// The server checks the administrator and current state for every decision.
function element(parent,tag,text){
 const node=document.createElement(tag);
 if(text!==undefined)node.textContent=text;
 parent.append(node);
 return node;
}
const panel=$('teacher-approvals')||document.createElement('section');
if(!panel.id){
 panel.id='teacher-approvals';
 $('dashboard').prepend(panel);
}else panel.querySelector('[data-loading]')?.remove();
panel.style.overflowWrap='anywhere';
if(!panel.querySelector('h2'))element(panel,'h2','Teacher approval management');
element(panel,'p','Pending requests appear first. Find an older registration by its full email address. Confirm the applicant is a teacher before approving access.');
const search=element(panel,'form');
const teacherEmail=element(element(search,'label','Registered email '),'input');
teacherEmail.type='email';teacherEmail.placeholder='Teacher email';teacherEmail.autocomplete='off';
element(search,'button','Find account').type='submit';
const allTeachers=element(search,'button','Show all teachers');allTeachers.type='button';
const teacherStatus=element(panel,'p');teacherStatus.setAttribute('role','status');
const teacherRows=element(panel,'div');
const teacherAPI=body=>request('/rest/v1/rpc/mqc_teacher_admin',body);
search.onsubmit=e=>{e.preventDefault();run(refreshTeachers)};
allTeachers.onclick=()=>{teacherEmail.value='';run(refreshTeachers)};
async function refreshTeachers(){
 const lookup=teacherEmail.value.trim();
 teacherRows.replaceChildren();
 teacherStatus.textContent='Checking teacher access…';
 try{
  const list=await teacherAPI({lookup});
  teacherStatus.textContent=!list.length?'No eligible accounts found. Check the registered email.':
   list.length+' account(s) · '+list.filter(t=>t.state==='pending').length+' pending';
  for(const t of list){
   const card=element(teacherRows,'article');
   card.style.cssText='border-top:1px solid #c9dfda;padding:16px 0';
   element(card,'strong',t.email);
   element(card,'p',(t.display_name||'Profile not set up')+' · Registered '+new Date(t.registered).toLocaleDateString()+' · '+t.state.toUpperCase());
   if(t.code)element(card,'p','Class '+t.code+' · '+t.pupils+' students');
   if(t.state==='existing')element(card,'p','Existing teacher with classroom access. Approval enables pilot review features.');
   if(t.state==='approved'&&!t.code)element(card,'p','The teacher can now sign in with a display name to create a class.');
   const actions={existing:['Approve','Suspend'],pending:['Approve','Reject'],unassigned:['Approve','Reject'],approved:['Suspend'],suspended:['Restore'],rejected:['Approve']};
   if(!t.eligible)element(card,'p','Account verification required or account unavailable.');
   else for(const action of actions[t.state]||[]){
    const b=element(card,'button',action);
    if(['Suspend','Reject'].includes(action))b.style.background='#95372d';
    b.onclick=()=>{
     const note={Approve:'Allow teacher access and classroom setup.',Suspend:'Block teacher access while preserving class records.',Restore:'Re-enable teacher access and pilot review.',Reject:'Decline this request and retain the registration.'};
     if(!confirm(action+' '+t.email+'? '+note[action]))return;
     run(async()=>{
      try{
       const state=await teacherAPI({lookup:t.email,target:t.id,action_name:action,expected:t.state});
       await refreshTeachers();
       teacherStatus.textContent=t.email+' is now '+state+'. '+teacherStatus.textContent;
      }catch{teacherStatus.textContent='Decision could not be verified. Refresh before retrying.'}
     });
    };
   }
   const log=element(card,'details');element(log,'summary','Approval history');
   if(!t.history?.length)element(log,'p','No decisions recorded in this panel yet.');
   for(const entry of t.history||[])element(log,'p',new Date(entry.at).toLocaleString()+' · '+entry.action);
  }
 }catch{teacherStatus.textContent='Teacher list unavailable. Refresh or sign in again.'}
}
