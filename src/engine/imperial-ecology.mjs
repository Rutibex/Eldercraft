// IW03D: deterministic microhabitats, native understory patches and harvestable
// colonies. No global mutable RNG or per-frame scan. All sites have one owner.
import {coordinateHash,noise,SEA} from './imperial-terrain.mjs';
import {PROVINCES} from './imperial-provinces.mjs?v=BL09';
import {groundPalette} from './living-wilds-flora.mjs?v=LW07A';
import {Plant,floraPart} from './imperial-vegetation.mjs?v=LW07A';
const U=4294967296,unit=(s,x,z,k)=>coordinateHash(s,x,z,k)/U,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cache=(m,k,n,fn)=>{if(m.has(k)){const v=m.get(k);m.delete(k);m.set(k,v);return v}const v=fn();m.set(k,v);if(m.size>n)m.delete(m.keys().next().value);return v};
const GRID=6,HS=12,TREE_GRID=7;
export class WildEcology{
 constructor(planner){this.p=planner;this.seed=planner.seed;this.habitats=new Map();this.underSites=new Map();this.colonies=new Map();this.harvestTiles=new Map();this.groundSites=new Map()}
 clear(){for(const a of [this.habitats,this.underSites,this.colonies,this.harvestTiles,this.groundSites])a.clear()}
 nearestTree(x,z){let best=Infinity,count=0;for(let j=Math.floor((z-6)/TREE_GRID);j<=Math.floor((z+6)/TREE_GRID);j++)for(let i=Math.floor((x-6)/TREE_GRID);i<=Math.floor((x+6)/TREE_GRID);i++){const t=this.p.site(i,j);if(!t)continue;const d=Math.hypot(t.x+.5-x,t.z+.5-z);best=Math.min(best,d);if(d<6.5)count++}return {distance:best,count}}
 habitat(x,z){const i=Math.floor(x/HS),j=Math.floor(z/HS);return cache(this.habitats,i+','+j,1536,()=>{
  const X=i*HS+6,Z=j*HS+6,p=this.p,h=p.height(X,Z),m=p.sample(X,Z),pi=PROVINCES.indexOf(m.province),near=this.nearestTree(X,Z);
  const fields=[[0,0],[5,0],[-5,0],[0,5],[0,-5]].map(([a,b])=>{const x=X+a,z=Z+b,y=p.height(x,z);return [y,p.waterSurface(x,z,y)]});
  const bank=fields.some(([y,w])=>w>y+.08)||h<SEA+3,rough=Math.max(...fields.map(x=>x[0]))-Math.min(...fields.map(x=>x[0])),patch=noise(this.seed,X,Z,35,3610), moisture=clamp(m.humidity+(bank?.32:0)+noise(this.seed,X,Z,40,3611)*.18,0,1);
  const bio=p.biomeProfile?.(X,Z,m);let kind=bank?'wet':bio?.habitat??(rough>7?'rock':pi===8||h>Math.max(66,m.province.base+37)?'alpine':pi===3||pi===6&&moisture<.42?'arid':pi===1?'fungal':near.count>0&&patch>-.48?'woodland':patch>.28&&moisture>.38?'scrub':'meadow');
  // A woodland gap remains genuinely open; foliage isn't spread evenly.
  return {kind,shade:near.count,moisture,rough,bank,patch,province:m.province.name,p:pi,h,cover:bio?.cover??1,biomeId:bio?.id??null,flora:groundPalette(bio,pi)}
 })}
 validSite(x,z,treeClear=.95,small=true){
  const p=this.p,h=p.height(x,z),m=p.sample(x,z);
  if(h<1.35||h>174||p.waterSurface(x,z,h)>h+.045||!p.clearForPlants(x,z,h,small)||Math.abs(p.height(x+.35,z)-h)>.54||Math.abs(p.height(x,z+.35)-h)>.54)return null;
  const t=p.site(Math.floor(x/TREE_GRID),Math.floor(z/TREE_GRID));if(t&&Math.hypot(t.x+.5-x,t.z+.5-z)<treeClear)return null;
  const actual=p.nativePlantSurface?p.nativePlantSurface(x,h,z):h;if(actual===null)return null;return {x,y:actual,z,province:m.province.name,p:PROVINCES.indexOf(m.province)}
 }
 // 16-metre-owned districts, 0–2 colonies each. A cohort shares one species
 // seed and habitat, rather than choosing a random ingredient for each member.
 colonyTile(cx,cz){return cache(this.colonies,cx+','+cz,384,()=>{
  const X=cx*16,Z=cz*16,out=[],occupied=[];
  const r=(i,k)=>unit(this.seed,cx,cz,3700+i*89+k),hab=this.habitat(X+8,Z+8);
  const richness=hab.kind==='wet'||hab.kind==='fungal'?1:hab.kind==='woodland'||hab.kind==='scrub'?.85:hab.kind==='rock'||hab.kind==='alpine'?.60:.68;
  // Larger contiguous gaps between colonies, even in a fertile province.
  const count=(r(0,0)<richness*hab.cover?1:0)+(r(1,0)<richness*.45*hab.cover?1:0);
  for(let c=0;c<count;c++){
   let center=null;
   for(let t=0;t<7;t++){const x=X+3.1+r(c,1+t*2)*9.8,z=Z+3.1+r(c,2+t*2)*9.8,a=this.validSite(x,z,1.25);if(!a||occupied.some(q=>Math.hypot(q.x-x,q.z-z)<5.1))continue;center=a;break}
   if(!center)continue;const env=this.habitat(center.x,center.z),type=env.kind;
   const n=6+Math.floor(r(c,18)*7),radius=type==='wet'?3.6:type==='meadow'?3.7:3.1;
   const rotation=r(c,19)*Math.PI*2,kind=r(c,20),comp=r(c,21),rows=[];
   // Golden-angle points form irregular rings, with bank colonies stretched
   // along a low-gradient ribbon. Reject each invalid micro-position.
   for(let k=0;k<n*2&&rows.length<n;k++){
    let a=rotation+k*2.39996323,rr=k===0?.0:radius*Math.sqrt((k+.5)/(n*2)),dx=Math.cos(a)*rr,dz=Math.sin(a)*rr;
    if(type==='wet'){dx*=1.2;dz*=.57}
    const x=center.x+dx,z=center.z+dz,site=this.validSite(x,z,1.02);
    if(!site||site.province!==center.province||occupied.some(q=>Math.hypot(q.x-x,q.z-z)<.83)||rows.some(q=>Math.hypot(q.x-x,q.z-z)<.83))continue;
    // Never allow a member to sprawl beyond the source tile plus the renderer's 4m pad.
    if(x<X-3.5||x>X+19.5||z<Z-3.5||z>Z+19.5)continue;
    const companion=k>0&&k%6===5;
    rows.push({...site,habitat:type,kind:companion?comp:kind,companion,angle:r(c,30+k)*Math.PI*2,tint:.89+r(c,62+k)*.20,slot:'c'+c+'m'+k,colony:'c'+c})
   }
   if(rows.length<3)continue;
   for(const q of rows)occupied.push(q);out.push({x:center.x,y:center.y,z:center.z,habitat:type,province:center.province,kind,rows})
  }return out
 })}
 plants(cx,cz){return cache(this.harvestTiles,cx+','+cz,256,()=>{
  const groups=this.colonyTile(cx,cz),out=groups.flatMap(g=>g.rows);
  if(this.p.landscape&&(this.p.lakesNear(cx,cz).length||this.p.edges(cx,cz).some(f=>f.wet)||this.p.height(cx*16+8,cz*16+8)<SEA+7))for(let k=0;k<12;k++){const r=n=>unit(this.seed,cx,cz,3950+k*19+n),x=cx*16+1+(k%4)*3.8+r(0)*2,z=cz*16+1+Math.floor(k/4)*5+r(1)*2.5,h=this.p.height(x,z),w=this.p.waterSurface(x,z,h),d=w-h;
    if(d<.45||d>11||r(2)>.73||this.p.civicGrade?.core(x,z)||this.p.pois?.at(x,z)||this.p.isHeritage(x,z))continue;
    const q=this.p.lakeAt?.(x,z);if(q?.f.fluid&&q.f.fluid!==21)continue;
    const m=this.p.sample(x,z),b=this.p.biomeProfile(x,z,m),sea=w<=SEA+.01&&m.province.id==='isles';
    const actual=this.p.nativeAquaticSurface?this.p.nativeAquaticSurface(x,h,z,w):h;if(actual===null)continue;
    out.push({x,y:actual,z,province:m.province.name,p:PROVINCES.indexOf(m.province),habitat:sea?'reef':d<1.6?'littoral':'freshwater',aquatic:true,marine:sea,depth:w-actual,kind:r(3),angle:r(4)*Math.PI*2,tint:.85+r(5)*.24,slot:'a'+k,biomeId:b?.id});
  }
  // Keep a few old unchanged solitary specimens, preserving their original IDs
  // and selection semantics. The rest retire; their old ledger keys are not reused.
  const old=this.p.legacyPlants(cx,cz);let n=0;
  for(const q of old){if(n>=2)break;if(unit(this.seed,cx,cz,3890+q.slot)>.15||out.some(v=>Math.hypot(v.x-q.x,v.z-q.z)<1.05))continue;out.push(q);n++}
  return out
 })}
 reserved(x,z){for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const cx=Math.floor(x/16)+dx,cz=Math.floor(z/16)+dz;
  // Only centres within 5m of a tile can overlap it. Cheap rejection first.
  if(x<cx*16-5||x>cx*16+21||z<cz*16-5||z>cz*16+21)continue;
  if(this.plants(cx,cz).some(a=>Math.hypot(a.x-x,a.z-z)<.89))return true
 }return false}
 ground(x,z){return cache(this.groundSites,x+','+z,8192,()=>{const p=this.p,site=this.validSite(x+.5,z+.5,1.35);if(!site||this.reserved(x+.5,z+.5))return null;
  const hs=[p.vertex(x,z),p.vertex(x+1,z),p.vertex(x+1,z+1),p.vertex(x,z+1)],y=Math.ceil(Math.max(...hs));
  // Native placement only in actual air; avoid unsupported floating shrubs.
  if(y-site.y>.42||Math.max(...hs)-Math.min(...hs)>.86||p.nativeRoot&&!p.nativeRoot(x,y,z))return null;
  return {...site,x,z,y}
 })}
 underSite(i,j){return cache(this.underSites,i+','+j,2048,()=>{
  const X=i*GRID,Z=j*GRID,r=k=>unit(this.seed,i,j,3650+k),hab=this.habitat(X+4,Z+4),density={wet:.88,woodland:.94,fungal:.96,scrub:.88,meadow:.38,rock:.33,arid:.48,alpine:.48}[hab.kind]??.5;
  if(r(0)>clamp(density*hab.cover+hab.patch*.20,hab.biomeId?.03:.16,.98))return null;
  const ox=X+1+Math.floor(r(1)*(GRID-2)),oz=Z+1+Math.floor(r(2)*(GRID-2)),candidates=[];
  for(let dy=0;dy<GRID;dy++)for(let dx=0;dx<GRID;dx++)candidates.push([X+dx,Z+dy,Math.hypot(X+dx-ox,Z+dy-oz)+unit(this.seed,X+dx,Z+dy,3658)*.45]);
  candidates.sort((a,b)=>a[2]-b[2]);let a=null;for(const [x,z] of candidates){a=this.ground(x,z);if(a)break}if(!a)return null;
  const {x,z,y,p}=a,mat=hab.flora,bark=p===8||p===1||p===11?1:p===2||p===7?2:0,rows=[],used=new Set(),sites=[];
  const put=(X,Y,Z,id,root=false)=>{const k=X+','+Y+','+Z;if(!used.has(k)){used.add(k);rows.push([X,Y,Z,id,root])}};
  const add=(X,Z,form,main=false)=>{const s=main?a:this.ground(X,Z);if(!s||s.p!==p)return false;const Y=s.y;if(this.p.nativeRoot)put(X,Y-1,Z,0,true);
   if(form==='fern'){put(X,Y,Z,floraPart('fern',mat.fern));sites.push({x:X,z:Z,y:Y,height:.68,form})}
   else if(form==='flowering'){put(X,Y,Z,floraPart('youngBush',mat.shrub));put(X,Y+1,Z,floraPart('blossom',mat.flower));sites.push({x:X,z:Z,y:Y,height:1.47,form})}
   else if(form==='bramble'){put(X,Y,Z,floraPart('thicket',mat.shrub));put(X,Y+1,Z,floraPart('youngBush',mat.shrub));sites.push({x:X,z:Z,y:Y,height:1.84,form})}
   else if(form==='sapling'){const n=r(8)>.48?2:1;for(let k=0;k<n;k++)put(X,Y+k,Z,floraPart('sapling',p===8?'birchbark':p===1?'fungalstem':p===7?'deadbark':p===11?'skybark':'oakbark'));put(X,Y+n,Z,floraPart('youngBush',mat.shrub));if(!this.p.nativeRoot&&n===2&&r(9)>.5)put(X,Y+n,Z+1,floraPart('youngBush',mat.shrub));sites.push({x:X,z:Z,y:Y,height:n+.84,form})}
   else{put(X,Y,Z,floraPart('youngBush',mat.shrub));sites.push({x:X,z:Z,y:Y,height:.84,form:'shrub'})}
   return true
  };
  const k=r(3),form=hab.kind==='woodland'||hab.kind==='fungal'?(k<.22?'log':k<.48?'sapling':k<.70?'bramble':k<.86?'shrub':'fern'):hab.kind==='wet'?(k<.25?'flowering':k<.53?'shrub':'fern'):hab.kind==='scrub'?(k<.48?'bramble':k<.75?'flowering':'sapling'):hab.kind==='meadow'?(k<.42?'flowering':k<.83?'fern':'shrub'):k<.25?'sapling':k<.55?'shrub':'fern';
  if(form==='log'){
   const axis=r(4)<.5,sgn=r(5)<.5?-1:1,n=2+Math.floor(r(6)*2);let length=0;
   for(let k=0;k<n;k++){const X=x+(axis?k*sgn:0),Z=z+(axis?0:k*sgn),t=k===0?a:this.ground(X,Z);if(!t||t.y!==y)break;if(this.p.nativeRoot)put(X,y-1,Z,0,true);put(X,y,Z,axis?Plant.logX:Plant.logZ);length++}
   if(length)sites.push({x,z,y,height:.47,form:'log',length})
   if(length<2)add(x,z,'shrub',true)
  }else add(x,z,form,true);
  const n=Math.round((hab.kind==='woodland'||hab.kind==='fungal'||hab.kind==='scrub'?4+Math.floor(r(12)*3):hab.kind==='wet'?3+Math.floor(r(12)*2):1+Math.floor(r(12)*3))*hab.cover);
  const neighbours=candidates.filter(q=>Math.hypot(q[0]-x,q[1]-z)>0&&Math.hypot(q[0]-x,q[1]-z)<3.5).sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z)||a[2]-b[2]);let placed=0;
  for(let k=0;k<neighbours.length&&placed<n;k++){const [X,Z]=neighbours[k];if(sites.some(t=>t.x===X&&t.z===Z))continue;
   const variant=form==='bramble'&&placed<3?'bramble':form==='flowering'&&placed<2?'flowering':r(20+k)>.44?'fern':'shrub';if(add(X,Z,variant))placed++}
  return rows.length?{x,z,y,form,habitat:hab.kind,rows,sites}:null
 })}
 addUnderstory(cx,cz,put){const X=cx*16,Z=cz*16,sites=[];
  // Exactly owned 6 m patches with a one-cell halo for crowns/logs. Independent
  // visitation order and neighbouring chunk boundaries cannot duplicate blocks.
  for(let j=Math.floor((Z-3)/GRID);j<=Math.floor((Z+18)/GRID);j++)for(let i=Math.floor((X-3)/GRID);i<=Math.floor((X+18)/GRID);i++){const u=this.underSite(i,j);if(!u)continue;for(const row of u.rows)put(row);for(const t of u.sites)if(t.x>=X&&t.x<X+16&&t.z>=Z&&t.z<Z+16)sites.push({...t,habitat:u.habitat})}
  return sites
 }
 stats(){return {habitatTiles:this.habitats.size,understorySites:this.underSites.size,colonyTiles:this.colonies.size,harvestTiles:this.harvestTiles.size,understoryGround:this.groundSites.size}}
}
function X0(i){return i*GRID}
