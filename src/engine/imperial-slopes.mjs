// Recover the original signed four-corner plane for steep IW03 terrain.
// Stored 16-bit IDs remain unchanged; older encodings clamped each layer
// separately, which moved intersections and even flipped saddle diagonals.
// Only untouched, genuine heightfield cells get the contextual correction.
import {encode,terrainId,START,CROSS,STRIDE} from '../environment/elevation.mjs';
const clamp=v=>Math.max(0,Math.min(8,v));
// A clamped encoding must contain at least one 0/8 corner. Exact legacy
// crossing states cannot be candidates and are skipped before tile lookup.
export function maybeClampedSlope(id){if(id<START||id>=CROSS||!terrainId(id))return false;let n=(id-START)%STRIDE;for(let i=0;i<4;i++){const c=n%9;if(c===0||c===8)return true;n=Math.floor(n/9)}return false}
export const slopeKey=(x,y,z)=>(x+1)+18*((z+1)+18*(y+1));
export function slopeTile(tile){
 if(!tile)return null;if(tile.steep!==undefined)return tile.steep;
 const cells=new Uint8Array(256);let count=0;
 for(let z=0;z<16;z++)for(let x=0;x<16;x++){const n=x+17*z,h=[tile.v[n],tile.v[n+1],tile.v[n+18],tile.v[n+17]];if(Math.max(...h)-Math.min(...h)>6||h.some(v=>v%2!==0)&&Math.floor(Math.min(...h)/8)!==Math.floor(Math.max(...h)/8)){cells[x+16*z]=1;count++}}
 tile.steep=count?{v:tile.v,materials:tile.materials,cells,count,lo:tile.lo,hi:tile.hi}:null;return tile.steep;
}
export function exactSlopeProfile(tile,x,y,z,id){
 if(!tile?.cells[x+16*z]||!maybeClampedSlope(id))return null;
 const road=tile.roadHeights?.get(x+16*z);if(road){const h=road.map(v=>v-y*8),lo=Math.min(...h),hi=Math.max(...h);if(hi>0&&lo<8&&(lo<0||hi>8)&&id===encode(4,h.map(clamp)))return h}
 const n=x+17*z,off=y*8,h=[tile.v[n]-off,tile.v[n+1]-off,tile.v[n+18]-off,tile.v[n+17]-off],lo=Math.min(...h),hi=Math.max(...h);
 // Full and empty cubes are already correct. So are single-layer slopes.
 if(hi<=0||lo>=8||lo>=0&&hi<=8)return null;
 const base=tile.materials[x+16*z];if(id!==encode(base,h.map(clamp)))return null;
 return h
}
// Compact records in the relative 18³ halo coordinate domain. For each
// neighbor only its actual shared face is included, just like the native halo.
export function slopeHalo(chunks,offsets,readTile,patches,center){
 const rows=[];
 for(let i=0;i<chunks.length;i++){
  const [dx,dy,dz]=offsets[i],cx=center[0]+dx,cy=center[1]+dy,cz=center[2]+dz;
  const s=chunks[i];if(s.uniform!==null&&!maybeClampedSlope(s.uniform))continue;
  const t=readTile(cx,cz);if(!t||cy*16>=t.hi||(cy+1)*16<=t.lo)continue;
  const patch=patches.get(s.key),edge=i%2?15:0,side=i!==0,N=side?256:4096;
  for(let k=0;k<N;k++){
   const id=s.uniform??s.data[k];if(!maybeClampedSlope(id))continue;
   let x,y,z;
   if(!side){x=k&15;z=(k>>4)&15;y=k>>8}
   else {const a=k&15,b=k>>4;if(i<=2){x=edge;z=a;y=b}else if(i<=4){x=a;y=edge;z=b}else{x=a;y=b;z=edge}}
   if(!t.cells[x+16*z]||patch?.has(x+16*(z+16*y)))continue;
   const h=exactSlopeProfile(t,x,cy*16+y,z,id);if(h)rows.push(slopeKey(x+dx*16,y+dy*16,z+dz*16),...h);
  }
 }
 return rows.length?new Int16Array(rows):null
}
