// UW01–UW03. Independent 128m sectors, canonical border sockets, native
// shape stamps and physical stairs. No global dungeon allocation.
import {markersOf,DIRS} from './aetherstone.mjs?v=BL09';
import {buildPrecinct,chooseCores,UW_ATLAS_COUNTS} from './uw-precinct.mjs?v=RL08B';
export const UW_SIZE=128,UW_LEVELS=Object.freeze([-88,-136,-184]),UW_MIN=-256;
const div=(x,n=UW_SIZE)=>Math.floor(x/n),key=(x,z)=>x+','+z;
function hash(...v){let h=2166136261;for(const c of v.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return (h^(h>>>16))>>>0}
const rnd=(...a)=>hash(...a)/4294967296,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const names=['The Broken','The Lantern','The Drowned','The Bronze','The Veiled','The Hollow','The Crown','The Ashen','The Frost','The Crystal','The Moonlit','The Iron'];
const endings=['Vaults','Galleries','Crypts','Roads','Labyrinth','Halls','Foundations','Citadel','Catacombs','Archive','Underworks','Bastion'];
const regions={heartlands:['masonry','flagstone','brick'],mycoria:['limestone','masonry','timber'],gloamweald:['slate','masonry','timber'],rustlands:['sandstone','flagstone','brick'],ironspine:['granite','flagstone','slate'],saurath:['limestone','flagstone','sandstone'],amber:['sandstone','tile','brick'],sepulchral:['slate','flagstone','masonry'],pale:['granite','flagstone','limestone'],isles:['limestone','tile','sandstone'],violet:['wardstone','flagstone','slate'],aether:['masonry','tile','wardstone']};
const foes={heartlands:[85,97,116,121,32],mycoria:[49,54,36,44,69],gloamweald:[32,54,113,121,134],rustlands:[33,81,97,116,120],ironspine:[81,97,166,167,169],saurath:[105,106,44,113,50],amber:[36,43,47,50,182],sepulchral:[115,116,121,125,126],pale:[97,132,145,169,116],isles:[105,113,119,116,233],violet:[141,152,153,173,181],aether:[145,147,150,166,183]};
const deeper=[116,121,125,126,138,141,148,150,153,154,166,167,168,173,176,181,182,183,184];
const token=(cx,cz,l)=>'uw.'+cx+'.'+cz+'.'+l;
const overlap=(a,b)=>a[0]<b[3]&&a[3]>b[0]&&a[1]<b[4]&&a[4]>b[1]&&a[2]<b[5]&&a[5]>b[2];
const bounded=(map,k,limit,create)=>{if(map.has(k)){const v=map.get(k);map.delete(k);map.set(k,v);return v}const v=create();map.set(k,v);if(map.size>limit)map.delete(map.keys().next().value);return v};
// One canonical edge per unordered neighboring pair. East-west always,
// north-south guaranteed once per four columns, plus seeded optional loops.
export function uwEdge(seed,x,z,l,axis){
 const offset=24+hash(seed,x,z,l,axis,'gate')%80;
 const open=axis===0||((x%4+4)%4===hash(seed,z,l,'row')%4)||rnd(seed,x,z,l,'loop')<.36;
 return {open,offset};
}
function ops(){const rows=[];return {rows,box:(x,y,z,w,h,d,m,onlyRock=false)=>{if(w>0&&h>0&&d>0)rows.push({b:[x,y,z,x+w,y+h,z+d],m,onlyRock})},cell(x,y,z,m){this.box(x,y,z,1,1,1,m)}}}
function line(a,b){const p=[[a[0],a[1]]];let [x,z]=a;while(x!==b[0]){x+=Math.sign(b[0]-x);p.push([x,z])}while(z!==b[1]){z+=Math.sign(b[1]-z);p.push([x,z])}return p}
function path(o,a,b,y,m='flagstone',bend=false,w=3){const p=bend?line([a[1],a[0]],[b[1],b[0]]).map(([z,x])=>[x,z]):line(a,b),r=Math.floor(w/2);
 for(const [x,z] of p){o.box(x-r,y-1,z-r,w,1,w,m);o.box(x-r,y,z-r,w,4,w,'air')}return p
}
// Leave the last tread radially, never depend on walking back underneath the
// preceding lap. The outer landing joins the ordinary dungeon corridor.
function exitPath(o,st,hub,y,m){const end=[Math.floor(st.end[0]),Math.floor(st.end[2])],dx=end[0]-st.cx,dz=end[1]-st.cz,axis=Math.abs(dx)>=Math.abs(dz)?0:1,sign=Math.sign(axis===0?dx:dz),out=end.slice();out[axis]+=sign*4;
 const pts=path(o,end,out,y,m,false,3);
 const other=1-axis,b=out.slice();b[other]=hub[other];
 // If hub is on the far side of this shaft, skirt around the perimeter.
 if((hub[axis]-st[axis===0?'cx':'cz'])*sign<9&&Math.abs(b[other]-st[other===0?'cx':'cz'])<11)b[other]=st[other===0?'cx':'cz']+(hub[other]>=st[other===0?'cx':'cz']?11:-11);
 const c=b.slice();c[axis]=hub[axis];for(const [a,d] of [[out,b],[b,c],[c,hub]])pts.push(...path(o,a,d,y,m,false,3).slice(1));st.exit=pts.map(([x,z])=>[x+.5,y,z+.5]);return st.exit
}
// A supported 2-wide half-step helix. The ring never intersects its previous
// lap at the same height; the solver can walk its centre line in either direction.
export function uwSpiral(o,cx,cz,top,bottom,r=7,material='masonry'){
 const ring=[];for(let z=0;z<=r;z++)ring.push([r,z,1,0]);for(let x=r-1;x>=-r;x--)ring.push([x,r,0,1]);for(let z=r-1;z>=-r;z--)ring.push([-r,z,-1,0]);for(let x=-r+1;x<=r;x++)ring.push([x,-r,0,-1]);for(let z=-r+1;z<0;z++)ring.push([r,z,1,0]);
 const points=[],steps=Math.round((top-bottom)*2);
 for(let i=0;i<=steps;i++){const [dx,dz,ox,oz]=ring[i%ring.length],x=cx+dx,z=cz+dz,H=top-i*.5,y=Math.floor(H),half=H!==y;points.push([x+.5,H,z+.5]);
  for(const [X,Z] of [[x,z],[x+ox,z+oz]]){o.cell(X,half?y:y-1,Z,half?'masonry_slab_0':material);o.box(X,half?y+1:y,Z,1,4,1,'air')}
 }
 return {points,start:points[0],end:points.at(-1),top,bottom,cx,cz}
}
const roomKind=['crypt','library','cistern','gallery','forge','prison','shrine','barracks','fungal vault','treasure','trap gallery','archive','machine hall','cavern'];
export class Underworld{
 constructor(seed,planner,graph){this.seed=seed;this.p=planner;this.graph=graph;this.cache=new Map();this.shallow=new Map();this.ent=new Map();this.caves=new Map();this.accesses=new Map();this.atlas=Object.values(graph?.districts?.atlas||{});this.atlasCounts=UW_ATLAS_COUNTS;this.legacy=new Set(graph?.underworldLegacy??[]);this.storyWorld=graph?.pois?.storyVersion===1;this.stats={built:0,chunkHits:0}}
 clear(){this.cache.clear();this.shallow.clear();this.ent.clear();this.caves.clear();this.accesses.clear()}
 // Renaissance surface and shallow dungeon reservations outrank access
 // shafts. The shaft planner consults fixed atlas reservations only; the
 // repeat planner consults these shaft boxes in turn, so there is no cycle.
 staticOverlap(b){
  if(!this.storyWorld||!this.p.pois?.tiles)return false;
  const tiles=this.p.pois.tiles;
  for(let x=div(b[0],16);x<=div(b[3]-1,16);x++)for(let z=div(b[2],16);z<=div(b[5]-1,16);z++)if((tiles.get(x+','+z)||[]).some(r=>overlap(b,r.box)))return true;
  return false
 }
 // Safe surface entrance candidate. Terrain, authored sites, roads and towns
 // remain authoritative. At most one entrance per selected sector.
 entrance(cx,cz){return bounded(this.ent,key(cx,cz),256,()=>{
  const X=cx*UW_SIZE,Z=cz*UW_SIZE,p=this.p,starter=Math.hypot(X+64-(p.startX??0),Z+64-(p.startZ??-190))<95;
  // Try a gate in every dry sector rather than hiding three quarters of them.
  const candidates=[[32,32],[96,32],[32,96],[96,96],[64,32],[32,64],[96,64],[64,96],[64,64]];
  if(!starter)candidates.sort((a,b)=>hash(this.seed,cx,cz,...a)-hash(this.seed,cx,cz,...b));
  else{const extra=[];for(let u=16;u<=104;u+=8)for(let v=16;v<=104;v+=8){const d=Math.hypot(X+u+7-(p.startX??0),Z+v-(p.startZ??-190));if(d>=25&&d<=85&&!candidates.some(a=>a[0]===u&&a[1]===v))extra.push([u,v,d])}extra.sort((a,b)=>a[2]-b[2]);candidates.push(...extra.map(a=>a.slice(0,2)));}
  for(const [u,v] of candidates){const x=X+u,z=Z+v;if(Math.hypot(x-X-50,z-Z-64)<17||Math.hypot(x-X-78,z-Z-64)<17||p.isHeritage?.(x,z)||Math.hypot(x-(p.startX??0),z-(p.startZ??-190))<20)continue;
   const sx=x+7,q=p.geography(sx,z),h=Math.ceil(q.height);if(h<3||h>95||q.water>q.height-.15)continue;
   const box=[x-9,UW_LEVELS[0]-1,z-9,x+19,h+9,z+10];let blocked=this.staticOverlap(box);
   for(let a=sx-5;a<=sx+5;a+=3)for(let b=z-5;b<=z+5;b+=3){if(p.isHeritage?.(a,b)||p.streets?.at(a,b)||p.roadbed?.tiles.has(div(a,16)+','+div(b,16))||(!this.storyWorld&&p.pois?.at(a,b))||Math.abs(p.height(a,b)-h)>4)blocked=true}
   if(blocked)continue;return {id:'uwgate.'+cx+'.'+cz,cx,cz,x,z,y:h,entry:[sx+.5,h,z+.5],name:'Underworld gate · '+(q.name||'Old Empire'),box};
  }return null
 })}
 cave(cx,cz){return bounded(this.caves,key(cx,cz),256,()=>{
  const X=cx*UW_SIZE,Z=cz*UW_SIZE,p=this.p;if(typeof p.district!=='function')return null;
  const choices=[];for(let a=div(X,104)-1;a<=div(X+127,104)+1;a++)for(let b=div(Z,104)-1;b<=div(Z+127,104)+1;b++){const d=p.district(a,b),v=d?.deepAnchor;if(!v)continue;const [x,y,z]=v;if(x<X+18||x>X+110||z<Z+18||z>Z+110||y<-76||y> -22)continue;choices.push(v)}
  choices.sort((a,b)=>hash(this.seed,...a)-hash(this.seed,...b));const v=choices[0];if(!v)return null;
  const x=Math.round(v[0])-7,z=Math.round(v[2]),y=Math.floor(v[1]-5),e=this.entrance(cx,cz);
  if(x<X+12||x>X+115||z<Z+12||z>Z+115||e&&Math.hypot(x-e.x,z-e.z)<22||Math.hypot(x-X-50,z-Z-64)<21||Math.hypot(x-X-78,z-Z-64)<21)return null;
  const box=[x-9,UW_LEVELS[0]-1,z-9,x+10,y+5,z+10];if(this.staticOverlap(box))return null;return {x,z,y,anchor:v,box}
 })}
 // A buried deep anchor isn't necessarily connected to a walk-in cavern.
 // Separately attach purpose-built stairs to the final room of actual surface
 // cave routes, including Lanternmouth near the starting glade.
 access(cx,cz){return bounded(this.accesses,key(cx,cz),256,()=>{
  const X=cx*UW_SIZE,Z=cz*UW_SIZE,p=this.p,choices=[];
  if(p.startPlan&&Math.hypot(X+64-(p.startX??0),Z+64-(p.startZ??-190))<170)for(const f of p.startPlan().features)if(f.path)choices.push({f,starter:true});
  if(p.district)for(let a=div(X,104)-1;a<=div(X+127,104)+1;a++)for(let b=div(Z,104)-1;b<=div(Z+127,104)+1;b++)for(const f of p.district(a,b)?.features??[])if(f.path)choices.push({f,starter:false});
  choices.sort((a,b)=>Number(b.starter)-Number(a.starter)||hash(this.seed,a.f.x,a.f.z)-hash(this.seed,b.f.x,b.f.z));
  const e=this.entrance(cx,cz),c=this.cave(cx,cz);
  for(const {f,starter} of choices){const v=f.path.at(-1),[u,h,w]=v;
   if(div(u)!==cx||div(w)!==cz||h<-76||h>110)continue;
   const ax=Math.floor(u),az=Math.floor(w),y=Math.floor(h-(starter?4:2));
   if(!starter&&(ax<X+3||ax>X+124||az<Z+3||az>Z+124))continue;
   const options=[[ax-17,az],[ax-22,az],[ax-17,az-14],[ax-17,az+14]].map(([x,z])=>[clamp(x,X+12,X+115),clamp(z,Z+12,Z+115)]);
   for(const [x,z] of options){if(x+10>ax||p.isHeritage?.(x,z)||Math.hypot(x-X-50,z-Z-64)<20||Math.hypot(x-X-78,z-Z-64)<20||[e,c].some(t=>t&&Math.hypot(x-t.x,z-t.z)<21))continue;
    // The shaft stays within this sector; approach lies in the same sector.
    if(Math.hypot(x+7-ax,z-az)>36)continue;
    const box=[Math.min(x-9,ax-3),UW_LEVELS[0]-1,Math.min(z-9,az-3),Math.max(x+10,ax+4),y+6,Math.max(z+10,az+4)];if(this.staticOverlap(box))continue;return {x,z,y,anchor:v,landing:[ax+.5,y,az+.5],surface:[f.x+.5,f.y,f.z+.5],name:f.type,starter,box}
   }
  }return null
 })}
 surfaceReserved(x,z){const e=this.entrance(div(x),div(z));return !!e&&x>=e.x+3&&x<=e.x+18&&Math.abs(z-e.z)<=5}
 get(cx,cz){return bounded(this.cache,key(cx,cz),12,()=>this.make(cx,cz))}
 getShallow(cx,cz){return bounded(this.shallow,key(cx,cz),28,()=>this.make(cx,cz,true))}
 make(cx,cz,shallow=false){
  const X=cx*UW_SIZE,Z=cz*UW_SIZE,q=this.p.geography(X+64,Z+64),province=regions[q.province]?q.province:'heartlands',mat=regions[province],seed=this.seed,rand=(...v)=>rnd(seed,cx,cz,...v),o=ops(),sites=[],stairs=[],fixtures=[],stairRows=[];
  const legacy=this.legacy.has(key(cx,cz)),e=this.entrance(cx,cz),buried=this.cave(cx,cz),access=this.access(cx,cz),surfaceShafts=[e,buried,access].filter(Boolean),cores=legacy?[{x:X+50,z:Z+64},{x:X+78,z:Z+64}]:chooseCores(X,Z,surfaceShafts,seed,province,0),layouts=[];let stampTarget=o;
  const addDevice=(site,x,y,z,kind,dir=0,config={},lit=false)=>{const p=[x,y,z],row=[x,y,z,kind,dir,config,lit];fixtures.push(row);site.design.devices.push({at:p.map((v,i)=>v-site.origin[i]),kind,dir,config,startsLit:lit});for(const [X,Y,Z,id] of markersOf({p,kind,dir,mount:5,...config,value:lit?15:0}))stampTarget.cell(X,Y,Z,id);return p};
  for(let l=0;l<UW_LEVELS.length;l++){
   const y=UW_LEVELS[l],id=token(cx,cz,l),name=names[hash(seed,cx,cz,'name')%names.length]+' '+endings[hash(seed,cx,cz,l,'end')%endings.length],site={id,name,province,layer:'underworld',tier:'major',category:l===0?'cave':l===1?'ruin':'sanctum',origin:[X,y,Z],entry:[X+64.5,y,Z+64.5],box:[X,y-5,Z,X+128,y+18,Z+128],monsters:[],npcs:[],caches:[],design:{devices:[],caches:[]},rooms:[],paths:[],wilderness:true,underworld:true,level:l};sites.push(site);
   if(shallow)continue;
   if(!legacy){
    const east=uwEdge(seed,cx,cz,l,0),west=uwEdge(seed,cx-1,cz,l,0),south=uwEdge(seed,cx,cz,l,1),north=uwEdge(seed,cx,cz-1,l,1);
    const edgePorts=[{e:east,p:[X+127,Z+east.offset],normal:[1,0]},{e:west,p:[X,Z+west.offset],normal:[-1,0]},{e:south,p:[X+south.offset,Z+127],normal:[0,1]},{e:north,p:[X+north.offset,Z],normal:[0,-1]}].filter(a=>a.e.open);
    const shafts=l===0?[cores[0],...surfaceShafts]:l===1?cores:[cores[1]];
    const fresh=ops(),n=fixtures.length;stampTarget=fresh;
    const layout=buildPrecinct({o:fresh,site,X,Z,seed,province,level:l,y,shafts,edgePorts,addDevice,foePool:foes[province],deepPool:deeper});
    stampTarget=o;
    if(layout){o.rows.push(...fresh.rows);layouts[l]=layout;layout.ops=fresh;layout.committed=fresh.rows.length;continue}
    fixtures.length=n;
   }
   const R=new Map(),addRoom=(tag,u,v,kind,rx,rz,high)=>{const r={id:tag,x:X+u,z:Z+v,y,rx,rz,h:high,kind};R.set(tag,r);site.rooms.push(r);
    const x=r.x-rx,z=r.z-rz,w=2*rx+1,d=2*rz+1,wall=mat[l%mat.length],floor=mat[1];
    o.box(x-1,y-1,z-1,w+2,high+2,d+2,wall,true);
    if(kind==='cavern'||kind==='shrine'||kind==='cistern'){o.box(x+2,y-1,z,w-4,1,d,floor);o.box(x,y-1,z+2,w,1,d-4,floor);o.box(x+2,y,z,w-4,high,d,'air');o.box(x,y,z+2,w,high,d-4,'air')}
    else{o.box(x,y-1,z,w,1,d,floor);o.box(x,y,z,w,high,d,'air')}
    return r};
   const centre=addRoom('hub',64,64,l===0?'gallery':l===1?'machine hall':'shrine',12,12,10);
   for(const [tag,u,v] of [['N',64,20],['S',64,108],['W',20,64],['E',108,64]])addRoom(tag,u,v,roomKind[hash(seed,cx,cz,l,tag)%roomKind.length],6+Math.floor(rand(l,tag,'rx')*5),6+Math.floor(rand(l,tag,'rz')*5),5+Math.floor(rand(l,tag,'h')*5));
   for(const [tag,u,v] of [['NW',20,20],['NE',108,20],['SW',20,108],['SE',108,108]])if(rand(l,tag,'exists')<.76)addRoom(tag,u,v,roomKind[hash(seed,cx,cz,l,tag)%roomKind.length],6+Math.floor(rand(l,tag,'rx')*5),6+Math.floor(rand(l,tag,'rz')*4),4+Math.floor(rand(l,tag,'h')*6));
   const connect=(a,b)=>{if(!a||!b)return;site.paths.push(path(o,[a.x,a.z],[b.x,b.z],y,mat[1],rand(l,a.id,b.id)<.5))};
   for(const k of ['N','S','E','W'])connect(centre,R.get(k));
   for(const [k,a,b] of [['NW','N','W'],['NE','N','E'],['SW','S','W'],['SE','S','E']])if(R.has(k)){connect(R.get(k),R.get(a));if(rand(l,k,'shortcut')<.68)connect(R.get(k),R.get(b))}
   for(const [k,axis,ex,ez] of [['E',0,cx,cz],['W',0,cx-1,cz],['S',1,cx,cz],['N',1,cx,cz-1]]){const e=uwEdge(seed,ex,ez,l,axis);if(!e.open)continue;
    const r=R.get(k),p=k==='E'?[X+127,Z+e.offset]:k==='W'?[X,Z+e.offset]:k==='S'?[X+e.offset,Z+127]:[X+e.offset,Z];
    // Clip the two owners at the shared boundary, use the same three-wide socket.
    const first=axis===0?[r.x,p[1]]:[p[0],r.z];site.paths.push(path(o,[r.x,r.z],first,y,mat[1]),path(o,first,p,y,mat[1]))
   }
   if(!R.has('NW')&&this.atlas.length){
    const t=this.atlas[hash(seed,cx,cz,l,'atlas')%this.atlas.length],minX=Math.min(...t.runs.map(r=>r[0])),maxX=Math.max(...t.runs.map(r=>r[0]+r[4])),minV=Math.min(...t.runs.map(r=>r[2])),maxV=Math.max(...t.runs.map(r=>r[2]));
    const ax=X+3-minX,az=Z+3+maxV,extent=maxX-minX,depth=maxV-minV,ey=y+t.entry[1],ex=ax+t.entry[0],ez=az-t.entry[2];
    if(extent<=52&&depth<=42&&ex>=X+2&&ez<Z+50){for(const [u,h,v,i,n] of t.runs){const [m,shape,rot]=t.palette[i];o.box(ax+u,y+h,az-v,n,1,1,m==='air'?'air':{material:m,shape,rot})}
      const west=R.get('W');site.paths.push(path(o,[west.x,west.z],[X+1,west.z],y,mat[1]),path(o,[X+1,west.z],[X+1,ez],y,mat[1]),path(o,[X+1,ez],[ex,ez],ey,mat[1],false,1));site.rooms.push({id:'atlas',x:ex,z:ez,y:ey,rx:1,rz:1,h:4,kind:t.name,imported:true});site.atlas=t.id;
    }
   }
   // UW02 shapes and genuine room functions. No decorations obstruct exits.
   for(const r of R.values()){
    const {x,z,rx,rz,h,kind}=r;
    if(kind==='hub')continue;
    for(const dx of [-rx+2,rx-2])for(const dz of [-rz+2,rz-2])for(let a=0;a<Math.min(h-1,5);a++)o.cell(x+dx,y+a,z+dz,'masonry_basalt_column_0');
    if(kind==='cistern'){const a=x-rx+2,b=z-rz+2,d=2*rz-3;o.box(a,y-3,b,3,3,d,'air');o.box(a,y-3,b,3,2,d,'water');o.box(a,y-1,z-2,3,1,5,mat[1]);o.box(a,y-1,b,3,1,2,'masonry_slab_0')}
    if(kind==='crypt')for(const dx of [-rx+3,rx-3]){o.box(x+dx,y,z-2,1,1,3,'masonry_slab_0');o.cell(x+dx,y+1,z-2,'masonry_low_arch_0')}
    if(kind==='library'||kind==='archive')for(const dx of [-rx+2,rx-2])addDevice(site,x+dx,y,z+3,'bookcase',0);
    if(kind==='shrine'||kind==='machine hall'){addDevice(site,x+rx-3,y,z-3,'lever',0,{channel:1});addDevice(site,x+rx-2,y,z-3,'irondoor',0,{channel:1,control:'signal'})}
    if(kind==='forge'||kind==='machine hall'){addDevice(site,x+rx-2,y,z+3,'anvil',0);addDevice(site,x-rx+2,y,z+3,'furnace',0);if(rx>=8&&rz>=7){addDevice(site,x+3,y,z+rz-3,'piston',0,{channel:2});o.cell(x+4,y,z+rz-3,'masonry');addDevice(site,x+2,y,z+rz-3,'lever',0,{channel:2})}}
    if(kind==='machine hall'&&r.id!=='hub'&&rx>=8&&rz>=7&&h>=8){const ex=x+1,ez=z+rz-5;addDevice(site,ex,y,ez,'elevator',4,{travel:3,speed:1,heading:0,channel:3});addDevice(site,ex-1,y,ez,'lever',0,{channel:3});o.box(ex+3,y+2,ez,2,1,2,mat[1]);r.lift=true}
    if(kind==='gallery'&&r.id!=='hub')for(let a=-3;a<=3;a++)addDevice(site,x+a,y,z-rz+3,'rail',0);
    addDevice(site,x+rx-2,y,z-rz+3,'lantern',0,{tint:(l+hash(seed,cx,cz,r.id)%3)%6},true);
    const safe=(kind==='shrine'&&rand(l,r.id,'refuge')<.42)||(r.id==='hub'&&l<2&&rand(l,'haven')<.15);
    if(safe){addDevice(site,x+rx-3,y,z+rz-2,'bed',0);site.npcs.push({id:id+':resident:'+r.id,p:[x-3,y,z+3],role:'Scholar'});if(r.id==='hub'){site.name='Refuge · '+site.name;site.npcs.push({id:id+':healer',p:[x+3,y,z+3],role:'Healer'});addDevice(site,x-3,y,z+rz-3,'campfire',0,{},true);addDevice(site,x+3,y,z-rz+3,'bookcase',0)}r.safe=true}
    else if(r.id!=='hub'){
     const n=rand(l,r.id,'mob')<.26?2:1,pool=l===2?deeper:foes[province];
     for(let j=0;j<n;j++){const boss=l===2&&r.id==='SE'&&j===0&&rand('boss')<.27,k=boss?[239,244,246][hash(seed,cx,cz,'guardian')%3]:pool[hash(seed,cx,cz,l,r.id,j)%pool.length];site.monsters.push({id:id+':'+r.id+':'+j,template:'MX-B'+String(k).padStart(3,'0'),boss,p:[x+(j?2:-2)+.5,y,z+2.5],hostile:true,leash:Math.min(19,rx+rz),loot:boss?[['MX-D-silverring',1]]:[],gold:boss?75+l*15:2+l*3})}
    }
    if(rand(l,r.id,'treasure')<.55||kind==='treasure'){const p=addDevice(site,kind==='cistern'?x+rx-2:x-rx+2,y,kind==='cistern'?z+rz-3:z-rz+3,'storage',0),cid=id+':cache:'+r.id,items=[['MX-D-tonic',1+l],['MX-D-scrap',2+l*2]];site.caches.push({id:cid,p,items});site.design.caches.push({id:'cache:'+r.id,magic:rand(l,r.id,'magic')<.20+l*.16?'random':null})}
    if(kind==='trap gallery'||rand(l,r.id,'trap')<.21){
     // Real local powered circuit on an optional side path. A closed hatch
     // conceals a shallow hazardous pit; the main through-route stays open.
     const px=x+3,pz=z-3;o.box(px,y-4,pz,1,4,1,'air');o.cell(px,y-5,pz,'flagstone');addDevice(site,px,y-4,pz,'dripstone',0,{mount:5});addDevice(site,px,y,pz,'irontrap',0,{channel:0,mount:5,control:'signal'});addDevice(site,px-1,y,pz,'plate',0,{channel:0});r.trap=true
    }
   }
  }
  // UW03 vertical access: two staggered central stair cores for the three bands.
  if(!shallow)for(let l=0;l<2;l++){const {x,z}=cores[l],temp=ops(),st=uwSpiral(temp,x,z,UW_LEVELS[l],UW_LEVELS[l+1],7);stairs.push(st);
   for(const [end,y,deck,prop] of [[st.start,UW_LEVELS[l],l,'approach'],[st.end,UW_LEVELS[l+1],l+1,'exit']]){
    if(layouts[deck]){const p=layouts[deck].linkStair(st,end);if(!p)throw Error('UW10 central stair connection failed '+cx+','+cz+','+deck);st[prop]=p}
    else path(o,[Math.floor(end[0]),Math.floor(end[2])],[X+64,Z+64],y,mat[1],false,1);
   }stairRows.push(...temp.rows)}
  if(e){
   const temp=ops(),st=uwSpiral(temp,e.x,e.z,e.y,UW_LEVELS[0],7);stairs.push(st);const x=Math.floor(st.start[0]),z=Math.floor(st.start[2]);
   // Broad lit masonry gate, open to the east with a graded exterior path.
   o.box(x-3,e.y-2,z-3,8,2,7,mat[1]);o.box(x-3,e.y,z-3,8,5,7,'air');
   for(const dz of [-3,3]){o.box(x+2,e.y,z+dz,2,4,1,'masonry');o.box(x+2,e.y+4,z+dz,2,1,1,'masonry_slab_0');}
   o.box(x+2,e.y+4,z-2,2,1,5,'masonry');o.box(x+2,e.y+5,z-3,2,1,7,'masonry_slab_0');
   // A recognisable tall, roofed stairhouse, not a hole in the countryside.
   for(const dz of [-3,3]){o.box(x-2,e.y,z+dz,4,5,1,'masonry');o.box(x-2,e.y+5,z+dz,7,1,1,'masonry_slab_0');}
   o.box(x-2,e.y+5,z-2,7,1,5,'masonry');
   for(let j=0;j<3;j++)o.box(x-2+j,e.y+6+j,z-3+j,7-2*j,1,7-2*j,j===2?'masonry_slab_0':'masonry');
   // Elevated colored lanterns are visible from over brush and undergrowth.
   for(const dz of [-3,3]){o.cell(x+3,e.y+2,z+dz,'masonry_basalt_column_0');addDevice(sites[0],x+4,e.y+3,z+dz,'lantern',0,{tint:4},true)}

   for(const dz of [-2,2]){addDevice(sites[0],x+4,e.y,z+dz,'lantern',0,{tint:4},true);o.cell(x+4,e.y-1,z+dz,'masonry')}
   addDevice(sites[0],x+4,e.y,z+3,'sign',1,{text:'UNDERWORLD\nDescend the ancient stair'});
   let H=e.y;const approach=[];
   for(let i=1;i<=10;i++){const X=x+i;const natural=Math.round(this.p.height(X+.5,z+.5)*2)/2;if(i>4)H=clamp(natural,H-.5,H+.5);
    const y=Math.floor(H),half=H!==y;for(let Z=z-1;Z<=z+1;Z++){o.cell(X,half?y:y-1,Z,half?'masonry_slab_0':mat[1]);o.box(X,half?y+1:y,Z,1,3,1,'air')}approach.push([X+.5,H,z+.5]);}
   st.approach=approach;
   if(layouts[0]){st.exit=layouts[0].linkStair(st,st.end);if(!st.exit)throw Error('UW10 surface/cave stair connection failed '+cx+','+cz)}else exitPath(o,st,[X+64,Z+64],UW_LEVELS[0],mat[1]);stairRows.push(...temp.rows)
  }
  for(const c of [buried,access])if(c){
   const temp=ops(),st=uwSpiral(temp,c.x,c.z,c.y,UW_LEVELS[0],7);stairs.push(st);
   const a=c.landing??[Math.floor(c.anchor[0])+.5,c.y,Math.floor(c.anchor[2])+.5],ax=Math.floor(a[0]),az=Math.floor(a[2]),sx=Math.floor(st.start[0]),sz=Math.floor(st.start[2]);
   o.box(ax-2,c.y-1,az-2,5,1,5,mat[1]);o.box(ax-2,c.y,az-2,5,3,5,'air');
   st.approach=path(o,[ax,az],[sx,sz],c.y,mat[1],true,3).map(([x,z])=>[x+.5,c.y,z+.5]);
   const fx=az!==sz?2:0,fz=az!==sz?0:2;
   addDevice(sites[0],ax-fx,c.y,az-fz,'lantern',0,{tint:4},true);
   addDevice(sites[0],ax+fx,c.y,az+fz,'sign',1,{text:'UNDERWORLD\nAncient stair to the depths'});
   if(layouts[0]){st.exit=layouts[0].linkStair(st,st.end);if(!st.exit)throw Error('UW10 surface/cave stair connection failed '+cx+','+cz)}else exitPath(o,st,[X+64,Z+64],UW_LEVELS[0],mat[1]);stairRows.push(...temp.rows)
  }
  for(const l of layouts)if(l){stampTarget=l.ops;l.finalize();stampTarget=o;o.rows.push(...l.ops.rows.slice(l.committed))}
  o.rows.push(...stairRows);
  // Index compact interval stamps into intersecting chunks; no per-voxel
  // sector arrays or global scan. Neighbor clips are owned deterministically.
  const chunks=new Map();for(const r of o.rows){const b=r.b;for(let x=div(b[0],16);x<=div(b[3]-1,16);x++)for(let y=div(b[1],16);y<=div(b[4]-1,16);y++)for(let z=div(b[2],16);z<=div(b[5]-1,16);z++){const k=x+','+y+','+z;if(!chunks.has(k))chunks.set(k,[]);chunks.get(k).push(r)}}
  // UW15: mount real sconces on the final geometry, including stairwells.
  // A missing stamp at these depths is natural rock; reinforce the backing
  // with one masonry cell, never overwrite an explicit open corridor.
  const stamped=p=>{const rows=chunks.get(p.map(v=>div(v,16)).join(','))??[];for(let i=rows.length-1;i>=0;i--){const r=rows[i],b=r.b;if(!r.onlyRock&&p.every((v,j)=>v>=b[j]&&v<b[j+3]))return r.m}return null};
  const cube=m=>m===null||typeof m==='string'&&m!=='air'&&m!=='water'&&!m.includes('_')||m&&typeof m==='object'&&m.shape==='cube'&&m.material!=='air';
  const mounted=fixtures.filter(f=>f[3]==='walltorch').map(f=>f.slice(0,3));
  const appendStamp=(p,m)=>{const row={b:[...p,...p.map(v=>v+1)],m,onlyRock:false},k=p.map(v=>div(v,16)).join(',');o.rows.push(row);if(!chunks.has(k))chunks.set(k,[]);chunks.get(k).push(row)};
  function sconce(site,p,mount,stair=false){
   if(mount<0||mount>3||p[0]<X+3||p[0]>X+124||p[2]<Z+3||p[2]>Z+124||!stair&&p[1]>-10||stamped(p)!=='air'||mounted.some(t=>Math.hypot(...t.map((v,i)=>v-p[i]))<(stair?4.2:5.5)))return;
   const b=p.map((v,i)=>v+DIRS[mount][i]);if(!cube(stamped(b)))return;
   if(stamped(b)===null)appendStamp(b,'masonry');
   const config={mount},dir=mount^1;fixtures.push([...p,'walltorch',dir,config,true]);site.design.devices.push({at:p.map((v,i)=>v-site.origin[i]),kind:'walltorch',dir,config,startsLit:true});
   for(const [x,y,z,m] of markersOf({p,kind:'walltorch',dir,mount,value:15}))appendStamp([x,y,z],m);mounted.push(p)
  }
  // Keep stretches of stairwell in shadow between warm pools of light.
  for(const st of stairs)for(let i=3;i<st.points.length-2;i+=4){
   const [x,H,z]=st.points[i],dx=Math.floor(x)-st.cx,dz=Math.floor(z)-st.cz;
   const order=[0,1,2,3].sort((a,b)=>(dx*DIRS[b][0]+dz*DIRS[b][2])-(dx*DIRS[a][0]+dz*DIRS[a][2]));
   const band=sites.reduce((a,b)=>Math.abs(a.origin[1]-H)<Math.abs(b.origin[1]-H)?a:b);
   for(const mount of order){const d=DIRS[mount],p=[Math.floor(x)+d[0],Math.floor(H)+2,Math.floor(z)+d[2]],n=mounted.length;sconce(band,p,mount,true);if(mounted.length>n)break}
  }
  // The attached access corridors must be as legible as the spiral itself.
  for(const st of stairs)for(const route of [st.approach,st.exit]){
   if(!Array.isArray(route))continue;
   for(let i=0;i<route.length;i+=4){const v=route[i];if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))continue;
    const [x,H,z]=v,band=sites.reduce((a,b)=>Math.abs(a.origin[1]-H)<Math.abs(b.origin[1]-H)?a:b);
    for(const d of [0,1,2,3]){const k=DIRS[d],p=[Math.floor(x)+k[0],Math.floor(H)+2,Math.floor(z)+k[2]],n=mounted.length;sconce(band,p,d,true);if(mounted.length>n)break}
   }
  }
  for(const site of sites){for(const c of site.torchCandidates||[])sconce(site,c.p,c.mount);delete site.torchCandidates;
   // Also improve previously explored legacy layouts without moving geometry.
   if(legacy)for(const r of site.rooms)if(!r.imported&&r.id!=='hub'){
    for(const side of [-1,1])sconce(site,[r.x+side*r.rx,r.y+2,r.z-2],side>0?0:1)
   }
  }
  // A later access flight can intersect incidental trim or lamps. Do not
  // advertise a native device if its final generated marker was superseded.
  const fixtureOK=f=>markersOf({p:f.slice(0,3),kind:f[3],dir:f[4],mount:5,...f[5],value:f[6]?15:0}).every(([x,y,z,id])=>{
   const rows=chunks.get(div(x,16)+','+div(y,16)+','+div(z,16))??[];
   for(let i=rows.length-1;i>=0;i--){const {b,m,onlyRock}=rows[i];if(x>=b[0]&&x<b[3]&&y>=b[1]&&y<b[4]&&z>=b[2]&&z<b[5]&&!onlyRock)return m===id}return false
  });
  for(const f of fixtures)if(f[3]==='walltorch'&&fixtureOK(f)){
   const p=f.slice(0,3),b=p.map((v,i)=>v+DIRS[f[5].mount][i]);if(!cube(stamped(b)))appendStamp(p,'air')
  }
  const live=fixtures.filter(f=>legacy&&f[3]!=='walltorch'||fixtureOK(f)),positions=new Set(live.map(f=>f.slice(0,3).join()));
  if(!legacy)for(const s of sites){s.design.devices=s.design.devices.filter(d=>positions.has(d.at.map((v,i)=>v+s.origin[i]).join()));s.caches=s.caches.filter(c=>positions.has(c.p.join()))}
  this.stats.built++;return {cx,cz,sites,stairs,fixtures:live,chunks,entrance:e,cave:buried,access,layoutVersion:legacy?1:2}
 }
 build(base,cx,cy,cz,I,reg,architecture=null){
  const x=cx*16,y=cy*16,z=cz*16;if(y+16<=-208||y>128)return base;
  // Cheap rejection on the surface; only actual access shafts require a plan.
  const sx=div(x),sz=div(z),b=[x,y,z,x+16,y+16,z+16];
  if(y>=-72){const e=this.entrance(sx,sz),c=this.cave(sx,sz),a=this.access(sx,sz);if(![e,c,a].some(s=>s&&overlap(s.box,b)))return base}
  let out=base,touched=architecture??new Uint8Array(4096),writable=false;
  // Border corridor rectangles can overlap the neighboring owner's edge by one cell.
  for(let a=sx-1;a<=sx+1;a++)for(let d=sz-1;d<=sz+1;d++){
   if(a!==sx&&x!==sx*128&&x+16!==(sx+1)*128)continue;if(d!==sz&&z!==sz*128&&z+16!==(sz+1)*128)continue;
   if(y>=-72&&(a!==sx||d!==sz))continue;
   const rows=(y>=-72?this.getShallow(a,d):this.get(a,d)).chunks.get(cx+','+cy+','+cz);if(!rows)continue;
   for(const r of rows){const q=r.b,m=typeof r.m==='object'?reg.compose(r.m.material,r.m.shape,r.m.rot).id:typeof r.m==='number'?r.m:I[r.m]??I.masonry;
    // Reinforce an authored room shell across natural voids, but do not
    // close earlier authored air/corridors (onlyRock preserves them).
    if(!writable){out=typeof out==="number"?new Uint32Array(4096).fill(out):Uint32Array.from(out);writable=true;}
    // Device IDs may exceed Uint16; promote existing arrays as required.
    if(m>65535&&out instanceof Uint16Array)out=Uint32Array.from(out);
    for(let Y=Math.max(y,q[1]);Y<Math.min(y+16,q[4]);Y++)for(let Z=Math.max(z,q[2]);Z<Math.min(z+16,q[5]);Z++)for(let X=Math.max(x,q[0]);X<Math.min(x+16,q[3]);X++){const i=X-x+16*(Z-z+16*(Y-y));if(!r.onlyRock||!touched[i]||out[i]!==I.air&&out[i]!==I.water){out[i]=m;touched[i]=1}}
   }
  }this.stats.chunkHits++;return out
 }
 byId(id){const m=/^uw\.(-?\d+)\.(-?\d+)\.([012])$/.exec(id);return m?this.get(+m[1],+m[2]).sites[+m[3]]:null}
 range(x,y,z,radius=80){if(y> -65)return [];const out=[];for(let a=div(x-radius);a<=div(x+radius);a++)for(let b=div(z-radius);b<=div(z+radius);b++)for(const site of this.get(a,b).sites)if(Math.abs(site.entry[1]-y)<27)out.push(site);return out}
 nearbyFixtures(x,y,z,radius=55){const out=[];for(let a=div(x-radius);a<=div(x+radius);a++)for(let b=div(z-radius);b<=div(z+radius);b++){if(y>-65){const es=[this.entrance(a,b),this.cave(a,b),this.access(a,b)];if(!es.some(e=>e&&Math.hypot(e.x-x,e.z-z)<radius+18&&y>=e.box[1]-2&&y<=e.box[4]+2))continue}for(const f of (y>-65?this.getShallow(a,b):this.get(a,b)).fixtures)if(Math.hypot(f[0]-x,f[2]-z)<radius&&Math.abs(f[1]-y)<20)out.push(f)}return out}
 caveEntrances(x,z,radius=300){const out=[];for(let a=div(x-radius-115);a<=div(x+radius+115);a++)for(let b=div(z-radius-115);b<=div(z+radius+115);b++){const e=this.access(a,b);if(e&&Math.hypot(e.surface[0]-x,e.surface[2]-z)<=radius)out.push({id:'uwcave.'+a+'.'+b,entry:e.surface,name:e.name+' · Underworld passage',cave:true})}return out}
 entrances(x,z,radius=300){const out=[];for(let a=div(x-radius);a<=div(x+radius);a++)for(let b=div(z-radius);b<=div(z+radius);b++){const e=this.entrance(a,b);if(e&&Math.hypot(e.entry[0]-x,e.entry[2]-z)<=radius)out.push({...e,legacy:this.legacy.has(key(a,b))})}return out}
}
