
// PP03. Routes use the open front bays and street corridors from the PP02 plan.
const Borough=(()=>{
 const names='Alda Bram Nell Ewan Sella Oren Hett Kit Mira Jory Linn Fen Della Corin Ivo Runa Tess Hal Una Merrin Pike Nessa Wyst Dale Mara Soren Jo Arlen Lyle Petra Syl Teal Otto Fern Bryn Gwen Robin Asa Tamsin Edda Mikel Bea Basil Yara Venn Iona Pax Dara'.split(' ');
 const surnames='Reed Vale Fenwick Quill Moss Bell Thorne Ash Pike Finch Brook Voss'.split(' ');
 const roles=['Innkeeper','Steward','Chartmaker','Archivist','Herbalist','Weaver','Reeve','Tutor','Draper','Publican','Alchemist','Smith','Gardener','Cantor','Keeper','Outfitter'];
 const stories=[
 'The lake road brings in wet boots. I keep a spare bed upstairs and berries downstairs.',
 'The guild laid both squares on the same morning. We still argue about which fountain came first.',
 'Walk east from the crossing. When you reach Mirror Lake, follow the north shore to the outlet.',
 'The first village roll lists seven households. Someone stitched the eighth name into the binding.',
 'Pick the green leaves before noon. The red flowers stain everything they touch.',
 'I weave curtains for the high windows. A winter draft can slip through a knot hole.',
 'Our hall and chapel have towers. From the road you can tell them apart by their roofs.',
 'I teach the children to read from old shipping bills. They all know the price of brass.',
 'The inn buys my plain rugs. The fancy ones end up folded away in a chest.',
 'My best customers are the orchard hands. They pay at harvest and tell stories all winter.',
 'I learned my trade from the gardener. Ask for yellow flowers at the Winter Garden.',
 'Copper for kettles, iron for hinges. We keep our good silver behind the counter.',
 'Three kinds of berry grow here. The yellow ones always ripen last.',
 'Both fountains are within earshot of the bells. Stand between them at dusk.',
 'We keep a book for those whose names are lost. Every spring someone fills in another line.',
 'If you head northwest for the Grey Teeth, bring a lantern and clean bandages.'
 ];
 const goods={1:['015','016','017','249'],3:['277','279','255'],4:['277','279'],5:['009','010','011','012'],9:['233','236','237','249'],10:['015','016','017','261'],11:['009','012','249','tonic'],12:['067','071','072','073'],13:['010','011','015','017'],16:['248','249','knife','leatherboots'],21:['000','001','002','003']};
 const all=[],shops=new Map();
 function resident(b,role,x,z,dx,dz,t){
  const id=all.length,stock=b.stock||(id<24&&goods[id+1]),store=stock?'village:'+id:null;
  const a={id,b,role,name:b.person||names[id]+' '+surnames[(id*7+3)%12],store,stock,x,z,dx,dz,start:t,t,dir:1,wait:0,pace:.55+(id%7)*.08,step:0};
  all.push(a);if(store)shops.set(store,a);
 }
 for(const b of PP.village.lots)resident(b,b.id===20?'Jeweller':roles[b.recipe],b.x-.95,b.z+.5+b.dir*(b.d-1),2.9,0,.5);
 for(const side of [-1,1])for(const end of [-1,1])for(let i=0;i<4;i++)
  resident(PP.village.lots[all.length-24],['Courier','Watch officer','Baker','Cooper'][i],2055.5+end*(6+13*i),1200.5+side*19.5,end*10,0,.2+.16*i);
 for(const end of [-1,1])for(let i=0;i<3;i++)
  resident(PP.village.lots[18+i+(end>0?3:0)],['Carpenter','Spinner','Shepherd'][i],2055.5+end*(6+18*i),1200.5,end*15,0,.3+i*.18);
 resident(PP.village.lots[14],'Village guide',2055.5,1185,0,5,.86);
 resident(PP.village.lots[3],'Bell ringer',2055.5,1204,0,11,.4);
 const villageCount=all.length
 const court=[
 ['Iris Venn','Archivist',0,3,'Imperial Registry','I keep the original bills of lading. Copies have a habit of losing inconvenient names.'],
 ['Orla Flint','Smith',-9,2,'Carters Guild','My punches leave a crescent on soft metal. Show me a piece of equipment and I can tell you what it needs.'],
 ['Bren Low','Outfitter',9,2,'Carters Guild','A dry pair of boots will buy you another day on the road. I keep a few pairs here.'],
 ['Neris Glass','Courier',-8,-5,'Carters Guild','I carried the last consignment myself. Nobody paid me to keep my mouth shut.'],
 ['Dain Rusk','Watch officer',0,-5,'Imperial Registry','The registry pays me to keep the peace. That includes keeping merchants honest.'],
 ['Sable Linn','Fence',8,-5,'Free Quay','I deal in things people would rather forget they owned.'],
 ['Aster Fell','Tutor',-9,9,'Imperial Registry','A good question opens more doors than a good lockpick. I teach both approaches.'],
 ['Mara Yew','Herbalist',9,9,'Free Quay','We collect the pale moss that grows under the ferry steps. It stops a wound from weeping.']]
 court.forEach(([person,role,x,z,faction,story],i)=>{
  const b={court:true,person,story,faction,name:'Witness Court',x:1504+x,z:1328+z,dir:1,d:0,id:100+i,stock:i===2?['tonic','knife','leatherboots','249']:i===7?['tonic','249']:null}
  resident(b,role,b.x-.5,b.z+.5,2,0,.5)
 })
 const pos=a=>[a.x+a.dx*a.t+(a.railX??0),10,a.z+a.dz*a.t+(a.railZ??0)];
 let pin=null;
 function init(st){
  pin=null;
  for(const a of all){
   a.t=a.start;a.railX=0;a.railZ=0;a.walk=false;a.wait=0;a.dir=1;a.step=0;
   if(a.store&&!st.inventories[a.store]){
    MaxxiaItemCore.addInventory(st,a.store,'shop',null,'merchant');
    for(const code of a.stock){
     const key=(/^\d/.test(code)?'MX-I':'MX-D-')+code;
     for(let i=0;i<2;i++)MaxxiaItemCore.issue(CAT,st,a.store,key,{owner:'merchant'});
    }
   }
  }
 }
 function restore(st,rows){
  if(rows!==undefined&&(!Array.isArray(rows)||![villageCount,all.length].includes(rows.length)||rows.some(r=>!Array.isArray(r)||![2,4].includes(r.length)||r.length===4&&(!r.slice(2).every(Number.isFinite)||r.slice(2).some(n=>Math.abs(n)>64))||!Number.isFinite(r[0])||r[0]<0||r[0]>1||![1,-1].includes(r[1]))))throw Error('Invalid resident routes');
  init(st);
  if(rows)for(const a of all.slice(0,rows.length)){[a.t,a.dir]=rows[a.id];a.railX=rows[a.id][2]??0;a.railZ=rows[a.id][3]??0;}
 }
 function railPush(id,dx,dz){const a=all[id];if(!a||!Pact.health(a)||Math.hypot(dx,dz)>.36)return null;if(Math.abs((a.railX??0)+dx)>64||Math.abs((a.railZ??0)+dz)>64)return null;const from=pos(a),to=[from[0]+dx,from[1],from[2]+dz];if(!MaxxiaEngine.clearAt(to,1.72)||!MaxxiaEngine.validGround(to)||!MaxxiaEngine.navigationSegment(from,to,{mode:'ground',radius:.35,height:1.72}))return null;
  a.railX=(a.railX??0)+dx;a.railZ=(a.railZ??0)+dz;return pos(a)}
 function tick(dt){
  if(!s||s.loc!=='island'||utFlat()||(Meridian.area()!==4&&(Math.abs(s.x-2055)>115||Math.abs(s.y-1200)>95)))return;
  for(const a of all){
   a.walk=false;if(!Pact.health(a)||Pact.stopped(Pact.npc(a)))continue;const [x,y,z]=pos(a),d=Math.hypot(s.x-x,s.y-z);
   if(d>44||(d<2.35&&Math.abs(groundHeight()-10)<1.9)||(a.wait-=dt)>0)continue;
   const panic=Pact.mind(Pact.npc(a),'demoralize'),rage=Pact.mind(Pact.npc(a),'frenzy')
   if(panic||rage)a.dir=((s.x-x)*a.dx+(s.y-z)*a.dz>0?1:-1)*(panic?-1:1)
   const t=a.t;a.t=Math.min(1,Math.max(0,t+a.dir*a.pace*(panic||rage?1.7:1)*dt/Math.hypot(a.dx,a.dz)));
   const p=pos(a);
   const adjusted=UT06.walk([x,y,z],p,.35,1.72,dt,72,'resident:'+a.id);if(Math.hypot(adjusted[0]-p[0],adjusted[2]-p[2])>.001||!MaxxiaEngine.clearAt(p,1.72)||!MaxxiaEngine.validGround(p)){a.t=t;a.dir*=-1;a.wait=.85;continue}
   a.step+=Math.abs(a.t-t)*Math.hypot(a.dx,a.dz);a.walk=true;
   if(a.t===0||a.t===1){a.dir*=-1;a.wait=1+a.id%4}
  }
 }
 function reachable(a){
  if(!s||s.loc!=='island'||!a)return false;
  const [x,y,z]=pos(a),eye=MaxxiaEngine.position().eye;
  return Math.hypot(eye[0]-x,eye[1]-11.3,eye[2]-z)<3.25&&MaxxiaEngine.ray(eye,[x,11.3,z]);
 }
 function target(){
  if(utFlat())return null;let best=null,score=Infinity;
  for(const a of all){
   const [x,y,z]=pos(a),dx=x-s.x,dz=z-s.y,d=Math.hypot(dx,dz);
   if(d>3.25)continue;
   const dot=(dx*Math.cos(s.a)+dz*Math.sin(s.a))/(d||1);
   if(dot<.77&&d>.42)continue;
   const v=d+5*(1-dot);if(v<score&&reachable(a)){score=v;best=a}
  }return best;
 }
 function draw(add){
  for(const a of all){
   const [x,y,z]=pos(a);if(Math.hypot(x-s.x,z-s.y)>40)continue;
   const frame=a.walk?1+(Math.floor(a.step*3)%2):0;
   add('villager'+(a.id%16)+'_'+frame,x,z,0,{position:[x,y,z],size:[1.62,Pact.health(a)?1.62+.04*(a.id%5):.52],mode:'billboard',human:{id:'borough:'+a.id,alive:!!Pact.health(a),height:1.62+.04*(a.id%5),walking:a.walk,yaw:a.walk?Math.atan2(a.dx*a.dir,a.dz*a.dir):undefined}});
  }
 }
 function offer(cmd){
  const a=shops.get(cmd.from)||shops.get(cmd.to),st=s.inventoryState,x=st.instances[cmd.uid];
  if(!a||!reachable(a)||cmd.expectedRevision!==st.revision||cmd.skill!==s.skills.Mercantile||cmd.quantity!==1||!x||x.stolen||x.boundQuestId||Object.values(st.equipment).includes(cmd.uid))return false;
  return cmd.type==='buy'?cmd.from===a.store&&cmd.to==='bag':cmd.type==='sell'&&cmd.to===a.store&&cmd.from==='bag';
 }
 function order(a,uid,buy){
  return {uid,type:buy?'buy':'sell',from:buy?a.store:'bag',to:buy?'bag':a.store,quantity:1,skill:s.skills.Mercantile,expectedRevision:s.inventoryState.revision};
 }
 function trade(a){return Field.trade(a)}
 function direction(b){
  const dx=b.x+.5-s.x,dz=b.z+.5+b.dir*(b.d+1)-s.y;
  return Math.round(Math.hypot(dx,dz))+' m '+['east','southeast','south','southwest','west','northwest','north','northeast'][(Math.round(Math.atan2(dz,dx)*4/Math.PI)+8)%8];
 }
 function directory(){
  windowUI('directory','Brackenford · Merchants',()=>back()+button('Clear marker',()=>{pin=null;directory()},!pin)+
   '<p>Choose a shop to mark its entrance. Prices use your Mercantile skill.</p>'+
   Array.from(shops.values()).filter(a=>!a.b.court).map(a=>'<section class="board-tier">'+button((a.id+1)+' · '+a.b.name,()=>{pin=a;play();note('Marked '+a.b.name+' · '+direction(a.b))})+' '+direction(a.b)+'<br>'+a.name+' · '+a.role+'<br>'+a.stock.map(k=>esc(CAT.templates[(/^\d/.test(k)?'MX-I':'MX-D-')+k].displayName)).join(' · ')+'</section>').join(''));
 }
 function talk(a,topic=0){
  if(!reachable(a))return;
  if(!Pact.health(a)||Pact.val(Pact.npc(a),'paralyze')||Pact.val(Pact.npc(a),'silence'))return note(a.name+' cannot speak right now.');
  const flag='metPP'+a.id,known=s.flags[flag];s.flags[flag]=true;
  if(pin===a)pin=null;
  const b=a.b,story=b.court?b.story:a.id===46?'Try the Amber Warrens first. Head south from the crossroads, then east to marker A. Approach the arch from the south. V shows the underground plan. Read all three clues before opening the north seal.':a.id===20?'I weigh stones twice. The light from the western window hides small flaws.':a.id<24?stories[b.recipe]:'I work near '+b.name+'. '+stories[b.recipe];
  a.story=story;
  const line=topic===1?story:topic===2?'Look for number '+(b.id+1)+' on the village plan. The door is '+direction(b)+'. It faces '+(b.dir===1?'south.':'north.')+(b.upper?' The stair is on your right as you enter.':''):topic===3?['The path east of the crossroads leads to Mirror Lake. Follow the outlet to the sea.','The glassworker at number 11 buys supplies. Take any spare goods out of your equipment first.','The two towers belong to the guild and the chapel. Both stand west of the lake.','Try the Trail Lodge at number 16 if you need a lantern before climbing the Grey Teeth.'][a.id%4]:(known?'Welcome back, '+s.name+'. ':'Good day, '+s.name+'. ')+story;
  Meridian.talk(a,topic,line);
 }
 return {railPush,get pin(){return pin},direction,reachable,all,shops,init,tick,draw,target,talk,trade,order,offer,directory,restore,pos,save:()=>all.map(a=>a.railX||a.railZ?[a.t,a.dir,a.railX??0,a.railZ??0]:[a.t,a.dir])};
})();
