// EN06. History belongs to the individual EN01 binding, including while in a shop.
const Legacies=(()=>{
 const hosts=['MX-D-sword','MX-D-staff','MX-D-silverring','MX-D-ironcuirass']
 const voices=[
  ['Harrow of Ironspine','I remember the miners sealed below the keep. Will you break the gates or hold the roof?','Break the gates','Hold the roof','Fault Line','Quarry Lance'],
  ['Lantern of the Pale Crown','I watched the last ferry sink. How shall we cross the strait?','Take the ice by force','Lead the lost home','Road of Ice','Winter Crossing'],
  ['The Ninth Witness','Eight judges drank from the poisoned well. What shall become of the ninth?','Hunt the poisoner','Bring clean water','Mercy of Rain','Wellspring'],
  ['Bastion of Malidor','My walls heard nineteen coronations. What stands when the emperor falls?','The sword','The city','Imperial Rampart','Battlement']
 ]
 const curses={bond:'Binding · cannot remove once worn',blood:'Blood price · 3 Health per use, never fatal',hunger:'Hunger · drains 4 Magicka per use'}
 const ranks=['Uncommon','Rare','Epic','Legendary']
 const wear=(id,mod,value,when='always')=>({id,trigger:'wear',mod,value,when})
 const elements=['III.014','III.015','III.016']
 const cast=(id,name,effect,power,shape='projectile',cost=5)=>({id,name,trigger:'use',mode:'single',cost,rows:[{effect,power,shape,width:.55,range:shape==='self'?0:16}]})
 function plan(seed,forced){
  let n=seed>>>0
  const next=m=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n/4294967296*m)}
  const pick=a=>a[next(a.length)],q=next(100),tier=forced!=null?3:q<54?0:q<83?1:q<96?2:3
  const host=forced??next(4),element=forced!=null?host%3:next(3)
  const curse=forced!=null?['bond','blood','hunger',''][host]:next(100)<24?pick(Object.keys(curses)):''
  const title=tier===3?voices[host][0]:pick(['Ash','Glass','Storm','Drowned','Ivory','Winter','Amber'])+' '+['Blade','Crook','Signet','Shell'][host]+' of '+['Embers','Thunder','Rime'][element]
  const mod=pick(['Agility','Speed','Luck','Strength','protection','Willpower','resist-fire'])
  const when=pick(['night','day','healthy','lowCharge','rested','moving','still','injured','wet','outOfMagicka'])
  const props=[wear('gift',mod,4+tier*3+(curse?4:0),when),cast('spark',['Coal Star','Blue Arc','Hoarfrost'][element],elements[element],9+tier*4)]
  if(host===0)props.push({...cast('bite','Fang',elements[element],5+tier*2,'touch',2),trigger:'strike'})
  if(tier<3&&next(2))props[1].when=pick(['day','night','injured','moving','still'])
  if(tier>=1)props.push(wear('grace',host===0?'damage':'Luck',tier+1))
  if(tier>=2)props.push(wear('price',pick(['Speed','Personality','Agility']),-4,'day'))
  return {base:hosts[host],title,props,capacity:65+tier*35+(curse?30:0),saga:{seed:seed>>>0,tier,host,curse,xp:0,vow:'',trust:0}}
 }
 function issue(plans,sealed=false){
  const old=s.inventoryState,st=MI.clone(old),len=s.en01.bindings.length
  try{
   const ids=plans.map(p=>MaxxiaItemCore.issue(CAT,st,'bag',p.base,{owner:'player',identified:true}))
   st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);s.inventoryState=st
   const result=plans.map((p,i)=>Object.assign(EN.bind(ids[i],p.capacity,p.props),{title:p.title,saga:{...p.saga},sealed}))
   EN.validate(s);return result
  }catch(e){s.inventoryState=old;s.en01.bindings.length=len;EN.invalidate();throw e}
 }
 function kit(){
  if(s.flags.legacies06)return []
  const list=issue([...hosts.map((_,i)=>plan(321+i,i)),plan(54743),plan(941864)])
  s.flags.legacies06=true;return list
 }
 function drop(a){
  let h=2166136261
  for(const c of [s.inventoryState.seed,a.id,a.cycle,a.k].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0
  return a.boss||h%100<15?plan(h):null
 }
 function loot(a){
  const p=drop(a)
  if(p)try{return p.saga.tier!==3&&p.saga.seed%2===0?Armory.reward(p.saga.seed,p.saga.tier):issue([p],true)[0]}catch(e){console.warn('Legacy drop failed',e)}
 }
 function validate(b){
  const g=b.saga
  if(!g||typeof g.curse!=='string'||!Number.isInteger(g.host)||hosts[g.host]!==b.base||!Number.isInteger(g.seed)||g.seed<0||g.seed>4294967295||
   !Number.isInteger(g.tier)||!ranks[g.tier]||!['','war','shelter'].includes(g.vow)||(!g.curse&&g.curse!=='')||g.curse&&!Object.hasOwn(curses,g.curse)||
   !Number.isFinite(g.xp)||g.xp<0||g.xp>999||!Number.isInteger(g.trust)||g.trust<0||g.trust>3||g.tier!==3&&(g.vow||g.trust))throw Error('Invalid artifact history')
 }
 const protectedItem=b=>!!b?.saga&&(!!b.saga.curse||b.saga.tier===3)
 const locked=uid=>!!uid&&Object.values(s.inventoryState.equipment).includes(uid)&&s.en01?.bindings.some(b=>b.uid===uid&&!b.sealed&&b.saga?.curse==='bond')
 function guard(before,after){
  for(const [slot,id] of Object.entries(before.equipment))if(id&&after.equipment[slot]!==id&&locked(id)&&after.instances[id]?.currentCondition!==0)throw Error('Binding curse · open Legacies to cleanse.')
 }
 const has=(b,id)=>b.properties.some(p=>p.id===id)
 function grow(b){
  const g=b.saga
  function grant(p){
   if(has(b,p.id))return
   b.properties.push(p);b.capacity+=25;EN.invalidate();note(b.title+' awakened · '+(p.name||p.mod))
  }
  if(g.xp>=3)grant(wear('awake','Luck',3))
  if(g.xp>=8&&(g.tier<3||g.vow))grant(g.vow==='shelter'?cast('heart','Sheltering Light','III.075',24,'self',7):wear('heart','damage',5,'healthy'))
  if(g.tier===3&&g.xp>=16&&g.trust>=2&&g.vow){
   const v=voices[g.host]
   grant({id:'crown',trigger:'use',name:v[4],recipe:v[5],cost:14})
   if(g.trust===3){
    const war=g.vow==='war'
    const ultimate=cast('legend',war?'Judgment of the Three':'Last Sanctuary',war?'III.014':'III.075',war?18:32,war?'projectile':'self',18)
    for(const effect of war?['III.015','III.016']:['III.077'])ultimate.rows.push({...ultimate.rows[0],effect,power:war?18:10})
    grant(ultimate)
   }
  }
 }
 function used(b,units){
  const g=b.saga
  if(g.curse==='blood'&&s.hp>1)s.hp=Math.max(1,s.hp-units*3)
  if(g.curse==='hunger')s.sp=Math.max(0,s.sp-units*4)
  g.xp=Math.min(999,g.xp+units)
  if(g.vow&&g.trust<3&&EN.test(g.vow==='war'?'healthy':'injured',{},b))g.trust++
  grow(b)
 }
 function act(b,choice){
  if(!b?.saga||b.sealed||!s.en01.bindings.includes(b)||!Soul.carried(b.uid))throw Error('Identify and carry this item first.')
  const g=b.saga
  if(choice==='cleanse'&&g.curse){
   if(g.xp<8){
    const k=s.inventoryState.inventories.bag.instanceIds.find(id=>Soul.essence(id))
    if(!k)throw Error('Bring a filled vessel or earn 8 experience.')
    s.inventoryState=Soul.consume(k)
   }
   g.curse='';EN.invalidate()
  }else if(g.tier===3&&!g.vow&&['war','shelter'].includes(choice)){
   g.vow=choice;g.trust=1;grow(b)
  }else throw Error('That choice is closed.')
 }
 function lines(b){
  const g=b.saga
  if(!g)return []
  return [ranks[g.tier]+' · '+Math.floor(g.xp)+' XP'+(g.tier===3?' · '+(g.vow||'unpledged')+' · Trust '+g.trust+'/3':''),...(g.curse?[curses[g.curse]]:[])]
 }
 function open(uid='',message=''){
  const all=s.en01.bindings.filter(b=>b.saga&&Soul.carried(b.uid)),b=all.find(b=>b.uid===uid)||all[0],g=b?.saga
  const run=fn=>()=>{try{fn();checkpoint();open(b?.uid)}catch(e){open(b?.uid,e.message)}}
  windowUI('legacies','Legacies',()=>{
   let detail='<p>Find sealed equipment on fallen enemies and in hidden caches.'+(dpDev()?' Developer mode can also issue the Academy collection.':'')+'</p>'
   if(b)detail='<p>'+esc(EN.describe(b.uid)).split('\n').join('<br>')+'</p>'
   if(g&&!b.sealed){
    if(g.curse)detail+=button(g.xp>=8?'Break curse freely':'Break curse · consume first filled vessel',run(()=>act(b,'cleanse')))
    if(g.tier===3){
     const v=voices[g.host]
     detail+='<hr><h3>'+esc(v[0])+'</h3><p>'+esc(g.vow?(g.trust>=2?'I trust your hand. At sixteen marks, call upon '+v[4]+'. Trust 3 adds '+(g.vow==='war'?'a tri-element bolt.':'healing with fatigue recovery.'):g.vow==='war'?'Show me your strength. Invoke me at 90% health or higher.':'Let me guard you. Invoke me while wounded.'):v[1])+'</p>'
     if(!g.vow)detail+=button(v[2]+' · War',run(()=>act(b,'war')))+button(v[3]+' · Shelter',run(()=>act(b,'shelter')))+'<p>Permanent vow. War grants damage at high health. Shelter teaches healing.</p>'
    }
   }
   return '<div class="ms02"><div class="msTop">Paid activations and strikes earn XP · 3 Luck awakening at 3 XP · second gift at 8 · legendary power at 16 with trust 2</div><div class="msPair"><section>'+all.map(x=>button(esc(x.sealed?'Sealed '+CAT.templates[x.base].displayName:x.title),()=>open(x.uid))).join('<br>')+'</section><section>'+detail+'</section></div><footer>'+(dpDev()?button('Academy collection',run(kit),!!s.flags.legacies06):'')+button('Identify',()=>Inscription.open(null,'Study'))+button('Close',play)+esc(message)+'</footer></div>'
  })
 }
 function name(x){
  const b=x&&EN.lookup(x.uid)
  return b&&!b.sealed&&(b.saga||b.properties[0]?.id.startsWith("arm07"))?b.title:null
 }
 return {name,plan,issue,drop,loot,kit,validate,protectedItem,guard,locked,used,act,lines,open}
})()
