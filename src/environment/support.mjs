// Stored inventories use integer grams. Split loads in floating point only at contacts.
import {Casework} from "./furniture.mjs";
const cabinets=Object.fromEntries(Casework.ids.map(id=>[id,Casework.build(id).capacity*1000]).filter(([,grams])=>grams));
export const capacities=Object.freeze({...cabinets,chest:60000,barrel:90000});
export function storeId(id){return 'store:'+id}
const bins=new Map(Casework.ids.map(id=>[id,Casework.build(id).compartments]).filter(([,v])=>v));
const grams=new Set([...Object.values(capacities),...[...bins.values()].flat().map(x=>x.kg*1000)]);
export function validCapacity(n){return grams.has(n)}
export function stores(template,id){
 const key=storeId(id),list=bins.get(template);
 return list?list.map(({label,kg},i)=>({label,kg,key:i?key+':bin'+i:key})):[{key,kg:capacities[template]/1000}];
}
export function checkStores(scene,st,bodies){
 const rows=new Map();
 for(const o of scene.values())if(Object.hasOwn(capacities,o.template))for(const bin of stores(o.template,'wo:prop:'+o.source))rows.set(bin.key,bin.kg*1000);
 for(const id of bodies?.rows.keys()||[]){
  const k='store:wo:corpse:'+id;
  if(st.inventories[k]?.context!=='world07')throw Error('Missing belongings');
  rows.set(k,90000);
 }
 for(const [id,v] of Object.entries(st.inventories)){
  if(v.context!=='world07')continue;
  if(!rows.has(id)||v.capacity!==rows.get(id))throw Error('Missing or mismatched world container');
 }
}
import {furniture} from './furniture.mjs';
export function canBear(o){
 if(o.acVehicle)return true;
 if(o.kind==='works')return ['lift','landing'].includes(o.template);
 if(furniture(o))return true;
 return o.kind==='prop'?['table','barrel','chest','book'].includes(o.template):
  o.kind==='item'&&(['MX-I090','MX-I092'].includes(o.template)||o.mode==='horizontal');
}
// A wide base can bridge independent supports. Use the centre when available,
// otherwise require contact on opposing sides. Preserve continuous ramp grades.
export function bearing(b,p,depth,probe){
 if(b.footPoints?.length===3){
  const feet=b.footPoints.map(([x,z])=>probe([p[0]+x,p[1],p[2]+z],depth,b.id)).filter(h=>h?.normal[1]>.08);
  if(!feet.length)return null;
  const highest=feet.sort((a,b)=>b.position[1]-a.position[1])[0];
  return {...highest,contacts:[...new Set(feet.filter(h=>highest.position[1]-h.position[1]<.003).map(h=>h.objectId??null))]};
 }
 const center=probe(p,depth,b.id);
 if(!b.radius||Math.min(...b.radius)<.11||center?.normal[1]<.9999)return center;
 const hits=[];
 const cos=Math.cos(b.yaw||0),sin=Math.sin(b.yaw||0);
 const [rx,rz]=b.footprint||b.radius;
 for(const i of [-1,1])for(const j of [-1,1]){
  const dx=i*rx*.65,dz=j*rz*.65;
  const h=probe([p[0]+dx*cos+dz*sin,p[1],p[2]-dx*sin+dz*cos],depth,b.id);
  if(h?.normal[1]>.9999)hits.push({i,j,h});
 }
 if(center)hits.push({i:0,j:0,h:center});
 hits.sort((a,b)=>b.h.position[1]-a.h.position[1]);
 for(const {h} of hits){
  const group=hits.filter(t=>Math.abs(t.h.position[1]-h.position[1])<.003);
  if(!group.some(a=>group.some(c=>a.i===-c.i&&a.j===-c.j)))continue;
  const contacts=[...new Set(group.map(a=>a.h.objectId??null))];
  return {...h,contacts};
 }
 return center;
}
export function loads(bodies){
 const out=new Map();
 for(const b of bodies){
  if(out.has(b.id)||!Number.isFinite(b.massKg)||b.massKg<0)throw Error('Invalid body mass or identity');
  const contacts=[...new Set(b.contacts??(b.support?[b.support]:[]))];
  out.set(b.id,{id:b.id,ownKg:b.massKg,contentsKg:b.contentsKg||0,aboveKg:0,contacts,children:[],pending:0});
 }
 for(const id of ['wo:works:lift','wo:works:landing'])if([...out.values()].some(r=>r.contacts.includes(id)))out.set(id,{id,ownKg:0,aboveKg:0,contacts:[],children:[],pending:0});
 for(const a of out.values())for(const id of a.contacts){
  if(id===null)continue;
  const parent=out.get(id);if(!parent)throw Error('Unknown support');
  parent.children.push(a.id);parent.pending++;
 }
 const queue=[...out.values()].filter(a=>!a.pending);
 for(let i=0;i<queue.length;i++){
  const a=queue[i];
  a.totalKg=a.ownKg+a.aboveKg;
  a.shareKg=a.contacts.length?a.totalKg/a.contacts.length:0;
  a.groundKg=a.contacts.includes(null)?a.shareKg:0;
  a.forceN=a.contacts.length?a.totalKg*9.81:0;
  for(const id of a.contacts){
   if(id===null)continue;
   const parent=out.get(id);parent.aboveKg+=a.shareKg;
   if(!--parent.pending)queue.push(parent);
  }
 }
 if(queue.length!==out.size)throw Error('Cyclic support chain');
 return out;
}
