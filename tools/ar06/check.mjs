// Native code unit/integration harness: exact legacy source functions evaluated
// with external world, DOM, audio and unrelated service doubles. No browser.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import * as K from '../../src/engine/arcade-arsenal.mjs';
import {rigidMesh,looseMesh} from '../../src/actors/equipment-mesh.mjs';
import {ancestry} from '../../src/engine/ancestry.mjs';
import {anatomyMesh} from '../../src/actors/ancestry-mesh.mjs';
import {gripProfile,handLayout,supportLayout} from '../../src/actors/hand-pose.mjs';
const file=p=>fs.readFileSync(p,'utf8'),data=JSON.parse(file('data/MI01CatalogueInput.json'));
const noop=()=>{},yes=()=>true,no=()=>false,valid=()=>true;
const env={console,MaxxiaArcadeArsenal:K,MaxxiaData:{MI01CatalogueInput:data,AL01:{ingredients:[]}},ArsenalDefs:JSON.parse(file('data/ArsenalDefs.json')),performance:{now:()=>env.time},time:10000,document:{hidden:false},$:k=>({hidden:true,open:false}),keys:new Set(),page:'play',s:null,grip:null,pitch:0,hitUntil:0,settings:{reducedFX:true},wandFlashUntil:0,
 NexusMarket:{valid},AL06:{valid},AL03:{isBatch:no},AL05:{spend:noop,impact:()=>''},Borough:{shops:new Set()},mi22IsShop:no,mi18IsChild:no,
 mi14ValidState:valid,mi15ValidState:valid,mi17ValidateState:valid,mi18StateValid:valid,mi19StateValid:valid,mi20StateValid:valid,mi21StateValid:valid,mi22StateValid:valid,mi15ValidItem:valid,mi17ValidateItem:valid,mi19ItemValid:valid,mi20ItemValid:valid,mi18Init:noop,
 mi15Cleanup:noop,mi17Cleanup:noop,mi18Cleanup:noop,mi18Locate:(st,k)=>Object.values(st.inventories).find(v=>v.instanceIds.includes(k))?.inventoryId,
 UT04:{valid},UT:{projectileImpact:noop},Legacies:{guard:noop},LVPerks:{wear:(_,x,n)=>n,ranged:(_s,_k,_h,n)=>n},LV:{},Field:{clear:noop,strike:{kind:'chop',variant:0}},MC07:{release:noop,edge:noop,reset:noop},MC10:{debris:noop},MC03:{projectile:()=>null},MaxxiaEngine:{isVeyr:no},Soul:{strike:noop,observe:noop},EN:{hit:noop},
 Traits:{damage:n=>n,hit:yes},Capsule:{profile:no},MB04Player:{modifiers:()=>({})},MB03:{isNew:no},Wilds:{actors:new Map()},MI11BySource:{},Implements:{nock:()=>null,impact:noop},mi17Arrow:()=>0,mi20ActiveKind:no,mi19Stand:noop,mi12BreakVeil:noop,shieldRaised:no,mi06Wand:no,mi13PlayerAttack:n=>n,hpDisplay:n=>n,mi15Skill:()=>40,cameraY:()=>1.6,mark:noop,cue:noop,checkpoint:noop,updateHUD:noop,note:t=>{env.notice=t}};
env.window=env;const c=vm.createContext(env),run=s=>vm.runInContext(s,c);
const u=file('src/game/ui-art-and-item-core.js'),i=file('src/game/inventory.js'),w=file('src/game/weapons-armor.js');
run(file('src/combat/combat-resolution.js'));
const p=u.indexOf('/* MI01 pure foundation.');run(u.slice(p,u.indexOf('})(globalThis);',p)+15));run(u.slice(u.indexOf('function mi05DefaultMaterial'),u.indexOf('function mi05Wear'))+'\n'+u.match(/function mi05Wear[^\n]+/)[0]);
env.mi18Weight=(cat,st,id)=>st.inventories[id].instanceIds.reduce((n,k)=>n+env.mi05Stats(cat,st.instances[k]).weightGrams*st.instances[k].quantity,0);
const r=i.indexOf('/* MI02 authoritative inventory kernel');run(i.slice(r,i.indexOf('})(globalThis);',r)+15));
const a=i.indexOf('const ArsenalRules=');run(i.slice(a,i.indexOf('})();',a)+5)+';globalThis.ArsenalRules=ArsenalRules;');
run('const MI=MaxxiaInventory;const CAT=MaxxiaItemCore.createCatalogue(MaxxiaData.MI01CatalogueInput);globalThis.CAT=CAT;');
run(file('src/combat/combat-director.js'));run(file('src/combat/archery.js'));run(file('src/combat/modern-arsenal.js'));run(file('src/combat/combat-input.js'));
const start=w.indexOf('let arsenalPending='),end=w.indexOf('for(const w of ArsenalDefs)',start);run(w.slice(start,end));
run(`function slotUID(k){return s?.inventoryState.equipment[k]??null}
function materialItem(k){return s?.inventoryState.instances[slotUID(k)]}
function materialStats(x){return mi05Stats(CAT,x)}
function materialWeapon(){const x=materialItem('weapon');if(!x)return null;const w=CAT.templates[x.templateId].weapon;return Kstats(w,AR06.focused())}
function Kstats(w,focus){return MaxxiaArcadeArsenal.gameStats(MC04.technique(w,40),40,focus)}
function commitItem(cmd){const r=MI.transact(CAT,s.inventoryState,{...cmd,expectedRevision:s.inventoryState.revision});if(!r.ok)throw Error(r.error);cancelArsenal(false);s.inventoryState=r.state;return r}
globalThis.resetGame=function(id){const st=MaxxiaItemCore.newState(824719);delete st.legacyPayload;for(const [k,cap] of [['bag',105000],['cart',750000],['chest',100000],['shop',null]])MaxxiaItemCore.addInventory(st,k,k,cap,k==='shop'?'merchant':'player');Object.assign(st,{piles:[],nextPile:1,stockReady:false,chestReady:false});const uid=MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player'}),ammo=MaxxiaItemCore.issue(CAT,st,'bag',CAT.templates[id].weapon.ammoId,{owner:'player',quantity:50});st.equipment.weapon=uid;const x={inventoryState:st,ready:true,flags:{},loc:'island',x:0,y:0,a:0,fatigue:8,hp:40,maxHP:40,sp:20,progress:{}};Object.defineProperty(x,'equipped',{get:()=>MI.alias(CAT,materialItem('weapon'))});s=x;cancelArsenal(true);return {uid,ammo}}
globalThis.readiness=()=>{const q=AR06.status();return {ready:q.ready,total:q.total,capacity:q.p.capacity,modern:q.p.effect,uid:q.item.uid,condition:q.item.currentCondition,fatigue:s.fatigue}};`);
let meshes=0,shots=0,reloads=0,saves=0,poses=0;const unique=new Set(),effects=new Set(),problems=[];
for(const row of K.roster){
 const p=K.profile(row.id),item={templateId:row.id,metadata:{}},verts=rigidMesh(item);assert(verts.length&&verts.every(Number.isFinite),row.id);assert(looseMesh(item).length);unique.add(crypto.createHash('sha256').update(Buffer.from(verts.buffer)).digest('hex'));meshes++;effects.add(p.effect);
 const grip=gripProfile(item);for(const front of [true,false])for(const recoil of [0,.5,1])for(const reload of [null,0,.5,1]){const layout=handLayout({front,second:false,side:1,wide:1,walk:0,profile:grip,cast:false,stance:true,guard:false,phase:'idle',progress:0,prepared:1,contact:.43,kind:'chop',recoil,arsenalReload:reload,arsenalFocus:true});assert([...layout.hand,...layout.basis.flat()].every(Number.isFinite));if(grip.two)assert(supportLayout(layout,{front,second:false}).hand.every(Number.isFinite));poses++}
 const {uid,ammo}=env.resetGame(row.id);let q=env.readiness();assert.equal(q.ready,p.capacity);env.time+=5000;
 for(let j=0;j<p.capacity;j++){run('performAttack(false)');const n=env.readiness();assert.equal(n.total,q.total-1,row.id+' '+env.notice);assert.equal(n.ready,q.ready-1,row.id);assert.equal(n.fatigue,q.fatigue);q=n;env.time+=2000;run('tickArsenal(.25,time)');shots++}
 assert.equal(q.ready,0);
 run('performAttack(false)');assert(run('!!AR06.status().reload'));assert.equal(env.readiness().total,q.total);env.time+=3000;run('AR06.tick()');assert.equal(env.readiness().ready,p.capacity);assert.equal(env.readiness().total,q.total);reloads++;
 // Persist exact metadata by serialization and native validator. Old-save items with no field start at capacity.
 run('performAttack(false)');const ready=env.readiness().ready,total=env.readiness().total;run('s.inventoryState=JSON.parse(JSON.stringify(s.inventoryState));MI.validate(CAT,s.inventoryState)');assert.equal(env.readiness().ready,ready);assert.equal(env.readiness().total,total);saves++;
 // Invalid tampered readiness and an unconstitutional firing while empty cannot advance inventory.
 const x=run('MI.clone(s.inventoryState)');x.instances[uid].metadata.arReady=-1;assert.throws(()=>env.MaxxiaItemCore.validateState(env.CAT,x));
}
assert.equal(unique.size,83);
env.resetGame('MX-IT12-automatic-pistol');let n=env.readiness().total;run("MC02.press(false,'keyboard')");env.time+=2000;run('MC02.tick()');assert.equal(env.readiness().total,n-2);run("MC02.release('keyboard')");env.time+=2000;run('MC02.tick()');assert.equal(env.readiness().total,n-2);
// Existing bow remains a hold/release weapon and has original curved projectile path.
const bow=env.CAT.templates['MX-I129'].weapon;assert.equal(K.profile(bow),null);
const q=run(`(()=>{const p={x:0,y:0,z:0,dx:1,dy:0,dz:0,speed:20,remaining:10,damage:4};const r=MC12.advance(p,.1,()=>null);return {r,y:p.y}})()`);assert(q.y<0);
const q2=run(`(()=>{const p={x:0,y:1,z:0,dx:1,dy:0,dz:0,speed:20,remaining:10,damage:4,modernShot:true,modernProfile:MaxxiaArcadeArsenal.profile('MX-IT12-service-pistol')};const r=MC12.advance(p,.1,()=>({kind:'wall',distance:4}));return {r,x:p.x}})()`);assert(q2.r.wall&&q2.x===4);
let actorMeshes=0;
for(const r of ancestry)for(const row of K.roster.filter((_,i)=>i%9===0)){const item={templateId:row.id,metadata:{}};for(const first of [false,true]){const v=anatomyMesh(r,[{slot:'weapon',item}],{first,arsenalFlash:.7,arsenalReload:.5,arsenalFocus:true,recoil:.6,active:[0],time:0},rigidMesh);assert(v?.length&&v.every(Number.isFinite));actorMeshes++}}
// Empty and wrong-ammo transactions must not mutate a save.
const {uid,ammo}=env.resetGame('MX-IT12-service-pistol');
const empty=run('MI.clone(s.inventoryState)');empty.instances[uid].metadata.arReady=0;
const hashBefore=JSON.stringify(empty),blocked=env.MaxxiaInventory.transact(env.CAT,empty,{type:'weaponAttack',uid,ammoUid:ammo,nextSeed:431,expectedRevision:empty.revision});
assert(!blocked.ok);assert.equal(JSON.stringify(empty),hashBefore);
const wrong=env.MaxxiaInventory.transact(env.CAT,empty,{type:'weaponAttack',uid,ammoUid:uid,nextSeed:431,expectedRevision:empty.revision});assert(!wrong.ok);
empty.inventories.bag.instanceIds=empty.inventories.bag.instanceIds.filter(k=>k!==ammo);delete empty.instances[ammo];
const noAmmo=env.MaxxiaInventory.transact(env.CAT,empty,{type:'arReload',uid,expectedRevision:empty.revision});assert(!noAmmo.ok);
// NPC arsenal stock function uses actual game source and checks finite inventory.
const cb=file('src/game/living-bestiary.js'),npcBlock=cb.slice(cb.indexOf('function arcadeStock('),cb.indexOf('function brain('));run(npcBlock);
const npcRows={stock:[['MX-IT12-plasma-rifle',1],[env.CAT.templates['MX-IT12-plasma-rifle'].weapon.ammoId,1]],arrows:0};env.npcRows=npcRows;
assert(run('arcadeStock({},npcRows).ready'));npcRows.stock[1][1]--;assert(!run('hasRanged({},npcRows)'));
const result={actorMeshes,negativeTransactions:3,npcInventoryCheck:true,meshes,uniqueMeshes:unique.size,shots,reloads,saves,poses,effects:[...effects],repeatInput:true,bowArcPreserved:true,gameCoverContact:true,scope:'Exact runtime with DOM/world/service doubles; not a native browser run.'};console.log(result);fs.writeFileSync('AR06_VERIFICATION.json',JSON.stringify(result,null,2)+'\n');
