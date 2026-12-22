const fs=require("fs"), crypto=require("crypto");
const {validate,version}=require("./core.cjs"), standards=require("./standards.json");
// 2018 OECS Learning Standards, identifiers only. M and UM both denote measurement.
Object.assign(standards,require('./learning-codes.json'));
const rows=[];
function check(q,source,id){
 const formal=source.endsWith('-b.json');
 const issues=validate(q,standards,{formal});
 const status=issues.some(i=>i.severity==='error')?'failed':issues.length?'needs_review':'checks_clear';
 rows.push({
   source,id:String(id),content_hash:crypto.createHash('sha256').update(JSON.stringify(q)).digest('hex'),
   grade:q.grade??null,strand:q.strand??null,bloom_level:q.bloomLevel??q.level??null,
   standard:q.standard??null,descriptor:standards[q.standard]?.summary??null,
   educator_review:'pending',scoring:formal?'private_key':'public_practice',issues,status
 });
}
for(const file of ["data/question-bank.json","data/substrand-bank.json",'data/question-bank-b.json','data/substrand-bank-b.json',...fs.readdirSync('data/advanced').filter(f=>f.endsWith('.json')).map(f=>'data/advanced/'+f),"data/discovery-missions.json" ]){const bank=JSON.parse(fs.readFileSync(file,"utf8"));const qs=bank.questions??bank.tools.flatMap(t=>Object.values(t.grades).flat());if(!qs.length)throw Error("Empty bank "+file);qs.forEach((q,i)=>check(q,file,i));}
for(const name of ['question-bank','substrand-bank']){
 const a=require('../data/'+name+'.json').questions,b=require('../data/'+name+'-b.json').questions;
 if(a.length!==b.length||a.some((q,i)=>['grade','strand','substrand'].some(k=>q[k]!==b[i][k])))throw Error('Mismatched scoring forms '+name);
}
const report={version,educator_review_pending:rows.length,total:rows.length,failed:rows.filter(r=>r.status==="failed").length,needs_review:rows.filter(r=>r.status==="needs_review").length,rows};fs.writeFileSync("validation-report.json",JSON.stringify(report));console.log(JSON.stringify({total:report.total,failed:report.failed,needs_review:report.needs_review}));if(!rows.length||report.failed)process.exitCode=1;
