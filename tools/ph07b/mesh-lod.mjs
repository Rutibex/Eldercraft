// Run from game root: node tools/ph07b/mesh-lod.mjs
import assert from 'node:assert/strict';
import {propMesh,propDefinitions} from '../../src/actors/prop-mesh.mjs';
import {compactItemMesh} from '../../src/actors/item-lod.mjs';
import {WorldItemStream} from '../../src/actors/world-item-stream.mjs';
const ids=['MX-UT07C2-cabbage',...Object.keys(propDefinitions).filter((_,i)=>i%123===0).slice(0,36)];
let checked=0;
for(const id of ids){const v=propMesh({templateId:id,identified:true});if(!v?.length)continue;const c=compactItemMesh(id,()=>v);assert(c?.length&&c.length%24===0&&c.every(Number.isFinite),id);checked++}
const id='MX-UT07C2-cabbage',v=propMesh({templateId:id}),c=compactItemMesh(id,()=>v);
assert.equal(v.length/24,4550);assert.equal(c.length/24,158);
const stream=new WorldItemStream({maxItems:384,maxTriangles:74000});
stream.begin();
for(let i=0;i<250;i++)assert(stream.offer({id:'cab:'+i,visual:id,make:()=>c,p:[i%16,0,Math.floor(i/16)],b:[[0,1,0],[1,0,0],[0,0,-1]]}));
const batch=stream.finish();assert.equal(batch.stats.items,250);assert.equal(batch.stats.triangles,39500);
assert(batch.dynamic.every(Number.isFinite));
console.log('Verified',checked,'sampled item meshes; 250 compact cabbage poses; 39,500 triangles.');
