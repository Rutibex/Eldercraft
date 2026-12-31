// LO07: same native faction register, Radiant town stock, GQ quest machine,
// physical shrines and plant regrowth ledger. No normal Options shortcuts.
const LivingOrders=(()=>{
 const L=globalThis.LivingOrdersKernel,ref=id=>String(id).replace(/^iw:/,''),hour=()=>Math.floor(MaxxiaSolarClock.time(s)),day=()=>Math.floor(hour()/24);
 let owner=null,field=new Map(),nextField=0,clock=0,cachedGraph=null,siteCache=[],siteByKey=new Map();
 const state=()=>{const v=s.lo??=L.newState();v.freight??={};return v;};
 const key=(k)=>'lo.site:'+k.replace(',','.');
 function sync(){if(owner!==s){owner=s;field.clear();clock=nextField=0;}const g=globalThis.iw07Network;if(g!==cachedGraph){cachedGraph=g;siteCache=[];siteByKey=new Map();for(const t of Radiant.temples()){siteCache.push(t);siteByKey.set(t.id,t);}}}
 function belief(id,p=null){sync();const k=ref(id),c=globalThis.iw07Network?.census,person=p??c?.people[k],d=Radiant.describe(k);if(!person)return null;const old=person.loProfile??L.profile(k,person,c?.sites[person.home]?.province??MaxxiaEngine.imperialInfo(s.x,s.y)?.province);return {...old,guild:person.faction??old.guild,faiths:d?.faiths??old.faiths,emperor:d?.emperor??old.emperor,rank:d?.guildRank??old.rank};}
 function beliefText(a){const b=belief(a.id,a);if(!b)return 'I keep my counsel.';return (b.faiths.length?'I honor '+b.faiths.map(k=>L.BY_ID[k]?.name).filter(Boolean).join(', ')+'.':'I do not follow a temple.')+(b.faiths.includes('malichai-cult')?' I invoke '+L.EMPERORS[b.emperor-1].name+' in particular.':'')+(b.guild&&b.guild!=='Unaffiliated'?' My occupational affiliation is '+b.guild+' ('+(MaxxiaData.GFFactions.find(f=>f.name===b.guild)?.ranks[b.rank]??'member')+').':'');}
 function record(type,faction,detail){const v=state();v.events.push({hour:hour(),type,faction,detail});if(v.events.length>256)v.events.shift();}
 function fallback(f,id){const name=f+':'+ref(id),t=state().treasuries;return t[name]??={gold:100,stock:Object.fromEntries(L.supplies(f).filter(id=>CAT.templates[id]).map((id,i)=>[id,2+i%2]))};}
 function context(giver,f=null){const id=ref(giver.id??giver),order=f??GF.forName(giver.faction),real=Radiant.address(id);return real?{...real,faction:order}:order?{faction:order,row:fallback(order,id),fallback:true,id}:null;}
 function transact(ctx,fn){
  if(!ctx)return false;if(!ctx.fallback)return Radiant.transaction(ctx,fn);
  const old=s.inventoryState,st=MI.clone(old),next=MI.clone(ctx.row);try{if(fn(next,st)===false)return false;st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);if(!MN.fits(st,s.mx?.stock??{},s.mn?.parts??{},old)&&MI.weight(CAT,st,'bag')>MI.weight(CAT,old,'bag'))return false;s.inventoryState=st;Object.assign(ctx.row,next);spatialInvalidateInventory();EN.invalidate();updateHUD();return true;}catch(e){console.warn('Temple transaction:',e.message);return false;}
 }
 function spend(st,n){if(st.gold<n)return false;st.gold-=n;return true;}
 function take(st,template,n,uid=null,stolen=false){
  const list=st.inventories.bag.instanceIds.map(k=>st.instances[k]).filter(x=>x.templateId===template&&(!uid||x.uid===uid)&&!!x.stolen===stolen&&!x.boundQuestId&&!Object.values(st.equipment).includes(x.uid)&&!x.affixes?.length&&!x.metadata?.gq);
  if(list.reduce((a,x)=>a+x.quantity,0)<n)return false;
  for(const x of list){const k=Math.min(n,x.quantity);n-=k;x.quantity-=k;if(!x.quantity){delete st.instances[x.uid];st.inventories.bag.instanceIds=st.inventories.bag.instanceIds.filter(k=>k!==x.uid)}if(!n)break;}return true;
 }
 function addStock(row,id,n){const total=Object.values(row.stock).reduce((a,b)=>a+b,0);if(!CAT.templates[id]||total+n>480||(row.stock[id]??0)+n>128)return false;row.stock[id]=(row.stock[id]??0)+n;return true;}
 const supplyPay=id=>Math.max(28,Math.ceil((CAT.templates[id]?.baseValue??8)*2.5));
 function shortage(giver,f){const ctx=context(giver,f);if(!ctx||ctx.row.gold<28)return null;
  const items=L.supplies(f).filter(id=>CAT.templates[id]&&(ctx.row.stock[id]??0)<=5&&ctx.row.gold>=supplyPay(id)).sort((a,b)=>(ctx.row.stock[a]??0)-(ctx.row.stock[b]??0)||a.localeCompare(b));return items[0]?{ctx,item:items[0]}:null;
 }
 function shrineSite(giver,f){sync();const ctx=context(giver,f),origin=giver.position??MaxxiaEngine.position().feet,here=ctx?.q?.id;
  const rows=siteCache.filter(q=>q.id!==here&&q.altar&&q.faith===f);if(!rows.length)rows.push(...siteCache.filter(q=>q.id!==here&&q.altar&&(L.BY_ID[q.faith]?.kind===L.BY_ID[f]?.kind||q.faith==='communion')));
  return rows.sort((a,b)=>Math.hypot(a.point[0]-origin[0],a.point[2]-origin[2])-Math.hypot(b.point[0]-origin[0],b.point[2]-origin[2]))[0]??(here?siteByKey.get(here):null);
 }
 function pickCitizen(giver,kind,used=new Set()){
  const ctx=context(giver,GF.forName(giver.faction)),node=ctx?.d?.id;if(!node)return null;const p=giver.position??MaxxiaEngine.position().feet;
  const rows=Radiant.candidatesFor(node).filter(r=>r.id!==ref(giver.id)&&r.a&&!r.a.dead&&!GQ.overlay(r.id)&&!used.has('iw:'+r.id)&&r.position&&r.p.faction!==giver.faction);
  if(kind==='healing')return rows.filter(r=>r.a.health<85).sort((a,b)=>a.a.health-b.a.health)[0]??null;
  if(kind==='witness'){
   const e=ctx.t.events.slice().reverse().find(r=>['theft','caught','assault','investigation','death','argument'].includes(r.kind));
   if(!e)return null;return rows.find(r=>r.id===e.id)??rows.find(r=>r.site===e.target)??null;
  }
  return rows.filter(r=>r.p.role!=='Guard'&&!r.p.authored).sort((a,b)=>Math.hypot(...a.position.map((x,i)=>x-p[i]))-Math.hypot(...b.position.map((x,i)=>x-p[i])))[0]??null;
 }
 function warehouse(giver,used=new Set()){
  const ctx=context(giver,GF.forName(giver.faction));if(!ctx?.d)return null;
  const choices=ctx.d.sites.filter(q=>q.chest&&q.id!==ctx.q.id&&!s.flags['estate_'+q.id.replace(',','_')]&&!used.has('warehouse:'+q.id.replace(',','.'))).map(q=>({q,row:ctx.t.sites[q.id]})).filter(x=>x.row);
  for(const {q,row} of choices.sort((a,b)=>Math.hypot(a.q.x-ctx.q.x,a.q.z-ctx.q.z)-Math.hypot(b.q.x-ctx.q.x,b.q.z-ctx.q.z))){
   const item=Object.keys(row.stock).find(id=>row.stock[id]>0&&CAT.templates[id]&&CAT.templates[id].baseValue>0&&!CAT.templates[id].artifact&&!CAT.templates[id].transport&&!CAT.templates[id].boundQuestId);
   if(item)return {q,item};
  }return null;
 }
 const convoyId=c=>'lo.convoy.'+L.hash([c.from,c.to,c.source,c.destination,c.item,c.due].join('|'));
 function freight(giver,mode,used=new Set()){
  const ctx=context(giver,GF.forName(giver.faction)),node=ctx?.d?.id;if(!node)return null;
  const q=(s.radiant?.convoys??[]).find(c=>(mode==='escort'?c.to===node||c.from===node:c.from===node)&&!state().freight[convoyId(c)]&&!used.has(convoyId(c)));
  if(!q)return null;const src=Radiant.siteContext(q.source),dst=Radiant.siteContext(q.destination);return src&&dst?{c:q,id:convoyId(q),src,dst}:null;
 }
 function eligible(t,c){
  const f=t.faction,g=c.giver;if(!t.loKind)return true;
  if(t.loKind==='shortage')return !!shortage(g,f);
  if(t.loKind==='pilgrimage')return !!shrineSite(g,f);
  if(t.loKind==='warehouse')return !!warehouse(g);
  if(['assassin','healing','witness'].includes(t.loKind))return !!pickCitizen(g,t.loKind);
  if(t.loKind==='escort-freight'||t.loKind==='raid-freight')return !!freight(g,t.loKind==='escort-freight'?'escort':'raid');
  return false;
 }
 function bind(name,d,c){
  const t=c.template,f=t.faction,g=c.giver;
  if(d.selector==='loMaterial'){const r=shortage(g,f);return r&&{kind:'item',id:r.item,name:CAT.templates[r.item].displayName};}
  if(d.selector==='loPilgrimage'){const q=shrineSite(g,f);return q&&{kind:'place',id:key(q.id),name:q.name,position:q.altar.map((x,i)=>x+(i===1?0:.5)),siteKey:q.id,faith:q.faith};}
  if(d.selector==='loCitizen'){const q=pickCitizen(g,d.mode,c.used);return q&&{kind:'person',id:'iw:'+q.id,name:q.p.name,position:q.position,role:q.p.role,faction:q.p.faction};}
  if(d.selector==='loWarehouse'){const w=warehouse(g,c.used);return w&&{kind:'place',id:'warehouse:'+w.q.id.replace(',','.'),name:w.q.name,position:w.q.chest.map((x,i)=>x+(i===1?0:.5)),siteKey:w.q.id,item:w.item};}
  if(d.selector==='loWarehouseItem'){const item=c.bindings.warehouse?.item;return item&&{kind:'item',id:item,name:CAT.templates[item].displayName};}
  if(d.selector==='loFreightItem'){const item=c.bindings.freight?.item;return item&&{kind:'item',id:item,name:CAT.templates[item].displayName};}
  if(d.selector==='loFreight'){const w=freight(g,d.mode,c.used);if(!w)return null;const q=d.mode==='escort'?w.dst.q:w.src.q;return {kind:'place',id:w.id,name:'Freight: '+CAT.templates[w.c.item].displayName+' to '+w.dst.q.town,position:q.entrance,siteKey:q.id,source:w.c.source,destination:w.c.destination,item:w.c.item,qty:w.c.qty,due:w.c.due};}
  return null;
 }
 function questEffect(a,q){
  const f=q.bindings.giver?.faction&&GF.forName(q.bindings.giver.faction),ctx=context(q.bindings.giver,f);
  if(a.kind==='loReserve'){if(q.flags.loEscrow)return true;const pay=supplyPay(q.bindings.stock.id);const ok=transact(ctx,(row,st)=>{if(row.gold<pay)return false;row.gold-=pay;return true});if(ok)q.flags.loEscrow=pay;return ok;}
  if(a.kind==='loSupply'){
   const amount=q.flags.loEscrow??0;if(!Number.isSafeInteger(amount)||amount<28)return false;
   const ok=transact(ctx,(row,st)=>{if(!take(st,a.template,a.quantity)||!addStock(row,a.template,a.quantity))return false;st.gold+=amount;return true});if(ok){q.flags.loEscrow=0;record('delivery',f,a.template+' ×'+a.quantity);}return ok;
  }
  return null;
 }
 function refund(q){const amount=q.flags.loEscrow??0;if(!amount)return;const f=GF.forName(q.bindings.giver?.faction),ctx=context(q.bindings.giver,f);if(transact(ctx,(row,st)=>{row.gold+=amount;return true}))q.flags.loEscrow=0;}
 function retrofitSupply(t,q,a){
  if(!t?.delivery||t.delivery.mode!=='template'||t.delivery.stolen||!a.template||!a.quantity||!q.bindings.giver?.faction)return null;
  const f=GF.forName(q.bindings.giver.faction),ctx=context(q.bindings.giver,f);if(!ctx||ctx.fallback)return null;
  // Legacy contract still uses its original reward; its actual material goes
  // into the chapter inventory rather than disappearing into a detached ledger.
  return transact(ctx,(row,st)=>take(st,a.template,a.quantity)&&addStock(row,a.template,a.quantity));
 }
 function marker(b){if(!b?.id?.startsWith('iw:'))return null;return RadiationPosition(ref(b.id));}
 function RadiationPosition(id){return Radiant.resident(id)?.position??null;}
 function followFaith(f){const v=state();if(!v.faiths.includes(f.id)){v.faiths.push(f.id);record('devotion',f.id,'Began observing this faith');}else{v.faiths=v.faiths.filter(x=>x!==f.id);record('devotion',f.id,'Ended private devotion');}checkpoint();}
 function prayer(f,ctx,site,offering=1){
  if(!f||!ctx||!Number.isInteger(offering)||offering<0||state().prayers[f.id]===day()){note('This devotion has already been observed today.');return false;}
  const ok=transact(ctx,(row,st)=>{if(!spend(st,offering))return false;row.gold+=offering;return true});if(!ok){note('The offering could not be made.');return false;}
  const v=state();v.prayers[f.id]=day();const rank=GF.get().state.members[f.id]?.status==='active'?GF.get().state.members[f.id].rank:0,amount=8+Math.min(9,rank)+Math.min(4,offering),blessing=f.kind==='emperor'?['health','magicka','fatigue'][(v.emperor-1)%3]:f.blessing;
  if(blessing==='health')s.hp=Math.min(s.maxHP,s.hp+amount);else if(blessing==='magicka')s.sp=Math.min(s.maxSP,s.sp+amount);else s.fatigue=Math.min(12,s.fatigue+4+rank*.4);
  if(v.faiths.includes(f.id)&&offering)GF.adjust(f.id,1,'temple offering');
  record('prayer',f.id,offering+' gold · '+blessing);if(site)GQ.event('interact',{id:key(site),kind:'loPrayer'});updateHUD();checkpoint();note(f.deity+' · '+blessing+' restored.');return true;
 }
 function templeMenu(f,ctx,site=null,live=()=>true){
  const v=state(),again=()=>templeMenu(f,ctx,site,live),can=()=>live()&&state().prayers[f.id]!==day();
  windowUI('loTemple',f.name,()=>'<p><b>'+esc(f.deity)+'</b> · '+esc(f.domain)+'</p><blockquote>'+esc(f.creed)+'</blockquote><p>'+esc(L.festival(f,hour())?'Today is a holy festival.':'Next services are held in the morning.')+' Temple treasury: '+ctx.row.gold+' gold. '+(GF.member(f.id)?'You are an ordained member.':'Private worship does not require ordination.')+'</p>'+
   (f.kind==='emperor'?'<p>Preferred invocation: '+esc(L.EMPERORS[v.emperor-1].name+' · '+L.EMPERORS[v.emperor-1].devotion)+'</p><label>Invoke a Malichai <select id="loEmperor">'+L.EMPERORS.map(e=>'<option value="'+e.number+'" '+(e.number===v.emperor?'selected':'')+'>'+esc(e.name+' · '+e.devotion)+'</option>').join('')+'</select></label> '+button('Keep invocation',()=>{if(!live())return;v.emperor=+$('loEmperor').value;checkpoint();again()}):'')+
   button(v.faiths.includes(f.id)?'Cease personal devotion':'Adopt personal devotion',()=>{if(live()){followFaith(f);again()}})+button('Pray · free',()=>{if(can()){prayer(f,ctx,site,0);again()}},!can())+button('Pray and offer 5 gold',()=>{if(can()){prayer(f,ctx,site,5);again()}},!can()||s.gold<5)+button('Donate 20 gold',()=>{if(live()&&transact(ctx,(row,st)=>{if(!spend(st,20))return false;row.gold+=20;return true})){GF.adjust(f.id,2,'donation');record('donation',f.id,'20 gold');checkpoint();again()}},s.gold<20)+button('Temple chapter directory',()=>Meridian.open('factions'))+button('Close',play));
 }
 function fixtureHint(r){if(r?.kind!=='table'||!iwActive())return '';const q=Radiant.altarAt(r.p)?.q;return q?.faith?L.BY_ID[q.faith].name+'\nE · Prayer and offerings':'';}
 function shrine(r){if(!r||r.kind!=='table'||!iwActive())return false;const ctx=Radiant.altarAt(r.p);if(!ctx?.q.faith)return false;const f=L.BY_ID[ctx.q.faith],live=()=>UT.network().get(r.p)===r&&Math.hypot(...MaxxiaEngine.position().feet.map((x,i)=>x-r.p[i]-.5))<4.5;templeMenu(f,ctx,ctx.q.id,live);return true;}
 function dialogue(a,live,topic,ui){
  const f=GF.forName(a.faction),faith=L.BY_ID[f],belief=beliefText(a);
  if(a.kit&&String(a.id).startsWith('iw:'))topic('Faith and devotion',()=>{if(live())ui.reply('Faith and devotion',belief)});
  if(faith)topic('Worship and offerings',()=>{if(live()){const ctx=context(a,f);if(ctx){const q=ctx.q,near=q?.altar&&Math.hypot(...MaxxiaEngine.position().feet.map((x,i)=>x-q.altar[i]))<6;templeMenu(faith,ctx,near?q.id:null,live);}}});
  const resident=Radiant.resident(ref(a.id));if(resident?.a&&resident.a.health<85)topic('Offer first aid · healing potion',()=>{if(!live())return;const ids=['MX-P02','MX-D-tonic'],item=ids.find(id=>GQ.carried(id,null,false)>0);if(!item){ui.reply('First aid','You need a carried healing potion or tonic.');return;}
   const old=s.inventoryState,st=MI.clone(old);if(!take(st,item,1))return;st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);s.inventoryState=st;Radiant.heal('ra:'+resident.id,35);spatialInvalidateInventory();EN.invalidate();GQ.event('interact',{id:a.id,kind:'loHeal'});checkpoint();ui.reply('First aid','Thank you. I feel considerably better.');});
 }
 function warehouseTake(r,template,uid){if(!uid||!template)return;const ctx=Radiant.chestContext(r.p);if(!ctx)return;const item=s.inventoryState.instances[uid];if(!item?.stolen)return;GQ.event('interact',{id:'warehouse:'+ctx.q.id.replace(',','.'),kind:'loWarehouseTake',template,uid});checkpoint();}
 function notifyFreight(c,status){const id=convoyId(c);const receipts=state().freight;receipts[id]=status;if(Object.keys(receipts).length>4096){const active=new Set(GQ.active().map(q=>q.bindings.freight?.id));const stale=Object.keys(receipts).find(k=>!active.has(k)&&k!==id);if(stale)delete receipts[stale];}if(status==='arrived')GQ.event('arrival',{id});else GQ.event('interact',{id,kind:'loFreightSeized'});record('freight',status,c.item+' ×'+c.qty);}
 function tryFreight(r){if(!r||r.kind!=='storage'||!Interaction.sneaking())return false;const ctx=Radiant.chestContext(r.p);if(!ctx)return false;const contract=GQ.active().find(q=>q.template==='lo.raid-freight.unseen'&&q.bindings.freight?.source===ctx.q.id);if(!contract)return false;
  const binding=contract.bindings.freight,c=(s.radiant?.convoys??[]).find(x=>convoyId(x)===binding.id);if(!c)return false;
  windowUI('loFreight','Staged freight',()=>'<p>This fictional shipment is still listed in the chapter’s freight register. Seizing it redirects the actual cargo away from the destination.</p>'+button('Seize marked consignment',()=>{const list=s.radiant?.convoys??[],i=list.findIndex(x=>convoyId(x)===binding.id);if(i<0||UT.network().get(r.p)!==r||Math.hypot(...MaxxiaEngine.position().feet.map((x,j)=>x-r.p[j]-.5))>4.5)return;const old=s.inventoryState,st=MI.clone(old),t=CAT.templates[c.item];if(t.stackPolicy==='compatible')MaxxiaItemCore.issue(CAT,st,'bag',c.item,{owner:'player',quantity:c.qty,stolen:true});else for(let j=0;j<c.qty;j++)MaxxiaItemCore.issue(CAT,st,'bag',c.item,{owner:'player',stolen:true});st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);if(!MN.fits(st,s.mx?.stock??{},s.mn?.parts??{},old)){note('Make room for the cargo.');return;}s.inventoryState=st;list.splice(i,1);spatialInvalidateInventory();EN.invalidate();notifyFreight(c,'seized');GQ.law('theft',30,binding.id);checkpoint();play();})+button('Close',play));return true;
 }
 function fieldGoal(id,a,p){if(owner!==s)return null;const r=field.get(id);return r&&!a.dead&&a.health>55&&a.hunger<65&&a.energy>20&&(a.fearUntil??0)<=hour()?{activity:'gather',target:p.work,point:r.point}:null;}
 function tick(dt){if(!s||!iwActive()||page!=='play')return;sync();clock+=Math.min(.25,Math.max(0,dt));if(clock<nextField)return;nextField=clock+1.2;
  const feet=MaxxiaEngine.position().feet,live=NPCSocial.inspect().residents,near=live.filter(r=>Math.hypot(r.p[0]-feet[0],r.p[2]-feet[2])<30);
  for(const [id,job] of field){const r=live.find(q=>q.id===id),a=Radiant.resident(id);if(!r||!a?.a||a.a.dead||a.a.hunger>=65||a.a.energy<=20||job.until<clock){field.delete(id);continue;}if(Math.hypot(r.p[0]-job.point[0],r.p[2]-job.point[2])>1.45)continue;
   const row=job.row,plant=MaxxiaBotany.species[row.tile],ctx=Radiant.address(id);if(!ctx||!plant||MaxxiaBotany.stage(row,s.inventoryState,hour())!==0||MaxxiaEngine.al06Patched?.(row.x,row.y,row.z)){field.delete(id);continue;}
   if(transact(ctx,(stock,st)=>{if(!addStock(stock,plant.id,1))return false;(st.al06Cuts??={})[row.id]=hour()+plant.respawnHours;return MaxxiaBotany.valid(st.al06Cuts);})){record('harvest','academy',a.p.name+' gathered '+plant.displayName);RadiantKernel.log(ctx.t,hour(),id,'gathered',ctx.q.id,plant.id);checkpoint();}
   field.delete(id);
  }
  if(field.size>=4)return;
  const agents=near.filter(r=>{const p=Radiant.identity(r.id);return p&&/Witches' Academy|Apothecaries Guild/.test(p.faction)&&!field.has(r.id)&&r.activity==='work';});if(!agents.length)return;
  const a=agents[hashIndex(agents.length)],rows=[];for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const x=Math.floor(a.p[0]/16)+dx,z=Math.floor(a.p[2]/16)+dz;for(const r of MaxxiaBotany.peekPatch(x,z)??[]){if(r.wild&&!r.sea&&!r.deposit&&MaxxiaBotany.stage(r,s.inventoryState,hour())===0&&!MaxxiaEngine.al06Patched?.(r.x,r.y,r.z)&&Math.hypot(r.x-a.p[0],r.z-a.p[2])<24)rows.push(r);}}
  rows.sort((x,y)=>Math.hypot(x.x-a.p[0],x.z-a.p[2])-Math.hypot(y.x-a.p[0],y.z-a.p[2]));const r=rows.find(x=>!Array.from(field.values()).some(q=>q.row.id===x.id));if(r)field.set(a.id,{row:r,point:[r.x,r.y,r.z],until:clock+35});
 }
 const hashIndex=n=>L.hash(day()+':'+Math.floor(clock))%n;
 function menu(){if(!dpDev())return;sync();const v=state(),defs=MaxxiaData.GFFactions.filter(x=>x.enabled);windowUI('loObserver','Living Orders · observer',()=>'<p>'+L.FAITHS.length+' faiths · '+defs.length+' enabled institutions · '+siteCache.length+' temple chapters · '+L.EMPERORS.length+' imperial devotions.</p>'+button('Faction register',()=>Meridian.open('factions'))+button('Living town observer',()=>Radiant.menu())+button('Faith register',()=>faithBook())+'<h3>Nearest temples</h3>'+siteCache.slice().sort((a,b)=>Math.hypot(a.point[0]-s.x,a.point[2]-s.y)-Math.hypot(b.point[0]-s.x,b.point[2]-s.y)).slice(0,14).map(t=>button(t.name+' · '+t.town+' · '+(s.radiant?.towns[t.node]?.sites[t.id]?.gold??'unvisited'),()=>{MaxxiaEngine.relocate(t.entrance,0,0);syncVoxelPlayer();play();checkpoint()})).join('')+'<h3>Recent world faction activity</h3>'+Object.values(s.radiant?.towns??{}).flatMap(t=>t.events??[]).filter(e=>['worship','festival','service','gathered','brew','research','promotion','conversion','investigation','convoy arrived','convoy departed','shortage'].includes(e.kind)).sort((a,b)=>b.h-a.h).slice(0,24).map(e=>'<p>'+esc('Day '+(Math.floor(e.h/24)+1)+' · '+(globalThis.iw07Network?.census?.people[e.id]?.name??e.id)+' · '+e.kind+' · '+e.detail)+'</p>').join('')+'<h3>Recorded activity</h3>'+v.events.slice(-20).reverse().map(e=>'<p>'+esc('Day '+(Math.floor(e.hour/24)+1)+' · '+e.type+' · '+e.detail)+'</p>').join('')+button('Back',closeWindow));}
 function faithBook(){const v=state();windowUI('loFaiths','Faith and devotion',()=>'<p>Personal devotions, independent of your ordained faction membership. Visit a shrine to adopt a faith or obtain a blessing.</p><p>Preferred imperial invocation: '+esc(L.EMPERORS[v.emperor-1].name)+'</p>'+L.FAITHS.map(f=>'<div style="border-bottom:1px solid #66552e;padding:4px"><b>'+esc(f.name)+'</b> · '+esc(f.domain)+' · '+(v.faiths.includes(f.id)?'Observed':'Not observed')+'<br><small>'+esc(f.creed)+'</small></div>').join('')+button('Back',closeWindow));}
 return {state,belief,beliefText,eligible,bind,questEffect,retrofitSupply,refund,marker,fixtureHint,templeOffices:()=>{sync();return siteCache.map(q=>({id:'office:'+q.id,name:q.name+' · '+q.town,front:q.name,town:q.town,faction:q.faith,entry:q.entrance,office:true}));},shrine,dialogue,warehouseTake,notifyFreight,tryFreight,fieldGoal,tick,recover(){field.clear();cachedGraph=null;nextField=clock+2;},menu,faithBook,context,prayer,transact,validate:w=>{L.validate(w?.lo);const v=w?.lo?.freight;if(v!==undefined&&(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).length>4096||Object.values(v).some(x=>!['arrived','seized'].includes(x))))throw Error('Invalid convoy receipt');return true;},inspect:()=>({faiths:L.FAITHS.length,sites:siteCache.length,field:[...field].map(([id,q])=>({id,position:q.point,plant:q.row.id})),state:s?.lo})};
})();
globalThis.LivingOrders=LivingOrders;
