// UT07C6: fictional cultivation apparatus using original reagent identities.
// No real-world laboratory procedures; these are voxel-game recipes.
import {EXOTIC_INDEX} from './exotic-index.mjs';
export const EXOTIC=65611;
export const PREFIX='MX-UT07C6-';
export const MEDIA=Object.freeze({mineral:PREFIX+'mineral-medium',essence:PREFIX+'aether-medium',tissue:PREFIX+'culture-medium'});
export const APPARATUS=Object.freeze({
 crystal:{name:'Crystal growth cradle',medium:MEDIA.mineral,habitat:'bright exposed stone · light 8+',color:'97c9df',hours:5},
 precipitate:{name:'Mineral precipitation basin',medium:MEDIA.mineral,habitat:'stone beside water · irrigated within 4m',color:'b8a074',hours:4},
 condenser:{name:'Elemental condenser',medium:MEDIA.essence,habitat:'stone within 2m of an Aetherstone crystal',color:'6eacd3',hours:7},
 vat:{name:'Monster tissue cloning vat',medium:MEDIA.tissue,habitat:'supported, enclosed culture vessel',color:'76b989',hours:6},
 reliquary:{name:'Supernatural imprint shrine',medium:MEDIA.essence,habitat:'stone within 2m of an Aetherstone crystal',color:'ab82d1',hours:8}
});
const palette=['c8a8db','75a7ce','8abda2','c5a767','d08e90','a8c5d9','ae96c9','bfbd8e'];
export const EXOTIC_PROFILES=Object.freeze(EXOTIC_INDEX.map(([id,name,type,rare],i)=>{
 const a=APPARATUS[type],hours=a.hours+rare*3,cycle=hours;
 return Object.freeze({key:'exotic:'+id,produce:id,name,seed:PREFIX+id.toLowerCase()+'-culture',seedName:a.name+' · '+name,kind:'exotic',model:'exotic-'+type,exotic:true,apparatus:type,apparatusId:PREFIX+type,medium:a.medium,substrate:'stone',habitat:a.habitat,min:type==='crystal'?8:0,max:15,hours,cycle,yield:rare?1:2,seedYield:0,renewable:true,sourceInput:id,color:palette[i%palette.length],rare:!!rare});
}));
export const EXOTIC_BY_PRODUCE=Object.freeze(Object.fromEntries(EXOTIC_PROFILES.map(p=>[p.produce,p])));
export const EXOTIC_MEDIA=new Set(Object.values(MEDIA));
const material=(id,name,weight,value,model,color)=>Object.freeze({id,key:id,name,weight,value,model,color});
export const EXOTIC_MATERIALS=Object.freeze([
 material(MEDIA.mineral,'Mineral growth medium',200,4,'farm-exotic-medium','b8a074'),
 material(MEDIA.essence,'Aetheric culture charge',150,8,'farm-exotic-medium','ab82d1'),
 material(MEDIA.tissue,'Vital culture gel',200,5,'farm-exotic-medium','76b989'),
 ...Object.entries(APPARATUS).map(([k,a])=>material(PREFIX+k,'Empty '+a.name.toLowerCase(),1400,35,'farm-exotic-'+k,a.color))
]);
export function exoticCondition(p,r,e){
 if(!Number.isFinite(e.light)||e.covered||r.fertility<.5)return false;
 if(p.apparatus==='crystal')return e.light>=8;
 if(p.apparatus==='precipitate')return !!e.wet;
 if(p.apparatus==='condenser'||p.apparatus==='reliquary')return !!e.exoticPower;
 return true;
}
export const exoticHabitat=p=>APPARATUS[p.apparatus].name+' · '+p.habitat;
