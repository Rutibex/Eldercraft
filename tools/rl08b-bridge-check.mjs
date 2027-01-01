import fs from 'node:fs';import assert from 'node:assert/strict';import {compiledEstate,RealmStamp} from '../src/engine/realm-world.mjs?v=RL08B';import {bootVoxel} from '../src/engine/voxel.js?v=RL08B';import {markerId} from '../src/engine/aetherstone.mjs';
const K=bootVoxel.terrainKernel,g=JSON.parse(fs.readFileSync('../rl-full-graph.json'));let count=0,rooms=0,checked=0;for(const s of g.realms.sites){
 const c=compiledEstate(s),S=new RealmStamp({sites:[s]},{vertex:()=>s.origin[1]}),cache=new Map(),read=p=>{const q=p.map(v=>Math.floor(v/16)),k=q.join(',');let b=cache.get(k);if(b===undefined){b=S.build(0,...q,K.ID);cache.set(k,b)}return typeof b==='number'?b:b[p[0]-q[0]*16+16*(p[2]-q[2]*16)+256*(p[1]-q[1]*16)]};
 for(const f of c.fixtures.filter(f=>f[3]==='lantern'&&f[6]&&c.moduleBy.get(c.roomAt(f)?.module)?.kind==='bridge')){count++;const p=f.slice(0,3);assert.equal(read(p),markerId('lantern',15));assert(K.state(read([p[0],p[1]-1,p[2]])).solid);checked++}
 const lit=new Set(c.fixtures.filter(f=>f[6]).map(f=>c.roomAt(f)?.id));for(const q of c.g.rooms.filter(q=>q.category!=='outdoor'&&c.moduleBy.get(q.module)?.kind==='bridge')){rooms++;assert(lit.has(q.id),s.id+' '+q.id)}
}
console.log(JSON.stringify({bridgeRooms:rooms,lamps:count,checked},null,2));
