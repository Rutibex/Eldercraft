// MD39 • Machine props. The atlas uses nearest-neighbour expansion.
export const finishes=['Brass','Steel','Patina','Enamel','Tin','Copper','Gunmetal','Teal'];
export const bands=['Walnut','Brass','Copper','Ash','Indigo'];
const names='Spur gear|Crank arm|Flywheel|Coil spring|Shaft bearing|Pinion shaft|Ratchet wheel|Rivet tray|Pressure gauge|Pipe elbow|Valve wheel|Oil can|Flange plate|Pump cylinder|Hose coil|Filter basket|Amber beacon|Shift bell|Master lever|Fuse block|Inspection lamp|Counterweight|Semaphore flag|Red warning lamp'.split('|');
const dims=[[23,23],[24,16],[23,23],[16,21],[18,16],[23,12],[19,19],[21,12],[19,22],[19,18],[22,22],[21,19],[18,18],[14,22],[22,21],[16,20],[16,22],[17,18],[17,21],[21,14],[15,22],[14,18],[21,22],[14,19]];
export const designs=Object.freeze(Object.fromEntries(names.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='millpart'+String(n).padStart(2,'0')+'-'+s,w=+(dims[n][0]*scale/100).toFixed(3),h=+(dims[n][1]*scale/100).toFixed(3);
const aura=({16:[1,.62,.14],20:[.55,.85,1],23:[1,.18,.08]})[n],states=aura?['Off','On']:({0:['Rest','Turned'],1:['Left','Right'],8:['Low','High'],18:['Off','On'],22:['Down','Up']})[n];
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Clockwork parts','Pump fittings','Signal station'][n>>3],tableware:true,machine:true,aura,states,mode:'billboard',w,h,r:w*.44,material:'brass',kg:+((n>=8&&n<16?.6:.48)*scale**3).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,1,2,4,1,5,0,6,5,5,3,7,1,0,6,2,0,5,6,4,1,6,3,3][d.n],band:d.n%5,open:false}}
export function check(d,v){
 if(!v||Object.keys(v).length!==3||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band]||typeof v.open!=='boolean'||v.open&&!d.states)throw Error('Invalid workshop prop');
 return Object.freeze({...v})
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536),open=v.open;
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const b=dye('primary',[0xd6a347,0x8797ad,0x609180,0xc34632,0xc1c8ce,0xba7043,0x575563,0x428786][v.finish]),wood=dye('trim',[0x84422b,0xd4a550,0xc36d48,0xe4af7b,0x3f4378][v.band]),white=0xffedc5,ink=0x221927,gold=0xffc560,steel=0xb0c7d5,red=dye('secondary',0xc33e42),blue=0x3986bb,green=0x79a456;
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
 function radial(count,r,fn){for(let j=0;j<count;j++){
  const a=Math.PI*(j*2+(open?.5:0))/count;
  fn(Math.round(15+r*Math.cos(a)),Math.round(15+r*Math.sin(a)),j)
 }}
 function wheel(count,r,c){
  ring(15,15,r,r,c);radial(count,r-2,(x,y)=>rod(14,15,x-1,y,c,3));orb(15,15,5,5,wood);oval(15,15,2,2,ink)
 }
 function base(){panel(5,23,21,6,b);for(let x of [8,22])p(x,25,white)}
 switch(n){
 case 0:case 6:
  radial(n?9:12,12,(x,y)=>panel(x-2,y-2,5,5,b));wheel(n?3:6,12,b);break;
 case 1:rod(14,20,open?25:3,11,b,4);orb(15,20,7,7,b);oval(15,20,3,3,ink);orb(open?26:5,11,4,5,wood);break;
 case 2:wheel(8,14,b);radial(8,11,(x,y)=>p(x,y,white));break;
 case 3:for(let y=5;y<=25;y+=4){line(7,y,23,y+2,b,.5);line(7,y+4,23,y+2,b);line(7,y+3,23,y+1,white)}break;
 case 4:base();orb(15,15,10,10,b);ring(15,15,7,7,steel);break;
 case 5:panel(1,12,30,7,steel);for(let x=8;x<23;x+=4)panel(x,6,5,19,b);break;
 case 7:panel(2,9,28,15,b);for(let j=0;j<2;j++)for(let k=0;k<4;k++)orb(7+6*k,13+6*j,3,3,steel);break;
 case 8:panel(12,21,7,9,b);orb(15,13,12,12,b);oval(15,13,9,9,white);for(let j=-3;j<=3;j++)p(15+7*Math.sin(j*.7),13-7*Math.cos(j*.7),ink);rod(15,14,open?21:9,9,red,2);oval(15,14,2,2,ink);break;
 case 9:panel(7,6,10,21,b);panel(7,6,19,10,b);panel(22,4,6,14,steel);panel(5,23,14,6,steel);break;
 case 10:wheel(5,13,b);break;
 case 11:ring(8,16,6,7,wood);rod(18,18,28,7,b,3);panel(7,12,15,15,b);panel(10,8,9,6,steel);gem(14,19,gold);break;
 case 12:orb(15,15,13,13,b);oval(15,15,6,6,ink);radial(8,9,(x,y)=>oval(x,y,1,1,ink));break;
 case 13:panel(13,2,6,14,steel);panel(8,11,16,18,b);for(let y of [10,23])panel(6,y,20,5,wood);break;
 case 14:for(let j=0;j<3;j++)ring(15,15,13-j*3,13-j*3,b);rod(20,10,25,23,b,4);panel(23,21,6,7,gold);break;
 case 15:panel(7,5,18,23,b);for(let x=10;x<24;x+=3)box(x,9,1,15,ink);for(let y of [4,24])panel(5,y,22,5,wood);break;
 case 16:case 20:case 23:
  if(n===20)ring(15,8,6,6,wood);
  base();orb(15,16,9,10,b);oval(15,16,7,8,glow);if(open)line(12,11,12,18,white);
  if(n!==16){for(let x of [10,20])box(x,9,1,14,steel);panel(6,6,19,5,b)}
  if(open)for(let l of [-1,1])for(let j of [-1,0,1])line(15+l*11,14+j*5,15+l*14,14+j*8,glow);
  break;
 case 17:base();orb(15,16,10,9,b);panel(4,20,23,5,wood);rod(14,4,14,9,steel,3);orb(15,5,4,4,b);break;
 case 18:base();rod(13,23,open?22:5,7,steel,4);orb(open?24:7,7,5,5,open?green:red);orb(15,22,6,5,b);p(15,22,white);break;
 case 19:panel(2,7,28,18,wood);for(let j=0;j<3;j++){panel(5+j*8,9,6,14,b);box(6+j*8,13,4,5,colors[j])}break;
 case 21:ring(15,8,6,6,steel);panel(6,11,19,17,b);box(8,17,14,3,gold);break;
 case 22:rod(5,3,5,29,steel,3);panel(7,open?4:15,21,12,b);box(18,open?5:16,4,9,white);orb(6,4,3,3,gold)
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
