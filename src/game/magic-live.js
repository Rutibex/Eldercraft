// Player adapter. Serialized effects use actor IDs, never live object references.
const MS=(()=>{
 const C=MagicCore,library=new Map(),legacy=new Map()
 for(const [name,cost,skill] of [['Spark',3,'Destruction'],['Mend',4,'Restoration'],['Still Step',2,'Illusion'],...MaxxiaArcana.spells.map(x=>[x.name,x.cost,x.skill])])legacy.set(name,{cost,difficulty:cost,rows:[{def:{school:skill}}]})
 const row=(effect,power,duration=0,shape='self',rest={})=>({effect,power,duration,shape,...rest})
 function learn(name,mode,cost,fx,description,...rows){
  const id=name.toLowerCase().replaceAll(' ','-')
  library.set(name,{...C.compile({id,name,mode,cost,rows}),description,fx})
 }
 learn('Cinder Fan','continuous',4,'fire','Scorch visible enemies in a 7 m cone for 10 damage/s.',row('III.014',10,0,'cone',{angle:64,range:7}))
 learn('Storm Thread','continuous',5,'beam','Strike enemies along a 15 m beam for 15 shock/s.',row('III.015',15,0,'beam',{width:.5,range:15}))
 learn('Rime Burst','single',6,'frost','Strike visible enemies within 5 m for 8 frost.',row('III.016',8,0,'burst',{radius:5}))
 learn('Forked Sky','single',7,'shock','Arc to up to four enemies within 4 m of each other.',row('III.015',6,0,'chain',{range:12,radius:4}))
 learn('Ember Lance','charged',5,'fire','Hold for up to 1.4 s. Release for 9–18 fire, costing 5–10.',row('III.014',9,0,'projectile',{range:18,width:.55}))
 learn('Mercy','continuous',3,'heal','Restore 5 Health per second.',row('III.075',5))
 learn('Second Wind','single',3,'stamina','Recover 35 Fatigue.',row('III.077',35))
 learn('Ivory Skin','single',4,'ward','Reduce physical harm by 25% for 20 seconds.',row('III.003',25,20))
 learn('Fleet Step','single',5,'ward','Fortify Speed by 30 for 20 seconds.',row('III.079',30,20,'self',{parameter:'Speed'}))
 learn('Hush','sustained',1,'veil','Toggle silent movement. Cast again to stop.',row('core.muffle',1))
 learn('Candlelight','single',3,'ward','Cast a pale magical light around you for one minute.',row('III.041',12,60))
 learn('Borrowed Breath','continuous',4,'beam','Transfer up to 10 Health/s from one enemy within 8 m.',row('III.086',10,0,'beam',{range:8,limit:1}))
 learn('Sentinel','continuous',3,'ward','Hold a ward that absorbs 3 points per incoming blow.',row('core.ward',3))
 learn('Guardian Seal','reactive',4,'ward','Arm a bound shield. On the next hit, reduce physical harm by 40% for 8 s.',row('III.130',40,8))
 learn('Circle of Renewal','ritual',9,'Mend','Hold for 2 seconds to heal 12 and restore 45 Fatigue.',row('III.075',12),row('III.077',45))
 function baseSpell(name){
  if(!legacy.has(name))return
  const effect=Object.keys(Craft.field).find(k=>Craft.field[k].name===name)
  const r=effect?row(effect,1,0,'self',{range:10,parameter:name}):name==='Spark'?row('III.015',5,0,'projectile',{range:12,width:.4}):name==='Mend'?row('III.075',5):row('core.muffle',1,15)
  return C.compile({id:'starter.'+[...legacy.keys()].indexOf(name),name,cost:legacy.get(name).cost,rows:[r]})
 }
 let owner,engine,credit=new Map()
 const names=[...library.keys()]
 const value=(key,w=s)=>C.value(w?.magic01?.active??[],key,'player')+EN.bonus(key,{},w)
 function validate(w){
  if(w.magic01===undefined)return
  if(!w.magic01||typeof w.magic01!=='object')throw Error('Invalid magic record')
  const {active,version}=w.magic01
  if(version!==1||!Array.isArray(active)||active.length>512)throw Error('Invalid magic state')
  Pact.validate(w)
  for(const e of active){
   const d=C.effects[e?.effect]
   if(!d||e.target!=='player'&&(!['damage','absorb','restore','status'].includes(d.op)||typeof e.target!=='string'||e.target.length>160)||typeof e.source!=='string'||e.source.length>160||typeof e.key!=='string'||e.key!==d.key&&!e.key.startsWith(d.key+'/')&&!['reserve.magicka','reserve.fatigue'].includes(e.key)||!Number.isFinite(e.amount)||e.amount<0||e.amount>1e6||!Number.isFinite(e.left)||e.left<0||e.left>86400||!['add','strongest','refresh','replace'].includes(e.stack))throw Error('Invalid active magic')
  }
 }
 function player(){
  const m=MB04Player.modifiers(s)
  return {id:'player',team:'party',pos:[s.x,cameraY(),s.y],magicka:s.sp,skills:Pact.skills(),will:Traits.get('Willpower'),luck:Traits.get('Luck'),stamina:s.fatigue/12,alive:s.hp>0,silenced:m.stunned||m.silenced,noise:value('sound')}
 }
 function chance(name){
  const daily=RH.powerRecord(name);if(daily)return daily.remaining?0:100;
  const sp=lookup(name)
  return sp?Math.min(100,Math.round(C.chance({...sp,lvChance:Math.min(40,(LVPerks.r('cast')+LVPerks.r('magic.chance/'+sp.rows[0].def.school))*100)},{skills:Pact.skills(),will:Traits.get('Willpower'),luck:Traits.get('Luck'),stamina:s.fatigue/12,noise:value('sound')}))):0
 }
 function adjust(t,k,n,element,source){
  if(String(t.id).startsWith('practice.'))return Academy.adjust(t,k,n)
  if(t.group==='faculty')return 0
  if(t.id==='player'&&element==='cost'&&n<0)Academy.spent(-n)
  if(t.group==='radiant'){if(k!=='health'||!n)return 0;const key='ra:'+t.id+':'+Math.sign(n),points=(credit.get(key)||0)+Math.abs(n),amount=Math.floor(points+1e-7);credit.set(key,points-amount);return amount?(n<0?-MaxxiaRadiant.hurt(t.id,amount):MaxxiaRadiant.heal(t.id,amount)):0;}
  if(t.group==='vehicle')return k==='health'&&n<0?-Capsule.damageVehicle(t.id,-n,'Spell impact',false,element):0;
  if(t.id==='player'){
   if(k==='health'&&n<0){Capsule.mountedDamage(-n,element)}
   if(k==='health'&&n<0){if(!['physical','toxin','poison'].includes(element)){if(Math.random()<LVPerks.cap('absorb',.5)){s.sp=Math.min(s.maxSP,s.sp-n);return 0}n*=1-LVPerks.magicGuard(s,!!shieldRaised())}else if(['toxin','poison'].includes(element))n*=1-LVPerks.cap('poison.guard',.8);n=-Pact.ward(-n);if(n<0)EN.react('hurt')}
   const [field,max,scale]=k==='health'?['hp',s.maxHP,1]:k==='magicka'?['sp',s.maxSP,1]:['fatigue',12,12/Traits.max()]
   const old=s[field];s[field]=Math.max(0,Math.min(max,Math.round((old+n*scale)*1e6)/1e6))
   if(k==='health'&&n>0&&s.hp>old&&LVPerks.r('respite'))s.fatigue=Math.min(12,s.fatigue+(s.hp-old)*LVPerks.r('respite'));return (s[field]-old)/scale
  }
  if(k==='health'&&n<0&&['fire','frost','shock'].includes(element)&&t.pos)globalThis.MaxxiaPhysics?.blast(t.pos,Math.min(12,-n*.35),2.4);const changed=Pact.adjust(t,k,n);if(changed!==undefined){if(changed<0&&k==='health'&&['fire','frost','shock'].includes(element)&&Math.random()<LVPerks.cap('spell.stagger',.5)){Wilds.disrupt(t.id);MB05.combat()?.disrupt(t.id,true)}return changed}
  if(n>=0||k!=='health')return 0
  const key=t.id+'|'+element,points=(credit.get(key)||0)-n,amount=Math.floor(points+1e-7)
  credit.set(key,points-amount)
  if(!amount)return 0
  if(t.group==='beast'){const native=Wilds.actors.get(t.id);if(native&&source?.id&&source.id!=='player'){const r=CB.profile(native),res=MB01.catalogue.byId[native.k]?.resistanceMultipliers?.[element==='poison'?'toxin':element]??1;return -Wilds.wound(native,Math.max(0,Math.round(amount*res*(1-Math.min(.8,Pact.val(t.id,'shield')/100)))),false)}const dealt=MB03.damage(t.id,amount,({poison:'venom',fire:'fireball',frost:'iceStorm',shock:'shock'})[element]||'arcane',null,null,false,0)||0;if(dealt&&['fire','frost','shock'].includes(element)&&Math.random()<LVPerks.cap('spell.stagger',.5)){Wilds.disrupt(t.id);MB05.combat()?.disrupt(t.id,true)}return -dealt}
  if(t.group==='rat'&&present('rat')){strikeCrawler(amount,'Destruction','normal');return -amount}
  return 0
 }
 function ensure(){
  if(owner!==s){
   owner=s;Stage03.reset();credit.clear();s.magic01??={version:1,active:[]}
   engine=C.create({adjust,passive:k=>EN.bonus(k)+RH.magicPassive(k),prepare:Matter.prepare,beginPulse:(sp,ctx,dt)=>Matter.run(sp,ctx,engine,dt),accept:Pact.accept,expire:Pact.expire,status:Pact.status,cleanse:Pact.cleanse,emit:Stage03.emit,contact:Stage03.contact,apply:(e,t,c,dt,ctx,r)=>{
    const spell=Craft.field[e.effect]
    if(!spell)return
    try{
     if(s.loc!=='island'||!MaxxiaEngine.isVeyr())throw Error('Field magic requires the island or a testing hall.')
     meIndex()
     const hit=MaxxiaEngine.aimSurface('selectable',r.range)
     if(!hit)throw Error('No surface in reach.')
     const result=arcApply(spell,hit,keys.has('ShiftLeft')||keys.has('ShiftRight'))
     arcEffect={now:performance.now(),index:spell.index,to:[...hit.position],from:[...MaxxiaEngine.position().eye]}
     note(spell.name+' · '+result)
    }catch(err){note(err.message)}
   },resolve:id=>id==='player'?player():Capsule.profile(s.inventoryState.instances[id])?{id,group:'vehicle',alive:Capsule.condition(id)>0}:Pact.resolve(id),event:e=>{
    if(typeof e==='string')return

    updateHUD()
   },end:(key,why)=>{if(why==='empty'){Stage03.fizzle(key);note(EN.current(key)?'Item depleted.':'Magicka exhausted.')}}},s.magic01.active)
  }
  return engine
 }
 function context(sp,hand){
  const caster=player(),ctx={caster,hand,permits:(r,t)=>t.group==='radiant'?['damage','restore'].includes(r.def.op):t.group==='vehicle'?r.def.op==='damage':Pact.permits(r,t),source:'player',clear:MC03.clear}
  if(sp.rows.every(r=>r.shape==='self'))return ctx
  const p=typeof pitch==='number'?pitch:0
  ctx.dir=[Math.cos(s.a)*Math.cos(p),Math.sin(p),Math.sin(s.a)*Math.cos(p)]
  let targets
  Object.defineProperty(ctx,'targets',{get:()=>{if(targets)return targets;const range=Math.min(46,Math.max(...sp.rows.map(r=>r.shape==='chain'?46:r.range+r.radius+r.width+3)));targets=Pact.bodies(s.x,s.y,range).map(Pact.target);for(const b of globalThis.MaxxiaRadiant?.combatBodies(s.x,s.y,range)??[])targets.push({id:b.id,group:'radiant',team:'neutral',pos:[b.x,b.y+b.height*.55,b.z],radius:b.radius,height:b.height,alive:true});const h=Capsule.ray(caster.pos,ctx.dir,range);if(h){const pos=h.point.map((n,i)=>n-ctx.dir[i]*.035);targets.push({id:h.id,group:'vehicle',team:'enemy',pos,radius:.2,height:.4,alive:true})}return targets}})
  return ctx
 }
 function enchantPulse(sp,target,uid){
  const eng=ensure(),c=player()
  sp.rows.forEach((r,index)=>{
   const t=r.shape==='self'?c:target
   if(t&&Pact.permits(r,t))eng.pulse({...sp,id:sp.id+'.'+uid},{source:'enchantment',caster:c,impact:{index,target:t}})
  })
 }
 function itemCast(sp,hand,uid,remaining,payItem,display){
  if((hand==='off'||hand==='linked')&&offhandReserved())return offhandDenied();
  const eng=ensure(),old=eng.hands.get(hand)
  if(old&&(old.sp.host!==uid||old.sp.name!==sp.name))eng.cancel(hand)
  const meter={elapsed:0},bound={...sp,id:sp.id+'.'+uid,host:uid}
  const result=eng.start(hand,bound,()=>{
   const ctx=context(bound,hand)
   ctx.caster.magicka=remaining()
   Object.assign(ctx,{source:'enchantment',pool:'item:'+uid,payItem,guaranteed:true,meter})
   return ctx
  })
  if(['single','cast','continuous','charged','ritual','sustained','reactive'].includes(result)){Stage03.start(hand,bound);if(display)Implements.cast(hand,display);Pact.reveal()}
  note(sp.name+' · '+(result==='empty'?'Item depleted':result))
 }
 function ancestral(name,rows,hand="main"){try{const sp=C.compile({id:'rh.'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),name,cost:0,rows});const eng=ensure(),ctx=context(sp,hand);if(rows.some(r=>r.effect==='core.raise')&&!Wilds.corpse())return note('Face a fresh corpse.'),false;eng.pulse(sp,Object.assign(ctx,{source:'ancestry',guaranteed:true}));Stage03.start(hand,sp);return true}catch(e){note(e.message);return false}}
 function cast(name,hand='main'){
  if((hand==='off'||hand==='linked')&&offhandReserved())return offhandDenied();
  const daily=RH.powerRecord(name);if(daily){if(MC02.active()&&!mi20ActiveKind()&&!globalThis.MaxxiaCapsules?.mounted()&&!AH.mounted())RH.use(daily.which,hand);return true}
  let sp=library.get(name)||Craft.find(name)||baseSpell(name)
  if(!sp)return false
  if(!MC02.active()||mi20ActiveKind())return true
  const eng=ensure(),old=eng.hands.get(hand)
  if(hand==='linked'){
   if(eng.hands.has('main')||eng.hands.has('off')||eng.cool.has('main')||eng.cool.has('off'))return true
   if(sp.rows.some(r=>r.def.op==='adapter')){note('Use a single hand for surface magic.');return true}
   sp={...sp,cost:sp.cost*2,rows:sp.rows.map(r=>({...r,min:r.min*2.2,max:r.max*2.2}))}
  }else if(eng.hands.has('linked')||eng.cool.has('linked'))return true
  if(old&&(old.sp.host||old.sp.name!==name))eng.cancel(hand)
  if(sp.rows.some(r=>r.def.id==='core.raise')&&!Wilds.corpse()){note('Face a fresh, unclaimed corpse.');return true}
  if(!LVPerks.r('quiet.cast'))Pact.reveal()
  sp=LVPerks.cast(s,sp,hand);
  const meter={elapsed:0}
  const result=eng.start(hand,sp,()=>Object.assign(context(sp,hand),{meter}))
  if(result==='invalid'){Stage03.fizzle(hand);return true}
  if(['empty','silenced','recovering','failed','busy','off'].includes(result)){
   if(['failed','silenced','empty'].includes(result))Stage03.fizzle(hand)
   note(({empty:'Not enough Magicka',failed:'Casting failed',off:'Sustain ended'})[result]||result)
  }else{
   GQ.event('cast',{name,school:sp.rows[0].def.school,effect:sp.rows[0].def.id,hand});mark(sp.rows[0].def.school);Stage03.start(hand,sp)
   if(!sp.rows.some(r=>Craft.field[r.def.id]||Matter.spec(r.def.id)))note(name+' · '+(sp.channel?sp.cost+' Magicka/s':result))
  }
  updateHUD();return true
 }
 function tick(dt){
  const eng=ensure()
  if(RH.body().arms!==4){eng.cancel('lower0');eng.cancel('lower1')}else{const a=s.inventoryState.equipment;if(a.weapon2)eng.cancel('lower0');if(a.offhand2||twoHandTemplate(CAT.templates[s.inventoryState.instances[a.weapon2]?.templateId]))eng.cancel('lower1')}
  if(offhandReserved()&&(eng.hands.has('off')||eng.hands.has('linked')))stop('off');
  if(eng.hands.size&&player().silenced)eng.interrupt()
  Stage03.tick(dt,eng);eng.tick(dt);Pact.tick(dt,eng,player);Academy.tick(dt,eng,player)
  if(value('muffle'))s.quiet=Math.max(s.quiet,.15)
 }
 function protect(n){
  n=Pact.ward(n)
  n*=1-Math.min(.85,EN.bonus('protection')/100)
  if(n<=0||owner!==s)return n
  for(const hand of ['main','off','linked','lower0','lower1'])engine.trigger('hit',hand)
  if(value('sanctuary')>0&&Math.random()*100<Math.min(80,value('sanctuary')))return 0
  return Math.max(0,n-value('ward'))*(1-Math.min(.85,(value('shield')+value('bound-shield')+Pact.armor())/100))
 }
 function stop(hand){if(owner===s&&engine){if(hand){engine.cancel(hand);engine.cancel('linked')}else engine.interrupt()}}
 function release(hand){if(owner===s&&engine)engine.release(hand)}
 function lookup(n){return RH.powerRecord(n)||library.get(n)||legacy.get(n)||Craft.find(n)}
 function costText(name){if(RH.powerRecord(name))return "1/day";const p=library.get(name)||Craft.find(name)||baseSpell(name);if(!p)return '—';return LVPerks.cast(s,p,'main').cost+(p.channel?'/s':'')}
 function entries(){return [...library.values(),...Craft.list(),...RH.powerNames().map(n=>RH.powerRecord(n))].map(p=>[p.name,costText(p.name),p.description])}
 function info(name){const p=lookup(name);if(p?.ancestral)return (p.which==='race'?'Racial':'Planar')+' power · '+p.source+' · '+RH.powerStatus(name)+' · no Magicka cost';return p.rows[0].def.school+' · '+(p.mode||'single')+' · '+chance(name)+'%'}
 function display(c,w,h){
  if(owner!==s||!engine?.hands.size)return
  c.save()
  c.font='bold '+Math.max(11,Math.floor(h/42))+'px Georgia'
  for(const [key,hand] of engine.hands){
   const spell=hand.sp,f=Math.min(1,hand.time/spell.wind)
   const text=spell.name+'  '+(spell.channel?spell.cost+'/s':spell.mode==='reactive'?'Armed':Math.floor(f*100)+'%')
   const x=w*(key==='linked'?.5:key==='off'?.22:.78),y=h*.57,size=c.measureText(text).width+18
   c.fillStyle='#0b1014dd';c.fillRect(x-size/2,y-17,size,25)
   c.textAlign='center';c.fillStyle='#f8e1ae';c.fillText(text,x,y)
   c.fillStyle='#99d3eb';c.fillRect(x-size/2,y+6,size*(spell.channel||spell.mode==='reactive'?1:f),2)
  }
  c.restore()
 }
 function activeText(){
  return (s.magic01?.active??[]).filter(e=>e.target==='player').map(e=>C.effects[e.effect].name+' '+Math.ceil(e.left)+'s').join(' · ')
 }
 document.addEventListener('maxxia-modechange',()=>{if(page!=='play')stop()})
 window.addEventListener('blur',()=>stop())
 return {ancestral,baseSpell,enchantPulse,itemCast,link(){const a=Stage03.selected("main");if(!a||a!==Stage03.selected("off"))return note("Equip the same spell in both hands to link.");cast(a,"linked")},names,lookup,display,cast,tick,stop,release,validate,entries,costText,info,chance,protect,value,activeText}
})();

// Read-only reference. A catalogue record is distinct from a learned spell.
function magicIndex(){
 const defs=Object.values(MagicCore.effects)
 windowUI('magicIndex','Arcane register',()=>'<div class="msFilters"><input id="msFind" placeholder="Search name or ID" aria-label="Find effect"><select id="msSchool"><option value="">All schools</option>'+MagicCore.schools.map(n=>'<option>'+n+'</option>').join('')+'</select><select id="msOp"><option value="">All operations</option>'+[...new Set(defs.map(d=>d.op))].map(n=>'<option>'+n+'</option>').join('')+'</select>'+back()+'</div><p id="msCount"></p><div id="msRows"></div><p>Reference entries describe the engine. Status records hold timed values. Adapter records need a world or actor handler. Reserved records cannot be cast. Your learned spells are in the spell window.</p>')
 const q=panel.querySelector('#msFind'),school=panel.querySelector('#msSchool'),op=panel.querySelector('#msOp')
 if(!q)return
 const draw=()=>{
  const list=defs.filter(d=>(!school.value||school.value===d.school)&&(!op.value||op.value===d.op)&&(d.id+' '+d.name).toLowerCase().includes(q.value.toLowerCase().trim()))
  panel.querySelector('#msCount').textContent=list.length+' of '+defs.length+' records'
  panel.querySelector('#msRows').innerHTML=list.map(d=>'<div><small>'+esc(d.id)+'</small><strong>'+esc(d.name)+'</strong><span>'+d.school+'</span><span>'+d.op+'</span></div>').join('')
 }
 q.oninput=school.onchange=op.onchange=draw;draw()
}
