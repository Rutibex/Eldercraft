import {oceanProfile} from './maritime.mjs?v=OC06';
// IW03. Original Maxxia implementation, informed by Luanti Carpathian,
// Valleys, V7, cavegen, and biome/ore/decorations architecture.
// Deterministic fields and bounded, globally keyed local plans; no mutable PRNG.
import {coordinateHash,noise,SEA,intersects} from './imperial-terrain.mjs';
import {ProvincePlanner,ImperialProvinceTerrain,PROVINCES,heritageDistance} from './imperial-provinces.mjs?v=BL09';
import {encode,layerId,elevation} from '../environment/elevation.mjs';
import {code as cavernCode} from '../environment/cave.mjs';
import {waterSurfaceTile} from './imperial-water.mjs?v=LW07A';
import {slopeTile} from './imperial-slopes.mjs';
import {densityFields,densityDecision} from './wild-density.mjs';
export const IMPERIAL_03_GENERATOR='maxxia-imperial-3';
const U=4294967296,clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},unit=(s,x,z,k)=>coordinateHash(s,x,z,k)/U;
const G=144,F=104, H=16;
const cacheGet=(m,k,limit,fn)=>{if(m.has(k)){const v=m.get(k);m.delete(k);m.set(k,v);return v}const v=fn();m.set(k,v);if(m.size>limit)m.delete(m.keys().next().value);return v};
const q4=h=>Math.round(clamp(h,-28,210)*4)/4;
const sq=x=>x*x;
const bbox=(a,b,r)=>[Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.min(a[2],b[2])-r,Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r,Math.max(a[2],b[2])+r];
const overlap=(b,x,y,z,X,Y,Z)=>b[0]<=X&&b[3]>=x&&b[1]<=Y&&b[4]>=y&&b[2]<=Z&&b[5]>=z;
const clipDist=(x,z,a,b)=>{const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);return [Math.hypot(x-a.x-dx*t,z-a.z-dz*t),t]};
const cap=(a,b,r,ry=1)=>({type:'tube',a,b,r,ry,box:bbox(a,b,r*Math.max(1,ry))});
const ball=(a,rx,ry,rz)=>({type:'ball',a,rx,ry,rz,box:[a[0]-rx,a[1]-ry,a[2]-rz,a[0]+rx,a[1]+ry,a[2]+rz]});
function field(p,x,y,z){
 const a=p.a,dx=x-a[0],dy=y-a[1],dz=z-a[2];
 if(p.type==='ball')return (1-Math.sqrt(sq(dx/p.rx)+sq(dy/p.ry)+sq(dz/p.rz)))*Math.min(p.rx,p.ry,p.rz);
 const u=p.b[0]-a[0],v=(p.b[1]-a[1])/p.ry,w=p.b[2]-a[2],s=dy/p.ry,t=clamp((dx*u+s*v+dz*w)/(u*u+v*v+w*w||1),0,1);
 return p.r-Math.sqrt(sq(dx-u*t)+sq(s-v*t)+sq(dz-w*t));
}
function upper(p,x,z){
 if(p.type==='ball'){const d=1-sq((x-p.a[0])/p.rx)-sq((z-p.a[2])/p.rz);return d>0?p.a[1]+p.ry*Math.sqrt(d):-Infinity}
 // Only the column-like upright primitive uses this cap estimate.
 const a=p.a[1]>p.b[1]?p.a:p.b,d=1-sq((x-a[0])/p.r)-sq((z-a[2])/p.r);return d>0?a[1]+p.r*p.ry*Math.sqrt(d):-Infinity
}
const primitive=(p,x,y,z)=>overlap(p.box,x-.8,y-.8,z-.8,x+.8,y+.8,z+.8)?field(p,x,y,z):-Infinity;
const neighbors=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
export class GeologyPlanner extends ProvincePlanner{
 constructor(seed,options){super(seed,options);this.nodes=new Map();this.flows=new Map();this.hydroTiles=new Map();this.districts=new Map();this.featureTiles=new Map();this.links=new Map();this.linkTiles=new Map();this.lakeNodes=new Map();this.lakeTiles=new Map();this.riverGrades=new WeakMap();this.riverRaw=new WeakMap();this.waterNodes=new Map()}
 clear(){super.clear();for(const m of [this.nodes,this.flows,this.hydroTiles,this.districts,this.featureTiles,this.links,this.linkTiles,this.lakeNodes,this.lakeTiles,this.waterNodes])m.clear();this.riverGrades=new WeakMap();this.riverRaw=new WeakMap();this.waterNodes=new Map()}
 // Blend topology back to existing reserved capitals and untouched test terrain.
 protection(x,z){let t=smooth((heritageDistance(x,z)-20)/160);if(Math.hypot(x,z)<7000)for(const p of PROVINCES){const d=Math.hypot(x-p.x,z-p.z);if(d<105)t=Math.min(t,smooth((d-24)/81))}return t}
 // Carpathian-style independently varying rolling, ridged, and terraced terrain.
 // 8--22m detail is deliberately prominent; large provinces retain their character.
 raw(x,z,m=this.sample(x,z)){
  const n=(a,b)=>noise(this.seed,x,z,a,b),old=super.vertex(x,z,m),prot=this.protection(x,z);
  if(prot<=0||old< -3)return old;
  const ridge=(1-Math.abs(n(180,2001))),r2=(1-Math.abs(n(69,2002))),mod=smooth((n(320,2003)+.52)/1.25);
  const rugged=clamp(.38+(m.ridge/38)*.8,.35,1.2),mesa=m.weights[3]+m.weights[6]+m.weights[10],
   karst=m.weights[1]+m.weights[5]+m.weights[2],alpine=m.weights[4]+m.weights[8]+m.weights[11];
  let h=old+prot*smooth((old+2)/7)*(rugged*(mod*(30*ridge**4+12*r2**5)+8*n(94,2004)+4*n(28,2005)+1.2*n(9,2006))+alpine*37*ridge**3*mod);
  const bands=h/8,terrace=(Math.floor(bands)+smooth((bands%1-.23)/.52))*8;
  h=mix(h,terrace,mesa*.64*prot);
  // Narrow incised dry gullies and karst depressions alongside broad valleys.
  const fissure=Math.abs(n(78,2010)+.22*n(30,2011));
  h-=prot*smooth((old-2)/10)*(4+karst*9+mesa*7)*(1-smooth(fissure/.12))*smooth((n(160,2012)+.6)/1.1);
  return q4(h)
 }
 // A global jittered drainage lattice. Edges never cross a local arbitrary
 // region boundary with different endpoint levels: the same node owns all
 // inlet/outlet joins. Strictly lower downstream node means no directed cycle.
 node(i,j){return cacheGet(this.nodes,i+','+j,4096,()=>{
  const x=(i+.23+.54*unit(this.seed,i,j,2040))*G,z=(j+.23+.54*unit(this.seed,i,j,2041))*G,h=this.raw(x,z),m=this.sample(x,z);
  return {i,j,x,z,h,level:Math.max(SEA,Math.floor(h-3)),wet:m.humidity,ok:this.protection(x,z)>.78}
 })}
 flow(i,j){return cacheGet(this.flows,i+','+j,4096,()=>{
  const a=this.node(i,j);if(!a.ok||a.h<3)return null;
  let b=null,s=0;for(const [dx,dz] of neighbors){const q=this.node(i+dx,j+dz);if(!q.ok||q.level>=a.level||q.h>=a.h-.65)continue;const slope=(a.h-q.h)/Math.hypot(q.x-a.x,q.z-a.z);if(slope>s){s=slope;b=q}}
  const r=unit(this.seed,i,j,2043),w=2.1+1.7*a.wet+1.7*r;
  // Endorheic basins are allowed. In dry climates these are playas rather than water.
  if(!b)return {a,b:null,w:9+12*a.wet+6*r,wet:a.wet>=.26};
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),bend=(unit(this.seed,i,j,2044)-.5)*35,
   mid={x:(a.x+b.x)/2-dz/len*bend,z:(a.z+b.z)/2+dx/len*bend,level:(a.level+b.level)/2};
  return {a,b,mid,w,wet:Math.min(a.wet,b.wet)>=.22}
 })}
 edges(cx,cz){return cacheGet(this.hydroTiles,cx+','+cz,512,()=>{
  const x=cx*H,z=cz*H,arr=[];
  for(let j=Math.floor(z/G)-2;j<=Math.floor((z+H)/G)+2;j++)for(let i=Math.floor(x/G)-2;i<=Math.floor((x+H)/G)+2;i++){
   const f=this.flow(i,j);if(!f)continue;const pts=f.b?[f.a,f.mid,f.b]:[f.a],r=f.w+24;
   if(Math.min(...pts.map(p=>p.x))-r<=x+H&&Math.max(...pts.map(p=>p.x))+r>=x&&Math.min(...pts.map(p=>p.z))-r<=z+H&&Math.max(...pts.map(p=>p.z))+r>=z)arr.push(f)
  }return arr
 })}
 // BL02: large, individually owned water bodies aligned with existing
 // drainage nodes. Deterministic irregular shores and a constant spill level.
 lakeNode(i,j){if(!this.landscape||((i%3+3)%3)!==0||((j%3+3)%3)!==0)return null;return cacheGet(this.lakeNodes,i+','+j,1024,()=>{
   const a=this.node(i,j),m=this.sample(a.x,a.z),b=(this.geologyProfile??this.biomeProfile).call(this,a.x,a.z,m),r=k=>unit(this.seed,i,j,k),wet=b?.shape==='lake'||b?.shape==='wetland',rarity=wet?.85:b?.shape==='caldera'?.65:m.humidity>.55?.48:m.humidity>.25?.25:.13;
   if(!a.ok||a.h<5||a.level<2||r(7201)>rarity||this.startDistance?.(a.x,a.z)<160)return null;
   const giant=wet&&i%6===0&&j%6===0&&r(7208)<.45,size=giant?138+26*r(7202):wet?48+65*r(7202):b?.shape==='caldera'?32+42*r(7202):28+64*r(7202),ry=size*(.66+.28*r(7203)),angle=r(7204)*Math.PI*2,max=size*1.22;
   if(this.protection(a.x,a.z)<.99||[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>this.protection(a.x+dx*max,a.z+dz*max)<.99||this.sample(a.x+dx*max,a.z+dz*max).coast<-.06))return null;
   const depth=wet?5+12*r(7205):b?.shape==='caldera'?12+14*r(7205):7+16*r(7205);
   const fluid=b?.name==='Oil marshes'?66010:b?.name==='Acid calderas'?66020:b?.name==='Volcanic calderas'||b?.name==='Volcanic islands'?6810:21;
   const type=fluid===6810?'Lava caldera':fluid===66020?'Acid lake':fluid===66010?'Oil lake':b?.name==='Frozen lake country'?'Glacial lake':wet&&depth<9?'Wetland mere':b?.shape==='caldera'?'Crater lake':'Lake';
   return {a,level:a.level,rx:size,rz:ry,angle,cos:Math.cos(angle),sin:Math.sin(angle),phase:r(7206)*Math.PI*2,depth,fluid,type,r:max+12,island:fluid===21&&size>70&&r(7207)<.48?{x:(r(7208)-.5)*.6,z:(r(7209)-.5)*.6,r:.14+.10*r(7210)}:null}
 })}
 lakesNear(cx,cz){if(!this.landscape)return [];return cacheGet(this.lakeTiles,cx+','+cz,512,()=>{const X=cx*16+8,Z=cz*16+8,out=[];for(let j=Math.floor(Z/G)-2;j<=Math.floor(Z/G)+2;j++)for(let i=Math.floor(X/G)-2;i<=Math.floor(X/G)+2;i++){const f=this.lakeNode(i,j);if(f&&Math.hypot(X-f.a.x,Z-f.a.z)<f.r+12)out.push(f)}return out})}
 lakesIn(x,z,radius=900){if(!this.landscape)return [];radius=clamp(radius,0,1800);const out=[];for(let j=Math.floor((z-radius-205)/G);j<=Math.ceil((z+radius+205)/G);j++)for(let i=Math.floor((x-radius-205)/G);i<=Math.ceil((x+radius+205)/G);i++){const f=this.lakeNode(i,j);if(!f)continue;const d=Math.max(0,Math.hypot(f.a.x-x,f.a.z-z)-(f.rx+f.rz)*.5);if(d<=radius)out.push({x:Math.round(f.a.x),z:Math.round(f.a.z),y:f.level,width:Math.round(f.rx*2),depth:Math.round(f.depth),type:f.type,fluid:f.fluid,distance:Math.round(d),radius:Math.round((f.rx+f.rz)*.5)})}return out.sort((a,b)=>a.distance-b.distance||a.x-b.x||a.z-b.z)}
 lakeDistance(f,x,z){const dx=x-f.a.x,dz=z-f.a.z,u=(dx*f.cos+dz*f.sin)/f.rx,v=(-dx*f.sin+dz*f.cos)/f.rz,theta=Math.atan2(v,u),radius=1+.11*Math.sin(3*theta+f.phase)+.075*Math.sin(5*theta-f.phase)+.035*Math.sin(9*theta+f.phase),rad=Math.hypot(u,v)/radius;return {rad,u,v}}
 lakeAt(x,z){let best=null,dist=Infinity;for(const f of this.lakesNear(Math.floor(x/H),Math.floor(z/H))){const q=this.lakeDistance(f,x,z);if(q.rad<1.12&&q.rad<dist){best={...q,f};dist=q.rad}}return best}
 applyLake(x,z,raw,result){const l=this.lakeAt(x,z);if(!l)return result;const {f,rad,u,v}=l,level=f.level,margin=.10,fade=1-smooth((rad-1)/margin);
   let h=level-f.depth*(1-smooth(rad))+.8*smooth((rad-.84)/.16);
   if(f.island){const d=Math.hypot(u-f.island.x,v-f.island.z)/f.island.r;if(d<1)h=Math.max(h,level+3- f.depth*smooth(d))}
   // The shoreline is truly carved/raised to the chosen water level.
   // Keep the pre-existing outlet channel where it reaches the outer rim.
   if(rad>=.93&&result.kind==='river'&&result.water<level-1)h=Math.min(h,Math.max(level-.35,result.height));
   if(rad>1)h=mix(result.height,Math.max(h,level+1.1),fade);
   else if(rad>.83)h=mix(h,Math.max(h,Math.min(raw,level+2)),smooth((rad-.83)/.17)*.45);
   const inside=rad<1&&h<level-.001;
   return {height:q4(h),water:inside?level:result.water,kind:inside?'lake':result.kind,near:Math.min(result.near,Math.abs(rad-1)*f.rx),fluid:inside?f.fluid:result.fluid,lake:inside?f.type:null}
 }
 // LW07A: a river is a graded channel, never a skin attached to the
 // height of each individual bank vertex. Limit its grade to the actual
 // terrain along the course and the lower of its two banks.
 rawGrade(f){
  let grade=this.riverRaw.get(f);if(grade)return grade;
  const a=f.a,b=f.b,m=f.mid,len1=Math.hypot(m.x-a.x,m.z-a.z),len2=Math.hypot(b.x-m.x,b.z-m.z),len=len1+len2,n=Math.max(2,Math.ceil(len/5)),step=len/n,levels=new Float64Array(n+1);
  for(let i=0;i<=n;i++){
   const d=i*step,first=d<=len1,A=first?a:m,B=first?m:b,L=first?len1:len2,t=first?d/len1:(d-len1)/len2,x=mix(A.x,B.x,t),z=mix(A.z,B.z,t),nx=-(B.z-A.z)/L,nz=(B.x-A.x)/L,side=f.w+1.8,nominal=mix(A.level,B.level,t);
   levels[i]=Math.max(SEA,Math.min(nominal,this.raw(x,z)+1,this.raw(x+side*nx,z+side*nz)-.30,this.raw(x-side*nx,z-side*nz)-.30));
  }
  // Constrain both directions toward local pools, rather than forcing
  // a stream uphill over a natural spill point. Use a shallow grade and canonical
  // sampling independent of which chunk is being generated.
  for(let i=1;i<=n;i++)levels[i]=Math.min(levels[i],levels[i-1]+step*.22);
  for(let i=n-1;i>=0;i--)levels[i]=Math.min(levels[i],levels[i+1]+step*.22);
  grade={levels,len,len1,len2,step};this.riverRaw.set(f,grade);return grade
 }
 // Shared junction elevations: the lowest spill constraint travels along
 // the connected drainage graph. Both ends of every reach use identical
 // levels. The search is bounded by sea level and the slope limit.
 incident(a){
  const out=[],f=this.flow(a.i,a.j);if(f?.wet)out.push([f,false]);
  for(const [i,j] of neighbors){const q=this.flow(a.i+i,a.j+j);if(q?.wet&&q.b?.i===a.i&&q.b?.j===a.j)out.push([q,true])}
  return out
 }
 basinGrade(f){const cached=this.riverRaw.get(f);if(cached!==undefined)return cached;let h=f.a.level;for(let i=0;i<16;i++){const a=i*Math.PI/8,r=f.w+1.8;h=Math.min(h,this.raw(f.a.x+Math.cos(a)*r,f.a.z+Math.sin(a)*r)-.3)}const level=Math.max(SEA,h);this.riverRaw.set(f,level);return level}
 junctionLevel(a){return cacheGet(this.waterNodes,a.i+','+a.j,4096,()=>{
  let best=a.level;const openings=[{a,d:0}],seen=new Set();
  while(openings.length){openings.sort((a,b)=>b.d-a.d);const q=openings.pop(),k=q.a.i+','+q.a.j;if(seen.has(k)||SEA+q.d*.22>=best)continue;seen.add(k);best=Math.min(best,q.a.level+q.d*.22);
   for(const [f,end] of this.incident(q.a)){
    if(!f.b){best=Math.min(best,this.basinGrade(f)+q.d*.22);continue}
    const g=this.rawGrade(f),edge=end?g.levels.at(-1):g.levels[0];best=Math.min(best,edge+q.d*.22);const d=q.d+g.len;if(SEA+d*.22<best)openings.push({a:end?f.a:f.b,d})
   }
  }
  return Math.max(SEA,best)
 })}
 riverGrade(f){
  let grade=this.riverGrades.get(f);if(grade)return grade;
  const g=this.rawGrade(f),levels=Float64Array.from(g.levels),n=levels.length-1;
  levels[0]=Math.min(levels[0],this.junctionLevel(f.a));levels[n]=Math.min(levels[n],this.junctionLevel(f.b));
  for(let i=1;i<=n;i++)levels[i]=Math.min(levels[i],levels[i-1]+g.step*.22);
  for(let i=n-1;i>=0;i--)levels[i]=Math.min(levels[i],levels[i+1]+g.step*.22);
  grade={...g,levels};this.riverGrades.set(f,grade);return grade
 }
 reach(f,x,z){
  if(!f.b){const d=Math.hypot(x-f.a.x,z-f.a.z),nominal=f.a.level;return {d,nominal,level:!f.wet?nominal:d>f.w+23?SEA:Math.min(this.basinGrade(f),this.junctionLevel(f.a))}}
  const [d1,t1]=clipDist(x,z,f.a,f.mid),[d2,t2]=clipDist(x,z,f.mid,f.b),first=d1<=d2,d=first?d1:d2;
  const nominal=first?mix(f.a.level,f.mid.level,t1):mix(f.mid.level,f.b.level,t2);if(!f.wet||d>f.w+23)return {d,nominal,level:nominal};
  const g=this.riverGrade(f),at=(first?t1*g.len1:g.len1+t2*g.len2)/g.step,j=Math.min(g.levels.length-2,Math.floor(at));
  return {d,nominal,level:mix(g.levels[j],g.levels[j+1],clamp(at-j,0,1))}
 }
 hydrology(x,z,raw=this.raw(x,z)){
  let height=raw,water=SEA,kind=raw<SEA?'sea':null,near=Infinity;
  const protect=this.protection(x,z);if(protect<.05||this.rich&&this.startDistance?.(x,z)<36)return {height,water,kind,near};
  let chosen=null;
  for(const f of this.edges(Math.floor(x/H),Math.floor(z/H))){
   const {d,level,nominal}=this.reach(f,x,z);
   near=Math.min(near,d);
   const valley=f.w+16+(f.b?6:0),strength=(1-smooth((d-f.w)/Math.max(1,valley-f.w)))*protect;
   if(strength<=0)continue;
   // The bed and source cells use the exact same grade as the water sheet.
   // A little dry gravel at the rim contains the stream instead of making
   // a high ribbon of water across a lower valley.
   const surface=Math.max(SEA,level),depth=f.b?2.4:3.6;
   const oldBed=Math.max(SEA,Math.floor(nominal+1e-7))-depth*(1-smooth(d/f.w))-.25+Math.max(0,d-f.w)*.48,newBed=surface-depth*(1-smooth(d/f.w))-.18+Math.max(0,d-f.w)*.72;
   const bed=f.wet?mix(newBed,oldBed,smooth((d-f.w-1)/6)):oldBed;
   height=Math.min(height,mix(raw,Math.min(raw,bed),strength));
   if(d<=f.w&&f.wet&&protect>.97&&(!chosen||level<chosen.level)){chosen={level,kind:f.b?'river':'lake'}}
   else if(d<valley&&kind===null)kind=f.b?'valley':'basin';
  }
  if(chosen){const p=this.waterProfile(x,z,height);water=Math.floor((p.mask>=0?p.level:SEA)+1e-7);kind=chosen.kind}
  return this.landscape?this.applyLake(x,z,raw,{height:q4(height),water,kind,near}):{height:q4(height),water,kind,near}
 }
 // The signed shore distance is separate from the water elevation. The
 // renderer clips at the shoreline, rather than bending a wet polygon
 // down to sea level or up a dry bank at the edge of the reach.
 waterProfile(x,z,bed,edges=this.edges(Math.floor(x/H),Math.floor(z/H))){
  const sea={level:SEA,mask:4,kind:'sea'};
  if(this.rich&&this.startDistance?.(x,z)<36||this.protection(x,z)<.97)return sea;
  if(this.landscape){const l=this.lakeAt(x,z);if(l&&l.rad<=1+2.5/Math.min(l.f.rx,l.f.rz)){return {level:l.f.level,mask:(1-l.rad)*Math.min(l.f.rx,l.f.rz),kind:'lake'}}}
  let best=null,limit=Infinity;
  for(const f of edges){
   if(!f.wet)continue;const {d,level}=this.reach(f,x,z),mask=f.w-d;if(mask>=-22)limit=Math.min(limit,level+Math.max(0,-mask)*.22);if(mask< -2.5)continue;
   // At overlaps prefer the lower watercourse rather than flooding it
   // with the level of an unrelated higher course crossing nearby.
   if(!best||mask>=0&&best.mask<0||mask>=0&&best.mask>=0&&level<best.level||mask<0&&best.mask<0&&mask>best.mask)best={level,mask,kind:f.b?'river':'lake'};
  }
  if(best)best.level=Math.min(best.level,limit);return best&&!(bed<SEA&&best.mask<0)?best:sea
 }
 waterSurface(x,z,bed,edges){const p=this.waterProfile(x,z,bed,edges);return p.mask>=0?p.level:SEA}
 vertex(x,z,macro){return this.hydrology(x,z,this.raw(x,z,macro??this.sample(x,z))).height}
 geography(x,z){const m=this.sample(x,z),w=this.hydrology(x,z,this.raw(x,z,m)),h=Number.isInteger(x)&&Number.isInteger(z)?w.height:this.height(x,z),p=m.province,index=h<8?0:h>Math.max(55,p.base+26)?3:h>p.base+8?2:1;return {province:p.id,name:p.name,capital:p.capital,biome:h<SEA?'Open water':w.kind==='river'&&h<w.water?'River channel':w.kind==='lake'&&h<w.water?'Lake basin':p.biomes[index],height:h,temperature:clamp(m.heat-Math.max(0,h-15)*.003,0,1),humidity:clamp(m.humidity+(h<5?.08:0),0,1),magic:m.magic,weights:Array.from(m.weights),color:m.color,tint:m.tint,frontier:m.front>.5,water:w.water,landform:w.kind,fluid:w.fluid??21,waterBody:w.lake??null}}

 // Site formulas are spatially independent from chunk order. Every land cell
 // has a chance for a geology encounter; larger cave systems extend below.
 // A small guarded exclusion around each capital and heritage footprint.
 district(i,j){return cacheGet(this.districts,i+','+j,512,()=>{
  const r=k=>unit(this.seed,i,j,2100+k),x=Math.round((i+.22+.56*r(1))*F),z=Math.round((j+.22+.56*r(2))*F),
    h=this.vertex(x,z),m=this.sample(x,z),a=r(3)*Math.PI*2,d=[Math.cos(a),Math.sin(a)],t=[-d[1],d[0]];
  if(h<5||this.protection(x,z)<.99||this.protection(x+30,z)<.98||this.protection(x-30,z)<.98||this.protection(x,z+30)<.98||this.protection(x,z-30)<.98)return null;
  const add=[],cut=[],keep=[],features=[];let deepAnchor=null,lower=null;
  const loc=(u,v,y)=>[x+d[0]*u+t[0]*v,y,z+d[1]*u+t[1]*v];
  const bp=(this.geologyProfile??this.biomeProfile)?.call(this,x,z,m),choice=r(4),type=bp?.shape==='pinnacles'?.45+choice*.40:bp?.shape==='terrace'?.23+choice*.54:bp?.shape==='caldera'?.62+choice*.37:bp?.shape==='fracture'?.13+choice*.8:choice,mount=m.weights[4]+m.weights[8]+m.weights[11],dry=m.weights[3]+m.weights[6]+m.weights[10];
  // V7-style density additions: a freestanding natural arch, a mesa cap
  // with undercut ledges, or a tapered grouping of protruding stone needles.
  if(type<.21){
   const base=h-2,span=5+4*r(5),tall=9+4*r(6);
   add.push(ball(loc(0,0,base+tall*.42),span+4,tall*.65,span+2));
   cut.push(cap(loc(0,-span-6,base+4),loc(0,span+6,base+4),span*.55,1.18));
   features.push({type:'Natural arch',x,z,y:h,detail:'Walk under the rock span; climb above it.'})
  }else if(type<.44){
   const tall=9+12*r(5)+mount*8;
   add.push(ball(loc(0,0,h+tall*.24),7+dry*4,tall*.57,7+dry*4),ball(loc(5,0,h+tall*.42),5+tall*.12,tall*.33,5));
   cut.push(ball(loc(-5,0,h+1),7,3.2,8),ball(loc(7,4,h+2),5,2.6,6));
   features.push({type:'Undercut crag',x,z,y:h,detail:'Overhanging ledges and sheltered rock alcoves.'})
  }else if(type<.64){
   for(let n=0;n<3+(r(6)>.5);n++){const u=(r(10+n)*2-1)*12,v=(r(20+n)*2-1)*10,p=loc(u,v,0),a=this.vertex(p[0],p[2]),tall=5+8*r(30+n)+mount*7;add.push(ball([p[0],a+tall*.26,p[2]],2.6+2*r(35+n),tall*.65,2.6+2*r(40+n)))}
   features.push({type:'Stone needles',x,z,y:h,detail:'Separated pinnacles and narrow passes.'})
  }else if(type<.80){
   // Irregular basalt organs: several tall close-set upright lobes and a
   // deeply eroded ravine face. Same density lattice, an entirely different silhouette.
   for(let n=0;n<8;n++){const u=(n%4-1.5)*3.6,v=(n<4?-1:1)*2.2,p=loc(u,v,0),a=this.vertex(p[0],p[2]),top=7+9*r(50+n)+mount*10;
    add.push(cap([p[0],a-2,p[2]],[p[0]+.6*(r(70+n)-.5),a+top-2,p[2]],1.6+.5*r(60+n),.6))}
   features.push({type:'Basalt organs',x,z,y:h,detail:'A clustered wall of weathered stone columns.'})
  }else if(type<.93){
   // Karst sinkholes and collapsed roofs; broad tapered inlet with an open
   // lower ledge, then smaller branching cavities. No flat black decal.
   const y=h-5.5,cc=loc(0,0,y);cut.push(ball(cc,6.8+r(52)*3,7,5.8+r(53)*3),cap(loc(0,0,y),loc(12,-4,y-4),3.1,1.12));
   features.push({type:'Karst sinkhole',x,z,y:h,detail:'A collapsed roof and a sloping opening into the rock.'})
  }
  // Cave mouth and ascending/descending passages. Deterministic "worms"
  // connect multiple chambers; the signed volume can cross any XYZ chunk.
  const u=-15,v=type<.93?12:0,e=loc(u,v,0),entry=this.vertex(e[0],e[2]),deep=entry-10-5*r(9),kind=r(7);
  if(entry>=4&&this.protection(e[0],e[2])>.98){
   let a0=loc(u-4,v,entry+1),a1=loc(u+5,v,entry-3.0),a2=loc(u+15,v+3,deep+3),a3=loc(u+25,v+3,deep),a4=loc(u+35,v+7,deep-3);
   lower=a4;cut.push(cap(a0,a1,2.7,.90),cap(a1,a2,2.7,1.02),cap(a2,a3,2.9,1.04),cap(a3,a4,2.6,1.0),ball(a3,6.7+4*r(11),4.2+2*r(12),6.7+4*r(13)));
   const b1=loc(u+24,v-10,deep-3),b2=loc(u+29,v-19,deep-6);
   cut.push(cap(a2,b1,2.6,1.04),cap(b1,b2,2.7,1.07),ball(b2,5.2,4,5.8));
   if(kind<.46){const c=loc(u+40,v-3,deep-8);cut.push(cap(a4,c,3.1,1.05),cap(c,b2,2.8,1.0),ball(c,8.3,6.4,7.4))}
   else if(kind<.78){const c=loc(u+21,v+19,deep-10);cut.push(cap(a3,c,3.5,1.25),ball(c,8.2,6.8,9),ball(loc(u+31,v+14,deep-16),8.5,6.7,7.5))}
   // Natural columns left standing inside larger rooms, not cosmetic objects.
   const pillar=loc(u+26,v+6.5,deep);keep.push(cap([pillar[0],deep-6,pillar[2]],[pillar[0],deep+6,pillar[2]],1.15,.65));
   features.push({type:kind<.46?'Loop caverns':kind<.78?'Deep grotto':'Forked cave',x:Math.round(a0[0]),z:Math.round(a0[2]),y:entry,detail:'Branching natural passages, chambers and elevation changes.',entrance:a0,interior:a2,path:[a0,a1,a2,a3,a4],pillar})
  }
  // In the Aether Principalities, isolated cloud-rocks are genuinely
  // disconnected 3D volumes; no hidden columns to the terrain beneath.
  if((m.weights[11]>.67&&r(86)<(bp&&['Floating forests','Crystal archipelagos','Cascading heights'].includes(bp.name)?.59:.30))||(bp?.name==='Levitation fields'&&r(86)<.38)){
   const y=Math.min(303,h+43+36*r(87)),p=loc(9,-8,y),rx=9+7*r(88),ry=5+r(89)*3,rz=7+6*r(90);
   add.push(ball(p,rx,ry,rz),ball([p[0]+2,p[1]-6,p[2]],6,9,5.8),ball([p[0]-9,p[1]+2,p[2]+4],5.3,3.8,4.9));
   cut.push(cap([p[0]-11,p[1]-1,p[2]],[p[0]+11,p[1]-1,p[2]+1],2.4,.9));
   if(bp?.name==='Crystal archipelagos'){add.push(ball([p[0]+19,p[1]+8,p[2]+8],7,5,9),ball([p[0]-21,p[1]-3,p[2]-8],8,6,6))}
   features.push({type:'Sky islet',x:Math.round(p[0]),z:Math.round(p[2]),y:p[1],...(bp?{deck:{p,rx,ry,rz,form:bp.name}}:{}),detail:'Floating rock with a real hollow, overhead silhouette and native collision.'})
  }
  // Deeper cavern layer: not every one is accessible directly from the surface.
  if(r(8)>.45){const y=-27-r(6)*37,a=loc(-16,0,y),b=loc(21,10,y-6),c=loc(13,-20,y+4);
   deepAnchor=a;cut.push(ball(a,7.8,4.8,7),cap(a,b,2.2,1.08),ball(b,8.3,5.2,7.4),cap(a,c,2.1,1.08),ball(c,5.8,3.8,6.4));
   if(lower&&r(77)>.38){const c1=[lower[0]+t[0]*8,lower[1]-7,lower[2]+t[1]*8],c2=[a[0]-d[0]*12,(c1[1]+a[1])*.5,a[2]-d[1]*12];cut.push(cap(lower,c1,1.9,1.15),cap(c1,c2,2.1,1.1),cap(c2,a,2.2,1.1))}
   features.push({type:'Buried cavern system',x,z,y,detail:'Compact branching deep chambers. Dig to discover.'})
  }
  return {add,cut,keep,features,deepAnchor,i,j}
 })}
 // Canonical underground links: one owner per unordered neighboring pair.
 // Some deep passages join different surface cave networks, giving exploration
 // actual loops and cross-region routes rather than isolated rooms.
 link(i,j,axis){return cacheGet(this.links,i+','+j+','+axis,1024,()=>{
  const a=this.district(i,j)?.deepAnchor,b=this.district(i+(axis===0?1:0),j+(axis===1?1:0))?.deepAnchor;
  if(!a||!b||unit(this.seed,i,j,2190+axis)>.76)return [];
  const r=unit(this.seed,i,j,2192+axis),p=[mix(a[0],b[0],.34)+(axis?20*(r-.5):0),mix(a[1],b[1],.34)-3,mix(a[2],b[2],.34)+(axis?0:20*(r-.5))],q=[mix(a[0],b[0],.68),mix(a[1],b[1],.68)+4,mix(a[2],b[2],.68)];
  for(const [u,v] of [[a,p],[p,q],[q,b]])for(let k=0;k<=10;k++)if(this.protection(mix(u[0],v[0],k/10),mix(u[2],v[2],k/10))<.99)return [];
  return [cap(a,p,2.0,1.05),cap(p,q,2.1,1.05),cap(q,b,2.0,1.05),ball(q,4.1,3.3,3.8)]
 })}
 features(cx,cz){return cacheGet(this.featureTiles,cx+','+cz,512,()=>{
  const x=cx*16,z=cz*16,add=[],cut=[],keep=[],sites=[];
  for(let j=Math.floor(z/F)-1;j<=Math.floor((z+16)/F)+1;j++)for(let i=Math.floor(x/F)-1;i<=Math.floor((x+16)/F)+1;i++){
   const d=this.district(i,j);if(!d)continue;
   const a=d.add.filter(p=>overlap(p.box,x-2,-130,z-2,x+18,385,z+18)),c=d.cut.filter(p=>overlap(p.box,x-2,-130,z-2,x+18,385,z+18));
   if(a.length||c.length){add.push(...a);cut.push(...c);keep.push(...d.keep.filter(p=>overlap(p.box,x-2,-130,z-2,x+18,385,z+18)));sites.push(...d.features)}
  }
  return {add,cut,keep,sites}
 })}
 linksAt(cx,cz){return cacheGet(this.linkTiles,cx+','+cz,256,()=>{const x=cx*16,z=cz*16,cut=[];for(let j=Math.floor(z/F)-2;j<=Math.floor((z+16)/F)+1;j++)for(let i=Math.floor(x/F)-2;i<=Math.floor((x+16)/F)+1;i++)for(const axis of [0,1])cut.push(...this.link(i,j,axis).filter(p=>overlap(p.box,x-2,-130,z-2,x+18,385,z+18)));return cut})}
 // For the developer survey / future POI planner. Stable generated records;
 // not spawned entities, and no change to the player's discovered map.
 survey(x,z,radius=400){const out=[];for(let j=Math.floor((z-radius)/F);j<=Math.floor((z+radius)/F);j++)for(let i=Math.floor((x-radius)/F);i<=Math.floor((x+radius)/F);i++){const d=this.district(i,j);for(const f of d?.features??[])if(Math.hypot(f.x-x,f.z-z)<=radius)out.push(f)}
 if(this.landscape)for(let j=Math.floor((z-radius)/G)-1;j<=Math.ceil((z+radius)/G)+1;j++)for(let i=Math.floor((x-radius)/G)-1;i<=Math.ceil((x+radius)/G)+1;i++){const l=this.lakeNode(i,j);if(l&&Math.hypot(l.a.x-x,l.a.z-z)<=radius)out.push({type:l.type,x:Math.round(l.a.x),z:Math.round(l.a.z),y:l.level,detail:Math.round(l.rx*2)+' m across; '+Math.round(l.depth)+' m estimated central depth.'})}return out.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)||a.type.localeCompare(b.type))}
 stats(){return {...super.stats(),drainageNodes:this.nodes.size,drainageEdges:this.flows.size,hydroTiles:this.hydroTiles.size,geologyDistricts:this.districts.size,geologyFeatureTiles:this.featureTiles.size,geologyLinks:this.links.size,geologyLinkTiles:this.linkTiles.size}}
}
// A native chunk compiler. Field signs sampled exactly once on a shared 17^3
// lattice, only where density primitives touch a tile. No decorative fake caves.
export class ImperialGeologyTerrain extends ImperialProvinceTerrain{
 constructor(seed,options){super(seed,options);this.planner=new GeologyPlanner(seed)}
 tile(cx,cz){const k=cx+','+cz;let t=this.tiles.get(k);if(t){this.hits++;this.tiles.delete(k);this.tiles.set(k,t);return t}
  this.misses++;const v=new Int16Array(289),materials=new Uint8Array(256),water=new Int16Array(256),rock=new Uint8Array(256),fluids=this.planner.landscape?new Uint32Array(256).fill(21):null,ice=fluids?new Uint8Array(256):null;let lo=Infinity,hi=-Infinity;const x0=cx*16,z0=cz*16;
  for(let z=0;z<=16;z++)for(let x=0;x<=16;x++){const y=this.planner.vertex(x0+x,z0+z)*8;v[x+17*z]=y;lo=Math.min(y,lo);hi=Math.max(y,hi)}
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){const n=x+17*z,h=[v[n],v[n+1],v[n+18],v[n+17]],X=x0+x,Z=z0+z,m=this.planner.sample(X+.5,Z+.5),w=this.planner.hydrology(X+.5,Z+.5,elevation(h,.5,.5));const k=x+16*z;
   const profile=this.planner.waterProfile(X+.5,Z+.5,elevation(h,.5,.5));water[k]=(w.fluid??21)===21?(profile.mask>=0?Math.floor(profile.level+1e-7):SEA):w.water;const bp=this.planner.biomeProfile?.(X+.5,Z+.5,m);if(fluids){fluids[k]=w.fluid??21;const l=this.planner.lakeAt(X+.5,Z+.5);if(l?.f.type==='Glacial lake'&&l.rad<.94&&water[k]>Math.max(...h)/8+1.3&&noise(this.seed,X,Z,21,7261)>.03)ice[k]=1}rock[k]=bp?.rock??m.province.rock;
   const op=this.planner.ocean&&water[k]===SEA&&(w.fluid??21)===21?oceanProfile(this.seed,X+.5,Z+.5,elevation(h,.5,.5),m):null;
   materials[k]=op?.bed??((this.planner.landscape?water[k]>=SEA:water[k]>SEA)&&Math.max(...h)<(water[k]+1)*8?bp&&fluids[k]!==21?bp.rock:m.humidity>.45?5:3:
    bp?(Math.max(...h)-Math.min(...h)>7?bp.rock:bp.soil):this.planner.surface(X,Z,Math.max(...h),Math.min(...h),m))
  }
  t={v,materials,water,rock,fluids,ice,lo:lo/8,hi:hi/8};this.tiles.set(k,t);if(this.tiles.size>this.cacheLimit)this.tiles.delete(this.tiles.keys().next().value);this.waterTile(cx,cz);return t
 }
 slopeTile(cx,cz){return this.planner.isHeritage(cx*16,cz*16)?null:slopeTile(this.tile(cx,cz))}
 waterTile(cx,cz){if(this.planner.isHeritage(cx*16,cz*16))return null;const t=this.tile(cx,cz);
  if(t.sheet!==undefined)return t.sheet;
  // A broad dry tile can never contain a source (allow a generous margin).
  // No extra sampling or allocation on those tiles.
  const X=cx*16+8,Z=cz*16+8,edges=this.planner.edges(cx,cz).filter(f=>{
   if(!f.wet)return false;
   const d=f.b?Math.min(clipDist(X,Z,f.a,f.mid)[0],clipDist(X,Z,f.mid,f.b)[0]):Math.hypot(X-f.a.x,Z-f.a.z);
   return d<=f.w+2.5+Math.SQRT2*8+1e-6
  });
  t.sheet=t.lo>=SEA&&!edges.length&&!this.planner.lakesNear(cx,cz).length?null:waterSurfaceTile(t,this.planner,cx,cz,edges);
  if(t.sheet&&!t.sheet.wet)t.sheet=null;
  return t.sheet
 }
 stats(){return {...super.stats(),geologyTileBytes:this.tiles.size*768,waterSheetTiles:[...this.tiles.values()].filter(t=>t.sheet).length,waterSheetBytes:[...this.tiles.values()].reduce((n,t)=>n+(t.sheet?t.sheet.surface.byteLength+t.sheet.mask.byteLength+t.sheet.active.byteLength:0),0),slopeProfileTiles:[...this.tiles.values()].filter(t=>t.steep).length,slopeProfileBytes:[...this.tiles.values()].reduce((n,t)=>n+(t.steep?.cells.byteLength??0),0)}}
 chunk(cx,cy,cz,I,reg){
  if(!intersects(cx,cy,cz))return I.air;
  if(this.planner.isHeritage(cx*16,cz*16)&&this.legacyChunk)return this.legacyChunk(cx,cy,cz,I,reg);
  const y0=cy*16,y1=y0+16,x0=cx*16,z0=cz*16;
  if(y0>=336)return I.air;if(y1<=-100)return I.granite;
  const tile=this.tile(cx,cz),{v,materials,water,rock,fluids,ice,lo,hi}=tile;
  if(!this.planner.landscape&&y0>hi+40&&this.planner.sample(x0+8,z0+8).weights[11]<.60)return I.air;
  const features=this.planner.features(cx,cz),filter=p=>overlap(p.box,x0-1,y0-1,z0-1,x0+17,y1+1,z0+17);
  const add=features.add.filter(filter),cut=[...features.cut,...(y0<-18?this.planner.linksAt(cx,cz):[])].filter(filter),keep=features.keep.filter(filter),rich=this.planner.rich&&y0<=hi+4&&y1>-100&&hi>SEA+1.5,vol=add.length+cut.length>0||rich;
  const highest=Math.max(hi,...water);
  if(!vol&&y0>highest+1)return I.air;
  if(!vol&&y1<lo-34&&coordinateHash(this.seed,cx+cy*73,cz,2163)%5!==0)return I.granite;
  let out=fluids?.some(v=>v>65535)?new Uint32Array(4096):new Uint16Array(4096);const signs=vol?new Uint8Array(4913):null,changed=vol?new Uint8Array(4913):null,roofs=features.add.length?new Int16Array(289).fill(-32000):null;
  // Suppress volumetric rocks and cave perforations near the town platform
  // and inner grade apron. The same shared vertex mask applies to every chunk.
  if(this.planner.civicGrade&&tile.urbanMask===undefined){const m=new Uint8Array(289);for(let z=0;z<=16;z++)for(let x=0;x<=16;x++)m[x+17*z]=Number(this.planner.civicGrade.protected(x0+x,z0+z));tile.urbanMask=m;}
  const urbanMask=tile.urbanMask;

  if(roofs)for(let z=0;z<=16;z++)for(let x=0;x<=16;x++){const X=x0+x,Z=z0+z,idx=x+17*z;let top=-Infinity;for(const a of features.add)top=Math.max(top,upper(a,X,Z));if(Number.isFinite(top)&&!urbanMask?.[idx]&&this.planner.protection(X,Z)>.97)roofs[idx]=Math.round(top*4)*2;}
  if(vol){
   const density=rich?densityFields(this.seed,cx,cy,cz):null;
   if(rich&&!tile.wildMask){
    const allowed=new Uint8Array(289),clearance=new Float32Array(289),rugged=new Float32Array(289)
    for(let z=0;z<=16;z++)for(let x=0;x<=16;x++){
     const X=x0+x,Z=z0+z,n=x+17*z,top=v[n]/8,wet=this.planner.waterSurface(X,Z,top)
     allowed[n]=Number(!urbanMask?.[n]&&this.planner.protection(X,Z)>.97);clearance[n]=top-wet;rugged[n]=Math.min(1,this.planner.sample(X,Z).ridge/24+.35)
    }
    tile.wildMask={allowed,clearance,rugged}
   }
   const {allowed,clearance,rugged}=tile.wildMask??{};
   for(let z=0;z<=16;z++)for(let y=0;y<=16;y++)for(let x=0;x<=16;x++){
    const X=x0+x,Y=y0+y,Z=z0+z,h=v[x+17*z]/8-Y,idx=x+17*(y+17*z),base=h>0;
    // Small deterministic wall irregularity (no expensive noise for distant samples).
    let a=-Infinity,b=-Infinity;for(const p of add)a=Math.max(a,primitive(p,X,Y,Z));for(const p of cut)b=Math.max(b,primitive(p,X,Y,Z));
    if(a>-.8||b>-.8){const rough=.38*noise(this.seed,X+Y*.63,Z-Y*.31,4.3,2151)+.17*noise(this.seed,X-Y*.24,Z+Y*.71,2.2,2152);a+=rough;b+=rough}
    // Keep any feature crossing a protected boundary out of the reserved land.
    if((a>0||b>0)&&(urbanMask?.[x+17*z]||this.planner.protection(X,Z)<.97)){a=-Infinity;b=-Infinity}
    const retained=base&&keep.some(p=>primitive(p,X,Y,Z)>0);
    // Protect built sites by stamping them after the natural density pass.
    // Quantized actual vertex heights and canonical fields match all chunk faces.
    const n=x+17*z,q=density?densityDecision(density,idx,h,clearance[n],allowed[n],rugged[n]):0;
    const solid=(base||a>0||q===1)&&(b<=0||retained)&&(q!==-1||retained);signs[idx]=Number(solid);changed[idx]=Number(solid!==base)
   }
   if(rich&&!add.length&&!cut.length&&y1<lo-34&&!changed.some(Boolean)&&coordinateHash(this.seed,cx+cy*73,cz,2163)%5!==0)return I.granite;
  }
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
   const n=x+17*z,k=x+16*z,h=[v[n],v[n+1],v[n+18],v[n+17]],low=Math.min(...h),high=Math.max(...h),surface=materials[k],X=x0+x,Z=z0+z;
   const fault=Math.floor(9*noise(this.seed,X,Z,52,2161)),solidRock=rock[k];
   for(let y=y0;y<y1;y++){
    let id=I.air,off=y*8,mask=0,mod=false;
    if(vol){for(let i=0;i<8;i++){const j=x+(i&1)+17*(y-y0+((i>>1)&1)+17*(z+(i>>2)));mask|=signs[j]<<i;mod||=!!changed[j]}}
    const beneath=off+8<=low;
    // Where an additive rock has a continuous, unobstructed cap, use the
    // existing eighth-height terrain states for naturally faceted slopes;
    // keep the fully volumetric tetrahedral states on overhangs and cave walls.
    if(roofs&&mask&&mask!==255&&(mask&0x33)===0x33){
     const a=[roofs[n],roofs[n+1],roofs[n+18],roofs[n+17]],mn=Math.min(...a),mx=Math.max(...a);
     if(mn>=high&&mx-mn<=6&&mx>off&&mn<off+8&&!cut.some(p=>overlap(p.box,X-.1,y-.4,Z-.1,X+1.1,y+1.4,Z+1.1))){
      const offsets=a.map(v=>v-off),id=offsets.every(v=>v>=0&&v<=8)||offsets.every(v=>v%2===0)?layerId(I.limestone,offsets):encode(I.limestone,offsets.map(v=>clamp(v,0,8)));out[x+16*(z+16*(y-y0))]=id;continue;
     }
    }
    // Coherent strata and compact ore pockets below the thin soil mantle.
    const strata=()=>{const band=Math.floor((y+fault)/5),o=coordinateHash(this.seed,Math.floor(X/5)+Math.floor(y/4)*73,Math.floor(Z/5),2162);
     if(y<high/8-4&&o%31===0)return I.ore_rock;
     if(y<high/8-4&&band%5===0)return I.slate;
     if(y<high/8-4&&band%3===0)return solidRock===8?I.sandstone:I.limestone;
     return solidRock===8?I.sandstone:I.granite};
    if(mod){
     if(mask===255)id=strata();
     else if(mask)id=cavernCode(mask);
     else if(y<water[k]&&off>=high)id=fluids?.[k]??I.water;
    }else if(off>=high)id=y<water[k]?(fluids?.[k]??I.water):I.air;
    else if(beneath)id=off+8===high?surface:off<low-32?strata():surface===I.grass?I.dirt:surface;
    else{const a=h.map(k=>k-off);id=high-low<=6&&(a.every(v=>v>=0&&v<=8)||a.every(v=>v%2===0))?layerId(surface,a):encode(surface,a.map(k=>clamp(k,0,8)))}
    if(id===I.water&&ice?.[k]&&y===water[k]-1)id=I.ice??22;
    if(!id&&fluids?.[k]===21&&!ice?.[k]&&y===water[k]&&y>y0&&out[x+16*z+256*(y-y0-1)]===I.water&&!this.planner.roadbed?.tiles.has(cx+','+cz)&&water[k]>SEA&&water[k]-high/8>1&&water[k]-high/8<4.3&&!urbanMask?.[n]&&this.planner.protection(X,Z)>.98&&!(this.planner.pois?.at(X,Z))){
     const l=this.planner.lakeAt(X+.5,Z+.5);if(l?.f.fluid===21&&l.rad>.56&&l.rad<.97){const r=coordinateHash(this.seed,X,Z,7291),b=this.planner.biomeProfile(X,Z);if(r%37<(b?.habitat==='wet'?9:4)&&noise(this.seed,X,Z,13,7292)>-.18)id=r%5===0?66085:66084}
    }
    // Salt, glacial rock, rubble, and geological details use pre-existing
    // native destructible geometry, not meshes that ignore physics/magic.
    if(!id&&!mod&&y===Math.ceil(high/8)&&low===high&&y>=water[k]&&!urbanMask?.[n]&&this.planner.protection(X,Z)>.99){
     const r=coordinateHash(this.seed,X,Z,2171);if(r%113===0){const name=surface===I.sand||surface===I.sandstone?'sandstone':surface===I.limestone?'limestone':'granite';id=reg.compose(name,['fieldstone','boulder','scree','rock_spire'][r%4],(r>>>8)%4).id}
    }
    if(id>65535&&out instanceof Uint16Array)out=Uint32Array.from(out);out[x+16*(z+16*(y-y0))]=id
   }
  }
  return out
 }
}
