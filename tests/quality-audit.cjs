const assert=require('assert');
const {audit,distractors}=require('../validation/quality-audit.cjs');
const base={grade:'2',standard:'S',bloom:'Apply'};
const r=audit([
 {...base,id:'a',stem:'What is 4 + 3?',answer:'7'},
 {...base,id:'b',stem:'What is  4 + 3?',answer:'7'},
 {...base,id:'c',stem:'So what is 4 + 3?',answer:'7'},
 {...base,id:'d',stem:'What is 5 + 3?',answer:'8'}]);
assert.equal(r[1].exactDuplicateOf,'a');
assert.equal(r[2].nearDuplicateOf,'a');
assert.equal(r[3].nearDuplicateOf,'');
assert.equal(r[3].sameTemplateCount,3);
assert.equal(r[0].format,'short numerical');
assert.match(distractors({stem:'52 − 27 = ?'}),/35 \(took smaller digit/);
assert.match(distractors({stem:'47 + 38 = ?'}),/75 \(forgot to regroup\)/);
console.log('Quality audit checks passed');
