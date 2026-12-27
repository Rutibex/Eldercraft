// MD38 • Charnel props. The atlas uses nearest-neighbour expansion.
export const finishes=['Ivory','Chalk','Moss','Rust','Ash','Ochre','Charcoal','Verdigris'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names='Weathered skull|Crossbones|Jaw fragment|Femur|Rib cage|Vertebrae|Finger bones|Split cranium|Ram skull|Stag antlers|Raven skull|Serpent spine|Boar tusks|Dragon skull|Claw cluster|Fish skeleton|Skull lantern|Grave bell|Death mask|Tooth necklace|Soul jar|Shrouded bundle|Mourning locket|Widow candle'.split('|');
const dims=[[18,20],[25,19],[18,14],[27,11],[22,23],[12,16],[17,17],[18,16],[24,22],[28,22],[21,13],[23,19],[19,18],[26,21],[17,17],[23,13],[18,22],[14,17],[17,21],[21,21],[15,19],[25,14],[13,16],[13,20]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='ossis'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const aura=({16:[.48,1,.62],20:[.6,.46,1],23:[1,.53,.17]})[n],states=aura?['Dark','Lit']:({0:['Front','Reverse'],1:['Crossed','Stacked'],8:['Front','Reverse'],18:['Front','Reverse'],22:['Closed','Open']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Bone scatter','Beast remains','Grave charms'][n>>3],tableware:true,charnel:true,aura,states,mode:'billboard',w,h,r:w*.44,material:'masonry',kg:+((n>=8&&n<16?.6:.48)*scale**3).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,1,4,0,1,0,4,2,0,5,1,0,1,2,0,4,4,5,5,0,6,4,7,6][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0xe0c18f,0xeee1c7,0xa29d6c,0xaf5543,0xb2a399,0xc29254,0x645666,0x469181][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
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
 const glow=open&&d.aura?d.aura.reduce((x,y)=>x*256+Math.round(y*255),0):ink;
 function skull(x,y,r,reverse=false){
  panel(x-r+3,y+2,2*r-5,r,b);
  orb(x,y,r,r-1,b);
  if(!reverse){
   for(let l of [-1,1])oval(x+l*Math.floor(r*.45),y+1,Math.floor(r*.28),2,glow);
   line(x,y+3,x-1,y+5,ink);p(x+1,y+5,ink);
   for(let j=-3;j<=3;j+=2)line(x+j,y+r-1,x+j,y+r+1,ink)
  }else{line(x,y-r+2,x+2,y,wood);line(x+2,y,x-1,y+3,wood)}
 }
 function bone(x,y,X,Y){
  rod(x-1,y,X-1,Y,b,4);
  for(let [u,v] of [[x,y],[X,Y]])for(let j of [-2,2])orb(u,v+j,3,3,b)
 }
 const horn=(l,x,y)=>{for(let j=0;j<10;j++)oval(x+l*(j*.85),y-j*j*.11,Math.max(1,3-j*.26),2,b,.85+.03*j)};
 switch(n){
 case 0:skull(15,14,11,open);break;
 case 1:bone(6,9,25,open?9:23);bone(6,23,25,open?23:9);break;
 case 2:for(let l of [-1,1])rod(14,23,14+l*10,8,b,4);for(let j=-3;j<=3;j++)box(15+j*2,16-Math.abs(j)*2,2,6,white);break;
 case 3:bone(5,21,26,11);break;
 case 4:rod(14,3,14,28,b,4);for(let j=0;j<5;j++)for(let l of [-1,1]){let x=15+l*(12-j);rod(15,5+j*4,x,8+j*4,b,2);line(x,8+j*4,x-l*4,11+j*4,b)}break;
 case 5:for(let j=0;j<4;j++){panel(10,20-j*5,12,7,b);line(7,22-j*5,24,22-j*5,b);box(14,21-j*5,4,2,ink)}break;
 case 6:for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)rod(14+j*(1+k),22-6*k,14+j*(2+k),18-6*k+Math.abs(j),b,3);orb(15,25,6,4,b);break;
 case 7:skull(15,15,9);for(let j=0;j<8;j++)box(14+j%3,6+j,3,1,null);break;
 case 8:for(let l of [-1,1])ring(15+l*8,13,7,9,wood);skull(15,14,8,open);panel(12,19,7,9,b);if(!open)box(14,24,3,2,ink);break;
 case 9:for(let l of [-1,1]){rod(14,26,14+l*12,7,b,3);for(let j=1;j<=3;j++)rod(14+l*j*3,26-j*5,13+l*j*3,17-j*5,b,2)}break;
 case 10:for(let j=0;j<8;j++)line(12,12+j,29-j,21,b);orb(10,14,8,8,b);oval(11,14,4,4,ink);break;
 case 11:for(let j=0;j<15;j++){let x=15+8*Math.sin(j*.46);line(x-4,j*1.6+4,x+4,j*1.6+4,b);oval(x,4+j*1.6,2,1,b,j%2?.72:1)}break;
 case 12:for(let l of [-1,1])horn(l,15+l*3,22);panel(9,22,13,5,wood);break;
 case 13:for(let l of [-1,1])horn(l,15+l*5,14);skull(15,15,9);panel(10,20,11,7,b);for(let x of [10,19])box(x,24,2,5,white);box(14,22,3,2,ink);break;
 case 14:for(let j=0;j<3;j++)for(let k=0;k<12;k++)oval(6+j*8+Math.sin(k*.3)*3,6+k*1.55,Math.max(1,3-k*.23),2,b);break;
 case 15:line(2,16,27,16,b);for(let j=0;j<6;j++)for(let l of [-1,1])line(8+j*2,16,4+j*2,16+l*6,b);orb(23,16,6,6,b);oval(24,15,2,2,ink);break;
 case 16:ring(15,8,6,6,gold);skull(15,17,9);panel(6,26,19,4,wood);box(6,8,19,3,gold);break;
 case 17:ring(15,7,5,5,b);orb(15,23,4,5,wood);orb(15,17,9,10,b);panel(4,20,23,5,b);break;
 case 18:orb(15,15,10,13,b);if(!open){for(let l of [-1,1])oval(15+l*4,13,3,2,ink);line(12,22,18,22,ink);gem(15,7,red)}else ring(15,15,8,11,wood);break;
 case 19:ring(15,13,11,10,wood);for(let j=-3;j<=3;j++)rod(14+j*3,21-j*j*.6,14+j*4,28-j*j*.7,b,2);break;
 case 20:orb(15,18,10,11,b);skull(15,17,6);panel(8,4,15,6,wood);box(11,2,9,3,gold);break;
 case 21:orb(16,17,13,7,b);for(let x of [7,13,19,23])rod(x,11,x+2,22,wood,2);break;
 case 22:ring(15,7,4,5,gold);orb(open?21:15,17,8,10,b);if(open){orb(9,17,7,9,gold);skull(9,16,6)}else gem(15,17,red);break;
 case 23:panel(9,12,13,15,b);panel(5,25,21,4,wood);line(15,9,15,12,ink);if(open){oval(15,7,3,5,glow);oval(15,8,1,3,white)}break
 }
 if(open&&d.aura)for(let x of [4,26]){line(x,6,x,10,glow);line(x-2,8,x+2,8,glow);p(x,8,white)}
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
