// FA06: original untextured mechanical sculpture. All motion is visual,
// derived from the existing authoritative actor pose. No new equipment IDs.
import {appendEquipment} from './gear-models.mjs';
export const constructRows=[
[166,'gearSentry','9d763c','debd75','5a4837'],[167,'ironGate','4a535b','9aa7a9','4f3e32'],
[168,'furnaceGolem','5c4540','e29b4c','292c31'],[169,'conduitGolem','7d9fb2','cce9ee','bb7849'],
[170,'fleshLaborer','b58a78','e6b8a0','80545d'],[171,'gargoyleWard','687579','adb7af','444e56'],
[172,'clayPorter','b76b49','e5aa77','773f39'],[173,'glassSentinel','789eaa','c1e4df','bd9dea'],
[174,'siltDredger','94654b','b58b65','687e76'],[175,'surveyDrone','b67d4f','efd19b','537e79'],
[176,'runeWarden','697d77','a9afa1','83dad0'],[177,'marbleStatue','c0bcb1','ebe5d6','938e85'],
[178,'haulEngine','575b61','a0a19b','977455'],[179,'saltObserver','a6baac','e2e7c9','455d66'],
[180,'obsidianUnit','2e333d','65737e','a86b4c'],[181,'mercuryMimic','9aaab5','e0e8e7','576b86'],
[182,'hiveKeeper','736d58','c2ae7d','b28e44'],[183,'relayGuardian','655f55','bdb7a2','7bc9df'],
[184,'boneAutomaton','e0d1af','f0e6cf','b08b53'],[185,'blackforgeFrame','333940','7d8684','b27648']];
export const constructHeight={gearSentry:1.7,ironGate:1.65,furnaceGolem:1.58,conduitGolem:1.68,fleshLaborer:1.75,gargoyleWard:1.48,clayPorter:1.35,glassSentinel:1.8,siltDredger:1.15,surveyDrone:1.08,runeWarden:1.72,marbleStatue:1.89,haulEngine:1.83,saltObserver:1.55,obsidianUnit:1.6,mercuryMimic:1.75,hiveKeeper:1.15,relayGuardian:2.05,boneAutomaton:1.8,blackforgeFrame:1.86};
const PI=Math.PI,cos=Math.cos,sin=Math.sin,add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(x=>x*s),unit=a=>mul(a,1/(Math.hypot(...a)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),dark=rgb('242b30'),black=rgb('192328'),brass=rgb('b08c53'),steel=rgb('8a9a9f'),fire=rgb('ffca68'),ice=rgb('b9e9f1'),iv=rgb('eadfc6');
function anchor(m,g,k,p,d=[1,0,0]){m[g]??={};m[g][k]={point:[...p],direction:unit(d)}}
const socket=(m,k,q,d)=>anchor(m,'sockets',k,q,d),bone=(m,k,q,d)=>anchor(m,'bones',k,q,d);
// Bevels are genuine sculpted faces rather than textured highlights.
function block(m,q,sz,c,rot=0,bevel=.22){
 const [x,y,z]=sz,be=Math.min(x,z)*bevel,co=cos(rot),si=sin(rot),ring=[[-x+be,-z],[x-be,-z],[x,-z+be],[x,z-be],[x-be,z],[-x+be,z],[-x,z-be],[-x,-z+be]];
 const make=(v,h,s)=>add(q,[co*v[0]*s+si*v[1]*s,h,-si*v[0]*s+co*v[1]*s]);
 const layers=[[-y,.82],[-y*.72,1],[y*.72,1],[y,.82]].map(([h,s])=>ring.map(v=>make(v,h,s)));
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){let k=(i+1)%8;m.quad(layers[j][i],layers[j][k],layers[j+1][k],layers[j+1][i],c)}
 for(let i=1;i<7;i++){m.tri(layers[0][0],layers[0][i+1],layers[0][i],c);m.tri(layers[3][0],layers[3][i],layers[3][i+1],c)}
}
function disc(m,q,r,t,col,axis='x',n=10){const v=axis==='z'?[0,0,t]:axis==='y'?[0,t,0]:[t,0,0];m.tube(sub(q,v),add(q,v),r,r,col,n)}
function ring(m,q,r,w,col,phase=0,axis='x',teeth=0){
 const n=m.detail?Math.max(12,teeth):8,pts=[];
 const pt=(a,rr)=>add(q,axis==='y'?[cos(a)*rr,0,sin(a)*rr]:axis==='z'?[cos(a)*rr,sin(a)*rr,0]:[0,cos(a)*rr,sin(a)*rr]);
 for(let i=0;i<=n;i++)pts.push(pt(i*2*PI/n+phase,r));m.chain(pts,pts.map(()=>w),col,5);
 if(teeth)for(let i=0;i<(m.detail?teeth:Math.ceil(teeth/2));i++){const a=i*2*PI/(m.detail?teeth:Math.ceil(teeth/2))+phase;m.tube(pt(a,r),pt(a,r+w*2.4),w*1.05,w*.86,col,4)}
}
function prism(m,q,x,y,z,c,rot=0){const a=[0,y,0],b=[0,-y,0],P=[[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]].map(v=>add(q,[v[0]*cos(rot)+v[2]*sin(rot),0,-v[0]*sin(rot)+v[2]*cos(rot)]));for(let i=0;i<4;i++){m.tri(add(q,a),P[i],P[(i+1)%4],c);m.tri(add(q,b),P[(i+1)%4],P[i],c)}}
function rivets(m,q,depth,w,h,col){for(const s of [-1,1])for(const y of [-1,1])disc(m,add(q,[depth,y*h,s*w]),.025,.013,col,'x',6)}
function coil(m,q,r,h,col,phase=0,axis='y'){let pts=[];const n=m.detail?24:12;for(let i=0;i<=n;i++){const t=i/n,a=t*PI*6+phase;pts.push(add(q,axis==='y'?[cos(a)*r,h*(t-.5),sin(a)*r]:[h*(t-.5),cos(a)*r,sin(a)*r]))}m.chain(pts,pts.map(()=>.014),col,5)}
function panel(m,q,depth,w,h,c){block(m,add(q,[depth,0,0]),[.021,h,w],c)}
function joint(m,a,b,col,light,r=.07){m.tube(a,b,r*.70,r*.56,col,6);m.tube(lerp(a,b,.18),lerp(a,b,.52),r*1.04,r*1.04,light,6)}
function face(m,q,depth,w,col){panel(m,q,depth,w*.83,.033,dark);for(const s of [-1,1])m.ell(add(q,[depth+.025,.005,s*w*.47]),[.014,.020,.041],col,0,7,3)}
function seam(m,a,b,c){m.tube(a,b,.010,.010,c,4);for(let i=1;i<5;i++){const p=lerp(a,b,i/5);m.tube(add(p,[.01,.022,-.022]),add(p,[.01,-.022,.022]),.009,.009,dark,4)}}
function humanoid(m,r,p){
 const {base:c,light:d,accent:a}=p,n=r.n,heavy=[167,168,178,180,185].includes(n),organic=[170,181].includes(n),stone=[169,171,172,176,177].includes(n),glass=n===173,bonework=n===184;
 const w=({166:.22,167:.33,168:.31,169:.31,170:.27,171:.29,172:.30,173:.19,176:.32,177:.24,178:.37,180:.33,181:.22,183:.23,184:.22,185:.39})[n],depth=heavy?.24:n===172?.28:.15;
 const hy=n===172?.50:.70,cy=n===172?.82:1.12,hy2=n===172?1.13:1.49,bob=p.bob+(n===171?.12+sin(p.phase)*.04:0),hip=[-.035,hy+bob,0],chest=[.02,cy+bob,0],head=[.07+p.attack*.06,hy2+bob-p.attack*.06,0];
 const fit={width:w,depth,length:cy-hy,hip,chest,scale:Math.max(.65,Math.min(1.3,w/.23)),hands:{},handAxes:{},guard:p.guard};
 if(organic||n===172||n===177){m.ell(hip,[depth,.14,w*.79],c,0,10,5);m.ell(chest,[depth+.04,(cy-hy)*.75,w],c,.02,10,5);m.tube(hip,chest,w*.65,w*.65,c,8)}
 else if(bonework){joint(m,hip,chest,brass,steel,.087);m.ell(hip,[.16,.11,.18],c,0,7,3);for(let i=0;i<4;i++){const q=add(chest,[0,.17-i*.09,0]);for(const s of [-1,1])m.chain([add(q,[-.12,0,0]),add(q,[.02,.02,s*.19]),add(q,[.19,-.035,s*.09]),add(q,[.18,-.055,0])],[.026,.024,.023,.020],c,5)}}
 else if(glass){prism(m,chest,.18,.29,.22,d,.3);for(const s of [-1,1])m.tube(add(chest,[-.12,-.21,s*.15]),add(chest,[.08,.25,s*.15]),.024,.024,c,5);prism(m,add(chest,[.165,.02,0]),.10,.16,.12,a,.4)}
 else{block(m,hip,[depth*.75,.12,w*.80],a);if(n===166||n===183){m.tube(add(chest,[0,-.25,0]),add(chest,[0,.25,0]),w*.80,w*.91,c,8);m.ell(chest,[depth,.23,w],c,0,8,4)}
 else block(m,chest,[depth,.27,w],c,0,.32);rivets(m,chest,depth,w*.72,.18,d)}
 if(n===166){disc(m,add(chest,[depth+.025,0,0]),.13,.03,d);ring(m,add(chest,[depth+.055,0,0]),.12,.015,a,p.phase,'x',12);disc(m,add(chest,[depth+.075,0,0]),.044,.025,steel);for(let i=0;i<3;i++)ring(m,add(chest,[-depth,.11-i*.10,0]),.063,.013,d,-p.phase+i,'x',8)}
 if(n===167){panel(m,chest,depth,.26,.19,dark);for(let i=-2;i<=2;i++)block(m,add(chest,[depth+.025,0,i*.09]),[.025,.19,.018],d);block(m,add(chest,[depth+.058,.075,0]),[.026,.036,.255],a)}
 if(n===168){panel(m,chest,depth,.21,.18,black);block(m,add(chest,[depth+.024,-.025,0]),[.022,.125,.17],fire);for(let i=-2;i<=2;i++)block(m,add(chest,[depth+.052,-.025,i*.065]),[.022,.145,.012],dark);for(const s of [-1,1]){const q=add(chest,[-.11,.22,s*.22]);m.tube(q,add(q,[0,.35,0]),.066,.073,c,8);m.tube(add(q,[0,.30,0]),add(q,[0,.36,0]),.095,.095,a,7);prism(m,add(q,[0,.41+.025*sin(p.phase),0]),.055,.09,.055,d,.3)}}
 if(n===169){for(const s of [-1,1]){const q=add(chest,[depth*.8,.20,s*.20]);m.chain([q,add(q,[.09,.06,s*.04]),add(q,[.12,-.25,s*.04]),add(q,[-.02,-.32,-s*.10])],[.035,.035,.037,.037],a,7);prism(m,add(chest,[-.05,.29,s*.24]),.11,.20,.093,ice,.3)}prism(m,add(chest,[depth+.03,0,0]),.075,.14,.14,d,.5)}
 if(n===170){seam(m,add(chest,[depth+.025,.22,-.17]),add(chest,[depth+.045,-.20,.14]),a);for(const s of [-1,1])disc(m,add(head,[0,-.12,s*.16]),.055,.041,brass,'z',6)}
 if(n===172){for(let j=0;j<3;j++)disc(m,add(chest,[depth+.018,.08-j*.072,0]),.074-j*.012,.012,a,'x',8);for(const s of [-1,1])m.tube(add(chest,[-.10,.13,s*.18]),add(chest,[-.26,.13,s*.18]),.075,.065,d,8)}
 if(n===176){panel(m,chest,depth,.21,.21,dark);const q=add(chest,[depth+.043,0,0]);m.chain([add(q,[0,.16,-.12]),add(q,[0,-.16,-.12]),add(q,[0,-.16,.12]),add(q,[0,.06,.12]),add(q,[0,.06,-.02]),add(q,[0,-.03,-.02])],[.022,.022,.022,.022,.022,.022],a,5)}
 if(n===177){block(m,add(chest,[depth*.45,.04,0]),[depth*.65,.22,w*.76],d);for(const s of [-1,1])block(m,add(hip,[.04,-.13,s*.10]),[.18,.16,.085],d)}
 if(n===178){disc(m,add(chest,[depth+.04,.06,0]),.19,.04,d);ring(m,add(chest,[depth+.09,.06,0]),.163,.024,a,p.phase,'x',12);for(const s of [-1,1])disc(m,add(chest,[-.04,.03,s*.31]),.17,.055,a,'z',9)}
 if(n===180){for(const s of [-1,1])block(m,add(chest,[depth*.65,.09,s*.21]),[.15,.21,.16],d,s*.25);prism(m,add(chest,[depth+.04,0,0]),.08,.12,.10,a,.4)}
 if(n===181){for(const s of [-1,1])m.ell(add(chest,[.05,.03,s*.17]),[.12,.17,.11],d,.2,8,4)}
 if(n===183){for(const s of [-1,1]){const q=add(chest,[-.09,.20,s*.24]);joint(m,add(q,[0,-.18,0]),add(q,[0,.51,0]),steel,d,.045);coil(m,add(q,[0,.13,0]),.070,.46,a,p.phase);m.ell(add(q,[0,.53,0]),[.10,.09,.10],d,0,8,4)}}
 if(n===185){panel(m,chest,depth,.28,.20,dark);for(let i=-2;i<=2;i++)block(m,add(chest,[depth+.045,-.02,i*.105]),[.03,.18,.037],i%2?d:a)}
 joint(m,add(chest,[0,.19,0]),head,dark,steel,.065);
 if(n===181||n===170||n===177||n===172||n===171){
 m.ell(head,[.16,.19,.15],c,0,9,5);
 m.ell(add(head,[.105,-.075,0]),[n===171?.135:.085,.08,.12],d,0,8,4);
 const eyeColor=n===177?d:n===171?rgb('d3b16d'):n===181?black:a;
 for(const s of [-1,1]){const q=add(head,[.137,.04,s*.075]);m.ell(q,[.023,.026,.039],n===177?a:dark,0,7,3);m.ell(add(q,[.017,.005,0]),[.013,.013,.023],eyeColor,0,6,2);if(n===171)m.tube(add(q,[-.012,.033,-s*.033]),add(q,[-.016,.070,s*.048]),.029,.023,a,5)}
 m.tube(add(head,[.128,.015,0]),add(head,[.188,-.05,0]),n===171?.045:.027,.018,d,5);
 if(n===171)for(const side of [-1,1])m.tube(add(head,[.18,-.09,side*.08]),add(head,[.20,-.03,side*.08]),.023,.003,iv,4);
 if(n===170)seam(m,add(head,[.13,.1,-.07]),add(head,[.16,-.03,-.07]),a);
 if(n===177){for(let j=-2;j<=2;j++)m.ell(add(head,[-.01,.12,j*.046]),[.14,.075,.03],d,.12,6,3)}
 if(n===172)disc(m,add(head,[.14,.125,0]),.045,.012,a,'x',6)
 }
 else if(glass||n===169){prism(m,head,.14,.205,.15,d,.24);face(m,head,.13,.11,n===169?ice:a)}
 else if(bonework){m.ell(head,[.14,.15,.13],c,0,8,4);face(m,head,.12,.10,fire);m.tube(add(head,[.02,-.12,-.09]),add(head,[.02,-.12,.09]),.045,.045,brass,6);for(let j=-1;j<=1;j++)m.tube(add(head,[.13,-.06,j*.05]),add(head,[.14,-.12,j*.05]),.014,.014,iv,4)}
 else if(n===180||n===185){block(m,head,[.17,.12,.16],c,0,.45);prism(m,add(head,[.17,.02,0]),.18,.10,.14,d,.1);face(m,head,.18,.12,fire)}
 else{block(m,head,[.14,.14,.145],c,0,.30);face(m,head,.135,.12,n===176?a:fire);if(n===166)ring(m,add(head,[-.015,.145,0]),.074,.015,d,p.phase,'y',8)}
 if(n===171){for(const s of [-1,1]){m.tube(add(head,[-.01,.12,s*.10]),add(head,[-.04,.29,s*.16]),.065,.003,a,5);const rt=add(chest,[-.13,.13,s*.16]),jt=add(rt,[-.05,.23,s*.32]),tip=add(rt,[-.21,.24+sin(p.phase*2)*.18,s*.83]),low=add(rt,[-.48,-.28,s*.31]);m.wing([rt,jt,tip,add(tip,[-.15,-.26,-s*.10]),low],[c,d,c,a]);m.chain([rt,jt,tip],[.052,.041,.008],a,6);m.tube(jt,low,.03,.012,d,5)}}
 socket(m,'head',add(head,[0,.18,0]));socket(m,'mouth',add(head,[.16,-.055,0]));socket(m,'back',add(chest,[-depth,0,0]),[-1,0,0]);bone(m,'Hips',hip,[0,1,0]);bone(m,'Spine',lerp(hip,chest,.55),sub(chest,hip));bone(m,'Chest',chest,[0,1,0]);bone(m,'Neck',lerp(chest,head,.75),sub(head,chest));bone(m,'Head',head,[1,0,0]);
 for(const s of [1,-1]){
 const L=s===1?'Right':'Left',key=L.toLowerCase(),phase=p.phase+(s===1?0:PI),stride=sin(phase)*p.move*.16,sh=add(chest,[0,.12,s*w*1.02]),E=add(sh,[.04+stride+p.attack*.20,-.24,s*.075]),H=add(E,[.10+stride*.45+(s===1?p.attack*.29:p.attack*.10),-.23+(s===1?p.attack*.18:0),s*.02]),th=heavy?.115:organic?.092:.072,axis=unit(sub(H,E));
 if(organic||n===177||n===172||n===171){m.chain([sh,E,H],[th*1.25,th,th*.72],c,8);m.ell(H,[th,.064,th],d,0,8,4);if(n===170)seam(m,add(lerp(sh,E,.4),[.09,.04,-.04]),add(lerp(sh,E,.7),[.09,-.04,.04]),a)}
 else{m.ell(sh,[th*1.1,th*1.05,th*1.1],a,0,8,4);joint(m,sh,E,stone?c:dark,stone?d:steel,th);disc(m,E,th*.88,.055,a,'z',8);
 if(n===178){const pts=[];for(let j=0;j<5;j++)pts.push(add(lerp(E,H,j/4),[sin(p.phase+j)*.03,0,sin(j)*.03]));for(let j=0;j<4;j++)ring(m,pts[j],.055,.016,d,phase+j,j%2?'z':'x');joint(m,pts[3],H,a,d,.055)}
 else joint(m,E,H,stone?c:dark,stone?d:d,th*.84);
 if(n===185&&s===1){block(m,add(H,[.065,0,0]),[.19,.11,.13],d);block(m,add(H,[.17,0,0]),[.09,.145,.15],c)}
 else if(n===180){prism(m,add(H,[.08,.005,0]),.15,.077,.08,d,.2)}
 else if(bonework){m.tube(add(E,[0,0,.04]),add(H,[0,0,.04]),.031,.026,iv,6);m.tube(add(E,[0,0,-.04]),add(H,[0,0,-.04]),.031,.026,iv,6);m.ell(H,[.065,.06,.058],brass,0,7,3)}
 else {block(m,H,[th*.80,.07,th*.74],n===169?d:c);for(let j=-1;j<=1;j++)m.tube(add(H,[.035,-.015,j*.034]),add(H,[.10,-.045,j*.032]),.019,.014,d,4)}
 if(heavy)block(m,add(sh,[0,.04,s*.03]),[th*1.3,.08,th*1.15],d);
 }
 const hj=add(hip,[0,-.06,s*w*.57]),K=[.06+stride*.36,hy*.48+bob,s*w*.62],F=[.07+stride,.07+bob+Math.max(0,cos(phase))*p.move*.09,s*w*.65];
 if(organic||n===177||n===172||n===171){m.chain([hj,K,F],[th*1.3,th,th*.70],c,8);m.ell(add(F,[.04,0,0]),[.13,.063,th],d,0,8,3)}
 else{joint(m,hj,K,stone?c:dark,stone?d:steel,th*1.1);disc(m,K,th*.80,.045,a,'z',8);joint(m,K,F,stone?c:dark,stone?d:d,th);block(m,add(F,[.045,0,0]),[.14,.07,th*.94],c);if(bonework){m.tube(add(K,[0,0,.035]),add(F,[0,0,.035]),.032,.022,iv,5);m.tube(add(K,[0,0,-.035]),add(F,[0,0,-.035]),.032,.022,iv,5)}}
 fit.hands[key]=H;fit.handAxes[key]=axis;socket(m,'hand'+L,H,axis);socket(m,'hip'+L,add(hip,[0,0,s*w*.75]),[1,0,0]);bone(m,L+'Shoulder',sh,sub(E,sh));bone(m,L+'Arm',sh,sub(E,sh));bone(m,L+'ForeArm',E,axis);bone(m,L+'Hand',H,axis);bone(m,L+'UpLeg',hj,sub(K,hj));bone(m,L+'Leg',K,sub(F,K));bone(m,L+'Foot',F,[1,0,0]);
 }
 // Marble soldier's integral stone carving, not a separate equipment record.
 if(n===177&&!p.gear.some(g=>g.slot==='weapon')){const H=fit.hands.left,tip=add(H,[.23+p.attack*.31,.48-p.attack*.15,-.12]);m.tube(H,tip,.062,.004,d,4);m.tube(add(H,[0,.04,-.13]),add(H,[0,.04,.13]),.035,.035,a,6)}
 appendEquipment(m,p.gear,fit);
}
function drone(m,r,p){
 const {base:c,light:d,accent:a}=p,q=[p.attack*.10,.68+p.bob+sin(p.phase)*.065,0];
 m.ell(q,[.26,.26,.26],c,0,12,6);ring(m,q,.266,.033,d,p.phase,'y',12);disc(m,add(q,[.24,0,0]),.15,.05,steel);disc(m,add(q,[.29,0,0]),.102,.025,dark);m.ell(add(q,[.324,0,0]),[.04,.075,.075],a,0,8,4);
 for(const s of [-1,1]){const v=add(q,[-.05,.02,s*.24]);disc(m,v,.10,.05,d,'z',8);m.tube(v,add(v,[-.14,.18,s*.13]),.017,.006,c,5);m.ell(add(v,[-.14,.18,s*.13]),[.032,.032,.032],a,0,7,3)}
 ring(m,add(q,[0,-.27,0]),.14,.025,a,-p.phase,'y');socket(m,'head',q);socket(m,'back',add(q,[-.26,0,0]));socket(m,'mouth',add(q,[.35,0,0]));
}
function observer(m,r,p){const {base:c,light:d,accent:a}=p,q=[p.attack*.08,.79+p.bob+sin(p.phase)*.07,0];prism(m,q,.31,.61,.32,c,p.phase*.14);prism(m,add(q,[.17,.10,0]),.24,.39,.24,d,p.phase*.21);disc(m,add(q,[.448,.06,0]),.122,.028,dark);m.ell(add(q,[.490,.06,0]),[.032,.069,.069],a,0,8,4);ring(m,q,.40,.020,d,p.phase,'y');for(let j=0;j<4;j++){let t=j*PI/2+p.phase;prism(m,add(q,[cos(t)*.42,-.23+sin(t)*.05,sin(t)*.42]),.072,.18,.065,j%2?d:c,t)}socket(m,'head',q);socket(m,'mouth',add(q,[.52,.06,0]));socket(m,'back',add(q,[-.31,0,0]))}
function dredger(m,r,p){
 const {base:c,light:d,accent:a}=p,q=[-.10,.63+p.bob,0],reach=p.attack*.19;block(m,q,[.44,.23,.30],c);block(m,add(q,[-.13,.27,0]),[.24,.12,.22],d);panel(m,q,.44,.24,.15,dark);for(const s of [-1,1]){for(let j=0;j<3;j++){const v=add(q,[-.28+j*.25,-.25,s*.32]);disc(m,v,.135,.06,d,'z',9);disc(m,add(v,[0,0,s*.065]),.052,.02,a,'z',6)}const v=add(q,[.10,.13,s*.24]),e=add(v,[.25,.05,s*.035]),h=add(e,[.30+reach,-.34+p.attack*.12,0]);joint(m,v,e,dark,d,.08);joint(m,e,h,a,d,.067);disc(m,e,.079,.04,c,'z',8)}
 const f=add(q,[.75+reach,-.24+p.attack*.12,0]);block(m,add(f,[-.10,-.09,0]),[.20,.041,.31],d);block(m,add(f,[-.27,.045,0]),[.045,.14,.31],c);for(const s of [-1,1])block(m,add(f,[-.10,.01,s*.275]),[.20,.10,.039],c);for(let j=-2;j<=2;j++)m.tube(add(f,[.09,-.09,j*.112]),add(f,[.19,-.12,j*.112]),.039,.004,d,4);socket(m,'mouth',f);socket(m,'back',add(q,[-.42,0,0]));socket(m,'head',add(q,[0,.35,0]));
}
function hive(m,r,p){
 const {base:c,light:d,accent:a}=p,q=[-.12,.66+p.bob,0],h=add(q,[.50,.06,0]);m.ell(q,[.49,.37,.34],c,0,10,5);for(let j=0;j<5;j++){const v=add(q,[-.32+j*.14,.22,0]);block(m,v,[.065,.10,.25],j%2?c:d,.03)}block(m,h,[.19,.18,.24],d);face(m,h,.19,.22,a);
 for(const s of [-1,1])for(let j=0;j<3;j++){const t=p.phase+j*2.1+(s===1?0:PI),v=add(q,[-.31+j*.25,-.06,s*.25]),e=add(v,[sin(t)*.10,.00,s*.25]),f=add(e,[sin(t)*p.move*.18,-.55+Math.max(0,cos(t))*p.move*.09,s*.04]);joint(m,v,e,dark,brass,.060);joint(m,e,f,c,d,.065);disc(m,e,.07,.04,a,'z',7);m.ell(f,[.10,.047,.075],c,0,6,3)}
 for(let j=0;j<3;j++){let v=add(q,[-.2+j*.19,.40+p.attack*.07,0]);disc(m,v,.10,.03,a,'y',8);prism(m,add(v,[0,.06,0]),.065,.10,.065,d,j)}
 for(const s of [-1,1])m.chain([add(h,[.15,-.07,s*.15]),add(h,[.39+p.attack*.12,-.10,s*.27]),add(h,[.48+p.attack*.12,-.08,s*.08])],[.065,.045,.008],a,5);
 socket(m,'mouth',add(h,[.40,0,0]));socket(m,'head',h);socket(m,'back',add(q,[0,.39,0]));
}
export function createConstruct(m,r,p){if(r.n===175)return drone(m,r,p);if(r.n===179)return observer(m,r,p);if(r.n===174)return dredger(m,r,p);if(r.n===182)return hive(m,r,p);return humanoid(m,r,p)}
