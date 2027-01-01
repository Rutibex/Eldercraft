// PX08 presentation-only terrain summaries. Native lattice heights at every
// tile boundary; coarse interior 4m (or 8m). Exceptional geology and shores
// with ambiguous water intersections stay on the exact voxel renderer.
import {wildLayer} from './living-wilds-textures.mjs?v=LW07A';
import {ImperialWildsTerrain,TREE_GRID} from './imperial-wilds.mjs?v=LW07A';
import {SEA,intersects} from './imperial-terrain.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cross=(a,b,c)=>{const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);return l>1e-9?n.map(x=>x/l):null};
function clip(poly,axis,value,sign){let out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],A=(a[axis]-value)*sign,B=(b[axis]-value)*sign;if(A>=0)out.push(a);if((A>=0)!==(B>=0)){const t=A/(A-B);out.push(a.map((x,j)=>x+(b[j]-x)*t))}}return out}
function makePart(){const v=[],i=[];return {v,i,poly(points,layer,clipTile=false){let p=points;if(clipTile)for(const [axis,value,sign] of [[0,0,1],[0,16,-1],[2,0,1],[2,16,-1]]){p=clip(p,axis,value,sign);if(p.length<3)return}for(let n=1;n<p.length-1;n++){const f=[p[0],p[n],p[n+1]],normal=cross(...f);if(!normal)continue;const off=v.length/9;for(const q of f)v.push(...q,...normal,Math.abs(normal[1])<.73?(Math.abs(normal[0])>Math.abs(normal[2])?q[2]:q[0])-Math.floor(q[0]/16)*16:q[0],Math.abs(normal[1])<.73?q[1]:q[2],layer);i.push(off,off+1,off+2)}},pack(){return {vertices:new Float32Array(v),indices:new Uint32Array(i),quads:i.length/6}}}}
function prism(out,x,y,z,r,h,layer,top=r){
 const a=[],b=[];for(let j=0;j<6;j++){const t=2*Math.PI*j/6;a.push([x+r*Math.cos(t),y,z+r*Math.sin(t)]);b.push([x+top*Math.cos(t),y+h,z+top*Math.sin(t)])}for(let j=0;j<6;j++){const k=(j+1)%6;out.poly([a[j],b[j],b[k],a[k]],layer,true)}out.poly([...b].reverse(),layer,true);
}
function crown(out,x,y,z,r,h,layer,top=0){const a=[],b=[];for(let j=0;j<6;j++){const t=2*Math.PI*j/6;a.push([x+r*Math.cos(t),y,z+r*Math.sin(t)]);b.push([x+r*.60*Math.cos(t),y+h*.60,z+r*.60*Math.sin(t)])}for(let j=0;j<6;j++){const k=(j+1)%6;out.poly([a[j],b[j],b[k],a[k]],layer,true);out.poly([b[j],[x,y+h,z],b[k]],layer,true);out.poly([a[k],[x,y-h*.35,z],a[j]],layer,true)}}
function bough(out,a,b,layer,r=.19,tip=.09){
 const d=b.map((v,i)=>v-a[i]),len=Math.hypot(...d);if(len<1e-6)return;const n=d.map(v=>v/len),u=Math.abs(n[1])<.95?[-n[2],0,n[0]]:[1,0,0],l=Math.hypot(...u);for(let i=0;i<3;i++)u[i]/=l;const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]],ring=(p,r)=>Array.from({length:6},(_,i)=>p.map((q,k)=>q+r*(u[k]*Math.cos(i*Math.PI/3)+v[k]*Math.sin(i*Math.PI/3)))),A=ring(a,r),B=ring(b,tip);
 for(let i=0;i<6;i++)out.poly([A[i],B[i],B[(i+1)%6],A[(i+1)%6]],layer,true);out.poly(B.slice().reverse(),layer,true)
}
function tree(out,t,X,Z){const {y,form,len,p}=t,x=t.x-X+.5,z=t.z-Z+.5,bark=t.barkTexture?wildLayer(t.barkTexture):26,leaf=t.leafTexture?wildLayer(t.leafTexture):32+(t.fol??p);
 if(form==='cactus'){prism(out,x,y,z,.42,len,leaf,.35);prism(out,x+.65,y+1,z,.24,len*.6,leaf,.18);return}
 if(form==='crystal'){prism(out,x,y,z,.43,len,42,.06);crown(out,x,y+len-.3,z,1.3,1.8,42);return}
 prism(out,x,y,z,form==='broad'||form==='jungle'?.55:.38,len,bark,.23);
 if(form==='dead'){for(const d of [-1,1]){const a=[x,y+len-3,z],b=[x+d*1.05,y+len-2.15,z],c=[x+d*1.5,y+len-.65,z+.16*d];bough(out,a,b,bark,.23,.16);bough(out,b,c,bark,.16,.08)}return}
 if(form==='pine'){for(let j=0;j<3;j++)crown(out,x,y+len*(.40+.19*j),z,2.55-j*.57,len*.43,leaf);return}
 if(form==='palm'){crown(out,x,y+len-.45,z,2.8,1.55,leaf);return}
 if(form==='mushroom'||form==='giantfungus'||form==='puffball'||form==='shelf fungus'){crown(out,x,y+len-.4,z,form==='giantfungus'?4.2:form==='puffball'?2.4:3.1,form==='puffball'?2.1:1.5,leaf);return}
 if(form==='redwood'||form==='jungle giant'){crown(out,x,y+len-1,z,3.2,3.0,leaf);return}
 if(form==='giant crystal'||form==='ice spire'||form==='spire'||form==='petrified'){for(const d of [-1,0,1])prism(out,x+d*.7,y,z+d*.5,.4,len*(d?.6:1),form==='petrified'?bark:42,.04);return}
 if(form==='bamboo'){for(const d of [-1,1])prism(out,x+d,y,z,.16,len-2,bark,.12);crown(out,x,y+len-1,z,1.6,1.4,leaf);return}
 const rad=form==='jungle'||form==='acacia'?3.1:form==='broad'||form==='weeping'?2.75:2.2;
 crown(out,x,y+len-1.1,z,rad,form==='acacia'?1.6:3.2,leaf);
}
export function horizonTile(terrain,cx,cz,step=4){
 if(![4,8].includes(step)||!intersects(cx,0,cz))return {native:true,reason:'bounds'};
 const p=terrain.planner,X=cx*16,Z=cz*16;if(p.isHeritage(X,Z))return {native:true,reason:'heritage'};
 if(p.realmSites?.tiles.has(cx+','+cz)||p.streets?.tiles.has(cx+','+cz)||p.pois?.chunk(cx,cz).length||p.roadbed?.tiles.has(cx+','+cz))return {native:true,reason:'authored'};
 const t=terrain.tile(cx,cz),f=p.features(cx,cz);
 if(f.add.some(a=>a.box[4]>=t.lo-.5)||f.cut.some(a=>a.box[4]>=t.lo-1))return {native:true,reason:'geology'};
 // A river or coast has complex clipped water volumes; keep those exact.
 const ocean=t.hi<SEA-.3&&t.water.every(h=>h===SEA),wet=t.lo<SEA+.3||t.water.some(h=>h>SEA);
 if(!ocean&&(wet||terrain.waterTile(cx,cz)))return {native:true,reason:'shore'};
 const opaque=makePart(),transparent=makePart(),Y=Math.floor(t.lo/16)*16,at=(x,z)=>[x,t.v[x+17*z]/8-Y,z];
 for(let z=0;z<16;z+=step)for(let x=0;x<16;x+=step){
  const e=x+step,f=z+step,m=t.materials[clamp(x+Math.floor(step/2),0,15)+16*clamp(z+Math.floor(step/2),0,15)],ring=[];
  const push=(a,b,da,db,n,exact)=>{const stride=exact?1:n;for(let j=0;j<n;j+=stride)ring.push(at(a+da*j,b+db*j))};
  push(x,z,0,1,step,x===0);push(x,f,1,0,step,f===16);push(e,f,0,-1,step,e===16);push(e,z,-1,0,step,z===0);
  const mid=at(x+step/2,z+step/2);for(let j=0;j<ring.length;j++)opaque.poly([mid,ring[j],ring[(j+1)%ring.length]],m);
 }
 if(ocean)transparent.poly([[0,SEA-Y,0],[0,SEA-Y,16],[16,SEA-Y,16],[16,SEA-Y,0]],21);
 // Proxy foliage uses the exact deterministic owned tree sites, with all
 // polygons clipped at tile boundaries so neighboring far tiles don't overlap.
 if(!ocean){const treeOut=makePart();for(let j=Math.floor((Z-7)/TREE_GRID);j<=Math.floor((Z+22)/TREE_GRID);j++)for(let i=Math.floor((X-7)/TREE_GRID);i<=Math.floor((X+22)/TREE_GRID);i++){
  const s=p.site(i,j);if(s)tree(treeOut,{...s,y:s.y-Y},X,Z)
 }const a=treeOut.pack(),off=opaque.v.length/9;for(const q of a.vertices)opaque.v.push(q);for(const q of a.indices)opaque.i.push(q+off)}
 const a=opaque.pack(),b=transparent.pack();let lo=Infinity,hi=-Infinity;for(const v of [a.vertices,b.vertices])for(let i=1;i<v.length;i+=9){lo=Math.min(lo,v[i]+Y);hi=Math.max(hi,v[i]+Y)}
 return {native:false,key:'horizon:'+cx+','+cz,origin:[X,Y,Z],bounds:[X,lo,Z,X+16,hi,Z+16],opaque:a,transparent:b,revision:0,terrainBounds:[t.lo,t.hi],step};
}
export function makeHorizonTerrain(seed,routes=null){return new ImperialWildsTerrain(seed,{cacheLimit:64,routes})}
