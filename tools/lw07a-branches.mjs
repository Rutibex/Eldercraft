import fs from 'node:fs';import assert from 'node:assert/strict';
import {bootVoxel} from '../src/engine/voxel.js?v=LW07A';
import {WildsPlanner,TREE_GRID} from '../src/engine/imperial-wilds.mjs?v=LW07A';
import {vegetationState,isWood,WILD_JUNCTION_START} from '../src/engine/imperial-vegetation.mjs?v=LW07A';
import {createTerrainProcessor} from '../src/engine/terrain-mesh-worker.mjs?v=LW07A';
import {PROVINCES} from '../src/engine/imperial-provinces.mjs?v=BL09';
const K=bootVoxel.terrainKernel,seed=824719,P=new WildsPlanner(seed,{rich:true,landscapes:true,ocean:true});
const dirs=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
let trees=0,connected=0,edges=0,joints=0,dead=0;const species=new Set(),seen=new Set(),sample=[];
const pointInside=(shape,point)=>shape.parts.some(p=>p.planes.every(pl=>pl.normal.reduce((a,x,i)=>a+x*point[i],0)<=pl.plane+1e-8));
function validate(t){
 if(!t)return;const k=t.x+','+t.z;if(seen.has(k))return;seen.add(k);const a=t.cells.filter(c=>isWood(c[3]));if(!a.length)return;
 const map=new Map(a.map(c=>[c.slice(0,3).join(','),c])),start=map.get([t.x,t.y,t.z].join(','));assert(start,'missing trunk root '+t.species);
 const visited=new Set(),q=[start];while(q.length){const r=q.pop(),key=r.slice(0,3).join(',');if(visited.has(key))continue;visited.add(key);const sh=K.shapeOf(r[3]);if(r[3]>=WILD_JUNCTION_START)joints++;
  for(let i=0;i<6;i++){const d=dirs[i],nb=map.get(r.slice(0,3).map((v,k)=>v+d[k]).join(','));if(!nb)continue;const endpoint=d.map(v=>.5+v*.5);assert(pointInside(sh,endpoint),'unjoined face '+t.species+': '+JSON.stringify(r)+' '+d);assert(pointInside(K.shapeOf(nb[3]),d.map(v=>.5-v*.5)),'neighbor face '+t.species);edges++;q.push(nb);}
 }
 assert.equal(visited.size,map.size,'disconnected tree '+t.species+' '+k+' '+visited.size+'/'+map.size);
 trees++;connected+=visited.size;species.add(t.species);if(t.form==='dead'){dead++;if(!sample.some(s=>s.species===t.species))sample.push(t)}
 if(['mangrove','bamboo','jungle giant','redwood','birch'].includes(t.form)&&!sample.some(s=>s.form===t.form))sample.push(t)
}
const oldSamples=JSON.parse(fs.readFileSync('../lw07-trees.json'));for(const s of oldSamples)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)validate(P.site(Math.floor(s.x/TREE_GRID)+i,Math.floor(s.z/TREE_GRID)+j));
for(const pr of PROVINCES)for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)validate(P.site(Math.floor(pr.x/TREE_GRID)+i*3,Math.floor(pr.z/TREE_GRID)+j*3));
assert(dead>3&&trees>100&&joints>100&&species.size>20);console.log({trees,connected,edges,joints,dead,species:[...species]});
const g=JSON.parse(fs.readFileSync('../rl-full-graph.json'));globalThis.iw07Network=g;
const world=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed,cacheLimit:96}),worker=createTerrainProcessor();worker.init(null);
const tests=[];let saved=false;for(const t of sample.slice(0,7)){
 // Find the actual world tree at this coordinate; native root validation may
 // relocate a tree to a nearby supported cell.
 const site=world.provincePlanner.site(Math.floor(t.x/TREE_GRID),Math.floor(t.z/TREE_GRID));if(!site)continue;const rec=site.cells.find(a=>a[3]>=WILD_JUNCTION_START);if(!rec)continue;
 const p=[Math.floor(rec[0]/16),Math.floor(rec[1]/16),Math.floor(rec[2]/16)];
 const snap=world.snapshotChunk(...p),a=snap.uniform===null?snap.data:new Uint32Array(4096).fill(snap.uniform),b=(await worker.prepare({generator:K.IMPERIAL_03B_GENERATOR,seed,epoch:1,p,patches:[],baseOnly:true,regions:[]})).base,B=typeof b==='number'?new Uint32Array(4096).fill(b):b;assert(a.every((n,i)=>n===B[i]),'branch worker mismatch');const id=world.getBlock(...rec.slice(0,3));assert(isWood(id),'native branch missing '+site.species);
 const mesh=K.meshChunk(world.getMeshHalo(...p));assert(mesh.opaque.vertices.every(Number.isFinite));const count=a.filter(id=>id>=WILD_JUNCTION_START&&isWood(id)).length;assert(count>0);tests.push({species:site.species,form:site.form,p,count,id});
 if(!saved&&id>=WILD_JUNCTION_START){assert(K.workMaterial(id).workable);world.applyEdits([[...rec.slice(0,3),0]]);const copy=K.VoxelWorld.fromDelta(world.exportDelta());assert.equal(copy.getBlock(...rec.slice(0,3)),0);saved=true;}
 console.log(tests.at(-1));
}
assert(saved&&tests.length>=2);
const report={trees,connected,sharedFaceChecks:edges,joints,dead,species:[...species],tests,saved};fs.writeFileSync('../lw07a-branches-results.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
