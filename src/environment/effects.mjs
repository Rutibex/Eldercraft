// MD22 • Native 32-pixel art. Physical dimensions are independent of the drawing.
export const finishes=['Claret','Ocean','Moss','Walnut','Violet','Honey','Coral','Teal'];
export const bands=['Plain','Gold','Ivory','Copper','Silver'];
const names=['Keepsake locket','Coin purse','Brass keys','Pocket watch','Round spectacles','Silk fan','Travel satchel','Ring case',
 'Patchwork bear','Rag doll','Rocking horse','Toy sailboat','Building blocks','Painted die','Striped ball','Jack in the box',
 'Horn comb','Hairbrush','Hand mirror','Soap dish','Powder jar','Folded towels','Ribbon bow','Slippers',
 'Yarn ball','Thread spools','Pin cushion','Sewing basket','Mending box','Hand bell','Coiled cord','Feather duster'];
const dimensions=[[12,14],[15,17],[14,17],[10,13],[17,9],[23,16],[27,22],[12,11],[19,23],[15,26],[30,25],[24,22],[22,19],[8,8],[16,16],[16,23],[16,9],[10,20],[14,22],[16,9],[12,11],[24,15],[16,11],[22,16],[15,14],[19,16],[13,11],[26,22],[21,16],[12,17],[23,14],[16,29]];
const states={0:['Closed','Portrait'],1:['Tied','Open'],3:['Closed','Dial'],5:['Folded','Spread'],6:['Buckled','Open'],7:['Closed','Ring'],12:['Tower','Bridge'],15:['Closed','Surprise'],20:['Closed','Open'],28:['Closed','Open']};
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='effect'+String(n).padStart(2,'0')+'-'+s,w=+(dimensions[n][0]*scale/100).toFixed(3),h=+(dimensions[n][1]*scale/100).toFixed(3);
 const material=[0,2,3,29].includes(n)?'brass':[4,18].includes(n)?'glass':[1,6,23].includes(n)?'leather':[19,20].includes(n)?'tile':[7,10,11,12,13,15,16,17,25,27,28,30].includes(n)?'oak':'cloth';
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Personal effects','Toys','Grooming and linen','Household clutter'][n>>3],mode:'billboard',w,h,r:w*.44,material,tableware:true,effect:true,states:states[n],die:n===13,kg:+(w*w*h*(material==='cloth'?42:104)).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,3,5,1,3,0,3,4,3,6,3,1,2,0,7,4,5,3,1,7,4,1,0,6,0,1,6,3,2,5,3,7][d.n],band:1,open:false,face:d.die?5:0}}
export function check(d,v){
 if(!v||Object.keys(v).length!==4||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states||!Number.isInteger(v.face)||(d.die?v.face<1||v.face>6:v.face!==0))throw Error('Invalid personal effect');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0xbd3645,0x427cb5,0x63944c,0xa76037,0x8f56ae,0xd89536,0xe37665,0x2c9993][v.finish]),gold=dye('trim',[b,0xf8bf55,0xffedcc,0xd57749,0xb0c5df][v.band]),red=dye('secondary',0xb83046),white=0xffecc4,ink=0x211825,wood=0x8e482d,sky=0x85b6ce;
 function p(x,y,c,m=1){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=[c,m]}
 function line(x,y,X,Y,c,m=1){const l=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let j=0;j<=l;j++)p(x+(X-x)*j/l,y+(Y-y)*j/l,c,m)}
 function box(x,y,w,h,c,m=1){for(let j=0;j<h;j++)line(x,y+j,x+w-1,y+j,c,m)}
 function oval(x,y,w,h,c,m=1){for(let j=-h;j<=h;j++){const r=Math.round(w*Math.sqrt(1-j*j/h/h));line(x-r,y+j,x+r,y+j,c,m)}}
 function gem(x,y,c){for(let j=-3;j<=3;j++)line(x-3+Math.abs(j),y+j,x+3-Math.abs(j),y+j,c);p(x-1,y-1,white)}
 function orb(x,y,w,h,c){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,c,.7);oval(x,y-1,w-1,h-2,c);line(x-w/2,y-h/2,x-1,y-h+2,c,1.45)}
 function ring(x,y,w,h,c){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,c);oval(x,y,w-3,h-3,null)}
 function panel(x,y,w,h,c){box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,c,.7);box(x+1,y+1,w-3,h-4,c);line(x+1,y+1,x+w-3,y+1,c,1.38)}
 function eye(x,y){box(x,y,2,3,ink);p(x,y,white)}
 function toyFace(x,y){orb(x,y,7,7,white);eye(x-3,y-2);eye(x+2,y-2);line(x-1,y+3,x+1,y+3,red)}
 if(n===0||n===3){
  const x=open&&n===0?9:15,w=open&&n===0?8:11;
  ring(x,5,5,5,gold);orb(x,18,w,12,gold);oval(x,18,w-2,10,b);
  if(!open){gem(x,18,gold);if(n===3){ring(x,18,8,9,gold);gem(x,18,white)}}
  else if(!n){orb(23,18,7,11,gold);oval(23,18,5,9,b,.6);oval(9,15,4,5,wood);oval(10,16,3,4,white);oval(9,23,5,3,red);eye(10,15)}
  else {oval(x,18,8,9,white);for(let j=0;j<12;j++)p(x+7*Math.cos(j*Math.PI/6),18+8*Math.sin(j*Math.PI/6),ink);line(x,18,x,11,ink);line(x,18,20,21,ink);p(x,18,red)}
 }else if(n===1){
  orb(15,19,13,11,b);for(let i=0;i<8;i++)line(6+i,3+i,24-i,3+i,b);
  if(open){oval(15,7,11,5,ink);for(const x of [9,15,21])orb(x,x===15?6:8,4,4,gold)}
  else {box(8,9,15,3,gold);line(20,10,25,21,gold);gem(15,20,gold)}
 }else if(n===2){
  ring(15,8,8,8,b);
  for(const x of [8,16,23]){const y=x===16?29:25;ring(x,13,5,5,gold);box(x-1,16,3,y-15,gold);box(x,y-5,5,2,gold);box(x,y-1,5,2,gold);line(x-1,17,x-1,y,white)}
 }else if(n===4){
  for(const x of [8,23]){line(x,13,x+5,4,b);orb(x,20,8,8,b);oval(x,20,5,5,sky);line(x-4,21,x+1,16,white)}
  line(14,17,17,17,gold)
 }else if(n===5){
  for(let j=-6;j<=6;j++){const x=open?15+j*2.5:15+j*.7,y=3+Math.abs(j)*(open?1.9:.45);for(let k=0;k<3;k++)line(15,29,x+k-1,y,b,j%2?1:.72);line(15,28,x,y,gold);line(x,y,x+1,y,white)}
  gem(15,27,red)
 }else if([6,7,15,20,28].includes(n)){
  const y=n===15?18:15;
  if(n===6)ring(16,11,10,10,wood);
  panel(3,y,26,31-y,b);box(5,y+2,22,2,gold);gem(16,25,gold);
  if(open){
   panel(4,3,24,y-2,b);box(6,5,20,y-6,b,.47);box(5,y,22,5,ink);
   if(n===7){ring(15,13,6,6,gold);gem(15,7,sky)}
   if(n===6)for(let j=0;j<3;j++)panel(7+j*5,10-j,9,8,white);
   if(n===15){for(let j=0;j<4;j++)line(12,14+j*2,19,13+j*2,gold);toyFace(15,9);oval(15,10,2,2,red);box(8,2,15,3,b)}
   if(n===20)oval(15,17,10,3,white);
   if(n===28)for(let j=0;j<3;j++)panel(6+7*j,12,6,8,[red,sky,gold][j])
  }else {panel(2,y-6,28,9,b);box(4,y,24,2,gold);panel(13,y-2,6,7,gold);if(n===20)orb(15,7,4,4,gold)}
  if(n===6){for(const x of [7,23]){box(x,14,3,15,wood,.6);box(x,20,3,2,gold)}}
  if(n===7){for(const x of [6,25])gem(x,24,red)}
  if(n===15){for(let x=5;x<27;x+=4)box(x,22,2,7,x%8===5?red:sky);box(28,18,3,2,white);box(30,15,2,5,gold)}
  if(n===28){for(const x of [5,22]){box(x,22,5,5,wood);line(x,22,x+4,26,white);line(x+4,22,x,26,white)}}
  if(n===20){
   a.length=0;oval(15,23,13,8,ink);oval(15,22,12,7,b);box(3,15,25,9,b);box(4,22,23,2,gold);oval(15,15,13,6,gold);
   if(open){oval(15,15,11,4,white);oval(15,5,10,4,b);line(8,6,22,6,gold)}
   else{oval(15,13,13,6,b);orb(15,7,4,4,gold)}
  }
 }else if(n===8||n===9){
  for(const x of [8,23]){orb(x,19,5,6,b);orb(x,26,6,5,n===8?b:wood);orb(x,6,5,5,n===8?b:gold)}
  orb(15,20,8,8,b);if(n===8){orb(15,10,9,9,b);orb(15,13,5,4,white);eye(10,8);eye(19,8);oval(15,12,2,1,ink);line(15,13,15,15,ink)}
  else {toyFace(15,9);oval(15,4,7,3,wood);for(let j=0;j<9;j++)line(11-j,17+j,19+j,17+j,b);line(4,24,26,24,gold)}
  for(const x of [12,18])oval(x,18,3,2,red);p(15,18,gold)
 }else if(n===10){
  for(let x=1;x<31;x++){const y=29-Math.round((x-16)**2/33);line(x,y,x,y-2,gold)}
  for(const x of [7,22])box(x,16,4,11,b);
  orb(15,16,12,6,b);box(19,5,7,13,b);orb(24,7,7,5,b);box(19,1,3,5,b);eye(25,5);box(8,11,11,5,red);line(5,13,1,20,wood)
 }else if(n===11){
  box(15,2,2,23,wood);for(let j=0;j<16;j++){line(14,4+j,14-j*.76,4+j,white);line(17,6+j,17+j*.72,6+j,b)}
  for(let j=0;j<8;j++)line(1+j,22+j,30-j,22+j,b,1-j*.06);
  line(1,22,30,22,gold);for(const x of [9,15,21])oval(x,25,1,1,ink)
 }else if(n===12){
  const pos=open?[[2,21],[21,21],[2,12],[21,12],[11,6]]:[[1,21],[11,21],[21,21],[6,12],[16,12],[11,3]];
  pos.forEach(([x,y],j)=>{panel(x,y,10,10,[red,sky,b,gold][j%4]);box(x+3,y+3,4,4,white)})
 }else if(n===13){
  panel(3,4,26,26,b);box(6,7,20,19,white);const f=v.face;
  for(const [x,y] of [...(f%2?[[16,16]]:[]),...(f>=2?[[10,10],[21,22]]:[]),...(f>=4?[[21,10],[10,22]]:[]),...(f===6?[[10,16],[21,16]]:[])])oval(x,y,2,2,ink)
 }else if(n===14||n===24||n===30){
  orb(15,17,14,13,b);
  if(n===30){for(let j=0;j<4;j++){oval(15,17,12-3*j,11-3*j,wood);oval(15,17,11-3*j,10-3*j,gold)}line(15,19,30,30,b)}
  else for(let j=-9;j<=9;j+=n===14?8:3)for(let y=-11;y<=11;y++){const x=j+Math.round(Math.sin(y*.18)*4);if(x*x+y*y<150)p(15+x,17+y,n===14?gold:b,1.5)}
  if(n===24){line(18,26,29,30,b);for(let j=0;j<4;j++)line(5,18+j*2,23+j,9+j*2,b,.66)}
 }else if(n===16){
  panel(1,7,30,9,b);line(3,10,28,10,gold);for(let x=2;x<31;x+=3)box(x,16,2,12,b)
 }else if(n===17||n===18){
  panel(12,15,7,16,b);orb(15,11,11,11,b);oval(15,11,8,8,n===17?wood:sky);
  if(n===17)for(let x=10;x<22;x+=3)for(let y=6;y<18;y+=3)p(x,y,white);
  else for(let j=0;j<3;j++)line(9+j,13,17+j,5,white);
  box(13,24,5,2,gold)
 }else if(n===19){
  orb(15,21,15,9,b);orb(15,14,11,8,white);line(10,13,20,13,gold);for(const x of [6,15,24])orb(x,6+x%4,3,3,sky)
 }else if(n===21){
  for(let j=0;j<3;j++){panel(2+j,21-j*8,28-j*2,9,[b,white,b][j]);box(7+j,22-j*8,2,6,gold)}
 }else if(n===22){
  for(const s of [-1,1]){for(let j=0;j<11;j++)line(15,14,15+s*13,5+j*2,b,j%3?1:.76);for(let j=0;j<6;j++)line(15,15,15+s*(4+j),29-j%3,b)}
  gem(15,15,gold)
 }else if(n===23){
  for(const x of [8,23]){orb(x,16,7,14,b);oval(x,11,5,8,wood,.55);oval(x,20,6,8,b);gem(x,18,gold)}
 }else if(n===25){
  for(let j=0;j<3;j++){const x=1+j*10,y=6+j%2*4;panel(x,y,10,20,wood);box(x+1,y+3,8,14,[red,b,sky][j]);for(let k=0;k<4;k++)line(x+1,y+4+k*3,x+8,y+5+k*3,white,.74)}
 }else if(n===26){
  for(let j=0;j<5;j++){const x=4+6*j,y=4+j%2*4;line(x,y,15,23,white);oval(x,y,2,2,j%2?sky:gold)}
  orb(15,22,14,8,b);box(5,26,21,3,gold)
 }else if(n===27){
  ring(15,14,12,13,wood);for(let j=0;j<3;j++)orb(7+j*8,14,6,6,[b,red,sky][j]);
  for(let j=0;j<13;j++)line(1+j*.35,17+j,30-j*.35,17+j,j%3?wood:gold);
  for(let x=6;x<29;x+=4)line(x,17,x,29,wood,.75)
 }else if(n===29){
  orb(15,5,4,5,b);orb(15,27,4,4,ink);
  for(let j=0;j<19;j++){const r=4+Math.round(j*j/36);line(15-r,8+j,15+r,8+j,b);line(13-r*.4,8+j,15-r*.4,8+j,gold)}
  box(1,24,29,3,gold)
 }else{
  for(let j=0;j<6;j++)line(5+j,29,16+j,14,wood);
  for(let j=0;j<7;j++){const x=8+j*3;line(17,19,x,5+j%3,b);oval(x,7+j%3,3,6,j%2?white:b)}
  line(10,15,22,20,gold)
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
