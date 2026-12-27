// MD15. Each design paints one transparent 32×32 tile per frame.
// Scales share artwork. Dimensions below describe the full sprite rectangle.
export const families=['Candles','Lanterns','Chandeliers','Standing lights'];
export const sizes=['Small','Standard','Grand'];
const titles=[
 'Beeswax taper','Dripping pillar','Votive cup','Scholar’s candle','Twinned tapers','Three-wick cluster','Chapel candlestick','Seven-flame branch',
 'Cottage lantern','Storm lantern','Pierced brass lamp','Caravan lantern','Jade festival lamp','Harbour light','Moon-glass lamp','Ruby sanctuary lamp',
 'Hall candle beam','Iron wheel','Abbey crossbar','Gilded crown','Crystal cascade','Hanging oil bowl','Malicite star','Grand court chandelier',
 'Rushlight stand','Tripod brazier','Watch fire basket','Temple torchère','Blue crystal beacon','Garden lantern post','Library floor lamp','Twin street lamps'
];
export const designs=Object.freeze(Object.fromEntries(titles.flatMap((title,n)=>sizes.map((size,s)=>{
 const family=n>>3,i=n%8,scale=[.75,1,1.25][s],id='light'+String(n).padStart(2,'0')+'-'+s;
 const h=+([ [.29,.23,.16,.28,.34,.31,.46,.5],[.38,.43,.41,.46,.48,.42,.48,.46],[.8,.92,.85,.97,1.12,.74,1.07,1.26],[1.1,.82,1.06,1.32,1.44,1.85,1.58,2.08]][family][i]*scale).toFixed(3);
 const w=+(h*(family===2?1.32:family===3?(i===1||i===7?.88:.65):1)).toFixed(3);
 const r=+(w*(family===2?.46:family===3?.18:family===0&&i<2?.16:.27)).toFixed(3);
 return [id,Object.freeze({id,n,title,name:title+' · '+size,family:families[family],size:s,w,h,r,mode:family===2||family===3&&i!==7||family===0&&[1,5].includes(i)?'cross':'billboard',
 hanging:family===2,portable:family<2,kg:family===0?.1:family===1?.85:+((family===2?6:4)*scale).toFixed(2),power:[2.1,3.3,5.6,4.7][family]*scale,level:[.82,.46,.39,.76][family]})];
}))));
export function frame(d,ms=0,dark=false){return 'lamp'+d.n+'f'+(dark?0:1+Math.floor(ms/140+d.n)%4)}
export const tiles=titles.flatMap((_,n)=>[0,1,2,3,4].map(j=>'lamp'+n+'f'+j));
export function colour(d){
 return [[1,.48,.12],[1,.57,.21],[1,.36,.07],[1,.21,.045],[.1,1,.68],[1,.55,.12],[.22,.57,1],[1,.16,.065]][d.n%8];
}
const cache=new Map();
export function pixels(key){
 if(cache.has(key))return cache.get(key);
 const [n,f]=key.slice(4).split('f').map(Number),i=n%8,g=n>>3;
 const data=new Uint8ClampedArray(4096),ink=0x1a141e;
 const metal=[0xb9783f,0x686779,0xcf9346,0x97482f,0xc38f4e,0x567480,0xb0a7ac,0xe6ab40][i];
 const shine=[0xffdc93,0xb5bdca,0xffeb96,0xe99760,0xffda88,0xadd8cf,0xe9edff,0xffed9c][i];
 const wax=[0xffce72,0xd75a43,0xeaa977,0xffeacd,0x84bc99,0xffdcaf,0xe8dbb4,0xc95651][i];
 const jewel=[0xffaa26,0xffca4d,0xff7a23,0xff5520,0x39ebbb,0xffc644,0x54baff,0xff4733][i];
 const glow=f?jewel:0x443843,white=f?[0,0xfff3ae,0xfff9bb,0xffffde,0xffe990][f]:0x756678;
 function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||x>31||y<0||y>31)return;
  const p=(32*y+x)*4;data[p]=c>>16;data[p+1]=c>>8&255;data[p+2]=c&255;data[p+3]=255}
 function box(x,y,w,h,c){for(let a=0;a<w;a++)for(let b=0;b<h;b++)dot(x+a,y+b,c)}
 function line(x,y,X,Y,c){const m=Math.max(1,Math.abs(x-X),Math.abs(y-Y));for(let k=0;k<=m;k++)dot(x+(X-x)*k/m,y+(Y-y)*k/m,c)}
 function bar(x,y,w){box(x-w,y,2*w+1,3,ink);box(x-w+1,y,2*w-1,2,metal);line(x-w+1,y,x,y,shine)}
 function post(x,y,h){box(x-1,y,3,h,ink);line(x,y,x,y+h-1,metal);line(x-1,y,x-1,y+h-1,shine)}
 function fire(x,y,a=1){
  dot(x,y,ink);if(!f)return;
  const sway=[0,-1,0,1,0][f],len=3*a+((x+f)%3);
  for(let j=1;j<=len;j++){
   const r=Math.round(Math.sin(Math.PI*j/len)*a),cx=x+Math.round(sway*j/len);
   line(cx-r,y-j,cx+r,y-j,glow);if(j<len*.75)dot(cx,y-j,white)
  }
 }
 function candle(x,base,h,r=1){
  const y=base-h;box(x-r,y,2*r+1,h,0x72392d);box(x-r,y,2*r,h,wax);
  line(x-r,y,x-r,y+h-1,0xffedb2);line(x-r,y,x+r,y,0xfff9d8);
  if(r>=2)for(let j=-r;j<r;j+=2)box(x+j,y,1,2+(j+r)%5,0xffecbf);
  fire(x,y-1,r>2?2:1)
 }
 function lamp(x,y,r,h){
  for(let j=0;j<h;j++){
   const b=r-(i%2?0:Math.floor(2*Math.abs(2*j/h-1)));
   line(x-b,y+j,x+b,y+j,ink);line(x-b+1,y+j,x+b-1,y+j,glow);
   line(x-b+2,y+j,x-b+2,y+j,white);
   if(f)line(x-1,y+j,x+1,y+j,white)
  }
  if(i%3===1){line(x-r,y,x+r,y+h,metal);line(x+r,y,x-r,y+h,metal)}
  else if(i%3===2)for(let j=2;j<h;j+=3)line(x-r,y+j,x+r,y+j,metal);
  else line(x,y,x,y+h,metal);
  if(f){const a=x+[-1,1,2,1,-1][f];line(a,y+2,a,y+h-2,white);dot(a+1,y+h-f-1,0xffffff)}
  bar(x,y-2,r+1);bar(x,y+h,r+1);
  for(let j=0;j<3;j++)line(x-r+j*2,y-3-j,x+r-j*2,y-3-j,j===1?shine:metal)
 }
 if(g===0){
  const count=[1,1,1,1,2,3,1,7][i];
  if(count===1){
   const base=[29,29,23,25,0,0,16][i];
   if(i===6){post(16,14,15);bar(16,21,3);bar(16,26,5)}
   candle(16,base,base-(i===2?13:9),[2,5,4,3,1,1,2][i]);
   if(i===2)for(let j=0;j<6;j++)line(7+j,22+j,25-j,22+j,metal);
   if(i===3){line(22,23,27,18,shine);line(27,18,29,22,metal);line(29,22,24,26,shine)}
   bar(16,base,i===3?10:6)
  }else{
   post(16,15,15);bar(16,25,4);
   for(let k=0;k<count;k++){
    const x=16+(k-(count-1)/2)*(count===7?4:8),y=16+Math.floor(Math.abs(x-16)*.45);
    line(x,y,16,24,metal);line(x,y+1,16,25,shine);candle(x,y,i===5?7+k:8,count===7?1:2);bar(x,y,2)
   }
  }
  bar(16,29,i===2?6:i===3?10:5);
 }else if(g===1){
  const r=[7,8,7,9,10,8,7,9][i];
  for(let t=0;t<24;t++){const a=t*Math.PI/12;dot(16+4*Math.cos(a),5+4*Math.sin(a),metal)}
  post(16,7,5);lamp(16,13,r,14);bar(16,29,r-1);
  if(i===4||i===7)for(const x of [7,25])line(x,26,x,31,shine)
 }else if(g===2){
  const span=[12,13,9,12,12,10,11,13][i];
  for(let y=0;y<20;y++){dot(15+y%2,y,shine);dot(16+y%2,y,metal)}
  for(const sign of [-1,1]){
   line(16,4,16+sign*span,21,metal);
   line(16,24,16+sign*span,21,shine);
   if(i%2)line(16,27,16+sign*span,21,metal);
  }
  bar(16,0,4);bar(16,22,span);
  if(i===5){for(let j=0;j<6;j++)line(6+j,22+j,26-j,22+j,metal);for(let k=-1;k<=1;k++)fire(16+4*k,21,2)}
  else {
   const count=[4,5,3,5,5,1,5,7][i];
   for(let k=0;k<count;k++){
    const x=Math.round(16-span+k*2*span/(count-1)),y=21-(i===0?0:(k%2)*(2+i%4));
    post(x,y,23-y);candle(x,y,4+i%3);bar(x,y,2);
    if(i>=3){const h=25+(k%3)*2;line(x,24,x,h,metal);dot(x,h+1,glow);dot(x,h+2,white)}
   }
  }
  post(16,24,5);bar(16,27,2);dot(16,31,glow);
 }else{
  post(16,10,19);bar(16,18,3);bar(16,26,4);bar(16,29,7);
  if(i===7){bar(16,7,10);for(const x of [6,26])lamp(x,11,4,6)}
  else if(i>=5)lamp(16,6,6+i%2,9);
  else if(i===4){for(let j=0;j<15;j++){const r=Math.floor(5-Math.abs(j-7)*.7);line(16-r,2+j,16+r,2+j,glow);dot(15,2+j,white)}}
  else{
   const r=[3,10,9,6][i];for(let j=0;j<6;j++)line(16-r+j,12+j,16+r-j,12+j,j%2?metal:ink);
   if(i===1||i===2)for(const x of [7,25])line(x,30,16,16,shine);
   for(let j=-1;j<=1;j++)fire(16+Math.round(r*.45*j),12+(j!==0?1:0),j===0?3:2);
   bar(16,12,r+1)
  }
 }
 // One-pixel outline on opaque edges.
 const src=data.slice();
 for(let y=1;y<31;y++)for(let x=1;x<31;x++){
  const p=(y*32+x)*4;
  if(!src[p+3]&&[4,-4,128,-128].some(k=>src[p+k+3]))dot(x,y,ink)
 }
 cache.set(key,data);return data;
}
