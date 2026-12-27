import {LOD_PATCH,LOD_LIMITS,column,planTiles,decodeTile,fetchLod} from '../integration/terrain-lod.mjs';
import {LOD_MANIFEST_SHA256} from '../integration/terrain-lod-manifest.mjs';
const sqdist=(r,e)=>{const b=r.bounds,o=r.origin,x=Math.max((b?b[0]:o[0])-e[0],0,e[0]-(b?b[3]:o[0]+16)),y=Math.max((b?b[1]:o[1])-e[1],0,e[1]-(b?b[4]:o[1]+16)),z=Math.max((b?b[2]:o[2])-e[2],0,e[2]-(b?b[5]:o[2]+16));return x*x+y*y+z*z;};
export function frustumPlanes(eye,basis,far,aspect,tan){const {forward:f,right:r,up:u}=basis,combine=(a,b,k,s)=>a.map((v,i)=>v*k+b[i]*s);return {eye,planes:[[f,-.06],[f.map(v=>-v),far],[combine(f,r,tan*aspect,1),0],[combine(f,r,tan*aspect,-1),0],[combine(f,u,tan,1),0],[combine(f,u,tan,-1),0]]};}
// Conservative maximum-support test against all six clip planes. Positive margin
// protects exact boundary faces and floating-point rounding. No guessed blockers.
export function boundsVisible(b,{eye,planes}){for(let i=0;i<planes.length;i++){const [p,c]=planes[i],x=p[0]*(b[p[0]>=0?3:0]-eye[0]),y=p[1]*(b[p[1]>=0?4:1]-eye[1]),z=p[2]*(b[p[2]>=0?5:2]-eye[2]);if(x+y+z+c<-(1e-5+(Math.abs(x)+Math.abs(y)+Math.abs(z)+Math.abs(c))*1e-6))return false;}return true;}
const nativeBounds=r=>[...r.origin,...r.origin.map(v=>v+16)];
export class VisibilityIndex{
 constructor(){this.groups=[];this.version=null;this.map=null;this.count=0;this.lastQuery=null;}
 reset(){this.groups=[];this.version=null;this.map=null;this.count=0;this.lastQuery=null;}
 collect(map,version,eye,basis,range,aspect,tan,chunkVisible,covered=null){
  if(this.version!==version||this.map!==map||this.count!==map.size){this.lastQuery=null;this.groups=[];const groups=new Map();let ordinal=0;for(const r of map.values()){const order=ordinal++;if(!r.opaque&&!r.transparent)continue;const k=r.origin.map(v=>Math.floor(v/64)*64),id=k.join(',');let a=groups.get(id);if(!a){a={bounds:[...k,...k.map(v=>v+64)],rows:[]};groups.set(id,a);}a.rows.push({r,order,bounds:nativeBounds(r),column:`${r.origin[0]/16},${r.origin[2]/16}`});}this.groups=[...groups.values()];this.version=version;this.map=map;this.count=map.size;}
  const sig=[...eye,...basis.forward,...basis.right,...basis.up,range,aspect,tan];if(this.lastQuery&&this.lastQuery.covered===covered&&this.lastQuery.sig.every((v,i)=>v===sig[i]))return this.lastQuery.result;const frustum=frustumPlanes(eye,basis,range+28,aspect,tan),visible=[],radiusSquared=(range+Math.sqrt(192)+1e-5)**2,stats={visibilityGroups:this.groups.length,visibilityGroupsCulled:0,visibilityCandidates:0,visibilityChunkTests:0,visibilityFrustumCulled:0,lodReplacedChunks:0};
  for(const group of this.groups){stats.visibilityCandidates+=group.rows.length;if(!boundsVisible(group.bounds,frustum)){stats.visibilityGroupsCulled++;stats.visibilityFrustumCulled+=group.rows.length;continue;}for(const a of group.rows){if(covered?.has(a.column)){stats.lodReplacedChunks++;continue;}stats.visibilityChunkTests++;const dx=a.bounds[0]+8-eye[0],dy=a.bounds[1]+8-eye[1],dz=a.bounds[2]+8-eye[2];if(dx*dx+dy*dy+dz*dz>radiusSquared||!boundsVisible(a.bounds,frustum)){stats.visibilityFrustumCulled++;continue;}visible.push(a);}}
  // Preserve the old native insertion order for stable transparent sorting.
  visible.sort((a,b)=>a.order-b.order);const result={visible:visible.map(a=>a.r),stats,frustum};this.lastQuery={sig,covered,result};return result;
 }
}
export function opaqueOrder(records,eye){return records.filter(r=>r.opaque).map((r,i)=>({r,i,d:sqdist(r,eye)})).sort((a,b)=>a.d-b.d||a.i-b.i).map(a=>a.r);}
// Hardware query of the actual opaque draw, not a guessed bounding-box blocker.
// A negative result is reusable ONLY with identical camera/projection/order and
// immutable draw records. Every previously skipped record contributed zero depth;
// induction over the unchanged prefix preserves the exact shared depth buffer.
export class StableOcclusion{
 constructor(gl,{enabled=true,limit=64,perFrame=8}={}){this.gl=gl;this.enabled=enabled&&['createQuery','beginQuery','endQuery','getQueryParameter','deleteQuery','getQuery'].every(k=>typeof gl[k]==='function')&&gl.ANY_SAMPLES_PASSED_CONSERVATIVE!==undefined;this.limit=limit;this.perFrame=perFrame;this.records=new Map();this.sig=null;this.candidates=new Set();this.issued=0;this.skipped=0;this.pending=0;}
 clear(lost=false){for(const a of this.records.values())if(a.query&&!lost)this.gl.deleteQuery(a.query);this.records.clear();this.sig=null;this.candidates.clear();this.pending=0;this.issued=0;this.skipped=0;}
 begin(sig,ordered){this.issued=0;this.skipped=0;this.candidates.clear();if(!this.enabled)return;if(this.gl.isContextLost?.()){this.clear(true);return;}if(!this.sig||sig.length!==this.sig.length||sig.some((v,i)=>v!==this.sig[i])){this.clear();this.sig=sig;return;}
  const gl=this.gl;for(const [r,a] of this.records){if(a.query&&gl.getQueryParameter(a.query,gl.QUERY_RESULT_AVAILABLE)){a.visible=!!gl.getQueryParameter(a.query,gl.QUERY_RESULT);gl.deleteQuery(a.query);a.query=null;this.pending--;}}
  for(const r of ordered.slice(-this.limit))this.candidates.add(r);
 }
 draw(r,draw){const g=this.gl,a=this.records.get(r);if(a?.visible===false){this.skipped++;return;}if(!this.enabled||a||!this.candidates.has(r)||this.issued>=this.perFrame||this.pending>=this.perFrame||this.records.size>=this.limit||(g.isContextLost?.()||g.getQuery(g.ANY_SAMPLES_PASSED_CONSERVATIVE,g.CURRENT_QUERY)||g.ANY_SAMPLES_PASSED!==undefined&&g.getQuery(g.ANY_SAMPLES_PASSED,g.CURRENT_QUERY))){draw();return;}
  const q=g.createQuery();if(!q){draw();return;}g.beginQuery(g.ANY_SAMPLES_PASSED_CONSERVATIVE,q);try{draw();}finally{g.endQuery(g.ANY_SAMPLES_PASSED_CONSERVATIVE);}this.records.set(r,{query:q,visible:null});this.issued++;this.pending++;
 }
}
// Separate GPU ownership, but native upload/remove are used to retain identical
// VAO, index type and shader contracts. No coarse resource enters the mesh scheduler.
export class TerrainLodController{
 constructor(renderer,{loader=()=>fetchLod(LOD_MANIFEST_SHA256,{signal:this.abort.signal}),changed=()=>{},options={}}={}){this.renderer=renderer;this.loader=loader;this.changed=changed;this.options={enabled:options.enabled!==false,outer:Math.max(96,Math.min(160,Number(options.outer)||LOD_LIMITS.outer)),inner:Math.max(40,Math.min(48,Number(options.inner)||LOD_LIMITS.inner)),entries:Math.floor(Math.max(64,Math.min(LOD_LIMITS.entries,Number(options.entries)||LOD_LIMITS.entries))),bytes:Math.floor(Math.max(4*1024*1024,Math.min(LOD_LIMITS.bytes,Number(options.bytes)||LOD_LIMITS.bytes))),uploads:Math.floor(Math.max(1,Math.min(LOD_LIMITS.uploads,Number(options.uploads)||LOD_LIMITS.uploads))),uploadBytes:Math.floor(Math.max(64*1024,Math.min(LOD_LIMITS.uploadBytes,Number(options.uploadBytes)||LOD_LIMITS.uploadBytes)))};this.meshes=new Map();this.bytes=0;this.data=null;this.pending=null;this.retryAt=0;this.abort=new AbortController();this.closed=false;this.plan=null;this.planMeta=null;this.active=null;this.stats={};}
 withMeshes(fn){const r=this.renderer,m=r.meshes,b=r.bytes;r.meshes=this.meshes;r.bytes=this.bytes;try{return fn();}finally{this.meshes=r.meshes;this.bytes=r.bytes;r.meshes=m;r.bytes=b;}}
 clear(lost=false){if(lost){this.meshes.clear();this.bytes=0;}else this.withMeshes(()=>{for(const k of this.meshes.keys())this.renderer.remove(k);});this.plan=null;this.planMeta=null;this.active=null;}
 close(){this.closed=true;this.abort.abort();this.clear(this.renderer.lost);this.data=null;}
 request(){if(this.pending||this.closed||performance.now()<this.retryAt)return;this.pending=Promise.resolve().then(()=>this.loader()).then(data=>{if(!this.closed){this.data=data;this.changed();}}).catch(()=>{this.retryAt=performance.now()+30000;}).finally(()=>{this.pending=null;});}
 prepare({eye,range,eligible,allowPrepare=true}){
  const old=this.active;this.active=null;this.stats={lodActive:0,lodTiles:0,lodBytes:this.bytes,lodUploadBytes:0,lodUploads:0,lodFallback:0};const r=this.renderer,o=this.options,{x,z,size}=LOD_PATCH;
  const valid=o.enabled&&!this.closed&&!r.lost&&eligible&&range>=64&&o.outer>range&&eye[0]>x+o.outer+44&&eye[0]<x+size-o.outer-44&&eye[2]>z+o.outer+44&&eye[2]<z+size-o.outer-44;
  if(!valid){if(this.meshes.size)this.clear();this.stats.lodBytes=this.bytes;return null;}if(!this.data){if(allowPrepare)this.request();this.stats.lodFallback=1;return null;}
  const [ground]=column(this.data.grid,Math.floor(eye[0]),Math.floor(eye[2]));if(eye[1]<ground+.1||eye[1]>ground+8){if(this.meshes.size)this.clear();this.stats.lodBytes=this.bytes;return null;}
  try{this.plan=planTiles(this.data.tiles,eye,o.outer,this.plan,o.inner);}catch{this.plan=null;}if(!this.plan){this.stats.lodFallback=1;return null;}
  const p=this.plan;if(this.planMeta?.plan!==p)this.planMeta={plan:p,needed:new Set(p.far.map(t=>'lod:'+t.key)),near:[...new Set(p.near.flatMap(t=>t.required))],cost:p.far.reduce((sum,t)=>sum+t.length/8*168,0),max:Math.max(...p.far.map(t=>t.length/8*168)),records:null};const meta=this.planMeta,needed=meta.needed;if(needed.size>o.entries||meta.cost>o.bytes||meta.max>o.uploadBytes){if(this.meshes.size)this.clear();this.stats.lodBytes=this.bytes;this.stats.lodFallback=1;return null;}
  if(old?.plan===p&&meta.records&&meta.near.every(k=>r.meshes.has(k))){this.active=old;this.stats.lodActive=1;this.stats.lodTiles=p.far.length;return old;}
  if(allowPrepare){this.withMeshes(()=>{for(const k of this.meshes.keys())if(!needed.has(k))r.remove(k);let bytes=0,uploads=0;for(const t of p.far){const k='lod:'+t.key;if(this.meshes.has(k))continue;const cost=t.length/8*168;if(uploads>=o.uploads||(uploads&&bytes+cost>o.uploadBytes))break;if(cost>o.uploadBytes||this.renderer.bytes+cost>o.bytes){this.stats.lodFallback=1;break;}try{const m=decodeTile(t,this.data.bytes);if(!r.upload(m))break;const rec=this.meshes.get(k);rec.lod=true;rec.bounds=[t.x,t.ymin,t.z,t.x+t.n,t.ymax,t.z+t.n];uploads++;bytes+=cost;}catch{this.stats.lodFallback=1;break;}}this.stats.lodUploads=uploads;this.stats.lodUploadBytes=bytes;});}
  this.stats.lodBytes=this.bytes;const ready=p.far.every(t=>this.meshes.has('lod:'+t.key))&&meta.near.every(k=>r.meshes.has(k));
  if(ready){this.active={plan:p,records:meta.records??=(p.far.map(t=>this.meshes.get('lod:'+t.key))),range:o.outer};this.stats.lodActive=1;this.stats.lodTiles=p.far.length;}else this.stats.lodFallback=1;
  return this.active;
 }
}
