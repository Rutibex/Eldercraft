// A single diagonal convention on all six faces keeps neighbouring cells sealed.
// Each tetrahedron is cut at the midpoints of edges with opposite signs.
import {hull,volume} from './geology.mjs';
import {encode} from './elevation.mjs';
const corners=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,i>>2]);
const tetra=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]];
// Two free ranges in the existing unsigned 16-bit registry.
export const code=m=>m<=190?63809+m:65448+(m-191);
export const mask=id=>id>=63810&&id<=63999?id-63809:id>=65448&&id<=65511?id-65448+191:0;
const cache=new Map();
export function form(id){
 if(cache.has(id))return cache.get(id);
 const m=mask(id);
 if(!m)throw RangeError('Invalid cavern shape');
 const parts=[];
 for(const t of tetra){
  const vertices=[];
  for(const i of t)if(m&(1<<i)){
   vertices.push(corners[i]);
   for(const j of t)if(!(m&(1<<j)))vertices.push(corners[i].map((v,k)=>(v+corners[j][k])/2));
  }
  if(vertices.length)parts.push(hull(vertices));
 }
 const result={parts,volume:parts.reduce((v,p)=>v+volume(p),0)};
 cache.set(id,result);return result;
}
export const stops=[
 ['Entrance',[1195,5,1186.7],-Math.PI/2,-.18],
 ['Fork',[1195,1.5,1175],0,.08],
 ['Pillar hall',[1200,1.5,1175],.21,.03],
 ['West grotto',[1192,1.5,1175],Math.PI,-.025]
];
function hollow(x,y,z){
 const distortion=.23*Math.sin(x*2.38+z*.65)+.28*Math.cos(z*1.38+y*.91)+.17*Math.sin(y*1.7-x*.9);
 const rise=Math.max(0,(z-1177)*.5);
 const throat=2.03-Math.hypot((x-1195)*.96,(y-3.55-rise)*.86);
 const hall=3.45-Math.hypot((x-1205)*.54,z-1175.5,(y-3.8)*.94);
 const west=3.12-Math.hypot((x-1188)*.69,z-1175,(y-3.54)*1.14);
 const gallery=1.85-Math.hypot(z-1175,(y-3.11)*1.03);
 const pillar=Math.hypot(x-1205,z-1175)-.72-.13*(y-4)**2;
 const open=Math.max(hall,west,x>=1188&&x<=1205?gallery:-10,z>=1175?throat:-10);
 if(y<2)return false;
 if(z>=1177&&Math.abs(x-1195)<=1&&y>=2+Math.floor(rise)&&y<=5+Math.floor(rise))return true;
 if(z>=1174&&z<=1176&&x>=1188&&x<=1202&&y<=4)return true;
 return Math.min(open+distortion,pillar+distortion)>0;
}
export function layout(reg){
 const out=new Map();
 function set(x,y,z,id){out.set([x,y,z].join(),[x,y,z,id])}
 for(let z=1170;z<1184;z++)for(let x=1182;x<1213;x++)for(let y=1;y<=8;y++){
  let m=0;
  for(let i=0;i<8;i++){
   const [a,b,c]=corners[i];if(!hollow(x+a,y+b,z+c))m|=1<<i;
  }
  if(m===255)continue;
  if(z>=1180&&y>5+1183-z&&Math.abs(x+.5-1195)>2.5)continue;
  set(x,y,z,m?code(m):0);
 }
 // Close the roof where the cave intersects the stepped exterior.
 for(let z=1181;z<=1183;z++)for(let x=1192;x<=1197;x++){
  const edge=Math.abs(x+.5-1195);
  for(let y=6+1183-z;y<=8;y++)if(!out.has([x,y,z].join()))set(x,y,z,7);
  if(z<1183||edge<2)set(x,9,z,encode(1,[6,6,2,2]));
 }
 // Continuous half-metre rise per metre along the two-metre central lane.
 for(let z=1177;z<1184;z++)for(let x=1194;x<=1195;x++){
  const lo=12+(z-1177)*4,j=Math.floor(lo/8),h=lo-j*8;
  for(let y=1;y<j;y++)set(x,y,z,6);
  set(x,j,z,encode(7,[h,h,h+4,h+4]));
  for(let y=j+1;y<=Math.floor(lo/8+3);y++)set(x,y,z,0);
 }
 // Carry the supporting corner samples into adjoining cells so the
 // formations grow out of the floor and ceiling without square pedestals.
 function attach(x,y,z,ceiling){
  const layer=ceiling?y+1:y-1;
  for(let i=x-1;i<=x+1;i++)for(let j=z-1;j<=z+1;j++){
   const old=out.get([i,layer,j].join());
   if(!old||old[3]&&!mask(old[3]))continue;
   let m=mask(old[3]);
   for(const [k,[u,v,w]] of corners.entries()){
    if(v===(ceiling?0:1)&&i+u>=x&&i+u<=x+1&&j+w>=z&&j+w<=z+1)m|=1<<k;
   }
   set(i,layer,j,m===255?encode(7,[8,8,8,8]):code(m));
  }
 }
 function stone(x,y,z,m,g,r=0){set(x,y,z,reg.compose(m,g,r).id)}
 for(const [x,z] of [[1187,1175],[1189,1174],[1203,1176],[1207,1174],[1204,1177],[1202,1174]]){
  let y=3;
  while(out.get([x,y,z].join())?.[3]===0)y++;
  if(y>=5){attach(x,y-1,z,true);stone(x,y-1,z,'limestone','stalactite',(x+z)%4)}
 }
 for(const [x,z,m,g] of [[1186,1174,'ore_rock','ore_cluster'],[1188,1176,'limestone','rock_spire'],[1189,1173,'granite','boulder'],[1203,1173,'slate','scree'],[1207,1176,'limestone','rock_spire'],[1206,1173,'ore_rock','ore_cluster']]){
  if(out.get([x,2,z].join())?.[3]!==0)continue;
  attach(x,2,z,false);stone(x,2,z,m,g,x%4);
 }
 return [...out.values()];
}
export const open=w=>[[1195,1,1175],[1201,1,1175],[1188,1,1175],[1194,1,1176]].some(p=>mask(w.getBlock(...p)));
