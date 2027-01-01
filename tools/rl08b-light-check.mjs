import fs from 'node:fs';import assert from 'node:assert/strict';
import {bootVoxel} from '../src/engine/voxel.js';
import {compiledEstate,RealmStamp} from '../src/engine/realm-world.mjs?v=RL08B';
import {compiledEstate as oldEstate} from '../../held_fix/src/engine/realm-world.mjs';
import {adRecord} from '../src/engine/architecture-detail.mjs';
import {baRoofRecord} from '../src/engine/architect.mjs?v=RL08B';
import {DIRS,markerId,markerInfo,markersOf} from '../src/engine/aetherstone.mjs';
const g=JSON.parse(fs.readFileSync(process.argv[2]??'../rl-full-graph.json'));globalThis.iw07Network=g;
const K=bootVoxel.terrainKernel,w=new K.VoxelWorld({generator:K.IMPERIAL_03B_GENERATOR,seed:g.seed,cacheLimit:192});
const P=w.provincePlanner??w.terrain?.planner;console.log('planner',!!P, Object.keys(w).slice(0,20));
const I=K.ID;
let count={estates:0,rooms:0,torches:0,oldFixtures:0,fixtures:0,unlitRooms:0,bridgeRooms:0,checkedEstateMounts:0,estateDetails:0,roofSlices:0,road:0,roadPosts:0,roadNatural:0,town:0,underworld:0},bad=[];
const key=p=>p.join(',');
const fixturesValid=(f,read,type)=>{
 const id=read(f.slice(0,3)),m=markerInfo(id);
 const p=f.slice(0,3),d=DIRS[f[5].mount],back=read(p.map((x,i)=>x+d[i]));
 if(id!==markerId('walltorch',15)||!m?.active||!K.state(back).solid||!(K.voxelLightRule(id)>>10&4095))bad.push({type,p,id,back,mount:f[5].mount});
};
for(const s of g.realms.sites){
 const c=compiledEstate(s),old=oldEstate(s),stamp=new RealmStamp({sites:[s]},{vertex:()=>s.origin[1]});
 const chunks=new Map(),read=p=>{const a=p.map(x=>Math.floor(x/16)),k=key(a);let b=chunks.get(k);if(!b){b=stamp.build(0,...a,I);chunks.set(k,b)}return typeof b==='number'?b:b[(p[0]-16*a[0])+16*(p[2]-16*a[2])+256*(p[1]-16*a[1])]};
 const lamps=c.fixtures.filter(f=>f[3]==='walltorch'),lit=c.fixtures.filter(f=>f[6]),litRooms=new Set(lit.map(f=>c.roomAt(f)?.id));
 count.estates++;count.rooms+=c.g.interior;count.torches+=lamps.length;count.oldFixtures+=old.fixtures.length;count.fixtures+=c.fixtures.length;
 for(const q of c.g.rooms){if(q.category==='outdoor')continue;if(c.moduleBy.get(q.module)?.kind==='bridge'){count.bridgeRooms++;continue}if(!litRooms.has(q.id))count.unlitRooms++}
 const newBy=new Map(c.fixtures.map(f=>[key(f.slice(0,3)),f]));for(const f of old.fixtures){const q=newBy.get(key(f.slice(0,3)));if(!q||q[3]!==f[3]||q[4]!==f[4])bad.push({type:'old fixture changed',site:s.id,old:f,new:q})}
 for(const f of lamps.filter((_,i)=>i%Math.max(1,Math.floor(lamps.length/12))===0)){fixturesValid(f,read,'estate');count.checkedEstateMounts++}
 for(const q of c.g.rooms.filter(q=>q.category!=='outdoor').slice(0,8)){let [u,v]=q.cells[0],y=s.origin[1]+q.level*4;for(let x=0;x<c.C;x++)for(let z=0;z<c.C;z++)for(let k=0;k<4;k++)if(adRecord(read([s.origin[0]+u*c.C+x,y+k,s.origin[2]+v*c.C+z])))count.estateDetails++}
 for(const [k,rooms] of [...c.column].filter((_,i)=>i%25===0).slice(0,10)){let [u,v]=k.split(',').map(Number),y=s.origin[1]+(Math.max(...rooms.map(q=>q.level))+1)*4;for(let h=0;h<10;h++)if(baRoofRecord(read([s.origin[0]+u*c.C+2,y+h,s.origin[2]+v*c.C+2])))count.roofSlices++}
 if(count.estates%20===0)console.log('estate',count.estates,'torches',count.torches,'unlit',count.unlitRooms,'bad',bad.length);
}
const realRead=p=>w.getBlock(...p);
if(P){
 const R=P.roadbed;let keys=[...R.tiles.keys()].filter((_,i)=>i%17===0);
 for(const k of keys){const [x,z]=k.split(',').map(Number);for(const f of R.fixtures(x,z)){fixturesValid(f,realRead,'road');count.road++;if(f[7])count.roadPosts++;else count.roadNatural++}if(count.road>=100)break}
 const S=P.streets;for(const [i,t] of g.districts.towns.entries()){if(i%8!==0)continue;const n=g.nodes[t.index];for(const f of S.retrofitLights(n.x,n.y,n.z,28).slice(0,12)){fixturesValid(f,realRead,'town');count.town++}}

}
console.log(JSON.stringify({count,bad:bad.slice(0,50),badCount:bad.length},null,2));fs.writeFileSync('../rl08b-light-results.json',JSON.stringify({count,bad},null,2));assert.equal(bad.length,0);
