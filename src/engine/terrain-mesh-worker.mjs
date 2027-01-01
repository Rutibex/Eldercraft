import {bootVoxel} from './voxel.js?v=LW07A';
import {createVeyrGenerator} from '../integration/veyr-terrain-functions.mjs';
import {address,parseRegion,decodeChunk,sha256} from '../integration/region-packs.mjs';
const {VoxelWorld,processMeshJob,meshTransfers}=bootVoxel.terrainKernel;
// Worker owns only immutable base chunks, not player edits. A job's patch snapshot is
// applied during halo assembly. No persistent region cache duplicates OPT06 residency.
export function createTerrainProcessor(){
 let world=null,identity='',packs=new Map(),input=null;
 return {init(data){input=data?createVeyrGenerator(data):null;world=null;identity='';},async prepare(job){
  const t=performance.now();packs=new Map();
  try{
   const id=job.generator+':'+job.seed+':'+job.epoch;if(identity!==id){world=new VoxelWorld({generator:job.generator,seed:job.seed,cacheLimit:48});input?.clear();identity=id;}
   if(job.plantOnly)return {plants:world.provincePlanner?.plants(job.p[0],job.p[2])??[],preparedMs:performance.now()-t};
   const needed=new Set();for(const [dx,dy,dz] of [[0,0,0],[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]]){const p=[job.p[0]+dx,job.p[1]+dy,job.p[2]+dz];if(!world.hasBase(p))needed.add(address(...p).key);}
   for(const r of job.regions??[]){try{if(!needed.has(r.key)||await sha256(r.buffer)!==r.record.sha256)continue;packs.set(r.key,parseRegion(r.buffer,r.record));}catch{/* exact procedural fallback */}}
   const packMs=performance.now()-t;globalThis.window=globalThis;globalThis.MaxxiaRPG={voxelChunk(cx,cy,cz,I){const {key,slot}=address(cx,cy,cz),pack=packs.get(key);const value=pack?decodeChunk(pack,slot):undefined;if(value!==undefined)return value;if(!input)throw Error('Missing immutable Veyr terrain input');return input.chunk(cx,cy,cz,I);}};
   const patchMap=new Map();for(const [key,bytes] of job.patches){if(!(bytes instanceof Uint16Array)&&!(bytes instanceof Uint32Array)||bytes.length%2||bytes.length>8192)throw Error('Invalid worker patch');const p=new Map();for(let i=0;i<bytes.length;i+=2){if(bytes[i]>=4096)throw Error('Invalid worker patch cell');bootVoxel.terrainKernel.state(bytes[i+1]);p.set(bytes[i],bytes[i+1]);}patchMap.set(key,p);}
   const g0=world.generationMs,hs=performance.now();
   if(job.baseOnly){const snap=world.snapshotChunk(...job.p,new Map(),0);const base=snap.uniform===null?(snap.data.some(v=>v>255)?snap.data:Uint8Array.from(snap.data)):snap.uniform;return {base,preparedMs:performance.now()-t,generationMs:world.generationMs-g0};}
   const halo=world.getMeshHalo(...job.p,patchMap,job.revision,job.waterDisabled);let base;if(job.returnBase){const snap=world.snapshotChunk(...job.p,new Map(),0);base=snap.uniform===null?(snap.data.some(v=>v>255)?snap.data:Uint8Array.from(snap.data)):snap.uniform;}const generationMs=world.generationMs-g0,snapshotMs=Math.max(0,performance.now()-hs-generationMs),preparedMs=performance.now()-t;
   return {halo,base,preparedMs,generationMs,packMs,snapshotMs,baseBytes:world.cachePeakBytes,columnCount:input?.columnCount()??0};
  }finally{packs.clear();input?.trimColumns(64);}
 }};
}
export async function runTerrainJob(processor,job){if(job.halo)return processMeshJob(job);const {halo,...metrics}=await processor.prepare(job);if(job.baseOnly)return {baseOnly:true,key:job.key,epoch:job.epoch,ticket:job.ticket,revision:job.revision,...metrics};return {...processMeshJob({...job,halo}),...metrics};}
if(typeof self!=='undefined'&&typeof self.postMessage==='function'&&typeof document==='undefined'){
 const processor=createTerrainProcessor();self.onmessage=async e=>{if(e.data?.type==='mesh-catalog')return bootVoxel.terrainKernel.setCatalog(e.data.rows);if(e.data?.type==='terrain-init'){globalThis.iw07Network=e.data.routes??null;processor.init(e.data.input);return;}try{const result=await runTerrainJob(processor,e.data);self.postMessage(result,[...(result.mesh?meshTransfers(result.mesh):[]),...(ArrayBuffer.isView(result.base)?[result.base.buffer]:[])]);}catch(error){setTimeout(()=>{throw error},0);}};
}
