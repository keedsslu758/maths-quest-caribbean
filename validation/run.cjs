const fs=require("fs"), crypto=require("crypto");
const {validate,version}=require("./core.cjs"), standards=require("./standards.json");
// 2018 OECS Learning Standards, identifiers only. M and UM both denote measurement.
for(const code of require('./learning-codes.json')){
 const [,grade,strand,skill]=code.split('.');
 standards[code]={grade,skillAlias:code==='MT.3.GT.PS.3'?'UA':null,strand:strand==='M'?'UM':strand==='NM'?'NS':strand,skill};
}
const rows=[];function check(q,source,id){const issues=validate(q,standards);rows.push({source,id:String(id),content_hash:crypto.createHash("sha256").update(JSON.stringify(q)).digest("hex"),grade:q.grade??null,strand:q.strand??null,bloom_level:q.bloomLevel??q.level??null,standard:q.standard??null,issues,status:issues.some(i=>i.severity==="error")?"failed":issues.length?"needs_review":"passed"});}
for(const file of ["data/question-bank.json","data/substrand-bank.json",'data/question-bank-b.json','data/substrand-bank-b.json',...fs.readdirSync('data/advanced').filter(f=>f.endsWith('.json')).map(f=>'data/advanced/'+f),"data/discovery-missions.json" ]){const bank=JSON.parse(fs.readFileSync(file,"utf8"));const qs=bank.questions??bank.tools.flatMap(t=>t.questions);if(!qs.length)throw Error("Empty bank "+file);qs.forEach((q,i)=>check(q,file,i));}
for(const name of ['question-bank','substrand-bank']){
 const a=require('../data/'+name+'.json').questions,b=require('../data/'+name+'-b.json').questions;
 if(a.length!==b.length||a.some((q,i)=>['grade','strand','substrand','answer','bloomLevel'].some(k=>q[k]!==b[i][k])))throw Error('Mismatched scoring forms '+name);
}
const report={version,total:rows.length,failed:rows.filter(r=>r.status==="failed").length,needs_review:rows.filter(r=>r.status==="needs_review").length,rows};fs.writeFileSync("validation-report.json",JSON.stringify(report));console.log(JSON.stringify({total:report.total,failed:report.failed,needs_review:report.needs_review}));if(!rows.length||report.failed)process.exitCode=1;
