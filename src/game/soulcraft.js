// EN02. The vessel holds provenance. Charge belongs to the host instance.
const Soul=(()=>{
 const count=w=>w.inventoryState.soul14?.claimed.length??0
 const threshold=k=>10+Math.floor(k/2)
 const skill=()=>s.skills.Enchanting
 function init(w){
  if(w.en02===undefined){
   w.skills.Enchanting??=10
   w.en02={version:1,xp:0,claims:count(w),fractions:{}}
  }
 }
 function validate(w){
  const e=w.en02,k=w.skills.Enchanting
  if(!e||e.version!==1||Object.keys(e).length!==4||!Number.isInteger(k)||!Number.isFinite(e.xp)||e.xp<0||e.xp>=threshold(k)||!Number.isSafeInteger(e.claims)||e.claims<0||e.claims>count(w)||!e.fractions||typeof e.fractions!=='object'||Array.isArray(e.fractions)||Object.entries(e.fractions).some(([id,n])=>!id.startsWith('uid:')||!Number.isInteger(n)||n<1||n>7))throw Error('Invalid Enchanting progress')
 }
 function verifyDeaths(w,wilderness){
  const rows=new Map((wilderness?.rows||[]).map(r=>[r[0],r])),dark=new Set(wilderness?.dark?.history||[])
  for(const id of w.inventoryState.soul14?.claimed||[]){
   if(!id.startsWith('wild|'))continue
   const [,key,cycle]=id.split('|'),r=rows.get(key)
   if(dark.has(key)&&+cycle===0)continue;
   if(!r||+cycle>r[7]||(+cycle===r[7]&&r[4]>0))throw Error('Soul has no matching death')
  }
 }
 function practice(n){
  if(!s?.en02||skill()>=100||!(n>0))return
  const e=s.en02
  e.xp=Math.round((e.xp+n)*1e6)/1e6
  while(skill()<100&&e.xp>=threshold(skill())){
   e.xp-=threshold(skill());LV.learned('Enchanting')
   note('Enchanting advanced to '+skill())
  }
  if(skill()===100)e.xp=0
 }
 function observe(){
  if(!s?.en02)return
  const delta=count(s)-s.en02.claims
  if(delta>0){s.en02.claims+=delta;practice(3*delta)}
 }
 function strike(st,uid){
  const a=s.inventoryState.instances[uid],b=st.instances[uid]
  if(a&&b&&mi15Charges(a)>mi15Charges(b))practice(1)
 }
 function committed(cmd){
  observe()
  practice(({magicUse:1,wandUse:1,legendUse:1,soulRecharge:5,makerBind:10})[cmd.type]||0)
 }
 const cost=n=>n>0?Math.max(1,Math.ceil(n*Math.max(25,110-LVTree.effective(s,'Enchanting'))/100*(1-LVPerks.cap('charge',.75)))):0
 const info=()=>'Enchanting '+skill()+(skill()===100?' · Master':' · '+Math.floor(s.en02.xp)+' / '+threshold(skill())+' XP')+' · Charge cost '+Math.round(Math.max(25,110-LVTree.effective(s,'Enchanting'))*(1-LVPerks.cap('charge',.75)))+'% (rounded up)'
 const samples=['lesson-1','lesson-2']
 function origin(id){
  if(samples.includes(id))return {name:'Academy echo',strength:4}
  if(typeof id!=='string'||!id.startsWith('wild|'))return
  const [,key,n,...extra]=id.split('|'),a=Wilds.actors.get(key),ec=EC.parse(key),uw=/^poi:(uw\.-?\d+\.-?\d+\.[012]):/.exec(key),m=uw?MaxxiaEngine.underworldSiteId?.(uw[1])?.monsters.find(m=>'poi:'+m.id===key):null,t=a?MB01.catalogue.byId[a.k]:Wilds.darkParse(key)?.t??(ec?MB01.catalogue.byId['MX-B'+String(ec.n).padStart(3,'0')]:m?MB01.catalogue.byId[m.template]:null);
  if(!t||extra.length||!Number.isSafeInteger(+n)||+n<0||String(+n)!==n)return
  const strength=t.soulResonance||((a?.n??ec?.n??Number(t.id.slice(4)))<=8?1:0)
  if(strength)return {name:a?.name??t.name,strength}
 }
 const validSource=id=>!!origin(id)
 const sourceName=id=>origin(id)?.name
 function validSoul(x){
  const v=x.metadata.soul,d=origin(v?.source)
  return !!d&&Object.keys(v).length===3&&v.id==='soul:'+v.source&&v.strength===Math.min(x.templateId==='MX-A009'?12:6,d.strength)
 }
 function prepare(st,id,power){
  if(!power||st.soul14?.armed||!Pact.val(id,'soultrap'))return st.soul14
  const uid=st.inventories.bag.instanceIds.find(k=>mi14CanArm(st,k))
  if(uid)mi14State(st).armed=uid
  else note('Soul lost · No empty vessel')
  return st.soul14
 }
 function fill(st,uid,source){
  const x=st.instances[uid],v=mi14State(st)
  if(!mi14CanArm(st,uid)||!validSource(source)||v.claimed.includes(source))return false
  x.metadata.soul={source,id:'soul:'+source,strength:Math.min(x.templateId==='MX-A009'?12:6,origin(source).strength)}
  v.claimed.push(source);if(v.armed===uid)v.armed=null
  st.inventories.bag.revision++;st.revision++
  return true
 }
 function capture(a,st=s.inventoryState){
  const source='wild|'+a.id+'|'+a.cycle
  if(a.hp||!validSource(source)||st.soul14?.claimed.includes(source))return false
  const uid=prepare(st,a.id,origin(source).strength)?.armed
  if(!uid||!fill(st,uid,source))return false
  if(st===s.inventoryState)observe()
  note(a.name+' · Soul captured · '+st.instances[uid].metadata.soul.strength)
  return true
 }
 function rest(h){
  observe()
  const st=s.inventoryState,f=s.en02.fractions
  for(const b of s.en01.bindings)if(EN.live(b.uid)&&!Implements.paper(b.uid))b.charge=Math.min(b.capacity,b.charge+b.capacity*h/8)
  for(const uid of Object.keys(f))if(!st.instances[uid])delete f[uid]
  for(const uid of invIds('bag')){
   const x=st.instances[uid],d=mi17Def(x)
   if(d?mi17Permanent(d):!mi15Def(x)&&!mi06Wand(x))continue
   const cap=mi15ChargeMax(x),old=mi15Charges(x)
   if(!cap||!Number.isInteger(old))continue
   const n=(f[uid]||0)+cap*h,next=Math.min(cap,old+Math.floor(n/8))
   if(next===cap||!(n%8))delete f[uid];else f[uid]=n%8
   if(next!==old){
    const pool=d?x.metadata.legend17:mi15Def(x)?x.metadata.enchant15:x
    pool.charges=next;st.revision++;st.inventories.bag.revision++
   }
  }
 }
 const gems={
  'MX-I000':{label:'Ruby · cost −25%',discount:.25},
  'MX-I001':{label:'Emerald · chance +20',chance:20},
  'MX-I002':{label:'Sapphire · charge +50%',power:.5},
  'MX-I003':{label:'Diamond · capacity +25',space:25}
 }
 const patterns=[
  {label:'Spark · activate',size:8,p:{trigger:'use',id:'spark',name:'Spark Bolt',cost:5,rows:[{effect:'III.015',shape:'projectile',range:16,power:10,width:.6}]}},
  {label:'Cold Edge · strike',size:14,p:{trigger:'strike',id:'edge',name:'Cold Edge',cost:3,rows:[{effect:'III.016',shape:'touch',range:2,power:8,width:.6}]}},
  {label:'Vigour · wear +5 Strength',size:12,p:{trigger:'wear',id:'vigour',mod:'Strength',value:5}},
  {label:'Mending · activate',size:12,p:{trigger:'use',id:'mend',name:'Mending Light',cost:8,rows:[{effect:'III.075',shape:'self',range:0,power:18,width:.6}]}},
  {label:'Rampart · activate',size:38,p:{trigger:'use',id:'rampart',name:'Rampart',recipe:'Battlement',cost:12}}
 ]
 const carried=k=>invIds('bag').includes(k)&&s.inventoryState.instances[k]?.owner==='player'?s.inventoryState.instances[k]:null
 const bare=x=>x&&x.identified&&!x.boundQuestId&&!x.stolen&&!x.affixes.length&&!mi17Def(x)&&!mi15Def(x)&&!s.en01.bindings.some(b=>b.uid===x.uid)
 const catalyst=x=>bare(x)&&gems[x.templateId]&&!Object.values(s.inventoryState.equipment).includes(x.uid)&&!titles?.rows.has(x.uid)
 const host=x=>bare(x)&&x.currentCondition!==0&&Implements.eligible(x)
 const essence=k=>mi17IsVessel(carried(k))&&carried(k).metadata.soul
 const capacity=x=>Implements.space(x)
 function quote(uid,v,i,g){
  const x=carried(uid),soul=essence(v),pat=patterns[i],gem=g?catalyst(carried(g))&&gems[carried(g).templateId]:{}
  if(!host(x)||!soul||!pat||!gem||uid===g)return {error:'Select a blank item, a filled vessel and a pattern.'}
  const space=capacity(x)+(gem.space||0),p={...pat.p}
  const error=Implements.rule(x,p,1);if(error)return {error}
  if(p.trigger==='strike'&&!Implements.strikes(x))return {error:'Cold Edge requires a weapon.'}
  if(p.trigger==='wear'&&soul.strength<4)return {error:'Constant effects require resonance 4 or greater.'}
  if(pat.size>space)return {error:'Needs '+pat.size+' capacity · available '+space}
  if(p.cost)p.cost=Math.ceil(p.cost*(1-(gem.discount||0)))
  const chance=Math.min(100,Math.max(5,Math.floor(38+skill()+Traits.get('Intelligence')*.4+Traits.get('Luck')*.1-pat.size*1.5+(gem.chance||0))))
  return {chance,space,size:pat.size,p,charge:Math.floor(soul.strength*50*(1+(gem.power||0)))}
 }
 function consume(v,g,roll){
  const st=MI.clone(s.inventoryState)
  delete st.instances[v].metadata.soul
  if(g&&!--st.instances[g].quantity){
   delete st.instances[g];st.inventories.bag.instanceIds=st.inventories.bag.instanceIds.filter(k=>k!==g)
  }
  if(roll)st.rngState=roll
  st.revision++;st.inventories.bag.revision++
  MI.validate(CAT,st)
  return st
 }
 function bind(uid,v,i,g){
  const q=quote(uid,v,i,g)
  if(q.error)throw Error(q.error)
  const rng=MaxxiaItemCore.rng(s.inventoryState.rngState),success=rng.next()%100<q.chance
  const st=consume(v,g,rng.state())
  if(success)EN.bind(uid,q.charge,[q.p])
  if(g&&!st.instances[g]&&s.mx)s.mx.slots=s.mx.slots.map(k=>k==="i:"+g?null:k)
  s.inventoryState=st;practice(success?10:1)
  return success
 }
 const gain=v=>Math.floor(essence(v).strength*(50+skill()/2))
 function recharge(uid,v){
  const b=s.en01.bindings.find(b=>b.uid===uid)
  if(Implements.paper(uid)||!essence(v)||!b||!EN.live(uid)||b.charge>=b.capacity)return false
  const next=Math.min(b.capacity,b.charge+gain(v))
  s.inventoryState=consume(v);b.charge=next;practice(5);return true
 }
 function kit(){
  if(s.flags.soulKit)return
  observe()
  const st=MI.clone(s.inventoryState)
  const give=id=>MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player',identified:true})
  for(const id of samples)fill(st,give(MI14ID),id)
  for(const id of [MI14ID,MI14ID,'MX-D-sword','MX-D-silverring','MX-D-staff',...Object.keys(gems)])give(id)
  MI.validate(CAT,st)
  const g=Craft.data(),i=Craft.stock.findIndex(r=>r.name==='Soul Tether')
  if(i>=0&&!g.learned.includes(i)&&!g.custom.some(r=>r.name==='Soul Tether'))s.grimoire={...g,learned:[...g.learned,i]}
  s.inventoryState=st;s.flags.soulKit=true;s.en02.claims=count(s)
 }
 function open(v,uid,i=0,g,msg=''){
  observe()
  const bag=invIds('bag'),items=bag.map(carried).filter(Boolean),vs=items.filter(mi17IsVessel),hosts=items.filter(host)
  if(!essence(v))v=vs.find(x=>x.metadata.soul)?.uid
  if(!host(carried(uid)))uid=hosts[0]?.uid
  const name=x=>esc(CAT.templates[x.templateId].displayName)+' #'+esc(x.uid.split(':').pop())
  const q=quote(uid,v,i,g)
  function act(fn){
   try{const text=fn();checkpoint();open(null,uid,i,null,text)}
   catch(e){open(v,uid,i,g,e.message)}
  }
  const pick=(label,selected,fn)=>button((selected?'◆ ':'')+label,fn,selected)
  windowUI('soulcraft','Soul workshop',()=>'<p>'+info()+' · Rest restores ⅛ per hour</p>'+
   '<div class="row">'+button('Custom enchanting',()=>Inscription.open())+button('Return to spellbook',()=>{play();Craft.book()})+button('Close',play)+
   (dpDev()&&!s.flags.soulKit?button('Claim Academy supplies',()=>act(()=>{kit();return 'Two training souls, two empty vessels, three blanks and four gems issued.'})): '')+'</div>'+
   '<strong>'+esc(msg)+'</strong><div style="display:grid;grid-template-columns:1fr 1fr;gap:1em"><section><h3>Soul Vessels</h3>'+
   'Arm an empty vessel or cast Soul Tether before a killing blow. Filled vessels can power one binding or recharge.'+
   vs.map(x=>{
    const k=x.uid,t=x.metadata.soul,armed=s.inventoryState.soul14?.armed===k
    return '<p>'+name(x)+' '+(t?pick(esc(sourceName(t.source)||t.source)+' · '+t.strength,k===v,()=>open(k,uid,i,g)):button(armed?'Disarm':'Arm',()=>act(()=>{commitItem({type:armed?'soulDisarm':'soulArm',uid:k});return $('notice').textContent})))+'</p>'
   }).join('')+'<h3>Charge reservoirs</h3>'+s.en01.bindings.filter(b=>EN.live(b.uid)&&b.properties.some(p=>p.cost)).map(b=>'<p>'+(carried(b.uid)?name(carried(b.uid)):esc(b.uid))+' · '+Math.floor(b.charge)+' / '+b.capacity+' '+button(v?'Restore '+Math.ceil(Math.min(gain(v),b.capacity-b.charge)):'Select a soul',()=>act(()=>recharge(b.uid,v)?'Recharged · +5 XP':'Unavailable'),!v||b.charge>=b.capacity)+'</p>').join('')+
   '</section><section><h3>Binding</h3>'+patterns.map((p,j)=>pick(p.label,i===j,()=>open(v,uid,j,g))).join('')+
   '<p>Optional catalyst</p>'+pick('None',!g,()=>open(v,uid,i))+items.filter(catalyst).filter(x=>x.uid!==uid).map(x=>pick(gems[x.templateId].label,g===x.uid,()=>open(v,uid,i,x.uid))).join('')+
   '<p>'+(q.error||q.size+' / '+q.space+' capacity · '+(q.p.cost?q.charge+' charge · '+cost(q.p.cost)+' per use':'Constant')+' · '+q.chance+'% success')+'</p>'+
   button('Bind enchantment',()=>act(()=>bind(uid,v,i,g)?'Bound · +10 XP':'Binding failed · host intact · +1 XP'),!!q.error)+
   '<p>The soul and selected gem are spent even on failure. The vessel is reusable.</p><h3>Blank items · capacity</h3>'+
   hosts.map(x=>pick(name(x)+' · '+capacity(x),uid===x.uid,()=>open(v,x.uid,i,x.uid===g?null:g))).join('')+'</section></div>')
 }
 return {consume,capacity,gems,host,catalyst,carried,essence,verifyDeaths,strike,init,validate,practice,observe,committed,cost,info,validSource,sourceName,validSoul,prepare,capture,rest,quote,bind,recharge,kit,open}
})()
