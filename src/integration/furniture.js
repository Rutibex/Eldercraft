// The gallery is made once per game. All contents are ordinary scene objects.
let galleryBuilt=false;
function galleryVisit(){
 if(!galleryBuilt){
  const D=MaxxiaDecoration,J=MaxxiaFurniture.Joinery;
  const pedestal=J.code({...J.roll(meScene.seed,1),size:1});
  const recipes=D.registry(Object.values(D.recipes).map(r=>r.id==='watch'?{...r,root:'md.'+pedestal}:r));
  const {scene,hues}=MaxxiaHues.furnish(meScene,decorHues,D.gallery,recipes);
  decorWeather=MaxxiaWeatherArt.furnish(meScene,decorWeather,D.gallery,{recipes,plan:D.plan});
  decorTextures=MaxxiaMaterialArt.furnish(meScene,decorTextures,D.gallery,recipes,D.plan);
  decorHues=hues;
  meScene=scene;meObjects=meBuild(meObjects.save(),s.inventoryState);meRefresh();galleryBuilt=true;
 }
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1210.5,5,1200.5],0,-.21);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('MD06 · O · Builder → Round designs     G · Grab     J · Return');
}
function boardName(r,n){return r.label+' · '+(r.slots>3?'slot '+(n+1):r.slots===1?'centre':r.slots===2?['left','right'][n]:['left','centre','right'][n])}
function boardReach(o,p){
 const {eye}=MaxxiaEngine.position();
 return Math.hypot(...p.map((v,i)=>v-eye[i]))<3.1&&MaxxiaEngine.ray(eye,p,o.id);
}
function boardSpot(o,r,n,obj,b){
 const p=MaxxiaFurniture.placement(o,r,n,b);
 const center=[p[0],p[1]+(b.high+b.low)/2,p[2]];
 if(!boardReach(o,center))throw Error('Move closer or clear the path');
 if(!freeItemSpace(obj,p))throw Error('Space occupied');
 const hit=MaxxiaEngine.stackSurface([p[0],p[1]+b.low+.05,p[2]],.08,obj.id);
 if(hit?.objectId!==o.id||hit.part!==r.part)throw Error('No stable support');
 return p;
}
function aimedBoard(){
 if(!grip||grip.drag)return null;
 const hit=MaxxiaEngine.aimSurface('solid',3.05,grip.id),o=hit&&meObjects.get(hit.objectId);
 if(!MaxxiaFurniture.furniture(o)?.surfaces.length)return null;
 const {surface:r,slot:n}=MaxxiaFurniture.select(o,hit);
 const label=boardName(r,n),b=motionWorld.bodies.get(grip.key);
 try{return {label,b,p:boardSpot(o,r,n,meObjects.get(grip.id),b)}}
 catch(e){return {label,error:e.message}}
}
function placeOnBoard(){
 const target=aimedBoard();if(!target)return false;
 if(target.error){note(target.error);return true}
 target.b.p=target.p;updatePlacement(target.b);letGo();note('Placed · '+target.label);return true;
}
function boardFromPack(o,r,n){
 const uid=$('boardItem').value,x=s.inventoryState.instances[uid],obj=loosePreview(uid);
 if(!x||obj?.holder!=='bag'||x.boundQuestId){note('Choose a loose item from your pack.');return}
 const {lift}=strengthNow(),cost=MaxxiaEffort.actionCost('lift',MaxxiaEffort.effort(obj.massKg,lift));
 if(obj.massKg>lift){note('Too heavy to lift.');return}
 if(!actionAllowed(cost))return;
 try{
  const b=MaxxiaMotion.body({...obj,position:o.position});
  const [xPos,height,z]=boardSpot(o,r,n,obj,b);
  const location={mapId:s.loc,x:xPos,height,z,...itemPoses.get(uid)};
  const res=commitItem({type:'drop',inHand:true,location,from:'bag',uid,quantity:x.quantity,expectedRevision:s.inventoryState.revision});
  if(!res)return;
  spendPhysical(cost);play();checkpoint();note('Placed · '+boardName(r,n));
 }catch(e){note(e.message)}
}
function liftLid31(id,wasOpen){
 const o=meRefresh().get(id),d=MaxxiaFurniture.furniture(o);
 if(!d?.casket||o.location!=='ground'||d.opened!==wasOpen||!storageReach(o))return note('Approach the casket.');
 // Spawned offerings can appear before the support graph has settled.
 const surface=MEPhysics.primitives(o)[d.surfaces[0].part];
 const low=surface.lo.slice(),high=surface.hi.slice();
 low[1]=high[1]-.005;high[1]+=.04;
 if(motionWorld.loads().get(id)?.children.length||meCollisions.region(low,high).some(q=>
  q.object.id!==id&&q.lo.every((x,i)=>x<high[i]&&q.hi[i]>low[i])))return note('Remove loose objects from the casket first.');
 const suffix=d.loot?'34-':'31-';
 const template=wasOpen?o.template.replace('open'+suffix,suffix):o.template.replace(suffix,'open'+suffix);
 const parts=MEPhysics.primitives({...o,template}),next=MaxxiaFurniture.designs[template];
 const [lo,hi]=MaxxiaEngine.bodyBox();
 for(const part of parts.slice(next.parts.findIndex(p=>p.role==='lid'))){
  if(part.lo.every((x,i)=>x<hi[i]&&part.hi[i]>lo[i])||
     meCollisions.region(part.lo,part.hi).some(q=>q.object.id!==id&&q.lo.every((x,i)=>x<part.hi[i]&&q.hi[i]>part.lo[i]))||
     !MaxxiaEngine.freeVoxels(part.lo,part.hi))return note('Clear space for the lid.');
 }
 meScene.lid31(o.seq);const changed=meRefresh().get(id);checkpoint();boardWindow(changed)
}
function toggleGate30(id,wasOpen){
 const o=meRefresh().get(id),d=MaxxiaFurniture.furniture(o);
 if(!d?.gate||o.location!=='ground'||d.opened!==wasOpen||!storageReach(o))return note('Approach the gate.');
 if(wasOpen){
  const closed={...o,template:o.template.replace(/open(30|33)-/,'$1-')};
  const [lo,hi]=MaxxiaEngine.bodyBox();
  for(const part of MEPhysics.primitives(closed).slice(d.parts.length)){
   if(part.lo.every((x,i)=>x<hi[i]&&part.hi[i]>lo[i])||
      meCollisions.region(part.lo,part.hi).some(q=>q.object.id!==id&&q.lo.every((x,i)=>x<part.hi[i]&&q.hi[i]>part.lo[i]))||
      !MaxxiaEngine.freeVoxels(part.lo,part.hi))return note('Clear the doorway first.');
  }
 }
 meScene.gate30(o.seq);const next=meRefresh().get(id);checkpoint();boardWindow(next)
}
function boardWindow(o){
 const f=MaxxiaFurniture.furniture(o);if(o.capacityKg&&f?.casket&&!f.opened)return liftLid31(o.id,false);if(o.capacityKg&&(!f?.casket||f.opened))return storageWindow(o.id);
 if(MaxxiaFurniture.furniture(o)?.wash)return domestic14(o.id);
 if(MaxxiaFurniture.furniture(o)?.surfaces.length===0)return storageWindow(o.id);
 const d=MaxxiaFurniture.furniture(o),ledger=motionWorld.loads(),row=ledger.get(o.id);
 if(!row||!boardReach(o,[o.position[0],o.position[1]+.7,o.position[2]])){note('Move closer.');return}
 const children=row.children.map(id=>meObjects.get(id)).filter(Boolean);
 const items=invIds('bag').map(uid=>meObjects.get(dressing.itemId(uid))).filter(q=>q&&!s.inventoryState.instances[q.source].boundQuestId&&!mi20Def(CAT,s.inventoryState.instances[q.source]));
 windowUI('objects',d.name,()=>{
  const list=items.map(q=>'<option value="'+esc(q.source)+'">'+esc(q.name)+' × '+q.quantity+' · '+massLabel(q.massKg)+'</option>').join('');
  return '<div class="board-tools">'+back()+(o.kind==='prop'?button('Arrange clutter',()=>workshopWindow(o)):'')+(d.casket?button(d.opened?'Close lid':'Open lid',()=>liftLid31(o.id,d.opened)):'')+(d.gate?button(d.opened?'Close gate':'Open gate',()=>toggleGate30(o.id,d.opened)):'')+(d.domestic&&d.group!=='Domestic fixtures'?button(d.fort?'Serve company rations':d.temple?(d.rite==='font'?'Sacred water':'Shrine prayer'):d.crypt?'Prepare tribute':d.jail?'Serve rations':d.field?['Arrange flowers','Press fruit','Grow a shrub','Tie a sack','Stitch a pillow','Prepare a torch','Camp supper'][d.variant%8]:d.market?'Trade goods':d.inn?(d.variant%8>=5?'Play a round':'Inn menu'):d.lab?'Laboratory · Brew potions':d.artisan?'Artisan crafting':d.smith?'Tend forge and craft':d.hearth?'Tend fire and cook':'Prepare food',()=>domestic14(o.id)):'')+(d.sleep?button('Sleep',()=>sleepPlace10(o.id)?restWindow(o.id):note('Clear the bed and approach on foot when out of danger.')):'')+(o.capacityKg&&(!d.casket||d.opened)?button('Open storage · '+massLabel(o.contentsKg)+' / '+massLabel(o.capacityKg),()=>storageWindow(o.id)):'')+' <span>'+massLabel(row.aboveKg)+' supported · '+massLabel(row.totalKg)+' total</span></div><p>Place a whole stack from your pack. Equipped items will be unequipped.</p><select id="boardItem" aria-label="Item to place">'+(list||'<option>Pack empty</option>')+'</select>'+
  [...d.surfaces].reverse().map(r=>{
   const on=children.filter(q=>Math.abs(q.position[1]+motionOf(q).low-o.position[1]-r.y)<.03);
   const kg=on.reduce((v,q)=>v+ledger.get(q.id).shareKg,0);
   return '<section class="board-tier"><strong>'+r.label+' · '+massLabel(kg)+'</strong><div>'+Array.from({length:r.slots},(_,n)=>{
    const inSlot=on.filter(q=>MaxxiaFurniture.select(o,{part:r.part,position:q.position}).slot===n);
    const name=boardName(r,n).split(' · ')[1];
    return '<div>'+(inSlot.length?inSlot.map(q=>'<span>'+esc(q.name)+' · '+massLabel(q.massKg)+'</span> '+(q.kind==='item'||MaxxiaDecor.portable[q.template]?button('Pack',()=>{play();q.kind==='item'?packObject(q):packScenery(q)}):'')).join(' '):(d.seats?button('Sit '+name,()=>sit09(o,r,n)):'')+button('Place '+name,()=>boardFromPack(o,r,n),!items.length))+'</div>';
   }).join('')+'</div></section>';
  }).join('');
 });
}

// Sparse overrides use the stable world identity, including converted inventory props.
let decorHues=new Map();
function paintDecor(id,values){
 if(!meRefresh().list().some(o=>o.id===id&&(o.kind==='prop'||o.scenerySource)))throw Error('Missing decoration');
 const checked=MaxxiaHues.validate(values);
 if(Object.keys(checked).length)decorHues.set(id,checked);
 else decorHues.delete(id);
 checkpoint();
}
function hueWindow(o,channel='primary',group=0,draft={...decorHues.get(o.id)}){
 const {catalogue,groups}=MaxxiaHues;
 const show=(c=channel,g=group,next=draft)=>hueWindow(o,c,g,next);
 const number=id=>String(id).padStart(4,'0');
 const chip=(id,size)=>'<span style="display:inline-block;vertical-align:middle;width:'+size+'px;height:'+size+'px;border:1px solid #c4aa79;background:'+(catalogue[id].hex||'transparent')+'"></span>';
 const selected=draft[channel]??draft.primary??0;
 windowUI('decorHue','Dyer’s workshop · '+esc(o.name),()=>{
  const start=Math.max(1,group*100),end=group===19?2000:group*100+99;
  const pick=id=>show(channel,group,{...draft,[channel]:id});
  return '<div class="row">'+button('Apply & view',()=>{paintDecor(o.id,draft);play();note('Hue saved · '+o.name)})+
   button('Cancel',play)+button('Reset object',()=>show(channel,group,{}))+'</div>'+
   '<p>Primary colours the whole object. Other channels override matching parts only.</p>'+
   '<div class="row">'+MaxxiaDecoration.channels.map(c=>button(chip(draft[c]??draft.primary??0,13)+' '+(channel===c?'◆ ':'')+c,()=>show(c))).join('')+'</div>'+
   '<p>'+chip(selected,28)+' <b>'+number(selected)+' · '+catalogue[selected].name+'</b> '+(catalogue[selected].hex||'')+' '+button('Original',()=>pick(0))+
   (channel==='primary'?'':button('Inherit',()=>{const next={...draft};delete next[channel];show(channel,group,next)}))+'</p>'+
   '<div style="display:grid;grid-template-columns:minmax(118px,1fr) 3fr;gap:12px"><div style="max-height:340px;overflow:auto">'+
   groups.map((g,i)=>button((i===group?'◆ ':'')+g,()=>show(channel,i)).replace('<button ','<button style="display:block;width:100%;padding:3px;font-size:13px" ')).join('')+
   '</div><div><b>'+groups[group]+' · '+number(start)+'–'+number(end)+'</b><div style="display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:2px;margin-top:6px">'+
   catalogue.slice(start,end+1).map(c=>button(number(c.id),()=>pick(c.id)).replace('<button ','<button title="'+c.name+' '+c.hex+'" style="min-width:0;min-height:0;margin:0;padding:0;height:26px;background:'+c.hex+';color:'+(c.rgb[0]*.3+c.rgb[1]*.59+c.rgb[2]*.11>144?'black':'white')+';font:11px monospace;text-shadow:none;border:'+(selected===c.id?'2px solid white':'1px solid #30261d')+'" ')).join('')+
   '</div></div></div>';
 });
}

let decorTextures=new Map();
function paintMaterial(o,id,natural=false){
 const target=meRefresh().get(o.id);
 if(!target||!(target.kind==='prop'||target.scenerySource))throw Error('Missing surface');
 if(id===0)decorTextures.delete(o.id);
 else decorTextures.set(o.id,MaxxiaMaterialArt.check(id));
 if(natural)decorHues.delete(o.id);
 checkpoint();
}
function materialWindow(o,id=decorTextures.get(o.id)||0,group=Math.floor(((id||1)-1)%200/20),seed=Math.floor(((id||1)-1)/200)){
 const M=MaxxiaMaterialArt;
 const apply=(value,natural=false)=>{paintMaterial(o,value,natural);play();note(value?M.resolve(value).name:'Original texture restored')};
 const sample=(n,size)=>'<canvas data-weave="'+n+'" width="32" height="32" style="display:block;margin:auto;width:'+size+'px;max-width:100%;height:auto;image-rendering:pixelated"></canvas>';
 windowUI('materialArt','Material workshop · '+esc(o.name),()=>{
  const choice=(g,k)=>materialWindow(o,1+g*20+k*200+((id||1)-1)%20,g,k);
  const cards=M.catalogue.slice(group*20,group*20+20).map(c=>{
   const n=c.id+200*seed;
   return button(sample(n,64)+esc(c.name),()=>materialWindow(o,n)).replace('<button ','<button style="font-size:12px;padding:4px;min-width:0;margin:0;line-height:1.3;border:1px solid '+(n===id?'#ffd679':'#705a39')+'" ');
  }).join('');
  return '<div class="row">'+button('Apply with hues',()=>apply(id),!id)+button('Use natural colour',()=>apply(id,true),!id)+button('Restore texture',()=>apply(0))+button('Cancel',play)+'</div>'+
   '<p>Natural colour clears dyes on this object. Textures change appearance only.</p>'+
   '<div class="row">'+M.groups.map((g,i)=>button((i===group?'◆ ':'')+g,()=>choice(i,seed))).join('')+'</div>'+
   '<div class="row">'+[0,1,2,3].map(k=>button((seed===k?'◆ ':'')+'Seed '+k,()=>choice(group,k))).join('')+
   (id?' <b>#'+id+' · '+M.resolve(id).name+'</b>':' Choose a surface')+'</div>'+
   '<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px">'+cards+'</div>';
 });
 for(const el of panel.querySelectorAll('canvas[data-weave]')){
  const ctx=el.getContext('2d'),img=ctx.createImageData(32,32);
  img.data.set(M.tile(Number(el.dataset.weave)));ctx.putImageData(img,0,0);
 }
}

let decorWeather=new Map();
function paintWeather(id,draft){
 const o=meRefresh().get(id);
 if(!(o?.kind==='prop'||o?.scenerySource))throw Error('Missing surface');
 const state=MaxxiaWeatherArt.validate(draft);
 if(Object.keys(state).length)decorWeather.set(id,state);
 else decorWeather.delete(id);
 checkpoint();
}
function weatherWindow(o,draft=decorWeather.get(o.id)??{}){
 const W=MaxxiaWeatherArt,seed=draft.seed??W.variant(o.id);
 const set=(k,v)=>weatherWindow(o,{...draft,[k]:v});
 const pick=(key,labels)=>labels.map((v,i)=>button(((draft[key]||0)===i?'◆ ':'')+v,()=>set(key,i))).join('');
 windowUI('decorWeather','Surface condition · '+esc(o.name),()=>{
  const p=MaxxiaDamage.profile(o);
  return '<div class="row">'+button('Apply & view',()=>{paintWeather(o.id,draft);play();note('Surface saved · '+o.name)})+
   button('Cancel',play)+button('Clear layers',()=>weatherWindow(o,{}))+
   button('Pattern '+(seed+1)+' / 16 ↻',()=>set('seed',(seed+1)%16))+'</div>'+
   '<p>'+(p?'Durability '+damage.left(o,p)+' / '+p.max+' · ':'')+'Clearing cosmetic layers leaves physical damage, fire and wetness intact.</p>'+
   '<h3>Finish</h3><div class="row">'+pick('finish',W.finishes)+'</div>'+
   '<h3>Presets</h3><div class="row">'+Object.entries(W.presets).map(([label,v])=>button(label,()=>weatherWindow(o,{...v,seed}))).join('')+'</div>'+
   '<h3>Layers · 0 off to 4 heavy</h3>'+W.layers.map((k,i)=>'<div class="row"><b style="display:inline-block;min-width:116px">'+
    ['Edge wear','Cracks','Dirt','Moss','Rust','Charring'][i]+'</b>'+pick(k,[0,1,2,3,4])+'</div>').join('');
 });
}

// MD05 builds an ordinary native prop. Check all contacts before allocating a scene ID.
function joinPlace(id,skin){
 return workshopPlace({version:1,id,skin,hues:{},weather:{}});
}
function workshopCamp(input){
 const plan=MaxxiaWorkshop.campPlan(input);
 for(const placement of plan)workshopPlace(placement.spec,placement,true);
 const ids=plan.map(placement=>workshopPlace(placement.spec,placement));
 checkpoint();
 return ids
}
function stageClutter(scene,root,spec,rotation,skip){
 const bookDyes=[],ids=[];
 children:for(const child of MaxxiaWorkshop.contents(spec)){
  const key=child.asset.slice(3),entry=MaxxiaWorkshop.index.get(key);
  const pos=MaxxiaFurniture.world(root,...child.position);
  const probe={...entry.object,id:'dressing-preview',position:pos,rotation,map:'island',location:'ground'};
  if(!gripClear(probe,pos)){if(skip)continue;throw Error('Clear more space above this piece.')}
  for(const part of MEPhysics.primitives(probe)){
   const lo=part.lo.map(v=>v+.001),hi=part.hi.map(v=>v-.001);
   if(!MaxxiaEngine.freeVoxels(lo,hi)||meCollisions.region(lo,hi).some(c=>c.lo.every((v,i)=>v<hi[i]&&c.hi[i]>lo[i]))){if(skip)continue children;throw Error('An accessory would be obstructed.')}
  }
  const loose=scene.spawn(key,...pos);
  ids.push('wo:prop:'+loose.source);
  const ink=MaxxiaWorkshop.accessory44(spec,key);
  if(ink)bookDyes.push(['wo:prop:'+loose.source,ink]);
  scene.transform(loose.seq,pos,rotation,probe.mode);
 }
 return {ids,bookDyes}
}
function dressExisting(id,input){
 const spec=MaxxiaWorkshop.validate(input),root=meRefresh().get(id);
 if(!root||root.kind!=='prop'||root.template!==spec.id||root.location!=='ground'||!spec.scatter||
    !boardReach(root,[root.position[0],root.position[1]+.7,root.position[2]]))throw Error('Choose the original furniture and a free placement layout within reach.');
 if(root.rotation.slice(1).some(v=>Math.abs(v)>.001))throw Error('Choose an upright piece.');
 const scene=new MaxxiaScenery(meScene.seed,meScene.save());
 const {ids,bookDyes}=stageClutter(scene,root,spec,root.rotation,true);
 if(!ids.length)throw Error('No free positions. Shuffle or choose another surface.');
 const objects=meBuild(meObjects.save(),s.inventoryState,undefined,scene);
 meScene=scene;meObjects=objects;for(const [key,h] of bookDyes)decorHues.set(key,h);meRefresh();checkpoint();
 return ids
}
// All five roots and their loose props share a staging scene. No mutation until
// support, clearance and object registry validation have succeeded for all.
function placeGroup42(settings,room=false){
 const plan=room?MaxxiaWorkshop.roomPlan(settings):MaxxiaWorkshop.groupPlan(settings);
 if(!plan.members.length||room&&!plan.route.length)throw Error('No accessible arrangement. Increase the dimensions or reduce reserved space.');
 const shift=room?plan.doors[0].x:0;
 const batch={room,scene:new MaxxiaScenery(meScene.seed,meScene.save()),ids:[],styles:[]};
 for(const p of plan.members){
  workshopPlace(p.spec,{side:p.x-shift,forward:1.15+plan.depth/2-p.z,turn:p.yaw},false,batch)
 }
 if(room){
  const {feet,yaw}=MaxxiaEngine.position(),a=Math.round(yaw*2/Math.PI)*Math.PI/2;
  const r=plan.passage/2-.001,y=batch.y;
  // A direct ray to every piece would reject accessible corners behind door jambs.
  // Check the approach and the connected aisle instead, including both thresholds.
  const entry=[feet[0]+1.9*Math.cos(a),y+.85,feet[2]+1.9*Math.sin(a)];
  if(!MaxxiaEngine.ray(MaxxiaEngine.position().eye,entry,null))throw Error('Face the open entry.');
  const checks=plan.route.slice();
  for(const d of plan.doors){
   const dx=[0,0,-1,1][d.side],dz=[1,-1,0,0][d.side];
   for(let t=.75-r;t>0;t-=.25)checks.push([d.x+dx*t,d.z+dz*t])
  }
  for(const [x,z] of checks){
   const f=1.15+plan.depth/2-z,X=feet[0]+f*Math.cos(a)-(x-shift)*Math.sin(a),Z=feet[2]+f*Math.sin(a)+(x-shift)*Math.cos(a);
   const lo=[X-r,y+.02,Z-r],hi=[X+r,y+1.9,Z+r];
   const ground=MaxxiaEngine.floorSurface([X,y+.08,Z],.17);
   if(!ground?.support||ground.objectId||Math.abs(ground.position[1]-y)>.015||!MaxxiaEngine.freeVoxels(lo,hi)||meCollisions.region(lo,hi).some(t=>t.solid&&t.lo.every((v,i)=>v<hi[i]&&t.hi[i]>lo[i])))throw Error('Walking route obstructed or uneven. Try another floor or layout.')
  }
 }
 const objects=meBuild(meObjects.save(),s.inventoryState,undefined,batch.scene);
 meScene=batch.scene;meObjects=objects;
 for(const [key,spec] of batch.styles){
  if(spec.skin)decorTextures.set(key,spec.skin);
  if(Object.keys(spec.hues).length)decorHues.set(key,spec.hues);
  if(Object.keys(spec.weather).length)decorWeather.set(key,spec.weather)
 }
 meRefresh();checkpoint();return batch.ids
}
function workshopPlace(input,offset=null,checkOnly=false,batch=null){
 const spec=MaxxiaWorkshop.validate(input),{id,skin}=spec;
 const row=MaxxiaWorkshop.index.get(id),[width,depth,height]=row.dims;
 if(s.loc!=='island'||!MaxxiaEngine.isVeyr())throw Error('Visit the testing grounds first.');
 meRefresh();
 const {feet,yaw}=MaxxiaEngine.position(),reach=row.textile?.floor?Math.max(1.8,depth/2+.65):1.8,heading=Math.round(yaw*2/Math.PI)*Math.PI/2,
 x=feet[0]+(offset?offset.forward*Math.cos(heading)-offset.side*Math.sin(heading):reach*Math.cos(yaw)),
 z=feet[2]+(offset?offset.forward*Math.sin(heading)+offset.side*Math.cos(heading):reach*Math.sin(yaw));
 const rotation=[-90-90*Math.round(yaw*2/Math.PI)+(offset?.turn||0),0,0];
 const ware=row.textile?.tableware?row.textile:null;
 const wall=row.textile&&!ware&&!row.textile.floor;
 const lamp=row.lamp;
 const hit=ware||lamp?.portable?MaxxiaEngine.aimSurface('solid',3.05):null;
 const target=hit?.objectId&&meObjects.get(hit.objectId);
 let p,onShelf=false;
 if(wall){
  const a=MaxxiaEngine.aimSurface('solid',4.5);
  if(!a||a.objectId||Math.abs(a.normal[1])>.001)throw Error('Aim at the centre of a vertical wall.');
  rotation[0]=Math.atan2(a.normal[0],a.normal[2])*180/Math.PI;
  p=a.position.map((v,i)=>v+a.normal[i]*.022);p[1]-=height/2;
 }else if(lamp?.hanging){
  const eye=MaxxiaEngine.position().eye;
  const roof=MaxxiaEngine.surface([x,eye[1],z],[0,1,0],4,'solid');
  if(!roof||roof.objectId||roof.normal?.[1]>-.95)throw Error('Stand under a flat ceiling extending 1.8 m ahead.');
  p=[x,roof.position[1]-height-.006,z];
  if(p[1]<feet[1]+1.85)throw Error('Too low for this fixture. Try a smaller size.');
 }else if(target&&MaxxiaFurniture.furniture(target)?.surfaces.length){
  const {surface,slot}=MaxxiaFurniture.select(target,hit);
  p=MaxxiaFurniture.placement(target,surface,slot,{radius:[(ware||lamp).r,(ware||lamp).r],low:0,high:(ware||lamp).h});
  onShelf=true;
 }else if(target?.template==='table'&&hit.normal?.[1]>.9){
  p=[target.position[0],target.position[1]+.764,target.position[2]];onShelf=true;
 }else{
  const ground=MaxxiaEngine.floorSurface([x,feet[1]+.6,z],1.2);
  if(!ground?.support||ground.objectId)throw Error('Face a clear patch of level ground.');
  p=[x,ground.position[1],z];
 }
 const probe={...row.object,location:'ground',map:'island',id:'join-preview',position:p,rotation};
 if(Math.abs(p[0]-1200)+Math.max(width,depth)/2>1850||Math.abs(p[2]-1200)+Math.max(width,depth)/2>1850)throw Error('Outside the testing grounds.');
 if((!batch?.room&&!MaxxiaEngine.ray(MaxxiaEngine.position().eye,[p[0],p[1]+Math.min(.35,height/2),p[2]],onShelf?target.id:null))||!gripClear(probe,p))
  throw Error('Space blocked. Turn toward a clear floor.');
 for(const part of MEPhysics.primitives(probe)){
  const lo=part.lo.map(x=>x+.001),hi=part.hi.map(x=>x-.001);
  if(!MaxxiaEngine.freeVoxels(lo,hi)||meCollisions.region(lo,hi).some(c=>c.lo.every((v,i)=>v<hi[i]&&c.hi[i]>lo[i])))throw Error("Space blocked by terrain or another object.");
  if(wall||lamp?.hanging||onShelf||Math.abs(part.lo[1]-p[1])>.001)continue;
  const contacts=part.type==='cylinder'?Array.from({length:8},(_,i)=>[part.center[0]+.93*part.radius*Math.cos(i*Math.PI/4),part.center[2]+.93*part.radius*Math.sin(i*Math.PI/4)]):
   [part.lo[0]+.01,part.hi[0]-.01].flatMap(x=>[part.lo[2]+.01,part.hi[2]-.01].map(z=>[x,z]));
  for(const [sx,sz] of contacts){
   const h=MaxxiaEngine.floorSurface([sx,p[1]+.07,sz],.15);
   if(!h?.support||h.objectId||Math.abs(h.position[1]-p[1])>.012)throw Error('All feet need level support.');
  }
 }
 if(batch){
  if(batch.y!==undefined&&Math.abs(batch.y-p[1])>.012)throw Error('The group needs one level floor.');
  batch.y=p[1]
 }
 const scene=batch?.scene??new MaxxiaScenery(meScene.seed,meScene.save());
 const obj=scene.spawn(id,...p);
 const root=scene.transform(obj.seq,p,rotation,probe.mode);
 const {bookDyes}=stageClutter(scene,root,spec,rotation,false);
 if(batch){
  const key='wo:prop:'+obj.source;
  batch.ids.push(key);batch.styles.push([key,spec]);for(const [child,hues] of bookDyes)batch.styles.push([child,{hues,weather:{}}]);return
 }
 const stock=MaxxiaWorkshop.stock(spec);
 const staged=stock.length?MI.clone(s.inventoryState):s.inventoryState;
 if(stock.length){
  const bins=MaxxiaSupport.stores(id,'wo:prop:'+obj.source);
  for(const bin of bins)MaxxiaItemCore.addInventory(staged,bin.key,'world07',bin.kg*1000,'player');
  stock.forEach((t,i)=>MaxxiaItemCore.issue(CAT,staged,bins[i%bins.length].key,t,t==='MX-I278'&&spec.stock===9?{owner:'player',metadata:{recipeId:['MX-P00','MX-P02','MX-P03'][i-9]}}:{owner:'player'}));
  staged.revision++;
  MI.validate(CAT,staged);MaxxiaSupport.checkStores(scene,staged,remains);
 }
 const objects=meBuild(meObjects.save(),staged,undefined,scene);
 if(checkOnly)return true;
 if(stock.length){s.inventoryState=staged;spatialInvalidateInventory()}
 meScene=scene;meObjects=objects;
 if(row.textile)dressing.weaves.set(obj.seq,spec.weave);
 if(lamp?.hanging)dressing.hung.add(obj.seq);
 if(lamp&&spec.unlit)dressing.dark.add(obj.seq);
 const key='wo:prop:'+obj.source;
 for(const [book,ink] of bookDyes)decorHues.set(book,ink);
 if(skin)decorTextures.set(key,skin);
 if(Object.keys(spec.hues).length)decorHues.set(key,spec.hues);
 if(Object.keys(spec.weather).length)decorWeather.set(key,spec.weather);
 meRefresh();if(!offset)checkpoint();
 return key;
}
function joinWindow(recipe={family:0,size:1,support:3,top:2,trim:1},skin=2,angle=32,error='',turned=false){
 const J=turned?MaxxiaFurniture.Turnery:MaxxiaFurniture.Joinery,id=J.code(recipe),d=J.build(id);
 const change=(k,i)=>joinWindow({...recipe,[k]:i},skin,angle,"",turned);
 const materials=[2,6,14,18,23,38,42,48,63,86,104,123,147,161,182];
 windowUI('joinery','Furniture builder',()=>{
  const build=()=>{
   try{joinPlace(id,skin)}catch(e){joinWindow(recipe,skin,angle,e.message,turned);return}
   play();note(d.name+' · O to dye or weather');
  };
  return '<div class="row">'+button(turned?'Square designs':'Round designs',()=>joinWindow(recipe,skin,turned?32:8,'',!turned))+button('Build ahead',build)+button('Random design',()=>joinWindow(J.roll(Math.floor(Math.random()*4294967296),recipe.family),skin,angle,"",turned))+
   button('Rotate preview',()=>joinWindow(recipe,skin,(angle+45)%360,"",turned))+button('Leave',play)+'</div>'+
   '<p>'+(error?'<b style="color:#ffa985">'+esc(error)+'</b> ':'')+'Places one piece 1.8 m ahead on level ground. Face open space first.</p>'+
   '<div style="display:grid;grid-template-columns:36% 1fr;gap:15px"><div><canvas id="joinView" width="240" height="240" style="width:100%;height:auto;background:#191b1d;border:1px solid #856e49"></canvas>'+
   '<b>'+d.name+'</b><br>'+[d.width,d.depth,d.height].join(' × ')+' m<br>'+d.kg+' kg · '+d.parts.length+' parts<br>'+d.surfaces.length+' surfaces · '+d.surfaces.reduce((n,r)=>n+r.slots,0)+' slots<br><code>'+id+'</code></div><div>'+
   Object.entries(J.options).map(([k,choices])=>'<div style="margin-bottom:8px"><b>'+k.toUpperCase()+'</b><div class="row">'+choices.map((v,i)=>button((recipe[k]===i?'◆ ':'')+v,()=>change(k,i))).join('')+'</div></div>').join('')+'</div></div>'+
   '<p>Material studies · use Texture after placement for the full library.</p><div class="row">'+materials.map(n=>button((skin===n?'◆ ':'')+MaxxiaMaterialArt.resolve(n).name,()=>joinWindow(recipe,n,angle,"",turned))).join('')+'</div>';
 });
 const ctx=panel.querySelector('#joinView')?.getContext?.('2d');
 if(ctx?.createImageData){
  const image=ctx.createImageData(240,240);
  image.data.set(J.preview(id,MaxxiaMaterialArt.tile(skin),angle));ctx.putImageData(image,0,0);
 }
}

function workshopWindow(source=null){
 const initial=source?MaxxiaWorkshop.validate({version:1,weave:dressing.weaves.get(source.seq),id:source.sceneryType||source.template,skin:decorTextures.get(source.id)||0,hues:decorHues.get(source.id)||{},weather:decorWeather.has(source.id)?{seed:MaxxiaWeatherArt.variant(source.id),...decorWeather.get(source.id)}:{}}):null;
 windowUI('md07','Object workshop',()=>'<style>#panel[data-screen="md07"]{width:98vw!important;max-width:98vw!important;padding:0!important;overflow:hidden!important}#panel[data-screen="md07"] h2{display:none}</style><iframe id="md07frame" title="Maxxia object workshop" style="width:100%;height:calc(100vh - 48px);border:0;display:block" src="MD44_Workshop.html"></iframe>');
 const frame=panel.querySelector('#md07frame');
 frame?.addEventListener?.('load',()=>{
  if(page!=='md07'||!frame.isConnected)return;
  frame.contentWindow.connectGame(initial,(input,camp)=>{
   if(page!=='md07'||!frame.isConnected)throw Error('Workshop closed');
   if(camp==='room43'){const ids=placeGroup42(input,true);play();note('Furnished '+MaxxiaWorkshop.roomNames[input.recipe]+' · '+ids.length+' pieces');return}
   if(camp==='group42'){
    const ids=placeGroup42(input);play();note('Placed '+ids.length+' furnishings · '+MaxxiaWorkshop.groupRecipes[input.recipe][0]);return
   }
   if(camp==='existing'&&source){const ids=dressExisting(source.id,input);play();note('Added '+ids.length+' loose objects');return}
   if(camp){workshopCamp(input);play();note('Camp placed · four stations and a brazier');return}
   const key=workshopPlace(input);
   play();note('Placed '+meObjects.get(key).name+' · O to inspect');
  },()=>{if(page==='md07')play()});
 });
}

// MD09 keeps the motor at the approach point so standing never needs a teleport.
let seated09=null;
function seatClear09(o,r,n){
 const x=r.width*((n+.5)/r.slots-.5);
 const p=MaxxiaFurniture.world(o,x,r.y,r.z);
 const radius=Math.min(.21,r.width/r.slots*.45,r.depth*.45);
 const lo=[p[0]-radius,p[1]+.003,p[2]-radius],hi=[p[0]+radius,p[1]+1.02,p[2]+radius];
 return MaxxiaEngine.freeVoxels(lo,hi)&&!meCollisions.region(lo,hi).some(c=>c.solid&&c.lo.every((v,i)=>v<hi[i]&&c.hi[i]>lo[i]))?p:null;
}
function sit09(o,r,n){
 const d=MaxxiaFurniture.furniture(o),p=seatClear09(o,r,n);
 if(!p||!d?.seats||meObjects.get(o.id)!==o||!boardReach(o,p)||mi20ActiveKind()||s.hp<=0||performance.now()<damageUntil+3000){
  note('Approach a clear seat when out of danger.');return false;
 }
 mi19Stand();
 seated09={owner:s,id:o.id,pose:[...o.position,...o.rotation],feet:MaxxiaEngine.position().feet.slice(),eye:[p[0],p[1]+.81,p[2]],yaw:Math.PI/2-o.rotation[0]*Math.PI/180,comfort:d.comfort,n,r};
 play();note('Seated · move to stand');return true;
}
window.maxxiaSitView=(camera,feet,moving)=>{
 const q=seated09;if(!q)return;
 const o=meObjects.get(q.id);
 if(moving||q.owner!==s||page!=='play'||!o||s.hp<=0||performance.now()<damageUntil+3000||
  q.feet.some((v,i)=>Math.abs(v-feet[i])>.06)||q.pose.some((v,i)=>Math.abs(v-[...o.position,...o.rotation][i])>.01)||!seatClear09(o,q.r,q.n)){
  seated09=null;return;
 }
 if(q.yaw!=null){camera.yaw=q.yaw;camera.pitch=0;q.yaw=null}
 camera.eye=q.eye.slice();
};

// Recheck at confirmation, even if the player left the menu open.
function sleepPlace10(id){
 if(!id||s.loc!=='island'||s.hp<=0||mi20ActiveKind()||performance.now()<damageUntil+3000)return null;
 const o=meObjects.get(id),d=o&&MaxxiaFurniture.furniture(o);
 if(!d?.sleep||o.location!=='ground'||motionWorld.loads().get(id)?.children.length)return null;
 const r=d.surfaces[0],p=MaxxiaFurniture.world(o,0,r.y+.03,r.z);
 if(!boardReach(o,p))return null;
 const a=MaxxiaFurniture.world(o,-r.width*.45,r.y+.025,r.z-r.depth*.48);
 const b=MaxxiaFurniture.world(o,r.width*.45,r.y+.52,r.z+r.depth*.48);
 const lo=a.map((v,i)=>Math.min(v,b[i])),hi=a.map((v,i)=>Math.max(v,b[i]));
 if(!MaxxiaEngine.freeVoxels(lo,hi)||meCollisions.region(lo,hi).some(c=>c.lo.every((v,i)=>v<hi[i]&&c.hi[i]>lo[i])))return null;
 return d;
}

// MD14. Fuel is attached to the placed fixture. Destructive combustion stays in ME41.
// MD27. The bazaar trades from the merchant ledger, never the player's bins.
const tradeGoods27=['015 016 017','009 010 011 012','249 233 236 237','277 279','067 071 072 073','248 255 261','000 001 002 003'].map(row=>row.split(' ').map(code=>'MX-I'+code));
tradeGoods27.push(tradeGoods27.flat());
function marketReach27(id){
 const o=typeof id==='string'&&meRefresh().get(id),d=o&&MaxxiaFurniture.furniture(o);
 return d?.market&&o.location==='ground'&&storageReach(o)?d:null
}
function marketOrder27(c){
 const d=marketReach27(c.station),st=s.inventoryState,x=st.instances[c.uid],buy=c.type==='buy';
 return !!(d&&x&&tradeGoods27[d.variant%8].includes(x.templateId)&&!x.stolen&&!x.boundQuestId&&
  !Object.values(st.equipment).includes(c.uid)&&c.expectedRevision===st.revision&&c.quantity===1&&c.skill===s.skills.Mercantile&&
  (buy?c.from==='shop'&&c.to==='bag':c.type==='sell'&&c.from==='bag'&&c.to==='shop'))
}
function marketWindow27(id,buy=true,page=0){
 const d=marketReach27(id);
 if(!d)return note('Move closer to the shop.');
 if(!s.inventoryState.market27&&!commitItem({type:'market27',station:id}))return;
 const st=s.inventoryState,from=buy?'shop':'bag',keys=st.inventories[from].instanceIds.filter(uid=>{
  const x=st.instances[uid];return tradeGoods27[d.variant%8].includes(x.templateId)&&!x.stolen&&!x.boundQuestId&&!Object.values(st.equipment).includes(uid)
 });
 const pages=Math.max(1,Math.ceil(keys.length/6));page=Math.min(page,pages-1);
 windowUI('objects',d.name,()=>back()+button('Buy',()=>marketWindow27(id),buy)+button('Sell',()=>marketWindow27(id,false),!buy)+button('Personal storage',()=>storageWindow(id))+
  '<p>'+st.gold+' gold · Shared merchant stock · '+(page+1)+' / '+pages+'</p>'+
  (keys.slice(page*6,page*6+6).map(uid=>{
   const x=st.instances[uid],skill=s.skills.Mercantile,cost=MI.price(CAT,x,buy,skill);
   const cmd={type:buy?'buy':'sell',station:id,from,to:buy?'bag':'shop',uid,quantity:1,skill,expectedRevision:st.revision};
   return '<section class="board-tier">'+esc(CAT.templates[x.templateId].displayName)+' × '+x.quantity+' '+button((buy?'Buy':'Sell')+' one · '+cost+' gold',()=>{
    if(marketOrder27(cmd)&&commitItem(cmd)){checkpoint();marketWindow27(id,buy,page)}
    else if(!marketOrder27(cmd))note('Return to the stall and refresh the offer.')
   },buy&&cost>st.gold)+'</section>'
  }).join('')||'<p>'+(buy?'Sold out.':'No matching goods in your pack.')+'</p>')+
  (pages>1?button('Previous',()=>marketWindow27(id,buy,page-1),!page)+button('Next',()=>marketWindow27(id,buy,page+1),page===pages-1):''))
}
function innRound28(o,game,choice){
 const names=['Seven Gates','Red or Black','Three Crowns'],options=[['Under 7','Over 7'],['Red','Black'],['Sun','Moon','Crown']][game];
 const rules=['Two dice. Seven loses. A win pays 1 gold profit.','Guess the colour of a freshly drawn card. A win pays 1 gold profit.','Pick one of three equal sectors. A win pays 2 gold profit.'][game];
 let result='';
 if(choice!==undefined){
  if(!Number.isInteger(choice)||choice<0||choice>=options.length||s.gold<1)return note('Choose a valid bet with at least one gold.');
  const st=MI.clone(s.inventoryState),rng=MaxxiaItemCore.rng(st.rngState);
  let face,outcome;
  if(game===0){
   const a=1+rng.next()%6,b=1+rng.next()%6;
   outcome=a+b===7?-1:+(a+b>7);face=a+' + '+b+' = '+(a+b)
  }else if(game===1){
   const card=rng.next()%52;
   outcome=Math.floor(card/26);face=['Ace',2,3,4,5,6,7,8,9,10,'Jack','Queen','King'][card%13]+' of '+['Hearts','Diamonds','Clubs','Spades'][Math.floor(card/13)]
  }else{outcome=rng.next()%3;face=options[outcome]}
  const delta=choice===outcome?options.length-1:-1;
  st.gold+=delta;st.rngState=rng.state();st.revision++;MI.validate(CAT,st);
  s.inventoryState=st;spatialInvalidateInventory();checkpoint();
  result='<p>You picked '+options[choice]+'. '+face+' · '+(delta>0?'Won '+delta:'Lost 1')+' gold.</p>'
 }
 windowUI('objects',names[game],()=>back()+'<p>'+rules+' Stake 1 gold per round.</p>'+result+'<p>Purse · '+s.gold+' gold</p>'+options.map((x,i)=>button(x,()=>domestic14(o.id,i),s.gold<1)).join('')+button('Open storage',()=>storageWindow(o.id)))
}
function domestic14(id,action){
 const o=meRefresh().get(id),d=MaxxiaFurniture.furniture(o);
 if(!d?.domestic||!storageReach(o))return note('Move closer to the fixture.');
 if(d.temple){
  const font=d.rite==='font',n=font?273:272,r=MI21Rituals[n],st=s.inventoryState,l=mi21Data(st);
  const wait=Math.ceil(Math.max(l.sharedUntil,l.cooldowns[n]||0)-mi21Clock(st));
  const reason=wait>0?'Vigil cooldown · '+wait+' seconds':st.gold<r.gold?'Insufficient gold':font&&!mi21Water(st)?'Transfer water from storage to your pack.':!font&&s.hp>=s.maxHP&&!MB04Player.text(s)?'Already healthy.':'Step closer or wait until out of danger.';
  const ready=!!mi21RitualPlan(st,null,d.rite,id);
  return windowUI('objects',d.name,()=>back()+button('Open storage',()=>storageWindow(id))+
   '<p>'+(font?'Consecrate one portion of water from your pack.':'Recover up to 3 HP and receive the temple cure.')+' · '+r.gold+' gold · '+r.cool+' second cooldown</p>'+
   (ready?'':'<p>'+reason+'</p>')+button(font?'Consecrate water':'Pray for healing',()=>{if(mi21Ritual(null,d.rite,id)){checkpoint();domestic14(id)}},!ready)+button('Refresh',()=>domestic14(id)))
 }
 if(d.market)return marketWindow27(id);
 if(d.inn&&d.variant%8>=5)return innRound28(o,d.variant%8-5,action);
 if(d.lab)return mi12Book(id);
 const fuel=dressing.hearths.get(o.seq)||0,bin=storageKey(o);
 const recipes=d.crypt?[['Arrange memorial flowers',['010','011'],0,0,'251']]:d.jail||d.fort?[
 ['Root stew',['009','013','059'],5,0],['Berry ration',['015','016','017'],3,0]
 ]:d.field?[
 [['Make bouquet',['010','011'],0,0,'251']],
 [['Drink fresh berry juice',['015','016','017'],4,0]],
 [['Plant shrub',['009','013','059'],0,0,'250']],
 [['Knot small sack',['012','249'],0,0,'086']],
 [['Sew small pillow',['249','249'],0,0,'236']],
 [['Make torch',['014','252'],0,0,'247']],
 [['Trail stew',['013','009','059'],5,0],['Mixed berries',['015','016','017'],3,0]]
 ][d.variant%8]:d.inn?[
  ['Berry cordial',['015','059'],2,0],['House salad',['016','017','009'],4,0],['Traveller stew',['013','059','016'],5,0]
 ]:d.artisan?[[['Build oak chair',['014','014','071'],0,0,'229']],[['Build small oak table',['014','014','014','071'],0,0,'225']],[['Turn prayer beads',['014','012'],0,0,'258']],[['Weave small rug',['249','249','010'],0,0,'237']],[['Sew small pillow',['249','249','009'],0,0,'236']],[['Make curtains',['249','249','011'],0,0,'233']],[['Paint landscape',['279','010','011','014'],0,0,'284']],[['Bind book',['279','279','249'],0,0,'277']]][d.variant%8]:d.smith?[
  ['Cast bell',['067'],0,20,'261'],
  ['Make lantern',['071','072'],0,30,'248'],
  ['Make scales',['067','071'],0,25,'255'],
  ['Cast small statue',['072','073'],0,35,'265']
 ]:d.wash?[
  ['Wash up',['059'],2,0],['Rinse hands',['060'],1,0]
 ]:d.hearth?[
  ['Boil rain water',['060'],0,10,'059'],
  ['Simmer root broth',['013','009','059'],5,25],
  [d.group==='Ovens'?'Bake berries':'Stew berries',['015','016','017'],4,20]
 ]:[['Prepare fruit bowl',['015','016','017'],3,0]];
 if(action==='out'){
  dressing.hearths.delete(o.seq);checkpoint();return domestic14(id);
 }
 if(action!==undefined){
  const light=action==='light',recipe=light&&d.hearth?['Light fire',['008'],0,0]:recipes[action];
  if(!Array.isArray(recipe)||light&&fuel)return;
  const [name,needs,gain,cost,product]=recipe;
  if(cost>fuel)return note('Light the fire or wait for the last embers to fade.');
  if(gain&&s.fatigue>=12)return note('Already at full fatigue recovery.');
  const st=MI.clone(s.inventoryState);
  for(const code of needs){
   const key='MX-I'+code;
   let found=false;
   for(const source of [bin,'bag']){
    const v=st.inventories[source];if(!v)continue;
    const uid=v.instanceIds.find(k=>{
     const x=st.instances[k];
     return x.templateId===key&&!x.boundQuestId&&!x.stolen&&!Object.values(st.equipment).includes(k);
    });
    if(!uid)continue;
    if(!--st.instances[uid].quantity){
     v.instanceIds.splice(v.instanceIds.indexOf(uid),1);delete st.instances[uid];
    }
    v.revision++;found=true;break;
   }
   if(!found)return note('Missing '+CAT.templates[key].displayName+' in storage or your pack.');
  }
  if(product){
   if(!st.inventories[bin])MaxxiaItemCore.addInventory(st,bin,'world07',o.capacityKg*1000,'player');
   MaxxiaItemCore.issue(CAT,st,bin,'MX-I'+product,{owner:'player'});
   st.inventories[bin].revision++;
   if(mi18Weight(CAT,st,bin)>o.capacityKg*1000)return note('Make room in storage.');
  }
  st.revision++;MI.validate(CAT,st);MaxxiaSupport.checkStores(meScene,st,remains);
  s.inventoryState=st;spatialInvalidateInventory();
  s.fatigue=Math.min(12,s.fatigue+gain);
  const left=light?120:fuel-cost;
  if(left)dressing.hearths.set(o.seq,left);else dressing.hearths.delete(o.seq);
  meRefresh();checkpoint();note(product?CAT.templates['MX-I'+product].displayName+' placed in storage.':name+' complete.');
  return domestic14(id);
 }
 windowUI('objects',d.name,()=>back()+button('Open storage',()=>storageWindow(id))+
  (d.hearth?'<p>'+ (fuel?'Fire · '+Math.ceil(fuel)+' seconds remaining '+button('Extinguish',()=>domestic14(id,'out')):button('Light · 1 Twigs',()=>domestic14(id,'light'))+' Burns for 120 seconds.')+'</p>':'')+
  (d.crypt?'<p>Collect the flowers from altar storage.</p>':d.field?'<p>Use supplies from storage first, then your pack. Collect crafted items in storage. Food and drink restore fatigue immediately.</p>':d.artisan?'<p>Materials come from storage first, then your pack. Collect the finished item from storage.</p>':d.smith?'<p>Use station metals first, then your pack. Finished goods go into forge storage.</p>':'<p>Use stored ingredients first, then your pack. Meals are eaten immediately.</p>')+
  recipes.map(([label,needs,gain,cost,product],i)=>'<section class="board-tier">'+button(label,()=>domestic14(id,i),cost>fuel||!!gain&&s.fatigue>=12)+' '+needs.map(n=>esc(CAT.templates['MX-I'+n].displayName)).join(' + ')+(product?' → '+esc(CAT.templates['MX-I'+product].displayName):' · +'+gain+' fatigue')+(cost?' · '+cost+'s fuel':'')+'</section>').join(''));
}
function* hearthPoints14(){
 if(!s||s.loc!=='island'||!dressing?.hearths.size)return;
 for(const seq of dressing.hearths.keys()){
  const o=meObjects.get('wo:prop:'+meScene.seed.toString(16)+':'+seq.toString(36));
  const d=MaxxiaFurniture.furniture(o);
  if(d?.hearth&&Math.hypot(o.position[0]-s.x,o.position[2]-s.y)<24)yield [o,d];
 }
}
function flames14(ms,emit){
 for(const [o,d] of hearthPoints14()){
  for(let i=-1;i<=1;i++){
   const [x,y,z]=MaxxiaFurniture.world(o,i*d.width*.128,d.hearth[1],d.hearth[2]);
   const h=(d.group==='Ovens'?.29:.53)*(1+.12*Math.sin(ms*.012+i*2));
   emit('meBurn'+((Math.floor(ms/95)+i+8)&7),x,y-.05,z,.35,h);
  }
 }
}

function furnishBrackenford(scene){
 const W=MaxxiaWorkshop;
 for(const b of PP.village.lots)for(let level=0;level<=Number(b.upper);level++){
  const recipe=level?(b.id===14?3:5):b.recipe;
  const plan=W.roomPlan({recipe,width:8,depth:7,fill:1,seed:b.seed+level,culture:b.culture,wealth:b.id%5,harmony:b.id%4});
  if(!plan.route.length||!plan.members.length)throw Error('No room route at '+b.name);
  for(const p of plan.members){
   const a=p.spec,key=a.id,row=W.index.get(key);
   const pos=[b.x+.5+b.dir*p.x,10+4*level,b.z+.5+b.dir*p.z],rot=[p.yaw+(b.dir<0?180:0),0,0];
   const obj=scene.spawn(key,...pos),root=scene.transform(obj.seq,pos,rot,row.object.mode),id='wo:prop:'+obj.source;
   if(a.skin)decorTextures.set(id,a.skin);
   if(Object.keys(a.hues).length)decorHues.set(id,a.hues);
   if(Object.keys(a.weather).length)decorWeather.set(id,a.weather);
   for(const child of W.contents(a).slice(0,3)){
    const k=child.asset.slice(3),point=MaxxiaFurniture.world(root,...child.position);
    const piece=scene.spawn(k,...point);
    scene.transform(piece.seq,point,rot,W.index.get(k).object.mode);
    const ink=W.accessory44(a,k);if(ink)decorHues.set('wo:prop:'+piece.source,ink);
   }
  }
 }
}
