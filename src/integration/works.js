let works;
function initWorks(scene,data){
 const w=new MaxxiaWorks.Works(data);
 if(data===undefined){
  for(const [key,x,y,z,mode] of [['barrel',1177.6,5.2,1222.55,'mesh'],['book',1178.5,5,1220.12,'horizontal']]){
   const o=scene.spawn(key,x,y,z);scene.transform(o.seq,o.position,[0,0,0],mode);
  }
 }
 return w;
}
function nearWorks(){return s?.loc==='island'&&Math.abs(s.x-1178.5)<7&&s.y>1217}
function visitWorks(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1178.5,5,1218.6],Math.PI/2,-.79);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('G · Lift book    E · Place    Shift + I · Freight controls');
}
function worksLabel(){
 return '\nFREIGHT   ·   '+(works.won?'SOLVED':works.stop|| (works.t===works.goal?(works.t?'Upper dock':'Lower dock'):works.goal?'Outbound':'Returning'))+
 '\nCargo '+massLabel(works.kg)+'   /   12.4–13.5 kg\nSeals '+works.code+' / 3   ·   Gate '+(works.gate>=2.9?'open':works.gate?'moving':'shut')+'\nShift + I   Controls     J   Leave';
}
function dispatchLift(){
 works.goal=6-works.goal;works.stop='';play();checkpoint();note(works.goal?'Ascending · then crossing':'Returning to the lower dock');
}
function worksWindow(){
 windowUI('objects','The counterweight works',()=>'<p>Freight · '+massLabel(works.kg)+' aboard. The rider and hand-held objects are excluded.</p><p>Deliver 12.4–13.5 kg. Aim at the book, press G and look up to raise it. Approach the lift and press E to set it beside the barrel. Step aboard and dispatch the lift. Keep the cargo aboard to power the seals.</p><p>At the upper dock, use the three seals in order from fewest to most studs. Pass through the gate and ring the arrival bell.</p><p>Travel · '+works.t.toFixed(2)+' / 6 m · '+(works.stop|| (works.won?'Solved':'Seals '+works.code+' / 3'))+'</p>'+
 button(works.goal?'Return lift':'Dispatch lift',dispatchLift)+' '+button('Reset seals',()=>{works.code=0;works.won=false;refreshWorks();play();checkpoint()})+' '+button('Lower dock',visitWorks)+' '+back());
}
function refreshWorks(){meLastProps=-1;meRefresh()}
function useWorks(o){
 if(o.template==='seal'){
  if(!works.ready){note('Deliver 12.4–13.5 kg to the upper dock.');return}
  if(works.code===3){note('Ring the arrival bell.');return}
  const good=works.press(Number(o.source.slice(-1)));
  refreshWorks();checkpoint();if(good)cue('confirm');
  note(!good?'Wrong seal · sequence reset':works.code===3?'Unlocked · ring the bell':'Seal '+works.code+' of 3');return
 }
 if(o.template==='bell'){
  if(works.code!==3||works.gate<2.89){note('Release the gate first.');return}
  works.won=true;refreshWorks();cue('confirm');note('Counterweight works complete!');checkpoint();return
 }
 worksWindow();
}
function tickWorks(dt){
 if(!works||!motionWorld||!s||s.loc!=='island')return;
 const w=works,mod=MaxxiaWorks;
 if(!nearWorks()&&w.goal===w.t&&!w.gate&&!w.code)return;
 const bodies=[...motionWorld.bodies.values()],load=mod.cargo(bodies,motionWorld.loads());
 w.kg=load.kg;dt=Math.min(dt,.09);
 const player=MaxxiaEngine.position(),box=MaxxiaEngine.bodyBox();
 const deck=mod.pose(w.t),ride=player.grounded&&mod.onDeck(player.feet,deck);
 const carry=bodies.filter(b=>load.ids.has(b.id));
 const oldCode=w.code;let changed=false,save=false;
 w.stop='';
 if(w.t!==w.goal){
  const t=w.next(dt),next=mod.pose(t),d=next.map((v,i)=>v-deck[i]);
  const intersects=(a,b,l,h)=>a.every((v,i)=>v<h[i]-.001&&b[i]>l[i]+.001);
  const moving=new Set([mod.LIFT,...load.ids]);
  function blocked(lo,hi){
   const a=lo.map((v,i)=>v+d[i]),b=hi.map((v,i)=>v+d[i]);
   if(!ride&&intersects(a,b,...box))return true;
   return !MaxxiaEngine.freeVoxels(a,b)||meCollisions.region(a,b).some(c=>!moving.has(c.object.id)&&intersects(a,b,c.lo,c.hi));
  }
  const [x,y,z]=deck;
  if(blocked([x-1.8,y,z-1.5],[x+1.8,y+.2,z+1.5])||ride&&blocked(...box)||carry.some(b=>blocked([b.p[0]-b.radius[0],b.p[1]+b.low,b.p[2]-b.radius[1]],[b.p[0]+b.radius[0],b.p[1]+b.high,b.p[2]+b.radius[1]]))){
   w.stop='Lift obstructed';
  }else{
   if(ride)MaxxiaEngine.rideDeck(d);
   for(const b of carry){b.p=b.p.map((v,i)=>v+d[i]);updatePlacement(b)}
   w.t=t;changed=true;save=w.t===w.goal;
  }
 }
 if(!w.won&&w.code&&w.t!==6){w.code=0;changed=true}
 const target=w.won||w.ready&&w.code===3?2.9:0;
 if(w.gate!==target){
  const h=w.gate+Math.sign(target-w.gate)*Math.min(dt*1.9,Math.abs(target-w.gate));
  const a=[1177.2,8.2+h,1228.89],b=[1179.8,11.1+h,1229.11];
  if(box[0].every((v,i)=>v<b[i]&&box[1][i]>a[i])||!MaxxiaEngine.freeVoxels(a,b)||meCollisions.region(a,b).some(c=>c.object.kind!=='works'&&c.lo.every((v,i)=>v<b[i]&&c.hi[i]>a[i])))w.stop='Gate obstructed';
  else{w.gate=h;changed=true;save=save||h===target}
 }
 if(changed){
  if(oldCode!==w.code)refreshWorks();
  else{
   for(const [id,pos] of [[mod.LIFT,mod.pose(w.t)],['wo:works:grille',[mod.X,8.2+w.gate,1229]]]){
    if(meObjects.get(id).position.every((v,i)=>v===pos[i]))continue;
    const moved=meObjects.reposition(id,pos);meGrid.set(moved);
    for(const part of MEPhysics.primitives(moved))meCollisions.grid.set(part);
   }
   meWindowKey=null;MaxxiaEngine.setObstacles(meCollisions);
   meLastWorld=MaxxiaEngine.navigationRevision();
  }
 }
 if(save)checkpoint();
}
