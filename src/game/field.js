// UI04 — common controls, equipment and paired inventory windows.
const Field=(()=>{
 const btn=(t,fn,off=false)=>button(esc(t),fn,off)
 let pair=null,held=null,chosen={kind:'chop',variant:0,power:1},config={best:false,keys:{},quick:{}}
 try{Object.assign(config,JSON.parse(localStorage.getItem('maxxia.controls.4')||'{}'))}catch{}
 function persist(){try{localStorage.setItem('maxxia.controls.4',JSON.stringify(config))}catch{}}
 const opts=x=>RH.slotsFor(x)
 function equip(uid,wear=false){
  const st=s.inventoryState,x=st.instances[uid],slots=opts(x)
  if(!x||!invIds('bag').includes(uid))return
  if(!slots.length){if(wear)return inventory(false,{key:uid,op:'use'});return note('This item cannot be equipped.')}
  const worn=slots.find(k=>st.equipment[k]===uid)
  if(worn&&wear)return
  const slot=worn||slots.find(k=>!st.equipment[k])||slots[0]
  if(commitItem({type:worn?'unequip':'equip',uid,slot,expectedRevision:st.revision})){
   cue('confirm');note((worn?'Removed ':'Equipped ')+materialName(x))
   if(page==='exchange'){pair.cart.clear();pair.adjust=0;pair.rev=s.inventoryState.revision;redraw()}
   else if(page==='desk'||page==='worn')Meridian.open(1)
  }
 }
 function worn(){
  const layout=Object.keys(wearNames).filter(k=>RH.allowed(k));
  windowUI('worn','Worn equipment',()=>back()+'<p>Choose any slot to equip or replace an item. Left and right gloves, rings and pauldrons are independent. Boots are paired.</p>'+layout.map(slot=>{
   const x=materialItem(slot),main=CAT.templates[materialItem('weapon')?.templateId],locked=slot==='offhand'&&(main?.hands===2||main?.provenance?.legacyAlias==='staff');
   return '<div>'+btn(wearNames[slot]+' · '+(locked?'Two-handed weapon occupies this hand':x?materialName(x):'Empty'),()=>chooseSlot(slot))+ (x?btn('Remove',()=>{if(commitItem({type:'unequip',slot,uid:x.uid,expectedRevision:s.inventoryState.revision}))worn()}):'')+'</div>'
  }).join(''))
 }
 function chooseSlot(slot){
  const st=s.inventoryState,compatible=invIds('bag').map(uid=>st.instances[uid]).filter(x=>opts(x).includes(slot));
  windowUI('worn','Equip · '+wearNames[slot],()=>btn('Back to slots',worn)+(compatible.length?compatible.map(x=>'<div class="trade-line">'+uiImage(materialIcon(x))+btn(materialName(x)+(Object.values(st.equipment).includes(x.uid)?' · Worn':''),()=>{if(s.inventoryState===st&&commitItem({type:'equip',uid:x.uid,slot,expectedRevision:st.revision}))worn()})+'</div>').join(''):'<p>No compatible items in your pack.</p>'))
 }
 function take(id){
  const p=getPile(id);if(!p||!pileReach(p))return note('Out of reach.')
  meIndex();const key=invIds(id).at(-1),body=meObjects.list().find(o=>o.source===key&&o.kind==='item')
  if(!body||!packReach(body))return note('Move closer and aim at the object.')
  if(BookServices.loose(body))return;
  if(titleOf(body))return propertyWindow(body)
  packObject(body)
 }
 function stock(mode){
  if(mode===true){if(!mi23ChestReach())return note('Out of reach.');initChest();return container('chest','Supply chest',mi23ChestReach)}
  if(mode==='shop'){
   if(mi22Selected){const id=mi22Selected;return start(mi22Inv(id),MI22Markets[id].name,()=>mi22Reach(MI22Markets[id]),true,null,id)}
   if(!mi12Lab())return note('Approach a merchant first.')
   initStock()
   for(const type of ['arsenalStock','armorStock'])if(!s.inventoryState[type.replace('Stock','Ready')])commitItem({type})
   return start('shop','Tallis · Supplies',mi12Lab,true)
  }
  if(mode==='recovery'){const r=Object.values(s.inventoryState.inventories).find(v=>v.context==='recovery'&&v.instanceIds.length);if(r)return container(r.inventoryId,'Recovered goods',()=>true)}
  return Meridian.open(1)
 }
 function start(id,title,reach,shop=false,npc=null,region=null,bins=null,object=null,index=0){
  if(!reach()||!s.inventoryState.inventories[id])return note('Out of reach.')
  pair={id,title,reach,shop,npc,region,bins,object,index,cart:new Map(),adjust:0,rev:s.inventoryState.revision,filters:['All','All'],search:['',''],message:'',owner:s}
  redraw()
 }
 function trade(n){if(n?.store)return start(n.store,n.name,()=>Borough.reachable(n),true,n)}
 function container(id,title,reach,bins,obj,index){return start(id,title,reach,false,null,null,bins,obj,index)}
 const valid=()=>pair&&pair.owner===s&&pair.reach()&&pair.rev===s.inventoryState.revision
 const price=(x,buy)=>pair.region?mi22Quote(CAT,x,buy,LVTree.effective(s,'Mercantile'),MI22Markets[pair.region]):MI.price(CAT,x,buy,LVTree.effective(s,'Mercantile'))
 const total=()=>[...pair.cart.values()].reduce((n,l)=>n+l.price*l.n*(l.buy?1:-1),0)
 const balance=()=>pair.region?mi22Data(s.inventoryState).markets[pair.region].till:(s.purses?.[pair.id]??500)
 function chestReward(d){if(pair.id==='chest'&&!d.flags.looted){d.flags.looted=true;awardProgress(d,'Survival')}}
 function transfer(uid,n=1){
  if(!valid())return note('Reopen the container.')
  const st=s.inventoryState,x=st.instances[uid],buy=invIds(pair.id).includes(uid)
  if(!x||(!buy&&!invIds('bag').includes(uid)))return
  n=Implements.locked({type:'split',uid})?x.quantity:Math.min(x.quantity,Math.max(1,Math.floor(n)||1))
  const from=buy?pair.id:'bag',to=buy?'bag':pair.id
  if(pair.shop){
   if(pair.cart.has(uid))pair.cart.delete(uid)
   else{
    if(x.stolen||x.boundQuestId||Object.values(st.equipment).includes(uid))return note('Remove worn gear first. Stolen and bound goods cannot be traded.')
    pair.cart.set(uid,{uid,buy,n,price:price(x,buy),from,to})
   }
   pair.adjust=0
  }else{
   if(!commitItem({type:'move',uid,from,to,quantity:n,expectedRevision:st.revision},chestReward))return
   pair.rev=s.inventoryState.revision
  }
  redraw()
 }
 function takeAll(){
  if(!valid()||pair.shop)return
  for(const uid of [...invIds(pair.id)]){
   const st=s.inventoryState
   if(!valid()||!commitItem({type:'move',uid,from:pair.id,to:'bag',quantity:st.instances[uid].quantity,expectedRevision:st.revision},chestReward))break
   pair.rev=s.inventoryState.revision
  }
  redraw()
 }
 function offer(){
  if(!valid()||!pair.shop||!pair.cart.size)return
  const due=total()+pair.adjust,merchant=balance()
  const reject=t=>{pair.message=t;redraw();return false}
  if(due>s.gold||-due>merchant)return reject('Insufficient gold for this offer.')
  const gross=[...pair.cart.values()].reduce((a,l)=>a+l.price*l.n,0)
  const allowance=Math.floor(gross*Math.min(.25,(LVTree.effective(s,'Mercantile')+Traits.bonus('Personality')+(pair.npc?Voices.attitude():50))/600))
  if(pair.adjust< -allowance){
   if(pair.npc)Voices.adjust(-1)
   pair.adjust=0;return reject('Offer refused. Try a smaller concession.')
  }
  // Stage on a private copy. Pay the negotiated net cost only after every line validates.
  let st=MI.clone(s.inventoryState)
  st.gold+=Math.max(0,-pair.adjust)
  const changes=[]
  for(const l of [...pair.cart.values()].sort((a,b)=>Number(a.buy)-Number(b.buy))){
   if(!st.instances[l.uid]||!MI.ids(st,l.from).includes(l.uid)||l.n>st.instances[l.uid].quantity||titles?.rows.has(l.uid))return reject('Invalid or protected lot.')
   const cmd={type:l.buy?'buy':'sell',uid:l.uid,quantity:l.n,from:l.from,to:l.to,skill:LVTree.effective(s,'Mercantile'),expectedRevision:st.revision}
   const r=MI.transact(CAT,st,cmd)
   if(!r.ok)return reject(r.error)
   changes.push([st,r.state,cmd,r]);st=r.state
  }
  st.gold=s.gold-due
  if(pair.region){
   const r=mi22Data(st).markets[pair.region]
   r.till+=pair.adjust;r.paid+=Math.max(0,-pair.adjust);r.received+=Math.max(0,pair.adjust)
  }
  MI.validate(CAT,st)
  for(const args of changes)itemPoses.transfer(...args)
  MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),s.inventoryState);
  cancelArsenal(false);s.inventoryState=st;if(!pair.region)(s.purses??={})[pair.id]=merchant+due
  mark('Mercantile');spatialInvalidateInventory();meRefresh();updateHUD();FieldBook.items()
  pair.rev=st.revision;pair.cart.clear();pair.adjust=0;pair.message='Trade complete · '+Math.abs(due)+(due>0?' paid':' received')
  checkpoint();redraw();return true
 }
 const tabs=['All','Weapon','Apparel','Magic','Misc']
 function group(x){if(AL03.isBatch(x))return 'Magic';
  if(AL02.lookup[x.templateId])return 'Kit'
  const k=mi23Category(x)
  return k==='Weapons'||opts(x).includes('ammo')?'Weapon':['Armor','Clothing','Accessories'].includes(k)?'Apparel':k==='Potions'||Implements.paper(x.uid)||mi15Def(x)||mi06Wand(x)?'Magic':'Misc'
 }
 function redraw(){
  if(!valid()){
   if(pair&&pair.owner===s&&pair.reach()&&!pair.cart.size)pair.rev=s.inventoryState.revision
   else return play()
  }
  const p=pair,st=s.inventoryState,due=total()+p.adjust;
  if(!p.shop){const rows=()=>invIds(p.id).map(uid=>({key:uid,instance:s.inventoryState.instances[uid],n:s.inventoryState.instances[uid].quantity}));
   if(page==='desk'&&Interaction.currentId()===p.id){Interaction.refresh();return}
   Interaction.openLoot({id:p.id,title:p.title,tabs:p.bins?.length>1?p.bins.map((v,i)=>({label:v.label||'Section '+(i+1),active:i===p.index,open:()=>storageWindow(p.object,i)})):null,reach:()=>p.owner===s&&p.reach(),rows,take:(a,all)=>{p.rev=s.inventoryState.revision;transfer(a.key,all?a.n:1);return !invIds(p.id).includes(a.key)||s.inventoryState.instances[a.key]?.quantity<a.n},deposit:(uid,n)=>{p.rev=s.inventoryState.revision;transfer(uid,n)},all:()=>{p.rev=s.inventoryState.revision;takeAll()}});return
  }
  function grid(side){
   const id=side?p.id:'bag'
   const list=invIds(id).map(k=>st.instances[k]).filter(x=>p.filters[side]==='All'||group(x)===p.filters[side])
   return '<div class="fgridbox" data-side="'+side+'"><div class="ftabs">'+tabs.concat('Kit').map(k=>btn(k,()=>{p.filters[side]=k;redraw()},p.filters[side]===k)).join('')+(p.shop?'<input type="search" placeholder="Search" aria-label="Search items" value="'+esc(p.search[side])+'">':'')+'</div><div class="fgrid">'+list.map(x=>{
    const line=p.cart.get(x.uid),wear=Object.values(st.equipment).includes(x.uid)
    return '<button draggable="true" class="'+(line?'pending':wear?'equipped':'')+'" data-lot="'+x.uid+'" title="'+esc(Meridian.tip(x)+(p.shop?'\n'+(side?'Buy':'Sell')+' · '+price(x,!!side)+' gold each':''))+'">'+uiImage(materialIcon(x))+'<small>'+(line?'✓ '+line.n:x.quantity>1?x.quantity:'')+'</small></button>'
   }).join('')+'</div></div>'
  }
  windowUI('exchange','Exchange',()=>'<section class="fwin fself"><header><span>'+esc(s.name)+'　·　'+(invWeight('bag')/1000).toFixed(1)+' / '+st.inventories.bag.capacity/1000+' kg</span></header><div class="fpack"><div data-figure>'+paperDoll(redraw)+'</div>'+grid(0)+'</div></section><section class="fwin fother '+(p.shop?'fshop':'')+'"><header><span>'+esc(p.title)+'</span></header>'+(p.id==='shop'?materialShopBar().replace('<span>Repairs: select owned gear</span>',''):'')+grid(1)+'<footer>'+
   (p.bins?.length>1?p.bins.map((v,i)=>btn(v.label||'Section '+(i+1),()=>storageWindow(p.object,i),i===p.index)).join(''):'')+
   '<label>Qty <input id="fqty" type="number" value="1" min="1"></label> '+
   (p.shop?'<div class="faccount"><span>'+p.cart.size+' lots · '+(due<0?'Total sold ':'Total cost ')+Math.abs(due)+'</span><span>Your gold '+s.gold+' · Seller '+balance()+'</span></div>'+
   btn('−',()=>{p.adjust--;redraw()})+btn('+',()=>{p.adjust++;redraw()})+btn('Reset',()=>{p.adjust=0;p.cart.clear();redraw()})+btn('Offer',offer,!p.cart.size)+btn('Apparatus',()=>AL02.open(),!!p.cart.size)+btn('Enchanted stock',()=>Armory.open({label:p.title,d:50,live:()=>p.owner===s&&p.reach(),local:p.id}),!!p.cart.size):btn('Take All',takeAll,!invIds(p.id).length))+
   btn(p.shop?'Cancel':'Close',closeWindow)+'<div>'+esc(p.message)+'</div></footer></section>')
  if(p.shop)panel.querySelectorAll('[data-side]').forEach(box=>{
   const field=box.querySelector('input[type=search]')
   if(!field)return
   field.oninput=()=>{
    p.search[box.dataset.side]=field.value
    const q=field.value.trim().toLowerCase()
    for(const card of box.querySelectorAll('[data-lot]'))card.hidden=!card.title.toLowerCase().includes(q)
   }
   field.oninput()
   field.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();closeWindow()}}
  })
  const stockSelect=panel.querySelector('#mi05material')
  if(stockSelect){stockSelect.disabled=!!p.cart.size;stockSelect.onchange=e=>materialShopSelect(e.target.value)}
  const qty=(k,e)=>e.shiftKey?st.instances[k].quantity:e.ctrlKey?1:Number($('fqty')?.value||1)
  panel.querySelectorAll('[data-lot]').forEach(el=>{
   const k=el.dataset.lot
   el.onclick=e=>transfer(k,qty(k,e))
   el.oncontextmenu=e=>{
    e.preventDefault()
    if(!invIds('bag').includes(k)||!valid())return
    if(p.cart.size)return note('Finish or reset the offer first.')
    inventory(p.region||p.id==='shop'?'shop':false,{op:'details',key:k})
   }
   el.ondragstart=e=>e.dataTransfer.setData('text/plain',k)
  })
  panel.querySelectorAll('[data-side],[data-figure]').forEach(el=>{
   el.ondragover=e=>e.preventDefault()
   el.ondrop=e=>{
    e.preventDefault();const k=e.dataTransfer.getData('text/plain')
    if(!valid()||!st.instances[k])return
    const mine=invIds('bag').includes(k)
    if(el.hasAttribute('data-figure')){if(mine&&opts(st.instances[k]).length)equip(k,true);return}
    if(mine===!!Number(el.dataset.side))transfer(k,qty(k,e))
   }
  })
 }
 function describe(x){if(AL03.isBatch(x))return materialDescription(x);if(AL02.lookup[x.templateId])return materialDescription(x);if(Implements.paper(x.uid))return "Single-use parchment · Assign the inscribed power from the spellbook."
 if(x.templateId==='MX-Test-Renewal')return 'Either ring slot · Restores 50 Health, Fatigue and Magicka per second while worn.'
 return opts(x).map(k=>wearNames[k]).join(' / ')}
 function ready(magic){
  if(grip)return
  const a=MX.state(),key=a.slots[a.index]
  const lower=!magic&&(s.ready||(!a.manual&&s.flags.magicReady)||(!a.manual&&key&&(!key.includes(':')||key.startsWith('e:'))))
  MX.manual()
  cancelArsenal(false)
  s.ready=!magic&&!lower
  s.flags.magicReady=!!magic&&!s.flags.magicReady
  if(!s.ready&&!s.flags.magicReady)MS.stop();else if(offhandReserved())MS.stop('off')
  updateHUD();note(s.ready?'Weapon ready':s.flags.magicReady?s.spell+' ready':'Hands lowered')
 }
 function select(){
  const x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyW')||autorun&&!keys.has('KeyS'))-Number(keys.has('KeyS'));
  const w=meleeDefinition(),variant=MeleeRules.choose(x,z,config.best,w);
  return {variant,kind:MeleeRules.kinds[variant],power:0,prepared:0,chargeMs:MeleeRules.chargeMs(w)}
 }
 // Use input event time, not handler latency, so a render hitch cannot charge a tap.
 function inputTime(at){const n=performance.now();return Number.isFinite(at)&&at>=0&&at<=n+100?Math.min(at,n):n}
 function press(source,at){
  if(!MC02.active()||held||grip)return
  if(s.flags.magicReady)return MS.cast(s.spell)||MC02.press(true,source)
  if(!s.ready)return note('F · Weapon　 R · Magic　 E · Activate')
  if(weaponDefinition()?.ammoId||mi06Wand(materialItem('weapon'))||MC02.guard())return MC02.press(false,source)
  const now=performance.now()
  if(now<Math.max(hitUntil,arsenalReadyAt)||arsenalPending)return
  chosen=select()
  held={source,started:inputTime(at),uid:slotUID('weapon'),owner:s,loc:s.loc,variant:chosen.variant,chargeMs:chosen.chargeMs}
 }
 function release(source,at){
  if(held?.source!==source)return MC02.release(source)
  const a=held;held=null
  if(!MC02.active()||a.owner!==s||a.loc!==s.loc||!s.ready||a.uid!==slotUID('weapon')||MC02.guard())return
  chosen.prepared=Math.max(0,Math.min(1,(inputTime(at)-a.started)/a.chargeMs));chosen.power=chosen.prepared
  MC02.press(false,source)
  if(Meridian.area()===5)note(chosen.kind+' · '+Math.round(chosen.power*100)+'% power')
 }
 function windup(now){if(held){const start=Math.max(now-held.chargeMs,held.started);return {started:start,variant:held.variant,impact:start+held.chargeMs+1,duration:held.chargeMs+700,chargeMs:held.chargeMs,preparing:true}}}
 const damage=n=>Traits.damage(n)
 function prompt(){
  if(grip)return ''
  if(held){const power=Math.min(1,(performance.now()-held.started)/held.chargeMs),r=MeleeRules.strike(meleeDefinition(),{variant:held.variant,prepared:power});return MeleeRules.names[held.variant]+' · '+Math.floor(power*100)+'%'+(r?' · '+r.damage+' base damage':'')}
  const seller=NexusMarket.near();if(seller)return 'E · '+seller.name+' · '+seller.trade
  const tutor=Academy.near();if(tutor)return 'E · '+tutor.name+' · '+tutor.school
 const person=Borough.target()
  if(person)return 'E · Talk to '+person.name
  const hit=window.MaxxiaEngine?.aimSurface?.('selectable',2.75),o=hit?.objectId&&meObjects.get(hit.objectId)
  if(o&&o.kind!=='item')return 'E · '+(o.name||'Use')+'　Alt · Details'
  if(o?.kind==='item'){const gameHint=GA.hint();if(gameHint)return gameHint;}
  if(o?.kind==='item')return 'E · '+(BookServices.definition(s.inventoryState.instances[o.source]?.templateId)?'Read ':titleOf(o)?'Inspect ':'Take ')+o.name+'　G · Grab'
  if(currentTarget)return currentTarget[0].startsWith?.('pile:')?'E · Take item':'E · '+currentTarget[3]
  return ''
 }
 function quick(i){
  const val=config.quick[i]
  if(!val)return controls(i)
  if(Craft.names().includes(val)){s.spell=val;if(!s.flags.magicReady)ready(true);else updateHUD();return}
  const k=invIds('bag').find(k=>s.inventoryState.instances[k].templateId===val)
  if(!k)return note('That item is no longer in your pack.')
  if(opts(s.inventoryState.instances[k]).length)equip(k,true)
  else inventory(false,{key:k,op:'use'})
 }
 function controls(i=null){
  const slot=i??1;
  const assign=val=>{const uid=invIds('bag').find(k=>s.inventoryState.instances[k].templateId===val);MX.assign(slot-1,!val?null:uid?'i:'+uid:'s:'+val);config.quick[slot]=val;persist();controls(slot)};
  const rows=[['Explore',[['W A S D','Move'],['Mouse / arrows','Look around'],['F4','First / third person'],['Spellbook / Backspace','Ancestral powers at bottom of spells'],['H','Natural flight (winged peoples)'],['O','Swap upper and lower hand pairs'],['Shift+X','Delver claws'],['Shift','Run'],['Space','Jump / swim up'],['Ctrl (or C)','Sneak / crouch; hold while interacting to steal or pickpocket'],['E','Talk, open, harvest or use'],['G / Shift+G','Grab or drag an object'],['T','Rest']]],['Fight & build',[['F','Ready / sheath hands'],['R','Ready selected spell'],['L','Reload ranged gun / energy weapon'],['Z','Toggle focused aim'],['Left mouse','Use main hand / hold to charge attack, release to strike'],['Still / diagonal','Chop'],['A / D','Slash when starting a swing'],['W / S','Thrust when starting a swing'],['Right mouse','Use off hand'],['B','Guard'],['1–9 / wheel','Choose belt slot'],['F2 / F3','Configure / rotate device'],['Q','Autorun']]],['Adventure',[['Tab / I','Open character windows'],['V / M','Local / world map'],['J','Journal'],['N','Personal note'],['F1','This controls guide'],['H','Toggle beginner hints'],['F9 / F11','Quick save / load'],['Esc','Back / pause']]]];
  windowUI('controls','Controls & help',()=>'<p class="dp-subtitle">Look at an object and press E. Most activities happen directly in the world.</p><div class="dp-control-grid">'+rows.map(([title,pairs])=>'<section><h3>'+title+'</h3>'+pairs.map(([key,desc])=>'<div><kbd>'+esc(key)+'</kbd><span>'+esc(desc)+'</span></div>').join('')+'</section>').join('')+'</div><div class="dp-actions">'+button('Beginner hints: '+(MaxxiaDemo.settings().hints?'On':'Off'),()=>{MaxxiaDemo.set({hints:!MaxxiaDemo.settings().hints});controls(i)})+btn('Auto-select best attack: '+(config.best?'On':'Off'),()=>{config.best=!config.best;persist();controls(i)})+button('Back',closeWindow)+'</div><details class="dp-disclosure" '+(i!==null?'open':'')+'><summary>Assign belt slots manually</summary><p>Or drag an item or spell onto the belt from your pack.</p><div class="row">'+Array.from({length:9},(_,j)=>btn(j+1,()=>controls(j+1),slot===j+1)).join('')+'</div><p>Slot '+slot+' · '+esc(MX.label(MX.state().slots[slot-1]))+'</p><div class="dp-belt-assign">'+btn('Clear slot',()=>assign(''))+Craft.names().map(n=>btn(esc(n),()=>assign(n))).join('')+invIds('bag').map(k=>s.inventoryState.instances[k]).map(x=>btn(materialName(x),()=>assign(x.templateId))).join('')+'</div></details>');
 }
 const dev={...hotkeys}
 function toolsMenu(){windowUI('tools','Workshop',()=>back()+Object.entries({Scenery:'KeyY',Stations:'KeyU',Course:'KeyP',Collision:'KeyH',Register:'KeyO',Geometry:'F7',Ignite:'F8',Transport:'KeyT',Vault:'Digit8',Depths:'Digit9'}).map(([label,k])=>btn(label,()=>{play();dev[k]?.()})).join(''))}
 for(const k of ['KeyY','KeyU','KeyP','KeyH','KeyO','KeyZ','F3','F4','F7','F8'])delete hotkeys[k]
 Object.assign(hotkeys,{KeyF:()=>ready(false),KeyR:()=>ready(true),KeyZ:()=>AR06.focus(),KeyL:()=>AR06.startReload()||journal(),KeyX:()=>press('keyboard'),KeyQ:()=>{autorun=!autorun;note(autorun?'Autorun on':'Autorun off')},KeyT:()=>restWindow(),F1:()=>controls(),F2:toolsMenu,F5:()=>Meridian.open(0),Backspace:()=>Craft.book(),F10:()=>controls()})
 for(let i=1;i<=9;i++)hotkeys['Digit'+i]=()=>quick(i)
 return {apparatusDealer:()=>pair?.shop&&pair.owner===s&&pair.reach()&&!pair.cart.size?pair.title:null,inventory:stock,equip,worn,container,trade,redraw,transfer,offer,takeAll,take,describe,damage,press,release,windup,select,ready,prompt,tabs,group,controls,clear:()=>{held=null},get holding(){return !!held},get strike(){return chosen}}
})()

// QA01: one themed, text-only tooltip for every UI surface, including HUD,
// character rows, crafting, belt, spellbook, developer tools and exchanges.
// Titles are copied without ever interpreting markup as live HTML.
const MaxxiaTip=(()=>{
 const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
 function flatten(value){return String(value??'').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,(all,key)=>{
  if(key[0]!=='#')return entities[key.toLowerCase()]??all;
  const n=key[1].toLowerCase()==='x'?parseInt(key.slice(2),16):Number(key.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):'';
 }).replace(/<br\s*\/?\s*>|<\/(?:p|div|li|tr|h[1-6])>/gi,'\n').replace(/<\/?(?:strong|b|em|i|small|span|p|div|ul|ol|li|tr|td|h[1-6])(?:\s+[^<>]*)?>/gi,'').replace(/\r\n?/g,'\n')}
 function lines(value){const seen=new Set();return flatten(value).split('\n').map(x=>x.trim().replace(/[ \t]+/g,' ')).filter(x=>x&&!seen.has(x)&&(seen.add(x),true))}
 let tip,anchor,x=0,y=0,keyboard=false;
 const selector='[title],[data-mx-tip]';
 function hide(){if(tip)tip.hidden=true;anchor=null;watch.disconnect()}
 function collect(el){const raw=el.getAttribute('title');if(raw!==null){el.dataset.mxTip=raw;el.removeAttribute('title')}return el.dataset.mxTip||''}
 const watch=new MutationObserver(()=>{if(!anchor||!anchor.isConnected)return hide();render(anchor)});
 function render(el){
  const value=lines(collect(el));if(!value.length)return hide();
  if(!tip){tip=document.createElement('div');tip.id='fieldTip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip)}
  if(tip.dataset.text!==value.join('\n')){tip.dataset.text=value.join('\n');tip.textContent='';const head=document.createElement('strong');head.textContent=value[0];tip.append(head);for(const line of value.slice(1)){const row=document.createElement('div');row.textContent=line;tip.append(row)}}
  tip.hidden=false;const box=el.getBoundingClientRect(),px=keyboard?box.left:x,py=keyboard?box.bottom:y;
  tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,px+13))+'px';
  tip.style.top=Math.max(6,Math.min(innerHeight-tip.offsetHeight-6,py+tip.offsetHeight+20>innerHeight?py-tip.offsetHeight-10:py+13))+'px';
 }
 function select(el){if(!el||el.tagName==='IFRAME'||el.closest('#fieldTip'))return hide();if(el!==anchor){watch.disconnect();anchor=el;watch.observe(el,{attributes:true,attributeFilter:['title']})}render(el)}
 document.addEventListener('pointermove',e=>{keyboard=false;x=e.clientX;y=e.clientY;if(e.buttons)return hide();select(e.target.closest?.(selector))},true);
 document.addEventListener('focusin',e=>{if(!e.target.matches?.(':focus-visible'))return;keyboard=true;select(e.target.closest?.(selector))},true)
 for(const event of ['maxxia-modechange','pointerdown','dragstart','scroll','focusout'])document.addEventListener(event,hide,true)
 document.addEventListener('pointerleave',hide);window.addEventListener('blur',hide);window.addEventListener('resize',hide);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()},true);
 return Object.freeze({flatten,lines,hide})
})();globalThis.MaxxiaTip=MaxxiaTip;

const utOriginalWorkshop=hotkeys.F2;hotkeys.F2=()=>UT.configureAimed();hotkeys.F3=()=>UT.rotate();
