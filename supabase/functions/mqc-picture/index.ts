// Public endpoint. The service-only gate checks the lesson, card and secret.
const base=Deno.env.get('SUPABASE_URL')!
const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'apikey,content-type,authorization','Cache-Control':'no-store'}
async function post(path:string,body:unknown){
 const r=await fetch(base+path,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)throw Error()
 return JSON.parse((await r.text())||'null')
}
Deno.serve(async request=>{
 if(request.method==='OPTIONS')return new Response('ok',{headers})
 const fail=()=>Response.json({message:'Check your pictures or ask your teacher for help.'},{headers,status:403})
 try{
  const {code,action,tag,pin}=await request.json()
  if(typeof code!=='string'||!/^[A-Z0-9]{6}$/.test(code))return fail()
  if(action!=='list'&&(action!=='login'||typeof tag!=='string'||tag.length!==36||typeof pin!=='string'||!/^[0-9a-f]{3}$/.test(pin)))return fail()
  const ip=request.headers.get('x-forwarded-for')?.split(',')[0]||'shared'
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip))
  const data=await post('/rest/v1/rpc/mqc_picture_gate',{req:{code,action,tag,pin},source_key:Array.from(new Uint8Array(digest)).join('.')})
  if(action==='list')return Response.json(Array.isArray(data)?data:[],{headers})
  if(!data?.email?.endsWith('@students.example.invalid'))return fail()
  const link=await post('/auth/v1/admin/generate_link',{type:'magiclink',email:data.email})
  if(link.id!==data.id||!link.hashed_token)return fail()
  const result=await post('/auth/v1/verify',{type:'magiclink',token_hash:link.hashed_token})
  if(result.user?.id!==data.id||!result.access_token)return fail()
  return Response.json(result,{headers})
 }catch{return fail()}
})
