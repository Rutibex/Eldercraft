// IW03 natural water: continuous top surface, derived from the immutable
// drainage field and native terrain lattice. Original ID21 source cells and
// terrain save deltas remain authoritative for editing and bucket operations.
const E=1e-7;
const cornerIds=(x,z)=>[x+17*z,x+1+17*z,x+1+17*(z+1),x+17*(z+1)];
const corners=[[0,0],[1,0],[1,1],[0,1]];
const tris=h=>h[0]+h[2]>=h[1]+h[3]?[[0,2,1],[0,3,2]]:[[0,3,1],[1,3,2]];
// Preserve the same diagonal convention as the native elevation lattice.
export function waterCell(tile,x,z){
 const k=x+16*z;if(!tile.active[k])return null;
 const ids=cornerIds(x,z),bed=ids.map(i=>tile.bed[i]/8),h=ids.map(i=>tile.surface[i]);
 return {h,bed,triangles:tris(bed),depth:h.map((v,i)=>v-bed[i]),mask:ids.map(i=>tile.mask?.[i]??4),old:tile.source[k]}
}
// At a spill boundary (e.g. a lake shore against a different stream), a
// single triangle can contain two very different hydraulic levels. Never
// interpolate these into an uphill water wall. The lower wet pool owns the
// transition triangle, clipped against the real bed and shore distance.
function spillLevel(c,t){
 const levels=t.map(i=>c.h[i]);let gx=0,gz=0;for(let i=0;i<3;i++){const a=corners[t[i]],b=corners[t[(i+1)%3]],d=levels[(i+1)%3]-levels[i];if(a[1]===b[1])gx=d;if(a[0]===b[0])gz=d}if(Math.hypot(gx,gz)<=.32)return null;
 const wet=t.filter(i=>c.mask[i]>=0&&c.depth[i]>E).map(i=>c.h[i]);
 return wet.length?Math.min(...wet):Math.min(...levels)
}
export function waterPoint(tile,x,z,u,v){
 const c=waterCell(tile,x,z);if(!c)return null;
 const [a,b,d,e]=c.bed,first=a+d>=b+e,split=first?u>=v:u+v<=1,weights=first?(split?[1-u,u-v,v,0]:[1-v,0,u,v-u]):split?[1-u-v,u,0,v]:[0,1-v,u+v-1,1-u];
 let surface=0,bed=0,mask=0;for(let i=0;i<4;i++){surface+=c.h[i]*weights[i];bed+=c.bed[i]*weights[i];mask+=c.mask[i]*weights[i]}
 surface=spillLevel(c,c.triangles[split?0:1])??surface;
 return {surface,bed,depth:mask<0?0:surface-bed,old:c.old};
}
// Clip a convex polygon by a scalar linear half-space. Vertices are
// [x,y,z,depth]; depth is interpolated with the position.
export function clipWater(poly,fn){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],A=fn(a),B=fn(b);
  if(A>=0)out.push(a);if((A>=0)!==(B>=0)){const t=A/(A-B);out.push(a.map((v,k)=>v+(b[k]-v)*t))}
 }return out
}
export function waterTriangles(tile,x,z,yOffset=0){
 const c=waterCell(tile,x,z);if(!c||Math.max(...c.depth)<=E)return [];
 return c.triangles.map(t=>{const flat=spillLevel(c,t),v=t.map(i=>{const [a,b]=corners[i],h=flat??c.h[i];return [a,h-yOffset,b,h-c.bed[i],c.mask[i]]});return clipWater(clipWater(v,p=>p[4]),p=>p[3]-E)}).filter(p=>p.length>=3)
}
// Sheet clipping against native convex solids; leaves only actual open water.
// Half-space subtraction operates in the native block's own coordinates.
export function subtractWaterSolid(poly,parts){
 let pieces=[poly];
 for(const solid of parts){const next=[];for(const face of pieces){let rest=face;for(const plane of solid.planes){if(rest.length<3)break;const dist=p=>plane.plane-(plane.normal[0]*p[0]+plane.normal[1]*p[1]+plane.normal[2]*p[2]);const outside=clipWater(rest,p=>-dist(p)-E);if(outside.length>=3)next.push(outside);rest=clipWater(rest,p=>dist(p)+E)}}pieces=next;if(!pieces.length)break}
 return pieces
}
export function waterSurfaceTile(t,planner,cx,cz,edges){
 const surface=new Float32Array(289),active=new Uint8Array(256),mask=new Float32Array(289),bed=t.v,source=t.water;
 let min=Infinity,max=-Infinity,minSurface=Infinity,maxSurface=-Infinity,wet=0;
 for(let z=0;z<=16;z++)for(let x=0;x<=16;x++){
  const n=x+17*z;const p=planner.waterProfile(cx*16+x,cz*16+z,bed[n]/8);surface[n]=p.level;mask[n]=p.mask;
 }
 for(let z=0;z<16;z++)for(let x=0;x<16;x++){
  if(planner.streets?.at(cx*16+x,cz*16+z)||t.fluids&&t.fluids[x+16*z]!==21||t.ice?.[x+16*z])continue
  const ids=cornerIds(x,z),lo=Math.min(...ids.map(i=>bed[i]/8)),hi=Math.max(...ids.map(i=>surface[i]));
  if(ids.some(i=>surface[i]>bed[i]/8+E&&mask[i]>=0)||source[x+16*z]>lo+E){active[x+16*z]=1;wet++;min=Math.min(min,lo);max=Math.max(max,hi,source[x+16*z]);minSurface=Math.min(minSurface,...ids.map(i=>surface[i]));maxSurface=Math.max(maxSurface,hi)}
 }
 const tile={bed,surface,mask,source,active,min,max,minSurface,maxSurface,wet};
 for(let z=0;z<16;z++)for(let x=0;x<16;x++){
  const k=x+16*z;if(!active[k]||source[k]<=1)continue;const point=waterPoint(tile,x,z,.5,.5);
  if(point)source[k]=Math.min(source[k],Math.max(1,Math.floor((point.depth>E?point.surface:1)+1e-7)));
 }
 return tile;
}
