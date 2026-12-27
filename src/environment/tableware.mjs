// MD18. Draw at 32 px and replicate texels into the shared sprite page.
export const groups=['Plates and bowls','Drinkware','Serving ware','Cookware'];
export const finishes=['Ivory','Copper','Pewter','Jade','Cobalt','Oak','Black iron','Amber'];
export const bands=['Plain','Twin lines','Lozenges','Pearls','Checks'];
const names=['Dinner plate','Blue saucer','Oak trencher','Feast platter','Broth bowl','Rice bowl','Mixing bowl','Footed dish',
 'Ale mug','Banded tankard','Tea cup','Wine goblet','Chalice','Green tumbler','Fluted glass','Stoneware beaker',
 'Milk jug','Wine ewer','Tea pot','Oil cruet','Honey jar','Salt cellar','Covered tureen','Gravy boat',
 'Soup cauldron','Stock pot','Iron kettle','Frying pan','Copper saucepan','Baking dish','Mortar and pestle','Stew crock'];
const sizes=[[25,10],[18,8],[26,12],[36,13],[19,12],[15,11],[26,18],[22,15],[14,15],[16,18],[13,10],[11,19],[13,21],[10,13],[9,20],[11,14],[19,23],[18,27],[28,19],[11,21],[15,18],[12,10],[32,19],[22,13],[38,31],[32,27],[29,28],[39,10],[34,16],[34,13],[16,17],[25,21]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='ware'+String(n).padStart(2,'0')+'-'+s,w=+(sizes[n][0]*scale/100).toFixed(3),h=+(sizes[n][1]*scale/100).toFixed(3);
 const material=[2,9].includes(n)?'oak':[11,13,14,19].includes(n)?'glass':[12,28].includes(n)?'brass':[24,25,26,27].includes(n)?'iron':n===30?'granite':'tile';
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:groups[n>>3],tableware:true,mode:'billboard',w,h,r:w*.44,material,lid:[18,20,22,24,25,26,31].includes(n),kg:+(w*w*h*(n>=24?308:173)).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,4,5,2,1,0,3,7,0,5,4,2,7,3,0,1,0,3,4,3,7,0,0,2,6,2,1,6,1,4,2,1][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.lid)throw Error('Invalid tableware');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=new Array(1024),out=new Uint8ClampedArray(65536);
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>x*256+y,0)??c;
 const body=dye('primary',[0xeadbb2,0xcd7046,0xa4b3ba,0x429b85,0x4475ad,0xa16a40,0x505765,0xe7aa47][v.finish]),trim=dye('trim',v.finish===0?0x336289:0xf3c26c),ink=0x201927,shine=0xfff3cb,inside=dye('secondary',0x493239);
 const put=(x,y,c,t=1)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=[c,t]};
 function line(x,y,X,Y,c,t=1){const m=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let j=0;j<=m;j++)put(x+j*(X-x)/m,y+j*(Y-y)/m,c,t)}
 function oval(x,y,w,h,c,t=1){for(let j=-h;j<=h;j++)for(let k=-w;k<=w;k++)if(k*k/w/w+j*j/h/h<=1)put(x+k,y+j,c,t)}
 function ring(x,y,w,h){oval(x,y,w,h,ink);oval(x,y,w-1,h-1,body);oval(x,y,w-3,h-3,ink);oval(x,y,w-4,h-4,null)}
 const pan=n===27||n===28,spout=[16,17,18,23,26].includes(n),handle=[8,9,10,16,17,18,23].includes(n),stem=[7,11,12,14].includes(n);
 const cx=pan?11:handle&&!spout?13:16,top=[12,13,12,12,9,8,7,6,4,3,7,3,3,4,3,4,3,2,10,3,8,8,10,10,10,8,11,13,10,12,14,9][n];
 const end=stem?19:n===24?26:29,r=[14,14,14,15,14,13,14,13,10,10,10,11,11,12,9,11,7,5,8,4,8,11,11,9,12,12,9,10,10,14,13,10][n];
 if(handle)ring(24,15,7,9);
 if(spout)for(let j=0;j<6;j++)line(2+j,top+1,10+j,top+12,j===0?ink:body,j===1?1.4:.8);
 if(pan)for(let j=0;j<6;j++)line(17,18+j,30,3+j,j===0||j===5?ink:j===1?trim:body);
 if([22,24,25,29].includes(n))for(const x of [5,26])ring(x,top+5,5,5);
 if(n===26){ring(16,11,11,11);line(11,2,21,2,trim)}
 if(n===24)for(const x of [8,24])for(let j=0;j<4;j++)line(x+j-2,24,x+j-2,30,body,.7);
 if(stem){oval(cx,28,9,3,ink);oval(cx,28,8,2,body);for(let x=-2;x<=2;x++)line(cx+x,16,cx+x,28,body,x===-1?1.5:.8);oval(cx,22,3,2,trim)}
 const plate=n<4;
 for(let y=top;y<=end;y++){
  const u=(y-top)/(end-top);
  let w=r*(1-u*u*.18);
  if(plate||[4,5,6,7,10,11,12,14,21,30].includes(n))w=r*(1-u*u*.57);
  if([16,17,18,19,20,22,23,24,26,31].includes(n))w=r+(n===19?6:spout?4:2)*Math.sin(Math.max(0,(u-(n===19?.33:0)))*Math.PI*(n===19?1.6:1));
  w=Math.round(w);
  for(let k=-w;k<=w;k++){
   const x=cx+k,z=k/w,band=y-top-Math.round(3*(1-z*z));
   let c=body,t=z<-.78?.68:z<-.45?1.26:z<.3?1:z<.7?.76:.52;
   if(n===9&&k%4===0)t*=.62;
   if(v.band&& (band===3||band===7||v.band===2&&Math.abs(k%6)===Math.abs(band-5)&&band>=4&&band<=6||v.band===3&&band===5&&k%3===0||v.band===4&&band>=4&&band<=6&&(Math.floor(k/2)+band)%2===0))c=trim;
   if(y===end||Math.abs(k)===w)c=ink;
   put(x,y,c,t)
  }
 }
 const ry=plate?10:4;
 oval(cx,top,r,ry,ink);oval(cx,top,r-1,ry-1,body);oval(cx,top,r-2,ry-2,plate?trim:inside);
 if(plate){oval(cx,top,r-4,6,body,.75);oval(cx,top-1,r-5,5,body);if(v.band)for(let j=0;j<8*v.band;j++){
   const a=j*Math.PI/(4*v.band);put(cx+(r-3)*Math.cos(a),top+7*Math.sin(a),shine);
   if(v.band===2||v.band===4)put(cx+5*Math.cos(a),top+3*Math.sin(a),trim)
  }}
 line(cx-r+4,top-ry+1,cx-1,top-ry+1,shine);
 if(d.lid&&!v.open){
  oval(cx,top-1,r-1,4,ink);oval(cx,top-2,r-2,3,body);line(cx-r+4,top-2,cx+r-4,top-2,trim);oval(cx,top-5,3,2,ink);oval(cx,top-6,2,1,trim)
 }
 if(n===30)for(let j=0;j<5;j++)line(13+j,14,23+j,1,j===0?ink:body,j===1?1.4:.75);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const cell=a[y*32+x];if(!cell?.[0])continue;
  const [c,t]=cell,k=y*32+x,noise=(k*73+(weather.seed||0)*43)%101;
  if(noise<(weather.cracks||0))continue;
  const f=t*(1-.09*(weather.char||0)-.045*(weather.dirt||0)+.02*(weather.finish||0))*(skin?.length ? .8+skin[k*4]/625:1)*(noise<4*(weather.wear||0)?1.35:1);
  for(let j=0;j<4;j++)for(let l=0;l<4;l++)out.set([(c>>16)*f,(c>>8&255)*f,(c&255)*f,255],4*((y*4+j)*128+x*4+l))
 }
 return out
}
