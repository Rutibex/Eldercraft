// IW20: independent continuous 3-D fields, inspired by Luanti's V7/Carpathian
// mountain density and noise-intersection caves. Entirely original formulas.
// All field samples depend on global integer coords, never chunk order.
import {coordinateHash} from './imperial-terrain.mjs'
const U=4294967296,mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function field(seed,x0,y0,z0,sx,sy,sz,salt){
 const xs=[],ys=[],zs=[]
 for(const [a,o,s] of [[xs,x0,sx],[ys,y0,sy],[zs,z0,sz]])for(let i=0;i<=16;i++){const n=(o+i)/s,k=Math.floor(n);a.push([k,smooth(n-k)])}
 const lx=xs[0][0],ly=ys[0][0],lz=zs[0][0],nx=xs[16][0]-lx+2,ny=ys[16][0]-ly+2,nz=zs[16][0]-lz+2,plane=nx*ny
 const lattice=new Float64Array(nx*ny*nz)
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)lattice[i+nx*j+plane*k]=coordinateHash(seed,lx+i,lz+k,salt^Math.imul(ly+j,0x9e3779b1))/U*2-1
 const out=new Float32Array(4913)
 for(let z=0;z<=16;z++){const [k,w]=zs[z];for(let y=0;y<=16;y++){const [j,v]=ys[y],base=nx*(j-ly)+plane*(k-lz);for(let x=0;x<=16;x++){const [i,u]=xs[x],n=base+i-lx,a=mix(lattice[n],lattice[n+1],u),b=mix(lattice[n+nx],lattice[n+nx+1],u),c=mix(lattice[n+plane],lattice[n+plane+1],u),d=mix(lattice[n+plane+nx],lattice[n+plane+nx+1],u);out[x+17*(y+17*z)]=mix(mix(a,b,v),mix(c,d,v),w)}}}
 return out
}
export function densityFields(seed,cx,cy,cz){
 const x=cx*16,y=cy*16,z=cz*16
 return {a:field(seed,x,y,z,25,21,25,6101),b:field(seed,x,y,z,18,27,18,6102),room:field(seed,x,y,z,39,23,39,6103),mountain:field(seed,x,y,z,24,16,24,6104),detail:field(seed,x,y,z,9,8,9,6105)}
}
// Stone only where surface/cave fields warrant it. Deep narrow channels merge
// into larger hollows. The terrain skin is preserved more often than deep rock.
export function densityDecision(fields,i,depth,clearance,allowed,roughness=1){
 if(!allowed||clearance<1.5)return 0
 const {a,b,room,mountain,detail}=fields
 const underground=depth>2.5,near=depth>-.4&&depth<=2.5&&roughness>.64
 if(underground||near){
  const depthFactor=clamp((depth+1)/13,.20,1)
  const widen=clamp((room[i]-.20)*.16,0,.09)
  const tunnel=Math.abs(a[i]+detail[i]*.08)<(.105+widen)*depthFactor && Math.abs(b[i]-detail[i]*.08)<(.14+widen)*depthFactor
  const chamber=depth>7&&room[i]>.57&&Math.abs(a[i])<.34&&Math.abs(b[i])<.34
  if(tunnel||chamber)return -1
 }
 // High relief has rough rock shelves/overhangs rather than a pure height map.
 // Only a narrow 4m band above the surface can grow rock; the field is 3-D.
 if(depth<=0&&depth>=-4&&mountain[i]+detail[i]*.18> .54+(-depth)*.105+(1-roughness)*.12)return 1
 return 0
}
