// MD35 • Ruin props. The atlas uses nearest-neighbour expansion.
export const finishes=['Ash','Slate','Lichen','Brick','Limestone','Ochre','Basalt','Verdigris'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Loose flagstones','Tumbled bricks','Cracked keystone','Stone chips','Broken capital','Roof tiles','Mossy blocks','Lintel fragment','Charred boards','Split post','Burnt stool','Broken shutter','Splinter heap','Scorched crate','Collapsed wheel','Rafter joint','Statue head','Broken urn','Carved rosette','Mosaic shard','Inscription slab','Ivy arch stone','Cracked mask','Sunken idol'];
const dims=[[27,13],[26,17],[18,18],[18,10],[23,19],[22,14],[26,17],[29,11],[28,14],[13,22],[20,19],[22,21],[22,14],[24,20],[23,23],[25,20],[17,22],[16,20],[19,19],[17,16],[22,23],[23,23],[17,19],[18,22]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='debris'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const states=({2:['Face up','Reverse'],5:['Stacked','Scattered'],7:['Front','Reverse'],11:['Upright','Fallen'],13:['Closed','Open'],16:['Front','Reverse'],19:['Front','Reverse'],20:['Front','Reverse']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Masonry fall','Burnt remains','Lost sanctuary'][n>>3],tableware:true,ruin:true,states,mode:'billboard',w,h,r:w*.44,material:n>=8&&n<16?'oak':'masonry',kg:+((n>=8&&n<16?.6:3.3)*scale**3).toFixed(3)})]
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
 const moss=dye('secondary',0x759049);
 function stone(x,y,w,h,c=b){
  for(let j=0;j<h;j++){
   let m=Math.max(0,2-j,j-h+3),l=x+m,r=x+w-1-m;
   line(l,y+j,r,y+j,ink);
   if(j&&j<h-1){line(l+1,y+j,r-1,y+j,c,j<3?1.32:j>=h-3?.61:.95);p(r-2,y+j,c,.7)}
  }
 }
 function split(x,y,h){let a=x;for(let j=0;j<h;j++){a+=[1,0,1,-1,-1,-1,0,1][j%8];p(a,y+j,ink);p(a+1,y+j,b,1.32)}}
 function ivy(x,y,k){for(let j=0;j<k;j++){const u=x+Math.round(2*Math.sin(j));oval(u,y+j*2,2,1,moss,.62);p(u-1,y+j*2,moss,1.4)}}
 function dust(){for(let k=0;k<10;k++)oval(2+k*3,26+(k*13%5),1+k%2,1,b,.6+k%3*.2)}
 function beam(x,y,X,Y,w){rod(x,y,X,Y,ink,w+2);rod(x+1,y-1,X+1,Y-1,b,w);line(x+2,y-2,X+2,Y-2,wood);for(let j=0;j<w;j++)line(X+1+j,Y-1,X+1+j,Y-(j*5%4)-1,b)}
 if(n===0){stone(1,17,20,9);stone(11,21,20,8);stone(7,10,17,9);split(15,11,7)}
 if(n===1){for(let j=0;j<2;j++)for(let k=0;k<2;k++)stone(1+k*15,20-j*8,15,9,j?wood:b);stone(9,5,15,8)}
 if(n===2){for(let j=0;j<24;j++){let x=3+Math.floor(j/4);line(x,4+j,31-x,4+j,b,j<3?1.35:j>20?.7:1)}if(open)split(15,4,20);else{ring(16,13,6,6,wood);gem(16,13,wood)}}
 if(n===3){dust();for(let j=0;j<7;j++)stone(1+j*3,14+j*7%9,7+j%4,6+j%5)}
 if(n===4){stone(7,13,18,15);for(let x of [10,15,20])box(x,15,2,11,b,.67);stone(2,9,28,8);stone(1,4,25,7);split(16,4,11);ivy(5,6,5)}
 if(n===5){for(let j=0;j<4;j++){let x=open?1+(j%2)*15:4+j*2,y=open?5+(j>>1)*12:18-j*4;stone(x,y,open?14:18,12);line(x+4,y+2,x+4,y+9,b,.65)}}
 if(n===6){stone(1,17,20,11);stone(16,18,15,12);stone(7,7,19,13);for(let j=0;j<5;j++)ivy(9+j*3,9,j%3+2);ivy(4,18,5)}
 if(n===7){stone(1,9,30,15);if(open)split(11,10,12);else for(let x of [6,13,20]){line(x,18,x+3,13,wood);line(x+3,13,x+6,18,wood)}}
 if(n===8||n===12){dust();for(let j=0;j<5;j++)beam(1+j*4,25,24-j*5,10+(j*7)%9,n===8?5:2)}
 if(n===9){dust();beam(9,26,7,8,6);beam(15,26,16,4,6);box(9,17,14,3,ink);p(14,18,steel)}
 if(n===10){beam(4,27,7,11,4);beam(23,21,18,11,4);panel(2,8,27,8,b);split(15,8,7);dust()}
 if(n===11){for(let j=0;j<5;j++){if(j===3)continue;panel(open?3:4+5*j,open?4+j*5:4,open?25:6,open?6:24,b)}line(5,6,26,25,ink);line(5,7,26,26,wood)}
 if(n===13){panel(3,12,26,17,b);if(open){box(5,14,21,11,ink);beam(4,10,17,5,6)}else{panel(2,6,28,9,wood);split(14,6,8)}for(let x of [6,22])box(x,14,3,13,wood)}
 if(n===14){for(let j=0;j<8;j++)line(16,16,16+13*Math.cos(j*.785),16+13*Math.sin(j*.785),b);ring(16,16,15,15,wood);box(19,0,13,12,null);orb(16,16,5,5,b)}
 if(n===15){beam(3,28,6,3,6);beam(21,25,17,3,5);panel(1,9,30,6,b);box(8,10,2,2,steel);box(20,10,2,2,steel);dust()}
 if(n===16||n===22){stone(6,3,20,22);stone(10,20,12,9);for(let x of [8,18])box(x,12,6,3,open?b:ink);if(!open){box(14,12,4,8,b,1.3);line(12,22,19,22,ink)}split(15,4,8);if(n===22){for(let j=0;j<5;j++)gem(5+j*5,6,wood)}else ivy(7,6,4)}
 if(n===17){orb(15,18,12,12,b);panel(7,5,17,9,b);box(8,20,16,2,wood);box(15,3,12,10,null);split(14,12,14);stone(22,22,9,7)}
 if(n===18){ring(16,16,15,15,b);for(let j=0;j<8;j++)gem(16+Math.round(8*Math.cos(j*.785)),16+Math.round(8*Math.sin(j*.785)),b);orb(16,16,5,5,wood);box(1,1,8,12,null)}
 if(n===19){for(let j=0;j<5;j++)for(let k=0;k<5-j*.6;k++)panel(2+k*5,4+j*5,6,6,open?b:[b,wood,steel][(j+k)%3]);split(8,6,13)}
 if(n===20){stone(4,3,24,27);if(!open)for(let j=0;j<5;j++)line(8,9+j*3,23-j%3*3,9+j*3,ink);split(14,4,23);ivy(24,5,6)}
 if(n===21){for(let j=0;j<5;j++)stone(2+j*5,5+Math.abs(j-2)*5,8,12);for(let j=0;j<5;j++)ivy(5+j*5,6+Math.abs(j-2)*5,3+j%3)}
 if(n===23){stone(1,23,30,7);stone(7,12,18,14);orb(16,9,7,7,b);box(11,8,10,2,ink);gem(16,18,wood);ivy(21,4,8);dust()}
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
