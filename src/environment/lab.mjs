// MD26 • Small workshop props. The atlas uses nearest-neighbour expansion.
export const finishes=['Oak','Marine','Pine','Crimson','Ivory','Amber','Violet','Lagoon'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names=['Alembic','Emerald retort','Spiral condenser','Venom phial','Moon flask','Ruby ampoule','Bubbling crucible','Test tube stand',
 'Mortar and pestle','Mandrake specimen','Assay scales','Herb folio','Salt crystals','Dragon eye','Spirit lantern','Powder box',
 'Scrying orb','Armillary sphere','Floating prism','Ritual censer','Rune shard','Spell grimoire','Soul reliquary','Divining compass'];
const dims=[[29,29],[27,25],[22,30],[12,23],[20,28],[11,18],[26,21],[29,21],[22,18],[17,23],[30,23],[22,17],[20,16],[15,15],[16,25],[14,12],[22,25],[25,27],[16,24],[21,24],[10,14],[27,19],[19,27],[21,19]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='lab'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
 const states=({3:['Sealed','Open'],4:['Sealed','Open'],9:['Covered','Uncovered'],11:['Closed','Open'],15:['Closed','Open'],21:['Closed','Open'],22:['Dormant','Awake']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Alchemy glassware','Reagent study','Arcane instruments'][n>>3],tableware:true,lab:true,states,mode:'billboard',w,h,r:w*.44,material:n===11||n===21?'paper':[6,8,10,14,17,19,23].includes(n)?'iron':n===15?'oak':'glass',kg:+(w*w*h*82).toFixed(3)})]
}))));
export function defaults(d){return {finish:[7,2,1,6,1,3,2,7,4,2,5,2,7,3,6,0,6,1,7,6,1,3,7,1][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0xb5713d,0x356fa6,0x51814b,0xbe3a4b,0xedd9ab,0xd99938,0x944e99,0x298e86][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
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
 const ice=0xa5e7ee,light=0xfff4d7;
 function spark(x,y){line(x-2,y,x+2,y,ice);line(x,y-2,x,y+2,ice);p(x,y,light)}
 function base(){panel(6,27,20,4,wood);panel(10,24,12,4,gold)}
 function flask(x,y,r){
  panel(x-3,6,7,y-5,ice);orb(x,y,r,r,ice);
  for(let j=0;j<r-1;j++){const w=Math.round(Math.sqrt((r-1)**2-j*j));line(x-w,y+j,x+w,y+j,b,1.35-j/r*.8)}
  line(x-r+2,y-2,x-r+4,y-5,light);panel(x-4,5,9,4,ice);
  if(!open)panel(x-3,1,7,5,wood);p(x+2,y+2,white)
 }
 if(n===0){flask(10,21,9);rod(13,7,26,14,gold,3);rod(26,14,26,19,ice,3);orb(26,25,5,5,b);panel(23,19,7,4,ice)}
 if(n===1){rod(9,15,24,3,ice,5);rod(23,3,27,7,wood,4);orb(11,20,10,10,ice);orb(11,23,8,6,b);spark(7,15)}
 if(n===2){base();rod(15,2,15,25,ice,4);for(let j=0;j<5;j++){rod(6,6+j*4,23,4+j*4,b,3);line(7,7+j*4,22,9+j*4,gold)}}
 if(n>=3&&n<=5){flask(16,20,[6,10,5][n-3]);if(n===4)gem(16,21,white)}
 if(n===6){base();orb(16,20,12,8,wood);oval(16,15,13,4,gold);oval(16,15,11,3,b);for(let j=0;j<4;j++)orb(8+j*5,10-(j*7)%9,1+j%2,1+j%2,j%2?ice:b)}
 if(n===19){
  base();orb(16,21,10,6,wood);panel(4,16,24,4,gold);
  for(let j=0;j<3;j++){let x=10+j*6;line(x,15,x-3,10,b);line(x-3,10,x+1,5,ice);line(x+1,5,x,2,white)}
  for(let x=10;x<=22;x+=6)box(x,21,2,2,gold)
 }
 if(n===7){panel(1,26,30,5,wood);for(let j=0;j<4;j++){let x=3+j*7;panel(x,5,6,21,ice);box(x+1,12+j*2,4,12-j*2,[red,b,gold,green][j]);box(x-1,4,8,2,white)}panel(1,16,30,4,wood)}
 if(n===8){rod(14,20,25,3,wood,5);orb(15,21,13,9,b);panel(1,15,28,5,white);panel(8,27,14,4,b)}
 if(n===14){ring(16,6,5,5,gold);panel(8,6,17,22,wood);panel(10,9,13,16,b);gem(16,17,white);panel(5,26,23,4,gold);panel(6,6,21,4,gold)}
 if(n===9||n===22){
  base();if(!open||n===22){orb(16,14,10,12,ice);oval(16,15,8,10,0x283654);panel(12,1,9,4,gold)}
  if(n===9){for(let j=-1;j<=1;j++)rod(15,14,15+j*6,6+Math.abs(j)*3,green,3);orb(16,16,4,5,wood);p(15,15,ink);p(18,15,ink);rod(16,18,11,23,wood,2);rod(16,18,20,23,wood,2)}
  else {gem(16,14,open?white:b);if(open){spark(10,10);spark(22,18);spark(17,6)}}
 }
 if(n===10){base();rod(15,4,15,26,b,3);panel(3,5,26,4,gold);for(let x of [6,25]){line(x,8,x-5,18,white);line(x,8,x+5,18,white);oval(x,19,6,2,b)}gem(16,5,wood)}
 if(n===11||n===21){
  if(open){for(let x of [1,16]){panel(x,6,15,21,b);box(x+1,7,13,17,white);for(let j=0;j<4;j++)line(x+3,10+j*3,x+10-j%2*3,10+j*3,wood)}}
  else{panel(5,2,22,28,b);panel(5,24,22,6,white);box(7,3,2,21,gold);if(n===11){line(17,7,17,19,white);oval(14,10,2,3,green);oval(20,14,2,3,green)}else{gem(17,13,gold);line(17,7,17,19,white)}}
 }
 function crystal(x,y,w,h){for(let j=-h;j<=h;j++){const r=Math.round(w*(1-Math.abs(j)/h));line(x-r,y+j,x+r,y+j,b,.72);line(x-r,y+j,x,y+j,b,1.4);p(x-r,y+j,ice)}}
 if(n===12||n===18){base();if(n===12){crystal(9,18,6,8);crystal(23,17,6,8)}crystal(16,13,8,12);spark(13,10)}
 if(n===20){
  for(let y=2;y<30;y++){let x=8+Math.max(0,8-y),w=15-Math.abs(y-15)*.4;line(x,y,x+w,y,ink);line(x+1,y,x+w-1,y,b,.85);line(x+1,y,x+3,y,b,1.35)}
  line(16,8,16,24,gold);line(12,11,20,18,white);line(20,11,12,18,white)
 }
 if(n===13){orb(16,16,14,14,white);orb(16,16,10,11,b);oval(16,16,2,9,ink);spark(12,10)}
 if(n===15){panel(3,13,26,15,b);oval(16,13,12,3,white);panel(2,open?2:9,28,6,wood);gem(16,19,gold)}
 if(n===16){base();orb(16,13,12,12,b);spark(10,8);spark(20,15);line(8,17,15,20,ice)}
 if(n===17||n===23){if(n===17)base();orb(16,14,13,13,gold);orb(16,14,11,11,b);if(n===17){oval(16,14,6,11,gold);oval(16,14,4,10,b);oval(16,14,11,3,gold);oval(16,14,10,1,b)}rod(7,23,24,5,white,2);gem(16,14,red)}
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
