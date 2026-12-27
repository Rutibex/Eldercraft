// A regular 16-gon of radius r occupies K*r². Choose r to keep the
// physical area and the material ledger (twentieths of a cell) identical.
const K=8*Math.sin(Math.PI/8);
function arc(x,y,r,start,n){
 return Array.from({length:n+1},(_,i)=>{
  const a=start+i*Math.PI/8;
  return [x+r*Math.cos(a),y+r*Math.sin(a)];
 });
}
const circle=area=>arc(.5,.5,Math.sqrt(area/K),0,15);
const shaft=(prism,area,lo=0,hi=1)=>prism(circle(area),lo,hi,0,true);
const upright=area=>({prism})=>[shaft(prism,area)];
const half=Math.sqrt(.7/K),quarter=Math.sqrt(3/K);
const corner=Math.sqrt(.05/(1-K/4));
export const rounds=[
 ['cylinder',28,1,.75,upright(.75)],
 ['pillar',29,1,.45,upright(.45)],
 ['slim_pillar',30,1,.15,upright(.15)],
 ['round_base',31,1,.55,({prism})=>[shaft(prism,.75,0,1/3),shaft(prism,.45,1/3,1)]],
 ['capital',32,1,.55,({prism})=>[shaft(prism,.45,0,2/3),shaft(prism,.75,2/3,1)]],
 ['drum',33,2,.3,({prism},r)=>[shaft(prism,.6,r/2,(r+1)/2)]],
 ['half_column',34,4,.35,({prism},r)=>[prism(arc(.5,0,half,0,8),0,1,r,true)]],
 ['quarter_column',35,4,.75,({prism},r)=>[prism([[0,0],...arc(0,0,quarter,0,4)],0,1,r,true)]],
 ['round_beam',36,2,.45,({prism},r)=>[prism(circle(.45),0,1,r)]],
 ['round_coping',37,2,.35,({prism},r)=>[prism(arc(.5,0,half,0,8),0,1,r)]],
 ['rounded_corner',38,4,.95,({prism},r)=>[prism([[0,0],[1,0],...arc(1-corner,1-corner,corner,0,4),[0,1]],0,1,r,true)]]
];
// The northern hill already rises from Y=5 to 11. Fill just the missing
// terrace, so old worlds and edits are unchanged until the player builds.
export function colonnade(reg){
 const cells=[];
 function put(x,y,z,m,g='cube',r=0){
  cells.push([1205+x,y,1176+z,reg.compose(m,g,r).id]);
 }
 for(let x=-8;x<=8;x++){
  for(let z=3;z<=7;z++){
   for(let y=13-z;y<=10;y++)put(x,y,z,y===10?'flagstone':'masonry');
  }
  for(let z=-2;z<=2;z++){
   if(z===-2&&x%3===0)put(x,11,z,'granite');
   else put(x,11,z,'sandstone','quarter_slab');
  }
  // Rear parapet, open clerestory and timber pilasters.
  put(x,11,-3,'slate');
  for(let y=12;y<=15;y++){
   if(x%3===0||Math.abs(x)===8)put(x,y,-3,'sandstone');
   else if(y===15)put(x,y,-3,'timber','round_beam',1);
   else if(y===12)put(x,y,-3,'limestone','round_coping',1);
  }
 }
 for(let z=3;z<=8;z++)for(let x=9;x<=10;x++)put(x,13-z,z,'limestone','fine_stair',3);
 for(const z of [-2,2])for(const x of [-8,-5,-2,2,5,8]){
  // Replace the quarter floor with a full plinth and a contrasting shaft.
  const foot=cells.find(c=>c[0]===1205+x&&c[1]===11&&c[2]===1176+z);
  foot[3]=reg.compose('granite','round_base').id;
  for(let y=12;y<15;y++)put(x,y,z,z===2?'limestone':'brick','pillar');
  put(x,15,z,'granite','capital');
 }
 for(let x=-8;x<=8;x++){
  for(let z=-3;z<=3;z++){
   if(Math.abs(z)===2)put(x,16,z,'sandstone');
   const d=Math.abs(z);
   if(d<2)put(x,16,z,'tile','quarter_slab',3);
   if(!d)for(let y=17;y<=18;y++)put(x,y,z,'timber');
   if(d===1)put(x,17,z,'brick');
   put(x,19-d,z,'slate',d?'ramp':'round_coping',z>0?3:1);
  }
 }
 for(const x of [-7,-4,4,7]){
  put(x,11,5,x<0?'timber':'brick',Math.abs(x)===4?'drum':'cylinder');
  if(Math.abs(x)===7)put(x,12,5,'glass','slim_pillar');
 }
 for(const x of [-8,8]){
  for(let z=3;z<=6;z++)put(x,11,z,'limestone','round_coping');
  put(x,11,7,'granite','rounded_corner',x<0?2:1);
  put(x,12,7,'sandstone','quarter_column',x<0?2:1);
 }
 for(let x=-7;x<=7;x++){
  if(x%3===0)for(let y=12;y<=15;y++)put(x,y,-2,'timber','half_column',0);
 }
 return cells;
}
