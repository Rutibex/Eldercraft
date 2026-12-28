
// MC05. Pure clip sampling and a transient view model. No damage or input writes.
const MC05=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>x*x*(3-2*x);
 const approach=(a,b,step)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),step);
 const clips={
   windup:[[0,0],[.18,1],[.65,2]],
   follow:[[0,3],[.22,4],[.55,5],[.89,6]],
   draw:[[0,1],[.46,2],[1,3]],
   release:[[0,4],[.21,5],[.61,6]],
   wand:[[0,0],[.2,1],[.4,2],[.6,3],[.8,4]]
 };
 function frame(name,t){
   const keys=clips[name];
   for(let i=keys.length-1;i>=0;i--)if(t>=keys[i][0])return keys[i][1];
   return keys[0][1];
 }
 // Contact comes from the simulation's impact timestamp. A pending swing
 // cannot show its contact frame before the simulation has resolved it.
 function sample(now,a,draw,pending){
   if(draw){
     const p=clamp((now-draw.started)/draw.drawMs);
     return {state:p===1?'hold':'draw',frame:frame('draw',p),p};
   }
   if(!a||now<a.started)return null;
   const p=clamp((now-a.started)/a.duration);
   if(p===1&&!pending)return null;
   if(a.bow)return {state:'release',frame:frame('release',p),p};
   if(a.cast)return {state:'cast',frame:0,p};
   if(a.wand)return {state:'wand',frame:frame('wand',p),p};
   const impact=a.impact??a.started;
   if(now<impact||pending){
     const wind=clamp((now-a.started)/Math.max(1,impact-a.started));
     return {state:'windup',frame:frame('windup',wind),p:wind,preparing:!!a.preparing,prepared:a.prepared??0};
   }
   const follow=clamp((now-impact)/Math.max(1,a.started+a.duration-impact));
   return {state:follow<.22?'contact':'recover',frame:frame('follow',follow),p:follow};
 }
 function create(){
   let last=null,identity,raise=0,guard=0,parry=0,phase=0,speed=0,prev,turn=0;
   function reset(){
     last=null;identity=null;raise=guard=parry=phase=speed=turn=0;prev=null;
   }
   function update(now,v){
     if(last!==null&&now<last)reset();
     const dt=last===null?0:Math.min(100,now-last);
     last=now;
     if(identity!==v.identity){
       identity=v.identity;raise=guard=parry=turn=speed=0;prev=null;
     }
     const action=v.ready?sample(now,v.action,v.draw,v.pending):null;
     raise=action?1:approach(raise,v.ready?1:0,dt/(v.ready?210:165));
     guard=approach(guard,v.ready&&v.block?1:0,dt/155);
     parry=action?0:approach(parry,v.ready&&v.parry?1:0,dt/115);
     if(prev&&dt>0){
       const distance=Math.hypot(v.x-prev.x,v.z-prev.z);
       const moving=distance<1.5?clamp(distance*1000/dt/4):0;
       speed=approach(speed,moving,dt/140);
       if(distance<1.5)phase=(phase+distance*2.9)%(Math.PI*2);
       const delta=v.yaw-prev.yaw;
       const target=Math.max(-2,Math.min(2,Math.atan2(Math.sin(delta),Math.cos(delta))*650/dt));
       turn+=(target-turn)*(1-Math.exp(-dt/85));
     }
     prev={x:v.x,z:v.z,yaw:v.yaw};
     const state=action?.state??(!v.ready?(raise?'sheathe':'hidden'):
       raise<1?'equip':parry>.05?'parry':guard>.05?'guard':speed>.12?(v.running?'run':'walk'):'idle');
     const bob=speed*(v.running?4.2:2.6), settle=action?.state==='hold'?.12:action?.state==='contact'?0:1;
     const sway=settle*(Math.sin(phase)*bob+turn);
     const lift=settle*(1.2+Math.sin(now*.0026)*.9+bob*Math.abs(Math.sin(phase)));
     const drop=(1-ease(raise))*102;
     const p=action?.p??0;
     const recoil=state==='release'?Math.sin(p*Math.PI)*4:state==='cast'?Math.sin(p*Math.PI)*16:0;
     return {state,parry: ease(parry),visible:raise>0,frame:action?.frame??0,p,preparing:!!action?.preparing,prepared:action?.prepared??0,
       x:Math.round(sway-24*ease(parry)),y:Math.round(drop+lift+recoil),
       shield:Math.round(4*ease(guard)),sx:Math.round(-sway*.55),sy:Math.round(drop+lift*.75)};
   }
   return {reset,update};
 }
 function usable(im,frames){
   return !!im&&im.complete!==false&&im.naturalWidth>=160*frames&&im.naturalHeight>=100;
 }
 function sheet(ctx,im,w,h,pose,left=false){
   const index=left?pose.shield:pose.frame;
   if(!usable(im,index+1))return false;
   // Pixel-snapped hand offsets. Keep the outer wrist inside the frame.
   const scale=Math.min(w/160,h*(left?.0063:.00765)),width=Math.round(160*scale),height=Math.round(100*scale);
   const dx=Math.round((left?pose.sx:pose.x)*scale),dy=Math.round((left?pose.sy:pose.y)*scale);
   const centered=!left&&pose.centered;
   const x=(left?0:centered?Math.round((w-width)/2):w-width)+dx;
   const y=h-height+dy;
   ctx.drawImage(im,index*160,0,160,100,x,y,width,height);
   // Extend just the edge pixels of the sleeve for inward motion.
   if(!centered&&((left&&dx>0)||(!left&&dx<0))){
     const offset=left?0:159;
     ctx.drawImage(im,index*160+offset,0,1,100,left?0:w+dx,y,Math.abs(dx),height);
   }
   return true;
 }
 function fist(ctx,w,h,pose){
   const reach=pose.state==='contact'?1:pose.state==='recover'?1-ease(pose.p):0;
   const scale=Math.min(w/160,h/100);
   ctx.save();
   ctx.translate(Math.round(w-(36+reach*38-pose.x)*scale),Math.round(h-(18+reach*34-pose.y)*scale));
   ctx.scale(scale,scale);
   for(const [color,rects] of [
     ['#201923',[[-8,-8,18,17],[6,-5,7,16],[-5,5,21,9],[1,12,22,9],[7,19,22,9],[13,26,22,9],[19,33,22,9],[25,40,22,18]]],
     ['#643e32',[[-7,-7,16,14],[7,-4,5,14],[-4,6,19,7],[2,12,20,8],[8,19,20,8],[14,26,20,8],[20,33,20,8],[26,40,20,17]]],
     ['#bc8050',[[-6,-6,13,6],[-6,1,10,4],[5,-2,5,6],[-2,7,14,3]]],
     ['#ebbc7e',[[-6,-6,3,2],[-2,-6,3,2],[2,-6,3,2],[6,-3,3,2]]],
     ['#32232a',[[-3,-4,1,4],[1,-4,1,4],[5,-4,1,4],[-4,8,17,2],[0,11,14,2]]]
   ]){ctx.fillStyle=color;for(const r of rects)ctx.fillRect(...r)}
   ctx.restore();
 }
 return Object.freeze({create,sample,sheet,usable,fist});
})();
