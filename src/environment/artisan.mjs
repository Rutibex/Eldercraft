// MD25 • Small workshop props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Jack plane','Wooden mallet','Frame saw','Bar clamp','Folding rule','Brace drill','Dowel bundle','Cut boards',
 'Cloth bolts','Tailor shears','Embroidery hoop','Dress pattern','Weaving shuttle','Darning mushroom','Ribbon reel','Button tin',
 'Paint palette','Brush crock','Pigment jars','Clay pot','Carved stamp','Bookbinder press','Leather roll','Mosaic tray'];
const dims=[[25,15],[17,28],[29,19],[19,26],[24,13],[16,29],[21,19],[31,14],[25,24],[16,25],[19,20],[22,16],[22,10],[13,17],[16,16],[13,10],[23,17],[15,22],[24,14],[16,18],[10,13],[25,21],[26,16],[22,18]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='craft'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
 const states=({3:['Tight','Wide'],4:['Folded','Extended'],9:['Closed','Open'],11:['Folded','Spread'],15:['Closed','Open'],21:['Raised','Pressed'],22:['Rolled','Unrolled']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Carpentry tools','Tailoring supplies','Artisan supplies'][n>>3],tableware:true,artisan:true,states,mode:'billboard',w,h,r:w*.44,material:n===11?'paper':n===22?'leather':[3,9,15].includes(n)?'iron':[8,10,14].includes(n)?'cloth':[17,18,19,23].includes(n)?'tile':'oak',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,5,0,1,5,0,2,0,3,1,4,4,7,3,6,1,0,7,6,3,2,0,0,7][d.n],band:d.n%5,open:false}}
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
 if(n===0){
  ring(23,12,7,9,wood);rod(12,20,17,6,steel,4);orb(6,13,4,5,wood);
  panel(1,17,30,11,b);box(2,26,28,2,steel);box(12,18,6,7,wood);p(14,21,gold)
 }else if(n===1){
  rod(14,7,8,30,wood,6);panel(2,3,28,13,b);box(7,4,3,10,wood);box(22,4,3,10,wood);box(14,4,4,2,white)
 }else if(n===2){
  panel(4,10,24,5,b);for(const x of [3,25])panel(x,3,5,24,wood);
  line(6,4,26,4,gold);box(4,23,24,3,steel);for(let x=6;x<27;x+=3)p(x,26,white)
 }else if(n===3){
  panel(5,1,5,30,steel);for(const y of [3,open?23:12])panel(6,y,20,6,b);
  box(20,8,3,open?12:4,wood);box(14,5,5,2,gold)
 }else if(n===4){
  for(let j=0;j<3;j++){
   const x=2+j*9,y=open?17:8+j*6;panel(open?x:2,y,open?11:28,7,b);
   for(let k=0;k<(open?4:11);k++)box((open?x:2)+2+k*2,y+1,1,2+k%2,ink)
  }
 }else if(n===5){
  box(8,3,4,8,steel);box(9,9,16,3,steel);panel(20,9,7,13,b);box(9,20,15,3,steel);box(8,21,4,10,ink);line(10,21,10,30,white);orb(10,4,7,4,wood)
 }else if(n===6){
  for(let j=0;j<4;j++){rod(2+j*5,26,10+j*5,6,b,5);orb(4+j*5,26,3,3,wood)}line(6,14,25,20,gold);line(6,16,25,22,gold)
 }else if(n===7){
  for(let j=0;j<3;j++){panel(1+j,20-j*7,28,7,b);box(4+j,21-j*7,4,5,wood);line(12,23-j*7,24-j,23-j*7,b,.6)}
 }else if(n===8){
  for(let j=0;j<3;j++){const x=2+9*j,y=4+j%2*4;panel(x,y,10,30-y,[b,blue,gold][j]);box(x+2,y+1,1,26-y,white);oval(x+5,y,5,3,wood);oval(x+5,y,2,1,ink);box(x+1,23,8,2,white)}
 }else if(n===9){
  for(const s of [-1,1]){const x=15+s*(open?10:6);ring(x,24,6,7,b);rod(x-1,19,14-s*(open?10:1),2,steel,3)}
  gem(15,14,wood)
 }else if(n===10){
  orb(15,16,14,14,wood);oval(15,16,11,11,b);line(15,24,15,12,green);line(15,22,21,17,green);line(15,19,9,15,green);
  for(const [x,y] of [[10,12],[15,9],[20,12],[15,15]])gem(x,y,red);gem(15,12,gold);box(12,1,7,3,steel)
 }else if(n===11){
  const w=open?28:16,x=16-w/2;panel(x,5,w,23,b);
  for(let i=0;i<(open?2:1);i++){const l=x+2+13*i;for(let j=0;j<8;j++){p(l+j,10,ink);p(l+1,11+2*j,ink);p(l+9,11+2*j,ink)}line(l+3,8,l+6,14,wood)}
 }else if(n===12){
  for(let j=-10;j<=10;j++){const w=14-Math.abs(j);line(15-w,16+j,15+w,16+j,b)}
  oval(15,16,10,6,ink);box(7,15,17,3,wood);box(11,12,9,9,white);for(let i=12;i<21;i+=3)box(i,12,1,9,gold)
 }else if(n===13){
  panel(12,12,8,19,wood);orb(16,12,13,9,b);for(let x=9;x<26;x+=6)gem(x,10,white)
 }else if(n===14){
  orb(13,15,12,12,b);ring(13,15,10,10,wood);orb(13,15,5,5,white);box(16,24,15,5,b);line(16,25,30,25,gold)
 }else if(n===15){
  panel(2,14,28,15,b);box(3,23,26,2,gold);
  if(open){panel(3,3,26,12,b);box(4,14,24,7,ink);for(let j=0;j<5;j++){oval(6+j*5,16+j%2*2,3,3,colors[j]);p(6+j*5,16+j%2*2,ink)}}else{panel(1,9,30,9,b);gem(16,14,gold)}
 }else if(n===16){
  orb(15,17,15,12,b);oval(21,21,4,4,null);for(let i=0;i<5;i++)oval(6+i*5,10+Math.abs(2-i)*3,3,3,colors[i]);rod(4,29,24,4,wood,2);orb(25,4,3,4,red)
 }else if(n===17){
  for(let j=0;j<5;j++){rod(14,22,4+j*5,6+j%2*3,wood,2);orb(5+j*5,5+j%2*3,3,4,colors[j])}
  panel(6,15,20,15,b);box(7,17,18,2,gold);gem(16,24,white)
 }else if(n===18){
  for(let j=0;j<3;j++){const x=1+j*10,y=7+j%2*4;panel(x,y,10,18,[red,b,blue][j]);box(x+2,y-2,6,4,wood);box(x+2,y+5,2,8,white)}
 }else if(n===19){
  orb(15,18,13,12,b);box(6,6,19,8,b);oval(15,6,12,5,wood);oval(15,6,9,3,ink);box(4,18,23,2,gold);box(6,24,19,1,wood)
 }else if(n===20){
  orb(15,8,8,8,b);panel(11,11,9,13,b);panel(4,21,24,9,wood);box(5,23,22,2,gold)
 }else if(n===21){
  panel(1,25,30,6,wood);panel(1,5,30,5,b);for(const x of [3,26])box(x,9,3,16,wood);
  panel(7,21,18,4,white);box(14,1,4,open?17:12,steel);panel(7,open?17:12,18,4,b);box(9,1,14,2,gold)
 }else if(n===22){
  if(open)panel(3,6,26,21,b);else panel(3,17,25,10,b);
  for(let j=0;j<(open?1:3);j++){panel(3,6+j*7,25,9,b);orb(26,10+j*7,5,5,wood);oval(26,10+j*7,2,2,ink)}if(!open)box(12,6,5,23,gold)
 }else{
  panel(1,4,30,25,wood);for(let x=0;x<7;x++)for(let y=0;y<5;y++)box(3+x*4,7+y*4,3,3,colors[(Math.abs(x-3)+Math.abs(y-2))%6])
 }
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
