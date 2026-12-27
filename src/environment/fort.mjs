// MD33 • Garrison props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Rolled blanket','Marching boots','Folded tunic','Kit bag','Service cap','Mess tin','Belt pouch','Spare socks','Muster ledger','Duty roster','Sealed dispatch','District map','Company seal','Document case','Regimental pennant','Pay packet','Watch bell','Guard lantern','Water flask','Cooking pot','Supply satchel','Bandage rolls','Provision crate','Drum'];
const dims=[[26,13],[20,19],[21,13],[20,22],[15,11],[15,11],[12,10],[14,14],[22,17],[17,19],[16,11],[23,17],[11,12],[21,14],[16,25],[13,11],[16,18],[14,22],[13,18],[22,16],[21,17],[18,10],[26,21],[21,19]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='garrison'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({0:['Rolled','Spread'],3:['Tied','Open'],5:['Closed','Open'],8:['Closed','Open'],10:['Sealed','Open'],11:['Rolled','Open'],17:['Lit','Unlit'],22:['Closed','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Barracks kit','Command office','Garrison stores'][n>>3],tableware:true,fort:true,states,mode:'billboard',w,h,r:w*.44,material:[0,2,3,4,7,14,21].includes(n)?'cloth':[8,9,10,11,15].includes(n)?'paper':[5,12,16,17,18,19].includes(n)?'iron':[1,6,13,20].includes(n)?'leather':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[2,0,1,2,3,1,0,4,3,0,4,1,3,0,3,0,5,1,2,1,0,3,0,3][d.n],band:d.n%5,open:false}}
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
 function strap(x,y,h){panel(x,y,4,h,wood);box(x+1,y+3,2,2,gold)}
 function page(x,y,w,h){panel(x,y,w,h,white);for(let j=4;j<h-3;j+=3)line(x+2,y+j,x+w-3-j%4,y+j,wood)}
 function buckle(x,y){box(x-3,y-2,7,5,gold);box(x-2,y-1,5,3,ink);p(x,y,white)}
 if(n===0){if(open){panel(2,3,28,26,b);for(let y of [6,23])box(3,y,26,2,white)}else{panel(2,9,24,15,b);orb(24,16,7,8,b);ring(24,16,5,6,white);strap(5,8,16);strap(14,8,16)}}
 if(n===1){for(let x of [2,16]){panel(x,5,11,21,b);panel(x,20,15,8,b);box(x,26,15,3,ink);panel(x,3,12,6,b);buckle(x+6,15)}}
 if(n===2){panel(3,9,26,17,b);box(14,10,3,15,wood);for(let j of [-1,1]){rod(14+j*5,6,14,13,white,3);line(15+j*3,19,15+j*11,16,wood)}for(let y of [14,18,22])box(15,y,2,2,gold)}
 if(n===3){orb(16,20,12,10,b);panel(7,6,18,10,b);oval(16,7,9,4,wood);if(open)oval(16,7,7,3,ink);else{box(6,10,20,3,wood);buckle(16,12)}panel(10,17,12,8,white);line(12,20,18,20,wood)}
 if(n===4){orb(16,15,14,9,b);panel(4,17,24,6,wood);oval(16,22,12,3,ink);gem(16,15,gold)}
 if(n===5){panel(2,13,28,13,steel);box(3,18,26,2,b);oval(16,13,14,4,ink);oval(16,open?5:13,14,4,steel);if(open)oval(16,13,12,3,gold)}
 if(n===6||n===20){if(n===20)ring(16,13,12,12,wood);panel(2,10,28,18,b);panel(1,8,30,11,wood);for(let x of n===6?[14]:[6,22]){strap(x,10,16);buckle(x+1,19)}}
 if(n===7){for(let x of [2,16]){panel(x,5,10,20,b);panel(x,20,14,8,b);box(x,7,10,3,white);box(x+10,21,4,6,wood)}}
 if(n===8){if(open){page(1,5,15,22);page(16,5,15,22)}else{panel(4,3,24,26,b);strap(5,3,26);panel(12,8,13,9,white);box(14,11,9,2,ink);box(10,24,17,3,white)}}
 if(n===9){page(4,2,24,28);box(11,5,1,21,wood);box(20,5,1,21,wood);box(10,1,12,4,steel);for(let y of [6,12,18])box(7,y,3,3,red)}
 if(n===10||n===15){if(open)page(5,2,22,28);else{panel(2,6,28,21,n===10?white:b);line(3,7,16,17,wood);line(28,7,16,17,wood);if(n===10)orb(16,17,4,4,red);else{box(14,7,3,19,white);orb(22,22,7,7,gold);gem(22,22,wood)}}}
 if(n===11){if(open){panel(1,3,30,26,white);for(let j=0;j<23;j++){const x=12+Math.round(4*Math.sin(j*.32));box(x,5+j,2,1,blue)}for(let x of [6,22])panel(x,10,5,5,wood);line(8,18,26,24,red);line(20,19,25,25,ink);line(25,19,20,25,ink)}else{panel(3,10,26,12,white);orb(26,16,4,6,wood);strap(12,9,14)}}
 if(n===12){orb(16,8,7,7,b);panel(12,13,9,9,wood);panel(5,21,22,8,gold);box(6,26,20,2,red);gem(16,8,white)}
 if(n===13){panel(1,8,30,16,b);for(let x of [3,24])strap(x,7,18);panel(9,11,14,9,wood);buckle(16,16)}
 if(n===14){rod(4,2,4,30,wood,3);orb(5,3,3,3,gold);for(let j=0;j<18;j++)line(7,6+j,30-Math.min(j,17-j),6+j,b);gem(14,14,gold);box(7,6,22,2,white)}
 if(n===16){panel(1,2,30,5,wood);for(let x of [3,26])panel(x,7,4,23,wood);box(15,6,3,5,gold);orb(16,25,3,4,wood);orb(16,17,8,9,b);panel(6,21,21,5,gold);box(10,14,2,6,white)}
 if(n===17){ring(16,6,6,6,steel);panel(6,8,21,22,b);box(8,10,17,17,open?ink:0xc75725);if(!open)gem(16,19,white);for(let x=9;x<=24;x+=5)box(x,10,2,17,steel);panel(4,6,25,5,wood);panel(4,26,25,5,wood)}
 if(n===18){ring(16,15,13,14,wood);orb(16,20,11,10,b);panel(12,5,9,9,b);panel(11,3,11,5,steel);strap(14,11,19)}
 if(n===19){for(let x of [5,26])ring(x,15,5,5,steel);orb(16,19,13,10,b);oval(16,12,14,5,steel);oval(16,12,11,3,wood);box(7,17,3,5,white)}
 if(n===21){for(let j=0;j<2;j++){panel(2,5+j*11,23,11,white);orb(24,10+j*11,6,6,white);oval(24,10+j*11,3,3,wood);box(10,6+j*11,4,9,b)}}
 if(n===22){panel(1,13,30,16,wood);panel(1,open?1:7,30,open?12:9,b);if(open){box(3,3,26,9,ink);for(let x of [7,16,25])orb(x,12,4,4,white)}for(let x of [5,23])strap(x,14,15);gem(16,21,gold)}
 if(n===23){panel(3,7,26,20,b);for(let j=0;j<3;j++){line(4+j*8,9,8+j*8,26,white);line(8+j*8,26,12+j*8,9,white)}oval(16,7,14,5,gold);oval(16,7,12,3,white);panel(2,25,28,4,wood)}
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
