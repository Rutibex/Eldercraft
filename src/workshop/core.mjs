import * as Textiles from '../environment/textiles.mjs';
export {Textiles};
import * as Lamps from '../environment/light-art.mjs';
export {Lamps};
import * as D from '../environment/decoration.mjs';
import * as F from '../environment/furniture.mjs';
import * as M from '../environment/material-art.mjs';
import * as H from '../environment/hues.mjs';
import * as W from '../environment/weathering.mjs';
import {specs} from '../environment/collision.mjs';
const base={folio1:[.132,.224,.24],folio2:[.132,.224,.22],folio3:[.132,.224,.23],table:[1.75,.68,.76],barrel:[.44,.44,.59],chest:[.69,.46,.49],lantern:[.24,.24,.38],book:[.38,.30,.044],reed:[.66,.42,.55]};
export const records=Object.values(D.assets).map(a=>{
 const id=a.template,d=F.designs[id],J=id.startsWith('turn1-')?F.Turnery:id.startsWith('join1-')?F.Joinery:null;
 const special=id.startsWith('work1-')?d:null;
 const textile=Textiles.designs[id];
 const lamp=Lamps.designs[id];
 const family=textile?textile.family:lamp?lamp.family:special?special.group:J?J.options.family[d.recipe.family]:'Original props';
 const name=textile?.name||lamp?.name||d?.name||({folio1:'A Tale of the Lantern Knight',folio2:'Fragment · On the Vanished Academy',folio3:'The Wild Elves',reed:'Reeds',book:'Book',lantern:'Lantern',chest:'Chest',barrel:'Barrel',table:'Table'})[id];
 const desc=textile?.tableware?'Billboard · '+Math.round(textile.w*100)+' cm':textile?(textile.floor?'Floor':'Wall')+' · '+textile.w+' × '+textile.h+' m':lamp?(lamp.mode==='cross'?'Crossed sprites':'Billboard')+' · '+lamp.h+' m':special?.domestic?(special.camp?'Camp fixture':special.ruin?'Ruin fixture':special.loot?'Loot fixture':special.fort?'Fort fixture':special.temple?'Temple fixture':special.crypt?'Crypt fixture':special.jail?'Dungeon fixture':special.field?'Outdoor station':special.market?'Trade counter':special.inn?'Inn furnishing':special.lab?'Potion laboratory':special.artisan?'Craft station':special.smith?'Working forge':special.hearth?'Cooking fire':special.wash?'Wash basin':'Work surface')+' · '+special.capacity+' kg':special?.container?special.capacity+' kg · '+(special.surfaces.length?'Flat lid':'Storage'):special?.display?special.surfaces.length+' levels · '+special.surfaces.reduce((n,s)=>n+s.slots,0)+' slots':special?.compartments?special.compartments.length+' compartments · '+special.capacity+' kg':special?.sleep?'Sleep · '+family:special?.seats?special.seats+' seat(s) · '+family:special?(special.capacity?special.capacity+' kg storage':'Open frame')+' · '+special.surfaces.length+' surfaces':J?['support','top','trim'].map(k=>J.options[k][d.recipe[k]]).join(' · '):a.material;
 const dims=textile?.tableware?[textile.w,2*textile.r,textile.h]:textile?[textile.w,textile.floor?textile.h:.02,textile.floor?.02:textile.h]:lamp?[lamp.w,2*lamp.r,lamp.h]:d?[d.width,d.depth,d.height??d.surfaces.at(-1).y]:base[id];
 const object={kind:'prop',template:id,independent:true,position:[0,0,0],rotation:[0,0,0],mode:a.mode,sprite:id,size:[dims[0],textile?textile.h:id==='book'?dims[1]:dims[2]]};
 return {id,textile,lamp,special,name,family,desc,dims,object,J,recipe:d?.recipe,kg:a.massKg,material:a.material,parts:specs(object),surfaces:a.surfaces,search:[name,id,family,desc].join(' ').toLowerCase()};
});
// Start with a cross-section, then interleave trims and families on subsequent pages.
const featured=['work1-arbor40-1','work1-terrace40-1','sprig00-1','sprig08-1','work1-log40-1','sprig16-1','work1-trellis40-1','sprig20-1','work1-gantry39-1','work1-press39-1','millpart00-1','millpart08-1','work1-boiler39-1','millpart16-1','work1-panel39-1','millpart20-1','work1-tusk38-1','work1-skullwall38-1','ossis00-1','ossis08-1','work1-jaw38-1','ossis16-1','work1-rib38-1','ossis20-1','work1-veil37-1','work1-orrery37-1','aether00-1','aether08-1','work1-spires37-1','aether16-1','work1-nexus37-1','aether20-1','work1-ridge36-1','work1-awning36-1','kit00-1','kit08-1','work1-bunk36-1','kit16-1','work1-stores36-1','kit10-1','work1-arch35-1','work1-wall35-1','debris00-1','debris08-1','work1-fallen35-1','debris16-1','work1-mound35-1','debris10-1','work1-hoard34-1','work1-vaultbox34-1','jewel00-1','jewel08-1','work1-crown34-1','jewel16-1','work1-gallery34-1','jewel10-1','work1-port33-1','work1-muster33-1','garrison00-1','garrison08-1','work1-cot33-1','garrison16-1','work1-parapet33-1','garrison10-1','work1-sunaltar32-1','work1-grove32-1','sacred00-1','sacred08-1','work1-font32-1','sacred16-1','work1-pilgrim32-1','sacred10-1','work1-coffin31-1','work1-urnwall31-1','funeral00-1','funeral08-1','work1-vigil31-1','funeral16-1','work1-sarcopen31-1','funeral10-1','work1-cell30-1','work1-chains30-1','dungeon00-1','dungeon08-1','work1-ward30-1','dungeon16-1','work1-cage30-1','dungeon10-1','work1-potting29-1','work1-netframe29-1','outdoor00-1','outdoor08-1','work1-applepress29-1','outdoor16-1','work1-campboard29-1','outdoor10-1','work1-greengrocer-1','work1-clothier-1','wares00-1','wares08-1','work1-curiobooth-1','wares16-1','work1-exchange27-1','wares10-1','work1-tapbar-1','work1-wheelbank-1','inn00-1','inn08-1','work1-roadhouse-1','inn16-1','work1-cardhall-1','inn10-1','work1-stillbench-1','work1-astraltable-1','lab00-1','lab08-1','work1-elixirrack-1','lab16-1','work1-prismstand-1','lab10-1','work1-warploom-1','work1-joinbench-1','craft00-1','craft08-1','work1-bindpress-1','craft16-1','work1-paintdesk-1','craft10-1','work1-townforge-1','work1-anvilblock-1','smith00-1','smith04-1','work1-smithbench-1','smith10-1','work1-metalshelf-1','smith19-1','music00-1','music04-1','music10-1','music17-1','music24-1','music02-1','music14-1','music23-1','effect08-1','effect10-1','effect00-1','effect11-1','effect27-1','effect13-1','effect18-1','effect15-1','scribe00-1','scribe03-1','scribe09-1','scribe16-1','scribe24-1','scribe23-1','scribe27-1','scribe31-1','meal00-1','meal08-1','meal16-1','meal28-1','meal03-1','meal13-1','meal20-1','meal25-1','vessel04-1','vessel08-1','vessel16-1','vessel24-1','vessel01-1','vessel18-1','vessel29-1','vessel11-1','ware18-1','ware01-1','ware09-1','ware24-1','ware12-1','ware27-1','ware06-1','ware16-1','wall02-1','wall11-1','wall16-1','wall24-1','wall05-1','wall22-1','wall07-1','wall30-1','weave29-1','weave01-1','weave16-1','weave37-1','weave08-1','weave26-1','light03-1','light09-1','light23-1','light26-1','light05-1','light12-1','light20-1','light28-1','work1-innfire-1','work1-breadoven-1','work1-cookprep-1','work1-washstand-1','work1-alecask-1','work1-dockcrate-1','work1-rushbasket-1','work1-vaultchest-1','work1-millerbag-1','work1-abbeycase-1','work1-dryrack-1','work1-gemtier-1','work1-idolstand-1','work1-platecase-1','work1-royalrobe-1','work1-apothecarydraw-1','work1-reliccase-1','work1-canopy-1','work1-sofa-1','work1-feather-1','work1-quilts-1','work1-crown-1','work1-ladder-1','work1-pew-1','work1-barstool-1','work1-pigeon-1','work1-feast-1','work1-bar-1','work1-altar-1','work1-apothecary-1','work1-till-1','work1-mage-1','work1-stall-1','work1-herbal-1','work1-bureau-1','work1-inn-1','work1-side-1','turn1-01221','barrel','join1-31321','lantern','join1-01111','turn1-12112','reed','chest','turn1-21301','book','join1-21322','turn1-32221'];
const order=r=>featured.includes(r.id)?featured.indexOf(r.id):r.special?50+r.special.size:r.J?100+(Number(r.id.slice(6))*101)%10007:20;
records.sort((a,b)=>order(a)-order(b));
export const index=new Map(records.map(r=>[r.id,r]));
export function validate(input){
 if(!input||input.version!==1||!index.has(input.id))throw Error('Unknown workshop design');
 if(input.skin!==0)M.check(input.skin);
 const weather={...W.validate(input.weather)};
 if(Object.keys(weather).length)weather.seed??=0;
 const d={version:1,id:input.id,skin:input.skin,hues:{...H.validate(input.hues)},weather};
 if(input.coordinated!==undefined){
  if(typeof input.coordinated!=='boolean')throw Error('Invalid colour link');
  if(input.coordinated)d.coordinated=true
 }
 const t=index.get(d.id).textile;
 if(t)d.weave=Textiles.check(t,input.weave??Textiles.defaults(t));
 if(input.unlit!==undefined){
  if(typeof input.unlit!=='boolean'||!index.get(d.id).lamp)throw Error('Invalid light state');
  if(input.unlit)d.unlit=true;
 }
 if(input.stock!==undefined){
  if(!index.get(d.id).special?.container||!Number.isInteger(input.stock)||!stockNames[input.stock])throw Error('Invalid stock');
  if(input.stock)d.stock=input.stock;
 }
 if(input.layout!==undefined){
  if(!Number.isInteger(input.layout)||!layouts[input.layout]||(!index.get(d.id).special&&(!index.get(d.id).surfaces.length||input.layout>0&&input.layout<6)))throw Error('Invalid arrangement');
  if(input.layout&&index.get(d.id).surfaces.length){
   if(!Number.isInteger(input.layoutSeed)||input.layoutSeed<0||input.layoutSeed>9999)throw Error('Invalid arrangement seed');
   d.layout=input.layout;d.layoutSeed=input.layoutSeed;
   if(d.layout>=87||d.layout>=6&&(input.scatter!==undefined||!index.get(d.id).special)){
    const v=input.scatter??{};
    if(typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!['pattern','density','board','clear'].includes(k)))throw Error('Invalid clutter options');
    const {pattern=0,density=1,board=-1,clear=0}=v;
    if(![pattern,density,board,clear].every(Number.isInteger)||pattern<0||pattern>4||density<0||density>2||board< -1||board>=index.get(d.id).surfaces.length||clear<0||clear>2)throw Error('Invalid clutter settings');
    d.scatter={pattern,density,board,clear}
   }
  }
 }
 return d;
}
export function bindingHues(id){
 const dye=({folio1:324,folio2:655,folio3:565})[id];
 return dye?{primary:dye,trim:dye,secondary:448,metal:445,accent:447}:null;
}
export function preset(id){const d=index.get(id)?.special;return validate({version:1,id,skin:d?.palette?d.skin:0,hues:d?.palette||bindingHues(id)||{},weather:d?.ruin?{...W.presets[d.variant%8===6?'Fire scarred':d.variant%8===7?'Overgrown':'Ruined'],seed:d.variant%8}:{}})}
export function search(q='',family='',favorites=null){
 const words=q.trim().toLowerCase().split(/\s+/);
 return records.filter(r=>(!family||family===r.family)&&(!favorites||favorites.has(r.id))&&words.every(w=>r.search.includes(w)));
}
export function randomize(input,locks,rand=Math.random){
 const d=validate(input),row=index.get(d.id),pick=a=>a[Math.floor(rand()*a.length)];
 if(row.textile?.tableware){
  if(!locks.has('family'))d.weave={...d.weave,finish:Math.floor(rand()*8),band:Math.floor(rand()*5)};
 }else if(row.textile?.wallArt){
  if(!locks.has('family'))d.weave={seed:Math.floor(rand()*1e6),frame:Math.floor(rand()*6),crest:Math.floor(rand()*1e6)};
 }else if(row.textile){
  if(!locks.has('family'))d.weave={...d.weave,seed:Math.floor(rand()*1e6),crest:Math.floor(rand()*1e6),pattern:Math.floor(rand()*8),border:Math.floor(rand()*6)};
 }else if(row.lamp){
  const choices=records.filter(r=>r.lamp&&(!locks.has('family')||r.family===row.family)&&(!locks.has('size')||r.lamp.size===row.lamp.size));
  d.id=pick(choices).id;
  if(locks.has('family')&&locks.has('size'))d.id=row.id;
 }else if(row.special){
  const style=locks.has('family')?row.special.variant:Math.floor(rand()*F.Casework.styles.length);
  d.id=F.Casework.ids[style*3+(locks.has('size')?row.special.size:Math.floor(rand()*3))];
 }else if(row.J){
  const spec={...row.recipe};
  for(const [k,v] of Object.entries(row.J.options))if(!locks.has(k))spec[k]=Math.floor(rand()*v.length);
  d.id=row.J.code(spec);
 }else if(!locks.has('family'))d.id=pick(records.filter(r=>!r.J&&!r.special)).id;
 if(!row.lamp&&!row.textile&&!locks.has('skin'))d.skin=1+Math.floor(rand()*800);
 if(!locks.has('hues'))d.hues={primary:Math.floor(rand()*2000)+1,trim:Math.floor(rand()*100)+200};
 if(!locks.has('weather'))d.weather={...pick(Object.values(W.presets)),seed:Math.floor(rand()*16)};
 if(!index.get(d.id).special?.container)delete d.stock;
 if(d.scatter&&d.id!==row.id){d.scatter={...d.scatter,board:-1};if(!index.get(d.id).surfaces.length){delete d.layout;delete d.layoutSeed;delete d.scatter}}
 return validate(d);
}
export function exportDesign(input){
 const d=validate(input);
 const slots=layoutSlots(d),style={$root:d.hues};
 for(const slot of slots){
  const ink=accessory44(d,slot.pool[0][0].slice(3));
  if(ink)style[slot.key]=ink;
 }
 return {workshop:d,definition:{id:'custom',version:1,root:'md.'+d.id,slots},request:{...(d.weave?{weave:d.weave}:{}),id:'custom',key:'custom.1',position:[1200,5,1200],yaw:0,
 textures:d.skin?{$root:d.skin}:{},style,weather:{$root:d.weather}}};
}
export function readDesign(file){
 if(file?.workshop)return validate(file.workshop);
 if(file?.definition?.root?.startsWith('md.')&&file.definition.slots?.length===0){
  const q=file.request;
  return validate({version:1,id:file.definition.root.slice(3),weave:q.weave,skin:q.textures?.$root??0,hues:q.style?.$root??{},weather:q.weather?.$root??{}});
 }
 return validate(file);
}

// Resolve the dressing before placement. The same concrete slot recipe drives
// the workshop, exported JSON and world population, including optional details.
export const layouts=['Empty','Reading room','Merchant ledger','Herbalist','Vigil','Abandoned','Tavern supper','Tea service','Kitchen shelf','Apothecary shelf','Wine cellar','Potter’s display','Glass cabinet','Bakery display','Tavern feast','Drinks round','Pantry stores','Library shelves','Scribe desk','Chart table','Records archive','Bedside keepsakes','Toy shelf','Washstand','Sewing corner','Minstrel table','Wind ensemble','Festival drums','Games night','Smith tools laid out','Metal merchant','Foundry bench','Carpenter tools','Tailor supplies','Artist studio','Potion brewing','Reagent study','Arcane research','Last orders','Guest check-in','High stakes','Market day','Trade goods','Counting house','Harvest time','Fishing quay','Trail camp','Cell effects','Gaoler records','Dungeon stores','Burial gifts','Memorial vigil','Ossuary','Altar service','Pilgrim offerings','Temple treasury','Bunk inspection','Muster roll','Garrison stores','Coin spill','Gem collection','Royal tribute','Dragon hoard','Masonry fall','Burnt remains','Lost sanctuary','Overgrown ruins','Trail gear','Camp kitchen','Caravan goods','Wayfarer camp','Rune study','Astral instruments','Planar curios','Conjunction','Bone scatter','Beast remains','Grave charms','Charnel heap','Clockwork parts','Pump fittings','Signal station','Factory floor','Potted greens','Fungal colony','Forest finds','Wild garden','Inn breakfast','Scribe’s study','Herbal remedies','Mechanic’s bench','Ritual offerings','Forgotten crypt','Expedition supplies','Overgrown ruin'];
const mixes=[
 'ware00 ware08 ware11 meal00 meal02 meal10 meal13 vessel09 vessel01',
 'scribe00 scribe02 scribe08 scribe10 scribe17 scribe21 scribe24 vessel05',
 'sprig01 sprig03 sprig18 vessel05 vessel10 vessel13 scribe03 ware06',
 'millpart00 millpart01 millpart04 millpart05 millpart07 millpart11 millpart20 scribe02',
 'aether00 aether02 aether04 aether05 aether08 aether14 aether16 ware12',
 'ossis00 ossis01 ossis03 ossis07 ossis16 ossis19 ossis22 ossis23 debris16',
 'kit00 kit01 kit05 kit07 kit09 kit15 kit20 meal00 vessel06',
 'debris00 debris01 debris03 debris06 debris19 sprig08 sprig10 sprig17 sprig21'
].map(m=>m.split(' '));
export function layoutSlots(d){
 const row=index.get(d.id),result=[];
 if(!d.layout||!row.surfaces.length)return result;
 if(d.layout>=6){
  const menu=[[8,4,0,9,16,2,5,15],[18,10,1,20,10,16],[25,6,27,30,26,21,31,28],[5,3,29,24,19,26,4],[0,1,2,7,6,0,1],[8,10,16,18,14,11,21,17],[24,25,27,28,29,30,31],[0,1,2,3,4,5,6,7],[8,16,10,11,9,13,12,17,14,15],[16,17,18,19,20,21,22,23],[24,25,26,27,28,29,30,31],[0,1,2,3,4,5,6,7],[24,10,28,29,31,30,27,26],[16,25,19,22,23,20,17,18,21],[8,9,11,12,13,14,15,5],[0,1,3,2,4,5,6,7],[8,9,10,11,12,13,14,15],[18,19,16,17,20,21,22,23],[24,25,26,27,28,30,29,31],[0,3,2,4,5,6,7,1],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[24,25,26,27,28,29,30,31],[0,2,4,3,5,7,1,6],[10,11,12,13,14,8,9,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,0,1,2,2,3,4,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,3,5,6,7,8,9,11,12,16,17,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,3,5,6,7,8,9,11,12,16,17,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,3,5,6,7,8,9,11,12,16,17,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,3,5,6,7,8,9,11,12,16,17,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,3,5,6,7,8,9,11,12,16,17,19,20,21,22,23],[0,1,2,3,4,5,6,7],[8,9,10,11,12,13,14,15],[16,17,18,19,20,21,22,23],[0,1,3,5,6,7,8,9,11,12,16,17,19,20,21,22,23]][d.layout-6];
  if(d.scatter||d.layout>=87||!row.special){
   const {pattern=0,density=1,board=-1,clear=0}=d.scatter??{};
   const choices=mixes[d.layout-87]??menu.map(n=>(d.layout>=83?'sprig':d.layout>=79?'millpart':d.layout>=75?'ossis':d.layout>=71?'aether':d.layout>=67?'kit':d.layout>=63?'debris':d.layout>=59?'jewel':d.layout>=56?'garrison':d.layout>=53?'sacred':d.layout>=50?'funeral':d.layout>=47?'dungeon':d.layout>=44?'outdoor':d.layout>=41?'wares':d.layout>=38?'inn':d.layout>=35?'lab':d.layout>=32?'craft':d.layout>=29?'smith':d.layout>=25?'music':d.layout>=21?'effect':d.layout>=17?'scribe':d.layout>=13?'meal':d.layout>=9?'vessel':'ware')+String(n).padStart(2,'0'));
   return D.scatter('md.'+d.id,choices,d.layoutSeed,pattern,density,board,clear)
  }
  const boards=d.layout>=8&&![14,15,18,19,21,23,25,28].includes(d.layout)?row.surfaces.map((_,i)=>i):[Math.max(0,row.surfaces.findIndex(s=>!['Lower rack','Upper shelf','Customer ledge'].includes(s.label)))];
  for(const board of boards){
   const surface=row.surfaces[board];
   for(let slot=0;slot<surface.slots;slot++){
    let start=(d.layoutSeed+slot+board*3)%menu.length;
    if(d.layout===62||d.layout===66||d.layout===70||d.layout===74||d.layout===78||d.layout===82||d.layout===86){
     let hash=Math.imul(d.layoutSeed+1,0x9e3779b1)^Math.imul(board+1,0x85ebca6b)^Math.imul(slot+1,0xc2b2ae35);
     hash=Math.imul(hash^(hash>>>16),0x7feb352d);
     start=((hash^(hash>>>15))>>>0)%menu.length
    }
    for(const n of [...menu.slice(start),...menu.slice(0,start),d.layout>=83?[5,15,20,3][d.layout-83]:d.layout>=79?[5,15,20,3][d.layout-79]:d.layout>=75?[5,15,20,3][d.layout-75]:d.layout>=71?[5,15,20,3][d.layout-71]:d.layout>=67?[5,15,20,3][d.layout-67]:d.layout>=63?[5,15,20,3][d.layout-63]:d.layout>=59?[5,15,20,0][d.layout-59]:d.layout>=56?[5,15,20][d.layout-56]:d.layout>=53?[5,15,20][d.layout-53]:d.layout>=50?[5,15,20][d.layout-50]:d.layout>=47?[5,15,20][d.layout-47]:d.layout>=44?[5,15,20][d.layout-44]:d.layout>=41?[5,15,20][d.layout-41]:d.layout>=38?[5,15,20][d.layout-38]:d.layout>=35?[5,15,20][d.layout-35]:d.layout>=32?[5,15,20][d.layout-32]:d.layout>=29?12:d.layout>=25?[1,8,23,29][d.layout-25]:d.layout>=21?[3,13,17,25][d.layout-21]:d.layout>=17?6:d.layout>=13?[5,17,22,31][d.layout-13]:d.layout>=9?5:10]){
     const item=(d.layout>=83?'sprig':d.layout>=79?'millpart':d.layout>=75?'ossis':d.layout>=71?'aether':d.layout>=67?'kit':d.layout>=63?'debris':d.layout>=59?'jewel':d.layout>=56?'garrison':d.layout>=53?'sacred':d.layout>=50?'funeral':d.layout>=47?'dungeon':d.layout>=44?'outdoor':d.layout>=41?'wares':d.layout>=38?'inn':d.layout>=35?'lab':d.layout>=32?'craft':d.layout>=29?'smith':d.layout>=25?'music':d.layout>=21?'effect':d.layout>=17?'scribe':d.layout>=13?'meal':d.layout>=9?'vessel':'ware')+String(n).padStart(2,'0')+'-'+(surface.width/surface.slots<.23?0:1);
     const entry={board,slot,key:'s'+board+'.'+slot,chance:1,pool:[['md.'+item,1]]};
     try{D.registry([{id:'setting',version:1,root:'md.'+d.id,slots:[entry]}])}
     catch(e){if(/slot too small|Too tall|Base too wide/.test(e.message))continue;throw e}
     result.push(entry);break;
    }
   }
  }
  return result;
 }
 if(row.family==='Barrels'){
  const allowed=['lantern','book','reed'].filter(k=>{const [x,z]=D.assets['md.'+k].bounds;return Math.hypot(x,z)<=row.surfaces[0].radius});
  const pick=allowed[(d.layoutSeed+d.layout-1)%allowed.length];
  return [{board:0,slot:0,key:'s0.0',chance:1,pool:[['md.'+pick,1]]}];
 }
 const surfaces=row.surfaces,main=surfaces.findIndex(s=>!['Lower rack','Upper shelf','Customer ledge'].includes(s.label));
 const n=surfaces[main].slots;
 const add=(board,slot,item)=>result.push({board,slot,key:'s'+board+'.'+slot,chance:1,pool:[['md.'+item,1]]});
 const plans=[[],['book','lantern','book'],['book','book','lantern'],['reed','book','reed'],['lantern','book','lantern'],['book','reed','lantern']];
 const rng=(salt)=>{let h=d.layoutSeed+salt*13;for(const c of d.id)h=Math.imul(h^c.charCodeAt(0),16777619);return (h^(h>>>16))>>>0};
 if(row.special.display){
  for(const [b,s] of surfaces.entries()){
   const dense=row.special.library&&b<surfaces.length-1;
   const next=surfaces[b+1],room=next&&Math.abs(next.z-s.z)<(next.depth+s.depth)/2?next.y-s.y-.07:Infinity;
   for(let j=0;j<s.slots;j++){
    const roll=rng(101*b+7*j+1);
    if((b||j)&&roll%10<(d.layout===5?6:dense?1:2))continue;
    const volume='folio'+(1+roll%3);
    const item=dense?volume:plans[d.layout][(j+roll%3)%3];
    add(b,j,item==='reed'&&room<.55||item==='lantern'&&room<.38?volume:item);
   }
  }
  return result;
 }
 for(let i=0;i<n;i++){
  if(d.layout===5&&i&&rng(13+i)%3===0)continue;
  const slot=rng(7)%2?i:n-1-i;
  add(main,slot,plans[d.layout][d.layout===5?rng(i+4)%3:i]);
 }
 for(const [i,s] of surfaces.entries())if(i!==main){
  const lower=s.label==='Lower rack',last=s.slots-1;
  add(i,rng(15)%s.slots,lower?'book':d.layout===2?'book':'lantern');
  if(last&&d.layout===4)add(i,(rng(15)+1)%s.slots,lower?'book':'lantern');
 }
 return result;
}
export function contents(d){
 if(!d.layout)return [];
 const def={id:'dressed',version:1,root:'md.'+d.id,slots:layoutSlots(d)};
 return D.plan(1,{id:'dressed',key:'preview',position:[0,0,0]},D.registry([def])).rows.slice(1);
}

export const stockNames=['Empty','Orchard berries','Herbalist','Water stores','Travel supplies','Chapel supplies','Kitchen provisions','Smith supplies','Artisan supplies','Laboratory reagents','Inn provisions','Field supplies','Prison rations','Funerary offerings','Temple supplies','Company rations','Royal treasury','Lost cache'];
const supplies13=[[],['015','016','017','016','015','017'],['009','010','011','012','013','027'],['059','060','059','060'],['249','253','059','015','249'],['262','269','251','253'],['008','008','060','060','015','016','017','013','009','059'],['008','008','067','067','071','071','072','072','073'],['014','014','014','071','012','249','249','010','011','009','279','279'],['008','018','061','030','063','042','029','035','060','278','278','278'],['015','016','017','013','009','059','059','015','016'],['009','010','011','012','013','014','015','016','017','059','249','249','252','008'],['009','013','059','015','016','017'],['010','011','258','253','279'],['059','060','258','269','251'],['009','013','059','015','016','017'],['000','001','002','003','073','074','077'],['007','073','279']];
export function stock(d){
 if(!d.stock)return [];
 if(!index.get(d.id)?.special?.container||!Number.isInteger(d.stock)||!supplies13[d.stock])throw Error('Invalid stock');
 return supplies13[d.stock].map(n=>'MX-I'+n);
}

// Forward and lateral offsets in metres, relative to the nearest cardinal heading.
export function campPlan(input){
 const chosen=validate(input),fixture=index.get(chosen.id)?.special;
 if(!fixture?.camp)throw Error('Select a camp structure.');
 const seed=chosen.layoutSeed||0,mirror=seed%2?-1:1;
 const keys=['ridge36','awning36','lean36','bunk36','mess36','pack36','wash36','stores36'];
 const focal=fixture.variant%8;
 const pieces=[focal,...[seed%3,4,3,5+seed%3,7].filter(n=>n!==focal)].slice(0,4);
 const result=pieces.map((n,j)=>{
  const spec=j===0?chosen:validate({...preset('work1-'+keys[n]+'-1'),layout:n===3?0:n===4?68:n>4?69:70,layoutSeed:(seed+j*37)%10000,stock:n===4?4:0});
  const side=(j%2?1:-1)*mirror;
  return {spec,forward:j<2?2.6:6.5,side:side*2.55,turn:-side*90}
 });
 result.push({spec:preset('light25-1'),forward:8.6,side:0,turn:0});
 return result
}

// MD42. Local +Z faces the entrance. Recipes specify roles, not saved entities.
// Alternatives share the same role. Layout numbers are stable MD41 catalogue IDs.
export const groupRecipes=[
 ['Inn breakfast','dining','farm|feast:87','tavernchair|ladder','tavernchair|spindle','alecask','breadcase:13'],
 ['Guild supper','dining','feast:14','common','refectory','winebutt','platecase:8'],
 ['Map room','desk','navigator|map:93','captain','mapcase:88','seachest','shipcask'],
 ['Scribe’s study','desk','scribe|monk:88','scholar','studycase|foliohouse:17','scribechest:88','bookstand:17'],
 ['Herbalist','desk','herbal|apothecary:89','workshop','herbcase:89','herbstep:83','apothecarydraw:9'],
 ['Guest chamber','alcove','hostel|drawerbed','nightdraw:88','guestrobe','travelchest','washstand:7'],
 ['Royal chamber','alcove','tester|canopy','jeweldraw:61','royalrobe','cedarchest','nightstep:87'],
 ['Reading corner','alcove','divan|sofa','side:88','abbeycase:17','footrest','teacase:7'],
 ['Merchant counter','counter','till|stall:41','shoprack:41','stepshop:42','tradebox','markettrug'],
 ['Inn taproom','counter','tapbar:38','brewstand:10','alecask','barstool','barstool'],
 ['Alchemist','counter','stillbench:35','physic:89','relicstep:91','reedbin','glasscrate'],
 ['Foundry station','aisle','lathe39:90','press39:79','panel39:81','pipe39:80','supplybox'],
 ['Greenhouse','aisle','nursery40:83','terrace40:86','trellis40:83','grotto40:84','trough40:85'],
 ['Star sanctuary','aisle','nexus37:91','spires37:72','shrine37:73','lectern37:71','seal37:91'],
 ['Charnel chapel','aisle','jaw38:92','skullwall38:75','rack38:76','bier38:77','cairn38:92'],
 ['Survey camp','aisle','awning36:70','ridge36:67','lean36:69','bunk36','mess36:68']
];
export function groupSettings(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['recipe','seed','spacing','turn','mirror','density','trim','culture','wealth','harmony'].includes(k)))throw Error('Invalid group settings');
 const {recipe=0,seed=23,spacing=1,turn=0,mirror=false,density=2,trim=0}=input;
 for(const [v,max] of [[recipe,groupRecipes.length-1],[seed,9999],[spacing,2],[turn,3],[density,3],[trim,2000]])
  if(!Number.isInteger(v)||v<0||v>max)throw Error('Invalid group option');
 if(typeof mirror!=='boolean')throw Error('Invalid mirror');
 style44(input);
 return {recipe,seed,spacing,turn,mirror,density,trim,...(input.culture?{culture:input.culture,wealth:input.wealth??2,harmony:input.harmony??0}:{})}
}
export function groupPlan(input){
 const settings=groupSettings(input),{recipe,seed,spacing,turn,mirror,density,trim}=settings;
 const [title,form,...roles]=groupRecipes[recipe],gap=[.32,.62,.96][spacing];
 const members=roles.map((role,i)=>{
  const [ids,n]=role.split(':'),options=ids.split('|'),key=options[(seed+i*13)%options.length];
  const id='work1-'+variant44(key,settings)+'-1',row=index.get(id),d=preset(id);
  if(trim)d.hues={...d.hues,trim};
  if(n&&density&&row.surfaces.length){
   const board=row.surfaces.reduce((a,b,j)=>b.width*b.depth>=row.surfaces[a].width*row.surfaces[a].depth?j:a,0);
   Object.assign(d,{layout:+n,layoutSeed:(seed+i*137)%10000,scatter:{board,density:density-1,pattern:(seed+i)%3}})
  }
  const spec=dress44(d,settings,i);
  return {spec,w:row.dims[0],h:row.dims[1],x:0,z:0,yaw:0,count:contents(spec).length}
 });
 function put(i,x,z,yaw=0){
  const p=members[i];
  if(Math.abs(yaw)%180)[p.w,p.h]=[p.h,p.w];
  Object.assign(p,{x,z,yaw})
 }
 const [a,b,c,d,e]=members;
 if(form==='dining'||form==='desk'){
  const g=.22+gap*.42;
  put(1,0,(a.h+b.h)/2+g,180);
  if(form==='dining'){
   put(2,0,-(a.h+c.h)/2-g);
  }else put(2,0,-(a.h+c.h)/2-gap-.5);
  const half=Math.max(a.w,b.w,c.w)/2;
  put(3,-half-gap-d.h/2,0,90);
  put(4,half+gap+e.h/2,0,-90)
 }else if(form==='alcove'){
  put(1,-(a.w+b.w)/2-gap,0);
  put(2,(a.w+c.w)/2+gap,0);
  const front=Math.max(a.h,b.h,c.h)/2+gap+.65;
  put(3,-(d.w+1)/2,front+d.h/2,180);
  put(4,(e.w+1)/2,front+e.h/2,180)
 }else if(form==='counter'){
  const rear=-a.h/2-gap-.7;
  put(1,-(b.w+gap)/2,rear-b.h/2);
  put(2,(c.w+gap)/2,rear-c.h/2);
  put(3,-(d.w+.93)/2,a.h/2+gap+d.h/2,180);
  put(4,(e.w+.93)/2,a.h/2+gap+e.h/2,180)
 }else{
  const aisle=1.05+gap;
  for(const [l,i,j] of [[-1,1,3],[1,2,4]]){
   const r=members[i],s=members[j],start=a.h/2+gap;
   put(i,l*(aisle+r.h)/2,start+r.w/2,-l*90);
   put(j,l*(aisle+s.h)/2,start+r.h+gap+s.w/2,-l*90)
  }
 }
 const co=[1,0,-1,0][turn],si=[0,1,0,-1][turn];
 for(const p of members){
  const x=mirror?-p.x:p.x,z=p.z;
  p.x=x*co+z*si;p.z=z*co-x*si;p.yaw=turn*90+(mirror?-p.yaw:p.yaw);
  if(turn%2)[p.w,p.h]=[p.h,p.w]
 }
 const extent=(axis,size)=>[Math.min(...members.map(p=>p[axis]-p[size]/2)),Math.max(...members.map(p=>p[axis]+p[size]/2))];
 const [left,right]=extent('x','w'),[back,front]=extent('z','h');
 for(const p of members){p.x-=(left+right)/2;p.z-=(back+front)/2}
 return {title,settings,width:right-left,depth:front-back,members,count:members.reduce((n,p)=>n+p.count,0)}
}
export function exportGroup(input){
 const plan=groupPlan(input);
 return {format:'Maxxia.MD42',version:1,...plan}
}
export function readGroup(file){
 if(file?.format!=='Maxxia.MD42'||file.version!==1||!file.settings)throw Error('Unknown group recipe');
 return groupSettings(file.settings)
}

// MD43. Coordinates in metres, +Z points to the entry wall. Quarter-metre
// routing uses square clearance so orthogonal steps sweep a continuous path.
export const roomNames=['Wayside inn','Guild dining hall','Navigator’s office','Private library','Herbal dispensary','Guest bedroom','Royal suite','Reading room','Market shop','Taproom','Alchemy lab','Machine hall','Conservatory','Astral shrine','Ossuary','Expedition lodge'];
export function roomSettings(input={}){
 const defaults={recipe:3,width:8,depth:7,seed:23,density:2,trim:0,entry:1,exit:1,reserve:0,passage:1,fill:1,culture:0,wealth:2,harmony:0};
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!Object.hasOwn(defaults,k)))throw Error('Invalid room settings');
 const s={...defaults,...input};style44(s);
 for(const [k,max] of Object.entries({recipe:15,width:14,depth:14,seed:9999,density:3,trim:2000,entry:2,exit:3,reserve:3,passage:2,fill:2})){
  if(!Number.isInteger(s[k])||s[k]<(k==='width'||k==='depth'?4:0)||s[k]>max)throw Error('Invalid room '+k)
 }
 if(!s.culture){delete s.culture;delete s.wealth;delete s.harmony}
 return s
}
const roomExtras=[
 'barstool side:87 smallkeg tavernchair','refectory panrack:8 fruitcrate salver:8',
 'bookstand:93 supplyrack:93 travelchest mapcase:88','abbeycase:17 bookstand:88 side:88 scholar',
 'potting29:83 nursery40:89 herbcase:89 berrytrug','linenhamper side:87 ladder lowboy',
 'jewelbox divan side:88 royalrobe','bookstand:88 studycase:17 tea:7 loveseat',
 'parcelbox merchantshow:41 storebox gemtier:60','winebutt common tea:14 smallkeg',
 'herbstep:89 curio:91 studycase:17 physic:9','piston39:80 roller39:79 supplyrack:90 ironchest',
 'cascade40:86 trough40:83 log40:84 flowerstep:83','orrery37:72 focus37:91 reliccase:91 shrine37:73',
 'bonepost38:75 cairn38:92 votive:77 rack38:76','stores36:69 pack36:67 travelchest supplybox'
];
function routeRoom(W,D,r,blocks,doors,members){
 const cols=W*4+1,rows=D*4+1,N=cols*rows;
 const prev=new Int32Array(N).fill(-1),q=new Int32Array(N);
 const cell=(x,z)=>Math.round((x+W/2)*4)+cols*Math.round((z+D/2)*4);
 const point=i=>[i%cols/4-W/2,Math.floor(i/cols)/4-D/2];
 const pad=Math.ceil(r*4);
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(i<pad||j<pad||i>=cols-pad||j>=rows-pad)prev[i+j*cols]=-2;
 for(const b of [...blocks,...members]){
  const lo=Math.max(0,Math.floor((b.x+W/2-b.w/2-r)*4)+1),hi=Math.min(cols,Math.ceil((b.x+W/2+b.w/2+r)*4));
  for(let j=Math.max(0,Math.floor((b.z+D/2-b.h/2-r)*4)+1);j<Math.min(rows,Math.ceil((b.z+D/2+b.h/2+r)*4));j++)prev.fill(-2,j*cols+lo,j*cols+hi)
 }
 const start=cell(...doors[0].point);
 if(prev[start]===-2)return null;
 let n=1;q[0]=start;prev[start]=start;
 for(let i=0;i<n;i++){
  const p=q[i];
  for(const t of [p-1,p+1,p-cols,p+cols])if(prev[t]===-1){prev[t]=p;q[n++]=t}
 }
 const goals=doors.slice(1).map(d=>cell(...d.point));
 if(goals.some(j=>prev[j]<0))return null;
 for(const m of members){
  let best=-1,cost=Infinity;
  const a=m.yaw*Math.PI/180;
  for(let k=0;k<n;k++){
   const i=q[k],x=i%cols/4-W/2-m.x,z=Math.floor(i/cols)/4-D/2-m.z;
   const dist=Math.hypot(Math.max(0,Math.abs(x)-m.w/2),Math.max(0,Math.abs(z)-m.h/2));
   if(dist>r+.38)continue;
   const side=x*Math.sin(a)+z*Math.cos(a);
   const score=dist+.07*Math.hypot(x,z)+(side>0?0:.5);
   if(score<cost){best=i;cost=score}
  }
  if(best<0)return null;
  goals.push(best)
 }
 const route=new Set([start]);
 for(let j of goals)while(!route.has(j)){route.add(j);j=prev[j]}
 return {route:[...route].map(point),access:goals.map(point),reachable:n}
}
export function roomPlan(input){
 const settings=roomSettings(input),{width:W,depth:D,recipe,seed,density,trim,entry,exit,reserve,passage,fill}=settings;
 const r=[.375,.5,.625][passage],members=[],skipped=[],blocks=[],doors=[];
 const door=(side,k)=>{
  const l=(k-1)*.25;
  if(side===0||side===1){
   const sign=side===0?1:-1;
   doors.push({side,x:l*W,z:sign*(D/2-.75),w:1.6,h:1.5,point:[l*W,sign*(D/2-.75)]})
  }else{
   const sign=side===2?-1:1;
   doors.push({side,x:sign*(W/2-.75),z:0,w:1.5,h:1.6,point:[sign*(W/2-.75),0]})
  }
 };
 door(0,entry);if(exit)door(exit,1);
 if(reserve===1)blocks.push({x:0,z:0,w:1,h:1});
 if(reserve===2)blocks.push({x:-W/2+1,z:-D/2+1,w:2,h:2});
 if(reserve===3)blocks.push({x:W/2-1,z:-D/2+1,w:2,h:2});
 const group=groupPlan({recipe,seed,density,trim,culture:settings.culture,wealth:settings.wealth,harmony:settings.harmony,mirror:!!(seed%2),spacing:0});
 const roles=group.members.slice(0,fill===0?3:5);
 if(fill===2)for(const [i,key] of roomExtras[recipe].split(' ').entries()){
  const [name,layout]=key.split(':'),spec=preset('work1-'+variant44(name,settings)+'-1');
  if(trim)spec.hues={...spec.hues,trim};
  if(layout&&density)Object.assign(spec,{layout:+layout,layoutSeed:(seed+i*239)%10000,scatter:{density:density-1,board:0,pattern:i}});
  roles.push({spec:dress44(spec,settings,5+i),x:0,z:0,yaw:0,extra:true})
 }
 let routes=routeRoom(W,D,r,blocks,doors,[]);
 const overlaps=(a,b,g)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+g-.00001&&Math.abs(a.z-b.z)<(a.h+b.h)/2+g-.00001;
 const jitter=(i,k)=>{let t=Math.imul(seed+1,1597334677)^Math.imul(i+47,3812015801)^Math.imul(k+1,2654435761);return ((t^(t>>>16))>>>0)/4294967296};
 for(const [i,role] of roles.entries()){
  const row=index.get(role.spec.id),[w0,d0]=row.dims,options=[];
  const anchor=members[0],base=roles[0];
  const tx=(anchor?.x||0)+role.x-base.x,tz=(anchor?.z||0)+role.z-base.z;
  for(let j=0;j<4;j++){
   const yaw=role.yaw+j*90;
   const [ww,hh]=Math.abs(yaw/90)%2?[d0,w0]:[w0,d0];
   const X=(W-ww)/2-.1,Z=(D-hh)/2-.1;
   if(X<0||Z<0)continue;
   const candidate=(x,z)=>{
    if(Math.abs(x)>X+.0001||Math.abs(z)>Z+.0001)return;
    const m={x,z,w:ww,h:hh,yaw};
    if(doors.some(b=>overlaps(m,b,.08))||blocks.some(b=>overlaps(m,b,.1))||members.some(b=>overlaps(m,b,.16)))return;
    const wall=[Z+z,X+x,Z-z,X-x][(yaw/90%4+4)%4];
    const near=Math.hypot(tx-x,tz-z),central=i===0&&[0,1,2,3,4,8,9,10].includes(recipe);
    const score=(role.extra?wall*3:central?near*2+j*.7:i===0?wall*2+near*.35+j*.45:near+Math.min(2,wall)*.26+(j?1.4:0))+jitter(i,options.length)*.42;
    options.push({...m,score})
   };
   const nx=Math.max(1,Math.ceil(2*X/.55)),nz=Math.max(1,Math.ceil(2*Z/.55));
   for(let ix=0;ix<=nx;ix++)for(let iz=0;iz<=nz;iz++)candidate(-X+2*X*ix/nx,-Z+2*Z*iz/nz);
   candidate(tx,tz)
  }
  options.sort((a,b)=>a.score-b.score);
  let added=false;
  for(const {score,...m} of options.slice(0,72)){
   const trial=routeRoom(W,D,r,blocks,doors,[...members,m]);
   if(!trial)continue;
   members.push({...m,spec:role.spec,count:contents(role.spec).length});routes=trial;added=true;break
  }
  if(!added)skipped.push(role.spec.id)
 }
 return {settings,title:roomNames[recipe],width:W,depth:D,members,doors,blocks,skipped,passage:2*r,route:routes?.route||[],access:routes?.access||[],count:members.reduce((a,m)=>a+m.count,0)}
}
export function exportRoom(settings){return {format:'Maxxia.MD43',version:1,...roomPlan(settings)}}
export function readRoom(file){
 if(file?.format!=='Maxxia.MD43'||file.version!==1||!file.settings)throw Error('Invalid room recipe');
 return roomSettings(file.settings)
}

// MD44. Fictional regional design traditions. Colour IDs are MD02 catalogue
// entries. The palette index stays independent of the layout random stream.
export const wealthNames=['Frugal','Modest','Comfortable','Prosperous','Courtly'];
export const harmonies=['Signature','Pale','Deep','Reversed'];
export const traditions=[
 ['Original designs'],
 // name, timber, stone, cloth, border, light detail, metal, wood skin, seat, desk, bed
 ['Malicite court',13,154,313,424,427,425,19,'captain','bureau','tester'],
 ['Veyr coast',65,156,624,653,979,846,5,'ladder','navigator','hostel'],
 ['Stonehaven guilds',35,135,944,913,965,215,2,'tavernchair','scribe','drawerbed'],
 ['Greywatch highlands',933,204,1154,284,905,205,6,'warden','monk','abbeybed'],
 ['Blackforge foundries',1126,213,375,204,396,215,10,'workshop','bureau','drawerbed'],
 ['Tidevault mosaic',166,174,604,664,1078,256,14,'spindle','navigator','canopy'],
 ['Moonwood groves',54,185,535,1164,1048,245,3,'garden','herbal','sleigh'],
 ['Starfall observatories',863,894,735,723,1687,286,9,'scholar','mage','tester']
];
export function style44({culture=0,wealth=2,harmony=0,trim=0}={}){
 for(const [n,max] of [[culture,traditions.length-1],[wealth,4],[harmony,3],[trim,2000]])
  if(!Number.isInteger(n)||n<0||n>max)throw Error('Invalid cultural palette');
 if(!culture)return null;
 const [name,body,stone,cloth,edge,accent,metal,skin,seat,desk,bed]=traditions[culture];
 const shift=(id,k=0)=>id-id%10+Math.min(9,Math.max(1,id%10+[0,2,-1,0][harmony]+k));
 const palette={primary:shift(body),secondary:shift(harmony===3?edge:cloth),trim:trim||shift(harmony===3?cloth:edge,wealth===0?-1:wealth===4?1:0),accent:shift(accent,wealth<2?-2:0),metal:wealth===0?203:wealth===4&&[1,3,6].includes(culture)?425:shift(metal),fabric:shift(harmony===3?edge:cloth)};
 return {name,palette,stone:shift(stone),skin,seat,desk,bed,wealth,condition:['Matte','Natural','Oiled','Polished','Lacquer'][wealth]}
}
function variant44(key,settings){
 const style=style44(settings);
 if(!style)return key;
 const {wealth:w,seat,desk,bed}=style;
 const choices=[
 ['ladder spindle tavernchair scholar captain warden','ladder','spindle',seat,seat,'captain'],
 ['navigator scribe monk bureau mage','monk','scribe',desk,desk,'bureau'],
 ['cot hostel drawerbed abbeybed tester canopy sleigh','cot','hostel',bed,bed,'canopy'],
 ['travelchest cedarchest ironchest jewelbox','travelchest','travelchest','cedarchest','ironchest','jewelbox'],
 ['farm feast','farm','farm','farm','feast','feast'],
 ['side tea','side','side','tea','tea','tea']
 ];
 const match=choices.find(row=>row[0].split(' ').includes(key));
 return match?match[w+1]:key
}
export function dress44(spec,settings,i=0){
 const style=style44(settings);
 if(!style)return validate(spec);
 const row=index.get(spec.id),w=style.wealth,hard=row.material==='masonry',metal=row.material==='brass'||row.material==='iron';
 const hues={...style.palette};
 if(hard)hues.primary=style.stone;
 if(metal)hues.primary=hues.metal;
 const base=hard?[21,22,26,28,38][w]:metal?[41,42,47,53,60][w]:[12,1,style.skin,style.skin,19][w];
 const skin=base+200*((settings.culture+i)%4);
 const weather={...spec.weather,finish:[1,0,2,3,4][w],wear:[3,2,1,0,0][w],seed:(settings.culture*3+i)%16};
 return validate({...spec,skin,hues,weather,coordinated:true})
}
export function accessory44(spec,key){
 if(!spec.coordinated)return bindingHues(key);
 const t=Textiles.designs[key],h=spec.hues;
 if(!t?.tableware||t.meal||t.ruin||t.charnel||t.loot)return bindingHues(key);
 const trim=h.trim??0;
 if(t.botany)return {trim};
 if(t.machine||t.smith)return {primary:h.metal??0,trim};
 return {primary:h.secondary??0,secondary:h.accent??0,trim,metal:h.metal??0,fabric:h.fabric??0}
}
