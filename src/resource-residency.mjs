// OPT05: logical residency, not driver/browser memory measurements.
export const MiB=1048576;
export const DEFAULT_RESIDENCY=Object.freeze({creatureBytes:128*MiB,frameBytes:16*MiB,imageBytes:24*MiB,maxPending:4});
export function rgbaBytes(w,h){const n=w*h*4;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<=0||h<=0||!Number.isSafeInteger(n))throw Error('Invalid RGBA dimensions');return n;}
export class Residency {
 constructor({budget,maxEntries=256,maxPending=4,now=()=>performance.now(),retryMs=5000,timeoutMs=15000,dispose=()=>{},changed=()=>{}}){if(!Number.isSafeInteger(budget)||budget<0||!Number.isInteger(maxEntries)||maxEntries<1||!Number.isInteger(maxPending)||maxPending<1)throw Error('Invalid residency limits');Object.assign(this,{budget,maxEntries,maxPending,now,retryMs,timeoutMs,dispose,changed});this.entries=new Map();this.errors=new Map();this.pins=new Set();this.bytes=0;this.pending=0;this.pendingBytes=0;this.generation=0;this.metrics={hits:0,misses:0,evictions:0,rejections:0,failures:0,stale:0,loads:0,peak:0,peakReady:0};}
 protect(keys){this.pins=new Set(keys);}
 touch(key){const e=this.entries.get(key);if(e){this.entries.delete(key);this.entries.set(key,e);}return e;}
 drop(key,{lost=false,evict=false}={}){const e=this.entries.get(key);if(!e)return false;this.entries.delete(key);this.bytes-=e.bytes;if(e.state==='pending'){this.pending--;this.pendingBytes-=e.bytes;e.cancel?.();}else this.dispose(e.value,lost);if(evict)this.metrics.evictions++;return true;}
 room(bytes,extra=1,except=null){if(!Number.isSafeInteger(bytes)||bytes<0||bytes>this.budget)return false;let b=this.bytes,n=this.entries.size;const victims=[];for(const [k,e] of this.entries){if(b+bytes<=this.budget&&n+extra<=this.maxEntries)break;if(k===except||e.state==='pending'||this.pins.has(k))continue;victims.push(k);b-=e.bytes;n--;}
  if(b+bytes>this.budget||n+extra>this.maxEntries)return false;for(const k of victims)this.drop(k,{evict:true});return true;}
 sweep(){if(!this.pending&&!this.errors.size)return;const t=this.now();for(const [k,e] of this.entries)if(e.state==='pending'&&t>=e.deadline)this.fail(e);for(const [k,till] of this.errors)if(t>=till)this.errors.delete(k);}
 rememberError(k){this.errors.delete(k);this.errors.set(k,this.now()+this.retryMs);while(this.errors.size>this.maxEntries)this.errors.delete(this.errors.keys().next().value);}
 reserve(key,bytes,async=false){const old=this.touch(key);if(old){this.metrics.hits++;return old;}this.metrics.misses++;if(this.errors.has(key)||async&&this.pending>=this.maxPending||!this.room(bytes)){this.metrics.rejections++;return null;}const e={key,bytes,state:async?'pending':'ready',generation:this.generation,deadline:this.now()+this.timeoutMs,value:undefined,cancel:null};this.entries.set(key,e);this.bytes+=bytes;if(async){this.pending++;this.pendingBytes+=bytes;}else this.metrics.peakReady=Math.max(this.metrics.peakReady,this.bytes-this.pendingBytes);this.metrics.peak=Math.max(this.metrics.peak,this.bytes);return e;}
 current(e){return !!e&&e.generation===this.generation&&this.entries.get(e.key)===e&&e.state==='pending';}
 fail(e){if(!this.current(e)){this.metrics.stale++;return false;}this.drop(e.key);this.rememberError(e.key);this.metrics.failures++;return true;}
 complete(e,value,bytes=e.bytes){if(!this.current(e)){this.metrics.stale++;return false;}if(!Number.isSafeInteger(bytes)||bytes<0||!this.room(Math.max(0,bytes-e.bytes),0,e.key)){this.fail(e);return false;}this.pendingBytes-=e.bytes;this.bytes+=bytes-e.bytes;e.bytes=bytes;e.value=value;e.state='ready';e.cancel=null;this.pending--;this.metrics.loads++;this.metrics.peakReady=Math.max(this.metrics.peakReady,this.bytes-this.pendingBytes);this.metrics.peak=Math.max(this.metrics.peak,this.bytes);this.changed();return true;}
 getSync(key,bytes,build){const e=this.touch(key);if(e){this.metrics.hits++;return e.value;}const value=build();const r=this.reserve(key,bytes);if(r){r.value=value;this.metrics.loads++;}return value;}
 reset({lost=false}={}){this.generation++;for(const k of [...this.entries.keys()])this.drop(k,{lost});this.errors.clear();this.pins.clear();}
 stats(){return {...this.metrics,bytes:this.bytes,readyBytes:this.bytes-this.pendingBytes,pendingBytes:this.pendingBytes,budget:this.budget,entries:this.entries.size,pending:this.pending,errors:this.errors.size};}
}
export function requestImage(cache,key,url,bytes,{ImageClass=globalThis.Image,prepare,disposeRejected=()=>{},expected=null}={}){
 cache.sweep();const old=cache.touch(key);if(old){cache.metrics.hits++;return old.state==='ready'?old.value:undefined;}
 const e=cache.reserve(key,bytes,true);if(!e)return undefined;
 try{const im=new ImageClass();e.cancel=()=>{im.onload=null;im.onerror=null;im.removeAttribute?.('src');};im.onload=()=>{
  if(!cache.current(e)){cache.metrics.stale++;return;}try{const w=im.naturalWidth,h=im.naturalHeight,n=rgbaBytes(w,h);if(expected&&(w!==expected[0]||h!==expected[1]))throw Error('Asset dimensions mismatch');const value=prepare(im);if(!cache.complete(e,value,n))disposeRejected(value);}catch{cache.fail(e);}finally{im.onload=null;im.onerror=null;}
 };im.onerror=()=>cache.fail(e);im.src=url;}catch{cache.fail(e);}return e.state==='ready'?e.value:undefined;
}
export function createResourceRuntime(options={},deps={}){
 const limits={...DEFAULT_RESIDENCY,...options},changed=deps.changed??(()=>globalThis.MaxxiaEngine?.invalidatePresentation()),ImageClass=deps.ImageClass??globalThis.Image;
 let context=null,usedImages=new Set();const gpu=new Residency({budget:limits.creatureBytes,maxPending:limits.maxPending,changed,dispose:(v,lost)=>{if(v&&!lost&&!v.gl.isContextLost())v.gl.deleteTexture(v.texture);}}),images=new Residency({budget:limits.imageBytes,maxEntries:128,maxPending:limits.maxPending,changed});
 function resetGraphics(gl=null,lost=false){gpu.reset({lost});context=gl;}
 function creature(gl,atlas,url){if(!gl||gl.isContextLost()||!url)return undefined;if(context!==gl)resetGraphics(gl,!!context?.isContextLost());const size=rgbaBytes(atlas.width,atlas.height);return requestImage(gpu,atlas.setId,url,size,{ImageClass,expected:[atlas.width,atlas.height],prepare:im=>{if(gl.isContextLost()||context!==gl)throw Error('Stale graphics');const texture=gl.createTexture();if(!texture)throw Error('Texture allocation failed');try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);return {texture,gl,ready:true};}catch(e){if(!gl.isContextLost())gl.deleteTexture(texture);throw e;}},disposeRejected:v=>{if(!v.gl.isContextLost())v.gl.deleteTexture(v.texture);}});}
 function image(url){if(!url)return undefined;usedImages.add(url);images.pins.add(url);return requestImage(images,url,url,2*MiB,{ImageClass,prepare:im=>im});}
 function beginOverlay(){usedImages=new Set();}function endOverlay(){images.protect(usedImages);}
 function releaseView(){gpu.protect([]);for(const [k,e] of gpu.entries)if(e.state==='pending')gpu.drop(k);images.protect([]);usedImages.clear();}
 return Object.freeze({gpu,images,limits,creature,resetGraphics,image,beginOverlay,endOverlay,releaseView,shutdown(){resetGraphics();images.reset();},stats:()=>({creature:gpu.stats(),images:images.stats()})});
}
