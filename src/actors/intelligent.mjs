// FA03 — authored low-poly intelligent species. Nine anatomical families and
// thirty role-specific silhouettes share analytic joints, armor fit and anchors.
import {appendEquipment,gearMasters,propClub} from './gear-models.mjs';
export const intelligentRows=[
 [81,'orc','76904c','adb681','664b39'],[82,'orc','64834b','9fad78','544b43'],[83,'orc','65845d','b8ba88','67566b'],[84,'orc','607549','a6ac74','88403a'],
 [85,'goblin','a56b53','d1a07d','6f7047'],[86,'goblin','965a43','c88b68','8a633f'],[87,'goblin','a3786b','d4a98c','65546e'],[88,'goblin','86513a','bf9771','827742'],
 [89,'giant','a38774','d4b69a','685648'],[90,'giant','937f74','bda78c','857765'],[91,'giant','af9079','d6bb9c','8f6948'],[92,'giant','a48b74','d9bba1','82614b'],
 [93,'werewolf','696d73','b9b2a7','42434a'],[94,'wereboar','805e4f','bea08b','4b3831'],[95,'werewolf','323b4a','65737f','242a35'],[96,'wereboar','947c64','d9b89c','684f3d'],
 [97,'kobold','a96843','dba66b','796052'],[98,'kobold','937345','dac28a','746745'],[99,'kobold','b15d3f','e6ad70','5e4646'],[100,'kobold','bfc7bd','ede2c6','6f9496'],
 [101,'ogre','888a85','c2bca7','73685a'],[102,'ogre','747f7c','b1b7aa','9b8e69'],[103,'ogre','939b88','c4c9ad','497e68'],[104,'ogre','777f78','b7b9a8','7e6450'],
 [105,'lizardfolk','455e4e','9aa681','70805a'],[106,'lizardfolk','596d62','b4bf8e','526d8c'],[107,'lizardfolk','51787a','b7cdbe','8c7158'],[108,'lizardfolk','53665a','a5b18e','b18955'],
 [109,'minotaur','8b684c','d1ac81','b38c4e'],[110,'minotaur','a08266','dec4a0','8b6988']
];
export const intelligentHeight={orc:1.75,goblin:1.38,giant:1.92,werewolf:1.86,wereboar:1.75,kobold:1.46,ogre:1.84,lizardfolk:1.72,minotaur:2.02};
const PI=Math.PI,sin=Math.sin,cos=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=v=>mul(v,1/(Math.hypot(...v)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const leather=rgb('4d3d34'),ivory=rgb('e1cfaa'),black=rgb('24282e'),metal=rgb('8a9296'),copper=rgb('b48c50'),eyes=rgb('e0b35f');
function anchor(m,group,name,point,direction=[1,0,0]){m[group]??={};m[group][name]={point:[...point],direction:unit(direction)}}
const socket=(m,n,q,d)=>anchor(m,'sockets',n,q,d),bone=(m,n,q,d)=>anchor(m,'bones',n,q,d);
function panel(m,a,b,z,w1,w2,col){
 // Four-sided tapered flat geometry for scarf, loincloth, crest or sash.
 const p=[add(a,[0,0,z-w1]),add(a,[0,0,z+w1]),add(b,[0,0,z+w2]),add(b,[0,0,z-w2])];m.wing(p,[col,col,col,col])
}
function leaf(m,a,b,w,c,d=c){
 const t=lerp(a,b,.48),q=add(t,[.02,w,0]),r=add(t,[-.02,-w,0]),ridge=add(t,[.055,0,0]);
 m.tri(a,q,ridge,c);m.tri(q,b,ridge,c);m.tri(a,ridge,r,d);m.tri(ridge,b,r,d);m.tri(a,b,q,c);m.tri(a,r,b,d)
}
function token(m,a,r,col){const b=add(a,[.028,0,0]);m.tube(a,b,r,r,col,6)}
function eyePair(m,h,L,H,W,c=eyes){
 for(const s of [-1,1]){const q=add(h,[L*.57,H*.17,s*W*.84]);m.ell(q,[.035,.028,.022],black,0,6,3);m.ell(add(q,[.007,.003,s*.015]),[.018,.014,.010],c,0,6,2)}
}
// Body parameters are intentionally stylized and in normalized artist units.
// chest width/depth, hip width, thigh length, shoulders, head, arm length.
const bodies={
 orc:{w:.32,d:.19,hip:.21,hipY:.72,chestY:1.14,headY:1.53,h:[.19,.18,.17],arm:.32,leg:.095},
 goblin:{w:.17,d:.105,hip:.135,hipY:.53,chestY:.88,headY:1.16,h:[.18,.18,.17],arm:.245,leg:.055},
 giant:{w:.36,d:.211,hip:.25,hipY:.82,chestY:1.32,headY:1.67,h:[.20,.20,.19],arm:.34,leg:.12},
 werewolf:{w:.265,d:.16,hip:.19,hipY:.75,chestY:1.22,headY:1.56,h:[.20,.18,.16],arm:.32,leg:.075},
 wereboar:{w:.29,d:.19,hip:.235,hipY:.70,chestY:1.15,headY:1.50,h:[.23,.19,.19],arm:.31,leg:.11},
 kobold:{w:.15,d:.11,hip:.115,hipY:.55,chestY:.91,headY:1.20,h:[.19,.155,.14],arm:.24,leg:.049},
 ogre:{w:.35,d:.25,hip:.275,hipY:.69,chestY:1.17,headY:1.58,h:[.25,.22,.22],arm:.36,leg:.135},
 lizardfolk:{w:.21,d:.145,hip:.15,hipY:.70,chestY:1.12,headY:1.46,h:[.22,.155,.15],arm:.29,leg:.07},
 minotaur:{w:.34,d:.21,hip:.235,hipY:.77,chestY:1.25,headY:1.65,h:[.24,.20,.21],arm:.35,leg:.12}
};
const caster=new Set([83,87,91,99,103,107,110]),leader=new Set([84,88,92,100,104,108]),tusked=new Set(['orc','wereboar','ogre']);
function sculptHead(m,r,p,h,v){
 const n=r.n,k=r.kind,[L,H,W]=v.h,c=p.base,d=p.light,a=p.accent;
 const rept=k==='kobold'||k==='lizardfolk',wolf=k==='werewolf',boar=k==='wereboar',bull=k==='minotaur',gob=k==='goblin';
 m.ell(h,[L,H,W],c,.06,9,5);
 if(wolf||rept||boar||bull){
  const sn=add(h,[L*(wolf||rept?1.03:.83),-H*.28,0]),len=L*(wolf||rept?.84:.66);
  m.ell(sn,[len,H*(boar?.52:.59),W*.78],wolf?d:boar?d:c,0,8,4);const j=add(sn,[.02,-H*.40-p.attack*.05,0]);m.ell(j,[len*.86,H*.25,W*.70],d,p.attack*.16,7,3);
  m.ell(add(sn,[len*.82,.005,0]),[L*.22,H*.28,W*.53],boar?d:black,0,7,3);
  if(boar||bull)for(const s of [-1,1])m.ell(add(sn,[len*.91,.013,s*W*.26]),[.012,.026,.024],black,0,6,3);
  if(wolf||rept)for(const s of [-1,1])m.tube(add(j,[len*.64,.025,s*W*.62]),add(j,[len*.68,.105,s*W*.57]),.023,.002,ivory,5);
  socket(m,'mouth',add(sn,[len*.98,-.03,0]));
 }else{
  // Angular cheekbones, brows and a square lower jaw, not cylindrical face.
  const jaw=add(h,[L*.32,-H*.56,0]);m.ell(jaw,[L*.80,H*.60,W*.85],d,.06,8,3);
  m.ell(add(h,[L*.89,-H*.03,0]),[L*.26,H*.29,W*.30],d,0,6,3);
  m.ell(add(jaw,[L*.61,-.012,0]),[.021,.020,W*.49],black,0,6,2);
  for(const s of [-1,1])m.ell(add(h,[L*.49,H*.39,s*W*.64]),[L*.46,H*.19,W*.42],c,-.05,6,3);
  socket(m,'mouth',add(jaw,[L*.68,0,0]));
 }
 eyePair(m,h,L,H,W,n===95?rgb('d8d99e'):n===100?rgb('b3e6da'):eyes);
 for(const s of [-1,1]){
  if(bull){
   const root=add(h,[-.02,H*.55,s*W*.77]),q=add(root,[-.04,.11,s*.20]),tip=add(q,[.045,.18,s*.07]);m.chain([root,q,tip],[.091,.063,.004],ivory,7);if(n===110)for(let i=0;i<3;i++){const p0=lerp(root,q,(i+1)/4),p1=lerp(root,q,(i+1)/4+.07);m.tube(p0,p1,.083-i*.009,.080-i*.009,copper,7)}
   m.tube(add(h,[-.04,.02,s*W*.83]),add(h,[-.13,.045,s*(W+.18)]),.085,.018,c,5)
  }else if(rept){
   const ear=add(h,[-L*.52,H*.58,s*W*.68]);m.tube(ear,add(ear,[-.17,.13,s*.07]),.063,.004,a,6);
   for(let i=0;i<3;i++)m.tube(add(h,[-L*.73+i*.05,H*.14,s*W*.75]),add(h,[-L*.93+i*.05,H*.22,s*(W+.045)]),.039,.004,a,5)
  }else if(wolf||gob||k==='orc'||boar){
   const ear=add(h,[-L*.32,H*.43,s*W*.77]),tip=add(ear,[gob?-.03:-.07,gob?.06:k==='orc'?.09:boar?.12:.22,s*(gob?.27:k==='orc'?.15:.08)]);
   m.tube(ear,tip,gob?.082:.075,.005,c,5);m.tube(add(ear,[.037,0,0]),add(tip,[.025,-.025,0]),.041,.004,d,4)
  }else{m.ell(add(h,[-.02,.005,s*W*.95]),[.07,.091,.051],d,0,7,3)}
  if(tusked.has(k)){
   const q=add(h,[L*(boar?1.30:.88),-H*.65,s*W*.68]),mid=add(q,[.035,-.025,s*.035]),tip=add(mid,[.025,boar?.18:.13,s*.025]);m.chain([q,mid,tip],[.050,.035,n===96&&s===1?.019:.003],ivory,6);
   if(k==='orc')m.tube(lerp(mid,tip,.35),lerp(mid,tip,.8),.034,.023,metal,6)
  }
  if(wolf)for(let j=0;j<3;j++)m.tube(add(h,[-.12,.04-j*.05,s*.14]),add(h,[-.25,-.05-j*.05,s*.20]),.071,.003,c,5);
  if(k==='giant'||k==='ogre'){if(caster.has(n)){for(let j=0;j<3;j++){const a0=add(h,[-.06,.04-j*.04,s*W*.87]),b=add(a0,[-.04,-.22,s*.035]);m.chain([a0,lerp(a0,b,.5),b],[.048,.039,.016],a,6)}}else m.ell(add(h,[L*.25,-H*.78,s*.065]),[L*.58,H*.76,W*.55],a,.22,7,4)}
 }
 if(boar||rept||wolf)for(let j=0;j<5;j++){const q=add(h,[-L*.58+j*L*.21,H*.76,0]);m.tube(q,add(q,[-.08,k==='lizardfolk'?.19:boar?.16:.10,0]),.055,.003,a,5)}
 if(n===109||n===100){ // decorative forged faceplate / carved mask; eyes stay exposed
  const mask=n===109?copper:a,p0=add(h,[L*.68,H*.55,0]),p1=add(h,[L*.90,-H*.39,0]);
  m.ell(p0,[.075,.075,W*.75],mask,0,8,3);m.tube(p0,p1,.060,.04,mask,5);
  for(const s of [-1,1])m.tube(add(p0,[.012,0,s*W*.65]),add(p1,[.02,0,s*W*.68]),.047,.032,mask,6)
 }
 if(caster.has(n)&&!['giant','ogre','minotaur','lizardfolk'].includes(k)){m.ell(add(h,[-.06,.13,0]),[L*.97,H*.67,W*1.04],a,.2,8,3);m.tube(add(h,[-.09,.19,0]),add(h,[-.13,.30,0]),.055,.004,a,5)}
 if(leader.has(n)){
  if(n===88){for(let j=0;j<6;j++){const t=j*PI/3,q=add(h,[cos(t)*L*.72,H*.8,sin(t)*W*.83]);m.tube(q,add(q,[cos(t)*.05,.17,sin(t)*.06]),.035,.004,a,5)}}
  else{m.ell(add(h,[-.055,.14,0]),[L*.93,H*.66,W*1.05],n===108?copper:metal,0,8,4);for(let j=0;j<4;j++)m.tube(add(h,[-.13+j*.065,H*.93,0]),add(h,[-.17+j*.06,H*1.43,0]),.055,.004,a,5)}
 }
 socket(m,'head',add(h,[0,H*.85,0]));
}
function tail(m,k,p,hip,v){
 if(!['wolf','werewolf','wereboar','kobold','lizardfolk','minotaur'].includes(k))return;
 const rept=k==='kobold'||k==='lizardfolk',wolf=k==='werewolf',len=rept?.62:wolf?.46:k==='minotaur'?.41:.23,pts=[];
 for(let i=0;i<6;i++){const t=i/5;pts.push(add(hip,[-v.d*.75-len*t,-.10-.19*t+.12*sin(t*PI),sin(p.phase+t*3)*.15*t]))}
 m.chain(pts,pts.map((_,i)=>(rept?.12:wolf?.095:.06)*(1-i/5)+.006),p.base,6);if(k==='minotaur'||wolf)m.ell(pts.at(-1),[.12,.067,.061],p.accent,.32,7,3)
}
export function createIntelligent(m,r,p){
 const n=r.n,k=r.kind,v={...bodies[k]},c=p.base,d=p.light,a=p.accent;
 if(leader.has(n)){v.w*=1.11;v.d*=1.06;v.hip*=1.08}
 if(caster.has(n)){v.w*=.88;v.d*=.94;v.arm*=1.03}
 if(n===95||n===106){v.w*=.82;v.hip*=.80;v.leg*=.84}
 if(n===102){v.w*=1.12;v.d*=1.13}
 const hip=[0,v.hipY+p.bob,0],chest=[.025,v.chestY+p.bob,0],head=[.045+p.attack*.075,v.headY+p.bob-p.attack*.055,0],length=v.chestY-v.hipY;
 const gear=p.gear??[],has=slot=>gear.find(g=>g.slot===slot),weapon=has('weapon'),shield=has('offhand'),two=weapon&&gearMasters[weapon.templateId].twoHand;
 const robe=caster.has(n),beast=['werewolf','wereboar','minotaur'].includes(k),rept=['kobold','lizardfolk'].includes(k);
 // Torso, neck, trousers and flat cloth tabard over animal/man anatomy.
 m.ell(hip,[v.d*.95,.15,v.hip],a,.03,9,4);
 m.ell(chest,[v.d,length*.65,v.w],beast||rept?c:a,.05,9,5);
 m.tube(hip,chest,v.hip*.70,v.w*.62,beast||rept?c:a,8);
 m.tube(chest,head,v.w*.44,v.h[2]*.63,c,7);
 if(k==='ogre')m.ell(add(chest,[v.d*.39,-.18,0]),[v.d*.85,.23,v.hip*.95],d,0,9,4);
 const waist=add(hip,[.015,.06,0]);m.ell(waist,[v.d*1.10,.064,v.hip*1.05],leather,0,8,3);token(m,add(waist,[v.d*1.05,0,0]),.052,copper);
 if(!beast||robe){const hi=add(waist,[v.d*.83,-.015,0]),lo=add(hi,[.015,robe?-.42:-.25,0]);panel(m,hi,lo,0,v.hip*.74,v.hip*.46,a);m.tube(add(hi,[.01,0,-v.hip*.65]),add(lo,[.005,-.007,-v.hip*.40]),.018,.012,d,4)}
 sculptHead(m,r,p,head,v);
 bone(m,'Hips',hip,[0,1,0]);bone(m,'Spine',lerp(hip,chest,.55),sub(chest,hip));bone(m,'Chest',chest,[0,1,0]);bone(m,'Neck',lerp(chest,head,.64),sub(head,chest));bone(m,'Head',head,[1,0,0]);
 socket(m,'back',add(chest,[-v.d*.97,0,0]),[-1,0,0]);
 const hands={},handAxes={},legs={};
 const weaponAxis=unit([.24+p.attack*.89,.94-p.attack*.76,weapon&&gearMasters[weapon.templateId].kind==='staff'?.08:.32*(1-p.attack)+.06]);
 for(const side of [1,-1]){
  const label=side===1?'Right':'Left',key=label.toLowerCase(),cy=p.phase+(side===1?0:PI),swing=sin(cy)*p.move*.16;
  const shoulder=add(chest,[0,length*.28,side*v.w*.91]),equipped=side===1?weapon:shield,holding=!!equipped||two;
  let elbow=add(shoulder,[swing+(holding?.14:0)+p.attack*.17,-v.arm*.77,side*v.w*.26]),hand=add(elbow,[swing*.50+(holding?.20:.035)+p.attack*.22,-v.arm*(holding?.18:.74),side*(holding?.09:.045)]);
  if(two&&side===-1){hand=add(hands.right??[.33,chest[1]-.13,v.w*.9],mul(weaponAxis,-.23));elbow=lerp(shoulder,hand,.55);elbow[2]-=.13}
  if(side===-1&&shield&&p.guard){hand=add(chest,[v.d+.25,.02,-v.w*.87]);elbow=lerp(shoulder,hand,.50);elbow[1]-=.09}
  const upper=Math.max(.055,v.w*.41),fore=upper*.82;
  m.ell(shoulder,[v.d*.50,upper,upper],robe?a:c,0,7,3);m.chain([shoulder,elbow,hand],[upper,fore*.88,fore*.60],c,7);m.ell(hand,[fore*.76,fore*.69,fore*.62],d,0,7,3);
  // bracers, claws and geometric fingers remain part of the avatar costume.
  if(!beast){const q=lerp(elbow,hand,.76);m.tube(lerp(elbow,hand,.55),lerp(elbow,hand,.90),fore*.79,fore*.68,leather,6)}
  else for(let i=-1;i<=1;i++){const q=add(hand,[fore*.52,-.018,i*fore*.34]);m.tube(q,add(q,[.075,-.025,0]),.019,.002,ivory,4)}
  const ha=holding?side===1||two?weaponAxis:unit([1,p.guard?.12:0,-.16]):unit(sub(hand,elbow));hands[key]=hand;handAxes[key]=ha;
  socket(m,'hand'+label,hand,ha);bone(m,label+'Shoulder',shoulder,sub(elbow,shoulder));bone(m,label+'Arm',shoulder,sub(elbow,shoulder));bone(m,label+'ForeArm',elbow,sub(hand,elbow));bone(m,label+'Hand',hand,ha);
  socket(m,'hip'+label,add(hip,[0,0,side*v.hip]),[1,0,0]);
  const hipJoint=add(hip,[0,-.055,side*v.hip*.64]),stride=sin(cy)*p.move*.24,lift=Math.max(0,cos(cy))*p.move*.10;
  const knee=[stride*.32+(beast||rept?.095:.045),v.hipY*.50,side*v.hip*.67],hock=[stride*.82-(k==='werewolf'||rept?.10:.02),.15+lift,side*v.hip*.70],foot=[stride+.035,.053+lift,side*v.hip*.73];
  m.chain([hipJoint,knee,hock,foot],[v.leg*1.12,v.leg*.82,v.leg*.52,v.leg*.41],beast||rept?c:leather,7);
  m.ell(foot,[v.leg*(k==='minotaur'||k==='wereboar'?1.25:1.48),.064,v.leg*.86],k==='minotaur'||k==='wereboar'?black:beast||rept?c:a,0,7,3);
  if(wolfOrRept(k))for(let i=-1;i<=1;i++){const q=add(foot,[v.leg*.70,-.01,i*v.leg*.49]);m.tube(q,add(q,[v.leg*.91,-.018,0]),.018,.002,ivory,4)}
  bone(m,label+'UpLeg',hipJoint,sub(knee,hipJoint));bone(m,label+'Leg',knee,sub(hock,knee));bone(m,label+'Foot',foot,[1,0,0]);legs[key]={hip:hipJoint,knee,hock,foot};
  if(robe){const q=add(chest,[-v.d*.60,.10,side*v.w*.75]),e=add(hip,[-v.d*.65,-.34,side*v.hip*.85]);m.wing([q,add(q,[.05,0,side*.10]),add(e,[0,-.25,side*.06]),e],[a,d,a]);for(let j=0;j<3;j++){const z=side*(v.w*.40+j*.048),t=add(chest,[v.d*.91,.15-j*.075,z]);token(m,t,.035,ivory)}}
  if(n===102){for(let j=0;j<3;j++)m.ell(add(shoulder,[.025-j*.065,.065+j*.032,side*.04]),[.10,.09,.10],d,.25,7,3)}
  if(n===103)for(let j=0;j<3;j++){const q=add(head,[-.12,.03,side*(.1+j*.04)]);leaf(m,q,add(q,[-.04,-.31,side*.06]),.04,a,d)}
  if(rept||k==='wereboar')for(let j=0;j<4;j++){const q=add(chest,[-v.d*.8,.13-j*.09,side*v.w*.62]);m.tube(q,add(q,[-.10,.06,side*.045]),.055,.003,a,5)}
 }
 tail(m,k,p,hip,v);
 if(n===98){ // decorative rope coil and flint pouch, not issued items
  for(let j=0;j<3;j++)m.ell(add(waist,[-.08,.06-j*.048,-v.hip*.96]),[.12,.040,.08],rgb('c0a377'),0,8,3)
 }
 if(n===92||n===104||n===110){for(let j=0;j<7;j++){const t=(j-3)*.35,q=add(chest,[v.d*.94*cos(t),length*.41-Math.abs(j-3)*.027,v.w*.85*sin(t)]);token(m,q,.043,copper)}}
 if(n===89||n===101)propClub(m,hands.right,weaponAxis,1.05,n===89);
 appendEquipment(m,gear,{hands,handAxes,scale:Math.max(.68,Math.min(1.22,v.w/.23)),chest,hip,width:v.w,depth:v.d,length,guard:p.guard});
}
function wolfOrRept(k){return ['werewolf','kobold','lizardfolk'].includes(k)}
