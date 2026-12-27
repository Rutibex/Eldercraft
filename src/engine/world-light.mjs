// LT02: native derived light: sky plus three independent 4-bit emitter channels.
// No camera position in the solve. Neighbor border updates converge because
// every non-vertical propagation edge costs at least one level.
const N=4096,S=16,D=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]], ALL=63;
const idx=(x,y,z)=>x+16*z+256*y;
const xyz=i=>[i&15,i>>8,(i>>4)&15];
const key=p=>p.join(',');
const coord=k=>k.split(',').map(Number);
const around=(p,d)=>p.map((v,i)=>v+D[d][i]);
const faceIndex=(d,a,b,opposite=false)=>{const axis=d>>1,e=((d&1)^Number(opposite))*15;return axis===0?idx(e,b,a):axis===1?idx(a,e,b):idx(a,b,e)};
const rgbPack=(r,g,b)=>(r&15)|((g&15)<<4)|((b&15)<<8);
export const colorChannels=c=>[c&15,(c>>4)&15,(c>>8)&15];
export const maxColor=c=>Math.max(c&15,(c>>4)&15,(c>>8)&15);
export const lightColor=(level,tint=[1,1,1])=>rgbPack(...tint.map(v=>Math.max(0,Math.min(15,Math.round(level*v)))));
const maxRGB=(a,b)=>rgbPack(Math.max(a&15,b&15),Math.max((a>>4)&15,(b>>4)&15),Math.max((a>>8)&15,(b>>8)&15));
const packed=(s,b)=>(s&15)|((b&4095)<<4);
const compare=(a,b)=>Math.max(a&15,b&15)|(maxRGB(a>>4,b>>4)<<4);
const atten=(a,c)=>packed(Math.max(0,(a&15)-c),rgbPack(Math.max(0,((a>>4)&15)-c),Math.max(0,((a>>8)&15)-c),Math.max(0,((a>>12)&15)-c)));
export const lightRule=(faces=ALL,loss=1,skyLoss=0,emission=0,occlusion=faces===0?15:0)=>faces|(loss<<6)|(skyLoss<<8)|((Array.isArray(emission)?rgbPack(...emission):rgbPack(emission,emission,emission))<<10)|(occlusion<<22);
export const AIR=lightRule(),BLOCK=lightRule(0,3,3);
const faces=r=>r&63,loss=r=>(r>>6)&3,skyLoss=r=>(r>>8)&3,emit=r=>(r>>10)&4095,occlusion=r=>(r>>22)&15;
export function decodeLight(n,occ=0){const rgb=colorChannels(n>>4),artificial=maxColor(n>>4);return {sky:n&15,artificial,packed:(n&15)|(artificial<<4),rgb,occlusion:occ}}
const pass=(a,b,d)=>(a&(1<<d))&&(b&(1<<(d^1)));
const read=(a,i)=>typeof a==='number'?a:a[i];
const same=(a,b)=>a===b||typeof a!=='number'&&typeof b!=='number'&&a.every((v,i)=>v===b[i]);
const compact=a=>a.every(v=>v===a[0])?a[0]:a;
// Sample real convex shape boundaries. Conservative at a fully closed face.
// Closed thin doors/hatches are handled explicitly by the adapter: a one-cell
// scalar field cannot represent two independently lit halves of a closed door.
export function shapeLightRule(parts,volume){
 if(volume>=.99999)return BLOCK;
 let mask=0;
 for(let d=0;d<6;d++){
  const axis=d>>1,u=(axis+1)%3,v=(axis+2)%3;let opening=0;
  for(let b=0;b<4;b++)for(let a=0;a<4;a++){
   const p=[0,0,0];p[axis]=d&1?.9999:.0001;p[u]=(a+.5)/4;p[v]=(b+.5)/4;
   if(!parts.some(part=>part.planes.every(({normal,plane})=>normal[0]*p[0]+normal[1]*p[1]+normal[2]*p[2]<=plane+1e-7)))opening++;
  }
  if(opening)mask|=1<<d;
 }
 return lightRule(mask,volume>.65?3:volume>.25?2:1,volume>.45?2:1,0,Math.min(15,Math.round(volume*15)));
}
// Direct sunlight is determined by actual upper columns, not by resident
// neighbor state. Scan downward from the true world top, stopping at zero.
export function directPass(rules,incoming,store=true){
 const beam=incoming.slice(),seeds=store?new Uint16Array(N):null;
 if(typeof rules==='number'&&(rules===AIR||rules===BLOCK)){
  if(rules===BLOCK){beam.fill(0);return {beam,seeds:0};}
  if(!store)return {beam,seeds:0};
  if(beam.every(v=>v===beam[0]))return {beam,seeds:beam[0]};
  for(let y=0;y<16;y++)seeds.set(beam,y*256);
  return {beam,seeds};
 }
 for(let j=0;j<256;j++){
  let sky=beam[j];
  for(let y=15;y>=0;y--){
   const i=j+256*y,r=read(rules,i);
   sky=faces(r)&8?Math.max(0,sky-skyLoss(r)):0;
   if(store)seeds[i]=packed(sky,emit(r));
   if(!(faces(r)&4))sky=0;
  }
  beam[j]=sky;
 }
 return {beam,seeds:store?compact(seeds):0};
}
// Solve a complete chunk from direct/source seeds plus true neighbor faces.
export function solveChunk(rules,seed,neighbors){
 if(typeof rules==='number'&&faces(rules)===0)return seed;
 const a=typeof seed==='number'?new Uint16Array(N).fill(seed):seed.slice();
 for(let d=0;d<6;d++){
  const n=neighbors[d];if(!n)continue;
  for(let b=0;b<16;b++)for(let c=0;c<16;c++){
   const i=faceIndex(d,c,b),j=faceIndex(d,c,b,true),r=read(rules,i),nr=read(n.rules,j);
   if(pass(r,nr,d))a[i]=compare(a[i],atten(read(n.light,j),loss(r)));else if(emit(nr)&&(faces(r)&(1<<d)))a[i]=compare(a[i],atten(packed(0,emit(nr)),loss(r)));
  }
 }
 // Uniform air (the overwhelming majority of above-ground cells) requires
 // no flood when all inputs already equal their common seed.
 if(a.every(v=>v===a[0]))return a[0];
 const q=new Uint16Array(N),inQ=new Uint8Array(N);let head=0,tail=0,count=0;
 const push=i=>{if(!inQ[i]){q[tail]=i;tail=(tail+1)&4095;count++;inQ[i]=1}};
 // Only lit cells with something to propagate. A packed comparison is not a
 // brightness comparison: compare() takes the maximum of each nibble.
 const send=(i,j,d,v,r)=>{const nr=read(rules,j);if(!pass(r,nr,d)){if(!emit(r)||!(faces(nr)&(1<<(d^1))))return;v=packed(0,emit(r))}const n=compare(a[j],atten(v,loss(nr)));if(n!==a[j]){a[j]=n;push(j)}};
 for(let i=0;i<N;i++){const v=a[i];if(!v)continue;const r=read(rules,i);if(!faces(r)&&!emit(r))continue;
  if((i&15)>0)send(i,i-1,0,v,r);if((i&15)<15)send(i,i+1,1,v,r);
  if(i>=256)send(i,i-256,2,v,r);if(i<3840)send(i,i+256,3,v,r);
  if(((i>>4)&15)>0)send(i,i-16,4,v,r);if(((i>>4)&15)<15)send(i,i+16,5,v,r);
 }
 while(count){const i=q[head];head=(head+1)&4095;count--;inQ[i]=0;const v=a[i],r=read(rules,i);
  if((i&15)>0)send(i,i-1,0,v,r);if((i&15)<15)send(i,i+1,1,v,r);
  if(i>=256)send(i,i-256,2,v,r);if(i<3840)send(i,i+256,3,v,r);
  if(((i>>4)&15)>0)send(i,i-16,4,v,r);if(((i>>4)&15)<15)send(i,i+16,5,v,r);
 }
 return compact(a);
}
function edgeChanged(a,b,d){for(let z=0;z<16;z++)for(let x=0;x<16;x++){const i=faceIndex(d,x,z);if(read(a,i)!==read(b,i))return true}return false}
export const lightBrightness=(packedLight,solar)=>Math.max(.07,Math.pow((packedLight&15)/15,1.35)*solar,Math.pow((packedLight>>4)/15,1.35));
export class WorldLight {
 constructor({snapshot,rule,minY=-128,maxY=384,limit=2048}){Object.assign(this,{snapshot,rule,minY,maxY,limit});this.records=new Map();this.columns=new Map();this.pending=new Set();this.dirty=new Set();this.desired=new Set();this.changed=new Set();this.serial=0;this.solved=0;this.created=0;this.lastMs=0;this.sourceOverrides=new Map();this.occluders=new Map();this.preparing=new Map();this.materialChanged=new Set();this.loadQueue=new Set();}
 rawMaterial(p){const s=this.snapshot(...p);if(s.uniform!==null)return this.rule(s.uniform);
  const a=new Uint32Array(N);let prev=-1,r=0;for(let i=0;i<N;i++){const v=s.data[i];if(v!==prev){r=this.rule(v);prev=v}a[i]=r}return compact(a);
 }
 material(p){const raw=this.rawMaterial(p),mask=this.occluders.get(key(p));if(!mask?.size)return raw;const a=typeof raw==='number'?new Uint32Array(N).fill(raw):raw;for(const i of mask)a[i]=BLOCK;return compact(a)}
 sourceRules(p,rules){const extra=this.sourceOverrides.get(key(p));if(!extra?.size)return rules;
  const a=typeof rules==='number'?new Uint32Array(N).fill(rules):rules.slice();
  for(const [i,p] of extra){const r=a[i],c=p&4095,v=p&4096?c:maxRGB(c,emit(r));a[i]=(r&~(4095<<10))|(v<<10)}
  return compact(a)
 }

 // Column cache stores incoming beam at each descending chunk boundary.
 // Once all beams are zero, all lower direct sunlight is known to be zero.
 direct(p,rules,deadline=Infinity){const k=p[0]+','+p[2],top=Math.ceil(this.maxY/16)-1;let c=this.columns.get(k);
  if(!c){c={next:top,beam:new Uint8Array(256).fill(15),incoming:new Map()};this.columns.set(k,c)}
  const y=p[1];
  while(c.next>y&&c.beam.some(Boolean)){
   const i=c.next;c.incoming.set(i,c.beam);c.beam=directPass(this.material([p[0],i,p[2]]),c.beam,false).beam;c.next--;if(performance.now()>deadline)return null;
  }
  if(c.next===y&&!c.incoming.has(y)){c.incoming.set(y,c.beam);c.beam=directPass(rules,c.beam,false).beam;c.next--;}
  const incoming=c.incoming.get(y)??new Uint8Array(256);
  return directPass(rules,incoming,true).seeds;
 }
 enqueue(k){if(this.records.has(k))this.pending.add(k)}
 admit(p,deadline=Infinity){const k=key(p);let rules=this.preparing.get(k);if(rules===undefined){rules=this.sourceRules(p,this.material(p));this.preparing.set(k,rules)}const seed=this.direct(p,rules,deadline);if(seed===null)return null;this.preparing.delete(k);const old=this.records.get(k);
  const opacity=typeof rules==='number'?occlusion(rules):compact(Uint8Array.from(rules,occlusion)),opacityChanged=old&&!same(old.opacity,opacity);
  const row={p,rules,seed,opacity,light:old?.light??seed,version:!old||opacityChanged?++this.serial:old.version};
  this.records.set(k,row);this.loadQueue.delete(k);if(!old||!same(old.rules,rules))this.materialChanged.add(k);this.pending.add(k);this.dirty.delete(k);if(!old){this.created++;this.changed.add(k)}else if(opacityChanged)this.changed.add(k);
  for(let d=0;d<6;d++)this.enqueue(key(around(p,d)));
  return row;
 }
 invalidate(keys){const tops=new Map();
  for(const k of keys){const p=coord(k),c=p[0]+','+p[2];tops.set(c,Math.max(tops.get(c)??-Infinity,p[1]));if(this.records.has(k))this.dirty.add(k);this.preparing.delete(k)}
  for(const [k,top] of tops){
   const c=this.columns.get(k);
   if(c&&c.next<top&&c.incoming.has(top)){c.beam=c.incoming.get(top);c.next=top;for(const y of c.incoming.keys())if(y<=top)c.incoming.delete(y)}
   else if(c&&c.next<top&&!c.incoming.has(top))this.columns.delete(k);
  }
  for(const [k,r] of this.records){const top=tops.get(r.p[0]+','+r.p[2]);if(top!==undefined&&r.p[1]<=top){this.dirty.add(k);this.preparing.delete(k)}}
 }
 invalidateChanges(rows){const skyKeys=new Set(),changed=new Set();
  for(const [x,y,z,id,old] of rows){const k=key([Math.floor(x/16),Math.floor(y/16),Math.floor(z/16)]),a=this.rule(id),b=this.rule(old);if(a===b)continue;changed.add(k);if((a&1023)!==(b&1023))skyKeys.add(k)}
  this.invalidate(skyKeys);for(const k of changed){if(this.records.has(k))this.dirty.add(k);this.preparing.delete(k)}
 }

 setSources(entries){const next=new Map();
  for(const [x,y,z,l,r=1,g=1,b=1,replace=false] of entries){
   if(![x,y,z,l,r,g,b].every(Number.isFinite)||l<=0)continue;
   const p=[Math.floor(x/16),Math.floor(y/16),Math.floor(z/16)],k=key(p),i=idx(Math.floor(x)-p[0]*16,Math.floor(y)-p[1]*16,Math.floor(z)-p[2]*16);
   if(!next.has(k))next.set(k,new Map());const m=next.get(k),old=m.get(i)??0,col=lightColor(Math.min(15,l),[r,g,b]);
   m.set(i,maxRGB(old&4095,col)|((replace||old&4096)?4096:0));
  }
  for(const k of new Set([...next.keys(),...this.sourceOverrides.keys()])){const a=next.get(k),b=this.sourceOverrides.get(k);if(a?.size!==b?.size||a&&[...a].some(([i,v])=>b?.get(i)!==v)){if(this.records.has(k))this.dirty.add(k);this.preparing.delete(k)}}
  this.sourceOverrides=next;
 }

 setOccluders(cells){
  const next=new Map();for(const [x,y,z] of cells){const p=[Math.floor(x/16),Math.floor(y/16),Math.floor(z/16)],k=key(p);let m=next.get(k);if(!m)next.set(k,m=new Set());m.add(idx(x-p[0]*16,y-p[1]*16,z-p[2]*16))}
  const dirty=[];for(const k of new Set([...next.keys(),...this.occluders.keys()])){const a=next.get(k),b=this.occluders.get(k);if(a?.size!==b?.size||a&&[...a].some(i=>!b?.has(i)))dirty.push(k)}
  this.occluders=next;if(dirty.length)this.invalidate(dirty);
 }
 select(list){this.desired=new Set(list.slice(0,this.limit).map(p=>typeof p==='string'?p:key(p)));
  for(const [k,r] of this.records)if(!this.desired.has(k)){this.records.delete(k);this.materialChanged.add(k);this.pending.delete(k);this.dirty.delete(k);this.changed.add(k);for(let d=0;d<6;d++)this.enqueue(key(around(r.p,d)))}
  for(const k of this.preparing.keys())if(!this.desired.has(k))this.preparing.delete(k);
  this.loadQueue=new Set([...this.desired].filter(k=>!this.records.has(k)));
  const cols=new Set([...this.desired].map(k=>{const p=coord(k);return p[0]+','+p[2]}));for(const k of this.columns.keys())if(!cols.has(k))this.columns.delete(k);
 }
 solve(k){const r=this.records.get(k);if(!r)return;const ns=D.map((_,d)=>this.records.get(key(around(r.p,d)))),old=r.light,next=solveChunk(r.rules,r.seed,ns);this.solved++;
  if(same(old,next))return;
  r.light=next;r.version=++this.serial;this.changed.add(k);
  for(let d=0;d<6;d++)if(edgeChanged(old,next,d))this.enqueue(key(around(r.p,d)));
 }
 step(ms=5,max=6){const t=performance.now();let work=0,added=0;
  // Retain the last published field during rebuild, and prioritize edits.
  while(work<max&&(work===0||performance.now()-t<ms)){
   const dirty=this.dirty.values().next().value;if(dirty!==undefined){this.admit(coord(dirty),t+ms);work++;continue;}
   const missing=added<2?this.loadQueue.values().next().value:undefined;
   if(missing!==undefined){this.admit(coord(missing),t+ms);added++;work++;continue;}
   if(!this.pending.size)break;const k=this.pending.values().next().value;this.pending.delete(k);this.solve(k);work++;
  }
  this.lastMs=performance.now()-t;return work;
 }
 settle(){let count=0;while(this.dirty.size||this.pending.size||this.records.size<this.desired.size){if(++count>20000)throw Error('lighting did not settle');this.step(Infinity,128)}return count}
 sample(x,y,z){const p=[Math.floor(x/16),Math.floor(y/16),Math.floor(z/16)],r=this.records.get(key(p));if(!r)return null;const n=read(r.light,idx(Math.floor(x)-16*p[0],Math.floor(y)-16*p[1],Math.floor(z)-16*p[2]));return decodeLight(n,read(r.opacity,idx(Math.floor(x)-16*p[0],Math.floor(y)-16*p[1],Math.floor(z)-16*p[2]))) }
 stats(){return {chunks:this.records.size,desired:this.desired.size,queued:this.pending.size+this.dirty.size+Math.max(0,this.desired.size-this.records.size),columns:this.columns.size,created:this.created,solves:this.solved,ms:this.lastMs,lightBytes:[...this.records.values()].reduce((a,r)=>a+(typeof r.light==='number'?2:r.light.byteLength)+(typeof r.opacity==='number'?1:r.opacity.byteLength),0)}}
}
