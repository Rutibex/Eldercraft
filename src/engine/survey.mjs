import {WildsPlanner} from './imperial-wilds.mjs?v=RL08A'
import {PROVINCES} from './imperial-provinces.mjs?v=BL09'
export const anchors=PROVINCES
export function planner(seed,rich=true,landscapes=rich){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295) throw Error('Seed must be an unsigned 32-bit integer')
 return new WildsPlanner(seed,{rich,landscapes})
}
export function point(p,x,z){
 if(p.isHeritage(x,z))return {x,z,type:'reserved'}
 const g=p.geography(x,z), h=g.height
 const water=p.waterSurface(x,z,h)
 return {x,z,type:h<=water?'water':'dry',h,water,province:g.province,temperature:g.temperature,humidity:g.humidity,magic:g.magic}
}
export function site(p,x,z,step=4){
 const center=point(p,x,z)
 if(center.type!=='dry')return center
 let low=Infinity,high=-Infinity,clearance=Infinity
 for(let i=-8;i<=8;i+=step)for(let j=-8;j<=8;j+=step){
  const q=point(p,x+i,z+j)
  if(q.type!=='dry')return {...center,type:'edge'}
  low=Math.min(low,q.h);high=Math.max(high,q.h);clearance=Math.min(clearance,q.h-q.water)
 }
 const relief=high-low
 return {...center,relief,clearance,type:clearance<1?'edge':relief<=3?'usable':'steep'}
}
export function survey(seed,n=160,progress=()=>{}){
 const p=planner(seed), cells=[],counts={},areas={}
 for(let j=0;j<n;j++){
  for(let i=0;i<n;i++){
   const x=Math.round((i+.5)*16000/n-8000),z=Math.round((j+.5)*16000/n-8000)
   const q=site(p,x,z,8)
   cells.push(q);counts[q.type]=(counts[q.type]||0)+1
   if(q.type!=='reserved'&&q.type!=='water')areas[q.province]=(areas[q.province]||0)+1
  }
  progress(j+1)
 }
 const scale=256/n/n
 for(const obj of [counts,areas])for(const k in obj)obj[k]*=scale
 return {seed,n,cells,counts,areas}
}
