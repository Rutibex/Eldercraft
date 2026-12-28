// Deterministic Veyr baseline, using VX18's native 1 m chunks and persistent edits.
const voxelOrigins=new Map(),voxelRoomTiles=new Map(),voxelColumnCache=new Map();let voxelRoomIndexReady=false,voxelLoadedSession=false,voxelConnected=false;
function voxelOrigin(loc){if(loc==='island')return [0,0,0];if(loc==='vault')return [-964,-18,9];if(!voxelOrigins.has(loc)){const n=Object.keys(maps).filter(k=>k!=='island'&&k!=='vault').indexOf(loc);if(n<0)throw Error('Unknown RPG location '+loc);voxelOrigins.set(loc,[34000+(n%60)*96,-36,-30000+Math.floor(n/60)*96])}return voxelOrigins.get(loc)}
function voxelPoint(loc,x,y,z){const o=voxelOrigin(loc);return [o[0]+x,o[1]+y,o[2]+z]}
function voxelIndexRooms(){if(voxelRoomIndexReady)return;voxelRoomIndexReady=true;for(const [loc,m] of Object.entries(maps)){if(loc==='island'||!m.layout)continue;const o=voxelOrigin(loc),w=Math.max(...m.layout.map(row=>row.length)),d=m.layout.length,entry={loc,m,o,w,d};for(let z=Math.floor((o[2]-1)/16);z<=Math.floor((o[2]+d)/16);z++)for(let x=Math.floor((o[0]-1)/16);x<=Math.floor((o[0]+w)/16);x++){const k=x+','+z,rows=voxelRoomTiles.get(k)??[];rows.push(entry);voxelRoomTiles.set(k,rows)}}}
function voxelColumns(cx,cz){const key=cx+','+cz;if(voxelColumnCache.has(key)){const q=voxelColumnCache.get(key);voxelColumnCache.delete(key);voxelColumnCache.set(key,q);return q}const a=[],bx=cx*16,bz=cz*16,bs=new Set();for(let z=Math.floor(bz/64);z<=Math.floor((bz+15)/64);z++)for(let x=Math.floor(bx/64);x<=Math.floor((bx+15)/64);x++)for(const b of island.chunks.get(x+','+z)??[])bs.add(b);const buildings=[...bs];for(let z=0;z<16;z++)for(let x=0;x<16;x++){const X=bx+x,Z=bz+z;if(X>=34000){a.push({h:0,material:'granite',building:null});continue}const h=Math.round(islandGround(X+.5,Z+.5));let building=null;for(const b of buildings){const x0=Math.floor(b.x),z0=Math.floor(b.z),x1=Math.ceil(b.x+b.w)-1,z1=Math.ceil(b.z+b.d)-1;if(X<x0||X>x1||Z<z0||Z>z1)continue;const floor=Math.round(islandGround(b.x+b.w*.5,b.z+b.d*.5)),wall=X===x0||X===x1||Z===z0||Z===z1,door=(b.facing<0?Z===z0:Z===z1)&&Math.abs(X+.5-(b.x+b.w*.5))<.65;building={floor,roof:floor+Math.max(3,Math.round(b.h)),wall,door,window:wall&&!door&&(X+Z)%4===0};break}const material=h<=0?'sand':roadDistance(X+.5,Z+.5)<2.4||cityAt(X,Z)&&streetAt(X,Z)?'flagstone':'grass';a.push({h,material,building})}voxelColumnCache.set(key,a);if(voxelColumnCache.size>256)voxelColumnCache.delete(voxelColumnCache.keys().next().value);return a}
function voxelRoomBlock(entry,X,Y,Z,I){const {loc,m,o,w,d}=entry,x=X-o[0],y=Y-o[1],z=Z-o[2];if(x<0||x>=w||z<0||z>=d)return null;if(loc==='vault'){if(y< -1||y>7)return null;if(y===-1)return I.flagstone;if(y===7)return I.masonry;if(!vault.inside(x+.5,z+.5))return I.masonry;
 // Two actual stair flights at half-metre increments; upper platform and inspection bridge.
 if((x===6||x===7||x===24||x===25)&&z>=8&&z<16){const top=4-(z-7)*.5;if(y+1<=top+1e-8)return I.masonry;if(Math.abs(y+.5-top)<.01)return I.masonry_slab_0;return I.air}if(z>=4&&z<8&&x>=6&&x<26&&y===3)return I.flagstone;if(z>=2&&z<4&&x>=10&&x<17&&y===3)return I.flagstone;if(z>=3&&z<8&&x>=24&&x<28&&y===3)return I.flagstone;if(z>=5&&z<8&&x>=28&&x<33&&y===3)return I.flagstone;if(x>=8&&x<24&&z>=11&&z<13&&y===1)return I.masonry;if(x===23&&z>=4&&z<8&&y>=4&&y<6)return I.masonry;if(y>=0&&y<=5)for(const b of vault.solids){if(['deck','tread','landing','bridge','railing','water','curb'].includes(b.type))continue;if(x+.5>=b.x&&x+.5<b.x+b.w&&z+.5>=b.z&&z+.5<b.z+b.d&&y+.5>=b.base&&y+.5<b.top)return I.masonry}return I.air}if(y< -1||y>3)return null;if(y===-1)return I.flagstone;if(y===3)return I.planks;return m.layout[z]?.[x]==='.'?I.air:I.masonry}
function voxelChunk(cx,cy,cz,I){voxelIndexRooms();const bx=cx*16,by=cy*16,bz=cz*16,rooms=voxelRoomTiles.get(cx+','+cz)??[];if(by>=256)return I.air;if(by+15< -64)return I.granite;const c=voxelColumns(cx,cz),a=new Uint16Array(4096);let first=-1,mixed=false;for(let z=0;z<16;z++)for(let x=0;x<16;x++){const col=c[x+16*z],X=bx+x,Z=bz+z,b=col.building;for(let y=0;y<16;y++){const Y=by+y;let id;if(b&&Y>=b.floor-1&&Y<b.roof+1){if(Y===b.floor-1)id=I.flagstone;else if(Y===b.roof)id=I.shingles;else if(b.wall)id=b.door&&Y<b.floor+2?I.air:b.window&&Y===b.floor+1?I.glass:I.plaster;else id=I.air}else if(Y<col.h)id=Y===col.h-1?I[col.material]:Y>=col.h-4?I.dirt:I.limestone;else id=Y<0?I.water:I.air;for(const room of rooms){const value=voxelRoomBlock(room,X,Y,Z,I);if(value!==null){id=value;break}}a[x+16*(z+16*y)]=id;if(first<0)first=id;else if(first!==id)mixed=true}}return mixed?a:first}
function packedVoxelChunk(cx,cy,cz,I){const value=window.MaxxiaWorldPacks?.get(cx,cy,cz);return value===undefined?voxelChunk(cx,cy,cz,I):typeof value==='number'||value instanceof Uint16Array?value:Uint16Array.from(value)}
function relocateVoxelPlayer(){resetMovementSample();if(!s||!window.MaxxiaEngine?.isVeyr())return;if(voxelLoadedSession){voxelLoadedSession=false;syncVoxelPlayer();resetMovementSample();return}AH.detachForTravel();const y=s.loc==='vault'?Math.round(s.feet??3.6):s.loc==='island'?(iwOutside(s.x,s.y)?MaxxiaEngine.imperialHeight(s.x,s.y):Math.round(islandGround(s.x,s.y))):0;window.MaxxiaEngine.relocate(voxelPoint(s.loc,s.x,y,s.y),s.a,s.loc==='vault'&&y>3?-.12:0);syncVoxelPlayer();resetMovementSample()}
function syncVoxelPlayer(){if(!s||!window.MaxxiaEngine?.isVeyr())return;const pos=window.MaxxiaEngine.position(),o=voxelOrigin(s.loc);s.x=pos.feet[0]-o[0];s.y=pos.feet[2]-o[2];s.a=angle(pos.yaw);pitch=pos.pitch;if(s.loc==='vault')s.feet=pos.feet[1]-o[1]}
function voxelVisiblePoint(x,y,z,range=64,ignore=null){const e=window.MaxxiaEngine.position().eye,p=voxelPoint(s.loc,x,y,z);return Math.hypot(...p.map((v,i)=>v-e[i]))<=range&&window.MaxxiaEngine.ray(e,p,ignore)}
function voxelVisibleThing(o){const id=o[0],k=id.startsWith('beast:')?'beast':id.startsWith('pile:')?'pile':id;let h=s.loc==='vault'?vault.heights[k]??0:s.loc==='island'?Math.round(islandGround(o[1],o[2])):0;if(s.loc==='vault'&&h===3.6)h=4;if((k==='beast'||k==='pile')&&Number.isFinite(o[7]))h=o[7];return voxelVisiblePoint(o[1],h+(aimHeight[k]??.8),o[2],64)}
function combinedSave(character){meIndex();if(globalThis.iw07Network&&globalThis.iw07Network.terrainVersion===6){globalThis.iw07Network.underworldVersion??=2;globalThis.iw07Network.underworldLegacy??=[]}return {iw07:globalThis.iw07Network||null,iw04:globalThis.iw04World||null,ut:UT.save(),wilderness:Wilds.save(),residents:Borough.save(),brackenford:1,environmentVersion:50,masonry:masonryWorld.save(),collapse:collapseWorld.save(),thermal:thermalWorld.save(),fire:fireWorld.save(),customMeshes:MaxxiaEngine.meshes,format:'maxxia-voxel-rpg-1',character,waterStation,loadStation,galleryBuilt,decorWeather:[...decorWeather],decorTextures:[...decorTextures],decorHues:[...decorHues],damage:damage.save(meObjects),works:works.save(),circuit:circuit.save(),titles:titles.save(),remains:remains.save(),garden:garden.save(),dressing:dressing.save(character.inventoryState),itemPoses:itemPoses.save(character.inventoryState),objects:meObjects.save(),scenery:meScene.save(),motion:motionWorld.save(),courseView:motionCourse,voxel:window.MaxxiaEngine.capture()}}
let playerWorkHold=null,playerWorkElapsed=0,playerWorkNextPaint=0;
function paintPlayerWork(now,force=false){if(!$('workDialog').open&&!force)return;if(!force&&now<playerWorkNextPaint)return;playerWorkNextPaint=now+160;const node=$('playerWorkStatus'),v=window.MaxxiaEngine?.workStatus?.();if(node&&v)setRpgText(node,`Utility energy ${v.energy}/100 · ${v.passwall===null?'No active Passwall':'Passwall '+v.passwall.toFixed(1)+' s'} · ${v.tool} condition ${(v.condition*100).toFixed(1)}% · ${v.stock.toFixed(2)} m³ stored · ${v.selected} ${v.selectedStock.toFixed(2)} m³ · ${v.orders} orders${v.running?' advancing':''}`);}
function stopPlayerWork(){playerWorkHold=null;playerWorkElapsed=0;}
function tickPlayerWork(dt){if(!playerWorkHold||!$('workDialog').open)return;playerWorkElapsed+=dt;if(playerWorkElapsed+1e-9<.1)return;playerWorkElapsed=Math.max(0,playerWorkElapsed-.1);playerWorkHold();}
function openPlayerWork(){if(!s||!dpDev())return;const d=$('workDialog'),list=$('playerWork');list.replaceChildren();for(const [label,spell] of [['Passwall','passwall'],['Dig','dig'],['Wall of stone','wall']]){const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(s.sp<2){note('Insufficient magicka.');return}const result=window.MaxxiaEngine.castSpell(spell);if(result.ok){s.sp-=2;mark('Alteration');updateHUD()}note(result.reason);d.close();play()};list.append(b)}const field=document.createElement('p');field.textContent='Aim at a voxel before opening this panel. Choose a tool, mine material, or place a recovered block.';list.append(field);const resources=document.createElement('p');resources.id='playerWorkStatus';resources.setAttribute('role','status');list.append(resources);constructionPicker(list);for(const [id,label] of [['tool','Mining tool'],['magicWallState','Stone shape']]){const l=document.createElement('label');l.textContent=label+' ';const select=$(id).cloneNode(true);select.removeAttribute('id');select.value=window.MaxxiaEngine.workOption(id);select.onchange=()=>{window.MaxxiaEngine.setWorkOption(id,select.value);paintPlayerWork(performance.now(),true)};l.append(select);list.append(l)}const mine=document.createElement('button');mine.textContent='Mine (hold)';mine.onpointerdown=e=>{e.preventDefault();mine.setPointerCapture(e.pointerId);stopPlayerWork();playerWorkHold=()=>{const r=window.MaxxiaEngine.mineFrame(.1);setRpgText(field,r.reason);if(r.edit)mark('Survival')}};const stop=stopPlayerWork;mine.onpointerup=mine.onpointercancel=mine.onlostpointercapture=stop;list.append(mine);const place=document.createElement('button');place.textContent='Place selected block';place.onclick=()=>{const r=window.MaxxiaEngine.placeSelected();setRpgText(field,r.reason);paintPlayerWork(performance.now(),true)};list.append(place);d.addEventListener('close',stop,{once:true});d.showModal();paintPlayerWork(performance.now(),true);document.dispatchEvent(new Event('maxxia-modechange'))}
function startFromShell(intent){
 if(intent.kind==='origin-picker'){title();return StartScenario.open(true)}
 if(intent.kind==='iw04'){title();return iw04Shelf(false)}
 if(intent.kind==='creation'){utFreshWorld=true;creator(intent.imperial===true,intent.seed??824719,intent.mode??(intent.imperial?'normal':'demo'));if(intent.imperial||intent.mode==='flat')$('iwSeed').value=String(intent.seed);$('name').value=intent.name;$('mi08Rig').value=intent.rig;if(intent.action!==20&&(!Number.isInteger(intent.action)||intent.action<0||intent.action>4))throw Error('Invalid creation action');if(intent.career==='Custom'||intent.action===4){mi08CreationRig=intent.rig;iwSeed=intent.seed??824719;custom(intent.name)}else begin(intent.career??['Warrior','Witch','Thief','Merchant'][intent.action],intent.name);}
 else if(intent.kind==='continue-imperial'){if(!load(readImperialSlot(false,intent.version??4)))note('No valid Heartlands save.');}
 else if(intent.kind==='continue-flat'){if(!load(readFlatSlot()))note('No valid Superflat save.');}
 else if(intent.kind==='continue'){if(!load(readSlot()||readRecovery()))note('No valid saved game.');}
 else if(intent.kind==='import'){if(!load(intent.raw))note('Invalid or incompatible save.');}
 else throw Error('Unknown startup action');
}
function nearbyLights15(){
 const flames=Stage03.lights().concat(fireLights(),UT.lights(),MX.torchLight().map(([x,y,z,l,...rgb])=>[x,y,z,l*.5,...rgb]));
 if(!s||s.loc!=='island')return flames.slice(0,6);
 return flames.concat(Depths.lights(),sceneryLights(true).map(([x,y,z,r,...rgb])=>[x,y-.42,z,r,...rgb])).sort((a,b)=>Math.hypot(a[0]-s.x,a[2]-s.y)-Math.hypot(b[0]-s.x,b[2]-s.y)).slice(0,6);
}
// Static fixtures update at a lower cadence; mobile item/spell sources are
// a separate, short-lived flood in the lighting worker.
function ltLightRows(list,offset){return list.filter(a=>a.length>=4&&a.slice(0,4).every(Number.isFinite)&&a[3]>0).map(a=>[a[0]+offset[0],a[1]+offset[1],a[2]+offset[2],Math.max(1,Math.min(14,Math.round(a[3]*2))),...(a.length>=7?a.slice(4,7):[1,.72,.37])])}
function worldStaticLights(){
 if(!s)return [];const o=voxelOrigin(s.loc),result=ltLightRows(fireLights().concat(mi19Lights(),sceneryLights(true)),o);
 if(s.loc==='island')for(const kind of ['lantern','furnace','cookingFire'])for(const r of UT.network().recordsOf(kind)){
  if(r.kind==='lantern'&&r.value)result.push([...r.p.map(v=>v+.5),15,...MaxxiaAetherstone.LAMP_TINTS[r.tint],true]);
  else if(['furnace','cookingFire'].includes(r.kind)&&UT04.visualValue(r))result.push([...r.p.map(v=>v+.5),13,1,.65,.30,true]);
 }
 return result;
}
function worldMovingLights(){
 if(!s)return [];const o=voxelOrigin(s.loc),result=ltLightRows(Stage03.lights(true).concat(mi18LightSources()),o);
 result.push(...MX.torchLight());
 const lightPower=Math.max(mi15Active('light')?12:0,MS.value('light'),Math.min(9,LVPerks.r('night.light')?3+LVPerks.r('night.light'):0));if(lightPower>0)result.push([s.x+o[0],cameraY()+o[1]-.25,s.y+o[2],Math.min(15,Math.max(1,Math.round(lightPower))),.78,.90,1]);
 if(s.loc==='island')result.push(...ltLightRows(Depths.lights(),[0,0,0]));
 const eye=MaxxiaEngine.position().eye;return result.sort((a,b)=>Math.hypot(a[0]-eye[0],a[1]-eye[1],a[2]-eye[2])-Math.hypot(b[0]-eye[0],b[1]-eye[1],b[2]-eye[2])).slice(0,12);
}
function worldLightSources(){return worldStaticLights().concat(worldMovingLights())}

window.MaxxiaRPG={scenarioCinematicTick:(dt,now)=>StartScenario.cineTick(dt,now),scenarioCinematicActive:()=>StartScenario.active(),perkValue:k=>s?.advancement?LVPerks.cap(k,1):0,skillValue:k=>s?.advancement?LVTree.effective(s,k):0,worldLightSources,worldStaticLights,worldMovingLights,skyTime:()=>globalThis.MaxxiaSolarClock?.time(s)??s?.hours??8,mxEdited:rows=>MX.edited(rows),utEdited:rows=>UT.edited(rows),utGeometry:p=>UT.geometry(p),utLabClearance:(x,z)=>UT.labClearance(x,z),utPhysicalLanding:(v,k,p)=>UT.physicalLanding(v,k,p),utRailControl:(f,jump)=>UT06.control(f,jump),livestockControl:(f,r,yaw,run,jump,dt)=>AH.control(f,r,yaw,run,jump,dt),utRailWalk:(a,b,h,dt)=>UT06.walk(a,b,.30,h,dt,70+motionBagWeight()/1000,'player'),utSignal:(p,face,channel)=>UT.signal(p,face,channel),stormEvent:p=>UT.stormEvent(p),autorun:()=>autorun,authorWindow,fireLights:nearbyLights15,physicalInput,physicalMotion,startFromShell,location:()=>s?.loc,voxelChunk:packedVoxelChunk,spatialCounters,navigationCounters:()=>MB05.navigationStats(),returnToPhysical:relocateVoxelPlayer,clearInput(){keys.clear();MC02.interrupt();},workActive:()=>!!playerWorkHold&&$('workDialog').open,workTick:tickPlayerWork,paintWork:paintPlayerWork,stopWork:stopPlayerWork,renderCounters(rendered){return {...(rendered&&drawing?drawing.stats:newRpgDrawStats()),rpgFurnitureBytes:drawing?.geometry?.bytes??0,rpgInstanceBufferBytes:drawing?.instances?.staging.byteLength??0,...Object.fromEntries(["trees","parts","lastBuildMs","lastUploadBytes","lastDrawParts"].map(k=>["tree"+k[0].toUpperCase()+k.slice(1),rendered&&s?.loc==='island'?(AL07.stats[k]??0):0])),...Object.fromEntries(["lastSourceMs","sourcePending","lastSelectMs","lastCompileMs","queued","selected","builtCells","meshHits","cpuBytes","gpuBytes","gpuPending","lastUploadBytes","lastDrawTriangles","lastDrawCalls","modelFallback","models"].map(k=>["growth"+k[0].toUpperCase()+k.slice(1),rendered&&s?.loc==='island'?(AL06.stats[k]??0):0]))}},resourceCounters(){const a=MaxxiaResources.stats(),f=MB05.resourceStats();return {...(window.MaxxiaWorldPacks?Object.fromEntries(Object.entries(window.MaxxiaWorldPacks.stats()).map(([k,v])=>['regionPack_'+k,v])):{}),creatureTextureBytes:a.creature.bytes,creatureTexturePeak:a.creature.peak,creatureTextureReadyBytes:a.creature.readyBytes,creatureTexturePendingBytes:a.creature.pendingBytes,creatureTextureHits:a.creature.hits,creatureTextureMisses:a.creature.misses,creatureTexturePending:a.creature.pending,creatureTextureEvictions:a.creature.evictions,creatureTextureFailures:a.creature.failures,creatureTextureRejections:a.creature.rejections,creatureTextureLoads:a.creature.loads,decodedFrameBytes:f.bytes,decodedFrameEntries:f.entries,decodedFrameEvictions:f.evictions??0,decodedFrameHits:f.hits??0,decodedFrameMisses:f.misses??0,overlayImageBytes:a.images.bytes,overlayImageEvictions:a.images.evictions};},loseGraphics(){disposeRpgDrawing(gl,drawing,true);drawing=null;MB05.resetGraphics(true);},restoreGraphics(context){disposeRpgDrawing(gl,drawing);gl=context;MB05.resetGraphics();drawing=init3D();},playing:()=>page==='play'&&!$('workDialog').open&&$('vxDev').hidden,connect(context){disposeRpgDrawing(gl,drawing);gl=context;MB05.resetGraphics();drawing=init3D();voxelConnected=true;document.body.dataset.rpgReady='true';title();$('bootStatus').hidden=true},step(dt,time){rpgStep(dt,time)},overlay(time){rpgOverlay(time);sampleOverlay(time)},mode:()=>page,draw(camera,range,env){if(s&&voxelConnected&&window.MaxxiaEngine?.isVeyr()){syncVoxelPlayer();renderVoxelSprites(camera,range,env)}},debug(){return {character:s,page,maps,island,catalogue:CAT,bestiary:MB01.catalogue,position:window.MaxxiaEngine?.position(),geometry:'VX18'}},go(loc,x,z,y=0){if(!s)return false;s.loc=loc;s.x=x;s.y=z;if(loc==='vault')s.feet=y;enterArea();play();return true},save:()=>s?combinedSave(MB01.serializable(s)):null};$('workClose').onclick=()=>{$('workDialog').close();play()};window.addEventListener('blur',stopPlayerWork);document.addEventListener('visibilitychange',stopPlayerWork);

window.addEventListener('pagehide',e=>{if(!e.persisted){disposeRpgDrawing(gl,drawing);drawing=null;MB05.shutdownResources();MaxxiaResources.shutdown();if(audio&&audio.state!=='closed')audio.close().catch(()=>{});}});

const meLabel=document.createElement('div');
meLabel.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);background:#151a19e6;color:#f4ddac;border:1px solid #93774c;padding:4px 12px;font:15px Georgia;text-align:center;pointer-events:none;z-index:4;white-space:pre-line';
meLabel.hidden=true;document.body.append(meLabel);
let meNext=0;
// Reticle hover card, using the same noninteractive tooltip styling as inventory.
const plantTip=document.createElement('div');plantTip.id='plantTip';plantTip.setAttribute('role','tooltip');plantTip.hidden=true;document.body.append(plantTip);
let herbTime=-Infinity,harvestFocus=null;
function hidePlantTip(){plantTip.hidden=true;harvestFocus=null;herbTime=-Infinity}
document.addEventListener('maxxia-modechange',hidePlantTip);document.addEventListener('visibilitychange',hidePlantTip);window.addEventListener('blur',hidePlantTip);
function harvestTooltip(focus){
 if(!focus)return '';
 if(focus.kind==='garden'){const o=meObjects.get(focus.id);return o?plantHint(o):''}
 if(focus.kind==='tree')return AL07.tooltip(focus.row);
 if(focus.kind==='wild')return AL06.tooltip(focus.row);
 if(focus.kind==='legacyPlant'){const n=MI10ByNode[focus.id];if(!n)return '';return [n.displayName,n.habitat+' · '+n.quantity+' portions · '+harvestWeight(n.weightGrams)+' each','Effects: '+(harvestTraits(n.id)||'Unknown'),mi10Status(n),'In season: '+harvestSeason(n),'E harvest'].join('\n')}
 if(focus.kind==='legacyReagent'){const n=MI11BySource[focus.id];if(!n||n.method==='corpse')return '';return [n.name,n.habitat+' · '+mi11Status(n),...n.drops.map(d=>d.displayName+' × '+d.quantity+' · '+(harvestTraits(d.id)||'Unknown effects')),n.respawnHours?'Regrowth '+n.respawnHours+' h':'One-time source','E gather'].join('\n')}
 return ''
}
function aimedHarvestFocus(){
 const hit=MaxxiaEngine.aimSurface('selectable',2.75),o=hit?.objectId&&meObjects.get(hit.objectId);
 if(hit?.kind==='voxel'&&(MaxxiaAetherstone.markerInfo(hit.id)||MaxxiaAgriculture.FARM_IDS.has(hit.id)))return null;
 if(o?.kind==='plant')return {kind:'garden',id:o.id};
 if(o)return null; // physical objects retain E priority over the botanical ray
 if(s.x>1685||window.MaxxiaEngine?.imperialVersion?.()===4){
  const r=AL06.target(true)||AL07.target()||AL06.target();if(r)return {kind:r.key?'tree':'wild',row:r}
 }
 const id=currentTarget?.[0];if(id?.startsWith('plant:')&&MI10ByNode[id])return {kind:'legacyPlant',id};
 if(id?.startsWith('reagent:')&&MI11BySource[id]?.method!=='corpse')return {kind:'legacyReagent',id};
 return null
}
function updatePlantTip(time){
 if(!s||page!=='play'||grip||meShow||motionCourse||!$('vxDev').hidden||$('workDialog').open||$('rpgDialog').open||document.hidden){hidePlantTip();return}
 if(time-herbTime<100)return;herbTime=time;harvestFocus=aimedHarvestFocus();
 const text=harvestTooltip(harvestFocus);
 if(plantTip.textContent!==text)plantTip.textContent=text;plantTip.hidden=!text
}
function sampleOverlay(time){
 meDebugDraw();drawMotion();UT.hover(time);AG.hover(time);AH.hover(time);updatePlantTip(time);
 const air=s&&page==='play'&&!meShow&&!grip?AL10.air():'';
 meLabel.hidden=!s||page!=="play"||(!air&&!grip&&!meShow&&!keys.has('AltLeft')&&!Depths.warning()&&!Wilds.hint()&&!Depths.hint()&&!Borough.pin)||motionCourse||!s||page!=='play'||!$('vxDev').hidden||$('workDialog').open;
 if(meLabel.hidden||time<meNext)return;
 meNext=time+100;
 const danger=Depths.warning()||(!grip&&Wilds.hint());if(danger){meLabel.textContent=danger;return}
 const underground=!grip&&Depths.hint();if(underground){meLabel.textContent=underground;return}
 const person=!grip&&Borough.target();if(person){meLabel.textContent=person.name+' · '+person.role+' · E to talk'+(person.store?' or trade':'');return}
 if(air){meLabel.textContent=air;return}
 const hit=MaxxiaEngine.aimSurface();
 const burn=hit&&fireWorld?.rows.get(hit.objectId||(hit.cell&&MaxxiaFire.key(hit.cell)));
 const heat=hit&&thermalWorld?.rows.get(hit.objectId||(hit.cell&&MaxxiaFire.key(hit.cell)));
 if(hit?.kind==='voxel'&&!grip&&!burn?.lit&&!heat&&hit.cell[1]>=5&&MaxxiaStructure.inside(hit.cell)){
  const b=MaxxiaEngine.blockState(hit.id),a=MaxxiaDemolition.profile(b);
  if(a&&!meShow){
   const r=masonryWorld.get(hit.cell,b);
   meLabel.textContent=b.material.toUpperCase()+' · '+b.shape+' · '+(a.max-(r?.wear||0))+' / '+a.max+' integrity'+(hit.distance<=8?' · Period strike':'')+(hit.distance<=2.75?' · Shift + F workshop':'');return
  }
 }
 if(heat&&!grip&&!burn?.lit){meLabel.textContent=heat.material.toUpperCase()+' · '+Math.round(heat.temp)+' °C · '+MaxxiaThermal.phase(heat)+' · = heat / − cold';return}
 if(burn&&!grip){
  meLabel.textContent=burn.material.toUpperCase()+' · '+MaxxiaFire.stage(burn)+' · '+Math.ceil(100*burn.left/burn.total)+'% fuel'+(burn.wet?' · dries in '+Math.ceil(burn.wet/5)+' s':burn.lit?' · Shift + F8 water':' · F8 ignite');return;
 }
 if(grip){
  const dest=aimedBoard();
  if(dest){meLabel.textContent=dest.label+' · '+(dest.error||'E place');return}
  meLabel.textContent=(grip.drag?'DRAGGING · G release':'E place · G drop · X throw')+((meObjects.get(grip.id)?.kind==='item'||MaxxiaDecor.portable[meObjects.get(grip.id)?.template])?' · K pack':'');return}
 if(hit&&(meShow||hit.objectId)){
  const target=hit.objectId&&meObjects.get(hit.objectId),body=target&&motionOf(target);
  if(target?.kind==='works'&&!meShow){meLabel.textContent=target.name+' · E use';return}
  if(target?.kind==='sensor'&&target.source.startsWith('deep')&&!meShow){meLabel.textContent=target.name+' · E use · 9 journal';return}
  if(target?.kind==='sensor'&&target.source.startsWith('vault')&&!meShow){meLabel.textContent=target.name+' · E use · 8 journal';return}
  if(target?.kind==='sensor'&&!meShow){meLabel.textContent=target.name+(target.template==='control'?(circuit.logic[target.source]?' · ON':' · off')+' · E use':' · E configure');return}
  if(target?.kind==='witness'&&!meShow){meLabel.textContent=target.name+' · E talk';return}
  if(titleOf(target)&&!meShow){meLabel.textContent=target.name+' · '+(titleOf(target).taken?'Stolen':'Private')+' · Mara · E inspect';return}
  if(target?.kind==='corpse'&&!meShow){meLabel.textContent=remainsHint(target);return}
  if(target?.kind==='plant'&&!meShow){meLabel.hidden=true;return}
  if(target?.kind==='prop'&&target.rooted&&!meShow){meLabel.textContent=target.name+' · '+sceneryHint(target);return}
  if(body&&!meShow){
   const t=handlingStats(body),drag=!t.canLift;
   const cost=MaxxiaEffort.actionCost(drag?'drag':'lift',strain(t,drag));
   const nearbyItem=target.kind==='item'&&packReach(target)&&pileReach(getPile(target.holder));
   const hint=hit.distance>2.75?'Move closer':drag&&!t.canDrag?'Too heavy':cost>s.fatigue?'Too tired':drag?'G drag':'G lift';
   meLabel.textContent=target.name.toUpperCase()+wearLabel(target)+' · '+massLabel(t.kg)+' · '+hint+(hit.distance>2.75?'':nearbyItem?' · E take · G grab':target.kind==='prop'?' · '+sceneryHint(target):'')+'\nLift '+massLabel(t.lift)+' · Drag '+massLabel(t.drag);
   return;
  }
  const text=(hit.name||hit.material).replaceAll('_',' ').toUpperCase()+' · '+hit.shape+' · '+hit.distance.toFixed(2)+' m';
  meLabel.textContent=text+'\n'+(hit.support?'Supports objects':hit.solid===false?'Selectable · pass through':'Side or underside')+' · Y '+hit.position[1].toFixed(3)+(body?' · G grab':'')+(meShow?' · Normal '+hit.normal.map(x=>x.toFixed(2)).join(' '):'');
  return;
 }
 if(!meShow&&Borough.pin){const a=Borough.pin;meLabel.textContent=(a.id+1)+" · "+a.b.name+" · "+Borough.direction(a.b);return}
 if(!meShow&&PP.village.inside(s.x,s.y)){const b=PP.village.address(s.x,s.y)||PP.village.lots.find(v=>Math.abs(s.x-v.x-.5)<2.6&&Math.abs(s.y-v.z-.5-v.dir*(v.d+1))<3);meLabel.textContent=b?(b.id+1)+" · "+b.name+(b.upper?(groundHeight()>13.8?" · Upstairs":" · Stairs on right"):""):"Brackenford · M for village plan";return}
 const h=MaxxiaEngine.sample(),m=h?.material;
 meLabel.textContent=h?m.id.replaceAll('_',' ').toUpperCase()+'  ·  '+h.shape.replaceAll('_',' ')+'  ·  '+Number(h.volume.toFixed(4))+' m³  ·  '+Number(h.massKg.toFixed(2))+' kg\n'+m.density+' kg/m³  ·  '+(h.work===null?'Protected / fluid':Number(h.work.toFixed(2))+' work')+'  ·  Friction '+m.friction:'O  ·  Objects     M  ·  Materials';
}
