// Original 36m neighbourhood grammars inspired by city-block composition,
// not copied game maps. Real, integer, independently positioned buildings.
import {coordinateHash} from './imperial-terrain.mjs'
import {localLot} from './streets.mjs?v=RL08B'
const names=['crooked lane','shared court','market crescent','garden close','staggered row','quadrangular court']
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const hash=(g,x,z,k)=>coordinateHash(g.seed,x,k,z,11603)
const key=(x,z)=>x+','+z
function worldAt(l,b,u,v){return [l.x+b.ux*u+b.vx*v,l.z+b.uz*u+b.vz*v]}
function rect(l,t,pad=0){
 const b=localLot(l,t);let u0=-b.width,u1=b.width,v0=-b.front-(t.guildOffice?1:0),v1=b.back
 for(const w of l.wings||[]){if(w.side<0)u0-=w.depth;else u1+=w.depth;v0=Math.min(v0,w.from);v1=Math.max(v1,w.to)}
 if(l.special==='gallery'){u0=Math.min(u0,-8);u1=Math.max(u1,8)}
 if(l.special==='estate'){u0=Math.min(u0,-7);u1=Math.max(u1,7)}
 const a=worldAt(l,b,u0,v0),c=worldAt(l,b,u1,v1)
 return [Math.min(a[0],c[0])-pad,Math.min(a[1],c[1])-pad,Math.max(a[0],c[0])+pad,Math.max(a[1],c[1])+pad]
}
function occupancy(initial){const tiles=new Map(),rows=new Map(),keys=a=>{const out=[];for(let z=Math.floor(a[1]/32);z<=Math.floor(a[3]/32);z++)for(let x=Math.floor(a[0]/32);x<=Math.floor(a[2]/32);x++)out.push(key(x,z));return out};
 const set=(l,a)=>{rows.set(l,a);for(const k of keys(a)){if(!tiles.has(k))tiles.set(k,new Map());tiles.get(k).set(l,a)}};
 const del=l=>{const a=rows.get(l);if(a){for(const k of keys(a))tiles.get(k)?.delete(l);rows.delete(l)}};
 for(const [l,a] of initial)set(l,a);
 return {set,delete:del,hit:a=>keys(a).some(k=>[...(tiles.get(k)?.values()??[])].some(b=>hit(a,b)))}
}
const hit=(a,b,m=0)=>a[0]<=b[2]+m&&a[2]>=b[0]-m&&a[1]<=b[3]+m&&a[3]>=b[1]-m
function makeWings(t,b,code){
 if(code%5===0||t.plan.length<5)return []
 const sides=code%3===0?[-1,1]:[code%2?1:-1],out=[]
 for(const side of sides){
  const i=side<0?0:t.plan[0].length-1,slots=[]
  for(let j=1;j<t.plan.length-1;j++)if(t.plan[j][i]==='.'&&t.plan[j][i+(side<0?1:-1)]==='.'){
   const v=j+1-b.front,from=Math.max(-b.front+1,v-2),to=Math.min(b.back-1,v+2)
   if(v>from&&v<to&&to-from>=3)slots.push({side,from,to,door:v,depth:3,rounded:code%4===0})
  }
  if(slots.length)out.push(slots[code%slots.length])
 }
 return out
}
function moduleFor(g,n,l){
 const i=Math.floor((l.x-n.x-9)/18),j=Math.floor((l.z-n.z-9)/18),a=Math.floor(i/2),b=Math.floor(j/2),x=n.x+a*36+18,z=n.z+b*36+18,kind=hash(g,x,z,121)%names.length
 return {x,z,kind,name:names[kind]}
}
function face(dx,dz){return Math.abs(dx)>=Math.abs(dz)?(dx<0?3:1):(dz<0?2:0)}
// Rasterise true surveyed incoming road segments and protected patrol lanes.
function roadMask(g,n,r){
 const m=new Set()
 function add(x,z,rad){for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++)if(Math.max(Math.abs(x+dx-n.x),Math.abs(z+dz-n.z))<=r+4)m.add(key(x+dx,z+dz))}
 for(const e of g.edges)for(let k=1;k<e.path.length;k++){
  const a=e.path[k-1],b=e.path[k],d=Math.hypot(b[0]-a[0],b[2]-a[2]);if(Math.min(Math.abs(a[0]-n.x)+Math.abs(a[2]-n.z),Math.abs(b[0]-n.x)+Math.abs(b[2]-n.z))>2*r+80)continue
  for(let j=0;j<=Math.max(1,Math.ceil(d));j++){const f=j/Math.max(1,Math.ceil(d));add(Math.round(a[0]+(b[0]-a[0])*f),Math.round(a[2]+(b[2]-a[2])*f),e.rank===3?2:1)}
 }
 add(n.x,n.z,4);if(n.name==='Malidor'&&r>150)for(let x=-84;x<=84;x++)for(let z=-84;z<=84;z++)if(x*x+z*z<=84*84)m.add(key(x,z-190))
 // Existing city guard patrols stay in their central lanes.
 if(n.kind==='capital'||n.kind==='town')for(let d=-18;d<=18;d++)for(const a of [-18,0,18]){add(n.x+a,n.z+d,0);add(n.x+d,n.z+a,0)}
 return m
}
function blocksRoad(a,mask){for(let z=a[1];z<=a[3];z++)for(let x=a[0];x<=a[2];x++)if(mask.has(key(x,z)))return true;return false}
function paving(g,n,t,lots,types,modules,reservations){
 const R=t.radius,S=2*R+1,N=S*S,solid=new Uint8Array(N),tiles=new Uint8Array(N),prev=new Int32Array(N).fill(-2),q=new Int32Array(N)
 const at=(x,z)=>x<n.x-R||x>n.x+R||z<n.z-R||z>n.z+R?-1:x-n.x+R+S*(z-n.z+R)
 const pos=i=>[n.x-R+i%S,n.z-R+Math.floor(i/S)]
 const put=(x,z)=>{const i=at(x,z);if(i>=0)solid[i]=1};if(n.name==='Malidor'&&R>150)for(let x=-84;x<=84;x++)for(let z=-84;z<=84;z++)if(x*x+z*z<=84*84)put(x,z-190)
 // Actual building floor footprints, plus usable projecting wing rooms.
 for(const l of lots){
  const b=localLot(l,types[l.type]);for(let u=-b.width;u<=b.width;u++)for(let v=-b.front;v<=b.back;v++)put(...worldAt(l,b,u,v))
  for(const w of l.wings||[])for(let i=1;i<=w.depth;i++)for(let v=w.from;v<=w.to;v++)put(...worldAt(l,b,w.side*(b.width+i),v))
  if(l.special==='estate')for(let u=-7;u<=7;u++)if(Math.abs(u)>=5)for(let v=-4;v<=4;v++)put(...worldAt(l,b,u,v))
 }
 for(const r of reservations){const [x,y,z]=r.origin,d=r.size;if(!d)continue;for(let i=0;i<d[0];i++)for(let j=0;j<d[2];j++)put(x+i,z+j)}
 for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){const i=at(n.x+x,n.z+z);if(i>=0&&!solid[i])tiles[i]=2}
 const start=at(n.x,n.z);if(start<0)return []
 let tail=0,head=0;q[tail++]=start;prev[start]=-1
 const directions=[[1,0],[0,1],[-1,0],[0,-1]]
 while(head<tail){
  const i=q[head++],[x,z]=pos(i),r=hash(g,x,z,77)%4
  for(let k=0;k<4;k++){const [dx,dz]=directions[(r+k)%4],j=at(x+dx,z+dz);if(j<0||solid[j]||prev[j]!==-2)continue;prev[j]=i;q[tail++]=j}
 }
 function route(x,z){let i=at(x,z);if(i<0||prev[i]===-2)return false
  const chain=[];for(;i>=0&&!tiles[i];i=prev[i]){tiles[i]=1;chain.push(i)}
  // Widen only after the complete path has been traced to its connected
  // destination; otherwise the next predecessor would falsely end the route.
  for(const cell of chain){const [X,Z]=pos(cell);for(const [dx,dz] of directions){const j=at(X+dx,Z+dz);if(j>=0&&!solid[j]&&tiles[j]===0&&hash(g,X+dx,Z+dz,78)%3!==0)tiles[j]=1}}
  return true
 }
 // Mark every real approach, not just a line between grid centres.
 let accessible=0
 for(const l of lots){const b=localLot(l,types[l.type]);if(route(b.door[0]-b.vx,b.door[1]-b.vz))accessible++}
 for(const r of reservations){const [x,,z]=r.origin;route(x+Math.floor(r.size[0]/2),z-2)}
 for(const m of modules){
  if(![1,2,3,5].includes(m.kind))continue
  if(!route(m.x,m.z))continue
  const rad=m.kind===2?4:3
  for(let x=-rad;x<=rad;x++)for(let z=-rad;z<=rad;z++){
   if(m.kind!==3&&x*x+z*z>rad*rad+1)continue
   const i=at(m.x+x,m.z+z);if(i>=0&&!solid[i]&&(m.kind!==3||!tiles[i]))tiles[i]=m.kind===3?3:2
  }
 }
 const rows=[]
 for(let z=0;z<S;z++)for(let x=0;x<S;){const a=x,kind=tiles[x+z*S];while(x<S&&tiles[x+z*S]===kind)x++;if(kind)rows.push([z-R,a-R,x-R-1,kind])}
 t.accessible=accessible;t.pathCells=tiles.reduce((a,b)=>a+Number(!!b),0)
 return rows
}
export function urbanize(g){
 const d=g.districts,types=d.types,oldLots=d.lots,newLots=[],infill=Object.values(types).filter(t=>t.urbanInfill).sort((a,b)=>a.id.localeCompare(b.id))
 for(const t of d.towns){
  const n=g.nodes[t.index],lots=oldLots.slice(t.first,t.first+t.count);t.first=newLots.length
  if(!['capital','town','village'].includes(n.kind)){newLots.push(...lots);continue}
  const res=d.guildReservations.filter(r=>r.node===n.id),reserved=res.map(r=>[r.area[0],r.area[1],r.area[2]-1,r.area[3]-1])
  const road=roadMask(g,n,t.radius),modules=new Map(),occupied=occupancy(lots.map(l=>[l,rect(l,types[l.type],1)]))
  // Original plot centres are only a placement scaffold. Pack each original
  // neighbourhood into its own courtyards, angled lanes and asymmetric gaps.
  for(const l of lots){const m=moduleFor(g,n,l);modules.set(key(m.x,m.z),m);l.block=[m.x,m.z];l.grid=[l.x,l.z]}
  for(const l of lots.slice().sort((a,b)=>hash(g,a.x,a.z,355)-hash(g,b.x,b.z,355))){
   if(l.special||types[l.type].site)continue
   const type=types[l.type],old={...l},m=modules.get(key(...l.block)),r=hash(g,l.x,l.z,118),sx=Math.sign(l.x-m.x),sz=Math.sign(l.z-m.z)
   const a=Math.atan2(l.z-m.z,l.x-m.x)+(((r>>>14)%13)-6)*.052,rad=11+(r>>>23)%6;
   const desired=[1,2,3,5].includes(m.kind)?[clamp(Math.round(m.x+Math.cos(a)*rad-l.x),-8,8),clamp(Math.round(m.z+Math.sin(a)*rad-l.z),-8,8)]:[((r>>>3)%15)-7,((r>>>9)%15)-7]
   let best=null,bestScore=Infinity
   const offsets=[];for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++)offsets.push([x,z])
   offsets.sort((a,b)=>Math.hypot(a[0]-desired[0],a[1]-desired[1])-Math.hypot(b[0]-desired[0],b[1]-desired[1])||hash(g,l.x+a[0],l.z+a[1],431)-hash(g,l.x+b[0],l.z+b[1],431))
   occupied.delete(l)
   for(const annex of [true,false]){
    for(const [dx,dz] of offsets.slice(0,72)){
     const x=old.x+dx,z=old.z+dz,preferred=[1,2,5].includes(m.kind)?face(x-m.x,z-m.z):(r+old.turn)%4
     for(const turn of [preferred,(preferred+1)%4,(preferred+3)%4,(preferred+2)%4]){
      const test={...old,x,z,turn,height:(type.district==='civic'?5:4)+((r>>>18)%4===0?1:0),roofStyle:['gable','hip','steep','cap','swept'][r%5]}
      if(annex)test.wings=makeWings(type,localLot(test,type),r);else test.wings=[];if(annex&&!test.wings.length)continue
      const a=rect(test,type,1)
      if(a[0]<n.x-t.radius+1||a[1]<n.z-t.radius+1||a[2]>n.x+t.radius-1||a[3]>n.z+t.radius-1||reserved.some(b=>hit(a,b))||occupied.hit(a)||blocksRoad(rect(test,type),road))continue
      const score=Math.hypot(dx-desired[0],dz-desired[1])+(turn===preferred?0:1.5)+(test.wings.length?0:3)+(!dx&&!dz?2:0)
      if(score<bestScore){best=test;bestScore=score}
     }
     if(best&&bestScore<1.8)break
    }
    if(best?.wings?.length)break
   }
   if(best)Object.assign(l,best)
   else{l.wings=[];l.roofStyle=['gable','hip','cap'][r%3];l.height=type.district==='civic'?5:4}
   occupied.set(l,rect(l,type,1))
  }
  // Small original infill houses are independently packed between earlier
  // parcels, not assigned to a plot centre. This makes the block forms
  // noticeably more irregular and gives larger towns narrow side lanes.
  if(n.kind!=='village'&&infill.length)for(const m of modules.values()){
   const code=hash(g,m.x,m.z,664);if(code%5===0||m.kind===3)continue;
   const type=infill[code%infill.length],candidates=[];
   for(let x=-14;x<=14;x+=2)for(let z=-14;z<=14;z+=2){
    // Leave the focal plaza and its circulation free.
    if(Math.hypot(x,z)<8&&[1,2,5].includes(m.kind))continue;
    const X=m.x+x,Z=m.z+z,h=hash(g,X,Z,665);
    candidates.push({x:X+(h%3)-1,z:Z+((h>>>4)%3)-1,rank:h});
   }
   candidates.sort((a,b)=>a.rank-b.rank);
   let found=null
   for(const c of candidates){
    const preferred=face(c.x-m.x,c.z-m.z)
    for(const turn of [preferred,(preferred+1)%4,(preferred+3)%4]){
     const l={x:c.x,z:c.z,turn,type:type.id,number:lots.length+1,grid:[m.x,m.z],block:[m.x,m.z],infill:true,height:type.urbanHeight??4,roofStyle:type.urbanStyle??'hip',wings:[]},b=localLot(l,type),a=rect(l,type,1);
     if(a[0]<n.x-t.radius+1||a[1]<n.z-t.radius+1||a[2]>n.x+t.radius-1||a[3]>n.z+t.radius-1||reserved.some(q=>hit(a,q))||occupied.hit(a)||blocksRoad(rect(l,type),road))continue;
     found=l;break
    }
    if(found)break;
   }
   if(found){lots.push(found);occupied.set(found,rect(found,type,1))}
  }
  // Guild reservations retain the exact authored dimensions and address.
  for(const r of res){const design=g.__records?.[r.id]?.design;r.size=design?.size??r.size??[r.area[2]-r.area[0]-6,12,r.area[3]-r.area[1]-6]}
  t.blocks=[...modules.values()].map(m=>[m.x,m.z,m.name]);t.paving=paving(g,n,t,lots,types,[...modules.values()],res)
  t.urban=true;t.count=lots.length;newLots.push(...lots)
 }
 d.lots=newLots;return g
}
