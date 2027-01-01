import assert from 'node:assert/strict';import fs from 'node:fs';
import {bootVoxel} from '../src/engine/voxel.js';import {compiledEstate,RealmStamp} from '../src/engine/realm-world.mjs';
const g=JSON.parse(fs.readFileSync(process.argv[2]??'../realm-graph.json'));
globalThis.iw07Network=g;const K=bootVoxel.terrainKernel,w=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:256});
let rooms=0,fixtures=0,sites=0,stairs=0,doors=0,paths=0,approaches=0,issues=[],allIds=new Set();
const read=(x,y,z)=>{const id=w.getBlock(x,y,z);allIds.add(id);return K.state(id)};
for(const s of g.realms.sites){
 const c=compiledEstate(s);rooms+=c.g.interior;fixtures+=c.fixtures.length;sites++;
 const [x,y,z]=s.entry,a=read(x,y,z),b=read(x,y+1,z),f=read(x,y-1,z);
 if(a.solid||b.solid||!f.solid)issues.push({type:'entry',site:s.id,at:s.entry,blocks:[f.id,a.id,b.id]});
 if(s.arrival&&s.access){const [X,Y,Z]=s.arrival,ground=read(X,Y-1,Z),air=read(X,Y,Z),head=read(X,Y+1,Z);approaches++;if(!ground.solid||air.solid||head.solid)issues.push({type:'arrival',site:s.id,at:s.arrival,ids:[ground.id,air.id,head.id]})}
 const treasury=c.depot;if(!treasury)issues.push({type:'depot',site:s.id});else{const q=read(...treasury);if(!q.utility)issues.push({type:'depotBlock',site:s.id,block:q.id,at:treasury})}
 const r=c.preferred('court')[0],station=r&&c.station(r);if(station){const route=c.route([x+.5,y,z+.5],station);if(!route?.length)issues.push({type:'noPath',site:s.id});else paths++}
 for(const d of c.doorRows.filter(q=>q.outdoor).slice(0,3)){
  const q=read(d.x,d.y,d.z),r=read(d.x,d.y+1,d.z);doors++;if(q.solid&&!q.utility||r.solid&&!r.utility)issues.push({type:'closedDoor',site:s.id,at:[d.x,d.y,d.z],block:[q.id,r.id]});
 }
 const sr=[...c.stairs].filter(([,q])=>q.name.includes('stair'));for(const [k,d] of sr.slice(0,4)){const p=k.split(',').map(Number),b=read(...p);stairs++;if(!b.solid||!b.name?.includes('stair'))issues.push({type:'stair',site:s.id,at:p,id:b.id,name:b.name,expected:d.name})}
 if(sites%10===0)console.log('Checked',sites,'issues',issues.length,'generation time',Math.round(w.generationMs));
}
const result={sites,rooms,fixtures,stairs,doors,paths,approaches,blockTypes:allIds.size,issues};console.log(JSON.stringify(result,null,2));fs.writeFileSync('../rl-geometry-results.json',JSON.stringify(result,null,2));
assert.equal(issues.length,0);
