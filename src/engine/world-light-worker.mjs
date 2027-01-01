import {bootVoxel} from './voxel.js?v=LW07A';
import {DynamicLight} from './dynamic-light.mjs';
const K=bootVoxel.terrainKernel;
let world=null,field=null,timer=null,dynamic=new DynamicLight(),dynamicRows=[],dynamicDirty=false,serial=0;
function schedule(){if(timer===null)timer=setTimeout(tick,0)}
function tick(){timer=null;if(!field)return;
 try{
  field.step(6,12);
  const updates=new Set(field.changed),materials=[...field.materialChanged];field.changed.clear();field.materialChanged.clear();
  if(dynamicDirty||materials.length){for(const k of dynamic.update(dynamicRows,field,materials))updates.add(k);dynamicDirty=false}
  const rows=[],transfers=[];
  for(const k of updates){const r=field.records.get(k);if(!r){rows.push([k,null,0]);continue;}const a=dynamic.compose(r,k),occ=typeof r.opacity==='number'?r.opacity:r.opacity.slice();rows.push([k,a,++serial,occ]);if(typeof a!=='number')transfers.push(a.buffer);if(typeof occ!=='number')transfers.push(occ.buffer);}
  const stats={...field.stats(),...dynamic.stats()};if(rows.length||!stats.queued)self.postMessage({type:'light',rows,stats},transfers);
  if(stats.queued)schedule();
 }catch(e){self.postMessage({type:'error',error:String(e.stack??e)})}
}
self.onmessage=({data:m})=>{try{
 if(m.type==='init'){globalThis.iw07Network=m.routes??null;K.setCatalog(m.catalog??[]);world=K.VoxelWorld.fromDelta(m.delta,{cacheLimit:256});field=K.makeWorldLight(world);schedule()}
 else if(!field)throw Error('lighting worker not initialized');
 else if(m.type==='select'){field.select(m.keys);schedule()}
 else if(m.type==='edits'){world.applyEdits(m.rows);schedule()}
 else if(m.type==='sources'){field.setSources(m.rows);schedule()}
 else if(m.type==='dynamic'){dynamicRows=m.rows;dynamicDirty=true;schedule()}
 else if(m.type==='occluders'){field.setOccluders(m.rows);schedule()}
 else if(m.type==='catalog'){K.setCatalog(m.rows);field.invalidate([...field.records.keys()]);schedule()}
}catch(e){self.postMessage({type:'error',error:String(e.stack??e)})}};
