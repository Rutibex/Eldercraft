// MD29 • Outdoor props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Wheat sheaf','Seed tray','Egg basket','Grain sack','Watering can','Pumpkin','Honey skep','Milk pail','Rope coil','Fishing float','Folded net','Ship bell','Sea chart','Lobster pot','Signal flags','Carved buoy','Trail compass','Camp kettle','Bedroll','Canvas pack','Hurricane lamp','Tin mess kit','Waterskin','Kindling bundle'];
const dims=[[18,27],[27,15],[22,16],[22,24],[26,20],[22,18],[20,23],[19,24],[22,17],[9,20],[24,17],[16,18],[24,17],[28,18],[19,24],[15,23],[10,10],[22,21],[27,14],[19,22],[14,22],[18,15],[13,18],[25,15]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='outdoor'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({3:['Tied','Open'],4:['Empty','Full'],10:['Folded','Spread'],12:['Rolled','Open'],18:['Rolled','Spread'],19:['Closed','Open'],20:['Lit','Unlit'],21:['Closed','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Farm implements','Maritime equipment','Campsite supplies'][n>>3],tableware:true,field:true,states,mode:'billboard',w,h,r:w*.44,material:[4,11,16,17,20,21].includes(n)?'iron':[3,10,14,18,19,22].includes(n)?'cloth':n===12?'paper':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[5,2,0,0,7,5,5,1,5,3,7,5,1,0,1,7,1,1,2,0,3,1,0,0][d.n],band:d.n%5,open:false}}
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
 function plank(x,y,w,h,c){panel(x,y,w,h,c);for(let j=x+4;j<x+w-2;j+=5)line(j,y+1,j,y+h-2,wood,.65)}
 function strap(x,y,h){panel(x,y,4,h,wood);box(x+1,y+4,2,2,gold)}
 function sack(c){orb(16,20,12,10,c);panel(8,5,17,9,c);oval(16,6,8,3,ink);if(open)oval(16,6,7,2,gold);else panel(7,9,19,4,wood)}
 if(n===0){
  for(let j=-3;j<=3;j++){
   let x=16+j*4,y=3+Math.abs(j)*2;rod(x,y,15-j*2,29,b,2);
   for(let k=0;k<4;k++){line(x-2,y+k*2,x,y+2+k*2,gold);line(x+2,y+k*2,x,y+2+k*2,white)}
  }panel(9,19,15,5,wood)
 }
 if(n===1){plank(1,16,30,12,wood);for(let x of [6,16,25]){line(x,17,x,9,green);orb(x-2,11,3,2,b);orb(x+2,8,3,3,green)}}
 if(n===2){ring(16,16,13,14,wood);for(let j=0;j<3;j++)orb(7+9*j,14-j%2*3,5,7,j===1?gold:white);for(let j=0;j<4;j++)panel(1+j,17+3*j,30-j*2,4,j%2?wood:b)}
 if(n===3){sack(b);line(16,15,16,26,white);for(let j=0;j<3;j++){line(12,15+j*3,16,18+j*3,gold);line(20,15+j*3,16,18+j*3,gold)}}
 if(n===4){ring(24,17,7,9,b);rod(11,23,2,10,b,4);panel(0,7,6,6,steel);panel(8,12,17,16,b);oval(16,12,8,3,ink);if(open)oval(16,12,7,2,blue);box(9,22,15,2,gold)}
 if(n===5){rod(15,11,18,3,green,3);for(let j of [-1,1,0])orb(16+7*j,18,7,11-Math.abs(j)*2,j?0xe16423:b);line(15,10,13,15,gold)}
 if(n===6){for(let j=0;j<7;j++)panel(2+Math.max(0,5-j)*2,3+4*j,28-4*Math.max(0,5-j),5,j%2?b:gold);oval(16,25,4,4,ink);box(12,25,9,4,ink)}
 if(n===7){ring(16,14,12,13,steel);for(let j=0;j<17;j++){const m=4+Math.floor(j/6);line(m,13+j,32-m,13+j,b);p(m+2,13+j,white)}oval(16,12,13,5,steel);oval(16,12,11,3,white);box(6,24,21,2,wood)}
 if(n===8){for(let j=0;j<4;j++)ring(16,20-j*2,15-j,10-j,b);rod(5,11,11,26,wood,3);rod(26,11,21,26,wood,3)}
 if(n===9||n===15){if(n===15)ring(16,5,5,5,wood);else rod(15,1,15,30,ink,2);orb(16,16,n===9?6:11,11,b);oval(16,16,n===9?6:11,4,white);if(n===15)box(14,14,4,4,red)}
 if(n===10||n===13){
  const w=n===10&&!open?8:14;
  if(n===13){panel(1,7,30,20,wood);box(3,9,26,16,ink)}
  for(let y=8;y<=26;y++)for(let x=16-w;x<=16+w;x++)if((x+y)%6===0||(x-y)%6===0)p(x,y,b);
  for(let y of [6,25])panel(15-w,y,w*2+2,4,wood);
  if(n===13)ring(16,17,6,7,gold);else for(let j=-1;j<=1;j++)orb(16+j*(w-2),7,3,3,j?red:white)
 }
 if(n===11){ring(16,5,5,5,wood);orb(16,26,4,4,b);orb(16,17,10,11,b);panel(3,22,27,5,gold);box(10,11,2,7,white)}
 if(n===12){if(!open){panel(3,11,26,10,white);orb(26,16,4,6,wood);strap(13,9,14)}else{panel(1,4,30,24,white);for(let j=0;j<6;j++)oval(7+j,10+j*2,3,3,green);for(let j=0;j<5;j++)p(12+j*2,10+j*2,ink);line(19,16,25,22,red);line(25,16,19,22,red)}}
 if(n===14){rod(4,2,4,30,wood,3);orb(5,3,3,3,gold);for(let j=0;j<10;j++){line(7,5+j,29-Math.min(j,9-j)*2,5+j,j<5?b:white);line(7,17+j,27-j*2,17+j,red)}}
 if(n===16){orb(16,16,15,15,wood);orb(16,16,12,12,white);for(let j=0;j<8;j++)line(16,16,16+11*Math.cos(j*.785),16+11*Math.sin(j*.785),b);rod(9,25,21,6,red,3);gem(16,16,gold)}
 if(n===17){ring(16,14,12,13,steel);rod(9,22,1,12,steel,4);orb(17,21,13,9,b);panel(7,12,21,5,steel);orb(17,10,3,3,wood)}
 if(n===18){if(open){panel(2,3,28,26,b);panel(4,5,24,7,white);box(4,23,24,3,wood)}else{panel(2,9,24,15,b);orb(25,16,6,8,b);ring(25,16,4,5,white);strap(6,8,17);strap(16,8,17)}}
 if(n===19){ring(16,8,6,7,wood);panel(4,8,24,22,b);panel(7,19,18,10,wood);if(open)oval(16,10,10,4,ink);else panel(4,7,24,9,wood);gem(16,18,gold)}
 if(n===20){ring(16,7,7,7,steel);panel(6,9,21,20,b);panel(9,11,15,14,0x643627);if(!open){gem(16,19,gold);line(16,18,18,14,white)}else box(9,11,15,14,0x303446);panel(4,6,25,5,wood);panel(4,26,25,5,wood)}
 if(n===21){panel(2,14,28,12,steel);box(4,17,24,3,b);oval(16,14,14,4,ink);oval(16,open?5:14,14,4,steel);if(open)oval(16,14,12,3,gold)}
 if(n===22){ring(16,15,13,14,wood);orb(16,20,11,10,b);panel(12,5,9,9,b);panel(11,3,11,5,wood);gem(16,20,gold)}
 if(n===23){for(let j=0;j<4;j++){panel(2+j%2*3,5+j*6,24,6,wood);orb(25+j%2*3,8+j*6,3,3,gold)}strap(8,4,26);strap(18,4,26)}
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
