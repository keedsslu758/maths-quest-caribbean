// Keep the full teacher prompt in the bank. Shorten only the pupil-facing copy.
function infantQuestion(q){
 if(!['K','1','2'].includes(q.grade))return q;
 const suffix=q.model?'\n'+q.model:'';
 const text=(q.model?q.question.slice(0,-q.model.length):q.question).trim();
 const core=text.split(/\s+(?:Compare “|Look at |\w+ (?:says|chose|thinks it is) “|Could it be “|Which explanation stands)/)[0];
 const rules=[
 [/^Each ■ stands for 1 vote\. /,''],
 [/^\w+ records one vote per pupil\. /,''],
 [/^Which number should label the total votes for (.*) and (.*)\?/,'How many votes for $1 and $2 together?'],
 [/^Match the label to the coin.*/,'Which label matches the coin?'],
 [/^(?:Find|What is) the value of the coin on the left.*/,'How much is the left coin worth?'],
 [/^(?:Which|What) shape has a curved edge and no corners.*/,'Which round shape has no corners?'],
 [/^Which shape has four corners and two long sides.*/,'Four corners, two long sides. Which shape?'],
 [/^Which solid resembles a toy block.*/,'Which block has six matching square faces?'],
 [/^(?:Which|What) solid has sides that meet at a tip.*/,'Which solid has a pointed top?'],
 [/^Which solid has flat faces like a long box.*/,'Which solid looks like a long box?'],
 [/^What solid has this clue\? Six Identical.*/,'Which solid has six matching faces?'],
 [/^What solid has this clue\? Flat Faces.*/,'Which solid looks like a brick?'],
 [/^\w+ marks one dot at every corner of a (\w+)\. There (?:is|are) already (\d+) .*/,'Mark each $1 corner. $2 marked. How many more?'],
 [/^If one voter switches from (\w+) to (\w+),.*/,'One leaves $1 for $2. How many stayed with $1?'],
 [/^\w+ counted a vote for (\w+) twice.*/,'One $1 vote counted twice. How can you fix it?'],
 [/^\w+ needs (\d+) responses and has (\d+).*/,'Need $1 replies. Got $2. How many more?'],
 [/^\w+ needs a row for (\d+) vote for (\w+)\. .*/,'Which bar shows $1 vote for $2?'],
 [/^(\d+) pupils chose (\w+) and (\d+) chose (\w+)\. How many votes are recorded\?/,'$1 chose $2. $3 chose $4. How many votes?'],
 [/^(\d+) pupils were asked and (\d+) replied.*/,'$1 asked. $2 replied. How many replies are missing?'],
 [/^\w+ records (\d+) votes\. Another group sends (\d+) more.*/,'$1 votes plus $2 more. How many votes now?'],
 [/^The chart is correct\. A copy shows (\d+ votes?) for (\w+).*/,'Copy shows $1 for $2. Which row needs fixing?'],
 [/^(\w+) gains (\d+) new votes\. It had (\d+) blocks?.*/,'$1 had $3 votes. Add $2. How many now?'],
 [/^(\w+) has (\d+) blocks but needs only (\d+).*/,'$1 has $2 blocks. Keep $3. How many go?'],
 [/^\w+ drew (\d+) blocks for (\d+) votes.*/,'$1 blocks for $2 votes. How many more blocks?'],
 [/^\w+ wants to list the two most popular choices.*/,'Keep the top two. Which one goes?'],
 [/^\w+ predicts (\w+) will win\. .*pass (\w+)\?/,'How many more votes for $1 to beat $2?'],
 [/^A bag of (\w+) costs (\d+) cents\. A bag of (\w+) costs (\d+) cents more.*/,'$1 cost $2¢. $3 costs $4¢ more. How much for $3?'],
 [/^The total for .* is (\d+ (?:kg|cents))\. .* accounts for (\d+ (?:kg|cents))\. What is left\?/,'Total $1. Take away $2. How much is left?'],
 [/^A fish measures (\d+) kg\. A pot measures (\d+) kg more.*/,'Fish weighs $1 kg. Pot weighs $2 kg more. Pot’s mass?'],
 [/^Two identical items together cost (\d+) cents.*/,'Two cost $1 cents. What does one cost?'],
 [/^.* must cost at least (\d+ cents)\. .*from (\d+ cents)\?/,'How much more takes $2 to $1?'],
 [/^.*clock.*\?$/i,'What time is it?'],
 [/^What time does .*Read the clock\.$/,'What time is it?'],
 [/^\w+ has (\d+) shells\. (\d+) go in a box.*/,'$1 shells. Put $2 away. How many left?'],
 [/^Which row has more dots\?/,'Which row has more?'],
 [/^Which is longer than the other two\?/,'Which is longest?'],
 [/^Which is heavier than the other two\?/,'Which is heaviest?'],
 [/^Which is larger in capacity than the other two\?/,'Which holds the most?'],
 [/^Which solid has this clue\? A Base.*|^Which solid resembles a model with triangular.*/,'Which solid has triangular sides and a tip?'],
 [/^Which solid has this clue\? (.+)\.$/,(_,s)=>'Which solid has '+s.toLowerCase()+'?'],
 [/^Which solid rolls on its side.*/,'Which solid can roll and stand upright?'],
 [/^\w+ is sorting solids\. /,''],
 [/^\w+ repeats a group of (\d+) shapes\. Which shape goes in position (\d+)\?/,'Groups of $1 repeat. Which shape goes in space $2?'],
 [/^Bead totals .*day (\d+)\?/,'Count on by equal steps. How many on day $1?'],
 [/^\w+ predicts the next term is (\d+)\..*/,'What comes next? Check $1.'],
 [/^How many equal parts .*one half\?/,'How many halves make a whole?'],
 [/^How many equal parts .*one quarter\?/,'How many quarters make a whole?'],
 [/^\w+ cuts a cake into (\d+) equal pieces.*/,'A cake has $1 equal slices. How many make it whole?'],
 [/^Share (.+) equally between (\d+) friends.*/,'$2 friends share $1 equally. What does each get?'],
 [/^Which tool can \w+ use to record one mark per (\w+) vote\?/,'Which tool records each $1 vote?'],
 [/^\w+ wants the favourite choice of the whole class.*/,'Who should vote for the class favourite?'],
 [/^\w+ needs a row for (\d+) votes for (\w+)\. .*/,'Which tally shows $1 votes for $2?'],
 [/^Which label goes with a bar of (\d+) blocks\?/,'Which row has $1 votes?'],
 [/^How many votes separate the longest and shortest bars\?/,'Most votes minus fewest votes. What is the difference?'],
 [/^Which row needs a new mark when someone else chooses (\w+)\?/,'One more vote for $1. Which row changes?'],
 [/^Which category should have (\d+) marks\?/,'Which row has $1 votes?'],
 [/^How many blocks must be added to (\w+) to match (\w+)\?/,'How many more votes for $1 to match $2?'],
 [/^\w+ has (\d+) tiles?\. Each is a (\w+)\..*/,(_,n,s)=>n==='1'?'How many corners does a '+s+' have?':n+' '+s+'s. How many corners in all?'],
 [/^\w+ turns this tile upside down.*/,'Turn the tile upside down. What shape is it?'],
 [/^\w+ marks one dot at every corner of a (\w+)\. There are already (\d+) dots.*/,'A $1 needs one dot per corner. $2 marked. How many more?'],
 [/^\w+ needs a shape with three straight sides.*/,'Which shape has three straight sides?'],
 [/^\w+ cuts a square from one corner.*/,'Cut a square diagonally. Which two shapes do you get?'],
 [/^\w+ joins two equal squares.*/,'Join two equal squares side by side. What shape forms?'],
 [/^\w+ sorts tiles by the number of sides.*/,'Which two have the same number of sides?'],
 [/^Which part of a triangle should .*three corners\?/,'What do you count to check a triangle’s corners?'],
 [/^\w+ must match this stamp.*/,'Which shape matches the stamp?'],
 [/^\w+ needs a stamp with no straight edges.*/,'Which stamp has no straight edges?'],
 [/^Which sticks can .*square\?/,'Which sticks can make a square?'],
 [/^One of (\d+) (\w+) falls out.*/,'$1 $2. One falls out. How many are left?'],
 [/^\w+ puts (\d+) (\w+) in a box of (\d+)\. .*/,'$3 spaces. $1 $2. How many empty spaces?'],
 [/^A register shows (\d+) visitors.*/,'$1 visitors now. How many before the last arrival?'],
 [/^\w+ packs (\d+) bundles of (\d+) tickets and (\d+) loose tickets.*/,'$1 packs of $2 tickets, plus $3 more. How many tickets?'],
 [/^\w+ needs a matching set of (\w+)\. .*/,'How many $1 make a matching set?'],
 [/^The jumps are equal.*/,'Equal jumps. Which number is missing?'],
 [/^Which card is missing from the descending row.*/,'Count back. Which card is missing?'],
 [/^\w+ wrote (\d+) instead of (\d+).*/,'$1 instead of $2. How much too high?'],
 [/^\w+ picked (\d+) (\w+) and found (\d+) more.*/,'$1 $2 and $3 more. How many now?'],
 [/^\w+ ended with (\d+) (\w+) after gaining (\d+)\..*/,'Got $3 more. Now $1 $2. How many before?'],
 [/^\w+ has (\d+) (\w+)\. How many are left after giving away (\d+)\?/,'$1 $2. Give away $3. How many left?'],
 [/^\w+ had (\d+) beads and lost (\d+).*/,'$1 beads. Lose $2. How many left?'],
 [/^\w+ adds (\d+), then removes one from a pile of (\d+)\..*/,'Start with $2. Add $1. Take away one. How many now?'],
 [/^There were (\d+) birds\. All but (\d+) flew away.*/,'$1 birds. $2 stayed. How many flew away?'],
 [/^\w+ says (\d+ . \d+) is (\d+)\. Which total.*/,'Check $1. Is $2 right? Pick the total.'],
 [/^A score of (\d+) and (\d+) combined.*/,'The goal is one above $1 + $2. What is it?'],
 [/^Read the chart\. What is the price of (.*)\?/,'How much is $1?'],
 [/^A bag of .* costs (\d+ cents)\. What is (\d+ cents) less\?/,'What is $2 less than $1?'],
 [/^What is double .* (\d+ (?:kg|cents))\?/,'What is double $1?'],
 [/^\w+ needs the total for the two items shown\. /,''],
 [/^.* changes from (\d+ (?:kg|cents)) to (\d+ (?:kg|cents))\. How much was added\?/,'From $1 to $2. How much more?'],
 [/^\w+ combines two amounts of (\d+ (?:kg|cents)) and one of (\d+ (?:kg|cents))\..*/,'How much is $1 + $1 + $2?'],
 [/^How many (kg|cents) must be added to the smaller entry.*/,'How many more $1 will make them equal?'],
 [/^\w+ records the larger entry twice.*/,'Count only the larger amount twice. What is the total?'],
 [/^Two identical items together measure (\d+ kg).*/,'Two equal masses total $1. How heavy is one?'],
 [/^Two equal amounts and an extra (\d+ (?:kg|cents)) make (\d+ (?:kg|cents))\..*/,'Take $1 from $2. What is half the rest?'],
 [/^\w+ says the chart total is (\d+ (?:kg|cents))\. .*/,'Check the total. Is $1 right? Choose the total.'],
 [/^Which value is closest to .* (\d+ (?:kg|cents))\?/,'Which amount is closest to $1?'],
 [/^\w+ has a limit of (\d+ (?:kg|cents))\. After using (\d+ (?:kg|cents)),.*/,'Limit $1. Used $2. How much is left?'],
 [/^.* must measure at least (\d+ kg)\. .*from (\d+ kg)\?/,'How much more takes $2 to $1?']
 ];
 let s=core;
 for(const [pattern,replacement] of rules)s=s.replace(pattern,replacement);
 // Keep a brief check for judgement tasks when it fits on the same short stem.
 const claim=text.match(/(?:says|chose) “([^”]+)”/);
 if(['Evaluate','Evaluating'].includes(q.bloomLevel) && claim && !/[●■]/.test(q.model||'') &&
    !s.includes('Check') && /^\d+(?:[.:/]\d+)?$/.test(claim[1]) &&
    s.split(/\s+/).length <= (q.grade==='K'?5:8)){
  s+=' Is '+claim[1]+' right?';
 }
 return {...q,question:s+suffix};
}
// Infant picture models. All artwork is local. The original item and scoring order stay intact.
const MQPictures=(()=>{
 const art={
  ticket:['tickets',['#713507','M1 7H39V16Q31 20 39 24V33H1V24Q9 20 1 16Z'],['#ffbd50','M3 9H37V15Q29 20 37 25V31H3V25Q11 20 3 15Z'],['#934209','M26 10H28V14H26ZM26 16H28V20H26ZM26 22H28V26H26ZM26 28H28V30H26Z'],['#83380b','M16 12L18 17L24 18L20 22L21 27L16 24L11 27L12 22L8 18L14 17Z']],
  grapefruit:['grapefruits',['#ffc441','M20 1a19 19 0 1 0 .01 0Z'],['#fff1ca','M20 4a16 16 0 1 0 .01 0Z'],['#ea6572','M19 6A14 14 0 0 0 6 19H19ZM21 6A14 14 0 0 1 34 19H21ZM6 21A14 14 0 0 0 19 34V21ZM21 34A14 14 0 0 0 34 21H21Z']],
  bun:['buns',['#994913','M2 23Q3 9 20 9Q37 9 38 23Q38 32 20 32Q2 32 2 23Z'],['#f6ab46','M3 22Q4 9 20 9Q36 9 37 22Q20 31 3 22Z'],['#fff1c5','M10 18Q15 10 17 13L13 19ZM19 18Q24 10 26 13L22 19Z']],
  mark:['marks',['#085d83','M15 3H25V37H15Z']],
  stamp:['stamps',['#165381','M4 2H36V38H4Z'],['#ebfaff','M6 4H34V36H6Z'],['#60cbde','M9 7H31V33H9Z'],['#ffc347','M24 10a4 4 0 1 0 .01 0Z'],['#087253','M9 26L15 15L24 26L28 20L31 26V32H9Z']],
  bag:['bags',['#663b21','M11 15V11a9 9 0 0 1 18 0v4h-4v-4a5 5 0 0 0-10 0v4Z'],['#984523','M5 12H35L38 37H2Z'],['#f9ae38','M7 14H32L30 35H5Z'],['#ffe17a','M7 14H32L31 18H7Z'],['#d05a25','M13 20a2 2 0 1 0 .01 0M26 20a2 2 0 1 0 .01 0']],
  hat:['hats',['#a95921','M1 27Q1 21 20 21Q39 21 39 27Q38 34 20 34Q1 34 1 27'],['#ffc44d','M2 26Q5 22 8 22L11 10Q20 4 29 10L32 22Q38 22 38 26Q22 34 2 26'],['#00847c','M9 18Q20 22 31 18L32 23Q20 27 8 23Z']],
  dot:['dots',['#1164ab','M20 5a15 15 0 1 0 .01 0Z']],
  counter:['counters',['#155886','M20 3a17 17 0 1 0 .01 0Z'],['#24a8be','M20 5a14 14 0 1 0 .01 0Z'],['#baf5ff','M9 18Q10 8 22 8Q13 12 9 18Z']],
  mango:['mangoes',['#ffb521','M5 30C11 24 5 11 19 7C36 3 41 25 28 33Q12 42 5 30Z'],['#fa6835','M6 30Q24 35 33 16Q39 34 18 36Q10 36 6 30'],['#178858','M19 8Q16 0 4 4Q10 13 19 8Z'],['#fff7ad','M12 21Q12 10 21 11Q15 14 12 21']],
  banana:['bananas',['#ffd440','M4 23Q29 31 29 5L34 4Q42 36 12 35Q4 33 4 23Z'],['#ed961d','M5 26Q19 41 35 19Q28 40 9 34Z'],['#735026','M28 3H35V7H28ZM2 22H7V27H2Z']],
  pineapple:['pineapples',['#17885b','M15 18L6 6L16 10L19 1L24 10L34 5L25 19Z'],['#ffbf28','M8 25Q8 12 20 12Q32 12 32 25Q33 38 20 38Q7 38 8 25Z'],['#b87313','M11 21l4 -4 4 4 -4 4ZM21 21l4 -4 4 4 -4 4ZM16 29l4 -4 4 4 -4 4ZM10 29l4 4 -3 1ZM30 29l-4 4 3 1Z']],
  melon:['melon slices',['#118b59','M2 27L20 3L38 27Q20 46 2 27Z'],['#d9f89e','M4 25L20 3L36 25Q20 42 4 25Z'],['#fa485b','M6 23L20 3L34 23Q20 38 6 23Z'],['#461f32','M13 22l2 -4 1 5ZM19 16l1 -5 2 5ZM24 23l1 -5 2 4ZM19 27l1 -4 2 4Z']],
  kite:['kites',['#fd6a38','M3 13L19 2L35 13L19 31Z'],['#2e70c7','M3 13H19V31ZM19 2V13H35Z'],['#144772','M18 30Q19 42 34 34L33 32Q20 39 20 30Z'],['#ffb51d','M24 30L33 38L34 29L24 39Z']],
  ball:['balls',['#f65353','M2 20a18 18 0 1 0 36 0a18 18 0 1 0 -36 0'],['#ffdf45','M4 12Q14 14 21 17Q11 24 12 36Q3 31 2 20Z M21 17Q29 16 35 10Q30 3 22 2Z'],['#1475bc','M21 17Q36 21 36 28Q30 39 18 38Q16 26 21 17Z'],['#fff','M16 17a5 5 0 1 0 10 0a5 5 0 1 0 -10 0']],
  car:['cars',['#0877c2','M2 29V19L8 17L14 8H27L33 18L38 20V29Z'],['#b5f4ff','M10 18L15 11H19V18ZM22 11H26L30 18H22Z'],['#173655','M5 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M25 29a5 5 0 1 0 10 0a5 5 0 1 0 -10 0'],['#fff','M8 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M28 29a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],['#ffe168','M33 21H38V25H33Z']],
  bear:['bears',['#b76431','M2 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M24 10a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M4 22a16 15 0 1 0 32 0a16 15 0 1 0 -32 0'],['#ffdfa3','M10 27a10 8 0 1 0 20 0a10 8 0 1 0 -20 0'],['#302035','M11 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M25 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M16 22Q20 19 24 22Q20 30 16 22Z']]
 };
 const atlas='coconut mango banana pineapple shell star flower plum lime orange guava melon apple pear cherry grape turtle fish crab eel whale shark gull parrot dog cat bird lizard papaya yam pea flute'.split(' ');
 const icons={
  loaf:'🍞',pancake:'🥞',waffle:'🧇',tart:'🥧',sheet:'📄',box:'📦',chair:'🪑',ribbon:'🎀',stone:'🪨',pen:'🖊️',plant:'🪴',notebook:'📓',pencil:'✏️',marble:'🔮',book:'📘',rice:'🍚',bean:'🫘',basket:'🧺',boat:'⛵',bottle:'🍼',cake:'🎂',seed:'🌱',carrot:'🥕',tomato:'🍅',pumpkin:'🎃',pizza:'🍕',chicken:'🐓',butterfly:'🦋',tree:'🌴',bicycle:'🚲',
  pebble:'🪨',card:'🃏',crayon:'🖍️',cup:'🥤',flag:'🚩',sticker:'🌟',coin:'🪙',
  fish:'🐠',bird:'🐦',dog:'🐕',cow:'🐄',lizard:'🦎',whale:'🐋',owl:'🦉',rabbit:'🐇',dove:'🕊️',cat:'🐈',geese:'🪿',seal:'🦭',shark:'🦈',hen:'🐔',pig:'🐖',duck:'🦆',turtle:'🐢',bee:'🐝',snail:'🐌',crab:'🦀',gull:'🐦',frog:'🐸',bat:'🦇',goat:'🐐',horse:'🐎',mice:'🐁',lamb:'🐑',eel:'🌊',parrot:'🦜',sheep:'🐑',chick:'🐥',ant:'🐜',
  jump:'🤸',run:'🏃',swim:'🏊',sun:'☀️',cloud:'☁️',rain:'🌧️',blue:'🟦',red:'🟥',green:'🟩',bike:'🚲',bus:'🚌',flute:'🪈',bell:'🔔',drum:'🥁',corn:'🌽',pea:'🫛',yam:'🍠',doll:'🪆',milk:'🥛',tea:'🍵',cocoa:'☕',juice:'🧃',water:'💧',peach:'🍑',papaya:'🍈'
 };
 function identify(word){
  const name=word.toLowerCase();
  if(name==='grapefruit')return 'grapefruit';
  if(name==='boxes')return 'box';
  const key=({buses:'bus',butterflies:'butterfly',tomatoes:'tomato',mangoes:'mango',cherries:'cherry',bananas:'banana'})[name]||
    (['geese','mice','bus','grass'].includes(name)?name:name.replace(/s$/,''));
  return atlas.includes(key)||Object.hasOwn(icons,key)||Object.hasOwn(art,key)||['button','bead'].includes(key)?key:null;
 }
 // Count the requested object. A container mentioned later is not the unit.
 function subjectOf(story){
  const stem=String(story).split('\n')[0].toLowerCase();
  const asked=stem.match(/\b(?:how many (?:more |fewer |full |empty |whole |complete )?|fewest |number of )([a-z]+)\b/);
  if(asked&&identify(asked[1]))return identify(asked[1]);
  if(asked&&!/^(?:in|are|do|does|did|will|remain|stay|should|left|now|altogether|is|can|were|would|have|has|to|go|make|on|of|at)$/.test(asked[1]))return null;
  const amount=stem.match(/\b(?:\d+|one more|rows? of|set of|count the) ([a-z]+)\b/);
  if(amount&&identify(amount[1]))return identify(amount[1]);
  const nouns=[...new Set((stem.match(/[a-z]+/g)||[]).map(identify).filter(Boolean))];
  return nouns.length===1?nouns[0]:null;
 }
 // The noun belongs to a quantity, not necessarily to the first number.
 // Represent a known part within its whole, never as a second collection.
 function storyModel(stem){
  const s=stem.replace(/(\d) (?=\d{3}\b)/g,'$1');
  const make=(noun,total,part,action)=>{
   const key=identify(noun);
   if(!key||!Number.isSafeInteger(+total)||+total<1||+part<0||+part>+total)return null;
   return {kind:'collection',values:[key,+total,+part,action,noun.toLowerCase()]};
  };
  let m=s.match(/^Got (\d+) more\. Now (\d+) (\w+)\b/i);
  if(m)return make(m[3],m[2],m[1],'Added');
  m=s.match(/ended with (\d+) (\w+) after gaining (\d+)/i);
  if(m)return make(m[2],m[1],m[3],'Added');
  m=s.match(/^Of (\d+) (\w+), (\d+) were sold\b/i);
  if(m)return make(m[2],m[1],m[3],'Sold');
  m=s.match(/^(?:Show )?(\d+) (\w+)\. (Give away|Lose|Hide|Take away) (\d+)/i);
  if(m)return make(m[2],m[1],m[4],{lose:'Lost',hide:'Hidden','give away':'Given away','take away':'Taken away'}[m[3].toLowerCase()]);
  m=s.match(/^(\d+) birds\. (\d+) stayed/i);
  if(m)return make('birds',m[1],m[2],'Stayed');
  m=s.match(/^(?:Show |\w+ picked )?(\d+) (\w+)(?: and(?: found)? |\. Put )(\d+) more/i);
  if(m)return make(m[2],+m[1]+ +m[3],m[3],'More');
  m=s.match(/^Two children share (\d+) (\w+) equally/i);
  if(m)return make(m[2],m[1],0,'Share between 2 children');
  m=s.match(/^\w+ wants (\d+) (\w+) and has (\d+)/i);
  if(m)return make(m[2],m[1],m[3],'Already has');
  return null;
 }
 function sharing(s){
  const m=s.match(/^Split (?:a|an) (\w+) into (\d+) equal parts/i)
   ||s.match(/^(?:A|An) (\w+) has (\d+) equal (?:pieces|slices)/i);
  const f=s.match(/^(\d+) friends share (?:a|an|one) (\w+) equally/i);
  if(!m&&!f)return null;
  const noun=(m?m[1]:f[2]).toLowerCase(),n=Number(m?m[2]:f[1]);
  const key=identify(noun);
  return key&&n>=2&&n<=12?{kind:'share',values:[n,key,noun]}:null;
 }
 function collection(host,[key,total,part,action,noun]){
  const added=action==='Added'||action==='More';
  const remove=['Sold','Lost','Hidden','Given away','Taken away'].includes(action);
  const label=document.createElement('strong');
  const first=action==='More'?total-part:total;
  label.textContent=(action==='Added'?'Now: ':action==='Already has'?'Goal: ':action==='Share between 2 children'?'':'Start: ')+first+' '+noun;
  host.append(label);
  const note=document.createElement('div');
  note.textContent=action+(part?': '+part:'');
  host.append(note);
  if(total>40){
   // Avoid an uncountable wall of tiny objects. Show a labelled unit instead.
   const unit=document.createElement('div');host.append(unit);
   unit.style.maxWidth='180px';unit.style.margin='auto';
   draw(unit,[{key,label:'',marks:'●'}]);
   unit.setAttribute('aria-label','Object: '+noun);
   return;
  }
  const marked=remove?'crossed out':added?'outlined in blue':'outlined in green';
  if(part)note.textContent+=' ('+marked+')';
  const grid=document.createElement('div');
  grid.style.cssText='display:grid;grid-template-columns:repeat('+Math.min(5,total)+',minmax(0,1fr));gap:5px;margin:10px auto;max-width:'+Math.min(5,total)*58+'px';
  const ns='http://www.w3.org/2000/svg';
  function shape(tag,attrs,parent,value){
   const el=document.createElementNS(ns,tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(value!==undefined)el.textContent=value;
   parent.append(el);return el;
  }
  for(let i=0;i<total;i++){
   const selected=i>=total-part;
   const icon=shape('svg',{viewBox:'-4 -4 48 48',width:'100%',role:'img','aria-label':key+(selected?', '+action:''),'data-picture':key},grid);
   if(selected){
    icon.dataset.part=action;
    shape('rect',{x:-3,y:-3,width:46,height:46,rx:8,fill:remove?'#fff0ef':added?'#e0efff':'#e0fbef',stroke:remove?'#ac233d':added?'#145abc':'#087954','stroke-width':2},icon);
   }
   paint(shape,icon,key);
   if(selected&&remove)for(const [stroke,width] of [['white',6],['#ae1633',3]])
    shape('path',{d:'M2 2L38 38M2 38L38 2',stroke,'stroke-width':width,'stroke-linecap':'round'},icon);
  }
  host.append(grid);
 }
 function prepare(q,originalPrompt=q.question){
  if(q.skill==='UN'&&q.options?.some(v=>/^[● ]+$/.test(v))){
   const words=s=>s.replace(/extra dots/gi,'extra pictures');
   return {...q,pictureFeedback:words,...(q.explanation?{explanation:words(q.explanation)}:{})};
  }
  if(!['UN','OS','DC','DR','DI'].includes(q.skill)||!/[●■]/.test(q.model||''))return q;
  const data=['DC','DR','DI'].includes(q.skill);
  const rows=q.model.trim().split('\n').map(s=>s.trim().match(/^([a-z]*)\s*([●○■□+ ]+)$/i));
  if(!rows.every(Boolean))return q;
  const occupied=originalPrompt.match(/\bputs \d+ (\w+) in a box of \d+/i);
  const subject=(occupied&&identify(occupied[1]))||subjectOf(originalPrompt)||'counter';
  const unit=Number(originalPrompt.match(/stands for (\d+) votes?/i)?.[1]||1);
  const vote=data&&rows.length===3?unit:0;
  const pictures=rows.map(([,label,marks])=>({
   key:data?identify(label):subject,label,vote,marks:marks.trim()
  }));
  if(pictures.some(row=>!row.key))return q;
  const words=s=>data?s.replace(/Each ■ stands for \d+ votes?\.\s*/i,'')
   .replace(/longest bar/gi,'most pictures').replace(/\bbar(s?)\b/gi,'row$1')
   .replace(/\b(?:block|dot)(s?)\b/gi,'picture$1'):
   s.replace(/\bdots\b/gi,'pictures').replace(/each dot/gi,'each picture');
  const stem=q.question.endsWith(q.model)?q.question.slice(0,-q.model.length).trim():q.question;
  const out={...q,pictures,question:words(stem),pictureFeedback:words};
  if(q.explanation)out.explanation=words(q.explanation);
  return out;
 }
 function choice(q,option){
  const match=q.skill==='UN'&&/^[● ]+$/.test(option)?q.question.match(/shows \d+ (\w+)/i):
   q.skill==='DR'&&/^■+$/.test(option)?q.question.match(/votes? for (\w+)/i):null;
  const key=match&&identify(match[1]);
  return key?[{key,label:'',marks:option}]:null;
 }
 function paint(add,g,key){
  const index=atlas.indexOf(key);
  if(index>=0){
   const n=index%16;
   const cell=add('svg',{width:40,height:40,overflow:'hidden',viewBox:(n%4*100)+' '+(Math.floor(n/4)*100)+' 100 100'},g);
   add('image',{width:400,height:400,href:'assets/island-'+(index<16?'fruit':'wildlife')+'.webp'},cell);
  }else if(key==='button'||key==='bead'){
   add('circle',{cx:20,cy:20,r:17,fill:'#e53e62',stroke:'#982052','stroke-width':2},g);
   add('path',{d:'M8 17Q12 6 22 8',fill:'none',stroke:'#ffb6ae','stroke-width':4,'stroke-linecap':'round'},g);
   for(const x of key==='button'?[15,25]:[20])add('circle',{cx:x,cy:21,r:4,fill:'white',stroke:'#ae1640'},g);
  }else if(icons[key])add('text',{x:20,y:31,'font-size':30,'text-anchor':'middle'},g,icons[key]);
  else for(const [fill,d] of art[key].slice(1))add('path',{fill,d},g);
 }
 // A labelled subject key is separate from the quantities in the problem.
 // Decorative scenes need an explicit setting. Price cards are reserved for
 // authored picture questions so they cannot contradict a problem's prices.
 const settings=[
  ['cricket',/\bcricket\b/i],
  ['bus',/\b(?:mini)?bus(?:es)?\b/i],
  ['fair',/\b(?:school|village|community) fair\b/i],
  ['bakery',/\b(?:bakery|bakeries|baker)\b/i],
  ['kitchen',/\bkitchen\b/i],
  ['fishing',/\b(?:fishing|fisherman|fishermen|fish market)\b/i],
  ['marina',/\b(?:marina|harbou?r|dock)\b/i],
  ['beach',/\b(?:beach|seashore)\b/i],
  ['garden',/\bgardens?\b/i],
  ['market',/\b(?:market|fruit stall)\b/i],
  ['farm',/\b(?:banana farm|banana plantation)\b/i],
  ['classroom',/\bclassroom\b/i]
 ];
 function sceneFor(story){
  return settings.find(([,pattern])=>pattern.test(story))?.[0];
 }
 function banner(host,story){
  const side=host.closest?.('.question-pair')?.querySelector(':scope > .scene-after');
  if(!side)return;
  side.replaceChildren();
  const scene=sceneFor(story);
  if(!scene)return;
  const img=document.createElement('img');
  img.alt='';img.loading='lazy';img.decoding='async';
  img.onerror=()=>img.remove();
  img.src='assets/scenes/'+scene+'.webp';
  side.append(img);
 }
 function context(host,story,decorate=true){
  const nouns=String(story).toLowerCase().match(/\b(?:bags?|box(?:es)?|hats?|drums?|coconuts?|mango(?:es|s)?|bananas?|pineapples?|shells?|flowers?|plums?|limes?|oranges?|guavas?|melons?|apples?|pears?|cherr(?:y|ies)|grapes?|papayas?|yams?|fish|crabs?|turtles?|parrots?|whales?|sharks?|birds?|dogs?|cats?|lizards?|peas?|flutes?|kites?|balls?|bears?|cups?|flags?|crayons?|beads?|buttons?|tickets?|chairs?|ribbons?|stones?|pebbles?|stickers?|pens?|plants?|notebooks?|pencils?|marbles?|books?|rice|beans?|baskets?|boats?|buses|bottles?|cakes?|seeds?|carrots?|tomatoes|pumpkins?|pizzas?|pigs?|goats?|chickens?|rabbits?|butterflies|trees?|bicycles?|cars?)\b/g);
  if(decorate)banner(host,story);
  if(!nouns||/\brows?\s+of\s+\d/i.test(story))return;
  if(/\b(?:pair of boxes|boxes needed|groups? of|per bag)\b/i.test(story))return;
  const focus=subjectOf(story);
  if(!focus||!nouns.some(noun=>identify(noun)===focus))return;
  const subjects=[nouns.find(noun=>identify(noun)===focus)];
  const box=document.createElement('span');
  box.setAttribute('aria-hidden','true');
  box.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:8px auto;padding:8px;border-radius:18px;background:linear-gradient(105deg,#cff5ed,#fff1c7);max-width:520px';
  for(const noun of subjects){
   const item=document.createElement('span');
   item.style.cssText='display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:16px;background:white;color:#124c58;font:700 16px system-ui';
   const key=identify(noun);
   if(!key)continue;
   const add=(type,attrs,parent=item,value)=>{
    const el=document.createElementNS('http://www.w3.org/2000/svg',type);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    if(value)el.textContent=value;
    parent.append(el);return el;
   };
   paint(add,add('svg',{width:54,height:54,viewBox:'0 0 40 40',style:'width:54px;height:54px'}),key);
   const caption=document.createElement("span");caption.textContent=noun;item.append(caption);box.append(item);
  }
  if(box.childElementCount){host.append(box);host.hidden=false;}
 }
 function draw(host,rows){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  function add(type,attrs,parent=svg,text){
   const el=document.createElementNS('http://www.w3.org/2000/svg',type);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(text!==undefined)el.textContent=text;
   parent.append(el);return el;
  }
  const lines=[];
  for(const {key,label,marks} of rows){
   const grouped=marks.replace(/ {4,}/g,'+');
   const parts=grouped.split(/(\s*\+\s*| +)/);
   let line=[];
   for(const part of parts){
    if(!part)continue;
    if(part.trim()==='+'){line.push('+');continue}
    if(!part.trim()){if(line.length && marks.includes('●●'))line.push(' ');continue}
    if(rows.length===1&&!label&&line.length>=10&&line.at(-1)===' '){
     lines.push({key,label,line:line.slice(0,-1)});line=[];
    }
    for(const c of part){
     if(rows.length===1 && !label && line.length===10 && !line.includes('+') && !line.includes(' ')){lines.push({key,label,line});line=[];}
     line.push(c);
    }
   }
   lines.push({key,label,line});
  }
  const left=rows.some(r=>r.label.length>1)?126:rows.some(r=>r.label)?42:10;
  const step=c=>c===' '?14:45;
  const width=l=>l.reduce((n,c)=>n+step(c),0);
  const w=Math.max(240,left+Math.max(...lines.map(r=>width(r.line)))+10);
  svg.setAttribute('viewBox','0 0 '+w+' '+(lines.length*58+6));
  svg.setAttribute('width',w);svg.setAttribute('role','img');
  svg.setAttribute('style','max-width:100%;height:auto;display:block;margin:auto');
  const alt=[];
  if(rows[0].vote){
   const legend='1 picture = '+rows[0].vote+(rows[0].vote===1?' vote':' votes');
   svg.setAttribute('viewBox','0 0 '+w+' '+(lines.length*58+34));
   add('text',{x:w/2,y:lines.length*58+23,'text-anchor':'middle','font-size':17,fill:'#123957'},svg,legend);
   alt.push(legend);
  }
  lines.forEach(({key,label,line},i)=>{
   const y=i*58+3;
   add('rect',{x:1,y,width:w-2,height:54,rx:14,fill:'white',stroke:i%2?'#f5be53':'#68c7bb','stroke-width':2});
   const text=(x,t)=>add('text',{x,y:y+33,'font-family':'system-ui','font-size':16,'font-weight':700,fill:'#123957','text-anchor':'middle'},svg,t);
   if(label)text(left/2,label);
   let x=label?left:Math.round((w-width(line))/2);
   alt.push((label?label+': ':'')+line.filter(c=>c!==' ').map(c=>c==='+'?'plus':/[○□]/.test(c)?'empty':key==='melon'?'melon slice':key).join(', '));
   for(const c of line){
    if(c==='+')text(x+20,'+');
    else if(/[○□]/.test(c))add('rect',{x:x+3,y:y+10,width:34,height:34,rx:8,fill:'white',stroke:'#42716c','stroke-width':2,'stroke-dasharray':'4 3'});
    else if(c!==' '){
     const g=add('g',{transform:'translate('+x+' '+(y+7)+')','data-picture':key});
     paint(add,g,key);
    }
    x+=step(c);
   }
  });
  svg.setAttribute('aria-label',alt.join('. '));
  host.append(svg);host.hidden=false;
 }
 return {sharing,storyModel,collection,subjectOf,sceneFor,banner,identify,prepare,draw,choice,context,student:q=>prepare(['K','1','2'].includes(q.grade)?{...infantQuestion(q),pictureSource:q.question}:q,q.question)};
})();
"use strict";
// Accessible SVG diagrams drawn from question data; no external images required.
function renderQuestionVisual(question,target){
  const host=target||document.getElementById("questionVisual");
  if(!host)return;
  host.replaceChildren();
  host.hidden=true;
  MQPictures.banner(host,'');
  if(!question)return;
  const q=question;
  if(host.previousElementSibling?.classList.contains('path-prompt'))window.MQBook?.bind(host.previousElementSibling,q);
  if(q.question&&(q.pictures||q.coin||q.clock||q.tiles||q.line||q.options?.some(v=>/^[●■ ]+$/.test(v))))
    MQPictures.banner(host,'');
  if(q.pictures)return MQPictures.draw(host,q.pictures);
  if(!q.coin&&!q.clock&&!q.tiles&&!q.line&&q.question&&!q.options?.some(v=>/^[●■ ]+$/.test(v))){
    if(window.MQBook?.model(q.question,q.model))MQPictures.banner(host,q.question);
    else if(!q.model)MQPictures.context(host,q.question);
  }
  if(q.coin){
    const pair=/on the right|worth (?:less|more)|wants (?:five|ten) cents|belongs with/i.test(q.question);
    for(const cents of pair?[q.coin,q.coin==5?10:5]:[q.coin]){
      const img=document.createElement('img');img.src=cents==25?'ec/25c.jpg':'ec/'+cents+'c.webp';
      img.alt='EC coin marked '+cents+' cents';img.width=100;host.append(img);
    }
    host.hidden=false;return;
  }
  const bars=q.model?.includes('■')&&q.model.split('\n').map(row=>row.match(/^([^■□]*?)([■□]+)\s*$/));
  if(q.clock||q.tiles||q.line||bars&&bars.every(Boolean)){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const add=(type,props,txt)=>{
      const item=document.createElementNS('http://www.w3.org/2000/svg',type);
      for(const [k,v] of Object.entries(props))item.setAttribute(k,v);
      if(txt!=null)item.textContent=String(txt);svg.append(item);
    };
    const label=(x,y,t)=>add('text',{x,y,'text-anchor':'middle','font-size':16,fill:'#123957'},t);
    const rule=(x1,y1,x2,y2,width=2)=>add('line',{x1,y1,x2,y2,stroke:'#066259','stroke-width':width,'stroke-linecap':'round'});
    let w=360,h=180,alt='';
    if(q.clock){
      const [hour,min]=q.clock;w=h=220;
      add('circle',{cx:110,cy:110,r:106,fill:'#fffcf1',stroke:'#0a6059','stroke-width':3});
      const xy=(n,r)=>[110+r*Math.sin(n*Math.PI/6),110-r*Math.cos(n*Math.PI/6)];
      for(let i=1;i<=12;i++){const [x,y]=xy(i,86);label(x,y+6,i)}
      rule(110,110,...xy(hour+min/60,46),7);rule(110,110,...xy(min/5,72),3);
      alt='Short hand '+(min?'between '+hour+' and '+(hour%12+1):'at '+hour)+', long hand at '+(min?6:12);
    }else if(q.line){
      const top=Math.max(...q.line)+2;let prev;
      rule(27,8,27,144);rule(27,144,344,144);
      q.line.forEach((v,i)=>{const x=56+85*i,y=144-128*v/top;
        if(prev)rule(...prev,x,y,3);prev=[x,y];
        add('circle',{cx:x,cy:y,r:5,fill:'#ac3f13'});label(x,y-10,v);label(x,166,['Mon','Tue','Wed','Thu'][i]);
      });alt='Sales from Monday through Thursday: '+q.line.join(', ');
    }else{
      const rows=q.tiles?[['','','■'.repeat(q.tiles[0])+'□'.repeat(q.tiles[1]-q.tiles[0])]]:bars;
      const left=rows.some(r=>r[1].trim())?96:4;
      const step=Math.min(46,(w-left-4)/Math.max(...rows.map(r=>r[2].length)));
      h=rows.length*44+6;
      rows.forEach(([,name,str],i)=>{
        if(name.trim())label(46,30+i*44,name.trim());
        const counters=q.tiles&&q.strand==='number'&&/^(K|[123])$/.test(q.grade);
        const size=counters?Math.min(32,step-6):32;
        [...str].forEach((c,j)=>add('rect',{x:left+j*step+(counters?(step-size)/2:0),y:7+i*44+(32-size)/2,width:counters?size:step-3,height:size,rx:counters?4:2,fill:c==='■'?'#1964ae':'white',stroke:'#12416a'}));
      });alt=rows.map(([,name,str])=>name.trim()+' '+[...str].filter(c=>c==='■').length+' filled out of '+str.length).join(', ');
    }
    svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('width',w);svg.setAttribute('role','img');svg.setAttribute('aria-label',alt);
    host.append(svg);host.hidden=false;return;
  }
  if(question?.model){
    const card=document.createElement('div');
    card.style='font:600 clamp(16px,3.2vw,23px)/1.55 system-ui;white-space:pre-wrap;overflow-wrap:anywhere;text-align:center;background:#edfaf8;color:#064c51;border-radius:12px;padding:12px';
    card.textContent=window.MQC_formatNumberGroups(question.model);
    host.append(card);host.hidden=false;return;
  }
  const info=question&&question.visual;
  if(!info||!info.kind)return;
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  svg.setAttribute("viewBox","0 0 640 210");
  svg.setAttribute("role","img");
  svg.setAttribute("focusable","false");
  svg.setAttribute("aria-label",info.title||"Mathematics diagram supporting this question");
  function el(tag,attributes={},label){
    const e=document.createElementNS(ns,tag);
    for(const [key,val] of Object.entries(attributes))e.setAttribute(key,String(val));
    if(label!==undefined)e.textContent=window.MQC_formatNumberGroups(String(label));
    svg.appendChild(e);
    return e;
  }
  function label(x,y,value,opts={}){
    return el("text",{x,y,"text-anchor":opts.anchor||"middle","font-size":opts.font||18,fill:opts.color||"#153b45","font-weight":opts.weight||700},value);
  }
  function line(x1,y1,x2,y2,color="#18697b",weight=3){return el("line",{x1,y1,x2,y2,stroke:color,"stroke-width":weight,"stroke-linecap":"round"});}
  function dot(x,y,r=10,color="#40a881"){return el("circle",{cx:x,cy:y,r,fill:color,stroke:"#166c75","stroke-width":2});}
  function rect(x,y,w,h,fill="#75cdbc"){return el("rect",{x,y,width:w,height:h,rx:7,fill,stroke:"#176b7b","stroke-width":2});}
  const type=info.kind;
  if(type==="array"){
    const rows=Math.max(1,Math.min(12,Number(info.rows)||2)),cols=Math.max(1,Math.min(12,Number(info.cols)||3));
    const spacing=Math.min(43,145/rows,550/cols),x0=320-(cols-1)*spacing/2,y0=100-(rows-1)*spacing/2;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)dot(x0+j*spacing,y0+i*spacing,Math.min(10,spacing*.28),i%2?"#ffd27d":"#55b8ac");
    label(320,196,rows+" rows × "+cols+" columns",{font:15});
  } else if(type==="dots"){
    const count=Math.max(1,Math.min(20,Number(info.count)||5));
    for(let i=0;i<count;i++)dot(70+(i%10)*55,75+Math.floor(i/10)*65,14,i%2?"#ffe0a4":"#60beb8");
    if(info.title)label(320,195,info.title,{font:16});
  } else if(type==="numberLine"||type==="ruler"){
    const start=Number(info.start)||0,step=Number(info.step)||1,units=Math.max(5,Math.min(20,Number(info.units)||10));
    const length=type==="ruler"?Math.min(units,12):5;
    line(55,112,580,112);
    for(let i=0;i<=length;i++){
      const x=55+i*525/length;line(x,102,x,122,"#195e70",3);
      const val=type==="ruler"?i:start+i*step;label(x,149,val,{font:15});
    }
    label(320,50,type==="ruler"?"Length scale (centimetres)":"Number line",{font:16});
  } else if(type==="bars"){
    const labels=Array.isArray(info.labels)?info.labels.slice(0,4):["A","B"];
    const values=Array.isArray(info.values)?info.values.slice(0,4).map(Number):[1,2];
    const max=Math.max(1,...values);
    const w=90,gap=25,start=320-(labels.length*w+(labels.length-1)*gap)/2;
    line(75,170,565,170,"#417887",2);
    labels.forEach((name,i)=>{
      const x=start+i*(w+gap),height=110*Math.max(0,values[i])/max;
      rect(x,170-height,w,height,i%2?"#f4ba70":"#66c9bb");
      label(x+w/2,161-height,values[i],{font:16});
      label(x+w/2,196,String(name).slice(0,12),{font:14});
    });
    if(info.title)label(320,29,info.title,{font:15});
  } else if(type==="polygon"){
    const sides=Math.max(3,Math.min(8,Number(info.sides)||4)),points=[];
    for(let i=0;i<sides;i++){const t=-Math.PI/2+i*2*Math.PI/sides;points.push([320+72*Math.cos(t),98+72*Math.sin(t)]);}
    el("polygon",{points:points.map(p=>p.join(",")).join(" "),fill:"#9ce1cf",stroke:"#197888","stroke-width":5});
    label(320,196,sides+" straight sides",{font:16});
  } else if(type==="angle"){
    const deg=Math.max(5,Math.min(170,Number(info.degrees)||60)),theta=deg*Math.PI/180;
    line(245,160,405,160);line(245,160,245+155*Math.cos(theta),160-155*Math.sin(theta));
    el("path",{d:"M284 160 A39 39 0 0 0 "+(245+39*Math.cos(theta))+" "+(160-39*Math.sin(theta)),fill:"none",stroke:"#ef9e50","stroke-width":6});
    label(320,196,deg+"°",{font:20});
  } else if(type==="clock"){
    el("circle",{cx:320,cy:103,r:83,fill:"#fff9e4",stroke:"#167688","stroke-width":5});
    for(let i=1;i<=12;i++){const a=i*Math.PI/6;label(320+68*Math.sin(a),108-68*Math.cos(a),i,{font:14});}
    const hour=Number(info.hour)||2,minute=Number(info.minute)||0;
    const ah=(hour+minute/60)*Math.PI/6,am=minute*Math.PI/30;
    line(320,103,320+48*Math.sin(ah),103-48*Math.cos(ah),"#124c66",6);
    line(320,103,320+65*Math.sin(am),103-65*Math.cos(am),"#c47c38",3);dot(320,103,5,"#124c66");
  } else if(type==="compass"){
    const points=[["N",320,35],["E",435,106],["S",320,194],["W",205,106]];
    for(const [t,x,y] of points)label(x,y,t,{font:20});
    line(320,51,320,174);line(240,108,401,108);
    el("polygon",{points:"320,54 308,106 332,106",fill:"#ee9667"});
    el("polygon",{points:"320,164 308,109 332,109",fill:"#6abfac"});
    dot(320,108,5,"#fff9df");
  } else if(type==="cubes"){
    const n=Math.max(1,Math.min(7,Number(info.count)||3));
    for(let i=0;i<n;i++){
      const x=80+i*78,y=78;
      rect(x,y,55,55,i%2?"#fbd696":"#89d5c7");
      el("polygon",{points:`${x},${y} ${x+17},${y-18} ${x+72},${y-18} ${x+55},${y}`,fill:"#c7f0df",stroke:"#176b7b","stroke-width":2});
      el("polygon",{points:`${x+55},${y} ${x+72},${y-18} ${x+72},${y+37} ${x+55},${y+55}`,fill:"#51adab",stroke:"#176b7b","stroke-width":2});
    }
    label(320,191,n+" separate cubes",{font:17});
  } else if(type==="money"){
    host.innerHTML=mqMoney();host.hidden=false;return;
  } else return;
  host.appendChild(svg);
  host.hidden=false;
}
