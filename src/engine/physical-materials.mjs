// UT07A: game-world material probes; no renderer or global game state.
import {markerInfo,STICKY_IDS} from './aetherstone.mjs?v=BL09';
export const kindOf=id=>id===STICKY_IDS.slime?'slime':id===STICKY_IDS.honey?'honey':id===22?'ice':markerInfo(id)?.kind??null;
export const waterId=id=>id===21||id>=6800&&id<=6808;
export function contacts(read,feet,height=1.8){
 const x=Math.floor(feet[0]),z=Math.floor(feet[2]),y=Math.floor(feet[1]+.001),under=kindOf(read([x,Math.floor(feet[1]-.025),z]));
 const enclosed=new Set();for(const h of [.08,.55,Math.max(.06,height-.1)])enclosed.add(kindOf(read([x,Math.floor(feet[1]+h),z])));
 let honeyWall=false;for(const [dx,dz] of [[.34,0],[-.34,0],[0,.34],[0,-.34]])for(const h of [.15,.9])if(kindOf(read([Math.floor(feet[0]+dx),Math.floor(feet[1]+h),Math.floor(feet[2]+dz)]))==='honey')honeyWall=true;
 let bubble=0;const wy=Math.floor(feet[1]+.3);if(waterId(read([x,wy,z])))for(let a=wy-1;a>=wy-16;a--){const id=read([x,a,z]);if(waterId(id))continue;const k=kindOf(id);bubble=k==='soulSand'?1:k==='magma'?-1:0;break;}
 return {under,web:enclosed.has('web'),snow:enclosed.has('powderSnow'),honeyWall,bubble};
}
export const paceFactor=c=>c.web?.22:c.snow?.36:c.under==='honey'?.45:c.under==='soulSand'?.55:1;
export function rebound(speed,c,crouch){return c.under==='slime'&&!crouch&&speed>2?Math.min(14,speed*.78):0}
export function spongePlan(read,start,max=48,radius=7){
 const queue=[[start,0]],seen=new Set([start.join(',')]),out=[];
 for(let i=0;i<queue.length&&out.length<max;i++){const [p,d]=queue[i];if(d>=radius)continue;for(const delta of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const q=p.map((v,j)=>v+delta[j]),k=q.join(',');if(seen.has(k))continue;seen.add(k);if(waterId(read(q))){out.push([...q,0]);queue.push([q,d+1]);if(out.length>=max)break;}}}
 return out;
}

// One shared 64×64 cutout for every cobweb. A deliberately pixelated radial
// line illustration, transparent between threads; no image downloads.
export function cobwebPixels(){
 const n=64,data=new Uint8Array(n*n*4),center=[.48,.53],ends=[[.045,.05],[.49,.025],[.965,.04],[.97,.50],[.965,.96],[.51,.975],[.03,.965],[.025,.49]];
 const at=(i,t)=>center.map((v,j)=>v+(ends[i][j]-v)*t);
 function line(a,b,width,shade){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;
  const x0=Math.max(0,Math.floor(Math.min(a[0],b[0])*n-width)),x1=Math.min(n-1,Math.ceil(Math.max(a[0],b[0])*n+width));
  const y0=Math.max(0,Math.floor(Math.min(a[1],b[1])*n-width)),y1=Math.min(n-1,Math.ceil(Math.max(a[1],b[1])*n+width));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   const px=(x+.5)/n,py=(y+.5)/n,t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l));
   if(Math.hypot(px-(a[0]+t*dx),py-(a[1]+t*dy))*n>width)continue;
   const i=4*(x+n*y);if(data[i+3]&&data[i]>=shade)continue;
   data[i]=shade;data[i+1]=shade;data[i+2]=Math.max(0,shade-7);data[i+3]=255;
  }
 }
 for(let i=0;i<8;i++)line(center,ends[i],.76,252);
 for(const r of [.19,.38,.57,.77,.96])for(let i=0;i<8;i++){
  const a=at(i,r),b=at((i+1)%8,r),mid=a.map((v,j)=>(v+b[j])*.45+center[j]*.10);
  line(a,mid,.58,231);line(mid,b,.58,231);
 }
 return {size:n,data};
}
