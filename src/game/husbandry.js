// UT07C5: native resident livestock, with real stock transactions,
// terrain sweeps, persistent life cycles and an ordinary tool/E workflow.
const AH=(()=>{
 const H=MaxxiaHusbandry,origin=Object.freeze([1736,10,1696]);let herd=new H.Herd(),active=new Set(),elapsed=0,cursor=0,led=null,tip=null,tipAt=0,wildAt=0,wildCursor=0,wildAttempts=new Map(),rideSpeed=0,rideVy=0,rideAir=false,rideJumpHeld=false,stats={moves:0,births:0,active:0,rendered:0,triangles:0};
 const feet=()=>MaxxiaEngine.position().feet,time=()=>MaxxiaSolarClock.time(s),ready=()=>s&&s.loc==='island'&&MaxxiaEngine.isVeyr()&&page==='play'&&!grip&&!MaxxiaEngine.structureBusy();
 const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 const selected=k=>{const u=k?.startsWith('i:')?k.slice(2):null;return u&&invIds('bag').includes(u)?s.inventoryState.instances[u]:null};
 const get=id=>herd.rows.get(Number(id));
 function reset(){herd=new H.Herd();active.clear();elapsed=cursor=wildAt=wildCursor=0;wildAttempts.clear();led=null;rideSpeed=rideVy=0;rideAir=rideJumpHeld=false;stats={moves:0,births:0,active:0,rendered:0,triangles:0};if(tip)tip.hidden=true;tipAt=0}
 function restore(v){reset();if(v)herd=v}
 function stage(cmd){const r=MI.transact(CAT,s.inventoryState,{...cmd,expectedRevision:s.inventoryState.revision});if(!r.ok){note(r.error);return null}return r}
 function publish(r){MI.consolidateResources(CAT,r.state,['bag'],resourcePinned(s),s.inventoryState);EN.reconcile(s.inventoryState,r.state);s.inventoryState=r.state;if(r.crStock){MX.state().stock=r.crStock;EN.sync()}FieldBook.items();EN.invalidate()}
 function done(msg){cue('confirm');note(msg);updateHUD();checkpoint();return true}
 function collides(p,r,except=null,player=true){
  if(player&&distance(p,feet())<r+.43)return true;
  return herd.near(p,4).some(a=>a!==except&&Math.abs(a.p[1]-p[1])<.7&&Math.hypot(a.p[0]-p[0],a.p[2]-p[2])<r+H.body(a).radius+.08)
 }
 function safePoint(x,y,z,a,range=3,except=null,player=true){
  const f=MaxxiaEngine.floorSurface([x,y+.7,z],range);if(!f?.support||f.objectId)return null;
  const p=[x,f.position[1],z],body=H.body(a),id=MaxxiaEngine.mxRead(p.map(Math.floor));
  if(MaxxiaAgriculture.waterId(id)||!MaxxiaEngine.navigationSegment(p,p,body)||collides(p,body.radius,except,player))return null;
  return p
 }
 function target(){
  if(herd.rider!==null||!ready())return null;
  const {eye,yaw,pitch}=MaxxiaEngine.position(),d=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)];let best=null,near=4.7;
  for(const a of herd.near(eye,5.5)){
   const p=H.BY_KEY[a.species],v=H.scale(a),center=[a.p[0],a.p[1]+p.height*v*.52,a.p[2]],delta=center.map((x,i)=>x-eye[i]),along=delta.reduce((n,x,i)=>n+x*d[i],0);
   if(along<=0||along>=near)continue;
   const off=delta.map((x,i)=>x-d[i]*along);
   if(Math.abs(off[1])>p.height*v*.57||Math.hypot(off[0],off[2])>Math.max(.25,p.length*v*.43))continue;
   if(!MaxxiaEngine.ray(eye,center))continue;
   best=a;near=along
  }
  return best
 }
 // The rider and the livestock are a single authoritative physical pair;
 // the ordinary pedestrian motor is disabled for this frame while mounted.
 function mounted(){return herd.rider!==null&&!!get(herd.rider)}
 function ridingHint(){const a=get(herd.rider);if(!a)return '';return H.BY_KEY[a.species].name+' · '+Math.abs(rideSpeed).toFixed(1)+' m/s · WASD steer · Shift gallop · Space jump · E dismount'}
 function detachForTravel(){
  const a=get(herd.rider);if(a){a.home=a.p.slice();a.moving=false;a.graze=false}
  herd.rider=null;rideSpeed=rideVy=0;rideAir=rideJumpHeld=false
 }
 function mount(a){
  if(!ready()||mounted()||mi20ActiveKind()||UT06.rider()!==null||UT06.climber()||!H.mountable(a)){note('Tame and raise a suitable adult animal, then dismount any other vehicle.');return false}
  if(distance(a.p,feet())>4.4){note('Move closer to the animal.');return false}
  const E=MaxxiaEngine,b=H.mountedBody(a),seat=H.mountSeat(a);
  if(!E.navigationSegment(a.p,a.p,b)||!E.utLivestockSeat(seat,false)){note('The animal needs firm ground and headroom for a rider.');return false}
  mi19Stand();cancelArsenal(true);MS.stop();MC02.interrupt();
  if(!E.utLivestockSeat(seat,true)){note('No clear riding position.');return false}
  herd.rider=a.id;led=null;rideSpeed=rideVy=0;rideAir=rideJumpHeld=false;a.graze=false;a.moving=false;a.renderFrom=null;syncVoxelPlayer();resetMovementSample();
  return done('Mounted '+H.BY_KEY[a.species].name+' · WASD steer · Shift gallop · Space jump · E dismount')
 }
 function dismount(){
  const a=get(herd.rider);if(!a){detachForTravel();return false}
  const E=MaxxiaEngine,b=H.mountedBody(a);
  if(rideAir||!E.navigationSegment(a.p,a.p,b)){note('Wait until your mount lands before dismounting.');return true}
  const p=a.p,heading=a.yaw,body={mode:'ground',radius:.30,height:1.75};
  for(const dist of [b.radius+.52,b.radius+1.05,2.05])for(const angle of [heading+Math.PI/2,heading-Math.PI/2,heading+Math.PI,heading,heading+Math.PI*.75,heading-Math.PI*.75]){
   const x=p[0]+Math.cos(angle)*dist,z=p[2]+Math.sin(angle)*dist,f=E.floorSurface([x,p[1]+.8,z],2.5);
   if(!f?.support||f.objectId||Math.abs(f.position[1]-p[1])>1.1)continue;
   const q=[x,f.position[1],z];if(MaxxiaAgriculture.waterId(E.mxRead(q.map(Math.floor)))||collides(q,.30,a,false)||!E.navigationSegment(q,q,body)||!E.utLivestockSeat(q,false))continue;
   // Do not dismount through a wall. This is a native swept rider capsule from
   // the saddle to the destination, with vertical lift/descent as needed.
   const seat=H.mountSeat(a),above=[q[0],Math.max(seat[1],q[1]),q[2]],at=[seat[0],above[1],seat[2]],fly={...body,mode:'flight'};
   if(!E.navigationSegment(seat,at,fly)||!E.navigationSegment(at,above,fly)||!E.navigationSegment(above,q,fly)||!E.utLivestockSeat(q,true,false))continue;
   detachForTravel();syncVoxelPlayer();resetMovementSample();return done('Dismounted · '+H.BY_KEY[a.species].name+' will stay here')
  }
  note('No clear landing beside the mount. Move into open ground.');return true
 }
 function animalClear(a,p,r){
  return !herd.near(p,4).some(o=>o!==a&&Math.abs(o.p[1]-p[1])<1.4&&(()=>{
   const limit=r+H.body(o).radius+.06,after=Math.hypot(o.p[0]-p[0],o.p[2]-p[2]),before=Math.hypot(o.p[0]-a.p[0],o.p[2]-a.p[2]);return after<limit&&after<before-.0001
  })())
 }
 function waterAt(p){return MaxxiaAgriculture.waterId(MaxxiaEngine.mxRead(p.map(Math.floor)))}
 function relocateMounted(a,p){
  if(!MaxxiaEngine.utLivestockSeat(H.mountSeat(a,p),true))return false;
  const before=a.p;herd.move(a,p);a.renderFrom=null;a.renderAt=0;a.moving=Math.hypot(p[0]-before[0],p[2]-before[2])>.0003;a.graze=false;a.home=p.slice();return true
 }
 function airSweep(p,target,body){
  const E=MaxxiaEngine,fly={...body,mode:'flight'};
  if(E.navigationSegment(p,target,fly))return {p:target,hit:false};
  let lo=0,hi=1;for(let i=0;i<8;i++){const t=(lo+hi)/2,q=p.map((v,j)=>v+(target[j]-v)*t);if(E.navigationSegment(p,q,fly))lo=t;else hi=t}
  return {p:p.map((v,j)=>v+(target[j]-v)*lo),hit:true}
 }
 function control(f,r,yaw,run,jump,dt){
  const a=get(herd.rider);if(!a)return false;if(!s||s.loc!=='island'||!H.mountable(a)||distance(H.mountSeat(a),feet())>.55){detachForTravel();return false}if(!ready())return true;
  const E=MaxxiaEngine,b=H.mountedBody(a),p=H.MOUNTS[a.species];dt=Math.min(.1,Math.max(0,dt||0));if(!dt)return true;
  const command=H.ridingInput(f,r,yaw,a.yaw,rideSpeed,run,a.food,a.species,dt);a.yaw=command.yaw;rideSpeed=command.speed;
  const supported=E.navigationSegment(a.p,a.p,b);
  if(!supported&&!rideAir){rideAir=true;rideVy=0}
  if(jump&&!rideJumpHeld&&supported&&!rideAir&&a.food>.035){rideAir=true;rideVy=p.jump;a.food=Math.max(0,a.food-.025)}
  rideJumpHeld=jump;
  const previous=a.p.slice(),want=[a.p[0]+Math.cos(a.yaw)*rideSpeed*dt,a.p[1],a.p[2]+Math.sin(a.yaw)*rideSpeed*dt];
  if(rideAir){
   // Swept airborne travel: rising, falling, and landings cannot tunnel through voxels.
   rideVy=Math.max(-14,rideVy-19.6*dt);const vertical=()=>{const q=a.p.slice();q[1]+=rideVy*dt;const hit=airSweep(a.p,q,b);
    if(!relocateMounted(a,hit.p)){rideVy=0;return}
    if(hit.hit){if(rideVy<=0){rideAir=false;rideVy=0}else rideVy=0}
   };
   if(rideVy>0)vertical();
   const q=[want[0],a.p[1],want[2]],footCheck=[q[0],Math.min(previous[1],q[1]),q[2]];
   if(Math.abs(rideSpeed)>.015&&animalClear(a,q,b.radius)&&!waterAt(footCheck)&&!waterAt([footCheck[0],footCheck[1]-.8,footCheck[2]])){
    const hit=airSweep(a.p,q,b);if(!relocateMounted(a,hit.p)||hit.hit)rideSpeed=0
   }
   if(rideVy<=0&&rideAir)vertical();
  }else if(Math.abs(rideSpeed)>.015){
   // Existing native convex step and slope traversal. Carts retain their
   // physical hulls too; adjusted paths are rechecked against the ground.
   let q=animalClear(a,want,b.radius)?E.groundRoute(a.p,want,b):null;
   if(q&&!waterAt(q)){
    const adjusted=UT06.walk(a.p,q,b.radius,b.height,dt,Math.max(80,p.radius*260),'livestock:'+a.id,false);
    if(adjusted&&distance(q,adjusted)>.001)q=E.groundRoute(a.p,adjusted,b);
   }
   if(!q||waterAt(q)||!relocateMounted(a,q))rideSpeed=0;
  }
  a.moving=Math.hypot(a.p[0]-previous[0],a.p[2]-previous[2])>.0003||rideAir;a.graze=false;a.renderFrom=null;
  if(command.gallop&&a.moving)a.food=Math.max(0,a.food-dt*.0035);
  const player=E.position();if((!player.grounded||distance(H.mountSeat(a),player.feet)>.0001)&&!E.utLivestockSeat(H.mountSeat(a),true)){detachForTravel();return false}
  if(a.moving)stats.moves++;return true
 }
 function deed(item){
  const def=H.DEEDS[item.templateId],p=H.BY_KEY[def.species],hit=MaxxiaEngine.aimSurface('solid',4.6);
  if(!hit?.support||!Array.isArray(hit.position)){note('Aim at clear dry ground to receive your livestock.');return true}
  const a={species:p.key,age:p.mature},q=safePoint(hit.position[0],hit.position[1],hit.position[2],a,2);
  if(!q||herd.rows.size>=10000){note('Choose clear ground with enough room for the animal.');return true}
  const r=stage({type:'herdDeed',uid:item.uid});if(!r)return true;
  herd.add(p.key,def.sex,q,{yaw:MaxxiaEngine.position().yaw,food:.25});publish(r);return done('Received '+p.name+' · '+def.sex)
 }
 function feed(a,item){
  const p=H.BY_KEY[a.species];if(!H.accepts(p,item.templateId)){note(p.name+' does not eat that.');return true}
  if(a.owned&&a.food>.98&&(a.heat||!H.adult(a)||!p.breeds)){note(p.name+' is already well fed.');return true}
  const r=stage({type:'herdFeed',uid:item.uid,animal:a.id});if(!r)return true;
  const wild=!a.owned;H.feed(a);const prod=H.productFor(a);if(prod)a.product=Math.min(prod.period,a.product+prod.period*(LVTree.effective(s,'Animal Handling')*.001+LVPerks.cap('herd',.6)));if(wild)a.home=a.p.slice();a.last=null;publish(r);LV.used('Animal Handling',wild?3:1);
  return done(wild?'Tamed '+p.name+' · use a lead to move it':'Fed '+p.name+(H.adult(a)&&p.breeds?' · ready to mate with a fed partner':''))
 }
 function collect(a,item,kind){
  const p=H.readyProduct(a);
  if(!p||p.kind!==kind){note('No '+(kind==='wool'?'fleece':kind)+' ready · feed the animal and allow it to recover.');return true}
  const r=stage({type:'herdProduct',uid:item?.uid,animal:a.id});if(!r)return true;
  a.product=0;publish(r);LV.used('Animal Handling');return done(kind==='milk'?'Filled a pail of milk':kind==='wool'?'Sheared '+p.n+' fleece · coat will regrow':'Collected a farm egg')
 }
 function lead(a){
  if(!a.owned){note('Feed this wild animal first to tame it.');return true}
  if(led===a.id){led=null;a.home=a.p.slice();return done('Released the lead · this is its new home')}
  led=a.id;return done('Leading '+H.BY_KEY[a.species].name+' · move slowly; use lead again to release')
 }
 function butcher(a,item){
  const rewards=H.slaughterFor(a);if(!rewards){note('Only owned mature meat livestock can be harvested.');return true}
  const r=stage({type:'herdButcher',uid:item.uid,animal:a.id});if(!r)return true;
  if(led===a.id)led=null;herd.remove(a);publish(r);return done('Harvested '+H.BY_KEY[a.species].name+' for meat and useful materials')
 }
 function act(a,k,item,interaction=false){
  if(item?.templateId===H.LEAD)return lead(a);
  if(item?.templateId===H.SHEARS)return collect(a,item,'wool');
  if(k==='bucket')return collect(a,null,'milk');
  if(item?.templateId===H.KNIFE){if(!interaction){note('E harvest owned mature meat livestock with the butcher’s knife.');return true}return butcher(a,item)}
  if(item&&H.accepts(H.BY_KEY[a.species],item.templateId))return feed(a,item);
  if(item?.templateId===H.FEED)return feed(a,item);
  if(interaction){if(H.mountable(a)){mount(a);return true}if(H.readyProduct(a)?.kind==='egg')return collect(a,null,'egg');note(info(a));return true}
  return false
 }
 function tool(k,i){
  if(!ready())return false;const x=selected(k);
  if(x&&H.DEEDS[x.templateId])return deed(x);
  if(!herd.rows.size||!(k==='bucket'||x&&(x.templateId.startsWith(H.PREFIX)||H.SPECIES.some(p=>H.accepts(p,x.templateId)))))return false;
  const a=target();return a?act(a,k,x):false
 }
 function interact(){
  if(mounted())return dismount();
  if(!ready())return false;const b=MX.state(),k=b.slots[b.index],item=selected(k),a=target();
  if(a)return act(a,k,item,true);
  if(item&&H.DEEDS[item.templateId])return deed(item);return false
 }
 function info(a){
  const p=H.BY_KEY[a.species],adult=H.adult(a),prod=H.productFor(a),status=led===a.id?'Following on lead':a.owned?'Domesticated':'Wild · feed to tame',
   preg=a.pregnancy?' · '+(p.product==='egg'?'Incubating':'Expecting')+' '+Math.ceil(a.pregnancy.remaining*10)/10+'h':a.heat?' · Ready to breed':'';
  const how=prod?(H.readyProduct(a)?prod.kind==='milk'?'Empty bucket · E milk':prod.kind==='wool'?'Shears · E shear':'E collect egg':prod.kind+' regrowth '+Math.floor(a.product/prod.period*100)+'%'):'';
  return p.name+' · '+a.sex+' · '+(adult?'Adult':'Young '+Math.floor(a.age/p.mature*100)+'%')+'\n'+status+' · Feed '+Math.round(a.food*100)+'%'+preg+'\n'+(how?how+'\n':'')+'Select '+(p.form==='rabbit'?'vegetables':'suitable crops')+' or livestock feed · Lead to move'+(H.mountable(a)?'\nE ride (without husbandry tool)':'')
 }
 function hover(now){
  if(mounted()||!ready()||!$('vxDev').hidden||$('workDialog').open||!herd.rows.size){if(tip)tip.hidden=true;return}
  if(now-tipAt<120)return;tipAt=now;const a=target();if(!a){if(tip)tip.hidden=true;return}
  if(!tip){tip=document.createElement('div');tip.id='livestockTip';tip.className='farmWorldTip';tip.setAttribute('role','tooltip');document.body.append(tip)}
  tip.textContent=info(a);tip.hidden=false
 }
 function birth(a){
  if(!a.pregnancy||herd.rows.size>=10000||herd.near(a.p,6).length>=18)return false;
  const species=a.pregnancy.species,child={species,age:0},phase=H.hash(a.id+':'+herd.next)%8*Math.PI/4;
  for(let j=0;j<8;j++){const t=phase+j*Math.PI/4,q=safePoint(a.p[0]+Math.cos(t)*1.1,a.p[1],a.p[2]+Math.sin(t)*1.1,child,2,null);
   if(!q)continue;
   const b=herd.add(species,H.hash('sex:'+herd.next)%2?'female':'male',q,{home:a.home,age:0,food:.8,owned:true,yaw:t});
   a.pregnancy=null;stats.births++;return b}
  return false
 }
 function nativeWild(now){
  if(MaxxiaEngine.worldMode()!=='normal'||herd.wild.size>=50000||herd.rows.size>9950||now<wildAt)return;
  wildAt=now+.025;const p=feet(),cx=Math.floor(p[0]/32),cz=Math.floor(p[2]/32),offsets=[[0,0],[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  const [dx,dz]=offsets[wildCursor++%offsets.length],x=cx+dx,z=cz+dz,k=x+','+z;if(herd.wild.has(k))return;
  const seed=H.hash(MaxxiaEngine.worldSeed()+':herd:'+k);
  const tx=Math.floor(x/4),tz=Math.floor(z/4),chosen=H.hash(MaxxiaEngine.worldSeed()+':livestock:'+tx+','+tz)%16;if((x-tx*4)+4*(z-tz*4)!==chosen||seed%5===0){herd.wild.add(k);return}
  const nth=wildAttempts.get(k)??0,spot=H.hash(seed+':'+nth),px=x*32+6+spot%20+.5,pz=z*32+6+(spot>>>12)%20+.5,dist=Math.hypot(px-p[0],pz-p[2]);
  if(dist<8||dist>38){if(wildAttempts.size>256)wildAttempts.delete(wildAttempts.keys().next().value);wildAttempts.set(k,nth+1);return}
  if(wildAttempts.size>256)wildAttempts.delete(wildAttempts.keys().next().value);wildAttempts.set(k,nth+1);
  const region=MaxxiaEngine.imperialInfo(px,pz);if(!region||region.biome==='Open water'||!Number.isFinite(region.height))return;
  const regular=H.SPECIES.filter(q=>!q.province&&q.breeds),breed=(seed%5<3&&H.SPECIES.find(q=>q.province===region.name))||regular[seed%regular.length],dummy={species:breed.key,age:breed.mature};
  const home=safePoint(px,region.height+1.2,pz,dummy,6,null,true);if(!home)return;
  let mate=null;for(const [ax,az] of [[2.2,.6],[-2.2,-.6],[.6,2.2],[-.6,-2.2]]){mate=safePoint(px+ax,home[1]+.6,pz+az,dummy,3,null,true);if(mate)break}if(!mate)return;
  herd.add(breed.key,'female',home,{owned:false,food:.25,home,yaw:seed%628/100});herd.add(breed.key,'male',mate,{owned:false,food:.25,home:mate,yaw:seed%314/100});herd.wild.add(k);wildAttempts.delete(k)
 }
 function moveAnimal(a,dt,now){
  const p=H.BY_KEY[a.species],b=H.body(a),f=feet(),follow=led===a.id,
   phase=H.hash(a.id+':wander')%628/100;
  let yaw=a.yaw,speed=0;
  const playerDist=Math.hypot(f[0]-a.p[0],f[2]-a.p[2]),avoid=playerDist<b.radius+.36&&Math.abs(f[1]-a.p[1])<1.3;
  if(avoid){yaw=Math.atan2(a.p[2]-f[2],a.p[0]-f[0]);speed=.92}
  else if(follow){
   const d=Math.hypot(f[0]-a.p[0],f[2]-a.p[2]);if(d>30){led=null;a.home=a.p.slice();return}
   if(d>1.7){yaw=Math.atan2(f[2]-a.p[2],f[0]-a.p[0]);speed=Math.min(1.45,d*.8)}
  }else{
   const d=Math.hypot(a.p[0]-a.home[0],a.p[2]-a.home[2]),period=now*12+phase;
   if(d>3.6)yaw=Math.atan2(a.home[2]-a.p[2],a.home[0]-a.p[0]);
   else yaw=phase+Math.floor(period/2)*1.83+Math.sin(period*.5)*.2;
   if(d>3.6||Math.sin(period*1.7)>.12)speed=p.form==='rabbit'?.78:['chicken','duck'].includes(p.form)?.57:.44
  }
  a.moving=false;a.graze=!speed&&Math.sin(now*25+phase)>-.1;a.yaw=yaw;
  if(speed){
   const amount=speed*Math.min(.5,dt),to=[a.p[0]+Math.cos(yaw)*amount,a.p[1],a.p[2]+Math.sin(yaw)*amount];
   if(!collides(to,b.radius,a,!avoid)){
    const q=MaxxiaEngine.groundRoute(a.p,to,b);
    if(q&&!MaxxiaAgriculture.waterId(MaxxiaEngine.mxRead(q.map(Math.floor)))){a.renderFrom=a.p.slice();a.renderAt=performance.now();herd.move(a,q);a.moving=true;a.graze=false;stats.moves++;return}
   }
  }
  // If a floor was removed, fall along a native collision sweep rather than
  // float indefinitely. A blocked destination never teleports the animal.
  if(!MaxxiaEngine.navigationSegment(a.p,a.p,b)){
   const below=MaxxiaEngine.floorSurface([a.p[0],a.p[1]+.1,a.p[2]],5);
   if(below?.support&&below.position[1]<a.p[1]-.04){const q=[a.p[0],Math.max(below.position[1],a.p[1]-.5),a.p[2]];if(MaxxiaEngine.navigationSegment(a.p,q,{...b,mode:'flight'}))herd.move(a,q)}
  }
 }
 function tick(dt,force=false){
  if(!ready())return;elapsed+=dt;if(!force&&elapsed<.25)return;const step=Math.min(.5,Math.max(.25,elapsed));elapsed=0;
  const now=time();nativeWild(now);const p=feet(),local=herd.near(p,35).sort((a,b)=>distance(a.p,p)-distance(b.p,p)),seen=new Set(local.map(a=>a.id));
  for(const id of active)if(!seen.has(id)){const a=get(id);if(a)a.last=null}active=seen;stats.active=local.length;
  for(const a of local){if(H.sample(a,now)&&a.id!==herd.rider)birth(a);if(a.id!==herd.rider&&a.sex==='female'&&a.heat&&!a.pregnancy){for(const b of herd.near(a.p,4))if(H.canBreed(a,b)&&MaxxiaEngine.navigationSegment(a.p,b.p,H.body(a))){H.fertilize(a,b);break}}}
  if(!local.length)return;const lead=get(led);if(lead&&lead.id!==herd.rider&&seen.has(led))moveAnimal(lead,step,now);
  const start=cursor%local.length,n=Math.min(local.length,20);cursor=(start+n)%local.length;
  for(let j=0;j<n;j++){const a=local[(start+j)%local.length];if(a!==lead&&a.id!==herd.rider)moveAnimal(a,step,now)}
 }
 function bodies(x,z,r){
  if(!s||s.loc!=='island'||!herd.rows.size)return [];
  return herd.near([x,feet()[1],z],r+8).filter(a=>Math.hypot(a.p[0]-x,a.p[2]-z)<r+1).map(a=>{const riding=a.id===herd.rider,b=riding?H.mountedBody(a):H.body(a),p=H.BY_KEY[a.species];return {id:'livestock:'+a.id,group:'livestock',x:a.p[0],y:a.p[1],z:a.p[2],radius:b.radius,height:b.height,mass:Math.max(4,Math.min(350,p.height*p.length*p.width*120*H.scale(a)**3))+(riding?70+invWeight('bag')/1000:0)}})
 }
 function railPush(id,dx,dz){
  const a=get(String(id).split(':').at(-1));if(!a||!Number.isFinite(dx)||!Number.isFinite(dz)||Math.hypot(dx,dz)>.36)return null;
  const riding=a.id===herd.rider,b=riding?H.mountedBody(a):H.body(a),to=[a.p[0]+dx,a.p[1],a.p[2]+dz];if(collides(to,b.radius,a,!riding))return null;
  const q=MaxxiaEngine.groundRoute(a.p,to,b);if(!q)return null;if(riding){if(!relocateMounted(a,q))return null;return q}a.renderFrom=a.p.slice();a.renderAt=performance.now();herd.move(a,q);return q
 }
 function groundProducts(){
  const E=globalThis.MaxxiaEquipment;if(!E||!s||s.loc!=='island')return;
  for(const a of herd.near(feet(),22)){
   if(H.readyProduct(a)?.kind!=='egg'&&!a.pregnancy||H.BY_KEY[a.species].product!=='egg')continue;
   const p=[a.p[0]-.32*Math.cos(a.yaw),a.p[1]+.015,a.p[2]-.32*Math.sin(a.yaw)];
   E.offerWorld({templateId:H.EGG},p,null,'livestock-egg:'+a.id)
  }
 }
 function render(drawing){
  if(!s||s.loc!=='island'||!herd.rows.size)return;const p=feet(),t=performance.now(),rows=[];let tris=0;
  const local=herd.near(p,42).sort((a,b)=>distance(a.p,p)-distance(b.p,p)).slice(0,48);
  for(const a of local){const dist=distance(a.p,p),phase=Math.floor(t/(a.id===herd.rider&&Math.abs(rideSpeed)>4?70:dist>20?400:125)+a.id)%8,V=MaxxiaLivestockPose(a,a.moving?(dist>20?phase-phase%4:phase):0,a.moving,!!a.graze,dist<=20);
   if(!V||tris+V.length/24>48000)continue;
   tris+=V.length/24;const rel=a.renderFrom&&a.renderAt?Math.max(0,Math.min(1,(t-a.renderAt)/220)):1,position=rel<1?a.p.map((v,i)=>a.renderFrom[i]+(v-a.renderFrom[i])*rel):a.p;
   rows.push({vertices:V,p:position,yaw:a.yaw,tint:[1,1,1]})
  }
  stats.rendered=rows.length;stats.triangles=tris;
  if(rows.length&&canRpgActorPoses(gl,drawing)){const r=drawRpgActorPoses(gl,drawing,rows);drawing.stats.rpgLivestockDraws=r.draws;drawing.stats.rpgLivestockBytes=r.poseBytes+r.instanceBytes;drawing.stats.rpgLivestockRigs=rows.length}
  else if(rows.length){const v=new Float32Array(rows.reduce((n,q)=>n+q.vertices.length,0));let o=0;for(const q of rows){v.set(q.vertices,o);const c=Math.cos(q.yaw),s0=Math.sin(q.yaw);for(let i=o;i<o+q.vertices.length;i+=8){const x=v[i],z=v[i+2];v[i]=q.p[0]+x*c-z*s0;v[i+1]+=q.p[1];v[i+2]=q.p[2]+x*s0+z*c}o+=q.vertices.length}bindRpgLegacy(gl,drawing,drawing.spriteBuffer);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);gl.uniform1i(drawing.uniform.textured,0);gl.disable(gl.BLEND);gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,0,v.length/8)}
 }
 function cabinets(){const [x,y,z]=origin;return [0,1,2,3].map((i)=>({p:[x+3+i*8,y,z+1],items:[...H.SPECIES.slice(i*6,i*6+6).flatMap(p=>['female','male'].map(sex=>[H.deed(p.key,sex),2])),...(i===0?[[H.FEED,64],[H.LEAD,4],[H.SHEARS,4],[H.KNIFE,2]]:[])]}))}
 function stock(){
  if(herd.stocked)return true;const defs=cabinets().map(({p,items})=>[UT.network().get(p),{},null,items]);if(defs.some(d=>!d[0]||d[0].kind!=='storage')||!UT04.seedDemo(defs))return false;
  herd.stocked=true;checkpoint();return true
 }
 // Farm machines use the same resident identities and reproduction state.
 function automationAnimals(machine){
  if(!s||s.loc!=='island'||MaxxiaEngine.structureBusy())return [];
  const F=MaxxiaAgriculture,center=F.frontCenter(machine.p,machine.dir,2.3),d=MaxxiaAetherstone.DIRS[machine.dir];
  if(!center||!d)return [];
  const from=[machine.p[0]+.5+d[0]*.55,machine.p[1]+.55,machine.p[2]+.5+d[2]*.55];
  return herd.near(center,4.5).filter(a=>a.owned&&a.id!==herd.rider&&a.id!==led&&Math.abs(a.p[1]-machine.p[1])<1.1&&((a.p[0]-from[0])*d[0]+(a.p[2]-from[2])*d[2])>0&&MaxxiaEngine.ray(from,[a.p[0],a.p[1]+H.body(a).height*.5,a.p[2]])).sort((a,b)=>distance(a.p,center)-distance(b.p,center)||a.id-b.id)
 }
 function autoFeed(machine,items){
  for(const a of automationAnimals(machine)){
   const p=H.BY_KEY[a.species],item=items.find(x=>H.accepts(p,x.id));
   if(!item||a.food>=.75&&(!H.adult(a)||!p.breeds||a.heat||a.cooldown>0||a.pregnancy))continue;
   return {consume:[[item.ref,1]],apply:()=>{H.feed(a);a.last=null;return true}}
  }return null
 }
 function autoCollect(machine,items,buckets){
  for(const a of automationAnimals(machine)){
   const p=H.BY_KEY[a.species];
   // Convert a single actual poultry pregnancy to a fertilized egg instance.
   // Cancelling that brood prevents simultaneous natural and incubator birth.
   if(p.product==='egg'&&a.pregnancy&&H.FERTILE_EGGS[H.fertileEgg(a.pregnancy.species)]){
    const id=H.fertileEgg(a.pregnancy.species);return {rewards:[[id,1]],apply:()=>{a.pregnancy=null;return true}}
   }
   const prod=H.readyProduct(a);if(!prod||prod.kind==='milk'&&!buckets||prod.kind==='wool'&&!items.some(x=>x.id===H.SHEARS))continue;
   return {consume:prod.kind==='milk'?[['m:bucket',1]]:[],rewards:[[prod.id,prod.n]],apply:()=>{a.product=0;return true}}
  }return null
 }
 function autoHatch(machine,egg){
  const def=H.FERTILE_EGGS[egg];if(!def||herd.rows.size>=10000)return null;
  const F=MaxxiaAgriculture,center=F.frontCenter(machine.p,machine.dir,1.6),d=MaxxiaAetherstone.DIRS[machine.dir],child={species:def.species,age:0};
  if(!center||herd.near(center,6).length>=18)return null;
  for(const n of [1.2,2,2.7])for(const side of [0,-.75,.75]){
   const q=F.frontCenter(machine.p,machine.dir,n);q[0]+=d[2]*side;q[2]-=d[0]*side;
   const p=safePoint(q[0],q[1],q[2],child,2);if(!p||!MaxxiaEngine.ray([machine.p[0]+.5+d[0]*.55,machine.p[1]+.38,machine.p[2]+.5+d[2]*.55],[p[0],p[1]+.3,p[2]]))continue;
   return {apply:()=>{herd.add(def.species,H.hash('incubator:'+herd.next)%2?'female':'male',p,{home:p,age:0,food:.8,owned:true,yaw:Math.atan2(d[2],d[0])});stats.births++;return true}}
  }return null
 }
 function install(){
  if(herd.lab)return true;if(MaxxiaEngine.worldMode()!=='demo'||!AG.installAqua())return false;
  const [X,Y,Z]=origin,writes=new Map(),records=[],A=MaxxiaAetherstone,net=UT.network(),staged=new A.Network(net.save()),devices=[],used=new Set(),read=p=>MaxxiaEngine.mxRead(p);
  const block=(x,y,z,id)=>{const p=[X+x,Y+y,Z+z];writes.set(p.join(','),[...p,id])};
  const device=(x,y,z,kind,cfg={})=>{const p=[X+x,Y+y,Z+z],k=p.join(',');if(used.has(k))return;used.add(k);const c={dir:2,mount:5,...cfg};staged.place(p,kind,c,read);devices.push({p,kind,c});for(const row of A.markersOf({p,kind,value:0,...c}))writes.set(row.slice(0,3).join(','),row)};
  for(let x=-3;x<=40;x++)for(let z=-3;z<=30;z++){block(x,-2,z,11);block(x,-1,z,15)}
  for(let x=3;x<=7;x++)for(let z=-7;z<=-4;z++)block(x,-1,z,15);
  for(const [i,{p}] of cabinets().entries()){device(p[0]-X,0,1,'storage');device(p[0]-X,0,-1,'sign',{text:['COMMON LIVESTOCK','PACK & FOWL STOCK','PROVINCIAL BREEDS I','PROVINCIAL BREEDS II'][i]})}
  // 12 pens, each with two breeding species. 1.5m native fences and swing gates.
  for(let i=0;i<12;i++){
   const x=1+(i%4)*10,z=4+Math.floor(i/4)*9;
   for(let a=x;a<=x+8;a++)for(let b=z;b<=z+7;b++)block(a,-1,b,1);
   for(let a=x;a<=x+8;a++){device(a,0,z,a===x+4?'fencegate':'fence',{dir:2});device(a,0,z+7,'fence')}
   for(let b=z+1;b<z+7;b++){device(x,0,b,'fence');device(x+8,0,b,'fence')}
   const names=[];
   for(let j=0;j<2;j++){const q=H.SPECIES[i*2+j];names.push(q.name);const ax=x+2+j*4;
    for(const [k,sex] of ['female','male'].entries())records.push({species:q.key,sex,p:[X+ax+.5,Y,Z+z+2.0+k*3.2],home:[X+ax+.5,Y,Z+z+3.5],food:.3,product:(sex==='female'||q.product==='wool')?q.period:0,yaw:j*Math.PI,age:q.mature});
   }
   device(x+2,0,z-1,'sign',{text:names.join('\n')});
  }
  for(const row of writes.values())if(read(row.slice(0,3))!==0){note('Livestock ranch court occupied; existing edits preserved.');return false}
  if(MX.write([...writes.values()])===false)return false;
  for(const {p,kind,c} of devices)net.place(p,kind,c,read);for(const a of records)herd.add(a.species,a.sex,a.p,a);
  herd.lab=true;checkpoint();return true
 }
 function visit(){
  if(!install()||grip||mi20ActiveKind())return false;stock();
  const [x,y,z]=origin;cancelArsenal(true);resetMovementSample();MaxxiaEngine.relocate([x+5.5,y,z+5.2],Math.PI/2,-.14);syncVoxelPlayer();meResolveSpawn();play();checkpoint();chapter('Livestock ranch','Feed, tame, breed, milk, shear and gather eggs · twelve native pens');return true
 }
 document.addEventListener('maxxia-modechange',()=>{if(tip)tip.hidden=true;tipAt=0});
 return {origin,autoFeed,autoCollect,autoHatch,mounted,mount,dismount,detachForTravel,control,ridingHint,rideState:()=>({id:herd.rider,speed:rideSpeed,vertical:rideVy,airborne:rideAir}),lab:()=>herd.lab,visit,install,stock,reset,restore,save:()=>herd.save(),get,near:(p,r)=>herd.near(p,r),bodies,railPush,groundProducts,target,tool,interact,tick,render,hover,info,stats:()=>({...stats,animals:herd.rows.size,led,rider:herd.rider,rideSpeed}),state:()=>herd};
})();
globalThis.MaxxiaLivestockMountActive=()=>AH.mounted();
