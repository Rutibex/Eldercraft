import {position,rotation} from './spatial.mjs';

// Botanical node IDs also key the existing inventory harvest ledger.
const beds=[22,11,19,10,23, 26,20,18,21,25, 24,15,16,17,31, 30,12,13,9,32, 28,27,14,8,29];
export const soil=hit=>!!hit&&!hit.objectId&&hit.normal[1]>.97&&['grass','dirt','clay'].includes(hit.material);
export function plantSize(n){
 const i=n.referenceId;
 if([14,27,28,29].includes(i))return [1.26,1.78,6.5];
 if([8,15,16,17,31,32].includes(i))return [1.02,1.08,3.25];
 if([12,13,18,30].includes(i))return [.8,.58,.7];
 return [.88,.96,1.05];
}
export function growth(n,h,st,root){
 const record=st.plantNodes?.[n.nodeId];
 const remaining=Math.max(0,(record?.readyAt??0)-(root.looseAt??h));
 const inSeason=n.seasons.includes(Math.floor((root.looseAt??h)/720)%4);
 const stage=remaining>0?(remaining>n.respawnHours/2?'Cut':'Growing'):inSeason?'Ready':'Dormant';
 const scale={Ready:1,Dormant:.69,Growing:.59,Cut:.32}[stage];
 return {stage,remaining,scale,ripe:root.looseAt===null&&stage==='Ready'};
}
export class Garden{
 rows=new Map();
 constructor(nodes,hour,data){
  this.hour=hour;
  for(const n of nodes){
   const i=beds.indexOf(n.referenceId);
   if(i<0||this.rows.has(n.nodeId))throw Error('Invalid garden species');
   this.rows.set(n.nodeId,{n,p:[1179+1.3*(i%5),5,1205.5+Math.floor(i/5)*2.5],yaw:18+(i*47)%140,looseAt:null});
  }
  if(data===undefined)return;
  if(data?.version!==1||!Array.isArray(data.rows)||data.rows.length!==this.rows.size)throw Error('Incomplete garden');
  const seen=new Set();
  for(const row of data.rows){
   if(!Array.isArray(row)||row.length!==4)throw Error('Invalid garden row');
   const [id,p,yaw,at]=row,root=this.rows.get(id);
   if(!root||seen.has(id)||!(at===null||Number.isSafeInteger(at)&&at>=0&&at<=hour))throw Error('Invalid plant history');
   seen.add(id);Object.assign(root,{p:position(p),yaw:rotation([yaw,0,0])[0],looseAt:at});
  }
 }
 save(){return {version:1,rows:[...this.rows].map(([id,r])=>[id,[...r.p],r.yaw,r.looseAt])}}
 uproot(id){
  const r=this.rows.get(id);
  if(!r||r.looseAt!==null)throw Error('Not rooted');
  r.looseAt=Math.floor(this.hour);
 }
 plant(id,st){
  const r=this.rows.get(id);
  if(!r||r.looseAt===null)throw Error('Already rooted');
  const record=st.plantNodes?.[id];
  if(record&&record.readyAt>r.looseAt)record.readyAt+=Math.floor(this.hour)-r.looseAt;
  r.looseAt=null;
 }
 *records(st){
  for(const [id,r] of this.rows){
   const n=r.n,g=growth(n,this.hour,st,r),[w,h,kg]=plantSize(n),rooted=r.looseAt===null;
   const size=Object.freeze([w*Math.sqrt(g.scale),h*g.scale]);
   yield {source:id,template:n.id,material:'grass',massKg:kg+(g.stage==='Ready'?n.quantity*n.weightGrams/1000:0),
    map:'island',location:'ground',name:n.displayName,quantity:1,rooted,stage:g.stage,remaining:g.remaining,
    sprite:'item:'+n.alias+'_node',size,position:r.p,rotation:rotation([r.yaw,0,0]),mode:'cross',
    actions:rooted?['inspect','uproot',...(g.ripe?['harvest']:[])]:['inspect','plant','grab']};
  }
 }
}
