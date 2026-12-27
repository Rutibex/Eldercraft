// UT07C3: classification is driven by the actual EQ04 growth catalogue rather
// than invented IDs. The regional salts and aquatic ANIMALS are deliberately
// reserved for UT07C4/C6; every living botanical/fungal entry has a route.
import {growthDefinitions as G} from '../actors/growth-index.mjs';
export const ORIGINAL=new Set(['AL-F01-01','AL-F01-02','AL-F01-04','AL-F01-05']);
export const DEFERRED=Object.freeze(Object.entries(G).filter(([id,d])=>['R24','R11','R12','R13'].includes(d.master)).map(([id,d])=>Object.freeze({id,name:d.name,reason:d.master==='R24'?'mineral precipitation · UT07C6':'aquatic animal · UT07C4'})));
const colors={seed:'c6b476',cutting:'7b9c58',bulb:'a67550',spore:'856b94',graft:'aa8651',division:'76966e',frond:'529387'};
const idFor=id=>'MX-UT07C3-'+id.toLowerCase()+'-stock';
const label={seed:'seeds',cutting:'cutting',bulb:'bulb',spore:'spore culture',graft:'graft scion',division:'living division',frond:'rooted frond'};
const nursery={key:'nursery-rootstock',name:'Nursery rootstock',produce:'MX-UT07C3-rootstock',seed:'MX-UT07C3-rootstock',seedName:'Nursery rootstock',kind:'rootstock',model:'botanical',visual:'AL-F01-07',method:'rootstock',substrate:'soil',habitat:'damp',min:7,max:15,hours:1.5,cycle:1.5,yield:0,seedYield:0,renewable:false,botanical:true,climate:'temperate',color:'937147'};
export const ROOTSTOCK=Object.freeze(nursery);
function profile(id,d){
 const k=d.master,form=d.form.toLowerCase(),name=d.name,lower=name.toLowerCase(),province=d.province,sea=province==='Thousand Isles';
 let method='seed',substrate='soil',habitat='damp',min=8,max=15,kind='botanical',renewable=true,hours=3,cycle=2;
 if(k==='R09'||/mold/.test(form)){method='spore';min=0;max=8;hours=3;cycle=2;substrate=/shelf|gill|veil|parasol|cap/.test(form)||/singing gill/.test(lower)?'timber':'soil';habitat=substrate==='timber'?'damp':'mulch';}
 else if(k==='R10'){method=/lichen/.test(form)?'division':/mold/.test(form)?'spore':'division';substrate=/lichen/.test(form)?'stone':'soil';habitat='damp';min=1;max=10;hours=3.5;cycle=2.5;}
 else if(k==='R07'){method='bulb';renewable=false;hours=4;cycle=4;min=7;}
 else if(k==='R22'||k==='R06'||k==='R05'&&/hazel/.test(form)){method='graft';kind='graft';min=8;hours=7;cycle=3.5;}
 else if(k==='R05'||k==='R01'||k==='R21'||/fern|lace|palm|ginkgo/.test(lower)){method='cutting';hours=4;cycle=2.5;min=7;}
 if(k==='R08'){method='cutting';substrate='sand';habitat='dry';min=10;hours=4;cycle=2.5;}
 if(sea&&/kelp|bladderwrack|eelgrass/.test(lower)){method='frond';kind='aquatic';substrate='aquatic';habitat='submerged';min=3;max=15;hours=3;cycle=2;}
 if(sea&&/mangrove/.test(lower)){method='cutting';kind='botanical';substrate='soil';habitat='shore';min=8;hours=4;cycle=2.5;}
 if(province==='Rustlands'&&substrate==='soil'&&habitat==='damp'&&kind!=='graft')habitat='dry';
 if(province==='Saurath'&&substrate==='soil'&&habitat==='damp')habitat='saturated';
 if(province==='Gloamweald'&&max===15&&kind!=='graft'){min=Math.min(min,5);max=12}
 const climate=['Pale Crown','Ironspine Dominion'].includes(province)?'cold':['Rustlands','Saurath','Amber Hives'].includes(province)?'warm':['Violet Crucible','Aether Principalities'].includes(province)?'arcane':'temperate';
 return Object.freeze({key:'bot:'+id,produce:id,seed:idFor(id),seedName:name+' '+label[method],name,kind,model:'botanical',visual:id,method,substrate,habitat,min,max,hours,cycle,renewable,yield:method==='bulb'?2:1,seedYield:1,botanical:true,climate,color:colors[method],province,originHabitat:d.habitat,sourceInput:id});
}
const all=Object.entries(G).filter(([id,d])=>!DEFERRED.some(q=>q.id===id)).map(([id,d])=>profile(id,d));
// Nectar is a botanical secretion in the old reagent catalogue, collected
// from flowering scrub. Its living source is an existing flower model.
all.push(Object.freeze({...profile('MX-I063',{...G['MX-I010'],name:'Nectar',form:'Nectar flowers',habitat:'Cinderhook scrub'}),visual:'MX-I010',seedName:'Nectar flower seeds',sourceInput:'MX-I010'}));
export const ALL_BOTANICAL=Object.freeze(all);
export const BOTANICAL_PROFILES=Object.freeze(all.filter(p=>!ORIGINAL.has(p.produce)));
export const BOTANICAL_BY_PRODUCE=Object.freeze(Object.fromEntries(all.map(p=>[p.produce,p])));
export const climateText=p=>p.climate==='cold'?'cold climate or nearby ice':p.climate==='warm'?'warm climate or nearby magma':p.climate==='arcane'?'high ambient magic or nearby Aetherstone crystal':'ordinary climate';
export function habitatText(p){
 const ground={soil:'tilled soil',sand:'dry sand',timber:'timber log',stone:'flat natural stone or cobblestone',aquatic:'sand, clay or gravel beneath real water'}[p.substrate]??'tilled soil';
 const water={dry:'dry, away from irrigation',damp:'moist',saturated:'irrigated',shore:'water directly beside roots',mulch:'moist and composted',submerged:'submerged'}[p.habitat]??'moist';
 return (p.method==='graft'?'Ripe nursery rootstock in '+ground:ground)+' · '+water+' · light '+p.min+'–'+p.max+' · '+climateText(p);
}
export function conditions(p,row,env){
 if(!Number.isFinite(env.light)||env.light<p.min||env.light>p.max||env.covered)return false;
 if(p.climate==='cold'&&(env.temp??.57)>.40||p.climate==='warm'&&(env.temp??.57)<.55||p.climate==='arcane'&&(env.magic??.25)<.65)return false;
 if(p.habitat==='dry')return !env.wet&&row.moisture<.45;
 if(p.habitat==='submerged')return !!env.submerged;
 if(p.habitat==='shore')return !!env.shore;
 if(p.habitat==='saturated')return !!env.wet;
 if(p.habitat==='mulch')return (env.wet||row.moisture>=.18)&&row.fertility>=.10;
 return env.wet||row.moisture>=.18;
}
export const STONE=new Set([6,7,8,11,6820,6821]);
export const AQUATIC_GROUND=new Set([3,4,5,6824,6,7,8,11,6820,6821]);
export function baseAllowed(substrate,id){
 if(substrate==='timber')return id===13;
 if(substrate==='stone')return STONE.has(id);
 if(substrate==='aquatic')return AQUATIC_GROUND.has(id);
 if(substrate==='sand')return id===3;
 return false;
}
