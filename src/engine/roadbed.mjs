// Buckets contain short centreline segments. Cache the cross section once per column tile.
export class Roadbed{
 constructor(graph){
  this.tiles=new Map();this.cache=new Map()
  const insert=(a,b,rank,station=false)=>{
   const r=station?4:rank===3?3:2
   if(!a.concat(b).every(Number.isFinite)||Math.hypot(a[0]-b[0],a[2]-b[2])>64)throw Error('Invalid route segment')
   for(let i=Math.floor((Math.min(a[0],b[0])-r)/16);i<=Math.floor((Math.max(a[0],b[0])+r)/16);i++)
    for(let j=Math.floor((Math.min(a[2],b[2])-r)/16);j<=Math.floor((Math.max(a[2],b[2])+r)/16);j++){
     const key=i+','+j
     if(!this.tiles.has(key))this.tiles.set(key,[])
     this.tiles.get(key).push({a,b,rank,station})
    }
  }
  for(const e of graph.edges)for(let k=1;k<e.path.length;k++)insert(e.path[k-1],e.path[k],e.rank)
  for(const n of graph.nodes){const a=[n.x,n.y*2,n.z,0];insert(a,a,4,true)}
 }
 near([x,y,z]){
  return this.tiles.has(x+','+z)||this.tiles.has((x+1)+','+z)||this.tiles.has((x-1)+','+z)||this.tiles.has(x+','+(z+1))||this.tiles.has(x+','+(z-1))
 }
 columns(cx,cz){
  const key=cx+','+cz,segments=this.tiles.get(key)
  if(!segments)return null
  if(this.cache.has(key))return this.cache.get(key)
  const cells=new Map()
  for(const {a,b,rank,station} of segments){
   const vx=b[0]-a[0],vz=b[2]-a[2],len=vx*vx+vz*vz||1
   for(let i=0;i<256;i++){
    const x=cx*16+i%16,z=cz*16+(i>>4),dx=x-a[0],dz=z-a[2]
    const t=Math.min(1,Math.max(0,(vx*dx+vz*dz)/len))
    const d=Math.hypot(dx-t*vx,dz-t*vz)
    if(station?Math.max(Math.abs(dx),Math.abs(dz))>3:d>(rank===3?2.6:rank===2?1.95:1.45))continue
    const old=cells.get(i)
    if(old&&(old.station||!station&&old.d<=d))continue
    const half=Math.round(a[1]+t*(b[1]-a[1]))
    cells.set(i,{x,z,d,half,station,post:station&&dx===2&&dz===0,bridge:!!(a[3]||b[3]),rank})
   }
  }
  if(this.cache.size>=256)this.cache.delete(this.cache.keys().next().value)
  this.cache.set(key,cells)
  return cells
 }
 pave(base,cx,cy,cz,I,tile){
  const cells=this.columns(cx,cz)
  if(!cells?.size)return base
  let out=base
  for(const [i,r] of cells){
   const top=Math.ceil(r.half/2)-1,ground=Math.floor(tile.v[i%16+17*(i>>4)]/8)
   const bridge=r.bridge||top-ground>6
   const pier=(r.x%7===0||r.z%7===0)&&r.d<1
   const floor=bridge&&!pier?top-1:Math.min(ground-1,top-2)
   const ceiling=top+6
   if(cy*16>ceiling||cy*16+15<floor)continue
   if(typeof out==='number')out=new Uint16Array(4096).fill(out)
   for(let y=Math.max(floor,cy*16);y<=Math.min(ceiling,cy*16+15);y++){
    const h=y-top
    let id=I.air
    if(h<0)id=bridge?I.timber:I.masonry
    else if(!h)id=r.half%2?(bridge?I.planks_slab_0:I.masonry_slab_0):bridge?I.planks:r.rank===1?I.gravel:I.flagstone
    else if(r.post&&h<=3)id=h===3?I.brick:I.timber
    out[i+256*(y-cy*16)]=id
   }
  }
  return out
 }
}
