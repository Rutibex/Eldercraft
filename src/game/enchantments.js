// EN01. Bindings are keyed by physical identity. No spell copies in toolbar slots.
const EN=(()=>{
 const triggers=Object.freeze('use strike power critical kill block parry hurt equip remove break mine place fill pour lowHealth depleted'.split(' '))
 const mods=Object.freeze(['hardness','refine','feather','Strength','Endurance','Intelligence','Speed','Personality','Luck','Willpower','Agility','damage','mining','pace','protection','healthRate','fatigueRate','manaRate','resist-fire','resist-frost','resist-shock','resist-magicka','reflect','spell-absorption','shield','ward','sanctuary','muffle','night-eye','water-breathing','water-walking'])
 const conditions=Object.freeze(['always','day','night','injured','critical','exhausted','fullCharge','wet','moving','healthy','lowCharge','outOfMagicka','rested','still','undead','beast','stone','wood','sand','power'])
 const kit=Object.keys(MaxxiaMiningKernel.TOOLS),liquids=['bucket','water','lava','slime','oil','acid']
 const check=(v,msg='Invalid enchantment')=>{if(!v)throw Error(msg)}
 const num=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b
 const compiled=new WeakMap()
 // Index stable binding arrays. A same-length replacement invalidates a hit by identity.
 let indexed,positions=new Map(),length=-1
 function lookup(uid){
  const a=s?.en01?.bindings
  if(!a)return
  if(a!==indexed||length!==a.length){
   indexed=a;length=a.length;positions=new Map(a.map((b,i)=>[b.uid,i]))
  }
  const i=positions.get(uid)
  if(i!==undefined&&a[i]?.uid===uid)return a[i]
  if(i!==undefined){length=-1;return lookup(uid)}
  return undefined
 }
 let owner,busy=false,previous,low=false,cache,stamp='',flash={},clock=0
 function migrate(w){
  if(w.en01!==undefined)return
  w.en01={version:1,bindings:[],next:1,buckets:[]}
  sync(w)
 }
 function sync(w=s){
  const e=w.en01
  if(!e||!w.mx)return
  for(const k of liquids){
   const want=w.mx.stock[k]||0
   check(Number.isSafeInteger(want)&&want>=0&&want<=1000,'Invalid bucket count')
   const have=e.buckets.filter(x=>x.kind===k)
   while(have.length<want){const b={uid:'pail.'+e.next++,kind:k};have.push(b);e.buckets.push(b)}
   while(have.length>want){const b=have.pop();e.buckets.splice(e.buckets.indexOf(b),1)}
  }
 }
 function changeBucket(k,out){
  stamp=''
  const b=s.en01.buckets.find(x=>x.kind===k)
  if(b){b.kind=out;s.en01.buckets.splice(s.en01.buckets.indexOf(b),1);s.en01.buckets.unshift(b)}return b?.uid
 }
 function base(w,uid){
  if(kit.includes(uid))return uid
  if(w.en01.buckets.some(x=>x.uid===uid))return 'bucket'
  return w.inventoryState.instances[uid]?.templateId
 }
 const bag=(w,uid)=>w.inventoryState.inventories.bag.instanceIds.includes(uid)
 function live(uid){
  const x=s.inventoryState.instances[uid]
  return x?bag(s,uid)&&x.identified&&x.currentCondition!==0:kit.includes(uid)?s.mx?.stock[uid]>0:s.en01.buckets.some(b=>b.uid===uid)
 }
 function spell(p){
  if(compiled.has(p))return compiled.get(p)
  check(/^[a-zA-Z0-9 ._'-]{1,40}$/.test(p.name)&&typeof p.name==='string'&&num(p.cost,.01,100000))
  if(p.recipe!==undefined){
   const src=Craft.library().find(a=>a.name===p.recipe)
   check(p.trigger==='use'&&src&&!p.rows,'Unknown item recipe')
   const data={...src,id:'en.'+p.id,name:p.name,cost:p.cost}
   compiled.set(p,data);return data
  }
  check(Array.isArray(p.rows)&&p.rows.length>=1&&p.rows.length<=8&&p.rows.every(r=>typeof r.effect==='string'&&Object.hasOwn(MagicCore.effects,r.effect)&&typeof (r.parameter??'')==='string'&&(r.parameter||'').length<=64))
  const a=MagicCore.compile({...p,id:'en.'+p.id})
  check(a.rows.every(r=>r.def.op!=='adapter'||p.trigger==='use'&&(Matter.spec(r.def.id)||Craft.field[r.def.id])),'Surface magic requires a terrain binding')
  if(p.trigger!=='use')check(a.mode==='single'&&a.rows.every(r=>r.shape==='self'||['strike','critical','power','kill','hurt','block','parry'].includes(p.trigger)),'Automatic powers need a valid recipient')
  compiled.set(p,a);return a
 }
 function validate(w){
  const e=w.en01;if(e===undefined)return
  check(e&&typeof e==='object'&&Object.keys(e).every(k=>['version','bindings','next','buckets','demo','staff'].includes(k)))
  for(const k of ['staff','demo'])if(e[k]!==undefined)check(typeof e[k]==='string'&&e[k].length<100)
  check(e?.version===1&&Array.isArray(e.bindings)&&e.bindings.length<=2048&&Array.isArray(e.buckets)&&e.buckets.length<=3000&&Number.isSafeInteger(e.next)&&e.next>=1)
  const used=new Set()
  for(const b of e.buckets){check(/^pail\.[1-9]\d*$/.test(b.uid)&&+b.uid.slice(5)<e.next&&!used.has(b.uid)&&liquids.includes(b.kind));used.add(b.uid)}
  if(w.mx)for(const k of liquids)check(e.buckets.filter(b=>b.kind===k).length===(w.mx.stock[k]||0),'Bucket count mismatch')
  used.clear()
  for(const b of e.bindings){if(b.saga!==undefined)Legacies.validate(b);
   check((b.title===undefined||typeof b.title==="string"&&/^[a-zA-Z0-9 ._-]{1,40}$/.test(b.title))&&(b.sealed===undefined||typeof b.sealed==="boolean"))
   check(b.broken===undefined||typeof b.broken==="boolean")
   check(typeof b.uid==='string'&&!used.has(b.uid)&&typeof b.base==='string'&&base(w,b.uid)===b.base&&num(b.capacity,1,1e6)&&num(b.charge,0,b.capacity)&&Array.isArray(b.properties)&&b.properties.length>0&&b.properties.length<=16,'Invalid binding or charge')
   used.add(b.uid)
   const item=w.inventoryState.instances[b.uid]
   if(item)for(const prop of b.properties)check(!Implements.rule(item,prop,b.properties.length),'Invalid consumable binding')
   const ids=new Set()
   for(const p of b.properties){
    check(typeof p.id==='string'&&/^[a-z0-9_-]{1,32}$/.test(p.id)&&!ids.has(p.id)&&conditions.includes(p.when??'always'))
    ids.add(p.id)
    if(p.trigger==='wear')check(mods.includes(p.mod)&&num(p.value,-1000,1000)&&['add','strongest','replace'].includes(p.stack??'add'))
    else {check(triggers.includes(p.trigger));spell(p)}
   }
  }
  for(const k of w.mx?.slots||[])if(k?.startsWith('e:'))check(/^e:[a-zA-Z0-9.:-]+#[a-zA-Z0-9_-]+$/.test(k),'Invalid power shortcut')
 }
 function bind(uid,capacity,properties){
  migrate(s);if(Implements.paper(uid))capacity=1;const b={uid,base:base(s,uid),capacity,charge:capacity,properties:JSON.parse(JSON.stringify(properties))}
  const x=s.inventoryState.instances[uid]
  check(live(uid)&&(!x||x.templateId==='MX-I131'||x.quantity===1&&CAT.templates[x.templateId].stackPolicy==='individual'),'Choose a single intact host')
  validate({...s,en01:{...s.en01,bindings:[...s.en01.bindings,b]}})
  s.en01.bindings.push(b);stamp='';return b
 }
 function test(c,ctx={},b){
  switch(c){
   case undefined:case 'always':return true
   case 'healthy':return s.hp>=s.maxHP*.9
   case 'lowCharge':return !!b&&b.charge<=b.capacity*.25
   case 'outOfMagicka':return s.sp<=0
   case 'rested':return s.fatigue>=9
   case 'still':return !test('moving')
   case 'day':return s.hours%24>=6&&s.hours%24<18
   case 'night':return !test('day')
   case 'injured':return s.hp<s.maxHP
   case 'critical':return s.hp<=s.maxHP*.25
   case 'exhausted':return s.fatigue<3
   case 'fullCharge':return b.charge>=b.capacity
   case 'wet':return !!MX.fluid(MaxxiaEngine.mxRead?.([Math.floor(s.x),Math.floor(s.feet),Math.floor(s.y)]))
   case 'moving':return ['KeyW','KeyA','KeyS','KeyD'].some(k=>keys.has(k))
   case 'undead':return !!ctx.target&&Pact.permits({def:{key:'turn-undead'}},ctx.target)
   case 'beast':return ctx.target?.group==='beast'
   case 'stone':return [6,10,11,12,15,16,24,6820,6821,6822].includes(ctx.material)
   case 'wood':return [13,14,17,18].includes(ctx.material)
   case 'sand':return ctx.material===3
   case 'power':return !!ctx.power
   default:return false
  }
 }
 function worn(){return new Set(Object.values(s.inventoryState.equipment).filter(Boolean))}
 function active(){
  if(owner!==s){owner=s;stamp='';previous=worn();low=s.hp<=s.maxHP*.25;flash={};clock=0}
  const a=s.mx,k=a&&!a.manual?a.slots[a.index]:null
  const key=[s.inventoryState.revision,k,a?.slots[9],a?.manual,s.en01.bindings.length,...Object.values(s.inventoryState.equipment)].join('/')
  if(key!==stamp){
   const ids=worn()
   for(const v of [k,a&&!a.manual?a.slots[9]:null]){
    if(kit.includes(v))ids.add(v)
    if(liquids.includes(v))ids.add(s.en01.buckets.find(b=>b.kind===v)?.uid)
   }
   cache=s.en01.bindings.filter(b=>ids.has(b.uid));stamp=key
  }
  return cache
 }
 // Worn properties are evaluated against live conditions, independent of the item reservoir.
 function bonus(key,ctx={},w=s){
  if(!w?.en01||w!==s||!w.en01.bindings.length)return 0
  let sum=0,strong=0,last
  for(const b of active())if(!b.sealed&&live(b.uid))for(const p of b.properties){
   if(key==='mining'&&'tool' in ctx&&kit.includes(b.uid)&&ctx.tool!==b.uid)continue
   if(p.trigger!=='wear'||p.mod!==key||!test(p.when,ctx,b))continue
   if(p.stack==='strongest'){if(Math.abs(p.value)>Math.abs(strong))strong=p.value}
   else if(p.stack==='replace')last=p.value
   else sum+=p.value
  }
  const n=last??(sum+strong)
  return Math.max(key==='pace'?-.5*100:-1000,Math.min(1000,n))
 }
 function spend(b,p,n,rate=0){
  if(!live(b.uid)||p.trigger==='use'&&!test(p.when,{},b)||b.charge+1e-8<n)return false
  const old=b.charge;b.charge=Math.max(0,Math.round((old-n)*1e6)/1e6)
  if(Implements.paper(b.uid)){Implements.consume(b.uid);Soul.practice(1);return true}
  if(n>0){Armory.observe(b,p,n);Soul.practice(rate?n/rate:1);if(b.saga)Legacies.used(b,rate?n/rate:1)}
  if(old>0&&!b.charge){if(busy)pending.add(b.uid);else emit('depleted',{uid:b.uid})}
  return true
 }
 const pending=new Set()
 function emit(trigger,ctx={}){
  if(busy||!s?.en01||s.hp<=0||ctx.secondary)return 0
  busy=true;let count=0
  try{
   for(const b of ctx.uid?s.en01.bindings.filter(b=>b.uid===ctx.uid):active()){
    if(b.sealed)continue
    if(!live(b.uid)&&!['break','remove'].includes(trigger))continue
    for(const p of b.properties){
     if(p.trigger!==trigger||!test(p.when,ctx,b)||count>=16)continue
     const sp=spell(p)
     if(!ctx.target&&sp.rows.some(r=>r.shape!=='self'))continue
     if(!['depleted','break','remove'].includes(trigger)&&!spend(b,p,Soul.cost(p.cost)))continue
     MS.enchantPulse(sp,ctx.target,b.uid);count++
    }
   }
  }finally{busy=false;for(const uid of [...pending]){pending.delete(uid);emit('depleted',{uid})}}
  return count
 }
 function hit(uid,id,damage,power=false,critical=false,dead=false){
  if(!uid||!id||damage<=0||!s.en01?.bindings.some(b=>b.uid===uid))return
  const body=Pact.bodies(s.x,s.y,46).find(b=>b.id===id)
  const target=body?Pact.target(body):Pact.resolve(id)
  const ctx={uid,target,power}
  emit('strike',ctx);if(power)emit('power',ctx);if(critical)emit('critical',ctx);if(dead)emit('kill',ctx)
 }
 function reconcile(before,after){
  if(!s.en01)return
  for(const b of s.en01.bindings){
   if(!before.instances[b.uid]||after.instances[b.uid])continue
   emit('break',{uid:b.uid})
   if(s.mx)s.mx.slots=s.mx.slots.map(k=>k?.startsWith('e:'+b.uid+'#')?null:k)
  }
  s.en01.bindings=s.en01.bindings.filter(b=>!before.instances[b.uid]||after.instances[b.uid])
  stamp=''
 }
 function section(){
  const list=powers()
  return !list.length?'':'<strong>Item powers · Charge / Cost</strong>'+list.map(a=>'<div class="uspell" data-mx="'+esc(a.key)+'" title="'+esc(a.uid)+'">'+button('✦ '+esc(a.label)+' <b>'+Math.floor(a.charge)+' / '+a.cost+(a.sp?.channel?'/s':'')+'</b>',()=>Craft.book(a.key))+'</div>').join('')
 }
 function describe(uid){
  const b=lookup(uid)
  if(!b)return ''
  if(b.sealed)return 'Unidentified enchantment · Appraise in Enchanting'
  if(Implements.paper(uid))return 'Single use · '+(b.title||b.properties[0].name)+' · Assign from the spellbook'
  return [...(b.title?[b.title]:[]),...Legacies.lines(b),'Charge '+Math.floor(b.charge)+' / '+b.capacity,...b.properties.map(p=>(p.trigger==='wear'?String(p.mod).replace(/[-_]/g,' ').replace(/^./,v=>v.toUpperCase())+' '+(p.value>0?'+':'')+p.value:p.name+' · '+({use:'On use',hit:'On hit',strike:'On strike',wear:'When worn'}[p.trigger]??p.trigger))+(p.when?' · '+p.when:''))].join('\n')
 }
 function react(event,id){
  if(!s.en01?.bindings.length)return
  const t=id&&Pact.bodies(s.x,s.y,46).find(b=>b.id===id)
  emit(event,{target:t?Pact.target(t):undefined})
 }
 function tick(dt){
  Soul.observe()
  if(!s.en01)migrate(s)
  active();clock+=dt;Implements.tick(dt)
  if(!s.en01.bindings.length)return
  const now=worn()
  if(s.en01.bindings.length)for(const b of s.en01.bindings){
   const x=s.inventoryState.instances[b.uid]
   const broken=x?.currentCondition===0||kit.includes(b.uid)&&s.mx.stock[b.uid]===0
   if(broken&&!b.broken)emit('break',{uid:b.uid})
   if(broken)b.broken=true;else delete b.broken
  }
  for(const uid of previous)if(!now.has(uid))emit('remove',{uid})
  for(const uid of now)if(!previous.has(uid))emit('equip',{uid})
  previous=now
  if(!low&&test('critical'))emit('lowHealth')
  low=test('critical')
  if(s.hp<=0)return
  for(const [stat,key,max,scale] of [['hp','healthRate',s.maxHP,1],['sp','manaRate',s.maxSP,1],['fatigue','fatigueRate',12,12/Traits.max()]]){
   const n=bonus(key)
   if(n)s[stat]=Math.max(0,Math.min(max,s[stat]+n*dt*scale))
  }
 }
 function powers(only){
  if(!s?.en01)return []
  ITExpansion.ensureScrolls();
  const out=[]
  const push=(uid,id,name,charge,cost,run,sp)=>{
   const key='e:'+uid+'#'+id
   if(only&&only!==key)return
   const x=s.inventoryState.instances[uid],kind=s.en01.buckets.find(b=>b.uid===uid)?.kind||uid
   const host=x?materialName(x):Runes.virtual(uid)?.label||kind
   out.push({key,uid,name,charge,cost,run,sp,x,kind,host,label:name.startsWith(host+' · ')?name:host+' · '+name})
  }
  const uid=only?.slice(2).split('#')[0]
  for(const b of only?[lookup(uid)]:s.en01.bindings)if(b&&!b.sealed&&live(b.uid))for(const p of b.properties)if(p.trigger==='use'){
   const sp={...spell(p),cost:Implements.paper(b.uid)?1:Soul.cost(p.cost)}
   push(b.uid,p.id,b.title?b.title+" · "+p.name:p.name,Implements.paper(b.uid)?1:b.charge,sp.cost,hand=>{
    if(!test(p.when,{},b))return note('Requires '+p.when)
    if(!s.inventoryState.instances[b.uid])flash[hand]=clock+.35
    MS.itemCast(sp,hand,b.uid,()=>live(b.uid)&&test(p.when,{},b)?b.charge:0,n=>{const ok=spend(b,p,n,sp.channel?sp.cost:0);if(ok&&n>0&&p.id==='arm07survey')POI.reveal();return ok},get(only||"e:"+b.uid+"#"+p.id))
   },sp)
  }
  for(const k of only?[uid]:invIds('bag')){
   const x=s.inventoryState.instances[k]
   if(!x||!live(k))continue
   for(const d of mi16PropertyList(x,'on-use'))push(k,d.id,d.displayName.replace('{item}','').trim(),x.metadata.enchant15.charges,1,()=>mi15Cast(k,null,d.id))
   const a=mi17Def(x)
   if(a?.trigger==='on-use')push(k,'relic',a.name,x.metadata.legend17.charges,1,()=>{if(!mi17Invoke(k))note('Relic conditions unmet')})
   if(mi06Wand(x)&&!lookup(k))push(k,'mend','Restore Health',x.charges,1,()=>{if(s.hp<s.maxHP)commitItem({type:'wandUse',uid:k},mi06WandChange);else note('Already healthy')})
  }
  return out
 }
 const get=k=>k?.startsWith('e:')?powers(k)[0]:null
 function use(k,hand){
  if(hand==='off'&&offhandReserved())return offhandDenied();
  const a=get(k)
  if(!a)return note('Item unavailable')
  if(!a.sp&&a.charge<a.cost)return note('Item depleted')
  if(!a.sp){a.run(hand);if(get(k)?.charge<a.charge)Implements.cast(hand,a);return}
  a.run(hand)
 }
 function current(hand){
  if(hand==='off'&&offhandReserved())return null;
  const a=s?.mx
  if(!a||grip||mi20ActiveKind()||a.manual&&(hand==='main'||!s.ready&&!s.flags.magicReady))return null
  return get(a.slots[hand==='off'?9:a.index])
 }
 function paint(c,w,h){
  if(!c.drawImage||!s)return
  Implements.paint(c,w,h)
  for(const hand of ['main','off']){
   const a=current(hand);if(!a||a.x)continue
   const side=hand==='main'?1:-1,size=h*.29,t=Math.max(0,(flash[hand]||0)-clock)
   c.save();c.imageSmoothingEnabled=false;c.translate(w*.5+side*(w*.30-34*h/216),h*(.665-t*.1)+2*Math.sin(clock*3));c.scale(side,1)
   c.rotate(-.15+t*.7)
   {
    c.scale(size/32,size/32)
    if(liquids.includes(a.kind)){
     c.fillStyle='#39444c';c.fillRect(-11,0,22,20);c.fillStyle='#acbfc0';c.fillRect(-10,3,20,14);c.fillStyle=a.kind==='water'?'#349be0':a.kind==='lava'?'#ff6622':'#263341';c.fillRect(-9,1,18,4)
    }else{
     c.fillStyle='#976035';c.fillRect(-2,2,5,42);c.fillStyle='#becad0'
     if(a.kind==='hammer')c.fillRect(-10,0,20,11)
     else if(a.kind==='axe'){c.fillRect(-5,0,11,10);c.fillRect(-12,-2,8,16)}
     else if(a.kind==='shovel'){c.fillRect(-8,1,16,11);c.fillRect(-4,-2,8,4)}
     else{c.fillRect(-12,0,24,5);c.fillRect(-14,3,5,6);c.fillRect(10,3,5,6)}
    }
   }
   c.restore()
   if(t>0){c.save();c.fillStyle='#fff5c8';c.globalAlpha=Math.min(1,t*4);c.fillRect(w*.5+side*(w*.30-34*h/216)-4,h*.665-4,8,8);c.restore()}
  }
 }
 function install(){
  if(Meridian.area()!==6)return
  MX.state();migrate(s);sync()
  const add=(uid,props)=>{if(!s.en01.bindings.some(b=>b.uid===uid))bind(uid,200,props)}
  const power=(id,name,effect,power,shape,mode='single',cost=5)=>({id,name,trigger:'use',mode,cost,rows:[{effect,power,shape,range:shape==='self'?0:16,width:.6}]})
  let sword=s.en01.demo
  if(!sword){
   sword=MaxxiaItemCore.issue(CAT,s.inventoryState,'bag','MX-D-sword',{owner:'player'})
   s.inventoryState.revision++;s.en01.demo=sword
  }
  if(live(sword))add(sword,[power('ember','Ember Dart','III.014',12,'projectile'),power('surge','Storm Current','III.015',15,'beam','continuous',8),{...power('frost','Cold Edge','III.016',6,'touch','single',2),trigger:'strike'},{id:'dusk',trigger:'wear',mod:'Strength',value:8,when:'night'}])
  if(!s.en01.staff){
   s.en01.staff=MaxxiaItemCore.issue(CAT,s.inventoryState,'bag','MX-D-staff',{owner:'player'})
   s.inventoryState.revision++
  }
  if(live(s.en01.staff))add(s.en01.staff,[{id:'stone',trigger:'use',name:'Rampart',recipe:'Battlement',cost:12},power('frost','Winter Lance','III.016',16,'projectile','charged',8)])
  if(s.mx.stock.pickaxe<1)s.mx.stock.pickaxe=240
  add('pickaxe',[power('spark','Quarry Spark','III.015',8,'projectile'),{id:'fast',trigger:'wear',mod:'mining',value:50,when:'stone'},{...power('breath','Catch Breath','III.077',10,'self','single',1),trigger:'mine'}])
  const b=s.en01.buckets[0]
  if(b)add(b.uid,[power('jet','Boiling Jet','III.014',10,'beam','continuous',6)])
  const ring=invIds('bag').find(k=>base(s,k)==='MX-Test-Renewal')
  if(ring)add(ring,[power('heal','Renew','III.075',15,'self'),{id:'guard',trigger:'wear',mod:'protection',value:10,when:'injured',stack:'strongest'}])
  for(const b of s.en01.bindings)if([sword,s.en01.staff,'pickaxe',ring,s.en01.buckets[0]?.uid].includes(b.uid))b.charge=b.capacity
  checkpoint();Craft.book(s.spell,'Training bindings ready. Scroll down to Item powers.','All','Item powers')
 }
 return {lookup,invalidate(){stamp="";length=-1},test,spell,live,reconcile,section,describe,react,migrate,sync,changeBucket,validate,bind,bonus,emit,hit,tick,get,powers,use,current,paint,install,triggers,mods,conditions,get effects(){return MagicCore.effects}}
})();
