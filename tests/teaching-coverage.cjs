'use strict';
const assert=require('node:assert/strict');
const {strategy,calculate,explain}=require('../teaching.js').MQTeaching;
const core=['question-bank','substrand-bank'];
const data=name=>require('../data/'+name+'.json');
const practice=core.flatMap(n=>data(n).questions);
const formal=core.flatMap(n=>data(n+'-b').questions);
const lab=data('discovery-missions').tools.flatMap(t=>Object.values(t.grades).flat().map(q=>({...q,tool:t.id})));
const advanced=['5','6'].flatMap(g=>['number','measurement','geometry','data'].flatMap(s=>data('advanced/grade'+g+'-'+s).questions));
const publicBank=[...practice,...advanced,...lab];
const skills=new Set(practice.map(q=>q.skill));
assert.equal(skills.size,18);
let computed=0;
for(const q of publicBank){
 const answer=q.options[q.answer];
 assert(answer!=null);
 const [hint,example]=strategy(q);
 assert(hint&&example);
 const message=explain(q,q.explanation,q.options[(q.answer+1)%q.options.length]);
 assert(message.endsWith('Correct answer — '+answer));
 assert(!/NaN|undefined|Infinity|\[object Object\]/.test(message),q.question);
 if(calculate(q,answer))computed++;
 else assert(message.includes(q.explanation.trim()),q.question);
 const shuffled={...q,options:[...q.options].reverse(),answer:q.options.length-1-q.answer};
 assert.equal(explain(q),explain(shuffled));
}
for(const q of formal){
 const message=explain(q,'Released reasoning',null,true);
 assert(message.includes('Released reasoning'));
 assert(!message.includes('Correct answer —'));
}
function check(question,answer,part,skill,model,explanation){
 const q={question,options:[answer],answer:0,skill,model,explanation};
 assert(calculate(q,answer).includes(part),question);
}
check('Find 15% of 100.','15','1 500 ÷ 100 = 15','PR');
check('Find 3/4 of 20','15','3 × 5 = 15','PR');
check('Find the gap','9','11 → 9 → 7','NP','11  □  7');
check('Find the median','22','19 → 22 → 22 → 23 → 29','DI','22   19   23   29   22');
check('Find the area of a square of side 25.','625','25 × 25 = 625','MA');
check('Each ■ stands for 2 votes. Guava has 6 blocks.','12','6 × 2 = 12','DR');
check('Difference','11','11 + 6 = 17','MM',null,'17 − 6 = 11.');
assert.equal(calculate({question:'Find 15% of 100.'},'25'),'');
console.log({skills:skills.size,practice:practice.length,advanced:advanced.length,lab:lab.length,formal:formal.length,computed});

check('Ava turns 50°. How many more degrees complete a full turn?','310','360° − 50° = 310°','UA');
check('Find the 15% tax on EC$500. Give dollars.','75','15 × 5 = EC$75','MW');
check('Ava faces north and turns a quarter turn left. Which way now?','west','north → west','DS');
check('Which is longer?','Rope','Cord 2 m → Rope 4 m','LM','Rope   4 m\nCord   2 m','4 is the greatest measure.');
check('Add 1/5 and 1/5.','2/5','1 + 1 = 2','OS');
