import {anchors,planner,point} from './survey.mjs?v=RL08A'
import {coordinateHash} from './imperial-terrain.mjs'

export const scenarios={
 writ:{name:'The sealed writ',province:'heartlands',layer:'surface',label:'Prison gate'},
 deep:{name:'The drowned warrant',province:'isles',layer:'underwater',label:'Submerged gaol'},
 high:{name:'The suspended sentence',province:'aether',layer:'sky',label:'Sky prison'},
 below:{name:'The iron debt',province:'ironspine',layer:'underground',label:'Mine prison'}
}
const profiles={capital:[112,120,196],town:[64,62,100],village:[32,35,56],poi:[8,19,9],prison:[12,22,12]}
const layers=['surface','underground','sky','underwater']
const fail=message=>{throw Error(message)}
export function overlaps(a,b){
 return a.slice(0,3).every((v,i)=>v<b[i+3]&&b[i]<a[i+3])
}
export function checkBox(b){
 return Array.isArray(b)&&b.length===6&&b.every(Number.isInteger)&&b[0]>=-8000&&b[2]>=-8000&&b[3]<=8000&&b[5]<=8000&&b[1]>=-128&&b[4]<=384&&b.slice(0,3).every((v,i)=>v<b[i+3])
}
function salt(id){
 let n=2166136261
 for(const c of id)n=Math.imul(n^c.charCodeAt(0),16777619)
 return n>>>0
}
export function planWorld({seed,records,scenario='writ',density=3,spacing=600},progress=()=>{}){
 const p=planner(seed),sites=[],issues=[],start=scenarios[scenario]
 if(!Object.hasOwn(scenarios,scenario)||![1,3,5].includes(density)||!Number.isInteger(spacing)||spacing<150||spacing>5000)fail('Choose a listed scenario, density and spacing between 150 and 5000 metres.')
 const provinces=new Map(anchors.map(a=>[a.id,a]))
 const spacingClass=k=>['capital','town','village'].includes(k)
 function reserve(id,name,kind,province,layer,at){
  const a=provinces.get(province)
  if(!a||!layers.includes(layer))return issues.push(name+' — unknown province or layer. Check the content file.')
  const [r,height,relief]=profiles[kind],settlement=spacingClass(kind),reserveRadius=kind==='capital'&&province==='heartlands'?424:r
  if(at!==undefined&&(!Array.isArray(at)||at.length!==2||!at.every(Number.isInteger)))return issues.push(name+' — use at: [integer X, integer Z].')
  const reasons={},reject=k=>{reasons[k]=(reasons[k]||0)+1}
  const key=salt(id),rand=(i,k)=>coordinateHash(seed,i,key,k)/4294967296
  function attempt(x,z){
   if(Math.max(Math.abs(x),Math.abs(z))+r>8000)return reject('outside atlas')
   if(settlement){
    const neighbor=sites.find(s=>spacingClass(s.kind)&&Math.hypot(x-s.x,z-s.z)<spacing)
    if(neighbor)return reject(at?'spacing conflict with '+neighbor.name+' ('+Math.floor(Math.hypot(x-neighbor.x,z-neighbor.z))+' m apart, '+spacing+' m required)':'settlement spacing')
   }
   if(kind!=='capital'&&Math.hypot(x,z)<160+r)return reject('starting glade')
   if(p.sample(x,z).province.id!==province)return reject('wrong province')
   const underwater=layer==='underwater',surface=layer==='surface'
   let low=Infinity,high=-Infinity,wet=0,total=0
   const step=kind==='capital'?28:kind==='town'?16:kind==='village'?8:r/2
   for(let i=-r;i<=r;i+=step)for(let j=-r;j<=r;j+=step){
    const q=point(p,x+i,z+j)
    if(q.type==='reserved')return reject('heritage district')
    if(q.province!==province)return reject('crosses border')
    total++
    if(surface&&(q.type==='water'||q.h-q.water<.5)){
     if(!settlement||Math.max(Math.abs(i),Math.abs(j))<=8)return reject('wet ground')
     wet++
    }
    if(underwater&&q.h> -9)return reject('water too shallow')
    if(layer==='underground'&&q.type==='water')return reject('flooded entrance')
    low=Math.min(low,q.h);high=Math.max(high,q.h)
    if(surface&&high-low>relief)return reject('excessive relief')
   }
   if(kind!=='capital'&&wet>total*.25)return reject('too little dry land')
   const lo=Math.floor(low),hi=Math.ceil(high)
   const [bottom,top]=surface?[lo-5,hi+height]:underwater?[-8,0]:layer==='sky'?[hi+60,hi+60+height]:[lo-height-10,lo-10]
   const box=[x-reserveRadius,bottom,z-reserveRadius,x+reserveRadius,top,z+reserveRadius]
   if(!checkBox(box))return reject('vertical limit')
   const hit=sites.find(s=>overlaps(s.box,box))
   if(hit)return reject('overlaps '+hit.name)
   sites.push({id,name,kind,province,layer,x,z,box,low,high,step,wet,total})
   return true
  }
  const limit=at?1:320
  for(let i=0;i<limit;i++){
   const range=province==='heartlands'?3300:province==='isles'?3000:2200
   const [x,z]=at??[a.x+Math.round((rand(i,1)*2-1)*range),a.z+Math.round((rand(i,2)*2-1)*range)]
   if(attempt(x,z))return
  }
  const why=Object.entries(reasons).sort((a,b)=>b[1]-a[1]).map(([k,v])=>v+' '+k).join(', ')
  issues.push(name+' ('+a.name+') — '+why+'. '+(at?(kind==='capital'?'Reduce the minimum spacing. Capital anchors cannot move.':'Check the fixed coordinates and layer in the POI file.'):settlement?'No fit in 320 candidates. Reduce density or spacing, or try another seed.':'No fit in 320 candidates. Try another seed or change the requirement.'))
 }
 for(const a of anchors)reserve('iw06.capital.'+a.id,a.capital,'capital',a.id,'surface',[a.x,a.z])
 progress('Reserving scenario and authored locations')
 const pois=Object.keys(records).sort().map(k=>records[k]).filter(r=>r.kind==='poi'&&!r.design)
 const add=r=>reserve('content:'+r.id,r.name,'poi',r.province,r.layer,r.at)
 pois.filter(r=>r.at!==undefined).forEach(add)
 reserve('iw06.start.'+scenario,start.label,'prison',start.province,start.layer)
 pois.filter(r=>r.at===undefined).forEach(add)
 for(const a of anchors){
  progress('Surveying '+a.name)
  for(let i=0;i<density;i++){
   const k=i===0?'town':'village'
   reserve('iw06.'+a.id+'.'+i,a.capital+' · '+(i?'village '+i:'town'),k,a.id,'surface')
  }
 }
 return {version:1,seed,scenario,density,spacing,sites,issues}
}
