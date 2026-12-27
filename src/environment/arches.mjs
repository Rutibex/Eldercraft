// A concave opening is the union of convex strips above its spring line.
// Local +X points toward the crown. Each strip has its own collision planes.
function arch(points,depth=1,thickness=0,vertical=false){
 return ({prism},r)=>points.slice(1).map(([x,y],i)=>{
  const [a,b]=points[i],hi=v=>thickness?v+thickness:1;
  const p=[[a,b],[x,y]];
  if(hi(y)>y)p.push([x,hi(y)]);
  p.push([a,hi(b)]);
  return prism(p,(1-depth)/2,(1+depth)/2,r,vertical);
 });
}
const round=[[0,0],[.25,.56],[.5,.8],[.75,.94],[1,1]];
const pointed=[[0,0],[.25,.35],[.5,.58],[.75,.77],[1,1]];
const low=[[0,0],[.25,.23],[.5,.32],[.75,.4],[1,.5]];
const shell=[[0,0],[.25,.48],[.5,.68],[.75,.77],[1,.8]];
// One quarter of a 16-sided ring. Choose the bore to keep exactly four stock units.
function curvedWall({prism},r){
 const sector=2*Math.sin(Math.PI/8),outer=1,inner=Math.sqrt(1-.2/sector);
 const point=(radius,i)=>[radius*Math.cos(i*Math.PI/8),1-radius*Math.sin(i*Math.PI/8)];
 return Array.from({length:4},(_,i)=>prism([point(inner,i),point(inner,i+1),point(outer,i+1),point(outer,i)],0,1,r,true));
}
export const arches=[
 ['round_arch',39,4,.30,arch(round)],
 ['pointed_arch',40,4,.45,arch(pointed)],
 ['low_arch',41,4,.70,arch(low)],
 ['window_arch',42,4,.15,arch(round,.5)],
 ['barrel_vault',43,4,.20,arch(shell,1,.2)],
 ['vault_rib',44,4,.10,arch(shell,.5,.2)],
 ['great_arch_foot',45,4,.10,arch([[0,0],[.125,.7],[.25,1]])],
 ['great_arch_shoulder',46,4,.70,arch([[0,0],[.25,0],[.5,.32],[.75,.53],[1,.7]])],
 ['great_arch_crown',47,4,.10,arch([[0,.7],[.5,.95],[1,1]])],
 ['curved_wall',48,4,.20,curvedWall]
];
export function arcade(registry){
 const cells=[];
 function put(x,y,z,m,g='cube',r=0){
  cells.push([1188+x,5+y,1219+z,registry.compose(m,g,r).id]);
 }
 for(let x=0;x<=18;x++){
  const pier=x%3===0;
  for(let z=0;z<=5;z++){
   const edge=z===0||z===5;
   if(edge&&pier){
    put(x,0,z,'granite','round_base');
    put(x,1,z,'limestone','pillar');
    put(x,2,z,'granite','capital');
   }else put(x,0,z,z===2||z===3?'sandstone':'flagstone','quarter_slab');
   if(edge){
    if(pier)put(x,3,z,'granite');
    else put(x,3,z,'limestone',['round_arch','pointed_arch','low_arch'][Math.floor(x/3)%3],x%3===1?0:2);
    put(x,4,z,'brick','beam',0);
    continue;
   }
   const side=z===1||z===4,r=z<3?1:3;
   const m=pier?'sandstone':'brick';
   if(side)put(x,3,z,m,'great_arch_foot',r);
   put(x,4,z,m,side?'great_arch_shoulder':'great_arch_crown',r);
   if(!side)put(x,5,z,'slate','barrel_vault',r);
   else put(x,5,z,'slate','round_coping',1);
  }
 }
 // Smaller open-ended ribbed canopy on the western approach.
 for(let x=-4;x<0;x++){
  for(const z of [2,3])put(x,0,z,'sandstone','quarter_slab');
  for(const z of [1,4]){
   if(x===-3||x===-2){
    put(x,0,z,'masonry');
    put(x,2,z,'limestone','window_arch',x===-3?0:2);
   }else for(let y=0;y<3;y++)put(x,y,z,'masonry',x===-4?'rounded_corner':'cube',x===-4?(z===1?3:2):0);
  }
  for(const z of [2,3])put(x,3,z,x%2?'timber':'sandstone',x%2?'barrel_vault':'vault_rib',z===2?1:3);
 }
 return cells;
}
