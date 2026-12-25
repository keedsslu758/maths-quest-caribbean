const env=(s:string)=>Deno.env.get(s)||''
const base=env('SUPABASE_URL'),key=env('SUPABASE_SERVICE_ROLE_KEY')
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
 try{
 const auth={apikey:key,authorization:req.headers.get('authorization')||''}
 const me=await fetch(base+'/auth/v1/user',{headers:auth})
 if(!me.ok)return reply('Sign in before checkout.',401)
 const {id}=await me.json(),{plan,order,action}=await req.json()
 const client=env('MQC_PAYPAL_CLIENT_ID'),secret=env('MQC_PAYPAL_SECRET'),merchant=env('MQC_PAYPAL_MERCHANT_ID')
 if(!client||!secret||!merchant||env('MQC_PAYPAL_LIVE')!=='true')return reply('Checkout is not enabled.',503)
 const db=async(path:string,body?:object)=>{
 const r=await fetch(base+'/rest/v1/'+path,{headers:{apikey:key,authorization:'Bearer '+key,'Content-Type':'application/json'},method:body?'POST':'GET',body:body?JSON.stringify(body):undefined})
 if(!r.ok)throw Error()
 return body?null:r.json()
 }
 if(await db('rpc/mqc_cpea_pilot_enabled'))return reply('Pilot access is free.')
 if(!['student','teacher','school'].includes(plan))return reply('Invalid plan.')
 const role=plan==='student'?'mqc_individual_students':'mqc_teachers'
 if(!(await db(role+'?select=id&id=eq.'+id)).length)return reply('Select a plan for your account.',403)
 const [price]=await db('mqc_usd_checkout?enabled=eq.true&currency=eq.USD&code=eq.'+plan)
 if(!price)return reply('Plan unavailable.')
 if(action==='config')return Response.json({client},{headers})
 const active=async()=> (await db('mqc_subscriptions?select=id&account_id=eq.'+id+'&status=eq.active&ends_at=gt.'+encodeURIComponent(new Date().toISOString())+'&limit=1')).length>0
 if(action==='create'&&await active())return reply('You already have an active subscription.',409)
 const root='https://api-m.paypal.com'
 const token=await fetch(root+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+btoa(client+':'+secret),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'})
 if(!token.ok)throw Error()
 const authorization='Bearer '+(await token.json()).access_token
 async function paypal(path:string,body?:object){
 const r=await fetch(root+'/v2/checkout/orders'+path,{method:body?'POST':'GET',headers:{authorization,'Content-Type':'application/json','PayPal-Request-Id':path?'mqc-'+order:crypto.randomUUID()},body:body?JSON.stringify(body):undefined})
 if(!r.ok)throw Error()
 return r.json()
 }
 const amount={currency_code:'USD',value:(price.price_minor/100).toFixed(2)}
 const custom_id='mqc:'+id+':'+plan+':'+price.term_months
 if(action==='create'){
 const created=await paypal('',{intent:'CAPTURE',purchase_units:[{custom_id,amount,payee:{merchant_id:merchant},description:'Math Quest Caribbean '+plan+' '+price.term_months+' months'}],application_context:{shipping_preference:'NO_SHIPPING'}})
 return Response.json({id:created.id},{headers})
 }
 if(action!=='capture'||typeof order!=='string'||!/^[A-Z0-9]{10,32}$/.test(order))return reply('Invalid order.')
 const read=async()=>{
 const data=await paypal('/'+order),u=data.purchase_units[0]
 if(data.purchase_units.length!==1||u.custom_id!==custom_id||u.payee.merchant_id!==merchant||u.amount.currency_code!=='USD'||u.amount.value!==amount.value)throw Error()
 return data
 }
 let data=await read()
 if(data.status==='APPROVED'){if(await active())return reply('You already have an active subscription.',409);await paypal('/'+order+'/capture',{});data=await read()}
 const caps=data.purchase_units[0].payments?.captures,c=caps?.[0]
 if(data.status!=='COMPLETED'||caps?.length!==1||!c?.id||c.status!=='COMPLETED'||c.amount.currency_code!=='USD'||c.amount.value!==amount.value)return reply('Payment has not completed.')
 await db('rpc/mqc_activate_capture',{p_account:id,p_plan:plan,p_capture:c.id,p_cents:price.price_minor})
 return reply('Subscription activated.',200)
 }catch{return reply('Unable to verify checkout. Keep your order reference and retry verification before paying again.',502)}
})
