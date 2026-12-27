let checkpointFailed=false;const volatileSnapshots=Object.create(null);
function writeSnapshot(key,data){
 const envelope=combinedSave(data);
 if(globalThis.MaxxiaArchive)return MaxxiaArchive.writeEnvelope(key,envelope).then(v=>{if(key.includes('recovery'))checkpointFailed=false;return v});
 const raw=JSON.stringify(envelope);
 try{localStorage.setItem(key,raw);delete volatileSnapshots[key];if(key.includes('recovery'))checkpointFailed=false}catch(e){if(key.includes('recovery'))volatileSnapshots[key]=raw;throw e}
}
function verifyEnvironment(){
 const raw=JSON.stringify(combinedSave(MB01.serializable(s)));
 const dto=JSON.parse(raw);
 validateWorld(dto.character);
 const copy=stageEnvironment(dto.character,dto,true);
 const same=(name,a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(name+' mismatch')};
 const poses=r=>r.list().map(o=>[o.id,o.position,o.rotation,o.massKg,o.contentsKg]).sort((a,b)=>a[0].localeCompare(b[0]));
 same('Object placement or mass',poses(meObjects),poses(copy.objects));
 same('Scenery',dto.scenery,copy.scene.save());
 same('Freight',dto.works,copy.works.save());
 same('Circuit',dto.circuit,copy.circuit.save());
 same('Damage',dto.damage,copy.damage.save(copy.objects));
 same('Masonry',dto.masonry,copy.masonry.save());
 same('Collapse',dto.collapse,copy.collapse.save());
 same('Combustion',dto.fire,copy.fire.save());
 same('Ownership',dto.titles,copy.titles.save());
 same('Item poses',dto.itemPoses,copy.poses.save(dto.character.inventoryState));
 same('Temperature',dto.thermal,copy.thermal.save());
 same('Clock',dto.motion.accumulator,copy.motion.accumulator);
 for(const [id,v] of dto.motion.velocities)same('Velocity',v,copy.motion.bodies.get(id).v);
 return 'Passed · '+copy.objects.list().length+' objects · '+(new Blob([raw]).size/1024).toFixed(1)+' KiB';
}
function physicsAudit(result=''){
 windowUI('objects','Physics & persistence',()=>{
  const m=motionWorld,n=m.bodies.size,a=m.active.size;
  return '<p>ME50 &nbsp; / &nbsp; 60 Hz &nbsp; / &nbsp; '+n+' bodies &nbsp; · &nbsp; '+a+' awake &nbsp; · &nbsp; '+(n-a)+' inactive</p>'+
   '<p>Support loads &nbsp; · &nbsp; '+m.hits+' cache hits &nbsp; · &nbsp; '+m.builds+' rebuilds</p>'+
   '<p>Manual slot &nbsp; '+(readSlot()?'available':'empty')+' &nbsp; · &nbsp; Recovery &nbsp; '+(checkpointFailed?'WRITE FAILED':readRecovery()?'available':'empty')+'</p>'+
   '<p>'+(result||'Rebuild a copy of the world in memory to check save integrity.')+'</p><div class="row">'+
   button('Run audit',()=>{try{physicsAudit(verifyEnvironment())}catch(e){console.error(e);physicsAudit('Failed · '+String(e.message).replace(/[<>&]/g,''))}})+
   button('Save game',()=>physicsAudit(save()?'Manual save written.':'Save failed. Export from the pause menu.'))+
   button('Freight lift',visitWorks)+button('Gravity course',runCourse)+back()+'</div>';
 });
}
