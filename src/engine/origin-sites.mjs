// ST02–ST07. One-shot, native world-edit starting districts. The result is a
// regular voxel edit delta, not a protected prefab or a separately loaded cell.
import {coordinateHash} from './imperial-terrain.mjs'
import {markersOf} from './aetherstone.mjs?v=BL09'
import {ORIGIN_PROVINCES} from './origin-catalogue.mjs'
const U=4294967296,clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const I={air:0,grass:1,dirt:2,gravel:4,granite:6,limestone:7,sandstone:8,brick:10,stone:11,plaster:12,timber:13,planks:14,flagstone:15,tile:16,slate:19,glass:20,wardstone:23,slab:25,water:6800}
const deepKinds=new Set(['dungeon','prison','mine','wreck','bunker','metro','sewer','tomb','supernatural','hive','quarry'])
const seaKinds=new Set(['ship','wreck','dock'])
const tag=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261)
export function selectOriginLocation(seed,province,def,graph,env){
 const P=ORIGIN_PROVINCES.find(p=>p.id===province);if(!P)throw Error('Unknown province');
 const all=graph?.nodes??[],nodes=all.filter(n=>n.province===province&&['capital','town','village'].includes(n.kind)),capital=nodes.find(n=>n.kind==='capital')??{x:P.x,z:P.z,name:P.capital,kind:'capital',province};
 const R=(n,k)=>coordinateHash(seed,n,tag(def.id)^tag(province),31000+k)/U,small=nodes.filter(n=>n.kind==='village'),n=def.capital?capital:seaKinds.has(def.site)&&small.length?small[Math.floor(R(0,2)*small.length)]:nodes.filter(n=>n.kind!=='capital').at(Math.floor(R(0,1)*Math.max(1,nodes.length-1)))??capital,near=seaKinds.has(def.site)?n: def.capital?capital:n;
 const radius=q=>graph?.districts?.towns?.find(t=>all[t.index]===q)?.radius??(q.kind==='capital'?92:q.kind==='town'?56:22),size=def.site==='cart'?54:deepKinds.has(def.site)?48:seaKinds.has(def.site)?31:20;
 const inner=radius(near)+size+10,attempts=[],sample=[[-size,0],[size,0],[0,-Math.min(10,size)],[0,Math.min(10,size)],[-8,-8],[8,8]];
 for(let i=0;i<200;i++){
  const theta=R(i+1,10)*Math.PI*2,r=inner+Math.floor(R(i+1,11)*(i<90?260:i<155?700:1700)),x=Math.floor(near.x+Math.cos(theta)*r),z=Math.floor(near.z+Math.sin(theta)*r);
  if(Math.max(Math.abs(x),Math.abs(z))>7700||env.heritage?.(x,z))continue;
  const q=env.info(x,z);if(!q||q.province!==province||q.height<2||q.height-q.water<.3||q.height>130)continue;
  if(all.some(a=>['capital','town','village'].includes(a.kind)&&Math.hypot(x-a.x,z-a.z)<radius(a)+size+5))continue;
  let h0=q.height,h1=q.height,wet=0,border=false;
  for(const [dx,dz] of sample){const h=env.info(x+dx,z+dz);if(!h||h.province!==province){border=true;break}h0=Math.min(h0,h.height);h1=Math.max(h1,h.height);if(h.water>h.height-.15)wet++}
  if(border)continue;
  if(!seaKinds.has(def.site)&&wet>0)continue;
  const relief=h1-h0;if(relief>15)continue;
  const score=relief*5+r*.025+(seaKinds.has(def.site)?(wet?0:35):0);
  attempts.push({x,z,y:Math.ceil(q.height),near:near.name,province,water:wet>0,score});if(relief<3&&(!seaKinds.has(def.site)||wet)&&attempts.length>=4)break;
 }
 // Always use a real sampled point in the requested province; never silently
 // teleport new characters to Malidor. A coastal scenario can use a local
 // river/canal if the chosen province has no convenient natural shoreline.
 attempts.sort((a,b)=>a.score-b.score);
 for(const p of attempts.slice(0,24)){if(env.blocked?.(p.x,p.z,size))continue;return p}
 if(attempts.length){const p=attempts[0];return p;}
 // Broad native province search for difficult seeds at mountain/coastal edges.
 for(let i=0;i<720;i++){
  const a=R(i+230,50)*Math.PI*2,r=150+R(i+230,51)*1800,x=Math.floor(capital.x+Math.cos(a)*r),z=Math.floor(capital.z+Math.sin(a)*r),q=env.info(x,z);
  if(!q||q.province!==province||q.height<1||q.height-q.water<.1||q.height>170||env.heritage?.(x,z)||all.some(n=>Math.hypot(x-n.x,z-n.z)<radius(n)+size))continue;return {x,z,y:Math.ceil(q.height),near:capital.name,province,water:false,score:100}
 }
 throw Error('No dry start site in '+P.name+' for this seed. Choose another seed.')
}
class Builder{
 constructor(loc,def,env){this.loc=loc;this.def=def;this.env=env;this.o=[loc.x,loc.y,loc.z];this.rows=new Map();this.devices=[];this.markers=new Set();this.props=[];this.monsters=[];this.npcs=[];this.spawn=null;this.entry=null;this.intro=null;this.cache=[];this.wall=loc.province==='rustlands'?I.brick:loc.province==='ironspine'||loc.province==='pale'?I.granite:loc.province==='amber'?I.sandstone:I.stone;this.floor=I.flagstone;}
 p(x,y,z){return [this.o[0]+x,this.o[1]+y,this.o[2]+z]}
 cell(x,y,z,id){const p=this.p(x,y,z);this.rows.set(p.join(),[...p,id]);}
 box(x,y,z,w,h,d,id){for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)for(let c=z;c<z+d;c++)this.cell(a,b,c,id)}
 pad(x,z,w,d,y=0,id=this.floor){
  for(let X=x;X<x+w;X++)for(let Z=z;Z<z+d;Z++){const p=this.p(X,y,Z),n=this.env.height?.(p[0],p[2])??p[1],lo=Math.max(-18,Math.floor(n)-this.o[1]-1);
   for(let Y=Math.min(lo,y-1);Y<y;Y++)this.cell(X,Y,Z,id);for(let Y=y;Y<=Math.min(y+6,Math.max(y+2,Math.ceil(n)-this.o[1]+2));Y++)this.cell(X,Y,Z,0)}
 }
 room(x,y,z,w,d,h=4,wall=this.wall,floor=this.floor,roof=true){
  this.box(x,y-1,z,w,1,d,floor);this.box(x,y,z,w,h,d,0);
  for(let a=x;a<x+w;a++)for(let b=z;b<z+d;b++){if(a===x||a===x+w-1||b===z||b===z+d-1)this.box(a,y,b,1,h,1,wall)}
  if(roof)this.box(x,y+h,z,w,1,d,wall);
 }
 house(x,z,w,d,h=4,wall=I.plaster,style='gable'){
  this.pad(x-1,z-1,w+2,d+2);this.room(x,0,z,w,d,h,wall,I.planks,false);
  for(const a of [x,x+w-1])for(const b of [z,z+d-1])this.box(a,0,b,1,h,1,I.timber);
  for(let a=x+2;a<x+w-1;a+=4){this.box(a,2,z,2,1,1,I.glass);this.box(a,2,z+d-1,2,1,1,I.glass)}
  for(const b of [z+2,z+d-3]){this.cell(x,2,b,I.glass);this.cell(x+w-1,2,b,I.glass)}
  for(let i=0;i<=Math.floor(w/2);i++){const W=w+2-i*2;if(W<=0)break;this.box(x-1+i,h+i,z-1,W,1,d+2,style==='industrial'?I.slate:I.tile);if(i>0&&i<Math.floor(w/2)){this.box(x+i,h+i-1,z,w-2*i,1,1,wall);this.box(x+i,h+i-1,z+d-1,w-2*i,1,1,wall)}}
  this.box(x+Math.floor(w/2),0,z,1,2,1,0);this.device(x+Math.floor(w/2),0,z,'wooddoor',2,{control:'either'});return [x+Math.floor(w/2),0,z+2]
 }
 roomDoor(x,y,z,kind='wooddoor',dir=0,config={control:'either'}){this.box(x,y,z,1,2,1,0);this.device(x,y,z,kind,dir,config)}
 corridor(a,b,width=3,h=4){let x=a[0],z=a[2],points=[[x,z]];while(x!==b[0]){x+=Math.sign(b[0]-x);points.push([x,z])}while(z!==b[2]){z+=Math.sign(b[2]-z);points.push([x,z])}
  const r=Math.floor(width/2);for(let i=0;i<points.length;i++){const [X,Z]=points[i],yy=Math.floor((a[1]+(b[1]-a[1])*i/Math.max(1,points.length-1))*2+.001)/2,y=Math.floor(yy),half=yy!==y,prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)],slope=a[1]!==b[1],alongX=prev[0]!==next[0],alongZ=prev[1]!==next[1],w=slope&&alongX&&!alongZ?1:width,d=slope&&alongZ&&!alongX?1:width,x0=w===1?X:X-r,z0=d===1?Z:Z-r;
   this.box(x0,y-1,z0,w,1,d,this.floor);if(half)this.box(x0,y,z0,w,1,d,I.slab);this.box(x0,y+(half?1:0),z0,w,h,d,0);}
 }
 device(x,y,z,kind,dir=0,config={},lit=false){
  const p=this.p(x,y,z),r={p,kind,dir,mount:5,...config,value:lit?15:0},rows=markersOf(r);if(rows.some(q=>this.markers.has(q.slice(0,3).join())))return null;
  for(const q of rows){const k=q.slice(0,3).join();this.markers.add(k);this.rows.set(k,q)}
  this.devices.push({p,kind,dir,config,lit});return p;
 }
 lamp(x,y,z,tint=0){return this.device(x,y,z,'lantern',0,{tint},true)}
 sign(x,y,z,text,dir=2){return this.device(x,y,z,'sign',dir,{text:text.slice(0,60)})}
 chest(x,y,z,items=[],stock={}){const p=this.device(x,y,z,'storage');if(p)this.cache.push({p,items,stock});return p}
 note(x,y,z,title,text){this.props.push({p:this.p(x,y,z),title,text,item:'MX-B001'})}
 prop(x,y,z,item){this.props.push({p:this.p(x,y,z),item})}
 actor(x,y,z,n,name,dead=false){const p=this.p(x,y,z).map((a,i)=>i===1?a:a+.5);this.monsters.push({id:'origin:'+this.monsters.length,template:'MX-B'+String(n).padStart(3,'0'),p,name,hostile:!dead,dead,loot:[['MX-D-tonic',1]],gold:dead?0:4,leash:12})}
 npc(x,y,z,role,name){this.npcs.push({id:'origin:resident:'+this.npcs.length,p:this.p(x,y,z),role,name})}
 start(x,y,z,yaw=0){this.spawn=this.p(x+.5,y,z+.5);this.yaw=yaw;this.box(x-1,y-1,z-1,3,1,3,this.floor);this.box(x-1,y,z-1,3,3,3,0)}
 finish(){
  if(!this.spawn)throw Error('Origin lacks initial spawn');
  // The specific spawn clearing may have cut through a proposed fixture.
  // Remove interrupted marker sets atomically; never leave orphan parts.
  this.devices=this.devices.filter(d=>{const ms=markersOf({p:d.p,kind:d.kind,dir:d.dir,mount:5,...d.config,value:d.lit?15:0}),ok=ms.every(q=>this.rows.get(q.slice(0,3).join())?.[3]===q[3]);if(!ok)for(const q of ms){const k=q.slice(0,3).join();if(this.rows.get(k)?.[3]===q[3])this.rows.set(k,[...q.slice(0,3),0])}return ok});
  const valid=new Set(this.devices.map(d=>d.p.join()));this.cache=this.cache.filter(c=>valid.has(c.p.join()));
  const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];for(const q of this.rows.values())for(let i=0;i<3;i++){b[i]=Math.min(b[i],q[i]);b[i+3]=Math.max(b[i+3],q[i]+1)}
  // The scene is a physical edited site with no immortal regeneration.
  return {rows:[...this.rows.values()],devices:this.devices,caches:this.cache,props:this.props,spawn:this.spawn,yaw:this.yaw??0,entry:this.entry??this.spawn,box:b,intro:this.intro,monsters:this.monsters,npcs:this.npcs,name:this.def.name+' · '+this.loc.near,province:this.loc.province}
 }
}
const plainLoot=[['MX-D-knife',1],['MX-D-tonic',1],['MX-IT17-braided-bread',1]]
function camp(L,def){
 if(def.kit==='naked'){L.start(0,0,0,Math.PI/2);return}const forest=def.site==='forest',w=forest?9:7;L.pad(-7,-5,15,11);L.box(-w/2|0,0,-3,w,1,5,I.planks);
 for(const [x,z] of [[-3,-3],[3,-3],[-3,1],[3,1]])L.box(x,0,z,1,3,1,I.timber);
 L.box(-3,3,-3,7,1,5,I.planks);L.device(-2,1,-2,'bedroll',0);L.device(2,1,-2,'storage');L.device(-4,0,3,'cookingFire');L.lamp(2,1,0,0);L.sign(-5,0,4,def.name);
 if(def.risk>=3)L.actor(5,0,-3,1,'Scavenging rat');
 if(def.id==='kestrel')L.npc(4,0,2,'Scholar','The birdwatcher');
 L.start(0,0,3,Math.PI/2);
}
function cottage(L,def){
 const t=def.site,w=t==='estate'?19:t==='inn'?17:13,d=t==='estate'?15:11;
 L.house(-Math.floor(w/2),-Math.floor(d/2),w,d,t==='estate'?5:4,t==='forge'||t==='factory'?I.brick:I.plaster);
 L.device(-3,0,1,'bed',2);L.device(2,0,1,'table');L.device(3,0,3,'chair',3);L.lamp(-4,0,-3,0);L.lamp(4,0,2,1);L.chest(-4,0,3,def.risk<=2?[['MX-IT17-braided-bread',2]]:plainLoot);
 if(t==='library'||t==='academy'){L.device(-4,0,-3,'bookcase');L.device(3,0,-3,'bookcase');L.device(1,0,-2,'lectern');L.prop(-2,0,-2,'MX-IT08-21-1');L.npc(4,0,1,'Scholar','The local registrar')}
 if(t==='forge'||t==='factory'){L.device(-4,0,-2,'furnace');L.device(4,0,-2,'anvil');L.device(2,0,-3,'autocrafter');L.prop(-1,0,3,'MX-IT14-wrench')}
 if(t==='inn'){for(const x of [-4,4]){L.device(x,0,-2,'table');L.device(x,0,-3,'chair',2)}L.device(0,0,3,'cookingFire');L.prop(-2,0,2,'MX-IT17-ale');L.npc(4,0,1,'Innkeeper','The innkeeper')}
 if(t==='clinic'||t==='laboratory'){L.device(-4,0,-3,'table');L.device(4,0,-3,'bed',2);L.prop(-2,0,-2,'MX-IT14-medical-instrument-case');if(t==='laboratory'){L.device(0,0,-3,'source');L.device(1,0,-3,'lantern',0,{tint:4},true)}}
 if(t==='market'||t==='shop'||t==='estate'){L.device(-3,0,-3,'table');L.device(3,0,-3,'storage');L.prop(-1,0,-2,'MX-IT14-gold-coin')}
 if(t==='temple'){L.box(-2,0,2,5,1,2,I.stone);L.lamp(-2,1,3,4);L.lamp(2,1,3,4);L.prop(-1,0,1,'MX-I269')}
 L.sign(-3,0,-Math.floor(d/2)-1,def.name);L.start(0,0,0,Math.PI*1.5);
 if(def.risk>=3)L.actor(4,0,-1,def.site==='factory'?167:38,'Disturbed inhabitant')
}
function farm(L,def){
 L.house(-8,-6,10,10,4,I.planks);L.pad(3,-7,13,15,0,I.dirt);
 for(let x=4;x<=14;x++)for(let z=-6;z<=5;z++){L.cell(x,-1,z,6830);if(def.id==='mycoria-farm'&&x%3===1)L.cell(x,0,z,66060+(x+z+12)%3);}
 for(const x of [3,15])for(let z=-7;z<=7;z+=2)L.device(x,0,z,'fence');
 for(let x=4;x<15;x+=2)for(const z of [-7,7])L.device(x,0,z,'fence');
 L.device(-6,0,0,'bed',2);L.device(-3,0,0,'table');L.lamp(-5,0,-3);L.chest(-5,0,2,[['MX-IT17-cabbage-soup',2],['MX-IT17-braided-bread',2],['MX-UT07C2-cabbage-starter',8],['MX-UT07C1-wheat-seed',8]],{hoe:90});L.device(9,0,-5,'irrigator');L.cell(10,-1,-5,I.water);L.sign(3,0,7,def.name);L.start(-3,0,-1,0);
}
function watch(L,def){
 L.pad(-8,-8,17,17);L.room(-5,0,-5,11,11,7,thisWall(L));L.box(-4,4,-4,9,1,9,I.planks);L.box(3,0,3,1,5,1,0);for(let i=0;i<8;i++){L.cell(3,Math.floor(i*.5),3-i%4,I.slab)}
 L.roomDoor(0,0,-5);for(const x of [-5,5])L.box(x,2,-1,1,2,3,0);L.device(-3,0,2,'bed',2);L.lamp(3,0,2);L.chest(-3,0,-2,[['MX-IT17-braided-bread',2],['MX-D-tonic',1]]);L.sign(-2,0,-6,def.name);L.start(0,0,0,Math.PI*1.5);
}
function thisWall(L){return L.wall}
function deep(L,def){
 const depth=({mine:16,prison:14,dungeon:15,wreck:8,bunker:10,metro:12,sewer:10,tomb:8,supernatural:14,hive:12,quarry:9})[def.site]??12,y=-depth,kind=def.site,wall=kind==='supernatural'?I.wardstone:kind==='hive'?I.sandstone:kind==='metro'||kind==='sewer'?I.brick:L.wall;
 L.room(-11,y,-5,13,11,5,wall);L.room(7,y,-5,10,11,5,wall);L.room(-6,y-4,7,12,9,5,wall);L.corridor([0,y,0],[11,y,0],3);L.corridor([0,y,3],[0,y-4,11],3,4);
 // The designed exit is a native inclined stair; the player is not required to use it.
 const xExit=17+depth*2,exitY=Math.ceil(L.env.height?.(L.o[0]+xExit,L.o[2])??L.o[1])-L.o[1];L.corridor([14,y,0],[xExit,exitY,0],3,4);
 L.pad(xExit-2,-3,6,7,exitY);L.box(xExit-3,exitY,-1,3,3,3,0);L.entry=L.p(xExit+.5,exitY,.5);L.sign(xExit+1,exitY,2,def.name);if(def.id==='iron-collapse'){L.box(21,y+3,-2,3,3,5,I.granite);L.sign(19,y+2,2,'Cave-in · No passage');}if(kind==='bunker'){L.roomDoor(6,y,0,'irondoor',0,{control:'signal'});L.device(5,y,0,'lever',0)}
 L.lamp(0,y,-3,2);L.lamp(12,y,3,3);L.lamp(2,y-4,11,4);L.chest(11,y,3,plainLoot,{pickaxe:120,hammer:60,[String(L.env.torchKey??0)]:8});
 L.note(2,y,-2,'Abandoned instructions','The passage beyond the east chamber was used for supplies. The lower stair was closed after the accident. If the route is blocked, the stone is only stone.');
 if(kind==='prison'||kind==='dungeon'||kind==='supernatural'){for(const z of [-3,2]){L.box(-6,y,z-1,1,4,3,wall);L.roomDoor(-6,y,z,'irondoor',0,{control:'signal'});L.device(-9,y,z,'bedroll',0)}L.box(-6,y,0,1,2,1,0);L.device(3,y,2,'lever');L.actor(13,y,-3,111,'Prison shadow');L.start(-9,y,0,0)}
 else if(kind==='mine'||kind==='quarry'){for(let z=-3;z<=3;z++)L.cell(16,y+1,z,66031+Math.floor((z+3)/2));for(let x=2;x<=12;x++)L.device(x,y,0,'rail',0);L.device(2,y,-3,'anvil');L.device(12,y,-3,'furnace');L.actor(0,y-4,11,97,'Mine scavenger');L.start(-7,y,0,0)}
 else if(kind==='metro'){for(let x=-9;x<=14;x++)L.device(x,y,0,'rail',0);L.box(-9,y-1,-4,21,1,2,I.tile);L.box(-9,y-1,3,21,1,2,I.tile);L.device(-7,y,-3,'chair',0);L.device(10,y,-3,'sign',0,{text:'LOWER PLATFORM\nEmergency exit east'});L.actor(0,y-4,11,167,'Station caretaker');L.start(-7,y,-3,0)}
 else if(kind==='sewer'||kind==='wreck'){L.box(-1,y-3,-4,7,3,5,0);L.box(0,y-3,-3,5,2,3,I.water);L.actor(0,y-4,11,38,'Drain vermin');L.start(-8,y,0,0)}
 else if(kind==='tomb'){L.box(-9,y,-2,5,1,3,I.slate);L.lamp(-7,y+1,-2,4);L.actor(0,y-4,11,116,'Restless dead');L.start(-6,y,1,0)}
 else if(kind==='hive'){for(let x=-2;x<=2;x+=2)for(let z=-3;z<=3;z+=3)L.cell(x,y,z,66060);L.actor(11,y,-3,38,'Hive inhabitant');L.start(-7,y,0,0)}
 else{L.device(-9,y,-3,'bed',0);L.device(-4,y,-3,'table');L.device(0,y,3,'source');L.actor(0,y-4,11,167,'Old sentinel');L.start(-7,y,0,0)}
}
function ship(L,def){
 // In inland regions this is an engineered barge landing. Real native water,
 // quay, gangway, hold, cabin, mast and moored vessel remain in the world.
 L.pad(-16,-8,34,17);L.box(-15,-4,1,22,4,10,0);L.box(-14,-4,2,20,3,8,I.water);L.box(-15,-1,0,24,1,2,I.planks);L.box(-14,-1,3,19,1,5,I.planks);L.box(-14,0,3,19,1,1,I.timber);L.box(-14,0,7,19,1,1,I.timber);L.box(-14,0,4,1,2,3,I.timber);L.box(4,0,4,1,2,3,I.timber);L.box(-6,0,3,2,2,1,0);L.box(-6,-1,1,2,1,3,I.planks);L.room(0,0,4,5,4,3,I.planks,I.planks,false);L.box(0,3,4,5,1,4,I.planks);L.box(1,0,4,1,2,1,0);L.box(-5,0,5,1,7,1,I.timber);L.box(-5,3,5,1,3,4,I.plaster);
 L.house(8,-7,10,8,4,I.plaster);L.device(11,0,-4,'table');L.device(14,0,-3,'storage');L.lamp(10,0,-1);L.sign(7,0,-1,'Census & arrival registry');L.npc(11,0,-1,'Scholar','Registry official');if(def.site==='ship'){L.house(20,-6,9,8,4,I.planks);L.device(23,0,-3,'table');L.device(24,0,-1,'chair',3);L.lamp(26,0,-3);L.npc(24,0,-1,'Innkeeper','Harbor innkeeper');L.house(8,5,10,7,4,I.brick,'industrial');L.device(11,0,8,'storage');L.device(14,0,8,'storage');L.sign(19,0,-1,'Harbor inn');L.sign(9,0,4,'Freight warehouse')}L.chest(-1,0,6,plainLoot);L.lamp(-10,0,4,1);
 if(def.site==='ship'){L.start(9,0,-1,0);L.intro={type:'ship',from:L.p(-10.5,.05,5.5),to:L.p(-5.5,.05,5.5),focus:L.p(8,1,-1),duration:10}}
 else L.start(0,0,-3,0)
}
function cart(L,def){
 // A short locally graded escort road, never replaces a regional highway.
 L.pad(-24,-2,44,5,0,I.gravel);
 for(let x=-24;x<=18;x+=5){L.cell(x,-1,-2,I.flagstone);L.cell(x,-1,2,I.flagstone)}
 L.pad(16,-9,18,19);L.room(20,0,-8,12,17,4,L.wall,I.flagstone,false);L.box(20,0,-1,1,3,3,0);L.box(24,0,6,6,2,2,I.planks);L.box(26,2,7,1,3,1,I.timber);
 L.sign(21,0,-6,'Provincial execution yard');L.lamp(23,0,-5,1);L.lamp(30,0,2,0);L.device(26,0,-5,'storage');L.chest(29,0,-3,plainLoot,{pickaxe:80,hammer:40});L.device(24,0,-5,'lever');L.cell(30,0,6,66069);
 L.npc(24,0,-3,'Guard','The startled guard');L.actor(30,0,5,141,'Unbound apparition');
 L.start(21,0,0,0);L.intro={type:'cart',from:L.p(-20.5,.3,.5),to:L.p(15.5,.3,.5),focus:L.p(24,1,0),duration:22}
 // Physical abandoned wagon shell left behind after the opening, not a
 // second moving vehicle. Wheels and box use shaped material cells.
 L.box(15,0,4,5,1,3,I.planks);L.box(15,1,4,5,1,1,I.timber);L.box(15,1,6,5,1,1,I.timber);L.box(15,1,5,1,1,1,I.timber);for(const x of [15,19])for(const z of [3,7])L.cell(x,0,z,I.slate);
}
function crash(L,def){
 L.pad(-12,-8,26,17);L.box(-10,0,-4,20,1,7,I.planks);L.box(-10,1,-4,20,1,1,I.timber);L.box(-10,1,2,20,1,1,I.timber);L.box(-10,1,-3,1,2,5,I.timber);L.box(9,1,-3,1,2,5,I.timber);L.box(-5,1,-2,9,1,3,I.planks);L.box(-6,1,-1,1,6,1,I.timber);L.box(-6,6,-3,8,1,5,I.plaster);
 L.room(3,1,-2,6,4,3,I.planks,I.planks,false);L.box(3,4,-2,6,1,4,I.tile);L.box(3,1,0,1,2,1,0);L.chest(7,1,1,[['MX-IT14-wrench',1],['MX-IT14-rope-coil',1],['MX-D-tonic',2]]);L.lamp(5,1,-1,1);L.sign(-3,0,4,'Wreck of the Wayfarer');L.actor(7,0,4,38,'Wreck scavenger');L.start(0,0,4,Math.PI*1.5);L.intro={type:'disaster',from:L.p(-3.5,2,1.5),to:L.spawn,focus:L.p(4,2,0),duration:8}
}
function ruin(L,def){
 L.pad(-10,-8,21,17);L.room(-9,0,-7,19,15,5,L.wall,I.flagstone,false);for(const x of [-6,6])for(const z of [-4,4])L.box(x,0,z,1,4,1,L.wall);L.box(0,0,-7,3,3,1,0);L.box(-9,0,1,1,2,3,0);L.box(-2,0,3,5,1,3,I.stone);L.lamp(2,0,2,4);L.chest(7,0,5,[['MX-D-tonic',2],['MX-IT14-gold-coin',3]]);L.sign(-3,0,-8,def.name);L.actor(5,0,-3,def.risk>=3?116:38,'Ruin inhabitant');L.start(0,0,-2,Math.PI/2);
}
export function buildOriginSite(location,def,env){
 const L=new Builder(location,def,env);
 if(deepKinds.has(def.site))deep(L,def);else if(def.site==='ship'||def.site==='dock')ship(L,def);else if(def.site==='cart')cart(L,def);else if(def.site==='airship')crash(L,def);else if(def.site==='farm')farm(L,def);else if(def.site==='watch')watch(L,def);else if(def.site==='camp'||def.site==='forest')camp(L,def);else if(def.site==='ruin')ruin(L,def);else cottage(L,def);
 if(def.intro==='disaster'&&!L.intro){const p=L.spawn;L.intro={type:'disaster',from:[p[0]-1.25,p[1],p[2]],to:p,focus:[p[0]+3,p[1]+1,p[2]],duration:7}}
 // A readable scenario note is a normal physical item.
 const [sx,sy,sz]=L.spawn.map((v,i)=>Math.floor(v-L.o[i]));if(def.kit!=='naked')L.note(sx+1,sy,sz+1,'A new beginning',def.description+' '+(def.goal??'The world is open. Follow your own road.'));
 return L.finish()
}
