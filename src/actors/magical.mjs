// FA02: procedural fantasy fauna, model silhouette recipes and articulated parts.
// Uses FA01's faceted untextured mesh primitives, analytic joint motion and renderer.
export const magicalRows=[
 [51,'drake','4f9c7f','b5d4ab','647eba'],
 [52,'nymph','6c9656','b8cf87','435c34'],
 [53,'unicorn','ded9d1','f4ead3','b8a29a'],
 [54,'troll','68745a','9bab76','3d4a37'],
 [55,'gorgon','9b5c37','d8ae69','4d8a79'],
 [56,'dragon','ae492d','e8a45d','5f251d'],
 [57,'basilisk','627581','a5b6bd','20bba6'],
 [58,'gryphon','a27a46','edc889','b87236'],
 [59,'bramble','564632','909d59','a04b55'],
 [60,'sylph','d0d5bb','eff2dd','91c7cb'],
 [61,'hart','689e96','c7dfc0','eedb8e'],
 [62,'unicorn','9cbfce','e6f2e9','6faebc'],
 [63,'moth','8e6f87','d7b5b0','e1cd91'],
 [64,'oak','6c523a','a7a079','59724c'],
 [65,'mirrorfox','a4b3c0','e7ece3','6d8299'],
 [66,'roc','536172','adb5c3','d2b27b'],
 [67,'chimera','776e8f','c9d3e0','8bd5cc'],
 [68,'kelpie','263a42','6c8f8c','263e58'],
 [69,'spore','7e684a','ddc4a1','a95149'],
 [70,'harrier','7b8791','d4c5aa','b49360'],
 [71,'centaur','72706f','bcb1a5','5e4943'],
 [72,'centaur','a46b43','e3bd95','71975c'],
 [73,'troll','b8b9ad','e1e1d0','6e7d79'],
 [74,'drake','815b9e','cbb4dc','5d4789'],
 [75,'salamander','c56430','f0bf67','b62f29'],
 [76,'drake','6297bc','c8e4ee','92d6e4'],
 [77,'ewe','c8c4d2','ede6dc','9b73b9'],
 [78,'queen','6b8750','d7c589','bd778d'],
 [79,'manticore','393b49','707c8c','9d5355'],
 [80,'wyrm','638ab1','c4c7db','bb83b4']
];
export const magicalHeight={
 drake:1.04,nymph:1.63,unicorn:1.67,troll:1.59,gorgon:.89,dragon:1.35,basilisk:.72,gryphon:1.12,bramble:1.25,sylph:1.58,hart:1.63,moth:1.8,oak:1.74,mirrorfox:1.14,roc:.98,chimera:1.34,kelpie:1.50,spore:1.55,harrier:1.58,centaur:1.83,salamander:.73,ewe:1.09,queen:1.92,manticore:1.20,wyrm:1.02
};
export const magicalLong=new Set(['gorgon','basilisk','salamander','wyrm']);
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);
const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const unit=v=>mul(v,1/(Math.hypot(...v)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const dark=rgb('292b35'),ivory=rgb('ded3ab'),amber=rgb('e7ac5d');
const gem=(m,point,r,col)=>{const t=add(point,[0,r*1.45,0]),b=add(point,[0,-r*.8,0]);const ring=Array.from({length:5},(_,i)=>add(point,[cos(i*PI*2/5)*r,0,sin(i*PI*2/5)*r]));for(let i=0;i<5;i++){m.tri(t,ring[i],ring[(i+1)%5],col);m.tri(b,ring[(i+1)%5],ring[i],col)}};
function leaf(m,a,b,width,color,accent=color){
 const d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[2])>.9?[0,1,0]:[0,0,1])),c=lerp(a,b,.50),l=add(c,mul(u,width)),r=add(c,mul(u,-width)),ridge=add(c,[.025,.018,.012]);
 m.tri(a,l,ridge,color);m.tri(l,b,ridge,color);m.tri(a,ridge,r,accent);m.tri(ridge,b,r,accent);m.tri(a,b,l,color);m.tri(a,r,b,accent)
}
function socket(m,k,point,direction=[1,0,0]){m.sockets??={};m.sockets[k]={point:[...point],direction:unit(direction)}}
function eyes(m,h,rx,ry,rz,c=amber){for(const s of [-1,1]){const p=add(h,[rx*.53,ry*.24,s*rz*.86]);m.ell(p,[.043,.037,.029],dark,0,6,3);m.ell(add(p,[.01,.003,s*.021]),[.023,.022,.009],c,0,6,2)}}
function membranes(m,at,span,length,p,style){
 const {base:c,light:d,accent:a}=p;for(const s of [-1,1]){
  const f=sin(p.phase)*.42,root=add(at,[.04,0,s*.1]),elbow=add(at,[.16,.28+f*.5,s*span*.43]),tip=add(at,[-.08,.10+f,s*span]),rear=add(at,[-length,-.08+f*.25,s*span*.48]);
  if(style==='feather'){
   const outline=[root,elbow,tip];for(let i=1;i<=5;i++){const t=i/6,q=lerp(tip,rear,t);outline.push(add(q,[-.14*(1-t),0,0]),add(q,[-.04,-.01,-s*.02]))}outline.push(rear,add(root,[-length*.72,-.05,0]));m.wing(outline,[d,c,a,c,d]);
  }else if(style==='moth'){
   const upper=add(at,[.11,.63+f*.5,s*span*.63]),low=add(at,[-.33,-.38+f*.2,s*span*.76]);m.wing([root,upper,tip,add(rear,[.05,.13,s*.13]),rear],[d,c,d,a]);m.wing([root,rear,low,add(root,[-.1,-.38,s*.25])],[c,d,a]);gem(m,lerp(upper,tip,.48),.09,a)
  }else{
   const edge=[root,elbow,tip,add(rear,[-.18,.19,s*.25]),add(rear,[.10,-.012,s*.14]),add(rear,[-.07,-.18,-s*.09]),add(root,[-length*.74,-.13,0])];m.wing(edge,[d,a,d,c,a,c,d]);for(let i=2;i<=5;i++)m.tube(elbow,edge[i],.023,.004,c,5);
  }
  m.chain([root,elbow,tip],[.074,.046,.006],c,6)
 }
}
// Winged reptiles, with true articulated tails, jaw and limbs.
function drake(m,r,p){
 const {base:c,light:d,accent:a}=p,n=r.n,large=r.kind==='dragon',ground=['basilisk','salamander'].includes(r.kind);
 const bob=p.bob,needle=n===74,B=[-.04,ground?.34:.57+bob,0],L=large?.64:needle?.57:.48,width=large?.30:ground?.24:needle?.14:.20;
 m.ell(B,[L,large?.34:ground?.24:needle?.18:.25,width],c,0,9,4);m.ell(add(B,[.18,-.13,0]),[L*.76,.13,width*.79],d,0,8,3);
 const neck=add(B,[L*.58,.09,0]),head=add(B,[L*(needle?1.23:large?1.04:.90)+p.attack*.15,ground?.12:(large?.43:needle?.34:.27)-p.attack*.05,0]);
 m.chain([neck,lerp(neck,head,.58),head],[width*.68,.13,.14],c,7);
 m.ell(head,[needle?.20:.23,needle?.13:.18,needle?.12:.17],c,-.03,8,4);
 const muzzle=add(head,[.20,-.035,0]);m.ell(muzzle,[.19,.095,.14],c,0,8,3);
 const jaw=add(muzzle,[.015,-.07-p.attack*.082,0]);m.ell(jaw,[.17,.048,.125],d,p.attack*.22,7,3);eyes(m,head,.23,.18,.17,n===57?rgb('52ded7'):n===76?rgb('a7efff'):amber);
 socket(m,'mouth',add(jaw,[.16,.03,0]));
 for(const s of [-1,1]){
  const h=add(head,[-.12,.12,s*.11]),tip=add(h,[large?-.28:-.17,large?.38:needle?.16:.22,s*.06]);
  if(r.kind!=='salamander')m.chain([h,add(h,[-.09,.12,s*.03]),tip],[.069,.042,.006],n===76?d:a,6);
  for(let i=0;i<4;i++){const q=add(jaw,[-.12+i*.075,.025,s*.10]);m.tube(q,add(q,[.01,.085,s*.005]),.014,.002,ivory,4)}
  for(const front of [-1,1]){
   const hip=add(B,[front*.33,-.035,s*width*.8]),k=[hip[0]+(front===1?.13:-.15)+sin(p.phase+(front===s?0:PI))*p.move*.13,ground?.18:.30,s*(width+.13)],foot=[k[0]+.03,.055+Math.max(0,cos(p.phase+(front===s?0:PI)))*p.move*.11,s*(width+.12)];
   m.chain([hip,k,foot],[.10,.075,.045],c,6);m.ell(foot,[.11,.056,.09],c,0,6,3);for(let j=-1;j<=1;j++)m.tube(add(foot,[.06,0,j*.047]),add(foot,[.16,-.025,j*.052]),.021,.002,ivory,4)
  }
 }
 const tail=[];for(let j=0;j<8;j++){const t=j/7;tail.push(add(B,[-L*.75-t*(large?1.19:needle?1.16:.81),-.04-.23*t+.10*sin(t*PI),sin(p.phase+t*5.2)*.16*t]))}m.chain(tail,tail.map((_,i)=>width*.65*(1-i/8)+.008),c,7);
 for(let j=0;j<7;j++){const xx=-L*.92+j*L*.25,q=add(B,[xx,ground?.18:.21,0]);m.tube(q,add(q,[-.08,n===75?.28:n===76?.23:.15,0]),.074,.003,n===75?d:a,5);if(n===76)gem(m,add(q,[0,.13,0]),.05,d)}
 for(let j=1;j<tail.length-1;j++){const q=add(tail[j],[0,.07,0]);m.tube(q,add(q,[-.04,.10*(1-j/8),0]),.045,.002,a,5)}
 if(!ground)membranes(m,add(B,[.09,.10,0]),large?1.25:needle?1.04:.75,large?.90:needle?.40:.54,p,n===51?'moth':'dragon');
 if(needle)m.tube(tail.at(-1),add(tail.at(-1),[-.19,-.02,0]),.027,.001,a,5);
 if(n===57)for(const s of [-1,1])for(let i=0;i<3;i++)gem(m,add(B,[-.30+i*.26,.17,s*.16]),.079,a)
 if(n===56&&p.attack>.65){const q=add(muzzle,[.16,-.005,0]);for(let i=0;i<3;i++)gem(m,add(q,[.15+i*.12,.03+i*.026,0]),.09-i*.023,d)}
 socket(m,'head',add(head,[0,.16,0]));socket(m,'back',add(B,[0,.23,0]),[-1,0,0]);
}
function equine(m,r,p,centaur=false){
 const {base:c,light:d,accent:a}=p,ewe=r.kind==='ewe',hart=r.kind==='hart';
 const B=[-.11,.69+p.bob,0],len=ewe?.46:.62,wide=ewe?.32:.24;
 m.ell(B,[len,ewe?.34:.27,wide],c,0,10,5);m.ell(add(B,[.29,.02,0]),[.35,.29,wide*.91],c);
 m.ell(add(B,[-.03,-.18,0]),[len*.75,.17,wide*.80],d,0,8,3);
 for(const s of [-1,1])for(const f of [-1,1]){
  const hip=add(B,[f===1?.39:-.47,-.08,s*wide*.74]),cy=p.phase+(s===f?0:PI),sw=sin(cy)*p.move*.22;
  const knee=[hip[0]+(f===1?.055:-.12)+sw*.35,.32,s*wide*.76],ankle=[hip[0]+sw,.075+Math.max(0,cos(cy))*p.move*.09,s*wide*.79];
  m.chain([hip,knee,ankle],[ewe?.105:.085,.060,.034],c,6);
  m.ell(add(ankle,[.04,-.015,0]),[.095,.055,.062],a,0,6,3)
 }
 const tx=add(B,[-len,.14,0]),t1=add(tx,[-.24,-.16,sin(p.phase)*.10]),t2=add(t1,[-.17,-.17,sin(p.phase)*.13]);
 if(ewe)m.ell(add(tx,[-.035,-.05,0]),[.14,.13,.13],d,0,7,3);
 else if(hart)m.ell(add(tx,[-.065,-.03,0]),[.15,.10,.10],d,0,7,3);
 else{const end=add(t2,[-.13,-.18,0]);m.chain([tx,t1,t2,end],[.09,.10,.064,.008],a,7);for(const side of [-1,1])leaf(m,add(t1,[0,0,side*.04]),add(end,[-.05,0,side*.038]),.058,a,c)}
 if(ewe){for(const s of [-1,1])for(let i=0;i<4;i++)m.ell(add(B,[-.32+i*.22,.14+(i%2)*.05,s*.21]),[.19,.18,.16],d,0,7,3)}
 if(centaur){biped(m,r,p,{offset:[.39,.72+p.bob,0],height:1.03,centaur:true});return}
 const neck=add(B,[len*.60,.10,0]),top=add(B,[len*.76,ewe?.34:.48,0]),head=add(top,[.15+p.attack*.10,.08,0]);
 m.chain([neck,lerp(neck,top,.55),top],[wide*.78,.16,.14],c,8);m.ell(head,[.23,.20,.16],c,.12,8,4);
 const muzzle=add(head,[ewe?.15:.20,-.095,0]);m.ell(muzzle,[.16,.12,.14],d,.12,8,3);m.ell(add(muzzle,[.115,-.012,0]),[.06,.065,.10],a,0,6,3);
 eyes(m,head,.23,.20,.16,ewe?a:amber);socket(m,'head',add(head,[0,.19,0]));socket(m,'mouth',add(muzzle,[.14,-.02,0]));socket(m,'back',add(B,[0,.29,0]),[-1,0,0]);
 for(const s of [-1,1]){
  const ear=add(head,[-.09,.14,s*.10]);if(ewe)m.ell(add(ear,[-.02,.02,s*.10]),[.095,.055,.13],c,0,7,3);else m.tube(ear,add(ear,[-.06,.22,s*.09]),.065,.005,c,5);
  if(hart){const rt=add(head,[-.08,.18,s*.09]),mid=add(rt,[-.09,.27,s*.14]),end=add(mid,[-.17,.21,s*.13]);m.chain([rt,mid,end],[.036,.025,.004],a,6);for(let j=0;j<3;j++){const q=lerp(mid,end,j*.36);m.chain([q,add(q,[.085,.06,s*.04]),add(q,[.12,.16,s*.08])],[.019,.013,.002],a,5)}} 
  else if(!ewe)for(let k=0;k<5;k++){const q=lerp(neck,top,k/5);leaf(m,add(q,[-.07,.09,s*.04]),add(q,[-.21,-.09,s*.10]),.075,a,c)}
 }
 if(r.kind==='unicorn'){
  const rt=add(head,[.10,.15,0]),pts=[];for(let i=0;i<=7;i++){const t=i/7;pts.push(add(rt,[.12*t,.41*t,0]))}
  m.chain(pts,pts.map((_,i)=>.073*(1-i/7)+.003),r.n===62?a:ivory,7);
  if(r.n===62){for(let i=0;i<4;i++)gem(m,pts[i],.056*(1-i/5),d)}else{let helix=[];for(let i=0;i<=20;i++){const t=i/20,q=lerp(pts[0],pts[7],t),rad=.069*(1-t)+.005;helix.push(add(q,[cos(i*.9)*rad,0,sin(i*.9)*rad]))}m.chain(helix,helix.map((_,i)=>.014*(1-i/21)+.002),a,4)}
 }
 if(r.kind==='kelpie'){for(let j=0;j<4;j++){const q=lerp(neck,top,j/4);leaf(m,add(q,[-.10,.07,.13]),add(q,[-.15,-.32,.18]),.09,a,c)}}
}
function serpentMagic(m,r,p){
 const {base:c,light:d,accent:a}=p,fly=r.kind==='wyrm',pts=[],N=15;
 for(let i=0;i<=N;i++){const t=i/N,x=.80-1.85*t,y=.23+(1-t)**4*(fly?.4:.53)+sin(t*PI*2+p.phase)*.09+(fly?.20:0)+p.attack*.19*(1-t),z=.20*sin(t*PI*2.5+p.phase)*sin(PI*t);pts.push([x,y,z])}
 const radius=pts.map((_,i)=>.17*(1-i/N*.82)+.015);m.chain(pts,radius,c,8);
 for(let i=1;i<N;i++){
  const q=pts[i],col=fly?[rgb('8fadc0'),rgb('b9a6c9'),rgb('d0b783'),rgb('7eb7a7'),rgb('7c8cb6')][i%5]:i%2?c:d;
  m.ell(q,[.087,radius[i]*1.06,radius[i]*1.11],col,0,7,3);
  if(fly&&i%2===0)gem(m,add(q,[0,radius[i]*.76,0]),.063,col);
 }
 const head=pts[0];m.ell(head,[.24,.19,.19],c,0,8,4);m.ell(add(head,[.19,-.06,0]),[.17,.11,.15],d,0,8,3);eyes(m,head,.24,.19,.19,fly?a:rgb('b2e7a2'));
 for(const s of [-1,1]){
  const q=add(head,[-.05,.13,s*.14]);m.chain([q,add(q,[-.10,.14,s*.08]),add(q,[-.18,.25,s*.10])],[.071,.048,.005],a,6);
  if(!fly){for(let i=0;i<4;i++){const rt=add(head,[-.04-i*.075,.13-i*.018,s*.14]);m.tube(rt,add(rt,[-.11,.23-i*.03,s*.12]),.045,.003,a,5)}}
  const fang=add(head,[.25,-.08,s*.10]);m.tube(fang,add(fang,[.035,-.13-p.attack*.05,0]),.033,.002,ivory,5)
 }
 if(fly){membranes(m,pts[3],.54,.44,p,'dragon');gem(m,add(head,[.035,.18,0]),.11,d)}
 socket(m,'head',add(head,[0,.16,0]));socket(m,'mouth',add(head,[.33,-.06,0]));
}
function beast(m,r,p,helpers){
 const {base:c,light:d,accent:a}=p,gry=r.kind==='gryphon',chim=r.kind==='chimera',man=r.kind==='manticore';
 // Use FA01's proven four-leg animal proportions; build distinctive head(s), crest and tail.
 const B=[-.04,.57+p.bob,0];m.ell(B,[.60,.30,.26],c,0,9,5);m.ell(add(B,[.36,.04,0]),[.31,.31,.27],c);m.ell(add(B,[.03,-.16,0]),[.48,.14,.21],d,0,8,3);
 for(const s of [-1,1])for(const f of [-1,1]){
  const hip=add(B,[f*.44,-.07,s*.20]),wave=p.phase+(s===f?0:PI),k=add(hip,[f*.10+sin(wave)*p.move*.11,-.21,s*.03]),foot=[k[0]+sin(wave)*p.move*.11,.06+Math.max(0,cos(wave))*p.move*.10,k[2]];
  m.chain([hip,k,foot],[.12,.084,.043],c,6);m.ell(foot,[.14,.06,.10],gry&&f===1?a:c,0,7,3);for(let j=-1;j<=1;j++)m.tube(add(foot,[.07,0,j*.05]),add(foot,[.17,-.015,j*.052]),.022,.001,ivory,4);
 }
 const head=[.57+p.attack*.12,.85-p.attack*.065+p.bob,0];m.tube(add(B,[.35,.04,0]),head,.20,.16,c,8);
 m.ell(head,[.25,.23,.21],gry?d:c,0,9,4);eyes(m,head,.25,.23,.21,amber);
 if(gry){const q=add(head,[.17,-.035,0]);m.chain([q,add(q,[.22,.005,0]),add(q,[.24,-.11,0])],[.12,.075,.003],a,6);membranes(m,add(B,[.15,.19,0]),1.02,.66,p,'feather')}
 else{
  m.ell(add(head,[.21,-.07,0]),[.17,.12,.16],d,0,8,3);for(const s of [-1,1]){m.tube(add(head,[-.10,.16,s*.13]),add(head,[-.14,.32,s*.16]),.078,.004,c,5);m.tube(add(head,[.31,-.10,s*.10]),add(head,[.35,-.21,s*.10]),.033,.003,ivory,5)}
  if(chim){for(const s of [-1,1]){
   const h=add(head,[-.06,.04,s*.33]);m.tube(add(B,[.29,.16,s*.16]),h,.15,.11,c,7);m.ell(h,[.23,.18,.16],d,0,8,4);eyes(m,h,.23,.18,.16,a);
   m.ell(add(h,[.17,-.045,0]),[.14,.09,.13],c,0,7,3);m.tube(add(h,[-.09,.10,s*.06]),add(h,[-.12,.31,s*.13]),.055,.006,a,5);
  }for(let j=0;j<6;j++)gem(m,add(B,[.42-j*.12,.23,(j%2?.07:-.07)]),.12,a)}
  else{m.ell(add(head,[-.16,.01,0]),[.24,.29,.27],a,0,9,4);m.ell(head,[.25,.23,.21],c,0,8,4)}
 }
 const tail=[];for(let i=0;i<7;i++){const t=i/6;tail.push(add(B,[-.53-.55*sin(t*PI*.9),man?.13+.62*t:.02-.10*t,sin(p.phase+t*3)*.15*t]))}
 m.chain(tail,tail.map((_,i)=>(man?.11:.09)*(1-i/7)+.009),man?a:c,6);if(man){for(let i=1;i<6;i++)m.ell(tail[i],[.10,.11,.10],a,0,7,3);const q=tail.at(-1);m.chain([q,add(q,[.17,.06,0]),add(q,[.26+p.attack*.13,-.13,0])],[.09,.053,.004],a,5)}
 else m.ell(tail.at(-1),[.11,.09,.07],a,0,7,3);socket(m,'head',add(head,[0,.22,0]));socket(m,'mouth',add(head,[.37,-.04,0]));socket(m,'back',add(B,[0,.31,0]));
}
// Magical humanoid anatomy shares analytic upper/lower limbs and semantic sockets.
// These species have no actual equipment records in the catalogue. Staff/bow are
// authored visual props only; slots are not falsely advertised as skinned armor.
function biped(m,r,p,options={}){
 const {base:c,light:d,accent:a}=p,kind=r.kind,troll=kind==='troll',oak=kind==='oak'||kind==='bramble',moth=kind==='moth',fae=['nymph','sylph','queen'].includes(kind),spore=kind==='spore',harrier=kind==='harrier',centaur=!!options.centaur;
 const O=options.offset??[0,0,0],S=options.height??1,pt=(x,y,z)=>add(O,mul([x,y,z],S)),bob=p.bob,wide=troll?.29:oak?.26:.19,H=centaur?.72:1;
 const hip=pt(0,centaur?.16:.63+bob,0),chest=pt(.025,centaur?.55:1.06+bob,0),head=pt(.045+p.attack*.04,centaur?.83:1.39+bob-p.attack*.055,0);
 if(oak){m.tube(hip,chest,wide*.88,wide,c,7);for(const s of [-1,1])m.tube(add(hip,[.02,0,s*wide*.67]),add(chest,[.02,.07,s*wide*.82]),.07,.05,d,5);m.ell(add(chest,[wide*.72,-.13,0]),[.032,.17,.12],dark,0,8,4)}
 else{m.ell(hip,[wide*.82,.16*S,wide*.87],oak?a:c,0,8,4);m.ell(chest,[wide*.81,troll?.30:.245,wide],c,.07,8,4);m.tube(hip,chest,wide*.62,wide*.68,d,7)}
 m.tube(chest,head,troll?.12:.08,troll?.135:.085,c,7);
 if(spore){m.ell(head,[.135,.14,.135],d,0,8,4);const cap=add(head,[.0,.12,0]);m.ell(cap,[.37,.14,.36],a,0,10,5);m.ell(add(cap,[0,-.082,0]),[.32,.05,.31],d,0,10,3);for(let i=0;i<6;i++){const t=i*PI/3;gem(m,add(cap,[.19*cos(t),.10,.19*sin(t)]),.048,d)}}
 else{
  m.ell(head,[troll?.23:.145,troll?.20:.17,troll?.21:.145],oak?c:fae?d:c,0,8,4);
  if(harrier){const q=add(head,[.12,.005,0]);m.chain([q,add(q,[.20,.015,0]),add(q,[.20,-.09,0])],[.086,.053,.002],a,6)}
  else if(troll){m.ell(add(head,[.15,-.085,0]),[.13,.09,.15],d,0,7,3);for(const s of [-1,1])m.tube(add(head,[.24,-.10,s*.10]),add(head,[.25,.06,s*.12]),.045,.003,ivory,5)}
  else if(!oak)m.ell(add(head,[.13,-.03,0]),[.063,.045,.051],d,0,6,3);
  eyes(m,head,troll?.23:.145,troll?.20:.17,troll?.21:.145,fae?rgb('dede9c'):oak?amber:r.n===73?rgb('bfcfdc'):amber);
 }
 for(const s of [-1,1]){
  const shoulder=add(chest,[.0,.10,s*wide*.91]),swing=sin(p.phase+(s===1?0:PI))*p.move*.14;
  const elbow=add(shoulder,[swing+p.attack*.17,-(troll?.34:.23)*S,s*(troll?.23:.12)*S]),hand=add(elbow,[.065+swing*.45+p.attack*.20,-(troll?.32:.23)*S,s*(oak?.08:.04)]);
  if(oak){m.chain([shoulder,elbow,hand],[.12,.088,.057],c,6);for(let j=0;j<3;j++)m.tube(hand,add(hand,[.13,-.10,s*(j-.7)*.065]),.028,.003,a,5)}
  else{m.chain([shoulder,elbow,hand],[troll?.145:.074,troll?.105:.054,troll?.072:.037],c,7);m.ell(hand,[troll?.115:.067,troll?.10:.07,troll?.090:.045],d,0,7,3)}
  socket(m,s===1?'handRight':'handLeft',hand,sub(hand,elbow));socket(m,s===1?'hipRight':'hipLeft',add(hip,[0,0,s*wide*.81]),[1,0,0]);
  if(!centaur){
   const knee=pt((swing*1.15)+(troll?.08:0),.33,s*wide*.67),foot=pt(swing*1.5+.045,.055+Math.max(0,cos(p.phase+(s===1?0:PI)))*p.move*.09,s*wide*.69);
   if(oak){m.chain([add(hip,[0,0,s*wide*.53]),knee,foot],[.12,.09,.06],c,6);for(let j=0;j<3;j++)m.tube(foot,add(foot,[.16,-.02,(j-1)*.12]),.043,.003,d,5)}
   else{m.chain([add(hip,[0,0,s*wide*.64]),knee,foot],[troll?.13:.086,troll?.095:.059,troll?.069:.035],c,6);m.ell(foot,[troll?.145:.105,.058,troll?.11:.067],harrier?a:d,0,7,3)}
   if(harrier)for(let j=-1;j<=1;j++)m.chain([foot,add(foot,[.14,.025,j*.065]),add(foot,[.18,-.04,j*.072])],[.028,.017,.003],a,5)
  }
  if(r.n===72){for(let j=0;j<5;j++)leaf(m,add(shoulder,[-.10+j*.022,.07,s*.05]),add(shoulder,[-.27+j*.016,-.13,s*.13]),.073,a,d)}
  if(troll){for(let j=0;j<4;j++)leaf(m,add(shoulder,[-.09+j*.04,.10,s*.04]),add(shoulder,[-.18+j*.05,-.19,s*.12]),.075,a,d)}
  if(fae||oak||kind==='queen'){
   const rt=add(head,[-.06,.09,s*.10]);for(let j=0;j<5;j++){
    const th=(j-2)*.45,q=add(rt,[-.04-.065*j,.03+j*.018,s*.047*j]),tip=add(q,[-.15*cos(th),.19+.04*j,s*(.08+.04*j)]);
    if(oak){m.chain([q,add(q,[-.12,.12,s*.09]),tip],[.045,.022,.003],a,5);leaf(m,lerp(q,tip,.45),tip,.060,d,a)}
    else leaf(m,q,tip,.055,c,a);
   }
   for(let j=0;j<5;j++){const x=cos(j*1.27)*wide*.67,z=sin(j*1.27)*wide*.8;leaf(m,add(chest,[x,-.07,z]),add(hip,[x-.03,-.18,z*1.4]),.09,c,a)}
  }
  if(moth){m.chain([add(head,[.01,.15,s*.08]),add(head,[-.04,.34,s*.16]),add(head,[.035,.42,s*.24])],[.021,.015,.003],a,5);m.ell(add(head,[.035,.42,s*.24]),[.025,.045,.025],d,0,6,3)}
  if(spore&&s===1){const bottom=add(hand,[0,-.52,0]),tip=add(hand,[.02,.43,0]);m.chain([bottom,hand,tip],[.055,.038,.025],c,6);gem(m,add(tip,[0,.04,0]),.083,a)}
  if(centaur&&s===-1){const q=hand,bow=[];for(let j=0;j<=8;j++){const t=j/8;bow.push(add(q,[.21*sin(t*PI),.48*(t-.5)*2,0]))}m.chain(bow,bow.map((_,i)=>.028-.018*Math.abs(i-4)/4),a,5);m.tube(bow[0],bow.at(-1),.006,.006,ivory,4)}
 }
 if(kind==='sylph'||moth||harrier)membranes(m,add(chest,[-.13,.08,0]),kind==='queen'?.67:moth?.83:harrier?.83:.57,.44,p,harrier?'feather':'moth');
 if(kind==='queen'){for(let j=0;j<9;j++){const t=j*2*PI/9,q=add(hip,[.14*cos(t),.10,.14*sin(t)]);leaf(m,q,add(q,[.23*cos(t),-.55,.23*sin(t)]),.105,c,a)}for(let j=0;j<7;j++){const angle=j*2*PI/7,q=add(head,[.13*cos(angle),.18,.13*sin(angle)]);m.ell(q,[.085,.061,.085],a,0,7,3);gem(m,add(q,[0,.053,0]),.035,d)}}
 if(r.n===54){for(let j=0;j<5;j++){const t=j*2.3;const q=add(chest,[-.17,.12*cos(t),.20*sin(t)]);m.ell(q,[.087,.10,.10],a,0,7,3);leaf(m,q,add(q,[-.08,-.17,.04]),.064,d,a)}}
 if(r.n===73){for(let j=0;j<5;j++)leaf(m,add(head,[-.06,.13,(j-2)*.06]),add(head,[-.22,-.16,(j-2)*.09]),.055,d,a)}
 if(kind==='bramble'){m.ell(add(chest,[-.12,-.06,0]),[.35,.30,.34],a,0,9,4);for(let j=0;j<6;j++){const q=add(chest,[cos(j*2.4)*wide,.12*sin(j),sin(j*2.4)*wide]),e=add(q,[cos(j*2.4)*.31,.21,sin(j*2.4)*.31]);m.chain([q,lerp(q,e,.55),e],[.055,.03,.004],c,5);leaf(m,lerp(q,e,.3),e,.06,a,c)}}
 socket(m,'head',add(head,[0,.18*S,0]));socket(m,'mouth',add(head,[.15*S,-.035,0]));socket(m,'back',add(chest,[-wide*.71,0,0]),[-1,0,0]);
}
export function createMagical(m,r,p,helpers){
 switch(r.kind){
 case 'drake':case 'dragon':case 'basilisk':case 'salamander':return drake(m,r,p);
 case 'unicorn':case 'hart':case 'kelpie':case 'ewe':return equine(m,r,p);
 case 'centaur':return equine(m,r,p,true);
 case 'gorgon':case 'wyrm':return serpentMagic(m,r,p);
 case 'gryphon':case 'chimera':case 'manticore':return beast(m,r,p,helpers);
 case 'mirrorfox':return helpers.quadruped(m,{...r,kind:'fox'},p);
 case 'roc':return helpers.bird(m,{...r,kind:'eagle'},p);
 default:return biped(m,r,p)
 }
}
