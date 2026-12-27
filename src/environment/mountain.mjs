// East ridge. Grid samples are heights in eighths above the court.
// Each vertical slice uses the same diagonal and plane as its parent triangle.
export const X=1219,Y=5,Z=1180,W=13,D=12,START=65000;
export const grid=[
 [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 [0,7,16,27,42,32,18,23,36,19,12,6,2,0],
 [0,14,43,66,80,68,41,58,74,52,31,17,9,0],
 [0,19,59,83,92,76,61,70,65,55,46,36,15,0],
 [0,21,56,72,72,68,64,60,56,52,52,39,19,0],
 [0,13,48,72,72,68,64,60,56,52,52,28,13,0],
 [0,7,21,52,44,37,23,43,47,48,48,34,16,0],
 [0,3,11,18,25,21,28,30,38,44,44,24,8,0],
 [0,2,6,12,17,24,25,34,36,40,40,29,13,0],
 [0,4,8,12,16,20,24,28,32,36,36,23,7,0],
 [0,4,8,12,16,20,24,28,32,36,36,19,9,0],
 [0,1,3,6,8,9,13,17,14,20,16,7,4,0],
 [0,0,0,0,0,0,0,0,0,0,0,0,0,0]
];
export const route=[[0,9.5],[9.5,9.5],[9.5,4.5],[3.5,4.5]];
const profiles=new Map(),codes=new Map(),cells=[];
export const isRock=id=>id>=START&&profiles.has(id);
export const tileOf=id=>profiles.get(id);
function rock(base,h){
 if(Math.min(...h)>=8)return base;
 const key=[base,...h].join();
 if(codes.has(key))return codes.get(key);
 const id=START+codes.size;
 if(id>=65535)throw RangeError('Mountain state budget');
 profiles.set(id,Object.freeze({base,h:Object.freeze(h)}));codes.set(key,id);return id;
}
function stratum(x,y,z,h){
 const top=Math.max(...h),relief=top-Math.min(...h);
 const path=z===9&&x<=9||x===9&&z>=4&&z<=9||z===4&&x>=3&&x<9;
 if(top<=8&&path)return 4;
 if(top<=8&&relief<=7&&y<2)return 1;
 const fault=x>=6&&z<8?1:0;
 const band=y+fault+Math.floor((x+z*.5)/6);
 if(band===5&&x>=2&&x<=7&&z<=6)return 9;
 if(band<2)return 6;
 if(band<4)return 8;
 if(band===4)return 7;
 if(band<7)return 19;
 if(band<9)return 6;
 return band===9?19:7;
}
for(let z=0;z<D;z++)for(let x=0;x<W;x++){
 const corners=[grid[z][x],grid[z][x+1],grid[z+1][x+1],grid[z+1][x]];
 for(let j=0;j*8<Math.max(...corners);j++){
  const h=corners.map(v=>v-j*8);
  cells.push([X+x,Y+j,Z+z,rock(stratum(x,j,z,h),h)]);
 }
}
export const layout=()=>cells.map(c=>c.slice());
export const installed=w=>cells.every(([x,y,z,id])=>w.getBlock(x,y,z)===id);
// Separate mineable debris below the western face. The trail stays clear.
export function talus(reg){
 return [
  [1218,1184,'granite','boulder'],[1217,1185,'sandstone','fieldstone'],
  [1218,1186,'gravel','scree'],[1218,1187,'granite','tilted_stratum'],
  [1217,1187,'slate','scree']
 ].map(([x,z,m,g],i)=>[x,Y,z,reg.compose(m,g,i%4).id]);
}
