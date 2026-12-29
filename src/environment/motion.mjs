import {objectLimits} from './spatial.mjs';
import {displacement,immerse} from './buoyancy.mjs';
// Translational simulation. Coordinates are metres, velocity is m/s. Positive Y is up.
import {bearing,loads} from './support.mjs';
import {resolve} from './materials.mjs';
import {primitives} from './collision.mjs';
const step=1/60,G=9.81,eps=1e-6;
const rest=()=>[0,0,0];
const len=v=>Math.hypot(...v);
const velocity=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=40);
export function movingKey(o){return o.kind==='item'?o.holder:o.id}
export function body(o){
 const parts=primitives(o),p=o.position;
 const low=Math.min(0,Math.min(...parts.map(q=>q.lo[1]))-p[1]),high=Math.max(...parts.map(q=>q.hi[1]))-p[1];
 const radius=[0,2].map(i=>Math.max(...parts.map(q=>Math.max(q.hi[i]-p[i],p[i]-q.lo[i]))));
 const footPoints=o.template?.startsWith('turn1-')?parts.filter(q=>Math.abs(q.lo[1]-p[1])<1e-7).map(q=>[q.center[0]-p[0],q.center[2]-p[2]]):null;
 return {footPoints,volume:displacement(o),massKg:o.massKg??0,contentsKg:o.contentsKg??0,contacts:[],yaw:(o.rotation?.[0]||0)*Math.PI/180,footprint:o.template==="table"?[.92,.415]:[parts[0].half[0],parts[0].half[2]],key:movingKey(o),id:o.id,p:[...p],v:rest(),low,high,radius,material:o.material,mode:o.mode,
  stage:o.stage,template:o.template,rotation:String(o.rotation),state:'falling',quiet:0,support:null};
}
function wake(b){b.contacts=[];b.quiet=0;b.state='falling';b.support=null}
export function integrate(b,env,dt=step){
 if(b.state==='sleeping')return false;
 const before=[...b.p],p=b.p,v=b.v,[worldLo,worldHi]=objectLimits();
 immerse(b,env,dt);
 const foot=p[1]+b.low;
 const fall=Math.min(36,Math.max(0,-v[1])+G*dt)*dt;
 const hit=bearing(b,[p[0],foot+.045,p[2]],.05+fall,env.floor);
 const n=hit?.normal;
 let floor=hit&&n[1]>.08&&hit.position[1]<=foot+.045+eps?hit:null;
 const gap=floor?foot-floor.position[1]:Infinity;
 const grounded=gap<=.006&&v[1]<=.01&&!(b.fluid?.lift>1.001);
 let onFloor=false;
 if(grounded){
  p[1]=floor.position[1]-b.low;v[1]=0;
  const mu=Math.sqrt(resolve(b.material).friction*resolve(floor.material).friction);
  const slope=Math.hypot(n[0],n[2]),factor=G*n[1]*dt;
  if(slope>mu*n[1]||Math.hypot(v[0],v[2])>.02){
   v[0]+=factor*n[0];v[2]+=factor*n[2];
  }
  const speed=Math.hypot(v[0],v[2]),brake=mu*factor*(slope>eps?n[1]:1);
  const scale=speed>brake?(speed-brake)/speed:0;
  v[0]*=scale;v[2]*=scale;onFloor=true;
 }else{
  v[1]=Math.max(-36,v[1]-G*dt);
  if(v[1]<0&&gap<=-v[1]*dt+eps){
   p[1]=floor.position[1]-b.low;
   if(v[1]<-5)env.impact?.(b,-v[1],floor.objectId,floor);
   const bounce=Math.min(resolve(b.material).restitution,resolve(floor.material).restitution);
   v[1]=v[1]<-3&&n[1]>.99?-v[1]*bounce:0;
   if(v[1]<.45)v[1]=0;onFloor=v[1]===0;
  }else{
   if(v[1]>0){
    const up=env.wall([p[0],p[1]+b.high,p[2]],[0,1,0],v[1]*dt+.001,b.id);
    if(up){p[1]+=Math.max(0,up.distance-.001);v[1]=0}
   }
   p[1]+=v[1]*dt;
  }
 }
 for(const i of [0,2]){
  if(Math.abs(v[i])<eps)continue;
  const sign=Math.sign(v[i]),dir=rest();dir[i]=sign;
  const radius=b.radius[i/2],reach=radius+Math.abs(v[i])*dt;
  const origin=[...p];origin[1]+=(b.low+b.high)*.5;
  const side=env.wall(origin,dir,reach+.001,b.id);
  if(side&&Math.abs(side.normal[i])>.8&&side.normal[i]*sign<0){
   if(Math.abs(v[i])>5)env.impact?.(b,Math.abs(v[i]),side.objectId,side);
   p[i]+=sign*Math.max(0,side.distance-radius-.001);v[i]=0;
  }else p[i]+=v[i]*dt;
  if(p[i]<worldLo[i]||p[i]>worldHi[i]){p[i]=Math.max(worldLo[i],Math.min(worldHi[i],p[i]));v[i]=0}
 }
 if(onFloor&&(before[0]!==p[0]||before[2]!==p[2])){
  // Follow a continuous grade, but free-fall beyond the lip of a step.
  const reach=.012+Math.hypot(p[0]-before[0],p[2]-before[2])*1.15;
  const next=bearing(b,[p[0],p[1]+b.low+reach,p[2]],reach*2+.001,env.floor);
  if(next&&next.normal[1]>.08){floor=next;p[1]=next.position[1]-b.low}
  else onFloor=false;
 }
 if(p[1]<worldLo[1]||p[1]>worldHi[1]){p[1]=Math.max(worldLo[1],Math.min(worldHi[1],p[1]));v[1]=0;onFloor=p[1]===worldLo[1]}
 b.contacts=onFloor?(floor?.contacts??[floor?.objectId??null]):[];
 b.support=b.contacts.find(Boolean)??null;
 b.state=onFloor?(len(v)>.015?'sliding':'settling'):'falling';
 const afloat=!onFloor&&b.fluid&&Math.abs(b.fluid.lift-1)<.005;
 if(!onFloor&&b.fluid)b.state=b.fluid.ratio>1?'floating':'sinking';
 if((onFloor||afloat)&&len(v)<.015){
  b.quiet++;
  if(b.quiet>=24){b.state='sleeping';b.v=rest()}
 }else b.quiet=0;
 return p.some((x,i)=>Math.abs(x-before[i])>1e-10);
}
export class Motion{
 bodies=new Map(); dependents=new Map(); active=new Set(); accumulator=0; graded=false; trials=[]; elapsed=0;
 ledger=null;hits=0;builds=0;
 sync(records){
  this.ledger=null;
  const keep=new Set(),prior=new Map();
  for(const o of records){
   if(o.kind==='works'||o.kind==='sensor'||o.kind==='witness'||o.rooted||o.location!=='ground'||o.map!=='island'||(o.template==='reed'&&!o.independent))continue;
   const key=movingKey(o);
   if(keep.has(key)){const shared=this.bodies.get(key);shared.volume+=displacement(o);shared.massKg+=o.massKg??0;shared.contentsKg+=o.contentsKg??0;continue}
   keep.add(key);
   const prev=this.bodies.get(key);
   if(prev){prior.set(key,[prev.massKg,prev.volume]);prev.volume=displacement(o);prev.massKg=o.massKg??0;prev.contentsKg=o.contentsKg??0}
   if(prev&&prev.id===o.id&&prev.stage===o.stage&&prev.mode===o.mode&&prev.rotation===String(o.rotation)&&prev.p.every((v,i)=>Math.abs(v-o.position[i])<1e-8))continue;
   if(prev){this.disturb(prev.id);this.unlink(prev)}
   this.bodies.set(key,body(o));this.active.add(key);
  }
  for(const [key,[mass,volume]] of prior){
   const b=this.bodies.get(key);
   if(b?.fluid&&b.state==='sleeping'&&(b.massKg!==mass||b.volume!==volume))this.kick(key,rest());
  }
  for(const [key,b] of this.bodies)if(!keep.has(key)){
   this.unlink(b);this.bodies.delete(key);this.active.delete(key);this.disturb(b.id);
  }
 }
 loads(){
  if(this.ledger){this.hits++;return this.ledger}
  this.builds++;return this.ledger=loads(this.bodies.values());
 }
 unlink(b){
  this.ledger=null;
  for(const id of b.contacts){
   const set=this.dependents.get(id);
   if(set){set.delete(b.key);if(!set.size)this.dependents.delete(id)}
  }
 }
 disturb(id){
  const set=this.dependents.get(id);if(!set)return;
  this.dependents.delete(id);
  for(const k of set){const b=this.bodies.get(k);if(b){this.unlink(b);wake(b);this.active.add(k)}}
 }
 terrainChanged(region=null){
  for(const b of this.bodies.values())if(b.state==='sleeping'){
   if(region){
    const {lo,hi}=region,[x,y,z]=b.p,[rx,rz]=b.radius;
    if(x+rx<lo[0]||x-rx>hi[0]||z+rz<lo[2]||z-rz>hi[2]||y+b.high<lo[1]||y+b.low>hi[1])continue;
   }
   this.unlink(b);wake(b);this.active.add(b.key)
  }
 }
 kick(key,v){
  const b=this.bodies.get(key);
  if(!b||!velocity(v))throw Error('Invalid impulse');
  this.unlink(b);wake(b);b.v=[...v];b.phKick=(b.phKick??0)+1;b.phDormant=false;this.active.add(key);this.disturb(b.id);
 }
 advance(dt,env){
  if(!Number.isFinite(dt)||dt<0)throw Error('Invalid time');
  this.accumulator+=Math.min(dt,.2);
  while(this.accumulator+1e-10>=step){
   this.accumulator-=step;this.elapsed+=step;
   if(!this.active.size)continue;
   const batch=[...this.active];
   if(batch.length>1)batch.sort((a,b)=>this.bodies.get(a).p[1]-this.bodies.get(b).p[1]);
   for(const key of batch){
    const b=this.bodies.get(key);
    this.unlink(b);
    if(integrate(b,env)){
     env.move(b);this.disturb(b.id);
    }
    for(const id of b.contacts){
     if(!id)continue;
     if(!this.dependents.has(id))this.dependents.set(id,new Set());
     this.dependents.get(id).add(key);
    }
    if(b.state==='sleeping')this.active.delete(key);
   }
  }
 }
 save(){
  const quiet=[];
  for(const [key,b] of this.bodies)if(b.quiet)quiet.push([key,b.quiet]);
  return {version:2,accumulator:Math.max(0,this.accumulator),quiet,
   graded:this.graded,trials:this.trials.filter(k=>this.bodies.has(k)),
   velocities:[...new Set([...this.active,...[...this.bodies.values()].filter(b=>b.phDormant).map(b=>b.key)])].map(k=>[k,[...this.bodies.get(k).v]])};
 }
 restore(data){
  if(data===undefined)return;
  if(![1,2].includes(data?.version)||!Array.isArray(data.velocities)||!Array.isArray(data.trials)||data.trials.length>2||data.trials.some(k=>typeof k!=='string'||!k.startsWith('wo:prop:')))throw Error('Invalid motion state');
  const modern=data.version===2, time=modern?data.accumulator:0, quiet=modern?data.quiet:[];
  if(!Number.isFinite(time)||time<0||time>=step||!Array.isArray(quiet)||modern&&(new Set(data.trials).size!==data.trials.length||data.trials.some(k=>!this.bodies.has(k))))throw Error('Invalid motion clock or trials');
  for(const [rows,valid] of [[data.velocities,velocity],[quiet,q=>Number.isInteger(q)&&q>=1&&q<=24]]){
   const seen=new Set();
   for(const row of rows){
    if(!Array.isArray(row)||row.length!==2||!this.bodies.has(row[0])||seen.has(row[0])||!valid(row[1]))throw Error('Invalid motion entry');
    seen.add(row[0]);
   }
  }
  if(data.graded!==undefined&&typeof data.graded!=='boolean')throw Error('Invalid trial type');
  this.graded=data.graded===true;this.accumulator=time;this.trials=data.trials.filter(k=>this.bodies.has(k));
  for(const row of data.velocities)this.kick(...row);
  // Probe supports again before putting a restored body to sleep.
  for(const [key,q] of quiet)this.bodies.get(key).quiet=Math.min(q,23);
 }
}
