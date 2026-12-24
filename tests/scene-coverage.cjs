const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=vm.runInNewContext(fs.readFileSync('question-visuals.js','utf8')+';MQPictures',{document:{createElement:()=>({})}});
for(const [scene,story] of Object.entries({market:'3 coconuts',garden:'5 plants',shop:'toy store',supermarket:'supermarket',farm:'banana plantation',bus:'minibus',fishing:'fish',kitchen:'recipe',bakery:'bread',marina:'boats',cricket:'cricket',fair:'school fair',classroom:'pencils',beach:'shells'})){
 const host={append(img){this.image=img}};
 api.banner(host,story);
 assert.equal(host.image.src,'assets/scenes/'+scene+'.webp');
 assert(fs.existsSync(host.image.src));
}
