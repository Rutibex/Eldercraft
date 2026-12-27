// MD32 • Temple props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Sanctuary lamp','Gilded chalice','Ritual paten','Temple bell','Illuminated missal','Swinging censer','Embroidered stole','Holy water cruet','Prayer beads','Votive figurine','Petition scroll','Lotus bowl','Offering fruit','Prayer pouch','Pilgrim staff token','Wish tablet','Sun monstrance','Moon diadem','Sacred coffer','Hymnal','Anointing oil','Processional emblem','Alms scales','Silk altar cloth'];
const dims=[[16,24],[14,20],[19,9],[15,19],[24,16],[16,24],[13,22],[13,18],[14,15],[11,19],[17,14],[19,14],[18,13],[15,16],[10,15],[14,17],[22,27],[22,14],[24,17],[19,22],[12,18],[14,24],[22,18],[24,14]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='sacred'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({0:['Lit','Unlit'],4:['Closed','Open'],7:['Sealed','Open'],10:['Rolled','Open'],13:['Tied','Open'],18:['Closed','Open'],19:['Closed','Open'],23:['Folded','Spread']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Altar service','Pilgrim offerings','Temple treasury'][n>>3],tableware:true,temple:true,states,mode:'billboard',w,h,r:w*.44,material:[0,1,2,3,5,16,17,18,21,22].includes(n)?'brass':[6,13,23].includes(n)?'cloth':[4,10,19].includes(n)?'paper':[7,11,12,20].includes(n)?'tile':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[7,6,3,5,1,5,6,7,3,2,3,6,4,1,5,0,7,1,3,6,2,3,5,4][d.n],band:d.n%5,open:false}}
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
 function halo(x,y,r,c){for(let j=0;j<12;j++){const t=j*Math.PI/6;line(x,y,x+r*Math.cos(t),y+r*Math.sin(t),gold)}orb(x,y,r-3,r-3,c);gem(x,y,white)}
 function foot(){panel(6,27,20,4,wood);panel(11,23,10,4,gold)}
 function page(x,y,w,h){panel(x,y,w,h,white);for(let j=4;j<h-3;j+=3)line(x+2,y+j,x+w-3-j%4,y+j,wood);box(x+2,y+3,3,4,red)}
 if(n===0){foot();ring(16,6,6,6,gold);panel(7,7,19,17,b);box(10,9,13,13,ink);if(!open){orb(16,17,5,5,red);line(16,10,13,18,gold);gem(16,17,white)}panel(5,6,23,4,gold)}
 if(n===1){foot();rod(14,9,14,25,gold,5);orb(16,19,5,4,b);orb(16,10,11,7,gold);oval(16,6,12,4,wood);oval(16,6,10,2,red);gem(16,12,b)}
 if(n===2){orb(16,18,15,8,wood);oval(16,15,15,7,gold);oval(16,15,12,5,b);for(let x of [10,16,22])orb(x,14,3,3,white)}
 if(n===3){panel(1,2,30,5,wood);for(let x of [3,26])panel(x,7,4,23,wood);box(15,6,3,5,gold);orb(16,25,3,4,wood);orb(16,17,8,9,b);panel(6,21,21,4,gold);gem(16,15,white)}
 if(n===4||n===19){if(open){page(1,5,15,22);page(16,5,15,22);box(15,6,2,22,red)}else{panel(4,3,24,26,b);panel(5,4,5,24,wood);box(10,24,17,3,white);if(n===4)halo(18,14,7,red);else{rod(18,7,18,17,gold,2);oval(15,17,4,3,gold);line(19,7,23,11,gold)}}}
 if(n===5){for(let j=-1;j<=1;j++)line(16,3,16+j*12,20,gold);ring(16,4,4,4,wood);orb(16,22,12,7,b);panel(3,17,26,4,gold);for(let x of [10,16,22])box(x,22,2,3,ink);gem(16,28,gold)}
 if(n===6||n===23){if(n===23&&!open){for(let j=0;j<3;j++){panel(2,6+j*6,28,9,b);box(7,7+j*6,3,7,gold)}}else{for(let x of n===6?[5,18]:[3]){let w=n===6?9:26;panel(x,3,w,26,b);for(let j=0;j<3;j++)gem(x+Math.floor(w/2),8+j*7,gold);box(x,26,w,2,gold)}if(n===6)box(6,2,20,4,b)}}
 if(n===7||n===20){orb(16,20,10,10,b);panel(12,4,9,12,b);panel(10,5,13,4,wood);if(!open)panel(13,1,7,5,gold);if(n===7)gem(16,20,white);else{oval(16,22,8,5,gold);box(15,14,3,8,gold)}}
 if(n===8){for(let j=0;j<18;j++)orb(16+11*Math.cos(j*.349),12+10*Math.sin(j*.349),2,2,j%3?b:gold);gem(16,27,gold)}
 if(n===9){foot();orb(16,8,6,7,gold);for(let j=0;j<11;j++)line(13-j/2,13+j,19+j/2,13+j,b);gem(16,17,gold)}
 if(n===10){if(open)page(5,2,22,28);else{panel(3,10,26,12,white);orb(26,16,4,6,wood);box(12,9,6,14,b)}gem(15,20,red)}
 if(n===11||n===12){orb(16,21,14,8,wood);oval(16,18,15,6,gold);if(n===11){for(let j=-2;j<=2;j++)orb(16+j*5,12+Math.abs(j)*2,4,8,j%2?white:b);oval(16,18,6,3,gold);panel(10,26,13,5,b)}else{for(let j=0;j<3;j++)orb(7+j*9,15,5,5,j===1?green:red);orb(16,8,5,5,gold)}}
 if(n===13){orb(16,20,12,10,b);panel(9,5,14,9,wood);oval(16,6,7,3,open?ink:gold);if(!open){box(6,10,20,3,gold);gem(16,19,gold);for(let x of [10,22])box(x,15,2,9,white)}}
 if(n===14){ring(16,7,7,7,b);panel(13,12,7,18,wood);box(8,15,17,3,gold);gem(16,17,b)}
 if(n===15){ring(16,6,6,6,wood);panel(4,8,24,22,b);for(let x of [10,16,22])for(let j=0;j<4;j++)line(x,12+j*4,x+2,13+j*4,white)}
 if(n===16||n===21){foot();panel(14,12,5,14,gold);if(n===16)halo(16,12,12,b);else{panel(5,6,23,12,b);box(3,4,27,3,gold);gem(16,12,gold);for(let x of [6,24])box(x,18,3,6,red)}}
 if(n===17){panel(2,18,28,8,gold);for(let j=-2;j<=2;j++){let x=16+j*6,y=5+Math.abs(j)*4;rod(x-1,y,x-1,18,gold,3);gem(x,y,b)}gem(16,21,red)}
 if(n===18){panel(1,14,30,16,b);panel(1,open?1:7,30,open?13:9,wood);if(open){box(4,4,24,8,ink);for(let x of [8,16,24])gem(x,10,gold)}for(let x of [5,23])box(x,15,3,14,gold);panel(13,16,6,7,gold)}
 if(n===22){foot();rod(15,4,15,26,b,3);panel(3,5,26,4,gold);for(let x of [6,25]){line(x,8,x-5,18,white);line(x,8,x+5,18,white);orb(x,16,4,3,gold);oval(x,19,6,2,b)}gem(16,5,wood)}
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
