const assert=require('node:assert/strict');
const read=file=>require('node:fs').readFileSync(file,'utf8');
const app=read('app.js');
const elements={progressBar:{setAttribute(k,v){this[k]=v}},roundSummary:{},meterFill:{style:{}}};
const update=Function('$','items',app.match(/function updateProgress\(done\)[\s\S]*?\n}/)[0]+';return updateProgress')(id=>elements[id],Array(20));
for(let done=0;done<=20;done++){
  update(done);
  update(done); // Moving to the next prompt must not advance completion.
  assert.equal(elements.roundSummary.textContent,'Completed — '+done+' · Remaining — '+(20-done)+' · Progress — '+done*5+'%');
  assert.equal(elements.progressBar['aria-valuenow'],String(done));
  assert.equal(elements.meterFill.style.width,done*5+'%');
}
assert(app.includes('updateProgress(pos);'));
assert(!read('activity-book.js').includes('Question position'));
