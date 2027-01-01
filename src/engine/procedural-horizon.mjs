// PX08: separate bounded GPU ownership and asynchronous native-seed summaries.
import {IMPERIAL_03B_GENERATOR} from './imperial-wilds.mjs?v=LW07A';
const column=(x,z)=>x+','+z,dist=(cx,cz,e)=>Math.hypot(Math.max(cx*16-e[0],0,e[0]-(cx+1)*16),Math.max(cz*16-e[2],0,e[2]-(cz+1)*16));
const bytes=m=>m.opaque.vertices.byteLength+m.opaque.indices.byteLength+m.transparent.vertices.byteLength+m.transparent.indices.byteLength;
const valid=m=>m&&Array.isArray(m.bounds)&&m.bounds.length===6&&m.bounds.every(Number.isFinite)&&[m.opaque,m.transparent].every(p=>p.vertices instanceof Float32Array&&p.indices instanceof Uint32Array&&p.vertices.length%9===0&&p.indices.length%3===0&&p.indices.every(i=>i<p.vertices.length/9)&&p.vertices.every(Number.isFinite))&&bytes(m)<512*1024;
export class ProceduralHorizon{
 constructor(renderer){this.renderer=renderer;this.meshes=new Map();this.ready=new Map();this.pending=new Map();this.protected=new Set();this.unsafe=new Set();this.wanted=new Map();this.bytes=0;this.epoch=0;this.world=null;this.worker=null;this.anchor='';this.enabled=false;this.active=null;this.stats={};this.replan=false;this.failed=false;}
 withMeshes(fn){const r=this.renderer,m=r.meshes,b=r.bytes;r.meshes=this.meshes;r.bytes=this.bytes;try{return fn()}finally{this.meshes=r.meshes;this.bytes=r.bytes;r.meshes=m;r.bytes=b}}
 clear(lost=false){this.epoch++;this.worker?.terminate();this.worker=null;this.unobserve?.();this.unobserve=null;this.world=null;this.anchor='';this.enabled=false;this.active=null;this.ready.clear();this.pending.clear();this.wanted.clear();this.protected.clear();this.unsafe.clear();this.failed=false;if(lost){this.meshes.clear();this.bytes=0}else this.withMeshes(()=>{for(const k of this.meshes.keys())this.renderer.remove(k)});this.stats={};this.preparedStamp=null;}
 close(){this.clear(this.renderer.lost)}
 protect(x,z){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const k=column(x+dx,z+dz);if(!this.protected.has(k)){this.protected.add(k);this.replan=true}}}
 open(w,need=true){this.clear(this.renderer.lost);this.world=w;if(!need||w.generator!==IMPERIAL_03B_GENERATOR||typeof Worker==='undefined')return;
  this.editRevision=-1;this.updateEdits(w);
  try{this.worker=new Worker(new URL('./procedural-horizon-worker.mjs?v=LW07A',import.meta.url),{type:'module',name:'Maxxia PX08 horizon'});this.worker.postMessage({type:'init',seed:w.seed,routes:globalThis.iw07Network?{...globalThis.iw07Network,census:undefined}:null});this.worker.onmessage=({data:m})=>{if(m.epoch!==this.epoch||!this.pending.has(m.key))return;this.pending.delete(m.key);if(m.error||m.q?.native){this.unsafe.add(m.key);if(this.unsafe.size>4096)this.unsafe.delete(this.unsafe.keys().next().value);this.replan=true;return}if(valid(m.q)&&this.wanted.has(m.key)&&!this.protected.has(m.key)){this.ready.set(m.key,m.q)}else if(!valid(m.q)){this.unsafe.add(m.key);this.replan=true}};this.worker.onerror=()=>{this.failed=true;this.enabled=false;this.replan=true;this.pending.clear();this.ready.clear();};}catch{this.failed=true}
 }
 updateEdits(w){if(this.editRevision===w.revision)return;this.editRevision=w.revision;const next=new Set();for(const k of w.editedColumns()){const [x,z]=k.split(',').map(Number);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)next.add(column(x+dx,z+dz))}if(next.size!==this.protected.size||[...next].some(k=>!this.protected.has(k))){this.protected=next;this.replan=true}}
 plan(w,eye,range,allowed=true){const need=allowed&&range>=96&&w.generator===IMPERIAL_03B_GENERATOR;if(this.world!==w||need&&!this.worker&&!this.failed&&typeof Worker!=='undefined')this.open(w,need);if(this.worker)this.updateEdits(w);const enabled=allowed&&range>=96&&!!this.worker&&!this.failed,prior=this.enabled;this.enabled=enabled;this.eye=eye.slice();this.range=range;
  const a=[Math.floor(eye[0]/16),Math.floor(eye[2]/16)],stamp=a.join(',')+'|'+range+'|'+enabled;
  if(stamp===this.anchor&&!this.replan)return prior!==enabled;
  this.anchor=stamp;this.replan=false;this.preparedStamp=null;this.center=[a[0]*16+8,eye[1],a[1]*16+8];
  const wanted=new Map();if(enabled){const radius=Math.ceil((range+16)/16),list=[];for(let z=a[1]-radius;z<=a[1]+radius;z++)for(let x=a[0]-radius;x<=a[0]+radius;x++){
   const k=column(x,z),d=dist(x,z,this.center);if(d<64||d>range+14||globalThis.iw07Network?.districts?.architectureVersion&&w.provincePlanner.streets?.tiles.has(k)||w.provincePlanner.realmSites?.tiles.has(k)||this.protected.has(k)||this.unsafe.has(k)||!w.intersects(x,0,z)||w.provincePlanner.isHeritage(x*16,z*16))continue;list.push({k,x,z,d,step:4})
  }list.sort((a,b)=>a.d-b.d||a.k.localeCompare(b.k));for(const q of list.slice(0,768))wanted.set(q.k,q)}
  this.wanted=wanted;for(const k of this.ready.keys())if(!wanted.has(k))this.ready.delete(k);
  return true
 }
 excludes(p){if(!this.enabled)return false;const k=column(p[0],p[2]),r=this.wanted.get(k);return !!r&&r.d>=80&&!this.protected.has(k)&&!this.unsafe.has(k)}
 nativeReady(q,rec){const lo=Math.floor((rec.terrainBounds[0]-1)/16),hi=Math.floor((rec.bounds[4]+1)/16);for(let y=lo;y<=hi;y++)if(!this.renderer.meshes.has(q.x+','+y+','+q.z))return false;return true}
 prepare(){const r=this.renderer;if(!this.enabled){this.active=null;if(this.meshes.size)this.withMeshes(()=>{for(const k of this.meshes.keys())r.remove(k)});this.stats={lodActive:0,lodTiles:0,lodBytes:0,lodUploadBytes:0,lodUploads:0,lodFallback:0,horizonPending:0};return}
  const stamp=this.anchor+'|'+r.visibilityVersion;if(this.preparedStamp===stamp&&this.meshes.size===this.wanted.size&&!this.pending.size&&!this.ready.size){this.stats.lodUploadBytes=0;this.stats.lodUploads=0;return;}this.preparedStamp=stamp;
  this.withMeshes(()=>{for(const k of this.meshes.keys())if(!this.wanted.has(k.slice(8)))r.remove(k)});
  let uploads=0,uploaded=0;const pacing=globalThis.MaxxiaUploadBudget;
  this.withMeshes(()=>{for(const [k,q] of this.wanted){const m=this.ready.get(k);if(!m)continue;const n=bytes(m);if(uploads>=3||uploaded+n>384*1024&&uploads||pacing&&!pacing.allow('terrain',n))break;if(r.bytes+n>24*1024*1024)break;this.ready.delete(k);const t=performance.now();if(r.upload(m)){const rec=r.meshes.get(m.key);rec.lod=true;rec.bounds=m.bounds;rec.terrainBounds=m.terrainBounds;uploads++;uploaded+=n;pacing?.charge('terrain',n,performance.now()-t)}}});
  if(this.pending.size+this.ready.size<12){for(const [k,q] of this.wanted){if(this.pending.size>=3||this.pending.size+this.ready.size>=12)break;if(this.meshes.has('horizon:'+k)||this.pending.has(k)||this.ready.has(k)||this.unsafe.has(k)||this.protected.has(k))continue;this.pending.set(k,q);this.worker.postMessage({epoch:this.epoch,key:k,cx:q.x,cz:q.z,seed:this.world.seed,step:q.step});}}
  const covered=new Set(),records=[];for(const [k,q] of this.wanted){const rec=this.meshes.get('horizon:'+k);if(!rec||this.protected.has(k)||this.unsafe.has(k))continue;if(q.d<80&&this.nativeReady(q,rec))continue;covered.add(k);records.push(rec)}
  const previous=this.active?.plan.covered,same=previous&&previous.size===covered.size&&[...covered].every(k=>previous.has(k));this.active={range:this.range,plan:{covered:same?previous:covered},records};this.stats={lodActive:1,lodTiles:records.length,lodBytes:this.bytes,lodUploadBytes:uploaded,lodUploads:uploads,lodFallback:this.unsafe.size,horizonWanted:this.wanted.size,horizonPending:this.pending.size+this.ready.size,horizonProtected:this.protected.size,horizonNative:this.unsafe.size};
 }
}
