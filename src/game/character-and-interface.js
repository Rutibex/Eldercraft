

const dpDev=()=>globalThis.MaxxiaDemo?.developer()!==false;
let s=null, page='title', keys=new Set(), actions=[], messageUntil=0, currentTarget=null, enemyCooldown=0, hitUntil=0, legacyDuration=420;

const saveKey='maxxia-market-demo-v2';
const recoveryKey='maxxia-market-recovery-v2';
const iwSaveKey='maxxia-iw01-demo-v2',iwRecoveryKey='maxxia-iw01-recovery-v2',iw02SaveKey='maxxia-iw02-demo-v2',iw02RecoveryKey='maxxia-iw02-recovery-v2',iw03SaveKey='maxxia-iw03-demo-v2',iw03RecoveryKey='maxxia-iw03-recovery-v2',iw03bSaveKey='maxxia-iw05-demo-v2',iw03bRecoveryKey='maxxia-iw05-recovery-v2';let iwCreation=false,iwSeed=824719,utCreationMode='demo',utFreshWorld=false;
const flatSaveKey='maxxia-ut01-flat-demo-v2',flatRecoveryKey='maxxia-ut01-flat-recovery-v2';
function utFlat(){return window.MaxxiaEngine?.worldMode?.()==='flat'}
function utMode(){return window.MaxxiaEngine?.worldMode?.()||(iwActive()?'normal':'demo')}
const readSaved=k=>globalThis.MaxxiaArchive?MaxxiaArchive.read(k):localStorage.getItem(k);
function readFlatSlot(recovery=false){try{return recovery?readSaved(flatRecoveryKey):readSaved(flatSaveKey)||readSaved(flatRecoveryKey)}catch{return null}}
function iwActive(){return !!window.MaxxiaEngine?.isImperial?.()}
function iwOutside(x,z){return utFlat()||iwActive()&&!MaxxiaEngine.imperialHeritage(x,z)}
function iwVersion(){return MaxxiaEngine?.imperialVersion?.()||1}
function iwKeys(version=iwVersion()){return version===4?[iw03bSaveKey,iw03bRecoveryKey]:version===3?[iw03SaveKey,iw03RecoveryKey]:version===2?[iw02SaveKey,iw02RecoveryKey]:[iwSaveKey,iwRecoveryKey]}
function readImperialSlot(recovery=false,version=4){try{const [a,b]=iwKeys(version);return recovery?volatileSnapshots[b]||readSaved(b):readSaved(a)||volatileSnapshots[b]||readSaved(b)}catch{return null}}
function currentRecovery(){return utFlat()?readFlatSlot(true):iwActive()?readImperialSlot(true,iwVersion()):readRecovery()}
function currentManual(){try{return utFlat()?readSaved(flatSaveKey):iwActive()?readSaved(iwKeys()[0]):readSlot()}catch{return null}}
function readCurrentSlot(){return utFlat()?readFlatSlot():iwActive()?readImperialSlot(false,iwVersion()):readSlot()||readRecovery()}
function button(label,action,disabled=false){
 const i=actions.push(action)-1;
 return '<button type="button" data-action="'+i+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
}
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
panel.onclick=e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled)actions[Number(b.dataset.action)]?.()};
const stack=[];
function windowUI(id,title,build){
 if(!dpDev()&&(['legacyPause','aether','demoDestinations','tools','foundry','armoryLab','academy','tutor','banker','nexusMarket','md07'].includes(id)||id==='objects'&&(/^(Transform ·|Architecture · Mesh audit|Northwest range|Continuous terrain|North terrace · Roads|South cove · Shore|East ridge · Mountains|Hollow Hill · Caves|Northwest field · Earthworks|Support bridge|South Cove · Buoyancy|Mesh workshop|The mason’s yard|Burn court · Fire|Thermal court|Destructible gateway|Field magic|Object register|Physics & persistence|Environment editor|Garden clock)/i.test(String(title))))){note('Enable Developer mode in Options to use this test interface.');return false}
 if(grip)letGo();
 cancelArsenal(false);
 panel.dataset.screen=id;panel.onkeydown=null;
 if(['title','creator','death'].includes(id))stack.length=0;
 else if((!['play','death'].includes(page)||page==='death'&&id==='combatLog')&&page!==id&&panel.innerHTML){
  stack.push({mi23Context:mi23InventoryPages.has(page)?mi23RenderedContext:null,page,nodes:[...panel.childNodes],actions,scroll:panel.scrollTop,fields:[...panel.querySelectorAll('input,select,textarea')].map(el=>[el.value,el.checked]),focus:[...panel.querySelectorAll('button,input,select,textarea')].indexOf(document.activeElement)});
 }
 page=id;keys.clear();document.dispatchEvent?.(new Event('maxxia-modechange'));if(document.pointerLockElement)document.exitPointerLock();
 shade.hidden=false;actions=[];
 panel.innerHTML='<h2 id="heading">'+mi23ServiceTitle(id,title)+'</h2>'+build();mi23PanelReady();panel.setAttribute('aria-labelledby','heading');
 if(id==='iteminfo'){panel.querySelector('#heading')?.focus({preventScroll:true});panel.scrollTop=0}else (panel.querySelector('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea')||panel.querySelector('#heading'))?.focus({preventScroll:true});
}
function play(){mi19Preview=null;mi19RestUID=null;stack.length=0;page='play';document.dispatchEvent?.(new Event('maxxia-modechange'));shade.hidden=true;hud.hidden=false;keys.clear();updateHUD()}
function note(t){$('notice').textContent=t;mi23LastMessage=String(t);mi23Status(mi23LastMessage);messageUntil=performance.now()+3200}
let quickArchiveBusy=false;
function save(){
 if(globalThis.MaxxiaArchive){try{const owner=s,persisted=MB01.serializable(s);validateWorld(persisted);const key=utFlat()?flatSaveKey:iwActive()?iwKeys()[0]:saveKey;note('Saving in your browser…');writeSnapshot(key,persisted).then(()=>{if(s===owner){note('Game saved.');cue('confirm')}}).catch(e=>{if(s===owner)note('Browser save failed. Export a save file: '+e.message)});return true}catch(e){note('Save failed: '+e.message);return false}}
 try{const persisted=MB01.serializable(s);validateWorld(persisted);writeSnapshot(utFlat()?flatSaveKey:iwActive()?iwKeys()[0]:saveKey,persisted);note('Game saved.');cue('confirm');return true}
 catch{if(iwActive()&&globalThis.iw04World&&!quickArchiveBusy){const owner=s,world=globalThis.iw04World;quickArchiveBusy=true;note('Saving to the World archive…');const state=combinedSave(MB01.serializable(s));iw04Call('save',{world,name:'Quick save · '+new Date().toISOString().slice(0,16).replace('T',' '),state,seed:MaxxiaEngine.imperialSeed()}).then(()=>{if(s===owner){note('Saved to World archive.');cue('confirm')}}).catch(e=>{if(s===owner)note('Archive save failed: '+e.message)}).finally(()=>quickArchiveBusy=false);return false}note(quickArchiveBusy?'World archive save in progress.':'Browser storage unavailable. Export your save under Pause → Load / manage saves.');return false}
}
function readSlot(){try{return readSaved(saveKey)||readSaved('maxxia-al16-demo-v2')||readSaved('maxxia-al15-demo-v2')||readSaved('maxxia-al14-demo-v2')||readSaved('maxxia-al13-demo-v2')||readSaved('maxxia-al12-demo-v2')||readSaved('maxxia-al11-demo-v2')||readSaved('maxxia-al10-demo-v2')||readSaved('maxxia-al09-demo-v2')||readSaved('maxxia-al08-demo-v2')||readSaved('maxxia-al07-demo-v2')||readSaved('maxxia-al06-demo-v2')||readSaved('maxxia-al05-demo-v2')||readSaved('maxxia-al04-demo-v2')||readSaved('maxxia-al03-demo-v2')||readSaved('maxxia-al02-demo-v2')||readSaved('maxxia-al01-demo-v2')||readSaved('maxxia-en07-demo-v2')||readSaved('maxxia-en06-demo-v2')||readSaved('maxxia-en05-demo-v2')||readSaved('maxxia-en04-demo-v2')||readSaved('maxxia-en03-demo-v2')||readSaved('maxxia-en02-demo-v2')||readSaved('maxxia-en01-demo-v2')||readSaved('maxxia-ms06-demo-v2')||readSaved('maxxia-ms05-demo-v2')||readSaved('maxxia-ms04-demo-v2')||readSaved('maxxia-ms03-demo-v2')||readSaved('maxxia-ms02-demo-v2')||readSaved('maxxia-ms01-demo-v2')||readSaved('maxxia-mx01-demo-v2')||readSaved('maxxia-ui05-demo-v2')||readSaved('maxxia-ui04-demo-v2')||readSaved('maxxia-ui03-demo-v2')}catch{return null}}
function importSave(){const f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{if(f.files[0]&&!load(await f.files[0].text()))note('Invalid or incompatible save.')};f.click()}
function exportSave(){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify(combinedSave(MB01.serializable(s)))],{type:'application/json'}));a.href=url;a.download=utFlat()?'Maxxia-Superflat-save.json':iwActive()?'Maxxia-Heartlands-save.json':'Maxxia-Demo-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function iw04Call(action,args={}){
 if(globalThis.MaxxiaArchive)return MaxxiaArchive.call(action,args);
 const response=await fetch('/iw04',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...args})})
 if(!response.ok)throw Error('Run the included Start Maxxia.bat on 127.0.0.1')
 const result=await response.json()
 if(result.error)throw Error(result.error)
 return result.result
}
async function iw04Shelf(inGame=false,message=''){
 const origin=page
 try{
  const {slots,stats}=await iw04Call('list')
  const world=inGame?globalThis.iw04World:null
  const atlas=world?await iw04Call('inspect',{world}):null
  if(page!==origin)return
  const run=fn=>async()=>{try{await fn()}catch(e){note(e.message)}}
  windowUI('iw04','World archive',()=>{
   let out='<div class="row">'+back()+'</div><p>'+esc(message)+'</p>'
   if(atlas){
    out+='<h3>Your current world</h3><div class="row"><input id="branchName" maxlength="64" placeholder="Name this snapshot">'+button('Save new slot',run(async()=>{
     const name=$('branchName').value
     const state=combinedSave(MB01.serializable(s))
     const id=await iw04Call('save',{world,name,state,seed:MaxxiaEngine.imperialSeed()})
     if(page==='iw04')iw04Shelf(true,'Saved slot '+id)
    }))+'</div>'+(dpDev()?'<details><summary>Bound content · '+Object.keys(atlas.records).length+' records</summary>':'')
    if(dpDev()&&atlas.placement){
     const layout=atlas.placement
     out+='<p>'+esc(layout.scenario)+' · '+layout.spacing+' m spacing · '+layout.sites.length+' reservations</p>'
     for(const r of layout.sites)out+='<p>'+esc(r.name)+' · '+esc(r.layer)+' · XYZ '+esc(r.box.slice(0,3).join(', '))+' to '+esc(r.box.slice(3).join(', '))+'</p>'
    }
    for(const [id,r] of (dpDev()?Object.entries(atlas.records):[])){
     out+='<p><strong>'+esc(r.name)+'</strong> · '+esc(r.role||r.province||r.district)+' · '+esc(atlas.choices[id])+'<br>'+esc(id)+' v'+r.version+' · '+esc(r.home||r.layer||r.owner)+'<br>'+esc(r.greeting||r.description||'')+'</p>'
    }
    if(dpDev())out+='</details>'
   }
   out+='<p>'+slots.length+' named save'+(slots.length===1?'':'s')+'</p>'+(dpDev()?'<small>'+stats[0][0]+' worlds · '+stats[1][0]+' shared blocks · '+Math.ceil(stats[1][1]/1024)+' KiB</small>':'')
   if(!slots.length)out+='<p>After starting a world, use Pause → Load / manage saves → Named saves.</p>'
   for(const [id,name,key] of slots){
    out+='<div class="dp-save-row"><strong>'+esc(name)+'</strong>'+(dpDev()?' · #'+id+' · '+esc(key.slice(0,10)):'')+button('Load',run(async()=>{
     if(inGame&&!confirm('Replace current play? Unsaved progress will be lost.'))return
     const state=await iw04Call('load',{id})
     if(page==='iw04'&&!load(JSON.stringify(state)))note('Incompatible snapshot')
    }))+button('Delete',run(async()=>{
     if(!confirm('Delete slot '+id+' permanently?'))return
     await iw04Call('remove',{id})
     if(page==='iw04')iw04Shelf(inGame,'Deleted slot '+id)
    }))+'</div>'
   }
   return out
  })
 }catch(e){note(e.message)}
}
const dpCommunityLink=()=>'<a class="dp-community-link" href="https://discord.gg/c6QQsGUF3d" target="_blank" rel="noopener noreferrer"><span>✦ Join the Maxxia Discord</span><small>Community · feedback · updates ↗</small></a>';
function title(){MC16.reset();hud.hidden=true;windowUI('title','<span class="imprint">WITCHES MIRROR GAMES</span><span class="wordmark">Maxxia</span><span class="maintitle">The Malicite Empire</span>',()=>'<p class="tagline">Twelve provinces of ruins, magic and machinery</p><div class="titleActions">'+button('New game',()=>worldPicker(false))+button('Continue',()=>worldPicker(true),!(readCurrentSlot()||readFlatSlot()||readSlot()||readRecovery()||[1,2,3,4].some(v=>readImperialSlot(false,v))))+button('Saved worlds',()=>iw04Shelf(false))+'<div class="titleSecondary">'+button('Options',options)+button('Import save',importSave)+'</div>'+button('Credits',()=>windowUI('credits','Credits',()=>'<div class="dp-credits"><h3>Maxxia: The Malicite Empire</h3><p>Created by Michael Robinson</p><p>Witches Mirror Games · Public demo</p></div>'+button('Back',title)))+dpCommunityLink()+'</div><div class="byline">By Michael Robinson · Public demo</div>');}
function worldPicker(continuing=false){
 const rows=[['normal','The Malicite Empire','Explore twelve provinces, discover ruins and build a home.',()=>readImperialSlot(false,4)],['flat','Superflat','An empty building sandbox.',()=>readFlatSlot()],['demo','Meridian','Legacy testing grounds and workshops.',()=>readSlot()||readRecovery()]];
 const start=(mode,read)=>{if(mode!=='normal'&&!dpDev())return;if(read()&&!window.confirm('Create a new world? This replaces the manual and recovery save for this world type. Export or name the previous save first.'))return;utFreshWorld=true;if(mode==='normal')StartScenario.open(true);else{StartScenario.clear();creator(false,824719,mode)}};
 const tile=([mode,label,desc,read])=>'<section class="worldTile"><h3>'+label+'</h3><p>'+desc+'</p>'+button(continuing?'Continue':'Begin',continuing?()=>{if(!load(read()))note('No valid save.');}:()=>start(mode,read),continuing&&!read())+'</section>';
 windowUI(continuing?'continue':'worlds',continuing?'Continue your journey':'Begin your journey',()=>'<div class="worldGrid dp-world">'+tile(rows[0])+'</div>'+((continuing||dpDev())?'<details class="dp-disclosure"><summary>'+(continuing?'Other and legacy saves':'Developer worlds')+'</summary><div class="worldGrid">'+rows.slice(1).map(tile).join('')+'</div>'+(continuing?[3,2,1].map(v=>button('Earlier Heartlands '+v,()=>{if(!load(readImperialSlot(false,v)))note('No valid save.');},!readImperialSlot(false,v))).join(' '):'')+'</details>':'')+'<div class="worldFooter">'+button('Back',title)+'</div>');
}
function readRecovery(){try{return readSaved(recoveryKey)||readSaved('maxxia-al16-recovery-v2')||readSaved('maxxia-al15-recovery-v2')||readSaved('maxxia-al14-recovery-v2')||readSaved('maxxia-al13-recovery-v2')||readSaved('maxxia-al12-recovery-v2')||readSaved('maxxia-al11-recovery-v2')||readSaved('maxxia-al10-recovery-v2')||readSaved('maxxia-al09-recovery-v2')||readSaved('maxxia-al08-recovery-v2')||readSaved('maxxia-al07-recovery-v2')||readSaved('maxxia-al06-recovery-v2')||readSaved('maxxia-al05-recovery-v2')||readSaved('maxxia-al04-recovery-v2')||readSaved('maxxia-al03-recovery-v2')||readSaved('maxxia-al02-recovery-v2')||readSaved('maxxia-al01-recovery-v2')||readSaved('maxxia-en07-recovery-v2')||readSaved('maxxia-en06-recovery-v2')||readSaved('maxxia-en05-recovery-v2')||readSaved('maxxia-en04-recovery-v2')||readSaved('maxxia-en03-recovery-v2')||readSaved('maxxia-en02-recovery-v2')||readSaved('maxxia-en01-recovery-v2')||readSaved('maxxia-ms06-recovery-v2')||readSaved('maxxia-ms05-recovery-v2')||readSaved('maxxia-ms04-recovery-v2')||readSaved('maxxia-ms03-recovery-v2')||readSaved('maxxia-ms02-recovery-v2')||readSaved('maxxia-ms01-recovery-v2')||readSaved('maxxia-mx01-recovery-v2')||readSaved('maxxia-ui05-recovery-v2')||readSaved('maxxia-ui04-recovery-v2')||readSaved('maxxia-ui03-recovery-v2')}catch{return null}}
function checkpoint(){if(globalThis.MaxxiaFoldTransition)return;try{const persisted=MB01.serializable(s);validateWorld(persisted);const pending=writeSnapshot(utFlat()?flatRecoveryKey:iwActive()?iwKeys()[1]:recoveryKey,persisted);pending?.catch(e=>{if(!checkpointFailed){note('Browser recovery is in memory only. Export a save file.');console.warn(e)}checkpointFailed=true})}catch(e){if(!checkpointFailed){note('Recovery held in memory. Save to World archive.');console.warn(e)}checkpointFailed=true}}
function chapter(title,subtitle){
 const el=$('chapter');
 el.innerHTML='<span>'+esc(subtitle)+'</span><strong>'+esc(title)+'</strong>';
 el.hidden=false;
 el.classList.remove('arrive');void el.offsetWidth;el.classList.add('arrive');
}
const careerCopy=Object.fromEntries(Object.entries(LV.config).map(([k,d])=>[k,[d.attribute,d.major.join(' · '),['⚔','⚙','✧','⚿','➶','⛨','♫','✦'][LV.index[d.attribute]]]]));
function creator(imperial=false,seed=824719,mode=imperial?'normal':'demo'){iwCreation=imperial===true;iwSeed=seed;utCreationMode=mode;mi08CreationRig='classic';
 windowUI('creator','Choose your explorer',()=>((iwCreation&&StartScenario.chosen())?StartScenario.caption():'')+'<label class="nameLabel">Name <input id="name" maxlength="28" value="Wayfarer"></label>'+((iwCreation||utCreationMode==='flat')?'<details class="dp-disclosure"><summary>Advanced world options</summary><label class="nameLabel">World seed <input id="iwSeed" type="number" min="0" max="4294967295" step="1" value="'+iwSeed+'"> '+(utCreationMode==='flat'?'(Sandbox)':'')+'</label></details>':'')+mi08CreationControl()+RH.creatorHTML()+'<div class="careers">'+Object.keys(LV.config).map(k=>{
  const [motto,detail,glyph]=careerCopy[k];
  return '<section><span class="careerIcon">'+glyph+'</span><small>'+motto+'</small><p>'+detail+'</p>'+button(k,()=>begin(k,$('name').value))+'</section>'
 }).join('')+'</div><div class="row">'+(iwCreation?button('Random seed',()=>{const old=Number($('iwSeed').value);do{iwSeed=crypto.getRandomValues(new Uint32Array(1))[0]}while(iwSeed===old);$('iwSeed').value=iwSeed}):'')+button('Design a custom class',()=>{RH.capture();mi08CreationRig=$('mi08Rig').value;if(iwCreation||utCreationMode==='flat')iwSeed=Number($('iwSeed').value);custom($('name').value)})+button('Back',()=>iwCreation&&StartScenario.chosen()?StartScenario.scenarios():worldPicker(false))+'</div>');RH.bindCreator();
}
function custom(name){
 const choices=(rank,i)=>'<label>'+rank+' '+(i+1)+'<select class="skill">'+Object.entries(LV.groups).map(([g,ks])=>'<optgroup label="'+g+'">'+ks.map(k=>'<option '+(k===LV.skills[i+(rank==='Minor'?5:0)]?'selected':'')+'>'+k+'</option>').join('')+'</optgroup>').join('')+'</select></label>';
 windowUI('custom','Custom class',()=>'<label>Career name <input id="career" maxlength="24" value="Adventurer"></label><label>Favored attribute <select id="lvOrigin">'+LV.attrs.map(k=>'<option>'+k+'</option>').join('')+'</select></label><p>Choose five Major and five Minor skills. Any ten permanent increases among them qualify you to level after resting.</p><div class="grid">'+Array.from({length:5},(_,i)=>choices('Major',i)).join('')+Array.from({length:5},(_,i)=>choices('Minor',i)).join('')+'</div><p id="error" role="status"></p>'+button('Begin',()=>{const fields=[...panel.querySelectorAll('.skill')].map(x=>x.value);if(new Set(fields).size!==10){$('error').textContent='Each skill must be unique.';return}begin('Custom',name,{groups:[fields.slice(0,5),fields.slice(5)],c:$('career').value,origin:$('lvOrigin').value})})+' '+button('Back',()=>creator(iwCreation,iwSeed,utCreationMode)));
}
function begin(k,name,customData){
 RH.capture();
 if(iwCreation && globalThis.iw04CallEnabled){
  const origin=page, seed=page==='creator'?Number($('iwSeed').value):iwSeed
  if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295)return note('Invalid seed')
  const controls=[...panel.querySelectorAll('button:enabled,input:enabled,select:enabled')]
  controls.forEach(el=>el.disabled=true)
  return globalThis.iw06Review(seed,iw04Call,()=>page===origin && controls[0]?.isConnected).then(id=>{
   if(id && page===origin && controls[0]?.isConnected){globalThis.iw04World=id; iw04Start(k,name,customData)}
  }).catch(e=>note(e.message)).finally(()=>controls.forEach(el=>el.disabled=false))
 }
 globalThis.iw07Network=null;globalThis.iw04World=null
 return iw04Start(k,name,customData)
}
function iw04Start(k,name,customData){if(iwCreation||utCreationMode==='flat'){const seed=page==='creator'?Number($('iwSeed').value):iwSeed;if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295){note('World seed must be an integer from 0 to 4294967295.');return}iwSeed=seed;if(utCreationMode==='flat')window.MaxxiaEngine.newFlat(seed);else window.MaxxiaEngine.newImperial(seed)}else window.MaxxiaEngine?.newVeyr();const rig=$('mi08Rig')?.value||mi08CreationRig;if(!mi08RigValid(rig))return;
 const preset=LV.classFor(k),groups=customData?.groups??LV.preset(k);
 const advance=customData?.adv, drawback=customData?.dis;
 const maxHP=16,maxSP=8,defaultWeapon=preset?.weapon??(groups[0].includes('Long Blade')?'sword':'knife');
 const skills=LV.initial(groups),origin=LV.startFor(k,customData?.origin);
 const normal=buildLoadout(preset?.gear??'Merchant',defaultWeapon),loadout=(iwCreation&&StartScenario.chosen()?StartScenario.legacyLoadout(k,defaultWeapon,normal):{...normal,weapon:defaultWeapon}),weapon=loadout.weapon;
 s={version:1,bodyRig:rig,name:name.trim()||'Wayfarer',career:customData?.c.trim()||k,groups,advance,drawback,skills,progress:{},loc:'island',x:(iwCreation||utCreationMode==='flat')?.5:1504.5,y:(iwCreation||utCreationMode==='flat')?(globalThis.iw07Network?.terrainVersion===6?-189.5:.5):1206.5,feet:10,a:iwCreation||utCreationMode==='flat'?(globalThis.iw07Network?.terrainVersion===6?-Math.PI/2:0):-1.57,bag:loadout.bag,worn:loadout.worn,cartBag:{},equipped:weapon,gold:75,hp:maxHP,maxHP,sp:maxSP,maxSP,fatigue:12,hours:8,flags:{me01:true,dpGuideStarted:iwCreation&&utCreationMode==='normal'},seen:{},ready:true,spell:'Spark'};
 MC01.reset();mi23Reset();materialShop='base';s=attachViews(convertLegacy(JSON.parse(JSON.stringify(s)),(globalThis.MaxxiaFoldSeed?.seed??(crypto.getRandomValues(new Uint32Array(1))[0]||1))));LV.initialize(s,origin);if(!iwCreation||StartScenario.classKit())LVServices.starter(k);if(customData){const a=Object.fromEntries(LV.attrs.map(k=>[k,k===origin?55:38]));s.attributes=a;s.hp=s.maxHP=Math.floor((a.Strength+a.Endurance)/2);s.sp=s.maxSP=a.Intelligence;s.inventoryState.inventories.bag.capacity=Math.max(s.inventoryState.inventories.bag.capacity,a.Strength*5000)}RH.initialize(s);selectedPileId=null;uiSelected={uid:null,source:'bag'};inventoryTab='All';grantRenewal(s);AL01.migrate(s);UT.reset();Wilds.stageOrigin(null);enterArea();meStart();GQ.reset(true);let originIntro=null;if(iwCreation&&StartScenario.chosen())originIntro=StartScenario.install();RH.fit(s);play();UT.startWorld();FieldBook.arrive();checkpoint();if(utFreshWorld){utFreshWorld=false;save()}if(utFlat()){lastDistrict='Superflat';updateHUD();chapter('Superflat','Empty testing world · F2 Aetherstone workshop');note('Build freely · F2 devices · Home returns to origin')}else if(iwActive()){lastDistrict=MaxxiaEngine.imperialLabel(s.x,s.y);updateHUD();const o=s.startOrigin;chapter(o?.name??'Malidor Heartlands',o?'Your new life begins':'Your journey begins');note('WASD move · E interact · Tab inventory · M map');if(originIntro)StartScenario.startIntro(originIntro)}else{chapter('The Meridian','Meridian Market · 16 merchants and a banker');note('E · Trade at a stall    Esc · Meridian Market    Home · Nexus')}
}
const hudButtons={character:()=>Meridian.open(0),inventory:()=>Meridian.open(1),spellbook:()=>Meridian.open(2),map:()=>Meridian.map(false),journal:journal,pause:pause,status:statusWindow,rest:restWindow,travel:()=>Meridian.map(true)};
hud.onclick=e=>{const k=e.target.closest('[data-key]')?.dataset.key;if(page==='play'&&k)hudButtons[k]?.()};


function closeWindow(){
 const prev=stack.pop();if(prev?.page==="exchange"){Field.redraw();return}if(prev?.page==='desk'){Meridian.open();return}
 if(prev){mi23Restore(prev.mi23Context);page=prev.page;document.dispatchEvent?.(new Event('maxxia-modechange'));panel.dataset.screen=page;panel.replaceChildren(...prev.nodes);actions=prev.actions;panel.querySelectorAll('input,select,textarea').forEach((el,i)=>{if(prev.fields[i]){el.value=prev.fields[i][0];if(el.type==='checkbox')el.checked=prev.fields[i][1]}});panel.scrollTop=prev.scroll;panel.querySelectorAll('button,input,select,textarea')[prev.focus]?.focus();if(page==='combatLog')MC16.log();else if(page==='character')character();else if(page==='dialogue'&&conversation)showConversation();else if(['inventory','chest','trade'].includes(page))inventory(prev.mi23Context?.mode??(page==='chest'?true:page==='trade'?'shop':false));return}
 if(s&&s.hp>0)play();else title();
}
function back(){return exitButton()}
// IW07. Quotes show all transfers. Only an intact nearby post can issue a ticket.
// The shared graph holds identities. Only introductions are per character.
// Resolve only actors near the camera. Patrols are indexed by the circuit,
// independently of the guard's assigned council hall.
let iwPatrolTime=0,iwPoseFrame=false
const iw11Tiles=new WeakMap(),iwProps=new Map()
function iwThing(templateId){
 if(!iwProps.has(templateId))iwProps.set(templateId,MaxxiaItemCore.makeInstance(CAT,templateId,'uid:preview',{}))
 return iwProps.get(templateId)
}
function iwPatrol(p,id){
 const [x,z,phase]=p.patrol,t=(NPCSocial.patrolClock(id,iwPatrolTime)*1.35+phase)%72,i=Math.floor(t/18),u=t%18
 return [x+[u,18,18-u,0][i]-.5,z+[0,u,18,18-u][i]-.5,Math.PI/2-i*Math.PI/2]
}
function iw11Nearby(visit,decorate,raw=false){
 const c=globalThis.iw07Network?.census
 if(!c||!iwActive()||s.loc!=='island')return
 let tiles=iw11Tiles.get(c)
 if(!tiles){
  tiles=new Map();iw11Tiles.set(c,tiles)
  function insert(x,z,row){
   const key=(x>>5)+','+(z>>5)
   if(!tiles.has(key))tiles.set(key,[])
   tiles.get(key).push(row)
  }
  for(const a of Object.values(c.sites)){
   if(a.decor?.length)insert(a.x,a.z,{a})
   for(const [k,id] of a.staff.entries()){
    const p=c.people[id],side=(k%2?1:-1)*(1+Math.floor(k/2)%3),depth=1+Math.floor(k/6)
    const [x,z]=p.station||[a.x+side*a.vz-depth*a.vx,a.z-side*a.vx-depth*a.vz]
    insert(...(p.patrol?[p.patrol[0]+9,p.patrol[1]+9]:[x,z]),{a,id,x,z,p})
   }
  }
 }
 const [px,py,pz]=MaxxiaEngine.position().feet,street=StreetLife.nearby(globalThis.iw07Network,[px,py,pz],iwPatrolTime,globalThis.MaxxiaSolarClock?.time(s)??s.hours);
 if(py>=-65)for(let i=(px-46)>>5;i<=(px+46)>>5;i++)for(let j=(pz-46)>>5;j<=(pz+46)>>5;j++){
  for(const {a,id,x,z,p} of tiles.get(i+','+j)||[]){
   if(!p){if(decorate&&Math.hypot(px-a.x,py-a.y,pz-a.z)<26)decorate(a);continue}
   if(street.ids.has(id)||globalThis.MaxxiaRadiant?.managed(id))continue;
   const [X,Z,yaw]=p.patrol?iwPatrol(p,id):[x+.5,z+.5,Math.atan2(px-x-.5,pz-z-.5)]
   const Y=p.stationY??a.y,dist=Math.hypot(px-X,py-Y,pz-Z)
   if(dist<30&&!GQ.overlay(id)){const a=raw?[X,Y,Z,yaw]:NPCSocial.resolve(id,X,Y,Z,yaw);visit(id,p,...a,Math.hypot(px-a[0],py-a[1],pz-a[2]))}
  }
 }
 // These are existing household residents; while walking outside they
 // appear only at their actual street position, never at a second indoor copy.
 for(const r of street.routes){
  if(GQ.overlay(r.id)||globalThis.MaxxiaRadiant?.managed(r.id))continue;
  const sample=StreetLife.sample(r,iwPatrolTime),live=NPCSocial.streetPose(r.id);
  // Rendering only offers collision-certified active walkers. The raw
  // simulation activates an unobserved route sample before it is visible.
  if(!raw&&!live)continue;
  const p=live?.p??sample.p,yaw=live?.yaw??sample.yaw,d=Math.hypot(px-p[0],py-p[1],pz-p[2]);
  if(d<40)visit(r.id,{...r.p,streetRoute:r,streetSample:sample},...p,yaw,d)
 }
 globalThis.MaxxiaRadiant?.nearby(visit,raw,[px,py,pz]);
 globalThis.MaxxiaRealms?.nearby(visit,raw,[px,py,pz]);
 // Local resident identities at repeat sites are deterministic; the authored
 // census stays immutable and unvisited residents never occupy save space.
 if(!raw)for(const r of [...StartScenario.siteRows(px,py,pz,42),...(py<0?(MaxxiaEngine.deepPOIs?.(px,py,pz,42,16)||[]):[]),...(py<-65?(MaxxiaEngine.underworldSites?.(px,py,pz,42)||[]):(MaxxiaEngine.imperialPOIs?.(px,pz,42)||[]))]){
  for(const n of r.npcs){
   const seed=r.residents?.find(a=>a.id===n.id),person=c.people[seed?.source]??(r.underworld||seed?.role?Object.values(c.people).find(p=>p.role===(seed?.role??n.role)):null);if(!person)continue
   const [x,y,z]=n.p,X=x+.5,Z=z+.5,dist=Math.hypot(px-X,py-y,pz-Z);if(dist>=30||r.deepLandmark&&(!MaxxiaEngine.backgroundTerrainReady?.([x,y-1,z],[x,y+2,z])||MaxxiaEngine.mxRead([x,y,z])!==0||MaxxiaEngine.mxRead([x,y+1,z])!==0||!MaxxiaEngine.structureRead([x,y-1,z]).solid))continue
   const h=[...n.id].reduce((k,c)=>Math.imul(k^c.charCodeAt(0),16777619)>>>0,2166136261),given=['Mara','Tamsin','Alda','Fen','Bren','Runa','Kest','Nessa','Iona','Venn','Pell','Nell']
   const p={...person,name:n.name??(given[h%given.length]+' of '+(r.shortName??r.name.split(' ')[0])),wildernessSite:r.id,disposition:44+h%19,look:h%5,patrol:null}
   if(!GQ.overlay(n.id)){const yaw=Math.atan2(px-X,pz-Z),a=raw?[X,y,Z,yaw]:NPCSocial.resolve(n.id,X,y,Z,yaw);visit(n.id,p,...a,Math.hypot(px-a[0],py-a[1],pz-a[2]))}
  }
 }
 if(!raw)GQ.overlayVisit(visit);
}
function iw11Draw(add){
 const eq=globalThis.MaxxiaEquipment,actors=[]
 iw11Nearby((...row)=>actors.push(row),a=>{
  if(!eq)return
  for(const [x,z,id] of a.decor){
   if(s.flags['taken_'+x+'_'+z]||MaxxiaEngine.mxRead([x,a.y,z])===0||MaxxiaEngine.mxRead([x,a.y+1,z])!==0)continue
   eq.offerWorld(iwThing(ITExpansion.displayItem(id,x,z)),[x+.5,a.y+(globalThis.iw07Network?.districts?.interiorVersion?.845:1.12),z+.5],null,'display:'+x+','+z)
  }
 })
 for(const [id,p,x,y,z,yaw,distance] of actors.sort((a,b)=>a[6]-b[6])){
  const v=p.radiantCorpse?null:NPCSocial.visual(id),position=v?.p??[x,y,z],face=v?.yaw??yaw,speed=p.radiantCorpse?0:p.rlSpeed??v?.speed??(p.patrol?1.35:0);
  if(iwPoseFrame&&p.wear&&eq.offerProfession({template:{id:'NPC-206',stats:{heightM:1.72}},id:'imperial:'+id,position,yaw:face,distance,options:{walkSpeed:speed,race:RH.npcRace({id,x,z}),dead:!!p.radiantCorpse,age:1000},gear:eq.standRows(ITExpansion.wear(p,id).map(iwThing))}))continue
  add('villager'+p.look+'_0',x,z,0,{position,size:[1.62,1.72],mode:'billboard',human:{id:'imperial:'+id,alive:!p.radiantCorpse,height:1.72,walking:speed>.05,yaw:face,outfit:{top:p.role==='Guard'?'jacket':p.role==='Smith'?'apron':'tunic',belt:true}}})
 }
}
function iwContact(id){
 const c=globalThis.iw07Network.census,p=globalThis.MaxxiaRadiant?.identity(id)??c.people[id],a=c.sites[p.work],home=c.sites[p.home],kit=c.kits[p.role]
 const nearby=()=>{
  if(globalThis.iw07Network?.census!==c)return false
  let ok=false
  iw11Nearby((k,_,x,y,z)=>{if(k===id){
   const eye=MaxxiaEngine.position().eye
   ok=Math.hypot(eye[0]-x,eye[1]-y-1.35,eye[2]-z)<3.35&&MaxxiaEngine.ray(eye,[x,y+1.35,z])
  }})
  return ok
 }
 const where=r=>r.name+' in '+r.town+' (X '+r.x+', Z '+r.z+')'
 const links=Object.entries(p.ties),[other,relation]=links[p.voice%links.length]||[],friend=c.people[other]
 const news=friend?friend.name+' is my '+relation+'. Look at '+where(c.sites[friend.work])+'.':'Ask the guards for news of the roads.'
 const ruin=globalThis.iw07Network.districts.remnants.filter(r=>r.vault).sort((r,t)=>Math.hypot(r.x-a.x,r.z-a.z)-Math.hypot(t.x-a.x,t.z-a.z))[0]?.vault
 const greeting=['Come in.','What brings you here?','A visitor!','You have my ear.','Good to see a new face.'][p.voice]+' I’m '+p.name+', '+p.role.toLowerCase()+' here at '+a.name+'.'
 const g=globalThis.iw07Network,stop=g.nodes.findIndex(n=>n.id===a.node)
 const departures=g.edges.filter(e=>e.i===stop||e.j===stop).map(e=>e.service+' to '+g.nodes[e.i===stop?e.j:e.i].name+' · '+e.gold+' gold')
 const nearest=role=>{
  const distance=r=>Math.hypot(a.x-r.x,a.z-r.z)
  const b=Object.values(c.sites).filter(r=>r.staff.some(k=>c.people[k].role===role)).sort((u,v)=>distance(u)-distance(v))[0]
  return b?c.people[b.staff.find(k=>c.people[k].role===role)].name+' at '+where(b):'I know of none nearby'
 }
 const topics={
  lodging:'For a bed, try '+nearest('Innkeeper')+'.',
  lessons:'For lessons and spells, ask '+nearest('Scholar')+'. For healing, see '+nearest('Healer')+'.',
  supplies:'For provisions, try '+nearest('Grocer')+'. For weapons or repairs, see '+nearest('Smith')+'.',
  departures:departures.length?'Press T beside the transit post at X '+g.nodes[stop].x+', Z '+g.nodes[stop].z+'. Direct connections include '+departures.slice(0,5).join('. ')+'.':'We have no direct transit service.',
  advice:['Carry a pick when exploring the ruins. Brickwork can hide a second way through.','A merchant who likes you will usually quote a better price.','Opening a door is one thing. Taking a household’s possessions is theft.','A healer can teach you a spell that will save a long trip home.','A guard can train you with a blade if you catch them on their rounds.'][p.voice],
  work:kit.work+' Ask about [localgroup].',
  routine:(()=>{const r=globalThis.MaxxiaRadiant?.describe(id);return r?'I am '+r.activity+' at '+r.place+'. '+(r.hunger>65?'I could do with some food. ':r.energy<35?'I need some rest. ':'')+(r.events.length?'Recently: '+r.events.map(e=>e.kind).join(', ')+'.':''):'I have my usual duties.'})(),
  place:'This is '+where(a)+'. '+(home===a?'I live here too.':'I live at '+where(home)+'.')+' Ask about [neighbors], [lodging], [supplies], [lessons] or [departures].',
  news:news+' Ask me about [oldstones] or [advice].',
  localgroup:p.faction==='Unaffiliated'?'I answer to my household.':p.faction+' has '+c.factions[p.faction].length+' members on the rolls. '+kit.work,
  neighbors:links.map(([k,t])=>c.people[k].name+' · '+t+' · '+where(c.sites[c.people[k].work])).join('. ')||news,
  oldstones:ruin?'The nearest entrance I know lies at X '+ruin.mouth[0]+', Z '+ruin.mouth[2]+'. Look for a stair near the ruin.':'I know of no nearby stair.',
  background:'I am '+p.species+'. '+(p.variant||'My home is '+home.name)+'. '+news
 }
 return {...p,id:'iw:'+id,kit,nearby,answers:topics,b:{faction:p.faction,name:a.name,story:p.greeting||greeting}}
}
function iw11Talk(){
 if(grip)return false
 let who=null,person=null,best=4
 iw11Nearby((id,p,x,y,z)=>{
  const {eye,yaw}=MaxxiaEngine.position(),dx=x-eye[0],dz=z-eye[2],height=p.radiantCorpse?.3:1.35,dist=Math.hypot(dx,dz,y+height-eye[1])
  if(dist>3.25)return
  const dot=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/(Math.hypot(dx,dz)||1)
  const score=dist+4*(1-dot)
  if(dot>.88&&score<best&&MaxxiaEngine.ray(eye,[x,y+height,z])){best=score;who=id;person=p}
 })
 if(!who)return false
 if(person?.rlActor)return globalThis.MaxxiaRealms.interact(who,person);
 if(person?.radiantCorpse)return globalThis.MaxxiaRadiant?.corpse(who)??false;
 if(Interaction.sneaking()){Interaction.pickpocket(who,person);return true}
 if(GQ.overlay(who)?.muted){note('They will not speak right now.');return true}
 s.flags['met_'+who]=true
 if(person?.wildernessSite){
  const site=StartScenario.siteForId(person.wildernessSite)??MaxxiaEngine.deepPOIId?.(person.wildernessSite)??MaxxiaEngine.underworldSiteId?.(person.wildernessSite)??MaxxiaEngine.imperialPOIId(person.wildernessSite)??s.gq?.sites[person.wildernessSite],nearby=()=>{let ok=false;iw11Nearby((id,_,x,y,z)=>{if(id===who){const eye=MaxxiaEngine.position().eye;ok=Math.hypot(eye[0]-x,eye[1]-y-1.35,eye[2]-z)<3.35&&MaxxiaEngine.ray(eye,[x,y+1.35,z])}});return ok}
  if(site)Voices.start({...person,id:'iw:'+who,service:'conversation',kit:{skills:[]},nearby,b:{faction:person.faction,name:site.name,story:StartScenario.originGreeting(person)??site.design?.story?.premise??'Welcome to '+site.name+'. I keep this place.'},answers:{work:'I am a '+person.role.toLowerCase()+'. These tools and grounds are my livelihood.',place:'This is '+site.name+' in '+MaxxiaEngine.imperialInfo(site.entry[0],site.entry[2]).name+'.',news:site.design?.story?.documents?.[0]?.text||'There are camps and old stonework scattered throughout the countryside. Look for doors and carved stone to distinguish their entrances from the natural caves.',background:'My home is here, at '+site.name+'.',localgroup:person.faction,advice:'Take only what you need and leave the roots of medicinal herbs if you want them to regrow.'}})
 }else if(globalThis.iw07Network.census.kits)Voices.start(iwContact(who));else iw11Card(who,true)
 return true
}
function iw11Card(id,talking=false){
 const c=globalThis.iw07Network.census,p=c.people[id],home=c.sites[p.home],work=c.sites[p.work]
 const address=a=>esc(a.name+' · '+a.town)+(dpDev()?'　X '+a.x+'　Z '+a.z:'')
 windowUI('iw11person',esc(p.name),()=>{
  let out=back()+'<p>'+esc(RH.npcRace({id,x:home.x,z:home.z}).name+' · '+p.role+' · '+p.service)+'<br>Disposition '+(s.voices?.people['iw:'+id]?.d??p.disposition)+(s.flags['met_'+id]?' · Met':'')+'</p>'
  if(talking)out+='<p>“'+esc(p.greeting||('I live at '+home.name+' in '+home.town+'. '+(p.role==='Resident'?'My neighbours know me here.':'You can find me at '+work.name+'.')))+'”</p>'
  if(p.wear)out+='<p>Worn · '+ITExpansion.wear(p,id).map(k=>esc(CAT.templates[k].displayName)).join(', ')+'</p>'
  out+='<p>Home · '+address(home)+'<br>Post · '+address(work)+'</p>'
  out+=(dpDev()?button(esc(p.faction)+' · '+c.factions[p.faction].length,()=>iw11Register(p.faction)):'<p>'+esc(p.faction)+'</p>')
  out+='<h3>Household</h3>'
  const row=(k,label)=>button(esc(c.people[k].name+' · '+label),()=>iw11Card(k))
  for(const k of c.households[p.home].members)if(k!==id)out+=row(k,p.ties[k])
  if(c.households[p.home].members.length===1)out+='<p>Lives alone</p>'
  out+='<h3>Connections</h3>'
  for(const [k,tie] of Object.entries(p.ties))if(c.people[k].home!==p.home)out+=row(k,tie)
  return out+button('Local register',()=>iw11Register())
 })
}
function iw11Register(faction=null,offset=0){
 const g=globalThis.iw07Network,c=g.census,[x,,z]=MaxxiaEngine.position().feet
 const distance=a=>Math.hypot(a.x-x,a.z-z)
 const near=Object.values(c.sites).filter(a=>a.staff.length).sort((a,b)=>distance(a)-distance(b))
 const ids=faction?c.factions[faction]:near.filter(a=>a.node===near[0].node).flatMap(a=>a.staff)
 windowUI('iw11register',esc(faction||near[0].town)+' · '+ids.length,()=>{
  let out=back()+'<p>'+(dpDev()?'Empire · '+Object.keys(c.people).length+' people in '+Object.keys(c.households).length+' households':'Local residents, public offices and places of employment')+'</p>'
  if(dpDev())out+='<details><summary>Affiliations across the empire</summary>'
  if(dpDev())for(const f of Object.keys(c.factions).sort())out+=button(esc(f)+' · '+c.factions[f].length,()=>iw11Register(f))
  out+=(dpDev()?'</details>':'')+'<p>'
  if(offset)out+=button('Previous',()=>iw11Register(faction,offset-25))
  if(offset+25<ids.length)out+=button('Next',()=>iw11Register(faction,offset+25))
  out+='</p>'
  for(const id of ids.slice(offset,offset+25)){
   const p=c.people[id],a=c.sites[p.work]
   out+='<p>'+button(esc(p.name+' · '+p.role),()=>iw11Card(id))+' '+esc(a.name)+(dpDev()?'　X '+a.x+'　Z '+a.z:'')+'</p>'
  }
  return out
 })
}
function iw08Deed(n,l,t){
 const key='estate_'+l.x+'_'+l.z
 const owned=!!s.flags[key],address=n.name+' · '+t.district+' '+l.number
 const c=globalThis.iw07Network?.census,h=c?.households[l.x+','+l.z]
 const holder=owned?s.name:t.owner==='household'?(h?c.people[h.members[0]].name:address+' household'):t.owner
 return {key,owned,address,holder}
}
function iw10Survey(){
 const d=globalThis.iw07Network.districts,[x,y,z]=MaxxiaEngine.position().feet
 const distance=([X,Y,Z])=>Math.hypot(X-x,Z-z)
 const sites=d.remnants.map(n=>n.vault).filter(Boolean).sort((a,b)=>distance(a.mouth)-distance(b.mouth))
 windowUI('iw10survey','Ruin survey',()=>{
  let out=back()+'<p>Entrances by distance · east is +X, north is −Z. Open this survey at the tiled objective to collect the cache.</p>'
  for(const a of sites){
   const t=d.atlas[a.type],[X,Y,Z]=a.mouth,key='survey_'+a.id
   const [u,h,v]=a.objective,near=Math.hypot(u+.5-x,h-y,v+.5-z)<2.5
   out+='<h3>'+esc(t.name)+' · '+Math.round(distance(a.mouth))+' m</h3><p>X '+X+'　Z '+Z+(a.cave?' · deep cavern junction':'')+'<br>'+esc(t.inscription||'Find the marked floor.')+'</p>'
   if(s.flags[key])out+='<p>Cache collected</p>'
   else if(near)out+=button('Recover cache · 25 gold',()=>{
    if(s.flags[key])return
    s.flags[key]=true;s.gold+=25;play();checkpoint();note('Recovered 25 gold from '+t.name)
   })
  }
  return out
 })
}
function iw08Register(offset=0){
 const g=globalThis.iw07Network,d=g.districts
 const dist=t=>Math.hypot(s.x-g.nodes[t.index].x,s.y-g.nodes[t.index].z)
 const t=d.towns.slice().sort((a,b)=>dist(a)-dist(b))[0]
 if(!t)return note('No districts recorded.')
 const n=g.nodes[t.index]
 windowUI('iw08register','Property register · '+esc(n.name),()=>{
  let html=back()+'<p>Visit a building and use E on its doorway to see the deed.</p>'
  const all=d.lots.slice(t.first,t.first+t.count).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.y)-Math.hypot(b.x-s.x,b.z-s.y));
  if(t.metropolis)html+='<p>Imperial metropolis · '+t.count+' buildings · '+(offset+1)+'–'+Math.min(offset+72,all.length)+'</p>'+button('Previous',()=>iw08Register(Math.max(0,offset-72)))+button('Next',()=>iw08Register(Math.min(Math.floor((all.length-1)/72)*72,offset+72)));
  for(const ward of ['market','civic','homes','craft']){
   const rows=all.slice(offset,t.metropolis?offset+72:undefined).filter(l=>d.types[l.type].district===ward)
   if(!rows.length)continue
   html+='<h3>'+ward.toUpperCase()+'</h3>'
   for(const l of rows){
    const b=d.types[l.type],a=iw08Deed(n,l,b),door=globalThis.iw08Lot(l,b).door
    html+='<p><strong>'+(l.special?esc(l.special.toUpperCase())+' · ':'')+l.number+' · '+esc(b.name)+(l.ba?' · '+esc(l.ba.family)+' · '+l.ba.levels+' storeys':'')+'</strong>'+(dpDev()?'　 X '+door[0]+'　 Z '+door[1]:'')+'<br>'+esc(a.holder)+(b.price&&!a.owned?' · '+b.price+' gold':'')+'</p>'
   }
  }
  return html
 })
}
function iw08Interact(){
 if(!globalThis.iw07Network?.districts||!iwActive()||grip||s.loc!=='island')return false
 const e=MaxxiaEngine,hit=e.aimSurface('selectable',3.5)
 if(hit?.kind!=='voxel')return false
 const [x,y,z]=hit.cell,q=e.iw08Parcel(x,z)
 const jamb=globalThis.iw07Network.districts.fixtures&&q?.b&&q.v===-q.b.front-1&&Math.abs(q.u)<=1&&y>=q.n.y&&y<=q.n.y+2
 if(!q?.inside&&!jamb)return false
 const {n,b,v,u,item}=q,{lot,type,front,door}=b,level=y-n.y
 if(globalThis.iw07Network.districts.fixtures){
  UT.townFixtures()
  const r=UT.network().get(hit.cell);if(r&&!((item==='t'&&r.kind==='table')||(item==='c'&&r.kind==='storage')||(item==='b'&&['bed','bedroll'].includes(r.kind))))return UT.interact()
 }
 const frame=jamb||v===-front&&Math.abs(u)<=1&&level>=0&&level<=2
 if(!frame&&(!'bctskhr'.includes(item||'?')||level<0||level>2))return false
 const deed=iw08Deed(n,lot,type),pos=[door[0],n.y,door[1]],upper=[door[0],n.y+1,door[1]]
 const panelId=e.iw08Panel(lot.turn)
 const shut=e.mxRead(pos)===panelId&&e.mxRead(upper)===panelId
 const open=e.mxRead(pos)===0&&e.mxRead(upper)===0
 const opened=deed.key+'_open'
 const toggle=()=>{
  const [px,,pz]=e.position().feet
  if(!shut&&Math.abs(px-pos[0]-.5)<.86&&Math.abs(pz-pos[2]-.5)<.86)return note('Step clear of the threshold.')
  const next=shut?0:panelId
  if(!e.mxWrite([[...pos,next],[...upper,next]]))return note('The doorway is blocked.')
  s.flags[opened]=shut;play();note((shut?'Opened ':'Closed ')+type.name+' · '+deed.holder)
 }
 if(q.door&&shut&&level<2){toggle();return true}
 const cache=deed.key+'_box_'+x+'_'+z
 const census=globalThis.iw07Network.census,site=census?.sites[lot.x+','+lot.z],keeper=census?.people[site?.keeper]
 const taken='taken_'+x+'_'+z
 const rawDisplay=!s.flags[taken]&&item==='t'&&site?.decor?.find(([i,j])=>i===x&&j===z),display=rawDisplay?[x,z,ITExpansion.displayItem(rawDisplay[2],x,z)]:null
 const takeDisplay=()=>{
   if(s.flags[taken])return
   if(!deed.owned&&!Interaction.sneaking()){Interaction.refuse({name:keeper?.name||deed.holder,id:site?.keeper,person:keeper});return}
   const ok=commitItem({type:'iwDisplay',item:display[2],site:lot.x+','+lot.z,x,z,stolen:!deed.owned},st=>{
    st.flags[taken]=true
    if(!deed.owned)st.flags[deed.key+'_theft']=true
   })
   if(ok){play();checkpoint();note(deed.owned?'Collected.':'Taken from '+(keeper?.name||deed.holder)+'.')}
  }
 if(display&&CAT.templates[display[2]]?.reading){
  const owner=s,p0=[s.x,s.y],valid=()=>s===owner&&!s.flags[taken]&&Math.hypot(s.x-p0[0],s.y-p0[1])<.25;
  if(BookServices.open(display[2],{access:valid,take:takeDisplay,stolen:!deed.owned,source:'Table · '+deed.holder,back:play}))return true
 }
 if(display){takeDisplay();return true}
 if(!frame&&item==='c'){const chest=UT.network().get(hit.cell);if(chest?.kind==='storage'){if(!POI.lock(chest)){POI.stock(chest);UT04.open(chest)}return true}}
 if(!frame&&item==='t')return false;
 const label=frame?'Property deed':({c:'Strongbox',b:'Bed',k:'Shelves',s:'Seat',h:'Hearth',r:'Stores',t:'Table'})[item]
 windowUI('iw08deed',esc(type.name),()=>{
  let out=back()+'<h3>'+esc(label)+'</h3><p>'+esc(deed.address)+'<br>Owner · '+esc(deed.holder)+'</p><div class="row">'
  if(keeper)out+='<p>Room holder · '+esc(deed.owned?s.name:keeper.name)+(display?' · '+esc(CAT.templates[display[2]].displayName):'')+'</p>'
  
  if(display)out+=button((deed.owned?'Take':'Steal')+' · '+esc(CAT.templates[display[2]].displayName),takeDisplay)
  if(lot.special==='estate'){
   out+='<p>Irrigated '+esc(type.crop)+' fields · first crop included with deed.</p>'
   const planted=deed.key+'_firstcrop'
   if(deed.owned&&!s.flags[planted])out+=button('Receive first crop',()=>{
    const count=AG.estate(n,b)
    if(!count)return note('No exposed, irrigated dirt remains on this estate.')
    s.flags[planted]=true;play();checkpoint();note(count+' plots ready to harvest. Replant using your own seeds.')
   })
  }
  if(lot.special==='gallery')out+='<p>'+type.levels+' floors · take the left stairs toward the back. Cross the bridge one floor up.</p>'
  if(lot.special==='ruin')out+='<p>Abandoned · salvage freely. Repairs are permanent.</p>'
  const oak=UT.network().get(pos)
  if(frame&&oak?.kind==='wooddoor')out+=button(oak.toggle?'Close door':'Open door',()=>{UT.network().use(pos);play()})
  if(!oak&&frame&&(shut||open&&s.flags[opened]))out+=button(shut?'Open door':'Close door',toggle)
  if(!deed.owned&&type.price)out+=button('Buy property · '+type.price+' gold',()=>{
   if(!s.flags[deed.key]&&iw07Pay(type.price)){s.flags[deed.key]=true;play();checkpoint();note('Deed transferred · '+type.name)}
  },s.gold<type.price)
  if(item==='b'&&deed.owned){const bed=UT.network().get(hit.cell);if(bed&&['bed','bedroll'].includes(bed.kind))out+=button('Bind respawn here',()=>UT.bindBed(bed))}
  if(item==='b'&&lot.special!=='ruin')out+=button(deed.owned?'Rest in your bed':'Rent a bed · 2 gold',()=>{
   if(!Traits.danger()&&(deed.owned||iw07Pay(2)))performRest(8)
  },Traits.danger()||!deed.owned&&s.gold<2)
  if(item==='c'){
   const chest=UT.network().get(hit.cell);if(chest?.kind==='storage')out+=button('Open chest',()=>UT04.open(chest));
   if(chest?.kind==='storage')return out+'</div>';
   if(s.flags[cache])out+='<p>Empty</p>'
   else out+=button((deed.owned||lot.special==='ruin'?'Collect':'Steal')+' · 6 gold',()=>{
    if(!s.flags[cache]&&commitItem({type:'iw08Purse',expectedRevision:s.inventoryState.revision})){
     s.flags[cache]=true
     if(!deed.owned&&lot.special!=='ruin')s.flags[deed.key+'_theft']=true
     play();note('6 gold · '+(deed.owned||lot.special==='ruin'?'collected':'taken from '+deed.holder))
    }
   })
  }
  if(s.flags[deed.key+'_theft'])out+='<p>A theft is recorded on this property.</p>'
  return out+'</div>'
 })
 return true
}
function iw07Stop(){
 const g=globalThis.iw07Network
 if(!g||!iwActive()||s.loc!=='island')return -1
 const [x,y,z]=MaxxiaEngine.position().feet
 return g.nodes.findIndex(n=>Math.hypot(x-n.x-2.5,z-n.z-.5,y-n.y)<=4&&MaxxiaEngine.iw07Post(n))
}
function iw07Pay(cost){
 return !!commitItem({type:'iw07Fare',cost,expectedRevision:s.inventoryState.revision})
}
function iw07Board(to=-1,metric='gold'){
 const g=globalThis.iw07Network
 if(!g||!iwActive())return mi20Service()
 const stop=iw07Stop(),[x,,z]=MaxxiaEngine.position().feet
 const closest=g.nodes.map((n,i)=>({n,i,d:Math.hypot(x-n.x-2.5,z-n.z-.5)})).sort((a,b)=>a.d-b.d)[0]
 const from=stop<0?closest.i:stop,origin=g.nodes[from],member=!!s.flags.iw07Guild
 const quote=i=>globalThis.iw07Path(g,from,i,member,metric)
 const legs=to>=0?quote(to):[],sum=k=>legs.reduce((v,l)=>v+l.e[k],0)
 const gold=sum('gold'),hours=sum('hours')
 function book(){
  if(!legs.length||iw07Stop()!==from||AH.mounted()||mi20Active())return note('Dismount and return to the departure post.')
  const target=g.nodes[to],landing=MaxxiaEngine.iw07Landing(target)
  if(!landing||!MaxxiaEngine.iw07Post(target))return note('Destination platform damaged or occupied. No fare charged.')
  if(!iw07Pay(gold))return note('Unable to pay the fare.')
  MaxxiaEngine.relocate(landing,0,0)
  syncVoxelPlayer();resetMovementSample();s.hours+=hours;mi12TravelTime(hours);play();checkpoint()
  note(target.name+' · '+hours+' h · '+gold+' gold')
 }
 windowUI('iw07','Imperial transit',()=>{
  let html='<div class="row">'+back()+button('Vehicle services',mi20Service)+'</div><p>'+esc(origin.name)+' · '+s.gold+' gold · '+(stop<0?'Route information only. Visit the red-capped post at X '+(origin.x+2)+', Z '+origin.z+' ('+Math.round(closest.d)+' m).':'Boarding open')+'</p>'
  html+='<div class="row">'+button('Lowest fare',()=>iw07Board(to,'gold'),metric==='gold')+button('Fastest',()=>iw07Board(to,'hours'),metric==='hours')+'</div>'
  if(to>=0){
   html+='<h3>'+esc(g.nodes[to].name)+'</h3>'
   for(const {e,to:i} of legs)html+='<p>'+esc(e.service)+' → '+esc(g.nodes[i].name)+' · '+(e.metres/1000).toFixed(1)+' km · '+e.hours+' h · '+e.gold+' gold</p>'
   return html+'<div class="row">'+button('Book · '+gold+' gold · '+hours+' h',book,stop<0||s.gold<gold||!legs.length)+button('Destinations',()=>iw07Board(-1,metric))+'</div>'
  }
  html+=member?'<p>Wayfarers Guild · portal access</p>':button('Join Wayfarers Guild · 25 gold for portal access',()=>{
   if(iw07Stop()===from&&!s.flags.iw07Guild&&iw07Pay(25)){s.flags.iw07Guild=true;iw07Board(-1,metric)}
  },stop<0||s.gold<25)
  const direct=new Set(g.edges.filter(e=>e.i===from||e.j===from).filter(e=>member||e.service!=='Guild portal').map(e=>e.i===from?e.j:e.i))
  for(const local of [true,false]){
   html+='<h3>'+(local?'Direct services':'Connecting services')+'</h3>'
   g.nodes.forEach((n,i)=>{
    if(i===from||direct.has(i)!==local)return
    const path=quote(i)
    if(!path.length)return
    const text=path.length===1?path[0].e.service:(path.length-1)+' transfer(s)'
    html+='<div class="row">'+button(esc(n.name)+' · '+esc(text)+' · '+path.reduce((v,l)=>v+l.e.gold,0)+' gold',()=>iw07Board(i,metric))+'</div>'
   })
  }
  return html
 })
}
function dpAlchemyNav(active,overrides={}){const tabs=[['Mix',()=>AL03.open()],['Apparatus',()=>AL02.open()],['Recipe journal',()=>AL03.open([],0,'potion',{tab:'Journal'})],['Formula book',()=>mi12Book()],['Ingredients',()=>al01Guide()],['Coatings',()=>AL05.panelFor()]];return '<nav class="dp-prof-nav" aria-label="Alchemy sections">'+tabs.map(([label,fn])=>button(label,overrides[label]||fn,active===label)).join('')+button('Back',closeWindow)+'</nav>'}
function dpSaveMenu(inGame=true){windowUI('saveMenu','Saved worlds',()=>'<p class="dp-subtitle">'+(inGame?'Keep your adventure safe.':'Continue or import an expedition.')+'</p><div class="dp-menu">'+(inGame?button('Save current game',()=>{save();closeWindow()})+button('Load latest save',()=>{if(confirm('Load your previous save? Unsaved progress will be lost.')){if(!load(readCurrentSlot()))note('No valid save.')}},!readCurrentSlot())+button('Export save file',exportSave):'')+button('Named saves',()=>iw04Shelf(inGame))+button('Import save file',importSave)+button('Back',closeWindow)+'</div>')}
function dpQuit(){windowUI('quit','Return to title?',()=>'<p>Unsaved progress may be lost. Save before returning to the title.</p><div class="dp-actions">'+button('Return to title',()=>{s=null;title()})+button('Cancel',closeWindow)+'</div>')}
function pause(){windowUI('pause','Paused',()=>'<p class="dp-subtitle">'+esc(s?.name||'Wayfarer')+' · '+esc(lastDistrict||'Maxxia')+'</p><div class="dp-menu">'+button('Resume',play)+button('Save game',()=>{save();play()})+button('Load / manage saves',()=>dpSaveMenu())+button('Options',options)+button('Controls & help',help)+button('Return to title',dpQuit)+dpCommunityLink()+'</div>')}
function dpLegacyPause(){windowUI('legacyPause','Legacy command centre',()=>'<div class="row">'+back()+(globalThis.iw07Network?.districts&&iwActive()?button('Property register',iw08Register)+(globalThis.iw07Network.census?button('People',()=>iw11Register()):'')+(globalThis.iw07Network.districts.atlas?button('Ruin survey',iw10Survey):''):'')+(globalThis.iw07Network?.pois&&iwActive()?button('Points of interest',()=>POI.survey()):'')+(globalThis.iw07Network&&iwActive()?button('Transit · T',()=>iw07Board()):'')+(globalThis.iw04World?button('World archive',()=>iw04Shelf(true)):'')+button('Save game',save)+button('Load game',()=>{if(!load(readCurrentSlot()))note('No valid saved game.')},!readCurrentSlot())+button('Export save',exportSave)+(iwActive()?button('Return to Heartlands origin',iwReturn):'')+button('Monster harvests',()=>AL12.guide())+(Meridian.area()===3?button('Meridian Market',()=>NexusMarket.open())+button('Banker',()=>NexusMarket.open(16)):'')+button('Botanical survey',()=>AL06.menu())+button('Field coatings',()=>AL05.panelFor())+button('Freeform brewing',()=>AL03.open())+button('Travelling laboratory',()=>AL02.open())+button('Field alchemy',()=>al01Guide())+button('World work',openPlayerWork)+button('Aetherstone devices',UT.menu)+(utMode()==='demo'?button('Demo destinations',UT.destinations):'')+button('Transport & estates',mi20Service)+button('Merchant directory',()=>Borough.directory())+button('Field notes',()=>mi18Notes(closeWindow))+(mi19CurrentAllowed()?button('Furnishing annex',mi19RoomList):'')+button('Controls',help)+button('Combat log',()=>MC16.log())+button('Options',options)+button('Title screen',()=>windowUI('quit','Return to title?',()=>'<p>Changes since your last save will be lost.</p>'+button('Return to title',()=>{s=null;title()})+' '+button('Cancel',pause)))+'</div>')}
function help(){Field.controls()}
function statusWindow(){windowUI('status','Condition',()=>'<p>'+esc(s.loc==='island'?lastDistrict:maps[s.loc].name)+'</p><dl class="keys"><dt>Day</dt><dd>'+(1+Math.floor(s.hours/24))+'</dd><dt>Time</dt><dd>'+String(s.hours%24).padStart(2,'0')+':00</dd><dt>Health</dt><dd>'+s.hp+' / '+s.maxHP+'</dd><dt>Spell points</dt><dd>'+s.sp+' / '+s.maxSP+'</dd><dt>Fatigue</dt><dd>'+Traits.display()+' / '+Traits.max()+'</dd>'+conditionRows()+'</dl><p>'+mi12EffectText()+'</p>'+back())}
function notebook(){windowUI('notebook','Notebook',()=>'<textarea id="notes" rows="8" maxlength="4000" aria-label="Personal notes">'+esc(s.notes||'')+'</textarea><div class="row">'+button('Keep notes',()=>{s.notes=$('notes').value;closeWindow()})+back()+'</div>')}
let atlasDetail=false;
let islandChart;
function iwReturn(){if(!iwActive())return;MaxxiaEngine.relocate([.5,10,.5],0,0);syncVoxelPlayer();meResolveSpawn();resetMovementSample();play();checkpoint();}
function iwMapLegacy(canvas=null,span=1024){if(!canvas?.getContext){windowUI('travel','Heartlands · Seed '+MaxxiaEngine.imperialSeed(),()=>back()+'<canvas id="iwMap" width="512" height="512" style="display:block;width:min(100%,54vh);margin:auto"></canvas><p>Generated terrain survey (not a discovered-world map). North is up. Centre: '+Math.round(s.x)+', '+Math.round(s.y)+' · '+span+' m across.</p>'+button('Local 192 m',()=>iwMap(null,192))+button('Region 1024 m',()=>iwMap(null,1024))+button('Country 8192 m',()=>iwMap(null,8192))+(dpDev()?button('Return to origin',iwReturn):''));canvas=$('iwMap')}const g=canvas.getContext('2d');if(!g)return;if(layer==='realms')globalThis.MaxxiaRealms?.sync();canvas.width=canvas.height=512;const n=96,d=512/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=s.x+((i+.5)/n-.5)*span,z=s.y+((j+.5)/n-.5)*span,h=MaxxiaEngine.imperialHeight(x,z);g.fillStyle=h<1?'#28546c':h<3?'#bba777':h<20?'#659054':h<40?'#526f41':'#8b8d7b';g.fillRect(i*d,j*d,d+.4,d+.4)}g.strokeStyle='#e9ddb1';g.lineWidth=1;g.strokeRect(1,1,510,510);g.fillStyle='#f5de8c';g.font='bold 15px Georgia';g.fillText('N ↑',238,19);g.fillText(span+' m',10,500);MarkRecall.map(g,x=>256+(x-s.x)*512/span,z=>256+(z-s.y)*512/span);g.save();g.translate(256,256);g.rotate(s.a);g.beginPath();g.moveTo(12,0);g.lineTo(-7,6);g.lineTo(-7,-6);g.closePath();g.fill();g.restore()}
let iwMapLayer='provinces';
function iwLakeDirectory(){const rows=MaxxiaEngine.imperialLakes?.(s.x,s.y,1200)??[];const bearing=(x,z)=>['E','SE','S','SW','W','NW','N','NE'][((Math.round(Math.atan2(z-s.y,x-s.x)/(Math.PI/4))%8)+8)%8];windowUI('travel','Nearby waters',()=>back()+'<p>Surveyed shore distances are approximate. Walk, climb or sail to reach these natural features.</p>'+rows.slice(0,20).map(r=>'<div class="trade-line"><strong>'+esc(r.type)+'</strong><br>Shore ≈ '+r.distance+' m '+bearing(r.x,r.z)+' · '+r.width+' m across · surface elevation '+r.y+' m<br>Centre: X '+r.x+' Z '+r.z+'</div>').join('')+(rows.length?'':'<p>No large lakes within 1.2 km. Streams and small pools may still be nearby.</p>')+button('Return to map',()=>iwMap(null,1024,'biomes')))}

function iwMap(canvas=null,span=8192,layer=iwMapLayer){
 if(UWMap.active()&&span===192){if(canvas?.getContext)return UWMap.draw(canvas);return UWMap.menu()}
 if(iwVersion()<2||!MaxxiaEngine.imperialInfo)return iwMapLegacy(canvas,span===8192?1024:span);
 const pos=MaxxiaEngine.imperialInfo(s.x,s.y),heritage=MaxxiaEngine.imperialHeritage(s.x,s.y);iwMapLayer=layer;
 if(!canvas?.getContext){windowUI('travel','Imperial atlas · '+(heritage?'Heritage district':pos.name),()=>back()+'<canvas id="iwMap" width="512" height="512" style="display:block;width:min(100%,60vh);margin:auto"></canvas><p>'+esc(heritage?'Kestrel legacy district':pos.biome)+(pos.waterBody?' · '+esc(pos.waterBody):'')+' · elevation '+pos.height.toFixed(1)+' m'+(dpDev()?' · temperature '+Math.round(pos.temperature*100)+' · moisture '+Math.round(pos.humidity*100)+' · magic '+Math.round(pos.magic*100)+' · seed '+MaxxiaEngine.imperialSeed():'')+'</p><p>North up · '+span+' m across · hollow gold/purple icons are nearby unvisited structures and dungeon gates; filled icons are discovered. Purple triangles: Underworld entrances. Blue squares: city guild offices. Cyan diamonds: Mark/Recall. White marker: your position.</p><div class="row">'+[['provinces','Provinces'],['terrain','Terrain'],...(globalThis.iw07Network?.realms?[['realms','Realms']]:[]),...(globalThis.iw07Network?.landscapeVersion===1?[['biomes','Biomes']]:[]),...(dpDev()?[['temperature','Temperature'],['humidity','Humidity'],['magic','Magic']]:[])].map(([k,t])=>button(t,()=>iwMap(null,span,k),layer===k)).join('')+'</div><div class="row">'+[192,1024,8192,16384].map(n=>button(n+' m',()=>iwMap(null,n,layer),span===n)).join('')+button('Underworld gates',UWMap.directory)+(globalThis.iw07Network?.landscapeVersion===1?button('Nearby waters',iwLakeDirectory):'')+(dpDev()?button('Return to origin',iwReturn):'')+'</div>');canvas=$('iwMap')}
 const g=canvas.getContext('2d');if(!g)return;if(layer==='realms')globalThis.MaxxiaRealms?.sync();canvas.width=canvas.height=512;const n=100,d=512/n;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=Math.round(s.x+((i+.5)/n-.5)*span),z=Math.round(s.y+((j+.5)/n-.5)*span),p=MaxxiaEngine.imperialInfo(x,z),old=MaxxiaEngine.imperialHeritage(x,z),h=old?MaxxiaEngine.imperialHeight(x,z):p.height;let color;
  if(old)color=h<1?'#254862':'#777c64';
  else if(h<1||iwVersion()>=3&&p.water>h)color=p.fluid===6810?'#dd652f':p.fluid===66010?'#39332c':p.fluid===66020?'#86a934':'#244c67';
  else if(layer==='biomes'&&p.biomeTint){const base=p.biomeTint;const v=p.biomeId?.split('-').at(-1)??0;color='rgb('+base.map((c,i)=>Math.max(0,Math.min(255,Math.round(c*[120,142,110][i]+Number(v)*3)))).join(',')+')';}
  else if(layer==='realms')color=globalThis.MaxxiaRealms?.color(p.province,x,z)??'#4d6155';
  else if(layer==='terrain')color=h<3?'#b9ad79':h<20?'#659454':h<42?'#557343':h<75?'#909083':'#c8c8ba';
  else if(layer==='temperature')color='hsl('+Math.round(230-230*p.temperature)+',65%,55%)';
  else if(layer==='humidity')color='hsl('+Math.round(40+175*p.humidity)+',60%,48%)';
  else if(layer==='magic')color='hsl(280,65%,'+Math.round(14+58*p.magic)+'%)';
  else color='rgb('+p.color.map(c=>Math.round(c)).join(',')+')';
  g.fillStyle=color;g.fillRect(i*d,j*d,d+.4,d+.4)
 }
 const routes=globalThis.iw07Network
 if(layer==='realms'){globalThis.MaxxiaRealms?.map(g,span);g.fillStyle='#f3d58b';g.font='11px Georgia';g.fillText('■ Realm seat     ● Convoy     Red: contested / blocked',8,502);}
 if(routes&&['terrain','provinces','biomes'].includes(layer)){
  const X=x=>256+(x-s.x)*512/span,Z=z=>256+(z-s.y)*512/span
  g.save()
  if(routes.districts&&span<=1024){
   for(const r of routes.districts.remnants||[]){
    if(r.vault){
     const [u,,v]=r.vault.mouth
     g.fillStyle='#ffe285';g.fillText('◆ '+routes.districts.atlas[r.vault.type].name,X(u)+4,Z(v))
    }
    g.fillStyle='#45252b';g.fillRect(X(r.x)-4,Z(r.z)-4,8,8)
    g.fillStyle='#ffc497';g.fillText('×',X(r.x)-3,Z(r.z)+3)
   }
   const d=routes.districts
   // Native paving rows and irregular annex footprints from the archived
   // district layout, rather than a rectangular proxy for each block.
   if(d.urbanVersion===1&&span<=512)for(const town of d.towns){
    const n=routes.nodes[town.index];if(Math.abs(n.x-s.x)>span/2+town.radius||Math.abs(n.z-s.y)>span/2+town.radius)continue;
    const scale=512/span;
    for(const [z,a,b,kind] of town.paving||[]){if(kind===3)continue;g.fillStyle=kind===2?'#d5c392':'#b6a77b';g.fillRect(X(n.x+a),Z(n.z+z),(b-a+1)*scale,Math.max(scale,1))}
   }
   for(const l of d.lots){
    if(Math.abs(l.x-s.x)>span/2+10||Math.abs(l.z-s.y)>span/2+10)continue
    const t=d.types[l.type],b=globalThis.iw08Lot(l,t),scale=512/span
    const [w,h]=l.turn%2?[t.plan.length+2,t.plan[0].length+2]:[t.plan[0].length+2,t.plan.length+2]
    g.fillStyle=({estate:'#83de78',ruin:'#622d30',gallery:'#86c9ff'})[l.special]||({homes:'#f4daa7',craft:'#bc714a',market:'#f0be51',civic:'#9f99d2'})[t.district]
    if(d.urbanVersion===1){
     const rect=(u0,v0,u1,v1)=>{const xs=[l.x+b.ux*u0+b.vx*v0,l.x+b.ux*u1+b.vx*v1],zs=[l.z+b.uz*u0+b.vz*v0,l.z+b.uz*u1+b.vz*v1];g.fillRect(X(Math.min(...xs)),Z(Math.min(...zs)),(Math.abs(xs[0]-xs[1])+1)*scale,(Math.abs(zs[0]-zs[1])+1)*scale)};
     if(l.ba&&globalThis.MaxxiaArchitect){for(const [x,z] of MaxxiaArchitect.architectureFootprint(l,t))g.fillRect(X(x),Z(z),Math.max(1,scale),Math.max(1,scale))}
     else{rect(-b.width,-b.front,b.width,b.back);
     for(const wing of b.wings||[])rect(wing.side*(b.width+1),wing.from,wing.side*(b.width+wing.depth),wing.to);}
    }else g.fillRect(X(l.x-w/2),Z(l.z-h/2),w*scale,h*scale)
    g.fillStyle='#382719';g.fillRect(X(b.door[0])-1,Z(b.door[1])-1,3,3)
   }
  }
  const imperial=routes.districts.towns.find(t=>t.metropolis);
  if(imperial&&span>=384&&span<=2048){const n=routes.nodes[imperial.index];g.font='11px Georgia';g.fillStyle='#ffedbc';g.textAlign='center';for(const q of imperial.baQuarters??[]){const r=q.id==='heartlands'?0:imperial.radius*.66,x=n.x+Math.cos(q.angle)*r,z=n.z+Math.sin(q.angle)*r;g.fillText(q.id==='heartlands'?'Imperial Core':q.name+' Quarter',X(x),Z(z))}g.textAlign='start'}
  for(const e of routes.edges){
   if(e.service==='Guild portal'||!e.path.length&&span<1024)continue
   const path=e.path.length?e.path:[routes.nodes[e.i],routes.nodes[e.j]].map(n=>[n.x,0,n.z])
   g.beginPath()
   for(const [x,,z] of path)g.lineTo(X(x),Z(z))
   g.setLineDash(e.path.length?[]:[5,4])
   g.lineWidth=span<512?9:3;g.strokeStyle='#29231fb0';g.stroke()
   g.lineWidth=span<512?6:1.5;g.strokeStyle=e.path.length?'#ffdfa0':'#89ecff';g.stroke()
   if(span<=1024)for(const [x,,z,water] of path)if(water){g.fillStyle='#fff4e0';g.fillRect(X(x)-2,Z(z)-2,4,4)}
  }
  g.setLineDash([])
  for(const n of routes.nodes){
   const x=X(n.x+2.5),z=Z(n.z+.5)
   if(x<0||x>512||z<0||z>512)continue
   g.fillStyle='#40251e';g.fillRect(x-4,z-4,8,8);g.fillStyle='#f67954';g.fillRect(x-2,z-2,4,4)
   if(span<=1024){g.font='bold 12px Georgia';g.lineWidth=3;g.strokeStyle='#151511';g.strokeText(n.name,x+6,z+15);g.fillStyle='#fff1cf';g.fillText(n.name,x+6,z+15)}
  }
  for(const r of [...(routes.pois?.sites||[]),...(span<=1024?MaxxiaEngine.imperialPOIs?.(s.x,s.y,Math.max(180,span*.72))||[]:POI.remembered(s.x,s.y,span/2))]){
   const known=POI.discovered(r),hinted=span<=1024&&Math.hypot(r.entry[0]-s.x,r.entry[2]-s.y)<=180
   if(!known&&!hinted)continue
   const x=X(r.entry[0]),z=Z(r.entry[2]);if(x<0||x>512||z<0||z>512)continue
   const color=r.layer==='underground'?'#dca6ff':'#fff09c'
   if(span<=192&&r.layer==='surface'){
    const [ox,,oz]=r.origin,[w,,d]=r.design.size;g.fillStyle='#514629a0';g.fillRect(X(ox),Z(oz),w*512/span,d*512/span)
    g.strokeStyle=color;g.lineWidth=1;g.strokeRect(X(ox),Z(oz),w*512/span,d*512/span)
   }
   g.fillStyle=color;g.strokeStyle=color;g.lineWidth=2;g.beginPath();if(r.tier==='minor')g.arc(x,z,4,0,Math.PI*2);else{g.moveTo(x,z-6);g.lineTo(x+6,z);g.lineTo(x,z+6);g.lineTo(x-6,z);g.closePath()}if(known)g.fill();else g.stroke()
   if(span<=1024){
    const label=known?r.name:r.layer==='underground'?'? Dungeon gate':'? '+(({rest:'Shelter',camp:'Camp',fort:'Fort',farm:'Farm',library:'Library',sanctum:'Sanctum',ruin:'Ruin',ambush:'Lookout',fragment:'Monument',industry:'Workshop',service:'Dwelling','guild-academy':'Academy chapter','guild-arms':'Arms chapter','guild-unseen':'Private house','guild-veiled':'Secluded shrine'})[r.category]||'Landmark')
    g.font='bold 11px Georgia';g.lineWidth=3;g.strokeStyle='#1e1813';g.strokeText(label,x+7,z-3);g.fillStyle=color;g.fillText(label,x+7,z-3)
   }
  }
  g.restore()
 }
 g.strokeStyle='#dfcca0';g.strokeRect(1,1,510,510);g.font='bold 12px Georgia';g.fillStyle='#f2dba5';g.fillText('N ↑',238,18);g.fillText(span+' m',10,501);
 if(span>=1024){for(const p of MaxxiaEngine.imperialProvinces()){const x=256+(p.x-s.x)*512/span,z=256+(p.z-s.y)*512/span;if(x<8||x>504||z<8||z>504)continue;g.fillStyle='#1b1711';g.fillRect(x-3,z-3,7,7);g.fillStyle='#f3d382';g.fillRect(x-2,z-2,5,5);g.strokeStyle='#171913';g.lineWidth=3;g.strokeText(p.capital,x+6,z-4);g.fillText(p.capital,x+6,z-4)}}
 if(iwVersion()===4&&span<=1024){for(const f of MaxxiaEngine.imperialGeology(s.x,s.y,Math.min(90,span*.48))){if(f.type==='Buried cavern system'||Math.hypot(f.x-s.x,f.z-s.y)>90)continue;const x=256+(f.x-s.x)*512/span,z=256+(f.z-s.y)*512/span;if(x<5||x>507||z<5||z>507)continue;g.fillStyle=f.path?'#eed29a':'#b8cf8d';g.beginPath();g.arc(x,z,3,0,Math.PI*2);g.fill();if(span<=192){g.font='10px Georgia';g.lineWidth=2;g.strokeStyle='#1b2423';const label=f.path?'Natural '+f.type:f.type;g.strokeText(label,x+5,z-4);g.fillText(label,x+5,z-4)}}}
 if(globalThis.iw07Network?.landscapeVersion===1&&span<=2048){for(const l of MaxxiaEngine.imperialLakes?.(s.x,s.y,span*.72)??[]){const x=256+(l.x-s.x)*512/span,z=256+(l.z-s.y)*512/span;if(x<12||x>500||z<12||z>500)continue;g.font='10px Georgia';g.textAlign='center';g.lineWidth=2;g.strokeStyle='#16313c';g.fillStyle=l.fluid===21?'#c6f1ff':'#ffce8b';g.strokeText(l.type,x,z);g.fillText(l.type,x,z);g.textAlign='start';}}
 UWMap.surface(g,span);GF.mapOffices(g,span);GQ.map(g,span);StartScenario.map(g,span);MarkRecall.map(g,x=>256+(x-s.x)*512/span,z=>256+(z-s.y)*512/span);g.fillStyle='#fff9e5';g.save();g.translate(256,256);g.rotate(s.a);g.beginPath();g.moveTo(12,0);g.lineTo(-7,6);g.lineTo(-7,-6);g.closePath();g.fill();g.restore();
}
function veyrMap(canvas=null){if(iwActive())return iwMap(canvas); if(!canvas?.getContext)
 windowUI('travel','Kestrel Island · '+PP.region(s.x,s.y),()=>back()+'<canvas id="isleChart" width="512" height="512" style="display:block;width:min(100%,54vh);margin:auto" aria-label="Island map, north up"></canvas><p>North up · Gold marks your heading. Each square is 128 metres. Green numbers mark cleared encounters.</p><p>A · Amber Warrens &nbsp; B · Salt Archive &nbsp; C · Cinder Foundry</p>'+Wilds.sites.map(([label,x,z,n,count,line],i)=>'<p><b>'+(i+1)+' · '+label+'</b> · '+line+'</p>').join('')+'');
 const g=(canvas?.getContext?canvas:$('isleChart')).getContext('2d');
 if(!islandChart){
  islandChart=document.createElement('canvas');islandChart.width=islandChart.height=512;
  const c=islandChart.getContext('2d');
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const x=1688+i*4,z=688+j*4,h=PP.vertex(x,z);
   c.fillStyle=h<0?'#183d55':h<1?'#38788b':h<3?'#d6bd85':h<11?'#639153':h<18?'#41693e':h<32?'#354e38':h<45?'#817666':'#c7bfab';
   c.fillRect(i*2,j*2,2,2);
  }
  c.fillStyle='#ffffff26';for(let i=0;i<512;i+=64){c.fillRect(i,0,1,512);c.fillRect(0,i,512,1)}
  c.font='bold 16px Georgia';c.textAlign='center';c.fillStyle='#fff2c9';c.shadowColor='#000';c.shadowBlur=4;
  c.fillStyle='#cb9953';c.fillRect(152,236,64,40);c.fillStyle='#fff2c9';for(const [label,x,y] of [['Brackenford',178,232],['N',256,23],['Grey Teeth',202,153],['Mirror Lake',265,218],['Reedwater Run',366,283],['Juniper Vale',167,354],['Saltwind Strand',268,470]])c.fillText(label,x,y);
 }
 g.drawImage(islandChart,0,0);
 g.font="bold 13px Georgia";g.textAlign="center";
 Wilds.sites.forEach(([label,x,z],i)=>{
  const X=(x-1688)/2,Y=(z-688)/2;
  g.fillStyle="#271519";g.fillRect(X-8,Y-8,16,16);g.fillStyle=Wilds.sites[i][4]&&Array.from({length:Wilds.sites[i][4]},(_,j)=>Wilds.actors.get("pp4-s"+i+"-"+j)).some(a=>a.hp)?"#ffc070":"#9dd6b2";g.fillText(i+1,X,Y+5)
 });Depths.markers(g);Voices.marker(g);FieldBook.marks(g,x=>(x-1688)/2,z=>(z-688)/2,"world");MarkRecall.map(g,x=>(x-1688)/2,z=>(z-688)/2);g.translate((s.x-1688)/2,(s.y-688)/2);g.rotate(s.a);g.fillStyle='#ffd445';g.lineWidth=2;g.beginPath();g.moveTo(12,0);g.lineTo(-7,7);g.lineTo(-4,0);g.lineTo(-7,-7);g.closePath();g.stroke();g.fill();
}
function retiredMap(){
 windowUI('travel',atlasDetail?'Saltgate · Street Plan':'Isle of Veyr · Regional Map',()=>'<canvas width="730" height="340" class="map" id="chart" aria-label="Map of Veyr"></canvas><div class="row">'+button(atlasDetail?'Show island':'Show Saltgate',()=>{atlasDetail=!atlasDetail;veyrMap()})+back()+'</div>'+(!atlasDetail&&s.loc==='island'?'<div class="row" aria-label="Fast-travel destinations">'+travelStops.map((stop,i)=>button(stop[0]+(mi09Charted(i)?' · charted':''),()=>travelQuote(i))).join('')+'</div>':'')+'<p class="muted">'+(atlasDetail?'The Lantern Inn and Wren’s Supplies are just inside Westgate. Visit the Dock Office in the southeast to find work.':s.loc==='island'?'Choose a destination to fast travel. The gold dot marks your location.':'Go outdoors to fast travel. The gold dot marks this building.')+'</p>');
 const g=$('chart').getContext('2d'),w=730,h=340;
 const extent=atlasDetail?{x:-42,z:-206,w:520,h:420}:{x:-31200,z:-31000,w:59400,h:35600};
 const k=Math.min((w-24)/extent.w,(h-24)/extent.h),px=x=>w/2+(x-extent.x-extent.w/2)*k,pz=z=>h/2+(z-extent.z-extent.h/2)*k;
 g.fillStyle='#385558';g.fillRect(0,0,w,h);
 if(atlasDetail){
  g.fillStyle='#66775a';g.beginPath();g.moveTo(px(extent.x),pz(extent.z));g.lineTo(px(extent.x+extent.w),pz(extent.z));
  for(let i=90;i>=0;i--){const x=extent.x+extent.w*i/90;g.lineTo(px(x),pz(shoreline(x)))}
  g.closePath();g.fill();
 }else{
  for(let j=4;j<h-4;j+=2)for(let i=4;i<w-4;i+=2){
   const x=extent.x+extent.w/2+(i-w/2)/k,z=extent.z+extent.h/2+(j-h/2)/k,l=islandLand(x,z);
   if(l<0)continue;
   g.fillStyle=l<180?'#b2ab83':l<1550?'#84906a':l<5000?'#6c7c5b':'#697452';
   g.fillRect(i,j,2,2);
  }
 }
 const line=(points,c,weight)=>{g.strokeStyle=c;g.lineWidth=weight;g.beginPath();points.forEach(([x,z],i)=>i?g.lineTo(px(x),pz(z)):g.moveTo(px(x),pz(z)));g.stroke()};
 for(const road of island.roads)line(road,'#d0b48a',atlasDetail?2.7:1);
 if(atlasDetail){
  g.fillStyle='#9b8e72';g.fillRect(px(0),pz(island.north),island.east*k,(island.south-island.north)*k);
  for(const b of island.buildings){if(!b.id.startsWith('sg-'))continue;g.fillStyle=b.service?'#f0c689':'#4a514a';g.fillRect(px(b.x),pz(b.z),b.w*k,b.d*k)}
  g.font='12px Georgia';g.fillStyle='#fff2cc';g.fillText('Market Square',px(176),pz(-58));g.fillText('East Quay',px(354),pz(200));g.fillText('Westgate',px(-28),pz(-10));
  for(const o of island.things.filter(o=>['inn','shop','office'].includes(o[0])))g.fillText(o[3],px(o[1])+12,pz(o[2])-7);
 }else{
  g.font='12px Georgia';g.fillStyle='#fff2cc';
  for(const b of island.boroughs){
   g.fillRect(px(b.x)-2,pz(b.z)-2,4,4);
   const offset={Tidevault:[-70,-15],Saltgate:[11,17],Barleycross:[-92,14],Cinderhook:[15,-5],Greyfen:[-66,-9],Northwatch:[12,-7]}[b.name];
   g.fillText(b.name,px(b.x)+offset[0],pz(b.z)+offset[1]);
  }
 }
 $('chart').onclick=e=>{
  if(atlasDetail||s.loc!=='island')return;
  const rect=e.currentTarget.getBoundingClientRect(),x=(e.clientX-rect.left)*w/rect.width,z=(e.clientY-rect.top)*h/rect.height;
  const stops=travelStops.map((b,i)=>({i,d:Math.hypot(x-px(b[1]),z-pz(b[2]))})).sort((a,b)=>a.d-b.d);
  if(stops[0].d<15)travelQuote(stops[0].i);
 };
 const marker=s.loc==='island'?[s.x,s.y]:maps[s.loc].out?[-930,15]:island.departures[s.loc]?island.departures[s.loc]:[-932,15];
 if(marker[0]>=extent.x&&marker[0]<=extent.x+extent.w&&marker[1]>=extent.z&&marker[1]<=extent.z+extent.h){
  g.fillStyle='#ffe2a4';g.beginPath();g.arc(px(marker[0]),pz(marker[1]),4,0,TAU);g.fill();
 }
}

function travelMap(){atlasDetail=false;veyrMap()}
const travelStops=[
 ['Saltgate',-7,0,0],['Tidevault',-927.8,15,Math.PI],
 ['Barleycross',-2450,-1800,.4],['Cinderhook',2880,-3400,0],
 ['Greyfen',-6300,-5700,0],['Northwatch',1800,-12900,0],['East Quay berths',460,shoreline(460)-19,Math.PI/2],['Tidevault landing',-1020,shoreline(-1020)-19,Math.PI/2],['Westgate stable yard',-18,0,0],['Cinder Reef anchorage',1500,shoreline(1500)-19,Math.PI/2]
];
function journeyTime(stop){const kind=mi20ActiveKind(),speed=kind==='horse'?8500:kind==='cart'?3200:4800;return Math.max(1,Math.ceil(Math.hypot(s.x-stop[1],s.y-stop[2])*1.18/speed))}
function travelQuote(i){
 if(s.loc!=='island'||!travelStops[i])return;if(AH.mounted()){note('Dismount before fast travel.');return;}if(mi20ActiveKind()==='boat'){note('Use coastal route navigation while aboard.');mi20Service();return;}
 const stop=travelStops[i],[name,x,z,facing]=stop;
 const distance=Math.hypot(s.x-x,s.y-z),hours=journeyTime(stop);
 const allowed=distance>=24&&!islandBlocked(x,z);
 windowUI('journey','Travel to '+name,()=>'<p>'+ (allowed?(distance/1000).toFixed(1)+' km away · Estimated travel time '+hours+(hours===1?' hour.':' hours.'):'You are already at this destination.')+'</p><p class="muted">'+(mi20ActiveKind()==='horse'?'Mounted travel with your horse.':mi20ActiveKind()==='cart'?'Travel towing the owned cart.':'Travel on foot with no fare.')+' The game clock advances by the journey time.</p><div class="row">'+button('Set out',()=>{
  if(s.loc!=='island'||Math.hypot(s.x-x,s.y-z)<24||islandBlocked(x,z))return;
  const asset=mi20Active();if(asset&&!mi20LandOK(mi20Def(CAT,s.inventoryState.instances[asset.uid]),x,z)){note('No safe vehicle arrival at this destination.');return;}s.hours+=hours;mi12TravelTime(hours);if(asset){const item=s.inventoryState.instances[asset.uid];asset.distance=Math.min(1e10,asset.distance+distance);asset.x=x;asset.z=z;asset.energy=Math.max(0,asset.energy-hours*4);item.currentCondition=Math.max(1,item.currentCondition-Math.ceil(distance/4000));}
  travel(['roadTrip',s.x,s.y,name,'island',x,z]);s.a=facing;
  if(name==='Saltgate')s.flags.firstTown=true;
  checkpoint();chapter(name,'Journey complete');cue('reveal');
 },!allowed)+button('Back to map',closeWindow)+'</div>');
}

function livingWildsProving(){
 if(!dpDev())return;
 const rows=MaxxiaEngine.wildBiomeList?.()??[],areas=[...new Set(rows.map(r=>r.province))];
 if(!iwActive()){note('Create or enter a Normal world to visit the Living Wilds.');return}
 windowUI('livingWildsProving','Living Wilds · biome survey',()=>'<p>Choose any of 144 native biome communities. Travel to an actual supported dry location in the current world; no separate map is created.</p><select id="lwBiome" style="width:100%">'+areas.map(n=>'<optgroup label="'+esc(n)+'">'+rows.filter(r=>r.province===n).map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name+' · '+r.habitat)+'</option>').join('')+'</optgroup>').join('')+'</select><div class="dp-actions">'+button('Visit biome',()=>{const id=$('lwBiome')?.value,row=rows.find(r=>r.id===id),p=MaxxiaEngine.wildBiomeLanding(id);if(!p){note('No safe dry sample found nearby. Choose another biome.');return}MaxxiaEngine.relocate(p,0,0);syncVoxelPlayer();resetMovementSample();actors.clear();lastScan=null;play();checkpoint();note(row.name)})+button('Back',developerOptions)+'</div>');
}
function developerOptions(){const enabled=dpDev();windowUI('developerOptions','Developer tools',()=>'<p class="dp-subtitle">Optional tools for building and testing. Normal play does not need them.</p><div class="dp-menu">'+button(enabled?'Disable developer mode':'Enable developer mode',()=>{MaxxiaDemo.set({developer:!enabled});developerOptions()})+(s?button('Physical world / stress workshop',()=>globalThis.MaxxiaPhysics?.menu()):'')+(enabled&&s?button('Engine diagnostics (backquote)',()=>{$('devToggle').click()})+button('Arsenal of the Rustlands · all weapons',AR06.workshop)+button('Living Wilds · biome survey',livingWildsProving)+button('Realms · proving ground',()=>MaxxiaRealms.proving())+button('Living Orders · observer',()=>LivingOrders.menu())+button('Living towns · observer',()=>MaxxiaRadiant.menu())+button('Maritime · proving sea',()=>MaxxiaMaritime.proving())+button('Grand Amusements · all games',()=>GA.workshop())+button('Anatomy proving ground',RH.workshop)+button('Legacy command centre',dpLegacyPause)+button('Aether Corporation · all 62 capsules',()=>MaxxiaCapsules.catalogue(true))+button('Aetherstone test workshop',()=>UT.menu())+button('Original workshop',utOriginalWorkshop)+button('World work / utility tests',openPlayerWork)+button('Test destinations',()=>UT.destinations())+button('Issue testing ring',()=>{s.flags.renewalIssued=false;grantRenewal(s);note('Testing ring issued.')})+button('Return to Heartlands origin',iwReturn):'')+button('Back',closeWindow)+'</div>')}
function options(){windowUI('options','Options',()=>(globalThis.MaxxiaGraphics?button('Graphics & performance',graphicsOptions):'')+(s?button('Combat display',MC16.options):'')+'<dl class="keys"><dt><label for="fov">Field of view</label></dt><dd><input id="fov" type="range" min="65" max="100" value="'+settings.fov+'"></dd><dt><label for="look">Mouse sensitivity</label></dt><dd><input id="look" type="range" min="1" max="8" value="'+settings.sensitivity+'"></dd><dt><label for="sound">Sound effects</label></dt><dd><input id="sound" type="checkbox" '+(settings.sound?'checked':'')+'></dd><dt><label for="combatVolume">Combat volume</label></dt><dd><input id="combatVolume" type="range" min="0" max="100" value="'+settings.combatVolume+'"></dd><dt><label for="stereo">Positional stereo</label></dt><dd><input id="stereo" type="checkbox" '+(settings.stereo?'checked':'')+'></dd><dt><label for="blood">Blood and ichor</label></dt><dd><input id="blood" type="checkbox" '+(settings.blood!==false?'checked':'')+'></dd><dt><label for="reducedFX">Reduced combat effects</label></dt><dd><input id="reducedFX" type="checkbox" '+(settings.reducedFX?'checked':'')+'></dd><dt><label for="invert">Invert vertical look</label></dt><dd><input id="invert" type="checkbox" '+(settings.invert?'checked':'')+'></dd></dl>'+button('Apply',()=>{settings.fov=Number($('fov').value);settings.sensitivity=Number($('look').value);settings.invert=$('invert').checked;settings.sound=$('sound').checked;settings.combatVolume=Number($('combatVolume').value);settings.stereo=$('stereo').checked;MC11.silence();settings.blood=$('blood').checked;settings.reducedFX=$('reducedFX').checked;MC10.reset();try{localStorage.setItem('maxxia-veyr-options',JSON.stringify(settings))}catch{}closeWindow()})+' '+' '+(globalThis.MaxxiaMusic?button('Music & soundtrack',musicOptions):'')+' '+button('Interface & accessibility',dpUIOptions)+' '+button('Developer tools',developerOptions)+' '+button('Back',closeWindow))}
function musicOptions(){const music=globalThis.MaxxiaMusic,p=music.settings(),state=music.state();windowUI('musicOptions','Music & soundtrack',()=>'<p class="dp-subtitle">The Roads of the Malicite Empire · 34 original MIDI compositions</p><dl class="keys"><dt><label for="musicEnabled">Music enabled</label></dt><dd><input id="musicEnabled" type="checkbox" '+(p.enabled?'checked':'')+'></dd><dt><label for="musicVolume">Music volume</label></dt><dd><input type="range" min="0" max="100" id="musicVolume" value="'+p.volume+'"></dd></dl><p class="dp-inset">Now playing: '+esc(state.track||state.status)+'</p>'+ (state.error?'<p class="muted">'+esc(state.error)+'</p>':'')+'<div class="dp-actions">'+button('Next track',()=>{music.skip();musicOptions()},!p.enabled)+button('Apply',()=>{music.configure({enabled:$('musicEnabled').checked,volume:Number($('musicVolume').value)});closeWindow()})+button('Back',closeWindow)+'</div>')}
function dpUIOptions(){const cfg=MaxxiaDemo.settings();windowUI('uiOptions','Interface & accessibility',()=>'<dl class="keys"><dt><label for="dpScale">Interface size</label></dt><dd><select id="dpScale">'+[85,100,115,130].map(n=>'<option value="'+n+'" '+(cfg.scale===n?'selected':'')+'>'+n+'%</option>').join('')+'</select></dd><dt><label for="dpHints">Beginner hints</label></dt><dd><input id="dpHints" type="checkbox" '+(cfg.hints?'checked':'')+'></dd><dt><label for="dpDesk">Window layout</label></dt><dd><select id="dpDesk"><option value="classic" '+(cfg.desk==='classic'?'selected':'')+'>Classic movable windows</option><option value="compact" '+(cfg.desk==='compact'?'selected':'')+'>One window at a time</option></select></dd></dl><div class="dp-actions">'+button('Apply',()=>{MaxxiaDemo.set({scale:Number($('dpScale').value),hints:$('dpHints').checked,desk:$('dpDesk').value});closeWindow()})+button('Back',closeWindow)+'</div>')}
function graphicsOptions(){
 const g=globalThis.MaxxiaGraphics;if(!g)return;const p=g.config,q=g.snapshot(),perf=window.MaxxiaPerf;
 windowUI('graphics','Graphics & performance',()=>'<p>Adjust the 3D image and distant decorative detail. Nearby harvestables, equipment, monsters, collision, combat and simulation stay unchanged.</p><dl class="keys"><dt><label for="pxPreset">Quality preset</label></dt><dd><select id="pxPreset">'+[['high','High · 1440 px'],['balanced','Balanced · 1000 px (original)'],['economy','Economy · 800 px'],['low','Low · 640 px']].map(([k,n])=>'<option value="'+k+'" '+(p.preset===k?'selected':'')+'>'+n+'</option>').join('')+'</select></dd><dt><label for="pxDistance">Terrain draw distance</label></dt><dd><select id="pxDistance">'+[32,48,64,96,128,160,192].map(n=>'<option value="'+n+'" '+(p.distance===n?'selected':'')+'>'+n+' m'+(n===64?' (default)':n>128?' (experimental)':'')+'</option>').join('')+'</select></dd><dt><label for="pxHorizon">Distant terrain detail</label></dt><dd><input id="pxHorizon" type="checkbox" '+(p.horizon?'checked':'')+'> Use procedural horizon beyond 64 m</dd><dt><label for="pxAdaptive">Adaptive quality</label></dt><dd><input id="pxAdaptive" type="checkbox" '+(p.adaptive?'checked':'')+'></dd><dt><label for="pxTarget">Adaptive target</label></dt><dd><select id="pxTarget"><option value="60" '+(p.target===60?'selected':'')+'>60 FPS</option><option value="30" '+(p.target===30?'selected':'')+'>30 FPS</option></select></dd><dt><label for="pxDiagnostics">Performance display</label></dt><dd><input id="pxDiagnostics" type="checkbox" '+(p.diagnostics?'checked':'')+'></dd></dl><p>Current: '+q.effective+' · '+q.pixels+' px maximum. Terrain draws up to '+p.distance+' m; higher distances stream more chunks and use more VRAM. Adaptive mode only adjusts the quality preset; draw distance remains manual. It is not a frame-rate limiter.</p>'+button('Apply',()=>{g.set({preset:$('pxPreset').value,distance:Number($('pxDistance').value),horizon:$('pxHorizon').checked,adaptive:$('pxAdaptive').checked,target:Number($('pxTarget').value),diagnostics:$('pxDiagnostics').checked});document.dispatchEvent(new Event('maxxia-presentationchange'));closeWindow()})+' '+button('Reset defaults',()=>{g.set({preset:'balanced',adaptive:false,target:60,diagnostics:false,distance:64,horizon:true});document.dispatchEvent(new Event('maxxia-presentationchange'));graphicsOptions()})+' '+back()+(dpDev()?'<h3>Performance capture</h3><p>Record a fixed route, then export the JSON for a detailed frame-time report. Menu and gameplay samples are separated.</p>'+button(perf?.active()?'Recording…':'Record 1,800 frames',()=>{try{perf.start('PX04-'+g.snapshot().effective,1800);note('Recording; return to the world.');graphicsOptions()}catch(e){note(e.message)}},!perf||perf.active())+' '+button('Stop & export',()=>{if(!perf?.download())note('No capture yet.');graphicsOptions()},!perf):''));
}
function mark(skill){return LV.used(skill)}
const weaponIds=['sword','knife','staff',...ArsenalDefs.filter(x=>x.family==='weapon').map(x=>'mi03_'+x.referenceId)];
const ArmorDefs=globalThis.MaxxiaData.ArmorDefs;
const ArmorByAlias=Object.freeze({...Object.fromEntries(ArmorDefs.map(x=>["mi04_"+x.referenceId,x])),...Object.fromEntries(MaxxiaData.MI01CatalogueInput.templates.filter(x=>x.id.startsWith("MX-IT")&&x.armorDefinition).map(x=>[x.id,x.armorDefinition])),...{"mi17_000":{"id":"MX-A000","referenceId":1000,"displayName":"Mask of the Bargain King","family":"armor","phase":"MI17","availability":"active","iconId":"MX-MI17-MX-A000-icon","worldSpriteId":"MX-MI17-MX-A000-world","wornLayerIds":["MX-MI17-MX-A000-worn"],"provenance":{"source":"MI17 original normalized artifact armor stats"},"slot":"head","region":"head","armorRating":10,"regionProtection":48,"weightGrams":2400,"baseValue":30},"mi17_015":{"id":"MX-A015","referenceId":1015,"displayName":"Mail of the Last Warden","family":"armor","phase":"MI17","availability":"active","iconId":"MX-MI17-MX-A015-icon","worldSpriteId":"MX-MI17-MX-A015-world","wornLayerIds":["MX-MI17-MX-A015-worn","MX-MI17-MX-A015-pose-chest"],"provenance":{"source":"MI17 original normalized artifact armor stats"},"slot":"chest","region":"torso","armorRating":19,"regionProtection":47,"weightGrams":6500,"baseValue":72},"mi17_018":{"id":"MX-A018","referenceId":1018,"displayName":"Nightglass Mail","family":"armor","phase":"MI17","availability":"active","iconId":"MX-MI17-MX-A018-icon","worldSpriteId":"MX-MI17-MX-A018-world","wornLayerIds":["MX-MI17-MX-A018-worn","MX-MI17-MX-A018-pose-chest"],"provenance":{"source":"MI17 original normalized artifact armor stats"},"slot":"chest","region":"torso","armorRating":19,"regionProtection":47,"weightGrams":6500,"baseValue":72},"mi17_019":{"id":"MX-A019","referenceId":1019,"displayName":"Shield of the First Dawn","family":"shield","phase":"MI17","availability":"active","iconId":"MX-MI17-MX-A019-icon","worldSpriteId":"MX-MI17-MX-A019-world","wornLayerIds":["MX-MI17-MX-A019-shield-worn"],"provenance":{"source":"MI17 original normalized artifact armor stats"},"slot":"offhand","armorRating":0,"shieldRating":17,"weightGrams":3700,"baseValue":48,"blockPercent":58,"blockFatigue":1,"condition":105,"coverage":["shoulderLeft","hands","torso","legs"],"blockArc":1.05},"mi17_020":{"id":"MX-A020","referenceId":1020,"displayName":"Hexward","family":"shield","phase":"MI17","availability":"active","iconId":"MX-MI17-MX-A020-icon","worldSpriteId":"MX-MI17-MX-A020-world","wornLayerIds":["MX-MI17-MX-A020-shield-worn"],"provenance":{"source":"MI17 original normalized artifact armor stats"},"slot":"offhand","armorRating":0,"shieldRating":13,"weightGrams":2800,"baseValue":34,"blockPercent":48,"blockFatigue":0.75,"condition":80,"coverage":["shoulderLeft","hands","torso"],"blockArc":0.9}}});
const ClothingSlots={"witchrobe":"clothingChest","merchanttunic":"clothingChest","witchleggings":"clothingLegs","merchanttrousers":"clothingLegs"};
const armorIds=[...ArmorDefs.map(x=>"mi04_"+x.referenceId),'ironhelm','ironcuirass','irongauntlets','irongreaves','ironboots','witchhood','witchrobe','witchgloves','witchleggings','witchshoes','leatherhood','leatherjerkin','leathergloves','leatherleggings','leatherboots','merchantcap','merchanttunic','merchantgloves','merchanttrousers','merchantboots'];
const equipmentSlots={sword:'weapon',knife:'weapon',staff:'weapon',ironhelm:'head',ironcuirass:'chest',irongauntlets:'hands',irongreaves:'legs',ironboots:'feet',witchhood:'head',witchrobe:'chest',witchgloves:'hands',witchleggings:'legs',witchshoes:'feet',leatherhood:'head',leatherjerkin:'chest',leathergloves:'hands',leatherleggings:'legs',leatherboots:'feet',merchantcap:'head',merchanttunic:'chest',merchantgloves:'hands',merchanttrousers:'legs',merchantboots:'feet'};
const slotOrder=['clothingLegs','clothingChest','legs','feet','chest','skirt','shoulderLeft','shoulderRight','robe','sash','head','handLeft','hands'];
const accessoryCategories=[['ring','Rings']];
const accessorySlots=['amulet1','ring1','ring2','ring3','ring4','ammo'];
const allWornSlots=[...slotOrder,...accessorySlots,'hands2','handLeft2','shoulderLeft2','shoulderRight2'];
const slotLabels={weapon:'Weapon',head:'Head',chest:'Chest',hands:'Hands',legs:'Legs',feet:'Feet'};
const armorValues={ironhelm:6,ironcuirass:14,irongauntlets:4,irongreaves:9,ironboots:5,witchhood:1,witchrobe:3,witchgloves:1,witchleggings:2,witchshoes:1,leatherhood:3,leatherjerkin:8,leathergloves:2,leatherleggings:5,leatherboots:3,merchantcap:1,merchanttunic:2,merchantgloves:1,merchanttrousers:1,merchantboots:2};
const MI06Defs=globalThis.MaxxiaData.MI06Defs;
const MI06ByAlias=Object.fromEntries(MI06Defs.map(x=>["mi06_"+x.referenceId,x]));
const MI07Defs=globalThis.MaxxiaData.MI07Defs;
const MI07ByAlias=Object.fromEntries(MI07Defs.map(x=>["mi07_"+x.referenceId,x]));
const MI08Defs=globalThis.MaxxiaData.MI08Defs;
Object.assign(MI07ByAlias,Object.fromEntries(MI08Defs.map(x=>["mi08_"+x.referenceId,x])));
const accessoryData={"amberamulet": ["Amber amulet", 12, "amulet", 1], "copperbracelet": ["Copper bracelet", 8, "bracelet", 1], "silverring": ["Silver ring", 15, "ring", 1], "leatherbracer": ["Leather bracer", 10, "bracer", 2], "wardmark": ["Ward mark", 18, "mark", 2], "quartzcrystal": ["Quartz crystal", 20, "crystal", 1]};
for(const [id,[name,price,type,ar]] of Object.entries(accessoryData)){items[id]=[name,price];equipmentSlots[id]=type;armorValues[id]=ar}
for(const x of ArsenalDefs){const a='mi03_'+x.referenceId;items[a]=[x.displayName,x.baseValue];if(x.family==='weapon')equipmentSlots[a]='weapon'}
slotLabels.offhand='Off hand';Object.assign(slotLabels,{cloak:'Cloak',clothingArms:'Armbands',clothingFeet:'Shoes / boots',sash:'Sash'});Object.assign(slotLabels,{shoulderLeft:'Left pauldron',shoulderRight:'Right pauldron',clothingChest:'Underclothing · chest',clothingLegs:'Underclothing · legs'});for(const d of ArmorDefs){const a='mi04_'+d.referenceId;items[a]=[d.displayName,d.baseValue];equipmentSlots[a]=d.slot;armorValues[a]=d.armorRating}Object.assign(equipmentSlots,ClothingSlots);
for(const [id,x] of Object.entries(MI06ByAlias)){items[id]=[x.displayName,x.baseValue];equipmentSlots[id]=x.slot;armorValues[id]=x.armor}
for(const [id,x] of Object.entries(MI07ByAlias)){items[id]=[x.displayName,x.baseValue];equipmentSlots[id]=x.slot;armorValues[id]=x.armor}
function slotAccepts(slot,id){return !!MaxxiaItemCore.resolve(CAT,id)?.slots?.includes(slot)}
function slotsFor(id){return MaxxiaItemCore.resolve(CAT,id)?.slots||[]}
function equippedCount(id){return Number(s.equipped===id)+Object.values(s.worn||{}).filter(x=>x===id).length}
function armorRating(){return allWornSlots.reduce((total,k)=>total+(armorValues[s.worn?.[k]]||0),0)}
function protection(){return Math.min(60,armorRating())}
function physicalDamage(raw){return Math.round(raw*(1-protection()/100)*100)/100}
function hpDisplay(v){return Number(v.toFixed(2))}
const portrait='<svg viewBox="0 0 60 105" width="76" aria-label="Paper doll"><path fill="#86754f" stroke="#dfbd7e" d="M24 20V7h12v13l12 6 7 31-7 2-8-22-1 25 4 33H32l-2-25-2 25H17l4-33-1-25-8 22-7-2 7-31z"/><path d="M23 23l14 0 8 23-8 14H23l-8-14z" fill="#43504d"/></svg>';
function itemCategory(id){if(id?.startsWith('MX-IT'))return ({weapon:'Weapons',ammunition:'Weapons',armor:'Armor',shield:'Armor',clothing:'Clothing',accessory:'Accessories',scroll:'Magic',book:'Books',spellbook:'Books',drug:'Potions',potion:'Potions',furniture:'Furniture'})[CAT.templates[CAT.aliases[id]]?.family]||'Other';if(id?.startsWith('mi17_'))return ({weapon:'Weapons',armor:'Armor',shield:'Armor',clothing:'Clothing',accessory:'Accessories'})[CAT.templates[CAT.aliases[id]]?.family]||'Other';return id==='mi12_278'?'Books':id?.startsWith('mi12_p')?'Potions':id?.startsWith('mi11_')?'Reagents':id?.startsWith('mi10_')?'Reagents':id?.startsWith('mi09_')?'Books':MI07ByAlias[id]?'Clothing':weaponIds.includes(id)||ArsenalByAlias[id]?.family==='ammunition'?'Weapons':armorIds.includes(id)?'Armor':(accessoryData[id]||MI06ByAlias[id]?.family==='accessory')?'Accessories':MI06ByAlias[id]?.family==='wand'?'Weapons':id==='tonic'?'Potions':'Other'}
function starterGear(career){return ({Warrior:{head:'ironhelm',chest:'ironcuirass',hands:'irongauntlets',legs:'irongreaves',feet:'ironboots'},Witch:{head:'witchhood',chest:'witchrobe',hands:'witchgloves',legs:'witchleggings',feet:'witchshoes'},Thief:{head:'leatherhood',chest:'leatherjerkin',hands:'leathergloves',legs:'leatherleggings',feet:'leatherboots'},Merchant:{head:'merchantcap',chest:'merchanttunic',hands:'merchantgloves',legs:'merchanttrousers',feet:'merchantboots'},Custom:{head:'merchantcap',chest:'merchanttunic',hands:'merchantgloves',legs:'merchanttrousers',feet:'merchantboots'}}[career]||{head:'merchantcap',chest:'merchanttunic',hands:'merchantgloves',legs:'merchanttrousers',feet:'merchantboots'})}
function buildLoadout(career,weapon){const worn=starterGear(career),bag={[weapon]:1};Object.values(worn).forEach(id=>bag[id]=(bag[id]||0)+1);return {bag,worn}}
function itemSlot(id){return equipmentSlots[id]||null}
function equippedItemInSlot(slot){return slot==='weapon'?s?.equipped:(s?.worn?.[slot]||null)}
function isEquippedItem(id){return s?.equipped===id||Object.values(s?.worn||{}).includes(id)}
function dpJournal(){
 const tiles=[['Quest book','Track contracts, objectives and deadlines.',()=>Meridian.open('quests')],['Chronicle','Your adventures, rumours, notes and read books.',FieldBook.open],['Discovered places','Locations you have found.',()=>{if(iwActive())POI.survey();else FieldBook.go('Places')}],['Bestiary','Creatures you have encountered.',MB04Journal.open],['Alchemy journal','Known ingredients, recipes and tools.',()=>AL03.open([],0,'potion',{tab:'Journal'})],['Factions','Membership and chapter directions.',()=>Meridian.open('factions')],['Mark & Recall','Remember and return to places.',()=>Meridian.open('mark-recall')],['Personal notes','Write a note or mark a location.',()=>FieldBook.newNote()]];
 if(iwActive()&&globalThis.iw07Network?.census)tiles.push(['Local directory','People and merchants in the nearest town.',()=>iw11Register()]);
 if(iwActive()&&globalThis.iw07Network?.districts)tiles.push(['Property register','Buildings and ownership in the nearest town.',iw08Register]);
 if(dpDev())tiles.push(['Imperial Architect workshop','Preview and export procedural building blueprints.',()=>window.open(new URL('BA_Architect_Workshop.html',document.baseURI),'_blank','noopener')]);
 windowUI('journalHome','Journal',()=>'<p class="dp-subtitle">'+esc(s.name)+' · '+esc(uiDate(s.hours))+'</p><div class="dp-journal-grid">'+tiles.map(([title,desc,fn])=>'<section><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p>'+button('Open '+esc(title),fn)+'</section>').join('')+'</div><div class="dp-actions">'+button('Combat log',()=>MC16.log())+button('Close',closeWindow)+'</div>');
}
function journal(){dpJournal()}
function oldNotebookMenu(){if(s.flags.me01)return windowUI('journal','Island notebook',()=>back()+button('Witness notes',Voices.notes)+button('Object register',()=>meRegister())+button('Field guide',veyrMap)+button('Write notes',()=>FieldBook.newNote()));windowUI('journal','Journal',()=>'<p><b>Storm Refuge</b><br>'+(s.flags.escaped?'You reached the Salt Road.':'Find an exit from Tidevault. The maintenance placard may help.')+'</p><p><b>Missing Shipment</b><br>'+(s.flags.paid?'Iona paid you 12 gold for resolving the grain dispute.':s.flags.job?'Look for the bonded grain near the east quay, question Tamsin, or read the dock office ledger. Report back to Iona.':'Ask at Saltgate’s dock office for work.')+'</p>'+(s.flags.ledger?'<p>The ledger cites an obsolete tariff. A second entry records three seized crates bound for the Broken Pumpworks.</p>':'')+(s.flags.room?'<p>Your bed at the Lantern Inn is paid for.</p>':'')+styledButton('Legendary relics',mi17Journal)+styledButton('Bestiary',MB04Journal.open)+back())}
let mapRotation=0;
function mapWindow(which=s.loc){
 const deep=Depths.nowRoom();if(deep)return Depths.chart(deep);
 if(which==='island'&&Math.abs(s.x-2055)<68&&Math.abs(s.y-1200)<41)return brackenfordChart();if(which==='island'){atlasDetail=cityAt(s.x,s.y);veyrMap();return}
 windowUI('map',esc(maps[which].name)+' · Automap',()=>'<canvas width="580" height="235" class="map" id="chart" aria-label="Explored floor map"></canvas><div class="row">'+(['upper','lower','stairs'].includes(which)?button('Stores',()=>mapWindow('upper'),which==='upper')+button('Intake',()=>mapWindow('lower'),which==='lower')+button('Stair',()=>mapWindow('stairs'),which==='stairs'):'')+button('Rotate left',()=>{mapRotation--;mapWindow(which)})+button('Rotate right',()=>{mapRotation++;mapWindow(which)})+back()+'</div>');
 const c=$('chart'),g=c.getContext('2d'),m=maps[which];
 const width=m.layout[0].length,height=m.layout.length,scale=Math.min(520/(width+height),180/(width+height)*2);
 const yaw=mapRotation*Math.PI/2+Math.PI/4,cs=Math.cos(yaw),sn=Math.sin(yaw);
 function project(x,z,y){
  const dx=x-width/2,dz=z-height/2;
  return [290+(dx*cs-dz*sn)*scale,117+(dx*sn+dz*cs)*scale*.49-y*scale*.72]
 }
 function face(points,color){
  g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.strokeStyle='#1a2221';g.stroke()
 }
 const seen=s.seen[which]||{}, tiles=[];
 g.fillStyle='#121918';g.fillRect(0,0,580,235);
 m.layout.forEach((row,z)=>[...row].forEach((v,x)=>{if(seen[x+','+z])tiles.push([x,z,v])}));
 tiles.sort((a,b)=>(a[0]-b[0])*sn+(a[1]-b[1])*cs);
 for(const [x,z,v] of tiles){
  const e=which==='vault'?0:elevation(which,x+.5,z+.5),h=v==='#'?.75:.04;
  const a=project(x,z,e+h),b=project(x+1,z,e+h),d=project(x,z+1,e+h),f=project(x+1,z+1,e+h);
  if(v==='#'){
   face([d,f,project(x+1,z+1,e),project(x,z+1,e)],'#66583e');
   face([b,f,project(x+1,z+1,e),project(x+1,z,e)],'#514632');
  }
  face([a,b,f,d],v==='#'?'#a49167':'#53645a');
 }
 if(which==='vault'){
  for(const b of vault.solids.filter(b=>['deck','landing','tread','bridge'].includes(b.type))){
   for(let dz=0;dz<b.d;dz+=1)for(let dx=0;dx<b.w;dx+=1){
    const x=b.x+dx,z=b.z+dz,w=Math.min(1,b.w-dx),d=Math.min(1,b.d-dz);
    if(!seen[Math.floor(x)+','+Math.floor(z)])continue;
    face([project(x,z,b.top),project(x+w,z,b.top),project(x+w,z+d,b.top),project(x,z+d,b.top)],b.type==='bridge'?'#b58b5e':'#8e8874')
   }
  }
 }
 if(which===s.loc){
  const [x,y]=project(s.x,s.y,(which==='vault'?s.feet:elevation(which,s.x,s.y))+.13);
  g.fillStyle='#f7c96e';g.beginPath();g.arc(x,y,4,0,TAU);g.fill()
 }
}
let lastDistrict='',nextDistrictCheck=0;
function enterArea(){firstPersonView.reset();MB05.releaseView();spatialInvalidateInventory();if(window.MaxxiaEngine){if(!window.MaxxiaEngine.isVeyr())window.MaxxiaEngine.newVeyr();relocateVoxelPlayer()}mi22Selected=null;mi19Preview=null;mi19RestUID=null;if(!mi20FurnitureRoom(s.loc))delete s.furnitureSeat19;mi18OpenId=null;cancelArsenal(true);lastDistrict=s.loc==='island'?districtAt(s.x,s.y):'';nextDistrictCheck=0;eyeLag=0;currentTarget=null;selectedPileId=null;pitch=s.loc==='vault'&&s.feet>3?-.24:0;lift=velocity=0;autorun=false;$('viewport').classList.toggle('outside',!!maps[s.loc].out);if(!s.seen[s.loc])s.seen[s.loc]={};discover();updateHUD()}
function travel(o){if(AH.mounted()){note('Dismount before entering or travelling.');return;}if(mi20Active()&&o[4]!=='island'){note('Park or disembark before entering.');return;}if(o[4]&&mi20FurnitureRoom(o[4])&&o[4]!=='mi19-room'&&!mi20RoomAsset(s.inventoryState,o[4])){note('An owned title is required.');return;}if(o[4]==='mi19-room'&&!s.flags.room){note('Rent a room from Mara first.');return}mi19Stand();mi17Cleanup(s.inventoryState,true);const old=s.loc;s.loc=o[4];s.x=o[5];s.y=o[6];s.a=o[4]==='coast'||o[4]==='town'?0:o[0]==='up'?0:-Math.PI/2;if(o[4]==='vault'){s.feet=3.6;s.a=Math.PI;}
 if(o[4]==='island')s.a=island.departures[old]?.[2]??0;if(o[0]==='exit')s.flags.escaped=true;enterArea();play();
 if(s.loc==='island'&&o[0]==='exit'&&!s.flags.firstCoast){s.flags.firstCoast=true;checkpoint();chapter('The Salt Road','II · Kestrel Island');cue('reveal')}
 
}
function blocked(loc,x,y,flags=s.flags){
 if(loc==='island')return islandBlocked(x,y,0);
 const col=Math.floor(x),row=Math.floor(y);
 const tile=maps[loc].layout[row]?.[col];
 if(!tile)return true;
 if(loc==='vault')return tile==='#';
 if(loc==='upper'&&col===8&&row===5)return !flags.open;
 return tile==='#';
}
function discover(){
 if(s.loc==='island')return;

 const seen=s.seen[s.loc],x=Math.floor(s.x),y=Math.floor(s.y);
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
  if(!dx||!dy||(!blocked(s.loc,x+dx,y)&&!blocked(s.loc,x,y+dy)))seen[(x+dx)+','+(y+dy)]=true;
 }
}
function worldThingsReference(loc){
 const piles=groundPiles(loc,s.x,s.y).map(pileThing);
 if(loc==='island')return nearbyIslandThings(s.x,s.y,32).concat(mi10Things(s.x,s.y),mi11Things(s.x,s.y),piles,mi17Things(loc),mi20Things(loc),mi22WorldThings(loc),MB05.thingsReference(loc));
 const things=maps[loc].things;
 const creature=s?.crawler;
 const base=(loc!=='vault'||!Number.isFinite(creature?.x)||!Number.isFinite(creature?.z))?things:things.map(o=>o[0]==='rat'?[o[0],creature.x,creature.z,o[3]]:o);
 return base.concat(piles,mi17Things(loc),mi19Things(loc),mi21Things(loc),mi22WorldThings(loc),MB05.thingsReference(loc));
}
function present(id){return !(id==='rat'&&s.flags.dead||id==='key'&&(s.bag.key||s.flags.open)||id==='cargo'&&(s.bag.cargo||s.flags.paid))}
function interact(details=false){
 const o=currentTarget;if(!o||!worldThings(s.loc,Math.hypot(o[1]-s.x,o[2]-s.y)).some(t=>t[0]===o[0]&&t[1]===o[1]&&t[2]===o[2])){note('Nothing within reach.');return}
 const id=o[0];
 if(id.startsWith('beast:')){MB05.interact(id.slice(6));return;}if(id.startsWith('market22:')){mi22Open(id.slice(9));return}if(id.startsWith('loot22:')){mi22LootOpen(id.slice(7));return}
 if(id.startsWith('religion:')){mi21SiteOpen(id.slice(9));return;}if(id.startsWith('vehicle:')){mi20AssetPanel(id.slice(8));return;}if(id.startsWith('furniture:')){const uid=id.slice(10);if(!details&&GA.cabinet(uid,()=>mi19Reach(uid)))return;mi19Inspect(uid);return}
 if(id.startsWith('legend:')){mi17Open(MI17ById[id.slice(7)]);return}
 if(id.startsWith('reagent:')){const n=MI11BySource[id];if(details||!n||n.method==='corpse'){if(n)mi11Open(n);return}mi11Quick(n);return}
 if(id.startsWith('plant:')){const n=MI10ByNode[id];if(!n)return;if(details)mi10OpenNode(n);else if(mi10Ready(n,Math.floor(s.hours),s.inventoryState)){if(mi10Harvest(n))updateHUD();}else note(n.displayName+' · '+mi10Status(n));return}
 if(id.startsWith('pile:')){Field.take(id);return}
 if(id.startsWith('facade:')){note(o[3]+' · Private residence');return}
 if(id==='mi20Exit'){const a=mi20RoomAsset(s.inventoryState,s.loc);if(a)mi20ExitProperty(s.inventoryState.instances[a.uid].templateId);return;}if(id.startsWith('house:')){const title=Object.keys(MI20Buildings).find(k=>'house:'+MI20Buildings[k]===id);if(title){if(mi20Find(s.inventoryState,title))mi20PropertyEnter(title);else travel(o);return;}}if(o[4]){travel(o);return}
 switch(id){
 case 'door':
  if(s.flags.open){note('The bulkhead is open.');break}
  if(s.bag.key||Traits.roll(10+LVTree.effective(s,'Lockpick')*2+Traits.get('Agility')*.45+LVPerks.r('lock')*100)){s.flags.open=true;window.MaxxiaEngine?.openBulkhead(voxelOrigin("vault"));if(!s.bag.key)mark('Lockpick');note(s.bag.key?'Key turns.':'You pick the lock.')}
  else note('The customs gate is locked. The key hangs in the west intake recess.');
  break;
 case 'sign':note('WEST FLIGHT ↓ INTAKE AND KEY HOOK · EAST FLIGHT ↑ COASTAL EXIT');break;
 case 'intake':note('Seawater pours in through a broken Imperial sluice.');break;
 case 'citysign':note('LANTERN INN AND SUPPLIES · FIRST BLOCK SOUTH. DOCK OFFICE · EAST QUAY.');break;
 case 'quaysign':note('EAST QUAY · DOCK OFFICE TO THE NORTH. FREIGHT ON THE WATERFRONT.');break;
 case 'milestone':note('SALTGATE EAST · BARLEYCROSS NORTHWEST');break;
 case 'key':if(take('key'))note('You take the Tidevault key.');break;
 case 'chest':inventory(true);break;
 case 'rat':note('The bilge crawler snaps at you. Ready your weapon or slip past.');break;
 case 'cargo':
  if(s.flags.release||Interaction.sneaking()){if(take('cargo',!s.flags.release,!s.flags.release))note('Grain sack added to your pack.')}
  else note('A quarantine seal binds the sack. Talk to Tamsin or hold Ctrl + E to steal it.');
  break;
 case 'ledger':if(!s.flags.ledger){s.flags.ledger=true;mark('Perception')};note('The tariff order is decades out of date. A later entry names the Broken Pumpworks. Evidence recorded.');break;
 case 'clerk':clerk();break;
 case 'porter':porter();break;
 case 'innkeeper':inn();break;
 case 'trader':openConversation('trader');break;
 case 'bed':if(s.flags.room)rest();else note('Mara rents beds at the counter.');break;
 }
}
function death(){AH.detachForTravel();mi17Cleanup(s.inventoryState,true);mi13Cleanup();if(s.inventoryState.magic15)s.inventoryState.magic15.effects={};windowUI('death','The tide comes in',()=>'<p>Your voyage ends below the cliffs. Return to your last safe arrival or load a manual save.</p><div class="row">'+(MC16.prefs.log?button('Combat log',()=>MC16.log()):'')+(s.loc==='island'&&remains?.rows.size<1024?(UT.boundBed()?button('Revive at bound bed',()=>UT.respawnHome()):'')+button('Revive · leave loose pack items behind',()=>reviveHere()):'')+button('Return to safe arrival',()=>{if(!load(currentRecovery()))note('No safe arrival saved.')},!currentRecovery())+button('Load manual save',()=>{if(!load(currentManual()))note('No valid saved game.')},!currentManual())+button('Title screen',()=>{s=null;title()})+'</div>');if(!settings.reducedFX&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
 panel.animate?.([{opacity:.45,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:380,easing:'ease-out'});}
function legacyAttack(spell=false,intent=null,swingStarted=null,weaponTiming=null){
 if(!s||page!=='play')return;
 if(spell&&performance.now()<hitUntil)return;
 if(spell&&MaxxiaArcana.lookup(s.spell))return castArc(MaxxiaArcana.lookup(s.spell));
 if(spell&&s.spell==='Still Step'){
  if(s.sp<2){note('Not enough spell points.');return}
  mi14Dispatch('on-use','spell:Still Step','player',{},'MI14:spell-still-step');hitUntil=performance.now()+420;MC13.cast('Still Step',[],'STILL STEP  '+Math.ceil(s.quiet)+'s');cue('veil');mark('Alteration');mark('Mysticism');updateHUD();note('Your footsteps fall silent.');return;
 }
 if(spell&&s.spell==='Mend'){
  if(s.sp<4||s.hp===s.maxHP){note(s.sp<4?'Not enough spell points.':'You are already unhurt.');return}
  const before=s.hp;mi14Dispatch('on-use','spell:Mend','player',{},'MI14:spell-mend');hitUntil=performance.now()+420;MC13.cast('Mend',[],'MEND  +'+hpDisplay(s.hp-before)+' HP');cue('mend');mark('Restoration');updateHUD();note('Mend restores your health.');return;
 }
 if(!spell&&!s.ready){note('Press F to ready your weapon.');return}
 if(performance.now()<hitUntil)return;
 const uid=slotUID('weapon'),k=spell?'Destruction':MC04.legacy(uid?s.equipped:null);
 const level=mi15Skill(k),timing=spell?MC04.technique(LVPerks.derived(s,k,{attackRecoveryMs:420,fatigueCost:Traits.cost(1),damageMin:1,damageMax:1}),level):(weaponTiming??meleeDefinition()),direction=spell?null:MeleeRules.strike(timing,intent??Field.strike);
 if(spell&&s.sp<3){note('Not enough spell points.');return}
 if(!spell&&s.fatigue<timing.fatigueCost){note('Too exhausted to attack.');return}
 let contact=MC03.pick(spell?5:direction.reach,spell?'spell':direction.kind);
 const weapon=materialItem('weapon'),material=weapon?.materialId??null;
 if(!spell&&contact?.id&&!Traits.hit(level))contact=null;
 let damage,quality,pierce=0;
 if(spell){
  damage=3+(level>=25?2:0);
  mi14Dispatch('on-use','spell:Spark','player',{},'MI14:spell-spark');
 }else{
  const rng=ArsenalRules.roll(s.inventoryState.rngState);
  const strike=MC04.strike(direction.damage,level,s.fatigue,rng.value,timing.lvPerk);
  const res=MI.transact(CAT,s.inventoryState,{type:uid?'legacyWear':'unarmedStrike',uid,nextSeed:rng.seed,expectedRevision:s.inventoryState.revision});
  if(!res.ok){note(res.error);return}
  s.inventoryState=res.state;
  damage=LVPerks.melee(s,k,contact,Field.damage(mi13PlayerAttack(strike.damage+mi12Strength())));
  quality=strike.quality;pierce=strike.pierce;
  s.fatigue=hpDisplay(Math.max(0,s.fatigue-timing.fatigueCost));
 }
 const finish=()=>{
  legacyDuration=spell?420:timing.attackRecoveryMs;
  const started=performance.now();
  if(spell||swingStarted===null)arsenalAnimation={variant:spell?0:direction.variant,alias:s.equipped,started,impact:started,duration:legacyDuration,cast:spell};
  hitUntil=spell||swingStarted===null?started+legacyDuration:meleeDeadline(swingStarted,legacyDuration,started);
  if(!spell){arsenalReadyAt=hitUntil;MC01.publish('strike-profile',{source:'player',weapon:timing.id,direction:direction.kind,charge:direction.charge,rawDamage:direction.damage,range:[direction.min,direction.max],reach:direction.reach})}
  if(spell||swingStarted===null)cue(spell?'spark':'swing');
  if(spell)MC13.cast('Spark',contact?.id?[contact.id]:[],contact?.blocked?'BLOCKED':contact?.id?'SPARK':'DISSIPATED',contact);
  MC01.aim(contact);if(contact?.id)MC01.quality(quality);
  if(contact?.group==='radiant'){const n=MaxxiaRadiant.hurt(contact.id,damage);if(n){mark(k);cue('hit');MC01.result('player',contact.id,n,false)}checkpoint();
  }else if(contact?.group==='vehicle'){Capsule.damageVehicle(contact.id,damage,spell?'Spell impact':'Weapon strike',false,spell?'arcane':'physical');mark(k);cue('hit');
  }else if(contact?.group==='beast'){
   const dealt=MB03.damage(contact.id,damage,spell?'arcane':'physical',material,null,!spell,pierce);
   mark(k);if(dealt){cue('hit');LVPerks.finishMelee(timing,k,contact.id,dealt,quality,direction)}note((!spell&&AL05.melee(uid,contact.id,dealt))||MC04.label(quality,dealt));
  }else if(contact?.group==='reagent'){
   mi11Strike(MI11BySource[contact.id],damage,k,quality);if(!spell)AL05.melee(uid,contact.id,damage);
  }else if(contact?.group==='rat'){
   strikeCrawler(damage,k,quality);if(!spell)AL05.melee(uid,'rat',damage);
  }else{
   MC01.publish('result',{source:'player',damage:0,outcome:contact?.blocked?'blocked':'miss'});
   note(contact?.blocked?'Stopped by cover.':spell?'Spark disperses.':'Your swing hits air.');
  }
 updateHUD();return true;};
 return swingStarted===null?MC01.run(MC01.begin(spell?'spell':'legacy',uid),finish):finish();
}
let creatureFlash=0;
function canHitCrawler(rat,spell){
 if(!rat||!present('rat'))return false;
 const distance=Math.hypot(rat[1]-s.x,rat[2]-s.y);
 if(!visible(rat,spell?5:1.85,distance<.65?1.35:.62))return false;
 // Melee sweeps from waist height to the floor, so a low creature remains
 // hittable while looking straight ahead. Spells keep a tighter vertical cone.
 const aim=Math.atan2(elevation(s.loc,rat[1],rat[2])+.27-cameraY(),distance);
 return Math.abs(aim-pitch)<(spell?.82:1.57);
}
function angle(a){return Math.atan2(Math.sin(a),Math.cos(a))}
function visible(o,range,fov){if(window.MaxxiaEngine?.isVeyr()&&s){const d=Math.hypot(o[1]-s.x,o[2]-s.y);if(d>range||Math.abs(angle(Math.atan2(o[2]-s.y,o[1]-s.x)-s.a))>fov)return false;return voxelVisibleThing(o)}if(o[0].startsWith('furniture:')){return mi19Reach(o[0].slice(10),s.inventoryState,range)&&Math.abs(angle(Math.atan2(o[2]-s.y,o[1]-s.x)-s.a))<=fov}
 const dx=o[1]-s.x,dy=o[2]-s.y,d=Math.hypot(dx,dy);
 if(d>range||Math.abs(angle(Math.atan2(dy,dx)-s.a))>fov)return false;
 if(o[0].startsWith('pile:'))return pileReach(getPile(o[0]),range);
 if(s.loc==='vault')return vaultSight(o);
 if(s.loc==='island'){
  for(let i=.13;i<d-.22;i+=.17){const x=s.x+dx*i/d,z=s.y+dy*i/d;if(islandBuilding(x,z))return false}
  return true
 }
 for(let t=.12;t<d-.18;t+=.12)if(blocked(s.loc,s.x+dx*t/d,s.y+dy*t/d,o[0]==='door'?{open:true}:s.flags))return false;
 return true;
}
function brackenfordChart(canvas=null){
 const {lots,address}=PP.village;
 if(!canvas?.getContext)windowUI('travel','Brackenford · '+(address(s.x,s.y)?.name||'Village plan'),()=>back()+button('Island chart',veyrMap)+button('Merchants',Borough.directory)+
 '<canvas id="villagePlan" width="840" height="510" style="display:block;margin:8px auto;width:100%;max-width:840px" aria-label="Brackenford street plan"></canvas><p>North up · Gold shows your position. White marks show entrances. Double outlines indicate upstairs rooms. Gold dots mark merchants, blue dots mark neighbours.</p>'+
 '<div style="columns:3;line-height:1.5">'+lots.map(b=>'<div style="break-inside:avoid">'+(b.id+1)+' · '+esc(b.name)+(b.upper?' ↑':'')+'</div>').join('')+'</div>');
 const c=(canvas?.getContext?canvas:$('villagePlan')).getContext('2d'),X=x=>420+(x-2055.5)*6,Z=z=>255+(z-1200.5)*6;
 c.fillStyle='#334535';c.fillRect(0,0,840,510);
 c.fillStyle='#b0996e';for(const z of [-19.5,0,19.5])c.fillRect(36,255+z*6-11,768,22);
 c.fillRect(396,1,48,508);
 for(const z of [135,375]){c.fillStyle='#b0996e';c.fillRect(355,z-24,130,48);c.fillStyle='#4f90ad';c.fillRect(408,z-12,24,24)}
 c.font='bold 22px Georgia';c.textAlign='center';
 for(const b of lots){
  const x=X(b.x+.5),z=Z(b.z+.5),w=b.w*6,d=b.d*6;
  c.fillStyle=({tile:'#a7583c',slate:'#4e5966',shingles:'#795034',thatch:'#92743d'})[b.roof];
  c.fillRect(x-w,z-d,w*2,d*2);c.strokeStyle='#dfc084';c.strokeRect(x-w,z-d,w*2,d*2);
  if(b.upper)c.strokeRect(x-w+4,z-d+4,w*2-8,d*2-8);
  c.fillStyle='#fff4ce';c.fillRect(x-8,z+d*b.dir-3,16,6);c.fillText(b.id+1,x,z+7);
 }
 for(const a of Borough.all){
  const [x,y,z]=Borough.pos(a);
  c.fillStyle=a.store?'#ffce4a':'#bcf9ed';
  c.fillRect(X(x)-2,Z(z)-2,4,4);
 }
 if(Borough.pin){const b=Borough.pin.b;c.strokeStyle='#ffdc43';c.lineWidth=4;c.strokeRect(X(b.x+.5)-b.w*6-4,Z(b.z+.5)-b.d*6-4,b.w*12+8,b.d*12+8)}
 FieldBook.marks(c,X,Z,"surface");MarkRecall.map(c,X,Z,840,510);c.translate(X(s.x),Z(s.y));c.rotate(s.a);c.fillStyle='#ffcc22';c.strokeStyle='#18130e';c.lineWidth=2;
 c.beginPath();c.moveTo(13,0);c.lineTo(-8,8);c.lineTo(-5,0);c.lineTo(-8,-8);c.closePath();c.fill();c.stroke();
}
