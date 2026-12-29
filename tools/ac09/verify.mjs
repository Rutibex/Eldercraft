import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {planWorld} from '../../src/engine/placement.mjs';
import {routes} from '../../src/engine/routes.mjs';
import {districts} from '../../src/engine/districts.mjs';
import {bakeCensus} from '../../src/engine/browser-census.mjs';
import {QuestMachine,createState,validateTemplate,validateState} from '../../src/engine/quest-machine.mjs';
import {FactionEngine} from '../../src/engine/faction-engine.mjs';
import {AETHER_FACTION,AETHER_CONTRACTS,AETHER_CATEGORY,AETHER_DEALER,aetherSiteId} from '../../src/engine/aether-corporation.mjs';
const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../../data/world-records.bin',import.meta.url))));
const seed=Number(process.argv[2]??824719),records=structuredClone(raw);
const plan=planWorld({seed,records,scenario:'writ',density:3,spacing:600});
assert.deepEqual(plan.issues,[]);
const graph=districts(routes(plan),records);
assert.deepEqual(plan.issues,[]);
const expected=graph.nodes.filter(n=>['capital','town'].includes(n.kind)),sites=graph.pois.sites.filter(r=>r.category===AETHER_CATEGORY);
assert.equal(sites.length,expected.length);
const census=await bakeCensus(structuredClone(raw),seed,graph);
for(const n of expected){
 const r=sites.find(s=>s.id===aetherSiteId(n));assert(r&&r.townNode===n.id,n.name);
 const staff=census.sites['content:'+r.id].staff.map(x=>census.people[x]);
 assert.equal(staff.filter(x=>x.role===AETHER_DEALER).length,1,n.name);
 assert(staff.every(x=>x.faction===AETHER_FACTION.name&&x.station?.length===2));
 const res=graph.districts.guildReservations.find(x=>x.id===r.id);assert(res);
 assert(r.box[0]>=res.area[0]&&r.box[3]<=res.area[2]&&r.box[2]>=res.area[1]&&r.box[5]<=res.area[3],n.name+' outside plot');
 const [w,h,d]=r.design.size,blocks=r.design.blocks;
 assert(blocks.every(([x,y,z,W,H,D])=>x>=0&&y>=0&&z>=0&&x+W<=w&&y+H<=h&&z+D<=d),n.name+' block exceeds bounds');
 assert(r.design.devices.some(x=>x.kind==='wooddoor')&&r.design.devices.some(x=>x.kind==='sign'));
 // Walk from the opening to the dealer's station on the native ground level.
 const solid=new Set();for(const [x,y,z,W,H,D,k] of blocks)for(let X=x;X<x+W;X++)for(let Y=y;Y<y+H;Y++)for(let Z=z;Z<z+D;Z++){const key=[X,Y,Z].join(',');if(k==='air')solid.delete(key);else solid.add(key)}
 const station=r.design.npcs[0].at,queue=[[r.design.entry[0],0]],seen=new Set();
 while(queue.length){const [x,z]=queue.shift(),k=x+','+z;if(seen.has(k)||x<0||z<0||x>=w||z>=d||solid.has([x,1,z].join(','))||solid.has([x,2,z].join(','))||!solid.has([x,0,z].join(',')))continue;seen.add(k);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([x+a,z+b])}
 assert(seen.has(station[0]+','+station[2]),n.name+' dealer unreachable in shell');
}
const hq=sites.find(s=>s.province==='aether'&&s.name.includes('Headquarters'));assert(hq);assert.equal(hq.townName,'Aeriehold');assert(hq.design.size[0]>sites.find(r=>r!==hq).design.size[0]*2);
const f=new FactionEngine([AETHER_FACTION]);assert(f.join('aethercorp',{Science:30,Repair:8},1));assert(f.member('aethercorp'));f.adjust('aethercorp',10,2,'test');assert(f.promote('aethercorp',{Science:30,Repair:8},1442));
const giver={id:'iw:aether.dealer',name:'Dealer',kind:'person',position:[0,1,0]},site={id:'test.ruin',name:'Ruins',kind:'place',position:[2,1,2]},effects=[];
const m=new QuestMachine(AETHER_CONTRACTS,createState('test.aether'),{bind:(k,d)=>k==='giver'?giver:k==='site'?site:d.id?{kind:d.kind,id:d.id,name:d.name}:null,effect:a=>{effects.push(a.op);return true}});
for(const t of AETHER_CONTRACTS){validateTemplate(t);const q=m.accept(t.id,{giver});if(t.delivery){m.emit('deliver',{id:giver.id,template:t.resources.stock.id,quantity:t.delivery.quantity})}else{m.emit('visit',{id:site.id});m.emit('talk',{id:giver.id})}assert.equal(q.status,'success',t.id)}
validateState(m.state,m.templates);
console.log(JSON.stringify({commissions:Object.values(m.state.instances).map(q=>q.template),effects,seed,settlements:expected.length,showrooms:sites.length,headquarters:hq.name,hqSize:hq.design.size,staff:census.factions['Aether Corporation'].length,totalNPCs:Object.keys(census.people).length,totalPOIs:graph.pois.sites.length,valid:true},null,2));
