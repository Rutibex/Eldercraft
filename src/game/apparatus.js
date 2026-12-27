
// AL02. Templates live in the normal catalogue. The kit is derived from bag UIDs.
const AL02=(()=>{
 const grades=['Improvised','Apprentice','Journeyman','Expert','Master','Grandmaster','Imperial','Legendary']
 const names=['Mortar and Pestle','Retort','Alembic','Calcinator','Venom Distiller','Essence Condenser','Crystal Separator','Philosopher’s Crucible']
 const roles=['Permits field brewing and improves success','Raises potion quality','Offsets coarse portions','Improves extraction chance','Preserves harmful essences · poison recipes coming in AL05','Concentrates extracts for higher quality','Improves mixed-grade batches','Enhances exceptional batches']
 const forms=[
 'M15 37L15 30H50V37L41 49H24ZM29 30L44 8L51 13L37 30Z',
 'M9 43L9 32L20 22V10H29V20L56 33V39L30 30L37 41L32 50H15Z',
 'M10 48V36L18 29V15L25 8L48 24V39H42V27L25 21V30L33 37V48Z',
 'M10 53V35L15 18H25V9H37V18H47L52 35V53ZM23 48H39V35H23Z',
 'M14 12H45L33 30V40H26V30ZM20 53V45H39V53Z',
 'M12 14V9H46V15H22V21H46V33H22V39H46V52H36V46H12V27H36V26H12Z',
 'M32 6L46 23L32 41L18 23ZM11 51V31L18 42H46L53 31V51Z',
 'M7 21H56L48 44H42L47 54H38L33 45H27L22 54H14L19 44H15ZM24 16L30 5L39 16Z']
 const tools=[],lookup=Object.create(null)
 for(let kind=0;kind<8;kind++)for(let i=0;i<8;i++){
  const tier=i+1,id='MX-AL02-'+kind+'-'+tier
  const tool=Object.freeze({id,kind,tier,name:grades[i]+' '+names[kind],role:roles[kind],weight:[900,450,600,800,400,520,350,950][kind],price:Math.round([12,38,95,220,480,950,1800,3600][i]*(1+kind*.08))})
  tools.push(tool);lookup[id]=tool
  const tone=['#998675','#c28a61','#c0b9a0','#73ad96','#6fa9db','#b999ed','#edbb50','#fa8364'][i]
  uiArt[id]=iconFrame('<path fill="'+tone+'" stroke="#302521" stroke-width="3" fill-rule="evenodd" d="'+forms[kind]+'"/><path stroke="#fff6bc" stroke-width="3" d="M18 24h9"/><path fill="'+tone+'" d="M6 57h'+tier*6+'v4H6z"/>')
 }
 function install(templates){
  const {plant,...base}=templates['MX-I008']
  for(const t of tools)templates[t.id]=Object.freeze({...base,id:t.id,displayName:t.name,family:'apparatus',tags:['AL02'],baseValue:t.price,weightGrams:t.weight,rarity:Math.min(t.tier,5),iconId:t.id,apparatus:t,provenance:{source:'AL02',legacyAlias:t.id}})
 }
 function kit(st){
  const slots=Array(8).fill(null)
  for(const k of st.inventories.bag.instanceIds){
   const x=st.instances[k],t=lookup[x.templateId]
   if(t&&x.owner==='player'&&!x.boundQuestId&&(!slots[t.kind]||slots[t.kind].tier<t.tier))slots[t.kind]=t
  }
  return slots
 }
 function plan(st,formula,station,qualities=[]){
  const slots=kit(st),[m,r,a,c,v,e,b,p]=slots.map(t=>t?.tier||0)
  const lab=!m&&(labReach26(station)||mi22CanService('alchemy'))
  const coarse=qualities.filter(q=>q===1).length
  return {allowed:!!m||lab,field:!!m,fee:m?0:formula.fee,
   chance:m?2*(m-1)+c+Math.min(a*2,coarse*5)+(new Set(qualities).size>1?b:0):0,
   quality:m?((m-1)*3+4*r+3*e+2*p)/100:0,venom:v}
 }
 function spoils(actor){
  if(!actor?.boss)return null
  let seed=5381
  for(const c of actor.id)seed=(Math.imul(seed,33)^c.charCodeAt(0))>>>0
  const grade=actor.dungeon?5+seed%4:2+seed%4
  return tools[((seed>>>6)%8)*8+grade-1]
 }
 function vendor(){
  if(mi22CanService('alchemy'))return mi22ServiceReach('alchemy')?.name||'Interface Hall · Merchant'
  if(Field.apparatusDealer())return Field.apparatusDealer()
  return null
 }
 function grant(cat,st,cmd,issue,check){
  const give=(id,metadata={})=>issue(cat,st,'bag',id,{owner:'player',metadata})
  if(cmd.type==='al02Starter'){
   check(!st.al02Issued,'Practice kit already issued')
   st.al02Issued=true
   for(const id of cat.templates['MX-P02'].alchemy.ingredients)for(let i=0;i<3;i++)give(id,{quality:2})
   if(!st.alchemy?.learned.includes('MX-P02'))give('MX-I278',{recipeId:'MX-P02'})
   return give(tools[0].id)
  }
  const t=lookup[cmd.tool]
  check(t&&vendor()&&vendor()===cmd.dealer,'Approach the apparatus counter again')
  check(st.gold>=t.price,'Not enough gold')
  st.gold-=t.price
  return give(t.id)
 }
 function open(index=0){
  const st=s.inventoryState,active=kit(st),dealer=vendor(),rev=st.revision;
  const run=cmd=>{if(commitItem({...cmd,expectedRevision:rev})){cue('confirm');open(index)}};
  const recipe=st.inventories.bag.instanceIds.find(k=>st.instances[k].metadata?.recipeId==='MX-P02');
  const image=t=>{if(!t)return '';const owned=st.inventories.bag.instanceIds.map(k=>st.instances[k]).find(x=>x.templateId===t.id);try{return uiImage(materialIcon(owned||MaxxiaItemCore.makeInstance(CAT,t.id,'uid:preview',{})),'dp-tool-icon',t.name)}catch{return uiImage(t.id,'dp-tool-icon',t.name)}};
  windowUI('apparatus','Alchemy · Apparatus',()=>{
   const rows=names.map((name,i)=>'<button type="button" class="dp-tool '+(i===index?'dp-tool-selected':'')+'" data-action="'+(actions.push(()=>open(i))-1)+'" aria-label="'+esc(name)+'">'+(active[i]?image(active[i]):'<span class="dp-tool-empty">◇</span>')+'<span><strong>'+esc(name)+'</strong><small>'+esc(active[i]?grades[active[i].tier-1]+' · grade '+active[i].tier:'Not owned')+'</small></span></button>').join('');
   const selected=active[index],wares=tools.filter(t=>t.kind===index);
   return dpAlchemyNav('Apparatus')+'<div class="dp-prof-status"><strong>'+(active[0]?'Ready to brew':'You need a mortar and pestle')+'</strong><span>'+st.gold+' gold · '+active.filter(Boolean).length+' / '+names.length+' tools</span></div>'+
   (dpDev()&&!st.al02Issued?button('Claim practice kit (developer)',()=>run({type:'al02Starter'})):recipe&&!mi12Study().learned.includes('MX-P02')?button('Study Healing folio',()=>mi12Recipe(recipe,()=>open(index))):'')+
   '<div class="dp-apparatus"><section class="dp-tool-grid" aria-label="Owned apparatus">'+rows+'</section><section class="dp-tool-detail"><h3>'+esc(names[index])+'</h3><p>'+esc(roles[index].replace(' · poison recipes coming in AL05',''))+'</p>'+(selected?'<div class="dp-owned">'+image(selected)+'<div><strong>'+esc(selected.name)+'</strong><p>'+selected.weight+' g · Grade '+selected.tier+' / 8</p></div></div>':'<p class="dp-subtitle">None in your pack. Find an alchemist or an apparatus in your travels.</p>')+
   (dealer?'<h3>'+esc(dealer)+' · Stock</h3><div class="dp-shop-list">'+wares.map(t=>'<div class="trade-line">'+image(t)+'<div><strong>'+esc(t.name)+'</strong><small>'+t.weight+' g · Grade '+t.tier+'</small></div>'+button('Buy '+t.price+'g',()=>run({type:'al02Buy',dealer,tool:t.id}),st.gold<t.price)+'</div>').join('')+'</div>':'<p class="dp-inset">The best grade of each tool in your pack is used automatically. Purchase upgrades from an alchemist through Barter.</p>')+'</section></div>';
  });
 }
 return Object.freeze({install,kit,plan,spoils,grant,open,vendor,tools:Object.freeze(tools),lookup:Object.freeze(lookup)})
})()
