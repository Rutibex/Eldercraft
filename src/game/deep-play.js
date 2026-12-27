
// Progress is stored on the character. The opened portcullis is a native world edit.
const Depths=(()=>{
 const plans=PP.deeps.plans,nowRoom=()=>s?.loc==='island'?PP.deeps.at(s.x,s.y,groundHeight()):null;
 const clues=[
  ['The worker leaves the hive before anything blooms.','The flower opens between two travellers.','The queen returns last, carrying the afternoon sun.'],
  ['Register I · Seven jars of salt were sealed.','Register II · Two tablets arrived from the coast.','Register III · Four witness seals were intact.'],
  ['The furnace must burn. Its wheel also turns the bellows.','Leave the bellows dark. Its wheel also turns the sluice.','The sluice must glow. Its wheel turns only itself.']
 ];
 const legends=['Wake the three emblems in the order described on the combs.','Set each dial to the quantity in the matching numbered register.','Light the three indicators as instructed. A wheel reverses its own light and may reverse another.'];
 const texts=['Comb','Register','Instruction'],labels=['Bee','Flower','Queen'],traps=['Ember plate','Frost seal','Thunder rune'];
 const key=(b,k)=>'pp05_'+b.id+'_'+k,has=(b,k)=>!!s.flags[key(b,k)],mark=(b,k)=>{s.flags[key(b,k)]=true;FieldBook.dungeon(b,k)};
 const boss=b=>Wilds.actors.get('pp4-d'+b.id+'-9'),dist=(b,p)=>Math.hypot(b.X+p.u+.5-s.x,b.Z-p.v+.5-s.y);
 const title=p=>({guide:'Inscription',clue:'Clue '+(p.j+1),lock:'North seal',cache:'Supply cache',vault:'Victory shrine'})[p.kind];
 const read=b=>clues[b.id].map((text,j)=>'<p>'+texts[b.id]+' '+(j+1)+' · '+(has(b,'read'+j)?text:'Not yet examined')+'</p>').join('');
 function near(b){
  if(!b||Math.abs(groundHeight()+6)>.45)return null;
  return b.stations.find(p=>dist(b,p)<2.65)||
   b.traps.find(t=>!has(b,'trap'+t.j)&&dist(b,t)<2.3);
 }
 function complete(b){return [0,1,2].every(i=>has(b,'read'+i))}
 const answer=(id,v)=>v.join('')===['012','724','101'][id];
 function unlock(b,v){
  if(!complete(b)||has(b,'open')||near(b)?.kind!=='lock'||!answer(b.id,v))return false;
  MaxxiaEngine.structureWrite(b.gate);mark(b,'open');play();checkpoint();note('The north seal opens. '+b.title+' awaits.');return true;
 }
 function lock(b,v=b.id?[0,0,0]:[],error=''){
  windowUI('seal',b.name+' · North seal',()=>back()+read(b)+'<p>'+legends[b.id]+'</p>'+
   (!complete(b)?'<p>Find all three inscriptions. Press M to locate them.</p>':
   '<p>'+esc(error)+'</p><div class="row">'+[0,1,2].map(i=>button(!b.id?labels[i]:b.id===1?'Dial '+(i+1)+' · '+v[i]:['Furnace','Bellows','Sluice'][i]+(v[i]?' · Lit':' · Dark'),()=>{
    const next=v.slice();
    if(!b.id){if(next.length<3)next.push(i)}
    else if(b.id===1)next[i]=(next[i]+1)%10;
    else{next[i]^=1;if(i<2)next[i+1]^=1}
    lock(b,next)
   })).join('')+'</div><p>'+(!b.id?v.map(i=>labels[i]).join(' → '):'')+'</p>'+button('Reset',()=>lock(b))+button('Break the seal',()=>{
    try{if(!unlock(b,v))lock(b,undefined,'The mechanism resets. Check the inscriptions.')}catch(e){note(e.message)}
   })));
 }
 function reward(b,p){
  if(near(b)!==p||has(b,p.kind)||p.kind==='vault'&&(boss(b).hp||!has(b,'open')))return false;
  const st=MI.clone(s.inventoryState),vault=p.kind==='vault',gold=vault?50+b.id*25:10;
  const items=vault?[['MX-I001','MX-I073'],['MX-I002','MX-I000'],['MX-I003','MX-I073']][b.id]:['MX-D-tonic','MX-I249'];
  try{for(const id of items)MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player'});st.gold+=gold;st.revision++;MI.validate(CAT,st)}
  catch(e){note('Make room in your bag before claiming this cache.');return false}
  s.inventoryState=st;FieldBook.treasure(b,p.kind,items,gold);mark(b,p.kind);spatialInvalidateInventory();updateHUD();play();checkpoint();
  note(items.map(id=>CAT.templates[id].displayName).join(' · ')+' · '+gold+' gold');
  return true;
 }
 function use(){
  const b=nowRoom(),p=near(b);if(!p)return false;
  if(!p.kind){mark(b,'trap'+p.j);note(traps[p.type]+' disarmed.');checkpoint();return true}
  if(p.kind==='clue'){mark(b,'read'+p.j);checkpoint()}
  if(p.kind==='lock'&&!has(b,'open')){lock(b);return true}
  windowUI('crypt',b.name+' · '+title(p),()=>{
   let text=back();
   if(p.kind==='guide')return text+'<p>'+legends[b.id]+'</p><p>Read three marked stones, then work the north seal. The centre tiles in some passages are trapped. Keep to one side or press E to disarm from nearby. M opens the plan.</p>';
   if(p.kind==='clue')return text+read(b);
   if(p.kind==='lock')return text+'<p>The north gate is open.</p>';
   if(p.kind==='vault'&&(boss(b).hp||!has(b,'open')))return text+'<p>Open the seal and defeat '+b.title+' to claim the vault.</p>';
   if(has(b,p.kind))text+='<p>Already claimed.</p>';
   else text+=button('Take treasure',()=>reward(b,p));
   if(p.kind==='vault'&&has(b,'vault'))text+=button('Return to entrance',()=>{
    MaxxiaEngine.relocate([b.X+.5,10,b.Z+2.5],Math.PI/2,0);syncVoxelPlayer();play();checkpoint()
   });
   return text
  });return true;
 }
 let owner=null,clock=0,hazard=null;
 function hit(n,msg){
  s.hp=hpDisplay(Math.max(0,s.hp-n));damageUntil=performance.now()+300;cue('hurt');note(msg+' · '+n+' damage');updateHUD()
 }
 function tick(dt){
  if(owner!==s){owner=s;hazard=null;clock=0}
  clock+=dt;
  const b=nowRoom();if(!b||Math.abs(groundHeight()+6)>.35){hazard=null;return}
  for(const t of b.traps)if(!has(b,'trap'+t.j)&&Math.abs(s.x-b.X-t.u-.5)<.54&&Math.abs(s.y-b.Z+t.v-.5)<.54){
   mark(b,'trap'+t.j);
   if(t.type===1)s.fatigue=Math.max(0,s.fatigue-3);
   if(t.type===2)s.sp=Math.max(0,s.sp-3);
   hit([3,1,2][t.type],traps[t.type]);if(!s.hp)return;
  }
  const a=boss(b);
  if(!a.hp||s.y>b.Z-84){hazard=null;return}
  if(hazard&&clock>=hazard.until){
   const d=Math.hypot(s.x-hazard.x,s.y-hazard.z);
   if(b.id===0?d<2.1:b.id===1?d>3.6:Math.abs(s.x-hazard.x)<1.5)hit(3+b.id,['Amber burst','Salt storm','Furnace blast'][b.id]);
   hazard=null;
  }
  if(!hazard&&a.alert&&a.hp<=a.maxhp*.7&&clock>=(a.pulse||0)){
   hazard={x:b.id===1?a.x:s.x,z:b.id===1?a.z:s.y,until:clock+2,text:['Amber burst · Move two metres away!','Salt storm · Get close to the Curator!','Fire lane · Move east or west!'][b.id]};
   a.pulse=clock+7;
  }
 }
 function hint(){
  const b=nowRoom();if(!b)return '';
  if(hazard)return hazard.text;
  const p=near(b);
  if(p)return p.kind?'E · '+title(p):'E · Disarm '+traps[p.type];
  return b.name+' · M for plan';
 }
 function chart(b,canvas){if(!canvas)
  windowUI('deepPlan',b.name,()=>back()+'<canvas id="deepPlan" width="560" height="560" style="display:block;width:min(100%,53vh);margin:auto"></canvas><p>North up · Gold marks you. Red squares are live traps. G is the guide, C the cache, S the seal and V the vault.</p>'+read(b));
  const g=(canvas||$('deepPlan')).getContext('2d'),X=u=>280+u*8,Y=v=>510-(v-35)*7;
  g.fillStyle='#16232a';g.fillRect(0,0,560,560);
  g.strokeStyle='#9c875c';g.lineWidth=14;
  for(const [i,j] of b.edges){const p=b.rooms[i],q=b.rooms[j];g.beginPath();g.moveTo(X(p.u),Y(p.v));g.lineTo(X(q.u),Y(q.v));g.stroke()}
  g.fillStyle='#9c875c';g.fillRect(272,468,16,72);
  for(const r of b.rooms){g.fillStyle='#66583e';g.fillRect(X(r.u)-r.w*8,Y(r.v)-r.d*7,r.w*16,r.d*14)}
  g.textAlign='center';g.font='bold 19px Georgia';
  for(const p of b.stations){
   g.fillStyle=has(b,p.kind==='clue'?'read'+p.j:p.kind==='lock'?'open':p.kind)?'#8ce3ae':'#fff0bd';
   g.fillText(p.kind==='clue'?p.j+1:({guide:'G',lock:'S',cache:'C',vault:'V'})[p.kind],X(p.u),Y(p.v)+6)
  }
  g.fillStyle='#fa745c';for(const t of b.traps)if(!has(b,'trap'+t.j))g.fillRect(X(t.u)-5,Y(t.v)-5,10,10);
  if(!has(b,'open'))g.fillRect(265,Y(82),30,5);
  FieldBook.marks(g,x=>X(x-b.X-.5),z=>Y(b.Z+.5-z),b.name);MarkRecall.map(g,x=>X(x-b.X-.5),z=>Y(b.Z+.5-z),560,560);g.fillStyle='#ffe140';g.beginPath();g.arc(X(s.x-b.X-.5),Math.min(548,Y(b.Z+.5-s.y)),6,0,Math.PI*2);g.fill();
 }
 function lights(){
  const b=nowRoom();if(!b)return [];
  const rgb=[[1,.59,.09],[.28,.74,1],[1,.21,.07]][b.id];
  const list=[[s.x,groundHeight()+1,s.y,3,.9,.78,.55]];
  for(const p of b.stations)if(dist(b,p)<11)list.push([b.X+p.u+.5,-4.8,b.Z-p.v+.5,5,...rgb]);
  for(const t of b.traps)if(!has(b,'trap'+t.j)&&dist(b,t)<7)list.push([b.X+t.u+.5,-6,b.Z-t.v+.5,3,1,.08,.05]);
  return list;
 }
 function draw(add){
  const b=nowRoom();if(!b)return;
  const tile=(id,x,y,z,w,h)=>add(id,x,z,0,{position:[x,y,z],mode:'billboard',size:[w,h]});
  for(const p of b.stations){
   if(dist(b,p)>24)continue;
   const x=b.X+p.u+.5,z=b.Z-p.v+.5;
   if(p.kind==='cache'&&!has(b,'cache'))tile('chest',x,-4.75,z,.82,.56);
   else if(p.kind==='clue'||p.kind==='guide')tile('book',x,-4.3,z,.64,.52);
   else if(p.kind==='lock'&&!has(b,'open'))tile('key',x,-4.25,z,.58,.68);
   else if(p.kind==='vault'&&!has(b,'vault'))tile('meFlame'+Math.floor(performance.now()/130)%6,x,-4.3,z,.57,.85);
  }
  for(const t of b.traps)if(!has(b,'trap'+t.j)&&dist(b,t)<13)tile('meFlame'+Math.floor(performance.now()/140)%6,b.X+t.u+.5,-5.98,b.Z-t.v+.5,.38,.36);
  if(hazard&&b.id!==1)for(let j=0;j<14;j++){
   const a=j*Math.PI/7;
   tile('meFlame'+j%6,hazard.x+(b.id===0?2.1*Math.cos(a):0),-5.98,hazard.z+(b.id===0?2.1*Math.sin(a):j-7),.32,.65);
  }
 }
 function markers(g){
  for(const b of plans){
   const x=(b.X-1688)/2,y=(b.Z-688)/2;
   g.fillStyle='#11252e';g.fillRect(x-11,y-11,22,22);g.fillStyle=has(b,'vault')?'#87f2af':'#adf2ff';g.fillText('ABC'[b.id],x,y+5);
  }
 }
 return {clues,legends,lights,draw,warning:()=>hazard?.text,plans,nowRoom,use,tick,hint,chart,markers,unlock,reward,boss,near,has,answer};
})();
