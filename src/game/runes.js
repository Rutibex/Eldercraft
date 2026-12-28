// EN05. Portable tools use EN bindings. Fixed runes use stable object IDs or block coordinates.
const Runes=(()=>{
 const implementsList=['pickaxe','axe','shovel','hammer']
 const modes={
  Beacon:'A steady light within 15 m.',
  Sanctuary:'Restores up to 3 Health each second within 3 m.',
  Hearth:'Restores up to 5 Fatigue and 2 Magicka each second within 3 m.',
  Insulation:'Shields against direct lava contact within 4 m.',
  Feather:'Quarter handling weight while lifting or dragging this object.',
  Provision:'Opening storage restores up to 8 Magicka.',
  Dream:'Resting in this bed also recharges your carried items by an extra hour per hour slept.',
  Sluice:'Moves water from behind the block to the front. Follows your facing at inscription.',
  Frost:'Freezes one adjacent water cell per second.',
  Quench:'Cools adjacent lava to stone or obsidian.',
  Shutter:'Raises a temporary two-block glass gate above the anchor when you leave. Opens within 3 m.',
  Dispatch:'Calls the counterweight lift on approach. Bind near the freight works.',
  Relay:'Pulses the weigh-gate circuit on approach. Bind near the weigh gate.'
 }
 const dirs=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]
 const add=(p,d,n=1)=>p.map((v,i)=>v+d[i]*n)
 const same=(p,q)=>p.every((n,i)=>n===q[i])
 const check=(v,msg)=>{if(!v)throw Error(msg)}
 const init=w=>{if(w.en05===undefined)w.en05={version:1,sites:[],wear:{},credits:0}}
 const validPoint=p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<1000000)
 function validate(w){
  const a=w.en05
  check(a?.version===1&&Number.isInteger(a.credits)&&a.credits>=0&&a.credits<=12&&a.wear&&typeof a.wear==='object'&&!Array.isArray(a.wear)&&Object.entries(a.wear).every(([k,n])=>implementsList.includes(k)&&Number.isInteger(n)&&n>=0&&n<100)&&Array.isArray(a.sites)&&a.sites.length<=80,'Invalid runework ledger')
  const ids=new Set()
  for(const r of a.sites){
   check(r&&(!r.closed||r.mode==='Shutter')&&(r.lost===undefined||r.lost===true)&&(r.damaged===undefined||r.damaged===true)&&Object.hasOwn(modes,r.mode)&&typeof r.name==='string'&&r.name.length<180&&Number.isInteger(r.max)&&r.max>=1&&r.max<=1200&&Number.isInteger(r.charge)&&r.charge>=0&&r.charge<=r.max&&Number.isInteger(r.dir)&&r.dir>=0&&r.dir<4&&typeof r.closed==='boolean','Invalid world rune')
   check(r.obj?typeof r.obj==='string'&&r.obj.length<200&&!r.p&&!['Shutter','Frost','Sluice','Quench'].includes(r.mode):validPoint(r.p)&&Number.isSafeInteger(r.block)&&Matter.editable(r.block)&&![3,4].includes(r.block),'Invalid anchor')
   const k=r.obj||r.p.join(',')
   check(!ids.has(k),'Duplicate anchor');ids.add(k)
  }
 }
 function virtual(uid){
  const b=s.en01.buckets.find(q=>q.uid===uid),kind=b?.kind||uid
  if(!b&&(!implementsList.includes(uid)||!s.mx?.stock[uid]))return null
  return {uid,virtual:true,label:MX.label(kind)+(b?' #'+uid.slice(5):''),templateId:'field.'+kind,identified:true,quantity:1,affixes:[]}
 }
 function tools(){MX.state();return [...implementsList,...s.en01.buckets.map(b=>b.uid)].map(virtual).filter(Boolean)}
 function rule(x,p){
  const tool=implementsList.includes(x.uid),bucket=x.uid.startsWith('pail.'),bag=mi18Def(CAT,x)?.capacity
  if(['fill','pour'].includes(p.trigger)&&!bucket)return 'Choose a bucket.'
  if((p.trigger==='mine'||['hardness','refine'].includes(p.mod))&&!tool)return 'Choose a mining tool.'
  if(p.mod==='feather'&&!bag)return 'Feather reduces the load of a portable container.'
  if(bag&&p.trigger!=='use'&&p.mod!=='feather')return 'Containers support feather or activated spells.'
  if(x.virtual&&['equip','block','place'].includes(p.trigger))return 'This event does not occur on field implements.'
  return ''
 }
 const binding=uid=>s?.en01?.bindings.find(b=>b.uid===uid&&!b.sealed)
 function stat(uid,mod,material){
  const b=binding(uid)
  return b?b.properties.reduce((v,p)=>p.trigger==='wear'&&p.mod===mod&&EN.test(p.when,{material},b)?v+p.value:v,0):0
 }
 function contents(st,k){
  if(!s?.en05||!st.inventories.bag.instanceIds.includes(k))return 1
  return 1-Math.min(75,Math.max(0,stat(k,'feather')*3))/100
 }
 function hard(k){
  const a=s.en05.wear,n=(a[k]||0)+Math.min(90,Math.max(0,Math.floor(stat(k,'hardness')*3)))
  a[k]=n%100;return n>=100
 }
 function harvest(k,id){
  const b=binding(k),to=({3:20,4:6821,5:10,13:14,6:6820,7:6820,8:6820})[id]
  if(!b||!to||!stat(k,'refine',id)||b.charge<1)return id
  b.charge--;Soul.practice(1);return to
 }
 function restock(stock,tools){
  EN.invalidate()
  Object.assign(stock,tools)
  for(const kind of ['bucket','water','lava','slime','oil','acid'])stock[kind]=Math.max(4,s.en01.buckets.filter(b=>b.kind===kind&&binding(b.uid)).length)
  s.en01.buckets.sort((a,b)=>Number(!!binding(b.uid))-Number(!!binding(a.uid)))
 }
 function prefer(uid){
  const a=s.en01.buckets,i=a.findIndex(b=>b.uid===uid)
  if(i>=0){a.unshift(a.splice(i,1)[0]);EN.invalidate()}
 }
 function kit(){
  if(s.flags.runekit)return
  const stock=MX.state().stock
  for(const [k,n] of Object.entries({pickaxe:240,axe:180,shovel:160,hammer:200,bucket:2,water:1,lava:1}))stock[k]=Math.max(n,stock[k]||0)
  EN.sync()
  const spell=(recipe,cost)=>({id:'field05',trigger:'use',recipe,name:recipe,cost})
  const mod=(mod,value)=>({id:mod+'05',trigger:'wear',mod,value})
  const event=trigger=>({id:trigger+'05',trigger,name:'Recover',rows:[{effect:'III.077',shape:'self',power:4}],cost:1})
  function add(uid,props){
   if(!binding(uid))EN.bind(uid,180,props)
   else if(binding(uid).properties.length+props.length<=16){
    const b=binding(uid),next=props.filter(p=>!b.properties.some(q=>p.id===q.id))
    b.properties.push(...next)
   }
  }
  const bucket=s.en01.buckets.find(b=>b.kind==='bucket')
  add('pickaxe',[spell('Quarry Lance',7),mod('hardness',20)])
  add('axe',[spell('Woodsplitter',5),event('mine')])
  add('shovel',[spell('Earth Scoop',5),mod('refine',1)])
  add('hammer',[spell('Battlement',12),mod('mining',25)])
  add(bucket.uid,[spell('Wellspring',6),{...spell('Thirst',5),id:'drain05'},event('fill'),event('pour')])
  prefer(bucket.uid)
  const bag=CAT.templates['MX-I089']
  if(bag){
   const st=s.inventoryState,uid=MaxxiaItemCore.issue(CAT,st,'bag',bag.id,{owner:'player',identified:true})
   st.revision++;st.inventories.bag.revision++
   add(uid,[mod('feather',20),spell('Winter Crossing',8)])
  }
  s.en05.credits=12;s.flags.runekit=true;EN.invalidate()
 }
 const sites=()=>s?.en05?.sites||[]
 const read=p=>MaxxiaEngine.mxRead(p)
 const dist=p=>Math.hypot(p[0]-s.x,p[1]-s.feet,p[2]-s.y)
 function point(r){
  if(!r.obj)return r.p.map(v=>v+.5)
  const o=meObjects?.get(r.obj)
  return o?.map===s.loc&&o.location==='ground'?o.position:null
 }
 function target(){
  if(s.loc!=='island'||!MaxxiaEngine.aimSurface)return
  const h=MaxxiaEngine.aimSurface('selectable',4.5)
  if(h?.objectId){
   const o=meObjects.get(h.objectId)
   if(o?.location==='ground'&&['prop','item'].includes(o.kind))return {obj:o.id,name:o.name||o.id}
  }
  if(h?.kind==='voxel'&&h.cell){
   const block=read(h.cell)
   if(Matter.editable(block)&&![3,4].includes(block)&&!shutter(h.cell))return {p:h.cell.slice(),block,name:MX.title(block)+' · '+h.cell.join(', ')}
  }
 }
 const find=t=>t&&sites().find(r=>t.obj?r.obj===t.obj:r.p&&same(r.p,t.p))
 function fuel(v){
  if(v){
   const soul=Soul.essence(v)
   check(soul,'Select a filled vessel.')
   const power=soul.strength*100
   s.inventoryState=Soul.consume(v);return power
  }
  check(s.en05.credits>0,'Claim the test kit or choose a filled vessel.')
  s.en05.credits--;return 200
 }
 function engrave(t,mode,v){
  check(t&&Object.hasOwn(modes,mode)&&sites().length<80&&!find(t),'Choose a free surface.')
  const o=t.obj&&meObjects.get(t.obj),p=point(t)
  check(p&&dist(p)<=6&&(o||read(t.p)===t.block&&Matter.editable(t.block)&&![3,4].includes(t.block)),'Surface changed or out of reach.')
  if(['Shutter','Frost','Sluice','Quench'].includes(mode))check(!o,'This rune needs a solid block.')
  if(o)check(!titleOf(o)||titleOf(o).taken,'Private property is warded.')
  if(mode==='Provision')check(o?.capacityKg,'Choose storage furniture.')
  if(mode==='Dream')check(o&&MaxxiaFurniture.furniture(o)?.sleep,'Choose a bed.')
  if(mode==='Feather')check(o,'Choose an object.')
  if(mode==='Dispatch')check(nearWorks(),'Choose an anchor near the freight works.')
  if(mode==='Relay')check(nearSensors(),'Choose an anchor near the weigh gate.')
  const dir=Math.abs(Math.cos(s.a))>=Math.abs(Math.sin(s.a))?(Math.cos(s.a)>0?0:1):(Math.sin(s.a)>0?2:3)
  const max=fuel(v),r={...t,mode,dir,max,charge:max,closed:false}
  sites().push(r);if(v)Soul.practice(10);return r
 }
 function changed(rows){
  if(!sites().length)return
  for(const q of rows)for(const r of sites()){
   if(!r.p)continue
   if(same(r.p,q)&&r.block!==q[3])r.lost=true
   if(r.closed&&r.p[0]===q[0]&&r.p[2]===q[2]&&[1,2].includes(q[1]-r.p[1])&&q[3]!==20)r.damaged=true
  }
 }
 const gate=r=>[1,2].map(y=>add(r.p,[0,y,0]))
 function clear(r){
  if(!r.closed)return true
  const rows=gate(r).filter(q=>read(q)===20).map(q=>[...q,0])
  if(rows.length&&!MX.write(rows))return false
  r.closed=false;delete r.damaged;return true
 }
 const inside=new WeakSet()
 function operate(r,d){
  if(r.mode==='Shutter'){
   if(d<=3||!r.charge||r.damaged){clear(r);return false}
   if(r.closed||gate(r).some(q=>read(q)||Matter.blocked(q,20,Matter.occupants(q,4))))return false
   return r.closed=MX.write(gate(r).map(q=>[...q,20]))
  }
  if(!r.charge)return false
  if(r.mode==='Dispatch'){
   if(d>3)inside.delete(r)
   else if(!inside.has(r)&&nearWorks()&&works.t===works.goal){
    inside.add(r);works.goal=6-works.goal;works.stop='';return true
   }
  }
  if(r.mode==='Relay'){
   if(d>3)inside.delete(r)
   else if(!inside.has(r)&&nearSensors()){
    circuit.logic.use('pulse');inside.add(r);sense(0);return true
   }
  }
  if(r.mode==='Sanctuary'&&d<=3&&s.hp>0&&s.hp<s.maxHP){s.hp=Math.min(s.maxHP,s.hp+3);return true}
  if(r.mode==='Hearth'&&d<=3&&(s.sp<s.maxSP||s.fatigue<12)){
   s.sp=Math.min(s.maxSP,s.sp+2);s.fatigue=Math.min(12,s.fatigue+60/Traits.max());return true
  }
  if(r.mode==='Sluice'){
   const a=add(r.p,dirs[r.dir],-1),b=add(r.p,dirs[r.dir])
   if(read(a)===6800&&read(b)===0&&!Matter.blocked(b,6800,Matter.occupants(b,4)))return MX.write([[...a,0],[...b,6800]])
  }
  if(['Frost','Quench'].includes(r.mode))for(const dir of dirs){
   const q=add(r.p,dir),v=read(q),ice=r.mode==='Frost',id=ice?22:MX.level(v)?6821:6822
   if(MX.fluid(v)===(ice?6800:6810)&&!Matter.blocked(q,id,Matter.occupants(q,4)))return MX.write([[...q,id]])
  }
  return false
 }
 function pulse(){
  if(!sites().length||s.loc!=='island')return
  let writes=0
  const batch=[...sites()],start=(Math.floor(s.mx.tick/20)*3)%batch.length
  for(let i=0;i<batch.length;i++){
   const r=batch[(start+i)%batch.length]
   const p=point(r)
   if(!p)continue
   const d=dist(p)
   if(d>18){inside.delete(r);continue}
   if(r.p&&(r.lost||read(r.p)!==r.block)){
    if(clear(r))sites().splice(sites().indexOf(r),1)
    continue
   }
   if(writes<4&&operate(r,d)){r.charge--;writes++}
  }
 }
 function shutter(p){return sites().some(r=>r.closed&&r.p&&r.p[0]===p[0]&&r.p[2]===p[2]&&[1,2].includes(p[1]-r.p[1]))}
 function mass(id){return sites().some(r=>r.obj===id&&r.mode==='Feather')?.25:1}
 function opened(id){
  const r=sites().find(r=>r.obj===id&&r.mode==='Provision')
  if(r?.charge&&s.sp<s.maxSP){s.sp=Math.min(s.maxSP,s.sp+8);r.charge--}
 }
 function rest(id,h){
  const r=id&&sites().find(r=>r.obj===id&&r.mode==='Dream')
  if(r?.charge){const n=Math.min(r.charge,h);Soul.rest(n);r.charge-=n}
 }
 function ward(){
  const r=sites().find(r=>r.mode==='Insulation'&&r.charge&&point(r)&&dist(point(r))<=4)
  if(r)r.charge--;return !!r
 }
 function lights(out){
  for(const r of sites())if(r.mode==='Beacon'&&out.length<4&&s.loc==='island'){
   const p=point(r);if(p&&dist(p)<15)out.push([p[0],p[1]+.7,p[2],3.8])
  }
 }
 function hud(c,w,h){
  if(!sites().length||!c.fillText||s.loc!=='island'||page!=='play')return
  const cam={x:s.x,y:cameraY(),z:s.y,a:s.a,pitch}
  c.save();c.textAlign='center';c.font='bold '+Math.max(12,Math.round(h/56))+'px Georgia'
  for(const r of sites()){
   const p=point(r)
   if(!p||dist(p)>9||r.lost)continue
   const q=MC10.project(p,cam,w,h)
   if(!q||q[2]<.4||q[0]<0||q[0]>w||q[1]<0||q[1]>h)continue
   const x=Math.round(q[0]),y=Math.round(q[1])
   c.fillStyle='#171017';c.fillRect(x-4,y-4,9,9)
   c.fillStyle=r.charge?'#99f7ff':'#ac857b'
   c.fillRect(x-1,y-3,3,7);c.fillRect(x-3,y-1,7,3)
   if(Math.hypot(x-w/2,y-h/2)<h*.08){
    const label=r.mode+' · '+(['Feather','Beacon'].includes(r.mode)?'Constant':r.charge+' / '+r.max)
    const width=c.measureText(label).width+16
    c.fillStyle='#100f16de';c.fillRect(w/2-width/2,h*.4-17,width,24);c.fillStyle='#ffe2a4';c.fillText(label,w/2,h*.4)
   }
  }
  c.restore()
 }
 function open(){
  const t=target(),owner=s
  let mode='Beacon',v='',message='',confirm=null
  function show(){
   if(owner!==s)return
   const current=find(t),a=s.en05
   const btn=(title,fn,disabled=false)=>button(esc(title),()=>{
    if(owner!==s)return
    try{message='';fn();checkpoint()}catch(e){message=e.message}
    if(page==='runes')show()
   },disabled)
   const souls=invIds('bag').filter(Soul.essence)
   if(!souls.includes(v))v=a.credits?'':souls[0]||''
   const source=()=>'<h3>Power source</h3>'+btn('Practice seals · '+a.credits,()=>{v=''},!a.credits||!v)+souls.map(k=>btn((Soul.sourceName(Soul.essence(k).source)||'Soul')+' · '+Soul.essence(k).strength+' #'+k.split(':').pop(),()=>{v=k},v===k)).join('')
   windowUI('runes','Runework',()=>'<div class="ms02"><div class="msTop">'+(dpDev()?btn('Claim EN05 kit',()=>{kit();message='Tools, bucket, container and practice seals issued.'},s.flags.runekit):'')+button('Custom enchanting',()=>Inscription.open())+button('Spellbook',()=>Craft.book())+button('Close',play)+'</div><div class="msPair"><section><h3>'+esc(t?.name||'Aim at a fixed block, object or furnishing')+'</h3>'+
    (current?'<p>'+current.mode+' · '+current.charge+' / '+current.max+'</p>':'<div>'+Object.keys(modes).map(k=>btn(k,()=>{mode=k},k===mode)).join('')+'</div><p>'+esc(modes[mode])+'</p>'+btn('Inscribe '+mode,()=>{engrave(t,mode,v);message='Rune bound.'},!t))+
    source()+'<p>One filled vessel gives 100 charge per resonance. A practice seal gives 200. Beacon and Feather are constant.</p><h3>Bucket priority</h3><p>Choose which physical bucket is used first for each liquid.</p>'+
    s.en01.buckets.map(b=>btn(virtual(b.uid).label+(binding(b.uid)?' ✦':''),()=>prefer(b.uid),s.en01.buckets.find(q=>q.kind===b.kind)===b)).join('')+
    '</section><section><h3>World inscriptions · '+sites().length+' / 80</h3>'+
    (sites().map(r=>{
     const p=point(r),near=p&&dist(p)<6
     return '<p>'+esc(r.name)+' · '+r.mode+' · '+r.charge+'/'+r.max+'<br><small>'+esc(p?p.map(Math.floor).join(', '):'Dormant')+'</small></p>'+
      btn('Recharge',()=>{r.charge=Math.min(r.max,r.charge+fuel(v))},!near||r.charge===r.max)+btn(confirm===r?'Confirm erase':'Erase',()=>{if(confirm!==r){confirm=r;return}check(!r.closed||near&&clear(r),'Approach the shutter first.');sites().splice(sites().indexOf(r),1);confirm=null})+'<hr>'
    }).join('')||'<p>Aim at a surface before opening Runework. Active runes follow furniture. Mining the supporting block destroys a fixed rune.</p>')+
    '</section></div><footer>'+esc(message||'Use Create in Enchanting to bind tools and portable containers.')+'</footer></div>')
  }
  show()
 }
 return {shutter,hud,init,validate,virtual,tools,rule,contents,hard,harvest,restock,prefer,kit,changed,pulse,lights,opened,mass,ward,rest,open,engrave,find,target}
})()
