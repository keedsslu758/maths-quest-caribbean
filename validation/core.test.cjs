const assert=require("node:assert/strict");const {validate}=require("./core.cjs");const s=require("./standards.json");const q={grade:"K",strand:"number",standard:"MT.K.CS.NS.1",bloomLevel:"Apply",question:"2 + 3 = ?",options:["4","5","6"],answer:1};assert(!validate(q,s).some(i=>i.severity==="error"));assert(validate({...q,answer:0},s).some(i=>i.code==="arithmetic"));assert(validate({...q,grade:"2"},s).some(i=>i.code==="standard-mismatch"));assert(validate({...q,options:["5","5","6"]},s).some(i=>i.code==="choices"));console.log("Core tests passed");

const review=require("./curriculum-rules.cjs").review;
const has=(grade,question,code,strand="number")=>review({grade,question,strand}).some(i=>i.code===code);
assert(has("3","Add 1/3 and 1/7","fraction-range"));
assert(has("4","Convert 0.25 to a fraction","decimal-precision"));
assert(has("K","Multiply 5 by 3","operation-vocabulary"));
assert(!has("5","25 × 12 = ?","multiplication-limit"));
assert(!has("2","EC$2.50","decimal-precision"));
assert(!has("5","Measure 3 centimetres","measurement-unit"));
assert(has("4","Read 12 345","number-magnitude"));
assert(has("3","Each symbol represents 3","graph-scale","data"));
assert.equal(require("./core.cjs").version,"1.3.0");
console.log("Curriculum review tests passed");

const codes=require('./learning-codes.json');
const counts=[0,0,0];
for(const g of ['5','6'])for(const s of ['measurement','number','geometry','data']){
 for(const item of require('../data/advanced/grade'+g+'-'+s+'.json').questions){
  const value=Number(item.options[item.answer].replace(/[$ ]/g,""));
  counts[item.options.filter(x=>Number(x.replace(/[$ ]/g,""))<value).length]++;
 }
}
assert(counts.every(n=>n===50),'Advanced numeric rank imbalance');
for(const bank of ['question-bank','substrand-bank','question-bank-b','substrand-bank-b']){
 const questions=require('../data/'+bank+'.json').questions;
 const seen=new Set();
 for(const item of questions){
  const signature=JSON.stringify([item.grade,item.strand,item.substrand,item.question,item.line,item.clock,item.tiles,item.coin,[...item.options].sort()]);
  assert(!seen.has(signature),signature);seen.add(signature);
  if(bank.endsWith('-b'))assert(!('answer' in item||'explanation' in item));
  assert(codes[item.standard]);
  assert(!/is shared by|Follow this scoring rule|There are already 1 dot|Which pair of consecutive whole numbers ends/.test(item.question));
  if(['5','6'].includes(item.grade))assert(!/What day is tomorrow/.test(item.question));
 }
}

for(const unit of ['cm','mm','km','kg','g','mL','L'])assert(has('1','Measure 8 '+unit,'measurement-unit','measurement'));
assert(has('K','Pay 25¢','kindergarten-money'));
assert(has('4','Find change from EC$105','money-limit'));
assert(review({grade:'2',skill:'UN',standard:'MT.2.NS.UN.7',question:'What is the ones digit of 86?'}).some(i=>i.code==='place-value-code'));

const {execFileSync}=require('node:child_process');
for(const file of ['tests/paired-runtime.cjs','tests/launch.cjs'])execFileSync(process.execPath,[file],{stdio:'inherit'});
