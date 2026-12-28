// Original, stylized modern/retro-industrial art for the game. No real-world weapon or equipment engineering.
import {buildIT} from './it-props.mjs';
export function buildModern(m,o,master,name){
 const C=s=>[0,2,4].map(i=>parseInt(s.replace('#','').slice(i,i+2),16)/255),c=C(o.color),h=c.map(v=>Math.min(1,v*1.23)),l=c.map(v=>v*.60),black=C('26292a'),gray=C('969c99'),white=C('e7e6df'),glass=C('688e94'),red=C('a44d40'),green=C('579b6c'),steel=C('6c7576'),chrome=C('c9cdca'),wood=C('7b6047'),gold=C('bc9e57'),n=name.toLowerCase(),k=o.kind;
 const B=(x,y,z,w,H,d,col=c)=>m.box([x,y,z],[w/2,H/2,d/2],col),T=(a,b,r,q,col=c,N=10,cap=true)=>m.tube(a,b,r,q,col,N,cap),E=(x,y,z,w,H,d,col=c)=>m.ell([x,y,z],[w/2,H/2,d/2],col,10),O=(x,y,z,r,s,col=h,a='y',q=1)=>m.torus([x,y,z],r,s,col,a,q,12);
 const face=(x,y,z,w,H,col=black)=>B(x,y,z,w,H,.035,col);
 const knob=(x,y,z,r=.05,col=chrome)=>E(x,y,z,r,r,.06,col);
 const legs=(top=.75)=>{for(let x of [-.40,.40])for(let z of [-.40,.40])T([x,.03,z],[x,top,z],.045,.045,steel,6)};
 const profile=(rows,col=c,open=false)=>{for(let i=0;i<rows.length-1;i++)T([0,rows[i][0],0],[0,rows[i+1][0],0],rows[i][1],rows[i+1][1],col,12,!open);if(open){for(let i=0;i<rows.length-1;i++)T([0,rows[i][0]+(i===0?.04:0),0],[0,rows[i+1][0],0],Math.max(.015,rows[i][1]-.035),Math.max(.015,rows[i+1][1]-.035),l,12,false);O(0,rows.at(-1)[0],0,rows.at(-1)[1]-.012,.022,chrome);T([0,rows[0][0],0],[0,rows[0][0]+.035,0],rows[0][1],rows[0][1],col,12,true)}};
 const small=master==='MODPROP';
 if(small){
  if(k==='mug'||k==='glass'||k==='bowl'||k==='plate'||k==='pitcher'||k==='jar'||k==='foodcover'){
   const f=k==='mug'?'tankard':k==='glass'?'goblet':k==='pitcher'?'pitcher':k==='foodcover'?'bowl':k;
   if(k==='glass'){profile([[.03,.31],[.09,.34],[.93,.43]],glass,true);}
   else if(k==='plate'||k==='bowl'){profile([[.03,.30],[.12,.38],[.68,.48],[.90,.46]],c,true);}
   else if(k==='mug'){profile([[.03,.32],[.09,.39],[.94,.41]],c,true);O(.43,.51,0,.24,.047,h,'z')}
   else if(k==='pitcher'){profile([[.03,.28],[.15,.38],[.64,.42],[.91,.32]],n.includes('glass')?glass:c,true);O(.40,.53,0,.25,.04,h,'z');T([-.30,.75,0],[-.53,.91,0],.11,.07,h)}
   else if(k==='foodcover'){E(0,.48,0,.92,.85,.92,c);knob(0,.91,0,.15,black)}
   else{profile([[.03,.34],[.11,.39],[.80,.39],[.88,.32]],glass);T([0,.89,0],[0,.99,0],.36,.36,c)}
  }else if(k==='can'){
   T([0,.025,0],[0,.95,0],.38,.36,steel,12);O(0,.04,0,.37,.025,chrome);O(0,.94,0,.36,.023,chrome);T([0,.22,0],[0,.76,0],.386,.366,c,12,false);B(0,.52,.385,.40,.22,.018,white);if(n.includes('empty')||n.includes('bent'))O(0,.94,0,.28,.02,black);else O(0,.96,0,.10,.022,black)
  }else if(['sodabottle','liquorbottle','cleaner','pillbottle','vial','spray'].includes(k)){
   if(k==='cleaner'){profile([[.03,.28],[.12,.36],[.67,.36],[.85,.16],[.93,.15]],white);B(0,.43,.36,.45,.35,.025,c);T([0,.94,0],[0,1,0],.18,.18,h)}
   else if(k==='pillbottle'){profile([[.03,.30],[.12,.35],[.75,.35],[.81,.26]],n.includes('pain')?C('b87e39'):white);T([0,.82,0],[0,.98,0],.37,.37,white,12);for(let i=0;i<10;i++)O(0,.86+i*.011,0,.37,.006,gray);B(0,.47,.35,.43,.32,.018,c)}
   else if(k==='vial'){profile([[.01,.27],[.12,.30],[.71,.30],[.78,.17]],glass);T([0,.79,0],[0,.98,0],.24,.24,chrome);B(0,.41,.31,.31,.26,.025,c)}
   else if(k==='spray'){T([0,.01,0],[0,.86,0],.36,.36,c);T([0,.86,0],[0,.98,0],.23,.23,gray);knob(.08,.93,.24,.11,black);B(0,.48,.365,.46,.25,.018,white)}
   else{let col=k==='liquorbottle'?C('825e42'):n.includes('milk')?white:glass;profile([[.03,.27],[.13,.37],[.57,.37],[.72,.24],[.86,.13],[.96,.13]],col);T([0,.94,0],[0,1,0],.17,.17,chrome);T([0,.22,0],[0,.55,0],.378,.378,c,12,false);B(0,.39,.38,.35,.18,.018,white)}
  }else if(k==='injector'||k==='inhaler'){
   if(k==='injector'){B(0,.52,0,.37,.65,.34,gray);B(0,.55,.19,.19,.36,.03,c);B(0,.89,0,.58,.15,.40,black);T([0,.06,0],[0,.20,0],.08,.08,steel,7);B(0,.18,0,.30,.13,.29,red)}
   else {B(0,.47,0,.49,.90,.47,c);B(0,.12,.24,.66,.20,.34,gray);B(0,.77,.25,.27,.19,.035,white);B(0,.91,0,.33,.12,.35,black)}
  }else if(k==='carton'||k==='cigpack'||k==='medkit'){
   B(0,.51,0,.89,.97,.89,n.includes('kit')?c:ivoryish(c));B(0,.50,.46,.82,.34,.024,n.includes('noodle')?red:c);B(0,.64,.477,.56,.10,.016,white);B(0,.36,.477,.46,.12,.014,h);
   if(k==='medkit'){B(0,.48,.49,.13,.28,.016,white);B(0,.48,.49,.34,.10,.016,white);O(0,1.0,0,.19,.035,black,'z')}
  }else if(k==='case'){
   B(0,.47,0,.92,.82,.92,c);B(0,.86,0,.96,.17,.96,l);B(0,.48,.48,.89,.045,.036,black);for(let x of [-.31,.31])B(x,.49,.49,.13,.18,.06,chrome);O(0,.98,0,.21,.04,black,'z');
   if(/medical|doctor|first aid|paramedic/.test(n)){B(0,.30,.49,.12,.29,.02,white);B(0,.30,.49,.31,.10,.02,white)}
  }else if(k==='appliance'){
   if(n.includes('toaster')){B(0,.44,0,.94,.84,.86,chrome);for(let x of [-.23,.23])B(x,.88,0,.12,.026,.65,black);B(.48,.48,0,.06,.10,.12,black);knob(.27,.28,.45,.10,black)}
   else if(n.includes('iron')){B(0,.14,0,.75,.18,.94,chrome);E(0,.38,.05,.65,.56,.84,c);O(0,.64,0,.21,.05,black,'z',1.35)}
   else if(n.includes('blender')||n.includes('mixer')){B(0,.15,0,.72,.28,.72,c);profile([[.30,.25],[.83,.37],[.90,.37]],glass,true);B(0,.91,0,.78,.10,.78,black);knob(0,.16,.38,.12,chrome)}
   else if(n.includes('coffee')||n.includes('kettle')){B(0,.10,0,.83,.19,.88,black);B(0,.5,-.29,.83,.83,.28,c);B(0,.88,0,.83,.16,.85,c);E(0,.40,.13,.49,.54,.49,glass);O(.30,.43,.13,.20,.03,black,'z')}
   else{B(0,.36,0,.94,.70,.94,steel);E(0,.73,0,.72,.11,.72,black);knob(.31,.35,.48,.14,c)}
  }else if(k==='paper'||k==='board'||k==='book'){
   const book=k==='book';B(0,.24,0,.94,.40,.93,book?c:white);if(book){B(0,.48,0,.96,.08,.94,c);B(-.43,.27,0,.08,.46,.94,l);B(0,.54,0,.63,.025,.52,h)}else if(n.includes('clipboard')){B(0,.09,0,.99,.15,.98,wood);B(0,.51,-.38,.28,.11,.17,chrome)}
   for(let j=0;j<5;j++)B(.03,.51,-.24+j*.105,.62,.015,.025,book?white:gray)
  }else if(k==='card'||k==='deck'){
   B(0,.16,0,.97,.28,.97,white);if(k==='deck'){B(0,.35,0,.93,.08,.94,c);for(let j=0;j<4;j++)B(0,.05+j*.055,.49,.93,.012,.015,gray)}
   else {const suit=Math.floor(o.style/13),rank=o.style%13+1,col=(suit===1||suit===2)?red:black;for(let j=0;j<Math.min(rank,10);j++){const x=j%2?-.24:.24,z=(Math.floor(j/2)-2)*.15;E(x,.325,z,.13,.04,.12,col)}if(rank>10)B(0,.33,0,.38,.025,.42,col);B(-.39,.32,-.40,.10,.03,.09,col);B(.39,.32,.40,.1,.03,.09,col)}
  }else if(k==='bottlecap'||k==='coin'||k==='ashtray'){
   if(k==='ashtray'){profile([[.05,.37],[.19,.47],[.63,.47],[.80,.38]],c,true);for(let i=0;i<3;i++){let a=i*2*Math.PI/3;B(.34*Math.cos(a),.77,.34*Math.sin(a),.16,.09,.16,l)}}
   else {T([0,.12,0],[0,.75,0],.44,.44,k==='coin'?c:steel,16);O(0,.78,0,.36,.021,k==='coin'?h:c);if(k==='bottlecap')for(let j=0;j<12;j++){let a=j*Math.PI/6;E(.43*Math.cos(a),.45,.43*Math.sin(a),.12,.40,.12,c)}B(0,.80,0,.35,.045,.18,c)}
  }else if(k==='ball'){
   E(0,.50,0,.95,.95,.95,n.includes('golf')||n.includes('baseball')||n.includes('ping pong')?white:c);if(n.includes('pool')){E(0,.65,.40,.43,.39,.065,white);B(0,.65,.445,.12,.14,.02,black)}else if(n.includes('baseball')||n.includes('basketball')){O(0,.50,0,.47,.018,red,'z');O(0,.50,0,.47,.018,red,'x')}
  }else if(k==='bear'||k==='doll'||k==='gnome'){
   E(0,.40,0,.46,.49,.38,c);E(0,.76,0,.42,.33,.36,k==='bear'?c:white);for(let x of [-.31,.31]){E(x,.42,0,.20,.31,.20,c);E(x*.54,.14,.08,.25,.23,.30,h)}
   for(let x of [-.11,.11])E(x,.78,.16,.07,.08,.045,black);if(k==='bear')for(let x of [-.19,.19])E(x,.93,0,.20,.16,.15,h);if(k==='gnome')T([0,.88,0],[0,1.17,0],.22,.01,red,9)
  }else if(k==='toycar'){
   B(0,.38,0,.68,.45,.93,c);B(0,.67,-.08,.58,.26,.43,h);for(let x of [-.37,.37])for(let z of [-.32,.32])T([x-.055,.23,z],[x+.055,.23,z],.18,.18,black,9);B(0,.68,.16,.47,.13,.03,glass)
  }else if(k==='globe'){B(0,.16,0,.72,.26,.72,black);E(0,.64,0,.79,.77,.79,glass);for(let j=0;j<3;j++)B((j-1)*.12,.55,0,.11,.19+j*.07,.14,h);O(0,.28,0,.35,.03,gold)}
  else if(k==='electronics'){
   if(n.includes('camera')){B(0,.48,0,.89,.70,.63,black);T([0,.50,.30],[0,.50,.53],.30,.29,steel,10);T([0,.50,.54],[0,.50,.55],.24,.24,glass,10);B(-.30,.90,0,.21,.08,.28,c)}
   else if(n.includes('clock')){B(0,.44,0,.90,.73,.68,black);face(0,.47,.36,.70,.46,white);B(0,.50,.40,.045,.22,.025,black);B(.12,.47,.41,.22,.04,.025,red)}
   else if(n.includes('phone')){B(0,.28,0,.90,.41,.91,c);O(0,.54,0,.25,.05,black);B(0,.71,-.10,.82,.23,.28,black);for(let x of [-.36,.36])E(x,.64,-.10,.24,.35,.30,black)}
   else{B(0,.45,0,.78,.85,.71,c);B(0,.74,.38,.58,.24,.04,black);B(0,.74,.41,.40,.12,.025,glass);for(let j=0;j<4;j++)B(0,.22+j*.075,.38,.58,.035,.035,black);knob(.26,.88,.40,.12,chrome);if(/radio|walkie|scanner|counter/.test(n))T([-.27,.84,0],[-.27,1.20,0],.035,.018,steel,6)}
  }else if(k==='chip'){
   B(0,.14,0,.96,.22,.91,green);B(0,.38,0,.42,.23,.47,black);for(let x of [-.37,.37])for(let j=0;j<6;j++)B(x,.27,-.36+j*.14,.16,.04,.05,gold);for(let j=0;j<4;j++)B(-.23+j*.13,.29,.31,.06,.085,.13,c)
  }else if(k==='battery'){B(0,.43,0,.84,.83,.78,steel);B(0,.50,.40,.72,.40,.03,c);for(let x of [-.25,.25])T([x,.86,0],[x,1,0],.10,.10,chrome,8)}
  else if(k==='mechanical'){B(0,.20,0,.84,.32,.73,steel);T([0,.38,-.39],[0,.38,.39],.27,.27,c,10);O(0,.38,.40,.25,.035,black,'z');for(let j=0;j<6;j++){let a=j*Math.PI/3;knob(.25*Math.cos(a),.38+.25*Math.sin(a),.44,.055,chrome)}}
  else if(k==='tank'){T([0,.05,0],[0,.82,0],.37,.37,steel,12);E(0,.84,0,.74,.25,.74,c);T([0,.88,0],[0,1,0],.16,.16,black);T([0,.25,0],[0,.59,0],.376,.376,n.includes('fire extinguisher')?red:c,12,false);if(n.includes('extinguisher'))O(0,.84,0,.24,.035,black,'z')}
  else if(k==='cigarette'||k==='roll'||k==='tube'){T([0,.04,0],[0,.94,0],.30,.30,k==='cigarette'?white:c,10);T([0,.77,0],[0,.99,0],.305,.305,k==='cigarette'?C('b18a62'):h,10);if(k==='roll')T([0,.95,0],[0,.98,0],.14,.14,black)}
  else if(k==='lighter'){B(0,.43,0,.85,.84,.92,c);B(0,.90,0,.87,.18,.94,chrome);O(0,.99,0,.13,.04,black,'z')}
  else if(k==='pan'){profile([[.02,.33],[.12,.43],[.63,.45],[.89,.44]],steel,true);T([.33,.48,0],[.68,.55,0],.06,.055,black)}
  else if(k==='utensil'||k==='handletool'||k==='longtool'||k==='medical'||k==='key'){
   let form=n.includes('fork')?'fork':n.includes('spoon')?'spoon':n.includes('knife')||n.includes('scalpel')?'knife':n.includes('hammer')?'hammer':n.includes('wrench')?'wrench':n.includes('shovel')?'shovel':n.includes('rake')?'rake':n.includes('mop')||n.includes('broom')?'broom':n.includes('pliers')||n.includes('scissors')||n.includes('forceps')?'pliers':n.includes('syringe')?'syringe':n.includes('key')?'key':n.includes('tweezer')?'tongs':null;
   if(form&&form!=='key')return buildIT(m,{...o,kind:form,color:'8f9898'},'ITPROP');
   T([0,.12,-.42],[0,.12,.21],.075,.075,steel,7);O(0,.13,.33,.14,.045,chrome,'y');if(k==='medical')B(0,.21,-.2,.24,.12,.40,white);if(k==='key')B(.13,.12,-.24,.18,.10,.16,chrome)
  }else if(k==='glove'||k==='fabric'){E(0,.30,0,.65,.47,.70,c);for(let j=0;j<4;j++)E((j-1.5)*.16,.27,.41,.14,.25,.30,h);O(0,.35,-.40,.23,.04,l,'z')}
  else if(k==='music'){if(n.includes('guitar')){E(0,.33,0,.68,.59,.28,wood);E(0,.35,.15,.23,.23,.04,black);T([0,.50,0],[0,.98,0],.07,.05,wood,7);for(let x of [-.04,0,.04])T([x,.25,.16],[x,.98,.04],.008,.008,chrome,5)}else{B(0,.46,0,.70,.67,.64,steel);for(let j=0;j<6;j++)B(-.28+j*.11,.46,.34,.06,.31,.03,black)}}
  else if(k==='watch'){O(0,.50,0,.38,.04,chrome,'z');E(0,.50,0,.68,.67,.11,white);B(0,.60,.07,.035,.18,.03,black);B(.10,.50,.07,.19,.035,.03,black)}
  else if(k==='scrub'){B(0,.22,0,.83,.38,.93,c);for(let i=-3;i<=3;i++)B(i*.12,.53,0,.055,.32,.85,white)}
  else if(k==='sports'){B(0,.20,0,.75,.30,.91,black);E(0,.46,0,.66,.49,.84,c);for(let z of [-.32,.32])T([-.40,.12,z],[.40,.12,z],.13,.13,steel,9)}
  else if(k==='typewriter'){B(0,.18,0,.96,.29,.94,black);B(0,.42,-.26,.86,.27,.38,c);for(let j=0;j<4;j++)for(let i=-3;i<=3;i++)B(i*.11,.32+j*.035,.34-j*.17,.075,.06,.09,gray);T([-.39,.59,-.28],[.39,.59,-.28],.065,.065,chrome);B(0,.65,-.32,.57,.08,.26,white)}
  else if(k==='record'){T([0,.08,0],[0,.14,0],.46,.46,black,16);O(0,.16,0,.37,.012,steel);O(0,.16,0,.29,.012,steel);T([0,.16,0],[0,.17,0],.17,.17,c,12);O(0,.18,0,.04,.013,black)}
  else if(k==='cassette'){B(0,.17,0,.90,.32,.90,black);for(let x of [-.22,.22]){O(x,.36,0,.15,.03,chrome);E(x,.36,0,.17,.03,.17,white)}B(0,.36,.30,.72,.025,.18,c)}
  else if(k==='player'){B(0,.27,0,.94,.49,.93,c);T([-.12,.54,0],[-.12,.58,0],.35,.35,black,14);O(-.12,.59,0,.16,.014,gray);T([.34,.64,-.30],[.31,.62,.23],.045,.045,chrome,7);T([.31,.62,.23],[.10,.58,.17],.03,.03,steel,7)}
  else if(k==='fan'){B(0,.10,0,.70,.19,.67,black);T([0,.18,0],[0,.54,0],.09,.08,steel);O(0,.65,.02,.42,.035,chrome,'z');for(let j=0;j<4;j++){let a=j*Math.PI/2;E(.20*Math.cos(a),.65+.20*Math.sin(a),.02,.30,.17,.10,c)}E(0,.65,.08,.19,.19,.15,h)}
  else if(k==='microscope'){B(0,.08,0,.82,.15,.78,black);T([0,.14,-.28],[0,.79,-.28],.105,.105,gray);B(0,.39,.07,.45,.085,.36,chrome);T([0,.78,-.27],[0,.56,.13],.10,.075,black,9);T([0,.70,-.17],[0,.98,-.35],.085,.085,chrome,9)}
  else if(k==='binoculars'){for(let x of [-.24,.24]){T([x,.45,-.42],[x,.45,.42],.18,.19,black,9);T([x,.45,.38],[x,.45,.45],.185,.185,glass,9);O(x,.45,.43,.19,.022,chrome,'z')}B(0,.43,0,.43,.13,.47,gray)}
  else if(k==='flashlight'){T([0,.04,0],[0,.73,0],.24,.24,black,9);T([0,.70,0],[0,.96,0],.24,.40,steel,10);T([0,.96,0],[0,1.0,0],.38,.38,white,10);B(0,.48,.25,.16,.15,.045,c)}
  else if(k==='dryer'){B(0,.62,0,.79,.45,.56,c);T([.29,.65,0],[.53,.65,0],.17,.14,black,9);B(-.08,.27,0,.28,.49,.24,black)}
  else if(k==='sewing'){B(0,.11,0,.95,.20,.88,black);B(-.32,.51,0,.23,.76,.38,c);B(0,.86,0,.88,.22,.38,c);T([.35,.75,0],[.35,.30,0],.025,.025,chrome,6);B(.22,.20,0,.38,.06,.33,steel);O(-.43,.59,0,.18,.035,black,'x')}
  else if(k==='scale'){B(0,.21,0,.91,.40,.92,steel);E(0,.52,0,.79,.24,.77,c);face(0,.27,.48,.42,.16,white);B(0,.30,.51,.06,.16,.02,black)}
  else if(k==='opener'){T([0,.13,-.42],[0,.13,.18],.075,.075,black,7);O(0,.13,.35,.19,.06,chrome,'y')}
  else if(k==='medic'){B(0,.40,0,.71,.73,.67,white);T([0,.77,0],[0,.98,0],.15,.15,c);B(0,.46,.35,.40,.22,.02,red)}
  else if(k==='gauge'){B(0,.44,0,.84,.81,.72,c);face(0,.55,.38,.62,.38,white);B(0,.57,.42,.04,.21,.02,black);knob(.31,.25,.39,.10,chrome)}
  else if(k==='box'){B(0,.44,0,.92,.83,.94,c);B(0,.89,0,.96,.17,.96,h);B(0,.51,.49,.22,.12,.04,chrome)}
  else if(k==='misc'){if(n.includes('brick')||n.includes('block')){B(0,.5,0,.94,.97,.94,gray);for(let x of [-.25,.25])B(x,.95,0,.29,.04,.52,black)}else if(n.includes('vase')||n.includes('pot')||n.includes('marble'))profile([[.03,.28],[.18,.38],[.70,.38],[.93,.29]],c,true);else{B(0,.18,0,.8,.32,.79,c);E(0,.55,0,.51,.65,.51,h)}}
  else throw Error('modern prop '+k)
 }else{
  if(['chair','bench','stool','couch','table','bed','bunk','cabinet'].includes(k)){
   if(k==='cabinet'){B(0,.50,0,.94,.97,.94,steel);for(let y of [.19,.50,.81]){face(0,y,.48,.79,.25,c);B(0,y+.02,.51,.27,.035,.04,chrome)}if(/shelf|rack|display/.test(n)){B(0,.50,.44,.80,.89,.06,black);for(let j=0;j<4;j++)B(0,.16+j*.22,.40,.84,.05,.15,chrome)}}
   else if(k==='bed'||k==='bunk'){legs(.28);B(0,.31,0,.93,.17,.93,chrome);B(0,.44,0,.91,.16,.91,white);B(0,.48,.14,.88,.08,.55,c);B(0,.51,-.33,.65,.10,.20,white);for(let z of [-.45,.45]){for(let x of [-.43,.43])T([x,.10,z],[x,.80,z],.035,.035,steel);T([-.43,.79,z],[.43,.79,z],.036,.036,chrome)}if(k==='bunk'){B(0,.87,0,.93,.15,.93,chrome);B(0,.96,0,.87,.09,.88,white)}}
   else if(k==='table'){legs(.82);B(0,.91,0,.97,.14,.96,n.includes('wood')?wood:c);if(/desk|counter|checkout/.test(n)){B(0,.68,-.33,.87,.20,.25,gray);for(let x of [-.28,.28])B(x,.70,.17,.23,.12,.31,l)}}
   else if(k==='stool'){T([0,.05,0],[0,.78,0],.12,.10,chrome,9);T([0,.02,0],[0,.07,0],.43,.40,steel,10);T([0,.78,0],[0,.96,0],.44,.44,c,12);O(0,.38,0,.33,.035,chrome)}
   else{const seat=k==='bench'?.55:.46;legs(seat);B(0,seat,0,.96,.13,.92,c);B(0,.82,-.41,.94,.30,.12,h);for(let x of [-.43,.43])T([x,seat,-.4],[x,.96,-.4],.035,.035,steel,6);if(k==='couch'){for(let x of [-.43,.43])B(x,.63,0,.15,.30,.91,l);B(0,.23,0,.95,.30,.9,c)}}
  }else if(k==='appliance'){
   if(!/vacuum|buffer/.test(n))B(0,.50,0,.91,.95,.94,white);if(n.includes('washing')||n.includes('dryer')){face(0,.42,.48,.83,.68,steel);O(0,.42,.51,.26,.055,chrome,'z');E(0,.42,.52,.43,.43,.05,glass);face(0,.88,.48,.82,.12,c);knob(.29,.88,.53,.10,black)}
   else if(/fridge|refrigerator|freezer|vending/.test(n)){face(0,.52,.48,.84,.84,c);if(n.includes('vending')){face(-.1,.66,.51,.51,.47,glass);for(let j=0;j<3;j++)for(let x=-.3;x<.2;x+=.17)B(x,.50+j*.16,.54,.12,.12,.04,h);face(.32,.52,.51,.13,.44,black);face(0,.20,.52,.46,.12,black)}else{B(.31,.53,.53,.055,.36,.06,chrome);B(0,.72,.49,.84,.025,.035,black)}}
   else if(n.includes('vacuum')||n.includes('buffer')){B(0,.20,0,.90,.37,.87,c);E(0,.42,0,.70,.46,.75,h);const path=[[0,.51,-.10],[.27,.65,-.25],[.39,.83,-.26],[.25,.97,-.13],[.05,1.05,.12]];for(let i=0;i<path.length-1;i++)T(path[i],path[i+1],.06,.06,black,7);for(let x of [-.38,.38])T([x-.03,.13,0],[x+.03,.13,0],.15,.15,black)}
   else {face(0,.44,.47,.76,.52,black);face(0,.44,.50,.58,.37,glass);for(let x of [-.3,0,.3])knob(x,.86,.49,.10,black);if(n.includes('coffee'))E(0,.38,.53,.35,.38,.25,glass)}
  }else if(k==='sink'||k==='bath'||k==='toilet'){
   if(k==='toilet'){E(0,.28,.18,.65,.56,.66,white);profile([[.59,.25],[.72,.40],[.90,.43]],white,true);B(0,.79,-.39,.67,.47,.28,white);B(0,1.03,-.39,.69,.06,.31,chrome)}
   else{legs(.40);B(0,.47,0,.94,.15,.94,white);profile([[.51,.27],[.67,.40],[.82,.44]],white,true);T([0,.74,-.38],[0,1.0,-.38],.045,.045,chrome);T([0,1.0,-.38],[0,1.0,-.14],.045,.045,chrome);for(let x of [-.16,.16])knob(x,.86,-.32,.10,steel)}
  }else if(k==='lamp'||k==='smalllamp'){T([0,.03,0],[0,.12,0],.40,.30,steel);T([0,.10,0],[0,.80,0],.055,.041,chrome);T([0,.76,0],[0,.97,0],.34,.19,c,10);E(0,.76,0,.33,.18,.33,white);if(n.includes('traffic'))for(let i=0;i<3;i++)E(0,.50+i*.19,.20,.28,.18,.08,[red,gold,green][i])}
  else if(k==='tv'||k==='terminal'){if(k==='tv'){B(0,.49,0,.95,.89,.91,c);face(-.11,.52,.47,.68,.70,black);E(-.11,.52,.488,.61,.61,.045,glass);for(let j=0;j<4;j++)B(.36,.26+j*.07,.48,.11,.025,.024,black);knob(.36,.75,.49,.12,chrome);B(0,.07,0,.74,.12,.78,black)}else{B(0,.35,0,.92,.61,.92,steel);B(0,.71,-.10,.86,.55,.73,c);face(0,.72,.30,.69,.40,black);face(0,.73,.33,.53,.29,glass);for(let j=0;j<5;j++)B(-.24+j*.12,.35,.40,.06,.08,.04,gray);knob(.34,.71,.34,.10,black)}if(k==='terminal'){B(0,.20,.43,.79,.13,.21,black);for(let j=0;j<7;j++)B(-.32+j*.1,.28,.44,.06,.04,.13,gray)}}
  else if(k==='casino'){if(/pinball|slot machine|arcade|jukebox/.test(n)){B(0,.49,0,.86,.94,.89,c);face(0,.70,.45,.65,.39,black);face(0,.72,.48,.49,.25,glass);for(let x of [-.22,0,.22])knob(x,.39,.49,.12,red);face(0,.15,.47,.50,.11,black)}else{legs(.70);B(0,.82,0,.97,.22,.96,c);B(0,.95,0,.86,.025,.86,green);if(n.includes('pool'))for(let x of [-.42,.42])for(let z of [-.41,.41])E(x,.97,z,.12,.04,.12,black);else if(n.includes('roulette')){O(0,1.0,0,.23,.04,red);E(0,1.02,0,.38,.06,.38,gold)}}}
  else if(k==='medical'||k==='lab'){B(0,.19,0,.85,.36,.90,steel);if(/gurney|operating table|examination/.test(n)){legs(.69);B(0,.76,0,.94,.13,.94,white);B(0,.85,-.23,.81,.10,.36,gray)}else{B(0,.54,-.11,.67,.59,.60,white);B(0,.79,-.08,.76,.14,.72,c);face(0,.65,.22,.47,.26,black);face(0,.67,.25,.32,.13,glass);for(let j=0;j<2;j++)knob(.25,.38+j*.12,.24,.09,red);T([-.36,.30,0],[-.36,.96,0],.036,.036,chrome)}}
  else if(k==='industrial'){B(0,.16,0,.97,.30,.94,steel);B(0,.52,0,.88,.67,.85,c);B(0,.89,0,.93,.17,.93,l);face(-.19,.62,.45,.39,.35,black);face(-.19,.64,.48,.28,.17,glass);for(let j=0;j<3;j++)knob(.23,.42+j*.17,.47,.10,j===0?red:chrome);for(let j=0;j<5;j++)B(.19,.37+j*.095,-.45,.38,.043,.06,black);if(/generator|compressor|pump/.test(n))T([0,.31,.47],[0,.31,.63],.20,.20,steel,10)}
  else if(k==='tank'){T([0,.08,0],[0,.89,0],.43,.43,steel,12);E(0,.88,0,.86,.22,.86,c);for(let y of [.17,.70])O(0,y,0,.43,.03,chrome);B(0,.47,.44,.43,.24,.02,n.includes('toxic')?gold:gray);T([0,.96,0],[0,1,0],.14,.14,black)}
  else if(k==='pipe'){T([-.42,.48,0],[.42,.48,0],.28,.28,steel,12,false);for(let x of [-.38,.38])O(x,.48,0,.30,.043,chrome,'x');if(n.includes('bend')||n.includes('elbow')){E(.37,.48,0,.53,.53,.53,steel);T([.37,.48,0],[.37,.88,0],.28,.28,steel,12,false)}}
  else if(k==='crate'){B(0,.45,0,.91,.83,.91,c);B(0,.91,0,.97,.15,.97,l);for(let y of [.18,.71])B(0,y,.47,.93,.075,.07,steel);for(let x of [-.43,.43])B(x,.48,0,.09,.89,.96,gray);B(0,.51,.49,.17,.12,.03,chrome)}
  else if(k==='wheel'){O(0,.52,0,.34,.135,black,'z');O(0,.52,0,.22,.05,steel,'z');E(0,.52,0,.26,.26,.16,gray);for(let j=0;j<5;j++){let a=j*Math.PI*2/5;T([0,.52,0],[.22*Math.cos(a),.52+.22*Math.sin(a),0],.03,.03,steel,6)}}
  else if(k==='cart'){for(let x of [-.39,.39])for(let z of [-.39,.39])T([x-.04,.15,z],[x+.04,.15,z],.14,.14,black,9);for(let x of [-.40,.40])for(let z of [-.4,.4])T([x,.25,z],[x,.76,z],.035,.035,chrome);B(0,.74,0,.86,.06,.86,gray);for(let j=-3;j<=3;j++)for(let x of [-.43,.43])T([x,.78,j*.12],[x,1.08,j*.12],.025,.025,steel);T([-.42,1.06,-.44],[.42,1.06,-.44],.06,.06,black)}
  else if(k==='public'){if(n.includes('hydrant')){T([0,.02,0],[0,.85,0],.27,.27,red);E(0,.85,0,.60,.31,.60,red);for(let x of [-.28,.28])T([x,.54,0],[x*1.6,.54,0],.15,.15,chrome)}
   else if(n.includes('cone'))T([0,.12,0],[0,.95,0],.40,.055,red,10);
   else if(/pole|sign|clock|meter|phone|board|poster|divider|fence/.test(n)){for(let x of [-.28,.28])T([x,.05,0],[x,.84,0],.055,.055,steel);B(0,.79,0,.90,.38,.13,c);face(0,.79,.08,.75,.26,white);for(let j=0;j<3;j++)B(0,.72+j*.06,.10,.56,.02,.02,l)}
   else{B(0,.14,0,.78,.26,.77,l);B(0,.53,0,.77,.57,.74,c);B(0,.85,0,.82,.08,.82,h);knob(0,.61,.39,.13,chrome)}}
  else throw Error('modern furnishing '+k)
 }
 function ivoryish(c){return c.map(v=>Math.min(1,v*.25+.64))}
 const v=m.v,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[i+j]);hi[j]=Math.max(hi[j],v[i+j])}const dims=[o.w,o.h,o.d];for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++)v[i+j]=(v[i+j]-(j===1?lo[j]:(lo[j]+hi[j])/2))*dims[j]/Math.max(.001,hi[j]-lo[j]);
}
