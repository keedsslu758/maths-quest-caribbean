// Public references never replace scoring IDs. Keep block order fixed, including
// sub-strands that aren't taught at every grade. Each block contains 20 items.
window.MQRef=(()=>{
 const codes={number:'NS',measurement:'UM',geometry:'GT',data:'DH',
  'Number Sense':'NS','Understanding Measurement':'UM','Geometric Thinking':'GT','Data Handling':'DH'};
 const blocks={number:['','UN','OS','PR','NP'],measurement:['','LM','MA','MC','MM','UT','MW'],
  geometry:['','PL','UA','PS','SS','DS'],data:['','DC','DR','DI']};
 const tools=['money','fractions','geoboard','clock','vocabulary','chart','frames','line','pieces','rack','products','shapes','whiteboard'];
 const ref=(grade,code,n)=>grade+'-'+code+'-'+String(n).padStart(3,'0');
 function bank(q,index,formal){
  const block=blocks[q.strand]?.indexOf(q.substrand||'');
  if(!(block>=0)||index>=20)return '';
  return ref(q.grade,codes[q.strand],(formal?200:0)+block*20+index+1);
 }
 function generated(grade,code,text){
  // Deterministic short label for prompts without a stored bank ID.
  let value=2166136261;
  for(const ch of text)value=Math.imul(value^ch.codePointAt(0),16777619);
  return ref(grade,code,(value>>>0).toString(36).toUpperCase());
 }
 function show(parent,id){
  if(!id)return;
  const tag=document.createElement('small');
  tag.className='mq-reference';tag.title='Question reference';tag.textContent=id;
  parent.append(tag);
 }
 return {bank,generated,show,
  advanced:q=>ref(q.grade,codes[q.strand],400+Number(q.id.split('-').pop())),
  review:q=>ref(q.grade,codes[q.strand],500+Number(q.id.slice(1))),
  lab:(grade,tool,index)=>ref(grade,'DL',tools.indexOf(tool)*20+index+1),
  teacher:(grade,q)=>ref(grade,'TW',String(q.standard).replace(/\s+/g,'-')+'-'+String(q.num).padStart(3,'0'))
 };
})();
