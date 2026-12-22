"use strict";
const base="https://szuszyrcnyfpjhgdlhmm.supabase.co",key="sb_publishable_GHZAzllLGsmAvqQLXmJYvg_3uuQojnr";
const $=id=>document.getElementById(id);let token=null,pilot=null,busy=false;
async function request(path,body,auth=true){const headers={apikey:key,"Content-Type":"application/json"};if(auth){if(!token)throw Error("Sign in required");headers.Authorization="Bearer "+token;}const res=await fetch(base+path,{method:"POST",headers,body:JSON.stringify(body),cache:"no-store"});if(!res.ok)throw Error("Request denied or unavailable ("+res.status+").");return res.status===204?null:res.json();}
function clear(){token=null;pilot=null;$("dashboard").hidden=true;$("login").hidden=false;$("metrics").replaceChildren();$("audit").textContent="";$("pilot").textContent="";}
async function run(fn){if(busy)return;busy=true;document.querySelectorAll("button").forEach(b=>b.disabled=true);try{await fn();$("status").textContent="";}catch(e){clear();$("status").textContent=e.message;}finally{busy=false;document.querySelectorAll("button").forEach(b=>b.disabled=false);}}
async function load(){const d=await request("/rest/v1/rpc/mqc_console_overview",{});$("metrics").replaceChildren();for(const [k,label] of Object.entries({students:"Students",teachers:"Teachers",classes:"Classes",active_subscriptions:"Active subscriptions",practice_rounds:"Practice rounds",cpea_rounds:"CPEA rounds"})){const div=document.createElement("div"),n=document.createElement("strong");div.className="metric";n.textContent=String(d[k]);div.append(n,document.createTextNode(label));$("metrics").append(div);}pilot=d.pilot_enabled;$("pilot").textContent=pilot===true?"Free pilot enabled":pilot===false?"Free pilot disabled":"Setting unavailable";$("audit").textContent=(d.audit||[]).map(a=>a.created_at+" | "+a.action+" | "+JSON.stringify(a.detail)).join("\n")||"No changes recorded.";$("login").hidden=true;$("dashboard").hidden=false;}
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
