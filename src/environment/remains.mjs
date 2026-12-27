import {position,rotation} from './spatial.mjs';
export const forms={courier:[58,1.82,.78,'Fallen courier'],hound:[16,1.32,.79,'Marsh hound'],warden:[84,2,.92,'Gate warden'],player:[65,1.85,.82,'Your former body']};
export const store=id=>'store:wo:corpse:'+id;
export class Remains{
 rows=new Map();fallen=new Map();
 constructor(hour,data){
  this.hour=hour;
  if(data===undefined)return;
  if(data?.version!==1||!Array.isArray(data.rows)||data.rows.length>1024)throw Error('Invalid remains');
  for(const r of data.rows)this.add(r.id,r.form,r.p,r.yaw,r.born);
 }
 add(id,form,p,yaw,born){
  if(!Object.hasOwn(forms,form)||typeof id!=='string'||!/^life[1-9]\d*$/.test(id)||this.rows.has(id)||!Number.isFinite(born)||born>this.hour||this.rows.size>=1024)throw Error('Invalid death record');
  this.rows.set(id,{id,form,p:position(p),yaw:rotation([yaw,0,0])[0],born});
 }
 save(){return {version:1,poses:Object.fromEntries([...this.fallen].map(([id,r])=>[id,{p:[...r.p],yaw:r.yaw}])),rows:[...this.rows.values()].map(r=>({...r,p:[...r.p]}))}}
 *records(weight){
  for(const {id,form,p,yaw,born} of this.rows.values()){
   const age=this.hour-born,[kg,w,h,name]=forms[form],contentsKg=weight(store(id))/1000;
   const stage=age>=168?'Bones':age>=48?'Weathered':'Fresh';
   yield {source:id,template:form,name,map:'island',location:'ground',position:p,rotation:rotation([yaw,0,0]),mode:'horizontal',size:[w,h],
    quantity:1,material:stage==='Bones'?'mixed':'leather',stage,contentsKg,capacityKg:90,
    massKg:contentsKg+kg*(stage==='Bones'?.18:stage==='Fresh'?1:.7),
    sprite:stage==='Bones'?'meBones':form==='hound'?'meHound':stage==='Weathered'?'meFaded':form==='warden'?'meWarden':'meCourier',
    actions:['inspect','search','grab']};
  }
 }
}
