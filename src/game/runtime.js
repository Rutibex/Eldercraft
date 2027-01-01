

let rpgPresentation=null;
function presentationCamera(){return rpgPresentation?.owner===s&&rpgPresentation.loc===s.loc?rpgPresentation.cam:{x:s.x,y:cameraY(),z:s.y,a:s.a,pitch,third:false}}
function renderVoxelSprites(camera,range,environment){
 if(!s||!drawing||!gl)return;
 const w=view.width,h=view.height,{uniform,attrs,texture,spriteBuffer}=drawing,loc=s.loc;
 const fog=environment?.fog??[.49,.62,.69];
 gl.useProgram(drawing.program);gl.bindVertexArray(drawing.vao);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
 const lens=1/Math.tan(Math.PI/6),near=.06,far=(camera.projectionRange??range)+28;
 const chase=!!(camera.vehicleChase||camera.playerChase),renderYaw=chase?camera.yaw:s.a,renderPitch=chase?camera.pitch:pitch;
 const eye=chase?camera.eye.map((v,i)=>v-voxelOrigin(loc)[i]):[s.x,cameraY(),s.y];
 rpgPresentation={owner:s,loc,cam:{x:eye[0],y:eye[1],z:eye[2],a:renderYaw,pitch:renderPitch,third:chase}};
 gl.uniform3f(uniform.eye,...eye);
 gl.uniform4f(uniform.basis,Math.cos(renderYaw),Math.sin(renderYaw),Math.cos(renderPitch),Math.sin(renderPitch));
 gl.uniform2f(uniform.lens,lens*h/w,lens);gl.uniform2f(uniform.depthTerms,(far+near)/(far-near),-2*far*near/(far-near));
 gl.uniform3f(uniform.fog,...fog);gl.uniform1f(uniform.nightDarkness,environment?.solar===undefined?0:1-environment.solar);gl.uniform1i(uniform.uLightEnabled,0);environment?.lightAtlas?.bind(uniform,camera.eye,environment.solar);gl.uniform1f(uniform.haze,1/Math.max(range*3,1));
 const uLights=environment?.lightAtlas?[]:Stage03.lights(true).concat(MX.torchLight().map(([x,y,z,l,...rgb])=>{const o=voxelOrigin(s.loc);return [x-o[0],y-o[1],z-o[2],l*.5,...rgb]}),UT.lights(),fireLights()).concat(mi18LightSources()).concat(mi19Lights(),sceneryLights()).slice(0,8);if(uLights.length)gl.uniform3fv(uniform['lampTint[0]'],new Float32Array(uLights.flatMap(a=>a.length===7?a.slice(4):[1,.7,.36])));
 gl.uniform4fv(uniform['utilityLights[0]'],new Float32Array([...uLights.flatMap(a=>a.slice(0,4)),...Array(32-uLights.length*4).fill(0)]));gl.uniform1f(uniform.arcaneLight,mi15Active('light')?1:0);gl.uniform1i(uniform.vaulted,loc==='vault'?1:0);gl.uniform1i(uniform.textured,0);
 // Opaque geometry first, then static atlas billboards, fixed textured furniture, then creature atlas groups.
 drawing.stats=newRpgDrawStats();beginRpgActorFrame(gl,drawing,s,loc);
 const hu=globalThis.MaxxiaHumanoids,eq=globalThis.MaxxiaEquipment;eq?.beginWorld({owner:s,loc});
 iwPoseFrame=!!(eq&&globalThis.iw07Network?.census?.kits&&iwActive()&&loc==='island')
 if(iwPoseFrame)eq.beginProfessions({owner:s,loc,now:performance.now()})
 hu?.beginFrame({owner:s,loc,x:s.x,z:s.y,now:performance.now()});
 gl.uniform1i(uniform.instanced,0);
 drawRpgFurnishings(gl,drawing);UT.render(drawing);AG.render();AH.groundProducts();
 if(drawing.instances){
  const emit=rpgInstanceEmitter(gl,drawing,texture);const oriented=spriteMesh(emit,false);emit.flush();if(oriented.length)drawRpgLegacy(gl,drawing,oriented,texture);
  drawRpgFurnitureSprites(gl,drawing,texture);
 }else drawRpgLegacy(gl,drawing,spriteMesh(),texture);
 drawTextiles16(gl,drawing);
 if(eq){CityFrameSafety.run("maritime presentation",()=>globalThis.MaxxiaMaritime?.render(eq,hu));CityFrameSafety.run("realm presentation",()=>globalThis.MaxxiaRealms?.render(eq,hu));CityFrameSafety.run("capsule presentation",()=>globalThis.MaxxiaCapsules?.renderFlight(eq));drawRpgWorldModels(gl,drawing,eq.endWorldBatches(canRpgItemInstances(gl,drawing)&&!(dpDev()&&globalThis.MaxxiaLooseInstancing===false)),s,loc);}
 // HU01: same native depth buffer and shader as the opaque furnishings.
 if(hu){let bytes=0,draws=0;if(hu.endFrameModels&&canRpgActorPoses(gl,drawing)){const models=hu.endFrameModels(),proxies=models.filter(r=>r.proxy),packed=proxies.length>16,detail=packed?models.filter(r=>!r.proxy):models;const d=drawRpgActorPoses(gl,drawing,detail),q=packed?drawRpgActorProxyBatch(gl,drawing,proxies):{bytes:0,draws:0};bytes=d.poseBytes+d.instanceBytes+q.bytes;draws=d.draws+q.draws}else{const v=hu.endFrame();if(v.length){bindRpgLegacy(gl,drawing,drawing.spriteBuffer);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);gl.uniform1i(uniform.textured,0);gl.disable(gl.BLEND);gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,0,v.length/8);bytes=v.byteLength;draws=1}}const h=hu.diagnostics();Object.assign(drawing.stats,{rpgHumanoidDraws:draws,rpgHumanoidNear:h.near,rpgHumanoidProxy:h.proxy,rpgHumanoidTriangles:h.triangles,rpgHumanoidUploadBytes:bytes,rpgHumanoidFallback:h.fallback,rpgHumanoidPoseUpdates:h.updated??0,rpgHumanoidPoseDeferred:h.deferred??0});}
 if(iwPoseFrame){
  if(canRpgActorPoses(gl,drawing))drawRpgActorPoses(gl,drawing,eq.endProfessionModels())
  else{const v=eq.endProfessions();if(v.length){bindRpgLegacy(gl,drawing,drawing.spriteBuffer);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);gl.uniform1i(drawing.uniform.textured,0);gl.disable(gl.BLEND);gl.depthMask(true);gl.drawArrays(gl.TRIANGLES,0,v.length/8)}}
  iwPoseFrame=false
 }
 AH.render(drawing);MB05.render(drawing);globalThis.MaxxiaPhysics?.renderRags(drawing);if(StartScenario.active()&&canRpgActorPoses(gl,drawing))drawRpgActorPoses(gl,drawing,StartScenario.models());CityFrameSafety.run("held equipment presentation",()=>RH.render(gl,drawing,camera));gl.bindVertexArray(null);
}
function renderPlayerOverlay(){
 const w=$('overlay').width,h=$('overlay').height;ink.clearRect(0,0,w,h);if(!s||page!=='play')return;
 const now=performance.now(),inCapsule=!!globalThis.MaxxiaCapsules?.mounted();
 if(StartScenario.overlay(ink,w,h))return;
 if(!MC16.prefs.steady&&now<damageUntil){ink.fillStyle='rgba(125,20,22,'+((damageUntil-now)/900)+')';ink.fillRect(0,0,w,h)}
 if(!inCapsule&&MC16.prefs.contrast){
  const u=Math.max(1,Math.round(h/360));
  for(const [color,r] of [['#000',2],['#fff',1]]){
   ink.fillStyle=color;ink.fillRect(w/2-6*u,h/2-r*u,12*u,2*r*u);ink.fillRect(w/2-r*u,h/2-6*u,2*r*u,12*u);
  }
 }else if(!inCapsule){ink.fillStyle='#e8d8a4';ink.fillRect(w/2-4,h/2,9,1);ink.fillRect(w/2,h/2-4,1,9)}
 MC13.paint(ink,w,h,false);MC12.paint(ink,w,h,now);AR06.paint(ink,w,h,now);MC10.paint(ink,w,h,now,false);
 Stage03.world(ink,w,h);Matter.preview(ink,w,h);Pact.hud(ink,w,h);Academy.hud(ink,w,h);Runes.hud(ink,w,h);firstPersonView.reset();

 if(!inCapsule&&!AH.mounted()&&!RH.isThird()){MX.paintView(ink,w,h,true);MS.display(ink,w,h)}mi20MountView(ink,w,h);MC13.paint(ink,w,h,true);MC10.paint(ink,w,h,now,true);const caption=MC16.prefs.captions?MC08.caption(w,h):'';
 MC08.paint(ink,w,h);MC16.paint(ink,w,h,now,caption);GQ.paint(ink,w,h);GA.paint(ink,w,h);NPCSocial.bubbles(ink,w,h);
}
function move(dt,time){
 if(!window.MaxxiaEngine?.isVeyr())return;
 const previous=sampledPlayer?.owner===s&&sampledPlayer.loc===s.loc?sampledPlayer:null;const prevX=previous?.x??s.x,prevZ=previous?.z??s.y;syncVoxelPlayer();sampledPlayer={owner:s,loc:s.loc,x:s.x,z:s.y};
 s.quiet=Math.max(0,(s.quiet||0)-dt);
 const bearing=$('bearing');if(bearing)setRpgText(bearing,['E','SE','S','SW','W','NW','N','NE'][(Math.round(s.a/(Math.PI/4))+8)%8]);
 LVServices.movement(s.x-prevX,s.y-prevZ,s.feet,dt);if(Math.hypot(s.x-prevX,s.y-prevZ)>.002){mi19Stand();if(time>stepTime){stepTime=time+(exertion().running?280:420);cue('footstep')};mi20Sync(dt,prevX,prevZ);discover()}
 if(s.loc==='island'&&time>nextDistrictCheck){
  nextDistrictCheck=time+250;
  const district=districtAt(s.x,s.y);
  if(lastDistrict!==district){lastDistrict=district;updateHUD()}
  if(!iwOutside(s.x,s.y)&&cityAt(s.x,s.y)&&!s.flags.firstTown){s.flags.firstTown=true;checkpoint();chapter('Saltgate','III · A light in the harbor');cue('reveal')}
 }
 const things=nearbyWorldThings(1.85);
 currentTarget=things.filter(o=>!(o[0]==='door'&&s.flags.open)&&present(o[0])&&visible(o,1.85,.55)&&projection(o)[2]>.04&&Math.abs(projection(o)[1]/projection(o)[2])<((o[0].startsWith('beast:')||o[0].startsWith('plant:')||o[0].startsWith('reagent:')||o[0].startsWith('legend:')||o[0].startsWith('religion:'))?1.6:o[0].startsWith('pile:')?1.0:.69)).sort((a,b)=>Math.hypot(a[1]-s.x,a[2]-s.y)-Math.hypot(b[1]-s.x,b[2]-s.y))[0];
 if(mi20FurnitureRoom(s.loc)){const fp=mi19Target();if(fp&&(!currentTarget||currentTarget[0].startsWith('furniture:')))currentTarget=spatialFurnitureThing(fp);}
 if(selectedPileId&&!pileReach(getPile(selectedPileId)))selectedPileId=null;
 if(arsenalDraw){
  const full=Math.floor(performance.now())-arsenalDraw.started>=arsenalDraw.drawMs;
  setRpgText($('hint'),full?'Bow ready · Release to shoot':'Drawing… · Right click to cancel');
 }else setRpgText($('hint'),globalThis.MaxxiaMaritime?.hint()||globalThis.MaxxiaCapsules?.hint()|| (AH.mounted()?AH.ridingHint():Field.prompt()));

 const rat=mapFixture('rat');
 MC08.begin(dt);
 if(rat&&present('rat'))updateCrawler(rat,dt,time);mi11Threat(time);
 MC08.finish();
}
function updateCrawler(rat,dt,time){
 const dx=s.x-rat[1],dz=s.y-rat[2],distance=Math.hypot(dx,dz);
 if(mi13Pacified('rat'))return;const sense=mi12Sense(s.quiet?.55:keys.has('AltLeft')?1.1:3.5-s.skills.Sneak*.034)*mi13SightFactor('rat');
 if(distance>sense||s.loc==='vault'&&(s.feet>.52||!vaultSight(rat)))return;
 if(distance>.71){
  const step=Math.min(distance-.7,dt*.76),x=rat[1]+dx/distance*step,z=rat[2]+dz/distance*step;
  if(s.loc==='vault'?!vaultSolid(x,z,0,.19,.43):!blocked(s.loc,x,z))s.crawler={x,z};
  return
 }
 if(time<=enemyCooldown||!MC03.clear([s.x,cameraY()-.45,s.y],[rat[1],(s.loc==='vault'?(vault.heights.rat??0):elevation(s.loc,rat[1],rat[2]))+.27,rat[2]]))return;
 if(!MC08.due('rat',[rat[1],s.loc==='vault'?(vault.heights.rat??0):elevation(s.loc,rat[1],rat[2]),rat[2],.48]))return;
 enemyCooldown=time+1350*mi13Recovery('rat');const damage=mi13PlayerDamage(defendPhysical(2*mi13AttackFactor('rat'),rat));s.hp=MC01.incoming('rat',s.hp,damage,lastDefense);if(damage>0){damageUntil=time+260;cue('hurt')}updateHUD();if(!lastDefense?.outcome)note(`Crawler bites ${lastDefense?regionLabels[lastDefense.region].toLowerCase():''} for ${damage} damage${lastDefense?.blocked?' · Shield blocks':''}.`);checkpoint();
 if(!s.hp)death();
}
let damageUntil=0,stepTime=0,eyeLag=0;
// OPT01: the native engine scheduler owns all animation callbacks.
let sampledPlayer=null;
function resetMovementSample(){sampledPlayer=s?{owner:s,loc:s.loc,x:s.x,z:s.y}:null;}
// LO07A: local civic simulation is optional to the player motor. A broken
// resident or background job cannot terminate the native frame scheduler.
// Back off instead of retrying a faulty subsystem 60 times per second.
const CityFrameSafety=(()=>{
 let owner=null,blocked=new Map(),lastLogs=new Map();const faults=[];
 function sync(){if(owner!==s){owner=s;blocked.clear();lastLogs.clear();}}
 function report(system,error,actor=null){sync();const now=performance.now(),message=String(error?.message??error),entry={system,actor,message,stack:String(error?.stack??'').slice(0,2400),position:s?[s.x,s.feet??0,s.y]:null,at:Math.round(now)};faults.push(entry);if(faults.length>20)faults.shift();
  const key=system+':'+message;if(!lastLogs.has(key)||now-lastLogs.get(key)>10000){if(lastLogs.size>=40)lastLogs.delete(lastLogs.keys().next().value);lastLogs.set(key,now);console.error('Maxxia civic simulation recovered:',system,actor??'',error);}
 }
 function run(system,work,recover){sync();const now=performance.now();if((blocked.get(system)??0)>now)return false;try{work();blocked.delete(system);return true;}catch(error){blocked.set(system,now+3000);report(system,error);try{recover?.();}catch(e){report(system+' recovery',e);}return false;}}
 return {run,report,history:()=>faults.map(e=>({...e,position:e.position?.slice()??null}))};
})();
globalThis.MaxxiaCitySafety=CityFrameSafety;
function rpgStep(dt,time){
 if(page!=='play'||!$('vxDev').hidden||$('workDialog').open||StartScenario.active())return;
 if(Meridian.area()===3&&Meridian.interactGate(true))return;
 globalThis.MaxxiaSolarClock?.advance(s,dt);RH.tick(dt);
 MS.tick(dt);LVPerks.tick(dt);EN.tick(dt);tickRenewal(dt);MX.tick(dt);MN.tick(dt);UGServices.tick(dt);BuriedPOI.tick(dt);StartScenario.tick(dt);FieldBook.tick(dt);Borough.tick(dt);Wilds.tick(dt);POI.tick(dt);UWMap.tick(dt);GQ.tick(dt);if(s.hp>0&&!utFlat())Depths.tick(dt);if(s.hp<=0){death();return}handleStep(dt);tickMotion(dt);globalThis.MaxxiaCapsules?.tick();CityFrameSafety.run("maritime simulation",()=>globalThis.MaxxiaMaritime?.tick(dt));GA.tick(dt);UT.tick(dt);CityFrameSafety.run("town ledger",()=>globalThis.MaxxiaRadiant?.tick(dt),()=>globalThis.MaxxiaRadiant?.recover());CityFrameSafety.run("residents",()=>NPCSocial.tick(dt),()=>NPCSocial.resetLocal());CityFrameSafety.run("field work",()=>globalThis.LivingOrders?.tick(dt),()=>globalThis.LivingOrders?.recover());CityFrameSafety.run("realm simulation",()=>globalThis.MaxxiaRealms?.tick(dt),()=>globalThis.MaxxiaRealms?.recover());AG.tick(dt);AH.tick(dt);tickFire(dt);tickThermal(dt);tickStructure(dt);tickWorks(dt);sense(dt);MC13.tick(dt);mi12Advance(dt);mi18Tick(dt);mi19Tick(dt);
 if(page==='play'){iwPatrolTime+=dt;move(dt,time);mi12Water(dt);tickArsenal(dt,time);MC02.tick();tickExertion(dt,time);MB02.frame(dt);MB04Journal.frame(dt);if(!MB05.frame(dt))MB04Player.frame(s,dt);if(s.hp<=0&&page==='play')death()}
}
function setRpgText(node,value){if(node.textContent!==value)node.textContent=value;}
let overlayWasPlay=false,overlayW=0,overlayH=0;
// MU01: only genuinely pursuing/winding-up hostiles trigger battle music.
let musicProbeAt=-Infinity,musicOwner=null,musicOldHP=null,musicLastMode='',musicInDungeon=false;
function maxxiaMusicFrame(time){
 const player=globalThis.MaxxiaMusic;if(!player)return;
 if(!s||page==='title'){if(musicLastMode!=='title'){musicLastMode='title';player.scene({mode:'title',region:'any'})}return}
 if(page==='death'){if(musicLastMode!=='death'){musicLastMode='death';player.scene({mode:'death',region:'any'})}return}
 if(page!=='play')return;
 if(musicOwner===s&&time-musicProbeAt<550&&musicLastMode==='play')return;
 if(musicOwner!==s){musicOwner=s;musicOldHP=s.hp;musicInDungeon=false}
 musicProbeAt=time;musicLastMode='play';
 try{
  const p=MaxxiaEngine.position(),[x,y,z]=p.feet,active=iwActive()&&!utFlat(),g=globalThis.iw07Network,info=active?MaxxiaEngine.imperialInfo(x,z):null;
  let engaged=false;
  for(const a of Wilds.actors.values()){
   if(a.hp>0&&a.power>0&&(a.alert||a.wind>0)&&Math.hypot(a.x-x,a.y-y,a.z-z)<26&&!Pact.calm(a.id)&&!GQ.actorState(a.id)?.friendly){engaged=true;break}
  }
  if(!engaged&&musicOldHP!=null&&s.hp<musicOldHP)engaged=Traits.danger();
  if(!engaged&&s.loc!=='island')engaged=!!MB05.combat()?.nearEnemy(s.loc,15);
  musicOldHP=s.hp;
  const h=((globalThis.MaxxiaSolarClock?.time(s)??s.hours)%24+24)%24,night=h<6||h>=20;
  const dungeon=!!UWMap.active()||s.loc==='vault'||!!Depths.nowRoom()||!!(active&&y<MaxxiaEngine.imperialHeight(x,z)-(musicInDungeon?6:12));musicInDungeon=dungeon;
  const town=!dungeon&&!!(active&&g?.districts?.towns?.some(t=>{const n=g.nodes[t.index];return n&&Math.hypot(n.x-x,n.z-z)<t.radius+4}));
  player.scene({mode:'play',region:info?.province||'any',night,town,dungeon,engaged});
 }catch(e){/* optional audio never interrupts simulation */}
}
function rpgOverlay(time){Interaction.indicator();maxxiaMusicFrame(time);Meridian.frame(time);globalThis.MaxxiaGuide?.frame(time);MX.overlay();MC11.tick(time);const active=page==='play';if(!active||!$('vxDev').hidden)setRpgText($('hint'),'');if(time>messageUntil)setRpgText($('notice'),'');const c=$('overlay');if(active||overlayWasPlay||overlayW!==c.width||overlayH!==c.height){MaxxiaResources.beginOverlay();try{renderPlayerOverlay()}finally{MaxxiaResources.endOverlay()}}overlayWasPlay=active;overlayW=c.width;overlayH=c.height;}
const hotkeys={Digit9:deepWindow,Digit8:vaultWindow,...Object.fromEntries(MaxxiaArcana.spells.map((x,i)=>['Digit'+(i+1),()=>readyArc(i)])),KeyY:()=>keys.has('ShiftLeft')||keys.has('ShiftRight')?galleryVisit():visitScenery,KeyK:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?salvageAim(true):packAimed(),KeyU:()=>keys.has('ShiftLeft')||keys.has('ShiftRight')?gardenVisit():stationVisit,KeyP:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?visitSensors():runCourse(),KeyJ:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?visitWorks():keys.has('AltLeft')?exitCourse():journal(),KeyH:()=>{if(keys.has("ShiftLeft")||keys.has("ShiftRight"))return visitSalvage();meShow=!meShow;meNext=0;note(meShow?'Collision view · gold blocks movement · cyan is selectable':'Collision view off')},KeyO:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?visitMarket():meRegister(),KeyT:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?plateWindow():globalThis.iw07Network&&iwActive()?iw07Board():mi20Service(),KeyI:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?worksWindow():statusWindow(),F5:character,F6:inventory,KeyM:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?logicWindow():mapWindow(),KeyL:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?ledgerWindow():journal(),KeyN:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?visitRemains():FieldBook.newNote(),
 KeyV:()=>keys.has("ShiftLeft")||keys.has("ShiftRight")?visitControls():travelMap(),Backspace:spellbook,F10:help,Enter:()=>{if(globalThis.MaxxiaMaritime?.aimed()||globalThis.MaxxiaCapsules?.aimed()||MN.aimed()||UGServices.aimed()||BookServices.aimed()||Interaction.aimedDisplay()||Clutter.aimed()||iw11Talk()||iw08Interact())return;if(!grip&&iw07Stop()>=0&&!currentTarget&&!AH.mounted())return iw07Board();if(AH.interact()||AG.interact()||UT.interact())return;const person=!grip&&Borough.target();if(person)return Borough.talk(person);if(!grip&&(Wilds.parley()||Wilds.loot()||AL12.rat()||Depths.use()))return;if(inspectAimed())return;if(!grip&&(AL06.quick(true)||AL07.quick()||AL06.quick()))return;if(currentTarget)interact();else if(!window.MaxxiaEngine?.interactDoor())note('Nothing within reach.')},KeyQ:()=>MC02.press(true),KeyX:()=>MC02.press(),KeyB:()=>MC02.defend(false,true),KeyE:()=>hotkeys.Enter(),KeyR:()=>keys.has('ShiftLeft')||keys.has('ShiftRight')?gardenClock():restWindow,
 BracketLeft:()=>fieldEarth('dig'),BracketRight:()=>fieldEarth('fill'),Backslash:()=>fieldEarth('smooth'),
 Comma:()=>structuralAction(true),Period:()=>structuralAction(false),Equal:()=>aimThermal(false),Minus:()=>aimThermal(true),F8:()=>aimFire(keys.has('ShiftLeft')||keys.has('ShiftRight')),F7:()=>geometryHall(),F9:save,F11:()=>{if(!load(readCurrentSlot()))note('No valid saved game.')},
 Space:()=>{if(mi20ActiveKind())return;mi19Stand();if(s.loc==='vault'?Math.abs(s.feet-vaultGround(s.x,s.y,s.feet+.01))<.03&&velocity===0:lift===0&&velocity===0)velocity=3.05*(mi15Active('leap')||1)},
 KeyZ:()=>{if(keys.has("ShiftLeft")||keys.has("ShiftRight"))return physicsAudit();cancelArsenal(false);s.ready=!s.ready;note(s.ready?'Weapon readied.':'Weapon sheathed.')},
 Tab:()=>{if(document.pointerLockElement)document.exitPointerLock();else lockLook()}};
document.addEventListener('keydown',e=>{
 if(!$('vxDev').hidden||$('workDialog').open||$('rpgDialog').open||e.target?.isContentEditable||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;
 if(e.code==='Escape'&&s&&page!=='death'){e.preventDefault();if(page==='play')pause();else closeWindow();return}
 if(page!=='play')return;
 if(e.altKey&&['Digit1','Digit2'].includes(e.code)&&RH.body().arms===4){e.preventDefault();if(!e.repeat)RH.lowerCast(e.code==='Digit1'?0:1);return;}
 if(!dpDev()&&(['BracketLeft','BracketRight','Backslash','Comma','Period','Equal','Minus','F7','F8'].includes(e.code))){e.preventDefault();return}
 if(!dpDev()&&(e.shiftKey||e.altKey)&&['KeyJ','KeyL','KeyN'].includes(e.code)){e.preventDefault();if(!e.repeat)(e.code==='KeyN'?FieldBook.newNote():journal());return}
 if(!dpDev()&&e.shiftKey&&e.code==='KeyK'){e.preventDefault();if(!e.repeat)packAimed();return}
 if(Object.hasOwn(hotkeys,e.code)||e.code.startsWith('Arrow')||e.code==='AltLeft')e.preventDefault();
 keys.add(e.code);if(!e.repeat){if(e.code==='KeyX'&&e.shiftKey&&RH.value('dig')){RH.dig();return}else if(e.code==='KeyX')MX.press(false,'keyboard',e.timeStamp);else hotkeys[e.code]?.()}
});
document.addEventListener('keyup',e=>{keys.delete(e.code);if(s&&['Digit1','Digit2'].includes(e.code)&&RH.body().arms===4)RH.lowerCast(e.code==='Digit1'?0:1,true);if(e.code==='KeyX')MX.release(false,'keyboard',e.timeStamp);if(e.code==='KeyB')MC02.defend(false,false)});
window.addEventListener('blur',()=>{MC02.interrupt();keys.clear();if(StartScenario.active())StartScenario.finish();else if(page==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){MC02.interrupt();if(StartScenario.active())StartScenario.finish();else if(page==='play')pause()}});
function lockLook(){try{const req=view.requestPointerLock?.();req?.catch(()=>note('Use arrow keys to turn or Enter to interact.'))}catch{note('Use arrow keys to turn or Enter to interact.')}}
// Mouse down/up also report secondary buttons during a chord under pointer lock.
view.addEventListener('mousedown',e=>{
 if(grip){e.preventDefault();if(e.button===0)placeGrip();else if(e.button===2)tryThrow();return}
 if(e.button===1&&MC02.active()&&Stage03.paired()){e.preventDefault();MS.link();if(!document.pointerLockElement)lockLook();return}
 if(!MC02.active() || (e.button!==0 && e.button!==2))return;
 e.preventDefault();
 MX.press(e.button===2,e.button===2?'right':'mouse',e.timeStamp);
 if(MC02.active()&&!document.pointerLockElement)lockLook();
});
window.addEventListener('mouseup',e=>{
 if(e.button===1)MS.release("linked");if(e.button===0||e.button===2)MX.release(e.button===2,e.button===2?'right':'mouse',e.timeStamp);
});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)MC02.interrupt()});
window.addEventListener('pointercancel',()=>{MC02.interrupt();MS.stop()});
view.addEventListener('contextmenu',e=>e.preventDefault());
view.addEventListener('auxclick',e=>{if(page==='play'&&e.button===1){e.preventDefault();if(Stage03.paired())return;autorun=!autorun;note(autorun?'Autorun on.':'Autorun off.')}});

let audio=null;
for(const event of ['pointerdown','keydown'])document.addEventListener(event,()=>{
 if(settings.sound&&(!audio||audio.state==='suspended'))MC11.enable();
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)MC11.silence()});
function cue(kind){
 if(kind!=='confirm'&&kind!=='reveal'&&kind!=='handbell'){MC11.cue(kind);return}
 if(!settings.sound)return;
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 try{
  audio??=new Context();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const cues={
   handbell:[[988,986,1.3,.08,'sine'],[2015,2012,.72,.035,'sine'],[2844,2840,.32,.018,'sine']],
   confirm:[[390,522,.12,.06,'sine']],reveal:[[196,196,.32,.055,'sine'],[293,293,.42,.04,'triangle'],[392,392,.55,.035,'sine']]
  };
  const start=audio.currentTime;
  for(const [from,to,duration,volume,wave] of cues[kind]||[]){
   const osc=audio.createOscillator(),gain=audio.createGain();
   osc.type=wave;osc.frequency.setValueAtTime(from,start);osc.frequency.exponentialRampToValueAtTime(to,start+duration);
   gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.018);gain.gain.exponentialRampToValueAtTime(.001,start+duration);
   osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+duration);
  }
 }catch{}
}
function resizeViewport(){
 const w=clamp(Math.round(view.clientWidth/2),320,1280),h=clamp(Math.round(view.clientHeight/2),180,720);
 $('overlay').width=w;$('overlay').height=h;
}
window.addEventListener('resize',resizeViewport);resizeViewport();
try{const saved=JSON.parse(localStorage.getItem('maxxia-veyr-options'));if(saved){settings.fov=clamp(Number(saved.fov)||75,65,100);settings.sensitivity=clamp(Number(saved.sensitivity)||3,1,8);settings.invert=!!saved.invert;settings.sound=saved.sound!==false;settings.blood=saved.blood!==false;settings.reducedFX=!!saved.reducedFX;settings.stereo=saved.stereo!==false;settings.combatVolume=Number.isFinite(saved.combatVolume)?clamp(saved.combatVolume,0,100):75}}catch{}