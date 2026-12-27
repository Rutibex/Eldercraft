import {fittings} from './streets.mjs'
import {urbanize} from './urban-layout.mjs'
import {UrbanGrade,surveyUrbanGrades} from './urban-grade.mjs'
import {underworks} from './underworks.mjs'
import {planner,site,point,anchors} from './survey.mjs'
import {provincial} from './provincial.mjs'
import {planPOIs,poiFixtures} from './poi-system.mjs'
import {coordinateHash} from './imperial-terrain.mjs'
const wards=['market','homes','craft','civic']
const sizes={capital:5,town:3,village:1,poi:1}
const sq=(x,z)=>Math.max(Math.abs(x),Math.abs(z))
const roll=(g,n,i)=>coordinateHash(g.seed,n.x,i,n.z,8008)
export function districts(g,records){
 const types=Object.values(records).filter(r=>r.kind==='building').sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
 const towns=[],lots=[],counts={},guildReservations=[]
 for(const [index,n] of g.nodes.entries()){
  const bound=types.filter(t=>'content:'+t.site===n.id)
  if(!sizes[n.kind]||n.kind==='poi'&&(!bound.length||n.layer!=='surface'))continue
  const rings=sizes[n.kind],radius=rings*18+2
  const town={index,radius,first:lots.length,count:0}
  towns.push(town)
  const sections=[]
  for(const e of g.edges)for(let k=1;k<e.path.length;k++){
   const a=e.path[k-1],b=e.path[k]
   if(sq(a[0]-n.x,a[2]-n.z)<radius+36)sections.push([a,b])
  }
  const offset=roll(g,n,0)%4
  const district=(i,j)=>wards[((i<0?0:1)+(j<0?0:2)+offset)%4]
  let plots=[]
  for(let i=-rings;i<rings;i++)for(let j=-rings;j<rings;j++){
   const x=n.x+i*18+9,z=n.z+j*18+9
   // Leave the edge clear of through traffic and the central station.
   if(rings>1&&sections.some(([a,b])=>{
    const vx=b[0]-a[0],vz=b[2]-a[2],t=Math.max(0,Math.min(1,((x-a[0])*vx+(z-a[2])*vz)/(vx*vx+vz*vz||1)))
    return sq(x-a[0]-vx*t,z-a[2]-vz*t)<8.6
   }))continue
   const rank=roll(g,n,5000+100*i+j)
   plots.push({x,z,rank,ward:district(i,j),d:Math.abs(i+.5)+Math.abs(j+.5)})
  }
  plots.sort((a,b)=>a.d-b.d||a.rank-b.rank)
  if(n.kind==='capital'){
   const halls=Object.values(records).filter(r=>r.kind==='poi'&&r.urbanHall&&r.province===n.province).sort((a,b)=>a.id.localeCompare(b.id));
   for(const r of halls){
    const [w,h,d]=r.design.size,available=new Set(plots.map(q=>q.x+','+q.z));
    const candidates=plots.filter(q=>[[18,0],[0,18],[18,18]].every(([dx,dz])=>available.has((q.x+dx)+','+(q.z+dz)))&&Math.max(Math.abs(q.x+9-n.x),Math.abs(q.z+9-n.z))>=36);
    candidates.sort((a,b)=>Math.abs(Math.hypot(a.x+9-n.x,a.z+9-n.z)-48)-Math.abs(Math.hypot(b.x+9-n.x,b.z+9-n.z)-48)||a.rank-b.rank);
    const q=candidates[0];if(!q)continue;
    const x=q.x-9+Math.floor((36-w)/2),z=q.z-9+Math.floor((36-d)/2)+1;
    guildReservations.push({id:r.id,node:n.id,town:n.name,province:n.province,origin:[x,n.y-1,z],size:[w,h,d],plots:[[q.x,q.z],[q.x+18,q.z],[q.x,q.z+18],[q.x+18,q.z+18]],area:[q.x-9,q.z-9,q.x+27,q.z+27]});
    plots=plots.filter(p=>!(p.x>=q.x&&p.x<=q.x+18&&p.z>=q.z&&p.z<=q.z+18));
   }
  }
  const officeTypes=n.kind==='capital'?types.filter(t=>t.guildOffice&&t.provinces?.includes(n.province)):[],officePlots=new Map();
  for(const office of officeTypes){let k=plots.findIndex((q,i)=>!officePlots.has(i)&&q.ward===office.district);if(k<0)k=plots.findIndex((q,i)=>!officePlots.has(i));if(k>=0)officePlots.set(k,office)}
  const eligible=types.filter(t=>!t.urbanInfill&&!t.guildOffice&&(!t.role||t.role==='ordinary')&&!t.site&&(!t.provinces||t.provinces.includes(n.province)))
  const used={}
  for(const [k,q] of plots.entries()){
   if(n.kind==='poi'&&k>=bound.length)break
   if(k>=3&&!officePlots.has(k)&&q.rank%100<(rings===5?18:26))continue
   const ward=rings===1?['homes','market','craft','civic'][k%4]:q.ward
   const available=eligible.filter(t=>!t.maxCopies||(counts[t.id]||0)<t.maxCopies)
   const pool=available.filter(t=>t.district===ward)
   const options=pool.length?pool:available
   const office=officePlots.get(k);
   const pick=bound[k]??office??options.slice().sort((a,b)=>(used[a.id]||0)-(used[b.id]||0)||(counts[a.id]||0)-(counts[b.id]||0)||
    roll(g,n,q.rank+types.indexOf(a))-roll(g,n,q.rank+types.indexOf(b)))[0]
   if(!pick)continue
   used[pick.id]=(used[pick.id]||0)+1;counts[pick.id]=(counts[pick.id]||0)+1
   const {x,z}=q
   const turn=q.rank%2===0?(z>n.z?0:2):(x>n.x?1:3)
   lots.push({x,z,turn,type:pick.id,number:++town.count})
  }
 }
 g.districts={types:Object.fromEntries(types.map(t=>[t.id,{...t,owner:t.ownerId?records[t.ownerId].name:t.owner}])),towns,lots,guildReservations,interiorVersion:2,urbanVersion:1}
 const terrain=planner(g.seed);surveyUrbanGrades(g,terrain);const grade=new UrbanGrade(g);terrain.civicGrade=grade;terrain.vertexMemo.clear();
 // Grade approach roads to the district platform. Keep the route graph and stop positions.
 for(const edge of g.edges){
  for(const v of edge.path){
   if(grade.influence(v[0],v[2])>0){v[1]=Math.round(terrain.vertex(v[0],v[2])*2);if(grade.core(v[0],v[2]))v[3]=0;}
   else for(const t of towns){const n=g.nodes[t.index];if(!t.apron&&sq(v[0]-n.x,v[2]-n.z)-t.radius<=16){v[1]=n.y*2;v[3]=0;break}}
  }
  for(const reverse of [false,true]){
   const path=reverse?[...edge.path].reverse():edge.path
   for(let i=1;i<path.length;i++){
    const v=path[i],u=path[i-1]
    if(grade.protected(v[0],v[2])||towns.some(t=>{const n=g.nodes[t.index];return !t.apron&&sq(v[0]-n.x,v[2]-n.z)<=t.radius+16}))continue
    const limit=Math.floor(.6*Math.hypot(u[0]-v[0],u[2]-v[2]))
    v[1]=Math.max(u[1]-limit,Math.min(u[1]+limit,v[1]))
   }
  }
  edge.bridges=edge.path.filter((v,i)=>v[3]&&!edge.path[i-1]?.[3]).length
 }
 grade.attachRoads(g);terrain.vertexMemo.clear();
 remnants(g,types)
 underworks(g,records,planner(g.seed))
 provincial(g,types);urbanize(g);fittings(g)
 if(g.__plan&&Object.values(records).some(r=>r.kind==='poi'&&r.design)){
  g.pois=planPOIs(g.__plan,g,records,terrain,anchors)
  g.districts.fixtures.push(...poiFixtures(g.pois))
  for(const r of g.pois.unplaced)g.__plan.issues.push(r.name+' — '+r.reason)
 }
 return g
}

// Optional remnants occupy surveyed clearings, never transit nodes. A poor
// match simply leaves an empty stretch of countryside.
function remnants(g,types){
 const options=types.filter(t=>t.role==='ruin'&&!t.site)
 if(!options.length)return
 const p=planner(g.seed),out=g.districts.remnants=[]
 for(const n of g.nodes.filter(a=>a.kind==='capital')){
  const pool=options.filter(t=>!t.provinces||t.provinces.includes(n.province))
  if(!pool.length)continue
  for(let j=0;j<2;j++)for(let k=0;k<36;k++){
   const key=roll(g,n,10300+j*40+k),a=key/4294967296*Math.PI*2,r=350+(key%1250)
   const x=n.x+Math.round(Math.cos(a)*r),z=n.z+Math.round(Math.sin(a)*r)
   if(g.nodes.some(q=>sq(x-q.x,z-q.z)<155)||out.some(q=>sq(x-q.x,z-q.z)<200))continue
   if(g.edges.some(e=>e.path.some(v=>sq(x-v[0],z-v[2])<30)))continue
   const t=site(p,x,z,8)
   if(t.province!==n.province||t.type==='edge'||t.type==='water'||t.type==='reserved'||t.relief>8)continue
   // Prefer inland approaches for the stair and the buried chambers.
   let dry=true
   for(let dx=16;dx<=136&&dry;dx+=10)for(let dz=-17;dz<=43;dz+=10){
    const q=point(p,x+dx,z+dz)
    if(q.type!=='dry'||q.h-q.water<2||q.h<t.h-13){dry=false;break}
   }
   if(!dry)continue
   const type=pool[key%pool.length]
   out.push({x,z,y:Math.ceil(t.h),province:n.province,name:type.name,lot:{x,z,type:type.id,number:j+1,turn:key%4,special:'ruin',weather:key%997}})
   break
  }
 }
}
