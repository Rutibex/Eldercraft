// Seed-baked settlement platforms and continuous surrounding terrain aprons.
// The blend is evaluated at shared world vertices, never independently per
// chunk or only in the street/lot columns.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const smooth=x=>{const t=clamp(x,0,1);return t*t*(3-2*t)}
const key=(x,z)=>x+','+z,cell=64
export function surveyUrbanGrades(g,planner){
 for(const t of g.districts.towns){
  const n=g.nodes[t.index];if(!['capital','town','village'].includes(n.kind))continue
  let relief=0
  for(const d of [0,24,56])for(let k=0;k<16;k++){
   const a=k*Math.PI/8,dx=Math.cos(a),dz=Math.sin(a),r=(t.radius+d)/Math.max(Math.abs(dx),Math.abs(dz))
   const x=Math.round(n.x+dx*r),z=Math.round(n.z+dz*r)
   if(planner.isHeritage(x,z))continue
   relief=Math.max(relief,Math.abs(planner.vertex(x,z)-n.y))
  }
  // Wide on steep sites, narrower on naturally level ground. At least 60m
  // prevents the raised/lowered platform from meeting a vertical terrain seam.
  t.apron=Math.ceil(clamp(48+3.2*relief,n.kind==='capital'?86:64,270)/8)*8
 }
}
export class UrbanGrade{
 constructor(graph){
  this.tiles=new Map();this.roads=new Map();this.startZ=graph.terrainVersion===6?-190:0;this.metropolis=!!graph.districts?.towns?.some(t=>t.metropolis)
  for(const t of graph.districts?.towns||[]){
   if(!t.apron)continue
   const n=graph.nodes[t.index],r=t.radius+1,extent=r+t.apron,rec={x:n.x,z:n.z,y:n.y,r,w:t.apron}
   for(let Z=Math.floor((n.z-extent)/cell);Z<=Math.floor((n.z+extent)/cell);Z++)for(let X=Math.floor((n.x-extent)/cell);X<=Math.floor((n.x+extent)/cell);X++){
    const k=key(X,Z);if(!this.tiles.has(k))this.tiles.set(k,[]);this.tiles.get(k).push(rec)
   }
  }
 }
 rows(x,z){return this.tiles.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[]}
 // Soft earthworks along road shoulders in the same apron. Preserve actual
 // bridges and do not change terrain outside the settlement influence.
 attachRoads(graph){
  this.roads.clear();const pad=24
  for(const e of graph.edges)for(let i=1;i<e.path.length;i++){
   const a=e.path[i-1],b=e.path[i];if(a[3]||b[3])continue;
   if(Math.max(this.influence(a[0],a[2]),this.influence(b[0],b[2]),this.influence((a[0]+b[0])/2,(a[2]+b[2])/2))<.04)continue;
   const rec={a,b};for(let z=Math.floor((Math.min(a[2],b[2])-pad)/cell);z<=Math.floor((Math.max(a[2],b[2])+pad)/cell);z++)for(let x=Math.floor((Math.min(a[0],b[0])-pad)/cell);x<=Math.floor((Math.max(a[0],b[0])+pad)/cell);x++){const k=key(x,z);if(!this.roads.has(k))this.roads.set(k,[]);this.roads.get(k).push(rec)}
  }
 }
 shoulder(x,z){
  let best=null;
  for(const {a,b} of this.roads.get(key(Math.floor(x/cell),Math.floor(z/cell)))||[]){
   const dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-a[0]-t*dx,z-a[2]-t*dz);
   if(d<24&&(!best||d<best.d))best={d,y:(a[1]+t*(b[1]-a[1]))/2}
  }return best;
 }

 distance(r,x,z){return Math.max(Math.abs(x-r.x),Math.abs(z-r.z))-r.r}
 // Never alter the established starting glade or its immediate cave circuit.
 startFade(x,z){return smooth((Math.hypot(x,z-this.startZ)-(this.metropolis?70:34))/(this.metropolis?28:35))}
 influence(x,z){let max=0;for(const r of this.rows(x,z)){const d=this.distance(r,x,z);max=Math.max(max,1-smooth(d/r.w))}return max*this.startFade(x,z)}
 core(x,z){return this.rows(x,z).some(r=>this.distance(r,x,z)<=0)}
 protected(x,z){return this.rows(x,z).some(r=>this.distance(r,x,z)<=Math.min(42,r.w*.45))&&this.startFade(x,z)>.99}
 grade(x,z,natural){
  const rows=this.rows(x,z);if(!rows.length)return natural
  // Core floor is authoritative, even when two apron influences overlap.
  let weight=0,sum=0,remaining=1,nearest=Infinity
  for(const r of rows){
   const d=this.distance(r,x,z),w=1-smooth(d/r.w)
   if(w<=0)continue
   if(d<=0)return Math.round((natural+(r.y-natural)*this.startFade(x,z))*4)/4
   nearest=Math.min(nearest,d)
   // Weight the overlapping apron targets smoothly; no nearest-town seam.
   weight+=w;sum+=w*r.y;remaining*=1-w
  }
  if(!weight)return natural
  const f=(1-remaining)*this.startFade(x,z)
  let y=natural+(sum/weight-natural)*f;
  const road=this.shoulder(x,z);
  if(road){const w=(1-smooth((road.d-3)/21))*smooth(nearest/5)*Math.min(1,f*1.8);y+=(road.y-y)*w}
  return Math.round(y*4)/4
 }
}
