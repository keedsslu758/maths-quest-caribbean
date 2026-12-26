"use strict";
/* Curriculum mapping status for teachers. Pupils see topic names, not codes.
   A code stays "Pending review" until a reviewer's decision is recorded below, e.g.
   "MT.3.NS.NP.1":{status:"verified",by:"Name, role",date:"2027-01-15"}
   Verified and Extension are ignored without both "by" and "date". */
window.MQCurriculum=(()=>{
 const STATUSES={
  verified:{label:"🟢 Verified",meaning:"Curriculum mapping confirmed"},
  pending:{label:"🟡 Pending review",meaning:"Awaiting academic verification"},
  failed:{label:"🔴 Failed",meaning:"Requires correction"},
  extension:{label:"🔵 Extension",meaning:"Enrichment beyond grade expectations"}
 };
 const records={};
 function status(code){
  const r=records[code];
  if(r&&Object.hasOwn(STATUSES,r.status)&&(r.status==="failed"||(r.by&&r.date)))return r.status;
  return "pending";
 }
 const label=code=>STATUSES[status(code)].label;
 const tag=code=>code+" · "+label(code);
 const legend=()=>Object.values(STATUSES).map(s=>s.label+": "+s.meaning).join(" · ");
 return {STATUSES,records,status,label,tag,legend};
})();
if(typeof document!=="undefined")document.addEventListener?.("DOMContentLoaded",()=>{const el=document.getElementById("curriculumLegend");if(el)el.textContent=window.MQCurriculum.legend();});
