import fs from 'node:fs';import assert from 'node:assert/strict';import vm from 'node:vm';
import * as W from '../src/engine/realm-world.mjs';import * as K from '../src/engine/realm-machine.mjs';import {bootVoxel} from '../src/engine/voxel.js';import {Mesh} from '../src/actors/equipment-mesh.mjs';
const graph=JSON.parse(fs.readFileSync(process.argv[2]??'../rl-full-graph.json'));globalThis.iw07Network=graph;const engine=bootVoxel.terrainKernel,world=new engine.VoxelWorld({generator:engine.IMPERIAL_03B_GENERATOR,seed:graph.seed,cacheLimit:96}),q=new engine.PhysicsQueries(world,{maxChunks:64,maxNew:64,maxQueries:50000});let player=[0,10,0];
const E={position:()=>({feet:player}),backgroundTerrainReady:()=>true,structureRead:p=>engine.state(world.getBlock(...p)),routeHeight(x,z,y,body){q.beginFrame();const top=engine.routeHeight(q,x,z,y,body.radius);return top!==null&&engine.navigationSegment(q,[x,top,z],[x,top,z],body)?top:null}};
const ctx=vm.createContext({console,RealmMachine:K,RealmWorld:W,MaritimeMesh:Mesh,MaxxiaEngine:E,dpDev:()=>true,s:{hours:10,loc:'island'},iw07Network:graph,MaxxiaSolarClock:{time:s=>s.hours},iwActive:()=>true,utFlat:()=>false});ctx.globalThis=ctx;vm.runInContext(fs.readFileSync('src/game/realms.js','utf8'),ctx);
const j={status:'travel'},permit=(a,b)=>{ctx.a=a;ctx.b=b;ctx.j=j;return vm.runInContext('Realms.inspectPermit(j,a,b)',ctx)};
let tested=null;
for(const edge of graph.edges.filter(e=>e.realmSpur&&e.service==='Wagon')){
 for(let i=2;i<edge.path.length-2;i++){
  const [x,y,z]=edge.path[i],a={p:[x+.5,y/2,z+.5],service:'Wagon'},b={p:[x+.51,y/2,z+.51],service:'Wagon'};player=[x+3,y/2,z+3];
  if(!permit(a,b))continue;
  const h=E.routeHeight(b.p[0],b.p[2],b.p[1],{mode:'ground',radius:.43,height:1.8});if(h===null)continue;
  const writes=[];for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let dy=-2;dy<=0;dy++){const p=[x+dx,Math.floor(h-.1)+dy,z+dz],old=world.getBlock(...p);if(old!==0)writes.push([...p,old])}
  if(!writes.length)continue;world.applyEdits(writes.map(r=>[...r.slice(0,3),0]));assert.equal(permit(a,b),false,'Dug-out road not detected');world.applyEdits(writes);assert.equal(permit(a,b),true,'Repaired road not traversable');tested={edge:graph.nodes[edge.i].name+' → '+graph.nodes[edge.j].name,point:[x,y/2,z],removed: writes.length};break;
 }if(tested)break;
}
assert(tested,'No native spur sample passed');console.log(JSON.stringify({tested,blocked:true,reopened:true},null,2));fs.writeFileSync('../rl-road-results.json',JSON.stringify({tested,blocked:true,reopened:true},null,2));
