import {augmentMiningRecords} from './engine/mining-guild.mjs?v=BL09';
// GitHub Pages / static HTTP deployment: no server or account required.
// Full portable save envelopes are persisted transactionally on this browser.
import {gunzipSync} from './music/vendor/fflate.mjs';
import {chooseVariants} from './engine/browser-census.mjs?v=RL08B';
const keys=['maxxia-market-demo-v2','maxxia-market-recovery-v2','maxxia-iw01-demo-v2','maxxia-iw01-recovery-v2','maxxia-iw02-demo-v2','maxxia-iw02-recovery-v2','maxxia-iw03-demo-v2','maxxia-iw03-recovery-v2','maxxia-iw05-demo-v2','maxxia-iw05-recovery-v2','maxxia-ut01-flat-demo-v2','maxxia-ut01-flat-recovery-v2'];
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
const digest=async bytes=>hex(await crypto.subtle.digest('SHA-256',bytes));
const request=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const done=t=>new Promise((resolve,reject)=>{t.oncomplete=()=>resolve();t.onabort=t.onerror=()=>reject(t.error||Error('Browser storage transaction failed'))});
export function createBrowserArchive({factory=globalThis.indexedDB,base=new URL('../',import.meta.url),getNetwork=()=>globalThis.iw07Network,workerFactory=()=>new Worker(new URL('./engine/browser-census-worker.mjs?v=RL08B',import.meta.url),{type:'module'}),fetcher=globalThis.fetch}={}){
 // GP02: fixed generated layouts are serialized once per graph identity. Recovery
 // saves store the mutable envelope separately. The original IndexedDB DB/version,
 // portable JSON exports and full manual save strings stay compatible with GP01.
 const cache=new Map(),pending=new Map(),graphs=new WeakMap(),committedGraphs=new Map();
 let graphSerializations=0,compactWrites=0,graphWrites=0,bodyBytes=0;
 const splitFormat='maxxia-recovery-split-1';
 function prepareGraph(g){
  if(!g)return 'null';
  const version=String(g.underworldVersion??'')+'|'+(g.underworldLegacy??[]).join(';');
  const previous=graphs.get(g);if(previous?.version===version)return previous.raw;
  const raw=JSON.stringify(g);graphs.set(g,{version,raw});graphSerializations++;return raw;
 }
 const portable=r=>typeof r==='string'?r:r&&typeof r.body==='string'&&typeof r.graph==='string'?r.body.slice(0,-1)+',"iw07":'+r.graph+'}':null;
 let dbPromise,contentPromise,world=null,storageProblem=null;
 const db=()=>dbPromise??=new Promise((resolve,reject)=>{
  if(!factory)return reject(Error('IndexedDB is unavailable. Use Export save file to keep progress.'));
  const r=factory.open('Maxxia archive v1:'+base.pathname,1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('latest');d.createObjectStore('named',{keyPath:'id',autoIncrement:true});d.createObjectStore('snapshots')};
  r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>d.close();resolve(d)};r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Close other Maxxia tabs and refresh.'))
 });
 async function transaction(names,mode,fn){const t=(await db()).transaction(names,mode);const completion=done(t);completion.catch(()=>{});let result;try{result=await fn(t)}catch(e){try{t.abort()}catch{}throw e}await completion;return result}
 async function init(){try{await transaction(['latest'],'readonly',async t=>{const store=t.objectStore('latest');await Promise.all(keys.map(async k=>{const v=await request(store.get(k));if(cache.has(k))return;if(typeof v==='string')cache.set(k,v);else if(v?.format===splitFormat&&typeof v.body==='string'){const graph=await request(store.get('graph:'+k));if(typeof graph==='string'){const row={body:v.body,graph};cache.set(k,row);committedGraphs.set(k,graph)}}}))});return true}catch(e){storageProblem=e.message;return false}}
 function read(k){if(cache.has(k))return portable(cache.get(k)); // Old localhost exports can still be opened on the old origin.
  try{if(['127.0.0.1','localhost','[::1]'].includes(base.hostname))return globalThis.localStorage?.getItem(k)??null}catch{}return null}
 function recovery(k,value){
  cache.set(k,value);
  if(pending.has(k)){const p=pending.get(k);p.value=value;return p.promise}
  let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b}),p={value,promise};pending.set(k,p);
  setTimeout(async()=>{pending.delete(k);const v=p.value;
   try{const compact=typeof v!=='string';let graphWritten=false;
    await transaction(['latest'],'readwrite',async t=>{
      const store=t.objectStore('latest');
      if(compact){
       if(committedGraphs.get(k)!==v.graph){await request(store.put(v.graph,'graph:'+k));graphWritten=true}
       await request(store.put({format:splitFormat,body:v.body},k));
      }else await request(store.put(v,k));
    });
    if(compact){committedGraphs.set(k,v.graph);compactWrites++;bodyBytes=v.body.length;if(graphWritten)graphWrites++}else committedGraphs.delete(k);
    resolve(true);
   }catch(e){storageProblem=e.message;reject(e)}
  },500);return promise;
 }
 async function write(k,raw){if(typeof raw!=='string')throw Error('Invalid save');if(!keys.includes(k))throw Error('Unsupported latest save key');
  if(k.includes('recovery'))return recovery(k,raw);
  try{await transaction(['latest'],'readwrite',t=>request(t.objectStore('latest').put(raw,k)));cache.set(k,raw);return true}catch(e){storageProblem=e.message;throw e}
 }
 function writeEnvelope(k,envelope){
  if(!keys.includes(k)||!envelope||typeof envelope!=='object')return Promise.reject(Error('Invalid save'));
  const {iw07,...mutable}=envelope,graph=prepareGraph(iw07),body=JSON.stringify(mutable);
  return k.includes('recovery')?recovery(k,{body,graph}):write(k,portable({body,graph}));
 }
 async function content(){
  return contentPromise??=(async()=>{const response=await fetcher(new URL('data/world-records.bin',base));if(!response.ok)throw Error('World content unavailable: '+response.status);const bytes=await response.arrayBuffer();const records=JSON.parse(new TextDecoder().decode(gunzipSync(new Uint8Array(bytes))));if(!records['empire.census'])throw Error('Incomplete world content');return {records:augmentMiningRecords(records),fingerprint:await digest(bytes)}})().catch(e=>{contentPromise=null;throw e});
 }
 function census(records,seed,graph){return new Promise((resolve,reject)=>{const w=workerFactory(),finish=(fn,v)=>{w.terminate();fn(v)};w.onerror=()=>finish(reject,Error('Population worker failed. Reload and try again.'));w.onmessage=({data})=>data.error?finish(reject,Error(data.error)):finish(resolve,data.census);w.postMessage({records,seed,graph})})}
 async function call(action,args={}){
  if(action==='preview'){if(!Number.isInteger(args.seed)||args.seed<0||args.seed>2**32-1)throw Error('Invalid seed');return content()}
  if(action==='compile'){
   const {records,fingerprint}=await content();if(args.fingerprint!==fingerprint||!args.placement?.routes||args.placement.issues?.length)throw Error('World survey has changed. Please retry.');
   const graph=args.placement.routes,cast=await census(records,args.seed,graph);
   const id=await digest(new TextEncoder().encode(JSON.stringify([fingerprint,args.seed,args.placement.scenario,args.placement.spacing,graph.nodes,graph.districts.lots])));
   world={id,seed:args.seed,placement:{scenario:args.placement.scenario,spacing:args.placement.spacing,sites:args.placement.sites}};return {id,census:cast};
  }
  if(action==='inspect'){const {records}=await content(),network=getNetwork();const seed=world?.id===args.world?world.seed:globalThis.MaxxiaEngine?.imperialSeed?.()??0;
   return {records,choices:await chooseVariants(records,seed),placement:world?.id===args.world?world.placement:null,network:!!network}}
  if(action==='list'){const rows=await transaction(['named'],'readonly',t=>request(t.objectStore('named').getAll()));return {slots:rows.sort((a,b)=>b.id-a.id).map(r=>[r.id,r.name,r.world]),stats:[[new Set(rows.map(r=>r.world)).size,0],[rows.length,rows.reduce((s,r)=>s+r.bytes,0)]]}}
  if(action==='save'){
   const name=String(args.name||'').trim(),state=args.state;
   if(!name||name.length>64)throw Error('Choose a slot name');if(state?.format!=='maxxia-voxel-rpg-1'||state.iw04!==args.world||state.voxel.seed!==args.seed)throw Error('Wrong world or seed');
   const raw=JSON.stringify(state);return transaction(['named','snapshots'],'readwrite',async t=>{const id=await request(t.objectStore('named').add({name,world:args.world,bytes:raw.length,date:Date.now()}));await request(t.objectStore('snapshots').put(raw,id));return id});
  }
  if(action==='load'){const raw=await transaction(['snapshots'],'readonly',t=>request(t.objectStore('snapshots').get(args.id)));if(typeof raw!=='string')throw Error('Missing snapshot');return JSON.parse(raw)}
  if(action==='remove')return transaction(['named','snapshots'],'readwrite',async t=>{await Promise.all([request(t.objectStore('named').delete(args.id)),request(t.objectStore('snapshots').delete(args.id))]);return true});
  throw Error('Unknown archive action');
 }
 return {init,read,write,writeEnvelope,prepareGraph,diagnostics:()=>({graphSerializations,compactWrites,graphWrites,bodyBytes}),call,problem:()=>storageProblem};
}
