// MD28 • Small workshop props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Foaming tankard','Serving tray','Claret decanter','Cider jug','Chalk menu','Pretzel','Meat pie','Cheese board','Room key','Guest register','Counter bell','Folded towels','Sealed message','Room tariff','Key ring','Travel pouch','Ivory dice','Card deck','Heart flush','Coin stacks','Lucky token','Dice cup','Chip rack','Spinner'];
const dims=[[16,18],[26,13],[14,23],[17,20],[22,26],[13,11],[15,9],[23,10],[10,16],[22,17],[14,12],[22,12],[17,11],[16,21],[14,17],[14,15],[9,7],[10,13],[18,12],[12,8],[6,6],[12,15],[21,11],[16,16]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='inn'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({3:['Sealed','Open'],4:['Menu','Sold out'],9:['Closed','Open'],12:['Sealed','Open'],15:['Tied','Open'],17:['Face down','Face up'],21:['Covered','Rolled']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Taproom fare','Inn sundries','Gaming pieces'][n>>3],tableware:true,inn:true,states,mode:'billboard',w,h,r:w*.44,material:[4,9,12,13,17,18].includes(n)?'paper':[8,10,14,19,20,23].includes(n)?'iron':[2,3].includes(n)?'glass':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[7,2,1,6,1,3,2,7,4,2,5,2,7,3,6,0,6,1,7,6,1,3,7,1][d.n],band:d.n%5,open:false}}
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
 function die(x,y){panel(x,y,13,13,white);for(const j of [-3,0,3])box(x+5+j,y+5+j,2,2,ink)}
 function card(x,y,c){panel(x,y,12,18,white);gem(x+6,y+9,c);box(x+2,y+3,2,2,c)}
 function pie(x,y){orb(x,y,13,6,wood);orb(x,y-4,13,5,gold);for(let j=-1;j<=1;j++)line(x+j*5-1,y-3,x+j*5+1,y-6,wood)}
 if(n===0){ring(23,17,8,9,gold);panel(3,7,20,22,wood);for(let x=6;x<22;x+=5)box(x,9,2,17,gold,.75);for(let y of [10,24])panel(2,y,22,4,steel);for(let x=6;x<23;x+=5)orb(x,7,4,x%3+3,white);box(7,8,3,9,white)}
 if(n===1){oval(16,22,15,6,ink);oval(16,21,15,5,gold);oval(16,20,13,4,wood);for(let j=0;j<3;j++){const x=5+j*8;panel(x,8-j%2*5,7,12,j===1?red:b);box(x,8-j%2*5,7,3,white)}}
 if(n===2||n===3){if(n===3)ring(23,17,8,8,wood);orb(14,20,11,10,n===2?red:b);panel(9,4,11,11,n===2?red:b);panel(7,4,15,4,gold);if(!open)panel(10,0,9,5,wood);gem(14,21,gold);line(6,19,8,15,white)}
 if(n===4||n===13){panel(4,2,24,28,wood);box(7,5,18,22,n===4?0x193134:white);for(let j=0;j<5;j++)line(9,8+j*4,21-j%3*2,8+j*4,n===4?white:ink);if(open){rod(6,6,24,26,red,3);rod(6,26,24,6,red,3)}}
 if(n===5){for(let x of [10,21])ring(x,15,10,10,gold);rod(6,11,23,26,gold,4);rod(22,11,6,26,gold,4);for(let j=0;j<7;j++)p(5+j*3,10+j*2,white)}
 if(n===6)pie(16,19)
 if(n===7){panel(1,21,30,6,wood);for(let j=0;j<13;j++)line(4,9+j,10+1.25*j,9+j,gold);for(let x of [8,15])oval(x,17,2,2,wood);orb(25,16,5,5,red)}
 if(n===8||n===14){if(n===14)ring(16,8,10,7,steel);for(let x of n===8?[13]:[6,15,22]){ring(x,9,6,6,gold);panel(x-2,14,5,15,gold);for(let y of [21,26])box(x+2,y,5,3,gold)}}
 if(n===9&&!open){panel(5,3,22,26,wood);panel(6,22,20,6,white);panel(5,2,22,22,b);panel(5,2,5,22,wood);panel(12,7,12,8,gold);box(14,10,8,1,ink);box(18,24,3,7,red)}
 if(n===9&&open||n===12){panel(2,6,28,21,n===9&&!open?b:white);if(open){for(let j=0;j<4;j++)for(let x of [5,18])line(x,10+j*4,x+8-j%2*3,10+j*4,wood);box(15,7,1,19,wood)}else{line(3,7,16,17,gold);line(28,7,16,17,gold);gem(16,17,red)}}
 if(n===10){panel(14,5,5,8,wood);orb(16,17,12,9,gold);panel(2,22,28,5,wood);panel(11,3,11,5,gold)}
 if(n===11){for(let j=0;j<3;j++){panel(2+j,20-j*7,28-2*j,8,j===1?b:white);box(8,22-j*7,3,4,red)}}
 if(n===15){orb(16,20,12,10,wood);panel(9,5,14,8,wood);oval(16,6,7,3,open?ink:gold);if(!open)box(8,11,16,3,gold);gem(16,21,gold)}
 if(n===16){die(2,7);die(17,14);for(let x of [20,26])for(let y of [17,23])box(x,y,2,2,ink)}
 if(n===17){panel(6,5,20,23,wood);if(open)card(10,3,red);else{panel(6,3,20,22,b);gem(16,14,gold)}}
 if(n===18){
  for(let j=0;j<5;j++){const x=j*5,y=6+Math.abs(j-2)*2;card(x,y,red);box(x+1,y+2,4,4,white);for(let r=0;r<5;r++)for(let k=0;k<3;k++)if(['75755','57575','75714','11757','25755'][j][r]&(4>>k))p(x+1+k,y+2+r,red)}
 }
 if(n===19||n===22){if(n===22)panel(1,20,30,9,wood);for(let i=0;i<3;i++)for(let j=0;j<3+i;j++){let x=6+i*10,y=23-j*4;oval(x,y,5,3,ink);oval(x,y-1,5,2,n===19?gold:[red,b,white][i])}}
 if(n===20||n===23){orb(16,16,14,14,gold);orb(16,16,11,11,b);if(n===20){gem(16,16,gold);for(let j of [-7,7])box(15,15+j,3,3,white)}else{for(let j=0;j<8;j++)line(16,16,16+10*Math.cos(j*Math.PI/4),16+10*Math.sin(j*Math.PI/4),white);rod(9,22,22,9,red,3);gem(16,16,gold)}}
 if(n===21){panel(open?1:6,5,19,21,wood);panel(open?0:5,23,21,5,gold);oval(open?10:15,6,9,3,b);if(open)die(18,16)}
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
