// UT07C5: persistent, individually owned livestock. Rendering never creates
// animals; each resident has a stable identifier, sex, age and life state.
export const PREFIX='MX-UT07C5-',FEED=PREFIX+'feed',SHEARS=PREFIX+'shears',LEAD=PREFIX+'lead',KNIFE=PREFIX+'butcher',MILK=PREFIX+'milk',EGG=PREFIX+'egg',WOOL='MX-CR03-wool';
const grain=['AL-F01-01','MX-UT07C2-barley','MX-UT07C2-rye','MX-UT07C2-oats','MX-UT07C2-maize'], veg=['MX-UT07C2-carrot','MX-UT07C2-potato','MX-UT07C2-beetroot','MX-UT07C2-cabbage'], fruit=['MX-UT07C2-apple','MX-UT07C2-pear','MX-UT07C2-plum'];
// key, breed, anatomy, province, height, length, width, coat, patches, features, product, maturation, gestation.
const rows=[
 ['cow','Heartland cow','cow',null,1.55,2.05,.85,'a27b60','e8dbb8','spotted','milk',12,5],
 ['pig','Farm pig','pig',null,.92,1.36,.68,'cf9891','e3b3a5','plain',null,8,3],
 ['sheep','Meadow sheep','sheep',null,.98,1.26,.69,'ddd3b5','7e6753','fleece','wool',9,4],
 ['chicken','Farm chicken','chicken',null,.63,.63,.39,'e8dfc6','b54a37','comb','egg',5,2],
 ['rabbit','Warren rabbit','rabbit',null,.53,.75,.41,'a78a68','e4d7b8','ears',null,5,2],
 ['goat','Farm goat','goat',null,1.03,1.25,.53,'c5b8a1','795f4d','horns','milk',9,4],
 ['horse','Farm horse','horse',null,1.80,2.10,.69,'865632','352c27','mane',null,14,6],
 ['donkey','Pack donkey','donkey',null,1.39,1.70,.63,'92928d','554e48','ears',null,12,5],
 ['mule','Pack mule','donkey',null,1.62,1.84,.68,'866b53','493e34','ears',null,14,0],
 ['llama','Highland llama','llama',null,1.80,1.52,.62,'c5a67e','f0d4ad','fleece','wool',12,5],
 ['duck','Farm duck','duck',null,.55,.72,.39,'a89e79','357e67','bill','egg',5,2],
 ['camel','Dune camel','camel',null,2.25,2.20,.80,'b99055','d0b68c','hump','milk',15,6],
 ['broadback','Malidor broadback','cow','Malidor Heartlands',1.70,2.20,.96,'885731','f4dfbf','horns','milk',14,6],
 ['capback','Mycorian capback cow','cow','Mycoria',1.45,1.95,.85,'a36460','e9c9a6','mushrooms','milk',12,5],
 ['silkhare','Silk hare','rabbit','Gloamweald',.66,.87,.47,'677e86','c3d4d0','ears','wool',6,3],
 ['coppercamel','Copperback camel','camel','Rustlands',2.19,2.28,.82,'b0683d','e0ae64','hump','milk',14,6],
 ['rockram','Ironspine rockhorn ram','sheep','Ironspine Dominion',1.20,1.48,.79,'827d72','b2a78c','curlhorn','wool',11,5],
 ['reedfowl','Saurath reedfowl','duck','Saurath',.79,.93,.44,'597b4e','b4bf70','crest','egg',6,3],
 ['ambergoat','Amberhorn goat','goat','Amber Hives',1.12,1.38,.58,'d6a84c','8d5a30','horns','milk',10,4],
 ['ashswine','Duskmire swine','pig','Sepulchral Marches',1.00,1.53,.73,'74636d','b6a089','bristles',null,9,4],
 ['muskox','Pale Crown musk ox','cow','Pale Crown',1.44,1.90,1.00,'67594d','d8d4bc','shag','wool',14,6],
 ['pearlduck','Pearl island duck','duck','Thousand Isles',.60,.78,.43,'e3e1d5','91b2b2','crest','egg',5,2],
 ['crystallama','Violet prism llama','llama','Violet Crucible',1.89,1.62,.67,'806a9c','d7b8e3','crystal','wool',12,5],
 ['cloudhen','Aether cloudhen','chicken','Aether Principalities',.72,.75,.44,'bcd7df','eac66c','crest','egg',6,3],
];
export const SPECIES=Object.freeze(rows.map(([key,name,form,province,height,length,width,color,accent,feature,product,mature,gestation])=>Object.freeze({key,name,form,province,height,length,width,color,accent,feature,product,mature,gestation,breeds:gestation>0,period:product==='egg'?3:product==='milk'?5:product==='wool'?6:0,food:form==='pig'?[...grain,...veg]:form==='chicken'||form==='duck'?grain:form==='rabbit'?veg:form==='horse'||form==='donkey'||form==='camel'?[...grain,...fruit]:[...grain,...veg],meat:form==='pig'?'pork':form==='chicken'||form==='duck'?'poultry':form==='rabbit'?'rabbit-meat':form==='cow'?'beef':form==='sheep'||form==='goat'||form==='llama'?'mutton':null})));
export const BY_KEY=Object.freeze(Object.fromEntries(SPECIES.map(p=>[p.key,p])));
export const deed=(key,sex)=>PREFIX+key+'-'+sex;
export const DEEDS=Object.freeze(Object.fromEntries(SPECIES.flatMap(p=>['female','male'].map(sex=>[deed(p.key,sex),Object.freeze({species:p.key,sex})]))));
// Fertile eggs are actual poultry brood records, not edible eggs or NPCs.
export const FERTILE_EGGS=Object.freeze(Object.fromEntries(SPECIES.filter(p=>p.product==='egg').map(p=>['MX-UT07C7-egg-'+p.key,Object.freeze({species:p.key,hours:p.gestation,name:p.name+' fertile egg'})])));
export const fertileEgg=species=>'MX-UT07C7-egg-'+species;
const mat=(id,name,weight,value,model,color)=>Object.freeze({id,key:id,name,weight,value,model,color});
const meats=['beef','pork','poultry','mutton','rabbit-meat'];
export const FOOD_GAIN=Object.freeze({[MILK]:3,[EGG]:2,...Object.fromEntries(meats.map(k=>[PREFIX+k,3]))});
export const MATERIALS=Object.freeze([
 mat(FEED,'Mixed livestock feed',200,4,'sack','c09d68'),
 mat(SHEARS,'Iron shears',350,18,'herd-shears','9da6aa'),
 mat(LEAD,'Livestock lead',320,8,'rope','9b7947'),
 mat(KNIFE,'Butcher’s utility knife',250,15,'herd-knife','b7bcb8'),
 mat(MILK,'Pail of milk',1200,10,'herd-milk','f2ede2'),
 mat(EGG,'Farm egg',80,4,'herd-egg','ead4ad'),
 ...Object.entries(FERTILE_EGGS).map(([id,q])=>mat(id,q.name,80,16,'herd-egg',BY_KEY[q.species].accent)),
 ...meats.map((k,i)=>mat(PREFIX+k,['Beef','Pork','Poultry meat','Mutton','Rabbit meat'][i],240,8,'herd-meat',['a94740','cc7c77','dab9a2','a9614b','b26c61'][i])),
 ...Object.entries(DEEDS).map(([id,d])=>mat(id,BY_KEY[d.species].name+' · '+(d.sex==='female'?'female':'male')+' livestock deed',30,BY_KEY[d.species].province?95:70,'herd-deed',BY_KEY[d.species].color))
]);
export const accepts=(p,id)=>!!p&&(id===FEED||p.food.includes(id));
export const scale=a=>.43+.57*Math.min(1,a.age/BY_KEY[a.species].mature);
export const adult=a=>a.age>=BY_KEY[a.species].mature;
export const body=a=>{const p=BY_KEY[a.species],v=scale(a);return {mode:'ground',radius:Math.max(.13,p.width*v*.48,p.length*v*.27),height:p.height*v}};
// UT07C5B: rideable adults share the same persistent livestock record.
// The feet anchor is the rider's legs beside the animal, not its head.
const riding=[
 ['cow',2.8,4.5,5.5],['pig',2.55,4.35,5.6],['horse',4.25,7.3,7.0],
 ['donkey',3.35,5.5,6.3],['mule',3.7,6.2,6.6],['llama',3.05,5.2,6.0],
 ['camel',3.7,6.5,6.4],['broadback',3.0,4.8,5.8],['capback',2.9,4.6,5.7],
 ['coppercamel',3.9,6.8,6.6],['rockram',3.2,5.5,6.8],['ambergoat',3.0,4.9,6.7],
 ['ashswine',2.8,4.7,5.9],['muskox',2.75,4.45,5.5],['crystallama',3.25,5.6,6.2]
];
export const MOUNTS=Object.freeze(Object.fromEntries(riding.map(([key,walk,gallop,jump])=>{
 const p=BY_KEY[key],offset=Math.max(.16,p.height*(p.form==='pig'?.82:.79)-.56);
 return [key,Object.freeze({key,walk,gallop,jump,offset,radius:Math.max(.31,p.width*.50),height:Math.max(p.height,offset+1.75)})]
})));
export const mountable=a=>!!a&&a.owned&&adult(a)&&!!MOUNTS[a.species];
export const mountSeat=(a,p=a.p)=>[p[0],p[1]+MOUNTS[a.species].offset,p[2]];
export const mountedBody=a=>{const p=MOUNTS[a.species];return {mode:'ground',radius:p.radius,height:p.height}};
export const turnToward=(yaw,desired,rate,dt)=>{const d=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));return Math.atan2(Math.sin(yaw+Math.max(-rate*dt,Math.min(rate*dt,d))),Math.cos(yaw+Math.max(-rate*dt,Math.min(rate*dt,d))))};
export function ridingInput(f,r,cameraYaw,yaw,speed,run,food,key,dt){
 const p=MOUNTS[key],m=Math.min(1,Math.hypot(f,r)),desired=m?cameraYaw+Math.atan2(r,f):yaw;
 const reverse=m&&f<0&&r===0,heading=reverse?cameraYaw:yaw;
 const turn=turnToward(yaw,reverse?heading:desired,Math.abs(speed)>1?3.4:5.4,dt);
 const target=m*(reverse?-p.walk*.48:(run&&food>.07?p.gallop:p.walk))*(.72+.28*food);
 const acceleration=(Math.abs(target)>Math.abs(speed)?5.8:9)*dt;
 const next=speed+Math.max(-acceleration,Math.min(acceleration,target-speed));
 return {yaw:turn,speed:Math.abs(next)<.015?0:next,target,gallop:!reverse&&run&&food>.07&&next>p.walk*.95};
}
export const productFor=a=>{const p=BY_KEY[a.species];if(!adult(a)||!a.owned||!p.product||p.product!=='wool'&&a.sex!=='female')return null;return {kind:p.product,id:p.product==='milk'?MILK:p.product==='egg'?EGG:WOOL,n:p.product==='wool'?2:1,period:p.period}};
export const readyProduct=a=>{const p=productFor(a);return p&&a.product>=p.period?p:null};
export const slaughterFor=a=>{const p=BY_KEY[a.species];return a.owned&&adult(a)&&p.meat?[[PREFIX+p.meat,p.height>1?3:2],...(p.height>=1&&p.form!=='chicken'&&p.form!=='duck'?[['MX-CR02-hide',1]]:[])]:null};
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v)),key=p=>Math.floor(p[0]/16)+','+Math.floor(p[2]/16);
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
export const hash=str=>{let h=2166136261;for(const c of String(str))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
export function breedType(a,b){const p=BY_KEY[a.species],q=BY_KEY[b.species];if(!p.breeds||!q.breeds)return null;if(p.key===q.key)return p.key;return [p.key,q.key].sort().join(',')==='donkey,horse'?'mule':null}
export function canBreed(a,b){return a!==b&&a.owned&&b.owned&&a.sex==='female'&&b.sex==='male'&&adult(a)&&adult(b)&&a.heat&&b.heat&&a.food>=.55&&b.food>=.55&&!a.pregnancy&&a.cooldown<=0&&b.cooldown<=0&&distance(a.p,b.p)<=4&&breedType(a,b)}
export function fertilize(a,b){const child=canBreed(a,b);if(!child)return false;a.pregnancy={species:child,remaining:BY_KEY[a.species].gestation};a.heat=b.heat=false;a.cooldown=b.cooldown=8;a.food=clamp(a.food-.12);b.food=clamp(b.food-.12);return true}
export function feed(a){if(a.owned&&a.food>=.99&&a.heat)return false;a.owned=true;a.food=1;a.heat=adult(a)&&BY_KEY[a.species].breeds;return true}
export function sample(a,now){
 const dt=a.last===null?0:now-a.last;a.last=now;if(dt<=0||dt>.35)return false;
 if(!a.owned)return false;
 if(a.food>0){const effective=Math.min(dt,a.food/.085);a.food=clamp(a.food-effective*.085);a.age=Math.min(BY_KEY[a.species].mature,a.age+effective);const p=productFor(a);if(p)a.product=Math.min(p.period,a.product+effective);if(a.pregnancy)a.pregnancy.remaining=Math.max(0,a.pregnancy.remaining-effective)}
 a.cooldown=Math.max(0,a.cooldown-dt);if(a.food<.55)a.heat=false;
 return !!a.pregnancy&&a.pregnancy.remaining===0;
}
export class Herd{
 constructor(raw=null){this.rows=new Map();this.chunks=new Map();this.next=1;this.rider=null;this.lab=false;this.stocked=false;this.wild=new Set();if(raw){this.next=raw.next;this.rider=raw.rider??null;this.lab=raw.lab;this.stocked=raw.stocked;this.wild=new Set(raw.wild);for(const a of raw.animals)this.add(a.species,a.sex,a.p,a)}}
 add(species,sex,p,o={}){
  if(this.rows.size>=10000)throw Error('Herd limit reached');const d=BY_KEY[species];if(!d)throw Error('Unknown livestock species');
  const id=o.id??this.next++,a={id,species,sex,p:p.slice(),home:(o.home??p).slice(),yaw:o.yaw??0,owned:o.owned??true,age:o.age??d.mature,food:o.food??.25,product:o.product??0,heat:o.heat??false,cooldown:o.cooldown??0,pregnancy:o.pregnancy?{...o.pregnancy}:null,last:null,moving:false,graze:false};
  if(this.rows.has(id))throw Error('Duplicate animal');this.rows.set(id,a);this.index(a);return a
 }
 index(a){const k=key(a.p);let set=this.chunks.get(k);if(!set)this.chunks.set(k,set=new Set());set.add(a.id)}
 unindex(a){const k=key(a.p),set=this.chunks.get(k);set?.delete(a.id);if(!set?.size)this.chunks.delete(k)}
 move(a,p){if(key(a.p)!==key(p)){this.unindex(a);a.p=p.slice();this.index(a)}else a.p=p.slice()}
 remove(a){this.unindex(a);this.rows.delete(a.id);if(this.rider===a.id)this.rider=null}
 near(p,r){const out=[];for(let z=Math.floor((p[2]-r)/16);z<=Math.floor((p[2]+r)/16);z++)for(let x=Math.floor((p[0]-r)/16);x<=Math.floor((p[0]+r)/16);x++)for(const id of this.chunks.get(x+','+z)??[]){const a=this.rows.get(id);if(a&&distance(a.p,p)<=r)out.push(a)}return out}
 save(){return {version:1,next:this.next,rider:this.rider,lab:this.lab,stocked:this.stocked,wild:[...this.wild],animals:[...this.rows.values()].map(({id,species,sex,p,home,yaw,owned,age,food,product,heat,cooldown,pregnancy})=>({id,species,sex,p:p.slice(),home:home.slice(),yaw,owned,age,food,product,heat,cooldown,pregnancy:pregnancy?{...pregnancy}:null}))}}
}
export function validateHerd(raw,world){
 if(!raw)return new Herd();const validP=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&world.contains(...p.map(Math.floor));
 if(raw.version!==1||!Number.isSafeInteger(raw.next)||raw.next<1||typeof raw.lab!=='boolean'||typeof raw.stocked!=='boolean'||raw.stocked&&!raw.lab||raw.lab&&world.generator!=='maxxia-veyr-voxel-1'||!Array.isArray(raw.wild)||raw.wild.length>50000||new Set(raw.wild).size!==raw.wild.length||raw.wild.some(k=>typeof k!=='string'||!/^[-]?\d+,[-]?\d+$/.test(k))||!Array.isArray(raw.animals)||raw.animals.length>10000)throw Error('Invalid husbandry save');
 const seen=new Set();for(const a of raw.animals){const p=BY_KEY[a?.species];if(!p||!Number.isSafeInteger(a.id)||a.id<1||a.id>=raw.next||seen.has(a.id)||!['female','male'].includes(a.sex)||!validP(a.p)||!validP(a.home)||!Number.isFinite(a.yaw)||typeof a.owned!=='boolean'||typeof a.heat!=='boolean'||!Number.isFinite(a.age)||a.age<0||a.age>p.mature||!Number.isFinite(a.food)||a.food<0||a.food>1||!Number.isFinite(a.product)||a.product<0||a.product>p.period||!Number.isFinite(a.cooldown)||a.cooldown<0||a.cooldown>8||a.pregnancy!==null&&(!a.owned||a.sex!=='female'||!p.breeds||!BY_KEY[a.pregnancy?.species]||!(a.pregnancy.species===p.key||a.pregnancy.species==='mule'&&['horse','donkey'].includes(p.key))||!Number.isFinite(a.pregnancy.remaining)||a.pregnancy.remaining<0||a.pregnancy.remaining>p.gestation))throw Error('Invalid resident livestock');seen.add(a.id)}
 if(raw.rider!==undefined&&raw.rider!==null&&(!Number.isSafeInteger(raw.rider)||!mountable(raw.animals.find(a=>a.id===raw.rider))))throw Error('Invalid mounted livestock');
 return new Herd(raw)
}
