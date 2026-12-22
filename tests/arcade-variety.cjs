const fs=require('node:fs'),assert=require('node:assert/strict');
const MQArcadeValidator=require('../validation/arcade-validator.js');
const text=fs.readFileSync('math-arcade.js','utf8');
let grade,game;
const $=()=>({value:grade}),rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),shuffle=a=>a;
const make=new Function('MQArcadeValidator','$','rand','shuffle','game',text.slice(text.indexOf('function candidate()'),text.indexOf('function stop()'))+';return question');
for(grade=0;grade<=6;grade++){
 for(const mode of ['jump',...(grade?['shop']:[]),...(grade>=3?['blast']:[])]){
  const generate=make(MQArcadeValidator,$,rand,shuffle,[null,null,mode]);
  for(let i=0;i<200;i++)assert.deepEqual(MQArcadeValidator.validate(grade,mode,generate()),[]);
 }
}
console.log('Arcade choice checks passed');
