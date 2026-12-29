// MS02 • Permanent knowledge and immutable, named recipes. Only source data is saved.
const Craft=(()=>{
 const C=MagicCore,legacy=[['Spark',3,'Arcane strike'],['Mend',4,'Restore five Health'],['Still Step',2,'Muffle footsteps'],...MaxxiaArcana.spells.map(x=>[x.name,x.cost,x.description])]
 const initial=[...legacy.map(x=>x[0]),...MS.names]
 const base=['III.014','III.015','III.016','III.075','III.077','III.003','III.079','core.muffle','III.086','core.ward','III.130','III.041']
 const tips={
  'III.014':'Burn visible enemies.','III.015':'Strike with electricity.','III.016':'Inflict frost damage.',
  'III.075':'Recover Health up to your maximum.','III.077':'Recover Fatigue up to your maximum.',
  'III.003':'Reduce incoming physical harm by a percentage.','III.079':'Temporarily raise the selected attribute.',
  'III.041':'Create a pale local magical light. Magnitude determines its brightness.','core.muffle':'Suppress footstep noise.','III.086':'Restore only the Health actually taken.',
  'core.ward':'Subtract points from each incoming combat hit.','III.130':'Conjure a defensive barrier. Shield benefits cap at 85%.',
  'III.023':'Deal untyped arcane damage.','III.027':'Apply toxin damage to enemies.',
  'III.042':'Chance to evade incoming attacks.','III.117':'Increase physical accuracy by percentage points.',
  'III.057':'Remove your timed magical effects.','III.135':'Strike enemies with radiant energy.',
  'III.080':'Temporarily increase effective maximum Health.', 'III.024':'Drain your own Magicka.'
 }
 const attributes=['Intelligence','Endurance','Personality','Speed','Strength','Agility','Willpower','Luck']
 const attack=['touch','projectile','beam','cone','sphere','burst','ground','chain','line','ring','cylinder','box','dome','cloak','wall']
 const area=['sphere','burst','ground','chain','ring','cylinder','box','dome','cloak']
 const field=Object.fromEntries(['heat','cold','rain','wind','use','break','repair'].map((k,i)=>['field.'+k,MaxxiaArcana.spells[i]]))
 for(const [id,f] of Object.entries(field)){base.push(id);tips[id]=f.description+' Single or ritual. Aim at a surface.'}
 const getDef=id=>C.effects[id]
 const hostile=id=>getDef(id).hostile||Pact.aimed(getDef(id).key)
 const binary=id=>['core.muffle','III.057'].includes(id)
 const channel=mode=>['continuous','sustained'].includes(mode)
 const parameterType=k=>k.endsWith('-attribute')?'Attribute':k.endsWith('-skill')?'Skill':null
 const choices=k=>parameterType(k)==='Skill'?C.schools:attributes
 const line=(effect,power,duration=0,shape=hostile(effect)?'projectile':'self',parameter='')=>({
  effect,min:power,max:power,duration,shape,parameter:parameterType(getDef(effect).key)?parameter||(parameterType(getDef(effect).key)==='Skill'?'Destruction':'Speed'):'',range:12,radius:3,width:1,height:3,angle:55,limit:4,...(Matter.spec(effect)?Matter.defaults(Matter.spec(effect)):{})})
 const stock=[
  ['Glass Needle','single',line('III.023',9),'A fine dart of pure arcane force.'],
  ['Adder Teeth','single',line('III.027',3,4,'touch'),'A poisoning touch that lasts four seconds.'],
  ['Silk Mirage','single',line('III.042',20,25),'A shifting outline diverts incoming blows.'],
  ['Duelist’s Eye','single',line('III.117',20,30),'Focus your eye on the opening before a strike.'],
  ['Unweave','single',line('III.057',1),'Clear enchantments currently sustained on your body.'],
  ['White Noon','single',line('III.135',8,0,'burst'),'A short pulse of sunlight around the caster.'],
  ['Seven Winds','single',line('III.079',22,35,'self','Agility'),'Move lightly and find your balance.'],
  ['Iron Grip','single',line('III.079',20,35,'self','Strength'),'Strengthen the sword arm and lifting grip.'],
  ['Winter Mouth','continuous',line('III.016',12,0,'cone'),'Sweep a continuous fan of cold.'],
  ['Violet Lantern','charged',line('III.015',11,0,'beam'),'Charge a piercing line of lightning.'],
  ['Thorn Crown','sustained',line('III.014',5,0,'cloak'),'A moving circle of flame. Tap again to end.'],
  ['Pale Tide','ritual',line('III.086',6,0,'burst'),'Draw life from nearby enemies after a two-second invocation.'],
  ['Last Reserve','reactive',line('III.075',10),'Arm a healing response to the next attack.'],
  ['Still Water','single',line('III.079',18,45,'self','Willpower'),'Focus before attempting a difficult spell.'],
  ['Wayfarer’s Luck','single',line('III.079',16,30,'self','Luck'),'A little good fortune on your journey.'],
  ['Copper Guard','single',line('III.130',35,25),'Bind a temporary shield without occupying a hand.']
 ].map(([name,mode,row,description],i)=>({id:'academy.'+i,name,mode,rows:[row],description}))
 Pact.teach(stock,line,tips)
 Matter.teach(stock,line,tips)
 curriculum(stock,line)
 const texts=[
  ['A Needle of Light',0,'Hold the image of a single grain of glass. Let the edges vanish until only the point remains. The force of the spell travels along that point.'],
  ['Footprints on the Glass',2,'The image an attacker strikes need only be a finger’s breadth from your skin. Let it walk beside you, always a little out of step.'],
  ['The Last Knot',4,'A spell tied to the body has a beginning and an end. Find the first loop and draw it backwards. Be warned that useful bindings unravel too.']
 ]
 function practice(){
  if(!ok()||Meridian.area()!==6)return
  const g=data(),learned=[...new Set([...g.learned,...stock.map((_,i)=>i)])]
  commit({...g,learned},0);book()
 }
 const fresh=()=>({version:1,serial:0,learned:[],custom:[],stars:[],read:[]})
 const data=()=>s.grimoire??=fresh()
 const norm=n=>n.trim().toLowerCase()
 const blank=()=>({name:'',mode:'single',rows:[]})
 function known(g=data()){return [...new Set([...base,...g.learned.flatMap(i=>stock[i].rows.map(r=>r.effect))])]}
 function fields(r,mode){
  const k=r.shape,id=r.effect,out={}
  if(Matter.spec(id))return Matter.fields(Matter.spec(id))
  if(field[id])return {range:['Reach · m',1,20]}
  if(!binary(id)){out.min=['Minimum',1,80];out.max=['Maximum',1,80]}
  if(!channel(mode)&&id!=='III.057')out.duration=['Duration · s',getDef(id).op==='status'?1:0,120]
  if(!['self','touch','burst','cloak'].includes(k))out.range=['Reach · m',1,32]
  if(area.includes(k))out.radius=['Radius · m',1,12]
  if(['line','wall','ring','beam','box','projectile'].includes(k))out.width=['Width · m',.25,8,.25]
  if(['wall','cylinder','box','ring'].includes(k))out.height=['Height · m',1,10]
  if(k==='cone')out.angle=['Angle · °',10,150]
  if(k==='chain')out.limit=['Targets',2,8]
  return out
 }
 function clean(r,mode,allowed){
  if(!r||!allowed.includes(r.effect)||!(Pact.shapes(getDef(r.effect),attack)).includes(r.shape))throw Error('Choose a valid learned effect and delivery.')
  if(Matter.spec(r.effect))return Matter.clean(Matter.spec(r.effect),r,mode)
  if(field[r.effect]&&!['single','ritual'].includes(mode))throw Error('Surface effects require single or ritual casting.')
  const def=getDef(r.effect),out={effect:r.effect,shape:r.shape,range:r.shape==='touch'?2:0,parameter:''}
  if(channel(mode))out.duration=0
  if(field[r.effect])out.parameter=field[r.effect].name
  if(Pact.aimed(def.key))out.filter='all'
  if(r.shape!=='self'&&Pact.shapes(def,attack).includes('self'))out.filter='all'
  if((def.key.startsWith('summon-')||def.id==='core.raise')&&channel(mode))throw Error('Summoning needs a timed casting.')
  if(parameterType(def.key)){
   if(!choices(def.key).includes(r.parameter))throw Error('Choose an attribute.')
   out.parameter=r.parameter
  }
  for(const [k,[,lo,hi,step=1]] of Object.entries(fields(r,mode))){
   const n=r[k]
   if(!Number.isFinite(n)||n<lo||n>hi||!Number.isInteger(n/step))throw Error('Check '+k+'.')
   out[k]=n
  }
  if(out.min>out.max)throw Error('Minimum exceeds maximum.')
  if(channel(mode)&&def.op==='cleanse')throw Error('Dispel needs a single release.')
  if(r.shape==='chain')out.limit=r.limit
  return out
 }
 function compile(recipe,g=data(),preview=false,allowed=known(g)){
  if(!recipe||!C.modes.includes(recipe.mode)||!Array.isArray(recipe.rows)||!recipe.rows.length||recipe.rows.length>8)throw Error('Choose one to eight effects.')
  if(recipe.rows.filter(r=>Matter.spec(r?.effect)).length>1)throw Error('Use one voxel operation per spell. Actor effects may be combined with it.')
  const rows=recipe.rows.map(r=>clean(r,recipe.mode,allowed))
  const p=C.compile({id:preview?'preview':recipe.id,name:recipe.name,mode:recipe.mode,rows})
  const d=p.rows[0].def
  const fx=({shock:'beam',fire:'fire',frost:'frost',poison:'venom'})[d.element]||(d.school==='Restoration'?'heal':'ward')
  return {...p,fx,description:recipe.description||p.rows.map(describe).join(' · ')}
 }
 function describe(r){
  if(Matter.spec(r.def.id))return Matter.describe(Matter.spec(r.def.id),r)
  if(field[r.def.id])return r.def.name+' · aimed surface · '+r.range+'m'
  const a=r.def.name+(r.parameter?' '+r.parameter:'')
  return a+(binary(r.def.id)?'':' '+r.min+(r.min!==r.max?'–'+r.max:''))+' · '+r.shape+(r.duration?' · '+r.duration+'s':'')+(r.range?' · '+r.range+'m':'')+(area.includes(r.shape)?' · radius '+r.radius+'m':'')+
   (r.shape==='cone'?' · '+r.angle+'°':'')+(r.shape==='chain'?' · '+r.limit+' targets':'')+
   (['wall','beam','line','box','ring','projectile'].includes(r.shape)?' · width '+r.width+'m':'')+
   (['wall','box','cylinder','ring'].includes(r.shape)?' · height '+r.height+'m':'')
 }
 const legal=n=>typeof n==='string'&&n===n.trim()&&/^[\p{L}\p{N}][\p{L}\p{N} .'’!?_-]{0,39}$/u.test(n)
 function validate(w){
  const g=w.grimoire;if(g===undefined)return
  if(!g||g.version!==1||!Number.isSafeInteger(g.serial)||g.serial<0||!['learned','custom','stars','read'].every(k=>Array.isArray(g[k])&&new Set(g[k]).size===g[k].length)||g.custom.length>128||g.learned.some(i=>!Number.isInteger(i)||!stock[i])||g.read.some(i=>!Number.isInteger(i)||!texts[i]||!g.learned.includes(texts[i][1])))throw Error('Invalid spellbook')
  const used=new Set([...initial,...stock.map(x=>x.name)].map(norm)),ids=new Set()
  const allowed=known(g)
  for(const r of g.custom){
   if(!legal(r.name)||used.has(norm(r.name))||!/^user\.[1-9]\d*$/.test(r.id)||+r.id.slice(5)>g.serial||ids.has(r.id)||r.description!==undefined)throw Error('Invalid inscription')
   compile(r,g,false,allowed);used.add(norm(r.name));ids.add(r.id)
  }
  const names=[...initial,...g.learned.map(i=>stock[i].name),...g.custom.map(x=>x.name),...RH.powerNames(w)]
  if(g.stars.some(n=>!names.includes(n))||!names.includes(w.spell)||w.mx?.slots.some(k=>k?.startsWith('s:')&&!names.includes(k.slice(2))))throw Error('Missing spell')
 }
 let cache,compiled,byName,catalogue
 function library(){
  if(!catalogue){
   const g={learned:stock.map((_,i)=>i)},allowed=known(g)
   catalogue=stock.map(r=>compile(r,g,false,allowed))
  }
  return catalogue
 }
 function list(){
  const g=data()
  if(cache!==g){const allowed=known(g);compiled=[...g.learned.map(i=>library()[i]),...g.custom.map(r=>compile(r,g,false,allowed))];byName=new Map(compiled.map(p=>[p.name,p]));cache=g}
  return compiled
 }
 const find=n=>{list();return byName.get(n)}
 const names=(includePowers=true)=>[...initial,...list().map(p=>p.name),...(includePowers?RH.powerNames():[])]
 const factor=d=>Math.max(.65,1.13-(d-40)*.004-(s.skills.Mercantile||0)*.004-(Traits.get('Personality')-40)*.002)
 const price=(p,d=50,custom=false)=>Math.max(1,Math.round((custom?3+p.cost*2+p.rows.length:4+p.cost*3)*factor(d)))
 let access=null
 function visit(label,d,live,course='all'){
  access={owner:s,label,d,live,course}
 }
 const ok=()=>access?.owner===s&&access.d>=25&&access.live()
 function available(i){const course=access?.course,school=library()[i].rows[0].def.school;return Array.isArray(course)?library()[i].rows.every(r=>course.includes(r.def.id)):course==='all'||course===school||course==='arcane'&&['Illusion','Mysticism','Conjuration'].includes(school)||course==='field'&&['Destruction','Restoration','Alteration'].includes(school)}
 function commit(g,cost){
  if(!ok())throw Error('Return to the teacher.')
  if(cost>s.gold)throw Error('Not enough gold.')
  validate({...s,grimoire:g})
  if(cost&&!commitItem({type:'spellFee',cost,expectedRevision:s.inventoryState.revision},d=>{d.grimoire=g}))throw Error('Purchase failed.')
  if(!cost)s.grimoire=g
  if(cost)mark('Mercantile')
  updateHUD();checkpoint();cue('confirm')
 }
 function buy(i,reading=-1){
  const g=data(),r=stock[i],study=reading!==-1
  if(!ok()||!r||(study?texts[reading]?.[1]!==i:!available(i)))throw Error('Lesson unavailable.')
  if(g.learned.includes(i))throw Error('Already learned.')
  const next={...g,learned:[...g.learned,i],read:study?[...g.read,reading]:g.read}
  commit(next,study?0:price(library()[i],access.d))
  note('Learned '+r.name);return r.name
 }
 function make(draft){
  const g=data(),name=draft.name.trim()
  if(!legal(name))throw Error('Use a name of 1–40 letters, digits or simple punctuation.')
  if([...names(),...MaxxiaAncestry.ancestry.map(r=>r.power).filter(Boolean),...MaxxiaAncestry.heritage.map(h=>h.power).filter(Boolean),...stock.map(x=>x.name)].some(n=>norm(n)===norm(name)))throw Error('That name is already in use.')
  if(g.custom.length>=128)throw Error('Your 128 inscriptions are full.')
  const r={id:'user.'+(g.serial+1),name,mode:draft.mode,rows:draft.rows.map(x=>({...x}))}
  const sp=compile(r,g),fee=price(sp,access?.d,true)
  commit({...g,serial:g.serial+1,custom:[...g.custom,r]},fee)
  note('Inscribed '+name);return name
 }
 const chance=p=>C.chance(p,{skills:Pact.skills(),will:Traits.get('Willpower'),luck:Traits.get('Luck'),stamina:s.fatigue/12,noise:MS.value('sound')})
 const cost=p=>p.cost+(p.channel?'/s':p.mode==='charged'?'–'+2*p.cost:'')
 const icon=n=>'<i class="sigil sig'+C.schools.indexOf(n)+'">'+['◇','✴','◐','✧','✚','⬡'][C.schools.indexOf(n)]+'</i>'
 const options=(values,current)=>values.map(x=>'<option '+(x===current?'selected':'')+'>'+esc(x)+'</option>').join('')
 const pick=(id,values,current)=>'<select aria-label="'+id+'" id="ms2'+id+'">'+options(values,current)+'</select>'
 const get=id=>panel.querySelector('#ms2'+id)
 const feedback=msg=>{let o=get('Message');if(o)o.textContent=msg;else note(msg)}
 const safe=fn=>()=>{try{fn()}catch(e){feedback(e.message)}}
 const action=(title,fn,disabled=false)=>button(title,safe(fn),disabled)
 const info=p=>'<h3>'+icon(p.rows[0].def.school)+esc(p.name)+'</h3><p>'+esc(p.description)+'</p><div class="msTags">'+esc(p.mode)+' · '+cost(p)+' Magicka · '+chance(p)+'% chance</div>'+p.rows.map(r=>'<p>'+icon(r.def.school)+esc(describe(r))+'<br><small>'+r.def.school+'</small></p>').join('')
 const message='<div id="ms2Message" role="status"></div>'
 function desk(label,d,live,course='all',gate=null){
  visit(label,d,live,course)
  windowUI('msDesk',esc(label),()=>'<div class="ms02"><p>Choose a service. You carry '+s.gold+' gold.</p><div class="msServices">'+action('Enchanted stock',()=>Armory.open({label,d,live}))+action('Buy spells',()=>shop())+action('Spellmaking',()=>maker(),!!gate&&!gate('spellmaking'))+action('Enchanting',()=>Inscription.open({label,d,live}),!!gate&&!gate('enchanting'))+action('Study the lectern',()=>study())+(dpDev()&&Meridian.area()===6?action('Trials',Academy.menu)+action('Test · Learn all spells free',practice):'')+action('My spellbook',()=>book())+'</div>'+back()+'</div>')
 }
 function hall(){
  const x=s.x,west=x<1500,east=x>1509
  desk(west?'Ilyra · Archive of the Veil':east?'Oren · Field College':'Kestrel Academy · High Lectern',50,()=>Meridian.area()===6&&Math.abs(s.y-1447.5)<2.5&&Math.abs(s.x-x)<2.5,west?'arcane':east?'field':'all')
 }
 function shop(selected=-1,msg='',filters={text:'',school:'All',mode:'All',newOnly:false}){
  if(!ok())return
  const g=data(),items=library().map((p,i)=>({p,i})).filter(x=>available(x.i))
  const {i,p}=items.find(x=>x.i===selected)||items.find(x=>!g.learned.includes(x.i))||items[0]
  const fee=price(p,access.d),have=g.learned.includes(i)
  windowUI('msShop','Spells · '+esc(access.label),()=>'<div class="ms02"><div class="msPair"><section><div class="catalog06"><input id="ms2Search" type="search" placeholder="Spell or effect" aria-label="Spell or effect">'+pick('School',["All",...C.schools],filters.school)+pick('Mode',["All",...C.modes],filters.mode)+'<label><input type="checkbox" id="ms2Unlearned"> Unlearned</label><small id="ms2Count"></small></div><div class="msScroll">'+items.map(({i:j,p:t})=>action(icon(t.rows[0].def.school)+esc(t.name)+' <b>'+(g.learned.includes(j)?'Known':price(t,access.d)+' gp')+'</b>',()=>shop(j,"",filters),i===j)).join('')+'</div></section><section>'+info(p)+'<p class="msTip">Teaches '+esc(p.rows.map(r=>r.def.name).join(", "))+'</p></section></div>'+message+'<footer>Gold '+s.gold+' <span>Price '+fee+'</span>'+action(have?'Known':fee>s.gold?'Need '+(fee-s.gold)+' gp':'Buy',()=>{buy(i);shop(i,'Learned '+p.name,filters)},have||fee>s.gold)+back()+'</footer></div>')
  const search=get('Search'),box=get('Unlearned')
  if(search&&box&&panel.querySelector('.msScroll')){
   const buttons=panel.querySelectorAll('.msScroll button')
   search.value=filters.text;box.checked=filters.newOnly
   const words=items.map(({p})=>[p.name,p.description,...p.rows.map(r=>r.def.name)].join(' ').toLowerCase())
   function apply(){
    Object.assign(filters,{text:search.value,school:get('School').value,mode:get('Mode').value,newOnly:box.checked})
    let count=0
    const q=filters.text.trim().toLowerCase()
    buttons.forEach((b,j)=>{
     const {i,p}=items[j]
     b.hidden=!words[j].includes(q)||filters.newOnly&&g.learned.includes(i)||filters.school!=='All'&&filters.school!==p.rows[0].def.school||filters.mode!=='All'&&filters.mode!==p.mode
     if(!b.hidden)count++
    })
    get('Count').textContent=count+' / '+items.length
    panel.querySelector('.msScroll').scrollTop=0
    panel.querySelector('footer button').disabled=have||fee>s.gold||buttons[items.findIndex(x=>x.i===i)].hidden
   }
   search.oninput=box.onchange=get('School').onchange=get('Mode').onchange=apply
   apply()
  }
  feedback(msg);getSelected()
 }
 function getSelected(){panel.querySelector('.msScroll button:disabled')?.scrollIntoView({block:'nearest'})}
 function study(i=0,msg=''){
  if(!ok())return
  const [title,j,excerpt]=texts[i],r=stock[j]
  windowUI('msStudy','Lectern · '+esc(access.label),()=>'<div class="ms02"><div class="msPair"><section><h3>Study texts</h3><div class="msScroll">'+texts.map(([t],k)=>action(esc(t),()=>study(k),k===i)).join('')+'</div></section><section><h3>'+esc(title)+'</h3><p>'+esc(excerpt)+'</p><p class="msTip">'+esc(r.name)+' · '+esc(r.description)+'</p></section></div>'+message+'<footer>'+action(data().learned.includes(j)?'Already learned':'Study · Free',()=>{buy(j,i);study(i,'Learned '+r.name)},data().learned.includes(j))+back()+'</footer></div>')
  feedback(msg)
 }
 function maker(d=blank(),edit=null,filter='All',msg=''){
  if(!ok())return
  const effects=known().map(id=>getDef(id)).filter(x=>filter==='All'||x.school===filter||filter==='Voxel'&&Matter.spec(x.id))
  const rowTitle=r=>describe(compile({...d,rows:[r]},data(),true).rows[0])
  const describeRow=r=>{try{return rowTitle(r)}catch{return getDef(r.effect).name+' · change mode'}}
  const change=(i,r)=>maker(d,{i,r:{...r}},filter)
  function move(i,j){[d.rows[i],d.rows[j]]=[d.rows[j],d.rows[i]];maker(d,null,filter)}
  function panelRow(r,i){
   return '<div class="msLine">'+action(icon(getDef(r.effect).school)+esc(describeRow(r)),()=>change(i,r))+action('↑',()=>move(i,i-1),!i)+action('↓',()=>move(i,i+1),i===d.rows.length-1)+action('×',()=>{d.rows.splice(i,1);maker(d,null,filter)})+'</div>'
  }
  function reconcile(r){
   if(getDef(r.effect).op==='status'&&!r.duration)r.duration=10
  }
  function addEffect(x){
   const r=line(x.id,binary(x.id)?1:5);reconcile(r);change(d.rows.length,r)
  }
  const modeHelp={single:'Click once to cast.',continuous:'Hold to channel. Magnitudes are per second for damage and recovery.',charged:'Hold up to 1.4 s. Cost and power grow together.',sustained:'Tap to start or end upkeep.',ritual:'Hold for two seconds to complete.',reactive:'Arm now. Pay and fire on the next incoming attack.'}
  function loadRecipe(){
   const source=get('Copy').value
   const old=[...stock,...data().custom].find(x=>x.name===source)
   if(old)maker({name:'',mode:old.mode,rows:old.rows.map(x=>({...x}))})
  }
  function overlay(){
   const {r,i}=edit,f=getDef(r.effect)
   return '<div class="msVeil"><section class="msEdit" role="dialog" aria-label="Edit effect"><h3>'+icon(f.school)+esc(f.name)+'</h3><p>'+f.school+' · '+esc(tips[f.id])+'</p><label>Delivery '+(Matter.spec(r.effect)||field[r.effect]?'Aimed surface':pick('Shape',Pact.shapes(getDef(r.effect),attack),r.shape))+'</label>'+(Matter.spec(r.effect)?.material?'<label>Material '+pick('Material',Matter.options(Matter.spec(r.effect)),r.parameter)+'</label>':'')+(parameterType(f.key)?'<label>'+parameterType(f.key)+' '+pick('Attribute',choices(f.key),r.parameter)+'</label>':'')+Object.entries(fields(r,d.mode)).map(([k,[text,min,max,step=1]])=>'<label>'+text+'<input aria-label="'+text+'" data-knob="'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+r[k]+'"><output id="ms2'+k+'">'+r[k]+'</output></label>').join('')+'<div id="ms2Quote"></div><footer>'+action('OK',()=>{clean(r,d.mode,known());d.rows[i]={...r};maker(d,null,filter)})+action('Cancel',()=>maker(d,null,filter))+'</footer></section></div>'
  }
  windowUI('msMaker','Spellmaking · '+esc(access.label),()=>'<div class="ms02"><div '+(edit?'inert':'')+'><div class="msTop"><label>Name <input id="ms2Name" maxlength="40" placeholder="Name your spell" value="'+esc(d.name)+'"></label>'+pick('Mode',C.modes,d.mode)+'<span id="ms2Stats"></span></div><p class="msTip">'+modeHelp[d.mode]+'</p><div class="msPair"><section><h3>Known effects '+pick('School',['All','Voxel',...C.schools],filter)+'</h3><div class="msScroll">'+effects.map(x=>'<div title="'+esc(x.school+' · '+tips[x.id])+'">'+action(icon(x.school)+esc(x.name),()=>addEffect(x),d.rows.length>=8)+'</div>').join('')+'</div></section><section><h3>Effects · '+d.rows.length+' / 8</h3><div class="msScroll">'+(d.rows.map(panelRow).join('')||'<p>Select an effect to configure it. Click a finished row to edit it.</p>')+'</div></section></div>'+message+((g=>g.custom.length||g.learned.length?'<div class="msCopy">'+pick('Copy',['Copy a recipe',...g.learned.map(i=>stock[i].name),...g.custom.map(r=>r.name)],'Copy a recipe')+action('Use as template',loadRecipe)+'</div>':'')(data()))+'<footer>Gold '+s.gold+' <span id="ms2Fee"></span>'+action('Buy',()=>{const n=make(d);book(n,'Inscribed '+n)})+action('Clear',()=>maker())+action('Cancel',closeWindow)+'</footer></div>'+(edit?overlay():'')+'</div>')
  const input=get('Name');if(!input)return
  function redraw(){
   const rows=d.rows.slice();if(edit)rows[edit.i]=edit.r
   const a=get('Stats'),b=get('Fee'),q=get('Quote')
   try{
    const p=compile({...d,rows},data(),true),fee=price(p,access.d,true)
    a.textContent=cost(p)+' Magicka · '+chance(p)+'% chance'
    b.textContent='Price '+fee+' gp'
    if(q)q.textContent=a.textContent+' · '+b.textContent
    feedback(fee>s.gold?'Need '+(fee-s.gold)+' more gold.':p.cost>s.maxSP?'Exceeds your maximum Magicka.':msg)
   }catch(err){a.textContent='—';b.textContent='';if(q)q.textContent=err.message;feedback(rows.length?err.message:'')}
  }
  input.oninput=()=>{d.name=input.value}
  get('Mode').onchange=e=>{d.mode=e.target.value;maker(d,null,filter)}
  get('School').onchange=e=>maker(d,null,e.target.value)
  if(edit){
   const r=edit.r
   if(get('Shape'))get('Shape').onchange=e=>{r.shape=e.target.value;maker(d,edit,filter)}
   if(get('Material'))get('Material').onchange=e=>{r.parameter=e.target.value;redraw()}
   if(get('Attribute'))get('Attribute').onchange=e=>{r.parameter=e.target.value}
   panel.querySelectorAll('[data-knob]').forEach(el=>el.oninput=()=>{
    const k=el.dataset.knob;r[k]=+el.value
    if(r.min>r.max)r[k==='min'?'max':'min']=r[k]
    panel.querySelectorAll('[data-knob]').forEach(b=>{b.value=r[b.dataset.knob];get(b.dataset.knob).textContent=b.value})
    redraw()
   })
   get('Shape')?.focus()
  }
  panel.onkeydown=e=>{if(e.code==='Escape'){e.stopPropagation();e.preventDefault();if(edit)maker(d,null,filter);else closeWindow()}}
  redraw()
 }
 function book(selected=s.spell,msg='',school='All',sort='All',query='',confirm=false){
  const g=data(),all=[...legacy,...MS.entries()],custom=g.custom.find(x=>x.name===selected)
  const powers=EN.powers(),power=powers.find(a=>a.key===selected)
  const row=all.find(x=>x[0]===selected)||all[0],name=row[0],p=MS.lookup(name),fav=g.stars.includes(name)
  const star=()=>{g.stars=fav?g.stars.filter(n=>n!==name):[...g.stars,name];checkpoint();book(name,'',school,sort,query)}
  const ready=()=>{if(power){MX.assign(MX.state().index,power.key);play();MX.select(MX.state().index);return} s.spell=name;MX.manual();s.ready=false;s.flags.magicReady=true;updateHUD();play()}
  const remove=()=>{
   if(!confirm)return book(name,'Delete this inscription and clear its shortcuts?',school,sort,query,true)
   const m=MX.state();m.slots=m.slots.map(k=>k==='s:'+name?null:k)
   s.grimoire={...g,stars:g.stars.filter(n=>n!==name),custom:g.custom.filter(r=>r!==custom)}
   if(s.spell===name)s.spell='Spark'
   updateHUD();checkpoint();book(s.spell,'Inscription removed.')
  }
  const choose=n=>book(n,'',school,sort,get('Search')?.value||'')
  windowUI('msBook','Spellbook · '+all.length,()=>{
   const tail=powers.length?'<h3 id="ms2PowerTitle">Item powers · Charge / Cost</h3>'+powers.map(a=>'<div class="uspell '+(a===power?'current02':'')+'" data-mx="'+esc(a.key)+'" title="'+esc(a.label+' · '+a.uid)+'">'+action('✦ '+esc(a.label)+' <b>'+Math.floor(a.charge)+' / '+a.cost+(a.sp?.channel?'/s':'')+'</b>',()=>choose(a.key))+'</div>').join(''):''
   const details=power?'<h3>'+esc(power.name)+'</h3><p>'+esc(power.host)+' · '+esc(power.uid)+'</p><p>'+Math.floor(power.charge)+' charge available · '+power.cost+(power.sp?.channel?' per second':' per use')+'</p>'+(power.sp?'<p>'+esc(power.sp.mode)+'</p>'+power.sp.rows.map(r=>'<p>'+esc(describe(r))+'</p>').join(''):''):''
   const rows=all.map(([n,c,d])=>{
    const sp=MS.lookup(n),sch=sp.rows[0].def.school,starred=g.stars.includes(n),isDaily=!!sp.ancestral
    return (isDaily&&RH.powerNames()[0]===n?'<h3 id="ms2AncestryTitle">Ancestral powers · Once per day</h3>':'')+'<div class="uspell ' +(!power&&name===n?'current02':'')+'" data-spell="'+esc(n)+'" title="'+esc(MS.info(n)+' · '+d)+'">'+action(icon(sch)+(starred?'★ ':'')+esc(n)+' <b>'+(isDaily?esc(RH.powerStatus(n))+' / 1/day':MS.chance(n)+'% / '+MS.costText(n))+'</b>',()=>choose(n))+'</div>'
   }).join('')
   return '<div class="ms02"><div class="msTop"><input id="ms2Search" value="'+esc(query)+'" placeholder="Find a spell or effect" aria-label="Search spells">'+pick('School',['All',...C.schools],school)+pick('Group',['All','Voxel','Favourites','Custom','Learned','Item powers','Ancestral powers'],sort)+'</div><div class="msPair"><section><h3>Spell · Chance / Cost</h3><div class="msScroll">'+rows+tail+'<p id="ms2Empty" hidden>No matching spells.</p></div></section><section>'+(power?details:p.ancestral?'<h3>'+esc(name)+'</h3><p>'+esc(MS.info(name))+'</p><p>'+esc(p.description)+'</p><p>Guaranteed activation · 24 world hours between uses.</p>':p.id?info(p):'<h3>'+icon(p.rows[0].def.school)+esc(name)+'</h3><p>'+esc(row[2])+'</p><p>'+esc(MS.info(name))+' · '+MS.costText(name)+' Magicka</p>')+'<p>'+(power?'':action(fav?'★ Favourite':'☆ Favourite',star))+action('Ready',ready)+(!power&&custom?action(confirm?'Confirm deletion':'Delete',remove):'')+'</p><hr><small>Assign shortcut</small><div class="msSlots">'+Array.from({length:10},(_,i)=>action(i===9?'RMB':i+1,()=>{if(MX.assign(i,power?power.key:'s:'+name)){checkpoint();feedback((power?power.name:name)+' → '+(i===9?'Off hand':'Slot '+(i+1)))}})).join('')+'</div></section></div>'+message+'<footer>'+action('Catalogue',()=>Armory.open())+action('Legacies',()=>Legacies.open())+action('Runework',()=>Runes.open())+action('Enchanting',()=>Inscription.open())+action('Soul workshop',()=>Soul.open())+action('Arcane register',magicIndex)+(RH.body().arms===4?action('Assign lower hand spells',RH.lowerMagic):'')+action('Close',closeWindow)+'</footer></div>'
  })
  MX.bind();feedback(msg)
  const search=get('Search');if(!search)return
  const filter=()=>{
   let matches=0
   school=get('School').value;sort=get('Group').value
   const q=search.value.trim().toLowerCase();let count=0
   panel.querySelectorAll('.uspell').forEach(el=>{
    if(el.dataset.mx){
     const a=powers.find(x=>x.key===el.dataset.mx)
     el.hidden=!a||!['All','Item powers'].includes(sort)||school!=='All'&&!a.sp?.rows.some(r=>r.def.school===school)||![a.label,a.sp?.mode,...(a.sp?.rows.map(r=>r.def.name)||[])].join(' ').toLowerCase().includes(q)
     if(!el.hidden){count++;matches++}
     return
    }
    const n=el.dataset.spell,sp=MS.lookup(n)
    el.hidden=sort==='Item powers'||sort==='Ancestral powers'&&!sp.ancestral||!(school==='All'||sp.rows.some(r=>r.def.school===school))||
     sort==='Voxel'&&!sp.rows.some(r=>Matter.spec(r.def.id))||sort==='Favourites'&&!g.stars.includes(n)||sort==='Custom'&&!g.custom.some(r=>r.name===n)||sort==='Learned'&&!g.learned.some(i=>stock[i].name===n)||
     ![n,sp.description,sp.mode,...sp.rows.map(r=>r.def.name)].join(' ').toLowerCase().includes(q)
    if(!el.hidden)count++
   })
   if(get('PowerTitle'))get('PowerTitle').hidden=!matches;const h=panel.querySelector('#ms2AncestryTitle');if(h)h.hidden=RH.powerNames().every(n=>[...panel.querySelectorAll('[data-spell]')].find(e=>e.dataset.spell===n)?.hidden)
   get('Empty').hidden=!!count
  }
  search.oninput=get('School').onchange=get('Group').onchange=filter;filter()
  panel.querySelector('.current02:not([hidden])')?.scrollIntoView({block:'nearest'})
  panel.onkeydown=e=>{if(e.code==='Escape'||e.code==='Backspace'&&e.target.tagName!=='INPUT'){e.preventDefault();e.stopPropagation();closeWindow()}}
 }
 function foundry(learn=false){
  if(Meridian.area()!==7)return
  visit('Elemental Foundry',50,()=>Meridian.area()===7)
  if(!learn)return maker(blank(),null,'Voxel')
  const g=data(),lessons=stock.map((item,i)=>Matter.spec(item.rows[0].effect)?i:-1).filter(i=>i>=0)
  commit({...g,learned:[...new Set([...g.learned,...lessons])]},0)
  book('Battlement','Voxel lessons learned. Choose a shortcut below.','All','Voxel')
 }
 return {data,library,foundry,field,book,hall,desk,validate,find,list,names,known,compile,line,make,buy,stock,visit,price,maker,shop,study}
})();
