// Local east is +X. Courtyard floor at 5 m.
export function grounds(cx,cy,cz,I){
 const bx=cx*16-1200,bz=cz*16-1200;
 if(bx>32||bx< -48||bz>32||bz< -48||cy>0||cy< -1)return I.air;
 const a=new Uint16Array(4096);
 function fill(x,y,z,X,Y,Z,id){
  for(let j=Math.max(y,cy*16);j<=Math.min(Y,cy*16+15);j++)
   for(let k=Math.max(z,bz);k<=Math.min(Z,bz+15);k++)
    for(let i=Math.max(x,bx);i<=Math.min(X,bx+15);i++)a[i-bx+16*(k-bz+16*(j-cy*16))]=id;
 }
 fill(-32,-5,-32,32,2,32,I.granite);
 fill(-32,3,-32,32,4,32,I.grass);
 fill(-15,4,-13,16,4,13,I.flagstone);
 fill(-30,4,-2,30,4,2,I.sandstone);
 for(const sign of [-1,1]){
  for(const axis of [0,1])for(let n=-32;n<=32;n++){
   const x=axis?n:sign*32,z=axis?sign*32:n;
   fill(x,5,z,x,n%4?8:10,z,I.masonry);
   fill(x,9,z,x,9,z,I.slate);
  }
  for(let i=0;i<12;i++){
   const x=-9+i*2,z=sign*4;
   fill(x,5,z,x,5,z,I.slate);
   fill(x,6,z,x,6,z,1+i+(sign>0?12:0));
  }
  for(let i=0;i<16;i++)fill(-14+i*2,5,sign*10,-14+i*2,5,sign*10,25+i+(sign>0?16:0));
  for(let x=-14;x<=14;x+=7){
   fill(x,5,sign*7,x,10,sign*7,I.timber);
   fill(x,5,sign*7,x,5,sign*7,I.brick);
  }
  fill(-15,11,sign*7,15,11,sign*7,I.planks);
  fill(-15,12,sign*7,15,12,sign*7,I.slate);
 }
 // East hall and stepped dais
 fill(18,4,-8,29,4,8,I.tile);
 for(let x=18;x<=28;x+=5)for(const z of [-7,-3,3,7]){
  fill(x,5,z,x,12,z,I.limestone);
  fill(x,5,z,x,5,z,I.granite);
  fill(x,12,z,x,12,z,I.granite);
 }
 for(let i=0;i<3;i++)fill(17,13+i,-8+2*i,29,13+i,8-2*i,I.slate);
 for(let i=0;i<3;i++)fill(21+i,5,-2,27,5+i,2,I.masonry);
 fill(26,8,0,26,10,0,I.wardstone);
 // Pool, ice, stepped hillside and quarry
 fill(-13,2,17,9,4,25,I.water);fill(5,4,17,9,4,25,I.ice);
 for(let i=0;i<6;i++)fill(-20+i,5+i,-29,18-i,5+i,-17-i,I.grass);
 for(let i=0;i<6;i++)fill(-29,5,-13+i*4,-23,5+i,-10+i*4,5+i);
 // Viewing platform and return steps.
 fill(-2,5,8,1,7,8,I.masonry);
 fill(-2,8,8,1,8,8,I.planks);
 for(let j=0;j<4;j++)fill(2+j,5,8,2+j,8-j,8,I.masonry_stair_2);
 // ME06. Both slopes descend west; only the runout material changes.
 fill(-14,3,16,4,3,17,I.slate);
 fill(-14,4,17,4,4,17,I.ice);
 for(const z of [14,16]){
  fill(-14,4,z,4,4,z,z===14?I.flagstone:I.ice);
  for(let j=0;j<3;j++){
   if(j)fill(1+j,5,z,1+j,4+j,z,I.masonry);
   fill(1+j,5+j,z,1+j,5+j,z,I.masonry_ramp_0);
  }
  fill(-14,5,z,-14,6,z,I.brick);
 }
 return a;
}
