import {Residency} from './resource-residency.mjs';
// OPT04: integrity checked local compiled data; source images and catalogues are untouched.
export async function loadResponse(url, fetcher=fetch){const response=await fetcher(url);if(!response.ok)throw Error(`${url}: ${response.status}`);return response;}
export async function checkedBytes(url,record,fetcher=fetch){
 if(!record||!Number.isSafeInteger(record.bytes)||!/^[a-f0-9]{64}$/.test(record.sha256))throw Error('Invalid compiled manifest record: '+url);
 const data=await (await loadResponse(url,fetcher)).arrayBuffer();
 if(data.byteLength!==record.bytes)throw Error('Compiled asset size mismatch: '+url);
 const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
 if(actual!==record.sha256)throw Error('Compiled asset hash mismatch: '+url);return data;
}
export function parseBytes(bytes){return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}
export function validateCompiledManifest(m){
 if(m?.format!=='maxxia-compiled-assets-v1'||m.sets!==250||m.frames!==37030||m.static?.ids?.length!==1055)throw Error('Invalid compiled asset manifest');
 if(!Array.isArray(m.static.sourceIds)||m.static.sourceIds.some(k=>!/^[a-f0-9]{24}$/.test(k))||new Set(m.static.sourceIds).size!==m.static.sourceIds.length||m.static.width!==1024||m.static.height!==4224||new Set(m.static.ids).size!==m.static.ids.length)throw Error('Invalid static sprite layout');
 for(const name of ['world-atlas.png','creature-frames.bin','creature-sets.json','creation-shell.json'])if(!m.outputs?.[name])throw Error('Missing compiled manifest record: '+name);
 return m;
}
export async function decodeAtlasImage(bytes,layout){
 const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));try{const image=new Image();image.src=url;await image.decode();if(image.naturalWidth!==layout.width||image.naturalHeight!==layout.height)throw Error('Compiled static atlas dimensions mismatch');return image;}finally{URL.revokeObjectURL(url);}
}
export function createAtlasLibrary(meta,bytes,validator=a=>Object.freeze({...a,validated:true}),options={}){
 if(meta?.format!=='maxxia-atlas-frames-v1'||meta.stride!==40||!Array.isArray(meta.sets)||!Array.isArray(meta.states)||!Array.isArray(meta.durations)||meta.frameCount*40!==bytes.byteLength)throw Error('Invalid creature frame metadata');
 const view=new DataView(bytes),headers=new Map(),decoded=new Residency({budget:options.frameBytes??Number.MAX_SAFE_INTEGER,maxEntries:250});let cursor=0;
 for(const s of meta.sets){if(headers.has(s.setId)||s.start!==cursor||!Number.isInteger(s.count)||s.count<=0||!Number.isInteger(s.px)||s.px<=0||s.debug!==false)throw Error('Invalid creature set: '+s.setId);headers.set(s.setId,s);cursor+=s.count;}
 if(cursor!==meta.frameCount)throw Error('Creature frame count mismatch');
 function get(id){const row=headers.get(id);if(!row)return undefined;return decoded.getSync(id,row.count*768+2048,()=>{const {px,start,count,...a}=row,frames={};for(let n=0;n<count;n++){
  const o=(start+n)*40,state=meta.states[view.getUint8(o)],direction=view.getUint8(o+1),index=view.getUint8(o+2),durationMs=meta.durations[view.getUint8(o+3)],x=view.getUint16(o+4,true),y=view.getUint16(o+6,true);const key=`${id}:${state}:${direction}:${index}`;
  if(typeof state!=='string'||!Number.isFinite(durationMs)||durationMs<=0||x<1||y<1||x+px>=a.width||y+px>=a.height||Object.hasOwn(frames,key))throw Error('Invalid creature frame: '+key);
  let sha256='';for(let j=8;j<40;j++)sha256+=view.getUint8(o+j).toString(16).padStart(2,'0');
  frames[key]={id:key,atlas:a.image,x,y,w:px,h:px,anchor:[px/2,px],durationMs,state,direction,index,synthetic:false,sha256};
 }return validator({...a,frames});});}
 return Object.freeze({get,header:id=>headers.get(id),*values(){for(const id of headers.keys())yield get(id);},size:headers.size,decodedCount:()=>decoded.entries.size,residency:()=>decoded.stats(),protect:ids=>decoded.protect(ids),clearDecoded:()=>decoded.reset()});
}
