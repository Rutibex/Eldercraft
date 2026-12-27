// FA05: planar outsiders; original geometric, texture-free silhouettes and
// analytic joint/tendril/wing motion. All 25 original equipment lists are empty;
// visual costume ornaments never issue, alter or reward gameplay items.
import {appendEquipment} from './gear-models.mjs';
import {folio} from './undead-props.mjs';
export const planarRows=[
 [141,'fiend','863e41','ca7765','3a303d'],[142,'imp','bb6134','f3b75f','88444d'],
 [143,'imp','8d9b9d','d1dfd8','67748c'],[144,'imp','79796c','b4aa91','545653'],
 [145,'elemental','557d9f','c2e6ef','78bfd8'],[146,'elemental','b54c2c','f4bf65','382c36'],
 [147,'elemental','324664','90c6e0','b3dded'],[148,'hound','30343d','515c70','b0a7bd'],
 [149,'seducer','785468','e3c2b9','4e3d60'],[150,'fiend','665765','aab2bc','3f444d'],
 [151,'scribe','5f526e','c0a8cf','353044'],[152,'fiend','a74436','f4aa62','582e37'],
 [153,'glass','7598ad','c3e1dc','617990'],[154,'choir','8c829c','e0d5d5','917fb0'],
 [155,'contract','987940','dfc783','795854'],[156,'fathom','355778','87c3c7','687396'],
 [157,'fiend','343d4c','7c8798','5b3f54'],[158,'physician','aaada9','e2ded1','758e94'],
 [159,'eclipse','2b2a38','55596d','af8eab'],[160,'watcher','665482','c0bede','deb374'],
 [161,'beast','84675b','cc9d8d','795267'],[162,'elemental','8caebf','dfeced','5f7f9d'],
 [163,'fiend','a7463c','eeb269','603647'],[164,'magistrate','323746','bfc4d4','757e9c'],
 [165,'pilgrim','b1c1c1','e1e7e0','8295a0']
];
export const planarHeight={fiend:1.98,imp:1.34,elemental:1.92,hound:.92,seducer:1.75,scribe:1.70,glass:1.81,choir:1.48,contract:1.81,fathom:1.34,eclipse:.75,watcher:1.36,beast:1.72,physician:1.76,magistrate:1.94,pilgrim:1.79};
const PI=Math.PI,sin=Math.sin,cos=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),dark=rgb('242639'),gold=rgb('c6a35b'),ivory=rgb('ead9bb'),glow=rgb('f0d49d'),silver=rgb('c2c9cc');
function anchor(m,group,name,p,d=[1,0,0]){m[group]??={};m[group][name]={point:[...p],direction:unit(d)}}
const socket=(m,k,q,d)=>anchor(m,'sockets',k,q,d),bone=(m,k,q,d)=>anchor(m,'bones',k,q,d);
function crystal(m,p,r,col,height=1.8){
 const t=add(p,[.02,r*height,0]),b=add(p,[0,-r*.70,0]),v=Array.from({length:5},(_,i)=>add(p,[cos(i*2*PI/5)*r,0,sin(i*2*PI/5)*r]));for(let i=0;i<5;i++){m.tri(t,v[i],v[(i+1)%5],col);m.tri(b,v[(i+1)%5],v[i],col)}
}
function flame(m,p,r,col,light,lean=.10){
 const b=add(p,[-lean*.5,0,0]),q=add(p,[-lean*.4,r*.45,0]),t=add(p,[lean,r*2.5,0]);
 m.chain([b,q,t],[r*.67,r*.74,.005],col,5);m.chain([add(b,[.04,0,.025]),add(q,[.035,.05,.01]),add(t,[.0,-r*.33,0])],[r*.36,r*.35,.003],light,5)
}
function rim(m,c,rx,rz,width,col,phase=0,plane='horizontal'){
 const pts=[];for(let j=0;j<=18;j++){const a=2*PI*j/18+phase;pts.push(add(c,plane==='vertical'?[0,rx*cos(a),rz*sin(a)]:[rx*cos(a),0,rz*sin(a)]))}m.chain(pts,pts.map(()=>width),col,5)
}
function panel(m,a,b,w0,w1,col,phase=0){
 m.wing([add(a,[0,0,-w0]),add(a,[0,0,w0]),add(b,[sin(phase)*.045,0,w1]),add(b,[sin(phase)*.045,-.02,-w1])],[col,col,col,col])
}
function wings(m,at,span,p,fold=false){
 const {base:c,light:d,accent:a}=p;
 for(const s of [-1,1]){
  const f=fold?.10:sin(p.phase)*.42,root=add(at,[0,.03,s*.09]),joint=add(at,[-.05,.25+f*.5,s*span*.48]),tip=add(at,[fold?-.43:-.16,fold?-.28:.12+f,s*span]);
  const low=add(at,[-.50,-.29+f*.3,s*span*.47]),edge=[root,joint,tip,add(low,[-.16,.09,s*.13]),add(low,[.09,-.06,s*.10]),add(low,[-.09,-.12,-s*.13]),add(root,[-.36,-.30,s*.08])];
  m.wing(edge,[d,c,a,d,c,a]);m.chain([root,joint,tip],[.055,.035,.004],a,6);for(let j=3;j<6;j++)m.tube(joint,edge[j],.014,.003,a,4)
 }
}
function eyes(m,h,L,H,W,color=glow){
 for(const s of [-1,1]){const q=add(h,[L*.73,H*.17,s*W*.66]);m.ell(q,[.035,.037,.027],dark,0,7,3);m.ell(add(q,[.023,.003,s*.014]),[.015,.022,.009],color,0,6,2)}
}
function mask(m,h,p,type='mask'){
 const {base:c,light:d,accent:a}=p;const base=add(h,[.10,-.015,0]);m.ell(h,[.155,.18,.145],c,0,8,4);m.ell(base,[.066,.165,.135],d,0,8,4);
 for(const s of [-1,1]){const q=add(base,[.050,.035,s*.063]);m.ell(q,[.019,.029,.028],dark,0,6,3);if(type==='physician')m.tube(q,add(q,[.033,-.05,s*.013]),.026,.012,a,5)}
 if(type==='physician')m.tube(add(base,[.025,-.025,0]),add(base,[.22,-.095,0]),.072,.006,d,6);
 else if(type==='seducer')m.ell(add(base,[.066,-.082,0]),[.012,.023,.045],a,0,7,2);
 else m.ell(add(base,[.066,-.072,0]),[.012,.027,.050],dark,0,6,3);
 socket(m,'head',add(h,[0,.16,0]));socket(m,'mouth',add(base,[.08,-.07,0]));
}
function scroll(m,p,col=ivory){
 m.tube(add(p,[0,0,-.14]),add(p,[0,0,.14]),.037,.037,col,7);m.tube(add(p,[0,0,-.17]),add(p,[0,0,.17]),.022,.022,gold,6);
 panel(m,add(p,[.025,0,0]),add(p,[.03,-.20,0]),.13,.12,col)
}
function scales(m,p,col=silver){
 const top=add(p,[0,.15,0]);m.tube(p,top,.022,.023,col,6);m.tube(add(top,[0,0,-.18]),add(top,[0,0,.18]),.018,.018,col,6);
 for(const s of [-1,1]){const q=add(top,[0,0,s*.17]),pan=add(q,[.015,-.18,0]);for(const t of [-1,1])m.tube(q,add(pan,[t*.075,0,0]),.008,.006,col,4);m.tube(add(pan,[0,-.021,0]),pan,.028,.092,col,8)}
}
function vial(m,p,col){
 m.ell(p,[.055,.085,.055],col,0,8,4);m.tube(add(p,[0,.065,0]),add(p,[0,.12,0]),.027,.027,silver,6);m.tube(add(p,[0,.11,0]),add(p,[0,.15,0]),.032,.032,gold,6)
}
function fiendHead(m,h,r,p,w=.18){
 const {base:c,light:d,accent:a}=p,n=r.n;
 m.ell(h,[.205,.19,w],c,0,9,5);
 m.ell(add(h,[.12,-.085,0]),[.13,.10,w*.80],d,.07,8,3);
 eyes(m,h,.205,.19,w,n===145||n===162?rgb('d4effc'):n===147?rgb('affeef'):glow);
 const jaw=add(h,[.19,-.085-p.attack*.035,0]);m.ell(jaw,[.035,.030+p.attack*.018,w*.58],dark,0,6,3);
 if(n===152){m.ell(add(jaw,[.028,0,0]),[.015,.068,w*.69],rgb('ffb64e'),0,7,3);for(const s of [-1,1])flame(m,add(jaw,[.045,-.035,s*.07]),.047,c,d,.10)}
 for(const s of [-1,1]){
  const rt=add(h,[-.085,.13,s*w*.72]),mid=add(rt,[-.075,.18,s*.075]),tip=add(mid,[n===163?-.08:.035,n===163?.30:.18,s*.055]);
  if(n===145||n===162){m.chain([rt,mid,tip],[.063,.052,.002],a,5);crystal(m,mid,.085,d,1.8);crystal(m,add(h,[-.02,.12,s*w]),.075,a,1.6)}
  else m.chain([rt,mid,tip],[.073,.046,.003],n===146?dark:a,6);
  const ear=add(h,[-.04,.015,s*w*.88]);m.tube(ear,add(ear,[-.12,.065,s*.11]),.064,.005,c,5);
  m.tube(add(jaw,[-.015,-.02,s*w*.42]),add(jaw,[.018,.075,s*w*.46]),.028,.003,ivory,5);
 }
 if(n===163){for(let j=0;j<6;j++){const t=j*PI/3,q=add(h,[.10*cos(t),.145,.12*sin(t)]);flame(m,q,.079,d,a,.07)}}
 socket(m,'head',add(h,[0,.19,0]));socket(m,'mouth',add(jaw,[.03,0,0]));
}
function humanoid(m,r,p){
 const {base:c,light:d,accent:a}=p,n=r.n,k=r.kind,imp=k==='imp',ele=k==='elemental',fi=k==='fiend',beast=k==='beast',glass=k==='glass',masklike=['seducer','scribe','contract','physician','magistrate','pilgrim'].includes(k);
 const floated=['scribe','pilgrim'].includes(k),robe=['scribe','contract','physician','magistrate','pilgrim','seducer'].includes(k);
 let w=imp?(n===144?.19:n===143?.126:.15):ele?n===145?.32:.25:beast?.34:fi?n===163?.36:.28:glass?.15:.20,depth=beast?.23:fi?.17:ele?.16:.13;
 const hy=imp?.49:.71,chY=imp?.81:1.14,hY=imp?1.09:1.50,bob=p.bob+(floated?sin(p.phase)*.043:0),hip=[-.025,hy+bob,0],chest=[.035,chY+bob,0],head=[.075+p.attack*.07,hY+bob-p.attack*.065,0],length=chY-hy;
 const fit={width:w,depth,length,hip,chest,scale:Math.max(.65,Math.min(1.30,w/.23)),hands:{},handAxes:{},guard:p.guard};
 const costume=[];if(n===150||n===157){costume.push({templateId:'MX-I118',slot:'weapon',materialId:n===150?'MX-M00':'MX-M07',condition:1});costume.push({templateId:'MX-D-ironcuirass',slot:'chest',materialId:n===150?'MX-M00':'MX-M07',condition:1})}
 if(n===162)costume.push({templateId:'MX-D-ironcuirass',slot:'chest',materialId:'MX-M05',condition:1});
 const renderGear=[...costume.filter(g=>!(p.gear??[]).some(q=>q.slot===g.slot)),...(p.gear??[])],held=renderGear.some(g=>g.slot==='weapon'),axis=unit([.26+p.attack*.88,.94-p.attack*.76,.24]);
 m.ell(hip,[depth*.88,.13,w*.84],robe?a:c,0,8,4);m.tube(hip,chest,w*.62,w*.68,robe?a:c,8);m.ell(chest,[depth,length*.64,w],robe?a:c,.08,9,5);
 m.tube(chest,head,w*.38,imp?.070:.095,c,6);
 if(masklike)mask(m,head,p,k);else fiendHead(m,head,r,p,imp?.14:beast?.21:.18);
 if(glass){for(const s of [-1,1])crystal(m,add(chest,[depth*.65,.04,s*w*.77]),.09,d,1.8);crystal(m,add(head,[-.06,.13,0]),.10,d,2.5)}
 if(robe){
  const belt=add(hip,[.02,.065,0]);m.ell(belt,[depth*1.13,.055,w*.89],d,0,8,3);
  for(let j=-2;j<=2;j++){const q=add(chest,[-.09,.10,j*w*.33]),e=add(hip,[-.18+sin(p.phase+j)*.05,-.47+(j%2)*.08,j*w*.48]);panel(m,q,e,.075,.046,a,p.phase+j)}
  for(const s of [-1,1]){const q=add(chest,[depth*.83,.17,s*w*.71]),e=add(hip,[depth*.93,-.31,s*w*.67]);panel(m,q,e,.06,.035,d,p.phase)}
  if(n===164)crystal(m,add(head,[0,.22,0]),.06,silver,2.2);
 }
 if(beast){m.ell(add(chest,[.04,.07,.23]),[.20,.26,.26],d,0,8,4);for(let j=0;j<4;j++)m.tube(add(chest,[depth*.91,.15-j*.09,.08]),add(chest,[depth*.96,.12-j*.09,-.07]),.018,.012,gold,5)}
 if(n===141||n===152||n===163||n===146||n===147)for(let j=0;j<5;j++){
  const q=add(chest,[depth*.90,.20-j*.083,(j%2?.09:-.09)]);m.tube(q,add(q,[.038,-.047,(j%2?-.055:.055)]),.016,.004,n===147?d:glow,4)
 }
 if(n===145||n===162)for(const s of [-1,1])for(let j=0;j<4;j++)crystal(m,add(chest,[-.04+j*.02,.11+j*.07,s*(w*.73+.02*j)]),.075,j%2?d:a,1.8+j*.2);
 if(n===146||n===163)for(const s of [-1,1])for(let j=0;j<3;j++)flame(m,add(chest,[-.05+j*.02,.10+j*.08,s*(w*.73+.03*j)]),.075,c,d,.06);
 if(n===147){for(let j=0;j<3;j++){const q=add(chest,[-.08,.20-j*.08,0]);const pts=[[q[0],q[1],-.28],[q[0]+.08,q[1]+.04,-.11],[q[0]-.06,q[1]-.04,.05],[q[0]+.08,q[1]+.06,.26]];m.chain(pts,[.010,.012,.012,.005],a,4)}}
 bone(m,'Hips',hip,[0,1,0]);bone(m,'Spine',lerp(hip,chest,.55),sub(chest,hip));bone(m,'Chest',chest,[0,1,0]);bone(m,'Neck',lerp(chest,head,.67),sub(head,chest));bone(m,'Head',head,[1,0,0]);socket(m,'back',add(chest,[-depth*.94,0,0]),[-1,0,0]);
 for(const s of [1,-1]){
  const L=s===1?'Right':'Left',key=L.toLowerCase(),cy=p.phase+(s===1?0:PI),sw=sin(cy)*p.move*.16,sh=add(chest,[0,.12,s*w*.93]),E=add(sh,[sw+.075+p.attack*.17,-(imp?.16:.24),s*(beast&&s===1?.22:.10)]),H=add(E,[sw*.5+(held?.18:.075)+p.attack*.22,-(held?.12:imp?.13:.24),s*.04]);
  const thick=(beast&&s===1?.15:w*.38);
  m.chain([sh,E,H],[thick,thick*.75,thick*.45],c,7);m.ell(H,[thick*.76,.058,thick*.61],d,0,7,3);
  if(!robe)for(let j=-1;j<=1;j++)m.tube(add(H,[.035,-.02,j*.031]),add(H,[.105,-.04,j*.034]),.02,.002,a,4);
  if(glass||n===145||n===162)crystal(m,lerp(E,H,.38),thick*.62,d,1.9);
  const hd=held&&s===1?axis:unit(sub(H,E));fit.hands[key]=H;fit.handAxes[key]=hd;
  socket(m,'hand'+L,H,hd);socket(m,'hip'+L,add(hip,[0,0,s*w*.75]),[1,0,0]);bone(m,L+'Shoulder',sh,sub(E,sh));bone(m,L+'Arm',sh,sub(E,sh));bone(m,L+'ForeArm',E,sub(H,E));bone(m,L+'Hand',H,hd);
  if(!floated){
   const hj=add(hip,[0,-.055,s*w*.60]),K=[sw*.35+.065,hy*.48,s*w*.62],F=[sw+.055,.055+Math.max(0,cos(cy))*p.move*.09,s*w*.64];
   m.chain([hj,K,F],[w*.42,w*.31,w*.21],robe?a:c,7);m.ell(F,[.105,.062,w*.38],robe?a:d,0,7,3);if(!robe)for(let j=-1;j<=1;j++)m.tube(add(F,[.065,-.005,j*.038]),add(F,[.14,-.024,j*.040]),.019,.002,a,4);
   bone(m,L+'UpLeg',hj,sub(K,hj));bone(m,L+'Leg',K,sub(F,K));bone(m,L+'Foot',F,[1,0,0]);
  }
  if(n===161&&s===1){for(let j=0;j<3;j++)m.tube(add(sh,[-.065,.10+j*.045,s*.055]),add(sh,[-.16,.26+j*.05,s*.12]),.05,.003,a,5)}
  if(n===149)for(let j=0;j<4;j++)m.ell(add(sh,[.04-j*.03,.05+j*.021,s*.034]),[.063,.068,.05],d,0,6,3)
 }
 if(imp||k==='seducer'){wings(m,add(chest,[-.09,.06,0]),imp?(n===143?.70:n===144?.46:.55):.46,p,k==='seducer')}if(n===144){for(const s of [-1,1])for(let j=0;j<3;j++)crystal(m,add(chest,[-.10,j*.08-.06,s*w*.82]),.063,a,1.1)}
 if(imp||fi||beast){const pts=[];for(let i=0;i<6;i++){const t=i/5;pts.push(add(hip,[-depth*.9-t*(imp?.42:.56),-.10-.25*t+.17*sin(t*PI),sin(p.phase+t*3)*.15*t]))}m.chain(pts,pts.map((_,i)=>.075*(1-i/5)+.006),c,6);const q=pts.at(-1);m.tube(q,add(q,[-.10,.075,0]),.055,.003,a,5)}
 if(n===151){folio(m,add(fit.hands.right,[.13,.11,0]),a,p.phase*.2);m.tube(fit.hands.left,add(fit.hands.left,[.14,.19,0]),.009,.003,d,4)}
 if(n===155)scroll(m,fit.hands.right,d);
 if(n===158){vial(m,add(fit.hands.right,[.035,.08,0]),rgb('80caba'));vial(m,add(fit.hands.left,[.028,.08,0]),rgb('c0a6d0'))}
 if(n===164)scales(m,fit.hands.right,d);
 if(n===165){const h=add(head,[-.06,.04,0]);m.ell(h,[.20,.24,.19],a,-.1,8,4);for(let j=-2;j<=2;j++)panel(m,add(hip,[.05,.05,j*.055]),add(hip,[-.10,-.47+(j%2)*.11,j*.075]),.07,.012,d,p.phase+j)}
 appendEquipment(m,renderGear,fit)
}
function tendril(m,root,len,angle,p,idx,col,r=.11,water=false){
 const pts=[];for(let j=0;j<=8;j++){const t=j/8,wave=sin(p.phase+idx*.72+t*5.0),rad=len*t*(1+p.attack*.23);pts.push(add(root,[cos(angle)*rad+sin(angle)*wave*.13*t,-(water?.52:.16)*t+sin(t*PI*1.6+p.phase+idx)*.10*t,sin(angle)*rad+cos(angle)*wave*.13*t]))}
 m.chain(pts,pts.map((_,i)=>r*(1-i/8)*.95+.007),col,6);
 if(water)for(let j=2;j<7;j++){const q=add(pts[j],[0,-.035,0]);m.ell(q,[.04*(1-j/10),.019,.04*(1-j/10)],p.light,0,6,2)}
}
function fathom(m,r,p){
 const {base:c,light:d,accent:a}=p,h=[.04,.83+p.bob,0];
 m.ell(h,[.36,.36,.31],c,.10,10,5);m.ell(add(h,[.29,-.04,0]),[.10,.22,.24],d,.06,8,4);
 for(const s of [-1,1]){const q=add(h,[.30,.08,s*.20]);m.ell(q,[.045,.058,.065],dark,0,7,3);m.ell(add(q,[.028,.008,s*.013]),[.020,.036,.028],a,0,6,2)}
 for(let j=0;j<8;j++){const t=j*2*PI/8,root=add(h,[cos(t)*.20,-.24,sin(t)*.19]);tendril(m,root,.62+(j%3)*.07,t,p,j,j%2?c:a,.13,true)}
 for(let j=0;j<5;j++)crystal(m,add(h,[-.13+j*.04,.27+sin(j)*.07,0]),.055,d,1.6);
 for(const s of [-1,1])m.wing([add(h,[-.18,.04,s*.21]),add(h,[-.40,.10,s*.51]),add(h,[-.50,-.14,s*.34]),add(h,[-.19,-.20,s*.19])],[a,d,c,a]);
 socket(m,'head',add(h,[0,.29,0]));socket(m,'mouth',add(h,[.39,-.13,0]));socket(m,'back',add(h,[-.29,0,0]));
}
function eclipse(m,r,p){
 const {base:c,light:d,accent:a}=p,B=[0,.32+p.bob,0];m.ell(B,[.43,.24,.42],c,0,9,5);m.ell(add(B,[.19,.06,0]),[.21,.17,.24],dark,0,8,4);
 for(let j=0;j<9;j++){const t=j*2*PI/9;const q=add(B,[cos(t)*.24,-.07,sin(t)*.24]);tendril(m,q,.49+(j%4)*.08,t,p,j,j%2?c:d,.105,false)}
 rim(m,add(B,[.03,.18,0]),.35,.35,.034,a,p.phase);for(let j=0;j<5;j++){const t=j*2*PI/5;crystal(m,add(B,[cos(t)*.28,.18,sin(t)*.28]),.047,d,1.5)}
 socket(m,'mouth',add(B,[.41,-.01,0]));socket(m,'back',add(B,[0,.28,0]))
}
function choir(m,r,p){
 const {base:c,light:d,accent:a}=p,B=[-.12,.77+p.bob,0];
 rim(m,B,.49,.49,.035,a,p.phase);rim(m,add(B,[0,-.35,0]),.32,.32,.020,c,-p.phase);
 for(let j=0;j<5;j++){
  const t=j*2*PI/5+p.phase*.42,q=add(B,[cos(t)*.45+p.attack*.21,.20*sin(p.phase+j*2.4)+(j%2)*.09,sin(t)*.46]);
  m.ell(q,[.16,.21,.15],c,0,9,4);const f=add(q,[.115,.01,0]);m.ell(f,[.069,.17,.12],d,0,8,4);
  for(const s of [-1,1]){const v=add(f,[.055,.058,s*.048]);m.ell(v,[.014,.031,.023],dark,0,6,3)}
  m.ell(add(f,[.063,-.052,0]),[.014,.039+p.attack*.036,.048],dark,0,6,3);panel(m,add(q,[.01,-.155,0]),add(q,[-.08,-.39,.025*sin(p.phase+j)]),.10,.015,a,p.phase);
  m.tube(q,add(q,[-.17,.26,0]),.026,.002,a,5)
 }
 crystal(m,add(B,[0,.58,0]),.11,d,1.7);socket(m,'back',B);
}
function watcher(m,r,p){
 const {base:c,light:d,accent:a}=p,B=[0,.70+p.bob,0];m.ell(B,[.25,.34,.34],c,0,10,6);
 const face=add(B,[.225+p.attack*.11,0,0]);m.ell(face,[.068,.26,.26],d,0,10,5);m.ell(add(face,[.058,0,0]),[.025,.13,.13],a,0,9,4);m.ell(add(face,[.077,0,0]),[.021,.064,.064],dark,0,8,4);
 // A three-dimensional helix orbiting the eye, no textured image of an eye.
 const pts=[];for(let j=0;j<=24;j++){const t=j/24*PI*4,rad=.11+j/24*(.47+p.attack*.10);pts.push(add(B,[.07+.09*sin(t+p.phase),cos(t+p.phase)*rad,sin(t+p.phase)*rad]))}m.chain(pts,pts.map((_,i)=>.026-i*.0005),a,5);
 rim(m,B,.58,.58,.023,c,p.phase,'vertical');rim(m,add(B,[-.04,0,0]),.47,.47,.022,d,p.phase,'horizontal');
 for(let j=0;j<4;j++){const t=p.phase+j*PI/2;crystal(m,add(B,[0,.57*cos(t),.57*sin(t)]),.08,d,1.4)}
 socket(m,'head',B);socket(m,'back',add(B,[-.24,0,0]))
}
export function createPlanar(m,r,p,helpers){
 if(r.kind==='hound'){const c={...r,kind:'panther'};helpers.quadruped(m,c,p);for(const s of [-1,1]){const h=[.61,.65+p.bob,s*.18],q=add(h,[.08,-.02,0]);m.ell(q,[.055,.045,.032],dark,0,7,3);m.ell(add(q,[.02,0,s*.023]),[.012,.021,.009],p.accent,0,6,2);m.tube(add(h,[-.12,.12,0]),add(h,[-.23,.30,s*.06]),.050,.003,p.accent,5)}for(let j=0;j<5;j++)m.tube([-.42+j*.18,.75,0],[-.47+j*.18,.93,0],.052,.003,p.accent,5);socket(m,'head',[.60,.82,0]);socket(m,'mouth',[.87,.55,0]);socket(m,'back',[0,.78,0]);return}
 if(r.kind==='fathom')return fathom(m,r,p);
 if(r.kind==='eclipse')return eclipse(m,r,p);
 if(r.kind==='choir')return choir(m,r,p);
 if(r.kind==='watcher')return watcher(m,r,p);
 return humanoid(m,r,p)
}
