// North-west range. Separate paths leave the middle window and glass pane accessible.
export function provingGround(reg){
 const cells=[];
 function put(x,y,z,m,g='cube',r=0){cells.push([1174+x,5+y,1175+z,reg.compose(m,g,r).id])}
 for(const x of [-4,4]){
  put(x,0,2,'sandstone',x<0?'ramp':'fine_stair',3);
  for(let z=-3;z<=1;z++)put(x,0,z,'flagstone');
  put(x,0,-4,'sandstone','stair',1);
 }
 for(let x=-3;x<=3;x++){
  if(x===-1){put(x,2,0,'flagstone','slab');continue}
  put(x,0,0,'brick');
  put(x,1,0,...(x===-2?['timber','window_frame']:x===2?['glass']:x===0?['limestone','cross_window']:['limestone','pillar']));
  put(x,2,0,'flagstone','slab');
  if(x%2===0){
   put(x,0,-3,'timber','post');put(x,1,-3,'brick','cylinder');put(x,2,-3,'sandstone','capital');
  }
 }
 for(const x of [-5,5])for(const z of [-3,1,4]){
  put(x,0,z,'granite','round_base');put(x,1,z,'limestone','pillar');put(x,2,z,'sandstone','capital');
 }
 return cells;
}
