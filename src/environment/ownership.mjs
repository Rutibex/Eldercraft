// Legal title follows the instance UID across changes of custody.
export const staff=[
 {id:'mara',name:'Mara · Jeweller',sprite:'trader',p:[1199.5,5,1185.5],forward:[0,1],range:8},
 {id:'orrin',name:'Orrin · Watch',sprite:'porter',p:[1203,5,1185.6],forward:[-.35,.94],range:10}
];
export const stock=[
 ['silverring',1201,1187.55,2],['amberamulet',1199.25,1187.55,3],['leatherboots',1201,1184.95,1]
];
export function sees(w,eye,ray){
 const from=[w.p[0],w.p[1]+1.42,w.p[2]],dx=eye[0]-from[0],dz=eye[2]-from[2];
 return Math.hypot(dx,dz,eye[1]-from[1])<=w.range&&
 dx*w.forward[0]+dz*w.forward[1]>=.42*Math.hypot(dx,dz)&&ray(from,eye,'wo:witness:'+w.id);
}
export class Titles{
 constructor(rows,allowEmpty=false){
  this.rows=new Map();
  for(const r of rows){
   if(typeof r.uid!=='string'||!r.uid||this.rows.has(r.uid)||!Number.isInteger(r.slot)||!stock[r.slot]||
      typeof r.taken!=='boolean'||!Number.isSafeInteger(r.fine)||r.fine<0||!Number.isSafeInteger(r.count)||r.count<0||
      !Array.isArray(r.seen)||r.seen.some(id=>!staff.some(w=>w.id===id)))throw Error('Invalid property record');
   this.rows.set(r.uid,structuredClone(r));
  }
  if(!(allowEmpty&&!rows.length)&&(new Set(rows.map(r=>r.slot)).size!==stock.length||rows.length!==stock.length))throw Error('Incomplete title records');
 }
 save(){return {version:1,rows:structuredClone([...this.rows.values()])}}
 get due(){return [...this.rows.values()].reduce((n,r)=>n+r.fine,0)}
 take(uid,eye,ray){
  const r=this.rows.get(uid);if(!r||r.taken)return;
  r.taken=true;r.count++;
  r.seen=staff.filter(w=>sees(w,eye,ray)).map(w=>w.id);
  if(r.seen.length)r.fine+=stock[r.slot][3];
  return r;
 }
 returnItem(uid){
  const r=this.rows.get(uid);
  if(!r?.taken)return false;
  r.taken=false;return true;
 }
 settle(gold){
  if(gold<this.due)return gold;
  gold-=this.due;for(const r of this.rows.values())r.fine=0;
  return gold;
 }
}
