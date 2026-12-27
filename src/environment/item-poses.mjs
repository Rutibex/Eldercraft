import {rotation,validMode} from './spatial.mjs';
// Persist presentation only. Ownership, position and quantities stay in the inventory.
export class ItemPoses {
 rows=new Map();
 constructor(data,st){
  if(data===undefined)return;
  if(!Array.isArray(data)||data.length>Object.keys(st.instances).length)throw Error('Invalid item poses');
  for(const row of data){
   if(!Array.isArray(row)||row.length!==3||typeof row[0]!=='string'||!Object.hasOwn(st.instances,row[0])||this.rows.has(row[0]))throw Error('Invalid pose identity');
   this.set(...row);
  }
 }
 set(uid,mode,angles){
  this.rows.set(uid,{mode:validMode(mode,'item'),pose:angles===null?null:rotation(angles)});
 }
 get(uid){return this.rows.get(uid)??{mode:'billboard',pose:null}}
 transfer(before,after,cmd,result){
  const uid=cmd.uid,out=result.uid;
  if(!uid||!out||!Object.hasOwn(after.instances,out))return;
  const p=before.piles.find(v=>v.inventoryId===cmd.from);
  if(p&&['move','sell','split','drop'].includes(cmd.type)){
   this.set(out,p.mode??(p.pose?'fixed':'billboard'),p.pose??null);
  }else if(out!==uid&&this.rows.has(uid)&&['move','drop','split','buy','sell'].includes(cmd.type)){
   this.rows.set(out,this.rows.get(uid));
  }
 }
 save(st){
  const rows=[];
  for(const [uid,v] of this.rows){
   if(Object.hasOwn(st.instances,uid))rows.push([uid,v.mode,v.pose]);
   else this.rows.delete(uid);
  }
  return rows;
 }
}
