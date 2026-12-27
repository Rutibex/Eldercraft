import {resolve} from './materials.mjs';
import {cell} from './fire.mjs';
export const ambient=18;
export function phase(r){
 const m=resolve(r.material);
 if(r.material==='ice'&&r.temp>=1)return 'melt';
 if(r.material==='water'&&r.temp<=-1)return 'freeze';
 if(m.flammability&&r.temp>=180-80*m.flammability&&!r.wet)return 'ignite';
 if(r.temp<=0&&r.wet)return 'frost';
 if(r.temp<=0)return 'cold';
 if(r.temp>=65)return 'hot';
 return r.wet?'wet':r.temp>25?'warm':'cool';
}
export class Thermal{
 rows=new Map();clock=0;
 constructor(data){
  if(data===undefined)return;
  if(data?.version!==1||!Array.isArray(data.rows)||data.rows.length>128)throw Error('Invalid thermal data');
  for(const row of data.rows){
   if(!Array.isArray(row)||row.length!==5)throw Error('Invalid thermal row');
   const [id,tag,material,temp,wet]=row;
   if(typeof id!=='string'||!(cell(id)||/^wo:[a-z][a-z0-9-]{0,23}:[\w.:-]{1,180}$/.test(id))||this.rows.has(id)||typeof tag!=='string'||tag.length>180||!Number.isFinite(temp)||temp< -100||temp>360||!Number.isFinite(wet)||wet<0||wet>1)throw Error('Invalid thermal state');
   resolve(material);this.rows.set(id,{id,tag,material,temp,wet});
  }
 }
 save(){return {version:1,rows:Array.from(this.rows.values(),r=>[r.id,r.tag,r.material,r.temp,r.wet])}}
 pulse(t,energy,water=false){
  const {id,tag,material}=t,m=resolve(material);
  let r=this.rows.get(id);
  if(!r&&this.rows.size>=128)return null;
  if(!r||r.tag!==tag||r.material!==material){
   r={id,tag,material,temp:material==='ice'?-8:ambient,wet:0};this.rows.set(id,r);
  }
  const before=r.temp;
  if(water){r.wet=1;r.temp=Math.min(12,r.temp)}
  r.temp=Math.max(-100,Math.min(360,r.temp+energy*(.56+m.thermal)));
  const shock=before>=85&&before-r.temp>=85&&m.family==='glass';
  return {r,action:shock?'crack':phase(r)};
 }
 advance(dt,io){
  this.clock+=Math.min(dt,.5);
  while(this.clock>=.2){
   this.clock-=.2;
   for(const [id,r] of this.rows){
    const t=io.get(id);
    if(!t||t.tag!==r.tag||t.material!==r.material){this.rows.delete(id);continue}
    const m=resolve(r.material),base=r.material==='ice'?-8:ambient;
    if(t.water){r.wet=1;r.temp+=(10-r.temp)*.35}
    else if(t.lit){r.temp=Math.min(360,r.temp+22);r.wet=0}
    else{
     r.temp+=(base-r.temp)*(.012+.055*m.thermal);
     if(r.temp>0)r.wet=Math.max(0,r.wet-(.017+Math.max(0,r.temp-30)*.001)/(1+m.absorption));
    }
    if(!r.wet&&Math.abs(r.temp-base)<.5)this.rows.delete(id);
    else io.react(t,r,phase(r));
   }
  }
 }
}
