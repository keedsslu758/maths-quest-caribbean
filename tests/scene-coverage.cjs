const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=vm.runInNewContext(fs.readFileSync('question-visuals.js','utf8')+';MQPictures',{document:{createElement:()=>({})}});
const side={replaceChildren(){this.image=null},append(img){this.image=img}};
const host={closest(selector){assert.equal(selector,'.question-pair');return {querySelector(css){assert.equal(css,':scope > .scene-after');return side}}}};
for(const [scene,story] of Object.entries({market:'at the market',garden:'school garden',farm:'banana plantation',bus:'minibus',fishing:'fishing',kitchen:'kitchen',bakery:'bakery',marina:'marina',cricket:'cricket',fair:'school fair',classroom:'classroom',beach:'beach'})){
 api.banner(host,story);
 assert.equal(side.image.src,'assets/scenes/'+scene+'.webp');
 assert(fs.existsSync(side.image.src));
 api.banner(host,'');
 assert.equal(side.image,null);
}
for(const prompt of ['3 coconuts','8 pencils','Find the change','A supermarket charges $8','Is this fair?','2 + 2']){
 api.banner(host,prompt);assert.equal(side.image,null);
}
const html=fs.readFileSync('index.html','utf8');
for(const id of ['answers','advChoices','cpeaChoices','discoveryAnswers']){
 assert.match(html,new RegExp('id="'+id+'"[^>]*></div>\\s*<div class="scene-after"'));
}
