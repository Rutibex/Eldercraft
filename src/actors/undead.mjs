// FA04: undead visual anatomy. Skeletons are open ribs and individual long
// bones, corporeal undead have modeled clothes/bindings, spirits have open
// negative-space silhouettes (not expensive transparency). Lore ornaments
// are visual only because these 30 catalogue templates have no equipment rows.
import {appendEquipment} from './gear-models.mjs';
import {lantern,bell,censer,candle,banner,keyring,chainLoop,folio,arbalistProp} from './undead-props.mjs';
export const undeadRows=[
 [111,'wraith','354d48','9cbba0','b3e491'],[112,'apparition','507176','c0d9ce','7cb8bd'],
 [113,'ghoul','827d65','b9b197','5c594b'],[114,'lich','c0b397','e8d9bb','4b4369'],
 [115,'mummy','b3a284','e0d0ae','776d59'],[116,'skeleton','c9bfab','e9ddc2','797568'],
 [117,'skeleton','b0a18c','e3cfb0','7a6650'],[118,'skeleton','bab6a7','e7ddbf','82574d'],
 [119,'revenant','5b7571','afbeb1','42565b'],[120,'cadaver','37333c','a47154','ed8544'],
 [121,'husk','8c8a72','b4a88c','6a5444'],[122,'widow','68718d','d8d7e3','b3a2cd'],
 [123,'bellghost','5c758b','c1d8e0','b8b092'],[124,'mirror','737d94','dbe5e9','9da8c2'],
 [125,'knight','b1a99b','e6d9b9','596273'],[126,'sentinel','9b927d','ddd5b6','797d7d'],
 [127,'vampire','e6d9c7','f2e4d7','85665e'],[128,'vampire','d8c8c9','f1e2d7','803a4c'],
 [129,'vampire','d5c4cb','eadfe4','705584'],[130,'vampire','d5c8be','f4e4d3','484356'],
 [131,'lich','a99e8c','e3d2b3','777868'],[132,'revenant','7f98ae','d9eced','7999b6'],
 [133,'mummy','b8aa92','e1c6a3','98736a'],[134,'shade','252c37','737d94','ab9ebc'],
 [135,'wraith','526075','c0cde0','7f90b9'],[136,'ghoul','716d60','b3a990','6a5269'],
 [137,'revenant','858171','bfb39a','6a7276'],[138,'boneserpent','c7b69a','eee1be','817b65'],
 [139,'lich','b5a48b','e8d8af','9d7a43'],[140,'lich','d4c6ac','efe6d5','7b758b']
];
export const undeadHeight={wraith:1.74,apparition:1.62,ghoul:1.58,lich:1.91,mummy:1.72,skeleton:1.75,revenant:1.68,cadaver:1.64,husk:1.65,widow:1.81,bellghost:1.77,mirror:1.73,knight:1.83,sentinel:1.81,vampire:1.80,shade:1.55,boneserpent:.85};
const PI=Math.PI,sin=Math.sin,cos=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),dark=rgb('22272c'),leather=rgb('493c35'),gold=rgb('bba060'),ivory=rgb('e7d5af'),iron=rgb('777f85');
const spiritKinds=new Set(['wraith','apparition','widow','bellghost','mirror','shade']);
const skeletalKinds=new Set(['lich','skeleton','knight']);
const mummyKinds=new Set(['mummy','sentinel']);
function anchor(m,group,n,q,d=[1,0,0]){m[group]??={};m[group][n]={point:[...q],direction:unit(d)}}
const socket=(m,k,q,d)=>anchor(m,'sockets',k,q,d),bone=(m,k,q,d)=>anchor(m,'bones',k,q,d);
function ribbon(m,a,b,w0,w1,col,phase=0,rift=0){
 const mid=lerp(a,b,.55),z=sin(phase)*rift;
 m.wing([add(a,[0,0,-w0]),add(a,[0,0,w0]),add(mid,[.01,z,w0*.72]),add(b,[.025,z,w1]),add(b,[-.025,-z,-w1]),add(mid,[-.01,z,-w0*.72])],[col,col,col,col])
}
function crystal(m,p,r,col){
 const t=add(p,[0,r*1.65,0]),b=add(p,[0,-r*.72,0]),v=Array.from({length:5},(_,i)=>add(p,[cos(i*2*PI/5)*r,0,sin(i*2*PI/5)*r]));for(let i=0;i<5;i++){m.tri(t,v[i],v[(i+1)%5],col);m.tri(b,v[(i+1)%5],v[i],col)}
}
function skull(m,head,p,scale=1,jaw=0){
 const c=p.base,d=p.light,W=.143*scale,H=.17*scale,L=.16*scale;
 m.ell(head,[L,H,W],d,0,9,5);
 // Rimmed eye cavities, nasal notch, separate mandible and two rows of teeth.
 for(const s of [-1,1]){
  const orbit=add(head,[L*.82,H*.19,s*W*.50]);m.ell(orbit,[.043*scale,.055*scale,.053*scale],dark,0,7,3);
  m.tube(add(orbit,[-.016,.043*scale,0]),add(orbit,[.035,.025*scale,s*.019]),.024*scale,.018*scale,c,5);
  m.tube(add(head,[.06*scale,-.03*scale,s*.095*scale]),add(head,[.13*scale,-.095*scale,s*.062*scale]),.040*scale,.033*scale,c,6)
 }
 const nose=add(head,[L*.96,-H*.22,0]);m.ell(nose,[.026*scale,.044*scale,.027*scale],dark,0,5,3);
 const lower=add(head,[.065*scale,-H*.92-jaw*.045*scale,0]),upper=add(head,[.092*scale,-H*.58,0]);
 for(const s of [-1,1])m.chain([add(head,[-.04*scale,-.09*scale,s*.108*scale]),add(lower,[.06*scale,0,s*.087*scale]),add(lower,[.115*scale,.012,s*.048*scale])],[.036*scale,.032*scale,.025*scale],d,6);
 m.ell(add(lower,[.10*scale,0,0]),[.054*scale,.033*scale,.077*scale],d,0,7,3);
 for(let j=-2;j<=2;j++){const q=add(upper,[.085*scale,0,j*.026*scale]);m.tube(q,add(q,[.005,-.040*scale,0]),.014*scale,.011*scale,d,4);const q2=add(lower,[.13*scale,.008,j*.026*scale]);m.tube(q2,add(q2,[0,.030*scale,0]),.012*scale,.011*scale,d,4)}
 socket(m,'head',add(head,[0,H*.92,0]));socket(m,'mouth',add(lower,[.15*scale,.018,0]));
}
function fleshHead(m,h,p,r){
 const {base:c,light:d,accent:a}=p,k=r.kind,vamp=k==='vampire',wrapped=mummyKinds.has(k),w=vamp?.138:.155;
 m.ell(h,[.157,.185,w],vamp?c:d,.09,9,5);
 m.ell(add(h,[.075,-.091,0]),[.12,.12,w*.84],c,.08,8,4);m.ell(add(h,[.145,-.016,0]),[.063,.063,.045],d,0,6,3);
 for(const s of [-1,1]){
  const q=add(h,[.115,.045,s*w*.71]);m.ell(q,[.043,.031,.026],dark,0,7,3);m.ell(add(q,[.018,0,s*.016]),[.016,.016,.010],vamp?rgb('9f3d45'):rgb('c4d9c6'),0,6,2);m.ell(add(h,[.08,.088,s*w*.71]),[.073,.028,.041],c,0,6,3)
 }
 const mouth=add(h,[.163,-.10-p.attack*.03,0]);m.ell(mouth,[.024,.023,.058],dark,0,6,3);
 if(vamp||k==='ghoul')for(const s of [-1,1])m.tube(add(mouth,[.013,.020,s*.041]),add(mouth,[.020,-.035,s*.046]),.018,.003,ivory,5);
 if(vamp){m.ell(add(h,[-.07,.08,0]),[.145,.146,.145],a,.23,8,4);m.ell(add(h,[-.10,-.04,0]),[.09,.17,.14],a,.23,7,3)}
 if(wrapped){for(let j=0;j<5;j++){const y=h[1]-.14+j*.07,m0=[h[0],y,0];m.tube(m0,add(m0,[.005,.040,0]),.143-j*.009,.139-j*.009,j%2?c:d,8)}// opening for eyes
  const q=add(h,[.142,.035,0]);m.ell(q,[.036,.034,.105],dark,0,7,3);for(const s of [-1,1])m.ell(add(q,[.028,0,s*.047]),[.010,.017,.018],a,0,6,2)
 }
 if(k==='cadaver')for(let i=0;i<3;i++)m.tube(add(h,[.13,-.045+i*.069,.10-i*.027]),add(h,[.15,-.005+i*.069,.127-i*.018]),.015,.005,a,4);
 socket(m,'head',add(h,[0,.17,0]));socket(m,'mouth',mouth);
}
function boneSegment(m,a,b,r,c,dual=false){
 const d=unit(sub(b,a)),mid=lerp(a,b,.5);m.ell(a,[r*1.18,r*1.18,r*1.18],c,0,6,2);m.ell(b,[r*1.05,r*1.05,r*1.05],c,0,6,2);
 if(dual){for(const s of [-1,1]){const u=add(a,[0,0,s*r*.37]),v=add(mid,[s*r*.11,0,s*r*.65]),w=add(b,[0,0,s*r*.34]);m.tube(u,v,r*.50,r*.32,c,4,false);m.tube(v,w,r*.32,r*.44,c,4,false)}}
 else {m.tube(a,mid,r*.72,r*.48,c,5,false);m.tube(mid,b,r*.48,r*.65,c,5,false)}
}
function ribs(m,hip,chest,w,d,p,gilded=false){
 const c=p.base,light=gilded?gold:p.light,back=add(hip,[-d*.40,.015,0]),top=add(chest,[-d*.42,.18,0]);
 // Spine, crotch arch and hollow rib cage. Open gaps are actual negative space.
 m.chain([back,lerp(back,top,.5),top],[.055,.045,.041],c,7);
 for(let j=0;j<9;j++){const q=lerp(back,top,j/8);m.ell(q,[.060,.036,.043],light,0,6,2)}
 for(const s of [-1,1]){
  const a=add(hip,[-.055,.048,s*.03]),b=add(hip,[.015,-.09,s*w*.62]),c0=add(hip,[.055,.01,s*w*.82]),d0=add(hip,[-.053,.12,s*w*.73]);
  m.chain([a,d0,c0,b,add(hip,[.07,-.04,s*.02])],[.045,.064,.053,.04,.028],light,6);
  for(let j=0;j<6;j++){const t=j/5,base=lerp(back,top,.38+t*.51),rad=w*(.69+.30*sin(t*PI)),q=add(base,[d*.28,-.035,s*rad*.55]),r=add(base,[d*.77,-.045,s*rad]),e=add(base,[d*1.35,-.06,s*rad*.58]),front=add(base,[d*1.43,-.05,s*.012]);m.chain([base,q,r,e,front],[.022,.029,.029,.023,.012],light,4)}
 }
 const sternum1=add(chest,[d*.95,.16,0]),sternum2=add(chest,[d*.95,-.18,0]);m.tube(sternum1,sternum2,.034,.035,light,6);
}
function clothCrown(m,h,r,p){
 if([114,139,130].includes(r.n)){
  const col=r.n===139?gold:r.n===130?p.accent:p.light,base=add(h,[0,.158,0]);m.tube(base,add(base,[0,.06,0]),.156,.148,col,9);
  for(let j=0;j<7;j++){const t=j*2*PI/7,q=add(base,[.138*cos(t),.04,.138*sin(t)]);m.tube(q,add(q,[.017*cos(t),.15+(j%2)*.055,.017*sin(t)]),.047,.003,col,5)}
  if(r.n===139)crystal(m,add(base,[.125,.13,0]),.07,p.accent);
 }
}
function bandages(m,a,b,r,col,other,bands=5){
 // Small horizontal/angled wrappings are geometric rings, not a decal.
 for(let j=0;j<bands;j++){const q=lerp(a,b,j/bands),e=lerp(a,b,(j+.63)/bands);m.tube(q,e,r*(1.06-j/bands*.14),r*(1.055-j/bands*.14),j%2?col:other,7)}
}
function raggedCape(m,shoulder,hip,p,col){
 for(let j=-2;j<=2;j++){const a=add(shoulder,[-.11,.04,j*.095]),b=add(hip,[-.18+sin(p.phase+j*.9)*.09,-.37+(j%2)*.09,j*.12]);ribbon(m,a,b,.068,.025,col,p.phase+j*.7,.027)}
}
function spectral(m,r,p){
 const n=r.n,k=r.kind,c=p.base,d=p.light,a=p.accent,bob=sin(p.phase)*.055;
 const head=[.045+p.attack*.08,1.39+bob,0],chest=[0,1.05+bob,0],waist=[-.045,.66+bob,0],w=k==='widow'?.23:k==='mirror'?.26:.20;
 // Negative space below the ribcage and between detached skirt strips
 // is part of the silhouette: the model does not need transparent textures.
 if(k==='shade'){
  m.ell(head,[.21,.15,.18],c,0,8,4);const top=add(head,[.13,-.05,0]),lower=add(top,[.015,-.10-p.attack*.07,0]);m.ell(top,[.14,.065,.145],d,0,7,3);m.ell(lower,[.13,.05,.13],d,.15,7,3);
  for(const s of [-1,1])for(let i=0;i<4;i++)m.tube(add(top,[.053+i*.025,-.035,s*.10]),add(top,[.055+i*.025,-.095,s*.10]),.019,.001,a,4);
  socket(m,'mouth',lower);socket(m,'head',add(head,[0,.15,0]));
 }else{
  const outer=add(head,[-.045,.025,0]);m.ell(outer,[.19,.25,.19],c,-.10,8,4);const face=add(head,[.115,-.015,0]);m.ell(face,[.060,.165,.127],k==='widow'?d:k==='mirror'?d:dark,.05,8,3);
  for(const s of [-1,1]){const q=add(face,[.046,.052,s*.065]);m.ell(q,[.021,.027,.024],a,0,6,2)}
  if(k==='widow'){for(const s of [-1,1])ribbon(m,add(outer,[-.06,.14,s*.13]),add(chest,[-.05,-.28,s*.26]),.07,.028,d,p.phase,.012)}
  if(k==='apparition'){for(const s of [-1,1])for(let j=0;j<3;j++)ribbon(m,add(head,[-.075,.05-j*.04,s*.15]),add(chest,[-.18,-.06-j*.07,s*.16]),.038,.012,a,p.phase+j,.03)}
  socket(m,'head',add(outer,[0,.20,0]));socket(m,'mouth',add(face,[.08,-.07,0]))
 }
 m.tube(add(chest,[0,.035,0]),add(head,[-.035,-.17,0]),.105,.075,c,6);
 m.ell(chest,[.13,.22,w],c,0,8,4);m.ell(add(chest,[.11,-.025,0]),[.053,.16,w*.75],d,0,8,3);
 if(k==='mirror'){for(const s of [-1,1]){m.ell(add(chest,[.05,.13,s*.18]),[.12,.105,.10],d,0,7,3);m.tube(add(chest,[.145,.12,s*.08]),add(chest,[.12,-.20,s*.08]),.024,.014,a,5)}}
 const hands={};for(const s of [-1,1]){
  const label=s===1?'Right':'Left',shoulder=add(chest,[0,.13,s*w*.98]),elbow=add(shoulder,[.10+p.attack*.15,-.21,s*.15]),hand=add(elbow,[.14+p.attack*.16,-.13+.08*sin(p.phase+s),s*.04]);
  m.chain([shoulder,elbow,hand],[.101,.077,.032],c,6);m.ell(hand,[.058,.065,.046],d,0,6,3);
  for(let j=-1;j<=1;j++)m.tube(add(hand,[.023,-.026,j*.035]),add(hand,[.11,-.08,j*.035]),.017,.002,a,4);
  ribbon(m,add(elbow,[-.045,.035,0]),add(hand,[-.15,-.26,.04]),.074,.015,d,p.phase+s,.035);
  socket(m,'hand'+label,hand,unit(sub(hand,elbow)));hands[label.toLowerCase()]=hand;
 }
 socket(m,'back',add(chest,[-.12,0,0]),[-1,0,0]);
 for(let j=0;j<9;j++){
  const th=j*2*PI/9,wide=k==='widow'?.48:k==='shade'?.34:.29,a0=add(waist,[cos(th)*.12,0,sin(th)*w*.76]),b=add(waist,[cos(th)*wide+sin(p.phase+j)*.15,-.37-(j%3)*.10,sin(th)*wide+cos(p.phase+j)*.065]);
  ribbon(m,a0,b,.075,.005,j%3===0?d:c,p.phase+j,.04);if(j%3===0)ribbon(m,lerp(a0,b,.26),add(b,[-.13,-.11,.03]),.055,.008,a,p.phase,.03)
 }
 if(k==='widow'){for(const s of [-1,1])ribbon(m,add(head,[-.08,.12,s*.14]),add(waist,[-.27,-.19,s*.42]),.090,.014,d,p.phase+s,.045)}
 if(n===111)lantern(m,hands.right,a);
 if(n===123)bell(m,hands.right,a);
 if(n===135)for(let j=0;j<4;j++)ribbon(m,add(chest,[-.12,.02,j*.055-.08]),add(waist,[-.73-.08*j,-.22-j*.07,.19*sin(j+p.phase)]),.057,.004,j%2?d:a,p.phase+j,.05);
}
function boneserpent(m,r,p){
 const pts=[],N=16;
 for(let j=0;j<=N;j++){const t=j/N;pts.push([.72-1.76*t,.14+(1-t)**5*(.46+p.attack*.17),.19*sin(p.phase+t*PI*2.5)*sin(t*PI)])}
 m.chain(pts,pts.map((_,i)=>.048*(1-i/N)+.009),p.base,7);
 for(let i=1;i<N;i++){
  const q=pts[i],R=.12*(1-i/N)+.023;m.ell(q,[.061,R*.38,R*.39],p.light,0,7,3);
  for(const s of [-1,1]){const a=add(q,[0,-.025,s*R*.35]),b=add(q,[.02,-R*.51,s*R]),c=add(q,[.04,-R*.94,s*R*.56]);m.chain([a,b,c],[.023,.021,.003],p.light,5)}
 }
 const h=add(pts[0],[.04,.02,0]);skull(m,h,p,1.15,p.attack);const s0=add(h,[-.10,.13,0]);m.tube(s0,add(s0,[-.17,.24,0]),.062,.003,p.light,5);socket(m,'back',pts[3],[-1,0,0])
}
function biped(m,r,p){
 const n=r.n,k=r.kind,c=p.base,d=p.light,a=p.accent,sk=skeletalKinds.has(k),wrapped=mummyKinds.has(k),vamp=k==='vampire',thin=k==='ghoul'||k==='cadaver'||k==='husk';
 const w=k==='sentinel'?.28:k==='knight'||n===139?.235:thin?.145:sk?.183:.205,depth=thin?.12:k==='sentinel'?.18:.145,hy=.66,chY=1.095,hY=k==='sentinel'?1.48:1.47,bob=p.bob;
 const hip=[-.02,hy+bob,0],chest=[.035+(thin?.04:0),chY+bob,0],head=[.06+p.attack*.09+(thin?.05:0),hY+bob-p.attack*.06,0];
 const fit={width:w,depth,length:chY-hy,scale:Math.max(.72,w/.23),hip,chest,hands:{},handAxes:{},guard:p.guard};
 const garment=k==='cadaver'?rgb('383a3e'):a;const costume=[];const costumeItem=(templateId,slot,materialId=null)=>costume.push({templateId,slot,materialId,condition:1,source:'lore-prop'});
 if(n===116)costumeItem('MX-I118','weapon','MX-M00');
 if(n===125)costumeItem('MX-I109','offhand','MX-M01');
 if(n===118||n===125||n===132)costumeItem('MX-D-ironcuirass','chest',null);
 if(n===114||n===136||n===133||n===139)costumeItem('MX-I115','weapon',null);
 if(n===128)costumeItem('MX-I116','weapon','MX-M01');
 // No these props are implied to be held as actual items. Authoritative
 // equipment can use same render masters if catalogue someday supplies it.
 if(sk)ribs(m,hip,chest,w,depth,p,n===139);
 else{
  m.ell(hip,[depth*.87,.135,w*.79],garment,0,8,4);m.tube(hip,chest,w*.62,w*.78,wrapped?c:garment,8);m.ell(chest,[depth,(chY-hy)*.65,w],wrapped?c:thin?c:garment,.09,9,5);
  if(thin)m.ell(add(chest,[depth*.59,-.12,0]),[depth*.51,.14,w*.69],d,0,8,3);
  if(wrapped){
   for(let j=0;j<8;j++){const t=j/8,q=lerp(hip,add(chest,[0,.22,0]),t),rx=depth*(.85+.29*sin(t*PI)),rz=w*(.74+.30*sin(t*PI));const v0=[],v1=[];for(let i=0;i<9;i++){const th=i*2*PI/9;v0.push([q[0]+rx*cos(th),q[1],rz*sin(th)]);v1.push([q[0]+rx*cos(th),q[1]+.060+.012*sin(th),rz*sin(th)])}for(let i=0;i<9;i++)m.quad(v0[i],v0[(i+1)%9],v1[(i+1)%9],v1[i],j%2?c:d)}
  }
 }
 bone(m,'Hips',hip,[0,1,0]);bone(m,'Spine',lerp(hip,chest,.52),sub(chest,hip));bone(m,'Chest',chest,[0,1,0]);bone(m,'Neck',lerp(chest,head,.65),sub(head,chest));bone(m,'Head',head,[1,0,0]);
 m.tube(add(chest,[0,.13,0]),add(head,[0,-.12,0]),sk?.055:.075,sk?.06:.08,c,6);
 if(sk)skull(m,head,p,n===139?1.12:1,p.attack);else fleshHead(m,head,p,r);
 clothCrown(m,head,r,p);
 if(n===126){
  const f=add(head,[.137,.01,0]);m.ell(f,[.062,.179,.153],a,0,8,4);for(const s of [-1,1])m.ell(add(f,[.054,.045,s*.067]),[.015,.025,.025],dark,0,6,2);m.tube(add(f,[.048,.145,0]),add(f,[.057,-.13,0]),.025,.018,d,5)
 }
 if(n===133){const q=add(head,[.184,-.07,0]);m.tube(q,add(q,[.025,0,0]),.092,.086,a,8);ribbon(m,add(q,[.02,-.055,0]),[.20,.96,0],.065,.032,d,p.phase,.012)}
 if(n===125){const q=add(head,[0,.18,0]);m.ell(q,[.16,.075,.158],iron,0,8,3);for(let j=-1;j<=1;j++)candle(m,add(q,[0,.04,j*.085]),.8)}
 if(n===129)for(let j=-2;j<=2;j++)crystal(m,add(chest,[depth*.98,.18-Math.abs(j)*.028,j*.052]),.034,rgb('b8a2d1'));
 if(n===132)for(const s of [-1,1])for(let j=0;j<3;j++)crystal(m,add(chest,[-.04-j*.04,.21+j*.04,s*(w*.83+j*.021)]),.065,d);
 if(vamp||n===136||n===140||n===114||n===139||n===131){
  raggedCape(m,chest,hip,p,a);
  for(const s of [-1,1])ribbon(m,add(chest,[.04,.12,s*w*.65]),add(hip,[depth*.95,-.27,s*w*.78]),.085,.052,a,p.phase,.01);
  const belt=add(hip,[.01,.045,0]);m.ell(belt,[depth*1.12,.052,w*.83],leather,0,8,3);
  if(vamp){for(const s of [-1,1]){m.wing([add(head,[-.12,.09,s*.07]),add(chest,[-.09,.16,s*w*1.15]),add(chest,[-.16,.20,s*w*.85]),add(head,[-.15,-.12,s*.10])],[a,c,a,c])}for(const s of [-1,1])ribbon(m,add(chest,[.06,.14,s*w*.67]),add(head,[-.08,-.05,s*.13]),.074,.045,a,p.phase,0);crystal(m,add(chest,[depth+.025,.08,0]),n===129?.075:.037,n===129?rgb('b491c9'):gold)}
 }
 const renderGear=[...costume.filter(g=>!(p.gear??[]).some(q=>q.slot===g.slot)),...(p.gear??[])];
 const weaponAxis=unit([.25+p.attack*.86,.95-p.attack*.77,.16]),staff=renderGear.some(g=>g.templateId==='MX-I115'),holding=renderGear.some(g=>g.slot==='weapon'),otherProp=[117,118,131,137].includes(n);
 for(const s of [1,-1]){
  const L=s===1?'Right':'Left',key=L.toLowerCase(),cy=p.phase+(s===1?0:PI),swing=sin(cy)*p.move*(sk?.17:.12),sh=add(chest,[0,.14,s*w*.93]),E=add(sh,[swing+(holding||otherProp?.12:.04)+p.attack*.22,-.24,s*.10]);
  let H=add(E,[swing*.42+(holding||otherProp?.16:.075)+p.attack*.19,-(holding||otherProp?.11:.24),s*.025]);
  if(staff&&s===-1)H=add(fit.hands.right,mul(weaponAxis,-.23));if(n===125&&s===-1)H=add(chest,[depth+.23,.04,-w*.95]);
  if(n===117&&s===-1)H=add(fit.hands.right,[.22,.035,-.14]);
  const e=staff&&s===-1?lerp(sh,H,.52):E;
  if(sk){boneSegment(m,sh,e,.046,d);boneSegment(m,e,H,.039,d,true);m.ell(H,[.047,.044,.035],d,0,7,3);for(let j=-1;j<=1;j++)m.chain([add(H,[.022,0,j*.028]),add(H,[.064,-.025,j*.032]),add(H,[.041,-.061,j*.032])],[.012,.011,.006],d,4)}
  else{m.chain([sh,e,H],[w*.37,w*.27,w*.19],c,7);m.ell(H,[.057,.062,.047],d,0,7,3);if(wrapped)bandages(m,sh,e,w*.35,d,c,4);if(wrapped)bandages(m,e,H,w*.26,d,c,4);
   if(thin||k==='revenant')for(let j=-1;j<=1;j++)m.tube(add(H,[.03,-.025,j*.028]),add(H,[.095,-.052,j*.038]),.018,.003,a,4)
  }
  if(n===137){chainLoop(m,lerp(sh,e,.40),lerp(sh,e,.70),.070,iron);chainLoop(m,lerp(e,H,.60),H,.062,iron)}
  const axis=s===1&&holding||staff?weaponAxis:s===-1&&n===125?unit([1,.11,-.14]):unit(sub(H,e));fit.hands[key]=H;fit.handAxes[key]=axis;
  socket(m,'hand'+L,H,axis);socket(m,'hip'+L,add(hip,[0,0,s*w*.76]),[1,0,0]);bone(m,L+'Shoulder',sh,sub(e,sh));bone(m,L+'Arm',sh,sub(e,sh));bone(m,L+'ForeArm',e,sub(H,e));bone(m,L+'Hand',H,axis);
  const hj=add(hip,[0,-.06,s*w*.63]),K=[swing*.42+.025,hy*.48,s*w*.67],F=[swing+.045,.052+Math.max(0,cos(cy))*p.move*.095,s*w*.70];
  if(sk){boneSegment(m,hj,K,.053,d);boneSegment(m,K,F,.039,d,true);m.ell(F,[.092,.047,.055],d,0,7,3);for(let j=-1;j<=1;j++)m.tube(add(F,[.045,0,j*.03]),add(F,[.12,-.015,j*.03]),.016,.005,d,4)}
  else{m.chain([hj,K,F],[w*.45,w*.35,w*.21],wrapped?c:garment,7);m.ell(F,[.103,.055,w*.38],wrapped?d:leather,0,7,3);if(wrapped){bandages(m,hj,K,w*.43,c,d,5);bandages(m,K,F,w*.32,d,c,5)}}
  bone(m,L+'UpLeg',hj,sub(K,hj));bone(m,L+'Leg',K,sub(F,K));bone(m,L+'Foot',F,[1,0,0]);
  if(n===137)for(let j=0;j<4;j++)chainLoop(m,lerp(hj,K,j/4),lerp(hj,K,(j+.65)/4),.059,iron)
 }
 socket(m,'back',add(chest,[-depth*.94,0,0]),[-1,0,0]);
 if(n===119)for(let j=-2;j<=2;j++)ribbon(m,add(hip,[depth*.64,.04,j*.065]),add(hip,[depth*.53,-.30+(j%2)*.10,j*.078]),.052,.010,a,p.phase+j,.025);
 if(n===120)for(let j=0;j<6;j++){const q=add(chest,[depth*.91,.20-j*.071,(j%2?.07:-.07)]);m.tube(q,add(q,[.015,-.065,(j%2?-.05:.05)]),.012,.005,a,4)}
 if(n===121){for(let j=0;j<3;j++)ribbon(m,add(chest,[-.06,.14,j*.10-.10]),add(hip,[-.14,-.23,j*.13-.13]),.06,.012,a,p.phase+j,.018)}
 if(n===115)for(let j=0;j<8;j++){const t=j*2.4;crystal(m,add(chest,[depth*.8*cos(t),.08*sin(j*2),w*.8*sin(t)]),.03,d)}
 if(n===117)arbalistProp(m,fit.hands.right,fit.hands.left,a);
 if(n===118)banner(m,fit.hands.right,a,p.phase);
 if(n===131)censer(m,fit.hands.right,gold);
 if(n===137)keyring(m,fit.hands.right);
 if(n===140)for(let j=0;j<3;j++){const q=add(chest,[.33+.08*sin(p.phase+j*2),.22-j*.23,cos(j*2+p.phase)*.28]);folio(m,q,a,p.phase+j*.65)}
 appendEquipment(m,renderGear,fit);
}
export function createUndead(m,r,p){
 if(r.kind==='boneserpent')return boneserpent(m,r,p);
 if(spiritKinds.has(r.kind))return spectral(m,r,p);
 return biped(m,r,p)
}
