let remains;
function seedRemains(hour,data,st,corpses={}){
 const group=new MaxxiaDead.Remains(hour,data);
 if(data===undefined){
  for(const [id,form,x,z,age,loot] of [
   ['life1','courier',1210,1215,0,['tonic','silverring']],
   ['life2','hound',1207.65,1215.5,0,[]],
   ['life3','warden',1212.5,1215.45,55,['ironhelm','leatherboots']],
   ['life4','courier',1210.6,1217.2,180,['amberamulet']]
  ]){
   group.add(id,form,[x,5,z],form==='hound'?25:-12,hour-age);
   const k=MaxxiaDead.store(id);
   MaxxiaItemCore.addInventory(st,k,'world07',90000,'player');
   for(const a of loot)MaxxiaItemCore.issue(CAT,st,k,'MX-D-'+a,{owner:'player'});
  }
  st.revision++;MI.validate(CAT,st);
 }
 syncFallen(group,corpses,data?.poses);return group;
}
function visitRemains(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1210,5,1213.15],Math.PI/2,-.68);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('E · Search    G · Move    Shift + R · Advance time    J · Return');
}
function remainsHint(o){
 if(o.life)return o.name+" · "+massLabel(o.massKg)+" · "+o.stage+" · E search · G move";
 const n=s.inventoryState.inventories[storageKey(o)].instanceIds.length;
 return o.name.toUpperCase()+' · '+o.stage+' · '+massLabel(o.massKg)+'\n'+(n?n+' stacks':'Empty')+' · E search · G move';
}
function revivalLanding(destination,deathPosition){
 if(destination)return {p:destination,name:'bound bed'};
 if(utFlat())return {p:[.5,10,.5],name:'Superflat'};
 if(iwActive()){
  const g=globalThis.iw07Network,[x,,z]=deathPosition;
  const nodes=(g?.nodes??[]).filter(n=>['capital','town','village'].includes(n.kind)&&Number.isFinite(n.x+n.z+n.y)).sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z));
  for(const n of nodes.slice(0,16)){const p=MaxxiaEngine.iw07Landing?.(n);if(p)return {p,name:n.name}}
  const entry=s.startOrigin?.entry;if(Array.isArray(entry)&&entry.length===3&&entry.every(Number.isFinite))return {p:entry,name:'origin'};
  // Never send an imperial adventurer to the isolated debug island just
  // because a town platform was mined away. Find dry surface near death.
  for(let r of [0,8,16,32,64,128])for(let a=0;a<(r?8:1);a++){
   const X=Math.floor(x+Math.cos(a*Math.PI/4)*r)+.5,Z=Math.floor(z+Math.sin(a*Math.PI/4)*r)+.5,info=MaxxiaEngine.imperialInfo?.(X,Z);if(!info||!Number.isFinite(info.height)||info.water>info.height+.1||info.height<1)continue;
   return {p:[X,info.height+.05,Z],name:info.name??'nearby surface'};
  }
  return null;
 }
 return {p:[2055.5,10,1191.5],name:'Brackenford'};
}
function reviveHere(destination=null){
 if(s.hp>0||s.loc!=='island')return;
 const deathPosition=MaxxiaEngine.position().feet.slice(),arrival=revivalLanding(destination,deathPosition);if(!arrival){note('No safe arrival found. Try Return to safe arrival or load a manual save.');return false}
 const group=new MaxxiaDead.Remains(s.hours,remains.save());
 group.fallen=new Map(remains.fallen);
 const id='life'+(group.rows.size+1),k=MaxxiaDead.store(id);
 group.add(id,'player',deathPosition,0,s.hours);
 let st=MI.clone(s.inventoryState);
 MaxxiaItemCore.addInventory(st,k,'world07',90000,'player');
 const worn=new Set(Object.values(st.equipment));
 for(const uid of [...st.inventories.bag.instanceIds]){
  const x=st.instances[uid];
  if(worn.has(uid)||x.boundQuestId||mi20Def(CAT,x))continue;
  const result=MI.transact(CAT,st,{type:'move',uid,quantity:x.quantity,from:'bag',to:k,expectedRevision:st.revision});
  if(result.ok)st=result.state;
 }
 st.revision++;MI.validate(CAT,st);
 const next=meBuild(meObjects.save(),st,undefined,meScene,dressing,garden,group);
 remains=group;meObjects=next;s.inventoryState=st;s.hp=s.maxHP;s.fatigue=12;s.sp=s.maxSP;
 spatialInvalidateInventory();MC01.reset();cancelArsenal(false);MS.stop();if(s.ocean)s.ocean.aboard=null;if(globalThis.MaxxiaCapsules?.mounted())globalThis.MaxxiaCapsules.dismount();meRefresh();
 const [x,,z]=group.rows.get(id).p;
 MaxxiaEngine.relocate(arrival.p,-Math.PI/2,0);syncVoxelPlayer();meResolveSpawn();resetMovementSample();play();checkpoint();
 note('Revived at '+arrival.name+' · Recover your pack at '+x.toFixed(1)+', '+z.toFixed(1)+' · O opens register');
}

// The ecology owns all reward flags. Only the physical pose is saved here.
function syncFallen(group,corpses,poses){
 let changed=false;
 for(const id of group.fallen.keys())if(!corpses[id]||corpses[id].abandoned){group.fallen.delete(id);changed=true}
 for(const c of Object.values(corpses)){
  if(c.abandoned||c.mapId!=='island')continue;
  const {x,y,z}=c.position;
  if(Math.max(Math.abs(x-1200),Math.abs(z-1200))>32||y< -5||y>32)continue;
  const t=MB01.catalogue.byId[c.templateId];
  if(!t||t.locomotion==='spectral')continue;
  const left=MC17.remaining(c),mass=left.items.reduce((m,q)=>m+mi23Weight(q.item),0)/1000+left.gold*.005;
  const prev=group.fallen.get(c.id);
  if(prev&&prev.mass===mass&&prev.count===left.count+left.gold)continue;
  const pose=poses?.[c.id];
  group.fallen.set(c.id,{p:prev?.p??MaxxiaSpace.position(pose?.p??[x,y,z]),yaw:prev?.yaw??MaxxiaSpace.rotation([pose?.yaw??0,0,0])[0],mass,count:left.count+left.gold,t,born:c.deathHour});
  changed=true;
 }
 return changed;
}
function* physicalDead(group,st){
 yield* group.records(k=>mi18Weight(CAT,st,k));
 for(const [id,r] of group.fallen){
  const h=Math.min(2.4,Math.max(.55,r.t.stats.heightM)),age=group.hour-r.born;
  const stage=age>=168?'Bones':age>=48?'Weathered':'Fresh';
  yield {source:'mob:'+id,life:id,kind:'corpse',template:r.t.id,name:r.t.name+' remains',map:'island',location:'ground',position:r.p,rotation:[r.yaw,0,0],mode:'horizontal',size:[h,h*.55],quantity:1,stage,contentsKg:r.mass,massKg:r.mass+13*h**3*(stage==='Bones'?.18:stage==='Fresh'?1:.7),material:'mixed',sprite:stage==='Bones'?'meBones':h<1.45?'meHound':stage==='Weathered'?'meFaded':'meCourier',actions:['search','grab']};
 }
}
function corpsePose(o){return o.life?remains.fallen.get(o.life):remains.rows.get(o.source)}
globalThis.physicalLife=id=>!!remains?.fallen.has(id);
