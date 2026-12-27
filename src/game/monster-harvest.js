// AL12 • A specimen belongs to a particular life, independently of ordinary loot rolls.
const AL12=(()=>{
 const pairs=new Map(),rows=MaxxiaData.AL01.ingredients.filter(r=>r.monster)
 const methods={remnant:'harvest',salvage:'salvage',carried:'loot'}
 const colors=['ccad69','b24060','94aa62','f89145','54e4d1','ca89fa','ab905d','f7cc85','9992b6','b4d3d0','975dec','ec76da','9e9073','77deff','4eacb6','c8e4ff','97b874','deb152','b78755','ffda73']
 const materials=[...new Set(rows.map(r=>r.name.split(' · ').at(-1)))]
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  for(const r of rows){
   const slot=r.slot==='regular'?0:1
   if(!pairs.has(r.monster))pairs.set(r.monster,[])
   const p=pairs.get(r.monster)
   if(p[slot]||!methods[r.source]||templates[r.id])throw Error('Conflicting specimen '+r.id)
   p[slot]=r
   const m=materials.indexOf(r.name.split(' · ').at(-1))
   templates[r.id]={...base,id:r.id,displayName:r.name,fieldCrop:true,tags:['AL12'],baseValue:slot?32:8,weightGrams:slot?25:40,provenance:{source:'AL12',legacyAlias:r.id}}
   uiArt[r.id]=harvestIcon(r,m,'#'+colors[m],slot)
  }
  if(pairs.size!==250||rows.length!==500||!MaxxiaData.MB01Activation.activeTemplateIds.every(id=>pairs.get(id)?.every(Boolean)&&pairs.get(id).length===2))throw Error('Incomplete harvest table')
 }
 function roll(st,id,life,skill=0){
  const p=pairs.get(id)
  if(!p)throw Error('Unmapped creature '+id)
  const seed=st.seed+'|'+id+'|'+life
  const hash=k=>MaxxiaBestiaryCore.hash32(seed+'|'+k)>>>0
  const quality=1+Math.min(2,Math.floor(((hash('grade')%100)+Math.max(0,Math.min(100,skill)))/65))
  const out=p.slice(0,hash('rare')%4===0?2:1).map(r=>({id:r.id,method:methods[r.source],quality}));if(MaxxiaCrafting.CR02_HIDE_BEASTS.has(id))out.push({id:'MX-CR02-hide',method:'harvest',quality});if(MaxxiaCrafting.CR03_WOOL_BEASTS.has(id))out.push({id:'MX-CR03-wool',method:'harvest',quality});return out
 }
 function fill(st,corpse,skill){
  for(const d of roll(st,corpse.templateId,corpse.id,skill)){
   const uid=MaxxiaItemCore.uid(st.seed,st.nextSequence++)
   const item=MaxxiaItemCore.makeInstance(CAT,d.id,uid,{owner:corpse.id,metadata:['MX-CR02-hide','MX-CR03-wool'].includes(d.id)?{}:{quality:d.quality}})
   corpse.items.push({item,method:d.method,claimed:false})
  }
 }
 function give(st,items){
  for(const d of items)MaxxiaItemCore.issue(CAT,st,'bag',d.id,{owner:'player',metadata:['MX-CR02-hide','MX-CR03-wool'].includes(d.id)?{}:{quality:d.quality}})
  if(MI.weight(CAT,st,'bag')>st.inventories.bag.capacity)throw Error('Make room for the specimens.')
 }
 function wild(a,st=s.inventoryState){return roll(st,a.k,a.id+':'+a.cycle,s.skills.Scavenging)}
 function legacy(alias,st=s.inventoryState){
  const d=MB01.definition(alias)
  return d?roll(st,d.templateId,d.id,s.skills.Scavenging):[]
 }
 function list(items){
  return items.map(d=>'<p>'+uiImage(d.id)+esc(CAT.templates[d.id].displayName)+' · '+(AL01.ingredients[d.id]?.slot||'crafting material')+' · grade '+d.quality+'</p>').join('')
 }
 function ratReach(){
  if(s.loc!=='vault'||!s.flags.dead||s.inventoryState.al12Rat)return false
  const h=MB01.definition('rat').home,x=s.crawler?.x??h.x,z=s.crawler?.z??h.z
  return Math.hypot(x-s.x,z-s.y)<2.2&&voxelVisiblePoint(x,h.y+.4,z,3.2)
 }
 function rat(){
  if(!ratReach())return false
  windowUI('ratRemains','Vault remains',()=>list(legacy('rat'))+button('Harvest remains',()=>{if(commitItem({type:'al12Rat'}))play()})+exitButton())
  return true
 }
 function guide(start=0,source='all'){
  const ids=[...pairs.keys()].filter(id=>source==='all'||pairs.get(id)[0].source===source)
  windowUI('harvestGuide','Bestiary · Harvests',()=>{
   const nav=['all','remnant','carried','salvage'].map(k=>button(k==='all'?'All':k,()=>guide(0,k),k===source)).join('')
   return '<p>One regular specimen and a 25% chance of a rare one per eligible kill. Hide-bearing animals also yield a raw hide. Search remains with E.</p>'+nav+
    button('Previous',()=>guide(start-6,source),start===0)+button('Next',()=>guide(start+6,source),start+6>=ids.length)+
    '<p>'+(start+1)+'–'+Math.min(start+6,ids.length)+' of '+ids.length+'</p>'+
    ids.slice(start,start+6).map(id=>{
     const p=pairs.get(id)
     return '<p><strong>'+id+' · '+esc(MB01.catalogue.byId[id].name)+'</strong> · '+esc(p[0].habitat)+' · '+methods[p[0].source]+'<br>'+p.map(r=>r.slot+' · '+esc(r.name.split(' · ').at(-1))+' — '+AL01.visible(s,r.id).map(e=>e?.name||'?').join(', ')).join('<br>')+'</p>'
    }).join('')+exitButton()
  })
 }
 return {install,roll,fill,give,wild,legacy,list,rat,ratReach,guide,pairs}
})()
