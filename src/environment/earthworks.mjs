// Signed quarter metres from the court datum. Reconstruct from saved voxel
// states so the mesh, the editor and collision never need separate save data.
import {layerId,terrainId,decode,volumeOf} from './elevation.mjs';
export const plot={x:1169,z:1169,w:11,d:14};
const corners=[[0,0],[1,0],[1,1],[0,1]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function column(h){
 if(h.every(v=>v===0))return [1,1,0,0];
 const cut=Math.min(...h)<0;
 return [0,1,2,3].map(j=>layerId(j===0?5:cut?2:1,h.map(v=>16+2*v-8*j)));
}
function read(w,x,z){
 if(x<1169||z<1169||x>=1232||z>=1232||w.getBlock(x,2,z)!==6)return null;
 const ids=[3,4,5,6].map(y=>w.getBlock(x,y,z));
 if(ids.join()==='1,1,0,0')return [0,0,0,0];
 if(!terrainId(ids[0])||decode(ids[0]).base!==5)return null;
 const h=[-8,-8,-8,-8];
 for(const id of ids)if(id){
  if(!terrainId(id))return null;
  decode(id).h.forEach((v,i)=>h[i]+=clamp(v,0,8)/2);
 }
 if(h.some(v=>!Number.isInteger(v)||Math.abs(v)>7))return null;
 return column(h).join()===ids.join()?h:null;
}
function sample(w){
 const cache=new Map();
 return (x,z)=>{
  const key=x+4096*z;
  if(cache.has(key))return cache.get(key);
  let h=null;
  for(const [i,[a,b]] of corners.entries()){
   const c=read(w,x-a,z-b);
   if(!c||h!==null&&h!==c[i]){h=null;break}
   h=c[i];
  }
  cache.set(key,h);return h;
 };
}
export function survey(w,{x,z,w:width,d}=plot){
 const at=sample(w);
 return Array.from({length:d+1},(_,j)=>Array.from({length:width+1},(_,i)=>at(x+i,z+j)));
}
export function plan(w,{x,z,mode='dig',radius=2,steps=2}){
 if(!Number.isInteger(x)||!Number.isInteger(z)||![1,2,3,4].includes(radius)||![1,2,3,4].includes(steps)||
 !['dig','fill','smooth','level','trench'].includes(mode))throw Error('Invalid earthwork brush.');
 const at=sample(w),next=new Map(),columns=new Set();
 if(at(x,z)===null)throw Error('Choose open grass or previously shaped soil.');
 const value=(a,b)=>next.get(a+4096*b)??at(a,b);
 // Single-quarter passes keep every shared diagonal within the slice registry.
 for(let pass=0;pass<steps;pass++){
  const pending=[];
  for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++){
   const a=x+i,b=z+j,h=value(a,b);
   const distance=mode==='trench'?Math.hypot(i,Math.max(0,Math.abs(j)-radius+1)):Math.hypot(i,j);
   if(h===null||distance>=radius||pass>=Math.round(steps*(1-distance/radius)))continue;
   const near=[];
   for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)if(u||v)near.push(value(a+u,b+v));
   const valid=near.filter(n=>n!==null);
   const avg=valid.length?Math.round(valid.reduce((s,n)=>s+n,0)/valid.length):h;
   const delta=mode==='level'?-Math.sign(h):mode==='smooth'?Math.sign(avg-h):mode==='fill'?1:-1;
   const target=clamp(h+delta,-7,7);
   if(target!==h)pending.push([a,b,target]);
  }
  for(const [a,b,target] of pending){
   // Read the neighbouring cells directly at protected edges.
   let ok=true;
   for(const [u,v] of corners){
    const c=read(w,a-u,b-v);
    if(!c||corners.some(([s,t],k)=>Math.abs((value(a-u+s,b-v+t)??c[k])-target)>3)){ok=false;break}
   }
   if(!ok)continue;
   next.set(a+4096*b,target);
   for(const [u,v] of corners)columns.add(a-u+4096*(b-v));
  }
 }
 const rows=[];let cut=0,fill=0;
 const volume=id=>id===1?1:id?volumeOf(decode(id).h):0;
 for(const key of columns){
  const a=key%4096,b=Math.floor(key/4096),old=read(w,a,b);
  const ids=column(corners.map(([u,v],i)=>value(a+u,b+v)??old[i]));
  ids.forEach((id,j)=>{
   const before=w.getBlock(a,3+j,b);
   if(before===id)return;
   const diff=volume(id)-volume(before);
   cut+=Math.max(0,-diff);fill+=Math.max(0,diff);
   rows.push([a,3+j,b,before,id]);
  });
 }
 if(!rows.length)throw Error('No change. Try a wider brush or a different point.');
 const points=[];
 for(const [key,height] of next){
  const a=key%4096,b=Math.floor(key/4096);
  if(height!==at(a,b))points.push([a,b,height]);
 }
 return {rows,cut,fill,points};
}
export class History{
 constructor(){this.past=[];this.future=[]}
 apply(world,op,guard=()=>{}){
  const back=op==='undo',redo=op==='redo';
  const patch=back?this.past.at(-1):redo?this.future.at(-1):plan(world,op);
  if(!patch)throw Error('No more edits in this direction.');
  const cells=patch.rows.map(([x,y,z,b,a])=>{
   if((back||redo)&&!read(world,x,z)||world.getBlock(x,y,z)!==(back?a:b))throw Error('Terrain changed since this edit. Existing changes preserved.');
   guard(x,y,z);
   return [x,y,z,back?b:a];
  });
  world.applyEdits(cells);
  if(back)this.future.push(this.past.pop());
  else{if(redo)this.future.pop();else this.future=[];this.past.push(patch);if(this.past.length>32)this.past.shift()}
  return {count:cells.length,cut:back?patch.fill:patch.cut,fill:back?patch.cut:patch.fill};
 }
}
// Cut the turf edge on the existing triangle, without a second depth surface.
export const turf=0.86;
export function paint(points){
 const lo=[],hi=[];
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];
  if(a[1]<=turf)lo.push(a);
  if(a[1]>=turf)hi.push(a);
  if((a[1]-turf)*(b[1]-turf)<0){
   const p=a.map((v,k)=>v+(b[k]-v)*(turf-a[1])/(b[1]-a[1]));
   lo.push(p);hi.push(p);
  }
 }
 return [[lo,2],[hi,1]].filter(([p])=>p.length>=3);
}
