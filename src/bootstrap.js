import * as ArcadeArsenal from './engine/arcade-arsenal.mjs?v=AR06';globalThis.MaxxiaArcadeArsenal=ArcadeArsenal;
import * as RealmMachine from './engine/realm-machine.mjs?v=LW07A';globalThis.RealmMachine=RealmMachine;
import * as RealmWorld from './engine/realm-world.mjs?v=RL08B';globalThis.RealmWorld=RealmWorld;
import * as LivingOrdersKernel from './engine/living-orders.mjs?v=RL08';globalThis.LivingOrdersKernel=LivingOrdersKernel;
import * as RadiantKernel from './engine/radiant.mjs?v=RL08';globalThis.RadiantKernel=RadiantKernel;
import * as MaritimeKernel from './engine/maritime.mjs?v=RL08';globalThis.MaritimeKernel=MaritimeKernel;
import {Mesh as MaritimeMesh} from './actors/equipment-mesh.mjs?v=AR06';globalThis.MaritimeMesh=MaritimeMesh;
import {arcade} from './engine/amusement-arcade.mjs?v=RL08';globalThis.MaxxiaArcade=arcade;
import * as Amusements from './engine/amusements.mjs?v=RL08';globalThis.MaxxiaAmusements=Amusements;
import * as AmusementGames from './engine/amusement-games.mjs?v=RL08';globalThis.MaxxiaAmusementGames=AmusementGames;
import * as Ancestry from './engine/ancestry.mjs?v=RH07';globalThis.MaxxiaAncestry=Ancestry;
import {anatomyMesh} from './actors/ancestry-mesh.mjs?v=AR06';globalThis.MaxxiaAnatomyMesh=anatomyMesh;
import {AETHER_FACTION,AETHER_CONTRACTS} from './engine/aether-corporation.mjs';
import * as FieldCarryModels from './actors/field-carry.mjs?v=RL08A';globalThis.MaxxiaFieldCarryModels=FieldCarryModels;
import * as PHKernel from './physics/jolt-scene.mjs?v=AC09D';import * as PHRag from './physics/ragdoll.mjs?v=RH07';globalThis.MaxxiaJoltKernel=PHKernel;globalThis.MaxxiaRagdollKernel=PHRag;
import {MINERAL_FACTION} from './engine/mining-guild.mjs?v=BL09';
import * as MiningModels from './engine/mining-models.mjs?v=BL09';globalThis.MaxxiaMiningModels=MiningModels;
import * as MiningKernel from './engine/mining.mjs?v=BL09';globalThis.MaxxiaMiningKernel=MiningKernel;
import {shelfFacing} from './engine/poi-orientation.mjs';globalThis.MaxxiaShelfFacing=shelfFacing;
import * as Architect from './engine/architect.mjs?v=RL08B';globalThis.MaxxiaArchitect=Architect;
import * as StartCatalogue from './engine/origin-catalogue.mjs';globalThis.MaxxiaOriginCatalogue=StartCatalogue;
import * as StartSites from './engine/origin-sites.mjs';globalThis.MaxxiaOriginSites=StartSites;
import {upDiscoveryAnchor} from './engine/buried-sites.mjs?v=RL08B';globalThis.MaxxiaUPDiscoveryAnchor=upDiscoveryAnchor;
import * as Depths from './engine/living-depths.mjs?v=RL08A';globalThis.MaxxiaDepths=Depths;
import {createBrowserArchive} from './browser-archive.mjs?v=RL08B';
globalThis.MaxxiaArchive=createBrowserArchive();
import * as FactionKernel from './engine/faction-engine.mjs';globalThis.MaxxiaFactionKernel=FactionKernel;
import * as QuestKernel from './engine/quest-machine.mjs?v=RL08';globalThis.MaxxiaQuestKernel=QuestKernel;
import {localLot} from './engine/streets.mjs?v=RL08B';globalThis.iw08Lot=localLot;
import {itinerary} from './engine/routes.mjs?v=LW07A';globalThis.iw07Path=itinerary;
import {review} from './iw06.mjs?v=LW07A';globalThis.iw06Review=review;
globalThis.iw04CallEnabled=true;
import './environment/kestrel.mjs';
import {livestockPose} from './actors/livestock-mesh.mjs';globalThis.MaxxiaLivestockPose=livestockPose;
import * as Husbandry from './engine/husbandry.mjs';globalThis.MaxxiaHusbandry=Husbandry;
import * as Agriculture from './engine/agriculture.mjs?v=ST08';globalThis.MaxxiaAgriculture=Agriculture;
import * as HearthHome from './engine/hearth-home.mjs?v=ST08';globalThis.MaxxiaHearthHome=HearthHome;
import * as LooseCharge from './engine/loose-charge.mjs';globalThis.MaxxiaLooseCharge=LooseCharge;
import * as PhysicalMaterials from './engine/physical-materials.mjs';globalThis.MaxxiaPhysicalMaterials=PhysicalMaterials;
import * as Aetherstone from './engine/aetherstone.mjs?v=BL09';globalThis.MaxxiaAetherstone=Aetherstone;
import * as Crafting from './engine/crafting.mjs?v=BL09';globalThis.MaxxiaCrafting=Crafting;
import {installGraphics,DRAW_DISTANCES} from './engine/graphics-budget.mjs';
import {SolarClock} from './engine/sky.mjs';
globalThis.MaxxiaSolarClock=new SolarClock();
let graphicsStorage;try{graphicsStorage=globalThis.localStorage}catch{}
installGraphics(graphicsStorage);
import * as Workshop from "./workshop/core.mjs";globalThis.MaxxiaWorkshop=Workshop;
import * as WeatherArt from "./environment/weathering.mjs";globalThis.MaxxiaWeatherArt=WeatherArt;
import * as MaterialArt from "./environment/material-art.mjs";globalThis.MaxxiaMaterialArt=MaterialArt;
import * as Hues from "./environment/hues.mjs";globalThis.MaxxiaHues=Hues;
import * as Decoration from "./environment/decoration.mjs";globalThis.MaxxiaDecoration=Decoration;
import * as Author from './environment/author.mjs';globalThis.MaxxiaAuthor=Author;
import * as ArcanaModule from './environment/arcana.mjs';globalThis.MaxxiaArcana=ArcanaModule;
import * as DemolitionModule from './environment/demolition.mjs';globalThis.MaxxiaDemolition=DemolitionModule;
import * as StructureModule from './environment/structure.mjs';globalThis.MaxxiaStructure=StructureModule;
import * as ThermalModule from './environment/thermal.mjs';globalThis.MaxxiaThermal=ThermalModule;
import * as FireModule from './environment/fire.mjs';globalThis.MaxxiaFire=FireModule;
import * as Damage from './environment/damage.mjs';globalThis.MaxxiaDamage=Damage;
import * as Works from './environment/works.mjs';globalThis.MaxxiaWorks=Works;
import * as Logic from './environment/logic.mjs';globalThis.MaxxiaLogic=Logic;
import * as Sensors from './environment/sensors.mjs';globalThis.MaxxiaSensors=Sensors;
import * as Law from './environment/ownership.mjs';globalThis.MaxxiaLaw=Law;
import * as Dead from './environment/remains.mjs';globalThis.MaxxiaDead=Dead;
import * as Plants from './environment/vegetation.mjs';
globalThis.MaxxiaPlants=Plants;
import * as Furniture from './environment/furniture.mjs';
globalThis.MaxxiaFurniture=Furniture;
import * as Decor from './environment/scenery.mjs';
globalThis.MaxxiaDecor=Decor;
import {ItemPoses} from './environment/item-poses.mjs';
globalThis.MaxxiaItemPoses=ItemPoses;
import * as Effort from './environment/exertion.mjs';
globalThis.MaxxiaEffort=Effort;
import * as SupportModule from './environment/support.mjs';
globalThis.MaxxiaSupport=SupportModule;
import * as MotionModule from './environment/motion.mjs';
globalThis.MaxxiaMotion=MotionModule;
import * as MEPhysics from './environment/collision.mjs?v=AC09D';
globalThis.MEPhysics=MEPhysics;
import * as MEAtlas from './environment/atlas.mjs';
globalThis.MEAtlas=MEAtlas;
import * as Space from './environment/spatial.mjs';
globalThis.MaxxiaSpace=Space;
import {Registry,Scenery} from './environment/objects.mjs';
globalThis.MaxxiaRegistry=Registry;globalThis.MaxxiaScenery=Scenery;
import * as ME from './environment/materials.mjs';
globalThis.MaxxiaMaterials=ME;
import {createResourceRuntime} from './resource-residency.mjs';
import {loadResponse,checkedBytes,parseBytes,validateCompiledManifest,decodeAtlasImage,createAtlasLibrary} from './compiled-assets.mjs';
import {createStartupPolicy} from './startup-policy.mjs';
const $=id=>document.getElementById(id),panel=$('panel'),status=$('bootStatus'),titleHTML=panel.innerHTML,dev=$('devToggle');
const load=url=>loadResponse(url+(url.includes('?')?'&':'?')+'v=AR06'),base='assets/compiled/';
const stats={titleMs:performance.now(),creationMs:null,coreMs:null,coreStages:[]};
const mark=(stage,t)=>stats.coreStages.push({stage,ms:performance.now()-t});
window.MaxxiaStartupStats=()=>structuredClone(stats);
const policy=createStartupPolicy(v=>{document.body.dataset.startupState=v;});
let shellPromise=null,manifestPromise=null,shellBusy=false,shellImperial=false,shellMode="demo";
const manifest=()=>manifestPromise??=(load(base+'manifest.json').then(r=>r.json()).then(validateCompiledManifest));
const compiled=(m,name)=>checkedBytes(base+name,m.outputs[name]);
const shell=()=>shellPromise??=manifest().then(m=>compiled(m,'creation-shell.json')).then(parseBytes);
function slotExists(){try{return ['market',...Array.from({length:16},(_,i)=>'al'+String(i+1).padStart(2,'0')),'en07','en06','en05','en04','en03','en02','en01','ms06','ms05','ms04','ms03','ms02','ms01','mx01','ui05','ui04','ui03'].some(v=>['demo','recovery'].some(k=>MaxxiaArchive.read('maxxia-'+v+'-'+k+'-v2')))}catch{return false}}
function iwSlotExists(version=4){try{const prefix=version===4?'maxxia-iw05':'maxxia-iw0'+version;return !!(MaxxiaArchive.read(prefix+'-demo-v2')||MaxxiaArchive.read(prefix+'-recovery-v2'))}catch{return false}}
function flatSlotExists(){try{return !!(MaxxiaArchive.read('maxxia-ut01-flat-demo-v2')||MaxxiaArchive.read('maxxia-ut01-flat-recovery-v2'))}catch{return false}}
function titleShell(){if(!policy.show('title'))return;panel.dataset.screen='title';panel.innerHTML=titleHTML+'<p class="muted" style="font-size:.75em;text-align:center">Build AR06 · Arsenal of the Rustlands</p>';panel.querySelector('[data-action="10"]').disabled=!(flatSlotExists()||slotExists()||[1,2,3,4].some(iwSlotExists));panel.querySelector('button')?.focus();}
function chooseWorld(load=false){if(!policy.show(load?'continue':'worlds'))return;panel.dataset.screen=load?'continue':'worlds';
 const button=(id,label,body,disabled=false)=>'<button class="worldChoice" type="button" data-action="'+id+'" '+(disabled?'disabled':'')+'><span>'+label+'</span><small>'+body+'</small></button>';
 const devMode=MaxxiaDemo.developer();
 const normal=load?button(5,'The Malicite Empire','Continue your latest expedition',!iwSlotExists()):button(4,'The Malicite Empire','Explore twelve provinces, discover ruins and build a home.');
 const extras=load?button(11,'Superflat','Continue your sandbox',!flatSlotExists())+button(1,'Meridian','Continue your original world',!slotExists())+button(8,'Heartlands III','Earlier geology',!iwSlotExists(3))+button(7,'Heartlands II','Earlier atlas',!iwSlotExists(2))+button(6,'Heartlands I','Original world',!iwSlotExists(1)):button(12,'Superflat','An empty building sandbox')+button(0,'Development world','Legacy testing grounds and workshops');
 panel.innerHTML='<h2 id="heading">'+(load?'Continue your journey':'Begin your journey')+'</h2><p class="worldIntro">'+(load?'Choose a saved world.':'A vast world of adventure awaits.')+'</p><div class="worldGrid dp-world">'+normal+'</div>'+((load||devMode)?'<details class="dp-disclosure"><summary>'+(load?'Other and legacy saves':'Developer worlds')+'</summary><div class="worldGrid">'+extras+'</div></details>':'')+'<div class="worldFooter"><button type="button" data-action="13">Back</button></div>';
 panel.querySelector('button:not([disabled])')?.focus();}
function paintStatus(text){status.textContent=text;status.hidden=false;}
function fail(e){console.error(e);paintStatus('Maxxia CB13 could not start: '+e.message+' — reload the page, or check the developer console for the failed resource.');dev.hidden=true;}
async function showShell(kind){if(shellBusy||!['title','worlds','continue','creator','options'].includes(policy.state()))return;shellBusy=true;const t=performance.now();try{const data=await shell();if(!policy.show(kind))return;panel.dataset.screen=kind;panel.innerHTML=data[kind].replace('Who came ashore?','Choose your explorer');if(kind==='creator'){const c=panel.querySelector('.careers');if(c){const origins=[['Warrior','Strength','⚔'],['Artificer','Intelligence','⚙'],['Witch','Willpower','✧'],['Thief','Agility','⚿'],['Ranger','Speed','➶'],['Sentinel','Endurance','⛨'],['Bard','Personality','♫'],['Fortune Seeker','Luck','✦']];c.innerHTML=origins.map(([name,attr,glyph],i)=>'<section><span class="careerIcon">'+glyph+'</span><small>'+attr+'</small><p>'+['Melee and block','Science and ancient technology','Spellcasting and lore','Stealth and locks','Archery and exploration','Armor and endurance','Music and monster diplomacy','Luck and treasure'][i]+'</p><button type="button" data-action="20" data-career="'+name+'">'+name+'</button></section>').join('')+ '<section><span class="careerIcon">✺</span><small>Your own path</small><p>Choose your skills and origin.</p><button type="button" data-action="20" data-career="Custom">Custom class</button></section>';}if(shellImperial||shellMode==='flat'){const label=document.createElement('label');label.className='nameLabel';label.innerHTML='World seed <input id="iwSeed" type="number" min="0" max="4294967295" step="1" value="824719"> '+(shellMode==='flat'?'(Sandbox)':'');panel.querySelector('#name').closest('label')?.after(label);if(shellImperial){const random=document.createElement('button');random.type='button';random.textContent='Random seed';random.onclick=()=>{const old=Number($('iwSeed').value);let seed;do{seed=crypto.getRandomValues(new Uint32Array(1))[0]}while(seed===old);$('iwSeed').value=seed};label.append(random);const advanced=document.createElement('details');advanced.className='dp-disclosure';advanced.innerHTML='<summary>Advanced world options</summary>';label.before(advanced);advanced.append(label);


 }}stats.creationMs=performance.now()-t;}else if(kind==='options'){try{const saved=JSON.parse(localStorage.getItem('maxxia-veyr-options'));if(saved){$('fov').value=Math.max(65,Math.min(100,Number(saved.fov)||75));$('look').value=Math.max(1,Math.min(8,Number(saved.sensitivity)||3));$('invert').checked=!!saved.invert;$('sound').checked=saved.sound!==false;$('combatVolume').value=Number.isFinite(saved.combatVolume)?saved.combatVolume:75;$('stereo').checked=saved.stereo!==false;$('blood').checked=saved.blood!==false;$('reducedFX').checked=!!saved.reducedFX;}}catch{}const keys=panel.querySelector('dl.keys');if(keys){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.innerHTML='<label for="pxDistanceCold">Terrain draw distance</label>';dd.innerHTML='<select id="pxDistanceCold">'+DRAW_DISTANCES.map(n=>'<option value="'+n+'" '+(globalThis.MaxxiaGraphics.config.distance===n?'selected':'')+'>'+n+' m'+(n>128?' (experimental)':'')+'</option>').join('')+'</select>';keys.append(dt,dd);const cfg=MaxxiaDemo.settings();keys.insertAdjacentHTML('beforeend','<dt><label for="dpScaleCold">Interface size</label></dt><dd><select id="dpScaleCold">'+[85,100,115,130].map(v=>'<option '+(v===cfg.scale?'selected':'')+' value="'+v+'">'+v+'%</option>').join('')+'</select></dd><dt><label for="dpHintsCold">Beginner hints</label></dt><dd><input id="dpHintsCold" type="checkbox" '+(cfg.hints?'checked':'')+'></dd><dt><label for="dpDevCold">Developer mode</label></dt><dd><input id="dpDevCold" type="checkbox" '+(cfg.developer?'checked':'')+'> Testing worlds, tools and diagnostics</dd>');if(globalThis.MaxxiaMusic){const music=MaxxiaMusic.settings();keys.insertAdjacentHTML('beforeend','<dt><label for="dpMusicCold">Music soundtrack</label></dt><dd><input id="dpMusicCold" type="checkbox" '+(music.enabled?'checked':'')+'></dd><dt><label for="dpMusicVolumeCold">Music volume</label></dt><dd><input id="dpMusicVolumeCold" type="range" min="0" max="100" value="'+music.volume+'"></dd>')};}}panel.querySelector('button,input,select')?.focus();}catch(e){fail(e);}finally{shellBusy=false;}}
async function core(){
 const start=performance.now();paintStatus('Loading Maxxia: game catalogues and voxel engine…');
 const certifiedBakes={bytes:162019,sha256:'04b93d48145892fd3d30337c7b1c08298fcbb9c042899f272b41f20561984222'};
 let verified=null;
 async function catalogue(n){
  const url='data/'+n+'.json';
  if(n==='MB04Baked'){
   const bytes=await (await load(url)).arrayBuffer();
   const data=parseBytes(bytes);
   if(bytes.byteLength===certifiedBakes.bytes&&globalThis.crypto?.subtle){
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
    if(hash===certifiedBakes.sha256)verified=data;
   }
   return data
  }
  return (await load(url)).json()
 }
 const t=performance.now();const [m,names,order,worker,engine]=await Promise.all([manifest(),load('data/catalogues.json').then(r=>r.json()),load('src/game/load-order.json').then(r=>r.json()),load('src/engine/mesh-worker.js?v=LW07A').then(r=>r.text()),import('./engine/voxel.js?v=LW07A')]);
 mark('manifest and engine',t);const t2=performance.now();
 const [entries,source,meta,frames,imageBytes]=await Promise.all([
  Promise.all(names.filter(n=>n!=='MB05AtlasData').map(async n=>[n,await catalogue(n)])),
  Promise.all(order.map(src=>load(src).then(r=>r.text()))).then(a=>a.join('')),
  compiled(m,'creature-sets.json').then(parseBytes),compiled(m,'creature-frames.bin'),compiled(m,'world-atlas.png')]);
 mark('core fetch, parse and integrity',t2);paintStatus('Preparing Maxxia: compiled sprites and game systems…');
 const t3=performance.now();const image=await decodeAtlasImage(imageBytes,m.static);
 // HU01: optional renderer-only adapter; a failed module load must not break the base game.
 const humanModule=await import('./actors/humanoids.mjs?v=RL08A').catch(err=>{console.warn('HU01 unavailable; using legacy sprites',err);return null});globalThis.MaxxiaHumanoids=humanModule?.api??null;globalThis.MaxxiaHumanoidDispose=humanModule?.dispose;
 globalThis.MaxxiaWolves=(await import('./actors/wolves.mjs').catch(err=>{console.warn('PA01 unavailable; using compact wolf stills',err);return null}))?.api??null;
 globalThis.MaxxiaCapsuleKernel=await import('./engine/aether-capsules.mjs?v=AC09D');
 const equipModule=await import('./actors/equipment-runtime.mjs?v=AR06').catch(err=>{console.warn('EQ01 unavailable; using legacy item art',err);return null});globalThis.MaxxiaEquipment=equipModule?.api??null;globalThis.MaxxiaPhysicalActors=equipModule;
 globalThis.MaxxiaGrowth=(await import('./actors/growth-renderer.mjs?v=LW07A').catch(err=>{console.warn('Growth models unavailable',err);return null}))?.api??null;
 const faunaModule=await import('./actors/fauna.mjs').catch(err=>{console.warn('FA01 unavailable; using placeholders',err);return null});globalThis.MaxxiaFauna=faunaModule?.api??null;globalThis.MaxxiaFaunaGeometry=faunaModule?.createGeometry;
 globalThis.MaxxiaVerifiedBakes=verified;globalThis.MaxxiaData=Object.fromEntries(entries);if(!MaxxiaData.GFFactions.some(d=>d.id==='mineralogy'))MaxxiaData.GFFactions.push(MINERAL_FACTION);if(!MaxxiaData.GFFactions.some(d=>d.id==='aethercorp'))MaxxiaData.GFFactions.push(AETHER_FACTION);for(const f of [...Amusements.FACTIONS,...MaritimeKernel.SEA_FACTIONS])if(!MaxxiaData.GFFactions.some(d=>d.id===f.id))MaxxiaData.GFFactions.push(f);for(const q of [...AETHER_CONTRACTS,...Amusements.CONTRACTS])if(!MaxxiaData.GQQuests.some(t=>t.id===q.id))MaxxiaData.GQQuests.push(q);LivingOrdersKernel.augmentFactions(MaxxiaData.GFFactions);LivingOrdersKernel.augmentQuests(MaxxiaData.GQQuests,MaxxiaData.GFFactions);globalThis.MaxxiaPixels=Object.fromEntries(m.static.sourceIds.map(k=>[k,k]));
 globalThis.MaxxiaResources=createResourceRuntime(globalThis.MaxxiaResidencyOptions);
 globalThis.MaxxiaCompiled=Object.freeze({staticAtlas:Object.freeze({...m.static,image}),atlasLibrary:validator=>createAtlasLibrary(meta,frames,validator,MaxxiaResources.limits)});
 mark('atlas decode',t3);const t4=performance.now();
 let scriptError=null;const onError=e=>{scriptError=e.error??Error(e.message)};window.addEventListener('error',onError);try{const gameScript=document.createElement('script');gameScript.textContent=source+'\n//# sourceURL=maxxia-rpg-combined.js';document.head.append(gameScript);}finally{window.removeEventListener('error',onError)}if(scriptError)throw scriptError;
 await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='src/integration/veyr.js?v=RL08';script.onload=resolve;script.onerror=()=>reject(Error('Failed to load Veyr bridge'));document.head.append(script)});if(!window.MaxxiaRPG)throw Error('RPG bootstrap failed. See browser console.');mark('RPG initialization',t4);
 paintStatus('Initializing native voxel world…');const t5=performance.now();
 const d=$('vxDev'),toggle=()=>{if(!MaxxiaDemo.developer())return;d.hidden=!d.hidden;dev.textContent=d.hidden?'DEV':'CLOSE DEV';document.exitPointerLock?.();document.dispatchEvent(new Event('maxxia-modechange'))};dev.onclick=toggle;document.addEventListener('keydown',e=>{if(e.code==='Backquote'&&MaxxiaDemo.developer()&&!['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)&&!e.target?.isContentEditable){e.preventDefault();toggle()}});
 const editor=document.createElement('button');editor.type='button';editor.textContent='Environment editor';
 editor.onclick=()=>{if(!d.hidden)toggle();window.MaxxiaRPG.authorWindow()};
 $('perfControls').prepend(editor);
 const actorsButton=document.createElement('button');actorsButton.type='button';actorsButton.textContent='HU01: 3D humans on';actorsButton.disabled=!globalThis.MaxxiaHumanoids;
 actorsButton.onclick=()=>{const a=globalThis.MaxxiaHumanoids;if(!a)return;a.setEnabled(!a.getEnabled());actorsButton.textContent='HU01: 3D humans '+(a.getEnabled()?'on':'off');};
 $('perfControls').prepend(actorsButton);
 const wolfButton=document.createElement('button');wolfButton.type='button';wolfButton.textContent='PA01: 3D wolves on';wolfButton.disabled=!globalThis.MaxxiaWolves;
 wolfButton.onclick=()=>{const a=globalThis.MaxxiaWolves;if(!a)return;a.setEnabled(!a.getEnabled());wolfButton.textContent='PA01: 3D wolves '+(a.getEnabled()?'on':'off')};
 $('perfControls').prepend(wolfButton);
 const faunaButton=document.createElement('button');faunaButton.type='button';faunaButton.textContent='FA08: 3D creatures on';faunaButton.disabled=!globalThis.MaxxiaFauna;
 faunaButton.onclick=()=>{const a=globalThis.MaxxiaFauna;if(!a)return;a.setEnabled(!a.getEnabled());faunaButton.textContent='FA08: 3D creatures '+(a.getEnabled()?'on':'off')};
 $('perfControls').prepend(faunaButton);
 engine.bootVoxel(worker);globalThis.MaxxiaFieldCarry?.install();globalThis.MaxxiaCapsules?.install();globalThis.MaxxiaMaritime?.install();if(document.body.dataset.ready!=='true'||document.body.dataset.rpgReady!=='true')throw Error('Native voxel renderer did not initialize: '+(status.textContent||'unknown WebGL failure'));MaxxiaDemo.apply();mark('native initialization',t5);stats.coreMs=performance.now()-start;return window.MaxxiaRPG;
}
let launchPending=false;async function launch(intent){if(launchPending)return;launchPending=true;try{const rpg=await policy.start(core);rpg.startFromShell(intent);}catch(e){fail(e);}}
panel.onclick=e=>{const b=e.target.closest('button[data-action]');if(!b||b.disabled||shellBusy||launchPending)return;const action=Number(b.dataset.action),state=policy.state();
 if(state==='title'){
  if(action===14)launch({kind:'iw04'});else if(action===9)chooseWorld();else if(action===10)chooseWorld(true);else if(action===2){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{if(f.files[0])launch({kind:'import',raw:await f.files[0].text()})}catch(e){fail(e)}};f.click();}else if(action===3)showShell('options');else if(action===15){panel.dataset.screen='credits';panel.innerHTML='<h2 id="heading">Credits</h2><div class="dp-credits"><h3>Maxxia: The Malicite Empire</h3><p>Created by Michael Robinson</p><p>Witches Mirror Games · Public demo</p><p>An open-world fantasy adventure built around exploration, magic, crafting and construction.</p></div><button type="button" data-action="16">Back</button>';}else if(action===16)titleShell();
 }else if(state==='worlds'){
  if(action===13)return titleShell();if(![0,4,12].includes(action)||action!==4&&!MaxxiaDemo.developer())return;
  shellMode=action===4?'normal':action===12?'flat':'demo';shellImperial=shellMode==='normal';const occupied=shellImperial?iwSlotExists():shellMode==='flat'?flatSlotExists():slotExists();
  if(occupied&&!window.confirm('Create a new '+shellMode+' world? This will replace the manual and recovery saves for this world type. Export your existing save first if you want to keep it.'))return;
  if(shellImperial)launch({kind:'origin-picker'});else showShell('creator');
 }else if(state==='continue'){
  if(action===13)titleShell();else if(action===5)launch({kind:'continue-imperial',version:4});else if(action===8)launch({kind:'continue-imperial',version:3});else if(action===7)launch({kind:'continue-imperial',version:2});else if(action===6)launch({kind:'continue-imperial',version:1});else if(action===1)launch({kind:'continue'});else if(action===11)launch({kind:'continue-flat'});
 }else if(state==='creator'){if(action===5)chooseWorld();else if(action===20||action>=0&&action<=4){const seed=shellImperial||shellMode==='flat'?Number($('iwSeed').value):824719;if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295){paintStatus('Enter a seed between 0 and 4294967295.');return;}launch({kind:'creation',action,career:b.dataset.career,name:$('name').value,rig:$('mi08Rig').value,imperial:shellImperial,mode:shellMode,seed});}}
 else if(state==='options'){if(action===0){const settings={fov:Number($('fov').value),sensitivity:Number($('look').value),invert:$('invert').checked,sound:$('sound').checked,combatVolume:Number($('combatVolume').value),stereo:$('stereo').checked,blood:$('blood').checked,reducedFX:$('reducedFX').checked};try{localStorage.setItem('maxxia-veyr-options',JSON.stringify(settings))}catch{}if($('pxDistanceCold'))globalThis.MaxxiaGraphics.set({distance:Number($('pxDistanceCold').value)});if($('dpDevCold'))MaxxiaDemo.set({developer:$('dpDevCold').checked,scale:Number($('dpScaleCold').value),hints:$('dpHintsCold').checked});if($('dpMusicCold')&&globalThis.MaxxiaMusic)MaxxiaMusic.configure({enabled:$('dpMusicCold').checked,volume:Number($('dpMusicVolumeCold').value)});}titleShell();}
};
titleShell();MaxxiaArchive.init().then(ok=>{if(policy.state()==='title'&&!launchPending)titleShell();if(!ok){console.warn('Maxxia: browser saves unavailable; export a save file.',MaxxiaArchive.problem());paintStatus('Browser storage is unavailable. You can play, but export a save file to keep progress.');}});document.body.dataset.shellReady='true';
