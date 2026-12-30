
// AL03. Preview and commit share one evaluator. Only commit sees undiscovered traits.
const AL03=(()=>{
 const bottle='MX-AL03-draught',extract='MX-AL03-extract'
 const isBatch=x=>x?.templateId===bottle||x?.templateId===extract
 const effect=id=>AL01.effects[id]
 const key=n=>'AL-E'+String(n).padStart(3,'0')
 function check(v,msg){if(!v)throw Error(msg)}
 function install(templates){
  for(const id of [bottle,extract]){
   const {alchemy,...base}=templates['MX-P02']
   templates[id]={...base,id,displayName:id===bottle?'Field potion':'Sealed extract',tags:['AL03'],baseValue:12,weightGrams:180,provenance:{source:'AL03',legacyAlias:id}}
   uiArt[id]=iconFrame('<path fill="#bcc9b6" stroke="#2f2523" stroke-width="3" d="M23 5H41V14H38V23L51 37V53L44 60H20L13 53V37L26 23V14H23Z"/><path fill="'+(id===bottle?'#237ea1':'#863e91')+'" d="M17 39H47V51L42 56H22L17 51Z"/><path stroke="#ffe1a3" stroke-width="5" d="M25 8H39M22 42V50"/>')
  }
 }
 function match(ids,votes){
  const raw=Object.keys(votes).filter(k=>votes[k]>=2).sort()
  const kept=raw.filter(k=>!raw.includes(effect(k).opposite))
  const learned=Object.create(null)
  for(const id of ids)learned[id]=AL01.ingredients[id].traits.reduce((m,k,i)=>raw.includes(k)?m|(1<<i):m,0)
  return {raw,kept,learned}
 }
 function evaluate(st,uids,preview=false){
  check(Array.isArray(uids)&&uids.length>=2&&uids.length<=4,'Choose two to four portions.')
  const parts=uids.map(k=>{
   const x=st.instances[k]
   check(st.inventories.bag.instanceIds.includes(k)&&x?.owner==='player'&&!x.boundQuestId&&x.quantity>=1&&AL01.ingredients[x.templateId],'A portion is no longer available.')
   return x
  })
  const ids=parts.map(x=>x.templateId)
  check(new Set(ids).size===parts.length,'Choose different ingredients.')
  const grades=parts.map(x=>x.metadata.quality)
  const kit=AL02.kit(st),lab=AL02.plan(st,{fee:0},null,grades)
  check(kit[0],'Carry a mortar and pestle.')
  const votes=Object.create(null)
  let unknown=false
  for(const id of ids){
   const traits=preview?AL01.visible(s,id).map(e=>e?.id):AL01.ingredients[id].traits
   for(const k of traits)if(k)votes[k]=(votes[k]||0)+1;else unknown=true
  }
  const {raw,kept,learned}=match(ids,votes)
  const skill=s?.advancement?LVTree.effective(s,'Alchemy'):st.alchemy?.skill||0
  const mean=grades.reduce((a,b)=>a+b,0)/grades.length
  const base=Math.round(45+skill*.55+mean*14+kit[0].tier*5+lab.chance+lab.quality*35+Math.min(12,Math.max(0,Traits.bonus('Intelligence'))))
  const rows=kept.map(id=>{
   const e=effect(id),count=votes[id],harm=e.polarity==='harmful'
   const power=Math.min(250,Math.round((base+(count===4?25:count===3&&!e.seconds?12:0)+(harm?lab.venom*5:0))*(1+LVPerks.cap(harm?'brew.bad':'brew.good',.8))))
   const amount=Math.max(1,Math.round(e.base*power/100))
   const seconds=e.seconds?Math.max(1,Math.min(190,Math.round(e.seconds*power/100*(1+.25*(count-2))))):0
   return {id,count,power,amount,seconds}
  })
  return {ids,learned,rows,unknown,cancelled:raw.filter(k=>!kept.includes(k))}
 }
 function brew(cat,st,cmd,remove,issue,plan=evaluate(st,cmd.portions)){
  check(['potion','extract'].includes(cmd.mode),'Unknown preparation')
  const good=plan.rows.filter(r=>effect(r.id).polarity==='beneficial')
  const bad=plan.rows.filter(r=>effect(r.id).polarity==='harmful')
  const harmful=bad.length&&(!good.length||cmd.mode==='extract')
  const rows=harmful?bad:good
  for(const uid of cmd.portions){const x=st.instances[uid];check(x&&x.quantity>=1,'A portion is no longer available.');if(--x.quantity===0)remove(uid,'bag')}
  const a=st.alchemy??={learned:[],attempts:0,successes:0,skill:0}
  a.attempts++
  if(!rows.length)return null
  a.successes++;a.skill=Math.min(100,a.skill+2)
  const uid=issue(cat,st,'bag',harmful?extract:bottle,{owner:'player',metadata:{ingredients:plan.ids,rows}})
  check(MI.weight(cat,st,'bag')<=st.inventories.bag.capacity,'Make room for the bottle.')
  return uid
 }
 function valid(x){
  const {ingredients:ids,rows}=x.metadata
  if(Object.keys(x.metadata).length!==2||!Array.isArray(ids)||ids.length<2||ids.length>4||new Set(ids).size!==ids.length||!ids.every(id=>AL01.ingredients[id]&&CAT.templates[id])||!Array.isArray(rows)||!rows.length)return false
  const votes=Object.fromEntries(AL01.shared(ids).map(t=>[t.id,t.count]))
  const kept=match(ids,votes).kept.filter(k=>effect(k).polarity===(x.templateId===extract?'harmful':'beneficial'))
  return rows.length===kept.length&&rows.every((r,i)=>r&&Object.keys(r).length===5&&r.id===kept[i]&&r.count===votes[r.id]&&Number.isInteger(r.power)&&r.power>=1&&r.power<=250&&r.amount===Math.max(1,Math.round(effect(r.id).base*r.power/100))&&r.seconds===Math.min(190,Math.round(effect(r.id).seconds*r.power/100*(1+.25*(r.count-2)))))
 }
 function discover(world,plan){
  const known=world.fieldAlchemy.known
  for(const [k,m] of Object.entries(plan.learned))if(m)known[k]=(known[k]||0)|m
 }
 const native={6:10,7:9,8:6,9:5,10:7,11:15,13:3,14:16,20:12,21:1,22:8,23:13,24:14,25:17,26:18,27:19}
 const others=[4,5,12,15,16,17,18,19]
 function validBuffs(v){
  if(v.infusions===undefined)return true
  return v.infusions&&typeof v.infusions==='object'&&!Array.isArray(v.infusions)&&Object.entries(v.infusions).every(([k,e])=>others.some(n=>key(n)===k)&&e&&Object.keys(e).length===2&&Number.isInteger(e.amount)&&e.amount>0&&e.amount<=Math.ceil(effect(k).base*2.5)&&Number.isFinite(e.until)&&e.until>=0&&e.until<=v.clock+190)
 }
 function bonus(n){
  const v=s?.potionState,e=v?.infusions?.[key(n)]
  return e&&e.until>v.clock?e.amount:0
 }
 function tick(v,dt){
  if(!v.infusions)return
  const regen=v.infusions[key(17)]
  if(regen&&s.hp>0)s.hp=Math.min(s.maxHP,s.hp+regen.amount*Math.max(0,Math.min(dt,regen.until-v.clock)))
  for(const [id,e] of Object.entries(v.infusions))if(e.until<=v.clock+dt)delete v.infusions[id]
 }
 function drink(d,x){
  const v=mi12State(d)
  for(const row of x.metadata.rows){
   const n=Number(row.id.slice(4)),q=row.power>=125?3:row.power>=85?2:1
   if(n<=3){
    const stat=['','hp','fatigue','sp'][n],cap=[0,s.maxHP,12,s.maxSP][n]
    d[stat]=Math.min(cap,d[stat]+row.amount*(n===1?1+LVPerks.cap('drink.heal',1):1))
   }else if(native[n]){
    const ref=native[n],templateId='MX-P'+String(ref).padStart(2,'0')
    const prior=v.effects[templateId]?.until||0
    mi12Apply(d,{templateId,metadata:{quality:q}})
    if(row.seconds)v.effects[templateId].until=Math.max(prior,v.clock+Math.min(190,Math.round(row.seconds*(1+LVPerks.cap('drink.duration',1.5)))))
    if(d.bestiary?.playerEffects&&[8,14,15,19].includes(ref))MB04Player.cure(d,MB04Player.potionKind(ref))
   }else{
    v.infusions??={}
    const prev=v.infusions[row.id]
    v.infusions[row.id]={until:Math.max(prev?.until||0,v.clock+Math.min(190,Math.round(row.seconds*(1+LVPerks.cap('drink.duration',1.5))))),amount:Math.max(prev?.amount||0,row.amount)}
   }
  }
 }
 const name=x=>AL04.label(x)||(x.templateId===bottle?'Potion':'Extract')+' of '+x.metadata.rows.map(r=>effect(r.id).name).join(' + ')
 const describe=rows=>rows.map(r=>effect(r.id).name+' ×'+r.count+' · '+r.power+'% · '+(r.seconds?r.seconds+'s':r.amount+' points')).join(' / ')
 function inspect(uid){
  const x=s.inventoryState.instances[uid]
  if(!isBatch(x)||!invIds('bag').includes(uid))return
  windowUI('fieldBottle',esc(name(x)),()=>'<p>'+esc(describe(x.metadata.rows))+'</p><p>'+esc(x.metadata.ingredients.map(k=>AL01.ingredients[k].name).join(' · '))+'</p>'+ (x.templateId===extract?button('Apply to weapon or arrows',()=>AL05.panelFor(uid)):button('Drink',()=>{if(commitItem({type:'al03Drink',uid})){cue('confirm');play();note(name(x)+' consumed.')}}))+exitButton())
 }
 function open(...args){return AL04.open(...args)}
 return Object.freeze({install,open,isBatch,inspect,describe,name,evaluate,brew,valid,discover,drink,validBuffs,tick,bonus,bottle,extract})
})()
