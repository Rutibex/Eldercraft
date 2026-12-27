// UT01. Sparse, deterministic six-face aetherstone devices. No world scan and no
// dependency on renderer. The native cell marker is separately owned by the voxel world.
export const DIRS=Object.freeze([[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]].map(Object.freeze));
export const DIR_NAMES=Object.freeze(['East (+X)','West (-X)','South (+Z)','North (-Z)','Up','Down']);
export const opposite=d=>d^1;
export const cellKey=p=>p.join(',');
export const add=(p,d)=>p.map((x,i)=>x+DIRS[d][i]);
export const isCell=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isSafeInteger)&&Math.abs(p[0])<2**40&&p[1]>=-256&&p[1]<384&&Math.abs(p[2])<2**40;
const clamp=n=>Math.max(0,Math.min(15,Math.trunc(n)||0));
const entries=[
 ['wire','Aetherstone conduit','Surface-mounted conduit; connects compatible neighbors, loses one strength per hop.','9a644e','ff783b',false],
 ['source','Aetherstone crystal','Constant 15, six outputs.','73483d','ffbc52',true],
 ['torch','Inverting rune torch','Inverts rear input; front output.','7b4143','f9ae73',false],
 ['lever','Brass lever','E toggles power; all faces.','8a7650','f5cc56',false],
 ['button','Pulse button','E begins a timed pulse.','576772','e6aa60',false],
 ['plate','Contact plate','Detects grounded actors and loads.','797875','e4bd55',false],
 ['weighted','Weighing plate','Analog output from load; configurable kilograms.','a67c50','ffd063',false],
 ['repeater','Delay repeater','Rear input, restored front output, side lock.','71584d','f7b34f',false],
 ['comparator','Compare/subtract rune','Rear analog input and side comparison.','595f86','a2cbff',false],
 ['observer','Observer lens','Watches rear cell; pulses on actual change.','55767d','9ff4f1',false],
 ['daylight','Daylight sensor','Measures propagated sunlight, total or colored artificial light; optional inverse.','4b6389','8fdcf8',false],
 ['tripwire','Tripwire hook','Pair facing hooks 1–12 m apart. Crossing pulses both.','877660','edce90',false],
 ['target','Practice target','Projectile impact strength by distance from center.','803e38','ffae6b',true],
 ['vibration','Vibration sensor','Nearby movement and impact pulses; frequency filter.','436f70','69edcf',false],
 ['lightning','Storm rod','Receives storm-event pulses; explicit test discharge in demo.','998567','e6f1ff',false],
 ['gate','Logic rune','AND, OR, XOR, NAND, NOR, NOT or latch.','655587','c4a7ff',false],
 ['lamp','Signal indicator','Shows input level; demo output, not full lighting actuator.','45414c','ffffa1',false],
 ['wooddoor','Oak door','A two-metre hinged door; use E or a signal.','745132','bb9156',true],
 ['irondoor','Iron door','A two-metre powered iron door.','626d75','a3a9ae',true],
 ['trapdoor','Oak trapdoor','A hinged horizontal hatch; floor or side support.','805936','bb9156',true],
 ['irontrap','Iron trapdoor','A powered iron hatch.','56616b','a3a9ae',true],
 ['portcullis','Iron portcullis','Two-metre opening; raises into a reserved two-metre shaft.','4d565d','919da5',true],
 ['fence','Oak fence','Auto-joining one-and-a-half-metre posts and rails.','805736','b18b51',true],
 ['ironfence','Iron railing','Auto-joining one-and-a-half-metre iron railings.','505b62','9ba1a6',true],
 ['fencegate','Fence gate','Swing gate; E or a circuit opens it.','805936','b18b51',true],
 ['lantern','Aether lantern','Switchable colored light source, manual or powered.','77654b','ffce70',false],
 ['sign','Wayfinding sign','Standing or wall sign; F2 edit, E read.','896347','ac8a63',false],
 ['bell','Bronze bell','E rings it, or rising signal; cooldown prevents continuous ringing.','956737','e6bd60',false],
 ['piston','Brass piston','Pushes up to twelve bonded or adjacent blocks in its facing direction.','8b7047','d8ae63',true],
 ['stickyPiston','Adhesive piston','Pushes blocks and pulls the front block or adhesive assembly back.','729354','9edc63',true],
 ['platform','Rail shuttle','Rideable two-by-two deck traveling along a reserved horizontal route.','626c73','c5ad63',true],
 ['bridge','Sliding bridge','Rideable two-by-three retractable bridge with adjustable travel.','715737','bc934f',true],
 ['elevator','Aether elevator','Rideable two-by-two lift; up or down along a reserved shaft.','525f71','a9c7e2',true],
 ['workbench','Crafting workbench','Place on a floor, then E to use the 3 × 3 crafting grid.','805736','b18b51',true],
 ['storage','Workshop chest','Stores native items and building supplies. E opens storage.','91603c','c6a05c',true],
 ['hopper','Brass hopper','Pulls from above, pushes toward its outlet. Powered hoppers stop.','677779','b6ad75',true],
 ['dropper','Item dropper','One item per rising signal; moves to adjacent storage or drops onto the ground.','6a7377','d1a35f',true],
 ['dispenser','Block dispenser','One action per rising signal; places ordinary blocks or ejects items.','587080','70b6d2',true],
 ['autocrafter','Automatic workbench','Select any assembly recipe; rising signal crafts one set from the input buffer.','805743','e4b45f',true],
 ['furnace','Furnace / kiln','Smelts metal, fires pottery and glass, and bakes bread. Feed fuel and ingredients; operate with a lever or manually.','716553','f18d43',true],
 ['anvil','Smithing anvil','Forges plates and fittings; can assemble equipment using the shared recipe catalogue.','515a60','9aafb7',true],
 ['loom','Weaving loom','Spins fibres, weaves cloth and assembles clothing.','91643b','c7aa73',true],
 ['mill','Grinding mill','Grinds grain, stone and pigment. Can mill planks and sort ore.','9d9682','c3b8a0',true],
 ['composter','Compost bin','Slowly converts gathered organic matter into garden compost.','846342','7f9b57',true],
 ['rail','Iron railway','Joins neighboring tracks, bends around corners and climbs a one-cell grade.','706a60','a5a5a0',false],
 ['poweredRail','Aether-powered rail','Powered track accelerates carts; unpowered track brakes them.','8f6c3c','ebc45b',false],
 ['detectorRail','Detector rail','Emits a signal when a cart passes over it.','765654','ef8c60',false],
 ['scaffold','Timber scaffolding','Stack or attach to an adjoining scaffold; climb the open central shaft.','8c6b44','d1ae70',true],
 ['minecart','Iron minecart','Place on a railway; E to board, W to accelerate, S to brake or reverse.','58616b','b1b8b8',false],
 ['tnt','TNT','E or a circuit starts the fuse. Primed TNT cannot be recovered.','be4035','ff9b55',true],
 ['web','Cobweb','Passable tangled threads slow movement and falling.','ded8ca','ded8ca',false],
 ['powderSnow','Powder snow','Soft snow that sinks underfoot and chills creatures.','e1edf5','e1edf5',false],
 ['sponge','Sponge','Absorbs nearby connected water and becomes a wet sponge.','b1a746','b1a746',true],
 ['wetSponge','Wet sponge','Recover and dry in a furnace.','738a43','738a43',true],
 ['magma','Magma block','Hot surface hurts; underwater it draws swimmers down.','823f2b','ec7f35',true],
 ['soulSand','Soul sand','Soft bed slows walking and lifts swimmers in water.','78604f','78604f',true],
 ['dripstone','Pointed dripstone','Floor spikes and ceiling stalactites. Unsupported hanging points fall.','94765d','94765d',true],
 ['fallingRock','Loose rock','Falls when unsupported, crushing anything underneath.','87796c','87796c',true],
 ['bed','Timber bed','E rest or bind your respawn here. Two cells long.','916443','916443',true],
 ['bedroll','Traveller’s bedroll','Portable sleeping place; E rest or bind your respawn.','a28863','a28863',true],
 ['campfire','Campfire','E light or extinguish the campfire.','6b4c32','ffaa43',true],
 ['cookingFire','Cooking hearth','E opens crafting and fuel; bake food at the fire.','77706a','f89d3c',true],
 ['candle','Wax candle','E light or extinguish; a modest warm light.','e4d4a2','ffce78',false],
 ['walltorch','Wall torch','E light or extinguish; attaches to a wall or floor.','9a6436','ffb343',false],
 ['flowerpot','Flowerpot','Plant a single gathered alchemical specimen in miniature.','aa6847','aa6847',true],
 ['planter','Garden planter','Arrange three miniature alchemical specimens.','8c684c','8c684c',true],
 ['barrel','Storage barrel','Stores actual inventory and building supplies.','987044','987044',true],
 ['bookcase','Bookcase','Store and display books; two metres high.','815d40','815d40',true],
 ['lectern','Reading lectern','Place a book and read its pages in place.','98734c','98734c',true],
 ['itemFrame','Item frame','Wall-mounted one-item display; drag an item or block in.','925f3a','925f3a',false],
 ['armorStand','Armour stand','Store and display wearable equipment on a shared rig.','917145','917145',true],
 ['banner','Cloth banner','Wall or standing decorative banner. F2 sets colour.','735589','735589',false],
 ['hangingSign','Hanging sign','Edit text with F2; E reads the sign.','896347','896347',false],
 ['foodPlatter','Serving platter','Place food from the pack; eat or recover the served portion.','bcac8c','bcac8c',true],
 ['cropBed','Light-sensitive seedbed','Drag Crown Wheat or Cider plumcap into this bed. E harvests a ripe crop; F2 opens storage.','8b6949','8b6949',true],
 ['irrigator','Brass irrigation pump','Powered: draws from an actual water source behind it and waters tilled soil up to eight metres ahead.','49798a','79c6d8',true],
 ['seedPlanter','Automatic seed planter','Powered: plants carried seeds, cuttings, cultures or living stock on suitable terrain in front.','7b8051','b2c779',true],
 ['cropHarvester','Automatic crop harvester','Powered: collects ripe crops, reefs, hives and exotic cultures into output storage.','936e3e','e0b364',true],
 ['farmTender','Agricultural tender','Powered: applies compost, fish feed or the correct exotic culture medium from storage.','9a8153','c8d69b',true],
 ['herdFeeder','Livestock feeder','Powered: feeds nearby owned animals with compatible feed; never tames wild animals.','866140','d6b46e',true],
 ['animalCollector','Livestock product collector','Powered: gathers edible eggs, fertile eggs, fleece with shears, and milk with empty buckets.','737b83','b8cad0',true],
 ['incubator','Poultry incubator','Powered: a stored fertile egg develops into a live hatchling if the outlet has safe ground.','916d54','f2bd7b',true],
 ['table','Carved timber table','A sturdy open-legged furniture table.','926a43','926a43',true],
 ['chair','Carved timber chair','An open-legged seat with carved back.','805c3b','805c3b',true],
];
export const CIVIC_FURNITURE=new Set(['table','chair']);
export const DEVICES=Object.freeze(Object.fromEntries(entries.map(([kind,name,desc,off,on,solid])=>[kind,Object.freeze({kind,name,desc,off:'#'+off,on:'#'+on,solid})])));
export const KINDS=Object.freeze(Object.keys(DEVICES));
export const PISTONS=new Set(['piston','stickyPiston']);
export const PLATFORMS=new Set(['platform','bridge','elevator']);
export const MACHINES=new Set([...PISTONS,...PLATFORMS]);
export const STICKY_IDS=Object.freeze({slime:64764,honey:64773});
export const STICKY_NAMES=Object.freeze({64764:'Slime block',64773:'Honey block'});
export const STICKY_COLORS=Object.freeze(['#72b94e','#d6a32e']);
export const RAILS=new Set(['rail','poweredRail','detectorRail']);
export const RAIL_KINDS=new Set([...RAILS,'scaffold','minecart']);
export const PHYSICAL_KINDS=new Set(['tnt','web','powderSnow','sponge','wetSponge','magma','soulSand','dripstone','fallingRock']);
export const HOME_KINDS=new Set(['bed','bedroll','campfire','cookingFire','candle','walltorch','flowerpot','planter','barrel','bookcase','lectern','itemFrame','armorStand','banner','hangingSign','foodPlatter','cropBed']);
export const HOME_STORES=new Set(['flowerpot','planter','barrel','bookcase','lectern','itemFrame','armorStand','foodPlatter','cropBed']);
export const HOME_LIGHTS=new Set(['campfire','candle','walltorch']);
export const HOME_BEDS=new Set(['bed','bedroll']);
export const STATIONS=new Set(['furnace','anvil','loom','mill','composter','cookingFire']);
export const FARM_MACHINES=new Set(['irrigator','seedPlanter','cropHarvester','farmTender','herdFeeder','animalCollector','incubator']);
export const ITEM_MACHINES=new Set(['storage','hopper','dropper','dispenser','autocrafter',...STATIONS,...HOME_STORES,...FARM_MACHINES]);
export const UTILITY=new Set([...CIVIC_FURNITURE,...RAIL_KINDS,...PHYSICAL_KINDS,...HOME_KINDS,...ITEM_MACHINES,...MACHINES,'wooddoor','irondoor','trapdoor','irontrap','portcullis','fence','ironfence','fencegate','lantern','sign','bell','workbench']);
export const MOVING=new Set([...PISTONS,'wooddoor','irondoor','trapdoor','irontrap','portcullis','fencegate']);
export const POWERED=new Set([...MOVING,...PLATFORMS,'lantern','bell','hopper','dropper','dispenser','autocrafter','poweredRail',...STATIONS,...HOME_LIGHTS,'tnt',...FARM_MACHINES]);
export const FENCES=new Set(['fence','ironfence','fencegate']);
export const SIGNAL_MODES=Object.freeze(['either','manual','signal','inverse']);
const heightOf=k=>k==='portcullis'?4:['wooddoor','irondoor','fence','ironfence','fencegate','bed','bedroll','bookcase','armorStand'].includes(k)?2:1;
export const partKinds=k=>PISTONS.has(k)||PLATFORMS.has(k)?2:heightOf(k);
export const deckTravel=r=>DIRS[r.kind==='elevator'?(r.dir===5?5:4):r.dir<4?r.dir:0];
export function deckBounds(r,progress=r.progress??0){
 const heading=r.kind==='elevator'?r.heading??0:r.dir<4?r.dir:0,d=DIRS[heading],side=heading<2?DIRS[2]:DIRS[0],v=deckTravel(r),len=r.kind==='bridge'?3:2;
 const corners=[];for(let i=1;i<=len;i++)for(let j=0;j<2;j++)corners.push(r.p.map((x,a)=>x+d[a]*i+side[a]*j+v[a]*progress/1000));
 const lo=[0,1,2].map(a=>Math.min(...corners.map(p=>p[a]))),hi=[0,1,2].map(a=>Math.max(...corners.map(p=>p[a]))+1);
 lo[1]+=.08;hi[1]=lo[1]+.27;return {lo,hi};
}
export function cellsOf(r){
 if(HOME_BEDS.has(r.kind))return [r.p,add(r.p,(r.dir??0)%4)];
 if(PISTONS.has(r.kind))return r.value?[r.p,add(r.p,r.dir??0)]:[r.p];
 if(PLATFORMS.has(r.kind)){
  const cells=[r.p],seen=new Set([cellKey(r.p)]),range=r.travel??(r.kind==='bridge'?3:4);
  for(let i=0;i<=range;i++){const b=deckBounds(r,i*1000);for(let x=Math.floor(b.lo[0]+1e-6);x<Math.ceil(b.hi[0]-1e-6);x++)for(let y=Math.floor(b.lo[1]);y<Math.ceil(b.hi[1]);y++)for(let z=Math.floor(b.lo[2]+1e-6);z<Math.ceil(b.hi[2]-1e-6);z++){const p=[x,y,z],k=cellKey(p);if(!seen.has(k)){seen.add(k);cells.push(p)}}}
  return cells;
 }
 return Array.from({length:heightOf(r.kind)},(_,i)=>[r.p[0],r.p[1]+i,r.p[2]]);
}
export const partOf=(r,p)=>cellsOf(r).findIndex(c=>cellKey(c)===cellKey(p));

export const defaultControl=k=>['irondoor','irontrap','portcullis'].includes(k)?'signal':'either';
// Only ranges verified vacant in IW03F: outside height/road/shore/cave encodings,
// above custom geometry allocations. No old ID is reassigned.
const free=[...Array.from({length:12},(_,i)=>64288+i),...Array.from({length:7},(_,i)=>64993+i),...Array.from({length:24},(_,i)=>65512+i),6833,6834,6835,6836,6837,6838,6839,7000,13561,20122,26683,33244,39805,46366,52927,59488,63809,64500,64503,64506,64509,64512,64563,64565,64566,64568,64569,64571,64572,64575,64578,64602,64605,64625,64626,64628,64629,64631,64632,64634,64635,64638,64641,64644,64647,64650,64653,64665,64668,64689,64691,64692,64694,64695,64697,64698,64701,64704,64707,64710,64713,64731,64752,64755,64758,64761,64764,64773];
const markerMap=new Map(),markerPair=new Map();
const baseKinds=KINDS.slice(0,28);let cursor=0;
const allocate=(kind,part)=>{const pair=free.slice(cursor,cursor+2);cursor+=2;if(pair.length!==2)throw Error('Out of utility marker IDs');if(!markerPair.has(kind))markerPair.set(kind,[]);markerPair.get(kind)[part]=pair;for(let j=0;j<2;j++)markerMap.set(pair[j],Object.freeze({kind,part,active:!!j,index:KINDS.indexOf(kind)*2+j}));};
for(const kind of baseKinds)allocate(kind,0);
for(const kind of baseKinds)for(let part=1;part<partKinds(kind);part++)allocate(kind,part);
for(const kind of KINDS.slice(28).filter(k=>!STATIONS.has(k)&&!RAIL_KINDS.has(k)&&!PHYSICAL_KINDS.has(k)&&!HOME_KINDS.has(k)&&!FARM_MACHINES.has(k)&&!CIVIC_FURNITURE.has(k))){allocate(kind,0);for(let part=1;part<partKinds(kind);part++)allocate(kind,part);}
 // Only five free high IDs remain after the existing network and shaped cells.
 // Stations use one world marker each; running visuals use the live network /
 // production ledger instead of consuming a second voxel state.
 for(const kind of STATIONS){if(HOME_KINDS.has(kind))continue;const id=free[cursor++];markerPair.set(kind,[[id,id]]);markerMap.set(id,Object.freeze({kind,part:0,active:false,index:KINDS.indexOf(kind)*2}));}
if(markerMap.size!==cursor||Object.values(STICKY_IDS).some(id=>markerMap.has(id)))throw Error('Utility marker collision');
// Extended edit IDs: immutable 16-bit generated terrain remains unchanged.
for(const [j,kind] of [...RAIL_KINDS,...PHYSICAL_KINDS].entries()){
 const id=65536+2*j,pair=[id,id+1];markerPair.set(kind,[pair]);
 for(let a=0;a<2;a++)markerMap.set(pair[a],Object.freeze({kind,part:0,active:!!a,index:KINDS.indexOf(kind)*2+a}));
}

// UT07B owns a fresh explicit range; the rail and physical pairs remain fixed.
let homeId=65564;for(const kind of HOME_KINDS){
 const parts=[];for(let p=0;p<partKinds(kind);p++){const pair=[homeId++,homeId++];parts.push(pair);for(let a=0;a<2;a++)markerMap.set(pair[a],Object.freeze({kind,part:p,active:!!a,index:KINDS.indexOf(kind)*2+a}));}
 markerPair.set(kind,parts);
}
// UT07C7: explicit new extension IDs, preserving every prior utility and
// cultivation marker. 65606–65611 are reserved by the farm substrate engine.
for(const [j,kind] of [...FARM_MACHINES].entries()){
 const id=65612+2*j,pair=[id,id+1];markerPair.set(kind,[pair]);for(let a=0;a<2;a++)markerMap.set(pair[a],Object.freeze({kind,part:0,active:!!a,index:KINDS.indexOf(kind)*2+a}));
}
for(const [j,kind] of [...CIVIC_FURNITURE].entries()){
 const pair=[65700+j*2,65701+j*2];markerPair.set(kind,[pair]);for(let a=0;a<2;a++)markerMap.set(pair[a],Object.freeze({kind,part:0,active:!!a,index:KINDS.indexOf(kind)*2+a}));
}
export const markerInfo=id=>markerMap.get(id);
export const markerId=(kind,value=0,part=0)=>markerPair.get(kind)?.[PLATFORMS.has(kind)&&part>0?1:part]?.[value>0?1:0];
export const markersOf=r=>cellsOf(r).map((p,i)=>[...p,markerId(r.kind,r.value,i)]);
export const COLORS=Object.freeze(entries.flatMap(([, , ,off,on])=>['#'+off,'#'+on]));
export const directed=new Set(['torch','repeater','comparator','observer','gate','tripwire']);
export const MODES=Object.freeze(['AND','OR','XOR','NAND','NOR','NOT','LATCH']);
export const LIGHT_MODES=Object.freeze(['sun','total','artificial','red','green','blue']);
const maxRows=4096, budget=512;
const sensors=new Set(['plate','weighted','daylight','tripwire','vibration','lightning','detectorRail']);
const timed=new Set(['button','repeater','observer','tripwire','target','vibration','lightning','bell']);
const inputs=new Set(['wire','torch','repeater','comparator','gate','lamp']);
const isInt=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const cleanKeys=(obj,expected)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>expected.includes(k));
function config(kind,raw={}){
 if(!cleanKeys(raw,['dir','mount','channel','delay','threshold','mode','inverse','filter','sourceValue','control','hinge','text','tint','travel','speed','heading','lightMode']))throw Error('Unknown device config');
 const c={dir:raw.dir??(kind==='elevator'?4:0),mount:raw.mount??5,channel:raw.channel??0,delay:raw.delay??(kind==='button'?10:2),threshold:raw.threshold??(kind==='weighted'?150:1),mode:raw.mode??(kind==='comparator'?'compare':'AND'),inverse:raw.inverse??false,filter:raw.filter??0,sourceValue:raw.sourceValue??15,control:raw.control??defaultControl(kind),hinge:raw.hinge??false,text:raw.text??'',tint:raw.tint??0,travel:raw.travel??(kind==='bridge'?3:4),speed:raw.speed??2,heading:raw.heading??0,lightMode:raw.lightMode??'sun'};
 if(!isInt(c.dir,0,5)||!isInt(c.mount,0,5)||!isInt(c.channel,0,3)||!isInt(c.delay,1,60)||!isInt(c.threshold,1,1000)||!isInt(c.filter,0,15)||!isInt(c.sourceValue,0,15)||typeof c.inverse!=='boolean'||!(kind==='comparator'?['compare','subtract'].includes(c.mode):MODES.includes(c.mode)))throw Error('Invalid device config');
 if(!LIGHT_MODES.includes(c.lightMode)||!SIGNAL_MODES.includes(c.control)||typeof c.hinge!=='boolean'||typeof c.text!=='string'||c.text.length>90||c.text.split('\n').length>3||/[\x00-\x08\x0b-\x1f\x7f]/.test(c.text)||!isInt(c.tint,0,5))throw Error('Invalid utility configuration');
 if(!isInt(c.travel,1,12)||!isInt(c.speed,1,4)||!isInt(c.heading,0,3))throw Error('Invalid machine travel / speed');
 if(PLATFORMS.has(kind)&&(kind==='elevator'?c.dir<4:c.dir>=4))throw Error('Invalid machine travel direction');
 if(FARM_MACHINES.has(kind)&&c.dir>=4)throw Error('Agricultural machinery requires horizontal facing');
 if(UTILITY.has(kind)&&!MACHINES.has(kind)&&(kind!=='lantern'&&kind!=='bell'&&kind!=='sign'&&!ITEM_MACHINES.has(kind)&&c.dir>=4))throw Error('Utility requires horizontal facing');
 if(['irondoor','irontrap','portcullis'].includes(kind)&&!['signal','inverse'].includes(c.control))throw Error('Powered iron mechanisms require signal mode');
 return c;
}
function make(p,kind,raw={},runtime={}){
 if(!isCell(p)||!Object.hasOwn(DEVICES,kind))throw Error('Invalid device cell');
 if(!cleanKeys(runtime,['value','toggle','until','pulseValue','due','next','watched','latch','sensor','progress']))throw Error('Invalid device state');
 const r={p:[...p],kind,...config(kind,raw),value:runtime.value??0,toggle:runtime.toggle??false,until:runtime.until??0,pulseValue:runtime.pulseValue??15,due:runtime.due??null,next:runtime.next??0,watched:runtime.watched??null,latch:runtime.latch??false,sensor:runtime.sensor??0,progress:runtime.progress??0};
 if(!isInt(r.value,0,15)||typeof r.toggle!=='boolean'||!isInt(r.until,0,Number.MAX_SAFE_INTEGER)||!isInt(r.pulseValue,0,15)||r.due!==null&&!isInt(r.due,0,Number.MAX_SAFE_INTEGER)||!isInt(r.next,0,15)||r.watched!==null&&!isInt(r.watched,0,4294967295)||typeof r.latch!=='boolean'||!isInt(r.sensor,0,15))throw Error('Invalid device runtime state');
 if(!isInt(r.progress,0,PLATFORMS.has(kind)?r.travel*1000:0))throw Error('Invalid machine position');
 return r;
}
const cfgOf=r=>Object.fromEntries(['dir','mount','channel','delay','threshold','mode','inverse','filter','sourceValue','control','hinge','text','tint','travel','speed','heading','lightMode'].map(k=>[k,r[k]]));
const runtimeOf=r=>Object.fromEntries(['value','toggle','until','pulseValue','due','next','watched','latch','sensor','progress'].map(k=>[k,r[k]]));
const chunkKey=p=>p.map(n=>Math.floor(n/16)).join(',');
export const tangent=(r,d)=>(d>>1)!==(r.mount>>1);
const port=(r,d)=>r.kind==='wire'?tangent(r,d):r.kind==='detectorRail'?true:r.kind==='lamp'||UTILITY.has(r.kind)?false:directed.has(r.kind)&&r.kind!=='tripwire'?r.dir===d:true;
const receives=(r,d,q)=>{if(POWERED.has(r.kind))return true;switch(r.kind){
 case 'wire':return tangent(r,d);
 case 'lamp':return true;
 case 'torch':return d===opposite(r.dir);
 case 'repeater':return d===opposite(r.dir)||sides(r.dir).includes(d)&&['repeater','comparator'].includes(q.kind);
 case 'comparator':case 'gate':return d===opposite(r.dir)||(r.mode!=='NOT'&&sides(r.dir).includes(d));
 default:return false;
}};
const sides=d=>DIRS.map((_,i)=>i).filter(i=>i!==d&&i!==opposite(d));
export class Network{
 constructor(data=null){
  this.rows=new Map();this.owners=new Map();this.chunks=new Map();this.byKind=new Map();this.topologyRevision=0;this.nearCache=new Map();this.visualChunks=new Map();this.visualSerial=0;this.dirty=new Set();this.timers=new Set();this.now=0;this.changed=new Set();this.revision=0;
  if(data==null)return;
  if(!cleanKeys(data,['version','tick','rows','dirty'])||data.version!==1||!isInt(data.tick,0,Number.MAX_SAFE_INTEGER-1000)||!Array.isArray(data.rows)||data.rows.length>maxRows||!Array.isArray(data.dirty)||data.dirty.length>maxRows)throw Error('Bad aetherstone save');
  this.now=data.tick;
  for(const v of data.rows){if(!cleanKeys(v,['p','kind','config','runtime']))throw Error('Bad device record');const r=make(v.p,v.kind,v.config,v.runtime);if(Math.max(r.until,r.due??0)>this.now+61)throw Error('Timer out of range');this.addRow(r,false);}
  for(const k of data.dirty){if(typeof k!=='string'||!this.rows.has(k)||this.dirty.has(k))throw Error('Bad pending device key');this.dirty.add(k)}
  // Older saves used omnidirectional conductors. Re-evaluate the stored graph once.
  for(const k of this.rows.keys())this.dirty.add(k);
 }
 addRow(r,notify=true){const k=cellKey(r.p);const cells=cellsOf(r);if(this.rows.size>=maxRows||this.owners.size+cells.length>24000||cells.some(p=>!isCell(p)||this.owners.has(cellKey(p))))throw Error('Device limit or occupied cell');this.rows.set(k,r);let kinds=this.byKind.get(r.kind);if(!kinds)this.byKind.set(r.kind,kinds=new Set());kinds.add(k);this.topologyRevision++;this.nearCache.clear();this.visualTouch(r.p);for(const p of cells)this.owners.set(cellKey(p),k);const ck=chunkKey(r.p);if(!this.chunks.has(ck))this.chunks.set(ck,new Set());this.chunks.get(ck).add(k);if(r.until>this.now||r.due!==null)this.timers.add(k);if(notify){this.revision++;this.changed.add(k);for(const p of cells)this.touch(p)}return r;}
 place(p,kind,raw={},worldRead=()=>0){const r=make(p,kind,raw,{watched:kind==='observer'?worldRead(add(p,opposite(raw.dir??0))):null});return this.addRow(r)}
 get(p){const k=Array.isArray(p)?cellKey(p):p;return this.rows.get(this.owners.get(k)??k)}
 output(p,face,channel=0){const r=this.get(p);return r&&r.channel===channel&&isInt(face,0,5)&&port(r,face)?r.value:0;}
 remove(p){const r=this.get(p);if(!r)return null;const k=cellKey(r.p);this.rows.delete(k);const ks=this.byKind.get(r.kind);ks?.delete(k);if(!ks?.size)this.byKind.delete(r.kind);this.topologyRevision++;this.nearCache.clear();this.visualTouch(r.p);for(const c of cellsOf(r))this.owners.delete(cellKey(c));this.dirty.delete(k);this.timers.delete(k);this.changed.delete(k);const ck=chunkKey(r.p),set=this.chunks.get(ck);set.delete(k);if(!set.size)this.chunks.delete(ck);this.revision++;for(const c of cellsOf(r))this.touch(c);return r;}
 touch(p){let affected=false;const mark=a=>{const q=this.get(a);if(q){this.dirty.add(cellKey(q.p));affected=true}};mark(p);for(let d=0;d<6;d++){const a=add(p,d);mark(a);for(let e=d+1;e<6;e++)if((d>>1)!==(e>>1))mark(add(a,e))}return affected}
 // A conductor lives on the face of its supporting block. Cardinal neighbours
 // share that plane; a second conductor can wrap around a shared solid's
 // outside edge. A solid in the intervening cell blocks the corner.
 wireNeighbor(r,d,worldRead=()=>0){
  if(r.kind!=='wire'||!tangent(r,d))return null;
  const p=add(r.p,d),q=this.get(p),face=opposite(d);
  if(q&&MACHINES.has(q.kind)&&cellKey(p)!==cellKey(q.p))return null;
  if(q)return q.channel===r.channel&&(q.kind==='wire'?q.mount===r.mount:port(q,face)||receives(q,face,r))?{q,face,corner:false}:null;
  const corner=this.get(add(p,r.mount));
  return corner?.kind==='wire'&&corner.channel===r.channel&&corner.mount===face&&!worldRead(p)?{q:corner,face:opposite(r.mount),corner:true}:null;
 }
 connections(r,worldRead=()=>0){if(!r||r.kind!=='wire')return 0;let mask=0;for(let d=0;d<6;d++)if(this.wireNeighbor(r,d,worldRead))mask|=1<<d;return mask;}
 terminals(r,worldRead=()=>0,p=r?.p){if(!r||r.kind==='wire')return [];const out=[];for(let d=0;d<6;d++){const q=this.get(add(p,d));if(q?.kind==='wire'&&this.wireNeighbor(q,opposite(d),worldRead)?.q===r)out.push({dir:d,mount:q.mount,value:q.value})}return out;}
 
 edit(p,raw,worldRead=()=>0){const r=this.get(p);if(!r)return false;
  if(PLATFORMS.has(r.kind)&&['dir','travel','heading'].some(k=>raw[k]!==undefined&&raw[k]!==r[k]))throw Error('Recover and rebuild to change the reserved route.');
  if(PISTONS.has(r.kind)&&r.value&&raw.dir!==undefined&&raw.dir!==r.dir)throw Error('Retract piston before changing direction.');
  const old=r.dir;Object.assign(r,config(r.kind,{...cfgOf(r),...raw}));if(r.kind==='observer'&&old!==r.dir)r.watched=worldRead(add(p,opposite(r.dir)));if(r.due!==null){r.due=null;r.next=r.value;if(r.until<=this.now)this.timers.delete(cellKey(p))}for(const c of cellsOf(r))this.touch(c);this.visualTouch(r.p);this.revision++;return true;}
 use(p){const r=this.get(p);if(!r)return false;if(r.kind==='lever'){r.toggle=!r.toggle;this.touch(p);this.visualTouch(r.p);this.revision++;return true}if(r.kind==='button'){this.pulse(r.p,15,r.delay);return true}
  if(r.kind==='bell'&&['either','manual'].includes(r.control)){if(r.until<=this.now)this.pulse(r.p,15,10);return true}
  if((MOVING.has(r.kind)||PLATFORMS.has(r.kind)||r.kind==='lantern'||HOME_LIGHTS.has(r.kind))&&['either','manual'].includes(r.control)){r.toggle=!r.toggle;this.touch(r.p);this.revision++;return true}return false;}
 pulse(p,value=15,ticks=2){const r=this.get(p);if(!r||!timed.has(r.kind)||r.kind==='repeater')return false;r.until=Math.max(r.until,this.now+1+Math.max(1,Math.min(60,Math.trunc(ticks))));r.pulseValue=clamp(value);this.timers.add(cellKey(p));this.touch(p);this.visualTouch(r.p);this.revision++;return true;}
 sample(p,v){const r=this.get(p);if(!r||!sensors.has(r.kind))return false;v=clamp(v);if(v!==r.sensor){r.sensor=v;this.touch(p);this.revision++;return true}return false;}
 *recordsOf(kind){for(const k of this.byKind.get(kind)??[]){const r=this.rows.get(k);if(r)yield r}}
 visualTouch(p){const n=++this.visualSerial;for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++){const c=[Math.floor((p[0]+x*2)/16),Math.floor((p[1]+y*2)/16),Math.floor((p[2]+z*2)/16)];this.visualChunks.set(cellKey(c),n)}if(this.visualChunks.size>65536){const cutoff=n-10000;for(const [k,v] of this.visualChunks)if(v<cutoff)this.visualChunks.delete(k)}}
 visualStamp(p,range=48){const lo=p.map(x=>Math.floor((x-range)/16)),hi=p.map(x=>Math.floor((x+range)/16));let v=0;for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)v=Math.max(v,this.visualChunks.get(x+','+y+','+z)??0);return v}
 nearby(p,range=16,kind=null){
  const lo=p.map(x=>Math.floor((x-range)/16)),hi=p.map(x=>Math.floor((x+range)/16)),q=lo.join(',')+'|'+hi.join(','),r2=range*range;
  let candidates=this.nearCache.get(q);if(!candidates){candidates=[];const n=(hi[0]-lo[0]+1)*(hi[1]-lo[1]+1)*(hi[2]-lo[2]+1);
   if(n>this.chunks.size*2){const occupied=[];for(const [k,set] of this.chunks){const a=k.split(',').map(Number);if(a.every((v,i)=>v>=lo[i]&&v<=hi[i]))occupied.push([a,set])}occupied.sort((a,b)=>a[0][0]-b[0][0]||a[0][1]-b[0][1]||a[0][2]-b[0][2]);for(const [,set] of occupied)for(const k of set)candidates.push(this.rows.get(k));}
   else for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++)for(const k of this.chunks.get(x+','+y+','+z)??[])candidates.push(this.rows.get(k));
   if(this.nearCache.size>=24)this.nearCache.delete(this.nearCache.keys().next().value);this.nearCache.set(q,candidates);
  }
  const out=[];for(const r of candidates){if(!r||kind&&kind!==r.kind)continue;const dx=r.p[0]+.5-p[0],dy=r.p[1]+.5-p[1],dz=r.p[2]+.5-p[2];if(dx*dx+dy*dy+dz*dz<=r2)out.push(r)}return out;
 }
 input(r,d,readValue,worldRead=()=>0){
  if(r.kind==='wire'){const link=this.wireNeighbor(r,d,worldRead);return link&&port(link.q,link.face)?readValue(link.q):0;}
  const q=this.get(add(r.p,d)),face=opposite(d);
  return q&&q.channel===r.channel&&port(q,face)&&receives(r,d,q)&&(q.kind!=='wire'||this.wireNeighbor(q,face,worldRead)?.q===r)?readValue(q):0;
 }
 pair(r,read=()=>0){if(r.kind!=='tripwire')return null;for(let n=1;n<=12;n++){const p=r.p.map((x,i)=>x+DIRS[r.dir][i]*n),q=this.get(p);if(q)return q.kind==='tripwire'&&q.dir===opposite(r.dir)&&q.channel===r.channel?q:null;if(read(p))return null;}return null;}
 actuatorInput(r,readValue,worldRead){
  let v=0;for(const p of MACHINES.has(r.kind)?[r.p]:cellsOf(r))for(let d=0;d<6;d++){const q=this.get(add(p,d)),face=opposite(d);if(!q||q===r||q.channel!==r.channel||!port(q,face))continue;if(q.kind==='wire'&&this.wireNeighbor(q,face,worldRead)?.q!==r)continue;v=Math.max(v,readValue(q))}return v;
 }
 #calculate(r,readValue,worldRead,inventoryRead,canMove){
  if(POWERED.has(r.kind)){
   const signal=this.actuatorInput(r,readValue,worldRead),active=signal>0;
   if(r.kind==='poweredRail'){
    // Propagate through at most eight matching powered track cells, but only
    // count actual external circuit sources, never each other's stored signal.
    if(active)return 15;const seen=new Set([cellKey(r.p)]),queue=[[r,0]];
    while(queue.length&&seen.size<=96){const [a,h]=queue.shift();if(h>=8)continue;for(const l of railLinks(this,a)){const b=l.r,k=cellKey(b.p);if(b.kind!=='poweredRail'||b.channel!==r.channel||seen.has(k))continue;seen.add(k);if(this.actuatorInput(b,readValue,worldRead)>0)return 15;queue.push([b,h+1])}}
    return 0;
   }
   if(ITEM_MACHINES.has(r.kind))return active?15:0;
   if(r.kind==='bell'){const edge=active&&!r.sensor;r.sensor=active?15:0;if(edge&&r.control!=='manual'&&r.until<=this.now)this.pulse(r.p,15,10);return r.until>this.now?15:0;}
   const desired=(r.control==='signal'?active:r.control==='inverse'?!active:r.control==='manual'?r.toggle:active||r.toggle)?15:0;
   if(MOVING.has(r.kind)&&desired!==r.value&&!canMove(r,desired)){this.dirty.add(cellKey(r.p));return r.value;}return desired;
  }
 
  const input=d=>this.input(r,d,readValue,worldRead),rear=input(opposite(r.dir)),side=Math.max(...sides(r.dir).map(input)),all=()=>Math.max(...DIRS.map((_,d)=>input(d)));
  switch(r.kind){
   case 'source':return r.sourceValue;
   case 'lever':return r.toggle?15:0;
   case 'button':case 'tripwire':case 'target':case 'vibration':case 'lightning':return r.until>this.now?r.pulseValue:0;
   case 'plate':case 'weighted':case 'daylight':case 'detectorRail':return r.sensor;
   case 'wire':return Math.max(...DIRS.map((_,d)=>{const p=this.wireNeighbor(r,d,worldRead)?.q,v=input(d);return p?.kind==='wire'?Math.max(0,v-1):v}));
   case 'torch':return rear?0:15;
   case 'lamp':return all();
   case 'observer':{const v=worldRead(add(r.p,opposite(r.dir)));if(r.watched!==null&&v!==r.watched)this.pulse(r.p,15,1);r.watched=v;return r.until>this.now?r.pulseValue:0;}
   case 'repeater':{
    const locked=sides(r.dir).some(d=>{const q=this.get(add(r.p,d));return q&&['repeater','comparator'].includes(q.kind)&&input(d)>0});
    if(locked){r.due=null;return r.value;}
    const desired=rear?15:0;
    if(desired===r.value){r.due=null;return r.value;}
    if(r.due===null||r.next!==desired){r.due=this.now+r.delay;r.next=desired;this.timers.add(cellKey(r.p));return r.value;}
    if(this.now>=r.due){r.due=null;return desired;}return r.value;
   }
   case 'comparator':{const v=Math.max(rear,clamp(inventoryRead(add(r.p,opposite(r.dir)))));return r.mode==='subtract'?Math.max(0,v-side):v>=side?v:0;}
   case 'gate':{let a=rear>0,b=side>0;switch(r.mode){case'AND':return a&&b?15:0;case'OR':return a||b?15:0;case'XOR':return a!==b?15:0;case'NAND':return a&&b?0:15;case'NOR':return a||b?0:15;case'NOT':return a?0:15;case'LATCH':if(b)r.latch=false;else if(a)r.latch=true;return r.latch?15:0;}}
   default:return 0;
  }
 }
 // Fixed synchronous step: input values are snapped for processed nodes, then
 // written together. Dirty frontier is insertion-ordered; never processes more than
 // budget nodes per tick, so feedback oscillates across ticks, not an infinite loop.
 step(worldRead=()=>0,inventoryRead=()=>0,canMove=()=>true){
  this.now++;
  for(const k of [...this.timers].sort()){const r=this.rows.get(k);if(!r){this.timers.delete(k);continue}if(r.until>0&&r.until<=this.now){r.until=0;this.dirty.add(k)}if(r.due!==null&&r.due<=this.now)this.dirty.add(k);if(!r.until&&r.due===null)this.timers.delete(k);}
  const plan=[];for(const k of this.dirty){this.dirty.delete(k);const r=this.rows.get(k);if(r)plan.push(r);if(plan.length>=budget)break;}
  const values=new Map(plan.map(r=>[cellKey(r.p),r.value]));
  const next=plan.map(r=>[r,clamp(this.#calculate(r,q=>values.get(cellKey(q.p))??q.value,worldRead,inventoryRead,canMove))]);
  for(const [r,v] of next)if(r.value!==v){const before=r.value,prior=PISTONS.has(r.kind)?cellsOf(r):null;r.value=v;if(prior){for(const p of prior)this.owners.delete(cellKey(p));for(const p of cellsOf(r))this.owners.set(cellKey(p),cellKey(r.p))}if(!!before!==!!v)this.changed.add(cellKey(r.p));this.revision++;this.visualTouch(r.p);for(const p of cellsOf(r))this.touch(p)}
  return {processed:plan.length,pending:this.dirty.size,active:this.rows.size};
 }
 flushMarkers(){const rows=[];for(const k of this.changed){const r=this.rows.get(k);if(r)rows.push(...markersOf(r))}this.changed.clear();return rows;}
 save(){return {version:1,tick:this.now,rows:[...this.rows.values()].sort((a,b)=>cellKey(a.p).localeCompare(cellKey(b.p))).map(r=>({p:[...r.p],kind:r.kind,config:cfgOf(r),runtime:runtimeOf(r)})),dirty:[...this.dirty]}}
 validateWorld(read){for(const r of this.rows.values())for(const m of markersOf(r))if(read(m.slice(0,3))!==m[3])throw Error('Aetherstone marker mismatch at '+m.slice(0,3));return true;}
}
// Flat-color native geometry; shape is identical when lit or unlit.
// The directed arrow is added at runtime by the selection HUD.
export function deviceParts(kind,{box,cube},active=false,part=0){
 if(MACHINES.has(kind)){if(PLATFORMS.has(kind)&&part>0)return [];return machineGeometry({kind,p:[0,0,0],dir:kind==='elevator'?4:0,mount:5,value:active?15:0,travel:4,heading:0,progress:0},part===0?[0,0,0]:[1,0,0],part).parts;}
 if(UTILITY.has(kind))return utilityGeometry({p:[0,0,0],kind,dir:2,mount:5,value:active?15:0,hinge:false,tint:0,text:''},part,0).parts;
 const b=(x0,y0,z0,x1,y1,z1)=>box(x0,y0,x1,y1,z0,z1);
 const base=()=>b(.16,0,.16,.84,.12,.84);
 switch(kind){
 case 'wire':return [b(.42,.006,.42,.58,.085,.58)];
 case 'source':return [b(.1,.05,.1,.9,.95,.9)];
 case 'torch':return [base(),b(.42,.12,.42,.58,.8,.58),b(.29,.8,.29,.71,.98,.71)];
 case 'lever':return [b(.22,.008,.22,.78,.13,.78),b(.42,.13,.42,.58,.61,.58)];
 case 'button':return [base(),b(.32,.12,.32,.68,.22,.68)];
 case 'plate':case 'weighted':return [b(.03,.012,.03,.97,.085,.97)];
 case 'repeater':return [base(),b(.26,.12,.2,.38,.32,.8),b(.62,.12,.2,.74,.32,.8)];
 case 'comparator':return [base(),b(.36,.12,.2,.64,.48,.42),b(.2,.12,.62,.4,.35,.82),b(.6,.12,.62,.8,.35,.82)];
 case 'observer':return [b(.14,.1,.14,.86,.85,.86),b(.35,.85,.35,.65,.95,.65)];
 case 'daylight':return [base(),b(.2,.12,.2,.8,.3,.8)];
 case 'tripwire':return [base(),b(.42,.12,.42,.58,.52,.58),b(.42,.52,.42,.84,.62,.58)];
 case 'target':return [b(.12,0,.12,.88,1,.88)];
 case 'vibration':return [base(),b(.35,.12,.35,.65,.6,.65),b(.24,.6,.24,.76,.74,.76)];
 case 'lightning':return [base(),b(.43,.12,.43,.57,.95,.57)];
 case 'gate':return [base(),b(.22,.12,.22,.78,.35,.78),b(.41,.35,.41,.59,.52,.59)];
 case 'lamp':return [base(),b(.28,.12,.28,.72,.76,.72),b(.2,.76,.2,.8,.88,.8)];
 }return [cube];
}

// Shared visual AND precise selectable geometry. Local Y points away from the
// mounting face, X/Z run along the support; all transforms preserve winding.
// The curved-looking switch is actually a rigid hinged lever with two poses.
const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
function mountFrame(mount,dir=0){
 const n=DIRS[opposite(mount)],preferred=DIRS[dir]??DIRS[0];
 const u=dot(n,preferred)===0?preferred:DIRS.find(v=>dot(n,v)===0),v=cross(u,n);
 const o=n.map(x=>.5-.5*x);
 return {u,n,v,point:([x,y,z])=>o.map((a,i)=>a+u[i]*(x-.5)+n[i]*y+v[i]*(z-.5))};
}
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
function cuboid(lo,hi,transform,color){
 const points=[[lo[0],lo[1],lo[2]],[hi[0],lo[1],lo[2]],[hi[0],hi[1],lo[2]],[lo[0],hi[1],lo[2]],[lo[0],lo[1],hi[2]],[hi[0],lo[1],hi[2]],[hi[0],hi[1],hi[2]],[lo[0],hi[1],hi[2]]].map(transform);
 const center=points[0].map((_,i)=>points.reduce((v,p)=>v+p[i],0)/points.length);
 const faces=[[3,2,1,0],[4,5,6,7],[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5]].map(idx=>{
  let vs=idx.map(i=>points[i]),c=cross(sub(vs[1],vs[0]),sub(vs[2],vs[0]));if(dot(c,sub(vs[0],center))<0){vs=vs.slice().reverse();c=c.map(x=>-x)}const l=Math.hypot(...c),normal=c.map(x=>x/l);
  return {points:vs,normal,plane:dot(normal,vs[0]),color};
 });
 return {vertices:points,faces,planes:faces.map(({normal,plane})=>({normal,plane}))};
}
const geometryCache=new Map();
export function surfaceGeometry(r,mask=0){
 if(!r||!['wire','lever','button'].includes(r.kind))return null;
 const key=[r.kind,r.mount,r.kind==='wire'?0:r.dir,mask,!!r.value,!!r.toggle].join(':');
 if(geometryCache.has(key))return geometryCache.get(key);
 const frame=mountFrame(r.mount,r.kind==='wire'?0:r.dir),parts=[];
 const add=(lo,hi,color,transform=frame.point)=>parts.push(cuboid(lo,hi,transform,color));
 if(r.kind==='wire'){
  const active=r.value>0,color=hex(active?'#ff682c':'#a05233'),dark=hex(active?'#cf3b19':'#703b2b');
  // Thin copper traces on a backing. No spur exists unless the port is connected.
  const strip=(lo,hi)=>{add([lo[0],.008,lo[1]],[hi[0],.045,hi[1]],dark);add([lo[0]+.012,.045,lo[1]+.012],[hi[0]-.012,.073,hi[1]-.012],color)};
  strip([.40,.40],[.60,.60]);
  for(let d=0;d<6;d++)if(mask&(1<<d)&&tangent(r,d)){
   const a=dot(DIRS[d],frame.u),b=dot(DIRS[d],frame.v);
   if(a<0)strip([0,.44],[.40,.56]);else if(a>0)strip([.60,.44],[1,.56]);else if(b<0)strip([.44,0],[.56,.40]);else if(b>0)strip([.44,.60],[.56,1]);
   // The backing touches the neighbouring cell; the highlight stops at the tiny bevel.
  }
 }else if(r.kind==='lever'){
  add([.20,.006,.25],[.80,.095,.75],hex('#59432d'));
  add([.25,.095,.30],[.75,.15,.70],hex('#b28b49'));
  add([.41,.15,.38],[.59,.28,.62],hex('#77736c'));
  const a=(r.toggle?1:-1)*Math.PI*.27,cs=Math.cos(a),sn=Math.sin(a);
  const hinged=([x,y,z])=>frame.point([.5+x*cs+y*sn,.24-x*sn+y*cs,.5+z]);
  add([-.045,0,-.055],[.045,.49,.055],hex('#c4beb0'),hinged);
  add([-.09,.43,-.105],[.09,.57,.105],hex(r.toggle?'#e8bc54':'#8b6937'),hinged);
 }else{
  add([.24,.008,.24],[.76,.11,.76],hex('#726859'));
  add([.35,.11,.35],[.65,r.value?.15:.24,.65],hex(r.value?'#e5b24d':'#aa8a53'));
 }
 const geom={parts,faces:parts.flatMap(p=>p.faces)};if(geometryCache.size>=512)geometryCache.delete(geometryCache.keys().next().value);geometryCache.set(key,geom);return geom;
}
// A visible termination takes the surface trace into the neighbouring device.
export function terminalGeometry(dir,mount,value){
 const f=mountFrame(mount),a=dot(DIRS[dir],f.u),b=dot(DIRS[dir],f.v),c=hex(value?'#ff682c':'#a05233');
 if(!a&&!b)return [];
 const lo=a<0?[0,.012,.445]:a>0?[.5,.012,.445]:b<0?[.445,.012,0]:[.445,.012,.5];
 const hi=a<0?[.5,.072,.555]:a>0?[1,.072,.555]:b<0?[.555,.072,.5]:[.555,.072,1];
 return [cuboid(lo,hi,f.point,c)];
}

// UT02. Every utility form is authored in unit cells. Rendering and physical
// ray/sweep tests consume the identical convex pieces; no invisible cube doors.
export const LAMP_TINTS=Object.freeze([[1,.72,.33],[.35,.72,1],[.55,1,.48],[1,.35,.25],[.79,.46,1],[1,.96,.86]]);
const utilCache=new Map(),rgb=hex;
const wood=rgb('#81552b'),woodDark=rgb('#533922'),woodTrim=rgb('#b98b51'),iron=rgb('#727d83'),darkIron=rgb('#414b52'),brass=rgb('#bd934f');
const clamp01=n=>Math.max(0,Math.min(1,n));
function utilityFrame(dir=2){const v=DIRS[dir<4?dir:2],n=[0,1,0],u=cross(n,v);return ([x,y,z])=>[.5+u[0]*(x-.5)+v[0]*(z-.5),y,.5+u[2]*(x-.5)+v[2]*(z-.5)];}
export function fenceMask(r,network,worldRead=()=>0,isSolid=(p,id)=>id!==0&&!markerInfo(id)){
 if(!r||!['fence','ironfence'].includes(r.kind))return 0;let mask=0;
 for(let d=0;d<4;d++){const p=add(r.p,d),q=network.get(p);if(q&&q!==r&&FENCES.has(q.kind)&&q.p[1]===r.p[1]&&(q.kind!=='fencegate'||(q.dir>>1)!==(d>>1)))mask|=1<<d;else if(!q&&isSolid(p,worldRead(p)))mask|=1<<d;}
 return mask;
}
// Readable raised block lettering; exact sign text (including Unicode) is
// retained in save and in the reading panel. Unsupported glyphs show '?'.
const FONT={
 A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'101111111111101',O:'010101101101010',P:'110101110100100',Q:'010101101111011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
 '0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100110101010','7':'111001010010010','8':'010101010101010','9':'010101011001110','?':'110001010000010','!':'010010010000010','.':'000000000000010',':':'000010000010000','-':'000000111000000','/':'001001010100100',' ':'000000000000000'
};
function letterFaces(text,frame,z,y0,y1){
 const rows=text.toUpperCase().split('\n').slice(0,3),out=[];const dy=Math.min(.085,(y1-y0)/Math.max(1,rows.length)/6),dx=Math.min(.026,.86/Math.max(4,...rows.map(x=>x.length*4)));
 for(let line=0;line<rows.length;line++){const chars=Array.from(rows[line]).slice(0,20),x0=.5-chars.length*4*dx/2,y=y1-line*6*dy;
  chars.forEach((ch,j)=>{const glyph=FONT[ch]??FONT['?'];for(let i=0;i<15;i++)if(glyph[i]==='1'){
   const x=x0+(j*4+i%3)*dx,yy=y-Math.floor(i/3)*dy;
   const points=[[x,yy-dy*.78,z],[x+dx*.78,yy-dy*.78,z],[x+dx*.78,yy,z],[x,yy,z]].map(frame);
   out.push({points,normal:cross(sub(points[1],points[0]),sub(points[2],points[0])).map(v=>v/(dx*.78*dy*.78)),color:rgb('#eee0ad')});
  }});
 }return out;
}
function frustum(cx,cy,cz,y0,y1,r0,r1,frame,color,sides=8){
 const pts0=Array.from({length:sides},(_,i)=>{const a=2*Math.PI*i/sides;return frame([cx+Math.cos(a)*r0,cy+y0,cz+Math.sin(a)*r0])}),pts1=Array.from({length:sides},(_,i)=>{const a=2*Math.PI*i/sides;return frame([cx+Math.cos(a)*r1,cy+y1,cz+Math.sin(a)*r1])});
 const p=[pts0,pts1.slice().reverse()];for(let i=0;i<sides;i++){const j=(i+1)%sides;p.push([pts0[j],pts0[i],pts1[i],pts1[j]])}
 const faces=p.map(points=>{const n=cross(sub(points[1],points[0]),sub(points[2],points[0])),l=Math.hypot(...n),normal=n.map(v=>v/l);return {points,normal,plane:dot(normal,points[0]),color}});
 return {vertices:[...pts0,...pts1],faces,planes:faces.map(({normal,plane})=>({normal,plane}))};
}
export function utilityGeometry(r,part=0,mask=0,time=0){
 if(!UTILITY.has(r?.kind)||part<0||part>=heightOf(r.kind))return null;
 const ring=r.kind==='bell'&&r.value?Math.floor(time)%6:0,key=[r.kind,r.dir,r.mount,!!r.value,r.hinge,part,mask,r.tint,ring,r.text].join('|');if(utilCache.has(key))return utilCache.get(key);
 const parts=[],annotations=[];let frame=utilityFrame(r.dir),open=!!r.value,metal=['irondoor','irontrap','portcullis','ironfence'].includes(r.kind),primary=metal?iron:wood,trim=metal?darkIron:woodTrim;
 const box=(a,b,col=primary,xf=frame)=>parts.push(cuboid(a,b,xf,col));
 const upright=(x,z,w=.08)=>box([x,0,z],[x+w,1,z+w],trim);
 if(['wooddoor','irondoor','fencegate'].includes(r.kind)){
  const gate=r.kind==='fencegate',h=gate&&part===1?.48:1;
  box([.01,0,.06],[.075,h,.22],trim);box([.925,0,.06],[.99,h,.22],trim);
  const mirror=([x,y,z])=>frame([r.hinge?1-x:x,y,z]);
  const leaf=([x,y,z])=>mirror(open?[.10+z-.10,y,.10+x-.10]:[x,y,z]);
  // 90° swing stays within the reserved opening. Two matching slices form
  // an upright panel; gate rails remain open between the planks.
  if(gate){box([.08,0,.075],[.15,h,.17],primary,leaf);box([.85,0,.075],[.92,h,.17],primary,leaf);if(part===0){for(const y of [.40,.82])box([.1,y,.08],[.90,y+.11,.18],primary,leaf)}else box([.1,.14,.08],[.90,.25,.18],primary,leaf)}
  else{
   box([.08,.005,.075],[.92,.995,.175],primary,leaf);
   for(const y of [.045,.88])box([.12,y,.055],[.88,y+.075,.195],trim,leaf);
   if(!metal)for(const x of [.27,.49,.71])box([x,.08,.057],[x+.015,.88,.075],woodDark,leaf);else for(const x of [.30,.68])box([x,.10,.05],[x+.045,.89,.19],trim,leaf);
   if(part===0)box([.76,.78,.045],[.88,.86,.19],brass,leaf);
  }
 }else if(r.kind==='trapdoor'||r.kind==='irontrap'){
  // Closed panel spans the top of a pit at foot level; opened panel stands
  // vertically along the supporting edge. No imaginary floor when opened.
  const leaf=([x,y,z])=>frame(open?[x,z,.04+y]:[x,y,z]);
  box([.025,.02,.025],[.975,.15,.975],primary,leaf);
  for(const x of [.10,.30,.50,.70,.90])box([x,.145,.05],[x+.035,.18,.95],trim,leaf);
  box([.43,.17,.76],[.57,.22,.91],brass,leaf);
  box([.06,.005,.005],[.94,.11,.08],trim);
 }else if(r.kind==='portcullis'){
  // Guides occupy the edges; either the bottom two or upper two slices
  // contain the same raised lattice. Keep headroom above the closed opening.
  box([.01,0,.34],[.085,1,.66],darkIron);box([.915,0,.34],[.99,1,.66],darkIron);
  if((open?part>=2:part<2)){
   for(const x of [.12,.32,.52,.72,.87])box([x,0,.44],[Math.min(.94,x+.047),1,.56],iron);
   for(const y of [.09,.85])box([.085,y,.41],[.915,y+.075,.59],darkIron);
  }
  if(part===3)box([.05,.84,.30],[.95,.99,.70],brass);
 }else if(['fence','ironfence'].includes(r.kind)){
  frame=p=>p;const h=part?.48:1;
  box([.38,0,.38],[.62,h,.62],primary);if(part)box([.33,.38,.33],[.67,.48,.67],trim);
  const ys=part?[.13]:[.42,.84],width=metal?.08:.13;
  for(let d=0;d<4;d++)if(mask&(1<<d))for(const y of ys){
   const lo=[.5-width/2,y,.5-width/2],hi=[.5+width/2,y+width,.5+width/2],axis=d>>1===0?0:2;
   if(d%2===0)hi[axis]=1;else lo[axis]=0;box(lo,hi,primary);
  }
 }else if(r.kind==='lantern'){
  frame=mountFrame(r.mount,r.dir).point;
  box([.30,.008,.30],[.70,.09,.70],darkIron);
  box([.34,.10,.34],[.66,.60,.66],open?LAMP_TINTS[r.tint].map(v=>Math.min(1,v*.93+.07)):rgb('#514944'));if(open)for(const f of parts.at(-1).faces)f.emissive=true;
  for(const x of [.30,.65])for(const z of [.30,.65])box([x,.09,z],[x+.05,.67,z+.05],iron);
  box([.27,.61,.27],[.73,.70,.73],darkIron);box([.38,.70,.38],[.62,.78,.62],brass);
 }else if(r.kind==='sign'){
  const wall=r.mount<4;frame=utilityFrame(wall?opposite(r.mount):r.dir);
  const z=wall?.035:.44,y0=wall?.25:.45,y1=wall?.91:.96;
  if(!wall)box([.44,0,.45],[.56,.65,.55],woodDark);
  box([.025,y0,z],[.975,y1,z+.09],wood);
  box([.025,y0,z+.09],[.975,y0+.045,z+.105],woodTrim);
  box([.025,y1-.045,z+.09],[.975,y1,z+.105],woodTrim);
  annotations.push(...letterFaces(r.text,frame,z+.107,y0+.10,y1-.08));
 }else if(PHYSICAL_KINDS.has(r.kind)){
  frame=p=>p;const col=rgb(DEVICES[r.kind].off);
  if(r.kind==='tnt'){
   box([.01,0,.01],[.99,1,.99],open?rgb('#f2704d'):col);
   // White paper band, red end caps and readable block markings.
   box([0,.36,0],[1,.64,1],rgb('#e8dbbd'));
   for(let d=0;d<4;d++){const f=utilityFrame(d);annotations.push(...letterFaces('TNT',f,1.003,.36,.59).map(q=>({...q,color:rgb('#362d28')})));}
   for(const x of [.12,.40,.68])for(const z of [.12,.40,.68])box([x,.985,z],[x+.19,1,z+.19],rgb('#84382c'));
   box([.46,1,.46],[.54,1.06,.54],open?rgb('#ffe49b'):rgb('#3b3330'));
  }else if(r.kind==='web'){
   // Two diagonal transparent plane silhouettes. The only visible pixels
   // are fine radial threads and the curved rings between the spokes.
   for(const flip of [false,true]){
    const xf=([u,y,w])=>[u+(flip?w:-w),y,(flip?1-u:u)+w];
    // Thin invisible slab for aiming through the open holes. Not solid.
    const select=cuboid([.015,.015,-.012],[.985,.985,.012],xf,col);select.faces=[];parts.push(select);
    const center=[.48,.53],ends=[[.06,.06],[.49,.045],[.96,.05],[.97,.50],[.95,.95],[.51,.96],[.04,.96],[.035,.49]];
    const at=(i,t)=>center.map((v,j)=>v+(ends[i][j]-v)*t);
    const thread=(a,b,width,color)=>{
     const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<1e-6)return;
     const ox=-dy/l*width/2,oy=dx/l*width/2;
     const poly=[[a[0]+ox,a[1]+oy,0],[b[0]+ox,b[1]+oy,0],[b[0]-ox,b[1]-oy,0],[a[0]-ox,a[1]-oy,0]].map(xf);
     const n=cross(sub(poly[1],poly[0]),sub(poly[2],poly[0])),len=Math.hypot(...n),normal=n.map(v=>v/len);
     annotations.push({points:poly,normal,color},{points:poly.slice().reverse(),normal:normal.map(v=>-v),color});
    };
    for(let i=0;i<8;i++)thread(center,ends[i],.014,rgb('#eee9db'));
    for(const radius of [.19,.37,.56,.76,.94])for(let i=0;i<8;i++){
     const a=at(i,radius),b=at((i+1)%8,radius),mid=a.map((v,j)=>(v+b[j])*.5*.90+center[j]*.10);
     thread(a,mid,.010,rgb('#dcd8ca'));thread(mid,b,.010,rgb('#dcd8ca'));
    }
   }
  }else if(r.kind==='powderSnow'){
   box([0,0,0],[1,.99,1],col);
   for(const [x,z] of [[.09,.12],[.44,.61],[.75,.26]])box([x,.99,z],[x+.18,1,z+.15],rgb('#f4faff'));
  }else if(r.kind==='sponge'||r.kind==='wetSponge'){
   box([0,0,0],[1,1,1],col);
   const hole=rgb(r.kind==='sponge'?'#786b2e':'#475b37');
   for(let d=0;d<4;d++){const f=utilityFrame(d);for(const [x,y,w] of [[.16,.16,.12],[.59,.25,.17],[.32,.64,.18],[.77,.77,.10]])box([x,y,.997],[x+w,y+w,1],hole,f)}
   for(const [x,z,w] of [[.15,.57,.16],[.61,.16,.18],[.67,.75,.14]])box([x,.998,z],[x+w,1,z+w],hole);
  }else if(r.kind==='magma'||r.kind==='soulSand'){
   box([0,0,0],[1,1,1],col);const lit=rgb(r.kind==='magma'?'#e87935':'#ad9076');
   for(let d=0;d<4;d++){const f=utilityFrame(d);for(const [x,y,w,h] of [[.1,.18,.58,.07],[.58,.25,.09,.48],[.25,.70,.65,.07]])box([x,y,.997],[x+w,y+h,1],lit,f)}
   box([.1,.997,.20],[.86,1,.28],lit);box([.62,.997,.28],[.70,1,.82],lit);
  }else if(r.kind==='dripstone'){
   const f=([x,y,z])=>[x,r.mount===4?1-y:y,z];
   parts.push(frustum(.5,0,.5,0,.36,.39,.28,f,col,8));
   parts.push(frustum(.5,0,.5,.36,.69,.28,.16,f,rgb('#a78b70'),8));
   parts.push(frustum(.5,0,.5,.69,.99,.16,.015,f,rgb('#bfa28b'),8));
   // Inverting Y mirrors the winding; restore outward normals.
   if(r.mount===4)for(const p of parts){for(const f of p.faces){f.points.reverse();f.normal=f.normal.map(v=>-v);f.plane=-f.plane}p.planes=p.faces.map(({normal,plane})=>({normal,plane}));}
  }else{
   parts.push(frustum(.5,0,.5,.05,.27,.34,.46,frame,col,7));
   parts.push(frustum(.5,0,.5,.27,.77,.46,.37,frame,rgb('#9a8b7c'),7));
   parts.push(frustum(.5,0,.5,.77,.99,.37,.12,frame,rgb('#aba092'),7));
  }
 }else if(CIVIC_FURNITURE.has(r.kind)){
  const table=r.kind==='table',lo=table?.08:.19,hi=1-lo,seat=table?.76:.43;
  for(const x of [lo,hi-.085])for(const z of [lo,hi-.085])box([x,0,z],[x+.085,seat,z+.085],woodDark);
  box([lo-.035,seat,lo-.035],[hi+.035,seat+.085,hi+.035],woodTrim);
  for(const z of [lo,hi-.065])box([lo,seat-.10,z],[hi,seat,z+.065],wood);
  if(!table){for(const x of [lo,hi-.08])box([x,seat+.085,lo],[x+.08,.99,lo+.065],woodDark);
    for(const y of [.65,.88])box([lo,y,lo],[hi,y+.09,lo+.07],woodTrim);}
 }else if(HOME_KINDS.has(r.kind)){
  const c=rgb(DEVICES[r.kind].off),cloth=rgb(['#d9c6a2','#964952','#477e84','#6c5792','#cf9a47','#587e4d'][r.tint??0]),cream=rgb('#e1d9c6'),terra=rgb('#ab694a'),soil=rgb('#624a32');
  if(HOME_BEDS.has(r.kind)){
   const roll=r.kind==='bedroll',y=roll?.03:.29;
   if(!roll){for(const x of [.10,.80])for(const z of part?[.78]:[.10])box([x,0,z],[x+.12,.27,z+.12],woodDark);box([.055,.19,0],[.945,.32,1],wood)}
   else box([.07,0,0],[.93,.075,1],cloth);
   box([.09,y+.06,0],[.91,y+.20,1],cream);
   box([.07,y+.20,0],[.93,y+.245,part?.68:1],cloth);
   if(part){box([.22,y+.20,.67],[.78,y+.32,.91],cream);if(!roll){box([.07,0,.925],[.93,.74,.99],woodDark);box([.03,.67,.90],[.97,.76,1],woodTrim)}}
   for(const x of [.12,.83])box([x,y+.23,0],[x+.04,y+.251,part?.65:1],rgb('#b2a081'));
  }else if(r.kind==='cropBed'){
   box([.03,.01,.03],[.97,.15,.97],woodDark);box([.10,.14,.10],[.90,.25,.90],soil);for(const x of [.025,.875])box([x,.01,.04],[x+.10,.30,.96],woodTrim);for(const z of [.025,.875])box([.12,.01,z],[.88,.30,z+.10],woodTrim);
  }else if(r.kind==='flowerpot'||r.kind==='planter'){
   if(r.kind==='flowerpot'){parts.push(frustum(.5,0,.5,0,.08,.20,.23,frame,terra,10));parts.push(frustum(.5,0,.5,.08,.33,.23,.32,frame,terra,10));parts.push(frustum(.5,0,.5,.33,.40,.34,.34,frame,rgb('#bf805c'),10));parts.push(frustum(.5,0,.5,.40,.405,.275,.275,frame,soil,10))}
   else{box([.06,.01,.09],[.94,.33,.91],wood);box([.035,.32,.065],[.965,.40,.935],woodTrim);box([.11,.394,.14],[.89,.401,.86],soil);for(const x of [.15,.80])box([x,0,.10],[x+.04,.36,.90],woodDark)}
  }else if(r.kind==='campfire'||r.kind==='cookingFire'){
   for(const [x,z] of [[.12,.20],[.39,.09],[.69,.19],[.80,.55],[.55,.82],[.20,.73]])box([x,.01,z],[x+.16,.14,z+.16],rgb('#89817a'));
   box([.19,.05,.41],[.81,.18,.58],woodDark);box([.41,.15,.20],[.58,.25,.80],wood);
   if(open)for(const [x,z,h] of [[.38,.42,.56],[.56,.48,.72],[.45,.65,.47]])annotations.push(...frustum(x,0,z,.19,h,.13,.015,frame,rgb('#ff9d32'),5).faces.map(f=>({...f,emissive:true})));
   if(r.kind==='cookingFire'){for(const x of [.18,.77])box([x,.13,.24],[x+.06,.62,.76],darkIron);for(const z of [.27,.46,.65])box([.17,.58,z],[.83,.63,z+.045],iron);}
  }else if(r.kind==='candle'||r.kind==='walltorch'){
   frame=mountFrame(r.mount,r.dir).point;
   if(r.kind==='walltorch'&&r.mount<4){
    // A wall sconce rises at 30 degrees away from vertical, always toward
    // open space, irrespective of the player's placement direction. The
    // bracket is flush to the actual supporting face; the flame rises in Y.
    const n=DIRS[opposite(r.mount)],up=[0,1,0],side=cross(up,n),wall=n.map((v,i)=>i===1?.32:.5-.5*v);
    const plate=([x,y,z])=>wall.map((v,i)=>v+side[i]*(x-.5)+n[i]*y+up[i]*(z-.5));
    box([.36,.004,.33],[.64,.055,.67],darkIron,plate);
    box([.44,.05,.43],[.56,.225,.57],iron,plate);
    for(const z of [.38,.62])box([.47,.055,z-.027],[.53,.071,z+.027],brass,plate);
    const a=n.map((v,i)=>v*.5+up[i]*Math.sqrt(.75)),v=cross(side,a),origin=wall.map((q,i)=>i===1?.155:q+n[i]*.085);
    const torch=([x,y,z])=>origin.map((q,i)=>q+side[i]*(x-.5)+a[i]*y+v[i]*(z-.5));
    box([.445,.025,.445],[.555,.55,.555],wood,torch);
    box([.40,.40,.40],[.60,.62,.60],darkIron,torch);
    box([.385,.59,.385],[.615,.655,.615],iron,torch);
    const cup= torch([.5,.65,.5]),vertical=([x,y,z])=>[cup[0]+x-.5,cup[1]+y,cup[2]+z-.5];
    if(open){const fire=frustum(.5,0,.5,.005,.225,.075,.008,vertical,rgb('#ffd46b'),6);for(const f of fire.faces)f.emissive=true;parts.push(fire)}
   }else{
    if(r.kind==='candle'){parts.push(frustum(.5,0,.5,.02,.06,.18,.18,frame,brass,8));parts.push(frustum(.5,0,.5,.06,.42,.09,.08,frame,cream,8));box([.48,.42,.48],[.52,.47,.52],darkIron)}
    else{box([.43,.02,.43],[.57,.55,.57],wood);box([.39,.40,.39],[.61,.64,.61],darkIron)}
    if(open){const fire=frustum(.5,0,.5,r.kind==='candle'?.45:.63,r.kind==='candle'?.65:.92,.07,.01,frame,rgb('#ffd46b'),6);for(const f of fire.faces)f.emissive=true;parts.push(fire)}
   }
  }else if(r.kind==='barrel'){
   parts.push(frustum(.5,0,.5,.025,.19,.35,.42,frame,wood,12));parts.push(frustum(.5,0,.5,.19,.65,.42,.42,frame,woodTrim,12));parts.push(frustum(.5,0,.5,.65,.87,.42,.35,frame,wood,12));
   for(const y of [.15,.64])parts.push(frustum(.5,0,.5,y,y+.06,.43,.43,frame,darkIron,12));
   parts.push(frustum(.5,0,.5,.87,.90,.35,.35,frame,woodDark,12));
  }else if(r.kind==='bookcase'){
   for(const x of [.045,.875])box([x,0,.18],[x+.08,1,.86],woodDark);box([.11,0,.17],[.89,1,.25],woodDark);
   for(const y of [.03,.49,.93])box([.08,y,.18],[.92,y+.06,.87],woodTrim);
  }else if(r.kind==='lectern'){
   box([.12,0,.22],[.88,.10,.78],woodDark);box([.41,.10,.36],[.59,.75,.64],wood);
   const slope=([x,y,z])=>frame([x,y+(1-z)*.27,z]);
   box([.12,.69,.17],[.88,.76,.81],woodTrim,slope);box([.12,.78,.77],[.88,.84,.84],woodDark,slope);
  }else if(r.kind==='itemFrame'){
   frame=mountFrame(r.mount,r.dir).point;
   box([.08,.005,.08],[.92,.055,.92],woodDark);box([.14,.055,.14],[.86,.072,.86],rgb('#8c7965'));
   for(const t of [.08,.86]){box([t,.067,.08],[t+.06,.12,.92],woodTrim);box([.08,.067,t],[.92,.12,t+.06],woodTrim)}
  }else if(r.kind==='armorStand'){
   if(!part){box([.12,0,.14],[.88,.10,.86],woodDark);box([.43,.10,.43],[.57,1,.57],wood);for(const x of [.31,.62])box([x,.12,.45],[x+.07,.78,.55],woodTrim);}
   else{box([.44,0,.44],[.56,.72,.56],wood);box([.16,.36,.43],[.84,.46,.57],woodTrim);box([.38,.51,.40],[.62,.72,.60],woodDark);}
  }else if(r.kind==='banner'||r.kind==='hangingSign'){
   const wall=r.mount<4,ceiling=r.mount===4;frame=wall?utilityFrame(opposite(r.mount)):utilityFrame(r.dir);
   const z=wall?.055:.48;
   if(!wall&&!ceiling)box([.45,0,z],[.55,.90,z+.10],woodDark);
   if(ceiling)for(const x of [.20,.76])box([x,.68,z],[x+.045,1,z+.045],darkIron);
   if(r.kind==='banner'){box([.10,.83,z],[.90,.88,z+.06],woodTrim);box([.16,.08,z+.025],[.84,.84,z+.055],cloth);box([.24,.15,z+.055],[.76,.20,z+.06],brass);box([.44,.28,z+.055],[.56,.65,z+.06],cream)}
   else{box([.04,.35,z],[.96,.72,z+.10],wood);box([.04,.35,z+.10],[.96,.39,z+.12],woodTrim);annotations.push(...letterFaces(r.text,frame,z+.122,.42,.65));}
  }else if(r.kind==='foodPlatter'){
   parts.push(frustum(.5,0,.5,0,.035,.26,.36,frame,cream,12));parts.push(frustum(.5,0,.5,.035,.075,.36,.35,frame,rgb('#c4ad86'),12));
   parts.push(frustum(.5,0,.5,.075,.08,.29,.29,frame,cream,12));
  }
 }else if(RAILS.has(r.kind)){
  return railGeometry(r,[{d:r.dir%4,dy:0},{d:opposite(r.dir%4),dy:0}]);
 }else if(r.kind==='scaffold'){
  frame=p=>p;
  for(const x of [.025,.885])for(const z of [.025,.885])box([x,0,z],[x+.09,1,z+.09],wood);
  for(const y of [.08,.47,.91]){box([.025,y,.025],[.975,y+.065,.12],woodTrim);box([.025,y,.88],[.975,y+.065,.975],woodTrim);box([.025,y,.12],[.12,y+.065,.88],woodTrim);box([.88,y,.12],[.975,y+.065,.88],woodTrim)}
 }else if(r.kind==='minecart'){
  return cartGeometry([.5,0,.5],0);
 }else if(STATIONS.has(r.kind)){
  frame=utilityFrame(r.dir);
  if(r.kind==='furnace'){
   const masonry=rgb('#92826d'),brick=rgb('#885747'),inner=rgb('#302b26');
   box([.04,.02,.04],[.96,.18,.96],masonry);
   box([.04,.18,.08],[.23,.83,.93],masonry);box([.77,.18,.08],[.96,.83,.93],masonry);box([.22,.18,.08],[.78,.73,.30],brick);
   box([.18,.69,.08],[.82,.94,.92],masonry);box([.28,.94,.17],[.72,1,.50],iron);
   box([.25,.19,.34],[.75,.25,.89],darkIron);box([.27,.25,.32],[.73,.33,.86],open?rgb('#e56d25'):inner);
   for(const x of [.24,.68])box([x,.20,.90],[x+.07,.67,.96],brick);
   if(open){box([.33,.32,.50],[.44,.48,.72],rgb('#f4ab35'));box([.53,.33,.60],[.65,.55,.81],rgb('#ffcb61'))}
  }else if(r.kind==='anvil'){
   box([.11,.01,.12],[.89,.13,.88],woodDark);box([.21,.13,.22],[.79,.46,.78],wood);box([.28,.45,.31],[.72,.61,.69],darkIron);
   box([.36,.59,.26],[.64,.78,.73],iron);box([.10,.76,.22],[.81,.89,.78],iron);box([.81,.79,.34],[.98,.86,.66],iron);
   box([.12,.86,.26],[.81,.91,.74],open?brass:darkIron);box([.17,.12,.27],[.24,.45,.35],brass);
  }else if(r.kind==='loom'){
   for(const x of [.08,.84]){box([x,0,.19],[x+.08,.98,.80],woodDark);box([x-.03,0,.12],[x+.11,.10,.88],wood)}
   box([.10,.86,.24],[.90,.95,.42],wood);box([.10,.13,.49],[.90,.23,.68],wood);
   for(let j=0;j<9;j++){const x=.18+j*.08;box([x,.25,.48],[x+.012,.85,.60],rgb('#d8cea4'))}
   box([.18,.28,.56],[.82,.58,.63],open?rgb('#d4b677'):rgb('#a98064'));box([.23,.58,.64],[.77,.62,.72],brass);
   box([.15,.74,.39],[.85,.79,.47],woodTrim);
  }else if(r.kind==='mill'){
   box([.09,0,.09],[.91,.28,.91],woodDark);box([.15,.24,.15],[.85,.35,.85],woodTrim);
   parts.push(frustum(.5,0,.5,.35,.55,.38,.37,frame,rgb('#8d897f'),12));
   parts.push(frustum(.5,0,.5,.56,.74,.37,.32,frame,rgb('#b5b2a4'),12));
   box([.42,.74,.42],[.58,.88,.58],darkIron);box([.52,.83,.46],[.91,.90,.54],woodDark);
   box([.87,.80,.44],[.96,.97,.56],open?brass:wood);
   box([.23,.25,.76],[.77,.34,.98],wood);
  }else{
   box([.10,.01,.10],[.90,.13,.90],woodDark);
   for(let j=0;j<4;j++){const y=.15+j*.19;box([.08,y,.08],[.17,y+.14,.92],wood);box([.83,y,.08],[.92,y+.14,.92],wood);box([.18,y,.08],[.82,y+.14,.17],wood);box([.18,y,.83],[.82,y+.14,.92],wood)}
   for(const x of [.08,.84])for(const z of [.08,.84])box([x,.02,z],[x+.08,.92,z+.08],woodDark);
   box([.18,.12,.18],[.82,open?.67:.43,.82],rgb(open?'5d7543':'634330'));
   for(const [x,z] of [[.25,.30],[.65,.45],[.42,.71]])box([x,open?.63:.39,z],[x+.12,open?.69:.46,z+.10],rgb('#8d8a52'));
  }
 }else if(FARM_MACHINES.has(r.kind)){
  frame=utilityFrame(r.dir%4);
  box([.06,.02,.06],[.94,.17,.94],darkIron);
  if(r.kind==='irrigator'){
   parts.push(frustum(.5,.47,.52,.17,.68,.27,.23,frame,iron,10));
   box([.12,.18,.12],[.88,.58,.88],rgb('#547a87'));box([.11,.33,.02],[.29,.55,.17],brass);
   box([.42,.40,.72],[.58,.53,1],rgb('#86c8d4'));box([.22,.61,.35],[.78,.70,.65],brass);
   box([.42,.69,.44],[.58,.87,.56],iron);
  }else if(r.kind==='seedPlanter'||r.kind==='farmTender'){
   box([.12,.18,.15],[.88,.58,.85],woodDark);parts.push(frustum(.5,.56,.5,.58,.90,.24,.41,frame,r.kind==='seedPlanter'?rgb('#819451'):brass,4));
   box([.28,.21,.82],[.72,.45,.99],iron);
   for(let i=0;i<3;i++)box([.30+i*.15,.13,.87],[.35+i*.15,.33,1],r.kind==='seedPlanter'?brass:rgb('#65937a'));
  }else if(r.kind==='cropHarvester'){
   box([.12,.17,.10],[.88,.71,.74],rgb('#9e8153'));box([.12,.50,.74],[.88,.65,.88],brass);
   for(let i=0;i<5;i++)box([.11+i*.16,.18,.78],[.17+i*.16,.41,1],iron);
   parts.push(frustum(.5,.33,.44,.71,.82,.29,.22,frame,woodTrim,8));
  }else if(r.kind==='herdFeeder'){
   for(let i=0;i<4;i++)box([.13,.16+i*.14,.15],[.87,.25+i*.14,.77],wood);
   parts.push(frustum(.5,.66,.47,.72,.91,.30,.38,frame,woodTrim,4));
   box([.09,.13,.70],[.91,.31,.98],woodDark);box([.17,.29,.75],[.83,.34,.94],rgb('#c9b276'));
  }else if(r.kind==='animalCollector'){
   box([.12,.17,.12],[.88,.68,.77],iron);box([.16,.25,.77],[.84,.39,.99],woodTrim);
   for(const x of [.19,.74])box([x,.20,.76],[x+.08,.79,.94],brass);
   parts.push(frustum(.5,.43,.45,.68,.94,.25,.18,frame,brass,8));
  }else{
   box([.10,.18,.12],[.90,.80,.88],woodDark);
   box([.16,.32,.88],[.84,.73,.96],rgb('#7ca6a0'));
   for(const x of [.19,.73])box([x,.22,.89],[x+.06,.78,.98],brass);
   box([.10,.80,.12],[.90,.92,.88],woodTrim);box([.32,.19,.89],[.68,.28,.99],iron);
  }
  box([.42,.05,.95],[.58,.12,.995],open?rgb('#e6d782'):rgb('#4a5544'));
 }else if(ITEM_MACHINES.has(r.kind)){
  const front=r.dir<4?utilityFrame(r.dir):([x,y,z])=>r.dir===4?[x,z,1-y]:[x,1-z,y];
  frame=front;
  if(r.kind==='storage'){
   frame=utilityFrame(r.dir);box([.06,.02,.08],[.94,.72,.92],wood);box([.035,.73,.055],[.965,.88,.945],woodTrim);
   for(const x of [.18,.76]){box([x,.04,.065],[x+.06,.87,.095],darkIron);box([x,.04,.91],[x+.06,.87,.945],darkIron)}
   box([.43,.53,.91],[.57,.77,.97],brass);
  }else if(r.kind==='hopper'){
   frame=p=>p;for(const [x,z] of [[.08,.08],[.82,.08],[.08,.82],[.82,.82]])box([x,0,z],[x+.10,.14,z+.10],darkIron);
   box([.08,.62,.08],[.92,.95,.19],iron);box([.08,.62,.81],[.92,.95,.92],iron);box([.08,.62,.19],[.19,.95,.81],iron);box([.81,.62,.19],[.92,.95,.81],iron);
   parts.push(frustum(.5,0,.5,.20,.65,.13,.54,p=>p,iron,4));box([.35,.04,.35],[.65,.27,.65],darkIron);
   const d=DIRS[r.dir],a=[.5,.27,.5],b=a.map((v,i)=>v+d[i]*.4);box(a.map((v,i)=>Math.min(v,b[i])-.10),a.map((v,i)=>Math.max(v,b[i])+.10),open?brass:darkIron);
  }else{
   box([.04,.04,.04],[.96,.94,.88],r.kind==='autocrafter'?woodDark:iron);
   box([.07,.08,.88],[.93,.88,.96],r.kind==='dispenser'?rgb('#435b66'):darkIron);
   for(const x of [.09,.79])box([x,.10,.96],[x+.12,.86,.99],brass);
   if(r.kind==='autocrafter'){
    for(let x=0;x<3;x++)for(let y=0;y<3;y++)box([.20+x*.20,.19+y*.20,.96],[.36+x*.20,.35+y*.20,.99],rgb('#a17c48'));
   }else{box([.25,.32,.96],[.75,.66,.99],darkIron);box([.29,.35,.96],[.71,.60,1],rgb('#1e2426'));}
   box([.42,.76,.96],[.58,.83,1],open?rgb('#f8cc65'):rgb('#473f32'));
  }
 }else if(r.kind==='workbench'){
  // A visible plank tabletop, square legs, cross-braces and inset tool tray.
  // One metre footprint; the open space under the bench remains open.
  for(const x of [.08,.79])for(const z of [.08,.79])box([x,0,z],[x+.13,.82,z+.13],woodDark);
  box([.025,.79,.025],[.975,.94,.975],wood);
  box([.035,.72,.035],[.965,.79,.13],woodTrim);box([.035,.72,.87],[.965,.79,.965],woodTrim);
  for(const x of [.08,.79])box([x,.23,.13],[x+.13,.32,.87],woodTrim);
  for(const z of [.08,.79])box([.13,.23,z],[.87,.32,z+.13],woodTrim);
  for(const x of [.25,.50,.75])box([x-.008,.94,.04],[x+.008,.947,.96],woodDark);
  box([.12,.947,.12],[.39,.967,.29],darkIron);box([.42,.947,.13],[.49,.98,.43],brass);
 }else if(r.kind==='bell'){
  const ceiling=r.mount===4,wall=r.mount<4;frame=wall?mountFrame(r.mount,r.dir).point:utilityFrame(r.dir);
  box([.10,0,.13],[.90,.10,.29],woodDark);
  if(!ceiling){box([.12,.1,.14],[.21,.90,.26],woodDark);box([.79,.10,.14],[.88,.90,.26],woodDark);box([.12,.84,.12],[.88,.96,.38],woodTrim);}
  else box([.38,.84,.35],[.62,.995,.65],woodDark);
  const tilt=r.value?Math.sin(ring*Math.PI/3)*.20:0,c=Math.cos(tilt),s=Math.sin(tilt);
  const swing=([x,y,z])=>frame([.5+(x-.5)*c+(y-.79)*s,.79-(x-.5)*s+(y-.79)*c,z]);
  parts.push(frustum(.5,0,.5,.24,.37,.30,.25,swing,brass));
  parts.push(frustum(.5,0,.5,.37,.76,.25,.13,swing,rgb('#b88b40')));
  box([.43,.75,.43],[.57,.84,.57],darkIron,swing);
  box([.465,.17,.465],[.535,.30,.535],darkIron,swing);
 }else return null;
 const shape={parts,faces:[...parts.flatMap(p=>p.faces),...annotations]};if(utilCache.size>=512)utilCache.delete(utilCache.keys().next().value);utilCache.set(key,shape);return shape;
}

// UT03: native piston planner. A whole move is described before any block
// changes; there is no recursive edit, duplication, or partial push.
export function pistonPlan(r,desired,read,movable,blocked=()=>false,limit=12){
 if(!PISTONS.has(r?.kind))return null;
 const extending=!!desired,head=add(r.p,r.dir),delta=DIRS[extending?r.dir:opposite(r.dir)],key=cellKey,baseKey=key(r.p);
 const at=p=>!extending&&key(p)===key(head)?0:read(p),moves=new Map(),sticky=id=>id===STICKY_IDS.slime||id===STICKY_IDS.honey;
 const queue=extending?[head]:r.kind==='stickyPiston'?[add(head,r.dir)]:[];
 let failure=false;
 while(queue.length&&!failure){
  const p=queue.pop(),k=key(p),id=at(p);if(!id||moves.has(k))continue;
  if(k===baseKey||!movable(p,id)||moves.size>=limit){failure=true;break;}
  const to=p.map((v,i)=>v+delta[i]);if(!isCell(to)||key(to)===baseKey||blocked(to,id)){failure=true;break;}
  moves.set(k,{p,to,id});
  if(extending&&at(to))queue.push(to);
  if(sticky(id))for(let d=0;d<6;d++){
   const q=add(p,d),v=at(q);if(key(q)===baseKey||!v||(sticky(v)&&v!==id))continue;
   queue.push(q);
  }
 }
 if(!extending&&!failure)for(const m of moves.values())if(at(m.to)&&!moves.has(key(m.to))){failure=true;break}
 if(extending&&failure)return null;
 // A sticky piston which cannot pull still retracts, leaving cargo where it is.
 if(failure)moves.clear();
 if(extending&&blocked(head,markerId(r.kind,15,1)))return null;
 const writes=new Map(),put=(p,id)=>writes.set(key(p),[...p,id]);
 for(const m of moves.values())put(m.p,0);
 if(!extending)put(head,0);
 for(const m of moves.values())put(m.to,m.id);
 if(extending)put(head,markerId(r.kind,15,1));
 put(r.p,markerId(r.kind,desired,0));
 return {writes:[...writes.values()],moved:[...moves.values()],extended:extending,pulled:!extending&&moves.size>0};
}

export function occupiedDeckCells(r,progress=r.progress??0){
 const b=deckBounds(r,progress),out=[];for(let x=Math.floor(b.lo[0]+1e-8);x<Math.ceil(b.hi[0]-1e-8);x++)for(let y=Math.floor(b.lo[1]+1e-8);y<Math.ceil(b.hi[1]-1e-8);y++)for(let z=Math.floor(b.lo[2]+1e-8);z<Math.ceil(b.hi[2]-1e-8);z++)out.push([x,y,z]);return out;
}
// Decks move in millimetre increments, at an elapsed-time speed independent of
// circuit ticks. Native cell geometry is clipped to intersections with the
// stationary reserved route, never an out-of-cell collision hull.
const machineCache=new Map();
export function machineGeometry(r,p,part=partOf(r,p)){
 const off=p.map((n,i)=>n-r.p[i]),key=[r.kind,r.dir,r.mount,r.heading,!!r.value,r.progress??0,part===0?0:1,...off].join(':');
 if(machineCache.has(key))return machineCache.get(key);
 const parts=[],add=(lo,hi,color,xf=a=>a)=>{if(hi.every((v,i)=>v-lo[i]>1e-8))parts.push(cuboid(lo,hi,xf,color));};
 if(PISTONS.has(r.kind)){
  const f=mountFrame(opposite(r.dir),r.dir<2?2:0).point,sticky=r.kind==='stickyPiston';
  if(part===0){add([.02,.015,.02],[.98,.84,.98],darkIron,f);add([.11,.07,.11],[.89,.80,.89],brass,f);for(const z of [.055,.87])add([.06,.20,z],[.94,.72,z+.075],iron,f);
   add([.05,.84,.05],[.95,.995,.95],sticky?rgb('#8ba951'):woodTrim,f);add([.35,.71,.35],[.65,.88,.65],iron,f);}
  else if(r.value){add([.39,0,.39],[.61,.82,.61],iron,f);add([.31,.02,.31],[.69,.13,.69],darkIron,f);add([.045,.79,.045],[.955,.985,.955],sticky?rgb('#85c65e'):brass,f);
   for(const x of [.12,.77])for(const z of [.12,.77])add([x,.985,z],[x+.11,.998,z+.11],darkIron,f);}
 }else if(PLATFORMS.has(r.kind)){
  if(part===0){const f=utilityFrame(r.kind==='elevator'?r.heading:r.dir);
   add([.14,.009,.14],[.86,.16,.86],darkIron,f);add([.22,.16,.22],[.78,.73,.78],r.kind==='bridge'?wood:iron,f);
   add([.18,.73,.18],[.82,.82,.82],brass,f);add([.32,.82,.32],[.68,.92,.68],r.value?rgb('#f6cf64'):rgb('#615447'),f);
   for(const x of [.24,.64])add([x,.18,.18],[x+.12,.68,.25],darkIron,f);
  }else{
   const {lo,hi}=deckBounds(r);const clip=(a,b,col)=>{const l=a.map((v,i)=>Math.max(v,p[i])-p[i]),h=b.map((v,i)=>Math.min(v,p[i]+1)-p[i]);add(l,h,col)};
   clip(lo,[hi[0],lo[1]+.17,hi[2]],darkIron);
   clip([lo[0],lo[1]+.17,lo[2]],hi,r.kind==='bridge'?woodTrim:iron);
   // Brass edge rails are flush with the carrying surface, not barriers.
   for(const axis of [0,2])for(const side of [-1,1]){const a=[lo[0],hi[1]-.055,lo[2]],b=hi.slice();if(side<0)b[axis]=a[axis]+.07;else a[axis]=b[axis]-.07;clip(a,b,brass);}
  }
 }
 const result={parts,faces:parts.flatMap(x=>x.faces)};if(machineCache.size>=768)machineCache.delete(machineCache.keys().next().value);machineCache.set(key,result);return result;
}

// Rail center-lines are reciprocal and support adjacent one-metre elevations.
// At a junction F3 chooses the preferred outgoing branch; otherwise preserve
// the incoming direction on straight tracks and choose the only bend.
export function railLinks(net,r){
 if(!RAILS.has(r?.kind))return [];
 const raw=(a,d)=>[0,1,-1].map(dy=>{const p=add(a.p,d);p[1]+=dy;const b=net.get(p);return RAILS.has(b?.kind)?{d,dy,p:b.p,r:b}:null}).find(Boolean);
 const links=[];
 for(let d=0;d<4;d++){const b=raw(r,d);if(b&&cellKey(raw(b.r,opposite(d))?.p??[])===cellKey(r.p))links.push(b)}
 return links;
}
export function railNext(net,r,prev,heading){
 const links=railLinks(net,r),valid=links.filter(l=>!prev||cellKey(l.p)!==cellKey(prev));
 return valid.find(l=>valid.length>1&&l.d===r.dir)||valid.find(l=>l.d===heading)||valid[0]||null;
}
const railMeshCache=new Map();
export function railGeometry(r,links=[]){
 const meshKey=[r.kind,r.dir,!!r.value,links.map(l=>[l.d,l.dy]).join(';')].join('|');if(railMeshCache.has(meshKey))return railMeshCache.get(meshKey);
 const legs=links.length?links:[{d:r.dir%4,dy:0},{d:opposite(r.dir%4),dy:0}];
 const parts=[],steel=rgb(r.kind==='poweredRail'?(r.value?'#efc34d':'#937440'):r.kind==='detectorRail'?(r.value?'#ff9069':'#a16c5c'):'#a5a9ae'),tie=rgb('#76512f');
 for(const {d,dy} of legs){
  const v=DIRS[d],normal=[v[2],0,-v[0]],xf=([x,y,z])=>[.5+v[0]*z+normal[0]*x,y+z*dy,.5+v[2]*z+normal[2]*x];
  for(const x of [-.23,.17])parts.push(cuboid([x,.075,0],[x+.06,.117,.505],xf,steel));
  for(const z of [.04,.31])parts.push(cuboid([-.36,.015,z],[.36,.076,z+.10],xf,tie));
 }
 if(r.kind==='detectorRail')parts.push(cuboid([.39,.045,.39],[.61,.09,.61],p=>p,r.value?rgb('#ffad79'):rgb('#6d4a43')));
 // Wide, low selectable footprint: the pickaxe can recover a rail even
 // when aimed between its sleepers. Rails are non-solid and the invisible
 // selection plate is deliberately omitted from visible faces.
 const faces=parts.flatMap(p=>p.faces),selection=cuboid([.018,.005,.018],[.982,.13,.982],p=>p,tie);
 const shape={parts:[...parts,selection],faces};if(railMeshCache.size>256)railMeshCache.clear();railMeshCache.set(meshKey,shape);return shape;
}
export function cartGeometry(p,yaw=0,pitch=0){
 const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),xf=([x,y,z])=>{const a=x*cp-y*sp,b=x*sp+y*cp;return [p[0]+a*c-z*s,p[1]+b,p[2]+a*s+z*c]},parts=[],body=rgb('#62686b'),rim=rgb('#a2a39a'),dark=rgb('#303237');
 const box=(a,b,col)=>parts.push(cuboid(a,b,xf,col));
 box([-.40,.11,-.32],[.40,.22,.32],dark);
 for(const x of [-.41,.34])box([x,.21,-.35],[x+.07,.62,.35],body);
 for(const z of [-.35,.28])box([-.34,.21,z],[.34,.62,z+.07],body);
 for(const x of [-.42,.33])box([x,.59,-.36],[x+.09,.66,.36],rim);
 for(const z of [-.36,.27])box([-.34,.59,z],[.34,.66,z+.09],rim);
 for(const x of [-.27,.27])for(const z of [-.34,.34])parts.push(frustum(x,0,0,z-.07,z+.07,.115,.115,([a,b,c])=>xf([a,.12-c,b]),dark,8));
 return {parts,faces:parts.flatMap(p=>p.faces)};
}

// UT06B. Rail-constrained contact math. The shape uses the visible cart's
// actual half dimensions and a pitched body centre, not a point-distance gate.
export const CART_MASS=95;
const railDot=(a,b)=>a[0]*b[0]+a[1]*b[1],railClamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export function cartHull(p,yaw,pitch=0){
 const f=[Math.cos(yaw),Math.sin(yaw)],side=[-f[1],f[0]],cp=Math.cos(pitch),sp=Math.sin(pitch);
 return {p:[p[0]-.33*sp*f[0],p[2]-.33*sp*f[1]],f,side,h:[.42*cp+.33*Math.abs(sp),.36],lo:p[1]-.42*Math.abs(sp),hi:p[1]+.66*cp+.42*Math.abs(sp)};
}
export function cartContact(a,b){
 if(a.hi<=b.lo+.025||b.hi<=a.lo+.025)return null;
 const d=[b.p[0]-a.p[0],b.p[1]-a.p[1]],axes=[a.f,a.side,b.f,b.side],radius=(h,n)=>h.h[0]*Math.abs(railDot(h.f,n))+h.h[1]*Math.abs(railDot(h.side,n));
 let best=null;for(const n of axes){const sep=railDot(d,n),depth=radius(a,n)+radius(b,n)-Math.abs(sep);if(depth<=0)return null;if(!best||depth<best.depth)best={normal:n.map(v=>v*(sep<0?-1:1)),depth}}
 return best
}
export function cartActorContact(h,p,radius,height){
 if(p[1]>=h.hi-.015||p[1]+height<=h.lo+.02)return null;
 const d=[p[0]-h.p[0],p[2]-h.p[1]],x=railDot(d,h.f),z=railDot(d,h.side),cx=railClamp(x,-h.h[0],h.h[0]),cz=railClamp(z,-h.h[1],h.h[1]),a=x-cx,b=z-cz,len=Math.hypot(a,b);
 if(len>=radius)return null;
 let nx,nz,depth;
 if(len>1e-8){nx=a/len;nz=b/len;depth=radius-len}
 else if(h.h[0]-Math.abs(x)<h.h[1]-Math.abs(z)){nx=x<0?-1:1;nz=0;depth=radius+h.h[0]-Math.abs(x)}
 else{nx=0;nz=z<0?-1:1;depth=radius+h.h[1]-Math.abs(z)}
 return {normal:[nx*h.f[0]+nz*h.side[0],nx*h.f[1]+nz*h.side[1]],depth};
}
// Frictionless normal impulse projected onto each cart's track tangent.
// Scalar sign is relative to each cart's existing forward track direction.
export function railImpulse({va,vb,ta,tb,ma,mb,normal,restitution=.12}){
 const a=railDot(ta,normal),b=railDot(tb,normal),closing=va*a-vb*b,inv=a*a/ma+b*b/mb;
 if(closing<=0||inv<1e-8)return {a:va,b:vb,impulse:0};
 const j=(1+restitution)*closing/inv;
 return {a:va-j*a/ma,b:vb+j*b/mb,impulse:j};
}
