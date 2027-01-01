import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {api as oldHum} from '../../realms/src/actors/humanoids.mjs';import {api as hu} from '../src/actors/humanoids.mjs?v=RL08A';import {GameScheduler} from '../src/engine/game-scheduler.mjs';import {Mesh} from '../src/actors/equipment-mesh.mjs?v=IT17';import * as MaritimeKernel from '../src/engine/maritime.mjs';
const owner={};oldHum.beginFrame({owner,loc:'island',x:0,z:0,now:1000});let oldFault='';try{oldHum.offer({id:'distant crew',position:[100,2,0],height:1.72,palette:'guard',walking:true,yaw:0});}catch(e){oldFault=e.message}assert(oldFault,'reproduce original proxy stack');console.log('Old proxy fault',oldFault);
let accepted=0,proxies=0;
for(let frame=0;frame<8;frame++){
 hu.beginFrame({owner,loc:'island',x:0,z:0,now:1000+frame*120});
 for(let i=0;i<30;i++){const palette=i%4===0?'guard':i%4===1?'villager':i%4===2?{skin:[]}:undefined,ok=hu.offer({id:'crew'+i,position:[i*3+frame*.06,2,5],palette,height:1.72,walking:true,yaw:0});if(ok)accepted++;}
 assert.equal(hu.offer({id:'invalid',position:null}),false);
 const records=hu.endFrameModels();assert(records.every(r=>r.vertices.length&&r.vertices.every(Number.isFinite)));proxies+=records.filter(r=>r.proxy).length;
}
assert(accepted>=150&&proxies>0);
// Drive the actual maritime renderer after a simulated return to the surface,
// using two moving vessels and the real humanoid rendering API.
let p=[65,10,0],frames=[],s={loc:'island',hp:0,ocean:{time:0,ships:{},sites:{},harvest:{},aboard:null,rig:false,air:90,proving:{x:0,z:0,surface:10,w:48,l:40,seed:824719,site:{id:'proof-wreck',loot:[8,2,8],rot:0,box:[5,0,5,10,6,10]}}}},moved=0,marineMeshes=0;
const context=vm.createContext({s,console,MaritimeKernel,MaritimeMesh:Mesh,MaxxiaEngine:{position:()=>({feet:p,eye:p,submerged:false}),imperialSeed:()=>824719,imperialInfo:()=>null},utFlat:()=>true,CAT:{templates:{}},iwThing:()=>null,performance:{now:()=>1000}});
vm.runInContext(fs.readFileSync('src/game/maritime.js','utf8'),context);const mar=context.MaxxiaMaritime;
const callbacks=[],errors=[];let tick=0;
const sched=new GameScheduler({request:f=>{callbacks.push(f);return callbacks.length},cancel:()=>{},now:()=>1000+tick*17,mode:()=>'play',frame:()=>{
 if(tick===0){s.hp=50;p=[65,10,0];mar.refresh(true)}else{p[0]+=.12;moved++}
 mar.refresh();hu.beginFrame({owner:s,loc:'island',x:p[0],z:p[2],now:1000+tick*17});mar.render({offerMarine:(id,key,make)=>{assert(make().length>0);marineMeshes++;},offerWorld:()=>{}},hu);const v=hu.endFrameModels();frames.push(v.length);
},onError:e=>errors.push(e.message)});
sched.start();for(tick=0;tick<60;tick++){assert(callbacks.length,'scheduler stopped');callbacks.shift()(1000+tick*17)}assert.equal(errors.length,0);assert.equal(moved,59);assert(frames.every(n=>n>0));assert(marineMeshes>0);
// Exercise the exact normal-world landing selector, preserving explicit bed and legacy behavior.
const landingCode=fs.readFileSync('src/integration/remains.js','utf8').split('function revivalLanding')[1].split('function reviveHere')[0],runLanding=vm.runInContext('function revivalLanding'+landingCode+';revivalLanding',vm.createContext({s:{startOrigin:null},utFlat:()=>false,iwActive:()=>true,iw07Network:{nodes:[{name:'Estate',kind:'estate',x:1,y:10,z:1},{name:'Damaged village',kind:'village',x:5,y:10,z:5},{name:'Next town',kind:'town',x:15,y:10,z:15},{name:'Capital',kind:'capital',x:120,y:10,z:120}]},MaxxiaEngine:{iw07Landing:n=>n.name==='Damaged village'?null:[n.x+.5,n.y,n.z+.5]}}));const landed=runLanding(null,[0,-80,0]);assert.equal(landed.name,'Next town');assert.equal(runLanding([9,3,4],[0,-80,0]).name,'bound bed');
const result={reproducedFault:oldFault,actorOffers:accepted,proxyOffers:proxies,schedulerFrames:frames.length,movedFrames:moved,shipMeshes:marineMeshes,errors,reviveLanding:landed.name};console.log(JSON.stringify(result,null,2));fs.writeFileSync('../rl08a-revive-results.json',JSON.stringify(result,null,2));
