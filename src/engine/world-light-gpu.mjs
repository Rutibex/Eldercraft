// LT02: 18³ bricks (a one-voxel halo on all 26 sides) with hardware
// trilinear interpolation. RGBA4 stores sky/R/G/B without wasting bytes.
// R8 stores solid-volume occlusion. The page table and both light textures
// are shared by terrain and entity shaders. No per-light draw calls.
const COUNT=1024,SIDE=32,HALF=16,B=18,N=B**3,W=180,H=180,T=198;
const pos=k=>k.split(',').map(Number),key=p=>p.join(',');
const offsets=[];for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++)offsets.push([x,y,z]);
const packTex=n=>((n&15)<<12)|((n&240)<<4)|((n&3840)>>4)|((n>>12)&15);
const get=(a,i)=>typeof a==='number'?a:a[i];
const clamp=v=>Math.max(0,Math.min(15,v));
export const LIGHT_UNIFORMS=['uWorldLight','uLightPages','uLightOcclusion','uLightEye','uLightSolar','uLightEnabled'];
export const LIGHT_GLSL=`
uniform highp sampler3D uWorldLight;
uniform highp usampler3D uLightPages;
uniform highp sampler3D uLightOcclusion;
uniform highp vec3 uLightEye;
uniform highp float uLightSolar;
uniform bool uLightEnabled;
vec3 lightSky(float sky){
 vec3 tone=mix(vec3(.72,.81,1.),vec3(.96,.98,1.),clamp((uLightSolar-.33)/.67,0.,1.));
 return tone*(pow(sky,1.25)*uLightSolar);
}
vec3 worldLightAt(highp vec3 relativePosition){
 if(!uLightEnabled)return vec3(1.);
 highp vec3 q=relativePosition+uLightEye;
 highp ivec3 chunk=ivec3(floor(q/16.));
 highp ivec3 page=chunk+ivec3(16);
 if(any(lessThan(page,ivec3(0)))||any(greaterThanEqual(page,ivec3(32))))return lightSky(1.);
 highp uint n=texelFetch(uLightPages,page,0).r;
 if(n==0u)return lightSky(1.);
 vec4 levels;float occ;
 if((n&0x80000000u)!=0u){
  uint u=n&65535u;
  levels=vec4(float(u&15u),float((u>>4u)&15u),float((u>>8u)&15u),float((u>>12u)&15u))/15.;
  occ=float((n>>16u)&15u)/15.;
 }else{
  int slot=int(n)-1;
  ivec3 base=ivec3(slot%10,(slot/10)%10,slot/100)*18;
  highp vec3 local=q-vec3(chunk)*16.;
  highp vec3 uv=(vec3(base)+vec3(1.)+local.xzy)/vec3(180.,180.,198.);
  levels=texture(uWorldLight,uv);occ=texture(uLightOcclusion,uv).r;
 }
 // Remove bias from opaque zero-light samples while retaining modest
 // contact/corner occlusion; sky and emission remain separate.
 levels=clamp(levels/max(.56,1.-occ),0.,1.);
 vec3 ambient=lightSky(levels.r);
 vec3 emission=pow(levels.gba,vec3(1.22));
 // Emission adds to sky rather than merely taking its maximum, so colored
 // lanterns remain visible in daylight. Cap downstream in the framebuffer.
 vec3 illumination=ambient+emission*(1.-.42*max(ambient.r,max(ambient.g,ambient.b)));
 float ao=1.-.52*pow(occ,.85);
 return max(vec3(.065),illumination)*ao;
}
`;
// Exported for regression and seam verification.
export function lightBrick(field,k,out=new Uint16Array(N),occOut=new Uint8Array(N)){
 const p=pos(k),center=field.records.get(k);if(!center)throw Error('Light brick missing');
 const neighbors=offsets.map(d=>field.records.get(key(p.map((v,i)=>v+d[i]))));
 const solid=typeof center.light==='number'&&typeof center.opacity==='number'&&neighbors.every(r=>!r||r.light===center.light&&r.opacity===center.opacity);
 if(solid){out.fill(packTex(center.light));occOut.fill(center.opacity*17);return {out,occOut}}
 // PX05: choose each halo row segment once, not per sample.
 for(let y=-1;y<=16;y++)for(let z=-1;z<=16;z++){
  const dy=y<0?-1:y>15?1:0,dz=z<0?-1:z>15?1:0,base=3*(dz+1)+9*(dy+1),startOut=(y+1)*324+(z+1)*18;
  for(let dx=-1;dx<=1;dx++){
   const n=neighbors[base+dx+1],r=n??center,L=r.light,O=r.opacity,off=n?16*(z-16*dz)+256*(y-16*dy):16*clamp(z)+256*clamp(y);
   const start=dx===-1?-1:dx===0?0:16,end=dx===0?15:start;
   for(let x=start;x<=end;x++){const i=off+(n?x-dx*16:clamp(x)),j=startOut+x+1;out[j]=packTex(get(L,i));occOut[j]=(get(O,i)??0)*17}
  }
 }
 return {out,occOut};
}
export class LightAtlas{
 constructor(gl){this.gl=gl;this.slots=new Map();this.free=Array.from({length:COUNT},(_,i)=>COUNT-1-i);this.anchor=null;this.pages=new Uint32Array(SIDE**3);this.uniformCount=0;this.blank=new Uint16Array(N);this.blankOcc=new Uint8Array(N);this.dirty=new Set();this.blocked=new Set();this.uploads=0;this.idleSkips=0;this.field=null;this.recordsExamined=0;this.uploadBytes=0;
  const g=gl;g.activeTexture(g.TEXTURE4);this.light=this.texture(W,H,T,g.RGBA4,true);
  g.activeTexture(g.TEXTURE5);this.table=this.texture(SIDE,SIDE,SIDE,g.R32UI,false);
  g.activeTexture(g.TEXTURE6);this.occ=this.texture(W,H,T,g.R8,true);g.activeTexture(g.TEXTURE0);
 }
 texture(x,y,z,format,linear){const g=this.gl,t=g.createTexture();g.bindTexture(g.TEXTURE_3D,t);g.texStorage3D(g.TEXTURE_3D,1,format,x,y,z);for(const a of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])g.texParameteri(g.TEXTURE_3D,a,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MIN_FILTER,linear?g.LINEAR:g.NEAREST);g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MAG_FILTER,linear?g.LINEAR:g.NEAREST);return t}
 mark(field,k){const p=pos(k);for(const d of offsets){const a=(p[0]+d[0])+','+(p[1]+d[1])+','+(p[2]+d[2]);if(field.records.has(a))this.dirty.add(a)}}
 update(field,eye,maxUploads=12){
  const g=this.gl,anchor=eye.map(x=>Math.floor(x/16)),aKey=key(anchor);let pageDirty=aKey!==this.anchor;this.anchor=aKey;this.anchorP=anchor;
  this.uploads=0;this.uploadBytes=0;this.recordsExamined=0;
  // The worker mirror marks every admitted, replaced or removed record.
  // Only a new owner (or new GL context) requires a complete enumeration.
  if(this.field!==field){this.field=field;for(const k of this.slots.keys())if(!field.records.has(k))this.dirty.add(k);for(const k of field.records.keys())this.dirty.add(k);}
  let freed=false;
  for(const k of field.changed){
   const row=this.slots.get(k);
   if(!field.records.has(k)){
    if(row){if(row.slot!==null){this.free.push(row.slot);freed=true}else this.uniformCount--;this.slots.delete(k);pageDirty=true;}
    this.dirty.delete(k);this.blocked.delete(k);
   }
   this.mark(field,k);
  }
  if(freed){for(const k of this.blocked)this.dirty.add(k);this.blocked.clear();}
  if(!pageDirty&&!this.dirty.size){this.idleSkips++;return;}
  // New/changed pages are considered in insertion order. Keep the old complete
  // page until both texture uploads and the page-table update finish.
  const budget=globalThis.MaxxiaUploadBudget,brickBytes=N*3,tableBytes=this.pages.byteLength;
  let old=null,constants=0,uploads=0;const started=performance.now();
  const pixel=()=>{if(old===null){old=g.getParameter(g.UNPACK_ALIGNMENT);g.pixelStorei(g.UNPACK_ALIGNMENT,1)}};
  try{
   for(const k of this.dirty){
    if(uploads>=maxUploads&&constants>=64||this.recordsExamined>=160||(uploads+constants>0&&performance.now()-started>=3))break;
    this.recordsExamined++;const r=field.records.get(k),slot=this.slots.get(k);
    if(!r){if(slot){if(slot.slot!==null){this.free.push(slot.slot);freed=true}else this.uniformCount--;this.slots.delete(k);pageDirty=true;}this.dirty.delete(k);continue;}
    const p=pos(k),uniform=typeof r.light==='number'&&typeof r.opacity==='number'&&offsets.every(d=>{const q=field.records.get((p[0]+d[0])+','+(p[1]+d[1])+','+(p[2]+d[2]));return !q||q.light===r.light&&q.opacity===r.opacity});
    if(uniform){if(constants>=64)continue;const code=(0x80000000|r.light|(r.opacity<<16))>>>0;if(slot?.slot!==null){if(slot){this.free.push(slot.slot);freed=true}this.uniformCount++;}
     if(slot?.code!==code)pageDirty=true;this.slots.set(k,{slot:null,code,version:r.version});this.dirty.delete(k);this.blocked.delete(k);constants++;continue}
    if(uploads>=maxUploads||budget&&!budget.allow('light',brickBytes+(pageDirty||!slot||slot.slot===null?tableBytes:0)))continue;
    const i=slot?.slot??this.free.pop();if(i===undefined){this.blocked.add(k);this.dirty.delete(k);continue;}
    const t=performance.now(),{out,occOut}=lightBrick(field,k,this.blank,this.blankOcc),x=(i%10)*B,y=(Math.floor(i/10)%10)*B,z=Math.floor(i/100)*B;pixel();
    g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_3D,this.light);g.texSubImage3D(g.TEXTURE_3D,0,x,y,z,B,B,B,g.RGBA,g.UNSIGNED_SHORT_4_4_4_4,out);
    g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_3D,this.occ);g.texSubImage3D(g.TEXTURE_3D,0,x,y,z,B,B,B,g.RED,g.UNSIGNED_BYTE,occOut);
    if(slot?.slot===null)this.uniformCount--;
    this.slots.set(k,{slot:i,code:i+1,version:r.version});this.dirty.delete(k);this.blocked.delete(k);uploads++;this.uploadBytes+=brickBytes;budget?.charge('light',brickBytes,performance.now()-t);if(!slot||slot.slot===null)pageDirty=true;
   }
   if(freed&&this.free.length){for(const k of this.blocked)this.dirty.add(k);this.blocked.clear();}
   if(pageDirty){const t=performance.now();this.pages.fill(0);for(const [k,r] of this.slots){const p=pos(k).map((x,i)=>x-anchor[i]+HALF);if(p.some(x=>x<0||x>=SIDE))continue;this.pages[p[0]+SIDE*(p[1]+SIDE*p[2])]=r.code;}
    pixel();g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_3D,this.table);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,SIDE,SIDE,SIDE,g.RED_INTEGER,g.UNSIGNED_INT,this.pages);this.uploadBytes+=tableBytes;budget?.charge('light',tableBytes,performance.now()-t);
   }
  }finally{if(old!==null){g.pixelStorei(g.UNPACK_ALIGNMENT,old);g.activeTexture(g.TEXTURE0)}this.uploads=uploads;}
 }
 bind(uniform,eye,solar){const g=this.gl;g.uniform1i(uniform.uLightEnabled,1);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_3D,this.light);g.uniform1i(uniform.uWorldLight,4);g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_3D,this.table);g.uniform1i(uniform.uLightPages,5);g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_3D,this.occ);g.uniform1i(uniform.uLightOcclusion,6);g.uniform3fv(uniform.uLightEye,eye.map((x,i)=>x-this.anchorP[i]*16));g.uniform1f(uniform.uLightSolar,solar);g.activeTexture(g.TEXTURE0)}
 dispose(){this.gl.deleteTexture(this.light);this.gl.deleteTexture(this.table);this.gl.deleteTexture(this.occ);this.slots.clear();this.dirty.clear();this.blocked.clear();this.field=null;}
}
