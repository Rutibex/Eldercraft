// IT11: content catalogue integration. No new save schema; all new objects use ordinary inventory instances.
const ITExpansion=(()=>{
 const data=globalThis.MaxxiaData.ITExpansion, byPhase=new Map();
 for(const row of data.items){if(!byPhase.has(row.phase))byPhase.set(row.phase,[]);byPhase.get(row.phase).push(row.id)}
 const hash=str=>{let n=2166136261;for(const c of String(str))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0};
 const phaseMap=new Map(data.items.map(x=>[x.id,x.phase])),phaseOf=id=>phaseMap.get(id);
 const titles={BK:'Imperial Library',IT01:'Traditional arms',IT02:'Armor and shields',IT03:'Clothing and jewelry',IT04:'Powder-tech',IT05:'Aether equipment',IT06:'Inscribed scrolls',IT07:'Medicine',IT08:'Portable objects',IT09:'Furnishing',IT10:'Signs and collectibles',IT12:'Modern weapons and ammunition',IT13:'Modern medicine and drinks',IT14:'Modern clutter and collectibles',IT15:'Modern furnishings and industry',IT16:'Modern armor and clothing',IT17:'Food, drink and planting stock'};
 function phases(npc){const role=[npc?.role,npc?.service,npc?.faction,npc?.b?.faction].join(' ').toLowerCase(),set=new Set();
  if(/arms|weapon|smith|fighter|guard|soldier|outfitter|quartermaster|merchant|trader/.test(role))for(const v of ['IT01','IT02','IT04','IT12','IT16'])set.add(v);
  if(/engineer|artificer|smith|merchant|trader|academy/.test(role)){set.add('IT05');set.add('IT12');}
  if(/scholar|witch|academy|magister|mage|priest|librar|merchant|trader/.test(role))set.add('IT06');
  if(/alchemist|apothecary|healer|herbalist|merchant|trader/.test(role)){set.add('IT07');set.add('IT13');}
  if(/innkeeper|lodging|tavern|bard|tailor|cloth|merchant|trader|provision|outfitter/.test(role))for(const v of ['IT03','IT08','IT09','IT10','IT14','IT15','IT16'])set.add(v);
  if(/merchant|trader|provision|innkeeper|lodging|tavern|farmer|cook|baker|grocer|butcher|fish|food|market|herbalist/.test(role))set.add('IT17');
  if(/merchant|trader|book|scholar|witch|academy|magister|mage|priest|librar|innkeeper|scribe|arms company|fighter|smith|engineer|alchemist|herbalist|grocer|farmer/.test(role))set.add('BK');
  if(!set.size&&/shop|trade|repair/.test(role)){set.add('IT08');set.add('IT14');}
  return set;
 }
 function allowed(npc,id){return phases(npc).has(phaseOf(id))&&(phaseOf(id)!=='BK'||BookDistribution.available(npc,id))}
 function stock(npc){const p=phases(npc),rows=data.items.filter(x=>x.phase!=='BK'&&p.has(x.phase)).map(x=>CAT.templates[x.id]).filter(Boolean).concat(p.has('BK')?BookDistribution.stock(npc).map(id=>CAT.templates[id]):[]);const at=npc?.station,province=Array.isArray(at)?globalThis.MaxxiaEngine?.imperialInfo?.(at[0],at[2])?.province:null,role=[npc?.role,npc?.service,npc?.faction].join(' ');if(['rustlands','aether'].includes(province)&&/arms|weapon|smith|engineer|artificer|merchant|trader/i.test(role)){const family=province==='aether'?'Energy Weapons':'Guns',rank=t=>t.weapon?.skillFamily===family?0:t.tags?.includes('IT12')&&t.family==='ammunition'?1:2;rows.sort((a,b)=>rank(a)-rank(b))}return rows}
 function ensureScroll(uid){const x=s?.inventoryState?.instances[uid],t=CAT.templates[x?.templateId];if(!t?.itSpell||!s.inventoryState.inventories.bag.instanceIds.includes(uid)||EN.lookup(uid))return;EN.bind(uid,1,[t.itSpell])}
 let lastInventory=null,lastRevision=-1;
 function ensureScrolls(){if(!s?.en01)return;const st=s.inventoryState;if(st===lastInventory&&st.revision===lastRevision)return;lastInventory=st;lastRevision=st.revision;for(const uid of MI.ids(st,'bag'))ensureScroll(uid)}
 function modernAt(x,z){return ['rustlands','ironspine','aether'].includes((globalThis.MaxxiaArchitect?.architectureRegionAt(x,z,globalThis.iw07Network)??globalThis.MaxxiaEngine?.imperialInfo?.(x,z)?.province))}
 function extraLoot(c,r){const h=hash(c.id+'|IT11'),deep=r.p[1]<-65,modern=modernAt(r.p[0],r.p[2]);const phase=h%7===0?'IT17':modern?['IT12','IT13','IT14','IT14','IT15','IT16'][h%6]:deep?['IT01','IT02','IT05','IT06','IT07','IT10'][h%6]:['IT01','IT03','IT06','IT07','IT08','IT10'][h%6];if(h%(modern?2:4)!==0)return [];
  const pool=phase==='IT17'?byPhase.get(phase).filter(id=>globalThis.MaxxiaHearthHome.FOOD_DATA[id]?.edible&&!globalThis.MaxxiaHearthHome.FOOD_DATA[id].curse):byPhase.get(phase),list=phase==='IT15'?pool.filter(id=>CAT.templates[id].weightGrams<=6500):pool,choices=list.length?list:byPhase.get('IT14'),id=choices[(h>>>8)%choices.length],t=CAT.templates[id];if(!t)return [];const rows=[[id,t.family==='ammunition'?8:1]];if(t.weapon?.ammoId&&t.weapon.ammoId!==t.id&&CAT.templates[t.weapon.ammoId])rows.push([t.weapon.ammoId,8]);return rows
 }
 // Populate around existing authored environmental-story sites using the same
 // checked floor/air admission as story objects. Stable IDs; no repeated loot.
 function modernSite(site){return ['rustlands','ironspine','aether'].includes(site?.architecture??site?.province)||!!site?.origin&&modernAt(site.origin[0],site.origin[2])}
 const dressingCache=new Map();
 function extraProps(site){const props=site.design.story?.props??[],modern=modernSite(site),h=hash(site.id+'|IT11');
  if(!modern){if(!props.length)return [];const foodSite=/farm|inn|tavern|kitchen|banquet|market|cottage|house|camp/i.test([site.name,site.category].join(' ')),food=byPhase.get('IT17').filter(id=>{const d=globalThis.MaxxiaHearthHome.FOOD_DATA[id];return d?.edible&&!d.curse&&['produce','bakery','meal','drink'].includes(d.category)}),group=foodSite&&food.length?food:byPhase.get('IT08'),other=(foodSite&&food.length?food:byPhase.get('IT10').filter(id=>CAT.templates[id].furniture.w<=.31));return props.slice(0,3).map((p,j)=>({id:'it11-'+j,at:p.at.map((v,i)=>v+(i===0?((h>>>j)&1?1:-1):0)),item:(j===2?other:group)[(h+j*131)%(j===2?other:group).length],quantity:1}))}
  const label=[site.category,site.name,site.design.story?.family].join(' ').toLowerCase(),mode=/lab|hospital|clinic|medical|science|experiment/.test(label)?'medical':/mine|workshop|forge|industrial|machine|factory|quarry/.test(label)?'industrial':/tavern|inn|casino|market|merchant/.test(label)?'market':'domestic';
  let list=dressingCache.get(mode);if(!list){const patterns={medical:/medical|injector|vial|forceps|sample|thermometer|clipboard|microscope|surgical|bandage|medicine|bottle|test tube/i,industrial:/tool|motor|gear|wrench|hammer|tape|scrap|battery|sensor|radio|oil can|cable|module|filter|machine|gauge|clipboard/i,market:/can|bottle|mug|plate|card|chip|toy|cigarette|deck|glass|box|cash|radio/i,domestic:/bottle|can|mug|plate|toy|radio|camera|book|magazine|toaster|comb|briefcase|towel|detergent|clock|telephone|globe|cigarette/i};const base=byPhase.get('IT14').filter(id=>{const t=CAT.templates[id],d=t.furniture;return d&&d.w<=.48&&d.d<=.48&&d.h<=.58&&!/ of (clubs|diamonds|hearts|spades) /i.test(t.displayName)});list=base.filter(id=>patterns[mode].test(CAT.templates[id].displayName));if(!list.length)list=base;dressingCache.set(mode,list)}
  // Anchor modern collectible clusters to already authored props and storage positions; actual floor/air admission remains in POI.seedScenes.
  const anchors=[...props,...(site.design.caches??[])].map(x=>x.at).filter(a=>Array.isArray(a)&&a.length===3).slice(0,5);
  const positions=[],seen=new Set(),offsets=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[2,0,0],[0,0,2]];
  for(let j=0;j<anchors.length&&positions.length<12;j++)for(let k=0;k<3&&positions.length<12;k++){const o=offsets[(h+j+k)%offsets.length],p=anchors[j].map((v,i)=>v+o[i]),key=p.join(',');if(seen.has(key))continue;seen.add(key);positions.push(p)}
  return positions.map((at,j)=>({id:'itmodern-'+j,at,item:list[(h+j*137)%list.length],quantity:1}))
 }

 // Civilian appearance follows stable identity; the inspect card uses the same selection.
 const wearCache=new Map(),displayCache=new Map();
 function wear(person,id){const old=person?.wear;if(!old?.length||person.wildernessSite||!/resident|guard|citizen|smith|trader|merchant|innkeeper|artisan/i.test(person.role??''))return old||[];
  const cacheKey=id+'|'+old.join(',');if(wearCache.has(cacheKey))return wearCache.get(cacheKey);
  const h=hash(id+'|IT11:wear'),region=h%12,armored=/guard/i.test(person.role??'');
  const isModern=person.station&&modernAt(person.station[0],person.station[1]),phase=isModern?'IT16':armored?'IT02':'IT03',ids=byPhase.get(phase).filter(k=>isModern?CAT.templates[k].tags.includes(armored?'Medium Armor':'modern'):k.startsWith('MX-'+phase+'-'+String(region).padStart(2,'0')+'-'));
  const taken=new Set(),result=old.map((key,j)=>{const t=CAT.templates[key],slot=t?.slots?.[0];if(!slot||taken.has(slot))return key;taken.add(slot);if(isModern&&armored&&slot==='weapon'&&h%3!==0){const province=globalThis.MaxxiaEngine?.imperialInfo?.(person.station[0],person.station[2])?.province,family=province==='aether'?'Energy Weapons':'Guns',list=MaxxiaArcadeArsenal.roster.filter(r=>r.hands===1&&CAT.templates[r.id]?.weapon?.skillFamily===family);if(list.length)return list[h%list.length].id}if(((h>>>j)&1)===0)return key;const choices=ids.filter(k=>CAT.templates[k]?.slots.includes(slot));return choices.length?choices[(h+j*113)%choices.length]:key});if(wearCache.size>=256)wearCache.delete(wearCache.keys().next().value);wearCache.set(cacheKey,result);return result
 }
 function displayItem(base,x,z){const t=CAT.templates[base];if(t?.reading){if(hash(base+'|'+x+','+z)%4===0)return base;return BookDistribution.display(base,x,z,true)??base;}if(!t||!['furniture','container','misc'].includes(t.family)||t.boundQuestId||t.reagent||t.plant||t.reading)return base;
  const key=base+'|'+x+'|'+z;if(displayCache.has(key))return displayCache.get(key);const h=hash(key+'|IT11');let result=BookDistribution.display(base,x,z)??base;if(result!==base){if(displayCache.size>=512)displayCache.delete(displayCache.keys().next().value);displayCache.set(key,result);return result;}
  if(!modernAt(x,z)&&h%4===0){const list=byPhase.get('IT17').filter(id=>{const d=globalThis.MaxxiaHearthHome.FOOD_DATA[id];return d?.edible&&!d.curse&&['produce','bakery','meal','drink'].includes(d.category)});if(list.length)result=list[(h>>>6)%list.length];}
  else if(h%2===0){const list=byPhase.get(modernAt(x,z)?'IT14':'IT08');const candidates=list.filter(id=>{const d=CAT.templates[id]?.furniture;return d&&d.w<=.43&&d.d<=.43&&d.h<=.48});if(candidates.length)result=candidates[(h>>>6)%candidates.length]}
  if(displayCache.size>=512)displayCache.delete(displayCache.keys().next().value);displayCache.set(key,result);return result
 }
 const drugAlias=id=>data.drugAliases[id]??id;
 const images=new Map();
 function drawHeld(ctx,w,h,pose,item){if(!item?.templateId?.startsWith('MX-IT')||!globalThis.MaxxiaEquipment?.heldPreview)return false;const key=MaxxiaEquipment.itemVisualSignature(item);
  let img=images.get(key);if(!img){img=new Image();img.src=MaxxiaEquipment.heldPreview(item);images.set(key,img);if(images.size>32)images.delete(images.keys().next().value)}
  if(!img.complete||!img.naturalWidth)return false;
  ctx.save();ctx.imageSmoothingEnabled=false;const size=h*.58,shift=pose.state==='draw'||pose.state==='hold'?-h*.05:0;ctx.translate(w*.67,h*.82+shift);ctx.rotate(pose.state==='swing'?-.65*(pose.p||0):-.24);ctx.drawImage(img,-size*.52,-size*.72,size,size);ctx.restore();return true
 }
 return {titles,byPhase,phaseOf,modernAt,modernSite,phases,allowed,stock,ensureScroll,ensureScrolls,extraLoot,extraProps,wear,displayItem,drugAlias,drawHeld};
})();globalThis.MaxxiaItemExpansion=ITExpansion;
