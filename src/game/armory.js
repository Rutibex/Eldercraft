// EN07. Catalogue rows are immutable recipes. Only purchased or found copies enter saves.
const Armory=(()=>{
 const schools=Academy.faculty.map(t=>t.school)
 const types={Sword:'MX-D-sword',Bow:'MX-I129',Arrows:'MX-I131',Cuirass:'MX-D-ironcuirass',Robes:'MX-I163',Ring:'MX-D-silverring',Staff:'MX-D-staff',Wand:'MX-I140',Scroll:'MX-EN04-scroll'}
 const marks=['Veil','Echo','Spring','Keystone','Ember','Pact']
 const mods=['Agility','Luck','Endurance','Strength','Willpower','Intelligence']
 const clean=t=>t.replace(/[^a-zA-Z0-9 ._-]/g,'').slice(0,40)
 let cache
 function library(){
  if(cache)return cache
  const items=[]
  function add(type,school,title,tier,props,desc){
   const quantity=type==='Arrows'?12:1
   const load=props.reduce((n,p)=>n+(p.cost||Math.abs(p.value)),0)
   const capacity=type==='Scroll'?1:type==='Arrows'?48:Math.max(60+tier*45,load*6)
   const price=Math.max(Math.ceil((CAT.templates[types[type]].baseValue||0)*quantity),Math.ceil((type==='Scroll'?12:type==='Arrows'?25:45)+tier*35+load*3))
   items.push({id:items.length,base:types[type],type,school,title:clean(title),tier,desc,quantity,capacity,price,props})
  }
  for(const [i,sp] of Craft.library().entries()){
   const school=sp.rows[0].def.school
   const type=sp.mode==='continuous'?'Wand':sp.mode==='charged'?'Staff':sp.mode==='reactive'?'Cuirass':sp.mode==='sustained'?'Ring':['Staff','Wand','Robes','Ring','Sword'][i%5]
   const cost=Math.max(2,Math.ceil(sp.cost*.85))
   add(type,school,type+' of '+sp.name,cost<8?0:cost<20?1:2,[{id:'arm07cast',name:clean(sp.name),recipe:sp.name,trigger:'use',cost}],sp.description)
  }
  schools.forEach((school,i)=>{
   const sig=marks[i],element=['III.016','III.015','III.014','III.016','III.014','III.015'][i]
   const passive=(mod,value,when='always')=>({id:'arm07wear',trigger:'wear',mod,value,when})
   const pulse=(trigger,effect,power,cost)=>({id:'arm07pulse',name:sig+' Pulse',trigger,cost,mode:'single',rows:[{effect,power,shape:trigger==='strike'?'touch':'self'}]})
   const make=(type,tier,...props)=>add(type,school,sig+' Guild '+type,tier,props,'Kestrel Academy · '+school+' workshop')
   make('Sword',2,pulse('strike',element,10,4),passive(mods[i],4,'injured'))
   make('Bow',1,pulse('strike',element,7,3))
   make('Arrows',0,pulse('strike',element,5,2))
   make('Cuirass',2,passive('protection',6),pulse('hurt','III.077',6,3))
   make('Robes',1,passive(mods[i],7),pulse('use','III.077',18,4))
   make('Ring',0,passive(mods[i],6,i%2?'night':'day'))
   make('Scroll',0,pulse('use',i%2?'III.077':'III.075',15+i*2,1))
   make('Staff',2,passive(mods[i],3),{...pulse('use',element,20,8),mode:'charged',rows:[{effect:element,power:20,shape:'projectile',range:18,width:.5}]})
   make('Wand',1,{...pulse('use',element,8,5),mode:'continuous',rows:[{effect:element,power:8,shape:'beam',range:10,width:.4}]})
  })
  cache=items;return cache
 }
 function issue(rows,gold=0,sealed=false){
  const old=s.inventoryState,st=MI.clone(old),start=s.en01.bindings.length
  if(!Number.isSafeInteger(gold)||gold<0||gold>st.gold)throw Error('Not enough gold.')
  try{
   st.gold-=gold
   const ids=rows.map(r=>MaxxiaItemCore.issue(CAT,st,'bag',r.base,{quantity:r.quantity,identified:true,owner:'player'}))
   st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);s.inventoryState=st
   const copies=rows.map((r,i)=>Object.assign(EN.bind(ids[i],r.capacity,r.props),{title:r.title,sealed}))
   EN.validate(s);EN.invalidate();spatialInvalidateInventory();return copies
  }catch(e){s.inventoryState=old;s.en01.bindings.length=start;EN.invalidate();throw e}
 }
 function reward(seed,tier){
  const pool=library().filter(r=>r.tier===tier)
  return issue([pool[(seed>>>1)%pool.length]],0,true)[0]
 }
 function offers(shop){
  if(shop?.school)return library().filter(r=>r.school===shop.school)
  if(!shop?.local)return library()
  const offset=Array.from(shop.local).reduce((v,c)=>v+c.charCodeAt(0),Math.floor(s.hours/24))
  return library().filter(r=>(r.id+offset)%12===0)
 }
 function price(r,shop){
  const discount=Math.min(.25,Math.max(0,(shop.d-25)*.002+s.skills.Mercantile*.0015))
  return Math.ceil(r.price*(1-discount))
 }
 const field={
  pickaxe:['Quarry Lance',7,'hardness',15],axe:['Woodsplitter',5,'mining',10],
  hammer:['Battlement',12,'mining',15],shovel:['Earth Scoop',5,'refine',1],
  bucket:['Wellspring',6],pack:['Winter Crossing',8,'feather',15]
 }
 function eligible(){
  const tools=Runes.tools().map(x=>({...x,kind:x.uid.startsWith('pail.')?'bucket':x.uid}))
  for(const k of invIds('bag')){
   const x=Soul.carried(k)
   if(x&&!x.stolen&&!x.boundQuestId&&mi18Def(CAT,x)?.capacity)tools.push({uid:k,label:materialName(x),kind:'pack'})
  }
  return tools.filter(x=>field[x.kind]&&EN.live(x.uid)&&!EN.lookup(x.uid))
 }
 function fee(x,shop){return price({price:32+field[x.kind][1]*6},shop)}
 function commission(uid,shop){
  if(!shop?.live()||shop.d<25)throw Error('Return to a friendly merchant.')
  const x=eligible().find(a=>a.uid===uid)
  if(!x)throw Error('Choose an intact blank tool, pail or backpack.')
  const gold=fee(x,shop)
  if(!(gold<=s.gold))throw Error('Not enough gold.')
  const [recipe,cost,mod,value]=field[x.kind]
  const props=[{id:'field07',trigger:'use',name:recipe,recipe,cost}]
  if(mod)props.push({id:'craft07',trigger:'wear',mod,value})
  else props.push({id:'drain07',trigger:'use',name:'Thirst',recipe:'Thirst',cost:5})
  const st=MI.clone(s.inventoryState)
  st.gold-=gold;st.revision++;MI.validate(CAT,st)
  const b=EN.bind(uid,120,props)
  s.inventoryState=st;return b
 }
 function workshop(shop,msg=''){
  windowUI('armory','Field commissions',()=>'<div class="ms02"><p>Bind an unenchanted implement you carry. Each receives 120 charge. Both bucket powers follow the same pail through filling and pouring.</p><div class="msScroll">'+eligible().map(x=>{
   const [name,cost,mod,value]=field[x.kind]
   return '<p>'+button(esc(x.label)+' · '+fee(x,shop)+' gold',()=>{
    try{commission(x.uid,shop);checkpoint();workshop(shop,'Bound '+name)}catch(e){workshop(shop,e.message)}
   },s.gold<fee(x,shop)||!shop.live()||shop.d<25)+' '+esc(name)+' · '+cost+' base charge · '+(mod?mod+' +'+value:'Thirst')+'</p>'
  }).join('')+'</div><footer>'+s.gold+' gold '+esc(msg)+button('Stock',()=>open(shop))+button('Close',play)+'</footer></div>')
 }
 function buy(r,shop){
  if(!shop?.live()||shop.d<25||!offers(shop).includes(r))throw Error('Return to a friendly merchant stocking this item.')
  return issue([r],price(r,shop))[0]
 }
 const inside=()=>Meridian.area()===6
 let owner,spent=0,events=0,last='',struck=false,channeled=false
 function reset(){owner=s;events=spent=0;last='';struck=channeled=false}
 function observe(b,p,n){
  if(!inside())return
  if(owner!==s)reset()
  if(p.trigger==='strike')struck=true
  if(p.trigger==='use'&&EN.spell(p).mode==='continuous')channeled=true
  spent+=n;events++;last=(b.title||b.base)+' · '+p.trigger
 }
 function kit(){
  if(!inside()||s.flags.armory07)return []
  const rows=library().filter(r=>r.title.includes(' Guild '))
  const result=issue(Object.keys(types).map((t,i)=>rows.find(r=>r.type===t&&r.school===schools[i%6])))
  s.flags.armory07=true;return result
 }
 function lab(msg=''){
  if(!inside())return
  if(owner!==s)reset()
  const run=f=>()=>{if(!inside())return;try{f();checkpoint();lab('Done.')}catch(e){lab(e.message)}}
  const test=s.en01.bindings.filter(b=>b.properties[0]?.id.startsWith('arm07')&&EN.live(b.uid)&&!b.sealed)
  windowUI('armoryLab','Kestrel · Enchanting academy',()=>'<div class="ms02"><div class="msPair"><section><h3>Practical examination</h3><p>Claim the nine-piece set. Equip the sword and strike a sentinel in the north lanes. Then drag a wand power from the spellbook to your off hand and channel it.</p><p>Charge spent here · '+spent.toFixed(1)+' across '+events+' payments<br>'+esc(last)+'</p>'+
   button('Issue equipment',run(kit),!!s.flags.armory07)+button('Reset meter',run(reset))+button('Refill catalogue gear',run(()=>{for(const b of test)b.charge=b.capacity}))+
   '<p>Strike '+(struck?'passed':'pending')+' · Channel '+(channeled?'passed':'pending')+'</p><h3>Workshops</h3>'+button('Soul vessels',()=>Soul.open())+button('Inscription',()=>Inscription.open(null,'Create'))+button('Tools and seals',()=>Runes.open())+button('Intelligent items',()=>Legacies.open())+'</section><section><h3>Carried catalogue gear</h3>'+test.map(b=>'<p>'+esc(b.title)+' · '+Math.floor(b.charge)+' / '+b.capacity+'</p>').join('')+'</section></div><footer>'+button('Stock',()=>open({label:'Quartermaster',d:55,live:inside}))+button('Spellbook',()=>Craft.book())+button('Practice lanes',Academy.menu)+button('Close',play)+esc(msg)+'</footer></div>')
 }
 function open(shop=null,school='',type='',page=0,id=-1,msg=''){
  const all=offers(shop),pool=all.filter(r=>(!school||r.school===school)&&(!type||r.type===type))
  const rows=pool.slice(page*9,page*9+9),r=rows.find(x=>x.id===id)||rows[0]
  const go=(p,k=-1,m='')=>open(shop,school,type,p,k,m)
  const choose=(label,values,selected,fn)=>['',...values].map(v=>button(v||label,()=>fn(v),v===selected)).join('')
  const purchase=()=>{try{buy(r,shop);checkpoint();go(page,r.id,'Bought '+r.title)}catch(e){go(page,r.id,e.message)}}
  windowUI('armory',esc(shop?.label||'Enchanted catalogue'),()=>{
   let info='<p>No matches. Change a filter.</p>'
   if(r)info='<h3>'+esc(r.title)+'</h3><p>'+r.school+' · '+r.type+' × '+r.quantity+' · '+r.capacity+' charge</p><p>'+esc(r.desc||'')+'</p>'+r.props.map(p=>{
    if(p.trigger==='wear')return '<p>'+p.mod+' +'+p.value+' · '+p.when+'</p>'
    const sp=EN.spell(p)
    return '<p>'+esc(p.name)+' · '+p.trigger+' · '+sp.mode+' · '+(r.type==='Scroll'?'single use':Soul.cost(p.cost)+' charge'+(sp.channel?'/sec':''))+'</p>'+sp.rows.map(x=>'<small>'+esc(x.def.name)+' · '+esc(x.shape)+' · '+x.power+'</small><br>').join('')
   }).join('')+(shop?button('Buy · '+price(r,shop)+' gold',purchase,s.gold<price(r,shop)||!shop.live()||shop.d<25):'<p>Base price '+r.price+' gold · Visit '+Academy.faculty.find(a=>a.school===r.school).name+' at Kestrel Academy.</p>')
   return '<div class="ms02"><div class="msTop">'+(shop?.school?'':choose('All schools',schools,school,v=>open(shop,v,type)))+'</div><div class="msTop">'+choose('All gear',Object.keys(types),type,v=>open(shop,school,v))+'</div><div class="msPair"><section>'+rows.map(x=>button(esc(x.title),()=>go(page,x.id),x===r)).join('<br>')+'</section><section>'+info+'</section></div><footer>'+button('Previous',()=>go(page-1),!page)+pool.length+' entries · '+(page+1)+' / '+Math.max(1,Math.ceil(pool.length/9))+button('Next',()=>go(page+1),(page+1)*9>=pool.length)+' Gold '+s.gold+(shop?button('Field commissions',()=>workshop(shop)):'')+(inside()?button('Academy',()=>lab()):'')+button('Close',play)+esc(msg)+'</footer></div>'
  })
 }
 return {commission,eligible,workshop,library,offers,price,buy,issue,reward,kit,open,lab,observe,get spent(){return owner===s?spent:0}}
})()
