// MD40 • Botany props. The atlas uses nearest-neighbour expansion.
export const finishes=['Fern','Sage','Emerald','Vermilion','Lilac','Ochre','Chestnut','Teal'];
export const bands=['Terracotta','Sandstone','Copper','Porcelain','Indigo'];
const names='Maidenhair fern|Scarlet rose|Sun poppies|Potted aloe|Berry shrub|Barrel cactus|Dwarf pine|Trailing ivy|Mooncaps|Fly agaric|Shelf fungus|Ink caps|Ember bells|Puffballs|Coral fungus|Ghost morels|Pine cones|Moss stone|Clover patch|Twisted roots|Wild reeds|Driftwood|Quartz cluster|Bird nest'.split('|');
const dims=[[22,24],[19,24],[19,23],[20,21],[22,22],[17,22],[21,24],[22,19],[19,19],[21,20],[21,15],[18,22],[20,19],[18,14],[19,21],[18,22],[17,14],[21,13],[20,14],[23,13],[15,23],[23,14],[19,18],[21,13]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='sprig'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const crop=({1:'MX-I019',2:'MX-I025',3:'MX-I030',4:'MX-I016',18:'MX-I018'})[n],aura=({8:[.28,.91,1],12:[1,.44,.12],15:[.67,.49,1]})[n],states=aura?['Dark','Glowing']:crop?['Ready','Picked']:undefined;
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Potted greens','Fungal colony','Forest finds'][n>>3],tableware:true,botany:true,crop,aura,states,mode:'billboard',w,h,r:w*.44,material:n<8?'masonry':'grass',kg:+((n>=8&&n<16?.6:.48)*scale**3).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,2,1,2,0,2,2,0,7,3,5,6,3,1,4,4,6,0,2,6,1,6,7,6][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0x81ad45,0x9fb76f,0x409066,0xcf4937,0xb980cf,0xe6ae46,0x995636,0x459795][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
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
 const glow=open&&d.aura?d.aura.reduce((x,y)=>x*256+Math.round(y*255),0):b;
 const leaf=(x,y,u,v,c=b)=>{for(let j=0;j<10;j++){let t=j/10,r=Math.round(2*Math.sin(t*Math.PI));oval(Math.round(x+t*(u-x)),Math.round(y+t*(v-y)),r,1,c,.65+.06*j)}line(x,y,u,v,c,1.32)};
 const pot=()=>{for(let j=0;j<9;j++)line(8+j*.3,21+j,23-j*.3,21+j,wood,j===2?1.48:.85);panel(6,19,20,5,wood);line(10,25,21,25,gold)};
 const cap=(x,y,r,h,c)=>{rod(x-1,y,x-1,y+h,white,3);oval(x,y,r,2,wood);for(let j=0;j<r;j++){let w=Math.round(Math.sqrt(r*r-j*j));line(x-w,y-j,x+w,y-j,c,.8+.09*j)}p(x-2,y-2,white)};
 if(n<8)pot();
 switch(n){
 case 0:for(let j=-3;j<=3;j++){let x=15+j*4,y=3+Math.abs(j)*3;line(15,20,x,y,b);for(let k=0;k<5;k++){let u=x+(15-x)*k/6,v=y+(20-y)*k/6;line(u-2,v-1,u+2,v+1,b,1.25-k*.11)}}break;
 case 1:case 2:for(let j=-1;j<=1;j++){
  const x=15+j*8,y=5+Math.abs(j)*4;
  line(15,20,x,y,b);leaf(15,18,x+j*3,14,b);
  if(!open){const c=n===1?red:gold;oval(x,y,4,3,c);oval(x,y,2,4,c);oval(x,y,2,1,n===1?gold:ink);p(x-2,y-2,white)}
 }break;
 case 3:for(let j=-3;j<=3;j++)if(!open||Math.abs(j)>1)leaf(15,20,15+j*4,2+Math.abs(j)*3);break;
 case 4:for(let j=0;j<6;j++){let x=8+j%3*7,y=9+Math.floor(j/3)*6;oval(x,y,6,5,b,.75+j%3*.15);if(!open)oval(x,y,2,2,red)}break;
 case 5:orb(15,12,8,10,b);for(let j=-1;j<=1;j++)for(let k=0;k<4;k++)p(15+j*4,6+k*4,white);gem(18,4,red);break;
 case 6:rod(14,9,14,21,wood,4);for(let k=0;k<3;k++)for(let j=0;j<7;j++)line(15-j-k*2,2+k*4+j,15+j+k*2,2+k*4+j,b,1.25-.07*j);break;
 case 7:for(let j=-2;j<=2;j++){let x=15+5*j;line(15,18,x,11,b);for(let k=0;k<3+Math.abs(j);k++)leaf(x,10+4*k,x+(k%2?4:-4),14+4*k)}break;
 case 8:cap(15,12,8,15,glow);cap(5,20,4,7,glow);cap(25,18,5,9,glow);line(11,10,15,7,white);break;
 case 12:for(let j=-1;j<=1;j++){let x=15+j*8,y=5+Math.abs(j)*6;rod(x-1,y+6,x-1,27,white,3);for(let k=0;k<9;k++)line(x-1-k*.43,y+k,x+1+k*.43,y+k,glow,.74+.07*k);line(x-4,y+9,x+4,y+9,gold)}break;
 case 9:cap(12,13,9,14,glow);cap(23,19,6,8,glow);for(let x of [7,11,15,20,25])oval(x,x<17?9+x%3:16,1,1,white);break;
 case 10:rod(13,4,13,27,wood,6);for(let j=0;j<4;j++){oval(j%2?20:10,9+j*5,8,3,white);oval(j%2?20:10,8+j*5,8,2,b,.6+j*.12)}break;
 case 11:case 15:for(let j=-1;j<=1;j++){let x=15+j*8,y=9+Math.abs(j)*5;rod(x-1,y,x-1,27,white,3);orb(x,y,5,8,glow);for(let k=0;k<4;k++)line(x-2,y-4+k*3,x+2,y-3+k*3,n===15?white:ink)}break;
 case 13:for(let x of [14,22,8]){orb(x,x===14?12:20,7,7,b);p(x,8,white);p(x-2,18,white)}break;
 case 14:for(let j=-2;j<=2;j++){let x=15+5*j,y=9+Math.abs(j)*3;rod(14,27,x,y,b,3);rod(x,y,x-2,y-7,b,2);rod(x,y,x+3,y-4,b,2)}break;
 case 16:for(let x of [10,21]){orb(x,16,6,10,b);for(let k=0;k<5;k++)line(x-3,10+k*3,x+3,12+k*3,gold,.7)}break;
 case 17:orb(15,18,13,9,steel);for(let j=0;j<7;j++)oval(5+j*3,13+j%3,4,3,b,.7+j%3*.22);break;
 case 18:oval(15,23,13,3,b,.52);for(let j=-1;j<=1;j++){let x=15+j*8;line(x,23,x,13,b);if(!open)for(let k of [-1,0,1])oval(x+k*3,k?14:10,3,3,b,1+j*.17)}break;
 case 19:case 21:rod(9,22,20,7,b,5);for(let j=-1;j<=1;j++)rod(14,16,14+j*12,n===19?26:8+j*5,b,3);break;
 case 20:for(let j=-2;j<=2;j++){leaf(15,27,15+j*5,6+Math.abs(j)*4);oval(15+j*5,6+Math.abs(j)*4,1,4,wood)}break;
 case 22:for(let j=-1;j<=1;j++){let x=15+j*7;for(let k=0;k<20-Math.abs(j)*5;k++)line(x-3,26-k,x+3,26-k,b,k%2?.91:1);gem(x,7+Math.abs(j)*5,white);line(x-2,9+Math.abs(j)*5,x-2,22,white)}break;
 case 23:orb(15,19,13,7,b);for(let x of [9,16,22])orb(x,14,4,5,steel);for(let j=0;j<5;j++)line(4+j,17+j,25-j,21-j,wood,1.3)
 }
 if(d.aura&&open)for(let x of [4,26]){line(x,4,x,8,glow);line(x-2,6,x+2,6,glow);p(x,6,white)}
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
