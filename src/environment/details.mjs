// Profiles are measured in metres. Disjoint convex parts keep the mesh,
// collision planes and twentieth-metre-cubed stock costs in agreement.
function pitched({prism},r){
 const d=1-Math.sqrt(.75);
 return [prism([[0,0],[d,0],[1,1-d],[1,1],[1-d,1],[0,d]],0,1,r)];
}
function shallow(h){
 return ({prism},r)=>[prism([[0,h],[1,h+.4],[1,h+.6],[0,h+.2]],0,1,r)];
}
function frame(cross){
 return ({box},r)=>{
  const t=cross ? .2/.51 : .15/.36;
  const bar=(x,y,X,Y)=>box(x,y,X,Y,.5-t/2,.5+t/2,r);
  const pieces=[bar(0,0,1,.1),bar(0,.9,1,1),bar(0,.1,.1,.9),bar(.9,.1,1,.9)];
  if(cross)pieces.push(bar(.45,.1,.55,.9),bar(.1,.45,.45,.55),bar(.55,.45,.9,.55));
  return pieces;
 };
}
function oculus({prism,box},r){
 const bar=(x,y,X,Y)=>box(x,y,X,Y,.34,.66,r);
 const parts=[bar(0,0,1,.125),bar(0,.875,1,1),bar(0,.125,.125,.875),bar(.875,.125,1,.875)];
 for(const x of [.125,.875])for(const y of [.125,.875]){
  const a=x<.5?.125:-.125,b=y<.5?.125:-.125;
  const p=[[x,y],[x+a,y],[x,y+b]];
  parts.push(prism(a*b>0?p:p.reverse(),.34,.66,r));
 }
 return parts;
}
// Local X points away from the mounting face. Rotate by quarter turns.
function courses(rows){
 return ({box},r)=>rows.map(([y,Y,width])=>box(0,y,width,Y,0,1,r));
}
export const details=[
 ['roof_pitch',49,4,.25,pitched],
 ['roof_lower',50,4,.2,shallow(0)],
 ['roof_upper',51,4,.2,shallow(.4)],
 ['ridge_cap',52,2,.15,({prism},r)=>[prism([[0,0],[1,0],[.5,.3]],0,1,r)]],
 ['window_frame',53,2,.15,frame(false)],
 ['cross_window',54,2,.2,frame(true)],
 ['oculus',55,2,.15,oculus],
 ['cornice',56,4,.25,courses([[.5,.7,.3],[.7,.9,.55],[.9,1,.8]])],
 ['plinth_trim',57,4,.2,courses([[0,.1,.7],[.1,.3,.5],[.3,.4,.3]])],
 ['sill',58,4,.1,courses([[.8,.9,.35],[.9,1,.65]])],
 ['corbel',59,4,.15,({prism},r)=>[prism([[0,0],[.6,1],[0,1]],.25,.75,r)]],
 ['dentils',60,4,.15,({box},r)=>[box(0,.8,.5,1,0,1,r),...Array.from({length:4},(_,i)=>box(0,.55,.4,.8,.0625+i/4,.1875+i/4,r))]],
 ['diamond_boss',61,4,.1,({prism},r)=>[prism([[.5,0],[1,.5],[.5,1],[0,.5]],0,.2,(r+3)%4)]],
 ['finial',62,1,.2,({box})=>[box(0,0,1,.2,.25,.75),box(.4,.2,.6,.7,.4,.6),box(.2,.7,.8,1,5/18,13/18)]],
 ['chimney_pot',63,1,.2,({box})=>[box(.2,0,.8,1,.2,.3),box(.2,0,.8,1,.7,.8),box(.2,0,.3,1,.3,.7),box(.7,0,.8,1,.3,.7)]],
 ['gable_lower',64,4,.4,({prism},r)=>[prism([[0,0],[1,0],[1,.6],[0,.2]],0,1,r)]],
 ['gable_upper',65,4,.8,({prism},r)=>[prism([[0,0],[1,0],[1,1],[0,.6]],0,1,r)]]
];
// Timber and brick test house. A separate panel behind the frame lets the
// player remove the glazing while retaining the outer woodwork.
export function guildhall(reg){
 const cells=[];
 function put(x,y,z,m,g='cube',r=0){
  cells.push([1183+x,5+y,1188+z,reg.compose(m,g,r).id]);
 }
 for(let x=-3;x<=7;x++)for(let z=-4;z<=0;z++){
  const front=z===0,end=x===-3||x===7,wall=front||z===-4||end;
  const door=front&&x===0;
  if(!wall||door)put(x,0,z,'planks','quarter_slab');
  if(!wall)continue;
  for(let y=0;y<4;y++){
   if(door&&y<3)continue;
   const window=(front||z===-4)&&[-2,2,4,6].includes(x);
   if(y===1&&window){
    put(x,y,z,'timber',x===-2?'window_frame':'cross_window');
    if(front&&x>0)put(x,y,z-1,'glass','panel',3);
   }else if(y===2&&window)put(x,y,z,'limestone','oculus');
   else if(end||x===3||front&&Math.abs(x)===1)put(x,y,z,'timber');
   else put(x,y,z,y===0?'brick':y===3?'timber':'plaster');
  }
 }
 for(let x=-3;x<=7;x++){
  if(x!==0)put(x,0,1,'sandstone',[-2,2,4,6].includes(x)?'sill':'plinth_trim',1);
  if([-3,-1,1,3,7].includes(x))put(x,2,1,'timber','corbel',1);
  put(x,3,1,'limestone',Math.abs(x)<=1?'dentils':'cornice',1);
 }
 // Steep front gable and a lower tiled wing.
 for(let z=-4;z<=1;z++){
  for(let x=-3;x<=3;x++){
   const h=7-Math.abs(x);
   if((z===0||z===-4)&&x!==0)for(let y=4;y<h;y++)put(x,y,z,'plaster');
   if(x===0){
    if(z===0||z===-4){put(0,4,z,'timber');put(0,5,z,'sandstone','oculus');put(0,6,z,'timber')}
    if(z===1)put(x,h,z,'granite','finial');else put(x,h,z,'tile','ridge_cap');
   }else if(z===0||z===-4)put(x,h,z,'plaster','ramp',x<0?0:2);
   else put(x,h,z,'slate','roof_pitch',x<0?0:2);
  }
  for(let x=4;x<=7;x++){
   const end=z===0||z===-4;
   put(x,4,z,end?'brick':'tile',(end?'gable_':'roof_')+(x===4||x===7?'lower':'upper'),x<=5?0:2);
  }
 }
 put(0,5,-1,'glass','panel',3);
 put(0,4,1,'tile','diamond_boss',1);
 put(0,6,1,'tile','diamond_boss',1);
 put(6,5,-3,'brick');put(6,6,-3,'brick','chimney_pot');
 return cells;
}
