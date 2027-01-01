// UT01 RPG integration. Native block markers and sparse network are one transaction.
const UT=(()=>{
 const A=globalThis.MaxxiaAetherstone,{Network,DEVICES,KINDS,DIRS,DIR_NAMES,markerId,markerInfo,cellKey,add,opposite}=A;
 let net=new Network(),geometryEpoch=0,lab=false,utilityLab=false,machineLab=false,itemLab=false,productionLab=false,motionRevision=0,motionCursor=0,movingPlatforms=new Set(),buildTravel=4,buildSpeed=2,buildHeading=0,orphanCleanup=new Map(),writing=false,elapsed=0,buildDir=null,buildChannel=0,previousFeet=null,priorSensors=new Set(),solarKey=-1,tipTime=-Infinity,tip=null,supportDirty=new Set(),markerRetry=new Map(),daylightCache=new Map(),daylightColumns=new Map(),daylightDirty=new Set();
 const phys=globalThis.MaxxiaPhysicalMaterials,loose=globalThis.MaxxiaLooseCharge,H=globalThis.MaxxiaHearthHome;
 let homeLab=false,lightingLab=false,dynamicLab=false,homeBinding=null;const cropStates=new Map();let cropPrevious=new Set();const dynamicOrigin=Object.freeze([1736,10,1536]);const lightingOrigin=Object.freeze([1736,10,1504]);const homeModelBounds=new WeakMap(),homeOrigin=Object.freeze([1736,10,1472]);
 let physicalLab=false,fuses=new Map(),flights=new Map(),flightSerial=0,flightRevision=0,spikeNext=0,physicalBursts=[],hazardTick=0,physicalCursor=0,physicalStats={blasts:0,absorbed:0,falls:0};
 const physicalOrigin=Object.freeze([1736,10,1440]);
 const labOrigin=[1736,10,1376],labs=[
  ['Wire ladder',0,3,'Toggle lever; orange conduits carry power, one strength lost per wire hop.'],
  ['Inverter',0,7,'Turn lever on/off; torch inverts input.'],
  ['Delay and lock',0,11,'Repeater restores to 15 after selected delay. Side repeater locks.'],
  ['Comparator',0,15,'Rear source 12; side source 5. Compare or subtract in F2.'],
  ['Two-input logic',0,19,'Two levers feed AND; cycle gate mode in F2.'],
  ['Pressure plates',18,3,'Step on contact plate; carry/drop objects on weighing plate.'],
  ['Observer',18,7,'Place/remove block behind cyan observer; pulse travels to indicator.'],
  ['Daylight and pulse',18,11,'Daylight changes with solar clock; E button sends timed pulse.'],
  ['Tripwire hooks',18,15,'Walk between the opposed hooks. Crossing pulses both.'],
  ['Impact & vibration',18,19,'Shoot target with bow; walk past sensor. Test storm rod via F2.'],
  ['Oak doorway',45,4,'E to swing a real two-metre door.'],
  ['Iron doorway',51,4,'Toggle the floor lever to open the iron door.'],
  ['Raising portcullis',59,4,'Switch the lever to lift the iron grille into its shaft.'],
  ['Trapdoor and pit',45,11,'Open the hatch; the shallow demonstration pit has an exit staircase.'],
  ['Iron hatch',51,11,'Powered hatch opens a second shallow pit.'],
  ['Fenced yard',60,10,'Walk through the open gate. Fences and iron railings join their neighbors.'],
  ['Lights and bells',48,20,'Switch the lantern or bell circuit. Try the lamps at night.'],
  ['Piston push',70,4,'Power the piston to push a row of masonry blocks.'],
  ['Sticky assembly',70,10,'Extend and retract a bonded slime assembly.'],
  ['Moving shuttle',70,16,'Board the deck and use E at its edge; ride across the gap.'],
  ['Sliding bridge',70,22,'Extend the three-metre bridge to span a gap.'],
  ['Lift shaft',85,8,'Use E on the lift deck or controller. Ride six metres up to the landing.'],
  ['Item automation',105,5,'Chest feeds hopper and automatic workbench. E to inspect storage; pulse the button to turn timber into planks.'],
  ['Dropper and dispenser',105,15,'Pulse each button to transfer items, eject stock packets, or place blocks.'],
  ['Furnace and kiln',130,5,'Smelt iron ore with charcoal. Toggle lever or E inspect and start.'],
  ['Smithing anvil',136,5,'Forge plates or assemble equipment. Toggle the lever.'],
  ['Weaving loom',142,5,'Spin fibre into thread; choose a different textile recipe in E.'],
  ['Grinding mill',148,5,'Grind Crown Wheat into flour.'],
  ['Compost bin',154,5,'Turn gathered organic matter into compost, then enrich dirt.']
 ];
 const mode=()=>MaxxiaEngine?.worldMode?.()??(iwActive()?'normal':'demo');
 const read=p=>MaxxiaEngine.mxRead(p);
 const hasEngine=()=>!!MaxxiaEngine?.utContains;
 const aim=(range=4.6)=>MaxxiaEngine.aimSurface('selectable',range);
 const aimed=()=>{const h=aim(3.2);return h?.kind==='voxel'&&markerInfo(h.id)?net.get(h.cell):null};
 const utilityMask=r=>A.fenceMask(r,net,read,p=>MaxxiaEngine.structureRead(p).solid);
 function utilityShape(r,p,value=r.value){if(A.RAILS.has(r.kind))return A.railGeometry(r,A.railLinks(net,r));const q={...r,value:A.STATIONS.has(r.kind)?UT04.visualValue(r):value};return A.MACHINES.has(r.kind)?A.machineGeometry(q,p,A.partOf(q,p)):A.utilityGeometry(q,A.partOf(q,p),utilityMask(r),net.now)}
 function machineryConfig(kind,dir,mount){return {dir,mount,travel:buildTravel,speed:buildSpeed,heading:buildHeading}}
 function pistonMove(r,desired){
  const readMovable=(p,id)=>{if(!id||MaxxiaAgriculture.FARM_IDS.has(id)||[21,23,6823,6822].includes(id)||!MaxxiaEngine.utContains(p))return false;
   const record=net.get(p);
   if(A.markerInfo(id)&&(!record||!['tnt','sponge','wetSponge','magma','soulSand','fallingRock'].includes(record.kind)||fuses.has(cellKey(p))||record.value))return false;
   const b=MaxxiaEngine.structureRead(p);if(!b.solid||b.plant&&b.shape!=='wild_crystal'||b.fluid||b.profile||b.corners)return false;
   for(let d=0;d<6;d++){const a=net.get(add(p,d));if(a&&a!==r&&cellKey(add(a.p,a.mount))===cellKey(p))return false;}return true;
  };
  const blocked=(p,id)=>{if(!MaxxiaEngine.utContains(p))return true;if(A.markerInfo(id)){const kind=A.markerInfo(id).kind,shape=A.PHYSICAL_KINDS.has(kind)?A.utilityGeometry({kind,p,dir:0,mount:5,value:0,text:''}):A.machineGeometry({...r,value:15},p,1);return !MaxxiaEngine.utMechanismClear([{p,shape}],extraActors(p))}return MaxxiaEngine.structureBlocked(p,id)};
  const plan=A.pistonPlan(r,desired,read,readMovable,blocked);
  if(!plan){r.blocked=true;return false}
  const moved=plan.moved.map(m=>({m,q:net.get(m.p)})).filter(x=>x.q&&A.PHYSICAL_KINDS.has(x.q.kind));
  if(!commit(plan.writes)){r.blocked=true;return false}
  for(const {q} of moved)net.remove(q.p);
  for(const {m,q} of moved)net.place(m.to,q.kind,{dir:q.dir,mount:q.mount,channel:q.channel},read);
  r.blocked=false;cue('confirm');return true;
 }
 function operateMechanism(r,value){return A.PISTONS.has(r.kind)?pistonMove(r,value):clearMechanism(r,value)}
 function refreshMoving(){movingPlatforms.clear();for(const kind of A.PLATFORMS)for(const r of net.recordsOf(kind))if(r.progress!==(r.value?r.travel*1000:0))movingPlatforms.add(cellKey(r.p));}
 function advancePlatforms(dt){
  if(!(dt>0)||!movingPlatforms.size||!MaxxiaEngine.utTransport)return;
  const budget=Math.min(.10,Math.max(0,dt)),list=[...movingPlatforms],start=motionCursor%list.length,count=Math.min(24,list.length);let changed=false,completed=false;motionCursor=(start+count)%list.length;
  for(let i=0;i<count;i++){const k=list[(start+i)%list.length];const r=net.get(k);if(!r||!A.PLATFORMS.has(r.kind)){movingPlatforms.delete(k);continue}
   const target=r.value?r.travel*1000:0,previous=r.progress,step=Math.max(1,Math.round(r.speed*budget*1000)),next=previous+Math.sign(target-previous)*Math.min(step,Math.abs(target-previous));if(next===previous){movingPlatforms.delete(k);continue}
   const old=A.deckBounds(r);r.progress=next;const bounds=A.deckBounds(r);
   let ok=false;try{ok=MaxxiaEngine.utTransport(old,bounds,extraActors(r.p))}catch(e){console.warn('Platform motion blocked',e.message)}
   if(!ok){r.progress=previous;r.blocked=true;continue}r.blocked=false;changed=true;
   if(next===target){movingPlatforms.delete(k);completed=true;}
  }
  if(changed){motionRevision++;syncVoxelPlayer();}if(completed)checkpoint();
 }
 function extraActors(p){if(!s||s.loc!=='island'||Math.hypot(p[0]-s.x,p[2]-s.y)>24)return [];const out=[];try{for(const b of MB03.bodies(s.loc,s.x,s.y,26).concat(Wilds.bodies(s.x,s.y,26),AH.bodies(s.x,s.y,26)))if(b.id!=='debug:player'&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&Number.isFinite(b.z))out.push({feet:[b.x,b.y,b.z],height:b.height??1.4});for(const a of Borough.all){const pos=Borough.pos(a);if(Math.hypot(pos[0]-s.x,pos[2]-s.y)<26)out.push({feet:pos,height:1.75})}if(iwActive())out.push(...NPCSocial.bodies(p,5))}catch{}return out;}
 function clearMechanism(r,value=r.value){if(!MaxxiaEngine.utMechanismClear)return true;return MaxxiaEngine.utMechanismClear(A.cellsOf(r).map(p=>({p,shape:utilityShape(r,p,value)})),extraActors(r.p))}
 const canPlace=(p,kind,mount,dir=0)=>{
  if(!A.isCell(p)||!hasEngine()||!MaxxiaEngine.utContains(p)||read(p)!==0&&!phys.waterId(read(p))||net.get(p))return false;
  if(kind==='dripstone'&&mount<4)return false;
  if(['bed','bedroll','campfire','cookingFire','flowerpot','planter','barrel','bookcase','lectern','armorStand','foodPlatter'].includes(kind)&&mount!==5)return false;
  if(kind==='walltorch'&&mount===4)return false;
  const immersed=phys.waterId(read(p)),freeMaterial=immersed&&A.PHYSICAL_KINDS.has(kind)&&kind!=='dripstone';
  const support=read(add(p,mount));
  // Mounted parts still need a real supporting block. Ordinary physical
  // blocks, including sponges, can displace water directly.
  if(!freeMaterial&&(!support||!MaxxiaEngine.structureRead(add(p,mount)).solid))return false;
  if(A.RAILS.has(kind)&&mount!==5)return false;
  if(kind==='scaffold'&&mount!==5&&(mount>=4||net.get(add(p,mount))?.kind!=='scaffold'))return false;
  if(A.UTILITY.has(kind)){
   if((['wooddoor','irondoor','portcullis','fence','ironfence','fencegate','workbench'].includes(kind)||A.PLATFORMS.has(kind))&&mount!==5)return false;
   if(['trapdoor','irontrap','sign'].includes(kind)&&mount===4)return false;
   const r={p,kind,...machineryConfig(kind,dir,mount),value:0,hinge:false,tint:0,text:'',progress:0};
   if(A.cellsOf(r).some(c=>!MaxxiaEngine.utContains(c)||read(c)!==0&&!phys.waterId(read(c))||net.get(c)))return false;
   if(A.HOME_BEDS.has(kind)&&A.cellsOf(r).some(c=>!MaxxiaEngine.structureRead(add(c,5)).solid))return false;
   if(DEVICES[kind].solid&&!clearMechanism(r))return false;
  }else if(DEVICES[kind].solid&&MaxxiaEngine.structureBlocked(p,markerId(kind)))return false;
  return true;
 };
 const commit=rows=>{
  if(!rows.length)return true;
  if(MaxxiaEngine.structureBusy?.())return false;
  try{writing=true;return MaxxiaEngine.mxWrite(rows)!==false}catch(e){note(e.message);return false}finally{writing=false}
 };
 function reset(){AG.reset();AH.reset();globalThis.MaxxiaRailways?.reset();if(typeof UT04!=='undefined')UT04.reset();net=new Network();geometryEpoch++;motionRevision++;motionCursor=0;utilityLab=false;machineLab=false;itemLab=false;productionLab=false;physicalLab=false;homeLab=false;lightingLab=false;dynamicLab=false;cropStates.clear();cropPrevious.clear();homeBinding=null;fuses.clear();flights.clear();flightSerial=0;flightRevision++;spikeNext=0;physicalBursts=[];physicalStats={blasts:0,absorbed:0,falls:0};hazardTick=0;physicalCursor=0;movingPlatforms.clear();buildTravel=4;buildSpeed=2;buildHeading=0;orphanCleanup.clear();daylightCache.clear();daylightColumns.clear();daylightDirty.clear();lab=false;elapsed=0;previousFeet=null;priorSensors=new Set();solarKey=-1;supportDirty.clear();markerRetry.clear();buildDir=null;buildChannel=0;hideTip()}
 function stage(data,w){
  if(data!=null&&(!data||data.version!==1||typeof data.lab!=='boolean'||data.utilityLab!==undefined&&typeof data.utilityLab!=='boolean'||data.machineLab!==undefined&&typeof data.machineLab!=='boolean'||data.itemLab!==undefined&&typeof data.itemLab!=='boolean'||data.productionLab!==undefined&&typeof data.productionLab!=='boolean'||data.buildDir!==null&&(!Number.isInteger(data.buildDir)||data.buildDir<0||data.buildDir>5)||!Number.isInteger(data.channel)||data.channel<0||data.channel>3||!data.network))throw Error('Invalid UT01 envelope');
  const n=new Network(data?.network??null),read=p=>w.getBlock(...p);
  n.validateWorld(read);
  // Marker IDs are only placed through edits. Reject orphan markers; all other
  // old blocks, saves and geometry are left untouched.
  for(const [k,cells] of w.exportDelta().chunks){const [cx,cy,cz]=k.split(',').map(Number);for(const [i,id] of cells)if(markerInfo(id)){const p=[cx*16+(i&15),cy*16+(i>>8),cz*16+((i>>4)&15)];const r=n.get(p);if(!r||id!==markerId(r.kind,r.value,A.partOf(r,p)))throw Error('Orphan utility marker at '+p)}}
  if((data?.lab||data?.utilityLab||data?.machineLab||data?.itemLab||data?.productionLab)&&w.generator!=='maxxia-veyr-voxel-1')throw Error('Demo lab belongs to Demo world');
  if([...n.rows.values()].some(r=>r.kind==='minecart'))throw Error('Minecart must be a moving entity');const rail=UT06.stage(data?.rail,n);if(rail.lab&&w.generator!=='maxxia-veyr-voxel-1')throw Error('Rail yard belongs to Demo world');const physical=data?.physical??{version:1,lab:false,fuses:[]};
  if(physical.version!==1||typeof physical.lab!=='boolean'||!Array.isArray(physical.fuses)||physical.fuses.length>4096||physical.lab&&w.generator!=='maxxia-veyr-voxel-1')throw Error('Invalid physical material state');
  const seen=new Set();for(const a of physical.fuses){if(!Array.isArray(a)||a.length!==2||typeof a[0]!=='string'||seen.has(a[0])||n.get(a[0])?.kind!=='tnt'||!Number.isSafeInteger(a[1])||a[1]<0||a[1]>n.now+40)throw Error('Invalid TNT fuse');seen.add(a[0]);}
  const airborne=physical.flights??[],serial=physical.flightSerial??0;
  if(!Number.isSafeInteger(serial)||serial<0||!Array.isArray(airborne)||airborne.length>256)throw Error('Invalid airborne TNT state');
  const flightIDs=new Set();for(const c of airborne){if(!c||!Number.isSafeInteger(c.id)||c.id<1||c.id>serial||flightIDs.has(c.id)||!Array.isArray(c.p)||c.p.length!==3||!c.p.every(Number.isFinite)||!w.contains(...c.p)||!Array.isArray(c.v)||c.v.length!==3||!c.v.every(v=>Number.isFinite(v)&&Math.abs(v)<=24)||!Number.isSafeInteger(c.end)||c.end<0||c.end>n.now+40)throw Error('Invalid airborne TNT body');flightIDs.add(c.id)}
  const home=data?.home??{version:1,lab:false,binding:null};
  if(home.version!==1||typeof home.lab!=='boolean'||home.lighting!==undefined&&typeof home.lighting!=='boolean'||home.dynamic!==undefined&&typeof home.dynamic!=='boolean'||home.dynamic&&!home.lighting||home.lighting&&!home.lab||home.lab&&w.generator!=='maxxia-veyr-voxel-1'||home.binding!==null&&(!A.isCell(home.binding)||!A.HOME_BEDS.has(n.get(home.binding)?.kind)||cellKey(n.get(home.binding).p)!==cellKey(home.binding)))throw Error('Invalid hearth save');
  const crops=home.crops??[];if(!Array.isArray(crops)||crops.length>4096)throw Error('Invalid crop state');
  const cropKeys=new Set();for(const c of crops){if(!c||typeof c.key!=='string'||cropKeys.has(c.key)||n.get(c.key)?.kind!=='cropBed'||typeof c.uid!=='string'||c.uid.length>160||!MaxxiaHearthHome.CROP_PROFILES[c.template]||!Number.isFinite(c.progress)||c.progress<0||c.progress>MaxxiaHearthHome.CROP_PROFILES[c.template].hours)throw Error('Invalid crop record');cropKeys.add(c.key)}
  return {farm:MaxxiaAgriculture.validateFarm(data?.farm,w),herd:MaxxiaHusbandry.validateHerd(data?.herd,w),home,physical,rail,network:n,lab:data?.lab??false,utilityLab:data?.utilityLab??false,machineLab:data?.machineLab??false,itemLab:data?.itemLab??false,productionLab:data?.productionLab??false,buildDir:data?.buildDir??null,channel:data?.channel??0};
 }
 function restore(v){reset();AG.restore(v.farm);AH.restore(v.herd);net=v.network;refreshDaylightIndex();lab=v.lab;utilityLab=v.utilityLab;machineLab=v.machineLab;itemLab=v.itemLab;productionLab=v.productionLab;physicalLab=v.physical?.lab??false;homeLab=v.home?.lab??false;lightingLab=v.home?.lighting??false;dynamicLab=v.home?.dynamic??false;for(const c of v.home?.crops??[])cropStates.set(c.key,{...c,last:null,level:null});homeBinding=v.home?.binding?.slice()??null;fuses=new Map(v.physical?.fuses??[]);flightSerial=v.physical?.flightSerial??0;flights=new Map((v.physical?.flights??[]).map(c=>[c.id,{id:c.id,p:c.p.slice(),v:c.v.slice(),end:c.end}]));flightRevision++;UT06.restore(v.rail??UT06.stage(null,net));refreshMoving();buildDir=v.buildDir;buildChannel=v.channel;for(const r of net.rows.values())if(['daylight','comparator'].includes(r.kind))net.touch(r.p);}
 function save(){if(orphanCleanup.size&&!flushOrphans())throw Error('Utility cleanup pending');if(markerRetry.size){if(!commit([...markerRetry.values()]))throw Error('Aetherstone signal write pending');markerRetry.clear()}return {version:1,farm:AG.save(),herd:AH.save(),lab,utilityLab,machineLab,itemLab,productionLab,home:{version:1,lab:homeLab,lighting:lightingLab,dynamic:dynamicLab,crops:[...cropStates].filter(([k,c])=>net.get(k)?.kind==='cropBed'&&s?.inventoryState?.inventories[UT04.id(net.get(k).p)]?.instanceIds.includes(c.uid)).map(([k,c])=>({key:k,uid:c.uid,template:c.template,progress:c.progress})),binding:homeBinding&&A.HOME_BEDS.has(net.get(homeBinding)?.kind)?homeBinding.slice():null},physical:{version:1,lab:physicalLab,fuses:[...fuses].filter(([k])=>net.get(k)?.kind==='tnt'),flightSerial,flights:[...flights.values()].map(c=>({id:c.id,p:c.p.slice(),v:c.v.slice(),end:c.end}))},rail:UT06.save(),buildDir,channel:buildChannel,network:saveNetwork()}}
 function refreshDaylightIndex(){daylightColumns.clear();daylightDirty.clear();for(const r of net.rows.values())if(r.kind==='daylight'){const k=r.p[0]+','+r.p[2];if(!daylightColumns.has(k))daylightColumns.set(k,new Set());daylightColumns.get(k).add(cellKey(r.p));daylightDirty.add(cellKey(r.p));}}
 function stock(kind){return MX.state().stock[String(markerId(kind))]??0}
 function kit(test=false){
  if(!s)return false;
  const a=MX.state(),kinds=KINDS.filter(k=>k!=='workbench');
  if(!test&&s.inventoryState.gold<20){note('A circuit starter kit costs 20 gold.');return false}
  if(!test){s.inventoryState.gold-=20;s.inventoryState.revision++}
  for(const kind of kinds){const key=String(markerId(kind)),n=test?(kind==='wire'||kind==='rail'?192:kind==='scaffold'||kind==='poweredRail'?64:24):(kind==='wire'?32:2);a.stock[key]=test?Math.max(a.stock[key]??0,n):Math.min(100000,(a.stock[key]??0)+n)}
  for(const id of Object.values(A.STICKY_IDS)){const k=String(id);a.stock[k]=test?Math.max(a.stock[k]??0,64):Math.min(100000,(a.stock[k]??0)+8)}
  if(test&&mode()==='flat')for(const id of [2,6,10,11,13,14,15,20,6820])a.stock[id]=Math.max(a.stock[id]??0,256);
  note(test?'Testing supplies stocked.':'Purchased aetherstone kit · 20 GP.');updateHUD();return true;
 }
 function aimPlacement(kind){
  const h=MaxxiaEngine.aimSurface('selectable',4.6);
  if(kind==='minecart')return h?.kind==='voxel'&&A.RAILS.has(net.get(h.cell)?.kind)?{h}:null;
  const cfg=mount=>{
   let dir=buildDir??[0,2,1,3][((Math.round(s.a/(Math.PI/2))%4)+4)%4];
   if(A.UTILITY.has(kind)){if(A.FARM_MACHINES.has(kind)){if(dir>=4)dir=buildHeading}else if(A.ITEM_MACHINES.has(kind)){}else if(kind==='elevator')dir=buildDir===5?5:4;else if(A.PLATFORMS.has(kind)&&dir>=4)dir=buildHeading;else if(!A.MACHINES.has(kind)&&dir>=4)dir=0;if(mount<4&&['trapdoor','irontrap','sign','bell','lantern','hangingSign','banner'].includes(kind))dir=opposite(mount)}
   return dir;
  };
  const candidate=(p,mount)=>{if(!p||mount<0||mount>5)return null;const dir=cfg(mount);return (kind!=='tripwire'||dir<4)&&canPlace(p,kind,mount,dir)?{p,mount,dir}:null};
  const face=h=>{if(h?.kind!=='voxel')return null;const p=MX.facing(h);if(!p)return null;const delta=p.map((x,i)=>x-h.cell[i]),side=DIRS.findIndex(a=>a.every((x,i)=>x===delta[i]));return side<0?null:candidate(p,opposite(side));};
  if(h?.kind==='voxel'&&phys.waterId(read(h.cell))){
   const delta=MX.facing(h)?.map((v,i)=>v-h.cell[i]),side=delta?DIRS.findIndex(a=>a.every((x,i)=>x===delta[i])):-1;
   // Prefer the hit-side mounting direction, then floor, then nearby
   // solid surfaces. A free material can be placed even in deep water.
   const mounts=[...new Set([side>=0?opposite(side):5,5,0,1,2,3,4])];
   for(const mount of mounts){const q=candidate(h.cell.slice(),mount);if(q)return q;}
   // Swimming inside the fluid may obscure a reachable backing face.
   return face(MaxxiaEngine.aimSurface('solid',4.6));
  }
  return face(h);
 }
 function placeAimed(kind){
  if(kind==='minecart')return UT06.createAimed(MaxxiaEngine.aimSurface('selectable',4.6));
  const key=String(markerId(kind));if(!stock(kind)){note('No '+DEVICES[kind].name+' remaining. Craft or obtain supplies from a merchant.');return true}
  const plan=aimPlacement(kind);if(!plan){note('Device placement blocked, lacks support, or needs more vertical room.');return true}
  const {p,mount,dir}=plan,wasWater=phys.waterId(read(p)),wet=kind==='sponge'&&wasWater,placed=wet?'wetSponge':kind;
  try{
   const r=net.place(p,placed,{...machineryConfig(placed,dir,mount),channel:buildChannel},read);
   if(placed==='walltorch'){r.toggle=true;r.value=15;}
   // Direct placement into water and the entire sponge drain are one world
   // transaction. Its own replaced water voxel counts as absorbed too.
   const drain=wet?phys.spongePlan(read,p):[],rows=[...drain,...A.markersOf(r)];
   if(!commit(rows)){net.remove(p);note('Finish active world work first.');return true}
   MX.state().stock[key]--;
   if(wet){physicalStats.absorbed+=drain.length+1;note('Sponge absorbed '+(drain.length+1)+' water cells.')}
   else if(kind==='sponge'){if(!absorb(r))note('Sponge placed.');}
   else note(DEVICES[kind].name+' · '+DIR_NAMES[dir]+' · channel '+buildChannel);
   if(kind==='daylight')refreshDaylightIndex();cue('confirm');checkpoint();
  }catch(e){note(e.message)}
  return true;
 }
 function removeRecord(r,refund=false){
  if(!r||!markerInfo(read(r.p)))return false;if(r.kind==='tnt'&&fuses.has(cellKey(r.p))&&refund){note('The fuse is burning!');return false}if(A.ITEM_MACHINES.has(r.kind)&&refund&&!UT04.empty(r)){note('Empty this machine before recovering it.');return false;}
  if(!commit(A.cellsOf(r).map(p=>[...p,0])))return false;Clutter.remove(r);
  globalThis.MaxxiaMining?.spillMachine(r);if(A.ITEM_MACHINES.has(r.kind))UT04.remove(r,!refund);net.remove(r.p);if(homeBinding&&cellKey(homeBinding)===cellKey(r.p))homeBinding=null;fuses.delete(cellKey(r.p));if(A.RAILS.has(r.kind)||r.kind==='scaffold')UT06.removeRail(r.p);
  for(const p of A.cellsOf(r))for(let d=0;d<6;d++){const q=net.get(add(p,d));if(q&&cellKey(add(q.p,q.mount))===cellKey(p))supportDirty.add(cellKey(q.p))}
  for(const p of A.cellsOf(r))markerRetry.delete(cellKey(p));if(r.kind==='daylight')refreshDaylightIndex();if(refund){MN.refund(String(markerId(r.kind)),1,r.p.map(v=>v+.5))}note('Removed '+DEVICES[r.kind].name);cue('hit');return true;
 }
 function tryMine(){
  if(!hasEngine())return false;if(UT06.mine())return true;const r=aimed();if(!r)return false;
  if(removeRecord(r,true))checkpoint();return true;
 }
 function interact(){
  if(!hasEngine()||grip||!s)return false;const r=aimed();if(UT06.interact(r))return true;if(!r)return false;if(MN.interactMachine(r))return true;if(globalThis.LivingOrders?.shrine(r)||globalThis.LivingOrders?.tryFreight(r))return true;
  if(A.PHYSICAL_KINDS.has(r.kind)){
   if(r.kind==='tnt'){prime(r);checkpoint()}
   else if(r.kind==='sponge'){if(!absorb(r))note('Sponge · no connected water nearby.');checkpoint()}
   else note(DEVICES[r.kind].desc);
   return true;
  }
  if(A.HOME_BEDS.has(r.kind)){openBed(r);return true;}
  if(A.HOME_LIGHTS.has(r.kind)){net.use(r.p);checkpoint();note(DEVICES[r.kind].name+(r.toggle?' lit':' extinguished'));cue('confirm');return true}
  if(r.kind==='cropBed'){if(cropHarvest(r))return true;if(!cropSeed(r))UT04.open(r);else note(cropInfo(r));return true;}
  if(Clutter.interact(r))return true;
  if(A.ITEM_MACHINES.has(r.kind)){if(r.kind==='lectern'&&typeof POI!=='undefined'){if(POI.readLectern(r))return true;const uid=MI.ids(s.inventoryState,UT04.id(r.p)).find(k=>CAT.templates[s.inventoryState.instances[k]?.templateId]?.reading);if(uid&&UT04.homeRead(r,uid))return true}if(r.kind==='storage'&&typeof POI!=='undefined'){if(POI.lock(r))return true;POI.stock(r);}UT04.open(r);return true;}
  if(r.kind==='workbench'){CR01.openWorkbench(r.p);return true;}
  if(r.kind==='sign'||r.kind==='hangingSign'){windowUI('utSign','Wayfinding sign',()=>'<blockquote style="white-space:pre-wrap">'+esc(r.text||'(Blank sign)')+'</blockquote>'+button('Edit sign',()=>configure(r.p))+button('Close',play));return true;}
  if(net.use(r.p)){LVServices.once('Science',r.p.join(','),4);GQ.event('device',{id:r.p.join('.'),kind:r.kind,value:r.value,toggle:!!r.toggle});if(r.kind!=='bell')cue('confirm');note(r.kind==='lever'?(r.toggle?'Lever on':'Lever off'):A.PLATFORMS.has(r.kind)?'Travel destination requested':A.MOVING.has(r.kind)?(r.toggle?'Opening mechanism':'Closing mechanism'):r.kind==='lantern'?(r.toggle?'Light requested':'Light off requested'):r.kind==='bell'?'Bell rung':'Pulse started');checkpoint();}
  else note(DEVICES[r.kind].name+' · '+r.value+'/15 · F2 configure, F3 rotate');
  return true;
 }
 function rotate(){const r=aimed();if(!r&&MX.rotateShape())return;if(r){if(A.HOME_BEDS.has(r.kind)){note('Recover and replace the bed to turn it.');return}if(A.PHYSICAL_KINDS.has(r.kind)){note('Place on the floor or ceiling to orient physical materials.');return}if(!A.directed.has(r.kind)&&r.kind!=='lever'&&!A.UTILITY.has(r.kind)){note('This device accepts all directions.');return}if(A.PLATFORMS.has(r.kind)){note('Recover and replace to change the reserved route.');return}if(A.PISTONS.has(r.kind)&&r.value){note('Retract the piston before rotating.');return}const dir=(r.dir+1)%(A.FARM_MACHINES.has(r.kind)||r.kind==='tripwire'||A.UTILITY.has(r.kind)&&!A.PISTONS.has(r.kind)&&!A.ITEM_MACHINES.has(r.kind)?4:6);if(A.UTILITY.has(r.kind)&&DEVICES[r.kind].solid&&!clearMechanism({...r,dir})){note('Mechanism rotation obstructed.');return}net.edit(r.p,{dir},read);if(r.kind==='bookcase'){s.flags[manualShelf(r.p)]=true;shelfChecked.add(r)}note('Output faces '+DIR_NAMES[r.dir]);checkpoint()}else{buildDir=((buildDir??-1)+1)%6;note('New device output: '+DIR_NAMES[buildDir])}}
 function flushOrphans(){const writes=[];for(const [k,id] of orphanCleanup){const p=k.split(',').map(Number);if(!net.get(p)&&read(p)===id)writes.push([...p,0])}if(writes.length&&!commit(writes))return false;orphanCleanup.clear();return true}
 function edited(rows){AG.edited(rows);
  if(!net.rows.size)return;
  for(const q of rows){const p=q.slice(0,3),id=q[3],r=net.get(p);
   if(r&&!writing&&(!markerInfo(id)||markerInfo(id).kind!==r.kind||id!==markerId(r.kind,r.value,A.partOf(r,p)))){for(const m of A.markersOf(r)){const k=cellKey(m.slice(0,3));markerRetry.delete(k);if(k!==cellKey(p))orphanCleanup.set(k,m[3])}movingPlatforms.delete(cellKey(r.p));if(r.kind==='cropBed')cropStates.delete(cellKey(r.p));Clutter.remove(r);if(A.ITEM_MACHINES.has(r.kind))UT04.remove(r,true);net.remove(p);if(homeBinding&&cellKey(homeBinding)===cellKey(r.p))homeBinding=null;fuses.delete(cellKey(r.p));if(A.RAILS.has(r.kind)||r.kind==='scaffold')UT06.removeRail(r.p);if(r.kind==='daylight')refreshDaylightIndex()}
   if(net.touch(p)&&!writing){net.revision++;net.visualTouch(p)}
   for(const k of daylightColumns.get(p[0]+','+p[2])??[])if(p[1]>net.get(k)?.p[1])daylightDirty.add(k);
   if(!writing)for(let d=0;d<6;d++){const n=net.get(add(p,d));if(n&&(cellKey(add(n.p,n.mount))===cellKey(p)||A.HOME_BEDS.has(n.kind)&&A.cellsOf(n).some(c=>cellKey(add(c,5))===cellKey(p))))supportDirty.add(cellKey(n.p))}
  }
 }
 function actualMass(p,player,bodies,loads,actors,ignoreAvatar=false){
  let mass=globalThis.MaxxiaMining?.massAt(p)??0;const inside=(q,rad=.0)=>Math.abs(q[0]-p[0]-.5)<.5+rad&&Math.abs(q[2]-p[2]-.5)<.5+rad&&Math.abs(q[1]-p[1])<.17;
  if(!ignoreAvatar&&player.grounded&&inside(player.feet,.18))mass+=70+invWeight('bag')/1000+(grip&&!grip.drag?(motionWorld.bodies.get(grip.key)?.massKg??0):0);
  for(const b of bodies){if(b.state==='held')continue;const feet=[b.p[0],b.p[1]+b.low,b.p[2]];if(inside(feet,.05))mass+=loads.get(b.id)?.groundKg??0}
  for(const a of actors){if(inside([a.x,a.y,a.z],.18))mass+=a.mass??(a.radius<.45?18:65)}
  return mass;
 }
 function inventoryRead(p){const machine=net.get(p);if(A.ITEM_MACHINES.has(machine?.kind))return UT04.signal(p);if(!meObjects||!meGrid)return 0;let value=0;for(const o of meGrid.near('island',p.map(n=>n+.5),1.2)){if(o.kind!=='prop'||o.location!=='ground'||Math.floor(o.position[0])!==p[0]||Math.floor(o.position[1])!==p[1]||Math.floor(o.position[2])!==p[2])continue;const cap=MaxxiaSupport.capacities[o.template]??0;if(cap){let g=0;for(const b of MaxxiaSupport.stores(o.template,o.id))g+=mi18Weight(CAT,s.inventoryState,b.key);value=Math.max(value,g?Math.max(1,Math.min(15,Math.ceil(15*g/cap))):0)}}
  return value;
 }
 function lineTouches(a,b,q,radius=.25){if(Math.abs(q[1]-a[1])>.3)return false;const d=b.map((x,i)=>x-a[i]),axis=d.findIndex(x=>x!==0);if(axis<0)return false;let t=(q[axis]-a[axis]-.5)/d[axis];return t>=0&&t<=1&&q.every((x,i)=>i===axis||i===1||Math.abs(x-a[i]-.5)<radius)}
 function signalEvent(p,frequency=2){for(const r of net.nearby(p,8,'vibration')){if(!r.filter||r.filter===frequency)net.pulse(r.p,Math.max(1,15-Math.floor(Math.hypot(...r.p.map((x,i)=>x+.5-p[i])))),4)}}
 function stormEvent(p){let n=0;for(const r of net.nearby(p,5,'lightning')){net.pulse(r.p,15,5);n++}signalEvent(p,3);return n}
 function projectileImpact(origin,end){
  if(!net.rows.size||!MaxxiaEngine.utImpactTrace)return;
  const a=voxelPoint(s.loc,...origin),b=voxelPoint(s.loc,...end),d=b.map((x,i)=>x-a[i]),l=Math.hypot(...d);if(l<1e-6)return;
  const h=MaxxiaEngine.utImpactTrace(a,d,l+.06);if(h){const r=net.get(h.cell);if(r?.kind==='tnt')prime(r);if(r?.kind==='target'){const ax=h.normal.map(Math.abs).indexOf(Math.max(...h.normal.map(Math.abs))),d=Math.hypot(...h.position.filter((_,i)=>i!==ax).map((v,i)=>{const j=[0,1,2].filter(n=>n!==ax)[i];return v-h.cell[j]-.5}));net.pulse(r.p,Math.max(1,Math.round(15-18*d)),4);note('Target hit · '+r.pulseValue+'/15');}}
  signalEvent(b,2);
 }
 function sensors(){
  const pos=MaxxiaEngine.position(),near=net.nearby(pos.feet,24),sampled=new Set();
  const contacts=near.filter(r=>r.kind==='plate'||r.kind==='weighted'||r.kind==='tripwire');
  let bodies=[],actors=[],loads=new Map();
  if(contacts.length){bodies=[...(motionWorld?.bodies.values()??[])].filter(b=>Math.hypot(b.p[0]-pos.feet[0],b.p[2]-pos.feet[2])<30);loads=motionWorld?.loads()??new Map();if(!utFlat()&&!iwOutside(s.x,s.y)){
   try{actors=MB03.bodies(s.loc,s.x,s.y,26).filter(b=>b.id!=='debug:player').concat(Wilds.bodies(s.x,s.y,26));for(const a of Borough.all){const [x,y,z]=Borough.pos(a);if(Math.hypot(x-s.x,z-s.y)<26)actors.push({x,y,z,radius:.32,mass:70})}}catch{}
  }}
  if(contacts.length)actors.push(...AH.bodies(pos.feet[0],pos.feet[2],26));
  for(const r of contacts){const k=cellKey(r.p);sampled.add(k);if(r.kind==='plate'||r.kind==='weighted'){
    const m=actualMass(r.p,pos,bodies,loads,actors,r.kind==='plate'&&LVPerks.r('plate')>0);net.sample(r.p,r.kind==='plate'?m>=r.threshold?15:0:Math.min(15,Math.ceil(15*m/r.threshold)));
   }else{const q=net.pair(r,read);if(!q)continue;
    const pts=previousFeet&&Math.hypot(...pos.feet.map((v,i)=>v-previousFeet[i]))<3?Array.from({length:6},(_,i)=>pos.feet.map((v,j)=>previousFeet[j]+(v-previousFeet[j])*i/5)):[pos.feet];
    if(pts.some(p=>lineTouches(r.p,q.p,p,.30))||bodies.some(b=>lineTouches(r.p,q.p,[b.p[0],b.p[1]+b.low,b.p[2]],.28))||actors.some(b=>lineTouches(r.p,q.p,[b.x,b.y,b.z],.30))){net.pulse(r.p,15,2);net.pulse(q.p,15,2)}
   }
  }
  for(const k of priorSensors)if(!sampled.has(k)){const r=net.get(k);if(r&&['plate','weighted'].includes(r.kind))net.sample(r.p,0)}
  priorSensors=sampled;
  if(previousFeet&&pos.grounded&&Math.hypot(pos.feet[0]-previousFeet[0],pos.feet[2]-previousFeet[2])>.08&&Math.hypot(...pos.feet.map((v,i)=>v-previousFeet[i]))<3)signalEvent(pos.feet,1);
  previousFeet=pos.feet.slice();
  // Actual propagated sky and RGB; never pretend an unstreamed cell is sunlit.
  for(const r of net.nearby(pos.feet,80,'daylight')){
   const p=r.p.map(v=>v+.5),sample=MaxxiaEngine.lightForGrowth(...p),v=MaxxiaHearthHome.sensorLight(sample,r.lightMode);
   if(v!==null)net.sample(r.p,r.inverse?15-v:v);
  }
  daylightDirty.clear();
  for(const r of near)if(r.kind==='comparator')net.touch(r.p);

 }
 function cropSeed(r){const st=s?.inventoryState,uid=st?.inventories[UT04.id(r.p)]?.instanceIds[0],item=st?.instances[uid];return item&&MaxxiaHearthHome.CROP_PROFILES[item.templateId]?item:null}
 function cropSync(r){const k=cellKey(r.p),seed=cropSeed(r);if(!seed){cropStates.delete(k);return null}let c=cropStates.get(k);if(!c||c.uid!==seed.uid){c={key:k,uid:seed.uid,template:seed.templateId,progress:0,last:null,level:null};cropStates.set(k,c)}return c}
 function cropReset(r){cropStates.delete(cellKey(r.p))}
 function cropTick(){const H=MaxxiaHearthHome,now=globalThis.MaxxiaSolarClock?.time(s)??s.hours,seen=new Set();for(const r of net.nearby(MaxxiaEngine.position().feet,32,'cropBed')){
  const c=cropSync(r);if(!c)continue;seen.add(c.key);const v=MaxxiaEngine.lightForGrowth(r.p[0]+.5,r.p[1]+.6,r.p[2]+.5);if(!v){c.last=null;c.level=null;continue}
  if(c.last!==null&&H.cropExposure(H.CROP_PROFILES[c.template],c.level))c.progress=H.advanceCrop(c.progress,H.CROP_PROFILES[c.template],v.level,now-c.last);
  c.last=now;c.level=v.level;
 }
 for(const k of cropPrevious)if(!seen.has(k)){const c=cropStates.get(k);if(c){c.last=null;c.level=null;if(net.get(k)?.kind!=='cropBed')cropStates.delete(k)}}cropPrevious=seen
 }
 function cropInfo(r){const c=cropSync(r);if(!c)return 'Empty seedbed · F2 or E to plant one starter';const p=MaxxiaHearthHome.CROP_PROFILES[c.template],v=MaxxiaEngine.lightForGrowth(r.p[0]+.5,r.p[1]+.6,r.p[2]+.5),light=v?.level;
 return p.name+' · '+Math.floor(c.progress/p.hours*100)+'% · '+(c.progress>=p.hours?'RIPE · E harvest':light===undefined?'Waiting for light data':MaxxiaHearthHome.cropExposure(p,light)?'Growing':'Unsuitable light')+'\nLight '+(light??'?')+' / 15 · needs '+p.min+'–'+p.max+' · F2 manage starter'
 }
 function cropHarvest(r){const c=cropSync(r),p=c&&MaxxiaHearthHome.CROP_PROFILES[c.template];if(!c||c.progress<p.hours)return false;const old=c.progress;c.progress=0;if(!UT04.harvestCrop(r,c.uid)){c.progress=old;return false}note('Harvested '+p.name+' · starter remains planted');checkpoint();return true}
 // World fixtures are generated marker cells. Only materialize their native
 // circuit records in the vicinity of the player. Never restore mined blocks.
 const furnished=new WeakMap(),shelfChecked=new WeakSet();
 const manualShelf=p=>'qa01.shelf.manual.'+p.join('.');
 function facingShelf(p,dir){
  const solid=q=>{const b=MaxxiaEngine.structureRead(q);return !!b?.solid&&!b.utility&&!b.liquid};
  return globalThis.MaxxiaShelfFacing(p,dir,solid)
 }
 let lastNetwork,lastTile,fixtureIndex,fixtureRows,fixturePending=[],fixtureFrame=-1
 function townFixtures(){
  const rows=globalThis.iw07Network?.districts?.fixtures
  if(!rows||!iwActive()||s.loc!=='island')return
  const [x,y,z]=MaxxiaEngine.position().feet,cx=Math.floor(x/16),cz=Math.floor(z/16),tile=cx+','+Math.floor(y/16)+','+cz
  if(rows!==fixtureRows){
   fixtureRows=rows;fixtureIndex=new Map();lastTile=null
   for(const r of rows){
    const k=(r[0]>>4)+','+(r[2]>>4)
    if(!fixtureIndex.has(k))fixtureIndex.set(k,[])
    fixtureIndex.get(k).push(r)
   }
  }
  const paced=typeof MaxxiaEngine.backgroundTerrainReady==='function';
  if(net!==lastNetwork||lastTile!==tile){
   lastTile=tile;lastNetwork=net;
   for(const r of net.rows.values())if(Math.max(Math.abs(r.p[0]-x),Math.abs(r.p[2]-z),Math.abs(r.p[1]-y))>95&&untouched(r))net.remove(r.p)
   const nearby=[...(globalThis.MaxxiaRealms?.fixtures(x,y,z,55)??[]),...(MaxxiaEngine.roadFixtures?.(x,y,z,55)||[]),...(y<0?(MaxxiaEngine.deepPOIFixtures?.(x,y,z,55)||[]):[]),...(y<-65?(MaxxiaEngine.underworldFixtures?.(x,y,z,55)||[]):[...(MaxxiaEngine.imperialPOIFixtures?.(x,z,86)||[]),...(MaxxiaEngine.underworldFixtures?.(x,y,z,55)||[])])],activeRows=[]
   if(y>=-65)for(let i=cx-3;i<=cx+3;i++)for(let j=cz-3;j<=cz+3;j++)activeRows.push(...(fixtureIndex.get(i+','+j)||[]))
   for(const row of nearby)if(Math.abs(Math.floor(row[0]/16)-cx)<=3&&Math.abs(Math.floor(row[2]/16)-cz)<=3)activeRows.push(row)
   fixturePending=activeRows.filter(r=>Math.abs(r[1]-y)<=24);
   if(paced)fixturePending.sort((a,b)=>Math.hypot(a[0]-x,a[1]-y,a[2]-z)-Math.hypot(b[0]-x,b[1]-y,b[2]-z))
  }
  if(!fixturePending.length)return;
  const frame=globalThis.MaxxiaUploadBudget?.frame??-1;if(paced&&frame>=0&&fixtureFrame===frame)return;fixtureFrame=frame;
  const started=performance.now(),count=fixturePending.length,shelves=[];let processed=0;
  // Only materialize nearby, authoritative marker cells. Pending work is
  // revisited across display frames, rather than generating dozens of
  // out-of-view chunks synchronously whenever the player crosses a tile.
  for(let i=0;i<count;i++){
    if(paced&&(i>=24||processed>=8||i>0&&performance.now()-started>=3))break;
    const entry=fixturePending.shift(),[X,Y,Z,kind,dir,config,lit]=entry,p=[X,Y,Z],existing=net.get(p)
    if(existing){
     if(kind==='bookcase'&&!shelfChecked.has(existing)&&paced&&Math.hypot(X-x,Y-y,Z-z)>7&&!MaxxiaEngine.backgroundTerrainReady([X-2,Y,Z-2],[X+2,Y+1,Z+2])){fixturePending.push(entry);continue}
     if(kind==='bookcase'&&existing.kind===kind&&!shelfChecked.has(existing)&&(!paced||Math.hypot(X-x,Y-y,Z-z)<=7||MaxxiaEngine.backgroundTerrainReady([X-2,Y,Z-2],[X+2,Y+1,Z+2]))){
      shelfChecked.add(existing);
      if(existing.dir===dir&&!s.flags[manualShelf(p)]&&!MaxxiaEngine.mxEdited(p)&&read(p)===markerId(kind,lit?15:0)){
       const fixed=facingShelf(p,dir);if(fixed!==dir){net.edit(p,{dir:fixed},read);furnished.set(existing,JSON.stringify(existing))}
      }
     }
     Clutter.admit(existing);if(['bookcase','lectern'].includes(kind)&&Clutter.shelfNative(existing))shelves.push(existing);if((kind==='storage'||kind==='cropBed')&&typeof POI!=='undefined')POI.stock(existing);if(A.RAILS.has(kind)&&typeof POI!=='undefined')POI.seedCart(existing);processed++;continue}
    if(paced&&Math.hypot(X-x,Y-y,Z-z)>7&&!MaxxiaEngine.backgroundTerrainReady([X-1,Y-1,Z-1],[X+1,Y+(kind==='wooddoor'?2:1),Z+1])){fixturePending.push(entry);continue}
    processed++;if(read(p)!==markerId(kind,lit?15:0)||net.rows.size>=4096)continue
    if(kind==='wooddoor'&&read([X,Y+1,Z])!==markerId(kind,0,1))continue
    const oriented=kind==='bookcase'&&!MaxxiaEngine.mxEdited(p)?facingShelf(p,dir):dir;
    const row=net.place(p,kind,{dir,mount:5,...config,...(kind==='bookcase'?{dir:oriented}:{})},read);
    if(kind==='bookcase')shelfChecked.add(row)
    if(lit){row.toggle=true;row.value=15;}
    furnished.set(row,JSON.stringify(row));Clutter.admit(row);if(['bookcase','lectern'].includes(kind)&&Clutter.shelfNative(row))shelves.push(row);if((kind==='storage'||kind==='cropBed')&&typeof POI!=='undefined')POI.stock(row);if(A.RAILS.has(kind)&&typeof POI!=='undefined')POI.seedCart(row)
   }
   if(shelves.length)BookDistribution.seedShelves(shelves);
 }
 function untouched(r){
  return furnished.has(r)&&!(A.RAILS.has(r.kind)&&UT06.nearby(r.p,8).length)&&!s?.inventoryState?.ut04?.[cellKey(r.p)]&&
   !s?.inventoryState?.inventories?.[UT04.id(r.p)]&&furnished.get(r)===JSON.stringify(r)
 }
 function saveNetwork(){
  const data=net.save(),skip=new Set()
  for(const r of net.rows.values())if(untouched(r))skip.add(cellKey(r.p))
  data.rows=data.rows.filter(r=>!skip.has(cellKey(r.p)))
  data.dirty=data.dirty.filter(k=>!skip.has(k))
  return data
 }
 function tick(dt){
  if(!hasEngine()||!s||page!=='play'||s.loc!=='island'||MaxxiaEngine.structureBusy?.())return;if(orphanCleanup.size&&!flushOrphans())return;townFixtures();if(!net.rows.size&&!flights.size)return;advancePlatforms(dt);UT06.tick(dt);moveFlights(dt);
  elapsed=Math.min(.3,elapsed+dt);while(elapsed>=.1){elapsed-=.1;
   for(const k of supportDirty){supportDirty.delete(k);const r=net.get(k);if(r&&!A.PHYSICAL_KINDS.has(r.kind)&&(!MaxxiaEngine.structureRead(add(r.p,r.mount)).solid||A.HOME_BEDS.has(r.kind)&&A.cellsOf(r).some(c=>!MaxxiaEngine.structureRead(add(c,5)).solid))){removeRecord(r,false)}if(supportDirty.size>64)break}
   sensors();cropTick();const oldBells=new Set(net.nearby(MaxxiaEngine.position().feet,24,'bell').filter(r=>r.value).map(r=>cellKey(r.p)));const prior=UT04.before(net);net.step(read,inventoryRead,operateMechanism);refreshMoving();
   for(const r of net.nearby(MaxxiaEngine.position().feet,24,'bell'))if(r.value){if(!oldBells.has(cellKey(r.p))){cue('handbell');signalEvent(r.p.map(v=>v+.5),2)}net.revision++;net.visualTouch(r.p)}
   for(const row of net.flushMarkers()){
    const q=row.slice(0,3),m=markerInfo(row[3]);
    if(read(q)!==row[3])markerRetry.set(cellKey(q),row);
    if(m?.kind==='tnt'&&m.active)prime(net.get(q));
   }
   if(markerRetry.size&&commit([...markerRetry.values()]))markerRetry.clear();
   UT04.tick(net,prior);physicalStep();
  }
 }
 // Physical material simulation, bounded to nearby active material records.
 function bedArrival(r){
  if(!r||!A.HOME_BEDS.has(r.kind))return null;
  for(const q of A.cellsOf(r))for(const d of A.DIRS.slice(0,4)){
   const p=[q[0]+.5+d[0],q[1]+.01,q[2]+.5+d[2]];
   if(!MaxxiaEngine.utContains(p))continue;
   const h=MaxxiaEngine.support(p);if(h===null||Math.abs(h-p[1])>.55)continue;
   p[1]=h+.006;if(MaxxiaEngine.clearAt(p,1.75)&&MaxxiaEngine.validGround(p))return p;
  }return null;
 }
 function boundBed(){return homeBinding?bedArrival(net.get(homeBinding)):null}
 function bindBed(r){
  if(!r||net.get(r.p)!==r||!A.HOME_BEDS.has(r.kind)||Traits.danger()||!bedArrival(r)){note('No safe space beside this bed.');return false}
  homeBinding=r.p.slice();checkpoint();note('Respawn bound to '+DEVICES[r.kind].name+'.');return true;
 }
 function openBed(r){
  if(!r||net.get(r.p)!==r)return false;
  windowUI('hearthBed',DEVICES[r.kind].name,()=>'<p>'+esc(homeBinding&&cellKey(homeBinding)===cellKey(r.p)?'This is your bound respawn point.':'A comfortable place to rest and set a respawn point.')+'</p>'+button('Bind respawn here',()=>{bindBed(r);openBed(r)})+' '+button('Rest',()=>{if(bindBed(r))restWindow()})+' '+button('Close',play));return true;
 }
 function respawnHome(){const p=boundBed();if(!p){note('Your bed is missing or obstructed.');return false}reviveHere(p);return true}
 function hurtPlayer(amount,label){if(!s||s.hp<=0||!Number.isFinite(amount)||amount<=0)return;s.hp=Math.max(0,s.hp-Math.ceil(amount));damageUntil=performance.now()+350;note(label);cue('hit');updateHUD()}
 function physicalLanding(v,k,p){if(!s||s.loc!=='island'||!Number.isFinite(v))return;
   if(k==='dripstone'&&v>3)hurtPlayer(Math.max(2,(v-2)*.7),'Landed on pointed dripstone.');
   else if(v>15)hurtPlayer((v-15)*.42,'Hard landing.');
 }
 function onSpike(p){
   return net.nearby(p,1.55,'dripstone').some(r=>r.mount!==4&&p[1]>=r.p[1]+.30&&p[1]<=r.p[1]+1.08&&Math.hypot(p[0]-r.p[0]-.5,p[2]-r.p[2]-.5)<.55);
 }
 function physicalPace(p,h=1.6){const x=Math.floor(p[0]),z=Math.floor(p[2]),a=phys.kindOf(read([x,Math.floor(p[1]+.08),z])),b=phys.kindOf(read([x,Math.floor(p[1]+Math.min(.7,h*.55)),z])),under=phys.kindOf(read([x,Math.floor(p[1]-.025),z]));return phys.paceFactor({web:a==='web'||b==='web',snow:a==='powderSnow'||b==='powderSnow',under})}
 function prime(r,delay=30){
   if(!r||r.kind!=='tnt'||net.get(r.p)!==r||fuses.has(cellKey(r.p)))return false;
   r.toggle=true;net.touch(r.p);net.revision++;net.visualTouch(r.p);fuses.set(cellKey(r.p),net.now+delay);cue('confirm');note('TNT fuse lit.');return true;
 }
 function replacePhysical(r,kind){
   if(net.get(r.p)!==r)return null;
   const p=r.p.slice(),cfg={dir:r.dir,mount:r.mount,channel:r.channel};
   if(!commit([[...p,markerId(kind)]]))return null;
   net.remove(p);const n=net.place(p,kind,cfg,read);geometryEpoch++;return n;
 }
 function absorb(r){
   if(!r||r.kind!=='sponge'||net.get(r.p)!==r)return false;
   const rows=phys.spongePlan(read,r.p);
   // A sponge placed into water absorbs that voxel as well; remaining connected liquid is bounded.
   if(!rows.length)return false;
   const p=r.p.slice();if(!commit([...rows,[...p,markerId('wetSponge')]]))return false;
   net.remove(p);net.place(p,'wetSponge',{dir:r.dir,mount:r.mount},read);physicalStats.absorbed+=rows.length;geometryEpoch++;note('Sponge absorbed '+rows.length+' water cells.');cue('confirm');return true;
 }
 function hurtActors(p,range,amount,label){
  const f=MaxxiaEngine.position().feet,dist=q=>Math.hypot(q[0]-p[0],q[1]+.7-p[1],q[2]-p[2]);const d=dist(f);
  if(d<range)hurtPlayer(amount*(1-d/range),label);
  try{for(const b of MB03.bodies(s.loc,p[0],p[2],range+2).concat(Wilds.bodies(p[0],p[2],range+2))){if(b.id==='debug:player'||!Number.isFinite(b.y))continue;const d=dist([b.x,b.y,b.z]);if(d<range)MB03.damage(b.id,Math.max(1,Math.round(amount*(1-d/range))),'fire',null,null,false);}}catch{}
 }
 // Purely fictional game entity. A primed charge detached from the
 // terrain owns its exact countdown and continuous position.
 function newFlight(p,v,end){
  if(flights.size>=256)return null;
  const c={id:++flightSerial,p:p.slice(),v:v.slice(),end};flights.set(c.id,c);flightRevision++;return c;
 }
 function moveFlights(dt){
  if(!flights.size||!(dt>0))return;
  for(const c of flights.values())loose.stepCharge(c,dt,(p,d)=>MaxxiaEngine.utChargeMove(p,d));
  flightRevision++;
 }
 function explodeAt(center,source=null,body=null){
   if(source&&net.get(source.p)!==source||body&&flights.get(body.id)!==body)return false;
   const rows=[],chains=[],seen=new Set();
   const addRow=q=>{const k=cellKey(q);if(!seen.has(k)){seen.add(k);rows.push([...q,0]);}};
   // This is a voxel game effect: every occupied native cell in the
   // affected region is eligible, including bedrock, wardstone and liquid.
   const base=center.map(Math.floor);
   for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++)for(let dz=-3;dz<=3;dz++){
    const q=[base[0]+dx,base[1]+dy,base[2]+dz];if(!MaxxiaEngine.utContains(q)||Math.hypot(...q.map((v,i)=>v+.5-center[i]))>2.75)continue;
    if(!read(q))continue;
    const n=net.get(q);
    if(n?.kind==='tnt'&&n!==source){
     if(!chains.some(c=>c.r===n)){
      // Never discard a chain charge at the simulation limit: leave it
      // in the terrain as a primed block until another slot is free.
      if(flights.size+chains.length>=256){prime(n,8);continue}
      const end=Math.max(net.now+5,fuses.get(cellKey(n.p))??net.now+10);
      chains.push({r:n,p:n.p.map(v=>v+.5),end});
     }
     addRow(q);continue;
    }
    if(n){for(const c of A.cellsOf(n))addRow(c)}else addRow(q);
   }
   if(source)addRow(source.p);
   // Normal destruction callbacks handle multi-cell devices, inventories,
   // rail support, water updates and old fuse records.
   if(rows.length&&!MaxxiaEngine.mxWrite(rows))return false;
   if(body)flights.delete(body.id);
   for(const c of flights.values()){
    if(Math.hypot(...c.p.map((v,i)=>v-center[i]))>3.6)continue;
    const v=loose.chargeImpulse(center,c.p,c.id);c.v=c.v.map((x,i)=>Math.max(-14,Math.min(14,x+v[i])));c.end=Math.max(c.end,net.now+5);
   }
   for(const c of chains)newFlight(c.p,loose.chargeImpulse(center,c.p,flightSerial+1),c.end);
   flightRevision++;physicalStats.blasts++;geometryEpoch++;globalThis.MaxxiaPhysics?.blast(center,16,4.5);globalThis.MaxxiaCapsules?.blastDamage(center,22,5,'fire');physicalBursts.push({p:center.slice(),tick:net.now});if(physicalBursts.length>8)physicalBursts.shift();signalEvent(center,2);
   hurtActors(center,5,22,'TNT blast!');cue('hit');checkpoint();return true;
 }
 function explode(r){return explodeAt(r.p.map(x=>x+.5),r)}
 function falling(r){
   const down=add(r.p,5),anchor=r.kind==='dripstone'&&r.mount===4?add(r.p,4):down;
   if(r.kind==='dripstone'&&r.mount!==4)return false;
   if(MaxxiaEngine.structureRead(anchor).solid)return false;
   if(!MaxxiaEngine.utContains(down))return removeRecord(r,false);
   if(read(down)&&!phys.waterId(read(down))){
    if(r.kind==='dripstone'){hurtActors(r.p.map(x=>x+.5),1.6,7,'Falling dripstone!');removeRecord(r,false);physicalStats.falls++;return true}
    return false;
   }
   const old=r.p.slice(),cfg={dir:r.dir,mount:r.kind==='dripstone'?4:5,channel:r.channel};
   // Falling cells do not embed the player. If a body is in the destination,
   // strike and shatter instead of trapping the actor in a solid voxel.
   const f=MaxxiaEngine.position().feet,inside=q=>Math.abs(q[0]-down[0]-.5)<.85&&Math.abs(q[2]-down[2]-.5)<.85&&q[1]<down[1]+1&&q[1]+1.65>down[1];
   if(inside(f)||extraActors(down).some(a=>inside(a.feet))){
    hurtActors(down.map(x=>x+.5),1.6,8,'Falling rock!');removeRecord(r,false);physicalStats.falls++;return true;
   }
   if(!commit([[...old,0],[...down,markerId(r.kind)]]))return false;
   net.remove(old);net.place(down,r.kind,cfg,read);physicalStats.falls++;geometryEpoch++;return true;
 }
 function fallPrimedTNT(r,end){
  const p=r.p.slice(),down=add(p,5);if(flights.size>=256||!MaxxiaEngine.utContains(down)||MaxxiaEngine.structureRead(down).solid)return false;
  if(!MaxxiaEngine.mxWrite([[...p,0]]))return false;
  fuses.delete(cellKey(p));newFlight(p.map(x=>x+.5),[0,0,0],end);geometryEpoch++;return true;
 }
 function physicalStep(){
  const pos=MaxxiaEngine.position(),feet=pos.feet;
  // Saved fuses share the simulation clock even outside render range.
  let detonations=0;
  for(const [k,end] of [...fuses]){const r=net.get(k);if(!r||r.kind!=='tnt'){fuses.delete(k);continue}if(end<=net.now&&detonations<4){if(explode(r))detonations++}else if(end>net.now)fallPrimedTNT(r,end)}
  for(const c of [...flights.values()])if(c.end<=net.now&&detonations<4&&explodeAt(c.p,null,c))detonations++;
  // Standing on the point hurts even when there was no landing impact.
  if(pos.grounded&&onSpike(feet)&&net.now>=spikeNext){spikeNext=net.now+5;hurtPlayer(2,'Pointed dripstone hurts!')}
  const near=net.nearby(feet,36).filter(r=>A.PHYSICAL_KINDS.has(r.kind));
  const count=Math.min(48,near.length),start=physicalCursor%Math.max(1,near.length);physicalCursor=(start+count)%Math.max(1,near.length);
  for(let i=0;i<count;i++){
   const r=near[(start+i)%near.length];if(net.get(r.p)!==r)continue;
   if(r.kind==='tnt'&&r.value)prime(r);
   else if(r.kind==='sponge')absorb(r);
   else if(r.kind==='fallingRock'||r.kind==='dripstone')falling(r);
  }
  if(++hazardTick%10===0){
   const c=phys.contacts(read,feet,1.75);
   if(c.under==='magma')hurtPlayer(2,'Magma burns your feet.');
   else if(net.nearby(feet,1.45,'campfire').some(r=>r.value&&Math.hypot(feet[0]-r.p[0]-.5,feet[2]-r.p[2]-.5)<.46&&feet[1]>=r.p[1]&&feet[1]<r.p[1]+.8))hurtPlayer(1,'Campfire burns your feet.');
   else if(c.snow)hurtPlayer(1,'Bitter cold from powder snow.');
   try{for(const b of MB03.bodies(s.loc,feet[0],feet[2],24).concat(Wilds.bodies(feet[0],feet[2],24)))if(b.id!=='debug:player'&&Number.isFinite(b.y)){const c=phys.contacts(read,[b.x,b.y,b.z],b.height??1.4);if(c.under==='magma'||c.snow||onSpike([b.x,b.y,b.z]))MB03.damage(b.id,c.under==='magma'?2:onSpike([b.x,b.y,b.z])?2:1,c.under==='magma'?'fire':c.snow?'frost':'physical',null,null,false)}}catch{}
  }
 }
 function hideTip(){if(tip)tip.hidden=true;tipTime=-Infinity;}
 function info(r){const lo=globalThis.LivingOrders?.fixtureHint(r);if(lo)return lo;if(A.CIVIC_FURNITURE.has(r.kind))return DEVICES[r.kind].name+'\n'+DEVICES[r.kind].desc+'\nPickaxe recover · F3 rotate';if(r.kind==='cropBed')return DEVICES[r.kind].name+'\n'+cropInfo(r);if(A.HOME_KINDS.has(r.kind))return DEVICES[r.kind].name+'\n'+DEVICES[r.kind].desc+(A.HOME_BEDS.has(r.kind)&&homeBinding&&cellKey(homeBinding)===cellKey(r.p)?'\nRespawn bound here':'')+(A.HOME_LIGHTS.has(r.kind)?'\n'+(r.value?'LIT':'UNLIT'):'')+'\nE use · Pickaxe recover';if(A.PHYSICAL_KINDS.has(r.kind))return DEVICES[r.kind].name+'\n'+(r.kind==='tnt'?(fuses.has(cellKey(r.p))?'FUSE BURNING — '+Math.max(0,(fuses.get(cellKey(r.p))-net.now)/10).toFixed(1)+'s':'E ignite · circuit activates') :DEVICES[r.kind].desc)+'\n'+(r.kind==='tnt'&&fuses.has(cellKey(r.p))?'Stand clear':'Pickaxe recover');if(A.RAILS.has(r.kind))return DEVICES[r.kind].name+'\n'+A.railLinks(net,r).length+' joined tracks · '+(r.kind==='poweredRail'?(r.value?'Powered':'Braking'):r.kind==='detectorRail'?r.value+'/15':'Passive')+'\nF3 preferred direction · E board nearby cart';if(r.kind==='scaffold')return 'Timber scaffolding\nE enter · W climb · S descend · E release';if(A.ITEM_MACHINES.has(r.kind))return DEVICES[r.kind].name+'\n'+DIR_NAMES[r.dir]+' · '+r.value+'/15\nE storage · F2 configure · F3 rotate';if(r.kind==='workbench')return 'Crafting workbench\nE · 3 × 3 crafting grid\nPickaxe recover';let v=DEVICES[r.kind].name+' · '+r.value+' / 15\n'+(A.directed.has(r.kind)?'Output '+DIR_NAMES[r.dir]+' · ':'')+'Channel '+r.channel+' · '+r.p.join(', ');
  if(A.UTILITY.has(r.kind)){if(A.PLATFORMS.has(r.kind))v+='\nTravel '+(r.progress/1000).toFixed(2)+' / '+r.travel+' m · '+r.speed+' m/s';if(A.PISTONS.has(r.kind))v+='\n'+(r.value?'EXTENDED':'RETRACTED');if(A.MACHINES.has(r.kind)&&r.blocked)v+='\nTravel obstructed · retrying';if(A.MOVING.has(r.kind)&&!A.PISTONS.has(r.kind))v+='\n'+(r.value?'OPEN':'CLOSED')+' · '+r.control;if(r.kind==='lantern')v+='\n'+(r.value?'LIT':'DARK')+' · '+r.control;if(r.kind==='sign')v+='\n'+(r.text||'Blank sign')+'\nE read';if(r.kind==='bell')v+='\nE ring · '+r.control;if(A.FENCES.has(r.kind))v+='\nConnected railing';return v+'\nF2 configure · F3 rotate · Pickaxe recover'}
  if(r.kind==='repeater'||r.kind==='button')v+='\nDelay '+(r.delay/10).toFixed(1)+'s';if(r.kind==='gate'||r.kind==='comparator')v+='\n'+r.mode;if(r.kind==='weighted'||r.kind==='plate')v+='\nThreshold '+r.threshold+' kg';if(r.kind==='wire')v+='\nMounted on '+DIR_NAMES[r.mount]+' · '+A.DIRS.filter((_,i)=>net.connections(r,read)&(1<<i)).length+' connected ports';if(r.kind==='lever')v+='\nE '+(r.toggle?'switch off':'switch on');else if(r.kind==='button')v+='\nE pulse';else if(r.kind==='tripwire')v+='\n'+(net.pair(r,read)?'Paired':'Unpaired');return v+'\nF2 configure · F3 rotate · Pickaxe recover'}
 function hover(time){
  if(!s||!hasEngine()||page!=='play'||grip||!$('vxDev').hidden||$('workDialog').open){hideTip();return}
  if(time-tipTime<100)return;tipTime=time;
  const riding=UT06.carts().get(UT06.rider()),cart=riding||UT06.aimedCart(),climbing=UT06.climber(),hit=cart||climbing?null:aim(3.2),r=hit?.kind==='voxel'&&markerInfo(hit.id)?net.get(hit.cell):null,dressing=cart||climbing?'':Interaction.displayHint()||Clutter.hint(hit);if(!r&&!cart&&!climbing&&!dressing){if(tip)tip.hidden=true;return}
  if(!tip){tip=document.createElement('div');tip.id='utTip';tip.setAttribute('role','tooltip');document.body.append(tip)}tip.textContent=dressing|| (cart?'Iron minecart · '+cart.speed.toFixed(1)+' m/s\n'+(riding?'W accelerate · S brake/reverse · E dismount':'E board · Pickaxe recover'):climbing?'Scaffold · W climb · S descend · E release':info(r));tip.hidden=false;
 }
 function selected(){return markerInfo(Number(MX.state().slots[MX.state().index]))?.kind}
 function select(kind){MX.assign(MX.state().index,String(markerId(kind)));play();note(DEVICES[kind].name+' selected · LMB place')}
 function configurePlacement(kind){
  const platform=A.PLATFORMS.has(kind),opt=(id,values,value)=>'<select id="'+id+'">'+values.map(([k,n])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
  windowUI('utPlacement',esc(DEVICES[kind].name)+' · Placement',()=>'<p>Set the next placed component.</p><dl class="keys"><dt>Direction</dt><dd>'+opt('placeDir',[[-1,'Auto (away from you)'],...DIR_NAMES.map((n,i)=>[i,n])],buildDir??-1)+'</dd><dt>Channel</dt><dd>'+opt('placeChannel',[0,1,2,3].map(n=>[n,n]),buildChannel)+'</dd>'+(platform?'<dt>Travel (m)</dt><dd><input type="number" id="placeTravel" min="1" max="12" value="'+buildTravel+'"></dd><dt>Speed (m/s)</dt><dd>'+opt('placeSpeed',[1,2,3,4].map(n=>[n,n]),buildSpeed)+'</dd><dt>Lift exit</dt><dd>'+opt('placeHeading',DIR_NAMES.slice(0,4).map((n,i)=>[i,n]),buildHeading)+'</dd>':'')+'</dl>'+button('Apply',()=>{buildDir=Number($('placeDir').value)<0?null:Number($('placeDir').value);buildChannel=Number($('placeChannel').value);if(platform){buildTravel=Math.max(1,Math.min(12,Math.round(Number($('placeTravel').value)||4)));buildSpeed=Number($('placeSpeed').value);buildHeading=Number($('placeHeading').value)}play()})+back())
 }
 function configureAimed(){const r=hasEngine()?aimed():null;if(r)return configure(r.p);const kind=selected();if(kind&&DEVICES[kind])return configurePlacement(kind);note('Aim at a device or select a component to configure it.');return false}
 function menu(){
  const r=hasEngine()?aimed():null;
  windowUI('aether','Aetherstone & utility workshop',()=>'<p>Developer workshop · LMB place selected component · E operate / read · F3 orient · pickaxe recover device. Signals range 0–15; channels 0–3 isolate adjacent circuits.</p><div class="row">'+button(mode()==='normal'?'Buy kit · 20 GP':'Replenish test kit',()=>{kit(mode()!=='normal');menu()})+(mode()==='demo'?button('Visit laboratory',()=>visitLab())+button('Utility court',()=>visitLab(10))+button('Machine court',()=>visitLab(17))+button('Rail yard',visitRailLab)+button('Physical materials yard',visitPhysicalLab)+button('Hearth and home',visitHomeLab):'')+button('Original workshop',()=>utOriginalWorkshop())+back()+'</div><p>Placement direction: <select id="utDir">'+['Auto (away from you)',...DIR_NAMES].map((n,i)=>'<option value="'+(i-1)+'" '+((buildDir??-1)===i-1?'selected':'')+'>'+n+'</option>').join('')+'</select> Channel <select id="utChannel">'+[0,1,2,3].map(n=>'<option '+(n===buildChannel?'selected':'')+'>'+n+'</option>').join('')+'</select> · Travel <input id="utTravel" type="number" min="1" max="12" value="'+buildTravel+'" style="width:4em"> m · <select id="utSpeed">'+[1,2,3,4].map(n=>'<option '+(n===buildSpeed?'selected':'')+'>'+n+'</option>').join('')+'</select> m/s · Lift exit <select id="utHeading">'+DIR_NAMES.slice(0,4).map((n,i)=>'<option value="'+i+'" '+(i===buildHeading?'selected':'')+'>'+n+'</option>').join('')+'</select> '+button('Set placement',()=>{buildDir=Number($('utDir').value)<0?null:Number($('utDir').value);buildChannel=Number($('utChannel').value);buildTravel=Math.max(1,Math.min(12,Math.round(Number($('utTravel').value)||4)));buildSpeed=Number($('utSpeed').value);buildHeading=Number($('utHeading').value);menu()})+'</p>'+(r?'<section><strong>'+esc(info(r).split('\n')[0])+'</strong> '+button('Configure aimed device',()=>configure(r.p))+button('Recover aimed device',()=>{if(removeRecord(r,true)){checkpoint();play()}})+'</section>':'')+'<p>Network: '+net.rows.size+' placed · '+net.dirty.size+' pending. Select a part to assign it to the active belt slot.</p><p>'+Object.entries(A.STICKY_NAMES).map(([id,name])=>button(name+' · '+(MX.state().stock[id]??0),()=>{MX.assign(MX.state().index,id);play();},!(MX.state().stock[id]>0))).join(' ')+'</p><div class="utGrid">'+KINDS.map(k=>'<section><strong style="color:'+DEVICES[k].on+'">'+DEVICES[k].name+'</strong><small>'+DEVICES[k].desc+'</small>'+button('Select · '+stock(k),()=>select(k),stock(k)<=0)+'</section>').join('')+'</div>');
 }
 function configureUtility(r){
  const opt=(id,choices,value)=>'<select id="'+id+'">'+choices.map(([k,label])=>'<option value="'+esc(k)+'" '+(k===value?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select>';
  const iron=['irondoor','irontrap','portcullis'].includes(r.kind),controls=(iron?['signal','inverse']:r.kind==='bell'?['either','manual','signal']:A.SIGNAL_MODES).map(k=>[k,{either:'Manual or powered',manual:'Manual only',signal:'Powered only',inverse:'Open / on when unpowered'}[k]]);
  windowUI('utilityConfig',esc(DEVICES[r.kind].name),()=>'<p>'+esc(['sign','hangingSign'].includes(r.kind)?'Write up to three lines. E reads the exact text; the board shows compact uppercase lettering.':info(r)).replaceAll('\n','<br>')+'</p><dl class="keys">'+(A.POWERED.has(r.kind)?'<dt>Control</dt><dd>'+opt('utControl',controls,r.control)+'</dd><dt>Channel</dt><dd>'+opt('utChannel2',[0,1,2,3].map(k=>[k,k]),r.channel)+'</dd>':'')+(A.PLATFORMS.has(r.kind)?'<dt>Reserved route</dt><dd>'+r.travel+' m · '+DIR_NAMES[r.dir]+' · recover to change</dd><dt>Speed</dt><dd>'+opt('utSpeed2',[1,2,3,4].map(k=>[k,k+' m/s']),r.speed)+'</dd>':'<dt>Facing</dt><dd>'+opt('utFacing2',DIR_NAMES.slice(0,A.PISTONS.has(r.kind)?6:4).map((k,i)=>[i,k]),r.dir)+'</dd>')+(['wooddoor','irondoor','fencegate'].includes(r.kind)?'<dt>Hinge</dt><dd>'+opt('utHinge2',[[0,'Left'],[1,'Right']],r.hinge?1:0)+'</dd>':'')+(['lantern','banner'].includes(r.kind)?'<dt>Colour</dt><dd>'+opt('utTint2',(r.kind==='banner'?['Ivory','Crimson','Teal','Violet','Gold','Forest']:['Amber','Ice blue','Green','Red','Violet','Warm white']).map((k,i)=>[i,k]),r.tint)+'</dd>':'')+(['sign','hangingSign'].includes(r.kind)?'<dt>Sign text</dt><dd><textarea id="utSignText" maxlength="90" rows="3" style="width:100%;">'+esc(r.text)+'</textarea></dd>':'')+'</dl>'+button('Apply',()=>{try{const raw={};if($('utFacing2'))raw.dir=Number($('utFacing2').value);if($('utSpeed2'))raw.speed=Number($('utSpeed2').value);if($('utControl')){raw.control=$('utControl').value;raw.channel=Number($('utChannel2').value)}if($('utHinge2'))raw.hinge=!!Number($('utHinge2').value);if($('utTint2'))raw.tint=Number($('utTint2').value);if($('utSignText'))raw.text=$('utSignText').value.replaceAll('\r','');if(DEVICES[r.kind].solid&&!clearMechanism({...r,...raw}))return note('Mechanism obstructed. Move clear before changing its orientation.');net.edit(r.p,raw,read);checkpoint();play()}catch(e){note(e.message)}})+' '+back());
 }
 function configure(p){
  const r=net.get(p);if(!r)return note('No device at this location.');if(A.HOME_BEDS.has(r.kind))return openBed(r);if(A.PHYSICAL_KINDS.has(r.kind)){
   windowUI('utMaterialInfo',DEVICES[r.kind].name,()=>'<p>'+esc(info(r)).replaceAll('\n','<br>')+'</p>'+(r.kind==='tnt'?'<p>Channel <select id="utMaterialChannel">'+[0,1,2,3].map(i=>'<option '+(r.channel===i?'selected':'')+'>'+i+'</option>').join('')+'</select></p>'+button('Apply',()=>{net.edit(r.p,{channel:+$('utMaterialChannel').value},read);checkpoint();play()}):'')+button('Close',play));return;
  }if(A.RAILS.has(r.kind)){windowUI('utRailConfig',DEVICES[r.kind].name,()=>'<p>'+esc(info(r)).replaceAll('\n','<br>')+'</p><label>Preferred direction <select id="railDirection">'+DIR_NAMES.slice(0,4).map((n,i)=>'<option value="'+i+'" '+(r.dir===i?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label> <label>Channel <select id="railChannel">'+[0,1,2,3].map(i=>'<option '+(r.channel===i?'selected':'')+'>'+i+'</option>').join('')+'</select></label>'+button('Apply',()=>{net.edit(r.p,{dir:+$('railDirection').value,channel:+$('railChannel').value},read);checkpoint();play()})+back());return}if(r.kind==='cropBed')return UT04.open(r);if(A.ITEM_MACHINES.has(r.kind))return UT04.configureWindow(r);if(r.kind==='workbench'){CR01.openWorkbench(r.p);return}if(A.UTILITY.has(r.kind))return configureUtility(r);
  const opt=(id,rows,v)=>'<select id="'+id+'">'+rows.map(([k,n])=>'<option value="'+esc(k)+'" '+(k===v?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
  const num=(id,n,a,b)=>'<input id="'+id+'" type="number" min="'+a+'" max="'+b+'" step="1" value="'+n+'">';
  windowUI('aetherConfig',esc(DEVICES[r.kind].name),()=>'<p>'+esc(info(r)).replaceAll('\n','<br>')+'</p><dl class="keys"><dt>Channel</dt><dd>'+opt('uChan',[0,1,2,3].map(n=>[n,n]),r.channel)+'</dd>'+(A.directed.has(r.kind)||r.kind==='lever'?'<dt>Device direction</dt><dd>'+opt('uFacing',DIR_NAMES.map((n,i)=>[i,n]).slice(0,r.kind==='tripwire'?4:6),r.dir)+'</dd>':'')+(['repeater','button'].includes(r.kind)?'<dt>Delay (0.1 s ticks)</dt><dd>'+num('uDelay',r.delay,1,60)+'</dd>':'')+(['plate','weighted'].includes(r.kind)?'<dt>Weight threshold kg</dt><dd>'+num('uThreshold',r.threshold,1,1000)+'</dd>':'')+(r.kind==='source'?'<dt>Output (0–15)</dt><dd>'+num('uPower',r.sourceValue,0,15)+'</dd>':'')+(r.kind==='comparator'||r.kind==='gate'?'<dt>Operation</dt><dd>'+opt('uMode',(r.kind==='gate'?A.MODES:['compare','subtract']).map(k=>[k,k]),r.mode)+'</dd>':'')+(r.kind==='daylight'?'<dt>Light measured</dt><dd>'+opt('uLightMode',A.LIGHT_MODES.map((k,i)=>[k,['Sunlight','Total light','Artificial light','Red','Green','Blue'][i]]),r.lightMode)+'</dd><dt>Invert output</dt><dd><input id="uInverse" type="checkbox" '+(r.inverse?'checked':'')+'></dd>':'')+(r.kind==='vibration'?'<dt>Filter</dt><dd>'+opt('uFilter',[[0,'Any'],[1,'Footsteps'],[2,'Impacts'],[3,'Storm']],r.filter)+'</dd>':'')+'</dl>'+button('Apply',()=>{try{const raw={channel:Number($('uChan').value)};for(const [id,key] of [['uFacing','dir'],['uDelay','delay'],['uThreshold','threshold'],['uPower','sourceValue'],['uFilter','filter']])if($(id))raw[key]=Number($(id).value);if($('uMode'))raw.mode=$('uMode').value;if($('uInverse'))raw.inverse=$('uInverse').checked;if($('uLightMode'))raw.lightMode=$('uLightMode').value;net.edit(p,raw,read);if(r.kind==='daylight')daylightDirty.add(cellKey(p));checkpoint();play();}catch(e){note(e.message)}})+(r.kind==='lightning'&&mode()!=='normal'?button('Test storm pulse',()=>{stormEvent(r.p.map(n=>n+.5));play();note('Simulated storm event · no weather system yet.')}):'')+' '+back());
 }
 // Demo-only landscaped exclusion. Keep old demo coordinates and saved
 // devices intact, but do not render/target procedural vegetation through
 // raised masonry courts (the botanical source may be metres below them).
 function labClearance(x,z,margin=5){
  if(mode()!=='demo'||!lab)return false;
  const dx=x-labOrigin[0],dz=z-labOrigin[2],end=productionLab?157:itemLab?126:machineLab?101:utilityLab?67:40;
  return dx>=-3-margin&&dx<end+1+margin&&dz>=-3-margin&&dz<(machineLab?26:25)+margin||UT06.demoFlag()&&dx>=-3-margin&&dx<41+margin&&dz>=26-margin&&dz<57+margin||physicalLab&&dx>=-3-margin&&dx<41+margin&&dz>=57-margin&&dz<89+margin||homeLab&&dx>=-3-margin&&dx<41+margin&&dz>=89-margin&&dz<121+margin||lightingLab&&dx>=-3-margin&&dx<41+margin&&dz>=121-margin&&dz<153+margin||dynamicLab&&dx>=-3-margin&&dx<41+margin&&dz>=153-margin&&dz<185+margin||AG.lab()&&dx>=-3-margin&&dx<41+margin&&dz>=185-margin&&dz<217+margin||AG.orchard()&&dx>=-3-margin&&dx<41+margin&&dz>=217-margin&&dz<249+margin||AG.botanical()&&dx>=-3-margin&&dx<41+margin&&dz>=249-margin&&dz<281+margin||AG.aqua()&&dx>=-3-margin&&dx<41+margin&&dz>=281-margin&&dz<313+margin||AH.lab()&&dx>=-3-margin&&dx<41+margin&&dz>=313-margin&&dz<351+margin||AG.exotic()&&dx>=-3-margin&&dx<41+margin&&dz>=351-margin&&dz<393+margin||AG.automation()&&dx>=-3-margin&&dx<41+margin&&dz>=386-margin&&dz<420+margin
 }
 // Future courts branch south from the sea-side original circuit court.
 // Use this reserved origin for UT06 onward, instead of increasing +X
 // toward the wooded Kestrel Island. Always inspect clearance before building.
 const nextLabOrigin=Object.freeze([labOrigin[0],labOrigin[1],labOrigin[2]+32]);
 function installLab(){
  if(lab)return true;if(mode()!=='demo'||!hasEngine())return false;
  const [X,Y,Z]=labOrigin,writes=[],defs=[],occupied=new Set(),put=(x,y,z,kind,config={})=>{const p=[X+x,Y+y,Z+z],k=cellKey(p);if(occupied.has(k))throw Error('Lab overlap '+k);occupied.add(k);defs.push([p,kind,config]);writes.push([...p,markerId(kind)])};
  // Open masonry courtyard on a sea-side raised platform. All writes checked
  // before admission so a legacy build at that coordinate is never overwritten.
  for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)writes.push([X+x,Y-1,Z+z,(x%8===0||z%4===0)?11:15]);
  const row=(x,z,list)=>list.forEach((n,i)=>Array.isArray(n)?put(x+i,0,z,n[0],n[1]):put(x+i,0,z,n));
  row(0,3,['lever','wire','wire','wire','wire','wire','lamp']);
  row(0,7,['lever',['torch',{dir:0}],'wire','lamp']);
  row(0,11,['lever','wire',['repeater',{delay:8,dir:0}],'wire','lamp']);
  put(2,0,12,'repeater',{dir:3});put(2,0,13,'lever');
  row(0,15,[['source',{sourceValue:12}],['comparator',{dir:0}],'wire','lamp']);
  put(1,0,16,'source',{sourceValue:5});
  row(0,19,['lever',['gate',{dir:0,mode:'AND'}],'wire','lamp']);put(1,0,20,'lever');
  row(18,3,['plate','wire','lamp']);row(23,3,[['weighted',{threshold:160}],'wire','lamp']);
  row(18,7,[['observer',{dir:0}],'wire','lamp']); // rear cell X+17 empty, actual edit watches it
  row(18,11,['daylight','wire','lamp']);row(23,11,[['button',{delay:15}],'wire','lamp']);
  put(18,0,15,'tripwire',{dir:0});put(25,0,15,'tripwire',{dir:1});put(18,0,14,'lamp');put(25,0,14,'lamp');
  put(20,0,19,'target');put(21,0,19,'wire');put(22,0,19,'lamp');put(25,0,19,'vibration');put(26,0,19,'lamp');put(29,0,19,'lightning');put(30,0,19,'lamp');
  // Elevated source feeding a vertical cable stack, a genuinely 3D example.
  put(31,0,3,'source');put(31,1,3,'wire',{mount:0});put(31,2,3,'wire',{mount:0});put(31,3,3,'lamp',{mount:0});
  for(let y=0;y<4;y++)writes.push([X+32,Y+y,Z+3,11]);
  // Native floor and corner posts; posts draw as shape-aware columns.
  const post=MaxxiaEngine.registry.compose('masonry','pillar',0).id;
  for(const [x,z] of [[-3,-3],[40,-3],[-3,24],[40,24]])for(let y=0;y<3;y++)writes.push([X+x,Y+y,Z+z,post]);
  for(const [x,y,z,id] of writes)if(read([x,y,z])!==0){note('Lab site contains existing blocks; preserved. Build anywhere via F2.');return false}
  const next=new Network(net.save());
  try{for(const [p,k,c] of defs)next.place(p,k,c,read);if(!commit(writes))return false;net=next;refreshDaylightIndex();lab=true;checkpoint();return true}catch(e){note(e.message);return false}
 }
 function upgradeOldLab(){if(!lab)return;const [X,Y,Z]=labOrigin;
  const a=net.get([X+31,Y+1,Z+3]),b=net.get([X+31,Y+2,Z+3]),c=net.get([X+31,Y+3,Z+3]);
  if(a?.kind!=='wire'||b?.kind!=='wire'||c?.kind!=='lamp'||a.mount!==5||b.mount!==5||c.mount!==5||net.get([X+31,Y,Z+3])?.kind!=='source')return;
  const writes=Array.from({length:4},(_,y)=>[X+32,Y+y,Z+3,11]);if(writes.some(row=>read(row.slice(0,3))!==0))return;
  if(commit(writes)){for(const r of [a,b,c])net.edit(r.p,{mount:0},read);checkpoint();}
 }
 function installUtilityLab(){
  if(utilityLab)return true;if(mode()!=='demo'||!lab||!hasEngine())return false;
  const [X,Y,Z]=labOrigin,writes=new Map(),defs=[],putBlock=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z],k=cellKey(p);if(writes.has(k))throw Error('UT02 annex overlap '+k);writes.set(k,[...p,id])};
  const put=(x,y,z,kind,config={})=>{const p=[X+x,Y+y,Z+z],r={p,kind,value:0};for(const m of A.markersOf(r))putBlock(m[0]-X,m[1]-Y,m[2]-Z,m[3]);defs.push([p,kind,config])};
  try{
   // Extension connects seamlessly to the original courtyard, without replacing its floor.
   const holes=new Set();for(const x of [45,51])for(const [dx,dz] of [[0,0],[0,1],[1,1],[2,1]])holes.add([x+dx,11+dz].join(','));
   for(let x=41;x<=67;x++)for(let z=-3;z<=24;z++)if(!holes.has([x,z].join(',')))putBlock(x,-1,z,x%4===0||z%4===0?11:15);
   const sign=(x,z,text)=>put(x,0,z,'sign',{dir:3,text});
   const doorway=(x,kind,span)=>{put(x,0,4,kind,{dir:2});for(const dx of [-2,-1,1,2])for(let y=0;y<span;y++)putBlock(x+dx,y,4,11)};
   const power=(x,z,kind,dist=4)=>{put(x,0,z,'lever');for(let d=1;d<dist;d++)put(x,0,z+d,'wire');};
   doorway(45,'wooddoor',2);sign(43,2,'OAK DOOR\nE TO OPEN');
   doorway(51,'irondoor',2);power(51,0,'irondoor');sign(49,2,'IRON DOOR\nUSE LEVER');
   doorway(59,'portcullis',4);power(59,0,'portcullis');sign(57,2,'PORTCULLIS\nUSE LEVER');
   const slab=MaxxiaEngine.registry.compose('masonry','slab',0).id;
   for(const [x,kind] of [[45,'trapdoor'],[51,'irontrap']]){
    putBlock(x-1,0,11,11);
    put(x,0,11,kind,{mount:1,dir:0});putBlock(x,-2,11,slab);putBlock(x,-2,12,slab);putBlock(x+1,-2,12,11);putBlock(x+2,-1,12,slab);
   }
   sign(43,9,'OAK HATCH\nE TO OPEN');sign(49,9,'IRON HATCH\nUSE LEVER');
   put(51,0,8,'lever');put(51,0,9,'wire');put(51,0,10,'wire');
   for(let x=56;x<=64;x++){if(x===60)put(x,0,10,'fencegate',{dir:2});else put(x,0,10,'fence');put(x,0,16,'ironfence');}
   for(let z=11;z<=15;z++){put(56,0,z,'fence');put(64,0,z,'ironfence');}
   sign(57,8,'FENCED YARD\nE ON GATE');put(60,0,8,'lever');put(60,0,9,'wire');
   sign(42,18,'LANTERNS\nF2 COLOUR');put(43,0,20,'lever');put(44,0,20,'wire');put(45,0,20,'lantern');put(47,0,20,'lantern',{tint:1});put(49,0,20,'lantern',{tint:4});
   sign(52,18,'BRONZE BELL\nE OR SIGNAL');put(51,0,20,'lever');put(52,0,20,'wire');put(53,0,20,'bell');
   for(const m of writes.values())if(read(m.slice(0,3))!==0){note('Utility court site contains existing blocks; they were preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;geometryEpoch++;refreshDaylightIndex();utilityLab=true;checkpoint();return true;
  }catch(e){note('Utility court: '+e.message);console.warn('UT02 court',e);return false}
 }
 function installMachineLab(){
  if(machineLab)return true;if(mode()!=='demo'||!utilityLab)return false;const [X,Y,Z]=labOrigin,writes=new Map(),defs=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z],k=cellKey(p);if(writes.has(k))throw Error('Machine court overlap '+k);writes.set(k,[...p,id])};
  const put=(x,y,z,kind,config={})=>{const p=[X+x,Y+y,Z+z],r={p,kind,value:0,...config};for(const m of A.markersOf(r))block(m[0]-X,m[1]-Y,m[2]-Z,m[3]);defs.push([p,kind,config])};
  try{
   const holes=(x,z)=>x>=74&&x<=78&&z>=16&&z<=17||x>=74&&x<=76&&z>=22&&z<=23;
   for(let x=68;x<=101;x++)for(let z=-3;z<=25;z++)if(!holes(x,z))block(x,-1,z,x%4===0||z%4===0?11:15);
   const slab=MaxxiaEngine.registry.compose('masonry','slab',0).id;
   for(let x=74;x<=78;x++)for(let z=16;z<=17;z++)block(x,-2,z,z===16?11:slab);
   for(let x=74;x<=76;x++)for(let z=22;z<=23;z++)block(x,-2,z,z===22?11:slab);
   const sign=(x,z,text)=>put(x,0,z,'sign',{dir:3,text});
   sign(69,2,'PISTON PUSH\nE ON LEVER');put(70,0,4,'lever');put(71,0,4,'wire');put(72,0,4,'piston',{dir:0});
   for(let x=73;x<=75;x++)block(x,0,4,x===74?14:11);
   sign(69,8,'STICKY PISTON\nGREEN ADHESIVE');for(let x=70;x<=72;x++)block(x,0,10,11);put(70,1,10,'lever');put(71,1,10,'wire');put(72,1,10,'stickyPiston',{dir:0});
   block(73,1,10,A.STICKY_IDS.slime);block(73,2,10,11);block(74,1,10,14);block(73,1,11,A.STICKY_IDS.honey);
   sign(69,14,'MOVING SHUTTLE\nE ON DECK');put(70,0,16,'platform',{dir:0,travel:8,speed:2});put(69,0,16,'lever');
   sign(69,20,'SLIDING BRIDGE\nE OR LEVER');put(70,0,22,'bridge',{dir:0,travel:3,speed:2});put(69,0,22,'lever');
   sign(84,6,'AETHER LIFT\nE ON DECK');put(85,0,8,'elevator',{dir:4,heading:0,travel:6,speed:2});put(84,0,8,'lever');
   for(let x=88;x<=91;x++)for(let z=8;z<=9;z++)block(x,5,z,11);
   for(let y=0;y<5;y++)for(const z of [8,9])block(91,y,z,11);const pillar=MaxxiaEngine.registry.compose('masonry','pillar',0).id;for(const x of [86,88])for(let y=0;y<6;y++)block(x,y,7,pillar);
   put(89,6,8,'sign',{dir:0,text:'UPPER DOCK\nRIDE BACK DOWN'});
   for(const m of writes.values())if(read(m.slice(0,3))!==0){note('Machine court site contains existing blocks; they were preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;geometryEpoch++;motionRevision++;refreshDaylightIndex();refreshMoving();machineLab=true;checkpoint();return true;
  }catch(e){console.warn('UT03 machine court',e);note(e.message);return false}
 }
 function installItemLab(){
  if(itemLab)return true;if(mode()!=='demo'||!machineLab)return false;const [X,Y,Z]=labOrigin,writes=new Map(),defs=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z],k=cellKey(p);if(writes.has(k))throw Error('Item court overlap '+k);writes.set(k,[...p,id])};
  const put=(x,y,z,kind,config={})=>{const p=[X+x,Y+y,Z+z];for(const m of A.markersOf({p,kind,value:0,...config}))block(m[0]-X,m[1]-Y,m[2]-Z,m[3]);defs.push([p,kind,config]);return p};
  try{
   for(let x=102;x<=126;x++)for(let z=-3;z<=25;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
   put(103,0,2,'sign',{dir:3,text:'ITEM WORKSHOP\nE TO INSPECT'});
   block(104,0,5,11);const h=put(104,1,5,'hopper',{dir:0}),input=put(104,2,5,'storage'),outHop=put(105,0,5,'hopper',{dir:0}),crafter=put(105,1,5,'autocrafter',{dir:0}),output=put(106,0,5,'storage');
   block(105,0,4,11);put(105,1,4,'button',{delay:5});put(107,0,7,'sign',{dir:3,text:'TIMBER TO PLANKS\nPULSE BUTTON'});
   const drop=put(105,0,15,'dropper',{dir:0});put(104,0,15,'button',{delay:5});put(106,0,15,'storage');
   const dispense=put(113,0,15,'dispenser',{dir:0});put(112,0,15,'button',{delay:5});put(111,0,13,'sign',{dir:3,text:'BLOCK DISPENSER\nPULSE BUTTON'});
   put(105,0,19,'dropper',{dir:0});put(104,0,19,'button',{delay:5});put(103,0,17,'sign',{dir:3,text:'LOOSE EJECTION\nPACKETS AND ITEMS'});
   for(const m of writes.values())if(read(m.slice(0,3))!==0){note('Item workshop site occupied; preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;geometryEpoch++;itemLab=true;refreshDaylightIndex();refreshMoving();
   UT04.seedDemo([[net.get(input),{13:24}],[net.get(crafter),{},'planks'],[net.get(drop),{14:8},null,[['MX-CR02-iron',3]]],[net.get(dispense),{11:12}],[net.get([X+105,Y,Z+19]),{14:4}]]);
   checkpoint();return true;
  }catch(e){console.warn('UT04 court',e);note(e.message);return false}
 }
 function installProductionLab(){
  if(productionLab)return true;if(mode()!=='demo'||!itemLab)return false;const [X,Y,Z]=labOrigin,writes=new Map(),defs=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z],k=cellKey(p);if(writes.has(k))throw Error('Production court overlap '+k);writes.set(k,[...p,id])};
  const put=(x,y,z,kind,config={})=>{const p=[X+x,Y+y,Z+z];for(const m of A.markersOf({p,kind,value:0,...config}))block(m[0]-X,m[1]-Y,m[2]-Z,m[3]);defs.push([p,kind,config]);return p};
  try{
   for(let x=127;x<=157;x++)for(let z=-3;z<=25;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
   const seeds=[];
   for(const [x,kind,recipe,items,sign] of [
     [130,'furnace','billet-iron',[['MX-I071',8],['MX-CR02-charcoal',3]],'FURNACE / KILN\\nORE + FUEL'],
     [136,'anvil','iron-plate',[['MX-CR02-iron',8]],'SMITHING ANVIL\\nIRON TO PLATES'],
     [142,'loom','spin-thread',[['MX-CR02-fiber',8]],'WEAVING LOOM\\nFIBRE TO THREAD'],
     [148,'mill','ut05-flour',[['AL-F01-01',8]],'GRINDING MILL\\nWHEAT TO FLOUR'],
     [154,'composter','ut05-compost',[['MX-I009',8],['MX-ME45-straw',4]],'COMPOST BIN\\nORGANIC MATTER']
   ]){
    const p=put(x,0,5,kind,{dir:2});put(x-1,0,5,'lever');put(x+1,0,5,'storage');put(x-1,0,2,'sign',{dir:3,text:sign});seeds.push([p,{},recipe,items]);
   }
   // Output hopper and receiver on a separate elevated furnace installation.
   const h=put(132,0,13,'hopper',{dir:0}),f=put(132,1,13,'furnace',{dir:2}),out=put(133,0,13,'storage');
   block(131,0,13,11);put(131,1,13,'lever');put(130,0,10,'sign',{dir:3,text:'AUTO FURNACE\\nHOPPER OUTPUT'});seeds.push([f,{},'billet-copper',[['MX-I072',6],['MX-CR02-charcoal',3]]]);
   for(const m of writes.values())if(read(m.slice(0,3))!==0){note('Production court site is occupied; preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;geometryEpoch++;productionLab=true;refreshDaylightIndex();refreshMoving();
   if(!UT04.seedDemo(seeds.map(([p,stock,recipe,items])=>[net.get(p),stock,recipe,items])))throw Error('Production station seed inventory failed');checkpoint();return true;
  }catch(e){console.warn('UT05 court',e);note(e.message);return false}
 }
 function installRailLab(){
  if(UT06.demoFlag())return true;if(mode()!=='demo'||!lab)return false;
  const [X,Y,Z]=nextLabOrigin,writes=new Map(),defs=[],powerLevers=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z],k=cellKey(p);if(writes.has(k))throw Error('Rail yard overlap '+k);writes.set(k,[...p,id])};
  const put=(x,y,z,kind,config={})=>{const p=[X+x,Y+y,Z+z];block(x,y,z,markerId(kind));defs.push([p,kind,config]);return p};
  try{
   for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
   // Five-metre-wide walkway joins the old circuit court without touching the island.
   for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
   for(let x=3;x<=24;x++)for(const z of [3,14]){
    const kind=z===3&&x===13?'detectorRail':x>=7&&x<=10||x>=17&&x<=20?'poweredRail':'rail';put(x,0,z,kind,{dir:z===3?0:1});
    if(kind==='poweredRail'&&(x===7||x===17))powerLevers.push(put(x,0,z===3?2:15,'lever'));
   }
   for(let z=4;z<14;z++)for(const x of [3,24]){const kind=z>=6&&z<=9?'poweredRail':'rail';put(x,0,z,kind,{dir:x===24?2:3});if(kind==='poweredRail'&&z===6)powerLevers.push(put(x===3?2:25,0,z,'lever'))}
   put(13,0,4,'lamp');put(10,0,1,'sign',{dir:3,text:'RAIL LOOP\nE BOARD CART\nW GO S BRAKE'});
   put(2,0,1,'sign',{dir:3,text:'DETECTOR LAMP\nWATCH CARTS PASS'});
   // Straight ascending/descending demonstration, with independent power lever.
   for(let x=4;x<=13;x++){const h=x>=8&&x<=11?1:0;if(h)block(x,0,20,x===8?MaxxiaEngine.registry.compose('masonry','ramp',0).id:x===11?MaxxiaEngine.registry.compose('masonry','ramp',2).id:11);put(x,h,20,x===5?'poweredRail':'rail',{dir:0})}
   put(5,0,19,'lever');put(3,0,18,'sign',{dir:3,text:'GRADE TEST\nW PUSH / S REVERSE'});
   // Open shaft gives an unobstructed climb to the adjacent roof landing.
   for(let y=0;y<5;y++)put(32,y,8,'scaffold',{dir:0,mount:5});
   for(let x=33;x<=36;x++)for(let z=7;z<=9;z++)block(x,4,z,14);
   for(let y=0;y<4;y++)block(36,y,8,13);
   put(31,0,6,'sign',{dir:3,text:'SCAFFOLD\nE ENTER\nW UP S DOWN'});
   for(const m of writes.values())if(read(m.slice(0,3))!==0){note('Rail yard site is occupied; existing structures preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;geometryEpoch++;refreshDaylightIndex();refreshMoving();UT06.demoFlag(true);for(const p of powerLevers)net.use(p);
   UT06.spawn([X+6,Y,Z+3],0,true);UT06.spawn([X+19,Y,Z+14],1,true);UT06.spawn([X+5,Y,Z+20],0,true);checkpoint();return true
  }catch(e){console.warn('UT06 railway court',e);note(e.message);return false}
 }
 function installPhysicalLab(){
  if(physicalLab)return true;if(mode()!=='demo'||!lab||!installRailLab())return false;
  const [X,Y,Z]=physicalOrigin,writes=new Map(),defs=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(cellKey(p),[...p,id])};
  const put=(x,y,z,k,c={})=>{block(x,y,z,markerId(k));defs.push([[X+x,Y+y,Z+z],k,c]);};
  try{
   // Separate southward deck. New construction does not intersect the trees.
   for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
   for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
   // TNT is a disposable raised test wall on a reinforced bed.
   for(let x=2;x<=10;x++)for(let z=3;z<=9;z++)block(x,-1,z,23);
   for(let z=5;z<=7;z++)for(let y=0;y<=2;y++)block(7,y,z,11);
   put(6,0,6,'tnt');put(5,0,6,'tnt');put(4,0,6,'wire');put(3,0,6,'lever');
   put(1,0,2,'sign',{dir:3,text:'TNT WALL TEST\nE OR LEVER\nSTAND CLEAR'});
   // Bouncing drop pad, with stairs for repeated climbs.
   for(let x=15;x<=18;x++)for(let z=4;z<=7;z++)block(x,0,z,A.STICKY_IDS.slime);
   for(let x=12;x<=17;x++)for(let y=0;y<=x-12;y++)block(x,y,3,11);
   for(let x=17;x<=18;x++)block(x,5,4,11);
   for(let y=0;y<5;y++)block(20,y,6,A.STICKY_IDS.honey);
   put(13,0,1,'sign',{dir:3,text:'SLIME LANDING\nHONEY WALL'});
   for(let x=25;x<=34;x++)for(let z=3;z<=5;z++)block(x,0,z,22);
   put(24,0,1,'sign',{dir:3,text:'ICE RUNWAY\nLET GO OF W'});
   for(let x=25;x<=28;x++)for(let z=9;z<=10;z++)put(x,0,z,'web');
   for(let x=30;x<=33;x++)for(let z=9;z<=10;z++)put(x,0,z,'powderSnow');
   put(24,0,8,'sign',{dir:3,text:'WEB / POWDER SNOW\nWALK THROUGH'});
   // Closed sponge pool: flow does not escape, no sponge touching it until player places one.
   for(let x=2;x<=8;x++)for(let z=15;z<=20;z++)if(x===2||x===8||z===15||z===20)block(x,0,z,11);else block(x,0,z,6800);
   put(1,0,14,'sign',{dir:3,text:'SPONGE BASIN\nPLACE SPONGE\nDRY IN FURNACE'});
   put(9,0,19,'wetSponge');put(10,0,19,'furnace');
   // Two actual contained water columns, ascending + descending.
   for(const [cx,k] of [[15,'soulSand'],[20,'magma']]){
    put(cx,0,17,k);for(let y=1;y<=5;y++){block(cx,y,17,6800);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])block(cx+dx,y,17+dz,20);}
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])block(cx+dx,0,17+dz,11);
    // Stepped rim allows entry from the top.
    for(let i=0;i<5;i++)for(let y=0;y<=i;y++)block(cx-2,y,12+i,11);
    block(cx-2,5,17,11);
   }
   put(13,0,13,'sign',{dir:3,text:'BUBBLE COLUMNS\nSOUL SAND UP\nMAGMA DOWN'});
   for(let x=25;x<=29;x++)put(x,0,18,'dripstone',{mount:5});
   for(let x=30;x<=34;x++){for(let y=0;y<5;y++)block(x,y,21,11);block(x,5,20,11);put(x,4,20,'dripstone',{mount:4});}
   for(let y=0;y<=4;y++)block(37,y,19,11);put(37,5,19,'fallingRock',{mount:5});
   for(let x=35;x<=37;x++)put(x,0,13,'magma');
   put(25,0,15,'sign',{dir:3,text:'DRIPSTONE / ROCK\nREMOVE SUPPORT'});
   for(const m of writes.values())if(read(m.slice(0,3))!==0){note('Physical materials yard occupied; existing structures preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;physicalLab=true;geometryEpoch++;refreshDaylightIndex();refreshMoving();checkpoint();return true
  }catch(e){console.warn('UT07A materials court',e);note(e.message);return false}
 }
 function installHomeLab(){
  if(homeLab)return true;if(mode()!=='demo'||!lab||!installPhysicalLab())return false;
  const [X,Y,Z]=homeOrigin,writes=new Map(),defs=[],seed=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(cellKey(p),[...p,id]);};
  const put=(x,y,z,kind,c={},items=null)=>{const p=[X+x,Y+y,Z+z],r={p,kind,dir:c.dir??2,mount:c.mount??5,value:0,...c};
   for(const row of A.markersOf(r))writes.set(cellKey(row.slice(0,3)),row);defs.push([p,kind,c]);if(items)seed.push([p,items]);return p;};
  try{
   for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
   for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
   // Hearth house: visible low-pitched roof and open access to the displays.
   for(let x=0;x<=13;x++)for(let z=2;z<=13;z++)block(x,-1,z,14);
   for(let x=0;x<=13;x++)for(let y=0;y<3;y++)block(x,y,2,11);
   for(let z=3;z<=13;z++)for(let y=0;y<3;y++){block(0,y,z,11);if(z<10||z>11)block(13,y,z,11);}
   for(let x=0;x<=13;x++)for(let z=2;z<=13;z++)block(x,3,z,14);
   put(2,0,4,'bed',{dir:2,tint:1});put(4,0,4,'bedroll',{dir:2,tint:2});
   put(1,1,5,'walltorch',{mount:1,dir:2});put(6,0,5,'campfire');put(8,0,5,'cookingFire',{},[['MX-UT05-flour',2],['MX-CR02-charcoal',2]]);
   put(11,0,4,'barrel',{},[['MX-UT05-bread',2]]);
   put(2,0,9,'bookcase',{dir:2},[['MX-B001',1],['MX-B002',1],['MX-B003',1]]);
   put(5,0,9,'lectern',{dir:2},[['MX-B001',1]]);
   put(8,0,9,'armorStand',{dir:2},[['MX-D-ironhelm',1],['MX-D-ironcuirass',1],['MX-D-irongreaves',1],['MX-D-ironboots',1],['MX-D-sword',1]]);
   put(12,1,8,'itemFrame',{mount:0,dir:2},[['MX-D-knife',1]]);
   put(12,1,5,'banner',{mount:0,dir:2,tint:3});
   put(10,2,12,'hangingSign',{mount:4,dir:2,text:'HEARTH & HOME\nE TO USE'});
   block(10,0,9,14);put(10,1,9,'foodPlatter',{dir:2},[['MX-UT05-bread',1],['MX-UT07B-tart',1],['MX-UT07B-stew',1]]);
   block(11,0,9,14);put(11,1,9,'candle');
   put(15,0,2,'sign',{dir:3,text:'MINIATURE GARDENS\nDRAG PLANTS INTO POTS'});
   const ids=H.GROWABLE_IDS.filter(id=>CAT.templates[id]),provinces=[...new Set(ids.map(id=>H.growthDefinitions[id].province))].filter(Boolean),selected=[];
   for(const prov of provinces.slice(0,12)){
    const candidates=ids.filter(id=>H.growthDefinitions[id].province===prov),m=candidates.find(id=>H.growthDefinitions[id].master==='R09'),p=candidates.find(id=>['R03','R02','R05','R07','R01'].includes(H.growthDefinitions[id].master));
    if(p)selected.push(p);if(m)selected.push(m);
   }
   for(let j=0;j<12;j++){const xx=17+j%6*3,zz=5+Math.floor(j/6)*5,k=selected[j%selected.length];put(xx,0,zz,'flowerpot',{},[[k,1]])}
   for(let j=0;j<8;j++){const xx=17+j%4*4,zz=15+Math.floor(j/4)*4;put(xx,0,zz,'planter',{},Array.from({length:3},(_,i)=>[selected[(j*3+i+3)%selected.length],1]))}
   put(1,0,16,'sign',{dir:3,text:'BED / BEDROLL\nE REST OR BIND'});
   put(7,0,16,'sign',{dir:3,text:'FOOD & FIRE\nDRAG TO PLATTER'});
   for(const m of writes.values())if(read(m.slice(0,3))!==0){note('Hearth yard site occupied; existing construction preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;homeLab=true;geometryEpoch++;refreshDaylightIndex();refreshMoving();
   const items=seed.map(([p,a])=>[net.get(p),{},null,a.filter(([id])=>CAT.templates[id])]);
   if(!UT04.seedDemo(items))console.warn('UT07B demo contents could not be seeded');
   for(const r of net.nearby([X+7,Y,Z+7],20))if(A.HOME_LIGHTS.has(r.kind))net.use(r.p);
   checkpoint();return true;
  }catch(e){console.warn('Hearth yard',e);note(e.message);return false;}
 }
 // LT02: independent southern gallery, no old demo edits overwritten.
 function installLightingLab(){
  if(lightingLab)return true;if(mode()!=='demo'||!installHomeLab())return false;
  const [X,Y,Z]=lightingOrigin,writes=new Map(),defs=[],lit=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(cellKey(p),[...p,id])};
  const put=(x,y,z,kind,c={},on=false)=>{c={dir:2,mount:5,...c};const p=[X+x,Y+y,Z+z],r={p,kind,dir:c.dir??2,mount:c.mount??5,value:0,...c};for(const a of A.markersOf(r))writes.set(cellKey(a.slice(0,3)),a);defs.push([p,kind,c]);if(on)lit.push(p);};
  try{
   for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
   for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
   // Open-front white gallery: opposing independent red / blue sources.
   for(let x=0;x<=22;x++)for(let z=2;z<=13;z++)block(x,-1,z,12);
   for(let x=0;x<=22;x++)for(let y=0;y<4;y++)block(x,y,2,12);
   for(const x of [0,22])for(let z=3;z<=13;z++)for(let y=0;y<4;y++)block(x,y,z,12);
   for(let x=0;x<=22;x++)for(let z=2;z<=13;z++)block(x,4,z,14);
   const pillar=MaxxiaEngine.registry.states.find(r=>r.shape==='pillar'&&r.baseId===11)?.id??11;
   for(const x of [7,15])for(let y=0;y<4;y++)block(x,y,13,pillar);
   for(const [x,tint] of [[5,3],[17,1]]){block(x,0,4,12);put(x,1,4,'lantern',{tint},true);put(x,0,9,'bedroll',{tint:tint===3?1:2});}
   // Pale exterior display surfaces stay visibly colored at midday.
   for(let x=1;x<=21;x++)for(let y=0;y<3;y++)block(x,y,23,12);
   for(const [x,tint] of [[5,3],[17,1]]){block(x,0,20,12);put(x,1,20,'lantern',{tint},true)}
   put(1,0,15,'sign',{dir:0,text:'RED AND BLUE\nE TO TOGGLE'});put(2,0,18,'sign',{dir:0,text:'DAYLIGHT TEST\nCOLOUR REMAINS'});
   // A warm alcove and a separate crystalline chamber, with a solid
   // partition between them so the color cannot cross the wall directly.
   for(let x=25;x<=38;x++)for(let z=2;z<=13;z++)block(x,-1,z,12);
   for(let x=25;x<=38;x++)for(let y=0;y<4;y++)block(x,y,2,12);
   for(const x of [25,31,38])for(let z=2;z<=13;z++)for(let y=0;y<4;y++)block(x,y,z,12);
   for(let x=25;x<=38;x++)for(let z=2;z<=13;z++)block(x,4,z,14);
   put(28,0,6,'campfire',{},true);put(26,1,4,'walltorch',{mount:1,dir:2},true);put(29,0,9,'candle',{},true);
   const crystal=MaxxiaEngine.lightCrystalId();block(35,0,5,12);for(const [x,y,z] of [[33,0,5],[35,1,5],[36,0,6]])block(x,y,z,crystal);
   put(26,0,15,'sign',{dir:0,text:'WARM HEARTH'});put(33,0,15,'sign',{dir:0,text:'CRYSTAL LIGHT'});
   for(const r of writes.values())if(read(r.slice(0,3))!==0){note('Lighting gallery site occupied; existing construction preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;lightingLab=true;geometryEpoch++;refreshDaylightIndex();refreshMoving();
   for(const p of lit)net.use(p);
   checkpoint();return true;
  }catch(e){console.warn('Lighting gallery',e);note(e.message);return false}
 }
 function installDynamicLab(){
  if(dynamicLab)return true;if(mode()!=='demo'||!installLightingLab())return false;
  const [X,Y,Z]=dynamicOrigin,writes=new Map(),defs=[],seeds=[],lit=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(cellKey(p),[...p,id])};
  const put=(x,y,z,kind,c={},on=false,items=null)=>{c={dir:2,mount:5,...c};const p=[X+x,Y+y,Z+z],r={p,kind,value:0,...c};for(const a of A.markersOf(r))writes.set(cellKey(a.slice(0,3)),a);defs.push([p,kind,c]);if(on)lit.push(p);if(items)seeds.push([p,items]);};
  try{
   for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
   for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
   // Open-air crop and analog solar reading. Separate from decorative pots.
   put(3,0,5,'cropBed',{},false,[['AL-F01-01',1]]);put(5,0,5,'daylight',{lightMode:'sun'});put(6,0,5,'lamp');
   put(1,0,8,'sign',{dir:0,text:'WHEAT NEEDS LIGHT\nE HARVEST'});
   // Light-dependent cultivars beneath a roof; open front for inspection.
   for(let x=10;x<=23;x++)for(let z=2;z<=12;z++)block(x,3,z,14);
   for(let x=10;x<=23;x++)for(let y=0;y<3;y++)block(x,y,2,12);
   for(const x of [10,17,23])for(let z=2;z<=12;z++)for(let y=0;y<3;y++)if(!(x===17&&z===6&&y<2))block(x,y,z,12);
   put(17,0,6,'wooddoor',{dir:0});
   block(13,0,4,12);put(13,1,4,'lantern',{tint:5},true);put(14,0,6,'cropBed',{},false,[['AL-F01-01',1]]);
   put(18,0,6,'daylight',{lightMode:'artificial'});put(19,0,6,'lamp');
   put(21,0,5,'cropBed',{},false,[['AL-F01-03',1]]);
   put(10,0,14,'sign',{dir:0,text:'LAMP GROWS WHEAT'});put(18,0,14,'sign',{dir:0,text:'DOOR BLOCKS LIGHT\nPLUMCAP LIKES SHADE'});
   // A sticky piston moves an actual opaque roof block across a skylight.
   // The light sensor sits beneath the shaft, with an indicator next to it.
   for(let x=27;x<=35;x++)for(let z=2;z<=11;z++)block(x,3,z,12);
   for(let x=27;x<=35;x++)for(let y=0;y<3;y++)block(x,y,2,12);
   for(const x of [27,35])for(let z=2;z<=11;z++)for(let y=0;y<3;y++)block(x,y,z,12);
   // Open aperture at x=32, z=5; piston and moving block sit on the roof itself.
   writes.delete(cellKey([X+32,Y+3,Z+5]));writes.delete(cellKey([X+30,Y+3,Z+5]));
   put(30,3,5,'stickyPiston',{dir:0});put(29,4,5,'lever',{dir:0}); // separate lever to demonstrate manually; wire down edge
   writes.delete(cellKey([X+31,Y+3,Z+5]));block(31,3,5,11);
   put(32,0,5,'daylight',{lightMode:'sun'});put(33,0,5,'lamp');put(27,0,14,'sign',{dir:0,text:'SKYLIGHT PISTON\nTRY MOVING BLOCK'});
   // Powered lever adjoining piston at its height, supported from below.
   writes.delete(cellKey([X+29,Y+3,Z+5]));block(29,2,5,12);put(29,3,5,'lever',{dir:0});
   // The adjoining lever already occupies the cell at y=3; remove the
   // temporary elevated lever (its marker and definition).
   const redundant=[X+29,Y+4,Z+5];writes.delete(cellKey(redundant));const j=defs.findIndex(d=>cellKey(d[0])===cellKey(redundant));if(j>=0)defs.splice(j,1);
   for(const r of writes.values())if(read(r.slice(0,3))!==0){note('Dynamic light yard occupied; existing construction preserved.');return false}
   const next=new Network(net.save());for(const [p,k,c] of defs)next.place(p,k,c,read);
   if(!commit([...writes.values()]))return false;net=next;dynamicLab=true;geometryEpoch++;refreshDaylightIndex();refreshMoving();
   for(const p of lit)net.use(p);
   if(!UT04.seedDemo(seeds.map(([p,a])=>[net.get(p),{},null,a])))console.warn('Crop demonstration inventory could not be seeded');
   checkpoint();return true;
  }catch(e){console.warn('Dynamic lighting yard',e);note(e.message);return false}
 }
 function visitDynamicLab(){if(mode()!=='demo'||!installLab()||!installDynamicLab())return false;if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return false}
  const [x,y,z]=dynamicOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+7.5,y,z+10.5],-Math.PI/2,-.12);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Dynamic lighting yard','Light sensors · growing crops · moving shadows');return true;
 }
 function visitLightingLab(){
  if(mode()!=='demo'||!installLab()||!installLightingLab())return false;if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return false;}
  const [x,y,z]=lightingOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+11.5,y,z+15.5],-Math.PI/2,-.08);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Lighting gallery','Red and blue daylight · warm hearth · crystals');return true;
 }
 function visitHomeLab(){if(mode()!=='demo'||!installLab()||!installHomeLab())return false;if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return false}
  const [x,y,z]=homeOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+15.5,y,z+1.5],Math.PI/2,-.12);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Hearth and home','Beds · cooking · furnishings · miniature alchemy gardens');return true;
 }
 function visitPhysicalLab(){
  if(mode()!=='demo'||!installLab()||!installPhysicalLab())return false;
  if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return false}
  const [x,y,z]=physicalOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+6.5,y,z+.8],Math.PI/2,-.14);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Physical materials yard','TNT · slime · ice · sponge · bubble columns · dripstone');return true
 }
 function visitRailLab(){
  if(mode()!=='demo'||!installLab()||!installRailLab())return false;
  if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return false}
  const [x,y,z]=nextLabOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+6.5,y,z+.8],Math.PI/2,-.22);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Offshore rail yard','E board a minecart · W accelerate · S brake / reverse · E dismount');return true
 }
 function visitLab(i=-1){if(mode()!=='demo')return;if(!lab&&!installLab())return;upgradeOldLab();if(!utilityLab&&!installUtilityLab()&&i>=10)return;if(!machineLab&&!installMachineLab()&&i>=17)return;if(!itemLab&&!installItemLab()&&i>=22)return;if(!productionLab&&!installProductionLab()&&i>=24)return;
  if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return}
  const [x,y,z]=labOrigin,entry=labs[i],p=i===24?[x+132.5,y,z+1.5]:i===22?[x+109.5,y,z+1.5]:entry?[x+entry[1]+.5,y,z+entry[2]-1.5]:[x+8.5,y,z+.5];
  cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate(p,i===24?Math.atan2(4,-2):i===22?Math.atan2(4,-4):Math.PI/2,i===22||i===24?-.08:-.23);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Aetherstone laboratory',entry?entry[0]:'Circuits and utility court · F2 workshop');if(entry)note(entry[3]);
 }
 function craftBenchDemo(){
  if(mode()!=='demo'||!installLab()||!installUtilityLab()||!installMachineLab())return false;
  if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return false}
  const [x,y,z]=labOrigin,p=[x+93,y,z+18];const current=net.get(p);
  if(!current){if(read(p)!==0||!canPlace(p,'workbench',5,2)){note('Workbench demo site is occupied; craft and place your own bench.');return false}const r=net.place(p,'workbench',{dir:2,mount:5},read);if(!commit(A.markersOf(r))){net.remove(p);return false}geometryEpoch++;checkpoint();}
  else if(current.kind!=='workbench'){note('Workbench demo site occupied.');return false}
  cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([p[0]+.5,y,p[2]-2.25],Math.PI/2,-.22);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Crafting court','E at workbench · Tab for 2 × 2');return true;
 }
 function destinations(){if(mode()==='flat'){MaxxiaEngine.relocate([.5,10,.5],0,0);syncVoxelPlayer();play();checkpoint();return}
  if(mode()!=='demo'){Meridian.travelTo(3);return}
  windowUI('demoDestinations','Demo world destinations',()=>'<p>Travel directly to a test area. This does not change your world or inventory.</p><div class="worldGrid">'+button('Meridian market & nexus',()=>Meridian.travelTo(3))+button('Original testing grounds',()=>Meridian.travelTo(0))+button('Kestrel Island',()=>Meridian.travelTo(1))+button('Aetherstone laboratory',()=>visitLab())+button('Utility demonstration court',()=>visitLab(10))+button('Machine demonstration court',()=>visitLab(17))+button('Crafting court',craftBenchDemo)+button('Item automation court',()=>visitLab(22))+button('Production workshops',()=>visitLab(24))+button('Offshore rail yard',visitRailLab)+button('Physical materials yard',visitPhysicalLab)+button('Hearth and home',visitHomeLab)+button('Lighting gallery',visitLightingLab)+button('Dynamic lighting yard',visitDynamicLab)+button('Farming demonstration',()=>AG.visit())+button('Orchard and crop trials',()=>AG.visitOrchard())+button('Botanical conservatory',()=>AG.visitBotanical())+button('Apiaries and aquaculture',()=>AG.visitAqua())+button('Livestock ranch',()=>AH.visit())+button('Exotic cultivation laboratory',()=>AG.visitExotic())+button('Agricultural automation works',()=>AG.visitAutomation())+'</div><h3>Lab demonstrations</h3><div class="utGrid">'+labs.map((r,i)=>'<section><strong>'+r[0]+'</strong><small>'+r[3]+'</small>'+button('Visit',()=>visitLab(i))+'</section>').join('')+'</div>'+back());
 }
 function startWorld(){if(!hasEngine())return;if(mode()!=='normal'){kit(true);if(mode()==='demo'&&installLab()&&installUtilityLab()&&installMachineLab()&&installItemLab()&&installProductionLab()&&installRailLab()&&installPhysicalLab()&&installHomeLab()&&installLightingLab())installDynamicLab()}}
 // Render arrows and paired tripwire lines as flat-color native RPG geometry.
 // Bounded nearby cell cache, no per-device texture or mesh download.
 function renderFlights(d){
  if(!s||s.loc!=='island'||!flights.size){d.geometry.remove('ut07FlyingTNT');return}
  const feet=MaxxiaEngine.position().feet,visible=[...flights.values()].filter(c=>Math.hypot(...c.p.map((v,i)=>v-feet[i]))<64);
  d.geometry.draw(d,'ut07FlyingTNT',flightRevision+'|'+net.now+'|'+feet.map(x=>Math.floor(x/8)).join(','),()=>{
   const v=[];for(const c of visible){
    const geom=A.utilityGeometry({kind:'tnt',p:[0,0,0],dir:0,mount:5,value:net.now%4<2?15:0,text:''});
    for(const f of geom.faces){const col=f.color.map(q=>q*(.78+.22*Math.max(0,f.normal[1])));for(let j=1;j<f.points.length-1;j++)for(const a of [f.points[0],f.points[j],f.points[j+1]])v.push(...a.map((x,i)=>c.p[i]+(x-.5)*.88),...col,0,0)}
   }return new Float32Array(v);
  });
 }
 function renderWebs(d){
  if(!s||s.loc!=='island'){d.geometry.remove('ut07CobwebImages');return}
  const p=MaxxiaEngine.position().feet,c=p.map(v=>Math.floor(v/16)),webs=net.nearby(c.map(v=>v*16+8),46,'web');
  if(!webs.length){d.geometry.remove('ut07CobwebImages');return}
  const g=d.geometry.gl;if(!d.utWebTexture){
   const {size,data}=phys.cobwebPixels();d.utWebTexture=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,d.utWebTexture);
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,size,size,0,g.RGBA,g.UNSIGNED_BYTE,data);
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  }
  d.geometry.draw(d,'ut07CobwebImages',geometryEpoch+'|'+net.revision+'|'+c.join(','),()=>{
   const v=[],uv=[[0,0],[1,0],[1,1],[0,1]],idx=[0,1,2,0,2,3,2,1,0,3,2,0];
   for(const r of webs)for(const flip of [false,true]){const [x,y,z]=r.p,pts=[[x,y,z+(flip?1:0)],[x+1,y,z+(flip?0:1)],[x+1,y+1,z+(flip?0:1)],[x,y+1,z+(flip?1:0)]];
    for(const i of idx)v.push(...pts[i],1,1,1,...uv[i]);
   }return new Float32Array(v);
  },false,d.utWebTexture);
 }
 function renderHomeContents(d){
  Interaction.beginDisplays();if(!s||s.loc!=='island'||!globalThis.MaxxiaEquipment)return;
  const E=MaxxiaEquipment,feet=MaxxiaEngine.position().feet,home=net.nearby(feet,36).filter(r=>A.HOME_STORES.has(r.kind)).sort((a,b)=>Math.hypot(...a.p.map((v,i)=>v+.5-feet[i]))-Math.hypot(...b.p.map((v,i)=>v+.5-feet[i]))),st=s.inventoryState;
  const numeric=[];
  for(const r of home){
   const rec=UT04.record(st,r);if(!rec)continue;
   const items=(st.inventories[UT04.id(r.p)]?.instanceIds??[]).map(k=>st.instances[k]).filter(Boolean),forward=DIRS[r.dir%4],side=[forward[2],0,-forward[0]],yaw=Math.atan2(forward[2],forward[0])-Math.PI/2;
   const local=(x,y,z)=>[r.p[0]+.5+side[0]*x+forward[0]*z,r.p[1]+y,r.p[2]+.5+side[2]*x+forward[2]*z];
   const bounds=v=>{let b=homeModelBounds.get(v);if(b)return b;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[i+j]);hi[j]=Math.max(hi[j],v[i+j]);}b={lo,hi};homeModelBounds.set(v,b);return b};
   const show=(item,pos,size,key,basis=null,centered=false)=>{if(!E.hasModel(item?.templateId))return;const v=E.itemMesh(item);if(!v?.length)return;
    const {lo,hi}=bounds(v),scale=Math.min(size/Math.max(.001,...hi.map((v,i)=>v-lo[i])),2),b=(basis??[side,[0,1,0],forward]).map(q=>q.map(v=>v*scale)),offset=[-(lo[0]+hi[0])/2,centered?-(lo[1]+hi[1])/2:-lo[1],-(lo[2]+hi[2])/2];
    const q=pos.map((v,j)=>v+b[0][j]*offset[0]+b[1][j]*offset[1]+b[2][j]*offset[2]);E.offerWorld(item,q,b,key);const centre=q.map((v,j)=>v+b[0][j]*(lo[0]+hi[0])/2+b[1][j]*(lo[1]+hi[1])/2+b[2][j]*(lo[2]+hi[2])/2),radius=[0,1,2].map(j=>[0,1,2].reduce((n,i)=>n+Math.abs(b[i][j])*(hi[i]-lo[i])/2,0));Interaction.observeDisplay(r,item,centre,radius);
   };
   if(r.kind==='cropBed'){
    const c=cropSync(r),profile=c&&H.CROP_PROFILES[c.template];if(c&&profile)E.offerGarden(c.template,c.progress>=profile.hours?0:2,local(0,.25,0),.64,c.progress>=profile.hours?.76:.55,0,'crop:'+cellKey(r.p),0);
   }else if(r.kind==='flowerpot'||r.kind==='planter'){
    let i=0;for(const x of items)for(let j=0;j<x.quantity&&i<(r.kind==='flowerpot'?1:3);j++,i++){
     if(H.growthDefinitions[x.templateId])E.offerGarden(x.templateId,0,local(r.kind==='flowerpot'?0:(i-1)*.27,.405,0),r.kind==='flowerpot'?.50:.29,r.kind==='flowerpot'?.63:.47,i*.49,'pot:'+cellKey(r.p)+':'+i,0);
    }
   }else if(r.kind==='bookcase'){
    let i=0;for(const x of items)for(let j=0;j<x.quantity&&i<24;j++,i++){const b=CAT.templates[x.templateId]?.reading?.binding;const height=b?Math.max(.14,Math.min(.34,b.length*1.30)):.23;show(x,local(-.32+(i%6)*.125,.09+(Math.floor(i/6)>>1)+(Math.floor(i/6)%2?.46:0)+height*.5,.20),height,'book:'+cellKey(r.p)+':'+i,[forward.map(v=>-v),side.map(v=>-v),[0,1,0]],true)}
   }else if(r.kind==='lectern'){if(items[0])show(items[0],local(0,.89,.04),.48,'lectern:'+cellKey(r.p));}
   else if(r.kind==='foodPlatter'){let i=0;for(const x of items)for(let j=0;j<x.quantity&&i<4;j++,i++)show(x,local((i%2-.5)*.23,.085,(Math.floor(i/2)-.5)*.22),.22,'food:'+cellKey(r.p)+':'+i);}
   else if(r.kind==='armorStand')E.offerStand(items,local(0,.10,0),yaw,'stand:'+cellKey(r.p));
   else if(r.kind==='itemFrame'){
    const n=DIRS[opposite(r.mount)],u=Math.abs(n[1])>.5?[1,0,0]:[n[2],0,-n[0]],up=Math.abs(n[1])>.5?[0,0,1]:[0,1,0],pos=r.p.map((v,j)=>v+.5-n[j]*.35);
    if(items[0]&&E.hasModel(items[0].templateId)){const mesh=E.itemMesh(items[0]),{lo,hi}=bounds(mesh),span=hi.map((v,i)=>v-lo[i]),basis=span[1]<=span[2]?[u,n,up]:[u,up,n];show(items[0],pos.map((v,j)=>v+n[j]*.10),.52,'frame:'+cellKey(r.p),basis,true);}
    else{const k=Object.keys(rec.in).find(k=>rec.in[k]>0);if(k)numeric.push({p:pos,k,n,u,up});}
   }
  }
  if(!numeric.length){d.geometry.remove('ut07bNumericFrames');return}
  d.geometry.draw(d,'ut07bNumericFrames',net.revision+'|'+st.revision+'|'+feet.map(v=>Math.floor(v/8)).join(','),()=>{
   const v=[];for(const {p,k,n,u,up} of numeric){const marker=markerInfo(+k),hex=marker?DEVICES[marker.kind].off:MaxxiaEngine.registry.states[+k]?.color??'#a5a095',col=[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16)/255),pts=Array.from({length:8},(_,i)=>p.map((q,j)=>q+(i&1?.16:-.16)*u[j]+(i&2?.16:-.16)*up[j]+(i&4?.16:-.02)*n[j]));
    for(const face of [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])for(const i of [face[0],face[1],face[2],face[0],face[2],face[3]])v.push(...pts[i],...col,0,0);
   }return new Float32Array(v)
  });
 }
 function renderPhysical(d){
  renderFlights(d);renderWebs(d);Clutter.render();renderHomeContents(d);
  if(!s||s.loc!=='island'){d.geometry.remove('ut07Particles');return}
  const p=MaxxiaEngine.position().feet,near=net.nearby(p,28).filter(r=>r.kind==='magma'||r.kind==='soulSand'||r.kind==='tnt'&&fuses.has(cellKey(r.p))).slice(0,48);
  const activeBursts=physicalBursts.filter(e=>net.now-e.tick<8&&Math.hypot(...e.p.map((v,i)=>v-p[i]))<40);
  if(!near.length&&!activeBursts.length){d.geometry.remove('ut07Particles');return}
  d.geometry.draw(d,'ut07Particles',net.now+'|'+net.revision+'|'+p.map(x=>Math.floor(x/8)).join(','),()=>{
   const v=[],gem=(x,y,z,r,c)=>{const a=[x,y+r,z],b=[x,y-r,z],pts=[[x-r,y,z],[x,y,z+r],[x+r,y,z],[x,y,z-r]];for(let i=0;i<4;i++)for(const t of [a,pts[i],pts[(i+1)%4],b,pts[(i+1)%4],pts[i]])v.push(...t,...c,0,0)};
   for(const r of near){const [x,y,z]=r.p;if(r.kind==='tnt'){const age=net.now%4;gem(x+.5,y+1.12+age*.035,z+.5,.055,[1,.77,.22]);continue}
    let h=0;while(h<10&&phys.waterId(read([x,y+h+1,z])))h++;
    if(!h)continue;const sign=r.kind==='soulSand'?1:-1;
    for(let j=0;j<Math.min(16,h*3);j++){const t=((net.now*.23*sign+j*.43+10000)%h+h)%h,xx=x+.30+((j*7)%5)*.09,zz=z+.30+((j*3)%5)*.09;gem(xx,y+1+t,zz,.035+j%3*.008,[.68,.88,.95]);}
   }
   for(const e of activeBursts){const t=(net.now-e.tick)/10;for(let j=0;j<25;j++){const a=j*2.39996,u=.3+(j%5)*.13,rad=(.6+t*4)*u;gem(e.p[0]+Math.cos(a)*rad,e.p[1]+(.3+(j%7)*.11)*t*4-t*t*3,e.p[2]+Math.sin(a)*rad,.1*(1-t*.75),j%4===0?[.96,.52,.19]:[.51,.44,.36]);}}
   return new Float32Array(v);
  });
 }
 let renderEpochCache=null,indicatorSlots=new Set(),indicatorNet=null;
 function clearIndicators(d){for(const k of indicatorSlots)d.geometry.remove(k);indicatorSlots.clear();indicatorNet=null;d.geometry.remove('utIndicators')}
 function render(d){UT06.render(d);MN.render(d);renderPhysical(d);if(!s||s.loc!=='island'||!net.rows.size){clearIndicators(d);d.geometry.remove('utMotion');return}
 const p=MaxxiaEngine.position().feet,c=p.map(v=>Math.floor(v/16)),center=c.map(v=>v*16+8),tag=geometryEpoch+'|'+net.visualSerial+'|'+c.join(',');
 if(indicatorNet!==net){clearIndicators(d);indicatorNet=net;renderEpochCache=null}
 if(renderEpochCache?.tag!==tag||renderEpochCache.net!==net){
  const groups=new Map();for(const r of net.nearby(center,46)){
   const ck=r.p.map(v=>Math.floor(v/16)).join(',');let g=groups.get(ck);if(!g){g=[];groups.set(ck,g)}g.push(r)
  }
  const batches=[];for(const [ck,rows] of groups){const a=ck.split(',').map(Number).map(v=>v*16+8),stamp=net.visualStamp(a,20),
    signature=geometryEpoch+'|'+stamp+'|'+rows.map(r=>cellKey(r.p)).join(';');batches.push({slot:'utCell:'+ck,rows,signature})}
  renderEpochCache={tag,net,stamp:net.visualStamp(center,66),batches};
 }
 const localRevision=renderEpochCache.stamp;
 const slots=new Set(renderEpochCache.batches.map(g=>g.slot));for(const k of indicatorSlots)if(!slots.has(k))d.geometry.remove(k);indicatorSlots=slots;
 for(const group of renderEpochCache.batches)d.geometry.draw(d,group.slot,group.signature,()=>{const v=[],tri=(a,b,c,col,emissive=false)=>{for(const t of [a,b,c])v.push(t[0],t[1],t[2],col[0],col[1],col[2],emissive?-2:0,0)},quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
 const nearby=group.rows;
 // Convert each face directly to the existing interleaved format. Chunks
 // retain their own VBO; changing one lamp no longer rebuilds a whole town.
 const drawParts=(parts,cell)=>{for(const part of parts??[])for(const f of part.faces){const pts=f.points,shade=.72+.28*Math.max(0,f.normal[1])+.12*Math.max(0,-f.normal[2]),R=Math.min(1,f.color[0]*shade),G=Math.min(1,f.color[1]*shade),B=Math.min(1,f.color[2]*shade),em=f.emissive?-2:0;for(let i=1;i<pts.length-1;i++){const a=pts[0],b=pts[i],c=pts[i+1];v.push(a[0]+cell[0],a[1]+cell[1],a[2]+cell[2],R,G,B,em,0,b[0]+cell[0],b[1]+cell[1],b[2]+cell[2],R,G,B,em,0,c[0]+cell[0],c[1]+cell[1],c[2]+cell[2],R,G,B,em,0)}}};
 for(const r of nearby){if(r.kind==='web')continue;const [x,y,z]=r.p,dir=DIRS[r.dir],col=r.value?[1,.88,.36]:[.58,.71,.77];
  if(A.UTILITY.has(r.kind)){
   for(const p of A.PLATFORMS.has(r.kind)?[r.p]:A.cellsOf(r)){const geom=utilityShape(r,p);if(geom)drawParts([{faces:geom.faces}],p);for(const t of net.terminals(r,read,p))drawParts(A.terminalGeometry(t.dir,t.mount,t.value),p)}
  }else{const geom=A.surfaceGeometry(r,net.connections(r,read));if(geom)drawParts(geom.parts,r.p);for(const t of net.terminals(r,read))drawParts(A.terminalGeometry(t.dir,t.mount,t.value),r.p);}
  if(A.directed.has(r.kind)){
   const h={torch:1,observer:.97,repeater:.36,comparator:.51,gate:.55,tripwire:.65}[r.kind]??.8;
   const t=[x+.5,y+h,z+.5],f=[dir[0],0,dir[2]],side=[-dir[2],0,dir[0]];
   if(r.dir<4){tri([t[0]+f[0]*.36,t[1],t[2]+f[2]*.36],[t[0]-f[0]*.20+side[0]*.15,t[1],t[2]-f[2]*.20+side[2]*.15],[t[0]-f[0]*.20-side[0]*.15,t[1],t[2]-f[2]*.20-side[2]*.15],col)}
   else{const q=r.dir===4?.1:-.1;quad([x+.32,y+h,z+.32],[x+.68,y+h,z+.32],[x+.68,y+h+q,z+.68],[x+.32,y+h+q,z+.68],col)}
  }
  if(r.kind==='tripwire'){const to=net.pair(r,read);if(to&&cellKey(r.p)<cellKey(to.p)){const a=r.p.map(n=>n+.5),b=to.p.map(n=>n+.5);a[1]+=.02;b[1]+=.02;quad([a[0],a[1]-.02,a[2]], [b[0],b[1]-.02,b[2]], [b[0],b[1]+.02,b[2]], [a[0],a[1]+.02,a[2]],col);}}
 }
 return new Float32Array(v)
 });
 d.geometry.draw(d,'utMotion',geometryEpoch+'|'+localRevision+'|'+motionRevision+'|'+c.join(','),()=>{const v=[];for(const r of net.nearby(c.map(n=>n*16+8),60))if(A.PLATFORMS.has(r.kind))for(const p of A.occupiedDeckCells(r)){const g=A.machineGeometry(r,p,1);for(const f of g.faces){const pts=f.points.map(a=>a.map((q,i)=>q+p[i])),shade=.72+.28*Math.max(0,f.normal[1])+.12*Math.max(0,-f.normal[2]),col=f.color.map(q=>Math.min(1,q*shade));for(let i=1;i<pts.length-1;i++)for(const q of [pts[0],pts[i],pts[i+1]])v.push(...q,...col,0,0)}}return new Float32Array(v)});
 }
 return {townFixtures,cropInfo,cropReset,cropTick,cropHarvest,cropStatus:r=>cropSync(r),dynamicOrigin,dynamicLab:()=>dynamicLab,installDynamicLab,visitDynamicLab,lightingOrigin,lightingLab:()=>lightingLab,installLightingLab,visitLightingLab,homeOrigin,homeLab:()=>homeLab,installHomeLab,visitHomeLab,bindBed,boundBed,respawnHome,aimPlacement,physicalOrigin,physicalLab:()=>physicalLab,physicalStats:()=>({...physicalStats,fuses:fuses.size,flights:flights.size}),flightSnapshot:()=>[...flights.values()].map(c=>({id:c.id,p:c.p.slice(),v:c.v.slice(),end:c.end})),onSpike,physicalPace,physicalLanding,prime,absorb,installPhysicalLab,visitPhysicalLab,lights:()=>{if(!hasEngine()||!s||s.loc!=='island')return [];const pos=MaxxiaEngine.position().feet;return net.nearby(pos,24).filter(r=>r.kind==='lantern'&&r.value||A.HOME_LIGHTS.has(r.kind)&&r.value||['furnace','cookingFire'].includes(r.kind)&&UT04.visualValue(r)).sort((a,b)=>Math.hypot(...a.p.map((x,i)=>x-pos[i]))-Math.hypot(...b.p.map((x,i)=>x-pos[i]))).slice(0,6).map(r=>[r.p[0]+.5,r.p[1]+.5,r.p[2]+.5,r.kind==='candle'?5:r.kind==='campfire'?14:r.kind==='walltorch'?12:r.kind==='lantern'?18:10,...(r.kind==='lantern'?A.LAMP_TINTS[r.tint]:[1,.65,.32])])},geometry:p=>{const r=net.get(p);return r?A.UTILITY.has(r.kind)?utilityShape(r,p):A.surfaceGeometry(r,net.connections(r,read)):null},signal:(p,face,channel=0)=>net.output(p,face,channel),reset,stage,restore,save,startWorld,tick,edited,interact,rotate,menu,configure,configureAimed,tryMine,placeAimed,hover,hideTip,destinations,craftBenchDemo,visitLab,installLab,installUtilityLab,installMachineLab,installItemLab,itemLab:()=>itemLab,installProductionLab,productionLab:()=>productionLab,utilityLab:()=>utilityLab,machineLab:()=>machineLab,advancePlatforms,projectileImpact,stormEvent,signalEvent,render,selected,network:()=>net,lab:()=>lab,installRailLab,visitRailLab,labOrigin,nextLabOrigin,labClearance,labs,kit};
})();
