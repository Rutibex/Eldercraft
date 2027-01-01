// EQ04 • rooted growth geometry. Phase comes ONLY from existing harvest/season ledgers.
import {Mesh} from './equipment-mesh.mjs?v=IT17';
import {plantMesh, botanicalPalette,botanicalLeaf,botanicalStem,botanicalPetals} from './plant-mesh.mjs';
import {growthDefinitions} from './growth-index.mjs';
export {growthDefinitions};
const {sin,cos,PI}=Math, C=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255), shade=(c,k)=>c.map(v=>Math.min(1,v*k)),mix=(a,b,t)=>a.map((x,i)=>x*(1-t)+b[i]*t);
const dirt=C('6b5140'),stone=C('77747b'),wood=C('806047'),cut=C('e1bb83'),ivory=C('e0be9d');
const phaseNames=['Ready','Dormant','Growing','Cut'];export const phaseIndex=p=>typeof p==='number'?Math.max(0,Math.min(3,p|0)):Math.max(0,phaseNames.indexOf(p));
const cache=new Map(),bounds=new WeakMap();let cacheBytes=0;const CACHE_LIMIT=28*1024*1024;
function remember(k,v){while(cache.size&&cacheBytes+v.byteLength>CACHE_LIMIT){const x=cache.keys().next().value;cacheBytes-=cache.get(x).byteLength;cache.delete(x)}cache.set(k,v);cacheBytes+=v.byteLength;return v}
const radial=(a,r,y)=>[r*cos(a),y,r*sin(a)],sum=(a,b)=>a.map((v,i)=>v+b[i]);
function leaf(m,a,t,w,c){const d=[t[0]-a[0],t[1]-a[1],t[2]-a[2]],l=Math.hypot(d[0],d[2])||1,side=[-d[2]/l*w,0,d[0]/l*w],q=a.map((v,i)=>(v+t[i])/2),r=[q[0],q[1]+w*.28,q[2]],u=sum(q,side),v=sum(q,side.map(x=>-x)),start=m.v.length;for(const [x,y] of [[a,u],[u,t],[t,v],[v,a]]){m.tri(r,x,y,c);m.tri(q,y,x,shade(c,.8))}
 // Existing packed spare floats carry leaf UVs, no vertex stride increase.
 const d2=d.reduce((s,x)=>s+x*x,0)||1,w2=side.reduce((s,x)=>s+x*x,0)||1;for(let i=start;i<m.v.length;i+=8){const v=[m.v[i]-a[0],m.v[i+1]-a[1],m.v[i+2]-a[2]];m.v[i+6]=1.5+.5*Math.max(-1,Math.min(1,v.reduce((s,x,k)=>s+x*side[k],0)/w2));m.v[i+7]=1+Math.max(0,Math.min(1,v.reduce((s,x,k)=>s+x*d[k],0)/d2))}}

function crystal(m,q,r,h,c){const n=5,pts=Array.from({length:n},(_,j)=>sum(q,radial(j*2*PI/n,r,0))),mid=pts.map(v=>sum(v,[0,h*.64,0])),tip=sum(q,[r*.23,h,r*.18]);for(let j=0;j<n;j++){let k=(j+1)%n;m.quad(pts[j],pts[k],mid[k],mid[j],c);m.tri(mid[j],mid[k],tip,shade(c,1.22))}}
function mound(m,q,r,h,c){m.ell([q[0],q[1]+h*.34,q[2]],[r,h*.62,r*.75],c,6)}
function stalk(m,a,b,r,c,top=cut){m.tube(a,b,r,r*.72,c,5);m.tube(b,sum(b,[0,.011,0]),r*.72,r*.67,top,5)}
function fragment(m,id,q,w,h){const v=plantMesh({templateId:id});if(!v)return false;let b=bounds.get(v);if(!b){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<v.length;i+=8)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],v[i+j]);hi[j]=Math.max(hi[j],v[i+j])}b=hi.map((x,i)=>Math.max(.001,x-lo[i]));bounds.set(v,b)}let sc=w/Math.max(b[0],b[2]);m.addVertices(v,(x,y,z)=>[q[0]+x*sc,q[1]+y*h/b[1],q[2]+z*sc]);return true}
export function growthMesh(id,phase=0,lod=1){
 const d=growthDefinitions[id];if(!d)return null;phase=phaseIndex(phase);const key=id+'|'+phase+'|'+lod;if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v;}
 const m=new Mesh(),p=botanicalPalette(d),{rnd,c,g,b,hi,n,f}=p,k=d.master,full=phase===0,young=phase===2,dorm=phase===1,off=phase===3,green=dorm?mix(g,dirt,.55):g,phaseScale=full?1:young?.55:dorm?.68:.34, count=lod?5:3;
 const turn=rnd()*2*PI, size=.9+rnd()*.15;
 // Very distant but still three-dimensional stage silhouette, not a billboard.
 if(lod===-1){
  const color=phase===1?mix(g,dirt,.6):g,rot=turn,sz=size;
  const spike=(a,h,r,col)=>{const q=radial(a,.07,.005),t=sum(q,radial(a,r,h));m.tube(q,t,.022,.008,col,3)};
  if(k==='R09'){for(let j=0;j<2;j++){let q=radial(rot+j*PI,.10,0),h=off?.10:young?.28:dorm?.14:.52,t=sum(q,[0,h,0]);m.tube(q,t,.038,.032,ivory,4);if(!off&&!dorm)m.tube(t,sum(t,[0,h*.22,0]),h*.32,.009,c,5)}}
  else if(['R10','R11','R12','R13','R24'].includes(k)){for(let j=0;j<3;j++){let q=radial(rot+j*2.1,.13,.005);m.tube(q,sum(q,[0,.045,0]),.10,.07,k==='R10'?dirt:stone,4,false);if(!off&&!dorm)crystal(m,sum(q,[0,.045,0]),.045,young?.06:.20,c,4)}}
  else if(['R01','R05','R06','R21','R22'].includes(k)){let h=.55*sz,t=[0,h,0];m.tube([0,0,0],t,.045,.018,b,4);for(let j=0;j<3;j++){let q=[0,h*(.36+j*.19),0],e=sum(q,radial(rot+j*2.4,off&&k==='R01'?.08:.19,.13));m.tube(q,e,.021,.006,b,3,false);if(!off||k!=='R01'){leaf(m,e,sum(e,radial(rot+j*2.4,.14,.07)),.06,color);if(full&&['R05','R06','R22'].includes(k))m.tube(e,sum(e,[0,-.09,0]),.06,.015,c,4)}}}
  else{for(let j=0;j<3;j++){let a=rot+j*2.4,q=radial(a,.04,0),e=sum(q,radial(a,.12,(off?.14:young?.35:dorm?.42:.64)*sz));if(off)spike(a,.12,.06,color);else{leaf(m,q,e,.04,color);if(full&&k==='R04')m.tube(e,sum(e,[0,.04,0]),.045,.07,c,5);else if(full&&k==='R03'&&/wheat/.test(n))m.tube(e,sum(e,[0,.09,0]),.032,.016,c,4)}}}
  const v=new Float32Array(m.v);return remember(key,v);
 }
 // Stable root and stem geometry across all phases. Crop parts are removed, not scaled copies.
 if(k==='R05'||k==='R06'||k==='R01'||k==='R22'||k==='R21'){
   const tree=k==='R06'||k==='R22',fruit=k==='R05'||k==='R06',resin=k==='R22',bamboo=/bamboo/.test(n),palm=/palm/.test(n),root=[0,.01,0],H=(tree?.83:.65)*size;
   if(bamboo){for(let j=0;j<count;j++){let a=turn+j*2.4,r=radial(a,.16,.01),tip=sum(r,radial(a,.08,H*(off?.36:young?.59:1)));stalk(m,r,tip,.021,green,cut);if(!off)for(let z=1;z<=3;z++)leaf(m,r.map((x,i)=>x+(tip[i]-x)*z/4),sum(tip,radial(a+z,.23,-.07*z)),.055,green)}}
   else{const T=[.025,H,0];stalk(m,root,[.015,H*.61,0],tree?.065:.033,b);stalk(m,[.015,H*.61,0],T,tree?.036:.018,b);
    for(let j=0;j<count+1;j++){const a=turn+j*2.4,base=[.012,H*(.25+j*.10),0],tip=sum(base,radial(a,.27*size,.19)),short=sum(base,radial(a,.12,.08)),end=off&&!fruit&&!resin?short:young&&!fruit&&!resin?sum(base,radial(a,.20*size,.14)):tip;stalk(m,base,end,.018,b);if(!off||fruit||resin){const L=(off||dorm)?.66:young?.78:1;for(let z=0;z<(lod?3:2);z++){let a2=a+(z-1)*.9,q=sum(end,radial(a2,.15*L,.10*L));leaf(m,end,q,.06*L,green)}if(palm)leaf(m,T,sum(T,radial(a,.34,.03)),.075,green);if(fruit&&(full||young)){let v=sum(end,[0,-.085,0]),rr=(k==='R06'?.088:.045)*(young?.45:1);m.tube(end,v,.008,.005,b,4);m.ell(v,[rr,rr*(k==='R06'?1.3:1),rr],c,lod?7:5)}if(resin&&(full||young)){let q=sum(base,radial(a,.042,.035));m.ell(q,[.03,.062*(young?.5:1),.025],c,6)}if(!fruit&&!resin&&/thorn|briar/.test(n))m.tube(end,sum(end,radial(a+.6,.06,.05)),.016,.001,hi,4)}}}
 }else if(k==='R04'||k==='R07'||k==='R03'||k==='R02'||k==='R08'){
   const flower=k==='R04',grass=k==='R03',rootCrop=k==='R07',succ=k==='R08',fern=/fern|lace/.test(n),kelp=/kelp|wrack/.test(n),H=flower?.83:grass?.75:succ?.60:.63;
   const baseCount=grass?count+2:flower?3:count;
   if(rootCrop){mound(m,[0,0,0],.25,.13,dirt);if(off){m.ell([0,.025,0],[.10,.035,.09],shade(dirt,.50),6);for(let j=0;j<3;j++)stalk(m,radial(turn+j*2.1,.08,.01),radial(turn+j*2.1,.10,.10),.022,b)}}
   for(let j=0;j<baseCount;j++){let a=turn+j*2.39996,root=radial(a,.035+j*.013,.012),h=H*size*(.76+rnd()*.25),mid=sum(root,radial(a,.06,h*.48)),tip=sum(root,radial(a,.19,h)),end=off?sum(root,radial(a,.07,h*.20)):young?sum(root,radial(a,.13,h*.60)):dorm?sum(root,radial(a,.14,h*.67)):tip;
    if(off){if(!rootCrop)stalk(m,root,end,grass?.010:.017,green);if(flower||succ)leaf(m,root,sum(root,radial(a+.7,.18,.10)),.041,green);continue}
    if(flower){stalk(m,root,end,.011,green,green);leaf(m,root,sum(mid,radial(a+1,.14,-.09)),.05,green);leaf(m,mid.map(v=>v*.8),sum(mid,radial(a-1,.12,.04)),.045,green);if(full){const kind=/rose/.test(n)?'rose':/orchid/.test(n)?'orchid':/poppy/.test(n)?'poppy':/bell/.test(f)?'bell':/prism|thawstar/.test(n)?'star':'flower';botanicalPetals(m,end,.078*size,c,kind,a)}else if(young)m.ell(end,[.037,.054,.037],c,6)}
    else if(grass){leaf(m,root,end,.033,green);if(full&&/wheat|grain/.test(n)){stalk(m,root,end,.007,green,green);for(let i=0;i<3;i++)m.ell(sum(end,[0,.025*i,0]),[.022,.04,.022],c,5)}}
    else if(succ&&/cactus/.test(n)){m.tube(root,end,.088,.053,green,7);m.ell(end,[.052,.060,.052],green,7);if(full)m.ell(sum(end,[0,.08,0]),[.035,.04,.035],c,6)}
    else{leaf(m,root,end,succ?.085:kelp?.072:.058,green);if(fern)for(let q=1;q<4;q++){const v=root.map((x,i)=>x+(end[i]-x)*q/4);for(const s of [-1,1])leaf(m,v,sum(v,radial(a+s*1.18,.13*(1-q*.14),.04)),.025,green)}if(kelp&&full&&/lantern|wrack/.test(n))m.ell(mid,[.045,.05,.045],hi,6)}
   }
 }else if(k==='R09'||k==='R10'){
  const mat=k==='R10',truffle=/truffle|puffball|jelly/.test(f),shelf=/shelf/.test(f);
  if(mat){for(let j=0;j<count+2;j++){let a=turn+j*2.4,q=radial(a,.06+.035*j,.005);mound(m,q,.075,.055,mix(dirt,green,.40));if(!off){if(/cupmoss|hearthspire/.test(n)){let t=sum(q,[0,phaseScale*.23,0]);stalk(m,q,t,.014,green,green);m.tube(t,sum(t,[0,.028,0]),.028,.057,c,6)}else mound(m,sum(q,[0,.035,0]),.079,.095*phaseScale,c)}}}
  else{for(let j=0;j<3;j++){let a=turn+j*2.4,q=radial(a,j?.22:0,.007),h=(j?.48:.78)*size;if(off||dorm){mound(m,q,.095,.045,b);stalk(m,q,sum(q,[.015,.12+(j%2)*.03,0]),.044,ivory,cut)}
    else if(full&&lod&&j===0&&fragment(m,id,q,.58,h)){}
    else if(truffle)m.ell(sum(q,[0,.13*phaseScale,0]),[.14*phaseScale,.15*phaseScale,.13*phaseScale],c,8);
    else{const t=sum(q,[.015,h*phaseScale*.67,0]);m.tube(q,t,.055*phaseScale,.041*phaseScale,ivory,6);m.ell(t,[.20*phaseScale,.09*phaseScale,.18*phaseScale],c,8);if(shelf)m.ell(sum(t,[.09,.10,.02]),[.14,.032,.12],hi,6)}}}
 }else if(k==='R11'||k==='R12'||k==='R13'){
  for(let j=0;j<4;j++){const a=turn+j*2.4,q=radial(a,.10+j*.045,.012);mound(m,q,.12,.045,stone);if(off||dorm)continue;
   const r=(young?.45:1)*(.12+rnd()*.06);if(k==='R11'){const t=sum(q,[0,r*.44,0]);m.ell(t,[r,r*.48,r*.8],c,8);m.ell(sum(t,[0,r*.38,0]),[r*.92,r*.31,r*.76],hi,7);for(let z=0;z<5;z++)m.tube(q,sum(t,radial(z*PI/5,r*.86,r*.39)),.008,.005,b,4)}
   else if(k==='R13'){const t=sum(q,[0,r,0]);m.ell(t,[r,r,r],c,7);for(let i=0;i<10;i++)m.tube(t,sum(t,radial(turn+i*2.4,r*1.9,(i%3)*r*.55)),.014,.001,hi,4)}
   else{const t=sum(q,[0,r*2.5,0]);stalk(m,q,t,.032,c,c);for(let i=0;i<3;i++){let v=sum(t,radial(turn+i*2.4,r,.12));stalk(m,t,v,.026,hi,c);if(full)stalk(m,v,sum(v,radial(turn+i*2.4,.09,.11)),.018,c,c)}}}
 }else{ // salt beds and other exposed deposits; no ore visible once exhausted
  for(let j=0;j<6;j++){let a=turn+j*2.4,q=radial(a,.06+j*.052,.005);mound(m,q,.14,.12,shade(stone,.8+j*.05));if(full||young)crystal(m,sum(q,[0,.09,0]),.07*(young?.55:1),(.15+rnd()*.28)*(young?.35:1),c)}
 }
 // Normalize footprint only by fixed authoring scale: never independently stretch cut models to full height.
 const v=new Float32Array(m.v);let floor=Infinity;for(let i=1;i<v.length;i+=8)floor=Math.min(floor,v[i]);for(let i=1;i<v.length;i+=8)v[i]-=floor;
 return remember(key,v)
}
export function appendGrowth(out,id,phase,position,w,h,yaw=0,lod=1,tint=1){const v=growthMesh(id,phase,lod);if(!v||!position.every(Number.isFinite))return false;const c=cos(yaw),s=sin(yaw);for(let i=0;i<v.length;i+=8){let x=v[i]*w,z=v[i+2]*w;out.push(position[0]+x*c-z*s,position[1]+v[i+1]*h,position[2]+x*s+z*c,...[v[i+3],v[i+4],v[i+5]].map(q=>Math.min(1,q*tint)),v[i+6],v[i+7])}return true}
