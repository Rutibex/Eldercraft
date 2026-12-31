// BK04: seeded regional literary collections, no global per-frame scans and no
// infinite stock generation. Only authored world fixtures are seeded.
const BookDistribution=(()=>{
 const names={heartlands:'Malidor Heartlands',mycoria:'Mycoria',gloamweald:'Gloamweald',rustlands:'Rustlands',ironspine:'Ironspine Dominion',saurath:'Saurath',amber:'Amber Hives',sepulchral:'Sepulchral Marches',pale:'Pale Crown',isles:'Thousand Isles',violet:'Violet Crucible',aether:'Aether Principalities'};
 const hash=str=>{let h=2166136261;for(const c of String(str))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 let cache=null;const shopCache=new Map();
 function index(){if(cache?.cat===CAT)return cache;const all=Object.values(CAT.templates).filter(t=>t.tags.includes('BK')),local=new Map(),skills=new Map(),ordinary=[],rare=[];for(const t of all){const r=t.reading;if(r.skill){if(!skills.has(r.skill))skills.set(r.skill,[]);skills.get(r.skill).push(t)}else if(t.id.includes('-special-'))rare.push(t);else{if(!local.has(r.region))local.set(r.region,[]);local.get(r.region).push(t);ordinary.push(t)}}shopCache.clear();return cache={cat:CAT,all,local,skills,ordinary,rare,skill:all.filter(t=>t.reading.skill)}}
 const regionAt=(x,z)=>names[globalThis.MaxxiaArchitect?.architectureRegionAt(x,z,globalThis.iw07Network)??globalThis.MaxxiaEngine?.imperialInfo?.(x,z)?.province]??'Malidor Heartlands';
 function regionFor(npc){const p=npc?.station??npc?.p??npc?.position;if(npc?.b?.x!==undefined&&npc?.b?.z!==undefined)return regionAt(npc.b.x,npc.b.z);if(Array.isArray(p)){if(p.length>=3)return regionAt(p[0],p[2]);if(p.length===2)return regionAt(...p)}return regionAt(s?.x??0,s?.y??0)}
 const pattern=label=>{
  if(/witch|academy|magister|mage|arcane|enchant/.test(label))return LV.groups.Magic.concat(['Alchemy','Aetheric','Science']);
  if(/guard|arm[s]? company|fighter|military|soldier|smith/.test(label))return LV.groups.Combat.concat(LV.groups.Armor,['Smithing','Repair','First Aid']);
  if(/thief|unseen|smuggl|broker|tavern|inn/.test(label))return ['Sneak','Lockpick','Pickpocket','Streetwise','Gambling','Music','Mercantile','Etiquette'];
  if(/temple|priest|shrine|crypt|tomb|barrow/.test(label))return ['Restoration','Mysticism','Spirit Speech','Elder Tongue','Enchanting','First Aid'];
  if(/mine|forge|machine|industry|engineer|artisan/.test(label))return LV.groups.Industry.concat(['Aetheric','Power Armor','Energy Weapons']);
  if(/farm|hunt|forest|druid|grove|herbalist|ranger/.test(label))return ['Agriculture','Animal Handling','Survival','Sylvan','Archery','Athletics','Alchemy'];
  if(/deep|underworld|cave|dungeon|ruin/.test(label))return ['Deep Speech','Elder Tongue','Survival','Perception','Climbing','Lockpick','Spirit Speech'];
  return LV.skills;
 };
 function sample(list,n,key,used=new Set()){
  const out=[];if(!list.length)return out;let i=0;
  // Stable rank over all IDs (not a modulo walk that can skip some entries).
  const order=list.map((t,j)=>[t,hash(key+'|'+t.id),j]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]);for(const [t] of order){if(used.has(t.id))continue;used.add(t.id);out.push(t.id);if(++i>=n)break}return out
 }
 function select(key,region,label='',n=4,{rare=false,skillRatio=.45}={}){
  const d=index(),picked=new Set(),list=[];const skill=pattern(label).flatMap(k=>d.skills.get(k)??[]),local=d.local.get(region)??d.ordinary;
  const sn=Math.max(0,Math.min(n-(rare?1:0),(n===1?(hash(key+'|type')%100<skillRatio*100?1:0):Math.round(n*skillRatio)))),ln=Math.max(0,n-sn-(rare?1:0));if(sn)list.push(...sample(skill,sn,key+'|skills',picked));if(ln)list.push(...sample(local,ln,key+'|region',picked));
  if(rare)list.push(...sample(d.rare,1,key+'|rare',picked));if(list.length<n)list.push(...sample(d.all,n-list.length,key+'|general',picked));return list
 }
 function stock(npc){const reg=regionFor(npc),label=[npc?.role,npc?.service,npc?.faction,npc?.b?.faction,npc?.name].join(' ').toLowerCase(),id=npc?.id??npc?.name??label,key=id+'|'+reg+'|'+label;
  if(shopCache.has(key))return shopCache.get(key);
  let n=/book|librar|scribe|scholar|college of letters/.test(label)?64:/witch|academy|magister|priest|mage/.test(label)?28:/innkeeper|tavern/.test(label)?8:12;
  const base=select('shop|'+key,reg,label,n,{rare:n>=64,skillRatio:n>=28?.55:.35});
  // A bookseller carries the entire local lore bibliography, not merely a tiny random slice.
  const out=n>=64?[...new Set([...base,...(index().local.get(reg)??[]).map(t=>t.id)])]:base;
  if(shopCache.size>=128)shopCache.delete(shopCache.keys().next().value);shopCache.set(key,out);return out
 }
 function available(npc,id){return stock(npc).includes(id)}
 function loot(c,r){const deep=r.p[1]<-65,reg=regionAt(r.p[0],r.p[2]),label=[c.id,c.site,c.kind,deep?'underworld':''].join(' ').toLowerCase(),h=hash('book-cache|'+c.id+'|'+MaxxiaEngine.imperialSeed());if(h%100>=(deep?29:13)&&!/library|archive|study/.test(label))return [];return select('cache|'+c.id,reg,label,1,{rare:deep&&h%5===0,skillRatio:deep?.52:.35}).map(id=>[id,1])}
 const displayCache=new Map();
 function display(base,x,z,book=false){const key=base+'|'+x+'|'+z;if(displayCache.has(key))return displayCache.get(key);const h=hash('book-display|'+key),result=book||h%7===0?select('display|'+key,regionAt(x,z),'domestic',1,{skillRatio:0})[0]:null;if(displayCache.size>=768)displayCache.delete(displayCache.keys().next().value);displayCache.set(key,result??null);return result??null}
 function props(site){
  const anchors=site.design.story?.props??[],label=[site.name,site.category,site.design.story?.family].join(' ').toLowerCase(),important=/archive|library|scholar|academy|college|temple|shrine|book|study|laboratory/.test(label);if(!anchors.length||!important&&hash(site.id+'|book')%8!==0)return [];
  const reg=names[site.province]??regionAt(site.origin[0],site.origin[2]),n=important?Math.min(2,anchors.length):1,ids=select('site|'+site.id,reg,label,n,{rare:important&&hash(site.id)%5===0});return ids.map((item,i)=>({id:'bk04-volume-'+i,at:anchors[i].at.map((v,j)=>v+(j===2?1:0)),item,quantity:1}))
 }
 function shelfPlan(row){
  if(!row||!['bookcase','lectern'].includes(row.kind)||!s||!iwActive())return null;const k='bk04.shelf.'+row.p.join('.');if(s.flags[k])return null;
  const [x,y,z]=row.p,parcel=y>=-65?MaxxiaEngine.iw08Parcel?.(x,z):null;
  const type=parcel?.b?.type,lot=parcel?.b?.lot,zone=[type?.name,type?.district,lot?.special,lot?.name,lot?.faction].join(' ').toLowerCase();
  // Residential books on tables use the native property/stealing path. Generated
  // public guild shelves are openly circulating editions; wilderness shelves
  // are salvage. Player-built shelves never reach this function.
  if(parcel&&!type?.loFaith&&(!/library|archive|scholar|academy|guild|college|temple|shrine|civic|market|inn|tavern|company|hall|office|chapel|school/.test(zone)||/residence|private house/.test(zone)))return null;
  if(row.kind==='lectern'){if(POI.stockDocument(row)||MI.ids(s.inventoryState,UT04.id(row.p)).length)return null}
  if(MI.ids(s.inventoryState,UT04.id(row.p)).length)return {k,items:[],row};
  if(row.kind==='lectern'&&type?.loFaith&&lot){const faith=LivingOrdersKernel.BY_ID[type.loFaith],doc=LivingOrdersKernel.scripture(faith,{id:lot.x+','+lot.z,name:type.name});if(doc)return {k,items:[],row,magic:[{base:'MX-B001',metadata:{poiDocument:doc}}]};}
  const reg=regionAt(x,z),label=(y<-65?'underworld archive':zone||'wilderness'),h=hash('shelf|'+row.p.join(',')+'|'+MaxxiaEngine.imperialSeed()),n=row.kind==='lectern'?1:5+h%8,ids=select('shelf|'+h,reg,label,n,{rare:y<-65&&h%5===0,skillRatio:/academy|guild|underworld/.test(label)?.56:.32});
  return {k,items:ids.map(id=>[id,1]),row}
 }
 function seedShelves(rows){if(!rows?.length)return 0;const plans=rows.map(shelfPlan).filter(Boolean);if(!plans.length)return 0;const items=plans.filter(p=>p.items.length||p.magic?.length);if(items.length&&!UT04.seedDemo(items.map(p=>[p.row,{},null,p.items,p.magic??[]])))return 0;for(const p of plans)s.flags[p.k]=true;if(items.length){spatialInvalidateInventory();}return plans.length}
 return {index,regionAt,regionFor,select,stock,available,loot,display,props,shelfPlan,seedShelves};
})();globalThis.MaxxiaBookDistribution=BookDistribution;
