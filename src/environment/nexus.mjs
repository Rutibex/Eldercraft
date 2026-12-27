// Two offshore courts built from native solids. Coordinates are local cell centres.
export function courtChunk(cx,cy,cz,I,base,court=false,academy=false){
 if(cy<0||cy>1)return I.air
 const a=new Uint16Array(4096),lab=court||base===1632,r=lab?17:35,bx=cx*16-base,bz=cz*16-1200
 function block(x,y,z,X,Y,Z,m){
 for(let j=Math.max(y,cy*16);j<=Math.min(Y,cy*16+15);j++)
 for(let k=Math.max(z,bz);k<=Math.min(Z,bz+15);k++)
 for(let i=Math.max(x,bx);i<=Math.min(X,bx+15);i++)a[i-bx+16*(k-bz+16*(j-cy*16))]=I[m]
 }
 for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
 const d=Math.max(Math.abs(x),Math.abs(z),Math.abs(x)+Math.abs(z)-r+7)
 if(d>r)continue
 const ring=Math.floor(Math.hypot(x,z-4))
 block(x,0,z,x,8,z,'granite')
 block(x,9,z,x,9,z,d>=r-2?'slate':ring===10||ring===12||ring===3||x===0||z===4?'sandstone':Math.abs(x)>12&&Math.abs(z)>13?'grass':(x%6===0||z%6===0)?'limestone':'flagstone')
 if(d===r)block(x,10,z,x,11,z,'masonry')
 }
 function pillar(x,z,h){
 for(const y of [10,10+h])block(x-1,y,z-1,x+1,y,z+1,'slate')
 block(x,11,z,x,9+h,z,'limestone');block(x,11+h,z,x,11+h,z,'wardstone')
 }
 for(const sign of [-1,1])for(let i=-(r-9);i<=r-9;i+=8){
 pillar(i,sign*(r-3),8);pillar(sign*(r-3),i,8)
 }
 for(const sign of [-1,1]){
 block(-r+6,20,sign*(r-3),r-6,20,sign*(r-3),'sandstone')
 block(sign*(r-3),20,-r+6,sign*(r-3),20,r-6,'sandstone')
 }
 if(!lab)for(const x of [-19,19])for(const z of [-17,17]){pillar(x,z,14);block(x-2,10,z-2,x+2,10,z+2,'slate')}
 for(const [i,m] of (lab?['brick','wardstone','ice']:['brick','wardstone','ice','tile','planks','limestone','ore_rock']).entries()){
 const x=i===6?24:i>3?(2-i)*8:(i-1)*8,z=-9
 block(x-2,9,z-1,x+2,9,z+1,m)
 for(const side of [-1,1]){
 block(x+side*2,10,z,x+side*2,14,z,'slate')
 block(x+side*2,11,z+1,x+side*2,13,z+1,m)
 block(x+side,14,z,x+side,14,z,m)
 }
 block(x-2,15,z,x+2,15,z,'sandstone')
 block(x,15,z,x,16,z,m)
 if(court){block(x-2,10,z-2,x+2,14,z-2,"brick");block(x-2,15,z-2,x+2,15,z,"slate")}
 if(lab)block(x-1,10,z,x+1,10,z,'planks')
 }
 if(lab){for(const x of [-6,6])for(const z of [1,8])pillar(x,z,6)}
 if(!lab){
  // Banker's desk to the left of the walk from spawn to the central gate.
  block(-5,9,0,-3,9,2,'sandstone')
  block(-5,10,2,-3,10,2,'planks')
  for(const x of [-5,-3]){
   block(x,10,0,x,13,0,'limestone')
   block(x,12,0,x,12,0,'wardstone')
  }
  block(-5,14,0,-3,14,2,'slate')
  block(-5,14,2,-3,14,2,'sandstone')
 }
 if(!lab)for(const side of [-1,1])for(const lane of [7,15])for(const z of [-2,4,10,16]){
  const x=side*lane,m=(side===1?['tile','wardstone','brick','ice']:['sandstone','brick','limestone','tile'])[(z+2)/6]
  const back=x+side*2
  block(x-1,9,z-2,x+1,9,z+2,m)
  for(const dz of [-2,2]){
   block(back,10,z+dz,back,13,z+dz,'planks')
   block(back,12,z+dz,back,12,z+dz,m)
  }
  block(back,10,z-1,back,10,z+1,'planks')
  block(x,14,z-2,back> x?back:x,14,z+2,'planks')
  for(let j=-2;j<=2;j++)block(Math.min(back,x-side),14,z+j,Math.max(back,x-side),14,z+j,j%2?'limestone':m)
  block(x-side,10,z-1,x-side,10,z+1,'planks')
 }
 if(academy){
  for(const [x,m] of [[-4,'brick'],[0,'sandstone'],[4,'limestone']]){
   block(x-1,9,-5,x+1,9,-3,m)
   for(let z=-2;z<=4;z+=2)block(x,9,z,x,9,z,m)
  }
  for(const side of [-1,1])for(const [z,m] of [[-4,'brick'],[2,'limestone'],[8,'sandstone']]){
   const x=12*side,l=Math.min(9*side,x),r=Math.max(9*side,x)
   block(l,9,z-1,r,9,z+1,m)
   block(x,10,z-1,x,13,z+1,'slate')
   block(x,11,z,x,13,z,m)
   block(l,14,z-1,r,14,z+1,'planks')
   for(const dz of [-1,1])block(x-side,10,z+dz,x-side,13,z+dz,m)
  }
 }
 return a
}
