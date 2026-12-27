import {positionValid} from './spatial.mjs';
import * as Textiles from './textiles.mjs';
import * as Lamps from './light-art.mjs';
import {designs} from './furniture.mjs';
import {basis} from './spatial.mjs';
export const portable=Object.freeze({...Object.fromEntries(Object.values(Lamps.designs).filter(d=>d.portable).map(d=>[d.id,d.n<8?'MX-I253':'MX-I248'])),folio1:'MX-B001',folio2:'MX-B002',folio3:'MX-B003',book:'MX-B001',lantern:'MX-I248',reed:'MX-I009'});
export function furnish(scene,table){
 const axes=basis(table.rotation||[0,0,0]);
 const rows=[];
 for(const [name,mode,x] of [['lantern','animated',-.61],['book','horizontal',.61]]){
  const p=table.position.map((v,i)=>v+x*axes[0][i]+.763*axes[1][i]);
  if(!positionValid(p))continue;
  const child=scene.spawn(name,...p);
  rows.push(scene.transform(child.seq,p,[table.rotation?.[0]||0,0,0],mode));
 }
 return rows;
}
// A missing version denotes the old renderer which painted accessories onto tables.
// A saved empty set is meaningful: a player may have cleared the whole court.
export class Dressing {
 dark=new Set();
 hung=new Set();
 weaves=new Map();
 loose=new Set();
 hearths=new Map();
 links=new Map();
 constructor(scene,data,st){
  if(data===undefined){
   for(const o of [...scene.values()])if(o.mode==='composite')furnish(scene,o);
   return;
  }
  if(data?.version!==1||!Array.isArray(data.dark)||!Array.isArray(data.links))throw Error('Invalid scenery state');
  const rows=new Map([...scene.values()].map(o=>[o.seq,o]));
  if(data.hearths!==undefined&&!Array.isArray(data.hearths))throw Error('Invalid hearths');
  for(const [seq,left] of data.hearths??[]){
   if(!designs[rows.get(seq)?.template]?.hearth||this.hearths.has(seq)||!Number.isFinite(left)||left<=0||left>120)throw Error('Invalid hearth fuel');
   this.hearths.set(seq,left);
  }
  for(const [n,v] of data.weaves??[]){
   const t=Textiles.designs[rows.get(n)?.template];
   if(!t||this.weaves.has(n))throw Error('Invalid weave');
   this.weaves.set(n,Textiles.check(t,v));
  }
  for(const n of data.loose??[]){
   if(Textiles.designs[rows.get(n)?.template]?.floor!==false||this.loose.has(n))throw Error('Invalid detached hanging');
   this.loose.add(n);
  }
  if(data.hung!==undefined&&!Array.isArray(data.hung))throw Error('Invalid hanging lights');
  for(const n of data.hung??[]){
   if(!Lamps.designs[rows.get(n)?.template]?.hanging||this.hung.has(n))throw Error('Invalid ceiling attachment');
   this.hung.add(n);
  }
  for(const n of data.dark){
   if((rows.get(n)?.template!=='lantern'&&!Lamps.designs[rows.get(n)?.template])||this.dark.has(n))throw Error('Invalid lantern');
   this.dark.add(n);
  }
  const next=scene.save().next,seen=new Set();
  for(const row of data.links){
   if(!Array.isArray(row)||row.length!==3)throw Error('Invalid scenery link');
   const [uid,seq,template]=row;
   if(typeof uid!=='string'||!Object.hasOwn(st.instances,uid)||!Number.isSafeInteger(seq)||seq<1||seq>=next||rows.has(seq)||seen.has(seq)||this.links.has(uid)||typeof template!=='string'||!Object.hasOwn(portable,template)||st.instances[uid].templateId!==portable[template])throw Error('Invalid scenery identity');
   seen.add(seq);this.link(uid,scene.seed,seq,template);
  }
 }
 link(uid,seed,seq,template){
  this.links.set(uid,{seq,template,source:seed.toString(16)+':'+seq.toString(36)});
 }
 itemId(uid){const ref=this.links.get(uid);return ref?'wo:prop:'+ref.source:'wo:item:'+uid}
 save(st){
  const links=[];
  for(const [uid,r] of this.links){
   if(Object.hasOwn(st.instances,uid))links.push([uid,r.seq,r.template]);
   else this.links.delete(uid);
  }
  return {version:1,dark:[...this.dark],...(this.weaves.size?{weaves:[...this.weaves]}:{}),...(this.loose.size?{loose:[...this.loose]}:{}),links,...(this.hung.size?{hung:[...this.hung]}:{}),...(this.hearths.size?{hearths:[...this.hearths]}:{})};
 }
}
