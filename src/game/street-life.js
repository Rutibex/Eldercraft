// IW24: real, named census residents take public walks along the generated
// paving network. Routes are derived from the immutable archived district,
// cached per nearby settlement, and never create duplicate citizens.
const StreetLife=(()=>{
 const hash=k=>{let h=2166136261;for(const c of String(k))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 const daylight=hour=>{const h=((hour%24)+24)%24;return h>=6&&h<18.5};
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]],key=(x,z)=>x+','+z;
 let graph,census,sites=new Map(),townCache=new Map(),byId=new Map();
 function sync(g){
  if(g===graph&&g?.census===census)return;
  graph=g;census=g?.census;sites=new Map();townCache=new Map();byId=new Map();
  for(const [id,a] of Object.entries(census?.sites||{})){if(!/^[-0-9]+,[-0-9]+$/.test(id))continue;let rows=sites.get(a.node);if(!rows)sites.set(a.node,rows=[]);rows.push([id,a])}
 }
 function walkGrid(g,t,n=g?.nodes?.[t?.index]){
  const set=new Set();if(!t||!Number.isFinite(n?.x)||!Number.isFinite(n?.z))return set;
  if(t.paving?.length){
   for(const [z,x0,x1,k] of t.paving)if(k!==3)for(let x=x0;x<=x1;x++)set.add(key(n.x+x,n.z+z));
  }else{
   // Earlier town archives have grid lanes instead of baked paving rows.
   for(let z=-t.radius+1;z<t.radius;z++)for(let x=-t.radius+1;x<t.radius;x++)
    if(Math.min(Math.abs(x-18*Math.round(x/18)),Math.abs(z-18*Math.round(z/18)))<=1)set.add(key(n.x+x,n.z+z));
  }
  // The station's red-capped post occupies a real cell.
  set.delete(key(n.x+2,n.z));return set;
 }
 function closest(grid,x,z,r=5){
  let best=null,d=Infinity;
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(grid.has(key(x+i,z+j))&&i*i+j*j<d){d=i*i+j*j;best=[x+i,z+j]}
  return best
 }
 function makeRoute(grid,start,id,y,radius){
  const q=[start],prev=new Map([[key(...start),null]]),distance=new Map([[key(...start),0]]);let goal=null,best=-Infinity;
  const range=Math.min(36,Math.max(9,Math.round(radius*.55))),minimum=Math.min(14,range-3);
  for(let i=0;i<q.length&&i<1800;i++){
   const a=q[i],k=key(...a),n=distance.get(k);if(n>=minimum){
    const score=n/Math.max(1,range)*.7+(hash(id+':'+k)%1000)/1000*.6;
    if(score>best){best=score;goal=a}
   }
   if(n>=range)continue;
   const rotate=hash(id+k)%4;
   for(let j=0;j<4;j++){const [dx,dz]=dirs[(j+rotate)%4],b=[a[0]+dx,a[1]+dz],k2=key(...b);if(!grid.has(k2)||prev.has(k2))continue;prev.set(k2,a);distance.set(k2,n+1);q.push(b)}
  }
  if(!goal)return null;
  const path=[];for(let at=goal;at;at=prev.get(key(...at)))path.push(at);path.reverse();
  // Out and back on the public route. Every consecutive point is one
  // native metre away, including the closing edge of the loop.
  return [...path,...path.slice(1,-1).reverse()].map(([x,z])=>[x+.5,y,z+.5])
 }
 function makeTown(g,t){
  const n=g.nodes[t.index],grid=walkGrid(g,t,n),out=[];
  if(!grid.size)return out;
  const houses=(sites.get(n.id)||[]).slice().sort((a,b)=>hash(a[0])-hash(b[0]));
  for(const [siteId,a] of houses){
   const choices=a.staff.filter(id=>{const p=census.people[id];return p?.role==='Resident'&&!globalThis.MaxxiaRadiant?.managed(id)&&!p.authored&&p.home===p.work&&!p.patrol}).sort((a,b)=>hash(a)-hash(b));
   if(!choices.length)continue;
   const start=closest(grid,a.x,a.z,7);if(!start)continue;
   // Every available household contributes walkers by day: up to three in
   // capitals, two in smaller settlements, drawn from the real census.
   for(const id of choices.slice(0,n.kind==='capital'?3:2)){
    const p=census.people[id],points=makeRoute(grid,start,id,n.y,t.radius);if(!points)continue;
    const route={id,points,home:a,p:{...p,street:true},speed:.90+hash(id+':pace')%29/100,phase:hash(id+':phase')%points.length};
    out.push(route);byId.set(id,route)
   }
  }
  return out
 }
 function town(g,t){const id=g.nodes[t.index].id;let a=townCache.get(id);if(!a){a=makeTown(g,t);townCache.set(id,a)}return a}
 function sample(r,clock=0){const L=r.points.length,pos=((clock*r.speed+r.phase)%L+L)%L,i=Math.floor(pos),a=r.points[i],b=r.points[(i+1)%L],f=pos-i;
  return {p:a.map((v,k)=>v+(b[k]-v)*f),yaw:Math.atan2(b[0]-a[0],b[2]-a[2]),index:i,next:(i+1)%L}
 }
 function nearby(g,feet,clock=0,hour=12){
  sync(g);const routes=[],ids=new Set();if(!g?.districts||!census||!daylight(hour))return {routes,ids};
  for(const t of g.districts.towns){const n=g.nodes[t.index];if(!['capital','town','village'].includes(n.kind)||Math.max(Math.abs(feet[0]-n.x),Math.abs(feet[2]-n.z))>t.radius+44||Math.abs(feet[1]-n.y)>35)continue;
   for(const r of town(g,t)){ids.add(r.id);routes.push(r)}
  }return {routes,ids}
 }
 function position(id,clock=0,hour=12){if(!daylight(hour))return null;sync(globalThis.iw07Network);const r=byId.get(id);return r?sample(r,clock).p:null}
 function inspect(g,t){sync(g);return town(g,t)}
 return {daylight,nearby,sample,position,inspect,walkGrid}
})();
globalThis.MaxxiaStreetLife=StreetLife;
