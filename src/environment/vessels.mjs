// MD19. Radius samples from lip to foot, measured in source pixels.
export const finishes=['Sea green','Amber','Cobalt','Terracotta','Porcelain','Celadon','Amethyst','Smoke'];
export const bands=['Plain','Gold thread','Mountain weave','Petals','Painted label'];
export const liquids=['Clear blue','Ruby','Honey','Mint','Violet','Ink'];
export const levels=['Empty','Quarter','Half','Three quarters','Full'];
const rows=[
 ['Cellar wine',10,30,0,1,1,4,4,4,5,10,11,11,11,11,10],
 ['Abbey ale',11,24,1,4,1,5,5,7,9,11,12,12,12,12,11],
 ['Pear cordial',14,25,5,1,1,4,4,4,5,8,11,13,13,11,8],
 ['Square bitters',12,20,2,4,1,5,5,5,12,12,12,12,12,12,11],
 ['Rose perfume',13,15,6,3,2,4,4,5,10,13,14,13,11,8,7],
 ['Apothecary vial',6,16,0,4,1,6,6,6,9,10,10,10,10,10,9],
 ['Mariner’s flask',16,21,7,2,1,5,5,7,11,13,14,13,11,8,7],
 ['Gilded decanter',17,29,2,1,2,5,4,4,6,12,13,12,10,8,11],
 ['Olive amphora',24,34,3,2,0,7,5,5,10,11,10,8,6,4,5],
 ['Water pitcher',22,27,3,1,0,8,6,6,9,11,12,12,10,8,8],
 ['Grain jar',27,28,1,2,3,9,9,11,13,14,14,13,12,10,10],
 ['Garden planter',22,18,3,1,0,14,14,13,12,12,11,11,10,9,9],
 ['Pilgrim flask',19,23,3,3,1,5,4,7,11,12,12,11,8,6,6],
 ['Twin ear crock',26,21,7,2,0,10,9,10,12,12,12,11,10,9,9],
 ['Red clay urn',23,32,3,1,3,7,6,9,13,14,13,10,7,6,9],
 ['Oil pot',18,17,1,3,1,6,6,9,12,14,14,13,11,9,9],
 ['Willow vase',18,29,4,3,0,8,6,5,6,10,13,13,11,7,8],
 ['Ginger jar',19,22,2,3,3,8,8,12,14,14,14,13,11,10,10],
 ['Celadon gourd',15,25,5,1,0,4,7,8,5,6,11,13,13,10,8],
 ['Spice canister',12,17,4,4,3,10,10,12,12,12,12,12,12,12,11],
 ['Temple censer',23,19,5,2,3,9,9,10,12,12,11,9,6,7,10],
 ['Lotus bud vase',11,18,6,3,0,10,6,4,4,7,11,14,12,8,7],
 ['Court porcelain',22,31,4,2,0,9,6,5,8,11,11,10,7,6,9],
 ['Glazed inkwell',10,9,2,1,1,7,7,7,13,14,14,14,14,14,13],
 ['Round flask',15,21,0,0,0,4,4,4,7,11,13,14,13,11,8],
 ['Crystal carafe',17,28,7,1,0,8,5,4,5,8,12,14,14,12,10],
 ['Conical flask',16,22,2,0,1,4,4,4,5,7,9,11,13,14,14],
 ['Preserve jar',15,19,0,4,3,11,11,13,13,13,13,13,13,13,12],
 ['Footed candy jar',18,26,6,1,2,11,11,13,14,13,10,5,3,4,11],
 ['Faceted phial',8,18,2,1,2,5,5,5,9,12,12,12,9,6,7],
 ['Wide glass vase',20,22,5,0,0,14,11,9,9,11,13,14,13,10,9],
 ['Crystal reliquary',18,27,7,3,2,8,8,12,12,12,12,12,9,7,11]
];
export const designs=Object.freeze(Object.fromEntries(rows.flatMap(([title,width,height,finish,band,cap,...profile],n)=>[.8,1,1.22].map((scale,s)=>{
 const id='vessel'+String(n).padStart(2,'0')+'-'+s,w=+(width*scale/100).toFixed(3),h=+(height*scale/100).toFixed(3),glass=n<8||n>=24;
 return [id,Object.freeze({id,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Bottles','Pottery','Ceramics','Glassware'][n>>3],n,s,w,h,r:w*.44,mode:'billboard',material:glass?'glass':'tile',kg:+(w*w*h*(glass?120:192)).toFixed(3),tableware:true,vessel:true,glass,lid:!!cap,cap,finish,band,profile})]
}))));
export function defaults(d){
 return {finish:d.finish,band:d.band,open:false,...(d.glass?{level:[3,4,2,3,2,1,2,3,2,0,2,3,0,3,0,1][d.n<8?d.n:d.n-16],liquid:[1,2,3,5,4,1,0,1,3,0,4,2,0,1,0,4][d.n<8?d.n:d.n-16]}:{})}
}
export function check(d,v){
 if(!v||Object.keys(v).length!==(d.glass?5:3)||typeof v.open!=='boolean'||v.open&&!d.cap)throw Error('Invalid vessel');
 for(const [k,a] of Object.entries({finish:finishes,band:bands,...(d.glass?{level:levels,liquid:liquids}:{})}))
  if(!Number.isInteger(v[k])||!a[v[k]])throw Error('Invalid vessel '+k);
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const {n,profile:p,glass,cap}=d,grid=Array(1024),out=new Uint8ClampedArray(65536);
 const dye=(k,f)=>cat[hues[k]]?.rgb?.reduce((x,c)=>x*256+c,0)??f;
 const base=dye('primary',[0x428779,0xcc833e,0x3a66ad,0xc56540,0xece1c5,0x84b7a2,0x8559a6,0x698298][v.finish]);
 const trim=dye('trim',v.finish===4?0x275499:0xf8c564),liquid=dye('secondary',[0x389eed,0xca3053,0xef9825,0x43d397,0xbc62fa,0x343250][v.liquid]),edge=0x191726,light=0xfff6d5;
 function pixel(x,y,c,f=1){if(x>=0&&x<32&&y>=0&&y<32)grid[y*32+x]=[c,f]}
 function bar(y,w,c,f=1){for(let x=-w;x<=w;x++)pixel(15+x,y,c,f)}
 const top=cap?6:3;
 for(const sign of n===9?[1]:[8,12,13,20,22].includes(n)?[-1,1]:[]){
  const cy=n===13?11:12;
  for(let y=-8;y<=8;y++)for(let x=-5;x<=5;x++){
   const q=x*x/25+y*y/64;
   if(q<=1&&q>=.22)pixel(15+sign*(10+x),cy+y,q>.8||q<.32?edge:base,y<0?1.3:.68)
  }
 }
 const surface=(n===28?[40,19,16,13,10]:[40,25,20,15,10])[v.level];
 for(let y=top;y<=30;y++){
  const u=(y-top)*9/(30-top),j=Math.floor(u);
  const w=Math.round(p[j]+((p[j+1]??p[j])-p[j])*(u-j));
  for(let x=-w;x<=w;x++){
   const z=x/w,k=Math.abs(x),row=y-Math.round(1.5*(1-z*z)),a=k%6;
   let c=base,f=z<-.8?.69:z<-.51?1.29:z<-.22?1.13:z<.23?1:z<.64?.81:.59;
   if(glass){
    const wet=y>=surface&&!(n===28&&y>21);
    if(wet)c=liquid;
    f*=wet?1:.78;
    if(wet&&y===surface)f=1.62;
    if([3,29,31].includes(n)&&k%4===1)f*=1.32;
    if(k===w-1)c=0xa6d6da;
    if(!wet&&k<w-2){
     if((x+32)%4===(y%4)&&y%2===0&&!(v.band===4&&y>=15&&y<=23))continue;
     if(x===-w+3||x===w-3)f*=1.45;
    }
   }
   if(v.band&&[12,23,25].includes(row))c=trim;
   if(v.band===2&&(row===16+Math.abs(a-3)||row===20-Math.abs(a-3)))c=trim;
   if(v.band===3&&((a===0&&row>=16&&row<=20)||(row===18&&a<=2)||(a===1&&Math.abs(row-18)===1)))c=trim;
   if(v.band===4&&k<=Math.min(w-2,7)&&y>=15&&y<=23){
    c=y===15||y===23?trim:y===19&&k<5||y===21&&k<3?0x8b4436:0xffe7a9
   }
   if(glass&&x===-w+2&&(y<15||y>23)&&y%8!==0){c=0xcfffff;f=1}
   if(k===w||y===30){c=edge;f=1}
   pixel(x+15,y,c,f)
  }
 }
 const rim=p[0]+1;
 bar(top+1,rim,edge);bar(top,rim,base,1.45);bar(top-1,rim-1,edge);
 if(cap&&!v.open){
  if(cap===1){for(let y=1;y<6;y++){bar(y,Math.max(2,rim-2),edge);bar(y,rim-3,0xc0814e,y===1?1.6:y===4?.6:1)}}
  if(cap===2){for(let y=0;y<6;y++){bar(y,4-Math.abs(y-2),trim);pixel(14,y,light)}bar(5,rim-2,trim)}
  if(cap===3){bar(4,rim,edge);bar(3,rim-1,base);bar(2,rim-4,base,1.35);bar(1,2,trim);bar(0,1,light)}
 }
 for(let k=0;k<1024;k++){
  if(!grid[k])continue;
  const [c,m]=grid[k],noise=(k*71+(weather.seed||0)*43)%103;
  if(noise<(weather.cracks||0))continue;
  const f=m*(1-.09*(weather.char||0)-.05*(weather.dirt||0)+.02*(weather.finish||0))*(skin?.length ? .82+skin[k*4]/650:1)*(noise<4*(weather.wear||0)?1.35:1);
  const rgba=[(c>>16)*f,(c>>8&255)*f,(c&255)*f,255];
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)out.set(rgba,((k>>5)*512+y*128+(k%32)*4+x)*4)
 }
 return out
}
