// IW02: atlas-anchored macro geography with a finite continental shelf.
// No global map allocation. No mutable RNG. Shared coarse lattice sampling is order independent.
import {coordinateHash,noise,ImperialTerrain,HERITAGE,isHeritage,SEA} from './imperial-terrain.mjs';
import {elevation} from '../environment/elevation.mjs';
export const IMPERIAL_02_GENERATOR='maxxia-imperial-2';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const row=(id,name,capital,x,z,color,tint,base,relief,ridge,heat,humidity,magic,soil,rock,shore,biomes)=>Object.freeze({id,name,capital,x,z,color,tint:Object.freeze(tint),base,relief,ridge,heat,humidity,magic,soil,rock,shore,biomes:Object.freeze(biomes)});
export const PROVINCES=Object.freeze([
 row('heartlands','Malidor Heartlands','Malidor',0,0,'#a4b95e',[1.05,1.11,.84],16,14,5,.58,.54,.25,1,7,3,['River meadows','Imperial grasslands','Oak uplands','Limestone foothills']),
 row('mycoria','Mycoria','Crowncap',-4550,2700,'#a568b5',[1.27,.88,1.48],18,19,7,.67,.91,.85,2,7,5,['Spore marsh','Mycelial heath','Giant-fungus groves','Fungal highlands']),
 row('gloamweald','Gloamweald','Silverveil',-4950,-450,'#3a7659',[.73,1.10,.87],21,23,11,.40,.81,.49,1,6,5,['Twilight fen','Ancient woodland','Rooted hills','Shadow cliffs']),
 row('rustlands','Rustlands','Wheelhold',4850,-500,'#b46b43',[1.38,.78,.55],23,27,19,.79,.17,.25,8,8,3,['Dry washes','Oxide scrub','Eroded mesas','Rust canyons']),
 row('ironspine','Ironspine Dominion','Anvilgate',-350,-3000,'#757578',[.91,.98,1.09],48,38,38,.27,.43,.22,4,6,4,['Forge valleys','Rocky foothills','Iron ridges','Alpine heights']),
 row('saurath','Saurath','Sunscale',-1550,3270,'#438649',[.76,1.15,.60],13,18,13,.91,.9,.35,1,7,5,['Reed deltas','Humid jungle','Karst hills','Jungle escarpments']),
 row('amber','Amber Hives','Resinheart',4620,2590,'#d2ad45',[1.37,1.05,.49],21,24,21,.83,.46,.72,3,8,3,['Amber flats','Honey dunes','Resin terraces','Hive spires']),
 row('sepulchral','Sepulchral Marches','Lastlight',-3730,-3330,'#947b8e',[.94,.81,1.02],16,13,12,.29,.44,.67,4,7,4,['Mourning marsh','Ashen moors','Barrow downs','Necropolis escarpments']),
 row('pale','Pale Crown','Hearthspire',-830,-5740,'#c9e1e9',[1.24,1.35,1.48],39,30,32,.05,.47,.38,7,6,4,['Ice coast','Tundra','Frost ridges','Glacial heights']),
 row('isles','Thousand Isles','Concordhaven',1320,5930,'#49aac0',[.92,1.15,1.17],5,20,8,.81,.77,.36,3,7,3,['Reef shallows','Salt strands','Tropical islands','Sea cliffs']),
 row('violet','Violet Crucible','Violet Bastion',1850,3280,'#8753b5',[1.29,.66,1.62],28,31,29,.53,.31,.98,4,6,5,['Mana pools','Glass barrens','Crystal ridges','Warped peaks']),
 row('aether','Aether Principalities','Aeriehold',4080,-3680,'#a1a8e7',[1.12,1.16,1.45],60,31,37,.30,.38,.91,7,7,4,['Windward valleys','Cloud moors','High plateaus','Skyward peaks'])
]);
export const PROFILE_BY_ID=Object.freeze(Object.fromEntries(PROVINCES.map(p=>[p.id,p])));
const STEP=48;
// IW02 keeps actual inhabited/test geometry, not the old rectangle of untouched
// ocean. Every original facility has a padded circular footprint. Kestrel's
// entire 540m terrain support, including caves, is inside the 590m reservation.
// Adjacent chunks share a sea-floor seam; a 120m skirt follows this union.
const HERITAGE_SITES=Object.freeze([[2200,1200,590],[1200,1200,126],[1504,1200,110],[1632,1200,110],[1504,1328,96],[1632,1328,96],[1504,1456,96],[1632,1456,106]]);
export function heritageDistance(x,z){let d=Infinity;for(const [a,b,r] of HERITAGE_SITES)d=Math.min(d,Math.hypot(x-a,z-b)-r);return d}
export function isProvinceHeritage(x,z){return heritageDistance(Math.floor(x/16)*16+8,Math.floor(z/16)*16+8)<=0}

const MAP_FIELDS=['base','relief','ridge','heat','humidity','magic'];
const rgb=(hex)=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
const COLORS=PROVINCES.map(p=>rgb(p.color));
function addDistribution(out,candidates,amount,band){
 if(amount<=0)return;
 candidates.sort((a,b)=>a.d-b.d||a.i-b.i);const min=candidates[0].d;
 let total=0;const weights=[];
 for(const c of candidates){const w=Math.max(0,1-(c.d-min)/band)**2;if(w<=0)break;weights.push([c.i,w]);total+=w}
 for(const [i,w] of weights)out[i]+=amount*w/total;
}
// IW05. North is -Z. A single atlas with seeded boundary distortion.
export function macroSample(seed,x,z,rich=false){
 const n=(scale,salt)=>noise(seed,x,z,scale,salt)
 const wx=x+330*n(1240,1001)+95*n(320,1003),wz=z+330*n(1240,1002)+95*n(320,1004)
 const weights=new Float64Array(PROVINCES.length),front=rich?smooth((Math.max(Math.abs(x),Math.abs(z))-7900)/1800):0
 addDistribution(weights,PROVINCES.map((p,i)=>({i,d:Math.hypot(wx-p.x,wz-p.z)-(i===0?2340:0)})),1-front,510)
 if(front>0){
  const size=2700,cx=Math.floor(wx/size),cz=Math.floor(wz/size),cells=[]
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Z=cz+j,a=coordinateHash(seed,X,Z,1041)/4294967296,b=coordinateHash(seed,X,Z,1042)/4294967296;cells.push({i:coordinateHash(seed,X,Z,1043)%PROVINCES.length,d:Math.hypot(wx-(X+.22+.56*a)*size,wz-(Z+.22+.56*b)*size)})}
  addDistribution(weights,cells,front,720)
 }
 const v={weights,front,base:0,relief:0,ridge:0,heat:0,humidity:0,magic:0,tint:[0,0,0],color:[0,0,0]};
 for(let i=0;i<PROVINCES.length;i++){const p=PROVINCES[i],w=weights[i];if(!w)continue;for(const f of MAP_FIELDS)v[f]+=p[f]*w;for(let j=0;j<3;j++){v.tint[j]+=w*p.tint[j];v.color[j]+=w*COLORS[i][j]}}
 // Mainland, southern island shelf, and a hard ocean margin inside 8 km.
 const mainland=1-Math.hypot(x/7340,(z+1040)/6270)
 const shelf=1-Math.hypot((x-150)/6050,(z-5930)/1620)
 const edge=(7650-Math.max(Math.abs(x),Math.abs(z)))/600
 v.coast=mix(Math.min(edge,Math.max(mainland*3,shelf*.88)+.31*n(990,1061)+.14*n(270,1062)+.052*n(92,1063)),.55+.88*n(5700,1063)+.28*n(1200,1064),front)
 v.heat=clamp(v.heat+.1*n(970,1071)+.12*clamp(z/6000,-1,1),0,1)
 v.humidity=clamp(v.humidity+.14*n(720,1072)+.08*(1-smooth(Math.abs(v.coast)/.48)),0,1)
 v.magic=clamp(v.magic+.07*noise(seed,x,z,550,1073),0,1);
 return v
}
function interpolate(a,b,c,d,u,v,f){return mix(mix(f(a),f(b),u),mix(f(d),f(c),u),v)}
export class ProvincePlanner{
 constructor(seed,{cacheLimit=1536,rich=false}={}){this.seed=seed;this.rich=rich;this.cacheLimit=cacheLimit;this.cache=new Map();this.cacheHits=0;this.cacheMisses=0}
 clear(){this.cache.clear()}
 isHeritage(x,z){return isProvinceHeritage(x,z)}
 grid(i,j){const k=i+','+j;let v=this.cache.get(k);if(v){this.cacheHits++;this.cache.delete(k);this.cache.set(k,v);return v}this.cacheMisses++;v=macroSample(this.seed,i*STEP,j*STEP,this.rich);this.cache.set(k,v);if(this.cache.size>this.cacheLimit)this.cache.delete(this.cache.keys().next().value);return v}
 sample(x,z){const i=Math.floor(x/STEP),j=Math.floor(z/STEP),u=x/STEP-i,v=z/STEP-j,a=this.grid(i,j),b=this.grid(i+1,j),c=this.grid(i+1,j+1),d=this.grid(i,j+1),get=f=>interpolate(a,b,c,d,u,v,f),out={weights:new Float64Array(PROVINCES.length)};
  for(const f of [...MAP_FIELDS,'front','coast'])out[f]=get(q=>q[f]);
  let best=0;
  for(let k=0;k<PROVINCES.length;k++){out.weights[k]=get(q=>q.weights[k]);if(out.weights[k]>out.weights[best])best=k}
  out.province=PROVINCES[best];out.tint=[0,1,2].map(k=>get(q=>q.tint[k]));out.color=[0,1,2].map(k=>get(q=>q.color[k]));return out
 }
 // Continuous broad relief + profile-weighted rolling, stepped, and ridged noise.
 // IW03 will add fully volumetric mountains, drainage networks and caves.
 vertex(x,z,macro=this.sample(x,z)){
  const n=(scale,salt)=>noise(this.seed,x,z,scale,salt);
  const hills=.56*n(420,1201)+.30*n(176,1202)+.14*n(58,1203),r=1-Math.abs(n(560,1221)),ridge=Math.max(0,r-.48)**2*4;
  const isles=macro.weights[9],violet=macro.weights[10],rust=macro.weights[3]+macro.weights[6];
  let h=macro.base+macro.relief*hills+macro.ridge*ridge+.65*n(19,1204);
  h=mix(h,Math.round(h/3)*3,rust*.13); // softened broad terraces
  h+=violet*4*n(95,1231);
  const islandH=2+19*n(260,1241)+12*n(115,1242)+4*n(44,1243);
  h=mix(h,islandH,isles*.94);
  // Keep a continuous ocean shelf outside continent and between frontier landmasses.
  const coast=smooth((macro.coast+.15)/.42);h=mix(-14+5*n(300,1250),h,coast);
  // Reserve all atlas capital anchor sites on dry ground; no buildings in IW02.
  if(macro.front<.5){for(const p of PROVINCES){const d=Math.hypot(x-p.x,z-p.z);if(d<100){const keep=1-smooth((d-24)/76),target=p.id==='heartlands'?10:p.id==='isles'?8:Math.max(8,p.base*.65);h=mix(h,target,keep)}}}
  // Exact heritage seam: IW01's old district ends in water at -9.
  const dist=Math.max(0,heritageDistance(x,z)-12);if(dist<120)h=mix(-9,h,smooth(dist/120));
  return Math.round(clamp(h,-24,148)*4)/4;
 }
 height(x,z){const a=Math.floor(x),b=Math.floor(z);if(x===a&&z===b)return this.vertex(x,z);return elevation([this.vertex(a,b),this.vertex(a+1,b),this.vertex(a+1,b+1),this.vertex(a,b+1)].map(h=>h*8),x-a,z-b)}
 // Fast map sample uses same underlying surface field at the sampled integer coordinate.
 geography(x,z){const macro=this.sample(x,z),h=this.height(x,z),p=macro.province,temp=clamp(macro.heat-Math.max(0,h-15)*.003,0,1),wet=clamp(macro.humidity+(h<5?.08:0),0,1),index=h<SEA?0:h<8?0:h>Math.max(55,p.base+26)?3:h>p.base+8?2:1;return {province:p.id,name:p.name,capital:p.capital,biome:h<SEA?'Open water':p.biomes[index],height:h,temperature:temp,humidity:wet,magic:macro.magic,weights:Array.from(macro.weights),color:macro.color,tint:macro.tint,frontier:macro.front>.5}}
 label(x,z){const q=this.geography(x,z);return q.name+' · '+q.biome}
 stats(){return {provinceSamples:this.cache.size,provinceSampleHits:this.cacheHits,provinceSampleMisses:this.cacheMisses}}
 // Use stable material dither in border zones, not per-chunk random picks.
 surface(x,z,high,low,macro=this.sample(x+.5,z+.5)){
  const r=coordinateHash(this.seed,Math.floor(x/3),Math.floor(z/3),1261)/4294967296;let acc=0,p=macro.province;for(let i=0;i<PROVINCES.length;i++){acc+=macro.weights[i];if(r<acc){p=PROVINCES[i];break}}
  if(high<=SEA*8+10)return p.shore;if(high-low>6||high>Math.max(54,p.base+23)*8)return p.rock;return p.soil
 }
}
export class ImperialProvinceTerrain extends ImperialTerrain{
 constructor(seed,options){super(seed,options);this.planner=new ProvincePlanner(seed)}
 clear(){super.clear();this.planner.clear()}
 stats(){return {...super.stats(),...this.planner.stats(),provinceTileBytes:this.tiles.size*256}}
 // Worker and collision queries share the exact terrain algorithm. Reuse sampled
 // corner macro fields across vertical chunks; materials indexed once per column.
 tile(cx,cz){const k=cx+','+cz;let t=this.tiles.get(k);if(t){this.hits++;this.tiles.delete(k);this.tiles.set(k,t);return t}
  this.misses++;const v=new Int16Array(289),materials=new Uint8Array(256);let lo=Infinity,hi=-Infinity;const x0=cx*16,z0=cz*16;
  for(let z=0;z<=16;z++)for(let x=0;x<=16;x++){const y=this.planner.vertex(x0+x,z0+z)*8;v[x+17*z]=y;lo=Math.min(y,lo);hi=Math.max(y,hi)}
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const n=x+17*z,h=[v[n],v[n+1],v[n+18],v[n+17]];materials[x+16*z]=this.planner.surface(x0+x,z0+z,Math.max(...h),Math.min(...h))}
  t={v,materials,lo:lo/8,hi:hi/8};this.tiles.set(k,t);if(this.tiles.size>this.cacheLimit)this.tiles.delete(this.tiles.keys().next().value);return t
 }
}

// Bilinear corners shared by adjacent native chunk meshes. Fade to neutral
// exactly at the protected district seam, avoiding a color step.
export function provinceTintCorners(planner,x,z){
 return new Float32Array([[x,z],[x+16,z],[x+16,z+16],[x,z+16]].flatMap(([a,b])=>{
  const blend=smooth((heritageDistance(a,b)-12)/96);
  const m=planner.sample(a,b);return (planner.biomeTint?.(a,b,m)??m.tint).map(c=>mix(1,c,blend))
 }))
}
