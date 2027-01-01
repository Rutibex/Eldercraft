import fs from 'node:fs';import assert from 'node:assert/strict';
import {bootVoxel} from '../src/engine/voxel.js?v=LW07A';
import {bootVoxel as oldVoxel} from '../../wilds/src/engine/voxel.js?v=LW07';
import {ImperialWildsTerrain,WildsPlanner} from '../src/engine/imperial-wilds.mjs?v=LW07A';
import {WildsPlanner as OldPlanner} from '../../wilds/src/engine/imperial-wilds.mjs?v=LW07';
import {waterCell,waterPoint,waterTriangles} from '../src/engine/imperial-water.mjs?v=LW07A';
import {floraPart,Plant} from '../src/engine/imperial-vegetation.mjs?v=LW07A';
import {createTerrainProcessor} from '../src/engine/terrain-mesh-worker.mjs?v=LW07A';
import {PROVINCES} from '../src/engine/imperial-provinces.mjs?v=BL09';
import {encode} from '../src/environment/elevation.mjs';
const K=bootVoxel.terrainKernel,oldK=oldVoxel.terrainKernel,g=JSON.parse(fs.readFileSync('../rl-full-graph.json')),seed=g.seed;
globalThis.iw07Network=g;
const world=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed,cacheLimit:120}),worker=createTerrainProcessor();
worker.init(null);
const native=new ImperialWildsTerrain(seed,{routes:g}),old=new OldPlanner(seed,{rich:true,landscapes:true,ocean:true}),P=native.planner;
const offsets=[[0,0,0],[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
const foliage=[Plant.grass0,Plant.bush0,Plant.youngBush0,Plant.fern0,Plant.blossom0,Plant.thicket0,floraPart('leaf','oak'),floraPart('crown','maple'),floraPart('bush','amber'),floraPart('grass','drygrass'),floraPart('fern','fern'),floraPart('grass','goldgrass'),floraPart('frondX','palm'),floraPart('frondZ','jungle')];
function halo(plant,ground){const a=new Uint32Array(4096);a[8+8*16]=ground;if(plant)a[8+8*16+256]=plant;return {revision:0,faces:true,chunks:offsets.map((p,i)=>({key:p.join(','),revision:0,uniform:i?0:null,data:i?null:a}))}}
function topArea(m){let area=0;const {vertices:v,indices:i}=m.opaque;for(let j=0;j<i.length;j+=3){const [a,b,c]=[i[j]*9,i[j+1]*9,i[j+2]*9];if([a,b,c].every(k=>v[k+1]===1&&v[k+4]>.9&&v[k+8]<256&&v[k]>=8&&v[k]<=9&&v[k+2]>=8&&v[k+2]<=9))area+=Math.abs((v[b]-v[a])*(v[c+2]-v[a+2])-(v[b+2]-v[a+2])*(v[c]-v[a]))/2;}return area}
let holesBefore=0,groundTests=0;
for(const ground of [K.ID.grass,K.ID.dirt,encode(K.ID.grass,[8,8,8,8])]){
 const expected=topArea(K.meshChunk(halo(0,ground)));assert.equal(expected,1);
 for(const plant of foliage){const before=topArea(oldK.meshChunk(halo(plant,ground))),after=topArea(K.meshChunk(halo(plant,ground)));if(before<expected-.001)holesBefore++;assert(Math.abs(after-expected)<1e-6,'cutout plant '+plant+' coverage '+after);groundTests++}
}
assert(holesBefore>0);console.log({groundTests,holesBefore});
const samples=[[-1080,-5686],[4566,-3650],[-226,214],[4698,3108],[4826,2972],[1968,3702],[-4648,-484],[-4520,3114],[-856,-2882],[-2056,3804],[-3364,-3220],[1142,5312]];
let tiles=0,polys=0,minNY=1,sourceChecks=0,seams=0,pointChecks=0,chunkChecks=0,nativeWaterTriangles=0,oldWet=0,newWet=0,landSame=0,landDifferent=0;
const meshed=[];for(const [x,z] of samples){
 const cx=Math.floor(x/16),cz=Math.floor(z/16),t=native.waterTile(cx,cz),r=native.waterTile(cx+1,cz);
 if(!t){console.log('dry tile',x,z);continue}tiles++;
 if(r)for(let j=0;j<=16;j++){assert.equal(t.surface[16+j*17],r.surface[j*17]);assert.equal(t.mask[16+j*17],r.mask[j*17]);assert.equal(t.bed[16+j*17],r.bed[j*17]);seams++}
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
  if(!t.active[i+16*j])continue;
  const c=waterCell(t,i,j),pt=waterPoint(t,i,j,.5,.5);assert(Number.isFinite(pt.surface));if(t.source[i+j*16]>1){assert(t.source[i+j*16]<=Math.floor(pt.surface+1e-6));sourceChecks++}
  for(const poly of waterTriangles(t,i,j)){polys++;assert(poly.every(p=>p.every(Number.isFinite)));const [a,b,c]=poly,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,n=Math.hypot(nx,ny,nz);if(n>1e-8){const y=Math.abs(ny)/n;minNY=Math.min(minNY,y);assert(y>=1/Math.hypot(1,.32)-1e-5,'water steeper than allowed '+y)}
   // Compare exact mesh point with physical swimming query at polygon
   // centroid, avoiding epsilon-only points along the boundary.
   const u=poly.reduce((s,p)=>s+p[0],0)/poly.length,v=poly.reduce((s,p)=>s+p[2],0)/poly.length,h=poly.reduce((s,p)=>s+p[1],0)/poly.length,q=waterPoint(t,i,j,u,v);assert(Math.abs(q.surface-h)<2e-4,'physics/mesh surface mismatch');pointChecks++;
  }
 }
 const mid=t.maxSurface,cy=Math.floor(mid/16),p=[cx,cy,cz];if(!meshed.some(q=>q.join()==p.join())){
  const v=world.snapshotChunk(...p),a=v.uniform===null?v.data:new Uint32Array(4096).fill(v.uniform),b=(await worker.prepare({generator:K.IMPERIAL_03B_GENERATOR,seed,epoch:1,p,patches:[],baseOnly:true,regions:[]})).base,B=typeof b==='number'?new Uint32Array(4096).fill(b):b;assert(a.every((n,i)=>n===B[i]),'worker parity '+p);chunkChecks++;
  const m=K.meshChunk(world.getMeshHalo(...p));assert(m.opaque.vertices.every(Number.isFinite)&&m.transparent.vertices.every(Number.isFinite));const vtx=m.transparent.vertices;for(let i=0;i<vtx.length;i+=9)if(vtx[i+8]>=21&&vtx[i+8]<22&&vtx[i+4]>.01){nativeWaterTriangles++;assert(vtx[i+4]>.94,'native sloped water '+vtx[i+4]);}meshed.push(p);
 }
 console.log('site',x,z,t.wet,mid);
}
for(const pr of PROVINCES)for(let x=pr.x-250;x<=pr.x+250;x+=25)for(let z=pr.z-250;z<=pr.z+250;z+=25){
 const h=old.vertex(x,z),n=P.vertex(x,z),a=old.waterSurface(x,z,h),b=P.waterSurface(x,z,n);if(a>h+.01)oldWet++;if(b>n+.01)newWet++;
 if(!P.civicGrade?.influence(x,z)&&old.edges(Math.floor(x/16),Math.floor(z/16)).every(f=>!f.wet)&&!old.lakeAt(x,z)){if(h===n)landSame++;else landDifferent++}
}
assert(tiles>=8&&polys>300&&pointChecks>300&&chunkChecks>=8&&nativeWaterTriangles>0);assert(newWet>oldWet*.55,'too much water lost');
const report={groundTests,holesBefore,tiles,polys,minNY,sourceChecks,seams,pointChecks,chunkChecks,workerCells:chunkChecks*4096,nativeWaterVertices:nativeWaterTriangles,oldWet,newWet,landSame,landDifferent,meshed};console.log(JSON.stringify(report,null,2));fs.writeFileSync('../lw07a-results.json',JSON.stringify(report,null,2));
