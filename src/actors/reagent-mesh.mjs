// EQ05: all remaining fantasy reagent portions. Flat-colored, original geometry.
// Master shape, visible name/province/habitat and seeded variation only.
import {Mesh} from './equipment-mesh.mjs?v=AR06';
import {reagentDefinitions} from './reagent-index.mjs?v=BL09';
export {reagentDefinitions};
const {PI,sin,cos}=Math, C=s=>[0,2,4].map(i=>parseInt(s.replace('#','').slice(i,i+2),16)/255);
const clamp=x=>Math.max(0,Math.min(1,x)),shade=(c,k)=>c.map(v=>clamp(v*k)),mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],rad=(a,r,y=0)=>[r*cos(a),y,r*sin(a)],lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const gold=C('c7a05d'),bronze=C('93654a'),ivory=C('dbcbab'),cork=C('ad805a'),stone=C('686a70'),dark=C('302d37'),silver=C('b8c7ce'),wood=C('74533e'),sand=C('c0a57c');
const colors={'Malidor Heartlands':['c99c5b','9f854f','c0b682'],'Mycoria':['ac627d','6e9ba9','c38d59'],'Gloamweald':['8e7cb3','b08ca8','75958d'],'Rustlands':['ba6344','a68d72','be8c52'],'Ironspine Dominion':['7e8f9d','b29170','a3b0b3'],'Saurath':['6c975c','8aa96c','c3aa64'],'Amber Hives':['d79b3c','b38346','e3b46b'],'Sepulchral Marches':['8d8493','aea9a2','8e977e'],'Pale Crown':['a9cad4','c3dade','869eaf'],'Thousand Isles':['438f99','799d8e','b9ae8f'],'Violet Crucible':['a16bb6','7da8b0','c3a1c7'],'Aether Principalities':['a1b0ce','a6c9d0','c0aeb6'],'Veyr':['879c9b','b3946d','9789a2']};
function rng(seed){let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
function visual(d){const r=rng(d.seed),n=d.name.toLowerCase(),f=d.form.toLowerCase(),pal=colors[d.province]??colors.Veyr;let c=C(pal[Math.floor(r()*pal.length)]);const rules=[[/blood|ichor|heart|gore|crimson|redfin/,'9e4141'],[/venus|venom|viper|scorpion|acid|poison/,'8da34b'],[/water|rain|ice|frost|rime|winter|snow|thaw/,'8bbbd1'],[/fire|ember|cinder|slag|molten|flame|ash(en)? crown/,'ce703e'],[/shadow|starless|obsidian|night|eclipse|black/,'49405b'],[/musk|marrow|tusk|horn|tooth|ivory/,'d0b98c'],[/wraith|ghost|ectoplasm|spirit|apparition|breath/,'a5bfb1'],[/glamour|faerie|prism|echo|violet|rift|portal/,'ac83cb'],[/tide|pearl|coral|sea|brine|reef|glassback/,'72aaaa'],[/gold|amber|honey|nectar|resin|sun/,'d8a44e'],[/rot|ghoul|grave|lich|mummy|bone|dust/,'8c8583']];
for(const [pat,h] of rules)if(pat.test(n)){c=mix(C(h),c,.22);break}
if(/salt/.test(f))c=mix(c,C('e8ddc8'),.62);if(/powder|ash|dust|grit/.test(f))c=mix(c,stone,.27);
if(d.color)c=C(d.color);if(/sulphur/.test(n))c=C('d5ba47');if(/mercury/.test(n))c=silver;if(/elixir vitae/.test(n))c=C('b64b66');if(/holy relic/.test(n))c=gold;
c=shade(c,.87+r()*.24);return{r,n,f,c,hi:shade(c,1.35),lo:shade(c,.57),s:.88+r()*.25,phase:r()*2*PI,seed:d.seed}}
function profile(m,q,rows,c,n=10,cap=true,phase=0,ratio=1){let rings=rows.map(([y,r])=>Array.from({length:n},(_,j)=>add(q,[r*cos(phase+j*2*PI/n),y,r*ratio*sin(phase+j*2*PI/n)])));for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){let k=(j+1)%n;m.quad(rings[i][j],rings[i][k],rings[i+1][k],rings[i+1][j],c)}if(cap){for(let j=1;j<n-1;j++){m.tri(rings[0][0],rings[0][j+1],rings[0][j],c);m.tri(rings.at(-1)[0],rings.at(-1)[j],rings.at(-1)[j+1],c)}}}
function gem(m,q,r,h,c,n=6,phase=0){const ring=Array.from({length:n},(_,j)=>add(q,rad(phase+j*2*PI/n,r))),upper=ring.map(v=>add(q,mul(sub(v,q),.77)).map((x,k)=>k===1?x+h*.46:x)),top=add(q,[r*.16,h,0]),bottom=add(q,[-r*.13,-h*.39,0]);for(let j=0;j<n;j++){let k=(j+1)%n;m.quad(ring[j],ring[k],upper[k],upper[j],c);m.tri(upper[j],upper[k],top,shade(c,1.18));m.tri(ring[k],ring[j],bottom,shade(c,.73))}}
function oct(m,q,s,c){m.ell(q,s,c,6)}
function curved(m,pts,rs,c,n=6){for(let j=0;j<pts.length-1;j++)m.tube(pts[j],pts[j+1],rs[j],rs[j+1],c,n)}
function vial(m,p){
 const {r,c,hi,lo,n,f,phase}=p;
 let kind=/trail musk/.test(f)?0:/blood|ichor|venom/.test(f)?1:/faerie dew|nectar/.test(f)?2:/last breath|wraith|ectoplasm/.test(f)?3:/planar essence|tide essence/.test(f)?4:/war salve/.test(f)?5:/tonic|elixir/.test(n)?6:/water/.test(n)?7:8;
 const R=(kind===0?.046:kind===1?.048:kind===2?.067:kind===3?.059:kind===4?.077:kind===5?.093:kind===6?.068:kind===7?.073:.060)*(.88+r()*.27),
 H=(kind===0?.19:kind===1?.25:kind===2?.20:kind===3?.24:kind===4?.25:kind===5?.12:kind===6?.22:kind===7?.29:.20)*(.89+r()*.22);
 let seg=kind===4?6:kind===1?8:kind===5?10:kind===0?6:12,neck=R*(kind===5?.70:kind===0?.55:.38), shoulder=kind===5?.70:kind===3?.76:.64,a=phase*.17,
 rows=kind===5?[[0,R*.83],[.018,R],[H*.64,R],[H*.78,R*.9],[H*.83,neck]]:kind===2?[[0,R*.48],[H*.14,R*.83],[H*.34,R],[H*.54,R*.91],[H*.69,neck]]:kind===4?[[0,R*.70],[H*.10,R],[H*.51,R],[H*.64,R*.64],[H*.72,neck]]:[[0,R*.76],[H*.07,R],[H*.50,R],[H*shoulder,R*.80],[H*(shoulder+.065),neck]];
 // Body is opaque colored glass/pottery, with a contrasting neck and foot, not alpha texture.
 const glass=mix(c,C('80a7a9'),kind===7?.46:.13),rim=kind===4?gold:kind===5?bronze:mix(hi,silver,.27),base=kind===5?mix(wood,c,.28):glass;
 profile(m,[0,0,0],rows,base,seg,true,a);
 const neckY=rows.at(-1)[0];profile(m,[0,0,0],[[neckY,neck],[H*.89,neck],[H*.91,neck*1.14],[H,neck*1.14]],mix(hi,glass,.45),seg,true,a);
 profile(m,[0,0,0],[[H*.96,neck*1.20],[H*1.02,neck*1.20]],rim,seg,true,a);
 profile(m,[0,0,0],[[H*1.02,neck*.86],[H*1.11,neck*.78],[H*1.13,neck*.64]],kind===3?silver:kind===4?dark:cork,seg,true,a);
 if(kind===0||kind===1){profile(m,[0,0,0],[[H*.15,R*1.015],[H*.20,R*1.015]],lo,seg,false,a);profile(m,[0,0,0],[[H*.42,R*1.012],[H*.47,R*1.012]],mix(hi,ivory,.35),seg,false,a)}
 if(kind===2||kind===6){m.torus([0,H*.18,0],R*.85,.005,rim,'y',1,seg);m.torus([0,H*.53,0],R*.86,.004,rim,'y',1,seg)}
 if(kind===3){for(let j=0;j<4;j++){let t=a+j*PI/2;curved(m,[rad(t,R*.78,H*.1),rad(t+.17,R*1.012,H*.36),rad(t+.30,R*.79,H*.64)],[.005,.006,.004],hi,5)}}
 if(kind===4){for(let j=0;j<seg;j++){let t=a+j*2*PI/seg;curved(m,[rad(t,R*.73,H*.02),rad(t,R*1.012,H*.11),rad(t,R*1.012,H*.51),rad(t,R*.48,H*.72)],[.006,.006,.006,.004],rim,5)}gem(m,[0,H*1.16,0],neck*.66,.025,hi,5,a)}
 if(kind===5){profile(m,[0,0,0],[[H*.16,R*1.012],[H*.20,R*1.012]],rim,seg,false,a);profile(m,[0,0,0],[[H*.83,R*.89],[H*.91,R*.89],[H*.97,R*.70]],rim,seg,true,a);m.box([0,H*1.09,0],[neck*.56,.014,neck*.56],dark)}
 if(kind===7){m.torus([R*.62,H*.56,0],R*.51,.009,mix(hi,c,.32),'z',1.1,10);profile(m,[0,0,0],[[H*.1,R*1.001],[H*.15,R*1.001]],hi,seg,false,a)}
 // Small raised emblem, not printed text; visible classification only.
 let q=[0,H*.36,R*1.002];if(kind===1||kind===4||kind===6)gem(m,q,.014,.022,kind===1?ivory:rim,4,phase);
}
function shell(m,p){const {r,c,hi,lo,n,f,phase}=p,limpet=/limpet/.test(f),oyster=/oyster/.test(f),R=.125*(.92+r()*.2),W=R*(limpet?.77:oyster?.74:1.0),H=limpet?.094:.050;
 if(limpet){let N=13,rings=[];for(let j=0;j<=4;j++){let t=j/4;let rr=R*(1-t*.93),v=Array.from({length:N},(_,k)=>{let a=k*2*PI/N;return [rr*cos(a)*(1+.09*sin(a*6+phase)),H*t,rr*sin(a)*W/R]});rings.push(v)}for(let j=0;j<4;j++)for(let k=0;k<N;k++)m.quad(rings[j][k],rings[j][(k+1)%N],rings[j+1][(k+1)%N],rings[j+1][k],k%2?c:hi);m.ell([0,.007,0],[R*.87,.009,W*.85],lo,10);return}
 // Fan-shaped shell halves with real concavity and a narrow hinge.
 let N=oyster?13:15,hinge=[0,.04,-.10],verts=(top,j,k)=>{let t=j/4,a=-1.32+2.64*k/N,rr=R*(1+.06*sin(k*2+phase))*(oyster?1+.10*sin(k):1),u=rr*sin(a)*t,z=(-.10+rr*(1+cos(a))*.9*t),h=H*sin(t*PI*.84)*(top?1:-.72)+(top?.018:.0);return [u*(oyster?1+.16*sin(t*5):1),.045+h,z]};
 for(const top of [false,true])for(let j=0;j<4;j++)for(let k=0;k<N;k++){let a=verts(top,j,k),b=verts(top,j,k+1),d=verts(top,j+1,k),e=verts(top,j+1,k+1),col=k%2?c:mix(c,hi,.42);m.quad(a,b,e,d,col);const inner=v=>add(v,[0,top?-.008:.008,0]);m.quad(inner(d),inner(e),inner(b),inner(a),mix(ivory,c,.25));if(j===3)m.quad(d,e,inner(e),inner(d),hi)}
 m.ell(hinge,[.035,.019,.022],lo,7);if(oyster)m.ell([.02,.044,.025],[.033,.029,.031],mix(ivory,hi,.6),9)
}
function ocean(m,p){const {r,n,f,c,hi,lo,phase}=p;if(/sea fan/.test(f)){
 let root=[0,.005,0],tr=[0,.14,0];curved(m,[root,[.012,.065,0],tr],[.028,.019,.010],lo,6);let N=7;for(let k=0;k<N;k++){let a=-1.05+k*2.1/(N-1),tip=[sin(a)*.15,.13+cos(a)*.13,.018*sin(k*2+phase)];let mid=lerp(tr,tip,.54);curved(m,[lerp(root,tr,.50),mid,tip],[.009,.007,.003],c,5);for(let s of [-1,1])for(let j=0;j<2;j++){let q=lerp(mid,tip,.3+j*.4),v=add(q,[s*.034,.038,.015*sin(k+j)]);m.tube(q,v,.005,.002,hi,4);if(k<N-1&&s===1)m.tube(v,[v[0]+.02,v[1]+.012,v[2]],.003,.002,c,4)}}}
 else if(/sponge/.test(f)){for(let k=0;k<6;k++){let a=k*2.4+phase,q=rad(a,.035+.008*k),h=.08+r()*.11,R=.025+r()*.018;profile(m,q,[[0,R*.64],[h*.22,R*.90],[h*.75,R],[h,R*.92]],c,8,false);profile(m,q,[[h,R*.69],[h*.78,R*.53],[h*.35,R*.30]],lo,8,true);m.torus(add(q,[0,h,0]),R*.80,.006,hi,'y',1,8)}}
 else{m.ell([0,.04,0],[.10,.045,.095],lo,9);for(let k=0;k<14;k++){let a=k*2.4+phase,base=rad(a,.045,.065),mid=rad(a,.075,.12+r()*.045),tip=rad(a,.10+r()*.03,.09+r()*.08);curved(m,[base,mid,tip],[.013,.009,.003],k%2?c:hi,5);m.ell(tip,[.008,.010,.008],hi,5)}}}
function urchin(m,p){const {c,lo,hi,r,phase}=p,R=.076+r()*.019;m.ell([0,R*.84,0],[R,R*.82,R],lo,12);
 for(let k=0;k<34;k++){let u=(k+.5)/34,y=1-2*u,a=phase+k*2.39996,v=[Math.sqrt(1-y*y)*cos(a),y,Math.sqrt(1-y*y)*sin(a)],q=add([0,R*.84,0],mul(v,R*.90)),t=add(q,mul(v,.045+r()*.043));m.tube(q,t,.009,.001,k%3?c:hi,5)}
}
function bone(m,p){const {n,f,c,hi,lo,r,phase}=p;
 if(/marrow/.test(f)){// compact cut bone section, open ring surrounding the marrow
  let a=[-.11,.048,-.040],b=[.10,.065,.035],v=sub(b,a),axis=unit(v),e=unit(cross(axis,[0,1,0])),w=cross(axis,e),R=.040+r()*.013;
  for(let j=0;j<10;j++){const k=(j+1)%10,pt=(q,t,R)=>add(q,add(mul(e,R*cos(t*2*PI/10)),mul(w,R*sin(t*2*PI/10))));let aa=pt(a,j,R),ab=pt(a,k,R),ba=pt(b,j,R),bb=pt(b,k,R),ai=pt(a,j,R*.61),aj=pt(a,k,R*.61),bi=pt(b,j,R*.61),bj=pt(b,k,R*.61);m.quad(aa,ab,bb,ba,ivory);m.quad(ai,bi,bj,aj,lo);m.quad(aa,ai,aj,ab,shade(ivory,.84));m.quad(ba,bb,bj,bi,ivory)}
  m.tube(lerp(a,b,.10),lerp(a,b,.87),R*.49,R*.53,mix(C('a46156'),c,.3),8);for(const t of [.14,.86]){let q=lerp(a,b,t);m.ell(add(q,mul(e,R*.65)),[.031,.028,.026],ivory,7);m.ell(add(q,mul(e,-R*.65)),[.031,.028,.026],shade(ivory,.84),7)}return}
 let stinger=/stinger/.test(f),horn=/horn/.test(f),tooth=/tooth/.test(f),size=/small/.test(f)?.64:/big|giant/.test(f)?1.15:1, R=(horn?.048:stinger?.040:.043)*size;
 let pts=Array.from({length:8},(_,j)=>{let t=j/7;return horn?[.045*t*sin(PI*t),.26*t*size, .027*sin(t*PI/2)]:[-.11+.23*t*size,.05+.12*sin(t*PI*.76)*size,.045*t*t]});
 curved(m,pts,pts.map((_,j)=>R*Math.pow(1-j/8,1.05)),stinger?lo:mix(ivory,c,.20),8);
 if(horn)for(let j=1;j<7;j++){let q=pts[j];m.torus(q,R*(1-j/8)*.95,.004,hi,'y',1,9)}
 if(tooth){m.ell(pts[0],[R*1.12,R*.7,R*.92],mix(c,ivory,.7),7);for(let j=0;j<2;j++){let a=add(pts[0],[0,.025,(j-.5)*.035]);m.tube(a,add(a,[-.045,-.018,(j-.5)*.018]),.023,.009,c,6)}}
 if(stinger)for(let j=0;j<3;j++)m.ell(pts[j],[R*(1-j*.16),R*(1-j*.12),R*(1-j*.13)],c,7)
}
function feather(m,p){const {c,hi,lo,phase}=p,q=[-.14,.015,-.07],tip=[.14,.12,.07];m.tube(q,tip,.008,.002,ivory,6);for(let j=0;j<11;j++){let t=.13+j*.077,a=lerp(q,tip,t),w=.078*sin(t*PI);for(let s of [-1,1]){let b=add(a,[.035,.015,s*w]),d=add(lerp(a,tip,.16),[.025,.008,s*w*.83]);m.tri(a,b,d,s>0?c:hi);m.tri(a,d,b,lo);m.tube(a,b,.003,.001,lo,4)}}}
function eye(m,p){const {c,hi,lo}=p,q=[0,.089,0];m.ell(q,[.092,.082,.082],ivory,12);m.ell([0,.093,.069],[.052,.056,.025],mix(C('c39d47'),c,.32),12);m.ell([0,.093,.088],[.010,.043,.008],dark,9);m.ell([-.014,.113,.089],[.011,.012,.007],hi,6)}
function heart(m,p){const {c,hi,lo}=p;m.ell([0,.094,0],[.074,.084,.061],mix(c,C('a44750'),.65),10);m.ell([-.036,.145,.016],[.051,.046,.050],c,8);m.ell([.038,.145,.016],[.049,.047,.046],hi,8);m.tube([-.035,.16,0],[-.052,.225,.02],.027,.019,lo,7);m.tube([.027,.17,0],[.068,.205,.03],.023,.014,lo,6);for(let i=0;i<3;i++)curved(m,[[.052,.12,i*.019-.02],[.048,.075,.018],[.017,.035,.025]],[.007,.005,.002],hi,5)}
function tongue(m,p){const {c,hi,lo}=p;profile(m,[0,0,0],[[0,.045],[.035,.055],[.095,.047],[.14,.025]],mix(c,C('aa6979'),.55),9,true,0,.64);for(let i=0;i<6;i++)m.ell([0,.028+i*.019,.036],[.024,.008,.006],lo,6)}
function scales(m,p){const {c,hi,lo,phase}=p;for(let j=0;j<5;j++){const t=phase+j*.65,q=[(j%3-1)*.057,.013+j*.015,Math.floor(j/3)*.071-.025];const poly=[[-.045,0],[-.037,-.030],[0,-.048],[.037,-.030],[.045,0],[.020,.050],[-.020,.050]].map(([x,z])=>add(q,[x*cos(t)-z*sin(t),.005,z*cos(t)+x*sin(t)]));const tip=add(q,[0,.036,.005]);for(let i=0;i<poly.length;i++){m.tri(poly[i],poly[(i+1)%poly.length],tip,i%2?c:hi);m.tri(poly[(i+1)%poly.length],poly[i],q,lo)}}}
function serpent(m,p){const {c,hi,lo,phase}=p,pts=[];for(let i=0;i<=18;i++){let t=i/18,a=phase+t*PI*2.35,R=.038+.073*t;pts.push(rad(a,R,.025+.045*(1-t)))}curved(m,pts,pts.map((_,i)=>.023*(1-i/24)),c,7);let h=pts[0];m.ell(h,[.041,.030,.034],hi,9);for(let s of [-1,1])m.ell(add(h,[s*.024,.011,.020]),[.007,.008,.007],gold,6)}
function fiber(m,p){const {c,hi,lo,n,f,phase}=p;if(/wrapping/.test(f)){for(let j=0;j<4;j++){let q=[(j-1.5)*.045,.033,j*.014-.03];m.torus(q,.041,.017,mix(ivory,c,.35),'x',1,12);m.torus(q,.043,.006,lo,'x',1,9)}m.box([.03,.008,.08],[.088,.009,.035],ivory)}
 else if(/silk/.test(f)){for(let j=0;j<6;j++){let q=[(j-2.5)*.018,.035,.00];m.torus(q,.070,.008,j%2?hi:c,'z',.67,12)}profile(m,[0,0,0],[[0,.052],[.012,.052],[.025,.038],[.10,.038],[.11,.052],[.122,.052]],wood,10)}
 else{for(let j=0;j<12;j++){let pts=Array.from({length:7},(_,i)=>{let t=i/6,a=phase+t*2.4;return [-.125+.25*t,.014+.058*sin(t*PI),.014*(j-5.5)*sin(a)+.025*sin(t*PI*2+j*.3)]});curved(m,pts,pts.map(()=>.004),j%3?c:hi,4)}m.torus([0,.051,0],.036,.007,gold,'x',.78,10)}}
function mineral(m,p){const {r,c,hi,lo,n,f,phase}=p;
 if(/resin|blister/.test(n)||f==='resin'){for(let j=0;j<4;j++){let a=phase+j*2.4,q=rad(a,.028+.016*j,.04+r()*.025);gem(m,q,.042+r()*.024,.044+r()*.044,mix(C('c18b45'),c,.37),7,a);m.ell(add(q,[.017,.022,.008]),[.014,.009,.010],hi,6)}}
 else if(/rift/.test(f)){m.ell([0,.031,0],[.099,.034,.082],lo,7);for(let j=0;j<6;j++){let a=phase+j*2.4,q=rad(a,.034+.008*j,.041);gem(m,q,.032+r()*.012,.04+r()*.095,j%2?c:hi,4+j%3,a)}}
 else{gem(m,[0,.058,0],.11,.062,mix(lo,stone,.55),7,phase);for(let j=0;j<4;j++){let a=phase+j*PI/2;gem(m,rad(a,.061,.050),.028,.035,c,5,a)}}
}
const metalPalette={'tin':'a5b1b9','brass':'c3a15c','lead':'747582','iron':'707b84','copper':'c38356','silver':'c6ced5','gold':'d5af56','platinum':'c0c8c6'};
function ingot(m,p){const {r,n,phase}=p,col=C(metalPalette[n]??'a5a6ab'),w=.103+r()*.014,l=.145+r()*.019,h=.050+r()*.008,base=[[-w,0,-l],[w,0,-l],[w,0,l],[-w,0,l]],top=base.map(v=>[v[0]*.79,h,v[2]*.84]);for(let i=0;i<4;i++)m.quad(base[i],base[(i+1)%4],top[(i+1)%4],top[i],col);m.quad(...base,shade(col,.7));m.quad(...top,shade(col,1.18));m.box([0,h+.002,0],[w*.5,.004,l*.27],shade(col,.83));for(let i=0;i<3;i++)m.box([(i-1)*.034,h+.007,0],[.008,.003,.039],shade(col,1.25))}
function powder(m,p){const {r,c,hi,lo,n,f,phase}=p;
 let salt=/salt/.test(f),grit=/grit/.test(f),ash=/ash|dust/.test(f),type=salt?0:grit?1:ash?2:3,R=.090+r()*.029,N=9+Math.floor(r()*5),H=.049+r()*.032,container=/oath salt|field powder|relic dust|salt memory/.test(f)?1:/binding grit|molt dust|grave ash/.test(f)?2:0,baseY=container?.025:.008;
 if(container===1){profile(m,[0,0,0],[[0,R*.78],[.008,R],[.022,R*1.12],[.031,R*1.12]],dark,N,false,phase);profile(m,[0,0,0],[[.031,R],[.024,R*.80],[.014,R*.7]],wood,N,true,phase);m.torus([0,.029,0],R*1.08,.006,gold,'y',1,N)}
 if(container===2){profile(m,[0,0,0],[[0,R*.73],[.015,R*.98],[.035,R],[.041,R*.94]],bronze,N,false,phase);profile(m,[0,0,0],[[.041,R*.83],[.028,R*.74],[.014,R*.58]],lo,N,true,phase)}
 const ring=Array.from({length:N},(_,j)=>rad(phase+j*2*PI/N,R*(.75+r()*.26),baseY)),mid=ring.map(q=>[q[0]*.54,baseY+H*(.55+r()*.26),q[2]*.57]),top=[(r()-.5)*.047,baseY+H,(r()-.5)*.047];
 const surfaces=[];for(let j=0;j<N;j++){let k=(j+1)%N;m.quad(ring[j],ring[k],mid[k],mid[j],shade(c,.8+r()*.37));m.tri(mid[j],mid[k],top,shade(c,.92+r()*.25));m.tri(ring[k],ring[j],[0,baseY,0],lo);surfaces.push([ring[j],ring[k],mid[k]],[ring[j],mid[k],mid[j]],[mid[j],mid[k],top])}
 function surface(q){for(const [a,b,d] of surfaces){let den=(b[2]-d[2])*(a[0]-d[0])+(d[0]-b[0])*(a[2]-d[2]);if(Math.abs(den)<1e-10)continue;let u=((b[2]-d[2])*(q[0]-d[0])+(d[0]-b[0])*(q[2]-d[2]))/den,v=((d[2]-a[2])*(q[0]-d[0])+(a[0]-d[0])*(q[2]-d[2]))/den,t=1-u-v;if(u>=-1e-5&&v>=-1e-5&&t>=-1e-5)return a[1]*u+b[1]*v+d[1]*t}return baseY}
 for(let j=0;j<(type===2?6:12);j++){let a=phase+j*2.4,q=rad(a,R*(.18+r()*.64),0);q[1]=surface(q)+.002;if(salt||grit)gem(m,q,.009+r()*.007,.010+r()*.011,j%2?hi:c,4,a);else m.ell(q,[.012,.005,.010],j%2?hi:lo,5)}
}
function magic(m,p){const {r,c,hi,lo,n,f,phase}=p;
 if(f==='holy relic'){profile(m,[0,0,0],[[0,.063],[.016,.074],[.028,.061],[.118,.040],[.137,.050]],bronze,8);gem(m,[0,.145,0],.053,.100,ivory,6,phase);for(let j=0;j<4;j++){let a=j*PI/2;curved(m,[rad(a,.060,.026),rad(a,.073,.095),rad(a,.043,.18)],[.008,.007,.005],gold,5)}m.torus([0,.133,0],.063,.006,gold,'y',1,10);return}
 if(f==='pearl'){m.ell([0,.053,0],[.058,.053,.055],mix(ivory,c,.18),12);m.ell([-.02,.085,.028],[.021,.011,.017],shade(ivory,1.12),7);return}
 if(/animating spark/.test(f)){m.torus([0,.021,0],.067,.009,bronze,'y',1,12);m.torus([0,.180,0],.044,.008,gold,'y',1,10);gem(m,[0,.095,0],.041,.072,c,5,phase);for(let j=0;j<4;j++){let a=phase+j*PI/2;curved(m,[rad(a,.061,.025),rad(a+.19,.079,.096),rad(a+.37,.035,.181)],[.008,.007,.006],bronze,5)}}
 else if(/legendary echo/.test(f)){
  const base=[0,.025,0],center=[0,.098,0];m.torus(base,.063,.010,lo,'y',1,10);
  if(/bell under/.test(n)){profile(m,[0,0,0],[[.047,.088],[.061,.083],[.097,.063],[.151,.034],[.170,.027]],bronze,10,false);m.torus([0,.049,0],.084,.008,gold,'y',1,10);gem(m,[0,.076,0],.036,.070,c,6,phase);m.torus([0,.185,0],.027,.007,gold,'z',1,10)}
  else if(/sable mother/.test(n)){gem(m,center,.047,.09,c,6,phase);for(let j=0;j<8;j++){let a=phase+j*PI/4,q=rad(a,.102,.086);m.tube(center,q,.004,.003,silver,4);gem(m,q,.012,.022,lo,4,a)}for(let j=1;j<=3;j++)m.torus([0,.086,0],j*.033,.004,hi,'y',1,8)}
  else if(/reed-crowned|ashen crown/.test(n)){gem(m,center,.050,.085,c,6,phase);m.torus([0,.119,0],.077,.008,gold,'y',1,12);for(let j=0;j<7;j++){let a=phase+j*2*PI/7,q=rad(a,.076,.12),t=rad(a,.088,.185+(j%2)*.025);m.tube(q,t,.012,.002,/ashen/.test(n)?bronze:hi,5);if(j%2===0)gem(m,t,.010,.019,c,4,a)}}
  else if(/wound in glass/.test(n)){for(const s of [-1,1])gem(m,[s*.048,.098,0],.050,.117,c,5,phase+s*.4);for(let j=0;j<5;j++)gem(m,[.018*sin(j*2),.073+j*.030,.052*cos(j*2)],.014,.035,hi,4,j)}
  else if(/moonfang|gorehorn/.test(n)){gem(m,center,.048,.084,c,6,phase);for(const s of [-1,1])curved(m,[[s*.039,.044,.013],[s*.089,.091,.017],[s*.100,.145,0],[s*.058,.190,-.017]],[.023,.020,.012,.002],mix(ivory,c,.22),7)}
  else if(/blackforge/.test(n)){m.box([0,.044,0],[.065,.024,.060],lo);m.box([0,.139,0],[.069,.021,.044],dark);gem(m,[0,.087,0],.050,.065,c,6,phase);for(const s of [-1,1])m.box([s*.064,.093,0],[.011,.043,.037],bronze)}
  else if(/pearl widow/.test(n)){gem(m,center,.042,.082,c,6,phase);m.torus([0,.093,0],.092,.006,silver,'y',1,12);for(let j=0;j<7;j++)m.ell(rad(phase+j*2*PI/7,.091,.097),[.019,.019,.019],mix(ivory,hi,.44),8)}
  else if(/broken meridian/.test(n)){gem(m,center,.042,.106,c,6,phase);for(let j=0;j<3;j++)m.torus([0,.098,0],.072+j*.012,.005,j%2?silver:gold,['x','y','z'][j],.85,12);gem(m,[.085,.14,.015],.017,.039,hi,4,phase)}
  else if(/lantern eater/.test(n)){gem(m,center,.047,.095,c,6,phase);for(let j=0;j<4;j++){let a=phase+j*PI/2;curved(m,[rad(a,.060,.03),rad(a,.071,.085),rad(a,.048,.175)],[.007,.007,.005],lo,5)}m.torus([0,.179,0],.046,.007,gold,'y',1,10);m.torus([0,.204,0],.025,.006,gold,'z',1,10)}
  else if(/starless bailiff/.test(n)){gem(m,center,.045,.11,lo,6,phase);for(let j=0;j<5;j++){let a=j*2.4;let q=rad(a,.073,.061+j*.023);m.torus(q,.021,.005,silver,j%2?'x':'z',1.45,8)}}
  else{gem(m,center,.051,.106,c,6,phase);for(let j=0;j<4;j++){let a=phase+j*PI/2;gem(m,rad(a,.073,.081+(j%2)*.033),.022,.045,j%2?hi:lo,4,a)}m.torus([0,.098,0],.091,.006,/bronze/.test(n)?bronze:gold,'y',1,12)}
 }
 else{gem(m,[0,.070,0],.048,.106,c,6,phase);for(let j=0;j<3;j++){let a=phase+j*2.1;gem(m,rad(a,.049,.045+j*.014),.026,.055,hi,5,a)}}
}
const cache=new Map();
export const reagentSignature=x=>String(x?.templateId??x?.id??'');
export function reagentMesh(x){const id=reagentSignature(x),d=reagentDefinitions[id];if(!d)return null;if(cache.has(id)){const v=cache.get(id);cache.delete(id);cache.set(id,v);return v}const p=visual(d),m=new Mesh();switch(d.master){case 'P03':vial(m,p);break;case 'J02':case 'J03':magic(m,p);break;case 'R11':shell(m,p);break;case 'R12':ocean(m,p);break;case 'R13':urchin(m,p);break;case 'R14':bone(m,p);break;case 'R15':feather(m,p);break;case 'R16':eye(m,p);break;case 'R17':heart(m,p);break;case 'R18':tongue(m,p);break;case 'R19':scales(m,p);break;case 'R20':serpent(m,p);break;case 'R21':fiber(m,p);break;case 'R22':mineral(m,p);break;case 'R23':ingot(m,p);break;case 'R24':powder(m,p);break}
 let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],a=m.v;for(let i=0;i<a.length;i+=8)for(let j=0;j<3;j++){min[j]=Math.min(min[j],a[i+j]);max[j]=Math.max(max[j],a[i+j])}
 for(let i=0;i<a.length;i+=8){a[i]=(a[i]-(min[0]+max[0])/2)*p.s;a[i+1]=(a[i+1]-min[1])*p.s;a[i+2]=(a[i+2]-(min[2]+max[2])/2)*p.s}
 const v=new Float32Array(a);if(cache.size>=240)cache.delete(cache.keys().next().value);cache.set(id,v);return v}
