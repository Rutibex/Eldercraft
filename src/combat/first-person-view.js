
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
   const shield=shieldDefinition(),weapon=ArsenalByAlias[alias];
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
     if(pose.visible&&ITExpansion.drawHeld(ctx,w,h,pose,item)){if(weapon?.ammoId&&(pose.state==='draw'||pose.state==='hold'||!MC12.count(weapon)))MC12.meter(ctx,w,h,pose,MC12.count(weapon));}
     else if(pose.visible&&/^mi03_90[1-4]$/.test(alias)){LVServices.drawWeapon(ctx,w,h,pose,alias,weapon);if(weapon?.ammoId&&(pose.state==='draw'||pose.state==='hold'||!MC12.count(weapon)))MC12.meter(ctx,w,h,pose,MC12.count(weapon));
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
     if(!mi18DrawHeld(ctx,w,h)&&pose.visible&&shield){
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
