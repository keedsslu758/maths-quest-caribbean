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
// Advisory only. Never add candidate codes to the scoring or validation lookup.
function compareReferences(candidates, codes, rows) {
 const uses = new Map();
 for (const {standard} of rows) uses.set(standard,(uses.get(standard)||0)+1);
 const entries = Object.entries(candidates).map(([id,description])=>{
   const alternate=id.replace('.UM.','.M.');
   const match=codes[id]?id:codes[alternate]?alternate:null;
   const [prefix,grade,strand,skill]=id.split('.');
   const ref=codes[match];
   const flags=[];
   if(!match) flags.push('missing-from-learning-codes');
   else if(String(ref.grade)!==grade || ref.strand!==strand || ref.skill!==skill)
     flags.push('metadata-conflict');
   if(/ninety nine\s*\(999\)/i.test(description)) flags.push('number-word-conflict');
   return {id,description,match,flags,question_count:(uses.get(id)||0)+(alternate===id?0:uses.get(alternate)||0)};
 });
 return {source:'Partial user-supplied OECS extracts, unverified. Grade 2 absent and K incomplete.',
   exact:entries.filter(e=>e.match===e.id).length,
   aliases:entries.filter(e=>e.match && e.match!==e.id).length,
   unmatched:entries.filter(e=>!e.match).length,entries};
}
const referenceAudit=compareReferences(require('./candidate-descriptors.json'),require('./learning-codes.json'),rows);
const report={version,referenceAudit,educator_review_pending:rows.length,total:rows.length,failed:rows.filter(r=>r.status==="failed").length,needs_review:rows.filter(r=>r.status==="needs_review").length,rows};fs.writeFileSync("validation-report.json",JSON.stringify(report));console.log(JSON.stringify({total:report.total,failed:report.failed,needs_review:report.needs_review}));if(!rows.length||report.failed)process.exitCode=1;
