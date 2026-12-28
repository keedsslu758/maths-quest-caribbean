const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),ctx={};
const src=fs.readFileSync('bloom.js','utf8');
vm.runInNewContext(src.slice(src.indexOf(' function assess'),src.indexOf(' function board'))+src.slice(src.indexOf(' function summarise'),src.indexOf(' function coverage')),ctx);
const q={standard:'A',stem:'Count',options:[],answer:'3',num:1};
const report=ctx.summarise(['A','B','C'].map(code=>({code})),[
 {items:[q],work:[{score:0,responses:['2']},{score:1,responses:['3']},{score:null,responses:['3']}]},
 {items:[q,{...q,standard:'B'}],work:[{score:2,responses:['3','3']}]}
]);
assert.equal(report.totals.marked,3);assert.equal(report.totals.submitted,4);
assert.equal(report.standards[0].points,1);assert.equal(report.standards[0].possible,2);
assert.equal(report.standards[1].possible,0);assert.equal(report.standards[2].tasks,0);
assert.equal(report.gaps[0].differences,1);
console.log('Coverage and mixed-standard score checks passed');
