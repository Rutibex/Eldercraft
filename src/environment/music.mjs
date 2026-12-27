// MD23. Deterministic short phrases, shared by game, workshop and WAV exporter.
export const rate=22050;
export const tunes=['Harbour jig','Lantern song','Market day','Midnight watch'];
const phrases=[[0,4,7,9,7,4,2,0],[0,3,7,10,7,5,3,0],[7,4,5,7,12,9,7,4],[0,7,3,2,0,-5,-2,0]];
export function samples(n,tune){
 const step=[.145,.21,.16,.23][tune],out=new Float32Array(Math.ceil(rate*(step*8+.55)));
 const base=[196,293.66,220,329.63,261.63,146.83,246.94,164.81,523.25,392,440,329.63,293.66,220,196,261.63,98,145,192,217,276,554,659,784][n];
 let seed=557+n;
 for(let j=0;j<8;j++){
  const start=Math.round(j*step*rate),dur=n===2||n>=8&&n<16?step*1.05:.62;
  const f=base*2**(phrases[tune][j]/12),accent=j%4===0?1:j%2?.62:.8;
  if(n>=16&&n<=20&&((j+tune+n)%5===1))continue;
  for(let i=0;i<dur*rate&&i+start<out.length;i++){
   const t=i/rate,phase=2*Math.PI*f*t,noise=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1;
   let sound,env=Math.min(1,t/.005,(dur-t)/.03)*Math.exp(-t*7);
   if(n===2||n>=8&&n<16){
    const q=phase+.12*Math.sin(35*t);
    sound=Math.sin(q)+[0,.04,.12,.21,.33,.37,.5,.65][n%8]*Math.sin(q*2)+.15*Math.sin(q*3)+.035*noise;
    if(n===2||n===13||n===14)sound+=.16*Math.sin(q*4)+.1*Math.sin(q*5);
    env=Math.min(1,t/.025,(dur-t)/.04);
   }else if(n<8){
    sound=Math.sin(phase)+(.18+.045*n)*Math.sin(phase*2.001)+.2*Math.sin(phase*3)*Math.exp(-16*t)+.1*noise*Math.exp(-80*t);
    env*=Math.exp(-t*(n%4));
   }else if(n<19){
    sound=Math.sin(phase+4*(1-Math.exp(-75*t)))+.25*noise*Math.exp(-45*t);env*=Math.exp(-t*(4+n%4))
   }else if(n<21){
    sound=noise+.4*Math.sin(phase*4.2);env*=Math.exp(-t*(n===19?11:24))
   }else{
    sound=Math.sin(phase)+.38*Math.sin(phase*(n===21?2:2.72))+.2*Math.sin(phase*4.12);
    env*=Math.exp(-(n===21?9:0)*t)
   }
   out[start+i]+=.29*accent*env*sound;
  }
 }
 return out;
}
const playing=new WeakMap();
export function play(ctx,n,tune){
 const data=samples(n,tune),buf=ctx.createBuffer(1,data.length,rate);
 buf.getChannelData(0).set(data);
 const source=ctx.createBufferSource();source.buffer=buf;source.connect(ctx.destination);
 playing.get(ctx)?.stop();playing.set(ctx,source);
 source.onended=()=>{if(playing.get(ctx)===source)playing.delete(ctx);source.disconnect()};
 source.start();
}
export const finishes=['Ruby','Azure','Jade','Walnut','Violet','Amber','Coral','Teal'];
export const bands=['Plain','Gold','Ivory','Copper','Silver'];
const names=['Tavern lute','Pear mandolin','Dance fiddle','Silver lyre','Lap harp','Round banjo','Box zither','Travel cittern',
 'Willow whistle','Reed recorder','Panpipes','Clay ocarina','Silver flute','Festival shawm','Curved horn','Pocket bellows',
 'Frame drum','Rope drum','Goblet drum','Tambourine','Gourd rattles','Wooden chimes','Bell tree','Music box',
 'Fortune cards','Draughts board','Domino tiles','Jester puppet','Theatre mask','Ball and cup','Shell game','Festival lantern'];
const dims=[[30,46],[23,39],[22,40],[25,30],[31,40],[25,39],[34,22],[27,41],[14,25],[16,31],[21,23],[16,12],[17,33],[19,36],[25,20],[24,19],[25,24],[26,26],[19,28],[23,22],[19,23],[27,18],[23,23],[16,14],[15,16],[30,21],[16,12],[18,25],[19,22],[12,21],[23,11],[16,22]];
const states=[['Face down','Revealed'],['Opening','Midgame'],['Stacked','Spread'],['Resting','Waving'],['Comedy','Tragedy'],['Loose','Caught'],['Hidden','Revealed'],['Folded','Unfolded']];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='music'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Strings','Winds','Percussion','Entertainment'][n>>3],tableware:true,music:true,mode:'billboard',w,h,r:w*.43,material:[24,31].includes(n)?'paper':n===27?'cloth':n===11?'tile':[12,14,22].includes(n)?'brass':'oak',states:states[n-24],kg:+(w*w*h*40).toFixed(3)})]
}))));
export function defaults(d){return {finish:[3,5,0,1,3,2,7,4][d.n%8],band:1,open:false,tune:d.n<24?d.n%4:0}}
export function check(d,v){
 if(!v||Object.keys(v).length!==4||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states||!Number.isInteger(v.tune)||!tunes[v.tune]||d.states&&v.tune)throw Error('Invalid entertainment prop');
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
 const thick=(x,y,X,Y,c,w=3)=>{for(let k=0;k<w;k++)line(x+k,y,X+k,Y,c,k?1:.58)};
 if([0,1,2,5,7].includes(n)){
  const w=n===1?8:n===2?7:10;
  orb(12,21,w,9,b);if(n!==5)orb(16,15,n===2?6:7,6,b);
  if(n===5)orb(12,21,8,7,white);
  if(n===7)panel(4,16,16,12,b);
  if(n===2){oval(9,19,1,3,ink);oval(17,22,1,3,ink);thick(23,30,30,7,gold,2)}
  else if(n!==5)orb(13,20,4,4,ink);
  thick(14,16,24,2,wood,5);line(6,22,13,27,gold);
  for(let k=0;k<3;k++){line(8+k,24+k,24+k,3,white);line(21+k,6-k*2,26+k,8-k*2,gold)}
 }else if(n===3||n===4){
  panel(4,24,24,6,b);thick(6,24,2,5,b,4);thick(22,24,26,n===4?18:5,b,4);
  thick(2,5,26,n===4?18:5,gold,4);
  for(let x=8;x<=22;x+=2)line(x,n===4?5+(x-2)*.55:6,x,24,white);
  orb(4,4,4,4,gold);orb(27,n===4?18:4,4,4,gold);gem(16,26,gold)
 }else if(n===6){
  panel(1,6,30,23,b);oval(15,17,6,8,ink);for(let j=0;j<8;j++)line(4,9+j*2,27,9+j*2,white);box(5,8,2,18,gold);box(24,8,2,18,gold)
 }else if([8,9,12,13].includes(n)){
  thick(2,29,21,2,n===12?sky:b,8);
  for(let j=0;j<6;j++){const x=9+j*2,y=24-j*3;oval(x,y,1,1,n===12?white:ink)}
  for(const y of [4,7,25])line(22-(y-2)*.7,y,27-(y-2)*.7,y+2,gold);
  if(n===13||n===9)for(let j=0;j<(n===13?8:4);j++)line(7-j,22+j,12,22+j,b);
  if(n===8)box(19,1,10,4,gold);
  if(n===12)line(10,29,28,5,white)
 }else if(n===10){
  for(let j=0;j<7;j++){panel(2+j*4,3+j,4,27-j*3,b);box(3+j*4,4+j,2,1,ink)}
  box(2,12,28,3,gold);box(3,16,25,2,red)
 }else if(n===11){
  thick(17,13,26,4,b,5);orb(13,19,13,10,b);for(let j=0;j<6;j++)oval(6+j%3*6,16+Math.floor(j/3)*5,2,2,ink);line(6,12,17,11,gold)
 }else if(n===14){
  ring(15,19,13,11,gold);ring(15,19,10,8,b);thick(4,18,23,5,b,4);
  for(let j=0;j<9;j++)line(16+j,9-j,16+j,12+j,gold);oval(25,10,4,10,wood);line(25,2,25,18,ink)
 }else if(n===15){
  panel(1,6,30,21,b);for(let j=0;j<7;j++)box(9+j*2,5,1,23,j%2?wood:gold);
  for(let j=0;j<6;j++){box(3,7+3*j,5,2,white);p(26,8+3*j,gold)}
 }else if(n===16||n===19){
  orb(15,16,15,14,b);oval(15,15,12,11,white);gem(15,15,b);
  for(let j=0;j<10;j++)orb(15+Math.round(13*Math.sin(j*.628)),16+Math.round(12*Math.cos(j*.628)),2,2,n===19?gold:b);
  if(n===16)thick(24,30,10,9,wood,2)
 }else if(n===17||n===18){
  for(let j=0;j<22;j++){const w=n===17?12:Math.round(6+6*Math.cos(j*.1)**2);line(15-w,7+j,15+w,7+j,b)}
  if(n===17)for(let x=3;x<27;x+=6){line(x,8,x+3,27,white);line(x+3,27,x+6,8,gold)}
  else {box(8,16,15,3,gold);box(6,24,19,3,gold)}
  orb(15,7,14,6,gold);oval(15,6,12,4,white)
 }else if(n===20){
  for(const x of [8,23]){thick(x-1,13,x===8?13:16,30,wood);orb(x,11,7,9,x===8?b:red);box(x-5,10,11,3,gold)}
 }else if(n===21){
  for(let j=0;j<7;j++){panel(2+4*j,3+j,4,26-2*j,j%2?gold:b);p(3+j*4,11,ink)}
  thick(9,29,23,7,wood,2);orb(24,7,3,3,white)
 }else if(n===22){
  panel(14,2,4,26,b);panel(5,27,22,4,b);
  for(const [x,y] of [[6,14],[24,19],[15,9]]){line(15,3,x,y,gold);for(let j=0;j<7;j++)line(x-1-j/2,y+j,x+1+j/2,y+j,gold);oval(x,y+7,2,2,wood)}
 }else if(n===23){
  panel(4,2,24,16,b);panel(6,4,20,11,ink);gem(16,9,gold);panel(2,16,27,14,b);for(let j=0;j<9;j++)box(6+j*2,17,1,6,gold);box(29,19,3,3,white);box(13,25,5,3,gold)
 }else if(n===24){
  for(let j=0;j<3;j++){panel(1+j*6,9-j*3,17,22,white);panel(3+j*6,11-j*3,13,18,b)}
  if(open){box(15,5,13,17,white);gem(21,13,red);p(16,6,red)}else gem(21,13,gold)
 }else if(n===25){
  panel(1,4,30,26,b);for(let j=0;j<6;j++)for(let k=0;k<6;k++){box(4+4*j,6+4*k,4,4,(k+j)%2?white:wood);if((k+j)%2&&(k<2||k>3||open&&j===3)&&!(open&&j===2))oval(6+4*j,8+4*k,1,1,k<3?ink:red)}
 }else if(n===26){
  for(let j=0;j<3;j++){const x=open?1+j*10:6+j*4,y=open?10:13-j*4;panel(x,y,10,17,white);line(x+1,y+8,x+8,y+8,b);for(let k=0;k<=j;k++)oval(x+3+k*2,y+2+k*2,1,1,ink);gem(x+5,y+12,b)}
 }else if(n===27||n===28){
  if(n===27){panel(9,17,14,14,b);thick(8,18,1,open?8:25,b,4);thick(21,18,27,24,b);orb(16,11,9,9,white)}
  else orb(15,16,13,14,b);
  const y=n===27?10:14;
  for(const x of [11,20]){oval(x,y,3,2,ink);p(x,y-1,white)}
  for(let x=-4;x<=4;x++)p(15+x,y+6+(open?-1:1)*(2-x*x/7),red);
  if(n===27){box(6,3,20,4,red);gem(16,4,gold)}
  else gem(15,6,gold)
 }else if(n===29){
  thick(10,16,22,24,gold,1);box(8,16,5,14,wood);for(let j=0;j<10;j++)line(3+j*.5,9+j,17-j*.5,9+j,b);orb(open?10:23,open?7:24,6,6,red)
 }else if(n===30){
  for(let j=0;j<3;j++){const y=open&&j===1?8:21;orb(5+10*j,y,5,7,j===1?b:wood);line(1+j*10,y+4,9+j*10,y+4,gold)}
  if(open)orb(15,25,3,3,white)
 }else{
  ring(15,8,6,7,gold);const w=open?12:6;
  orb(15,17,w,11,b);for(let j=0;j<5;j++)line(16-w,11+j*3,14+w,11+j*3,b,.7);box(9,6,13,3,gold);box(9,25,13,3,gold);box(14,28,3,4,red)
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
