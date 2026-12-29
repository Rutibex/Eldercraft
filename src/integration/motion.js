// Bind ME06 to the existing authoritative placements. Inventory stacks sharing
// a pile move together. Reeds and fixed material stands remain rooted.
let waterStation=null;
const ripples=[];
function waterEntry(b,y,speed){
 const o=meObjects.get(b.id);if(thermalWorld?.rows.has(b.id))thermalPulse(b.id,0,true);
 if(o?.sceneryType==='lantern'||o?.template==='lantern')dressing.dark.add(o.seq);
 if(fireWorld?.rows.get(b.id)?.lit){
  const t=fireTarget(b.id);if(t)fireWorld.soak(t);
 }
 if(speed<.45)return;
 if(ripples.length>=32)ripples.shift();
 ripples.push([b.p[0],y+.018,b.p[2],performance.now(),Math.min(speed,6)]);
}
function drawRipples(ms,add){
 const now=performance.now();
 while(ripples.length&&now-ripples[0][3]>1100)ripples.shift();
 for(const [x,y,z,start,v] of ripples){
  const t=(now-start)/1000,r=.16+t*.69;
  add('meRipple',x,z,y,null,{points:[[x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r],[x-r,y,z-r]],tint:1});
  for(let i=0;i<8;i++){
   const h=t*(v*(.41+.1*(i%3))-5*t);
   if(h<=0)continue;
   const a=x+r*Math.cos(i*.7854),c=z+r*Math.sin(i*.7854);
   add('meDrop',a,c,y+h,{id:'meDrop',position:[a,y+h,c],size:[.08,.13],mode:'billboard'});
  }
 }
}
function waterLabel(){
 if(!waterStation||Math.hypot(s.x-1215,s.y-1225.5)>8)return '';
 return '\n'+waterStation.map((id,i)=>{
  const b=motionWorld.bodies.get(id),f=b?.fluid;
  return ['Barrel','Cargo','Lamp'][i]+' '+(!b?'removed':b.massKg.toFixed(1)+' kg '+(f?(f.ratio>1?'afloat ':b.state==='sleeping'?'on bed ':'sinking ')+Math.round(f.fraction*100)+'% submerged':b.state));
 }).join('\n');
}
function buoyancyPanel(){
 const e=MaxxiaEngine;
 function visit(hot){
  try{
   if(hot&&waterStation){
    if(!meObjects.get(waterStation[0]))throw Error('The first barrel is gone.');
    if(fireWorld.rows.get(waterStation[0])?.wet)throw Error('The barrel is wet. Take it ashore to dry before lighting it again.');
   }
   if(!e.shoreInfo().installed)e.buildShore();
   const point=i=>[1214,6.1,1224.25+1.25*i];
   if(!waterStation){
    const st=MI.clone(s.inventoryState),scene=new MaxxiaScenery(st.seed,meScene.save()),ids=[];
    for(const template of ['barrel','barrel','lantern']){
     const o=scene.spawn(template,...point(ids.length));
     scene.transform(o.seq,o.position,[0,0,0],template==='barrel'?'mesh':'animated');
     ids.push('wo:prop:'+o.source);
    }
    const k=MaxxiaSupport.storeId(ids[1]);
    MaxxiaItemCore.addInventory(st,k,'world07',90000,'player');
    for(let i=0;i<60;i++)MaxxiaItemCore.issue(CAT,st,k,'MX-I070',{owner:'player'});
    st.revision++;MI.validate(CAT,st);MaxxiaSupport.checkStores(scene,st,remains);
    s.inventoryState=st;meScene=scene;waterStation=ids;meObjects=meBuild(meObjects.save(),st);
   }else waterStation.forEach((id,i)=>{
    const o=meObjects.get(id);if(o)meScene.transform(o.seq,point(i),o.rotation,o.mode);
   });
   meRefresh();
   for(const id of waterStation)if(motionWorld.bodies.has(id))motionWorld.kick(id,[0,0,0]);
   if(hot){const t=fireTarget(waterStation[0]);if(t)fireWorld.light(t)}
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate([1210.36,5,1225.5],0,-.36);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
   note('South Cove · G to grab · J to return');
  }catch(err){$('wetStatus').textContent=err.message;console.error(err.stack)}
 }
 windowUI('objects','South Cove · Buoyancy',()=>'<p>Compare an empty barrel, a barrel carrying lead and a brass lantern. Watch how deep each sits. Fire test lights the first barrel before it falls.</p><p>Builds the shore if needed. Repeat drops reuse surviving samples and their current cargo.</p><p id="wetStatus"></p>'+button('Drop samples',()=>visit(false))+button('Fire test',()=>visit(true))+button('Back to yard',()=>geometryHall()));
 panel.scrollTop=0;
}

let motionWorld, motionTerrain, motionPanel, motionCourse=false, motionDirty=false;
function initMotion(records,saved){
 const next=new MaxxiaMotion.Motion();next.sync(records);next.restore(saved);return next;
}
function updatePlacement(b){
 const obj=meObjects.get(b.id);
 if(!obj)return;
 const pos=b.p,angles=b.phAngles,mode=angles&&obj.kind==='item'?'fixed':undefined;
 let ids=[obj.id];
 if(obj.kind==='corpse'){corpsePose(obj).p=[...pos]}
 else if(obj.kind==='plant'){garden.rows.get(obj.source).p=[...pos]}
 else if(obj.kind==='prop'){
  meScene.transform(obj.seq,pos,angles??obj.rotation,obj.mode);
  meLastProps=meScene.revision;
 }else{
  const st=s.inventoryState,pile=st.piles.find(p=>p.inventoryId===b.key);
  if(!pile)return;
  [pile.x,pile.height,pile.z]=pos;
  if(angles){pile.pose=angles;pile.mode='fixed';b.mode='fixed'}else if(!Object.hasOwn(pile,'pose'))pile.pose=null;
  ids=st.inventories[b.key].instanceIds.map(uid=>dressing.itemId(uid));
  spatialInvalidateInventory();
 }
 for(const id of ids){
  const moved=meObjects.reposition(id,pos,angles,mode);meGrid.set(moved);
  for(const part of MEPhysics.primitives(moved))meCollisions.grid.set(part);
 }
 meWindowKey=null;if(obj.kind==='prop'||obj.kind==='corpse'||obj.kind==='plant')motionDirty=true;
}
function tickMotion(dt){
 if(!motionWorld||!s||!MaxxiaEngine.isVeyr())return;
 meIndex();
 const revision=MaxxiaEngine.terrainRevision();
 if(garden.hour!==s.hours||remains.hour!==s.hours){remains.hour=s.hours;garden.hour=s.hours;meLastProps=-1;meRefresh()}
 if(revision!==motionTerrain){
  const region=MaxxiaEngine.mxRegion?.(motionTerrain)
  const near=p=>!region||p.every((v,i)=>v>=region.lo[i]-6&&v<=region.hi[i]+6)
  let detached=false;
  for(const o of meScene.values()){
   const t=MaxxiaWorkshop.Textiles.designs[o.template];
   if(!t||t.tableware||t.floor||dressing.loose.has(o.seq)||!near(o.position))continue;
   const [x,y,z]=o.position,a=(o.rotation?.[0]||0)*Math.PI/180;
   const wall=MaxxiaEngine.surface([x,y+t.h/2,z],[-Math.sin(a),0,-Math.cos(a)],.075,'solid');
   if(!wall||wall.objectId){dressing.loose.add(o.seq);detached=true}
  }
  if(detached)meRefresh();
  if(dressing.hung.size){
   const count=dressing.hung.size;for(const o of meScene.values())if(dressing.hung.has(o.seq)&&near(o.position)){
    const [x,y,z]=o.position,d=MaxxiaWorkshop.Lamps.designs[o.template];
    const roof=MaxxiaEngine.surface([x,y+d.h-.02,z],[0,1,0],.055,'solid');
    if(!roof||roof.objectId||roof.normal[1]>-.95)dressing.hung.delete(o.seq);
   }
   if(count!==dressing.hung.size)meRefresh();
  }
  gardenTerrain(near);motionWorld.terrainChanged(region);globalThis.MaxxiaPhysics?.markTerrain(region);motionTerrain=revision}
 const wasActive=motionWorld.active.size;
 if(!wasActive&&!globalThis.MaxxiaPhysics)return;
 motionDirty=false;
 const impacts=new Map(),blockHits=new Map(),vehicleHits=new Map();
 const motionEnv={
  water:MaxxiaEngine.waterColumn,splash:waterEntry,
  impact:(b,speed,other,hit,normalSpeed=speed)=>{
   const self=meObjects.get(b.id),target=meObjects.get(other);
   if(self?.acVehicle||target?.acVehicle){
    for(const [v,m] of [[self,target?.massKg??(other?1:Infinity)],[target,b.massKg]])if(v?.acVehicle){
     const score=globalThis.MaxxiaCapsuleKernel.collisionWear(v.acVehicle,normalSpeed,m),prior=vehicleHits.get(v.source);if(score>(prior?.score??0))vehicleHits.set(v.source,{speed:normalSpeed,m,score});
    }
   }
   if(!self?.acVehicle&&hit?.kind==='voxel'&&hit.cell?.[1]>=5&&MaxxiaStructure.inside(hit.cell)){
    const n=MaxxiaDemolition.impact(b.massKg,speed),key=String(hit.cell);
    if(n>(blockHits.get(key)?.n||0)&&blockHits.size<8&&MaxxiaDemolition.profile(MaxxiaEngine.blockState(hit.id)))blockHits.set(key,{hit,n});
   }
   for(const id of [b.id,other]){
    const n=MaxxiaDamage.impactDamage(MaxxiaDamage.profile(meObjects.get(id)),speed,b.massKg);
    if(n>0)impacts.set(id,Math.max(n,impacts.get(id)||0));
   }
  },
  floor:(p,d,id)=>MaxxiaEngine.stackSurface(p,d,id),
  wall:(p,v,d,id)=>MaxxiaEngine.surface(p,v,d,'solid',id),
  move:updatePlacement
 };if(!globalThis.MaxxiaPhysics?.safeAdvance(dt,motionEnv)&&wasActive)motionWorld.advance(dt,motionEnv);
 if(impacts.size)processImpacts(impacts);
 for(const [uid,q] of vehicleHits)globalThis.MaxxiaCapsules?.crash(uid,q.speed,q.m);
 for(const {hit,n} of blockHits.values()){
  if(MaxxiaEngine.structureBusy()||MaxxiaEngine.structureRead(hit.cell).id!==hit.id)continue;
  try{strikeBlock(hit,false,n)}catch(err){note(err.message)}
 }
 if(motionDirty){
  MaxxiaEngine.setObstacles(meCollisions);meLastWorld=MaxxiaEngine.navigationRevision();
  if(meCollisions.motion(...MaxxiaEngine.bodyBox())!==null)meResolveSpawn();
 }
 if(wasActive&&!motionWorld.active.size)checkpoint();
}
function motionOf(o){return motionWorld?.bodies.get(MaxxiaMotion.movingKey(o))}
function trialAction(id,kind){
 const o=meRefresh().get(id),b=o&&motionOf(o);
 if(!b)return;
 if(kind==='lift'){
  const p=[...o.position];
  const ceiling=MaxxiaEngine.surface([p[0],p[1]+b.high+.002,p[2]],[0,1,0],2.51,'solid',o.id);
  p[1]=Math.min(32,p[1]+(ceiling?Math.max(0,ceiling.distance-.005):2.5));
  try{meTransform(id,p,o.rotation,o.mode)}catch(e){note(e.message);return}
  motionWorld.kick(MaxxiaMotion.movingKey(meObjects.get(id)),[0,0,0]);
 }else{
  const v=Math.min(6,16/Math.sqrt(Math.max(.5,motionWorld.loads().get(b.id).totalKg)));
  motionWorld.kick(b.key,[v*Math.cos(s.a),0,v*Math.sin(s.a)]);
 }
 motionCourse=false;play();checkpoint();
}
function runCourse(){launchBarrels(false)}
function gradeTrial(){
 for(const z of [1224,1226]){
  const hit=MaxxiaEngine.floorSurface([1223.45,8,z],3);
  if(hit?.shape!=='half_ramp_high'||hit.material!==(z===1224?'limestone':'ice'))return geometryHall('Build the slopes first. Both launch surfaces must be intact.');
 }
 launchBarrels(true);
}
function launchBarrels(graded){
 motionWorld.graded=graded;
 const ids=[];
 for(let i=0;i<2;i++){
  const p=graded?[1223.45,7.25,1224+2*i]:[1203.65,9.5,1214.5+2*i],prior=meObjects.get(motionWorld.trials[i]);
  const obj=prior?.template==='barrel'?prior:meScene.spawn('barrel',...p);
  const row=meScene.transform(obj.seq,p,[0,0,0],'mesh');
  ids.push('wo:prop:'+row.source);
 }
 motionWorld.trials=ids;meRefresh();
 for(const key of ids)motionWorld.kick(key,[0,0,0]);
 $('chapter').hidden=true;if(graded)MaxxiaEngine.relocate([1216,5,1225],0,-.06);else MaxxiaEngine.relocate([1199.9,9,1208.55],Math.PI/2,-.39);syncVoxelPlayer();
 motionCourse=true;play();checkpoint();
}
function drawMotion(){
 if(!motionPanel){
  motionPanel=document.createElement('div');
  motionPanel.style.cssText='position:fixed;left:12px;top:13%;font:14px/1.55 Georgia;color:#ffe6aa;background:#121d20e8;border:1px solid #947548;padding:9px 14px;z-index:4;pointer-events:none;white-space:pre';
  document.body.append(motionPanel);
 }
 motionPanel.style.left=motionCourse?'auto':'12px';motionPanel.style.right=motionCourse?'12px':'auto';
 const onHill=s&&s.loc==='island'&&s.x>=1188&&s.x<=1199&&s.y>=1211&&s.y<=1218;
 const station=motionWorld&&s&&page==='play'?deepLabel()||vaultLabel()||bridgeLabel()||thermalLabel()||waterLabel()||(onHill?'\nMeadow · Feet '+(MaxxiaEngine.position().feet[1]-5).toFixed(2)+' m above grade':nearWorks()?(s.x<1176&&Math.sin(s.a)<-.6?'':worksLabel()):nearSensors()?plateReadout():stationLabel()):'';
 motionPanel.hidden=!motionWorld||page!=='play'||!(grip||motionCourse||meShow||station||arcLabel()||s.fatigue<11.999)||!$('vxDev').hidden;
 if(motionPanel.hidden)return;
 const active=motionWorld.active.size;
 let label=(motionCourse?'STONE  /  ICE    ·    ':'ME50   ·   ')+active+' active   /   '+(motionWorld.bodies.size-active)+' sleeping';
 if(motionCourse){
  for(const [i,id] of motionWorld.trials.entries()){
   const b=motionWorld.bodies.get(id);
   if(b)label+='\n'+(i?'Ice':'Stone')+'   '+b.state+'   ·   '+Math.hypot(...b.v).toFixed(2)+' m/s   ·   '+((motionWorld.graded?1223.45:1203.65)-b.p[0]).toFixed(2)+' m';
  }
  label+=motionWorld.graded?'\nF7   Barrel test      J   Leave course':'\nP   Replay      J   Leave course';
 }else{
  const hit=MaxxiaEngine.aimSurface(),o=hit&&meObjects.get(hit.objectId),b=o&&motionOf(o);
  if(b)label+='\n'+massLabel(motionWorld.loads().get(b.id).totalKg)+' total · '+b.state+'   ·   '+Math.hypot(...b.v).toFixed(2)+' m/s';
 }
 label=grip?gripLabel():motionCourse?label:(meShow||station?label+station+'\n':'')+staminaReadout()+'   ·   Lift '+massLabel(strengthNow().lift);
 if(!grip&&!meShow&&!motionCourse)label="";motionPanel.hidden=!label;
 if(grip&&(nearWorks()||nearSensors()))label+=station;
 if(motionPanel.textContent!==label)motionPanel.textContent=label;
}
function exitCourse(){
 if(deepLabel())return deepHome();
 if(!nearSalvage()&&!nearWorks()&&!nearSensors()&&Math.hypot(s.x-1201,s.y-1185)>9&&Math.hypot(s.x-1210,s.y-1215)>9&&!nearGarden()&&!motionCourse&&!stationLabel()&&Math.hypot(s.x-1210.5,s.y-1200.5)>6&&Math.hypot(s.x-1191.75,s.y-1202.3)>4)return;
 motionCourse=false;MaxxiaEngine.relocate([1188.5,5,1200.5],.09,-.27);syncVoxelPlayer();meResolveSpawn();
}
globalThis.MaxxiaMotionState=()=>[...motionWorld.bodies.values()].map(b=>({id:b.id,state:b.state,position:b.p.slice(),velocity:b.v.slice(),support:b.support}));
