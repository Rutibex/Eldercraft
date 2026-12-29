import {imperialSpatial,objectLimits} from './spatial.mjs';
import * as Textiles from './textiles.mjs';
import * as Lamps from './light-art.mjs';
// World-space primitives, continuous AABB motion and local analytic ray tests.
import {furniture} from './furniture.mjs';
import {canBear} from './support.mjs';
import {basis,SpatialIndex} from './spatial.mjs';
const E=1e-8,axes=[[1,0,0],[0,1,0],[0,0,1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=a=>{const l=Math.hypot(...a);return l>E?a.map(x=>x/l):[0,0,0]};
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const plus=(p,d,t)=>p.map((v,i)=>v+t*d[i]);
const rotate=(R,p)=>axes.map((_,i)=>R[0][i]*p[0]+R[1][i]*p[1]+R[2][i]*p[2]);
const valid=v=>Array.isArray(v)&&v.length===3&&[0,1,2].every(i=>Number.isFinite(v[i]));
export function specs(o){
 if(o.acVehicle){const d=o.acVehicle,r=Math.min(d.h*.24,d.w*.27),ground=!d.water&&!d.flight;
  const hullY=ground?r*1.55:Math.min(.65,d.h*.24),hullH=ground?Math.max(.18,r*.92):Math.min(1.3,d.h*.48);
  const parts=[['box',0,hullY,0,d.l*.88,hullH,d.w*(d.flight?.30:.78)]];
  if(ground){for(const a of [-.34,.34])for(const z of [-.38,.38])parts.push(['sphere',d.l*a,r,d.w*z,r*.92,r*1.84]);}
  if(d.flight&&['balloon','dirigible','airPalace'].includes(d.style))parts.push(['box',0,d.h*.62,0,d.l*.81,d.h*.66,d.w*.78]);
  else if(d.h>1.5&&!['canoe','rowboat','speedboat','wagon'].includes(d.style))parts.push(['box',0,Math.max(hullY+hullH*.5,d.h*.49),0,d.l*.59,d.h*.64,d.w*.65]);
  if(d.flight&&!['balloon','dirigible','airPalace','hover','heli','heavyHeli','gyro'].includes(d.style))parts.push(['box',0,d.h*.40,0,d.l*.24,.12,d.w*.93]);
  if(['dump','truck','pickup','wagon','barge'].includes(d.style)){const base=ground?r*1.5+.5:hullY+.55;for(const sign of [-1,1])parts.push(['box',-d.l*.22,base,sign*d.w*.43,d.l*.52,.52,.12]);parts.push(['box',-d.l*.46,base,0,.12,.52,d.w*.88])}
  return parts;
 }
 if(o.kind==='works'){
  const [w,h]=o.size;
  if(o.template==='pier')return [['box',0,h/2,0,w,h,w]];
  if(o.template==='landing'||o.template==='lift')return [['box',0,.1,0,w,.2,h]];
  return [['box',0,h/2,0,w,h,.2]];
 }
 if(o.kind==='sensor'){
  if(o.template==='control')return [['box',0,.775,0,.85,1.55,.2]];
  if(o.template==='pad')return [['box',0,.008,0,1.88,.016,1.88]];
  const frame=[...[-1,1].map(i=>['box',1.95*i,1.6,0,1.3,3.2,.26]),['box',0,2.95,0,2.6,.5,.26]];
  if(!o.open)frame.push(['box',0,1.35,0,2.6,2.7,.18]);
  return frame;
 }
 if(o.kind==='witness')return [['cylinder',0,.84,0,.25,1.68]];
 if(o.kind==='corpse')return [['box',0,.085,0,o.size[0]*.92,.17,o.size[1]*.84]];
 if(o.kind==='plant')return [['cylinder',0,o.size[1]*.44,0,o.size[0]*.31,o.size[1]*.88]];
 const t=Textiles.designs[o.template];
 if(t?.tableware&&o.kind==='prop')return [['cylinder',0,t.h/2,0,t.r,t.h]];
 if(t&&o.kind==='prop')return t.floor?[['box',0,.01,0,t.w,.02,t.h]]:[['box',0,t.h/2,0,t.w,t.h,.02]];
 const lamp=Lamps.designs[o.template];
 if(lamp&&o.kind==='prop')return [['cylinder',0,lamp.h/2,0,lamp.r,lamp.h]];
 if(furniture(o))return furniture(o).parts.map(p=>p.box);
 if(o.sceneryType)return specs({...o,kind:'prop',template:o.sceneryType,sceneryType:null});
 if(o.kind==='item'&&(globalThis.MaxxiaPhysics?.ready()||o.phItem||globalThis.MaxxiaFieldCarryModels?.hasFieldModel(o.template))){const physical=globalThis.MaxxiaPhysics.itemSpec(o);if(physical)return physical}
 if(o.kind==='item'&&o.template?.startsWith('MX-ME45-'))return [['box',0,.13,0,.36,.26,.30]];
 if(o.kind==='item'&&['MX-I090','MX-I092'].includes(o.template))return [['box',0,.25,0,.58,.5,.44]];
 if(o.kind==='item')return o.mode==='horizontal'?[['box',0,.022,0,.48,.04,.48]]:[['sphere',0,.23,0,.22]];
 switch(o.template){
 case 'table':return [['box',0,.71,0,1.75,.1,.68],...[-1,1].flatMap(i=>[-1,1].map(j=>['box',.6*i,.33,.27*j,.15,.66,.11]))];
 case 'barrel':return [['cylinder',0,.295,0,.22,.59]];
 case 'chest':return [['box',0,.245,0,.69,.49,.46]];
 case 'lantern':return [['capsule',0,.19,0,.115,.38]];
 case 'reed':return [['capsule',0,.275,0,.21,.55]];
 case 'folio1':case 'folio2':case 'folio3':{
  const h={folio1:.24,folio2:.22,folio3:.23}[o.template];return [['box',0,h/2,0,.132,h,.224]];
 }
 case 'book':return o.mode==='horizontal'?[['box',0,.024,0,.38,.04,.3]]:[['box',0,.15,0,.38,.30,.08]];
 default:return [];
 }
}
export function primitives(o){
 if(!o.position||o.location!=='ground')return [];
 const solid=!!o.acVehicle||o.kind==='works'||o.kind==='sensor'&&o.template!=='pad'||o.kind==='witness'||!!furniture(o)||o.kind==='prop'&&['barrel','chest','table'].includes(o.template);
 const angles=o.rotation||[0,0,0],R=basis(o.mode==='directional'?[angles[0],0,0]:o.mode==='animated'?[0,0,0]:angles);
 return specs(o).map(([type,x,y,z,a,b,c],part)=>{
  const center=plus(o.position,rotate(R,[x,y,z]),1),radius=a;
  const half=type==='box'?[a/2,b/2,c/2]:[a,(b||a*2)/2,a];
  const spine=type==='capsule'?half[1]-a:0;
  const extent=axes.map((_,i)=>type==='sphere'?a:type==='capsule'?a+spine*Math.abs(R[1][i]):type==='cylinder'?half[1]*Math.abs(R[1][i])+a*Math.hypot(R[0][i],R[2][i]):half.reduce((n,h,j)=>n+h*Math.abs(R[j][i]),0));
  const lo=sub(center,extent),hi=plus(center,extent,1),planes=[];
  // Finite axes for boxes and a circumscribed 16-sided motion proxy for cylinders.
  if(solid){
   const sides=type==='box'?R:[R[1],...Array.from({length:8},(_,j)=>rotate(R,[Math.cos(j*Math.PI/8),0,Math.sin(j*Math.PI/8)]))];
   const edges=type==='box'?R:[R[1],...sides.slice(1).map(v=>cross(v,R[1]))];
   for(const d of [...axes,...sides,...edges.flatMap(e=>axes.map(k=>cross(e,k)))]){
    const n=unit(d);if(dot(n,n)<.5||planes.some(q=>Math.abs(dot(q.n,n))>1-1e-10))continue;
    const u=R.map(v=>dot(v,n));
    const span=type==='box'?half.reduce((s,h,j)=>s+h*Math.abs(u[j]),0):half[1]*Math.abs(u[1])+a*Math.hypot(u[0],u[2]);
    planes.push({n,span});
   }
  }
  return {id:o.id+'/'+part,part,object:o,solid,type,R,center,position:center,map:o.map,half,radius,spine,lo,hi,planes,collisionBounds:[lo,hi]};
 });
}
export function intersect(shape,origin,direction,limit){
 const {R,center,type,half,radius:r,spine}=shape;
 const p=R.map(n=>dot(sub(origin,center),n)),v=R.map(n=>dot(direction,n));
 let best=null;
 function accept(t,n){
  if(t< -E||t>limit+E||!Number.isFinite(t)||best&&best.distance<=t)return;
  const distance=Math.max(0,t);
  best={distance,normal:unit(rotate(R,n)),position:plus(origin,direction,distance)};
 }
 if(type==='box'){
  for(let i=0;i<3;i++)if(Math.abs(v[i])>E)for(const sign of [-1,1]){
   const t=(half[i]*sign-p[i])/v[i];
   if(half.every((h,j)=>j===i||Math.abs(p[j]+v[j]*t)<=h+E))accept(t,axes[i].map(x=>x*sign));
  }
 }else{
  const roots=(a,b,c,fn)=>{const d=b*b-a*c;if(a<E||d< -E)return;const k=Math.sqrt(Math.max(0,d));fn((-b-k)/a);fn((-b+k)/a)};
  if(type!=='sphere'){
   const h=type==='capsule'?spine:half[1];
   roots(v[0]**2+v[2]**2,p[0]*v[0]+p[2]*v[2],p[0]**2+p[2]**2-r*r,t=>{
    const q=plus(p,v,t);if(Math.abs(q[1])<=h+E)accept(t,[q[0],0,q[2]]);
   });
   if(type==='cylinder'&&Math.abs(v[1])>E)for(const sign of [-1,1]){
    const t=(sign*h-p[1])/v[1],q=plus(p,v,t);if(q[0]**2+q[2]**2<=r*r+E)accept(t,[0,sign,0]);
   }
  }
  if(type!=='cylinder')for(const sign of type==='sphere'?[0]:[-1,1]){
   const q=sub(p,[0,sign*spine,0]);
   roots(1,dot(q,v),dot(q,q)-r*r,t=>{const n=plus(q,v,t);if(sign*n[1]>=-E)accept(t,n)});
  }
 }
 return best;
}
export function sweep(shape,center,half,delta){
 const p=sub(center,shape.center);let enter=-Infinity,exit=Infinity;
 for(const {n,span} of shape.planes){
  const h=span+Math.abs(n[0])*half[0]+Math.abs(n[1])*half[1]+Math.abs(n[2])*half[2];
  const d=dot(n,delta),s=dot(p,n);
  if(Math.abs(d)<E){if(Math.abs(s)>=h-E)return null;continue}
  const t=(-h-s)/d,u=(h-s)/d;
  enter=Math.max(enter,Math.min(t,u));exit=Math.min(exit,Math.max(t,u));
  if(enter>=exit-E)return null;
 }
 if(exit<=E||enter>1+E)return null;
 return Math.max(0,enter);
}
export class Collisions{
 grid=new SpatialIndex();
 constructor(records){this.grid.sync(records.flatMap(primitives))}
 region(lo,hi){return this.grid.box('island',lo,hi)}
 motion(lo,hi,delta=[0,0,0]){
  const a=lo.map((v,i)=>v+Math.min(0,delta[i])),b=hi.map((v,i)=>v+Math.max(0,delta[i]));
  const c=lo.map((v,i)=>(v+hi[i])/2),half=sub(hi,c);
  let t=null;
  for(const shape of this.region(a,b))if(shape.solid){
   const f=sweep(shape,c,half,delta);if(f!==null&&(t===null||f<t))t=f;
  }
  return t;
 }
 ray(origin,dir,limit,select=false,ignore=null){
  if(!valid(origin)||!valid(dir)||!Number.isFinite(limit)||limit<0||limit>512||Math.hypot(...dir)<E)throw RangeError('Invalid ray');
  const d=unit(dir),end=plus(origin,d,limit);
  const [worldLo,worldHi]=imperialSpatial()?objectLimits():[[0,-24,0],[3050,125,3050]];const lo=origin.map((x,i)=>Math.max(worldLo[i],Math.min(x,end[i]))),hi=origin.map((x,i)=>Math.min(worldHi[i],Math.max(x,end[i])));
  if(lo.some((x,i)=>x>hi[i]))return null;
  let best=null;
  for(const shape of this.region(lo,hi)){
   if((!select&&!shape.solid)||shape.object.id===ignore)continue;
   if(select==='support'&&(!canBear(shape.object)||shape.object.position[1]>=origin[1]-.046))continue;
   const h=intersect(shape,origin,d,limit);
   if(h&&(!best||h.distance<best.distance)){
    const o=shape.object;
    best={...h,entityId:o.id,objectId:o.id,part:shape.part,shape:shape.type,solid:shape.solid,material:o.material,name:o.name,massKg:o.massKg,status:'hit',id:null,cell:h.position.map(Math.floor)};
   }
  }
  return best;
 }
}
