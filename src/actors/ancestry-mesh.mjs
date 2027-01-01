import {Mesh,appearance,rigidMesh} from './equipment-mesh.mjs?v=IT17';
import {body,defaultRace,allows} from '../engine/ancestry.mjs';
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const dark=rgb('#262631'),cloth=rgb('#655d51'),pants=rgb('#484a4c'),gold=rgb('#d4b365');
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=v=>mul(v,1/(Math.hypot(...v)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const shade=(c,k)=>c.map(v=>Math.min(1,v*k));
const handNames=['weapon','offhand','weapon2','offhand2'],gloveNames=['hands','handLeft','hands2','handLeft2'],shoulders=['shoulderRight','shoulderLeft','shoulderRight2','shoulderLeft2'],rings=['ring2','ring1','ring4','ring3'];
// LO07B: feet follow a stance/swing cycle and a two-link inverse-kinematics
// solve in the sagittal (Y/Z) plane. The knee is always on the forward (+Z)
// side of the hip-to-ankle line, never the backwards side of that line.
const TAU=2*Math.PI,STANCE=.60,THIGH=.405,SHIN=.350,LEG=THIGH+SHIN;
const clamp01=x=>Math.max(0,Math.min(1,Number(x)||0));
export function bipedStride(speed,height=1.75){
 const walk=clamp01(speed/.9),stride=.285*walk*Math.max(.01,height/1.75);
 // One stance traverses twice the stride radius; cap cadence for short legs.
 return {walk,radiansPerSecond:walk?TAU*Math.min(2.4,Math.max(.4,speed*STANCE/(2*stride))):0};
}
export function bipedGait(time=0,walk=0,wide=1){
 const amount=clamp01(walk),phase=((Number.isFinite(time)?time:0)%TAU+TAU)%TAU/TAU;
 const stride=.285*amount,step=.125*amount,ankles=[-1,1].map((side,i)=>{
  const p=(phase+i*.5)%1,stance=p<STANCE;
  // Linear backwards stance, smooth swing forward, with a lifted sole.
  const t=stance?p/STANCE:(p-STANCE)/(1-STANCE),smooth=t*t*(3-2*t);
  const z=stance?stride*(1-2*t):stride*(2*smooth-1),lift=stance?0:step*Math.sin(Math.PI*t)**2;
  return {side,stance,lift,ankle:[side*.115*wide,.105+lift,z]};
 });
 // Shared hip height: reach both feet while keeping a small bend during
 // a moving stride. This retains constant bone lengths without stretching.
 const reach=LEG-.004*amount,hipY=Math.min(.86-.006*amount,...ankles.map(({ankle:a})=>a[1]+Math.sqrt(Math.max(0,reach*reach-a[2]*a[2]))));
 return ankles.map(({side,stance,lift,ankle})=>{
  const hip=[side*.115*wide,hipY,0],dy=ankle[1]-hipY,dz=ankle[2],d=Math.hypot(dy,dz);
  const uy=dy/d,uz=dz/d,along=(THIGH*THIGH-SHIN*SHIN+d*d)/(2*d),bend=Math.sqrt(Math.max(0,THIGH*THIGH-along*along));
  const knee=[hip[0],hipY+uy*along+uz*bend,uz*along-uy*bend],foot=[ankle[0],.065+lift,ankle[2]+.067];
  return {side,stance,lift,hip,knee,ankle,foot};
 });
}
export function anatomyMesh(r=defaultRace,rows=[],pose={},itemMesh=()=>null){
 const b=body(r),H=b.height,sz=H/1.75,c=shade(rgb(r.color),[.86,.94,1,1.08,1.16][pose.tone??2]??1),deep=shade(c,.65),bright=shade(c,1.25),m=new Mesh(),gear=Object.fromEntries(rows.map(q=>[q.slot,q.item])),a=k=>appearance(gear[k]),co=(k,f)=>a(k)?.base??f,front=pose.first===true;
 const box=(p,s,col)=>m.box(mul(p,sz),mul(s,sz),col),ell=(p,s,col,n=7)=>m.ell(mul(p,sz),mul(s,sz),col,n),tube=(p,q,r1,r2,col,n=6)=>m.tube(mul(p,sz),mul(q,sz),r1*sz,r2*sz,col,n);
 const tri=(p,q,t,col)=>m.tri(mul(p,sz),mul(q,sz),mul(t,sz),col);
 const walk=(pose.walk??0)*Math.sin(pose.time??0),bodyType=r.body,wide=['giant','orc','yeti','dwarf','mole','beetle','shark','stone'].includes(bodyType)?1.25:bodyType==='skeleton'?.73:pose.rig==='alternate'?.85:1;
 if(!front){
  const torso=gear.robe?co('robe',cloth):co('chest',co('clothingChest',cloth));ell([0,1.13,0],[.22*wide,.33,.14*wide],bodyType==='skeleton'?c:torso,6);
  if(bodyType==='skeleton'){for(let j=0;j<5;j++)m.torus([0,(.88+j*.075)*sz,0],.16*sz,.018*sz,c,'y',.8,8)}
  if(gear.chest)box([0,1.18,.02],[.205*wide,.235,.14],torso);
  if(gear.sash)box([0,.88,0],[.19*wide,.035,.13],co('sash',gold));
  if(gear.amulet1)ell([0,1.23,.155],[.035,.052,.015],co('amulet1',gold));
  if(b.legs===2){const legs=co('legs',co('clothingLegs',pants)),stride=bipedGait(pose.time,pose.walk,wide);ell([0,stride[0].hip[1]+.073,0],[.18*wide,.091,.12*wide],legs,6);for(const {hip,knee,ankle,foot} of stride){tube(hip,knee,.103*wide,.08*wide,legs);tube(knee,ankle,.08*wide,.071*wide,legs);ell(foot,[.096*wide,.065,.145],co('feet',c));}}
  else if(b.legs===8){for(let i of [-1,1])for(let j=0;j<4;j++){const z=.24-j*.16,tip=[i*(.40+.07*Math.sin(j)),.035,z+walk*.15*i];tube([i*.16,.55,z],[i*.40,.49,z+.06],.065,.04,deep);tube([i*.40,.49,z+.06],tip,.04,.018,c)}ell([0,.51,-.23],[.29,.27,.40],deep)}
  else if(b.appendage==='tentacles'){for(let j=0;j<8;j++){let t=j*Math.PI/4,x=Math.cos(t),z=Math.sin(t);tube([x*.13,.81,z*.13],[x*.30,.33,z*.30],.082,.052,c);tube([x*.30,.33,z*.30],[x*.42,.04,z*.42],.052,.018,deep)}}
  else{let last=[0,.85,0];for(let j=1;j<=6;j++){const q=[Math.sin(j*.8+(pose.time??0)*.25)*j*.037,Math.max(.09,.85-j*.13),-j*.12];tube(last,q,.18-j*.02,.16-j*.02,j%2?deep:c);last=q}if(bodyType==='mer')tri(last,add(last,[-.23,.025,-.19]),add(last,[.23,.025,-.19]),bright);}
  if(gear.robe||gear.skirt){const co0=co(gear.robe?'robe':'skirt',cloth);tube([0,.9,0],[0,.43,0],.17*wide,.28*wide,co0,8)}
  const hy=1.55;ell([0,hy,0],[.135*wide,.175,.125],c,8);if(['human','elf','dwarf','small','orc'].includes(bodyType)){ell([0,hy+.092,-.03],[.139*wide,.092,.125],shade(c,.37),7);if(bodyType==='dwarf')ell([0,hy-.12,.08],[.105,.16,.075],shade(c,.45),6);}
  if(bodyType==='fungus'||bodyType==='fungusSmall'){ell([0,1.69,-.01],[.29,.105,.27],bright,9);for(let j=0;j<5;j++){const t=j*1.26;ell([.18*Math.cos(t),1.76,.18*Math.sin(t)],[.04,.015,.04],deep,5)}}
  if(['wolf','rat','mole','lizard','kobold','dragon','shark','harpy','yeti'].includes(bodyType)){ell([0,hy-.035,.13],[.096*wide,.08,.14],deep,6);ell([0,hy-.025,.25],[.043,.035,.035],dark);if(['wolf','rat','mole','yeti'].includes(bodyType)){for(let i of [-1,1])ell([i*.13,hy+.135,-.015],[.055,.10,.045],bright,6)}}
  if(['elf','bat','orc','devil'].includes(bodyType)){for(let i of [-1,1])tri([i*.10,hy+.03,0],[i*.24,hy+.16,-.04],[i*.12,hy-.055,.045],c)}
  if(['dragon','devil','gargoyle'].includes(bodyType))for(let i of [-1,1])tube([i*.09,hy+.1,-.04],[i*.19,hy+.34,-.10],.045,.004,gold);
  if(['beetle','mantis','four','moth'].includes(bodyType)){for(let i of [-1,1]){tube([i*.06,hy+.14,.025],[i*.20,hy+.34,.05],.018,.006,deep);ell([i*.105,hy+.03,.092],[.052,.075,.045],dark,6)}}
  if(['machine','crystal','stone','coral','ember','tree'].includes(bodyType)){for(let i of [-1,1])tube([i*.09,1.6,-.07],[i*.16,1.81,-.14],.05,.003,bright,4)}
  for(let i of [-1,1])box([i*.052,hy+.025,.115],[.021,.022,.009],bodyType==='machine'||bodyType==='ember'?gold:dark);
  if(gear.head){const col=co('head',c);ell([0,hy+.07,-.012],[.159*wide,.144,.143],col,8);box([0,hy+.035,.11],[.13*wide,.021,.025],shade(col,.6))}
  if(b.appendage==='wing'){let flap=pose.flying?Math.sin((pose.time??0)*2)*.22:0;for(let i of [-1,1]){const root=[i*.13,1.33,-.10],el=[i*.48,1.48+flap,-.21],tip=[i*.83,1.18+flap*1.8,-.32],lower=[i*.48,.78+flap,-.27];tri(root,el,lower,deep);tri(el,tip,lower,c);tube(root,el,.036,.025,deep);tube(el,tip,.025,.009,deep);if(bodyType==='harpy'||bodyType==='moth')for(let j=0;j<5;j++)tri(el,[i*(.44+j*.08),.79+j*.045+flap,-.34],lower,shade(c,.70+j*.07))}}
 }
 for(let j=0;j<b.arms;j++){
  const sign=j%2?-1:1,second=j>=2,k=handNames[j],held=gear[k],cast=pose.cast?.[j],armed=!!held,stance=pose.active&&pose.active.includes(j),swing=stance?(pose.swing??0):0,guard=pose.guard&&j%2===1;
  const shoulder=[sign*(second?.25:.245)*wide,1.37-(second?.31:0),0];
  let elbow=[sign*(second?.48:.30)*wide,1.10-(second?.26:0),.035-walk*sign*.08],hand=[sign*(second?.52:.33)*wide,.88-(second?.20:0),.12+walk*sign*.10];
  let axis=[0,.87,.48];
  if(armed||cast||guard||stance){elbow=[sign*(second?.40:.32),1.12-(second?.22:0),.22];hand=[sign*(second?.42:.30),1.19-(second?.24:0),.44];if(stance){if(pose.kind==='slash'){hand[0]+=sign*Math.sin(swing*Math.PI*2)*.24;axis=[-sign*Math.sin(swing*Math.PI),.35,.7]}else if(pose.kind==='thrust'){hand[2]+=.35*Math.sin(swing*Math.PI);axis=[0,.12,1]}else{hand[1]+=.22*Math.cos(swing*Math.PI*2);hand[2]+=.15*Math.sin(swing*Math.PI);axis=[0,Math.cos(swing*Math.PI),Math.sin(swing*Math.PI)]}}if(guard)hand=[sign*.18,1.32-(second?.23:0),.4];if(cast){hand[1]+=.15;hand[2]+=.08}}
  const pairWeapon=gear[handNames[j-j%2]],pairTwo=appearance(pairWeapon)?.hands===2;
  if(j%2&&pairTwo){hand=[sign*.07,1.16-(second?.24:0),.43];elbow=[sign*.30,1.06-(second?.24:0),.18]}
  if(front){ // Same articulated geometry; anchor shoulders just below and outside the eye.
   if(!armed&&!cast&&!stance&&!guard&&!pairTwo&&j>0)continue;
   const o=[sign*.25,1.15-(second?.21:0),.09];shoulder.splice(0,3,...o);elbow=[sign*(second?.39:.34),1.18-(second?.19:0),.27];hand=[sign*(second?.40:.32),1.37-(second?.18:0),.65];
   if(stance){if(pose.kind==='slash'){hand[0]+=sign*Math.sin(swing*Math.PI*2)*.30;axis=[-sign*Math.sin(swing*Math.PI),.5,.7]}else if(pose.kind==='thrust'){hand[2]+=.32*Math.sin(swing*Math.PI);axis=[0,.12,1]}else{hand[1]+=.36*Math.cos(swing*Math.PI*2);axis=[0,Math.cos(swing*Math.PI),Math.sin(swing*Math.PI)]}}
   if(cast){hand[1]+=.11;hand[2]+=.04}if(guard)hand[0]*=.55;if(j%2&&pairTwo){hand=[-.02,1.27-(second?.18:0),.65];elbow=[-.28,1.15-(second?.19:0),.31]}
  }
  tube(shoulder,elbow,.084*wide,.066*wide,co('clothingChest',c));tube(elbow,hand,.063*wide,.053*wide,co(gloveNames[j],c));ell(hand,[.068*wide,.078,.065],co(gloveNames[j],c),6);
  if(gear[shoulders[j]])ell(shoulder,[.12,.105,.115],co(shoulders[j],gold),6);if(gear[rings[j]])m.torus(mul(add(hand,[0,.04,.025]),sz),.029*sz,.007*sz,co(rings[j],gold),'y',1,8);
  if(cast){for(let f=0;f<4;f++)tube(add(hand,[(f-1.5)*.024,.045,.025]),add(hand,[(f-1.5)*.035,.105,.045]),.014,.009,co(gloveNames[j],c),5);tube(add(hand,[-sign*.05,.02,.02]),add(hand,[-sign*.09,.056,.07]),.020,.013,co(gloveNames[j],c),5);const flare=cast===true?rgb('#bc9efb'):cast;ell(add(hand,[0,.10,.055]),[.063,.075,.063],flare,6);for(let i=0;i<4;i++)ell(add(hand,[Math.sin(i*1.57+(pose.time??0))*.09,.11+i*.02,.08]),[.018,.018,.018],bright,4)}
  if(held){const v=rigidMesh(held)??itemMesh(held);if(v?.length){const y=unit(axis),xx=unit(cross(y,Math.abs(y[2])>.95?[0,1,0]:[0,0,1])),z=cross(xx,y),origin=mul(hand,sz);const isShield=appearance(held)?.slots?.includes('offhand')&&!appearance(held)?.slots?.includes('weapon');m.addVertices(v,(a,b,c)=>isShield?add(origin,[a,b,c+.04]):add(origin,add(mul(xx,a),add(mul(y,b),mul(z,c)))))}}
 }
 return new Float32Array(m.v);
}
