const assert=require('node:assert/strict')
global.Deno={env:{get:()=>''},serve:f=>global.handle=f}
require('../supabase/functions/mqc-class-student/index.ts')
;(async()=>{
for(const test of ['ok','other class','unapproved','other pupil','personal','short','origin']){
 let writes=0
 global.fetch=async(url,opts)=>{
 const reply=x=>Response.json(x)
 if(url==='/auth/v1/user')return reply({id:'teacher'})
 if(url.includes('mqc_classes'))return reply(test==='other class'?[]:[{id:'own'}])
 if(url.includes('approved'))return reply(test!=='unapproved')
 if(url.includes('students?')){assert(url.endsWith('eq.own'));return reply(test==='other pupil'?[]:[{display_name:'sam',id:'student'}])}
 assert.equal(url,'/auth/v1/admin/users/student')
 if(opts.method==='PUT'){writes++;return reply({})}
 return reply({email:test==='personal'?'personal':'mq.abc123.sam@students.example.invalid'})
 }
 const r=await handle(new Request('https://test',{method:'POST',headers:{origin:test==='origin'?'https://unknown.invalid':'https://maths-quest-caribbean.keedsslu.workers.dev'},body:JSON.stringify({name:'sam',password:test==='short'?'abc':'abcdefgh',action:'reset',code:'ABC123'})}))
 assert.equal(r.ok,test==='ok');assert.equal(writes,Number(r.ok));console.log(test,r.status)
}
})()
