
// MC07. Guard timing uses the same monotonic clock as attack recovery.
// No references to inventory instances survive a transaction.
const MC07=(()=>{
 const perfectMs=150,timedMs=300,breakMs=950;
 let held=false,opened=-Infinity,nextRaise=0,brokenUntil=0,rearm=false,feedback=null;
 const names={perfect:'PERFECT PARRY',timed:'TIMED BLOCK',block:'BLOCK',parry:'PARRY',
   deflect:'TIMED PARRY',break:'GUARD BROKEN',shatter:'EQUIPMENT BROKEN',bash:'SHIELD BASH',
   exposed:'GUARD OPEN',rear:'OUTFLANKED',guardCrush:'ENEMY GUARD BROKEN'};
 function reset(){
   held=false;opened=-Infinity;nextRaise=brokenUntil=0;rearm=false;feedback=null;
 }
 function release(){
   held=false;opened=-Infinity;rearm=false;
 }
 function locked(now=performance.now()){return now<brokenUntil||rearm}
 function ready(now=performance.now()){
   return !!s&&s.ready&&s.hp>0&&!arsenalPending&&!arsenalDraw&&now>=hitUntil&&
    !locked(now)&&!mi20ActiveKind()&&!MB04Player.modifiers(s).stunned;
 }
 function edge(down,now=performance.now()){
   if(!down){release();return}
   if(held)return;
   held=true;
   if(ready(now)&&now>=nextRaise){opened=now;nextRaise=now+480}
 }
 function weapon(){
   const off=materialWeapon('offhand'),slot=off?'offhand':'weapon',item=materialItem(slot);
   if(!item||!(item.currentCondition>0))return null;
   const alias=MI.alias(CAT,item),def=off||ArsenalByAlias[alias];
   if(def?.ammoId||(!MC06.models[alias]&&!ArmamentView.profile(item,def)))return null;
   return {uid:item.uid,family:def?.skillFamily??MC04.legacy(alias)};
 }
 function canParry(){
   return MC02.guard()&&ready()&&!shieldDefinition()&&!!weapon();
 }
 function plan({raw,region,angle,shield,condition=1,weaponSkill=null,melee=true,
                fatigue,age,active,costScale=1}){
   const none={kind:null,cost:0,reduction:0,shield:false,parry:false};
   if(!active||raw<=0||(!shield&&(weaponSkill===null||!melee)))return none;
   if(angle>(shield?.blockArc??.8))return {...none,kind:'rear'};
   const timed=age>=0&&age<=timedMs,perfect=melee&&timed&&age<=perfectMs;
   if(shield&&!timed&&!shield.coverage.includes(region))return {...none,kind:'exposed'};
   const base=shield?.blockFatigue??.65;
   const pressure=Math.max(0,raw-3)*(shield?.shieldRating>=15?.12:.19);
   const cost=Math.max(.1,Math.round((base+pressure)*(perfect?.5:timed?.75:1)*costScale*100)/100);
   if(fatigue+1e-6<cost)return {...none,kind:'break',cost:fatigue,shield:!!shield,parry:!shield};
   const normal=shield?shield.blockPercent/100*(.5+.5*condition):MC04.tuning(weaponSkill).parry;
   const reduction=perfect?1:timed?Math.min(.95,normal+(1-normal)*.6):normal;
   return {kind:perfect?'perfect':shield?(timed?'timed':'block'):(timed?'deflect':'parry'),
     cost,reduction,shield:!!shield,parry:!shield};
 }
 function resolve(raw,region,angle,d,item,melee){
   const now=performance.now(),shield=d&&item?.currentCondition>0?d:null;
   const w=d?null:weapon();
   const result=plan({raw,region,angle,shield,melee,weaponSkill:w?mi15Skill(w.family):null,
     condition:shield?item.currentCondition/item.maxCondition:0,fatigue:s.fatigue,age:now-opened,costScale:1-LVPerks.cap('block.cost',.65),
     active:MC02.guard()&&ready(now)&&(!shield||Traits.roll(65+Traits.get("Agility")*.55))});
   return {...result,uid:shield?item.uid:w?.uid,family:w?.family};
 }
 function show(kind,shield,source,region,now=performance.now()){
   feedback={kind,shield,at:now};
   const bash=kind==='bash'||kind==='guardCrush';
   MC01.publish('defense',{source:bash?'player':source,target:bash?source:'player',region,
     outcome:kind,kind:shield?'shield':'weapon',blocked:['block','parry','perfect','timed','deflect'].includes(kind)});
   if(!['exposed','rear'].includes(kind))cue(kind==='perfect'?'perfect':kind==='break'||kind==='shatter'?'guardBreak':bash?'bash':shield?'block':'parry');
 }
 function commit(result,source,region,now=performance.now()){
   if(!result.kind)return;
   opened=-Infinity;
   s.fatigue=hpDisplay(Math.max(0,s.fatigue-result.cost));
   const shattered=(result.parry||result.shield)&&s.inventoryState.instances[result.uid]?.currentCondition===0;
   if(result.kind==='break'||shattered){
     brokenUntil=now+breakMs;rearm=true;
     hitUntil=Math.max(hitUntil,brokenUntil);
   }
   if(result.kind==='perfect'){
     if(source==='rat')enemyCooldown+=700;
     else if(source?.startsWith('reagent:'))mi11EnemyCooldown+=700;
   }
   show(shattered?'shatter':result.kind,result.shield,source,region,now);
 }
 function bash(){
   const d=shieldDefinition();
   if(!d){note('Release guard to attack.');return}
   if(!ready()||!shieldRaised())return;
   const cost=hpDisplay((1+d.blockFatigue)*(1-LVPerks.cap('block.cost',.65)));
   if(s.fatigue<cost){note('Too exhausted to bash.');return}
   const uid=slotUID('offhand'),x=s.inventoryState.instances[uid];
   const contact=MC03.pick(1.35,'dagger'),id=contact?.id;
   if(id){
     const tx=MI.transact(CAT,s.inventoryState,{type:'shieldBash',uid,expectedRevision:s.inventoryState.revision});
     if(!tx.ok){note(tx.error);return}
     s.inventoryState=tx.state;
   }
   mi12BreakVeil();opened=-Infinity;
   const now=performance.now();hitUntil=arsenalReadyAt=now+650;
   s.fatigue=hpDisplay(s.fatigue-cost);
   MC01.run(MC01.begin('bash',uid),()=>{
     MC01.aim?.(contact);let crush=false;
     const force=Math.max(1,Math.round((d.shieldRating>=15?2:1)*(1+LVPerks.cap('bash',2))));
     if(contact?.group==='beast'){
       crush=Wilds.actors.has(id)?Wilds.disrupt(id):MB05.combat()?.disrupt(id,true)??false;
       MB03.damage(id,force,'physical',x.materialId);
     }else if(contact?.group==='rat'){
       MC08.cancel(id);enemyCooldown=Math.max(enemyCooldown,now+850);
       strikeCrawler(force,'Athletics');
     }else if(contact?.group==='reagent'){
       MC08.cancel(id);mi11EnemyCooldown=Math.max(mi11EnemyCooldown,now+850);
       mi11Strike(MI11BySource[id],force,'Athletics');
     }else MC01.publish('result',{source:'player',damage:0,outcome:contact?.blocked?'blocked':'miss'});
     if(contact?.group==='beast')mark('Athletics');
     show(crush?'guardCrush':'bash',true,id,null,now);
     if(id&&s.inventoryState.instances[uid]?.currentCondition===0){
       brokenUntil=now+breakMs;hitUntil=brokenUntil;rearm=true;
       show('shatter',true,'player',null,now);
     }
   });
   updateHUD();checkpoint();
 }
 function reaction(now,fx=feedback){
   if(!fx)return null;
   const t=now-fx.at,k=fx.kind,broken=k==='break'||k==='shatter',bash=k==='bash'||k==='guardCrush';
   const duration=broken?breakMs:bash?550:620;
   if(t<0||t>=duration)return null;
   const p=t/duration;
   const kick=broken?Math.sin(Math.min(1,p*1.6)*Math.PI/2):
     Math.sin(Math.min(1,p*(bash?1.3:2.6))*Math.PI);
   return {kind:k,shield:fx.shield,label:names[k],broken,bash,kick,p,
     tint:broken?'#ff8060':k==='perfect'?'#a8fafa':'#ffdf93'};
 }
 function pose(view,fx){
   if(!fx||['rear','exposed'].includes(fx.kind))return;
   if(fx.shield){
     if(fx.bash||!fx.broken&&fx.p<.25)view.shield=Math.max(view.shield,4);
     view.sx+=Math.round(fx.kick*(fx.bash?47:fx.broken?-22:10));
     view.sy+=Math.round(fx.kick*(fx.bash?4:fx.broken?34:14));
   }else{
     view.x+=Math.round(fx.kick*10);view.y+=Math.round(fx.kick*(fx.broken?29:10));
   }
 }
 function wrist(ctx,w,h,v){
   if(v.shield<3)return;
   const scale=Math.min(w/160,h*.0063);
   ctx.save();
   ctx.translate(Math.round(v.sx*scale),h-Math.round(100*scale)+Math.round(v.sy*scale));
   ctx.scale(scale,scale);
   for(let i=0;i<33;i++){
     const x=Math.round(43-i*.48);
     ctx.fillStyle='#241b1c';ctx.fillRect(x-9,40+i,19,1);
     ctx.fillStyle=i<20?'#503126':'#76513a';ctx.fillRect(x-7,40+i,15,1);
     ctx.fillStyle=i<20?'#7e5132':'#aa764a';ctx.fillRect(x+4,40+i,3,1);
   }
   ctx.restore();
 }
 function paint(ctx,w,h,fx){
   if(!fx)return;
   ctx.save();
   ctx.globalAlpha=Math.min(1,(1-fx.p)*5);
   const size=Math.max(10,Math.round(h/35)),x=Math.round(w/2),y=Math.round(h*.39);
   ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#100f19dc';const span=Math.ceil((fx.label.length*.32+.6)*size);ctx.fillRect(x-span,y-size,span*2,2*size);ctx.fillText(fx.label,x+1,y+1);ctx.fillStyle=fx.tint;ctx.fillText(fx.label,x,y);
   if(fx.broken)ctx.fillRect(x-3*size,y+size,Math.round(size*6*(1-fx.p)),2);
   ctx.restore();
 }
 return Object.freeze({reset,release,locked,ready,edge,weapon,canParry,plan,resolve,commit,bash,reaction,pose,wrist,paint});
})();
