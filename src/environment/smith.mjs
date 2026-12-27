// MD24. Loose workshop props on the shared 32-pixel sprite grid.
export const finishes=['Cast iron','Steel','Brass','Copper','Silver','Gold','Bronze','Verdigris'];
export const bands=['Walnut','Oak','Red leather','Ash','Black leather'];
const names=['Smith hammer','Cross peen','Long tongs','Bench file','Hand bellows','Wire brush','Steel square','Measuring dividers',
 'Iron bloom','Copper nuggets','Brass ingots','Silver bars','Gold billet','Wire coil','Rivet tray','Coal scuttle',
 'Clay crucible','Casting ladle','Ingot mould','Bench vise','Anvil model','Hammered basin','Horseshoe','Chain links'];
const dims=[[22,32],[20,29],[17,36],[12,31],[24,33],[16,26],[23,23],[15,23],[18,13],[20,13],[26,17],[23,16],[17,10],[19,15],[24,15],[23,25],[17,20],[18,32],[25,12],[23,22],[23,17],[25,15],[18,20],[19,23]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='smith'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
 const states=({2:['Closed','Open'],4:['Pressed','Expanded'],7:['Narrow','Wide'],15:['Full','Empty'],19:['Closed','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Smith tools','Metal stock','Foundry supplies'][n>>3],tableware:true,smith:true,mode:'billboard',w,h,r:w*.44,states,material:n===4?'leather':n===16?'tile':n===11?'silver':n===12?'gold':[9,10,13,21].includes(n)?'brass':'iron',kg:+(w*w*h*(n>=8&&n<13?420:119)).toFixed(3)})]
}))));
export function defaults(d){return {finish:[1,0,1,1,2,2,1,2,0,3,2,4,5,3,1,0,6,1,0,7,1,3,0,1][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid smith prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0x586274,0x9dadb8,0xd9a546,0xca6e46,0xd3dee3,0xffca39,0xac7351,0x529288][v.finish]),wood=dye('trim',[0x864831,0xc58242,0x973639,0xe6ac69,0x473642][v.band]),white=0xfff2ce,ink=0x181624,gold=0xf4bf66;
 function p(x,y,c,m=1){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=[c,m]}
 function line(x,y,X,Y,c,m=1){const l=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let j=0;j<=l;j++)p(x+(X-x)*j/l,y+(Y-y)*j/l,c,m)}
 function box(x,y,w,h,c,m=1){for(let j=0;j<h;j++)line(x,y+j,x+w-1,y+j,c,m)}
 function oval(x,y,w,h,c,m=1){for(let j=-h;j<=h;j++){const r=Math.round(w*Math.sqrt(1-j*j/h/h));line(x-r,y+j,x+r,y+j,c,m)}}
 function gem(x,y,c){for(let j=-3;j<=3;j++)line(x-3+Math.abs(j),y+j,x+3-Math.abs(j),y+j,c);p(x-1,y-1,white)}
 function orb(x,y,w,h,c){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,c,.7);oval(x,y-1,w-1,h-2,c);line(x-w/2,y-h/2,x-1,y-h+2,c,1.45)}
 function ring(x,y,w,h,c){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,c);oval(x,y,w-3,h-3,null)}
 function panel(x,y,w,h,c){box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,c,.7);box(x+1,y+1,w-3,h-4,c);line(x+1,y+1,x+w-3,y+1,c,1.38)}
 function rod(x,y,X,Y,c,w){for(let k=0;k<w;k++)line(x+k,y,X+k,Y,c,k===0?.57:k===1?1.4:1)}
 function bar(x,y,c){
  box(x,y,16,7,ink);box(x+1,y,14,6,c,.72);box(x+2,y-2,12,4,c);line(x+2,y,14+x,y,c,1.45);box(x+11,y+2,3,4,c,.5)
 }
 if(n<2){
  rod(14,5,7,29,wood,6);box(7,27,6,2,b);
  panel(2,4,19,11,b);box(3,5,4,8,b,1.4);box(13,5,5,8,b,.72);
  for(let j=0;j<9;j++)line(20+j,5+(n?j*.45:0),20+j,13-(n?j*.45:0),b);
  line(21,6,28,n?9:6,white)
 }else if(n===2||n===7){
  for(const s of [-1,1]){
   const x=14+s*(open?11:4);
   rod(14,n===2?12:6,x,29,b,4);
   if(n===2){rod(14,14,14-s*7,6,b,4);rod(14-s*7,6,14-s*(open?8:1),1,b,4)}
  }
  orb(16,n===2?13:6,4,4,wood);p(16,n===2?12:5,white)
 }else if(n===3||n===5){
  rod(6,29,13,16,wood,7);rod(12,19,21,2,b,7);
  for(let j=0;j<7;j++)line(20-j,3+j*2,n===5?12-j:26-j,j*2+4,b,j%2?.52:1.4);
  box(11,18,9,2,gold)
 }else if(n===4){
  rod(14,3,14,13,b,4);
  for(let j=0;j<16;j++){const w=Math.round(3+(open?10:6)*Math.sin(j*.18));line(15-w,9+j,15+w,9+j,j%4?wood:b,j%2?.76:1)}
  for(const s of [-1,1])rod(13+s*5,20,13+s*(open?10:5),30,wood,4);gem(15,16,gold)
 }else if(n===6){
  panel(3,3,7,27,wood);panel(5,21,25,8,b);for(let j=0;j<10;j++)line(8+j*2,22,8+j*2,24+j%2*2,ink)
 }else if(n<10){
  for(let j=0;j<10;j++){const x=6+j*11%20,y=23-Math.floor(j/3)*5;orb(x,y,n===8?6:5,5,b);line(x-3,y,x,y-3,b,1.6)}
 }else if(n<13){
  if(n===12){bar(9,15,b);bar(7,19,b);line(12,18,20,18,white)}
  else{bar(0,20,b);bar(16,20,b);bar(8,13,b);if(n===11)bar(8,6,b)}
 }else if(n===13||n===23){
  if(n===13){for(let j=0;j<5;j++){ring(15,21-j*2,14,8,b);line(8,14-j*2,18,14-j*2,b,1.4)}line(20,19,30,27,b);box(12,21,5,8,wood)}
  else for(let j=0;j<3;j++){ring(9+j*7,8+j*8,7,8,b);line(6+j*7,2+j*8,11+j*7,2+j*8,white)}
 }else if(n===14||n===18){
  panel(1,8,30,20,n===14?wood:b);box(4,11,24,12,ink);
  if(n===14)for(let j=0;j<12;j++)orb(7+j%4*6,13+Math.floor(j/4)*4,3,3,b);
  else for(let j=0;j<3;j++)panel(4+j*8,10,8,15,b)
 }else if([15,16,17,21].includes(n)){
  if(n===15)ring(15,12,12,11,wood);
  if(n===17)rod(8,21,24,2,wood,5);
  const x=n===17?11:15,y=n===17?19:11,w=n===17?10:14;
  for(let j=0;j<29-y;j++){const r=Math.round(w-j*.29);line(x-r,y+j,x+r,y+j,b,.8);line(x-r+3,y+j,x-r+6,y+j,b,1.37)}
  orb(x,y,w,6,b);oval(x,y,w-2,4,n===21?b:ink,.59);
  if(n===15&&!open)for(let j=0;j<8;j++)orb(6+j*7%19,10-j%3*2,3,3,0x484555)
 }else if(n===19){
  panel(6,24,20,6,b);panel(10,15,12,10,b);panel(3,12,25,7,b);panel(3,5,9,12,b);panel(open?20:12,5,9,12,b);
  line(2,17,30,17,white);box(27,13,2,12,wood)
 }else if(n===20){
  panel(5,23,21,7,b);panel(10,12,11,13,b);panel(1,6,22,10,b);for(let j=0;j<8;j++)line(22+j,6,22+j,14-j,b);line(2,7,29,7,white)
 }else{
  ring(15,16,14,14,b);ring(15,16,12,12,b);box(8,1,15,10,null);for(const x of [4,26])for(const y of [11,16,21])oval(x,y,1,1,ink)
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
