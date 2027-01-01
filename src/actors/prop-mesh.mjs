import {BOOK_BINDINGS,buildBook} from './book-mesh.mjs?v=BK05';
// EQ02: 303 non-equipment, non-reagent template representations.
// Original procedural vertex-coloured geometry. All records are render-only.
import {buildFood} from './food-mesh.mjs?v=IT17';
import {FOOD_DATA} from '../engine/food-data.mjs?v=IT17';
import {buildIT} from './it-props.mjs';
import {buildModern} from './modern-props.mjs';
import {livestockItem} from './livestock-mesh.mjs';
import {farmProduce} from './farm-mesh.mjs?v=IT17';
import {Mesh,rigidMesh} from './equipment-mesh.mjs?v=AR06';
import {propDefinitions as oldDefinitions} from './props-index.mjs?v=IT17';
import {WORKSHOP_MATERIALS} from '../engine/cr02-materials.mjs?v=IT17';
const propDefinitions=Object.freeze({...oldDefinitions,...Object.fromEntries(Object.entries(BOOK_BINDINGS).map(([id,b])=>[id,{master:"BOOK",name:b.name,family:"book",opts:{}}])),'AL-F01-01':{master:'FOOD',name:'Crown Wheat',family:'reagent',opts:{kind:'grain'},alias:null,wood:null,cloth:null},'MX-GF02-academy-focus':{master:'CR02',name:'Lost academy focusing crystal',family:'misc',opts:{kind:'gem',color:'8269d8'}},'MX-GF02-arms-payroll':{master:'CR02',name:'Company payroll ingot',family:'misc',opts:{kind:'ingot',color:'c6bd9b'}},'MX-GF02-unseen-cache':{master:'CR02',name:'Smuggler cache ingot',family:'misc',opts:{kind:'ingot',color:'788496'}},'MX-GF02-veiled-relic':{master:'CR02',name:'Veiled oath crystal',family:'misc',opts:{kind:'gem',color:'6a4b73'}},'MX-GQ-dispatch':Object.freeze({master:'CR02',name:'Sealed courier dispatch',family:'misc',opts:{kind:'dispatch',color:'e3cda0'}}),'MX-UT04-parcel':Object.freeze({master:'CR02',name:'Workshop stock packet',family:'misc',opts:{kind:'cloth',color:'ae9167'}}),...Object.fromEntries(WORKSHOP_MATERIALS.map(r=>[r.id,Object.freeze({master:'CR02',name:r.name,family:'misc',opts:{kind:r.model,color:r.color}})]))});
import {createGeometry} from './fauna.mjs';
export {propDefinitions};
const PI=Math.PI,sin=Math.sin,cos=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s);
const C=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16)/255),shade=(p,k)=>p.map(v=>Math.min(1,v*k));
const gold=C('ba9954'),brass=C('a9884f'),bronze=C('8e653f'),wood=C('846044'),darkwood=C('543b2f'),steel=C('8e9b9e'),paper=C('e3d1a2'),paperDark=C('b8a378'),leather=C('70503b'),dark=C('34363c'),stone=C('8d9292'),ivory=C('d8d3be'),green=C('657f5a'),glass=C('9abdb8'),red=C('ad5552');
const hash=s=>{let h=2166136261;for(let c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const colors=['663b48','354d69','577258','856039','694a77','947446','344e55','8e5148','4d4658','596c64','7c6d58'].map(C);
const potionColors=['b65a4f','bc8852','5884ab','609d86','a27cb1','8ba64d','577ab0','c9984d','836ca1','6ba9ad','985f5b','a28b65','997ba9','56837a','c2ad78','665e96','869e9b','bc6b79','858d55','6989a1'].map(C);
const tiers=['69675d','83775e','a77a49','7c8992','668f88','a583a4','aab8c4','c9a763'].map(C);
const rod=(m,a,b,r,c,n=7)=>m.tube(a,b,r,r,c,n);
function gem(m,q,r,h,c,n=6){let points=[];for(let j=0;j<n;j++)points.push(add(q,[r*cos(j*2*PI/n),0,r*sin(j*2*PI/n)]));for(let i=0;i<n;i++){let j=(i+1)%n;m.tri(add(q,[0,h,0]),points[i],points[j],c);m.tri(add(q,[0,-h*.6,0]),points[j],points[i],shade(c,.78))}}
function bead(m,q,r,c){m.ell(q,[r,r,r],c,7)}
function path(m,pts,r,c,n=6){for(let i=0;i+1<pts.length;i++)rod(m,pts[i],pts[i+1],r,c,n)}
function profile(m,q,rows,c,n=12,cap=true){const ring=rows.map(([y,r])=>Array.from({length:n},(_,i)=>add(q,[r*cos(i*2*PI/n),y,r*sin(i*2*PI/n)])));for(let k=0;k<ring.length-1;k++)for(let j=0;j<n;j++)m.quad(ring[k][j],ring[k][(j+1)%n],ring[k+1][(j+1)%n],ring[k+1][j],c);if(cap){for(let j=1;j<n-1;j++){m.tri(ring[0][0],ring[0][j+1],ring[0][j],c);m.tri(ring.at(-1)[0],ring.at(-1)[j],ring.at(-1)[j+1],c)}}}
function bowl(m,q,r,h,c,lip=gold){profile(m,q,[[0,r*.56],[h*.12,r*.72],[h*.65,r],[h,r]],c,12,false);profile(m,q,[[h,r*.84],[h*.65,r*.78],[h*.22,r*.42]],shade(c,.70),12,true);m.torus(add(q,[0,h,0]),r*.93,r*.07,lip,'y',1,12)}
function ornament(m,q,r,c,style=0,plane='y'){const point=(a,rr)=>plane==='y'?add(q,[cos(a)*rr,0,sin(a)*rr]):add(q,[cos(a)*rr,sin(a)*rr,0]);const n=style%3===0?5:style%3===1?4:8;for(let j=0;j<n;j++){const t=2*PI*j/n,rt=point(t,r),a=point(t+.17,r*.50),b=point(t-.17,r*.50);m.tri(q,a,rt,c);m.tri(q,rt,b,c)}}
function transform(v,fn){const m=new Mesh();m.addVertices(v,fn);return m.v}
const lit=x=>!!(x?.metadata?.utility18?.lit||x?.metadata?.furniture19?.lit);
export function propSignature(x,placed=false){return [x?.templateId??x?.id,x?.materialId,x?.metadata?.dye,lit(x)?1:0,x?.metadata?.soul?1:0,x?.visualFilled?1:0,x?.identified===false?0:1,placed?1:0].join('|')}
function palette(id,d){const seed=hash(d.opts.cover_seed??id),c=d.opts.legendary_color?C(d.opts.legendary_color):colors[seed%colors.length];return {c,h:shade(c,1.28),l:shade(c,.67),seed}}
function book(m,d,p){const {c,h,l,seed}=p,volume=d.opts.volume??0,w=.13+(seed%4)*.008,lng=.18+(seed%5)*.008,t=.038+(seed%5)*.009;
 m.box([0,t/2,0],[w*.91,t*.5,lng*.91],paper);m.box([0,.006,0],[w,.006,lng],c);m.box([0,t+.012,0],[w,.011,lng],c);m.box([-w*.91,t*.52,0],[w*.10,t*.57,lng],l);for(let j=0;j<4;j++){let z=-lng*.70+j*lng*.46;m.box([-w*.91,t*.57,z],[w*.115,t*.61,.011],h)}
 const y=t+.024;for(const a of [-1,1])for(const b of [-1,1]){m.box([a*w*.85,y,b*lng*.84],[.022,.004,.025],gold);gem(m,[a*w*.84,y+.002,b*lng*.82],.012,.008,h,4)}
 for(const s of [-1,1])m.box([s*w*.68,y,lng*.04],[.005,.003,lng*.70],gold);for(const s of [-1,1])m.box([0,y,s*lng*.70],[w*.68,.003,.005],gold);
 ornament(m,[0,y+.004,0],.064,gold,seed%3);if(seed%3===0||d.opts.legendary_emblem){m.torus([0,y+.01,0],.056,.006,gold,'y',1.1,10);gem(m,[0,y+.018,0],.023,.015,h,5)}
 for(let j=0;j<Math.min(4,volume%5);j++)m.box([-.043+j*.023,y+.004,lng*.47],[.008,.004,.008],gold);
 if(seed%4===0)m.box([w*.94,t*.54,0],[.025,t*.48,.030],gold);
}
function parchment(m,d,p){const n=d.name.toLowerCase(),rolled=/scroll|parchment|recipe/.test(n),c=paper;if(rolled){rod(m,[-.13,.035,0],[.13,.035,0],.035,c,10);rod(m,[-.14,.035,0],[.14,.035,0],.014,paperDark);m.torus([0,.035,0],.038,.006,p.c,'x',1,10);m.box([0,.03,.038],[.035,.009,.016],red)}else{m.box([0,.006,0],[.15,.006,.21],c);m.box([0,.013,0],[.14,.002,.20],shade(c,.95));for(let i=0;i<6;i++)m.box([-.02,.017,-.13+i*.035],[.095-(i%3)*.014,.001,.004],paperDark);m.ell([.090,.02,.13],[.028,.008,.028],red,8);ornament(m,[.09,.030,.13],.020,gold,p.seed%3)}}
function bottle(m,id,d,p,x){
 const n=d.name.toLowerCase(),jar=/jar/.test(n),clay=/clay/.test(n),decanter=/decanter/.test(n),small=/extract|oil|holy water|drug|skywake|dream|haze|reverie/.test(n),container=d.family==='container',r=jar?.10:decanter?.105:small?.046:.070,h=jar?.21:decanter?.25:small?.16:.23;
 let pcol=id.startsWith('MX-P')?potionColors[(+id.slice(4)||0)%potionColors.length]:id==='MX-AL03-extract'?C('7e568d'):id==='MX-AL03-draught'?C('437e9c'):id==='MX-D-tonic'?C('b35451'):n.includes('holy')?C('8ebfc2'):n.includes('oil')?C('c69a4f'):p.c;
 if(x.identified===false&&!container)pcol=C('728a86');let neutral=clay?C('b6845c'):container&&!x.visualFilled?glass:pcol;
 const neck=jar?r*.67:r*.32,top=jar?h*.84:h*.82;
 profile(m,[0,0,0],[[0,.67*r],[h*.10,r*.94],[h*.42,r],[h*.58,r*.94],[h*.73,neck],[top,neck]],neutral,10);
 profile(m,[0,0,0],[[top-.015,neck*1.10],[h,neck*1.10]],clay?shade(neutral,.75):glass,9);
 m.tube([0,h-.005,0],[0,h+.022,0],neck*.85,neck*.86,clay?darkwood:leather,8);
 if(clay)m.torus([0,h*.56,0],r*.95,.006,paperDark,'y');
 else{m.box([0,h*.39,r*.96],[r*.52,h*.15,.004],paper);ornament(m,[0,h*.40,r*.966+.004],r*.25,pcol,x.identified===false?0:p.seed%3,'z');m.torus([0,h*.75,0],neck*1.1,.004,gold,'y',1,10)}
 if(decanter)gem(m,[0,h+.035,0],neck*.83,.035,steel,5);
}
function bag(m,d,p){const n=d.name.toLowerCase(),large=/large|grain/.test(n),back=/backpack/.test(n),r=large?.19:.13,h=large?.34:.24;
 if(back){m.box([0,.15,0],[.145,.14,.088],p.c);m.ell([0,.28,.006],[.145,.07,.095],p.h,9);m.box([0,.17,.097],[.115,.075,.025],leather);for(let s of [-1,1]){m.box([s*.085,.17,.122],[.016,.085,.009],darkwood);m.box([s*.085,.17,.134],[.023,.025,.006],gold);path(m,[[s*.11,.28,-.08],[s*.13,.23,-.145],[s*.12,.04,-.13]],.015,leather)}}
 else{profile(m,[0,0,0],[[0,r*.62],[.045,r*.93],[h*.55,r],[h*.80,r*.70],[h*.91,r*.38],[h,r*.52]],n.includes('grain')?paperDark:p.c,10);m.torus([0,h*.91,0],r*.40,.014,paperDark,'y',1,10);rod(m,[0,h*.91,0],[.11,h*.83,.025],.012,paperDark);rod(m,[0,h*.91,0],[-.07,h*.80,.06],.011,paperDark);for(let j=0;j<3;j++)rod(m,[0,.08+j*.04,r*.96],[.06,.09+j*.04,r*.88],.004,p.l)}
}
function chest(m,d,p){const big=/large/.test(d.name.toLowerCase()),w=big?.32:.22,z=big?.23:.15,h=big?.27:.19;m.box([0,h*.45,0],[w,h*.45,z],wood);m.ell([0,h*.87,0],[w,.11,z],wood,10);for(const s of [-1,1]){m.box([s*w*.70,h*.45,z+.008],[.023,h*.43,.010],steel);m.box([s*w*.70,h*.87,0],[.023,.019,z*.95],steel);m.box([s*w*.70,h*.43,-z-.008],[.023,h*.43,.010],steel)}m.box([0,h*.73,z+.015],[.038,.043,.012],gold);m.box([0,h*.73,z+.029],[.008,.016,.005],dark);m.box([0,h*.52,z+.006],[w,.012,.008],darkwood)}
function key(m,d,p){const c=d.opts.legendary_color?p.c:brass;m.torus([0,.019,-.14],.065,.012,c,'y',.9,12);rod(m,[0,.019,-.095],[0,.019,.135],.014,c);m.box([.034,.019,.11],[.035,.014,.032],c);m.box([.018,.019,.145],[.018,.013,.022],c);m.box([-.022,.019,.075],[.021,.012,.016],c);if(d.opts.legendary_color)gem(m,[0,.026,-.14],.024,.018,p.h,5)}
function candle(m,q,s,x,c=ivory){m.tube(q,add(q,[0,s*.18,0]),s*.032,s*.029,c,9);rod(m,add(q,[0,s*.18,0]),add(q,[0,s*.195,0]),s*.005,dark,5);if(lit(x)){gem(m,add(q,[0,s*.226,0]),s*.022,s*.048,C('edb951'),6);gem(m,add(q,[0,s*.218,0]),s*.012,s*.026,C('fff0b2'),5)}}
function candleStand(m,d,x){let large=d.name.toLowerCase().includes('candelabra');if(large){m.tube([0,0,0],[0,.035,0],.13,.09,brass,12);rod(m,[0,.035,0],[0,.49,0],.025,brass);for(let s of [-1,1]){path(m,[[0,.24,0],[s*.14,.24,0],[s*.19,.39,0]],.019,brass);m.tube([s*.19,.39,0],[s*.19,.42,0],.045,.056,gold,8);candle(m,[s*.19,.42,0],1.24,x)}m.tube([0,.49,0],[0,.52,0],.042,.054,gold,8);candle(m,[0,.52,0],1.12,x)}else{m.tube([0,0,0],[0,.023,0],.066,.050,brass,10);candle(m,[0,.025,0],1,x,d.name.toLowerCase().includes('holy')?paper:ivory);if(/holy/i.test(d.name))m.torus([0,.085,0],.032,.005,gold,'y',1,10)}}
function telescope(m,p){rod(m,[0,.075,-.19],[0,.075,.17],.041,bronze,10);rod(m,[0,.075,-.15],[0,.075,.23],.035,darkwood,10);for(let j=0;j<3;j++)rod(m,[0,.075,-.14+j*.12],[0,.075,-.115+j*.12],.047,brass,10);rod(m,[0,.075,.20],[0,.075,.25],.054,gold,12);m.tube([0,.075,.251],[0,.075,.26],.041,.041,glass,10);rod(m,[0,.075,-.22],[0,.075,-.19],.025,brass)}
function scales(m){m.tube([0,0,0],[0,.035,0],.105,.075,bronze,10);rod(m,[0,.025,0],[0,.34,0],.020,gold);rod(m,[-.18,.31,0],[.18,.31,0],.015,gold);gem(m,[0,.35,0],.025,.034,gold,6);for(let s of [-1,1]){for(let j=0;j<3;j++){let a=j*2*PI/3;rod(m,[s*.17,.31,0],[s*.17+.076*cos(a),.145,.076*sin(a)],.006,brass,5)}bowl(m,[s*.17,.107,0],.08,.030,brass,gold)}}
function bell(m,p){profile(m,[0,0,0],[[0,.13],[.023,.145],[.065,.10],[.15,.072],[.195,.042]],brass,12,false);m.torus([0,.020,0],.137,.010,gold,'y');m.tube([0,.195,0],[0,.25,0],.025,.022,darkwood,7);bead(m,[0,.25,0],.032,brass);rod(m,[0,.10,0],[0,-.018,0],.012,dark);bead(m,[0,-.02,0],.027,steel)}
function token(m,d,p){const n=d.name.toLowerCase();if(d.master==='P14'){m.box([0,.055,0],[.11,.055,.085],stone);m.tube([0,.11,0],[0,.34,0],.060,.073,p.c,7);m.ell([0,.37,0],[.096,.08,.055],p.h,8);for(let s of [-1,1])m.tube([s*.04,.25,0],[s*.13,.40,0],.040,.012,gold,5);ornament(m,[0,.37,.055],.040,gold,p.seed%3,'z');return}
 const c=n.includes('ward')?C('9b7657'):p.c;m.torus([0,.013,0],.095,.006,leather,'y',1.05,12);m.tube([0,.005,.095],[0,.025,.095],.053,.050,c,9);ornament(m,[0,.028,.095],.039,gold,p.seed%3);if(n.includes('mark')||n.includes('symbol'))gem(m,[0,.034,.095],.024,.018,p.h,5)}
function crystal(m,id,d,p,x){const n=d.name.toLowerCase(),map={ruby:'ab3544',emerald:'3c9472',sapphire:'3d6fa4',diamond:'c2d9e2',jade:'78ad85',turquoise:'4aada7',malachite:'538b61',amber:'c9944d',quartz:'bac8cd'},k=Object.keys(map).find(k=>n.includes(k)),c=k?C(map[k]):p.c;if(/vessel/i.test(n)){m.tube([0,0,0],[0,.038,0],.075,.06,brass,10);gem(m,[0,.13,0],.080,.12,x.metadata?.soul?C('ad9ade'):glass,6);m.torus([0,.09,0],.073,.012,gold,'y');m.tube([0,.20,0],[0,.23,0],.045,.036,brass,8);return}if(/heart|star/.test(n)){const R=.115;gem(m,[0,.11,0],R,.11,c,6);for(let j=0;j<5;j++){let a=j*2*PI/5;gem(m,[R*cos(a),.11,R*sin(a)],.044,.072,p.h,4)}return}gem(m,[0,.07,0],.076,.095,c,7);if(/quartz|malachite/.test(n))for(let j=0;j<3;j++){let a=j*2*PI/3;gem(m,[.065*cos(a),.05,.065*sin(a)],.036,.065,shade(c,.85),5)}}
function scarab(m,p){m.ell([0,.035,0],[.067,.035,.10],p.c,9);m.ell([0,.035,.087],[.039,.026,.032],gold,8);m.box([0,.066,-.015],[.006,.004,.075],gold);for(let s of [-1,1])for(let j=0;j<3;j++)path(m,[[s*.045,.025,.045-j*.045],[s*.083,.021,.05-j*.045],[s*.10,.012,.025-j*.045]],.008,gold,5)}
function prayerBeads(m,p){const n=18; m.torus([0,.015,0],.13,.004,leather,'y',.75,n);for(let j=0;j<n;j++){let t=j*2*PI/n;bead(m,[.13*cos(t),.018,.10*sin(t)],.020,j%5?wood:gold)}bead(m,[0,.025,.145],.027,brass);rod(m,[0,.025,.16],[0,.025,.21],.009,leather);m.tube([0,.025,.19],[0,.026,.22],.016,.026,p.c,6)}
function alchemy(m,d,p){const t=d.opts.tier??1,k=d.opts.apparatus_kind??0,c=tiers[(t-1)%8],r=.12+.004*t,trim=t>=6?gold:shade(c,1.35);
 if(d.master==='A01'){bowl(m,[0,0,0],r,.13,c,trim);const a=[-.04,.105,.015],b=[.15,.225,.025];m.tube(a,b,.037,.022,c,9);m.ell(b,[.032,.035,.032],trim,8);if(t>=4)m.torus([0,.052,0],r*.80,.008,trim,'y');return}
 if(d.master==='A02'){
  const q=[-.08,.12,0];m.ell(q,[r,.12,r*.90],glass,12);m.tube([-.08,.18,0],[-.08,.29,0],.044,.035,glass,9);m.tube([-.08,.29,0],[-.08,.31,0],.048,.044,trim,8);const pts=k===1?[[-.08,.29,0],[.07,.33,0],[.18,.24,0],[.24,.12,0]]:[[-.08,.29,0],[.03,.39,0],[.20,.39,0],[.25,.18,0]];path(m,pts,.025,glass,8);m.ell([.24,.071,0],[.071,.067,.068],shade(glass,.85),9);rod(m,[.24,.125,0],[.24,.17,0],.024,trim);
  if(k===4){m.ell([.27,.07,-.12],[.055,.062,.05],C('6a805c'),8);path(m,[[.24,.14,0],[.27,.17,-.06],[.27,.12,-.12]],.014,trim,6);gem(m,[-.08,.32,0],.027,.043,C('9db15d'),5)}if(k===2||k===4){m.box([-.08,.018,0],[.145,.018,.14],c);for(let s of [-1,1])rod(m,[s*.16,.03,0],[s*.16,.30,0],.013,trim);rod(m,[-.16,.29,0],[.16,.29,0],.013,trim)}return}
 if(d.master==='A03'){m.box([0,.042,0],[.14,.042,.13],c);m.box([0,.095,.0],[.115,.011,.11],dark);if(k===3){m.tube([0,.085,0],[0,.22,0],.102,.092,c,10);m.torus([0,.218,0],.09,.014,trim,'y');bowl(m,[0,.16,0],.072,.07,stone,trim);m.box([0,.14,.098],[.055,.041,.009],dark);gem(m,[0,.14,.109],.029,.045,C('cf8752'),5)}else{bowl(m,[0,.11,0],.095,.09,c,trim);for(let s of [-1,1])rod(m,[s*.07,.10,0],[s*.14,.22,0],.014,trim)}return}
 if(d.master==='A04'){m.box([0,.025,0],[.17,.025,.13],c);rod(m,[-.13,.05,0],[-.13,.34,0],.015,trim);rod(m,[.13,.05,0],[.13,.29,0],.015,trim);m.ell([-.07,.20,0],[.082,.09,.08],glass,10);m.tube([-.07,.25,0],[-.07,.35,0],.025,.025,glass,9);let pts=[];for(let j=0;j<=20;j++){let u=j/20,t0=u*PI*5;pts.push([.07+.050*cos(t0),.35-u*.22,.05*sin(t0)])}path(m,pts,.014,trim,6);path(m,[[-.07,.35,0],[.07,.35,0],pts[0]],.016,glass,7);m.ell([.075,.093,0],[.058,.056,.052],p.c,8);if(k===6){bowl(m,[.12,.11,.06],.066,.06,glass,trim);gem(m,[.12,.205,.06],.045,.095,trim,5);for(let j=0;j<3;j++)gem(m,[.12+.03*cos(j*2.1),.18,.06+.035*sin(j*2.1)],.023,.048,glass,5)}}
}
function flower(m,q,h,col,seed=0){rod(m,q,add(q,[.013,h,0]),.009,green,5);for(let s of [-1,1]){const v=add(q,[0,h*.35,0]),t=add(v,[s*.10,.07,.015]);m.tri(v,add(t,[0,.025,0]),t,green);m.tri(v,t,add(t,[0,-.025,0]),shade(green,.77))}const top=add(q,[.013,h,0]);for(let j=0;j<5;j++){let a=j*2*PI/5+seed;m.ell(add(top,[.034*cos(a),.006,.034*sin(a)]),[.038,.019,.028],col,6)}bead(m,add(top,[0,.015,0]),.021,gold)}
function skull(m,p,q=[0,0,0]){m.ell(add(q,[0,.11,0]),[.092,.108,.082],ivory,10);m.ell(add(q,[0,.04,.055]),[.073,.045,.046],ivory,8);for(const s of [-1,1])m.ell(add(q,[s*.035,.12,.078]),[.028,.031,.012],dark,8);m.ell(add(q,[0,.083,.086]),[.019,.027,.009],dark,7);for(let j=0;j<5;j++)m.box(add(q,[(j-2)*.024,.045,.096]),[.009,.013,.009],ivory)}
function horse(m,d,p){const c=C('82634b'),h=C('b59a77'),l=darkwood;m.ell([0,1.06,-.09],[.31,.35,.76],c,10);m.ell([0,1.13,.37],[.28,.36,.31],c,10);m.tube([0,1.25,.36],[0,1.71,.62],.23,.135,c,9);m.ell([0,1.70,.78],[.16,.21,.29],c,9);m.ell([0,1.57,1.00],[.13,.126,.21],h,8);for(let s of [-1,1]){m.tube([s*.09,1.84,.68],[s*.12,2.00,.71],.054,.006,c,5);m.ell([s*.137,1.76,.86],[.019,.021,.025],dark,6);for(let t of [-1,1]){const a=[s*.20,1.03,t*.51],b=[s*.20,.54,t*.51+.02],f=[s*.20,.09,t*.51];m.tube(a,b,.102,.071,c,8);m.tube(b,f,.061,.039,c,7);m.box([s*.20,.045,t*.51+.027],[.058,.045,.08],dark)}}for(let j=0;j<5;j++)m.tube([0,1.34+j*.10,.32+j*.057],[0,1.41+j*.10,.20+j*.057],.063,.008,l,6);path(m,[[0,1.21,-.77],[0,.91,-.96],[0,.62,-1.03]],.055,l,7)}
function furniture(m,d,p,placed){
 const o=d.opts,k=d.master,w=o.w||.8,z=o.d||o.length||.65,h=o.h||o.height||.7,c=d.wood?.length?C(d.wood[0]):wood,hi=d.wood?.length?C(d.wood[1]):shade(c,1.25),lo=d.wood?.length?C(d.wood[2]):darkwood,cloth=d.cloth?C(d.cloth):p.c;
 const legs=(h0,th=.07)=>{for(let s of [-1,1])for(let t of [-1,1])m.box([s*(w/2-th),h0/2,t*(z/2-th)],[th*.5,h0/2,th*.5],c)};
 if(k==='P20'){legs(.33,.10);m.box([0,.28,0],[w*.5,.10,z*.5],c);m.box([0,.42,0],[w*.47,.075,z*.47],ivory);m.box([0,.51,.17],[w*.46,.043,z*.37],cloth);m.box([0,.54,-z*.34],[w*.40,.055,z*.13],paper);m.box([0,h*.5,-z/2+.04],[w/2,h/2,.045],c);m.box([0,h,-z/2+.04],[w/2,.04,.06],hi);m.box([0,.28,z/2-.04],[w/2,.28,.043],c);return}
 if(k==='P21'){legs(h-.09,w>1?.12:.075);m.box([0,h-.05,0],[w/2,.05,z/2],hi);for(let i=0;i<4;i++)m.box([(-.375+i*.25)*w,h+.001,0],[.004,.002,z*.46],lo);m.box([0,h-.14,0],[w*.45,.045,z*.45],c);return}
 if(k==='P22'){legs(.47,.075);m.box([0,.47,0],[w*.5,.045,z*.5],hi);for(let s of [-1,1])m.box([s*(w/2-.045),.73,-z/2+.035],[.035,.24,.04],c);m.box([0,.96,-z/2+.035],[w/2,.045,.045],hi);for(let i=-1;i<=1;i++)m.box([i*w*.23,.72,-z/2+.035],[.025,.20,.03],c);return}
 if(k==='P23'){m.ell([0,h*.51,0],[w*.51,h*.51,z*.51],cloth,10);m.torus([0,h*.45,0],w*.46,.012,p.h,'y',z/w);return}
 if(k==='P24'){m.box([0,.06,0],[w/2,.06,z/2],lo);m.box([0,h*.48,0],[w*.39,h*.37,z*.37],stone);m.box([0,h-.07,0],[w/2,.07,z/2],hi);m.box([0,.43,z*.38],[.19,.17,.009],red);ornament(m,[0,.43,z*.39],.13,gold,1,'z');return}
 if(k==='P25'){m.tube([0,0,0],[0,.10,0],w*.41,w*.35,stone,10);m.tube([0,.10,0],[0,h*.69,0],w*.18,w*.26,stone,8);bowl(m,[0,h*.66,0],w*.48,h*.33,stone,steel);m.tube([0,h*.82,0],[0,h*.825,0],w*.34,w*.34,C('609fa8'),12);return}
 if(k==='P15'){m.tube([0,0,0],[0,.055,0],w*.36,w*.29,c,10);rod(m,[0,.05,0],[0,.19,0],.027,brass);const r=w*.39,q=[0,h*.57,0];m.ell(q,[r,r,r],C('547c89'),12);for(let j=0;j<7;j++){const a=j*2.4;m.ell(add(q,[r*.78*cos(a),r*.35*sin(j),r*.75*sin(a)]),[r*.29,r*.23,r*.21],green,7)}m.torus(q,r*1.10,.010,brass,'z',1.04,16);return}
 if(k==='P16'){m.box([0,h/2,0],[w/2,h/2,.022],c);m.box([0,h/2,.025],[w*.44,h*.44,.006],p.c);for(let s of [-1,1]){m.box([s*w*.46,h/2,.036],[w*.034,h*.48,.012],gold);m.box([0,h/2+s*h*.46,.036],[w*.48,h*.034,.012],gold)}ornament(m,[0,h*.60,.038],Math.min(w,h)*.28,paper,2,'z');for(let j=0;j<3;j++)m.tri([-.4*w,h*.16,.04],[(-.2+j*.24)*w,h*(.45+j*.10),.04],[.4*w,h*.16,.04],j%2?green:p.l);return}
 if(k==='P17'){if(!placed){const size=Math.min(.48,w*.35);m.box([0,.035,0],[size,.035,.18],cloth);m.box([0,.088,0],[size*.96,.026,.175],p.h);m.box([0,.13,0],[size*.93,.018,.159],cloth);m.box([0,.15,.12],[size*.91,.006,.025],gold);return}
  const wall=o.anchor==='wall';if(wall){rod(m,[-w/2-.04,h,0],[w/2+.04,h,0],.024,wood);for(let i=0;i<8;i++){let x=-w/2+(i+.5)*w/8;m.box([x,h*.48,i%2?.018:-.012],[w/16,h*.48,.017],i%2?cloth:p.l)}m.box([0,.035,.025],[w/2,.025,.012],gold);ornament(m,[0,h*.57,.046],Math.min(w,h)*.22,p.h,2,'z')}
  else{m.box([0,.014,0],[w*.5,.014,z*.5],cloth);m.box([0,.03,0],[w*.44,.004,z*.44],p.h);m.box([0,.036,0],[w*.38,.004,z*.38],cloth);ornament(m,[0,.043,0],Math.min(w,z)*.28,gold,2);for(let s of [-1,1])for(let j=0;j<9;j++)rod(m,[-w*.42+j*w*.105,.019,s*z*.5],[-w*.42+j*w*.105,.015,s*(z*.5+.06)],.006,p.h,4)}return}
 if(k==='D01'){m.box([0,.055,0],[w*.44,.055,z*.44],stone);const g=createGeometry({id:'MX-B177',stats:{heightM:h*.86}},'statue-'+d.name,{time:0});m.addVertices(g.vertices,(x,y,z)=>[x*.75,y+.11,z*.75]);return}
 if(k==='R02'||k==='R04'){m.tube([0,0,0],[0,.14,0],w*.26,w*.37,bronze,10);m.tube([0,.14,0],[0,.16,0],w*.37,w*.36,darkwood,10);if(k==='R04'){for(let i=0;i<5;i++){let a=i*2.4;flower(m,[.09*cos(a),.16,.09*sin(a)],h*.66+i*.025,colors[(p.seed+i)%colors.length],i)}}else for(let i=0;i<8;i++){let a=i*2.4,y=.18+h*.5+(i%3)*.11;m.tube([0,.16,0],[.22*cos(a),y,.22*sin(a)],.018,.008,wood,5);m.ell([.22*cos(a),y,.22*sin(a)],[.15,.18,.15],i%2?green:shade(green,.77),7)}return}
}
function vessel(m,d,p){const o=d.opts,w=o.w||1.3,L=o.length||2.2,h=o.height||1.2;if(d.master==='P18'){m.box([0,.63,0],[w*.43,.10,L*.43],wood);for(let s of [-1,1]){m.box([s*w*.43,.89,0],[.06,.19,L*.43],darkwood);for(let t of [-1,1])m.box([0,.89,t*L*.43],[w*.43,.19,.05],wood);m.torus([s*w*.50,.39,-.12],.35,.045,darkwood,'x',1,14);m.torus([s*w*.50,.39,-.12],.29,.022,steel,'x',1,12);for(let j=0;j<6;j++){const a=j*2*PI/6;rod(m,[s*w*.50,.39,-.12],[s*w*.50,.39+.30*cos(a),-.12+.30*sin(a)],.025,wood)}rod(m,[s*.31,.60,L*.36],[s*.31,.56,L*.79],.045,wood)}return}
 const pts=[[-w*.50,-L*.32],[0,-L*.50],[w*.50,-L*.32],[w*.50,L*.32],[0,L*.50],[-w*.50,L*.32]],deck=h*.24,bottom=.07;for(let j=0;j<pts.length;j++){let a=pts[j],b=pts[(j+1)%pts.length];m.quad([a[0],deck,a[1]],[b[0],deck,b[1]],[b[0]*.60,bottom,b[1]*.80],[a[0]*.60,bottom,a[1]*.80],wood);rod(m,[a[0],deck,a[1]],[b[0],deck,b[1]],w*.025,brass)}for(let j=0;j<pts.length;j++){let a=pts[j],b=pts[(j+1)%pts.length];m.tri([0,deck*.52,0],[a[0]*.75,deck*.52,a[1]*.8],[b[0]*.75,deck*.52,b[1]*.8],darkwood)}
 for(let j=-1;j<=1;j++)m.box([0,deck*.68,j*L*.22],[w*.39,.045,w*.075],wood);
 if(/ship|galley/i.test(d.name)){m.box([0,deck*.85,-L*.26],[w*.31,deck*.16,L*.13],darkwood);rod(m,[0,deck*.52,0],[0,h,0],w*.035,wood,8);rod(m,[-w*.78,h*.89,0],[w*.78,h*.89,0],w*.022,wood);const tl=[-w*.72,h*.88,.04],tr=[w*.72,h*.88,.04],br=[w*.56,h*.39,.20],bl=[-w*.56,h*.39,.20];m.quad(tl,tr,br,bl,paper);m.quad(bl,br,tr,tl,paperDark);ornament(m,[0,h*.65,.21],w*.25,red,2,'z');if(/galley/i.test(d.name))for(let s of [-1,1])for(let j=-3;j<=3;j++){const q=[s*w*.40,deck*.75,j*L*.085],tip=[s*w*.85,deck*.12,j*L*.085+.15];rod(m,q,tip,.035,wood);m.ell(tip,[.14,.033,.13],wood,7)}}else for(let s of [-1,1])rod(m,[s*w*.30,deck*.74,.14],[s*w*.84,.05,.45],.025,wood)
}
function misc(m,id,d,p){const k=d.master,n=d.name.toLowerCase();if(k==='C14'){for(let j=0;j<2;j++)m.torus([0,.025+j*.042,0],.060,.012,/fancy/.test(n)?gold:p.c,'y',1.02,12);return}
 if(k==='J01'){let r=/bracer/.test(n)?.061:.055,c=/leather/.test(n)?leather:/copper/.test(n)?bronze:gold;m.torus([0,.027,0],r,.012,c,'y',1,12);if(/bracer/.test(n)){profile(m,[0,0,0],[[0,r],[.07,r*1.04]],c,10,false);m.torus([0,.073,0],r,.008,p.h,'y')}return}
 if(k==='D01'){if(/skull/.test(n)||d.opts.legendary_emblem){skull(m,p);return}const template=/skeleton/.test(n)?'MX-B116':'MX-B121',g=createGeometry({id:template,stats:{heightM:1.68}},'object-'+id,{dead:true,age:420});m.addVertices(g.vertices);return}
 if(k==='R01'){for(let j=0;j<5;j++){let x=(j-2)*.026;rod(m,[x,.02,-.15],[x+(j%2)*.03,.025,.15],/thatch/.test(n)?.008:.021,/thatch/.test(n)?paperDark:wood,6)}m.torus([0,.025,0],.062,.006,leather,'z',.7);return}
 if(k==='R04'){flower(m,[0,.005,0],.24,d.opts.legendary_color?p.c:red,0);return}
 if(k==='R18'){m.ell([0,.033,0],[.025,.03,.09],C('b98a76'),8);m.box([0,.057,.052],[.014,.006,.023],ivory);return}
 if(k==='R21'){rod(m,[-.065,.046,0],[.065,.046,0],.047,paper,10);m.torus([.068,.046,0],.030,.007,paperDark,'x');m.box([0,.013,.086],[.065,.013,.055],paper);return}
 if(k==='R22'){const c=/brass/.test(n)?brass:/glass/.test(n)?glass:/brick/.test(n)?red:stone;for(let j=0;j<4;j++){let a=j*2.4;gem(m,[.06*cos(a),.04,.06*sin(a)],.045,.06+(j%2)*.03,c,5)}return}
 if(k==='W01'){const g=rigidMesh({templateId:'MX-I113',materialId:'MX-M02'});m.addVertices(g,(x,y,z)=>[x,z,y]);return}
}
function craftMaterial(m,d){
 const c=C(d.opts.color),hi=shade(c,1.24),lo=shade(c,.73);
 if(d.opts.kind.startsWith('herd-')){livestockItem(m,d.opts.kind.slice(5),d.opts.color);return}
 if(d.opts.kind.startsWith('farm-')){farmProduce(m,d.opts.kind.slice(5),d.opts.color);return}
 switch(d.opts.kind){
 case 'ingot':{const w=.16,z=.075,h=.058,low=[[-w,0,-z],[w,0,-z],[w,0,z],[-w,0,z]],top=[[-w*.79,h,-z*.74],[w*.79,h,-z*.74],[w*.79,h,z*.74],[-w*.79,h,z*.74]];for(let j=0;j<4;j++){const k=(j+1)%4;m.quad(low[j],low[k],top[k],top[j],j%2?lo:c)}m.quad(...top,hi);m.quad(...low,lo);m.box([0,h+.002,0],[.037,.002,.016],lo);break}
 case 'sack':m.ell([0,.09,0],[.11,.09,.075],c,9);m.tube([0,.15,0],[0,.19,0],.052,.029,hi,7);m.torus([0,.165,0],.039,.008,lo,'y');break;
 case 'bread':m.ell([0,.07,0],[.16,.065,.084],c,10);for(const x of [-.065,0,.065])m.box([x,.126,0],[.012,.004,.045],hi);break;
 case 'tart':m.tube([0,.005,0],[0,.035,0],.14,.145,C('c58b46'),12);m.tube([0,.035,0],[0,.055,0],.12,.12,C('9a394e'),12);for(const x of [-.07,0,.07])m.box([x,.061,0],[.018,.008,.105],hi);for(const z of [-.065,0,.065])m.box([0,.067,z],[.105,.008,.018],hi);break;
 case 'stew':m.tube([0,.003,0],[0,.09,0],.075,.14,C('936846'),10);m.tube([0,.09,0],[0,.095,0],.119,.119,C('849358'),10);for(const x of [-.047,.036])m.ell([x,.103,0],[.03,.017,.035],C('c7ad65'),5);break;
 case 'compost':for(let j=0;j<7;j++)gem(m,[(j%3-1)*.067,.035,((j/3|0)-1)*.05],.053,.038,j%3?c:C('83824a'),5);break;
 case 'coal':for(let j=0;j<4;j++)gem(m,[(j%2-.5)*.10,.045,((j>>1)-.5)*.1],.076,.06,j%2?c:lo,5);break;
 case 'hide':{const pts=[[-.16,.01,-.10],[-.09,.015,-.15],[-.04,.012,-.10],[.06,.012,-.12],[.15,.012,-.05],[.11,.016,.04],[.16,.012,.13],[.03,.01,.10],[-.07,.012,.14],[-.13,.018,.06]];for(let j=0;j<pts.length;j++)m.tri([0,.023,0],pts[j],pts[(j+1)%pts.length],j%3?c:hi);m.tube([-.12,.025,-.03],[.10,.025,-.015],.016,.015,lo,6);break}
 case 'fiber':for(let j=0;j<8;j++)rod(m,[(j-4)*.014,.02,-.14],[(j-4)*.018,.03,.14+(j%2)*.012],.007,j%2?hi:c,5);m.torus([0,.03,0],.060,.007,lo,'z',.55);break;
 case 'spool':rod(m,[0,0,0],[0,.12,0],.04,lo,8);m.tube([0,.016,0],[0,.10,0],.06,.06,c,10);for(let j=0;j<6;j++)m.torus([0,.020+j*.014,0],.058,.003,hi,'y');m.tube([0,0,0],[0,.014,0],.065,.065,lo,10);m.tube([0,.105,0],[0,.12,0],.065,.065,lo,10);break;
 case 'dispatch':m.box([0,.015,0],[.14,.014,.095],paper);m.box([0,.032,0],[.137,.004,.091],paperDark);m.tri([-.14,.038,-.095],[.14,.038,-.095],[0,.04,.045],paper);m.box([0,.045,.045],[.028,.008,.022],red);m.box([0,.054,.045],[.012,.003,.011],gold);break;
 case 'cloth':for(let j=0;j<3;j++)m.box([j*.008,.013+j*.016,j*.008],[.14,.008,.10],j%2?hi:c);m.box([0,.057,0],[.13,.005,.025],lo);break;
 case 'rope':for(let j=0;j<4;j++)m.torus([0,.014+j*.021,0],.105,.012,j%2?c:hi,'y',.85,16);rod(m,[.09,.03,.04],[.17,.018,.11],.015,lo,6);break;
 case 'gem':gem(m,[0,.07,0],.09,.10,c,7);gem(m,[.08,.04,.05],.035,.045,hi,5);break;
 case 'wax':for(let j=0;j<2;j++)m.box([j*.08-.04,.03,j*.02],[.06,.03,.085],j?hi:c);break;
 case 'board':for(let j=0;j<2;j++)m.box([0,.017+j*.032,0],[.14,.015,.075],j?hi:c);for(const z of [-.04,.03])m.box([0,.065,z],[.13,.001,.003],lo);break;
 case 'plate':m.box([0,.012,0],[.145,.012,.095],c);for(const a of [-1,1])for(const b of [-1,1])m.tube([a*.11,.024,b*.07],[a*.11,.029,b*.07],.011,.011,lo,6);break;
 case 'gear':m.torus([0,.024,0],.078,.023,c,'y',1,12);for(let j=0;j<10;j++){const a=j*2*PI/10;m.box([cos(a)*.105,.024,sin(a)*.105],[.019,.022,.020],j%2?hi:c)}break;
 case 'spring':{let pts=[];for(let j=0;j<=36;j++){const a=j*PI/6;pts.push([cos(a)*.045,j*.003,sin(a)*.045])}path(m,pts,.008,c);break}
 case 'lens':m.ell([0,.026,0],[.10,.023,.10],c,12);m.torus([0,.022,0],.095,.008,hi,'y');break;
 case 'relay':m.box([0,.025,0],[.11,.025,.09],lo);m.box([0,.071,0],[.05,.021,.05],c);for(const a of [-1,1])rod(m,[a*.06,.045,0],[a*.13,.045,0],.015,hi);break;
 case 'chain':for(let j=0;j<3;j++)m.torus([(j-1)*.087,.025+(j%2)*.012,0],.048,.009,c,j%2?'z':'y',.68,12);break;
 }
}
function build(m,id,d,x,placed){if(BOOK_BINDINGS[id])return buildBook(m,BOOK_BINDINGS[id]);if(FOOD_DATA[id])return buildFood(m,FOOD_DATA[id]);const p=palette(id,d),k=d.master;
 if(k.startsWith('MOD'))return buildModern(m,d.opts,k,d.name);
 if(k.startsWith('IT'))return buildIT(m,d.opts,k);
 if(k==='CR02')return craftMaterial(m,d);
 if(k==='P01')return book(m,d,p);if(k==='P02')return parchment(m,d,p);if(k==='P03')return bottle(m,id,d,p,x);if(k==='P04')return bag(m,d,p);
 if(k==='P05'){profile(m,[0,0,0],[[0,.055],[.08,.061],[.36,.075]],leather,10,false);m.torus([0,.36,0],.073,.009,brass,'y');rod(m,[.08,.07,0],[.08,.33,0],.015,paperDark);return}
 if(k==='P06')return chest(m,d,p);if(k==='P07')return key(m,d,p);if(k==='P10')return candleStand(m,d,x);if(k==='P11')return telescope(m,p);if(k==='P12')return scales(m);if(k==='P13')return bell(m,p);if(k==='P14'||k==='J02')return token(m,d,p);if(k==='J03')return crystal(m,id,d,p,x);if(k==='J04')return scarab(m,p);if(k==='J05')return prayerBeads(m,p);
 if(k==='P19'){m.box([0,.035,0],[.25,.035,.16],wood);for(let s of [-1,1])m.box([s*.225,.26,0],[.027,.26,.16],wood);for(let j=0;j<3;j++){m.box([0,.10+j*.17,0],[.22,.025,.16],wood);if(x.visualFilled)for(let i=-1;i<=1;i++)m.tube([i*.12,.13+j*.17,-.06],[i*.12,.13+j*.17,.10],.045,.045,glass,8)}return}
 if(k.startsWith('A'))return alchemy(m,d,p);
 if(k==='D02')return horse(m,d,p);
 if(k==='P18'||k==='P26')return vessel(m,d,p);
 if(d.family==='furniture')return furniture(m,d,p,placed);
 return misc(m,id,d,p)
}
const cache=new Map();
export function propMesh(x,{placed=false}={}){const id=x?.templateId??x?.id,d=propDefinitions[id];if(!d)return null;const key=propSignature(x,placed);if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v}const m=new Mesh();build(m,id,d,x,placed);if(!m.v.length)return null;const v=m.v,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){min[j]=Math.min(min[j],v[i+j]);max[j]=Math.max(max[j],v[i+j])}for(let i=0;i<v.length;i+=8){v[i]-=(min[0]+max[0])/2;v[i+1]-=min[1];v[i+2]-=(min[2]+max[2])/2}const a=new Float32Array(v);if(cache.size>=320)cache.delete(cache.keys().next().value);cache.set(key,a);return a}
export function placedMesh(x,p,preview=null){const v=propMesh(x,{placed:true});if(!v)return null;const angle=(p.rot||0)*PI/2,c=cos(angle),s=sin(angle),out=new Float32Array(v.length);for(let i=0;i<v.length;i+=8){const a=v[i],b=v[i+1],z=v[i+2];out[i]=p.x+a*c-z*s;out[i+1]=p.height+b;out[i+2]=p.z+a*s+z*c;out[i+3]=v[i+3]*(preview==='valid'?.7:1);out[i+4]=v[i+4]*(preview&&preview!=='valid'?.52:1);out[i+5]=v[i+5]*(preview?.7:1);out[i+6]=out[i+7]=0}return out}
