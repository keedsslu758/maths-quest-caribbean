"use strict";
// Candidate rules transcribed from supplied Python draft; not independently verified.
function review(q){
 const grade=q.grade==="K"?0:Number(q.grade), text=String(q.question??q.prompt??""), out=[];
 if(q.grade==null||!Number.isInteger(grade)||grade<0||grade>6)return out;
 const flag=(code,message)=>{if(!out.some(i=>i.code===code))out.push({severity:"review",code,message});};
 const fractions=[...text.matchAll(/\b(\d+)\s*\/\s*(\d+)\b/g)].map(m=>[+m[1],+m[2]]);
 for(const [n,d] of fractions){
 if(!d){flag("fraction-zero-denominator","Check zero denominator or non-fraction context");continue;}
 if(grade===0||grade===1&&(n!==1||![2,4].includes(d))||grade===2&&(d>8||n>=d)||grade===3&&![2,3,4,5,6,8,10].includes(d)||grade===4&&d>10||grade>=5&&d>12)flag("fraction-range","Check grade-specific fraction range");
 }
 if(fractions.length===2&&/[+−]|subtract|add/i.test(text)){
 const a=fractions[0][1],b=fractions[1][1];
 if(grade===4&&a!==b||grade===5&&a%b!==0&&b%a!==0)flag("fraction-operation","Check denominator relationship");
 }
 const nonMoney=text.replace(/(?:EC\s*)?\$\s*\d+(?:[ ,]\d{3})*(?:\.\d+)?/gi,"");
 for(const m of nonMoney.matchAll(/\b\d+\.(\d+)\b/g))if(grade<4||m[1].length>(grade===4?1:2))flag("decimal-precision","Check decimal precision for grade");
 const arithmetic=text.match(/^\s*(\d+(?: \d{3})*)\s*([+−×÷*-])\s*(\d+(?: \d{3})*)\s*=\s*\?\s*$/);
 if(arithmetic){const a=+arithmetic[1].replace(/ /g,""),b=+arithmetic[3].replace(/ /g,""),op=arithmetic[2];
 if(grade<2&&/[×÷*]/.test(op))flag("early-operation","Check symbolic operation introduction");
 if(grade===0&&op==="+"&&a+b>9)flag("kindergarten-total","Check content versus performance limit");
 if(grade===4&&op==="÷"&&b>9)flag("division-limit","Check divisor digits");
 if(grade===5&&/[×*]/.test(op)&&Math.max(a,b)>99)flag("multiplication-limit","Check factor digits");
 }
 if(grade<=1&&/\b(multiply|divide|quotient|product)\b|[×÷]/i.test(text))flag("operation-vocabulary","Check early operation terminology");
 if(grade===2&&/[×*]/.test(text)&&!/\b(groups of|sets of|times|repeated addition)\b/i.test(text))flag("repeated-addition","Check Grade 2 multiplication phrasing");
 const limits=[12,100,100,999,10000,100000,1000000];
 if(q.strand==="number"||q.strand==="NS"){for(const m of nonMoney.matchAll(/\b\d+(?:[ ,]\d{3})*\b/g))if(+m[0].replace(/[ ,]/g,"")>limits[grade])flag("number-magnitude","Candidate magnitude exceeded; verify skill-specific standard");}
 if(grade<=1&&/\b(angle|degree|protractor)s?\b/i.test(text)||grade===3&&/\b(acute|obtuse|reflex)\b/i.test(text)||grade===4&&/\bprotractor\b/i.test(text))flag("geometry-introduction","Check geometry progression");
 if(grade===5&&/\bprotractor\b/i.test(text)&&[...text.matchAll(/(\d+)\s*°/g)].some(m=>+m[1]%10))flag("angle-precision","Check protractor precision");
 const units=[[],[],["metre","kilogram","litre"],["centimetre","gram"],["millilitre"],["millimetre","kilometre"],["inch","yard","gallon","pound"]];
 for(let g=grade+1;g<units.length;g++)for(const u of units[g])if(new RegExp("\\b"+u+"s?\\b","i").test(text))flag("measurement-unit","Check introduction of "+u);
 const money=[.10,20,20,50,100,1000,10000];
 const meta=require('./learning-codes.json')[q.standard];
 const violation=(code,message)=>out.push({severity:'error',code,message});
 if(q.standard&&q.skill&&!meta)violation('unknown-code','Use a published performance code');
 if(meta?.maxTotal&&q.skill==='OS'&&grade===0&&/\b\d+\s*\+\s*\d+/.test(text)){
  const a=text.match(/(\d+)\s*\+\s*(\d+)/);
  if(+a[1]+ +a[2]>meta.maxTotal)violation('total-over-limit','Use totals through nine');
 }
 if(grade===2&&q.skill==='OS'){
  const m=text.match(/(\d{2})\s*[−-]\s*(\d+)/);
  if(m&&+m[1]%10<+m[2]%10)violation('regrouping','Check Grade 2 subtraction');
 }
 if(grade===2&&q.skill==='PS'&&/pentagon|hexagon|octagon/i.test(text))violation('early-polygon','Select a Grade 2 shape');
 if(grade<6&&q.skill==='DS'&&/reflect|y\s*=\s*x/i.test(text))violation('reflection','Check transformation progression');
 if(grade===4&&['DR','DI'].includes(q.skill)&&/each (?:■|block|square) (?:stands for|represents) (?:[2-9]|\d{2})/i.test(text))violation('graph-scale','Use a one-to-one graph');
 if(grade>=3&&q.skill==='UT'&&/what day is tomorrow/i.test(text))violation('time-demand','Use a schedule or duration');
 if(q.standard==='MT.4.NS.OS.5'&&!/fraction|halves|quarters|eighths|\d\/\d/i.test(text))flag('equivalence','Check the fraction learning objective');
 if(q.standard==='MT.4.NS.PR.5'&&!/odd|even/i.test(text))flag('parity','Check the odd and even investigation');
 if(['Analyse','Evaluate','Analyzing','Evaluating'].includes(q.bloomLevel)&&!/(?:reason|explain|missing|why|compare|mistake|error|justify|trend|graph|claim|method|rule|pattern|gap|continues|□|relationship|next term|effect of|consecutive vertices)/i.test(text))flag('demand','Confirm the reasoning required');
 const unitsShort={cm:3,mm:5,km:5,kg:2,g:3,mL:4,ml:4,L:2,m:2};
 for(const m of text.matchAll(/(?:^|\b|(?<=\d))(cm|mm|km|kg|g|mL|ml|L|m)\b/g)){
   if(grade<unitsShort[m[1]]&&q.strand!=='geometry')flag('measurement-unit','Unit beyond grade range');
 }
 if(grade===0&&(/\b(?:half|tally|vertices|cone|edges)\b/i.test(text)||/\d+\s*\+\s*\d+\s*\+/.test(text)))violation('early-concept','Check Kindergarten vocabulary or operation');
 if(grade===0&&(q.skill==='MW'||/¢|cents?|\$/i.test(text))&&(/\$|change|pay|buy|cost|total|[+−]/i.test(text)||[...text.matchAll(/(\d+)\s*(?:¢|cents?)/gi)].some(m=>![5,10].includes(+m[1]))))violation('kindergarten-money','Recognise 5¢ and 10¢ only');
 if(grade===1&&/25\s*(¢|cents?)/i.test(text))violation('coin-grade','Use Grade 1 denominations');
 if(grade===2&&q.skill==='MC'&&/cups?/i.test(text))violation('capacity-unit','Use litres');
 if(meta?.minutes&&(q.clock&&!meta.minutes.includes(q.clock[1])||[...text.matchAll(/\d+:(\d\d)/g)].some(m=>!meta.minutes.includes(+m[1]))))violation('time-interval','Clock precision beyond grade');
 if(grade===0&&q.strand==='data'&&(q.model?.match(/●/g)||[]).length>10)violation('data-size','Use ten or fewer objects');
 if(grade<6&&q.skill==='PR'&&/\d+\s*:\s*\d+/.test(text))violation('ratio-grade','No formal ratios before Grade 6');
 if(/ones digit|tens digit|place value/i.test(text)&&['MT.2.NS.UN.7','MT.4.NS.UN.6','MT.5.NS.UN.6'].includes(q.standard))violation('place-value-code','Mismatch between place value and code');
 if(q.standard==='MT.6.UM.MA.1'&&!/triangle/i.test(text))violation('triangle-code','Check right triangle reference');
 if(/^MT\.6\.NS\.OS\.[56789]$/.test(q.standard)&&!/[/.]\d|fraction|tenths?|hundredths?/i.test(text))violation('operation-code','Check decimal or fraction reference');
 for(const m of text.matchAll(/(\d+)\s*(?:¢|cents?)/gi))if(+m[1]>100*money[grade])flag('money-limit','Amount exceeds operations ceiling');

 for(const m of text.matchAll(/(?:EC\s*)?\$\s*(\d+(?:[ ,]\d{3})*(?:\.\d+)?)/gi))if(money[grade]!=null&&+m[1].replace(/[ ,]/g,"")>money[grade])flag("money-limit","Check purchase, change or recognition limit");
 for(const m of text.matchAll(/\b(?:each symbol represents|scale of|each picture represents)\s+(\d+)/gi)){const n=+m[1];if(grade<=1&&n!==1||grade===3&&![1,2,5,10].includes(n))flag("graph-scale","Check graph scale");}
 if(grade<5&&/\bline graph\b/i.test(text))flag("graph-type","Check graph introduction");
 if(grade<6&&/\b[a-z]\s*=\s*\d|\bfind\s+[a-z]\b/i.test(text))flag("symbolic-algebra","Check symbolic equation progression");
 const vocab=[["add","subtract","multiply","divide","equals","sum","difference"],["multiply","divide","product","quotient","fraction","decimal"],["multiply","product","fraction","decimal","percent"],["decimal","percent","ratio","algebra"],["percent","ratio","proportion","algebra","exponent"],["ratio","proportion","algebra","integer","negative"],["exponent","square root","cube root","Pythagoras"]];
 for(const term of vocab[grade])if(new RegExp("\\b"+term+"\\b","i").test(text))flag("vocabulary-"+term.replace(/ /g,"-"),"Check grade vocabulary: "+term);
 return out;
}
module.exports={review};
