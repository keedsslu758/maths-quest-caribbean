'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const [index,admin]=['index.html','admin.html'].map(p=>fs.readFileSync(p,'utf8'));
const version=index.match(/Release (\d+\.\d+\.\d+\.\d+)/)?.[1];
assert(version&&admin.includes('Release '+version),'Administration and pupil release numbers must match');
const files=new Set(['index.html','admin.html']);
const activityStyle=index.match(/href="(activity-book\.css\?v=[a-z0-9.-]+)"/i)?.[1];
assert(activityStyle&&fs.statSync('activity-book.css').size>0,'Activity book styles must ship with the release');
files.add(activityStyle);
for(const path of ['assets/island-fruit.webp','assets/island-wildlife.webp']){
 assert.equal(fs.readFileSync(path).toString('ascii',8,12),'WEBP');
 files.add(path);
}
for(const html of [index,admin]){
 for(const [,src] of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)){
  if(/^(https?:)?\/\//.test(src))continue;
  assert(/^[a-z0-9_./-]+(?:\?[a-z0-9_=&.-]+)?$/i.test(src)&&!src.includes('..'),src);
  assert(fs.statSync(src.split('?')[0]).size>0,src);
  files.add(src);
 }
}
for(const f of ['5c.webp','10c.webp','25c.jpg','1.webp','5.webp','10.jpg','20.webp','50.jpg','100.webp']){
 assert(fs.statSync('ec/'+f).size>0);files.add('ec/'+f);
}
for(const f of ['bloom.js','learning-path.js','section-tabs.js','admin-console.js','online.js'])assert([...files].some(s=>s.split('?')[0]===f),f);
for(const name of "beach fishing bus cricket bakery classroom farm fair kitchen marina market garden shop supermarket".split(" ")){
 const path="assets/scenes/"+name+".webp";
 assert.equal(fs.readFileSync(path).toString("ascii",8,12),"WEBP");files.add(path);
}
console.log('Release',version,'references',files.size,'files');
const digest=b=>createHash('sha256').update(b).digest('hex');
async function verify(){
 const base=process.env.SITE_URL||'https://keedsslu758.github.io/maths-quest-caribbean/';
 let pending=[...files];
 for(let pass=1;pass<=5&&pending.length;pass++){
  const failed=[];
  for(let i=0;i<pending.length;i+=5)await Promise.all(pending.slice(i,i+5).map(async path=>{
   try{
    const url=new URL(path,base);
    url.searchParams.set('release',version+'-'+pass);
    const res=await fetch(url,{signal:AbortSignal.timeout(12000),redirect:process.env.SITE_URL?'follow':'error'});
    assert.equal(res.status,200);
    assert.equal(digest(Buffer.from(await res.arrayBuffer())),digest(fs.readFileSync(path.split('?')[0])),'file differs');
   }catch(e){failed.push(path);console.log(path,e.message)}
  }));
  pending=failed;
  if(pending.length&&pass<5)await new Promise(resolve=>setTimeout(resolve,15000));
 }
 assert.equal(pending.length,0,'Unverified live files: '+pending.join(', '));
 console.log('Published files match the checked-out release.');
}
if(process.argv.includes('--live'))verify().catch(e=>{console.error(e);process.exitCode=1});
