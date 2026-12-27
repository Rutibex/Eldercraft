// MD27 • Market props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Apple crate','Citrus basket','Market carrots','Garlic braid','Berry punnet','Bread basket','Spice sack','Herb bundle','Silk rolls','Dye jars','Ribbon spool','Hide bundle','Bound folios','Copper ingots','Pearl display','Gem case','Cash box','Counting frame','Brass weights','Receipt book','Guild seal','Trade licence','Change purse','Price board'];
const dims=[[28,24],[26,24],[19,22],[13,23],[18,16],[24,21],[18,20],[18,21],[26,23],[23,14],[14,16],[25,19],[22,19],[22,17],[18,19],[17,14],[22,17],[21,19],[16,15],[18,16],[11,13],[14,16],[12,13],[19,21]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='wares'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({6:['Tied','Open'],11:['Bundled','Spread'],15:['Closed','Open'],16:['Locked','Open'],17:['Left','Right'],19:['Closed','Open'],22:['Tied','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Produce and provisions','Merchant wares','Counting house'][n>>3],tableware:true,market:true,states,mode:'billboard',w,h,r:w*.44,material:[12,19,21].includes(n)?'paper':[13,16,18,20].includes(n)?'iron':[6,8,10].includes(n)?'cloth':[11,22].includes(n)?'leather':n===9?'glass':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[3,5,0,2,1,3,2,7,7,6,3,2,1,5,1,6,0,3,5,2,3,1,3,7][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0xb5713d,0x356fa6,0x51814b,0xbe3a4b,0xedd9ab,0xd99938,0x944e99,0x298e86][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
 function p(x,y,c,m=1){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=[c,m]}
 function line(x,y,X,Y,c,m=1){const l=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let j=0;j<=l;j++)p(x+(X-x)*j/l,y+(Y-y)*j/l,c,m)}
 function box(x,y,w,h,c,m=1){for(let j=0;j<h;j++)line(x,y+j,x+w-1,y+j,c,m)}
 function oval(x,y,w,h,c,m=1){for(let j=-h;j<=h;j++){const r=Math.round(w*Math.sqrt(1-j*j/h/h));line(x-r,y+j,x+r,y+j,c,m)}}
 function gem(x,y,c){for(let j=-3;j<=3;j++)line(x-3+Math.abs(j),y+j,x+3-Math.abs(j),y+j,c);p(x-1,y-1,white)}
 function orb(x,y,w,h,c){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,c,.7);oval(x,y-1,w-1,h-2,c);line(x-w/2,y-h/2,x-1,y-h+2,c,1.45)}
 function ring(x,y,w,h,c){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,c);oval(x,y,w-3,h-3,null)}
 function panel(x,y,w,h,c){box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,c,.7);box(x+1,y+1,w-3,h-4,c);line(x+1,y+1,x+w-3,y+1,c,1.38)}
 function rod(x,y,X,Y,c,w){for(let k=0;k<w;k++)line(x+k,y,X+k,Y,c,k===0?.57:k===1?1.4:1)}
 const colors=[red,gold,blue,white,green,b];
 function crate(){
  panel(2,16,28,13,wood);line(3,22,28,22,ink);for(let x of [3,25]){panel(x,15,4,15,gold);p(x+1,18,ink)}
 }
 function basket(){
  for(let j=0;j<12;j++){const x=2+Math.floor(j/3);line(x,17+j,31-x,17+j,j%3?wood:gold);for(let k=x+1;k<30-x;k+=4)p(k,17+j,ink)}
  panel(1,15,30,4,gold)
 }
 if([0,1,4,5].includes(n)){
  if(n===1)ring(16,16,12,14,wood);
  if(n===5){for(let x of [7,15,23]){orb(x,14,5,11,gold);for(let y of [6,10,14])line(x-2,y+1,x+1,y,wood)}}
  else if(n===4){for(let j=0;j<3;j++)for(let x=6;x<29;x+=5)orb(x+j%2,9+j*4,3,3,j%2?b:0x70439a)}
  else for(let j=0;j<2;j++)for(let x=7;x<29;x+=9){let y=11+j*5-Math.floor(x/12)%2*3;orb(x,y,5,5,n===0?b:0xf39024);line(x,y-4,x+3,y-7,green);p(x-2,y-1,white)}
  if(n===0)crate();else basket()
 }
 if(n===2){for(let x of [6,15,24]){
  for(let j=-1;j<=1;j++)rod(x,11,x+j*4,3+Math.abs(j)*2,green,2);
  for(let j=0;j<20;j++){const w=Math.floor((19-j)/5);line(x-w,j+10,x+w,j+10,j%5===2?wood:0xeb8434);p(x-w,j+10,gold)}
 }}
 if(n===3){rod(14,1,14,28,wood,4);for(let j=0;j<5;j++){const x=j%2?11:20;orb(x,8+j*4,5,5,white);line(x,6+j*4,x,11+j*4,steel)}box(9,3,14,3,b)}
 if(n===6){
  panel(5,10,22,18,wood);oval(16,26,10,4,wood);oval(16,10,11,5,gold);oval(16,10,9,4,open?red:ink);
  if(open){for(let j=0;j<5;j++)oval(16,10-j,8-j*2,1,red)}else panel(8,6,16,5,b);
  panel(5,16,22,8,white);gem(16,19,red)
 }
 if(n===22){orb(16,20,12,10,b);panel(8,5,17,9,b);oval(16,6,8,3,ink);if(open){oval(16,6,7,2,gold);for(let j=0;j<3;j++)orb(7+j*8,26,4,3,gold)}else{panel(7,9,19,4,gold);gem(16,19,gold)}}
 if(n===7){for(let j=-2;j<=2;j++){let x=16+j*5;line(x,5,16,29,wood);for(let k=0;k<3;k++)orb(x,6+5*k+Math.abs(j),3,4,j%2?green:b)}panel(9,20,15,5,gold)}
 if(n===8||n===10){for(let j=0;j<(n===8?3:1);j++){
 let x=n===8?6+j*10:16,w=n===8?5:10,y=n===8?7-3*(j%2):5;
 panel(x-w,y,2*w+1,28-y,[b,red,gold][j]);oval(x,y,w,3,wood);oval(x,y,w-2,2,white);p(x,y,ink);
 if(n===8)box(x-w+1,20,2*w-1,3,white);else{for(let k=10;k<27;k+=3)line(7,k,25,k-2,white);panel(4,25,25,5,gold)}
 }}
 if(n===9){for(let j=0;j<3;j++){let x=6+j*10;orb(x,19,6,8,[b,red,blue][j]);panel(x-4,8,9,6,wood);gem(x,20,white)}}
 if(n===11){if(open){for(let j=0;j<24;j++){let w=9+Math.round(4*Math.cos(j*.52));line(16-w,j+4,16+w,j+4,wood);p(16-w,j+4,gold)}}else{for(let j=0;j<3;j++){panel(3,6+j*7,23,9,wood);orb(25,10+j*7,5,4,gold)}box(11,5,4,24,b)}}
 if(n===12){for(let j=0;j<3;j++){panel(3+j,21-j*8,25,9,[red,b,green][j]);box(9+j,23-j*8,17,4,white);box(6+j,22-j*8,1,6,gold)}}
 if(n===13){for(let j=0;j<3;j++)for(let x=1+j*5;x<26-j*5;x+=10){panel(x,22-j*8,10,8,0xc96739);box(x+2,22-j*8,6,2,0xffc588)}}
 if(n===14){panel(5,26,22,5,gold);panel(10,3,12,22,b);oval(16,16,14,9,b);for(let j=0;j<11;j++)orb(Math.round(16-12*Math.cos(j*.314)),Math.round(12+10*Math.sin(j*.314)),2,2,white);gem(16,23,gold)}
 if(n===16){panel(2,13,28,16,wood);panel(2,open?2:9,28,open?12:8,steel);
  if(open){box(5,5,22,6,ink);for(let j=0;j<3;j++)oval(9+j*7,15,4,2,gold)}
  for(let x of [5,23])box(x,16,3,13,steel);panel(13,17,7,9,gold);p(16,21,ink)
 }
 if(n===15){panel(2,14,28,15,b);panel(2,open?2:10,28,open?13:7,b);if(open){box(4,4,24,9,ink);for(let j=0;j<3;j++)gem(8+j*8,15,[red,blue,green][j])}panel(13,18,7,8,gold);p(16,21,ink)}
 if(n===17){for(let y of [3,26])panel(1,y,30,4,wood);for(let x of [2,27])box(x,7,3,19,wood);for(let j=0;j<3;j++){let y=10+j*6;line(5,y,26,y,steel);for(let k=0;k<4;k++)orb(7+4*k+((k<j)!==open?0:6),y,2,3,j%2?gold:b)}}
 if(n===18){for(let j=0;j<3;j++){const x=2+j*10;ring(x+4,9+j*4,4,5,gold);panel(x,12+j*4,10,17-j*4,gold);line(x+2,25,x+6,25,wood)}}
 if(n===19||n===21){panel(3,3,26,26,n===19&&!open?b:white);if(n===19&&!open){panel(3,3,6,26,wood);panel(12,7,14,9,gold);box(13,10,10,2,ink)}else{for(let j=0;j<5;j++)line(7,8+j*3,23-j%3*3,8+j*3,wood);if(n===19)box(15,4,2,24,red);else{box(17,20,6,11,red);gem(20,22,gold)}}}
 if(n===20){orb(16,8,8,7,b);panel(11,13,11,11,wood);panel(5,22,22,7,gold);box(12,15,9,2,gold)}
 if(n===23){panel(3,3,26,24,wood);box(6,6,20,18,0x243139);for(let j=0;j<3;j++){line(8,10+j*5,14+j,10+j*5,white);oval(21,10+j*5,2,1,gold)}for(let x of [5,23])box(x,27,4,4,wood)}
 for(let k=0;k<1024;k++){
  if(!a[k]?.[0])continue;
  const [c,t]=a[k],noise=(k*71+(weather.seed||0)*43)%103;
  if(noise<(weather.cracks||0))continue;
  const f=t*(1-.09*(weather.char||0)-.045*(weather.dirt||0)+.02*(weather.finish||0))*(skin?.length ? .82+skin[k*4]/650:1)*(noise<4*(weather.wear||0)?1.35:1);
  const rgba=[(c>>16)*f,(c>>8&255)*f,(c&255)*f,255];
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)out.set(rgba,((k>>5)*512+y*128+(k%32)*4+x)*4)
 }
 return out
}
