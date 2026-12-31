import assert from 'node:assert/strict';
import {WildsPlanner,ImperialWildsTerrain} from '../src/engine/imperial-wilds.mjs';
import {OCEAN_BIOMES,MARINE_SITES,SHIP_TYPES,SEA_FACTIONS,makeMarineSite,marineSiteRows,makeShip,shipPose,toWorld,toLocal,walkLocal,DECK,HOLD} from '../src/engine/maritime.mjs';
import {FactionEngine} from '../src/engine/faction-engine.mjs';
import {register,fieldMesh} from '../src/actors/field-carry.mjs';
const seed=824719,p=new WildsPlanner(seed,{rich:true,landscapes:true,ocean:true}),old=new WildsPlanner(seed,{rich:true,landscapes:true});
let ocean=0,min=Infinity,biomes=new Set(),landChecks=0,seaSamples=[];
for(let x=-14000;x<=14000;x+=640)for(let z=-14000;z<=14000;z+=640){const q=p.geography(x,z);if(q.ocean){ocean++;min=Math.min(min,q.height);biomes.add(q.ocean);if(q.height<-40&&seaSamples.length<4)seaSamples.push([x,z])}else if(landChecks<50&&q.height>5){assert.equal(q.height,old.geography(x,z).height);landChecks++}}
assert.equal(biomes.size,12);assert(min<=-50);assert(landChecks===50);
const fake={sample:()=>({coast:-.5,province:{id:'isles'}}),height:()=>-30},I={water:21,planks:14,granite:6,limestone:7,glass:20};
let rows=0;
for(const spec of MARINE_SITES)for(let rot=0;rot<4;rot++){const q=makeMarineSite(seed,0,0,fake,{x:20,z:40,y:-30,spec,rot,id:spec.id});assert(q);const a=marineSiteRows(q,I);assert(a.length>100);assert.equal(new Set(a.map(r=>r.slice(0,3).join(','))).size,a.length);assert(a.every(r=>r.every(Number.isFinite)));assert(a.every(r=>r[0]>=q.box[0]&&r[0]<=q.box[3]&&r[1]>=q.box[1]&&r[1]<=q.box[4]&&r[2]>=q.box[2]&&r[2]<=q.box[5]));assert.equal(a.find(r=>r[0]===q.loot[0]&&r[1]===q.loot[1]&&r[2]===q.loot[2])?.[3],21);rows+=a.length}
for(const t of SHIP_TYPES){const d=makeShip(seed,3,3,()=>({height:-30,water:1,fluid:21}),{type:t});const a=shipPose(d,0),b=shipPose(d,10),local=[t.l*.24,DECK,.4];assert(Math.hypot(a.p[0]-b.p[0],a.p[2]-b.p[2])>1);const r=toLocal(b,toWorld(b,local));assert(r.every((n,i)=>Math.abs(n-local[i])<1e-8));assert(walkLocal(t,local,[0,0,t.w], 'deck').overboard);assert(!walkLocal(t,[local[0],HOLD,local[2]],[0,0,t.w], 'hold').overboard);assert(walkLocal(t,[.3,DECK,0],[-.2,0,0],'deck').blocked)}
const f=new FactionEngine(SEA_FACTIONS);for(const d of SEA_FACTIONS)assert(f.join(d.id,{[d.skills[0]]:30,[d.skills[1]]:10},0));
register('MX-OC-diving-apparatus',{kind:'diving',key:'diving'});const v=fieldMesh({templateId:'MX-OC-diving-apparatus'});assert(v.length>600&&v.every(Number.isFinite));
let sites=0,types=new Set();for(const [x,z] of seaSamples){const a=p.marineSites.near(x,z,640);sites+=a.length;for(const q of a)types.add(q.spec)}
assert(sites>20);assert(types.size>=8);
console.log(JSON.stringify({oceanSamples:ocean,depthMin:min,biomes:[...biomes],landUnchanged:landChecks,siteRotations:48,siteRows:rows,normalSites:sites,normalTypes:[...types],vessels:SHIP_TYPES.length,factions:SEA_FACTIONS.length,divingModelTriangles:v.length/24},null,2))
