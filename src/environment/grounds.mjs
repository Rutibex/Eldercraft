import {courtChunk} from './nexus.mjs';
import * as deeps from "./deeps.mjs";
import * as village from "./village.mjs";
import {grounds as court} from './court.mjs';
import {encode,layerId,elevation} from './elevation.mjs';
const {min,max,sin,cos,hypot,round,floor}=Math;
export function hash(x,z){
 let h=Math.imul(x,374761393)^Math.imul(z,668265263)^987654;
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;
}
const gauss=(a,b)=>Math.exp(-a*a-b*b);
export function vertex(X,Z){
 const x=X-2200,z=Z-1200,r=hypot(x,z);
 if(r>540)return -9;
 const coast=434+32*sin(z*.023)+24*cos(x*.034+z*.012)+17*sin((x-z)*.046)-r;
 const water=min(hypot(x-20,z*1.28)-47,x>12?Math.abs(z-21*sin((x-20)*.033))-6:999);
 let h=min(coast*.18,water*.32,10+4*sin(x*.037+sin(z*.06))+3*cos(z*.044)+1.7*sin((x+z)*.082)
 +64*gauss((x+108)/104,(z+190)/94)+43*gauss((x-170)/90,(z-168)/76)
 +26*gauss((x+260)/80,(z-100)/130)+1.2*sin(x*.14)*cos(z*.1));
 const f=min(1,max(0,(hypot(x+50,z)-3)/(h>5?27:12)));
 return deeps.grade(X,Z,village.grade(X,Z,max(-9,5+(h-5)*f)));
}
function corners(x,z){return [vertex(x,z),vertex(x+1,z),vertex(x+1,z+1),vertex(x,z+1)]}
export function height(x,z){
 const a=floor(x),b=floor(z),v=corners(a,b);
 return elevation(v.map(h=>h*8),x-a,z-b);
}
export function region(X,Z){if(Math.abs(X-1504)<22&&Math.abs(Z-1328)<22)return 'Witness Court';if(Math.abs(Z-1200)<45){if(Math.abs(X-1504)<45)return 'The Meridian';if(Math.abs(X-1632)<25)return 'Interface Hall';if(Math.abs(X-1200)<45)return 'Old testing grounds'}if(village.inside(X,Z))return village.address(X,Z)?.name||"Brackenford";
 const h=vertex(X,Z),x=X-2200,z=Z-1200;
 return h>32?'The Grey Teeth':h<=2&&hypot(x,z)>330?'Saltwind Strand':hypot(x-20,z*1.28)<70?'Mirror Lake':x>12&&Math.abs(z-21*sin((x-20)*.033))<17?'Reedwater Run':z<0?'Kestrel Heights':'Juniper Vale';
}
globalThis.PP={deeps,village,hash,height,region,vertex};
// Cache shared corner heights across vertical chunks and return uniform air/rock early.
const tiles=new Map();
function tile(cx,cz){
 const key=cx+','+cz;
 if(tiles.has(key))return tiles.get(key);
 const grid=new Float32Array(289);
 for(let z=0;z<=16;z++)for(let x=0;x<=16;x++)grid[x+17*z]=vertex(cx*16+x,cz*16+z);
 const data={grid,low:min(...grid),high:max(...grid)};
 if(tiles.size>=512)tiles.delete(tiles.keys().next().value);
 tiles.set(key,data);return data;
}
export function grounds(cx,cy,cz,I,reg){return deeps.overlay(surfaceChunk(cx,cy,cz,I,reg),cx,cy,cz,reg)}
function surfaceChunk(cx,cy,cz,I,reg){
 if(Math.abs(cx-102)<=2&&Math.abs(cz-91)<=2)return foundry(cx,cy,cz,I)
 if(Math.abs(cz-83)<=2&&Math.abs(cx-102)<=2)return courtChunk(cx,cy,cz-8,I,1632,true)
 if(Math.abs(cz-91)<=2&&Math.abs(cx-94)<=2)return courtChunk(cx,cy,cz-16,I,1504,true,true)
 if(Math.abs(cz-83)<=2&&Math.abs(cx-94)<=2)return courtChunk(cx,cy,cz-8,I,1504,true)
 if(Math.abs(cz-75)<=3){if(Math.abs(cx-94)<=3)return courtChunk(cx,cy,cz,I,1504);if(Math.abs(cx-102)<=2)return courtChunk(cx,cy,cz,I,1632)}
 if(Math.abs(cx-75)<=3&&Math.abs(cz-75)<=3)return court(cx,cy,cz,I);
 if(cy>5)return I.air;if(cy< -1)return I.granite;
 const {grid,low,high}=tile(cx,cz),y0=cy*16;
 if(y0>=max(high,1))return village.overlay(I.air,cx,cy,cz,reg);
 if(y0+16<low-3)return I.granite;
 const a=new Uint16Array(4096);
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
  const n=i+17*j,v=[grid[n],grid[n+1],grid[n+18],grid[n+17]],hi=max(...v),lo=min(...v);
  const top=hi<=2.5?I.sand:hi>42||hi-lo>1?I.granite:hi>32?I.gravel:I.grass;
  for(let y=y0;y<min(y0+16,max(hi,1));y++){
   const id=y>=hi?I.water:y+1<=lo?(y+1===hi?top:y<lo-3?I.granite:top===I.grass?I.dirt:top):
    hi-lo<=.75?layerId(top,v.map(h=>(h-y)*8)):encode(top,v.map(h=>max(0,min(8,(h-y)*8))));
   a[i+16*(j+16*(y-y0))]=id;
  }
 }
 return village.overlay(a,cx,cy,cz,reg);
}

// Twelve independent 14 x 14 bays with a dry perimeter.
function foundry(cx,cy,cz,I){
 if(cy<0||cy>1)return I.air
 const a=new Uint16Array(4096)
 for(let x=0;x<16;x++)for(let z=0;z<16;z++){
  const X=cx*16+x-1632,Z=cz*16+z-1456
  if(Math.abs(X)>35||Math.abs(Z)>27)continue
  const col=Math.floor((X+32)/16),row=Math.floor((Z+24)/16),bay=row*4+col
  const u=X+24-16*col,v=Z+16-16*row,r=Math.max(Math.abs(u),Math.abs(v))
  const inside=col>=0&&col<4&&row>=0&&row<3&&r<=6
  for(let j=0;j<16;j++){
   const y=cy*16+j
   let b=y<6?6823:y<9?I.granite:y===9?(X%16===0||Z%16===0?I.sandstone:I.flagstone):0
   if(y>=10&&y<=12&&(Math.abs(X)===35||Math.abs(Z)===27))b=6823
   if(inside){
    if(y===9&&r===6)b=I.brick
    if(y===10&&u===0&&v===6)b=I.wardstone
    if(y===10&&v===-6&&Math.abs(u)<6)b=[I.timber,I.brick,I.ice,I.ore_rock][col]
    if(bay===0&&v===-2&&y>=10&&y<=12)b=[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,6820,6821,6822,6824][u+6+13*(y-10)]||0
    if(bay===1&&y===10&&Math.abs(u)<4&&v===0)b=I.planks
    if(bay===2&&y>=10&&y<15&&Math.abs(u)<5&&Math.abs(v)<4)b=[6,7,8,9,6820][y-10]
    if(bay===3&&v===0&&Math.abs(u)<=3&&y>=10&&y<=17)b=y===10?14:u%2?3:4
    if(bay>=4&&y===9&&r<6)b=0
    if(bay>=4&&y===10&&r===6&&v!==6)b=I.masonry
    if(bay===5&&Math.abs(u)<=2&&v>=-4&&v<=2&&y>=9&&y<=12-v)b=I.slate
    if(bay===8&&y===9&&v===0&&Math.abs(u)<5)b=I.planks
    if(bay===9&&y===9&&v<0&&u===0)b=20
    if(bay===10&&y===9)b=I.dirt
    if(bay===11&&y===8&&r<5)b=0
   }
   a[x+16*(z+16*j)]=b
  }
 }
 return a
}
