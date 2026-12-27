import * as Textiles from './textiles.mjs';
import * as Lamps from './light-art.mjs';
// MD01. Native scenery owns identity and state. Recipes run only at construction.
import {props,Scenery} from './objects.mjs';
import {portable} from './scenery.mjs';
import {designs,placement,world} from './furniture.mjs';

function freeze(value){
 if(value && typeof value==='object'){
  Object.values(value).forEach(freeze);
  Object.freeze(value);
 }
 return value;
}
const modes={...Object.fromEntries(Object.values(Textiles.designs).map(d=>[d.id,d.mode])),...Object.fromEntries(Object.values(Lamps.designs).map(d=>[d.id,d.mode])),folio1:'fixed',folio2:'fixed',folio3:'fixed',...Object.fromEntries(Object.keys(designs).map(id=>[id,'fixed'])),barrel:'mesh',reed:'cross',shelf:'fixed',bench:'fixed',stand:'fixed',
 table:'composite',book:'horizontal',lantern:'animated',chest:'directional'};
const bounds={...Object.fromEntries([...Object.values(Textiles.Ware.designs),...Object.values(Textiles.Vessels.designs),...Object.values(Textiles.Food.designs),...Object.values(Textiles.Scribe.designs),...Object.values(Textiles.Effects.designs),...Object.values(Textiles.Music.designs),...Object.values(Textiles.Smith.designs),...Object.values(Textiles.Craft.designs),...Object.values(Textiles.Lab.designs),...Object.values(Textiles.Inn.designs),...Object.values(Textiles.Market.designs),...Object.values(Textiles.Field.designs),...Object.values(Textiles.Jail.designs),...Object.values(Textiles.Crypt.designs),...Object.values(Textiles.Temple.designs),...Object.values(Textiles.Fort.designs),...Object.values(Textiles.Loot.designs),...Object.values(Textiles.Ruin.designs),...Object.values(Textiles.Camp.designs),...Object.values(Textiles.Arcane.designs),...Object.values(Textiles.Charnel.designs),...Object.values(Textiles.Machine.designs),...Object.values(Textiles.Botany.designs)].map(d=>[d.id,[d.r,d.r,d.h]])),...Object.fromEntries(Object.values(Lamps.designs).filter(d=>d.portable).map(d=>[d.id,[d.r,d.r,d.h]])),folio1:[.066,.112,.24],folio2:[.066,.112,.22],folio3:[.066,.112,.23],book:[.21,.17,.045],lantern:[.115,.115,.38],reed:[.21,.21,.55]};
export const assets=freeze(Object.fromEntries(Object.entries(modes).map(([key,mode])=>{
 const id='md.'+key;
 return [id,{id,...props[key],mode,item:portable[key]??null,bounds:bounds[key]??null,
  surfaces:designs[key]?.surfaces.map(({label,width,depth,y,slots,radius,z})=>({label,width,depth,y,slots,...(z!==undefined?{z}:{}),...(radius?{radius}:{})}))??[]}];
})));
export const channels=freeze(['primary','secondary','trim','metal','fabric','accent','emissive']);
function check(ok,message){if(!ok)throw Error('MD01: '+message)}
const name=x=>typeof x==='string'&&/^[a-z][a-z0-9.-]{0,63}$/.test(x);
function asset(id){
 check(name(id)&&Object.hasOwn(assets,id),'unknown asset '+id);
 return assets[id];
}
// One random stream per named decision. Adding a slot cannot reroll its neighbours.
function roll(key){
 let x=2166136261;
 for(const c of key)x=Math.imul(x^c.charCodeAt(0),16777619);
 x=Math.imul(x^(x>>>16),0x7feb352d);
 x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
// Coordinates are in metres in the fixture's local frame. The registry repeats
// these checks for imported recipes instead of trusting the workshop preview.
function fits(root,board,x,z,id,placed){
 const s=root.surfaces[board],t=Textiles.designs[id.slice(3)];
 if(!s||!t?.tableware||!Number.isFinite(x)||!Number.isFinite(z))return false;
 const r=Math.max(t.r,t.w/2),y=s.y,h=t.h;
 if(Math.abs(x)+r+.012>s.width/2||Math.abs(z-(s.z??0))+r+.012>s.depth/2)return false;
 if(s.radius&&Math.hypot(x,z)+r+.012>s.radius)return false;
 let supported=false;
 for(const {box:[type,X,Y,Z,W,H,D]} of designs[root.template].parts){
  const dx=Math.abs(x-X),dz=Math.abs(z-Z),round=type==='cylinder';
  if(Math.abs(Y+H/2-y)<.002){
   if(round?Math.hypot(dx,dz)+r<=W:dx+r<=W/2+.001&&dz+r<=D/2+.001)supported=true
  }else if(Y+H/2>y+.002&&Y-H/2<y+h+.014&&
   (round?Math.hypot(dx,dz)<W+r+.01:dx<W/2+r+.01&&dz<D/2+r+.01))return false
 }
 if(!supported)return false;
 for(const p of placed){
  if(y>=p.y+p.h+.01||p.y>=y+h+.01)continue;
  if(Math.hypot(x-p.x,z-p.z)<r+p.r+.023)return false
 }
 return {x,y,z,r,h}
}
export function scatter(rootId,menu,seed,pattern,density,boardIndex,clear){
 const root=asset(rootId),out=[],placed=[];
 for(const [board,s] of root.surfaces.entries()){
  if(boardIndex>=0&&board!==boardIndex)continue;
  const prefix=rootId+'/'+seed+'/'+board+'/';
  const target=Math.min(18,Math.max(1,Math.round(s.width*s.depth*[2,5,10][density]*(s.radius?.78:1))));
  const rand=(a,b)=>roll(prefix+a+'/'+b);
  const cx=.24+.52*rand('cluster',0),cz=.28+.44*rand('cluster',1);
  for(let j=0;j<target&&out.length<48;j++){
   const start=Math.floor(rand(j,'asset')*menu.length);
   let best=null;
   for(let k=0;k<44;k++){
    const code=menu[(start+Math.floor(k/11))%menu.length];
    const id='md.'+code+'-'+(k%11>=8?0:1),t=Textiles.designs[id.slice(3)];
    if(!t)continue;
    const r=Math.max(t.r,t.w/2),w=s.width-2*r-.03,d=s.depth-2*r-.03;
    if(w<0||d<0)continue;
    let u=rand(j,k*2),v=rand(j,k*2+1);
    if(pattern===1&&k%11<8){u=cx+(u-.5)*.53;v=cz+(v-.5)*.66}
    if(pattern===2){const cols=Math.max(1,Math.ceil(Math.sqrt(target*s.width/s.depth))),rows=Math.ceil(target/cols);
     const cell=(j+k)%(cols*rows);u=(cell%cols+.5)/cols;v=(Math.floor(cell/cols)+.5)/rows}
    if(pattern===3)v*=.36;
    if(pattern===4){const a=(j+rand('phase',0)+k*.381966)*Math.PI*2/target;u=.5+.48*Math.cos(a);v=.5+.48*Math.sin(a)}
    const x=Math.round((u-.5)*w*1000)/1000,z=Math.round(((s.z??0)+(v-.5)*d)*1000)/1000;
    if(clear===1&&z+r>(s.z??0)+s.depth*.15||clear===2&&Math.abs(x)<r+s.width*.14)continue;
    const p=fits(root,board,x,z,id,placed);
    if(!p)continue;
    const score=(k%11<8?2:0)-Math.floor(k/11)*3+(pattern===0?Math.min(1,...placed.filter(q=>q.y===s.y).map(q=>Math.hypot(q.x-x,q.z-z))):0);
    if(!best||score>best.score)best={p,id,score};
    if(pattern!==0||k>=7)break
   }
   if(!best)continue;
   const {p,id}=best;
   placed.push(p);
   out.push({board,slot:j,key:'free.'+board+'.'+j,at:[p.x,p.z],chance:1,pool:[[id,1]]})
  }
 }
 return out
}
export function registry(definitions){
 const out=Object.create(null);
 for(const r of structuredClone(definitions)){
  check(name(r.id)&&!Object.hasOwn(out,r.id)&&r.version===1,'duplicate or invalid recipe');
  const root=asset(r.root),seen=new Set(),used=new Set();
  check(Array.isArray(r.slots),'missing slots');
  const placed=[],free=r.slots.some(s=>s.at!==undefined);
  if(free)check(r.slots.length<=48,'too many loose props');
  for(const s of r.slots){
   const surface=root.surfaces[s.board],cell=s.board+'/'+s.slot;
   check(name(s.key)&&!seen.has(s.key)&&!used.has(cell),'duplicate key or position');
   seen.add(s.key);used.add(cell);
   check(Number.isInteger(s.board)&&surface&&Number.isInteger(s.slot)&&s.slot>=0&&s.slot<(free?18:surface.slots),'bad socket');
   check(Number.isFinite(s.chance)&&s.chance>=0&&s.chance<=1&&Array.isArray(s.pool)&&s.pool.length,'invalid distribution');
   let sum=0;
   for(const [id,weight] of s.pool){
    const b=asset(id).bounds;
    check(b&&Number.isSafeInteger(weight)&&weight>0&&Number.isSafeInteger(sum+=weight),'bad child or weight');
    if(free){
     check(Array.isArray(s.at)&&s.at.length===2&&s.pool.length===1,'invalid free placement');
     const hit=fits(root,s.board,s.at[0],s.at[1],id,placed);
     check(hit,'unsupported or obstructed placement');placed.push(hit);continue
    }
    check(b[0]*2<=surface.width/surface.slots&&b[1]*2+.04<=surface.depth,'slot too small');
    placement({kind:'prop',template:root.template,position:[0,0,0],rotation:[0,0,0]},
     designs[root.template].surfaces[s.board],s.slot,{low:0,high:b[2],radius:b.slice(0,2)});
   }
  }
  out[r.id]=r;
 }
 return freeze(out);
}
const slot=(key,board,index,item,chance=1)=>({key,board,slot:index,chance,
 pool:typeof item==='string'?[['md.'+item,1]]:item});
const supplies=[['md.book',4],['md.lantern',1],['md.reed',2]];
export const recipes=registry([
 {id:'scholar',version:1,root:'md.shelf',slots:[
  slot('sample',0,2,'reed'),slot('lamp',1,0,'lantern'),slot('ledger',2,2,'book'),
  slot('archive',0,0,'book',.7),slot('collection',2,0,supplies,.85),slot('crown',3,1,'reed',.45)]},
 {id:'herbalist',version:1,root:'md.bench',slots:[
  slot('notes',1,0,'book'),slot('cutting',1,2,'reed'),slot('stock',0,0,supplies,.8),
  slot('reserve',0,1,'book',.55)]},
 {id:'watch',version:1,root:'md.stand',slots:[slot('beacon',0,0,'lantern')]},
 {id:'crypt',version:1,root:'md.bench',slots:[
  slot('vigil',1,1,'lantern'),slot('record',0,1,'book',.65),slot('offering',1,0,supplies,.9)]}
]);
export function plan(seed,{id,key,position,yaw=0},catalog=recipes){
 check(Number.isSafeInteger(seed)&&seed>0&&name(id)&&Object.hasOwn(catalog,id)&&name(key),'bad identity');
 check(Array.isArray(position)&&position.length===3&&position.every(Number.isFinite)&&Number.isFinite(yaw),'bad transform');
 const r=catalog[id],root=asset(r.root);
 const base={kind:'prop',template:root.template,position:[...position],rotation:[yaw,0,0]};
 const rows=[{asset:r.root,position:base.position,yaw,socket:null}];
 for(const s of r.slots){
  const prefix=[seed,key,id,r.version,s.key].join('/');
  if(roll(prefix+'/include')>=s.chance)continue;
  let n=roll(prefix+'/pick')*s.pool.reduce((a,p)=>a+p[1],0);
  const [child]=s.pool.find(([,w])=>(n-=w)<0);
  const [x,z,high]=asset(child).bounds;
  const p=s.at?world(base,s.at[0],root.surfaces[s.board].y+.004,s.at[1]):placement(base,designs[root.template].surfaces[s.board],s.slot,
   {low:0,high,radius:[x,z]});
  rows.push({asset:child,position:p,yaw,socket:s.key});
 }
 return freeze({id,key,version:r.version,seed,rows});
}
// The caller allocates clear anchors and persists the populated scene once.
export function populate(original,requests,catalog=recipes){
 const scene=new Scenery(original.seed,original.save()),keys=new Set();
 for(const request of requests){
  const group=plan(scene.seed,request,catalog);
  check(!keys.has(group.key),'duplicate instance');
  keys.add(group.key);
  for(const row of group.rows){
   const a=asset(row.asset),o=scene.spawn(a.template,...row.position);
   scene.transform(o.seq,o.position,[row.yaw,0,0],a.mode);
  }
 }
 return scene;
}
export const gallery=freeze([
 {id:'scholar',key:'gallery.east',textures:{$root:6,ledger:68},style:{$root:{primary:24,trim:243,accent:446},ledger:{fabric:636}},position:[1212.5,5,1200.5],yaw:-90},
 {id:'herbalist',key:'gallery.south',weather:{$root:{wear:3,dirt:2,cracks:1},notes:{dirt:1}},textures:{$root:212,notes:86},style:{$root:{primary:65,trim:533},notes:{fabric:325}},position:[1211.1,5,1202.72],yaw:180},
 {id:'watch',key:'gallery.north',weather:{$root:{finish:3},beacon:{rust:3}},textures:{$root:38,beacon:48},style:{$root:{primary:1153,trim:446},beacon:{metal:226,emissive:1316}},position:[1211.6,5,1198.64],yaw:-90}
]);
