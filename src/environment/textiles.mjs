import * as Ruin from './ruin.mjs';
export {Ruin};
import * as Camp from './camp.mjs';
export {Camp};
import * as Arcane from './arcane.mjs';
export {Arcane};
import * as Charnel from './charnel.mjs';
export {Charnel};
import * as Machine from './machine.mjs';
export {Machine};
import * as Botany from './botany.mjs';
export {Botany};
import * as Loot from './loot.mjs';
export {Loot};
import * as Fort from './fort.mjs';
export {Fort};
import * as Temple from './temple.mjs';
export {Temple};
import * as Crypt from './crypt.mjs';
export {Crypt};
import * as Jail from './jail.mjs';
export {Jail};
import * as Field from './field.mjs';
export {Field};
import * as Market from './market.mjs';
export {Market};
import * as Inn from './inn.mjs';
export {Inn};
import * as Lab from './lab.mjs';
export {Lab};
import * as Craft from './artisan.mjs';
export {Craft};
import * as Smith from './smith.mjs';
export {Smith};
import * as Music from './music.mjs';
export {Music};
import * as Effects from './effects.mjs';
export {Effects};
import * as Scribe from './scriptorium.mjs';
export {Scribe};
import * as Food from './provisions.mjs';
export {Food};
import * as Vessels from './vessels.mjs';
export {Vessels};
import * as Ware from './tableware.mjs';
export {Ware};
import * as Wall from './wall-art.mjs';
export {Wall};
// MD16. Integer pattern coordinates and independent PRNG streams for cloth and insignia.
export const families=['Rugs','Carpets','Curtains','Banners','Tapestries'];
export const sizes=['Small','Standard','Grand'];
export const patterns=['Diamond lattice','Eight-point stars','Stepped lozenges','Garden tiles','Braided chevrons','Palace medallions','Woven checks','Scattered florets'];
export const borders=['Key fret','Pearls','Arrow braid','Vine','Battlements','Double cord'];
export const seals=['None','Roundel','Shield','Diamond','Free emblem'];
export const palettes=['Garnet','Midnight','Juniper','Amber','Plum','Lagoon','Ash','Rose'];
const inks=[
 ['240f1b','842335','ce5840','1d3841','e9af54','ffebac'],
 ['101425','213762','466498','382844','e7b95e','fff0bb'],
 ['0e2323','17534d','51856c','791f22','d99645','fae5b5'],
 ['301722','a64c23','ec9a3f','29304f','ffe2a1','fff0c6'],
 ['20132e','542659','985275','27334b','dfa474','ffebc0'],
 ['0d1c38','125776','319a9b','471e31','efb469','f6eccb'],
 ['17191f','34383e','707476','632530','c2aba0','f5eed7'],
 ['351921','a03854','d47876','47233b','efc288','fff2dc']
].map(row=>row.map(h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))));
const titles=[
 'Hearth mat','Windsor lozenge','Nomad rug','Garden rug','Braided rush mat','Hall medallion','Tavern check','Prayer mat',
 'Processional runner','Star court carpet','Stair runner','Orchard carpet','Long gallery runner','Throne room carpet','Merchant carpet','Abbey aisle',
 'Inn drapes','Night sky curtains','Bed chamber hangings','Garden pavilion','Stage velvet','Royal window','Linen partition','Shrine silk',
 'Gate pennant','Order standard','Forked guidon','Guild colours','Watch pennon','Royal standard','Garrison flag','Templar swallowtail',
 'Hall of oaths','Celestial hanging','Mountain clan','Tree of life','River weaving','Malicite court','Keep wall hanging','Wishing stars'
];
const cloth=Object.freeze(Object.fromEntries(titles.flatMap((title,n)=>sizes.map((size,s)=>{
 const g=n>>3,i=n%8,scale=[.72,1,1.34][s],floor=g<2,id='weave'+String(n).padStart(2,'0')+'-'+s;
 const w=+(([ [1.4,1.9,1.7,2.1,1.64,2.32,1.68,1.26],[1.1,2.8,1.04,2.5,1.32,3.08,2.35,1.54],[1.8,2,1.54,2.2,2.72,2.44,1.82,1.34],[.85,1.02,.92,1.15,.78,1.32,1.4,.89],[2.22,2.05,1.75,1.92,2.38,2.64,2.18,1.64]][g][i])*scale).toFixed(3);
 const h=+(([1.03,1.35,1.6,1.46,1.9][g]+[.22,.4,.3,.19,.36,.43,.1,.35][i])*(g===1?2.54:g===3?1.18:1)*scale).toFixed(3);
 return [id,Object.freeze({id,n,g,i,s,title,name:title+' · '+size,family:families[g],floor,w,h,kg:+(.68*w*h).toFixed(2),mode:floor?'horizontal':'fixed'})];
}))));
export const designs=Object.freeze({...cloth,...Wall.designs,...Ware.designs,...Vessels.designs,...Food.designs,...Scribe.designs,...Effects.designs,...Music.designs,...Smith.designs,...Craft.designs,...Lab.designs,...Inn.designs,...Market.designs,...Field.designs,...Jail.designs,...Crypt.designs,...Temple.designs,...Fort.designs,...Loot.designs,...Ruin.designs,...Camp.designs,...Arcane.designs,...Charnel.designs,...Machine.designs,...Botany.designs});
export function defaults(d){
 if(d.botany)return Botany.defaults(d);
 if(d.machine)return Machine.defaults(d);
 if(d.charnel)return Charnel.defaults(d);
 if(d.arcane)return Arcane.defaults(d);
 if(d.camp)return Camp.defaults(d);
 if(d.ruin)return Ruin.defaults(d);
 if(d.loot)return Loot.defaults(d);
 if(d.fort)return Fort.defaults(d);
 if(d.temple)return Temple.defaults(d);
 if(d.crypt)return Crypt.defaults(d);
 if(d.jail)return Jail.defaults(d);
 if(d.field)return Field.defaults(d);
 if(d.market)return Market.defaults(d);
 if(d.inn)return Inn.defaults(d);
 if(d.lab)return Lab.defaults(d);
 if(d.artisan)return Craft.defaults(d);
 if(d.smith)return Smith.defaults(d);
 if(d.music)return Music.defaults(d);
 if(d.effect)return Effects.defaults(d);
 if(d.scribe)return Scribe.defaults(d);
 if(d.meal)return Food.defaults(d);
 if(d.vessel)return Vessels.defaults(d);
 if(d.tableware)return Ware.defaults(d);
 if(d.wallArt)return Wall.defaults(d);
 return {seed:147+d.n*113,crest:4217+d.n*137,pattern:d.i,border:(d.n*5)%6,palette:(d.i+2*d.g)%8,seal:d.g===2?0:d.g===3?1+d.i%4:d.g===4?1+d.i%3:[0,1,0,0,0,3,0,2][d.i],open:d.g===2&&d.i%3!==1};
}
export function check(d,v){
 if(d.botany)return Botany.check(d,v);
 if(d.machine)return Machine.check(d,v);
 if(d.charnel)return Charnel.check(d,v);
 if(d.arcane)return Arcane.check(d,v);
 if(d.camp)return Camp.check(d,v);
 if(d.ruin)return Ruin.check(d,v);
 if(d.loot)return Loot.check(d,v);
 if(d.fort)return Fort.check(d,v);
 if(d.temple)return Temple.check(d,v);
 if(d.crypt)return Crypt.check(d,v);
 if(d.jail)return Jail.check(d,v);
 if(d.field)return Field.check(d,v);
 if(d.market)return Market.check(d,v);
 if(d.inn)return Inn.check(d,v);
 if(d.lab)return Lab.check(d,v);
 if(d.artisan)return Craft.check(d,v);
 if(d.smith)return Smith.check(d,v);
 if(d.music)return Music.check(d,v);
 if(d.effect)return Effects.check(d,v);
 if(d.scribe)return Scribe.check(d,v);
 if(d.meal)return Food.check(d,v);
 if(d.vessel)return Vessels.check(d,v);
 if(d.tableware)return Ware.check(d,v);
 if(d.wallArt)return Wall.check(v);
 if(!v||typeof v!=='object'||Object.keys(v).length!==7||typeof v.open!=='boolean'||(v.open&&d.g!==2))throw Error('Invalid textile');
 for(const [k,max] of Object.entries({seed:999999,crest:999999,pattern:7,border:5,palette:7,seal:4}))
  if(!Number.isInteger(v[k])||v[k]<0||v[k]>max)throw Error('Invalid textile '+k);
 return Object.freeze({...v});
}
function random(seed){
 let a=(seed^0x9e3779b9)>>>0;
 return n=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)%n};
}
// Procedural heraldry. Mirror branches around a central stem and carve counters.
export function mark(seed){
 const rng=random(seed),a=new Uint8Array(33*33);
 function p(x,y,c=1){for(const i of [-1,1])if(Math.abs(x)<=16&&y>=0&&y<33)a[33*y+16+i*x]=c}
 function line(x,y,X,Y,t=0,c=1){
  const len=Math.max(1,Math.abs(x-X),Math.abs(y-Y));
  for(let j=0;j<=len;j++)for(let h=-t;h<=t;h++)for(let k=-t;k<=t;k++)if(Math.abs(h)+Math.abs(k)<=t)p(Math.round(x+(X-x)*j/len)+h,Math.round(y+(Y-y)*j/len)+k,c)
 }
 function gem(x,y,r,c=1){for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++)if(Math.abs(i)+Math.abs(k)<=r)p(x+i,y+k,c)}
 const head=2+rng(4),root=25+rng(5),axis=1+rng(2);
 line(0,head+2,0,root,axis);
 const arms=2+rng(2);
 for(let j=0;j<arms;j++){
  const y=10+j*6+rng(4),x=8+rng(7),tip=Math.max(2,Math.min(29,y-8+rng(13)));
  const bend=3+rng(4),rise=y-3+rng(7);
  line(0,y,bend,rise,1);line(bend,rise,x,tip,1);
  switch(rng(5)){
   case 0:gem(x,tip,2);p(x,tip,0);break;
   case 1:line(x,tip,x,Math.max(1,tip-5),1);break;
   case 2:line(x,tip,x-4,tip);line(x,tip,x,tip+4);break;
   case 3:line(x,tip,x-3,tip+5,1);break;
   default:gem(x,tip,1);
  }
 }
 gem(0,head+1,head);gem(0,head+1,head-2,0);
 const tail=2+rng(3);gem(0,root,tail);if(rng(2))line(0,root-3,6,root+1,1);
 const b=2+rng(3);gem(0,16,b+1);gem(0,16,b-1,0);p(0,16);
 if(rng(2))gem(11,26,1+rng(2));
 return a;
}
export function logo(seed){
 const m=mark(seed),out=new Uint8ClampedArray(33*33*4);
 for(let i=0;i<m.length;i++)if(m[i])out.set([255,232,158,255],4*i);
 return out;
}
const cache=new Map();
export function pixels(d,v,hues={},catalogue=[],weather={},skin=null,skinId=0){
 const key=JSON.stringify([d.id,d.scribe?[v.finish,v.band,v.open]:v,hues,weather,skinId||skin]);
 if(cache.has(key))return cache.get(key);
 if(d.wallArt||d.tableware){
  const art=(d.botany?Botany:d.machine?Machine:d.charnel?Charnel:d.arcane?Arcane:d.camp?Camp:d.ruin?Ruin:d.loot?Loot:d.fort?Fort:d.temple?Temple:d.crypt?Crypt:d.jail?Jail:d.field?Field:d.market?Market:d.inn?Inn:d.lab?Lab:d.artisan?Craft:d.smith?Smith:d.music?Music:d.effect?Effects:d.scribe?Scribe:d.meal?Food:d.vessel?Vessels:d.tableware?Ware:Wall).paint(d,v,hues,catalogue,weather,skin,mark);
  if(cache.size>=80)cache.delete(cache.keys().next().value);
  cache.set(key,art);return art;
 }
 const rng=random(v.seed),N=128,out=new Uint8ClampedArray(N*N*4),a=mark(v.crest);
 const pal=inks[v.palette].slice();
 for(const [i,k] of ['','primary','secondary','fabric','trim','accent'].entries())if(k&&hues[k]&&catalogue[hues[k]])pal[i]=catalogue[hues[k]].rgb;
 const repeat=[12,16,20,24][rng(4)],swap=rng(2),sides=2+rng(3),detail=rng(5),band=7+rng(4),floret=rng(3),offset=rng(4)*3;
 // Mirror a seeded set of small motifs across the four quadrants.
 const knots=Array.from({length:64},()=>rng(6));
 const cut=d.g===3,pleat=d.g===2,rad=d.g>=3?37:26;
 const crease=[13,16,19,23][d.i%4],cy=cut?54:63;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const X=Math.min(x,127-x),Y=Math.min(y,127-y),u=Math.abs(x-63.5),dx=(x-64)*Math.max(1,d.w/d.h),dy=(y-cy)*Math.max(1,Math.min(2.25,d.h/d.w));
  let end=122,side=3;
  if(cut){
   if([0,1,4,5].includes(d.i))end-=Math.floor(u*[.7,.42,.3,.64,.82,.32][d.i]);
   if([2,7].includes(d.i))end-=Math.max(0,35-Math.floor(u*.9));
   if(d.i===3)end-=Math.floor(u/17)%2*10;
   side=8;
  }
  if(pleat){
   end-=Math.round(2*Math.cos(x*6.283/crease));
   if(v.open&&y>12&&u<3+39*Math.sin(Math.min(1,(y-12)/78)*1.95)**1.4)continue;
  }
  const fringe=!pleat&&!cut;
  if(X<side||y<3||y>end){
   if(fringe&&X>=side+2&&(x%4===0||x%4===1)&&y>=1&&y<=126)out.set([...pal[x%4?4:2],255],4*(y*N+x));
   continue;
  }
  let c=1,shade=1;
  const m=Math.min(X-side,y-3,end-y),b=(X-side<Math.min(y-3,end-y)?y:x)+offset;
  const q=Math.abs((b%12)-6),p=m-2;
  const rx=Math.abs((X+offset)%repeat-repeat/2),ry=Math.abs((Y+offset)%repeat-repeat/2);
  const r=rx+ry,k=Math.max(rx,ry),s=repeat/2;
  switch(v.pattern){
   case 0:c=r===s?4:r<s/2?2:r>s+2?3:1;break;
   case 1:c=(k<s*.55||r<s*.8)?4:r===s?2:3;if(k<=s/4)c=1;break;
   case 2:c=[3,1,2,4,2,1][Math.floor(r/sides)%6];break;
   case 3:c=k===s?3:((rx-3)**2+(ry-3)**2<=5?2:r<=2?4:1);break;
   case 4:c=[1,2,1,3,4,3][Math.floor((Y+rx+offset)/sides)%6];break;
   case 5:c=(r===s||k===s-1)?4:r<s*.45?3:1;break;
   case 6:c=(rx<s*.36?1:0)+(ry<s*.36?1:0)+1;if(rx===s-1||ry===s-1)c=4;break;
   case 7:c=r<=1?5:k<=4&&(rx===ry||!rx||!ry)?2:1;break;
  }
  if(detail<3&&r===floret)c=5;
  const knot=knots[Math.floor((Y+offset)/repeat)*8+Math.floor((X+offset)/repeat)];
  if(k<=3){
   if(knot===0&&r===2)c=5;
   if(knot===1&&rx===ry)c=4;
   if(knot===2&&(!rx||!ry))c=2;
   if(knot===3&&r<3)c=r===1?5:3;
   if(knot===4&&k===2)c=3;
  }
  if(swap&&c===2)c=3;else if(swap&&c===3)c=2;
  if(v.seal){
   const rr=Math.hypot(dx,dy),ar=Math.abs(dx),ay=Math.abs(dy);
   const dist=v.seal===1?rr:v.seal===2?Math.max(ar*.99,-dy*1.14,dy*.84+ar*.5):v.seal===3?(ar+ay)*.83:rr;
   if(dist<rad+2)c=v.seal===4?1:dist>=rad?0:dist>rad-3?4:dist>rad-5?0:3;
   const size=rad*(v.seal===3?.63:.76),ax=16+Math.round(dx*16/size),ay2=16+Math.round(dy*16/size);
   if(ax>=0&&ax<33&&ay2>=0&&ay2<33&&a[ay2*33+ax])c=5;
  }
  if(m<band+3){
   c=m===0||m===band+1?0:m===1||m===band||m===band+2?4:3;
   if(p>=0&&m<band){
    const motif=[(p===1&&q<5)||(q===4&&p<5)||(p===4&&q>1),q+Math.abs(p-2)<=2,Math.abs(q-p)<=1,(p===Math.floor(q*.65)||q===2&&p>=3),(q<3?p<2:p>=3),p===1||p===4][v.border];
    if(motif)c=4;
   }
  }
  if(pleat){
   shade*=.72+.26*Math.cos((x+2*Math.sin(y*.034))*6.283/crease);
   if(y<12||v.open&&y>=87&&y<95){c=y%4===0?5:4;shade+=.18}
  }
  if(!d.floor&&y<=6){c=y===3?5:y===6?0:4}
  shade*=.96+((x*13+y*5+v.seed)%11)*.009-(y%3===0?.065:0);
  if(skin)shade*=.82+skin[((y%32)*32+x%32)*4]/650;
  const noise=((x*373+y*701+(x^y)*59+v.seed)%997)/997;
  shade*=1-.035*(weather.dirt||0)-.09*(weather.char||0)+.012*(weather.finish||0);
  if(m<(weather.wear||0)*2&&noise<.18)c=2;
  if(weather.cracks&&noise<weather.cracks*.009)continue;
  const pos=4*(y*128+x);
  for(let j=0;j<3;j++)out[pos+j]=pal[c][j]*shade;
  out[pos+3]=255;
 }
 if(cache.size>=80)cache.delete(cache.keys().next().value);
 cache.set(key,out);return out;
}
