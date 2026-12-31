
// UI02 • Stable topic keys, ordered responses, one attitude per speaker.
// Structured records are stored on the character for the UI03 journal.
const Voices=(()=>{
 const tallis={id:99,name:'Tallis',role:'Quartermaster',b:{name:'Interface Hall',story:'This counter supplies the testing halls. Pick something inexpensive to try the scales.'}}
 const names={lodging:'Beds and inns',lessons:'Teachers and healers',supplies:'Supplies and repairs',departures:'Travel routes',advice:'A little advice',neighbors:'People here',localgroup:'Affiliation',oldstones:'Nearby ruins',background:'Background',work:'Your work',place:'Directions',news:'Local news',court:'Witness Court',cargo:'Missing freight',seal:'Split seal',route:'Ferry ledger',deal:'The diversion',guild:'Carters Guild',office:'Imperial Registry',quay:'Free Quay',island:'Kestrel Island',village:'Brackenford',lake:'Mirror Lake',ruins:'Old strongholds',amber:'Amber Warrens',salt:'Salt Archive',cinder:'Cinder Foundry',trade:'Trade routes',care:'Field medicine',climb:'High country',teaching:'Learning a trade'}
 const groups=['office','guild','quay'],factions=groups.map(k=>names[k])
 const sites=['amber','salt','cinder']
 const initial=()=>({known:['work','place','news','island','court'],people:{},events:[],stage:0,evidence:[],ending:'',pin:-1})
 function validate(v){
  if(!v||!Array.isArray(v.known)||!v.known.every(k=>Object.hasOwn(names,k))||!Number.isInteger(v.stage)||v.stage<0||v.stage>2||!Array.isArray(v.events)||v.events.length>250||!Array.isArray(v.evidence)||!v.evidence.every(x=>['seal','route','deal'].includes(x))||!Number.isInteger(v.pin)||v.pin< -1||v.pin>2||!['','registry','quay'].includes(v.ending)||!v.people||typeof v.people!=='object')throw Error('Invalid witness record')
  if(v.stage===2!==!!v.ending||v.stage===2&&!['seal','route'].every(k=>v.evidence.includes(k)))throw Error('Invalid commission state')
  for(const p of Object.values(v.people))if(!Number.isInteger(p.d)||p.d<0||p.d>100||!Array.isArray(p.read)||!Number.isInteger(p.visits)||!Number.isInteger(p.attempts))throw Error('Invalid disposition')
  for(const {shop} of Object.values(v.people))if(shop!==undefined&&(!shop||!Number.isSafeInteger(shop.date)||!Number.isSafeInteger(shop.till)||shop.till<0||!shop.sold||Object.values(shop.sold).some(n=>!Number.isInteger(n)||n<1||n>6)))throw Error('Invalid merchant ledger')
  for(const e of v.events)if(!Number.isFinite(e.time)||![e.source,e.topic,e.text].every(t=>typeof t==='string'))throw Error('Invalid testimony')
 }
 const data=()=>s.voices??=initial()
 let a,lines=[],choices=[],section='',permit=null,actorOwner,scroll=0
 const faction=n=>n.b.faction||(/Watch|Archivist|Reeve|Steward|Tutor|Keeper|Quartermaster|Cantor/.test(n.role)?names.office:n.store||/Courier|Smith|Weaver|Outfitter|Cooper/.test(n.role)?names.guild:names.quay)
 const basePerson=()=>data().people[a.id]??={d:a.kit?a.disposition:Math.round((a.role==='Fence'?42:50)+Traits.bonus('Personality')),visits:0,read:[],attempts:0}
 const person=()=>{const p=basePerson();return new Proxy(p,{get:(obj,k)=>k==='d'?Math.max(0,Math.min(100,obj.d+(a.kit?0:Pact.charm(a)))):obj[k]})}
 const adjust=n=>basePerson().d=Math.max(0,Math.min(100,basePerson().d+n))
 function contact(n){
  const [x,,z]=Borough.pos(n)
  if(n.b.court&&!court())return 'Use the far right nexus gate to reach [court].'
  if(!n.b.court&&court())return 'Take the centre gate from the nexus to [village].'
  return n.name+' works '+distance(x,z)+' from us, '+(n.b.court?'in [court].':'near '+n.b.name+' (number '+(n.b.id+1)+').')
 }
 const live=()=>s===actorOwner&&(a?.kit?a.nearby():a===tallis?Meridian.near(1):Borough.reachable(a))
 const smith=()=>live()&&(a?.role==='Smith'||a?.service==='repair'||GF.service(a,'repair'))
 const allowed=cmd=>cmd===permit&&live()
 const objective=()=>{
  const v=data()
  if(v.stage===2)return v.ending==='registry'?'Case closed · The registry has the ledger':'Case closed · The quay keeps its charter'
  if(!v.stage)return 'Ask Iris Venn about the missing freight'
  if(!v.evidence.includes('seal'))return 'Ask Orla Flint about the split seal'
  if(!v.evidence.includes('route'))return 'Ask Neris Glass for the ferry ledger'
  return 'Give the evidence to Iris or Sable'
 }
 const learn=k=>{if(Object.hasOwn(names,k)&&!data().known.includes(k))data().known.push(k)}
 function record(k,t){
  const v=data(),plain=t.replace(/\[([a-z]+)\]/g,(_,id)=>names[id]||id)
  if(v.events.some(e=>e.speaker===a.id&&e.topic===k&&e.text===plain))return
  FieldBook.heard({speaker:a.id,source:a.name,time:s.hours,topic:k,text:plain},faction(a),t);
  v.events.push({speaker:a.id,source:a.name,time:s.hours,topic:k,text:plain})
  if(v.events.length>250)v.events.shift()
 }
 const is=(...roles)=>roles.includes(a.role)
 const court=()=>a.b.court||a===tallis
 const knows=k=>{
  if(a.kit)return Object.hasOwn(a.answers,k)
  if(['lodging','lessons','supplies','departures','advice','neighbors','localgroup','oldstones','background'].includes(k))return false
  if(k==='care')return is('Herbalist','Alchemist','Gardener','Tutor')
  if(k==='teaching')return is('Tutor','Smith','Archivist','Watch officer','Courier')
  if(k==='seal')return is('Smith','Archivist','Fence','Watch officer','Courier','Jeweller')
  if(k==='route')return is('Courier','Fence','Archivist','Watch officer','Chartmaker')
  if(k==='deal')return is('Fence','Archivist','Courier','Reeve','Watch officer','Herbalist')
  if(k==='cargo')return court()||is('Courier','Watch officer','Archivist','Outfitter','Publican')
  if(k==='trade')return !!a.store||is('Smith','Courier','Fence','Quartermaster')
  if(sites.includes(k))return court()||a.id===46||is('Chartmaker','Archivist','Watch officer','Courier','Outfitter','Keeper')||a.id%3===sites.indexOf(k)
  return Object.hasOwn(names,k)
 }
 function distance(x,z){
  const dx=x-s.x,dz=z-s.y
  return Math.round(Math.hypot(dx,dz))+' m '+['east','southeast','south','southwest','west','northwest','north','northeast'][(Math.round(Math.atan2(dz,dx)*4/Math.PI)+8)%8]
 }
 function road(){
  if(a===tallis)return 'West counter for supplies, east for spells. Home returns you to the gates.'
  if(court())return 'Iris stands just north of the arrival mark. Orla is west, Bren east. Neris works northwest and Sable northeast. Press V to see us on the plan.'
  return 'Find '+a.b.name+' at number '+(a.b.id+1)+' on the plan of [village]. Its door is '+Borough.direction(a.b)+' and faces '+(a.b.dir===1?'south.':'north.')+(a.b.upper?' There is a stair on your right.':'')
 }
 function report(i){
  const b=Depths.plans[i],boss=Depths.boss(b)
  const status=boss?.hp<=0?'The guardian is dead.':Depths.has(b,'open')?'The seal has been broken. The guardian lives.':'The vault is sealed. Look for three inscriptions.'
  return b.name+' lies '+distance(b.X,b.Z)+' from here, at '+b.X+', '+b.Z+'. '+status+' '+['Follow the comb marks.','Read the numbered registers.','Watch the linked wheels.'][i]
 }
 function rumours(){
  const v=data(),dead=Depths.plans.find(b=>Depths.boss(b)?.hp<=0)
  if(v.stage===2)return v.ending==='registry'?'The Registry has seized the quay books. No more midnight deliveries, they say.':'The ferry sails again. The Registry still cannot account for the missing cases.'
  if(dead)return 'A runner brought word from ['+sites[dead.id]+']. Its guardian has fallen.'
  if(is('Fence','Publican'))return 'A drunk claims the [cargo] lies at the bottom of [lake]. I would ask the courier before hiring a diver.'
  if(court())return 'The [office] says its medicine vanished. The [guild] blames thieves. Ask Iris about the [cargo].'
  return ['The miners are asking about the [ruins]. Start with [amber].','The lake road passes [village]. Follow the outlet from [lake] east to the salt water.','The couriers will not ride into the [climb] without warm boots.','The guild is hiring for work at [court]. Take the far right gate in the nexus.'][a.id%4]
 }
 function evidence(k){if(data().stage===1&&!data().evidence.includes(k))data().evidence.push(k)}
 function choose(label,fn){choices.push([label,fn])}
 function accept(){
  if(data().stage!==0)return
  data().stage=1;learn('seal')
  say('Commission','Find Orla, the smith. Ask about the [seal]. Bring me both the impression and the ledger.')
 }
 function pay(cost){return !!commitItem({type:'courtFee',cost,expectedRevision:s.inventoryState.revision})}
 function end(side){
  const v=data(),amount=side==='registry'?30:45
  if(v.stage!==1||!['seal','route'].every(k=>v.evidence.includes(k))||!commitItem({type:'courtReward',amount,expectedRevision:s.inventoryState.revision}))return
  v.stage=2;v.ending=side
  for(const n of [...Borough.all,tallis]){
   if(faction(n)===names.guild)continue
   const p=v.people[n.id]??={d:Math.round((n.role==='Fence'?42:50)+Traits.bonus('Personality')),visits:0,read:[],attempts:0}
   p.d=Math.max(0,Math.min(100,p.d+(faction(n)===(side==='registry'?names.office:names.quay)?12:-8)))
  }
  say('Case closed',objective()+'. You receive '+amount+' gold. The news will reach [village].')
 }
 // First matching condition wins, with general responses last.
 const rules=[
 ['cargo',()=>data().stage===2,()=>objective()+'. '+rumours()],
 ['cargo',()=>a.name==='Iris Venn'&&!data().stage,()=>{
   choose('Take the commission',accept);choose('Decline for now',()=>say('Iris','I will keep the original safe.'))
   return 'Three cases of fever medicine never reached the infirmary. A broken seal turned up at the ferry. Find the carrier and I will pay thirty gold.'
 }],
 ['cargo',()=>data().stage===1&&data().evidence.includes('route')&&['Iris Venn','Sable Linn'].includes(a.name),()=>{
   const official=is('Archivist')
   choose(official?'File the evidence · 30 gold':'Sell the ledger · 45 gold',()=>end(official?'registry':'quay'));choose('Keep investigating',()=>say('Evidence','You keep both records.'))
   return official?'File the ledger and I must close the quay pending trial. Are you certain?':'Those cases went to sick families. Give me the books and I can keep the ferry running.'
 }],
 ['cargo',()=>data().stage===1,()=>objective()+'. Look into the [seal] and the [route].'],
 ['cargo',null,()=> 'Iris Venn holds the original manifest at [court]. Ask her for the commission.'],
 ['seal',()=>a.name==='Orla Flint'&&data().stage===1,()=>{evidence('seal');return 'See that crescent? My own punch. Someone opened those cases before loading. Take this rubbing to Neris and ask for the [route].'}],
 ['seal',null,()=> 'Orla Flint made the ferryman’s punch. Ask her in [court].'],
 ['route',()=>a.name==='Neris Glass'&&data().stage===1&&data().evidence.includes('seal'),()=>{
   if(person().d<55)return 'I recognise that impression. But I need a reason to trust you. Raise my disposition to 55, then ask again.'
   evidence('route');return 'Here is my signed copy. All three cases went to the fever tents on the [quay]. That was [deal]. Ask Iris or Sable about the [cargo].'
 }],
 ['route',null,()=> 'Neris needs the smith’s rubbing of the [seal] before she will discuss that run.'],
 ['deal',()=>person().d<45,()=> 'I do not know you well enough to discuss that.'],
 ['deal',null,()=>is('Watch officer','Archivist')?'The medicine was requisitioned by the infirmary. Nobody had authority to divert it.':'Quay children were burning up. We could not wait three days for the Registry stamp.'],
 ...sites.map((k,i)=>[k,null,()=>{choose('Mark on world map',()=>{data().pin=i;say('Map updated','The gold circle marks '+names[k]+'. Press M in play.')});return report(i)}]),
 ['work',null,()=>(a.b.story||a.story||'I work near '+a.b.name+'.')+' '+(a.store?'Ask about [trade].':is('Tutor','Watch officer')?'Ask about [teaching].':is('Herbalist','Alchemist')?'Ask about [care].':'I can give you [place].')],
 ['place',null,road],['news',null,rumours],
 ['court',null,()=> 'Press Home, then walk through the fourth arch, on the far right. Iris is investigating the [cargo].'],
 ['island',null,()=> 'The central gate leads to [village], west of [lake]. Ask a guide about the [ruins].'],
 ['village',null,()=> 'The crossroads are '+distance(2055,1200)+'. V shows numbered shops when you are in town.'],
 ['lake',null,()=> 'Below the eastern road. The river drains east to the sea. The northern path climbs into the [climb].'],
 ['climb',null,()=> 'The Grey Teeth rise northwest of Mirror Lake. Try the lower ridges first.'],
 ['ruins',null,()=> 'Three expeditions went missing at [amber], [salt] and [cinder]. The guides know all three routes.'],
 ['office',null,()=>faction(a)===names.office?'Every cargo needs a named recipient. The [guild] would rather leave a blank line.':'The Registry licenses the ferry, but the [quay] crews do the work.'],
 ['guild',null,()=> 'Our carriers know the road from [village] to the coast. The [office] controls all freight permits.'],
 ['quay',null,()=> 'The families outside the toll wall elect their own speaker. Sable speaks for them at [court].'],
 ['care',null,()=> 'A tonic is useful after a fight. Carry it in your pack and use it when hurt.'],
 ['trade',null,()=> 'Unequip goods before selling. I will not handle stolen or quest-bound property.'],
 ['teaching',null,()=> 'Aster Fell teaches etiquette and security in the southwest corner of [court].']
 ]
 function ask(k){
  if(!live()||!knows(k)||!data().known.includes(k))return
  if(person().d<25&&!['news','work','place'].includes(k)){choices=[];section='';say(names[k],'You have my name. You will get nothing else until we settle our differences.');return}
  if(a.kit){choices=[];section='';say(names[k],authoredAnswer(k),k);return}
  const rule=rules.find(([key,test])=>key===k&&(!test||test()))
  if(!rule)return
  choices=[];section='';const t=rule[2]()
  say(names[k],t,k)
 }
 function say(k,t,id){
  for(const [,key] of t.matchAll(/\[([a-z]+)\]/g))learn(key)
  if(id){const p=person();if(!p.read.includes(id))p.read.push(id)}
  lines.push([k,t]);record(k,t);render()
 }
 function start(n,line){
  a=n||tallis;actorOwner=s;if(!live())return;GQ.talk(a,live)

  section='';choices=[];lines=[];scroll=0
  const p=person(),v=data();p.visits++
  const intro=p.d<25?'Keep this brief.':s.hp<s.maxHP*.35?'You look badly hurt. Find a healer.':v.stage===2&&court()?rumours():p.visits>1?'Back again?':a.b.story||line||'Welcome.'
  if(a.kit){
   for(const k of ['work','place','news','background','localgroup'])learn(k)
   say('Greeting',intro+'  [work] · [place] · [news]');return
  }
  const links=['['+groups[factions.indexOf(faction(a))]+']',court()?'[cargo]':'[village]',is('Herbalist','Alchemist')?'[care]':a.store?'[trade]':is('Tutor','Smith')?'[teaching]':'[ruins]']
  say('Greeting',intro+'  '+links.join(' · '))
 }
 function persuade(kind,cost=0){
  if(!live()||cost&&!pay(cost))return
  const p=person(),skill=kind==='Intimidate'?'Streetwise':cost?'Mercantile':'Etiquette'
  p.attempts++
  const win=cost||Math.random()*100<Math.min(95,48+Traits.bonus('Personality')+LVTree.effective(s,skill)+LVPerks.r('social')*100+s.fatigue-6+(is('Watch officer')&&kind==='Intimidate'?-20:0))
  const change=cost?({10:8,25:16,50:28})[cost]:kind==='Taunt'?-12:win?(kind==='Admire'?7:11):-5
  const before=p.d;adjust(change);mark(skill)
  const response=cost?'I can spare you a moment.':kind==='Taunt'?'Do you want the whole watch to hear you?':!win?'Spare me the performance.':kind==='Admire'?'You noticed! Thank you.':'Very well. Lower your voice.'
  say(kind,response+'  ('+(p.d>=before?'+':'')+(p.d-before)+')')
 }
 function lesson(k){k=LV.canon(k);
  if(!live()||a.kit&&(!LVServices.training(a).includes(k)||person().d<25)||!Number.isFinite(s.skills[k])||s.skills[k]>=100||!pay(GF.trainingFee(a)))return
  LV.learned(k);say('Training',k+' increased to '+s.skills[k]+'.')
 }
 function present(x){
  if(!live()||!invIds('bag').includes(x.uid))return
  const d=materialStats(x),cat=mi23Category(x)
  let t='That is '+cat.toLowerCase()+' stock. Try an outfitter for a price.'
  if(is('Herbalist','Alchemist'))t=cat==='Potions'?'That belongs in a healer’s pack. Ask about [care].':cat==='Reagents'?'A brewing ingredient. Its weight is '+d.weightGrams+' grams.':'I deal in leaves and draughts. A smith can tell you more about equipment.';
  else if(is('Smith'))t=d.maxCondition?'Condition '+d.condition+' of '+d.maxCondition+'. '+(d.repairCost?'Repairs will cost '+d.repairCost+' gold.':'It needs no repairs.'):'No edge or joints for me to mend.'
  else if(a.store||a===tallis)t=x.stolen?'I will not touch stolen property.':'I estimate '+MI.price(CAT,x,false,s.skills.Mercantile)+' gold at the counter, subject to inspection.'
  else if(is('Archivist'))t='I would catalogue this as '+cat+'. The maker’s entry reads '+x.templateId+'. I cannot certify its provenance.'
  else if(is('Watch officer'))t=x.stolen?'That belongs to somebody else.':'There is no theft mark on it.'
  else if(is('Fence'))t='It weighs '+d.weightGrams+' grams. '+(x.stolen?'Keep it out of sight.':'You could take that through customs.')
  else if(is('Courier'))t='At '+d.weightGrams+' grams each, that lot weighs '+d.weightGrams*x.quantity+' grams.'
  say(materialName(x),t)
 }
 function barter(x,buy,haggle){
  const cmd=Borough.order(a,x.uid,buy)
  if(!live()||!Borough.offer(cmd))return
  const full=MI.price(CAT,x,buy,s.skills.Mercantile)
  const extra=haggle?Math.min(Math.floor(full*.1),buy?full-1:full):0
  if(extra>0&&Math.random()*100>person().d*.65+s.skills.Mercantile){adjust(-1);say('Offer rejected','My first price stands. Disposition −1.');return}
  if(extra>0)cmd.concession=extra
  permit=cmd
  try{if(commitItem(cmd)){mark('Mercantile');say(buy?'Bought':'Sold',materialName(x)+' · '+(full+(buy?-1:1)*(cmd.concession||0))+' gold.')}}finally{permit=null}
 }
 function services(){
  const b=button,out=[],p=person()
  if(section==='Find someone'){
   for(const n of Borough.all.filter(n=>n!==a&&!!n.b.court===!!court()).sort((x,y)=>x.name.localeCompare(y.name))){
    out.push(b(esc(n.name+' · '+n.role),()=>{section='';say(n.name,contact(n))}))
   }
  }else if(section==='Persuade'){
   for(const k of ['Admire','Intimidate','Taunt'])out.push(b(k,()=>persuade(k)))
   for(const n of [10,25,50])out.push(b('Bribe · '+n,()=>persuade('Bribe',n),s.gold<n))
  }else if(section==='Train'){
   for(const k of LVServices.training(a))out.push(b(k+' '+s.skills[k]+' · '+GF.trainingFee(a)+' gold',()=>lesson(k),s.gold<GF.trainingFee(a)||s.skills[k]>=100))
  }else if(section==='Buy'||section==='Sell'){
   const buy=section==='Buy'
   for(const uid of invIds(buy?a.store:'bag')){
    if(!Borough.offer(Borough.order(a,uid,buy)))continue
    const x=s.inventoryState.instances[uid],price=MI.price(CAT,x,buy,s.skills.Mercantile)
    out.push('<div>'+b(esc(materialName(x))+' × '+x.quantity+' · '+price+' each',()=>barter(x,buy,false),buy&&price>s.gold)+(price>=10?b('Haggle 10%',()=>barter(x,buy,true),buy&&price-Math.floor(price/10)>s.gold):'')+'</div>')
   }
  }else if(section==='Present item'||section==='Repair'){
   for(const k of invIds('bag')){
    const x=s.inventoryState.instances[k],d=materialStats(x)
    if(section==='Present item')out.push(b(esc(materialName(x)),()=>present(x)))
    else if(d.repairCost&&!x.boundQuestId)out.push(b(esc(materialName(x))+' · '+d.repairCost,()=>{if(smith()&&commitItem({type:'repair',uid:k,from:'bag',expectedRevision:s.inventoryState.revision}))say('Repaired',materialName(x)+' restored.')},s.gold<d.repairCost))
   }
  }
  return section?'<div class="vservices"><strong>'+section+' · '+s.gold+' gold</strong>'+(out.join('')||'Nothing eligible.')+b('Done',()=>{section='';render()})+'</div>':''
 }
 function authoredAnswer(k){
  const key=k.toLowerCase(),label=String(names[k]||'').toLowerCase();
  const extra=Object.entries(a.topics||{}).filter(([subject])=>[key,label].includes(subject.trim().toLowerCase())).map(([,line])=>line);
  return [...new Set([a.answers?.[k],...extra].filter(Boolean))].join(' ')
 }
 function render(){
  const p=person(),v=data();
  const prev=panel.querySelector('.vtopics');if(prev)scroll=prev.scrollTop
  windowUI('audience',esc(a.name)+' · '+esc(a.role),()=>{
   const links=t=>esc(t).replace(/\[([a-z]+)\]/g,(_,k)=>knows(k)?button(names[k],()=>ask(k)):esc(names[k]||k))
   const log=lines.map(([k,t])=>'<strong>'+esc(k)+'</strong><p>'+links(t)+'</p>').join('')
   const options=choices.map(([label,fn,locked])=>button(esc(label),()=>{if(!live())return;choices=[];section='';fn()},locked)).join('')
   const resident=a,here=()=>a===resident&&live()&&person().d>=25,stillHere=()=>a===resident&&live();
   const serviceRows=[],topicRows=[];
   // Explicit whitelist: no authored dialogue or quest action can enter the service row.
   const service=(label,fn,locked=false,unrestricted=false)=>{
    if(!['Barter','Train','Persuade','Buy spells','Spellmaking','Travel','Enchanting'].includes(label))throw Error('Unknown dialogue service: '+label)
    if(!serviceRows.some(r=>r.label===label))serviceRows.push({label,fn:()=>{if(unrestricted?stillHere():here())fn()},locked:locked||(!unrestricted&&p.d<25)})
   };
   const topic=(label,fn,locked=false,key='extra:'+label)=>{topicRows.push({label,fn,locked,key});return ''};
   const select=k=>{section=k;choices=[];render()};
   service('Persuade',()=>select('Persuade'),false,true)
   topic('Present item',()=>select('Present item'),p.d<25);if(LVServices.shop(resident)||LVServices.tavern(resident))topic('Adventurer provisions',()=>LVServices.shopWindow(resident,here),p.d<25);if(LVServices.tavern(resident)){topic('Dice game',()=>LVServices.dice(resident,here));topic('Perform music',()=>LVServices.perform(resident,here))}
   if(!a.kit)topic('Find someone',()=>select('Find someone'),p.d<25)
   if(a.store)service('Barter',()=>Field.trade(a))
   if(a.faction==='Aether Corporation'&&a.role==='Capsule Dealer')service('Barter',()=>MaxxiaCapsules.catalogue(false,here));
   if(LVServices.training(a).length)service('Train',()=>select('Train'))
   if(is('Smith')||a.service==='repair'||GF.service(a,'repair'))topic('Repair',()=>select('Repair'),p.d<25)
   if(a===tallis)service('Barter',()=>{mi22Selected=null;materialShop='base';inventory('shop')})
   for(const k of v.known.filter(knows))topic(names[k],()=>ask(k),false,k)
   const ui={reply:(title,text,actions=[])=>{if(!stillHere())return;section='';choices=actions;say(title,text)}};GQ.dialogue(a,live,topic,ui);GF.dialogue(a,live,topic,ui);globalThis.LivingOrders?.dialogue(a,live,topic,ui);if(GA.club(a))topic('Games, tournaments and prizes',()=>GA.host(a,here),p.d<25);if(MN.onGuildContact(a)||MN.onGuildContact(resident))topic('Mineralogical Society',()=>MN.society(live))
   if(a.name==='Iris Venn'&&!s.flags.archiveCopies)topic('Study copies',()=>{
    if(!here()||s.flags.archiveCopies)return;
    if(commitItem({type:'archiveCopies',expectedRevision:s.inventoryState.revision},d=>{d.flags.archiveCopies=true})){
     section='';choices=[];say('Study copies','I have put a reading copy in your pack, along with a formula if you still have one to learn. Use each from your pack. J opens the archive.')
    }
   },p.d<25)
   // Direct native service entry points, not a catch-all Magic services button.
   const course=is('Healer')?'Restoration':is('Herbalist','Apothecary')?'field':is('Alchemist')?'arcane':'all'
   const magicFull=a===tallis||is('Tutor','Alchemist','Herbalist','Scholar')||a.name==='Iris Venn'
   const guild=GF.forName(a.faction||a.b?.faction),academy=guild==='academy'&&GF.member(guild)
   const spellTrade=magicFull||is('Healer','Apothecary')||academy;
   const openMagic=fn=>{Craft.visit(a.name,p.d,here,course);fn()}
   if(spellTrade)service('Buy spells',()=>openMagic(()=>Craft.shop()))
   if(magicFull||academy&&GF.service(a,'spellmaking'))service('Spellmaking',()=>openMagic(()=>Craft.maker()))
   if(magicFull||academy&&GF.service(a,'enchanting'))service('Enchanting',()=>Inscription.open({label:a.name,d:p.d,live:here}))
   if(magicFull||academy){topic('Enchanted stock',()=>{if(here())Armory.open({label:a.name,d:p.d,live:here})},p.d<25);topic('Study the lectern',()=>{if(here())openMagic(()=>Craft.study())},p.d<25)}
   if(a.kit){
    if(a.service==='alchemy'||is('Alchemist','Apothecary','Herbalist'))topic('Alchemy apparatus',()=>{if(here())NexusMarket.local(resident,p.d,here)},p.d<25)
    if(['trade','repair','lodging','farming','alchemy','healing','training'].includes(a.service)&&(!['unseen','veiled'].includes(guild)||GF.member(guild)))service('Barter',()=>NexusMarket.local(resident,p.d,here))
    if(['travel','delivery','transport'].includes(a.service)&&iw07Stop()>=0)service('Travel',()=>iw07Board())
    if(is('Innkeeper')||a.service==='lodging')topic('Lodging · 2 gold',()=>{if(here()&&!Traits.danger()&&iw07Pay(2))performRest(8)},p.d<25||s.gold<2||Traits.danger())
    if(is('Healer')||a.service==='healing')topic('Restore health · 5 gold',()=>{if(here()&&s.hp<s.maxHP&&pay(5)){s.hp=s.maxHP;updateHUD();say('Healing','Your wounds have closed.')}},p.d<25||s.hp>=s.maxHP||s.gold<5)
    if(guild==='arms'&&GF.service(a,'lodging')||guild==='veiled'&&GF.service(a,'lodging'))topic('Rest at the guild hall · 8 hours',()=>{if(here()&&!Traits.danger())performRest(8)},p.d<25)
    if(guild==='unseen'&&GF.service(a,'fence'))topic('Private fence',()=>{if(here())GF.fence(a,here)},p.d<25)
    for(const [subject,line] of Object.entries(a.topics||{}))if(!v.known.filter(knows).some(k=>[k.toLowerCase(),names[k].toLowerCase()].includes(subject.trim().toLowerCase())))topic(subject,()=>{if(here()){section='';choices=[];say(subject,line)}},p.d<25)
    if(a.answers?.routine)topic('Daily life',()=>say('Daily life',a.answers.routine));
    if(globalThis.MaxxiaRadiant?.spoils(a.id.replace(/^iw:/,'')).length)topic('Recovered curiosities',()=>MaxxiaRadiant.buySpoils(a.id.replace(/^iw:/,''),here),p.d<25);
    topic('Local register',()=>iw11Register())
    if(GF.localOfficeDirections().length)topic('Guild halls',()=>{
     const rows=GF.localOfficeDirections();section='';choices=[];
     for(const r of rows)choose('Mark '+r.front,()=>{GF.markChapter(r.id);say('Map updated','The blue marker shows the city entrance of '+r.front+'.')})
     say('Guild halls',rows.map(r=>r.front+' in '+r.town+' is '+distance(r.entry[0],r.entry[2])+' from here (X '+Math.round(r.entry[0])+', Z '+Math.round(r.entry[2])+').').join(' '))
    })
   }else if(!court())topic('Merchants',Borough.directory)
   const order=['Barter','Train','Persuade','Buy spells','Spellmaking','Travel','Enchanting'];
   const actions=serviceRows.sort((x,y)=>order.indexOf(x.label)-order.indexOf(y.label)).map(r=>button(r.label,r.fn,r.locked)).join('')
   const topics=topicRows.sort((x,y)=>x.label.localeCompare(y.label)).map(r=>'<div class="'+(p.read.includes(r.key)?'vread':'vfresh')+'">'+button(esc(r.label),()=>{if(!stillHere())return;if(!p.read.includes(r.key))p.read.push(r.key);r.fn();const activeRow=panel.querySelector('.vtopics');if(activeRow){for(const b of activeRow.querySelectorAll('button'))if(b.textContent===r.label){b.parentElement.classList.remove('vfresh');b.parentElement.classList.add('vread');break}}},r.locked)+'</div>').join('')
   return '<div class="uaudience voices"><section>'+log+'<div class="vchoice">'+options+'</div>'+services()+'</section><aside><div class="ubar" style="--ink:#324a89;--fill:'+p.d+'%">Disposition　'+p.d+' / 100</div><small>'+esc(faction(a))+' · '+s.gold+' gold</small><div class="vactions" aria-label="Services">'+actions+'</div><strong>Topics</strong><div class="vtopics" aria-label="Topics">'+topics+'</div><div class="vgoodbye">'+button('Goodbye',play)+'</div></aside></div>'
  })
  const log=panel.querySelector('.voices section');if(log)log.scrollTop=log.scrollHeight
  const side=panel.querySelector('.vtopics');if(side)side.scrollTop=scroll
 }
 function notes(){
  windowUI('witnessNotes','Witness notes',()=>back()+'<h3>'+esc(objective())+'</h3>'+data().events.slice().reverse().map(e=>'<p><b>'+esc(e.source)+' · '+esc(e.topic)+'</b><br>'+esc(e.text)+'</p>').join(''))
 }
 function marker(g){const b=Depths.plans[s.voices?.pin];if(!b)return;g.save();g.strokeStyle='#ffe284';g.lineWidth=3;g.beginPath();g.arc((b.X-1688)/2,(b.Z-688)/2,14,0,Math.PI*2);g.stroke();g.restore()}
 function changePerson(id,p,n){const q=data().people[id]??={d:Math.max(0,Math.min(100,Math.round(p?.disposition??50))),visits:0,read:[],attempts:0};q.d=Math.max(0,Math.min(100,q.d+n));return q.d}
 return {changePerson,lesson,attitude:()=>person().d,adjust,start,objective,validate,marker,notes,allowed,smith,ask,names,faction}
})()
