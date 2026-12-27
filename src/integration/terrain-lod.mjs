// OPT09: immutable, certified dry terrain exterior proxies. Never a collision provider.
// All face records are exact unions of original integer voxel faces, not sampled heights.
export const LOD_PATCH=Object.freeze({x:-1280,z:-1280,size:512});
export const LOD_LIMITS=Object.freeze({entries:256,bytes:24*1024*1024,uploads:2,uploadBytes:512*1024,outer:128,inner:40});
export const tileKey=(x,z,n)=>`${x},${z},${n}`;
const gridWidth=LOD_PATCH.size+2;
const gridIndex=(x,z)=>2*((z-LOD_PATCH.z+1)*gridWidth+x-LOD_PATCH.x+1);
export const column=(grid,x,z)=>{const i=gridIndex(x,z);return [grid[i],grid[i+1]]};
function rect(out,axis,sign,layer,p,u,v,w,h){if([p,u,v,w,h].some(n=>!Number.isInteger(n)||n<0||n>255)||!w||!h)throw Error('LOD rectangle range');out.push(axis,sign>0?1:0,layer,p,u,v,w,h)}
// Axis/UV orientation matches cubeMeshChunk. Each rect repeats the material texture.
export function makeTile(grid,x,z,n){
 const height=new Uint8Array(n*n),mat=new Uint8Array(n*n);let ymin=256,ymax=0;const keys=new Set(),out=[];
 for(let dz=0;dz<n;dz++)for(let dx=0;dx<n;dx++){
  const [h,m]=column(grid,x+dx,z+dz);height[dx+n*dz]=h;mat[dx+n*dz]=m;ymin=Math.min(ymin,h);ymax=Math.max(ymax,h);keys.add(`${Math.floor((x+dx)/16)},${Math.floor((h-1)/16)},${Math.floor((z+dz)/16)}`);
 }
 // Greedy top rectangles, with z then x UV orientation (axis=1).
 const used=new Uint8Array(n*n);
 for(let dz=0;dz<n;dz++)for(let dx=0;dx<n;dx++){
  const i=dx+n*dz;if(used[i])continue;const h=height[i],m=mat[i];let w=1,d=1;
  while(dx+w<n&&!used[i+w]&&height[i+w]===h&&mat[i+w]===m)w++;
  outer:while(dz+d<n){for(let j=0;j<w;j++){const k=i+j+n*d;if(used[k]||height[k]!==h||mat[k]!==m)break outer;}d++;}
  for(let j=0;j<d;j++)used.fill(1,i+n*j,i+n*j+w);
  rect(out,1,1,m,h,dz,dx,d,w);
 }
 // Exposed vertical faces against actual neighboring columns (including halo).
 // Group consecutive tangential cells with identical vertical span/material.
 for(const axis of [0,2])for(const sign of [-1,1])for(let normal=0;normal<n;normal++){
  const strips=new Map();
  for(let t=0;t<n;t++){
   const dx=axis===0?normal:t,dz=axis===0?t:normal,xx=x+dx,zz=z+dz,[h,m]=column(grid,xx,zz),[nh]=column(grid,xx+(axis===0?sign:0),zz+(axis===2?sign:0));
   if(nh>=h)continue;ymin=Math.min(ymin,nh);
   for(let yy=nh;yy<h;){const layer=yy===h-1?(m===1?25:m):yy>=h-4?2:7;let end=yy+1;while(end<h&&(end===h-1?(m===1?25:m):end>=h-4?2:7)===layer)end++;
    const k=`${layer},${yy},${end}`,a=strips.get(k)??[];a.push(t);strips.set(k,a);
    for(let q=Math.floor(yy/16);q<=Math.floor((end-1)/16);q++)keys.add(`${Math.floor(xx/16)},${q},${Math.floor(zz/16)}`);yy=end;
   }
  }
  for(const [k,ts] of strips){const [layer,lo,hi]=k.split(',').map(Number);for(let j=0;j<ts.length;){let end=j+1;while(end<ts.length&&ts[end]===ts[end-1]+1)end++;const len=end-j,p=normal+(sign>0?1:0);if(axis===0)rect(out,axis,sign,layer,p,lo,ts[j],hi-lo,len);else rect(out,axis,sign,layer,p,ts[j],lo,len,hi-lo);j=end;}}
 }
 return {key:tileKey(x,z,n),x,z,n,ymin,ymax,required:[...keys].sort(),records:Uint8Array.from(out)};
}
export function decodeTile(tile,bytes){
 const a=bytes.subarray(tile.offset,tile.offset+tile.length);if(a.length!==tile.length||a.length%8)throw Error('LOD tile bounds');const v=new Float32Array(a.length/8*36),i=new Uint32Array(a.length/8*6);let vi=0,ii=0;
 for(let q=0;q<a.length;q+=8){const [d,s,layer,p,u,w0,w,h]=a.subarray(q,q+8),sign=s?1:-1,du=(d+1)%3,dv=(d+2)%3,base=vi/9;if(d>2||s>1||![1,2,7,15,25].includes(layer)||!w||!h||p>(d===1?255:tile.n)||u+w>(du===1?255:tile.n)||w0+h>(dv===1?255:tile.n))throw Error('LOD face invalid');
  for(const [A,B] of [[0,0],[w,0],[w,h],[0,h]]){const pos=[0,0,0],normal=[0,0,0];pos[d]=p;pos[du]=u+A;pos[dv]=w0+B;normal[d]=sign;v.set([...pos,...normal,A,B,layer],vi);vi+=9;}
  i.set(sign>0?[base,base+1,base+2,base,base+2,base+3]:[base,base+2,base+1,base,base+3,base+2],ii);ii+=6;
 }
 return {key:'lod:'+tile.key,origin:[tile.x,0,tile.z],revision:0,opaque:{vertices:v,indices:i,quads:i.length/6},transparent:{vertices:new Float32Array(),indices:new Uint32Array(),quads:0},exposed:i.length/6};
}
const distance=(x,z,n,ax,az)=>Math.hypot(Math.max(x-ax,0,ax-x-n),Math.max(z-az,0,az-z-n));
export function planTiles(tiles,eye,range,previous=null,inner=LOD_LIMITS.inner){
 // A 2m dead band prevents repeated tile swapping on anchor boundaries. The
 // coverage radius includes the maximum anchor drift and the projection's far plane.
 const ax=previous&&Math.abs(eye[0]-previous.ax)<=10?previous.ax:Math.floor(eye[0]/16)*16+8,az=previous&&Math.abs(eye[2]-previous.az)<=10?previous.az:Math.floor(eye[2]/16)*16+8;
 const reach=range+28+15,{x,z,size}=LOD_PATCH;if(ax-reach<x||az-reach<z||ax+reach>x+size||az+reach>z+size)return null;
 if(previous?.ax===ax&&previous.az===az&&previous.range===range&&previous.inner===inner)return previous;
 const near=[],far=[],covered=new Set();
 function visit(X,Z,n){const d=distance(X,Z,n,ax,az);if(d>reach)return;const t=tiles.get(tileKey(X,Z,n));if(!t)throw Error('LOD tile unavailable');if(n>16&&(d<inner+(n===64?64:24))){const half=n/2;for(const dz of [0,half])for(const dx of [0,half])visit(X+dx,Z+dz,half);return;}
  if(n===16&&d<inner){near.push(t);return;}far.push(t);for(let cz=Z/16;cz<(Z+n)/16;cz++)for(let cx=X/16;cx<(X+n)/16;cx++)covered.add(`${cx},${cz}`);
 }
 for(let Z=z;Z<z+size;Z+=64)for(let X=x;X<x+size;X+=64)visit(X,Z,64);
 return {ax,az,range,inner,near,far,covered};
}
export function validateLod(manifest,bytes){
 if(manifest.format!=='maxxia-dry-exterior-lod-1'||JSON.stringify(manifest.patch)!==JSON.stringify(LOD_PATCH)||manifest.bytes!==bytes.length||manifest.gridBytes!==gridWidth*gridWidth*2||bytes.length>16*1024*1024||!Array.isArray(manifest.tiles)||manifest.tiles.length!==1344)throw Error('Invalid terrain LOD manifest');
 for(let i=0;i<manifest.gridBytes;i+=2)if(bytes[i]<1||bytes[i]>250||![1,15].includes(bytes[i+1]))throw Error('Uncertified LOD column');
 let offset=manifest.gridBytes;const map=new Map();for(const t of manifest.tiles){if(![16,32,64].includes(t.n)||t.x%t.n||t.z%t.n||t.x<LOD_PATCH.x||t.z<LOD_PATCH.z||t.x+t.n>LOD_PATCH.x+LOD_PATCH.size||t.z+t.n>LOD_PATCH.z+LOD_PATCH.size||t.key!==tileKey(t.x,t.z,t.n)||map.has(t.key)||t.offset!==offset||!Number.isInteger(t.length)||t.length<8||t.length%8||offset+t.length>bytes.length||!Number.isInteger(t.ymin)||!Number.isInteger(t.ymax)||t.ymin<1||t.ymax>250||t.ymax<t.ymin||!Array.isArray(t.required)||t.required.length>512||t.required.some(k=>!/^[-]?\d+,[-]?\d+,[-]?\d+$/.test(k)))throw Error('Invalid LOD tile');offset+=t.length;map.set(t.key,t);}
 if(offset!==bytes.length)throw Error('Trailing LOD data');return {tiles:map,bytes,grid:bytes.subarray(0,manifest.gridBytes)};
}
export async function fetchLod(manifestHash,{fetcher=fetch,cryptoImpl=crypto,signal}={}){const hash=async bytes=>Array.from(new Uint8Array(await cryptoImpl.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');const load=async(n,limit)=>{const timeout=typeof AbortSignal.timeout==='function'?AbortSignal.timeout(5000):null,active=timeout&&signal&&typeof AbortSignal.any==='function'?AbortSignal.any([signal,timeout]):signal??timeout;const r=await fetcher('world/lod/'+n,{signal:active});if(!r.ok)throw Error('LOD '+n+' unavailable');const advertised=Number(r.headers?.get?.('content-length'));if(advertised>limit)throw Error('LOD file exceeds limit');if(r.body?.getReader){const reader=r.body.getReader(),parts=[];let bytes=0;try{while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>limit)throw Error('LOD file exceeds limit');parts.push(value);}const out=new Uint8Array(bytes);let at=0;for(const p of parts){out.set(p,at);at+=p.byteLength;}return out;}catch(e){await reader.cancel().catch(()=>{});throw e;}finally{reader.releaseLock();}}const a=new Uint8Array(await r.arrayBuffer());if(a.length>limit)throw Error('LOD file exceeds limit');return a};const raw=await load('manifest.json',2*1024*1024);if(await hash(raw)!==manifestHash)throw Error('LOD manifest integrity');const m=JSON.parse(new TextDecoder().decode(raw)),bytes=await load('exterior.bin',16*1024*1024);if(await hash(bytes)!==m.sha256)throw Error('LOD payload integrity');return validateLod(m,bytes);}
