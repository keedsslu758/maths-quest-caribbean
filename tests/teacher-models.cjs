const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('bloom.js','utf8');
const model=source.slice(source.indexOf(' function promptKey'),source.indexOf(' function diagram'));
function add(p,tag,text=''){const node={tag,text,children:[],setAttribute(){}};p.children.push(node);return node}
const ctx={add};vm.runInNewContext(model,ctx);
function check(s){
 const panel={children:[]};
 assert.equal(ctx.learningModel(panel,s),true,s);
 const html=JSON.stringify(panel);
 assert(!/NaN|Infinity|undefined/.test(html),s);
 return html;
}
assert.match(check('EC coins • A: 10¢   B: 5¢'),/10c.webp/);
assert.match(check('One each: $20, $10 and $5'),/20.webp/);
assert.match(check('Clock • 5:30'),/line/);
assert.match(check('Ribbon pieces • A = 1\/5 m, B = 3\/5 m'),/rect/);
assert.match(check('Turn A = 90° clockwise. Turn B = 30° clockwise.'),/rotate/);
assert.match(check('Right triangle ABC • A = 60°, C = 90°'),/line/);
assert.equal((check('Use a unit grid. A(2, 5), B(6, 5), C(6, 7). Complete rectangle ABCD.').match(/<circle/g)||[]).length,3);
for(const bad of ['Clock • 27:65','EC coins • A: 99¢   B: 5¢','One each: <script>','Ribbon pieces • A = 2/0 m, B = 1/2 m'])assert.equal(ctx.learningModel({},bad),false);
assert.equal(ctx.promptKey({stem:'Add 25.'}),ctx.promptKey({stem:'Add 12.'}));
if(process.argv[2]){
 const rows=JSON.parse(fs.readFileSync(process.argv[2]));
 let n=0;for(const {p,count,n:total} of rows){check(p);n+=total||count}
 console.log(n,'stored items matched');
}
console.log('Teacher visual model tests passed');
