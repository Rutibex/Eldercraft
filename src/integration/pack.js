// ME10. Every new ground stack gets a distinct physics body. Older shared piles remain readable.
let itemPoses=new MaxxiaItemPoses();
function packReach(o){
 return o?.kind==='item'&&o.location==='ground'&&o.map===s.loc&&
  voxelVisiblePoint(o.position[0],o.position[1]+.22,o.position[2],2.98,o.id);
}
function packObject(o){if(o?.kind==='item'&&globalThis.MaxxiaCapsules?.deployed(s.inventoryState.instances[o.source]))return MaxxiaCapsules.itemMenu(o.source);
 if(!packReach(o)||!pileReach(getPile(o.holder))){note('Aim at a loose item within reach.');return}
 const claim=Interaction.looseOwner(o);if(claim&&!Interaction.sneaking()){Interaction.refuse(claim);return}
 const b=motionOf(o);
 if(!grip&&b&&motionWorld.loads().get(b.id).aboveKg>0){note('Remove the load on top first.');return}
 const res=commitItem({type:'move',from:o.holder,to:'bag',uid:o.source,quantity:o.quantity,expectedRevision:s.inventoryState.revision});
 if(!res)return;
 grip=null;selectedPileId=null;uiSelected={uid:o.source,source:'bag'};
 meRefresh();cue('confirm');if(titleOf(o))return;note('Packed '+o.name+' × '+o.quantity+' · '+massLabel(o.massKg));
}
function packAimed(){
 meIndex();
 const id=grip?.id??MaxxiaEngine.aimSurface('selectable',2.75)?.objectId;
 const o=meObjects.get(id);
 if(o?.kind==='corpse'){note('Use E to search or G to move remains.');return}
 if(o?.kind==='plant'){note('Use E to harvest a rooted plant.');return}
 if(o?.kind==='prop'){packScenery(o);return}
 packObject(o);
}
function inspectAimed(details=false){
 if(!MaxxiaEngine.isVeyr())return false;
 meIndex();if(GA.aimed(details))return true;
 const o=meObjects.get(MaxxiaEngine.aimSurface('selectable',2.75)?.objectId);
 if(o?.kind==='item'&&globalThis.MaxxiaCapsules?.deployed(s.inventoryState.instances[o.source])){MaxxiaCapsules.itemMenu(o.source);return true}if(o?.kind==='works'){useWorks(o);return true}
 if(o?.kind==='sensor'){useControl(o);return true}
 if(o?.kind==='witness'){ledgerWindow(o.source);return true}
 if(BookServices.loose(o))return true;
 if(titleOf(o)&&packReach(o)){propertyWindow(o);return true}
 if(o?.kind==='corpse'){if(o.life)MB05.interact(o.life);else storageWindow(o.id);return true}
 if(o?.kind==='plant'){if(details)plantWindow(o);else if(!o.rooted)changeRoots(o.id);else gardenHarvest(o.id);return true}
 if(o?.kind==='prop'){useScenery(o);return true}
 if(!packReach(o)||!pileReach(getPile(o.holder)))return false;
 packObject(o);return true;
}
function groundChooser(p,refresh){
 if(!p)return '';
 const nearby=nearbyPiles().filter(q=>pileReach(q)).sort((a,b)=>a.id.localeCompare(b.id));
 const at=nearby.findIndex(q=>q.id===p.id);
 if(at<0||nearby.length<2)return '';
 return styledButton('Ground '+(at+1)+'/'+nearby.length+' ›',()=>{
  const q=nearby[(at+1)%nearby.length];
  if(!pileReach(q))return;
  selectedPileId=q.id;uiSelected={uid:invIds(q.id)[0],source:'ground'};refresh();
 },{cls:'ground-next',title:'Cycle nearby ground stacks'});
}
function loosePreview(uid){
 const o=meObjects.get(dressing.itemId(uid));
 if(!o)return null;
 const {pose,mode}=itemPoses.get(uid);
 return {...o,location:'ground',map:s.loc,rotation:pose,mode};
}
function freeItemSpace(o,p){
 if(!gripClear(o,p))return false;
 for(const a of MEPhysics.primitives({...o,position:p})){
  for(const other of meCollisions.region(a.lo,a.hi)){
   if(other.object.template!=='pad'&&other.object.id!==o.id&&!(other.object.kind==='plant'&&!other.solid)&&other.hi.every((v,i)=>v>a.lo[i]+.002&&other.lo[i]<a.hi[i]-.002))return false;
  }
 }
 return true;
}
function looseDrop(uid){
 if(Legacies.locked(uid)){note("Break the binding in Legacies first.");return null}
 meIndex();
 const o=loosePreview(uid);if(!o)return null;
 return looseSpot(o,itemPoses.get(uid));
}
function looseSpot(o,pose={pose:[0,0,0],mode:'fixed'},reserved=[]){
 const {eye,yaw}=MaxxiaEngine.position(),h=groundHeight();
 const sample=MaxxiaMotion.body({...o,position:[s.x,h,s.y]});
 // Physics worlds release inventory objects in reachable free air. A floor
 // is neither required nor queried on the normal release path. Keep the
 // exact shaped clearance and visibility checks so drops cannot enter walls.
 if(s.loc==='island'){
  const mid=(sample.low+sample.high)/2;
  const minRange=Math.max(.70,Math.min(1.9,Math.max(...sample.radius)+.40));
  const ranges=[minRange,Math.max(minRange,1.20),Math.max(minRange,1.65),2.05];
  for(const y of [eye[1]-.40,eye[1]-.75,eye[1]+.08,eye[1]-1.0])
   for(const offset of [0,.40,-.40,.80,-.80,1.2,-1.2,Math.PI/2,-Math.PI/2,Math.PI])
    for(const range of ranges){
     const x=s.x+range*Math.cos(yaw+offset),z=s.y+range*Math.sin(yaw+offset),height=y-mid,p=[x,height,z],centre=[x,y,z];
     if(reserved.some(q=>Math.hypot(q.x-x,q.z-z)<.60&&Math.abs(q.height-height)<.60))continue;
     const delta=centre.map((v,i)=>v-eye[i]),distance=Math.hypot(...delta);
     if(!MaxxiaSpace.positionValid(p)||MaxxiaEngine.surface(eye,delta.map(v=>v/distance),distance,'solid',o.id)||!freeItemSpace(o,p))continue;
     return {location:{mapId:s.loc,x,z,height,...pose}}
    }
 }
 // Legacy non-physics rooms, and physically cramped corners, may still use
 // the previous surface-placement search as a safe alternative.
 const aimed=MaxxiaEngine.aimSurface('solid',2.7);
 const points=[];
 if(aimed?.support)points.push([aimed.position[0],aimed.position[2]]);
 for(const range of [.85,1.4,1.95])for(const offset of [0,.4,-.4,.8,-.8,1.2,-1.2]){
  points.push([s.x+range*Math.cos(yaw+offset),s.y+range*Math.sin(yaw+offset)]);
 }
 for(const [x,z] of points){
  const floor=MaxxiaEngine.stackSurface([x,eye[1]+.04,z],2.65,o.id);
  if(!floor||floor.normal[1]<.7)continue;
  const height=floor.position[1]-sample.low+.005;
  const loc={mapId:s.loc,x,z,height,...(s.loc==='island'?pose:{})};
  if(!pileReach(loc)||!freeItemSpace(o,[x,height,z])||reserved.some(p=>Math.hypot(p.x-x,p.z-z)<.60))continue;
  const release=height+.38;
  if(!floor.objectId&&freeItemSpace(o,[x,release,z])&&voxelVisiblePoint(x,release+.2,z,2.9))loc.height=release;
  return {location:loc};
 }
 return null;
}
function holdFromPack(uid,n,st){
 if(st!==s.inventoryState){note('Reopen your pack.');return}
 meIndex();
 const o=loosePreview(uid);
 if(!o||o.holder!=='bag'||!Number.isSafeInteger(n)||n<1||n>o.quantity){note('Choose a valid quantity.');return}
 const kg=o.massKg*n/o.quantity,{lift}=strengthNow();
 if(kg>lift){note('Too heavy to lift · '+massLabel(kg));return}
 const cost=MaxxiaEffort.actionCost('lift',MaxxiaEffort.effort(kg,lift));
 if(!actionAllowed(cost))return;
 const {eye,yaw,pitch}=MaxxiaEngine.position();
 const sample=MaxxiaMotion.body({...o,position:eye});
 for(const range of [1.45,1.2,1,.8]){
  const center=gripPoint(eye,yaw,pitch,range);
  if(!MaxxiaEngine.ray(eye,center))continue;
  const p=[...center];p[1]-=(sample.low+sample.high)/2;
  if(!pileReach({mapId:s.loc,x:p[0],height:p[1],z:p[2],pose:o.rotation})||!freeItemSpace(o,p))continue;
  const res=commitItem({type:'drop',inHand:true,from:'bag',uid,quantity:n,expectedRevision:st.revision,
   location:{mapId:s.loc,x:p[0],height:p[1],z:p[2],...itemPoses.get(uid)}});
  if(!res)return;
  const moved=meRefresh().get(dressing.itemId(res.uid)),b=motionOf(moved);
  grip={world:motionWorld,id:b.id,key:b.key,drag:false,range,stats:handlingStats(b),name:moved.name};
  spendPhysical(cost);holdBody(b);s.ready=false;selectedPileId=null;play();checkpoint();return;
 }
 note('No space in front of you. Look up or step back.');
}
