// End-to-end smoke test on the GitHub Ubuntu runner's preinstalled Chrome.
const {spawn,spawnSync}=require('node:child_process'),fs=require('node:fs'),http=require('node:http');
if(spawnSync('google-chrome',['--version']).status!==0){
 if(process.env.GITHUB_ACTIONS)throw Error('Chrome is required on the CI runner');
 console.log('No Chrome installed. Run on Ubuntu CI for browser verification.');return;
}
async function exercise(){
 const trace=[];
 const real=window.fetch;
 let fail=true,labLoads=0;
 const labFile='data/discovery-missions.json';
 window.fetch=async (url,opts)=>{
  if(typeof url==='string'&&url.startsWith(labFile)){
   if(++labLoads===1)throw Error('Lab unavailable');
  }
  if(typeof url==='string'&&url.startsWith('sets/')){
   trace.push(url);
   if(sessionStorage.offline||fail&&url.includes('-b.json'))throw Error('Simulated disconnect');
  }
  return real(url,opts);
 };
 const check=(condition,msg)=>{if(!condition)throw Error(msg)};
 const wait=async predicate=>{
  for(let i=0;i<100;i++){if(predicate())return;await new Promise(r=>setTimeout(r,40))}
  throw Error('Timeout. '+document.getElementById('bankStatus').textContent);
 };
 const result=msg=>real('/result',{method:'POST',body:msg});
 try{
  check(trace.length===0,'Unexpected preload');
  document.getElementById('guestPractice').click();
  await wait(()=>items.length>0);
  check(sessionStorage.offline?trace.length===0:trace.length===1&&trace[0].includes('3-number-a'),'Expected one selected set on first visit and none on reload');
  profile={role:'student',id:'simulated-pupil'};
  setMode('test');
  if(!sessionStorage.offline){
   await wait(()=>document.querySelector('#bankStatus button'));
   check(!items.length,'No practice answers in a failed test');
   fail=false;document.querySelector('#bankStatus button').click();
   await wait(()=>items.length===20);
   check(trace.length===3,'Only the failed set should retry');
   answer(0);next();answer(1);next();
   sessionStorage.expected=JSON.stringify([items.map(q=>[q.qid,q.original]),answersSelected]);
   sessionStorage.offline='1';location.reload();return;
  }
  await wait(()=>items.length===20);
  check(pos===2&&JSON.stringify([items.map(q=>[q.qid,q.original]),answersSelected])===sessionStorage.expected,'Lost answers or order');
  check(items.every(q=>!('answer' in q)),'Formal answers leaked');
  check(trace.length===0,'Offline reload requested a cached set');
  for(let i=2;i<20;i++){
   answer(0);if(i<19)next();
  }
  let attempts=0;
  MQC_API.submit=async(g,s,u,m,answers)=>{
   attempts++;
   check(answers.length===20,'Incomplete attempt');
   if(attempts===1)throw Error('Simulated failed save');
   return {correct:10,feedback:answers.map(()=>({right:true,why:'Test'}))};
  };
  dashboard=async()=>{};
  next();await wait(()=>!saving);
  check(!saved&&sessionStorage.getItem(draftKey)&&!document.getElementById('next').disabled,'Failed save lost draft');
  next();await wait(()=>saved);
  check(!sessionStorage.getItem(draftKey)&&attempts===2,'Retry did not clear submitted draft');
  check(labLoads===0,'Lab fetched before selection');
  window.mqOpenSection('lab');
  await wait(()=>document.querySelector('#discoveryQuestion button'));
  document.querySelector('#discoveryQuestion button').click();
  await wait(()=>document.getElementById('discoveryTool').options.length>0);
  check(labLoads===2,'Lab retry failed');
  window.mqOpenSection('basic');
  await wait(()=>document.getElementById('reasonChoices'));
  document.getElementById('loginView').classList.remove('guest-open');
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('teacherView').classList.add('hidden');
  await new Promise(r=>setTimeout(r,50));
  window.mqOpenSection('arcade');
  await wait(()=>document.getElementById('mathArcade')&&!document.getElementById('mathArcade').classList.contains('mq-tab-off'));
  await result('PASS');
 }catch(err){await result(String(err)+' '+JSON.stringify(trace))}
}
const root=fs.readFileSync('index.html','utf8').replace('</body>','<script>window.addEventListener("load",'+exercise.toString()+')</script></body>');
let browser,timeout;
function finish(message){
 clearTimeout(timeout);browser?.kill();server.close();server.closeAllConnections();
 console.log('Mobile-width Chrome:',message);
 if(message!=='PASS')process.exitCode=1;
}
const server=http.createServer((req,res)=>{
 const path=req.url.split('?')[0].slice(1);
 if(path==='result'){
  let msg='';req.on('data',x=>msg+=x);req.on('end',()=>{res.end('ok');finish(msg)});return;
 }
 if(!path){res.setHeader('Content-Type','text/html');return res.end(root)}
 if(!/^(?:sets\/|validation\/|data\/)?[\w.-]+\.(js|css|json)$/.test(path)||!fs.existsSync(path)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',path.endsWith('.js')?'application/javascript':path.endsWith('.css')?'text/css':'application/json');
 res.end(fs.readFileSync(path));
});
server.listen(0,'127.0.0.1',()=>{
 const dir=fs.mkdtempSync(require('node:os').tmpdir()+'/mq-chrome-');
 browser=spawn('google-chrome',['--headless','--disable-background-networking','--window-size=390,844','--user-data-dir='+dir,'--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','http://127.0.0.1:'+server.address().port+'/'],{stdio:'ignore'});
 browser.on('exit',()=>{fs.rmSync(dir,{recursive:true,force:true,maxRetries:3});if(server.listening)finish('browser stopped')});
 timeout=setTimeout(()=>finish('timeout'),25000);
});