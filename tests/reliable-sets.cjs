const assert=require('node:assert/strict'),fs=require('node:fs');
require('node:child_process').execFileSync(process.execPath,['scripts/split-question-sets.cjs','--check']);
const source=fs.readFileSync('set-loader.js','utf8');
const stored=new Map();
let calls=0,offline=false;
function load(){
 const window={caches:{open:async()=>({match:async k=>stored.get(k)?.clone(),put:async(k,r)=>stored.set(k,r),delete:k=>stored.delete(k)})},
 fetch:async url=>{calls++;if(offline)throw Error('no network');return Response.json(url==='bad'?[]:[1])}};
 Function('window',source)(window);
 return window.MQSets;
}
(async()=>{
 const loader=load(),valid=a=>a.length===1;
 await Promise.all([loader.read('A',valid),loader.read('A',valid)]);
 assert.equal(calls,1);
 await assert.rejects(loader.read('bad',valid));
 assert(!stored.has('bad'));
 offline=true;
 await assert.rejects(loader.read('B',valid));
 assert.deepEqual(await load().read('A',valid),[1]);
 offline=false;
 assert.deepEqual(await loader.read('B',valid),[1]);
 const rows=[{qid:'b',options:['4','2'],original:[1,0]},{qid:'a',options:['x','y'],original:[0,1]}];
 const draft={order:[{id:'a',original:[1,0]},{id:'b',original:[0,1]}],answers:[{id:'a',choice:1}]};
 const result=loader.restore(JSON.stringify(draft),rows);
 assert.deepEqual(result.items.map(q=>q.options),[['y','x'],['2','4']]);
 assert.deepEqual(result.answers,draft.answers);
 draft.answers[0].choice=9;
 assert.equal(loader.restore(JSON.stringify(draft),rows),null);
 assert.equal(loader.restore('{',rows),null);
 console.log('Set parity, offline cache, retries and assessment recovery passed');
})().catch(e=>{console.error(e);process.exitCode=1});
