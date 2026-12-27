// MD17. Draw on a 64-pixel grid, then expand to the shared hanging atlas.
export const groups=['Paintings','Mirrors','Trophies','Wall decorations'];
export const frames=['Walnut','Gilded','Pewter','Ebony','Copper','Verdigris'];
const names=[
 'Sunset over Veyr','Whitecap beacon','Greywatch Keep','Pines at dusk','Orchard in bloom','Moonlit crossing','The court scholar','The last queen',
 'Inn looking glass','Oval vanity','Chapel arch','Sunburst mirror','Diamond glass','Twin arch','Moon mirror','Octagonal glass',
 'Crown stag','Highland ram','Dire wolf','Black bear','Longhorn bull','Frost drake','Forest owl','River trout',
 'Guild seal','Compass rose','Cartographer’s map','Temple sun','Festival mask','Herb bundle','Hall clock','Hanging ivy'
];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.68,1,1.38].map((scale,s)=>{
 const i=n%8,g=5+(n>>3),id='wall'+String(n).padStart(2,'0')+'-'+s;
 const w=+(scale*(g===5?i<6?1.48:.89:g===6?.81:g===7?i===7?1.3:1.02:i===2?1.28:.85)).toFixed(3);
 const h=+(scale*(g===5?i<6?.98:1.16:g===6?1.08:g===7?i===7?.68:1:g===8&&i===6?1.18:.89)).toFixed(3);
 return [id,Object.freeze({id,n,g,i,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:groups[g-5],wallArt:true,mode:'fixed',floor:false,w,h,kg:+(w*h*[4,8,6,3][g-5]).toFixed(2),material:g===6?'glass':g===8&&[1,3].includes(i)?'brass':'timber'})]
}))));
export function defaults(d){return {seed:3451+d.n*129,frame:d.n%6,crest:4217+d.n*137}}
export function check(v){
 if(!v||Object.keys(v).length!==3||['seed','frame','crest'].some(k=>!Number.isInteger(v[k])||v[k]<0||v[k]>(k==='frame'?5:999999)))throw Error('Invalid wall art');
 return Object.freeze({...v});
}
export function paint(d,v,hues,catalogue,weather,skin,mark){
 const {g,i}=d,b=new Array(4096),out=new Uint8ClampedArray(65536);
 let seed=v.seed+1;
 const rnd=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)%n;
 const dye=(key,f)=>catalogue[hues[key]]?.rgb?.reduce((a,c)=>a*256+c,0)??f;
 const dark=0x211520,white=0xffedbb,gold=dye('trim',0xe6b25f),wood=dye('primary',[0x854735,0xcb8e38,0x85929a,0x483546,0xb26038,0x3d857b][v.frame]),red=dye('accent',0xa3343f),blue=dye('secondary',0x25405b);
 function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<64&&y>=0&&y<64)b[y*64+x]=c}
 function box(x,y,w,h,c){for(let a=0;a<w;a++)for(let z=0;z<h;z++)dot(x+a,y+z,c)}
 function line(x,y,X,Y,c,t=1){const l=Math.ceil(Math.max(1,Math.abs(x-X),Math.abs(y-Y)));for(let j=0;j<=l;j++)box(x+(X-x)*j/l,y+(Y-y)*j/l,t,t,c)}
 function oval(x,y,w,h,c){for(let j=-h;j<=h;j++)for(let k=-w;k<=w;k++)if(k*k*h*h+j*j*w*w<=h*h*w*w)dot(x+k,y+j,c)}
 function ray(a,r,R,c,t=1){line(31+r*Math.sin(a),31-r*Math.cos(a),31+R*Math.sin(a),31-R*Math.cos(a),c,t)}
 function frame(){
  for(const [j,c] of [dark,wood,gold,wood,wood,dark,gold,dark].entries())box(1+j,1+j,62-2*j,62-2*j,c);
  for(const x of [5,58])for(const y of [5,58]){oval(x,y,3,3,dark);oval(x,y,2,2,gold);dot(x-1,y-1,white)}
 }
 if(g===5){
  const sky=[0xd96552,0x588da5,0x8591ac,0x775379,0x74b0b3,0x253453,blue,0x61354a][i];
  box(0,0,64,64,sky);
  if(i<6){
   for(let j=0;j<25;j++)line(0,17+j,63,17+j,j<9?sky:i===5?0x536587:0xf4a672);
   const sun=15+rnd(33);oval(sun,18+rnd(6),6,6,white);
   for(let j=0;j<12;j++)box(rnd(53),11+rnd(18),3+rnd(10),1,i===5?0x7887a4:0xffce95);
   for(let m=0;m<3;m++){
    const a=rnd(20);for(let x=0;x<64;x++){
     const y=Math.floor(31+m*5+5*Math.sin((x+a)*.17)+rnd(3));
     line(x,y,x,63,[0x725570,blue,0x132f38][m]);
     if(!m&&y<29)line(x,y,x,29,0xd7c9b6)
    }
   }
   if([0,1,5].includes(i)){
    box(0,40,64,24,blue);
    for(let j=0;j<75;j++){const x=rnd(64);box(x,40+rnd(15),rnd(5)+1,1,Math.abs(x-sun)<5?gold:0x609497)}
    if(i===1){oval(39,40,15,4,dark);box(36,19,7,21,white);box(40,19,3,21,0xbd7e64);box(34,16,11,5,dark);box(37,17,5,3,gold);oval(39,15,4,3,red);box(36,27,7,4,red)}
    else {const x=20+rnd(19);line(x,32,x,45,dark);for(let j=0;j<10;j++)box(x+1,34+j,1+Math.floor(j*.8),1,white);box(x-5,45,15,2,dark)}
   }
   if(i===2)for(const [x,y] of [[22,26],[30,19],[38,24]]){
    box(x,y,9,19,0xb49e82);box(x+6,y,3,19,0x705660);for(let k=0;k<6;k++)box(x+4-k,y-6+k,2*k+1,1,red);box(x+3,y+4,2,4,gold)
   }
   for(let j=0;j<(i===3||i===4?12:5);j++){
    const x=j%2?8+rnd(12):44+rnd(11),y=30+rnd(16);
    line(x,y,x,56,dark,2);
    if(i===4){oval(x,y,6,7,0x5b7745);for(let k=0;k<20;k++)dot(x+rnd(10)-5,y+rnd(10)-5,0xffb1a3)}
    else for(let k=0;k<14;k++)box(x-Math.floor(k/3),y+k,1+2*Math.floor(k/3),1,0x14262d)
   }
  }else{
   const hair=[0x4c2930,0x201722,0x874834,0xe1be85][rnd(4)],face=[0xd28b64,0xa05e49,0xf1b886][rnd(3)];
   oval(31,53,22,14,red);oval(31,29,14,18,hair);oval(32,30,10,13,face);oval(36,30,6,11,0xb5664c);
   for(const x of [27,36]){box(x,28,4,1,dark);box(x+1,30,2,2,dark)}
   line(32,31,31,35,0x864334);box(30,38,6,1,red);
   for(const sign of [-1,1])line(31,51,31+sign*12,41,gold,2);
   if(i===6){oval(30,19,15,6,wood);box(16,21,32,3,dark);oval(32,41,8,4,hair)}
   else {for(let x=21;x<44;x+=5)line(x,21,x,13+rnd(5),gold,2);box(21,20,23,3,gold);oval(32,21,2,2,red)}
  }
  const art=b.slice();frame();for(let y=9;y<55;y++)for(let x=9;x<55;x++)dot(x,y,art[y*64+x]);
 }else if(g===6){
  if(i===3)for(let j=0;j<24;j++)ray(j*Math.PI/12,17,j%2?28:30,gold,2);
  const shift=rnd(19);
  for(let y=1;y<63;y++)for(let x=1;x<63;x++){
   const a=Math.abs(x-31.5),z=Math.abs(y-31.5),r=Math.hypot(a,z);
   const dist=[Math.max(a,z),r,Math.max(a,z,y<27?Math.hypot(a,y-27)+5:0),r+7,a+z,Math.max(a,z,y<18?Math.hypot(a-14,y-18)+14:0),r,Math.max(a,z,(a+z)*.72)][i];
   const m=30-dist,q=(x+y*.72+shift)%39;
   if(m>=0)dot(x,y,m<1?dark:m<2?gold:m<5?wood:m<6?gold:m<7?dark:q<4||q>35&&q<37?0xdaf4ee:y<21?0x98c5d1:y<42?0x77a1b8:0x536d88);
  }
  if(i===5)box(30,14,4,44,wood);
  if(i===6){oval(28,18,8,7,white);oval(31,16,7,6,0x98c5d1)}
 }else if(g===7){
  oval(31,35,22,27,dark);oval(31,35,20,25,wood);oval(31,35,18,23,0x482530);
  const fur=[0xb57645,0xdac69f,0x878995,0x654031,0xad6038,0x4e9383,0xc89e68,0x659ca1][i];
  if(i===7){
   for(let j=0;j<25;j++)line(46,32,60,20+j,red);
   oval(28,32,26,12,dark);oval(28,32,25,10,fur);oval(29,36,20,5,white);
   for(let j=0;j<48;j++)dot(19+rnd(27),25+rnd(9),blue);
   oval(11,30,3,3,gold);oval(11,30,2,2,dark)
  }else{
   for(const sign of [-1,1]){
    const X=x=>31+x*sign;
    if([0,4,5].includes(i)){
     line(X(7),26,X(24),i===4?21:12,gold,3);line(X(24),i===4?21:12,X(27),4,white,2);
     if(i!==4)for(let x=12;x<24;x+=6)line(X(x),32-x,X(x-3),rnd(6)+3,white,2)
    }
    if(i===1){oval(X(18),26,12,15,gold);oval(X(19),28,7,10,dark);oval(X(19),30,4,5,gold)}
    if(i===3)oval(X(13),21,7,7,fur);
    else for(let j=0;j<11;j++)line(X(18),i===2?9:19,X(6+j),29,fur);
   }
   oval(31,33,[13,15,15,17,17,14,16][i],17,fur);
   if(i===2||i===5)for(const sign of [-1,1])for(let j=0;j<4;j++){
    const x=31+sign*(16+j),y=26+j*5;
    for(let k=0;k<6;k++)line(31+sign*10,y+k,x,y+6,fur)
   }
   if(i===5)for(let j=0;j<4;j++)oval(31,18+j*4,3,2,gold);
   if(i===3)oval(31,40,12,10,0xa87047);
   for(let j=0;j<85;j++)dot(22+rnd(19),20+rnd(20),wood);
   for(const x of [23,39]){const r=i===6?7:i===3?3:4;oval(x,32,r,r,dark);oval(x,32,r-1,r-1,gold);oval(x,32,r-2,r-2,dark);dot(x-1,31,white)}
   if(i===6){for(let j=0;j<5;j++)box(27+j,37+j,9-j*2,1,gold)}
   else {oval(31,43,i===4?11:8,10,i===5?blue:0xe0b584);oval(31,44,6,4,dark);box(28,42,4,1,0x968183);line(31,47,31,50,dark)}
  }
  if(i===5){box(23,45,17,3,dark);for(const x of [24,28,34,38])line(x,45,x,49,white)}
  if(i===4){oval(31,45,10,5,0xbc785d);for(const x of [26,36])oval(x,45,2,1,dark);oval(31,49,3,3,gold);oval(31,49,2,2,dark)}
  box(22,54,19,5,gold);box(25,56,13,1,wood);
 }else{
  if(i===2){
   box(3,5,58,54,0xe5c38b);for(const y of [3,57])box(1,y,62,4,wood);
   for(let j=0;j<13;j++)oval(14+rnd(36),15+rnd(30),4+rnd(7),4+rnd(8),0x72834d);
   for(let y=8;y<57;y++)box(30+Math.sin(y*.21)*6,y,2,1,0x487686);
   for(let j=0;j<10;j++)box(13+rnd(36),14+rnd(33),3,3,red);
   line(9,13,17,13,dark);line(13,9,13,17,dark)
  }else if(i===5||i===7){
   box(3,7,58,3,wood);
   for(let x=9;x<58;x+=9){const h=24+rnd(30);line(x,10,x,h,gold);
    for(let y=15;y<h;y+=4)for(const sign of [-1,1]){line(x,y,x+sign*4,y+4,0x518358,2);dot(x,y+1,0xb7c768)}
    if(i===5)oval(x,h,3,5,x%2?red:0xa384bd)
   }
  }else if(i===4){
   oval(31,31,22,28,wood);oval(31,30,18,25,red);
   for(const x of [22,40]){oval(x,27,8,6,gold);oval(x,27,6,3,dark)}
   line(31,22,31,38,gold,2);oval(31,44,6,4,dark);for(let j=0;j<8;j++)box(17+4*j,16,2,2,white)
  }else{
   if(i===3)for(let j=0;j<24;j++)ray(j*Math.PI/12,16,j%2?24:30,j%2?wood:gold,2);
   const r=i===3?19:29;
   oval(31,31,r,r,dark);oval(31,31,r-1,r-1,wood);oval(31,31,r-4,r-4,gold);oval(31,31,r-6,r-6,i===6?white:i===3?0xdd833b:blue);
   if(i===0){const a=mark(v.crest);a.forEach((p,k)=>{if(p)dot(15+k%33,15+(k/33|0),gold)})}
   if(i===1)for(let j=0;j<16;j++){const a=j*Math.PI/8;ray(a,3,j%2?13:21,j%2?white:gold,2)}
   if(i===3){for(const x of [24,38])oval(x,29,2,2,dark);box(26,37,11,2,red)}
   if(i===6){for(let j=0;j<12;j++)ray(j*Math.PI/6,18,20,dark,2);const time=v.minutes??(rnd(12)*60+rnd(60));ray(time*Math.PI/360,0,14,dark,2);ray(time*Math.PI/30,0,18,red)}
  }
 }
 for(let k=0;k<b.length;k++){
  const c=b[k];if(c===undefined)continue;
  const x=k%64,y=k>>6;
  if(rnd(400)<(weather.cracks||0))continue;
  let m=.91+rnd(17)/100-(weather.char||0)*.11-(weather.dirt||0)*.04+(weather.finish||0)*.015;
  if(skin)m*=.81+skin[((y%32)*32+x%32)*4]/680;
  if(weather.wear&&rnd(80)<weather.wear)m*=1.45;
  for(const j of [0,1,128,129])out.set([(c>>16)*m,((c>>8)&255)*m,(c&255)*m,255],4*(y*256+x*2+j))
 }
 return out;
}
