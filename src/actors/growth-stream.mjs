// PX01: cell-local vegetation geometry. No gameplay state is owned by this cache.
import {growthMesh} from './growth-mesh.mjs?v=LW07A';
export const CELL_SIZE=8;
const CPU_BYTES=28*1024*1024, MAX_TRIS=96000;
function transform(v,r){
 const {x,y,z,w,h,angle,tint}=r,c=Math.cos(angle),s=Math.sin(angle),out=new Float32Array(v.length);
 for(let i=0;i<v.length;i+=8){const a=v[i]*w,b=v[i+2]*w;out[i]=x+a*c-b*s;out[i+1]=y-.015+v[i+1]*h;out[i+2]=z+a*s+b*c;out[i+3]=Math.min(1,v[i+3]*tint);out[i+4]=Math.min(1,v[i+4]*tint);out[i+5]=Math.min(1,v[i+5]*tint);out[i+6]=v[i+6];out[i+7]=v[i+7]}
 return out
}
function bounds(v){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[i+j]);hi[j]=Math.max(hi[j],v[i+j])}return {center:lo.map((a,j)=>(a+hi[j])*.5),radius:Math.hypot(...hi.map((a,j)=>(a-lo[j])*.5))}}
export class GrowthStream{
 constructor(){this.cache=new Map();this.active=[];this.jobs=new Map();this.bytes=0;this.owner=null;this.diagnostic=null;this.readyCache=null;this.stats={builtCells:0,meshHits:0,compiledRows:0,cpuBytes:0,queued:0,lastCompileMs:0,selected:0}}
 reset(owner){if(this.owner===owner)return;this.owner=owner;this.cache.clear();this.active=[];this.jobs.clear();this.bytes=0;this.diagnostic=null;this.readyCache=null}
 select(groups){
  this.active=groups.sort((a,b)=>a.distance-b.distance||Number(!!a.clump)-Number(!!b.clump)||a.key.localeCompare(b.key));const desired=new Set(this.active.map(c=>c.signature));
  for(const [k] of this.jobs)if(!desired.has(k))this.jobs.delete(k);
  for(const c of this.active){if(this.cache.has(c.signature)){this.stats.meshHits++;this.touch(c.signature)}else if(!this.jobs.has(c.signature))this.jobs.set(c.signature,{cell:c,next:0,parts:[],length:0})}
  this.stats.queued=this.jobs.size;this.stats.selected=this.active.length;this.diagnostic=null;this.readyCache=null;this.trim();
 }
 touch(k){const item=this.cache.get(k);if(item){this.cache.delete(k);this.cache.set(k,item)}return item}
 trim(){
  const keep=new Set(this.active.map(c=>c.signature)),usable=new Set(this.active.map(c=>c.key+'|'+c.visualSignature));
  // Retain a same-state alternate LOD when possible; discard least recently used inactive cells first.
  for(const [k,e] of this.cache){if(this.bytes<=CPU_BYTES)break;if(keep.has(k))continue;if(usable.has(e.key+'|'+e.visualSignature)&&!this.active.some(c=>c.key===e.key&&this.cache.has(c.signature)))continue;this.cache.delete(k);this.bytes-=e.vertices.byteLength}
  // Bound the inactive alternatives even if all cells are pending.
  for(const [k,e] of this.cache){if(this.bytes<=CPU_BYTES)break;if(!keep.has(k)){this.cache.delete(k);this.bytes-=e.vertices.byteLength}}
  if(this.bytes>CPU_BYTES)for(const c of [...this.active].reverse()){if(this.bytes<=CPU_BYTES)break;const e=this.cache.get(c.signature);if(e){this.cache.delete(c.signature);this.bytes-=e.vertices.byteLength}}
  this.stats.cpuBytes=this.bytes
 }
 step(maxMs=2,maxRows=24){
  if(!this.jobs.size){this.stats.lastCompileMs=0;return}
  const start=performance.now();let work=0;
  // Jobs are processed in nearest-first order. Each unit transforms just one plant.
  for(const c of this.active){
   const j=this.jobs.get(c.signature);if(!j)continue;
   while(j.next<c.rows.length){
    const r=c.rows[j.next++],v=growthMesh(r.id,r.phase,r.lod);if(v?.length){const a=transform(v,r);j.parts.push(a);j.length+=a.length}
    this.stats.compiledRows++;work++;
    if(work>=maxRows||performance.now()-start>=maxMs)break;
   }
   if(j.next===c.rows.length){
    const vertices=new Float32Array(j.length);let o=0;for(const p of j.parts){vertices.set(p,o);o+=p.length}
    if(vertices.length){const e={key:c.key,visualSignature:c.visualSignature,signature:c.signature,vertices,bounds:bounds(vertices),models:c.rows.length};this.cache.set(c.signature,e);this.bytes+=vertices.byteLength}
    this.jobs.delete(c.signature);this.stats.builtCells++;this.diagnostic=null;this.readyCache=null;
   }
   if(work>=maxRows||performance.now()-start>=maxMs)break;
  }
  this.stats.queued=this.jobs.size;this.trim();this.stats.lastCompileMs=performance.now()-start
 }
 ready(){
  if(this.readyCache)return this.readyCache;
  const out=[];let triangles=0,models=0,skipped=0;
  // Matching visual signature is mandatory: a cut/depleted/removed plant never uses stale ready geometry.
  const alternatives=new Map();for(const e of this.cache.values())alternatives.set(e.key+'|'+e.visualSignature,e);
  for(const c of [...this.active].sort((a,b)=>Number(!!a.clump)-Number(!!b.clump)||a.distance-b.distance)){const e=this.cache.get(c.signature)||alternatives.get(c.key+'|'+c.visualSignature);if(!e)continue;const n=e.vertices.length/24;
   if(triangles+n>MAX_TRIS){skipped+=e.models;continue}
   out.push({...e,distance:c.distance});triangles+=n;models+=e.models
  }
  out.sort((a,b)=>a.distance-b.distance);return this.readyCache={cells:out,triangles,models,skipped}
 }
 // Diagnostic/reference materialization only; the real render path never concatenates the forest.
 modelStream(){if(this.diagnostic)return this.diagnostic;while(this.jobs.size)this.step(Infinity,Infinity);const {cells}=this.ready(),out=new Float32Array(cells.reduce((n,c)=>n+c.vertices.length,0));let i=0;for(const c of cells){out.set(c.vertices,i);i+=c.vertices.length}return this.diagnostic=out}
}
