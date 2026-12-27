// MD31 • Funerary props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Ash urn','Obol pair','Lotus offering','Signet ring','Burial veil','Farewell letter','Pectoral amulet','Grave purse','Votive lamp','Lily vase','Cypress wreath','Incense burner','Book of names','Mourning ribbon','Passing bell','Offering bowl','Ivory skull','Bone bundle','Reliquary','Linen shroud','Inscribed tablet','Canopic jar','Seal of passage','Casket of remains'];
const dims=[[19,25],[10,7],[16,11],[8,9],[20,17],[16,11],[13,16],[13,15],[13,19],[18,24],[20,20],[17,17],[23,17],[11,17],[14,19],[18,10],[17,18],[20,12],[20,22],[24,13],[19,23],[15,25],[12,14],[23,16]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='funeral'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({0:['Sealed','Open'],5:['Sealed','Open'],7:['Tied','Open'],8:['Lit','Unlit'],12:['Closed','Open'],18:['Closed','Open'],19:['Folded','Spread'],23:['Closed','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Burial gifts','Memorial vigil','Ossuary'][n>>3],tableware:true,crypt:true,states,mode:'billboard',w,h,r:w*.44,material:[1,3,6,11,14,18,22].includes(n)?'brass':[4,7,13,19].includes(n)?'cloth':[5,12].includes(n)?'paper':[0,8,9,15,16,17,20,21].includes(n)?'tile':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[7,5,6,3,6,2,1,3,3,1,2,5,6,6,5,4,4,4,1,4,7,1,3,0][d.n],band:d.n%5,open:false}}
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
 function coin(x,y){orb(x,y,8,8,gold);oval(x,y,6,6,wood);gem(x,y,gold)}
 function petal(x,y,c){oval(x,y,2,4,c);oval(x,y,4,2,c);p(x,y,gold)}
 function bone(x,y,X,Y){rod(x,y,X,Y,white,4);for(let [u,v] of [[x,y],[X,Y]])for(let j of [-1,3])orb(u+j,v,3,3,white)}
 function leaf(x,y,c){oval(x,y,3,2,c);p(x-1,y-1,white)}
 function page(x,y,w,h){panel(x,y,w,h,white);for(let j=4;j<h-3;j+=3)line(x+2,y+j,x+w-3-j%4,y+j,wood)}
 if(n===0||n===21){
  panel(8,26,16,5,wood);orb(16,18,n===0?12:9,10,b);panel(8,6,16,8,b);oval(16,8,10,3,gold);oval(16,8,8,2,ink);
  if(n===0&&!open){oval(16,6,11,3,wood);orb(16,3,3,2,gold)}
  if(n===21){orb(16,6,8,6,gold);box(10,5,4,2,ink);box(18,5,4,2,ink);box(15,7,2,3,wood)}
  box(7,21,19,2,gold);gem(16,16,gold)
 }
 if(n===1){coin(9,13);coin(22,19)}
 if(n===2){oval(16,23,15,5,green);for(let j=-2;j<=2;j++){let x=16+j*5;orb(x,15+Math.abs(j)*2,4,9-Math.abs(j),j%2?white:b)}oval(16,21,6,3,gold)}
 if(n===3){ring(16,19,10,11,gold);panel(6,2,20,12,gold);box(8,4,16,8,b);gem(16,8,white)}
 if(n===4||n===19){
  if(n===19&&!open){for(let j=0;j<3;j++){panel(2,7+6*j,28,8,b);box(7,8+6*j,3,6,wood)}}
  else{for(let j=0;j<25;j++){let w=n===4?5+Math.floor(j/3):12;line(16-w,3+j,16+w,3+j,b,.72);for(let x=16-w;x<16+w;x+=5)line(x,3+j,x+2,3+j,b)}line(5,26,27,26,gold);gem(16,10,gold)}
 }
 if(n===5){if(open)page(5,2,22,28);else{panel(2,6,28,21,white);line(3,7,16,17,wood);line(28,7,16,17,wood);orb(16,17,4,4,red);p(15,16,white)}}
 if(n===6){for(let j=-1;j<=1;j+=2)for(let k=0;k<8;k++)orb(16+j*(13-k),3+2*k,2,2,gold);orb(16,21,9,9,gold);orb(16,21,6,6,b);gem(16,21,white)}
 if(n===7){orb(16,20,12,10,b);panel(9,5,14,9,wood);oval(16,6,7,3,open?ink:gold);if(!open){box(6,10,20,3,gold);gem(16,16,gold)}else coin(21,23)}
 if(n===8){panel(6,26,21,4,wood);panel(12,19,9,8,gold);orb(16,17,13,6,b);oval(16,14,13,4,gold);oval(16,14,10,2,ink);if(!open){orb(16,10,4,6,red);line(16,11,18,1,gold);gem(16,11,white)}}
 if(n===9){for(let j=-1;j<=1;j++){line(16,19,16+j*9,6+3*Math.abs(j),green);petal(16+j*9,6+3*Math.abs(j),white)}orb(16,23,8,7,b);panel(10,15,13,5,wood)}
 if(n===10){for(let j=0;j<22;j++)leaf(Math.round(16+11*Math.cos(j*.286)),Math.round(15+11*Math.sin(j*.286)),j%2?green:b);for(let x of [8,23])petal(x,22,white);gem(16,26,red)}
 if(n===11){panel(7,26,18,5,wood);orb(16,21,12,7,b);panel(3,16,26,4,gold);for(let x of [10,16,22]){line(x,15,x-3,10,steel);line(x-3,10,x+1,5,white);line(x+1,5,x,2,steel);box(x-1,21,3,2,ink)}}
 if(n===12){if(open){page(1,5,15,22);page(16,5,15,22)}else{panel(4,3,24,26,b);panel(5,4,5,24,wood);panel(12,8,13,9,gold);box(14,11,9,2,ink);box(10,24,17,3,white)}}
 if(n===13){ring(16,10,9,9,b);rod(18,15,5,29,b,6);rod(9,15,22,29,b,6);gem(16,18,steel)}
 if(n===14){ring(16,5,5,5,steel);orb(16,26,4,4,wood);orb(16,17,10,11,b);panel(3,22,27,5,gold);box(10,11,2,7,white)}
 if(n===15){orb(16,19,14,9,wood);oval(16,15,15,6,b);oval(16,15,13,4,ink);for(let j=0;j<4;j++)orb(6+j*6,13+j%2*2,4,4,j%2?red:gold)}
 if(n===16){panel(8,19,16,11,white);orb(16,13,13,12,b);for(let x of [10,22])oval(x,14,4,4,ink);oval(16,19,2,3,ink);for(let x=11;x<24;x+=4)box(x,24,1,5,wood);line(9,26,22,26,ink)}
 if(n===17){bone(5,7,23,23);bone(5,23,23,7);panel(12,11,9,9,wood)}
 if(n===18||n===23){
  panel(2,14,28,16,wood);panel(2,open?2:10,28,open?13:7,b);
  if(open){box(4,4,24,9,ink);if(n===23)bone(7,10,22,10);else gem(16,9,gold)}
  if(n===18){for(let x of [5,22])panel(x,15,5,13,gold);if(!open)for(let j=0;j<8;j++)line(3+j,10-j,28-j,10-j,gold)}
  gem(16,21,n===18?red:white)
 }
 if(n===20){orb(16,11,11,10,b);panel(4,10,24,20,b);gem(16,8,gold);for(let j=0;j<4;j++)line(8,14+j*3,23-j%2*4,14+j*3,ink)}
 if(n===22){for(let x of [8,18])panel(x,15,6,16,red);orb(16,12,11,11,gold);orb(16,12,8,8,b);gem(16,12,white)}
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
