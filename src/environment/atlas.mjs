import * as Lamps from './light-art.mjs';
// Extra atlas tiles are painted once per WebGL context on an integer pixel grid.
import {spells} from './arcana.mjs';
import {fragments} from './fragments.mjs';
export const tiles=[...Array.from({length:8},(_,i)=>'meChest'+i),...Array.from({length:6},(_,i)=>'meFlame'+i),'meStave','meLid','meBench'];
export const courtTiles=[ ...tiles,...spells.map(x=>"meRune"+x.index),...Object.keys(fragments),"meCrack0","meCrack1","meCrack2","meHeat","meFrost","meRipple",...Array.from({length:8},(_,i)=>"meBurn"+i),"meSmoke","meSteam","meDrop","meCoal","meUnlit","meWalnut","meRail","meCarved","mePages","meCourier","meBones","meHound","meWarden","meFaded","meOn","meOff","meRaised","meShut","meLeverOff","meLeverOn","meSwitchOff","meSwitchOn","meButtonOff","meButtonOn","meBell","meRinging","meDeck","meBars","meBrick",...[1,2,3].flatMap(n=>["meSeal"+n+"Off","meSeal"+n+"On"]), 'meBeacon','meChalice',...Lamps.tiles];
export function extend(source,first,width,height){
 const atlas=document.createElement('canvas');atlas.width=width;atlas.height=height;
 const g=atlas.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(source,0,0);
 courtTiles.forEach((key,i)=>{
  const tile=document.createElement('canvas');tile.width=tile.height=32;
  const c=tile.getContext('2d');
  if(key.startsWith('lamp')){
   const buf=Lamps.pixels(key);
   for(let p=0;p<buf.length;p+=4)if(buf[p+3]){
    c.fillStyle='#'+(0x1000000+buf[p]*65536+buf[p+1]*256+buf[p+2]).toString(16).slice(1);
    c.fillRect((p/4)%32,Math.floor(p/128),1,1);
   }
   const n=first+i;g.drawImage(tile,n%16*64,Math.floor(n/16)*64,64,64);return;
  }
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const ink='#25191a',dark='#56301e',oak='#99502b',edge='#d69148',iron='#424048',brass='#e6b653';
  if(key.startsWith('meRune')){
   const color=spells[Number(key.at(-1))].color;
   for(let i=-14;i<=14;i++){
    const w=Math.max(1,Math.floor(12/(1+Math.abs(i)*.45)));
    box(16-w,16+i,w*2,1,color);box(16+i,16-w,1,w*2,color);
   }
   box(13,13,6,6,'#fffde5');
  }else if(fragments[key]){
   const [pal,pixels]=fragments[key];for(const [x,y,i] of pixels)box(x,y,1,1,pal[i]);
  }else if(key.startsWith('meCrack')){
   const level=Number(key.at(-1));
   const lines=[[[16,15],[13,10],[14,7],[9,4]],[[16,15],[21,17],[25,14]],[[16,15],[14,21],[17,24],[14,30]],[[14,21],[8,20],[6,24],[1,24]],[[21,17],[22,22],[30,27]],[[13,10],[20,7],[23,1]],[[14,15],[9,12],[1,15]]];
   for(const line of lines.slice(0,3+level*2))for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[a,b]=line[i],n=Math.max(Math.abs(x-a),Math.abs(y-b));
    for(let j=0;j<=n;j++)box(Math.round(x+(a-x)*j/n),Math.round(y+(b-y)*j/n),1,1,'#251b19');
   }
   box(14,14,4,3,'#261c19');
  }else if(key==='meFrost'){
   for(let j=-12;j<=12;j++){box(15+j,15,2,2,'#a0edff');box(15,15+j,2,2,'#a0edff');box(15+j*.7,15+j*.7,2,2,'#fff');box(15+j*.7,15-j*.7,2,2,'#fff')}
  }else if(key==='meHeat'){
   for(let j=0;j<3;j++)for(let i=4;i<28;i++)box(6+j*9+Math.round(2*Math.sin(i*.35)),i,2,1,i<15?'#ffcb60':'#f66a31');
  }else if(key==='meRipple'){for(let x=0;x<32;x++)for(let y=0;y<32;y++){const d=Math.hypot(x-15.5,y-15.5);if(Math.abs(d-14)<.65&&(x*3+y)%9>0)box(x,y,1,1,'#b7f2ff')}}else if(key.startsWith('meBurn')){
   const frame=Number(key.at(-1))*Math.PI/4;
   for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const h=(31-j)/32,x=(i-15.5)/14,swirl=x+h*.2*Math.sin(11*h+frame);
    const edge=.84*(1-h)+.095*Math.sin(j*.84+frame)+.045*Math.cos(i*1.9+j);
    const heat=edge-Math.abs(swirl)+.17*Math.sin(8*x-frame*2+h*5)-.6*Math.max(0,.1-h);
    if(heat>0&&j<31)box(i,j,1,1,heat>.59?'#fffce0':heat>.36?'#ffe965':heat>.18?'#ffad26':heat>.07?'#ff5c12':'#ba2710');
   }
   for(let i=0;i<6;i++)box(4+(i*17+Number(key.at(-1)))%24,(i*7+Number(key.at(-1))*4)%18,1,2,'#ffdb68');
  }else if(key==='meSmoke'||key==='meSteam'){
   for(let i=0;i<32;i++)for(let j=0;j<32;j++){
    const d=Math.hypot(i-16,j-16)+(i*j%5);
    if(d<16&&(i*31+j*13+i*j)%19<15-d*.76)box(i,j,1,1,key==='meSteam'?'#c7e7ea':d<10?'#534d4b':'#817c76');
   }
  }else if(key==='meDrop'){
   for(const x of [6,14,23])box(x,x%7*3,2,6,'#8ce4ff');
  }else if(key==='meCoal'){
   for(let i=2;i<31;i++)box(i,25+i%4,1,3,i%3?'#e64b16':'#ffc736');
  }else if(key==='meBell'||key==='meRinging'){
   for(const x of [1,27]){box(x,0,4,32,ink);box(x+1,1,2,31,oak);box(x,27,4,2,edge)}
   box(0,0,32,5,ink);box(1,1,30,2,dark);box(14,3,4,5,iron);
   box(13,21,6,5,ink);box(14,21,4,4,brass);
   for(let y=6;y<=21;y++){
    const w=y<10?y-3:y<16?7:y<20?y-8:11;
    box(15-w,y,2*w+2,1,ink);box(16-w,y,2*w,1,y===18||y===10?dark:edge);
    box(17-w,y,Math.max(1,w-3),1,brass);box(17-w,y,2,1,'#fff2b6')
   }
   box(4,22,24,1,ink);
   if(key==='meRinging')for(const x of [6,22])for(const y of [5,25]){box(x,y,4,1,'#84ffcc');box(x+1,y-1,1,3,'#84ffcc')}
  }else if(key==='meDeck'){
   box(0,0,32,32,ink);box(1,1,30,30,brass);box(2,2,28,28,iron);
   for(let i=0;i<8;i++){box(4,4+i*3,24,3,dark);box(4,4+i*3,24,2,i%2?oak:'#814125');box(4,4+i*3,24,1,'#b56b3a')}
   for(const x of [5,25]){box(x,3,2,26,iron);for(let y=4;y<30;y+=4)box(x,y,1,1,brass)}
   for(let i=0;i<6;i++)for(const y of [11,17]){box(15-i,y+i,2,2,brass);box(15+i,y+i,2,2,brass)}
  }else if(key==='meBars'){
   for(let x=1;x<32;x+=4){box(x,0,3,31,ink);box(x+1,0,1,32,'#9d9285')}
   for(const y of [0,9,24]){box(0,y,32,4,ink);box(0,y,32,1,edge);for(let x=2;x<32;x+=4)box(x,y+1,1,1,brass)}
  }else if(key==='meBrick'){
   box(0,0,32,32,ink);
   for(let i=0;i<8;i++)for(let j=-1;j<4;j++){const x=j*9+(i%2)*4;box(x,i*4,8,3,['#695257','#59464c','#715e59'][(i+j+3)%3]);box(x,i*4,8,1,'#968076')}
   for(const y of [0,29]){box(0,y,32,3,dark);box(0,y,32,1,edge)}
  }else if(key==='meBeacon'){
   box(3,28,26,4,ink);box(5,27,22,3,brass);box(10,23,12,4,dark);box(8,8,16,15,ink);box(10,9,12,12,'#ef9024');box(12,11,8,9,'#ffe270');box(14,12,4,7,'#fffadb');
   for(let i=0;i<6;i++)box(14-i,2+i,4+2*i,1,brass);for(const x of [7,23])box(x,8,2,16,brass);box(5,22,22,2,edge);box(14,0,4,3,'#fff3a1');
  }else if(key==='meChalice'){
   box(2,1,28,31,ink);box(4,2,24,28,iron);box(14,14,4,11,brass);box(9,24,14,2,brass);for(let y=0;y<9;y++)box(6+y,8+y,20-2*y,1,brass);box(6,7,20,3,'#62dbff');box(15,3,2,3,'#baffff');
  }else if(key.startsWith('meSeal')){
   const n=Number(key[6]),lit=key.endsWith('On');
   box(0,0,32,32,ink);box(2,1,28,30,oak);box(4,3,24,26,iron);box(6,4,20,24,ink);
   for(let i=0;i<n;i++){const y=14-(n-1)*4+i*8;box(11,y-1,10,6,dark);box(12,y,8,4,lit?'#66ffda':brass);box(12,y,8,1,'#fff4ce')}
  }else if(/^me(Lever|Switch|Button)/.test(key)){
   const on=key.endsWith('On'),light=on?'#70ffcb':'#ffae42',steel='#918b86';
   box(3,2,26,30,ink);box(4,3,24,28,dark);
   for(let j=0;j<5;j++){box(5+j*4,4,3,26,j%2?oak:'#814226');box(5+j*4,4,1,26,'#b26936')}
   for(const y of [2,23,29]){box(2,y,28,3,ink);box(3,y,26,1,steel);for(const x of [5,25])box(x,y+1,2,1,brass)}
   box(6,5,20,17,ink);box(7,6,18,15,iron);
   for(const x of [7,23])for(const y of [6,20])box(x,y,2,1,edge);
   box(10,0,12,4,ink);box(12,1,8,2,light);
   if(key.startsWith('meLever')){
    box(13,7,6,13,ink);box(10,12,12,4,dark);box(11,12,10,2,edge);
    const y=on?8:18;
    box(14,Math.min(13,y),4,7,steel);box(15,Math.min(13,y),1,7,'#faf0cc');
    box(8,y-2,16,5,ink);box(9,y-1,14,3,'#aa3929');box(10,y-1,12,1,light);
   }else if(key.startsWith('meSwitch')){
    box(10,7,12,13,ink);box(11,8,10,11,dark);box(11,on?8:14,10,5,edge);box(12,on?8:14,8,2,light)
   }else{
    for(let j=-6;j<=6;j++)for(let i=-8;i<=8;i++){
     const d=i*i*.6+j*j;if(d<38)box(16+i,13+j,1,1,d>25?brass:d>17?ink:on?'#287663':j<0?'#ff6541':'#af2d26')
    }
    box(15,11,3,5,light)
   }
  }else if(key==='meOn'||key==='meOff'){
   const lit=key==='meOn',glow=lit?'#86ffd1':'#ffc254';
   box(0,0,32,32,ink);box(1,1,30,30,brass);box(2,2,28,28,iron);
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    box(3+j*9,3+k*9,8,8,lit?'#285245':'#5b4942');
    box(3+j*9,3+k*9,8,1,lit?'#47806d':'#967657');
   }
   for(let j=0;j<32;j++)for(let k=0;k<32;k++){
    const d=Math.abs(j-15.5)+Math.abs(k-15.5);
    if(d===12||d===11||d<5)box(j,k,1,1,glow)
   }
   for(const x of [2,27])for(const y of [2,27]){box(x,y,3,3,ink);box(x,y,2,2,glow)}
  }else if(key==='meRaised'||key==='meShut'){
   const lit=key==='meRaised';
   if(!lit){
    for(let x=8;x<24;x+=3){box(x,3,2,29,ink);box(x,3,1,28,'#838493')}
    for(const y of [10,22]){box(7,y,18,3,ink);box(7,y,18,1,'#947654')}
   }
   for(const x of [0,24]){
    box(x,0,8,32,ink);
    for(let i=0;i<8;i++){box(x+1,4*i,6,3,i%2?'#625866':'#716575');box(x+1,4*i,6,1,'#a59887')}
    for(const y of [4,27]){box(x,y,8,2,dark);box(x,y,8,1,brass)}
   }
   box(0,0,32,5,ink);box(0,0,32,1,edge);box(1,2,30,2,oak);
   for(const x of [3,15,27]){box(x-1,1,4,4,dark);box(x,2,2,2,lit?'#83ffcd':'#ffb556')}
  }else if(['meCourier','meBones','meHound','meWarden','meFaded'].includes(key)){
   const bone='#e5d6ae',shade='#a59475',coat=key==='meCourier'?'#983943':key==='meWarden'?'#526881':'#665644';
   const block=(x,y,w,h,col)=>{box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,col);box(x,y,w,1,col===bone?'#ffefcc':'#c19066')};
   if(key==='meHound'){
    for(let j=0;j<8;j++)box(23+j,12+j,2,3,dark);
    for(const x of [8,11,18,21]){block(x,17,3,9,oak);block(x-2,24,4,3,dark)}
    block(7,9,17,11,dark);block(9,12,12,7,oak);block(8,9,3,12,'#6f2525');box(9,15,1,3,brass);
    block(3,9,5,9,oak);block(1,15,4,5,dark);box(4,13,2,2,ink);block(5,5,3,5,dark);
   }else{
    const bones=key==='meBones',limb=bones?bone:iron;
    for(const sign of [-1,1]){
     const y=15+sign*4;
     block(16,y,8,3,limb);block(23,y+sign*2,6,3,limb);block(28,y+sign*3,2,5,bones?shade:dark);
     block(7,15+sign*7,8,3,bones?bone:coat);block(13,15+sign*9,4,2,bones?shade:oak);
    }
    if(bones){block(6,15,12,2,shade);for(let x=8;x<16;x+=2)box(x,11,1,11,bone);block(16,11,2,10,bone)}
    else{block(7,10,12,12,coat);box(9,11,2,10,'#e9b958');box(15,10,2,12,dark);box(15,15,2,3,brass);block(13,19,4,5,oak);box(14,21,2,1,brass)}
    block(2,11,4,10,bones?bone:edge);box(2,12,1,8,bones?shade:dark);
    for(const y of [13,18])box(4,y,2,bones?2:1,ink);
    if(bones)box(6,14,1,4,bone);else{block(1,10,2,11,coat);box(2,11,1,9,brass)}
   }
  }else if(key==='meWalnut'||key==='meRail'||key==='meCarved'){
   box(0,0,32,32,'#64311e');
   for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const wave=Math.round(2*Math.sin(x*.19+y*.07)),k=(y*11+wave+x%3+32)%9;
    box(x,y,1,1,['#562819','#683320','#683320','#71391f','#69311b','#69311b','#803f21','#64321c','#582b18'][k]);
   }
   if(['meCourier','meBones','meHound','meWarden','meFaded'].includes(key)){
   const bone='#e5d6ae',shade='#a59475',coat=key==='meCourier'?'#983943':key==='meWarden'?'#526881':'#665644';
   const block=(x,y,w,h,col)=>{box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,col);box(x,y,w,1,col===bone?'#ffefcc':'#c19066')};
   if(key==='meHound'){
    for(let j=0;j<8;j++)box(23+j,12+j,2,3,dark);
    for(const x of [8,11,18,21]){block(x,17,3,9,oak);block(x-2,24,4,3,dark)}
    block(7,9,17,11,dark);block(9,12,12,7,oak);block(8,9,3,12,'#6f2525');box(9,15,1,3,brass);
    block(3,9,5,9,oak);block(1,15,4,5,dark);box(4,13,2,2,ink);block(5,5,3,5,dark);
   }else{
    const bones=key==='meBones',limb=bones?bone:iron;
    for(const sign of [-1,1]){
     const y=15+sign*4;
     block(16,y,8,3,limb);block(23,y+sign*2,6,3,limb);block(28,y+sign*3,2,5,bones?shade:dark);
     block(7,15+sign*7,8,3,bones?bone:coat);block(13,15+sign*9,4,2,bones?shade:oak);
    }
    if(bones){block(6,15,12,2,shade);for(let x=8;x<16;x+=2)box(x,11,1,11,bone);block(16,11,2,10,bone)}
    else{block(7,10,12,12,coat);box(9,11,2,10,'#e9b958');box(15,10,2,12,dark);box(15,15,2,3,brass);block(13,19,4,5,oak);box(14,21,2,1,brass)}
    block(2,11,4,10,bones?bone:edge);box(2,12,1,8,bones?shade:dark);
    for(const y of [13,18])box(4,y,2,bones?2:1,ink);
    if(bones)box(6,14,1,4,bone);else{block(1,10,2,11,coat);box(2,11,1,9,brass)}
   }
  }else if(key==='meWalnut'){
    for(let y=0;y<32;y+=8){box(0,y,32,1,'#361d17');box(0,y+1,32,1,'#92532b')}
   }else if(key==='meCarved'){
    for(const x of [1,6,11,20,25,30]){box(x,0,2,32,ink);box(x-1,0,1,32,'#bc7037')}
    for(const y of [1,27]){box(0,y,32,4,ink);box(0,y,32,2,brass)}
   }else{
    for(const y of [0,5,24,30]){box(0,y,32,2,'#291816');box(0,y+1,32,1,'#d69846')}
    for(const x of [1,30]){box(x,6,1,17,iron);box(x,11,1,6,brass)}
   }
  }else if(key==='mePages'){
   box(0,0,32,32,'#471921');box(1,6,30,20,'#ddbc7d');
   for(const y of [9,13,19,22])box(1,y,30,1,'#a47b46');
  }else if(i<8){
   // Rasterize the chest from each compass bearing with distinct latch, hinge and handle faces.
   const a=i*Math.PI/4,co=Math.cos(a),si=Math.sin(a);
   for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const u=x-15.5;
    for(let j=90;j>=-90;j--){
     const z=j/5,X=u*co+z*si,Z=-u*si+z*co,Y=30-y+z*.36;
     if(Math.abs(X)>11.5||Math.abs(Z)>7||Y<0||Y>20)continue;
     const lid=Y>19.5,front=Z>6.65,back=Z< -6.65;
     let col=lid?edge:front||back?oak:'#74381f';
     if(Math.floor(lid?Z+8:Y)%4===0)col=dark;
     if(Math.abs(X)>10.7&&lid||Y<1||Y>19.5&&!lid||Y>12&&Y<14)col=ink;
     if(Math.abs(Math.abs(X)-8)<1.1||(!lid&&Y>17.8))col=iron;
     if(Math.abs(Math.abs(X)-8)<.65&&Math.floor(Y)%5===1)col=brass;
     if(front&&Math.abs(X)<2.3&&Y>9&&Y<15)col=Math.abs(X)<.8&&Y<13?ink:brass;
     if(back&&Math.abs(Math.abs(X)-5)<1.5&&Y>10&&Y<16)col=iron;
     if(Math.abs(X)>11&&Math.abs(Z)<3&&Y>6&&Y<10)col=Y>8?brass:ink;
     box(x,y,1,1,col);break;
    }
   }
  }else if(i<14||key==='meUnlit'){
   const t=i-8,dx=[0,1,1,-1,-2,0][t],rise=[0,2,1,3,0,1][t];
   box(11,0,10,7,ink);box(13,2,6,4,'#7a5734');c.clearRect(14,3,4,3);
   box(6,9,20,21,ink);box(8,7,16,3,brass);box(10,5,12,3,iron);
   box(8,11,16,16,'#b44716');box(10,12,12,14,'#ee841a');
   box(12,18-rise,8,8+rise,'#ffd452');box(14+dx,14-rise,4,6,'#ffdc57');
   box(15+dx,12-rise,2,4,'#ffe57b');box(14,20-rise,4,6+rise,'#fff9be');
   if(key==='meUnlit'){
    box(8,11,16,16,'#322830');box(10,12,12,14,'#66504a');
    box(11,13,2,10,'#997965');box(14,23,4,3,ink);box(15,21,2,2,dark);
   }
   for(const x of [7,23])box(x,10,2,18,iron);
   box(5,27,22,3,dark);box(6,27,20,1,brass);box(7,30,18,2,ink);
  }else if(key==='meBench'){
   for(const x of [3,25]){box(x,4,4,28,ink);box(x+1,4,2,26,oak);box(x,25,4,2,brass)}
   box(1,0,30,7,dark);box(0,0,32,3,edge);box(1,1,30,1,oak);
   for(let x=3;x<31;x+=4)box(x,4,1,1,brass);
  }else{
   box(0,0,32,32,oak);
   for(let x=0;x<32;x++)for(let y=0;y<32;y++){
    if((x*17+y*3+x*y)%37<3)box(x,y,1,1,'#ae6236');
    if(x%(key==='meLid'?8:32)===0)box(x,y,1,1,dark);
   }
   if(key==='meStave')for(const y of [3,24]){box(0,y,32,5,ink);box(0,y,32,4,iron);box(0,y,32,1,'#99939a');box(15,y+1,3,2,brass)}
  }
  const n=first+i;g.drawImage(tile,n%16*64,Math.floor(n/16)*64,64,64);
 });
 return atlas;
}
