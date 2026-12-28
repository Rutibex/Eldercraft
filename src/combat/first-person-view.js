// WA01: visual-only attack tracks for the complete expanded catalogue.
// Cached grip-local projections retain each original native weapon model.
// No new damage, reach, projectile behavior, ammo or equipment data.
const ArmamentView=(()=>{
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>clamp(n)**2*(3-2*clamp(n));
 function profile(item,w){
  if(!item||!w||w.family!=='weapon')return null;
  const id=item.templateId,master=globalThis.MaxxiaEquipment?.definitions[id]?.master,name=w.displayName??'',two=twoHandTemplate(CAT.templates[id]);
  if(w.skillFamily==='Archery')return {family:master==='W20'||/crossbow/i.test(name)?'crossbow':'bow',two,master};
  if(w.skillFamily==='Guns'||w.skillFamily==='Energy Weapons')return {family:'ranged',two,master};
  if(w.skillFamily==='Throwing')return {family:'throw',two,master};
  let family=({Spear:master==='W19'||/polearm|halberd|glaive/i.test(name)?'pole':'spear','Short Blade':'knife','Long Blade':two?'great':'sword',Axe:two?'greataxe':'axe','Hand-to-Hand':'fist','Blunt Weapon':master==='W03'||/staff/i.test(name)?'staff':two?'hammer':'mace'})[w.skillFamily];
  if(master==='W05')family='flail';if(master==='W02'&&!two)family='curve';
  return family?{family,two,master}:null
 }
 function sample(p,v,variant=0){
  const f=p.family,t=v.p??0,draw=v.state==='draw'?ease(t):v.state==='hold'?1:0,release=v.state==='release'?t:null;
  if(f==='ranged'||f==='crossbow'||f==='throw'){
   let x=p.two?199:254,y=p.two?137:147,a=f==='throw'?-28:-26,depth=1,show=true;
   if(draw){x-=draw*(f==='throw'? -25:23);y-=draw*(f==='throw'? -10:20);a+=draw*(f==='throw'?45:11)}
   if(release!==null){
    const pulse=Math.sin(Math.PI*clamp(release)*.92)*Math.exp(-release*2);
    if(f==='throw'){x=254-82*ease(Math.min(1,release*4));y=148-44*ease(Math.min(1,release*4));a=-28-80*ease(Math.min(1,release*4));show=release<.16||release>.78;if(release>.45){const q=ease((release-.45)/.55);x+=(254-x)*q;y+=(147-y)*q;a+=(-28-a)*q}}
    else{x-=18*(1-release);y-=15*(1-release);y+=18*pulse;a-=32*pulse;depth=1+.13*pulse}
   }
   return {x:x+(v.x??0),y:y+(v.y??0)*1.5,angle:a*Math.PI/180,depth,show}
  }
  return {...MC06.pose({family:f,two:p.two},v,variant),show:true}
 }
 function paintHand(g,x,y,side,angle,glove,front=true){
  // Faceted, chunky sleeves rooted at the screen edge. Hands sit on the
  // same pivot as the actual weapon mesh; never paint an extra weapon hand.
  const root=[side>0?315:24,200],dx=root[0]-x,dy=root[1]-y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
  const cloth=glove?['#242c33','#525d61','#85928e']:['#30231a','#72523a','#9c7950'],skin=glove?['#28343b','#667879','#a4b0a8']:['#573723','#ba8359','#e6b783'];
  const poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill()};
  const a=(r,n)=>[x+dx*r+nx*n,y+dy*r+ny*n];
  if(!front){
   poly([a(0,-9),a(0,9),a(1,25),a(1,-25)],cloth[0]);
   poly([a(.03,-7),a(.03,7),a(1,22),a(1,-22)],cloth[1]);
   poly([a(.08,-7),a(.08,-3),a(1,-10),a(1,-22)],cloth[2]);
   poly([a(.13,-11),a(.13,11),a(.27,13),a(.27,-13)],cloth[0]);return
  }
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);g.fillStyle=skin[0];g.fillRect(-10,-8,20,16);g.fillStyle=skin[1];g.fillRect(-9,-7,17,13);g.fillStyle=skin[2];g.fillRect(-8,-7,14,3);for(let i=-5;i<=5;i+=4){g.fillStyle=skin[0];g.fillRect(i,-4,1,8)}g.fillStyle=skin[1];g.fillRect(-11,-1,5,8);g.restore()
 }
 function draw(c,w,h,v,item,weapon,variant){
  if(!item||!weapon||!(/^(MX-IT|MX-LV-)/.test(item.templateId)))return false;
  const p=profile(item,weapon);if(!p)return false;
  if(p.family==='bow'){
   BowArt.draw(c,w,h,{x:0,y:0,...v},/great|war|long/i.test(weapon.displayName)?'mi03_130':'mi03_129',MC12.count(weapon),item.materialId);return true
  }
  const art=globalThis.MaxxiaEquipment?.heldGripPreview(item);if(!art)return false;
  const q=sample(p,v,variant),scale=Math.min(w/320,h/180);
  const sizes={spear:225,pole:218,staff:180,great:158,greataxe:145,hammer:132,flail:126,sword:125,curve:125,knife:75,axe:110,mace:115,fist:56,throw:68,ranged:p.two?128:88,crossbow:140};
  const ratio=(sizes[p.family]??110)/240,dep=q.depth??1;
  c.save();c.translate(Math.round((w-320*scale)/2),h-Math.round(180*scale));c.scale(scale,scale);c.imageSmoothingEnabled=false;
  // A second hand holds the shaft closer to the body for long melee weapons,
  // or supports the front of a ranged model. The visual is deliberately approximate.
  const along=['ranged','crossbow'].includes(p.family)?25:['spear','pole','staff'].includes(p.family)?-34:-13;
  const sx=q.x+Math.sin(q.angle)*along*dep,sy=q.y-Math.cos(q.angle)*along*dep;
  const gloveR=!!materialItem('hands'),gloveL=!!materialItem('handLeft');
  const meleeTwo=p.two&&!['ranged','crossbow','throw'].includes(p.family);
  const right=meleeTwo?[sx,sy]:[q.x,q.y],left=meleeTwo?[q.x,q.y]:[sx,sy];
  if(p.two)paintHand(c,...left,-1,q.angle,gloveL,false);
  paintHand(c,...right,1,q.angle,gloveR,false);
  if(q.show){c.save();c.translate(q.x,q.y);c.rotate(q.angle);c.scale(ratio,ratio*dep);c.drawImage(art.canvas,-art.x,-art.y);c.restore()}
  if(p.two)paintHand(c,...left,-1,q.angle,gloveL,true);
  paintHand(c,...right,1,q.angle,gloveR,true);
  c.restore();return true
 }
 return Object.freeze({profile,sample,draw})
})();


// MC05 adapter. Sprite references stay in the existing residency manager.
const firstPersonView=(()=>{
 const motion=MC05.create();
 const starter={sword:'mi03_118',knife:'mi03_113',staff:'mi03_115'};
 let owner=null,area=null;
 function reset(){motion.reset();owner=null;area=null}
 function mainImage(alias,wand){
   if(wand)return MaxxiaResources.image(MI06WandFP);
   const base=starter[alias]??alias;
   const key=materialSlotVisual('weapon','fp');
   const path=key==='fp'?null:uiArt[key]||MI05FPUrls[key];
   if(path){
     const im=MaxxiaResources.image(path);
     if(MC05.usable(im,7))return im;
   }
   if(ArsenalFPUrls[base])return arsenalImage(base);
   return null;
 }
 function render(ctx,w,h,now){
   if(owner!==s||area!==s.loc){motion.reset();owner=s;area=s.loc}
   const item=materialItem('weapon'),alias=s.equipped,wand=mi06Wand(item);
   const shield=offhandReserved()?null:shieldDefinition(),weapon=ArsenalByAlias[alias];
   const guarding=MC02.guard()&&s.ready&&now>=hitUntil&&!arsenalPending&&!arsenalDraw;
   const action=Field.windup(now)||(wand&&now<wandFlashUntil?
     {wand:true,started:wandFlashUntil-450,duration:450}:
     arsenalAnimation?.alias===alias?arsenalAnimation:null);
   const pose=motion.update(now,{
     identity:(item?.uid??'empty')+'|'+(slotUID('offhand')??'empty'),
     ready:s.ready,action,draw:arsenalDraw,pending:!!arsenalPending||Field.holding,
     block:!!shield&&shieldRaised(),parry:typeof MC07!=='undefined'?MC07.canParry():guarding&&!shield&&!wand&&!weapon?.ammoId&&
       !!weapon&&item?.currentCondition>0&&s.fatigue>=.65,
     x:s.x,z:s.y,yaw:s.a,running:keys.has('ShiftLeft')||keys.has('ShiftRight')
   });
   if(typeof MC13!=='undefined'&&MC13.casting()&&!guarding&&!arsenalDraw&&!arsenalPending&&(!action||action.cast||now>=action.started+action.duration))pose.visible=false;
   pose.centered=weapon?.hands===2||alias==="staff";
   const reaction=typeof MC07==='undefined'?null:MC07.reaction(now);
   if(typeof MC10!=='undefined')MC10.hands(pose,now);
   if(reaction)MC07.pose(pose,reaction);
   ctx.save();
   try{
     ctx.imageSmoothingEnabled=false;
     if(pose.visible&&ArmamentView.draw(ctx,w,h,pose,item,weapon,action?.variant??0)){
       if(weapon?.ammoId&&(pose.state==='draw'||pose.state==='hold'||!MC12.count(weapon)))MC12.meter(ctx,w,h,pose,MC12.count(weapon));
     }else if(pose.visible&&weapon?.ammoId&&typeof BowArt!=='undefined'){
       const ammo=MC12.count(weapon);
       BowArt.draw(ctx,w,h,pose,alias,ammo,item?.materialId);
       if(pose.state==='draw'||pose.state==='hold'||!ammo)MC12.meter(ctx,w,h,pose,ammo);
     }else if(pose.visible){
       const model=typeof MC06==='undefined'?null:MC06.models[item?alias:'unarmed'];
       if(model&&typeof MC10!=='undefined'&&!settings.reducedFX)MC10.arc(ctx,w,h,model,pose,action?.variant??0);
       const gloves=materialItem('hands');
       if(!model||!MeleeArt.draw(ctx,w,h,model,pose,action?.variant??0,{
         material:item?.materialId,gloves:gloves?MI.alias(CAT,gloves):null,gloveMaterial:gloves?.materialId
       })){
         const im=mainImage(alias,wand);
         if(!MC05.sheet(ctx,im,w,h,pose))MC05.fist(ctx,w,h,pose);
       }
     }
     if(!offhandReserved()&&!mi18DrawHeld(ctx,w,h)&&pose.visible&&shield){
       const key='mi04_'+shield.referenceId;
       const base=shieldImage(key);
       const im=materialFP('offhand',base);
       if(typeof MC07!=="undefined"&&shield.referenceId===109)MC07.wrist(ctx,w,h,pose);
       MC05.sheet(ctx,MC05.usable(im,5)?im:base,w,h,pose,true);
     }
   if(reaction)MC07.paint(ctx,w,h,reaction);
   }finally{ctx.restore()}
   return pose;
 }
 return Object.freeze({render,reset});
})();
