// MD34 • Treasury props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Gold crowns','Silver pennies','Coin pyramid','Ducats purse','Merchant fortune','Strongbox purse','Gold ingots','Silver ingots','Ruby','Emerald','Sapphire','Diamond','Jade carving','Turquoise cabochon','Malachite sphere','Amber crystal','Royal crown','Pearl strand','Ring case','Jewelled bracelet','Sun amulet','Golden torc','Gem casket','Tribute coffer'];
const dims=[[13,9],[12,10],[20,17],[14,16],[26,15],[18,18],[22,13],[21,15],[12,12],[12,13],[13,12],[13,12],[14,15],[12,11],[14,15],[12,14],[20,16],[18,15],[13,12],[14,12],[14,16],[19,14],[21,16],[25,19]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='jewel'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({3:['Tied','Open'],5:['Tied','Open'],12:['Front','Reverse'],15:['Front','Reverse'],18:['Closed','Open'],20:['Front','Reverse'],22:['Closed','Open'],23:['Closed','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Coins and bullion','Gemstones','Royal valuables'][n>>3],tableware:true,loot:true,states,mode:'billboard',w,h,r:w*.44,material:[3,5,18,22].includes(n)?'leather':n>=8&&n<16?'glass':'brass',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[5,4,5,3,5,6,5,4,3,2,1,4,2,7,2,5,5,4,6,1,7,5,2,3][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0xb5713d,0x2357cb,0x199a62,0xd91d40,0xd4ecff,0xf2ad32,0x944e99,0x298e86][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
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
 function glint(x,y){line(x-2,y,x+2,y,white);line(x,y-2,x,y+2,white);p(x,y,0xffffff)}
 function coin(x,y,r,c){oval(x,y,r,3,ink);oval(x,y-1,r-1,2,c,.71);oval(x,y-2,r-1,2,c);line(x-2,y-3,x+1,y-3,white)}
 function stack(x,y,h,r,c){for(let j=0;j<h;j++)coin(x,y-j*3,r,c)}
 function jewel(x,y,r,c){
  for(let j=-r;j<=r;j++){
   let w=j<0?Math.min(r,Math.floor(r*1.5+j)):r-j;
   line(x-w,y+j,x+w,y+j,c,.64);
   line(x-w,y+j,x+Math.floor(w*.32),y+j,c,j<0?1.25:.92);
   line(x-Math.round(w*.32),y+j,x+Math.round(w*.32),y+j,c,j<0?.9:1.48);
   p(x-w,y+j,white)
  }
  line(x-r,y,x+r,y,c,1.52);glint(x-r+4,y-4)
 }
 function chain(){for(let j=0;j<=16;j++){const t=j*Math.PI/16;orb(16-Math.round(Math.cos(t)*13),6+Math.round(Math.sin(t)*17),2,2,j%3?gold:white)}}
 if(n===0||n===1){stack(12,26,n===0?6:8,10,b);stack(23,27,3,8,b);glint(8,n===0?8:3)}
 if(n===2||n===4){
  stack(16,18,n===2?5:3,7,b);
  for(let x of [8,23])stack(x,23,n===2?4:3,7,b);
  for(let x of [5,15,26])stack(x,28,n===2?3:2,5,b);
  if(n===4){gem(12,18,red);gem(24,21,green);coin(15,28,8,steel)}
  glint(14,6)
 }
 if(n===3||n===5){
  orb(16,19,12,11,b);panel(8,6,17,9,wood);oval(16,7,8,3,ink);
  if(open){for(let j=0;j<3;j++)coin(11+j*5,7+j%2,5,gold)}
  else{panel(7,4,19,8,b);box(5,11,22,3,gold)}
  if(n===3)gem(16,20,gold);else{panel(11,15,10,12,gold);box(14,18,4,6,ink);stack(24,28,3,7,gold)}
 }
 if(n===6||n===7){for(let j=0;j<3;j++)for(let x=1+j*5;x<26-j*5;x+=10){panel(x,22-j*8,10,8,b);box(x+2,22-j*8,6,2,b,1.5);box(x+4,25-j*8,2,2,wood)}glint(14,5)}
 if(n===8||n===11)jewel(16,16,n===8?11:13,b)
 if(n===9){for(let y=2;y<30;y++){let w=Math.min(11,5+Math.min(y-2,29-y));line(16-w,y,16+w,y,b,.68);line(16-w,y,14,y,b,1.3)}panel(9,7,15,18,b);glint(8,7);glint(24,24)}
 if(n===10){for(let j=0;j<26;j++){let w=Math.round(Math.sin(Math.PI*j/26)*(6+j*.44));line(16-w,3+j,16+w,3+j,b,.66);line(16-w,3+j,16,3+j,b,1.24)}gem(13,16,0x7fcaff);glint(10,12)}
 if(n===12){panel(4,25,24,5,wood);orb(16,17,9,9,b);orb(16,8,7,7,b);if(!open){box(11,7,3,3,gold);box(19,7,3,3,gold);gem(16,19,gold)}else ring(16,17,6,6,gold)}
 if(n===13){orb(16,16,15,12,gold);orb(16,16,12,10,b);for(let j=0;j<8;j++){p(10+j,13+j,ink);p(17+j,22-j,ink)}glint(10,11)}
 if(n===14){panel(5,26,22,5,gold);orb(16,14,13,13,b);for(let j=0;j<3;j++)for(let x=6;x<=26;x++)p(x,8+j*6+Math.round(3*Math.sin(x*.38+j)),green,.65);glint(11,7)}
 if(n===15){jewel(16,16,12,b);if(open){oval(16,15,2,4,wood);line(12,13,20,17,ink);line(12,17,20,13,ink)}}
 if(n===16){oval(16,19,14,6,red);for(let j=-2;j<=2;j++){let x=16+j*6,y=4+Math.abs(j)*4;rod(x-1,y,x-1,21,gold,3);gem(x,y,b)}panel(2,19,28,9,gold);for(let x of [8,16,24])gem(x,23,x===16?red:blue)}
 if(n===17){for(let j=0;j<22;j++){let t=j*.2856;orb(16-Math.round(Math.cos(t)*13),14+Math.round(Math.sin(t)*11),2,2,b)}orb(16,26,4,5,white);glint(15,24)}
 if(n===18||n===22||n===23){
  panel(2,14,28,15,wood);panel(2,open?2:9,28,open?13:8,b);
  if(open){box(4,4,24,9,ink);if(n===18){ring(16,12,7,7,gold);gem(16,6,red)}else if(n===22){for(let j=0;j<4;j++)gem(7+j*6,10+j%2*3,[red,green,blue,white][j])}else{for(let x of [8,16,24])stack(x,15,3,6,gold)}}
  if(n===23)for(let x of [5,23])panel(x,16,4,12,gold);
  panel(13,18,7,8,gold);gem(16,21,n===22?green:red)
 }
 if(n===19){ring(16,19,15,10,gold);ring(16,13,15,10,gold);for(let j=0;j<7;j++)gem(4+j*4,15+Math.round(Math.sin(j*.524)*9),j%2?b:gold)}
 if(n===20){chain();orb(16,21,9,9,gold);orb(16,21,6,6,b);if(!open)gem(16,21,white);else box(13,20,7,3,wood)}
 if(n===21){ring(16,15,15,12,b);ring(16,15,13,10,gold);box(10,19,12,12,null);for(let x of [9,23]){orb(x,24,5,5,gold);gem(x,24,red)}}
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
