const assert=require('node:assert/strict');
const src=require('fs').readFileSync('app.js','utf8');
function element(tag){
 return {tag,children:[],style:{},append(x){this.children.push(x)}};
}
const [lesson,show]=Function('document',src.slice(src.indexOf('function patternLesson'),src.indexOf('function coachHint'))+'; return [patternLesson,showPatternLesson]')({createElement:element});
const q={question:'Which entry breaks the equal-step rule?',model:'140, 150, 181, 170, 180',options:['150','181','180'],answer:1};
const host=element('div');
assert(show(host,q));
assert.equal(host.children[1].children[3].children[0].textContent,'160');
assert.equal(host.children[3].textContent,'150 + 10 = 160');
assert.equal(host.children.at(-1).textContent,'✅ Correct answer — B. 181');
assert(lesson(q).hint.includes('140 + 10 = 150'));
assert(lesson(q).why.includes('181 does not belong'));
assert.equal(lesson({...q,answer:0}),null);
assert.equal(lesson({...q,model:'140 150 181 171 180'}),null);
for(const step of [-10,5,10]){
 for(let bad=0;bad<5;bad++){
  const seq=Array.from({length:5},(_,i)=>200+i*step);
  const wrong=seq[bad]+1;
  const model=seq.map((v,k)=>k===bad?wrong:v).join('   ');
  const shuffled={...q,model,options:[wrong,200],answer:0};
  assert.deepEqual(lesson(shuffled).rows,seq.map(String));
  assert(show(host,shuffled));
  assert(host.children.at(-1).textContent.endsWith('A. '+wrong));
 }
}

const nodes={answers:element('div'),explain:element('div'),next:{disabled:true}};
const solve=Function('$','showPatternLesson','let locked=false;'+src.slice(src.indexOf('function coachSolve'),src.indexOf('async function coachControls'))+';return coachSolve')(id=>nodes[id],show);
solve(q);
assert.equal(nodes.next.disabled,false);
assert.equal(nodes.explain.children[1].tag,'table');
