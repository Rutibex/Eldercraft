import {RealmStamp} from './realm-world.mjs?v=RL08B';
import {BuriedSites} from './buried-sites.mjs?v=RL08B'
import {LivingDepths} from './living-depths.mjs?v=RL08A'
import {Underworld} from './underworld.mjs?v=RL08B'
import {POIStamp} from './poi-system.mjs?v=RL08B'
import {Vaults} from './underworks.mjs?v=RL08A'
import {Streets} from './streets.mjs?v=RL08B'
import {Roadbed} from './roadbed.mjs?v=RL08B'
import {UrbanGrade} from './urban-grade.mjs'
// IW03B. Terrain and vegetation are generated as independent seeded passes,
// following the supplied Luanti V7 / Carpathian / Valleys / decoration and
// random-walk cave architecture. Original JS formulas and native voxels.
import {GeologyPlanner,ImperialGeologyTerrain} from './imperial-geology.mjs?v=LW07A';
import {coordinateHash,noise,SEA,intersects} from './imperial-terrain.mjs';
import {heritageDistance,PROVINCES} from './imperial-provinces.mjs?v=BL09';
import {LandscapeField,BIOMES} from './living-landscapes.mjs?v=LW07A';
import {FLORA,speciesFor,groundPalette} from './living-wilds-flora.mjs?v=LW07A';
import {Plant,isVegetation,floraPart,isWood,connectWood} from './imperial-vegetation.mjs?v=LW07A';
import {WildEcology} from './imperial-ecology.mjs?v=LW07A';
import {terrainId,decode,elevation} from '../environment/elevation.mjs';
import {mask as caveMask} from '../environment/cave.mjs';
export const IMPERIAL_03B_GENERATOR='maxxia-imperial-5';
const U=4294967296,smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,unit=(s,x,z,k)=>coordinateHash(s,x,z,k)/U;
const q4=h=>Math.round(clamp(h,-28,210)*4)/4,sq=x=>x*x;
const cache=(m,k,limit,f)=>{if(m.has(k)){const v=m.get(k);m.delete(k);m.set(k,v);return v}const v=f();m.set(k,v);if(m.size>limit)m.delete(m.keys().next().value);return v};
const bbox=(a,b,r)=>[Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.min(a[2],b[2])-r,Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r,Math.max(a[2],b[2])+r];
const overlap=(b,x,y,z,X,Y,Z)=>b[0]<=X&&b[3]>=x&&b[1]<=Y&&b[4]>=y&&b[2]<=Z&&b[5]>=z;
const cap=(a,b,r,ry=1)=>({type:'tube',a,b,r,ry,box:bbox(a,b,r*Math.max(1,ry))});
const ball=(a,rx,ry,rz)=>({type:'ball',a,rx,ry,rz,box:[a[0]-rx,a[1]-ry,a[2]-rz,a[0]+rx,a[1]+ry,a[2]+rz]});
function nearPrimitive(p,x,y,z,margin=.5){const a=p.a,dx=x-a[0],dy=y-a[1],dz=z-a[2];if(p.type==='ball')return sq(dx/(p.rx+margin))+sq(dy/(p.ry+margin))+sq(dz/(p.rz+margin))<1;
 const u=p.b[0]-a[0],v=(p.b[1]-a[1])/p.ry,w=p.b[2]-a[2],s=dy/p.ry,t=clamp((dx*u+s*v+dz*w)/(u*u+v*v+w*w||1),0,1);return sq(dx-u*t)+sq(s-v*t)+sq(dz-w*t)<sq(p.r+margin)}
const dist=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return [Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t),t]};
const R=132,GRID=7;export const TREE_GRID=GRID;
import {oceanBed,oceanProfile,MaritimeSites} from "./maritime.mjs?v=OC06";
export class WildsPlanner extends GeologyPlanner{
 constructor(seed,options){super(seed,options);this.ravines=new Map();this.ravineTiles=new Map();this.ravineCaves=new Map();this.wildFeatures=new Map();this.treeSites=new Map();this.vegetationTiles=new Map();this.plantTiles=new Map();this.startFeatures=null;this.ecology=new WildEcology(this);this.vertexMemo=new Map();this.landscape=options?.landscapes?new LandscapeField(seed):null;this.ocean=!!options?.ocean;this.marineSites=this.ocean?new MaritimeSites(seed,this):null;
  // Four different visible horizons around the central glade, seed-jittered.
  const jitter=(a,k)=> (unit(seed,a,0,k)-.5)*13;
  this.startX=0;this.startZ=this.rich?-190:0;
  this.hills=[
   {x:jitter(0,3101)-6,z:-59+jitter(0,3102),rx:34,rz:39,height:34,kind:'Cave escarpment'},
   {x:60+jitter(1,3101),z:jitter(1,3102)-8,rx:34,rz:48,height:22,kind:'Ravine ridge'},
   {x:jitter(2,3101)+9,z:63+jitter(2,3102),rx:46,rz:37,height:25,kind:'Wooded ridge'},
   {x:-62+jitter(3,3101),z:jitter(3,3102)+3,rx:38,rz:42,height:30,kind:'Broken limestone ridge'}].map(h=>({...h,x:h.x+this.startX,z:h.z+this.startZ}));
  this.entryRavine={id:'start',a:[42,-62+this.startZ],m:[35,-13+this.startZ],b:[47,53+this.startZ],width:7.2,depth:19,site:[35,-13+this.startZ]}
 }
 clear(){super.clear();this.underworld?.clear();this.buriedSites?.clear();for(const m of [this.ravines,this.ravineTiles,this.ravineCaves,this.wildFeatures,this.treeSites,this.vegetationTiles,this.plantTiles])m.clear();this.startFeatures=null;this.ecology.clear();this.vertexMemo.clear();this.landscape?.clear();this.marineSites?.clear()}
 // Ecology and terrain mesh use identical elevations; bounded integer sample memo.
 vertex(x,z,macro){
  const value=()=>{let h=super.vertex(x,z,macro);if(this.ocean&&h<-2&&!this.isHeritage(x,z))h=oceanBed(this.seed,x,z,h,macro??this.sample(x,z),this.protection(x,z));return this.civicGrade?.rows(x,z).length&&!this.isHeritage(x,z)?this.civicGrade.grade(x,z,h):h};
  if(!Number.isInteger(x)||!Number.isInteger(z)||macro)return value();return cache(this.vertexMemo,x+','+z,16384,value)
 }
 biomeProfile(x,z,m=this.sample(x,z)){return this.landscape?.choose(x,z,m.province)??null}
 geologyProfile(x,z,m=this.sample(x,z)){return this.landscape?.macro(x,z,m.province)??null}
 // Developer-only biome sampler: exact normal-world habitat positions.
 wildBiomeCandidates(id,limit=12){const bio=BIOMES.find(b=>b.id===id),pr=bio&&PROVINCES.find(p=>p.id===bio.province);if(!pr||!this.landscape)return [];
  const out=[];for(let ring=0;ring<=15&&out.length<limit;ring++){for(let a=-ring;a<=ring&&out.length<limit;a++)for(let b=-ring;b<=ring&&out.length<limit;b++){
   if(Math.max(Math.abs(a),Math.abs(b))!==ring)continue;const x=Math.floor(pr.x+a*117)+.5,z=Math.floor(pr.z+b*117)+.5,m=this.sample(x,z);if(m.province.id!==pr.id||this.biomeProfile(x,z,m)?.id!==id||this.isHeritage(x,z)||this.streets?.at(Math.floor(x),Math.floor(z))||this.realmSites?.near(x,z,5)||this.pois?.at(x,z))continue;
   const h=this.height(x,z);if(h<1.5||this.waterSurface(x,z,h)>h+.04||Math.abs(this.height(x+1,z)-h)>1.2||Math.abs(this.height(x,z+1)-h)>1.2)continue;
   out.push([x,h,z]);
  }}return out
 }
 biomeTint(x,z,m=this.sample(x,z)){return this.landscape?.tint(x,z,m)??m.tint}
 skyPalette(x,z){if(!this.landscape||this.isHeritage(x,z))return null;return this.landscape.atmosphere(x,z,this.sample(x,z))}
 geography(x,z){const a=super.geography(x,z);const b=this.biomeProfile(x,z);if(b){a.biomeId=b.id;a.subBiome=b.name;a.habitat=b.habitat;a.life=b.life;a.biomeTint=b.tint;a.biome=a.height<a.water-.04?(a.landform==='lake'?'Lake basin':a.landform==='river'?'River channel':'Open water'):b.name;}if(this.civicGrade?.influence(x,z)>0&&!this.isHeritage(x,z)){a.height=this.height(x,z);if(this.civicGrade.core(x,z)){a.water=SEA;a.landform=null;const p=this.sample(x,z).province;a.biome=b?.name??p.biomes[a.height<8?0:a.height>Math.max(55,p.base+26)?3:a.height>p.base+8?2:1]}}if(this.ocean&&!this.isHeritage(x,z)&&a.fluid===21&&a.water===SEA&&a.height<SEA-1.6){a.height=this.height(x,z);const p=oceanProfile(this.seed,x,z,a.height,this.sample(x,z));if(p){a.ocean=p.id;a.oceanName=p.name;a.oceanDepth=p.depth;a.oceanCurrent=p.current;a.oceanFog=p.fog;a.oceanFogRange=p.rangeFog;a.oceanFish=p.fish;a.oceanPlants=p.plants;a.biome=p.name}}return a}
 hydrology(x,z,raw){const a=super.hydrology(x,z,raw);if(this.civicGrade?.core(x,z)&&!this.isHeritage(x,z))return {...a,water:SEA,kind:null};return a}
 waterProfile(x,z,bed,edges){if(this.civicGrade?.core(x,z)&&!this.isHeritage(x,z))return {level:SEA,mask:4,kind:"sea"};return super.waterProfile(x,z,bed,edges)}
 startDistance(x,z){return Math.hypot(x-this.startX,z-this.startZ)}
 protection(x,z){const d=this.startDistance(x,z);if(d<112)return smooth((d-10)/19);return super.protection(x,z)}
 // Spatially varying ridge width/depth, canonical continuous ravine curves.
 ravine(i,j){return cache(this.ravines,i+','+j,1024,()=>{
  const r=k=>unit(this.seed,i,j,3200+k),x=(i+.28+.44*r(1))*R,z=(j+.28+.44*r(2))*R;
  if(this.startDistance(x,z)<138||r(3)>(this.rich?.78:.64)||this.protection(x,z)<.90)return null;
  const a=r(4)*Math.PI*2,d=[Math.cos(a),Math.sin(a)],t=[-d[1],d[0]],len=26+24*r(5),bend=(r(6)-.5)*25;
  const m=this.sample(x,z),depth=9+12*r(7)+m.ridge*.20,width=4+4*r(8);
  return {id:i+','+j,i,j,a:[x-d[0]*len,z-d[1]*len],m:[x+t[0]*bend,z+t[1]*bend],b:[x+d[0]*len,z+d[1]*len],width,depth,site:[x,z]}
 })}
 ravinesNear(cx,cz){return cache(this.ravineTiles,cx+','+cz,512,()=>{
  const x=cx*16+8,z=cz*16+8,out=[];
  const test=f=>{if(!f)return;const d=Math.min(dist(x,z,f.a,f.m)[0],dist(x,z,f.m,f.b)[0]);if(d<=f.width*1.9+12)out.push(f)};
  if(this.startDistance(x,z)<100)test(this.entryRavine);
  for(let j=Math.floor(z/R)-1;j<=Math.floor(z/R)+1;j++)for(let i=Math.floor(x/R)-1;i<=Math.floor(x/R)+1;i++)test(this.ravine(i,j));return out
 })}
 ravineProfile(x,z){let depth=0,near=Infinity;for(const f of this.ravinesNear(Math.floor(x/16),Math.floor(z/16))){
  const [a,t]=dist(x,z,f.a,f.m),[b,u]=dist(x,z,f.m,f.b),d=Math.min(a,b),frac=a<=b?t*.5:.5+u*.5;near=Math.min(near,d);
  const end=smooth(frac/.15)*smooth((1-frac)/.15),wall=1-smooth((d-f.width*.26)/(f.width*1.65));depth=Math.max(depth,f.depth*end*wall)
 }return {depth,near}}
 raw(x,z,m=this.sample(x,z)){
  // V7-style two independent height maps selected by a third field,
  // with independent Carpathian-style ridge and terrace amplitudes.
  const old=super.raw(x,z,m),d=this.startDistance(x,z),prot=this.protection(x,z);
  if(this.rich&&d<=10)return 10;
  if(prot<=0)return old;
  if(old< -3&&(!this.rich||d>=150)){if(this.landscape&&m.weights[9]>.15){
   const w=this.landscape.weights(x,z),reef=w[1],trench=w[5],lagoon=w[2],r=1-Math.abs(noise(this.seed,x,z,108,7131)),target=old+reef*(Math.max(old,-2.75)-old)*.76+lagoon*(Math.max(old,-6)-old)*.44-trench*(5+17*r**3);
   return q4(mix(old,target,m.weights[9]*prot))
  }return old}
  const n=(scale,salt)=>noise(this.seed,x,z,scale,salt),land=smooth((old+2)/8),
   select=smooth((n(135,3001)+.40)/1.10),low=6*n(76,3002)+4*n(28,3003),
   high=18+21*n(190,3004)+18*n(81,3005)+9*n(35,3006),
   ridge=(1-Math.abs(n(90,3010)))**4;
  const amph=clamp(.55+m.ridge*.022,.55,1.35);
  let h=old+prot*land*(mix(low,high,select)*amph+18*ridge*smooth((n(280,3011)+.45)/1.1)+2.8*n(15,3012));
  if(this.rich){
   // Independent lowlands, jagged uplands, terraces and rolling microrelief,
   // rather than uniform amplification. Flat habitat remains available.
   const choose=smooth((n(250,6201)+.28)/.95),ripple=1-Math.abs(n(64,6202)),shelf=n(155,6203),rough=smooth((n(460,6204)+.5)/1.1);
   const relief=8*n(36,6205)+3.5*n(12,6206)+1.2*n(5.5,6207)+rough*(15*ripple**5+8*shelf);
   h+=prot*land*choose*relief;
  }
  // Rich starting basin without the old 100 m flat reservation.
  // Gently fade out the local enhancement rather than a cliff at its border.
  if(d<150){let raise=0;for(const a of this.hills){const q=sq((x-a.x)/a.rx)+sq((z-a.z)/a.rz);raise+=a.height*Math.max(0,1-q)**1.65}
   const detail=4*n(27,3020)+1.1*n(8,3021);
   const local=10+raise+detail+3*n(44,3022);
   h=mix(h,mix(10,local,smooth((d-9)/14)),1-smooth((d-105)/45))
  }
  if(this.rich&&d<45){
   // A natural low-gradient saddle leading to the first cave. Prevent the
   // seed's small-scale height noise from creating an impassable cliff just
   // in front of the guaranteed walk-in mouth. No blocks or structures placed.
   const hill=this.hills[0],len=this.startDistance(hill.x,hill.z),ux=(hill.x-this.startX)/len,uz=(hill.z-this.startZ)/len;
   const dx=x-this.startX,dz=z-this.startZ,along=dx*ux+dz*uz,side=Math.abs(-dx*uz+dz*ux)
   if(along>=0&&along<=40){const weight=(1-smooth((side-2.4)/4.6))*smooth((along-7)/9)*(1-smooth((along-32)/8));h=mix(h,10+Math.min(31,along)*.10,weight)}
  }
  // Preserve existing caves, ravines and local starting hill silhouettes.
  if(this.landscape){const amount=prot*smooth((d-125)/85)*(m.weights[9]>.67?.8:land);
   h+=amount*this.landscape.relief(x,z,m,h);}
  const cut=this.ravineProfile(x,z).depth;
  h-=prot*land*cut;
  if(d<9)h=10;
  return q4(h)
 }
 // Inherited lattice drainage and native water sheet are unchanged, now fed
 // richer terrain. Capital centre remains a dry level site.
 startPlan(){if(this.startFeatures)return this.startFeatures;
  const add=[],cut=[],keep=[],features=[];
  const caveHill=this.hills[0],length=this.startDistance(caveHill.x,caveHill.z),dx=(caveHill.x-this.startX)/length,dz=(caveHill.z-this.startZ)/length,tx=-dz,tz=dx;
  const at=(r,b,y)=>[this.startX+dx*r+tx*b,y,this.startZ+dz*r+tz*b];
  const r0=31,entry=this.vertex(this.startX+dx*r0,this.startZ+dz*r0),p0=at(r0,0,entry+1.8),p1=at(r0+7,0,entry+.0),p2=at(r0+17,2,entry-3),p3=at(r0+31,4,entry-6),p4=at(r0+42,-4,entry-11);
  // A broad rock portal faces the glade. It is genuine carved density with
  // an approach and a native, progressively descending tunnel.
  add.push(ball(at(r0+7,0,entry+5),9.5,6.5,9.5));
  cut.push(cap(at(r0-4,0,entry+1.8),p1,3.25,1.12),cap(p1,p2,2.9,1.0),cap(p2,p3,3.15,1.1),ball(p3,8.5,5.8,7.4),cap(p3,p4,3.0,1.1),ball(p4,7,5,6.7));
  const fork=at(r0+24,-13,entry-7);cut.push(cap(p2,fork,2.7,1),ball(fork,6.8,4.5,5.8),cap(fork,p4,2.6,1));
  keep.push(cap([p3[0]+2,p3[1]-6,p3[2]],[p3[0]+2,p3[1]+6,p3[2]],1.05,.6));
  features.push({type:'Lanternmouth cave',x:Math.round(p0[0]),z:Math.round(p0[2]),y:entry,entrance:p0,interior:p2,path:[p0,p1,p2,p3,p4],detail:'Visible from the north of the glade. Broad entrance, branching chambers and a deep loop.'});
  const h=this.hills[3],a=[h.x+15,0,h.z+4],y=this.vertex(a[0],a[2]);a[1]=y;
  // Weathered free-standing double arch and needles at western ridge.
  add.push(ball([a[0],y+7,a[2]],8,10,7),ball([a[0]-6,y+5,a[2]+5],4,8,4));
  cut.push(cap([a[0],y+3,a[2]-9],[a[0],y+3,a[2]+9],3.1,1.04));
  features.push({type:'Splitstone arch',x:Math.round(a[0]),z:Math.round(a[2]),y,detail:'Tall natural arch overlooking the glade.'});
  const s=this.hills[2],sx=s.x-7,sz=s.z-18,sy=this.vertex(sx,sz);
  add.push(ball([sx,sy+5,sz],5,8,4),ball([sx+6,sy+3,sz+4],4,6,4));
  cut.push(ball([sx+2,sy+1,sz-2],5,2.6,5));
  features.push({type:'Wooded ridge',x:Math.round(sx),z:Math.round(sz),y:sy,detail:'Wooded limestone crags and overhanging shelter.'});
  this.startFeatures={add,cut,keep,features};return this.startFeatures
 }
 // Ravine-side entrances use a downward worm branch, with large rooms and
 // independent loop/side routes. Approach is on the ravine floor.
 ravineCave(f){return cache(this.ravineCaves,f.id,512,()=>{
   const dx=f.b[0]-f.a[0],dz=f.b[1]-f.a[1],len=Math.hypot(dx,dz),sgn=f.id==='start'?1:unit(this.seed,f.i,f.j,3250)>.5?1:-1,tx=-dz/len*sgn,tz=dx/len*sgn,[x,z]=f.m,base=this.vertex(x,z);
   if(base<SEA+1||this.protection(x,z)<.97)return null;
   const at=(r,l,y)=>[x+tx*r+dx/len*l,y,z+tz*r+dz/len*l],a=at(0,0,base+3.1),b=at(f.width,0,base+2),c=at(f.width+10,4,base-2),d=at(f.width+22,5,base-7),e=at(f.width+18,-13,base-10);
   return {add:[],keep:[],cut:[cap(a,b,3,1.0),cap(b,c,2.9,1.04),cap(c,d,3.1,1.0),ball(d,8.5,5.3,7.8),cap(c,e,2.75,1.05),ball(e,5.7,4.4,6.1),cap(e,d,2.7,1)],features:[{type:'Ravine cave',x:Math.round(a[0]),z:Math.round(a[2]),y:base,entrance:a,interior:c,path:[a,b,c,d,e],detail:'Large opening cut into the ravine wall; descending branching tunnel.'}]}
 })}
 features(cx,cz){return cache(this.wildFeatures,cx+','+cz,512,()=>{
  const x=cx*16,z=cz*16,old=super.features(cx,cz),out={add:old.add.slice(),cut:old.cut.slice(),keep:old.keep.slice(),sites:old.sites.slice()};
  const append=d=>{if(!d)return;let any=false;for(const k of ['add','cut','keep'])for(const p of d[k])if(overlap(p.box,x-2,-128,z-2,x+18,384,z+18)){out[k].push(p);any=true}if(any)out.sites.push(...d.features)};
  if(this.startDistance(x+8,z+8)<135)append(this.startPlan());
  // Cave routes may extend 40 m from a ravine center; include one-cell pad.
  for(let j=Math.floor(z/R)-1;j<=Math.floor((z+16)/R)+1;j++)for(let i=Math.floor(x/R)-1;i<=Math.floor((x+16)/R)+1;i++){const f=this.ravine(i,j);if(f&&Math.hypot(f.m[0]-x-8,f.m[1]-z-8)<60)append(this.ravineCave(f))}
  if(Math.hypot(x-35,z+13-this.startZ)<66)append(this.ravineCave(this.entryRavine));return out
 })}
 survey(x,z,radius=400){const out=super.survey(x,z,radius),add=f=>{if(Math.hypot(f.x-x,f.z-z)<=radius)out.push(f)};
  if(this.startDistance(x,z)<=radius+100)for(const f of this.startPlan().features)add(f);
  const rav=f=>{if(!f)return;const [a,b]=f.m;if(Math.hypot(a-x,b-z)>radius+55)return;const y=this.vertex(a,b);add({type:'Ravine',x:Math.round(a),z:Math.round(b),y,detail:'Deep open cut with a walkable floor and natural cliff walls.'});for(const s of this.ravineCave(f)?.features??[])add(s)};
  rav(this.entryRavine);for(let j=Math.floor((z-radius)/R)-1;j<=Math.floor((z+radius)/R)+1;j++)for(let i=Math.floor((x-radius)/R)-1;i<=Math.floor((x+radius)/R)+1;i++)rav(this.ravine(i,j));
  return out.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)||a.type.localeCompare(b.type))
 }
 // A visible walk-in entrance and ravine access must remain clear of trunks.
 clearForPlants(x,z,y,small=false){
  if(this.underworld?.surfaceReserved(x,z))return false;
  if(this.civicGrade?.influence(x,z)>0&&this.streets){
   // Keep trees rooted in real gardens/parks, never clear a trunk with
   // the building stamp and leave a floating canopy. Allow small plants
   // only on the unpaved cells; check a wider neighbourhood for trees.
   const offsets=small?[0]:[-4,0,4];
   for(const dx of offsets)for(const dz of offsets){
    const X=Math.floor(x+dx),Z=Math.floor(z+dz),a=this.streets.at(X,Z);
    if(!a)continue;
    const cx=Math.floor(X/16),cz=Math.floor(Z/16),road=this.roadbed?.columns(cx,cz)?.get(X-cx*16+16*(Z-cz*16));
    if(this.streets.graded(a,road))return false;
   }
  }
  if(this.realmSites?.near(x,z,small?0:5)||this.pois?.near(x,z,small?0:4))return false;if(this.startDistance(x,z)<(small?3:10)||heritageDistance(x,z)<24||this.ravineProfile(x,z).near<5)return false;
  if(this.startDistance(x,z)<90){const f=this.startPlan().features[0];if(dist(x,z,[this.startX,this.startZ],[f.x,f.z])[0]<4.4||Math.hypot(x-f.x,z-f.z)<8)return false}
  const f=this.features(Math.floor(x/16),Math.floor(z/16));if(f.add.some(p=>[0,2,5].some(d=>nearPrimitive(p,x,y+d,z,.85)))||f.cut.some(p=>[-.8,0,1].some(d=>nearPrimitive(p,x,y+d,z,.65))))return false;
  return true
 }
 site(i,j){return cache(this.treeSites,i+','+j,1536,()=>{
  const r=k=>unit(this.seed,i,j,3300+k),originX=Math.floor((i+.23+.54*r(1))*GRID),originZ=Math.floor((j+.23+.54*r(2))*GRID),D=this.startDistance(originX,originZ),m=this.sample(originX+.5,originZ+.5),p=PROVINCES.indexOf(m.province);
  const biome=this.biomeProfile(originX,originZ,m),density=biome?.trees??[.77,.93,.94,.34,.68,.94,.62,.55,.54,.75,.64,.82][p],forest=clamp(.68+.62*noise(this.seed,originX,originZ,47,3320)+.39*noise(this.seed,originX,originZ,132,3321),.10,1.35);
  if(r(3)>density*forest*(D<80?1.75:1))return null;
  let chosen=null;
  // Search a small owned cell for a rootable site instead of abandoning
  // entire forest patches at the first sloping corner.
  for(const [dx,dz] of [[0,0],[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2],[1,-1],[-1,1]]){
   const x=clamp(originX+dx,i*GRID+1,(i+1)*GRID-2),z=clamp(originZ+dz,j*GRID+1,(j+1)*GRID-2),d=this.startDistance(x,z);
   if(this.protection(x,z)<(d<95?.22:.82))continue;
   const hs=[this.vertex(x,z),this.vertex(x+1,z),this.vertex(x+1,z+1),this.vertex(x,z+1)],y=Math.ceil(Math.max(...hs)),lo=Math.min(...hs),h=this.height(x+.5,z+.5);
   if(h<1.8||y>172||y-lo>1.12||this.nativeRoot&&!this.nativeRoot(x,y,z)||this.waterSurface(x+.5,z+.5,h)>h+.035||!this.clearForPlants(x,z,h))continue;
   chosen={x,z,y,lo,h};break
  }if(!chosen)return null;
  const {x,z,y,lo,h}=chosen;const bp=this.biomeProfile(x,z,m),fol=bp?.foliage??p;
  const oldForm=p===1?'mushroom':p===4||p===8?'pine':p===5?'palm':p===9?'palm':p===2?'weeping':p===6?'hivewood':p===7?'dead':p===3?'cactus':p===10?'crystal':p===11?'sky':'oak';
  const species=speciesFor(bp,r(4))??(bp?.form==='none'?null:({mushroom:'brownfungal',weeping:'gloam',hivewood:'amber'}[oldForm]??oldForm));
  if(!species)return null;
  const [form,leafTexture,barkTexture,size]=FLORA[species]??FLORA.oak,stage=r(17)<.14?'sapling':r(17)>.92?'ancient':'mature',factor=size*(stage==='sapling'?.54:stage==='ancient'?1.30:1);
  const cells=new Map(),wood=kind=>floraPart(kind,barkTexture),leaf=kind=>floraPart(kind,leafTexture??'ghost'),dirs=[[1,0],[0,1],[-1,0],[0,-1]],rotation=Math.floor(r(21)*4);
  const put=(X,Y,Z,id,root=false,priority=false)=>{const k=X+','+Y+','+Z;if(!cells.has(k)||root||priority)cells.set(k,[X,Y,Z,id,root])};
  const height=(a,b)=>clamp(Math.round((a+(b-a)*r(5))*factor),2,31);
  const trunk=(len,kind='trunk')=>{if(this.nativeRoot||y>lo+.001)put(x,y-1,z,0,true);for(let j=0;j<len;j++)put(x,y+j,z,wood(j===0?'root':j===len-1?'slim':kind),false,true)};
  // Rounded, perforated crown clusters. Irregular semitransparent shell,
  // no expense from thousands of individual leaf meshes. Leave air pockets
  // between branches; the tree's native woody parts stay solid and mineable.
  const crown=(ax,ay,az,rx,ry,rz,kind='leaf',dense=false)=>{
   rx*=stage==='sapling'?.75:stage==='ancient'?1.13:1;rz*=stage==='sapling'?.75:stage==='ancient'?1.13:1;ry*=stage==='sapling'?.73:1;
   for(let dz=-Math.ceil(rz);dz<=Math.ceil(rz);dz++)for(let dy=-Math.ceil(ry);dy<=Math.ceil(ry);dy++)for(let dx=-Math.ceil(rx);dx<=Math.ceil(rx);dx++){
    const q=sq(dx/Math.max(.5,rx))+sq(dy/Math.max(.5,ry))+sq(dz/Math.max(.5,rz)),n=unit(this.seed,ax+dx+dy*19,az+dz,3340+rotation);
    if(q>1.06||!dense&&((q>.86&&n<.14)||(q<.30&&n<.08)))continue;
    put(ax+dx,ay+dy,az+dz,leaf(dy>ry*.65?'cap':kind))
   }
  };
  const branch=(u,v,Y,l,up=1)=>{for(let j=1;j<=l;j++){const B=Y+Math.floor((j-1)*up/Math.max(1,l-1));put(x+u*j,B,z+v*j,wood(u?'branchX':'branchZ'),false,true);if(j<l){const next=Y+Math.floor(j*up/Math.max(1,l-1));for(let t=B+1;t<=next;t++)put(x+u*j,t,z+v*j,wood('slim'),false,true)}}};
  let len=height(6,10);
  if(['redwood','jungle giant'].includes(form)){
   len=height(16,23);trunk(len,'thick');for(let j=0;j<4;j++){const [u,v]=dirs[(j+rotation)%4];put(x+u,y,z+v,wood('root'),false,true);const l=stage==='sapling'?1:2+Math.floor(r(9+j)*2),Y=y+len-3-(j%2)*2;branch(u,v,Y,l,1);crown(x+u*l,Y+2,z+v*l,2.25,1.65,2.25,'crown')}crown(x,y+len,z,form==='redwood'?2.4:3.25,form==='redwood'?3:1.75,form==='redwood'?2.4:3.25,'crown');
   if(form==='redwood'&&len>16){branch(1,0,y+len-8,2,1);crown(x+2,y+len-7,z,1.5,1.2,1.5)}
  }else if(['giantfungus','shelf fungus','puffball','mushroom'].includes(form)){
   len=height(...(form==='giantfungus'?[13,21]:form==='shelf fungus'?[7,12]:form==='puffball'?[3,6]:[5,10]));trunk(len,form==='puffball'?'slim':'thick');
   const rad=form==='giantfungus'?4.35:form==='shelf fungus'?2.9:form==='puffball'?2.35:3.1;
   crown(x,y+len,z,rad,form==='puffball'?2.0:1.5,rad,'crown',true);
   if(form==='shelf fungus')for(let n=3;n<len;n+=3)crown(x+(n%2?2:-2),y+n,z,2.1,.9,1.65,'cap',true)
   if(form==='giantfungus'){for(const [u,v] of dirs){for(let j=1;j<=2;j++)put(x+u*3,y+len-j,z+v*3,leaf('cap'));if(species==='tallfungal'&&r(20+u+v)<.6)put(x+u*3,y+len-3,z+v*3,66076)}}
  }else if(form==='pine'){
   len=height(10,16);trunk(len,'slim');const start=Math.max(2,Math.floor(len*.27)),baseRad=(species==='dwarfPine'?2.1:3.05)*(stage==='sapling'?.68:stage==='ancient'?1.14:1);
   for(let j=start;j<=len;j++){
    const t=(j-start)/Math.max(1,len-start),tier=1-.17*((j-start)%3),rad=Math.max(.88,baseRad*(1-t)**.73*tier);
    for(let dz=-Math.ceil(rad);dz<=Math.ceil(rad);dz++)for(let dx=-Math.ceil(rad);dx<=Math.ceil(rad);dx++){
     if(dx*dx+dz*dz>rad*rad+.35||dx*dx+dz*dz>rad*rad*.83&&unit(this.seed,x+dx+j*13,z+dz,3351)<.10)continue;
     put(x+dx,y+j,z+dz,leaf(j===len?'cone':'leaf'))
    }
    if((j-start)%3===0&&rad>=1.75)for(let d=0;d<4;d++){const [u,v]=dirs[(d+rotation)%4];branch(u,v,y+j,1,0)}
   }
   // A live needle tip above the woody core.
   put(x,y+len+1,z,leaf('cone'));
  }else if(form==='palm'){
   len=height(8,13);trunk(len,'palm');for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]])for(let j=1;j<= (stage==='sapling'?2:4);j++)put(x+u*j,y+len-(j>=3?j-2:0),z+v*j,leaf(Math.abs(u)>0?'frondX':'frondZ'));crown(x,y+len,z,1.0,.95,1.0,'crown')
  }else if(form==='bamboo'){
   len=height(8,15);trunk(len,'slim');for(const [u,v] of dirs.slice(0,3)){const H=Math.max(2,len-2-Math.floor(r(15+u+v)*3));for(let j=0;j<H;j++)put(x+u,y+j,z+v,wood('slim'),false,true);for(let j=Math.floor(H*.65);j<=H;j+=2)put(x+2*u,y+j,z+2*v,leaf(u?'frondX':'frondZ'))}crown(x,y+len,z,1.2,1.1,1.2,'cap')
  }else if(['petrified','spire','ice spire','giant crystal','crystal'].includes(form)){
   len=height(form==='crystal'?3:6,form==='crystal'?6:14);if(this.nativeRoot||y>lo+.001)put(x,y-1,z,0,true);const id=form==='petrified'?wood('thick'):form==='spire'?floraPart('cone','goldcap'):Plant.crystal;for(let j=0;j<len;j++)put(x,y+j,z,id,false,true);for(const [u,v] of dirs){const l=Math.max(1,Math.round(len*(.25+r(12+u+v)*.45)));for(let j=0;j<l;j++)put(x+u,y+j,z,id,false,true)}
  }else if(form==='dead'){
   len=height(5,10);trunk(len,'trunk');for(const [u,v] of dirs.slice(0,3))branch(u,v,y+len-3,2,2)
  }else if(form==='cactus'){
   len=height(3,6);if(this.nativeRoot||y>lo+.001)put(x,y-1,z,0,true);for(let j=0;j<len;j++)put(x,y+j,z,Plant.cactus);if(len>3)for(const [u,v] of dirs.slice(0,2)){put(x+u,y+1,z+v,Plant.cactus);put(x+u,y+2,z+v,Plant.cactus)}
  }else{
   const droop=['willow','mangrove','weeping'].includes(form),slender=['birch','cypress'].includes(form),flat=form==='acacia';len=height(flat?5:slender?7:6,flat?8:slender?13:11);trunk(len,slender?'slim':'thick');
   if(form==='mangrove')for(const [u,v] of dirs)for(let j=0;j<=2;j++){const X=x+u*(3-j),Z=z+v*(3-j);put(X,y+j,Z,wood(u?'branchX':'branchZ'),false,true);if(j<2)put(X,y+j+1,Z,wood('slim'),false,true)}
   for(let j=0;j<4;j++){const [u,v]=dirs[(j+rotation)%4];if(r(10+j)<.16&&j>1)continue;const l=stage==='sapling'?1:flat||droop?3:slender?1:2+(r(12+j)>.6?1:0),Y=y+len-3+(j%2);branch(u,v,Y,l,1);crown(x+u*l,Y+2,z+v*l,flat?2.1:slender?1.25:1.85,flat?1.0:1.6,flat?2.1:slender?1.25:1.85,'crown');if(droop)for(let n=1;n<=Math.min(4,len-1);n++)put(x+u*l,y+len-n,z+v*l,leaf('cap'))}
   crown(x,y+len,z,slender?1.8:flat?2.85:form==='broad'?2.85:2.3,slender?2.7:flat?1.05:2.0,slender?1.8:flat?2.85:form==='broad'?2.85:2.3,'leaf')
  }
  return {x,z,y,h,p,fol,form,len,species,stage,leafTexture,barkTexture,cells:connectWood([...cells.values()])};
 })}
 vegetation(cx,cz){return cache(this.vegetationTiles,cx+','+cz,192,()=>{
  const X=cx*16,Z=cz*16,cells=new Map(),trees=[],put=row=>{const [x,y,z,id,root]=row;if(x>=X&&x<X+16&&z>=Z&&z<Z+16){const k=x+','+y+','+z;if(!cells.has(k)||root||!cells.get(k)[4]&&isWood(id)&&!isWood(cells.get(k)[3]))cells.set(k,row)}};
  for(let j=Math.floor((Z-9)/GRID);j<=Math.floor((Z+24)/GRID);j++)for(let i=Math.floor((X-9)/GRID);i<=Math.floor((X+24)/GRID);i++){const t=this.site(i,j);if(t){for(const row of t.cells)put(row);if(t.x>=X&&t.x<X+16&&t.z>=Z&&t.z<Z+16)trees.push({x:t.x,z:t.z,y:t.y,form:t.form,province:PROVINCES[t.p].id,len:t.len,species:t.species,stage:t.stage})}}
  // Simple block decorations follow Luanti's fill ratio / noise patch and
  // place-on rules. Low native tufts, bushes, fungi and crystals.
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){const r=k=>unit(this.seed,cx*8+i,cz*8+j,3400+k),x=X+i*2+Math.floor(r(1)*2),z=Z+j*2+Math.floor(r(2)*2),h=this.height(x+.5,z+.5),Y=Math.ceil(h),m=this.sample(x,z),p=PROVINCES.indexOf(m.province);
   const b=this.biomeProfile(x,z,m),chance=clamp((.46+m.humidity*.44+noise(this.seed,x,z,34,3420)*.64)*(b?.cover??1),.02,.95);if(r(3)>chance||Y-h>.28||h<1.4||this.waterSurface(x+.5,z+.5,h)>h+.05||!this.clearForPlants(x,z,h,true)||this.nativeRoot&&!this.nativeRoot(x,Y,z))continue;
   if(this.nativeRoot)put([x,Y-1,z,0,true]);
   const mat=groundPalette(b,p),v=r(4),kind=b?.habitat==='fungal'&&v<.45?floraPart('mush',mat.cap):b?.habitat==='rock'&&p===10&&v<.30?Plant.crystal:b?.habitat==='arid'&&p===3&&v<.15?Plant.cactus:v<.18?floraPart('bush',mat.shrub):v<.32?floraPart('fern',mat.fern):v<.48&&['meadow','wet','fungal'].includes(b?.habitat)?floraPart('blossom',mat.flower):floraPart('grass',mat.grass);
   put([x,Y,z,kind,false])
  }
  const understory=this.ecology.addUnderstory(cx,cz,put);
  const rows=[...cells.values()];return {rows,trees,understory,lo:rows.length?Math.min(...rows.map(r=>r[1])):Infinity,hi:rows.length?Math.max(...rows.map(r=>r[1])):-Infinity}
 })}
 // Small, harvestable ground species use the existing Maxxia catalogue and
 // the native RPG growth/season/harvest system; stable patch slot IDs.
 legacyPlants(cx,cz){return cache(this.plantTiles,cx+','+cz,256,()=>{
  const X=cx*16,Z=cz*16,out=[];for(let i=0;i<25;i++){const r=k=>unit(this.seed,cx,cz,3500+i*13+k),x=X+.7+i%5*3+r(1)*1.8,z=Z+.7+Math.floor(i/5)*3+r(2)*1.8,h=this.height(x,z),m=this.sample(x,z);
   if(r(3)>.46+m.humidity*.43||h<1.5||this.waterSurface(x,z,h)>h+.06||Math.abs(this.height(x+.35,z)-h)>.48||Math.abs(this.height(x,z+.35)-h)>.48||!this.clearForPlants(x,z,h,true))continue;
   const tree=this.site(Math.floor(x/GRID),Math.floor(z/GRID));if(tree&&Math.hypot(tree.x+.5-x,tree.z+.5-z)<.75)continue;
   const actual=this.nativePlantSurface?this.nativePlantSurface(x,h,z):h;if(actual===null)continue;out.push({x,y:actual,z,province:m.province.name,kind:r(4),angle:r(5)*Math.PI*2,tint:.86+r(6)*.25,slot:i})
  }return out
 })}
 plants(cx,cz){
  const rows=this.ecology.plants(cx,cz)
  return rows.filter(a=>{
   const x=Math.floor(a.x),z=Math.floor(a.z),town=this.streets?.at(x,z)
   if(town&&(!this.rich||this.streets.graded(town,this.roadbed?.columns(Math.floor(x/16),Math.floor(z/16))?.get((x%16+16)%16+16*((z%16+16)%16)))))return false
   return !this.pois?.at(a.x,a.z)
  })
 }
 stats(){return {...super.stats(),...this.ecology.stats(),wildHeightMemo:this.vertexMemo.size,wildRavines:this.ravines.size,wildRavineTiles:this.ravineTiles.size,wildFeatureTiles:this.wildFeatures.size,wildTreeSites:this.treeSites.size,wildVegetationTiles:this.vegetationTiles.size,wildPlantTiles:this.plantTiles.size}}
}
export class ImperialWildsTerrain extends ImperialGeologyTerrain{
 constructor(seed,options){super(seed,options);this.planner=new WildsPlanner(seed,{rich:options?.rich??options?.routes?.terrainVersion===6,landscapes:options?.landscapes??options?.routes?.landscapeVersion===1,ocean:options?.ocean??options?.routes?.oceanVersion===1});this.skyPlans=new Map()
  if(options?.routes?.seed===seed){this.planner.routeGraph=options.routes;this.planner.roadbed=new Roadbed(options.routes,this.planner)}
  if(this.planner.roadbed&&options.routes.districts)this.planner.streets=new Streets(options.routes)
  if(options?.routes?.districts?.urbanVersion===1){this.planner.civicGrade=new UrbanGrade(options.routes);this.planner.civicGrade.attachRoads(options.routes)}
  if(this.planner.streets)this.vaults=new Vaults(options.routes.districts)
  if(options?.routes?.realms){this.realmSites=new RealmStamp(options.routes.realms,this.planner);this.planner.realmSites=this.realmSites}
  if(options?.routes?.pois){this.pois=new POIStamp(options.routes.pois,this.planner);this.planner.pois=this.pois}
  if(options?.routes?.seed===seed&&options.routes.terrainVersion===6){this.planner.underworld=new Underworld(seed,this.planner,options.routes);this.depths=new LivingDepths(seed);this.planner.buriedSites=new BuriedSites(seed,this.planner,this.depths)}
  if(options?.routes?.pois?.wildernessVersion===1){
   this.plantGround=new Map()
   const groundI={air:0,grass:1,dirt:2,sand:3,gravel:4,clay:5,granite:6,limestone:7,sandstone:8,ore_rock:9,slate:19,water:21},groundReg={compose:()=>({id:25})}
   const read=(x,y,z)=>{
    const cx=Math.floor(x/16),cy=Math.floor(y/16),cz=Math.floor(z/16),k=cx+','+cy+','+cz
    const a=cache(this.plantGround,k,128,()=>super.chunk(cx,cy,cz,groundI,groundReg))
    const id=typeof a==='number'?a:a[x-cx*16+16*((z-cz*16)+16*(y-cy*16))];return id>24&&!terrainId(id)&&!caveMask(id)?25:id
   }
   const supportive=b=>b>0&&b!==21&&b!==25
   this.planner.nativeRoot=(x,y,z)=>{
    if(this.planner.isHeritage(x,z))return false;
    const b=read(x,y-1,z)
    if(!supportive(b)||read(x,y,z)!==0)return false
    if(caveMask(b)){const m=caveMask(b);let n=0;for(const a of [1,2,16,32])if(m&a)n++;if(n<3)return false}
    if(terrainId(b)){const q=decode(b);if(elevation(q.h,.5,.5)<.05)return false}
    return true
   }
   this.planner.nativeAquaticSurface=(x,y,z,w)=>{
    if(this.planner.isHeritage(x,z))return null;
    const X=Math.floor(x),Z=Math.floor(z),u=x-X,v=z-Z;
    for(let Y=Math.floor(y)+1;Y>=Math.floor(y)-2;Y--){
     const b=read(X,Y,Z);if(!supportive(b)||caveMask(b))continue;
     const top=terrainId(b)?clamp(elevation(decode(b).h,u,v),0,1):1;
     if(top<.02)continue;const actual=Y+top,above=read(X,Y+1,Z);
     if(Math.abs(actual-y)>.6||actual>=w-.22||(above!==0&&above!==21))return null;
     if(w-actual>1.05&&above!==21)return null;
     return actual
    }return null
   }
   this.planner.nativePlantSurface=(x,y,z)=>{
    if(this.planner.isHeritage(x,z))return null;
    const X=Math.floor(x),Z=Math.floor(z),level=Math.floor(y+.001)
    // Sample the actual native ground, not merely the height-field floor.
    for(let Y=level+1;Y>=level-2;Y--){
     const b=read(X,Y,Z);if(!supportive(b))continue
     if(caveMask(b))return null
     const top=terrainId(b)?Math.min(1,Math.max(0,elevation(decode(b).h,x-X,z-Z))):1
     if(top<=.01)continue
     const surface=Y+top;if(Math.abs(surface-y)<=.55&&read(X,Y+1,Z)===0)return surface
     return null
    }
    return null
   }
  }
 }
 slopeTile(cx,cz){
  const original=super.slopeTile(cx,cz);if(!this.planner.roadbed?.tiles.has(cx+','+cz))return original;const tile=this.tile(cx,cz);if(tile.iaSlope!==undefined)return tile.iaSlope;
  const h=new Map();for(const [i,r] of this.planner.roadbed?.columns(cx,cz)??[])if(Math.max(...r.h)-Math.min(...r.h)>6)h.set(i,r.h);
  if(!h.size)return tile.iaSlope=original;
  const cells=original?.cells.slice()??new Uint8Array(256);let lo=original?.lo??Infinity,hi=original?.hi??-Infinity;
  for(const [i,v] of h){cells[i]=1;lo=Math.min(lo,Math.min(...v)/8);hi=Math.max(hi,Math.max(...v)/8)}
  return tile.iaSlope={v:tile.v,materials:tile.materials,cells,count:cells.reduce((n,v)=>n+v,0),lo,hi,roadHeights:h}
 }
 chunk(cx,cy,cz,I,reg){
  const natural=this.wildChunk(cx,cy,cz,I,reg),architecture=this.depths&&cy*16<96?new Uint8Array(4096):null,base=this.stampedChunk(cx,cy,cz,I,reg,natural,architecture),buried=this.planner.buriedSites?.build(base,cx,cy,cz,I,architecture)??base;const deep=architecture?this.depths.apply(buried,cx,cy,cz,this.tile(cx,cz),this.planner.isHeritage(cx*16,cz*16),natural,architecture):buried;const marine=this.planner.marineSites?.stamp(deep,cx,cy,cz,I)??deep;return this.realmSites?.build(marine,cx,cy,cz,I)??marine
 }
 stampedChunk(cx,cy,cz,I,reg,natural=this.wildChunk(cx,cy,cz,I,reg),architecture=null){
  const uw=this.planner.underworld,base=natural,roads=this.planner.roadbed
  const streets=this.planner.streets,key=cx+','+cz,heritage=this.planner.isHeritage(cx*16,cz*16)
  if(cy*16< -72&&uw){const deep=uw.build(heritage?I.granite:base,cx,cy,cz,I,reg,architecture);const v=this.vaults?.build(deep,cx,cy,cz,I,reg,architecture)??deep;return this.pois?.build(v,cx,cy,cz,I,architecture)??v}
  if(!roads||heritage)return base
  const built=streets?.tiles.has(key),paved=(!built&&!roads.near([cx,cy,cz]))?base:roads.pave(base,cx,cy,cz,I,this.tile(cx,cz))
  const town=built?streets.build(paved,cx,cy,cz,I,this.tile(cx,cz),roads.columns(cx,cz)):paved
  if(architecture&&(built||town!==base))for(let i=0;i<4096;i++)if((typeof town==="number"?town:town[i])!==(typeof natural==="number"?natural:natural[i]))architecture[i]=1;
  const v=this.vaults?.build(town,cx,cy,cz,I,reg,architecture)??town,final=this.pois?.build(v,cx,cy,cz,I,architecture)??v
  return uw?.build(final,cx,cy,cz,I,reg,architecture)??final
 }
 // Sky island vegetation and springs use the real rock shell as support.
 // A source is placed on top of an island, followed by a descending connected
 // path and a falling column. No source cubes are suspended in empty air.
 skyRows(deck,I,reg){const k=deck.p.join(',');return cache(this.skyPlans,k,128,()=>{
  const {p,rx,ry,rz,form}=deck,rows=new Map(),base=new Map(),put=(x,y,z,id,root=false)=>{const k=[x,y,z].join(',');if(!rows.has(k)||root)rows.set(k,[x,y,z,id,root])},read=(x,y,z)=>{const X=Math.floor(x/16),Y=Math.floor(y/16),Z=Math.floor(z/16),key=X+','+Y+','+Z;let a=base.get(key);if(a===undefined){a=super.chunk(X,Y,Z,I,reg);base.set(key,a)}return typeof a==='number'?a:a[x-X*16+16*(z-Z*16)+256*(y-Y*16)]},solid=id=>id&&id!==21&&!(id>=6800&&id<=6818)&&!(id>=66000&&id<=66028),top=(x,z)=>{for(let y=Math.ceil(p[1]+ry+4);y>=Math.floor(p[1]-ry-4);y--)if(solid(read(x,y,z))&&!read(x,y+1,z))return y+1;return null};
  if(['Floating forests','Hanging gardens','Crystal archipelagos','Levitation fields','Cascading heights'].includes(form)){for(const [dx,dz] of [[-.27,-.22],[-.28,.30],[.10,0]]){const x=Math.round(p[0]+rx*dx),z=Math.round(p[2]+rz*dz),y=top(x,z);if(y===null)continue;
   if(terrainId(read(x,y-1,z))||caveMask(read(x,y-1,z)))put(x,y-1,z,I.dirt,true);
   const cryst=form==='Crystal archipelagos'||form==='Levitation fields',len=cryst?5:7;
   for(let j=0;j<len;j++)put(x,y+j,z,cryst?Plant.crystal:Plant['thick1']);
   for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)if(dx*dx+dz*dz<=4.8)put(x+dx,y+len,z+dz,cryst?Plant['cone11']:Plant['crown11']);
   if(!cryst)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){put(x+dx,y+len-1,z+dz,Plant[dx?'branchX1':'branchZ1']);if(form==='Hanging gardens')for(let j=0;j<3;j++)put(x+dx*2,y+len-j,z+dz*2,Plant.cap11)}
  }}
  if(form==='Cascading heights'){const z=Math.round(p[2]),start=Math.round(p[0]+rx*.48),sourceY=top(start,z);if(sourceY!==null){
    const flow=[];let last=sourceY,ok=true,dropped=false;flow.push([start,last,z,6800]);
    for(let i=1;i<=Math.ceil(rx*.75)+5;i++){const x=start+i,t=top(x,z);
     if(t!==null&&t>last){ok=false;break}
     if(t!==null){for(let y=last;y>=t;y--)if(!read(x,y,z))flow.push([x,y,z,y===last?6800+Math.min(7,i):6808]);last=t;continue}
     const bottom=Math.max(-28,Math.floor(this.planner.height(x+.5,z+.5)));if(last-bottom<5){ok=false;break}
     for(let y=last;y>=bottom;y--){const id=read(x,y,z);if(solid(id)||id===21)break;flow.push([x,y,z,y===last?6800+Math.min(7,i):6808])}dropped=true;break;
    }if(ok&&dropped)for(const r of flow)put(...r)
   }}
  return connectWood([...rows.values()])
 })}
 skyStamp(base,cx,cy,cz,I,reg){if(!this.planner.landscape||cy*16>335||this.planner.isHeritage(cx*16,cz*16))return base;
  const X=cx*16,Y=cy*16,Z=cz*16,m=this.planner.sample(X+8,Z+8);if(m.weights[10]+m.weights[11]<.22||Y+16<this.tile(cx,cz).lo-1)return base;const sites=this.planner.features(cx,cz).sites.filter(a=>a.deck);if(!sites.length)return base;let out=typeof base==='number'?null:base;
  for(const s of sites){const d=s.deck;if(Math.abs(d.p[2]-Z-8)>d.rz+10||Math.abs(d.p[0]-X-8)>d.rx+18)continue;
   for(const [x,y,z,id,root] of this.skyRows(d,I,reg)){if(x<X||x>=X+16||y<Y||y>=Y+16||z<Z||z>=Z+16)continue;const i=x-X+16*(z-Z)+256*(y-Y),b=out?out[i]:base;if(root?!b:!!b)continue;out??=new Uint16Array(4096).fill(base);if(id>65535&&out instanceof Uint16Array)out=Uint32Array.from(out);out[i]=id}
  }return out??base
 }
 wildChunk(cx,cy,cz,I,reg){
  const natural=super.chunk(cx,cy,cz,I,reg),base=this.skyStamp(natural,cx,cy,cz,I,reg);if(this.plantGround){const k=cx+','+cy+','+cz;this.plantGround.set(k,typeof base==='number'?base:base.slice());if(this.plantGround.size>128)this.plantGround.delete(this.plantGround.keys().next().value)}if(!intersects(cx,cy,cz)||this.planner.isHeritage(cx*16,cz*16))return base;
  const y=cy*16;if(y>=240||y+16< -30)return base;
  const t=this.tile(cx,cz);if(y>t.hi+(this.planner.landscape?42:33)||y+16<t.lo-1)return base;
  const v=this.planner.vegetation(cx,cz);if(y>v.hi||y+16<=v.lo)return base;
  let a=typeof base==='number'?null:base;
  for(const [x,Y,z,id,root] of v.rows){if(Y<y||Y>=y+16)continue;const k=(x-cx*16)+16*((z-cz*16)+16*(Y-y)),b=a?a[k]:base;
   if(root){if(!terrainId(b)&&!(this.plantGround&&caveMask(b)))continue;a??=new Uint16Array(4096).fill(base);a[k]=I.dirt;continue}
   if(b!==I.air)continue;a??=new Uint16Array(4096).fill(base);if(id>65535&&a instanceof Uint16Array)a=Uint32Array.from(a);a[k]=id
  }
  return a??base
 }
}
