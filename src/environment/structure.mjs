// Local voxel support. A load path may rise or cross a short bonded span.
// Unsupported loops cannot seed themselves. Never guess across a truncated graph.
import {resolve} from './materials.mjs';
const dirs=[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]];
const move=(p,d)=>d.map((v,i)=>p[i]+v);
export const inside=([x,y,z])=>x>1168&&x<1232&&z>1168&&z<1232&&y>=4&&y<=18;
export function reach(b){
 const m=resolve(b.material);
 return m.family==='wood'?2:m.family==='stone'&&m.hardness>=25?1:0;
}
export function survey(seeds,read,touches){
 const graph=new Map(),queue=seeds.slice(),seen=new Set(),front=[];
 for(let i=0;i<queue.length;i++){
  const p=queue[i],k=String(p);
  if(seen.has(k)||p[1]<5)continue;
  seen.add(k);
  const b=read(p);
  if(!b?.solid)continue;
  if(graph.size>=256||!inside(p)||b.corners)return null;
  const node={p,b,span:Infinity};
  graph.set(k,node);
  const below=read(move(p,dirs[5]));
  if(b.material==='wardstone'||(p[1]===5&&below?.solid&&touches(below,b,dirs[0]))){
   node.span=0;front.push(node);
  }
  for(const d of dirs)queue.push(move(p,d));
 }
 for(let i=0;i<front.length;i++){
  const a=front[i];
  for(const d of dirs.slice(0,5)){
   const n=graph.get(String(move(a.p,d)));
   if(!n)continue;
   const span=a.span+(d[1]?0:1);
   if(span>=n.span||(!d[1]&&span>Math.min(reach(a.b),reach(n.b)))||!touches(a.b,n.b,d))continue;
   n.span=span;front.push(n);
  }
 }
 return graph;
}
export function lost(rows,read,touches){
 const before=new Map(),seeds=[];
 for(const [x,y,z,old] of rows){
  const p=[x,y,z];before.set(String(p),old);seeds.push(p,...dirs.map(d=>move(p,d)));
 }
 const prior=survey(seeds,p=>before.get(String(p))||read(p),touches);
 if(!prior)return [];
 const now=survey(seeds,read,touches);
 if(!now)return [];
 return [...now].filter(([k,n])=>!Number.isFinite(n.span)&&Number.isFinite(prior.get(k)?.span)&&prior.get(k).b.id===n.b.id)
  .map(([,n])=>[...n.p,n.b.id]);
}
// A vertical train moves as one transaction, bottom first. Occupied
// destinations keep the original block intact and stop the train above it.
export function fall(rows,read,touches,blocked){
 const graph=survey(rows.map(r=>r.slice(0,3)),read,touches);
 const writes=new Map(),next=[],stopped=[],held=new Set();
 if(!graph)return {writes:[],next,stopped};
 for(const [x,y,z,id] of [...rows].sort((a,b)=>a[1]-b[1])){
  const p=[x,y,z],n=graph.get(String(p)),to=[x,y-1,z];
  if(!n||n.b.id!==id||Number.isFinite(n.span))continue;
  if(held.has(String(to))){stopped.push([...p,id]);held.add(String(p));continue}
  if(y<=5||(writes.get(String(to))?.[3]??read(to)?.id??0)!==0)continue;
  if(blocked(to,id)){held.add(String(p));stopped.push([...p,id]);continue}
  writes.set(String(p),[...p,0]);writes.set(String(to),[...to,id]);next.push([...to,id]);
 }
 return {writes:[...writes.values()],next,stopped};
}
export class Collapse{
 constructor(data){
  this.pending=new Map();this.falling=[];this.delay=0;this.count=0;this.blocked=false;this.court=false;
  if(data===undefined)return;
  if(data?.version!==1||typeof data.court!=='boolean'||!Number.isFinite(data.delay)||data.delay<0||data.delay>1)throw Error('Invalid structural clock');
  for(const list of [data.pending,data.falling]){
   if(!Array.isArray(list)||list.length>256||list.some(r=>!Array.isArray(r)||r.length!==4||!r.every(Number.isSafeInteger)||!inside(r)||r[3]<=0||r[3]>65535)||new Set(list.map(r=>String(r.slice(0,3)))).size!==list.length)throw Error('Invalid structural cells');
  }
  this.pending=new Map(data.pending.map(r=>[String(r.slice(0,3)),r]));this.falling=data.falling;this.delay=data.delay;this.court=data.court;
  if(!Number.isInteger(data.count)||data.count<0||data.count>256||typeof data.blocked!=='boolean')throw Error('Invalid collapse status');
  this.count=data.count;this.blocked=data.blocked;
 }
 save(){return {version:1,count:this.count,blocked:this.blocked,court:this.court,pending:[...this.pending.values()],falling:this.falling,delay:this.delay}}
 note(rows){
  for(const [x,y,z,id,old] of rows){
   const k=String([x,y,z]);
   if(this.pending.size<128&&!this.pending.has(k)&&inside([x,y,z])&&old&&id!==old){
    this.pending.set(k,[x,y,z,old]);if(this.pending.size===1&&!this.falling.length)this.delay=.65;
   }
  }
 }
}
