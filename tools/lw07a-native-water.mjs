import assert from 'node:assert/strict';
import fs from 'node:fs';
import {bootVoxel} from '../src/engine/voxel.js?v=LW07A';
import {ImperialWildsTerrain} from '../src/engine/imperial-wilds.mjs?v=LW07A';
import {compiledEstate} from '../src/engine/realm-world.mjs?v=RL08B';
import {markerId} from '../src/engine/aetherstone.mjs?v=BL09';
import {waterPoint} from '../src/engine/imperial-water.mjs?v=LW07A';
const K=bootVoxel.terrainKernel,g=JSON.parse(fs.readFileSync(process.argv[2]??'../rl-full-graph.json'));globalThis.iw07Network=g;
const W=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:64}),T=new ImperialWildsTerrain(g.seed,{routes:g});
const q={world:W,cell(x,y,z){const id=W.getBlock(x,y,z),s=K.state(id);return {id,solid:s.solid,kind:s.solid?'solid':'air'}}};
let checks=0,edited=false;for(const [cx,cz] of [[-68,-356],[293,194],[301,185],[-291,-31]]){
 const t=T.waterTile(cx,cz);if(!t)continue;
 outer:for(let z=0;z<16;z++)for(let x=0;x<16;x++){const pt=waterPoint(t,x,z,.5,.5);if(!pt||pt.depth<1.7||pt.depth>5||t.source[x+16*z]<Math.floor(pt.surface-1e-7))continue;
  const X=cx*16+x+.5,Z=cz*16+z+.5,b=K.naturalWaterAt(q,X,Z,pt.surface-.7,pt.surface+.15);if(!b||b.dry||b.depth<.9||b.unknown)continue;assert(Math.abs(pt.surface-b.surface)<1e-5);
  const i=K.immersionAt(q,[X,pt.surface-1,Z],1.75,1.61);assert(i.wet&&i.fraction>.35&&i.fraction<.8);checks++;
  if(!edited){const Y=Math.floor(pt.surface)-1,pos=[Math.floor(X),Y,Math.floor(Z)];if(W.getBlock(...pos)===21){W.applyEdits([[...pos,0]]);assert.equal(W.naturalWaterCell(pos[0],pos[2]),null);const restored=K.VoxelWorld.fromDelta(W.exportDelta());assert.equal(restored.getBlock(...pos),0);edited=true;}}
  console.log({X,Z,surface:b.surface,depth:b.depth,immersion:i.fraction});break outer;
 }
}
assert(checks>=2&&edited);
const site=g.realms.sites.find(t=>t.province==='heartlands'&&t.scale==='household'),f=compiledEstate(site).fixtures.find(t=>t[3]==='walltorch');
assert.equal(W.getBlock(...f.slice(0,3)),markerId('walltorch',15));
console.log(JSON.stringify({checks,edited,estateTorchPreserved:true}));
