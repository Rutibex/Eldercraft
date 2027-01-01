// UT04. Native item instances stay in MI inventories. Numeric voxel supplies
// live in the same staged inventory ledger, not in a second global item bank.
const UT04=(()=>{
 const A=MaxxiaAetherstone,C=MaxxiaCrafting,I=MaxxiaItemCore,K=A.ITEM_MACHINES,H=MaxxiaHearthHome,F=MaxxiaAgriculture,HERD=MaxxiaHusbandry;
 const cap={storage:250000,hopper:40000,dropper:100000,dispenser:100000,autocrafter:150000,furnace:150000,anvil:150000,loom:100000,mill:150000,composter:100000,cookingFire:100000,...H.HOME_WEIGHT,...Object.fromEntries([...A.FARM_MACHINES].map(k=>[k,100000]))},units={storage:512,hopper:32,dropper:128,dispenser:128,autocrafter:256,furnace:256,anvil:256,loom:192,mill:256,composter:256,cookingFire:128,...H.HOME_CAPACITY,...Object.fromEntries([...A.FARM_MACHINES].map(k=>[k,128]))};
 const heated=r=>['furnace','cookingFire'].includes(typeof r==='string'?r:r?.kind);
 const station=r=>A.STATIONS.has(typeof r==='string'?r:r?.kind),processor=r=>r?.kind==='autocrafter'||station(r);
 const farmer=r=>A.FARM_MACHINES.has(typeof r==='string'?r:r?.kind),hasOutput=r=>processor(r)||farmer(r);
 const incubationClock=new Map(),farmTimings=[],farmStats={examined:0,attempts:0,commits:0,localValidations:0,peakBatch:0,peakMs:0};let farmCursor=0;
 const recipeAllowed=(r,id)=>r.kind==='autocrafter'?!C.stationFor(id):station(r)&&C.stationAllows(r.kind,id);
 const key=p=>A.cellKey(p),id=(p,side='in')=>'ut04:'+p.map(n=>String(n)).join(':')+':'+side;
 let transportBatch=null,transportMode=false;const transportStats={staged:0,commits:0,rollbacks:0,validated:0};
 const active=()=>transportBatch?.state??s?.inventoryState,rows=st=>st.ut04??{},stockKey=k=>/^\d+$/.test(k)&&Object.hasOwn(MX.stockNames(),k)&&!['0','21','23','6823'].includes(k);
 const validParcel=x=>x?.templateId==='MX-UT04-parcel'&&x.quantity===1&&Object.keys(x.metadata).length===1&&typeof x.metadata.ut04Stock==='string'&&outputKey(x.metadata.ut04Stock);
 const toolCaps=C.CR02_TOOL_CAPS,outputKey=k=>stockKey(k)||Object.hasOwn(toolCaps,k)||k==='bucket';
 const count=o=>Object.values(o??{}).reduce((a,b)=>a+b,0);
 let privateAccess=null,selected=null,settingsMode=false,search='',recipeQuery='',cursor=0,stationCursor=0,dirtyAt=0,lastCheckpoint=0;
 const own=(st,inv)=>st.inventories[inv]?.instanceIds??[];
 function record(st,r,create=false){
  let d=rows(st)[key(r.p)];if(!d&&create){st.ut04??={};d=st.ut04[key(r.p)]={p:[...r.p],kind:r.kind,in:{},out:{},recipe:null,filter:null,...(processor(r)?{cells:Array.from({length:9},()=>[]),locked:false}:{}),...(station(r)?{work:{enabled:false,progress:0,heat:0}}:{}),...(r.kind==='incubator'?{incubation:{uid:null,progress:0}}:{})};
   I.addInventory(st,id(r.p),'machine04',cap[r.kind],'player');if(hasOutput(r))I.addInventory(st,id(r.p,'out'),'machine04',cap[r.kind],'player');
  }return d;
 }
 function valid(st){
  const m=st.ut04;if(m===undefined)return !Object.values(st.inventories).some(v=>v.context==='machine04');
  if(!m||typeof m!=='object'||Array.isArray(m)||Object.keys(m).length>4096)return false;
  const ids=new Set();
  for(const [k,d] of Object.entries(m)){
   if(!d||Object.keys(d).filter(k=>k!=='cells'&&k!=='locked'&&k!=='incubation').sort().join(',')!==(station(d.kind)?'filter,in,kind,out,p,recipe,work':'filter,in,kind,out,p,recipe')||!A.isCell(d.p)||key(d.p)!==k||!K.has(d.kind))return false;
   if(d.recipe!==null&&(!processor(d)||!C.BY_ID[d.recipe]||station(d.kind)&&!C.stationAllows(d.kind,d.recipe))||d.filter!==null&&(typeof d.filter!=='string'||d.filter.length>160||!validType(d.filter)))return false;
   if(d.cells!==undefined&&(!processor(d)||!validCells(st,d))||d.locked!==undefined&&(!processor(d)||typeof d.locked!=='boolean'))return false;
   if(d.kind==='incubator'){
    const w=d.incubation,x=w?.uid&&st.instances[w.uid],q=x&&HERD.FERTILE_EGGS[x.templateId];
    if(!w||Object.keys(w).sort().join(',')!=='progress,uid'||!Number.isFinite(w.progress)||w.progress<0||w.uid===null&&w.progress!==0||w.uid!==null&&(!q||!own(st,id(d.p)).includes(w.uid)||w.progress>q.hours))return false;
   }else if(d.incubation!==undefined)return false;
   if(station(d.kind)){const w=d.work,t=C.UT05_STATIONS[d.kind];if(!w||Object.keys(w).sort().join(',')!=='enabled,heat,progress'||typeof w.enabled!=='boolean'||!Number.isInteger(w.progress)||w.progress<0||w.progress>t.ticks||!Number.isInteger(w.heat)||w.heat<0||w.heat>128||!heated(d)&&w.heat!==0||!d.recipe&&w.progress!==0)return false;}
   for(const side of ['in','out']){
    const a=d[side];if(!a||typeof a!=='object'||Array.isArray(a)||Object.entries(a).some(([k,n])=>!(side==='out'?outputKey(k):outputKey(k))||!Number.isSafeInteger(n)||n<1||n>units[d.kind])||count(a)>units[d.kind])return false;
    if(side==='out'&&!hasOutput(d)){if(count(a))return false;continue}
    const v=st.inventories[id(d.p,side)];if(!v||v.context!=='machine04'||v.capacity!==cap[d.kind]||v.owner!=='player'||v.instanceIds.length>units[d.kind])return false;ids.add(v.inventoryId);
    if(count(a)+v.instanceIds.reduce((n,k)=>n+(st.instances[k]?.quantity??Infinity),0)>units[d.kind])return false;
    if(side==='in'&&A.HOME_STORES.has(d.kind)){
     if(Object.keys(a).some(k=>!H.homeAccept(d.kind,null,k,CAT))||v.instanceIds.some(k=>!H.homeAccept(d.kind,st.instances[k],null,CAT)))return false;
     if(d.kind==='armorStand'&&globalThis.MaxxiaEquipment?.standRows&&MaxxiaEquipment.standRows(v.instanceIds.map(k=>st.instances[k])).length!==v.instanceIds.length)return false;
    }
   }
  }
  return Object.values(st.inventories).every(v=>v.context!=='machine04'||ids.has(v.inventoryId));
 }
 function validType(t){if(t.startsWith('m:'))return outputKey(t.slice(2));return !!CR01.itemSpec(CAT,t)}
 function stage(st,n){if(!valid(st))throw Error('Invalid machine inventories');for(const d of Object.values(rows(st))){const r=n.get(d.p);if(!r||r.kind!==d.kind||key(r.p)!==key(d.p))throw Error('Orphan machine storage '+key(d.p));}return true}
 // Every physical slot stores a partition of the real machine input ledger.
 // Several compatible individual reagent UIDs can occupy a single type slot.
 // Total quantities and UID ownership must exactly equal the underlying ledger.
 function inputRefs(st,d){
  const a=new Map();for(const [k,n] of Object.entries(d.in))a.set('m:'+k,{ref:'m:'+k,key:'m:'+k,count:n});
  for(const uid of own(st,id(d.p))){const x=st.instances[uid];if(x)a.set('u:'+uid,{ref:'u:'+uid,key:CR01.typeOf(x),count:x.quantity})}return a;
 }
 function validCells(st,d){
  if(!Array.isArray(d.cells)||d.cells.length!==9)return false;const refs=inputRefs(st,d),seen=new Map();
  for(const slot of d.cells){if(!Array.isArray(slot)||slot.length>units[d.kind])return false;let type=null;const distinct=new Set();
   for(const e of slot){if(!e||Object.keys(e).sort().join(',')!=='n,ref'||typeof e.ref!=='string'||!Number.isSafeInteger(e.n)||e.n<=0||distinct.has(e.ref))return false;
    const row=refs.get(e.ref);if(!row||type!==null&&row.key!==type)return false;type=row.key;distinct.add(e.ref);seen.set(e.ref,(seen.get(e.ref)??0)+e.n)}
  }
  return refs.size===seen.size&&[...refs].every(([k,a])=>seen.get(k)===a.count);
 }
 function addCell(c,ref,n){const a=c.find(e=>e.ref===ref);if(a)a.n+=n;else c.push({ref,n})}
 function slotType(st,d,j){const e=d.cells[j]?.[0];return !e?null:e.ref.startsWith('m:')?e.ref:CR01.typeOf(st.instances[e.ref.slice(2)])}
 function cellCount(c){return c.reduce((n,e)=>n+e.n,0)}
 function cutCell(c,ref,n){const i=c.findIndex(a=>a.ref===ref);if(i<0||c[i].n<n)throw Error('Storage slot changed');c[i].n-=n;if(!c[i].n)c.splice(i,1)}
 function recovery(st,d,ref,n){
  let dst='recovery:ut05b:'+st.nextPile++;I.addInventory(st,dst,'recovery',null,'player');st.inventories[dst].legacyArea='Machine grid migration';
  if(ref.startsWith('m:')){const k=ref.slice(2);d.in[k]-=n;if(!d.in[k])delete d.in[k];for(let j=0;j<n;j++)I.issue(CAT,st,dst,'MX-UT04-parcel',{owner:'player',metadata:{ut04Stock:k}})}
  else if(!move(st,id(d.p),dst,ref.slice(2),n))throw Error('Cannot relocate legacy overflow');
 }
 function normalizeCells(st,d,migrate=false){
  const refs=inputRefs(st,d),left=new Map([...refs].map(([k,a])=>[k,a.count]));
  // Drop stale slot references following a real atomic transfer or consumption.
  for(let j=0;j<9;j++){
   const clean=[];let type=null;
   for(const a of d.cells[j]??[]){const row=refs.get(a.ref),n=Math.min(left.get(a.ref)??0,a.n);if(!row||!n||type!==null&&type!==row.key)continue;type=row.key;addCell(clean,a.ref,n);left.set(a.ref,left.get(a.ref)-n)}d.cells[j]=clean;
  }
  const blueprint=C.BY_ID[d.recipe],specs=blueprint&&recipeAllowed(d,blueprint.id)?C.pattern(blueprint,3):Array(9).fill(null);
  const fuel=k=>heated(d)&&Object.hasOwn(C.UT05_FUELS,k);
  // For preset automation, first reserve one unit in each needed empty cell.
  for(let j=0;j<9;j++){if(d.cells[j].length||!specs[j])continue;const row=[...refs.values()].find(a=>(left.get(a.ref)??0)>0&&C.fits(specs[j],a.key));if(row){addCell(d.cells[j],row.ref,1);left.set(row.ref,left.get(row.ref)-1)}}
  for(const [ref,n] of left){if(n<=0)continue;const t=refs.get(ref).key;
   let j=fuel(t)&&(!d.cells[8].length||slotType(st,d,8)===t)?8:-1;
   if(j<0)j=d.cells.findIndex((c,i)=>c.length&&slotType(st,d,i)===t&&C.fits(specs[i],t));
   if(j<0)j=d.cells.findIndex((c,i)=>c.length&&slotType(st,d,i)===t);
   if(j<0)j=d.cells.findIndex((c,i)=>!c.length&&(!heated(d)||i!==8||fuel(t)));
   if(j<0){if(!migrate)return false;recovery(st,d,ref,n);continue}
   addCell(d.cells[j],ref,n);
  }
  if(d.locked!==true){const keys=d.cells.map((c,j)=>c.length&&!(heated(d)&&j===8)?slotType(st,d,j):null);
   const matches=C.matchRecipes(keys,3,k=>k,C.recipesAt(d.kind)),r=matches.find(a=>a.id===d.recipe)??matches[0],next=r?.id??null;if(station(d)&&d.recipe!==next)d.work.progress=0;d.recipe=next;
  }
  return true;
 }
 function ensureCells(r){const d=record(active(),r);if(d?.cells)return true;
  return change(st=>{const d=record(st,r,true);d.cells??=Array.from({length:9},()=>[]);d.locked??=!!d.recipe;return normalizeCells(st,d,true)},{manual:true})
 }
 // Move between actual inventory ownership and an explicitly chosen cell.
 function depositCell(r,j,ref,n){
  if(!near(r)||!processor(r)||!Number.isInteger(j)||j<0||j>8||!Number.isSafeInteger(n)||n<1||!ensureCells(r))return false;
  const ok=change((st,pack)=>{const d=record(st,r),slot=d.cells[j],t=ref.startsWith('m:')?ref:CR01.typeOf(st.instances[ref.slice(2)]);
   if(!t||slot.length&&slotType(st,d,j)!==t||heated(r)&&j===8&&!Object.hasOwn(C.UT05_FUELS,t))return false;
   if(!(heated(r)&&j===8))d.locked=false;
   n=Math.min(n,capacity(st,r,'in'));if(n<1)return false;
   if(ref.startsWith('m:')){const k=ref.slice(2);if(!stockKey(k)||!shiftStock(pack,d.in,k,n))return false;addCell(slot,ref,n)}
   else{const uid=ref.slice(2),old=new Set(own(st,id(r.p)));if(!move(st,'bag',id(r.p),uid,n))return false;const moved=own(st,id(r.p)).find(k=>!old.has(k));if(!moved)return false;addCell(slot,'u:'+moved,n)}
   return true
  },{manual:true});if(ok)UT.network().touch(r.p);return ok;
 }
 function takeCell(r,j,all=false,exact=null){
  if(Interaction.fixtureOwner(r)&&privateAccess!==key(r.p))return false;
  if(!near(r)||!processor(r)||!Number.isInteger(j)||j<0||j>8||!ensureCells(r))return false;
  const ok=change((st,pack)=>{const d=record(st,r),slot=d.cells[j];if(!slot.length)return false;
   const before=new Set(own(st,'bag'));let left=exact??(all?cellCount(slot):1);if(!Number.isSafeInteger(left)||left<1||left>cellCount(slot))return false;
   if(!(heated(r)&&j===8))d.locked=false;
   for(const a of slot.map(x=>({...x}))){const n=Math.min(left,a.n);if(a.ref.startsWith('m:')){if(!shiftStock(d.in,pack,a.ref.slice(2),n))return false}
    else if(!move(st,id(r.p),'bag',a.ref.slice(2),n))return false;cutCell(slot,a.ref,n);left-=n;if(!left)break;
   }if(privateAccess===key(r.p))for(const uid of own(st,'bag'))if(!before.has(uid))st.instances[uid].stolen=true;return true
  },{manual:true});if(ok)UT.network().touch(r.p);return ok
 }
 function moveCell(r,from,to){
  if(!near(r)||!processor(r)||![from,to].every(j=>Number.isInteger(j)&&j>=0&&j<9)||from===to||!ensureCells(r))return false;
  return change(st=>{const d=record(st,r),a=d.cells[from],b=d.cells[to];if(!a.length)return false;
   const at=slotType(st,d,from),bt=slotType(st,d,to);if(heated(r)&&(to===8&&!Object.hasOwn(C.UT05_FUELS,at)||from===8&&bt&&!Object.hasOwn(C.UT05_FUELS,bt)))return false;
   d.locked=false;if(at===bt){for(const e of a)addCell(b,e.ref,e.n);d.cells[from]=[]}else{d.cells[from]=b;d.cells[to]=a}return true
  },{manual:true})
 }
 // Split a real cell stack into a compatible cell without creating items.
 function moveCellAmount(r,from,to,n){
  if(!near(r)||!processor(r)||![from,to].every(j=>Number.isInteger(j)&&j>=0&&j<9)||from===to||!Number.isSafeInteger(n)||n<1||!ensureCells(r))return false;
  const ok=change(st=>{const d=record(st,r),a=d.cells[from],b=d.cells[to],at=slotType(st,d,from),bt=slotType(st,d,to);
   if(!at||n>cellCount(a)||bt&&at!==bt||heated(r)&&to===8&&!Object.hasOwn(C.UT05_FUELS,at))return false;
   d.locked=false;let left=n;for(const e of a.map(x=>({...x}))){const k=Math.min(left,e.n);cutCell(a,e.ref,k);addCell(b,e.ref,k);left-=k;if(!left)break}return left===0
  },{manual:true});if(ok)UT.network().touch(r.p);return ok
 }
 function cursorSource(el){
  const r=current();if(!r||settingsMode)return null;const st=active(),d=record(st,r);
  if(el.hasAttribute('data-ut05-cell')){const j=+el.dataset.ut05Cell,slot=d?.cells?.[j];if(!slot?.length)return null;return {origin:'cell',machine:key(r.p),cell:j,key:slotType(st,d,j),count:cellCount(slot)}}
  if(el.hasAttribute('data-ut04-ref')){const a=entries(st,r,el.dataset.ut04Side).find(x=>x.ref===el.dataset.ut04Ref);if(!a)return null;return {origin:'storage',machine:key(r.p),side:el.dataset.ut04Side,ref:a.ref,key:a.key,count:a.n}}
  return null
 }
 function cursorDeposit(ref,n,j=null){const r=current();if(!r||settingsMode||n>capacity(active(),r,'in'))return false;return j===null?!processor(r)&&transfer(r,'in',ref,n,false):depositCell(r,j,ref,n)}
 function cursorMove(h,n,j=null){const r=current();if(!r||settingsMode||h.machine!==key(r.p))return false;
  if(h.origin==='cell')return j===null?takeCell(r,h.cell,false,n):moveCellAmount(r,h.cell,j,n);
  return j===null&&transfer(r,h.side,h.ref,n,true)
 }
 function cursorMachine(){const r=current();return r&&!settingsMode?key(r.p):null}
 // Exact physical matching. Automation can keep a recipe lock selected from NEI,
 // but manual crafting never silently draws ingredients from unrelated slots.
 function manualPlan(st,r){
  const d=record(st,r);if(!d?.cells)return null;const elig=new Map(supplies(st,r).map(a=>[a.ref,a])),supply=[],grid=d.cells.map((cell,j)=>{
   if(!cell.length||heated(r)&&j===8)return null;
   const k=slotType(st,d,j),count=cell.reduce((n,a)=>n+(elig.has(a.ref)?a.n:0),0);if(!count)return 'bad:'+j;
   const ref='slot:'+j;supply.push({ref,key:k,count});return ref});
  const by=new Map(supply.map(a=>[a.ref,a.key])),choices=C.matchRecipes(grid,3,k=>by.get(k),C.recipesAt(r.kind));
  const recipe=choices.find(a=>a.id===d.recipe)??choices[0];if(!recipe)return null;
  const p=C.allocation(grid,3,supply,recipe.id,1);if(!p)return null;
  const cuts=[],convert=(list,consume)=>{const out=[];for(const a of list){const j=+a.ref.slice(5);let left=a.n;for(const entry of d.cells[j]){if(!elig.has(entry.ref))continue;const n=Math.min(left,entry.n);if(!n)continue;out.push({ref:entry.ref,key:a.key,n});if(consume)cuts.push({j,ref:entry.ref,n});left-=n;if(!left)break}if(left)throw Error('Physical ingredients missing')}return out};
  const combine=list=>{const m=new Map();for(const a of list){const b=m.get(a.ref);m.set(a.ref,{...a,n:a.n+(b?.n??0)})}return [...m.values()]};
  p.consume=combine(convert(p.consume,true));p.retained=combine(convert(p.retained,false));
  if(station(r)){
   // Furnace heat is supplied by the lower-right cell, or explicitly consumed
   // charcoal already in a firing recipe. No duplicate fuel accounting.
   const fuel=d.cells[8].filter(a=>elig.has(a.ref)).map(a=>({...elig.get(a.ref),count:a.n}));
   const fuelSup=combine([...fuel.map(a=>({ref:a.ref,key:a.key,n:a.count})),...p.consume,...p.retained]).map(a=>({...a,count:a.n}));
   const f=C.fuelPlan(p,fuelSup,d.work.heat,C.UT05_STATIONS[r.kind].heat);if(!f)return null;
   for(const a of f.fuel){cuts.push({j:8,ref:a.ref,n:a.n})}p.consume=combine([...p.consume,...f.fuel]);p.heat=f.heat;
  }
  return {...p,cuts}
 }
 function fillFromPack(recipeID,kind=null){
  const recipe=C.BY_ID[recipeID];if(!recipe)return false;
  const known=current(),position=MaxxiaEngine.position().feet;
  const r=known&&processor(known)&&(!kind||known.kind===kind)&&recipeAllowed(known,recipeID)?known:UT.network().nearby(position,5).find(a=>near(a)&&processor(a)&&(!kind||a.kind===kind)&&recipeAllowed(a,recipeID));
  if(!r||!ensureCells(r)){note('Approach a compatible production station.');return false;}
  const ok=change((st,pack)=>{
   const d=record(st,r),before=supplies(st,r).map(a=>({...a,ref:'machine:'+a.ref})),packRows=CR01.supplies(CAT,st,pack).map(a=>({...a,ref:'pack:'+a.ref})),full=[...before,...packRows],g=C.autofill(recipe,3,full);
   const use=new Map();for(const ref of g.grid)if(ref?.startsWith('pack:'))use.set(ref.slice(5),(use.get(ref.slice(5))??0)+1);
   for(const [ref,n] of use){if(capacity(st,r,'in')<n)throw Error('Machine is full');if(ref.startsWith('m:')){if(!shiftStock(pack,d.in,ref.slice(2),n))return false}else if(!move(st,'bag',id(r.p),ref.slice(2),n))return false}
   d.recipe=recipeID;d.locked=true;if(station(r))d.work.progress=0;d.cells=Array.from({length:9},()=>[]);return normalizeCells(st,d)
  },{manual:true});if(ok){UT.network().touch(r.p);open(r);if(!manualPlan(active(),r))note('Arrange remaining ingredients or add fuel.')}return ok
 }
  function near(r){if(!r||!s||s.loc!=='island'||UT.network().get(r.p)!==r)return false;const f=MaxxiaEngine.position().feet;return Math.hypot(...f.map((n,i)=>n-r.p[i]-.5))<=4.2}
 function canMove(st,x){return x&&x.owner==='player'&&!x.boundQuestId&&!Object.values(st.equipment).includes(x.uid)&&!titles?.rows.has(x.uid)&&!mi20Def(CAT,x)&&!s.en01?.bindings?.some(b=>b.uid===x.uid)&&!x.metadata.utility18?.lit&&!x.metadata.furniture19?.lit}
 function capacity(st,r,side){const d=record(st,r);return units[r.kind]-(count(d?.[side])+own(st,id(r.p,side)).reduce((n,k)=>n+st.instances[k].quantity,0))}
 function change(fn,{manual=false,world=null}={}){
  try{const old=active(),st=MI.clone(old),pack={...MX.state().stock};if(!fn(st,pack))return false;MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),old);for(const d of Object.values(rows(st))){normalizeIncubation(st,d);if(d.cells!==undefined&&!normalizeCells(st,d))throw Error('The nine storage slots are full.')}for(const k of ['bucket','water','lava'])if((pack[k]??0)>1000)throw Error('Bucket stock limit.');for(const [k,v] of Object.entries(pack))if(!Number.isSafeInteger(v)||v<0||v>1000000)throw Error('Construction stock limit.');st.revision++;
   MI.validate(CAT,st);if(!MN.fits(st,pack,s.mn?.parts??{},old,MX.state().stock))throw Error('Your pack is full.');
   if(world&&!world())return false;
   EN.reconcile(old,st);s.inventoryState=st;s.mx.stock=pack;EN.sync();EN.invalidate();if(manual&&typeof POI!=='undefined')POI.claimMagic();dirtyAt=performance.now();if(manual){GQ.inventoryCommitted(old,{type:'machineTransfer'},{state:st});FieldBook.items();checkpoint();lastCheckpoint=dirtyAt;updateHUD()}return true;
  }catch(e){if(manual)note(e.message);return false}
 }
 function normalizeIncubation(st,d){if(d?.kind==='incubator'&&d.incubation?.uid&&!own(st,id(d.p)).includes(d.incubation.uid))d.incubation={uid:null,progress:0}}
 function touch(st,inv){st.inventories[inv].revision++}
 function move(st,from,to,uid,n){
  const x=st.instances[uid];if(!canMove(st,x)||!own(st,from).includes(uid)||from===to||!Number.isInteger(n)||n<1||n>x.quantity)return false;
  if(n!==x.quantity&&(CAT.templates[x.templateId].stackPolicy!=='compatible'||x.metadata.al05))return false;
  if(n===x.quantity){st.inventories[from].instanceIds=own(st,from).filter(k=>k!==uid);st.inventories[to].instanceIds.push(uid)}
  else{x.quantity-=n;I.issue(CAT,st,to,x.templateId,{...x,quantity:n})}
  touch(st,from);touch(st,to);
  const pile=st.piles.find(p=>p.inventoryId===from);if(pile&&!own(st,from).length){st.piles=st.piles.filter(p=>p!==pile);delete st.inventories[from]}return true;
 }
 function shiftStock(a,b,k,n){if(!Number.isSafeInteger(n)||n<=0||(a[k]??0)<n)return false;a[k]-=n;if(!a[k])delete a[k];b[k]=(b[k]??0)+n;return true}
 function selectFirst(st,r,side,filter=null){
  const d=record(st,r);if(!d)return null;
  for(const uid of own(st,id(r.p,side))){const x=st.instances[uid],t=CR01.typeOf(x);if(canMove(st,x)&&(!filter||filter===t||filter==='i:'+x.templateId))return {uid,key:t,n:x.metadata.al05?x.quantity:1}}
  for(const k of Object.keys(d[side]).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})))if(!filter||filter==='m:'+k)return {stock:k,key:'m:'+k,n:1};return null;
 }
 function outputSide(r){return hasOutput(r)?'out':'in'}
 // PX07: automation transfers only touch two machine records, their
 // inventory ledgers and the selected UID. The old state is never mutated.
 // Manual, world-placement and arbitrary transactions keep the original
 // full staging path. An automatic transport batch validates the final
 // complete state before publishing any stock change.
 function forkTransport(old,from,to,side,src){
  const st={...old,ut04:{...rows(old)},inventories:{...old.inventories},instances:{...old.instances}};
  for(const r of [from,to]){const k=key(r.p),d=st.ut04[k];if(d)st.ut04[k]=MI.clone(d);for(const s0 of ['in','out']){const i=id(r.p,s0);if(st.inventories[i])st.inventories[i]={...st.inventories[i],instanceIds:st.inventories[i].instanceIds.slice()}}}
  if(src.uid)st.instances[src.uid]=MI.clone(st.instances[src.uid]);
  return st;
 }
 function stageTransport(old,from,to,side,src){
  const st=forkTransport(old,from,to,side,src),a=record(st,from),b=record(st,to,true);
  if(A.HOME_STORES.has(to.kind)&&!H.homeAccept(to.kind,src.uid?st.instances[src.uid]:null,src.stock??null,CAT))return null;
  if(!(src.uid?move(st,id(from.p,side),id(to.p),src.uid,src.n):shiftStock(a[side],b.in,src.stock,src.n)))return null;
  for(const d of [a,b]){normalizeIncubation(st,d);if(d.cells!==undefined&&(!normalizeCells(st,d)||!validCells(st,d)))return null}
  for(const inv of [id(from.p,side),id(to.p)]){const v=st.inventories[inv];if(v&&v.capacity!==null&&MI.weight(CAT,st,inv)>v.capacity)return null;}
  if(to.kind==='armorStand'&&globalThis.MaxxiaEquipment?.standRows&&MaxxiaEquipment.standRows(own(st,id(to.p)).map(k=>st.instances[k])).length!==own(st,id(to.p)).length)return null;
  st.revision++;return st;
 }
 function finalizeTransport(old,st,affected){
  if(old===st)return true;
  try{if(s.inventoryState!==old)throw Error('Stale transport batch');MI.validate(CAT,st);transportStats.validated++;
   EN.reconcile(old,st);s.inventoryState=st;EN.sync();EN.invalidate();dirtyAt=performance.now();for(const p of affected)UT.network().touch(p);transportStats.commits++;return true;
  }catch(e){transportStats.rollbacks++;return false}
 }
 function beginTransport(){transportBatch={base:s.inventoryState,state:s.inventoryState,touches:new Map()};}
 function flushTransport(){const b=transportBatch;if(!b)return true;transportBatch=null;return finalizeTransport(b.base,b.state,b.touches.values());}
 function send(from,to,filter=null){
  if(!from||!to||from===to||!K.has(to.kind)||!K.has(from.kind))return false;
  const old=active(),side=outputSide(from),src=selectFirst(old,from,side,filter);if(!src||capacity(old,to,'in')<src.n)return false;
  try{const st=stageTransport(old,from,to,side,src);if(!st)return false;transportStats.staged++;
   if(transportBatch){transportBatch.state=st;transportBatch.touches.set(key(from.p),from.p);transportBatch.touches.set(key(to.p),to.p);return true}
   return finalizeTransport(old,st,[from.p,to.p]);
  }catch(e){return false}
 }
 function pullPile(r){const pos=r.p,st=active();if(!st.piles.some(q=>q.mapId==='island'&&Math.floor(q.x)===pos[0]&&Math.floor(q.z)===pos[2]&&q.height>=pos[1]+.55&&q.height<=pos[1]+1.5))return false;const had=!!transportBatch;if(had)flushTransport();try{return pullPileActual(r)}finally{if(had&&transportMode)beginTransport()}}
 function pullPileActual(r){
  const st=active(),p=r.p,filter=record(st,r)?.filter??null;if(capacity(st,r,'in')<1)return false;
  const pile=st.piles.find(q=>q.mapId==='island'&&Math.floor(q.x)===p[0]&&Math.floor(q.z)===p[2]&&q.height>=p[1]+.55&&q.height<=p[1]+1.5);
  if(!pile)return false;const uid=own(st,pile.inventoryId).find(k=>canMove(st,st.instances[k])&&(!filter||CR01.typeOf(st.instances[k])===filter||filter==='i:'+st.instances[k].templateId||validParcel(st.instances[k])&&filter==='m:'+st.instances[k].metadata.ut04Stock));if(!uid)return false;
  const ok=change(t=>{const d=record(t,r,true),x=t.instances[uid];if(validParcel(x)){const k=x.metadata.ut04Stock;d.in[k]=(d.in[k]??0)+1;t.inventories[pile.inventoryId].instanceIds=own(t,pile.inventoryId).filter(j=>j!==uid);delete t.instances[uid];touch(t,pile.inventoryId);if(!own(t,pile.inventoryId).length){t.piles=t.piles.filter(q=>q.inventoryId!==pile.inventoryId);delete t.inventories[pile.inventoryId]}return true}return move(t,pile.inventoryId,id(r.p),uid,1)});if(ok){UT.network().touch(r.p);meRefresh()}return ok;
 }
 function hopper(r){if(r.value)return false;const n=UT.network(),target=n.get(A.add(r.p,r.dir)),above=n.get(A.add(r.p,4)),d=record(active(),r);
  if(K.has(target?.kind)&&send(r,target,d?.filter))return true;
  if(K.has(above?.kind)&&send(above,r,d?.filter))return true;return pullPile(r)
 }
 function supplies(st,r){const d=record(st,r);if(!d)return [];return [...Object.entries(d.in).filter(([k])=>stockKey(k)).map(([k,n])=>({ref:'m:'+k,key:'m:'+k,count:n})),...own(st,id(r.p)).filter(k=>CR01.isEligible(CAT,st,st.instances[k])).map(k=>({ref:'u:'+k,key:CR01.typeOf(st.instances[k]),count:st.instances[k].quantity}))]}
 function rawPlan(st,r){const d=record(st,r),recipe=C.BY_ID[d?.recipe];if(!recipe||!recipeAllowed(r,recipe.id))return null;const supply=supplies(st,r),g=C.autofill(recipe,3,supply);if(!g?.complete)return null;return C.allocation(g.grid,3,supply,recipe.id,1)}
 function craftingPlan(st,r){const d0=record(st,r);if(d0?.cells&&d0.locked===false)return manualPlan(st,r);const p=rawPlan(st,r);if(!p)return null;if(!station(r))return p;
  const d=record(st,r),f=C.fuelPlan(p,supplies(st,r),d.work.heat,C.UT05_STATIONS[r.kind].heat);if(!f)return null;
  const consumption=new Map();for(const a of [...p.consume,...f.fuel]){const old=consumption.get(a.ref);consumption.set(a.ref,{...a,n:a.n+(old?.n??0)})}
  return {...p,consume:[...consumption.values()],heat:f.heat}
 }
 function visualValue(r){const w=active()&&record(active(),r)?.work;return station(r)&&w&&((w.enabled||r.value)&&w.progress>0||r.kind==='cookingFire'&&w.heat>0)?15:0}
 function advanceStation(r,dt=4){
  const d=record(active(),r),w=d?.work,t=C.UT05_STATIONS[r.kind];if(!w||!d.recipe||!(w.enabled||r.value))return false;
  const p=craftingPlan(active(),r),was=w.progress>0;if(!p||capacity(active(),r,'out')<p.output.n){if(w.progress){w.progress=0;dirtyAt=performance.now();UT.network().revision++;UT.network().visualTouch(r.p)}return false;}
  w.progress=Math.min(t.ticks,w.progress+Math.max(dt,Math.round(dt*(1+(s?.advancement?LVTree.effective(s,/forge|smelt|anvil/i.test(r.kind)?'Smithing':/machine|assembler|workbench/i.test(r.kind)?'Construction':'Science'):0)*.004+LVPerks.cap(/forge|smelt|anvil/i.test(r.kind)?'forge':/machine|assembler|workbench/i.test(r.kind)?'build':'science',1.5)))));dirtyAt=performance.now();if(!was){UT.network().revision++;UT.network().visualTouch(r.p)}
  if(w.progress<t.ticks)return false;
  return craft(r)
 }
 function toggleStation(r){if(!near(r)||!station(r))return false;const ok=change(st=>{const d=record(st,r,true);d.work.enabled=!d.work.enabled;return true},{manual:true});if(ok){UT.network().touch(r.p);UT.network().revision++;UT.network().visualTouch(r.p)}return ok}
 
 function craft(r,manual=false,physical=false){
  const planner=physical?manualPlan:craftingPlan,initial=planner(active(),r);if(!initial||!physical&&station(r)&&record(active(),r).work.progress<C.UT05_STATIONS[r.kind].ticks)return false;
  const ok=change(st=>{const d=record(st,r),p=planner(st,r);if(!p||capacity(st,r,'out')<p.output.n||!physical&&station(r)&&d.work.progress<C.UT05_STATIONS[r.kind].ticks)return false;if(p.cuts){for(const a of p.cuts)cutCell(d.cells[a.j],a.ref,a.n);d.recipe=p.recipe.id;}
   for(const a of p.consume){if(a.ref.startsWith('m:')){const k=a.ref.slice(2);d.in[k]-=a.n;if(!d.in[k])delete d.in[k]}else{const k=a.ref.slice(2),x=st.instances[k];x.quantity-=a.n;if(!x.quantity){st.inventories[id(r.p)].instanceIds=own(st,id(r.p)).filter(j=>j!==k);delete st.instances[k]}}}
   if(p.output.key.startsWith('m:')){const k=p.output.key.slice(2);d.out[k]=(d.out[k]??0)+p.output.n}
   else{const spec=CR01.itemSpec(CAT,p.output.key),t=CAT.templates[spec.id],opts={owner:'player',identified:true,...spec.opts};if(t.stackPolicy==='compatible')I.issue(CAT,st,id(r.p,'out'),spec.id,{...opts,quantity:p.output.n});else for(let j=0;j<p.output.n;j++)I.issue(CAT,st,id(r.p,'out'),spec.id,opts)}
   if(station(r)){d.work.heat=p.heat;d.work.progress=0;}if(!physical&&d.cells&&!p.cuts)d.cells=Array.from({length:9},()=>[]);touch(st,id(r.p));touch(st,id(r.p,'out'));return true
  },{manual});if(ok){GQ.event('craft',{id:initial.recipe.id,template:initial.output.key,quantity:initial.output.n});UT.network().touch(r.p);if(station(r)){UT.network().revision++;UT.network().visualTouch(r.p)}}return ok
 }
 function repairPlan(st,r){
  if(r?.kind!=='anvil')return null;const items=own(st,id(r.p)),available=supplies(st,r);
  for(const uid of items){const x=st.instances[uid],t=CAT.templates[x.templateId];if(!canMove(st,x)||!['weapon','armor','shield'].includes(t.family)||!Number.isFinite(x.maxCondition)||x.currentCondition>=x.maxCondition)continue;
   const m=C.CR03_MATERIAL_INPUTS[x.materialId]??(/leather/i.test(t.displayName)?'i:MX-CR02-leather':/bow|staff|wood/i.test(t.displayName)?'i:MX-CR02-hardtack':'i:MX-CR02-iron');
   const cost=Math.max(1,Math.ceil(4*(x.maxCondition-x.currentCondition)/x.maxCondition)),choices=available.filter(a=>a.key===m),total=choices.reduce((v,a)=>v+a.count,0);
   if(total>=cost)return {uid,material:m,cost,choices};
  }return null;
 }
 function repair(r){
  if(!near(r)||r.kind!=='anvil')return false;
  const ok=change(st=>{const p=repairPlan(st,r);if(!p||capacity(st,r,'out')<1)return false;let left=p.cost;
   for(const a of p.choices){const k=a.ref.slice(2),x=st.instances[k],n=Math.min(left,x.quantity);x.quantity-=n;left-=n;if(!x.quantity){st.inventories[id(r.p)].instanceIds=own(st,id(r.p)).filter(j=>j!==k);delete st.instances[k]}if(!left)break}
   const x=st.instances[p.uid];x.currentCondition=x.maxCondition;return move(st,id(r.p),id(r.p,'out'),p.uid,1);
  },{manual:true});if(ok)UT.network().touch(r.p);return ok
 }
 function eject(r,manual=false){
  const st=active(),d=record(st,r),first=selectFirst(st,r,'in',d?.filter),p=A.add(r.p,r.dir),target=UT.network().get(p);if(!first)return false;
  if(K.has(target?.kind))return send(r,target,d?.filter);
  if(first.stock&&r.kind==='dispenser'&&stockKey(first.stock)&&!A.markerInfo(+first.stock)){
   const k=+first.stock;if(!MaxxiaEngine.utContains(p)||(MaxxiaEngine.mxRead(p)!==0&&MX.fluid(MaxxiaEngine.mxRead(p))!==6800)||MaxxiaEngine.structureBlocked(p,k))return false;
   const ok=change(t=>{const x=record(t,r);if(--x.in[first.stock]===0)delete x.in[first.stock];return true},{manual,world:()=>MX.write([[...p,k]])});if(ok)UT.network().touch(r.p);return ok;
  }
  // Eject onto actual adjacent walkable ground; blocked/unsupported outlet retains the item.
  if(MaxxiaEngine.mxRead(p)!==0)return false;
  const loc={mapId:'island',x:p[0]+.5,z:p[2]+.5,height:p[1],pose:null};if(!MaxxiaEngine.validGround([loc.x,loc.height,loc.z],true))return false;
  const ok=change(t=>{let dst=t.piles.find(q=>q.mapId==='island'&&Math.abs(q.x-loc.x)<.1&&Math.abs(q.z-loc.z)<.1&&Math.abs(q.height-loc.height)<.1)?.inventoryId;
   if(!dst){dst='pile:'+t.nextPile++;I.addInventory(t,dst,'pile',null,'player');t.piles.push({inventoryId:dst,...loc})}
   if(first.stock){if(!outputKey(first.stock))return false;const d=record(t,r);if(--d.in[first.stock]===0)delete d.in[first.stock];I.issue(CAT,t,dst,'MX-UT04-parcel',{owner:'player',metadata:{ut04Stock:first.stock}});touch(t,dst);return true}
   return move(t,id(r.p),dst,first.uid,first.n)
  },{manual});if(ok){UT.network().touch(r.p);meRefresh()}return ok
 }
 function farmItems(st,r){return own(st,id(r.p)).map(uid=>st.instances[uid]).filter(x=>canMove(st,x)&&CR01.isEligible(CAT,st,x)).map(x=>({id:x.templateId,ref:'u:'+x.uid,n:x.quantity}))}
 // These work plans only consume eligible plain items in the machine and
 // issue known catalogue outputs. Verify the exact touched ledgers, UIDs,
 // capacities and brood against the already-valid parent state. Global
 // validation still runs for saves, manual operations and transport commits.
 function validFarmDraft(old,st,r,d){
  if(!farmer(r)||d.kind!==r.kind||d.recipe!==null||key(d.p)!==key(r.p)||st.nextSequence<old.nextSequence||!Number.isSafeInteger(st.nextSequence))return false;
  const previous=new Set([...own(old,id(r.p)),...own(old,id(r.p,'out'))]),seen=new Set();
  for(const side of ['in','out']){
   const inv=id(r.p,side),v=st.inventories[inv],stock=d[side];
   if(!v||v.inventoryId!==inv||v.context!=='machine04'||v.owner!=='player'||v.capacity!==cap[r.kind]||!stock||Object.entries(stock).some(([k,n])=>!outputKey(k)||!Number.isSafeInteger(n)||n<1)||MI.weight(CAT,st,inv)>v.capacity)return false;
   let count0=count(stock);
   for(const uid of v.instanceIds){
    const x=st.instances[uid],seq=parseInt(uid.split(':')[2],36);
    if(!x||x.uid!==uid||x.owner!=='player'||x.boundQuestId||seen.has(uid)||!Number.isSafeInteger(seq)||seq<1||seq>=st.nextSequence||I.uid(st.seed,seq)!==uid||(!previous.has(uid)&&(seq<old.nextSequence||old.instances[uid])))return false;
    I.validateInstance(CAT,x);seen.add(uid);count0+=x.quantity;
   }
   if(count0>units[r.kind])return false;
  }
  if(r.kind==='incubator'){const w=d.incubation,x=w?.uid&&st.instances[w.uid],q=x&&HERD.FERTILE_EGGS[x.templateId];if(!w||!Number.isFinite(w.progress)||w.progress<0||w.uid===null&&w.progress!==0||w.uid!==null&&(!q||!own(st,id(r.p)).includes(w.uid)||w.progress>q.hours))return false}
  return true
 }
 function commitFarm(r,plan,manual=false){
  if(!plan)return false;
  const input=plan.consume??[],rewards=plan.rewards??[],total=rewards.reduce((n,a)=>n+a[1],0);
  if(!input.length&&!total){if(!plan.apply())return false;dirtyAt=performance.now();if(manual)checkpoint();farmStats.commits++;return true}
  if(total>capacity(active(),r,'out'))return false;
  // Copy only this machine's two inventories and touched item UIDs. Full
  // validation still runs before any crop or animal state is committed.
  const old=active(),st={...old,ut04:{...rows(old)},inventories:{...old.inventories},instances:{...old.instances}};
  const k=key(r.p);if(st.ut04[k])st.ut04[k]=MI.clone(st.ut04[k]);
  for(const side of ['in','out']){const inv=id(r.p,side),v=st.inventories[inv];if(v)st.inventories[inv]={...v,instanceIds:v.instanceIds.slice()}}
  for(const [ref] of input)if(ref.startsWith('u:')&&st.instances[ref.slice(2)])st.instances[ref.slice(2)]=MI.clone(st.instances[ref.slice(2)]);
  try{
   const d=record(st,r,true);
   if(total>capacity(st,r,'out'))return false;
   for(const [ref,n] of input){
    if(ref.startsWith('m:')){const k=ref.slice(2);if((d.in[k]??0)<n)return false;d.in[k]-=n;if(!d.in[k])delete d.in[k]}
    else{const uid=ref.slice(2),x=st.instances[uid];if(!own(st,id(r.p)).includes(uid)||!canMove(st,x)||x.quantity<n)return false;x.quantity-=n;if(!x.quantity){st.inventories[id(r.p)].instanceIds=own(st,id(r.p)).filter(k=>k!==uid);delete st.instances[uid]}}
   }
   for(const [template,n] of rewards){const t=CAT.templates[template];if(!t||!Number.isInteger(n)||n<1)return false;const inv=id(r.p,'out');if(t.stackPolicy==='compatible')I.issue(CAT,st,inv,template,{owner:'player',identified:true,quantity:n});else for(let j=0;j<n;j++)I.issue(CAT,st,inv,template,{owner:'player',identified:true})}
   if(MI.weight(CAT,st,id(r.p,'out'))>cap[r.kind])return false;
   if(plan.incubation)d.incubation={uid:null,progress:0};normalizeIncubation(st,d);touch(st,id(r.p));touch(st,id(r.p,'out'));st.revision++;
   if(!validFarmDraft(old,st,r,d))return false;farmStats.localValidations++;if(manual)MI.validate(CAT,st);if(s.inventoryState!==old||!plan.apply())return false;
   EN.reconcile(old,st);s.inventoryState=st;EN.sync();EN.invalidate();dirtyAt=performance.now();if(manual){FieldBook.items();checkpoint();lastCheckpoint=dirtyAt;updateHUD()}
   UT.network().touch(r.p);farmStats.commits++;return true
  }catch(e){if(manual)note(e.message);return false}
 }
 function advanceIncubator(r,manual=false){
  const st=active(),d=record(st,r);if(!d||!r.value){incubationClock.delete(key(r.p));return false}
  const items=farmItems(st,r),item=items.find(a=>HERD.FERTILE_EGGS[a.id]&&a.ref.slice(2)===d.incubation.uid)||items.find(a=>HERD.FERTILE_EGGS[a.id]);
  if(!item){d.incubation={uid:null,progress:0};incubationClock.delete(key(r.p));return false}
  const uid=item.ref.slice(2),q=HERD.FERTILE_EGGS[item.id],now=MaxxiaSolarClock.time(s),prev=incubationClock.get(key(r.p));
  if(d.incubation.uid!==uid)d.incubation={uid,progress:0};
  const w=d.incubation,before=w.progress;w.progress=F.incubationStep(w.progress,prev?.uid===uid?prev.time:null,now,q.hours,true);
  incubationClock.set(key(r.p),{uid,time:now});if(w.progress!==before)dirtyAt=performance.now();
  if(w.progress<q.hours)return false;
  const plan=AH.autoHatch(r,item.id);if(!plan)return false;
  const ok=commitFarm(r,{...plan,consume:[[item.ref,1]],incubation:true},manual);if(ok)incubationClock.delete(key(r.p));return ok
 }
 function farmCycle(r,manual=false){
  if(!farmer(r)||!r.value&&!manual)return false;
  farmStats.attempts++;
  if(r.kind==='incubator')return advanceIncubator(r,manual);
  const items=['irrigator','cropHarvester'].includes(r.kind)?[]:farmItems(active(),r),d=record(active(),r);
  const plan=r.kind==='irrigator'?AG.autoIrrigate(r):r.kind==='seedPlanter'?AG.autoPlant(r,items):r.kind==='cropHarvester'?AG.autoHarvest(r):r.kind==='farmTender'?AG.autoTender(r,items):r.kind==='herdFeeder'?AH.autoFeed(r,items):AH.autoCollect(r,items,d?.in.bucket??0);
  return commitFarm(r,plan,manual)
 }
 function pulse(r,manual=false){return farmer(r)?farmCycle(r,manual):station(r)?manual&&toggleStation(r):r.kind==='autocrafter'?craft(r,manual):['dropper','dispenser'].includes(r.kind)?eject(r,manual):false}
 function nearby(n){const pos=MaxxiaEngine.position().feet;const list=n.nearby(pos,96).filter(r=>K.has(r.kind));if(n.rows.size<512){const order=new Map([...n.rows.keys()].map((k,j)=>[k,j]));list.sort((a,b)=>order.get(key(a.p))-order.get(key(b.p)))}return list}
 function tick(n,prior){
  if(!active())return;const list=(prior.net===n&&prior.topology===n.topologyRevision?prior.rows:nearby(n)).filter(r=>r.kind!=='storage');
  for(const r of list)if(['dropper','dispenser','autocrafter'].includes(r.kind)&&r.value&&!prior.has(key(r.p)))pulse(r);
  if(n.now%F.FARM_AUTOMATION_PERIOD===0&&list.length){
   const pos=MaxxiaEngine.position().feet,farmers=list.filter(r=>farmer(r)&&Math.hypot(r.p[0]+.5-pos[0],r.p[1]+.5-pos[1],r.p[2]+.5-pos[2])<=F.FARM_LOCAL_RANGE);
   for(const r of farmers)if(!r.value&&r.kind==='incubator')incubationClock.delete(key(r.p));
   const powered=farmers.filter(r=>r.value),batch=F.localBatch(powered,farmCursor);farmStats.examined+=farmers.length;
   const begin=performance.now();let done=0;for(const r of batch.rows){if(done&&performance.now()-begin>=F.FARM_AUTOMATION_SOFT_MS)break;farmCycle(r);done++}
   farmCursor=powered.length?(farmCursor%powered.length+done)%powered.length:0;const ms=performance.now()-begin;
   if(farmTimings.length>=128)farmTimings.shift();farmTimings.push(ms);farmStats.peakBatch=Math.max(farmStats.peakBatch,done);farmStats.peakMs=Math.max(farmStats.peakMs,ms);

   const stations=list.filter(r=>station(r)&&record(active(),r)?.work);if(stations.length){const start=stationCursor%stations.length,budget=Math.min(8,stations.length);for(let i=0;i<budget;i++)advanceStation(stations[(start+i)%stations.length],4);stationCursor=(start+budget)%stations.length}
   const h=list.filter(r=>r.kind==='hopper'||processor(r)&&K.has(n.get(A.add(r.p,r.dir))?.kind));if(h.length){const start=cursor%h.length;transportMode=true;beginTransport();try{for(let j=0;j<Math.min(6,h.length);j++){const r=h[(start+j)%h.length];if(r.kind==='hopper')hopper(r);else send(r,n.get(A.add(r.p,r.dir)))}}finally{flushTransport();transportMode=false}cursor=(start+Math.min(6,h.length))%h.length}
   // Output buffers may discharge through a hopper placed below; no passive duplication.
  }
  if(dirtyAt>lastCheckpoint&&performance.now()-lastCheckpoint>2000){lastCheckpoint=performance.now();checkpoint()}
 }
 function before(n){const list=nearby(n),out=new Set(list.filter(r=>r.value).map(r=>key(r.p)));out.net=n;out.topology=n.topologyRevision;out.rows=list;return out}
 function signal(p){const r=UT.network().get(p),d=r&&active()&&record(active(),r);if(!d)return 0;const used=units[r.kind]-capacity(active(),r,'in')+(hasOutput(r)?units[r.kind]-capacity(active(),r,'out'):0);return Math.ceil(15*used/(units[r.kind]*(hasOutput(r)?2:1)))}
 function empty(r){const d=record(active(),r);return !d||!count(d.in)&&!count(d.out)&&!own(active(),id(r.p)).length&&!own(active(),id(r.p,'out')).length}
 function remove(r,forced=false){
  if(r.kind==='incubator')incubationClock.delete(key(r.p));
  if(!K.has(r.kind)||!record(active(),r))return true;if(!forced&&!empty(r)){note('Empty this machine before recovering it.');return false}
  return change((st,pack)=>{const d=record(st,r);for(const side of ['in','out']){const inv=id(r.p,side),v=st.inventories[inv];if(v){if(v.instanceIds.length){const dst='recovery:ut04:'+st.nextPile++;v.inventoryId=dst;v.context='recovery';v.capacity=null;v.legacyArea='Damaged '+A.DEVICES[r.kind].name;st.inventories[dst]=v}delete st.inventories[inv]}
   for(const [k,n] of Object.entries(d[side])){if(Object.hasOwn(toolCaps,k)||k==='bucket'&&(pack[k]??0)+n>1000){const dst='recovery:ut04:'+st.nextPile++;I.addInventory(st,dst,'recovery',null,'player');for(let j=0;j<n;j++)I.issue(CAT,st,dst,'MX-UT04-parcel',{owner:'player',metadata:{ut04Stock:k}})}else pack[k]=(pack[k]??0)+n}
  }delete st.ut04[key(r.p)];return true})
 }
 function seedDemo(defs){return change(st=>{for(const [r,stock,recipe,items,magic] of defs){const d=record(st,r,true);Object.assign(d.in,stock);d.recipe=recipe||null;if(processor(r))d.locked=!!recipe;for(const [template,n] of items??[])if(CAT.templates[template].stackPolicy==='compatible')I.issue(CAT,st,id(r.p),template,{owner:'player',quantity:n});else for(let j=0;j<n;j++)I.issue(CAT,st,id(r.p),template,{owner:'player'});for(const x of magic??[])I.issue(CAT,st,id(r.p),x.base,{owner:'player',identified:true,metadata:x.metadata})}return true})}
 function config(r,recipe,filter){if(!near(r)||recipe!==null&&(!C.BY_ID[recipe]||!recipeAllowed(r,recipe))||filter!==null&&!validType(filter))return false;const ok=change(st=>{const d=record(st,r,true);if(d.recipe!==recipe){if(station(r))d.work.progress=0;if(d.cells)d.cells=Array.from({length:9},()=>[])}d.recipe=recipe;if(processor(r))d.locked=!!recipe;d.filter=filter;return true},{manual:true});if(ok&&station(r)){UT.network().revision++;UT.network().visualTouch(r.p)}return ok}
 function transfer(r,side,ref,n,take){
  if(take&&Interaction.fixtureOwner(r)&&privateAccess!==key(r.p))return false;
  if(!near(r)||!['in','out'].includes(side)||side==='out'&&!hasOutput(r)||!take&&side==='out'||!Number.isInteger(n)||n<1)return false;
  if(!take&&A.HOME_STORES.has(r.kind)){
   const x=ref.startsWith('u:')?active().instances[ref.slice(2)]:null;
   if(!H.homeAccept(r.kind,x,ref.startsWith('m:')?ref.slice(2):null,CAT)){note('This display does not accept that item.');return false}
  }
  if(!take){n=Math.min(n,capacity(active(),r,side));if(n<1){note('Machine storage is full.');return false}}
  const loBefore=take&&ref.startsWith('u:')?active():null,loTemplate=loBefore?.instances[ref.slice(2)]?.templateId;
  const ok=change((st,pack)=>{const d=record(st,r,true),inv=id(r.p,side);
   if(ref.startsWith('m:')){const k=ref.slice(2);if(!outputKey(k))return false;
    if(take&&Object.hasOwn(toolCaps,k)){if(n!==1||pack[k]>0||!d[side][k])return false;if(--d[side][k]===0)delete d[side][k];pack[k]=toolCaps[k];return true}
    if(!take&&!stockKey(k)&&k!=='bucket')return false;return take?shiftStock(d[side],pack,k,n):shiftStock(pack,d[side],k,n);
   }
   const uid=ref.slice(2),before=new Set(own(st,'bag')),ok=move(st,take?inv:'bag',take?'bag':inv,uid,n);
   if(ok&&take&&privateAccess===key(r.p)){for(const k of own(st,'bag'))if(!before.has(k))st.instances[k].stolen=true}return ok
  },{manual:true});if(ok){if(loTemplate&&loBefore){const st=s.inventoryState,u=st.inventories.bag.instanceIds.find(k=>st.instances[k].templateId===loTemplate&&st.instances[k].stolen&&st.instances[k].quantity>(loBefore.inventories.bag.instanceIds.includes(k)?loBefore.instances[k]?.quantity??0:0));if(u)globalThis.LivingOrders?.warehouseTake(r,loTemplate,u);}
   UT.network().touch(r.p);if(r.kind==='cropBed')UT.cropReset(r);if(take&&privateAccess===key(r.p)){LV.used('Sneak');if(ref.startsWith('m:'))GQ.law('theft',5,key(r.p))}}return ok
 }
 // Mining bulk freight can feed native station recipes without first
 // putting a cubic metre of stone in the player's backpack.
 function miningTransfer(r,k,n,take=false,side='in'){
  if(!near(r)||!K.has(r.kind)||!stockKey(k)||!Number.isSafeInteger(n)||n<1||Interaction.fixtureOwner(r)&&!MN.guildAt(r.p)&&!Interaction.sneaking())return false;
  if(take&&side==='out'&&!hasOutput(r)||!take&&side!=='in')return false;
  const ok=change(st=>{const d=record(st,r,true),to=d[side];if(!take&&capacity(st,r,side)<n||take&&(to[k]??0)<n)return false;
   if(take){to[k]-=n;if(!to[k])delete to[k]}else to[k]=(to[k]??0)+n;
   return true
  },{manual:true});if(ok)UT.network().touch(r.p);return ok
 }
 function current(){const r=selected&&UT.network().get(selected);return near(r)&&K.has(r.kind)?r:null}
 const icon=(k)=>CR01.iconKey(k),label=k=>CR01.displayKey(k);
 function entries(st,r,side,bag=false){
  const d=record(st,r),raw=bag?MX.state().stock:d?.[side]??{},inv=bag?'bag':id(r.p,side),a=[];
  for(const [k,n] of Object.entries(raw))if(n>0&&(bag?(stockKey(k)||k==='bucket'):outputKey(k)))a.push({ref:'m:'+k,key:'m:'+k,n});
  for(const uid of own(st,inv)){const x=st.instances[uid];if(canMove(st,x))a.push({ref:'u:'+uid,key:CR01.typeOf(x),n:x.quantity,name:materialName(x)})}return a
 }
 function outputEntry(st,r){return entries(st,r,'out').at(0)??null}
 function claimOutput(r){
  if(!near(r)||!processor(r))return false;
  let a=outputEntry(active(),r);
  if(!a){if(!craft(r,true,true)){note('No valid recipe or missing fuel.');return false}a=outputEntry(active(),r)}
  if(!a)return false;
  const ok=transfer(r,'out',a.ref,a.n,true);if(!ok)note('Finished item is stored in the output; make room in your inventory.');return ok
 }
 function settingsRender(r){
  const st=active(),d=record(st,r);
  return '<div class="ut04pane"><p>'+esc(A.DEVICES[r.kind].desc)+'</p><div class="ut04controls"><label>'+ (farmer(r)?'Work direction':'Output direction')+' <select data-ut04-dir>'+A.DIR_NAMES.slice(0,farmer(r)?4:6).map((n,i)=>'<option value="'+i+'" '+(r.dir===i?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label><label>Channel <select data-ut04-channel>'+[0,1,2,3].map(n=>'<option '+(r.channel===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label></div>'+
   (station(r)?'<button data-ut04-pulse>'+(d?.work.enabled?'Stop automatic production':'Start automatic production')+'</button><small>Powered stations run continuously in play mode.</small>':(['dropper','dispenser','autocrafter'].includes(r.kind)||farmer(r)&&r.kind!=='incubator')?'<button data-ut04-pulse>Run one cycle</button>':'')+
   (r.kind==='anvil'?'<button data-ut05-repair>Repair one damaged item using matching material</button>':'')+
   (['hopper','dropper','dispenser'].includes(r.kind)?'<label>Filter <select data-ut04-filter><option value="">Any item</option>'+[...new Set([d?.filter,...entries(st,r,'in'),...entries(st,r,'in',true)].map(x=>typeof x==='string'?x:x?.key).filter(Boolean))].map(k=>'<option value="'+esc(k)+'" '+(k===d?.filter?'selected':'')+'>'+esc(label(k))+'</option>').join('')+'</select></label>':'')+
   '<button data-ut05-back>Back to storage</button></div>';
 }
 function takeDisplayed(r,uid){if(!near(r)||!own(active(),id(r.p)).includes(uid))return false;const claim=Interaction.fixtureOwner(r);if(claim&&!Interaction.sneaking())return Interaction.refuse(claim);const old=privateAccess;privateAccess=claim?key(r.p):null;try{const name=materialName(active().instances[uid]),qty=active().instances[uid]?.quantity||1;const ok=transfer(r,'in','u:'+uid,Math.min(qty,1),true);if(ok)note('Taken: '+(claim?'(theft) ': '')+name);return ok}finally{privateAccess=old}}
 function homeRead(r,uid,index=null){
  if(!near(r)||!['lectern','bookcase'].includes(r.kind)||!own(active(),id(r.p)).includes(uid))return false;
  const x=active().instances[uid];if(!x?.metadata?.poiDocument&&!CAT.templates[x?.templateId]?.reading)return false;
  const from=id(r.p),access=()=>near(r)&&own(active(),from).includes(uid);
  return BookServices.instance(uid,from,play,{access,source:r.kind==='lectern'?'On lectern':'On bookshelf',start:index,stolen:!!Interaction.fixtureOwner(r),take:()=>{if(access())takeDisplayed(r,uid)}})
 }
 function harvestCrop(r,uid){if(!near(r)||r.kind!=='cropBed'||!own(active(),id(r.p)).includes(uid))return false;const x=active().instances[uid];if(!H.CROP_PROFILES[x?.templateId])return false;return change(st=>{if(!own(st,id(r.p)).includes(uid))return false;I.issue(CAT,st,'bag',x.templateId,{owner:'player',quantity:1});touch(st,'bag');return true},{manual:true})}
 function homeEat(r,uid){if(!near(r)||r.kind!=='foodPlatter'||!own(active(),id(r.p)).includes(uid))return false;return FoodServices.eat(uid,id(r.p),refresh)}
 function render(){
  const r=current();if(!r)return '<p>Approach a workshop machine and press E.</p>';if(settingsMode)return settingsRender(r);
  const st=active(),d=record(st,r);
  if(farmer(r)){
   const cards=side=>entries(st,r,side).map(x=>'<button draggable="true" class="ut04item" data-ut04-ref="'+esc(x.ref)+'" data-ut04-side="'+side+'" data-ut04-take="1" data-ut04-n="'+x.n+'" data-cr-key="'+esc(x.key)+'" title="'+esc((x.name??label(x.key))+' · '+x.n)+'">'+icon(x.key)+'<small>'+x.n+'</small></button>').join('')||'<small class="ut04empty">Empty</small>';
   const egg=d?.incubation?.uid&&st.instances[d.incubation.uid],q=egg&&HERD.FERTILE_EGGS[egg.templateId];
   return '<div class="ut05compact"><small>'+esc(A.DEVICES[r.kind].desc)+'</small><div class="ut04cols"><section><small>Input</small><div class="ut04items ut04drop" data-ut04-drop="in">'+cards('in')+'</div></section><section><small>Output · hopper below</small><div class="ut04items">'+cards('out')+'</div></section></div><small>'+esc(r.value?'Powered':'No signal')+' · Facing '+esc(A.DIR_NAMES[r.dir])+(q?' · '+esc(q.name)+' '+Math.floor(d.incubation.progress/q.hours*100)+'%':'')+'</small><small>R recipes · U uses · F2 settings</small></div>';
  }
  if(!processor(r)){
   const cards=entries(st,r,'in').map(x=>'<button draggable="true" class="ut04item" data-ut04-ref="'+esc(x.ref)+'" data-ut04-side="in" data-ut04-take="1" data-ut04-n="'+x.n+'" data-cr-key="'+esc(x.key)+'" title="'+esc((x.name??label(x.key))+' · '+x.n)+'">'+icon(x.key)+'<small>'+x.n+'</small></button>').join('')||'<small class="ut04empty">Empty</small>';
   const home=A.HOME_STORES.has(r.kind),items=entries(st,r,'in');
   const actions=home&&['bookcase','lectern','foodPlatter'].includes(r.kind)?items.filter(x=>x.ref.startsWith('u:')).map(x=>'<button data-ut07-'+(r.kind==='foodPlatter'?'eat':'read')+'="'+esc(x.ref.slice(2))+'">'+(r.kind==='foodPlatter'?'Eat ':'Read ')+esc(x.name??label(x.key))+'</button>').join(' '):'';
   return '<div class="ut05compact">'+(r.kind==='cropBed'?'<p>'+esc(UT.cropInfo(r)).replaceAll('\n','<br>')+'</p>':'')+(home?'<small>'+esc(A.DEVICES[r.kind].desc)+' Drag from Inventory.</small>':'')+'<div class="ut04items ut04drop" data-ut04-drop="in" aria-label="'+(home?'Home furnishing':'Machine storage')+'">'+cards+'</div><small>'+capacity(st,r,'in')+' spaces free' +(home||r.kind==='storage'?'':' · F2 settings')+'</small>'+actions+'<footer class="interaction-footer"><button data-ut04-all>Take all</button><button data-ut04-close>Close</button></footer></div>';
  }
  const plan=manualPlan(st,r),result=outputEntry(st,r),shown=result??(plan?{key:plan.output.key,n:plan.output.n}:null);
  const cells=(d?.cells??Array.from({length:9},()=>[])).map((slot,j)=>{
   const e=slot[0],type=e?slotType(st,d,j):null,n=cellCount(slot),fuel=heated(r)&&j===8;
   const title=type?label(type)+' × '+n:fuel?'Fuel: charcoal, timber or planks':'Empty crafting slot';
   return '<button type="button" draggable="'+!!e+'" class="ut05cell '+(fuel?'ut05fuel':'')+'" data-ut05-cell="'+j+'" data-ut04-drop="in" '+(type?'data-cr-key="'+esc(type)+'"':'')+' title="'+esc(title)+'" aria-label="'+esc(title)+'">'+(e?icon(type)+'<small>'+n+'</small>':fuel?'<span class="ut05flame">♨</span>':'')+'</button>'
  }).join('');
  const tip=shown?(result?'Take finished ':'Craft ')+label(shown.key)+' × '+shown.n:'No matching recipe';
  return '<div class="ut05compact"><div class="ut05gridrow"><div class="ut05grid" aria-label="Actual machine crafting storage">'+cells+'</div><span class="ut05arrow">➜</span><button data-ut05-output type="button" draggable="'+!!result+'" class="ut05cell ut05output" '+(shown?'data-cr-key="'+esc(shown.key)+'"':'disabled')+' title="'+esc(tip)+'" aria-label="'+esc(tip)+'">'+(shown?icon(shown.key)+'<small>'+shown.n+'</small>':'')+'</button></div>'+
  (station(r)?'<div class="ut05thinprogress" title="Powered production progress"><i style="width:'+Math.floor(100*(d?.work.progress??0)/C.UT05_STATIONS[r.kind].ticks)+'%"></i></div>':'')+
  '<small>'+esc(shown?label(shown.key):'Arrange ingredients')+(heated(r)?' · Heat '+(d?.work.heat??0):'')+'</small><small>R recipes · U uses · F2 settings</small></div>';
 }
  function open(r){if(!near(r))return false;const claim=Interaction.fixtureOwner(r);if(claim&&!Interaction.sneaking()){Interaction.refuse(claim);return false}if(processor(r)&&!ensureCells(r))return false;globalThis.MaxxiaRadiant?.materialize(r);globalThis.MaxxiaRealms?.materialize(r);privateAccess=claim?key(r.p):null;selected=key(r.p);settingsMode=false;Meridian.openPair('machines');return true}
 function refresh(){if(page==='desk')Meridian.open('machines')}
 function configureWindow(r){if(!open(r))return false;settingsMode=true;refresh();return true}
 document.addEventListener('maxxia-modechange',()=>{if(page==='play'||page==='title'||page==='death')privateAccess=null});
 const dragPack='application/x-maxxia-pack-item',dragMachine='application/x-maxxia-machine-item';
 function dragType(e,k){return Array.from(e.dataTransfer?.types??[]).includes(k)}
 function clearDrag(){panel.querySelectorAll('.ut04dragover').forEach(el=>el.classList.remove('ut04dragover'))}
 document.addEventListener('dragstart',e=>{
  if(page!=='desk')return;const r=current(),b=e.target.closest?.('[data-ut04-ref],[data-ut05-cell],[data-ut05-output]');if(!b||!r||!e.dataTransfer)return;
  let data={machine:key(r.p),all:e.shiftKey};
  if(b.hasAttribute('data-ut05-cell')){const j=+b.dataset.ut05Cell;if(!record(active(),r)?.cells?.[j]?.length){e.preventDefault();return}data.cell=j}
  else if(b.hasAttribute('data-ut05-output')){if(!outputEntry(active(),r)){e.preventDefault();return}data.output=true}
  else {const a=entries(active(),r,b.dataset.ut04Side).find(x=>x.ref===b.dataset.ut04Ref);if(!a){e.preventDefault();return}data.side=b.dataset.ut04Side;data.ref=a.ref}
  e.dataTransfer.setData(dragMachine,JSON.stringify(data));e.dataTransfer.effectAllowed='move';
 },true);
 function dropTarget(e){const t=e.target.closest?.('[data-ut04-drop]');if(t?.dataset.ut04Drop==='in'&&dragType(e,dragPack))return t;if(dragType(e,dragMachine))return e.target.closest?.('[data-ut05-cell],[data-window-id=inventory] .ubag');return null}
 document.addEventListener('dragover',e=>{if(page!=='desk'||!current())return;const t=dropTarget(e);clearDrag();if(!t)return;t.classList.add('ut04dragover');e.preventDefault();e.stopImmediatePropagation();e.dataTransfer.dropEffect='move'},true);
 document.addEventListener('dragend',clearDrag,true);
 document.addEventListener('dragleave',e=>{if(!e.relatedTarget||!e.target.closest?.('.ut04dragover')?.contains(e.relatedTarget))clearDrag()},true);
 document.addEventListener('drop',e=>{
  if(page!=='desk')return;const r=current(),t=dropTarget(e);clearDrag();if(!r||!t)return;e.preventDefault();e.stopImmediatePropagation();
  try{
   const take=dragType(e,dragMachine),data=JSON.parse(e.dataTransfer.getData(take?dragMachine:dragPack));if(take&&data.machine!==key(r.p))return;
   let ok=false;const all=data.all||e.shiftKey,target=t.hasAttribute('data-ut05-cell')?+t.dataset.ut05Cell:null;
   if(take&&Number.isInteger(data.cell)){ok=target===null?takeCell(r,data.cell,all):moveCell(r,data.cell,target)}
   else if(take&&data.output){if(target!==null)return;ok=claimOutput(r)}
   else{
    if(typeof data.ref!=='string'||!(/^(u:uid:[a-z0-9:]+|m:[a-z0-9]+)$/.test(data.ref)))return;
    const side=take?data.side:'in';if(!['in','out'].includes(side))return;const a=entries(active(),r,side,!take).find(x=>x.ref===data.ref);if(!a)return;
    const amount=all?a.n:take?1:Math.max(1,Math.min(a.n,Number.isSafeInteger(data.n)?data.n:1));
    ok=!take&&target!==null?depositCell(r,target,a.ref,amount):transfer(r,side,a.ref,amount,take)
   }
   if(!ok)note('Transfer unavailable; check slot, capacity and ownership.');refresh()
  }catch(err){note('Invalid item transfer.')}
 },true);
  document.addEventListener('keydown',e=>{if(page==='desk'&&e.code==='Enter'&&(e.target.matches?.('[data-ut04-search]')||e.target.matches?.('[data-ut04-recipe-search]'))){e.preventDefault();e.stopImmediatePropagation();e.target.blur()}},true);
 document.addEventListener('click',e=>{if(page!=='desk')return;const b=e.target.closest?.('[data-ut04-all],[data-ut04-close]');if(!b)return;const r=current();if(!r)return;e.preventDefault();e.stopImmediatePropagation();if(b.hasAttribute('data-ut04-close')){play();return}for(const a of entries(active(),r,'in'))if(!transfer(r,'in',a.ref,a.n,true))break;refresh()},true);
 document.addEventListener('click',e=>{if(page!=='desk')return;const b=e.target.closest?.('[data-ut07-read],[data-ut07-eat]');if(!b)return;const r=current();if(!r)return;if(b.dataset.ut07Read)homeRead(r,b.dataset.ut07Read);else if(b.dataset.ut07Eat)homeEat(r,b.dataset.ut07Eat);e.preventDefault();e.stopImmediatePropagation();},true);
 document.addEventListener('click',e=>{if(page!=='desk')return;const b=e.target.closest?.('[data-ut04-ref],[data-ut04-pulse],[data-ut05-repair],[data-ut05-cell],[data-ut05-output],[data-ut05-back]');if(!b)return;const r=current();if(!r)return;const d=b.dataset;if(Object.hasOwn(d,'ut05Back')){settingsMode=false}else if(Object.hasOwn(d,'ut05Cell')){if(!takeCell(r,+d.ut05Cell,e.shiftKey))return}else if(Object.hasOwn(d,'ut05Output')){claimOutput(r)}else if(Object.hasOwn(d,'ut05Repair')){if(!repair(r))note('Add damaged equipment and matching repair materials; make room in output.')}else if(Object.hasOwn(d,'ut04Pulse')){if(!pulse(r,true))note('Missing ingredients, blocked outlet or full output.');else checkpoint()}else{let n=e.shiftKey?+d.ut04N:1;if(!transfer(r,d.ut04Side,d.ut04Ref,n,d.ut04Take==='1'))note('Transfer unavailable; check capacity and ownership.')}refresh()},true);
 document.addEventListener('change',e=>{if(page!=='desk')return;const r=current();if(!r)return;const d=e.target.dataset,rec=record(active(),r);
  if(Object.hasOwn(d,'ut04Recipe'))config(r,e.target.value||null,rec?.filter??null);
  else if(Object.hasOwn(d,'ut04Filter'))config(r,rec?.recipe??null,e.target.value||null);
  else if(Object.hasOwn(d,'ut04Dir')||Object.hasOwn(d,'ut04Channel')){UT.network().edit(r.p,Object.hasOwn(d,'ut04Dir')?{dir:+e.target.value}:{channel:+e.target.value},MaxxiaEngine.mxRead);checkpoint()}
  else if(Object.hasOwn(d,'ut04Search'))search=e.target.value;
  else if(Object.hasOwn(d,'ut04RecipeSearch'))recipeQuery=e.target.value;
  else return;refresh()
 },true);
 Meridian.register({id:'machines',label:'Machines',icon:'machines',rect:[50,8,24,42],layoutVersion:3,minHeight:()=>settingsMode?50:0,title:()=>current()?A.DEVICES[current().kind].name:'Workshop machines',render});
 return {miningTransfer,takeDisplayed,farmCycle,farmStats:()=>{const t=farmTimings.slice().sort((a,b)=>a-b);return {...farmStats,samples:t.length,p50Ms:t[Math.floor((t.length-1)*.5)]??0,p95Ms:t[Math.floor((t.length-1)*.95)]??0}},transportStats:()=>({...transportStats}),harvestCrop,homeRead,homeEat,cursorSource,cursorDeposit,cursorMove,cursorMachine,configureWindow,fillFromPack,manualPlan,depositCell,takeCell,moveCell,claimOutput,repair,repairPlan,visualValue,advanceStation,toggleStation,seedDemo,validParcel,valid,stage,open,tick,before,signal,empty,remove,transfer,config,pulse,send,hopper,craftingPlan,record,outputSide,id,reset:()=>{transportBatch=null;transportMode=false;selected=null;settingsMode=false;cursor=0;stationCursor=0;farmCursor=0;incubationClock.clear();farmTimings.length=0;Object.assign(farmStats,{examined:0,attempts:0,commits:0,localValidations:0,peakBatch:0,peakMs:0});dirtyAt=lastCheckpoint=0}};
})();
