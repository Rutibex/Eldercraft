// CD01–CD04: deterministic environmental dressing. Generated objects are
// virtual until taken, but use the same native item models and inventory rules.
// Neither looking at a display nor streaming a chunk adds anything to a save.
const Clutter=(()=>{
 const A=globalThis.MaxxiaAetherstone,hash=str=>{let h=2166136261;for(const ch of String(str))h=Math.imul(h^ch.charCodeAt(0),16777619);h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return (h^(h>>>16))>>>0};
 const kinds=new Set(['table','bookcase','barrel','storage','armorStand','foodPlatter']);
 const themes={
  unseen:['Goods not entered in the ledger','lockpick|pouch|dagger|knife|dice|deck','ring|pendant|jewelry','@book','bottle|cup|flask'],
  home:['Household possessions','cup|goblet|tankard|jug|pitcher|bowl|plate|candle','bread|cheese|apple|cabbage|pear|potato','comb|brush|mirror|sewing|needle|scissors|spool|soap|towel|slippers','book|letter|journal'],
  feast:['A table laid for company','plate|bowl|tankard|goblet|mug|jug|pitcher','bread|roll|cheese|pie|stew|roast|sweetroll|cake','ale|mead|wine|cider|tea|juice','fork|spoon|knife|napkin'],
  grocer:['Fresh provisions','apple|cabbage|carrot|leek|potato|tomato|gourd','bread|roll|cheese|pie|salt|butter','fish|meat|venison|pork|beef|salmon','jug|bowl|basket|plate'],
  tavern:['Innkeeper’s stock','tankard|goblet|mug|pitcher|jug','ale|wine|mead|cider|whiskey|beer','pie|cheese|bread|stew|sweetroll','dice|deck|cards|chip|lute'],
  scholar:['Reference desk','@book','scroll|ink|quill|pen|paper|parchment','spectacle|lens|globe|compass|hourglass|magnif','candle|lamp|cup|tea'],
  academy:['Arcane study','@book','@noviceScroll','mortar|pestle|retort|alembic|calcinator|vial|flask','crystal|soul vessel|wand|orb|lens'],
  alchemy:['Apothecary display','@medicine','mortar|pestle|vial|flask|bottle|retort|alembic','@reagent','bandage|surgical|forceps|thermometer|salve'],
  arms:['Arms and armour for sale','@weapon','@armor','whetstone|hammer|tongs|file|oil|glove','@ammo'],
  tailor:['Clothier’s stock','@clothing','@jewelry','needle|scissors|spool|thread|comb','boot|glove|belt|hat|cap'],
  trader:['Merchant’s goods','cup|plate|bowl|jug|bottle|vase','@clothing','@medicine','@book','@food'],
  smith:['Smith’s work in progress','hammer|tongs|chisel|whetstone|file|wrench','@weapon','@armor','scrap|ore|ingot|rivet|gear|oil can'],
  shrine:['Offerings and ritual supplies','candle|censer|incense|chalice|goblet','@book','@noviceScroll','bread|flower|wine|ring|pendant'],
  barracks:['Soldiers’ kit','@weapon','@armor','bowl|tankard|bread|jerky','bandage|whetstone|map|compass'],
  camp:['An interrupted camp','bowl|tankard|tin cup|kettle|pot|lantern','bread|jerky|cheese|apple','knife|dagger|hatchet|rope|compass','bandage|bottle|flask'],
  crypt:['Funerary offerings','urn|chalice|goblet|candle|incense','bone|skull|ashes|funerary|reliquary','@book','pendant|ring|amulet'],
  ruin:['Remnants of an abandoned room','cup|plate|jug|vase|urn','candle|lantern|hourglass|bottle','scrap|broken|rag|cloth|bone','@book'],
  prison:['Cell block remnants','bowl|cup|tankard|water jug','chain|shackle|lock|key|rope|rag','bread|cheese|bottle','@book'],
  mine:['Mine supplies','pickaxe|shovel|hammer|chisel|lantern','ore|scrap|ingot|rock|crystal','rope|bottle|canteen|bread','glove|goggle|helmet'],
  industry:['Machine workshop','wrench|screwdriver|tool|hammer|tape|pliers','gear|motor|battery|sensor|cable|filter|scrap','gauge|radio|clipboard|manual|oil can','@medicine'],
  clinic:['Medical station','@medicine','bandage|forceps|surgical|injector|thermometer|vial','clipboard|microscope|sample|test tube|flask','soap|towel|water|bottle'],
  modern:['Personal effects of a vanished household','coffee mug|plate|glass|bowl|can|bottle','radio|camera|clock|telephone|fan|calculator','comb|soap|toothbrush|towel|detergent','magazine|book|toy|deck|cigarette'],
  wild:['A traveller’s discarded things','bowl|cup|flask|jug','bread|cheese|jerky|apple','rope|knife|compass|lantern','bandage|bottle']
 };
 // Each ensemble represents an activity, not a roll from a global loot table.
 // Their ordered role slots keep complementary objects together.
 const ensembles={
  home:[['Breakfast before work','bread|roll|cheese','cup|mug','plate|bowl','apple|pear','@book'],['Mending by candlelight','needle|scissors|spool|thread','cloth|glove|hat','candle|lamp','cup|tea','@book'],['A room recently tidied','comb|brush|mirror','soap|towel','jug|bowl','@book']],
  feast:[['A dinner interrupted','plate|bowl','roast|stew|pie','goblet|tankard','wine|mead','bread|roll'],['Preparing a banquet','bread|roll','cheese|butter','pie|cake|sweetroll','bowl|platter','jug|pitcher']],
  tavern:[['A game left unfinished','dice|cards|deck|chip','tankard|mug','ale|mead|wine','cheese|bread'],['A meal for a traveller','bowl|plate','stew|pie|roast','tankard|goblet','ale|cider|mead','@book']],
  academy:[['An examination in progress','@book','@noviceScroll','ink|pen|quill|parchment','lens|crystal|globe','@book'],['A failed experiment','mortar|pestle|alembic','vial|flask|bottle','@noviceScroll','@reagent','@book']],
  scholar:[['A disputed accession','@book','ink|quill|paper|parchment','lens|spectacle|magnif','@book','candle|lamp'],['Preparing a lecture','@book','@book','globe|compass|hourglass','quill|pen|paper','cup|tea']],
  alchemy:[['Compounding a remedy','mortar|pestle','@reagent','@medicine','vial|flask|bottle','@medicine'],['A row of bottled cures','@medicine','@medicine','@medicine','@medicine','vial|flask|bottle']],
  arms:[['A blade awaiting its buyer','@weapon','@armor','whetstone|file|oil','@ammo'],['Armor fittings','@armor','@armor','@armor','@weapon','whetstone|hammer']],
  tailor:[['A fitting appointment','@clothing','@clothing','needle|scissors|spool|thread','@jewelry'],['Finery for sale','@jewelry','@clothing','@jewelry','@clothing','comb|mirror']],
  smith:[['Work set aside overnight','@weapon','hammer|tongs|file','scrap|ingot|ore','@armor'],['Tools for repair','whetstone|hammer|tongs','file|chisel|wrench','@armor','oil can|scrap']],
  shrine:[['Offerings at evening prayer','candle|censer|incense','bread|flower|wine','chalice|goblet','@book'],['A pilgrim’s votive gifts','@jewelry','chalice|goblet','@noviceScroll','@book']],
  crypt:[['Memorial gifts','urn|candle|incense','goblet|chalice','@jewelry','@book'],['A disturbed burial','bone|skull|ashes','urn|bottle','@jewelry','candle|lamp']],
  camp:[['Supper abandoned in haste','bowl|tin cup|kettle','bread|jerky','knife|dagger|hatchet','bandage|bottle'],['A scout’s preparations','compass|rope|lantern','@food','bandage|flask','@book']],
  prison:[['The last prisoner’s meal','bowl|cup','bread|cheese','bottle|jug','rag|cloth'],['Confiscated possessions','chain|shackle|lock','rope|rag|cloth','@book','cup|bottle']],
  industry:[['An unfinished repair','wrench|screwdriver|pliers','gear|motor|battery','gauge|clipboard|manual','oil can|filter'],['Equipment left at shift change','hammer|tool|tape','battery|sensor|cable','radio|clipboard','coffee mug|bottle']],
  clinic:[['Treatment interrupted','bandage|forceps|surgical','@medicine','vial|sample|thermometer','clipboard|paper'],['Sterile supplies','@medicine','@medicine','soap|towel','injector|vial|test tube']],
  modern:[['A morning routine cut short','coffee mug|ceramic mug','comb|toothbrush|soap','clock|radio|telephone','magazine|book'],['A household evacuation','bottle|can|plate','camera|radio|clock','toy|deck|magazine','briefcase|towel']],
  ruin:[['The last occupants','cup|bowl|plate','candle|lantern','@book','rag|cloth'],['Earlier explorers passed through','lantern|bottle','scrap|broken|rag','@food','@book']]
 };
 const classify=(label,modern=false)=>{
  if(/aether corporation|aethercorp|capsule dealer/.test(label))return 'industry';
  if(/unseen hand|thiev|smuggl|fence|quiet exchange|candle registry|assassin/.test(label))return 'unseen';
  if(/hospital|clinic|medical|infirmary|patient|surgeon/.test(label))return 'clinic';
  if(/alchemist|apothecar|herbalist|pharmacy|alchemy/.test(label))return 'alchemy';
  if(/witch|magister|academy|arcane|mage|spell|laboratory|sanctum|magic|enchant/.test(label))return 'academy';
  if(/librar|archive|college of letters|scribe|scholar|scriptorium|study|school/.test(label))return 'scholar';
  if(/crypt|tomb|barrow|mausoleum|funerary|ossuary|burial/.test(label))return 'crypt';
  if(/temple|shrine|chapel|priest|cathedral|altar|religio/.test(label))return 'shrine';
  if(/prison|gaol|jail|cell block|dungeon cell/.test(label))return 'prison';
  if(/mine|quarry|excavat|miner|oreworks/.test(label))return 'mine';
  if(/factory|machine|technolog|industrial|engineer|artificer|workshop|power station/.test(label))return 'industry';
  if(/smith|forge|foundry|anvil|metalwork/.test(label))return 'smith';
  if(/barrack|guard|military|fortress|garrison|legion|watchtower|soldier/.test(label))return 'barracks';
  if(/\barm(s|or|our)|weapon|outfitter|fighter|quartermaster/.test(label))return 'arms';
  if(/tailor|cloth|weaver|jewell/.test(label))return 'tailor';
  if(/innkeeper|inn\b|tavern|lodging|alehouse|pub|casino/.test(label))return 'tavern';
  if(/banquet|dining|kitchen|cook|palace|feast/.test(label))return 'feast';
  if(/grocer|baker|butcher|food|fishmonger|provision|farm|orchard/.test(label))return 'grocer';
  if(/merchant|market|shop|trader|trade|vendor/.test(label))return 'trader';
  if(/camp|bandit|lair|refuge|hunting|traveller/.test(label))return 'camp';
  if(/house|home|residen|cottage|domestic|borough|estate|lodger/.test(label))return modern?'modern':'home';
  if(modern)return 'modern';
  if(/ruin|dungeon|underworld|abandon|wreck|cave|cavern/.test(label))return 'ruin';
  return 'home';
 };
 let catalogue=null,pools=new Map(),siteCache=new Map(),plans=new WeakMap(),stockCache=new WeakMap(),owner=null,net=null,planCount=0;
 function reset(){if(owner!==s||net!==UT.network()){owner=s;net=UT.network();siteCache.clear();plans=new WeakMap();stockCache=new WeakMap();planCount=0}}
 function items(){if(catalogue?.cat===CAT)return catalogue.rows;const rows=Object.values(CAT.templates).filter(t=>t.availability==='active'&&!t.boundQuestId&&!t.artifact&&!t.tags?.includes('aetherCapsule')&&!t.tags?.includes('fieldStock')&&(!(globalThis.MaxxiaFieldCarryModels?.descriptor(t.id)?.kind==='sample')||['MX-UG-66084','MX-UG-66085'].includes(t.id))&&!t.id.includes('Testing')&&MaxxiaEquipment.hasModel(t.id)&&t.baseValue<=420&&!/testing|developer|practice kit|quest|parcel/i.test(t.displayName));catalogue={cat:CAT,rows};pools.clear();return rows}
 function pool(key,modern){items();const id=key+'|'+modern;if(pools.has(id))return pools.get(id);
  const re=key.startsWith('@')?null:new RegExp('(?:^|[^a-z])(?:'+key+')(?:$|[^a-z])','i');
  const rows=items().filter(t=>{
   const phase=ITExpansion.phaseOf(t.id),modernItem=/^IT1[2-6]$/.test(phase??'')||['IT04','IT05'].includes(phase);
   if(modernItem&&!modern)return false;if(t.furniture&&Math.max(t.furniture.w,t.furniture.d,t.furniture.h)>.95)return false;
   if(key==='@book')return t.tags.includes('BK');
   if(key==='@weapon')return t.family==='weapon'&&t.baseValue<=220&&!/staff|crossbow|greatblade|polearm|war bow|rifle/i.test(t.displayName);
   if(key==='@armor')return (t.family==='armor'||t.family==='shield')&&t.baseValue<=220;
   if(key==='@ammo')return t.family==='ammunition';
   if(key==='@clothing')return ['clothing','apparel'].includes(t.family)||t.tags.includes('IT03')&&t.slots?.length&&!/ring|pendant/i.test(t.displayName);
   if(key==='@jewelry')return /ring|pendant|necklace|amulet|bracelet/i.test(t.displayName)&&!!t.slots?.length;
   if(key==='@medicine')return phase==='IT07'||modern&&phase==='IT13'||t.family==='potion'&&t.baseValue<70;
   if(key==='@noviceScroll')return phase==='IT06'&&/^Novice/.test(t.displayName);
   if(key==='@reagent')return !!t.reagent&&t.baseValue<=25;
   if(key==='@food')return !!MaxxiaHearthHome.FOOD_DATA[t.id]?.edible&&!MaxxiaHearthHome.FOOD_DATA[t.id]?.curse;
   if(!re.test(t.displayName))return false;
   if((t.reagent||t.plant||t.family==='reagent')&&!MaxxiaHearthHome.FOOD_DATA[t.id]?.edible)return false;
   // Avoid finding a whole cupboard merely because its name contains "cup".
   return !t.reading&&(!t.furniture||Math.max(t.furniture.w,t.furniture.d,t.furniture.h)<=.62)&&!['weapon','armor','ammunition'].includes(t.family)&&!t.boundQuestId;
  });
  pools.set(id,rows);return rows
 }
 function choose(pattern,seed,mode,reg,modern,used,stock=null){
  if(pattern==='@book'){const ids=BookDistribution.select(seed,reg,mode,2,{skillRatio:['academy','scholar','shrine'].includes(mode)?.7:.15});return ids.find(id=>!used.has(id))??ids[0]}
  let rows=pool(pattern,modern);if(stock){const matched=rows.filter(t=>stock.has(t.id));if(matched.length)rows=matched;}
  const n=rows.length;if(!n)return null;for(let i=0;i<Math.min(n,24);i++){const t=rows[(hash(seed+'|'+i)%n)];if(!used.has(t.id))return t.id}return rows[hash(seed)%n].id
 }
 function referenceBooks(seed,mode,reg,count){
  const idx=BookDistribution.index(),skills=mode==='academy'?[...LV.groups.Magic,'Alchemy','Science','Aetheric']:mode==='shrine'?['Restoration','Mysticism','Spirit Speech','Elder Tongue','Enchanting','First Aid']:LV.skills;
  const order=skills.slice().sort((a,b)=>hash(seed+'|'+a)-hash(seed+'|'+b));
  const local=idx.local.get(reg)??idx.ordinary,seen=new Set(),out=[];
  const sn=Math.round(count*(mode==='academy'?.78:.52));
  for(let i=0;i<sn;i++){const skill=order[i%order.length],rows=idx.skills.get(skill)??[];for(let j=0;j<rows.length;j++){const id=rows[(hash(seed+'|skill|'+skill+'|'+Math.floor(i/order.length))+j)%rows.length].id;if(!seen.has(id)){seen.add(id);out.push(id);break}}}
  for(let i=0;i<local.length&&out.length<count;i++){const id=local[(hash(seed+'|lore')+i*17)%local.length].id;if(!seen.has(id)){seen.add(id);out.push(id)}}
  return out;
 }
 function siteRows(p){const [x,y,z]=p,tx=Math.floor(x/64),tz=Math.floor(z/64),tile=[tx,Math.floor(y/16),tz].join(','),X=tx*64+32,Z=tz*64+32;if(siteCache.has(tile))return siteCache.get(tile);
  const a=[...(y<0?MaxxiaEngine.deepPOIs(X,y,Z,88,24):[]),...(y<-65?MaxxiaEngine.underworldSites(X,y,Z,88):MaxxiaEngine.imperialPOIs(X,Z,98))];
  let baked=[];if(y>=-65)baked=(globalThis.iw07Network?.pois?.sites??[]).filter(r=>Math.abs(r.origin[0]-X)<140&&Math.abs(r.origin[2]-Z)<140);
  const rows=[...new Map([...a,...baked].map(r=>[r.id,r])).values()];siteCache.set(tile,rows);if(siteCache.size>96)siteCache.delete(siteCache.keys().next().value);return rows
 }
 function context(r){
  const p=r.p,[x,y,z]=p,reg=BookDistribution.regionAt(x,z),modern=ITExpansion.modernAt(x,z);
  const q=y>=-65?MaxxiaEngine.iw08Parcel(x,z):null;
  if(q?.inside&&q.b&&q.n&&(q.architecture?y>=q.n.y+q.architecture.minY&&y<=q.n.y+q.architecture.maxY:Math.abs(y-q.n.y)<8)){const {lot,type}=q.b,census=globalThis.iw07Network?.census,site=census?.sites[lot.x+','+lot.z],keeper=census?.people[site?.keeper],label=[type.name,type.guildOffice,keeper?.role,lot.special,type.district,q.architecture?.levels?.find(a=>a.floor===Math.floor((y-q.n.y)/4))?.purpose].join(' ').toLowerCase(),mode=classify(label,modern);
   return {mode,reg,modern,kind:'town',label,house:q,keeper,site,private:lot.special!=='ruin',key:lot.x+','+lot.z};
  }
  for(const site of siteRows(p)){
   if(site.underworld||y<-65){
    const module=site.modules?.find(m=>m.box?.length===4&&x>=m.box[0]&&x<=m.box[2]&&z>=m.box[1]&&z<=m.box[3]&&y>=m.levels[0]-1&&y<=m.levels[1]+1);
    const room=site.rooms?.filter(a=>Math.abs(a.y-y)<3&&Math.abs(a.x-x)<=a.rx+2&&Math.abs(a.z-z)<=a.rz+2).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
    if(!module&&!room)continue;
    const label=[module?.category,module?.name,room?.kind,site.name,'underworld'].join(' ').toLowerCase();return {mode:classify(label,modern),reg,modern,kind:'underworld',label,site,key:site.id,private:!!room?.safe};
   }
   const d=[...(site.design?.devices??[]),...(site.adFixtures??[])].find(v=>v.kind===r.kind&&v.at.every((v,i)=>v+site.origin[i]===p[i]));if(!d)continue;
   const label=[site.category,site.name,site.design.story?.family].join(' ').toLowerCase(),privateSite=site.category?.startsWith('guild-')||!!site.npcs?.length&&/inn|market|shop|settlement|house|academy|guild|farm|temple/.test(label);
   return {mode:classify(label,modern),reg,modern,kind:'poi',label,site,key:site.id,private:privateSite};
  }
  return {mode:y<-65?'ruin':'wild',reg,modern,kind:y<-65?'underworld':'wild',key:p.join(','),private:false,label:'abandoned'};
 }
 function flagBase(r){return 'cd01.'+r.p.join('.')+'.'+r.kind}
 function mark(r){s.flags[flagBase(r)+'.removed']=true}
 function taken(plan,i){return !!s.flags[plan.key+'.'+i]}
 function owned(plan){const c=plan.context;return !c.private||c.house&&iw08Deed(c.house.n,c.house.b.lot,c.house.b.type).owned}
 function academic(c){return ['academy','scholar','shrine'].includes(c.mode)}
 function shelfNative(r){return r.kind!=='bookcase';}
 function build(r){
  const context0=context(r),{mode,reg,modern,kind,keeper,site}=context0,key=flagBase(r),seed=String(MaxxiaEngine.imperialSeed())+'|'+key+'|'+context0.key;
  const variants=ensembles[mode]??[themes[mode]],ensemble=variants[hash(seed+'|ensemble')%variants.length];
  const plan={r,key,context:context0,theme:r.kind==='bookcase'&&academic(context0)?(mode==='academy'?'Witches’ research collection':mode==='shrine'?'Temple library':'Reference collection'):ensemble[0],rows:[]};if(s.flags[key+'.removed'])return plan;
  const nativeCount=r.kind==='bookcase'?MI.ids(s.inventoryState,UT04.id(r.p)).reduce((n,id)=>n+(s.inventoryState.instances[id]?.quantity??0),0):0;
  if(r.kind==='bookcase'&&nativeCount>12)return plan;
  if(r.kind==='armorStand'){
   if(MI.ids(s.inventoryState,UT04.id(r.p)).length)return plan;
   const set=modern?['leather-armor','reinforced-leather-armor','combat-armor','riot-armor'][hash(seed)%4]:String(hash(seed)%12).padStart(2,'0'),prefix=modern?'MX-IT16-'+set+'-':'MX-IT02-'+set+'-';
   const pieces=items().filter(t=>t.id.startsWith(prefix)&&t.slots.length&&t.slots[0]!=='offhand'&&t.baseValue<=220);
   plan.theme='Equipment on display';for(let i=0;i<pieces.length;i++)plan.rows.push({id:pieces[i].id,i,slot:{x:0,y:.9,z:0,w:.25,d:.25,h:.25}});return plan
  }
  if(r.kind==='foodPlatter'){
   if(MI.ids(s.inventoryState,UT04.id(r.p)).length)return plan;
   const candidates=pool('@food',modern),foods=['bread|roll|cheese','apple|pear|cabbage|carrot','pie|roast|cake|stew'],used=new Set();
   plan.theme='A meal laid out';for(let j=0;j<3;j++){let a=candidates.filter(t=>new RegExp(foods[j],'i').test(t.displayName)&&!used.has(t.id));if(!a.length)a=candidates.filter(t=>!used.has(t.id));if(!a.length)continue;const t=a[hash(seed+'|dish|'+j)%a.length];used.add(t.id);plan.rows.push({id:t.id,i:j,slot:{x:(j%2-.5)*.23,y:.085,z:(Math.floor(j/2)-.5)*.22,w:.21,d:.20,h:.22}})}return plan
  }
  // Native book and quest documents remain where authored. Existing census
  // table display is kept at the centre and accessible by its old quest ID.
  const legacy=r.kind==='table'&&site?.decor?.some(([x,z])=>x===r.p[0]&&z===r.p[2]);
  const h=hash(seed),shelf=r.kind==='bookcase',table=r.kind==='table',library=shelf&&academic(context0),slots=[];
  if(library){for(let f=(s.flags['bk04.shelf.'+r.p.join('.') ]||nativeCount?2:0);f<4;f++)for(let j=0;j<6;j++)slots.push({x:-.315+j*.126,y:(f>>1)+(f%2?.55:.09),z:.12,w:.115,d:.42,h:.37})}
  else if(shelf){for(let f=(s.flags['bk04.shelf.'+r.p.join('.')]?2:Math.ceil(nativeCount/6));f<4;f++)for(let j=0;j<3;j++)slots.push({x:-.26+j*.26,y:(f>>1)+(f%2?.55:.09),z:.12,w:.22,d:.42,h:.36})}
  else if(table){
   if(!legacy&&['arms','smith','barracks'].includes(mode)){slots.push({x:0,y:.85,z:-.17,w:.75,d:.28,h:.24},{x:-.25,y:.85,z:.24,w:.22,d:.23,h:.23},{x:0,y:.85,z:.24,w:.22,d:.23,h:.23},{x:.25,y:.85,z:.24,w:.22,d:.23,h:.23})}
   else for(const z of [-.24,.24])for(const x of [-.25,.25])slots.push({x,y:.85,z,w:legacy?.19:.33,d:legacy?.19:.34,h:.46});
   if(!legacy&&!['arms','smith','barracks'].includes(mode))slots.push({x:0,y:.85,z:0,w:.19,d:.19,h:.28});
  }else{
   // Existing chest/barrel remains usable; objects only on the lid, not the
   // path, controls, traps, stairs, or the furniture collision envelope.
   if(kind==='town'&&context0.mode==='home'&&h%4!==0)return plan;
   if(kind!=='town'&&h%4===0)return plan;
   for(const x of [-.19,.19])slots.push({x,y:r.kind==='barrel'?.905:.885,z:0,w:.27,d:.34,h:.39});
  }
  let count=library?17+h%8:shelf?8+h%5:table?3+h%Math.max(1,slots.length-2):1+h%2;count=Math.min(count,slots.length);
  const patterns=ensemble.slice(1),used=new Set();let stock=null;if(keeper&&kind==='town'&&['trader','grocer','arms','tailor','alchemy','smith','tavern'].includes(mode)){stock=stockCache.get(keeper);if(!stock){stock=new Set(ITExpansion.stock(keeper).map(t=>t.id));stockCache.set(keeper,stock)}}
  const reference=library?referenceBooks(seed,mode,reg,count):[];
  const shift=table?0:h%patterns.length;
  for(let i=0;i<count;i++){
   let item=reference[i]??null;for(let j=0;j<patterns.length&&!item;j++){item=choose(patterns[(i+shift+j)%patterns.length],seed+'|item|'+i+'|'+j,mode,reg,modern,used,stock)}
   if(!item||!MaxxiaEquipment.hasModel(item))continue;used.add(item);plan.rows.push({id:item,i,slot:slots[i]})
  }
  // Stand the books in small, close clusters, rather than uniform individual
  // gaps. The widths fit the actual bindings and never cross the shelf edges.
  if(library){const tiers=new Map();for(const row of plan.rows){const k=row.slot.y;if(!tiers.has(k))tiers.set(k,[]);tiers.get(k).push(row)}for(const rows of tiers.values()){const widths=rows.map(row=>Math.min(.115,Math.max(.035,(CAT.templates[row.id].reading?.binding?.thickness??.055)+.023))),total=widths.reduce((a,b)=>a+b,0)+Math.max(0,rows.length-1)*.01;let x=-total/2;rows.forEach((row,i)=>{row.slot.w=widths[i];row.slot.x=x+widths[i]/2;x+=widths[i]+.01})}}
  return plan
 }
 function admit(r){if(!kinds.has(r.kind)||!iwActive()||!s||s.loc!=='island')return null;reset();if(plans.has(r))return plans.get(r);const plan=build(r);plans.set(r,plan);planCount++;return plan}
 function get(r){reset();return plans.get(r)}
 const bounds=new WeakMap(),storyCache=new Map();
 function model(plan,row){if(row.mesh&&row.meshDir===plan.r.dir)return row.mesh;const e=MaxxiaEquipment,item=iwThing(row.id),v=e.itemMesh(item);if(!v?.length)return null;let b=bounds.get(v);
  if(!b){const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[i+j]);hi[j]=Math.max(hi[j],v[i+j])}b={lo,hi,span:hi.map((v,i)=>Math.max(.001,v-lo[i]))};bounds.set(v,b)}
  const {r,key}=plan,{slot}=row,{lo,hi,span}=b,forward=A.DIRS[r.dir%4],side=[forward[2],0,-forward[0]],t=CAT.templates[row.id],book=!!t.reading;
  // Fit the real mesh, in its native metric proportions, within a nonoverlap
  // display slot. Books stand upright; long equipment is turned flat as needed.
  let axes=[side,[0,1,0],forward],extent=span.slice();
  if(book&&r.kind==='bookcase'){axes=[forward.map(v=>-v),side.map(v=>-v),[0,1,0]];extent=[span[1],span[2],span[0]]}
  else if(span[1]>.9*slot.h&&span[1]>span[0]*1.7&&span[1]>span[2]*1.7&&r.kind==='table'){axes=[[0,1,0],side,forward];extent=[span[1],span[0],span[2]]}
  const scale=Math.min(1,slot.w/extent[0],slot.h/extent[1],slot.d/extent[2]),basis=axes.map(a=>a.map(v=>v*scale));
  const centre=[r.p[0]+.5+side[0]*slot.x+forward[0]*slot.z,r.p[1]+slot.y+extent[1]*scale/2,r.p[2]+.5+side[2]*slot.x+forward[2]*slot.z],delta=lo.map((v,i)=>-(v+hi[i])/2);
  const p=centre.map((v,j)=>v+basis[0][j]*delta[0]+basis[1][j]*delta[1]+basis[2][j]*delta[2]),radius=[0,1,2].map(j=>span.reduce((v,n,i)=>v+Math.abs(basis[i][j])*n/2,0));
  row.meshDir=r.dir;return row.mesh={item,p,basis,centre,radius,id:key+':'+row.i}
 }
 function live(plan){return !!plan&&UT.network().get(plan.r.p)===plan.r&&!s.flags[plan.key+'.removed']&&A.markerInfo(MaxxiaEngine.mxRead(plan.r.p))?.kind===plan.r.kind}
 function entries(plan){if(!live(plan))return [];return plan.rows.filter(row=>!taken(plan,row.i))}
 function visible(plan,row,range=3.2){if(!live(plan)||taken(plan,row.i))return false;if(plan.r.kind==='armorStand'){const p=plan.r.p,eye=MaxxiaEngine.position().eye;return Math.hypot(p[0]+.5-eye[0],p[1]+1-eye[1],p[2]+.5-eye[2])<range}const m=model(plan,row);if(!m)return false;const eye=MaxxiaEngine.position().eye,delta=m.centre.map((v,i)=>v-eye[i]),dist=Math.hypot(...delta);if(dist>range+.12)return false;const h=MaxxiaEngine.surface(eye,delta.map(v=>v/Math.max(.001,dist)),Math.max(.01,dist-.04),'solid');return !h||h.cell?.every((v,i)=>v===plan.r.p[i]||(i===1&&v===plan.r.p[1]+1&&plan.r.kind==='bookcase'))}
 function render(){if(!s||!iwActive()||s.loc!=='island'||!globalThis.MaxxiaEquipment)return;reset();const {feet,eye,yaw,pitch}=MaxxiaEngine.position(),f=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)],rank=r=>{const d=[r.p[0]+.5-eye[0],r.p[1]+(r.kind==='bookcase'||r.kind==='armorStand'?1:.7)-eye[1],r.p[2]+.5-eye[2]],dist=Math.hypot(...d),alignment=d.reduce((n,v,i)=>n+v*f[i],0)/Math.max(.01,dist);return dist+(alignment<-.15?5:alignment<.25?2:0)};const rows=UT.network().nearby(feet,18).filter(r=>plans.has(r)).sort((a,b)=>rank(a)-rank(b));let count=0,newMeshes=0;
  for(const r of rows){const plan=plans.get(r);if(s.flags[plan.key+'.removed']||!plan.rows.length)continue;
   if(r.kind==='armorStand'){const f=A.DIRS[r.dir%4],gear=plan.rows.filter(row=>!taken(plan,row.i)).map(row=>iwThing(row.id));if(gear.length&&count<96){if(!plan.standReady&&newMeshes>=4)continue;if(!plan.standReady)newMeshes++;plan.standReady=true;if(MaxxiaEquipment.offerClutterStand(gear,[r.p[0]+.5,r.p[1]+.1,r.p[2]+.5],Math.atan2(f[2],f[0])-Math.PI/2,plan.key))count++}continue}
   for(const row of plan.rows){if(count>=96)return;if(taken(plan,row.i))continue;if(!row.mesh&&newMeshes>=4)continue;if(!row.mesh)newMeshes++;const m=model(plan,row);if(m){globalThis.MaxxiaPhysics?.observe(m,()=>detach(plan,row,m));if((MaxxiaEquipment.offerClutter??MaxxiaEquipment.offerWorld)(m.item,m.p,m.basis,m.id))count++}}
  }
 }
 function authorized(cmd){if(!s||!iwActive()||s.loc!=='island'||!Array.isArray(cmd.p)||cmd.p.length!==3||!cmd.p.every(Number.isInteger))return null;const r=UT.network().get(cmd.p),plan=r&&get(r),row=plan?.rows.find(q=>q.i===cmd.i&&q.id===cmd.item);return row&&visible(plan,row)&&cmd.stolen===!owned(plan)&&(!cmd.stolen||Interaction.sneaking())?{plan,row}:null}
 function take(plan,row){if(!visible(plan,row))return false;const stolen=!owned(plan);if(stolen&&!Interaction.sneaking()){Interaction.refuse(Interaction.owner(plan.context));return false}const cmd={type:'clutterTake',p:plan.r.p.slice(),i:row.i,item:row.id,stolen};const res=commitItem(cmd,st=>{st.flags[plan.key+'.'+row.i]=true});if(!res)return false;if(stolen){LV.used('Sneak');checkpoint()}note((stolen?'Taken (theft): ':'Taken: ')+CAT.templates[row.id].displayName);cue('confirm');return true}
 function show(plan,selected=null){if(!plan||!selected)return false;return take(plan,selected)}
 function raybox(o,d,m){let lo=0,hi=3.2;for(let i=0;i<3;i++){const a=m.centre[i]-m.radius[i]-.018,b=m.centre[i]+m.radius[i]+.018;if(Math.abs(d[i])<1e-7){if(o[i]<a||o[i]>b)return null;continue}let x=(a-o[i])/d[i],y=(b-o[i])/d[i];if(x>y)[x,y]=[y,x];lo=Math.max(lo,x);hi=Math.min(hi,y);if(lo>hi)return null}return lo}
 function focus(existingHit=undefined){if(!s||!iwActive()||s.loc!=='island'||grip)return null;reset();const {eye,yaw,pitch}=MaxxiaEngine.position(),d=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)],hit=existingHit===undefined?MaxxiaEngine.aimSurface('selectable',3.2):existingHit,limit=hit?.position?Math.hypot(...hit.position.map((v,i)=>v-eye[i])):3.2;let best=null;
  for(const r of UT.network().nearby(eye,4)){const plan=plans.get(r);if(!plan||!live(plan)||r.kind==='armorStand')continue;for(const row of entries(plan)){if(!row.mesh)continue;const m=model(plan,row);if(!m)continue;const t=raybox(eye,d,m);if(t!==null&&(t<=limit+.06||hit?.cell?.every((v,i)=>v===r.p[i]||i===1&&r.kind==='bookcase'&&v===r.p[i]+1)&&visible(plan,row))&&(!best||t<best.t))best={plan,row,t}}}
  return best
 }
 function aimed(){const best=focus();if(!best)return false;const {plan,row}=best;if(CAT.templates[row.id].reading)return BookServices.open(row.id,{source:plan.theme,stolen:!owned(plan),access:()=>visible(plan,row),take:()=>take(plan,row),back:play});take(plan,row);return true
 }
 function hint(hit){const f=focus(hit);if(!f)return '';const t=CAT.templates[f.row.id];return t.displayName+'\n'+t.baseValue+' gold · '+(t.weightGrams/1000).toFixed(2)+' kg\nE '+(t.reading?'Read':owned(f.plan)?'Take':'Owned · Ctrl + E to steal')}
 function interact(r){const plan=get(r);if(!plan||!['table','bookcase','armorStand','foodPlatter'].includes(r.kind))return false;if(r.kind==='armorStand'){const row=entries(plan)[0];if(row){take(plan,row);return true}}return false}
 function detach(plan,row,m,removed=false){if(!removed&&!live(plan)||taken(plan,row.i)||!m||!CAT.templates[row.id]||plan.r.kind==='armorStand')return null;const st=MI.clone(s.inventoryState),inv='pile:'+st.nextPile++,p=m.centre.slice();p[1]-=m.radius[1];if(!MaxxiaSpace.positionValid(p))return null;
  try{MaxxiaItemCore.addInventory(st,inv,'pile',null,'player');const uid=MaxxiaItemCore.issue(CAT,st,inv,row.id,{owner:'player'});st.piles.push({inventoryId:inv,mapId:'island',x:p[0],z:p[2],height:p[1]+.015,pose:[0,0,0],mode:'fixed'});st.revision++;MI.validate(CAT,st);s.inventoryState=st;s.flags[plan.key+'.'+row.i]=true;if(!owned(plan))s.flags['ia.owner.'+uid]=true;spatialInvalidateInventory();return dressing.itemId(uid)}catch(e){console.warn('Physical clutter admission failed',e);return null}}
 function remove(r){const p=get(r);if(p){if(globalThis.MaxxiaPhysics?.ready())for(const row of p.rows.filter(q=>!taken(p,q.i)).slice(0,24)){const m=model(p,row);if(m)detach(p,row,m,true)}mark(r)}}
 // Dungeon vignettes beside actual cache/furniture positions. Candidate
 // coordinates are deterministic; the POI admission verifies live air, floor
 // and backing. The graph excludes the certified main routes and switches.
 function deepProps(site){
  const k='deep|'+MaxxiaEngine.imperialSeed()+'|'+site.id;if(storyCache.has(k))return storyCache.get(k);
  const reg=BookDistribution.regionAt(site.origin[0],site.origin[2]),modern=ITExpansion.modernSite(site),out=[],used=new Set(),reserve=new Set(site.design.devices.map(d=>d.at.join(',')));
  const routes=[...(site.routes3??[]).map(r=>r.points),...(site.paths3??[])].filter(Array.isArray);
  const safe=p=>!routes.some(path=>path.some((b,i)=>{if(!i||!Array.isArray(b)||b.length!==3)return false;const a=path[i-1];if(!Array.isArray(a)||a.length!==3)return false;const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((p[0]+.5-a[0])*dx+(p[2]+.5-a[2])*dz)/(dx*dx+dz*dz||1)));return Math.abs(p[1]-a[1]-(b[1]-a[1])*t)<1.6&&Math.hypot(p[0]+.5-a[0]-dx*t,p[2]+.5-a[2]-dz*t)<1.45}));
  for(const c of site.caches){
   const p=c.p,room=site.rooms.filter(a=>Math.abs(a.y-p[1])<3&&Math.abs(a.x-p[0])<=a.rx+2&&Math.abs(a.z-p[2])<=a.rz+2).sort((a,b)=>Math.hypot(a.x-p[0],a.z-p[2])-Math.hypot(b.x-p[0],b.z-p[2]))[0];
   if(room?.safe||site.npcs.some(n=>Math.hypot(n.p[0]-p[0],n.p[1]-p[1],n.p[2]-p[2])<7))continue;
   const module=site.modules?.find(m=>p[0]>=m.box[0]&&p[0]<=m.box[2]&&p[2]>=m.box[1]&&p[2]<=m.box[3]&&p[1]>=m.levels[0]-1&&p[1]<=m.levels[1]+1),mode=classify([module?.category,module?.name,room?.kind,site.name,'underworld'].join(' ').toLowerCase(),modern),patterns=themes[mode].slice(1);
   const dirs=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
   for(let j=0;j<2;j++){const h=hash(c.id+'|'+j),d=dirs[(h+j)%4],world=p.map((v,i)=>v+d[i]),at=world.map((v,i)=>v-site.origin[i]),key=at.join(',');if(reserve.has(key)||!safe(world))continue;
    const item=choose(patterns[h%patterns.length],c.id+'|scene|'+j,mode,reg,modern,used),t=CAT.templates[item];if(!t||['weapon','armor','shield','ammunition'].includes(t.family)||t.furniture&&Math.max(t.furniture.w,t.furniture.d,t.furniture.h)>.42)continue;
    reserve.add(key);used.add(item);out.push({id:'cd-deep-'+c.id+'-'+j,at,item,quantity:1,wall:true});
   }
  }
  if(storyCache.size>=128)storyCache.delete(storyCache.keys().next().value);storyCache.set(k,out);return out;
 }
 // Site-specific floor dressing: choose complementary objects around the
 // authored clue positions, never invent a structure or replace a clue.
 function storyProps(site){
  const cacheKey=MaxxiaEngine.imperialSeed()+'|'+site.id;if(storyCache.has(cacheKey))return storyCache.get(cacheKey);
  const anchors=site.design.story?.props??[];if(!anchors.length)return [];
  const label=[site.category,site.name,site.design.story?.family].join(' ').toLowerCase(),modern=ITExpansion.modernSite(site),mode=classify(label,modern),reg=BookDistribution.regionAt(site.origin[0],site.origin[2]),patterns=themes[mode].slice(1),used=new Set(),positions=new Set([...(site.design.story?.documents??[]),...anchors,...(site.design.devices??[]),...ITExpansion.extraProps(site),...BookDistribution.props(site)].map(a=>a.at.join(','))),out=[];
  const offs=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];for(let j=0;j<Math.min(4,anchors.length);j++){const a=anchors[j];for(let i=0;i<2;i++){const h=hash(site.id+'|'+j+'|'+i),o=offs[h%4],at=a.at.map((v,k)=>v+o[k]),key=at.join(',');if(positions.has(key))continue;const item=choose(patterns[(h>>>5)%patterns.length],site.id+'|'+j+'|'+i,mode,reg,modern,used);if(!item)continue;const t=CAT.templates[item];if(t.furniture&&Math.max(t.furniture.w,t.furniture.d,t.furniture.h)>.45||['weapon','armor'].includes(t.family))continue;used.add(item);positions.add(key);out.push({id:'cd04-'+j+'-'+i,at,item,quantity:1})}}
  if(storyCache.size>=128)storyCache.delete(storyCache.keys().next().value);storyCache.set(cacheKey,out);return out
 }
 return {themes,ensembles,classify,pool,context,admit,get,model,entries,render,authorized,take,detach,show,aimed,focus,hint,interact,remove,shelfNative,storyProps,deepProps,stats:()=>({planCount,cacheSites:siteCache.size,pools:pools.size})}
})();globalThis.MaxxiaClutter=Clutter;
