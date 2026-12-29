let damage;
function initDamage(scene,st,data){
 const d=new MaxxiaDamage.Damage(data);
 if(data!==undefined)return d;
 for(const [key,x,y,z,mode] of [['chest',1200,5,1228.5,'directional'],['book',1200,5.55,1228.5,'horizontal'],['table',1197.35,5,1228.5,'composite'],['barrel',1202.2,5,1228.5,'mesh'],['lantern',1203.55,5,1228.5,'animated']]){
  const o=scene.spawn(key,x,y,z);scene.transform(o.seq,o.position,[0,0,0],mode);
  if(key==='chest'){
   const k=MaxxiaSupport.storeId('wo:prop:'+o.source);
   MaxxiaItemCore.addInventory(st,k,'world07',60000,'player');
   MaxxiaItemCore.issue(CAT,st,k,'MX-D-tonic',{owner:'player',quantity:2});
  }
 }
 st.revision++;MI.validate(CAT,st);
 return d;
}
function nearSalvage(){return s?.loc==='island'&&Math.hypot(s.x-1200,s.y-1228.5)<6}
function visitSalvage(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1200,5,1226.65],Math.PI/2,-.62);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('Shift + F · Inspect and salvage     Shift + K · Strike     J · Return');
}
function wearLabel(o){
 const p=MaxxiaDamage.profile(o);
 return p?' · '+damage.left(o,p)+'/'+p.max+' · Shift + F':'';
}
function breakWorld(o,p,careful){
 const st=MI.clone(s.inventoryState),[x,y,z]=o.position;
 const count=MaxxiaDamage.yieldCount(p,careful,damage.left(o,p));
 const bins=MaxxiaSupport.stores(o.template,o.id);
 const contents=bins.flatMap(b=>st.inventories[b.key]?.instanceIds||[]);

 if(o.kind==='item'){
  const v=st.inventories[o.holder];
  if(!v?.instanceIds.includes(o.source)||!dressing.links.has(o.source))throw Error('Missing scenery item');
  v.instanceIds=v.instanceIds.filter(k=>k!==o.source);v.revision++;
  if(!v.instanceIds.length){delete st.inventories[o.holder];st.piles=st.piles.filter(q=>q.inventoryId!==o.holder)}
  delete st.instances[o.source];
 }
 for(const b of bins)delete st.inventories[b.key];
 // Separate piles preserve each UID, including child stores on nested bags.
 function drop(uid,i){
  const id='pile:'+st.nextPile++,angle=i*2.4;
  MaxxiaItemCore.addInventory(st,id,'pile',null,'player');
  if(uid)st.inventories[id].instanceIds.push(uid);
  else uid=MaxxiaItemCore.issue(CAT,st,id,p.part,{owner:'player'});
  const dx=i?Math.cos(angle)*.53:0,dz=i?Math.sin(angle)*.53:0;
  const safe=Math.max(Math.abs(x+dx-1200),Math.abs(z+dz-1200))<32.9&&MaxxiaEngine.ray([x,y+.24,z],[x+dx,y+.24,z+dz],o.id);
  st.piles.push({inventoryId:id,mapId:'island',x:safe?x+dx:x,z:safe?z+dz:z,height:Math.min(32,y+.08),pose:null,mode:'billboard'});

 }
 contents.forEach(drop);
 for(let i=0;i<count;i++)drop(null,contents.length+i);
 st.revision++;mi18Cleanup(CAT,st);MI.validate(CAT,st);
 if(o.kind==='prop'){
  if(!meScene.remove(o.seq))throw Error('Missing scenery');
  dressing.weaves.delete(o.seq);dressing.loose.delete(o.seq);dressing.hung.delete(o.seq);dressing.hearths.delete(o.seq);dressing.dark.delete(o.seq);
 }else{dressing.links.delete(o.source);itemPoses.rows.delete(o.source)}
 damage.rows.delete(o.id);
 if(grip?.id===o.id)grip=null;
 if(motionWorld.trials.includes(o.id)){motionWorld.trials=[];motionCourse=false}
 s.inventoryState=st;spatialInvalidateInventory();meLastProps=-1;meRefresh();
 if(selectedPileId===o.holder)selectedPileId=null;
 cue('confirm');checkpoint();
 note(o.name+(careful?' dismantled':' broken')+' · '+(count?count+' × '+CAT.templates[p.part].displayName:'no usable salvage')+(contents.length?' · '+contents.length+(contents.length===1?' stack released':' stacks released'):''));
}
function damageObject(id,n,careful=false){
 const o=meObjects.get(id),p=MaxxiaDamage.profile(o);
 if(o?.acVehicle)return Capsule.damageVehicle(o.source,n,'Object damage');
 if(!p||o?.kind==='item'&&(globalThis.MaxxiaCapsules?.profile(s.inventoryState.instances[o.source])||s.inventoryState.instances[o.source]?.boundQuestId||globalThis.MaxxiaFieldCarry?.desc(s.inventoryState.instances[o.source])||mi20Def(CAT,s.inventoryState.instances[o.source])?.kind==='credit'))return;
 const left=damage.left(o,p)-n;
 const [x,y,z]=o.position;
 MC10.debris([x,y+Math.min(.8,o.size[1]*.75),z],p.material==='brass'?'spark':'dust',careful?'Salvaged':left<=0?'Broken':'−'+n);
 if(careful||left<=0){breakWorld(o,p,careful);return}
 damage.rows.set(o.id,p.max-left);checkpoint();note(o.name+' · '+left+' / '+p.max+' integrity');
}
function salvageAim(direct=false){
 meIndex();
 const hit=MaxxiaEngine.aimSurface('selectable',2.75),o=meObjects.get(hit?.objectId),p=MaxxiaDamage.profile(o);
 if(!p&&hit?.kind==='voxel'){
  try{return direct?strikeBlock(hit):masonryPanel(hit)}catch(err){note(err.message);return}
 }
 if(!p){note('Aim at movable scenery or furniture within reach.');return}
 const left=damage.left(o,p);
 function act(careful){
  const cost=careful ? .9 : .38;
  if(!actionAllowed(cost))return;
  if(meObjects.get(MaxxiaEngine.aimSurface('selectable',2.75)?.objectId)?.id!==o.id)return;
  play();spendPhysical(cost);
  damageObject(o.id,Math.max(6,Math.round(9+strengthNow().effective*.25)),careful);
 }
 if(direct){act(false);return}
 const part=CAT.templates[p.part].displayName;
 const st=s.inventoryState;
 const uid=st.inventories.bag.instanceIds.find(k=>st.instances[k].templateId===p.part&&!st.instances[k].stolen&&!st.instances[k].boundQuestId);
 function repair(){
  if(!uid||left>=p.max||s.inventoryState!==st||!actionAllowed(.25)||MaxxiaEngine.aimSurface('selectable',2.75)?.objectId!==o.id)return;
  const result=MI.transact(CAT,st,{type:'patchScenery',uid,part:p.part,expectedRevision:st.revision});
  if(!result.ok){note(result.error);return}
  s.inventoryState=result.state;spatialInvalidateInventory();spendPhysical(.25);
  const restored=Math.min(p.max,left+Math.ceil(p.max*.5));
  if(restored===p.max)damage.rows.delete(o.id);else damage.rows.set(o.id,p.max-restored);
  meRefresh();updateHUD();play();checkpoint();note('Repaired · '+restored+' / '+p.max);
 }
 windowUI('objects',esc(o.name)+' · Workshop',()=>'<p>'+esc(p.material)+' · '+massLabel(p.kg)+' empty · '+left+' / '+p.max+' integrity</p>'+
 '<progress style="width:100%;accent-color:#c99449" max="'+p.max+'" value="'+left+'"></progress>'+
 '<p>Careful salvage · '+MaxxiaDamage.yieldCount(p,true,left)+' × '+esc(part)+'<br>Breakage · '+MaxxiaDamage.yieldCount(p,false,left)+' × '+esc(part)+'</p>'+
 '<p>Dismantling destroys this object. Contents spill onto the ground and unsupported objects fall. Hard impacts can also break scenery.</p>'+
 button('Strike',()=>act(false))+' '+button('Dismantle',()=>act(true))+' '+button('Repair · 1 × '+esc(part),repair,!uid||left===p.max)+' '+back());
}
function processImpacts(events){
 for(const [id,n] of events){
  const r=thermalWorld?.rows.get(id);
  damageObject(id,r&&MaxxiaThermal.phase(r)==='frost'?Math.ceil(n*1.5):n);
 }
}

// Fire is bound to block state or persistent object ID. Roll back to cold
// when a target is replaced, packed or removed from the simulation.
let fireWorld;
function fireTarget(id){
 const p=MaxxiaFire.cell(id);
 if(p)return MaxxiaEngine.fireCell(p);
 const o=meObjects.get(id),profile=MaxxiaDamage.profile(o);
 if(!profile||!MaxxiaFire.fuel(profile.material))return null;
 const [x,y,z]=o.position,size=Math.max(.2,Math.min(1.4,o.size?.[1]||.6));
 return {id:o.id,material:profile.material,position:[x,y+size*.5,z],tag:o.sceneryType||o.template||profile.material,size,water:MaxxiaEngine.fireWater([x,y+.05,z])};
}
function* fireNear(t){
 const cell=MaxxiaFire.cell(t.id),p=cell||t.position.map(Math.floor);
 for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
  const n=fireTarget(MaxxiaFire.key(p.map((v,i)=>v+d[i])));
  if(n&&(cell||MaxxiaFire.distance(n.position,t.position)<1.05))yield n;
 }
 const [x,y,z]=t.position;
 for(const o of meGrid.box('island',[x-1.5,y-2,z-1.5],[x+1.5,y+1.5,z+1.5])){
  if(o.id===t.id||!MaxxiaDamage.profile(o))continue;
  const n=fireTarget(o.id);
  if(n&&MaxxiaFire.distance(n.position,t.position)<(cell?1.24:1.02)){
   const start=t.position.map((v,i)=>cell?v+(n.position[i]-v)*.6:v);
   if(MaxxiaEngine.ray(start,n.position,t.id))yield n;
  }
 }
}
function fireEffects(active,spent){
 const e=MaxxiaEngine,feet=e.position().feet;
 let hot=false;
 for(const t of active){
  const source=thermalTarget(t.id);
  if(source){
   thermalWorld.pulse(source,42);
   const p=MaxxiaFire.cell(t.id);
   if(p)for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]){
    const id=MaxxiaFire.key([p[0]+dx,p[1]+dy,p[2]+dz]);
    if(!MaxxiaFire.cell(id))continue;
    const n=thermalTarget(id);if(n&&!MaxxiaFire.fuel(n.material))thermalWorld.pulse(n,6);
   }
  }
  const [x,y,z]=t.position;
  if(Math.hypot(x-feet[0],z-feet[2])<1.02&&y>=feet[1]-.6&&y<feet[1]+1.8)hot=true;
  if(!MaxxiaFire.cell(t.id)){
   const o=meObjects.get(t.id),profile=MaxxiaDamage.profile(o),r=fireWorld.rows.get(t.id);
   if(profile&&r){
    const wear=Math.floor((1-r.left/r.total)*profile.max);
    if(wear>0)damage.rows.set(t.id,Math.max(wear,profile.max-damage.left(o,profile)));
   }
  }
 }
 if(hot&&s.hp>0){s.hp=Math.max(0,s.hp-1);damageUntil=performance.now()+230;note('Burning · Move away or use Shift + F8')}
 if(spent.length){
  e.consumeFire(spent);
  for(const t of spent)if(!MaxxiaFire.cell(t.id))damageObject(t.id,9999);
  checkpoint();
 }
}
function tickFire(dt){
 if(s.loc==='island'&&dressing?.hearths.size)for(const [seq,t] of dressing.hearths){
  if(t<=dt)dressing.hearths.delete(seq);else dressing.hearths.set(seq,t-dt);
 }
 if(!fireWorld?.rows.size||s.loc!=='island')return;
 fireWorld.advance(dt,{get:fireTarget,near:fireNear,effects:fireEffects});
}
function aimFire(douse){
 meIndex();
 const e=MaxxiaEngine,h=e.aimSurface('solid',6);
 if(!h)return note('Aim at a nearby object or surface.');
 try{
  const t=h.objectId||h.kind==='voxel'?fireTarget(h.objectId||MaxxiaFire.key(h.cell)):null;
  if(douse){
   const count=waterBurst(h.position,t);
   note(count?'Doused · '+count+' wet targets':'No nearby fuel.');
  }else{
   fireWorld.light(t);note('Lit · '+t.material+'     Shift + F8 · Water');
  }
  checkpoint();
 }catch(err){note(err.message)}
}
function waterBurst(p,center=null){
 const wet=new Set();
 for(const id of [...thermalWorld.rows.keys()]){
  const t=thermalTarget(id);
  if(t&&MaxxiaFire.distance(t.position,p)<2.35){thermalPulse(id,0,true);wet.add(id)}
 }
 if(center&&fireWorld.soak(center))wet.add(center.id);
 for(const id of fireWorld.rows.keys()){
  const t=fireTarget(id);
  if(t&&MaxxiaFire.distance(t.position,p)<2.35&&fireWorld.soak(t))wet.add(id);
 }
 return wet.size;
}
function firePanel(){
 const e=MaxxiaEngine;
 function act(what){
  try{
   const center=[1173,5,1185];
   if(what==='water'){
    for(const [x,y,z] of MaxxiaFire.bed)fireWorld.soak(e.fireCell([x,y,z]));
    waterBurst([1173.5,5.5,1185.5]);
   }else{
    if(what==='reset'){
     if(MaxxiaFire.bed.some(([x,y,z])=>fireWorld.rows.get(MaxxiaFire.key([x,y,z]))?.lit))throw Error('Extinguish the court before resetting.');
    }
    if(!e.burnCourtReady()||what==='reset')e.buildBurnCourt();
    if(what==='light'&&!e.fireCell(center))throw Error('Thatch consumed. Douse then reset the court.');
    if(what==='reset')for(const [x,y,z] of MaxxiaFire.bed)fireWorld.rows.delete(MaxxiaFire.key([x,y,z]));
    if(what==='light')fireWorld.light(e.fireCell(center));
   }
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate([1173.5,5,1181.2],Math.PI/2,-.24);syncVoxelPlayer();meResolveSpawn();play();checkpoint();note('F8 · Ignite     Shift + F8 · Water     J · Return');
  }catch(err){$('burnStatus').textContent=err.message}
 }
 const live=[...fireWorld.rows.values()].filter(r=>r.lit).length;
 const strip=MaxxiaFire.bed.map(([x,y,z,id])=>{
  const r=fireWorld.rows.get(MaxxiaFire.key([x,y,z])),stage=r?MaxxiaFire.stage(r):id===7?'barrier':e.burnCourtReady()&&!e.fireCell([x,y,z])?'spent':'ready';
  const colour=({burning:'#ed7530',wet:'#67b8cf',warming:'#d7ab56',embers:'#c15839',charred:'#91756a',barrier:'#bdb399',spent:'#554638'})[stage]||'#806340';
  return '<div style="background:#211d18;padding:6px 3px;border:1px solid #796341;font-size:14px;min-width:62px">'+({13:'Timber',14:'Planks',17:'Thatch',7:'Stone'})[id]+'<div style="height:7px;background:#100e0b;margin:6px 0"><div style="height:100%;background:'+colour+';width:'+(r?100*r.left/r.total:stage==='spent'?0:100)+'%"></div></div>'+stage+'</div>';
 }).join('');
 windowUI('objects','Burn court · Fire',()=>'<div style="display:flex;justify-content:center;flex-wrap:wrap;text-align:center">'+strip+'</div><p>Fuel remaining · The limestone block separates the last bundle.</p><p>F8 lights the target. Shift + F8 throws water. Wet fuel must dry before it can burn again.</p><p>Fire damages nearby players and consumes materials. Save before experimenting.</p><p id="burnStatus">'+live+' active fires in the grounds</p>'+button('Visit court',()=>act('visit'))+button('Light thatch',()=>act('light'))+button('Douse court',()=>act('water'))+button('Reset court',()=>act('reset'))+button('Back to yard',()=>geometryHall()));
}
function fireLights(){
 const list=MX.lights();if(list.length>=4)return list;Runes.lights(list);if(list.length>=4)return list;
 for(const [o,d] of hearthPoints14()){
  list.push([...MaxxiaFurniture.world(o,0,d.hearth[1]+.18,d.depth/2),3.1+.14*Math.sin(performance.now()*.015)]);
  if(list.length===4)return list;
 }
 if(!fireWorld?.rows.size||!s||s.loc!=='island')return list;
 for(const r of fireWorld.rows.values())if(r.lit){
  const t=fireTarget(r.id);
  if(t&&Math.hypot(t.position[0]-s.x,t.position[2]-s.y)<15)
   list.push([...t.position,3.8+.25*Math.sin(performance.now()*.018+t.position[0])]);
  if(list.length>=4)break;
 }
 return list;
}
function drawFire(ms,emit){
 flames14(ms,emit);
 drawArc(emit);drawThermal(ms,emit);
 for(const r of fireWorld.rows.values()){
  if(!r.lit&&!r.wet)continue;
  const t=fireTarget(r.id);if(!t||t.tag!==r.tag)continue;
  const [x,y,z]=t.position,d=Math.hypot(x-s.x,z-s.y);
  if(d>38)continue;
  const w=t.size,a=Math.atan2(s.y-z,s.x-x),seed=x*2.7+z*1.45;
  const top=y+w*.5;
  if(r.wet){
   const age=MaxxiaFire.fuel(t.material).wet-r.wet;
   if(age<6){
    emit('meSteam',x,top+age*.13,z,w+.5,w+.52);
    emit('meDrop',x,top+.38-age*.14,z,w+.7,.94);
   }
   continue;
  }
  if(r.left<=6){emit('meCoal',x,top-.04,z,w,.4);continue}
  for(let i=-1;i<=1;i++){
   const offset=i*w*.29,q=ms*.011+seed+i*2.4;
   const h=(i?.91:1.27)*(.89+.13*Math.sin(q))*Math.max(.46,w);
   emit('meBurn'+((Math.floor(q)+80)&7),x-Math.sin(a)*offset,top-.13*w,z+Math.cos(a)*offset,w*.82,h);
  }
  for(let j=0;j<3;j++){
   const phase=(ms*.00051+seed+j/3)%1;
   emit('meSmoke',x+.35*phase+.1*Math.sin(seed+phase*7),top+w*.74+phase*1.92,z+.1*Math.cos(seed+phase*4),.27+phase*.72,.35+.64*phase);
  }
 }
}

let thermalWorld;
const sampleKeys43=[1172,1174,1176].map(x=>MaxxiaFire.key([x,5,1179]));
function thermalTarget(id){
 const p=MaxxiaFire.cell(id);
 let t;
 if(p)t=MaxxiaEngine.thermalCell(p);
 else{
  const o=meObjects.get(id);
  if(!o||o.location!=='ground'||!o.material||!o.id.startsWith('wo:'))return null;
  const [x,y,z]=o.position,size=Math.min(1.4,o.size?.[1]||.6);
  t={id,tag:String(o.sceneryType||o.template||o.material),material:o.material,position:[x,y+size/2,z],size,water:!!motionOf(o)?.fluid};
 }
 if(t)t.lit=!!fireWorld.rows.get(id)?.lit;
 return t;
}
function thermalReact(t,r,action){
 const p=MaxxiaFire.cell(t.id),f=fireWorld.rows.get(t.id);
 if(action==='melt'||action==='freeze'||action==='crack'){
  if(p&&action==='crack'&&MaxxiaStructure.inside(p)&&p[1]>=5&&!MaxxiaEngine.structureBusy()){
   const b=MaxxiaEngine.structureRead(p);
   if(b.material==='glass'&&b.shape==='cube'&&String(b.id)===t.tag){
    try{strikeBlock({cell:p,id:b.id,normal:[0,1,0],position:t.position},false,500);return 'Shattered'}
    catch(err){note(err.message);return 'Cooled'}
   }
  }
  if(p&&MaxxiaEngine.thermalEdit(p,action,t.tag)){
   thermalWorld.rows.delete(t.id);motionWorld.terrainChanged();
   MC10.debris(t.position,'dust',action==='crack'?'Shattered':action==='freeze'?'Frozen':'Melted');
  }else if(!p&&action==='crack'){
   const profile=MaxxiaDamage.profile(meObjects.get(t.id));
   if(profile){thermalWorld.rows.delete(t.id);damageObject(t.id,profile.max)}else return 'Cooled'
  }else {thermalWorld.rows.delete(t.id);return 'Blocked · check clearance or block shape'}
 }else if(f?.lit&&r.temp<=0){
  f.lit=false;f.heat=0;return 'Extinguished';
 }else if(action==='ignite'&&!f?.lit){
  const fuel=fireTarget(t.id);
  if(fuel&&!fuel.water&&!f?.wet){try{fireWorld.light(fuel)}catch{return 'Hot'}}
 }
 return action;
}
function thermalPulse(id,energy,water=false){
 const t=thermalTarget(id);if(!t)return 'Aim at a material within reach.';
 if(t.water&&!water)return 'Submerged · lift the object out of the water first.';
 const event=thermalWorld.pulse(t,energy,water);
 if(!event)return 'Thermal limit reached.';
 const {r,action}=event;
 if(t.water){r.temp=10;r.wet=1}
 const f=fireWorld.rows.get(id);
 if(f?.wet&&energy>0)f.wet=Math.max(0,f.wet-20);
 const result=thermalReact(t,r,t.water&&action!=='crack'?'wet':action);
 return t.material+' · '+Math.round(r.temp)+' °C · '+result;
}
function aimThermal(cold){
 if(s.loc!=='island')return;
 meIndex();
 const hit=MaxxiaEngine.aimSurface('selectable',6);
 if(!hit||(!hit.objectId&&(hit.kind!=='voxel'||!MaxxiaFire.cell(MaxxiaFire.key(hit.cell)))))return note('Aim at a nearby material.');
 note(thermalPulse(hit.objectId||MaxxiaFire.key(hit.cell),cold?-700:240));checkpoint();
}
function tickThermal(dt){
 if(!thermalWorld||s.loc!=='island')return;
 thermalWorld.advance(dt,{get:thermalTarget,react:thermalReact});
}
function thermalPanel(){
 function run(mode){
  try{
   const e=MaxxiaEngine;
   if(mode==='cold'&&!sampleKeys43.some(id=>thermalTarget(id)))throw Error('Choose Heat samples or Reset court first.');
   if(mode==='reset'||mode==='heat'){
    if(sampleKeys43.some(id=>fireWorld.rows.get(id)?.lit))throw Error('Douse the timber before resetting.');
    e.buildThermal();
    for(const id of sampleKeys43){thermalWorld.rows.delete(id);fireWorld.rows.delete(id)}
    motionWorld.terrainChanged();
   }
   if(mode!=='reset')for(const id of sampleKeys43)thermalPulse(id,mode==='heat'?240:-700);
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate([1174.5,5,1175.4],Math.PI/2,-.26);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
   note('= Heat     − Cold     Shift + F8 Water     J Return');
  }catch(err){$('thermalError').textContent=err.message}
 }
 windowUI('objects','Thermal court',()=>'<p>From left to right · glass, ice and timber. Heat all three, then return here quickly and apply cold. Watch the glass crack, water freeze and timber go out.</p><p>Aim and press = for heat or − for cold. Shift + F8 quenches hot glass. Hot or frozen objects can be too dangerous to grab.</p><p id="thermalError"></p>'+button('Heat samples',()=>run('heat'))+button('Cold pulse',()=>run('cold'))+button('Reset court',()=>run('reset'))+button('Back',()=>geometryHall()));
 panel.scrollTop=0;
}
function thermalLabel(){
 if(s.loc!=='island'||Math.hypot(s.x-1174.5,s.y-1179.5)>6)return '';
 return '\nTHERMAL COURT    = Heat    − Cold\n'+[...sampleKeys43].reverse().map(id=>{
  const t=thermalTarget(id),r=thermalWorld.rows.get(id);
  return t?t.material+'  '+Math.round(r?.temp??(t.material==='ice'?-8:18))+' °C  '+(t.lit?'burning':r?MaxxiaThermal.phase(r):''):'—';
 }).join('\n');
}
function drawThermal(ms,emit){
 if(!thermalWorld)return;
 for(const r of thermalWorld.rows.values()){
  if(r.temp>0&&r.temp<65)continue;
  const t=thermalTarget(r.id);if(!t||t.lit)continue;
  const [x,y,z]=t.position;if(Math.hypot(s.x-x,s.y-z)>24)continue;
  for(let i=0;i<3;i++){
   const a=ms*.002+i*2.094;
   emit(r.temp<=0?'meFrost':'meHeat',x+.32*Math.cos(a),y+t.size*.48+.11*Math.sin(a),z+.32*Math.sin(a),.26,.31);
  }
 }
}

// ME45. Keep fracture records separate from the voxel palette. Only intact
// state IDs enter voxel saves and the meshing cache.
let masonryWorld;
function debrisBatch(p,a,normal,careful=false){
 const [x,y,z]=p,st=MI.clone(s.inventoryState),drops=[];
 const n=careful?a.pieces+1:a.pieces;
 for(let i=0;i<n;i++){
  const id='pile:'+st.nextPile++;
  MaxxiaItemCore.addInventory(st,id,'pile',null,'player');
  MaxxiaItemCore.issue(CAT,st,id,a.part,{owner:'player'});
  const dx=i%2?.21:-.21,dz=i<2?-.20:.20;
  st.piles.push({inventoryId:id,mapId:'island',x:x+.5+dx,z:z+.5+dz,height:y+.15,pose:null,mode:'billboard'});
  drops.push([id,[dx*5+normal[0]*2,1.45+i*.27,dz*5+normal[2]*2]]);
 }
 st.revision++;MI.validate(CAT,st);
 return ()=>{
  s.inventoryState=st;spatialInvalidateInventory();meRefresh();
  for(const [id,v] of drops)motionWorld.kick(id,v);
  return n;
 };
}
function strikeBlock(h,careful=false,impact=0){
 const e=MaxxiaEngine,p=h.cell,b=e.structureRead(p),a=MaxxiaDemolition.profile(b);
 if(!a||b.id!==h.id||!MaxxiaStructure.inside(p)||p[1]<5)throw Error('Choose an above-ground construction block.');
 if(e.structureBusy())throw Error('Finish active work first.');
 const cost=impact?0:careful?1.5:.38;
 if(!actionAllowed(cost))return;
 const axis=h.normal.map(Math.abs),i=axis.indexOf(Math.max(...axis)),face=i*2+(h.normal[i]>0?1:0);
 const power=impact|| (careful?a.max:Math.max(5,Math.round(5+strengthNow().effective*.14)));
 const left=masonryWorld.strike(p,b,power,face);
 if(left){
  MC10.debris(h.position,'dust','−'+power);note(b.material+' · '+left+' / '+a.max+' integrity');
 }else{
  const emit=debrisBatch(p,a,h.normal,careful),id=MaxxiaFire.key(p);
  e.structureBind(recordLoss);e.structureWrite([[...p,0]]);
  masonryWorld.rows.delete(id);fireWorld.rows.delete(id);thermalWorld.rows.delete(id);
  const count=emit();
  MC10.debris(h.position,'dust',careful?'Dismantled':'Broken');
  note(count+' × '+CAT.templates[a.part].displayName+' · G grab / K pack');
 }
 if(cost)spendPhysical(cost);checkpoint();
}
function masonryPanel(h){
 const e=MaxxiaEngine,p=h.cell,b=e.structureRead(p),a=MaxxiaDemolition.profile(b);
 if(!a||!MaxxiaStructure.inside(p)||p[1]<5)return note('Choose an above-ground construction block.');
 const r=masonryWorld.get(p,b),left=a.max-(r?.wear||0),st=s.inventoryState;
 const uid=st.inventories.bag.instanceIds.find(id=>st.instances[id].templateId===a.part&&!st.instances[id].stolen);
 function act(mode){
  play();
  const live=e.aimSurface('selectable',2.75);
  if(live?.id!==b.id||String(live.cell)!==String(p)||s.inventoryState!==st)return note('Target changed.');
  try{
   if(mode!=='repair')return strikeBlock(live,mode==='salvage');
   if(!uid||!r||!actionAllowed(.25))return;
   const result=MI.transact(CAT,st,{type:'patchScenery',uid,part:a.part,expectedRevision:st.revision});
   if(!result.ok)throw Error(result.error);
   s.inventoryState=result.state;spatialInvalidateInventory();
   r.wear-=Math.ceil(a.max/2);
   if(r.wear<=0)masonryWorld.rows.delete(r.id);
   spendPhysical(.25);meRefresh();updateHUD();checkpoint();note('Repaired · '+(a.max-Math.max(0,r.wear))+' / '+a.max);
  }catch(err){note(err.message)}
 }
 windowUI('objects','Mason’s bench',()=>'<p>'+esc(b.material)+' · '+esc(b.shape)+' · '+left+' / '+a.max+' integrity</p><progress style="width:100%;accent-color:#c99449" max="'+a.max+'" value="'+left+'"></progress><p>Dismantle for '+(a.pieces+1)+' × '+esc(CAT.templates[a.part].displayName)+'. Repairs consume one matching fragment from your bag and restore up to half the original integrity.</p>'+button('Strike',()=>act('strike'))+button('Dismantle',()=>act('salvage'))+button('Repair',()=>act('repair'),!r||!uid)+button('Back',play));
}
function drawCracks(add){
 if(!masonryWorld)return;
 for(const r of masonryWorld.rows.values()){
  const p=MaxxiaFire.cell(r.id);
  if(Math.hypot(s.x-p[0],s.y-p[2])>30)continue;
  const b=MaxxiaEngine.structureRead(p);
  if(!masonryWorld.get(p,b)||b.shape!=='cube')continue;
  const a=r.face>>1,u=(a+1)%3,v=(a+2)%3,sign=r.face%2?1:-1;
  const points=[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>{
   const q=[...p];q[a]+=.5+sign*.504;q[u]+=x;q[v]+=y;return q;
  });
  if(sign<0)points.reverse();
  add('meCrack'+Math.min(2,Math.floor(3*r.wear/r.max)),p[0],p[2],p[1],null,{points,tint:1});
 }
}
function demolitionPanel(){
 function visit(reset=false){
  try{
   const e=MaxxiaEngine,rows=[],plan=[];
   if(collapseWorld.pending.size||collapseWorld.falling.length)throw Error('Wait for the support check to finish.');
   function put(x,y,material,shape='cube'){
    plan.push([x,y,1186,e.registry.compose(material,shape).id]);
   }
   for(let x=1220;x<=1228;x++){
    const d=Math.abs(x-1224);
    if(d===4){put(x,5,'brick');put(x,6,'glass')}
    if(d===3){put(x,5,'limestone');put(x,6,'limestone','pillar')}
    if(!d){put(x,5,'timber');put(x,6,'timber')}
    put(x,7,'planks');
    if(d%2===0)put(x,8,'brick');
   }
   const existing=plan.some(([x,y,z,id])=>e.structureRead([x,y,z]).id===id);
   if(reset||!existing){
    for(let x=1220;x<=1228;x++)for(let y=5;y<=8;y++){
     const p=[x,y,1186],id=plan.find(r=>r[0]===x&&r[1]===y)?.[3]||0,old=e.structureRead(p).id;
     if(fireWorld.rows.get(MaxxiaFire.key(p))?.lit)throw Error('Put out the fire first.');
     if(old===id)continue;
     if(old&&(!reset||!plan.some(r=>r[0]===x&&r[1]>=y&&r[3]===old)))throw Error('Clear other blocks from the gateway first.');
     if(id&&e.structureBlocked(p,id))throw Error('Move clear and remove debris from the gateway.');
     rows.push([...p,id]);
    }
    if(rows.length)e.structureWrite(rows,true);
    for(const [x,y,z] of plan.concat(rows)){
     const k=MaxxiaFire.key([x,y,z]);masonryWorld.rows.delete(k);fireWorld.rows.delete(k);thermalWorld.rows.delete(k);
    }
   }
   motionWorld.terrainChanged();cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate([1224.5,5,1180.45],Math.PI/2,-.015);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
   note('Period · Strike     Shift + F · Workshop up close     K · Pack debris');
  }catch(err){$('demoError').textContent=err.message}
 }
 windowUI('objects','Destructible gateway',()=>'<p>Strike the central timber with period until it breaks. Watch the lintel drop. Approach a fragment and press K to pack it, or G to move it.</p><p>Shift + F within 2.75 m opens the workshop for repairs and careful dismantling. The wings carry glass panels and stone pillars. Rebuild restores the original gate, clears damage and leaves loose debris in the world.</p><p id="demoError"></p>'+button('Build and visit',()=>visit(false))+button('Rebuild gateway',()=>visit(true))+button('Back',()=>geometryHall()));
 panel.scrollTop=0;
}

// ME46 uses the same targeted world records as the testing tools.
let arcEffect=null;
function readyArc(index){
 const spell=MaxxiaArcana.spells[index];
 s.spell=spell.name;cue('confirm');note(spell.name+' · R ready · Click cast · '+spell.cost+' SP');updateHUD();
}
function arcLabel(){
 const spell=MaxxiaArcana.lookup(s?.spell);
 return spell?'\nQ  '+spell.name+'   ·   '+spell.cost+' SP     '+s.sp+' / '+s.maxSP+' SP':'';
}
function arcApply(spell,h,pull){
 const e=MaxxiaEngine,o=h.objectId&&meObjects.get(h.objectId),p=h.kind==='voxel'?h.cell:null;
 if(!o&&(!p||!MaxxiaStructure.inside(p)||p[1]<5))throw Error('Choose an object or above-ground block.');
 if(o&&titleOf(o)&&!titleOf(o).taken)throw Error('Private property is warded.');
 const id=o?.id||MaxxiaFire.key(p),b=p&&e.structureRead(p);
 if(b?.material==='wardstone'||b?.corners)throw Error('That surface resists magic.');
 if(o?.kind==='sensor'&&o.source.startsWith('deep')){
  if(spell.name!=='Unseen Hand'||!/^deep(Bell[123]|Lever)$/.test(o.source))throw Error('Use E nearby.');
  return deepOperate(o,true)
 }
 if(o?.kind==='sensor'&&o.source.startsWith('vault'))return vaultCast(o,spell.name);
 if(spell.name==='Unseen Hand'){
  if(o?.template!=='control'||o.kind!=='sensor')throw Error('Aim at a lever, switch or timed button.');
  circuit.logic.use(o.source);meLastProps=-1;meRefresh();sense(0);
  return o.name+' · '+(o.source==='pulse'?circuit.logic.seconds+' s':circuit.logic[o.source]?'On':'Off');
 }
 if(spell.name==='Gale'){
  const body=o&&motionOf(o);
  if(!body||o.rooted||grip)throw Error('Aim at a loose object with your hands free.');
  const kg=motionWorld.loads().get(body.id)?.totalKg??body.massKg;
  const v=MaxxiaArcana.impulse(kg,s.a,pull);
  if(!v)throw Error('The load exceeds 80 kg.');
  motionWorld.kick(body.key,v);
  return (pull?'Drew in ':'Pushed ')+o.name+' · '+massLabel(kg);
 }
 if(o&&['works','witness','sensor'].includes(o.kind))throw Error('Choose a material target.');
 if(spell.name==='Fracture'||spell.name==='Knit Stone'){
  if(!b||!MaxxiaDemolition.profile(b)||e.structureBusy())throw Error('Choose an editable construction block.');
  if(spell.name==='Fracture'){
   strikeBlock(h,false,24);
   const r=masonryWorld.rows.get(id);
   return r?(r.max-r.wear)+' / '+r.max+' integrity':'Block shattered';
  }
  const r=masonryWorld.get(p,b);
  if(!r)throw Error('Choose a cracked block.');
  r.wear=Math.max(0,r.wear-Math.ceil(r.max/2));
  if(!r.wear)masonryWorld.rows.delete(id);
  return 'Restored · '+(r.max-r.wear)+' / '+r.max+' integrity';
 }
 const t=thermalTarget(id);
 if(!t||t.water||e.structureBusy())throw Error('Choose an exposed material.');
 const rain=spell.name==='Raincall',previous=thermalWorld.rows.get(id);
 if(!previous&&thermalWorld.rows.size>=128)throw Error('Too many active temperature changes.');
 const saved=previous&&{...previous};
 const result=thermalPulse(id,rain?0:spell.name==='Rime'?-700:240,rain);
 if(result.includes('Blocked')){
  if(saved)thermalWorld.rows.set(id,saved);else thermalWorld.rows.delete(id);
  throw Error('Blocked · clear the cell first.');
 }
 if(rain){const target=fireTarget(id);if(target)fireWorld.soak(target)}
 if(result.endsWith('melt'))return 'Ice melted';
 if(result.endsWith('freeze'))return 'Water frozen';
 if(result.endsWith('Shattered'))return 'Glass shattered';
 if(result.endsWith('ignite')&&fireWorld.rows.get(id)?.lit)return 'Ignited '+t.material;
 return result;
}
function castArc(spell){
 try{
  if(s.loc!=='island'||!MaxxiaEngine.isVeyr())throw Error('Use field magic in the testing grounds.');
  meIndex();
  const h=MaxxiaEngine.aimSurface('selectable',10);
  if(!h)throw Error('Aim at a visible target within 10 m.');
  const pull=keys.has('ShiftLeft')||keys.has('ShiftRight');
  const result=MaxxiaArcana.cast(spell,s,x=>arcApply(x,h,pull));
  const now=performance.now();hitUntil=now+520;
  arcEffect={now,index:spell.index,to:[...h.position],from:[...MaxxiaEngine.position().eye]};
  mark(spell.skill);cue(spell.skill==='Restoration'?'mend':'reveal');updateHUD();checkpoint();
  note(spell.name+' · '+result);
 }catch(err){note(err.message)}
}
function drawArc(emit){
 if(!arcEffect)return;
 const {now,index,from,to}=arcEffect,t=(performance.now()-now)/880;
 if(t>=1){arcEffect=null;return}
 const [dx,dy,dz]=to.map((v,i)=>v-from[i]),d=Math.max(.1,Math.hypot(dx,dy,dz));
 const tile='meRune'+index;
 for(let i=0;i<18;i++){
  const a=i*2.4+t*4,f=(i+1)/19,w=.065+.055*f;
  if(t<.58&&f>.12){
   const r=.11*(1-t/.58);
   emit(tile,from[0]+dx*f+Math.cos(a)*r,from[1]+dy*f-.24*(1-f)+Math.sin(a)*r,from[2]+dz*f+Math.sin(a)*r,w,w);
  }
  const r=(.14+t*.62)*(i%2?.75:1),k=.17/d;
  emit(tile,to[0]-dx*k+Math.cos(a)*r,to[1]-dy*k+Math.sin(a)*r,to[2]-dz*k+Math.sin(2*a)*r,.19*(1-t),.19*(1-t));
 }
}
function magicTrials(){
 function start(i){
  try{
   const e=MaxxiaEngine;
   let x,z,pitch;
   if(i<3){
    if(!thermalTarget(sampleKeys43[[1,2,0][i]]))e.buildThermal();
    x=[1174.5,1176.5,1172.5][i];z=1175.4;pitch=-.26;
   }else{
    x=i===3?1219:MaxxiaLogic.controls[0][2];z=1212.1;pitch=i===3?-.36:-.14;
   }
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate([x,5,z],Math.PI/2,pitch);syncVoxelPlayer();meResolveSpawn();play();
   readyArc(i===1||i===2?0:i);checkpoint();
  }catch(err){$('arcError').textContent=err.message}
 }
 windowUI('objects','Field magic',()=>'<p>Choose a trial. Press R ready · Click cast at the crosshair. Keys 1–7 ready spells. Backspace opens the spellbook. A failed target costs no magicka.</p><p id="arcError"></p>'+
 button('Ice and water',()=>start(0))+button('Glass',()=>start(1))+button('Timber',()=>start(2))+
 '<p>Cast Ember, then ready Rime with 2 and cast again. Try Raincall on burning timber or hot glass.</p>'+
 button('Weigh gate',()=>start(3))+button('Remote lever',()=>start(4))+
 '<p>Gale moves the barrel off the plate. Shift + Q pulls instead. Unseen Hand operates the lever from a distance.</p>'+
 button('Gateway',()=>{s.spell='Fracture';demolitionPanel()})+
 '<p>Use Fracture on the gate, then Knit Stone to repair it. Refill and resume keeps your aim.</p>'+
 button('Refill and resume',()=>{s.sp=s.maxSP;play();updateHUD();checkpoint();note('Practice refill · '+s.sp+' SP')})+button('Refill magicka',()=>{s.sp=s.maxSP;checkpoint();$('arcError').textContent='Practice refill · '+s.sp+' SP'})+button('Back',()=>geometryHall()));
 panel.scrollTop=0;
}
