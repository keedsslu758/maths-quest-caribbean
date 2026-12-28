const fs=require('node:fs'),assert=require('node:assert/strict');
const MQArcadeValidator=require('../validation/arcade-validator.js');
const text=fs.readFileSync('math-arcade.js','utf8');
let grade;
const $=id=>({value:id==='maGrade'?grade:'Arithmetic'}),rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),shuffle=a=>a;
const make=new Function('MQArcadeValidator','$','rand','shuffle','game','pick','calm',text.slice(text.indexOf('function extra('),text.indexOf('function choices()'))+';return question');
for(grade=0;grade<=6;grade++){
 for(const mode of ['jump',...(grade?['shop']:[]),...(grade>=3?['blast']:[])]){
  const generate=make(MQArcadeValidator,$,rand,shuffle,[null,null,mode],items=>items[rand(0,items.length-1)],()=>false);
  for(let i=0;i<200;i++)assert.deepEqual(MQArcadeValidator.validate(grade,mode,generate()),[]);
 }
}
console.log('Arcade choice checks passed');
