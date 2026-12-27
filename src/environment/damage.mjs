import {resolve} from './materials.mjs';
// Salvage is ordinary catalogue stock. The mass budget excludes container contents.
const parts={masonry:['MX-ME45-stone',3200],cloth:['MX-I249',80],wood:['MX-I008',500],brass:['MX-I067',450],paper:['MX-I279',40],grass:['MX-I009',250]};
export function profile(o){
 if(!o||o.location!=='ground'||!(o.kind==='prop'||o.kind==='item'&&o.sceneryType))return null;
 const template=o.sceneryType||o.template;
 const material=({book:'paper',lantern:'brass',reed:'grass'})[template]||o.material;
 const m=resolve(material),part=parts[m.family==='wood'?'wood':material];
 if(!m.breakable||!part)return null;
 const kg=Math.max(.01,o.massKg-(o.contentsKg||0));
 const max=Math.round(6+Math.sqrt(kg)*6+m.hardness*.35+25*m.toughness);
 const count=Math.min(5,Math.floor(kg*1000/part[1]+1e-6));
 return {max,kg,material,toughness:m.toughness,part:part[0],count};
}
export function yieldCount(p,careful,remaining){
 if(!p.count)return 0;
 const usable=Math.ceil(p.count*remaining/p.max);
 return careful?usable:Math.floor(usable*.45);
}
export function impactDamage(p,speed,mass){
 if(!p||speed<5||mass<=0)return 0;
 return Math.round((speed*speed-24)*Math.min(1,mass/p.kg)*(.95-.55*p.toughness));
}
export class Damage{
 rows=new Map();
 constructor(data){
  if(data===undefined)return;
  if(data?.version!==1||!Array.isArray(data.rows)||data.rows.length>8192)throw Error('Invalid damage ledger');
  for(const [id,n] of data.rows){
   if(typeof id!=='string'||!/^wo:prop:[a-f0-9]+:[a-z0-9]+$/.test(id)||this.rows.has(id)||!Number.isSafeInteger(n)||n<=0||n>1000)throw Error('Invalid damage');
   this.rows.set(id,n);
  }
 }
 left(o,p=profile(o)){return Math.max(1,p.max-(this.rows.get(o.id)||0))}
 save(objects){return {version:1,rows:[...this.rows].filter(([id])=>objects.get(id))}}
}
