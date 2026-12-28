
// AL05. A dose contains a snapshot of an AL03 extract, never a live recipe.
const AL05=(()=>{
 const arrow='MX-I131'
 const ammo=x=>x?.templateId===arrow
 const eligible=(cat,x)=>{
  const t=cat.templates[x?.templateId]
  return !!(t&&x.owner==='player'&&!x.boundQuestId&&(ammo(x)||x.quantity===1&&
   (['MX-D-sword','MX-D-knife'].includes(t.id)||['Short Blade','Long Blade','Axe'].includes(t.weapon?.skillFamily)&&!t.weapon.ammoId)))
 }
 function valid(cat,x){
  const c=x.metadata.al05
  return !Object.hasOwn(x.metadata,'al05')||!!(c&&!x.metadata.coating&&Object.keys(c).length===2&&
   (eligible(cat,x)||x.owner==='merchant'&&eligible(cat,{...x,owner:'player'}))&&
   Number.isInteger(c.left)&&c.left>=1&&c.left<=(ammo(x)?Math.min(3,x.quantity):6)&&
   c.batch&&AL03.valid({templateId:AL03.extract,metadata:c.batch}))
 }
 function coat(cat,st,cmd,owned,remove,ok){
  const x=st.instances[cmd.target]
  owned(cmd.target,'bag')
  ok(eligible(cat,x),'Choose a blade, axe or arrows in your pack.')
  if(cmd.type==='al05Clean'){
   ok(x.metadata.al05,'No extract applied.');delete x.metadata.al05;return
  }
  owned(cmd.uid,'bag')
  const flask=st.instances[cmd.uid]
  ok(flask.templateId===AL03.extract&&flask.owner==='player'&&!flask.boundQuestId,'Select your own harmful extract.')
  ok(!x.metadata.coating&&!x.metadata.al05,'Already coated.')
  ok(ammo(x)||x.currentCondition!==0,'Repair the weapon first.')
  x.metadata.al05={left:ammo(x)?Math.min(3,x.quantity):Math.min(6,3+LVPerks.r('poison.hits')),batch:MI.clone(flask.metadata)}
  remove(cmd.uid,'bag')
 }
 function spend(x){
  const c=x?.metadata?.al05
  if(!c)return null
  if(--c.left<=0)delete x.metadata.al05
  return c.batch
 }
 function resistance(id){
  const a=Wilds.actors.get(id)
  const t=a?MB01.catalogue.byId[a.k]:MB03.actor(id)
  if(t?.immunities?.includes('toxin'))return 0
  if(!t)return mi13Susceptibility(id,'field')
  return Math.max(0,Math.min(2,t?.resistanceMultipliers?.toxin??t?.resistance?.toxin??1))
 }
 const ledger=()=>s?.potionState?.toxins
 const value=(id,n)=>ledger()?.[id]?.[n]?.amount||0
 const marked=id=>value(id,41)||value(id,46)
 const move=id=>value(id,40)||value(id,43)?0:Math.max(.12,1-(value(id,32)+value(id,33)+value(id,47)*45)/100)
 const attack=id=>Math.max(.1,1-(value(id,48)+value(id,29)*3)/100)
 const delay=id=>1+(value(id,38)+value(id,45)*40)/100
 const stop=id=>!!(value(id,49)||value(id,43)||value(id,39))
 const sight=id=>Math.max(.1,1-value(id,31)/100)
 function amplify(id,element){
  const n={fire:36,frost:35,shock:37,physical:42}[element]
  return 1+((n?value(id,n):0)+(element==='physical'&&marked(id)?10:0))/100
 }
 function stateOK(v){
  const l=v.toxins
  if(l===undefined)return true
  return l&&!Array.isArray(l)&&typeof l==='object'&&Object.entries(l).every(([id,row])=>id.length>0&&row&&!Array.isArray(row)&&typeof row==='object'&&Object.entries(row).every(([k,e])=>
   /^(29|3[0-9]|4[0-9])$/.test(k)&&e&&Object.keys(e).length===3&&Number.isFinite(e.left)&&e.left>0&&e.left<=190&&Number.isFinite(e.amount)&&e.amount>0&&e.amount<=500&&Number.isFinite(e.next)&&e.next>=0&&e.next<=1))
 }
 function wound(id,n){
  if(Wilds.actors.has(id))return Wilds.wound(Wilds.actors.get(id),n,true)
  if(MB03.isNew(id))return MB03.damage(id,n,'venom',null,null,false)
  return mi15Damage(s.inventoryState,s.flags,id,n,'arcane')
 }
 function apply(id,batch){
  if(!batch||!mi15TargetAlive(s.inventoryState,s.flags,id))return ''
  const scale=resistance(id),native=!Wilds.actors.has(id)&&MB03.isNew(id)
  if(!scale)return 'Immune to poison'
  const labels=[]
  for(const r of batch.rows){
   const k=Number(r.id.slice(-3))
   labels.push(AL01.effects[r.id].name)
   if(k===28){wound(id,r.amount*(native?1:scale));if(!mi15TargetAlive(s.inventoryState,s.flags,id))break;continue}
   const v=mi12State(),l=v.toxins??={},row=l[id]??={},old=row[k]
   const seconds=Math.min(190,Math.max(.1,(r.seconds||({29:8,30:8,43:1}[k]||1))*scale))
   const amount=k===44?(native?r.amount:r.amount*scale):r.amount
   row[k]={amount:Math.max(old?.amount||0,amount),left:Math.max(old?.left||0,seconds),next:old?.next??1}
   if([39,43,49].includes(k))Wilds.disrupt(id)
  }
  return labels.join(' + ')+' · '+Math.round(scale*100)+'% toxin response'
 }
 function melee(uid,id,damage){
  const x=s.inventoryState.instances[uid]
  if(!(damage>0)||!x?.metadata.al05||ammo(x))return ''
  const batch=spend(x)
  return apply(id,batch)
 }
 function impact(p,id){
  if(!p.al05)return ''
  const batch=p.al05;delete p.al05
  return apply(id,batch)
 }
 function tick(v,dt){
  if(!v.toxins)return
  for(const [id,row] of Object.entries(v.toxins)){
   if(!mi15TargetAlive(s.inventoryState,s.flags,id)){delete v.toxins[id];continue}
   for(const [k,e] of Object.entries(row)){
    if(k==='44'){
     e.next-=Math.min(dt,e.left)
     while(e.next<=0){
      e.next+=1
      if(!mi15TargetAlive(s.inventoryState,s.flags,id)){e.next=1;break}
      wound(id,e.amount)
     }
    }
    e.left-=dt
    if(e.left<=0)delete row[k]
   }
   if(!Object.keys(row).length)delete v.toxins[id]
  }
  if(!Object.keys(v.toxins).length)delete v.toxins
 }
 function text(x){
  const c=x?.metadata?.al05
  return c?c.batch.rows.map(r=>AL01.effects[r.id].name).join(' + ')+' · '+c.left+(ammo(x)?' shots':' hits'):''
 }
 function panelFor(uid=null){
  const st=s.inventoryState,rev=st.revision
  const items=st.inventories.bag.instanceIds.map(k=>st.instances[k])
  const flasks=items.filter(x=>x.templateId===AL03.extract&&x.owner==='player')
  const tools=items.filter(x=>eligible(CAT,x))
  const selected=flasks.find(x=>x.uid===uid)
  function act(type,target){
   if(commitItem({type,uid:selected?.uid,target,expectedRevision:rev})){
    cue('confirm');panelFor();note(type==='al05Clean'?'Coating removed.':'Extract applied.')
   }
  }
  windowUI('al05','Alchemy · Coatings',()=>{
   const list=flasks.map(x=>button(esc(AL03.name(x)),()=>panelFor(x.uid),x===selected)).join('')
   const gear=tools.map(x=>{
    const active=Object.values(st.equipment).includes(x.uid)
    return '<div class="trade-line">'+uiImage(materialIcon(x))+'<div>'+esc(materialName(x))+(active?' · Equipped':'')+
     (ammo(x)?' ×'+x.quantity:'')+'<br><small>'+esc(text(x)||(x.metadata.coating?'Service coating':'Uncoated'))+'</small></div>'+
     (x.metadata.al05?button('Discard doses',()=>act('al05Clean',x.uid)):button('Coat',()=>act('al05Coat',x.uid),!selected||!!x.metadata.coating||x.currentCondition===0))+'</div>'
   }).join('')
   const active=Object.entries(ledger()||{}).map(([id,row])=>esc(Wilds.actors.get(id)?.name||id)+' · '+Object.entries(row).map(([k,e])=>AL01.effects['AL-E0'+k].name+' '+Math.ceil(e.left)+'s').join(', ')).join('<br>')
   return dpAlchemyNav('Coatings')+'<div class="row">'+button('Brew extracts',()=>AL03.open([],0,'extract'))+
    (dpDev()&&!st.al05Issued?button('Claim practice supplies',()=>{if(commitItem({type:'al05Kit',expectedRevision:rev}))panelFor()}):'')+'</div>'+
    '<p>One bottle coats three damaging melee hits or up to three arrows. Fired arrows spend a dose even on a miss. Coated stacks must stay together.</p>'+
    '<div class="row">'+(list||'No harmful extracts carried.')+'</div><p>'+esc(selected?AL03.describe(selected.metadata.rows):'Select an extract, then a target.')+'</p>'+
    '<div class="mi10-guide">'+(gear||'Carry a blade, axe or arrows.')+'</div><p>'+active+'</p>'
  })
 }
 return Object.freeze({eligible,valid,coat,spend,resistance,value,move,attack,delay,stop,sight,amplify,marked,stateOK,apply,melee,impact,tick,text,panelFor})
})()
