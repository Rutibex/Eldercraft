// MD20. One prop owns its serving and container. Draw at native 32 × 32.
export const finishes=['Chestnut','Honey oak','Cream','Blue glaze','Celadon','Copper','Pewter','Plum'];
export const bands=['Plain','Gold rim','Checks','Pearls','Dark braid'];
const titles=[
 'Hearth loaf','Braided bread','Breakfast rolls','Berry lattice pie','Honey cakes','Spiced bun','Orchard tart','Pretzel board',
 'Crown roast','River trout','Cheese wedge','Root stew','Fried eggs','Apple harvest','Vineyard grapes','Garden salad',
 'Foaming ale','Red wine','Spring water','Golden cider','Mint tea','Spiced milk','Berry cordial','Mulled wine',
 'Flour sack','Oat sack','Coffee beans','Honey crock','Strawberry preserves','Pickled greens','Salt box','Spice tin'
];
const sizes=[[31,18],[33,14],[27,16],[26,13],[21,16],[17,12],[22,12],[25,16],[34,21],[35,13],[22,15],[21,15],[22,10],[26,20],[24,16],[23,16],[15,18],[11,19],[11,13],[14,16],[14,10],[12,14],[10,17],[16,15],[21,28],[23,28],[19,22],[15,17],[13,16],[16,21],[16,12],[12,17]];
export const designs=Object.freeze(Object.fromEntries(titles.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='meal'+String(n).padStart(2,'0')+'-'+s,w=+(sizes[n][0]*scale/100).toFixed(3),h=+(sizes[n][1]*scale/100).toFixed(3);
 const drink=n>=16&&n<24,pantry=n>=24;
 const material=n<8||[8,9,10,16,30].includes(n)?'oak':n>=24&&n<27?'cloth':[17,18,19,22,28,29].includes(n)?'glass':n===31?'brass':'tile';
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Bakery','Meals and fruit','Drinks','Pantry'][n>>3],mode:'billboard',w,h,r:w*.44,material,kg:+(w*w*h*(pantry?220:112)).toFixed(3),tableware:true,meal:true,drink,pantry,lid:pantry,recovery:pantry?0:drink?1:n>=8&&n<=12?3:2})]
}))));
export function defaults(d){return {finish:[0,1,0,2,3,1,2,0,0,1,0,4,3,2,4,2,0,6,3,1,4,3,7,5,2,1,0,5,7,4,0,6][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean')throw Error('Invalid serving');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,grid=[],out=new Uint8ClampedArray(65536);
 const dye=(key,c)=>cat[hues[key]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const bowl=dye('primary',[0x965332,0xd7954b,0xf0dbab,0x4677ac,0x559881,0xc8724d,0x929fac,0x814565][v.finish]),rim=dye('trim',0xffce74);
 const ink=0x211624,white=0xfff4cb,green=0x559542,lime=0xabce5c,red=0xd33d39,russet=0x91381f,crust=0xd47932,gold=0xffbe4b,cream=0xffda84;
 function p(x,y,c,t=1){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)grid[y*32+x]=[c,t]}
 function line(x,y,X,Y,c,t=1){const m=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=m;i++)p(x+i*(X-x)/m,y+i*(Y-y)/m,c,t)}
 function rect(x,y,w,h,c,t=1){for(let j=0;j<h;j++)line(x,y+j,x+w-1,y+j,c,t)}
 function oval(x,y,w,h,c,t=1){for(let j=-h;j<=h;j++){const r=Math.round(w*Math.sqrt(1-j*j/h/h));line(x-r,y+j,x+r,y+j,c,t)}}
 function fruit(x,y,r,c){oval(x,y,r,r,ink);oval(x,y-1,r-1,r-1,c);line(x-r+2,y-2,x-r+3,y-3,cream)}
 function vessel(x,y,w,h,foot){
  for(let j=0;j<h;j++){
   const r=Math.round(w+(foot-w)*(j/h)**2);
   for(let k=-r;k<=r;k++){
    const l=j-Math.round(2*(1-(k/r)**2)),edge=Math.abs(k)===r||j===h-1;
    const band=v.band&&(l===3||l===h-4||v.band===2&&l===5&&k%2===0||v.band===3&&l===6&&k%3===0||v.band===4&&l===5+Math.abs(k%3));
    p(x+k,y+j,edge?ink:band?v.band===4?ink:rim:bowl,k<-.75*r?.78:k<-.42*r?1.3:k<.2*r?1:k<.7*r?.79:.57)
   }
  }
  oval(x,y,w,4,ink);oval(x,y,w-1,3,v.band?rim:bowl);oval(x,y,w-2,2,bowl,.43)
 }
 if(n<16){
  const deep=[11,13,15].includes(n);
  if(deep)vessel(15,16,14,14,8);
  else {vessel(15,22,15,8,11);oval(15,21,15,8,ink);oval(15,21,14,7,bowl);oval(15,21,12,6,v.band?rim:bowl,.8);oval(15,21,11,5,bowl,.7)}
  if(!v.open)switch(n){
   case 0:case 5:
    oval(15,16,12,10,ink);oval(15,15,11,9,crust);oval(14,13,10,6,gold);
    if(n===0)for(let x=8;x<22;x+=6){line(x+3,8,x,15,russet);line(x+4,8,x+1,15,cream)}
    else for(let i=0;i<45;i++){const a=i*.32;p(15+i*.2*Math.cos(a),14+i*.15*Math.sin(a),russet)}
    break;
   case 1:case 2:
    for(let j=0;j<(n===1?5:4);j++){
     const x=n===1?6+j*5:[10,20,8,19][j],y=n===1?14+j%2*3:j<2?11:19;
     oval(x,y,6,7,ink);oval(x,y-1,5,6,crust);oval(x-1,y-2,4,4,gold);line(x-2,y-1,x+1,y-5,white)
    }break;
   case 3:case 6:
    oval(15,17,13,9,ink);oval(15,16,12,8,crust);oval(15,13,12,8,cream);oval(15,13,10,6,0x9c2444);
    for(let y=-6;y<=6;y++)for(let x=-10;x<=10;x++)if(x*x+2.6*y*y<100){
     if(n===3&&((x+y)%5===0||(x-y)%5===0))p(15+x,13+y,gold);
     if(n===6&&x%4===0&&y%3===0)oval(x+15,y+13,1,1,red)
    }break;
   case 4:
    for(let j=0;j<4;j++){oval(15,21-j*4,11,5,russet);oval(15,20-j*4,11,4,gold)}
    oval(15,8,8,3,crust);rect(10,8,3,9,crust);rect(14,5,6,4,white);break;
   case 7:
    for(const [x,y] of [[9,12],[21,12],[15,18]]){oval(x,y,8,8,ink);oval(x,y,7,7,crust);oval(x,y,3,3,bowl,.57);line(x-3,y-5,x,y-6,cream)}
    line(7,21,21,10,gold);line(23,21,9,10,gold);break;
   case 8:
    oval(15,15,11,10,ink);oval(15,14,10,9,russet);oval(13,12,8,6,crust);line(9,10,15,8,gold);
    for(const s of [-1,1]){const x=15+s*8;line(x,19,x+s*6,11,white);oval(x+s*6,11,2,2,white);oval(x,19,5,5,russet);oval(x-1,18,4,3,crust)}break;
   case 9:
    for(let j=0;j<15;j++)line(18,16,29,8+j,crust);
    oval(12,16,11,7,ink);oval(12,15,10,6,0x649797);oval(12,18,9,3,cream);
    for(let x=10;x<20;x+=3)line(x,11,x-2,15,white);
    oval(6,14,2,2,ink);p(6,13,white);oval(22,20,4,4,gold);oval(22,20,3,3,white);break;
   case 10:
    for(let y=0;y<12;y++){line(4,12+y,26,9+y,gold);line(5,13+y,25,12+y,crust)}
    for(let x=0;x<22;x++)line(4+x,12-x*.4,4+x,13,cream);
    for(const [x,y] of [[10,17],[21,15],[16,21],[19,8]])oval(x,y,2,2,crust,.7);break;
   case 11:
    oval(15,16,12,4,russet);for(let i=0;i<16;i++)rect(6+i*7%19,14+i%5,2,2,[gold,green,cream,crust][i%4]);break;
   case 12:
    for(const [x,y] of [[10,12],[20,18]]){oval(x,y,9,7,white);oval(x,y,4,4,gold);p(x-1,y-2,cream)}break;
   case 13:
    for(const [x,y] of [[15,7],[8,13],[23,13],[15,16]]){fruit(x,y,6,red);line(x,y-5,x+1,y-7,ink);line(x+1,y-6,x+4,y-7,lime)}break;
   case 14:
    for(let j=0;j<4;j++)for(let k=0;k<4-j;k++)fruit(6+k*6+j*3,8+j*5,4,0x894797);
    oval(10,4,6,3,green);line(11,6,18,1,lime);break;
   case 15:
    for(let j=0;j<12;j++)oval(6+j*7%20,9+j%8,4,4,j%2?lime:green);
    for(const x of [7,15,23])fruit(x,x===15?9:15,3,red);break;
  }
 }else if(d.drink){
  const stem=[17,22].includes(n),handle=[16,20,23].includes(n),x=handle?12:15;
  if(stem){oval(x,29,10,2,bowl);rect(x-2,17,5,12,bowl);line(x-1,17,x-1,28,white)}
  if(handle){oval(24,17,7,9,bowl);oval(24,17,4,6,null)}
  vessel(x,7,handle?10:11,stem?13:23,stem?4:8);
  if(!v.open){
   oval(x,7,handle?8:9,3,dye('secondary',[0xf3982c,0xa71942,0x61c9ec,0xf6b83e,0x709342,white,0xa53d94,0x781d34][n-16]));
   if(n===16){for(let i=0;i<4;i++)oval(5+i*5,5+i%2,4,4,white);rect(6,6,3,7,white)}
   if(n===20||n===23){line(x+4,10,x+10,1,crust);oval(x-3,6,4,2,lime)}
   if(n===19)oval(x+8,5,4,4,cream);
   line(x-5,6,x-3,6,white)
  }
 }else{
  const sack=n<=26,box=n>=30,w=sack?13:box?12:11;
  vessel(15,9,w,21,box?w:w-2);
  if(v.open){
   const fill=[white,gold,0x683122,0xe59723,0xab2247,green,white,red][n-24];
   oval(15,9,w-2,3,fill);
   for(let i=0;i<24;i++)p(8+i*7%15,7+i%5,fill,i%2?.7:1.3)
  }else if(sack){
   for(let j=0;j<9;j++)line(5+j,2+j,25-j,2+j,bowl);
   rect(10,6,11,3,rim);line(18,7,23,14,ink)
  }else{
   rect(15-w,5,2*w+1,5,ink);rect(16-w,5,2*w-1,3,bowl);oval(15,5,w,3,rim);oval(15,3,4,2,bowl)
  }
  rect(9,14,13,11,ink);rect(10,15,11,9,cream);
  const c=[crust,crust,russet,0xe18a21,red,green,0x678596,red][n-24];
  if(n<=25){line(15,16,15,22,c);for(let i=0;i<3;i++){line(12,16+i*2,15,18+i*2,c);line(18,16+i*2,15,18+i*2,c)}}
  else if(n===30){for(let i=0;i<4;i++)line(15-i,18+i,15+i,18+i,c)}
  else {oval(15,19,3,3,c);line(14,17,13,19,white);if(n===28||n===29)line(14,16,18,15,green);if(n===26)line(16,16,14,22,ink)}
 }
 for(let k=0;k<1024;k++){
  if(!grid[k]?.[0])continue;
  const [c,t]=grid[k],noise=(k*71+(weather.seed||0)*43)%103;
  if(noise<(weather.cracks||0))continue;
  const f=t*(1-.09*(weather.char||0)-.045*(weather.dirt||0)+.02*(weather.finish||0))*(skin?.length ? .82+skin[k*4]/650:1)*(noise<4*(weather.wear||0)?1.35:1);
  const rgba=[(c>>16)*f,(c>>8&255)*f,(c&255)*f,255];
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)out.set(rgba,((k>>5)*512+y*128+(k%32)*4+x)*4)
 }
 return out
}
