// MD30 • Dungeon props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Tin cup','Ration bowl','Straw pillow','Bread heel','Tally board','Patched blanket','Wooden bucket','Rag bundle','Prison register','Warrant scroll','Sealed orders','Cell roster','Ink pouch','Gaoler keys','Stamp block','Evidence bag','Coiled chain','Hanging links','Padlock','Iron ring','Alarm bell','Grated lantern','Supply chest','Rope hank'];
const dims=[[13,12],[18,10],[24,11],[12,9],[16,19],[24,13],[20,22],[15,11],[22,17],[21,14],[15,11],[18,21],[12,13],[13,22],[10,12],[16,19],[24,13],[10,29],[11,15],[14,15],[15,19],[16,22],[27,20],[20,16]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='dungeon'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({1:['Full','Empty'],5:['Folded','Spread'],8:['Closed','Open'],9:['Rolled','Open'],15:['Sealed','Open'],18:['Locked','Unlocked'],21:['Lit','Unlit'],22:['Closed','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Cell effects','Gaoler records','Dungeon stores'][n>>3],tableware:true,jail:true,states,mode:'billboard',w,h,r:w*.44,material:[2,5,7,12,15].includes(n)?'cloth':[8,9,10,11].includes(n)?'paper':[0,1,13,16,17,18,19,20,21].includes(n)?'iron':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[1,0,4,5,0,2,0,4,3,5,4,4,1,5,0,0,1,1,5,0,5,1,0,5][d.n],band:d.n%5,open:false}}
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
 function strap(x,y,h){panel(x,y,4,h,wood);box(x+1,y+3,2,2,steel)}
 function page(x,y,w,h){panel(x,y,w,h,white);for(let j=4;j<h-3;j+=3)line(x+2,y+j,x+w-3-j%4,y+j,wood)}
 function link(x,y,w,h){ring(x,y,w,h,steel);line(x-1,y-h+1,x+1,y-h+1,white)}
 if(n===0){ring(24,16,7,8,steel);panel(3,6,20,22,b);oval(13,7,10,4,steel);oval(13,7,8,2,ink);box(6,12,2,12,white);line(3,26,22,26,steel)}
 if(n===1){orb(16,19,14,9,wood);oval(16,15,15,6,b);oval(16,15,13,4,open?ink:gold);if(!open)for(let j=0;j<5;j++)oval(7+j*4,14+j%3,1,1,j%2?green:wood)}
 if(n===2){for(let j=0;j<12;j++)line(1+j%3,10+j,31-j%3,9+j,gold);orb(16,16,14,9,b);panel(18,13,8,6,wood);for(let x=6;x<17;x+=3)p(x,20,ink)}
 if(n===3){orb(16,18,14,10,wood);orb(12,18,10,9,gold);oval(12,18,8,7,white);for(let i=0;i<9;i++)p(7+i,15+i*5%8,wood)}
 if(n===4){panel(4,2,24,28,wood);box(6,4,20,24,b);for(let y of [7,18]){for(let j=0;j<4;j++)line(10+j*4,y,9+j*4,y+7,white);line(7,y+7,24,y,white)}}
 if(n===5){for(let j=0;j<(open?1:3);j++){panel(2,open?3:6+j*7,28,open?26:9,b);box(7,open?4:7+j*7,3,open?23:7,wood)}panel(16,open?11:20,9,7,steel)}
 if(n===6){ring(16,14,12,13,steel);panel(4,11,24,19,wood);for(let j=8;j<28;j+=5)line(j,12,j,29,ink);for(let j of [13,24])box(4,j,24,3,steel);oval(16,11,12,4,b);oval(16,11,10,2,ink)}
 if(n===7){for(let j=0;j<4;j++)orb(7+j*6,17+j%2*2,6,7,j%2?b:wood);strap(13,8,20)}
 if(n===8){if(open){page(1,5,15,22);page(16,5,15,22)}else{panel(4,3,24,26,b);strap(5,3,26);panel(12,8,13,9,gold);box(14,11,9,2,ink);box(10,24,17,3,white)}}
 if(n===9){if(open)page(3,3,26,26);else{panel(3,11,26,11,white);orb(26,16,4,6,wood);strap(13,9,14)}gem(15,20,red)}
 if(n===10){panel(2,6,28,21,white);line(3,7,16,17,wood);line(28,7,16,17,wood);orb(16,17,4,4,red);p(15,16,white)}
 if(n===11){page(5,2,22,28);box(12,5,1,21,wood);box(19,5,1,21,wood);box(10,1,12,4,steel)}
 if(n===12||n===15){orb(16,20,12,10,b);panel(9,5,14,9,wood);oval(16,6,7,3,open?ink:gold);if(n===12)box(10,1,12,6,ink);else if(!open){box(6,10,20,3,red);gem(16,16,red)}}
 if(n===13){link(16,8,10,7);for(let j=0;j<3;j++){let x=6+j*7;ring(x,11,4,4,j===1?gold:steel);rod(x-1,14,x-1,29-j*2,j===1?gold:steel,3);box(x+2,24-j*2,4,4,wood)}}
 if(n===14){orb(16,8,7,7,b);panel(12,13,9,9,wood);panel(5,21,22,8,gold);box(6,26,20,2,red)}
 if(n===16){for(let j=0;j<3;j++)for(let k=0;k<3;k++){let x=6+k*9+j%2*2,y=9+j*7;link(x,y,6,4);if(k)box(x-7,y,4,2,steel)}}
 if(n===17){for(let y of [6,16,26])link(16,y,6,6);for(let y of [8,18])rod(15,y,15,y+6,b,3)}
 if(n===18){link(open?22:16,10,8,9);if(open)box(25,10,7,10,null);panel(4,13,24,17,b);oval(16,20,3,3,ink);box(15,21,3,6,ink)}
 if(n===19){panel(7,2,18,14,wood);link(16,19,12,11);panel(13,5,7,10,steel)}
 if(n===20){ring(16,5,5,5,steel);orb(16,26,4,4,wood);orb(16,17,10,11,b);panel(3,22,27,5,gold);box(10,11,2,7,white)}
 if(n===21){ring(16,6,6,6,steel);panel(6,8,21,22,b);box(8,10,17,17,open?ink:0xc75725);if(!open)gem(16,19,white);for(let x=9;x<=24;x+=5)box(x,10,2,17,steel);panel(4,6,25,5,wood);panel(4,26,25,5,wood)}
 if(n===22){panel(1,13,30,16,wood);panel(1,open?1:7,30,open?13:9,b);if(open){box(4,4,24,8,ink);oval(16,14,12,3,white)}for(let x of [5,23])strap(x,14,15);panel(13,16,6,7,gold)}
 if(n===23){for(let j=0;j<4;j++)ring(13+j*2,16,9,14,gold);panel(3,12,26,9,wood);box(4,16,24,2,b)}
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
