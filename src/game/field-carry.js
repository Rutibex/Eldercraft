// PH07: the field belt remains an authoritative gameplay ledger. A carried
// stock unit becomes a real inventory instance on release, then returns to
// its exact ledger on collection. No parallel count or synthetic visual loot.
const FieldCarry=(()=>{
 const models=globalThis.MaxxiaFieldCarryModels,I=MaxxiaItemCore,descs=new Map(),tools=MaxxiaMiningKernel.TOOLS,buckets=new Set(['bucket','water','lava','slime','oil','acid']);
 const id=(kind,k)=>'MX-PH-'+kind+'-'+k;
 let installed=false;
 const material=k=>{if(tools[k]||buckets.has(k))return 'iron';const b=MaxxiaEngine.mnBlock(+k),mark=MaxxiaAetherstone.markerInfo(+k),m=b?.material;if(mark?.kind==='walltorch')return 'timber';if(mark?.kind==='lantern')return 'brass';try{return MaxxiaMaterials.resolve(m??'mixed').id}catch{return 'mixed'}};
 function install(){if(installed)return;installed=true;const base=CAT.templates['MX-UT04-parcel'];const add=(kind,k,name,weight,tool=false,bucket=false)=>{
  const key=id(kind,k),m=material(k),d={kind,key:String(k),name,tool,bucket,mass:Math.max(1,Math.round(weight)),material:m,id:key};descs.set(key,d);models.register(key,d);
  CAT.templates[key]={...base,id:key,displayName:name,family:'misc',stackPolicy:tool||bucket?'individual':'compatible',weightGrams:d.mass,baseValue:tool?tools[k].price:0,durability:tool?tools[k].durability:null,allowedMaterials:[],slots:[],boundQuestId:null,carriedMaterial:m,tags:['PH07','fieldStock'],provenance:{source:'PH07 physical field ledger',legacyAlias:key}};
  CAT.aliases[key]=key;items[key]=[name,tool?tools[k].price:0];
 };
 for(const [k,name] of Object.entries(MX.stockNames()))add('stock',k,name,MN.rawMass(k),!!tools[k],buckets.has(k));
 for(const k of Object.keys(MaxxiaMiningKernel.DENSITY).filter(k=>!['21','23','6823'].includes(k)))add('part',k,(MX.stockNames()[k]??('Mineral '+k))+' fragment (5 L)',MaxxiaMiningKernel.chunkMass(+k,1));
 // The authored underground specimens were the last catalogued templates
 // using sprite fallbacks; reuse their existing native geometry and palettes.
 for(const t of Object.values(CAT.templates))if(t.id.startsWith('MX-UG-')&&(!MaxxiaEquipment?.hasModel(t.id)||['MX-UG-66084','MX-UG-66085'].includes(t.id))){const k=t.id.slice(6),r=MaxxiaDepths.UG_BY_ID.get(+k);models.register(t.id,{kind:'sample',key:k,name:t.displayName,form:r?.form})}
 }
 const desc=x=>descs.get(typeof x==='string'?x:x?.templateId);
 const source=(ref)=>{const [kind,...parts]=String(ref).split(':'),k=parts.join(':'),d=descs.get(id(kind==='m'?'stock':kind==='p'?'part':'unknown',k));return d??null};
 function count(ref){const d=source(ref);if(!d||!s)return 0;const n=d.kind==='stock'?(s.mx?.stock[d.key]??0):(s.mn?.parts[d.key]??0);return d.tool?Number(n>0||!!EN.lookup(d.key)):n}
 function validItem(x){const d=desc(x);if(!d)return true;const m=x.metadata??{};if(d.bucket)return Object.keys(m).every(k=>k==='fieldBucketUid')&&(m.fieldBucketUid===undefined||/^pail\.[1-9]\d*$/.test(m.fieldBucketUid));return Object.keys(m).length===0}
 function validate(w){if(!w?.inventoryState)return true;const seen=new Set(w.en01?.buckets.map(b=>b.uid)??[]);for(const x of Object.values(w.inventoryState.instances)){if(!validItem(x))throw Error('Invalid physical field item');if(desc(x)?.bucket&&x.metadata.fieldBucketUid){const k=x.metadata.fieldBucketUid;if(seen.has(k)||!w.en01||+k.slice(5)>=w.en01.next)throw Error('Duplicate bucket identity');seen.add(k)}}return true}
 function snapshot(){EN.migrate(s);EN.sync();return {inventoryState:MI.clone(s.inventoryState),mx:{...s.mx,stock:{...s.mx.stock},slots:s.mx.slots.slice()},mn:{...MN.state(),parts:{...MN.state().parts}},en01:MI.clone(s.en01)}}
 function remap(q,from,to,base){const b=q.en01.bindings.find(b=>b.uid===from);if(b){if(q.en01.bindings.some(a=>a!==b&&a.uid===to))throw Error('Duplicate physical enchantment');b.uid=to;b.base=base}q.mx.slots=q.mx.slots.map(k=>k?.startsWith('e:'+from+'#')?'e:'+to+'#'+k.split('#')[1]:k)}
 function trim(q,k,n){const a=q.mx.stock;a[k]=(a[k]??0)-n;if(a[k]<=0)a[k]=0}
 function clean(q){const st=q.inventoryState;st.piles=st.piles.filter(p=>{if(MI.ids(st,p.inventoryId).length)return true;delete st.inventories[p.inventoryId];return false});for(const [k,n] of Object.entries(q.mn.parts))if(n<=0)delete q.mn.parts[k];st.revision++;q.mn.rev++;MI.validate(CAT,st);const w={...s,...q};MN.validate(w);validate(w);EN.validate(w);if(!MN.fits(st,q.mx.stock,q.mn.parts))throw Error('Your pack cannot hold that much.')}
 function apply(q,save=true){clean(q);s.inventoryState=q.inventoryState;s.mx.stock=q.mx.stock;s.mx.slots=q.mx.slots;s.mn.parts=q.mn.parts;s.mn.rev=q.mn.rev;s.en01=q.en01;EN.invalidate();spatialInvalidateInventory();meRefresh();updateHUD();if(save)checkpoint()}
 function pseudo(x,d,pose){return {id:'wo:item:'+x.uid,source:x.uid,kind:'item',template:x.templateId,holder:'bag',phItem:x,name:d.name,quantity:x.quantity,massKg:d.mass*x.quantity/1000,mode:'fixed',rotation:pose,position:MaxxiaEngine.position().feet,location:'ground',map:s.loc,material:d.material,size:[.5,.5]}}
 function drop(ref,n=1){const d=source(ref);if(!d||!count(ref)||!s||!MaxxiaEngine.isVeyr())return false;n=d.tool?1:Math.min(n,count(ref));if(!Number.isSafeInteger(n)||n<1)return false;
  // Buckets are stateful individuals. Drop as many as fit in reachable
  // separate spots, never silently discard the rest of a requested stack.
  const q=snapshot(),st=q.inventoryState,positions=[],ids=[];let moved=0;
  try{for(let j=0;j<(d.bucket?Math.min(100,n):1);j++){const amount=d.bucket?1:n,inv='pile:'+st.nextPile++,opts={owner:'player',quantity:amount};
   if(d.tool)opts.currentCondition=q.mx.stock[d.key];
   let b=null;if(d.bucket){b=q.en01.buckets.find(x=>x.kind===d.key);if(!b)throw Error('Bucket ledger out of sync');opts.metadata={fieldBucketUid:b.uid}}
   I.addInventory(st,inv,'pile',null,'player');const uid=I.issue(CAT,st,inv,d.id,opts),x=st.instances[uid],pose=d.tool?[0,0,90]:[0,0,0],o=pseudo(x,d,pose);
   const target=looseSpot(o,{pose,mode:'fixed'},positions);if(!target){delete st.instances[uid];delete st.inventories[inv];if(!moved)throw Error('No clear space to release this object.');break}
   positions.push(target.location);st.piles.push({inventoryId:inv,...target.location});ids.push(uid);
   if(d.kind==='part')q.mn.parts[d.key]-=amount;
   else if(d.tool){remap(q,d.key,uid,d.id);q.mx.stock[d.key]=0;q.mx.slots=q.mx.slots.map(k=>k===d.key?null:k)}
   else{trim(q,d.key,amount);if(b){q.en01.buckets=q.en01.buckets.filter(x=>x.uid!==b.uid);remap(q,b.uid,uid,d.id)}}
   moved+=amount;
  }
  if(!moved)return false;apply(q);if(page==='desk')Meridian.open('inventory');note('Dropped '+d.name+(moved>1?' × '+moved:'')+(moved<n?' · remaining stock retained':''));cue('confirm');return true;
  }catch(e){note(e.message);return false}
 }
 function store(ref,n,inv){const d=source(ref);if(!d||!s||!mi18IsChild(inv)||!globalThis.MaxxiaCapsules?.profile(s.inventoryState.instances[mi18Parent(inv)])||!MaxxiaCapsules.reach(mi18Parent(inv)))return false;
  const q=snapshot(),st=q.inventoryState;n=d.tool?1:Math.min(Math.floor(n),count(ref));if(n<1||!Number.isSafeInteger(n))return false;
  try{let moved=0;for(let j=0;j<(d.bucket?Math.min(n,100):1);j++){const amount=d.bucket?1:n,opts={owner:'player',quantity:amount};if(d.tool)opts.currentCondition=q.mx.stock[d.key];let b=null;if(d.bucket){b=q.en01.buckets.find(x=>x.kind===d.key);if(!b)throw Error('Bucket ledger out of sync');opts.metadata={fieldBucketUid:b.uid}}
   const uid=I.issue(CAT,st,inv,d.id,opts);
   if(d.kind==='part')q.mn.parts[d.key]-=amount;else if(d.tool){remap(q,d.key,uid,d.id);q.mx.stock[d.key]=0;q.mx.slots=q.mx.slots.map(k=>k===d.key?null:k)}else{trim(q,d.key,amount);if(b){q.en01.buckets=q.en01.buckets.filter(x=>x.uid!==b.uid);remap(q,b.uid,uid,'bucket')}}moved+=amount;
  }apply(q);note('Stored '+d.name+(moved>1?' × '+moved:''));return true}catch(e){note(e.message);return false}}
 function pickup(command,claim=null){const x=s.inventoryState.instances[command.uid],d=desc(x);if(!d||command.type!=='move'||command.to!=='bag'||!(['pile','recovery'].includes(s.inventoryState.inventories[command.from]?.context)||mi18IsChild(command.from)&&globalThis.MaxxiaCapsules?.profile(s.inventoryState.instances[mi18Parent(command.from)])&&MaxxiaCapsules.reach(mi18Parent(command.from))))return undefined;
  // A second tool of the same kind is a real spare in the pack. It is
  // never merged into the active tool's durability or enchantment.
  if(d.tool&&(x.currentCondition===0||s.mx.stock[d.key]>0||EN.lookup(d.key)))return undefined;
  if(claim)return undefined;
  try{const q=snapshot(),st=q.inventoryState,u=st.instances[command.uid],inv=st.inventories[command.from],n=command.quantity??1;if(command.expectedRevision!==undefined&&command.expectedRevision!==s.inventoryState.revision||!inv?.instanceIds.includes(u.uid)||!Number.isSafeInteger(n)||n<1||n>u.quantity)throw Error('Item is no longer available.');
   if(d.tool){q.mx.stock[d.key]=u.currentCondition;remap(q,u.uid,d.key,d.key)}
   else if(d.bucket){if((q.mx.stock[d.key]??0)>=1000)throw Error('Too many carried buckets.');const b=u.metadata.fieldBucketUid??('pail.'+q.en01.next++);q.en01.buckets.push({uid:b,kind:d.key});q.mx.stock[d.key]=(q.mx.stock[d.key]??0)+1;remap(q,u.uid,b,'bucket')}
   else if(d.kind==='part'){let total=(q.mn.parts[d.key]??0)+n;const U=MaxxiaMiningKernel.UNITS,whole=Math.floor(total/U);q.mn.parts[d.key]=total%U;if(whole)q.mx.stock[d.key]=(q.mx.stock[d.key]??0)+whole}
   else q.mx.stock[d.key]=(q.mx.stock[d.key]??0)+n;
   u.quantity-=n;if(!u.quantity){inv.instanceIds=inv.instanceIds.filter(k=>k!==u.uid);delete st.instances[u.uid]}inv.revision++;
   if(d.tool&&!q.mx.slots.includes(d.key)){const slot=q.mx.slots.findIndex((k,i)=>!k&&i<9);if(slot>=0)q.mx.slots[slot]=d.key}
   apply(q);return {ok:true,state:st,uid:command.uid,to:'bag',fieldStock:true}
  }catch(e){note(e.message);return null}
 }
 function activate(uid){const x=s.inventoryState.instances[uid],d=desc(x);if(!d?.tool||!MI.ids(s.inventoryState,'bag').includes(uid))return false;if(!x.currentCondition){note('Repair this broken field tool before readying it.');return false;}try{const q=snapshot(),st=q.inventoryState,old=q.mx.stock[d.key]??0,u=st.instances[uid],bag=st.inventories.bag;let spare=null;if(old>0||q.en01.bindings.some(b=>b.uid===d.key)){spare=I.issue(CAT,st,'bag',d.id,{owner:'player',currentCondition:old});remap(q,d.key,spare,d.id)}remap(q,uid,d.key,d.key);q.mx.stock[d.key]=u.currentCondition;bag.instanceIds=bag.instanceIds.filter(k=>k!==uid);delete st.instances[uid];bag.revision++;if(!q.mx.slots.includes(d.key)){const index=q.mx.slots.findIndex((k,i)=>!k&&i<9);if(index>=0)q.mx.slots[index]=d.key}apply(q);MX.assign(q.mx.index,d.key);Meridian.open('inventory');note(d.name+' selected · '+q.mx.stock[d.key]+' condition');return true}catch(e){note(e.message);return false}}
 function cabbageStorm(requested=100){
  if(!dpDev()||!s||s.loc!=='island'||![100,1000].includes(requested))return false;
  const t=Object.values(CAT.templates).find(t=>t.displayName.toLowerCase()==='cabbage'),E=MaxxiaEngine,f=E.position().feet,yaw=E.position().yaw,dx=Math.cos(yaw),dz=Math.sin(yaw),x=f[0]+dx*3.2,z=f[2]+dz*3.2,floor=E.floorSurface([x,f[1]+1,z],3);if(!t||!floor?.support){note('Choose an open, level testing area.');return false}
  const wide=requested===1000,y=floor.position[1]+.50,spots=[];
  // The original 100-object rain remains exactly as before. The 1,000-object
  // challenge uses a broad, ground-supported grid so out-of-budget bodies never
  // hang suspended in the air. All are real, individually owned inventory piles.
  for(let j=0;j<requested;j++){
   let p;
   if(wide){const a=(j%32-15.5)*.40,b=3.2+Math.floor(j/32)*.40,X=f[0]+a*dz+b*dx,Z=f[2]-a*dx+b*dz,h=E.floorSurface([X,f[1]+1,Z],3);
    if(!h?.support||Math.abs(h.position[1]-floor.position[1])>.12){note('1,000 cabbages need a clear level 13 × 13 m field. Try Superflat.');return false}p=[X,h.position[1]+.015,Z]
   }else{const a=(j%5-2)*.38,b=(Math.floor(j/5)%5-2)*.38;p=[x+a*dz+b*dx,y+Math.floor(j/25)*.42,z-a*dx+b*dz]}
   if(!MaxxiaSpace.positionValid(p)||E.structureRead(p.map(Math.floor))?.solid){note('Not enough open space for '+requested+' cabbages. Try Superflat.');return false}spots.push(p)
  }
  try{const st=MI.clone(s.inventoryState),uids=[];for(const p of spots){const inv='pile:'+st.nextPile++;I.addInventory(st,inv,'pile',null,'player');uids.push(I.issue(CAT,st,inv,t.id,{owner:'player',quantity:1}));st.piles.push({inventoryId:inv,mapId:'island',x:p[0],height:p[1],z:p[2],pose:[0,0,0],mode:'fixed'})}
   st.revision++;MI.validate(CAT,st);s.inventoryState=st;spatialInvalidateInventory();MaxxiaPhysics.setConfig('high');meRefresh();
   for(let j=0;j<uids.length;j++){const o=meObjects.get(dressing.itemId(uids[j])),b=o&&motionOf(o),a=j*2.399963,vel=.6+(j%5)*.25;if(!b)continue;
    if(!wide||j<100)motionWorld.kick(b.key,[Math.cos(a)*vel,.12+(j%3)*.12,Math.sin(a)*vel]);
    else {b.state='sleeping';b.quiet=24;b.v=[0,0,0];motionWorld.active.delete(b.key)}
   }
   play();checkpoint();note(requested+' independent cabbages released · '+(wide?'100 initial impulses; nearby high-detail physics':'High physics detail'));return true
  }catch(e){note(e.message);return false}
 }
 function audit(){return {fieldTemplates:descs.size,stock:Object.values(MX.stockNames()).length,parts:[...descs.values()].filter(d=>d.kind==='part').length,tools:[...descs.values()].filter(d=>d.tool).length,buckets:[...descs.values()].filter(d=>d.bucket).length}}
 return {install,desc,source,count,drop,store,pickup,activate,cabbageStorm,validItem,validate,audit};
})();
globalThis.MaxxiaFieldCarry=FieldCarry;
