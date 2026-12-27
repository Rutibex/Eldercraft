// Discrete physics for Maxxia's fictional voxel entities only.
export const chargeImpulse=(origin,p,id=0)=>{
 let dx=p[0]-origin[0],dz=p[2]-origin[2],dy=p[1]-origin[1],length=Math.hypot(dx,dz);
 if(length<.025){const a=(id%11)*2.399963;dx=Math.cos(a);dz=Math.sin(a);length=1}
 const force=Math.max(2,5.4-Math.hypot(dx,dy,dz)*.7);
 return [dx/length*force,Math.max(3,5.8+dy*.65),dz/length*force];
};
export function stepCharge(c,dt,move){
 const n=Math.max(1,Math.ceil(Math.min(.15,dt)/.035)),h=Math.min(.15,dt)/n;
 for(let j=0;j<n;j++){
  c.v[1]=Math.max(-14,c.v[1]-13*h);
  const a=move(c.p,c.v.map(v=>v*h));if(!a){c.v=[0,0,0];return c}
  c.p=a.p;
  for(let i=0;i<3;i++)if(a.hits[i]){
   if(i===1&&c.v[i]<0){c.v[1]=Math.abs(c.v[1])>1.4?-c.v[1]*.23:0;c.v[0]*=.8;c.v[2]*=.8;}
   else c.v[i]*=-.30;
  }
  for(let i of [0,2])c.v[i]*=Math.exp(-.16*h);
 }
 return c;
}
