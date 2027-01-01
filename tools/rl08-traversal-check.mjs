import assert from 'node:assert/strict';import fs from 'node:fs';import {bootVoxel} from '../src/engine/voxel.js';import {compiledEstate} from '../src/engine/realm-world.mjs';
const g=JSON.parse(fs.readFileSync(process.argv[2]??'../realm-graph.json'));globalThis.iw07Network=g;
const K=bootVoxel.terrainKernel,w=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:256}),physics=new K.PhysicsQueries(w,{maxChunks:64,maxNew:64,maxQueries:50000}),body={mode:'ground',radius:.20,height:1.68};let good=0,bad=[],vertical=0;
const test=(c,site,start,goal,kind)=>{
 const path=c.route(start,goal);if(!path){bad.push({site:site.id,kind,error:'path graph'});return}
 let a=start,steps=0;
 for(const end of path){if(Math.hypot(...end.map((x,i)=>x-a[i]))<.05)continue;
  // Actual convex-shape ground navigation used by the NPC runtime.
  physics.beginFrame();let b=K.groundRoute(physics,a,end,body);
  if(!b||Math.abs(b[1]-end[1])>1.1){bad.push({site:site.id,kind,steps,error:'collision or wrong floor',a,end,result:b,block:K.state(w.getBlock(...end.map(Math.floor))).name});return}
  a=b;steps++;
 }
 if(Math.hypot(...a.map((x,i)=>x-goal[i]))>1.15){bad.push({site:site.id,kind,error:'goal not reached',a,goal});return}good++;if(kind==='vertical')vertical++;
};
const large=process.argv.includes('--large');for(const province of (large?['heartlands','ironspine','aether']:new Set(g.realms.sites.map(s=>s.province)))){
 const s=g.realms.sites.find(s=>s.province===province&&s.scale===(large?(province==='heartlands'?'citadel':'castle'):'household'))??g.realms.sites.find(s=>s.province===province),c=compiledEstate(s);
 // Closed functional doors are operable utility markers; open them in this
 // test world to test the geometry behind each actual threshold.
 for(const door of c.doorRows){for(const dx of [-1,0]){const p=[door.x+(door.vertical?dx:0),door.y,door.z+(door.vertical?0:dx)];for(let k=0;k<2;k++){const a=[p[0],p[1]+k,p[2]],n=w.getBlock(...a);if(K.state(n).utility)w.applyEdits([[...a,0]])}}}
 const start=[s.entry[0]+.5,s.entry[1],s.entry[2]+.5],courts=c.preferred('court'),goal=c.station(courts.find(q=>q.level===0)??courts[0]??c.preferred('circulation')[0]);test(c,s,start,goal,'horizontal');
 const upper=c.preferred('residential',1).find(q=>q.level===1)??c.preferred('circulation',1).find(q=>q.level===1);if(upper)test(c,s,start,c.station(upper),'vertical');
 console.log(province,good,bad.length);
}
console.log(JSON.stringify({good,vertical,bad},null,2));fs.writeFileSync(large?'../rl-large-traversal-results.json':'../rl-traversal-results.json',JSON.stringify({good,vertical,bad},null,2));
