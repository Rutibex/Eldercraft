// LT03 ephemeral RGB flood. Static sky and block light stay immutable.
// Each quantized moving emitter owns a bounded footprint in resident chunks;
// unchanged sources reuse it. On removal, only its old affected bricks mix
// again, so no delayed static-light trails or full-world relight.
import {lightColor} from './world-light.mjs';
const N=4096,dirs=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
const key=p=>p.join(','),read=(a,i)=>typeof a==='number'?a:a[i],coord=k=>k.split(',').map(Number);
const loc=p=>{const c=p.map(v=>Math.floor(v/16)),l=p.map((v,i)=>v-c[i]*16);return [key(c),l[0]+l[2]*16+l[1]*256]};
const rgb=(a,b,c)=>a|(b<<4)|(c<<8);
export const mixRGB=(a,b)=>rgb(Math.max(a&15,b&15),Math.max((a>>4)&15,(b>>4)&15),Math.max((a>>8)&15,(b>>8)&15));
const atten=(a,n)=>rgb(Math.max(0,(a&15)-n),Math.max(0,((a>>4)&15)-n),Math.max(0,((a>>8)&15)-n));
const near=(p,k)=>{const q=coord(k);return p.every((v,i)=>v>=q[i]*16-15&&v<q[i]*16+31)};
function footprint(field,p,col){
 const [k,i]=loc(p),origin=field.records.get(k);if(!origin||!col)return new Map();
 const arrays=new Map(),links=new Map(),queue=[];
 const block=(k)=>{let r=links.get(k);if(r)return r;const native=field.records.get(k);if(!native)return null;
  const a=new Uint16Array(N),queued=new Uint8Array(N),c=coord(k);r={k,a,queued,rules:native.rules,c,neighbors:dirs.map(d=>key(c.map((x,i)=>x+d[i])))};links.set(k,r);arrays.set(k,a);return r};
 const seed=block(k);seed.a[i]=col;seed.queued[i]=1;queue.push(seed,i);
 const send=(r,i,d,v,edge,delta)=>{
  const q=edge?block(r.neighbors[d]):r;if(!q)return;
  const j=edge?i-delta*15:i+delta,nr=read(q.rules,j),rr=read(r.rules,i);
  // An emitter embedded in opaque geometry may irradiate its open faces
  // but cannot carry other light through that geometry.
  if(!(nr&(1<<(d^1)))||!(rr&(1<<d))&&!(r===seed&&i===originIndex))return;
  const next=mixRGB(q.a[j],atten(v,Math.max(1,(nr>>6)&3)));if(next===q.a[j])return;
  q.a[j]=next;if(!q.queued[j]){q.queued[j]=1;queue.push(q,j)}
 };
 const originIndex=i;
 for(let h=0;h<queue.length;h+=2){const r=queue[h],i=queue[h+1],v=r.a[i];r.queued[i]=0;if(!v)continue;const x=i&15,z=(i>>4)&15,y=i>>8;
  send(r,i,0,v,x===0,-1);send(r,i,1,v,x===15,1);send(r,i,2,v,y===0,-256);send(r,i,3,v,y===15,256);send(r,i,4,v,z===0,-16);send(r,i,5,v,z===15,16);
 }
 for(const [k,a] of arrays)if(!a.some(Boolean))arrays.delete(k);
 return arrays;
}
export class DynamicLight{
 constructor(){this.sources=new Map();this.merged=new Map();this.changed=new Set();this.rebuilds=0;this.reuses=0;this.lastMs=0}
 update(entries,field,invalidated=[]){
  const t=performance.now(),wanted=new Map(),dirty=new Set();this.changed.clear();
  for(const [x,y,z,l,r=1,g=1,b=1] of entries.slice(0,24)){if(![x,y,z,l,r,g,b].every(Number.isFinite)||l<=0)continue;const p=[Math.floor(x),Math.floor(y),Math.floor(z)],k=key(p),col=lightColor(Math.min(15,l),[r,g,b]);wanted.set(k,{p,col:mixRGB(wanted.get(k)?.col??0,col)})}
  for(const [k,s] of this.sources)if(!wanted.has(k)){for(const q of s.foot.keys())dirty.add(q);this.sources.delete(k)}
  for(const [k,s] of wanted){const prev=this.sources.get(k);
   if(prev?.col===s.col&&!invalidated.some(q=>near(s.p,q))){this.reuses++;continue}
   if(prev)for(const q of prev.foot.keys())dirty.add(q);
   const foot=footprint(field,s.p,s.col);for(const q of foot.keys())dirty.add(q);
   this.sources.set(k,{...s,foot});this.rebuilds++;
  }
  for(const k of dirty){const next=new Uint16Array(N);let any=false;for(const s of this.sources.values()){const a=s.foot.get(k);if(!a)continue;for(let i=0;i<N;i++){const q=mixRGB(next[i],a[i]);next[i]=q;any||=q!==0}}
   const old=this.merged.get(k);if(any){if(!old||!next.every((v,i)=>v===old[i])){this.merged.set(k,next);this.changed.add(k)}}else if(old){this.merged.delete(k);this.changed.add(k)}
  }
  this.lastMs=performance.now()-t;return this.changed;
 }
 compose(row,k){const a=this.merged.get(k);if(!a)return typeof row.light==='number'?row.light:row.light.slice();
  const out=new Uint16Array(N);for(let i=0;i<N;i++){const v=read(row.light,i);out[i]=(v&15)|(mixRGB(v>>4,a[i])<<4)}return out.every(x=>x===out[0])?out[0]:out;
 }
 stats(){return {dynamicSources:this.sources.size,dynamicChunks:this.merged.size,dynamicRebuilds:this.rebuilds,dynamicReuses:this.reuses,dynamicMs:this.lastMs}}
}
