// AC08 worldfold: per-character, per-seed persistent world envelopes. The
// active traveller's actual UID namespace is shared; old saved backpacks
// are replaced, not added to, when a seed is revisited.
const Worldfold=(()=>{
 let pending=false,dbPromise=null;
 const clone=MI.clone, req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 function db(){return dbPromise??=new Promise((ok,no)=>{const r=indexedDB.open('Maxxia Worldfold v1:'+location.pathname,1);r.onupgradeneeded=()=>r.result.createObjectStore('worlds');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
 async function get(key){const d=await db();return req(d.transaction('worlds','readonly').objectStore('worlds').get(key))}
 async function put(key,raw){const d=await db();return new Promise((ok,no)=>{const t=d.transaction('worlds','readwrite');t.objectStore('worlds').put(raw,key);t.oncomplete=()=>ok(true);t.onerror=t.onabort=()=>no(t.error??Error('Worldfold storage failed'))})}
 const key=(ns,seed)=>ns+':'+seed;
 function bagTree(st){const items=new Set(),invs=new Set(['bag']);function visit(k){if(items.has(k))return;items.add(k);const x=st.instances[k],id=mi18Child(k),v=st.inventories[id];if(x&&v){invs.add(id);v.instanceIds.forEach(visit)}}st.inventories.bag.instanceIds.forEach(visit);return {items,invs}}
 function restrictions(env){const st=env.character.inventoryState,bag=bagTree(st);for(const uid of bag.items){const x=st.instances[uid];if(x.boundQuestId||mi20Def(CAT,x)||mi17Def(x)||mi21Def(CAT,x)?.bound||x.metadata?.soul||env.titles?.rows?.some?.(r=>r.uid===uid))return 'Leave world-bound quest items, bank notes, captured souls and legendary relics in this world before folding.'}return null}
 function replaceTraveller(dest,source){
  const w=dest.character,a=source.character,d=w.inventoryState,o=a.inventoryState;
  if(d.seed!==o.seed)throw Error('Worldfold inventory namespace does not match');
  const old=bagTree(d),trav=bagTree(o);
  for(const k of old.items)delete d.instances[k];for(const k of old.invs)delete d.inventories[k];
  for(const k of trav.items){if(d.instances[k])throw Error('A carried object already exists in the destination world');d.instances[k]=clone(o.instances[k])}
  for(const k of trav.invs)d.inventories[k]=clone(o.inventories[k]);
  d.equipment=clone(o.equipment);d.gold=o.gold;d.nextSequence=Math.max(d.nextSequence,o.nextSequence);d.revision=Math.max(d.revision,o.revision)+1;d.rngState=o.rngState;
  if(o.alchemy)d.alchemy=clone(o.alchemy);
  if(o.magic15||Object.values(d.instances).some(x=>x.affixes.length))d.magic15={stock:d.magic15?.stock??false,clock:Math.max(d.magic15?.clock??0,o.magic15?.clock??0),effects:{}};
  // Preserve the destination's world-owned enchantments; portable item
  // bindings, tools and buckets follow their owner, not the old terrain.
  if(a.en01){const destE=w.en01??{version:1,bindings:[],buckets:[],next:1},carry=a.en01.bindings.filter(b=>trav.items.has(b.uid)||!b.uid.startsWith('uid:')),existing=destE.bindings.filter(b=>b.uid.startsWith('uid:')&&!old.items.has(b.uid)&&!trav.items.has(b.uid)&&d.instances[b.uid]);w.en01={...clone(a.en01),next:Math.max(a.en01.next,destE.next),bindings:[...existing,...clone(carry)]}}
  for(const field of ['ga','name','bodyRig','career','groups','skills','progress','attributes','advancement','hp','maxHP','sp','maxSP','fatigue','hours','spell','fieldAlchemy','en02','en03','potionState','status13','advance','drawback'])if(Object.hasOwn(a,field))w[field]=clone(a[field]);
  if(a.mx){w.mx??={...clone(a.mx),queue:{},hot:{},tick:0};for(const field of ['stock','slots','index','manual'])w.mx[field]=clone(a.mx[field])}
  if(a.mn){w.mn??={...clone(a.mn),piles:[],machines:{},cargo:{},surveys:{},depleted:{},mined:{},discovered:{},next:1,contract:null};w.mn.parts=clone(a.mn.parts);w.mn.migrated=true}
  w.ready=false;w.flags.magicReady=false;w.acWorlds=clone(a.acWorlds??{});
  // A carried object can have a held orientation or a dressed scenery link.
  // Keep their identity, and delete stale references from the old backpack.
  dest.itemPoses=(dest.itemPoses??[]).filter(r=>!old.items.has(r[0])).concat((source.itemPoses??[]).filter(r=>trav.items.has(r[0])));
  if(dest.dressing?.links&&source.dressing?.links)dest.dressing.links=dest.dressing.links.filter(r=>!old.items.has(r[0])).concat(source.dressing.links.filter(r=>trav.items.has(r[0])));
  return dest
 }
 async function generate(seed,source){const preview=await MaxxiaArchive.call('preview',{seed});const plan=await new Promise((ok,no)=>{const w=new Worker('src/engine/placement-worker.mjs?v=RL08A',{type:'module'});w.onerror=()=>{w.terminate();no(Error('World survey worker failed'))};w.onmessage=({data})=>{if(data.error){w.terminate();no(Error(data.error))}else if(data.plan){w.terminate();if(data.plan.issues.length)no(Error(data.plan.issues.join('; ')));else ok(data.plan)}};w.postMessage({seed,records:preview.records,scenario:'writ',density:3,spacing:600})});const {id,census}=await MaxxiaArchive.call('compile',{seed,withPeople:true,placement:plan,fingerprint:preview.fingerprint});plan.routes.census=census;globalThis.iw07Network=plan.routes;globalThis.iw04World=id;
  globalThis.MaxxiaFoldSeed={seed:source.character.inventoryState.seed,next:source.character.inventoryState.nextSequence};
  try{iwCreation=true;iwSeed=seed;utCreationMode='normal';utFreshWorld=false;mi08CreationRig=source.character.bodyRig;StartScenario.clear();page='play';iw04Start('Warrior',source.character.name);return combinedSave(MB01.serializable(s))}
  finally{delete globalThis.MaxxiaFoldSeed}
 }
 async function travel(uid,seed){
  if(pending||!s||!Number.isInteger(seed)||seed<1||seed>0xffffffff)return false;
  if(!Capsule.profile(s.inventoryState.instances[uid])||Capsule.profile(s.inventoryState.instances[uid]).style!=='worldfold'||!MI.ids(s.inventoryState,'bag').includes(uid))return note('Carry the compressed Worldfold Observatory.'),false;
  if(!iwActive()||!MaxxiaArchive)return note('Worldfold requires the native imperial world archive.'),false;
  if(Object.values(s.inventoryState.instances).some(Capsule.deployed))return note('Compress all deployed capsules before folding.'),false;
  const current=MaxxiaEngine.imperialSeed(),ns=s.inventoryState.seed;if(seed===current)return note('You are already in that world.'),false;EN.migrate(s);EN.sync();
  const source=combinedSave(MB01.serializable(s)),reason=restrictions(source);if(reason)return note(reason),false;
  pending=true;globalThis.MaxxiaFoldTransition=true;let stored=false;try{
   source.character.acWorlds={...(source.character.acWorlds??{}),[current]:true,[seed]:true};
   note('Worldfold: preserving the current world…');await put(key(ns,current),JSON.stringify(source));stored=true;
   let raw=await get(key(ns,seed)),dest;if(raw){dest=JSON.parse(raw);note('Worldfold: returning to preserved seed '+seed+'…')}else{note('Worldfold: surveying a new world seed…');dest=await generate(seed,source)}
   replaceTraveller(dest,source);
   if(!load(JSON.stringify(dest)))throw Error('Destination validation failed');
   s.acWorlds=source.character.acWorlds;delete globalThis.MaxxiaFoldTransition;checkpoint();note('Worldfold complete · seed '+seed);return true
  }catch(e){console.warn('Worldfold rollback',e);if(stored)load(JSON.stringify(source));note('Worldfold could not complete: '+e.message);return false}
  finally{pending=false;delete globalThis.MaxxiaFoldTransition;delete globalThis.MaxxiaFoldSeed}
 }
 return {travel,replaceTraveller,bagTree,restrictions}
})();
function worldfoldTravel(uid,seed){return Worldfold.travel(uid,seed)}
