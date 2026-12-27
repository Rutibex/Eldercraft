// IW01 original world-generation kernel. No browser globals or mutable random stream.
// Horizontal coordinate domain is deliberately far beyond practical player travel.
// Keep world position as Number (double); never bit-truncate absolute coordinates.
import {encode,layerId,elevation} from '../environment/elevation.mjs';
export const IMPERIAL_GENERATOR='maxxia-imperial-1';
export const HORIZONTAL_LIMIT=2**40,MIN_Y=-256,MAX_Y=384,SEA=1;
export const IMPERIAL_SPAWN=Object.freeze([.5,10,.5]);
export const HERITAGE=Object.freeze({minX:1056,maxX:3072,minZ:512,maxZ:2048,blend:192});
export const isHeritage=(x,z)=>x>=HERITAGE.minX&&x<HERITAGE.maxX&&z>=HERITAGE.minZ&&z<HERITAGE.maxZ;
export const contains=(x,y,z)=>[x,y,z].every(Number.isFinite)&&x>=-HORIZONTAL_LIMIT&&x<HORIZONTAL_LIMIT&&z>=-HORIZONTAL_LIMIT&&z<HORIZONTAL_LIMIT&&y>=MIN_Y&&y<MAX_Y;
export const intersects=(cx,cy,cz)=>[cx,cy,cz].every(Number.isSafeInteger)&&cx*16<HORIZONTAL_LIMIT&&(cx+1)*16>-HORIZONTAL_LIMIT&&cz*16<HORIZONTAL_LIMIT&&(cz+1)*16>-HORIZONTAL_LIMIT&&cy*16<MAX_Y&&(cy+1)*16>MIN_Y;
const mix=h=>{h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return (h^(h>>>16))>>>0};
const u32=4294967296;
// Mix high AND low words of each signed lattice coordinate. No 2^32 repeating lattice.
export function coordinateHash(seed,x,z,salt=0){const xh=Math.floor(x/u32),zh=Math.floor(z/u32),xl=x-xh*u32,zl=z-zh*u32;return mix(mix(seed^salt)^mix(xl)^Math.imul(mix(xh),0x9e3779b1)^Math.imul(mix(zl),0x85ebca77)^Math.imul(mix(zh),0xc2b2ae3d))}
const smooth=t=>t*t*(3-2*t),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
export function noise(seed,x,z,scale,salt=0){const a=x/scale,b=z/scale,i=Math.floor(a),j=Math.floor(b),u=smooth(a-i),v=smooth(b-j),at=(i,j)=>coordinateHash(seed,i,j,salt)/u32*2-1;return lerp(lerp(at(i,j),at(i+1,j),u),lerp(at(i,j+1),at(i+1,j+1),u),v)}
// A calm centre + rolling plains, occasional hill country, and broad lowlands.
// Fine biome identity, hydrology and 3D mountain/cave systems belong to IW02/03.
export function terrainVertex(seed,x,z){
 const continental=noise(seed,x,z,2400,11),upland=smooth(clamp((noise(seed,x,z,860,47)+.3)/1.3,0,1));
 let h=13+19*continental+upland*(11+14*noise(seed,x,z,360,32))+6*noise(seed,x,z,165,17)+1.6*noise(seed,x,z,47,67)+.45*noise(seed,x,z,13,81);
 const d=Math.hypot(x,z),central=smooth(clamp((d-32)/128,0,1));h=lerp(10,h,central);
 // Keep all old authored test/market/island tiles unchanged. Their outer rim is sea
 // at -9m. Blend the new continuous terrain to that exact height at the district edge.
 const dx=Math.max(HERITAGE.minX-x,0,x-HERITAGE.maxX),dz=Math.max(HERITAGE.minZ-z,0,z-HERITAGE.maxZ),dist=Math.hypot(dx,dz);
 if(dist<HERITAGE.blend)h=lerp(-9,h,smooth(dist/HERITAGE.blend));
 return Math.round(clamp(h,-22,88)*4)/4;
}
export function heights(seed,x,z){return [terrainVertex(seed,x,z),terrainVertex(seed,x+1,z),terrainVertex(seed,x+1,z+1),terrainVertex(seed,x,z+1)]}
export function terrainHeight(seed,x,z){const a=Math.floor(x),b=Math.floor(z);return elevation(heights(seed,a,b).map(h=>h*8),x-a,z-b)}
export function terrainLabel(seed,x,z){if(Math.hypot(x,z)<160)return 'Malidor Heartlands · Capital reservation';return terrainHeight(seed,x,z)<SEA?'Heartlands · Lowlands':'Malidor Heartlands · Frontier'}
export function cameraRelative(origin,eye){return [origin[0]-eye[0],origin[1]-eye[1],origin[2]-eye[2]]}
// Cache shared corner heights per XZ tile; the vertical chunk cache already lives in VoxelWorld.
// Uniform rock/air/water avoid a full array. Surface/shore layers use native ME32 shapes.
export class ImperialTerrain{
 constructor(seed,{cacheLimit=128,legacyChunk=null}={}){this.seed=seed;this.cacheLimit=cacheLimit;this.legacyChunk=legacyChunk;this.tiles=new Map();this.hits=0;this.misses=0}
 clear(){this.tiles.clear()}
 stats(){return {columnTiles:this.tiles.size,imperialColumnBytes:this.tiles.size*289*2,imperialColumnHits:this.hits,imperialColumnMisses:this.misses}}
 tile(cx,cz){const k=cx+','+cz;let t=this.tiles.get(k);if(t){this.hits++;this.tiles.delete(k);this.tiles.set(k,t);return t}
  this.misses++;const v=new Int16Array(289);let lo=Infinity,hi=-Infinity;
  for(let z=0;z<=16;z++)for(let x=0;x<=16;x++){const y=terrainVertex(this.seed,cx*16+x,cz*16+z)*8;v[x+17*z]=y;lo=Math.min(y,lo);hi=Math.max(y,hi)}
  t={v,lo:lo/8,hi:hi/8};this.tiles.set(k,t);if(this.tiles.size>this.cacheLimit)this.tiles.delete(this.tiles.keys().next().value);return t
 }
 chunk(cx,cy,cz,I,registry){if(!intersects(cx,cy,cz))return I.air;
  if((this.planner?this.planner.isHeritage(cx*16,cz*16):isHeritage(cx*16,cz*16))&&this.legacyChunk)return this.legacyChunk(cx,cy,cz,I,registry);
  const y0=cy*16,y1=y0+16;
  if(y0>=(this.planner?148:88))return I.air;
  if(y1<=-26)return I.granite;
  const {v,lo,hi,materials}=this.tile(cx,cz);
  if(y0>=Math.max(hi,SEA))return I.air;
  if(y1<=lo-4)return I.granite;
  if(y0>=hi&&y1<=SEA)return I.water;
  const out=new Uint16Array(4096);
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
   const n=x+17*z,h=[v[n],v[n+1],v[n+18],v[n+17]],low=Math.min(...h),high=Math.max(...h);
   const material=materials?materials[x+16*z]:high<=SEA*8+12?I.sand:high-low>6?I.granite:high>=52*8?I.gravel:I.grass;
   for(let y=y0;y<Math.min(y1,Math.ceil(Math.max(high/8,SEA)));y++){
    let id=I.air;const off=y*8;
    if(off>=high)id=y<SEA?I.water:I.air;
    else if(off+8<=low)id=off+8===high?material:off<low-32?I.granite:material===I.grass?I.dirt:material;
    else {const a=h.map(k=>k-off);id=high-low<=6?layerId(material,a):encode(material,a.map(k=>clamp(k,0,8)))}
    out[x+16*(z+16*(y-y0))]=id
   }
  }
  return out
 }
}
