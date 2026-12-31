import * as LO from './living-orders.mjs?v=LO07';
// RA01–RA08: data-driven civic architecture and bounded, persistent town economy.
// Names are programs, not decorative façades. Existing voxel fixtures and kits are reused.
const groups=[
 ['homes','Resident','home','storage','Cottage|Tenement|Apartment house|Manor|Communal longhouse|Boarding house|Servants quarters|Shelter|Workers dormitory|Courtyard dwelling|Garden house|Family compound'],
 ['homes','Innkeeper','social','cookingFire','Communal kitchen|Bathhouse|Laundry|Public wash house|Guesthouse|Pilgrim hostel'],
 ['craft','Farmer','farm','storage','Grain farm|Orchard|Greenhouse|Mushroom growery|Apiary|Livestock yard|Plant nursery|Market garden|Herb garden|Dairy|Fishing station|Seed exchange'],
 ['craft','Farmer','mill','mill','Flour mill|Grain mill|Watermill|Windmill'],
 ['craft','Innkeeper','bake','cookingFire','Bakery|Confectionery|Pie shop|Cookhouse|Smokehouse|Butchery|Brewery|Cheesemaker'],
 ['craft','Smith','craft','anvil','Smithy|Foundry|Toolmaker|Metalworks|Armour workshop|Jeweler|Machine repair garage|Scrapworks'],
 ['craft','Cooper','craft','workbench','Sawmill|Carpentry shop|Wheelwright|Pottery|Glassworks|Ship chandlery|Cartwright|Furniture workshop|Paper mill|Printing house'],
 ['craft','Weaver','craft','loom','Textile mill|Tailor|Dye works|Tannery|Silkweaver|Ropemaker'],
 ['craft','Apothecary','craft','mill','Alchemy laboratory|Perfumery|Enchantment workshop|Reagent refinery'],
 ['market','Grocer','market','storage','Wholesale warehouse|Greengrocer|Fish market|Food market|General store|Trading post|Auction house|Pawnshop|Merchant exchange|Freight depot|Granary|Provisioner'],
 ['market','Courier','transport','storage','Caravanserai|Coach station|Stables|Rail freight office|Dock office|Shipyard office|Airship terminal|Postal depot'],
 ['civic','Innkeeper','social','cookingFire','Tavern|Coffeehouse|Restaurant|Tea house|Music hall|Theatre|Gaming parlour|Clubhouse|Dance hall|Festival hall'],
 ['civic','Scholar','study','storage','Library|Museum|Public archive|School|University hall|Scribes office|Observatory|Planar institute'],
 ['civic','Magistrate','civic','storage','Town hall|Courthouse|Tax office|Customs house|Registry office|Bank|Council chamber'],
 ['civic','Guard','civic','storage','Guardhouse|Prison|Fire watch|Training yard|Watch station'],
 ['civic','Healer','social','cookingFire','Hospital|Infirmary|Orphanage|Charity house|Temple|Monastery|Shrine|Undertaker'],
 ['market','Vendor','hidden','storage','Fence|Smugglers den|Private card room|Cult meeting house|Counterfeit workshop'],
 ];
const regional=[
 ['mycoria','Fungal farm','Farmer','farm','storage'],['mycoria','Spore brewery','Innkeeper','bake','cookingFire'],
 ['gloamweald','Rootwood carver','Cooper','craft','workbench'],['gloamweald','Lantern grove','Herbalist','farm','storage'],
 ['rustlands','Salvage exchange','Vendor','market','storage'],['rustlands','Synth repair shop','Smith','craft','anvil'],
 ['ironspine','Ore assay office','Smith','craft','anvil'],['ironspine','Gem cutting house','Smith','craft','workbench'],
 ['saurath','Canopy harvest house','Farmer','farm','storage'],['saurath','Venom laboratory','Apothecary','craft','mill'],
 ['amber','Waxworks','Cooper','craft','workbench'],['amber','Resin weavery','Weaver','craft','loom'],
 ['sepulchral','Ossuary registry','Scholar','study','storage'],['sepulchral','Embalmers hall','Healer','craft','mill'],
 ['pale','Frost cellar','Grocer','market','storage'],['pale','Furrier','Weaver','craft','loom'],
 ['isles','Pearl fishery','Farmer','farm','storage'],['isles','Coral chandlery','Cooper','craft','workbench'],
 ['violet','Crystal refinery','Smith','craft','anvil'],['violet','Spellglass laboratory','Apothecary','craft','mill'],
 ['aether','Capsule repair depot','Smith','craft','anvil'],['aether','Sky freight terminal','Courier','transport','storage'],
 ['heartlands','Imperial bread exchange','Grocer','market','storage'],['heartlands','Imperial survey office','Scholar','study','storage'],
];
export const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
export const FAMILIES=Object.freeze([...groups.flatMap(([district,role,activity,machine,names])=>names.split('|').map(name=>({name,district,role,activity,machine}))),...regional.map(([province,name,role,activity,machine])=>({province,name,role:role==='Herbalist'?'Farmer':role,activity,machine,district:activity==='transport'||activity==='market'?'market':activity==='study'?'civic':'craft'}))].map(q=>Object.freeze({...q,id:'ra.building.'+slug(q.name)})));
export const WHEAT='AL-F01-01', FLOUR='MX-UT05-flour', BREAD='MX-UT05-bread', CABBAGE='MX-UT07C2-cabbage', STEW='MX-UT07B-stew', HONEY='MX-UT07C4-honey', FISH='MX-UT07C4-trout';
export const EDIBLE=[BREAD,STEW,CABBAGE,FISH,HONEY];
export const FIBER='MX-CR02-fiber',THREAD='MX-CR02-thread',CLOTH='MX-CR02-cloth',IRON='MX-CR02-iron',SCRAP='MX-D-scrap',PAPER='MX-CR02-paper',WAX='MX-CR02-wax';
export const FOOD_PRICE={[WHEAT]:2,[FLOUR]:3,[BREAD]:4,[CABBAGE]:2,[STEW]:7,[FISH]:5,[HONEY]:5};
export function augmentRadiant(records){
 const roles=records['empire.census'].roles;
 for(const q of FAMILIES){
  if(records[q.id])continue;
  const h=hash(q.id),home=q.activity==='home',wide=home||q.district==='civic'||q.activity==='transport',w=wide?11:9,d=wide?9:7,m=w>>1;
  const p=Array.from({length:d},()=>Array(w).fill('.')),put=(i,j,c)=>{p[j][i]=c};
  // A through aisle, two actual beds at minimum for the census; merchants
  // also have a separate crate, workstation and public counter.
  for(let i=0;i<(home?4:2);i++)put(1+(i%2)*2,d-2-Math.floor(i/2)*2,'b');
  let machines=[],display=[],stations=[[m,2],[m+1,3],[m-1,1]];
  if(home){put(w-2,2,'t');put(w-2,3,'s');put(w-2,d-2,'k');machines=[[1,1,'storage'],[w-2,1,'cookingFire']];}
  else {
   machines=[[1,1,q.machine],[w-2,d-2,'storage']];
   put(w-2,2,'t');display=[[w-2,2]];
   if(['social','study','civic','transport','hidden'].includes(q.activity)){for(let j=2;j<d-2;j+=2){put(2,j,'s');put(w-3,j,'s')}if(q.activity==='study')put(1,3,'k');}
   if(q.activity==='market'){put(1,3,'r');put(w-2,3,'r')}
   if(q.activity==='farm'){put(w-2,3,'r');machines.push([1,3,'cropBed'],[2,d-2,'cropBed']);}
  }
  const name=q.name,post=home?null:q.role==='Guard'?'Guard':q.name+' keeper',base=roles[q.role];
  if(post&&post!=='Guard'){
   const goods=q.activity==='farm'?[WHEAT,CABBAGE,HONEY,FISH,...base.goods]:q.activity==='mill'?[FLOUR,WHEAT,...base.goods]:q.activity==='bake'?[BREAD,STEW,FLOUR,...base.goods]:q.role==='Weaver'?[FIBER,THREAD,CLOTH,...base.goods]:q.role==='Smith'?['MX-I071',IRON,SCRAP,...base.goods]:/paper|printing/i.test(q.name)?[FIBER,PAPER,...base.goods]:base.goods;
   roles[post]={...base,goods:[...new Set(goods)],work:'I work at the '+name.toLowerCase()+'. Ask me about our supplies and the people of the town.'};
  }
  records[q.id]={id:q.id,name,kind:'building',version:1,requires:{},district:q.district,owner:home?'household':'Local cooperative',price:home?400+h%2200:0,
   wall:['limestone','brick','timber','masonry'][h%4],roof:['slate','tile','shingles'][h%3],plan:p.map(r=>r.join('')),post:post??undefined,machines,display,stations,raActivity:q.activity,raMachine:q.machine,...q.province?{provinces:[q.province]}:{}};
 }
 return records;
}
export function activityFor(type,person){
 if(type?.raActivity)return type.raActivity;
 const role=person?.role??'';
 if(role==='Resident')return 'home';if(role==='Farmer')return 'farm';if(role==='Grocer'||role==='Vendor')return 'market';if(role==='Innkeeper')return 'bake';
 if(/Guard|Magistrate|Captain/.test(role))return 'civic';if(/Scholar|Tutor|Magister/.test(role))return 'study';if(/Courier|toll/.test(role))return 'transport';return 'craft';
}
export function traits(id){const h=hash(id);return {morality:(h%101),ambition:(h>>>7)%101,sociability:(h>>>14)%101,courage:(h>>>21)%101,shift:(h%5)-2};}
export function emptyTown(hour=0){return {hour:Math.floor(hour),actors:{},sites:{},events:[],serial:0};}
export function actor(t,id,person){return t.actors[id]??=( {gold:12+hash(id)%39,hunger:hash(id)%45,energy:75+hash(id+':e')%26,mood:50,health:100,relationships:{},activity:'home',target:person.home,lastSite:person.home,crime:0,dead:false,food:0});}
export function siteStock(t,id,activity,goods=[]){return t.sites[id]??={activity,gold:80+hash(id)%91,stock:Object.fromEntries([...new Set([...goods.slice(0,10),...(activity==='farm'?[WHEAT,CABBAGE]:activity==='mill'?[WHEAT,FLOUR]:activity==='bake'?[FLOUR,BREAD,STEW]:activity==='market'||activity==='social'?[BREAD,STEW,CABBAGE]:[])])].map((k,i)=>[k,activity==='farm'?12+i:activity==='bake'||activity==='mill'?8:4+hash(id+k)%5])),materialized:false};}
export function log(t,h,id,kind,target,detail){t.events.push({h,id,kind,target,detail});if(t.events.length>120)t.events.shift();t.serial++;}
const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n));
const take=(stock,id,n=1)=>{if((stock[id]??0)<n)return false;stock[id]-=n;if(!stock[id])delete stock[id];return true;};
const total=stock=>Object.values(stock).reduce((n,v)=>n+v,0);
export function add(stock,id,n=1){const q=Math.max(0,Math.min(n,128-(stock[id]??0),480-total(stock)));if(q>0)stock[id]=(stock[id]??0)+q;return q;}
export function transfer(src,dst,item,n,price=0){if(!src||!dst||src===dst||dst.gold<price*n||(dst.stock[item]??0)+n>128||total(dst.stock)+n>480||!take(src.stock,item,n))return false;add(dst.stock,item,n);dst.gold-=price*n;src.gold+=price*n;return true;}
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
const indexes=new WeakMap();
function indexed(sites){let ix=indexes.get(sites);if(ix)return ix;const byId=new Map(),tiles=new Map();for(const q of sites){byId.set(q.id,q);const k=Math.floor(q.x/32)+','+Math.floor(q.z/32);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(q);}ix={byId,tiles};indexes.set(sites,ix);return ix;}
const nearby=(sites,home,filter)=>{const {tiles}=indexed(sites),a=Math.floor(home.x/32),b=Math.floor(home.z/32),out=[];for(let r=0;r<=10;r++){for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;for(const q of tiles.get((a+dx)+','+(b+dz))??[])if(filter(q))out.push(q);}if(out.length>=4||r>=2&&out.length)break;}return out.sort((a,b)=>distance(a,home)-distance(b,home)||a.id.localeCompare(b.id));};
export function plan(t,id,p,sites,h){
 const a=actor(t,id,p),tr=traits(id);if(a.job)p={...p,work:a.job.site,role:a.job.role};const home=indexed(sites).byId.get(p.home),work=indexed(sites).byId.get(p.work),hour=(h+24)%24;
 if(a.dead)return {activity:'dead',target:a.lastSite};if((a.fearUntil??0)>h)return {activity:'flee',target:p.home};
 if(!home)return {activity:'work',target:p.work};
 const worship=a.health>=45?LO.worshipPlan(id,a,p,sites,h):null;if(worship)return worship;
 if(a.hunger>=50){const food=nearby(sites,home,q=>['market','bake','social','farm'].includes(q.activity)&&EDIBLE.some(k=>(t.sites[q.id]?.stock[k]??0)>0));if(food.length)return {activity:a.gold>1?'eat':tr.morality<45?'steal':'seek food',target:food[0].id};}
 if(a.health<45){const healer=nearby(sites,home,q=>q.healing);return {activity:'recover',target:healer[0]?.id??p.home};}
 if(hour<5+tr.shift*.3||hour>=22+tr.shift*.3||a.energy<15)return {activity:'sleep',target:p.home};
 const roleActivity=work?.activity;
 if(hour>=7+tr.shift&&hour<17+tr.shift&&p.role!=='Resident'&&roleActivity!=='home')return {activity:'work',target:p.work};
 if((hour>=17&&hour<22&&tr.sociability>25)||(hour>=9&&hour<16&&p.work===p.home)){const social=nearby(sites,home,q=>['social','bake','study','worship'].includes(q.activity));if(social.length){const q=social[hash(id+Math.floor(h/24))%Math.min(4,social.length)];return {activity:hour>=17?'social':'visit',target:q.id};}}
 return {activity:'home',target:p.home};
}
// Hourly off-screen economy. Every transfer conserves goods & gold; production
// uses named inputs, output capacity and real Maxxia template IDs.
export function* advanceSteps(t,people,sites,until,{maxHours=24,arrived=null}={}){
 const byId=new Map(sites.map(q=>[q.id,q])),keys=Object.keys(people).sort();
 const end=Math.min(Math.floor(until),t.hour+maxHours);
 for(let h=t.hour+1;h<=end;h++){
  for(const q of sites)siteStock(t,q.id,q.activity,q.goods);
  // One decision per census resident; no random replacement actor.
  const groupsAt=new Map(),producers=new Set();
  let budget=0;for(const id of keys){
   if(++budget%32===0)yield h;
   let p=people[id];const a=actor(t,id,p),tr=traits(id);if(a.job)p={...p,work:a.job.site,role:a.job.role};if(a.dead)continue;if(p.loProfile){a.faiths??=p.loProfile.faiths.slice();a.emperor??=p.loProfile.emperor;a.devotion??=p.loProfile.devotion;a.guildRank??=p.loProfile.rank;}if(a.expedition){a.activity='expedition';continue;}
   a.hunger=clamp(a.hunger+5);a.energy=clamp(a.energy-3);
   const goal=plan(t,id,p,sites,h);a.activity=goal.activity;a.target=goal.target;
   if(arrived&&arrived(id,goal,h)===false){a.activity='travel';continue;}
   a.lastSite=goal.target;const row=byId.get(goal.target),stock=t.sites[goal.target];if(!row||!stock)continue;
   const group=groupsAt.get(goal.target)??[];group.push(id);groupsAt.set(goal.target,group);
   if(['worship','festival'].includes(goal.activity)){const today=Math.floor(h/24);if(a.loWorshipDay===today)continue;a.loWorshipDay=today;const donation=Math.min(a.gold,goal.activity==='festival'?2:1);a.gold-=donation;stock.gold+=donation;a.mood=clamp(a.mood+9);a.devotion=clamp((a.devotion??50)+1);log(t,h,id,goal.activity,row.id,'Offering '+donation+' gold');continue;}
   if(goal.activity==='sleep'){a.energy=clamp(a.energy+19);a.health=clamp(a.health+3);continue;}
   if(goal.activity==='flee'){a.energy=clamp(a.energy-3);continue;}
   if(goal.activity==='recover'){a.health=clamp(a.health+12);a.energy=clamp(a.energy+5);continue;}
   if(['eat','steal','seek food'].includes(goal.activity)){
    const f=EDIBLE.find(k=>(stock.stock[k]??0)>0);if(f){
     const price=FOOD_PRICE[f]+((stock.stock[f]??0)<3?2:0);
     const theft=a.gold<price&&tr.morality<50,free=row.id===p.home;
     if((free||theft||a.gold>=price)&&take(stock.stock,f)){
      a.hunger=clamp(a.hunger-42);a.mood=clamp(a.mood+5);
      if(!free&&!theft){a.gold-=price;stock.gold+=price;}
      if(theft){a.crime++;log(t,h,id,'theft',row.id,f);if(tr.courage<65&&hash(id+h)%3===0){const fine=Math.min(a.gold,2);a.gold-=fine;stock.gold+=fine;a.mood=clamp(a.mood-10);log(t,h,id,'caught',row.id,'Reported to the town watch');}}
     }else if(a.hunger>85&&hash(id+h)%4===0){a.hunger=clamp(a.hunger-20);log(t,h,id,'forage',row.id,'Found roadside food');}
    }
   }
   if(goal.activity==='work'&&!producers.has(row.id)){
    producers.add(row.id);const S=stock.stock,kind=row.activity;
    if(kind==='farm'&&h%3===0){add(S,WHEAT,5);add(S,CABBAGE,3);if(/apiar|garden|farm/i.test(row.name??''))add(S,FIBER,2);log(t,h,id,'harvest',row.id,'Grain and cabbages');}
    if(kind==='mill'||kind==='bake'||kind==='market'){
     const input=kind==='mill'?WHEAT:kind==='bake'?FLOUR:BREAD;
     if((S[input]??0)<5){
      const suppliers=nearby(sites,row,q=>q.id!==row.id&&['farm','mill','bake'].includes(q.activity)&&(t.sites[q.id]?.stock[input]??0)>=3);
      const supplier=suppliers[0];if(supplier&&transfer(t.sites[supplier.id],stock,input,3,FOOD_PRICE[input]))log(t,h,id,'delivery',supplier.id,input+' ×3');
     }
     if(kind==='mill'&&(S[FLOUR]??0)<=126&&take(S,WHEAT,2)){add(S,FLOUR,2);log(t,h,id,'produce',row.id,FLOUR);}
     if(kind==='bake'&&(S[BREAD]??0)<=126&&take(S,FLOUR,2)){add(S,BREAD,2);log(t,h,id,'produce',row.id,BREAD);}
    }
    if(kind==='craft'&&h%2===0){
     const name=row.name??'',recipe=/textile|weav|loom|silk|tailor|rope/i.test(name)?[FIBER,THREAD,2,2]:/paper mill|printing/i.test(name)?[FIBER,PAPER,3,2]:/foundry|metalwork|scrapwork|refinery/i.test(name)?['MX-I071',IRON,2,1]:null;
     if(recipe){const [input,output,amount,yieldN]=recipe;
      if((S[input]??0)<amount){const supplier=nearby(sites,row,q=>q.id!==row.id&&(t.sites[q.id]?.stock[input]??0)>=3)[0];if(supplier)transfer(t.sites[supplier.id],stock,input,3,2);}
      if((S[output]??0)<=128-yieldN&&take(S,input,amount)){add(S,output,yieldN);log(t,h,id,'produce',row.id,output);}if(output===THREAD&&(S[CLOTH]??0)<=126&&take(S,THREAD,4)){add(S,CLOTH,2);log(t,h,id,'produce',row.id,CLOTH);}
     }
    }
    if(kind==='worship'&&h%3===0){if(take(S,'MX-I269',1))log(t,h,id,'service',row.id,'Lit a consecrated candle');else log(t,h,id,'shortage',row.id,'Need holy candles');}
    if(/Legion|Provincial Council/.test(p.faction??'')&&h%4===0){const crime=t.events.filter(e=>e.kind==='theft'||e.kind==='caught').at(-1);if(crime&&crime.h>=h-12&&!t.events.some(e=>e.kind==='investigation'&&e.detail===crime.id+' at '+crime.target))log(t,h,id,'investigation',row.id,crime.id+' at '+crime.target);}
    if(/Academy|Apothecaries/.test(p.faction??'')&&h%3===0){
     const ingredients=['MX-I030','MX-I063','MX-I042'];if((S['MX-P02']??0)<12&&ingredients.every(k=>(S[k]??0)>0)){ingredients.forEach(k=>take(S,k,1));add(S,'MX-P02',1);log(t,h,id,'brew',row.id,'Healing potion');}
     else log(t,h,id,'research',row.id,'Reagent catalogue and laboratory work');
    }
    if(/Post|Courier/.test(p.faction??'')&&h%4===0)log(t,h,id,'dispatch',row.id,'Dispatches recorded');
    if(/Delvers|Antiquarian/.test(p.faction??'')&&h%4===0)log(t,h,id,'survey',row.id,'Expedition accounts');
    if(p.loProfile&&p.faction!=='Unaffiliated'&&h%24===12&&a.guildRank<9&&a.mood>70&&hash(id+h)%5===0){a.guildRank++;log(t,h,id,'promotion',row.id,'Rank '+a.guildRank);}
    if(stock.gold>0){const wage=Math.min(2,stock.gold);stock.gold-=wage;a.gold+=wage;}
   }
   if(a.hunger>92){a.health=clamp(a.health-1);if(a.health===0){a.dead=true;log(t,h,id,'death',a.lastSite,'Starvation');}}
  }
  for(const [loc,group] of groupsAt)if(group.length>1){for(let i=0;i<group.length;i++){if(++budget%32===0)yield h;
    const id=group[i],o=group[(i+1)%group.length],a=t.actors[id];if(id===o||!['social','visit','worship','festival'].includes(a.activity))continue;
    if(Object.keys(a.relationships).length<12||Object.hasOwn(a.relationships,o)){a.relationships[o]=clamp((a.relationships[o]??50)+(hash(id+o+h)%7===0?-3:2));a.mood=clamp(a.mood+2);}
    if(h%4===0&&i===0)log(t,h,id,'conversation',loc,o);if(i===0&&byId.get(loc)?.faith&&a.faiths&&a.faiths.length<5&&!a.faiths.includes(byId.get(loc).faith)&&hash(id+h)%23===0&&a.relationships[o]>65){a.faiths.push(byId.get(loc).faith);log(t,h,id,'conversion',loc,byId.get(loc).faith);}
    if(i===0&&a.relationships[o]<32&&hash(id+o+h)%5===0){const b=t.actors[o];a.health=clamp(a.health-8);b.health=clamp(b.health-6);a.mood=clamp(a.mood-12);log(t,h,id,'argument',loc,o);}
    const venue=byId.get(loc);if(i===0&&/gaming|card room|tavern|clubhouse/i.test(venue?.name??'')&&hash(id+o+h)%3===0&&a.gold>=3&&t.actors[o].gold>=3){const win=hash(id+h)%2===0?a:t.actors[o],lose=win===a?t.actors[o]:a;lose.gold-=3;win.gold+=3;log(t,h,id,'game',loc,'Three gold changed hands');}
  }}
  // Permanent vacancies are filled by existing residents, not respawned NPCs.
  if(h%24===7){let filled=0;for(const id of keys){const p=people[id],a=t.actors[id],role=a.job?.role??p.role,target=a.job?.site??p.work;
   if(!a.dead||role==='Resident'||filled>=4||keys.some(k=>!t.actors[k]?.dead&&(t.actors[k]?.job?.site===target||people[k].work===target)))continue;
   const successor=keys.find(k=>people[k].role==='Resident'&&!t.actors[k].dead&&!t.actors[k].job&&traits(k).ambition>55);if(successor){t.actors[successor].job={site:target,role};log(t,h,successor,'new occupation',target,role);filled++;}
  }}
  t.hour=h;yield h;
 }
 return t;
}
export function advance(t,people,sites,until,options){const task=advanceSteps(t,people,sites,until,options);while(!task.next().done){}return t;}
export function validate(v){if(v===undefined)return true;const obj=x=>x&&typeof x==='object'&&!Array.isArray(x),num=x=>Number.isSafeInteger(x)&&x>=0;
 if(!obj(v)||v.version!==1||!obj(v.towns)||Object.keys(v.towns).length>1024||v.convoys!==undefined&&(!Array.isArray(v.convoys)||v.convoys.length>128||v.convoys.some(r=>!obj(r)||![r.from,r.to,r.source,r.destination,r.item].every(x=>typeof x==='string')||!num(r.qty)||r.qty<1||r.qty>24||!num(r.due)))||v.salvage!==undefined&&(!obj(v.salvage)||Object.keys(v.salvage).length>10000||Object.values(v.salvage).some(r=>!obj(r)||typeof r.item!=='string'||r.qty!==1||typeof r.by!=='string'||typeof r.site!=='string')))throw Error('Invalid living towns');
 for(const t of Object.values(v.towns)){
  if(!obj(t)||!num(t.hour)||!num(t.serial)||!obj(t.actors)||!obj(t.sites)||!Array.isArray(t.events)||t.events.length>120||Object.keys(t.actors).length>15000||Object.keys(t.sites).length>6000)throw Error('Invalid town ledger');
  for(const e of t.events)if(!obj(e)||!num(e.h)||typeof e.id!=='string'||typeof e.kind!=='string'||typeof e.target!=='string'||typeof e.detail!=='string')throw Error('Invalid civic event');
  for(const a of Object.values(t.actors))if(!obj(a)||![a.gold,a.hunger,a.energy,a.mood,a.health,a.crime,a.food].every(num)||[a.hunger,a.energy,a.mood,a.health].some(x=>x>100)||typeof a.dead!=='boolean'||!obj(a.relationships)||Object.keys(a.relationships).length>12||!Object.values(a.relationships).every(x=>num(x)&&x<=100)||typeof a.activity!=='string'||typeof a.target!=='string'||typeof a.lastSite!=='string'||a.faiths!==undefined&&(!Array.isArray(a.faiths)||a.faiths.length>8||a.faiths.some(f=>!LO.BY_ID[f])||new Set(a.faiths).size!==a.faiths.length)||a.emperor!==undefined&&(!num(a.emperor)||a.emperor<1||a.emperor>19)||a.devotion!==undefined&&(!num(a.devotion)||a.devotion>100)||a.guildRank!==undefined&&(!num(a.guildRank)||a.guildRank>9)||a.loWorshipDay!==undefined&&!num(a.loWorshipDay)||a.fearUntil!==undefined&&!num(a.fearUntil)||a.deathPos!==undefined&&(!Array.isArray(a.deathPos)||a.deathPos.length!==3||!a.deathPos.every(Number.isFinite))||a.corpseLoot!==undefined&&(!obj(a.corpseLoot)||!Object.values(a.corpseLoot).every(n=>num(n)&&n>0))||a.job!==undefined&&(!obj(a.job)||typeof a.job.site!=='string'||typeof a.job.role!=='string')||a.bag!==undefined&&(!obj(a.bag)||Object.keys(a.bag).length>128||!Object.values(a.bag).every(n=>num(n)&&n>0))||a.expedition!==undefined&&(!obj(a.expedition)||typeof a.expedition.site!=='string'||typeof a.expedition.cache!=='string'||!num(a.expedition.due)))throw Error('Invalid resident ledger');
  for(const q of Object.values(t.sites))if(!obj(q)||!num(q.gold)||typeof q.activity!=='string'||typeof q.materialized!=='boolean'||!obj(q.stock)||Object.keys(q.stock).length>512||!Object.values(q.stock).every(n=>num(n)&&n>0&&n<=512))throw Error('Invalid civic inventory');
 }
 return true;
}
