// EN03. Patterns are copied by value so their source can be sold or forgotten.
const Inscription=(()=>{
 const S=Soul,copy=MI.clone
 const require=(ok,msg)=>{if(!ok)throw Error(msg)}
 const init=w=>{if(w.en03===undefined)w.en03={version:1,records:[],serial:0}}
 const clean=n=>String(n).replace(/[^a-zA-Z0-9 ._-]/g,'').trim().slice(0,40)
 function validate(w){
  const a=w.en03
  require(a?.version===1&&Number.isSafeInteger(a.serial)&&a.serial>=0&&Array.isArray(a.records)&&a.records.length<=1024,'Invalid enchantment archive')
  const ids=new Set()
  for(const r of a.records){
   require(['Studied','Recovered','Crafted','Commissioned'].includes(r.kind)&&typeof r.title==='string'&&r.title.length<=100&&typeof r.source==='string'&&r.source.length<=160&&Number.isFinite(r.hour)&&r.hour>=0&&Array.isArray(r.props)&&r.props.length<=16&&Number.isSafeInteger(r.id)&&r.id>0&&r.id<=a.serial&&!ids.has(r.id),'Invalid inscription')
   ids.add(r.id)
   if(r.props.length)EN.validate({...w,en01:{...w.en01,bindings:[{uid:'axe',base:'axe',capacity:1,charge:1,properties:r.props}]}})
  }
 }
 const binding=uid=>s.en01.bindings.find(b=>b.uid===uid)
 const label=x=>x.label||CAT.templates[x.templateId].displayName+' #'+x.uid.split(':').pop()
 const owned=uid=>{const x=S.carried(uid)||Runes.virtual(uid);require(x&&!x.stolen&&!x.boundQuestId&&!titles?.rows.has(uid),'Choose your own carried item.');return x}
 function record(kind,title,source,props=[]){
  const a=s.en03
  require(a.records.length<1024,'Archive full.')
  a.records.push({kind,title,source,hour:s.hours,props:copy(props),id:++a.serial})
 }
 const text=p=>(p.trigger==='wear'?p.mod+(p.value>0?' +':' ')+p.value+(p.stack?' · '+p.stack:''):p.name+' · '+p.trigger+' · '+Soul.cost(p.cost)+' charge'+(EN.spell(p).channel?'/s':''))+(p.when&&p.when!=='always'?' · '+p.when:'')
 const fee=(npc,n)=>{
  if(!npc)return 0
  require(npc.live()&&npc.d>=25,'Return to the enchanter or improve disposition.')
  return Math.max(1,Math.ceil(n*Math.max(.55,1.15-(npc.d-40)*.005-s.skills.Mercantile*.004-(Traits.get('Personality')-40)*.002)))
 }
 function pay(st,gold){
  require(st.gold>=gold,'Not enough gold.')
  st.gold-=gold;st.revision++;st.inventories.bag.revision++
  MI.validate(CAT,st)
 }
 function identify(uid,npc){
  const x=owned(uid),b=binding(uid)
  require(b?.sealed||!x.identified&&(mi15Def(x)||CAT.templates[x.templateId].jewelry),'Already known or cannot be identified.')
  const st=copy(s.inventoryState),y=st.instances[uid]
  y.identified=true
  pay(st,fee(npc,6))
  record('Studied',b?.title||mi15Def(y)?.displayName||label(y),label(y),b?.properties)
  s.inventoryState=st;if(b)delete b.sealed
  if(!npc)S.practice(2)
 }
 const canStrip=x=>x&&!Legacies.protectedItem(binding(x.uid))&&!x.stolen&&!x.boundQuestId&&!x.virtual&&!mi17Def(x)&&!titles?.rows.has(x.uid)&&!Object.values(s.inventoryState.equipment).includes(x.uid)&&!binding(x.uid)?.sealed&&!!binding(x.uid)
 function strip(uid,npc){
  const x=owned(uid),b=binding(uid)
  require(canStrip(x),'Identify and unequip an ordinary bound item first.')
  const st=copy(s.inventoryState);pay(st,fee(npc,8))
  record('Recovered',b.title||label(x),label(x),b.properties)
  MS.stop();s.inventoryState=st;s.en01.bindings=s.en01.bindings.filter(t=>t!==b)
  if(s.mx)s.mx.slots=s.mx.slots.map(k=>k?.startsWith('e:'+uid+'#')?null:k)
  if(!npc)S.practice(3)
 }
 function recharge(uid,npc){
  const b=binding(uid)
  require(npc&&b&&!b.sealed&&EN.live(uid)&&b.charge<b.capacity,'No recharge available.')
  const st=copy(s.inventoryState)
  pay(st,fee(npc,Math.ceil((b.capacity-b.charge)/10)))
  s.inventoryState=st;b.charge=b.capacity
 }
 function sample(){
  if(s.flags.en03Sample)return
  const st=copy(s.inventoryState),uid=MaxxiaItemCore.issue(CAT,st,'bag','MX-D-staff',{owner:'player'})
  pay(st,0);s.inventoryState=st
  const b=EN.bind(uid,100,[{id:'glow',name:'Ember Thread',trigger:'use',cost:4,mode:'continuous',rows:[{effect:'III.014',power:7,shape:'beam',range:8,width:.4}]},{id:'dawn',trigger:'wear',mod:'Luck',value:2,when:'day'}])
  b.title='Dawn Reed';b.sealed=true;s.flags.en03Sample=true
  return uid
 }
 function fromSpell(name,trigger='use',when='always'){
  require(Craft.names(false).includes(name)&&!RH.powerRecord(name),'Ancestral powers cannot be inscribed; learn a normal spell.')
  const sp=MS.baseSpell(name)||MS.lookup(name)
  require(sp?.mode&&['use','strike','critical','power','hurt','block','kill','equip','mine','fill','pour','place'].includes(trigger),'Unsupported trigger.')
  const rows=sp.rows.map(({def,cost,...r})=>({...r,effect:def.id}))
  require(trigger==='use'||sp.mode==='single'&&!rows.some(r=>Matter.spec(r.effect)),'Use activation for channels, charged spells and terrain.')
  require(!['equip','kill','mine','fill','pour','place'].includes(trigger)||rows.every(r=>r.shape==='self'),'This trigger requires a self spell.')
  const p={id:'spell',trigger,when,mode:sp.mode,name:clean(name)||'Power',cost:Math.max(1,sp.cost),rows}
  EN.spell(p);return p
 }
 function passive(mod,value,when='always',stack='add'){
  require(EN.mods.includes(mod)&&Number.isInteger(value)&&value!==0&&value>=-10&&value<=25&&['add','strongest','replace'].includes(stack),'Invalid passive magnitude.')
  return {id:'constant',trigger:'wear',mod,value,when,stack}
 }
 function recover(id,i){
  const p=s.en03.records.find(r=>r.kind==='Recovered'&&r.id===id)?.props[i]
  require(p,'Disenchant this pattern first.');return copy(p)
 }
 function quote(d,npc){
  const x=owned(d.host),soul=S.essence(d.vessel),gem=d.gem?owned(d.gem):null
  require(S.host(x),'Choose a blank, intact item.')
  require(soul,'Choose a filled Soul Vessel.')
  require(!gem||gem!==x&&S.catalyst(gem),'Choose an unused catalyst.')
  require(d.props.length&&d.props.length<=8,'Add one to eight properties.')
  const bonus=gem?S.gems[gem.templateId]:{},space=S.capacity(x)+(bonus.space||0)
  let size=0
  const props=d.props.map((src,i)=>{
   const p={...copy(src),id:'p'+i}
   const conflict=Runes.rule(x,p)||Implements.rule(x,p,d.props.length);require(!conflict,conflict)
   require(EN.conditions.includes(p.when||'always'),'Unknown condition.')
   if(p.trigger==='wear'){
    require(soul.strength>=4,'Constant effects require resonance 4.')
    size+=Math.max(4,Math.ceil(Math.abs(p.value)*2));return p
   }
   if(['strike','critical','power','kill'].includes(p.trigger))require(Implements.strikes(x),'This trigger requires a weapon or arrows.')
   const sp=EN.spell(p)
   size+=Math.max(4,Math.ceil(p.cost*1.4)+sp.rows.length)
   if(p.cost)p.cost=Math.max(1,Math.ceil(p.cost*(1-(bonus.discount||0))))
   return p
  })
  const chance=npc?100:Math.min(100,Math.max(5,Math.floor(38+LVTree.effective(s,'Enchanting')+Traits.get('Intelligence')*.4+Traits.get('Luck')*.1-size*1.5+(bonus.chance||0)+LVPerks.r('enchant.chance')*100)))
  const paper=Implements.paper(x.uid),charge=paper?1:Math.floor(soul.strength*50*(1+(bonus.power||0)))
  const gold=fee(npc,6+size*2)
  const error=size>space?'Capacity exceeded':s.gold<gold?'Not enough gold':!clean(d.name)?'Name your enchantment':!paper&&props.some(p=>p.cost>0&&S.cost(p.cost)>charge)?'Use a stronger soul':''
  return {props,size,space,chance,charge,gold,error}
 }
 function create(d,npc){
  const q=quote(d,npc);require(!q.error,q.error)
  require(s.en03.records.length<1024,'Archive full.')
  const rng=MaxxiaItemCore.rng(s.inventoryState.rngState),ok=npc||rng.next()%100<q.chance
  const st=S.consume(d.vessel,d.gem,npc?null:rng.state())
  pay(st,q.gold)
  if(ok){
   const b=EN.bind(d.host,q.charge,q.props)
   b.title=clean(d.name)
   record(npc?'Commissioned':'Crafted',b.title,label(st.instances[d.host]||Runes.virtual(d.host))+(npc?' · '+npc.label:''),b.properties)
  }
  s.inventoryState=st
  if(d.gem&&!st.instances[d.gem]&&s.mx)s.mx.slots=s.mx.slots.map(k=>k==='i:'+d.gem?null:k)
  if(!npc)S.practice(ok?10:1)
  return !!ok
 }
 function open(npc=null,tab='Create'){
  const owner=s,d={props:[],name:'',trigger:'use',when:'always',mod:'Strength',value:3,stack:'add',spell:'Spark',gem:''}
  let confirm='',msg='',filter=''
  function render(){
   if(owner!==s)return
   const items=invIds('bag').map(S.carried).filter(x=>x&&!x.stolen&&!x.boundQuestId&&!titles?.rows.has(x.uid))
   const hosts=items.concat(Runes.tools()).filter(S.host),souls=items.filter(x=>S.essence(x.uid)),gems=items.filter(S.catalyst).filter(x=>x.uid!==d.host)
   if(!hosts.some(x=>x.uid===d.host))d.host=hosts[0]?.uid
   if(!souls.some(x=>x.uid===d.vessel))d.vessel=souls[0]?.uid
   if(!gems.some(x=>x.uid===d.gem)||d.gem===d.host)d.gem=''
   const run=fn=>()=>{
    if(owner!==s||page!=='inscribe')return
    try{msg='';fn()}catch(e){msg=e.message}
    if(page==='inscribe')render()
   }
   const act=(t,f,disabled=false)=>button(esc(t),run(f),disabled)
   const change=t=>{tab=t;confirm='';filter=''}
   const add=p=>{require(d.props.length<8,'Eight properties maximum.');d.props.push(p);if(!d.name)d.name=clean(p.name||p.mod);change('Create')}
   const pick=(key,title,list)=>'<label>'+title+' <select id="ins-'+key+'">'+(list.length?list.map(o=>{
    const [v,t]=Array.isArray(o)?o:[o,o]
    return '<option value="'+esc(v)+'" '+(d[key]===v?'selected':'')+'>'+esc(t)+'</option>'
   }).join(''):'<option>None available</option>')+'</select></label>'
   const choose=()=>pick('when','Condition',EN.conditions.slice(0,EN.conditions.indexOf('undead')))
   const pair=(a,b)=>'<div class="msPair"><section>'+a+'</section><section>'+b+'</section></div>'
   const matches=t=>t.toLowerCase().includes(filter.toLowerCase())
   const search=()=>'<input id="ins-search" placeholder="Search records" aria-label="Search records" value="'+esc(filter)+'">'+act('Search',()=>{filter=$('ins-search').value})
   const supplies=()=>act('Claim Academy supplies',()=>{S.kit();checkpoint();msg='Vessels and blanks issued.'},s.flags.soulKit)
   function editor(){
    let q,reason=''
    try{q=quote(d,npc);reason=q.error}catch(e){reason=e.message}
    const a='<h3>Item and soul</h3>'+(Runes.virtual(d.host)?'<small>Use activation for voxel spells. Mine, fill and pour trigger single self spells.</small>':'')+(Implements.paper(d.host)?'<small>One single-cast power. Casting consumes this scroll.</small>':S.carried(d.host)?.templateId==='MX-I131'?'<small>Use strike. The entire stack shares charge and must stay together.</small>':'')+pick('host','Host',hosts.map(x=>[x.uid,label(x)+' · '+S.capacity(x)+' capacity']))+
     pick('vessel','Vessel',souls.map(x=>[x.uid,(S.sourceName(x.metadata.soul.source)||x.metadata.soul.source)+' · '+x.metadata.soul.strength+' · '+label(x)]))+
     pick('gem','Catalyst',[['','None'],...gems.map(x=>[x.uid,S.gems[x.templateId].label])])+
     '<hr><h3>Spell power</h3>'+pick('spell','Known spell',Craft.names(false))+pick('trigger','Trigger',['use','strike','critical','power','hurt','block','kill','equip','mine','fill','pour','place'])+choose()+
     act('Add spell',()=>add(fromSpell(d.spell,d.trigger,d.when)))+
     '<hr><h3>Constant effect</h3>'+pick('mod','Modifier',EN.mods)+pick('value','Magnitude',Array.from({length:35},(_,i)=>i<25?i+1:24-i))+pick('stack','Stacking',['add','strongest','replace'])+
     act('Add constant',()=>add(passive(d.mod,d.value,d.when,d.stack)))+'<p class="msTip">Both use the selected condition. Constants require resonance 4.</p>'
    const b='<label>Name <input id="ins-name" maxlength="40" placeholder="Name your enchantment" value="'+esc(d.name)+'"></label><h3>Properties · '+d.props.length+' / 8</h3>'+
     (d.props.map((p,i)=>'<div>'+act('×',()=>d.props.splice(i,1))+act('↑',()=>{d.props.splice(i-1,0,d.props.splice(i,1)[0])},i===0)+esc(text(p))+'</div>').join('')||'<p>Choose a known spell, a constant or a recovered pattern in the archive.</p>')+
     '<hr>'+(q?'<p>Capacity '+q.size+' / '+q.space+(Implements.paper(d.host)?' · Single use':' · Reservoir '+q.charge)+'</p><h3>'+q.chance+'% success · '+q.gold+' gold</h3>'+q.props.map(p=>'<small>'+esc(Implements.paper(d.host)?p.name+' · Consumed when cast':text(p))+'</small><br>').join(''):'')+
     '<p class="msTip">'+esc(reason||'Ready to bind')+'</p><p>The soul and catalyst are spent on each attempt. The item and vessel survive.</p>'+
     act(npc?'Commission':'Bind',()=>{const ok=create(d,npc);msg=ok?clean(d.name)+' bound. Check your spellbook for activated powers.':'Binding failed. The host is intact.';if(ok){d.props=[];d.name=''}checkpoint()},!!reason)+act('Clear',()=>{d.props=[];d.name=''})+supplies()
    return pair(a,b)
   }
   function service(){
    return pair('<h3>Restore charge</h3><p>Pay for a full refill without consuming a soul. Prices depend on missing charge, Mercantile, Personality and disposition.</p>'+act('Use a Soul Vessel',()=>S.open()),
     s.en01.bindings.filter(b=>!b.sealed&&EN.live(b.uid)&&b.properties.some(p=>p.cost)).map(b=>{
      const missing=b.capacity-b.charge
      return '<p>'+esc(b.title||(S.carried(b.uid)?label(S.carried(b.uid)):b.uid))+' · '+Math.floor(b.charge)+' / '+b.capacity+' '+act(missing?'Refill · '+fee(npc,Math.ceil(missing/10))+' gold':'Full',()=>{recharge(b.uid,npc);checkpoint();msg='Reservoir restored.'},!missing)+'</p>'
     }).join('')||'No charged equipment.')
   }
   function study(){
    const unknown=items.filter(x=>binding(x.uid)?.sealed||!x.identified&&(mi15Def(x)||CAT.templates[x.templateId].jewelry))
    const bound=items.concat(Runes.tools()).filter(x=>binding(x.uid)&&!binding(x.uid).sealed)
    return pair('<h3>Identification · '+fee(npc,6)+' gold</h3>'+unknown.map(x=>'<p>'+act('Identify '+label(x),()=>{identify(x.uid,npc);checkpoint();msg='Identified and recorded.'})+'</p>').join('')+
     (!unknown.length?'<p>No unknown items.</p>':'')+act('Claim mystery staff',()=>{sample();checkpoint()},s.flags.en03Sample)+
     '<p>Identify a binding to reveal its powers. Disenchant it to learn each property for reuse.</p>',
     '<h3>Disenchant · '+fee(npc,8)+' gold</h3><p>Unequip first. Removes all powers and remaining charge. You retain the blank and recover the patterns.</p>'+
     bound.map(x=>'<hr><strong>'+esc(label(x))+'</strong><p>'+esc(EN.describe(x.uid)).replaceAll('\n','<br>')+'</p>'+
      act(!canStrip(x)?'Protected or equipped':confirm===x.uid?'Confirm removal':'Disenchant',()=>{
       if(confirm!==x.uid){confirm=x.uid;return}
       strip(x.uid,npc);checkpoint();change('Archive');msg='Patterns recovered.'
      },!canStrip(x))+(confirm===x.uid?act('Cancel',()=>{confirm=''}):'')).join(''))
   }
   function archive(){
    const rows=s.en03.records.slice().reverse().filter(r=>matches([r.title,r.source,r.kind,...r.props.map(text)].join(' ')))
    return pair('<h3>Enchantment archive</h3>'+search()+'<p>Recovered properties can be combined with your own spells and constant effects.</p><p>'+rows.length+' records</p>',
     rows.map(r=>'<h3>'+esc(r.title)+'</h3><small>'+esc(r.kind+' · '+r.source+' · Day '+(1+Math.floor(r.hour/24)))+'</small>'+r.props.map((p,i)=>'<div>'+(r.kind==='Recovered'?act('Add',()=>add(recover(r.id,i))):'')+esc(text(p))+'</div>').join('')+'<hr>').join('')||'No matching enchantments.')
   }
   windowUI('inscribe',esc(npc?.label||'Enchanting'),()=>{
    let body
    try{body=tab==='Create'?editor():tab==='Study'?study():tab==='Recharge'&&npc?service():archive()}catch(e){body=esc(e.message)}
    return '<div class="ms02 en03"><div class="msTop">'+['Create','Study','Archive',...(npc?['Recharge']:[])].map(t=>act(t,()=>change(t),tab===t)).join('')+'<span>'+s.gold+' gold · '+(npc?'NPC service':'Enchanting '+s.skills.Enchanting)+'</span></div>'+body+
    '<footer>'+act('Legacies',()=>Legacies.open())+act('Runework',()=>Runes.open())+(dpDev()?act('EN04 kit',()=>{Implements.kit();checkpoint();msg='Equipment issued. Open the spellbook to assign powers.'},s.flags.implements04):'')+act('Buy parchment · 3 gold',()=>{Implements.buy();checkpoint();msg='Blank parchment added.'})+act('Soul workshop',()=>S.open())+act('Spellbook',()=>Craft.book())+act('Close',play)+'</footer><div role="status">'+esc(msg)+'</div></div>'
   })
   for(const k of Object.keys(d)){
    const el=panel.querySelector('#ins-'+k)
    if(el)el.onchange=()=>{d[k]=k==='value'?Number(el.value):el.value;if(k!=='name'){const y=el.closest?.('section')?.scrollTop;render();const next=panel.querySelector('#ins-'+k);if(next&&y)next.closest('section').scrollTop=y}}
    if(el&&k==='name'){el.oninput=()=>{d.name=el.value};el.onchange=()=>{if(!clean(d.name)){d.name='Inscription';render()}}}
   }
  }
  render()
 }
 return {recharge,init,validate,open,identify,strip,sample,create,quote,fromSpell,passive,recover}
})()
