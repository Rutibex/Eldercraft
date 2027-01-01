import {alignPOIPanel} from './poi-orientation.mjs';
import {compilePOIArchitecture} from './poi-architecture.mjs?v=RL08B';
// IW14. Compact, seed-baked, individually authored points of interest.
// Coordinates are selected at world creation. Streaming only stamps the baked design.
import {coordinateHash} from './imperial-terrain.mjs'
import {WildernessPOIs} from './wilderness-pois.mjs?v=BL09'
import {markersOf} from './aetherstone.mjs?v=BL09'
export const POI_DENSITY=Object.freeze({major:9,minor:6})
const CELL=200, LIMIT=8000, key=(x,z)=>x+','+z, sq=(x,z)=>Math.max(Math.abs(x),Math.abs(z));
const hashId=id=>{let h=2166136261;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const intersect=(a,b)=>a[0]<b[3]&&b[0]<a[3]&&a[2]<b[5]&&b[2]<a[5]
const rect=(x,z,r)=>[x-r,-128,z-r,x+r+1,384,z+r+1]
const overlaps=(a,b)=>intersect(a,b)&&a[1]<b[4]&&b[1]<a[4]
const expand=(a,n)=>[a[0]-n,a[1],a[2]-n,a[3]+n,a[4],a[5]+n]
function boxIndex(boxes){
 const tiles=new Map(),size=128
 const keys=b=>{const a=[];for(let i=Math.floor(b[0]/size);i<=Math.floor((b[3]-1)/size);i++)for(let j=Math.floor(b[2]/size);j<=Math.floor((b[5]-1)/size);j++)a.push(key(i,j));return a}
 function add(b){for(const k of keys(b)){if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(b)}}
 boxes.forEach(add)
 return {add,hit:b=>keys(b).some(k=>(tiles.get(k)||[]).some(a=>intersect(a,b)))}
}
export function planPOIs(plan,g,records,p,anchors,progress=()=>{}){
 const authored=Object.values(records).filter(r=>r.kind==='poi'&&r.design&&!r.repeatOnly).sort((a,b)=>Number(a.id.includes('.atlas.'))-Number(b.id.includes('.atlas.'))||Number(b.layer==='underground')-Number(a.layer==='underground')||Number(b.tier==='major')-Number(a.tier==='major')||b.design.size[0]*b.design.size[2]-a.design.size[0]*a.design.size[2]||a.id.localeCompare(b.id))
 const regions=Object.fromEntries(anchors.map(a=>[a.id,{landKm2:0,existing:0,majorTarget:0,minorTarget:0,majorPlaced:0,minorPlaced:0,majorCapacity:0,minorCapacity:0}]))
 const candidates=Object.fromEntries(anchors.map(a=>[a.id,[]]))
 const protectedBoxes=plan.sites.map(s=>expand(s.box,24));if(g.terrainVersion===6){
  // Keep the glade and actual natural landmarks, not an arbitrary 230 m
  // wilderness exclusion square. Reserve the native rock/cave primitives.
  protectedBoxes.push(rect(0,-190,18))
  const f=p.startPlan()
  for(const a of [...f.add,...f.cut,...f.keep])protectedBoxes.push(expand(a.box,4))
 }
 for(const r of g.districts.remnants||[]){protectedBoxes.push(rect(r.x,r.z,32));if(r.vault)protectedBoxes.push([r.vault.x-80,-128,r.vault.z-52,r.vault.x+r.vault.east+80,384,r.vault.z+110]);if(r.vault?.cave)protectedBoxes.push(rect(r.vault.cave[0],r.vault.cave[2],62))}
 for(const e of g.edges)for(const [x,,z] of e.path)protectedBoxes.push(rect(x,z,12))
 const blocked=boxIndex(protectedBoxes),occupied=boxIndex([])
 for(const n of plan.sites)if(n.kind!=='prison'&&regions[n.province])regions[n.province].existing++
 for(const r of g.districts.remnants||[])regions[r.province].existing++
 let count=0
 for(let z=-LIMIT+CELL/2;z<LIMIT;z+=CELL)for(let x=-LIMIT+CELL/2;x<LIMIT;x+=CELL){
  if(p.isHeritage(x,z))continue
  const a=p.geography(x,z),h=a.height,water=p.waterSurface(x,z,h)
  if(h<=water+.25||!regions[a.province])continue
  regions[a.province].landKm2+=CELL*CELL/1e6
  const X=x+(coordinateHash(plan.seed,x,1401,z)%61)-30,Z=z+(coordinateHash(plan.seed,x,1402,z)%61)-30
  if(p.isHeritage(X,Z)||Math.max(Math.abs(X),Math.abs(Z))>LIMIT-100)continue
  const q=p.geography(X,Z),v=p.waterSurface(X,Z,q.height)
  if(q.province!==a.province||q.height<=v+1||blocked.hit(rect(X,Z,24)))continue
  candidates[a.province].push({x:X,z:Z,biome:q.biome,rank:coordinateHash(plan.seed,X,1403,Z)})
  if(++count%500===0)progress('Surveying adventure density')
 }
 for(const a of anchors){const r=regions[a.id];r.landKm2=Math.round(r.landKm2*100)/100;r.majorTarget=Math.max(0,Math.round(r.landKm2*POI_DENSITY.major)-r.existing);r.minorTarget=Math.round(r.landKm2*POI_DENSITY.minor)}
 const sites=[],unplaced=[],slots=[]
 function attempt(r,c,spacing=110,local=false){
  const d=r.design,[w,h,depth]=d.size,x=c.x-Math.floor(w/2),z=c.z-Math.floor(depth/2),underground=r.layer==='underground',drop=underground?d.depth:0
  if(r.biomes?.length&&!r.biomes.includes(c.biome))return null
  const approach=2*drop+2,ex=x+d.entry[0],mouthZ=z-approach,ext=[x-2,-128,mouthZ-2,x+w+2,384,z+depth+2];
  if(ext[0]<-LIMIT||ext[2]<-LIMIT||ext[3]>LIMIT||ext[5]>LIMIT||blocked.hit(ext)||occupied.hit(expand(ext,spacing)))return null
  let low=Infinity,high=-Infinity
  // Use the actual continuous terrain across the authored footprint and approach, not only its centre.
  const samples=[[ex,mouthZ],[ex-1,mouthZ],[ex+1,mouthZ],[ex,z-1]]
  for(let X=x-1;X<=x+w;X+=Math.max(1,Math.min(4,w)))for(let Z=z-1;Z<=z+depth;Z+=Math.max(1,Math.min(4,depth)))samples.push([X,Z])
  samples.push([x+w,z+depth],[x+w,z-1],[x-1,z+depth])
  for(let Z=mouthZ;Z<z;Z+=3)samples.push([ex,Z])
  for(const [X,Z] of samples){
   if(p.isHeritage(X,Z))return null
   const q=p.geography(X,Z),v=p.waterSurface(X,Z,q.height)
   if(q.province!==r.province||q.height-v<.75)return null
   low=Math.min(low,q.height);high=Math.max(high,q.height)
  }
  if(high-low>Math.min(d.maxRelief??5,local?5:Infinity))return null
  // Level threshold must meet the undisturbed ground immediately outside.
  if(local){
   const ey=Math.ceil(p.vertex(ex,mouthZ))
   for(let dz=1;dz<=3;dz++){
    const q=p.geography(ex,mouthZ-dz)
    if(q.height-p.waterSurface(ex,mouthZ-dz,q.height)<.75||Math.abs(p.vertex(ex,mouthZ-dz)-ey)>1.5)return null
   }
  }
  const y=Math.ceil(p.vertex(ex,mouthZ))-drop-1
  if(underground&&y+h>low-2||y-5< -128||y+Math.max(h,drop+4)>=384)return null
  const box=[x-1,y-5,mouthZ-1,x+w+1,underground?Math.max(y+h,Math.ceil(high)+5):Math.max(y+h,Math.ceil(high)+23),z+depth+1]
  return {id:r.id,name:r.name,province:r.province,biome:c.biome,layer:r.layer,tier:r.tier,category:r.category,origin:[x,y,z],entry:[ex,y+1+drop,mouthZ],box,design:d}
 }
 // The 200 m grid remains the density survey. At full atlas scale, a second
 // independently jittered 100 m grid supplies alternative terrain-compatible
 // placements in provinces where rare underground footprints compete.
 let alternate=null
 function fallback(){
  if(alternate)return alternate
  alternate=Object.fromEntries(anchors.map(a=>[a.id,[]]))
  for(let z=-LIMIT+50;z<LIMIT;z+=100)for(let x=-LIMIT+50;x<LIMIT;x+=100){
   const X=x+(coordinateHash(plan.seed,x,1404,z)%41)-20,Z=z+(coordinateHash(plan.seed,x,1405,z)%41)-20
   if(p.isHeritage(X,Z)||Math.max(Math.abs(X),Math.abs(Z))>LIMIT-100||blocked.hit(rect(X,Z,24)))continue
   const a=p.geography(X,Z);if(!alternate[a.province]||a.height<=p.waterSurface(X,Z,a.height)+1)continue
   alternate[a.province].push({x:X,z:Z,biome:a.biome,rank:coordinateHash(plan.seed,X,1406,Z)})
  }
  return alternate
 }
 // Handcrafted discoveries belong near the places adventurers actually walk.
 // Reserve a diverse starter circuit and regional settlement hinterlands first;
 // the remaining unique designs still populate the continental wilderness.
 const used=new Set(),neighborhoods=[]
 function commit(r,placed){
  if(g.terrainVersion===6&&placed.layer==='underground')placed.portal=true
  placed.adVersion=1;sites.push(bakePOISite(plan.seed,placed));occupied.add(placed.box)
  regions[r.province][r.tier+'Placed']++;used.add(r.id)
 }
 for(const q of g.districts.guildReservations||[]){
  const r=records[q.id],d=r.design,[x,y,z]=q.origin,[w,h,depth]=d.size;
  commit(r,{id:r.id,name:r.name,province:r.province,biome:p.geography(x+Math.floor(w/2),z+Math.floor(depth/2)).biome,layer:r.layer,tier:r.tier,category:r.category,origin:q.origin,entry:[x+d.entry[0],y+1,z-2],box:[x-1,y-5,z-3,x+w+1,y+Math.max(h,24),z+depth+1],design:d,urbanHall:true,townNode:q.node,townName:q.town,localApproach:true});
 }
 function neighborhood(n,requests,min,max,spacing,step){
  const pool=[]
  for(let dz=-max;dz<=max;dz+=step)for(let dx=-max;dx<=max;dx+=step){
   const x=n.x+dx+(coordinateHash(plan.seed,n.x+dx,2601,n.z+dz)%11)-5,z=n.z+dz+(coordinateHash(plan.seed,n.x+dx,2602,n.z+dz)%11)-5
   const radius=Math.hypot(x-n.x,z-n.z)
   if(radius<min||radius>max||p.isHeritage(x,z)||blocked.hit(rect(x,z,5)))continue
   const q=p.geography(x,z);if(q.province!==n.province||q.height-p.waterSurface(x,z,q.height)<1)continue
   pool.push({x,z,biome:q.biome,rank:coordinateHash(plan.seed,x,2603,z)})
  }
  const selected=[]
  for(let i=0;i<requests.length;i++){
   const [category,target,angle,layer,pattern]=requests[i]
   const a=angle+(coordinateHash(plan.seed,n.x,2620+i,n.z)/4294967296-.5)*.55
   const tx=n.x+Math.cos(a)*target,tz=n.z+Math.sin(a)*target
   const options=authored.filter(r=>!used.has(r.id)&&r.province===n.province&&r.category===category&&(!layer||r.layer===layer)&&(!pattern||pattern.test(r.name)))
    .sort((u,v)=>coordinateHash(plan.seed,n.x,hashId(u.id),n.z)-coordinateHash(plan.seed,n.x,hashId(v.id),n.z))
   // A tight ring nearest the requested bearing; if terrain is too steep, try
   // an alternate bearing or larger radius instead of flattening an entire hill.
   let result=null,chosen=null
   for(const r of options.slice(0,10)){
    const d=r.design,offsetX=d.entry[0]-Math.floor(d.size[0]/2),offsetZ=-Math.floor(d.size[2]/2)-2*(r.layer==='underground'?d.depth:0)-2
    const ordered=pool.slice().sort((u,v)=>Math.hypot(u.x+offsetX-tx,u.z+offsetZ-tz)-Math.hypot(v.x+offsetX-tx,v.z+offsetZ-tz)||u.rank-v.rank)
    for(const c of ordered){
     const distance=Math.hypot(c.x+offsetX-n.x,c.z+offsetZ-n.z)
     if(distance<min-12||distance>max+15)continue
     if((result=attempt(r,c,spacing,true))){chosen=r;break}
    }
    if(result)break
   }
   if(result){result.localApproach=true;commit(chosen,result);selected.push(result.id)}
  }
  neighborhoods.push({name:n.name,x:n.x,z:n.z,sites:selected})
 }
 if(g.terrainVersion===6){
  progress('Placing the Heartlands starter circuit')
  neighborhood({name:'Starting glade',x:0,z:-190,province:'heartlands'},[
   ['rest',48,Math.PI/2,'surface',/Witch's Hut/],['fort',72,Math.PI,'surface'],
   ['farm',72,.1,'surface'],['camp',82,-Math.PI/2,'surface'],['fragment',64,1.8,'surface'],['ambush',90,-.55,'surface'],
   ['sanctum',100,2.25,'surface'],['library',125,.8,'surface'],
   ['cave',125,-2.2,'underground'],['ruin',150,-.85,'surface'],
   ['ambush',145,2.7,'surface'],['mine',190,.2,'underground'],
   ['service',175,1.1,'surface'],['landmark',185,-2.8,'surface'],
   ['farm',230,-2.0,'surface'],['fort',230,-.3,'surface'],
   ['camp',230,2.5,'surface'],['rest',230,.8,'surface',/Hut/],
   ['fragment',275,-1.25,'surface'],['industry',300,2.0,'surface']
  ],29,330,22,12)
  // Supplement the broad circuit with two compact discoveries in whatever
  // suitable pockets remain close to the glade. No forced hill flattening.
  neighborhood({name:'Glade footpaths',x:0,z:-190,province:'heartlands'},[
   ['altar',55,-.4,'surface'],['fragment',65,2.6,'surface']
  ],27,112,10,8)
  // GF02: guild chapters are near journeys people actually make. Bind the
  // four Malidor branches to the starter hinterland; other chapters to their
  // provincial capital's outskirts, without touching town reservations.
  for(const n of [{name:'Malidor guild circuit',x:0,z:-190,province:'heartlands'},...g.nodes.filter(n=>n.kind==='capital'&&n.layer==='surface'&&n.province!=='heartlands')]){
   const guilds=authored.filter(r=>r.province===n.province&&r.category.startsWith('guild-')&&!used.has(r.id));
   if(!guilds.length)continue;
   const phase=coordinateHash(plan.seed,n.x,3141,n.z)/4294967296*Math.PI*2;
   neighborhood(n,guilds.map((r,i)=>[r.category,245+i*35,phase+i*Math.PI/2,r.layer]),155,435,28,17);
  }
  // Prioritize the most useful sites around each surface settlement, spanning
  // all provinces, then retain the original low-density wilderness survey.
  for(const n of g.nodes.filter(n=>n.layer==='surface'&&['capital','town','village'].includes(n.kind))){
   const rad=n.name==='Malidor'&&g.districts.architectureVersion?500:n.kind==='capital'?190:n.kind==='town'?125:85
   const phase=coordinateHash(plan.seed,n.x,2628,n.z)/4294967296*Math.PI*2
   progress('Placing local adventures around '+n.name)
   neighborhood(n,[['farm',rad,phase,'surface'],['fort',rad+30,phase+1.3,'surface'],
    ['camp',rad+45,phase+2.6,'surface'],['cave',rad+60,phase+3.9,'underground'],
    ['sanctum',rad+75,phase+5.2,'surface'],['rest',rad+105,phase+6.1,'surface'],
    ['ruin',rad+130,phase+.7,'surface']],rad-25,rad+130,24,20)
  }
 }
 for(const r of authored){
  if(used.has(r.id))continue
  progress('Placing '+r.name)
  const pool=candidates[r.province]||[],k=hashId(r.id)
  const order=pool.slice().sort((a,b)=>coordinateHash(plan.seed,a.x,k,a.z)-coordinateHash(plan.seed,b.x,k,b.z))
  let placed=null;for(const c of order)if((placed=attempt(r,c)))break
  if(!placed&&(r.id.includes('.atlas.')||r.category.startsWith('guild-'))){
   const extra=fallback()[r.province].slice().sort((a,b)=>coordinateHash(plan.seed,a.x,k,a.z)-coordinateHash(plan.seed,b.x,k,b.z))
   for(const c of extra)if((placed=attempt(r,c,70)))break
  }
  if(!placed){unplaced.push({id:r.id,name:r.name,province:r.province,reason:'No dry, nonoverlapping footprint matches the region, biome, size and relief.'});continue}
  commit(r,placed)
 }
 // Future density capacity remains invisible in play; only unique authored sites create geometry.
 // Slots are a survey, not fake repeated locations and not committed reservations for future worlds.
 const slotIndex=boxIndex(sites.map(s=>expand(s.box,32)))
 for(const a of anchors){
  const r=regions[a.id],pool=candidates[a.id].slice().sort((a,b)=>a.rank-b.rank)
  for(const tier of ['major','minor']){
   const target=Math.max(0,r[tier+'Target']-r[tier+'Placed'])
   let n=0
   for(const c of pool){
    if(n>=target)break
    const b=rect(c.x,c.z,tier==='major'?80:55)
    if(slotIndex.hit(b)||blocked.hit(rect(c.x,c.z,24)))continue
    slotIndex.add(rect(c.x,c.z,tier==='major'?80:55))
    slots.push({id:'future.'+a.id+'.'+tier+'.'+n,province:a.id,tier,x:c.x,z:c.z,biome:c.biome})
    n++
   }
   r[tier+'Capacity']=n+r[tier+'Placed']
  }
 }
 const repeats=Object.values(records).filter(r=>r.kind==='poi'&&r.design&&r.repeatOnly).map(r=>Object.fromEntries(['id','name','province','layer','tier','category','design'].map(k=>[k,r[k]]))).sort((a,b)=>a.id.localeCompare(b.id));
 return {version:1,density:POI_DENSITY,regions,sites,slots,unplaced,neighborhoods,wildernessVersion:1,adVersion:1,...(repeats.length?{storyVersion:1,repeats}:{})}
}
// This deliberately small integer PRF has a matching Python implementation.
function pick(seed,id,table,entries,n){
 const result=new Map(),remaining=entries.slice()
 for(let i=0;i<n&&remaining.length;i++){
  const total=remaining.reduce((sum,r)=>sum+r.weight,0);let roll=hashId(seed+':'+id+':'+table+':'+i+':item')%total
  const j=remaining.findIndex(r=>(roll-=r.weight)<0),r=remaining.splice(j,1)[0]
  const count=r.min+hashId(seed+':'+id+':'+table+':'+i+':qty')%(r.max-r.min+1)
  if(count)result.set(r.item,(result.get(r.item)||0)+count)
 }
 return [...result.entries()]
}
export function bakePOISite(seed,r){
 const d=r.design,tables=d.lootTables||{}
 const loot=(id,table)=>table?pick(seed,r.id+':'+id,table,tables[table].entries,tables[table].rolls):[]
 r.caches=(d.caches||[]).map(c=>({id:r.id+':'+c.id,p:localPoint(r,c.at),items:loot(c.id,c.table)}))
 r.monsters=(d.monsters||[]).map(c=>({id:r.id+':'+c.id,template:c.template,p:localPoint(r,c.at).map((v,i)=>i===1?v:v+.5),hostile:c.hostile!==false,loot:c.table?loot(c.id,c.table):[['MX-D-scrap',1]],gold:c.gold??0,leash:c.leash??12,...(c.name?{name:c.name}:{}),...(c.dead?{dead:true}:{}),...(c.heading!==undefined?{heading:c.heading}:{}),...(c.table?{}:c.dead?{loot:[]}:{} )}))
 r.npcs=(d.npcs||[]).map(c=>({id:c.id,p:localPoint(r,c.at)}))
 if(r.adVersion&&r.layer!=='underground'){
  r.adFixtures=compilePOIArchitecture(r,guildPanelName).fixtures;
  for(const [i,f] of r.adFixtures.entries())if(f.kind==='storage')r.caches.push({id:r.id+':ad-room-'+i,p:localPoint(r,f.at),items:[['MX-D-scrap',1+hashId(seed+':'+r.id+':ad:'+i)%3]]})
 }
 return r
}
export function entranceFixtures(r){
 if(!r.portal)return []
 const [x,y,z]=r.entry
 return [[x,y,z,'wooddoor',2,{}],[x+2,y,z-1,'sign',2,{text:r.name.slice(0,45)}]]
}
export function poiFixtures(pois){
 return (pois?.sites||[]).flatMap(r=>[...[...(r.design.devices||[]),...(r.adFixtures||[])].map(d=>[...d.at.map((v,i)=>v+r.origin[i]),d.kind,d.dir??0,d.config??{},...(d.startsLit?[true]:[])]),...entranceFixtures(r)])
}
export function localPoint(r,p){return p.map((v,i)=>v+r.origin[i])}
// GF02C's monumental halls store their native layout in the immutable
// world archive. Correct only its two documented kinds of interior wall
// run, without changing the authored site, coordinates, loot or residents.
export function guildPanelName(r,row){
 const [x,y,z,w,h,d,name]=row,size=r.design?.size;
 if(!size||typeof name!=='string'||!/_panel_[45]$/.test(name))return name;
 if(size[0]>=23&&size[2]>=23&&r.id.includes('.guild.')&&r.category?.startsWith('guild-')){
  const rear=size[2]-(['guild-academy','guild-arms'].includes(r.category)?8:7);
  if(z===rear&&w===1&&d===1)return name.replace(/_panel_[45]$/,'_panel_5');
  if(z===rear+2&&w===1&&d>1)return name.replace(/_panel_[45]$/,'_panel_4');
 }
 return alignPOIPanel(r.design,row,name);
}
export class POIStamp{
 constructor(pois,planner=null){
  this.tiles=new Map();this.adCache=new Map();this.adventureCircuits=!!pois?.neighborhoods?.length
  for(const r of pois?.sites||[]){
   const b=r.box
   for(let x=b[0]>>4;x<=((b[3]-1)>>4);x++)for(let z=b[2]>>4;z<=((b[5]-1)>>4);z++){
    const k=key(x,z);if(!this.tiles.has(k))this.tiles.set(k,[]);this.tiles.get(k).push(r)
   }
  }
  this.wilderness=pois?.wildernessVersion===1&&planner?new WildernessPOIs(planner,pois,this.tiles,bakePOISite):null
 }
 chunk(cx,cz){const rows=this.tiles.get(key(cx,cz))||[],a=this.wilderness?.chunk(cx,cz);return a?[...rows,a]:rows}
 dynamic(x,z,radius){return this.wilderness?.range(x,z,radius)??[]}
 dynamicId(id){return this.wilderness?.id(id)??null}
 at(x,z){return this.chunk(Math.floor(x/16),Math.floor(z/16)).find(r=>x>=r.box[0]&&x<r.box[3]&&z>=r.box[2]&&z<r.box[5])}
 // Prevent a generated tree's trunk from being removed by the POI stamp
 // while its branches survive outside it; leave a natural woodland edge.
 near(x,z,m=0){
  if(!this.adventureCircuits)return false
  for(let i=Math.floor((x-m)/16);i<=Math.floor((x+m)/16);i++)for(let j=Math.floor((z-m)/16);j<=Math.floor((z+m)/16);j++)
   if(this.chunk(i,j).some(r=>x+m>=r.box[0]&&x-m<r.box[3]&&z+m>=r.box[2]&&z-m<r.box[5]))return true
  return false
 }
 panelMigration(x,y,z,I){
  const rows=this.chunk(Math.floor(x/16),Math.floor(z/16));
  for(const r of rows){
   if(!r.design||!r.box||x<r.box[0]||x>=r.box[3]||z<r.box[2]||z>=r.box[5]||y<r.box[1]||y>=r.box[4])continue;
   const p=[x-r.origin[0],y-r.origin[1],z-r.origin[2]];
   for(let i=r.design.blocks.length-1;i>=0;i--){
    const row=r.design.blocks[i];if(!p.every((v,j)=>v>=row[j]&&v<row[j]+row[j+3]))continue;
    const fixed=guildPanelName(r,row);if(fixed!==row[6])return {before:I[row[6]],after:I[fixed]};
    break;
   }
  }return null;
 }
 architecture(r){let a=this.adCache.get(r.id);if(a){this.adCache.delete(r.id);this.adCache.set(r.id,a);return a}a=compilePOIArchitecture(r,guildPanelName);this.adCache.set(r.id,a);while(this.adCache.size>48)this.adCache.delete(this.adCache.keys().next().value);return a}
 build(base,cx,cy,cz,I,architecture=null){
  const sites=this.chunk(cx,cz);if(!sites.length)return base
  const X=cx*16,Y=cy*16,Z=cz*16;let out=base,writable=false
  const set=(x,y,z,id)=>{
   if(x<X||x>=X+16||y<Y||y>=Y+16||z<Z||z>=Z+16)return
   if(!Number.isInteger(id))throw Error('Unknown POI block')
   if(!writable){out=typeof base==='number'?(base>65535?new Uint32Array(4096):new Uint16Array(4096)).fill(base):base.slice();writable=true}
   if(id>65535&&out instanceof Uint16Array)out=new Uint32Array(out)
   const index=x-X+16*(z-Z)+256*(y-Y);out[index]=id;if(architecture)architecture[index]=1
  }
  const fill=(x,y,z,w,h,d,id)=>{
   for(let j=Math.max(Y,y);j<Math.min(Y+16,y+h);j++)for(let k=Math.max(Z,z);k<Math.min(Z+16,z+d);k++)for(let i=Math.max(X,x);i<Math.min(X+16,x+w);i++)set(i,j,k,id)
  }
  for(const r of sites){
   if(Y>=r.box[4]||Y+16<=r.box[1])continue
   const [x,y,z]=r.origin,[w,h,d]=r.design.size,underground=r.layer==='underground',foundation=I[r.design.foundation??'flagstone']
   if(r.urbanHall){
    fill(x-1,y-4,z-3,w+2,5,d+4,foundation);
    fill(x-1,y+1,z-3,w+2,r.box[4]-y-1,d+4,I.air);
   }
   if(!underground&&r.design.terrainMask?.length){
    for(const [u,t,W,D] of r.design.terrainMask){fill(x+u,y-4,z+t,W,5,D,foundation);fill(x+u,y+1,z+t,W,r.box[4]-y-1,D,I.air)}
   }else{
    fill(x,y-4,z,w,5,d,foundation);fill(x,y+1,z,w,underground?h-1:r.box[4]-y-1,d,I.air)
   }
   for(const row of r.design.blocks){const [u,v,t,W,H,D]=row,m=guildPanelName(r,row);fill(x+u,y+v,z+t,W,H,D,typeof m==='number'?m:I[m])}
   if(!underground){const a=this.architecture(r);for(const [k,col] of a.columns){const [u,v]=k.split(",").map(Number);if(x+u<X||x+u>=X+16||z+v<Z||z+v>=Z+16)continue;for(const [Y,m] of col)set(x+u,y+Y,z+v,typeof m==="number"?m:I[m])}}
   // Continuous descending two-block-wide, half-step approach. No cell teleport.
   for(let zz=r.entry[2];zz<z;zz++){
    const delta=z-1-zz,elev=y+1+Math.min(underground?r.design.depth:0,delta*.5),floor=Math.floor(elev)
    for(let xx=r.entry[0]-1;xx<=r.entry[0]+1;xx++){
     set(xx,floor-1,zz,foundation)
     for(let j=0;j<(zz<r.entry[2]+2?5:4);j++)set(xx,floor+j,zz,j===0&&elev!==floor?I.masonry_slab_0:I.air)
    }
   }
   if(r.localApproach&&!r.portal){
    // The reserved front apron is part of the physical entrance, not an
    // invisible map point embedded in a nearby slope or tree.
    const [ex,ey,ez]=r.entry;
    for(let dx=-1;dx<=1;dx++){
     for(let dy=-4;dy<=-1;dy++)set(ex+dx,ey+dy,ez-1,foundation);
     for(let dy=0;dy<3;dy++)set(ex+dx,ey+dy,ez-1,I.air);
    }
   }
   if(r.portal){
    const [ex,ey,ez]=r.entry
    const wall=({heartlands:'limestone',mycoria:'limestone',gloamweald:'granite',rustlands:'sandstone',ironspine:'granite',saurath:'limestone',amber:'sandstone',sepulchral:'slate',pale:'granite',isles:'sandstone',violet:'brick',aether:'limestone'})[r.province]??'masonry'
    const arch=r.category==='mine'?'low_arch':r.province==='sepulchral'||r.province==='violet'?'pointed_arch':'round_arch'
    const block=shape=>I[shape?wall+'_'+shape:wall];
    for(let dz=0;dz<=1;dz++){
     for(let dx=-2;dx<=2;dx++)for(let dy=-4;dy<=-1;dy++)set(ex+dx,ey+dy,ez+dz,foundation)
     for(const dx of [-1,1]){
      set(ex+dx,ey,ez+dz,block());set(ex+dx,ey+1,ez+dz,block());set(ex+dx,ey+2,ez+dz,block('capital_0'))
     }
     set(ex,ey+2,ez+dz,block(arch+'_0'));set(ex,ey+3,ez+dz,block())
     for(const dx of [-2,2]){set(ex+dx,ey,ez+dz,block('drum_0'));set(ex+dx,ey+1,ez+dz,block('capital_0'))}
    }
    for(let dx=-2;dx<=2;dx++){
     for(let dy=-4;dy<=-1;dy++)set(ex+dx,ey+dy,ez-1,foundation);set(ex+dx,ey,ez-1,I.air);set(ex+dx,ey+1,ez-1,I.air);set(ex+dx,ey+2,ez-1,I.air)
    }
    for(const [a,b,c,kind,dir,config] of entranceFixtures(r))for(const [X,Y,Z,id] of markersOf({p:[a,b,c],kind,dir,value:0,...config}))set(X,Y,Z,id)
   }
   for(const d of [...(r.design.devices||[]),...(r.adFixtures||[])]){
    const p=localPoint(r,d.at)
    for(const [a,b,c,id] of markersOf({p,kind:d.kind,value:d.startsLit?15:0,dir:d.dir??0,...d.config}))set(a,b,c,id)
   }
  }
  return out
 }
}
