// Heights are eighths of a metre above y=2. The waterline lies inside y=4.
import {elevation} from './elevation.mjs';
export const START=64300,X=1210,Z=1220,W=21,D=11,level=4.5625;
function height(x,z){
 if(!x||!z||x===W||z===D)return 24;
 const rim=Math.min(x,W-x,z,D-z);
 x=x*32/W;
 const axis=5.5+.85*Math.sin((x-13)*.48);
 const basin=Math.hypot((x-8)*.64,z-5.5);
 const channel=Math.max(Math.abs(z-axis),12-x,x-28);
 const ford=Math.max(0,1-Math.abs(x-22)/4);
 const sea=2+Math.max(0,basin-1)*5.1;
 const river=10+Math.max(0,channel-.75)*5+ford*8.5;
 return Math.max(rim===1?22:rim===2?17:0,Math.min(24,Math.round(Math.min(sea,river))));
}
export const grid=Array.from({length:D+1},(_,z)=>Array.from({length:W+1},(_,x)=>height(x,z)));
const tiles=new Map(),cells=[];
for(let z=0;z<D;z++)for(let x=0;x<W;x++){
 const raw=[grid[z][x],grid[z][x+1],grid[z+1][x+1],grid[z+1][x]];
 const top=Math.ceil(Math.max(...raw)/8)-1;
 for(let j=0;j<3;j++){
  const id=START+(z*W+x)*3+j;
  if(j<=top){
   const h=raw.map(a=>a-j*8),tile={x,z,h,raw,top:j===top,water:level-2-j};
   tile.base=material(tile,[.5,Math.max(0,Math.min(1,elevation(h,.5,.5))),.5]);
   tiles.set(id,tile);
  }
  cells.push([X+x,2+j,Z+z,j<=top?id:0]);
 }
}
export const isShore=id=>id>=START&&tiles.has(id);
export const tileOf=id=>tiles.get(id);
export const layout=()=>cells.map(c=>c.slice());
export const installed=w=>cells.every(([x,y,z,id])=>w.getBlock(x,y,z)===id);
function bands(t){
 const beach=t.x<10;
 return [[-.34,beach?3:4],[.045,beach?8:5],[.23,beach?3:4],[.35,beach?3:2],[Infinity,1]];
}
export function material(t,a){return bands(t).find(([limit])=>a[1]-t.water<=limit)[1]}
function cut(p,h){
 const low=[],high=[];
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  (a[1]<=h?low:high).push(a);
  if((a[1]<h&&b[1]>h)||(a[1]>h&&b[1]<h)){
   const v=a.map((c,k)=>c+(b[k]-c)*(h-a[1])/(b[1]-a[1]));
   low.push(v);high.push(v);
  }else if(a[1]===h)high.push(a);
 }
 return [low,high];
}
export function paint(t,points){
 const out=[];let p=points;
 for(const [limit,m] of bands(t)){
  if(p.length<3)break;
  const [low,high]=cut(p,t.water+limit);
  if(low.length>=3)out.push([low,m]);p=high;
 }
 return out;
}
export function surface(t){
 if(!t.top)return [];
 const [a,b,c,d]=t.h,v=[[0,a/8,0],[1,b/8,0],[1,c/8,1],[0,d/8,1]];
 const out=[];
 for(const ids of a+c>=b+d?[[0,2,1],[0,3,2]]:[[0,3,1],[1,3,2]]){
  const [wet]=cut(ids.map(i=>v[i]),t.water);
  if(wet.length>=3)out.push(wet.map(([x,h,z])=>[x,t.water,z,Math.max(0,t.water-h)]));
 }
 return out;
}
export function waterAt(q,x,z){
 const i=Math.floor(x),j=Math.floor(z);
 if(i<X||i>=X+W||j<Z||j>=Z+D)return null;
 for(let y=4;y>=2;y--){
  const c=q.cell(i,y,j);
  if(c.kind==='unknown')return {unknown:true};
  if(!c.id)continue;
  const t=tiles.get(c.id);
  if(!t?.top)return null;
  const bed=y+elevation(t.h,x-i,z-j);
  return bed<level?{bed,surface:level,depth:level-bed}:null;
 }
 return null;
}
