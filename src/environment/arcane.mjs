// MD37 • Arcane props. The atlas uses nearest-neighbour expansion.
export const finishes=['Amethyst','Azure','Jade','Ruby','Moonstone','Amber','Obsidian','Turquoise'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names='Oracle orb|Spell codex|Rune tablet|Binding chalk|Witch knot|Mana vial|Sigil die|Seer mirror|Star compass|Lunar dial|Sun disc|Comet shard|Astral globe|Eclipse lens|Hourglass|Sky chart|Rift prism|Void egg|Ember cage|Fey seed|Planar eye|Echo shell|Dream key|Crown of thorns'.split('|');
const dims=[[21,24],[24,20],[18,23],[21,13],[19,19],[13,17],[16,16],[18,23],[22,23],[21,21],[21,21],[19,22],[22,23],[22,17],[16,22],[19,16],[18,24],[17,21],[19,23],[17,21],[21,17],[21,18],[15,23],[23,16]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='aether'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const aura=({0:[.67,.32,1],2:[.19,.9,1],5:[.3,.55,1],8:[1,.82,.4],12:[.35,.95,.8],16:[.92,.3,1],18:[1,.36,.15],20:[.55,1,.36]})[n],states=aura?['Dormant','Awake']:undefined;
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Rune study','Astral instruments','Planar curios'][n>>3],tableware:true,arcane:true,aura,states,mode:'billboard',w,h,r:w*.44,material:'masonry',kg:+((n>=8&&n<16?.6:.48)*scale**3).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,6,1,4,2,1,3,7,5,4,5,7,2,6,5,1,0,6,3,2,2,4,5,3][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0x9756d6,0x4188ce,0x51bd87,0xcf435c,0xc7bcff,0xe9a13b,0x544672,0x38c4ca][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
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
 const glow=open?d.aura.reduce((x,y)=>x*256+Math.round(y*255),0):b;
 const star=(x,y,r,c)=>{line(x-r,y,x+r,y,c);line(x,y-r,x,y+r,c);p(x,y,white)};
 const base=()=>{panel(7,24,18,5,wood);box(11,22,10,3,gold)};
 function crystal(x,y,w,h,c){
  for(let j=-h;j<=h;j++){
   let r=Math.round(w*(1-Math.abs(j)/h));
   line(x-r,y+j,x+r,y+j,ink);if(r>0){line(x-r+1,y+j,x,y+j,c,1.3);line(x,y+j,x+r-1,y+j,c,.74)}
  }line(x,y-h+3,x,y+2,white)
 }
 const spokes=(m,r,c)=>{for(let j=0;j<m;j++){let a=j*6.283185/m;line(15,15,15+Math.round(r*Math.sin(a)),15+Math.round(r*Math.cos(a)),c)}};
 switch(n){
 case 0:base();orb(15,13,10,10,glow);star(13,11,3,white);oval(19,17,2,1,glow,1.5);break;
 case 1:panel(4,6,24,21,b);box(6,22,20,3,white);box(8,7,2,15,wood);ring(17,14,6,6,gold);gem(17,14,red);break;
 case 2:panel(6,3,19,26,b,.8);panel(8,5,15,22,ink);rod(14,7,14,24,glow,2);for(let s of [-1,1]){line(15,8,15+s*5,13,glow);line(15,18,15+s*5,13,glow);line(15,23,15+s*4,19,glow)}break;
 case 3:for(let j=0;j<3;j++){rod(3+j*6,22,11+j*6,9,j===1?gold:b,5);oval(5+j*6,22,2,1,white)}break;
 case 4:for(let j=0;j<5;j++){let a=j*2.513-1.57;rod(Math.round(15+12*Math.cos(a)),Math.round(16+12*Math.sin(a)),Math.round(15+12*Math.cos(a+2.513)),Math.round(16+12*Math.sin(a+2.513)),b,2)}gem(15,16,gold);break;
 case 5:orb(15,19,9,10,glow);panel(11,5,9,9,b);box(10,8,11,2,gold);box(13,3,5,4,wood);star(16,20,3,white);break;
 case 6:panel(5,5,22,22,b);for(let j of [10,20])for(let k of [10,20])oval(j,k,2,2,gold);gem(15,15,white);break;
 case 7:base();orb(15,13,9,12,wood);oval(15,13,7,10,b);line(10,15,18,6,white);line(13,17,19,10,white);break;
 case 8:ring(15,15,12,12,wood);spokes(8,13,glow);crystal(15,15,4,13,glow);gem(15,15,white);break;
 case 9:oval(14,15,11,12,b);oval(19,11,9,10,null);star(20,13,4,gold);gem(10,21,wood);break;
 case 10:spokes(16,14,gold);orb(15,15,9,9,b);gem(15,15,white);break;
 case 11:for(let j=0;j<4;j++)line(6+j*3,19,15+j*4,4+j,b);crystal(11,19,8,10,b);break;
 case 12:base();orb(15,14,10,10,glow);for(let j=-9;j<=9;j++){p(15+j,16+Math.round(j/3),white);p(15+Math.round(j/3),14+j,gold)}star(19,10,2,white);break;
 case 13:ring(15,15,14,8,gold);orb(15,15,8,8,b);oval(17,14,6,6,ink);star(8,13,2,white);break;
 case 14:for(let j=0;j<19;j++){const w=Math.abs(9-j)*.68;line(15-w,6+j,15+w,6+j,j>12||j<5?b:steel)}for(let x of [6,23])rod(x,6,x,25,wood,2);for(let y of [3,24])panel(4,y,24,5,wood);break;
 case 15:panel(3,5,26,22,b);for(let [x,y,X,Y] of [[7,19,13,10],[13,10,18,20],[18,20,24,12]]){line(x,y,X,Y,steel);star(x,y,2,gold);star(X,Y,2,gold)}break;
 case 16:crystal(15,15,9,14,glow);for(let x of [4,26])crystal(x,18,3,7,b);break;
 case 17:base();orb(15,14,9,12,b);for(let j=0;j<5;j++)star(10+j*2,9+j%3*4,1,white);break;
 case 18:base();ring(15,15,10,12,wood);crystal(15,15,6,10,glow);for(let x of [9,21])rod(x,6,x,24,gold,2);break;
 case 19:orb(15,20,7,8,wood);rod(15,8,15,18,b,2);oval(10,9,6,3,b);oval(20,5,5,3,green);star(14,21,2,gold);break;
 case 20:for(let j=-12;j<=12;j++){const h=7-Math.round(j*j/21);line(15+j,15-h,15+j,15+h,white)}orb(15,15,7,7,glow);oval(15,15,2,5,ink);p(13,13,white);break;
 case 21:for(let j=0;j<6;j++)orb(6+3*j,21-j,4,3+j,b);ring(20,16,7,7,wood);gem(20,16,blue);break;
 case 22:rod(14,12,14,28,b,3);box(17,21,6,3,b);box(17,26,4,3,b);ring(15,9,7,7,b);gem(15,9,wood);break;
 case 23:for(let j=0;j<5;j++)crystal(5+5*j,15,4,10-Math.abs(j-2)*2,b);panel(3,18,25,6,wood);gem(15,20,gold)
 }
 if(open){for(let [x,y] of [[4,5],[26,7],[5,25],[27,24]])star(x,y,2,glow);star(17,13,3,white)}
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
