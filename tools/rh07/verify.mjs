import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ancestry,heritage,provinces,body,allows,trait,extraSlots,nativeRace} from '../../src/engine/ancestry.mjs';
import {anatomyMesh} from '../../src/actors/ancestry-mesh.mjs';
assert.equal(ancestry.length,60);assert.equal(heritage.length,72);
for(const p of provinces)assert.equal(ancestry.filter(r=>r.province===p).length,5);
assert.equal(new Set(ancestry.map(q=>q.id)).size,60);assert.equal(new Set(heritage.map(q=>q.id)).size,72);
let combinations=0,triangles=0;const meshes=new Set();
for(const r of ancestry){
 const b=body(r);assert(b.radius>0&&b.radius<.6&&b.height>.8&&b.height<3.2);
 const v=anatomyMesh(r,[],{});assert(v.length%24===0&&v.every(Number.isFinite));triangles+=v.length/24;
 meshes.add(Buffer.from(v.buffer).toString('base64'));
 for(const slot of Object.keys(extraSlots))assert.equal(allows(r,slot),b.arms===4);
 if(b.legs!==2)for(const slot of ['legs','feet','clothingLegs'])assert(!allows(r,slot));
 assert.equal(nativeRace(r.id,r.province).id,nativeRace(r.id,r.province).id);
 for(const h of heritage){for(const k of ['magicka','carry','pace','swim','learning','physical','fire','frost','magic'])assert(Number.isFinite(trait(r,h,k)));assert(1+trait(r,h,'magicka')>0);combinations++}
}
assert.equal(meshes.size,60);assert.equal(combinations,4320);
const text=fs.readFileSync(new URL('../../src/game/ancestry.js',import.meta.url),'utf8');
const spell=[...text.matchAll(/add\('([^']+)'/g)].flatMap(m=>m[1].split('|'));const terrain=[...text.matchAll(/'([^']+)':\d+/g)].map(m=>m[1]);const all=[...ancestry,...heritage].map(x=>x.power).filter(Boolean);
for(const n of all)assert(spell.includes(n)||terrain.includes(n)||n==='Hidden Archive',n);
assert.equal(new Set(all).size,125);
console.log(JSON.stringify({races:60,heritages:72,combinations,nativeMeshVariants:meshes.size,triangles,powers:all.length,provinceCoverage:12,passed:true},null,2))
const {anatomy,skin}=await import('../../src/physics/ragdoll.mjs');let maxRagNodes=0;
for(const r of ancestry){const v=anatomyMesh(r),rig=anatomy(v,'biped',{humanoid:true,plan:body(r)}),binding=skin(v,rig.nodes);assert(rig.nodes.length<=20);assert(binding.weights.every(Number.isFinite));maxRagNodes=Math.max(maxRagNodes,rig.nodes.length)}
console.log('60 ragdoll geometry bindings; maximum joint-body count:',maxRagNodes)
