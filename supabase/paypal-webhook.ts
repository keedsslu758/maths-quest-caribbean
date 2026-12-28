// PayPal sends signed requests directly. Never accept a capture ID from a browser.
const env=(key:string)=>Deno.env.get(key)||''
const api='https://api-m.paypal.com'
Deno.serve(async(req:Request)=>{
 const reply=(status:number)=>new Response(null,{status})
 if(req.method!=='POST')return reply(405)
 const webhook_id=env('MQC_PAYPAL_WEBHOOK_ID')
 if(!webhook_id||env('MQC_PAYPAL_LIVE')!=='true')return reply(503)
 const header=(key:string)=>req.headers.get('paypal-'+key)
 const signature={transmission_id:header('transmission-id'),transmission_time:header('transmission-time'),cert_url:header('cert-url'),auth_algo:header('auth-algo'),transmission_sig:header('transmission-sig')}
 if(!Object.values(signature).every(Boolean))return reply(401)
 try{
  const event=await req.json()
  if(!/^[A-Za-z0-9-]{5,100}$/.test(event.id))return reply(400)
  const creds=env('MQC_PAYPAL_CLIENT_ID')+':'+env('MQC_PAYPAL_SECRET')
  const auth=await fetch(api+'/v1/oauth2/token',{method:'POST',headers:{Authorization:'Basic '+btoa(creds),'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'})
  if(!auth.ok)return reply(503)
  const headers={Authorization:'Bearer '+(await auth.json()).access_token,'Content-Type':'application/json'}
  const check=await fetch(api+'/v1/notifications/verify-webhook-signature',{method:'POST',headers,body:JSON.stringify({...signature,webhook_id,webhook_event:event})})
  if(!check.ok)return reply(502)
  if((await check.json()).verification_status!=='SUCCESS')return reply(401)
  const source=await fetch(api+'/v1/notifications/webhooks-events/'+event.id,{headers})
  if(!source.ok)return reply(502)
  const {event_type,resource:r}=await source.json()
  let ids:string[]=[]
  if(event_type==='PAYMENT.CAPTURE.REVERSED')ids=[r.id]
  else if(event_type==='PAYMENT.CAPTURE.REFUNDED'){
   const up=r.links?.find((l:{rel:string})=>l.rel==='up')?.href
   ids=[r.supplementary_data?.related_ids?.capture_id||up?.match(/\/captures\/([A-Za-z0-9]+)\/?$/)?.[1]]
  }else if(event_type==='CUSTOMER.DISPUTE.RESOLVED'&&r.dispute_outcome?.outcome_code==='RESOLVED_BUYER_FAVOUR'){
   ids=r.disputed_transactions.map((t:{seller_transaction_id:string})=>t.seller_transaction_id)
  }else return reply(204)
  if(!ids.length||ids.some(id=>!id||!/^[a-zA-Z0-9]{5,40}$/.test(id)))return reply(422)
  const key=env('SUPABASE_SERVICE_ROLE_KEY')
  for(const id of ids){
   const url=env('SUPABASE_URL')+'/rest/v1/mqc_subscriptions?provider=eq.paypal-v2&status=eq.active&provider_subscription_id=eq.'+id
   const update=await fetch(url,{method:'PATCH',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({status:'cancelled',updated_at:new Date().toISOString()})})
   if(!update.ok)return reply(503)
  }
  return reply(204)
 }catch{return reply(503)}
})
