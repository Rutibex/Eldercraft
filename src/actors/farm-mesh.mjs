// Original UT07C2 polygonal geometry in world metres. Planting stock and
// harvestable objects remain ordinary inventory meshes, no texture assets.
import {Mesh} from './equipment-mesh.mjs?v=IT17';
import {PROFILE_BY_KEY} from '../engine/agriculture.mjs?v=IT17';
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const shades=(c,k)=>c.map(v=>Math.min(1,v*k)),green=rgb('54823b'),light=rgb('89ad4e'),wood=rgb('765332'),leafDark=rgb('355e32');
const tau=2*Math.PI;
function blade(m,base,a,len,width,lift,c){
 const [x,y,z]=base,dx=Math.cos(a),dz=Math.sin(a),mid=[x+dx*len*.45,y+lift*.65,z+dz*len*.45],tip=[x+dx*len,y+lift,z+dz*len],l=[mid[0]-dz*width,mid[1]-.025,mid[2]+dx*width],r=[mid[0]+dz*width,mid[1]-.025,mid[2]-dx*width];
 m.tri(base,l,mid,c);m.tri(l,tip,mid,c);m.tri(base,mid,r,shades(c,.86));m.tri(mid,tip,r,shades(c,.9));
}
function rosette(m,p,n,r,h,col=green){for(let i=0;i<n;i++)blade(m,p,i*tau/n+r,r,.10*r+.025,h,col)}
function taper(m,a,b,r,c){m.tube(a,b,r,.006,c,5)}
function fruit(m,kind,p,r,c){
 if(kind==='pear'){m.ell([p[0],p[1]-r*.18,p[2]],[r*.85,r*.80,r*.85],c,7);m.ell([p[0],p[1]+r*.48,p[2]],[r*.48,r*.60,r*.48],c,6)}
 else if(kind==='plum')m.ell(p,[r*.82,r*1.15,r*.85],c,7);
 else m.ell(p,[r,r*.86,r],c,7);
 m.tube([p[0],p[1]+r*.6,p[2]],[p[0]+r*.12,p[1]+r*1.14,p[2]],r*.08,r*.05,wood,5);
}
function crown(m,base,h,kind,color,ripe){
 const trunk=[base[0],h*.62,base[2]];m.tube(base,trunk,h*.045,h*.025,wood,7);
 const spread=(kind==='pear'?.26:kind==='plum'?.34:.32)*h;
 for(let i=0;i<4;i++){const a=i*tau/4+.37,r=spread*.72,p=[base[0]+Math.cos(a)*r,h*(.67+(i%2)*.055),base[2]+Math.sin(a)*r];
  m.tube([base[0],h*.37+i*.035,base[2]],p,h*.021,h*.009,wood,5);
  m.ell(p,[spread*.72,spread*.57,spread*.70],i%2?green:light,6);
  if(ripe){const q=[p[0]+Math.cos(a)*spread*.45,p[1]-spread*.40,p[2]+Math.sin(a)*spread*.45];fruit(m,kind,q,.09*h/3,color);fruit(m,kind,[p[0]-Math.sin(a)*spread*.42,p[1]-spread*.40,p[2]+Math.cos(a)*spread*.42],.095*h/3,color)}
 }
 m.ell([base[0],h*.83,base[2]],[spread*.77,h*.17,spread*.76],kind==='plum'?rgb('648447'):light,7);
}
// Vertex-coloured apiary fittings and reef life; no sprite sheets.
function hive(m,scale=1,ripe=false){
 const x=(v)=>v*scale;const box=(p,q,col)=>m.box(p.map(x),q.map(x),col);
 const boards=rgb('b58b4d'),edge=rgb('75552f'),roof=rgb('a19a78'),dark=rgb('3b3025');
 box([0,.08,0],[.36,.065,.36],edge);
 for(let i=0;i<3;i++){box([0,.20+i*.175,0],[.325,.078,.325],shades(boards,1-i*.06));box([0,.275+i*.175,.332],[.11,.023,.022],edge)}
 box([0,.17,.326],[.115,.028,.014],dark);
 box([0,.735,0],[.37,.065,.37],roof);
 if(ripe){box([0,.79,0],[.23,.024,.23],rgb('e5b24c'))}
}
function coral(m,c,size){
 const p=[0,0,0];m.ell([0,.05*size,0],[.16*size,.08*size,.16*size],shades(c,.75),6);
 for(let j=0;j<5;j++){const angle=j*tau/5,a=[Math.cos(angle)*.08*size,.08*size,Math.sin(angle)*.08*size],b=[Math.cos(angle)*.24*size,(.28+.08*(j%3))*size,Math.sin(angle)*.24*size];m.tube(a,b,.055*size,.032*size,c,5);
  for(let k=0;k<2;k++){const d=[b[0]+Math.cos(angle+(k-.5)*1.7)*.11*size,b[1]+.17*size,b[2]+Math.sin(angle+(k-.5)*1.7)*.11*size];m.tube(b,d,.03*size,.012*size,shades(c,1.1),5)}
 }
}
function fish(m,c,size=1,phase=0){
 const x=v=>v*size;
 // Cross-section tapered body, articulated tail and flat triangular fins.
 m.ell([0,0,0],[x(.075),x(.10),x(.22)],c,7);
 m.ell([0,x(-.035),x(.06)],[x(.060),x(.055),x(.13)],shades(c,1.16),6);
 const bend=Math.sin(phase*Math.PI/4)*.09;
 const tail=[x(bend),0,x(-.29)];m.tube([0,0,x(-.17)],tail,x(.032),x(.018),shades(c,.8),5);
 m.tri(tail,[x(bend*1.4),x(.13),x(-.42)],[x(bend*1.4),0,x(-.36)],shades(c,1.1));m.tri(tail,[x(bend*1.4),0,x(-.36)],[x(bend*1.4),x(-.12),x(-.42)],shades(c,.85));
 m.tri([0,x(.07),x(-.13)],[0,x(.18),x(-.065)],[0,x(.08),x(.09)],shades(c,.72));
 for(const side of [-1,1]){m.ell([x(side*.058),x(.027),x(.13)],[x(.012),x(.017),x(.018)],rgb('20252a'),5);m.tri([x(side*.06),0,x(.03)],[x(side*.13),x(-.03),x(-.10)],[x(side*.06),x(-.04),x(-.06)],shades(c,.8))}
}
function bee(m,size=1,phase=0){
 const x=v=>v*size;
 m.ell([0,0,0],[x(.035),x(.035),x(.058)],rgb('dca935'),6);
 for(const z of [-.025,.007])m.tube([0,0,x(z)],[0,0,x(z+.012)],x(.036),x(.035),rgb('3b3026'),6);
 m.ell([0,0,x(.049)],[x(.027),x(.027),x(.027)],rgb('493322'),6);
 const flap=Math.sin(phase*Math.PI/4)*.036;
 for(const s of [-1,1])m.tri([0,x(.025),0],[x(s*.09),x(.035+flap),x(-.015)],[x(s*.05),x(.04+flap),x(.045)],rgb('d7e6e2'));
}
const creatures=new Map();
export function farmCreatureMesh(kind,color,phase,size){
 const k=[kind,color,phase,size].join(':');if(creatures.has(k))return creatures.get(k);
 const m=new Mesh();if(kind==='bee')bee(m,size,phase);else fish(m,rgb(color),size,phase);
 const v=new Float32Array(m.v);
 // Shared swimming rig silhouette variations: long trout, deep perch,
 // round-bodied koi and tall-finned reef fish. Palette bands are geometry
 // colours, not texture maps.
 if(kind==='fish'){const [wx,hy,lz]=color==='83a5bd'?[.86,.85,1.22]:color==='c19c48'?[1,1.22,.90]:color==='df7943'?[1.2,1.05,1.05]:[.78,1.38,.82];
  for(let i=0;i<v.length;i+=8){let x=v[i],y=v[i+1],z=v[i+2];v[i]*=wx;v[i+1]*=hy;v[i+2]*=lz;const body=Math.abs(z)<.18*size&&Math.abs(y)<.095*size&&Math.abs(x)>.034*size;
   if(body&&color==='c19c48'&&Math.cos(z/size*65)>.25){v[i+3]*=.56;v[i+4]*=.56;v[i+5]*=.56}
   if(body&&color==='df7943'&&Math.sin(z/size*28+Math.sign(x)*1.2)>.3){v[i+3]=.87;v[i+4]=.82;v[i+5]=.68}
   if(body&&color==='468ab5'&&Math.cos(z/size*55)>.6){v[i+3]=.24;v[i+4]=.66;v[i+5]=.69}
  }
 }
 creatures.set(k,v);return v
}
// Five original apparatus silhouettes, built from a small shared palette.
// Open cages and faceted reservoirs keep the sample visible without alpha.
function exoticApparatus(m,type,c,stage,scale=1){
 const f=stage<0?0:[.25,.46,.72,1][stage],metal=rgb('89734d'),trim=rgb('c1a568'),slate=rgb('444b54'),glass=rgb('83b5b7'),dark=rgb('554e46');
 const box=(p,q,col)=>m.box(p.map(x=>x*scale),q.map(x=>x*scale),col);
 const tube=(a,b,r1,r2,col,n=8)=>m.tube(a.map(x=>x*scale),b.map(x=>x*scale),r1*scale,r2*scale,col,n);
 const ell=(p,q,col,n=7)=>m.ell(p.map(x=>x*scale),q.map(x=>x*scale),col,n);
 const crystal=(x,y,z,h,r)=>{tube([x,y,z],[x,y+h*.25,z],r*.75,r,c,6);tube([x,y+h*.25,z],[x,y+h*.75,z],r,r*.80,shades(c,1.08),6);tube([x,y+h*.75,z],[x,y+h,z],r*.80,0,shades(c,1.18),6)};
 box([0,.055,0],[.36,.055,.36],slate);
 if(type==='crystal'){
  box([0,.13,0],[.32,.025,.32],metal);
  for(const x of [-.28,.28])for(const z of [-.28,.28])tube([x,.14,z],[x,.24,z],.055,.035,trim,6);
  if(f){crystal(0,.16,0,.62*f,.12+.04*f);for(let j=0;j<4;j++){let a=j*tau/4+.55;crystal(Math.cos(a)*.17,.16,Math.sin(a)*.17,.32*f,.075*f+.025)}}
 }else if(type==='precipitate'){
  tube([0,.10,0],[0,.20,0],.22,.31,dark,10);tube([0,.20,0],[0,.32,0],.31,.36,metal,10);tube([0,.32,0],[0,.35,0],.36,.36,trim,10);
  tube([0,.351,0],[0,.363,0],.29,.29,glass,10);
  if(f)for(let j=0;j<9;j++){let a=j*2.4,r=j%3*.092;ell([Math.cos(a)*r,.36+.045*f,Math.sin(a)*r],[.035+.035*f,.04*f,.04+.026*f],shades(c,.8+j*.045),6)}
 }else if(type==='condenser'){
  tube([0,.11,0],[0,.25,0],.25,.25,metal,8);
  for(let j=0;j<3;j++){const a=j*tau/3;const x=Math.cos(a)*.105,z=Math.sin(a)*.105;tube([x,.25,z],[x,.71,z],.017,.017,glass,5)}
  for(let j=0;j<15;j++){const a=j*tau/5,b=(j+1)*tau/5,t=.27+j*.026; tube([Math.cos(a)*.18,t,Math.sin(a)*.18],[Math.cos(b)*.18,t+.026,Math.sin(b)*.18],.027,.027,trim,5)}
  tube([0,.67,0],[0,.77,0],.19,.11,metal,7);
  if(f)ell([0,.14+.31*f,0],[.11*f,.13*f,.11*f],shades(c,1.16),7);
  box([.26,.22,0],[.065,.065,.075],metal);ell([.30,.32,0],[.06,.06,.06],f?c:slate,6);
 }else if(type==='vat'){
  tube([0,.10,0],[0,.21,0],.34,.30,metal,8);
  for(let j=0;j<8;j++){const a=j*tau/8,x=Math.cos(a)*.29,z=Math.sin(a)*.29;tube([x,.20,z],[x,.73,z],j%2?.017:.03,j%2?.017:.03,j%2?glass:metal,5)}
  for(let j=0;j<2;j++)tube([0,.19+j*.51,0],[0,.22+j*.51,0],.32,.32,trim,8);
  tube([0,.73,0],[0,.82,0],.31,.23,metal,8);
  if(f){ell([0,.32+.10*f,0],[.18*f,.20*f,.13*f],c,7);for(let j=0;j<3;j++){const a=j*2.4;ell([.12*f*Math.cos(a),.30+.11*j*f,.12*f*Math.sin(a)],[.09*f,.08*f,.09*f],shades(c,.88+j*.15),6)}}
 }else if(type==='reliquary'){
  box([0,.16,0],[.29,.055,.29],dark);box([0,.27,0],[.10,.11,.10],metal);
  for(let j=0;j<4;j++){let a=j*tau/4+.785,x=Math.cos(a)*.29,z=Math.sin(a)*.29;tube([x,.19,z],[x*.62,.68,z*.62],.033,.045,trim,6);ell([x*.62,.70,z*.62],[.057,.057,.057],glass,6)}
  if(f){crystal(0,.39,0,.39*f,.09*f+.03);ell([0,.36,0],[.17*f,.04,.17*f],shades(c,1.15),8)}
 }
}
const cache=new Map();
export function farmPlantMesh(key,stage,established=false){
 const p=PROFILE_BY_KEY[key];if(!p||p.model==='legacy')return null;
 const ck=(p.exotic?p.model+':'+p.color:key)+':'+stage+':'+(established?1:0);if(cache.has(ck))return cache.get(ck);const m=new Mesh(),c=rgb(p.color),f=[.27,.48,.76,1][stage],r=stage===3;
 if(p.exotic){exoticApparatus(m,p.apparatus,c,stage)}
 else if(p.model==='hive'){hive(m,1,r)}
 else if(p.model==='coral'){coral(m,c,established&&stage===0?.38:f)}
 else if(p.kind==='tree'){
  const h=established?2.85:[.67,1.75,2.62,2.85][stage];
  if(stage===0&&!established){m.tube([0,0,0],[0,h,0],.035,.016,wood,5);for(let i=0;i<4;i++)blade(m,[0,h*.64,0],i*tau/4,.23,.08,.17,light)}
  else crown(m,[0,0,0],h,p.model,c,r);
 }else if(p.kind==='vine'){
  const h=established?1.9:[.50,1.25,1.78,1.95][stage];
  let last=[0,0,0];for(let j=1;j<=7;j++){const a=[Math.sin(j*1.45)*.19,h*j/7,.36*j/7];m.tube(last,a,.026,.018,wood,5);last=a;for(let i=0;i<2;i++)blade(m,a,i*Math.PI+j*.42,.22,.12,.10,i?green:light);
   if(r&&j%2===0){if(p.model==='grape'){for(let q=0;q<5;q++){const t=q*tau/5;m.ell([a[0]+.065*Math.cos(t),a[1]-.11-(q%2)*.07,a[2]+.065*Math.sin(t)],[.057,.057,.057],c,5)}}else m.ell([a[0],a[1]-.105,a[2]-.06],[.066,.105,.062],c,6)}
  }
 }else if(['cane','reed'].includes(p.kind)){
  const h=[.8,1.55,2.42,2.9][stage];for(let j=0;j<3;j++){const a=j*tau/3,base=[Math.cos(a)*.20,0,Math.sin(a)*.20],height=h*(.80+.1*j);m.tube(base,[base[0],height,base[2]],p.kind==='cane'?.048:.061,.035,c,7);
   for(let k=.24;k<height;k+=.38){m.tube([base[0],k,base[2]],[base[0],k+.028,base[2]],.054,.054,shades(c,.68),7);if(k>height*.38)blade(m,[base[0],k,base[2]],a+k*2,.35,.055,.19,green)}
  }
 }else if(p.kind==='cactus'){
  const h=[.63,1.35,2.26,2.75][stage],w=established||stage>0?.23:.13;
  m.tube([0,0,0],[0,h,0],w,w*.91,c,8);m.ell([0,h,0],[w*.92,.11,w*.92],shades(c,1.10),8);
  for(let j=0;j<8;j++){const a=j*tau/8;for(let y=.22;y<h;y+=.44)taper(m,[w*Math.cos(a),y,w*Math.sin(a)],[(w+.07)*Math.cos(a),y+.04,(w+.07)*Math.sin(a)],.006,rgb('d0d49a'))}
  if(stage>=2){for(let i of [-1,1]){m.tube([0,h*.53,0],[i*.34,h*.66,0],w*.55,w*.55,c,7);m.tube([i*.34,h*.66,0],[i*.34,h*.82,0],w*.55,w*.48,c,7)}} 
 }else if(p.model==='grain'||p.model==='maize'){
  for(let j=0;j<(p.model==='grain'?6:3);j++){const a=j*2.4,x=Math.cos(a)*.22*f,z=Math.sin(a)*.22*f,h=(p.model==='maize'?1.25:.94)*f*(.85+(j%3)*.08);m.tube([x,0,z],[x,h,z],.013,.006,green,5);for(let k=1;k<=3;k++)blade(m,[x,h*k/5,z],a+k*2,.22*f,.035*f,.15*f,light);
   if(stage>=2){if(p.model==='maize'){m.ell([x+.035,h*.58,z],[.06*f,.16*f,.055*f],c,7);rosette(m,[x,h*.43,z],3,.13*f,.12*f,green)}else for(let k=0;k<4;k++)m.ell([x+(k%2-.5)*.04,h+k*.035*f,z],[.033*f,.036*f,.023*f],r?c:light,5)}
  }
 }else if(p.model==='cabbage'){
  for(let i=0;i<8;i++)blade(m,[0,.025,0],i*tau/8,.35*f,.12*f,.09*f,i%2?green:light);
  m.ell([0,.16*f,0],[.26*f,.21*f,.25*f],r?c:light,9);if(stage>0)for(let i=0;i<5;i++)blade(m,[0,.10*f,0],i*tau/5,.21*f,.10*f,.15*f,shades(c,.9+i*.05));
 }else if(p.model==='tomato'){for(let j=0;j<4;j++){const a=j*tau/4,x=.14*f*Math.cos(a),z=.14*f*Math.sin(a);m.tube([0,0,0],[x,.54*f,z],.014,.009,green,6);for(let i=0;i<3;i++)blade(m,[x,.16*f+i*.1*f,z],a+i*1.6,.16*f,.052*f,.08*f,light);if(stage>=2){m.ell([x*1.35,.27*f,z*1.35],[.079*f,.066*f,.079*f],r?c:green,9);m.ell([x*1.17,.43*f,z*1.17],[.065*f,.055*f,.065*f],r?c:green,8)}}
 }else if(p.model==='leek'||p.model==='garlic'){for(let j=0;j<6;j++)blade(m,[0,.035,0],j*tau/6,.10*f,.045*f,(p.model==='leek'?.64:.35)*f,green);if(stage>=2)m.ell([0,.035*f,0],[.08*f,.07*f,.08*f],p.model==='garlic'?rgb('e5d8bc'):rgb('d4ddb5'),8);
 }else if(p.model==='pumpkin'||p.model==='gourd'){
  for(let i=0;i<5;i++){const a=i*tau/5,tip=[Math.cos(a)*.39*f,.03,Math.sin(a)*.39*f];m.tube([0,.035,0],tip,.015,.01,green,5);blade(m,tip,a,.20*f,.10*f,.07*f,light)}
  if(stage>=2){m.ell([.12*f,.21*f,0],[.30*f,.21*f,.29*f],r?c:green,10);m.tube([.12*f,.36*f,0],[.12*f,.46*f,0],.032*f,.024*f,wood,6)}
 }else{
  const tops=p.model==='onion'?5:7;
  if(stage>=2)m.ell([0,.05*f,0],[.13*f,.10*f,.13*f],c,7);
  for(let j=0;j<tops;j++){const a=j*tau/tops;blade(m,[0,.05,0],a,p.model==='onion'?.12*f:.24*f,.042*f,(p.model==='onion'?.57:.39)*f,j%2?light:green)}
 }
 const out=new Float32Array(m.v);if(cache.size>=1600)cache.delete(cache.keys().next().value);cache.set(ck,out);return out;
}
export function farmProduce(m,kind,color){
 const c=rgb(color);
 if(kind==='exotic-medium'){m.tube([0,.01,0],[0,.16,0],.075,.075,c,8);m.tube([0,.16,0],[0,.21,0],.075,.042,rgb('9abdb8'),8);m.tube([0,.21,0],[0,.24,0],.044,.044,wood,8);return}
 if(kind.startsWith('exotic-')){exoticApparatus(m,kind.slice(7),c,2,.42);return}
 if(kind==='net'){for(let j=0;j<8;j++){const a=j*tau/8,b=(j+1)*tau/8;m.tube([Math.cos(a)*.13,.07,Math.sin(a)*.13],[Math.cos(b)*.13,.07,Math.sin(b)*.13],.009,.009,wood,5);m.tube([Math.cos(a)*.13,.07,Math.sin(a)*.13],[0,-.03,0],.003,.003,c,4)}m.tube([.11,.07,0],[.24,.07,0],.014,.014,wood,5);return}
 if(kind==='bee'){bee(m,2,2);return}
 if(kind==='hive'){hive(m,.42,true);return}
 if(kind==='coral'){coral(m,c,.4);return}
 if(kind==='spat'){for(let j=0;j<3;j++)m.ell([(j-1)*.065,.045,(j%2)*.05],[.055,.035,.065],shades(c,.8+.1*j),6);return}
 if(kind==='comb'){for(let j=0;j<7;j++){const a=j*tau/6,r=j===6?0:.07;m.tube([Math.cos(a)*r,.018,Math.sin(a)*r],[Math.cos(a)*r,.06,Math.sin(a)*r],.052,.052,c,6);m.tube([Math.cos(a)*r,.061,Math.sin(a)*r],[Math.cos(a)*r,.068,Math.sin(a)*r],.033,.033,shades(c,.63),6)}return}
 if(kind==='honey'){m.tube([0,.015,0],[0,.16,0],.08,.08,c,9);m.tube([0,.16,0],[0,.21,0],.08,.064,rgb('ad8455'),9);m.tube([0,.21,0],[0,.235,0],.061,.061,wood,8);return}
 if(kind==='fish'||kind==='livefish'){const v=farmCreatureMesh('fish',color,0,.55);m.addVertices(v,(x,y,z)=>[x,.065+y,z]);return}
 if(kind==='cutting'){m.tube([-.10,.02,-.12],[.09,.07,.12],.025,.012,wood,6);for(let j=0;j<4;j++)blade(m,[-.06+j*.045,.035+j*.008,-.07+j*.048],j%2?1.2:4.3,.095,.032,.055,c);return}
 if(kind==='herb'){for(let j=0;j<5;j++){const a=j*2.4,p=[.055*Math.cos(a),.025,.055*Math.sin(a)];m.ell(p,[.06,.035,.052],c,6);blade(m,p,a,.05,.025,.035,light)}return}
 if(['apple','pear','plum'].includes(kind)){fruit(m,kind,[0,.10,0],.10,c);return}
 if(kind==='grape'||kind==='hops'){for(let i=0;i<8;i++){const a=i*tau/5,r=i<5?.065:.035;m.ell([r*Math.cos(a),.05+(i<5?.075:0),r*Math.sin(a)],[.047,.047,.047],c,6)}m.tube([0,.13,0],[.025,.19,0],.012,.008,wood,5);return}
 if(kind==='carrot'){m.tube([0,.015,-.12],[0,.042,.09],.013,.052,c,8);for(let i=0;i<4;i++)blade(m,[0,.045,.09],i*tau/4,.10,.022,.08,green);return}
 if(kind==='cabbage'){m.ell([0,.11,0],[.13,.11,.13],c,9);for(let i=0;i<7;i++)blade(m,[0,.04,0],i*tau/7,.13,.047,.065,light);return}
 if(kind==='potato'){for(let i=0;i<3;i++)m.ell([(i-1)*.07,.045,(i%2-.5)*.045],[.065,.045,.056],shades(c,.88+i*.08),7);return}
 if(kind==='beetroot'||kind==='onion'){m.ell([0,.085,0],[.09,.085,.09],c,8);for(let i=0;i<4;i++)blade(m,[0,.15,0],i*tau/4,.10,.024,.05,green);return}
 if(kind==='pumpkin'){m.ell([0,.11,0],[.15,.11,.15],c,10);m.tube([0,.20,0],[.018,.23,0],.022,.014,wood,7);return}
 if(kind==='bamboo'||kind==='sugarcane'||kind==='cactus'){for(let i=0;i<3;i++){const x=(i-1)*.065;m.tube([x,.035,-.14],[x,.035,.14],.030,.025,c,7);if(kind!=='cactus')for(let z of [-.06,.04])m.tube([x,.035,z],[x,.035,z+.018],.034,.034,shades(c,.7),7)}return}
 if(kind==='maize'){m.tube([0,.055,-.12],[0,.055,.12],.04,.04,c,8);for(let z=-.09;z<=.09;z+=.035)for(let j=0;j<6;j++){let a=j*tau/6;m.ell([.04*Math.cos(a),.055+.04*Math.sin(a),z],[.015,.015,.017],c,5)}return}
 for(let j=0;j<5;j++){let x=(j-2)*.022;m.tube([x,.02,-.12],[x,.025,.08],.008,.004,wood,5);for(let k=0;k<4;k++)m.ell([x+(k%2-.5)*.018,.035,.07+k*.02],[.018,.013,.018],c,5)}
}
