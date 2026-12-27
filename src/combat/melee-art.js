
// MC06. Small, palette-indexed shapes drawn onto a transparent pixel grid.
// All coordinates use the same hand and weapon sockets as the motion tracks.
const MeleeArt=(()=>{
 const W=320,H=180;
 const colors=new Map();
 function color(hex){
   if(!colors.has(hex)){
     const n=parseInt(hex,16);
     colors.set(hex,(0xff000000|((n&255)<<16)|(n&65280)|(n>>>16))>>>0);
   }
   return colors.get(hex);
 }
 const ink='12131c',gold=['432722','90502b','d78a39','ffcb6a','fff0b3'];
 const wood=['27181d','4d2922','79452b','af7142','e1a55d'];
 const leather=['24191e','482523','713e2c','a4633d','df9960'];
 const skin=['3a1d28','70372b','b7603b','e8945a','ffd192'];
 const metals=[
 '242331 464452 777780 b8b3ab f8ede0','18232e 394960 758da1 b8d5dd f5ffff',
 '26263c 5d647e a1afc8 e2e9ef ffffff','15363b 33635d 70a999 a8eed3 efffec',
 '39202b 78332a b36a39 e9a448 fff0a4','252340 474982 828cdb b5dbff f0fbff',
 '18333e 21627b 4598ae 92e4ee eeffff','100f20 252138 48425b 7c7496 c6bfe4',
 '24131d 4e2632 793642 c45c48 ffc08b','220f30 512257 864491 c07bc7 fddaff',
 '291a1c 523023 855135 bf8148 f5bc77','202333 485165 727d89 bac5d1 e6edf8'
 ].map(x=>x.split(' '));
 function metal(id){return metals[Number(String(id??'00').slice(-2))]??metals[0]}
 function glove(alias,id){
   if(!alias)return skin;
   if(alias==='witchgloves')return ['191326','352245','633f72','9b78aa','e8c6eb'];
   if(alias==='merchantgloves')return ['311f22','69482d','b08859','e6c399','fff1d6'];
   return alias==='leathergloves'?leather:metal(id);
 }
 function raster(pixels,model,g,kit={}){
   pixels.fill(0);
   const steel=model.gem?metals[model.metal]:metal(kit.material),hand=glove(kit.gloves,kit.gloveMaterial);
   const gem=model.gem,style=model.style,f=model.family;
   const A=Math.sin(g.angle),B=Math.cos(g.angle);
   const local=(u,v)=>[g.x+B*u+A*v,g.y+A*u-B*v];
   const along=v=>local(0,v);
   function poly(c,pts){
     const packed=color(c);let low=H,high=0;
     for(const p of pts){low=Math.min(low,p[1]);high=Math.max(high,p[1])}
     const xs=[];
     for(let y=Math.max(0,Math.ceil(low-.5));y<Math.min(H,high-.5);y++){
       xs.length=0;
       for(let i=0,j=pts.length-1;i<pts.length;j=i++){
         const a=pts[i],b=pts[j];
         if((a[1]>y+.5)!==(b[1]>y+.5))xs.push(a[0]+(b[0]-a[0])*(y+.5-a[1])/(b[1]-a[1]));
       }
       if(xs.length>2)xs.sort((a,b)=>a-b);
       else if(xs[0]>xs[1])xs.reverse();
       for(let k=0;k+1<xs.length;k+=2){
         const l=Math.max(0,Math.ceil(xs[k]-.5)),r=Math.min(W,Math.ceil(xs[k+1]-.5));
         if(l<r)pixels.fill(packed,y*W+l,y*W+r);
       }
     }
   }
   function line(c,a,b,r=1){
     const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)))||1,v=color(c);
     for(let i=0;i<=n;i++){
       const x=Math.round(a[0]+dx*i/n),y=Math.round(a[1]+dy*i/n);
       if(y>=0&&y<H&&x>=0&&x<W){pixels[y*W+x]=v;if(r>1&&x+1<W)pixels[y*W+x+1]=v}
     }
   }
   const shape=(c,...p)=>poly(c,p.map(v=>local(...v)));
   const stroke=(c,x,y,u,v,r)=>line(c,local(x,y),local(u,v),r);
   function box(c,x,y,w,h){shape(c,[x,y],[x+w,y],[x+w,y+h],[x,y+h])}
   function faceted(o,r,pal,light){
     const ring=Array.from({length:8},(_,i)=>[o[0]+r*Math.cos(i*.7854),o[1]+r*Math.sin(i*.7854)]);
     poly(ink,ring);
     for(let i=0;i<8;i++)poly(pal[[1,0,1,2,3,4,3,2][i]],[o,ring[i],ring[(i+1)%8]]);
     if(light){const [x,y]=o;poly(light,[[x-r*.55,y],[x,y-r*.65],[x+r*.55,y],[x,y+r*.65]]);line('ffffff',[x-1,y-1],[x,y-2])}
   }
   function band(v,r,h,pal=gold){
     box(ink,-r-1,v-1,r*2+2,h+2);box(pal[1],-r,v,r*2,h);
     box(pal[2],-r+2,v+1,r*1.35,h-1);box(pal[3],-r+2,v+h-1,r*1.45,1);box(pal[4],-r+3,v+1,2,h-1);
   }
   function arm(v,side){
     const [x,y]=along(v),dx=(side>0?317:27)-x,dy=211-y;
     const len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
     const at=(t,n)=>[x+t*ux-n*uy,y+t*uy+n*ux];
     const stripe=(c,t,b,l,r,L=l,R=r)=>poly(c,[at(t,l),at(t,r),at(b,R),at(b,L)]);
     const sleeve=kit.gloves?hand:leather;
     stripe(ink,0,len+36,-12,12,-28,28);
     stripe(sleeve[1],0,len+36,-11,11,-26,26);
     stripe(sleeve[2],0,len+36,-10,6,-24,8);
     stripe(sleeve[3],0,len+36,-8,-5,-22,-16);
     for(let j=0;j<3;j++){
       const t=12+j*10,r=12+j*1.5;
       stripe(ink,t,t+12,-r,r,-r-2,r+2);
       stripe(sleeve[1],t+1,t+11,-r+1,r-1,-r,r);
       stripe(sleeve[2],t+1,t+10,-r+2,4,-r+1,5);
       stripe(sleeve[3],t+1,t+3,-r+1,r-2);
       stripe(sleeve[4],t+1,t+10,-r+3,-r+5);
       stripe(gold[2],t+4,t+6,r-5,r-3);
     }
     stripe(ink,9,16,-14,14);stripe(gold[2],10,14,-13,13);stripe(gold[4],10,11,-12,6);
   }
   function fist(v,side){
     const p=(x,y)=>local(x*side,v+y);
     const layer=(c,...pts)=>poly(c,pts.map(q=>p(...q)));
     layer(ink,[-11,8],[-8,14],[7,14],[14,7],[14,-8],[6,-14],[-7,-14],[-12,-8]);
     layer(hand[1],[-10,7],[-7,13],[6,13],[12,7],[12,-7],[5,-12],[-6,-12],[-10,-7]);
     for(let i=0;i<4;i++){
       const t=12-i*6,x=-11+Math.abs(i-1),w=18-(i===3?3:0);
       layer(ink,[x,t-1],[x+3,t+1],[x+w,t],[x+w+2,t-5],[x+2,t-6],[x,t-4]);
       layer(hand[2],[x+1,t-1],[x+4,t],[x+w-1,t-1],[x+w,t-4],[x+2,t-5]);
       line(hand[3],p(x+2,t-2),p(x+w-4,t-2));line(hand[4],p(x+3,t-2),p(x+5,t-2));
       line(hand[1],p(x+9,t-1),p(x+10,t-4));
     }
     layer(ink,[13,5],[8,12],[-2,6],[-4,1],[1,-3],[7,0],[11,-5]);
     layer(hand[2],[12,5],[8,10],[-1,5],[-2,1],[1,-1],[7,2],[11,-2]);
     line(hand[4],p(0,5),p(7,9));line(hand[3],p(-1,3),p(1,1));
   }
   const two=model.two,L=18+(model.length-18)*g.depth,R=model.width;
   const bottom=two?-54:-23;
   if(two)arm(-31,1);
   arm(0,two?-1:1);
   if(f==='fist'){fist(0,1);return}
   const shaft=['knife','short','sword','curve','great'].includes(f)?18:L;
   box(ink,-5,bottom,10,shaft-bottom);box(wood[1],-4,bottom,8,shaft-bottom);
   box(wood[3],-3,bottom,3,shaft-bottom);box(wood[2],0,bottom,3,shaft-bottom);
   for(let j=bottom+1;j<14;j+=4){stroke(ink,-4,j,3,j+3);stroke(leather[3],-3,j+1,0,j+3)}
   band(bottom,6,4);faceted(along(bottom-3),6,gold,gem);
   if(['knife','short','sword','curve','great'].includes(f)){
     const bent=['katana','saber','wakizashi','dai'].includes(style),hilt=bent?11:f==='knife'?12:two?28:21;
     const bend=bent?(style==='saber'?17:10):style==='razor'?-7:0;
     const b=18,span=L-b;
     const edge=(t,k)=>local(bend*t*t+k*R*(style==='leaf'?1+.32*Math.sin(t*Math.PI):1-.22*t),b+t*span);
     const tip=local(bend+(style==='tanto'?4:0),L);
     const steps=[0,.2,.42,.64,style==='tanto'?.94:.83];
     const side=k=>steps.map(t=>edge(t,k));
     const ribbon=(c,l,r)=>poly(c,[...side(l),tip,...side(r).reverse()]);
     ribbon(ink,-1.19,1.19);ribbon(steel[3],-1,1);
     ribbon(steel[1],-.74,.67);ribbon(steel[2],-.66,-.05);ribbon(steel[4],-.98,-.75);
     const a=side(-1.08),b2=side(1.05);
     for(const row of [a,b2]){row.push(tip);for(let j=1;j<row.length;j++)line(ink,row[j-1],row[j])}
     line(steel[4],edge(.1,-.77),edge(.35,-.77));
     if(!bent&&R>=6){line(steel[0],edge(.05,0),edge(.65,0),2);line(steel[3],edge(.05,-.22),edge(.6,-.22))}
     if(gem)for(let i=0;i<4;i++){
       const t=.12+i*.12;line(gem,edge(t,-.29),edge(t+.05,.24));line(gem,edge(t+.05,.24),edge(t+.09,-.18));
     }
     const rise=style==='claymore'?9:style==='broad'?-5:3;
     for(const sign of [-1,1]){
       const x=sign*hilt;
       shape(ink,[0,12],[x,12+rise],[x+sign*2,20+rise],[0,21]);
       shape(gold[2],[0,14],[x-sign,14+rise],[x,18+rise],[0,19]);
       stroke(gold[4],0,19,x,18+rise);stroke(gold[1],0,14,x-sign,14+rise);
       if(!bent)faceted(local(x,16+rise),3,gold);
     }
     if(style==='saber'||style==='knight'){
       for(let i=0;i<20;i++){
         const h=i/20*Math.PI;
         const p=local(-10-9*Math.sin(h),-2+20*Math.cos(h));
         const q=local(-10-9*Math.sin(h+.17),-2+20*Math.cos(h+.17));
         line(gold[2],p,q,2);
       }
     }
     faceted(along(17),7,gold,gem??'36858b');
   }else{
     band(15,6,5);band(L-20,6,5,steel);band(L-12,6,4);
     for(let i=24;i<L-26;i+=9)stroke(wood[1],-2,i,1,i+3);
     if(f==='staff'){
       band(L-8,7,6,steel);band(L-2,6,4);
       if(style==='banded'){band(L-34,5,3);band(28,5,3);band(35,5,3)}
       if(gem){
         for(const sign of [-1,1]){
           shape(ink,[0,L-7],[sign*15,L+5],[sign*12,L+18],[sign*6,L+7]);
           stroke(gold[3],sign*2,L-2,sign*13,L+6,2);stroke(gold[2],sign*13,L+6,sign*12,L+16,2);
         }
         faceted(along(L+9),style==='discord'?11:9,steel,gem);
       }
     }else if(f==='axe'||f==='greataxe'){
       const y=L-4;
       for(const s of f==='axe'?[-1]:[-1,1]){
         const x=s*R;
         shape(ink,[0,y-8],[x*.6,y-14],[x,y-25],[x*1.29,y-8],[x*1.21,y+9],[x,y+18],[x*.44,y+8],[0,y+7]);
         shape(steel[1],[0,y-6],[x*.63,y-12],[x,y-21],[x*1.21,y-6],[x*1.15,y+8],[x,y+16],[x*.45,y+6],[0,y+5]);
         shape(steel[2],[x*.22,y],[x*.95,y-12],[x*1.11,y+7],[x,y+13]);
         shape(steel[3],[x,y-21],[x*1.22,y-6],[x*1.15,y+8],[x,y+16],[x*.96,y+7],[x,y-8]);
         stroke(steel[4],x*1.21,y-6,x*1.14,y+8);stroke(gold[2],x*.4,y-3,x*.87,y+6);
       }
       if(f==='axe')shape(steel[2],[4,y-6],[18,y+1],[4,y+5]);
       band(y-6,7,14);faceted(along(y),5,steel);
     }else if(f==='hammer'){
       const y=L-2;
       box(ink,-R,y-12,R*2,24);box(steel[1],1-R,y-11,2*R-2,22);
       box(steel[2],2-R,y-5,2*R-4,14);box(steel[4],2-R,y+8,2*R-4,2);
       for(const x of [-R,R-7]){
         box(ink,x-1,y-15,9,30);box(steel[2],x,y-14,7,28);
         box(steel[3],x+1,y-9,5,21);box(steel[4],x+1,y+12,5,2);
         stroke(gold[2],x+3,y-10,x+3,y+8);
       }
       band(y-12,8,24);faceted(along(y),9,steel,gem);
     }else if(f==='mace'){
       for(let j=-2;j<=2;j++){
         const x=j*R*.51;
         shape(ink,[0,L-18],[x*1.18,L-9],[x*1.12,L+12],[0,L+18]);
         shape(steel[j<0?3:1],[0,L-16],[x,L-8],[x,L+11],[0,L+16]);
         stroke(steel[4],x,L-7,x,L+10);
       }
       band(L-16,7,4);band(L+11,7,4);faceted(along(L),7,gold,gem);
       shape(steel[3],[-4,L+15],[0,L+25],[4,L+15]);
     }else if(f==='flail'){
       band(L-4,7,5);let p=along(L);
       const active=['windup','contact','recover'].includes(g.state);
       for(let i=0;i<7;i++){
         const swing=active?g.lag*(1+i*.06):0;
         const ang=Math.PI*.63+swing*.9+i*.078+g.extension*1.44;
         const next=[p[0]+6*Math.cos(ang),p[1]+6*Math.sin(ang)];
         line(ink,p,next,2);line(steel[3],p,next);
         faceted(next,i%2?2.5:2,steel);p=next;
       }
       for(let i=0;i<8;i++){
         const q=i*Math.PI/4;
         line(steel[3],p,[p[0]+Math.cos(q)*18,p[1]+Math.sin(q)*18],2);
       }
       faceted(p,R,steel);faceted(p,5,gold);
     }
   }
   if(two)fist(-31,-1);
   fist(0,1);
 }
 let surface,pen,image,pixels,lastKey;
 function draw(ctx,w,h,model,pose,variant,kit){
   if(!surface){
     surface=document.createElement('canvas');surface.width=W;surface.height=H;
     pen=surface.getContext('2d');
     if(!pen?.createImageData){surface=null;return false}
     image=pen.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);
   }
   const grip=MC06.pose(model,pose,variant);
   const key=[model.alias,grip.x,grip.y,grip.angle,grip.depth,grip.lag,grip.extension,kit.material,kit.gloves,kit.gloveMaterial].join('|');
   if(key!==lastKey){raster(pixels,model,grip,kit);pen.putImageData(image,0,0);lastKey=key}
   const scale=Math.min(w/W,h/H),ww=Math.round(W*scale),hh=Math.round(H*scale);
   ctx.drawImage(surface,Math.round((w-ww)/2),h-hh,ww,hh);
   return true;
 }
 return Object.freeze({draw,raster,W,H});
})();
