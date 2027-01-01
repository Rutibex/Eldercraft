import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import * as A from '../src/engine/ancestry.mjs';import * as F from '../src/actors/field-carry.mjs?v=RL08A';import * as Eq from '../src/actors/equipment-runtime.mjs?v=RL08A';import {definitions} from '../src/actors/equipment-index.mjs?v=IT17';import {anatomyMesh} from '../src/actors/ancestry-mesh.mjs?v=RL08A';import {gripProfile,heldGeometry,handLayout,supportLayout,motion,frame} from '../src/actors/hand-pose.mjs?v=RL08A';
import * as AE from '../src/engine/aetherstone.mjs';import * as Mining from '../src/engine/mining.mjs';import * as Depth from '../src/engine/living-depths.mjs';import * as Craft from '../src/engine/crafting.mjs';import * as Ag from '../src/engine/agriculture.mjs';
globalThis.MaxxiaAetherstone=AE;globalThis.MaxxiaDepths=Depth;globalThis.MaxxiaEngine={mnBlock:()=>({material:'granite',color:'#999999'}),mnShape:()=>null};
const cat={templates:Object.fromEntries(Object.entries(definitions).map(([id,d])=>[id,{id,displayName:d.name,slots:d.slots,hands:d.hands,provenance:{legacyAlias:d.name.toLowerCase()}}])),aliases:{}};cat.templates['MX-UT04-parcel']={id:'MX-UT04-parcel',slots:[],tags:[]};
const item=(id,uid=id)=>({uid,templateId:id,quantity:1,metadata:{},currentCondition:100,maxCondition:100,owner:'player'});
const st={equipment:{weapon:'sword',offhand:null,weapon2:null,offhand2:null},instances:{sword:item('MX-D-sword','sword'),staff:item('MX-D-staff','staff'),bow:item('MX-I129','bow'),lantern:item('MX-I248','lantern'),torch:item('MX-I247','torch'),shield:item('MX-I109','shield')},revision:0,inventories:{bag:{instanceIds:['sword','staff','bow','lantern','torch','shield']}}};
const torch=String(AE.markerId('walltorch')),lamp=String(AE.markerId('lantern'));
const s={ancestry:{race:A.defaultRace.id,heritage:null,used:{}},inventoryState:st,ready:true,flags:{magicReady:false},spell:'Spark',loc:'island',hp:50,x:0,y:0,bodyRig:'neutral',en01:{buckets:[{kind:'bucket'}]},mx:{stock:{...Object.fromEntries(Object.keys(Mining.TOOLS).map(k=>[k,120])),bucket:1,water:1,lava:1,[torch]:32,[lamp]:5},slots:['i:sword','pickaxe','axe','shovel','hammer','bucket','water','lava',torch,'s:Spark'],index:0,manual:false}};
let now=1000,visibleNote='';
const noop=()=>{},events={addEventListener:noop};
const cx=vm.createContext({s,console,performance:{now:()=>now},MaxxiaAncestry:A,MaxxiaAnatomyMesh:anatomyMesh,MaxxiaEquipment:Eq.api,MaxxiaPhysicalActors:Eq,MaxxiaAetherstone:AE,MaxxiaDepths:Depth,MaxxiaMiningKernel:Mining,MaxxiaCrafting:Craft,MaxxiaAgriculture:Ag,MaxxiaFieldCarryModels:F,MaxxiaMaterials:{resolve:()=>({id:'iron'})},MaxxiaEngine:globalThis.MaxxiaEngine,MaxxiaItemCore:{},CAT:cat,items:{},MN:{rawMass:()=>1000},MS:{stop:noop},EN:{get:()=>null,lookup:()=>null,current:()=>null},MC02:{interrupt:noop},hotkeys:{},view:events,window:events,document:{...events,body:{}},page:'play',grip:false,mi20ActiveKind:()=>false,shieldRaised:()=>false,slotUID:k=>s.inventoryState.equipment[k],twoHandTemplate:t=>t?.hands===2,offhandReserved:()=>s.ready&&cat.templates[st.instances[st.equipment.weapon]?.templateId]?.hands===2,invIds:k=>st.inventories[k]?.instanceIds??[],materialName:x=>cat.templates[x.templateId].displayName,updateHUD:noop,note:x=>visibleNote=x,cancelArsenal:()=>{cx.arsenalAnimation=null;cx.arsenalDraw=null},arsenalAnimation:null,arsenalDraw:null,arsenalPending:null,hitUntil:0,arsenalReadyAt:0,exertionState:{moving:false},MeleeRules:{kinds:['chop','slash','thrust'],choose:()=>0,chargeMs:()=>400},keys:new Set(),autorun:false,MC07:{},Traits:{},localStorage:{getItem:()=>null}});
const evalf=src=>vm.runInContext(src,cx);
const read=p=>fs.readFileSync(p,'utf8');
evalf(read('src/game/field.js').split('// QA01:')[0]);
evalf(read('src/game/mx.js'));evalf(read('src/game/field-carry.js'));evalf('FieldCarry.install()');evalf(read('src/game/spell-stage.js'));evalf(read('src/game/ancestry.js'));
function present(){const p=evalf('RH.presentation(performance.now(),true)');return {...p,v:anatomyMesh(A.defaultRace,p.rows,p.pose,Eq.itemMesh)}}
function select(i){evalf('MX.select('+i+')');return present();}
let count=0,fieldTriangles={};const before=present();assert(before.rows.some(q=>q.item.templateId==='MX-D-sword'));
for(let index=1;index<=8;index++){
 const k=s.mx.slots[index],p=select(index),row=p.rows.find(q=>q.slot==='weapon');assert.equal(row.item.templateId,'MX-PH-stock-'+k);
 assert(Eq.hasModel(row.item.templateId),'single-registry hasModel '+k);assert(Eq.itemMesh(row.item)?.length>0);const mesh=heldGeometry(row.item,Eq.itemMesh);assert(mesh.length>0);fieldTriangles[k]=mesh.length/24;assert(p.v.length>mesh.length);count++;
}
for(const key of [...Object.keys(Mining.TOOLS),'bucket','water','lava','slime','oil','acid']){s.mx.stock[key]??=1;s.mx.slots[8]=key;const q=select(8),row=q.rows.find(x=>x.slot==='weapon');assert.equal(row.item.templateId,'MX-PH-stock-'+key);assert(Eq.hasModel(row.item.templateId)&&heldGeometry(row.item,Eq.itemMesh)?.length>0);fieldTriangles[key]=heldGeometry(row.item,Eq.itemMesh).length/24;}
s.mx.slots[8]=lamp;let p=select(8);assert.equal(p.rows.find(q=>q.slot==='weapon').item.templateId,'MX-PH-stock-'+lamp);fieldTriangles.lantern=heldGeometry(p.rows.find(q=>q.slot==='weapon').item,Eq.itemMesh).length/24;assert(fieldTriangles.lantern>0);
evalf('Field.ready(false)');assert.equal(s.ready,false);assert.equal(present().v.length,0,'tools sheathed should vanish');
select(0);evalf('Field.ready(false)');assert.equal(present().v.length,0,'weapon sheathed should vanish');evalf('Field.ready(true)');assert(present().pose.cast[0]);assert(present().v.length>0);evalf('Field.ready(true)');assert.equal(present().v.length,0,'spell sheathed should vanish');
s.mx.slots[9]=torch;s.mx.slots[1]='pickaxe';p=select(1);assert.equal(p.rows.find(q=>q.slot==='offhand').item.templateId,'MX-PH-stock-'+torch);
st.equipment.weapon='staff';s.mx.slots[0]='i:staff';p=select(0);assert(!p.rows.find(q=>q.slot==='offhand'));assert.equal(gripProfile(p.rows.find(q=>q.slot==='weapon').item).two,true);
st.equipment.weapon='bow';s.mx.slots[0]='i:bow';p=select(0);assert(!p.pose.cast[1]);cx.arsenalDraw={started:now-200,drawMs:400};assert.equal(present().pose.draw,.5);
cx.arsenalDraw=null;st.equipment.weapon='sword';s.mx.slots[0]='i:sword';select(0);cx.arsenalAnimation={started:now,impact:now+210,duration:500,prepared:1,variant:2};assert.equal(present().pose.kind,'thrust');now+=510;assert.equal(present().pose.active.length,0);
let meshes=0,grips=0,maxJump=0;const output=[];
for(const [id,d] of Object.entries(definitions).filter(([id,d])=>d.slots.some(k=>['weapon','offhand'].includes(k)))){
 const x=item(id),profile=gripProfile(x),v=heldGeometry(x,Eq.itemMesh);assert(v?.length,id+' missing held model');grips++;
 const slot=d.slots.includes('weapon')?'weapon':'offhand';for(const front of [true,false])for(const kind of ['chop','slash','thrust']){
  let previous=null;for(let n=0;n<=10;n++){
   const layout=handLayout({front,second:false,side:1,wide:1,walk:0,profile,stance:true,kind,phase:'strike',progress:n/10,prepared:1,contact:.43});
   if(previous){const dot=previous.basis[1].reduce((s,x,i)=>s+x*layout.basis[1][i],0);maxJump=Math.max(maxJump,Math.acos(Math.max(-1,Math.min(1,dot))));assert(dot>.35,id+' abrupt flip')}
   previous=layout;
   for(const a of layout.basis)assert(Math.abs(Math.hypot(...a)-1)<1e-7);
   const r=anatomyMesh(A.defaultRace,[{slot,item:x}],{first:front,cast:[],active:[slot==='weapon'?0:1],kind,swing:n/10,phase:'strike'},Eq.itemMesh);assert(r.length>v.length&&r.every(Number.isFinite),id);meshes++;
  }
 }
}
// First-person render geometry in exact perspective, into a small CPU rasterizer.
const examples=[['Sword idle','MX-D-sword'],['Sword chop contact','MX-D-sword','chop',.43],['Sword slash contact','MX-D-sword','slash',.43],['Sword thrust contact','MX-D-sword','thrust',.43],['Pickaxe','MX-PH-stock-pickaxe'],['Axe','MX-PH-stock-axe'],['Shovel','MX-PH-stock-shovel'],['Hammer','MX-PH-stock-hammer'],['Torch','MX-PH-stock-'+torch],['Lantern','MX-PH-stock-'+lamp],['Water bucket','MX-PH-stock-water'],['Bow','MX-I129'],['Staff','MX-D-staff'],['Shield','MX-I109'],['Unarmed ready',null],['Hands lowered',null]];
for(const [label,id,kind=null,swing=0] of examples){const row=id?[{slot:id==='MX-I109'?'offhand':'weapon',item:item(id)}]:[],pose={first:true,cast:[],active:kind?[0]:[],phase:'strike',kind:kind??'chop',swing,unarmed:label==='Unarmed ready'?[0]:[],guard:id==='MX-I109'},v=anatomyMesh(A.defaultRace,row,pose,Eq.itemMesh);output.push({label,v:Array.from(v),eye:A.body(A.defaultRace).height*.91})}
fs.writeFileSync('../rl08a-hand-render.json',JSON.stringify(output));const result={fieldModels:fieldTriangles,selectedFieldTests:count+1+Object.keys(Mining.TOOLS).length+6,catalogueGrips:grips,animatedMeshes:meshes,maxIncrementalAxisRadians:maxJump,sheathedVertexCount:0,actualHotbarAndReadyHandlers:true};console.log(JSON.stringify(result,null,2));fs.writeFileSync('../rl08a-hands-results.json',JSON.stringify(result,null,2))
