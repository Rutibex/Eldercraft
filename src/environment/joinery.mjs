// Single transactional blueprint. Keep the historic grounds generator unchanged.
export function joinery(registry){
 const cells=[];
 function put(x,y,z,m,g='cube',r=0){
  cells.push([1170+x,5+y,1173+z,registry.compose(m,g,r).id]);
 }
 for(let x=0;x<=8;x++)for(let z=0;z<=4;z++){
  const end=x===0||x===8, edge=z===0||z===4, pier=edge&&x%4===0||end&&z===2;
  put(x,0,z,pier?'granite':end||!z?'brick':'flagstone',pier||end||!z?'cube':'quarter_slab');
  if(pier){
   for(let y=1;y<=2;y++)put(x,y,z,'timber',end?'post':'slim_post');
   put(x,3,z,'timber');
  }else if(edge||end){
   put(x,3,z,'timber','beam',edge?4:5);
   if(!z||end){
    put(x,1,z,'glass','panel',edge?5:4);
    put(x,2,z,'glass','panel',edge?5:4);
   }
  }else if(x%2===0)put(x,3,z,'planks','joist',5);
 }
 // Wide overhanging eaves and a central skylight.
 for(let x=-1;x<=9;x++)for(let z=-1;z<=5;z++){
  const rim=x===-1||x===9||z===-1||z===5;
  if(!rim&&x>=2&&x<=6&&z>=1&&z<=3)put(x,4,z,'glass','plate');
  else put(x,4,z,rim?'slate':'tile',rim?'plate':'quarter_slab');
 }
 for(const x of [1,2,6,7])put(x,0,5,'sandstone','thick_slab');
 for(const x of [0,8]){
  put(x,0,5,'brick');put(x,1,5,'limestone','corner_post',x?1:0);
 }
 return cells;
}
