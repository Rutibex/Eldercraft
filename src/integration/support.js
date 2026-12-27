// ME07. Props own normal inventories. Nested items continue to use MI18 storage.
let loadStation=null;
const massLabel=n=>Number(n.toFixed(3))+' kg';
function storageKey(o){return o.kind==='prop'||o.kind==='corpse'?MaxxiaSupport.storeId(o.id):mi18Child(o.source)}
function storageReach(o){
 if(o.holder==='bag')return true;
 if(!o.position||o.map!==s.loc)return false;
 const [x,y,z]=o.position;
 return Math.hypot(x-s.x,z-s.y)<=2.5&&voxelVisiblePoint(x,y+.27,z,3.2,o.id);
}
function removeStorageProp(o){
 const bins=MaxxiaSupport.stores(o.template,o.id),st=s.inventoryState;
 if(bins.some(b=>st.inventories[b.key]?.instanceIds.length)){note('Empty this container first.');return}
 if(o.capacityKg)for(const b of bins)delete st.inventories[b.key];
 dressing.hearths.delete(o.seq);dressing.dark.delete(o.seq);meScene.remove(o.seq);st.revision++;checkpoint();
}
function storageWindow(id,index=0){
 const lid=MaxxiaFurniture.furniture(meRefresh().get(id));
 if(lid?.casket&&!lid.opened)return note('Open the lid first.');
 const o=meRefresh().get(id);
 if(!o?.capacityKg||!storageReach(o)){note('Move closer to this container.');return}
 const st=s.inventoryState,bins=o.kind==='prop'?MaxxiaSupport.stores(o.template,id):[{key:storageKey(o),kg:o.capacityKg}];
 const bin=bins[index];if(!bin)return;
 const k=bin.key,used=mi18Weight(CAT,st,k)/1000;
 const tabs=bins.length===1?'':'<h3>Compartments</h3><div>'+bins.map((v,i)=>button(v.label+' · '+massLabel(mi18Weight(CAT,st,v.key)/1000)+' / '+v.kg+' kg',()=>storageWindow(id,i),i===index)).join(' ')+'</div><h3>'+bin.label+'</h3>';
 if(!st.inventories[k]){
  MaxxiaItemCore.addInventory(st,k,'world07',Math.round(bin.kg*1000),'player');
  st.revision++;
 }
 Runes.opened(id);return Field.container(k,o.name,()=>storageReach(o),bins,id,index);

}
function supportControls(o,ledger,filter){
 const b=motionOf(o),r=b&&ledger.get(b.id);
 let html=o.capacityKg?button('Contents',()=>storageWindow(o.id),!storageReach(o))+' '+massLabel(o.contentsKg)+' inside ':'';
 if(!r)return html;
 const bases=r.contacts.map(id=>id?meObjects.get(id)?.name:'terrain').join(' + ');
 return '<div style="color:#e9cb88">'+html+button('Stack on…',()=>stackMenu(o.id,filter))+' '+massLabel(r.aboveKg)+' above · '+massLabel(r.totalKg)+' total · '+esc(bases||'unsupported')+'</div>';
}
function stackMenu(id,filter){
 const all=meRefresh().list(),o=meObjects.get(id),b=motionOf(o),ledger=motionWorld.loads();
 const excluded=new Set([b.id]);
 for(const k of excluded)for(const child of ledger.get(k)?.children||[])excluded.add(child);
 const targets=all.filter(t=>t.location==='ground'&&t.map===s.loc&&t.kind!=='works'&&MaxxiaSupport.canBear(t)&&!excluded.has(motionOf(t)?.id)&&Math.hypot(t.position[0]-s.x,t.position[2]-s.y)<16);
 const distance=t=>Math.hypot(t.position[0]-s.x,t.position[2]-s.y);
 targets.sort((a,b)=>distance(a)-distance(b));
 windowUI('objects','Stack · '+esc(o.name),()=>button('Cancel',()=>meRegister(filter))+'<p>Choose a clear supporting surface. The object will drop a short distance onto it.</p>'+targets.map(t=>{
  const [x,y,z]=t.position;
  return '<p>'+button('Onto '+esc(t.name),()=>{
   try{
    const top=motionOf(t).high+y;
    const hit=MaxxiaEngine.stackSurface([x,top+.08,z],.25,id);
    if(!hit||hit.objectId!==t.id||hit.normal[1]<.8)throw Error('No flat centre contact.');
    const p=[x,hit.position[1]+.025-b.low,z];
    const test={...o,position:p};
    for(const a of MEPhysics.primitives(test)){
     const lo=a.lo.map(v=>v+.001),hi=a.hi.map(v=>v-.001);
     if(meCollisions.region(lo,hi).some(c=>c.object.id!==o.id&&c.object.id!==t.id&&(!o.holder||c.object.holder!==o.holder)&&c.hi.every((v,i)=>v>lo[i]&&c.lo[i]<hi[i])))throw Error('The space above that surface is occupied.');
     if(MaxxiaEngine.surface([x,p[1]+b.low+.001,z],[0,1,0],b.high-b.low,'solid',o.id))throw Error('Insufficient headroom.');
    }
    meTransform(id,p,o.rotation,o.mode);play();note('Placed on '+t.name);
   }catch(e){$('stackFeedback').textContent=e.message}
  })+' '+massLabel(t.massKg)+' · '+[x,y,z].map(v=>v.toFixed(2)).join(' / ')+'</p>';
 }).join('')+'<div id="stackFeedback" role="status"></div>');
}
function stationVisit(){
 if(!loadStation){
  const st=MI.clone(s.inventoryState),scene=new MaxxiaScenery(st.seed,meScene.save()),ids=[];
  for(const [template,y,mode] of [['table',5,'composite'],['chest',5.78,'directional'],['barrel',6.31,'mesh']]){
   const o=scene.spawn(template,1181.5,y,1200.5);
   const placed=scene.transform(o.seq,o.position,[90,0,0],mode);if(template==='table')MaxxiaDecor.furnish(scene,placed);ids.push('wo:prop:'+o.source);
  }
  const k=MaxxiaSupport.storeId(ids[1]);
  MaxxiaItemCore.addInventory(st,k,'world07',60000,'player');
  const sack=MaxxiaItemCore.issue(CAT,st,k,'MX-I087',{owner:'player'});
  MaxxiaItemCore.issue(CAT,st,mi18Child(sack),'MX-D-tonic',{quantity:3,owner:'player'});
  st.revision++;MI.validate(CAT,st);MaxxiaSupport.checkStores(scene,st,remains);
  s.inventoryState=st;meScene=scene;loadStation=ids;meObjects=meBuild(meObjects.save(),st);meRefresh();
 }
 $('chapter').hidden=true;motionCourse=false;
 MaxxiaEngine.relocate([1183.55,5,1200.5],Math.PI,-.27);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
}
function stationLabel(){
 if(!Array.isArray(loadStation)||Math.hypot(s.x-1181.5,s.y-1200.5)>4)return '';
 const ledger=motionWorld.loads();
 return '\nLOAD STATION    ·    O  Contents\n'+[...loadStation].reverse().map(id=>{
  const o=meObjects.get(id),r=ledger.get(id);
  if(!o||!r)return 'Removed';
  return o.name+'   '+massLabel(r.ownKg)+' + '+massLabel(r.aboveKg)+' above = '+massLabel(r.totalKg);
 }).join('\n')+'\nJ  Return to court';
}
globalThis.MaxxiaLoads=()=>structuredClone([...motionWorld.loads().values()]);
