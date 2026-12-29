import assert from 'node:assert/strict';
import {PROFILES,region,houseBlueprint,expansionPlan,inRegion,MAX_DISPLACE,MAX_EDITS,rotationPoint} from '../../src/engine/aether-capsules.mjs';
import {capsuleMesh,capsulePreviewMesh} from '../../src/actors/capsule-mesh.mjs';
assert.equal(PROFILES.length,62);assert.equal(new Set(PROFILES.map(x=>x.id)).size,62);
let groups={},models=0,maxBlueprint=0,plans=0;
for(const d of PROFILES){
 groups[d.group]=(groups[d.group]??0)+1;assert(d.price>0&&d.capacity>0);
 for(const v of [capsuleMesh(d.id),capsuleMesh({templateId:d.id,metadata:{ac:{deployed:true}}}),capsulePreviewMesh(d.id)]){assert(v?.length&&v.every(Number.isFinite),d.key);models++;}
 for(const yaw of [0,90,180,270]){
 const origin=[0,100,0],r=region(d,origin,yaw),blue=d.house?houseBlueprint(d):[];maxBlueprint=Math.max(maxBlueprint,blue.length);
 assert(blue.every(p=>inRegion(rotationPoint(p.slice(0,3),yaw).map((v,i)=>v+origin[i]),r)),d.key);
 const plan=expansionPlan(p=>inRegion(p,r)?14:0,()=>true,d,origin,yaw);
 assert(plan.rows.length<=MAX_EDITS);assert(plan.moved<=MAX_DISPLACE);assert.equal(plan.cleared,plan.moved+plan.crushed);assert.equal(new Set(plan.rows.map(r=>r.slice(0,3).join(','))).size,plan.rows.length);
 const solid=expansionPlan(()=>14,()=>true,d,origin,yaw);assert.equal(solid.moved,0);assert.equal(solid.crushed,solid.cleared);plans+=2;
 }
}
console.log(JSON.stringify({groups,models,plans,maxBlueprint,displacementLimit:MAX_DISPLACE,editLimit:MAX_EDITS},null,2));
