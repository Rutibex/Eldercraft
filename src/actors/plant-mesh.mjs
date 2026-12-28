// EQ03: harvested botanical ingredients. Original small, flat-colour meshes.
// Visible name, province, form and stable shape seed only; no alchemy effects.
import {Mesh} from './equipment-mesh.mjs?v=IT17';
import {plantDefinitions} from './plant-index.mjs';
export {plantDefinitions};
const PI=Math.PI,sin=Math.sin,cos=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const C=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16)/255),shade=(c,s)=>c.map(v=>Math.max(0,Math.min(1,v*s)));
const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
const earth=C('76533e'),ivory=C('dfc7a1'),dark=C('39343b'),gold=C('c5a052'),pale=C('d4d5bf');
const provinceColors={
 'Malidor Heartlands':['cf9959','a8b66b','d1ad67','749478','b77851'],
 'Mycoria':['ac627d','6da6ad','c89154','875ca0','94be69'],
 'Gloamweald':['8378b0','bc8bad','95b7c6','6b9e91','a966a7'],
 'Rustlands':['af684d','c88a51','847e71','9e5550','bd9c60'],
 'Ironspine Dominion':['788a96','b39d85','809f9c','ad866b','96b6af'],
 'Saurath':['698b55','81b975','4c9e8d','c1b05d','8d765b'],
 'Amber Hives':['c2944d','ddae5b','876c48','c88144','e3ca80'],
 'Sepulchral Marches':['8b8190','b2aaa8','a5946e','6a897e','c4c4ae'],
 'Pale Crown':['a2c2d4','c4dce0','8b9cae','89baa9','b8a8bd'],
 'Thousand Isles':['4f9695','719b65','b5a66a','6094a5','d1a786'],
 'Violet Crucible':['bb83c0','c69e5e','75b7ba','bb6da1','9c8ac4'],
 'Aether Principalities':['b5b5d2','b6d0b2','d1b8b8','90a7d2','c7c8a4'],
 'Veyr':['789551','94ab5d','bc9556','9a6355','aa8f72']
};
function rng(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
function setup(d){let rnd=rng(d.seed),n=d.name.toLowerCase(),f=d.form.toLowerCase(),palette=provinceColors[d.province]??provinceColors.Veyr,c=C(palette[Math.floor(rnd()*palette.length)]),g=mix(C('52754a'),c,.34),b=mix(earth,c,.34);
 if(/prism|arcane|violet/.test(n))c=C('a87bad');if(/snow|thaw|frost|ice|rime/.test(n))c=C('a9d1dc');if(/cinder|ember|slag|rivet|anvil|iron/.test(n))c=mix(C('c47745'),c,.35);if(/jade|green/.test(n))c=C('76a65d');if(/yellow|golden|crown wheat/.test(n))c=C('d6ad49');if(/red rose|red flower|red poppy|red berries/.test(n))c=C('b94b4d');if(/black rose|black poppy/.test(n))c=C('403846');if(/white rose|white poppy/.test(n))c=C('dcd9cf');if(/blue|lantern kelp/.test(n))c=mix(C('679eb5'),c,.30);if(/plumcap/.test(n))c=mix(C('92688e'),c,.46);if(/sunsail/.test(n))c=C('dbb35e');if(/pale|mourner|shroud|shadow/.test(n))g=mix(C('536b70'),g,.45);
 const factor=.88+rnd()*.24;
 return {rnd,c:shade(c,factor),g:shade(g,factor),b:shade(b,factor),hi:shade(c,1.32),lo:shade(c,.65),n,f,scale:.86+rnd()*.29,seed:d.seed}
}
function rod(m,a,b,r,c,n=6){m.tube(a,b,r,r,c,n)}
function profile(m,q,rows,col,n=10,cap=true){let rings=rows.map(([y,r])=>Array.from({length:n},(_,i)=>add(q,[r*cos(i*2*PI/n),y,r*sin(i*2*PI/n)])));for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++)m.quad(rings[j][i],rings[j][(i+1)%n],rings[j+1][(i+1)%n],rings[j+1][i],col);if(cap){for(let i=1;i<n-1;i++){m.tri(rings[0][0],rings[0][i+1],rings[0][i],col);m.tri(rings.at(-1)[0],rings.at(-1)[i],rings.at(-1)[i+1],col)}}}
function stem(m,pts,r,c){for(let i=0;i+1<pts.length;i++)m.tube(pts[i],pts[i+1],r*(1-i/(pts.length+1)),r*(1-(i+1)/(pts.length+1)),c,6)}
function leaf(m,a,t,w,col,vein,serrated=false,fold=.016){
 const axis=unit(sub(t,a)),side=unit(cross(axis,Math.abs(axis[1])>.95?[0,0,1]:[0,1,0])),normal=cross(side,axis);
 const edge=[a];for(let j=1;j<=3;j++){const u=j/4,q=lerp(a,t,u),r=w*sin(u*PI)*(serrated&&j===2?.72:1);edge.push(add(q,mul(side,r)))}edge.push(t);for(let j=3;j>=1;j--){let u=j/4,q=lerp(a,t,u),r=w*sin(u*PI)*(serrated&&j===2?.72:1);edge.push(add(q,mul(side,-r)))}
 const mid=add(lerp(a,t,.50),mul(normal,fold));for(let j=0;j<edge.length;j++){const v=edge[j],e=edge[(j+1)%edge.length];m.tri(mid,v,e,j<edge.length/2?col:shade(col,.83));m.tri(add(mid,mul(normal,-.004)),e,v,shade(col,.70))}
 if(vein)stem(m,[a,mid,t],.0025,vein);
}
function lance(m,a,t,w,col){let rg=unit(cross(sub(t,a),[0,0,1]));if(Math.hypot(...rg)<.01)rg=[1,0,0];let p=lerp(a,t,.31),q=lerp(a,t,.67),v=add(p,mul(rg,w)),v2=add(p,mul(rg,-w)),ridge=add(q,[0,.01,.008]);for(const [x,y] of [[a,v],[v,t],[t,v2],[v2,a]]){m.tri(ridge,x,y,col);m.tri(add(ridge,[0,-.006,0]),y,x,shade(col,.75))}}
function sphere(m,q,s,col,seg=8){m.ell(q,s,col,seg)}
function crystal(m,q,r,h,c,n=5){let ring=Array.from({length:n},(_,j)=>add(q,[r*cos(j*2*PI/n),0,r*sin(j*2*PI/n)]));for(let j=0;j<n;j++){m.tri(add(q,[.013,h,0]),ring[j],ring[(j+1)%n],c);m.tri(add(q,[0,-h*.28,0]),ring[(j+1)%n],ring[j],shade(c,.72))}}
function twig(m,p){
 const {rnd,c,g,b,hi,n,f}=p,thorn=/thorn/.test(f)||/thorn/.test(n),briar=/briar/.test(f),bamboo=/bamboo/.test(f),pine=/pine/.test(f),palm=/palm/.test(f),mangrove=/mangrove/.test(f);
 if(bamboo){for(let j=0;j<3;j++){let a=[(j-1)*.05,.012,-.08+j*.012],t=add(a,[.03,.17,.27]);stem(m,[a,lerp(a,t,.5),t],.019,g);for(let k=0;k<4;k++){let q=lerp(a,t,k/4);m.ell(q,[.026,.020,.025],shade(g,.77),7)}leaf(m,lerp(a,t,.7),add(t,[.13,.04,-.015]),.035,g,hi)}return}
 const root=[-.14,.02,-.10],top=[.12,.12+rnd()*.10,.15],pts=[root,lerp(root,top,.38),add(lerp(root,top,.68),[.023,.018,-.025]),top];stem(m,pts,palm?.022:.024,b);
 for(let j=0;j<(pine?9:6);j++){const t=.18+j*.125,q=lerp(root,top,t),s=j%2?1:-1,e=add(q,[s*(.07+rnd()*.05),.07+rnd()*.04,(pine?.10:.035)*(j%3-1)]);stem(m,[q,lerp(q,e,.53),e],.010,b);
 if(thorn||briar){const spur=add(lerp(q,e,.55),[s*.03,.04,.02]);m.tube(lerp(q,e,.50),spur,.018,.001,briar?c:hi,5);if(briar&&j%2===0)leaf(m,e,add(e,[s*.065,.03,.08]),.028,g,hi,true)}
 else if(pine){for(let k=0;k<4;k++){let v=lerp(q,e,k/4);lance(m,v,add(v,[s*.055,.018+(k%2)*.02,-.04+.018*k]),.009,g)}}
 else if(mangrove){stem(m,[e,add(e,[.03,-.07,.08]),add(e,[.02,-.09,.14])],.011,b)}
 else leaf(m,q,e,.028,g,hi,palm)
 }
 if(palm)for(let j=0;j<6;j++){let a=j*2*PI/6,tip=add(top,[.18*cos(a),.015,.18*sin(a)]);leaf(m,top,tip,.046,g,hi,true)}
 if(/forked/.test(n)){stem(m,[pts[2],add(top,[-.08,.10,.04]),add(top,[-.18,.16,.09])],.012,c);crystal(m,top,.025,.04,hi)}
}
function leafy(m,p){
 const {rnd,c,g,hi,n,f}=p,kelp=/kelp|bladderwrack/.test(f)||/kelp/.test(n),fern=/fern|lace/.test(n),cress=/cress|clover/.test(n),ginkgo=/ginkgo/.test(n),root=[-.07,.01,-.09],top=[.08,.10,.12];stem(m,[root,lerp(root,top,.48),top],.012,kelp?c:g);
 if(fern){for(let j=0;j<7;j++){let t=.12+j*.12,q=lerp(root,top,t),w=.11*(1-t*.65);for(const s of [-1,1]){const e=add(q,[s*w,.025,.04]);leaf(m,q,e,.022*(1-t*.55),g,hi,true,.008)}}leaf(m,top,add(top,[.055,.025,.065]),.028,g,hi)}
 else if(cress){for(let j=0;j<3;j++){let q=lerp(root,top,.32+j*.25),s=j%2?1:-1;for(let k=0;k<3;k++){const a=k*2*PI/3+j*.2,e=add(q,[.08*cos(a),.035,.08*sin(a)]);leaf(m,q,e,.04,g,hi,false,.010)}}}
 else if(ginkgo){for(let j=0;j<3;j++){let q=lerp(root,top,j*.3+.2),end=add(q,[.02,.04,.10]),edges=Array.from({length:7},(_,k)=>add(end,[.090*cos(k*PI/6),.009,.09*sin(k*PI/6)]));for(let k=0;k<6;k++)m.tri(q,edges[k],edges[k+1],j%2?g:c);for(let k=0;k<7;k++)rod(m,q,edges[k],.003,hi,4)}}
 else if(kelp){for(let j=0;j<4;j++){const a=j*PI*.52,rt=add(root,[.02*cos(a),.01,.02*sin(a)]),e=add(rt,[.15*cos(a),.16,.12*sin(a)]),t=add(e,[.03*sin(a),.09,.06*cos(a)]);leaf(m,rt,e,.052,c,hi,true,.028);leaf(m,e,t,.039,g,hi,true,.018);if(/bladderwrack|lantern/.test(f)||/lantern/.test(n))for(let k=1;k<=3;k++)sphere(m,lerp(rt,e,k/4),[.022,.025,.022],gold,7)}}
 else{for(let j=0;j<4;j++){let q=lerp(root,top,.19+j*.21),a=j*2.1,e=add(q,[.10*cos(a),.05,.11*sin(a)]);leaf(m,q,e,.048,g,hi,/veil/.test(n),.018)}}
}
function grass(m,p){
 const {rnd,c,g,hi,n,f}=p,wheat=/wheat/.test(n),eel=/eelgrass/.test(f),stems=wheat?3:6+Math.floor(rnd()*3);
 for(let j=0;j<stems;j++){let a=j*2.4,root=[.027*cos(a),.012,.027*sin(a)],mid=add(root,[.035*cos(a),.13+rnd()*.035,.035*sin(a)]),top=add(mid,[.06*cos(a),.11+rnd()*.06,.06*sin(a)]);
 if(wheat){stem(m,[root,mid,top],.006,g);for(let k=0;k<4;k++){const q=add(top,[0,k*.018,0]);for(const s of [-1,1])m.ell(add(q,[s*.013,.009,0]),[.013,.018,.010],c,6);lance(m,q,add(q,[.028,.05,.008]),.003,hi)}leaf(m,mid,add(mid,[.12*cos(a),.02,.12*sin(a)]),.018,g,hi)}
 else {leaf(m,root,mid,eel?.025:.012,g,hi,false,.009);leaf(m,mid,top,eel?.022:.009,j%2?c:g,hi,false,.009);if(!eel&&j%3===0)gemGrass(m,top,c)}
 }
}
function gemGrass(m,q,c){sphere(m,q,[.009,.018,.009],c,6)}
function petals(m,q,r,c,kind,phase){const n=kind==='orchid'?5:kind==='star'?6:kind==='rose'?8:kind==='poppy'?5:6;
 if(kind==='bell'){profile(m,q,[[0,.018],[.04,r*.72],[.065,r],[.079,r*.82]],c,10,false);for(let j=0;j<n;j++){const t=j*2*PI/n;leaf(m,add(q,[r*.78*cos(t),.059,r*.78*sin(t)]),add(q,[r*1.18*cos(t),.035,r*1.18*sin(t)]),r*.24,c,null,false,.009)}sphere(m,add(q,[0,.039,0]),[.012,.022,.012],gold,6);return}
 for(let j=0;j<n;j++){const t=j*2*PI/n+phase,p=add(q,[r*.50*cos(t),kind==='orchid'?.020:.005,r*.50*sin(t)]),e=add(q,[r*cos(t),kind==='star'?.012:kind==='rose'?.025:.002,r*sin(t)]);if(kind==='star')crystal(m,p,.018,.027,c,5);else leaf(m,q,e,r*(kind==='poppy'?.45:kind==='orchid'?.34:.36),j%2?c:shade(c,.88),null,false,.016)}
 if(kind==='rose'){for(let j=0;j<5;j++){const t=j*2*PI/5+phase;sphere(m,add(q,[r*.27*cos(t),.020,r*.27*sin(t)]),[r*.30,.023,r*.30],c,7)}sphere(m,add(q,[0,.035,0]),[r*.30,.022,r*.30],shade(c,.83),8)}
 else sphere(m,add(q,[0,.018,0]),[r*.22,.018,r*.22],kind==='poppy'?dark:gold,8)
}
function blossoms(m,p){
 const {rnd,c,g,hi,n,f}=p,kind=/rose/.test(n)?'rose':/poppy/.test(n)?'poppy':/orchid/.test(n)?'orchid':/thawstar|prism/.test(n)?'star':/bell/.test(f)||/bell/.test(n)?'bell':'flower';
 const num=kind==='rose'||kind==='orchid'?1:kind==='poppy'?2:3;
 for(let j=0;j<num;j++){const a=j*2.4,rt=[.025*cos(a),.01,.025*sin(a)],mid=add(rt,[.025*cos(a),.11,.025*sin(a)]),q=add(mid,[.055*cos(a),.095+rnd()*.07,.055*sin(a)]);stem(m,[rt,mid,q],.009,g);for(let k=0;k<2;k++){const a0=a+PI*(k+1)/2;leaf(m,lerp(rt,mid,.6+k*.25),add(mid,[.075*cos(a0),.015,.075*sin(a0)]),.023,g,hi,kind==='rose')}petals(m,q,.050+rnd()*.016,c,kind,a);if(/prism rose/.test(n))for(let k=0;k<5;k++){let t=k*2*PI/5;crystal(m,add(q,[.038*cos(t),.023,.038*sin(t)]),.012,.026,[C('b78acf'),C('72babf'),C('d6bd84'),C('d18ab4'),C('a8c7a5')][k],5)}}
}
function berries(m,p){
 const {rnd,c,g,b,hi,n,f}=p,hazel=/hazel/.test(f),rt=[-.06,.025,-.07],q=[.06,.105,.04];stem(m,[rt,lerp(rt,q,.6),q],.012,b);for(let j=0;j<3;j++){let a=j*2.4,v=lerp(rt,q,.32+j*.23),e=add(v,[.11*cos(a),.035,.11*sin(a)]);leaf(m,v,e,.044,g,hi,true,.012)}
 let count=hazel?3:5+Math.floor(rnd()*3);for(let j=0;j<count;j++){let a=j*2.4,v=add(q,[.049*cos(a),-.003+(j%2)*.031,.045*sin(a)]);rod(m,q,v,.005,g,5);if(hazel){sphere(m,v,[.028,.040,.029],b,8);profile(m,add(v,[0,.019,0]),[[0,.031],[.019,.022]],g,8,false);for(let k=0;k<3;k++){let t=k*PI*2/3;leaf(m,v,add(v,[.043*cos(t),.042,.043*sin(t)]),.017,g,hi)}}else{sphere(m,v,[.029,.027,.027],c,8);sphere(m,add(v,[0,.025,0]),[.009,.008,.009],p.lo,6)}}
}
function fruit(m,p){
 const {c,g,b,n,hi}=p,fig=/fig/.test(n),pear=!fig,rt=[0,.015,0],anvil=/anvil/.test(n),balloon=/balloon/.test(n);profile(m,rt,anvil?[[0,.065],[.025,.110],[.067,.117],[.10,.106],[.16,.048],[.19,.026]]:balloon?[[0,.024],[.035,.061],[.090,.110],[.143,.111],[.175,.076],[.19,.025]]:[[0,.038],[.025,.090],[.072,.103],[.12,.088],[.16,pear?.05:.045],[.19,.025]],c,12);stem(m,[[0,.19,0],[.01,.225,.008]],.008,b);leaf(m,[.01,.211,.008],[.09,.235,.04],.033,g,hi);if(/anvil/.test(n)){for(let j=0;j<4;j++){let a=j*PI/2;gemGrass(m,[.075*cos(a),.09,.075*sin(a)],hi)}}if(/balloon/.test(n))for(let j=0;j<6;j++){let a=j*PI/3;stem(m,[[.095*cos(a),.07,.095*sin(a)],[.074*cos(a),.14,.074*sin(a)]],.005,hi)}
}
function root(m,p){
 const {rnd,c,g,b,hi,n,f}=p,bulb=/bulb|buckleroot/.test(f),q=[0,.115,0];
 if(bulb){profile(m,q,[[-.045,.028],[0,.068],[.058,.062],[.095,.036],[.111,.019]],b,9);m.torus(add(q,[0,.052,0]),.061,.005,c,'y',1,9);for(let j=0;j<3;j++)leaf(m,add(q,[0,.11,0]),add(q,[(j-1)*.07,.19,.05*sin(j*2)]),.026,g,hi)}
 for(let j=0;j<5;j++){let a=j*2.4,rt=add(q,[.018*cos(a),-.019,.018*sin(a)]),mid=add(rt,[.045*cos(a),-.044,.04*sin(a)]),end=add(mid,[.06*cos(a),-.025-rnd()*.026,.06*sin(a)]);stem(m,[rt,mid,end],.019-(j%3)*.003,b);for(let k=0;k<2;k++)stem(m,[lerp(mid,end,k*.4),add(lerp(mid,end,k*.4),[.035*sin(a+k),-.029,.026*cos(a+k)])],.006,c)}
 if(!bulb)stem(m,[q,add(q,[.06,.07,.045]),add(q,[.15,.09,.06])],.028,b)
}
function succulent(m,p){const {rnd,c,g,hi,n}=p,cactus=/cactus/.test(n);
 if(cactus){profile(m,[0,0,0],[[0,.06],[.07,.085],[.21,.081],[.29,.045],[.30,.008]],g,9);for(const s of [-1,1]){let q=[s*.06,.12,0];m.tube(q,[s*.14,.15,.02],.044,.038,g,7);m.tube([s*.14,.15,.02],[s*.14,.24,.02],.038,.026,g,7);for(let j=0;j<5;j++){let a=j*2*PI/5;rod(m,[.069*cos(a),.08+j*.035,.069*sin(a)],[.099*cos(a),.09+j*.035,.099*sin(a)],.003,hi,4)}}return}
 for(let j=0;j<8;j++){let a=j*2*PI/8,rt=[.018*cos(a),.015,.018*sin(a)],mid=[.086*cos(a),.085,.086*sin(a)],tip=[.17*cos(a),.21-rnd()*.05,.17*sin(a)];leaf(m,rt,mid,.037,g,hi,true,.040);leaf(m,mid,tip,.027,c,hi,true,.027)}
}
function mushroom(m,p){
 const {rnd,c,g,b,hi,lo,n,f}=p;let kind=/widow|parasol/.test(n)?'veil':/singing gill/.test(n)?'gill':/queen.*candle/.test(n)?'stinkhorn':/dronebread/.test(n)?'morel':f;
 if(/truffle/.test(kind)){for(let j=0;j<5;j++){let a=j*2.4;let q=[.036*cos(a),.049+(j%2)*.015,.036*sin(a)];sphere(m,q,[.057,.050,.056],j%2?b:lo,8);for(let k=0;k<3;k++)sphere(m,add(q,[.026*cos(k*2),.043,.026*sin(k*2)]),[.013,.009,.013],hi,6)}return}
 if(/puffball/.test(kind)){for(let j=0;j<3;j++){let q=[(j-1)*.068,.052+j*.009,.017*sin(j*2.4)],r=.047+rnd()*.018;sphere(m,q,[r,r*1.07,r],j%2?c:mix(c,pale,.40),10);for(let k=0;k<5;k++){const a=k*2.4;gemGrass(m,add(q,[.035*cos(a),.040,.035*sin(a)]),lo)}}return}
 if(/shelf/.test(kind)){let base=[-.045,.005,0];sphere(m,[0,.055,0],[.115,.052,.068],b,9);for(let j=0;j<3;j++){let q=[.025+j*.042,.065+j*.036,.015*sin(j)];m.ell(q,[.085,.020,.065],j%2?c:hi,9);m.torus(q,.072,.005,lo,'y',.74,10)}return}
 if(/jelly/.test(kind)){for(let j=0;j<5;j++){let a=j*2.4;let q=[.054*cos(a),.04+(j%2)*.015,.054*sin(a)];sphere(m,q,[.049,.065,.047],j%2?c:hi,10);sphere(m,add(q,[.012,.043,.018]),[.021,.012,.022],mix(c,pale,.4),7)}return}
 if(/cup/.test(kind)){for(let j=0;j<3;j++){let q=[(j-1)*.077,.016,.021*sin(j)],r=.038+rnd()*.012;rod(m,q,add(q,[0,.053,0]),.012,ivory);profile(m,q,[[.045,r*.38],[.075,r*.78],[.104,r]],c,10,false);profile(m,q,[[.104,r*.84],[.073,r*.61],[.050,r*.25]],lo,10,true);m.torus(add(q,[0,.104,0]),r*.92,.005,hi,'y')}return}
 const multiple=/plumcap|morel|gill|cap/.test(kind)?2:1;
 for(let j=0;j<multiple;j++){let root=[(j-.5*(multiple-1))*.097,.009,j*.021],H=.105+rnd()*.09,r=.058+rnd()*.04,q=add(root,[.014*sin(j*2.2),H,0]);stem(m,[root,lerp(root,q,.55),q],.023,ivory);
 if(/stinkhorn/.test(kind)){profile(m,q,[[0,.031],[.065,.040],[.105,.035],[.126,.012]],c,8);for(let k=0;k<5;k++){let a=k*2*PI/5;rod(m,add(q,[.032*cos(a),.02,.032*sin(a)]),add(q,[.027*cos(a),.09,.027*sin(a)]),.008,lo)}}
 else if(/morel/.test(kind)){m.ell(add(q,[0,.052,0]),[r*.74,.077,r*.73],c,10);for(let k=0;k<9;k++){let a=k*2.4,v=add(q,[r*.53*cos(a),.020+(k%3)*.035,r*.53*sin(a)]);sphere(m,v,[.022,.017,.022],lo,7);m.torus(v,.020,.004,hi,'y',.8,8)}}
 else{profile(m,q,[[0,r*.94],[.016,r],[.037,r*.82],[.060,r*.47],[.069,.012]],c,12);profile(m,q,[[-.006,r*.89],[-.026,r*.35]],ivory,10,true);
 for(let k=0;k<8;k++){let a=k*2*PI/8;rod(m,add(q,[.022*cos(a),-.023,.022*sin(a)]),add(q,[r*.82*cos(a),-.008,r*.82*sin(a)]),.004,lo,5)}
 if(/veil/.test(kind))for(let k=0;k<5;k++){let a=k*2*PI/5,v=add(q,[r*.78*cos(a),-.006,r*.78*sin(a)]);leaf(m,v,add(v,[-.016*cos(a),-.080,-.016*sin(a)]),.016,ivory,lo,false,.006)}
 else for(let k=0;k<3;k++){let a=k*2.4;sphere(m,add(q,[r*.43*cos(a),.046,r*.43*sin(a)]),[.013,.009,.013],hi,7)}if(/singing gill/.test(n))for(let k=0;k<5;k++){let a=k*2*PI/5;rod(m,add(q,[r*.69*cos(a),-.009,r*.69*sin(a)]),add(q,[r*.95*cos(a),-.025,r*.95*sin(a)]),.006,hi)}
 }}
}
function moss(m,p){
 const {rnd,c,g,hi,lo,n,f}=p,thread=/thread/.test(f),cup=/cupmoss/.test(f),mold=/mold/.test(f),lichen=/lichen/.test(f),spire=/hearthspire/.test(n);
 let count=thread?12:lichen?9:7;for(let j=0;j<count;j++){let a=j*2.4,r=.027+Math.sqrt(j/count)*.085,q=[r*cos(a),.018+(j%3)*.007,r*sin(a)];sphere(m,q,[.038+rnd()*.02,.025,.035],j%2?g:lo,7);
 if(cup||spire){const t=add(q,[.006,.05+rnd()*.025,0]);rod(m,q,t,.010,g,6);profile(m,t,[[0,.012],[.018,.029],[.039,.033]],c,8,false);profile(m,t,[[.039,.027],[.017,.017]],lo,8,true);m.torus(add(t,[0,.039,0]),.030,.005,hi,'y',1,8);if(spire&&j%2===0)crystal(m,add(t,[0,.039,0]),.014,.057,hi,5)}
 else if(thread||mold){for(let k=0;k<2;k++){const t=add(q,[.022*sin(k+j),.06+rnd()*.03,.018*cos(k+j)]);stem(m,[q,lerp(q,t,.54),t],.005,g);if(mold)sphere(m,t,[.014,.017,.013],c,6)}}
 else if(lichen){for(let k=0;k<2;k++){const t=add(q,[.025*cos(k+j),.027,.025*sin(k+j)]);leaf(m,q,t,.025,j%2?c:hi,lo,true,.010)}}
 }}
const cache=new Map();
export function plantSignature(x){return String(x?.templateId??x?.id??'')}
export function plantMesh(x){const id=x?.templateId??x?.id,d=plantDefinitions[id];if(!d)return null;if(cache.has(id)){const v=cache.get(id);cache.delete(id);cache.set(id,v);return v}const m=new Mesh(),p=setup(d);switch(d.master){case 'R01':twig(m,p);break;case 'R02':leafy(m,p);break;case 'R03':grass(m,p);break;case 'R04':blossoms(m,p);break;case 'R05':berries(m,p);break;case 'R06':fruit(m,p);break;case 'R07':root(m,p);break;case 'R08':succulent(m,p);break;case 'R09':mushroom(m,p);break;case 'R10':moss(m,p);break}
 const a=m.v,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<a.length;i+=8)for(let j=0;j<3;j++){min[j]=Math.min(min[j],a[i+j]);max[j]=Math.max(max[j],a[i+j])}for(let i=0;i<a.length;i+=8){a[i]=(a[i]-(min[0]+max[0])/2)*p.scale;a[i+1]=(a[i+1]-min[1])*p.scale;a[i+2]=(a[i+2]-(min[2]+max[2])/2)*p.scale}const v=new Float32Array(a);if(cache.size>=240)cache.delete(cache.keys().next().value);cache.set(id,v);return v}
// Shared visible palette/primitive helpers for rooted gathering meshes; inventory geometry is unchanged.
export {setup as botanicalPalette,leaf as botanicalLeaf,stem as botanicalStem,petals as botanicalPetals};
