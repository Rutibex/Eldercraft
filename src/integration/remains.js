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
function reviveHere(destination=null){
 if(s.hp>0||s.loc!=='island')return;
 const group=new MaxxiaDead.Remains(s.hours,remains.save());
 group.fallen=new Map(remains.fallen);
 const id='life'+(group.rows.size+1),k=MaxxiaDead.store(id);
 group.add(id,'player',MaxxiaEngine.position().feet,0,s.hours);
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
 spatialInvalidateInventory();MC01.reset();meRefresh();
 const [x,,z]=group.rows.get(id).p;
 MaxxiaEngine.relocate(destination??[2055.5,10,1191.5],-Math.PI/2,-.09);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('Recover your pack at '+x.toFixed(1)+', '+z.toFixed(1)+' · O opens register');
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
