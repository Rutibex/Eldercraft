import assert from 'node:assert/strict';
import * as K from '../../src/engine/aether-capsules.mjs';
import {capsuleMesh} from '../../src/actors/capsule-mesh.mjs';
let noEdits=0,houseCases=0,wear=0,wreckMeshes=0;
for(const d of K.PROFILES)for(const yaw of [0,90,180,270]){
 const origin=[10,50,20],read=p=>p[1]<53?14:0;
 const q=K.expansionPlan(read,()=>true,d,origin,yaw);
 if(!d.house){assert.equal(q.rows.length,0);assert.equal(q.cleared+q.moved+q.crushed,0);noEdits++;
  const base=[10.5,50.1,20.5],free=K.vehicleObstruction(d,base,yaw,p=>p[1]<50),blocked=K.vehicleObstruction(d,base,yaw,p=>true);
  assert.equal(free.damage,0,d.key);assert.equal(blocked.damage,100,d.key);assert.equal(K.collisionWear(d,2),0);assert(K.collisionWear(d,9)>0);assert(K.collisionWear(d,9,.2)<=K.collisionWear(d,9));assert(K.attackWear(d,10)>0);wear++;
 } else {assert(q.rows.length>0);assert(q.rows.every(r=>r[1]>=origin[1]));assert(q.moved<=K.MAX_DISPLACE);houseCases++;}
}
for(const d of K.PROFILES.filter(d=>!d.house)){
 const normal=capsuleMesh({templateId:d.id,metadata:{ac:{deployed:true,condition:100}}}),wreck=capsuleMesh({templateId:d.id,metadata:{ac:{deployed:true,condition:0}}});
 assert(normal.length===wreck.length&&normal[3]>wreck[3]);for(let i=0;i<wreck.length;i+=8)for(let j=0;j<3;j++)assert.equal(normal[i+j],wreck[i+j]);wreckMeshes++;
}
console.log(JSON.stringify({noEdits,houseCases,wear,wreckMeshes,ok:true}));
