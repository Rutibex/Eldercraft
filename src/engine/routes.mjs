// Only site centres are needed. Roads and services never inspect rooms or doors.
import {planner} from './survey.mjs?v=RL08A'
import {heritageDistance} from './imperial-provinces.mjs?v=BL09'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const mix=(a,b,t)=>a+(b-a)*t
const round=Math.round
export function routes(plan,progress=()=>{}){
 const p=planner(plan.seed)
 const nodes=plan.sites.map(({id,name,x,z,kind,layer,province})=>{
  const h=p.vertex(x,z)
  return {id,name,x,z,kind,layer,province,y:Math.ceil(Math.max(h,p.waterSurface(x,z,h)+1))}
 })
 const caps=nodes.filter(n=>n.kind==='capital'),edges=[],seen=new Set()
 function connect(a,b,rank,express=false){
  const i=nodes.indexOf(a),j=nodes.indexOf(b),key=[Math.min(i,j),Math.max(i,j),express].join('/')
  if(seen.has(key))return
  seen.add(key)
  const d=distance(a,b)
  let service=express?'Guild portal':rank===3?'Imperial coach':rank===2?'Caravan':'Wagon'
  if(!express){
   if([a,b].some(n=>n.layer==='sky'))service='Airship'
   else if([a,b].some(n=>n.layer==='underwater'))service='Diving bell'
   else if(a.province==='isles'||b.province==='isles')service=d>2200?'Packet ship':'Ferry'
  }
  let path=[],bridges=0,length=0
  if(!express&&['Imperial coach','Caravan','Wagon'].includes(service)){
   // Compare three lateral alternatives per corridor section. Preserve the heritage sites.
   const count=Math.max(1,Math.ceil(d/112)),points=[a]
   for(let k=1;k<count;k++){
    const t=k/count,last=points.at(-1)
    let best,score=Infinity
    for(const off of [0,42,-42]){
     const x=round(mix(a.x,b.x,t)+off*(b.z-a.z)/d),z=round(mix(a.z,b.z,t)-off*(b.x-a.x)/d)
     if(heritageDistance(x,z)<90)continue
     const h=p.raw(x,z),cost=distance(last,{x,z})+Math.abs(h-last.y)*2+Math.abs(off)*.19+(h<2?85:0)
     if(cost<score){score=cost;best={x,z,y:h}}
    }
    if(!best){service='Airship';break}
    points.push(best)
   }
   points.push(b)
   if(service!=='Airship'){
    path=[[a.x,a.y*2,a.z,0]]
    let wet=0
    for(let k=1;k<points.length;k++){
     const u=points[k-1],v=points[k],len=distance(u,v),steps=Math.ceil(len/16)
     length+=len
     for(let l=1;l<=steps;l++){
      const x=round(mix(u.x,v.x,l/steps)),z=round(mix(u.z,v.z,l/steps))
      if(heritageDistance(x,z)<22){service='Airship';break}
      const h=p.vertex(x,z),water=p.waterSurface(x,z,h),span=h<=water+.25
      wet=span?wet+len/steps:0
      if(wet>100){service='Ferry';break}
      path.push([x,round(2*Math.max(h,water+1.5)),z,span?1:0])
     }
     if(['Airship','Ferry'].includes(service))break
    }
    if(['Airship','Ferry'].includes(service)){path=[];length=0}
    else{
     path.at(-1)[1]=b.y*2
     const cap=(u,v)=>{const delta=Math.floor(.56*Math.hypot(u[0]-v[0],u[2]-v[2]));v[1]=Math.min(u[1]+delta,Math.max(u[1]-delta,v[1]))}
     for(let k=1;k<path.length;k++)cap(path[k-1],path[k])
     path.at(-1)[1]=b.y*2
     for(let k=path.length-2;k>=0;k--)cap(path[k+1],path[k])
     if(path[0][1]!==a.y*2||path.some(r=>r[3]&&r[1]<4)){path=[];service='Airship';length=0}
     else bridges=path.filter((r,k)=>r[3]&&!path[k-1]?.[3]).length
    }
   }
  }
  const metres=round(length||d),rate={'Guild portal':0,'Imperial coach':5,Caravan:3,Wagon:2,Ferry:3,'Packet ship':4,Airship:7,'Diving bell':6}[service]
  edges.push({i,j,rank,path,bridges,service,metres,gold:express?15:Math.max(1,Math.ceil(metres*rate/1000)),hours:express?1:Math.max(1,Math.ceil(metres/(service==='Airship'?6000:service==='Wagon'?1500:3000)))})
 }
 // Minimum spanning tree with additional neighbouring and provincial links.
 const linked=[caps[0]]
 while(linked.length<caps.length){
  let pair,min=Infinity
  for(const a of linked)for(const b of caps)if(!linked.includes(b)&&distance(a,b)<min){pair=[a,b];min=distance(a,b)}
  connect(...pair,3);linked.push(pair[1])
 }
 for(const a of caps){
  progress('Routing '+a.name)
  for(const b of caps.filter(n=>n!==a).sort((b,c)=>distance(a,b)-distance(a,c)).slice(0,2))connect(a,b,3)
  if(a!==caps[0])connect(caps[0],a,3,true)
  const local=[a]
  for(const b of nodes.filter(n=>n.province===a.province&&n!==a).sort((b,c)=>distance(a,b)-distance(a,c))){
   connect(local.slice().sort((u,v)=>distance(u,b)-distance(v,b))[0],b,b.kind==='town'?2:1)
   local.push(b)
  }
 }
 const graph={seed:plan.seed,terrainVersion:6,landscapeVersion:1,oceanVersion:1,nodes,edges};Object.defineProperty(graph,"__plan",{value:plan,enumerable:false});return graph
}
export function itinerary(graph,from,to,guild=false,metric='gold'){
 const dist=graph.nodes.map(()=>Infinity),prev=[],queue=new Set(graph.nodes.keys())
 dist[from]=0
 while(queue.size){
  const u=[...queue].sort((a,b)=>dist[a]-dist[b])[0]
  if(u===to||!isFinite(dist[u]))break
  queue.delete(u)
  for(const e of graph.edges){
   if(!guild&&e.service==='Guild portal')continue
   const v=e.i===u?e.j:e.j===u?e.i:-1
   if(queue.has(v)&&dist[v]>dist[u]+e[metric]){dist[v]=dist[u]+e[metric];prev[v]={from:u,to:v,e}}
  }
 }
 const legs=[]
 for(let v=to;prev[v];v=prev[v].from)legs.unshift(prev[v])
 return legs
}
