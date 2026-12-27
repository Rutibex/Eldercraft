// FA07 original aquatic geometry: +X forward, Y up. Existing visual root,
// creature stats and habitat remain authoritative; all swimming is render-only.
import {appendEquipment} from './gear-models.mjs';
export const aquaticRows=[
[186,'redfinFish','657d79','c5cdb8','c15443'],[187,'glassEel','9cc3bb','d5e4d6','d1b56a'],
[188,'saltCrab','a74f3d','e59365','744435'],[189,'needleFish','91a3a9','e5e9df','587a88'],
[190,'reefShark','647e8e','ccd6d2','3e525f'],[191,'lanternAngler','343c50','9db3aa','e0cb6a'],
[192,'tideJelly','81b0c0','cee5e4','456eac'],[193,'mireLamprey','4f5951','9d8c73','b6a58a'],
[194,'brineSnake','498d83','b8c79f','345b60'],[195,'shellTortoise','697b54','ada277','88745a'],
[196,'coralCrab','9e6b75','e3a78f','4c8584'],[197,'wreckOctopus','895f59','d6b29b','5a6e7e'],
[198,'reefkinFighter','a55a44','dc9370','80564d'],[199,'reefkinCaller','63898a','c3c9a2','ac8365'],
[200,'pearlLamia','8eaaa5','e4deca','a799ac'],[201,'pearlHunter','677e80','d6e1d8','ad8766'],
[202,'leviathanCalf','324d66','97adba','657e8d'],[203,'inkSquid','4a405d','b6a9b6','64768f'],
[204,'cinderRay','373f47','9f7662','d35e40'],[205,'coralWyrm','507d7f','b7c3a4','c27d76']];
export const aquaticHeight={redfinFish:1.0,glassEel:1.0,saltCrab:.80,needleFish:.85,reefShark:1.24,lanternAngler:1.36,tideJelly:1.50,mireLamprey:.90,brineSnake:1.32,shellTortoise:.86,coralCrab:1.0,wreckOctopus:1.05,reefkinFighter:1.68,reefkinCaller:1.77,pearlLamia:1.58,pearlHunter:1.68,leviathanCalf:1.32,inkSquid:1.38,cinderRay:1.0,coralWyrm:1.55};
const PI=Math.PI,sin=Math.sin,cos=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),unit=v=>mul(v,1/(Math.hypot(...v)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),dark=rgb('24343d'),iv=rgb('eee0b8'),gold=rgb('e8c976'),black=rgb('172a33');
function anchor(m,g,k,q,d=[1,0,0]){m[g]??={};m[g][k]={point:[...q],direction:unit(d)}}
const socket=(m,k,q,d)=>anchor(m,'sockets',k,q,d),bone=(m,k,q,d)=>anchor(m,'bones',k,q,d);
function fin(m,pts,c,d){m.wing(pts,[c,d,c,d]);}
function eye(m,q,r=.035,col=gold){m.ell(q,[r,r,r*.8],black,0,7,3);m.ell(add(q,[r*.32,r*.08,Math.sign(q[2]||1)*r*.5]),[r*.54,r*.52,r*.30],col,0,6,2)}
function teeth(m,q,w,r,col=iv){for(const s of [-1,1])for(let j=0;j<4;j++){let v=add(q,[-j*r*.9,.012,s*(w-j*.012)]);m.tube(v,add(v,[.009,-r,0]),r*.35,.002,col,4)}}
function coral(m,q,c,d,len,phase){const v=add(q,[.025,len*.48,.03*sin(phase)]),tip=add(v,[.06,len*.52,.045*cos(phase)]);m.chain([q,v,tip],[len*.10,len*.08,len*.026],c,6);for(const s of [-1,1]){const a=add(v,[.02,len*.19,s*len*.31]),b=add(a,[.015,len*.29,s*.04]);m.chain([v,a,b],[len*.064,len*.05,len*.018],d,5)}}
function shell(m,q,sz,p){m.ell(q,sz,p.base,0,10,5);for(let j=0;j<6;j++){const a=j*PI/3,v=add(q,[cos(a)*sz[0]*.64,sz[1]*.67,sin(a)*sz[2]*.64]);m.ell(v,[sz[0]*.29,sz[1]*.29,sz[2]*.29],j%2?p.light:p.accent,0,6,3)}}
function fish(m,r,p){
 const {base:c,light:d,accent:a}=p,n=r.n,shark=n===190,whale=n===202,angler=n===191,needle=n===189;
 const [L,H,W]=whale?[.74,.34,.33]:shark?[.64,.23,.22]:angler?[.35,.34,.28]:needle?[.43,.10,.085]:[.42,.25,.13];
 const q=[0,.56+p.bob+sin(p.phase)*.026,0],attack=p.attack,head=add(q,[L*.68,0,0]);m.ell(q,[L,H,W],c,.025,12,6);m.ell(add(q,[.08,-H*.53,0]),[L*.75,H*.50,W*.84],d,.02,10,4);
 const nose=add(head,[L*(needle?.35:whale?.31:.30),-(shark?H*.13:0),0]);m.ell(head,[L*.50,H*.82,W*.82],c,0,10,4);
 if(needle)m.chain([head,nose,add(nose,[.38+attack*.08,0,0])],[.075,.042,.002],d,6);
 else if(shark){m.tube(head,add(nose,[.10,-.04,0]),W*.67,.025,c,7)}
 else if(whale)m.ell(nose,[.25,H*.76,W*.9],c,.05,10,4);
 else m.ell(nose,[angler?.15:.10,H*.5,W*.74],d,0,8,4);
 const jaw=add(nose,[.015,-H*.25-attack*.04,0]);
 if(!needle){m.ell(jaw,[angler?.11:.07,angler?.085+attack*.035:.025+attack*.016,W*(angler?.91:.60)],dark,.02,8,3);if(shark||angler||n===186)teeth(m,add(jaw,[.028,.025,0]),W*.66,angler?.050:.030)}
 for(const s of [-1,1]){eye(m,add(head,[L*.24,H*.22,s*W*.76]),whale?.040:angler?.052:.030,angler?gold:d);for(let j=0;j<(shark?5:2);j++){const v=add(head,[-.06-j*.046,-H*.13,s*W*.87]);m.tube(v,add(v,[-.015,H*.48,s*.005]),.010,.006,a,4)}
 const root=add(q,[.10,-H*.27,s*W*.8]),tip=add(root,[-(whale?.35:.26),-.045+sin(p.phase*2+s)*.04,s*(whale?.48:shark?.39:.23)]);fin(m,[root,add(root,[-.08,.015,s*.11]),tip,add(root,[-.24,-.06,s*.09])],a,c)}
 const tail0=add(q,[-L*.80,.005,0]),tail1=add(tail0,[-L*.35,0,sin(p.phase)*.12]),tail2=add(tail1,[-L*.28,0,sin(p.phase+.9)*.17]);m.chain([tail0,tail1,tail2],[W*.68,W*.4,W*.18],c,7);
 if(whale){for(const s of [-1,1])fin(m,[tail2,add(tail2,[-.15,.03,s*.15]),add(tail2,[-.27,sin(p.phase)*.07,s*.53]),add(tail2,[-.36,-.025,s*.20])],a,d)}
 else{const rise=shark?.32:needle?.13:angler?.19:.24;fin(m,[tail2,add(tail2,[-.19,rise,.04]),add(tail2,[-.12,0,.01]),add(tail2,[-.18,-rise,.01])],a,d)}
 const top=add(q,[-L*.06,H*.78,0]);if(!whale)fin(m,[add(top,[.13,0,0]),add(top,[-.14,shark?.40:needle?.12:.22,0]),add(top,[-.21,shark?.18:.06,0]),add(top,[-.31,0,0])],a,c);
 if(shark){const t=add(top,[-.15,.23,0]);m.tube(t,add(t,[.07,-.07,.016]),.012,.008,d,4)}
 if(angler){const pts=[add(head,[0,H*.70,0]),add(head,[.015,.50,0]),add(head,[.24,.58+.035*sin(p.phase),.04]),add(head,[.40,.40,.04*sin(p.phase)])];m.chain(pts,[.025,.022,.016,.009],a,6);m.ell(pts.at(-1),[.065,.065,.065],gold,0,9,4);m.ell(add(pts.at(-1),[0,.014,0]),[.043,.044,.043],iv,0,6,3)}
 if(whale)for(let j=0;j<4;j++){let v=add(q,[.43-j*.10,-H*.62,.10]);m.tube(v,add(v,[.10,-.04,-.20]),.012,.010,a,4)}
 socket(m,'head',head);socket(m,'mouth',jaw);socket(m,'back',add(q,[0,H,0]));
}
function eel(m,r,p){
 const {base:c,light:d,accent:a}=p,n=r.n,wyrm=n===205,lamp=n===193,snake=n===194;
 const len=wyrm?1.80:snake?1.72:1.36,root=[.52+p.attack*.12,wyrm?.84:.54+p.bob,0],pts=[];
 for(let j=0;j<=10;j++){const t=j/10;pts.push(add(root,[-len*t,(wyrm?-.48:snake?-.18:0)*t+.045*sin(t*5+p.phase)*t,.19*sin(t*6+p.phase)*t*(1+p.move*.4)]))}
 const radii=pts.map((_,i)=>(wyrm?.18:snake?.15:lamp?.095:.105)*(1-i/11)*.82+.012);m.chain(pts,radii,c,8);
 for(let j=1;j<10;j++){const q=pts[j],r0=radii[j];m.ell(q,[.11,r0*.99,r0*.99],j%3===0?d:c,0,8,3);if(!lamp){const h=add(q,[0,r0*.9,0]);if(wyrm&&j%2===0)coral(m,h,a,d,.14+j*.006,j);else fin(m,[h,add(h,[-.075,.08+r0*.30,0]),add(h,[-.13,0,0])],a,d);if(n===187)m.ell(add(q,[.025,r0*.72,.020]),[.035,.034,.035],gold,0,6,2)}}
 const h=add(root,[.05,0,0]);m.ell(h,[wyrm?.24:.16,wyrm?.19:.12,wyrm?.18:.12],c,.075,9,4);
 const jaw=add(h,[wyrm?.22:.15,-.04-p.attack*.035,0]);
 if(lamp){m.tube(add(jaw,[-.015,0,0]),add(jaw,[.06,0,0]),.105,.113,d,10);m.ell(add(jaw,[.064,0,0]),[.018,.077,.077],dark,0,9,4);for(let j=0;j<10;j++){let t=j*PI/5,v=add(jaw,[.080,.085*cos(t),.085*sin(t)]);m.tube(v,add(jaw,[.10,.043*cos(t),.043*sin(t)]),.016,.002,iv,4)}}
 else{m.ell(jaw,[wyrm?.135:.095,.045+p.attack*.03,.085],dark,0,8,3);for(const s of [-1,1])eye(m,add(h,[.09,.04,s*.105]),.033,n===187?gold:a);if(wyrm||snake)teeth(m,add(jaw,[.035,.022,0]),.082,.035)}
 if(wyrm){for(const s of [-1,1]){coral(m,add(h,[-.08,.12,s*.13]),a,d,.26,p.phase+s);const j=add(h,[-.05,-.02,s*.10]);fin(m,[j,add(j,[-.28,.08,s*.34]),add(j,[-.43,-.13,s*.38]),add(j,[-.21,-.18,s*.10])],a,d)}}
 if(snake){for(const s of [-1,1])fin(m,[add(h,[0,.04,s*.10]),add(h,[-.20,.14,s*.22]),add(h,[-.25,-.08,s*.16])],d,a)}
 const tail=pts.at(-1);fin(m,[tail,add(tail,[-.19,.16,0]),add(tail,[-.11,-.095,0])],a,d);
 socket(m,'head',h);socket(m,'mouth',jaw);socket(m,'back',add(pts[3],[0,radii[3],0]))
}
function claw(m,root,s,sz,p){const {base:c,light:d,accent:a}=p,hinge=add(root,[.15,0,s*.09]),palm=add(hinge,[.16,0,s*.08]);m.chain([root,hinge,palm],[sz*.45,sz*.41,sz*.65],c,7);m.ell(palm,[sz*.9,sz*.53,sz*.68],d,0,8,4);for(const k of [-1,1]){const gap=sz*(.28-p.attack*.12),q=add(palm,[sz*.4,0,k*gap]),t=add(q,[sz*.86,0,k*gap*.65]),v=add(t,[sz*.52,.015,-k*gap*.75]);m.chain([q,t,v],[sz*.36,sz*.26,.007],k===1?c:a,6)}return palm}
function crab(m,r,p){
 const {base:c,light:d,accent:a}=p,cor=r.n===196,q=[-.05,.43+p.bob,0],w=cor?.33:.37;
 shell(m,q,[.39,.23,w],p);m.ell(add(q,[.28,-.03,0]),[.18,.13,.22],d,0,8,4);
 for(const s of [-1,1]){const ep=add(q,[.34,.04,s*.16]);m.tube(ep,add(ep,[.05,.14,s*.045]),.035,.024,a,6);eye(m,add(ep,[.05,.14,s*.045]),.038);
 const root=add(q,[.17,-.04,s*w*.68]);const palm=claw(m,root,s,cor?.13:s===1?.20:.13,p);socket(m,'hand'+(s===1?'Right':'Left'),palm);
 for(let j=0;j<(cor?3:4);j++){const v=add(q,[.22-j*.18,-.04,s*w*.75]),t=p.phase+j*1.6+(s===1?0:PI),e=add(v,[sin(t)*p.move*.09,.05,s*.21]),f=add(e,[sin(t)*p.move*.10,-.39+Math.max(0,cos(t))*p.move*.07,s*.16]);m.chain([v,e,f],[.062,.050,.008],c,6);m.ell(e,[.052,.040,.044],d,0,6,3)}}
 if(cor)for(let j=0;j<6;j++){const t=j*PI/3;coral(m,add(q,[cos(t)*.23,.16,sin(t)*.23]),a,d,.21+(j%2)*.08,j)}
 socket(m,'head',add(q,[.30,.12,0]));socket(m,'mouth',add(q,[.42,-.03,0]));socket(m,'back',add(q,[0,.23,0]));
}
function tortoise(m,r,p){const {base:c,light:d,accent:a}=p,q=[-.02,.47+p.bob,0];shell(m,q,[.49,.35,.34],p);m.ell(add(q,[.03,-.15,0]),[.43,.13,.30],d,0,10,4);const h=add(q,[.49+p.attack*.10,-.05,0]);m.tube(add(q,[.30,-.09,0]),h,.12,.095,c,7);m.ell(h,[.18,.13,.125],c,.03,9,4);m.ell(add(h,[.15,-.06,0]),[.065,.037,.077],a,0,7,3);
 for(const s of [-1,1]){eye(m,add(h,[.09,.038,s*.094]),.026);for(const t of [-1,1]){let rt=add(q,[t*.30,-.13,s*.25]),phase=p.phase+(t===s?0:PI),e=add(rt,[sin(phase)*.13*p.move,-.14,s*.12]),f=add(e,[.06+sin(phase)*.14*p.move,-.13,s*.07]);m.chain([rt,e,f],[.11,.085,.062],c,7);m.ell(f,[.12,.06,.094],d,0,7,3);for(let j=-1;j<=1;j++)m.tube(add(f,[.07,-.015,j*.043]),add(f,[.14,-.028,j*.047]),.018,.003,iv,4)}}
 for(let j=0;j<7;j++){const t=j*PI*2/7,rt=add(q,[cos(t)*.31,.24,sin(t)*.23]);m.tube(rt,add(rt,[0,.075,0]),.057,.032,iv,6);m.ell(add(rt,[0,.077,0]),[.027,.013,.027],dark,0,6,2)}
 m.tube(add(q,[-.42,-.09,0]),add(q,[-.66,-.13,.035*sin(p.phase)]),.074,.005,c,6);socket(m,'head',h);socket(m,'mouth',add(h,[.20,-.045,0]));socket(m,'back',add(q,[0,.35,0]));
}
function tentacle(m,root,a,len,r,p,j,drop=.32,suction=false){
 const pts=[];for(let k=0;k<=7;k++){let t=k/7,w=sin(p.phase*1.4+j+t*5)*.16*t,kick=p.attack*.16*t;pts.push(add(root,[cos(a)*(len*t+kick)+sin(a)*w,-drop*t+sin(p.phase+j+t*4)*.10*t,sin(a)*(len*t+kick)+cos(a)*w]))}
 m.chain(pts,pts.map((_,i)=>r*(1-i/7)*.92+.006),j%3?p.base:p.accent,6);
 if(suction)for(let k=1;k<6;k++){const q=add(pts[k],[0,-r*(1-k/8),0]);m.ell(q,[r*.44*(1-k/9),.014,r*.44*(1-k/9)],p.light,0,6,2)}
}
function octo(m,r,p){
 const {base:c,light:d,accent:a}=p,squid=r.n===203,q=[-.08,.69+p.bob+sin(p.phase)*.04,0];
 if(squid){const tip=add(q,[-.13,.46,0]);m.tube(add(q,[0,-.19,0]),tip,.28,.033,c,10);for(const s of [-1,1])fin(m,[tip,add(q,[-.13,.32,s*.34]),add(q,[.04,-.11,s*.17]),q],a,d)}
 else{m.ell(q,[.36,.32,.30],c,.04,10,5);for(let j=0;j<6;j++){const t=j*PI/3;m.ell(add(q,[cos(t)*.23,.21,sin(t)*.20]),[.065,.028,.060],j%2?a:d,.1,6,3)}}
 const f=add(q,[squid?.19:.28,-.075,0]);for(const s of [-1,1]){const ep=add(f,[.015,.025,s*(squid?.115:.16)]);if(squid)m.ell(ep,[.070,.070,.065],c,0,7,3);eye(m,add(ep,[.035,.003,s*.025]),.047,d)}
 for(let j=0;j<(squid?10:8);j++){const t=j*2*PI/(squid?10:8),rt=add(q,[cos(t)*.18,-.25,sin(t)*.19]),len=squid?(j===2||j===7?.81:.48):.58+(j%3)*.09;tentacle(m,rt,t,len,squid?.071:.112,p,j,squid?.52:.30,true)}
 socket(m,'head',q);socket(m,'mouth',add(f,[.065,-.12,0]));socket(m,'back',add(q,[0,.25,0]))
}
function jelly(m,r,p){
 const {base:c,light:d,accent:a}=p,breathe=1+sin(p.phase*2)*.10,q=[.03+p.attack*.05,1.04+p.bob,0],n=m.detail?12:8,rings=[];
 for(let k=0;k<5;k++){const t=k/4,y=.31*cos(t*PI/2),rad=.43*sin(t*PI/2)*breathe;rings.push(Array.from({length:n},(_,j)=>add(q,[rad*cos(j*2*PI/n),y,rad*sin(j*2*PI/n)])))}
 for(let k=0;k<4;k++)for(let j=0;j<n;j++)m.quad(rings[k][j],rings[k][(j+1)%n],rings[k+1][(j+1)%n],rings[k+1][j],(j%3===0?d:c));
 const rim=rings.at(-1);for(let j=0;j<n;j++){const a0=j*2*PI/n,v=rim[j],v2=rim[(j+1)%n];m.tri(add(q,[0,-.05,0]),v2,v,a);m.tube(v,v2,.024,.024,d,5)}
 for(let j=0;j<8;j++){const t=j*PI/4,rt=add(q,[cos(t)*.31*breathe,-.03,sin(t)*.31*breathe]);tentacle(m,rt,t,.14+(j%2)*.10,.043,p,j,.69+(j%3)*.06)}
 for(let j=0;j<3;j++){const t=j*2*PI/3,rt=add(q,[cos(t)*.10,-.04,sin(t)*.10]);tentacle(m,rt,t,.18,.064,{...p,base:d},j,.55)}
 socket(m,'head',add(q,[0,.28,0]));socket(m,'mouth',add(q,[0,-.06,0]));socket(m,'back',q)
}
function ray(m,r,p){
 const {base:c,light:d,accent:a}=p,q=[.04,.58+p.bob,0];m.ell(q,[.37,.095,.24],c,.04,10,4);
 for(const s of [-1,1]){const w=sin(p.phase*2+s*.3)*.19,rt=add(q,[.20,.01,s*.13]),tip=add(q,[-.03,w,s*.80]),back=add(q,[-.43,w*.40,s*.32]);fin(m,[rt,add(rt,[.10,.015,s*.18]),tip,back,add(q,[-.32,-.02,s*.10])],c,rgb('4f5358'));
 m.chain([add(rt,[.10,.015,s*.18]),tip,back],[.022,.020,.016],a,5);
 eye(m,add(q,[.20,.065,s*.11]),.031,a)}
 const tail=[];for(let i=0;i<=7;i++){let t=i/7;tail.push(add(q,[-.30-t*.77,-.025+.06*sin(t*5+p.phase)*t,sin(p.phase+t*5)*.18*t]))}m.chain(tail,tail.map((_,i)=>.036*(1-i/8)+.004),a,6);
 const mouth=add(q,[.30+p.attack*.06,-.047,0]);m.ell(mouth,[.09,.025,.10],dark,0,7,3);socket(m,'head',add(q,[.24,.065,0]));socket(m,'mouth',mouth);socket(m,'back',add(q,[0,.09,0]));
}
function humanoid(m,r,p){
 const {base:c,light:d,accent:a}=p,n=r.n,lamia=n>=200,caller=n===199,hunter=n===201,w=lamia?.18:.25,depth=lamia?.115:.15;
 const hip=[-.03,.70+p.bob,0],chest=[.035,1.10+p.bob,0],head=[.085+p.attack*.07,1.46+p.bob-p.attack*.06,0],fit={width:w,depth,length:.4,hip,chest,scale:.9,hands:{},handAxes:{},guard:p.guard};
 m.ell(hip,[depth,.155,w*.84],c,0,9,4);m.tube(hip,chest,w*.62,w*.70,c,8);m.ell(chest,[depth+.02,.25,w],c,.07,9,5);m.tube(add(chest,[0,.12,0]),head,.08,.072,d,7);
 m.ell(head,[.145,.18,.14],lamia?d:c,0,9,5);
 if(lamia){m.ell(add(head,[-.075,.045,0]),[.16,.18,.15],a,.05,8,4);for(const s of [-1,1]){const q=add(head,[-.085,-.02,s*.105]);m.chain([q,add(q,[-.13,-.16,s*.04]),add(q,[-.21,-.30+.028*sin(p.phase),s*.10])],[.055,.047,.008],a,6);eye(m,add(head,[.132,.025,s*.068]),.026,gold);m.ell(add(head,[.11,-.059,0]),[.055,.021,.049],a,0,7,3)}}
 else{m.ell(add(head,[.13,-.068,0]),[.076,.064,.106],d,0,8,3);for(const s of [-1,1]){const q=add(head,[.10,.06,s*.10]);m.tube(q,add(q,[.04,.08,s*.048]),.045,.030,a,6);eye(m,add(q,[.04,.08,s*.048]),.035);m.chain([add(head,[-.035,.12,s*.082]),add(head,[-.075,.24,s*.15]),add(head,[.055,.33,s*.18])],[.025,.018,.003],d,5)}}
 if(lamia){const pts=[hip];for(let i=1;i<=9;i++){const t=i/9;pts.push(add(hip,[-1.13*t,-.46*sin(t*PI/2)+.025*sin(p.phase+t*5),sin(p.phase+t*5)*.24*t]))}m.chain(pts,pts.map((_,i)=>.16*(1-i/10)+.012),c,8);for(let j=1;j<9;j++){let q=add(pts[j],[.001,.11*(1-j/10),0]);m.ell(q,[.076,.040,.11*(1-j/10)+.018],d,0,7,3)}const tip=pts.at(-1);fin(m,[tip,add(tip,[-.22,.13,.11]),add(tip,[-.17,-.02,-.13])],a,d);
 for(let j=0;j<5;j++)m.ell(add(chest,[.145,.10-j*.052,(j%2?.06:-.06)]),[.032,.030,.050],d,0,6,3)}
 else{shell(m,add(chest,[-.09,0,0]),[.16,.26,.25],p);for(const s of [-1,1])for(let j=0;j<3;j++){let v=add(chest,[.10,.13-j*.09,s*.16]);m.tube(v,add(v,[.07,-.035,s*.02]),.040,.018,d,5)}}
 socket(m,'head',add(head,[0,.18,0]));socket(m,'mouth',add(head,[.16,-.06,0]));socket(m,'back',add(chest,[-depth,0,0]),[-1,0,0]);bone(m,'Hips',hip,[0,1,0]);bone(m,'Spine',lerp(hip,chest,.55),sub(chest,hip));bone(m,'Chest',chest,[0,1,0]);bone(m,'Neck',lerp(chest,head,.70),sub(head,chest));bone(m,'Head',head,[1,0,0]);
 for(const s of [1,-1]){const L=s===1?'Right':'Left',key=L.toLowerCase(),cy=p.phase+(s===1?0:PI),sh=add(chest,[0,.11,s*w]),e=add(sh,[.07+sin(cy)*.13*p.move+p.attack*.11,-.20,s*.10]),h=add(e,[.11+p.attack*.22,-.20+p.attack*.12,s*.04]),axis=unit(sub(h,e));m.chain([sh,e,h],[lamia?.060:.104,lamia?.052:.081,lamia?.041:.067],c,7);
 if(lamia||caller){m.ell(h,[.058,.061,.049],d,0,7,3)}
 else{m.ell(h,[.13,.10,.10],d,0,8,4);for(const k of [-1,1])m.chain([add(h,[.06,0,k*.045]),add(h,[.18,0,k*.073]),add(h,[.22,0,k*(.03-p.attack*.014)])],[.052,.039,.003],a,5)}
 if(!lamia){const hj=add(hip,[0,-.05,s*.15]),K=[.04+sin(cy)*.10*p.move,.34,s*.16],F=[.06+sin(cy)*.17*p.move,.065+Math.max(0,cos(cy))*p.move*.08,s*.17];m.chain([hj,K,F],[.097,.073,.055],c,7);fin(m,[F,add(F,[.19,0,-.08]),add(F,[.17,0,.085])],d,a);bone(m,L+'UpLeg',hj,sub(K,hj));bone(m,L+'Leg',K,sub(F,K));bone(m,L+'Foot',F,[1,0,0])}
 fit.hands[key]=h;fit.handAxes[key]=axis;socket(m,'hand'+L,h,axis);socket(m,'hip'+L,add(hip,[0,0,s*w*.75]));bone(m,L+'Shoulder',sh,sub(e,sh));bone(m,L+'Arm',sh,sub(e,sh));bone(m,L+'ForeArm',e,axis);bone(m,L+'Hand',h,axis)
 }
 // Integral shell staff and hunter's spear are lore ornaments; source equipment
 // is empty. Actual slots, if later supplied, suppress the decorative object.
 if((caller||hunter)&&!p.gear.some(g=>g.slot==='weapon')){const h=fit.hands.right,axis=unit([.22+p.attack*.75,.9-p.attack*.65,.10]),bottom=add(h,mul(axis,-.42)),top=add(h,mul(axis,.51));m.tube(bottom,top,.019,.018,a,7);if(caller){m.ell(top,[.085,.11,.06],d,.16,8,4);for(let j=-2;j<=2;j++)m.tube(top,add(top,[.028,.15-Math.abs(j)*.025,j*.045]),.018,.007,iv,5)}else{m.tube(top,add(top,mul(axis,.24)),.066,.004,d,4);m.tube(add(top,[0,0,-.075]),add(top,[0,0,.075]),.020,.020,gold,5)}}
 appendEquipment(m,p.gear,fit)
}
export function createAquatic(m,r,p){
 if([186,189,190,191,202].includes(r.n))return fish(m,r,p);
 if([187,193,194,205].includes(r.n))return eel(m,r,p);
 if([188,196].includes(r.n))return crab(m,r,p);
 if(r.n===195)return tortoise(m,r,p);
 if([197,203].includes(r.n))return octo(m,r,p);
 if(r.n===192)return jelly(m,r,p);
 if(r.n===204)return ray(m,r,p);
 return humanoid(m,r,p);
}
