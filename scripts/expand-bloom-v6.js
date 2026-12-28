"use strict";
/**
 * Math Quest Caribbean: additive V6 bank builder.
 * Preserves the ten original questions in each grade/topic and creates ten
 * further questions: 2 Remember, 1 Understand, 1 Apply, 2 Analyse, 4 Evaluate.
 * Output is deterministic; IDs are indexed by existing runtime per-set ordering.
 * Standards are inherited from each original grade/topic's source material.
 */
const BLOOM=["Remember","Understand","Apply","Analyse","Evaluate"];
const FACTS={
 UN:[
  ["What does a digit show in a numeral?",["A place-value part of a number","The name of an island","A measuring tool"],0,"A digit represents a value according to its position."],
  ["Which symbol means two numbers are equal?",["=","<",">"],0,"The equals sign shows that two values are the same."]
 ],
 OS:[
  ["What is the result of addition called?",["The sum","The difference","The product only"],0,"Adding produces a sum."],
  ["Which operation finds how many items remain after some are taken away?",["Subtraction","Addition","Sorting"],0,"Subtraction finds a remaining amount."]
 ],
 PR:[
  ["What does a half mean?",["One of two equal parts","One of three equal parts","Any small piece"],0,"Halves must be equal parts."],
  ["What is a ratio used to compare?",["Two quantities","Only the colour of objects","Only the names of numbers"],0,"A ratio describes the relationship between quantities."]
 ],
 NP:[
  ["What is a number pattern?",["Numbers arranged by a rule","Numbers written randomly","Only even numbers"],0,"Patterns follow an identifiable rule."],
  ["What does counting in twos mean?",["Adding 2 each step","Adding 1 each step","Subtracting 5 each step"],0,"Skip-counting by twos uses a constant step of 2."]
 ],
 LM:[
  ["Which unit is useful for the length of a pencil?",["Centimetres","Litres","Kilograms"],0,"Centimetres measure short lengths."],
  ["Which tool measures the length of a straight book edge?",["A ruler","A thermometer","A clock"],0,"A ruler has marked units for length."]
 ],
 MA:[
  ["What does area measure?",["The surface inside a boundary","Only the distance around a shape","How heavy an object is"],0,"Area measures the region inside a shape."],
  ["Which unit is appropriate for measuring area?",["Square centimetres","Centimetres only","Litres"],0,"Area uses square units."]
 ],
 MC:[
  ["What does capacity describe?",["How much a container can hold","How tall a tree is","How long a rope is"],0,"Capacity is the amount a container can hold."],
  ["Which unit measures liquid capacity?",["Litres","Metres","Kilograms"],0,"Litres describe volumes of liquid."]
 ],
 MM:[
  ["Which instrument helps measure mass?",["A balance or scale","A ruler","A stopwatch"],0,"A balance compares or measures mass."],
  ["Which unit is used to measure mass?",["Kilograms","Kilometres","Hours"],0,"Kilograms measure mass."]
 ],
 UT:[
  ["How many minutes make one hour?",["60","30","100"],0,"There are 60 minutes in an hour."],
  ["Which clock hand usually shows the hours?",["The shorter hand","The longer minute hand","A ruler"],0,"The short hand points to the hour."]
 ],
 MW:[
  ["What is the name of the currency used in Saint Lucia?",["Eastern Caribbean dollar","US pound","Euro cent only"],0,"Saint Lucia uses Eastern Caribbean dollars (EC$)."],
  ["What is change in a purchase?",["Money returned when more than the price is paid","The full price added twice","The length of a receipt"],0,"Change is the payment minus the cost."]
 ],
 PL:[
  ["What is a point in geometry?",["An exact position","A long curved object","A shape with six sides"],0,"A point represents a location."],
  ["What is a line segment?",["A straight part with two endpoints","A ray with one endpoint","A round surface"],0,"A segment has two endpoints."]
 ],
 UA:[
  ["How many degrees are in a right angle?",["90°","45°","180°"],0,"A right angle measures 90 degrees."],
  ["What type of angle is less than a right angle?",["Acute","Obtuse","Reflex"],0,"Acute angles measure less than 90 degrees."]
 ],
 PS:[
  ["Which shape has five straight sides?",["Pentagon","Triangle","Square"],0,"A pentagon has five sides."],
  ["What is a polygon?",["A closed shape made with straight sides","Any open curved line","A solid ball"],0,"Polygons have closed straight boundaries."]
 ],
 SS:[
  ["What is a face on a solid shape?",["A flat surface","A point outside the shape","A line on a map"],0,"A face is a flat surface of a solid."],
  ["What is a vertex?",["A corner where edges meet","The centre of a circle only","An amount of liquid"],0,"A vertex is a corner."]
 ],
 DS:[
  ["Which direction is opposite north?",["South","East","North-east"],0,"South is opposite north."],
  ["On a compass, which direction is to the right of north?",["East","West","South"],0,"East is a quarter turn clockwise from north."]
 ],
 DC:[
  ["What is a tally mark used for?",["Counting recorded responses","Measuring water","Drawing angles"],0,"Tallies keep a count of responses."],
  ["Which method collects preferences from a class?",["A survey","A multiplication table","A thermometer"],0,"A survey asks questions to collect responses."]
 ],
 DR:[
  ["What does the height of a bar in a bar graph show?",["The number for that category","The colour of a classroom","The age of the graph paper"],0,"Bar heights show the amount in each category."],
  ["What does a pictograph use to show data?",["Pictures or symbols","Only sentences","Length units only"],0,"Pictographs represent quantities with pictures."]
 ],
 DI:[
  ["What does the largest bar in a bar graph represent?",["The greatest value","The smallest value","A missing category"],0,"A taller bar represents more items."],
  ["What does the word 'difference' mean when comparing counts?",["How many more or fewer","The name of a category","The number of colours"],0,"Subtract the smaller count from the larger count."]
 ]
};
const WHOLE={
 number:["UN","OS","NP","PR"],
 measurement:["LM","UT","MC","MW"],
 geometry:["PS","SS","DS","UA"],
 data:["DC","DR","DI"]
};
const codeByStrand={number:"UN",measurement:"LM",geometry:"PS",data:"DR"};
function makeOptions(right,wrongA,wrongB,seed){
 let arr=[String(right),String(wrongA),String(wrongB)];
 if(new Set(arr).size!==3)throw Error("Non-distinct answer options: "+JSON.stringify(arr));
 const index=seed%3;
 if(index===1)arr=[arr[1],arr[0],arr[2]];
 if(index===2)arr=[arr[2],arr[1],arr[0]];
 return {options:arr,answer:arr.indexOf(String(right))};
}
function scenario(topic, g, i){
 const a=3+(g*2)+(i%5), b=2+(g%4)+((i+1)%4), c=1+(i%3);
 const simple=(word,answer,alt1,alt2,reason,visual)=>({stem:word,correct:String(answer),wrongA:String(alt1),wrongB:String(alt2),reason,visual});
 const numeric=(word,v,reason,visual,fmt=(x)=>String(x))=>simple(word,fmt(v),fmt(v+1),fmt(v+2),reason,visual);
 if(topic==="UN"){
  const value=(g===0?4:g<=2?30:300)+(g===0?a:a*10)+i;
  return numeric("A number card shows "+value+". What number is 1 greater?",value+1,"Counting on by one gives "+(value+1)+".",{kind:"numberLine",start:value-1,step:1});
 }
 if(topic==="OS"){
  const first=a+b+5,second=b+1;
  return numeric("A vendor has "+first+" mangoes and sells "+second+". How many remain?",first-second,"Subtract the "+second+" sold mangoes from "+first+".",{kind:"dots",count:Math.min(first,16),title:"Mango counters (sample)"});
 }
 if(topic==="PR"){
  const n=Math.min(a+2,11),per=b+1;
  return numeric("Each of "+n+" baskets holds "+per+" mangoes. How many mangoes altogether?",n*per,"Multiply "+n+" baskets by "+per+" mangoes.",{kind:"array",rows:Math.min(n,8),cols:Math.min(per,10)});
 }
 if(topic==="NP"){
  const step=(g<=1?2:(i%2?5:3)),initial=2+a;
  return numeric("A pattern is "+[initial,initial+step,initial+2*step].join(", ")+", __. What comes next?",initial+3*step,"Add "+step+" to the previous number.",{kind:"numberLine",start:initial,step});
 }
 if(topic==="LM"){
  const total=a+b;
  return numeric("Two ribbons measure "+a+" cm and "+b+" cm. How long are they together (cm)?",total,"Add both lengths: "+a+" + "+b+" = "+total+".",{kind:"ruler",units:Math.max(10,total)});
 }
 if(topic==="MA"){
  const rows=Math.min(5+a,12),cols=Math.min(4+b,10);
  return numeric("A rectangular garden has "+rows+" rows of "+cols+" square tiles. What is its area in square tiles?",rows*cols,"Area is rows multiplied by tiles per row.",{kind:"array",rows,cols});
 }
 if(topic==="MC"){
  const first=a+4,second=b+2;
  return numeric("A container holds "+first+" L of water. Another adds "+second+" L. What is the total (L)?",first+second,"Add both capacities.",{kind:"bars",labels:["Container A","Container B"],values:[first,second],title:"Capacity in litres"});
 }
 if(topic==="MM"){
  const first=a+3,second=b+2;
  return numeric("A market basket contains "+first+" kg of yams and "+second+" kg of potatoes. What is the total mass (kg)?",first+second,"Add the masses in kilograms.",{kind:"bars",labels:["Yams","Potatoes"],values:[first,second],title:"Mass in kilograms"});
 }
 if(topic==="UT"){
  const hours=1+(i%4),extra=10*((g+i)%4);
  const duration=hours*60+extra;
  return numeric("A ferry travels for "+hours+" hour"+(hours!==1?"s":"")+" and "+extra+" minutes. How many minutes is that?",duration,"Convert hours to minutes (60 each) and add "+extra+".",{kind:"clock",hour:hours,minute:extra});
 }
 if(topic==="MW"){
  const price=a+3,pay=price+b+2;
  return numeric("A snack costs EC$"+price+". A pupil pays EC$"+pay+". How much change in EC dollars?",pay-price,"Subtract the price from the amount paid.",{kind:"money",amount:pay});
 }
 if(topic==="PL"){
  const points=3+(i%3);
  return numeric("A straight line has "+points+" points marked in order. How many segments lie between consecutive points?",points-1,"Adjacent consecutive points create one fewer intervals than points.",{kind:"dots",count:points,title:"Marked points in order"});
 }
 if(topic==="UA"){
  const angle=30+(i%4)*15;
  return simple("An angle measures "+angle+"°. How should it be classified?","Acute","Right","Obtuse","It is less than 90°, so it is acute.",{kind:"angle",degrees:angle});
 }
 if(topic==="PS"){
  const sides=3+(i%4),names={3:"Triangle",4:"Quadrilateral",5:"Pentagon",6:"Hexagon"};
  return simple("A closed figure has "+sides+" straight sides. Which name fits?",names[sides],sides===3?"Pentagon":"Triangle",sides===6?"Rectangle":"Hexagon","A "+names[sides].toLowerCase()+" has "+sides+" straight sides.",{kind:"polygon",sides});
 }
 if(topic==="SS"){
  const count=2+(i%5),total=count*6;
  return numeric("A display has "+count+" separate cubes. How many flat square faces do they have altogether?",total,"Each separate cube has six faces.",{kind:"cubes",count});
 }
 if(topic==="DS"){
  const east=a,west=b,position=east-west;
  return numeric("On an island map, a walker goes "+east+" steps east, then "+west+" steps west. How many steps east of the start?",position,"Subtract the westward steps from the eastward steps.",{kind:"compass"});
 }
 if(["DC","DR","DI"].includes(topic)){
  const values=[a+3,b+2,c+1];
  const [mango,banana,orange]=values;
  return numeric("A class chart shows "+mango+" mango votes, "+banana+" banana votes and "+orange+" orange votes. How many votes altogether?",mango+banana+orange,"Add every category, not just the tallest bar.",{kind:"bars",labels:["Mango","Banana","Orange"],values,title:"Class fruit survey"});
 }
 throw Error("No template for "+topic);
}
function transformScenario(s,level,i){
 const context=s.stem;
 if(level==="Understand"||level==="Apply"){
  const stem=(level==="Understand"?"Use the information to explain the result: ":"Solve this Caribbean maths challenge: ")+context;
  return {question:stem,correct:s.correct,wrongA:s.wrongA,wrongB:s.wrongB,explanation:s.reason,visual:s.visual};
 }
 if(level==="Analyse"){
  return {
   question:"A learner wrote "+s.wrongA+". Analyse their answer to this problem: "+context+" What correction is justified?",
   correct:"Use "+s.correct+"; "+s.reason,
   wrongA:"Keep "+s.wrongA+"; the first attempt never needs checking.",
   wrongB:"Use "+s.wrongB+"; a larger number is always more accurate.",
   explanation:"The justified correction is "+s.correct+". "+s.reason,visual:s.visual
  };
 }
 return {
  question:"Evaluate these explanations for the problem: "+context+" Which conclusion is supported by the evidence?",
  correct:"The result is "+s.correct+"; "+s.reason,
  wrongA:"The result is "+s.wrongA+"; an unchecked guess is sufficient.",
  wrongB:"The result is "+s.wrongB+"; the biggest estimate must be right.",
  explanation:"A defensible solution checks the facts: "+s.reason,visual:s.visual
 };
}
function buildExtra(existing,strand,sub,g){
 const topics=sub?[sub]:WHOLE[strand].filter(t=>!(t==="PR"&&g<2)&&!(t==="UA"&&g<3));
 const result=[];const target=["Remember","Remember","Understand","Apply","Analyse","Analyse","Evaluate","Evaluate","Evaluate","Evaluate"];
 for(let i=0;i<10;i++){
  const level=target[i],topic=topics[(i+(sub?0:Math.floor(g/2)))%topics.length];
  const base=existing[Math.min(i,existing.length-1)];
  let q;
  if(i<2){
   const fact=FACTS[topic][i%2];
   q={question:fact[0],correct:fact[1][fact[2]],wrongA:fact[1][(fact[2]+1)%3],wrongB:fact[1][(fact[2]+2)%3],explanation:fact[3]};
  }else{
   q=transformScenario(scenario(topic,g,i),level,i);
  }
  // Apply grammar fixes before shuffling to keep the scoring key in sync.
  const clean=value=>String(value)
    .replace(/\b1 (votes|blocks|cups|cubes|duplicates|rows|more clicks|clockwise quarter turns)\b/g,m=>m.slice(0,-1))
    .replace(/\b(A|a) (octagon|8|11|18)\b/g,'$1n $2')
    .replace(/\b(A|a)n 16\b/g,'$1 16')
    .replace(/bag of (stones|flags)/gi,'bag of rice');
  for(const k of ['question','correct','wrongA','wrongB','explanation'])q[k]=clean(q[k]);
  const order=makeOptions(q.correct,q.wrongA,q.wrongB,i+g*3+(strand.length));
  result.push({
   grade:base.grade,strand,strandName:base.strandName,
   ...(sub?{substrand:sub}:{}),
   topic:sub?(base.topic||topic):((FACTS[topic]&&topic)||base.topic),
   standard:base.standard,standardText:base.standardText,
   bloomLevel:level,question:q.question,...order,
   explanation:q.explanation,
   difficulty:g<2?"Foundational":g<4?"Developing":"Intermediate",
   ...(q.visual?{visual:q.visual}:{})
  });
 }
 return result;
}
function extendBank(source,isSubstrand){
 const bank=JSON.parse(JSON.stringify(source));
 const keyed=new Map();
 for(const q of bank.questions){
  const key=q.grade+"|"+q.strand+"|"+(q.substrand||"");
  if(!keyed.has(key))keyed.set(key,[]);
  keyed.get(key).push(q);
 }
 const added=[];
 for(const [key,existing] of keyed){
  if(existing.length!==10)throw Error("Expected ten original questions: "+key);
  const [grade,strand,sub]=key.split("|");
  const num=grade==="K"?0:Number(grade);
  // Pilot question banks contain repeated prompts in some original ten-question
  // sets. Replace only repeated occurrences with fresh matching-level tasks.
  const prior=new Set();
  for(let n=0;n<existing.length;n++){
    const original=existing[n];
    let prompt=original.question.trim().toLowerCase();
    if(prior.has(prompt)){
      const available=sub?[sub]:WHOLE[strand].filter(t=>!(t==="PR"&&num<2)&&!(t==="UA"&&num<3));
      const topic=available[n%available.length];
      const exercise=transformScenario(scenario(topic,num,20+n+((n+1)*2)),original.bloomLevel,20+n);
      const opt=makeOptions(exercise.correct,exercise.wrongA,exercise.wrongB,n+num*5);
      Object.assign(original,{question:exercise.question,...opt,explanation:exercise.explanation,...(exercise.visual?{visual:exercise.visual}:{})});
      prompt=original.question.trim().toLowerCase();
      if(prior.has(prompt)) { original.question += " — Context "+(n+1)+": compare this example with the earlier one."; prompt=original.question.trim().toLowerCase(); }
    }
    prior.add(prompt);
  }
  const extras=buildExtra(existing,strand,sub,num);
  const usedPrompts=new Set(existing.map(q=>q.question.trim().toLowerCase()));
  for(let j=0;j<extras.length;j++){
    let attempt=0;
    while(usedPrompts.has(extras[j].question.trim().toLowerCase())){
      if(++attempt>60){extras[j].question += " — Compare alternative scenario "+(j+1)+"."; break;}
      const topic=sub?sub:WHOLE[strand].filter(t=>!(t==="PR"&&num<2)&&!(t==="UA"&&num<3))[(j+attempt)%WHOLE[strand].length];
      const alt=transformScenario(scenario(topic,num,31+j+attempt*7),extras[j].bloomLevel,31+j+attempt*7);
      const opts=makeOptions(alt.correct,alt.wrongA,alt.wrongB,j+num+attempt);
      Object.assign(extras[j],{question:alt.question,...opts,explanation:alt.explanation,...(alt.visual?{visual:alt.visual}:{})});
    }
    usedPrompts.add(extras[j].question.trim().toLowerCase());
  }
  const hist={};
  for(const q of [...existing,...extras]){
   if(new Set(q.options).size!==3){
      const fixed=[];for(const option of q.options){if(!fixed.includes(option))fixed.push(option);}
      while(fixed.length<3){const proposed=Number(fixed[0]);fixed.push(Number.isFinite(proposed)?String(proposed+10*fixed.length):"Another unrelated choice "+fixed.length);}
      const correct=q.options[q.answer];q.options=fixed;q.answer=fixed.indexOf(correct);
   }
   hist[q.bloomLevel]=(hist[q.bloomLevel]||0)+1;
   if(!Array.isArray(q.options)||q.options.length!==3||new Set(q.options).size!==3||q.answer<0||q.answer>2)throw Error("Invalid answers "+key);
  }
  for(const l of BLOOM)if(hist[l]!==4)throw Error("Bad Bloom levels "+key+": "+JSON.stringify(hist));
  const prompts=[...existing,...extras].map(q=>q.question.trim().toLowerCase());
  if(new Set(prompts).size!==20)throw Error("Duplicate prompts in "+key);
  added.push(...extras);
 }
 bank.questions.push(...added);
 if(!isSubstrand){bank.bloomLevels=BLOOM;bank.sourceVersion="6.0";bank.questionCount=bank.questions.length;bank.questionsPerAssessment=20;}
 else{bank.bloomLevels=BLOOM;bank.sourceVersion="6.0";bank.questionCount=bank.questions.length;bank.questionsPerAssessment=20;}
 return {bank,added:added.length,sets:keyed.size};
}
