// A road is a shared quarter-metre corner heightfield, not a staircase of
// half blocks. Native slope voxels carry both rendering and walk collision.
import {layerId,encode} from '../environment/elevation.mjs'
import {markerId,DIRS} from './aetherstone.mjs?v=BL09'
const limit=(v,a,b)=>Math.max(a,Math.min(b,v))
export class Roadbed{
 constructor(graph,planner=null){
  this.tiles=new Map();this.gradeTiles=new Map();this.cache=new Map();this.lamps=new Map();this.planner=planner
  const insert=(a,b,rank,station=false)=>{
   if(!a.concat(b).every(Number.isFinite)||Math.hypot(a[0]-b[0],a[2]-b[2])>64)throw Error('Invalid route segment')
   const segment={a,b,rank,station};for(const [map,r] of [[this.tiles,station?4:rank===3?3:2],[this.gradeTiles,5]]){
    for(let i=Math.floor((Math.min(a[0],b[0])-r)/16);i<=Math.floor((Math.max(a[0],b[0])+r)/16);i++)
     for(let j=Math.floor((Math.min(a[2],b[2])-r)/16);j<=Math.floor((Math.max(a[2],b[2])+r)/16);j++){
      const key=i+','+j;if(!map.has(key))map.set(key,[]);map.get(key).push(segment)
     }
   }
  }
  for(const e of graph.edges)for(let k=1;k<e.path.length;k++)insert(e.path[k-1],e.path[k],e.rank)
  for(const n of graph.nodes){const a=[n.x,n.y*2,n.z,0];insert(a,a,4,true)}
 }
 near([x,y,z]){return this.tiles.has(x+','+z)||this.tiles.has((x+1)+','+z)||this.tiles.has((x-1)+','+z)||this.tiles.has(x+','+(z+1))||this.tiles.has(x+','+(z-1))}
 project(s,x,z){const {a,b}=s,vx=b[0]-a[0],vz=b[2]-a[2],dx=x-a[0],dz=z-a[2],t=limit((vx*dx+vz*dz)/(vx*vx+vz*vz||1),0,1);return {d:Math.hypot(dx-t*vx,dz-t*vz),t,height:(a[1]+t*(b[1]-a[1]))/2,vx,vz}}
 grade(x,z){
  // A vertex at the chunk boundary always consults the same bucket, with a
  // margin on insertion sufficient for every adjacent road cell.
  const segments=this.gradeTiles.get(Math.floor(x/16)+','+Math.floor(z/16))??[];
  let best=null,pad=null;
  for(const s of segments){const q=this.project(s,x,z);
   if(s.station){const d=Math.max(Math.abs(x-s.a[0]),Math.abs(z-s.a[2]));if(d<=4.5&&(!pad||d<pad.d))pad={d,height:q.height};continue}
   if(!best||q.d<best.d)best=q
  }
  if(pad){if(!best||pad.d<=3)return pad.height;const w=limit((4.5-pad.d)/1.5,0,1);return pad.height*w+best.height*(1-w)}
  return best?.height??null
 }
 columns(cx,cz){
  const key=cx+','+cz,segments=this.tiles.get(key);if(!segments)return null;if(this.cache.has(key))return this.cache.get(key)
  const cells=new Map()
  for(const s of segments){const {a,b,rank,station}=s;
   for(let i=0;i<256;i++){
    const x=cx*16+i%16,z=cz*16+(i>>4),dx=x-a[0],dz=z-a[2],q=this.project(s,x,z),d=q.d
    if(station?Math.max(Math.abs(dx),Math.abs(dz))>3:d>(rank===3?2.6:rank===2?1.95:1.45))continue
    const old=cells.get(i);if(old&&(old.station||!station&&old.d<=d))continue
    const half=Math.round(q.height*2);
    cells.set(i,{x,z,d,half,station,post:station&&dx===2&&dz===0,bridge:!!(a[3]||b[3]),rank,vx:q.vx,vz:q.vz})
   }
  }
  // Each corner is shared by the four touching cells, including across
  // chunks. Quarter heights use the renderer's exact signed slice encoding.
  const v=new Map(),corner=(x,z,fallback)=>{const k=x+','+z;if(!v.has(k))v.set(k,Math.round((this.grade(x-.5,z-.5)??fallback)*4)*2);return v.get(k)};
  for(const r of cells.values())r.h=[[0,0],[1,0],[1,1],[0,1]].map(([u,w])=>corner(r.x+u,r.z+w,r.half/2));
  if(this.cache.size>=256)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,cells);return cells
 }
 at(x,z){const cx=Math.floor(x/16),cz=Math.floor(z/16);return this.columns(cx,cz)?.get(x-cx*16+16*(z-cz*16))}
 fixtures(cx,cz){
  const key=cx+','+cz;if(this.lamps.has(key))return this.lamps.get(key);
  const out=[],p=this.planner,cells=this.columns(cx,cz);if(cells&&p)for(const r of cells.values()){
   if(r.station||r.bridge||p.isHeritage?.(r.x,r.z)||p.streets?.at(r.x,r.z)||p.realmSites?.near(r.x,r.z,2))continue;
   const dominant=Math.abs(r.vx)>=Math.abs(r.vz)?0:2,along=dominant===0?r.x:r.z;
   if((along%8+8)%8!==0)continue;
   const mounts=dominant===0?[2,3]:[0,1],Y=Math.ceil(Math.max(...r.h)/8)+2;
   // Alternate sides by eight-metre bay. In a rock cutting the torch
   // attaches to its natural wall; in open country build a real wooden
   // lamp standard just outside the travelled road, never in its lane.
   if(Math.floor(along/8)%2)mounts.reverse();
   for(const mount of mounts.slice(0,1)){const [dx,,dz]=DIRS[mount],X=r.x+dx,Z=r.z+dz;
    if(this.at(X,Z)||p.isHeritage?.(X,Z)||p.streets?.at(X,Z)||p.realmSites?.near(X,Z,2))continue;
    const ground=Math.floor(p.vertex(X,Z)),height=p.vertex(X,Z),wet=p.waterSurface?.(X,Z,height)??-Infinity;
    if(wet>=height-.4||ground<Y-5)continue;
    const config={mount};let post=null;if(height<Y+1){if(ground>Y)continue;post=[X,ground,Z,Y]}
    out.push([r.x,Y,r.z,'walltorch',mount^1,config,true,post]);break}
  }
  if(this.lamps.size>=256)this.lamps.delete(this.lamps.keys().next().value);this.lamps.set(key,out);return out
 }
 nearbyFixtures(x,y,z,radius=55){const out=[];if(y<-70)return out;for(let cx=Math.floor((x-radius)/16);cx<=Math.floor((x+radius)/16);cx++)for(let cz=Math.floor((z-radius)/16);cz<=Math.floor((z+radius)/16);cz++)if(this.tiles.has(cx+','+cz))for(const f of this.fixtures(cx,cz))if(Math.hypot(f[0]-x,f[1]-y,f[2]-z)<=radius)out.push(f);return out}
 pave(base,cx,cy,cz,I,tile){
  const cells=this.columns(cx,cz)??new Map();let out=base;
  for(const [i,r] of cells){
   const lo=Math.min(...r.h),hi=Math.max(...r.h),top=Math.ceil(hi/8)-1,bottom=Math.floor(lo/8),ground=Math.floor(tile.v[i%16+17*(i>>4)]/8),bridge=r.bridge||bottom-ground>6;
   const pier=(r.x%7===0||r.z%7===0)&&r.d<1,floor=bridge&&!pier?bottom-1:Math.min(ground-1,bottom-2),ceiling=top+6;
   if(cy*16>ceiling||cy*16+15<floor)continue;if(typeof out==='number')out=new Uint16Array(4096).fill(out)
   for(let y=Math.max(floor,cy*16);y<=Math.min(ceiling,cy*16+15);y++){
    let id=I.air;
    if(y<bottom)id=bridge?I.timber:I.masonry;
    else if(y<=top){
     const h=r.h.map(v=>v-y*8);
     if(Math.min(...h)>=8)id=bridge?I.planks:r.rank===1?I.gravel:I.flagstone;
     else {try{id=layerId(4,h)}catch{id=encode(4,h.map(v=>limit(v,0,8)))}}
    }else if(r.post&&y-top<=3)id=y-top===3?I.brick:I.timber;
    out[i+256*(y-cy*16)]=id
   }
  }
  const write=(x,y,z,id)=>{if(x<cx*16||x>=cx*16+16||z<cz*16||z>=cz*16+16||y<cy*16||y>=cy*16+16)return;if(typeof out==='number')out=new Uint32Array(4096).fill(out);else if(out instanceof Uint16Array)out=Uint32Array.from(out);out[x-cx*16+16*(z-cz*16)+256*(y-cy*16)]=id};
  // Support can be just across a chunk boundary. Stamp it from the same
  // deterministic fixture recipe, even when this chunk has no road lane.
  for(let a=cx-1;a<=cx+1;a++)for(let b=cz-1;b<=cz+1;b++)if(this.tiles.has(a+','+b))for(const f of this.fixtures(a,b)){
   const [x,y,z,,,,,post]=f;write(x,y,z,markerId('walltorch',15));
   if(post){const [X,G,Z,Y]=post;for(let h=G;h<=Y;h++)write(X,h,Z,I.timber)}
  }
  return out
 }
}
