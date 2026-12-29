// FA01: texture-free articulated fauna. +X forward, Y up. Render-only,
// authored collision dimensions and persistent template/life ids unchanged.
// Original parametric meshes: no baked geometry, images or external renderer.
import {magicalRows,magicalHeight,magicalLong,createMagical} from './magical.mjs';
import {intelligentRows,intelligentHeight,createIntelligent} from './intelligent.mjs';
import {undeadRows,undeadHeight,createUndead} from './undead.mjs';
import {legendaryRows,legendaryHeight,createLegendary} from './legendary.mjs';
import {aquaticRows,aquaticHeight,createAquatic} from './aquatic.mjs';
import {constructRows,constructHeight,createConstruct} from './constructs.mjs';
import {planarRows,planarHeight,createPlanar} from './planar.mjs';
import {normalizeGear,gearSignature,corpseGear} from './gear-models.mjs';
const PI=Math.PI, sin=Math.sin,cos=Math.cos,cl=(a,l=0,h=1)=>Math.min(h,Math.max(l,a));
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>mul(v,1/(Math.hypot(...v)||1));
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const C=(h,s=1)=>rgb(h).map(v=>cl(v*s));
const iv=C('e5d4ab'), black=C('20262b'), eye=C('dcb454'), claw=C('4e4239');
const id=n=>'MX-B'+String(n).padStart(3,'0');
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
// Each entry overrides silhouette, palette and anatomical features. The first 30
// are mammals, birds and reptiles; 31-50 are invertebrates and the cave bat.
const rows=[
[1,'rat','777577','bcb2a4','b77d81'],
[2,'fox','b7582a','f3dfbc','372b29'],
[3,'hare','b49b75','e0cfab','6c5744'],
[4,'snake','697c3f','c8ac65','b36b43'],
[5,'dog','777c83','bcc0c8','41454b'],
[6,'boar','63564b','9b8772','342b25'],
[7,'bear','765139','b1875f','342b28'],
[8,'deer','9b7151','e1cbb1','eee5cf'],
[9,'lynx','c2a071','e5d0ad','4f4032'],
[10,'sabre','c29755','e8ce8d','7a5735'],
[11,'elk','715746','bc9d78','c9ad85'],
[12,'dog','a48663','e3c9aa','514034'],
[13,'snake','2f303b','5c5a64','c23e3e'],
[14,'badger','777777','dbd6ca','353235'],
[15,'croc','58694d','b9b48b','384d3f'],
[16,'seal','828991','bbc5c9','46515c'],
[17,'gull','e9e9df','a0a8b0','c8a65b'],
[18,'crow','3b424d','575f70','a8b5bc'],
[19,'ram','a39f96','d4c9b7','8e7354'],
[20,'elk','907357','c6a47b','5f4937'],
[21,'panther','333a49','586778','50647a'],
[22,'monitor','54865e','b0c387','394d39'],
[23,'jackal','b29b77','dbccb2','4f4540'],
[24,'eagle','79533c','cda768','bf9650'],
[25,'ox','605243','80715d','d3b48a'],
[26,'mothbird','826d95','f1d575','d8b9e6'],
[27,'otter','826045','d8bb92','4c372b'],
[28,'hyena','9c9891','d4c3a6','514b44'],
[29,'lion','c89b56','ecd6a7','a04b38'],
[30,'bear','b8b4a9','ece9dd','74716b'],
[31,'rat','716263','c3a899','c38c86'],
[32,'spider','805842','d0b17d','4d382f'],
[33,'scorpion','bc975c','e3c693','856145'],
[34,'scorpion','566d83','a3b6c7','3b4657'],
[35,'bat','675160','b78f9a','e2c979'],
[36,'centipede','b46b3d','e2ac6f','4d392f'],
[37,'leech','353442','826a71','b36d76'],
[38,'beetle','b67c29','e1b566','5b441e'],
[39,'wasp','33333a','e09943','daa257'],
[40,'termite','cbbb9c','e9d9ba','737987'],
[41,'swarm','9d3c3b','dc7862','3e292b'],
[42,'mantis','668e65','b1d5b0','d6dab5'],
[43,'ant','38363d','797480','a6a09b'],
[44,'spider','2a303c','c94b43','474453'],
[45,'mosquito','6e6158','d5bb8c','9e9db1'],
[46,'grub','d8cfc1','f1e2d2','8f665f'],
[47,'beetle','ac3d27','ef983e','663026'],
[48,'grub','b69a74','e3cfa9','755b46'],
[49,'spider','68495a','ded1b1','af8093'],
[50,'beetle','354d42','768e5a','b7bd77']
];
export const recipes=Object.freeze(Object.fromEntries([...rows,...magicalRows,...intelligentRows,...undeadRows,...planarRows,...constructRows,...aquaticRows,...legendaryRows].map(([n,kind,base,light,accent])=>[id(n),Object.freeze({n,kind,base,light,accent})])));
export const supports=k=>Object.hasOwn(recipes,k);
const forms={
// body center height, half-length, half-height, breadth, head x, head y, head length, height, width, leg thickness, tail type
rat:[.43,.45,.29,.24,.50,.47,.27,.18,.17,.055,'thin'],
fox:[.57,.49,.25,.18,.56,.72,.23,.22,.17,.065,'brush'],
hare:[.40,.37,.30,.23,.37,.72,.19,.18,.15,.07,'stub'],
boar:[.54,.54,.35,.26,.54,.52,.30,.25,.21,.10,'curl'],
bear:[.59,.56,.36,.32,.54,.73,.29,.25,.23,.14,'stub'],
deer:[.65,.44,.20,.18,.38,.97,.22,.16,.13,.043,'stub'],
elk:[.66,.52,.26,.24,.45,.98,.25,.18,.16,.06,'stub'],
lynx:[.53,.44,.23,.20,.48,.68,.24,.22,.20,.07,'stub'],
sabre:[.58,.57,.31,.25,.60,.69,.28,.24,.23,.105,'long'],
dog:[.55,.49,.25,.20,.54,.71,.23,.21,.18,.07,'long'],
badger:[.32,.49,.24,.25,.50,.37,.26,.16,.17,.09,'stub'],
croc:[.23,.65,.21,.28,.64,.25,.43,.13,.20,.10,'reptile'],
monitor:[.23,.51,.16,.20,.52,.32,.26,.13,.14,.055,'reptile'],
ram:[.56,.50,.31,.28,.47,.78,.24,.22,.19,.075,'stub'],
panther:[.51,.58,.26,.22,.61,.65,.23,.21,.20,.08,'long'],
jackal:[.59,.48,.22,.17,.54,.74,.23,.19,.15,.055,'brush'],
ox:[.53,.52,.35,.31,.53,.59,.27,.24,.24,.12,'long'],
otter:[.29,.52,.23,.18,.54,.40,.22,.18,.17,.065,'reptile'],
hyena:[.54,.51,.27,.24,.57,.78,.25,.22,.19,.09,'stub'],
lion:[.59,.54,.28,.24,.59,.75,.28,.25,.22,.105,'long']
};
class Mesh {
 constructor(detail=1){this.v=[];this.i=[];this.detail=detail}
 // Indexed position/color/UV layout (8 floats) matches the native opaque pass.
 // Flat faceted lighting is baked per triangle, no texture lookup required.
 tri(a,b,c,col){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,len=Math.sqrt(nx*nx+ny*ny+nz*nz);if(len<1e-7)return;
  const l=.64+.36*Math.abs((nx*.35+ny*.87+nz*.34)/len),i=this.v.length/8,r=cl(col[0]*l),g=cl(col[1]*l),b0=cl(col[2]*l);
  this.v.push(a[0],a[1],a[2],r,g,b0,-1,0,b[0],b[1],b[2],r,g,b0,-1,0,c[0],c[1],c[2],r,g,b0,-1,0);
  this.i.push(i,i+1,i+2)}
 quad(a,b,c,d,col){this.tri(a,b,c,col);this.tri(a,c,d,col)}
 ell(p,s,col,ang=0,seg=8,lat=4){if(!this.detail){seg=Math.min(seg,5);lat=Math.min(lat,3)}const rings=[],co=cos(ang),si=sin(ang);
  const point=(x,y,z)=>add(p,[x*co-y*si,x*si+y*co,z]);
  for(let j=0;j<=lat;j++){const a=PI*j/lat,r=sin(a),y=cos(a)*s[1],ring=[];for(let k=0;k<seg;k++){const b=2*PI*k/seg;ring.push(point(r*cos(b)*s[0],y,r*sin(b)*s[2]))}rings.push(ring)}
  for(let j=0;j<lat;j++)for(let k=0;k<seg;k++){const q=(k+1)%seg;this.quad(rings[j][k],rings[j][q],rings[j+1][q],rings[j+1][k],col)}
 }
 tube(a,b,r1,r2,col,n=6,cap=true){if(!this.detail)n=Math.min(n,4);const d=unit(sub(b,a));if(Math.hypot(...sub(b,a))<.00001)return;
  const u=unit(cross(d,Math.abs(d[1])>.95?[1,0,0]:[0,1,0])),v=cross(d,u),x=[],y=[];
  for(let i=0;i<n;i++){const q=add(mul(u,cos(i*2*PI/n)),mul(v,sin(i*2*PI/n)));x.push(add(a,mul(q,r1)));y.push(add(b,mul(q,r2)))}
  for(let i=0;i<n;i++){const j=(i+1)%n;this.quad(x[i],x[j],y[j],y[i],col);if(cap){this.tri(a,x[j],x[i],col);this.tri(b,y[i],y[j],col)}}
 }
 chain(pts,widths,col,n=6){for(let i=0;i+1<pts.length;i++)this.tube(pts[i],pts[i+1],widths[i],widths[i+1],col,n,i===0||i===pts.length-2)}
 // Wing is a thin, genuinely 3D colored membrane/feather panel.
 wing(points,colors){const center=mul(points.reduce(add,[0,0,0]),1/points.length);for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],col=colors[i%colors.length];this.tri(center,a,b,col);this.tri(add(center,[0,-.015,0]),add(b,[0,-.009,0]),add(a,[0,-.009,0]),col)}}
}
const spot=(m,x,y,z,r,col)=>m.ell([x,y,z],[r,.7*r,.4*r],col,0,6,2);
function quadruped(m,r,p){
 const f=forms[r.kind], [by,L,H,W,hx,hy,hL,hH,hW,leg,tail]=f, n=r.n, kind=r.kind;
 const c=p.base,d=p.light,a=p.accent, phase=p.phase,mv=p.move,attack=p.attack,br=p.bob;
 const B=by+br+(kind==='hyena'?.03:0), head=[hx+attack*.13,hy+br-attack*.13,0];
 const fur=['bear','ox','ram','lion','boar','elk','hyena'].includes(kind), rept=['croc','monitor'].includes(kind);
 // Torso and chest blend on purpose; narrower waist on nimble species.
 m.ell([-.07,B,0],[L,H,W],c,kind==='hyena'?.15:0);
 m.ell([L*.48,B+.02,0],[L*.57,H*1.01,W*.95],c);
 m.ell([-L*.14,B-H*.58,0],[L*.70,H*.43,W*.82],d,0,8,3);
 const neck=[L*.44,B+.07,0];m.tube(neck,head,W*.73,hW*.76,c,8);
 m.ell(head,[hL,hH,hW],c,0,8,4);
 const muzzle=add(head,[hL*.83,-hH*.23,0]), snoutScale=rept?1.08:['fox','dog','jackal','rat','boar','deer','elk','hyena'].includes(kind)?.77:.48;
 const snout=add(muzzle,[hL*snoutScale*.4,0,0]);
 m.ell(snout,[hL*snoutScale,hH*.57,hW*.73],rept?c:d,0,8,3);if(rept){m.ell(add(snout,[0,-hH*.38,0]),[hL*snoutScale,hH*.23,hW*.68],d,0,8,3);for(const side of [-1,1])for(let j=0;j<5;j++){const x=snout[0]-hL*.48+j*hL*.23;m.tube([x,snout[1]-hH*.18,side*hW*.67],[x+.012,snout[1]-hH*.52,side*hW*.63],.017,.002,iv,4)}}
 m.ell(add(snout,[hL*snoutScale*.9,.007,0]),[hL*.18,hH*.26,hW*.48],kind==='rat'?a:black,0,6,3);
 if(attack>.15){m.ell(add(snout,[.01,-hH*.43-attack*.05,0]),[hL*.57,hH*.20,hW*.64],d,attack*.28,6,3);}
 for(const side of [-1,1]){
  const ep=add(head,[hL*.38,hH*.19,side*hW*.87]);
  m.ell(ep,[.035,.035,.028],black,0,6,3);m.ell(add(ep,[.008,.005,side*.017]),[.016,.015,.009],rept?eye:C('a67b43'),0,6,2);
  if(!rept){
   const ear=add(head,[-hL*.29,hH*.67,side*hW*.73]), es=kind==='hare'?2.5:kind==='rat'?1.4:kind==='bear'||kind==='boar'||kind==='ox'?.62:1;
   if(['rat','bear','badger','lion','panther','sabre','otter','hyena'].includes(kind)){
    m.ell(add(ear,[-.01,hH*.36*es,side*.018]),[hL*.31,hH*.43*es,hW*.36],c,-.25,7,3);
    m.ell(add(ear,[hL*.21,hH*.35*es,side*.018]),[hL*.08,hH*.27*es,hW*.24],d,-.25,6,3)
   }else {
    const tip=add(ear,[-hL*.17,hH*es*(r.n===12&&side===1?.44:1),side*hW*.23]);
    m.tube(ear,tip,hW*.36,.012,c,5);m.tube(add(ear,[hW*.19,0,0]),add(tip,[.015,-.025,0]),hW*.17,.004,d,4)
   }
   if(kind==='lynx')m.tube(add(ear,[0,hH*.85,0]),add(ear,[-.03,hH*1.45,0]),.018,0,a,4);
  }
  for(const front of [-1,1]){
   const hipX=front===1?L*.55:-L*.64, hipY=B-H*.25+(kind==='hyena'&&front<0?-.08:0),z=side*W*.76;
   const cycle=phase+(front===side?0:PI),sw=sin(cycle)*mv, lift=Math.max(0,cos(cycle))*mv;
   let foot=[hipX+sw*.25+(kind==='hare'&&front<0?-.12:0),.075+lift*.12,z+side*(rept?.12:0)];
   if(kind==='hare'&&front<0)foot[0]+=.16*mv*cos(phase);
   const knee=[hipX+(front===1?.09:-.13)+sw*.08,Math.max(.12,hipY*.48)+lift*.06,z+(rept?side*.18:0)];
   const hip=[hipX,hipY,z];
   m.tube(hip,knee,leg*1.25,leg*.78,c,6);m.ell(knee,[leg*.77,leg*.85,leg*.77],c,0,6,3);
   m.tube(knee,foot,leg*.76,leg*.53,kind==='fox'||kind==='jackal'?a:c,6);
   const hoof=['elk','deer','boar','ram','ox'].includes(kind);
   m.ell(add(foot,[hoof?.025:.035,-.018,0]),[leg*(kind==='hare'&&front<0?2.0:1.18),.055,leg*.80],hoof?a:kind==='fox'||kind==='jackal'?a:c,0,6,3);
   if(['badger','bear','croc','monitor'].includes(kind))for(let i=-1;i<=1;i++)m.tube(add(foot,[leg*.65,-.02,i*leg*.47]),add(foot,[leg*1.56,-.04,i*leg*.47]),.014,.002,iv,4)
  }
  if(['deer','elk'].includes(kind)){
   const root=add(head,[-.07,hH*.70,side*hW*.53]), mid=add(root,[-.10,.27,side*.13]), tip=add(mid,[-.12,.25,side*.19]);
   m.chain([root,mid,tip],[.04,.028,.009],a);
   for(let i=0;i<3;i++){const q=add(mid,mul(sub(tip,mid),i*.31));m.chain([q,add(q,[.12,.09,side*.045]),add(q,[.18,.22,side*.065])],[.024,.016,.003],i===2?iv:a,5)}
  }
  if(kind==='ram'||kind==='ox'){
   const pts=[];for(let i=0;i<=7;i++){const t=i/7*PI*1.85,rad=.21-i*.011;if(kind==='ram')pts.push(add(head,[-.08+cos(t)*rad,hH*.59+sin(t)*rad,side*(hW*.83+.06+i*.017)]));else pts.push(add(head,[-.045-.08*i/7,hH*.72-.17*sin(i/7*PI)+.21*(i/7)**3,side*(hW*.42+.44*i/7)]))}m.chain(pts,pts.map((_,i)=>.067*(1-i/8)+.006),a);
  }
  if(kind==='boar'||kind==='sabre'){
   const q=add(snout,[hL*.3,-hH*.17,side*hW*.61]);m.chain([q,add(q,[.055,-.085,side*.015]),add(q,[kind==='boar'?.15:.018,kind==='boar'?.045:-.235,side*.026])],[.043,.029,.003],iv,5);
  }
  if(['lynx','sabre','panther','hyena','dog'].includes(kind))for(let i=0;i<5;i++){
   const xx=-L*.65+i*L*.31,yy=B+H*.26+sin(i*3.4)*H*.28;spot(m,xx,yy,side*W*.95,.045,kind==='panther'?a:C(r.accent,.85))
  }
  if(kind==='badger'||n===30){m.ell(add(head,[-.03,.035,side*hW*.83]),[hL*.83,hH*.28,.035],kind==='badger'?a:d,.1,8,3)}
  if(rept)for(let i=0;i<7;i++){const xx=-L*.83+i*.27;m.tube([xx,B+H*.75,side*W*.46],[xx-.065,B+H*1.33,side*W*.46],.079,.008,a,5)}
 }
 const tx=-L*.91,ty=B+.065,sw=sin(phase*.6)*(.07+.08*mv);
 if(tail==='brush'){const f=kind==='jackal'?.65:1;m.ell([tx-.27,ty-.08,sw],[.34,.135*f,.125*f],c,.22,8,4);m.ell([tx-.52,ty-.13,sw*1.5],[.15,.095*f,.092*f],kind==='jackal'?a:d,.14,7,3)}
 else if(tail==='thin')m.chain([[tx,ty,0],[tx-.34,ty-.07,sw],[tx-.62,ty-.16,sw*2],[tx-.81,.13,sw*2.8]],[.045,.03,.017,.006],a,6);
 else if(tail==='long'||tail==='reptile')m.chain([[tx,ty,0],[tx-.28,ty-(rept?.08:.18),sw],[tx-.60,ty-.26,sw*1.7],[tx-.77,ty-.11,sw*2.4]],[rept?W*.78:.085,.072,.033,.008],c,7);
 else if(tail==='curl'){const pp=[];for(let i=0;i<=7;i++)pp.push([tx-.09+cos(i*.68)*.083,ty+sin(i*.68)*.09,0]);m.chain(pp,pp.map((_,i)=>.027-i*.0027),a,5)}
 else m.ell([tx-.08,ty+.005,0],[.135,.11,.11],kind==='hare'?d:c,.35,7,3);
 if(fur){
  if(kind==='lion'||kind==='hyena'||n===20||kind==='ox'){
   m.ell([L*.44,B+.10,0],[L*.48,H*1.33,W*1.23],a,0,9,5);
   for(const s of [-1,1])for(let i=0;i<4;i++)m.tube([L*.45-i*.09,B+.05,s*W*.89],[L*.39-i*.09,B-.24,s*W*.78],.11,.012,a,5)
  }else if(kind==='boar')for(let i=0;i<6;i++)m.tube([-L*.65+i*.15,B+H*.80,0],[-L*.7+i*.15,B+H*1.35,0],.075,.004,a,5);
 }
 if(n===31){for(const s of [-1,1])for(let i=0;i<3;i++)m.tube(add(snout,[.04,-.01+i*.025,s*.10]),add(snout,[.01,-.035+i*.04,s*.28]),.008,.002,iv,4)}
}
function serpent(m,r,p){
 const n=r.kind==='snake'?13:r.kind==='centipede'?15:r.kind==='grub'?10:12,pts=[],len=r.n===13?1.36:1.57,w=r.kind==='grub'?.18:r.kind==='leech'?.14:r.kind==='centipede'?.12:.115;
 for(let i=0;i<=n;i++){const u=i/n, x=len*(.55-u),y=.11+(1-u)**6*(.28+p.attack*.21)+(r.kind==='grub'?sin(u*PI)*.08:0),z=sin(u*PI*2.3+p.phase)*(.14+.08*p.move)*sin(PI*u);pts.push([x,y,z])}
 const rad=pts.map((_,i)=>Math.max(.014,w*(.78+.22*sin(PI*i/n))*(r.kind==='grub'?1:1-i/n*.70)));
 m.chain(pts,rad,p.base,8);
 for(let i=1;i<n;i++){
  const q=pts[i];
  if(r.kind==='centipede'||r.kind==='grub'||r.kind==='leech')m.ell(q,[.108,rad[i]*1.06,rad[i]*1.14],i%3===0?p.light:p.base,0,8,3);
  if(r.kind==='snake'&&(i%2===0||r.n===13&&i===2))m.ell(add(q,[0,rad[i]*.69,0]),[.041,rad[i]*.4,rad[i]*.78],p.accent,0,6,3);
  if(r.kind==='centipede')for(const s of [-1,1]){const k=add(q,[sin(p.phase+i*.7+s)*.09,-.035,s*.16]),foot=add(k,[-.05,-.10,s*.12]);m.chain([q,k,foot],[.028,.019,.005],p.light,5)}
 }
 const head=pts[0],sn=add(head,[.085,.015,0]);
 m.ell(sn,[.16,.115,w*1.20],p.base,0,8,4);
 if(r.kind==='leech'||r.kind==='grub'){m.ell(add(sn,[.14,0,0]),[.025,.075,w*.67],p.accent,0,8,4);m.ell(add(sn,[.161,0,0]),[.012,.05,w*.43],black,0,8,3)}
 for(const s of [-1,1]){
  m.ell(add(sn,[.065,.045,s*w*.96]),[.024,.024,.019],eye,0,6,3);
  if(r.kind==='centipede')m.chain([add(sn,[.06,.05,s*.05]),add(sn,[.25,.13,s*.12]),add(sn,[.34,.1,s*.16])],[.018,.012,.003],p.accent,5);
  if(r.kind==='snake'&&p.attack>.15)m.tube(add(sn,[.13,-.04,s*.056]),add(sn,[.16,-.12,s*.056]),.016,.003,iv,5)
 }
}
function bird(m,r,p){
 const bat=r.kind==='bat',eagle=r.kind==='eagle', body=[-.02,.48+p.bob,0],c=p.base,d=p.light,a=p.accent;
 m.ell(body,[.32,.23,.18],c,.12,8,4);
 m.ell(add(body,[.10,-.10,0]),[.20,.15,.15],d,0,8,3);
 m.ell(add(body,[.29,.19-p.attack*.14,0]),[.14,.15,.135],bat?c:eagle?d:c,0,8,4);
 const beak=add(body,[.39,.175-p.attack*.14,0]);
 if(!bat){m.tube(beak,add(beak,[eagle?.21:.18,eagle?-.06:-.02,0]),.075,.004,a,5);if(eagle)m.tube(add(beak,[.17,0,0]),add(beak,[.19,-.10,0]),.045,0,a,5)}
 else m.ell(add(beak,[.018,-.025,0]),[.07,.065,.075],d,0,7,3);
 for(const s of [-1,1]){
  const ep=add(body,[.35,.225-p.attack*.14,s*.115]);m.ell(ep,[.026,.027,.018],black,0,6,3);m.ell(add(ep,[.009,.004,s*.013]),[.012,.012,.008],eye,0,6,2);
  if(bat)m.tube(add(body,[.25,.29,s*.08]),add(body,[.25,.56,s*.13]),.075,.006,a,5);
  const flap=sin(p.phase+s*.035)*(bat?.46:.35),z=s*(eagle?.96:.72),root=add(body,[.06,.045,s*.11]), elbow=add(body,[.08,.08+flap*.48,s*.36]),tip=add(body,[-.22,.10+flap,z]);
  const trailing=add(body,[-.36,.02+flap*.40,s*.43]),lower=add(body,[-.26,-.04,s*.15]);
  if(!bat){
   // Continuous scalloped flight-feather silhouette: no coplanar overlays.
   const edge=[root,elbow,tip];
   for(let i=0;i<5;i++){const t=(i+1)/6,q=add(tip,mul(sub(trailing,tip),t));edge.push(add(q,[-.12*(1-t),-.018,0]),add(q,[-.025,0,-s*.015]))}
   edge.push(trailing,lower);m.wing(edge,[d,c,c,d,c]);
  }else {
   const edge=[root,elbow,tip,add(trailing,[-.16,.015,s*.12]),add(trailing,[.065,-.045,s*.08]),add(trailing,[-.07,-.02,-s*.10]),lower];m.wing(edge,[d,c,c,d,c]);
   for(let i=0;i<3;i++)m.tube(elbow,edge[3+i],.015,.006,c,4)
  }
  m.chain([root,elbow,tip],[.065,.038,.006],c,6);
  const foot=add(body,[.02,bat?-.27:-.42,s*.085]),mid=add(body,[0,-.22,s*.077]);m.chain([mid,foot],[.04,.021],a,5);for(let i=-1;i<=1;i++)m.tube(foot,add(foot,[.11,-.016,i*.045]),.022,.003,a,4)
 }
 if(!bat){const fan=[add(body,[-.22,.023,-.08])];for(let i=-3;i<=3;i++)fan.push(add(body,[-.59+Math.abs(i)*.015,-.047,i*.047]));fan.push(add(body,[-.22,.023,.08]));m.wing(fan,[c,d,c]);}
}
function seal(m,r,p){
 const b=[-.12,.29+p.bob,0],c=p.base,d=p.light;
 m.ell(b,[.68,.29,.29],c,-.08,10,5);m.ell([.47+p.attack*.14,.40-p.attack*.08,.0],[.24,.24,.20],c,.16,8,4);m.ell([.65+p.attack*.14,.33-p.attack*.08,0],[.16,.12,.15],d,0,8,3);
 for(const s of [-1,1]){
  m.ell([.59+p.attack*.14,.46-p.attack*.08,s*.15],[.038,.038,.027],black,0,6,3);m.ell([.78+p.attack*.14,.36-p.attack*.08,s*.045],[.033,.023,.028],black,0,6,3);
  m.wing([[.1,.25,s*.16],[-.2,.18,s*.46],[-.43,.06+sin(p.phase+s)*.06,s*.55],[-.2,.07,s*.19]],[c,d]);
  m.wing([[-.63,.23,0],[-.96,.09,s*.34],[-1.05,.05,s*.20],[-.87,.06,0]],[c,d]);
  for(let i=0;i<4;i++)spot(m,-.4+i*.19,.42+sin(i)*.06,s*.24,.048,p.accent)
 }
}
function arthropod(m,r,p,offset=[0,0,0],size=1){
 const c=p.base,d=p.light,a=p.accent,kind=r.kind,spider=kind==='spider'||kind==='swarm',scorp=kind==='scorpion',wasp=kind==='wasp',ant=kind==='ant'||kind==='termite',mantis=kind==='mantis',mosq=kind==='mosquito';
 const bY=(wasp||mosq?.52:mantis?.60:spider?.36:.34)+p.bob;
 const orig=m.v.length, B=[-.31,bY,0], thor=[.16,bY+.01,0], head=[.41+p.attack*.1,bY+.045+(mantis?.27:0)-p.attack*.04,0];
 const width=spider?.32:wasp?.20:ant?.21:.29;
 m.ell(B,[.40,spider?.32:.20,width],c,wasp?.19:0,9,4);
 m.ell(thor,[.27,.19,.22],c,0,8,4);
 if(wasp||ant||mosq)m.tube([-.14,bY,0],[.02,bY,0],.11,.09,c,6);
 m.tube(thor,head,.125,.12,c,6);m.ell(head,[.19,.16,.16],mantis?d:c,0,8,4);
 if(kind==='beetle'){for(let j=0;j<2;j++){const s=j?1:-1;m.ell([-.25,bY+.12,s*.13],[.38,.18,.16],d,.03,9,4)}m.tube([-.60,bY+.26,0],[.02,bY+.26,0],.015,.009,a,5)}
 if(wasp)for(let i=0;i<3;i++)m.ell([-.43+i*.14,bY+.026,0],[.039,.20,width*1.01],d,0,8,4);
 if(spider){if(r.n===44){m.ell([-.34,bY+.30,0],[.15,.024,.055],d,0,6,3);m.ell([-.34,bY+.31,0],[.045,.023,.15],d,0,6,3)}else for(let i=0;i<3;i++)m.ell([-.53+i*.16,bY+.265,0],[.06,.045,.12],d,0,6,3)}
 if(r.n===49)m.ell([-.56,bY-.05,0],[.31,.22,.25],d,0,9,5);
 if(r.n===50)for(let i=0;i<4;i++)m.tube([-.55+i*.23,bY+.26,0],[-.61+i*.23,bY+.50,0],.08,.003,a,5);
 for(const s of [-1,1]){
  const count=spider||scorp?4:3;
  for(let i=0;i<count;i++){
   const offsetX=.22-i*.22,root=[offsetX,bY,s*.14],wave=sin(p.phase+i*PI*.7+(s===1?PI:0))*p.move;
   const len=spider?.56:mantis?.36:scorp?.41:mosq?.57:.32;
   const knee=[offsetX+.11*(1-i)+wave*.10,bY+(spider?.27:mantis?.06:.03),s*len*.79],foot=[offsetX+.17*(1-i)+wave*.18,.034+Math.max(0,cos(p.phase+i*PI*.7+s*PI/2))*.09*p.move,s*len];
   m.chain([root,knee,foot],[spider?.057:.049,.037,.009],i%2===0?c:a,5)
  }
  const eyePos=add(head,[.115,.065,s*.11]);m.ell(eyePos,[mosq?.085:.045,.057,.039],r.n===44?eye:black,0,7,3);
  if(spider)for(let k=0;k<3;k++)m.ell(add(eyePos,[-.05+k*.035,.07,s*.003]),[.024,.024,.017],eye,0,5,2);
  if(scorp){
   const q=[.32,bY,s*.14],mid=[.52,bY+.09,s*.38],tip=[.75+p.attack*.13,bY+.12,s*.39];
   m.chain([q,mid,tip],[.085,.10,.12],c,7);
   m.chain([tip,add(tip,[.27,.02,s*.12]),add(tip,[.29,-.01,s*.015])],[.10,.071,.009],d,6);
   m.chain([tip,add(tip,[.24,-.035,-s*.13]),add(tip,[.28,-.02,-s*.015])],[.085,.051,.005],d,6)
  }else if(mantis){const q=add(thor,[.08,.13,s*.12]),k=add(q,[.28,.22,s*.20]),tip=add(k,[.20+p.attack*.23,-.29,s*.01]);m.chain([q,k,tip,add(tip,[-.13,-.07,0])],[.06,.075,.05,.005],d,6)}
  else if(!mosq){const q=add(head,[.11,-.06,s*.09]);m.chain([q,add(q,[.16+p.attack*.07,.015,s*(.08+.07*p.attack)]),add(q,[.21+p.attack*.09,-.02,-s*(.045+.022*p.attack)])],[.048,.035,.004],spider?a:d,5)}
  if(!spider&&!scorp){const q=add(head,[.07,.12,s*.08]);m.chain([q,add(q,[.19,.11,s*.15]),add(q,[.32,.17,s*.24])],[.022,.014,.004],a,5)}
  if(wasp||mosq||mantis){
   const q=add(thor,[-.11,.13,s*.11]),flap=sin(p.phase*3)*.26;
   m.wing([q,add(q,[-.28,.08+flap*.5,s*.35]),add(q,[-.57,flap,s*.63]),add(q,[-.44,flap*.65,s*.19])],[d,a,d]);
  }
 }
 if(mosq)m.tube(add(head,[.13,-.03,0]),add(head,[.52,-.09,0]),.036,.003,a,6);
 if(scorp){const pts=[[-.59,bY,0],[-.75,bY+.18,0],[-.74,bY+.42,0],[-.54,bY+.63,0],[-.27+p.attack*.22,bY+.69,0],[-.13+p.attack*.30,bY+.50,0]];m.chain(pts,[.135,.115,.096,.083,.068,.009],c,7);for(let k=1;k<pts.length-1;k++)m.ell(pts[k],[.115,.115,.10],d,0,7,3)}
 if(wasp)m.tube([-.60,bY,0],[-.81,bY-.02,0],.055,.002,a,6);
 if(size!==1||offset.some(Boolean))for(let j=orig;j<m.v.length;j+=8)for(let k=0;k<3;k++)m.v[j+k]=offset[k]+m.v[j+k]*size;
}
// Model recipes, not unique meshes. All parts are analytically posed in local
// coordinates, using the same combat beat and caller-owned time as the old art.
export function createGeometry(template,seed,options={},pace=0,tint=[1,1,1],detail=1){
 const r=recipes[typeof template==='string'?template:template.id];if(!r)return null;
 const h=typeof template==='string'?1:template.stats.heightM;
 const rand=hash(seed),tone=.94+(rand%100)*.00125,phase=(options.time||0)*.68+(rand%128)*.049;
 const dead=!!options.dead,move=dead||options.stun?0:cl(pace),beat=options.beat,attack=dead?0:beat?(beat.phase==='windup'?cl(beat.progress??beat.frame)*.55:beat.phase==='contact'?1:cl(beat.frame??0)) :0;
 const gear=r.n>=81?(options.visualGear??normalizeGear(template,options.gear)):[];const p={base:C(r.base,tone),light:C(r.light,tone),accent:C(r.accent,tone),phase:dead?0:phase,move,attack,bob:dead?0:sin(phase*2)*.035*move+sin(phase)*.009,gear,guard:!!options.guard};
 const m=new Mesh(detail);
 if(r.n>=236)createLegendary(m,r,p,{quadruped,bird,serpent,arthropod});
 else if(r.n>=186)createAquatic(m,r,p);
 else if(r.n>=166)createConstruct(m,r,p);
 else if(r.n>=141)createPlanar(m,r,p,{quadruped,bird,serpent});
 else if(r.n>=111)createUndead(m,r,p);
 else if(r.n>=81)createIntelligent(m,r,p);
 else if(r.n>=51)createMagical(m,r,p,{quadruped,bird,serpent});
 else if(forms[r.kind])quadruped(m,r,p);
 else if(['snake','centipede','leech','grub'].includes(r.kind))serpent(m,r,p);
 else if(['gull','crow','eagle','mothbird','bat'].includes(r.kind))bird(m,r,p);
 else if(r.kind==='seal')seal(m,r,p);
 else if(r.kind==='swarm'){for(let i=0;i<4;i++)arthropod(m,r,p,[sin(i*2.4)*.28,0,cos(i*2.4)*.35],.43)}
 else arthropod(m,r,p);
 // Normalize each recipe against a fixed standing height, not current pose.
 // Taller collision boxes remain governed by the original gameplay template.
 const nominal=({rat:.76,fox:1.14,hare:1.22,snake:.54,boar:.95,bear:1.12,deer:1.65,elk:1.72,lynx:1.18,sabre:1.05,dog:1.15,badger:.65,croc:.54,seal:.65,gull:.90,crow:.90,ram:1.18,panther:.90,monitor:.57,jackal:1.18,eagle:.98,ox:.99,mothbird:.90,otter:.65,hyena:1.15,lion:1.19,spider:.72,scorpion:1.04,bat:1.11,centipede:.48,leech:.54,beetle:.73,wasp:.82,termite:.64,swarm:.40,mantis:1.17,ant:.64,mosquito:.85,grub:.47})[r.kind]||magicalHeight[r.kind]||intelligentHeight[r.kind]||undeadHeight[r.kind]||planarHeight[r.kind]||constructHeight[r.kind]||aquaticHeight[r.kind]||legendaryHeight[r.kind]||1;
 const scale=h/nominal*(.97+(rand%17)*.003);
 // Long reptiles/worms have low natural silhouettes; cap length instead of inflating height.
 const long=['snake','croc','monitor','otter','seal','centipede','leech','grub'].includes(r.kind)||magicalLong.has(r.kind)||['boneserpent','eclipse'].includes(r.kind);
 const sc=long?Math.min(h*1.12,scale):scale;
 const tilt=dead?Math.min(1,Math.max(0,Number.isFinite(options.age)?options.age/420:1))*1.40:0;
 const ca=cos(tilt),sa=sin(tilt),v=m.v;let minY=Infinity;
 for(let i=0;i<v.length;i+=8){const y=v[i+1],z=v[i+2];v[i]*=sc;v[i+1]=(y*ca-z*sa)*sc;v[i+2]=(y*sa+z*ca)*sc;minY=Math.min(minY,v[i+1]);for(let k=0;k<3;k++)v[i+3+k]=cl(v[i+3+k]*tint[k]);}
 // Corpses settle to the authoritative root; do not drift below terrain.
 if(dead)for(let i=1;i<v.length;i+=8)v[i]-=minY;
 // Semantic socket coordinates follow the same scale, pose and death transform.
 const transformAnchors=group=>Object.fromEntries(Object.entries(group??{}).map(([k,a])=>{
   const [x,y,z]=a.point, [dx,dy,dz]=a.direction;
   return [k,{point:[x*sc,(y*ca-z*sa)*sc-(dead?minY:0),(y*sa+z*ca)*sc],direction:[dx,dy*ca-dz*sa,dy*sa+dz*ca]}]
 }));
 return {vertices:new Float32Array(v),indices:new Uint32Array(m.i),kind:r.kind,sockets:transformAnchors(m.sockets),bones:transformAnchors(m.bones)};
}
let enabled=true,owner,loc,stamp,frame=0,records=new Map(),queued=[],stats={},poses=new Map(),poseBytes=0;
const POSE_LIMIT=16*1024*1024;
let reserveAdmission=false;
function cachedPose(template,variant,options,pace,detail,gear,gearKey){
 const phase=options.dead?0:Math.floor((options.time||0)*.68/(PI/4))%8;
 const state=options.dead?'dead':options.beat?.phase||'idle';
 const b=options.beat?Math.round(cl(options.beat.progress??options.beat.frame??0)*3)/3:0;
 const stride=pace>.3?1:0,fall=options.dead?Math.round(cl((Number.isFinite(options.age)?options.age:420)/420)*3)/3:0;
 const key=[template.id,variant,phase,state,b,stride,fall,!!options.stun,detail,!!options.guard,gearKey].join(':');
 let g=poses.get(key);if(g){poses.delete(key);poses.set(key,g);return {g,hit:true}}
 return {key,generate(){const o={time:phase*(PI/4)/.68,dead:options.dead,age:fall*420,stun:options.stun,guard:options.guard,visualGear:gear,beat:options.beat?{phase:options.beat.phase,progress:b,frame:b}:null};
  g=createGeometry(template,'variant-'+variant,o,stride,[1,1,1],detail);const bytes=g.vertices.byteLength+g.indices.byteLength;while(poses.size&&poseBytes+bytes>POSE_LIMIT){const k=poses.keys().next().value,a=poses.get(k);poseBytes-=a.vertices.byteLength+a.indices.byteLength;poses.delete(k)}
  poses.set(key,g);poseBytes+=bytes;return g}}
}

function poseMatrices(r,group){
 if(!r?.g?.[group]||!r.visual||r.seen!==frame)return null;const c=cos(r.yaw),s=sin(r.yaw);
 return Object.fromEntries(Object.entries(r.g[group]).map(([k,a])=>{const rot=v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c],p=add(rot(a.point),[r.visual.x,r.visual.y,r.visual.z]),z=unit(rot(a.direction)),x=unit(cross(Math.abs(z[1])>.96?[1,0,0]:[0,1,0],z)),y=cross(z,x);
  return [k,[...x,0,...y,0,...z,0,...p,1]]}))
}

export const api={
 setEnabled(v){enabled=!!v;records.clear()},getEnabled:()=>enabled,
 beginFrame(w){reserveAdmission=(stats.pendingAdmissions??0)>0;if(owner!==w.owner||loc!==w.loc){records.clear();owner=w.owner;loc=w.loc;reserveAdmission=false}stamp=w.now;frame++;queued=[];stats={rigs:0,fallback:0,triangles:0,generated:0,first:0,cacheHits:0,throttled:0,urgent:0,pendingAdmissions:0};},
 offer(o){
  if(!enabled||!supports(o.template.id))return false;
  if(!Number.isFinite(o.position.x+o.position.y+o.position.z+o.yaw)||queued.length>=48){stats.fallback++;return false}
  try{
   let r=records.get(o.id);const root=o.root??o.position;
   if(!r||r.template!==o.template.id||stamp-r.seenAt>700)r={template:o.template.id,last:-Infinity,seenAt:stamp,p:{x:root.x,y:root.y,z:root.z},pace:0};
   const dt=Math.max(16,stamp-r.seenAt)/1000,dist=Math.hypot(root.x-r.p.x,root.z-r.p.z);
   const speed=dist>2?0:dist/dt;r.pace=r.pace*.68+cl(speed/1.6)*.32;
   const gear=recipes[o.template.id].n>=81?normalizeGear(o.template,o.gear):[];const detail=o.distance<26?1:0,gearKey=gearSignature(gear);const key=[o.options.dead,o.options.beat?.phase,o.options.beat?.action?.key,o.options.age<120,!!o.options.stun,detail,!!o.options.guard,gearKey].join(':');
   const baseInterval=o.distance<12?50:o.distance<25?100:200,interval=globalThis.MaxxiaGraphics?.cadence(baseInterval,o.distance)??baseInterval;
   if(!r.g||stamp-r.last>=interval||key!==r.key){
    const wanted=cachedPose(o.template,hash(o.id)%2,o.options,r.pace,detail,gear,gearKey);
    if(wanted.hit){r.g=wanted.g;r.last=stamp;r.key=key;stats.cacheHits++}
    else if(!r.g&&(stats.first>=3||stats.generated>=4)){stats.pendingAdmissions++;stats.fallback++;return false}
    else if(!r.g||stats.generated<(reserveAdmission&&stats.first===0?2:3)||r.g&&key!==r.key&&o.distance<16&&stats.urgent<1&&stats.generated<(reserveAdmission&&stats.first===0?3:4)){if(!r.g)stats.first++;else if(stats.generated>=3)stats.urgent++;r.g=wanted.generate();r.last=stamp;r.key=key;stats.generated++}
    else stats.throttled++;
   }
   // A hard aggregate triangle limit bounds CPU/GPU upload even for swarms.
   if(stats.triangles+r.g.indices.length/3>48000){stats.fallback++;return false}
   r.p={x:root.x,y:root.y,z:root.z};r.visual={x:o.position.x,y:o.position.y,z:o.position.z};r.yaw=o.yaw;r.equipment=gear;r.seenAt=stamp;r.seen=frame;records.set(o.id,r);queued.push({g:r.g,p:o.position,yaw:o.yaw,tint:o.tint??[1,1,1]});
   stats.rigs++;stats.triangles+=r.g.indices.length/3;return true
  }catch(e){console.warn('FA01 fauna fallback',e);records.delete(o.id);stats.fallback++;return false}
 },
 endFrame(indexed=false){for(const [k,r] of records)if(frame-r.seen>3)records.delete(k);
  const v=new Float32Array(queued.reduce((n,q)=>n+q.g.vertices.length,0)),i=new Uint32Array(indexed?queued.reduce((n,q)=>n+q.g.indices.length,0):0);let a=0,b=0;
  for(const q of queued){v.set(q.g.vertices,a);const c=cos(q.yaw),s=sin(q.yaw);for(let j=a;j<a+q.g.vertices.length;j+=8){const x=v[j],z=v[j+2];v[j]=q.p.x+x*c-z*s;v[j+1]+=q.p.y;v[j+2]=q.p.z+x*s+z*c;for(let k=0;k<3;k++)v[j+3+k]=cl(v[j+3+k]*q.tint[k])}
   if(indexed)for(let j=0;j<q.g.indices.length;j++)i[b+j]=q.g.indices[j]+a/8;a+=q.g.vertices.length;b+=q.g.indices.length}
  return {vertices:v,indices:i}
 },
 endFrameModels(){for(const [k,r] of records)if(frame-r.seen>3)records.delete(k);return queued.map(q=>({vertices:q.g.vertices,p:[q.p.x,q.p.y,q.p.z],yaw:q.yaw,tint:q.tint}))},
 // Column-major world transforms, +Z points along the semantic socket axis.
 // Consumers should use rigid attachments only until body-fitting/skinning lands.
 sockets(id){return poseMatrices(records.get(id),'sockets')},
 bones(id){return poseMatrices(records.get(id),'bones')},
 equipment(id){const r=records.get(id);return r?.seen===frame?r.equipment?.map(g=>({...g}))??[]:null},
 corpseGear,

 diagnostics:()=>({...stats,cache:records.size,poseCache:poses.size,poseBytes})
};
