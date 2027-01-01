import {decodeLight} from './world-light.mjs';
// Main-thread read-only mirror of the lighting worker. Old committed fields
// remain visible until their replacements arrive. No lighting is saved in
// character files; the exact native voxel delta is its authoritative input.
const key=p=>p.join(',');
export class WorldLightClient{
 constructor(world,catalog=[]){
  this.records=new Map();this.desired=new Set();this.changed=new Set();this.workerStats={chunks:0,queued:0,solves:0,created:0};this.failed=null;this.lastSources='';this.lastDynamic='';this.lastOccluders='';this.catalog=catalog;
  this.worker=new Worker(new URL('./world-light-worker.mjs?v=LW07A',import.meta.url),{type:'module',name:'Maxxia LT01'});
  this.worker.onmessage=({data:m})=>{if(m.type==='error'){this.failed=m.error;return}if(m.type!=='light')return;this.workerStats=m.stats;
   for(const [k,light,version,opacity] of m.rows){if(!this.desired.has(k))continue;if(light===null){this.records.delete(k);this.changed.add(k);continue}this.records.set(k,{light,version,opacity});this.changed.add(k)}
  };
  this.worker.onerror=e=>{this.failed=e.message||'world light worker error';};
  this.worker.postMessage({type:'init',delta:world.exportDelta(),catalog,routes:globalThis.iw07Network?{...globalThis.iw07Network,census:undefined}:null});
  this.removeObserver=world.observeEdits((_,rows)=>{this.worker.postMessage({type:'edits',rows:rows.map(r=>r.slice(0,4))})});
 }
 disconnect(){this.removeObserver?.();this.worker.terminate();this.records.clear();}
 select(list){const keys=list.map(p=>typeof p==='string'?p:key(p));this.desired=new Set(keys);for(const k of this.records.keys())if(!this.desired.has(k)){this.records.delete(k);this.changed.add(k)}this.worker.postMessage({type:'select',keys})}
 setSources(rows){const stable=rows.map(r=>[Math.floor(r[0]),Math.floor(r[1]),Math.floor(r[2]),Math.floor(r[3]),...(r.length>4?r.slice(4):[])]).sort((a,b)=>a.join(',').localeCompare(b.join(','))),sig=JSON.stringify(stable);if(sig===this.lastSources)return;this.lastSources=sig;this.worker.postMessage({type:'sources',rows:stable})}
 setDynamicSources(rows){const stable=rows.map(r=>[Math.floor(r[0]),Math.floor(r[1]),Math.floor(r[2]),Math.round(r[3]),...(r.length>4?r.slice(4,7).map(x=>Math.round(x*15)/15):[])]).filter(r=>r[3]>0).sort((a,b)=>a.join(',').localeCompare(b.join(','))),sig=JSON.stringify(stable);if(sig===this.lastDynamic)return;this.lastDynamic=sig;this.worker.postMessage({type:'dynamic',rows:stable})}
 setOccluders(rows){const stable=rows.map(r=>r.map(Math.floor)).sort((a,b)=>a.join(',').localeCompare(b.join(','))),sig=JSON.stringify(stable);if(sig===this.lastOccluders)return;this.lastOccluders=sig;this.worker.postMessage({type:'occluders',rows:stable})}
 setCatalog(rows){if(rows===this.catalog)return;this.catalog=rows;this.worker.postMessage({type:'catalog',rows})}
 step(){}
 sample(x,y,z){const p=[Math.floor(x/16),Math.floor(y/16),Math.floor(z/16)],r=this.records.get(key(p));if(!r)return null;const i=Math.floor(x)-16*p[0]+16*(Math.floor(z)-16*p[2])+256*(Math.floor(y)-16*p[1]),n=typeof r.light==='number'?r.light:r.light[i];return decodeLight(n,typeof r.opacity==='number'?r.opacity:r.opacity[i])}
 stats(){return {...this.workerStats,chunks:this.records.size,desired:this.desired.size,queued:Math.max(this.workerStats.queued??0,this.desired.size-this.records.size),worker:true}}
}
