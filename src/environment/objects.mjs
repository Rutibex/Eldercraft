import * as Textiles from './textiles.mjs';
import * as Lamps from './light-art.mjs';
// Runtime projections never own inventory, position or loot. Identity belongs to the source.
import {designs} from './furniture.mjs';
import {position,positionValid,rotation,validMode} from './spatial.mjs';
const key=/^[a-zA-Z0-9_.:-]{1,180}$/;
export function identity(kind,source){
 if(!/^[a-z][a-z0-9-]{0,23}$/.test(kind)||typeof source!=='string'||!key.test(source))throw Error('Invalid object identity');
 return 'wo:'+kind+':'+source;
}
export class Registry{
 #objects=new Map(); #marks=new Set(); #sources=new Map();
 constructor(saved){
  if(saved===undefined)return;
  if(saved?.version!==1||!Array.isArray(saved.marked)||saved.marked.length>4096||Object.keys(saved).length!==2)throw Error('Invalid object registry');
  for(const id of saved.marked){
   if(typeof id!=='string'||this.#marks.has(id)||!/^wo:[a-z][a-z0-9-]*:[a-zA-Z0-9_.:-]+$/.test(id))throw Error('Invalid object mark');
   this.#marks.add(id);
  }
 }
 register(kind,read){
  if(this.#sources.has(kind)||typeof read!=='function')throw Error('Duplicate or invalid adapter');
  this.#sources.set(kind,read);return this;
 }
 refresh(world,strict=false){
  const next=new Map();
  for(const [kind,read] of this.#sources)for(const r of read(world)){
   const id=kind==='item'&&r.scenerySource?identity('prop',r.scenerySource):identity(kind,r.source);
   if(next.has(id)||!r.template||!r.location||!r.material||!Number.isFinite(r.massKg)||r.massKg<0||
    (r.position!=null&&(!Array.isArray(r.position)||r.position.length!==3||!r.position.every(Number.isFinite))))throw Error('Invalid object '+id);
   next.set(id,Object.freeze({...r,kind,id,marked:this.#marks.has(id),position:r.position?Object.freeze([...r.position]):null,actions:Object.freeze([...(r.actions||[])])}));
  }
  for(const id of this.#marks)if(!next.has(id)&&strict)throw Error('Unknown marked object');
  this.#marks=new Set([...this.#marks].filter(id=>next.has(id)));
  this.#objects=next;return this;
 }
 reposition(id,xyz,angles=undefined,mode=undefined){
  const o=this.#objects.get(id);if(!o)throw Error('Unknown moving object');
  const row=Object.freeze({...o,position:position(xyz),...(angles===undefined?{}:{rotation:rotation(angles)}),...(mode===undefined?{}:{mode})});this.#objects.set(id,row);return row;
 }
 list(){return [...this.#objects.values()]}
 get(id){return this.#objects.get(id)}
 toggle(id){
  const obj=this.get(id);if(!obj)throw Error('Missing object');
  if(!this.#marks.delete(id)){
   if(this.#marks.size>=4096)throw Error('Mark limit reached');
   this.#marks.add(id);
  }
  this.#objects.set(id,Object.freeze({...obj,marked:this.#marks.has(id)}));
 }
 save(){return {version:1,marked:[...this.#marks].sort()}}
}

// Non-inventory scenery uses its own monotonic sequence within a save lineage.
export const props=Object.freeze(Object.fromEntries([
 ...Object.values(Textiles.designs).map(d=>[d.id,d.material||'cloth',d.kg]),
 ...Object.values(Lamps.designs).map(d=>[d.id,d.n<8?'cloth':'brass',d.kg]),
 ...Object.entries(designs).map(([key,d])=>[key,d.machine?'brass':d.gate?'iron':d.stone?'masonry':['Mattresses','Bedding','Sacks'].includes(d.group)?'cloth':'oak',d.kg]),
 ['barrel','oak',12],['chest','timber',18],['table','planks',23],['lantern','brass',.85],['book','paper',.494],['folio1','paper',.494],['folio2','paper',.47],['folio3','paper',.458],['reed','grass',.25]
].map(([template,material,massKg])=>[template,Object.freeze({template,material,massKg})])));
export class Scenery {
 revision=0; #next=1; #rows=new Map();
 constructor(seed,saved){
  if(!Number.isSafeInteger(seed)||seed<1)throw Error('Invalid world seed');
  this.seed=seed;
  if(saved===undefined)return;
  if(![1,2,3].includes(saved?.version)||!Number.isSafeInteger(saved.next)||saved.next<1||!Array.isArray(saved.rows)||saved.rows.length>4096)throw Error('Invalid scenery');
  this.#next=saved.next;
  for(const row of saved.rows){
   if(!Array.isArray(row)||row.length!==(4+saved.version))this.invalid();
   this.insert(...row);
  }
 }
 invalid(){throw Error('Invalid scenery instance')}
 insert(seq,template,x,y,z,angles=null,mode=angles?"fixed":"billboard"){
  if(!Number.isSafeInteger(seq)||seq<1||seq>=this.#next||this.#rows.has(seq)||typeof template!=='string'||!Object.hasOwn(props,template)||
    !positionValid([x,y,z]))this.invalid();
  if(Object.hasOwn(designs,template)){mode='fixed';angles=[angles?.[0]||0,0,0]}
  const r=Object.freeze({...props[template],mode:validMode(mode,template),seq,source:this.seed.toString(16)+':'+seq.toString(36),rotation:angles===null?null:rotation(angles),position:position([x,y,z]),map:'island',location:'ground',name:template,quantity:1,actions:Object.freeze(['inspect','remove'])});
  this.#rows.set(seq,r);this.revision++;return r;
 }
 spawn(template,x,y,z){
  if(this.#rows.size>=4096||this.#next>=Number.MAX_SAFE_INTEGER)this.invalid();
  const n=this.#next++;try{return this.insert(n,template,x,y,z)}catch(e){this.#next--;throw e}
 }
 transform(seq,p,angles,mode=angles?"fixed":"billboard"){
  const old=this.#rows.get(seq);if(!old)throw Error('Unknown scenery');
  if(Object.hasOwn(designs,old.template)){mode='fixed';angles=[angles?.[0]||0,0,0]}
  const updated=Object.freeze({...old,mode:validMode(mode,old.template),position:position(p),rotation:angles===null?null:rotation(angles)});
  this.#rows.set(seq,updated);this.revision++;return updated;
 }
 lid31(seq){
  const old=this.#rows.get(seq),d=designs[old?.template];
  if(!d?.casket)throw Error('Unknown casket');
  const suffix=d.loot?'34-':'31-';
  const template=d.opened?old.template.replace('open'+suffix,suffix):old.template.replace(suffix,'open'+suffix);
  if(!designs[template]?.casket)throw Error('Missing lid partner');
  this.#rows.set(seq,Object.freeze({...old,...props[template],name:template}));
  this.revision++;
 }
 gate30(seq){
  const old=this.#rows.get(seq),d=designs[old?.template];
  if(!d?.gate)throw Error('Unknown gate');
  const suffix=d.fort?'33-':'30-';
  const template=d.opened?old.template.replace('open'+suffix,suffix):old.template.replace(suffix,'open'+suffix);
  if(!designs[template]?.gate)throw Error('Missing gate partner');
  this.#rows.set(seq,Object.freeze({...old,...props[template],name:template}));
  this.revision++;
 }
 remove(seq){if(!this.#rows.delete(seq))return false;this.revision++;return true}
 values(){return this.#rows.values()}
 save(){return {version:3,next:this.#next,rows:[...this.values()].map(o=>[o.seq,o.template,...o.position,o.rotation,o.mode])}}
}
