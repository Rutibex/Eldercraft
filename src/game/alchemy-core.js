
// AL01. Immutable reference data, independent of the mutable inventory.
const AL01=(()=>{
 const raw=globalThis.MaxxiaData.AL01;
 function check(ok,message){if(!ok)throw Error('AL01: '+message)}
 function freeze(v){
  if(v && typeof v==='object'&&!Object.isFrozen(v)){
   Object.values(v).forEach(freeze);Object.freeze(v)
  }
  return v
 }
 function index(rows){
  const out=Object.create(null)
  for(const row of rows){
   check(row.name&&row.id&&!out[row.id],'duplicate or missing ID '+row.id)
   out[row.id]=row
  }
  return out
 }
 check(raw.version===1,'registry version')
 const effects=index(raw.effects),ingredients=index(raw.ingredients)
 const byEffect=Object.create(null),byMonster=Object.create(null),byProvince=Object.create(null)
 const monsters=new Set(MaxxiaData.MB01Activation.activeTemplateIds)
 const legacy=Object.values(CAT.templates).filter(t=>t.plant||t.reagent)
 for(const e of raw.effects){
  check(['beneficial','harmful'].includes(e.polarity)&&e.channel&&e.base>0&&e.seconds>=0,e.id)
  if(e.opposite)check(effects[e.opposite]?.opposite===e.id&&effects[e.opposite].polarity!==e.polarity,'opposite '+e.id)
  byEffect[e.id]=[]
 }
 for(const row of raw.ingredients){
  check(row.traits.length===4&&new Set(row.traits).size===4&&row.traits.every(id=>effects[id]),'traits '+row.id)
  for(const id of row.traits)byEffect[id].push(row.id)
  if(row.monster){
   check(monsters.has(row.monster),'monster '+row.id)
   ;(byMonster[row.monster]??=[]).push(row.id)
  }else if(row.province)(byProvince[row.province]??=[]).push(row.id)
  else check(CAT.templates[row.id]?.plant||CAT.templates[row.id]?.reagent,'legacy '+row.id)
 }
 for(const t of legacy)check(ingredients[t.id]?.name===t.displayName,'missing '+t.id)
 const products=Object.create(null)
 for(const p of [...MI12Potions,...MI13Defs]){
  const traits=raw.links[p.id]
  check(traits?.length&&traits.every(id=>effects[id]),'product '+p.id)
  if(p.kind==='potion')check(p.ingredients.every(k=>ingredients[k].traits.includes(traits[0])),'formula '+p.id)
  products[p.id]={id:p.id,name:p.displayName,kind:p.kind,traits,inputs:p.ingredients?.slice()||[],description:p.description}
 }
 // Preserve formula progress, stock, per-instance quality, coatings and depletion in their original owners.
 function migrate(world){
  if(!Object.hasOwn(world,'fieldAlchemy'))world.fieldAlchemy={version:1,known:{}}
  AL04.migrate(world)
  validate(world)
 }
 function validate(world){
  const a=world.fieldAlchemy
  if(a===undefined)return
  check(a?.version===1&&Object.keys(a).every(k=>['version','known','journal'].includes(k))&&AL04.valid(a.journal)&&a.known&&typeof a.known==='object'&&!Array.isArray(a.known),'knowledge schema')
  for(const [id,mask] of Object.entries(a.known))check(ingredients[id]&&Number.isInteger(mask)&&mask>=1&&mask<=15,'knowledge '+id)
 }
 function visible(world,id){
  const row=ingredients[id];check(row,'unknown ingredient')
  const count=Math.min(4,1+Math.floor((world.advancement?LVTree.effective(world,'Alchemy'):world.inventoryState.alchemy?.skill||0)/20))
  const mask=world.fieldAlchemy?.known[id]||0
  return row.traits.map((key,i)=>i<count||(mask&(1<<i))?effects[key]:null)
 }
 function held(world){
  const st=world.inventoryState
  return st.inventories.bag.instanceIds.map(k=>st.instances[k]).filter(x=>ingredients[x.templateId])
 }
 function shared(ids){
  check(Array.isArray(ids)&&ids.length>=2&&ids.length<=4&&new Set(ids).size===ids.length,'select 2 to 4 different materials')
  const votes=new Map()
  for(const id of ids){
   check(ingredients[id],'unknown '+id)
   for(const trait of ingredients[id].traits)votes.set(trait,(votes.get(trait)||0)+1)
  }
  return [...votes].filter(([,n])=>n>=2).sort(([a],[b])=>a.localeCompare(b)).map(([id,count])=>({id,count}))
 }
 freeze(raw)
 return freeze({effects,ingredients,products,byEffect,byMonster,byProvince,held,visible,shared,migrate,validate})
})()

function al01Guide(group='Pack',offset=0){
 const held=AL01.held(s),bag=new Set(held.map(x=>x.templateId))
 const pages=dpDev()?['Pack','Existing','Creatures','Effects',...Object.keys(AL01.byProvince)]:['Pack','Discovered','Effects']
 const rows=group==='Effects'?Object.values(AL01.effects):Object.values(AL01.ingredients).filter(r=>
  group==='Pack'?bag.has(r.id):group==='Discovered'?bag.has(r.id)||!!s.fieldAlchemy?.known?.[r.id]||(s.fieldAlchemy?.journal||[]).some(row=>row.ids.includes(r.id)):group==='Existing'?!r.monster&&!r.province:group==='Creatures'?!!r.monster:r.province===group)
 const limit=8
 windowUI('al01Guide','Alchemy · Ingredients',()=>{
  const go=n=>()=>al01Guide(group,n)
  const nav=button('Previous',go(offset-limit),!offset)+button('Next',go(offset+limit),offset+limit>=rows.length)
  const list=rows.slice(offset,offset+limit).map(r=>{
   if(!r.traits)return '<p><strong>'+esc(r.name)+'</strong> · '+esc(r.polarity)+' · '+esc(r.channel)+' · '+(r.seconds?r.seconds+' s':'instant')+'</p>'
   const source=r.monster?r.slot+" · "+r.source:CAT.templates[r.id]?.tags?.includes("AL11")?"Kestrel deposits":CAT.templates[r.id]?.fieldCrop?"Kestrel understory":CAT.templates[r.id]?.treeCrop?'Kestrel trees':r.monster||r.province?'Planned · '+r.source:'Available'
   const traits=AL01.visible(s,r.id).map(e=>e?esc(e.name):'???').join(' · ')
   return '<div class="trade-line">'+uiImage(CAT.templates[r.id]?.provenance?.legacyAlias||r.id)+'<div><strong>'+esc(r.name)+'</strong> · '+esc(r.habitat)+(dpDev()?' · '+esc(source):'')+'<br><small>'+traits+'</small></div></div>'
  }).join('')
  return dpAlchemyNav('Ingredients')+'<div class="row">'+nav+'</div><p>Alchemy '+mi12Study().skill+'/100 · '+(rows.length?offset+1:0)+'–'+Math.min(rows.length,offset+limit)+' of '+rows.length+' · More traits at 20, 40 and 60. Effects become known as you study and experiment.</p><div class="row" style="display:flex;flex-wrap:wrap">'+pages.map(k=>button(k,()=>al01Guide(k),k===group)).join('')+'</div><div class="mi10-guide">'+(list||'<p>No ingredients recorded here yet. Gather plants or visit a merchant.</p>')+'</div>'
 })
}
