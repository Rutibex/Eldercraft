// UT07C1. All ordinary farm operations target actual native terrain cells.
// This adapter owns no item copies: seeds/compost are consumed from the real
// pack, and mature plants issue the same alchemical ingredient IDs as foraging.
const AG=(()=>{
 const F=MaxxiaAgriculture,origin=Object.freeze([1736,10,1568]),orchardOrigin=Object.freeze([1736,10,1600]),botanicalOrigin=Object.freeze([1736,10,1632]),aquaOrigin=Object.freeze([1736,10,1664]),exoticOrigin=Object.freeze([1736,10,1736]),automationOrigin=Object.freeze([1736,10,1768]),climates=new Map();
 let plots=new F.FarmPlots(),writing=false,pending=new Map(),elapsed=0,cursor=0,active=new Set(),tip=null,tipAt=-Infinity,nearCache=null,stats={examined:0,samples:0,moistureWrites:0};
 const read=p=>MaxxiaEngine.mxRead(p),now=()=>MaxxiaSolarClock.time(s),feet=()=>MaxxiaEngine.position().feet;
 const ready=()=>s&&s.loc==='island'&&MaxxiaEngine.isVeyr()&&page==='play'&&!grip&&!MaxxiaEngine.structureBusy();
 const reach=p=>Math.hypot(...p.map((v,i)=>v+(i===1?1:.5)-feet()[i]))<=5.2;
 function reset(){climates.clear();plots=new F.FarmPlots();pending.clear();elapsed=cursor=0;active.clear();nearCache=null;stats={examined:0,samples:0,moistureWrites:0};if(tip)tip.hidden=true;tipAt=-Infinity}
 function restore(p){reset();if(p)plots=p}
 function write(rows){if(!rows.length)return true;try{writing=true;return MX.write(rows)!==false}catch(e){note(e.message);return false}finally{writing=false}}
 function flush(){if(!pending.size)return true;const writes=[];for(const [k,id] of pending){const p=k.split(',').map(Number);if(read(p)===id)writes.push([...p,0])}if(!write(writes))return false;pending.clear();return true}
 function resetCrop(r){r.crop=null;r.progress=0;r.established=false;r.last=null;r.good=false;r.blocked=false}
 function discard(r,soilGone=false){
  for(const row of F.cropRows(r))if(read(row.slice(0,3))===row[3])pending.set(F.key(row.slice(0,3)),row[3]);
  if(soilGone||r.substrate!=='soil')plots.delete(r.p);else resetCrop(r)
 }
 function edited(rows){
  if(writing)return;
  for(const [x,y,z,id] of rows){
   const p=[x,y,z],r=plots.get(p);
   if(r){if(r.substrate==='soil'?!F.SOIL_IDS.has(id):id!==F.soilId(r))discard(r,true);
    else if(r.substrate==='soil'){r.moisture=id===F.WET?Math.max(.35,r.moisture):Math.min(.349,r.moisture);r.last=null;r.good=false}}
   else if(F.SOIL_IDS.has(id))pending.set(F.key(p),id);
   const parent=F.plantAt(plots,p);
   if(parent){const expected=F.cropRows(parent).find(row=>F.key(row.slice(0,3))===F.key(p))?.[3];if(id!==expected)discard(parent)}
   if(F.PLANT_IDS.has(id)&&!F.plantAt(plots,p))pending.set(F.key(p),id);
  }
 }
 function aim(){
  if(!ready())return null;const h=MaxxiaEngine.aimSurface('selectable',4.6);if(h?.kind!=='voxel')return null;
  let r=F.PLANT_IDS.has(h.id)?F.plantAt(plots,h.cell):plots.get(h.cell);
  // A submerged crop owns its substrate, not the water voxel. Keep the
  // existing fluid simulation intact; select it through the water column.
  if(!r&&F.waterId(h.id))for(let d=1;d<=4;d++){const q=[h.cell[0],h.cell[1]-d,h.cell[2]],row=plots.get(q);if(row?.substrate==='aquatic'){r=row;break}if(!F.waterId(read(q)))break}
  return {h,p:r?.p??h.cell,r}
 }
 function botanicalEnv(r,profile,get,revision){
  if(!profile?.botanical)return {};
  const p=r.p,c=[Math.floor(p[0]/16),Math.floor(p[2]/16)].join(',');
  let base=climates.get(c);if(!base){const v=MaxxiaEngine.imperialInfo(p[0],p[2]);base={temp:v?.temperature??.57,magic:v?.magic??.25};if(climates.size>=512)climates.delete(climates.keys().next().value);climates.set(c,base)}
  if(profile.climate==='temperate')return {...base,submerged:F.waterId(get(F.top(p)))};
  if(r.climateRev!==revision){let cold=false,warm=false,magic=false;
   for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)for(let h=0;h<=1;h++){const id=get([p[0]+x,p[1]+h,p[2]+z]),kind=MaxxiaAetherstone.markerInfo(id)?.kind;if(id===22||kind==='powderSnow')cold=true;if(kind==='magma'||kind==='campfire'&&MaxxiaAetherstone.markerInfo(id)?.active)warm=true;if(kind==='source')magic=true}
   r.climateRev=revision;r.climateConditions={temp:cold&&!warm?.18:warm&&!cold?.80:base.temp,magic:magic?1:base.magic};
  }
  return {...r.climateConditions,submerged:F.waterId(get(F.top(p)))};
 }
 function getItem(k){const uid=k?.startsWith('i:')?k.slice(2):null;return uid&&invIds('bag').includes(uid)?s.inventoryState.instances[uid]:null}
 function stageInventory(cmd){const result=MI.transact(CAT,s.inventoryState,{...cmd,expectedRevision:s.inventoryState.revision});if(!result.ok){note(result.error);return null}return result}
 function publish(result){if(!result)return;MI.consolidateResources(CAT,result.state,['bag'],resourcePinned(s),s.inventoryState);EN.reconcile(s.inventoryState,result.state);s.inventoryState=result.state;FieldBook.items();EN.invalidate()}
 function finish(message){cue('confirm');note(message);updateHUD();checkpoint();return true}
 function till(p){
  if(!ready()||!reach(p))return false;const a=MX.state(),b=MaxxiaEngine.structureRead(p),base=b.baseId??b.id;
  if(plots.get(p)){note('Already tilled · plant seeds or apply compost');return true}
  if(!a.stock.hoe){note('Craft or repair an iron hoe first.');return true}
  // Full or gently shaped soil; tilling a very steep slope fills its volume
  // and could trap the player, so require shallow/full top or level by shovel.
  if(![1,2].includes(base)||b.plant||b.mx||b.road||b.bank||b.corners&&Math.min(...b.corners)<6||read(F.top(p))!==0||MaxxiaEngine.structureBlocked(p,F.DRY)){note('Hoe needs exposed, nearly level grass or dirt.');return true}
  if(plots.rows.size>=100000){note('Farm plot limit reached.');return true}
  const wet=F.irrigated(p,read);
  if(!write([[...p,wet?F.WET:F.DRY]]))return true;
  plots.add(p,{moisture:wet?1:0});a.stock.hoe--;return finish('Tilled soil · '+(wet?'irrigated':'dry')+' · select seeds to plant')
 }
 function plant(r,item,profile,p=r?.p){
  if(!ready()||!p||!reach(p))return false;
  const sub=profile.substrate??(profile.kind==='cactus'?'sand':'soil');
  if(profile.method==='graft'){
   if(!r||r.crop!==F.ROOTSTOCK.key||F.stageOf(r)!==3){note('Apply this scion to a fully grown nursery rootstock.');return true}
   const result=stageInventory({type:'farmConsume',uid:item.uid,template:profile.seed});if(!result)return true;
   r.crop=profile.key;r.progress=0;r.established=false;r.last=null;r.good=false;delete r.climateRev;publish(result);return finish('Grafted '+profile.name+' onto the rootstock');
  }
  if(sub!=='soil'){
   const base=read(p),above=read(F.top(p));
   if(r||!F.substrateAllowed(profile,base)||(sub==='aquatic'?!F.waterId(above):above!==0)){note(profile.kind==='hive'?'Set a stocked hive on exposed timber.':sub==='aquatic'?'Place living stock on a suitable bed under real water.':sub==='timber'?'Inoculate an exposed timber log.':sub==='stone'?'Attach to a flat natural stone or cobblestone block.':'Needs exposed dry sand, not tilled soil.');return true}
  }else if(!r||r.substrate!=='soil'||r.crop||read(F.top(p))!==0){note('Choose an empty tilled plot.');return true}
  if(profile.kind==='vine'&&F.trellisDirection(p,read)<0){note('Build a two-block trellis directly beside this plot.');return true}
  if(profile.kind==='tree'&&plots.near([p[0]+.5,p[1]+1,p[2]+.5],2.6).some(q=>F.PROFILE_BY_KEY[q.crop]?.kind==='tree')){note('Leave at least three blocks between fruit trees.');return true}
  if(profile.kind==='reed'&&!F.adjacentWater(p,read)){note('Sugarcane needs water directly beside the soil.');return true}
  if(sub==='sand'&&F.irrigated(p,read)){note('This cutting needs dry sand away from irrigation.');return true}
  if(profile.fish){
   if(!F.pondReady(p,read)){note('A breeding pair needs a 3×3 pond, two water blocks deep.');return true}
   if(item.quantity<2){note('Select a stack of at least two live fish of the same species.');return true}
   if(plots.near([p[0]+.5,p[1]+1,p[2]+.5],3.0).some(q=>F.PROFILE_BY_KEY[q.crop]?.fish)){note('Give each breeding pair a separate 3×3 pond.');return true}
  }
  if((profile.kind==='hive'||profile.exotic)&&MaxxiaEngine.structureBlocked(F.top(p),profile.exotic?F.EXOTIC:F.HIVE)){note('Keep the apparatus placement clear of people.');return true}
  if(!r&&plots.rows.size>=100000){note('Farm plot limit reached.');return true}
  const result=stageInventory({type:'farmConsume',uid:item.uid,template:profile.seed});if(!result)return true;
  if(sub!=='aquatic'&&!write([[...F.top(p),profile.exotic?F.EXOTIC:profile.kind==='hive'?F.HIVE:F.CROP]]))return true;
  if(!r)r=plots.add(p,{substrate:sub,base:read(p),moisture:sub==='aquatic'?1:0});
  r.crop=profile.key;r.progress=0;r.established=false;r.last=null;r.good=false;delete r.climateRev;publish(result);return finish((profile.exotic?'Established apparatus for ':profile.fish?'Stocked breeding pair of ':profile.kind==='hive'?'Established ':'Planted ')+profile.name)
 }
 function feed(r,item){
  if(!ready()||!reach(r.p))return false;const p=F.PROFILE_BY_KEY[r.crop];
  if(p?.exotic){
   if(item.templateId!==p.medium){note('Requires '+CAT.templates[p.medium].displayName);return true}
   if(r.fertility>=.5){note('Culture already charged.');return true}
   const result=stageInventory({type:'farmConsume',uid:item.uid,template:item.templateId});if(!result)return true;
   r.fertility=1;r.last=null;r.good=false;publish(result);return finish('Charged '+F.APPARATUS[p.apparatus].name+' · '+p.name);
  }
  if(F.EXOTIC_MEDIA.has(item.templateId)){note('Use this charge on its matching exotic culture apparatus.');return true}
  if(p?.aquaculture&&item.templateId!==F.FEED){note('Aquatic colonies and hives do not use soil compost.');return true}
  if(item.templateId===F.FEED&&!p?.fish){note('Fish feed belongs in a stocked breeding pond.');return true}
  if(p?.fish&&!F.pondReady(r.p,read)){note('Refill the pond before feeding.');return true}
  if(r.fertility>=.99){note(p?.fish?'The pair is already fed.':'Soil is already fully fertilized.');return true}
  const result=stageInventory({type:'farmConsume',uid:item.uid,template:item.templateId});if(!result)return true;
  r.fertility=1;r.last=null;r.good=false;publish(result);return finish(p?.fish?'Fed the breeding pair · offspring develop over time':'Compost worked into the soil · faster growth')
 }
 function water(r,i){
  if(F.PROFILE_BY_KEY[r.crop]?.exotic){note('This apparatus uses culture medium, not a water bucket.');return true}if(r.substrate==='sand'){note('Keep this sandy bed dry.');return true}if(r.substrate==='aquatic'){note('Refill the actual water garden instead.');return true}const a=MX.state(),stock=a.stock;if(!stock.water){note('Fill your bucket with water first.');return true}
  if(r.moisture>=.99){note('Soil is already saturated.');return true}
  if(r.substrate==='soil'&&read(r.p)!==F.WET&&!write([[...r.p,F.WET]]))return true;
  r.moisture=1;r.last=null;r.good=false;const uid=EN.changeBucket('water','bucket');stock.water--;stock.bucket=(stock.bucket??0)+1;a.slots[i]='bucket';EN.emit('pour',{uid,material:6800});return finish('Watered soil · bucket emptied')
 }
 function diffCells(before,after){
  const old=new Map(before.map(row=>[F.key(row.slice(0,3)),row[3]])),dest=new Map(after.map(row=>[F.key(row.slice(0,3)),row[3]])),rows=[];
  for(const [k,id] of old)if(!dest.has(k))rows.push([...k.split(',').map(Number),0]);
  for(const row of after)if(old.get(F.key(row.slice(0,3)))!==row[3])rows.push(row);
  return rows;
 }
 function harvest(r){
  if(!r?.crop||!ready()||!reach(r.p)||F.cropRows(r).some(row=>read(row.slice(0,3))!==row[3]))return false;
  const p=F.PROFILE_BY_KEY[r.crop];
  if(p.aquaculture&&p.kind!=='hive'&&(!F.waterId(read(F.top(r.p)))||p.fish&&!F.pondReady(r.p,read))){note('Restore the water habitat before collecting.');return true}
  if(p.kind==='rootstock'){note('Ripe rootstock · apply a graft scion.');return true}if(r.progress<F.duration(r)){note('Not ripe yet · '+Math.floor(r.progress/F.duration(r)*100)+'% grown');return true}
  const result=stageInventory({type:'farmHarvest',crop:p.key});if(!result)return true;
  const before=F.cropRows(r),after=p.renewable?{...r,established:true,progress:0}:{...r,crop:null,progress:0,established:false};
  if(!write(diffCells(before,F.cropRows(after))))return true;
  if(p.renewable){r.established=true;r.progress=0;r.good=false;r.last=null;r.blocked=false;if(p.fish||p.exotic)r.fertility=0}else resetCrop(r);
  publish(result);LV.used('Agriculture',2);if(p.exotic)return finish('Collected '+p.yield+' × '+p.name+' · sample preserved · recharge to grow again');if(p.aquaculture)return finish(p.fish?'Collected '+p.yield+' fish and '+p.seedYield+' live offspring · breeding pair remains':p.kind==='hive'?'Collected honeycomb and a new queen · colony remains':'Collected '+p.name+' and living propagation stock · colony remains');return finish('Harvested '+p.yield+' × '+p.name+' and '+p.seedYield+' planting stock'+(p.renewable?' · regrows':''))
 }
 function catchFish(a,item){
  if(!a||!F.waterId(a.h.id)){note('Aim the net into deep open water.');return true}
  if(a.r||plots.near([a.h.cell[0]+.5,a.h.cell[1],a.h.cell[2]+.5],3).some(r=>F.PROFILE_BY_KEY[r.crop]?.fish)){note('Use E to collect surplus from a stocked breeding pond.');return true}
  const p=a.h.cell,deep=[p[0],p[1]-2,p[2]];
  if(!F.pondReady(deep,read)){note('Cast the net into a broad, two-block-deep body of water.');return true}
  const key=[Math.floor(p[0]/16),Math.floor(p[2]/16)].join(','),time=now(),last=plots.catches.get(key);
  if(last!==undefined&&time-last<3){note('Fish are wary here. Try another waterway, or return in '+Math.ceil(3-(time-last))+' hours.');return true}
  if(plots.catches.size>=100000&&!plots.catches.has(key)){for(const [k,t] of plots.catches)if(time-t>=3)plots.catches.delete(k);if(plots.catches.size>=100000){note('Let local fishing stocks recover.');return true}}
  const region=MaxxiaEngine.imperialInfo(p[0],p[2]),salt=region?.name==='Thousand Isles',n=Math.abs(Math.floor(p[0]/16)*37+Math.floor(p[2]/16)*91)%3,q=F.FISH_PROFILES[salt?3:n];
  const result=stageInventory({type:'farmCatch',uid:item.uid,template:q.seed});if(!result)return true;
  plots.catches.set(key,time);publish(result);return finish('Netted one live '+q.name+' · keep it for a breeding pair')
 }
 function tool(k,i){
  if(!ready())return false;
  const item=getItem(k),profile=F.PROFILE_BY_SEED[item?.templateId];
  if(k!=='hoe'&&k!=='water'&&!profile&&item?.templateId!==F.COMPOST&&item?.templateId!==F.FEED&&item?.templateId!==F.NET&&!F.EXOTIC_MEDIA.has(item?.templateId))return false;
  const a=aim();
  if(item?.templateId===F.NET)return catchFish(a,item);
  if(k==='hoe'){if(!a){note('Aim at exposed grass or dirt.');return true}return till(a.p)}
  if(k==='water')return a?.r?water(a.r,i):false;
  if(profile&&a){if(profile.substrate==='aquatic'&&!a.r&&F.waterId(a.h.id)){const floor=MaxxiaEngine.aimSurface('solid',4.6);if(floor?.kind==='voxel')return plant(null,item,profile,floor.cell)}return plant(a.r,item,profile,a.p)}
  if(!a?.r){note(profile?'Aim at a suitable planting surface.':item?.templateId===F.FEED?'Aim at a stocked breeding pond.':F.EXOTIC_MEDIA.has(item?.templateId)?'Aim at the matching exotic apparatus.':'Apply compost to tilled soil.');return true}
  return feed(a.r,item)
 }
 function interact(){
  const a=aim(),b=MX.state(),k=b.slots[b.index],item=getItem(k),profile=F.PROFILE_BY_SEED[item?.templateId];
  if(item?.templateId===F.NET&&a&&F.waterId(a.h.id)&&!a.r)return catchFish(a,item);
  if(!a?.r){if(a&&F.TRELLIS_IDS.has(a.h.id)){note('Wooden trellis · stack two beside a vine · axe recover');return true}if(a&&profile&&(profile.substrate==='aquatic'&&F.waterId(a.h.id)||F.baseAllowed(profile.substrate??(profile.kind==='cactus'?'sand':'soil'),a.h.id)))return tool(k,b.index);return false}
  const r=a.r;
  if(r.crop===F.ROOTSTOCK.key&&profile?.method==='graft')return tool(k,b.index);
  if(r.crop&&F.stageOf(r)===3)return harvest(r);
  if(!r.crop&&profile||item?.templateId===F.COMPOST||item?.templateId===F.FEED||F.EXOTIC_MEDIA.has(item?.templateId)||k==='water')return tool(k,b.index);
  note(info(r));return true;
 }
 function mine(k){
  const a=aim();if(!a)return false;
  if(F.TRELLIS_IDS.has(a.h.id)){if(k!=='axe'&&k!=='pickaxe'){note('Use an axe or pickaxe to recover this trellis.');return true}if(!MX.state().stock[k])return note('Tool worn out.'),true;
   if(write([[...a.h.cell,0]])){MX.state().stock[k]--;MX.state().stock[F.TRELLIS]=(MX.state().stock[F.TRELLIS]??0)+1;finish('Recovered wooden trellis')}return true;
  }
  if(!a.r)return false;const r=a.r,p=F.PROFILE_BY_KEY[r.crop];
  if(F.PLANT_IDS.has(a.h.id)||r.substrate==='aquatic'&&F.waterId(a.h.id)){
   const woody=p&&['tree','graft','vine','cane','reed','hive'].includes(p.kind),clear=p.exotic?k==='pickaxe':k==='shovel'||woody&&k==='axe';
   if(F.stageOf(r)===3&&(!clear||p.kind==='annual'))return harvest(r);
   if(!clear){note('E harvest when ripe · '+(p.exotic?'pickaxe recover':woody?'axe or shovel':'shovel')+' to uproot');return true}
   if(!MX.state().stock[k])return note('Tool worn out.'),true;
   const recovery=p.aquaculture||p.exotic?stageInventory({type:'farmRecover',crop:p.key}):null;if((p.aquaculture||p.exotic)&&!recovery)return true;
   if(!write(F.cropRows(r).map(row=>[...row.slice(0,3),0])))return true;
   if(woody&&p.kind==='tree'&&F.cropHeight(r)>=3&&k==='axe')MX.state().stock[13]=(MX.state().stock[13]??0)+1;
   if(r.substrate!=='soil')plots.delete(r.p);else resetCrop(r);
   MX.state().stock[k]--;if(recovery)publish(recovery);return finish((p.exotic?'Recovered culture apparatus: ':p.aquaculture?'Recovered living stock: ':'Uprooted ')+p.name)
  }
  const required=r.substrate==='timber'?'axe':r.substrate==='stone'?'pickaxe':'shovel';
  if(k!==required){note('Use '+required+' to remove this substrate.');return true}
  if(!MX.state().stock[required]){note('Shovel worn out.');return true}
  if(!write([[...r.p,0],...F.cropRows(r).map(row=>[...row.slice(0,3),0])]))return true;
  const id=r.substrate==='soil'?2:F.soilId(r);plots.delete(r.p);MX.state().stock[required]--;MX.state().stock[id]=(MX.state().stock[id]??0)+1;return finish('Recovered '+MX.title(id))
 }
 function nearby(radius=32){
  const p=feet(),k=p.map(v=>Math.floor(v/4)).join(',');
  if(!nearCache||nearCache.rev!==plots.revision||nearCache.k!==k){const anchor=p.map(v=>Math.floor(v/4)*4+2),cellScore=r=>r.p.reduce((n,v,i)=>n+(Math.floor(v/8)*8+4-anchor[i])**2,0);nearCache={rev:plots.revision,k,rows:plots.near(p,44).sort((a,b)=>cellScore(a)-cellScore(b)||a.p[0]-b.p[0]||a.p[2]-b.p[2]||a.p[1]-b.p[1])}};
  return nearCache.rows.filter(r=>Math.hypot(r.p[0]+.5-p[0],r.p[1]+1-p[1],r.p[2]+.5-p[2])<=radius);
 }
 function tick(dt,force=false){
  if(!ready()||!flush()||!plots.rows.size)return;
  elapsed+=dt;if(!force&&elapsed<.25)return;elapsed=0;
  const list=nearby(),seen=new Set(list.map(r=>F.key(r.p)));
  for(const k of active)if(!seen.has(k)){const r=plots.get(k);if(r){r.last=null;r.good=false}}active=seen;
  if(!list.length){cursor=0;return}
  const changes=[],time=now(),revision=MaxxiaEngine.terrainRevision(),cache=new Map(),get=p=>{const k=F.key(p);if(!cache.has(k))cache.set(k,read(p));return cache.get(k)};
  const start=cursor%list.length,n=Math.min(list.length,128);cursor=(start+n)%list.length;stats.examined+=n;
  for(let i=0;i<n;i++){
   const r=list[(start+i)%list.length],p=r.p,profile=F.PROFILE_BY_KEY[r.crop],before=F.cropRows(r),pre={progress:r.progress,moisture:r.moisture,fertility:r.fertility,established:r.established};
   if(r.substrate==='soil'?!F.SOIL_IDS.has(get(p)):get(p)!==F.soilId(r)){discard(r,true);continue}
   if(before.some(row=>get(row.slice(0,3))!==row[3])){discard(r);continue}
   const wet=profile?.exotic&&profile.apparatus!=='precipitate'?false:r.substrate==='aquatic'?F.waterId(get(F.top(p))):profile?.kind==='hive'?false:r.waterRevision===revision?r.cachedWet:(r.waterRevision=revision,r.cachedWet=F.irrigated(p,get)),
    shore=profile?.kind==='reed'?F.adjacentWater(p,get):wet,dir=profile?.kind==='vine'?F.trellisDirection(p,get):-1,support=profile?.kind==='vine'?dir>=0:true,
    value=MaxxiaEngine.lightForGrowth(p[0]+.5,p[1]+Math.max(1.45,F.cropHeight(r)+.15),p[2]+.5),
    covered=!r.crop&&get(F.top(p))!==0;
   r.support=support;r.shore=shore;if(profile?.kind==='vine')r.trellisDir=dir;const climate=botanicalEnv(r,profile,get,revision);r.temp=climate.temp;r.magic=climate.magic;r.submerged=climate.submerged;
   if(profile?.kind==='hive'){r.sun=value?.sun;r.flowers=plots.near([p[0]+.5,p[1]+1,p[2]+.5],8).filter(q=>q.crop&&F.stageOf(q)>=2&&F.isFlower(F.PROFILE_BY_KEY[q.crop]?.visual??F.PROFILE_BY_KEY[q.crop]?.produce)).length}
   if(profile?.exotic&&(profile.apparatus==='condenser'||profile.apparatus==='reliquary')&&r.exoticRevision!==revision){
    r.exoticPower=false;for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++)for(let h=0;h<=2;h++)if(MaxxiaAetherstone.markerInfo(get([p[0]+x,p[1]+h,p[2]+z]))?.kind==='source')r.exoticPower=true;
    r.exoticRevision=revision;
   }
   F.sample(r,time,{exoticPower:r.exoticPower,wet:r.substrate==='aquatic'?!!climate.submerged:wet,light:value?.level,covered,support,shore,...climate,...(profile?.aquaculture?{sun:value?.sun,pond:profile.fish?(r.pondRevision===revision?r.cachedPond:(r.pondRevision=revision,r.cachedPond=F.pondReady(p,get))):false,flowers:r.flowers??0}: {})});stats.samples++;
   if(profile?.fish)r.pond=r.cachedPond;
   let updates=diffCells(before,F.cropRows(r));
   const expect=new Map(before.map(row=>[F.key(row.slice(0,3)),row[3]]));
   // Require physical headroom and avoid introducing a solid trunk through an actor.
   const blocked=updates.some(row=>{const q=row.slice(0,3),old=get(q);return row[3]&&(!MaxxiaEngine.utContains(q)||old&&old!==expect.get(F.key(q))||[F.TRUNK,F.CACTUS,F.HIVE,F.EXOTIC].includes(row[3])&&MaxxiaEngine.structureBlocked(q,row[3]))});
   if(blocked){r.progress=pre.progress;r.fertility=pre.fertility;r.good=false;r.last=null;updates=[];r.blocked=true}else if(updates.length)r.blocked=false;
   const marker=F.soilId(r);if(get(p)!==marker)updates.push([...p,marker]);
   if(updates.length)changes.push({r,pre,rows:updates});
  }
  if(changes.length){if(write(changes.flatMap(c=>c.rows)))stats.moistureWrites+=changes.reduce((n,c)=>n+c.rows.length,0);else for(const {r,pre} of changes){Object.assign(r,pre);r.last=null;r.good=false}}
 }
 function info(r){
  const p=F.PROFILE_BY_KEY[r.crop],moist=Math.round(r.moisture*100),fert=Math.round(r.fertility*100),stage=F.stageOf(r);
  if(p?.exotic)return F.APPARATUS[p.apparatus].name+' · '+p.name+'\n'+(stage===3?'READY':r.good?'Growing':'Paused')+' ('+Math.floor(r.progress/F.duration(r)*100)+'%) · '+F.exoticHabitat(p)+'\n'+(r.fertility>=.5?'Charged':'Needs '+CAT.templates[p.medium].displayName)+(p.apparatus==='crystal'?' · Light '+(r.light??'?')+'/15':p.apparatus==='precipitate'?' · Water '+(r.wet?'available':'needed'):p.apparatus==='condenser'||p.apparatus==='reliquary'?' · Aetherstone '+(r.exoticPower?'nearby':'needed'):'')+'\n'+(stage===3?'E collect · ':'Select medium · use to charge · ')+'Pickaxe recover';
  if(p?.aquaculture)return p.name+' · '+(stage===3?'READY':p.fish?'Brood developing':p.kind==='hive'?'Comb filling':'Colony developing')+' ('+Math.floor(r.progress/F.duration(r)*100)+'%)\n'+F.aquaHabitat(p)+'\n'+(p.fish?'Breeding adults: 2 · '+(stage===3?'4 offspring ready':'Brood growing')+' · Feed '+Math.round(r.fertility*100)+'% · '+(r.pond?'Pond full':'Needs more water'):p.kind==='hive'?'Blooming flowers '+(r.flowers??'…')+' · Sun '+(r.sun??'?')+'/15':'Submerged: '+(r.submerged?'yes':'no'))+'\n'+(stage===3?'E harvest surplus':r.good?'Growing':'Paused: check habitat')+(p.fish?' · select feed and use':p.kind==='hive'?' · axe recover stocked hive':' · shovel recover living stock');
  if(p?.botanical)return p.name+' · '+(p.kind==='rootstock'&&stage===3?'READY FOR GRAFT':r.established&&stage<3?'Regrowing':['Seedling','Young','Nearly ripe','RIPE'][stage])+' ('+Math.floor(r.progress/F.duration(r)*100)+'%)\n'+F.habitatText(p)+'\nMoisture '+moist+'% · Fertility '+fert+'% · Light '+(r.light??'?')+'/15'+(r.temp!==undefined?' · Climate '+Math.round(r.temp*100)+'%':'')+'\n'+(p.kind==='rootstock'&&stage===3?'Select scion · E graft':stage===3?'E harvest':r.blocked?'Needs clear headroom':r.good?'Growing':'Growth paused: check habitat')+(p.renewable?' · root remains':'');
  const habitat=p?.kind==='reed'&&!r.shore?' · Needs adjoining water':p?.kind==='vine'&&!r.support?' · Needs two-block trellis':p?.kind==='cactus'&&r.wet?' · Too wet for cactus':'';
  return (p?p.name+' · '+(r.established&&stage<3?'Regrowing':['Seedling','Young','Nearly ripe','RIPE'][stage])+' ('+Math.floor(r.progress/F.duration(r)*100)+'%)':'Tilled soil · empty')+'\nMoisture '+moist+'%'+(r.wet?' · irrigated':'')+' · Fertility '+fert+'%'+(p?'\nLight '+(r.light??'?')+'/15 · needs '+p.min+'+ · '+(stage===3?'E harvest':r.blocked?'Needs clear headroom':!r.good?'Growth paused':'Growing')+habitat+(p.renewable?'\nPerennial · harvest again after regrowth':''):'\nSelect seeds · LMB plant')+'\n'+(r.substrate==='sand'?'Keep dry · shovel to uproot':'Water bucket · compost · shovel');
 }
 function hover(time){
  if(!ready()||!plots.rows.size||!nearby(6).length||!$('vxDev').hidden||$('workDialog').open){if(tip)tip.hidden=true;tipAt=-Infinity;return}
  if(time-tipAt<100)return;tipAt=time;
  const a=aim();if(!a?.r){if(tip)tip.hidden=true;return}
  if(!tip){tip=document.createElement('div');tip.id='farmTip';tip.className='farmWorldTip';tip.setAttribute('role','tooltip');document.body.append(tip)}
  tip.textContent=info(a.r);tip.hidden=false;
 }
 function render(){if(!s||s.loc!=='island'||!plots.rows.size)return;const E=globalThis.MaxxiaEquipment;if(!E)return;let creatureBudget=32;const time=performance.now()*.001,eye=feet();for(const r of nearby(36)){if(!r.crop)continue;const p=F.PROFILE_BY_KEY[r.crop],stage=F.stageOf(r),size=[.25,.43,.67,.93][stage],pos=[r.p[0]+.5,r.p[1]+1,r.p[2]+.5],id='farm:'+F.key(r.p),yaw=((r.p[0]*91+r.p[2]*37)%13)*.34;
 if(p.aquaculture&&p.kind!=='hive'&&!F.waterId(read(F.top(r.p))))continue;
 if(p.fish){
   if(r.cachedPond===false)continue;
   const count=stage===3?6:stage>=1?4:2,dist=Math.hypot(pos[0]-eye[0],pos[2]-eye[2]);
   if(dist<28)for(let j=0;j<count&&creatureBudget>0;j++,creatureBudget--){const far=dist>14,angle=(far?Math.floor(time*2)*.5:time)*(.65+j*.09)+yaw+j*2.4,rad=.62+j*.115,phase=Math.floor(time*9+j)%8;E.offerFarmCreature('fish',p.color,far?0:phase,j<2?.72:[.32,.48,.65, .68][stage],[pos[0]+Math.cos(angle)*rad,pos[1]+.88+.23*Math.sin(angle*2+j),pos[2]+Math.sin(angle)*rad],angle,id+':fish:'+j)}
 }else if(p.kind==='hive'){
   E.offerFarm(p.key,stage,r.established,pos,0,id);
   if(r.good&&Math.hypot(pos[0]-eye[0],pos[2]-eye[2])<14)for(let j=0;j<4&&creatureBudget>0;j++,creatureBudget--){const a=time*(2.5+j*.12)+j*1.57+yaw;E.offerFarmCreature('bee',p.color,Math.floor(time*18+j)%8,1,[pos[0]+Math.cos(a)*(.48+j*.04),pos[1]+.43+.13*Math.sin(a*2),pos[2]+Math.sin(a)*(.48+j*.04)],-a,id+':bee:'+j)}
 }else if(p.model==='botanical'){const phase=stage===3?0:r.established&&stage===0?3:2,wide=p.kind==='graft'?(r.established||stage>=2?1.35:[.45,.80][stage]):p.kind==='rootstock'?.65:r.established?.8:[.40,.60,.78,.85][stage],height=p.kind==='graft'?(r.established||stage>=2?2.15:[.55,1.10][stage]):wide;E.offerFarmLegacy(p.visual,phase,pos,wide,height,yaw,id,0)}
 else if(p.model==='legacy')E.offerFarmLegacy(p.produce,stage===3?0:2,pos,size,size,yaw,id,0);
 else {const dir=p.kind==='vine'?(r.trellisDir??(r.trellisDir=F.trellisDirection(r.p,read))):-1,axis=F.around[dir];E.offerFarm(p.key,stage,r.established,pos,axis?-Math.atan2(axis[0],axis[1]):yaw,id)}
 }}
 function install(){
  if(plots.lab)return true;if(MaxxiaEngine.worldMode()!=='demo'||!UT.installDynamicLab())return false;
  const [X,Y,Z]=origin,writes=new Map(),records=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(F.key(p),[...p,id])};
  for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)block(x,-2,z,11);
  for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++)block(x,-1,z,x%4===0||z%4===0?11:15);
  for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
  // A real irrigation ditch, retained by dirt and a masonry floor.
  for(let x=2;x<=22;x++)for(let z=4;z<=14;z++)block(x,-1,z,2);
  for(let x=3;x<=21;x++)block(x,-1,9,6800);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let col=-1;col<=1;col++){
   const x=4+j*5+col,z=5+i+(i>=2?4:0),p=[X+x,Y-1,Z+z],profile=F.PROFILES[j];
   block(x,-1,z,F.WET);block(x,0,z,F.CROP);records.push({p,moisture:1,fertility:i===2?.8:0,crop:profile.key,progress:[0,.4,.76,1][i]*profile.hours});
  }
  for(let x=27;x<=35;x++)for(let z=4;z<=12;z++)block(x,-1,z,2);
  for(let x=29;x<=33;x++){block(x,-1,6,F.DRY);records.push({p:[X+x,Y-1,Z+6],moisture:0})}
  block(29,-1,8,F.DRY);block(29,0,8,F.CROP);records.push({p:[X+29,Y-1,Z+8],moisture:0,crop:'wheat',progress:0});
  const A=MaxxiaAetherstone,net=UT.network(),staged=new A.Network(net.save()),signs=[];
  for(const [x,z,text] of [[4,3,'CROWN WHEAT'],[9,3,'LOCKKEEPER CRESS'],[14,3,'CIDER BUCKLEROOT'],[19,3,'CIDER NEEDLEGRASS'],[1,12,'IRRIGATION\nWATER WITHIN 4M'],[26,3,'DRY TEST FIELD\nHOE · SEED · WATER'],[35,13,'COMPOST\nE HARVEST WHEN RIPE']]){
   const p=[X+x,Y,Z+z],cfg={dir:3,mount:5,text};staged.place(p,'sign',cfg,read);signs.push({p,cfg});block(x,0,z,A.markerId('sign'));
  }
  for(const row of writes.values())if(read(row.slice(0,3))!==0){note('Farm court occupied; existing edits preserved.');return false}
  if(!write([...writes.values()]))return false;
  for(const {p,cfg} of signs)net.place(p,'sign',cfg,read);for(const r of records)plots.add(r.p,r);plots.lab=true;checkpoint();return true;
 }
 function visit(){
  if(!install())return false;
  if(grip||mi20ActiveKind()){note('Put down held object or dismount first.');return false}
  if(!plots.kit){const result=stageInventory({type:'farmDemoKit'});if(result){publish(result);const a=MX.state();a.stock.hoe=Math.max(a.stock.hoe??0,180);plots.kit=true}}
  const [x,y,z]=origin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+5.5,y,z+2.5],Math.PI/2,-.22);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
  chapter('Farming demonstration','Hoe grass/dirt · seed packs · irrigated and dry plots · E harvest');return true;
 }
 function installOrchard(){
  if(plots.orchard)return true;if(!install())return false;
  const [X,Y,Z]=orchardOrigin,writes=new Map(),records=[],A=MaxxiaAetherstone,net=UT.network(),staged=new A.Network(net.save()),signs=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(F.key(p),[...p,id])};
  for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++){block(x,-2,z,11);block(x,-1,z,x%4===0||z%4===0?11:15)}
  for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
  const field=(x,z,w,d)=>{for(let a=x;a<x+w;a++)for(let b=z;b<z+d;b++)block(a,-1,b,2)};
  field(1,4,23,9);field(1,15,22,10);field(25,4,11,10);field(25,16,10,8);
  for(let x=2;x<=22;x++)for(let z of [7,18,22])block(x,-1,z,6800);
  for(let x=25;x<=35;x++)for(let z of [6,11])block(x,-1,z,6800);
  const crop=(key,x,z,ratio=1,established=false)=>{const q=F.PROFILE_BY_KEY[key],r={p:[X+x,Y-1,Z+z],substrate:q.kind==='cactus'?'sand':'soil',moisture:q.kind==='cactus'?0:1,fertility:0,crop:key,progress:ratio*(established?q.cycle:q.hours),established};
   block(x,-1,z,F.soilId(r));for(const row of F.cropRows(r))block(row[0]-X,row[1]-Y,row[2]-Z,row[3]);records.push(r)
  };
  const annual=F.NEW_PROFILES.filter(p=>p.kind==='annual');
  for(let j=0;j<annual.length;j++)for(let i=0;i<4;i++){const x=3+2*j,z=[5,6,9,10][i];crop(annual[j].key,x,z,[0,.4,.76,1][i]);crop(annual[j].key,x+1,z,[0,.4,.76,1][i])}
  for(const [i,k] of ['apple','pear','plum'].entries()){const x=4+i*6;crop(k,x,16,.34);crop(k,x,20,1);crop(k,x,23,.35,true)}
  for(const [i,k] of ['grape','hops'].entries()){const x=27+i*5;for(const [j,z] of [5,9,13].entries()){block(x+1,0,z,F.TRELLIS_Z);block(x+1,1,z,F.TRELLIS_Z);crop(k,x,z,[.35,1,.2][j],j===2)}}
  for(const z of [17,21]){crop('bamboo',26,z,z===17?.35:1);block(31,-1,z,6800);crop('sugarcane',30,z,z===17?.35:1);for(let x=37;x<=39;x++)block(x,-1,z,3);crop('cactus',38,z,z===17?.3:1)}
  for(const [x,z,text] of [[3,3,'GRAIN & MAIZE'],[11,3,'VEGETABLES'],[19,3,'ROOTS & PUMPKIN'],[4,14,'FRUIT ORCHARD\nE PICK · TREE REGROWS'],[26,3,'GRAPES & HOPS\nDOUBLE TRELLIS'],[25,15,'BAMBOO\nCUT AND REGROW'],[30,15,'SUGARCANE\nNEEDS ADJACENT WATER'],[37,15,'CACTUS\nPLANT ON DRY SAND']]){
   const p=[X+x,Y,Z+z],cfg={dir:3,mount:5,text};staged.place(p,'sign',cfg,read);signs.push({p,cfg});block(x,0,z,A.markerId('sign'));
  }
  for(const row of writes.values())if(read(row.slice(0,3))!==0){note('Orchard court occupied; existing edits preserved.');return false}
  if(!write([...writes.values()]))return false;for(const {p,cfg} of signs)net.place(p,'sign',cfg,read);
  for(const r of records)plots.add(r.p,r);plots.orchard=true;checkpoint();return true
 }
 function visitOrchard(){
  if(!installOrchard()||grip||mi20ActiveKind())return false;
  if(!plots.orchardKit){const result=stageInventory({type:'farmOrchardKit'});if(result){publish(result);const a=MX.state();a.stock.hoe=Math.max(a.stock.hoe??0,180);a.stock[F.TRELLIS]=(a.stock[F.TRELLIS]??0)+32;a.stock[2]=(a.stock[2]??0)+32;a.stock[3]=(a.stock[3]??0)+16;plots.orchardKit=true}}
  const [x,y,z]=orchardOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+7.5,y,z+2.5],Math.PI/2,-.13);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
  chapter('Orchard and crop trials','Fruit trees · vines · grains and vegetables · cane and cactus');return true
 }
 function botanicalCabinets(){
  const groups=new Map();for(const p of F.BOTANICAL_PROFILES){const name=p.province??'Veyr',list=groups.get(name)??[];list.push(p);groups.set(name,list)}
  const order=['Malidor Heartlands','Mycoria','Gloamweald','Rustlands','Ironspine Dominion','Saurath','Amber Hives','Sepulchral Marches','Pale Crown','Thousand Isles','Violet Crucible','Aether Principalities','Veyr'];
  return order.map((name,i)=>({name,p:[botanicalOrigin[0]+2+3*i,botanicalOrigin[1],botanicalOrigin[2]+3],profiles:groups.get(name)??[]}));
 }
 function stockBotanical(){
  if(plots.botanicalStocked)return true;
  const net=UT.network(),defs=botanicalCabinets().map(({p,profiles})=>[net.get(p),{},null,[...profiles.map(q=>[q.seed,2]),[F.ROOTSTOCK.seed,8],[F.COMPOST,8]]]);
  if(defs.some(d=>!d[0]||d[0].kind!=='storage'))return false;
  if(!UT04.seedDemo(defs))return false;plots.botanicalStocked=true;checkpoint();return true
 }
 function installBotanical(){
  if(plots.botanical)return true;if(!installOrchard())return false;
  const [X,Y,Z]=botanicalOrigin,writes=new Map(),records=[],A=MaxxiaAetherstone,net=UT.network(),staged=new A.Network(net.save()),devices=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(F.key(p),[...p,id])};
  const device=(x,y,z,kind,cfg={})=>{const p=[X+x,Y+y,Z+z],c={dir:3,mount:5,...cfg};staged.place(p,kind,c,read);devices.push({p,kind,c});for(const row of A.markersOf({p,kind,value:0,...c}))writes.set(F.key(row.slice(0,3)),row)};
  for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++){block(x,-2,z,11);block(x,-1,z,x%4===0||z%4===0?11:15)}
  for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
  for(const {name,p} of botanicalCabinets()){const x=p[0]-X;device(x,0,3,'storage');device(x,0,1,'sign',{text:name.toUpperCase()+'\nPLANTING STOCK'});}
  const field=(x,z,w,d)=>{for(let a=x;a<x+w;a++)for(let b=z;b<z+d;b++)block(a,-1,b,2)};
  const crop=(produce,x,z,ratio=1,established=false,opts={})=>{
   const q=F.PROFILE_BY_PRODUCE[produce]??(produce===F.ROOTSTOCK.seed?F.ROOTSTOCK:null);if(!q)throw Error('Missing botanical '+produce);
   const sub=q.substrate??'soil',base=opts.base??(sub==='timber'?13:sub==='stone'?6820:sub==='aquatic'?4:sub==='sand'?3:null),y=sub==='aquatic'?-2:-1;
   const r={p:[X+x,Y+y,Z+z],substrate:sub,base,moisture:q.habitat==='dry'?0:1,fertility:q.habitat==='mulch'?1:(opts.fertility??0),crop:q.key,progress:ratio*(established?q.cycle:q.hours),established};
   block(x,y,z,F.soilId(r));if(sub==='aquatic')block(x,y+1,z,6800);
   for(const row of F.cropRows(r))block(row[0]-X,row[1]-Y,row[2]-Z,row[3]);
   records.push(r);
  };
  // Outdoor nursery/seed/bulb/cutting beds.
  field(2,6,11,7);for(let x=2;x<=12;x++)block(x,-1,8,6800);
  crop(F.ROOTSTOCK.seed,3,6,1);crop(F.ROOTSTOCK.seed,5,6,.35);crop('AL-F01-07',8,6,1);crop('AL-F01-08',11,6,.2,true);
  crop('MX-I013',3,10,1);crop('MX-I010',5,10,.4);crop('MX-I063',7,10,1);crop('AL-F03-02',10,10,.35,true);
  device(2,0,5,'sign',{text:'NURSERY ROOTSTOCK\nGRAFT RIPE STEMS'});device(3,0,13,'sign',{text:'BULBS • SEEDS • CUTTINGS'});
  // Enclosed damp fungal cellar; opening its real door changes light.
  field(14,6,12,12);
  for(let x=14;x<=25;x++)for(let z=6;z<=17;z++)block(x,3,z,12);
  for(let y=0;y<3;y++){for(let x=14;x<=25;x++){if(!(x===19&&y<2))block(x,y,6,12);block(x,y,17,12)}
   for(let z=7;z<=16;z++){block(14,y,z,12);block(25,y,z,12)}}
  device(19,0,6,'wooddoor',{dir:2});device(17,0,5,'sign',{text:'FUNGAL CELLAR\nCLOSE DOOR FOR SHADE'});
  for(let x=15;x<=24;x++)block(x,-1,13,6800);
  crop('AL-F02-01',16,11,1);crop('AL-F02-02',18,11,.35);crop('AL-F02-05',21,11,1);crop('AL-F01-03',23,11,.45,true);
  crop('AL-F01-06',16,15,1);crop('AL-F01-09',18,15,.4);crop('AL-F02-12',21,15,1);crop('AL-F02-07',23,15,.5);
  device(20,0,9,'candle'); // low-intensity light in the dark room, nonessential
  // Local environmental controls use ordinary ice, magma and a real Aetherstone source.
  field(27,6,12,7);field(27,15,12,8);for(let x=27;x<=32;x++)block(x,-1,9,6800);
  crop('AL-F09-01',28,7,.45);block(29,-1,7,22);crop('AL-F05-02',28,11,1);block(29,-1,11,22);
  crop('AL-F06-01',32,7,1);crop('AL-F06-02',32,11,.5);device(34,-1,7,'magma');
  crop('AL-F11-01',28,17,1);crop('AL-F12-01',31,17,.50);device(29,0,16,'source');
  for(let x=27;x<=32;x++)block(x,-1,19,6800);
  crop('MX-I030',37,8,1);block(38,-1,8,3);
  crop('MX-I032',37,16,.42);block(38,-1,16,3);crop('AL-F04-01',37,20,1);
  device(27,0,5,'sign',{text:'COLD & WARM BEDS\nICE / MAGMA'});device(28,0,14,'sign',{text:'ARCANE CULTIVATION\nCRYSTAL NEARBY'});device(36,0,5,'sign',{text:'DRY SAND\nNO IRRIGATION'});
  // Real submerged gravel beds, not crop blocks replacing water.
  for(let x=3;x<=12;x++)for(let z=16;z<=23;z++){block(x,-3,z,11);block(x,-2,z,4)}
  for(let x=3;x<=12;x++)for(let z=16;z<=23;z++)block(x,-1,z,6800);
  crop('AL-F10-02',5,18,1);crop('AL-F10-04',8,18,.45);crop('AL-F10-11',10,18,1);crop('AL-F10-14',6,21,.30,true);
  device(3,0,15,'sign',{text:'SUBMERGED BOTANICALS\nKELP / EELGRASS'});
  for(const row of writes.values())if(read(row.slice(0,3))!==0){note('Conservatory court occupied; existing edits preserved.');return false}
  if(!write([...writes.values()]))return false;for(const {p,kind,c} of devices)net.place(p,kind,c,read);
  for(const r of records)plots.add(r.p,r);plots.botanical=true;checkpoint();return true
 }
 function visitBotanical(){
  if(!installBotanical()||grip||mi20ActiveKind())return false;
  stockBotanical();
  const [x,y,z]=botanicalOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+6.5,y,z+.5],Math.PI/2,-.12);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
  chapter('Botanical conservatory','Thirteen provincial cabinets · grafts · fungi · bulbs · aquatic beds');return true
 }
 function aquaCabinets(){
  const [x,y,z]=aquaOrigin;
  return [
   {p:[x+3,y,z+2],items:F.SEA_PROFILES.map(q=>[q.seed,3])},
   {p:[x+9,y,z+2],items:[...F.BOTANICAL_PROFILES.filter(q=>q.substrate==='aquatic').map(q=>[q.seed,3]),[F.CORAL_PROFILE.seed,12]]},
   {p:[x+15,y,z+2],items:[[F.HIVE_PROFILE.seed,8],[F.QUEEN,6],...['MX-I010','MX-I063','AL-F01-13','AL-F03-14'].map(id=>[F.PROFILE_BY_PRODUCE[id]?.seed,6]).filter(q=>q[0])]},
   {p:[x+24,y,z+2],items:[...F.FISH_PROFILES.map(q=>[q.seed,8]),[F.FEED,32],[F.NET,2]]}
  ]
 }
 function stockAqua(){
  if(plots.aquaStocked)return true;
  const net=UT.network(),defs=aquaCabinets().map(({p,items})=>[net.get(p),{},null,items]);
  if(defs.some(d=>!d[0]||d[0].kind!=='storage')||!UT04.seedDemo(defs))return false;
  plots.aquaStocked=true;checkpoint();return true
 }
 function installAqua(){
  if(plots.aqua)return true;if(!installBotanical())return false;
  const [X,Y,Z]=aquaOrigin,writes=new Map(),records=[],A=MaxxiaAetherstone,net=UT.network(),staged=new A.Network(net.save()),devices=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(F.key(p),[...p,id])};
  const device=(x,y,z,kind,cfg={})=>{const p=[X+x,Y+y,Z+z],c={dir:3,mount:5,...cfg};staged.place(p,kind,c,read);devices.push({p,kind,c});for(const row of A.markersOf({p,kind,value:0,...c}))writes.set(F.key(row.slice(0,3)),row)};
  for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++){block(x,-2,z,11);block(x,-1,z,x%4===0||z%4===0?11:15)}
  for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
  for(const [i,{p}] of aquaCabinets().entries()){device(p[0]-X,0,2,'storage');device(p[0]-X,0,0,'sign',{text:['SHELLFISH & REEF STOCK','AQUATIC BOTANICALS','APIARY STOCK','LIVE FISH & FEED'][i]})}
  const crop=(q,x,z,y,ratio=1,base=null,established=false,fertility=0)=>{
   const sub=q.substrate??'soil',r={p:[X+x,Y+y,Z+z],substrate:sub,base:base??(sub==='timber'?13:sub==='aquatic'?4:null),moisture:1,fertility,crop:q.key,progress:ratio*(established?q.cycle:q.hours),established};
   block(x,y,z,F.soilId(r));for(const row of F.cropRows(r))block(row[0]-X,row[1]-Y,row[2]-Z,row[3]);records.push(r)
  };
  // Apiary and real flowering forage gardens. Hives have a collision body.
  for(let x=2;x<=15;x++)for(let z=5;z<=11;z++)block(x,-1,z,2);
  for(let x=2;x<=15;x++)block(x,-1,8,6800);
  const flowers=['MX-I010','AL-F01-13','MX-I063','AL-F03-13','AL-F01-25','AL-F01-37'].map(id=>F.PROFILE_BY_PRODUCE[id]).filter(q=>q&&F.isFlower(q.visual??q.produce));
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=3+3*i,z=[5,9,11][j];crop(flowers[(i+j)%flowers.length],x,z,-1,1)}
  for(const [i,x] of [5,10,15].entries())crop(F.HIVE_PROFILE,x,6,-1,[1,.42,0][i],13);
  device(2,0,4,'sign',{text:'APIARY\nE COLLECT COMBS · FLOWERS + SUN'});
  // Submerged gardens use native water, no crop voxel in the liquid.
  const pool=(x1,x2,z1,z2,depth,base=4)=>{for(let x=x1;x<=x2;x++)for(let z=z1;z<=z2;z++){block(x,-depth-2,z,11);block(x,-depth-1,z,base);for(let y=-depth;y<=-1;y++)block(x,y,z,6800)}};
  pool(17,22,5,12,1);
  const kelp=F.BOTANICAL_PROFILES.filter(q=>q.substrate==='aquatic');
  for(let j=0;j<3;j++)for(let i=0;i<2;i++)crop(kelp[j*2+i],18+i*3,6+j*2,-2,j===0?1:.45,4);
  device(17,0,4,'sign',{text:'KELP & EELGRASS\nUNDERWATER GARDENS'});
  // All thirty-five original sea reagent identities and a new branch coral.
  pool(2,21,15,23,1);for(const [i,q] of [...F.SEA_PROFILES,F.CORAL_PROFILE].entries()){
   const x=3+(i%9)*2,z=16+Math.floor(i/9)*2;crop(q,x,z,-2,1,q.reef?7:4)
  }
  device(2,0,14,'sign',{text:'THOUSAND ISLES REEF\nE HARVEST · KEEP LIVING BED'});
  // Four independent 6×6 breeding pools, two water blocks deep.
  for(const [i,q] of F.FISH_PROFILES.entries()){
   const x=25+(i%2)*9,z=5+Math.floor(i/2)*10;pool(x,x+6,z,z+5,2);
   crop(q,x+2,z+2,-3,[1,.55,0,1][i],4,false,i===2?0:.85);
   device(x,0,z-1,'sign',{text:q.name.toUpperCase()+'\n2 LIVE FISH · FEED · E HARVEST'});
  }
  pool(25,31,22,24,2);for(let x=24;x<=32;x++){block(x,-2,25,11);block(x,-1,25,15)}
  device(25,0,21,'sign',{text:'NETTING BASIN • BAIT + NET'});
  for(const row of writes.values())if(read(row.slice(0,3))!==0){note('Aquaculture court occupied; existing edits preserved.');return false}
  if(!write([...writes.values()]))return false;for(const {p,kind,c} of devices)net.place(p,kind,c,read);
  for(const r of records)plots.add(r.p,r);plots.aqua=true;checkpoint();return true
 }
 function visitAqua(){
  if(!installAqua()||grip||mi20ActiveKind())return false;stockAqua();
  const [x,y,z]=aquaOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+6.5,y,z+3.5],Math.PI/2,-.16);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
  chapter('Apiaries and aquaculture','Flowering bee gardens · living reef beds · kelp · four breeding ponds');return true
 }
 function exoticCabinets(){
  const [X,Y,Z]=exoticOrigin,groups=[];for(let i=0;i<F.EXOTIC_PROFILES.length;i+=60)groups.push(F.EXOTIC_PROFILES.slice(i,i+60));
  return groups.map((g,i)=>({p:[X+2+i*4,Y,Z+2],items:[...g.map(q=>[q.seed,1]),...Object.values(F.MEDIA).map(id=>[id,12]),...(i===0?Object.keys(F.APPARATUS).map(type=>[F.EXOTIC_PREFIX+type,2]):[])]}))
 }
 function stockExotic(){
  if(plots.exoticStocked)return true;
  const defs=exoticCabinets().map(({p,items})=>[UT.network().get(p),{},null,items]);
  if(defs.some(d=>!d[0]||d[0].kind!=='storage')||!UT04.seedDemo(defs))return false;
  plots.exoticStocked=true;checkpoint();return true
 }
 function installExotic(){
  if(plots.exotic)return true;if(MaxxiaEngine.worldMode()!=='demo'||!AH.install())return false;
  const [X,Y,Z]=exoticOrigin,writes=new Map(),records=[],A=MaxxiaAetherstone,net=UT.network(),staged=new A.Network(net.save()),devices=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(F.key(p),[...p,id])};
  const device=(x,z,kind,cfg={})=>{const p=[X+x,Y,Z+z],c={dir:3,mount:5,...cfg};staged.place(p,kind,c,read);devices.push({p,kind,c});for(const row of A.markersOf({p,kind,value:0,...c}))writes.set(F.key(row.slice(0,3)),row)};
  for(let x=-3;x<=40;x++)for(let z=-3;z<=24;z++){block(x,-2,z,11);block(x,-1,z,15)}
  for(let x=3;x<=7;x++)for(let z=-9;z<=-4;z++){block(x,-2,z,11);block(x,-1,z,15)}
  for(const [i,{p}] of exoticCabinets().entries()){device(p[0]-X,2,'storage');device(p[0]-X,0,'sign',{text:'CULTURES '+(1+i*60)+'–'+Math.min((i+1)*60,F.EXOTIC_PROFILES.length)})}
  for(const [i,type] of Object.keys(F.APPARATUS).entries()){
   const x=3+i*8,z=7,group=F.EXOTIC_PROFILES.filter(q=>q.apparatus===type);
   device(x,z-2,'sign',{text:F.APPARATUS[type].name.toUpperCase()+'\nE HARVEST · SELECT MEDIUM TO CHARGE'});
   for(let j=0;j<6;j++){
    const a=x+(j%2)*3,b=z+Math.floor(j/2)*4,q=group[(j*13)%group.length],p=[X+a,Y-1,Z+b],ratio=[1,.48,0,1,.76,0][j];
    block(a,-1,b,11);block(a,0,b,F.EXOTIC);
    records.push({p,crop:q.key,substrate:'stone',base:11,moisture:type==='precipitate'?1:0,fertility:j===5?0:1,progress:ratio*q.hours});
    if(type==='condenser'||type==='reliquary')device(a,b+1,'source');
   }
   if(type==='precipitate')for(let b=z;b<=z+8;b++)block(x+1,-1,b,6800);
  }
  // Empty stone plinths for player preparations.
  for(let x=3;x<=37;x+=3)block(x,-1,21,11);
  for(const row of writes.values())if(read(row.slice(0,3))!==0){note('Exotic court occupied; existing edits preserved.');return false}
  if(!write([...writes.values()]))return false;
  for(const {p,kind,c} of devices)net.place(p,kind,c,read);for(const r of records)plots.add(r.p,r);
  plots.exotic=true;checkpoint();return true
 }
 function visitExotic(){
  if(!installExotic()||grip||mi20ActiveKind())return false;stockExotic();
  const [x,y,z]=exoticOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+6.5,y,z+4.5],Math.PI/2,-.13);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
  chapter('Exotic cultivation laboratory','Crystal cradles · precipitation basins · condensers · cloning vats · imprint shrines');return true
 }
 // Automation creates a staged plan; the item machine validates all input,
 // output capacity and ownership before apply() changes any native cells.
 function autoReady(){return !!s&&s.loc==='island'&&MaxxiaEngine.isVeyr()&&!grip&&!MaxxiaEngine.structureBusy()}
 function clearFarm(r){return r&&read(r.p)===F.soilId(r)&&F.cropRows(r).every(row=>read(row.slice(0,3))===row[3])}
 function fieldCells(machine,length=4,depth=true){
  const out=[];for(const p of F.fieldTargets(machine.p,machine.dir,length)){
   out.push(p);if(depth)for(let d=1;d<=2;d++){const q=[p[0],p[1]-d,p[2]];if(F.waterId(read(F.top(q))))out.push(q)}
  }return out.filter(p=>MaxxiaEngine.utContains(p)&&MaxxiaEngine.utContains(F.top(p)))
 }
 function fieldReach(machine,p){
  const d=MaxxiaAetherstone.DIRS[machine.dir],from=[machine.p[0]+.5+d[0]*.55,machine.p[1]+.6,machine.p[2]+.5+d[2]*.55];
  return MaxxiaEngine.ray(from,[p[0]+.5,machine.p[1]+.6,p[2]+.5]);
 }
 function autoPlant(machine,items){
  if(!autoReady())return null;
  items=items.filter(item=>F.PROFILE_BY_SEED[item.id]&&item.n>=(F.PROFILE_BY_SEED[item.id].requiredStock??1));if(!items.length)return null;
  for(const p of fieldCells(machine)){
   const r=plots.get(p),above=read(F.top(p)),base=read(p);
   for(const item of items){
    const q=F.PROFILE_BY_SEED[item.id];if(!q||item.n<(q.requiredStock??1))continue;
    const sub=q.substrate??(q.kind==='cactus'?'sand':'soil');
    if(q.method==='graft'){
     if(!r||r.crop!==F.ROOTSTOCK.key||F.stageOf(r)!==3||!clearFarm(r)||!fieldReach(machine,p))continue;
     return {consume:[[item.ref,1]],apply:()=>{r.crop=q.key;r.progress=0;r.established=false;r.last=null;r.good=false;delete r.climateRev;return true}}
    }
    if(r?.crop)continue;
    let freshSoil=false,wet=false;
    if(sub==='soil'){
     if(above!==0)continue;
     if(r){if(r.substrate!=='soil'||!clearFarm(r))continue}
     else{const b=MaxxiaEngine.structureRead(p),id=b.baseId??b.id;if(![1,2].includes(id)||b.plant||b.mx||b.road||b.bank||b.corners&&Math.min(...b.corners)<6||MaxxiaEngine.structureBlocked(p,F.DRY))continue;freshSoil=true;wet=F.irrigated(p,read)}
    }else if(r||!F.substrateAllowed(q,base)||(sub==='aquatic'?!F.waterId(above):above!==0))continue;
    if(q.kind==='vine'&&F.trellisDirection(p,read)<0||q.kind==='reed'&&!F.adjacentWater(p,read)||sub==='sand'&&F.irrigated(p,read))continue;
    if(q.kind==='tree'&&plots.near([p[0]+.5,p[1]+1,p[2]+.5],2.6).some(a=>F.PROFILE_BY_KEY[a.crop]?.kind==='tree'))continue;
    if(q.fish&&(!F.pondReady(p,read)||plots.near([p[0]+.5,p[1]+1,p[2]+.5],3).some(a=>F.PROFILE_BY_KEY[a.crop]?.fish)))continue;
    if(!r&&plots.rows.size>=100000||!fieldReach(machine,p))continue;
    const marker=q.exotic?F.EXOTIC:q.kind==='hive'?F.HIVE:F.CROP;
    if([F.HIVE,F.EXOTIC].includes(marker)&&MaxxiaEngine.structureBlocked(F.top(p),marker))continue;
    const edits=[...(freshSoil?[[...p,wet?F.WET:F.DRY]]:[]),...(sub!=='aquatic'?[[...F.top(p),marker]]:[])];
    return {consume:[[item.ref,q.requiredStock??1]],apply:()=>{
     if(!write(edits))return false;const a=r??plots.add(p,{substrate:sub,base:sub==='soil'?null:base,moisture:sub==='aquatic'||freshSoil&&wet?1:0});
     a.crop=q.key;a.progress=0;a.established=false;a.last=null;a.good=false;delete a.climateRev;return true
    }};
   }
  }return null
 }
 function autoHarvest(machine){
  if(!autoReady())return null;
  for(const p of fieldCells(machine)){
   const r=plots.get(p),q=F.PROFILE_BY_KEY[r?.crop];
   if(!q||q.kind==='rootstock'||F.stageOf(r)!==3||!clearFarm(r)||!fieldReach(machine,p))continue;
   if(q.aquaculture&&q.kind!=='hive'&&(!F.waterId(read(F.top(p)))||q.fish&&!F.pondReady(p,read)))continue;
   const rewards=q.aquaculture?F.aquaRewards(q):[[q.produce,q.yield],...(q.seedYield?[[q.seed,q.seedYield]]:[])];
   const after=q.renewable?{...r,established:true,progress:0}:{...r,crop:null,progress:0,established:false},edits=diffCells(F.cropRows(r),F.cropRows(after));
   return {rewards,apply:()=>{if(!write(edits))return false;if(q.renewable){r.established=true;r.progress=0;r.good=false;r.last=null;r.blocked=false;if(q.fish||q.exotic)r.fertility=0}else if(r.substrate!=='soil')plots.delete(p);else resetCrop(r);return true}}
  }return null
 }
 function autoTender(machine,items){
  if(!autoReady())return null;
  for(const p of fieldCells(machine)){
   const r=plots.get(p),q=F.PROFILE_BY_KEY[r?.crop];if(!q||F.stageOf(r)===3||!clearFarm(r))continue;
   const want=q.exotic?q.medium:q.fish?F.FEED:q.aquaculture?null:F.COMPOST;
   if(!want||r.fertility>=(q.exotic?.5:q.fish?.45:.4)||q.fish&&!F.pondReady(p,read))continue;
   const item=items.find(a=>a.id===want);if(!item||!fieldReach(machine,p))continue;
   return {consume:[[item.ref,1]],apply:()=>{r.fertility=1;r.last=null;r.good=false;return true}}
  }return null
 }
 function autoIrrigate(machine){
  if(!autoReady()||!F.irrigationAvailable(machine.p,machine.dir,read))return null;
  for(const p of fieldCells(machine,8,false)){
   const r=plots.get(p),q=F.PROFILE_BY_KEY[r?.crop];if(!r||r.substrate!=='soil'||r.moisture>=.8||q?.habitat==='dry'||!clearFarm(r)||!fieldReach(machine,p))continue;
   return {apply:()=>{if(read(p)!==F.WET&&!write([[...p,F.WET]]))return false;r.moisture=1;r.last=null;r.good=false;return true}}
  }return null
 }
 function automationSeeds(){
  const [X,Y,Z]=automationOrigin,F=MaxxiaAgriculture,H=MaxxiaHusbandry;
  const at=(x,y,z)=>UT.network().get([X+x,Y+y,Z+z]);
  return [
   [at(3,1,6),{},null,[[F.PROFILE_BY_KEY.wheat.seed,30],[F.PROFILE_BY_KEY.cabbage.seed,12]]],
   [at(15,1,6),{},null,[[F.COMPOST,4],[F.MEDIA.tissue,4],[F.MEDIA.mineral,4],[F.MEDIA.essence,4],[F.FEED,4]]],
   [at(23,1,5),{},null,[[H.FEED,32]]],
   [at(27,0,6),{bucket:8},null,[[H.SHEARS,1]]],
   [at(33,1,6),{},null,[[H.fertileEgg('chicken'),2],[H.fertileEgg('duck'),1],[H.fertileEgg('cloudhen'),1]]],
   [at(14,0,16),{},null,[[F.FEED,16]]],
   [at(36,0,21),{},null,[[F.SEA_PROFILES[0].seed,4],[F.CORAL_PROFILE.seed,3],[F.FISH_PROFILES[0].seed,4]]]
  ]
 }
 function stockAutomation(){
  if(plots.automationStocked)return true;const defs=automationSeeds();
  if(defs.some(([r])=>!r)||!UT04.seedDemo(defs))return false;plots.automationStocked=true;checkpoint();return true
 }
 function installAutomation(){
  if(plots.automation)return true;if(MaxxiaEngine.worldMode()!=='demo'||!installExotic())return false;
  const [X,Y,Z]=automationOrigin,A=MaxxiaAetherstone,H=MaxxiaHusbandry,net=UT.network(),staged=new A.Network(net.save()),writes=new Map(),devices=[],records=[],animals=[];
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(F.key(p),[...p,id])};
  const device=(x,y,z,kind,cfg={})=>{const p=[X+x,Y+y,Z+z],c={dir:2,mount:5,...cfg};staged.place(p,kind,c,read);devices.push({p,kind,c});for(const row of A.markersOf({p,kind,value:0,...c}))writes.set(F.key(row.slice(0,3)),row)};
  for(let x=-3;x<=40;x++)for(let z=-3;z<=28;z++){block(x,-2,z,11);block(x,-1,z,15)}
  for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++){block(x,-2,z,11);block(x,-1,z,15)}
  const crop=(q,x,z,y=-1,base=null,ratio=0,fertility=0)=>{
   const sub=q?.substrate??(q?.kind==='cactus'?'sand':'soil'),r={p:[X+x,Y+y,Z+z],substrate:sub,base:base??(sub==='stone'?11:sub==='aquatic'?4:sub==='timber'?13:null),moisture:sub==='aquatic'?1:0,crop:q?.key??null,progress:q?ratio*q.hours:0,fertility,established:false};
   block(x,y,z,F.soilId(r));for(const row of F.cropRows(r))block(row[0]-X,row[1]-Y,row[2]-Z,row[3]);records.push(r)
  };
  const source=(x,z)=>device(x,0,z,'source',{channel:1});
  const machine=(x,z,kind,dir=2)=>device(x,0,z,kind,{dir,channel:1});
  // Input hopper, a source and a real floor-level output hopper/chest.
  device(3,0,6,'hopper',{dir:0});device(3,1,6,'storage');
  machine(4,6,'seedPlanter');source(5,6);
  for(let z=7;z<=10;z++)block(2,-1,z,6800);
  for(let x=3;x<=5;x++)for(let z=7;z<=10;z++)crop(z===10?F.PROFILE_BY_KEY.wheat:null,x,z,-1,null,z===10?1:0);
  device(4,-1,11,'hopper',{dir:0});device(5,-1,11,'storage');machine(4,11,'cropHarvester',3);source(3,11);
  device(4,0,3,'sign',{text:'PLANTER → FIELD → HARVESTER\nHOPPER INPUT / OUTPUT'});
  // Pump intake is a true water source, separate from the distal dry field.
  block(10,-1,5,6800);machine(10,6,'irrigator');source(11,6);
  for(let x=9;x<=11;x++)for(let z=7;z<=14;z++)crop(z%2?F.PROFILE_BY_KEY.cress:null,x,z);
  device(10,0,3,'sign',{text:'PUMP · SOURCE BEHIND\nWATERS DRY FAR ROWS'});
  // Tender gets different supplies from a real chest and hopper.
  device(15,0,6,'hopper',{dir:1});device(15,1,6,'storage');
  machine(14,6,'farmTender');source(13,6);
  const ex=F.EXOTIC_PROFILES.find(q=>q.apparatus==='vat'),cr=F.EXOTIC_PROFILES.find(q=>q.apparatus==='crystal'),co=F.EXOTIC_PROFILES.find(q=>q.apparatus==='condenser');
  crop(ex,14,7,-1,11,.32);crop(cr,13,8,-1,11,.20);crop(co,15,8,-1,11,.60);device(16,0,8,'source');
  crop(F.PROFILE_BY_KEY.cabbage,14,9,-1,null,.45);device(14,-1,11,'hopper',{dir:0});device(15,-1,11,'storage');machine(14,11,'cropHarvester',3);source(13,11);
  device(14,0,3,'sign',{text:'TENDER · COMPOST / CULTURE CHARGE'});
  // Livestock trough and collector use actual owned animals in an open pen.
  device(23,0,5,'hopper',{dir:2});device(23,1,5,'storage');machine(23,6,'herdFeeder');source(22,6);
  machine(27,6,'animalCollector');source(28,6);device(27,-1,6,'hopper',{dir:0});device(28,-1,6,'storage');
  for(let x=21;x<=30;x++)for(let z=7;z<=13;z++)block(x,-1,z,1);
  for(let x=21;x<=30;x++)device(x,0,14,'fence');for(let z=7;z<14;z++){device(21,0,z,'fence');device(30,0,z,'fence')}
  for(const [species,sex,x,z,preg] of [['chicken','female',26.7,8.0,true],['chicken','male',24.2,8.2,false],['sheep','female',27.5,9.6,false],['goat','female',26.2,10.7,false],['cow','female',23,10,false],['duck','female',24.6,12,false]]){
   const q=H.BY_KEY[species];animals.push({species,sex,p:[X+x,Y,Z+z],age:q.mature,owned:true,food:.15,product:q.period,heat:false,pregnancy:preg?{species,remaining:q.gestation}:null,cooldown:preg?8:0})
  }
  device(24,0,3,'sign',{text:'FEEDER / PRODUCT COLLECTOR\nFERTILE EGGS · MILK · WOOL'});
  // Incubator keeps each egg in the input until a live, collision-safe chick hatches.
  device(33,0,6,'hopper',{dir:0});device(33,1,6,'storage');machine(34,6,'incubator');source(35,6);
  for(let x=32;x<=37;x++)for(let z=7;z<=13;z++)block(x,-1,z,1);
  for(let x=32;x<=37;x++)device(x,0,14,'fence');for(let z=7;z<14;z++){device(32,0,z,'fence');device(37,0,z,'fence')}
  device(34,0,3,'sign',{text:'INCUBATOR · FERTILE EGGS\nHATCHES LIVE POULTRY'});
  // Deep pond and reef beds; harvesting and tending never replace fluid.
  for(let x=12;x<=16;x++)for(let z=18;z<=22;z++){block(x,-4,z,11);block(x,-3,z,4);block(x,-2,z,6800);block(x,-1,z,6800)}
  crop(F.FISH_PROFILES[0],14,20,-3,4,1,.8);machine(14,16,'farmTender');source(13,16);machine(14,23,'cropHarvester',3);source(13,23);
  device(14,-1,23,'hopper',{dir:0});device(15,-1,23,'storage');
  device(12,0,16,'sign',{text:'FISH POND · FEED / HARVEST'});
  // A second small reef can receive live stock from a real planter.
  for(let x=35;x<=37;x++)for(let z=22;z<=25;z++){block(x,-3,z,11);block(x,-2,z,5);block(x,-1,z,6800)}
  machine(36,21,'seedPlanter');source(35,21);device(36,0,26,'cropHarvester',{dir:3,channel:1});source(35,26);
  device(36,-1,26,'hopper',{dir:0});device(37,-1,26,'storage');device(36,0,19,'sign',{text:'LIVING REEF PLANTER'});
  // Native edits are all-or-nothing. Never overwrite an existing player's build.
  for(const row of writes.values())if(read(row.slice(0,3))!==0){note('Automation court occupied; existing edits preserved.');return false}
  if(!write([...writes.values()]))return false;
  for(const {p,kind,c} of devices)net.place(p,kind,c,read);for(const r of records)plots.add(r.p,r);for(const a of animals)AH.state().add(a.species,a.sex,a.p,a);
  plots.automation=true;checkpoint();return true
 }
 function visitAutomation(){
  if(!installAutomation()||grip||mi20ActiveKind())return false;stockAutomation();
  const [x,y,z]=automationOrigin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+7.5,y,z+4.5],Math.PI/2,-.13);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
  chapter('Agricultural automation works','Seed input hoppers · crop output · powered irrigation · culture tender · feeding and incubation');return true
 }
 function estate(n,b){
  const rows=[],plotsToAdd=[],crop=b.type.crop
  for(const u of [-5,5])for(let v=-4;v<=4;v++){
   const p=[b.lot.x+u*b.ux+v*b.vx,n.y-1,b.lot.z+u*b.uz+v*b.vz]
   if(read(p)!==2||read(F.top(p))!==0||plots.get(p)||!F.irrigated(p,read))continue
   const r={p,crop,moisture:1,progress:F.PROFILE_BY_KEY[crop].hours}
   plotsToAdd.push(r);rows.push([...p,F.WET],...F.cropRows(r))
  }
  if(!rows.length||plots.rows.size+plotsToAdd.length>100000||!write(rows))return 0
  for(const r of plotsToAdd)plots.add(r.p,r)
  nearCache=null
  return plotsToAdd.length
 }
 // Portable Aether homes snapshot the real native crop state, not just
 // its marker voxels. Timers pause while compressed and resume on unfolding.
 function portableRows(region){const inside=p=>p.every((v,i)=>v>=region.lo[i]&&v<=region.hi[i]),center=region.lo.map((v,i)=>(v+region.hi[i])/2),radius=Math.hypot(...region.hi.map((v,i)=>(v-region.lo[i])/2))+3,out=[];for(const r of plots.near(center,radius)){if(!inside(r.p))continue;const cells=[r.p,...F.cropRows(r).map(a=>a.slice(0,3))];if(cells.some(p=>!inside(p)))throw Error('A growing plant crosses the capsule plot boundary.');out.push({p:r.p.slice(),moisture:r.moisture,fertility:r.fertility,crop:r.crop,progress:r.progress,substrate:r.substrate,base:r.base,established:r.established})}return out}
 function portableRemove(list){for(const r of list){plots.delete(r.p);active.delete(F.key(r.p));pending.delete(F.key(r.p));for(const a of F.cropRows(r))pending.delete(F.key(a.slice(0,3)))}nearCache=null}
 function portableAdd(list){for(const r of list)plots.add(r.p,r);nearCache=null}
 function save(){if(!flush())throw Error('Farm cleanup pending');return plots.save()}
 document.addEventListener('maxxia-modechange',()=>{if(tip)tip.hidden=true;tipAt=-Infinity});
 return {portableRows,portableRemove,portableAdd,estate,origin,orchardOrigin,botanicalOrigin,aquaOrigin,exoticOrigin,automationOrigin,automation:()=>plots.automation,visitAutomation,installAutomation,stockAutomation,autoPlant,autoHarvest,autoTender,autoIrrigate,exotic:()=>plots.exotic,installExotic,stockExotic,visitExotic,aqua:()=>plots.aqua,visitAqua,installAqua,stockAqua,botanical:()=>plots.botanical,visitBotanical,installBotanical,stockBotanical,lab:()=>plots.lab,orchard:()=>plots.orchard,visitOrchard,installOrchard,reset,restore,save,flush,edited,tick,tool,interact,mine,hover,render,visit,install,status:p=>plots.get(p),stats:()=>({...stats,plots:plots.rows.size,active:active.size}),info};
})();
