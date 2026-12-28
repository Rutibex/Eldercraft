// Original 320 x 180 first-person bow layer. Reuse the MC05 motion clock.
const BowArt=(()=>{
 const ink='#1a121b',gold='#d59946',shine='#ffe8a0';
 function draw(c,w,h,v,alias,arrows,material){
  const scale=Math.min(w/320,h/180),long=alias!=='mi03_129',dawn=alias==='mi17_012';
  const draw=v.state==='draw'?v.p:v.state==='hold'?1:0,rel=v.state==='release'?v.p:null;
  const tension=rel===null?draw:Math.exp(-rel*7);
  const lift=rel===null?draw:Math.max(0,1-rel*1.6);
  const x=Math.round(109+25*lift+(v.x??0)),y=Math.round(127-26*lift+(v.y??0));
  const nockX=Math.round(x+33+64*tension),nockY=Math.round(y+11+14*tension);
  const band=dawn?'#f2b442':material==='MX-M00'?'#a29174':'#909ba8';
  const wood=long?['#4f2824','#98512d','#d39352']:['#522d22','#ad6839','#e8b870'];
  c.save();c.translate(Math.round((w-320*scale)/2),h-Math.round(180*scale));c.scale(scale,scale);
  const line=(...args)=>MC12.line(c,...args);
  function rod(a,b,n,colors){
   line(...a,...b,ink,n+2);line(...a,...b,colors[0],n);
   line(a[0]-1,a[1],b[0]-1,b[1],colors[1],Math.max(1,n-2));
   line(a[0]-2,a[1],b[0]-2,b[1],colors[2],1);
  }
  const arm=['#352020','#73412d','#ab7047'],glove=['#472923','#95563b','#e09e68'];
  const trim=['#443435',band,dawn?'#fff3b3':'#e5ecf0'];
  rod([x-66,y+94],[x-8,y+11],23,arm);
  for(let i=0;i<5;i++){
   line(x-20-i*6,y+18+i*9,x-8-i*6,y+26+i*9,'#472921',2);
   line(x-21-i*6,y+17+i*9,x-10-i*6,y+24+i*9,'#966341',1);
  }
  for(let i=0;i<3;i++)rod([x-18-i*6,y+6+i*9],[x+3-i*6,y+20+i*9],4,trim);
  for(const sign of [-1,1]){
   const limb=[];
   for(let i=0;i<=16;i++){
    const t=i/16,span=(long?92:75)-tension*11;
    limb.push([x+sign*t*14+(25+19*tension)*t*t-(long?2:10)*Math.max(0,t-.72)*3.57,
      y+sign*(13+t*(span-13))]);
   }
   const tip=limb[16];
   line(...tip,nockX,nockY,ink,2);line(...tip,nockX,nockY,shine);
   for(let i=1;i<=16;i++){
    line(...limb[i-1],...limb[i],ink,Math.round(9-i*.25));
   }
   for(let i=1;i<=16;i++){
    const ring=[2,3,12,16].includes(i),hue=ring?trim:wood,n=Math.round(7-i*.25);
    const [a,b]=limb[i-1],[d,e]=limb[i];
    line(a,b,d,e,hue[0],n);line(a-1,b,d-1,e,hue[1],n-2);
    line(a-2,b,d-2,e,hue[2],1);
    if(ring)line(d-2,e,d+2,e,gold);
   }
   if(dawn)for(let i=4;i<12;i+=2)line(...limb[i],limb[i][0]+3,limb[i][1],shine,2);
  }
  rod([x-2,y-15],[x+2,y+14],8,arm);
  for(let i=0;i<4;i++)rod([x-9,y-3+i*4],[x+4,y-5+i*4],4,glove);
  rod([x-10,y-9],[x-3,y+1],5,glove);
  if(arrows&&rel===null){
   const tx=x+8+9*draw,ty=y-5;
   rod([tx,ty],[nockX,nockY],2,['#713f25','#deae69','#ffe7a8']);
   for(let i=0;i<7;i++)line(tx-i*.9,ty-i,tx-i*.9+i,ty-i*.33,trim[i%3],2);
   for(let i=3;i<16;i++){
    const f=i/(nockX-tx),fy=nockY-(nockY-ty)*f;
    line(nockX-i,fy,nockX-i+4,fy-4,dawn?shine:'#be503e',2);
   }
   if(draw>0){
    rod([nockX+36,nockY+77],[nockX+7,nockY+8],21,arm);
    rod([nockX-5,nockY+21],[nockX+18,nockY+13],5,trim);
    for(let i=0;i<3;i++)rod([nockX+11,nockY+i*4],[nockX-1,nockY-2+i*4],4,glove);
   }
  }
  c.restore();
 }
 return {draw};
})();
