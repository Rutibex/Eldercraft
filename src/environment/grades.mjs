// Each profile runs along local +X. The engine rotates both mesh and collision.
const incline=(a,b)=>({prism},r)=>[prism([[0,0],[1,0],[1,b],...(a?[[0,a]]:[])],0,1,r)];
const flight=(base,rise)=>({box},r)=>Array.from({length:5},(_,i)=>
 box(i/5,0,(i+1)/5,base+(i+1)*rise,0,1,r));
export const grades=[
 ['half_ramp_low',15,4,.25,incline(0,.5)],
 ['half_ramp_high',16,4,.75,incline(.5,1)],
 ...Array.from({length:5},(_,i)=>['gentle_ramp_'+(i+1),17+i,4,(2*i+1)/10,incline(i/5,(i+1)/5)]),
 ['fine_stair',22,4,.6,flight(0,.2)],
 ['shallow_stair_low',23,4,.3,flight(0,.1)],
 ['shallow_stair_high',24,4,.8,flight(.5,.1)],
 ['ridge',25,2,.25,({prism},r)=>[prism([[0,0],[1,0],[.5,.5]],0,1,r)]],
 ['valley',26,2,.25,({prism},r)=>[prism([[0,0],[.5,0],[0,.5]],0,1,r),prism([[.5,0],[1,0],[1,.5]],0,1,r)]],
 ['inverted_ramp',27,4,.5,({prism},r)=>[prism([[0,0],[1,1],[0,1]],0,1,r)]]
];
export function gradeCourse(reg){
 const cells=[];
 function put(x,y,z,m,g='cube',r=0){
  cells.push([x,y,z,reg.compose(m,g,r).id]);
 }
 function column(x,z,top,m,g,r=0){
  for(let y=5;y<top;y++)put(x,y,z,'masonry');
  put(x,top,z,m,g,r);
 }
 // Five two-metre lanes share a level landing at Y=7.
 for(let z=1221;z<=1230;z++){
  const lane=Math.floor((z-1221)/2),run=[5,2,2,2,1][lane];
  const m=['grass','limestone','ice','brick','planks'][lane];
  for(let i=0;i<run*2;i++){
   const g=['gentle_ramp_'+(1+i%5),'half_ramp_','half_ramp_','shallow_stair_','fine_stair'][lane];
   column(1224-run*2+i,z,5+Math.floor(i/run),m,run===2?g+(i%2?'high':'low'):g);
  }
  for(let x=1224;x<=1226;x++)column(x,z,6,'flagstone');
  for(let x=1227;x<=1229;x++){
   if(z>=1228)column(x,z,6,'flagstone');
   else if(z>=1226)column(x,z,7+1227-z,'sandstone','fine_stair',3);
   else column(x,z,8,'tile');
  }
 }
 // A roofed lookout marks the top of the northbound return flight.
 for(let z=1221;z<=1225;z++){
  for(const x of [1227,1229]){
   if(z===1221||z===1225)for(let y=9;y<=11;y++)put(x,y,z,'timber','post');
   else put(x,11,z,'timber','beam',5);
  }
  for(let x=1226;x<=1230;x++){
   const d=Math.abs(x-1228);
   put(x,14-d,z,'slate',d?'ramp':'ridge',x>1228?2:0);
   if(d===1)put(x,12,z,'planks','inverted_ramp',x>1228?2:0);
  }
 }
 for(let z=1221;z<=1230;z++)put(1230,5,z,'granite','valley',0);
 return cells;
}
