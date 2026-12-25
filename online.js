"use strict";
// Supabase publishable API key: safe for client use. Never put secret/service-role keys here.
const MQC_API = (() => {
  const base = "https://szuszyrcnyfpjhgdlhmm.supabase.co";
  const key = "sb_publishable_GHZAzllLGsmAvqQLXmJYvg_3uuQojnr";
  const sessionKey = "mqc-v5-auth-session";
  let session = null;
  try { session = JSON.parse(localStorage.getItem(sessionKey) || "null"); } catch { session = null; }
  function remember(next) {
    session = next && next.access_token ? next : null;
    try {
      if (session) localStorage.setItem(sessionKey, JSON.stringify(session));
      else localStorage.removeItem(sessionKey);
    } catch {}
  }
  function errorMessage(body, status) {
    return body?.msg || body?.message || body?.error_description || body?.error || "Request failed (" + status + ")";
  }
  async function request(path, { method = "GET", body, auth = false, retry = true } = {}) {
    const headers = { apikey: key, "Content-Type": "application/json" };
    if (auth) {
      if (!session?.access_token) throw Error("Please sign in.");
      headers.Authorization = "Bearer " + session.access_token;
    }
    const res = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    let data = null;
    try { data = await res.json(); } catch {}
    if (res.status === 401 && auth && retry && session?.refresh_token) {
      await refresh();
      return request(path, { method, body, auth, retry: false });
    }
    if (!res.ok) throw Error(errorMessage(data, res.status));
    return data;
  }
  async function refresh() {
    if (!session?.refresh_token) throw Error("Session expired. Sign in again.");
    const next = await request("/auth/v1/token?grant_type=refresh_token", {
      method: "POST", body: { refresh_token: session.refresh_token }
    });
    remember(next);
    return next;
  }
  async function register(email, password) {
    const next = await request("/auth/v1/signup", { method: "POST", body: { email, password } });
    if (next?.access_token) remember(next);
    return !!next?.access_token;
  }
  async function signIn(email, password) {
    const next = await request("/auth/v1/token?grant_type=password", {
      method: "POST", body: { email, password }
    });
    remember(next);
  }
  async function user() { return request("/auth/v1/user", { auth: true }); }
  async function signOut() {
    try { await request("/auth/v1/logout", { method: "POST", auth: true }); }
    finally { remember(null); }
  }
  async function get(path) { return request("/rest/v1/" + path, { auth: true }); }
  async function rpc(name, data) {
    return request("/rest/v1/rpc/" + name, { method: "POST", body: data, auth: true });
  }
  async function profile() {
    const me = await user();
    if(await rpc("mqc_teacher_paused",{}))throw Error("Teacher access is suspended. Contact the administrator.");
    const teachers = await get("mqc_teachers?select=id,display_name&id=eq." + encodeURIComponent(me.id));
    if (teachers.length) {
      const classes = await get("mqc_classes?select=id,code&teacher_id=eq." + encodeURIComponent(me.id));
      const canOpenConsole = (await rpc("mqc_can_open_console", {}).catch(() => false)) === true;
      return { canOpenConsole, role: "teacher", id: me.id, name: teachers[0].display_name, classId: classes[0]?.id, classCode: classes[0]?.code };
    }
    const students = await get("mqc_students?select=id,display_name,class_id&id=eq." + encodeURIComponent(me.id));
    if (students.length) return { role: "student", id: me.id, name: students[0].display_name, classId: students[0].class_id };
    const individual = await get("mqc_individual_students?select=id,display_name&id=eq." + encodeURIComponent(me.id));
    if(individual.length)return {role:"student",id:me.id,name:individual[0].display_name,classId:null,standalone:true};
    return { role: "new", id: me.id, name: "" };
  }
  async function verifyStudentCode(code) { return rpc('mqc_verify_student_class', { p_code: code }); }
  async function enroll(role, name, code) {
    if (role === "teacher") {
      const state=await rpc("mqc_request_teacher",{});
      if(state!=="approved")throw Error(state==="pending"?"Your request is awaiting administrator approval. After approval, sign in again with your display name.":"Teacher access is "+state+". Contact the administrator.");
      await rpc("mqc_setup_teacher", { p_name: name });
    }
    else if(code)await rpc("mqc_join_student", { p_name: name, p_code: code.toUpperCase().trim() });
    else await rpc("mqc_register_individual_student", { p_name: name });
    return profile();
  }
  async function report(role, id) {
    if (role === "teacher") {
      const students = await get("mqc_students?select=id,display_name&class_id=eq." + encodeURIComponent(id));
      const results = await get("mqc_results?select=id,student_id,grade,strand,substrand,topic,mode,correct,total,bloom_scores,completed_at&order=completed_at.desc&limit=1000");
      const cpeaResults = await get("mqc_cpea_results?select=id,student_id,class_id,strand,correct,total,completed_at,practice_mode,revision_topics&order=completed_at.desc&limit=1000");
      return { students, results: results.filter(x => students.some(s => s.id === x.student_id)), cpeaResults: cpeaResults.filter(x => students.some(s => s.id === x.student_id)) };
    }
    const results = await get("mqc_results?select=id,student_id,grade,strand,substrand,topic,mode,correct,total,bloom_scores,completed_at&order=completed_at.desc&limit=1000");
    const cpeaResults = await get("mqc_cpea_results?select=id,student_id,class_id,strand,correct,total,completed_at,practice_mode,revision_topics&order=completed_at.desc&limit=1000");
    return { students: [], results, cpeaResults };
  }
  async function submit(grade, strand, sub, mode, answers) {
    if(mode==='test')return rpc('mqc_submit_formal',{p_grade:grade,p_strand:strand,p_substrand:sub||'',p_answers:answers});
    return rpc("mqc_submit_round" , { p_grade: grade, p_strand: strand,
      p_substrand: sub || "", p_mode: mode, p_answers: answers });
  }
  // Anonymous users can load pilot questions, while signed-in users retain
  // authenticated requests and can save their scores to classroom reports.
  async function cpeaPilotEnabled(){
    return request("/rest/v1/rpc/mqc_cpea_pilot_enabled",{method:"POST",body:{},auth:!!session?.access_token});
  }
  async function cpeaEntitled(){
    return request("/rest/v1/rpc/mqc_cpea_entitled",{
      method:"POST",body:{},auth:!!session?.access_token
    });
  }
  async function cpeaQuestions(auth=!!session?.access_token){
    return request("/rest/v1/rpc/mqc_cpea_questions",{
      method:"POST",body:{},auth
    });
  }
  async function cpeaSubmit(strand,answers){return rpc("mqc_cpea_submit",{p_strand:strand,p_answers:answers});}
  return {
    diagnostic:req=>rpc('mqc_diagnostic',{req}),
    coachSettings:(enabled=null)=>rpc('mqc_coach_settings',{enabled}),
    bloom:req=>rpc('mqc_bloom',{req}),
    bloomReview:req=>rpc('mqc_bloom_review',{req}),
    classwork:task=>rpc('mqc_classwork',{task:task||null}),
    school:(change='',member=null)=>rpc('mqc_school_panel',{change,member}),
    clearActivity:confirmation=>rpc('mqc_clear_activity',{confirmation}),
    recover:email=>request('/auth/v1/recover?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST',body:{email}}),
    reset:async(token,password)=>{
      const r=await fetch(base+'/auth/v1/user',{method:'PUT',headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({password})});
      if(!r.ok)throw Error('Could not change password. Request a new link or choose a stronger password.');
    },
    checkout: body=>request("/functions/v1/mqc-paypal",{auth:true,method:"POST",body}),
    createPupil: body=>request('/functions/v1/mqc-class-student',{auth:true,method:'POST',body}),
    activity: body=>request('/rest/v1/mqc_activity',{auth:true,method:'POST',body}),
    history: ()=>get('mqc_activity?select=*&order=completed_at.desc&limit=1000'),
    membershipSnapshot:auth=>request("/rest/v1/rpc/mqc_membership_snapshot",{method:"POST",body:{},auth}),
    cpeaPilotEnabled,cpeaEntitled,cpeaQuestions,cpeaSubmit, register, signIn, signOut, user, profile, enroll, report, submit,
    verifyStudentCode, accountId: () => session?.user?.id, hasSession: () => !!session?.access_token };
})();
