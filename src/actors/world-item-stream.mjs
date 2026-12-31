// PX02 presentation-only item cache. Models, item UIDs, transforms and physics are authoritative inputs.
const MAX_FLOATS=24000*24,MAX_ITEMS=80,RECORD_BYTES=8*1024*1024,CELL_BYTES=6*1024*1024;
const identity=[[1,0,0],[0,1,0],[0,0,1]];
export function itemTransform(out,o,v,p,b=identity){
 const x0=p[0],y0=p[1],z0=p[2],a=b[0],c=b[1],d=b[2];
 // Exact arithmetic order of the former nested-vector implementation.
 for(let i=0;i<v.length;i+=8){
  const x=v[i],y=v[i+1],z=v[i+2];
  out[o++]=x0+(a[0]*x+(c[0]*y+d[0]*z));out[o++]=y0+(a[1]*x+(c[1]*y+d[1]*z));out[o++]=z0+(a[2]*x+(c[2]*y+d[2]*z));
  out[o++]=v[i+3];out[o++]=v[i+4];out[o++]=v[i+5];out[o++]=0;out[o++]=0
 }return o
}
export function gardenTransform(out,o,v,p,w,h,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 for(let i=0;i<v.length;i+=8){const x=v[i]*w,z=v[i+2]*w;
  out[o++]=p[0]+x*c-z*s;out[o++]=p[1]+v[i+1]*h;out[o++]=p[2]+x*s+z*c;
  out[o++]=Math.min(1,v[i+3]);out[o++]=Math.min(1,v[i+4]);out[o++]=Math.min(1,v[i+5]);out[o++]=0;out[o++]=0
 }return o
}
const finite3=p=>p?.length===3&&p.every(Number.isFinite);
function write(out,o,r){return r.kind==='garden'?gardenTransform(out,o,r.local,r.p,r.w,r.h,r.yaw):itemTransform(out,o,r.local,r.p,r.b)}
export class WorldItemStream{
 constructor({maxItems=MAX_ITEMS,maxTriangles=MAX_FLOATS/24,recordLimit=RECORD_BYTES,cellLimit=CELL_BYTES}={}){this.maxItems=maxItems;this.maxFloats=maxTriangles*24;this.recordLimit=recordLimit;this.cellLimit=cellLimit;this.records=new Map();this.cells=new Map();this.frame=0;this.serial=0;this.owner=null;this.loc=null;this.staging=new Float32Array(0);this.rows=[];this.stats={};this.recordBytes=0;this.cellBytes=0}
 begin({owner=null,loc=null}={}){
  if(owner!==this.owner||loc!==this.loc){this.records.clear();this.cells.clear();this.recordBytes=this.cellBytes=0;this.owner=owner;this.loc=loc}
  this.frame++;this.rows=[];this.length=0;this.ids=new Map();this.stats={items:0,staticItems:0,dynamicItems:0,triangles:0,transformedVertices:0,recordHits:0,cellHits:0,cellBuilds:0,recordBytes:this.recordBytes,cellBytes:this.cellBytes,staticBatches:0,dynamicBytes:0}
 }
 offer({id,visual,make,p,b=null,kind='item',w,h,yaw,forceDynamic=false}){
  if(!finite3(p)||this.rows.length>=this.maxItems)return false;
  if(kind==='garden'){if(![w,h,yaw].every(Number.isFinite))return false}else if(b&&(!Array.isArray(b)||b.length!==3||!b.every(finite3)))return false;
  b=b??identity;
  const base=String(id??'anonymous:'+this.rows.length),dup=this.ids.get(base)??0,key=base+'#'+dup;
  const prev=this.records.get(key),local=prev?.visual===visual?prev.local:make();
  if(!local?.length||this.length+local.length>this.maxFloats)return false;
  this.ids.set(base,dup+1);
  // Transform all component values, without rounding: small physics movements and
  // left/right orientation changes must invalidate the visual immediately.
  const pose=kind==='garden'?[...p,w,h,yaw]:[...p,...b[0],...b[1],...b[2]];
  const same=prev&&prev.visual===visual&&prev.pose.length===pose.length&&prev.pose.every((x,i)=>x===pose[i])&&prev.kind===kind;
  let r;
  if(same){r=prev;r.stable=forceDynamic?0:r.stable+1;this.stats.recordHits++}
  else{
   if(prev)this.recordBytes-=prev.local.byteLength+(prev.vertices?.byteLength??0);
   r={key,version:++this.serial,visual,local,pose,p:Array.from(p),b:b.map(x=>Array.from(x)),kind,w,h,yaw,stable:0,vertices:null};
   this.recordBytes+=local.byteLength;
  }
  r.seen=this.frame;
  if(forceDynamic)r.stable=0;
  this.records.delete(key);this.records.set(key,r);
  this.rows.push(r);this.length+=local.length;
  this.stats.items++;this.stats.triangles+=local.length/24;
  return true
 }
 _trim(){
  for(const [key,r] of this.records){if(r.seen!==this.frame&&(this.frame-r.seen>180||this.recordBytes>this.recordLimit||this.records.size>180)){this.recordBytes-=r.local.byteLength+(r.vertices?.byteLength??0);this.records.delete(key)}}
  for(const [key,c] of this.cells){if(c.seen!==this.frame&&(this.frame-c.seen>180||this.cellBytes>this.cellLimit||this.cells.size>180)){this.cellBytes-=c.vertices.byteLength;this.cells.delete(key)}}
  // Current-frame geometry is bounded by MAX_FLOATS; record and cell budget
  // can always be met by eviction of inactive records/cells.
  this.stats.recordBytes=this.recordBytes;this.stats.cellBytes=this.cellBytes
 }
 _materialize(r){if(!r.vertices){r.vertices=new Float32Array(r.local.length);write(r.vertices,0,r);this.recordBytes+=r.vertices.byteLength;this.stats.transformedVertices+=r.local.length/8}return r.vertices}
 // Compatibility diagnostic flat stream: preserves original encounter order.
 // Real gameplay uses finish() and never flattens all static cells each frame.
 flat(){const out=new Float32Array(this.length);let o=0;for(const r of this.rows){if(r.vertices){out.set(r.vertices,o);o+=r.vertices.length}else{o=write(out,o,r);this.stats.transformedVertices+=r.local.length/8}}this.rows=[];this._trim();return out}
 finish({instance=false}={}){
  const groups=new Map(),dynamic=[],instanced=[],shared=new Map(),selected=new Set();
  if(instance){
   for(const r of this.rows)if(r.kind==='item'){let same=shared.get(r.local);if(!same)shared.set(r.local,same=[]);same.push(r)}
   // Unique models keep the old cell/dynamic batch. Only repeated immutable
   // local geometry enters GPU instancing, preserving distinct visual signatures.
   for(const [local,rows] of shared)if(rows.length>=3){
    const data=new Float32Array(rows.length*12);let o=0;for(const r of rows){data.set(r.p,o);data.set(r.b[0],o+3);data.set(r.b[1],o+6);data.set(r.b[2],o+9);o+=12;selected.add(r)}
    instanced.push({local,data,count:rows.length});
   }
  }
  this.stats.instancedItems=selected.size;this.stats.instanceBytes=selected.size*48;this.stats.instanceGroups=instanced.length;
  for(const r of this.rows){
   if(selected.has(r)){if(r.stable<1)this.stats.dynamicItems++;else this.stats.staticItems++;continue}
   if(r.stable<1){dynamic.push(r);this.stats.dynamicItems++;continue}
   const k=r.p.map(x=>Math.floor(x/8)).join(':');let c=groups.get(k);if(!c){c={rows:[],length:0};groups.set(k,c)}
   c.rows.push(r);c.length+=r.local.length;this.stats.staticItems++
  }
  const statics=[];
  for(const [key,c] of groups){
   const sig=c.rows.map(r=>r.version).join(',');let e=this.cells.get(key);
   if(!e||e.sig!==sig){if(e)this.cellBytes-=e.vertices.byteLength;
    const vertices=new Float32Array(c.length);let o=0;for(const r of c.rows){const v=this._materialize(r);vertices.set(v,o);o+=v.length}
    e={key,sig,vertices};this.cellBytes+=vertices.byteLength;this.stats.cellBuilds++
   }else this.stats.cellHits++;
   e.seen=this.frame;this.cells.delete(key);this.cells.set(key,e);statics.push(e.vertices)
  }
  const len=dynamic.reduce((s,r)=>s+r.local.length,0);
  if(this.staging.length<len)this.staging=new Float32Array(Math.min(this.maxFloats,2**Math.ceil(Math.log2(len))));
  let o=0;for(const r of dynamic){o=write(this.staging,o,r);this.stats.transformedVertices+=r.local.length/8}
  this.stats.staticBatches=statics.length;this.stats.dynamicBytes=len*4;this.rows=[];this._trim();
  return {statics,dynamic:this.staging.subarray(0,len),instanced,stats:{...this.stats}}
 }
}
