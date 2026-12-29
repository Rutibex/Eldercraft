// ME02 adapters. Item IDs are independent of pile, equipment slot and ownership.
function* meItems(st,decor){
 const piles=new Map(st.piles.map(p=>[p.inventoryId,p]));
 const worn=new Set(Object.values(st.equipment));
 for(const inv of Object.values(st.inventories)){
  const p=piles.get(inv.inventoryId);
  for(const uid of inv.instanceIds){
   const x=st.instances[uid],t=CAT.templates[x.templateId];
   const data=MaxxiaMaterials.item(x,t,mi23Weight(x,st));
   const location=p?'ground':worn.has(uid)?'equipped':inv.context;
   const cap=mi18Def(CAT,x)?.capacity||0;
   const contentsKg=cap?mi18Weight(CAT,st,mi18Child(uid))/1000:0;
   const art=p?(cap?MI.alias(CAT,x)+(contentsKg?'_full':''):materialVisual(x,'world')):null;
   const link=decor.links.get(uid);
   const sprite=p&&t.debrisMaterial?t.provenance.legacyAlias:p&&link?(link.template==='lantern'?'meUnlit':link.template):p?'item:'+(art==='world'?MI.alias(CAT,x):art):null;
   yield {rooted:globalThis.MaxxiaCapsules?.deployed(x)&&!!MaxxiaCapsules.profile(x)?.house,acVehicle:globalThis.MaxxiaCapsules?.deployed(x)&&!MaxxiaCapsules.profile(x)?.house?MaxxiaCapsules.profile(x):null,scenerySource:link?.source,sceneryType:link?.template,capacityKg:cap/1000,contentsKg,mode:p?(p.mode??(p.pose?"fixed":"billboard")):null,rotation:p?.pose==null?null:MaxxiaSpace.rotation(p.pose),sprite,size:Object.freeze([...(globalThis.MaxxiaCapsules?.size(x)||spriteTypes[link?.template??sprite]||[.58,.58])]),source:uid,template:x.templateId,name:t.displayName,quantity:x.quantity,owner:x.owner,
    material:data.material.id,estimated:data.inferred,massKg:data.massKg,location,holder:inv.inventoryId,
    map:p?.mapId??null,position:p?[p.x,p.height,p.z]:null,
    actions:p?['inspect','take']:location==='bag'&&!x.boundQuestId?['inspect','drop']:['inspect']};
  }
 }
}
// Fixed sample stations read the live voxel, so mined samples disappear.
function* meStations(st,world){
 for(let i=1;i<=24;i++){
  const x=1191+2*((i-1)%12),z=i<=12?1196:1204;
  const h=MaxxiaEngine.station(x,6,z,world);
  if(!h)continue;
  yield {source:'court-'+i,template:'station',name:'Stand '+i+' · '+h.material.id,quantity:1,
   material:h.material.id,massKg:h.massKg,location:'fixed',map:'island',position:[x+.5,6,z+.5],actions:['inspect']};
 }
}
function meBuild(saved,st,world,scene=meScene,decor=dressing,plants=garden,bodies=remains,plates=circuit,freight=works){
 const flat=world?.generator==='maxxia-superflat-1'||world===undefined&&utFlat();
 return new MaxxiaRegistry(saved).register('works',()=>flat?[]:freight.records()).register('sensor',()=>flat?[]:plates.records()).register('witness',()=>flat?[]:witnesses()).register('corpse',inv=>physicalDead(bodies,inv)).register('plant',inventory=>plants.records(inventory)).register('item',inventory=>meItems(inventory,decor)).register('prop',function*(inventory){for(const o of scene.values()){
 const capacityKg=(MaxxiaSupport.capacities[o.template]||0)/1000;
 const contentsKg=capacityKg?MaxxiaSupport.stores(o.template,'wo:prop:'+o.source).reduce((sum,b)=>sum+mi18Weight(CAT,inventory,b.key),0)/1000:0;
 const design=MaxxiaFurniture.designs[o.template];
 const light=MaxxiaWorkshop.Lamps.designs[o.template];
 const textile=MaxxiaWorkshop.Textiles.designs[o.template];
 yield {...o,rooted:textile?!textile.tableware&&!textile.floor&&!decor.loose.has(o.seq):!!light&&decor.hung.has(o.seq),name:textile?.meal&&!textile.pantry&&decor.weaves.get(o.seq)?.open?(textile.drink?"Empty cup":"Empty dish"):textile?.name??light?.name??design?.name??(o.template.startsWith('folio')?CAT.templates[MaxxiaDecor.portable[o.template]].displayName:o.name),independent:true,unlit:decor.dark.has(o.seq),capacityKg,contentsKg,massKg:o.massKg+contentsKg,sprite:design?'meLid':o.template,size:Object.freeze(textile?[textile.w,textile.h]:light?[light.w,light.h]:design?[design.width,design.height??design.surfaces.at(-1).y]:o.mode==='directional'?[.94,.69]:[...spriteTypes[o.template]])}
 }}).register('station',v=>flat?[]:meStations(v,world)).refresh(st,true);
}
let meObjects,meScene;
function mePlace(){
 const p=dropLocation();
 if(!p||meIndex().near(s.loc,[p.x,p.height,p.z],.55).some(o=>o.kind==='prop'&&Math.abs(o.position[1]-p.height)<.2)){note('Find a clear spot nearby.');return}
 const template=$('meProp').value;
 const mode=({barrel:'mesh',reed:'cross',shelf:'fixed',bench:'fixed',stand:'fixed',table:'composite',book:'horizontal',lantern:'animated',chest:'directional'})[template];
 const o=meScene.spawn(template,p.x,p.height,p.z);
 meScene.transform(o.seq,o.position,[-90-s.a*180/Math.PI,0,0],mode);
 if(meOverPlayer([...meScene.values()].at(-1))){meScene.remove(o.seq);note('Too close to your feet.');return}
 if(mode==='composite')MaxxiaDecor.furnish(meScene,[...meScene.values()].at(-1));
 checkpoint();meRegister();
}
let meCollisions;
const meGrid=new MaxxiaSpace.SpatialIndex();
let meLastScene,meLastInventory,meLastRevision,meLastProps,meLastWorld;
function meRefresh(){
 const st=s.inventoryState;
 meWindowKey=null;meObjects.refresh(st);const records=meObjects.list();meGrid.sync(records);motionWorld?.sync(records);
 if(meLastScene!==meScene||meLastProps!==meScene.revision||meLastInventory!==st||meLastRevision!==st.revision||!meCollisions){
  meCollisions=new MEPhysics.Collisions(records);MaxxiaEngine.setObstacles(meCollisions);
 }
 meLastScene=meScene;meLastProps=meScene.revision;meLastInventory=st;meLastRevision=st.revision;meLastWorld=MaxxiaEngine.navigationRevision();
 return meObjects;
}
let meWindowKey=null,meVisible=[];
function meDrawCandidates(){
 const grid=meIndex(),cx=Math.floor(s.x/8),cz=Math.floor(s.y/8),key=cx+','+cz;
 if(key!==meWindowKey){
  meWindowKey=key;
  const lo=[cx*8-64,-20,cz*8-64],hi=[cx*8+72,120,cz*8+72];
  meVisible=lo.some((v,i)=>v>hi[i])?[]:grid.box(s.loc,lo,hi).filter(o=>o.sprite);
 }
 return meVisible;
}
function meIndex(){
 if(meLastScene!==meScene||meLastProps!==meScene.revision||meLastInventory!==s.inventoryState||meLastRevision!==s.inventoryState.revision||meLastWorld!==MaxxiaEngine.navigationRevision())meRefresh();
 return meGrid;
}
function meStart(){
 const flat=utFlat();titles=initTitles(s.inventoryState,undefined,flat);remains=seedRemains(s.hours,flat?{version:1,rows:[]}:undefined,s.inventoryState);garden=new MaxxiaPlants.Garden(flat?[]:MI10Nodes,s.hours);motionTerrain=undefined;galleryBuilt=false;decorWeather=new Map();decorTextures=new Map();decorHues=new Map();itemPoses=new MaxxiaItemPoses();waterStation=null;ripples.length=0;loadStation=null;motionCourse=false;motionWorld=new MaxxiaMotion.Motion();
 MaxxiaEngine.relocate([s.x,10,s.y],s.a,-.09);syncVoxelPlayer();
 const st=s.inventoryState;
 if(!flat)for(const [key,x,z,n] of [['tonic',1631.5,1203.5,8],['silverring',1633.5,1203.5,1],['leatherboots',1632.5,1202.5,1],['tonic',1189.5,1199.5,3],['silverring',1191.5,1200.5,1],['silverring',1193.5,1200.5,1],['leatherboots',1195.5,1200.5,1],['ironhelm',1197.5,1200.5,1],['amberamulet',1199.5,1200.5,1]]){
  const id='pile:'+st.nextPile++;
  MaxxiaItemCore.addInventory(st,id,'pile',null,'player');
  MaxxiaItemCore.issue(CAT,st,id,'MX-D-'+key,{quantity:n,owner:'player'});
  st.piles.push({inventoryId:id,mapId:'island',x,z,height:x>1600?10:5});
 }
 meScene=new MaxxiaScenery(st.seed);
 if(!flat)for(const [key,mode,x,z,yaw] of [
  ['barrel','mesh',1191,1202.3,20],['table','composite',1193.2,1202.3,-90],
  ['chest','directional',1195,1202.3,-90],['book','horizontal',1196.3,1202.3,-90],
  ['lantern','animated',1197.5,1202.3,0],['reed','cross',1191,1198.4,32],
  ['reed','radial',1192.3,1198.4,12],['reed','billboard',1193.6,1198.4,0],
  ['reed','fixed',1194.9,1198.4,-90],['chest','fixed',1196.2,1198.4,-90],
  ['barrel','billboard',1197.5,1198.4,0]]){
   const q=meScene.spawn(key,x,5,z);meScene.transform(q.seq,q.position,mode==='billboard'?null:[yaw,0,0],mode);
 }
 Wilds.stage()();Borough.init(st);if(!flat)furnishBrackenford(meScene);
 arcEffect=null;masonryWorld=new MaxxiaDemolition.Masonry();collapseWorld=new MaxxiaStructure.Collapse();thermalWorld=new MaxxiaThermal.Thermal();fireWorld=new MaxxiaFire.Fire();damage=flat?new MaxxiaDamage.Damage():initDamage(meScene,st);works=flat?new MaxxiaWorks.Works():initWorks(meScene);circuit=flat?new MaxxiaSensors.Circuit():initCircuit(meScene);dressing=new MaxxiaDecor.Dressing(meScene,undefined,st);
 MI.validate(CAT,st);spatialInvalidateInventory();meObjects=meBuild(undefined,st);meRefresh();
}
function meMove(id){
 const r=meRefresh().get(id);if(!r||r.kind!=='item')return false;
 const take=r.location==='ground';
 if(take&&!pileReach(getPile(r.holder))){note('Move closer to this object.');return false}
 const dest=take?{to:'bag'}:dropTarget(r.source);
 if(!dest||!r.actions.includes(take?'take':'drop'))return false;
 return !!commitItem({type:take?'move':'drop',uid:r.source,quantity:r.quantity,from:r.holder,...dest,expectedRevision:s.inventoryState.revision});
}
function meRegister(filter='near'){
 windowUI('objects','Object register',()=>{
 const all=meRefresh().list(),ledger=motionWorld.loads();
 const dist=o=>o.position?Math.hypot(o.position[0]-s.x,o.position[2]-s.y):Infinity;
 const rows=(filter==='near'?meGrid.near(s.loc,[s.x,groundHeight(),s.y],16):all).filter(o=>filter==='bodies'?o.kind==='corpse':filter==='marked'?o.marked:filter==='pack'?o.holder==='bag':filter==='fixed'?o.kind==='station':o.location==='ground'&&o.map===s.loc&&dist(o)<=16).sort((a,b)=>dist(a)-dist(b));
 const tabs=[['near','Ground · 16 m'],['bodies','All remains'],['pack','Pack'],['fixed','Stands'],['marked','Marked']];
 return '<div class="row">'+back()+button('Object workshop',()=>workshopWindow())+button('Salvage',visitSalvage)+button('Freight',visitWorks)+button('Plates',()=>visitSensors())+button('Property',ledgerWindow)+button('Remains',visitRemains)+button('Garden',gardenVisit)+button('Builder',()=>joinWindow())+button('Furniture',galleryVisit)+button('Scenery',()=>{play();visitScenery()})+button('Load station',stationVisit)+button('Physics course',runCourse)+'<select id="meProp" aria-label="Sample prop"><option value="barrel">Barrel</option><option value="reed">Reeds</option><option value="lantern">Lantern</option><option value="chest">Chest</option><option value="book">Book</option><option value="shelf">Bookcase</option><option value="stand">Display stand</option><option value="bench">Workbench</option><option value="table">Table</option></select>'+button('Place sample',mePlace)+tabs.map(([k,name])=>button(name,()=>meRegister(k),filter===k)).join('')+'</div><p>'+meGrid.stats().objects+' placed objects · '+meGrid.stats().buckets+' occupied cells (4 m). Transform changes how a sprite appears. Place sample adds a prop in front of you.</p>'+
 (rows.map(o=>{
 const move=o.actions.includes('take')?'Take':o.actions.includes('drop')?'Drop':null;
 return '<section style="border-top:1px solid #786447;padding:10px 0"><b style="color:#ffdb94">'+(o.marked?'★ ':'')+esc(o.name)+' × '+o.quantity+'</b> &nbsp; '+o.massKg.toFixed(3)+' kg · '+esc(o.material)+(o.estimated?'*':'')+' · '+esc(o.location)+(o.location==='ground'?' · '+MEPhysics.primitives(o)[0]?.type:'')+(o.mode?' · '+MaxxiaSpace.modes[o.mode]:'')+(o.position?' · '+dist(o).toFixed(1)+' m':'')+'<br><code>'+esc(o.id)+'</code> '+button(o.marked?'Unmark':'Mark',()=>{meRefresh().toggle(o.id);checkpoint();meRegister(filter)})+(o.kind==='prop'||o.scenerySource?button('Copy to workshop',()=>workshopWindow(o))+button('Hue',()=>hueWindow(o))+button('Texture',()=>materialWindow(o))+button('Finish',()=>weatherWindow(o)):'')+(o.kind==='works'?button('Freight',worksWindow):o.kind==='sensor'?button('Circuit',plateWindow):o.kind==='witness'?button('Talk',()=>ledgerWindow(o.source),!storageReach(o)):o.kind==='corpse'?' · '+o.stage+' · '+o.position.map(v=>v.toFixed(1)).join(', ')+' · '+(o.life?button('Search',()=>MB05.interact(o.life),!storageReach(o)):''):o.kind==='plant'?button('Inspect plant',()=>plantWindow(o),!plantReach(o)):o.location==='ground'?button('Transform',()=>meEdit(o.id,filter)):'')+supportControls(o,ledger,filter)+(motionOf(o)?' '+motionOf(o).state+' '+button('Lift 2.5 m',()=>trialAction(o.id,'lift'))+button('Push',()=>trialAction(o.id,'push')):'')+(o.kind==='prop'?button('Remove',()=>{removeStorageProp(o);meRegister(filter)},o.contentsKg>0||dist(o)>2.15||!voxelVisiblePoint(o.position[0],o.position[1]+.2,o.position[2],3,o.id)): '')+(move?button(move,()=>{if(meMove(o.id))meRegister(filter)},move==='Take'&&!pileReach(getPile(o.holder))):'')+'</section>';
 }).join('')||'<p>No matching objects.</p>')+'<p>* Estimated material</p>';
 });
}
globalThis.MaxxiaObjects=Object.freeze({list:()=>meRefresh().list(),get:id=>meRefresh().get(id),near:(p,r)=>meIndex().near(s.loc,p,r),box:(lo,hi)=>meIndex().box(s.loc,lo,hi),stats:()=>meIndex().stats()});

// Developer placement edits are explicit. They do not simulate the future grab command.
function meTransform(id,xyz,angles,mode){
 const p=MaxxiaSpace.position(xyz),r=angles===null?null:MaxxiaSpace.rotation(angles);
 const o=meRefresh().get(id);
 if(o?.location!=='ground'||o.map!==s.loc)throw Error('Object is no longer here.');
 const textile=MaxxiaWorkshop.Textiles.designs[o.template];
 if(textile&&mode!==textile.mode)throw Error('Keep this decoration on its original plane.');
 MaxxiaSpace.validMode(mode,o.sprite);if(o.kind==='prop'){
  if(meOverPlayer({...o,position:p,rotation:r,mode}))throw Error('That placement intersects your character.');
  meScene.transform(o.seq,p,r,mode);
 }
 else if(o.kind==='corpse'){const row=corpsePose(o);row.p=p;row.yaw=r?.[0]??0;meLastProps=-1}
 else if(o.kind==='plant'){
  if(o.rooted)throw Error('Uproot this plant first.');
  const root=garden.rows.get(o.source);root.p=p;root.yaw=r?.[0]??0;
  meLastProps=-1;
 }
 else if(o.kind==='item'){
  const st=MI.clone(s.inventoryState),inv=st.inventories[o.holder];
  let pile=st.piles.find(q=>q.inventoryId===o.holder);
  if(!pile||!inv.instanceIds.includes(o.source))throw Error('Missing ground item');
  if(inv.instanceIds.length>1){
   const k='pile:'+st.nextPile++;
   MaxxiaItemCore.addInventory(st,k,'pile',null,'player');
   inv.instanceIds.splice(inv.instanceIds.indexOf(o.source),1);
   st.inventories[k].instanceIds.push(o.source);
   pile={mapId:s.loc,inventoryId:k};st.piles.push(pile);
  }
  Object.assign(pile,{x:p[0],height:p[1],z:p[2],pose:r,mode});
  inv.revision++;st.revision++;MI.validate(CAT,st);
  s.inventoryState=st;spatialInvalidateInventory();
 }else throw Error('Fixed sample');
 meRefresh();checkpoint();
}
function meEdit(id,filter){
 const obj=meRefresh().get(id);
 if(!obj?.position)return;
 const start=[...obj.position,...(obj.rotation||MaxxiaSpace.rotation([-90-s.a*180/Math.PI,0,0]).map(v=>+v.toFixed(4)))];
 const fields=['East X','Height Y','South Z','Yaw','Pitch','Roll'];
 const input=i=>$('pose'+i),read=()=>fields.map((_,i)=>input(i).valueAsNumber);
 function nudge(i,d){
  const step=Number($(i<3?'moveStep':'turnStep').value);
  input(i).value=Number((input(i).valueAsNumber+d*step).toFixed(9));preview();
 }
 function preview(){
  const v=read(),p=v.slice(0,3);
  try{
   MaxxiaSpace.position(p);const a=MaxxiaSpace.rotation(v.slice(3));
   $('poseHint').textContent='Voxel '+p.map(Math.floor).join(' / ')+'     ·     4 m cell '+p.map(x=>Math.floor(x/4)).join(' / ')+'     ·     '+a.map(t=>+t.toFixed(2)+'°').join(' / ');
   const canvas=$('posePreview'),c=canvas.getContext('2d');
   c.fillStyle='#101d20';c.fillRect(0,0,600,132);
   const project=([x,y,z])=>[138+48*(x-z*.62),91+48*(.28*x+.36*z-y)];
   function line(a,b,color){
    c.beginPath();c.moveTo(...project(a));c.lineTo(...project(b));c.strokeStyle=color;c.stroke();
   }
   for(let i=-2;i<=2;i++){line([i,0,-2],[i,0,2],'#315052');line([-2,0,i],[2,0,i],'#315052')}
   const mode=$('poseMode').value;
   const previewAngles=['billboard','directional','animated'].includes(mode)?[0,0,0]:a;
   for(const part of MaxxiaSpace.spriteFaces({...obj,mode,position:[0,0,0],rotation:previewAngles})){
   const q=part.points;
   c.beginPath();for(const pt of q)c.lineTo(...project(pt));c.closePath();c.fillStyle='#d4ae5a88';c.fill();c.strokeStyle='#ffda80';c.stroke();}
   line([0,0,0],[0,1,0],'#8ce4cf');
   c.font='14px Georgia';c.fillStyle='#f4deb1';c.fillText(MaxxiaSpace.modes[mode],14,21);
   c.save();c.beginPath();c.rect(310,0,290,132);c.clip();
   for(let i=-6;i<=6;i++){c.fillStyle='#315052';c.fillRect(450+i*28,0,1,132);c.fillRect(310,66+i*28,290,1)}
   for(const r of meGrid.near(s.loc,p,6)){
    if(r.id===id)continue;
    c.fillStyle='#79b7ad';c.fillRect(448+28*(r.position[0]-p[0]),64+28*(r.position[2]-p[2]),5,5);
   }
   c.fillStyle='#f5cc72';c.fillRect(446,62,9,9);c.fillStyle='#fff';c.fillText('Nearby · north up',323,21);c.restore();
  }catch(e){$('poseHint').textContent=e.message}
 }
 function apply(mode){
  try{const v=read();meTransform(id,v.slice(0,3),mode==='billboard'?null:v.slice(3),mode);meRegister(filter)}
  catch(e){$('poseHint').textContent=e.message}
 }
 windowUI('objects','Transform · '+esc(obj.name),()=>{
  const group=(title,step,values,offset)=>'<div><label>'+title+' <select id="'+step+'">'+values.map(x=>'<option>'+x+'</option>').join('')+'</select></label>'+fields.slice(offset,offset+3).map((f,k)=>{
   const i=offset+k;if(MaxxiaFurniture.furniture(obj)&&i>3)return "";return '<div style="display:grid;grid-template-columns:1fr auto 1.5fr auto;align-items:center;gap:5px;margin:8px 0"><label for="pose'+i+'">'+f+'</label>'+button('−',()=>nudge(i,-1))+'<input style="width:100%;box-sizing:border-box" type="number" step="any" id="pose'+i+'" value="'+start[i]+'">'+button('+',()=>nudge(i,1))+'</div>';
  }).join('')+'</div>';
  return '<div style="font-size:15px"><code>'+esc(id)+'</code> · '+'<label>Mode <select id="poseMode">'+Object.entries(MaxxiaSpace.modes).map(([value,label])=>{if(MaxxiaFurniture.furniture(obj)&&value!=="fixed")return "";try{MaxxiaSpace.validMode(value,obj.sprite)}catch{return ''}return '<option value="'+value+'" '+(value===obj.mode?'selected':'')+'>'+label+'</option>'}).join('')+'</select></label>'+'<br><canvas id="posePreview" width="600" height="132" style="width:100%;height:auto;image-rendering:auto;max-width:600px;margin:8px auto"></canvas><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:16px">'+group('Metres','moveStep',[.1,.01,.001,.25,1],0)+group('Degrees','turnStep',[15,1,5,45,90],3)+'</div><p id="poseHint" role="status"></p><div class="row">'+button('Snap down',()=>{
   try{
    const v=read(),p=MaxxiaSpace.position(v.slice(0,3)),mode=$('poseMode').value;
    const shapes=MEPhysics.primitives({...obj,position:p,mode,rotation:mode==='billboard'?null:MaxxiaSpace.rotation(v.slice(3))});
    const bottom=Math.min(...shapes.map(b=>b.lo[1]));
    const hit=MaxxiaEngine.stackSurface([p[0],bottom+.06,p[2]],12,id);
    if(!hit?.support)throw Error('No supporting surface below the anchor.');
    input(1).value=+(p[1]+hit.position[1]-bottom).toFixed(8);preview();
    $('poseHint').textContent='Preview on '+(hit.name||hit.material)+' at Y '+hit.position[1].toFixed(3)+' · Apply mode to commit';
   }catch(e){$('poseHint').textContent=e.message}
  })+button('Apply mode',()=>apply($('poseMode').value))+(MaxxiaFurniture.furniture(obj)?'':button('Face camera',()=>apply('billboard')))+button('Cancel',()=>meRegister(filter))+'</div><p>Fixed planes can vanish edge-on. Billboards and animations face you. Directional artwork uses yaw. Extra modes depend on the selected sprite.</p></div>';
 });
 $('poseMode').onchange=preview;fields.forEach((_,i)=>input(i).oninput=preview);preview();panel.scrollTop=0;
}

function meOverPlayer(o){
 const [lo,hi]=MaxxiaEngine.bodyBox();
 return new MEPhysics.Collisions([{...o,id:'placement',kind:'prop'}]).motion(lo,hi)!==null;
}
function meResolveSpawn(){
 if(globalThis.MaxxiaCapsules?.mounted())return;
 if(meCollisions.motion(...MaxxiaEngine.bodyBox())===null)return;
 const {feet,yaw,pitch}=MaxxiaEngine.position();
 for(let r=1;r<=12;r++)for(let k=0;k<12;k++){
  const x=feet[0]+.5*r*Math.cos(k*Math.PI/6),z=feet[2]+.5*r*Math.sin(k*Math.PI/6);
  const h=MaxxiaEngine.floorSurface([x,feet[1]+1.8,z],4);
  if(h?.support&&MaxxiaEngine.clearAt(h.position,1.75)){
   MaxxiaEngine.relocate(h.position,yaw,pitch);syncVoxelPlayer();return;
  }
 }
}
let meShow=false,meWire=null;
function meDebugDraw(){
 if(!meShow||!s||!meCollisions||page!=='play'||!$('vxDev').hidden||$('workDialog').open){
  if(meWire)meWire.hidden=true;return;
 }
 if(!meWire){
  meWire=document.createElement('canvas');
  meWire.style.cssText='position:fixed;pointer-events:none;z-index:3;image-rendering:auto';
  document.body.append(meWire);
 }
 const rect=view.getBoundingClientRect(),w=Math.round(rect.width),h=Math.round(rect.height);
 meWire.hidden=false;
 if(meWire.width!==w||meWire.height!==h){meWire.width=w;meWire.height=h}
 Object.assign(meWire.style,{left:rect.left+'px',top:rect.top+'px',width:w+'px',height:h+'px'});
 const ctx=meWire.getContext('2d');ctx.clearRect(0,0,w,h);
 const {eye,yaw,pitch}=MaxxiaEngine.position(),ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const k=h*.5/Math.tan(Math.PI/6);
 const aimed=MaxxiaEngine.aimSurface();
 for(const b of meCollisions.region(eye.map(v=>v-12),eye.map(v=>v+12))){
  const selected=aimed?.objectId===b.object.id;
  ctx.strokeStyle=selected?'#fff8dc':b.solid?'#ffba47':'#52ebe1';
  ctx.lineWidth=selected?2.3:1.3;ctx.beginPath();
  function path(points){
   let start=true;
   for(const p of points){
    const [x,y,z]=b.center.map((v,i)=>v-eye[i]+b.R[0][i]*p[0]+b.R[1][i]*p[1]+b.R[2][i]*p[2]);
    const f=x*ca+z*sa,d=f*cp+y*sp;
    if(d<.08){start=true;continue}
    const u=w/2+(z*ca-x*sa)*k/d,v=h/2-(y*cp-f*sp)*k/d;
    if(start)ctx.moveTo(u,v);else ctx.lineTo(u,v);start=false;
   }
  }
  const [x,y,z]=b.half;
  if(b.type==='box'){
   for(const j of [-y,y])path([[-x,j,-z],[x,j,-z],[x,j,z],[-x,j,z],[-x,j,-z]]);
   for(const i of [-x,x])for(const j of [-z,z])path([[i,y,j],[i,-y,j]]);
  }else{
   const span=b.type==='cylinder'?y:b.spine;
   for(const j of span?[-span,span]:[0])path(Array.from({length:25},(_,i)=>[x*Math.cos(i*Math.PI/12),j,x*Math.sin(i*Math.PI/12)]));
   for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    path([[-span],[span]].map(([j])=>[x*Math.cos(a),j,x*Math.sin(a)]));
    if(b.type!=='cylinder')for(const sign of [-1,1])path(Array.from({length:13},(_,n)=>{
     const t=n*Math.PI/12,r=x*Math.cos(t);return [r*Math.cos(a),sign*(span+x*Math.sin(t)),r*Math.sin(a)]
    }));
   }
  }
  ctx.stroke();
 }
}
