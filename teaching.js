// Public practice uses the displayed options. Formal review supplies only released working.
(function(root){
'use strict';
const lessons={
 UN:['Read the number one place at a time. What is each digit worth?','In 352, the 5 means 5 tens. 300 + 50 + 2 = 352.'],
 OS:['Identify the whole and its parts. What is missing?','For 13 shells with 5 hidden, 13 − 5 = 8 are visible. Check by adding 8 + 5 = 13.'],
 PR:['How many equal parts make the whole? How many are being used?','For ¾ of 12, divide 12 by 4 to get 3 in one part. Three parts give 3 × 3 = 9.'],
 NP:['Compare two steps. Does the same change work again?','5, 8, 11, □ goes up by 3. Add 3 to 11 to get 14. Check by counting back 3.'],
 LM:['Read both ends in the same unit. Count the spaces between marks.','A ribbon from 2 cm to 9 cm spans 9 − 2 = 7 cm.'],
 MC:['Read the container labels. Use the same unit before comparing amounts.','1 L holds 1 000 mL. Pour out 300 mL and 1 000 − 300 = 700 mL remain.'],
 MM:['Compare the masses in one unit. Which is heavier?','1 kg = 1 000 g. A 750 g bag is 1 000 − 750 = 250 g lighter than 1 kg.'],
 UT:['Separate the hours from the minutes. What does the minute hand show?','At 3:30 the long hand points to 6. Six groups of 5 minutes make 30 minutes.'],
 MW:['Is the question asking for the cost or the change? Count in one unit.','Pay EC$2 for a 75¢ snack. 200¢ − 75¢ = 125¢, or EC$1.25 change.'],
 PL:['Trace each line. Where does it stop? Which lines meet?','A segment has two endpoints. A ray starts at one endpoint and continues in one direction.'],
 UA:['Compare the opening with a square corner. Is it smaller, equal or larger?','A right angle is 90°. A 60° angle is smaller, so it is acute.'],
 PS:['Trace the outline and count each side and corner once.','A triangle has 3 straight sides and 3 corners. Turning it leaves both counts unchanged.'],
 SS:['Picture turning the solid. Count hidden faces and edges too.','A cube has a top, a bottom and four side faces. That makes 6 faces.'],
 DS:['Mark your starting direction. Trace each turn in order.','Facing north, a quarter turn right points east. One more quarter turn right points south.'],
 DC:['Sort the responses into groups. Give each response exactly one mark.','Two mango votes and three pear votes give 2 + 3 = 5 marks. Check against the number of voters.'],
 DR:['Read the labels and the key. What does a single symbol stand for?','If one square means 2 votes, then 4 squares represent 4 × 2 = 8 votes.'],
 DI:['Read the values for the named groups. Does the question ask for a total or a difference?','If 7 walk and 4 ride, 7 + 4 = 11 travel altogether. The difference is 7 − 4 = 3.'],
 MA:['Are you covering the inside or measuring the boundary?','A 3 cm by 4 cm mat covers 3 × 4 = 12 cm². Its boundary measures 3 + 4 + 3 + 4 = 14 cm.']
};
const topicLessons=[
 [/working backwards|reverse operations|balancing totals/i,'Start at the final value. Undo the last operation first.','If doubling and then adding 3 gives 17, subtract 3 to get 14. Halve 14 to recover 7.'],
 [/inverse fractions/i,'Divide the known amount by the number of parts it represents.','If 3/5 is 12, one fifth is 12 ÷ 3 = 4. Five fifths make 5 × 4 = 20.'],
 [/combinations/i,'Fix the first choice and list every possible second choice.','Each of 3 shirts goes with 2 shorts. There are 3 × 2 = 6 outfits.'],
 [/overlapping groups/i,'Which responses were counted in both groups?','If 6 like cricket and 5 like football, with 2 in both groups, count 6 + 5 − 2 = 9 different people.'],
 [/profit/i,'Compare what was paid with the selling price.','Buy for EC$7 and sell for EC$10. The profit is EC$10 − EC$7 = EC$3.'],
 [/comparing offers/i,'Find the price of one item for each offer.','Three for EC$9 costs EC$3 each. Two for EC$8 costs EC$4 each.'],
 [/consecutive/i,'Write neighbouring numbers with the required gap.','Three consecutive whole numbers totalling 18 have middle number 18 ÷ 3 = 6. They are 5, 6 and 7.'],
 [/triangle inequality/i,'Compare the two shorter lengths together with the longest length.','Lengths 2, 3 and 6 cannot close a triangle because 2 + 3 is less than 6.'],
 [/tiling/i,'Look where the corners meet. Can they make a complete turn?','Four square corners meet without a gap because 4 × 90° = 360°.'],
 [/shared edges/i,'Trace just the outside. A shared edge was counted twice.','Two unit squares have 8 sides in all. Join them along one side and the outside has 8 − 2 = 6 unit lengths.'],
 [/nets/i,'Imagine folding one face at a time. Would any faces overlap?','A cube needs 6 squares. Four can wrap around the sides and two close the top and bottom.'],
 [/missing votes|missing frequency|correcting records/i,'Add the known counts and compare them with the total.','For 20 votes with 9 and 6 recorded, 9 + 6 = 15 are known. The missing count is 20 − 15 = 5.'],
 [/estimati/i,'Round to nearby friendly values. Is the result reasonable?','For 49 × 21, try 50 × 20 = 1 000 as a first estimate.'],
 [/alternating/i,'Look for two changes that take turns.','In 2, 5, 4, 7, 6, the changes are +3, −1, +3, −1. Add 3 next to get 9.'],
 [/^factors$/i,'Look for pairs of numbers whose product is the target.','For 12, the pairs are 1 × 12, 2 × 6 and 3 × 4.'],
 [/multiples|time cycles/i,'List repeated jumps until the required values meet.','Jumps of 3 land on 3, 6, 9, 12. Jumps of 4 land on 4, 8, 12. Both reach 12.']
];
const special=[
 [/L-shaped/i,'Find the area of the full rectangle. Which piece is missing?','From a 5 by 4 rectangle, remove a 2 by 3 corner. The remaining area is 20 − 6 = 14 square units.'],
 [/kilometre|\bkm\b/i,'A kilometre is 1 000 metres. Are you changing to larger or smaller units?','2 km means 2 groups of 1 000 m, so 2 km = 2 000 m.'],
 [/coin|cents/i,'Read the value on each coin. How many cents is it worth?','Two 10¢ coins are worth 10¢ + 10¢ = 20¢.'],
 [/dimension.*(?:point|line|plane)/i,'Can you measure length, width or neither?','A point marks a position. A line has one dimension, length. A plane has two dimensions.'],
 [/solve n|find n\b/i,'Undo the operation. Then put your number back in the equation.','For n + 4 = 10, subtract 4 to get 6. Check that 6 + 4 = 10.'],

 [/y\s*=\s*x/i,'Reflecting across y = x swaps the two coordinates.','The point (2, 5) moves to (5, 2). Swap again to check that you get back to (2, 5).'],
 [/\(\d+,\s*\d+\)|grid lines/i,'Track the horizontal and vertical moves separately.','Moving from (2, 3) to (5, 4) takes 3 steps right and 1 up, for 4 steps along grid lines.'],
 [/left of|right of|is on the (left|right)|in the middle/i,'Point to the middle item. Look at what is beside it.','In the row A B C, A is left of B and C is right of B.'],
 [/each.*(?:stands for|represents).*(?:votes|items)|blocks.*votes/i,'Check the key before counting symbols.','If one block means 5 votes, then 3 blocks stand for 3 × 5 = 15 votes. Divide 15 by 5 to check.'],
 [/hour.*min|\bh\s*\d+\s*min/i,'Each whole hour is 60 minutes. Count the extra minutes separately.','For 2 h 10 min, count 2 × 60 = 120 minutes, then add 10 to get 130 minutes.'],
 [/factor pairs|missing factor/i,'Use division to undo multiplication.','In 6 × □ = 42, divide 42 by 6 to get 7. Check with 6 × 7 = 42.'],
 [/half.*turn|quarter.*turn.*degree/i,'Start with 360° for one full turn.','Half a turn is 360° ÷ 2 = 180°. Halve again for a quarter turn of 90°.'],
 [/which number matches the word|number word/i,'Say the word aloud as you count. Match it to the last number you said.','Count ● ● ● as one, two, three. The word three matches 3.'],

 [/\b(?:volume|cubic)\b/i,'How many cubes fit in one layer? How many layers are there?','A 3 by 2 layer has 6 cubes. Four layers give 6 × 4 = 24 cubes.'],
 [/area.*(?:rectangle|square)|(?:rectangle|square).*area/i,'Find the length and width in the same unit.','A rectangle 4 cm by 5 cm has 4 rows of 5 squares. Its area is 20 cm².'],
 [/how many.*(?:corner|vert)|corners.*dots/i,'Count the corners once each. Which are marked already?','A square has 4 corners. If 1 is marked, 4 − 1 = 3 remain.'],
 [/angles?.*(?:turn|degrees)|turn.*degrees/i,'A full turn is 360°. What fraction of a turn do you need?','A quarter turn is 360° ÷ 4 = 90°.'],
 [/place value|digit.*worth|hundreds.*tens/i,'Read the digit together with its place.','In 425, the 2 means 2 tens. That is 20.'],
 [/equal groups|groups of|rows of|each pack/i,'Find the number in one group and count the groups.','Four packs with 3 pencils each give 4 × 3 = 12 pencils.'],
 [/fraction of|fraction.*shaded/i,'Count all equal parts first. Then count the parts you want.','With 3 shaded parts out of 8 equal parts, the shaded fraction is 3/8.'],
 [/more than|fewer than|greatest measure|longer than|larger in capacity|heavier than/i,'Put the values in order. Which are larger and which are smaller?','In 4, 7, 9 the middle number is 7. It is greater than 4 and less than 9.'],

 [/mean\b|average/i,'Add all the values. How many values share that total?','For 3, 5 and 7, the total is 15. Divide by 3 to get a mean of 5.'],
 [/\bmedian\b/i,'Put the values in order and find the middle.','For 8, 2, 4, order them as 2, 4, 8. The median is 4. For two middle values, take their mean.'],
 [/\bmode\b|most often/i,'Tally how often each value appears.','In 2, 5, 5, 7 the value 5 occurs twice. It is the mode.'],
 [/\brange\b/i,'Find the largest and smallest values. How far apart are they?','For 4, 9 and 6, the range is 9 − 4 = 5.'],
 [/probability|likely|chance/i,'Which outcomes are possible? Count equally likely outcomes.','With 2 red and 3 blue beads, 2 of the 5 beads are red. The chance of red is 2/5.'],
 [/tall(y|ies)/i,'Count each complete tally group as five. Add the loose marks.','Two groups of five and three loose marks give 5 + 5 + 3 = 13.'],
 [/perimeter|around the edge/i,'Trace the outside once. Which side lengths must you add?','For a 6 m by 2 m garden, add 6 + 2 + 6 + 2 = 16 m.'],
 [/area.*triangle|triangle.*area/i,'Find the base and the perpendicular height.','Half of a 6 cm by 4 cm rectangle is a triangle of area 6 × 4 ÷ 2 = 12 cm².'],
 [/symmetr|reflect/i,'Imagine folding along the line. Do matching points meet?','A point 2 squares left of a vertical mirror line lands 2 squares right at the same height.'],
 [/coordinate|horizontal move|vertical move/i,'Read the horizontal position first, then the vertical position.','From (2, 3), move 4 right and 1 up. The new point is (2 + 4, 3 + 1) = (6, 4).'],
 [/midpoint/i,'Split the distance into two equal parts.','Halfway from 4 to 12 is 4 + (12 − 4) ÷ 2 = 8. Each end is 4 away.'],
 [/parallel|perpendicular/i,'Would the lines meet if extended? If so, what angle would they make?','Opposite sides of a square are parallel. Neighbouring sides meet at 90° and are perpendicular.'],
 [/straight angle|straight line.*angle|angles?.*straight/i,'The angles along one side of a straight line add to 180°.','If one angle is 65°, the other is 180° − 65° = 115°.'],
 [/elapsed|timetable|how long.*(?:hour|minute)|\bh\s*\d+\s*min/i,'Count to the next hour, then count the remaining minutes.','From 2:45 to 3:10, count 15 minutes to 3:00 and 10 more. That makes 25 minutes.'],
 [/equivalent fraction|fraction equals/i,'What can you multiply both parts of the fraction by?','Multiply the top and bottom of 2/3 by 2. The equal fraction is 4/6.'],
 [/ratio|proportion/i,'Find the value of one part before scaling up.','In the ratio 2 to 3 there are 5 parts. For 20 items, each part is 4. The groups contain 8 and 12.'],
 [/percent|per cent|%/i,'Think of the whole as 100 equal parts.','10% of 60 is 6. Double 6 to get 20% of 60, which is 12.'],
 [/hundredths|tenths|decimal/i,'Read the digits after the decimal point in order.','0.36 has 3 tenths and 6 hundredths. That makes 36 hundredths.'],
 [/\bHCF\b|common factor/i,'List the factors of each number and compare the lists.','Factors of 6 are 1, 2, 3, 6. Factors of 8 are 1, 2, 4, 8. The greatest shared factor is 2.'],
 [/\bLCM\b|common multiple/i,'Skip-count until the two lists meet.','Multiples of 4 begin 4, 8, 12. Multiples of 6 begin 6, 12. The first shared positive multiple is 12.'],
 [/round.*nearest/i,'Look one place to the right of the rounding place.','To round 47 to tens, the ones digit is 7. It is closer to 50 than to 40.'],
 [/remainder/i,'Make as many full groups as possible. What is left?','14 ÷ 4 gives 3 groups with 2 left. Check with 3 × 4 + 2 = 14.'],
 [/ascending|descending/i,'Should the numbers get larger or smaller? Compare the highest place first.','In descending order, 62 comes before 59 because 6 tens is more than 5 tens.'],
 [/closest|nearest value/i,'Find the distance from each choice to the target.','From 20, the gap to 17 is 3 and the gap to 22 is 2. So 22 is closer.']
];
function strategy(q){
 const prompt=String(q.question||q.prompt||'').split('\n')[0];
 const skill=q.skill||q.substrand||({clock:'UT',shapes:'PS',geoboard:'PS',money:'MW',fractions:'PR',pieces:'UN',line:'NP',products:'OS',frames:'DC',rack:'DC',chart:'UN'})[q.tool];
 if(/^[K12]$/.test(q.grade)&&/count|how many|tall|matches|more|fewer/i.test(prompt)&&['UN','DC','DR','DI'].includes(skill))
  return ['Touch each item in the named group once. Say one number for each touch.','● ● ● and ● ● make 3 + 2 = 5. Count again from the other end to check.'];
 if(skill==='DS'&&q.model&&!/turn|north|south|east|west|grid|\(/i.test(prompt))return ['Read the row from left to right. Locate the named item first.','In A B C, A is first, B is in the middle and C is last.'];
 if(skill==='NP'&&/[◆♥●▲]/.test(q.model))return ['Find the shortest group of shapes that repeats.','In ▲ ● ▲ ● □ ●, each pair starts with ▲. The missing shape is ▲.'];
 const topic=q.topic||'';
 const rule=topicLessons.find(([re])=>re.test(topic))||special.find(([re])=>re.test(prompt));
 if(!rule&&!lessons[skill]){
  const category=[[/clock|time|elapsed|days/i,'UT'],[/mass|weigh/i,'MM'],[/capacity|litre/i,'MC'],[/money|change|cost|price/i,'MW'],[/conversion|length/i,'LM'],[/turn|direction/i,'DS'],[/chart|scale|frequency|survey/i,'DR'],[/fraction|ratio/i,'PR'],[/group|operation|quantity|remainder/i,'OS'],[/solid|packing/i,'SS'],[/decimal|place value/i,'UN'],[/number line/i,'NP'],[/shape|polygon|geometry/i,'PS'],[/angle/i,'UA']];
  const match=category.find(([re])=>re.test(topic));
  if(match)return lessons[match[1]];
 }
 if(rule)return rule.slice(1);
 if(skill==='OS'||skill==='UN'||!skill){
  if(/÷|share equally|divide/i.test(prompt))return ['How many equal groups are there?','Share 12 between 3 groups. Each gets 4 because 3 × 4 = 12.'];
  if(/×|multiply|rows of|times as/i.test(prompt))return ['How many groups are there? How many in each?','3 rows of 4 give 4 + 4 + 4 = 12. That is 3 × 4.'];
 }

 return lessons[skill]||['Underline what you need to find. Which facts in the question help?','For a missing part, put the parts back together. If 8 is the total and 3 is known, 8 − 3 = 5 and 3 + 5 = 8.'];
}

const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const num=x=>Number(String(x).replace(/\s/g,''));
function calculate(q,answer){
 const stem=String(q.question||q.prompt||'').split('\n')[0];

 const rows=String(q.model||'').split('\n').map(line=>line.match(/^(.+?)\s+(\d+)\s+([A-Za-z]+)$/));
 if(rows.length>=2&&rows.every(r=>r&&r[3]===rows[0][3])&&['LM','MM','MC'].includes(q.skill)){
  const sorted=rows.sort((a,b)=>a[2]-b[2]);
  if(sorted.at(-1)[1]===answer&&sorted.at(-1)[2]!==sorted.at(-2)[2]&&/greatest measure/.test(q.explanation))
   return 'The units match. Order the measurements from smallest to largest. '+sorted.map(r=>r[1]+' '+r[2]+' '+r[3]).join(' → ')+'. '+answer+' has the largest measurement.';
 }
 const angle=stem.match(/(\d+)°/);
 if(q.skill==='UA'&&angle&&/type of angle/i.test(stem)){
  const n=+angle[1],kind=n>0&&n<90?'acute':n===90?'right':n>90&&n<180?'obtuse':'';
  if(kind&&String(answer).toLowerCase().startsWith(kind))return 'Use a square corner as a 90° guide. '+n+'° '+(n===90?'matches a square corner':n<90?'is smaller than 90°':'is greater than 90° but smaller than 180°')+'. That makes it a'+(kind==='right'?' ':'n ')+kind+' angle.';
 }
 const compass=stem.match(/faces (north|east|south|west).*?(quarter turn right|quarter turn left|half turn|whole turn)/i);
 if(compass){
  const dirs=['north','east','south','west'],turn=compass[2].toLowerCase(),start=dirs.indexOf(compass[1].toLowerCase());
  const steps=turn.includes('half')?2:turn.includes('whole')?4:1;
  const path=Array.from({length:steps+1},(_,i)=>dirs[(start+(turn.includes('left')?-i:i)+4)%4]);
  if(path.at(-1)===String(answer).toLowerCase())return 'Point '+path[0]+'. Trace one quarter turn at a time '+(turn.includes('left')?'to the left':'to the right')+'. '+path.join(' → ')+'. You finish facing '+path.at(-1)+'.';
 }
 const fractions=stem.match(/^Add (\d+)\/(\d+) and (\d+)\/(\d+)/i);
 if(fractions&&fractions[2]===fractions[4]&&answer===String(+fractions[1]+ +fractions[3])+'/'+fractions[2])
  return 'The pieces are the same size, so keep the denominator '+fractions[2]+'. Add the counts of pieces. '+fractions[1]+' + '+fractions[3]+' = '+(+fractions[1]+ +fractions[3])+'. Together they make '+answer+'.';
 const value=num(String(answer).replace(/\s*(?:°|cm²|m²|cm|kg|mL|L|g|min|minutes|votes|m|cents|¢)$/i,''));
 if(!Number.isFinite(value))return '';

 const solve=stem.match(/^Solve n \+ (\d+) = (\d+)/i);
 if(solve&&solve[2]-solve[1]===value)return 'Undo the addition. '+solve[2]+' − '+solve[1]+' = '+value+'. Check by replacing n. '+value+' + '+solve[1]+' = '+solve[2]+'.';
 const next=stem.match(/next in (\d+), (\d+), (\d+)/i);
 if(next&&next[2]-next[1]===next[3]-next[2]&&value-Number(next[3])===next[2]-next[1]&&value>Number(next[3]))return 'Find the jump. '+next[2]+' − '+next[1]+' = '+(next[2]-next[1])+'. Add the same amount again. '+next[3]+' + '+(next[2]-next[1])+' = '+value+'.';
 const pct=stem.match(/(\d+)% (?:tax|discount) on EC\$(\d+)/i)||stem.match(/interest on EC\$(\d+) at (\d+)% per year/i)?.reverse();
 if(pct&&/one year|tax|discount/i.test(stem)){
  const [rate,price]=/interest/i.test(stem)?[pct[0],pct[1]]:[pct[1],pct[2]];
  if(rate*price/100===value)return 'Find 1% by dividing EC$'+price+' by 100. That gives EC$'+price/100+'. Multiply by '+rate+' to get '+rate+'%. '+rate+' × '+price/100+' = EC$'+value+'.';
 }
 if(q.skill==='UA'&&angle&&/complete a full turn/.test(stem)&&360-angle[1]===value)return 'One full turn is 360°. Subtract the angle already turned. 360° − '+angle[1]+'° = '+value+'°. Check that both angles together make 360°.';
 if(q.skill==='UA'&&angle&&/two equal parts/.test(stem)&&angle[1]/2===value)return 'Two equal parts each have half the opening. '+angle[1]+'° ÷ 2 = '+value+'°. Check by adding '+value+'° + '+value+'°.';
 const quarter=stem.match(/(\d+) (?:clockwise )?quarter turns/i);
 if(quarter&&quarter[1]*90===value)return 'A quarter of 360° is 90°. Count '+quarter[1]+' quarter turns. '+quarter[1]+' × 90° = '+value+'°.';
 const groups=stem.match(/two equal amounts and an extra (\d+) \w+ make (\d+)/i);
 if(groups&&(groups[2]-groups[1])/2===value)return 'Remove the extra amount first. '+groups[2]+' − '+groups[1]+' = '+(groups[2]-groups[1])+'. Divide the rest into two equal amounts. '+(groups[2]-groups[1])+' ÷ 2 = '+value+'.';
 const parts=String(q.model||'').trim().split(/\s{2,}/);
 if(['NP','UN'].includes(q.skill)&&parts.length>=3&&parts.every(t=>t==='□'||/^\d[\d ]*$/.test(t))){
  const at=parts.indexOf('□');
  const a=parts.map(t=>t==='□'?value:num(t));
  const d=a[1]-a[0];
  if(d&&a.every((v,i)=>v===a[0]+i*d)&&(at>=0||Math.abs(d)===value&&/each time|step size/i.test(stem))){
   const k=at>0?at:1;
   return 'The numbers '+(d>0?'increase':'decrease')+' by '+fmt(Math.abs(d))+' each time. '+fmt(a[k-1])+(d>0?' + ':' − ')+fmt(Math.abs(d))+' = '+fmt(a[k])+'. Check the row together. '+a.map(fmt).join(' → ')+'.';
  }
 }
 if(parts.length>=3&&parts.every(x=>/^\d+$/.test(x))&&q.skill==='DI'){
  const values=parts.map(Number).sort((x,y)=>x-y),total=values.reduce((x,y)=>x+y,0);
  const mid=Math.floor(values.length/2);
  if(/median/i.test(stem)&&values.length%2&&values[mid]===value)return 'Put the scores in order. '+values.join(' → ')+'. Cross out one at each end until only the middle score, '+value+', remains.';
  if(/mean|average/i.test(stem)&&total/values.length===value)return 'Add the scores. '+values.join(' + ')+' = '+total+'. Share the total equally. '+total+' ÷ '+values.length+' = '+value+'.';
  if(/range/i.test(stem)&&values.at(-1)-values[0]===value)return 'In order, the scores are '+values.join(', ')+'. Subtract the smallest from the largest. '+values.at(-1)+' − '+values[0]+' = '+value+'.';
 }
 const corners=String(q.explanation||'').match(/Start with (\d+) corners and subtract/i);
 if(corners&&value>0&&value<+corners[1]){
  const marked=+corners[1]-value;
  if(new RegExp('\\b'+marked+' dots?\\b').test(stem))return 'There are '+corners[1]+' corners. '+marked+' already marked. '+corners[1]+' − '+marked+' = '+value+' still to mark. Check by adding '+marked+' + '+value+' = '+corners[1]+'.';
 }
 const xy=stem.match(/from \((\d+),\s*(\d+)\) to \((\d+),\s*(\d+)\).*grid lines/i);
 if(xy){
  const dx=Math.abs(xy[3]-xy[1]),dy=Math.abs(xy[4]-xy[2]);
  if(dx+dy===value)return 'Count the horizontal distance from '+xy[1]+' to '+xy[3]+', then the vertical distance from '+xy[2]+' to '+xy[4]+'. Add the distances. '+dx+' + '+dy+' = '+value+' steps.';
 }
 const clock=stem.match(/(\d+)\s*h\s*(\d+)\s*min/i);
 if(clock&&clock[1]*60+Number(clock[2])===value)return 'Each hour has 60 minutes. '+clock[1]+' × 60 = '+clock[1]*60+'. Add the extra minutes. '+clock[1]*60+' + '+clock[2]+' = '+value+' minutes.';
 let m=stem.match(/(\d+)\/(\d+) of (\d+)/i);
 if(m&&+m[2]&&m[3]%m[2]===0&&m[3]/m[2]*m[1]===value)
  return 'One equal share is '+m[3]+' ÷ '+m[2]+' = '+m[3]/m[2]+'. Take '+m[1]+' such shares. '+m[1]+' × '+m[3]/m[2]+' = '+fmt(value)+'.';
 m=stem.match(/(\d+)% of (\d+)/i);
 if(m&&+m[1]*m[2]/100===value)return m[1]+'% means '+m[1]+' out of 100. Multiply '+m[2]+' by '+m[1]+' and divide by 100. '+fmt(m[2]*m[1])+' ÷ 100 = '+fmt(value)+'.';
 m=stem.match(/each .*?stands for (\d+) votes.*?(\d+) blocks/i);
 if(m&&m[1]*m[2]===value)return 'Count '+m[2]+' blocks. Each block represents '+m[1]+' votes. '+m[2]+' × '+m[1]+' = '+value+' votes.';
 m=stem.match(/square (?:of |with )?side (?:length )?(\d+)/i);
 if(m&&/area/i.test(stem)&&m[1]*m[1]===value)return 'A square has equal sides. Count '+m[1]+' rows of '+m[1]+' squares. '+m[1]+' × '+m[1]+' = '+fmt(value)+' square units.';
 m=stem.match(/(\d+)°/);
 if(m&&q.skill==='UA'&&+m[1]/2===value&&/half|bisect/i.test(stem))return 'Split the angle into two equal angles. '+m[1]+'° ÷ 2 = '+value+'°. Check by adding '+value+'° + '+value+'° = '+m[1]+'°.';
 m=String(q.explanation||'').match(/^(\d[\d ]*?)\s*([+×÷−-])\s*(\d[\d ]*?)\s*=\s*(\d[\d ]*)[.]?$/);
 if(m&&num(m[4])===value){
  const a=num(m[1]),b=num(m[3]),op=m[2];
  if(op==='+'&&a+b===value)return 'Combine the parts. '+q.explanation+' Check by taking one part away. '+fmt(value)+' − '+fmt(b)+' = '+fmt(a)+'.';
  if(/[−-]/.test(op)&&a-b===value)return 'Find the difference. '+q.explanation+' Add back to check. '+fmt(value)+' + '+fmt(b)+' = '+fmt(a)+'.';
  if(op==='×'&&a*b===value&&a)return 'Think of '+fmt(a)+' groups of '+fmt(b)+'. '+q.explanation+' Check by dividing. '+fmt(value)+' ÷ '+fmt(a)+' = '+fmt(b)+'.';
  if(op==='÷'&&a/b===value)return 'Split '+fmt(a)+' into '+fmt(b)+' equal groups. '+q.explanation+' Multiply to check. '+fmt(value)+' × '+fmt(b)+' = '+fmt(a)+'.';
 }
 return '';
}
function explain(q,working=q.explanation,selected,review=false){
 const [hint,example]=strategy(q);
 const answer=review?null:q.options?.[q.answer];
 const steps=answer==null?'':calculate(q,answer);
 const reason=String(working||'').trim();
 const lines=['Let’s solve it together!'];
 if(selected!=null&&selected!==answer)lines.push('You chose '+selected+'.');
 if(steps)lines.push(steps);
 else{
  if(!hint.startsWith('Underline')||!reason)lines.push(hint,'Practice example — '+example);
  else lines.push('Read the working below. Which part of the question gives you each fact?');
  if(reason)lines.push('In this question — '+reason);
 }
 if(answer!=null)lines.push('Correct answer — '+answer);
 return lines.join('\n\n');
}
root.MQTeaching={strategy,calculate,explain};
})(typeof window==='undefined'?module.exports:window);
