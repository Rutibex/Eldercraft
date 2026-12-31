// Only purchases in the current 24-hour period occupy save space.
const NexusMarket=(()=>{
 const stalls=[
 ['Tovan','Weapons & arrows'],['Brynn','Armour & shields'],['Lys','Clothing'],['Orla','Jewellery & wands'],
 ['Venn','Alchemy equipment'],['Iona','Potions & recipes'],['Nera','Heartlands to Rustlands'],['Rusk','Ironspine to Marches'],
 ['Sile','Pale Crown to Aether'],['Kell','Common monster parts'],['Yara','Rare monster parts'],['Pell','Books & maps'],
 ['Jory','Furniture & containers'],['Ada','Estates, mounts & credit'],['Meret','Relics & curios'],['Cael','Enchanted goods']
 ].map(([name,trade],i)=>({i,name,trade,x:1504.5+(i<8?-1:1)*(i%8<4?7:15),z:1198.5+6*(i%4)}))
 const banker={i:16,name:'Silas',trade:'Banker',x:1500.5,z:1201.5}
 const people=stalls.concat(banker)
 const check=(v,m)=>{if(!v)throw Error(m)}
 const inside=()=>!!s&&Meridian.area()===3
 function near(){return inside()&&people.find(a=>Math.hypot(s.x-a.x,s.y-a.z)<2.7&&Math.abs(s.feet-10)<2)}
 function draw(add){
  if(inside())for(const a of people)add('villager'+(a.i===16?12:a.i)+'_0',a.x,a.z,0,{position:[a.x,10,a.z],size:[1.75,1.8],mode:'billboard',human:{id:'market:'+a.i,height:1.8}})
 }
 function group(t){
  if(t.id.startsWith('MX-UT07C6-'))return 4;
  if(t.id.startsWith('MX-UT07C3-')){const p=MaxxiaAgriculture.PROFILE_BY_SEED[t.id],m=p?.produce.match(/^AL-F(\d+)/);return m?6+Math.floor((+m[1]-1)/4):6}
  if(t.id.startsWith('MX-UT07C5-')){const d=MaxxiaHusbandry.DEEDS[t.id],p=d&&MaxxiaHusbandry.BY_KEY[d.species];return p?.province?8:6;}
  if(t.id.startsWith('MX-UT07C4-'))return 8;
  if(t.id.startsWith('MX-UT07C2-'))return 6;
  if(t.artifact)return 14
  if(t.transport)return 13
  if(t.id.startsWith('AL-F'))return 6+Math.floor((Number(t.id.slice(4,6))-1)/4)
  if(t.id.startsWith('AL-B'))return t.id.endsWith('-1')?9:10
  return ({weapon:0,ammunition:0,armor:1,shield:1,clothing:2,accessory:3,wand:3,apparatus:4,potion:5,drug:5,recipe:5,consumable:5,reagent:5,book:11,spellbook:11,scroll:11,map:11,furniture:12,container:12})[t.family]??14
 }
 function batch(harm){
  const ingredients=harm?['AL-F10-07','AL-F10-08']:['AL-F11-01','AL-F11-02']
  const rows=AL01.shared(ingredients).filter(r=>AL01.effects[r.id].polarity===(harm?'harmful':'beneficial')).map(({id,count})=>{
   const e=AL01.effects[id];return {id,count,power:100,amount:Math.max(1,Math.round(e.base)),seconds:Math.min(190,Math.round(e.seconds))}
  })
  return {ingredients,rows}
 }
 let cache
 function stock(){
  if(cache)return cache
  const list=new Map()
  function add(key,t,label,opts={},i=group(t),price=null,ench=null){
   const unique=!!t.artifact||!!t.transport&&t.transport.kind!=='credit'
   const limit=unique?1:t.family==='reagent'?24:t.family==='ammunition'?100:ench?2:6
   try{if(price===null)price=MI.price(CAT,MaxxiaItemCore.makeInstance(CAT,t.id,'uid:preview',{...opts,owner:'player'}),true,0)}catch(e){throw Error(key+' '+e.message)}
   check(Number.isFinite(price)&&!list.has(key),'Invalid listing '+key)
   list.set(key,{key,t,label,opts,i,price:Math.max(1,Math.ceil(price)),limit,unique,ench})
  }
  for(const t of Object.values(CAT.templates)){
   if(t.tags?.includes('fieldStock')||t.tags?.includes('aetherCapsule'))continue;
   let opts={},label=t.displayName,cost=null
   const id=t.id
   if(MaxxiaAgriculture.PROFILE_BY_SEED[id]?.exotic||MaxxiaHusbandry.FERTILE_EGGS[id])continue;
   if(t.religion?.worldOnly||t.religion?.bound){opts={metadata:{marketStudy:true}};label+=' · Study copy (no quest progress)'}
   if(t.artifact)opts={identified:true,metadata:{legend17:{charges:t.artifact.cap,until:0,target:null}}}
   if(t.transport)cost=t.baseValue
   if(t.transport?.kind==='credit'){label+=' · 100 gold';cost=101}
   if(id===AL03.bottle||id===AL03.extract){
    opts={metadata:batch(id===AL03.extract)}
    label+=' · '+opts.metadata.rows.map(r=>AL01.effects[r.id].name).join(' + ')
   }
   if(id==='MX-I278')label+=' · '+CAT.templates['MX-P00'].displayName
   if(AL01.ingredients[id]?.province)label+=' · '+AL01.ingredients[id].province
   const mat=mi05DefaultMaterial(CAT,t)
   if(mat)label+=' · '+(CAT.materials[mat].name||CAT.materials[mat].displayName||mat)
   add(id,t,label,opts,group(t),cost)
   if(id==='MX-I278')for(const p of MI12Potions)if(p.id!=='MX-P00')add('formula-'+p.id,t,'Recipe · '+CAT.templates[p.id].displayName,{metadata:{recipeId:p.id}})
  }
  for(const v of Object.values(CAT.variants)){
   const t=CAT.templates[v.templateId]
   if(!t||v.availability!=='active'||!v.materialId||mi05DefaultMaterial(CAT,t)===v.materialId)continue
   const mat=CAT.materials[v.materialId]
   add(v.id,t,t.displayName+' · '+(mat.name||mat.displayName||v.materialId),{materialId:v.materialId,variantId:v.id})
  }
  for(const d of MI15Patterns){
   const eligible=t=>mi15Eligible(CAT,{templateId:t.id,materialId:mi05DefaultMaterial(CAT,t)},d)
   const base=CAT.templates[d.base]
   const t=eligible(base)?base:Object.values(CAT.templates).find(eligible)||base
   const v=Object.values(CAT.variants).find(v=>v.templateId===t.id&&v.availability==='active'&&mi15Eligible(CAT,{templateId:t.id,materialId:v.materialId},d))
   add('magic-'+d.id,t,d.displayName.replace('{item}',t.displayName),{materialId:v?.materialId,variantId:v?.id,affixes:[d.id],identified:true,metadata:{enchant15:{charges:d.maxCharges}}},15)
  }
  for(const r of Armory.library())add('rune-'+r.id,CAT.templates[r.base],r.title+' · '+r.type+(r.quantity>1?' ×'+r.quantity:'')+' · '+r.school,{},15,r.price,r)
  cache=list
  return list
 }
 const day=()=>Math.floor(s.hours/24)
 function valid(v){
  return v===undefined||!!v&&Object.keys(v).every(k=>['day','sold','tills'].includes(k))&&
   (v.tills===undefined||!!v.tills&&typeof v.tills==='object'&&!Array.isArray(v.tills)&&Object.entries(v.tills).every(([k,n])=>stalls[k]?.i===Number(k)&&Number.isSafeInteger(n)&&n>=0))&&Number.isSafeInteger(v.day)&&v.day>=0&&!!v.sold&&typeof v.sold==='object'&&!Array.isArray(v.sold)&&Object.entries(v.sold).every(([k,n])=>Number.isInteger(n)&&n>0&&n<=stock().get(k)?.limit)
 }
 function left(st,r){
  if(r.t.artifact&&st.legend17?.claimed[r.t.id]||r.unique&&r.t.transport&&mi20Find(st,r.t.id))return 0
  return r.limit-(st.nexusMarket?.day===day()?st.nexusMarket.sold[r.key]||0:0)
 }
 function title(st,t){
  function run(cmd){
   const res=MI.transact(CAT,st,{...cmd,expectedRevision:st.revision})
   check(res.ok,res.error);st=res.state
  }
  if(!st.transport20?.stocked)run({type:'mi20Stock'})
  const uid=st.inventories.shop.instanceIds.find(k=>st.instances[k].templateId===t.id)
  run({type:'mi20Purchase',uid,method:'cash',amount:t.baseValue})
  return st
 }
 function issue(st,r,n){
  const t=r.t
  if(t.transport&&r.unique)return title(st,t)
  st.gold-=r.price*n
  if(r.ench)return st
  if(r.opts.affixes)mi15State(st)
  for(let j=0;j<n;j++){
   const opts=MI.clone(r.opts)
   if(t.transport)opts.metadata={credit20:100}
   const uid=MaxxiaItemCore.issue(CAT,st,'bag',t.id,{...opts,owner:'player'})
   if(t.transport){
    const l=mi20Ledger(st)
    if(!st.inventories.assets20)MaxxiaItemCore.addInventory(st,'assets20','assets20',null,'player')
    l.credits[uid]=100;l.fees++
   }
   if(t.artifact)mi17State(st).claimed[t.id]=uid
  }
  st.inventories.bag.revision++
  return st
 }
 function purchase(key,n,rev,date){
  const old=s.inventoryState,r=stock().get(key)
  check(r&&inside(),'Visit the Nexus.')
  check(old.revision===rev&&date===day(),'Refresh the quote.')
  check(Number.isInteger(n)&&n>0&&n<=left(old,r),'Stock unavailable.')
  check(old.gold>=n*r.price,'Not enough gold.')
  let st=issue(MI.clone(old),r,n)
  if(st.nexusMarket?.day!==date)st.nexusMarket={day:date,sold:{}}
  const sold=st.nexusMarket.sold;sold[key]=(sold[key]||0)+n
  MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),old);st.revision++
  MI.validate(CAT,st)
  const start=s.en01.bindings.length
  try{
   s.inventoryState=st
   if(r.ench)Armory.issue(Array(n).fill(r.ench))
   st=s.inventoryState
   check(MN.fits(st,s.mx?.stock??{}),'Make room in your pack.')
   EN.validate(s)
   spatialInvalidateInventory()
  }catch(e){s.inventoryState=old;s.en01.bindings.length=start;EN.invalidate();throw e}
 }
 function loan(){
  check(dpDev(),'Developer mode required.');check(inside(),'Visit the Meridian banker.')
  const st=MI.clone(s.inventoryState)
  st.gold+=50000
  st.revision++
  MI.validate(CAT,st)
  s.inventoryState=st
  updateHUD()
 }
 function bank(message=''){
  windowUI('banker','Silas · Meridian Bank',()=>'<p>“Another loan? Certainly. The Imperial Treasury has waived the interest. And the principal.”</p>'+
   '<p>Your gold　<strong>'+s.gold.toLocaleString('en-US')+'</strong></p><p>'+esc(message||'No repayment. Ask as often as you like.')+'</p><div class="row">'+
   button('Take 50,000 gold',()=>{loan();cue('confirm');bank('50,000 gold added to your purse.')})+button('Market',()=>open())+exitButton(play)+'</div>')
 }
 function open(i=-1,q=''){
  if(!inside()){note('Press Home to return to the Nexus.');return}
  if(i===16)return bank()
  if(stalls[i])return barter(stalls[i],q)
  const term=q.trim().toLowerCase(),items=[...stock().values()]
  windowUI('nexusMarket','Meridian Market',()=>{
   const search=()=>open(-1,$('marketTerm').value.trim())
   const matches=stalls.map(a=>{
    const query=term&&a.name.toLowerCase().includes(term)?'':q
    const rows=items.filter(r=>r.i===a.i&&find(r,query.trim().toLowerCase()))
    if(!rows.length)return ''
    return button(esc(a.name+' · '+a.trade+' ('+rows.length+')'+(term?' — '+rows[0].label:'')),()=>open(a.i,query))
   }).join('')
   return '<div class="row">'+exitButton(play)+button('Silas · Banker',()=>open(16))+'<strong>'+s.gold+' gold</strong></div>'+
    '<p>Choose a merchant to barter. Stock and purses refresh at midnight.</p><div class="row"><input id="marketTerm" placeholder="Item, province or ID" maxlength="70" value="'+esc(q)+'">'+button('Find merchant',search)+(term?button('Clear',()=>open()):'')+'</div><div class="marketIndex">'+(matches||'No matching goods.')+'</div>'
  })
  panel.onkeydown=e=>{if(e.target.id==='marketTerm'&&e.key==='Enter'){e.preventDefault();open(-1,e.target.value)}}
 }
 const find=(r,q)=>!q||[r.label,r.key,r.t.id,r.t.family,r.ench?.desc].join(' ').toLowerCase().includes(q)
 const purse=(st,i)=>st.nexusMarket?.day===day()?st.nexusMarket.tills?.[i]??5000:5000
 function sellable(st,x){
  return x&&MI.ids(st,'bag').includes(x.uid)&&!x.stolen&&!Object.values(st.equipment).includes(x.uid)&&
   mi22Tradable(CAT,x)&&!titles?.rows.has(x.uid)&&!s.en01.bindings.some(b=>b.uid===x.uid)&&
   !MI.ids(st,mi18Child(x.uid)).length&&!x.metadata.marketStudy
 }
 const sale=x=>MI.price(CAT,x,false,LVTree.effective(s,'Mercantile'))
 const concession=(cost,credit)=>Math.floor((cost+credit)*Math.max(0,Math.min(.25,(LVTree.effective(s,'Mercantile')+Traits.bonus('Personality')+50)/600)))
 function quote(i,buy,sell){
  const st=s.inventoryState
  let cost=0,credit=0
  for(const [key,n] of buy){
   const r=stock().get(key)
   check(r&&r.i===i&&Number.isInteger(n)&&n>0&&n<=left(st,r),'That lot is unavailable.')
   cost+=r.price*n
  }
  for(const [uid,n] of sell){
   const x=st.instances[uid]
   check(sellable(st,x)&&Number.isInteger(n)&&n>0&&n<=x.quantity,'Remove equipped items first. Protected goods cannot be sold.')
   credit+=sale(x)*n
  }
  return {cost,credit,net:cost-credit}
 }
 // Debit only after each sale, purchase and enchantment validates as a single offer.
 function offer(i,buy,sell,adjust,rev,date){
  const old=s.inventoryState
  check(inside()&&stalls[i]&&old.revision===rev&&day()===date,'The offer expired. Reopen the stall.')
  check(buy.size+sell.size>0,'Select goods first.')
  const {cost,credit,net}=quote(i,buy,sell),due=net+adjust,till=purse(old,i)
  const limit=concession(cost,credit)
  check(Number.isSafeInteger(adjust)&&adjust>=-limit,'Offer refused. Try a smaller discount.')
  check(due<=old.gold&&-due<=till,'Insufficient gold for this offer.')
  const start=s.en01.bindings.length
  const moves=[]
  try{
   let st=MI.clone(old)
   for(const [uid,n] of sell){
    const cmd={type:'sell',uid,quantity:n,from:'bag',to:'shop',skill:LVTree.effective(s,'Mercantile'),expectedRevision:st.revision}
    const result=MI.transact(CAT,st,cmd)
    check(result.ok,result.error)
    moves.push([st,result.state,cmd,result]);st=result.state
   }
   st.gold-=adjust
   s.inventoryState=st
   for(const [key,n] of buy)purchase(key,n,s.inventoryState.revision,date)
   st=s.inventoryState
   check(st.gold===old.gold-due,'Price changed.')
   if(st.nexusMarket?.day!==date)st.nexusMarket={day:date,sold:{}}
   ;(st.nexusMarket.tills??={})[i]=till+due
   MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),old);MI.validate(CAT,st);EN.validate(s)
  }catch(e){
   s.inventoryState=old;s.en01.bindings.length=start;EN.invalidate();spatialInvalidateInventory();throw e
  }
  for(const move of moves)itemPoses.transfer(...move)
  cancelArsenal(false);spatialInvalidateInventory();updateHUD()
  return due
 }
 // The imperial counter uses the same item transactions and barter panel,
 // with a separate daily till and stock ledger for each shopkeeper.
 function counter(a,d,live){
  const civic=globalThis.MaxxiaRadiant?.merchant(a),rows=new Map(),factor=Math.max(.88,1.24-d*.0025-LVTree.effective(s,'Mercantile')*.001)
  const alchemist=a.service==='alchemy'||/alchemist|apothecary|herbalist/i.test(a.role||'');
  const goods=new Set([...a.kit.goods,...Object.keys(civic?.row.stock??{}),...(alchemist?AL02.tools.filter(t=>t.tier<=3).map(t=>t.id):[])]);
  for(const id of goods){
   const t=CAT.templates[id]
   if(!t||t.artifact||t.transport)continue
   const price=MI.price(CAT,iwThing(id),true,0)
   rows.set(id,{t,key:id,label:t.displayName,opts:{},limit:6,price:Math.max(1,Math.ceil(price*factor*(civic?(civic.row.stock[id]??0)<3?1.3:1:1)))})
  }
  const ledger=()=>civic?{date:day(),till:civic.row.gold,sold:{}}:s.voices.people[a.id].shop?.date===day()?s.voices.people[a.id].shop:{date:day(),till:300,sold:{}}
  const left=(_,r)=>civic?civic.row.stock[r.key]??0:r.limit-(ledger().sold[r.key]||0)
  const price=x=>Math.floor(sale(x)*(.65+d*.003))
  function quote(_,buy,sell){
   let cost=0,credit=0
   for(const [id,n] of buy){
    const r=rows.get(id)
    check(r&&Number.isInteger(n)&&n>0&&n<=left(null,r),'Stock changed.')
    cost+=r.price*n
   }
   for(const [uid,n] of sell){
    const st=s.inventoryState,x=st.instances[uid]
    check(sellable(st,x)&&Number.isInteger(n)&&n>0&&n<=x.quantity&&price(x)>0,'Select tradeable goods.')
    credit+=price(x)*n
   }
   return {cost,credit,net:cost-credit}
  }
  function offer(i,buy,sell,adjust,rev,date){
   const old=s.inventoryState
   check(live()&&old.revision===rev&&date===day()&&buy.size+sell.size,'Return to the merchant.')
   const {cost,credit,net}=quote(i,buy,sell),due=net+adjust,next=MI.clone(ledger())
   check(Number.isSafeInteger(adjust)&&adjust>=-concession(cost,credit),'That offer is too low.')
   check(due<=old.gold&&-due<=next.till,'Insufficient gold.')
   let st=MI.clone(old)
   const moves=[]
   for(const [uid,n] of sell){
    const cmd={type:'sell',uid,quantity:n,from:'bag',to:'shop',skill:LVTree.effective(s,'Mercantile'),expectedRevision:st.revision}
    const result=MI.transact(CAT,st,cmd)
    check(result.ok,result.error)
    moves.push([st,result.state,cmd,result]);st=result.state
   }
   for(const [id,n] of buy){
    if(!civic?.row.materialized)issue(st,rows.get(id),n)
    next.sold[id]=(next.sold[id]||0)+n
   }
   const commitCivic=civic?MaxxiaRadiant.tradeCommit(civic,buy,due,st):null;check(!civic||commitCivic,'Civic inventory changed.');next.till+=due;st.gold=old.gold-due;st.revision++
   check(MN.fits(st,s.mx?.stock??{}),'Make room in your pack.')
   MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),old);MI.validate(CAT,st)
   try{s.inventoryState=st;EN.validate(s)}catch(e){s.inventoryState=old;throw e}
   for(const move of moves)itemPoses.transfer(...move)
   if(civic)commitCivic();else s.voices.people[a.id].shop=next;mark('Mercantile');cancelArsenal(false);spatialInvalidateInventory();updateHUD();checkpoint()
   return due
  }
  return {rows,left,quote,offer,sale:price,purse:()=>ledger().till}
 }
 function local(a,d,live){
  if(live())barter({name:a.name,trade:a.role},'',counter(a,d,live))
 }
 function barter(v,term,shop=null){
  const deal=shop||{purse,quote,offer,sale,left}
  const buy=new Map(),sell=new Map(),tabs=['All','All'],queries=['',term],scroll=[0,0]
  let qty=1,adjust=0,rev=s.inventoryState.revision,date=day(),message=''
  const rows=shop?[...shop.rows.values()]:[...stock().values()].filter(r=>r.i===v.i).sort((a,b)=>a.label.localeCompare(b.label))
  const goods=rows.map(r=>{
   const x=MaxxiaItemCore.makeInstance(CAT,r.t.id,'uid:preview',{...r.opts,...(r.t.transport?.kind==='credit'?{metadata:{credit20:100}}:{})})
   const d=materialStats(x)
   const desc=[r.label,'Weight  '+(d.weightGrams/1000)+' kg','Price  '+r.price+' gold',
    d.damageMax?'Damage  '+d.damageMin+'–'+d.damageMax:'',d.armor?'Armour  '+d.armor:'',
    r.ench?.desc,r.t.artifact?'Purchasing claims this unique relic.':'',r.t.transport?.kind==='shiptitle'?'Requires a Small Ship.':'',
    r.t.family==='apparatus'?materialDescription(x):'',
    r.t.family==='reagent'?AL01.visible(s,r.t.id).map(e=>e?.name||'???').join(' · '):'',
    r.opts.affixes?CAT.effects[r.opts.affixes[0]].description:'',dpDev()?r.t.id:''].filter(Boolean).join('\n')
   return {r,x,desc,group:r.ench||r.opts.affixes?'Magic':Field.group(x)}
  })
  function reset(){buy.clear();sell.clear();adjust=0;message='';rev=s.inventoryState.revision;date=day()}
  function complete(){
   try{
    const due=deal.offer(v.i,buy,sell,adjust,rev,date)
    reset();message='Trade complete · '+Math.abs(due)+(due<0?' received':' paid')
    cue('confirm')
   }catch(e){message=e.message}
   render()
  }
  function render(){
   const st=s.inventoryState,merchant=deal.purse(st,v.i)
   if(st.revision!==rev||date!==day()){reset();message='Stock refreshed. Please select again.'}
   const {net,cost,credit}=deal.quote(v.i,buy,sell),due=net+adjust
   const lotCount=buy.size+sell.size
   function grid(side){
    const items=side?goods:MI.ids(st,'bag').map(k=>{
     const x=st.instances[k]
     return {x,desc:Meridian.tip(x)+'\n'+(sellable(st,x)?'Sell  '+deal.sale(x)+' gold':'Unavailable for sale'),group:Field.group(x)}
    })
    const basket=side?buy:sell
    const cards=items.map(({x,r,desc,group})=>{
     const key=side?r.key:x.uid,n=side?deal.left(st,r):x.quantity,selected=basket.get(key)
     const locked=!n||!side&&(!sellable(st,x)||shop&&!deal.sale(x)),wear=!side&&Object.values(st.equipment).includes(key)
     const icon=materialIcon(x),label=side?r.label:materialName(x)
     return '<button type="button" data-key="'+esc(key)+'" data-filter="'+esc(group)+'" data-search="'+esc((label+' '+x.templateId+' '+key+' '+(r?.ench?.desc||'')+' '+CAT.templates[x.templateId].family).toLowerCase())+'" data-info="'+esc(desc)+'" aria-label="'+esc(label)+'" aria-pressed="'+!!selected+'" class="'+(selected?'pending':wear?'equipped':locked?'locked':'')+'">'+uiImage(icon)+'<small>'+(selected?'✓ '+selected:n===1?'':n)+'</small></button>'
    }).join('')
    return '<div class="fgridbox" data-barter="'+side+'"><div class="ftabs">'+Field.tabs.concat('Kit').map(t=>button(t,()=>{tabs[side]=t;scroll[side]=0;render()},tabs[side]===t)).join('')+
     '<input type="search" placeholder="Search" aria-label="Search '+(side?'merchant':'pack')+'" maxlength="80" value="'+esc(queries[side])+'"></div><div class="fgrid">'+cards+'</div></div>'
   }
   const adjustBy=n=>{adjust+=n;message='';render()}
   windowUI('barter','Barter',()=>'<section class="fwin fself"><header><span>'+esc(s.name)+'　·　'+(invWeight('bag')/1000).toFixed(1)+' / '+st.inventories.bag.capacity/1000+' kg</span></header><div class="fpack"><div data-figure>'+paperDoll(render)+'</div>'+grid(0)+'</div></section>'+
    '<section class="fwin fother fshop"><header><span>'+esc(v.name+' · '+v.trade)+'</span></header>'+grid(1)+
    '<footer><div class="mBalance"><span>'+(due<0?'Total sold':'Total cost')+'　'+Math.abs(due)+'</span><span>Your gold　'+st.gold+'</span>'+
    '<div>'+button('−',()=>adjustBy(net<0?1:-1),!lotCount)+button('+',()=>adjustBy(net<0?-1:1),!lotCount)+button(net<0?'Max Sale':'Best price',()=>{adjust=Math.max(-merchant-net,-concession(cost,credit));render()},!lotCount)+'</div><span>Seller gold　'+merchant+'</span></div>'+
    '<div class="mActions"><label>Qty <input id="marketQty" type="number" min="1" max="100" value="'+qty+'"></label>'+
    button('Reset',()=>{reset();render()})+button('Offer',complete,!lotCount)+button('Cancel',play)+(shop?'':button('Directory',()=>open(),!!lotCount))+'</div>'+
    '<div class="mStatus" role="status">'+esc(message||'Click to trade · Click again to undo · Shift takes all')+'</div></footer></section><aside id="marketHint" hidden></aside>')
   const hint=panel.querySelector('#marketHint')
   panel.querySelectorAll('[data-barter]').forEach(box=>{
    const side=Number(box.dataset.barter),basket=side?buy:sell,grid=box.querySelector('.fgrid'),input=box.querySelector('input')
    function filter(){
     queries[side]=input.value
     const q=input.value.trim().toLowerCase()
     for(const el of grid.children)el.hidden=!(tabs[side]==='All'||el.dataset.filter===tabs[side])||!el.dataset.search.includes(q)
     hint.hidden=true
    }
    input.oninput=filter;filter();grid.scrollTop=scroll[side]
    grid.onscroll=()=>{scroll[side]=grid.scrollTop;hint.hidden=true}
    grid.onclick=e=>{
     const el=e.target.closest('[data-key]');if(!el)return
     const k=el.dataset.key
     if(el.classList.contains('locked')||el.classList.contains('equipped'))message=side?'Unavailable until restocked or released.':'Remove worn items first. Protected goods cannot be sold.'
     else{
      const max=side?deal.left(st,(shop?.rows||stock()).get(k)):st.instances[k].quantity
      if(basket.has(k))basket.delete(k)
      else basket.set(k,e.shiftKey?max:Math.min(qty,max))
      adjust=0;message=''
     }
     render()
    }
    grid.onpointermove=e=>{
     const el=e.target.closest('[data-key]')
     if(!el){hint.hidden=true;return}
     hint.textContent=el.dataset.info;hint.hidden=false
     hint.style.left=Math.max(4,Math.min(innerWidth-hint.offsetWidth-6,e.clientX+15))+'px'
     hint.style.top=Math.max(4,Math.min(innerHeight-hint.offsetHeight-6,e.clientY+16))+'px'
    }
    grid.onpointerleave=()=>{hint.hidden=true}
   })
   $('marketQty').oninput=e=>{qty=Math.max(1,Math.min(100,Math.floor(Number(e.target.value)||1)))}
   panel.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();play()}}
  }
  render()
 }
 return {counter,local,stock,near,draw,valid,purchase,left,stalls,day,people,loan,offer,open,purse}
})()
