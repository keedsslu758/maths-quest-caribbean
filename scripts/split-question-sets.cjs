// Run after changing the source banks. Keep question order for server-side scoring.
const fs=require('node:fs'),assert=require('node:assert/strict');
const sets=new Map(),levels=new Map();
const verify=process.argv.includes('--check');
for(const form of ['a','b'])for(const base of ['question-bank','substrand-bank']){
 const data=JSON.parse(fs.readFileSync('data/'+base+(form==='b'?'-b':'')+'.json','utf8'));
 for(const q of data.questions){
  const name='sets/'+q.grade+'-'+q.strand+'-'+form+'.json';
  if(!sets.has(name))sets.set(name,[]);
  sets.get(name).push(q);
  const key=[name,q.substrand||'',q.bloomLevel].join('/');
  levels.set(key,(levels.get(key)||0)+1);
 }
}
assert.equal(sets.size,56);
assert([...levels.values()].every(n=>n===4),'Update the classroom breakdown if Bloom weights change');
if(!verify)fs.mkdirSync('sets',{recursive:true});
for(const [file,data] of sets){
 if(verify)assert.deepEqual(JSON.parse(fs.readFileSync(file,'utf8')),data,file);
 else fs.writeFileSync(file,JSON.stringify(data));
}
if(!verify)console.log('Bump setVersion in app.js after changing sets.');
