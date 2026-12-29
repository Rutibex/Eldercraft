// CR01: player-facing adapter for the pure shared recipe engine.
// Grid cells reserve live bag/voxel references, not copies. No items leave
// the pack until a validated crafting transaction commits both ledgers.
const CR01=(()=>{
 const C=globalThis.MaxxiaCrafting, A=globalThis.MaxxiaAetherstone;
 const mk=k=>'m:'+k,ik=k=>'i:'+k,refUID=k=>'u:'+k;
 const benchKey=mk(A.markerId('workbench')),saved='cr01.bookmarks';
 let owner,bench=null,grid=Array(4).fill(null),ghost=null,selectedRef=null,hoverKey=null,chosenRecipe=null,
  bookKey=benchKey,bookMode='recipes',query='',family='All',pageNo=0,craftable=false,onlyBookmarks=false,bookmarks=new Set(),entries=null,artCache=new Map();
 try{const a=JSON.parse(localStorage.getItem(saved));if(Array.isArray(a))bookmarks=new Set(a.filter(k=>typeof k==='string').slice(0,1000))}catch{}
 const persist=()=>{try{localStorage.setItem(saved,JSON.stringify([...bookmarks]))}catch{}};
 function ensure(){if(owner!==s){owner=s;bench=null;grid=Array(4).fill(null);ghost=null;selectedRef=null;hoverKey=null;chosenRecipe=null}}
 function validBench(p){if(!p||!s||s.loc!=='island'||!globalThis.MaxxiaEngine?.position)return false;try{const r=UT.network().get(p),f=MaxxiaEngine.position().feet;return r?.kind==='workbench'&&MaxxiaEngine.mxRead(p)===A.markerId('workbench')&&Math.hypot(f[0]-p[0]-.5,f[1]-p[1],f[2]-p[2]-.5)<=3.8}catch{return false}}
 function size(){ensure();if(bench&&!validBench(bench)){bench=null;grid=Array(4).fill(null);ghost=null;chosenRecipe=null}return bench?3:2}
 function resetGrid(){grid=Array(size()*size()).fill(null);ghost=null;chosenRecipe=null}
 function isEligible(cat,st,x){if(x?.templateId?.startsWith('MX-GF02-')||x?.templateId==='MX-UT04-parcel'||!x||x.owner!=='player'||x.stolen||x.boundQuestId||x.affixes.length||x.charges!==null||Object.values(st.equipment).includes(x.uid)||cat.templates[x.templateId]?.utility?.capacity||x.metadata.al05||x.metadata.coating||x.metadata.legend17||x.metadata.soul||x.metadata.magic15||x.metadata.marketStudy||x.metadata.utility18?.lit||s.en01?.bindings?.some(b=>b.uid===x.uid)||titles?.rows.has(x.uid))return false;return true}
 const typeOf=x=>x?.templateId==='MX-I278'&&x.metadata?.recipeId?'f:'+x.metadata.recipeId:x?.variantId&&C.CR03_VARIANT_BY_ID[x.variantId]?'v:'+x.variantId:x?ik(x.templateId):null;
 function supplies(cat=CAT,st=s.inventoryState,stock=MX.state().stock){
  const rows=[],known=MX.stockNames();for(const [key,n] of Object.entries(stock)){if(/^\d+$/.test(key)&&n>0&&Object.hasOwn(known,key))rows.push({ref:mk(key),key:mk(key),count:n})}
  for(const uid of st.inventories.bag.instanceIds){const x=st.instances[uid];if(isEligible(cat,st,x))rows.push({ref:refUID(uid),key:typeOf(x),count:x.quantity})}
  return rows;
 }
 function validRef(ref){return supplies().some(a=>a.ref===ref)}
 function keyForRef(ref){if(!ref)return null;if(ref.startsWith('m:'))return ref;if(ref.startsWith('u:')){const x=s.inventoryState.instances[ref.slice(2)];return typeOf(x)}return null}
 function itemSpec(cat,key){
  const id=key.slice(2);
  if(key.startsWith('v:')){const v=cat.variants[id];if(!v||v.availability!=='active'||!cat.templates[v.templateId])return null;return {id:v.templateId,opts:{materialId:v.materialId,variantId:v.id}}}
  if(key.startsWith('f:'))return cat.templates[id]?.alchemy?.kind==='potion'?{id:'MX-I278',opts:{metadata:{recipeId:id}}}:null;
  return key.startsWith('i:')&&cat.templates[id]?{id,opts:{}}:null;
 }
 function displayKey(key){if(key?.startsWith('g:'))return C.GROUP_NAMES[key];if(key?.startsWith('m:'))return MX.stockNames()[key.slice(2)]||'Material';if(key?.startsWith('v:'))return CAT.variants[key.slice(2)]?.displayName||'Unknown variant';if(key?.startsWith('f:'))return 'Formula: '+(CAT.templates[key.slice(2)]?.displayName||'Unknown');return CAT.templates[key?.slice(2)]?.displayName||'Unknown item'}
 function iconKey(key){if(!key)return '';if(key.startsWith('g:'))key=C.typesFor(key)[0];if(key.startsWith('m:'))return MX.icon(key.slice(2));if(artCache.has(key))return artCache.get(key);
  const spec=itemSpec(CAT,key),t=CAT.templates[spec?.id];if(!t)return '';let art;try{const x={templateId:t.id,materialId:spec.opts.materialId??mi05DefaultMaterial(CAT,t),variantId:spec.opts.variantId??null,metadata:{dye:'natural',...spec.opts.metadata},identified:true};art=globalThis.MaxxiaEquipment?.icon(x)}catch{}const html=uiImage(art||t.provenance?.legacyAlias||t.id);if(artCache.size>160)artCache.delete(artCache.keys().next().value);artCache.set(key,html);return html;
 }
 function refIcon(ref){if(!ref)return '';if(ref.startsWith('u:')){const x=s.inventoryState.instances[ref.slice(2)];if(x)return uiImage(materialIcon(x))}return iconKey(keyForRef(ref))}
 function refLabel(ref){const k=keyForRef(ref);return k?displayKey(k):'Empty'}
 function catalogue(){if(entries)return entries;entries=[...Object.entries(MX.stockNames()).map(([k,name])=>({key:mk(k),name,category:A.markerInfo(+k)?'Devices':C.CR02_SHAPE_BY_ID[k]?'Construction shapes':/^\d+$/.test(k)?'Blocks':'Tools'})),...Object.values(CAT.templates).filter(t=>!t.tags?.includes('fieldStock')).map(t=>({key:ik(t.id),name:t.displayName,category:MaxxiaHusbandry.DEEDS[t.id]?'Livestock deeds':t.id.startsWith(MaxxiaHusbandry.PREFIX)?'Animal husbandry':MaxxiaAgriculture.PROFILE_BY_SEED[t.id]?.aquaculture?'Aquaculture / apiary stock':MaxxiaAgriculture.PROFILE_BY_SEED[t.id]?'Planting stock':C.WORKSHOP_BY_ID[t.id]?'Crafting materials':t.family[0].toUpperCase()+t.family.slice(1)})),...C.CR03_VARIANTS.map(v=>({key:'v:'+v.id,name:v.displayName,category:'Material variants'})),...C.CR03_FORMULAE.map(f=>({key:'f:'+f.id,name:'Formula: '+f.name,category:'Formulae'})),...Object.values(CAT.variants).filter(v=>v.availability==='active'&&!v.materialId).map(v=>({key:'v:'+v.id,name:v.displayName+' · standard',category:'Material variants'}))].sort((a,b)=>a.name.localeCompare(b.name)||a.key.localeCompare(b.key));return entries}
 function testKitPlan(cat,st){
  if(page!=='desk'||!['flat','demo'].includes(MaxxiaEngine.worldMode()))throw Error('Test supplies are only available in Demo and Superflat.');
  const stock={...MX.state().stock},items=[];
  for(const key of C.CR02_TEST_INPUTS){const k=key.slice(2);if(key.startsWith('m:')){if(!/^\d+$/.test(k)||!Object.hasOwn(MX.stockNames(),k))throw Error('Invalid test material');stock[k]=Math.max(stock[k]??0,32)}
   else{const t=cat.templates[k];if(!t||t.boundQuestId||t.artifact)throw Error('Invalid test ingredient');const owned=st.inventories.bag.instanceIds.map(uid=>st.instances[uid]).filter(x=>x.templateId===k&&x.owner==='player'&&!x.stolen).reduce((n,x)=>n+x.quantity,0);if(owned<6)items.push({id:k,n:6-owned})}
  }
  return {stock,items}
 }
 function transactionPlan(cat,st,cmd){
  ensure();const n=size();if(page!=='desk'||cmd.size!==n||n===3&&(!validBench(bench)||!Array.isArray(cmd.station)||cmd.station.join(',')!==bench.join(','))||n===2&&cmd.station!==null)throw Error('Crafting station out of reach');
  const stock=MX.state().stock,plan=C.allocation(cmd.grid,n,supplies(cat,st,stock),cmd.recipeId,cmd.quantity);
  if(!plan)throw Error('Invalid recipe, stale grid or insufficient ingredients.');if(C.stationFor(plan.recipe))throw Error('Use the '+C.UT05_STATIONS[C.stationFor(plan.recipe)].name+'.');
  const next={...stock};for(const a of plan.consume)if(a.ref.startsWith('m:')){const k=a.ref.slice(2);if(!Number.isSafeInteger(next[k])||next[k]<a.n)throw Error('Material changed');next[k]-=a.n}
  if(plan.output.key.startsWith('m:')){
   const k=plan.output.key.slice(2),cap=C.CR02_TOOL_CAPS[k];
   if(!Object.hasOwn(MX.stockNames(),k)||!(/^\d+$/.test(k)||cap||k==='bucket'))throw Error('Invalid crafted stock');
   if(cap){if(cmd.quantity!==1||(next[k]??0)>=cap)throw Error('Tool already at full durability');next[k]=cap}
   else {next[k]=(next[k]??0)+plan.output.n;if(!Number.isSafeInteger(next[k])||next[k]>(k==='bucket'?1000:1000000))throw Error('Material stock limit')}
  }
  else if(!itemSpec(cat,plan.output.key))throw Error('Unknown crafted item');
  return {...plan,stock:next,item:plan.output.key.startsWith('m:')?null:itemSpec(cat,plan.output.key)};
 }
 function outputLimit(r,limit){const k=r.output.key.slice(2),cap=r.output.key.startsWith('m:')&&C.CR02_TOOL_CAPS[k];if(cap)return (MX.state().stock[k]??0)>=cap?0:Math.min(1,limit);if(r.output.key==='m:bucket')return Math.max(0,Math.min(limit,1000-(MX.state().stock.bucket??0)));return limit}
 function preview(){const n=size(),rows=supplies(),map=new Map(rows.map(x=>[x.ref,x]));const matches=C.matchRecipes(grid,n,ref=>map.get(ref)?.key,C.HAND_RECIPES);const recipe=matches.find(r=>r.id===chosenRecipe)??matches[0];if(!recipe)return {recipe:null,limit:0,matches:[]};const plan=C.allocation(grid,n,rows,recipe.id,1);return {recipe,limit:outputLimit(recipe,plan?.limit??0),matches}}
 function craft(batch=false){
  const n=size(),{recipe,limit}=preview();if(!recipe||!limit){note(recipe&&C.CR02_TOOL_CAPS[recipe.output.key.slice(2)]?'That tool is already at full durability.':'The grid does not contain all ingredients or the output is full.');return false}
  // Shift crafting is bounded; find the largest pack-fitting batch using
  // staged transactions before the single real commit.
  const command=qty=>({type:'crCraft',grid:[...grid],size:n,station:bench?[...bench]:null,recipeId:recipe.id,quantity:qty});
  let qty=batch?limit:1;
  if(batch&&!recipe.output.key.startsWith('m:')){
   let lo=0,hi=qty;while(lo<hi){const mid=Math.ceil((lo+hi)/2),trial=MI.transact(CAT,s.inventoryState,{...command(mid),expectedRevision:s.inventoryState.revision});if(trial.ok)lo=mid;else hi=mid-1}qty=lo;
   if(!qty){note('Your pack cannot hold the crafted output.');return false}
  }
  const result=commitItem(command(qty));if(!result)return false;GQ.event('craft',{id:recipe.id,template:recipe.output.key,quantity:qty*recipe.output.n});
  const remaining=new Map(supplies().map(x=>[x.ref,x.count]));for(let j=0;j<grid.length;j++){const ref=grid[j];if(!ref)continue;const count=remaining.get(ref)??0;if(count<=0)grid[j]=null;else remaining.set(ref,count-1)}
  if(selectedRef&&!validRef(selectedRef))selectedRef=null;
  cue('confirm');note('Crafted '+recipe.output.n*qty+' × '+displayKey(recipe.output.key));Meridian.open('crafting');return true;
 }
 function openWorkbench(p){ensure();if(!validBench(p)){note('Move closer to the workbench.');return false}bench=[...p];resetGrid();selectedRef=null;Meridian.openPair('crafting');return true}
 function openBook(key=null,mode='recipes'){ensure();if(key){bookKey=key;bookMode=mode;query='';family='All';pageNo=0;onlyBookmarks=false;craftable=false}Meridian.open('recipes');return true}
 function fill(id){const r=C.BY_ID[id],n=size();if(!r)return false;if(C.stationFor(r)){note('Use the '+C.UT05_STATIONS[C.stationFor(r)].name+' for this process.');return false}const out=C.autofill(r,n,supplies());if(!out){note('This recipe needs a placed workbench.');return false}grid=out.grid;ghost=out.specs;chosenRecipe=r.id;selectedRef=null;Meridian.open('crafting');return out.complete}
 function cellSet(j,ref){const n=size();if(!Number.isInteger(j)||j<0||j>=n*n||ref!==null&&!validRef(ref))return false;const avail=supplies().find(x=>x.ref===ref)?.count??0,used=grid.filter((k,i)=>i!==j&&k===ref).length;if(ref!==null&&used>=avail){note('Not enough of that ingredient.');return false}grid[j]=ref;if(ghost)ghost[j]=null;refresh();return true}
 function gridInner(){
  const n=size(),result=preview(),r=result.recipe,qty=result.limit;
  const used=new Map(),counts=new Map(supplies().map(a=>[a.ref,a.count]));const slots=grid.map((ref,j)=>{let bad=false;if(ref){const c=(used.get(ref)||0)+1;used.set(ref,c);bad=c>(counts.get(ref)??0)}const g=!ref&&ghost?.[j],kept=ref&&r?.keep?.includes(keyForRef(ref));return '<button type="button" class="crSlot '+(g||bad?'crMissing':'')+(ref?' crOccupied':'')+(kept?' crRetained':'')+'" data-cr-cell="'+j+'" draggable="'+!!ref+'" aria-label="Crafting slot '+(j+1)+' · '+esc(ref?refLabel(ref):g?displayKey(g)+' missing':'Empty')+'" title="'+esc(ref?refLabel(ref)+(kept?' · Master retained':'')+' · Right-click to clear':g?displayKey(g)+' missing':'Drop an ingredient')+'">'+(ref?refIcon(ref):g?iconKey(g):'')+(ref?'<small>'+(kept?'↺':'1')+'</small>':'')+'</button>'}).join('');
  return '<div class="crTop"><strong>'+(n===3?'Workbench · 3×3':'Hand crafting · 2×2')+'</strong><button type="button" data-cr-action="book" title="Recipe catalogue">Recipes</button><button type="button" data-cr-action="pack" title="Show inventory">Pack</button><button type="button" data-cr-action="clear" title="Clear slots; nothing is consumed">Clear</button>'+(n===3?'<button type="button" data-cr-action="hand">2×2</button>':'')+'</div><div class="crPattern"><div class="crSlots" style="--crN:'+n+'">'+slots+'</div><span class="crArrow">➜</span><button class="crSlot crOutput" data-cr-action="craft" '+(!r||!qty?'disabled':'')+' title="'+esc(r?displayKey(r.output.key)+' · Click craft · Shift-click batch':'Arrange ingredients')+'">'+(r?iconKey(r.output.key)+'<small>'+r.output.n+'</small>':'?')+'</button><div class="crResult">'+(r?(result.matches.length>1?'<select data-cr-choice aria-label="Choose crafting design" title="Multiple designs use these ingredients">'+result.matches.map(q=>'<option value="'+esc(q.id)+'" '+(q.id===r.id?'selected':'')+'>'+esc(displayKey(q.output.key))+'</option>').join('')+'</select>':esc(displayKey(r.output.key)))+'<small>'+qty+' material set'+(qty===1?'':'s')+' ready</small>':'Drag items or choose a recipe.')+'</div></div><div class="crHint">'+(selectedRef?'Selected: '+esc(refLabel(selectedRef))+' · Click a slot':'Drag pack items here · Right-click a slot to clear')+'</div>';
 }
 function renderCrafting(){ensure();return '<section class="crCraft" data-cr-craft>'+gridInner()+'</section>'}
 function source(ref){return supplies().find(x=>x.ref===ref)}
 function carried(){const counts=new Map();for(const [k,n] of Object.entries(MX.state().stock))counts.set(mk(k),n);for(const uid of s.inventoryState.inventories.bag.instanceIds){const x=s.inventoryState.instances[uid];if(x){const base=ik(x.templateId),type=typeOf(x);counts.set(base,(counts.get(base)??0)+x.quantity);if(type!==base)counts.set(type,(counts.get(type)??0)+x.quantity);else if(x.variantId)counts.set('v:'+x.variantId,(counts.get('v:'+x.variantId)??0)+x.quantity)}}return counts}
 let craftCache=null,searchIndex=null,queryTimer=null;
 function filtered(rows){let wanted=null;if(craftable){const n=size(),stock=MX.state().stock,sig=JSON.stringify([n,rows.map(a=>[a.key,a.count,a.ref]),Object.entries(stock)]);if(craftCache?.sig!==sig){const a=new Set(C.HAND_RECIPES.filter(r=>outputLimit(r,1)>0&&C.autofill(r,n,rows)?.complete).flatMap(r=>[r.output.key,r.output.base].filter(Boolean)));craftCache={sig,a}}wanted=craftCache.a;}const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);searchIndex??=new Map(catalogue().map(e=>[e.key,(e.name+' '+e.category+' '+e.key).toLowerCase()]));
  return catalogue().filter(e=>(family==='All'||family===e.category)&&(!onlyBookmarks||bookmarks.has(e.key))&&(!wanted||wanted.has(e.key))&&terms.every(q=>searchIndex.get(e.key).includes(q)))}
 function itemList(){const rows=supplies(),counts=carried(),found=filtered(rows),last=Math.max(0,Math.ceil(found.length/48)-1);pageNo=Math.max(0,Math.min(last,pageNo));return '<div class="crCatalogueGrid">'+found.slice(pageNo*48,pageNo*48+48).map(e=>'<button type="button" data-cr-key="'+esc(e.key)+'" class="'+(e.key===bookKey?'crPicked':'')+'" title="'+esc(e.name+' · R recipes / U uses')+'" aria-label="'+esc(e.name)+'">'+iconKey(e.key)+(bookmarks.has(e.key)?'<i>★</i>':'')+(counts.get(e.key)?'<small>'+counts.get(e.key)+'</small>':'')+'</button>').join('')+'</div><div class="crPager"><button type="button" data-cr-action="prev" '+(pageNo===0?'disabled':'')+'>‹</button><span>'+found.length+' items · '+(pageNo+1)+' / '+(last+1)+'</span><button type="button" data-cr-action="next" '+(pageNo===last?'disabled':'')+'>›</button></div>'}
 function coverage(key){if(key.startsWith('i:')&&MaxxiaHusbandry.FERTILE_EGGS[key.slice(2)])return 'Livestock breeding';if(key.startsWith('i:')&&(MaxxiaAgriculture.BOTANICAL_BY_PRODUCE[key.slice(2)]||MaxxiaAgriculture.AQUA_BY_PRODUCE[key.slice(2)]||MaxxiaAgriculture.EXOTIC_BY_PRODUCE[key.slice(2)]))return 'Cultivation / gathering';
  const recipes=C.recipesFor(key);if(recipes.length)return recipes.every(r=>r.keep?.length)?'Copying':'Crafting';
  if(key.startsWith('m:')){const k=key.slice(2);if(['water','lava','21'].includes(k))return 'Fluid collection';if(['23','6823'].includes(k))return 'Protected';return 'Gathering'}
  const id=key.slice(2),t=CAT.templates[id],a=AL01.ingredients[id];
  if(a)return a.monster?'Creature harvest':'Gathering';
  if(t?.soulVessel)return 'Crafting';
  if(t?.family==='quest'||t?.family==='artifact'||id.startsWith('MX-A'))return 'Unique / quest';
  if(id==='MX-Test-Renewal')return 'Testing';if(id==='MX-UT04-parcel')return 'Salvage';
  if(t?.family==='drug'||t?.alchemy?.kind==='drug')return 'Specialist trade';
  if(t?.alchemy?.kind==='potion'||AL03.isBatch({templateId:id}))return 'Alchemy';
  if(t?.transport||t?.family==='transport'||t?.family==='deed'||id==='MX-I275')return 'Estate / banking service';
  if(t?.religion)return 'Temple service';
  if(t?.debrisMaterial)return 'Salvage';
  return 'Trade / discovery';
 }
 function provenance(key){
  const F=MaxxiaAgriculture,itemId=key.startsWith('i:')?key.slice(2):null,farm=F.PROFILE_BY_SEED[itemId]??F.PROFILE_BY_PRODUCE[itemId];
  if(itemId&&MaxxiaHusbandry.FERTILE_EGGS[itemId]){const q=MaxxiaHusbandry.FERTILE_EGGS[itemId];return 'Collect an actual fertilized brood from owned '+MaxxiaHusbandry.BY_KEY[q.species].name+' using the powered livestock collector. Transfer this egg into a powered poultry incubator; '+q.hours+' suitable game hours, then a live offspring hatches on safe ground. The original brood is removed from its mother.';}
  if(key.startsWith('m:')&&A.FARM_MACHINES.has(A.markerInfo(+key.slice(2))?.kind))return A.DEVICES[A.markerInfo(+key.slice(2)).kind].desc+' Use F2 to set work direction and channel. Connect a hopper below to collect output; adjacent input hopper supplies items.';
  if(itemId&&MaxxiaHusbandry.DEEDS[itemId]){const d=MaxxiaHusbandry.DEEDS[itemId],p=MaxxiaHusbandry.BY_KEY[d.species];return 'Trade for a '+d.sex+' '+p.name+' at the Nexus, or domesticate its wild counterpart in Normal world. Select the deed and use on safe dry ground to receive the animal.'}
  if(itemId===MaxxiaHusbandry.MILK)return 'Select an empty bucket and use on a fed, mature female milk animal whose milk is ready. Drinking returns the empty bucket. A powered livestock collector consumes one empty bucket per pail into hopper-ready output.';
  if(itemId===MaxxiaHusbandry.EGG)return 'Fed adult female poultry lay eggs. Aim and press E to collect them. A fed breeding pair incubates a chick. A powered collector gathers edible eggs and separate fertile eggs from existing brood records.';
  if(itemId===MaxxiaHusbandry.WOOL)return 'Use crafted iron shears on a fed adult sheep, llama or another fleece animal. The coat grows back. A powered livestock collector supplied with reusable shears also collects fleece.';
  if(farm?.exotic)return 'Combine an authentic '+farm.name+' sample with an empty '+F.APPARATUS[farm.apparatus].name.toLowerCase()+' in the crafting grid. Place on stone. '+F.exoticHabitat(farm)+'. Select '+CAT.templates[farm.medium].displayName+' and use on apparatus. '+farm.hours+' suitable game hours; E collects '+farm.yield+' and preserves the imprint. Recharge after harvest; pickaxe recovers the stocked apparatus. Automatic planter installs it, tender provides the charge and harvester collects output.';
  if(farm?.aquaculture)return (farm.fish?'Net live fish in deep open water with fish feed, buy from Sile at the Nexus or collect offspring from a mature pond. Stock two from the same stack. ':farm.kind==='hive'?'Craft the stocked hive with a queen from the Nexus or a wild red flower/nectar harvest. ': 'Gather a live specimen or obtain stock from the Nexus. ')+F.aquaHabitat(farm)+'. '+farm.hours+' suitable game hours to mature; E harvests surplus, leaving the breeding colony. The planter and harvester accept living colonies; tender supplies fish feed.';
  if(itemId===F.COMPOST)return 'Work compost into a tilled plot manually or supply it to a powered agricultural tender; boosts ordinary botanical growth.';
  if(itemId===F.FEED)return 'Feed a stocked fish pond with this item, manually or via the powered agricultural tender.';
  if(itemId===MaxxiaHusbandry.FEED)return 'Feed and breed compatible livestock manually or by loading a powered livestock feeder.';
  if(itemId===MaxxiaHusbandry.SHEARS)return 'Reusable shears for mature fleece animals; also retained in the powered livestock collector as its shearing tool.';
  if(F.EXOTIC_MEDIA.has(itemId))return 'One appropriate charge per exotic culture cycle. Load this medium into a powered agricultural tender or use on the culture directly.';
  if(key==='m:bucket')return 'Collect or carry fluids; an empty bucket can also be loaded into a livestock collector (including through a hopper) to produce one pail of milk.';
  if(itemId===F.NET)return 'Reusable fishing net: select and use in a broad, two-block-deep body of water. Consumes fish feed and catches one living fish; a local waterway recovers in three game hours.';
  if(itemId===F.QUEEN)return 'Wild Red Flowers or Nectar can yield a living queen. Also sold by Sile at the Nexus and raised by established apiaries.';
  if(itemId==='MX-I077')return 'Gathers on Tidevault shore; also produced by cultivating and automatically harvesting the Pearl oyster (AL-F10-30).';
  if(farm?.botanical){if(farm.kind==='rootstock')return 'Plant nursery rootstock in moist tilled soil. At maturity select and apply a suitable scion. It is not a harvestable reagent. Automatic planter can plant rootstock and apply a matching scion when ripe.';return (key===ik(farm.seed)?'Prepare '+farm.seedName+' from '+(CAT.templates[farm.sourceInput]?.displayName??farm.name)+' or obtain living stock while gathering its wild source. ':'Cultivate with '+farm.seedName+'. ')+F.habitatText(farm)+'. '+farm.hours+' suitable hours to mature. '+(farm.renewable?'E collects the reagent and leaves the root to recover.':'E gathers the reagent and a replacement bulb; replant.')+' Automatic planter and harvester support this same stock and yield.' }
  if(farm){const habitat=farm.kind==='cactus'?'dry sand, away from water':farm.kind==='reed'?'tilled soil directly beside water':farm.kind==='vine'?'moist tilled soil beside a two-block trellis':'moist tilled soil';return key===ik(farm.seed)?'Prepare from '+farm.name+(farm.source?'; also found while gathering '+(CAT.templates[farm.source]?.displayName??'wild flora')+' or bought at the Nexus ingredient stall':'')+'. Plant in '+habitat+'.':'Grow '+farm.seedName+' in '+habitat+'. Light '+farm.min+'+ and '+farm.hours+' suitable game hours to first harvest. E gathers '+farm.yield+' portions and '+farm.seedYield+' planting stock.'+(farm.renewable?' Regrows in '+farm.cycle+' suitable hours.':' Replant after harvest.')+' Automatic planter, tender and harvester use the same stock.';}
  if(key===ik('MX-CR02-hide'))return 'Harvest a hide-bearing animal once per life. Available from its remains.';
  if(key===ik('MX-CR03-wool'))return 'Harvest a Rockhorn ram or Musk ox once per life for fleece.';
  if(key.startsWith('i:')&&C.WORKSHOP_BY_ID[key.slice(2)])return 'Manufactured workshop material. Check Recipes and Uses for its supply chain.';
  if(key.startsWith('m:')&&C.CR02_SHAPE_BY_ID[key.slice(2)])return 'Native construction shape · F3 rotates · mining recovers the shaped piece.';
  if(key===benchKey)return 'Craft four planks in the 2×2 grid; place on a supported floor and press E.';
  if(key.startsWith('v:'))return 'Craft this exact material variant. Its original material stats, equipment slot and appearance are applied.';
  if(key.startsWith('f:'))return 'Copy an owned physical formula without consuming the master. Study it using the normal formula system.';
  if(key==='m:water'||key==='m:lava'||key==='m:21')return 'Collect fluid from a source with an empty bucket. No workbench recipe.';
  if(key==='m:23'||key==='m:6823')return 'Protected terrain; not obtainable by ordinary mining or crafting.';
  if(!key.startsWith('i:'))return key.startsWith('m:')?(A.markerInfo(+key.slice(2))?'Craft or obtain from device suppliers; demo supplies are available under Options → Developer tools.':'Terrain materials are mined or gathered; tools and other stock can also be supplied by workshops.'):'';
  const id=key.slice(2),t=CAT.templates[id],a=AL01.ingredients[id];
  if(a)return 'Source: '+(a.monster?'Harvest '+a.name.split(' · ')[0]+' · '+a.source:a.source)+' · '+a.habitat+'.';
  const routes=globalThis.MaxxiaData.MI23Acquisition?.[id]?.routes??[],where=routes.slice(0,3).map(r=>r.method||r.merchant||r.location).filter(Boolean).join(' · ');
  if(coverage(key)==='Alchemy')return t?.alchemy?.kind==='potion'?'Brew using the existing alchemy system after studying the formula. Ingredients and apparatus requirements are shown below.':'Use freeform brewing with two to four matching reagents and a mortar. The result retains its actual discovered effects.';
  if(coverage(key)==='Unique / quest')return 'Unique reward, discovery, or quest item. Not manufactured.'+(where?' Acquisition: '+where+'.':'');
  if(coverage(key)==='Estate / banking service')return 'Use Transport & Estates or the bank. Ownership titles and credit are issued by the service, not duplicated by crafting.'+(where?' '+where+'.':'');
  if(coverage(key)==='Testing')return 'Testing-only issued equipment, not an ordinary recipe.';
  if(coverage(key)==='Salvage')return 'Recover from damaged or demolished scenery; not made from nothing.';
  if(coverage(key)==='Temple service')return 'Visit the appropriate shrine or religious supply counter for consecrated supplies.'+(where?' '+where+'.':'');
  if(where)return 'Acquisition: '+where+'.';
  if(C.recipesFor(key).length)return 'Manufacture this item using the recipes below.';
  return 'Obtain through the existing merchant, loot or exploration system; not an ordinary grid-manufactured item.';
 }
 function specialRecipe(key){
  if(coverage(key)!=='Alchemy'||!key.startsWith('i:'))return '';
  const t=CAT.templates[key.slice(2)],d=t?.alchemy;
  if(d?.kind==='potion')return '<article class="crRecipe"><strong>Alchemy formula</strong><p>Study the written formula, carry a mortar or use an alchemy station. Brew with the original skill, cost and quality rules.</p><div class="crPattern">'+d.ingredients.map(id=>'<button type="button" class="crSlot" data-cr-key="'+esc(ik(id))+'" title="'+esc(displayKey(ik(id)))+'">'+iconKey(ik(id))+'</button>').join('')+'<span class="crArrow">➜</span><button type="button" class="crSlot" data-cr-key="'+esc(key)+'">'+iconKey(key)+'</button></div><p>'+d.ingredients.map(id=>esc(displayKey(ik(id)))).join(' + ')+'</p><button type="button" data-cr-action="formulaBook">Open alchemy formulas</button></article>';
  return '<article class="crRecipe"><p>Combine 2–4 distinct reagents with shared effects at the travelling laboratory.</p><button type="button" data-cr-action="brewing">Open freeform brewing</button></article>';
 }
 function specialUses(key){
  if(!key.startsWith('i:'))return '';const id=key.slice(2),a=AL01.ingredients[id];
  if(!a)return '';
  const formulas=Object.values(CAT.templates).filter(t=>t.alchemy?.kind==='potion'&&t.alchemy.ingredients.includes(id));
  const known=AL01.visible(s,id).map(e=>e?.name||'Undiscovered').join(' · ');
  return '<article class="crRecipe"><strong>Alchemy uses</strong><p>Known traits: '+esc(known)+'. Experiment with matching ingredients to discover more.</p>'+formulas.map(t=>'<button type="button" data-cr-key="'+esc(ik(t.id))+'" title="View formula">'+esc(t.displayName)+'</button>').join(' ')+'<p><button type="button" data-cr-action="brewing">Freeform brewing</button></p></article>';
 }
 function previewRecipe(r,rows){const station=C.stationFor(r),stations=[...A.STATIONS].filter(k=>C.stationAllows(k,r.id)),n=C.gridSize(r)<=2?2:3,specs=C.pattern(r,n),filled=C.autofill(r,n,rows);return '<article class="crRecipe"><div class="crRecipeHead"><strong>'+esc(displayKey(r.output.key))+' × '+r.output.n+'</strong><small>'+(station?C.UT05_STATIONS[station].name:r.kind==='shapeless'?'Shapeless':n===2?'Hand or bench':'Workbench')+'</small></div><div class="crPattern"><div class="crSlots" style="--crN:'+n+'">'+specs.map((spec,j)=>spec?'<button type="button" class="crSlot '+(!filled.grid[j]?'crMissing':'')+'" data-cr-key="'+esc(C.typesFor(spec)[0])+'" title="'+esc(displayKey(spec)+(r.keep?.includes(spec)?' · original retained':''))+'">'+iconKey(spec)+(r.keep?.includes(spec)?'<small>↺</small>':'')+'</button>':'<span class="crSlot"></span>').join('')+'</div><span class="crArrow">➜</span><button type="button" class="crSlot" data-cr-key="'+esc(r.output.key)+'" title="'+esc(displayKey(r.output.key))+'">'+iconKey(r.output.key)+'<small>'+r.output.n+'</small></button><button data-cr-fill="'+esc(r.id)+'" type="button" class="crFill" '+(station||C.gridSize(r)>size()?'disabled':'')+' title="'+(station?'Requires '+C.UT05_STATIONS[station].name:C.gridSize(r)>size()?'Requires a workbench':'Fill from pack; missing ingredients remain as red ghosts')+'">+</button></div><p>'+esc(r.description)+'</p><div class="crStationRoutes">'+(!station?'<button type="button" data-cr-station-fill="'+esc(r.id)+'" data-cr-station-kind="autocrafter">Automatic workbench +</button>':'')+stations.map(k=>'<button type="button" data-cr-station-fill="'+esc(r.id)+'" data-cr-station-kind="'+esc(k)+'" title="Load this pattern into a nearby '+esc(C.UT05_STATIONS[k].name)+'">'+esc(C.UT05_STATIONS[k].name)+' +</button>').join('')+'</div></article>'}
 function details(){const rows=supplies(),count=carried().get(bookKey)??0,tool=C.CR02_TOOL_CAPS[bookKey.slice(2)],r=bookMode==='recipes'?C.recipesFor(bookKey):C.usesOf(bookKey);return '<div class="crDetailHead">'+iconKey(bookKey)+'<div><strong>'+esc(displayKey(bookKey))+'</strong><small>'+(tool?count+' / '+tool+' durability':count+' carried')+' · '+coverage(bookKey)+' · '+r.length+' '+bookMode+'</small></div><button type="button" data-cr-action="bookmark" title="Bookmark">'+(bookmarks.has(bookKey)?'★':'☆')+'</button></div><div class="crModes"><button type="button" data-cr-action="recipes" class="'+(bookMode==='recipes'?'crPicked':'')+'">Recipes (R)</button><button type="button" data-cr-action="uses" class="'+(bookMode==='uses'?'crPicked':'')+'">Uses (U)</button></div><p class="crSource">'+esc(provenance(bookKey))+'</p>'+(r.length?r.map(q=>previewRecipe(q,rows)).join(''):bookMode==='recipes'&&specialRecipe(bookKey)?specialRecipe(bookKey):'<p class="muted">No matching ordinary grid recipe.</p>')+(bookMode==='uses'?specialUses(bookKey):'')}
 function renderBook(){ensure();const cats=['All',...new Set(catalogue().map(e=>e.category))];return '<section class="crBook"><div class="crFilters"><input type="search" data-cr-search placeholder="Search items or category…" aria-label="Search recipes" value="'+esc(query)+'"><select data-cr-family aria-label="Category">'+cats.map(k=>'<option '+(family===k?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select><label><input type="checkbox" data-cr-filter="craftable" '+(craftable?'checked':'')+'> Craftable</label><label><input type="checkbox" data-cr-filter="bookmarks" '+(onlyBookmarks?'checked':'')+'> ★</label></div><div class="crBookCols"><div data-cr-list>'+itemList()+'</div><div class="crDetails" data-cr-detail>'+details()+'</div></div><footer>Hover any item: R recipe · U uses · A bookmark. Click + to fill the grid.'+(['flat','demo'].includes(MaxxiaEngine.worldMode())?' <button type="button" data-cr-action="testkit" title="Demo/Superflat raw inputs only">Test materials</button>':'')+'</footer></section>'}
 function refresh(){if(page!=='desk')return;const c=panel.querySelector('[data-cr-craft]');if(c)c.innerHTML=gridInner();const l=panel.querySelector('[data-cr-list]');if(l)l.innerHTML=itemList();const d=panel.querySelector('[data-cr-detail]');if(d)d.innerHTML=details()}
 function refreshBookList(){const l=panel.querySelector('[data-cr-list]');if(l)l.innerHTML=itemList()}
 function selectRef(ref){if(!validRef(ref))return false;selectedRef=ref;const el=panel.querySelector('.crHint');if(el)el.textContent='Selected: '+refLabel(ref)+' · Click a slot';return true}
 const fromTarget=el=>{const u=el.closest?.('[data-uid]')?.dataset.uid,stock=el.closest?.('[data-mx]')?.dataset.mx;return u?refUID(u):stock&&/^\d+$/.test(stock)?mk(stock):null};
 const typeTarget=el=>el.closest?.('[data-cr-key]')?.dataset.crKey||keyForRef(fromTarget(el))||keyForRef(grid[+el.closest?.('[data-cr-cell]')?.dataset.crCell]);
 function chooseKey(key,mode){if(!key||!catalogue().some(e=>e.key===key))return;bookKey=key;bookMode=mode;refresh()}
 function toggleBookmark(key=bookKey){if(bookmarks.has(key))bookmarks.delete(key);else if(bookmarks.size<1000)bookmarks.add(key);persist();refresh()}
 document.addEventListener('click',e=>{if(page!=='desk')return;const el=e.target.closest?.('button');if(!el)return;
  if(el.dataset.crCell!==undefined){const j=+el.dataset.crCell;if(selectedRef&&grid[j]!==selectedRef)cellSet(j,selectedRef);else cellSet(j,null);return}
  if(el.dataset.crStationFill){UT04.fillFromPack(el.dataset.crStationFill,el.dataset.crStationKind);return}
  if(el.dataset.crFill){fill(el.dataset.crFill);return}
  if(el.dataset.crKey&&!el.closest('.ut05compact')){chooseKey(el.dataset.crKey,'recipes');return}
  const op=el.dataset.crAction;if(op){switch(op){case 'craft':craft(e.shiftKey);break;case 'clear':resetGrid();refresh();break;case 'hand':bench=null;resetGrid();Meridian.open('crafting');break;case 'book':openBook();break;case 'pack':Meridian.open('inventory');break;case 'prev':pageNo--;refreshBookList();break;case 'next':pageNo++;refreshBookList();break;case 'recipes':bookMode='recipes';refresh();break;case 'uses':bookMode='uses';refresh();break;case 'bookmark':toggleBookmark();break;case 'formulaBook':mi12Book();break;case 'brewing':AL03.open();break;case 'testkit':if(commitItem({type:'crTestKit'})){note('Practice raw materials replenished.');Meridian.open('recipes')}break;}return}
  const ref=fromTarget(el);if(ref)selectRef(ref);
 },true);
 document.addEventListener('input',e=>{if(page!=='desk'||!e.target.matches?.('[data-cr-search]'))return;query=e.target.value;pageNo=0;clearTimeout(queryTimer);queryTimer=setTimeout(()=>{if(page==='desk')refreshBookList()},80)});
 document.addEventListener('change',e=>{if(page!=='desk')return;const el=e.target;if(el.matches?.('[data-cr-choice]')){chosenRecipe=el.value;const c=panel.querySelector('[data-cr-craft]');if(c)c.innerHTML=gridInner();return}if(el.matches?.('[data-cr-family]'))family=el.value;else if(el.dataset.crFilter==='craftable')craftable=el.checked;else if(el.dataset.crFilter==='bookmarks')onlyBookmarks=el.checked;else return;pageNo=0;refreshBookList()});
 document.addEventListener('pointerover',e=>{if(page==='desk')hoverKey=typeTarget(e.target)});
 document.addEventListener('keydown',e=>{if(page!=='desk'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;const k=hoverKey;if(!k||!['KeyR','KeyU','KeyA'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyA')toggleBookmark(k);else openBook(k,e.code==='KeyR'?'recipes':'uses')},true);
 document.addEventListener('contextmenu',e=>{if(page!=='desk')return;const slot=e.target.closest?.('[data-cr-cell]'),item=e.target.closest?.('[data-cr-key]');if(slot){e.preventDefault();e.stopImmediatePropagation();cellSet(+slot.dataset.crCell,null)}else if(item){e.preventDefault();e.stopImmediatePropagation();chooseKey(item.dataset.crKey,'uses')}},true);
 document.addEventListener('dragstart',e=>{if(page!=='desk')return;const slot=e.target.closest?.('[data-cr-cell]');if(slot){const j=+slot.dataset.crCell;if(!grid[j])return;e.dataTransfer.setData('application/x-maxxia-craft-slot',String(j));e.dataTransfer.effectAllowed='move'}},true);
 document.addEventListener('dragover',e=>{if(page==='desk'&&e.target.closest?.('[data-cr-cell]')){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('drop',e=>{if(page!=='desk')return;const slot=e.target.closest?.('[data-cr-cell]');if(!slot)return;e.preventDefault();e.stopImmediatePropagation();const j=+slot.dataset.crCell,old=e.dataTransfer.getData('application/x-maxxia-craft-slot');if(old!==''){const from=+old;if(Number.isInteger(from)&&from>=0&&from<grid.length){const a=grid[from];grid[from]=grid[j];grid[j]=a;ghost=null;refresh()}return}
 const text=e.dataTransfer.getData('text/plain');const ref=text.startsWith('uid:')?refUID(text):text.startsWith('i:uid:')?refUID(text.slice(2)):/^\d+$/.test(text)?mk(text):null;if(ref){selectedRef=ref;cellSet(j,ref)}
 },true);
 document.addEventListener('maxxia-modechange',()=>{if(['play','title','death','creator'].includes(page)){bench=null;grid=Array(4).fill(null);ghost=null;selectedRef=null;hoverKey=null;chosenRecipe=null}});
 Meridian.register({id:'recipes',label:'Recipes',icon:'recipes',rect:[50,1,49,98],title:()=> 'Crafting & item catalogue',render:renderBook});
 Meridian.register({id:'crafting',label:'Crafting',icon:'crafting',rect:[29,1,20,42],title:()=>size()===3?'Workbench · 3×3':'Hand crafting · 2×2',render:renderCrafting});
 return {isEligible,typeOf,displayKey,iconKey,renderCrafting,openWorkbench,openBook,testKitPlan,transactionPlan,itemSpec,coverage,catalogue,size,fill,craft,preview,grid:()=>grid.slice(),supplies,cellSet,bookKey:()=>bookKey,recipeCount:C.RECIPES.length};
})();
