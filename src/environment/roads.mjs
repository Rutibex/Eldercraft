// Local coordinates in metres. Reserve a stable 12 x 8 tile range per plan.
// The surface occupies a single solid per cell, with no offset decals.
export const START=64000;
export const site=Object.freeze({x:1185,y:11,z:1171,w:12,d:8});
export const plans=[
 {name:'Market road',finish:15,width:2.1,edge:7,path:2,curve:[4,4.1,4.4,4.9,5.22,5.38,5.4,5.36,5.1,4.7,4.35,4.15,4.1]},
 {name:'Woodland trail',finish:2,width:1.26,edge:4,path:3,curve:[3.4,3.52,4,4.7,5.32,5.65,5.7,5.55,5.08,4.45,3.9,3.6,3.5]},
 {name:'Quarry lane',finish:4,width:2.42,edge:8,path:2,curve:[5.75,5.7,5.5,5.35,5.24,5.2,5.15,5.08,5.02,4.96,4.92,4.95,5]}
];
export const isRoad=id=>Number.isInteger(id)&&id>=START&&id<START+96*plans.length;
const yard=(x,z)=>x>=4&&x<8&&z>=1&&z<4;
const walk=[6,6,6,6,6,6,6.35,7.06,7.95];
const mix=(row,i,t)=>row[i]+t*(row[i+1]-row[i]);
// Clip a triangle against each strip's two linear edges. The inner and
// outer fragments reuse the same intersections, including fractional heights.
function cut(poly,fn){
 const pos=[],neg=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=fn(a),v=fn(b);
  if(u>=-1e-9)pos.push(a);
  if(u<=1e-9)neg.push(a);
  if((u>1e-9&&v< -1e-9)||(u< -1e-9&&v>1e-9)){
   const p=a.map((q,j)=>q+(b[j]-q)*u/(u-v));pos.push(p);neg.push(p);
  }
 }
 return [pos,neg];
}
function bands(i,x,z){
 const p=plans[i],r=p.width/2;
 if(yard(x,z))return [];
 const main=a=>z+a[2]-mix(p.curve,x,a[0]);
 const branch=a=>x+a[0]-mix(walk,z,a[2]);
 const rows=[[main,r,p.finish],[main,r+.14,p.edge]];
 if(z>=4)rows.push([branch,z===4?.86:.58,p.path],[branch,z===4?.98:.7,4]);
 return rows;
}
export function layerAt(tile,a){
 if(tile.pad)return 7;
 for(const [fn,r,m] of tile.bands)if(Math.abs(fn(a))<=r+1e-9)return m;
 return 1;
}
export function splitSurface(tile,points){
 if(tile.pad)return [[points,7]];
 let pending=[points];const done=[];
 for(const [fn,r,m] of tile.bands){
  const rest=[];
  for(const poly of pending){
   const [inner,left]=cut(poly,p=>fn(p)+r);
   const [inside,right]=cut(inner,p=>r-fn(p));
   for(const q of [left,right])if(q.length>=3)rest.push(q);
   if(inside.length>=3)done.push([inside,m]);
  }
  pending=rest;
 }
 for(const p of pending)done.push([p,1]);
 return done;
}
// Sample the existing relief in eighths. Ease from the approach grade onto
// an integer-height pad, constrain crossfall and taper both verges.
export function grade(i){
 const profile=[0,1,3,6,8,8,8,8,8,6,3,1,0];
 const p=plans[i];
 return Array.from({length:9},(_,z)=>profile.map((h,x)=>{
  if(!z||z===8||!x||x===12)return 0;
  if(x>=4&&x<=8&&z<=5)return 8;
  const gap=Math.abs(z-p.curve[x]);
  const bank=Math.max(0,Math.round((gap-p.width/2)*1.3));
  const cap=Math.min(8,(8-z)*3,z*3);
  return Math.max(1,Math.min(cap,h-bank));
 }));
}
const layouts=plans.map((_,i)=>grade(i));
const tiles=new Map();
export function tileOf(id){
 if(!isRoad(id))throw RangeError('Invalid road state');
 if(tiles.has(id))return tiles.get(id);
 const n=id-START,i=Math.floor(n/96),x=n%12,z=Math.floor(n%96/12),g=layouts[i];
 const h=Object.freeze([g[z][x],g[z][x+1],g[z+1][x+1],g[z+1][x]]);
 const t={i,x,z,h,pad:yard(x,z),bands:bands(i,x,z)};
 t.base=layerAt(t,[.5,0,.5]);tiles.set(id,Object.freeze(t));return t;
}
export function layout(i){
 if(!Number.isInteger(i)||!plans[i])throw Error('Select a road plan.');
 return Array.from({length:96},(_,n)=>[site.x+n%12,site.y,site.z+Math.floor(n/12),START+96*(yard(n%12,Math.floor(n/12))?0:i)+n]);
}
export function installed(world){
 const first=world.getBlock(site.x,site.y,site.z);
 const i=isRoad(first)?tileOf(first).i:null;
 for(const [x,y,z,id] of layout(i??0))if(world.getBlock(x,y,z)!==(i===null?0:id))return -1;
 return i;
}
export function pavilion(reg){
 const cells=[];
 const put=(x,y,z,m,g='cube',r=0)=>cells.push([site.x+x,12+y,site.z+z,reg.compose(m,g,r).id]);
 for(const x of [4,7])for(const z of [1,3]){
  put(x,0,z,'timber','post');put(x,1,z,'timber','post');
 }
 for(let x=4;x<=7;x++){
  for(let z=1;z<=3;z++){
   put(x,2,z,'planks');
   if(z===2){put(x,3,z,'timber');put(x,4,z,'tile','ridge_cap',1)}else put(x,3,z,'tile','roof_pitch',z===1?1:3);
  }
 }
 return cells;
}
