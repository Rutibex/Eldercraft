import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {assignArchitecture,compileArchitecture,baType} from '../src/engine/architect.mjs';
import * as K from '../src/engine/radiant.mjs';
const records=JSON.parse(gunzipSync(readFileSync('data/world-records.bin')));K.augmentRadiant(records);
const kinds=new Set(),results={families:K.FAMILIES.length,layouts:0,storageFixtures:0,missingFixture:0};
for(const [i,q] of K.FAMILIES.entries()){
 const r=records[q.id];assert(r.plan.length&&r.plan.every(x=>x.length===r.plan[0].length));assert(!r.post||records['empire.census'].roles[r.post]);kinds.add(r.raActivity);
 for(let turn=0;turn<4;turn++){
  const n={name:'Test',x:0,z:0,y:10,province:q.province??'heartlands',kind:'town'},l={x:100+(i%17)*25,z:100+Math.floor(i/17)*25,turn,type:r.id,number:1},g={seed:824719};
  assignArchitecture(g,n,l,r);const bp=compileArchitecture(l,r,n),t=baType(l,r);assert(bp?.fixtures?.length);
  for(const [x,z,k] of t.machines){if(k!=='storage')continue;const [X,Z]=bp.world(x-Math.floor(t.plan[0].length/2),z+1-Math.floor((t.plan.length+1)/2));if(bp.fixtures.some(row=>row[0]===X&&row[1]===n.y&&row[2]===Z&&row[3]==='storage'))results.storageFixtures++;else results.missingFixture++;}
  results.layouts++;
 }
}
assert(results.layouts===K.FAMILIES.length*4);assert(results.storageFixtures>results.layouts*.9);
const sites=[
 {id:'farm',x:0,z:0,activity:'farm',goods:[K.WHEAT,K.CABBAGE]},
 {id:'mill',x:12,z:0,activity:'mill',goods:[K.WHEAT,K.FLOUR]},
 {id:'bake',x:24,z:0,activity:'bake',goods:[K.FLOUR,K.BREAD]},
 {id:'market',x:30,z:0,activity:'market',goods:[K.BREAD]},
 {id:'social',x:10,z:6,activity:'social',goods:[K.STEW]},
 ...Array.from({length:12},(_,i)=>({id:'home'+i,x:i*4,z:12,activity:'home',goods:[]}))
],people={};
for(let i=0;i<12;i++)people['person'+i]={home:'home'+i,work:i<5?sites[i].id:'home'+i,role:i<5?'Worker':'Resident'};
const a=K.emptyTown(5);for(const q of sites)K.siteStock(a,q.id,q.activity,q.goods);
K.advance(a,people,sites,100,{maxHours:95});
K.validate({version:1,towns:{test:a},salvage:{}});
assert(a.serial>0);assert(Object.values(a.actors).every(p=>p.gold>=0&&p.hunger<=100));assert(a.events.some(e=>['produce','harvest','delivery'].includes(e.kind)));assert(a.events.some(e=>e.kind==='conversation'));
const b=structuredClone(a),before=JSON.stringify(a);assert.equal(JSON.stringify(b),before);
K.advance(a,people,sites,108,{maxHours:8});K.advance(b,people,sites,108,{maxHours:8});assert.deepEqual(a,b);
const s={stock:{[K.BREAD]:8},gold:10},d={stock:{},gold:30};assert(K.transfer(s,d,K.BREAD,3,4));assert.equal(s.stock[K.BREAD]+d.stock[K.BREAD],8);assert.equal(s.gold+d.gold,40);
const blocked=K.emptyTown(7);for(const q of sites)K.siteStock(blocked,q.id,q.activity,q.goods);K.advance(blocked,people,sites,15,{arrived:()=>false});assert(!blocked.events.some(e=>e.kind==='produce'||e.kind==='harvest'));assert(Object.values(blocked.actors).every(a=>a.activity==='travel'));
const bad=structuredClone(a);bad.actors.person0.gold=-1;assert.throws(()=>K.validate({version:1,towns:{test:bad}}));
const economy={hours:a.hour,events:a.serial,eventsSample:a.events.slice(-8),actors:Object.keys(a.actors).length,dead:Object.values(a.actors).filter(x=>x.dead).length,stock:a.sites.bake.stock,relationships:Object.values(a.actors).reduce((n,x)=>n+Object.keys(x.relationships).length,0)};
console.log(JSON.stringify({...results,kinds:[...kinds],economy},null,2));writeFileSync('../ra-kernel-results.json',JSON.stringify({...results,kinds:[...kinds],economy},null,2));
