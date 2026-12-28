export * from './farm-automation.mjs';
import {EXOTIC,PREFIX as EXOTIC_PREFIX,MEDIA,APPARATUS,EXOTIC_PROFILES,EXOTIC_BY_PRODUCE,EXOTIC_MEDIA,EXOTIC_MATERIALS,exoticCondition,exoticHabitat} from './exotic-cultivation.mjs';
export {EXOTIC,EXOTIC_PREFIX,MEDIA,APPARATUS,EXOTIC_PROFILES,EXOTIC_BY_PRODUCE,EXOTIC_MEDIA,exoticHabitat};
// UT07C1: authoritative soil/plant records, spatially indexed independently
// from electrical devices. Three reserved native voxel states use the old
// unused MX gap; crop geometry is a passable selection marker.
import {BOTANICAL_PROFILES,ALL_BOTANICAL,BOTANICAL_BY_PRODUCE,DEFERRED,ROOTSTOCK,habitatText,conditions,baseAllowed} from "./botanical-cultivation.mjs";
import {AQUA_PROFILES,AQUA_BY_PRODUCE,SEA_PROFILES,FISH_PROFILES,HIVE_PROFILE,CORAL_PROFILE,AQUA_MATERIALS,QUEEN,FEED,NET,HONEY,COMB,CORAL,stockModel,isFlower,pondReady,aquaCondition,aquaHabitat,aquaRewards} from './aquaculture.mjs';
export {AQUA_PROFILES,AQUA_BY_PRODUCE,SEA_PROFILES,FISH_PROFILES,HIVE_PROFILE,CORAL_PROFILE,QUEEN,FEED,NET,HONEY,COMB,CORAL,isFlower,pondReady,aquaHabitat,aquaRewards};
export const REMAINING_DEFERRED=Object.freeze(DEFERRED.filter(q=>!AQUA_BY_PRODUCE[q.id]&&!EXOTIC_BY_PRODUCE[q.id]));
export {BOTANICAL_PROFILES,ALL_BOTANICAL,BOTANICAL_BY_PRODUCE,DEFERRED,ROOTSTOCK,habitatText,baseAllowed};
export const DRY=6830,WET=6831,CROP=6832;
export const TRELLIS=65606,TRELLIS_Z=65607,TRUNK=65608,CACTUS=65609,HIVE=65610;
export const TRELLIS_IDS=new Set([TRELLIS,TRELLIS_Z]);
export const PLANT_IDS=new Set([CROP,TRUNK,CACTUS,HIVE,EXOTIC]);
export const SOIL_IDS=new Set([DRY,WET]);
export const FARM_IDS=new Set([...SOIL_IDS,...PLANT_IDS]);
export const COMPOST='MX-UT05-compost';
const first=[
 ['wheat','Crown Wheat','AL-F01-01',3,9,2,'c8ad59'],
 ['cress','Lockkeeper’s Cress','AL-F01-02',2,8,2,'80a757'],
 ['buckleroot','Cider buckleroot','AL-F01-05',4,9,2,'b67648'],
 ['needlegrass','Cider needlegrass','AL-F01-04',2.5,8,3,'8f9e51'],
].map(([key,name,produce,hours,min,yieldCount,color])=>Object.freeze({key,name,produce,hours,min,yield:yieldCount,seed:'MX-UT07C1-'+key+'-seed',color,kind:'annual',model:'legacy',method:key==='buckleroot'?'bulb':'seed',seedName:name+(key==='buckleroot'?' bulbs':' seeds'),seedYield:2}));
const newer=[
 // key, name, lifecycle, hours, min light, yield, color, shape, planting stock, wild associated site, food gain
 ['barley','Golden barley','annual',3,9,3,'c7a353','grain','seeds','AL-F01-01',0],
 ['rye','Black rye','annual',3.5,8,3,'a99776','grain','seeds','AL-F01-04',0],
 ['oats','Silver oats','annual',3,8,3,'d6c59c','grain','seeds','AL-F01-16',0],
 ['maize','Sun maize','annual',5,10,3,'e7be49','maize','kernels','AL-F01-28',1],
 ['cabbage','Cabbage','annual',3,9,2,'78a84f','cabbage','seeds','AL-F01-02',2],
 ['carrot','Carrot','annual',3,9,3,'df823b','carrot','seeds','AL-F01-13',2],
 ['potato','Potato','annual',4,8,4,'b69766','potato','seed tubers','AL-F01-05',1],
 ['beetroot','Beetroot','annual',3.5,8,3,'a63850','beetroot','seeds','AL-F01-17',2],
 ['onion','Onion','annual',3,8,3,'dcc394','onion','sets','AL-F01-25',1],
 ['pumpkin','Pumpkin','annual',5,10,2,'df8e36','pumpkin','seeds','AL-F01-26',2],
 ['apple','Orchard apple','tree',8,10,4,'bd4547','apple','sapling','AL-F01-07',2],
 ['pear','Honey pear','tree',9,10,4,'b6c54b','pear','sapling','AL-F01-19',2],
 ['plum','Violet plum','tree',8,9,4,'75468d','plum','sapling','AL-F01-31',2],
 ['grape','Purple grapes','vine',5,9,4,'784b9c','grape','cutting','AL-F01-14',2],
 ['hops','Green hops','vine',4.5,8,3,'9ab959','hops','cutting','AL-F01-22',0],
 ['bamboo','Bamboo','cane',3.5,9,3,'a8b254','bamboo','shoot','AL-F01-40',0],
 ['sugarcane','Sugarcane','reed',3,9,3,'a8c67a','sugarcane','cutting','AL-F01-52',0],
 ['cactus','Prickly cactus','cactus',5,11,2,'52944e','cactus','pad','AL-F01-50',0],
 ['green-apple','Green apple','tree',8,10,4,'91ba45','apple','sapling',null,2],
 ['leek','Leek','annual',3,8,3,'839b4e','leek','seeds',null,1],
 ['tomato','Tomato','annual',4,9,4,'ce4036','tomato','seeds',null,2],
 ['garlic','Garlic bulb','annual',3.5,8,3,'ded3b3','garlic','cloves',null,1],
 ['ash-yam','Cinder yam','annual',4,8,3,'b88955','yam','tubers',null,2],
 ['gourd','Gourd','annual',5,9,2,'c4a74a','gourd','seeds',null,2],
 ['wild-gourd','Wild gourd','annual',4,8,2,'538d51','gourd','seeds',null,1],
].map(([key,name,kind,hours,min,yieldCount,color,model,starter,source,food])=>Object.freeze({key,name,produce:'MX-UT07C2-'+key,hours,min,yield:yieldCount,color,model,kind,seed:'MX-UT07C2-'+key+'-starter',seedName:name+' '+starter,seedYield:kind==='annual'?2:1,source,food,renewable:kind!=='annual',cycle:kind==='tree'?4:kind==='vine'?2.5:kind==='cactus'?3:2}));
export const NEW_PROFILES=Object.freeze(newer);
export const PROFILES=Object.freeze([...first,...newer,...BOTANICAL_PROFILES,ROOTSTOCK,...AQUA_PROFILES,...EXOTIC_PROFILES]);
export const PROFILE_BY_KEY=Object.freeze(Object.fromEntries(PROFILES.map(p=>[p.key,p])));
export const PROFILE_BY_SEED=Object.freeze(Object.fromEntries(PROFILES.map(p=>[p.seed,p])));
export const PROFILE_BY_PRODUCE=Object.freeze(Object.fromEntries(PROFILES.map(p=>[p.produce,p])));
export const PROFILE_BY_SOURCE=Object.freeze(Object.fromEntries(newer.filter(p=>p.source).map(p=>[p.source,p])));
export const SEED_ITEMS=Object.freeze(PROFILES.map(p=>Object.freeze({id:p.seed,key:p.key+'-seed',name:p.seedName,weight:p.exotic?1500:p.kind==='hive'?1600:p.fish?150:12,value:p.exotic?45:p.kind==='hive'?35:p.fish?12:2,model:p.exotic?'farm-'+p.model:p.aquaculture?stockModel(p):p.method==='graft'||p.method==='cutting'||p.method==='frond'||p.method==='rootstock'?'farm-cutting':p.method==='bulb'?'farm-onion':p.method==='division'?'farm-herb':'sack',color:p.color})));
export const PRODUCE_ITEMS=Object.freeze([...AQUA_MATERIALS,...EXOTIC_MATERIALS,...newer.map(p=>Object.freeze({id:p.produce,key:p.key,name:p.name,weight:p.kind==='tree'||p.kind==='annual'?180:100,value:3,model:'farm-'+p.model,color:p.color})),Object.freeze({id:'MX-UT07C2-sugar',key:'sugar',name:'Cane sugar',weight:80,value:4,model:'sack',color:'eee5cc'})]);
export const key=p=>p.join(',');
const chunk=p=>Math.floor(p[0]/16)+','+Math.floor(p[2]/16);
export const top=p=>[p[0],p[1]+1,p[2]], bottom=p=>[p[0],p[1]-1,p[2]];
export const moistureMarker=m=>m>=.35?WET:DRY;
export const duration=row=>{const p=PROFILE_BY_KEY[row.crop];return p?(row.established?p.cycle:p.hours):0};
export const stageOf=row=>row.crop?Math.min(3,Math.floor(3*row.progress/duration(row)+1e-8)):-1;
export const soilId=row=>row.substrate==='soil'||!row.substrate?moistureMarker(row.moisture):row.substrate==='sand'?3:row.base;
export function cropHeight(row){
 const p=PROFILE_BY_KEY[row.crop],stage=stageOf(row);if(!p)return 0;
 if(p.kind==='aquatic')return 0;
 if(p.kind==='graft')return row.established||stage>=2?2:1;
 if(p.kind==='tree')return row.established||stage>=2?3:stage===1?2:1;
 if(p.kind==='vine')return row.established||stage>=1?2:1;
 if(['cane','reed','cactus'].includes(p.kind))return stage>=2?3:stage===1?2:1;
 return 1;
}
export function cropRows(row){
 const p=PROFILE_BY_KEY[row.crop];if(!p)return [];
 return Array.from({length:cropHeight(row)},(_,i)=>[row.p[0],row.p[1]+1+i,row.p[2],
 (p.kind==='tree'||p.kind==='graft')&&(row.established||stageOf(row)>=1)&&i<cropHeight(row)-1?TRUNK:p.kind==='cactus'&&(row.established||stageOf(row)>=1)?CACTUS:p.exotic?EXOTIC:p.kind==='hive'?HIVE:CROP]);
}
export const around=[[1,0],[-1,0],[0,1],[0,-1]];
export function trellisDirection(p,read){for(let i=0;i<around.length;i++){const [dx,dz]=around[i];if(TRELLIS_IDS.has(read([p[0]+dx,p[1]+1,p[2]+dz]))&&TRELLIS_IDS.has(read([p[0]+dx,p[1]+2,p[2]+dz])))return i}return -1}
export const adjacentWater=(p,read)=>around.some(([dx,dz])=>waterId(read([p[0]+dx,p[1],p[2]+dz])));
export function plantAt(plots,p){for(let h=1;h<=3;h++){const r=plots.get([p[0],p[1]-h,p[2]]);if(r?.crop&&cropHeight(r)>=h)return r}return null}

export function substrateAllowed(p,id){
 if(p?.substrate==='aquatic'&&p.aquaculture&&p.reef)return [4,5,6,7,8,11,6820,6821].includes(id);
 if(p?.substrate==='aquatic'&&!p?.fish)return [3,4,5,6824].includes(id);
 return baseAllowed(p?.substrate??(p?.kind==='cactus'?'sand':'soil'),id)
}
export const waterId=id=>id===21||id>=6800&&id<=6808;
const clamp=v=>Math.min(1,Math.max(0,v));
export function irrigated(p,read){
 for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){
  if(!dx&&!dz)continue;
  if(waterId(read([p[0]+dx,p[1],p[2]+dz]))||waterId(read([p[0]+dx,p[1]+1,p[2]+dz])))return true;
 }
 return false;
}
export function condition(row,env){
 const {wet,light,covered=false,support=true,shore=wet}=env,p=PROFILE_BY_KEY[row.crop];
 if(p?.exotic)return exoticCondition(p,row,env);
 if(p?.aquaculture)return aquaCondition(p,row,env);
 if(p?.botanical)return conditions(p,row,env);
 return !!p&&!covered&&Number.isFinite(light)&&light>=p.min&&(p.kind==='cactus'?!wet&&row.moisture<.35:p.kind==='reed'?shore:p.kind==='vine'?support&&(wet||row.moisture>=.18):(wet||row.moisture>=.18));
}
export function sample(row,now,env){
 const dt=row.last===null?0:now-row.last,valid=dt>0&&dt<=.35,was=row.good,known=Number.isFinite(env.light);
 const priorMoisture=row.moisture;
 // Irrigation is actual nearby water, not a flag attached to a crop.
 if(env.wet)row.moisture=1;
 else if(valid&&!row.wet)row.moisture=clamp(row.moisture-dt*.22);
 const good=condition(row,env);
 if(valid&&was&&good&&known&&row.crop){
  const period=duration(row),amount=Math.min(period-row.progress,dt*(PROFILE_BY_KEY[row.crop]?.exotic?1:1+row.fertility*.8));
  if(amount>0){row.progress+=amount;if(!PROFILE_BY_KEY[row.crop]?.exotic)row.fertility=clamp(row.fertility-amount/period*.65);}
 }
 row.last=known?now:null;row.good=known&&good;row.wet=env.wet;row.light=known?env.light:null;
 return {markerChanged:moistureMarker(priorMoisture)!==moistureMarker(row.moisture),good,stage:stageOf(row)};
}
export class FarmPlots{
 constructor(data=null){this.rows=new Map();this.chunks=new Map();this.lab=false;this.kit=false;this.orchard=false;this.orchardKit=false;this.botanical=false;this.botanicalStocked=false;this.aqua=false;this.aquaStocked=false;this.exotic=false;this.exoticStocked=false;this.automation=false;this.automationStocked=false;this.catches=new Map();this.revision=0;if(data){this.lab=data.lab;this.kit=data.kit;this.orchard=data.orchard??false;this.orchardKit=data.orchardKit??false;this.botanical=data.botanical??false;this.botanicalStocked=data.botanicalStocked??false;this.aqua=data.aqua??false;this.aquaStocked=data.aquaStocked??false;this.exotic=data.exotic??false;this.exoticStocked=data.exoticStocked??false;this.automation=data.automation??false;this.automationStocked=data.automationStocked??false;this.catches=new Map(data.catches??[]);for(const r of data.plots)this.add(r.p,r)}}
 get(p){return this.rows.get(typeof p==='string'?p:key(p))}
 add(p,data={}){if(this.rows.size>=100000&&!this.get(p))throw Error('Farm plot limit');const k=key(p),old=this.get(k);if(old)return old;const r={p:p.slice(),moisture:data.moisture??0,fertility:data.fertility??0,crop:data.crop??null,progress:data.progress??0,substrate:data.substrate??'soil',base:data.base??null,established:data.established??false,last:null,good:false,wet:false,light:null};this.rows.set(k,r);const c=chunk(p),a=this.chunks.get(c)??new Set();a.add(k);this.chunks.set(c,a);this.revision++;return r}
 delete(p){const r=this.get(p);if(!r)return false;const k=key(r.p),c=chunk(r.p),a=this.chunks.get(c);a.delete(k);if(!a.size)this.chunks.delete(c);this.rows.delete(k);this.revision++;return true}
 near(p,radius){const out=[];for(let z=Math.floor((p[2]-radius)/16);z<=Math.floor((p[2]+radius)/16);z++)for(let x=Math.floor((p[0]-radius)/16);x<=Math.floor((p[0]+radius)/16);x++)for(const k of this.chunks.get(x+','+z)??[]){const a=this.rows.get(k);if((a.p[0]+.5-p[0])**2+(a.p[1]+1-p[1])**2+(a.p[2]+.5-p[2])**2<=radius*radius)out.push(a)}return out}
 save(){return {version:1,lab:this.lab,kit:this.kit,orchard:this.orchard,orchardKit:this.orchardKit,botanical:this.botanical,botanicalStocked:this.botanicalStocked,aqua:this.aqua,aquaStocked:this.aquaStocked,exotic:this.exotic,exoticStocked:this.exoticStocked,automation:this.automation,automationStocked:this.automationStocked,catches:[...this.catches],plots:[...this.rows.values()].map(({p,moisture,fertility,crop,progress,substrate,base,established})=>({p:p.slice(),moisture,fertility,crop,progress,substrate,base,established}))}}
}
export function validateFarm(raw,world){
 const data=raw??{version:1,lab:false,kit:false,plots:[]};
 if(data.version!==1||typeof data.lab!=='boolean'||typeof data.kit!=='boolean'||(data.lab||data.orchard||data.botanical||data.aqua)&&world.generator!=='maxxia-veyr-voxel-1'||data.kit&&!data.lab||data.orchard!==undefined&&typeof data.orchard!=='boolean'||data.orchardKit!==undefined&&typeof data.orchardKit!=='boolean'||data.orchardKit&&!data.orchard||data.orchard&&!data.lab||data.botanical!==undefined&&typeof data.botanical!=='boolean'||data.botanical&&!data.orchard||data.botanicalStocked!==undefined&&typeof data.botanicalStocked!=='boolean'||data.botanicalStocked&&!data.botanical||data.aqua!==undefined&&typeof data.aqua!=='boolean'||data.aqua&&!data.botanical||data.aquaStocked!==undefined&&typeof data.aquaStocked!=='boolean'||data.aquaStocked&&!data.aqua||data.exotic!==undefined&&typeof data.exotic!=='boolean'||data.exotic&&!data.aqua||data.exoticStocked!==undefined&&typeof data.exoticStocked!=='boolean'||data.exoticStocked&&!data.exotic||data.automation!==undefined&&typeof data.automation!=='boolean'||data.automation&&!data.exotic||data.automationStocked!==undefined&&typeof data.automationStocked!=='boolean'||data.automationStocked&&!data.automation||data.catches!==undefined&&(!Array.isArray(data.catches)||data.catches.length>100000||data.catches.some(e=>!Array.isArray(e)||e.length!==2||typeof e[0]!=='string'||!/^[-]?\d+,[-]?\d+$/.test(e[0])||!Number.isFinite(e[1])||e[1]<0)||new Set(data.catches.map(e=>e[0])).size!==data.catches.length)||!Array.isArray(data.plots)||data.plots.length>100000)throw Error('Invalid agriculture save');
 const keys=new Set(),expected=new Map();
 for(const r of data.plots){
  if(!r||!Array.isArray(r.p)||r.p.length!==3||!r.p.every(Number.isSafeInteger)||!world.contains(...r.p)||!world.contains(...top(r.p)))throw Error('Invalid farm coordinates');
  const k=key(r.p),p=PROFILE_BY_KEY[r.crop],sub=r.substrate??'soil';
  if(keys.has(k)||expected.has(k)||r.crop!==null&&!p||!['soil','sand','timber','stone','aquatic'].includes(sub)||sub!=='soil'&&(!p||!(sub==='sand'?p.kind==='cactus'||p.substrate==='sand':p.substrate===sub&&substrateAllowed(p,r.base)))||p?.substrate&&p.substrate!==sub||p?.kind==='cactus'&&sub!=='sand'||r.established!==undefined&&typeof r.established!=='boolean'||r.established&&!p?.renewable||![r.moisture,r.fertility].every(v=>Number.isFinite(v)&&v>=0&&v<=1)||!Number.isFinite(r.progress)||r.progress<0||r.progress>duration(r))throw Error('Invalid farm plot');
  keys.add(k);expected.set(k,soilId(r));
  for(const row of cropRows(r)){const t=key(row.slice(0,3));if(expected.has(t))throw Error('Overlapping crop');expected.set(t,row[3]);if(!world.contains(...row.slice(0,3))||world.getBlock(...row.slice(0,3))!==row[3])throw Error('Crop state disagrees with terrain')}
  if(world.getBlock(...r.p)!==soilId(r))throw Error('Farm state disagrees with terrain');
 }
 for(const [k,cells] of world.exportDelta().chunks){const [cx,cy,cz]=k.split(',').map(Number);for(const [i,id] of cells)if(FARM_IDS.has(id)){const p=[cx*16+(i&15),cy*16+(i>>8),cz*16+((i>>4)&15)];if(expected.get(key(p))!==id)throw Error('Orphan farm voxel '+p);}}
 return new FarmPlots(data);
}
