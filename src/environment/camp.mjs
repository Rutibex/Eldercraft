// MD36 • Camp props. The atlas uses nearest-neighbour expansion.
export const finishes=['Ash','Slate','Lichen','Brick','Limestone','Ochre','Basalt','Verdigris'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names='Bedroll|Trail pack|Bound blanket|Tent pegs|Hemp coil|Tinder pouch|Rain cape|Field journal|Kindling|Water skin|Iron kettle|Bread basket|Skewered fish|Spice box|Camp pot|Enamel cup|Trade bale|Wicker hamper|Folding stool|Caravan pennant|Route chart|Tool satchel|Canvas bundle|Pack saddle'.split('|');
const dims=[[27,13],[26,17],[18,18],[18,10],[23,19],[22,14],[26,17],[29,11],[28,14],[13,22],[20,19],[22,21],[22,14],[24,20],[23,23],[25,20],[17,22],[16,20],[19,19],[17,16],[22,23],[23,23],[17,19],[18,22]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='kit'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({2:['Bound','Unrolled'],5:['Closed','Open'],7:['Closed','Open'],11:['Full','Empty'],13:['Closed','Open'],16:['Bound','Loose'],19:['Raised','Lowered'],20:['Map','Reverse']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Trail gear','Camp kitchen','Caravan goods'][n>>3],tableware:true,camp:true,states,mode:'billboard',w,h,r:w*.44,material:'oak',kg:+((n>=8&&n<16?.6:.48)*scale**3).toFixed(3)})]
}))));
export function defaults(d){return {finish:[5,4,5,3,5,6,5,4,3,2,1,4,2,7,2,5,5,4,6,1,7,5,2,3][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0x795340,0x788798,0x68754e,0xad5741,0xc4ae8d,0xab8048,0x686373,0x488878][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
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
 const strap=(x,y,h)=>{box(x,y,3,h,wood,.6);line(x+1,y,x+1,y+h-1,wood);box(x,y+4,3,2,gold)};
 const pack=(x,y,w,h)=>{panel(x,y,w,h,b);panel(x-1,y-1,w+2,6,wood);strap(14,y,h)};
 switch(n){
 case 0:panel(3,11,24,11,b);orb(25,16,5,6,b);oval(25,16,2,3,ink);p(25,16,white);strap(8,11,11);strap(18,11,11);break;
 case 1:ring(16,10,6,6,wood);panel(3,14,26,10,wood);pack(7,8,18,18);panel(10,18,12,7,b);break;
 case 2:if(open){panel(3,7,26,18,b);for(let x of [6,9,22,25])box(x,8,2,16,white)}else{for(let j=0;j<3;j++)panel(5+j%2,17-5*j,21,7,j===1?red:b);strap(13,7,16)}break;
 case 3:for(let j=0;j<4;j++){rod(4+j*4,22,12+j*4,10,wood,3);box(10+j*4,9,5,3,steel)}line(10,16,23,16,white);break;
 case 4:for(let j=0;j<4;j++)ring(15,19-2*j,11,7,b);rod(21,16,26,25,b,3);break;
 case 5:orb(15,19,9,9,b);oval(15,10,7,3,wood);if(open){oval(15,10,5,2,ink);rod(12,10,10,4,white,3)}else{box(10,7,11,4,b);line(9,12,21,12,gold)}break;
 case 6:orb(16,10,6,7,b);oval(16,11,4,4,ink);for(let j=0;j<15;j++)line(11-j/3,13+j,20+j/3,13+j,b,.65+j%4*.11);gem(16,15,gold);break;
 case 7:if(open){panel(2,8,28,16,white);for(let j=0;j<4;j++)for(let x of [5,18])box(x,11+3*j,9,1,b);box(15,9,2,14,wood)}else{panel(7,5,18,22,b);box(9,6,3,20,wood);gem(17,14,gold)}break;
 case 8:for(let j=0;j<5;j++){rod(3+4*j,22,11+4*j,10,b,4);oval(4+4*j,22,2,2,wood)}line(6,16,25,16,white);break;
 case 9:ring(15,14,9,11,wood);orb(15,19,7,9,b);box(13,7,5,7,b);box(12,7,7,2,wood);break;
 case 10:ring(16,12,8,9,ink);rod(8,18,2,11,b,4);orb(17,19,10,8,b);panel(10,10,14,4,steel);box(15,8,4,2,ink);break;
 case 11:ring(16,15,10,11,wood);if(!open)for(let x of [9,16,23]){orb(x,15,5,7,gold);line(x-2,15,x+1,11,white)}panel(4,16,24,11,b);for(let j=0;j<4;j++)line(6,18+j*2,25,18+j*2,wood);break;
 case 12:for(let j of [0,8]){rod(2,14+j,27,10+j,wood,2);orb(15,12+j,9,4,b);p(20,11+j,ink);line(6,12+j,3,9+j,red);line(6,12+j,3,15+j,red)}break;
 case 13:if(open){panel(5,4,22,11,b);for(let j=0;j<3;j++)orb(9+7*j,14,4,5,colors[j])}else panel(3,9,26,7,wood);panel(4,15,24,10,b);box(14,15,4,5,gold);break;
 case 14:ring(16,13,12,10,steel);orb(16,18,11,10,b);oval(16,12,12,4,steel);oval(16,12,10,3,ink);break;
 case 15:ring(23,16,6,6,steel);panel(6,9,16,16,b);oval(14,10,9,3,white);oval(14,10,7,2,ink);break;
 case 16:panel(5,6,22,21,b);for(let j=0;j<4;j++)box(6,9+j*4,19,2,wood);if(!open){strap(9,6,21);strap(20,6,21)}break;
 case 17:panel(6,9,20,17,b);for(let j=0;j<5;j++)for(let k=0;k<4;k++)box(7+k*4+j%2,11+3*j,3,2,wood);panel(4,6,24,6,b);break;
 case 18:rod(6,12,23,26,wood,4);rod(22,12,5,26,wood,4);panel(3,7,26,7,b);box(15,18,3,3,gold);break;
 case 19:rod(6,3,6,28,wood,3);for(let j=0;j<14;j++)line(9,5+j,27-Math.min(j,13-j),5+j,open?red:b);gem(15,11,gold);break;
 case 20:panel(4,4,24,24,b);if(!open){for(let j=0;j<13;j++)p(9+j,15+4*Math.sin(j*.5),white);gem(20,12,red)}box(3,4,26,3,wood);box(3,25,26,3,wood);break;
 case 21:ring(16,14,11,10,wood);pack(6,14,20,13);break;
 case 22:for(let j=0;j<3;j++)orb(8+7*j,16,5,11,j===1?wood:b);box(5,14,22,4,red);break;
 case 23:ring(16,21,8,8,steel);panel(5,10,22,10,b);panel(4,5,6,11,wood);panel(22,5,6,11,wood);strap(14,12,11)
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
