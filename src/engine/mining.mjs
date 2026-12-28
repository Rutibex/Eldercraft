// MN01–MN06: physical bulk material and trained extraction. All mass
// lives in grams, all fragments in 5-litre integer measures (200 per m³).
export const UNITS=200;
export const DENSITY=Object.freeze({0:0,1:1450,2:1600,3:1600,4:1750,5:1850,6:2700,7:2500,8:2250,9:2900,10:1900,11:2350,12:1150,13:650,14:550,15:2500,16:2200,17:180,18:480,19:2750,20:2500,21:1000,22:920,23:2800,24:1700,6820:2500,6821:1800,6822:2550,6823:3000,6824:1750,
 66030:1550,66031:3300,66032:2900,66033:3150,66034:3100,66035:3000,66036:2150,66037:2650,66038:2650,66039:2850,66040:3550,66041:3200,66042:3400,66043:3800});
export const ORES=Object.freeze([
 ['coal','Coal',66030,'38393d',9,'MX-CR02-charcoal'],['iron','Iron',66031,'a97155',16,'MX-CR02-iron'],['copper','Copper',66032,'70ab81',16,'MX-CR02-copper'],['tin','Tin',66033,'b8bec5',18,'MX-CR02-tin'],['silver','Silver',66034,'c9d5e0',30,'MX-CR02-silver'],['gold','Gold',66035,'e8b94b',50,'MX-CR02-gold'],['sulfur','Sulfur',66036,'e1cd44',12,'MX-UG-66036'],['quartz','Quartz',66037,'e0e4eb',11,'MX-UG-66037'],['amethyst','Amethyst',66038,'9d65b7',25,'MX-UG-66038'],['aetherium','Aetherium',66039,'6ee1ed',36,'MX-CR02-aether-core'],['lead','Lead',66040,'707587',12,'MX-CR02-lead'],['cobalt','Cobalt',66041,'4777b9',25,'MX-UG-66041'],['uraninite','Uraninite',66042,'91a64e',27,'MX-UG-66042'],['adamantine','Adamantine',66043,'728395',55,'MX-CR02-adamantium']
 ].map(([key,name,id,color,value,output])=>Object.freeze({key,name,id,color,value,output})));
export const ORE_BY_ID=Object.freeze(Object.fromEntries(ORES.map(x=>[x.id,x])));
export const ORE_BY_KEY=Object.freeze(Object.fromEntries(ORES.map(x=>[x.key,x])));
export const GRADES=['Trace','Standard','Rich','Exceptional'];
export const TOOLS=Object.freeze({
 pickaxe:{name:'Iron pickaxe',family:'pickaxe',durability:240,mass:2300,power:1,price:32},
 axe:{name:'Woodcutting axe',family:'axe',durability:180,mass:1600,power:1,price:24},
 shovel:{name:'Iron shovel',family:'shovel',durability:160,mass:1900,power:1,price:18},
 hammer:{name:'Stoneworking hammer',family:'hammer',durability:200,mass:2100,power:1,price:28},
 hoe:{name:'Iron hoe',family:'hoe',durability:180,mass:1650,power:1,price:18},
 steelPickaxe:{name:'Steel mining pickaxe',family:'pickaxe',durability:450,mass:2800,power:1.65,price:110},
 chisel:{name:'Geologist’s chisel and mallet',family:'hammer',durability:260,mass:1200,power:1.5,price:65},
 drill:{name:'Aether-powered rock drill',family:'pickaxe',durability:640,mass:6500,power:3.6,price:310}
});
const sampleRows=ORES.flatMap(o=>GRADES.map((grade,i)=>({id:'MX-MN-sample-'+o.key+'-'+i,name:grade+' '+o.name.toLowerCase()+' specimen',key:o.key,grade:i,kind:'sample',weight:350+i*100,value:Math.max(2,Math.round(o.value*[.35,.75,1.65,3][i])),color:o.color,master:'R22'})));
const processed=ORES.flatMap(o=>[{id:'MX-MN-crushed-'+o.key,name:'Crushed '+o.name.toLowerCase()+' concentrate',key:o.key,kind:'crushed',weight:2500,value:Math.round(o.value*1.1),color:o.color,master:'R24'},{id:'MX-MN-washed-'+o.key,name:'Washed '+o.name.toLowerCase()+' concentrate',key:o.key,kind:'washed',weight:1800,value:Math.round(o.value*1.5),color:o.color,master:'R22'}]);
const discoveries=[['ammonite','Spiral ammonite fossil','a99777','R11'],['trilobite','Trilobite impression','777b83','R19'],['fern','Petrified fern imprint','7f9166','R22'],['wood','Petrified wood section','9b6749','R22'],['geode','Hollow quartz geode','d3c6dc','R22'],['garnet','Rough blood garnet','a64c50','R22'],['opal','Veiled fire opal','e1ac83','R22'],['sapphire','Rough blue sapphire','668ada','R22']].map(([key,name,color,master],i)=>({id:'MX-MN-find-'+key,name,key,kind:i<4?'fossil':'gem',weight:180+i*30,value:12+i*5,color,master}));
export const MINING_ITEMS=Object.freeze([...sampleRows,...processed,...discoveries].map(Object.freeze));
export const ITEMS=Object.freeze(Object.fromEntries(MINING_ITEMS.map(x=>[x.id,x])));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const curve=(n,values)=>{const i=Math.min(3,Math.floor(clamp(n,0,100)/25)),t=(clamp(n,0,100)-i*25)/25;return values[i]+(values[i+1]-values[i])*t};
export const massFactor=(skill=0,perk=0)=>Math.max(.0005,curve(skill,[1,.60,.15,.03,.005])*(1-clamp(perk,0,.9)));
export const speedFactor=(skill=0,perk=0)=>curve(skill,[1,1.5,2.5,4,8])*(1+clamp(perk,0,1.5));
export function density(block){return DENSITY[block?.id]??DENSITY[block?.baseId]??2500}
export function volume(block){if(!block?.solid)return 0;if(Array.isArray(block.profile)&&block.profile.length===4)return clamp(block.profile.reduce((a,n)=>a+n,0)/32,0,1);return clamp(Number.isFinite(block.volume)?block.volume:1,0,1)}
export function blockMass(block){return Math.round(density(block)*1000*volume(block))}
export function volumeUnits(block){return Math.max(0,Math.min(UNITS,Math.round(volume(block)*UNITS)))}
export const chunkMass=(id,n)=>Math.round((DENSITY[id]??2500)*1000*n/UNITS);
export function toolTime(base,tool,skill,perk,strength=50,fatigue=1,enchant=0){
 if(!Number.isFinite(base))return Infinity;
 return Math.max(.06,base/(TOOLS[tool]?.power??1)/speedFactor(skill,perk)/Math.max(.1,1+enchant/100)/(.55+strength*.009)*(1.30-.45*clamp(fatigue,0,1)))
}
const hash=(s)=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
export function findSpecimen(seed,p,id,natural){
 if(!natural)return null;const h=hash(seed+'|'+p.join(',')+'|'+id),ore=ORE_BY_ID[id];
 if(ore){const roll=h%1000,g=roll<280?0:roll<770?1:roll<960?2:3;return ITEMS['MX-MN-sample-'+ore.key+'-'+g]}
 if([6,7,8,9,6820].includes(id)&&h%43===0)return discoveries[(h>>>8)%discoveries.length];
 return null
}
// Batches are conservative: tailings and recovered portable concentrate
// have less mass than the consumed ore; the difference is broken fines.
export function crushPlan(id,units){const o=ORE_BY_ID[id];if(!o||units<20)return null;return {take:20,tailings:12,product:'MX-MN-crushed-'+o.key,n:2}}
export function washPlan(id,count){const v=ITEMS[id];if(v?.kind!=='crushed'||count<1)return null;return {take:1,product:'MX-MN-washed-'+v.key,n:1}}
export function smeltPlan(id,count){const v=ITEMS[id];if(v?.kind!=='washed'||count<1)return null;return {take:1,product:ORE_BY_KEY[v.key].output,n:1,fuel:1}}
