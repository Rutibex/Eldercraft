import assert from 'node:assert/strict';import fs from 'node:fs';import zlib from 'node:zlib';
import * as LO from '../src/engine/living-orders.mjs';import * as RA from '../src/engine/radiant.mjs';import {FactionEngine} from '../src/engine/faction-engine.mjs';import {QuestMachine,validateTemplate,validateState} from '../src/engine/quest-machine.mjs';import {assignArchitecture,compileArchitecture,baType} from '../src/engine/architect.mjs';
import {FACTIONS as GA,CONTRACTS as GAQ} from '../src/engine/amusements.mjs';import {MINERAL_FACTION as MF} from '../src/engine/mining-guild.mjs';import {AETHER_FACTION as AF,AETHER_CONTRACTS as AQ} from '../src/engine/aether-corporation.mjs';import {SEA_FACTIONS as SEA} from '../src/engine/maritime.mjs';
const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync('data/world-records.bin')));
LO.augmentOrders(raw);const defs=JSON.parse(fs.readFileSync('data/GFFactions.json'));for(const f of [MF,AF,...GA,...SEA])if(!defs.some(x=>x.id===f.id))defs.push(f);LO.augmentFactions(defs);const f=new FactionEngine(defs),skills=Object.fromEntries(defs.flatMap(d=>d.skills).map(k=>[k,100]));
assert.equal(LO.FAITHS.length,47);for(const d of LO.FAITHS)assert(f.join(d.id,skills,0),d.id);assert.equal(Object.keys(f.state.members).length,47);
assert.equal(LO.EMPERORS.length,19);assert(new Set(LO.EMPERORS.map(q=>q.name)).size===19);
const faiths=LO.FAITHS.map(q=>raw['lo.temple.'+q.id]);let layouts=0;for(const d of faiths)for(let turn=0;turn<4;turn++){
 const n={x:0,z:0,y:10,kind:'town',name:'Test',province:d.provinces[0]},l={x:50,z:50,turn,type:d.id,number:1};assignArchitecture({seed:824719},n,l,d,{style:n.province,levels:2});
 // Guild offices intentionally retain their original simple structural layouts.
 if(l.ba){const bp=compileArchitecture(l,d,n),r=baType(l,d);assert(bp.fixtures.some(q=>q[3]==='storage'));assert(bp.fixtures.some(q=>q[3]==='table'));assert(r.stations.length);}
 else{assert(d.machines.some(q=>q[2]==='storage'));for(const [i,j] of d.display)assert.equal(d.plan[j][i],'t');}
 layouts++;
}
const qs=JSON.parse(fs.readFileSync('data/GQQuests.json'));for(const q of [...AQ,...GAQ])if(!qs.some(x=>x.id===q.id))qs.push(q);const original=qs.length;LO.augmentQuests(qs,defs);qs.forEach(validateTemplate);assert(new Set(qs.map(q=>q.id)).size===qs.length);
// Exercise actual GQ interpreter and the dynamic resource selector shape,
// including coordinate-qualified native citizens and mutually exclusive outcomes.
let treasury=100,pack=2,paid=0,stock=0;
const bind=(name,d,c)=>d.selector==='giver'?c.giver:d.selector==='loMaterial'?{kind:'item',id:'MX-I269',name:'Holy candle'}:d.selector==='loPilgrimage'?{kind:'place',id:'lo.site:4.5',name:'Shrine',position:[4,10,5]}:d.selector==='loCitizen'?{kind:'person',id:'iw:home.4,5.0',name:'Citizen',position:[4,10,5]}:d.selector==='loWarehouse'?{kind:'place',id:'warehouse:4.5',name:'Warehouse',position:[4,10,5]}:d.selector==='loWarehouseItem'?{kind:'item',id:'MX-I269',name:'Holy candle'}:d.selector==='loFreight'?{kind:'place',id:'lo.convoy.42',name:'Freight',position:[4,10,5]}:d.selector==='loFreightItem'?{kind:'item',id:'MX-I269',name:'Cargo'}:null;
const m=new QuestMachine(qs,undefined,{bind,effect(a,q){if(a.op==='worldUpdate'&&a.kind==='loReserve'){treasury-=28;q.flags.loEscrow=28;return true;}if(a.op==='worldUpdate'&&a.kind==='loSupply'){assert(pack>=a.quantity);pack-=a.quantity;stock+=a.quantity;paid+=q.flags.loEscrow;q.flags.loEscrow=0;return true;}if(a.op==='reward'){paid+=a.gold;return true;}if(a.op==='take'){return true;}return true;}});
const giver={kind:'person',id:'iw:post.1,2',name:'Priest',position:[1,10,2],faction:'Dawn Chapter'};
const s=m.accept('lo.supply.dawn',{giver});assert.equal(treasury,72);m.emit('deliver',{quest:s.id,id:giver.id,template:'MX-I269',quantity:2});assert.equal(s.status,'success');assert.equal(stock,2);assert.equal(paid,28);
const p=m.accept('lo.pilgrimage.dawn',{giver});m.emit('interact',{id:p.bindings.site.id,kind:'loPrayer'});assert.equal(p.tasks.pray.count,0);m.emit('visit',{id:p.bindings.site.id});m.emit('interact',{id:p.bindings.site.id,kind:'loPrayer'});m.emit('talk',{id:giver.id});assert.equal(p.status,'success');
const assassin=m.accept('lo.assassin.veiled',{giver});m.emit('talk',{id:assassin.bindings.target.id});assert(assassin.choice);m.choose(assassin.id,'mercy');m.emit('talk',{id:giver.id});assert.equal(assassin.status,'success');
const warehouse=m.accept('lo.warehouse.unseen',{giver});m.emit('interact',{id:warehouse.bindings.warehouse.id,kind:'loWarehouseTake',template:warehouse.bindings.loot.id,uid:'uid:actual'});m.emit('deliver',{id:giver.id,uid:'uid:wrong'});assert.equal(warehouse.status,'active');m.emit('deliver',{id:giver.id,uid:'uid:actual'});assert.equal(warehouse.status,'success');
const escort=m.accept('lo.escort-freight.merchants',{giver}),raid=m.accept('lo.raid-freight.unseen',{giver});m.emit('interact',{id:'lo.convoy.42',kind:'loFreightSeized'});assert.equal(escort.status,'failed');m.emit('deliver',{id:giver.id,template:'MX-I269',quantity:6});assert.equal(raid.status,'success');
validateState(structuredClone(m.state),m.templates);
// RA hourly worship and actual reagent-consuming production.
const sites=[{id:'home',x:0,z:0,activity:'home',goods:[]},{id:'dawn',x:4,z:0,activity:'worship',faith:'dawn',goods:['MX-I269']},{id:'academy',x:5,z:0,activity:'study',goods:['MX-I030','MX-I063','MX-I042','MX-P02']}];
const prof={faiths:['dawn'],emperor:9,devotion:100,guild:"Witches' Academy",rank:0};
const people={mage:{home:'home',work:'academy',role:'Academy field apprentice',faction:"Witches' Academy",loProfile:prof},priest:{home:'home',work:'dawn',role:'Dawn officiant',faction:'Dawn Chapter',loProfile:prof}};
const t=RA.emptyTown(0);for(const q of sites)RA.siteStock(t,q.id,q.activity,q.goods);
for(const [id,p] of Object.entries(people)){const a=RA.actor(t,id,p);a.hunger=0;a.energy=100;}RA.advance(t,people,sites,14,{maxHours:14});assert(t.events.some(x=>x.kind==='worship'||x.kind==='festival'));assert(t.events.some(x=>x.kind==='brew'));assert(t.sites.academy.stock['MX-P02']>=1);
RA.validate({version:1,towns:{fixture:t}});LO.validate(LO.newState());
const result={faiths:47,emperorDevotions:19,enabled:defs.filter(x=>x.enabled).length,questTemplates:qs.length,added:qs.length-original,layouts,contracts:['shortage','pilgrimage','citizen mercy','exact warehouse item','opposed freight'],worshipEvents:t.events.filter(x=>x.kind==='worship'||x.kind==='festival').length,brews:t.events.filter(x=>x.kind==='brew').length,finalTempleGold:t.sites.dawn.gold};
console.log(JSON.stringify(result,null,2));fs.writeFileSync('../lo-kernel-results.json',JSON.stringify(result,null,2));
