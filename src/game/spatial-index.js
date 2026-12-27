'use strict';
// Room-local X/Z broad phase. Values remain authoritative elsewhere. Cache only
// bucket membership, never visibility, health, claim state, labels or final hits.
const SpatialMetrics={queries:0,candidates:0,legacyCandidates:0,cacheHits:0,cacheMisses:0,updates:0,syncRecords:0,sourceCandidates:0};
function spatialCounters(){const out={};for(const k in SpatialMetrics){out['spatial'+k[0].toUpperCase()+k.slice(1)]=SpatialMetrics[k];SpatialMetrics[k]=0;}return out;}
class RoomSpatialIndex{
 constructor(cell=16,cacheLimit=64){this.cell=cell;this.cacheLimit=cacheLimit;this.layers=new Map();}
 layer(name){let l=this.layers.get(name);if(!l){l={records:new Map(),rooms:new Map(),cache:new Map(),revision:0};this.layers.set(name,l)}return l;}
 cellKey(x,z){return Math.floor(x/this.cell)+','+Math.floor(z/this.cell)}
 room(l,loc){let r=l.rooms.get(loc);if(!r){r={all:new Set(),cells:new Map()};l.rooms.set(loc,r)}return r;}
 unlink(l,r){const room=l.rooms.get(r.loc);room.all.delete(r);const bucket=room.cells.get(r.cell);bucket.delete(r);if(!bucket.size)room.cells.delete(r.cell);if(!room.all.size)l.rooms.delete(r.loc);}
 invalidate(l){l.revision++;l.cache.clear();SpatialMetrics.updates++;}
 put(name,id,loc,x,z,value,order=0){const l=this.layer(name),old=l.records.get(id);if(!Number.isFinite(x)||!Number.isFinite(z))throw Error('Non-finite spatial coordinate '+id);const cell=this.cellKey(x,z);if(old&&old.loc===loc&&old.cell===cell&&old.order===order){old.x=x;old.z=z;old.value=value;return old;}if(old)this.unlink(l,old);const r=old??{id};Object.assign(r,{loc,x,z,value,order,cell});const room=this.room(l,loc);room.all.add(r);let bucket=room.cells.get(cell);if(!bucket)room.cells.set(cell,bucket=new Set());bucket.add(r);l.records.set(id,r);this.invalidate(l);return r;}
 remove(name,id){const l=this.layer(name),r=l.records.get(id);if(!r)return false;this.unlink(l,r);l.records.delete(id);this.invalidate(l);return true;}
 clear(name){this.layers.delete(name);}
 // Reconcile raw membership, without projecting sprites or copying save state.
 sync(name,values,describe){const seen=new Set();let order=0;for(const v of values){const [id,loc,x,z]=describe(v,order);if(seen.has(id))throw Error('Duplicate spatial ID '+id);seen.add(id);this.put(name,id,loc,x,z,v,order++);SpatialMetrics.syncRecords++;}for(const id of this.layer(name).records.keys())if(!seen.has(id))this.remove(name,id);}
 query(name,loc,x,z,range=Infinity){const l=this.layer(name),room=l.rooms.get(loc);SpatialMetrics.queries++;if(!room||range<0)return [];SpatialMetrics.legacyCandidates+=room.all.size;SpatialMetrics.sourceCandidates+=l.records.size;let a,b,c,d,key;if(Number.isFinite(range)){a=Math.floor((x-range)/this.cell);b=Math.floor((x+range)/this.cell);c=Math.floor((z-range)/this.cell);d=Math.floor((z+range)/this.cell);key=JSON.stringify([loc,a,b,c,d]);}else key=JSON.stringify([loc,'all']);let hits=l.cache.get(key);if(hits){SpatialMetrics.cacheHits++;l.cache.delete(key);l.cache.set(key,hits);}else{SpatialMetrics.cacheMisses++;hits=[];if(a===undefined||(b-a+1)*(d-c+1)>room.cells.size*2){for(const r of room.all){if(a===undefined){hits.push(r);continue;}const [cx,cz]=r.cell.split(',').map(Number);if(cx>=a&&cx<=b&&cz>=c&&cz<=d)hits.push(r);}}else for(let cz=c;cz<=d;cz++)for(let cx=a;cx<=b;cx++)for(const r of room.cells.get(cx+','+cz)??[])hits.push(r);hits.sort((p,q)=>p.order-q.order);l.cache.set(key,hits);if(l.cache.size>this.cacheLimit)l.cache.delete(l.cache.keys().next().value);}
 SpatialMetrics.candidates+=hits.length;const result=[];for(const r of hits)if(!Number.isFinite(range)||(Math.abs(r.x-x)<=range&&Math.abs(r.z-z)<=range))result.push(r.value);return result;}
}
const rpgSpatial=new RoomSpatialIndex();
let spatialStaticReady=false,spatialOwner=null;const inventoryIndexVersions=new Map();
function initSpatialStatics(){if(spatialStaticReady)return;
 // Preserve island's original Z-cell, X-cell, insertion order (64 m legacy buckets).
 const islandThings=[...island.thingsByChunk.entries()].sort((a,b)=>{const [ax,az]=a[0].split(',').map(Number),[bx,bz]=b[0].split(',').map(Number);return az-bz||ax-bx}).flatMap(e=>e[1]);
 rpgSpatial.sync('map',Object.entries(maps).flatMap(([loc,m])=>(loc==='island'?islandThings:m.things).map((o,i)=>({loc,o,i}))),r=>[r.loc+':'+r.i,r.loc,r.o[1],r.o[2]]);
 rpgSpatial.sync('plants',MI10Nodes,n=>[n.nodeId,'island',n.x,n.z]);rpgSpatial.sync('reagents',MI11Sources,n=>[n.id,'island',n.x,n.z]);
 rpgSpatial.sync('relics',MI17Defs.map(d=>({d,p:mi17Site(d)})),r=>[r.d.id,r.p.loc,r.p.x,r.p.z]);
 rpgSpatial.sync('religion',MI21Sites,p=>[p.id,p.loc,p.x,p.z]);rpgSpatial.sync('markets',MI22Data.markets,m=>[m.id,m.loc,m.x,m.z]);rpgSpatial.sync('loot',MI22Data.loot.filter(m=>m.kind==='cache'),m=>[m.id,m.loc,m.x,m.z]);
 rpgSpatial.sync('residents',island.people,p=>[p.id,'island',p.loop[0][0],p.loop[0][1]]);spatialStaticReady=true;
}
function spatialStatic(name,loc,x,z,range=Infinity){initSpatialStatics();return rpgSpatial.query(name,loc,x,z,range);}
function spatialReagents(x,z,r){return spatialStatic('reagents','island',x,z,r);}
// Inventory transactions replace the state or advance its revision. Ecology
// transfer replaces collections in place and increments revision. The active
// vehicle is the only production record moved in place without a transaction.
// Never use the live index for staged validation of a different save/state.
function spatialInvalidateInventory(){inventoryIndexVersions.clear();}
function spatialInventory(name,loc,x,z,range){if(spatialOwner!==s){for(const k of ['piles','furniture','vehicles'])rpgSpatial.clear(k);spatialInvalidateInventory();spatialOwner=s;}const st=s.inventoryState;
 const collection=name==='piles'?st.piles:name==='furniture'?st.furniture19?.placements:st.transport20?.assets;
 const old=inventoryIndexVersions.get(name);if(!old||old.st!==st||old.revision!==st.revision||old.collection!==collection){
  if(name==='piles')rpgSpatial.sync(name,st.piles,p=>[p.inventoryId,p.mapId,p.x,p.z]);
  if(name==='furniture')rpgSpatial.sync(name,mi19Records(st),p=>[p.uid,p.mapId,p.x,p.z]);
  if(name==='vehicles')rpgSpatial.sync(name,mi20Assets(st),p=>[p.uid,'island',p.x,p.z]);
  inventoryIndexVersions.set(name,{st,revision:st.revision,collection});
 }
 if(name==='vehicles'){const a=mi20Active(st);if(a){const record=rpgSpatial.layer(name).records.get(a.uid);if(record)rpgSpatial.put(name,a.uid,'island',a.x,a.z,a,record.order);}}
 return rpgSpatial.query(name,loc,x,z,range);
}
function spatialFurniture(loc=s.loc,range=Infinity){return spatialInventory('furniture',loc,s.x,s.y,range);}
let maxFurnitureDimension;
function spatialFurniturePadding(){return maxFurnitureDimension??=(Math.max(0,...Object.values(CAT.templates).map(t=>Math.max(t.furniture?.w??0,t.furniture?.d??0))));}
function spatialFurnitureAt(st,loc,x,z,pad){return st===s?.inventoryState?spatialInventory('furniture',loc,x,z,pad+spatialFurniturePadding()/2):mi20RoomRecords(st,loc);}
function spatialFurnitureThing(p){return ['furniture:'+p.uid,p.x,p.z,materialName(s.inventoryState.instances[p.uid]),null,null,null,p.height];}
function worldThings(loc,range=Infinity,purpose='all'){
 const x=s.x,z=s.y,near=(a,b)=>!Number.isFinite(range)||Math.hypot(a-x,b-z)<=range,box=(a,b,r)=>Math.abs(a-x)<r&&Math.abs(b-z)<r,rad=(a,b,r)=>Math.hypot(a-x,b-z)<r,out=[];
 const query=(name,r=Infinity)=>spatialStatic(name,loc,x,z,Math.min(r,range));
 // IW01 suppresses old atlas encounter/merchant/plant positions outside the heritage district. Persistent player-dropped items remain visible and selectable.
 if(loc==='island'&&iwOutside(x,z)){for(const p of spatialInventory('piles',loc,x,z,Math.min(range,64)))if(near(p.x,p.z))out.push(pileThing({...p,id:p.inventoryId}));return out}
 // Crawler is a mutable override of the authored rat, not a second entity.
 const base=spatialStatic('map',loc,x,z,loc==='island'?Math.min(32,range):loc==='vault'?Infinity:range);
 for(const {o} of base){const c=s.crawler,t=loc==='vault'&&o[0]==='rat'&&Number.isFinite(c?.x)&&Number.isFinite(c?.z)?[o[0],c.x,c.z,o[3]]:o;if(near(t[1],t[2])&&(loc!=='island'||box(t[1],t[2],32)))out.push(t);}
 if(loc==='island'){
  for(const n of query('plants',32))if(box(n.x,n.z,32)&&near(n.x,n.z))out.push([n.nodeId,n.x,n.z,n.displayName+' · '+mi10Status(n),null,null,n.alias+'_node']);
  for(const n of query('reagents',32))if(box(n.x,n.z,32)&&near(n.x,n.z))out.push([n.id,n.x,n.z,n.name+' · '+mi11Status(n),null,null,mi11Alive(n)?n.actorKey:n.nodeKey]);
 }
 for(const p of spatialInventory('piles',loc,x,z,range))if(near(p.x,p.z))out.push(pileThing({...p,id:p.inventoryId}));
 for(const {d,p} of query('relics',loc==='island'?32:Infinity))if(near(p.x,p.z)&&(loc!=='island'||rad(p.x,p.z,32))&&!s.inventoryState.legend17?.claimed[d.id])out.push(['legend:'+d.id,p.x,p.z,d.name+' · sealed relic',null,null,d.alias,p.height]);
 if(loc==='island'){const st=s.inventoryState,a=mi20Active();for(const v of spatialInventory('vehicles',loc,x,z,Math.min(range,150))){const it=st.instances[v.uid],d=mi20Def(CAT,it);if((v.uid!==a?.uid||d.kind==='cart')&&['cart','horse','boat'].includes(d.kind)&&rad(v.x,v.z,150)&&near(v.x,v.z))out.push(['vehicle:'+v.uid,v.x,v.z,it.templateId==='MX-I093'?'Owned small cart':materialName(it),null,null,MI.alias(CAT,it),0]);}}
 else {if(purpose!=='sprites'&&mi20FurnitureRoom(loc))for(const p of spatialFurniture(loc,range))if(near(p.x,p.z))out.push(spatialFurnitureThing(p));const l=mi21Data(s.inventoryState);for(const p of query('religion'))if(near(p.x,p.z)&&!(p.key==='heart'&&l.claims[p.id]))out.push(mi21SiteThing(p));}
 for(const m of query('markets',loc==='island'?32:Infinity))if(near(m.x,m.z)&&(loc!=='island'||rad(m.x,m.z,32)))out.push(mi22Thing(m));
 for(const m of query('loot',loc==='island'?32:Infinity))if(near(m.x,m.z)&&(loc!=='island'||rad(m.x,m.z,32))&&!mi22Data(s.inventoryState).claims[m.id])out.push(mi22Thing(m,'loot22:'));
 if(purpose!=='sprites')for(const t of MB05.things(loc,range))if(near(t[1],t[2]))out.push(t);return out;
}
// The legacy rat/door are map fixtures, not an inventory or bestiary scan.
function mapFixture(id,loc=s.loc){if(loc==='island'&&iwOutside(s.x,s.y))return undefined;if(loc==='island')return nearbyIslandThings(s.x,s.y,32).find(o=>o[0]===id);const o=maps[loc].things.find(o=>o[0]===id),c=s.crawler;return o&&id==='rat'&&loc==='vault'&&Number.isFinite(c?.x)&&Number.isFinite(c?.z)?[o[0],c.x,c.z,o[3]]:o;}
// Legacy visible() has special furniture edge reach when not running VX; retain
// its unbounded reference path outside the actual voxel runtime.
function nearbyWorldThings(range){return worldThings(s.loc,window.MaxxiaEngine?.isVeyr()?range:Infinity);}
