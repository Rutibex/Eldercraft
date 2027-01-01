import fs from 'node:fs';import assert from 'node:assert/strict';
import {bootVoxel as oldBoot} from '../../realms/src/engine/voxel.js';
import {bootVoxel} from '../src/engine/voxel.js?v=RL08A';
const g=JSON.parse(fs.readFileSync('../rl-full-graph.json'));globalThis.iw07Network=g;const K=bootVoxel.terrainKernel,O=oldBoot.terrainKernel;
const old=new O.VoxelWorld({generator:O.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:64}),fresh=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:64});
let candidate=null,redundant=null,changed=null;
outer:for(const [cx,cy,cz] of [[-29,-6,-20],[27,-9,35],[48,-11,-46],[-54,-5,65],[25,-3,30],[-30,-2,-24],[10,-7,10],[12,-6,12],[10,-5,10],[12,-8,11]]){
 const a=old.snapshotChunk(cx,cy,cz),b=fresh.snapshotChunk(cx,cy,cz);
 for(let i=0;i<4096;i++){const u=a.uniform??a.data[i],v=b.uniform??b.data[i];if(u===v)continue;const p=[cx*16+(i&15),cy*16+(i>>8),cz*16+(i>>4&15)];
  if(u===0&&K.state(v).solid&&!redundant)redundant={p,v};
  if(u===0&&K.state(v).solid&&old.getBlock(p[0],p[1]+1,p[2])===0&&O.state(old.getBlock(p[0],p[1]-1,p[2])).solid){candidate=[p[0]+.5,p[1],p[2]+.5];changed={before:u,after:v};break outer;}
 }
}
assert(candidate,'a formerly open cave should close in samples');
const re=K.validateUnderstoryReentry({mode:'walk',position:candidate,yaw:0,pitch:0,crouched:false},fresh,null);assert(re.motor.grounded);assert.notDeepEqual(re.player.position,candidate);assert.equal(re.reentry,'Relocated safely after the natural cave update');
const [x,y,z]=redundant.p;old.applyEdits([[x,y,z,redundant.v]]);const delta=old.exportDelta(),restored=K.VoxelWorld.fromDelta(delta);assert.equal(restored.getBlock(x,y,z),redundant.v);
console.log(JSON.stringify({oldCaveSavedPosition:candidate,changed,relocated:re.player.position,reentry:re.reentry,redundantDeltaImported:true},null,2))
