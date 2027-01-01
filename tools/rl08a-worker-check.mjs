import fs from 'node:fs';import assert from 'node:assert/strict';
import {bootVoxel} from '../src/engine/voxel.js?v=RL08A';
import {createTerrainProcessor} from '../src/engine/terrain-mesh-worker.mjs?v=RL08A';
const g=JSON.parse(fs.readFileSync('../rl-full-graph.json')),K=bootVoxel.terrainKernel;globalThis.iw07Network=g;
const world=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:60}),worker=createTerrainProcessor();worker.init(null);
const pos=[[-29,-6,-20],[27,-9,35],[48,-11,-46],[-54,-5,65],[25,-3,30],[-30,-2,-24]];
for(const p of pos){const snap=world.snapshotChunk(...p),w=await worker.prepare({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,epoch:1,p,patches:[],baseOnly:true,regions:[]});const a=snap.uniform===null?snap.data:new Uint32Array(4096).fill(snap.uniform),b=typeof w.base==='number'?new Uint32Array(4096).fill(w.base):w.base;assert.equal(a.length,b.length);assert(a.every((v,i)=>v===b[i]),'worker/main mismatch '+p.join(','));}
const p=pos[0],snap=world.snapshotChunk(...p),original=(snap.uniform===null?snap.data[0]:snap.uniform),patch=new Map([[p.join(','),new Map([[0,original===0?6:0]])]]),edited=world.snapshotChunk(...p,patch,1),data=edited.uniform===null?edited.data:new Uint32Array(4096).fill(edited.uniform);assert.equal(data[0],original===0?6:0);console.log(JSON.stringify({sameNativeWorkerChunks:pos.length,exactVoxels:pos.length*4096,playerEditOverrides:true}));
