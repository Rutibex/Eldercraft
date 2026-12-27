// Each Y layer stores offsets in eighths. Corner order is NW, NE, SE, SW.
// Assign stable IDs independent of optional imported geometry and generation order.
import {hull,volume} from './geology.mjs';
export const START=7000,STEPS=8,STRIDE=9**4;
export const terrainId=id=>Number.isInteger(id)&&((id>=START&&id<START+8*STRIDE&&(id-START)%STRIDE!==0)||(id>=CROSS&&id<LIMIT));
export function encode(base,h){
 if(!Number.isInteger(base)||base<1||base>8||!Array.isArray(h)||h.length!==4||!Array.from(h).every(v=>Number.isInteger(v)&&v>=0&&v<=8))throw RangeError('Invalid terrain corners');
 const code=h.reduceRight((n,v)=>9*n+v,0);
 return code?START+(base-1)*STRIDE+code:0;
}
export function decode(id){
 if(!terrainId(id))throw RangeError('Unknown terrain state');
 if(id>=CROSS)return {base:1+Math.floor((id-CROSS)/slices.length),h:slices[(id-CROSS)%slices.length]};
 const n=id-START;
 return {base:1+Math.floor(n/STRIDE),h:[0,1,2,3].map(i=>Math.floor(n/9**i)%9)};
}
const corners=[[0,0],[1,0],[1,1],[0,1]];
// Connect the higher opposite pair. A saddle retains its ridge and a lone
// elevated corner never degenerates into an empty half of the cell.
const triangles=h=>h[0]+h[2]>=h[1]+h[3]?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]];
export function volumeOf(h){if(h.some(v=>v<0||v>8))return sliceParts(h).reduce((s,p)=>s+volume(p),0);return triangles(h).reduce((s,[a,b,c])=>s+h[a]+h[b]+h[c],0)/48}
export function terrainParts(h){
 if(h.some(v=>v<0||v>8))return sliceParts(h);
 return triangles(h).map(indices=>hull(indices.flatMap(i=>{
  const [x,z]=corners[i];return h[i]?[[x,0,z],[x,h[i]/8,z]]:[[x,0,z]];
 })));
}
export function elevation(h,x,z){
 if(!(x>=0&&x<=1&&z>=0&&z<=1))throw RangeError('Outside cell');
 const [a,b,c,d]=h;
 return (a+c>=b+d?(x>=z?a*(1-x)+b*(x-z)+c*z:a*(1-z)+c*x+d*(z-x)):
  x+z<=1?a*(1-x-z)+b*x+d*z:b*(1-z)+c*(x+z-1)+d*(1-x))/8;
}
export const plot=Object.freeze({x:1188,y:5,z:1211,width:11,depth:7});
export function preset(name){
 const {width:w,depth:d}=plot;
 if(!['Rolling','Ridge','Level'].includes(name))throw Error('Unknown elevation preset');
 return Array.from({length:d+1},(_,z)=>Array.from({length:w+1},(_,x)=>{
  if(!x||!z||x===w||z===d)return 0;
  const bump=(i,j)=>Math.max(0,8-Math.hypot(x-i,z-j)*2.1);
  return name==='Level'?4:Math.max(1,Math.round(name==='Ridge'?8-2*Math.abs(z-3)-Math.abs(x-5)*.48:Math.max(bump(3,3),bump(8,4))));
 }));
}
export function compileGrid(grid,base=1,origin=plot){
 if(!Array.isArray(grid)||grid.length<2||!Array.isArray(grid[0])||grid[0].length<2||!grid.every(row=>Array.isArray(row)&&row.length===grid[0].length))throw Error('Invalid elevation lattice');
 const cells=[];
 for(let z=0;z<grid.length-1;z++)for(let x=0;x<grid[0].length-1;x++){
  const id=encode(base,corners.map(([i,j])=>grid[z+j][x+i]));
  cells.push([origin.x+x,origin.y,origin.z+z,id]);
 }
 return cells;
}
// Reserve fixed codes for planes spanning a metre boundary. A slice carries
// the ORIGINAL four heights relative to its own floor, including negatives.
export const CROSS=START+8*STRIDE+1;
const slices=[],codes=new Map();
for(let i=0;i<7**4;i++){
 const h=[0,1,2,3].map(j=>(Math.floor(i/7**j)%7-3)*2);
 const lo=Math.min(...h),hi=Math.max(...h);
 if(lo>=0||hi<=0||hi-lo>6)continue;
 for(const offset of [0,8]){
  const row=h.map(v=>v+offset);
  codes.set(row.join(','),slices.length);slices.push(Object.freeze(row));
 }
}
export const LIMIT=CROSS+8*slices.length;
export function layerId(base,h){
 if(Math.max(...h)<=0)return 0;
 if(Math.min(...h)>=8)return encode(base,[8,8,8,8]);
 if(h.every(v=>v>=0&&v<=8))return encode(base,h);
 const code=codes.get(h.join(','));
 if(code===undefined)throw Error('Use quarter-metre heights at layer crossings and keep each cell within a 75 cm rise.');
 return CROSS+(base-1)*slices.length+code;
}
export function compileSurface(grid,base,origin=plot){
 if(!Number.isInteger(base)||base<1||base>8||!Array.isArray(grid)||grid.length<2||grid[0]?.length<2||
  !grid.every(r=>Array.isArray(r)&&r.length===grid[0].length&&r.every(h=>Number.isInteger(h)&&h>=0&&h<=18)))throw Error('Invalid surface grid');
 const cells=[];
 for(let j=0;j<grid.length-1;j++)for(let i=0;i<grid[0].length-1;i++){
  const heights=corners.map(([u,v])=>grid[j+v][i+u]);
  for(let y=0;y<3;y++){
   const id=layerId(base,heights.map(h=>h-y*8));
   if(id)cells.push([origin.x+i,origin.y+y,origin.z+j,id]);
  }
 }
 return cells;
}
// Intersect the convex solid below each triangular plane with the unit layer.
// Extreme points are end vertices and crossings along the three edges.
function sliceParts(h){
 const parts=[];
 for(const ids of triangles(h)){
  if(ids.every(i=>h[i]<=0))continue;
  const vertices=[];
  for(let k=0;k<3;k++){
   const i=ids[k],j=ids[(k+1)%3],[x,z]=corners[i],[X,Z]=corners[j];
   if(h[i]>=0)vertices.push([x,0,z]);
   if(h[i]>0)vertices.push([x,Math.min(1,h[i]/8),z]);
   for(const level of [0,8])if((h[i]-level)*(h[j]-level)<0){
    const t=(level-h[i])/(h[j]-h[i]);
    vertices.push([x+t*(X-x),level/8,z+t*(Z-z)]);
   }
  }
  parts.push(hull(vertices));
 }
 return parts;
}
export function highland(name){
 if(!['Summit','Saddle','Spine'].includes(name))throw Error('Unknown highland');
 const {width:w,depth:d}=plot;
 return Array.from({length:d+1},(_,z)=>Array.from({length:w+1},(_,x)=>{
  const rim=Math.min(x,w-x,z,d-z);
  if(!rim)return 0;
  const mound=(cx,cz)=>Math.round(9-2.1*Math.hypot(cx-x,cz-z));
  const n=name==='Summit'?mound(5,3):name==='Saddle'?Math.max(mound(3,3),mound(8,4)):3*rim;
  return 2*Math.max(1,Math.min(3*rim,n));
 }));
}
// Moving one corner can pull its neighbours along to preserve walkable transitions.
export function sculpt(grid,x,z,delta){
 const max=6*Math.min(x,plot.width-x,z,plot.depth-z);
 const value=Math.min(max,Math.max(2,grid[z][x]+delta*2));
 return grid.map((row,j)=>row.map((h,i)=>{
  if(!h)return 0;
  const range=6*Math.max(Math.abs(x-i),Math.abs(z-j));
  return Math.max(value-range,Math.min(h,value+range));
 }));
}
export function readPlot(world){
 const {x,y,z,width:w,depth:d}=plot;
 const grid=Array.from({length:d+1},()=>Array(w+1).fill(null));
 let empty=0,base=0;
 const mismatch=()=>{throw Error('Edited or excavated terrain. Existing changes were preserved.')};
 for(let j=0;j<d;j++)for(let i=0;i<w;i++){
  const ids=[0,1,2].map(k=>world.getBlock(x+i,y+k,z+j));
  if(!ids[0]){if(ids.some(terrainId))mismatch();empty++;continue}
  if(!terrainId(ids[0]))throw Error('The plot is occupied. Existing blocks were preserved.');
  const heights=[0,0,0,0];
  for(const id of ids){
   if(!terrainId(id))continue;
   const cell=decode(id);
   if(base&&base!==cell.base)mismatch();
   base=cell.base;
   cell.h.forEach((v,k)=>heights[k]+=Math.max(0,Math.min(8,v)));
  }
  for(let k=0;k<3;k++){
   const expected=layerId(base,heights.map(v=>v-8*k));
   if(expected!==ids[k]&&(expected||terrainId(ids[k])))mismatch();
  }
  corners.forEach(([u,v],k)=>{
   const a=i+u,b=j+v,old=grid[b][a],value=heights[k];
   if(value>18||(old!==null&&old!==value)||((!a||!b||a===w||b===d)&&value!==0))mismatch();
   grid[b][a]=value;
  });
 }
 if(empty&&base)mismatch();
 return {grid:base?grid:null,base:base||1};
}
