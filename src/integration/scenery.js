let dressing;
function sceneryHint(o){
 const t=MaxxiaWorkshop.Textiles.designs[o.template];
 if(t?.fort&&t.n===23)return 'E play drum · G move';
 if(t?.field&&t.n===11||t?.jail&&t.n===20||t?.crypt&&t.n===14||t?.temple&&t.n===3||t?.fort&&t.n===16)return 'E ring bell · G move';
 if(t?.field&&t.n===20||t?.jail&&t.n===21||t?.crypt&&t.n===8||t?.temple&&t.n===0||t?.fort&&t.n===17)return (dressing.weaves.get(o.seq)?.open?'E light':'E extinguish')+' · G move';
 if(t?.botany&&t.crop)return dressing.weaves.get(o.seq)?.open?'Picked · G move':'E harvest · G move';
 if(t?.machine&&t.n===18)return 'E switch lamps within 4 m · G move';
 if((t?.machine||t?.charnel)&&t.n===17)return 'E ring · G move';
 if((t?.botany||t?.machine||t?.charnel||t?.arcane||t?.camp||t?.ruin)&&t.states)return 'E adjust · G move';
 if(t?.loot)return 'E treasure · G move';
 if(t?.fort&&t.states)return 'E adjust · G move';
 if(t?.temple&&t.states)return 'E adjust · G move';
 if(t?.crypt&&t.states)return 'E adjust · G move';
 if(t?.jail&&t.states)return 'E adjust · G move';
 if(t?.field&&t.states)return 'E adjust · G move';
 if(t?.market&&t.states)return 'E adjust · G move';
 if(t?.inn&&t.states)return 'E adjust · G move';
 if(t?.lab&&t.states)return 'E adjust · G move';
 if(t?.artisan&&t.states)return 'E adjust · G move';
 if(t?.smith&&t.states)return 'E '+(t.n===15?'toggle coal':t.n===4?'pump':'adjust')+' · G move';
 if(t?.music)return (t.states?'E change display':'E play')+' · G move';
 if(t?.effect)return 'E '+(t.die?'roll':t.n===29?'ring':t.n===12?'rebuild':t.states?(dressing.weaves.get(o.seq)?.open?'close':'open'):'examine')+' · G move';
 if(t?.scribe)return (t.document?'E read':'E notebook')+' · G move';
 if(t?.meal){
  const open=dressing.weaves.get(o.seq)?.open;
  return 'E '+(t.pantry?(open?'close':'open'):open?'examine':t.drink?'drink':'eat')+' · G move'
 }
 if(t?.vessel&&t.lid)return (dressing.weaves.get(o.seq)?.open?'E seal':'E unseal')+' · G move';
 if(t?.tableware)return (t.lid?(dressing.weaves.get(o.seq)?.open?'E cover':'E uncover'):'E examine')+' · G move';
 if(t?.wallArt)return (t.g===6?'E look in mirror':'E examine')+(o.rooted?' · G detach':' · G move');
 if(t)return (t.g===2?'E draw curtains':'E copy textile')+(o.rooted?' · G detach':' · G move');
 if(o.kind!=='prop')return '';
 const lamp=MaxxiaWorkshop.Lamps.designs[o.template];
 if(lamp)return (o.unlit?'E light':'E extinguish')+(o.rooted?' · G detach':lamp.portable?' · K pack':' · G move');
 if(o.template.startsWith('folio'))return 'E take & read · K pack';
 if(MaxxiaFurniture.furniture(o)?.ruin)return 'E use · storage';
 if(MaxxiaFurniture.furniture(o)?.loot)return 'E use · storage';
 if(MaxxiaFurniture.furniture(o)?.fort)return 'E use · storage';
 if(MaxxiaFurniture.furniture(o)?.temple)return 'E use · storage';
 if(MaxxiaFurniture.furniture(o)?.crypt)return 'E use · storage';
 if(MaxxiaFurniture.furniture(o)?.jail)return 'E use · storage';
 if(MaxxiaFurniture.furniture(o)?.field)return 'E work · storage';
 if(MaxxiaFurniture.furniture(o)?.market)return 'E trade · storage';
 if(MaxxiaFurniture.furniture(o)?.inn)return 'E use · storage';
 if(MaxxiaFurniture.furniture(o)?.lab)return 'E brew · storage';
 if(MaxxiaFurniture.furniture(o)?.artisan)return 'E craft · storage';
 if(MaxxiaFurniture.furniture(o)?.smith)return MaxxiaFurniture.furniture(o).hearth?'E forge · storage':'E arrange · storage';
 if(MaxxiaFurniture.furniture(o)?.domestic)return MaxxiaFurniture.furniture(o).wash?'E wash · storage':MaxxiaFurniture.furniture(o).hearth?'E cook · storage':MaxxiaFurniture.furniture(o).group==='Kitchens'?'E prepare · storage':'E arrange · storage';
 if(MaxxiaFurniture.furniture(o)?.surfaces.length===0)return 'E open storage';
 if(MaxxiaFurniture.furniture(o)?.sleep)return o.capacityKg?'E sleep · arrange · storage':'E sleep · arrange';
 if(MaxxiaFurniture.furniture(o)?.seats)return o.capacityKg?'E sit · arrange · storage':'E sit · arrange';
 if(MaxxiaFurniture.furniture(o))return o.capacityKg?'E arrange · storage':'E arrange';
 return {table:'E tabletop',barrel:'E contents',chest:'E contents',reed:'E gather · K pack',book:'E take & read · K pack',lantern:(o.unlit?'E light':'E extinguish')+' · K pack'}[o.template];
}
function sceneryReach(o){
 return o?.kind==='prop'&&o.map===s.loc&&voxelVisiblePoint(o.position[0],o.position[1]+Math.min(.22,o.size[1]/2),o.position[2],3.05,o.id);
}
function packScenery(o){
 const template=MaxxiaDecor.portable[o.template];
 if(!template){note('Use G to move furniture and storage.');return}
 if(!sceneryReach(o)){note('Move closer.');return}
 const b=motionOf(o);
 if(!b||motionWorld.loads().get(b.id).aboveKg>0){note('Clear the top first.');return}
 const st=MI.clone(s.inventoryState);
 const uid=MaxxiaItemCore.issue(CAT,st,'bag',template,{owner:'player'});
 if(MI.weight(CAT,st,'bag')>st.inventories.bag.capacity){note('Your pack is full.');return}
 st.revision++;st.inventories.bag.revision++;
 MI.validate(CAT,st);
 if(!meScene.remove(o.seq))return;
 dressing.dark.delete(o.seq);dressing.link(uid,st.seed,o.seq,o.template);
 itemPoses.set(uid,o.mode==='animated'?'billboard':o.mode,o.rotation);
 s.inventoryState=st;grip=null;selectedPileId=null;uiSelected={uid,source:'bag'};
 spatialInvalidateInventory();meRefresh();checkpoint();cue('confirm');
 note('Packed '+CAT.templates[template].displayName+' · '+massLabel(o.massKg));
 return uid;
}
function value34(o,t){
 const coin=[10,5,28,18,65,38,0,0,0,0,0,0,0,0,0,0,110,0,0,0,0,0,0,90][t.n];
 const goods=['','','','','','','074 074','073 073','000','001','002','003','004','005','006','007','074 000','077 077','135','136','133','138','000 001 002 003','074 077'][t.n];
 const roll=(Math.imul(o.seq,2654435761)^meScene.seed)>>>0;
 return {gold:coin?Math.round((coin+roll%(1+Math.floor(coin/2)))*[.7,1,1.5][t.s]):0,items:goods?goods.split(' ').map(k=>'MX-I'+k):[]}
}
function treasure34(id,action){
 const o=meRefresh().get(id),t=o&&MaxxiaWorkshop.Textiles.Loot.designs[o.template];
 if(!t||!sceneryReach(o)||o.location!=='ground')return note('Approach the treasure.');
 const {gold,items}=value34(o,t),T=MaxxiaWorkshop.Textiles,v=dressing.weaves.get(o.seq)??T.defaults(t);
 const label=[...(gold?[gold+' gold']:[]),...items.map(k=>CAT.templates[k].displayName)].join(' + ');
 if(action==='turn'&&t.states){
  dressing.weaves.set(o.seq,T.check(t,{...v,open:!v.open}));meRefresh();checkpoint();return treasure34(id)
 }
 if(action!=='take')return windowUI('objects',t.title,()=>back()+'<p>'+esc(label)+'</p>'+button('Collect treasure',()=>treasure34(id,'take'))+(t.states?button(t.states[+!v.open],()=>treasure34(id,'turn')):''));
 if(motionWorld.loads().get(id)?.children.length)return note('Clear the top first.');
 const st=MI.clone(s.inventoryState);
 for(const k of items)MaxxiaItemCore.issue(CAT,st,'bag',k,{owner:'player'});
 if(MI.weight(CAT,st,'bag')>st.inventories.bag.capacity)return note('Make room in your pack first.');
 st.gold+=gold;st.revision++;if(items.length)st.inventories.bag.revision++;
 MI.validate(CAT,st);
 if(!meScene.remove(o.seq))return;
 dressing.weaves.delete(o.seq);dressing.loose.delete(o.seq);dressing.hung.delete(o.seq);
 damage.rows.delete(id);decorWeather.delete(id);decorTextures.delete(id);decorHues.delete(id);
 if(grip?.id===id)grip=null;
 s.inventoryState=st;spatialInvalidateInventory();meRefresh();checkpoint();closeWindow();cue('confirm');note('Collected '+label)
}
function useScenery(o){
 if(MaxxiaFurniture.furniture(o)){boardWindow(o);return}
 if(!sceneryReach(o)){note('Move closer.');return}
 const t=MaxxiaWorkshop.Textiles.designs[o.template];
 if(t){
  if(t.loot)return treasure34(o.id);
  if(t.botany&&t.crop){
   const T=MaxxiaWorkshop.Textiles,v=dressing.weaves.get(o.seq)??T.defaults(t);
   if(v.open)return note('Already picked.');
   const st=MI.clone(s.inventoryState);
   MaxxiaItemCore.issue(CAT,st,'bag',t.crop,{owner:'player'});
   if(MI.weight(CAT,st,'bag')>st.inventories.bag.capacity)return note('Make room in your pack first.');
   st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);
   dressing.weaves.set(o.seq,T.check(t,{...v,open:true}));
   s.inventoryState=st;spatialInvalidateInventory();meRefresh();checkpoint();cue('confirm');
   return note('Gathered '+CAT.templates[t.crop].displayName)
  }
  if(t.machine&&t.n===18){
   const T=MaxxiaWorkshop.Textiles,v=dressing.weaves.get(o.seq)??T.defaults(t),open=!v.open;
   let count=0;
   for(const lamp of meScene.values()){
    const def=T.Machine.designs[lamp.template];
    if(!def?.aura||Math.hypot(...lamp.position.map((c,j)=>c-o.position[j]))>4)continue;
    const old=dressing.weaves.get(lamp.seq)??T.defaults(def);
    dressing.weaves.set(lamp.seq,T.check(def,{...old,open}));count++
   }
   dressing.weaves.set(o.seq,T.check(t,{...v,open}));meRefresh();checkpoint();
   note('Master lever · '+(open?'On':'Off')+' · '+count+' industrial lights');return
  }
  if((t.botany||t.machine||t.charnel||t.arcane||t.camp||t.ruin||t.fort||t.temple||t.crypt||t.jail||t.field||t.market||t.inn||t.lab||t.artisan||t.smith)&&t.states){
   const T=MaxxiaWorkshop.Textiles,v=dressing.weaves.get(o.seq)??T.defaults(t);
   dressing.weaves.set(o.seq,T.check(t,{...v,open:!v.open}));meRefresh();checkpoint();note(t.title+' · '+t.states[+!v.open]);return
  }
  if((t.machine||t.charnel)&&t.n===17||t.music||t.field&&t.n===11||t.jail&&t.n===20||t.crypt&&t.n===14||t.temple&&t.n===3||t.fort&&[16,23].includes(t.n)){
   const T=MaxxiaWorkshop.Textiles,v=dressing.weaves.get(o.seq)??T.defaults(t);
   if(t.states){
    const next=T.check(t,{...v,open:!v.open});
    dressing.weaves.set(o.seq,next);meRefresh();checkpoint();note(t.title+' · '+t.states[+next.open]);return
   }
   if(!settings.sound){note('Enable sound to hear the instrument.');return}
   try{
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>note('Audio unavailable.'));
    if(t.machine||t.charnel||t.field||t.jail||t.crypt||t.temple||t.fort){T.Music.play(audio,t.fort&&t.n===23?17:22,0);note(t.title);return}
    T.Music.play(audio,t.n,v.tune);note(t.title+' · '+T.Music.tunes[v.tune])
   }catch{note('Audio unavailable.')}
   return
  }
  if(t.effect&&(t.die||t.states||t.n===29)){
   if(t.n===29){cue('handbell');note('The hand bell rings.');return}
   const T=MaxxiaWorkshop.Textiles,v=dressing.weaves.get(o.seq)??T.defaults(t);
   const next=T.check(t,t.die?{...v,face:1+Math.floor(Math.random()*6)}:{...v,open:!v.open});
   dressing.weaves.set(o.seq,next);meRefresh();checkpoint();
   note(t.die?'Rolled '+next.face:t.title+' · '+t.states[+next.open]);return
  }
  if(t.scribe){
   if(!t.document){notebook();return}
   const T=MaxxiaWorkshop.Textiles,v=dressing.weaves.get(o.seq)??T.defaults(t);
   function leave(open){
    dressing.weaves.set(o.seq,T.check(t,{...v,open}));meRefresh();play();checkpoint()
   }
   windowUI('manuscript',esc(t.title),()=>'<div style="max-width:620px;margin:auto"><canvas id="md21page" width="128" height="128" style="display:block;margin:0 auto 1em;width:min(44vw,260px);image-rendering:pixelated"></canvas>'+
    '<div style="background:#efdbad;color:#322125;padding:1.2em;font:19px/1.55 Georgia,serif;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(v.text||'The page is blank.')+'</div><div class="row">'+
    button('Leave open',()=>leave(true))+button('Close document',()=>leave(false))+
    button('Copy text to notebook',()=>{const entry=[s.notes,t.title+'\n'+v.text].filter(Boolean).join('\n\n');if(entry.length>4000){note('Notebook full.');return} s.notes=entry;checkpoint();note('Copied to notebook.')})+
    button('Copy to workshop',()=>workshopWindow(o))+exitButton()+'</div></div>');
   const ctx=$('md21page').getContext('2d'),im=ctx.createImageData(128,128),skin=decorTextures.get(o.id);
   im.data.set(T.pixels(t,{...v,open:true},decorHues.get(o.id),MaxxiaHues.catalogue,decorWeather.get(o.id),skin?MaxxiaMaterialArt.tile(skin):null,skin));ctx.putImageData(im,0,0);
   return
  }
  if(t.meal&&!t.pantry){
   const v=dressing.weaves.get(o.seq)??MaxxiaWorkshop.Textiles.defaults(t);
   if(!v.open){
    if(s.fatigue>=12){note('Stamina is full.');return}
    const gain=Math.min(12-s.fatigue,t.recovery);
    dressing.weaves.set(o.seq,{...v,open:true});s.fatigue+=gain;
    meRefresh();updateHUD();checkpoint();note(t.title+' · +'+gain.toFixed(1)+' stamina');return
   }
  }
  if(t.tableware&&t.lid){
   const v=dressing.weaves.get(o.seq)??MaxxiaWorkshop.Textiles.defaults(t);
   dressing.weaves.set(o.seq,{...v,open:!v.open});meRefresh();checkpoint();note(t.meal?(v.open?'Container closed.':'Container opened.'):t.vessel?(v.open?'Vessel sealed.':'Vessel opened.'):(v.open?'Lid replaced.':'Lid lifted.'));return
  }
  if(t.wallArt||t.tableware){
   const recipe=dressing.weaves.get(o.seq)??MaxxiaWorkshop.Textiles.defaults(t);
   const v=t.wallArt&&t.n===30?{...recipe,minutes:Math.round(s.hours*60)%720}:recipe;
   windowUI('wallArt',t.title,()=>'<div style="text-align:center">'+(t.g===6?
    '<style>#panel[data-screen="wallArt"] .classic-doll{width:min(260px,65vw);height:min(410px,54vh)}#panel[data-screen="wallArt"] .doll-name{display:none}</style><div inert style="display:inline-block;transform:scaleX(-1);border:8px ridge #bc9950;background:#364750">'+paperDoll()+'</div><p>'+esc(s.name)+' · '+esc(uiCareer())+'</p>':
    '<canvas id="wallDetail" width="128" height="128" style="width:'+Math.round(320*t.w/Math.max(t.w,t.h))+'px;height:'+Math.round(320*t.h/Math.max(t.w,t.h))+'px;image-rendering:pixelated"></canvas>')+
    '<p>'+esc(t.name)+' · '+(t.botany?MaxxiaWorkshop.Textiles.Botany.finishes[v.finish]:t.machine?MaxxiaWorkshop.Textiles.Machine.finishes[v.finish]:t.charnel?MaxxiaWorkshop.Textiles.Charnel.finishes[v.finish]:t.arcane?MaxxiaWorkshop.Textiles.Arcane.finishes[v.finish]:t.camp?MaxxiaWorkshop.Textiles.Camp.finishes[v.finish]:t.ruin?MaxxiaWorkshop.Textiles.Ruin.finishes[v.finish]:t.loot?MaxxiaWorkshop.Textiles.Loot.finishes[v.finish]:t.fort?MaxxiaWorkshop.Textiles.Fort.finishes[v.finish]:t.temple?MaxxiaWorkshop.Textiles.Temple.finishes[v.finish]:t.crypt?MaxxiaWorkshop.Textiles.Crypt.finishes[v.finish]:t.jail?MaxxiaWorkshop.Textiles.Jail.finishes[v.finish]:t.field?MaxxiaWorkshop.Textiles.Field.finishes[v.finish]:t.market?MaxxiaWorkshop.Textiles.Market.finishes[v.finish]:t.inn?MaxxiaWorkshop.Textiles.Inn.finishes[v.finish]:t.lab?MaxxiaWorkshop.Textiles.Lab.finishes[v.finish]:t.artisan?MaxxiaWorkshop.Textiles.Craft.finishes[v.finish]:t.smith?MaxxiaWorkshop.Textiles.Smith.finishes[v.finish]:t.effect?MaxxiaWorkshop.Textiles.Effects.finishes[v.finish]:t.meal?MaxxiaWorkshop.Textiles.Food.finishes[v.finish]:t.vessel?MaxxiaWorkshop.Textiles.Vessels.finishes[v.finish]:t.tableware?MaxxiaWorkshop.Textiles.Ware.finishes[v.finish]:MaxxiaWorkshop.Textiles.Wall.frames[v.frame])+' · '+massLabel(o.massKg)+'</p>'+
    (t.wallArt&&t.n===30?'<p>'+uiDate(s.hours)+'</p>':'')+button('Copy to workshop',()=>workshopWindow(o))+exitButton()+'</div>');
   if(t.g!==6){
    const c=$('wallDetail').getContext('2d'),im=c.createImageData(128,128),skin=decorTextures.get(o.id);
    im.data.set(MaxxiaWorkshop.Textiles.pixels(t,v,decorHues.get(o.id),MaxxiaHues.catalogue,decorWeather.get(o.id),skin?MaxxiaMaterialArt.tile(skin):null,skin));c.putImageData(im,0,0)
   }
   return
  }
  if(t.g!==2){workshopWindow(o);return}
  const v=dressing.weaves.get(o.seq)??MaxxiaWorkshop.Textiles.defaults(t);
  dressing.weaves.set(o.seq,{...v,open:!v.open});meRefresh();checkpoint();note(v.open?'Curtains closed.':'Curtains opened.');return
 }
 if(o.capacityKg){storageWindow(o.id);return}
 if(o.template==='lantern'||MaxxiaWorkshop.Lamps.designs[o.template]){
  if(motionOf(o)?.fluid){note('Lift the lantern out of the water first.');return}
  if(dressing.dark.has(o.seq))dressing.dark.delete(o.seq);else dressing.dark.add(o.seq);
  meRefresh();checkpoint();note(o.unlit?'Light kindled.':'Light extinguished.');return;
 }
 if(o.template==='table'){
  const row=motionWorld.loads().get(o.id);
  windowUI('objects','Tabletop',()=>'<p>'+massLabel(o.massKg)+' table · '+massLabel(row.aboveKg)+' resting on top</p>'+row.children.map(id=>{
   const child=meObjects.get(id);
   const canUse=child.kind==='prop'&&child.template!=='table';
   return '<p>'+esc(child.name)+' · '+massLabel(child.massKg)+' '+(canUse?button(sceneryHint(child)?.split(' · ')[0].slice(2)||'Use',()=>{play();useScenery(child)}):'')+((child.kind==='item'||MaxxiaDecor.portable[child.template])?button('Pack',()=>{play();child.kind==='item'?packObject(child):packScenery(child)}):'')+'</p>';
  }).join('')+(row.children.length?'':'<p>The tabletop is clear.</p>')+back());return;
 }
 const uid=packScenery(o);
 if(uid&&(o.template==='book'||o.template.startsWith('folio')))mi09Open(uid,()=>play());
}
function visitScenery(){
 const table=[...meScene.values()].find(o=>o.template==='table'&&o.position[0]===1193.2&&o.position[2]===1202.3);
 const p=table?.position??[1193.2,5,1202.3];
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([p[0]-1.45,5,p[2]],0,-.53);syncVoxelPlayer();meResolveSpawn();
 note('E · Use scenery     G · Move     K · Pack     J · Return');
}
function sceneryLights(colour=false){
 if(!meScene||!dressing||s.loc!=='island')return [];
 const lights=[];
 for(const o of meScene.values()){
  const d=MaxxiaWorkshop.Lamps.designs[o.template];
  const storm=(o.template.startsWith('outdoor20-')||o.template.startsWith('dungeon21-')||o.template.startsWith('funeral08-')||o.template.startsWith('sacred00-')||o.template.startsWith('garrison17-'))&&!dressing.weaves.get(o.seq)?.open;
  const aura=(o.template.startsWith('sprig')&&dressing.weaves.get(o.seq)?.open&&MaxxiaWorkshop.Textiles.Botany.designs[o.template]?.aura)||(o.template.startsWith('millpart')&&dressing.weaves.get(o.seq)?.open&&MaxxiaWorkshop.Textiles.Machine.designs[o.template]?.aura)||(o.template.startsWith('ossis')&&dressing.weaves.get(o.seq)?.open&&MaxxiaWorkshop.Textiles.Charnel.designs[o.template]?.aura)||o.template.startsWith('aether')&&dressing.weaves.get(o.seq)?.open&&MaxxiaWorkshop.Textiles.Arcane.designs[o.template]?.aura;
  if(!(d||storm||aura||o.template==='lantern')||dressing.dark.has(o.seq))continue;
  const [x,y,z]=o.position;
  if(Math.hypot(x-s.x,z-s.y)<15){
   const live=meObjects.get('wo:prop:'+o.source);
   if(live&&motionOf(live)?.fluid)continue;
   const light=[x,y+(d?d.h*d.level:.18),z,d?d.power*(1+.045*Math.sin(performance.now()*.014+o.seq*17)):3.2];
   if(aura&&colour)light.push(...aura);
   if(storm&&colour)light.push(1,.76,.42);
   if(colour&&d)light.push(...MaxxiaWorkshop.Lamps.colour(d));
   lights.push(light);
  }
 }
 return lights.sort((a,b)=>Math.hypot(a[0]-s.x,a[2]-s.y)-Math.hypot(b[0]-s.x,b[2]-s.y));
}
