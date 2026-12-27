// MC09. Visual state lives only for visible actors and never feeds collision or AI.
const MC09=(()=>{
 const tracks=new Map(),legacyHits=new Map();
 let world,map;
 function begin(w){
  if(w!==world||w.loc!==map){tracks.clear();legacyHits.clear();world=w;map=w.loc}
  for(const [id,r] of tracks)if(!r.visible)tracks.delete(id);else r.visible=false;
 }
 MC01.api.subscribe(e=>{
  if(e.type==='result'&&e.damage>0&&(e.target==='rat'||e.target?.startsWith('reagent:')))
    legacyHits.set(e.target,MC08.time());
 });
 function stride(id,p,time,t){
  let r=tracks.get(id);
  if(!r||time<r.last){
   let h=13;for(const c of id)h=(h*31+c.charCodeAt(0))>>>0;
   r={x:p.x,z:p.z,last:time,phase:(h%997)/997,distance:0,moved:-Infinity};tracks.set(id,r);
  }
  const d=Math.hypot(p.x-r.x,p.z-r.z);
  if(d>.001&&d<2){r.distance+=d;r.moved=time}
  r.visible=true;r.last=time;r.x=p.x;r.z=p.z;
  const cycle=r.distance/Math.max(.65,Math.min(2.4,t.stats.heightM*.9));
  return {phase:r.phase,cycle:cycle+r.phase,moving:time-r.moved<1.35};
 }
 function pose(t,{time,phase=0,cycle=0,moving=false,beat=null,age=Infinity,dead=false,stun=false,guard=false,alt=false,special=true}){
  const flight=t.locomotion==='flight',ghost=t.locomotion==='spectral',water=t.locomotion==='water-only';
  const mass=Math.min(1.45,Math.max(.65,t.stats.heightM/1.7));
  const wave=Math.sin((time/(flight?7:19)+phase)*Math.PI*2);
  let state='idle',index=wave>0?1:0,lift=0,forward=0,tint=[1,1,1];
  if(dead){
   state=age<800?'death':'corpse';index=state==='death'?Math.min(4,Math.floor(age/150)):0;
  }else if(stun||age<270&&(!beat||beat.phase==='recover')){
   state='hurt';index=age<110?0:1;
   forward=stun?-.035:-.07*Math.sin(Math.PI*age/270);
   if(stun)tint=[.78,.86,1];
  }else if(beat){
   const k=beat.action.key;
   state=k==='transform'?'transform':k==='basic'||!special?'attack':'special';
   const reach=beat.type==='heavy'?.10:beat.type==='strike'?.065:.018;
   if(state==='transform')index=Math.min(4,Math.floor(beat.progress*5));
   else if(beat.phase==='contact'||beat.frame===1){index=4;forward=reach}
   else if(beat.phase==='windup'){
    // Reserve the fully extended drawings for the final instant.
    index=beat.frame<.22?0:beat.frame<.78?1:beat.frame<.93?2:3;
    forward=reach*(beat.frame<.78?-.42*beat.frame:(beat.frame-.83)*5);
   }else{
    index=beat.frame>.8?3:beat.frame>.6?2:beat.frame>.26?1:0;
    forward=reach*beat.frame*beat.frame;
   }
  }else if(guard){state=special?'special':'idle';index=1;tint=[.88,.95,1]}
  else if(moving||flight||water){
   state='move';index=Math.floor(4*(flight||water?time/(flight?6:12)+phase:cycle))%4;
  }
  if(!dead){
   if(flight||ghost||water)lift=(flight?.038:ghost?.029:.013)*(wave+1);
   else if(state==='move')lift=.012*Math.abs(Math.sin(cycle*2*Math.PI));
   if(age<90)tint=[1.32,.84,.73];
  }
  if(alt&&state!=='transform')state='alt_'+state;
  return {state,index,lift:lift*mass,forward:forward*mass,tint};
 }
 // Model presentation is independent of sprite-atlas decompression.
 function present(t,id,p,yaw,options,special){
  const travel=stride(id,p,options.time,t),v=pose(t,{...options,...travel,special});
  const recoil=options.dead||typeof MC10==='undefined'?0:MC10.recoil(id,performance.now());
  return {state:v.state,index:v.index,tint:v.tint,p:{x:p.x+Math.cos(yaw)*v.forward-Math.sin(yaw)*recoil,y:p.y+v.lift,z:p.z+Math.sin(yaw)*v.forward+Math.cos(yaw)*recoil}};
 }
 function selectFrame(atlas,v,p,yaw,cam){
  const dir=MB04Art.direction(yaw,cam,p);
  return atlas.frames[MB04Art.frameId(atlas.setId,v.state,dir,v.index)]||atlas.frames[MB04Art.frameId(atlas.setId,v.state,0,v.index)]||MB04Art.select(atlas,{state:v.state,yaw,position:p,camera:cam});
 }
 function draw(atlas,t,id,p,yaw,cam,options){
  const v=present(t,id,p,yaw,options,!!atlas.frames[atlas.setId+':special:0:0']);
  return {f:selectFrame(atlas,v,p,yaw,cam),tint:v.tint,p:v.p};
 }
 return {begin,pose,draw,present,selectFrame,legacyAge:id=>Math.max(0,(MC08.time()-(legacyHits.get(id)??-Infinity))*100)};
})();
