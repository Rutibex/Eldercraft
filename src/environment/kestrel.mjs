import {inside,lots} from "./village.mjs";
import {hash,height} from './grounds.mjs';
const {floor,cos,sin,hypot,min,max}=Math;
const flora=['fir','oak','fern','rush','bloom'];
export function paint(canvas,index){
 const g=canvas.getContext('2d');
 for(const [n,k] of flora.entries()){
  const i=index.get(k);g.save();g.translate(i%16*64,floor(i/16)*64);g.scale(2,2);
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(floor(x),floor(y),w,h)}
  if(n<2){
   box(14,11,4,21,'#392b25');box(15,17,1,15,'#916338');box(12,31,8,1,'#473325');
   if(!n)for(let l=4;l>=0;l--)for(let j=0;j<10;j++){
    const r=floor(j*(.61+l*.19));for(let x=-r;x<=r;x++){
     const v=hash(x,j+l*32);
     box(16+x,l*4+j+1+floor(v*2),1,2,['#132f2a','#1f4938','#376243','#56814a','#87a257'][min(4,floor(v*2+(9-j)*.22+(x<0?.8:0)))]);
    }
   }else for(let m=0;m<15;m++){
    const a=m*2.4,r=9-m*.55,X=16+cos(a)*r,Y=13+sin(a)*r;
    for(let y=-5;y<=5;y++)for(let x=-6;x<=6;x++){
     const f=hash(m*32+x,y);if(x*x+y*y>26+f*14)continue;
     box(X+x,Y+y,1,1,['#233f27','#3c602a','#5c8034','#89a33c','#abbf53'][max(0,min(4,floor(f*2+1.1-y*.33-x*.12)))]);
    }
   }
  }else for(let j=0;j<19;j++){
   const x=hash(j,n)*27-13,h=floor(hash(n,j)*15)+6;
   for(let y=0;y<h;y++)box(15+x*y/h,31-y,2,1,['#34552d','#749435','#a4ae46'][j%3]);
   if(n===3&&j%3===0)box(15+x,28-h,2,5,'#814323');
   if(n===4&&j%2)box(14+x,30-h,3,3,j%3?'#f6ce54':'#f6ead1');
  }
  g.restore();
 }
 paintPeople(g,index);return canvas;
}
let last='',plants=[],animals=[],owner,clock=0;
function populate(s){
 const a=floor(s.x/12),b=floor(s.y/12),key=a+','+b;
 if(last===key&&owner===s)return;
 const old=new Map(owner===s?animals.map(o=>[o.id,o]):[]);
 last=key;owner=s;plants=[];animals=[];
 function animal(x,z,k){if(inside(x,z))return;
  const id='wild:'+x+':'+z,y=height(x,z);
  if(y>2&&y<40)animals.push(old.get(id)??{id,k:'MX-B00'+k,x,z,y,X:x,Z:z,yaw:hash(x,z)*6,t:1+hash(z,x)*4});
 }
 for(let i=a-5;i<=a+5;i++)for(let j=b-5;j<=b+5;j++){
  const X=i*12,Z=j*12;
  if(hash(i,j)<.11)animal(X+6,Z+6,[3,8,6,8,5,7][floor(hash(j,i)*6)]);
  for(let l=0;l<24;l++){
   const x=X+hash(X+l,Z)*12,z=Z+hash(Z+l,X+3)*12,d=hypot(x-2150,z-1200);
   if(inside(x,z)||PP.deeps.entrance(x,z))continue;const tree=l<5;if(tree&&(d<5||x>2149&&x<2174&&Math.abs(z-1200)<4||hash(i*24+l,j)>.5+.3*sin(x*.1)+.24*cos(z*.08)))continue;
   if(!tree&&hypot(x-s.x,z-s.y)>40)continue;
   const y=height(x,z);if(y<.99||y>40||tree&&y<2.6)continue;
   const r=hash(floor(z*10),floor(x*10)),k=tree?(y>15||r<.58?'fir':'oak'):y<2?'rush':r<.18?'bloom':'fern';
   const h=tree?4+5*r:k==='rush'?1.3:.38+.53*r;
   plants.push([k,x,z,y-(tree?.24:.06),h*(k==='fir'?.72:1),h]);
  }
 }
 for(const b of lots){
  const x=b.x+.5,z=b.z+.5;
  if(hypot(x-s.x,z-s.y)>74)continue;
  if(Math.abs(b.z-1200)===30)for(let u=1-b.w;u<b.w;u++)if(u%2)for(let v=b.d+1;v<=8;v++)plants.push([u>0?"fern":"bloom",x+u, z-b.dir*v,10.22,.92,.85]);
  if(Math.abs(b.x-2055)>20){const t=x+(b.x<2055?8:-8);plants.push([b.id%2?"fir":"oak",t,z+2*b.dir,9.9,5.6,7.2])}
 }
 if(hypot(s.x-2150,s.y-1200)<60){animal(2161,1202,8);animal(2157,1198,3);animal(2164,1206,8)}
}
export function tick(s,dt){
 populate(s);clock+=dt;
 for(const o of animals){
  const dx=o.x-s.x,dz=o.z-s.y,d=hypot(dx,dz),home=hypot(o.X-o.x,o.Z-o.z);
  const flee=d<(o.k.endsWith('3')?4:7);
  o.t-=dt;
  if(flee){o.yaw=Math.atan2(dz,dx);o.t=.6;o.speed=3.8}
  else if(o.t<=0){
   o.t=1.5+hash(o.X,clock*100)*3;
   o.yaw=home>11?Math.atan2(o.Z-o.z,o.X-o.x):o.yaw+hash(o.Z,clock*100)*4-2;
   o.speed=home>11||hash(o.X,clock*64)>.4?.85:0;
  }
  const step=(o.speed||0)*dt,x=o.x+cos(o.yaw)*step,z=o.z+sin(o.yaw)*step,y=height(x,z);
  if(!inside(x,z)&&y>1.35&&Math.abs(y-o.y)<.36)Object.assign(o,{x,y,z});
  else{o.yaw+=2;o.speed=.6;o.t=1}
 }
}
export function vegetation(s,add){
 populate(s);
 for(const [id,x,z,y,w,h] of plants)if((x-s.x)**2+(z-s.y)**2<(h>3?56:25)**2)
 add(id,x,z,0,{position:[x,y,z],size:[w,h],mode:'billboard'});
}
export function nearby(s){populate(s);return animals.filter(o=>hypot(o.x-s.x,o.z-s.y)<46)}
Object.assign(globalThis.PP,{paint,flora,vegetation,tick,nearby});

// 32-pixel villagers, nearest-neighbour tiles in the existing RPG sprite atlas.
export function paintPeople(g,index){
 const coats=['963e37','466b86','437063','905431','755078','807445','36486e','996534','26716b','733941','566277','546233','845732','67496a','355066','527359'];
 const skin=['#d39a67','#ac6947','#efbd82','#915532','#dc9b64','#b37855'];
 for(let i=0;i<16;i++)for(let frame=0;frame<3;frame++){
  const tile=index.get('villager'+i+'_'+frame);
  g.save();g.translate(tile%16*64,Math.floor(tile/16)*64);g.scale(2,2);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const coat='#'+coats[i],ink='#211d25',light='#f5ce83',face=skin[i%6],hair=['#553429','#282125','#b3844a','#bfb7a4','#873d27'][i%5];
  const stride=frame===1?1:frame===2?-1:0;
  box(9,30,14,2,'#18172455');
  for(const side of [-1,1]){
   const x=side===1?17:12,y=side*stride===1?1:0;
   box(x,21,3,10-y,ink);box(x+1,22,2,6-y,'#50404a');
   box(x+(side<0?-1:0),29-y,4,3,ink);box(x,29-y,3,1,'#885332');
   const arm=side===1?21:8,hand=17+side*stride;
   box(arm,11,3,hand-8,ink);box(arm+1,12,2,hand-10,coat);box(arm+1,hand,2,2,face);
  }
  box(10,10,12,13,ink);box(11,11,10,11,coat);box(11,12,1,9,'#ffffff33');box(19,12,2,10,'#100d2044');
  if(i%3===0){box(10,21,12,6,ink);box(11,20,10,6,coat);box(13,20,1,6,'#ffffff22')}
  if(i%4===0||i===9){box(13,12,6,11,'#d5bd8f');box(14,19,4,2,'#9c7751')}
  box(11,16,10,2,'#452c27');box(15,16,2,2,light);box(19,17,3,3,'#754328');
  box(12,10,8,2,light);box(14,11,4,2,'#543731');
  box(12,3,8,8,ink);box(13,4,6,6,face);box(13,5,1,4,'#ffffff35');box(14,7,1,1,ink);box(17,7,1,1,ink);
  box(15,9,2,1,'#713d33');box(12,3,8,2,hair);box(12,4,2,3,hair);box(19,4,1,5,hair);
  if(i%3===1){box(13,9,6,2,hair);box(14,11,4,1,hair)}
  if(i%4===2){box(11,4,2,9,hair);box(19,4,2,9,hair)}
  if(i%4!==1){
   box(12,1,8,3,ink);box(13,1,6,2,coat);box(10,3,12,2,ink);box(11,3,10,1,coat);box(17,2,2,1,light);
   if(i%4===3){box(19,0,2,3,light);box(21,0,1,1,light)}
  }
  g.restore();
 }
}
