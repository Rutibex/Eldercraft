// Original edible meshes: faceted, vertex-coloured, shared by inventory, dropped items and food platters.
// Every bowl has a visible rim and filling; all models have a physical footprint.
const TAU=2*Math.PI,pi=Math.PI;const rgb=s=>[0,2,4].map(i=>parseInt(s.replace('#','').slice(i,i+2),16)/255),shade=(c,k)=>c.map(v=>Math.max(0,Math.min(1,v*k)));
export function buildFood(m,d){
 const c=rgb(d.color),light=shade(c,1.18),dark=shade(c,.70),leaf=rgb('648342'),leafL=rgb('95b85d'),cream=rgb('edddbc'),crust=rgb('aa692f'),toast=rgb('7e482c'),wood=rgb('825b3c'),clay=rgb('8b7052'),pottery=rgb('6f8a83'),gold=rgb('d4a35c'),white=rgb('f2ecdb'),black=rgb('3c332b'),k=d.kind,n=d.style??0;
 const B=(x,y,z,w,h,q,col=c)=>m.box([x,y,z],[w/2,h/2,q/2],col),E=(x,y,z,w,h,q,col=c,N=10)=>m.ell([x,y,z],[w/2,h/2,q/2],col,N),T=(a,b,r,s,col=c,N=10,cap=true)=>m.tube(a,b,r,s,col,N,cap),O=(x,y,z,r,t,col=c,axis='y',ratio=1,N=14)=>m.torus([x,y,z],r,t,col,axis,ratio,N);
 const V=(x,y,z)=>[x,y,z],sin=Math.sin,cos=Math.cos;
 const leafMesh=(q,a,L,W,H,col)=>{const f=[cos(a),0,sin(a)],side=[-sin(a),0,cos(a)],p=(u,v,y)=>[q[0]+f[0]*u+side[0]*v,q[1]+y,q[2]+f[2]*u+side[2]*v];const base=p(0,0,0),mid=p(L*.51,0,H*.62),tip=p(L,0,H),l=p(L*.47,-W*.5,H*.34),r=p(L*.47,W*.5,H*.38);m.tri(base,l,mid,shade(col,.88));m.tri(base,mid,r,col);m.tri(l,tip,mid,col);m.tri(mid,tip,r,shade(col,1.12));T(base,mid,.0024,.0018,shade(col,1.26),5);T(mid,tip,.0018,.0006,shade(col,1.27),5)};
 function profile(q,rows,col,N=14,open=false){for(let j=0;j<rows.length-1;j++){const [y,r]=rows[j],[Y,R]=rows[j+1];T([q[0],q[1]+y,q[2]],[q[0],q[1]+Y,q[2]],r,R,shade(col,.87+(j%3)*.09),N,!open)}if(open){for(let j=0;j<rows.length-1;j++){let [y,r]=rows[j],[Y,R]=rows[j+1];T([q[0],q[1]+y+(j===0?.01:0),q[2]],[q[0],q[1]+Y,q[2]],Math.max(.005,r-.009),Math.max(.005,R-.009),shade(col,.77),N,false)}O(q[0],q[1]+rows.at(-1)[0],q[2],rows.at(-1)[1]-.004,.004,light,'y',1,N);T([q[0],q[1],q[2]],[q[0],q[1]+.009,q[2]],rows[0][1],rows[0][1],shade(col,.7),N,true)}}
 const plate=(r=.15)=>{profile([0,0,0],[[.002,r*.69],[.014,r*.79],[.027,r]],white,16,true);T([0,.018,0],[0,.020,0],r*.79,r*.79,cream,16);O(0,.028,0,r*.91,.003,pottery)};
 const garnish=(x,y,z)=>{for(let j=0;j<3;j++)leafMesh([x,y,z],j*2.1,.040,.02,.010,leafL)};
 const chunks={apple:'d3b35d',cabbage:'89ae5b',onion:'e6d5ad',meat:'9a6040',potato:'d6ba78',carrot:'e08a43',leek:'8ea35e',clam:'e2bc95',herb:'54904f',crab:'d28f60',cheese:'e4c477',yam:'bda169',fruit:'dba96d',tomato:'c9583c'};
 function cabbage(){
  const pale=rgb('a9b971'),mid=rgb('83a358');E(0,.115,0,.225,.209,.225,pale,13);
  for(let layer=0;layer<2;layer++){const count=layer===0?8:7,rad=layer===0?.137:.123;
   for(let j=0;j<count;j++){const a=j*TAU/count+layer*.42,col=shade(layer===0?mid:pale,.90+(j%4)*.045);
    const sections=8,rows=[];for(let i=0;i<sections;i++){const t=i/(sections-1),th=(layer===0?2.64:2.00)-(layer===0?1.83:1.84)*t,span=(.13+.61*sin(pi*t)**.65)*(layer===0?1:.93);const ring=[];
      for(let q=-2;q<=2;q++){const w=q/2,angle=a+w*span,wr=.005*sin(j*2.4+i*2.1+q*1.3)*(Math.abs(w)*.55+.45),rr=rad+wr+(q===0?.004:0);ring.push([rr*sin(th)*cos(angle),.124+rr*.86*cos(th),rr*sin(th)*sin(angle)])}rows.push(ring)}
    for(let i=0;i<rows.length-1;i++){for(let q=0;q<4;q++)m.quad(rows[i][q],rows[i][q+1],rows[i+1][q+1],rows[i+1][q],shade(col,.94+q*.035));if(i<6)T(rows[i][2],rows[i+1][2],.0016,.0011,shade(col,1.20),5);if(i%2===1&&i<6){for(let q of [0,4])T(rows[i][2],rows[i+1][q],.001,.0005,shade(col,1.12),5)}}
   }
  } T([0,.008,0],[0,.026,0],.031,.023,cream,8);
 }
 function apple(color=c,shape=k){const w=shape==='pear'?.135:.177;E(0,.085,0,w,.162,w,color,12);if(shape==='pear')E(0,.151,0,.092,.107,.093,shade(color,1.06),9);else for(let j=0;j<5;j++){const a=j*TAU/5;E(.037*cos(a),.139,.037*sin(a),.072,.046,.072,shade(color,.9+.06*(j%3)),9)}
 T([0,.151,0],[.013,.205,.01],.009,.004,wood,7);leafMesh([.008,.173,.008],.3,.069,.038,.016,leafL);}
 function fish(cooked=false){
  const shape=d.fish??'salmon',flat=['angel','glassfish'].includes(shape),cat=shape==='catfish',angler=shape==='angler',spiny=shape==='spined'||shape==='fang',fat=flat?.065:angler?.10:cat?.063:.049,len=flat?.245:angler?.25:.32,col=cooked?rgb('ac784b'):c;
  const baseY=cooked?.070:.051;
  const rings=[[-len*.5,.004,.007],[-len*.32,fat*.55,.025],[-len*.10,fat,.04],[len*.18,fat*(angler?1.0:.93),.037],[len*.39,fat*.65,.024],[len*.49,.009,.009]].map(([x,w,h])=>Array.from({length:10},(_,j)=>[x,baseY+h*sin(j*TAU/10),w*cos(j*TAU/10)]));
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<10;j++){let s=j<5?shade(col,.94+(j%3)*.09):shade(col,1.22);m.quad(rings[i][j],rings[i+1][j],rings[i+1][(j+1)%10],rings[i][(j+1)%10],s)}
  const tail=-len*.49;for(let side of [-1,1]){m.tri([tail,baseY,0],[tail-.073,baseY,.058*side],[tail-.048,baseY,0],dark);m.tri([len*.04,baseY,fat*.76*side],[len*.01,baseY,.11*side],[-len*.08,baseY,fat*.6*side],light);E(len*.33,baseY+.012,(fat*.7)*side,.020,.020,.012,white,7);E(len*.337,baseY+.012,(fat*.78)*side,.009,.011,.004,black,6);T([len*.20,baseY+.021,fat*.76*side],[len*.15,baseY-.017,fat*.77*side],.002,.002,dark,5)}
  m.tri([-len*.25,baseY+.026,0],[-len*.10,baseY+.068+(flat?.055:0),0],[len*.17,baseY+.035,0],light);
  if(spiny)for(let i=0;i<6;i++){let x=-.085+i*.029;m.tri([x,baseY+.035,0],[x+.01,baseY+.087,0],[x+.026,baseY+.035,0],light)}
  if(cat)for(let side of [-1,1]){T([len*.45,baseY,.012*side],[len*.57,baseY-.009,.052*side],.0025,.0011,dark,5)}
  if(angler)T([len*.20,baseY+.035,0],[len*.36,baseY+.10,0],.004,.002,dark,5);
  if(cooked){plate(.17);for(let i=-2;i<=2;i++)T([i*.033,baseY+.038,-fat*.72],[i*.033,baseY+.038,fat*.72],.004,.004,toast,6);garnish(.08,.040,.10)}
 }
 function meat(cooked=false,cut=k){
  const raw=c,mc=cooked?rgb('a15b36'):raw;let W=.205,D=.145,H=.055;
  if(cut==='leg'||cut==='roastleg'){E(-.036,.065,0,.19,.10,.15,mc,12);T([.034,.048,0],[.16,.040,0],.019,.015,cream,8);E(.16,.040,0,.043,.037,.049,cream,9)}
  else if(cut==='breast'||cut==='wholebird'){E(0,.07,0,.21,.12,.16,mc,12);for(let s of [-1,1]){E(-.025,.045,.072*s,.14,.060,.072,shade(mc,.86),9);T([0,.045,.064*s],[.11,.055,.082*s],.017,.011,cream,7)}}
  else if(cut==='snout'){E(0,.065,0,.21,.12,.15,mc,10);E(.078,.058,0,.057,.069,.11,shade(mc,.8),9);for(let z of [-.023,.023])E(.103,.06,z,.008,.017,.022,black,7)}
  else{const segments=12;const ring=(y,r)=>Array.from({length:segments},(_,j)=>{let a=j*TAU/segments,R=1+.085*sin(j*2.1+n*.42);return [W*.5*cos(a)*R*r,y,D*.5*sin(a)*R*r]});const r0=ring(.02,.85),r1=ring(.045,1),r2=ring(.080,.87);for(let j=0;j<segments;j++){let i=(j+1)%segments;m.quad(r0[j],r0[i],r1[i],r1[j],shade(mc,.68));m.quad(r1[j],r1[i],r2[i],r2[j],shade(mc,.86));m.tri([0,.081,0],r2[j],r2[i],mc)}
   for(let j=0;j<4;j++){const x=-.061+j*.038;T([x,.084,-D*.29],[x+.023,.084,D*.28],.0032,.0028,cooked?toast:cream,6)}}
  if(cooked){plate(.165);garnish(-.092,.03,.088);E(.09,.039,-.078,.059,.031,.051,rgb('d3ad69'),9)}
 }
 function shellfish(cooked=false){const col=cooked?rgb('cf6f42'):c;if(k==='clam'){E(0,.046,0,.18,.079,.139,cream,12);for(let j=-3;j<=3;j++)T([j*.018,.07,-.025],[j*.022,.079,.039],.002,.002,clay,6)}else if(k==='crabmeat'){for(let j=0;j<4;j++)E((j-1.5)*.036,.037,(j%2)*.025,.055,.049,.072,col,9)}else{if(k==='crab'||k==='crabcooked'){E(0,.048,0,.15,.07,.115,col,12);for(let side of [-1,1])for(let j=0;j<3;j++){T([.02-j*.038,.040,.044*side],[.04-j*.043,.036,.097*side],.010,.008,col,6);T([.04-j*.043,.036,.097*side],[.073-j*.044,.018,.136*side],.008,.004,light,6)}for(let side of [-1,1])E(.10,.045,.10*side,.068,.04,.04,col,8)}else for(let j=0;j<4;j++){const z=(j-1.5)*.045;T([-.08,.026,z],[.034,.04,z],.016,.014,col,7);T([.034,.04,z],[.11,.025,z+.025],.014,.007,light,7)}if(cooked){plate(.16);garnish(-.07,.036,-.08)}}}
 function pastry(){
  if(k==='sweetroll'){profile([0,0,0],[[.004,.080],[.025,.109],[.065,.104],[.093,.080]],crust,16,false);for(let j=0;j<30;j++){const a=j*TAU/12,r=.015+j*.0029;E(r*cos(a),.095-(j%3)*.003,r*sin(a),.026,.018,.024,j%4?gold:crust,7)}for(let j=0;j<18;j++){const a=j*TAU/18,r=.079;E(r*cos(a),.101-.006*(j%2),r*sin(a),.038,.018,.036,cream,8)}O(0,.108,0,.046,.008,cream);E(0,.107,0,.040,.022,.040,white)}
  else if(k==='pie'||k==='tart'||k==='custard'){const r=k==='pie'?.14:.105;profile([0,0,0],[[.005,r*.82],[.023,r*.88],[.064,r],[.083,r*.98]],crust,20,true);T([0,.052,0],[0,.061,0],r*.91,r*.91,k==='custard'?rgb('e6cb83'):c,20);for(let i=0;i<20;i++){let a=i*TAU/20;E(r*.95*cos(a),.082,r*.95*sin(a),.025,.018,.025,shade(gold,.90+(i%3)*.05),7)}
   if(k==='pie'){for(let i=-3;i<=3;i++){let x=i*r*.22,len=2*Math.sqrt(Math.max(.001,r*r*.78-x*x));B(x,.073,0,.016,.013,len,gold);B(0,.083,x,len,.012,.015,shade(gold,.94))}}
   else if(k==='tart'){for(let j=0;j<13;j++){const a=j*2.4,r0=r*(j%4)/4;E(r0*cos(a),.076,r0*sin(a),.027,.020,.027,shade(c,.82+(j%4)*.1),8)}}else for(let j=0;j<8;j++){const a=j*TAU/8;E(.050*cos(a),.075,.050*sin(a),.019,.015,.019,gold,7)}}
  else if(k==='braid'){for(let i=0;i<9;i++){const x=(i-4)*.031;for(let j=0;j<2;j++)E(x,.068+((i+j)%2)*.012,(j-.5)*.052,.081,.104,.079,shade(crust,.95+(i%3)*.13),10)}}
  else if(k==='dumpling'){for(let j=0;j<3;j++){let x=(j-1)*.076,z=(j%2)*.058;E(x,.046,z,.104,.079,.092,gold,12);for(let i=0;i<7;i++){let a=i*TAU/7;T([x+.038*cos(a),.069,z+.038*sin(a)],[x+.010*cos(a),.086,z+.010*sin(a)],.003,.002,crust,5)}}}
  else if(k==='cake'||k==='nutbar'||k==='taffy'){for(let j=0;j<3;j++){let x=(j-1)*.075,z=(j%2)*.032;E(x,.035,z,.087,.060,.083,c,10);for(let i=0;i<5;i++){let a=i*2.4;E(x+.026*cos(a),.064,z+.026*sin(a),.015,.012,.016,k==='nutbar'?cream:gold,6)}}}
  else if(k==='garlicbread'){E(0,.041,0,.26,.067,.13,crust,12);for(let j=-2;j<=2;j++){let x=j*.043;B(x,.078,0,.032,.013,.096,cream);garnish(x,.088,0)}}
  else{E(0,.058,0,.29,.115,.165,crust,12);E(0,.079,0,.257,.098,.145,gold,12);for(let j=-2;j<=2;j++){const x=j*.048;T([x-.013,.12,-.052],[x+.021,.129,.046],.005,.004,cream,6)}}
 }
 function soup(){const r=.143;profile([0,0,0],[[.005,.079],[.025,.097],[.078,.131],[.112,r]],n%2?clay:pottery,18,true);O(0,.108,0,r*.97,.005,cream);T([0,.091,0],[0,.094,0],r*.86,r*.86,c,18);const list=d.toppings?.length?d.toppings:['cheese','herb'];
  for(let j=0;j<17;j++){const a=j*2.399+(.2*n),rr=.101*Math.sqrt((j+.6)/17),x=rr*cos(a),z=rr*sin(a),kind=list[j%list.length],col=rgb(chunks[kind]??'d4b67e');if(kind==='herb')leafMesh([x,.098,z],a,.025,.014,.009,col);else if(kind==='cabbage'||kind==='leek'){for(let b=0;b<2;b++)leafMesh([x,.097+b*.003,z],a+b*.8,.035,.021,.006,col)}else if(['potato','meat','cheese','yam'].includes(kind))B(x,.100,z,.027+(j%3)*.003,.022,.022,shade(col,.91+(j%3)*.06));else E(x,.100,z,.030,.024,.025,shade(col,.95+(j%3)*.04),8);}
  if(k==='chowder'||k==='fondue')for(let i=0;i<6;i++){const a=i*TAU/6;E(.061*cos(a),.106,.061*sin(a),.024,.007,.024,cream,7)}garnish(.012,.108,-.012);
  if(d.hot){for(let j=0;j<3;j++){let x=(j-1)*.041;T([x,.145,.015],[x+.014,.180,.017],.004,.003,shade(cream,.93),5);T([x+.014,.180,.017],[x+.005,.215,.018],.003,.001,shade(cream,.96),5)}}
 }
 function cheese(){
  const r=.13,cheese=c,rin=rgb('bca26a');
  if(k==='cheesewheel'){T([0,.007,0],[0,.087,0],r,r,rin,18);T([0,.087,0],[0,.094,0],r*.95,r*.95,cheese,18);O(0,.096,0,r*.90,.004,light);for(let j=0;j<6;j++){let a=j*TAU/6;E(.065*cos(a),.097,.065*sin(a),.017,.006,.018,dark,7)}}
  else if(k==='cheesebowl'){profile([0,0,0],[[.005,.075],[.035,.10],[.09,.128]],clay,16,true);E(0,.088,0,.21,.045,.21,cheese,12);for(let j=0;j<5;j++)E(.05*cos(j*2),.109,.05*sin(j*2),.024,.015,.024,light,7)}
  else {const tri=[[-.10,-.08],[.12,-.08],[-.09,.105]],ht=k==='cheeseslices'?.026:.088;for(let j=0;j<(k==='cheeseslices'?3:1);j++){let dx=j*.027,dy=j*.022;const b=tri.map(([x,z])=>[x+dx,.009+dy,z]),top=tri.map(([x,z])=>[x+dx,ht+dy,z]);m.tri(...top,cheese);m.tri(...b,rin);for(let i=0;i<3;i++){let a=(i+1)%3;m.quad(b[i],b[a],top[a],top[i],i===2?rin:shade(cheese,.88))}for(let i=0;i<4;i++)E(-.062+dx+i*.031,ht+dy+.002,-.054+i*.018,.018,.005,.017,dark,7)}}}
 function drink(){const isCup=k==='tankard',jar=k==='milkjug'||k==='honey';if(isCup){profile([0,0,0],[[.005,.065],[.02,.077],[.13,.078],[.144,.076]],wood,14,true);for(let y of [.028,.105])O(0,y,0,.078,.006,clay);O(.077,.078,0,.045,.011,wood,'z');T([0,.120,0],[0,.122,0],.068,.068,rgb('cf9342'),14);for(let j=0;j<5;j++)E(.037*cos(j*2.4),.130,.037*sin(j*2.4),.033,.015,.026,cream,8)}
  else if(jar){profile([0,0,0],[[.005,.061],[.023,.078],[.145,.079],[.19,.051],[.215,.052]],k==='honey'?c:white,14);if(k==='honey'){T([0,.215,0],[0,.231,0],.059,.059,wood,12);B(0,.111,.080,.074,.052,.005,cream);O(0,.22,0,.056,.005,gold)}else{O(.069,.141,0,.040,.009,clay,'z',1.2);O(0,.215,0,.049,.005,cream)}}
  else{const b=k==='wine'?rgb('485d41'):k==='mead'?rgb('9c723e'):rgb('a6774c'),r=k==='wine'?.056:.069;profile([0,0,0],[[.004,r*.75],[.02,r],[.19,r],[.235,r*.65],[.279,r*.27],[.30,r*.29]],b,14);T([0,.285,0],[0,.312,0],r*.28,r*.28,wood,9);T([0,.297,0],[0,.313,0],r*.33,r*.33,k==='wine'?rgb('9d4b46'):gold,10);B(0,.115,r+.003,r*1.35,.075,.004,cream);B(0,.122,r+.006,r*.81,.011,.004,c);E(0,.087,r+.007,.025,.022,.007,k==='wine'?rgb('993d3b'):gold,8)}}
 if(k==='cabbage')cabbage();
 else if(['apple','pear','fruit'].includes(k))apple(c,k);
 else if(k==='tomato'){for(let j=0;j<6;j++){const a=j*TAU/6;E(.035*cos(a),.077,.035*sin(a),.10,.138,.11,shade(c,.94+.05*(j%3)),10)}for(let j=0;j<5;j++)leafMesh([0,.143,0],j*TAU/5,.065,.02,.008,leaf);T([0,.142,0],[0,.168,0],.008,.004,leaf,6)}
 else if(k==='carrot'||k==='leek'){if(k==='leek'){for(let j=0;j<4;j++){const z=(j-1.5)*.035;T([-.12,.03,z],[.075,.052,z],.021,.026,cream,8);leafMesh([.065,.05,z],0,.13,.050,.036,leafL);leafMesh([.063,.05,z],.4,.13,.036,.041,leaf)}}else{T([-.14,.023,0],[.10,.042,0],.009,.048,c,10);for(let j=0;j<5;j++)O(-.08+j*.037,.033,0,.015+j*.006,.002,dark,'x');for(let j=0;j<6;j++)leafMesh([.095,.044,0],j*.9-1.5,.090,.025,.055,leafL)}}
 else if(k==='garlic'||k==='onion'){for(let j=0;j<7;j++){let a=j*TAU/7;E(.037*cos(a),.048,.037*sin(a),.053,.085,.055,shade(c,.90+.045*(j%3)),9)}E(0,.067,0,.10,.115,.10,c,9);T([0,.105,0],[.012,.145,.005],.014,.008,wood,7);for(let j=0;j<6;j++){let a=j*TAU/6;T([.020*cos(a),.009,.020*sin(a)],[.043*cos(a),.004,.043*sin(a)],.003,.001,wood,5)}}
 else if(['potato','yam','beet','bakedpotato'].includes(k)){for(let j=0;j<3;j++){let x=(j-1)*.073,z=(j%2)*.048;E(x,.048,z,.122,.085,.10,shade(c,.91+j*.075),11);for(let i=0;i<3;i++)E(x-.029+i*.026,.082,z+.019,.007,.004,.009,dark,6);if(k==='bakedpotato'){B(x,.089,z,.057,.016,.021,cream);E(x,.098,z,.026,.017,.026,gold,8);garnish(x,.105,z)}else if(k==='beet')leafMesh([x,.093,z],j*.9,.06,.033,.035,leaf)}}
 else if(k==='pumpkin'||k==='gourd'){for(let j=0;j<8;j++){let a=j*TAU/8,r=k==='gourd'?.057:.055;E(r*cos(a),.10,r*sin(a),k==='gourd'?.095:.14,.18,.12,shade(c,.91+(j%3)*.08),10)}T([0,.18,0],[.01,.23,0],.019,.012,leaf,7)}
 else if(k==='maize'){T([-.12,.042,0],[.11,.042,0],.03,.034,c,9);for(let i=0;i<7;i++)for(let j=0;j<6;j++){let a=j*TAU/6;E(-.094+i*.030,.043+.029*sin(a),.03*cos(a),.024,.018,.018,gold,7)}leafMesh([.08,.047,0],.1,.10,.035,.024,leaf)}
 else if(k==='grape'||k==='berry'||k==='roe'||k==='nut'){let count=k==='grape'?13:k==='roe'?18:9;for(let j=0;j<count;j++){const a=j*2.4,r=.025+.012*(j%4);E(r*cos(a),.022+.032*Math.floor(j/7),r*sin(a),k==='grape'?.044:k==='roe'?.022:.032,k==='grape'?.043:.026,k==='grape'?.044:.032,shade(c,.84+(j%4)*.085),9)}if(k==='grape'||k==='berry')leafMesh([0,.092,0],.8,.070,.04,.015,leaf)}
 else if(k==='herb'||k==='grain'||k==='husk'){for(let j=0;j<5;j++){let x=(j-2)*.021;T([x,.016,-.075],[x,.065,.092],.004,.003,wood,5);for(let i=0;i<4;i++){if(k==='grain')E(x,.071,.020+i*.019,.019,.017,.031,c,7);else leafMesh([x,.04,-.045+i*.035],j*1.2+i*2.4,.051,.018,.026,c)}}if(k==='husk')E(0,.043,0,.105,.080,.075,c,8)}
 else if(k==='fish'||k==='fishcooked')fish(k==='fishcooked');
 else if(k==='fillet'||k==='fishsteak'){plate(.13);E(0,.045,0,.20,.065,.115,c,12);for(let j=-2;j<=2;j++)T([j*.034,.08,-.038],[j*.034+.022,.08,.041],.003,.003,k==='fishsteak'?toast:cream,5);garnish(.075,.036,-.07)}
 else if(['meat','breast','leg','snout','roast','roastleg','wholebird','meatloaf'].includes(k))meat(/roast|wholebird|loaf/.test(k),k==='wholebird'?'wholebird':k);
 else if(['clam','crabmeat','crab','crablegs','crabcooked','crablegscooked'].includes(k))shellfish(k.includes('cooked'));
 else if(['bread','braid','garlicbread','sweetroll','pie','tart','custard','dumpling','cake','nutbar','taffy'].includes(k))pastry();
 else if(['soup','stew','chowder','fondue'].includes(k))soup();
 else if(['cheesewedge','cheeseslices','cheesebowl','cheesewheel'].includes(k))cheese();
 else if(['honey','milkjug','mead','wine','liquor','tankard','oil'].includes(k))drink();
 else if(k==='egg'){E(0,.051,0,.083,.103,.083,cream,13);E(.005,.080,0,.074,.064,.073,c,10)}
 else if(k==='butter'){B(0,.035,0,.155,.069,.105,c);B(0,.071,0,.151,.008,.10,light);for(let j=0;j<4;j++)T([-.07+j*.04,.077,-.045],[-.07+j*.04,.077,.045],.0017,.0017,dark,5)}
 else if(k==='sack'||k==='salt'){if(k==='salt'){E(0,.045,0,.16,.074,.15,white,12);for(let j=0;j<10;j++){let a=j*2.4;B(.045*cos(a),.073,.045*sin(a),.012,.012,.012,cream)}}else{E(0,.098,0,.147,.18,.13,cream,10);T([0,.16,0],[0,.21,0],.044,.031,cream,10);O(0,.183,0,.037,.005,wood);B(0,.093,.066,.068,.060,.005,c)}}
 else if(k==='plate-meal'||k==='grilledveg'){plate(.168);E(-.052,.059,0,.13,.065,.10,crust,11);for(let j=0;j<3;j++){let a=j*2.4;E(.075*cos(a),.048,.075*sin(a),.058,.040,.042,k==='grilledveg'?leafL:gold,9)}for(let j=0;j<3;j++)leafMesh([.09,.039,-.045],j*TAU/3,.062,.03,.016,leaf);garnish(.07,.04,.07)}
 else throw Error('Unknown culinary model '+k);
}
