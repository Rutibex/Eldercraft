
// AL06. Hand-authored pixel motifs grown into a 16 x 8 atlas of 32 px cells.
// Row pairs: ripe, dormant, new growth, cut. No browser or asset decoder required.
const AL06Art=(()=>{
 const W=512,H=256,S=32
 const names=['Twigs','Green Leaves','Red Flowers','Yellow Flowers','Root Tendrils','Root Bulb','Pine Branch','Green Berries','Red Berries','Yellow Berries','Clover','Red Rose','Yellow Rose','Black Rose','White Rose','Red Poppy','Black Poppy','Golden Poppy','White Poppy','Ginkgo Leaves','Bamboo','Palm','Aloe','Fig','Cactus','Meadow grass','Fern','Cattails','Bluebells','Frost tufts','Seed grass','Rushes']
 const colors=['8ca57d','86b756','ec5256','f5c548','d788ca','ece3bb','82b68b','a0df58','ee4143','ffc23f','f5dbfa','db2549','ebae37','573f89','f9e5de','fc5b3e','594478','ffba28','fff2cc','ffd53a','a8c750','db8c32','fa8246','ad589c','d94887','93b764','699961','a76438','72acff','aecde6','e1c277','719860']
 function generate(){
  const out=new Uint8Array(W*H*4)
  function cell(i,phase){
   const id=i+phase*32,x0=id%16*S,y0=Math.floor(id/16)*S
   const g=(phase===1?['43392d','71523a','a16f3c','c49351','eac789']:i===29?['203549','385475','5e86a0','98bcca','d9edf3']:[6,21,22,24,26,28,31].includes(i)?['112d2b','1b5141','307462','56a679','add692']:['203625','365e32','568242','83ad51','c8d976']).map(x=>parseInt(x,16))
   const wood=[0x38292b,0x6e4232,0xac7140,0xd59b5d],c=parseInt(colors[i],16)
   const shade=(c,f)=>[16,8,0].reduce((v,b)=>v|(Math.min(255,Math.round(((c>>b)&255)*f))<<b),0)
   const p=[shade(c,.46),shade(c,.72),c,shade(c,1.28)]
   function dot(x,y,col){
    x=Math.round(x);y=Math.round(y)
    if(x<0||y<0||x>=32||y>=32)return
    const k=((y0+y)*W+x0+x)*4
    out[k]=col>>16;out[k+1]=col>>8;out[k+2]=col;out[k+3]=255
   }
   function line(x,y,X,Y,col){
    const n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y),1))
    for(let j=0;j<=n;j++)dot(x+(X-x)*j/n,y+(Y-y)*j/n,col)
   }
   function oval(x,y,w,h,pal){
    for(let u=-w;u<=w;u++)for(let v=-h;v<=h;v++){
     const d=u*u/(w*w)+v*v/(h*h)
     if(d<=1.05)dot(x+u,y+v,pal[d>.87?0:v+u*.5<-.32*h?3:v+u*.5>.28*h?1:2])
    }
   }
   function blade(x,y,X,Y,w=2,pal=g){
    const n=Math.max(1,Math.hypot(X-x,Y-y)),dx=(Y-y)/n,dy=(x-X)/n
    for(let j=0;j<=n*2;j++){
     const t=j/(n*2),b=w*Math.sin(Math.PI*t)
     for(let k=-b;k<=b;k+=.6)dot(x+(X-x)*t+dx*k,y+(Y-y)*t+dy*k,pal[Math.abs(k)>.83*w?0:k<-.5?1:k>.25?2:3])
    }
    line(x,y,X,Y,pal[3])
   }
   function flower(x,y,r=3){
    if(phase!==0)return
    if(i>=11&&i<=14){
     oval(x,y,r,r,p);line(x-2,y-1,x+1,y-1,p[1]);line(x+1,y-1,x+1,y+1,p[0]);dot(x,y,p[3]);return
    }
    for(const [u,v] of [[-1,0],[0,-1],[1,0],[0,1]])oval(x+u*(r-1),y+v*(r-1),r-1,r-1,p)
    oval(x,y,1,1,[0x593931,0x994429,0xffbe3c,0xffeb9f])
   }
   for(let j=-3;j<=3;j++)line(16+j*.65,31,16+j*2,27+(j*j%3),g[1+Math.abs(j)%3])
   if(phase===3){for(let j=-1;j<=1;j++)line(16+j,31,16+j*4,21+j,g[2]);return}
   if(phase===2){for(let j=-2;j<=2;j++)blade(16,31,16+j*6,7+Math.abs(j)*6,2);return}
   if([25,27,29,30,31].includes(i)){
    for(let j=-6;j<=6;j++){
     const x=16+j*2.35,y=7+((j+8)*(i+2)*7+j*j)%17
     line(16+j*.9,31,x,y,g[1]);line(15+j*.9,31,x-1,y+3,g[2+Math.abs(j)%2]);dot(x,y,g[4])
    }
    if(i===27||i===30)for(const [x,y] of [[7,9],[16,3],[23,7]]){
     line(15,31,x,y,g[3]);if(i===27)oval(x,y+3,2,5,wood)
     else for(let k=0;k<6;k++)line(x,y+k,x+(k%2?2:-2),y+k-1,p[2+k%2])
    }
    return
   }
   if(i===6||i===26){
    for(const [x,y] of [[2,14],[30,13],[15,1]]){
     line(16,31,x,y,g[1])
     for(let k=1;k<10;k++){
      const X=16+(x-16)*k/11,Y=31+(y-31)*k/11
      for(const d of [-1,1])blade(X,Y,X+d*(10-k*.75)+(x-16)*.15,Y-4,i===6?.7:1.35)
     }
    }return
   }
   if(i===20){
    for(const [x,y] of [[9,11],[21,6],[15,1]]){
     for(let k=0;k<4;k++)line(x+k,31,x+k,y,g[k])
     for(let j=y+3;j<30;j+=7){line(x-1,j,x+4,j,g[0]);line(x,j-1,x+3,j-1,g[4]);blade(x,j,x+(j%2?-9:9),j-5,1.3)}
    }return
   }
   if(i===21){
    for(let j=0;j<5;j++)line(13+j,31,16+j,9,wood[j%4])
    for(let j=-3;j<=3;j++)blade(17,10,16+j*5,2+j*j*1.7,2.5)
    if(!phase)oval(20,12,2,3,wood);return
   }
   if(i===24){
    for(const [x,y] of [[6,13],[25,8],[16,4]]){
     const b=x===16?31:23
     line(16,b,x,b,g[1]);for(let j=-3;j<=3;j++)line(x+j,b,x+j,y+Math.abs(j),g[3-Math.abs(j)])
     for(let j=y+5;j<b;j+=4)dot(x-1,j,g[4])
     flower(x,y,2)
    }return
   }
   if(i===22||i===4||i===5){
    if(i===5)oval(16,26,6,5,[0x593239,0xa46b54,0xd39e78,0xffddaa])
    for(let j=-2;j<=2;j++)blade(16,i===5?24:31,16+j*7,5+Math.abs(j)*7,i===22?2.6:1.7)
    if(i===4)for(let j=0;j<3;j++)line(11+j*4,26,7+j*6,30,wood[2])
    if(i===22){line(16,26,19,4,g[2]);flower(19,4,2)}return
   }
   if(i===0||i===1||i===19||i===23||i>=7&&i<=9){
    for(const j of [-2,2,-1,1,0]){
     const x=15+j*6,y=4+Math.abs(j)*6
     line(16,31,x,y,wood[0]);line(17,31,x+1,y,wood[2])
     for(const d of [-1,1]){
      const X=x+d*5,Y=y-1
      line(x,y+5,X,Y,wood[1])
      if(!i)continue
      if(i===19)oval(X,Y+1,4,3,phase?wood:p)
      else oval(X,Y+2,4,4,g)
      blade(x,y+9,X,y+4,2)
     }
     if(!phase&&(i===23||i>=7&&i<=9)){oval(x,y+6,2,i===23?4:2,p);oval(x+3,y+4,2,2,p)}
    }return
   }
   for(const j of [-1,1,0]){
    const x=16+j*9,y=6+Math.abs(j)*6+j+(i===10?4:0)
    line(16,31,x,y,g[0]);line(17,31,x+1,y,g[3])
    blade(16+j*4,24,16+j*5-6,17,2);blade(16+j*4,26,16+j*5+6,20,2)
    if(i===10){for(let k=0;k<3;k++)oval(x+3*Math.cos(2.1*k),y+3*Math.sin(2.1*k),3,3,g)}
    else if(i===28){if(!phase)for(let k=0;k<3;k++)oval(x+k%2*3,y+3*k,2,3,p)}
    else flower(x,y,i>=15?3:i>=11?4:2)
   }
  }
  for(let phase=0;phase<4;phase++)for(let i=0;i<32;i++)cell(i,phase)
  // Keep the original first specimen in each family.
  for(const i of [3,8,9,12,13,14,16,17,18])for(let phase=0;phase<3;phase++){
   const offset=j=>4*((phase*64+Math.floor(i/16)*32+(j>>5))*512+i%16*32+j%32)
   const a=Uint32Array.from({length:1024},(_,j)=>{
    const k=offset(j)
    return out[k]<<16|out[k+1]<<8|out[k+2]
   })
   growVariant({id:'AL-F00-'+String(i).padStart(2,'0')},phase,a).forEach((c,j)=>out.set([c>>16,c>>8&255,c&255,c?255:0],offset(j)))
  }
  return out
 }
 return Object.freeze({names,generate})
})()
