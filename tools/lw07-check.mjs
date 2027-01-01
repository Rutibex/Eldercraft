import fs from 'node:fs';import assert from 'node:assert/strict';
import {bootVoxel} from '../src/engine/voxel.js?v=LW07';
import {WildsPlanner,TREE_GRID} from '../src/engine/imperial-wilds.mjs?v=LW07';
import {WildsPlanner as OldPlanner} from '../../wilds_base/src/engine/imperial-wilds.mjs';
import {BIOMES,LandscapeField,MACRO_BIOMES} from '../src/engine/living-landscapes.mjs?v=LW07';
import {PROVINCES} from '../src/engine/imperial-provinces.mjs?v=BL09';
import {FLORA,mixFor} from '../src/engine/living-wilds-flora.mjs?v=LW07';
import {isVegetation,isWildVariant,floraPart,Plant} from '../src/engine/imperial-vegetation.mjs?v=LW07';
import {WILD_TEXTURE_KEYS,wildLayer,wildTextureData} from '../src/engine/living-wilds-textures.mjs?v=LW07';
import {growthMesh,growthDefinitions} from '../src/actors/growth-mesh.mjs?v=LW07';
import {createTerrainProcessor} from '../src/engine/terrain-mesh-worker.mjs?v=LW07';
const seed=824719,K=bootVoxel.terrainKernel;const P=new WildsPlanner(seed,{rich:true,landscapes:true,ocean:true}),old=new OldPlanner(seed,{rich:true,landscapes:true,ocean:true});
assert.equal(BIOMES.length,144);assert.equal(MACRO_BIOMES.length,72);assert.equal(K.makeTextures().layers,256);
const atlas=wildTextureData(),cutout=[];assert.equal(atlas.data.length,atlas.layers*1024);for(let i=0;i<atlas.layers;i++){let n=0;for(let j=3;j<1024;j+=4)if(atlas.data[i*1024+j]===0)n++;if(n)cutout.push(WILD_TEXTURE_KEYS[i]);}assert(cutout.includes('oak')&&cutout.includes('pine')&&!cutout.includes('redcap'));
for(const b of BIOMES){assert(b.trees===0||mixFor(b).length>0,b.name);assert(mixFor(b).every(([k])=>FLORA[k]),b.name)}
const covered=new Set(),actual=new Set(),species=new Set(),sample=[],heightCheck=[],counts={};
for(const pr of PROVINCES){
 const found=new Map(),here=new Set();for(let dx=-1450;dx<=1450;dx+=130)for(let dz=-1450;dz<=1450;dz+=130){let x=pr.x+dx,z=pr.z+dz;const m=P.sample(x,z),b=P.landscape.choose(x,z,pr);covered.add(b.id);if(m.province.id!==pr.id)continue;actual.add(b.id);if(!found.has(b.id)&&P.height(x,z)>P.waterSurface(x,z,P.height(x,z))+1)found.set(b.id,[x,z]);}
 const arr=[...found.entries()];let foundTrees=0;for(const [id,[x,z]] of arr){
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const s=P.site(Math.floor(x/TREE_GRID)+i,Math.floor(z/TREE_GRID)+j);if(!s)continue;if(!here.has(s.species)&&sample.length<140){sample.push({...s,region:pr.id});here.add(s.species)}species.add(s.species);foundTrees++;for(const c of s.cells){assert(Number.isInteger(c[3]));K.state(c[3]);}}
  const a=P.vertex(x,z),b=old.vertex(x,z);heightCheck.push({x,z,a,b});assert.equal(a,b,'macro terrain height changed '+x+','+z);
 }
 counts[pr.id]={biomes:arr.length,trees:foundTrees,species:here.size};console.log(pr.id,counts[pr.id],covered.size,actual.size)
}
assert.equal(covered.size,144);assert(species.size>=28);assert(actual.size>=120);fs.writeFileSync('../lw07-trees.json',JSON.stringify(sample));
const graph={seed,terrainVersion:6,landscapeVersion:1,oceanVersion:1,nodes:[],edges:[]};globalThis.iw07Network=graph;const world=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed,cacheLimit:90}),worker=createTerrainProcessor();worker.init(null);
const tested=[];let cells=0,meshVertices=0,variants=0,uv=0,saved=false,meshSample=null;
for(const pr of PROVINCES){const t=sample.find(r=>r.region===pr.id&&r.stage==='mature')??sample.find(r=>r.region===pr.id);if(!t)continue;const p=[Math.floor(t.x/16),Math.floor((t.y+t.len-2)/16),Math.floor(t.z/16)];const snap=world.snapshotChunk(...p),a=snap.uniform===null?snap.data:new Uint32Array(4096).fill(snap.uniform);cells+=a.length;variants+=a.filter(isWildVariant).length;
 const result=await worker.prepare({generator:K.IMPERIAL_03B_GENERATOR,seed,epoch:1,p,patches:[],baseOnly:true,regions:[]});const b=typeof result.base==='number'?new Uint32Array(4096).fill(result.base):result.base;assert(a.every((v,i)=>v===b[i]),'worker mismatch '+pr.id);
 const mesh=K.meshChunk(world.getMeshHalo(...p));for(const m of [mesh.opaque,mesh.transparent]){assert(m.vertices.every(Number.isFinite));meshVertices+=m.vertices.length/9;for(let j=8;j<m.vertices.length;j+=9)if(m.vertices[j]>=256){uv++;assert(m.vertices[j]<316.9)}}
 if(!saved){const idx=a.findIndex(isWildVariant);if(idx>=0){const q=[p[0]*16+(idx&15),p[1]*16+(idx>>8),p[2]*16+((idx>>4)&15)],id=a[idx];assert(K.workMaterial(id).workable);world.applyEdits([[...q,0]]);const w=K.VoxelWorld.fromDelta(world.exportDelta());assert.equal(w.getBlock(...q),0);saved=true;}}
 tested.push({province:pr.id,p,tree:t.species,variantCells:a.filter(isWildVariant).length});
 console.log('chunk',tested.at(-1))
}
assert(saved&&uv>0&&variants>0);
let growth=0,mapped=0;for(const id of Object.keys(growthDefinitions).filter((_,i)=>i%7===0))for(let phase=0;phase<4;phase++){const v=growthMesh(id,phase,0);if(!v)continue;growth++;assert(v.every(Number.isFinite));for(let i=6;i<v.length;i+=8)if(v[i]>0){assert(v[i]>=1&&v[i]<=2&&v[i+1]>=1&&v[i+1]<=2);mapped++}}
assert(mapped>0);const report={profiles:BIOMES.length,selectorCoverage:covered.size,actualProvinceCoverage:actual.size,species:species.size,speciesList:[...species].sort(),counts,treeSamples:sample.length,heightChecks:heightCheck.length,atlasLayers:atlas.layers,cutoutLayers:cutout.length,textureBytes:atlas.data.length,tested,exactWorkerCells:cells,variantVoxels:variants,meshVertices,texturedVertices:uv,growthMeshes:growth,mappedGrowthVertices:mapped,harvestedVoxelPersists:saved};fs.writeFileSync('../lw07-check-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
