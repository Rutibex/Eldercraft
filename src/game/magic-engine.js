// MS01. No DOM, rendering, inventory or global player dependencies.
const MagicCore=(()=>{
 const schools=Object.freeze(['Alteration','Destruction','Illusion','Mysticism','Restoration','Conjuration'])
 const modes=Object.freeze(['single','continuous','charged','sustained','ritual','reactive'])
 const shapes=Object.freeze('self touch projectile beam cone sphere burst ground chain wall line cylinder ring dome box rain cloud cloak rune wave voxel'.split(' '))
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const num=(v,l,h)=>{check(Number.isFinite(v)&&v>=l&&v<=h,'Invalid spell value');return v}
 const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k),dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0)
 const distance=(a,b)=>Math.hypot(...add(a,b,-1))
 const unit=d=>{let n=Math.hypot(...d);return n?d.map(x=>x/n):[1,0,0]}
 const slug=x=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-')
 const defs=new Map()
 function register(id,name,school,kind='Native'){
  check(!defs.has(id)&&schools.includes(school),'Duplicate or invalid effect '+id)
  const n=slug(name),family=n.split('-')[0]
  const resource=/^(drain|absorb|damage|restore|fortify)-(health|magicka|fatigue)$/.exec(n)
  const element=/^(fire|shock|frost|sun)-damage$/.exec(n)?.[1]||({poison:'poison',paralyze:'paralysis'})[n]||'magicka'
  const status=['core.raise','core.transform','III.022','III.026','III.037','III.038','III.085','III.089'].includes(id)||/^(resist-|weakness-|fortify-|drain-|shield$|fire-shield|frost-shield|lightning-shield|silence$|sound$|blind$|sanctuary$|paralyze$|invisibility$|chameleon$|night-eye$|reflect$|spell-absorption$|ward$|muffle$|stunted-magicka|feather$|burden$|light$|jump$|levitate$|slow-fall$|water-|swift-swim|charm$|calm-|frenzy-|rally-|demoralize-|command-|turn-undead|soultrap|detect-|bound-|summon-|anchor$|corprus$|vampirism$)/.test(n)
  let op=kind==='Reserve'||/do-not-use|poison-info/.test(n)?'reserved':
   resource&&['restore','damage','absorb'].includes(family)?family:
   /^(fire-damage|frost-damage|shock-damage|poison|sun-damage)$/.test(n)?'damage':
   ['III.074','III.078'].includes(id)||n==='dispel'||n.startsWith('cure-')||n==='remove-curse'?'cleanse':
   status?'status':'adapter'
  if(id.startsWith('MX.'))op='adapter'
  const hostile=!id.startsWith('MX.')&&/^(weakness|damage|absorb|drain|poison|silence|sound|blind|paralyze|burden|disintegrate|demoralize|frenzy|command|soultrap|turn|sun-damage|fire-damage|shock-damage|frost-damage)/.test(n)
  defs.set(id,Object.freeze({id,name,school,kind,op,hostile,element,stat:resource?.[2]||'health',key:n,
   base:op==='reserved'?0:family==='summon'?9:family==='bound'?5:op==='adapter'?4:op==='status'?1.6:op==='absorb'?2:1,
   stack:/^(fortify|weakness|drain)/.test(n)?'add':'strongest'}))
 }
 for(const row of MSIndex)register(...row)
 for(const [k,name] of [['ignite','Ignite'],['lift','Lift'],['hurl','Hurl'],['pillar','Pillar'],['dig','Dig'],['rain-sand','Sand fall'],['rain-gravel','Gravel fall']])register('MX.'+k,name,k==='ignite'||k==='dig'?'Destruction':'Alteration','Voxel')
 for(const [key,name,school] of [['heat','Kindle',1],['cold','Quench',0],['rain','Soak',4],['wind','Move Object',0],['use','Activate Mechanism',3],['break','Fracture Structure',1],['repair','Repair Structure',4]])register('field.'+key,name,schools[school],'Field')
 for(const [id,name,school] of [['ward','Ward',4],['muffle','Muffle',2],['force','Force',0],['anchor','Anchor',5],['trap','Trap',3],['disarm','Disarm',1],['teleport','Teleport',3],['weather','Weather',0],['transform','Transform',0],['dash','Dash',0],['raise','Reanimate',5],['slow','Slow Time',3]])register('core.'+id,name,schools[school])
 function compile(spec){
  const {id,mode='single',rows}=spec
  check(typeof id==='string'&&/^[\w.-]{1,72}$/.test(id)&&modes.includes(mode)&&Array.isArray(rows)&&rows.length>0&&rows.length<=8,'Invalid spell')
  const channel=['continuous','sustained'].includes(mode)
  const effects=rows.map(r=>{
   const def=defs.get(r.effect),shape=r.shape??'self'
   check(def&&def.op!=='reserved'&&shapes.includes(shape),'Unknown or reserved effect / shape')
   const min=num(r.min??r.power??1,0,10000),max=num(r.max??min,min,10000)
   const duration=num(r.duration??(def.op==='status'?10:0),0,86400)
   const range=num(r.range??(shape==='self'?0:10),0,128),radius=num(r.radius??2,0,64)
   const width=num(r.width??1,.01,64),height=num(r.height??3,.01,64),angle=num(r.angle??55,1,180)
   const limit=num(r.limit??(shape==='chain'?4:32),1,128)
   const filter=r.filter??(shape==='self'?'self':def.hostile?'enemy':'ally')
   check(['self','all','enemy','ally','terrain','object'].includes(filter)&&Number.isInteger(limit),'Invalid target selector')
   const stack=r.stack??def.stack
   check(['strongest','add','replace','refresh'].includes(stack),'Invalid stacking')
   const area=['self','voxel','touch','beam','projectile','line'].includes(shape)?1:shape==='cone'?1+angle/100:shape==='chain'?1+limit*.25:['wall','box'].includes(shape)?1+width*height*.05:1+radius*.22
   const density=['beam','line','wave','projectile'].includes(shape)?Math.sqrt(width):1
   let cost=def.base*(.5+(min+max)*.066)*(1+range/40)*area*density*(channel?1:1+duration*.045)
   if(shape==='self'&&['III.076','III.081'].includes(def.id))cost=Math.max(cost,(def.id==='III.076'?1.2:.12)*max*(channel?1:Math.max(1,duration)))
   if(def.id==='III.130')cost*=.5
   if(['III.045','III.039'].includes(def.id)&&!channel)cost+=duration*.35
   return Object.freeze({def,shape,min,max,duration,range,radius,width,height,angle,limit,filter,stack,cost,parameter:String(r.parameter??'').slice(0,64)})
  })
  const cost=num(spec.cost??Math.max(1,Math.ceil(effects.reduce((a,r)=>a+r.cost,0))),0,1e6)
  return Object.freeze({id,name:spec.name||id,mode,channel,rows:Object.freeze(effects),cost,wind:num(spec.wind??(mode==='ritual'?2:1.4),.1,120),cooldown:num(spec.cooldown??.45,0,120),event:spec.event||'hit',difficulty:num(spec.difficulty??cost,0,1e6)})
 }
 function chance(sp,a){
  const skill=Math.min(...sp.rows.map(r=>a.skills?.[r.def.school]??0))
  return clamp(Math.round((55+skill*1.45+(a.will??40)*.2+(a.luck??40)*.1-sp.difficulty-(a.noise||0))*(.75+.5*clamp(a.stamina??1,0,1))+(sp.lvChance??0)),5,100)
 }
 function select(r,ctx){
  if(r.shape==='self')return [ctx.caster]
  const {caster:c,targets=[],clear=()=>true}=ctx,o=c.pos,d=unit(ctx.dir||[1,0,0])

  const end=add(o,d,r.range),aim=ctx.point&&distance(ctx.point,o)<=r.range+.001?ctx.point:end
  const side=unit([-d[2],0,d[0]]),ahead=[side[2],0,-side[0]]
  const valid=t=>ctx.permits&&!ctx.permits(r,t)?false:r.filter==='self'?t.id===c.id:r.filter==='all'?true:r.filter==='enemy'?t.team!==c.team:r.filter==='ally'?t.team===c.team:t.kind===r.filter
  const list=targets.filter(t=>valid(t)&&t.pos&&t.alive!==false)
  if(r.shape==='chain'){
   let p=o,hit=[]
   while(hit.length<r.limit){
    const next=list.filter(t=>!hit.includes(t)&&distance(p,t.pos)<=(hit.length?r.radius:r.range)&&clear(p,t.pos)).sort((a,b)=>distance(a.pos,hit.length?p:aim)-distance(b.pos,hit.length?p:aim))[0]
    if(!next)break
    hit.push(next);p=next.pos
   }
   return hit
  }
  const focus=['sphere','ground','wall','cylinder','ring','dome','box','rain','cloud','rune','voxel'].includes(r.shape)
  if(focus&&!clear(o,aim))return []
  return list.filter(t=>{
   const v=add(t.pos,o,-1),dist=Math.hypot(...v),f=dot(v,d),rad=t.radius??0
   const u=add(t.pos,aim,-1),h=Math.hypot(u[0],u[2]),a=Math.hypot(...u),R=r.radius+rad
   const front=f>=0&&f<=r.range+rad,cross=Math.sqrt(Math.max(0,dist*dist-f*f))
   let ok=false
   switch(r.shape){
    case 'touch':ok=front&&dist<=Math.min(2,r.range)+rad&&cross<=rad+.45;break
    case 'line':case 'beam':case 'projectile':ok=front&&cross<=rad+r.width/2;break
    case 'cone':ok=front&&dist<=r.range+rad&&cross<=f*Math.tan(r.angle*Math.PI/360)+rad;break
    case 'sphere':case 'cloud':ok=a<=R;break
    case 'burst':case 'cloak':ok=dist<=R;break
    case 'ground':ok=h<=R&&Math.abs(u[1])<=1+rad;break
    case 'rain':case 'cylinder':ok=h<=R&&u[1]>=-rad&&u[1]<=r.height+rad;break
    case 'dome':ok=a<=R&&u[1]>=-rad;break
    case 'ring':ok=Math.abs(h-r.radius)<=r.width/2+rad&&Math.abs(u[1])<=r.height;break
    case 'box':case 'wall':ok=Math.abs(dot(u,side))<=r.width/2+rad&&Math.abs(dot(u,ahead))<=(r.shape==='wall'?.5:R)+rad&&u[1]>=-rad&&u[1]<=r.height+rad;break
    case 'rune':ok=h<=R&&Math.abs(u[1])<=.5+rad;break
    case 'wave':ok=front&&Math.abs(f-r.range*(ctx.phase??1))<=r.width+rad&&cross<=R;break
    case 'voxel':ok=t.pos.every((n,i)=>Math.floor(n)===Math.floor(aim[i]));break
   }
   return ok&&clear(focus?aim:o,t.pos)
  }).sort((a,b)=>distance(o,a.pos)-distance(o,b.pos)).slice(0,['touch','projectile','voxel'].includes(r.shape)?1:r.limit)
 }
 function value(list,key,id){
  let sum=0,best=0
  for(const e of list)if(e.target===id&&e.key===key&&e.left>0){
   if(e.stack==='add')sum+=e.amount;else best=Math.max(best,e.amount)
  }
  return sum+best
 }
 function create(port={},active=[]){
  // Source adapters own attribution, charge pools and target queries.
  // Use a separate slot for each independent source on a shared simulation.
  function source({id,kind,resolve,aim=()=>({}),guaranteed=false}){
   check(['actor','monster','enchantment','trap','power'].includes(kind)&&typeof resolve==='function'&&typeof id==='string'&&id.length,'Invalid spell source')
   const slot=kind+':'+id
   const context=()=>({...aim(),caster:resolve(),source:kind,guaranteed})
   return Object.freeze({start:sp=>start(slot,sp,context),release:()=>release(slot),cancel:()=>end(slot,'cancel'),signal:event=>trigger(event,slot)})
  }
  const hands=new Map(),cool=new Map(),rand=port.random??Math.random
  let lag=0
  const val=(t,key)=>value(active,key,t.id)+(t.id==="player"?port.passive?.(key)??0:0)
  const events=x=>port.event?.(x)
  function adjust(t,stat,n,kind,src){
   if(port.adjust)return port.adjust(t,stat,n,kind,src)
   const old=t[stat]??0
   t[stat]=clamp(old+n,0,t.max?.[stat]??1e9)
   return t[stat]-old
  }
  function apply(e,dt,t,c){
   if(!t)return
   const def=defs.get(e.effect)
   if(def.op==='damage'||def.op==='restore'||def.op==='absorb'){
    const n=adjust(t,def.stat,(def.op==='restore'?1:-1)*e.amount*dt,def.element,c)
    if(def.op==='absorb'&&c&&n<0)adjust(c,def.stat,-n,def.element,c)
   }else if(def.op==='cleanse'){
    for(let i=active.length-1;i>=0;i--){
     const a=active[i]
     const curse=e.key==='remove-curse'&&['curse','vampirism','corprus','stunted-magicka','transform'].includes(a.key)
     const matches=e.key.startsWith('cure-')&&a.key===e.key.slice(5).replace('paralyzation','paralyze')
     if(a.target===t.id&&(e.key==='dispel'||matches||curse)){active.splice(i,1);port.expire?.(a)}
    }
   }else port.apply?.(e,t,c,dt)
  }
  function pulse(sp,ctx,power=1,dt=1){
   const jobs=[]
   if(!ctx.impact)port.beginPulse?.(sp,ctx,dt)
   if(sp.rows.some(r=>r.def.op==='adapter'&&!port.apply))throw Error('Effect requires an adapter')
   for(const [index,r] of sp.rows.entries()){
    if(ctx.impact && ctx.impact.index!==index)continue
    if(!ctx.impact && port.emit?.(sp,r,index,ctx,power,dt))continue
    const amount=(r.min+(r.max-r.min)*rand())*power
    for(const target of ctx.impact?[ctx.impact.target]:select(r,ctx)){
     if(!ctx.impact)port.contact?.(r,ctx,target)
     let t=target,c=ctx.caster,n=amount
     if(r.def.hostile&&t.id!==c.id){
      if(val(t,'ward')>=n&&n>0){events('blocked');continue}
      if(rand()*100<val(t,'spell-absorption')){adjust(t,'magicka',sp.cost*dt/sp.rows.length,'magicka',c);continue}
      if(rand()*100<val(t,'reflect'))[c,t]=[t,c]
      const k=r.def.element
      const resist=(t.resist?.[k]||0)+val(t,'resist-'+k)-val(t,'weakness-to-'+k)
      n*=clamp(1-resist/100,0,3)
      if(!n)continue
     }
     const key=r.def.key+(r.parameter?'/'+r.parameter:'')
     const e={source:c.id,target:t.id,spell:sp.id,index,effect:r.def.id,key,amount:n,stack:r.stack,left:sp.channel&&r.def.op==='status'?.21:r.duration,origin:ctx.source??'actor'}
     jobs.push({e,t,c,r})
    }
   }
   for(const {e,t,c,r} of jobs){
    if(port.accept&&!port.accept(e,t,c))continue
    if(r.def.op==='adapter'){port.apply?.(e,t,c,dt,ctx,r);continue}
    if(r.def.op==='cleanse'){apply(e,1,t,c);port.cleanse?.(e,t);continue}
    if(r.def.op==='status'||!sp.channel&&e.left>0){
     e.left=Math.max(.1,e.left)
     const i=active.findIndex(a=>a.target===e.target&&a.key===e.key&&(e.stack==='replace'||a.source===e.source&&a.spell===e.spell&&a.index===e.index))
     if(i>=0){port.expire?.(active[i]);if(e.stack==='refresh')e.amount=active[i].amount;active[i]=e}
     else if(active.length<512)active.push(e)
     if(r.def.op==='status'&&active.includes(e))port.status?.(e,t,c)
    }else apply(e,dt,t,c)
   }
   events({spell:sp.id,hits:jobs.length})
   return jobs.length
  }
  function end(hand,reason){
   const h=hands.get(hand);if(!h)return
   hands.delete(hand);cool.set(hand,h.sp.cooldown);port.end?.(hand,reason)
  }
  const get=h=>h.snapshot??h.context()
  function pay(h,cost){
   const c=get(h).caster
   if(get(h).payItem)return get(h).payItem(cost)
   if((c.magicka??0)+1e-8<cost)return false
   if(cost)adjust(c,'magicka',-cost,'cost',c)
   return true
  }
  function fire(hand,h,scale=1){
   const ctx=get(h)
   if(port.prepare&&!port.prepare(h.sp,ctx)){end(hand,'invalid');return 'invalid'}
   if(!pay(h,h.sp.cost*scale)){end(hand,'empty');return 'empty'}
   pulse(h.sp,ctx,scale);end(hand,'cast');return 'cast'
  }
  function start(hand,sp,context){
   if(hands.has(hand)){if(hands.get(hand).sp.mode==='sustained'){end(hand,'toggle');return 'off'}return 'busy'}
   if(cool.get(hand)>0)return 'recovering'
   const h={context,sp,time:0},ctx=get(h),c=ctx.caster
   if(!Number.isFinite(c.magicka)||c.magicka<0)return 'empty'
   if(sp.rows.some(r=>r.def.op==='adapter'&&!port.apply))return 'unsupported'
   if(c.silenced||val(c,'silence')||val(c,'paralyze'))return 'silenced'
   if(c.magicka+1e-8<sp.cost*(sp.channel?.1:1))return 'empty'
   if(!ctx.guaranteed&&rand()*100>=chance(sp,c)){
    pay(h,Math.min(1,sp.cost,c.magicka));cool.set(hand,.42);return 'failed'
   }
   hands.set(hand,h)
   if(sp.mode==='single')return fire(hand,h)
   return sp.mode
  }
  function release(hand){
   const h=hands.get(hand);if(!h)return
   if(h.sp.mode==='charged'&&(get(h).caster.silenced||get(h).caster.alive===false))return end(hand,'interrupt')
   if(h.sp.mode==='charged')return fire(hand,h,1+Math.min(1,h.time/h.sp.wind))
   if(!['sustained','reactive'].includes(h.sp.mode))end(hand,'release')
  }
  function trigger(event,hand){
   const h=hands.get(hand)
   if(h?.sp.mode==='reactive'&&h.sp.event===event)return fire(hand,h)
  }
  function tick(dt){
   lag+=num(dt,0,60)
   while(lag>=.1-1e-9){
    lag-=.1
    for(const [k,v] of cool)if(v<=.100001)cool.delete(k);else cool.set(k,v-.1)
    for(let i=active.length-1;i>=0;i--){
     const e=active[i],def=defs.get(e.effect)
     if(def.op!=='status')apply(e,Math.min(.1,e.left),port.resolve?.(e.target),port.resolve?.(e.source))
     e.left-=.1;if(e.left<=1e-8){active.splice(i,1);port.expire?.(e)}
    }
    const groups=new Map()
    for(const [hand,h] of hands){
     h.snapshot=h.context()
     const c=h.snapshot.caster
     if(c.silenced||c.alive===false||val(c,'silence')||val(c,'paralyze')){end(hand,'interrupt');continue}
     h.time+=.1
     if(h.sp.mode==='ritual'&&h.time+1e-8>=h.sp.wind)fire(hand,h)
     if(h.sp.channel){
      const pool=h.snapshot.pool??c.id
      if(!groups.has(pool))groups.set(pool,[])
      groups.get(pool).push([hand,h])
     }
    }
    for(const group of groups.values()){
     const mana=group[0][1].context().caster.magicka,total=group.reduce((n,[,h])=>n+h.sp.cost*.1,0)
     const fraction=total?clamp(mana/total,0,1):1
     if(fraction>0){
      if(total&&!pay(group[0][1],total*fraction)){for(const [hand] of group)end(hand,'empty');continue}
      for(const [hand,h] of group)if(hands.has(hand))pulse(h.sp,get(h),1,.1*fraction)
     }
     if(total&&mana<=total+1e-8)for(const [hand] of group)end(hand,'empty')
    }
    for(const h of hands.values())h.snapshot=null
   }
  }
  return {cool,source,start,release,trigger,tick,pulse,active,hands,val,cancel:hand=>end(hand,'cancel'),interrupt(){for(const k of hands.keys())end(k,'interrupt')}}
 }
 return Object.freeze({compile,select,chance,create,value,schools,modes,shapes,effects:Object.freeze(Object.fromEntries(defs))})
})();
