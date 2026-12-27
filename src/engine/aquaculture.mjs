// UT07C4. Real aquatic beds share the native agriculture registry. Water
// belongs to the fluid engine; colonies never replace liquid voxels.
import {growthDefinitions as G} from '../actors/growth-index.mjs';
export const PREFIX='MX-UT07C4-',QUEEN=PREFIX+'queen',FEED=PREFIX+'feed',HONEY=PREFIX+'honey',COMB=PREFIX+'comb',CORAL=PREFIX+'coral',NET=PREFIX+'net';
const stock=id=>PREFIX+id.toLowerCase()+'-stock';
const animal=(id,d)=>{
 const form=d.form,method=/clam|oyster|limpet/.test(form)?'spat':/urchin|anemone/.test(form)?'larvae':'fragment';
 const name=d.name,reef=/sea-fan|sponge|anemone|urchin|limpet/.test(form);
 return Object.freeze({key:'sea:'+id,name,produce:id,seed:stock(id),seedName:name+' '+method,kind:'aquatic',model:'botanical',visual:id,method,substrate:'aquatic',habitat:'submerged',min:reef?3:1,max:15,hours:form==='oyster'?5:form==='clam'?4:3.5,cycle:form==='oyster'?3.5:2.5,yield:1,seedYield:1,renewable:true,botanical:true,climate:'temperate',aquaculture:true,reef,color:'76a6a1',province:d.province,sourceInput:id,extras:id==='AL-F10-30'?[['MX-I077',1]]:[]})
};
export const SEA_PROFILES=Object.freeze(Object.entries(G).filter(([id,d])=>['R11','R12','R13'].includes(d.master)).map(([id,d])=>animal(id,d)));
export const CORAL_PROFILE=Object.freeze({key:'reef-coral',name:'Branching reef coral',produce:CORAL,seed:PREFIX+'coral-fragment',seedName:'Living coral fragment',kind:'aquatic',model:'coral',method:'fragment',substrate:'aquatic',habitat:'submerged',min:5,max:15,hours:5,cycle:4,yield:1,seedYield:1,renewable:true,botanical:true,climate:'temperate',aquaculture:true,reef:true,color:'e48686',sourceInput:CORAL});
export const HIVE_PROFILE=Object.freeze({key:'apiary',name:'Honeybee hive',produce:COMB,seed:PREFIX+'stocked-hive',seedName:'Stocked wooden beehive',kind:'hive',model:'hive',method:'colony',substrate:'timber',habitat:'flowers',min:8,max:15,hours:5,cycle:3,yield:2,seedYield:0,extras:[[QUEEN,1]],renewable:true,botanical:true,climate:'temperate',aquaculture:true,color:'c99443',sourceInput:QUEEN});
export const FISH_PROFILES=Object.freeze([
 ['trout','River trout','silver trout','83a5bd',5],
 ['perch','Golden perch','perch','c19c48',4],
 ['koi','Ember koi','koi','df7943',5],
 ['reef-fish','Azure reef fish','reef fish','468ab5',6],
].map(([key,name,label,color,hours])=>Object.freeze({key:'fish:'+key,name,produce:PREFIX+key,seed:PREFIX+key+'-live',seedName:'Live '+name.toLowerCase(),kind:'aquatic',model:'fish',method:'breeding pair',substrate:'aquatic',habitat:'pond',min:0,max:15,hours,cycle:hours-1,yield:2,seedYield:2,renewable:true,botanical:true,climate:'temperate',aquaculture:true,fish:true,requiredStock:2,color,food:3,sourceInput:null})));
export const AQUA_PROFILES=Object.freeze([...SEA_PROFILES,CORAL_PROFILE,HIVE_PROFILE,...FISH_PROFILES]);
export const AQUA_BY_PRODUCE=Object.freeze(Object.fromEntries(AQUA_PROFILES.map(p=>[p.produce,p])));
const material=(id,name,weight,value,model,color)=>Object.freeze({id,key:id,name,weight,value,model,color});
export const AQUA_MATERIALS=Object.freeze([
 material(QUEEN,'Living queen bee',12,24,'farm-bee','cba344'),
 material(NET,'Fishing net',350,15,'farm-net','b4a07a'),
 material(FEED,'Fish feed',80,3,'sack','b4a07a'),
 material(HONEY,'Honey',180,8,'farm-honey','d89b28'),
 material(COMB,'Honeycomb',100,7,'farm-comb','e4b74e'),
 material(CORAL,CORAL_PROFILE.name,100,8,'farm-coral','e48686'),
 ...FISH_PROFILES.map(p=>material(p.produce,p.name,220,8,'farm-fish',p.color)),
]);
export const stockModel=p=>p.fish?'farm-livefish':p.kind==='hive'?'farm-hive':p.reef?'farm-coral':'farm-spat';
export const isFlower=id=>G[id]?.master==='R04'||G[id]?.master==='R06'||['MX-I010','MX-I063'].includes(id);
export const isPondWater=id=>id===21||id>=6800&&id<=6808;
export function pondReady(p,read){
 // A breeding pair needs a 3x3 patch of actual water, two voxels deep.
 for(let z=-1;z<=1;z++)for(let x=-1;x<=1;x++)for(let y=1;y<=2;y++)if(!isPondWater(read([p[0]+x,p[1]+y,p[2]+z])))return false;
 return true
}
export function aquaCondition(p,row,env){
 if(!Number.isFinite(env.light)||env.covered)return false;
 if(p.kind==='hive')return (env.sun??0)>=8&&(env.flowers??0)>=2;
 if(!env.submerged)return false;
 if(p.fish)return !!env.pond&&row.fertility>=.15;
 return env.light>=p.min&&env.light<=p.max;
}
export function aquaHabitat(p){
 if(p.kind==='hive')return 'Stocked hive on exposed timber · two blooming flowers within 8m · daylight';
 if(p.fish)return 'Two live fish · 3×3 water, two blocks deep · select fish feed and use on pond';
 return (p.reef?'Submerged gravel, clay or rock reef':'Submerged sand, clay or gravel bed')+' · light '+p.min+'–'+p.max+' · retain living colony';
}
export function aquaRewards(p){return [[p.produce,p.yield],...(p.seedYield?[[p.seed,p.seedYield]]:[]),...(p.extras??[])]}
