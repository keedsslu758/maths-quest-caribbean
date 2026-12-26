// Only use givens in the displayed prompt. Do not read answer keys or marking notes.
(() => {
'use strict';
const currency={5:'5c.webp',10:'10c.webp',25:'25c.jpg',100:'1.webp',500:'5.webp',1000:'10.jpg',2000:'20.webp',5000:'50.jpg',10000:'100.webp'};
const label=n=>n<100?n+'¢':'EC$'+n/100;
// Draw from explicit givens only. Text interpolated below is limited to
// single Latin letters, numeric captures, and fixed strings.
function geometry(s){
 let m,ink='',height=174;
 const teal='#00766c',orange='#b64112';
 const path=(d,c='#124568',w=3,fill='none')=>ink+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="'+fill+'"/>';
 const dot=(x,y)=>ink+='<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+orange+'"/>';
 const tag=(x,y,t,size=17)=>ink+='<text x="'+x+'" y="'+y+'" fill="#103650" font-size="'+size+'" font-weight="700" text-anchor="middle">'+t+'</text>';
 const rad=d=>d*Math.PI/180;
 const polar=(d,r,x=160,y=134)=>[x+r*Math.cos(rad(d)),y-r*Math.sin(rad(d))];
 function arrow(x,y,d,c){
  path('M'+polar(d+155,12,x,y)+'L'+[x,y]+'L'+polar(d-155,12,x,y),c);
 }
 function line(x,y,u,v,c){
  const d=Math.atan2(y-v,u-x)*180/Math.PI;
  path('M'+[x,y]+'L'+[u,v],c);arrow(x,y,d+180,c);arrow(u,v,d,c);
 }
 function point(x,t,y=80){dot(x,y);if(t)tag(x,y+25,t)}
 function angle(d,split,label){
  path('M160 134H206 A46 46 0 '+(d>180?1:0)+' 0 '+polar(d,46)+'Z','none',0,'#c1f2e7');
  path('M280 134H160L'+polar(d,120));
  path(d===90?'M184 134v-24h-24':'M206 134A46 46 0 0 0 '+polar(d,46),orange);
  if(split)path('M160 134L'+polar(d/2,108),teal);
  dot(160,134);
  if(label)tag(160,162,d+'°');
 }
 if((m=s.match(/([A-Z]) lies between ([A-Z]) and ([A-Z])\. [A-Z]{2} = (\d+) cm and [A-Z]{2} = (\d+) cm/))){
  const x=24+272*m[4]/(+m[4]+ +m[5]);
  path('M24 80H296');path('M24 80H'+x,teal);
  point(24,m[2]);point(x,m[1]);point(296,m[3]);
  tag(Math.max(32,(24+x)/2),58,m[4]+' cm');tag(Math.min(288,(296+x)/2),58,m[5]+' cm');
 }else if((m=s.match(/both segments ([A-Z])([A-Z]) and ([A-Z])([A-Z])/))){
  const common=[m[1],m[2]].find(t=>m[3]===t||m[4]===t);
  if(!common)return null;
  path('M52 108L160 40L268 108');point(52,m[1]===common?m[2]:m[1],108);point(160,common,40);point(268,m[3]===common?m[4]:m[3],108);
 }else if((m=s.match(/marks (\d+) points on a line/))&&+m[1]>1&&+m[1]<=40){
  path("M12 80H308","#124568",1.5);arrow(12,80,180);arrow(308,80,0);for(let i=0;i<m[1];i++)ink+='<circle cx="'+(36+i*248/(m[1]-1))+'" cy="80" r="'+Math.min(5,85/m[1])+'" fill="#b64112"/>';
 }else if((m=s.match(/(?:has endpoints |straight segment between )([A-Z]) and ([A-Z])|same segment as ([A-Z])([A-Z])|dimensions (?:of |does )a line segment/))){
  path('M50 80H270');point(50,m[1]||m[3]);point(270,m[2]||m[4]);
 }else if((m=s.match(/starts at ([A-Z]) and (?:continues forever|passes) through ([A-Z])|dimensions (?:of |does )a ray/))){
  path('M45 80H290');arrow(290,80,0);point(45,m[1]);point(194,m[2]);
 }else if((m=s.match(/both directions through ([A-Z]) and ([A-Z])|dimensions (?:of |does )a straight line/))){
  line(20,80,300,80);if(m[1]){point(90,m[1]);point(230,m[2])}
 }else if((m=s.match(/exact location of ([A-Z])|dimensions (?:of |does )a point/))){
  point(160,m[1]);
 }else if(/dimensions (?:of |does )a plane/.test(s)){
  path('M40 126L108 38H280L212 126Z',teal,3,'#c1f2e7');
 }else if(/(?:lines|roads|paths) .*?(?:stay the same distance apart|cross at (?:90°|one point)|meet at a right angle|run straight from)/i.test(s)){
  m=s.match(/(?:Roads|Paths) ([A-Z]) and ([A-Z])/);
  if(/top to bottom/.test(s)){line(114,18,114,150);line(206,18,206,150,teal)}
  else if(/90°|right angle/.test(s)){
   line(34,86,286,86);line(160,14,160,158,teal);path('M180 86V66H160',orange);
   if(m){tag(50,68,m[1]);tag(185,32,m[2])}
  }else if(/cross/.test(s)){line(35,134,285,38);line(35,38,285,134,teal)}
  else{
   const dy=/left to right/.test(s)?0:30;
   line(34,60,286,60-dy);line(34,136,286,136-dy,teal);
   if(m){tag(50,40,m[1]);tag(50,116,m[2])}
  }
 }else if((m=s.match(/Two triangle angles are (\d+)° and (\d+)°/))){
  const a=Math.tan(rad(m[1])),b=Math.tan(rad(m[2])),w=Math.min(246,110*(1/a+1/b)),x=160-w/2,y=160+w/2;
  path('M'+[x,136]+'H'+y+'L'+[x+w*b/(a+b),136-w*a*b/(a+b)]+'Z',teal,3,'#def7ef');
  tag(x,158,m[1]+'°');tag(y,158,m[2]+'°');tag(x+w*b/(a+b),126-w*a*b/(a+b),'?');
 }else if((m=s.match(/Two equal angles and a (\d+)° angle form a straight line/))){
  path('M26 134H294M'+polar(90-m[1]/2,105)+'L160 134L'+polar(90+m[1]/2,105));
  tag(160,22,m[1]+'°');tag(101,100,'x');tag(219,100,'x');
 }else if((m=s.match(/\b(?:measures |splits an? )(\d+)°/))&&+m[1]<=180&&+m[1]>0){
  angle(+m[1],/splits/.test(s),true);
 }else if(/common endpoint of the rays|smaller than a right angle/.test(s)){
  angle(55,false,false);arrow(280,134,0);arrow(...polar(55,120),55);
 }else if(/degrees make a right angle/.test(s)){
  angle(90,false,false);
 }else if((m=s.match(/turns (\d+)°.*complete a full turn|how many degrees are in a quarter turn|half a turn in degrees|right angles make a full turn|size of one full turn/i))){
  const d=m[1]?+m[1]:/half/i.test(s)?180:/quarter/i.test(s)?90:360;
  ink+='<circle cx="160" cy="86" r="59" fill="#e4faf6" stroke="#799baa" stroke-dasharray="4 4"/>';
  const end=polar(90-d,59,160,86);
  path('M160 27V86L'+end);dot(160,86);
  if(d===360)path('M160 27A59 59 0 1 1 159.9 27',orange);
  else path('M160 27A59 59 0 '+(d>180?1:0)+' 1 '+end,orange);
  arrow(...end,-d,orange);if(m[1])tag(250,90,d+'°');
 }else if((m=s.match(/\((\d+),\s*(\d+)\)/))&&/reflects|move |move\b|directly above|along grid lines|coordinate of/i.test(s)){
  const points=[...s.matchAll(/\((\d+),\s*(\d+)\)/g)];
  const n=Math.max(10,...s.match(/\d+/g).map(Number),+m[1]+ +(s.match(/right (\d+)/)?.[1]||0),+m[2]+ +(s.match(/up (\d+)|(\d+) up/)?.slice(1).find(Boolean)||0));
  if(n>30)return null;
  height=306;
  const k=250/n;
  for(let i=0;i<=n;i++){
   const x=36+i*k,y=270-i*k;
   path('M36 '+y+'H286M'+x+' 270V20','#b5d1d9',1);
   if(i%(n>14?2:1)===0){tag(x,289,i,13);if(i)tag(16,y+5,i,13)}
  }
  path('M36 15V270H296');tag(308,275,'x');tag(35,14,'y');
  if(/y = x/.test(s)){path('M36 270L286 20',teal,2);tag(77,36,'y = x',14)}
  for(const p of points)dot(36+k*p[1],270-k*p[2]);
 }else if((m=s.match(/(\d+) (?:identical squares are placed|equal squares are joined)|joins two equal squares/))&&+(m[1]||2)<=16){
  const n=+(m[1]||2),a=Math.min(100,280/n);
  for(let i=0;i<n;i++)path('M'+[160+(i-n/2)*a,84-a/2]+'h'+a+'v'+a+'h-'+a+'Z',teal,2,'#d1f4ed');
 }else if((m=s.match(/rectangle has perimeter (\d+) m and width (\d+) m/))){
  path('M50 44H244V140H50Z',teal,3,'#d1f4ed');tag(147,32,'?');tag(278,98,m[2]+' m');tag(160,163,'Perimeter = '+m[1]+' m');
 }else if((m=s.match(/(\d+) cm by (\d+) cm rectangle, a (\d+) cm by (\d+) cm square is cut out/))){
  const k=Math.min(210/m[1],115/m[2]),w=m[1]*k,h=m[2]*k,a=m[3]*k;
  path('M52 34h'+(w-a)+'v'+a+'h'+a+'v'+(h-a)+'h-'+w+'Z',teal,3,'#d1f4ed');
  tag(52+w/2,22,m[1]+' cm',15);tag(25,40+h/2,m[2]+' cm',15);tag(80+w,43+a/2,m[3]+' cm',15);
 }else if((m=s.match(/solid block (\d+) cubes long, (\d+) wide and (\d+) high/))){
  const k=Math.min(218/(+m[1]+m[2]*.65),118/(+m[3]+m[2]*.45));
  const w=k*m[1],h=k*m[3],a=k*m[2]*.65,b=k*m[2]*.45;
  path('M40 138v-'+h+'l'+a+' -'+b+'h'+w+'v'+h+'l-'+a+' '+b+'Z',teal,2,'#a7e8df');
  path('M40 '+(138-h)+'h'+w+'l'+a+' -'+b+'v'+h+'l-'+a+' '+b+'Z',teal,2,'#47b2ae');
  path('M40 '+(138-h)+'h'+w+'v'+h+'H40Z',teal,2,'#d4f8ec');
  tag(40+w/2,160,m[1]);tag(20,143-h/2,m[3]);tag(60+w+a/2,146-b/2,m[2]);
 }else if(/cuts a cube parallel to a face/.test(s)){
  path('M76 152V46L138 14H244V120L182 152Z',teal,3,'#d4f8ec');
  path('M76 46H182L244 14M182 46V152',teal);
  path('M76 99L138 67H244L182 99Z',orange,2,'#ffd2a8');
 }else if(/groups a cone and cylinder/.test(s)){
  for(const [i,t] of ['cone','cylinder'].entries())ink+='<g transform="translate('+(16+i*156)+' 30) scale(1.3)" fill="#88e1ce" stroke="#164866" stroke-width="2">'+shapes[t]+'</g>';
 }else if(/rhombus that is not a square/.test(s)){
  path('M44 86L160 24L276 86L160 148Z',teal,3,'#d4f8ec');
 }else if(/triangle with three equal sides/.test(s)){
  path('M80 158L160 19.436L240 158Z',teal,3,'#d4f8ec');
 }else if((m=s.match(/(?:describes a |every |test proves that a |separate |has a |face of a |vertex on a |makes a |builds a )(square pyramid|triangular pyramid|triangular prism|cube|cuboid|sphere|cone|cylinder|rectangle)s?\b/i))){
  return {kind:'solid',values:[m[1].toLowerCase().replace('square pyramid','pyramid'),1]};
 }else if((m=s.match(/corner of an? (pentagon|hexagon|octagon).*already (\d+) dots?/i))){
  const n={pentagon:5,hexagon:6,octagon:8}[m[1].toLowerCase()];
  const pts=Array.from({length:n},(_,i)=>polar(90-i*360/n,72,160,87));
  path('M'+pts.join('L')+'Z',teal,3,'#d4f8ec');
  pts.slice(0,+m[2]).forEach(p=>dot(...p));
 }else if((m=s.match(/(\d+) tiles?\. Each is an? (pentagon|hexagon|octagon)/))){
  return {kind:'solid',values:[m[2],1]};
 }else if((m=s.match(/square picture of side (\d+) cm|square has four sides of (\d+) m/i))){
  const a=+(m[1]||m[2]);return {kind:'rectangle',values:[a,a,m[1]?'cm':'m']};
 }else if(/regular hexagonal garden/.test(s)){
  const pts=Array.from({length:6},(_,i)=>polar(i*60,84,160,87));
  path('M'+pts.join('L')+'Z',teal,3,'#d4f8ec');
 }else if(/Which order puts .* first and keeps .* in the middle/.test(s)){
  for(let i=0;i<3;i++){path("M"+(14+i*100)+" 54h92v66h-92Z",teal,2,"#d4f8ec");tag(60+i*100,93,["First","Middle","Last"][i])}
 }else if(/two axes meet|coordinate stays fixed in a horizontal move|axis runs (?:horizontally|vertically)|direction increases the [xy]-coordinate|coordinate is written first/.test(s)){
  for(let i=0;i<7;i++)path('M100 '+(24+20*i)+'h120M'+(100+20*i)+' 24v120','#acd1cf',1);
  path('M100 12V144H234');arrow(100,12,90);arrow(234,144,0);dot(100,144);
  if(/horizontal move/.test(s)){path('M120 84H200',orange);arrow(200,84,0,orange)}
 }else if((m=s.match(/solid (\d+) × \1 × \1 array of unit cubes/))&&+m[1]<=8){
  const n=+m[1];
  path('M90 54L134 20H238V124L194 158H90Z',teal,2,'#cdf5e7');
  path('M194 158V54L238 20V124Z',teal,2,'#5fc1b6');
  for(let i=0;i<=n;i++){
   const k=i/n;
   path('M90 '+(54+k*104)+'h104l44 -34M'+(90+104*k)+' 158v-104l44 -34M'+(90+44*k)+' '+(54-34*k)+'h104v104','#154d65',1.6);
  }
 }else if((m=s.match(/prism has two (\d+)-sided bases/))&&+m[1]>=3&&+m[1]<=16){
  const n=+m[1],base=y=>Array.from({length:n},(_,i)=>[160+96*Math.cos(rad(360*i/n)),y+30*Math.sin(rad(360*i/n))]);
  const top=base(44),bottom=base(130);
  path('M'+bottom.join('L')+'Z',teal,2);
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   if(bottom[i][0]>bottom[j][0])path('M'+[top[i],bottom[i],bottom[j],top[j]].join('L')+'Z',teal,2,i%2?'#a5ded6':'#7ac7be');
  }
  path('M'+top.join('L')+'Z',teal,2,'#d4f8ec');
 }else if((m=s.match(/regular polygon has (\d+) sides.*exterior angles/))&&+m[1]<=20){
  const pts=Array.from({length:+m[1]},(_,i)=>polar(i*360/m[1],66,160,87));
  path('M'+pts.join('L')+'Z',teal,2,'#d4f8ec');
  const [x,y]=pts[1];path('M'+pts[1]+'L'+[2*x-226,2*y-87],orange);
 }else if((m=s.match(/Two sides of a triangle are (\d+) cm and (\d+) cm/))){
  const k=215/Math.max(m[1],m[2]);
  path('M'+[52+k*m[1],139]+'H52L'+[52+k*m[2]*.5,139-k*m[2]*.866]);
  tag(52+k*m[1]/2,162,m[1]+' cm');tag(38,139-k*m[2]*.45,m[2]+' cm');
 }else if(/separate closed cubes are made from paper/.test(s)){
  return {kind:'solid',values:['cube',+s.match(/\d+/)[0]]};
 }else if((m=s.match(/rectangular court has perimeter (\d+) m.*length is (\d+) m more than twice/))){
  path('M42 44H256V136H42Z',teal,3,'#d4f8ec');tag(149,30,'2 × w + '+m[2]+' m');tag(276,93,'w');tag(149,160,'Perimeter = '+m[1]+' m');
 }else if((m=s.match(/robot turns right (\d+) quarter turns/))&&+m[1]<=20){
  return {kind:'sequence',values:Array(+m[1]).fill('↻')};
 }else if(/path makes three quarter turns right and one half turn left/.test(s)){
  tag(160,64,'3 × ¼   ↻',24);tag(160,120,'1 × ½   ↺',24);
 }else return null;
 return {kind:'geometry',values:[ink,height,s]};
}

function model(source,raw=''){
 const s=source.split(/\n| Compare “| Check \w+’s answer/)[0].replace(/^\d+\. /,'').trim();
 if(/shape looks like this object/i.test(s)){
  const object={'a door':'M106 160V12H214V160Z M186 88h7','a round plate':'M88 87a72 72 0 1 0 144 0a72 72 0 1 0 -144 0M104 87a56 56 0 1 0 112 0a56 56 0 1 0 -112 0','a square tile':'M90 17h140v140H90Z M100 27h120v120H100Z','a triangular flag':'M96 162V12L242 62L96 111'};
  if(Object.hasOwn(object,raw))return {kind:'geometry',values:['<path d="'+object[raw]+'" stroke="#134668" stroke-width="5" fill="#8de5d2"/>',174,raw]};
 }
 const collection=!raw&&typeof MQPictures!=='undefined'&&(MQPictures.storyModel?.(s)||MQPictures.sharing?.(s));
 if(collection)return collection;
 const figure=geometry(s);if(figure)return figure;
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
 if(d&&+d[1]<=12&&+d[2]<=12)return {kind:'facts',values:[+d[1],'×',+d[2]]};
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
 'square pyramid':'<path d="M50 5L6 63L62 82L94 59Z"/><path d="M50 5L62 82L94 59Z" fill="#198577"/>',
 'triangular prism':'<path d="M5 78L26 24L69 8L94 62L49 78Z"/><path d="M26 24L49 78L94 62L69 8Z" fill="#33ad9c"/>',
 'triangular pyramid':'<path d="M7 62L43 7L94 55L57 82Z"/><path d="M43 7L94 55L57 82Z" fill="#33ad9c"/>',
 rhombus:'<path d="M5 44L50 13L95 44L50 75Z"/>',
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
if(typeof document==='undefined'){module.exports={model,currency};return}
// Preserve the stored answer strings and button handlers. Draw the fifth
// stroke across the four uprights, including in quoted student responses.
function markTallies(root){
 if(!root?.textContent.includes('|'))return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(node.data.includes('|')&&!node.parentElement.closest('.mq-tally,svg'))nodes.push(node);
 }
 for(const node of nodes){
  const parts=node.data.split(/(\|{4}╱(?: +\|{1,4}╱?)*|\|{1,4})/g);
  const fragment=document.createDocumentFragment();
  parts.forEach((part,i)=>{
   if(i%2===0){fragment.append(part);return}
   const wrap=add(fragment,'span','mq-tally');
   wrap.style.cssText='display:inline-flex;gap:10px;vertical-align:middle;align-items:center;margin:3px 5px;color:#112f45;background:white;border-radius:6px;padding:4px';
   wrap.setAttribute('role','img');
   const raw=add(wrap,'span','',part);raw.hidden=true;
   const labels=[];
   for(const group of part.split(/ +/)){
    const crossed=group.endsWith('╱'),n=crossed?4:group.length;
    const width=crossed?54:n*11+2;
    let d='';
    for(let j=0;j<n;j++)d+='M'+((crossed?10:6)+11*j)+' 3V41';
    if(crossed)d+='M3 35L51 9';
    const box=add(wrap,'span');box.style.display='flex';
    box.innerHTML='<svg aria-hidden="true" width="'+width+'" height="44" viewBox="0 0 '+width+' 44"><path d="'+d+'" fill="none" stroke="#102331" stroke-width="3.4" stroke-linecap="round"/></svg>';
    labels.push(crossed?'four upright marks crossed by one diagonal':n+' upright '+(n===1?'mark':'marks'));
   }
   wrap.setAttribute('aria-label',labels.join(', then '));
  });
  node.replaceWith(fragment);
 }
}
function dataBoxes(art,values,prompt){
 const key=prompt.match(/Each ■ stands for (\d+) votes?/i);
 const mixed=values[0][0]==='Blocks'&&values[1]?.[0]==='Votes';
 const max=Math.max(...values.map(r=>r[1]));
 const scale=mixed?Number(key?.[1]||1):
  [1,2,5,10,20,25,50,100].find(k=>max/k<=24&&values.every(r=>r[1]%k===0))||1;
 const counts=values.map(([name,n])=>mixed&&name==='Blocks'?n:n/scale);
 if(counts.some(n=>!Number.isSafeInteger(n)||n<0||n>300))return false;
 const longest=Math.max(...counts);
 if(scale>1)add(art,'div','',mixed?'1 box = '+scale+' votes':'1 box = '+scale);
 values.forEach(([name,n,unit],i)=>{
  add(art,'strong','',[name,[n,unit].join(' ').trim()].filter(Boolean).join(' · '));
  if(!counts[i])return;
  const row=add(art,'div','mq-boxes');
  row.setAttribute('aria-hidden','true');
  row.style.cssText='display:grid;margin:5px auto 12px;height:29px;gap:2px;grid-template-columns:repeat('+longest+',minmax(0,1fr));max-width:'+(longest*36)+'px';
  for(let j=0;j<counts[i];j++){
   const cell=add(row,'i');
   cell.style.cssText='border:1px solid #104e61;border-radius:2px;background:'+(Math.floor(j/5)%2?'#2069a1':'#128376');
  }
 });
 return true;
}
function illustrateOptions(grid){
 const nodes=[...grid.children];
 const tokens=nodes.map(el=>el.textContent.replace(/^[A-Z][.)]\s*/,'').trim().toLowerCase());
 if(tokens.length&&tokens.every(t=>/^(?:[34] equal sticks|2 long and 2 short sticks)$/.test(t))){
  nodes.forEach((el,i)=>{
   if(el.querySelector('svg'))return;
   const box=add(el,'span','mq-sample');box.setAttribute('aria-hidden','true');
   const lengths=tokens[i].startsWith('2')?[78,78,44,44]:Array(+tokens[i][0]).fill(78);
   box.innerHTML='<svg viewBox="0 0 100 88">'+lengths.map((w,j)=>'<path d="M10 '+(12+j*21)+'h'+w+'" stroke="#95510c" stroke-width="8" stroke-linecap="round"/>').join('')+'</svg>';
  });
  return;
 }
 const symbols={'△':'triangle','▭':'rectangle','○':'circle','◯':'circle','□':'square'};
 const sets=tokens.map(t=>t.split(' and ').map(v=>Object.hasOwn(symbols,v)?symbols[v]:v));
 const allShapes=sets.length>0&&sets.every(group=>group.length<=2&&group.every(t=>Object.hasOwn(shapes,t)));
 const denominations=Object.keys(currency).map(Number);
 const amounts=tokens.map(t=>denominations.find(n=>label(n).toLowerCase()===t));
 const cash=amounts.filter(Boolean).length>=2&&tokens.every((t,i)=>amounts[i]||t==='neither');
 if(!allShapes&&!cash)return;
 nodes.forEach((el,i)=>{
  if(el.querySelector('img,svg'))return;
  const box=add(el,'span','mq-sample');box.setAttribute('aria-hidden','true');
  if(allShapes)box.innerHTML=sets[i].map(t=>'<svg viewBox="0 0 100 88" fill="#5fd7b7" stroke="#064e51" stroke-width="3">'+shapes[t]+'</svg>').join('');
  else if(amounts[i])coin(box,amounts[i]);
  else box.textContent='—';
 });
}
// Small quantities are counted in tens. Label each place-value disc explicitly.
function drawCounters(art,kind,values){
 function row(label,n,places=false,filled=n,square=false,remove=false){
  const caption=add(art,'div','mq-count-label',label);
  const grid=add(art,'div','mq-count-grid'+(places?' mq-places':''));
  grid.setAttribute('role','img');
  const weights=[];
  let remaining=n;
  for(const weight of places?[1000,100,10,1]:[1]){
   while(remaining>=weight){
    weights.push(weight);
    remaining-=weight;
   }
  }
  const columns=Math.max(1,Math.min(places?5:10,weights.length));
  grid.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))';
  grid.style.maxWidth=columns*(places?48:30)+'px';
  weights.forEach((weight,i)=>{
   const disc=add(grid,'span','mq-count-disc'+(square?' mq-square':'')+(i>=filled?(remove?' mq-cross':' mq-open'):''),places?String(weight):'');
   disc.dataset.weight=weight;
   disc.setAttribute('aria-hidden','true');
  });
  const desc=remove?n+' counters, '+(n-filled)+' crossed out':places?weights.join(' + '):filled<n?filled+' filled out of '+n:n+' counters';
  grid.setAttribute('aria-label',caption.textContent+' · '+desc);
 }
 if(kind==='bars'&&values.every(([,n,u])=>!u&&Number.isSafeInteger(n)&&n>=0&&n<10000)){
  const places=values.some(([,n])=>n>100);
  const first=values[0][1],second=values[1]?.[1];
  if(!places&&values.length===2&&/^(Remove|Take away)$/.test(values[1][0])&&second<=first){
   row('Start · '+first,first,false,first-second,false,true);
   add(art,'strong','','Take away · '+second);
  }else for(const [label,n] of values)row((label||'Amount')+' · '+n,n,places);
 }else if(kind==='missing'){
  const [a,op,c]=values,total=op==='+'?c:a,known=op==='+'?a:c;
  if(total<1||total>9999||known>total)return false;
  if(total>100){
   row('Whole · '+total,total,true);
   row('Known part · '+known,known,true);
  }else row('Whole · '+total,total,false,known);
  add(art,'strong','',known+' and ?');
 }else if(kind==='equalSquares'){
  row('Equal parts',values[0],false,values[0],true);
 }else if(kind==='part'&&values[0]===1){
  row('One whole',values[1],false,1,true);
 }else if(kind==='fractions'&&values.every(([a,b])=>a<=b&&b<=12)){
  // Equal-sized wholes are essential when comparing unlike denominators.
  const compare=new Set(values.map(v=>v[1])).size>1;
  if(!compare)for(const [a,b] of values)row(a+'/'+b,b,false,a,true);
  else{
   const pair=add(art,'div','mq-fraction-pair');
   for(const [a,b] of values){
    const cell=add(pair,'div');
    add(cell,'strong','',a+'/'+b);
    const circle=add(cell,'div','mq-fraction-disc');
    circle.style.background='repeating-conic-gradient(#153c52 0deg 1.5deg,transparent 1.5deg '+360/b+'deg),conic-gradient(#087c77 '+360*a/b+'deg,white 0)';
    circle.setAttribute('role','img');
    circle.setAttribute('aria-label',a+' of '+b+' equal parts shaded');
   }
  }
 }else return false;
 art.dataset.model='counters';
 return true;
}
function draw(host,{kind,values},dataPrompt,story='',earlyNumber=false){
 const art=add(host,'div','mq-art');art.dataset.model=kind;
 if(earlyNumber&&drawCounters(art,kind,values))return art;
 if(kind==='collection'){MQPictures.collection(art,values);return art;}
 if(kind==='geometry'){
  const [ink,height,description]=values;
  art.innerHTML='<svg style="display:block;width:100%;max-width:420px;height:auto;margin:auto" viewBox="0 0 320 '+height+'" role="img" stroke-linejoin="round" stroke-linecap="round">'+ink+'</svg>';
  art.firstChild.setAttribute('aria-label',description);
  return art;
 }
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
 }else if(kind==='share'){
  const [n,key,noun]=values;
  if(key){
   const unit=add(art,'div');unit.style.cssText='width:210px;max-width:100%;margin:auto';
   MQPictures.draw(unit,[{key,label:'',marks:'●'}]);
   add(art,'strong','','1 '+noun+' · '+n+' equal parts');
   if(['sheet','loaf','banana','waffle'].includes(key)){
    if(earlyNumber){drawCounters(art,'equalSquares',[n]);return art}
    const strip=add(art,'div','mq-strip');
    for(let i=0;i<n;i++)add(strip,'i','on');
    return art;
   }
  }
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
  if(dataPrompt&&dataBoxes(art,values,dataPrompt))return art;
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
  const key=typeof MQPictures!=='undefined'&&MQPictures.subjectOf?.(story);
  const row=n=>{
   const r=add(art,'div','mq-row');
   if(key&&n>0)MQPictures.draw(r,[{key,label:'',marks:'●'.repeat(n)}]);
   else{
    r.setAttribute('role','img');r.setAttribute('aria-label',n+' counters');
    for(let i=0;i<n;i++)add(r,'i');
   }
   return r;
  };
  if(op==='×'){add(art,'strong','',a+' groups of '+b);for(let i=0;i<a;i++)row(b)}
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
 p.dataset.grade=q.grade??'';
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
 if(p.id!=='question'&&count&&+count[2]){

  add(head,'span','','Question '+count[1]+' of '+count[2]);

 }
 if(data.length>72&&p.childElementCount===0){
  const split=data.match(/^([\s\S]+?[.!?])\s+((?:How|What|Which|Find|Calculate|Explain|Choose|Is |Can |Does |Who )[\s\S]+)$/);
  if(split){p.textContent=split[1]+' ';add(p,'span','mq-ask',split[2])}
 }
 const tools=add(card,'div','mq-tools');head.after(tools);
 const grid=by(answers)||teacher?.querySelector('.tiles')||(path?p.nextElementSibling?.nextElementSibling:null);
 if(/tall(?:y|ies)/i.test(data)||grid?.textContent.includes('||||╱')){
  markTallies(p);
  if(grid)for(const choice of grid.children)markTallies(choice);
 }
 if(!teacher&&grid?.querySelector('button')){
  grid.classList.add('mq-grid');
  if(!path&&!by(visual)?.querySelector('img[src^="ec/"]:not(details img)'))illustrateOptions(grid);
 }
 let picture=by(visual)||(path?p.nextElementSibling:teacher?card.querySelector('.bloom-model,.question-copy>div:has(svg),.picture-data'):null);
 const original=picture&&!picture.hidden&&picture.querySelector('svg:not(details svg),img:not(details img),canvas,.objects');
 const rule=!original&&(!teacher||!picture)&&model(data,p.dataset.model||'');
 if(rule){
  const isData=/\bdata\b|\.DH\.|survey|statistics/i.test(name)||/\b(votes?|pupils were asked|responses)\b/i.test(data);
  const earlyNumber=/^(K|[123])$/.test(p.dataset.grade)&&p.dataset.strand==='number';
  const art=draw(card,rule,isData?data:null,data,earlyNumber);p.after(art);
  if(p.dataset.model&&picture&&!original&&picture.firstElementChild?.textContent===p.dataset.model)picture.firstElementChild.hidden=true;
  picture=art;
 }
 if(picture&&!picture.hidden&&(rule||original||picture.querySelector('div:not(details div)'))){
  button(tools,'Enlarge',()=>zoom(picture));
 }
 if(teacher&&grid){card.append(grid);grid.classList.add('mq-grid')}
 const existing=[...p.parentElement.querySelectorAll('button.secondary-button')].find(b=>b.textContent.includes('Read aloud'));
 if(existing)tools.append(existing);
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
 // Phones show only Read aloud; the other tools open from "More".
 const read=[...tools.children].find(b=>b.textContent.includes('Read aloud'));
 if(read){
  for(const b of tools.children)if(b!==read)b.classList.add('mq-extra');
  const more=button(tools,'More',()=>{const open=tools.classList.toggle('mq-open');more.setAttribute('aria-expanded',String(open));more.textContent=open?'Less':'More'});
  more.className='mq-more';more.setAttribute('aria-expanded','false');
 }
 if((answers||teacher)&&grid?.children.length&&grid.parentElement===card){const band=p.closest('[data-band]')?.dataset.band;
  const hint=add(card,'p','mq-hint',p.id!=='question'?'Choose the correct answer.':band==='early'?'Tap your answer.':band==='middle'?'Choose an answer. Check your work.':'Check your reasoning before choosing.');grid.before(hint)}
}
function refresh(p){
 const card=p.closest('.question-pair')||p.parentElement;
 if(!card)return;
 if(p.id!=='maBookPrompt'||p.textContent)window.speechSynthesis?.cancel();
 const old=card.querySelector(':scope > .mq-tools');
 const read=old&&[...old.querySelectorAll('button')].find(b=>b.textContent.includes('Read aloud'));if(read)p.after(read);
 card.querySelectorAll(':scope > .mq-head,:scope > .mq-tools,:scope > .mq-pad,:scope > .mq-hint,.mq-art').forEach(e=>e.remove());
 decorate(p);
}
document.addEventListener('DOMContentLoaded',()=>{
 const observed=new WeakSet();
 function attach(id){
  const p=by(id);if(!p||observed.has(p))return;
  observed.add(p);
  const watch=new MutationObserver(()=>{watch.disconnect();refresh(p);observe()});
  function observe(){watch.observe(p,{childList:true})}
  refresh(p);observe();
 }
 Object.keys(sources).forEach(attach);
 document.addEventListener('mq:arcade-ready',()=>attach('maBookPrompt'));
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
