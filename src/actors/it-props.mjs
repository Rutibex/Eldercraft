// Original low-poly provincial prop masters. Coordinates normalized to each object's registered dimensions.
// All use the native vertex-coloured triangle stream, so inventory, drop and placed forms share geometry.
export function buildIT(m,o,master){
 const C=s=>[0,2,4].map(i=>parseInt(s.replace('#','').slice(i,i+2),16)/255),c=C(o.color),h=c.map(v=>Math.min(1,v*1.28)),l=c.map(v=>v*.57),gold=C('b3a15d'),ivory=C('ded1a8'),iron=C('5e686b'),wood=C('715139'),black=C('292f32'),blue=C('65bbc7'),k=o.kind;
 const b=(x,y,z,w,H,d,col=c)=>m.box([x,y,z],[w/2,H/2,d/2],col),t=(a,b,r0,r1,col=c,n=10)=>m.tube(a,b,r0,r1,col,n),ell=(x,y,z,w,H,d,col=c)=>m.ell([x,y,z],[w/2,H/2,d/2],col,9),tor=(x,y,z,r,s,col=h,axis='y',ratio=1)=>m.torus([x,y,z],r,s,col,axis,ratio,12);
 const vessel=(rings,lip=true)=>{for(let i=0;i<rings.length-1;i++)m.tube([0,rings[i][0],0],[0,rings[i+1][0],0],rings[i][1],rings[i+1][1],i%2?h:c,12,false);
 const inner=rings.map(([y,r],i)=>[i===0?y+.055:y,Math.max(.025,r-.035)]);for(let i=0;i<inner.length-1;i++)m.tube([0,inner[i][0],0],[0,inner[i+1][0],0],inner[i][1],inner[i+1][1],l,12,false);m.tube([0,rings[0][0],0],[0,inner[0][0],0],rings[0][1],inner[0][1],l,12,true);
 if(lip)tor(0,rings.at(-1)[0],0,rings.at(-1)[1]-.015,.022,h);};
 const legs=(y,w=.76,d=.72)=>{for(let x of [-w/2,w/2])for(let z of [-d/2,d/2])b(x,y/2,z,.095,y,.095,l)};
 const face=(y=.55)=>{const N=3+(o.style%6);for(let j=0;j<N;j++){const a=j*Math.PI*2/N;ell(.25*Math.cos(a),y+.23*Math.sin(a),.16,.09,.09,.05,j%2?gold:h)}};
 if(master==='ITPROP'){
  switch(k){
   case 'cup':case 'tankard':vessel([[.03,.26],[.12,.35],[.82,.43],[.93,.44]]);tor(.44,.52,0,.24,.045,h,'z',.95);break;
   case 'goblet':vessel([[.02,.38],[.11,.34],[.18,.12],[.44,.11],[.54,.30],[.90,.46],[.96,.43]]);break;
   case 'bowl':case 'basin':case 'plate':vessel([[.02,.26],[.12,.38],[.64,.49],[.88,.46]],true);break;
   case 'pitcher':case 'jar':case 'vase':case 'bottle':case 'flask':case 'pot':case 'kettle':{
    const slim=k==='vase'||k==='bottle';vessel([[.03,.24],[.15,.37],[.49,.47],[.69,slim?.28:.42],[.87,slim?.15:.38],[.94,slim?.15:.38]]);
    if(['jar','bottle','pot','kettle'].includes(k)){ell(0,.91,0,slim?.33:.89,.16,slim?.33:.89,l);ell(0,1,0,.15,.15,.15,gold)}
    if(k==='pitcher'||k==='kettle'){tor(.42,.50,0,.25,.04,h,'z');t([-.34,.63,0],[-.62,.90,0],.13,.065,c)}break}
   case 'ladle':case 'spoon':case 'fork':case 'knife':case 'chisel':case 'quill':case 'lens':case 'comb':{
     t([0,.06,-.42],[0,.06,.15],.075,.07,l,7);
     if(k==='fork')for(let j=-1;j<=1;j++)b(j*.12,.08,.30,.055,.12,.32,h);
     else if(k==='knife'||k==='chisel')b(0,.09,.28,.27,.10,.38,h);
     else if(k==='quill')ell(0,.10,.27,.31,.07,.42,ivory);
     else if(k==='lens')tor(0,.10,.28,.26,.05,gold,'y');
     else if(k==='comb'){b(0,.1,.2,.81,.12,.2,c);for(let i=-3;i<=3;i++)b(i*.10,.1,.36,.05,.1,.23,h)}
     else ell(0,.14,.29,.48,.17,.36,h);break}
   case 'tray':case 'box':case 'crate':case 'cards':case 'book':case 'paper':case 'cloth':case 'hook':{
     b(0,.21,0,.91,.34,.82,k==='paper'?ivory:c);
     b(0,.54,0,.97,.12,.88,h);
     if(k==='book'||k==='paper'||k==='cards'){b(0,.37,0,.86,.18,.78,ivory);b(-.42,.36,0,.12,.35,.90,l);face(.59)}
     else if(k==='crate'||k==='box'){for(let x of [-.44,.44])b(x,.38,0,.10,.75,.96,l);b(0,.42,.43,.84,.09,.10,gold)}
     else if(k==='hook')for(let j=-1;j<=1;j++)tor(j*.25,.64,.28,.11,.04,h,'z');
     else for(let j=-1;j<=1;j++)b(j*.27,.52,0,.025,.08,.75,l);
     break}
   case 'basket':case 'pouch':vessel([[.04,.30],[.12,.38],[.55,.45],[.79,.38]],true);for(let i=0;i<4;i++)tor(0,.14+i*.13,0,.36+i*.015,.023,h);tor(0,.60,0,.40,.045,l,'z',1.1);break;
   case 'ink':vessel([[.04,.40],[.45,.38],[.70,.21],[.82,.21]],false);b(0,.86,0,.44,.17,.44,l);break;
   case 'hammer':t([0,.04,0],[0,.76,0],.075,.075,wood);b(0,.82,0,.91,.23,.26,c);break;
   case 'brush':case 'broom':t([0,.18,0],[0,.95,0],.05,.055,wood);b(0,.14,0,.78,.20,.4,l);for(let j=0;j<7;j++)t([(j-3)*.11,.12,0],[(j-3)*.12,.01,0],.045,.015,h,6);break;
   case 'saw':b(0,.45,0,.32,.6,.14,h);tor(0,.81,0,.24,.07,l,'z',.6);break;
   case 'spindle':case 'roll':case 'scroll':case 'tube':t([0,.06,0],[0,.88,0],.24,.24,k==='scroll'?ivory:c);tor(0,.09,0,.27,.045,h);tor(0,.85,0,.27,.045,h);break;
   case 'dice':case 'token':case 'weights':for(let i=0;i<3;i++){const x=(i-1)*.28;b(x,.30,(i%2)*.22,.25,.53,.25,i%2?gold:ivory);ell(x,.58,(i%2)*.22,.07,.05,.07,l)}break;
   case 'bell':vessel([[.03,.48],[.14,.44],[.65,.22],[.78,.20]],false);t([0,.72,0],[0,.96,0],.08,.07,l);ell(0,.09,0,.15,.15,.15,gold);break;
   case 'mirror':case 'frame':case 'clock':b(0,.23,0,.69,.43,.18,l);ell(0,.55,0,.83,.68,.12,h);tor(0,.55,.08,.37,.035,c,'z');if(k==='clock'){b(0,.62,.13,.034,.22,.025,l);b(.08,.55,.13,.21,.037,.025,l)}break;
   case 'candle':vessel([[.03,.43],[.12,.33],[.20,.15],[.28,.37]],false);t([0,.28,0],[0,.88,0],.19,.16,ivory);ell(0,.91,0,.075,.12,.075,gold);break;
   case 'lamp':case 'lantern':b(0,.08,0,.66,.16,.66,l);ell(0,.48,0,.54,.59,.54,gold);for(let x of [-.30,.30])for(let z of [-.30,.30])t([x,.11,z],[x,.85,z],.035,.035,c,6);b(0,.87,0,.70,.12,.70,h);tor(0,.98,0,.20,.03,l,'z');break;
   case 'hourglass':b(0,.08,0,.66,.14,.66,l);b(0,.90,0,.66,.14,.66,l);t([0,.17,0],[0,.49,0],.28,.055,h,10);t([0,.49,0],[0,.83,0],.055,.28,h,10);for(let x of [-.29,.29])t([x,.10,0],[x,.90,0],.04,.04,gold);break;
   case 'scale':t([0,.07,0],[0,.86,0],.08,.055,c);t([-.40,.82,0],[.40,.82,0],.04,.04,l);for(let x of [-.36,.36]){t([x,.82,0],[x,.30,0],.025,.025,h);ell(x,.25,0,.35,.10,.34,gold)}break;
   case 'globe':case 'orb':t([0,.03,0],[0,.26,0],.28,.09,l);ell(0,.59,0,.65,.65,.65,k==='orb'?blue:c);tor(0,.59,0,.39,.027,gold,'z');break;
   case 'doll':case 'animal':case 'relic':ell(0,.45,0,.44,.52,.42,c);ell(0,.79,0,.35,.32,.35,h);for(let x of [-.32,.32])ell(x,.38,0,.17,.46,.20,l);b(0,.06,0,.68,.12,.56,wood);break;
   case 'coil':for(let j=0;j<4;j++)tor(0,.1+j*.12,0,.37-j*.035,.065,c);break;
   case 'funnel':t([0,.05,0],[0,.46,0],.10,.10,l);t([0,.46,0],[0,.92,0],.10,.43,c);tor(0,.92,0,.42,.03,h);break;
   case 'gear':tor(0,.48,0,.34,.10,c,'z');for(let j=0;j<8;j++){let a=j*Math.PI/4;ell(.43*Math.cos(a),.49+.43*Math.sin(a),0,.20,.20,.20,h)}break;
   case 'canister':case 'retort':case 'beaker':case 'bucket':case 'wash':case 'stoneware':case 'foodcover':case 'watering':{
    vessel([[.04,.27],[.15,.38],[.61,.44],[.88,k==='retort'?.18:.40]]);if(['canister','foodcover','stoneware'].includes(k)){ell(0,.87,0,.84,.20,.84,h);ell(0,.99,0,.16,.10,.16,l)}if(k==='watering'||k==='retort'){t([-.34,.70,0],[-.62,.88,0],.10,.045,h);tor(.36,.57,0,.27,.04,l,'z')}if(k==='bucket'||k==='wash')tor(0,.75,0,.43,.04,l,'z',1.0);if(k==='beaker')for(let i=0;i<4;i++)b(.22,.27+i*.12,.30,.16,.025,.025,ivory);break}
   case 'cage':case 'vial':case 'lanternpost':{
    b(0,.07,0,.86,.14,.86,l);if(k==='vial'){for(let i=-1;i<=1;i++){t([i*.26,.14,0],[i*.26,.85,0],.10,.075,h,9);b(i*.26,.88,0,.18,.09,.18,l)}}
    else{for(let j=0;j<10;j++){let a=j*Math.PI/5;t([.39*Math.cos(a),.10,.39*Math.sin(a)],[.32*Math.cos(a),.82,.32*Math.sin(a)],.029,.029,h,6)}ell(0,.87,0,.73,.21,.73,c);if(k==='lanternpost')ell(0,.45,0,.28,.42,.28,blue);else t([-.32,.32,0],[.32,.32,0],.045,.045,wood)}
    break}
   case 'tongs':case 'pliers':{for(let x of [-1,1]){t([x*.16,.07,-.42],[x*.05,.08,.16],.06,.045,c,7);t([x*.05,.08,.16],[x*.20,.10,.38],.045,.028,h,6)}ell(0,.10,.05,.19,.12,.19,gold);break}
   case 'wrench':t([0,.10,-.42],[0,.10,.16],.075,.075,l);tor(0,.10,.30,.20,.06,h,'y');break;
   case 'shovel':case 'rake':case 'pick':{t([0,.06,0],[0,.75,0],.06,.06,wood);if(k==='rake'){b(0,.78,0,.95,.08,.10,c);for(let i=-3;i<=3;i++)b(i*.125,.87,0,.045,.18,.08,h)}else if(k==='pick'){t([-.45,.76,0],[0,.86,0],.028,.08,h);t([0,.86,0],[.45,.76,0],.08,.028,h)}else{ell(0,.84,0,.45,.36,.12,c);b(0,.94,0,.37,.12,.10,h)}break}
   case 'scrub':case 'fan':{b(0,.5,0,.96,.96,.13,l);if(k==='fan'){tor(0,.50,.08,.37,.06,c,'z');for(let j=0;j<4;j++){let a=j*Math.PI/2;ell(.20*Math.cos(a),.5+.20*Math.sin(a),.10,.29,.14,.08,h)}}else for(let j=0;j<7;j++)b(0,.21+j*.09,.10,.83,.045,.05,h);break}
   case 'sieve':case 'strainer':vessel([[.04,.32],[.15,.39],[.64,.46],[.86,.46]]);for(let j=-2;j<=2;j++){b(j*.13,.24,0,.025,.032,.72,h);b(0,.26,j*.13,.72,.032,.025,h)}break;
   case 'mortar':vessel([[.03,.29],[.12,.36],[.74,.43],[.88,.43]]);t([-.19,.44,.08],[.17,.98,.08],.08,.12,l);break;
   case 'medical':case 'signal':case 'battery':case 'money':case 'tin':case 'boxofletters':{
    b(0,.42,0,.88,.75,.83,c);b(0,.83,0,.94,.19,.90,h);
    if(k==='signal'||k==='battery'){b(0,.58,.45,.60,.33,.05,black);for(let j=-1;j<=1;j++)ell(j*.18,.62,.49,.12,.12,.08,k==='battery'?blue:gold)}
    else if(k==='medical'){b(0,.56,.48,.12,.30,.04,ivory);b(0,.56,.49,.33,.10,.035,ivory);tor(0,.97,0,.18,.035,l,'z')}
    else if(k==='boxofletters'){for(let j=-1;j<=1;j++)b(j*.25,.44,.45,.035,.62,.07,l)}
    else{b(0,.52,.48,.14,.16,.07,gold);for(let x of [-.40,.40])b(x,.45,0,.07,.8,.90,l)}break}
   case 'bandage':case 'foldedpack':t([0,.08,0],[0,.85,0],.34,.34,ivory);tor(0,.48,0,.36,.05,c);break;
   case 'syringe':{t([0,.19,0],[0,.80,0],.16,.16,blue,8);t([0,.03,0],[0,.19,0],.065,.09,iron,8);b(0,.85,0,.47,.11,.24,h);break}
   case 'fishing':case 'valve':case 'bearing':case 'compass':case 'gauge':{
    tor(0,.50,0,.36,.07,c,'z');ell(0,.50,0,.51,.51,.11,k==='compass'||k==='gauge'?ivory:l);
    for(let j=0;j<4;j++){let a=j*Math.PI/2;t([0,.50,.09],[.31*Math.cos(a),.50+.31*Math.sin(a),.09],.03,.03,h,6)}break}
   case 'sextant':tor(0,.49,0,.35,.045,gold,'z');t([0,.48,0],[-.38,.18,0],.05,.05,l);t([0,.48,0],[.30,.80,0],.05,.05,h);ell(0,.49,.10,.16,.16,.12,blue);break;
   case 'pipe':t([0,.02,.15],[0,.56,.15],.20,.20,iron);ell(0,.57,.15,.40,.37,.38,c);t([0,.57,.15],[.40,.57,.15],.20,.20,iron);tor(.37,.57,.15,.20,.04,h,'x');break;
   case 'typewriter':{b(0,.17,0,.93,.26,.96,l);b(0,.43,-.27,.83,.28,.35,c);for(let j=0;j<3;j++)for(let i=-3;i<=3;i++)b(i*.105,.32+j*.032,.31-j*.18,.075,.055,.08,h);t([-.39,.58,-.29],[.39,.58,-.29],.075,.075,wood);break}
   case 'stamp':{b(0,.07,0,.58,.14,.58,l);t([0,.14,0],[0,.71,0],.12,.08,c);ell(0,.75,0,.45,.24,.45,h);break}
   case 'music':b(0,.90,0,.93,.08,.12,wood);for(let i=-2;i<=2;i++)t([i*.16,.78,0],[i*.16,.18+Math.abs(i)*.12,0],.055,.055,ivory,6);break;
   case 'totem':b(0,.06,0,.67,.12,.67,l);t([0,.12,0],[0,.86,0],.26,.17,wood,7);for(let y of [.36,.65]){ell(0,y,.17,.40,.25,.18,c);for(let x of [-.10,.10])ell(x,y+.045,.24,.065,.06,.04,h)}break;
   case 'skull':ell(0,.43,0,.52,.57,.65,ivory);for(let x of [-.16,.16]){ell(x,.51,.26,.18,.15,.06,black);t([x,.59,-.12],[x*.1+Math.sign(x)*.43,.88,-.26],.12,.024,h)}b(0,.17,.22,.31,.18,.30,ivory);break;
   case 'bone':b(0,.10,0,.94,.19,.92,l);t([-.34,.25,0],[.34,.25,0],.11,.09,ivory,9);for(let x of [-.34,.34])ell(x,.25,0,.22,.17,.26,ivory);break;
   case 'purse':vessel([[.03,.27],[.20,.39],[.61,.40],[.85,.20]]);tor(0,.81,0,.22,.035,gold);break;
   case 'soap':vessel([[.03,.30],[.12,.42],[.25,.45]],true);b(0,.48,0,.54,.16,.49,ivory);break;
   case 'shoeform':ell(0,.33,.17,.59,.40,.63,c);ell(0,.54,-.17,.48,.55,.42,h);break;
   case 'hatstand':t([0,.05,0],[0,.75,0],.15,.08,l);ell(0,.80,0,.58,.35,.58,c);tor(0,.12,0,.29,.05,h);break;
   default:throw Error('Unimplemented IT small prop '+k);
  }
 }else if(master==='ITFURN'){
  if(['table','desk','counter','workbench','altar','anvil','pedestal'].includes(k)){
   legs(.82);b(0,.87,0,.98,.16,.96,c);b(0,.72,0,.86,.12,.88,l);
   if(k==='desk'||k==='counter')for(let j=-1;j<=1;j++){b(j*.27,.68,.39,.25,.18,.14,c);b(j*.27,.69,.48,.10,.03,.04,gold)}
   if(k==='anvil')ell(0,.99,0,.55,.18,.53,iron);
  }else if(['bench','stool','chair','sofa'].includes(k)){
   const y=k==='stool'||k==='bench'?.82:.43;legs(y);b(0,y,.02, .95,.13,.91,h);
   if(k==='chair'||k==='sofa'){for(let x of [-.40,.40]){b(x,.66,-.40,.08,.55,.09,c);b(x,.63,.02,.12,.10,.85,h)}b(0,.83,-.42,.94,.21,.13,c);for(let j=-1;j<=1;j++)b(j*.24,.66,-.42,.09,.40,.08,l)}
  }else if(['shelf','wardrobe','drawer','cabinet','rack','terminal','machine','clock'].includes(k)){
   for(let x of [-.45,.45])b(x,.5,0,.09,.94,.92,c);b(0,.96,0,.98,.08,.98,h);b(0,.06,0,.98,.12,.98,l);b(0,.5,-.46,.88,.92,.06,l);
   for(let j=1;j<=3;j++)b(0,j*.22,0,.87,.05,.9,h);
   if(k==='drawer'){for(let j=0;j<4;j++){b(0,.15+j*.21,.47,.88,.18,.075,c);b(0,.15+j*.21,.53,.21,.04,.05,gold)}}else if(['wardrobe','cabinet','terminal','machine','clock'].includes(k)){for(let x of [-.23,.23]){b(x,.50,.45,.43,.86,.08,c);b(x*.5,.47,.51,.05,.15,.035,gold)}}
   if(k==='terminal'||k==='machine'){b(0,.68,.51,.44,.25,.035,black);ell(0,.68,.54,.29,.18,.05,blue)}
   if(k==='clock'){tor(0,.78,.54,.27,.025,gold,'z');b(0,.83,.56,.026,.14,.02,h)}
  }else if(k==='bed'||k==='cot'){
   legs(.18);b(0,.22,0,.97,.15,.96,c);b(0,.32,0,.90,.09,.88,ivory);b(0,.39,.16,.88,.06,.57,h);b(0,.42,-.23,.64,.09,.20,ivory);
   if(k==='bed'){for(let x of [-.44,.44])for(let z of [-.44,.44])b(x,.49,z,.09,.98,.09,l);b(0,.96,0,1,.08,.99,c);b(0,.61,-.46,.90,.40,.08,h)}
  }else if(['chest','crate','planter'].includes(k)){
   b(0,.43,0,.92,.83,.90,c);for(let x of [-.44,.44])b(x,.43,0,.08,.86,.96,l);for(let y of [.2,.67])b(0,y,.47,.95,.08,.08,h);b(0,.90,0,.98,.15,.98,l);
   if(k==='chest')b(0,.67,.53,.16,.16,.08,gold);if(k==='planter'){b(0,.91,0,.85,.08,.85,wood);for(let x of [-.24,0,.24])ell(x,1.10,0,.21,.32,.24,C('698647'))}
  }else if(k==='barrel'||k==='font'||k==='forge'){
   vessel([[.03,.36],[.18,.44],[.52,.48],[.88,.40],[.96,.38]]);for(let y of [.19,.75])tor(0,y,0,.45,.034,l);if(k==='forge')ell(0,.87,0,.74,.14,.74,gold)
  }else if(['lectern','pump','spinning','loom','chandelier','signpost','trophy','screen'].includes(k)){
   b(0,.05,0,.78,.10,.72,l);for(let x of [-.32,.32])b(x,.48,0,.08,.86,.12,c);
   if(k==='spinning'){tor(0,.53,0,.36,.035,c,'z');for(let j=0;j<6;j++){let a=j*Math.PI/3;t([0,.53,0],[.34*Math.cos(a),.53+.34*Math.sin(a),0],.023,.023,l)}}
   else if(k==='loom'||k==='screen'){b(0,.85,0,.82,.08,.14,h);for(let j=-3;j<=3;j++)b(j*.1,.49,0,.025,.64,.05,h);if(k==='screen')b(0,.5,0,.68,.75,.06,c)}
   else if(k==='chandelier'){for(let x of [-.34,0,.34])ell(x,.79,0,.19,.23,.19,gold);b(0,.70,0,.95,.08,.17,h)}
   else{b(0,.77,0,.89,.18,.62,c);if(k==='pump')t([0,.38,0],[0,.91,0],.12,.075,iron);if(k==='trophy')ell(0,.86,0,.42,.34,.35,h)}
  }else throw Error('Unimplemented IT furnishing '+k)
 }else{
  if(k==='rug'){b(0,.05,0,.98,.1,.98,c);for(let j=-2;j<=2;j++)b(j*.18,.12,0,.08,.02,.9,j%2?gold:l);face(.17)}
  else if(['cards','statue','trophy'].includes(k)){b(0,.08,0,.76,.16,.65,l);ell(0,.42,0,.43,.62,.40,c);ell(0,.81,0,.27,.28,.27,h);if(k==='trophy')for(let x of [-.25,.25])t([x,.75,0],[x*1.65,1.05,0],.10,.018,ivory)}
  else if(k==='mask'){ell(0,.53,0,.69,.88,.27,c);ell(-.19,.64,.14,.22,.12,.05,black);ell(.19,.64,.14,.22,.12,.05,black);ell(0,.49,.2,.18,.23,.19,gold);b(0,.29,.14,.26,.05,.04,l);for(let x of [-.24,.24])ell(x,.36,.12,.13,.19,.06,h)}
  else if(k==='banner'){t([-.48,.97,0],[.48,.97,0],.035,.035,wood);for(let i=0;i<9;i++){const x=(i-4)/9,z=.045*Math.cos(i*1.4);b(x,.49,z,.111,.90,.03,i%2?c:h)}b(0,.10,.035,.94,.07,.04,gold);face(.55)}
  else if(k==='shield'){ell(0,.51,0,.90,.92,.12,c);tor(0,.51,.08,.40,.035,gold,'z');ell(0,.51,.13,.25,.25,.12,h);face(.51)}
  else if(k==='painting'){b(0,.5,0,.96,.96,.12,wood);b(0,.5,.08,.84,.85,.03,blue);for(let i=0;i<3;i++){const x=(i-1)*.24;m.tri([x-.27,.20,.12],[x,.72+(i%2)*.10,.12],[x+.28,.20,.12],i===1?l:c)}b(0,.22,.13,.85,.23,.02,h);for(let x of [-.44,.44])b(x,.5,.14,.07,.95,.05,gold);for(let y of [.06,.94])b(0,y,.14,.9,.08,.05,gold)}
  else{b(0,.5,0,.92,.94,.17,l);b(0,.5,.09,.80,.82,.06,c);for(let x of [-.44,.44])b(x,.5,.12,.07,.95,.08,gold);for(let y of [.06,.94])b(0,y,.12,.9,.08,.05,gold);face(.5);if(k==='map')for(let i=0;i<4;i++)ell((i%2-.5)*.38,.22+i*.15,.145,.25,.14,.03,h)}
 }
 // Normalize to dimensions registered in furniture validation. One mesh for packed loose and native placed versions.
 const v=m.v,lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[i+j]);hi[j]=Math.max(hi[j],v[i+j])}
 const dims=[o.w,o.h,o.d];
 for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){const span=Math.max(.001,hi[j]-lo[j]);v[i+j]=(v[i+j]-(j===1?lo[j]:(lo[j]+hi[j])/2))*dims[j]/span}
}
