// Brackenford. Local +Z points out of each front door.
const names=['Wren & Fir','Civic Hall','Chart House','Old Library','Marshwort','Cottage','Reeve’s House','Scriptorium','Cloth Market','Copper Cup','Glass & Root','Millwright','Winter Garden','Star Chapel','Reliquary','Trail Lodge'];
export const lots=[];
let seed=72971;
const roll=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)%n;
for(const [j,dz] of [-30,-9,9,30].entries())for(const [i,dx] of [-52,-32,-12,12,32,52].entries()){
 const id=lots.length,recipe=[5,4,3,13,6,5,15,11,0,8,10,5,5,2,1,9,12,5,5,7,6,14,5,5][id];
 const upper=[2,4,8,9,14,15,19,20].includes(id);
 const x=2055+dx+roll(3)-1,z=1200+dz,dir=j%2?-1:1;
 lots.push({id,x,z,dir,recipe,upper,name:recipe===5?'Cottage '+(id+1):names[recipe],w:upper?6:5+roll(2),d:upper?6:5+roll(2),roof:['slate','tile','shingles','thatch'][roll(4)],wall:['plaster','limestone','brick','sandstone'][roll(4)],culture:1+roll(8),seed:1+roll(800),porch:roll(3)});
}
export const inside=(x,z)=>Math.abs(x-2055)<=64&&Math.abs(z-1200)<=40;
export const address=(x,z)=>lots.find(b=>Math.abs(x-b.x-.5)<b.w+.6&&Math.abs(z-b.z-.5)<b.d+.6);
export function grade(x,z,h){
 const a=Math.max(Math.abs(x-2055)-64,Math.abs(z-1200)-40,0);
 const t=Math.min(1,a/28);
 return Math.round(4*(10+(h-10)*t))/4;
}
let chunks;
function build(reg){
 const map=new Map(),ids=new Map();
 function put(x,y,z,m,g='cube',r=0){
  const key=(x>>4)+','+(y>>4)+','+(z>>4);
  if(!map.has(key))map.set(key,new Map());
  if(g==='cube'||g==='post')r=0;const name=m+':'+g+r;
  if(!ids.has(name))ids.set(name,reg.compose(m,g,r).id);
  map.get(key).set((x&15)+16*((z&15)+16*(y&15)),ids.get(name));
 }
 for(let x=1992;x<=2118;x++)for(let z=1161;z<=1239;z++){
  const u=Math.abs(x-2055),v=Math.abs(z-1200);
  if(u<=4||v<=1||Math.abs(v-19.5)<=2.5||u<=12&&Math.abs(v-19.5)<5)
   put(x,9,z,u<=4||u<=12&&v>14&&v<25?'flagstone':'gravel');
 }
 for(const b of lots){
  const {x,z,dir:s,w,d,wall,roof,upper}=b,H=upper?8:4;
  const P=(u,y,v,m,g,r=0)=>put(x+s*u,10+y,z+s*v,m,g,r);
  for(let u=-w;u<=w;u++)for(let v=-d;v<=d;v++){
   const side=Math.abs(u)===w,end=Math.abs(v)===d;
   P(u,-1,v,side||end?'masonry':'planks');
   if(upper&&!(u===5&&v>=-4&&v<=3))P(u,3,v,'planks');
   if(!(side||end))continue;
   for(let y=0;y<H;y++){
    const k=y%4;
    if(v===d&&Math.abs(u)<=1&&y<3){
     if(y===2)P(u,y,v,'limestone',u?'great_arch_shoulder':'great_arch_crown',u*s>0?2:0);
     else if(y===1&&u)P(u,y,v,'limestone','great_arch_foot',u*s>0?2:0);
     continue;
    }
    const window=end?Math.abs(u)===3:Math.abs(v)===2;
    if(window&&k===1)P(u,y,v,'timber','cross_window',end?0:1);
    else if(window&&k===2)P(u,y,v,'limestone','oculus',end?0:1);
    else P(u,y,v,k===3||side&&end||end&&Math.abs(u)===2||side&&v===0?'timber':!y?'masonry':wall);
   }
  }
  if(upper)for(let i=0;i<8;i++){
   const h=i>>1;
   for(let y=0;y<h;y++)P(5,y,3-i,'timber');
   P(5,h,3-i,'planks',i%2?'shallow_stair_high':'shallow_stair_low',s===1?3:1);
   if(i>2)P(4,4,3-i,'timber','post');
  }
  const cross=[0,4,7,9,11,13,17,19,22].includes(b.id);
  const hip=[1,5,8,10,12,15,18,21,23].includes(b.id);
  const span=cross?d:w;
  for(let u=-w-1;u<=w+1;u++)for(let v=-d-1;v<=d+1;v++){
   const side=hip?d-Math.abs(v)<w-Math.abs(u):cross;
   const t=side?v:u,y=H+(side?d:w)-Math.abs(t);
   const edge=!hip&&(side?Math.abs(u)===w:Math.abs(v)===d);
   if(edge)for(let k=H;k<y;k++){
    const eye=k===H+1&&t===0;
    P(u,k,v,eye?'limestone':t===0?'timber':wall,eye?'oculus':'cube',eye&&side?1:0);
   }
   if(hip&&d-Math.abs(v)===w-Math.abs(u))P(u,y,v,roof);
   else if(!t)P(u,y,v,roof,'ridge_cap',side?1:0);
   else P(u,y,v,edge?wall:roof,edge?'ramp':'roof_pitch',(t*s<0?0:2)+(side?1:0));
  }
  const flue=H+span-(cross||hip?2:1);
  for(let y=H-1;y<=flue;y++)P(-2,y,-d+2,'brick');
  P(-2,flue+1,-d+2,'brick','chimney_pot');
  for(let v=d+1;v<=10;v++)for(let u=-1;u<=1;u++)P(u,-1,v,'gravel');
  // Kitchen plots with a timber boundary and raised beds.
  if(Math.abs(z-1200)===30){
   for(let u=-w;u<=w;u++)for(let v=-9;v< -d;v++){
    if(v===-9||Math.abs(u)===w)P(u,0,v,'timber',Math.abs(u)%3===0?'post':'beam',v===-9?2:3);
    else if(u%2)P(u,0,v,'dirt','quarter_slab');
   }
  }
  if([0,5,6,11,12,17,18,23].includes(b.id)){
   const sign=(x<2055?-1:1)*s;
   for(let u=w+1;u<=w+3;u++)for(let v=-3;v<=3;v++){
    P(sign*u,-1,v,'planks');P(sign*u,3,v,'slate','quarter_slab');
    if(u===w+3&&Math.abs(v)===3)for(let k=0;k<3;k++)P(sign*u,k,v,'timber','post');
   }
  }
  for(let v=d+1;v<=d+3;v++)for(let u=-2;u<=2;u++){
   P(u,-1,v,'flagstone');
   if(b.porch||upper){
    P(u,3,v,roof,'quarter_slab',0);
    if(Math.abs(u)===2&&v===d+3)for(let y=0;y<3;y++)P(u,y,v,b.porch===1?'timber':'limestone',y?'pillar':'round_base');
   }
  }
  if(b.recipe===13||b.recipe===1){
   for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
    if(Math.abs(u)===2||Math.abs(v)===2)for(let y=H+2;y<H+11;y++)
     P(u,y,v,'limestone',y===H+9&&(!u||!v)?'oculus':'cube',!v?0:1);
    P(u,H+11,v,'slate');if((u+v)%2===0)P(u,H+12,v,'limestone','finial');
   }
  }
 }
 // Twin stone fountains and sheltered market counters.
 for(const Z of [1180,1220]){
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const r=Math.max(Math.abs(i),Math.abs(j));
   put(2055+i,10,Z+j,r===2?'limestone':'water');
   if(!r){put(2055,10,Z,'granite','pillar');put(2055,11,Z,'limestone','pillar');put(2055,12,Z,'limestone','finial')}
  }
  for(const x of [2052,2058])for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const z=Z+(Z<1200?-7:7)+j;
   put(x+i,13,z,i%2?'thatch':'tile','quarter_slab');
   if(Math.abs(i)===1&&j)for(let k=10;k<13;k++)put(x+i,k,z,'timber','post');
   else if(!j)put(x+i,10,z,'planks');
  }
 }
 return map;
}
export function overlay(a,cx,cy,cz,reg){
 if(cx<124||cx>132||cz<72||cz>77||cy<0||cy>1)return a;
 chunks??=build(reg);
 const edits=chunks.get(cx+','+cy+','+cz);
 if(!edits)return a;
 if(typeof a==='number')a=new Uint16Array(4096).fill(a);
 for(const [i,id] of edits)a[i]=id;
 return a;
}
