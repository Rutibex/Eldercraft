// Original articulated, vertex-coloured husbandry meshes. Analytic leg and
// head chains share a compact set of body families, with breed-specific shapes.
import {Mesh} from './equipment-mesh.mjs?v=IT17';
import {BY_KEY,scale,productFor} from '../engine/husbandry.mjs';
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),shade=(c,k)=>c.map(v=>Math.min(1,v*k)),dark=rgb('302c28'),horn=rgb('d6c9a4'),pink=rgb('c7968a'),tan=rgb('916d47');
const TAU=2*Math.PI;
const tube=(m,a,b,r1,r2,c,n=5)=>m.tube(a,b,r1,r2,c,n);
const chain=(m,pts,rs,c)=>{for(let i=0;i<pts.length-1;i++)tube(m,pts[i],pts[i+1],rs[i],rs[i+1],c)};
const eye=(m,x,y,z,r)=>{m.ell([x,y,z],[r,r,r*.75],dark,5);m.ell([x+r*.23,y+r*.2,z+Math.sign(z)*r*.45],[r*.27,r*.27,r*.24],rgb('d5d2ad'),5)};
const cache=new Map();let cacheBytes=0;
function bird(m,p,a,phase,walk,graze){
 const H=p.height,L=p.length,W=p.width,c=rgb(p.color),accent=rgb(p.accent),duck=p.form==='duck',bob=walk*Math.sin(phase*2)*H*.025,
 body=[-.05*L,H*.47+bob,0],head=[L*.31+graze*.08*L,H*(graze?.39:.82)+bob,0];
 m.ell(body,[L*.34,H*.28,W*.48],c,7);
 const neck=[L*.16,H*.57+bob,0];tube(m,neck,head,W*.22,W*.17,c,6);m.ell(head,[L*.16,H*.14,W*.28],duck?accent:c,7);
 const bill=[head[0]+L*.135,head[1]-.03*H,0];
 if(duck){m.ell([bill[0]+L*.08,bill[1],0],[L*.14,H*.047,W*.22],rgb('d4a44a'),6)}
 else tube(m,bill,[bill[0]+L*.15,bill[1]-.035*H,0],W*.13,.008,rgb('e0ad4d'),5);
 for(const s of [-1,1]){
  eye(m,head[0]+L*.045,head[1]+H*.025,s*W*.24,H*.026);
  // Wing rotates about the shoulder, separate feather wedges follow the joint.
  const flap=walk*.08*Math.sin(phase+Math.PI*s),shoulder=[L*.04,H*.55+bob,s*W*.36],tip=[-L*.27,H*.40+bob+flap,s*W*.50];
  m.ell([-.10*L,H*.48+bob+flap,s*W*.40],[L*.24,H*.17,W*.14],shade(c,.8),6);
  for(let j=0;j<3;j++)m.tri(shoulder, [tip[0]-.05*j,tip[1]-.04*j,tip[2]], [tip[0]+.07*L,tip[1]-.05*j,s*W*.54],shade(accent,1-j*.12));
  const cycle=phase+(s===1?0:Math.PI),hip=[-.01*L,body[1]-H*.16,s*W*.16],lift=Math.max(0,Math.sin(cycle))*H*.12*walk,
   toe=[hip[0]+Math.cos(cycle)*L*.14*walk,H*.035+lift,s*W*.2],knee=[hip[0]-L*.055,hip[1]*.49+lift*.35,hip[2]];
  chain(m,[hip,knee,toe],[H*.032,H*.025,H*.018],rgb('c39242'));
  if(duck)m.ell([toe[0]+L*.052,toe[1],toe[2]],[L*.115,H*.025,W*.12],rgb('d2a34a'),5);
  else for(let j=-1;j<=1;j++)tube(m,toe,[toe[0]+L*.12,toe[1]-.007,toe[2]+j*W*.07],H*.013,.003,rgb('c18d40'),4);
 }
 for(let j=-1;j<=1;j++)tube(m,[-L*.30,body[1]+H*.08,j*W*.10],[-L*.55,body[1]+H*(duck?.12:.37),j*W*.16],W*.095,.008,shade(accent,.9),5);
 if(p.feature==='comb'||p.feature==='crest'){
  for(let j=0;j<(a.sex==='male'?4:3);j++){const pos=[head[0]-L*.075+j*L*.045,head[1]+H*.11,0];tube(m,pos,[pos[0]-L*.023,pos[1]+H*(a.sex==='male'?.14:.065)*(1-j*.08),0],W*.09,.005,duck?accent:rgb('b94134'),5)}
  if(!duck)m.ell([head[0]+L*.10,head[1]-H*.12,0],[L*.048,H*.075,W*.10],rgb('b94134'),5)
 }
}
function quad(m,p,a,phase,walk,graze,coat){
 const H=p.height,L=p.length,W=p.width,f=p.form,c=rgb(p.color),accent=rgb(p.accent),
 long=['horse','donkey','llama','camel'].includes(f),rabbit=f==='rabbit',pig=f==='pig',sheep=f==='sheep',cow=f==='cow',goat=f==='goat',
 by=H*(long?.59:rabbit?.39:pig?.51:.58),bob=Math.sin(phase*2)*H*.017*walk,
 body=[-.04*L,by+bob,0],rH=H*(rabbit?.32:pig?.30:sheep?.25:.21),rW=W*.49,rL=L*.35;
 const fleece=productFor(a)?.kind==='wool'||p.feature==='fleece'||p.feature==='shag'||p.feature==='curlhorn',wool=fleece?(.76+.24*coat):1;
 m.ell(body,[rL,rH*wool,rW*wool],c,8);
 m.ell([L*.19,by+bob,0],[L*.22,rH*.98,rW*.90],c,7);
 m.ell([-.09*L,by-rH*.56+bob,0],[L*.27,rH*.45,rW*.80],shade(accent,1.02),7);
 if(fleece&&coat>.25)for(let j=0;j<5;j++)for(const s of [-1,1]){
  const x=-L*.24+j*L*.105,y=by+bob+rH*.22+(j%2)*rH*.18;
  m.ell([x,y,s*rW*.70],[L*.103,rH*.72,rW*.41],shade(c,.94+(j%3)*.06),5);
 }
 if(p.feature==='spotted')for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=-L*.20+i*L*.11,y=by+bob+(i%2-.5)*rH*.75;m.ell([x,y,side*rW*.89],[L*.075,rH*.40,W*.06],shade(accent,.9+i*.02),6)
 }
 if(f==='camel'||p.feature==='hump')m.ell([-.09*L,by+rH*.80+bob,0],[L*.20,H*.17,W*.37],shade(c,1.1),7);
 const neckRoot=[L*.18,by+rH*.25+bob,0],
 head=[L*(long?.37:rabbit?.31:.32)+graze*.08*L,H*(graze?.22:long?.87:rabbit?.69:pig?.54:.78)+bob,0],
 hL=L*(long?.13:rabbit?.15:.16),hH=H*(rabbit?.18:pig?.17:.125),hW=W*(rabbit?.30:pig?.33:.31);
 tube(m,neckRoot,head,W*(long?.25:.30),W*.20,c,7);
 m.ell(head,[hL,hH,hW],c,7);
 const muzzle=[head[0]+hL*.83,head[1]-hH*.30,0];
 m.ell(muzzle,[hL*(pig?.43:long?.79:.61),hH*(pig?.57:.54),hW*.82],pig?pink:shade(accent,.91),7);
 if(pig){for(const s of [-1,1])m.ell([muzzle[0]+hL*.39,muzzle[1],s*hW*.40],[hL*.045,hH*.18,hW*.11],dark,5)}
 for(const s of [-1,1]){
  eye(m,head[0]+hL*.30,head[1]+hH*.23,s*hW*.91,hH*.22);
  const ear=[head[0]-hL*.20,head[1]+hH*.60,s*hW*.70],earLen=hH*(rabbit?2.4:f==='donkey'?1.7:f==='llama'?1.3:pig?.92:.66),earTip=[ear[0]-hL*.25,ear[1]+earLen,ear[2]+s*hW*.52];
  tube(m,ear,earTip,hW*.32,.006,c,5);tube(m,[ear[0]+hL*.12,ear[1],ear[2]], [earTip[0]+hL*.035,earTip[1]-.025,earTip[2]],hW*.16,.003,shade(accent,.92),4);
  if(['horns','curlhorn','shag'].includes(p.feature)||cow&&a.sex==='male'||goat){
   const q=[head[0]-hL*.29,head[1]+hH*.63,s*hW*.50],n=a.sex==='male'?1:.63;
   if(p.feature==='curlhorn'){const points=[];for(let j=0;j<=6;j++){const t=j/6*Math.PI*1.65;points.push([q[0]+Math.cos(t)*hL*.58*n,q[1]+Math.sin(t)*hH*.95*n,q[2]+s*(hW*.36+j*hW*.11)])}chain(m,points,points.map((_,j)=>hW*(.27-j*.035)),horn)}
   else chain(m,[q,[q[0]-hL*.26*n,q[1]+hH*.45*n,q[2]+s*hW*.79*n],[q[0]-hL*.42*n,q[1]+hH*1.28*n,q[2]+s*hW*.90*n]],[hW*.28,hW*.19,.005],horn);
  }
  // Two bone leg chains. Thigh and shin pose analytically around hip and knee.
  for(const front of [-1,1]){
   const hx=front===1?L*.20:-L*.26,hz=s*rW*.61,hy=by-rH*.35+bob,
    cycle=phase+(front===s?0:Math.PI),lift=Math.max(0,Math.sin(cycle))*H*.12*walk,swing=Math.cos(cycle)*L*.11*walk,
    foot=[hx+swing,H*.045+lift,hz],knee=[hx+(front===1?.02:-.06)*L+swing*.4,hy*.45+lift*.36,hz],
    hip=[hx,hy,hz],r=W*(rabbit?.16:pig?.105:long?.085:.092);
   chain(m,[hip,knee,foot],[r*1.33,r,r*.66],shade(c,.91));
   m.ell([foot[0]+L*.022,foot[1]-.008,foot[2]],[r*1.35,H*.045,r*.76],rabbit?accent:dark,5);
  }
 }
 if(long||p.feature==='mane'){const pts=[];for(let i=0;i<5;i++){const t=i/4,q=neckRoot.map((x,j)=>x+(head[j]-x)*t);pts.push([q[0]-hL*.48,q[1]+hH*.46,q[2]])}chain(m,pts,pts.map((_,i)=>W*(.13-i*.014)),accent)}
 const root=[-L*.37,by+bob+.06*H,0],swing=Math.sin(phase*.6)*W*.30;
 if(pig){const pts=[];for(let i=0;i<7;i++){const t=i*.82;pts.push([root[0]-L*.055+Math.cos(t)*L*.055,root[1]+Math.sin(t)*H*.075,0])}chain(m,pts,pts.map((_,i)=>W*(.049-i*.005)),pink)}
 else if(long||cow)chain(m,[root,[root[0]-L*.13,root[1]-H*.11,swing],[root[0]-L*.22,root[1]-H*.36,swing*1.35]],[W*.075,W*.055,W*.065],long?accent:c);
 else m.ell([root[0]-L*.045,root[1],0],[L*.063,H*.068,W*.12],accent,6);
 if(a.sex==='female'&&p.product==='milk'&&scale(a)>.96){m.ell([-.17*L,by-rH*.91,0],[L*.095,H*.09,W*.21],pink,7);for(let j=-1;j<=1;j+=2)tube(m,[-.17*L,by-rH*1.09,j*W*.10],[-.17*L,by-rH*1.09-H*.045,j*W*.10],W*.035,W*.022,pink)}
 if(p.feature==='mushrooms')for(let i=0;i<3;i++){const x=-L*.20+i*L*.17,y=by+rH+bob,z=(i%2-.5)*W*.33;tube(m,[x,y,z],[x,y+H*.16,z],W*.035,W*.026,horn);m.ell([x,y+H*.16,z],[W*.16,H*.055,W*.15],accent,7)}
 if(p.feature==='crystal')for(let i=0;i<4;i++){const x=-L*.26+i*L*.11,y=by+rH*.90+bob;tube(m,[x,y,0],[x-L*.025,y+H*.19,0],W*.10,.006,accent,5)}
 if(p.feature==='bristles')for(let i=0;i<5;i++){const x=-L*.24+i*L*.105,y=by+rH*bob+rH;tube(m,[x,y,0],[x-L*.035,y+H*.15,0],W*.052,.003,accent,4)}
}
class LowMesh extends Mesh{ell(p,s,c,n=8){super.ell(p,s,c,Math.min(n,5))}tube(a,b,r1,r2,c,n=8,cap=true){super.tube(a,b,r1,r2,c,Math.min(n,4),cap)}}
export function livestockPose(a,phase=0,moving=false,graze=false,detail=true){
 const p=BY_KEY[a.species];if(!p)return null;
 const age=Math.min(4,Math.floor(scale(a)*4+.000001)),v=age===4?1:[.40,.43,.57,.78][age],coat=p.product==='wool'?Math.min(2,Math.floor(3*a.product/(p.period||1))):2,
 key=[p.key,a.sex,age,coat,phase,moving,graze,detail].join(':');let out=cache.get(key);if(out){cache.delete(key);cache.set(key,out);return out}
 const m=detail?new Mesh():new LowMesh();if(['chicken','duck'].includes(p.form))bird(m,p,a,phase*TAU/8,moving?1:0,graze?1:0);else quad(m,p,a,phase*TAU/8,moving?1:0,graze?1:0,coat/2);
 out=new Float32Array(m.v);for(let i=0;i<out.length;i+=8){out[i]*=v;out[i+1]*=v;out[i+2]*=v}
 while(cache.size&&cacheBytes+out.byteLength>18*1024*1024){const k=cache.keys().next().value;cacheBytes-=cache.get(k).byteLength;cache.delete(k)}cache.set(key,out);cacheBytes+=out.byteLength;return out
}
export function livestockItem(m,kind,color){
 const c=rgb(color);
 if(kind==='egg'){m.ell([0,.075,0],[.054,.075,.053],c,7);return}
 if(kind==='milk'){m.tube([0,.012,0],[0,.17,0],.075,.102,rgb('878781'),9);m.tube([0,.152,0],[0,.157,0],.094,.094,c,9);for(let i=0;i<9;i++){const t=i*Math.PI/8,u=(i+1)*Math.PI/8;if(i<8)tube(m,[Math.cos(t)*.101,.16+Math.sin(t)*.10,0],[Math.cos(u)*.101,.16+Math.sin(u)*.10,0],.009,.009,dark,4)}return}
 if(kind==='meat'){m.ell([0,.055,0],[.10,.06,.14],c,7);m.ell([.02,.085,-.015],[.062,.024,.09],shade(c,1.3),6);return}
 if(kind==='deed'){m.box([0,.02,0],[.11,.018,.145],rgb('d8c49e'));m.tube([-.11,.02,-.145],[.11,.02,-.145],.022,.022,tan,6);m.tube([-.11,.02,.145],[.11,.02,.145],.022,.022,tan,6);for(let j=0;j<4;j++)m.box([0,.041,-.085+j*.034],[.075-(j%2)*.02,.002,.004],shade(tan,.75));m.ell([.074,.046,.09],[.025,.007,.025],c,6);return}
 if(kind==='knife'){m.box([0,.025,-.10],[.027,.026,.072],tan);m.tri([-.035,.025,-.03],[.035,.025,-.03],[.025,.025,.15],c);m.tri([-.035,.029,-.03],[.025,.029,.15],[-.035,.029,.13],shade(c,1.1));return}
 if(kind==='shears'){for(const s of [-1,1]){m.torus([s*.07,.035,-.09],.045,.012,tan,'y',1,8);tube(m,[s*.05,.035,-.055],[-s*.027,.035,.055],.017,.012,c);m.tri([-s*.027,.04,.04],[-s*.055,.04,.15],[-s*.008,.04,.085],shade(c,1.12))}m.ell([0,.045,0],[.018,.015,.018],dark,5)}
}
