import fs from 'node:fs';import assert from 'node:assert/strict';import {bootVoxel} from '../src/engine/voxel.js?v=RL08B';import {DIRS,markerId,markerInfo} from '../src/engine/aetherstone.mjs';
const g=JSON.parse(fs.readFileSync('../rl-full-graph.json'));globalThis.iw07Network=g;const K=bootVoxel.terrainKernel,w=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:128}),P=w.provincePlanner,U=P.underworld;
const stats={shallow:0,deep:0,buried:0,overlapped:[],bad:[],stairSamples:[]},read=p=>w.getBlock(...p);
function check(f,kind){
 const p=f.slice(0,3),id=read(p),b=read(p.map((v,i)=>v+DIRS[f[5].mount][i]));
 if(id!==markerId('walltorch',15)){stats.overlapped.push({kind,p,id});return}
 stats[kind]++;
 if(!K.state(b).solid)stats.bad.push({kind,p,id,b});
}
for(const [a,z] of [[-3,-3],[-3,-1],[-2,-2],[-1,-2],[0,-3],[0,0]]){
 const shallow=U.getShallow(a,z),deep=U.get(a,z);
 for(const [plan,label,ok] of [[shallow,'shallow',p=>p[1]>=-64],[deep,'deep',p=>p[1]<-64]]){
  const F=plan.fixtures.filter(f=>f[3]==='walltorch'&&ok(f));for(const f of F.filter((_,i)=>i%4===0))check(f,label);
  if(label==='shallow')for(const st of plan.stairs){const lamps=F.filter(f=>st.points.some(p=>Math.hypot(p[0]-f[0],p[1]+2-f[1],p[2]-f[2])<3));stats.stairSamples.push({span:st.top-st.bottom,sconces:lamps.length})}
 }
 console.log(a,z,stats.shallow,stats.deep,stats.bad.length,stats.overlapped.length)
}
const B=P.buriedSites;
for(const [x,z] of [[-350,-300],[-450,-305],[350,350],[0,-180],[100,-300]])for(const s of B.range(x,-80,z,90,60).slice(0,3))for(const f of s.fixtures.filter(f=>f[3]==='walltorch').slice(0,8))check(f,'buried');
console.log(JSON.stringify(stats,null,2));fs.writeFileSync('../rl08b-depth-light-results.json',JSON.stringify(stats,null,2));assert.equal(stats.bad.length,0);assert(stats.shallow>10&&stats.deep>10&&stats.buried>0);
