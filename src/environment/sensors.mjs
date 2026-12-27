import * as Deep from './dungeon.mjs';export {Deep};
import {Vault} from './vault.mjs';export {Vault};
import {Logic} from './logic.mjs';
// Flush switches measure the ground share of each support tree.
export const pads=[1219,1221.5,1224], z=1215.5,gateZ=1219;
const defaults=[10,18.25,60];
export class Circuit{
 constructor(data={version:1,limits:defaults,all:false,open:false}){
  if(data?.version!==1||typeof data.all!=='boolean'||typeof data.open!=='boolean'||!Array.isArray(data.limits)||data.limits.length!==3||!data.limits.every(x=>Number.isFinite(x)&&x>=.01&&x<=500))throw Error('Invalid plate circuit');
  this.logic=new Logic(data.logic);this.limits=data.limits.slice();this.all=data.all;this.open=data.open;
  this.active=pads.map(()=>false);this.kg=pads.map(()=>0);
  this.wait=data.wait===undefined?0:data.wait;
  if(!Number.isFinite(this.wait)||this.wait<0||this.wait>.25)throw Error('Invalid gate delay');
  this.deep=data.deep===undefined?null:new Deep.Pilgrimage(data.deep);
  this.vault=data.vault?new Vault(data.vault):null;
  this.blocked=false;
 }
 save(){return {...(this.deep?{deep:this.deep.save()}:{}),...(this.vault?{vault:this.vault.save()}:{}),version:1,logic:this.logic.save(),limits:this.limits.slice(),all:this.all,open:this.open,wait:this.wait}}
 sample(bodies,ledger,player,dt){
  const kg=pads.map(()=>0);
  let obstructed=false;
  function weigh([x,y,d],rx,rz,height,mass){
   if(Math.abs(x-pads[1])<=1.32+rx&&Math.abs(d-gateZ)<=.17+rz&&y<7.8&&y+height>5)obstructed=true;
   if(!mass||Math.abs(y-5)>.025||Math.abs(d-z)>.94+rz)return;
   const overlap=(a,b,r)=>Math.max(0,Math.min(a+r,b+.94)-Math.max(a-r,b-.94))/(2*r);
   const depth=overlap(d,z,rz);
   pads.forEach((px,i)=>kg[i]+=mass*depth*overlap(x,px,rx));
  }
  for(const b of bodies){
   const [x,y,d]=b.p;
   weigh([x,y+b.low,d],Math.max(.01,b.radius[0]),Math.max(.01,b.radius[1]),b.high-b.low,b.state==='held'?0:ledger.get(b.id)?.groundKg);
  }
  if(player)weigh(player.feet,.23,.23,1.8,player.grounded?player.kg:0);
  this.kg=kg.map(n=>Math.round(n*1000)/1000);
  const states=this.kg.map((m,i)=>m>=this.limits[i]);
  let changed=states.some((a,i)=>a!==this.active[i]);
  this.active=states;
  if(this.logic.tick(dt))changed=true;
  const signal=this.logic.output(this.all?states.every(Boolean):states.some(Boolean));
  this.wait=signal ? .25 : Math.max(0,this.wait-dt);
  this.blocked=this.open&&!signal&&obstructed;
  const open=signal||this.wait>0||this.blocked;
  if(open!==this.open){changed=true;this.open=open}
  return changed;
 }
 *records(){
  const base={map:'island',location:'ground',quantity:1,massKg:0,material:'brass',actions:['inspect'],rotation:[0,0,0]};
  yield* this.logic.records(base);
  if(this.deep)yield* this.deep.records(base);
  if(this.vault)yield* this.vault.records(base);
  for(const [i,x] of pads.entries())yield {...base,source:'pad'+i,name:'Plate '+'ABC'[i],template:'pad',position:[x,5,z],size:[1.88,1.88],mode:'horizontal',sprite:this.active[i]?'meOn':'meOff'};
  yield {...base,source:'gate',name:'Weigh gate',template:'gate',position:[pads[1],5,gateZ],size:[5.2,3.2],mode:'fixed',open:this.open,sprite:this.open?'meRaised':'meShut'};
 }
}
