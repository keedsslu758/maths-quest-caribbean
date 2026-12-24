// Only use givens in the displayed prompt. Do not read answer keys or marking notes.
(() => {
'use strict';
const currency={5:'5c.webp',10:'10c.webp',25:'25c.jpg',100:'1.webp',500:'5.webp',1000:'10.jpg',2000:'20.webp',5000:'50.jpg',10000:'100.webp'};
const label=n=>n<100?n+'¢':'EC$'+n/100;
function model(source,raw=''){
 const s=source.split(/\n| Compare “| Check \w+’s answer/)[0].replace(/^\d+\. /,'').trim();
 const rows=raw.trim().split(/\n|\s+\|\s+/).map(v=>v.match(/^([A-Za-z ]+?)\s+(?:·\s*)?(\d+)\s+(blocks?|cubes?|cups?|cm|m|kg|g|ml|l|cents?)$/i));
 if(rows.length>=2&&rows.length<=6&&rows.every(Boolean)){
  const values=rows.map(m=>[m[1],+m[2],m[3]]);
  if(values.every(r=>r[2].toLowerCase().replace(/s$/,'')===values[0][2].toLowerCase().replace(/s$/,'')&&r[1]>0))return {kind:'bars',values};
 }
 if(/^([\d ]+|□)(?: {2,}(?:[\d ]+|□)){1,}$/.test(raw.trim())){
  const cells=raw.trim().split(/ {2,}/);
  if(cells.length<=12)return {kind:'sequence',values:cells};
 }
 if(/^[△▭○◯□ ]+$/.test(raw)&&raw.trim())return {kind:'shapes',values:[...raw.replaceAll(' ','')]};
 const data=raw.split('\n').map(row=>row.trim().match(/^([A-Za-z]+)\s+(\d+)$/));
 if(data.length>=2&&data.every(Boolean)&&data.some(r=>+r[2]>0))return {kind:'bars',values:data.map(r=>[r[1],+r[2],''])};
 const table=raw.trim().split('\n').map(row=>row.trim().split(/\s{2,}/));
 if(table.length===2&&table.every(r=>r.length===4&&/^[A-Za-z]+$/.test(r[0])&&r.slice(1).every(t=>/^[\d□]+$/.test(t))))return {kind:'table',values:table};
 if(raw.includes(' · ')&&raw.split(' · ').every(t=>/^[a-z]+$/i.test(t)))return {kind:'sequence',values:raw.split(' · ')};
 if(/^[a-z]+(?: {2,}[a-z]+){2,4}$/i.test(raw.trim()))return {kind:'positions',values:raw.trim().split(/ {2,}/)};
 if(/^[\d:□ ]+(?:→[\d:□a-z ]+)+$/i.test(raw)&&raw.includes('→'))return {kind:'sequence',values:raw.split(/\s*(→)\s*/)};
 const facing=s.match(/\bfaces (north|south|east|west)\b/i);
 if(facing&&raw.includes('✦'))return {kind:'compass',values:[facing[1].toLowerCase()]};
 const turn=s.match(/faces (up|down|left|right) and makes (\d+) quarter turns? to the (left|right)/i);
 if(turn)return {kind:'turn',values:turn.slice(1)};
 const minute=s.match(/minute hand moves clockwise from (\d+) for (\d+) min/i);
 if(minute&&+minute[1]<=12)return {kind:'minute',values:minute.slice(1)};
 if(/^(one|two|three|four|five|six|seven|eight|nine|ten)$/i.test(raw.trim())&&/matches the word/i.test(s)){
  return {kind:'frame',values:[['zero','one','two','three','four','five','six','seven','eight','nine','ten'].indexOf(raw.trim().toLowerCase())]};
 }
 if(/^\d+(?: {2,}(?:\d+|\?))+$/.test(raw.trim()))return {kind:'sequence',values:raw.trim().split(/ {2,}/)};
 if(raw.trim()==='◩')return {kind:'diagonal',values:['◩']};
 if(raw)return;
 const plain=s.replace(/(\d) (?=\d{3}\b)/g,'$1');
 let z=plain.match(/(?:Find |What is |numeral equals |goes in |sign fits |completes |missing\? |Solve )((?:□|\d+|n) [□+×÷−-] (?:□|\d+)(?: = (?:□|\d+))?)[.?!]?$/i);
 if(z&&(/□|n/.test(z[1])||plain!==s||/numeral/.test(s)))return {kind:'sequence',values:z[1].split(' ')};
 z=plain.match(/(\d+) (?:more|less) than (\d+)\?/);
 if(z)return {kind:'sequence',values:[z[2],plain.includes('more than')?'+':'−',z[1],'=','?']};
 z=plain.match(/remove (\d+) from (\d+)/i);
 if(z)return {kind:'bars',values:[['Start',+z[2],''],['Remove',+z[1],'']]};
 z=plain.match(/(?:between|greater than|wrote|Compare) (\d+) (?:and|instead of|or) (\d+)/i)||plain.match(/(\d+) is greater than (\d+)/i);
 if(z)return {kind:'digits',values:z.slice(1)};
 z=plain.match(/(?:ones digit of|groups of \d+ are in|must show|counter reads|register shows|estimate is closest to) (\d+)\b/i);
 if(z)return {kind:'digits',values:[z[1]]};
 z=plain.match(/(\d+) bundles of (\d+) \w+ and (\d+) loose/i);
 if(z)return {kind:'sequence',values:[z[1],'×',z[2],'+',z[3]]};
 z=plain.match(/(\d+) (?:stamps|buttons|beads|birds|tickets|shells|flowers|cups|cards|mangoes|grapes|books|pens|stickers|pencils|apples|toys|fish|balls|marbles|coconuts|kites)(?: and found | and |, |\. Give away |\. Lose |\. )(\d+) (?:more|were sold|stayed|flew|left)/i);
 if(!z)z=plain.match(/(?:Of |^)(\d+) \w+[.,] (?:Give away |Lose |Take away )?(\d+)\b/i);
 if(z&&+z[1]&&+z[2]&&/were sold|give away|how many|lose|stayed|remain/i.test(s)){
  const op=/more/i.test(s)?'+':'−';
  if(Math.max(+z[1],+z[2])<=12&&(op==='+'||+z[1]>=+z[2]))return {kind:'facts',values:[+z[1],op,+z[2]]};
  return {kind:'bars',values:[['',+z[1],''],['',+z[2],'']]};
 }
 z=plain.match(/Got (\d+) more\. Now (\d+)/i);
 if(z)return {kind:'missing',values:[+z[1],'+',+z[2]]};
 z=plain.match(/^What is double (\d+)\?/i);
 if(z&&+z[1]<=12)return {kind:'facts',values:[+z[1],'+',+z[1]]};
 z=plain.match(/Count back (\d+) from (\d+)/i);
 if(z&&+z[1]<=10)return {kind:'sequence',values:[z[2],...Array(+z[1]).fill('−1'),'?']};
 z=plain.match(/Two children share (\d+) \w+ equally/i);
 if(z)return {kind:'part',values:[+z[1],2]};
 z=plain.match(/(\d+) blocks? for (\d+) votes?/i);
 if(z)return {kind:'bars',values:[['Blocks',+z[1],''],['Votes',+z[2],'']]};
 z=plain.match(/^(\w+) (?:has|had) (\d+) (votes?|blocks?)/i);
 if(z&&+z[2]<=15)return {kind:'votes',values:[+z[2],z[1]+' · '+z[3]]};
 z=plain.match(/(?:shows|has|represents) (\d+) (?:votes?|squares?)\b/i);
 if(z&&+z[1]<=15&&/bar|graph/i.test(s))return {kind:'votes',values:[+z[1],/squares/.test(s)?'Squares':'Votes']};
 z=plain.match(/(\d+) clockwise quarter turns?/i);
 if(z&&+z[1]<=8)return {kind:'sequence',values:Array(+z[1]).fill('↻')};
 z=plain.match(/(?:splits an? |turns )(\d+)°/i);
 if(z&&+z[1]>0&&+z[1]<=180)return {kind:'angle',values:[+z[1]]};
 z=plain.match(/(?:symbol|fraction) means one (half|third|quarter)/i);
 if(z)return {kind:'part',values:[1,({half:2,third:3,quarter:4})[z[1]]]};
 z=plain.match(/(\d+) identical \w+ cost (EC\$\d+(?:\.\d+)?)/i);
 if(z)return {kind:'table',values:[[z[1],z[2]],['1','?']]};
 z=plain.match(/(?:costs?|price of) (\d+) cents.*?costs? (\d+) cents/i);
 if(z)return {kind:'bars',values:[['',+z[1],'cents'],['',+z[2],'cents']]};
 z=plain.match(/two amounts of (\d+) cents and one of (\d+)/i);
 if(z)return {kind:'prices',values:[z[1]+'¢',z[1]+'¢',z[2]+'¢']};
 if(/one EC dollar|half of EC\$1\b/i.test(s))return {kind:'cash',values:[100]};
 const tags=plain.match(/EC\$\d+(?:\.\d+)?/g);
 if(tags?.length===3&&/pays .*two items priced/i.test(s))return {kind:'table',values:[['Paid',tags[0]],['Prices',tags.slice(1).join(' + ')]]};
 z=plain.match(/(\d+) (\w+) at (EC\$\d+(?:\.\d+)?) each and a \w+ for (EC\$\d+(?:\.\d+)?)/i);
 if(z)return {kind:'sequence',values:[z[1],'×',z[3],'+',z[4]]};
 z=plain.match(/(?:triangle’s corners|turns a triangle|corner of a (?:triangle|square|pentagon|hexagon|octagon)|^A square has four sides)/i);
 if(z)return {kind:'solid',values:[z[0].match(/triangle|square|pentagon|hexagon|octagon/i)[0].toLowerCase(),1]};

 let d=s.match(/(?:first digit (?:as|in)|digit in) (\d+(?: \d{3})*)/i);
 if(d)return {kind:'digits',values:[d[1].replaceAll(' ','')]};
 d=s.match(/Compare (\d+(?: \d{3})*), (\d+(?: \d{3})*) and (\d+(?: \d{3})*)/i);
 if(d)return {kind:'digits',values:d.slice(1).map(x=>x.replaceAll(' ',''))};
 d=s.match(/(?:just |comes )(before|after) (\d+(?: \d{3})*)/i);
 if(d)return {kind:'sequence',values:d[1]==='before'?['?',d[2]]:[d[2],'?']};
 d=s.match(/^Complete (\d+) ([+−-]) □ = (\d+)/i);
 if(d)return {kind:'missing',values:[+d[1],d[2],+d[3]]};
 d=s.match(/^Compare (\d+) and (\d+)\./i);
 if(d)return {kind:'bars',values:[['First',+d[1],''],['Second',+d[2],'']]};
 d=s.match(/Start with (\d+)\. Add (\d+)\. Take away one/i);
 if(d)return {kind:'sequence',values:[d[1],'+',d[2],'−','1']};
 d=s.match(/(\d+) (?:votes plus|votes\. Another group sends) (\d+) more/i);
 if(d)return {kind:'bars',values:[['Votes',+d[1],''],['More',+d[2],'']]};
 d=s.match(/(?:bar for|needs a row for) (\d+) votes?/i);
 if(d&&+d[1]<=20)return {kind:'votes',values:[+d[1],'Votes']};
 d=s.match(/A class has (\d+) votes\. A graph shows (\d+) blocks/i);
 if(d)return {kind:'bars',values:[['Class',+d[1],'votes'],['Graph',+d[2],'blocks']]};
 d=s.match(/(?:half|quarter) (?:a |of a )(kilogram|litre|metre|hour)/i);
 if(d)return {kind:'fractions',values:[[1,/half/i.test(s)?2:4]]};
 d=s.match(/(?:cake has|pizza has) (\d+) equal slices/i);
 if(d&&+d[1]>0&&+d[1]<=12)return {kind:'share',values:[+d[1]]};
 d=s.match(/(\d+) friends share (?:a|an|one) \w+ equally/i);
 if(d&&+d[1]>0&&+d[1]<=12)return {kind:'share',values:[+d[1]]};
 d=s.match(/(?:double|twice) (\d+) (kg|cm|m|g|cups?|cents?|L)\b/i);
 if(d)return {kind:'bars',values:[['',+d[1],d[2]],['',+d[1],d[2]]]};
 d=s.match(/(?:What is |Take )(\d+) (kg|cm|m|g|cups?|cents?|L) (?:less than|from) (\d+) \2/i);
 if(d)return {kind:'bars',values:[['Start',+d[3],d[2]],['Take away',+d[1],d[2]]]};
 d=s.match(/one (more|less) (\w+) than (\d+) (kg|cm|m|g|cups?|cents?|L)\b/i);
 if(d)return {kind:'sequence',values:[d[3]+' '+d[4],d[1]==='more'?'+':'−','1 '+d[2]]};
 d=s.match(/([A-Z]) is the midpoint of ([A-Z])([A-Z]), which is (\d+) cm/);
 if(d)return {kind:'segment',values:[d[2],d[1],d[3],d[4]+' cm']};
 d=s.match(/(?:location of|position of) ([A-Z])\?/);
 if(d)return {kind:'point',values:[d[1]]};
 d=s.match(/(?:between|joining|joins) ([A-Z]) and ([A-Z])\b/);
 if(d)return {kind:'segment',values:[d[1],'',d[2],'']};
 d=s.match(/(?:has|of) (\d+) (?:shells|cards|beads|points|tickets)[.,] (?:Jo has |)(\d+) times as many/i);
 if(d&&+d[2]<=10)return {kind:'sequence',values:Array(+d[2]).fill(d[1])};
 d=s.match(/(?:has|of) (\d+) (?:shells|cards|beads)\. Jo has one (quarter|third|half) as many/i);
 if(d)return {kind:'part',values:[+d[1],({quarter:4,third:3,half:2})[d[2]]]};
 d=s.match(/(\d+) groups of (\d+)/i);
 if(d&&+d[2]<=12)return {kind:'facts',values:[+d[1],'×',+d[2]]};
 d=s.match(/(\d+) h (\d+) min\b/);
 if(d)return {kind:'sequence',values:[d[1]+' h','+',d[2]+' min']};
 d=s.match(/(\d+) by (\d+) rectangle with a (\d+) by (\d+) corner/i);
 if(d&&+d[1]>+d[3]&&+d[2]>+d[4])return {kind:'corner',values:d.slice(1).map(Number)};
 d=s.match(/removes a (\d+) × (\d+) square from a (\d+) × (\d+) rectangle/i);
 if(d)return {kind:'sequence',values:[d[3]+' × '+d[4],'−',d[1]+' × '+d[2]]};
 if(/go \d+ right and \d+ up|along grid lines|moves \d+ (?:right|left) and|coordinates of the origin|which point is this/i.test(s)){
  const max=Math.max(10,...(s.match(/\d+/g)||[]).map(Number));
  if(max<=25)return {kind:'grid',values:[max]};
 }
 d=s.match(/Use (1 [a-z]+) ≈ ([\d.]+ [a-z]+)\. About how many [a-z]+ are in (\d+ [a-z]+)/i);
 if(d)return {kind:'table',values:[[d[1],d[2]],[d[3],'?']]};
 d=s.match(/(?:Use the order of operations\. Find|comes first in) (\d+) ([+−]) (\d+) ([×÷]) (\d+)/i);
 if(d)return {kind:'sequence',values:d.slice(1)};
 d=s.match(/(?:shares n \w+ among|divides n \w+ among) (\d+) friends equally\. Each gets (\d+)/i);
 if(d&&+d[1]<=10)return {kind:'sequence',values:Array(+d[1]).fill(d[2])};

 let m=s.match(/\b(?:measures|has|holds|contains) (\d+) (kg|g|mL|L|cups?|cm|m)\. What is (\d+) \2 less\?/i);
 if(m&&+m[1]>=+m[3]&&+m[3])return {kind:'bars',values:[['Start',+m[1],m[2]],['Take away',+m[3],m[2]]]};
 m=s.match(/^(?:What is |Calculate |Find )?(\d{1,4})\s*([+−×÷-])\s*(\d{1,4})(?:\s*=\s*\?)?[.?]?$/);
 if(m&&Math.max(+m[1],+m[3])>12&&+m[3]>0){
  if(/[+−-]/.test(m[2]))return {kind:'bars',values:[['First',+m[1],''],[m[2]==='+'?'Add':'Take away',+m[3],'']]};
  return {kind:'sequence',values:[m[1],m[2],m[3],'=','?']};
 }
 m=s.match(/(?:needs|Need) (\d+) (?:responses|replies|points)(?: and has|\. Got) (\d+)\b/i);
 if(m&&+m[1]>0)return {kind:'bars',values:[['Needed',+m[1],''],['So far',+m[2],'']]};
 m=s.match(/(?:Share|Divide) \d+ \w+ in the ratio (\d+) : (\d+)\./i);
 if(m&&+m[1]&&+m[2])return {kind:'bars',values:[['First share',+m[1],'blocks'],['Second share',+m[2],'blocks']]};
 m=s.match(/\b(\d+) by (\d+) rectangle\b/i);
 if(m&&+m[1]&&+m[2]&&!/corner|cut|L-shaped/i.test(s))return {kind:'rectangle',values:[+m[1],+m[2],'']};
 m=s.match(/\bsquare (?:of|with) side (\d+)\b/i);
 if(m&&+m[1])return {kind:'rectangle',values:[+m[1],+m[1],'']};
 m=s.match(/\b(?:begins|next in) (\d+), (\d+), (\d+)(?:\.|, …|$)/i);
 if(m)return {kind:'sequence',values:m.slice(1)};
 m=s.match(/(?:angle measures |measures |angle of )(\d+)°/i);
 if(m&&+m[1]>0&&+m[1]<=180)return {kind:'angle',values:[+m[1]]};
 m=s.match(/\b(?:from |shows )?(\d{1,2}:[0-5]\d) to (\d{1,2}:[0-5]\d)\b/);
 if(m)return {kind:'sequence',values:[m[1],'→',m[2]]};
 m=s.match(/(?:equals|equivalent to) (\d+)\/(\d+)\?/i);
 if(m&&+m[2]>0&&+m[1]<=+m[2]&&+m[2]<=16)return {kind:'fractions',values:[[+m[1],+m[2]]]};
 m=s.match(/^(\d+) (?:pupils )?chose (\w+) and (\d+) chose (\w+)\./i);
 if(m&&+m[1]&&+m[3])return {kind:'bars',values:[[m[2],+m[1],'votes'],[m[4],+m[3],'votes']]};
 m=s.match(/(?:rectangle|rectangular).*?\b(\d+)\s*(cm|m)\b\s*(?:by|×|and|,?\s*width|long and)\s*(\d+)\s*\2\b/i);
 if(m&&+m[1]&&+m[3])return {kind:'rectangle',values:[+m[1],+m[3],m[2]]};
 m=s.match(/^(?:Which is (?:greater|smaller|larger|less),?|Compare) (\d+)\/(\d+) (?:or|and) (\d+)\/(\d+)/i);
 if(m&&+m[1]<=+m[2]&&+m[3]<=+m[4]&&+m[2]>0&&+m[4]>0&&Math.max(+m[2],+m[4])<=16)return {kind:'fractions',values:[[+m[1],+m[2]],[+m[3],+m[4]]]};
 m=s.match(/^(?:Find |What is |Calculate )?(\d{1,2})\s*([+×−-])\s*(\d{1,2})(?:\s*=\s*\?)?[.?]?$/i);
 if(m&&+m[1]>0&&+m[3]>0&&Math.max(+m[1],+m[3])<=12&&(!/[-−]/.test(m[2])||+m[1]>=+m[3]))return {kind:'facts',values:[+m[1],m[2],+m[3]]};
 if(/(?:puts|has|worth more|worth less|greater value|which is more|coins?\s*[•:])/i.test(s)&&!/(?:each|twice|\d+\s+EC|two |three |four |five |change|cost|price|buys|“)/i.test(s)){
  const amounts=[...s.matchAll(/(?:EC)?\$(\d+(?:\.\d+)?)|(\d+)¢/g)].map(x=>x[1]?100*Number(x[1]):Number(x[2]));
  if(amounts.length>=2&&amounts.length<=6&&amounts.every(n=>Object.hasOwn(currency,n)))return {kind:'cash',values:amounts};
 }
 m=s.match(/\b(\d+) (cm|m|mm|km) by (\d+) \2\b/i);
 if(m&&+m[1]&&+m[3]&&!/corner|L-shaped|cut out/i.test(s))return {kind:'rectangle',values:[+m[1],+m[3],m[2]]};
 m=s.match(/\b(\d+) hundredths\b/i);
 if(m&&+m[1]<=100)return {kind:'hundred',values:[+m[1]]};
 m=s.match(/\b(\d+) pupils were asked and (\d+) replied/i);
 if(m)return {kind:'bars',values:[['Asked',+m[1],''],['Replied',+m[2],'']]};
 m=s.match(/(?:needs a row for|shows?) (\d+) votes? for (\w+)/i);
 if(m&&+m[1]<=15)return {kind:'votes',values:[+m[1],m[2]]};
 m=s.match(/\bfaces (north|south|east|west)\b/i);
 if(m)return {kind:'compass',values:[m[1].toLowerCase()]};
 m=s.match(/(?:starts at|from) ([A-Z]) (?:and continues forever through|through) ([A-Z])\b/);
 if(m)return {kind:'ray',values:m.slice(1)};
 if(/lines that (?:run straight|meet at a right angle|stay the same distance apart)/i.test(s)){
  return {kind:'lines',values:[/top to bottom/i.test(s)?'vertical':/left to right/i.test(s)?'horizontal':/right angle/i.test(s)?'cross':'pair']};
 }
 m=s.match(/(?:corners? of a |vertex of a |draws a |sides? of a |faces? of a |edges? of a |vertices of a |of a |of an? |of the |of \d+ separate )(square pyramid|cube|cuboid|cylinder|cone|rectangle|square|triangle|pentagon|hexagon|sphere)s?\b/i);
 if(m&&!/triangular|cross-section|pyramid base|square units|square (?:cm|m|km)|square centimetres/i.test(s))return {kind:'solid',values:[m[1].toLowerCase().replace('square pyramid','pyramid'),Number(s.match(/(\d+) separate /)?.[1]||1)]};
 const fr=[...s.matchAll(/\b(\d+)\/(\d+)\b/g)].map(x=>[+x[1],+x[2]]);
 if(fr.length&&fr.length<=2&&fr.every(([n,d])=>n>0&&n<=d&&d<=16)&&!/[“”]/.test(s))return {kind:'fractions',values:fr};
 m=s.match(/(?:starts|leaves|arrives|ends|docks|clock|time| at | from )/i);
 const times=[...s.matchAll(/\b(\d{1,2}):([0-5]\d)\b/g)];
 if(m&&times.length&&times.length<=2&&!/“/.test(s))return {kind:'clocks',values:times.map(t=>t[0])};
 m=s.match(/^Add (\d+\.\d+) and (\d+\.\d+)\./);
 if(m)return {kind:'decimals',values:m.slice(1)};
 m=s.match(/(?:product of|multiply) (\d+) (?:and|by) (\d+)\b/i);
 if(m&&+m[1]<=12&&+m[2]<=12&&!/adding|subtract/i.test(s))return {kind:'facts',values:[+m[1],'×',+m[2]]};
 m=s.match(/(?:has|holds) (\d+) (g|kg|mL|L|cm|m) of \w+\. It sets aside (\d+) \2/i);
 if(m)return {kind:'bars',values:[['Total',+m[1],m[2]],['Set aside',+m[3],m[2]]]};
 m=s.match(/(\d+) (kg|m|L|h) (\d+) (g|cm|mL|min)\b/);
 if(m&&!/says|“/.test(s))return {kind:'sequence',values:[m[1]+' '+m[2],'+',m[3]+' '+m[4]]};
 m=s.match(/(\d+) (?:jugs|bottles|bags|boxes|baskets) (?:with|of) (\d+) (L|mL|g|kg) each/i);
 if(m&&+m[1]<=12)return {kind:'sequence',values:Array(+m[1]).fill(m[2]+' '+m[3])};
 const prices=s.match(/EC\$\d+(?:\.\d{1,2})?/g);
 if(prices?.length===2&&!/“|round|greater|less|more|change|each/i.test(s))return {kind:'prices',values:prices};
 m=s.match(/(?:two packets at|two items at) (EC\$\d+(?:\.\d{1,2})?) each/);
 if(m)return {kind:'prices',values:[m[1],m[1]]};
}
if(typeof document==='undefined'){module.exports={model,currency};return}
const by=id=>document.getElementById(id);
function add(parent,tag,cls='',text=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
}
function button(parent,name,fn){
 const b=add(parent,'button','',name);b.type='button';b.onclick=fn;return b;
}
function coin(parent,n){
 const img=add(parent,'img');img.alt=label(n);img.src='ec/'+currency[n];img.loading='lazy';
}
const shapes={
 octagon:'<path d="M32 4H68L92 28V60L68 84H32L8 60V28Z"/>',
 circle:'<circle cx="50" cy="44" r="35"/>',
 triangle:'<path d="M50 6L94 78H6Z"/>',
 rectangle:'<rect x="5" y="18" width="90" height="52"/>',
 square:'<rect x="16" y="10" width="68" height="68"/>',
 pentagon:'<path d="M50 4L92 35L76 82H24L8 35Z"/>',
 hexagon:'<path d="M28 6H72L94 44L72 82H28L6 44Z"/>',
 sphere:'<circle cx="50" cy="44" r="36"/><ellipse cx="50" cy="44" rx="36" ry="10" fill="none" stroke-dasharray="4 3"/><ellipse cx="38" cy="26" rx="8" ry="5" stroke="none" fill="white"/>',
 cylinder:'<path d="M18 18V69A32 12 0 0 0 82 69V18Z"/><ellipse cx="50" cy="18" rx="32" ry="12" fill="#b4f5db"/>',
 cone:'<path d="M50 5L14 67A36 14 0 0 0 86 67Z"/><path d="M14 67A36 14 0 0 1 86 67" fill="none" stroke-dasharray="4 4"/>',
 pyramid:'<path d="M50 5L6 63L62 82L94 59Z"/><path d="M50 5L62 82L94 59Z" fill="#198577"/>',
 cube:'<path d="M12 25L39 8H89V60L62 77H12Z"/><path d="M12 25L39 8H89L62 25Z" fill="#c0f4ec"/><path d="M62 25L89 8V60L62 77Z" fill="#198577"/>',
 cuboid:'<path d="M4 36L29 19H96V52L71 69H4Z"/><path d="M4 36L29 19H96L71 36Z" fill="#c0f4ec"/><path d="M71 36L96 19V52L71 69Z" fill="#198577"/>'
};
function illustrateOptions(grid){
 const nodes=[...grid.children];
 const tokens=nodes.map(el=>el.textContent.replace(/^[A-Z][.)]\s*/,'').trim().toLowerCase());
 const allShapes=tokens.every(t=>Object.hasOwn(shapes,t));
 const denominations=Object.keys(currency).map(Number);
 const amounts=tokens.map(t=>denominations.find(n=>label(n).toLowerCase()===t));
 const cash=amounts.filter(Boolean).length>=2&&tokens.every((t,i)=>amounts[i]||t==='neither');
 if(!allShapes&&!cash)return;
 nodes.forEach((el,i)=>{
  if(el.querySelector('img,svg'))return;
  const box=add(el,'span','mq-sample');box.setAttribute('aria-hidden','true');
  if(allShapes)box.innerHTML='<svg viewBox="0 0 100 88" fill="#5fd7b7" stroke="#064e51" stroke-width="3">'+shapes[tokens[i]]+'</svg>';
  else if(amounts[i])coin(box,amounts[i]);
  else box.textContent='—';
 });
}
function draw(host,{kind,values}){
 const art=add(host,'div','mq-art');art.dataset.model=kind;
 function diagram(content,desc){
  const box=add(art,'span','mq-diagram');
  box.innerHTML='<svg viewBox="0 0 200 160" role="img">'+content+'</svg>';
  box.firstChild.setAttribute('aria-label',desc);
 }
 if(kind==='diagonal'){
  diagram('<path fill="#72d6b2" stroke="#164368" stroke-width="3" d="M30 10H170V150H30Z M30 10L170 150"/>','Square divided along its diagonal');
 }else if(kind==='digits'){
  const table=add(art,'table','mq-table');
  for(const v of values){
   const row=add(table,'tr');
   const len=Math.max(...values.map(x=>x.length));
   for(const ch of v.padStart(len))add(row,'td','',ch);
  }
 }else if(kind==='turn'){
  const [face,n,side]=values;
  const row=add(art,'div','mq-row');
  add(row,'b','','Start '+({up:'↑',down:'↓',left:'←',right:'→'})[face]);
  for(let i=0;i<+n;i++)add(row,'b','',side==='right'?'↻':'↺');
  add(art,'small','','Each arrow after the start means a quarter turn.');
 }else if(kind==='minute'){
  const a=+values[0]*Math.PI/6;
  diagram('<circle cx="100" cy="80" r="75" fill="#e8fbfa"/>'+Array.from({length:12},(_,i)=>'<text text-anchor="middle" x="'+(100+62*Math.sin(i*Math.PI/6))+'" y="'+(85-62*Math.cos(i*Math.PI/6))+'">'+(i||12)+'</text>').join('')+'<path d="M100 80L'+(100+49*Math.sin(a))+' '+(80-49*Math.cos(a))+'" stroke="#085a54" stroke-width="4"/>','Minute hand starts at '+values[0]);
  add(art,'div','',values[1]+' min ↻');
 }else if(kind==='part'){
  add(art,'strong','','Whole group · '+values[0]);
  const strip=add(art,'div','mq-strip');
  for(let i=0;i<values[1];i++)add(strip,'i',i===0?'on':'');
 }else if(kind==='frame'){
  const frame=add(art,'div','mq-hundred');frame.style.gridTemplateColumns='repeat(5,1fr)';
  frame.setAttribute('aria-label','Ten frame with '+values[0]+' counters');frame.setAttribute('role','img');
  for(let i=0;i<10;i++)add(frame,'i',i<values[0]?'on':'');
 }else if(kind==='share'){
  const n=values[0];
  diagram('<circle cx="100" cy="80" r="70" fill="#ffd076" stroke="#794218" stroke-width="3"/>'+Array.from({length:n},(_,i)=>'<path transform="rotate('+i*360/n+' 100 80)" d="M100 80V10" stroke="#794218" stroke-width="2"/>').join(''),n+' equal shares');
 }else if(kind==='missing'){
  const [a,op,c]=values,total=op==='+'?c:a,known=op==='+'?a:c;
  if(total>0&&known<=total){
   add(art,'b','','Whole · '+total);
   const strip=add(art,'div','mq-strip');
   const first=add(strip,'i','on');first.style.flex=known;
   const other=add(strip,'i');other.style.flex=total-known;
   add(art,'strong','',known+' and ?');
  }
 }else if(kind==='point'||kind==='segment'){
  let line=kind==='point'?'':'<path d="M20 80H180" stroke="#1c5264" stroke-width="3"/>';
  for(const [i,name] of values.slice(0,3).entries())if(name){
   const x=kind==='point'?100:20+i*80;
   line+='<circle cx="'+x+'" cy="80" r="5"/><text x="'+x+'" y="63" text-anchor="middle">'+name+'</text>';
  }
  diagram(line,values.join(' '));if(values[3])add(art,'strong','',values[3]);
 }else if(kind==='corner'){
  const [a,b,c,d]=values,k=Math.min(170/a,130/b);
  diagram('<path fill="#aae7cb" stroke="#135044" stroke-width="2" d="M10 10h'+(a-c)*k+'v'+d*k+'h'+c*k+'v'+(b-d)*k+'h-'+a*k+'Z"/>','Rectangle with a corner removed');
  add(art,'div','','Whole '+a+' × '+b+' · Corner '+c+' × '+d);
 }else if(kind==='grid'){
  const n=values[0],step=130/n;
  let path='';
  for(let i=0;i<=n;i++){
   path+='<path d="M20 '+(140-step*i)+'h130M'+(20+i*step)+' 140V10" stroke="'+(i?'#8aa4af':'#13384f')+'" stroke-width="'+(i?0.6:2)+'"/>';
   if(i&&i%5===0)path+='<text font-size="10" x="'+(15+step*i)+'" y="153">'+i+'</text><text font-size="10" x="3" y="'+(143-step*i)+'">'+i+'</text>';
  }
  diagram(path+'<text x="158" y="143">x</text><text x="16" y="9" font-size="10">y</text>','Blank square grid with one unit per square');
 }else
 if(kind==='hundred'){
  const frame=add(art,'div','mq-hundred');frame.setAttribute('role','img');frame.setAttribute('aria-label',values[0]+' shaded squares in a hundred grid');
  for(let i=0;i<100;i++)add(frame,'i',i<values[0]?'on':'');
 }else if(kind==='solid'){
  if(values[1]>1)add(art,'div','','One of '+values[1]+' solids');
  diagram('<g transform="translate(22 10) scale(1.55)" fill="#69dcbc" stroke="#164866" stroke-width="2">'+shapes[values[0]]+'</g>',values[0]);
 }else if(kind==='lines'){
  const path={vertical:'M100 10V150',horizontal:'M10 80H190',pair:'M15 50H185 M15 110H185',cross:'M100 10V150 M10 80H190 M100 66H114V80'};
  diagram('<path stroke="#165c7d" stroke-width="4" fill="none" d="'+path[values[0]]+'"/>','Lines described in the question');
 }else if(kind==='ray'){
  diagram('<path d="M22 80H180M165 66L180 80L165 94" fill="none" stroke="#087b78" stroke-width="4"/><circle cx="22" cy="80" r="5"/><circle cx="110" cy="80" r="5"/><text x="16" y="64">'+values[0]+'</text><text x="104" y="64">'+values[1]+'</text>','Start at '+values[0]+' and continue through '+values[1]);
 }else if(kind==='compass'){
  const deg={north:0,east:90,south:180,west:270}[values[0]];
  diagram('<g text-anchor="middle" fill="#133856"><text x="100" y="18">N</text><text x="100" y="155">S</text><text x="30" y="86">W</text><text x="170" y="86">E</text></g><circle cx="100" cy="80" r="52" fill="#e2f8fa"/><path transform="rotate('+deg+' 100 80)" d="M100 31L117 98L100 85L83 98Z" fill="#aa3516"/>','Start facing '+values[0]);
 }else if(kind==='clocks'){
  const row=add(art,'div','mq-row');
  for(const time of values){
   const [h,m]=time.split(':').map(Number);
   const box=add(row,'div');renderQuestionVisual({clock:[h%12||12,m]},box);
   box.querySelector('svg').setAttribute('aria-label','Clock showing '+time);add(box,'div','',time);
  }
 }else if(kind==='decimals'){
  const table=add(art,'table','mq-table');
  for(const v of values){
   const [a,b]=v.split('.'),r=add(table,'tr');
   for(const part of [a,'.',...b])add(r,'td','',part);
  }
 }else if(kind==='prices'){
  const row=add(art,'div','mq-row mq-tags');for(const v of values)add(row,'b','',v);
 }else if(kind==='votes'){
  add(art,'strong','',values[1]);
  const row=add(art,'div','mq-row');row.setAttribute('aria-label',values[0]+' votes');
  for(let i=0;i<values[0];i++)add(row,'i');
 }else
 if(kind==='shapes'){
  const row=add(art,'div','mq-row');
  for(const v of values){
   const name=({'△':'triangle','▭':'rectangle','○':'circle','◯':'circle','□':'square'})[v];
   const box=add(row,'span','mq-shape');
   box.innerHTML='<svg viewBox="0 0 100 88" role="img" aria-label="'+v+'" fill="#84e1ca" stroke="#10435c" stroke-width="3">'+shapes[name]+'</svg>';
  }
 }else if(kind==='table'){
  const table=add(art,'table','mq-table');
  for(const valuesRow of values){const tr=add(table,'tr');valuesRow.forEach((v,i)=>add(tr,i?'td':'th','',v))}
 }else if(kind==='positions'){
  const row=add(art,'div','mq-row mq-positions');
  for(const v of values){
   const cell=add(row,'b','',v);
   const key=MQPictures.identify(v);
   if(key)MQPictures.draw(cell,[{key,label:'',marks:'●'}]);
  }
 }else if(kind==='cash'){
  art.classList.add('mq-cash');
  for(const n of values){const f=add(art,'figure',n>=500?'note':'');coin(f,n);add(f,'figcaption','',label(n))}
 }else if(kind==='sequence'){
  const row=add(art,'div','mq-row');for(const v of values)add(row,'b','',v);
 }else if(kind==='bars'){
  const max=Math.max(...values.map(r=>r[1]));
  for(const [name,n,u] of values){
   add(art,'strong','',name+' · '+n+' '+u);
   if(n===0)continue;
   const strip=add(art,'div','mq-strip');strip.style.width=100*n/max+'%';
   const count=/block|cube/i.test(u)&&max<=15?n:1;
   for(let i=0;i<count;i++)add(strip,'i','on');
  }
 }else if(kind==='fractions'){
  for(const [a,b] of values){
   add(art,'strong','',a+'/'+b);
   const row=add(art,'div','mq-strip');
   for(let i=0;i<b;i++)add(row,'i',i<a?'on':'');
  }
 }else if(kind==='angle'){
  const a=values[0]*Math.PI/180;
  art.innerHTML='<svg viewBox="0 0 320 155" role="img" aria-label="Angle of '+values[0]+' degrees"><path d="M290 135H155L'+(155+126*Math.cos(a))+' '+(135-126*Math.sin(a))+'" stroke="#075d59" stroke-width="5" fill="none"/><path d="M193 135A38 38 0 0 0 '+(155+38*Math.cos(a))+' '+(135-38*Math.sin(a))+'" stroke="#ad4214" stroke-width="3" fill="none"/></svg>';
 }else if(kind==='rectangle'){
  const [w,h,u]=values,k=Math.min(270/w,140/h);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 400 200');svg.setAttribute('role','img');svg.setAttribute('aria-label',w+' '+u+' by '+h+' '+u);
  svg.innerHTML='<rect x="40" y="40" width="'+w*k+'" height="'+h*k+'" fill="#beedd2" stroke="#085e48" stroke-width="2"/><text x="'+(40+w*k/2)+'" y="28" text-anchor="middle">'+w+' '+u+'</text><text x="'+(50+w*k)+'" y="'+(46+h*k/2)+'">'+h+' '+u+'</text>';
  art.append(svg);
 }else if(kind==='facts'){
  const [a,op,b]=values;
  const row=n=>{const r=add(art,'div','mq-row');r.setAttribute('role','img');r.setAttribute('aria-label',n+' counters');for(let i=0;i<n;i++)add(r,'i');return r};
  if(op==='×'){add(art,'strong','',a+' groups of '+b);row(b)}
  else if(op==='+'){row(a);add(art,'strong','','+');row(b)}
  else {row(a);add(art,'strong','','Take away '+b)}
 }
 return art;
}
function pad(card,tools){
 let panel;
 const toggle=button(tools,'My working',()=>{
  if(panel){panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));return}
  panel=add(card,'section','mq-pad');tools.after(panel);toggle.setAttribute('aria-expanded','true');
  const notes=add(panel,'textarea');notes.placeholder='Write your working here. It clears on the next question.';notes.setAttribute('aria-label','Working notes');
  add(panel,'p','','Choose a piece. Drag it or use the arrow keys. Delete removes it.');
  const palette=add(panel,'div','mq-palette'),board=add(panel,'div','mq-board');
  function piece(value){
   if(board.children.length>=40)return;
   const el=button(board,typeof value==='number'?'':value,()=>{});el.setAttribute('aria-label',typeof value==='number'?label(value):({'🔵':'Blue counter','🟠':'Orange counter','▲':'Triangle','■':'Square'})[value]);
   if(typeof value==='number')coin(el,value);
   const move=(x,y)=>{el.style.left=Math.max(0,Math.min(board.clientWidth-el.offsetWidth,x))+'px';el.style.top=Math.max(0,Math.min(board.clientHeight-el.offsetHeight,y))+'px'};
   const i=board.children.length-1,cols=Math.max(1,Math.floor(board.clientWidth/48));move(i%cols*48,Math.floor(i/cols)*48);
   el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);el.focus()};
   el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){const r=board.getBoundingClientRect();move(e.clientX-r.left-23,e.clientY-r.top-23)}};
   el.onkeydown=e=>{
    if(e.key==='Delete')el.remove();
    const d={ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]}[e.key];
    if(d){e.preventDefault();move(el.offsetLeft+d[0],el.offsetTop+d[1])}
   };
  }
  for(const v of ['🔵','🟠','▲','■',5,10,25,100,500,1000,2000,5000,10000])button(palette,typeof v==='number'?label(v):v,()=>piece(v));
  button(panel,'Clear pieces',()=>board.replaceChildren());
 });toggle.setAttribute('aria-expanded','false');
}
function zoom(visual){
 const dialog=add(document.body,'dialog','mq-zoom');dialog.setAttribute('aria-label','Enlarged picture');
 const close=button(dialog,'Close picture',()=>dialog.close());
 const copy=visual.cloneNode(true);copy.removeAttribute('id');copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
 copy.querySelectorAll('details,.mq-tools,.mq-pad').forEach(n=>n.remove());dialog.append(copy);
 dialog.onclose=()=>dialog.remove();dialog.showModal();close.focus();
}
window.MQBook={model,bind(p,q){
 p.dataset.model=q.model||'';
 p.dataset.topic=q.topic||'';
 p.dataset.strand=q.strand||'';
},solution(host,q){
 const box=add(host,'span','mq-solution');
 const spec=model(q.question,q.model);
 if(spec?.kind==='facts'){
  const [a,op,b]=spec.values;
  add(box,'span','',a+' '+op+' '+b+' = '+q.options[q.answer]);
  if(op==='×'&&a*b<=48){
   for(let i=0;i<a;i++){
    const row=add(box,'span','mq-row');
    for(let j=0;j<b;j++)add(row,'i');
   }
  }
 }else{
  add(box,'span','','Correct choice · '+String.fromCharCode(65+q.answer));
  const chosen=by('answers').children[q.answer];
  if(chosen){const sample=chosen.cloneNode(true);sample.removeAttribute('id');sample.disabled=true;box.append(sample)}
 }
}};
const sources={
 maBookPrompt:['maControls'],question:['answers','qMeta','questionVisual'],basicPrompt:['','basicQuestionNumber','reasonChoices'],
 advQuestion:['advChoices','advProgress'],cpeaPrompt:['cpeaChoices','cpeaQuestionMeta','cpeaFigure'],
 discoveryQuestion:['discoveryAnswers','discoveryTaxonomy','labModel']
};
function decorate(p){
 const [answers,meta,visual]=sources[p.id]||[];
 const path=p.classList.contains('path-prompt'),teacher=p.closest('.bq');
 let card=p.closest('.question-pair')||p.parentElement;
 if(!card||!p.textContent.trim())return;
 if(p.id==='maBookPrompt'&&p.parentElement.hidden)return;
 if(path&&!p.nextElementSibling?.nextElementSibling?.querySelector('button')){
  const picture=p.nextElementSibling;
  card=document.createElement('section');p.before(card);card.append(p);if(picture)card.append(picture);
 }
 const data=p.textContent,info=by(meta)?.textContent||'',name=(p.dataset.topic||info)+' '+(p.dataset.strand||'');
 const formal=p.id==='question'&&by('modeKicker').textContent.includes('FORMAL');
 const tone=formal?'formal':/pattern|relationship|algebra|\.NP\./i.test(name)?'patterns':/\.GT\.|\.UM\.|geometry|measurement|geometric|money|length|clock|angle|shape|mass/i.test(name)||teacher?.matches('.cash,.shape')?'measure':/\.DH\.|data|probability|graph|survey|statistics/i.test(name)?'data':'number';
 card.classList.add('mq-card');card.dataset.tone=tone;p.classList.add('mq-stem');
 const head=add(card,'div','mq-head');card.prepend(head);
 add(head,'span','',formal?'Formal assessment':p.dataset.topic||({question:by('topic')?.textContent,basicPrompt:'Basic Math Skills',advQuestion:by('advTopic')?.textContent,cpeaPrompt:'CPEA Practice',discoveryQuestion:'Discovery Lab'})[p.id]||(teacher?'Teacher assignment':'Learning journey'));
 const count=(p.dataset.position||info).match(/(\d+)\s*(?:of|\/)\s*(\d+)/i);
 if(count&&+count[2]){
  const percent=Math.round(100*count[1]/count[2]);
  add(head,'span','',count[1]+' of '+count[2]+' · '+percent+'%');
  const meter=add(head,'progress');meter.max=+count[2];meter.value=+count[1];meter.setAttribute('aria-label','Question position');
 }
 if(data.length>72&&p.childElementCount===0){
  const split=data.match(/^([\s\S]+?[.!?])\s+((?:How|What|Which|Find|Calculate|Explain|Choose|Is |Can |Does |Who )[\s\S]+)$/);
  if(split){p.textContent=split[1]+' ';add(p,'span','mq-ask',split[2])}
 }
 const tools=add(card,'div','mq-tools');head.after(tools);
 const grid=by(answers)||teacher?.querySelector('.tiles')||(path?p.nextElementSibling?.nextElementSibling:null);
 if(!teacher&&grid?.querySelector('button')){
  grid.classList.add('mq-grid');
  if(!path&&!by(visual)?.querySelector('img[src^="ec/"]:not(details img)'))illustrateOptions(grid);
 }
 let picture=by(visual)||(path?p.nextElementSibling:teacher?card.querySelector('.bloom-model,.question-copy>div:has(svg),.picture-data'):null);
 const original=picture&&!picture.hidden&&picture.querySelector('svg:not(details svg),img:not(details img),canvas,.objects');
 const rule=!original&&(!teacher||!picture)&&model(data,p.dataset.model||'');
 if(rule){
  const art=draw(card,rule);p.after(art);
  if(p.dataset.model&&picture&&!original&&picture.firstElementChild?.textContent===p.dataset.model)picture.firstElementChild.hidden=true;
  picture=art;
 }
 if(picture&&!picture.hidden&&(rule||original||picture.querySelector('div:not(details div)'))){
  button(tools,'Enlarge',()=>zoom(picture));
 }
 if(teacher&&grid){card.append(grid);grid.classList.add('mq-grid')}
 const existing=p.parentElement.querySelector('button.secondary-button');
 if(existing?.textContent.includes('Read aloud'))tools.append(existing);
 else if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
  button(tools,'Read aloud',()=>{
   const synth=window.speechSynthesis;if(synth.speaking||synth.pending){synth.cancel();return}
   const text=[data,picture?.innerText,grid?.innerText].filter(Boolean).join('. ').replaceAll('×',' times ').replaceAll('÷',' divided by ');
   const line=new SpeechSynthesisUtterance(text);line.lang='en-GB';line.rate=.85;synth.speak(line);
  });
 }
 for(const [symbol,size] of [['A−','1.25rem'],['A+','2rem']]){
  const b=button(tools,symbol,()=>document.documentElement.style.setProperty('--mq-font',size));
  b.setAttribute('aria-label',symbol==='A+'?'Larger text':'Smaller text');
 }
 pad(card,tools);
 if((answers||teacher)&&grid?.children.length&&grid.parentElement===card){const hint=add(card,'p','mq-hint','Choose the correct answer.');grid.before(hint)}
}
function refresh(p){
 const card=p.closest('.question-pair')||p.parentElement;
 if(!card)return;
 if(p.id!=='maBookPrompt'||p.textContent)window.speechSynthesis?.cancel();
 const old=card.querySelector(':scope > .mq-tools');
 const read=old?.querySelector('.secondary-button');if(read)p.after(read);
 card.querySelectorAll(':scope > .mq-head,:scope > .mq-tools,:scope > .mq-pad,:scope > .mq-hint,.mq-art').forEach(e=>e.remove());
 decorate(p);
}
document.addEventListener('DOMContentLoaded',()=>{
 for(const id of Object.keys(sources)){
  const p=by(id);if(!p)continue;
  const watch=new MutationObserver(()=>{watch.disconnect();refresh(p);observe()});
  function observe(){watch.observe(p,{childList:true})}
  refresh(p);observe();
 }
 const selector='.bq .question-copy>strong,.path-prompt';
 function scan(root){
  const nodes=root.matches?.(selector)?[root]:root.querySelectorAll(selector);
  for(const p of nodes)if(p.isConnected&&!p.classList.contains('mq-stem'))decorate(p);
 }
 scan(document);
 new MutationObserver(changes=>{
  for(const change of changes)for(const el of change.addedNodes)if(el.nodeType===1&&el.isConnected)scan(el);
 }).observe(document.body,{childList:true,subtree:true});
});
})();
