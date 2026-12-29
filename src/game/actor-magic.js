// MS04. Stable actor ids for live casts, over-time effects and companion bonds.
const Pact=(()=>{
 const forms=[142,148,141,150,123,116,117,118,114,149,152,155,146,145,147,166,170,5,7,93]
 const summons=new Map([...Array.from({length:15},(_,j)=>102+j),134,137,138,139,140].map((n,i)=>[id(n),forms[i]]))
 function id(i){return 'III.'+String(i).padStart(3,'0')}
 const range=(a,b)=>Array.from({length:b-a+1},(_,j)=>a+j)
 const lessons=[4,5,6,17,18,19,20,21,22,24,25,26,32,33,34,37,38,74,78,83,85,89,94,95,96,28,29,30,31,35,36,39,40,43,...range(44,56),58,64,67,68,...range(69,73),76,80,81,82,87,88,90,91,92,93,97,98,99,100,101,...range(102,116),118,119,...range(120,125),127,128,129,131,133,134,137,138,139,140].map(id)
 const aimed=k=>/^((calm|frenzy|command|demoralize|rally)-|charm$|turn-undead|soultrap)/.test(k)
 const flexible=k=>/^(restore-|cure-|dispel|remove-curse|shield$|sanctuary|resist-|invisibility|chameleon)/.test(k)
 function shapes(d,attack){return flexible(d.key)?['self',...attack]:d.hostile||aimed(d.key)?attack:['self']}
 const alias={39:'Vanish',40:'Dappled Cloak',44:'Golden Tongue',45:'Still the Blood',50:'Quiet Fang',58:'Soul Tether',64:'Hunter’s Sight',69:'Clean Blood',73:'Free the Limbs',75:'Healing Hands',101:'Dawn Edict',107:'Ossuary Guard',114:'Call the Furnace',118:'Beast Pact',133:'Blood of Night',138:'Blackback Pact'}
 function teach(stock,line,tips){
  for(const key of [...lessons,id(75),'core.raise','core.transform']){
   const d=MagicCore.effects[key],n=Number(key.slice(4)),form=summons.get(key)
   const summon=form||key==='core.raise',binary=summon||d.op==='cleanse'||[39,45,46,58,64,133].includes(n)
   const power=binary?1:[19,20,25,76,87,88].includes(n)?5:n===75?8:15
   const duration=d.op==='status'?(n===45?4:summon?35:20):0
   const shape=n===75?'beam':shapes(d,['beam'])[0]
   const name=key==='core.transform'?'Moonbound':key==='core.raise'?'Borrowed Bones':alias[n]||'Seal of '+d.name
   const text=key==='core.transform'?'Assume wolf aspect for greater speed, stronger strikes and night sight.':key==='core.raise'?'Bind an unlooted wilderness corpse as a temporary ally.':form?'Call a '+MB01.catalogue.byId['MX-B'+String(form).padStart(3,'0')].name+' to defend you. Two bonds at once.':
    ({39:'Vanish until you strike or cast again.',44:'Raise one resident’s disposition temporarily.',58:'Reclaim Magicka when a marked creature dies.',64:'Reveal nearby actors through cover.',75:'Heal a wounded resident, ally or creature.',80:'Gain a temporary pool that absorbs incoming blows.',81:'Recover Magicka over time.',82:'Recover Fatigue over time.',133:'Steal life on weapon hits. Sunlight burns outside.'})[n]||d.name+' · '+d.school+' · '+shape
   tips[key]??=text
   stock.push({id:'academy.'+stock.length,name,mode:'single',rows:[line(key,power,duration,shape)],description:text})
  }
 }
 const active=()=>s?.magic01?.active||[]
 const val=(who,k)=>MagicCore.value(active(),k,who)+(who==='player'?EN.bonus(k)+(k==='night-eye'?AL03.bonus(4)+(RH.value('night')?40:0):k==='detect-animal'?AL03.bonus(18):0):0)
 const npc=n=>'resident:'+n.id
 const getNPC=key=>key.startsWith('resident:')?Borough.all.find(n=>npc(n)===key):null
 const health=n=>s.magic01?.wounds?.[npc(n)]??30
 const charm=n=>Math.round(val(npc(n),'charm')+mind(npc(n),'rally')-mind(npc(n),'demoralize')+val(npc(n),'command-humanoid')-val(npc(n),'frenzy-humanoid'))
 const bonds=()=>active().filter(e=>e.pet&&e.left>0&&e.pet.hp>0)
 const pets=()=>bonds().map(e=>e.pet).filter(a=>a.loc===s.loc)
 const isPet=k=>k.startsWith('familiar:')
 const undead=a=>/undead|ghost|bone|lich|wraith|vampire/i.test((a?.name||'')+' '+(MB01.catalogue.byId[a?.k]?.family||''))
 const human=a=>/humanoid|intelligent|bandit|guard|cultist|marauder/i.test((a?.name||'')+' '+(MB01.catalogue.byId[a?.k]?.family||''))
 function mind(k,mode){return val(k,mode+'-creature')||val(k,mode+'-humanoid')}
 const calm=k=>mind(k,'calm')||mind(k,'command')
 const stopped=k=>val(k,'paralyze')||calm(k)
 function permits(r,t){
  const k=r.def.key
  if(t.group==='vehicle')return r.def.op==='damage'&&r.def.stat==='health';
  if(t.id==='player')return true
  if(t.group==='resident'&&/^(summon-|soultrap|absorb-magicka|absorb-fatigue|damage-magicka|damage-fatigue)/.test(k))return false
  const a=Wilds.actors.get(t.id)||t
  if(t.group==='beast'&&!a.k&&(k==='turn-undead'||k.endsWith('-humanoid')||k.endsWith('-creature'))){
   const native=MB05.combat()?.actor(t.id)
   if(native){a.k=native.templateId;a.name=native.name||MB01.catalogue.byId[a.k]?.name}
  }
  if(k==='turn-undead')return t.id==='practice.0'||undead(a)
  if(k==='charm')return t.group==='resident'
  if(LVPerks.r('mind.all')&&r.def.school==='Illusion'&&(/-(humanoid|creature)$/.test(k)))return true
  if(k.endsWith('-humanoid'))return t.group==='resident'||human(a)
  if(k.endsWith('-creature'))return t.group!=='resident'&&!human(a)
  return true
 }
 function bodies(x,z,r){
  const out=MC03.bodies(x,z,r).filter(t=>['beast','rat'].includes(t.group))
  if(s.loc==='island')for(const a of Borough.all){
   const [X,y,Z]=Borough.pos(a)
   if(Math.hypot(X-x,Z-z)<r+1)out.push({id:npc(a),group:'resident',x:X,y,z:Z,radius:.4,height:1.75,name:a.name})
  }
  for(const a of pets())if(Math.hypot(a.x-x,a.z-z)<r+1)out.push({id:a.id,group:'familiar',x:a.x,y:a.y,z:a.z,radius:.45,height:a.h,k:a.k,name:a.name})
  for(const b of Academy.all())if(Math.hypot(b.x-x,b.z-z)<r+1)out.push(b)
  return out
 }
 function target(b){return {...b,team:b.group==='familiar'||mind(b.id,'command')?'party':'enemy',pos:[b.x,b.y+b.height*.52,b.z]}}
 function resolve(k){return {id:k,group:k==='rat'?'rat':isPet(k)?'familiar':k.startsWith('resident:')?'resident':'beast'}}
 function validate(w){
  const v=w.magic01
  if(!v)return
  if(v.wounds&&(!Object.getPrototypeOf(v.wounds)||Array.isArray(v.wounds)||typeof v.wounds!=='object'))throw Error('Invalid wounds')
  if(v.wounds)for(const [k,n] of Object.entries(v.wounds))if(!getNPC(k)||!Number.isFinite(n)||n<0||n>30)throw Error('Invalid resident wounds')
  let count=0
  for(const e of v.active){
   const a=e.pet
   if(e.borrowed!==undefined&&(!Number.isFinite(e.borrowed)||e.borrowed<0||e.borrowed>e.amount))throw Error('Invalid drain')
   if(e.reserve!==undefined&&(!Number.isFinite(e.reserve)||e.reserve<0||e.reserve>e.amount))throw Error('Invalid vitality')
   if(!a)continue
   if(++count>3||e.target!=='player'||!summons.has(e.effect)&&e.effect!=='core.raise'||!MB01.catalogue.byId[a.k]||a.id!=='familiar:'+e.effect||a.loc!=='island'||![a.hp,a.maxhp,a.h,a.x,a.y,a.z,a.yaw,a.cool,a.power].every(Number.isFinite)||a.hp<=0||a.hp>a.maxhp||a.maxhp>100||a.power<1||a.power>15||a.name!==MB01.catalogue.byId[a.k].name)throw Error('Invalid familiar')
  }
 }
 function spot(){
  if(s.loc!=='island')return
  for(const angle of [0,1.4,-1.4,3.14,.6,-.6]){
   const x=s.x+Math.cos(s.a+angle)*1.8,z=s.y+Math.sin(s.a+angle)*1.8,y=groundHeight()
   if(MaxxiaEngine.clearAt([x,y+.04,z],1.65)&&MaxxiaEngine.validGround([x,y,z])&&MC03.clear([s.x,cameraY(),s.y],[x,y+1,z])&&!pets().some(a=>Math.hypot(a.x-x,a.z-z)<.7))return {x,y,z}
  }
 }
 function accept(e,t,c){
  if(e.effect==='core.raise')return !!Wilds.corpse()
  if(summons.has(e.effect)&&c?.id!=='player'){const a=Wilds.actors.get(c.id);return !!a&&!!CB.summonSpot(a)&&!Wilds.hasSummon(a.id)}
  if(summons.has(e.effect)&&!spot()){note('Find clear ground for the summoning.');return false}
  return true
 }
 function status(e,t,c){
  if(summons.has(e.effect)&&e.source!=='player'){const a=Wilds.actors.get(e.source);if(a)Wilds.addSummon(a,summons.get(e.effect),CB.summonSpot(a),e.left);return}
  if(e.key.startsWith('absorb-attribute/')||e.key.startsWith('absorb-skill/')){
   const key=e.key.replace('absorb-','fortify-')
   const old=active().find(v=>v.key===key&&v.source===t.id&&v.spell===e.spell)
   const buff={...e,key,effect:key.startsWith('fortify-attribute')?id(79):id(83),source:t.id,target:'player'}
   if(old)Object.assign(old,buff);else if(active().length<512)active().push(buff)
  }
  if(e.key==='drain-health'){
   const a=Wilds.actors.get(t.id)
   if(a?.hp&&!e.borrowed){e.borrowed=Math.max(0,Math.min(a.hp-1,e.amount));a.hp-=e.borrowed}
  }
  if(e.key==='paralyze'||e.key==='silence'||e.key.startsWith('calm-'))MB05.combat()?.disrupt(t.id)
 
  if(e.key==='fortify-health')e.reserve=e.amount
  if(!summons.has(e.effect)&&e.effect!=='core.raise')return
  const corpse=e.effect==='core.raise'?Wilds.corpse():null
  const where=corpse?{x:corpse.x,y:corpse.y,z:corpse.z}:spot()
  if(!where||!corpse&&e.effect==='core.raise'){active().splice(active().indexOf(e),1);note(e.effect==='core.raise'?'Face a fresh, unclaimed corpse.':'Find clear ground for the summoning.');return}
  if(corpse)corpse.claimed=true
  const old=bonds()
  if(old.length>=Math.min(3,2+LVPerks.r('summon.slots'))){active().splice(active().indexOf(old[0]),1)}
  const k=corpse?.k||'MX-B'+String(summons.get(e.effect)).padStart(3,'0'),d=MB01.catalogue.byId[k]
  const hp=Math.min(100,Math.round(Math.min(65,12+Math.round(d.stats.heightM*6+e.amount*3))*(1+LVPerks.cap('summon.hp',.65))))
  e.pet={...where,id:'familiar:'+e.effect,loc:s.loc,k,name:d.name,h:Math.max(.65,d.stats.heightM),hp,maxhp:hp,power:Math.min(12,Math.round(2+e.amount+d.stats.heightM)),cool:.5,yaw:s.a,hurt:-100}
  note(d.name+' answers your call.')
 }
 function wound(a,n){
  const before=a.hp
  a.hp=Math.min(a.maxhp,Math.max(0,a.hp+n))
  if(!a.hp){const e=active().find(e=>e.pet===a);if(e)active().splice(active().indexOf(e),1);note(a.name+' fades.')}
  return a.hp-before
 }
 function adjust(t,k,n){
  if(n<0&&k==='health'){
   if(['familiar','resident'].includes(t.group)&&val(t.id,'sanctuary')>Math.random()*100)return 0
   n*=1-Math.min(.85,val(t.id,'shield')/100)
  }
  if(t.group==='resident'){
   const a=getNPC(t.id);if(!a||k!=='health')return 0
   const before=health(a),after=Math.max(0,Math.min(30,before+n))
   ;(s.magic01.wounds??={})[t.id]=after
   if(before&&!after)note(a.name+' has fallen. Restore Health to revive.')
   return after-before
  }
  if(t.group==='familiar'){
   const a=pets().find(a=>a.id===t.id)
   return a&&k==='health'?wound(a,n):0
  }
  const a=Wilds.actors.get(t.id)
  if(k!=='health'){
   if(a&&a.poi&&k==='magicka'&&typeof CB!=='undefined')return CB.adjustResource(a,n);
   if(a){
    const key='reserve.'+k
    let e=active().find(e=>e.target===t.id&&e.key===key)
    const old=e?.amount??20,amount=Math.max(0,Math.min(20,old+n))
    if(!e&&active().length<512){e={source:'player',target:t.id,key,effect:k==='fatigue'?id(20):id(19),stack:'replace',spell:'reserve',left:20,index:0};active().push(e)}
    if(e){e.amount=amount;e.left=20}
    return amount-old
   }
   return MB05.combat()?.magicAdjust(t.id,k,n)||0
  }
  if(n>0){
   if(a?.hp){const before=a.hp;a.hp=Math.min(a.maxhp,a.hp+n);return a.hp-before}
   return MB05.combat()?.magicAdjust(t.id,k,n)||0
  }
 }
 function cleanse(e,t){
  if(e.key.startsWith('restore-')){
   const stat=e.key.slice(8)
   for(const row of active())if(row.target===t.id&&['damage-','drain-','absorb-'].some(prefix=>row.key===prefix+stat))row.amount=Math.max(0,row.amount-e.amount)
   return
  }
  const kind=({'cure-poison':'antidote','remove-curse':'temple','cure-paralyzation':'release'})[e.key]||'disease'
  if(e.key==='dispel')return
  if(t.id==='player')MB04Player.cure(s,kind)
  else if(t.group==='beast'&&!Wilds.actors.has(t.id))MB05.combat()?.cure(t.id,kind)
 }
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,a.y-b.y)
 const visible=(a,b)=>MC03.clear([a.x,a.y+.7,a.z],[b.x,b.y+.7,b.z])
 function step(a,b,dt){
  const d=dist(a,b),speed=Math.min(4.5*dt,d)
  if(d<1)return
  a.yaw=Math.atan2(b.z-a.z,b.x-a.x)
  const x=a.x+speed*Math.cos(a.yaw),z=a.z+speed*Math.sin(a.yaw)
  const f=MaxxiaEngine.floorSurface?.([x,a.y+.55,z],1.2),y=f?.support?f.position[1]:a.y
  if(Math.abs(y-a.y)<.6&&MaxxiaEngine.clearAt([x,y+.04,z],1.6)&&MaxxiaEngine.validGround([x,y,z]))Object.assign(a,{x,y,z})
 }
 let owner,lag=0,engine,playerView
 function expire(e){
  if(e.borrowed&&e.key==='drain-health'){
   const a=Wilds.actors.get(e.target)
   if(a?.hp)a.hp=Math.min(a.maxhp,a.hp+e.borrowed)
  }
 }
 function penalty(k,stat){
  let n=0
  for(const e of active())if(e.target===k&&e.left>0&&/^(drain|damage|absorb)-(attribute|skill)\//.test(e.key)&&(!stat||e.key.endsWith('/'+stat)))n+=e.amount
  return n
 }
 function skills(){
  const o=Object.fromEntries(LV.skills.map(k=>[k,LVTree.effective(s,k)]))
  for(const k of MagicCore.schools)o[k]=Math.max(0,(o[k]||0)+val('player','fortify-skill/'+k)-penalty('player',k))
  return o
 }
 function force(a){
  const k=a.id
  const n=a.power+val(k,'fortify-attribute/Strength')*.13-penalty(k)*.09-val(k,'disintegrate-weapon')*.15+mind(k,'rally')*.15-val(k,'drain-fatigue')*.15
  return Math.max(1,Math.round(n*AL05.attack(k)*(reserve(k,'fatigue')<=0?.5:1)))
 }
 function reserve(k,key){return active().find(e=>e.target===k&&e.key==='reserve.'+key)?.amount??20}
 function enemySummonEffect(a){const raw=MB01.catalogue.byId[a.k]?.summonTemplateId,n=Number(raw?.slice?.(4));return [...summons].find(([,v])=>v===n)?.[0]??[id(102),id(106),id(107),id(111)][a.n%4]}
 function tacticalCast(a,t,effect,power,duration,shape='beam',parameter=''){
  if(!engine||!a?.hp||!t||!MagicCore.effects[effect])return false;
  try{const sp=MagicCore.compile({id:'cb.'+a.n+'.'+effect.replace(/[^a-zA-Z0-9]/g,''),cost:0,rows:[{effect,shape,power,duration,parameter,range:shape==='self'?0:18}]});
   const caster={id:a.id,team:'enemy',group:'beast',pos:[a.x,a.y+a.h*.72,a.z]},target=t.id==='player'?playerView():{id:t.id,team:t.id===a.id?'enemy':'party',group:'beast',pos:t.eye};
   if(!target)return false;const before=s.hp;engine.pulse(sp,{caster,source:'monster',impact:{index:0,target}});Stage03.lesson(sp.rows[0],caster.pos,target.pos??caster.pos);note(a.name+' · '+sp.rows[0].def.name);if(s.hp<before)damageUntil=performance.now()+250;return true
  }catch(e){console.warn('Living Bestiary spell',effect,e.message);return false}
 }
 function enemyCast(a,now,d){
  const k=a.id
  if(!engine||!a.alert||a.wind||d<2.5||d>10||now<a.cool||!a.boss&&![115,121,139,157,169].includes(a.n))return false
  if(AL05.value(k,34)||val(k,'silence')||val(k,'sound')>Math.random()*100||reserve(k,'magicka')-AL05.value(k,30)<4+val(k,'drain-magicka'))return false
  a.cool=now+2.9
  const effect=[14,15,16,27][a.n%4]
  const sp=MagicCore.compile({id:'feral.'+a.n,cost:4,rows:[{effect:id(effect),shape:'beam',power:effect===27?1:force(a),duration:effect===27?4:0}]})
  const caster={id:k,team:'enemy',group:'beast',pos:[a.x,a.y+a.h*.7,a.z]}
  adjust(caster,'magicka',-4)
  const before=s.hp
  engine.pulse(sp,{caster,source:'monster',impact:{index:0,target:playerView()}})
  Stage03.hostile(sp.rows[0],caster.pos)
  note(a.name+' · '+sp.rows[0].def.name)
  if(before>s.hp)damageUntil=performance.now()+250
  return true
 }
 function defense(source,n,element){if(element!=='physical')n=RH.defend(n,element);if(!n)return 0;
  if(element!=='physical'&&element!=='toxin'&&n>0&&Math.random()<LVPerks.cap('absorb',.5)){s.sp=Math.min(s.maxSP,s.sp+n);return 0}
  if(!active().length&&!s.en01?.bindings.length)return n
  if(stopped(source.id))return 0
  if(element==='physical'){
   if(Math.random()*100<val(source.id,'blind'))return 0
   return MS.protect(n)
  }
  const key=element==='toxin'?'poison':element
  if(val('player','ward')>=n)return 0
  if(Math.random()*100<val('player','spell-absorption')){s.sp=Math.min(s.maxSP,s.sp+n);return 0}
  if(Math.random()*100<val('player','reflect')){
   if(engine)retaliate.push([source.id,n,element]);return 0
  }
  return ward(n*Math.max(0,1-val('player','resist-'+key)*.01))
 }
 const retaliate=[]
 function melee(k,n){
  if(!n)return
  reveal()
  if(val('player','vampirism'))s.hp=Math.min(s.maxHP,s.hp+Math.min(3,n*.35))
 }
 function counter(k){
  for(const [tag,element] of [['fire','fireball'],['frost','iceStorm'],['lightning','shock']]){
   const amount=val('player',tag+'-shield')
   if(amount)retaliate.push([k,Math.max(1,Math.round(amount*.2)),element])
  }
 }
 function tick(dt,eng,player){
  if(owner!==s){owner=s;lag=0;retaliate.length=0}
  engine=eng;playerView=player
  for(const [k,n,element] of retaliate.splice(0))MB03.damage(k,n,element,null,null,false)
  lag+=dt;if(lag<.1)return
  const delta=Math.min(lag,.5);lag=0
  const w=s.magic01.wounds
  if(w)for(const k in w)if((w[k]+=delta*.25)>=30)delete w[k]
  if(!active().length)return
  const pos={x:s.x,y:groundHeight(),z:s.y}
  if(val('player','fortify-magicka'))s.sp=Math.min(s.maxSP,s.sp+delta*val('player','fortify-magicka')*.1)
  if(val('player','fortify-fatigue'))s.fatigue=Math.min(12,s.fatigue+delta*val('player','fortify-fatigue')*.01)
  if(val('player','vampirism')&&s.hours%24>6&&s.hours%24<18&&s.feet>=0)s.hp=Math.max(0,s.hp-delta*.4)
  const party=pets()
  if(!party.length&&!active().some(e=>/^(command-|frenzy-)/.test(e.key)))return
  const actors=bodies(s.x,s.y,27).filter(b=>b.group==='beast'||b.group==='practice'&&b.hp>0)
  const allies=[...party,...actors.filter(b=>mind(b.id,'command')||mind(b.id,'frenzy'))]
  for(const a of allies){
   const pet=isPet(a.id)
   if(pet&&dist(a,pos)>23){const p=spot();if(p)Object.assign(a,p);continue}
   if(val(a.id,'paralyze'))continue
   const b=actors.filter(b=>b.id!==a.id&&!calm(b.id)&&(Wilds.actors.get(b.id)?.power??1)&&dist(a,b)<13&&visible(a,b)).sort((x,y)=>dist(a,x)-dist(a,y))[0]
   if(pet){a.cool-=delta;if(!b||dist(a,b)>1.8)step(a,b||pos,delta)}
   const bond=pet?a:active().find(e=>e.target===a.id&&/^(command-|frenzy-)/.test(e.key))
   if(!bond)continue
   if(!pet)bond.cool=(bond.cool||0)-delta
   if(!b||bond.cool>0||dist(a,b)>(pet?2:7))continue
   bond.cool=1.4
   const power=(a.power||4)+mind(a.id,'rally')*.15
   const element=({'MX-B146':14,'MX-B145':16,'MX-B147':15})[a.k]||23
   const sp=MagicCore.compile({id:'pact.strike',rows:[{effect:id(element),shape:'touch',power}]})
   eng.pulse(sp,{caster:{id:a.id,team:'party'},impact:{index:0,target:target(b)},source:'monster'})
   Stage03.contact(sp.rows[0],{caster:a},target(b))
   if(pet&&dist(a,b)<2.1&&!stopped(b.id))wound(a,-Math.max(1,Wilds.actors.get(b.id)?.power||2))
  }
 }
 function ward(n){n*=1-AL03.bonus(15)/100;
  for(const e of active())if(e.target==='player'&&e.key==='fortify-health'&&e.reserve>0){const d=Math.min(e.reserve,n);e.reserve-=d;n-=d}
  return n
 }
 function wild(a,local,dt,step,yaw,now){
  const k=a.id
  if(!active().length)return false
  if(stopped(k)||val(k,'turn-undead')||mind(k,'demoralize')&&!mind(k,'rally')||val('player','invisibility')&&!a.poi){
   a.wind=0;a.alert=false
   if(!val(k,'paralyze')&&(val(k,'turn-undead')||mind(k,'demoralize')))step(a,yaw+Math.PI,a.speed*1.5,dt)
   return true
  }
  return false
 }
 function conceal(){return val('player','invisibility')?0:Math.max(.06,1-val('player','chameleon')/100)}
 function reveal(){for(const e of active())if(e.target==='player'&&e.key==='invisibility')e.left=0}
 function struck(k){
  if(val(k,'soultrap')){for(const e of active())if(e.target===k&&e.key==='soultrap')e.left=0}
 }
 function hud(c,w,h){
  if(!s||!c.fillText)return
  const wounds=Object.keys(s.magic01?.wounds||{}).length
  if(!active().length&&!wounds)return
  c.save()
  if(val('player','night-eye')||val('player','transform')){c.globalCompositeOperation='screen';c.fillStyle='#327cb13b';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over'}
  if(val('player','transform')){c.fillStyle='#b830282b';c.fillRect(0,0,w,h*.04)}
  if(!s.potionState?.toxins&&!wounds&&!val('player','detect-animal')&&!active().some(e=>e.target!=='player'||e.pet)){c.restore();return}
  c.font='bold 14px Georgia';c.textAlign='center'
  const cam=presentationCamera()
  for(const a of bodies(s.x,s.y,30)){if(a.group==='practice')continue
   const pet=isPet(a.id),n=getNPC(a.id),rows=active().filter(e=>e.target===a.id&&e.left>0)
   if(AL05.marked(a.id))rows.push({key:'Marked',left:Math.max(...Object.values(s.potionState.toxins[a.id]).map(r=>r.left))});if(!pet&&!rows.length&&!val('player','detect-animal')&&!(n&&health(n)<30))continue
   const p=[a.x,a.y+a.height+.22,a.z],q=MC10.project(p,cam,w,h)
   if(!q||!AL05.marked(a.id)&&!val('player','detect-animal')&&!MC03.clear([s.x,cameraY(),s.y],p))continue
   const b=pets().find(v=>v.id===a.id)||Wilds.actors.get(a.id)
   const text=[n?n.name+' '+Math.ceil(health(n))+'/30':b?b.name+' '+Math.ceil(b.hp)+'/'+b.maxhp:'Creature',...rows.slice(0,2).map(e=>e.key+' '+Math.ceil(e.left)+'s')].join('  ')
   c.fillStyle='#090913ca';c.fillRect(q[0]-c.measureText(text).width/2-6,q[1]-16,c.measureText(text).width+12,21)
   c.fillStyle=pet?'#91ffdb':'#f6dca5';c.fillText(text,q[0],q[1])
  }
  c.restore()
 }
 function armor(){
  return ['bound-helm','bound-cuirass','bound-boots','bound-gloves','fire-shield','frost-shield','lightning-shield','resist-normal-weapons'].reduce((n,k)=>n+val('player',k),0)
 }
 function weapon(){
  return Math.max(0,...active().filter(e=>e.target==='player'&&e.left>0&&/^bound-(dagger|longsword|mace|battle-axe|spear|longbow)$/.test(e.key)).map(e=>e.amount))
 }
 function resisted(k){
  const type=({stun:'paralysis',toxin:'poison',disease:'common-disease','wolf-curse':'blight-disease','boar-curse':'blight-disease','sanguine-curse':'corprus-disease'})[k]
  if(!type)return false
  const n=val('player','resist-'+type)-val('player','weakness-to-'+type)
  return n>0&&Math.random()*100<n
 }
 return {enemySummonEffect,tacticalCast,accept,resisted,expire,skills,penalty,force,enemyCast,defense,melee,counter,armor,weapon,teach,shapes,aimed,permits,bodies,target,resolve,validate,health,charm,npc,status,adjust,cleanse,pet:bonds,pets,tick,wild,stopped,calm,mind,val,ward,conceal,reveal,struck,hud}
})();
