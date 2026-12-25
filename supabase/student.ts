// A signed-in teacher creates a confirmed alias for a pupil in their own class.
const base=Deno.env.get('SUPABASE_URL')!, secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
// Extra site addresses come from the MQC_SITE_ORIGINS secret (comma-separated, no trailing slash).
const origins=['https://keedsslu758.github.io','https://maths-quest-caribbean.keedsslu.workers.dev',...(Deno.env.get('MQC_SITE_ORIGINS')||'').split(',').map(s=>s.trim()).filter(Boolean)]
const cors={'Access-Control-Allow-Methods':'POST, OPTIONS','Vary':'Origin','Access-Control-Allow-Headers':'authorization, apikey, content-type'}
Deno.serve(async req=>{
 const from=req.headers.get('origin')
 const headers={...cors,'Access-Control-Allow-Origin':from&&origins.includes(from)?from:origins[0]}
 const reply=(message:string,status=400)=>Response.json({message},{status,headers})
 if(from!==null&&!origins.includes(from))return reply('Origin unavailable.',403)
 if(req.method==='OPTIONS')return new Response('ok',{headers})
 if(req.method!=='POST')return reply('POST required',405)
 const token=req.headers.get('authorization')||''
 const api=(path:string,authorization:string,body?:object)=>fetch(base+path,{headers:{authorization,apikey:secret,'Content-Type':'application/json'},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined})
 const me=await api('/auth/v1/user',token)
 if(!me.ok)return reply('Please sign in again.',401)
 const {id}=await me.json()
 const {name,password,code}=await req.json()
 if(!/^[A-Z0-9]{6}$/.test(code)||typeof name!=='string'||!/^[a-z0-9_-]{3,24}$/i.test(name)||typeof password!=='string'||password.length<8||password.length>64)return reply('Check nickname and password.')
 const classes=await api('/rest/v1/mqc_classes?select=id&teacher_id=eq.'+id+'&code=eq.'+code,token)
 if(!classes.ok||!(await classes.json()).length)return reply('Your own class is required.',403)
 const approved=await api('/rest/v1/rpc/mqc_teacher_approved',token,{})
 if(!approved.ok||await approved.json()!==true)return reply('Teacher approval required before enrolment.',403)
 const admin='Bearer '+secret
 const email='mq.'+code.toLowerCase()+'.'+name.toLowerCase()+'@students.example.invalid'
 const created=await api('/auth/v1/admin/users',admin,{email,password,email_confirm:true})
 if(!created.ok)return reply('Check password requirements or try another nickname.')
 const uid=(await created.json()).id
 const login=await api('/auth/v1/token?grant_type=password',admin,{email,password})
 if(login.ok){
 const session=await login.json()
 const join=await api('/rest/v1/rpc/mqc_join_student','Bearer '+session.access_token,{p_name:name,p_code:code})
 if(join.ok)return reply('Student enrolled. Share the password privately.',200)
 }
 if(uid)await fetch(base+'/auth/v1/admin/users/'+uid,{method:'DELETE',headers:{apikey:secret,authorization:admin}})
 return reply('Could not enrol. Check the class limit and try again.')
})
