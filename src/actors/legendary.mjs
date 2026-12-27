// FA08: fifteen authored legendary silhouettes assembled from reusable
// geometric body plans plus bespoke posed ornaments. No texture or new item IDs.
import {createIntelligent} from './intelligent.mjs';
import {createMagical} from './magical.mjs';
import {createUndead} from './undead.mjs';
import {createConstruct} from './constructs.mjs';
import {createPlanar} from './planar.mjs';
import {appendEquipment} from './gear-models.mjs';
export const legendaryRows=[
[236,'reedMother','506f45','abc28c','b48b48'],[237,'tideBell','637b8b','c1dad4','b59a61'],
[238,'bronzeOath','6b4c3b','caac70','9d713f'],[239,'sableMother','292e42','c1c7c5','7e8199'],
[240,'whiteHunger','bac4c4','e4e6d9','759aa8'],[241,'ashenCrown','b3a69b','efe3ba','5a4048'],
[242,'marrowAdmiral','bdcbb1','e2d7bd','3e6971'],[243,'glassWound','6c8da6','c0dae0','b5a8cd'],
[244,'gorehorn','963b32','c97e65','3c4549'],[245,'moonfang','414d63','b9c4c8','737c85'],
[246,'lastForge','272d35','89908e','a65539'],[247,'pearlWidow','718da1','e0e0d1','ba9e66'],
[248,'starlessBailiff','303240','8a8aa3','b9a9cb'],[249,'lanternEater','252c3b','6e7789','d8b66c'],
[250,'brokenMeridian','5f6681','c1c9d0','c7a46b']];
export const legendaryHeight={reedMother:2.01,tideBell:1.84,bronzeOath:2.18,sableMother:1.10,whiteHunger:1.80,ashenCrown:2.02,marrowAdmiral:1.92,glassWound:1.99,gorehorn:1.14,moonfang:2.04,lastForge:1.96,pearlWidow:1.92,starlessBailiff:2.17,lanternEater:1.28,brokenMeridian:1.97};
const PI=Math.PI,sin=Math.sin,cos=Math.cos,add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,s)=>a.map(v=>v*s),unit=v=>mul(v,1/(Math.hypot(...v)||1)),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),dark=rgb('202534'),iv=rgb('e6d9b4'),gold=rgb('c7a05b'),silver=rgb('bac7c8'),bronze=rgb('ba8c4e'),fire=rgb('f4ad50'),ice=rgb('b4e3e9');
function anchor(m,k,q,d=[1,0,0]){m.sockets??={};m.sockets[k]={point:[...q],direction:unit(d)}}
function leaf(m,q,t,w,c,d){const delta=sub(t,q),u=unit([delta[2],0,-delta[0]]);if(Math.hypot(...u)<.01){m.tube(q,t,w*.4,.003,c,5);return}const mid=lerp(q,t,.55);m.wing([q,add(mid,mul(u,w)),t,add(mid,mul(u,-w))],[c,d,d,c])}
function gem(m,q,x,y,z,c,phase=0){const rt=[[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]].map(v=>add(q,[v[0]*cos(phase)+v[2]*sin(phase),0,-v[0]*sin(phase)+v[2]*cos(phase)]));for(let j=0;j<4;j++){m.tri(add(q,[0,y,0]),rt[j],rt[(j+1)%4],c);m.tri(add(q,[0,-y*.68,0]),rt[(j+1)%4],rt[j],c)}}
function ring(m,q,r,w,c,phase=0,axis='x',ratio=1){const n=m.detail?18:10,pts=[];for(let j=0;j<=n;j++){const a=j*PI*2/n+phase;pts.push(add(q,axis==='x'?[0,r*cos(a),r*ratio*sin(a)]:axis==='y'?[r*cos(a),0,r*ratio*sin(a)]:[r*cos(a),r*ratio*sin(a),0]))}m.chain(pts,pts.map(()=>w),c,5)}
function linked(m,a,b,r,c,phase=0){
 const n=m.detail?5:3,steps=m.detail?7:5;
 for(let j=0;j<n;j++){
 const t=j/(n-1),q=add(lerp(a,b,t),[.022*sin(phase+j),-.05*sin(t*PI),.022*cos(phase+j)]);
 const pts=[];for(let k=0;k<=steps;k++){const ang=k*2*PI/steps,dy=r*cos(ang),dv=r*.65*sin(ang);pts.push(add(q,j%2?[dv,dy,0]:[0,dy,dv]))}
 m.chain(pts,pts.map(()=>.009),c,4);
 if(j%3===0)gem(m,add(q,[.015,.01,.02]),r*.38,r*.60,r*.38,gold,j)
 }}

function crown(m,q,r,c,d,n=7){ring(m,q,r,.034,c,0,'y');for(let j=0;j<n;j++){let a=j*PI*2/n,v=add(q,[r*cos(a),.015,r*sin(a)]),t=add(v,[.025*cos(a),.12+(j%2)*.05,.025*sin(a)]);m.tube(v,t,.058,.006,c,5);gem(m,add(v,[0,.035,0]),.036,.044,.032,d,a)}}
function reed(m,q,t,p,i){const v=lerp(q,t,.57);m.chain([q,add(v,[.02*sin(p.phase+i),0,.025*cos(i)]),t],[.016,.014,.006],p.light,5);m.ell(t,[.028,.075,.029],p.accent,.10,6,3);leaf(m,v,add(v,[-.15,.13,.06*sin(i)]),.035,p.base,p.light)}
function coral(m,q,c,d,len,phase){let v=add(q,[.025,len*.45,.02*sin(phase)]);m.chain([q,v,add(v,[.05,len*.55,.04*cos(phase)])],[len*.10,len*.071,len*.020],c,5);for(const s of [-1,1])m.chain([v,add(v,[.03,len*.20,s*len*.29]),add(v,[.06,len*.46,s*len*.34])],[len*.06,len*.045,len*.015],d,5)}
function headPoint(m){return m.bones?.Head?.point??m.sockets?.head?.point??[0,1.48,0]}
function at(m,k,fallback){return m.bones?.[k]?.point??fallback}
function reedsMother(m,r,p,helpers){
 createMagical(m,{...r,n:77,kind:'queen'},p,helpers);
 const h=m.sockets.head.point,B=[-.07,1.08+p.bob,0],hip=[0,.63+p.bob,0];for(let j=0;j<10;j++){const t=j*2*PI/10,q=add(h,[.15*cos(t),-.06,.15*sin(t)]),e=add(q,[-.08+.06*sin(p.phase+j),.27+(j%3)*.075,.09*sin(t)]);reed(m,q,e,p,j)}
 for(const s of [-1,1])for(let j=0;j<6;j++){const q=add(B,[-.12,.13-j*.055,s*.17]),t=add(q,[-.36-.03*j,.18+(j%2)*.05,s*(.17+j*.023)]);leaf(m,q,t,.055,p.base,p.light)}
 for(let j=0;j<8;j++){const t=j*PI/4,q=add(hip,[.14*cos(t),-.02,.14*sin(t)]),e=add(q,[.17*cos(t),-.53+(j%3)*.035,.24*sin(t)]);reed(m,e,q,p,j)}
 const hand=m.sockets.handRight.point;const top=add(hand,[.14+p.attack*.23,.53-p.attack*.10,0]);m.chain([add(hand,[0,-.37,0]),hand,top],[.037,.027,.018],p.accent,6);for(let j=0;j<3;j++)reed(m,top,add(top,[-.06+j*.06,.19+j*.04,(j-1)*.05]),p,j)
}
function bell(m,r,p){
 const {base:c,light:d,accent:a}=p,q=[.02+p.attack*.12,.89+p.bob+sin(p.phase)*.05,0],seg=m.detail?14:9;
 // Open-bottom flared bell: outside and visible interior lip with a hanging clapper.
 const profile=[[-.46,.45],[-.36,.44],[-.30,.34],[-.04,.27],[.25,.23],[.36,.13]],rings=profile.map(([y,rad])=>Array.from({length:seg},(_,j)=>add(q,[rad*cos(j*PI*2/seg),y,rad*sin(j*PI*2/seg)])));
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<seg;j++){const i=(j+1)%seg;m.quad(rings[k][j],rings[k][i],rings[k+1][i],rings[k+1][j],k%2?c:d)}
 const under=Array.from({length:seg},(_,j)=>add(q,[.37*cos(j*PI*2/seg),-.44,.37*sin(j*PI*2/seg)]));for(let j=0;j<seg;j++){const i=(j+1)%seg;m.quad(rings[0][j],under[j],under[i],rings[0][i],a);m.tri(under[j],add(q,[0,.17,0]),under[i],dark)}
 ring(m,add(q,[0,-.39,0]),.45,.026,a,p.phase,'y');ring(m,add(q,[0,.13,0]),.257,.022,a,0,'y');const lower=add(q,[.135*sin(p.phase*2)+p.attack*.08,-.53,0]);m.tube(add(q,[0,.15,0]),lower,.031,.026,a,7);m.ell(lower,[.090,.085,.090],d,0,9,4);
 ring(m,add(q,[0,.43,0]),.116,.029,a,p.phase,'z');for(let j=0;j<6;j++){const t=j*PI/3+p.phase*.3,v=add(q,[.39*cos(t),-.30,.39*sin(t)]),e=add(v,[.15*cos(t),-.27+.07*sin(p.phase+j),.15*sin(t)]);linked(m,v,e,.038,a,p.phase+j)}
 // Empty face slit in the bell's front, with two luminous facets.
 const f=add(q,[.31,-.11,0]);m.ell(f,[.025,.13,.11],dark,0,8,4);for(const s of [-1,1])m.ell(add(f,[.026,.035,s*.044]),[.014,.028,.022],d,0,6,3);
 anchor(m,'head',add(q,[0,.50,0]));anchor(m,'mouth',f);anchor(m,'back',add(q,[-.28,0,0]));
}
function oath(m,r,p){
 const gear=p.gear??[],costume=gear.some(g=>g.slot==='chest')?[]:[{templateId:'MX-D-ironcuirass',slot:'chest',materialId:'MX-M04',condition:1,source:'lore-prop'}];createIntelligent(m,{...r,n:110,kind:'minotaur'}, {...p,gear:[...costume,...gear]});
 const h=headPoint(m),ch=at(m,'Chest',[0,1.25,0]);crown(m,add(h,[0,.20,0]),.15,bronze,gold,6);
 for(const s of [-1,1]){const sh=at(m,(s===1?'Right':'Left')+'Shoulder',add(ch,[0,.15,s*.32]));m.ell(add(sh,[0,.06,s*.035]),[.19,.135,.20],bronze,.10,9,4);gem(m,add(sh,[0,.18,s*.05]),.07,.15,.07,gold,s);const fore=at(m,(s===1?'Right':'Left')+'ForeArm',sh);ring(m,fore,.11,.031,gold,p.phase,'y');}
 for(let j=0;j<4;j++)gem(m,add(ch,[.25,.14-j*.085,0]),.045,.032,.074,gold,j*.3)
}
function spider(m,r,p,helpers){
 const {base:c,light:d,accent:a}=p,q=[-.20,.54+p.bob,0],thor=add(q,[.40,-.03,0]),head=add(thor,[.22+p.attack*.16,.04,0]);
 m.ell(q,[.53,.41,.41],c,0,10,5);m.ell(thor,[.29,.24,.29],a,0,9,4);m.ell(head,[.22,.19,.22],c,0,8,4);
 for(let j=0;j<7;j++){const t=j*2.4,v=add(q,[.14+.26*cos(t),.19+.13*sin(t),.35*sin(t)]);m.ell(v,[.125,.10,.085],j%2?d:silver,.2,7,4);m.tube(v,add(v,[-.09,.07,0]),.017,.003,d,4)}
 for(const s of [-1,1]){for(let j=0;j<4;j++){const v=add(thor,[-.12-j*.11,.02,s*.22]),cy=p.phase+j*.95+(s===1?PI:0),e=add(v,[.14-j*.06+sin(cy)*p.move*.13,.30,s*.44]),f=add(e,[-.08-j*.08+sin(cy)*p.move*.19,-.78+Math.max(0,cos(cy))*p.move*.11,s*.27]);m.chain([v,e,f],[.09,.057,.010],s===1?c:a,6);m.ell(e,[.068,.061,.067],a,0,7,3)}for(let j=0;j<3;j++){const v=add(head,[.17-j*.032,.08+j*.044,s*(.075+j*.042)]);m.ell(v,[.035,.040,.031],dark,0,7,3);m.ell(add(v,[.016,0,s*.012]),[.017,.022,.015],d,0,6,2)}m.chain([add(head,[.12,-.07,s*.13]),add(head,[.34+p.attack*.14,-.08,s*.18]),add(head,[.40+p.attack*.20,-.15,s*.07])],[.082,.052,.003],d,6)}
 anchor(m,'head',head);anchor(m,'mouth',add(head,[.33,-.11,0]));anchor(m,'back',add(q,[0,.41,0]));
}
function hunger(m,r,p,helpers){
 createMagical(m,{...r,n:73,kind:'troll'},p,helpers);
 const h=m.sockets.head.point,ch=[0,1.06+p.bob,0];for(const s of [-1,1]){const rt=add(h,[.24,-.30,s*.105]);m.chain([rt,add(rt,[.075,.115,s*.06]),add(rt,[.075,.26,s*.07])],[.068,.046,.002],ice,6);for(let j=0;j<4;j++)gem(m,add(ch,[-.11+.035*j,.17+j*.03,s*(.25+.022*j)]),.070,.11+j*.02,.060,ice,j)}
 for(let j=0;j<5;j++)gem(m,add(ch,[-.22,.20-j*.10,0]),.075,.14,.065,p.accent,j*.2)
}
function lich(m,r,p){
 createUndead(m,{...r,n:139,kind:'lich'},p);const h=headPoint(m),ch=at(m,'Chest',[0,1.1,0]),hip=at(m,'Hips',[0,.66,0]);
 crown(m,add(h,[0,.19,0]),.17,bronze,fire,8);
 for(let j=0;j<9;j++){const t=j*PI*2/9,v=add(ch,[-.14+.07*cos(t),.10+.15*sin(t),.22*sin(t)]);gem(m,v,.055,.14+.04*sin(p.phase+j),.064,j%2?fire:p.accent,j);leaf(m,v,add(hip,[-.26-.08*cos(t),-.37+.03*sin(j),.29*sin(t)]),.08,p.accent,p.base)}
 for(let j=0;j<4;j++){let t=j*PI/2+p.phase*.45;gem(m,add(h,[.36*cos(t),.07+.07*sin(t),.36*sin(t)]),.043,.10,.043,fire,t)}
}
function admiral(m,r,p){
 createUndead(m,{...r,n:242,kind:'lich'},p);const h=headPoint(m),ch=at(m,'Chest',[0,1.1,0]),hip=at(m,'Hips',[0,.66,0]);
 // Broad bicorne and coral-encrusted coat panels follow actor pose.
 m.ell(add(h,[-.03,.16,0]),[.19,.055,.31],p.accent,0,10,3);m.ell(add(h,[-.035,.215,0]),[.12,.12,.21],p.accent,0,8,4);
 ring(m,add(h,[-.03,.15,0]),.22,.017,gold,0,'y',1.30);
 for(const s of [-1,1]){const sh=at(m,(s===1?'Right':'Left')+'Shoulder',add(ch,[0,.14,s*.2]));m.ell(sh,[.11,.065,.15],gold,0,8,3);for(let j=0;j<2;j++){const q=add(sh,[-.065+j*.11,.026,s*.07]);coral(m,q,rgb('ac847c'),p.light,.135+(j%2)*.06,j)}m.wing([add(ch,[.13,.17,s*.12]),add(ch,[.18,.05,s*.25]),add(hip,[.15,-.42,s*.26]),add(hip,[.16,-.31,s*.06])],[p.accent,p.base,p.accent]);for(let j=0;j<3;j++)m.ell(add(ch,[.18,.10-j*.095,s*.09]),[.020,.029,.029],gold,0,6,3)}
}
function shard(m,q,size,phase,c,d){const pts=[[.02,size*.55,0],[.05,-size*.51,-size*.27],[.03,-size*.20,size*.36],[.04,size*.36,size*.29]].map(v=>add(q,[v[0]*cos(phase)+v[2]*sin(phase),v[1],-v[0]*sin(phase)+v[2]*cos(phase)]));m.wing(pts,[c,d,c,d]);const back=pts.map(v=>add(v,[-.045,0,0]));for(let j=0;j<4;j++)m.quad(pts[j],pts[(j+1)%4],back[(j+1)%4],back[j],d);m.tri(back[0],back[2],back[1],c);m.tri(back[0],back[3],back[2],c)}
function wound(m,r,p){
 const {base:c,light:d,accent:a}=p,q=[.015+p.attack*.10,.93+p.bob,0];
 // The fracture is a genuine gap surrounded by orbiting, disconnected shards.
 ring(m,q,.47,.035,a,p.phase*.35,'x',.79);
 for(let j=0;j<9;j++){const t=j*2*PI/9+p.phase*.17,v=add(q,[.05+.15*sin(t*2),.57*cos(t),.43*sin(t)]);shard(m,v,.34+(j%3)*.08,t+sin(p.phase)*.25,j%2?d:c,a)}
 const core=add(q,[.16,0,0]);gem(m,core,.16,.29,.15,d,-p.phase*.55);gem(m,add(core,[.06,0,0]),.10,.18,.095,dark,p.phase);for(let j=0;j<4;j++){const t=j*PI/2-p.phase*.6;gem(m,add(q,[.11,.25*cos(t),.24*sin(t)]),.055,.083,.055,a,t)}
 for(let j=0;j<4;j++){const t=j*PI/2+p.phase;shard(m,add(q,[-.10,.72*cos(t),.58*sin(t)]),.20,t,d,c)}
 anchor(m,'head',q);anchor(m,'mouth',core);anchor(m,'back',add(q,[-.12,0,0]))
}
function gore(m,r,p,helpers){
 helpers.quadruped(m,{...r,n:244,kind:'boar'},p);const q=[.53+p.attack*.065,.49+p.bob,0];
 for(const s of [-1,1]){const rt=add(q,[.16,-.10,s*.15]),e=add(rt,[.25,-.03,s*.10]),t=add(e,[.13,.19,s*.045]);m.chain([rt,e,t],[.08,.055,.007],silver,7);ring(m,lerp(rt,e,.50),.073,.018,p.accent,s,'x');gem(m,add(q,[-.11,.18,s*.16]),.06,.11,.07,p.accent,s)}
 for(let j=0;j<8;j++){const v=[-.44+j*.115,.83+p.bob,0];m.tube(v,add(v,[-.055,.20+(j%3)*.035,0]),.065,.003,p.accent,5)}
 anchor(m,'head',q);anchor(m,'mouth',add(q,[.36,-.07,0]));anchor(m,'back',[-.08,.86,0])
}
function moon(m,r,p){
 createIntelligent(m,{...r,n:93,kind:'werewolf'},p);const h=headPoint(m),ch=at(m,'Chest',[0,1.22,0]);
 for(const s of [-1,1]){for(let j=0;j<5;j++){const q=add(h,[-.14,.16-j*.067,s*(.11+.012*j)]);leaf(m,q,add(q,[-.16,-.16-j*.012,s*.09]),.055,p.light,p.accent)}const sh=at(m,(s===1?'Right':'Left')+'Shoulder',add(ch,[0,.12,s*.25]));for(let j=0;j<4;j++)leaf(m,add(sh,[-.10,.09,j*.033*s]),add(sh,[-.21,-.14,s*(.10+j*.035)]),.066,p.light,p.base)}
 const q=add(ch,[.18,.10,0]);const pts=[];for(let j=0;j<=7;j++){const t=-PI*.25+j*PI*1.50/7;pts.push(add(q,[0,.10*cos(t),.10*sin(t)]))}m.chain(pts,pts.map(()=>.015),silver,5)
}
function forge(m,r,p){
 createConstruct(m,{...r,n:185,kind:'blackforgeFrame'},p);const ch=at(m,'Chest',[0,1.12,0]),h=headPoint(m);
 // Molten-looking heart and flange stand proud of the existing armored chest.
 m.ell(add(ch,[.272,0,0]),[.070,.16,.15],dark,0,10,5);gem(m,add(ch,[.345,0,0]),.070,.145,.125,fire,p.phase*.25);ring(m,add(ch,[.35,0,0]),.17,.029,bronze,p.phase*.25,'x');
 for(const s of [-1,1]){let sh=at(m,(s===1?'Right':'Left')+'Shoulder',add(ch,[0,.15,s*.39]));for(let j=0;j<3;j++)gem(m,add(sh,[-.04+j*.03,.10+j*.03,s*.04]),.075,.13,.072,p.accent,j);m.tube(add(ch,[-.14,.18,s*.26]),add(ch,[-.15,.52,s*.27]),.072,.075,p.accent,8);m.ell(add(ch,[-.15,.52,s*.27]),[.074,.032,.074],fire,0,8,3)}
 const hand=at(m,'RightHand',[.35,.72,.40]);m.tube(add(hand,[.13,-.13,0]),add(hand,[.13,.13,0]),.17,.17,p.light,8);ring(m,add(hand,[.13,.15,0]),.17,.028,bronze,p.phase,'y')
}
function pearl(m,r,p){
 const {base:c,light:d,accent:a}=p,pts=[],N=14;
 for(let j=0;j<=N;j++){const t=j/N;pts.push([.71+p.attack*.18-2.27*t,.18+(1-t)**4*(1.19+p.attack*.16),.30*sin(p.phase+t*5)*sin(t*PI)])}
 const radii=pts.map((_,j)=>.22*(1-j/(N+1))+.018);m.chain(pts,radii,c,9);
 for(let j=1;j<N;j++){const q=pts[j],rad=radii[j];m.ell(q,[.11,rad*.98,rad*.99],j%3?c:d,0,8,3);for(const s of [-1,1])m.ell(add(q,[.03,rad*.35,s*rad*.75]),[.055,.035,.035],d,0,6,3)}
 const h=add(pts[0],[.05,.01,0]);m.ell(h,[.25,.19,.18],d,.09,10,5);m.ell(add(h,[.20,-.09,0]),[.14,.065,.12],a,0,8,4);m.ell(add(h,[.26,-.10-p.attack*.04,0]),[.071,.038,.11],dark,0,7,3);
 crown(m,add(h,[0,.19,0]),.16,gold,d,8);
 for(const s of [-1,1]){m.ell(add(h,[.17,.04,s*.15]),[.033,.045,.027],dark,0,7,3);m.ell(add(h,[.19,.045,s*.162]),[.018,.023,.014],a,0,6,2);const rt=add(h,[-.11,.02,s*.11]);m.wing([rt,add(rt,[-.14,.13,s*.32]),add(rt,[-.25,-.15,s*.25]),add(rt,[-.17,-.19,s*.08])],[d,c,a]);m.tube(add(h,[.23,-.07,s*.07]),add(h,[.27,-.16,s*.074]),.03,.002,iv,5)}
 anchor(m,'head',h);anchor(m,'mouth',add(h,[.31,-.10,0]));anchor(m,'back',add(pts[4],[0,radii[4],0]))
}
function bailiff(m,r,p,helpers){
 createPlanar(m,{...r,n:164,kind:'magistrate'},p,helpers);const h=headPoint(m),ch=at(m,'Chest',[0,1.14,0]),hip=at(m,'Hips',[0,.71,0]);ring(m,add(h,[-.07,.08,0]),.30,.023,p.accent,p.phase,'x');
 for(const s of [-1,1]){const sh=at(m,(s===1?'Right':'Left')+'Shoulder',add(ch,[0,.14,s*.2])),hand=m.sockets['hand'+(s===1?'Right':'Left')].point;linked(m,sh,add(hip,[.04,-.20,s*.30]),.048,p.accent,p.phase);linked(m,hand,add(hand,[.19+p.attack*.15,-.34,s*.15]),.039,silver,p.phase+s);}
 for(let j=0;j<5;j++){let t=j*PI*2/5+p.phase*.45;gem(m,add(h,[.08,.35*cos(t),.35*sin(t)]),.035,.085,.035,gold,t)}
}
function lantern(m,r,p){
 const {base:c,light:d,accent:a}=p,q=[0,.63+p.bob,0],h=add(q,[.37,.24-p.attack*.13,0]);m.ell(q,[.42,.30,.24],c,.1,10,5);m.ell(h,[.18,.17,.16],c,0,9,4);m.chain([add(h,[.12,0,0]),add(h,[.30,-.018,0]),add(h,[.29,-.13,0])],[.09,.06,.003],d,6);
 const f=add(q,[.31,-.06,0]);m.ell(f,[.09,.19,.15],dark,0,8,4);ring(m,add(f,[.065,0,0]),.158,.026,d,0,'x',.82);gem(m,add(f,[.08,0,0]),.06,.13,.086,a,p.phase*.35);for(let j=0;j<4;j++)m.tube(add(f,[.09,.12-j*.074,-.10]),add(f,[.09,.12-j*.074,.10]),.012,.012,c,5);
 for(const s of [-1,1]){const e=add(h,[.13,.055,s*.12]);m.ell(e,[.035,.033,.030],dark,0,7,3);m.ell(add(e,[.012,0,s*.012]),[.020,.021,.016],a,0,6,2);
 const rt=add(q,[.04,.085,s*.18]),j=add(rt,[.09,.10+sin(p.phase)*.20,s*.45]),tip=add(rt,[-.24,.12+sin(p.phase)*.40,s*1.02]),trail=add(rt,[-.53,-.10+sin(p.phase)*.12,s*.33]);m.wing([rt,j,tip,trail,add(rt,[-.34,-.07,0])],[c,d,c,d]);m.chain([rt,j,tip],[.076,.045,.008],d,6);
 for(let i=0;i<7;i++){const t=i/6,v=lerp(tip,trail,t);leaf(m,lerp(j,rt,t*.66),add(v,[-.19+(t*.06),-.04,0]),.06,c,d)}const ft=add(q,[.06,-.47,s*.13]);m.chain([add(q,[.035,-.19,s*.11]),ft],[.064,.036],d,6);for(let j=-1;j<=1;j++)m.tube(ft,add(ft,[.16,-.035,j*.055]),.027,.003,a,4)}
 for(let i=-2;i<=2;i++)leaf(m,add(q,[-.30,0,i*.04]),add(q,[-.82,-.05, i*.11]),.053,c,d);
 anchor(m,'head',h);anchor(m,'mouth',add(h,[.30,-.07,0]));anchor(m,'back',add(q,[0,.25,0]))
}
function meridian(m,r,p){
 const {base:c,light:d,accent:a}=p,B=[.01+p.attack*.13,.95+p.bob,0];
 for(let j=0;j<7;j++){const t=j/6,q=add(B,[.19*sin(t*PI*2+p.phase),(.5-t)*1.32,.22*sin(p.phase+t*5)]);gem(m,q,.14*(1-.3*t),.14,.14*(1-.3*t),j%2?d:c,p.phase+j*.44);if(j===3)gem(m,add(q,[.10,0,0]),.12,.14,.12,a,p.phase);if(j%2===0){const phase=p.phase+j*.8;ring(m,q,.30+.10*sin(t*PI),.026,a,phase,j%4?'x':'y');for(let k=0;k<3;k++){const t0=phase+k*PI*2/3;gem(m,add(q,j%4?[0,.32*cos(t0),.32*sin(t0)]:[.32*cos(t0),0,.32*sin(t0)]),.036,.07,.036,d,t0)}}}
 ring(m,B,.53,.028,c,-p.phase,'z');ring(m,B,.57,.022,d,p.phase,'x',.68);anchor(m,'head',add(B,[0,.68,0]));anchor(m,'mouth',add(B,[.18,0,0]));anchor(m,'back',add(B,[-.18,0,0]))
}
export function createLegendary(m,r,p,helpers){
 switch(r.n){case 236:return reedsMother(m,r,p,helpers);case 237:return bell(m,r,p);case 238:return oath(m,r,p);case 239:return spider(m,r,p,helpers);case 240:return hunger(m,r,p,helpers);case 241:return lich(m,r,p);case 242:return admiral(m,r,p);case 243:return wound(m,r,p);case 244:return gore(m,r,p,helpers);case 245:return moon(m,r,p);case 246:return forge(m,r,p);case 247:return pearl(m,r,p);case 248:return bailiff(m,r,p,helpers);case 249:return lantern(m,r,p);case 250:return meridian(m,r,p)}
}
