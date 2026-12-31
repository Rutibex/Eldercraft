// AC01–AC08. The capsule is a normal item UID with one real child inventory.
// Deployment transfers that exact UID into the world; retraction reverses it.
// No separate copies of cargo or duplicate vehicle-title records are created.
const Capsule=(()=>{
 const K=globalThis.MaxxiaCapsuleKernel, I=MaxxiaItemCore, D=K.BY_ID, profile=x=>D[typeof x==='string'?x:x?.templateId],deployed=x=>!!profile(x)&&!!x.metadata?.ac?.deployed;
 let installed=false,ride=null,rideOwner=null,launch=null,input={f:0,r:0,run:false,jump:false,down:false},lastBore=0,shopFilter='all',busy=false,hiddenCameraUid=null,crashOwner=null,lastCrash=new Map();
 const meta=x=>x.metadata.ac??{deployed:false,blocks:null,placements:[]},child=uid=>mi18Child(uid), E=()=>MaxxiaEngine;
 const isPacked=x=>!!profile(x)&&!deployed(x);
 const finite3=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
 const yawRad=a=>-a*Math.PI/180;
 const toLocal=(v,yaw)=>{const r=yaw*Math.PI/180,c=Math.cos(r),a=Math.sin(r);return [c*v[0]-a*v[2],v[1],a*v[0]+c*v[2]]};
 const toWorld=(v,yaw)=>toLocal(v,-yaw);
 function install(){if(installed)return;installed=true;const t=CAT.templates['MX-UT04-parcel'];for(const d of K.PROFILES){CAT.templates[d.id]={...t,id:d.id,displayName:d.name+' capsule',family:'container',stackPolicy:'individual',weightGrams:100,baseValue:d.price,durability:null,allowedMaterials:[],slots:[],boundQuestId:null,utility:{kind:'container',capacity:d.capacity,accept:'aether'},carriedMaterial:'brass',tags:['aetherCapsule'],provenance:{source:'AC Aether Corporation',legacyAlias:d.id}};CAT.aliases[d.id]=d.id;items[d.id]=[d.name+' capsule',d.price]}}
 function validItem(x){const d=profile(x);if(!d)return !x?.metadata?.ac;const a=x.metadata?.ac;if(a===undefined)return true;if(!a||typeof a.deployed!=='boolean'||Object.keys(a).some(k=>!['deployed','blocks','origin','yaw','placements','condition','seed','devices','plots'].includes(k)))return false;
  if(a.deployed&&(!finite3(a.origin)||!Number.isFinite(a.yaw)||!Number.isSafeInteger(a.seed)))return false;
  if(a.blocks!==null&&a.blocks!==undefined){if(!d.house||!Array.isArray(a.blocks)||a.blocks.length>16000||a.blocks.some(r=>!Array.isArray(r)||r.length!==4||!r.every(Number.isSafeInteger)||r.slice(0,3).some(v=>Math.abs(v)>32)||r[3]<=0||!E().mnBlock(r[3])))return false;const seen=new Set(a.blocks.map(r=>r.slice(0,3).join(',')));if(seen.size!==a.blocks.length)return false}
  if(a.placements!==undefined&&(!Array.isArray(a.placements)||a.placements.length>1024||a.placements.some(r=>!r||typeof r.uid!=='string'||!finite3(r.p)||r.p.some(v=>Math.abs(v)>40)||r.pose!==null&&!finite3(r.pose))))return false;
  if(a.plots!==undefined&&(!Array.isArray(a.plots)||a.plots.length>1024||a.plots.some(r=>!r||!finite3(r.rel)||!r.row||!finite3(r.row.p))))return false;if(a.devices!==undefined&&(!Array.isArray(a.devices)||a.devices.length>256||a.devices.some(q=>!q||!q.row||!finite3(q.rel)||!Array.isArray(q.bins)||q.bins.length>2||q.bins.some(b=>!Array.isArray(b.items)||b.items.length>1000||b.items.some(uid=>typeof uid!=='string')))))return false;return a.condition===undefined||Number.isFinite(a.condition)&&a.condition>=0&&a.condition<=100
 }
 function validate(w){if(w?.acWorlds!==undefined&&(!w.acWorlds||Array.isArray(w.acWorlds)||Object.keys(w.acWorlds).length>64||Object.entries(w.acWorlds).some(([k,v])=>!/^\d+$/.test(k)||+k<0||+k>0xffffffff||v!==true)))throw Error('Invalid Worldfold ledger');if(w?.acProving!==undefined){const g=w.acProving;if(!g||Array.isArray(g)||typeof g!=='object'||!(g.seed===null||Number.isSafeInteger(g.seed)&&g.seed>=0&&g.seed<=0xffffffff)||!finite3(g.p))throw Error('Invalid proving ground');}const st=w?.inventoryState;if(!st)return true;let n=0;for(const x of Object.values(st.instances)){if(!profile(x))continue;if(++n>256||!validItem(x))throw Error('Invalid Aether capsule');const inv=mi18Locate(st,x.uid);if(deployed(x)&&!st.piles.some(p=>p.inventoryId===inv&&p.mapId==='island'))throw Error('Deployed capsule missing its physical placement');if(mi18IsChild(inv))throw Error('Aether capsules cannot be nested');const a=meta(x);if(a.placements&&new Set(a.placements.map(r=>r.uid)).size!==a.placements.length)throw Error('Duplicate packed furnishing reference');}return true}
 function mass(x){const d=profile(x);return d&&deployed(x)&&!d.house?Math.round(d.mass*1000):100}
 function size(x){const d=profile(x);return d&&deployed(x)&&!d.house?[Math.max(d.w,d.l),d.h]:null}
 function object(uid){return meObjects?.get(dressing.itemId(uid))}
 function pile(st,uid){const inv=mi18Locate(st,uid);return st.piles.find(p=>p.inventoryId===inv)}
 function vehicle(uid){const x=s?.inventoryState?.instances[uid];return deployed(x)&&!profile(x).house?x:null}
 function reach(uid,st=s?.inventoryState){const x=st?.instances[uid];if(!profile(x))return false;const inv=mi18Locate(st,uid);if(inv==='bag')return true;const p=pile(st,uid);if(!p||s.loc!=='island')return false;const d=profile(x),f=E().position().feet,dist=Math.hypot(f[0]-p.x,f[2]-p.z);return ride===uid||dist<Math.max(3.4,deployed(x)&&!d.house?Math.max(d.l,d.w)*.55+1.5:3.4)&&Math.abs(f[1]-p.height)<Math.max(3.4,d.h+1)}
 function guard(cmd,st=s.inventoryState){const x=st.instances[cmd.uid];if(!profile(x))return null;if(deployed(x))return 'Use the Aether capsule control panel to retract the deployed asset.';if(cmd.type==='consume'||cmd.type==='split'||cmd.type==='merge'||cmd.type==='lvSample'||cmd.type==='furniturePlace')return 'Aether capsules are permanent delivery devices.';if(cmd.to&&mi18IsChild(cmd.to))return 'Aether capsules cannot be nested.';return null}
 function publish(st,save=true){st.revision++;MI.validate(CAT,st);const w={...s,inventoryState:st};validate(w);s.inventoryState=st;spatialInvalidateInventory();meRefresh();updateHUD();if(save)checkpoint()}
 // Developer issuance is a test grant. Grant only the missing test-pack space,
 // never discard existing possessions or alter ordinary merchant transactions.
 function fitGrant(st,dev){if(MN.fits(st,s.mx.stock))return 0;if(!dev)throw Error('Your pack is full.');const bag=st.inventories.bag,add=Math.max(0,Math.ceil(MN.total(st,s.mx.stock)-bag.capacity));bag.capacity+=add;return add}
 function issue(d,dev=false){if(!s||!d||(dev&&!dpDev()))return false;const st=MI.clone(s.inventoryState);if(!dev&&st.gold<d.price){note('You need '+d.price.toLocaleString()+' gold.');return false}if(Object.values(st.instances).filter(profile).length>=256){note('Capsule registry is full.');return false}
  try{const uid=I.issue(CAT,st,'bag',d.id,{owner:'player'});if(!dev)st.gold-=d.price;const allowance=fitGrant(st,dev);publish(st);note((dev?'Testing capsule issued: ':'Purchased ')+d.name+(allowance?' · test pack expanded '+(allowance/1000).toFixed(2)+' kg':''));cue('confirm');return uid}catch(e){note(e.message);return false}}
 function issueAll(){if(!dpDev())return false;const st=MI.clone(s.inventoryState),ids=[];try{for(const d of K.PROFILES){if(Object.values(st.instances).filter(profile).length>=256)break;ids.push(I.issue(CAT,st,'bag',d.id,{owner:'player'}))}const allowance=fitGrant(st,true);publish(st);note(ids.length+' testing capsules issued.'+(allowance?' Test pack expanded '+(allowance/1000).toFixed(2)+' kg.':''));return ids}catch(e){note(e.message);return false}}
 function allCapsules(){return Object.values(s?.inventoryState?.instances??{}).filter(profile)}
 function otherPlot(p,except=null){for(const x of allCapsules())if(x.uid!==except&&deployed(x)&&profile(x).house){const a=meta(x);if(K.inRegion(p,K.region(profile(x),a.origin,a.yaw)))return true}return false}
 function rotateId(id,yaw){const b=E().mnBlock(id);if(!b||!['stair','ramp','thin_wall'].includes(b.shape))return id;try{const n=b.rotation??b.rot??0;return E().registry.compose(b.material,b.shape,((n+Math.round(yaw/90))%4+4)%4).id}catch{return id}}
 function target(d){
  const pos=E().position(),dir=[Math.cos(pos.yaw),0,Math.sin(pos.yaw)],dist=Math.max(3,Math.max(d.l,d.w)/2+2.2),hit=E().aimSurface('selectable',Math.min(12,dist+4));
  let v=hit?.position&&Math.hypot(hit.position[0]-pos.feet[0],hit.position[2]-pos.feet[2])>=.65?hit.position.slice():[pos.feet[0]+dir[0]*dist,pos.feet[1],pos.feet[2]+dir[2]*dist];
  if(!hit?.position||d.house||hit.normal?.[1]>.5){const floor=E().floorSurface([v[0],Math.max(v[1]+.5,pos.feet[1]+1),v[2]],5);if(floor?.support&&!floor.objectId)v[1]=floor.position[1]}
  if(d.water){const w=E().waterColumn(v[0],v[2],v[1]-12,v[1]+10);if(w)v[1]=w.surface-.25}
  const yaw=Math.round(-pos.yaw*180/Math.PI/90)*90;
  // Never bury a house foundation by rounding a sloped surface down.
  const origin=[Math.floor(v[0]),d.house?Math.ceil(v[1]-1e-5):Math.floor(v[1]),Math.floor(v[2])];
  return {origin,yaw}
 }
 function anchor(d,origin,yaw){if(!d.house){const base=[origin[0]+.5,origin[1]+.1,origin[2]+.5];if(d.water){const w=E().waterColumn(base[0],base[2],origin[1]-10,origin[1]+10);if(w)base[1]=w.surface-(d.style==='sub'?.55:.28)}return base;}const q=K.rotationPoint([Math.floor(d.l/2)-.55,1.02,0],yaw);return q.map((v,i)=>v+origin[i]+(i===1?0:.5))}
 function removeFrom(st,uid){const inv=mi18Locate(st,uid),v=st.inventories[inv];if(!v)throw Error('Missing capsule location');v.instanceIds=v.instanceIds.filter(k=>k!==uid);v.revision++;for(const k of Object.keys(st.equipment))if(st.equipment[k]===uid)st.equipment[k]=null;if(v.context==='pile'&&!v.instanceIds.length){delete st.inventories[inv];st.piles=st.piles.filter(p=>p.inventoryId!==inv)}}
 function placeUID(st,uid,p,pose=[0,0,0]){const inv='pile:'+st.nextPile++;I.addInventory(st,inv,'pile',null,'player');st.inventories[inv].instanceIds.push(uid);st.piles.push({inventoryId:inv,mapId:'island',x:p[0],height:p[1],z:p[2],pose,mode:'fixed'});return inv}
 function moveTo(st,uid,dst){removeFrom(st,uid);st.inventories[dst].instanceIds.push(uid);st.inventories[dst].revision++}
 // A native utility device and its internal item/bulk records move as a
 // unit, rather than being mined as independent marker voxels. Its input UIDs
 // remain owned by the capsule while packed.
 function captureDevices(st,uid,r,origin,yaw){
  const A=MaxxiaAetherstone,devices=[],removed=[],bulkKeys=[];
  for(const row of UT.network().rows.values()){
   const cells=A.cellsOf(row);if(!cells.some(p=>K.inRegion(p,r)))continue;
   if(!cells.every(p=>K.inRegion(p,r)))throw Error('A device crosses the capsule plot boundary. Move it inside first.');
   if(devices.length>=256)throw Error('The house has too many utility devices for one fold.');
   const k=row.p.join(','),snapshot={row:MI.clone(row),rel:K.rotationPoint(row.p.map((n,i)=>n-origin[i]),-yaw),sourceYaw:yaw,bins:[],ut:st.ut04?.[k]?MI.clone(st.ut04[k]):null,bulk:s.mn?.machines?.[k]?MI.clone(s.mn.machines[k]):null};
   if(snapshot.ut){for(const side of ['in','out']){const id=UT04.id(row.p,side),v=st.inventories[id];if(!v)continue;const b={side,capacity:v.capacity,items:v.instanceIds.slice()};for(const item of b.items){const x=st.instances[item];if(!mi18Accept(CAT,st.instances[uid],x))throw Error('Move protected machine contents outside the house.');moveTo(st,item,child(uid))}delete st.inventories[id];snapshot.bins.push(b)}delete st.ut04[k]}
   if(snapshot.bulk)bulkKeys.push(k);devices.push(snapshot);removed.push(row);
  }return {devices,removed,bulkKeys}
 }
 function defaultDevices(d){
  const A=MaxxiaAetherstone,net=new A.Network(),L=Math.floor(d.l/2),W=Math.floor(d.w/2),busy=new Set(K.houseBlueprint(d).map(r=>r.slice(0,3).join(','))),out=[];
  const plan=[['wooddoor',[L,1,0],0],['bed',[-L+2,1,-W+2],0],['storage',[-L+2,1,W-2],0],['table',[0,1,-1],0],['chair',[0,1,-2],0],['walltorch',[L-2,1,Math.max(1,W-2)],5]];
  if(['workshop','castle','palace'].includes(d.style))plan.push(['workbench',[-L+2,1,0],0],['furnace',[-L+2,1,1],0]);
  if(['tower','manor','worldfold','palace'].includes(d.style))plan.push(['bookcase',[-L+3,1,W-2],0]);
  if(d.style==='farm')plan.push(['composter',[-L+2,1,-1],0]);
  for(const [kind,p,dir] of plan){try{const row=net.place(p,kind,{dir,mount:5,channel:0});if(A.cellsOf(row).some(c=>busy.has(c.join(',')))){net.remove(p);continue}if(kind==='walltorch'){row.toggle=true;row.value=15}for(const q of A.cellsOf(row))busy.add(q.join(','));out.push({row:MI.clone(row),rel:p,sourceYaw:0,bins:[],ut:null,bulk:null})}catch{}}
  return out
 }
 function restoreDevices(st,uid,devices,origin,yaw,plan){
  const A=MaxxiaAetherstone,rows=[],bulk=[],map=new Map(plan.rows.map(r=>[r.slice(0,3).join(','),r]));
  for(const d of devices??[]){const row=MI.clone(d.row),delta=yaw-d.sourceYaw,rel=K.rotationPoint(d.rel,yaw);row.p=rel.map((v,i)=>v+origin[i]);const rd=k=>{const v=A.DIRS[k];if(!v)return k;const n=K.rotationPoint(v,delta);return A.DIRS.findIndex(q=>q.every((v,i)=>v===n[i]))};row.dir=rd(row.dir);row.mount=rd(row.mount);if(Number.isInteger(row.heading)&&row.heading>=0&&row.heading<6)row.heading=rd(row.heading);row.until=0;row.due=null;row.progress=0;
   for(const c of A.cellsOf(row))if(!K.inRegion(c,plan.r)||UT.network().get(c))throw Error('Portable device placement overlaps an existing device.');
   for(const m of A.markersOf(row))map.set(m.slice(0,3).join(','),m);
   if(d.ut){const record=MI.clone(d.ut);record.p=row.p.slice();st.ut04??={};st.ut04[row.p.join(',')]=record;for(const b of d.bins){const inv=UT04.id(row.p,b.side);I.addInventory(st,inv,'machine04',b.capacity,'player');for(const item of b.items)if(MI.ids(st,child(uid)).includes(item))moveTo(st,item,inv)}
    if(record.cells&&d.bins.some(b=>b.items.some(k=>!st.instances[k]||!MI.ids(st,UT04.id(row.p,b.side)).includes(k)))){record.cells=Array.from({length:9},()=>[]);record.locked=false;record.recipe=null;if(record.work)record.work.progress=0}if(record.incubation&&!MI.ids(st,UT04.id(row.p,'in')).includes(record.incubation.uid))record.incubation={uid:null,progress:0}
   }
   if(d.bulk)bulk.push({...MI.clone(d.bulk),p:row.p.slice()});rows.push(row);
  }
  plan.rows=[...map.values()];return {rows,bulk}
 }
 function applyTerrain(st,writes,removed=[],added=[],bulkRemove=[],bulkAdd=[],plotsRemove=[],plotsAdd=[]){
  const prior=s.inventoryState,net=UT.network(),mn=MN.state(),oldBulk={...mn.machines},inverse=writes.map(r=>[...r.slice(0,3),E().mxRead(r.slice(0,3))]);let edited=false;
  MI.validate(CAT,st);try{
   for(const r of removed)net.remove(r.p);for(const r of added)net.addRow(r);AG.portableRemove(plotsRemove);AG.portableAdd(plotsAdd);
   for(const k of bulkRemove)delete mn.machines[k];for(const r of bulkAdd)mn.machines[r.p.join(',')]=r;
   s.inventoryState=st;spatialInvalidateInventory();
   if(!E().mxWrite(writes))throw Error('Terrain work is busy. Try again in a moment.');edited=true;
   mn.rev++;publish(s.inventoryState,false);return true
  }catch(err){s.inventoryState=prior;mn.machines=oldBulk;for(const r of added)net.remove(r.p);for(const r of removed)if(!net.get(r.p))net.addRow(r);AG.portableRemove(plotsAdd);AG.portableAdd(plotsRemove);if(edited)E().mxWrite(inverse);spatialInvalidateInventory();meRefresh();throw err}
 }
 function throwCapsule(uid){
  const x=s?.inventoryState?.instances[uid],d=profile(x);if(!d||deployed(x)||mi18Locate(s.inventoryState,uid)!=='bag'||launch?.owner===s||mounted())return false;
  const at=target(d),eye=E().position().eye,now=performance.now();launch={owner:s,uid,at,from:[eye[0],eye[1]-.22,eye[2]],to:[at.origin[0]+.5,at.origin[1]+.25,at.origin[2]+.5],start:now,end:now+440};play();cue('swing');note('Capsule thrown…');return true
 }
 function renderFlight(eq){if(!launch||launch.owner!==s||!eq)return;const x=s.inventoryState.instances[launch.uid];if(!x||deployed(x))return;const t=Math.max(0,Math.min(1,(performance.now()-launch.start)/(launch.end-launch.start))),p=launch.from.map((v,i)=>v+(launch.to[i]-v)*t+(i===1?1.1*Math.sin(t*Math.PI):0));eq.offerWorld(x,p,MaxxiaSpace.basis([t*360,t*220,t*120]),'ac-flight:'+launch.uid,true)}
 function deploy(uid,at=null){
  if(busy||!s||s.loc!=='island')return false;const x=s.inventoryState.instances[uid],d=profile(x);if(!d||deployed(x)||mi18Locate(s.inventoryState,uid)!=='bag')return note('Carry a compressed capsule first.'),false;
  if(mounted())return note('Dismount first.'),false;
  if(!d.house&&condition(uid)<=0)return note('Repair the wrecked capsule before deploying it.'),false;
  const a=meta(x),t=at??target(d),yaw=t.yaw??0,origin=t.origin.map(Math.floor),seed=E().imperialSeed();let plan;
  try{
   // Try adjacent directions if another already-deployed home owns the plot.
   let chosen=origin;if(d.house)for(let i=0;i<9;i++){const r=K.region(d,chosen,yaw);const overlap=allCapsules().some(q=>q.uid!==uid&&deployed(q)&&profile(q).house&&(()=>{const z=K.region(profile(q),meta(q).origin,meta(q).yaw);return r.lo.every((v,j)=>v<=z.hi[j]&&r.hi[j]>=z.lo[j])})());if(!overlap)break;chosen=[origin[0]+Math.round(Math.cos(i*2.399)*(d.l+5)),origin[1],origin[2]+Math.round(Math.sin(i*2.399)*(d.w+5))];if(i===8)throw Error('Move a little farther from your other capsule structures.') }
   plan=K.expansionPlan(p=>E().mxRead(p),p=>E().utContains(p),d,chosen,yaw,a.blocks??null,p=>otherPlot(p,uid),rotateId,id=>!MaxxiaAetherstone.markerInfo(id));
   const st=MI.clone(s.inventoryState),v=st.instances[uid],old=meta(v),base=anchor(d,chosen,yaw);
   const obstruction=d.house?null:K.vehicleObstruction(d,base,yaw,p=>!E().utContains(p)||E().structureRead(p).solid);
   if(!d.house){for(const u of allCapsules())if(u.uid!==uid&&deployed(u)&&!profile(u).house){const p=pile(s.inventoryState,u.uid),q=profile(u);if(p&&Math.abs(base[1]-p.height)<Math.max(d.h,q.h)&&Math.hypot(base[0]-p.x,base[2]-p.z)<Math.min(d.l,d.w)*.45+Math.min(q.l,q.w)*.45)obstruction.damage=100;}}
   removeFrom(st,uid);v.metadata.ac={...old,deployed:true,origin:chosen,yaw,seed:seed??0,placements:[],devices:[],plots:[]};placeUID(st,uid,base,[yaw,0,0]);
   const cargo=st.inventories[child(uid)];
   for(const r of old.placements??[]){if(!cargo.instanceIds.includes(r.uid))continue;const rel=toWorld(r.p,yaw),p=rel.map((n,i)=>n+chosen[i]+(i===1?0:.5));if(!MaxxiaSpace.positionValid(p))continue;removeFrom(st,r.uid);placeUID(st,r.uid,p,r.pose?[r.pose[0]+yaw,r.pose[1],r.pose[2]]:null)}
   const restored=d.house?restoreDevices(st,uid,old.devices??(old.blocks==null?defaultDevices(d):[]),chosen,yaw,plan):{rows:[],bulk:[]};
   const crops=(old.plots??[]).map(q=>({...q.row,p:K.rotationPoint(q.rel,yaw).map((v,i)=>v+chosen[i])}));if(crops.length){const F=MaxxiaAgriculture,map=new Map(plan.rows.map(r=>[r.slice(0,3).join(','),r]));for(const r of crops)for(const row of [[...r.p,F.soilId(r)],...F.cropRows(r)])map.set(row.slice(0,3).join(','),row);plan.rows=[...map.values()]}
   if(d.house)applyTerrain(st,plan.rows,[],restored.rows,[],restored.bulk,[],crops);else publish(st,false);
   const b=motionOf(object(uid));if(b&&!d.house)motionWorld.kick(b.key,[0,0,0]);
   if(d.house&&K.inRegion(E().position().feet,plan.r)){const f=[plan.r.hi[0]+1.7,chosen[1]+1,chosen[2]+.5];E().relocate(f,0,0);syncVoxelPlayer();meResolveSpawn()}
   play();cue('confirm');
   if(d.house)note(d.name+' deployed · '+plan.moved+' blocks displaced · '+plan.crushed+' crushed.');
   else if(obstruction.damage>0){const severity=obstruction.fraction>.22?100:obstruction.damage;damageVehicle(uid,severity,'Expansion collision',true);}
   else note(d.name+' deployed · terrain unchanged. E operates its control panel.');
   checkpoint();return {uid,...plan,obstruction}
  }catch(e){note('Capsule: '+e.message);console.warn(e.stack);return false}
 }
 function retainPlacement(st,r,uid,cargo,pose,origin,yaw){const x=st.instances[uid];if(!x||profile(x)||x.boundQuestId||mi20Def(CAT,x)||x.owner!=='player'||Interaction.looseOwner(meObjects.get(dressing.itemId(uid))))return false;
  const p=[r.x,r.height,r.z],local=toLocal(p.map((v,i)=>v-origin[i]-(i===1?0:.5)),yaw);moveTo(st,uid,cargo);return {uid,p:local,pose:pose?[pose[0]-yaw,pose[1],pose[2]]:null}
 }
 function retract(uid){
  if(busy||mounted())return note('Exit the vehicle first.'),false;const x=s.inventoryState.instances[uid],d=profile(x);if(!d||!deployed(x)||!reach(uid))return note('Approach the deployed capsule.'),false;
  try{
   const st=MI.clone(s.inventoryState),v=st.instances[uid],a=meta(v),p=pile(st,uid),origin=d.house?a.origin:[p.x-.5,p.height,p.z-.5],yaw=d.house?a.yaw:p.pose?.[0]??0,r=d.house?K.region(d,a.origin,a.yaw):null;
   if(d.house&&K.inRegion(E().position().feet,r))return note('Leave the house before compression.'),false;
   const crops=d.house?AG.portableRows(r):[],cropCells=new Set(crops.flatMap(q=>[q.p.join(','),...MaxxiaAgriculture.cropRows(q).map(row=>row.slice(0,3).join(','))]));
   if(d.house&&AH.bodies(a.origin[0],a.origin[2],Math.max(d.l,d.w)+2).some(q=>K.inRegion([q.x,q.y,q.z],r)))return note('Move livestock outside before compressing.'),false;
   const cargo=child(uid),placements=[],blocks=[],writes=[],deviceState=d.house?captureDevices(st,uid,r,a.origin,a.yaw):{devices:[],removed:[],bulkKeys:[]};
   if(d.house){for(let X=r.lo[0];X<=r.hi[0];X++)for(let Y=r.lo[1];Y<=r.hi[1];Y++)for(let Z=r.lo[2];Z<=r.hi[2];Z++){const cell=[X,Y,Z],id=E().mxRead(cell);if(!id)continue;const local=K.rotationPoint(cell.map((n,i)=>n-a.origin[i]),-a.yaw);if(!MaxxiaAetherstone.markerInfo(id)&&!cropCells.has(cell.join(',')))blocks.push([...local,rotateId(id,-a.yaw)]);writes.push([...cell,0])}}
   for(const q of st.piles.slice()){
    if(q.inventoryId===p.inventoryId||q.mapId!=='island')continue;
    const point=[q.x,q.height,q.z],local=toLocal(point.map((n,i)=>n-origin[i]-(i===1?0:.5)),yaw);
    if(d.house?!K.inRegion(point,r):Math.abs(local[0])>d.l*.49||Math.abs(local[2])>d.w*.49||local[1]<.18||local[1]>d.h+.25)continue;
    for(const item of st.inventories[q.inventoryId].instanceIds.slice()){
     const stored=retainPlacement(st,q,item,cargo,q.pose??null,origin,yaw);if(!stored)throw Error('Move protected, foreign or other capsule contents outside first.');placements.push(stored)
    }
   }
   if(placements.length>1024)throw Error('Too many loose cargo items; put some into the cargo inventory.');
   moveTo(st,uid,'bag');v.metadata.ac={deployed:false,blocks:d.house?blocks:null,placements,condition:a.condition??100,devices:deviceState.devices,plots:crops.map(row=>({row,rel:K.rotationPoint(row.p.map((v,i)=>v-a.origin[i]),-a.yaw)}))};
   if(writes.length)applyTerrain(st,writes,deviceState.removed,[],deviceState.bulkKeys,[],crops,[]);else publish(st);play();note(d.name+' compressed · '+placements.length+' loose cargo stacks secured.');cue('confirm');checkpoint();return true
  }catch(e){note('Compression refused: '+e.message);console.warn(e.stack);return false}
 }
 function condition(uid){const x=s?.inventoryState?.instances[uid];return profile(x)&&!profile(x).house?meta(x).condition??100:100}
 function damageVehicle(uid,amount,reason='Damage',direct=false,element='physical'){if(String(uid).startsWith('marine:'))return globalThis.MaxxiaMaritime?.damage(uid,amount)??0;
  const x=vehicle(uid),d=profile(x);if(!x||condition(uid)<=0)return 0;const prior=condition(uid),wear=direct?amount:K.attackWear(d,amount,element);
  if(!Number.isFinite(wear)||wear<=0)return 0;
  const next=Math.max(0,Math.round((prior-wear)*10)/10),st=MI.clone(s.inventoryState);st.instances[uid].metadata.ac={...meta(st.instances[uid]),condition:next};publish(st,false);
  const p=pile(st,uid),at=p&&[p.x,p.height+d.h*.42,p.z];
  if(next===0){if(ride===uid)dismount();if(at){for(let i=0;i<5;i++)MC10.debris([at[0]+Math.cos(i*2.4)*d.l*.28,at[1]+(i%2)*.45,at[2]+Math.sin(i*2.4)*d.w*.28],i%2?'dust':'fire',i===0?'WRECKED':'');cue('modernburst');}
   note(d.name+' wrecked! Cargo and capsule recoverable; repairs required.');
  }else{if(at)MC10.debris(at,'spark','−'+(prior-next).toFixed(1)+'%');note(reason+' · '+d.name+' · '+next.toFixed(1)+'% integrity');}
  checkpoint();return prior-next
 }
 function crash(uid,speed,otherMass=Infinity){
  const x=vehicle(uid),d=profile(x);if(!d)return 0;if(crashOwner!==s){crashOwner=s;lastCrash.clear()}
  const wear=K.collisionWear(d,speed,otherMass),now=performance.now(),last=lastCrash.get(uid);
  if(!wear||last&&now-last.at<350&&wear<=last.wear)return 0;
  const delta=last&&now-last.at<350?wear-last.wear:wear;lastCrash.set(uid,{at:now,wear});return damageVehicle(uid,delta,'Collision',true)
 }
 function repairCost(uid){const d=profile(s.inventoryState.instances[uid]);return Math.ceil(d.price*.18*(100-condition(uid))/100)}
 function repair(uid){const x=s.inventoryState.instances[uid],d=profile(x);if(!d||d.house||mounted()||!reach(uid)||condition(uid)>=100)return false;
  const cost=repairCost(uid),st=MI.clone(s.inventoryState);if(st.gold<cost)return note('Repairs require '+cost+' gold.'),false;
  st.gold-=cost;st.instances[uid].metadata.ac={...meta(st.instances[uid]),condition:100};publish(st);cue('confirm');note(d.name+' restored to full integrity.');return true
 }
 function ray(o,dir,len){if(!s||s.loc!=='island')return null;const marine=globalThis.MaxxiaMaritime?.ray(o,dir,len);const h=E().surface(o,dir,len,'selectable',(mounted()?object(mounted())?.id:null)),v=h?.objectId&&meObjects.get(h.objectId);if(!v?.acVehicle)return marine??null;const target={id:v.source,group:'vehicle',distance:h.distance??Math.hypot(...h.position.map((n,i)=>n-o[i])),point:h.position,sameSurface:true,lineOfSight:true,inArc:true};return marine&&marine.distance<target.distance?marine:target}
 function blastDamage(at,amount,radius,element){if(!s||s.loc!=='island')return;for(const x of allCapsules()){const d=profile(x);if(d.house||!deployed(x)||condition(x.uid)<=0)continue;const p=pile(s.inventoryState,x.uid);if(!p)continue;const dist=Math.max(0,Math.hypot(p.x-at[0],p.height+d.h*.4-at[1],p.z-at[2])-Math.min(d.w,d.l)*.45);if(dist<=radius)damageVehicle(x.uid,amount*(1-dist/(radius+.1)),'Blast',false,element)}}
 function mountedDamage(n,element='physical'){const uid=mounted();return uid?damageVehicle(uid,n,'Enemy attack',false,element):0}
 function cargo(uid){
  const access=()=>reach(uid),rows=()=>MI.ids(s.inventoryState,child(uid)).map(k=>({key:k,instance:s.inventoryState.instances[k],n:s.inventoryState.instances[k].quantity}));
  const take=(r,all)=>{if(!access())return false;const x=s.inventoryState.instances[r.key];return !!x&&!!commitItem({type:'move',from:child(uid),to:'bag',uid:x.uid,quantity:all?x.quantity:1})};
  const deposit=(ref,n)=>{if(!access())return false;if(ref.startsWith('m:')||ref.startsWith('p:'))return globalThis.MaxxiaFieldCarry.store(ref,n,child(uid));const k=ref.startsWith('u:')?ref.slice(2):ref,x=s.inventoryState.instances[k];if(!x||profile(x)||!MI.ids(s.inventoryState,'bag').includes(k))return false;return !!commitItem({type:'move',from:'bag',to:child(uid),uid:k,quantity:Math.min(n,x.quantity)})};
  const d=profile(s.inventoryState.instances[uid]);return Interaction.openLoot({id:child(uid),title:d.name+' · cargo',reach:access,rows,take,all:()=>{for(const q of rows())take(q,true)},deposit:(k,n)=>deposit(k,n),bulkDeposit:deposit,controls:()=>'<p>'+Math.round(mi18Weight(CAT,s.inventoryState,child(uid))/1000).toLocaleString()+' / '+(d.capacity/1000).toLocaleString()+' kg · 100 g while compressed</p>'})
 }
 function scoop(uid){if(!reach(uid)||!deployed(s.inventoryState.instances[uid]))return false;const st=MI.clone(s.inventoryState),p=pile(st,uid),inv=child(uid),o=meObjects.get(dressing.itemId(uid)),other=meGrid.near('island',o.position,6).filter(q=>q.kind==='item'&&q.source!==uid&&!profile(st.instances[q.source])&&q.holder!==p.inventoryId&&!Interaction.looseOwner(q)&&mi18Accept(CAT,st.instances[uid],st.instances[q.source])).sort((a,b)=>Math.hypot(...a.position.map((v,i)=>v-o.position[i]))-Math.hypot(...b.position.map((v,i)=>v-o.position[i])))[0];if(!other)return note('No loose cargo within hoist reach.'),false;try{moveTo(st,other.source,inv);publish(st);note('Hoisted '+other.name+' into cargo.');return true}catch(e){note(e.message);return false}}
 function refinery(uid){if(!reach(uid)||!deployed(s.inventoryState.instances[uid]))return false;const st=MI.clone(s.inventoryState),inv=child(uid),q=MI.ids(st,inv).map(k=>st.instances[k]).find(x=>x.templateId.startsWith('MX-PH-part-')&&MaxxiaMiningKernel.ORE_BY_ID[+x.templateId.slice(11)]&&x.quantity>=4);if(!q)return note('Store at least four five-litre ore fragments in cargo.'),false;const ore=MaxxiaMiningKernel.ORE_BY_ID[+q.templateId.slice(11)],product='MX-MN-crushed-'+ore.key;if(!CAT.templates[product])return false;try{q.quantity-=4;if(!q.quantity){removeFrom(st,q.uid);delete st.instances[q.uid]}I.issue(CAT,st,inv,product,{owner:'player',quantity:1});const slag='MX-PH-part-6821';if(CAT.templates[slag])I.issue(CAT,st,inv,slag,{owner:'player',quantity:3});publish(st);note('Processed '+ore.key+' concentrate and tailings.');return true}catch(e){note(e.message);return false}}
 function itemMenu(uid){const x=s.inventoryState.instances[uid],d=profile(x);if(!d)return false;windowUI('aetherAsset',d.name,()=>'<p>'+esc(d.group.toUpperCase())+' · '+(deployed(x)?'Deployed':'Compressed · 100 grams')+' · storage '+(d.capacity/1000).toLocaleString()+' kg</p>'+button('Open cargo',()=>cargo(uid),!reach(uid))+(d.house?'':'<p>Integrity: '+condition(uid).toFixed(1)+'%'+(condition(uid)<=0?' · WRECKED':'')+'</p>'+(condition(uid)<100?button('Repair · '+repairCost(uid).toLocaleString()+' gold',()=>{if(repair(uid))itemMenu(uid)},!reach(uid)) : ''))+(deployed(x)?(!d.house?button('Drive / pilot',()=>mount(uid),!reach(uid)||condition(uid)<=0):button('Enter house',()=>enterHouse(uid),!reach(uid)))+button('Compress into capsule',()=>retract(uid),!reach(uid)):button('Throw / deploy capsule',()=>throwCapsule(uid),mi18Locate(s.inventoryState,uid)!=='bag'))+(['crane','excavator','dump','mill','truck','semi','barge','lorry'].includes(d.style)&&deployed(x)?button('Hoist nearest cargo',()=>scoop(uid)):'')+(d.style==='mill'&&deployed(x)?button('Process ore in cargo',()=>refinery(uid)):'')+(d.style==='worldfold'?button('Worldfold destinations',()=>worldMenu(uid)):'')+button('Back',closeWindow));return true}
 function aimed(){if(!s||s.loc!=='island')return false;if(mounted()){dismount();return true}const hit=E().aimSurface('selectable',8),o=hit?.objectId&&meObjects.get(hit.objectId),x=o?.kind==='item'&&s.inventoryState.instances[o.source];if(x&&profile(x)&&deployed(x)&&reach(x.uid)){itemMenu(x.uid);return true}return false}
 function hint(){if(!s||s.loc!=='island')return '';if(mounted()){const x=s.inventoryState.instances[ride];return profile(x).name+' · '+condition(ride).toFixed(0)+'% hull · W/S throttle · '+(profile(x).flight||profile(x).style==='sub'?'Mouse aim (climb/dive) · A/D turn · Space/C lift/drop · ':'Mouse/A/D steer · ')+'E dismount'}const h=E().aimSurface('selectable',5),o=h?.objectId&&meObjects.get(h.objectId),x=o?.kind==='item'&&s.inventoryState.instances[o.source];return deployed(x)?profile(x).name+(profile(x).house?'':' · '+condition(x.uid).toFixed(0)+'% hull')+' · E controls':''}
 function enterHouse(uid){const x=s.inventoryState.instances[uid],d=profile(x),a=meta(x);if(!d.house||!deployed(x)||!reach(uid))return false;const p=[a.origin[0]+.5,a.origin[1]+1.05,a.origin[2]+.5];E().relocate(p,0,0);syncVoxelPlayer();meResolveSpawn();play();return true}
 function mounted(){if(rideOwner!==s){rideOwner=s;ride=null;input={f:0,r:0,run:false,jump:false,down:false}}if(ride&&(!vehicle(ride)||s.loc!=='island'))ride=null;return ride}
 function seat(uid){const x=vehicle(uid),p=x&&pile(s.inventoryState,uid);if(!p)return null;const d=profile(x),yaw=p.pose?.[0]??0,rel=toWorld([d.l*.10,Math.max(.6,d.h*(['balloon','dirigible','airPalace'].includes(d.style)?.26:d.water?.44:.66)),0],yaw);return [p.x+rel[0],p.height+rel[1],p.z+rel[2]]}
 function mount(uid){if(condition(uid)<=0)return note('This wreck needs repairs.'),false;if(!vehicle(uid)||!reach(uid)||mounted()||AH.mounted()||mi20ActiveKind())return false;if(Physics.config()==='off')Physics.setConfig('balanced');rideOwner=s;ride=uid;const t=seat(uid);if(!t){ride=null;return false;}E().relocate(t,yawRad(pile(s.inventoryState,uid).pose?.[0]??0),0);syncVoxelPlayer();play();const b=motionOf(object(uid));if(b)motionWorld.kick(b.key,b.v);note('W/S throttle · Mouse '+(profile(s.inventoryState.instances[uid]).flight?'aim to climb/dive':'steer')+' · Shift boost · E dismount');return true}
 function dismount(){const uid=mounted();if(!uid)return false;const d=profile(s.inventoryState.instances[uid]),p=pile(s.inventoryState,uid),view=E().position();ride=null;input={f:0,r:0,run:false,jump:false,down:false};
  if(p){const rotation=p.pose?.[0]??0,ignore=object(uid)?.id,options=[[0,0,d.w*.5+1],[0,0,-d.w*.5-1],[d.l*.5+1,0,0],[-d.l*.5-1,0,0]];let exit=null,fallback=null;
   for(const extra of [0,1.5]){for(const offset of options){const rel=toWorld(offset.map(v=>v===0?0:v+Math.sign(v)*extra),rotation),q=[p.x+rel[0],p.height+.1,p.z+rel[2]];if(!MaxxiaSpace.positionValid(q))continue;
    const floor=E().floorSurface([q[0],Math.max(q[1]+2,view.feet[1]+.5),q[2]],Math.max(4,d.h+3),ignore);
    if(floor?.support)q[1]=floor.position[1]+.03;
    if(d.water){const water=E().waterColumn(q[0],q[2],q[1]-6,p.height+d.h+5);if(water&&q[1]<water.surface-.5)q[1]=water.surface-.2}
    if(!MaxxiaSpace.positionValid(q))continue;fallback??=q;if(E().clearAt(q,1.75)){exit=q;break}
   }if(exit)break}
   E().relocate(exit??fallback??view.feet,view.yaw,view.pitch);syncVoxelPlayer();meResolveSpawn();resetMovementSample();
  }play();note('Dismounted.');checkpoint();return true}
 function control(f,r,yaw,run,jump,dt,down=false){const uid=mounted();if(!uid)return false;
  // Mouse and arrow look determine the desired heading. Keyboard steering
  // also carries the view along, so releasing A/D doesn't snap it back.
  const d=profile(s.inventoryState.instances[uid]),lookYaw=yaw+r*K.steeringRate(d)*Math.min(.05,Math.max(0,dt));
  input={f,r,run,jump,down,yaw:lookYaw,pitch:E().position().pitch,dt};const t=seat(uid);if(t){E().scenarioPose(t,lookYaw,input.pitch);syncVoxelPlayer()}return true}

 // A chase camera is a presentation pose, never a player position.
 function chaseCamera(yaw,pitch){
  const uid=mounted();hiddenCameraUid=null;if(!uid)return null;
  const v=vehicle(uid),d=profile(v),p=pile(s.inventoryState,uid),o=object(uid);if(!p||!d)return null;
  const base=o?.position?.slice()??[p.x,p.height,p.z],heading=yawRad(p.pose?.[0]??0),engine=E(),ignore=o?.id;
  const pick=(focus,eye)=>{const off=eye.map((v,i)=>v-focus[i]),length=Math.hypot(...off),dir=off.map(v=>v/length);
   const hit=engine.surface(focus,dir,length,'solid',ignore);let final=eye;
   if(hit&&hit.position){const t=Math.max(0,Math.hypot(...hit.position.map((v,i)=>v-focus[i]))-.38);final=focus.map((v,i)=>v+dir[i]*Math.min(length,t))}
   if(!MaxxiaSpace.positionValid(final)||!K.outsideVehicle(d,base,heading,final))return null;
   if(hit&&!engine.clearAt([final[0],final[1]-.1,final[2]],.2))return null;
   const delta=focus.map((v,i)=>v-final[i]);return {eye:final,yaw:Math.hypot(delta[0],delta[2])<.01?yaw:Math.atan2(delta[2],delta[0]),pitch:Math.max(-1.48,Math.min(1.48,Math.atan2(delta[1],Math.hypot(delta[0],delta[2])))),vehicleChase:true,vehicleUid:uid,focus:focus.slice(),occluded:!!hit}
  };
  for(const orbit of [0,Math.PI/3,-Math.PI/3,Math.PI]){const q=K.vehicleChaseCandidate(d,base,yaw,pitch,orbit),found=pick(q.focus,q.eye);if(found)return found}
  const q=K.vehicleChaseCandidate(d,base,yaw,pitch),above=[q.focus[0]-.1*Math.cos(yaw),base[1]+d.h+Math.max(3,d.w*.6),q.focus[2]-.1*Math.sin(yaw)],over=pick(q.focus,above);if(over)return over;
  // In a tunnel where no exterior camera physically fits, hide just the
  // mounted shell until clear space returns; never change the driver's seat.
  hiddenCameraUid=uid;return {eye:engine.position().eye,yaw,pitch,vehicleChase:true,vehicleUid:uid,focus:q.focus,occluded:true,closeFallback:true}
 }
 const cameraHides=uid=>uid===hiddenCameraUid&&uid===mounted();
 function bore(uid){const x=vehicle(uid),p=pile(s.inventoryState,uid),d=profile(x);if(!d||!['borer','dozer','excavator'].includes(d.style)||input.f<=0||performance.now()-lastBore<260)return;lastBore=performance.now();const forward=toWorld([1,0,0],p.pose?.[0]??0),centre=[p.x+forward[0]*(d.l*.55+.4),p.height+1,p.z+forward[2]*(d.l*.55+.4)],rows=[];const radius=d.style==='borer'?1.7:d.style==='dozer'?1.2:1.4;
  for(let dx=-2;dx<=2;dx++)for(let dy=-1;dy<=2;dy++)for(let dz=-2;dz<=2;dz++){if(Math.hypot(dx,dz)>radius||dy>radius)continue;const c=[Math.floor(centre[0]+dx),Math.floor(centre[1]+dy),Math.floor(centre[2]+dz)];if(!E().utContains(c)||otherPlot(c)||!E().structureRead(c).solid)continue;const id=E().mxRead(c);if(id&&id!==6823&&id!==23)rows.push([...c,0])}
  if(rows.length){const chosen=rows.slice(0,16),st=MI.clone(s.inventoryState),inv=child(uid);let count=0,crushed=0;for(const r of chosen){const cell=r.slice(0,3),raw=E().mxRead(cell),block=E().structureRead(cell),base=block.baseId??raw,u=MaxxiaMiningKernel.volumeUnits(block),id='MX-PH-part-'+base,desc=globalThis.MaxxiaFieldCarry.desc(id);if(desc&&u){const room=Math.max(0,st.inventories[inv].capacity-mi18Weight(CAT,st,inv)),n=Math.min(u,Math.floor(room/desc.mass));if(n){I.issue(CAT,st,inv,id,{owner:'player',quantity:n});count+=n}crushed+=u-n}}
   try{MI.validate(CAT,st);if(E().mxWrite(chosen)){s.inventoryState=st;st.revision++;spatialInvalidateInventory();meRefresh();if(count)note('Borer: '+count*5+' L recovered'+(crushed?' · overflow crushed':''));checkpoint()}}catch(e){console.warn('Excavator transfer rejected',e.message)}}

 }
 function farmWork(uid){const x=vehicle(uid),p=pile(s.inventoryState,uid),d=profile(x);if(!d||!['tractor','harvester'].includes(d.style)||input.f<=0||performance.now()-lastBore<500)return;lastBore=performance.now();
  const f=toWorld([1,0,0],p.pose?.[0]??0),dir=MaxxiaAetherstone.DIRS.reduce((best,q,i)=>q[0]*f[0]+q[2]*f[2]>MaxxiaAetherstone.DIRS[best][0]*f[0]+MaxxiaAetherstone.DIRS[best][2]*f[2]?i:best,0),machine={p:[Math.floor(p.x+f[0]*d.l*.45),Math.floor(p.height),Math.floor(p.z+f[2]*d.l*.45)],dir},inv=child(uid),st=MI.clone(s.inventoryState),rows=MI.ids(st,inv).map(k=>({id:st.instances[k].templateId,ref:k,n:st.instances[k].quantity}));
  const plan=d.style==='tractor'?AG.autoPlant(machine,rows):AG.autoHarvest(machine);if(!plan)return;
  try{for(const [k,n] of plan.consume??[]){const item=st.instances[k];if(!item||item.quantity<n)return;item.quantity-=n;if(!item.quantity){removeFrom(st,k);delete st.instances[k]}}
   for(const [id,n] of plan.rewards??[]){if(!CAT.templates[id])return;if(CAT.templates[id].stackPolicy==='individual')for(let i=0;i<n;i++)I.issue(CAT,st,inv,id,{owner:'player'});else I.issue(CAT,st,inv,id,{owner:'player',quantity:n})}
   MI.validate(CAT,st);if(plan.apply()){publish(st);note(d.style==='tractor'?'Tractor planted a seed row.':'Harvest gathered into cargo.')}
  }catch(e){note('Farm cargo is full or incompatible.')}
 }
 function driveRecord(world,rec,dt,Kp){
  const uid=mounted();if(!uid||rec.o.source!==uid||condition(uid)<=0)return false;const d=profile(s.inventoryState.instances[uid]),q=world.read(rec.r),v=q.v,w=q.w,forward=Kp.rotate(q.q,[1,0,0]),horizontal=Kp.unit([forward[0],0,forward[2]]),speed=Kp.dot(v,horizontal),max=d.speed*(input.run?1.18:1),intent=K.vehicleFlightIntent(d,input.f,input.pitch??0,input.run,input.jump,input.down),target=intent.horizontal;
  const floor=E().floorSurface([q.p[0],q.p[1]+.18,q.p[2]],.75,rec.b.id),water=E().waterColumn(q.p[0],q.p[2],q.p[1]-2,q.p[1]+d.h);
  const drivable=d.flight||d.water?d.flight||!!water:!!floor?.support||Math.abs(v[1])<.3;
  let nv=v.slice(),nw=w.slice(),gain=d.flight?1.4:d.water?1.05:3.1;
  if(drivable){const a=Math.max(-gain*dt*max,Math.min(gain*dt*max,target-speed)),side=[-horizontal[2],0,horizontal[0]],slip=Kp.dot(v,side),traction=d.water?.7:d.flight?.6:3;nv=Kp.plus(v,Kp.plus(Kp.scale(horizontal,a),Kp.scale(side,-slip*Math.min(1,traction*dt))));const steer=input.r||K.headingSteer(input.yaw,horizontal);nw[1]+=(-steer*K.steeringRate(d)*(Math.abs(speed)>.3||d.flight||d.water?1:0)-nw[1])*Math.min(1,dt*5)}
  if(d.flight){const lift=intent.vertical,n=nv[1]+(lift-nv[1])*Math.min(1,dt*3);nv[1]=n+9.81*dt}
  if(d.style==='sub'&&water){const lift=intent.vertical;nv[1]+=(lift-nv[1])*Math.min(1,dt*2)}
  const up=Kp.rotate(q.q,[0,1,0]),torque=Kp.cross(up,[0,1,0]);nw[0]+=(torque[0]*3-nw[0]*1.8)*dt;nw[2]+=(torque[2]*3-nw[2]*1.8)*dt;
  // Four spring probes improve terrain following without teleporting the chassis.
  if(!d.flight&&!d.water){for(const a of [-.32,.32])for(const z of [-.32,.32]){const local=[d.l*a,.25,d.w*z],point=Kp.plus(q.p,Kp.rotate(q.q,local)),hit=E().floorSurface(point,.50,rec.b.id);if(hit?.support){const compression=Math.max(0,.28-(point[1]-hit.position[1]));if(compression>0)world.impulse(rec.r,[0,Math.min(d.mass*3,Math.max(0,d.mass*(compression*15-v[1]*.6)))*dt,0],point)}}}
  world.velocity(rec.r,nv,nw);world.bi.ActivateBody(rec.r.id);rec.wasAwake=true;return true
 }
 function tick(){if(launch&&launch.owner!==s)launch=null;if(launch&&performance.now()>=launch.end){const q=launch;launch=null;MC10.debris(q.to,'spark','AETHER EXPANSION');deploy(q.uid,q.at)}if(mounted()){const d=profile(s.inventoryState.instances[ride]);if(['tractor','harvester'].includes(d.style))farmWork(ride);else bore(ride)}}
 function vehicleVolume(x){const d=profile(x);return d?.water?d.mass/1000*2.1:d?.flight?d.mass/1000*.2:0}
 function controls(uid){return itemMenu(uid)}
 function catalogue(dev=false,live=null){if(dev?!dpDev():typeof live!=='function'||!live())return note('Speak to an Aether Corporation capsule dealer.'),false;const groups=['all','land','water','air','industry','exotic','house'];windowUI('aetherCatalogue',dev?'Aether Corporation · Proving Ground':'Aether Corporation · Capsule showroom',()=>'<p>Every capsule is a unique reusable possession. Compressed storage is weightless; deployed vehicles use physical mass and collisions.</p>'+(dev?button('Visit vehicle proving ground',provingGround)+button('Issue ALL 62 capsules',()=>{issueAll();catalogue(true)}):'')+groups.map(g=>button(g==='all'?'All':g,()=>{shopFilter=g;catalogue(dev,live)},shopFilter===g)).join('')+(dev?'<p class="muted">Testing grants expand pack capacity only as much as needed to fit the issued capsules.</p>':'')+'<div class="trade-list">'+K.PROFILES.filter(d=>shopFilter==='all'||d.group===shopFilter).map(d=>'<div class="trade-line">'+uiImage(MaxxiaEquipment.capsuleIcon(d.id)||materialIcon(iwThing(d.id)))+'<div><b>'+esc(d.name)+'</b><br>'+d.group+' · '+d.l+' × '+d.w+' m · '+(d.capacity/1000).toLocaleString()+' kg cargo'+(dev?'':' · '+d.price.toLocaleString()+' gold')+'</div><div class="ac-catalogue-actions">'+button(dev?'Issue':'Buy',()=>{if(!dev&&!live())return note('The capsule dealer is no longer within reach.');issue(d,dev);catalogue(dev,live)})+(dev?button('Deploy now',()=>{const uid=issue(d,true);if(uid)deploy(uid)}):'')+'</div></div>').join('')+'</div>'+button('My capsules',()=>ownedMenu(dev,live))+back());return true}
 function ownedMenu(dev=false,live=null){windowUI('aetherOwned','My Aether capsules',()=>allCapsules().map(x=>'<div class="trade-line">'+uiImage(materialIcon(x))+'<b>'+esc(profile(x).name)+'</b> · '+(deployed(x)?'Deployed':'Packed')+' '+button('Controls',()=>itemMenu(x.uid))+'</div>').join('')+button(dev?'Back to proving ground catalogue':'Aether Corporation showroom',()=>catalogue(dev,live))+back())}
 function provingGround(){if(!dpDev())return false;const f=E().position().feet,old=s.acProving;if(old?.seed===E().imperialSeed()&&finite3(old.p)){E().relocate(old.p,0,0);syncVoxelPlayer();play();note('Returned to Aether Corporation Proving Ground.');return true}const X=Math.floor(f[0])+120,Z=Math.floor(f[2])+120,Y=Math.min(100,Math.floor(f[1])+8),rows=[];for(let x=-25;x<=25;x++)for(let z=-22;z<=22;z++){const p=[X+x,Y,Z+z],pool=z>7&&x>-18&&x<18;rows.push([p[0],Y-1,p[2],pool?6800:15]);if(pool)rows.push([p[0],Y-3,p[2],8],[p[0],Y-2,p[2],6800]);else if(z>=7&&x>=-18&&x<=18)rows.push([p[0],Y-2,p[2],8]);for(let y=0;y<4;y++)if(E().mxRead([p[0],Y+y,p[2]]))rows.push([p[0],Y+y,p[2],0])}
  // Runway markers, excavation mound and a sheltered deployment apron.
  for(let i=-24;i<24;i++)if(i%4<2)rows.push([X+i,Y-1,Z-12,12]);for(let x=-5;x<=5;x++)for(let y=0;y<5;y++)for(let z=18;z<=21;z++)rows.push([X+x,Y+y,Z+z,6]);
  try{const uniq=new Map(rows.map(r=>[r.slice(0,3).join(','),r]));if(!E().mxWrite([...uniq.values()]))return false;s.acProving={seed:E().imperialSeed(),p:[X-17+.5,Y,Z-13+.5]};E().relocate(s.acProving.p,0,0);syncVoxelPlayer();play();note('Aether Corporation Proving Ground · runway, highway, water basin and excavation mound.');checkpoint();return true}catch(e){note(e.message);return false}
 }
 // Worldfold is defined below; browser-backed world snapshots retain separate
 // native terrain branches while carrying the same player identity.
 async function worldMenu(uid){windowUI('aetherWorldfold','Worldfold Observatory',()=>'<p>Cross into a different world seed. Your current world is saved before departure. All capsules must be compressed.</p><label>World seed <input id="acSeed" type="number" min="1" max="4294967295" value="'+((E().imperialSeed()+1)>>>0||1)+'"></label>'+button('Fold to seed',()=>travel(uid,Number($('acSeed').value)))+Object.keys(s.acWorlds??{}).map(k=>button('Return to seed '+k,()=>travel(uid,Number(k)))).join('')+back())}
 async function travel(uid,seed){return worldfoldTravel(uid,seed)}
 return {install,profile,deployed,isPacked,validItem,validate,mass,size,guard,reach,issue,issueAll,deploy,throwCapsule,renderFlight,retract,cargo,itemMenu,aimed,hint,mounted,mount,dismount,control,driveRecord,vehicleVolume,chaseCamera,cameraHides,condition,damageVehicle,crash,ray,mountedDamage,blastDamage,repair,tick,catalogue,ownedMenu,provingGround,worldMenu,travel};
})();
globalThis.MaxxiaCapsules=Capsule;
