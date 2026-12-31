// Regression of the real city route that halted the frame scheduler.
// Run from build root; optionally pass generated default-seed LO graph JSON.
// Native source is executed in a VM; collision and UI are controlled doubles.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as RA from '../src/engine/radiant.mjs';
import * as LO from '../src/engine/living-orders.mjs';
import {GameScheduler} from '../src/engine/game-scheduler.mjs';
const source=name=>fs.readFileSync('src/game/'+name+'.js','utf8');
const graphPath=process.argv[2];
const makeGraph=()=>{
 const town={index:0,radius:24,paving:Array.from({length:41},(_,i)=>[i-20,-20,20,1])},node={id:'town',name:'Sample town',kind:'town',province:'heartlands',x:0,y:10,z:0};
 const type={id:'house',name:'House',plan:['...','...','...'],stations:[[1,1]]},lot=(x,z)=>({x,z,type:'house'});
 const site=(x,z)=>({x,y:10,z,vx:1,vz:0,staff:['resident'],keeper:'resident',node:'town',name:'House',province:'heartlands'});
 return {nodes:[node],districts:{towns:[town],types:{house:type},lots:[lot(-12,0),lot(12,0)]},census:{sites:{'-12,0':site(-12,0),'12,0':site(12,0)},kits:{},people:{resident:{home:'-12,0',work:'12,0',role:'Grocer',faction:'Merchants Guild',name:'Resident'}}}};
};
const graph=graphPath?JSON.parse(fs.readFileSync(graphPath)):makeGraph(),state={hours:12,x:0,y:0,loc:'island',flags:{}};
let now=0,errors=[];
const ctx=vm.createContext({console:{...console,error:(...args)=>errors.push(args)},performance:{now:()=>now},RadiantKernel:RA,LivingOrdersKernel:LO,iw07Network:graph,s:state,CAT:{templates:{}},MaxxiaEngine:{iw08Parcel:()=>null,position:()=>({feet:[0,10,0],eye:[0,11.6,0]}),groundRoute:(a,b)=>b.slice(),navigationRay:()=>false},UT:{network:()=>({get:()=>null})},page:'play',iwActive:()=>true,MaxxiaSolarClock:{time:w=>w.hours},GQ:{overlay:()=>null},Traits:{sneak:()=>false},Interaction:{seesPlayer:()=>false}});
ctx.globalThis=ctx;
for(const file of ['street-life','radiant','social-npcs'])vm.runInContext(source(file),ctx,{filename:file+'.js'});
const run=code=>vm.runInContext(code,ctx);
run('Radiant.sync()');
let routes=0,towns=0;
for(const town of graph.districts.towns){
 const node=graph.nodes[town.index];if(!['capital','town','village'].includes(node.kind))continue;
 const choices=Object.entries(graph.census.people).filter(([id,p])=>!p.authored&&!p.patrol&&p.home!==p.work&&graph.census.sites[p.work]?.node===node.id&&graph.census.sites[p.home]?.node===node.id).slice(0,4);
 if(!choices.length)continue;
 const grid=ctx.MaxxiaStreetLife.walkGrid(graph,town,node),defaultGrid=ctx.MaxxiaStreetLife.walkGrid(graph,town);assert.equal(grid.size,defaultGrid.size);assert(grid.size>0);towns++;
 for(const [id,p] of choices){
  const work=graph.census.sites[p.work],target=[work.x+2*work.vx+.5,work.y,work.z+2*work.vz+.5];
  let start=null;for(let dz=-20;dz<=20&&!start;dz++)for(let dx=-20;dx<=20;dx++){if(Math.hypot(dx,dz)<8||Math.hypot(dx,dz)>20)continue;const x=Math.floor(target[0])+dx,z=Math.floor(target[2])+dz;if(grid.has(x+','+z)){start=[x+.5,node.y,z+.5];break;}}
  if(!start)continue;
  ctx.r={id,person:{...p,raTarget:target,raGoal:{activity:'work',target:p.work}},p:start.slice()};ctx.e=ctx.MaxxiaEngine;
  for(let i=0;i<12;i++)run('Radiant.step(r,e,.2,[r],[999999,10,999999],'+(i*.2)+',(r,p)=>{r.p=p;r.walking=true})');
  assert(ctx.r.p.every(Number.isFinite));assert(Math.hypot(ctx.r.p[0]-start[0],ctx.r.p[2]-start[2])>.05,'Resident did not move: '+id);routes++;
 }
}
assert(routes>0);
assert.equal(ctx.MaxxiaStreetLife.walkGrid({nodes:[]},{index:0}).size,0);
// Load the actual production fault boundary, independently of unrelated
// rendering globals. The first resident fails; the other must keep walking.
const runtime=source('runtime'),guard=runtime.slice(runtime.indexOf('const CityFrameSafety='),runtime.indexOf('function rpgStep(dt,time)'));
run(guard);let failed=0,healthy=0,recoveries=0,worldSteps=0;
ctx.iw11Nearby=visit=>{for(const [id,x] of [['bad-resident',9],['good-resident',15]])visit(id,{radiant:true,role:'Resident',faction:'Unaffiliated',raGoal:{activity:'work',target:'office'},raTarget:[x+5,10,0]},x,10,0,0,x);};
ctx.MaxxiaRadiant={step(r,e,dt,actors,player,clock,walk){if(r.id==='bad-resident'){failed++;throw Error('injected route exception');}healthy++;walk(r,[r.p[0]+.05,r.p[1],r.p[2]],dt);},gossip:()=>null};
let callback=null,coreFaults=0,frame=0;
const scheduler=new GameScheduler({request:cb=>(callback=cb,1),cancel:()=>{callback=null},now:()=>now,frame:()=>{frame++;run('CityFrameSafety.run("residents",()=>NPCSocial.tick(.2),()=>NPCSocial.resetLocal())');ctx.testFailure=()=>{if(frame===1||frame===2)throw Error('injected hourly job failure')};ctx.testRecovery=()=>{recoveries++};run('CityFrameSafety.run("town ledger",testFailure,testRecovery)');worldSteps++;},onError:()=>coreFaults++});
scheduler.start();
for(let i=0;i<220;i++){now+=17;assert(callback,'Frame chain stopped');const cb=callback;callback=null;cb(now);}
assert.equal(coreFaults,0);assert.equal(worldSteps,220);assert(healthy>100);assert(failed>0);assert.equal(recoveries,1);assert(scheduler.running);assert(run('CityFrameSafety.history().some(e=>e.actor==="bad-resident")'));assert(run('CityFrameSafety.history().some(e=>e.system==="town ledger")'));
// A genuine critical error still stops; a deliberate resume starts a new
// RAF chain with the fixed-step accumulator cleared (no replay of bad frame).
let fail=true,steps=0;
const critical=new GameScheduler({request:cb=>(callback=cb,1),cancel:()=>{callback=null},now:()=>now,frame:()=>{if(fail)throw Error('critical');steps++},onError:()=>coreFaults++});
scheduler.stop();critical.start();callback(now);assert.equal(critical.running,false);assert.equal(coreFaults,1);fail=false;assert(critical.start());callback(now+17);assert.equal(steps,1);critical.stop();
const result={towns,routes,framesAfterInjectedResidentAndHourlyFault:worldSteps,healthyResidentSteps:healthy,routeErrorsContained:failed,hourlyRecoveries:recoveries,criticalSchedulerRestart:true,diagnosticEntries:run('CityFrameSafety.history().length')};
console.log(JSON.stringify(result,null,2));
