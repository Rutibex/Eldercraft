// Only the avatar uses these restrictions. NPC motors and developer flights are unchanged.
let exertionState;
function exertion(){
 if(exertionState?.owner!==s)exertionState={owner:s,delay:0,moving:false,running:false,winded:false,hud:0,last:s.fatigue};
 return exertionState;
}
function strengthNow(){
 const str=Traits.get('Strength')+mi12Strength();
 const pack=encumbranceFactor();
 return {...MaxxiaEffort.capacity(str,s.fatigue,pack),str,pack};
}
function strain(t,drag){return MaxxiaEffort.effort(t.kg,drag?t.drag:t.lift)}
function spendPhysical(n){
 const e=exertion();
 s.fatigue=Math.max(0,s.fatigue-Traits.cost(n));
 e.delay=1.5;
}
function actionAllowed(cost){
 if(s.fatigue>=cost)return true;
 note('Too tired · need '+cost.toFixed(2)+' fatigue. Rest or catch your breath.');
 return false;
}
function tryThrow(){
 if(grip.drag)return throwGrip();
 const cost=MaxxiaEffort.actionCost('throw',strain(grip.stats,false));
 if(!actionAllowed(cost))return;
 spendPhysical(cost);throwGrip();
}
function physicalInput(run,jump,crouched){
 const e=exertion(),{pack}=strengthNow();
 const ratio=grip?strain(grip.stats,grip.drag):0;
 const limits=MaxxiaEffort.gait(s.fatigue,pack,ratio,!!grip?.drag,!!grip);
 if(!run)e.winded=false;
 
 if(!jump)e.blockJump=false;
 if(jump&&!limits.jump&&!e.jumpHeld){e.blockJump=true;note('Cannot jump · heavily loaded.')}
 e.jumpHeld=jump;
 const flying=mi12Active(12)>0
 const levitate=flying?Traits.pace()*(crouched?-1.4:jump?1.6:0):null
 return RH.applyInput({...limits,levitate,pace:limits.pace*Traits.pace(),run:run&&limits.run&&!e.winded&&!crouched,jump:!flying&&jump&&limits.jump&&!e.blockJump},run,jump,crouched);
}
function physicalMotion(input,distance,jumped,dt){RH.motion(input,dt);
 const e=exertion();
 e.moving=distance>.0001;
 e.running=e.moving&&input.run;
 if(jumped)spendPhysical(input.jumpCost*(1-LVPerks.cap('jump.cost',.75)));
 if(e.running)spendPhysical((.63+.45*(1-input.pace))*dt*(1-LVPerks.cap('run.cost',.75)));
}
function tickExertion(dt,time){
 const e=exertion();
 if(s.fatigue<e.last)e.delay=1.5;
 if(grip&&grip.world===motionWorld){
  const b=motionWorld.bodies.get(grip.key);
  if(b&&b.id===grip.id){
   const t=grip.stats=handlingStats(b),ratio=strain(t,grip.drag);
   const pulling=Math.hypot(b.v[0],b.v[2])>.06;
   grip.cost=MaxxiaEffort.rate(ratio,grip.drag,e.moving,pulling);
   spendPhysical(dt*grip.cost);
   if(s.fatigue<=0||!(grip.drag?t.canDrag:t.canLift)){
    letGo();note('Grip lost · rest before trying again.');
   }
  }
 }else if(s.hp>0&&s.fatigue<12){
  const recovery=(2+Traits.get('Endurance')*.12)*(e.running?.22:e.moving?.7:1)*(1+LVPerks.cap('recover',1.5)+LVPerks.armorRecovery(s))
  s.fatigue=Math.min(12,s.fatigue+dt*recovery*12/Traits.max())
  e.delay=0
 }
 e.last=s.fatigue;
 e.hud-=dt;
 if(e.hud<=0){
  e.hud=.1;
  const bar=hud.querySelector('.vital[aria-label^="Fatigue"]');
  if(bar){
   bar.title='Fatigue '+Traits.display()+' / '+Traits.max();
   bar.setAttribute('aria-label','Fatigue '+Traits.display()+' of '+Traits.max());
   bar.querySelector('b').style.width=(100*s.fatigue/12)+'%';
  }
 }
}
function conditionRows(){
 const a=strengthNow();
 return '<dt>Strength</dt><dd>'+a.str+'</dd><dt>Current lift</dt><dd>'+massLabel(a.lift)+'</dd><dt>Pack</dt><dd>'+massLabel(invWeight('bag')/1000)+'</dd><dt>Walking pace</dt><dd>'+Math.round(100*a.pace)+'%</dd>';
}
function staminaReadout(){
 const e=exertion();
 const activity=grip?'-'+(grip.cost||0).toFixed(2)+'/s':e.running?'Running':e.delay>0?'Catching breath':s.fatigue>=12?'Rested':e.moving?'Walking':'At rest';
 return 'Fatigue  '+Traits.display()+' / '+Traits.max()+'   ·   '+activity;
}
