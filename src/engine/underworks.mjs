// Atlas +V is north. Only the immutable placement and packed templates travel
// with the graph. Build chunk stencils on first approach to each ruin.
export function underworks(g,records,p){
 const types=Object.values(records).filter(t=>t.kind==='dungeon').sort((a,b)=>a.id.localeCompare(b.id))
 if(!types.length)return
 const d=g.districts
 d.atlas=Object.fromEntries(types.map(t=>[t.id,t]))
 for(const [i,n] of (d.remnants||[]).entries()){
  const pool=types.filter(t=>!t.provinces||t.provinces.includes(n.province))
  if(!pool.length)continue
  const t=pool[(i+g.seed)%pool.length],x=n.x+71,y=n.y-22,z=n.z+7
  const east=Math.max(...t.runs.map(r=>r[0]+r[4]))+5
  const a=n.vault={id:'vault.'+n.x+'.'+n.z,type:t.id,x,y,z,east,mouth:[n.x+7,n.y,z],
   objective:[x+t.goal[0],y+t.goal[1],z-t.goal[2]],plug:[x+east,y+t.goal[1],z-t.goal[2]+4]}
  // Only connect to existing geology within reach of the outer gallery.
  let best=55
  for(let j=Math.floor(z/104)-1;j<=Math.floor(z/104)+1;j++)
   for(let k=Math.floor((x+east)/104)-1;k<=Math.floor((x+east)/104)+1;k++){
    const c=p.district(k,j)?.deepAnchor
    if(!c||c[0]<x+east+4)continue
    const dist=Math.hypot(c[0]-x-east,c[1]-a.plug[1],c[2]-a.plug[2]-6)
    if(dist<best){a.cave=c.map(Math.round);best=dist}
   }
 }
}
const key=(x,z)=>(x>>4)+','+(z>>4)
export class Vaults{
 constructor(d){
  this.tiles=new Map()
  for(const n of d.remnants||[]){
   const a=n.vault
   if(!a)continue
   const site={a,t:d.atlas[a.type]}
   for(let x=(a.x-68)>>4;x<=(a.x+a.east+60)>>4;x++)
    for(let z=(a.z-36)>>4;z<=(a.z+94)>>4;z++){
     const k=x+','+z
     if(!this.tiles.has(k))this.tiles.set(k,[])
     this.tiles.get(k).push(site)
    }
  }
 }
 build(base,cx,cy,cz,I,reg,architecture=null){
  let out=base,writable=false
  for(const site of this.tiles.get(cx+','+cz)||[]){
   const chunks=site.chunks??=stamp(site.a,site.t,I,reg)
   const rows=chunks.get(cx+','+cz+','+cy)
   if(!rows)continue
   if(!writable){out=typeof out==='number'?new Uint32Array(4096).fill(out):Uint32Array.from(out);writable=true}
   for(let i=0;i<rows.length;i+=2){out[rows[i]]=rows[i+1];if(architecture)architecture[rows[i]]=1}
  }
  return out
 }
}
function stamp(a,t,I,reg){
 const chunks=new Map()
 function set(u,h,w,id){
  const x=a.x+u,y=a.y+h,z=a.z+w,k=key(x,z)+','+(y>>4)
  if(!chunks.has(k))chunks.set(k,[])
  chunks.get(k).push((x&15)+16*(z&15)+256*(y&15),id)
 }
 const ids=t.palette.map(([m,s,r])=>m==='air'?I.air:reg.compose(m,s,r).id)
 for(const [u,h,v,i,n] of t.runs)for(let x=u;x<u+n;x++)set(x,h,-v,ids[i])
 function path(x,h,z,rock=I.flagstone,clear=3){
  const y=Math.floor(h)
  set(x,y-1,z,rock)
  for(let i=0;i<clear;i++)set(x,y+i,z,i===0&&h!==y?I.planks_slab_0:I.air)
 }
 // Surface landing, stone lintel and a continuous descending flight.
 for(let x=-66;x<=t.entry[0];x++){
  const h=Math.max(0,Math.min(22,(-18-x)*.5))
  for(let z=-1;z<=1;z++)path(x,h,z,I.flagstone,x<-55?15:4)
  if(x>-62&&x<=-18){
   const floor=Math.floor(h)
   for(let z=-2;z<=2;z++)for(let j=Math.abs(z)===2?-1:4;j<=4;j++)if(x<-19||z!==2)set(x,floor+j,z,I.masonry)
  }
  if(x===-62)for(let z=-2;z<=2;z++){
   for(let y=22;y<27;y++)set(x,y,z,Math.abs(z)===2||y===26?I.brick:I.air)
  }
 }
 // The ruins share a clear approach but keep their authored silhouettes.
 const trim=I[t.trim]??I.brick
 for(const z of [-2,2]){
  for(let y=21;y<=26;y++)set(-62,y,z,trim)
  if(t.trim==='timber')for(let x=-65;x<=-59;x++)set(x,26,z,trim)
  if(t.trim==='limestone')for(let j=0;j<3;j++)set(-62,27+j,z,I.glass)
 }
 for(let z=-2;z<=2;z++)set(-62,26,z,trim)
 if(t.trim==='brick')for(let z=-2;z<=2;z+=2)set(-62,27,z,trim)
 const [gx,gh,gv]=t.goal,e=a.east
 // A meandering fracture south of the complex meets the far chamber.
 for(let z=2;z<=30;z++)for(let dx=-1;dx<=1;dx++)path(-18+dx,0,z,I.granite)
 for(let x=-18;x<=e;x++){
  const z=30+Math.round(2*Math.sin((x+18)*Math.PI*2/(e+18)))
  const h=Math.sign(gh)*Math.min(Math.abs(gh),Math.max(0,(x+12)*.5))
  const radius=1+(Math.abs(x+a.z)%9<4?1:0)
  for(let dz=-radius;dz<=radius;dz++)path(x,h,z+dz,I.granite,3+radius-Math.abs(dz))
 }
 for(let z=-gv;z<=30;z++)for(let dx=-1;dx<=1;dx++)path(e+dx,gh,z,I.granite)
 for(let x=gx;x<=e;x++)path(x,gh,-gv)
 if(a.cave){
  const [X,Y,Z]=a.cave.map((v,i)=>v-[a.x,a.y,a.z][i])
  const steps=Math.ceil(Math.hypot(X-e,Y-gh,Z+gv-10)*2)
  for(let i=0;i<=steps;i++){
   const f=i/steps
   for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)for(let y=-1;y<=3;y++)
    if(x*x+z*z+(y-1)**2<=5)set(Math.round(e+(X-e)*f)+x,Math.round(gh+(Y-gh)*f)+y,Math.round(10-gv+(Z+gv-10)*f)+z,I.air)
  }
  for(let z=7-gv;z<=13-gv;z++)path(e,gh,z)
 }
 // Distinct objective paving leaves the original standing space clear.
 set(gx,gh-1,-gv,I.tile)
 for(let dx=-2;dx<=2;dx++)for(let j=0;j<=4;j++)set(e+dx,gh+j,4-gv,I.brick)
 return chunks
}
