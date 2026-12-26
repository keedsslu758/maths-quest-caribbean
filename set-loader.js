// Cache only public, versioned learning resources. Never cache accounts, results or CPEA access.
(function(root){
 const memory=new Map(),pending=new Map();
 async function read(url,valid,refresh=false){
  if(!refresh&&memory.has(url))return memory.get(url);
  if(pending.has(url))return pending.get(url);
  const task=(async()=>{
   let cache;
   try{cache=await root.caches?.open('mq-public-sets-v1')}catch{}
   if(!refresh&&cache){
    try{
     const cached=await cache.match(url);
     if(cached){
      const data=await cached.json();
      if(valid(data)){memory.set(url,data);return data}
      await cache.delete(url);
     }
    }catch{}
   }
   const controller=new AbortController();
   const timer=setTimeout(()=>controller.abort(),18000);
   try{
    const response=await root.fetch(url,{cache:'no-cache',signal:controller.signal});
    if(!response.ok)throw Error('Download failed');
    const data=await response.json();
    if(!valid(data))throw Error('Question set incomplete');
    memory.set(url,data);
    try{await cache?.put(url,new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json'}}))}catch{}
    return data;
   }finally{clearTimeout(timer)}
  })();
  pending.set(url,task);
  try{return await task}finally{pending.delete(url)}
 }
 function restore(raw,rows){
  if(!raw)return null;
  try{
   const {order,answers}=JSON.parse(raw),byId=new Map(rows.map(q=>[q.qid,q]));
   if(!Array.isArray(order)||order.length!==rows.length||new Set(order.map(o=>o.id)).size!==rows.length||
     !Array.isArray(answers)||!answers.length||answers.length>rows.length)return null;
   const items=order.map(({id,original})=>{
    const q=byId.get(id);
    if(!q||!Array.isArray(original)||original.length!==q.options.length||
       [...original].sort().some((v,i)=>v!==i))throw Error('Invalid order');
    return {...q,original,options:original.map(i=>q.options[q.original.indexOf(i)])};
   });
   if(!answers.every((a,i)=>a.id===items[i].qid&&items[i].original.includes(a.choice)))return null;
   return {items,answers:answers.map(({id,choice})=>({id,choice}))};
  }catch{return null}
 }
 root.MQSets={read,restore};
})(typeof window==='undefined'?module.exports:window);
