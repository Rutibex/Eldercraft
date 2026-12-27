// Coordinates in metres. Euler angles in degrees, applied roll Z, pitch X, yaw Y.
import {draw,furniture} from './furniture.mjs';
export const zero=Object.freeze([0,0,0]);
let imperial=false;
export function setImperialSpatial(value){imperial=!!value}
export function imperialSpatial(){return imperial}
const MAX=2**40;
const vector=a=>Array.isArray(a)&&a.length===3&&[0,1,2].every(i=>Number.isFinite(a[i])&&Math.abs(a[i])<=MAX+512);
export const positionValid=a=>vector(a)&&(imperial?Math.abs(a[0])<MAX&&Math.abs(a[2])<MAX&&a[1]>=-256&&a[1]<384:Math.abs(a[0]-1200)<=1850&&Math.abs(a[2]-1200)<=1850&&a[1]>=-20&&a[1]<=120);
export const objectLimits=()=>imperial?[[-MAX+1,-256,-MAX+1],[MAX-1,383,MAX-1]]:[[-650,-20,-650],[3050,120,3050]];
export function position(a){
 if(!positionValid(a))throw RangeError('Position outside the grounds');
 return Object.freeze([...a]);
}
export function rotation(a){
 if(!vector(a))throw RangeError('Invalid angles');
 return Object.freeze(a.map(x=>{const v=x%360;return v>=180?v-360:v< -180?v+360:v||0}));
}
export function basis(angles){
 const [y,p,r]=angles.map(x=>x*Math.PI/180);
 const a=Math.cos(y),b=Math.sin(y),c=Math.cos(p),d=Math.sin(p),e=Math.cos(r),f=Math.sin(r);
 return [[a*e+b*d*f,c*f,-b*e+a*d*f],[-a*f+b*d*e,c*e,b*f+a*d*e],[b*c,-d,a*c]];
}
export function quad(pos,angles,w,h){
 const [right,up]=basis(angles);
 return [[-1,1],[1,1],[1,0],[-1,0]].map(([x,y])=>pos.map((v,i)=>v+x*right[i]*w*.5+y*up[i]*h));
}
export function bounds(o){
 if(o.collisionBounds)return o.collisionBounds;
 const [w,h]=o.size||[1,1],p=o.position;
 if(!vector(p)||!(w>0&&w<=64&&h>0&&h<=64))throw RangeError('Invalid bounds');
 if(["billboard","animated","directional"].includes(spriteMode(o)))return [p.map((v,i)=>i===1?v:v-w/2),p.map((v,i)=>v+(i===1?h:w/2))];
 if(furniture(o)?.id?.startsWith('turn1-')){
  const d=furniture(o),r=d.width/2;
  return [[p[0]-r,p[1],p[2]-r],[p[0]+r,p[1]+d.height,p[2]+r]];
 }
 const corners=spriteFaces(o).flatMap(f=>f.points);
 return [Math.min,Math.max].map(fn=>p.map((_,i)=>fn(...corners.map(c=>c[i]))));
}
function validBox(lo,hi){if(!vector(lo)||!vector(hi)||lo.some((v,i)=>v>hi[i]))throw RangeError('Invalid query')}
function* cells(map,lo,hi){
 const a=lo.map(v=>Math.floor(v/4)),b=hi.map(v=>Math.floor(v/4));
 if(a.reduce((n,v,i)=>n*(b[i]-v+1),1)>200000)throw RangeError('Query too large');
 for(let x=a[0];x<=b[0];x++)for(let y=a[1];y<=b[1];y++)for(let z=a[2];z<=b[2];z++)yield map+'|'+x+','+y+','+z;
}
export class SpatialIndex{
 #entries=new Map();#buckets=new Map();
 remove(id){
  const old=this.#entries.get(id);if(!old)return;
  for(const k of old.keys){const bucket=this.#buckets.get(k);bucket.delete(id);if(!bucket.size)this.#buckets.delete(k)}
  this.#entries.delete(id);
 }
 set(o){
  if(!o.position){this.remove(o.id);return}
  if(!o.map||!o.id)throw Error('Missing map or ID');
  const prev=this.#entries.get(o.id);
  const signature=[o.map,o.kind,o.template,o.sceneryType,spriteMode(o),!!o.independent,o.position.join(','),o.size?.join(','),o.rotation?.join(','),o.collisionBounds?.flat().join(',')].join('|');
  if(prev?.signature===signature){prev.o=o;return}
  const [lo,hi]=bounds(o);validBox(lo,hi);
  if(prev&&prev.o.map===o.map&&lo.every((x,i)=>x===prev.lo[i]&&hi[i]===prev.hi[i])){prev.o=o;prev.signature=signature;return}
  const keys=[...cells(o.map,lo,hi)];
  this.remove(o.id);
  this.#entries.set(o.id,{o,lo,hi,keys,signature});
  for(const k of keys){if(!this.#buckets.has(k))this.#buckets.set(k,new Set());this.#buckets.get(k).add(o.id)}
 }
 sync(records){
  const keep=new Set();
  for(const o of records)if(o.position){keep.add(o.id);this.set(o)}
  for(const id of this.#entries.keys())if(!keep.has(id))this.remove(id);
 }
 box(map,lo,hi){
  validBox(lo,hi);const seen=new Set(),out=[];
  for(const k of cells(map,lo,hi))for(const id of this.#buckets.get(k)||[]){
   if(seen.has(id))continue;seen.add(id);
   const e=this.#entries.get(id);
   if(lo.every((v,i)=>e.hi[i]>=v&&e.lo[i]<=hi[i]))out.push(e.o);
  }
  return out;
 }
 near(map,p,r){
  if(!vector(p)||!Number.isFinite(r)||r<0||r>96)throw RangeError('Invalid radius');
  return this.box(map,p.map(v=>v-r),p.map(v=>v+r)).filter(o=>Math.hypot(...p.map((v,i)=>v-o.position[i]))<=r);
 }
 stats(){return {objects:this.#entries.size,buckets:this.#buckets.size,cellMetres:4}}
}

// ME04. The same local faces drive drawing, inspection and world bounds.
export const modes=Object.freeze({
 billboard:'Billboard',fixed:'Fixed plane',cross:'Crossed planes',radial:'Radial · 4 planes',horizontal:'Horizontal',
 directional:'Directional · 8 views',animated:'Animated · 6 frames',composite:'Composite',mesh:'Mesh · 12 sides'
});
const special={directional:'chest',animated:'lantern',composite:'table',mesh:'barrel'};
export function validMode(mode,sprite){
 if(typeof mode!=='string'||!Object.hasOwn(modes,mode)||(special[mode]&&special[mode]!==sprite))throw Error('Unsupported sprite mode');
 return mode;
}
export function spriteMode(o){return o.mode??(o.rotation?'fixed':'billboard')}
export function facingFrame(p,eye,yaw){
 const angle=Math.atan2(eye[0]-p[0],eye[2]-p[2])-yaw*Math.PI/180;
 return (Math.round(angle*4/Math.PI)%8+8)%8;
}
export function flameFrame(ms){return Math.floor(ms/125)%6}
export function spriteFaces(o,ms=0,distant=false){
 const mode=spriteMode(o),[w,h]=o.size,p=o.position,R=basis(o.rotation||zero),faces=[];
 const world=([x,y,z])=>p.map((v,i)=>v+x*R[0][i]+y*R[1][i]+z*R[2][i]);
 function face(id,points,tint=1,uv){faces.push({id,points:points.map(world),tint,uv})}
 function vertical(id,width,height,x=0,y=0,z=0,angle=0){
  const dx=width*.5*Math.cos(angle),dz=width*.5*Math.sin(angle);
  face(id,[[x-dx,y+height,z-dz],[x+dx,y+height,z+dz],[x+dx,y,z+dz],[x-dx,y,z-dz]]);
 }
 function flat(id,width,depth,x,y,z){
  face(id,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*width/2,y,z+b*depth/2]));
 }
 if(o.kind==='works'&&o.template==='pier'){
  for(const i of [-1,1]){vertical('meBrick',w,h,0,0,i*w/2);vertical('meBrick',w,h,i*w/2,0,0,Math.PI/2)}
  return faces;
 }
 if(o.kind==='works'&&['lift','landing'].includes(o.template)){
  flat(o.sprite,w,h,0,.2,0);flat('meWalnut',w,h,0,0,0);
  for(const i of [-1,1]){vertical('meRail',w,.2,0,0,i*h/2);vertical('meRail',h,.2,i*w/2,0,0,Math.PI/2)}
  return faces;
 }
 const binding=o.sceneryType||o.template;
 if(['folio1','folio2','folio3'].includes(binding)){
  const j=Number(binding.at(-1))-1,h=[.24,.22,.23][j],cover=['meStave','meCarved','meRail'][j];
  const parts=[];
  const block=(y,z,a,b,c,texture,shade)=>parts.push({box:['box',0,y,z,a,b,c],texture,shade});
  block(h/2,-.012,.132,h,.2,cover,[.8,1.18,.65][j]);
  block(h-.004,-.012,.11,.009,.17,'mePages',1.2);
  block(h/2,.099,.132,h,.022,cover,1.15);
  for(const y of [.032,h-.032])block(y,.111,.13,.014,.002,'mePages',.95);
  block(h*.57,.111,.088,.046,.002,'meLid',.84);
  draw({parts},face,distant);return faces;
 }
 if(furniture(o)){draw(furniture(o),face,distant);return faces}
 if(mode==='mesh'){
  const ring=(j,r,y)=>[Math.cos(j*Math.PI/6)*w*.5*r,y,Math.sin(j*Math.PI/6)*w*.5*r];
  for(let i=0;i<12;i++){
   const light=.77+.22*Math.cos((i+.5)*Math.PI/6+1);
   for(let k=0;k<2;k++){
    const l=j=>ring(j,k?1:.84,k*h/2),u=j=>ring(j,k?.84:1,(k+1)*h/2);
    face('meStave',[u(i),u(i+1),l(i+1),l(i)],light);
   }
   for(const y of [0,h])face('meLid',[ring(i,.84,y),ring(i+1,.84,y),[0,y,0],[0,y,0]],y?1:.55);
  }
 }else if(mode==='composite'){
  for(const z of [-.29,.29]){
   face('meBench',[[-w/2,h,z],[w/2,h,z],[w/2,0,z],[-w/2,0,z]]);
  }
  flat('meLid',w,.68,0,h,0);
  if(o.independent)return faces;
  vertical('meFlame'+flameFrame(ms),.26,.43,-.51,h+.002,0);
  vertical('meFlame'+flameFrame(ms),.26,.43,-.51,h+.002,0,Math.PI/2);
  flat('book',.42,.34,.27,h+.006,0);
 }else if(mode==='horizontal'){
  const book=o.independent&&o.template==='book'||o.sceneryType==='book';
  if(book)for(const i of [-1,1]){
   vertical('mePages',w,.04,0,.004,i*h/2);
   vertical('mePages',h,.04,i*w/2,.004,0,Math.PI/2);
  }
  flat(o.sprite,w,h,0,book ? .044:.008,0);
 }
 else{
  const n=mode==='cross'?2:mode==='radial'?4:1;
  for(let i=0;i<n;i++)vertical(o.sprite,w,h,0,0,0,i*Math.PI/n);
 }
 return faces;
}
