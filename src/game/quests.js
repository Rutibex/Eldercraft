// GQ02–GQ05: native bridge. All progression originates in world/inventory/dialogue events.
const GQ=(()=>{
 const K=MaxxiaQuestKernel, defs=MaxxiaData.GQQuests, templates=new Map(defs.map(t=>[t.id,t]));
 let owner=null,machine=null,elapsed=0,lastTile='',lastCheck=0,counts=null,queued=[],dirty=false;
 const pos=()=>MaxxiaEngine.position().feet, dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 const active=()=>Object.values(get().state.instances).filter(q=>q.status==='active');
 function validate(v){if(v===undefined)return;K.validateState(v,templates);const point=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&Math.abs(p[0])<100000000&&Math.abs(p[2])<100000000;
  for(const [id,r] of Object.entries(v.sites)){if(!/^questsite\.q[0-9]+$/.test(id)||id!==r.id||!point(r.entry)||!point(r.origin)||!Array.isArray(r.box)||r.box.length!==6||!r.box.every(Number.isFinite)||r.name.length>80)throw Error('Invalid quest site')}
  for(const [id,r] of Object.entries(v.overlays)){if(r.person&&(!id.startsWith('iw:')||!point(r.position)||typeof r.person.name!=='string'||r.follow&&!v.instances[r.follow]))throw Error('Invalid quest resident');if(r.spawn){const {site,monster}=r.spawn;if(!id.startsWith('poi:quest.')||'poi:'+monster.id!==id||!v.sites[site.id]||!point(monster.p)||!MB01.catalogue.byId[monster.template]||!Array.isArray(monster.loot)||monster.loot.some(a=>!CAT.templates[a[0]]||!Number.isSafeInteger(a[1])||a[1]<1||a[1]>100))throw Error('Invalid quest encounter')}}
  for(const k of Object.keys(v.visited))if(!/^-?\d+,-?\d+$/.test(k)||v.visited[k]!==true)throw Error('Invalid explored-region mask');
 }
 function get(){if(owner!==s||!machine){owner=s;if(!s.gq)s.gq=K.createState('world.'+(iwActive()?MaxxiaEngine.imperialSeed():'legacy'));machine=new K.QuestMachine(defs,s.gq,{eligible,bind,commitBindings,effect});elapsed=0;lastTile='';counts=null;queued=[];dirty=false;}return machine}
 function reset(fresh=false){owner=null;const m=get();if(fresh)m.state.flags.fresh=true;visitTiles();return m}
 function personContext(a,live){if(!a||!live())return null;let p=null,source=null;if(String(a.id).startsWith('iw:'))iw11Nearby((id,r,x,y,z)=>{if('iw:'+id===a.id){p=[x,y,z];source=r}});if(!p)return null;return {giver:{kind:'person',id:a.id,name:a.name,position:p,role:a.role,faction:a.faction||a.b?.faction||'Unaffiliated'},source,live}}
 function eligible(t,c){return !!c.giver&&(!t.onceSuccess||!Object.values(get().state.instances).some(q=>q.template===t.id&&q.status==='success'))&&(!t.roles||t.roles.includes(c.giver.role))&&(!t.faction||GF.forName(c.giver.faction)===t.faction&&(t.introduction?!GF.get().state.initiations[t.faction]&&!GF.member(t.faction):GF.permitted(t.faction,t.minRank??0)))&&(!t.loKind||globalThis.LivingOrders?.eligible(t,c))&&(!Object.values(t.resources||{}).some(r=>r.selector==='newsite')||!!get().state.flags.fresh&&Object.keys(get().state.sites).length<512&&iwActive()&&!utFlat())}
 function places(at){return [...(at[1]<-65?(MaxxiaEngine.underworldSites?.(at[0],at[1],at[2],180)||[]):[]),...(globalThis.iw07Network?.pois?.sites||[]).filter(r=>Math.hypot(r.entry[0]-at[0],r.entry[2]-at[2])<680),...(MaxxiaEngine.imperialPOIs?.(at[0],at[2],650)||[]),...Object.values(get().state.sites)]}
 function spawnPosition(binding){const p=binding.position.slice();if(binding.generatedObjective)return p;if(!binding.id?.startsWith('uw.')){p[2]+=3;return p}const site=MaxxiaEngine.underworldSiteId?.(binding.id),candidates=[];for(let r=2;r<=6;r++)for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,r]])candidates.push([p[0]+dx,p[1],p[2]+dz]);for(const m of site?.monsters||[])candidates.push(m.p.slice());return candidates.find(q=>MaxxiaEngine.validGround(q)&&MaxxiaEngine.clearAt(q,1.75))??null}
 function bind(name,d,c){
  if(d.selector==='giver')return c.giver;
  if(d.selector?.startsWith('lo'))return LivingOrders.bind(name,d,c);
  const at=c.giver.position;
  if(d.selector==='nearby'||d.selector==='hunt'||d.selector==='mechanismSite'||d.selector==='recoverySite'){
   const state=get().state,underground=at[1]<-8||d.categories?.some(k=>['mine','cave','ruin','sanctum','barrow'].includes(k)),plan=MaxxiaEngine.questObjectivePlan(c.id,at,d.selector,underground,Object.values(state.sites));
   return plan&&{kind:'place',id:plan.site.id,name:plan.site.name,position:plan.site.entry,generatedObjective:true,plan};
  }
  if(d.selector==='siteFoe'&&c.bindings[d.site]?.generatedObjective){
   const site=c.bindings[d.site],candidates=Object.values(MB01.catalogue.byId).filter(t=>!t.unique&&!t.boss&&t.disposition==='hostile'&&t.locomotion!=='water-only'&&t.stats.level<=Math.min(9,Math.max(3,(s.level??s.advancement?.level??1)+2)));
   const t=candidates[K.hash(c.id+':foe')%candidates.length];return t&&{kind:'actor',id:'poi:quest.'+c.id+'.'+name,name:t.name,position:site.position.slice(),template:t.id,site:site.id,generatedObjective:true}
  }
  if(d.selector==='siteFoe'){
   const r=places(at).find(r=>r.id===c.bindings[d.site]?.id),m=r?.monsters.find(m=>m.hostile&&!m.dead&&!c.used.has('poi:'+m.id)&&Wilds.actors.get('poi:'+m.id)?.hp!==0);return m&&{kind:'actor',id:'poi:'+m.id,name:MB01.catalogue.byId[m.template].name,position:m.p.slice(),template:m.template};
  }
  if(d.selector==='spawn'){const site=c.bindings[d.site];if(!site||!MB01.catalogue.byId[d.template])return null;const p=spawnPosition(site);if(!p)return null;return {kind:'actor',id:'poi:quest.'+c.id+'.'+name,name:MB01.catalogue.byId[d.template].name,template:d.template,position:p,site:site.id}}
  if(d.selector==='spawnPerson'){const site=c.bindings[d.site],census=globalThis.iw07Network?.census;const person=Object.values(census?.people||{}).find(p=>p.role===(d.role??'Resident'))??Object.values(census?.people||{})[0];if(!site||!person)return null;const p=spawnPosition(site);if(!p)return null;return {kind:'person',id:'iw:quest.'+c.id+'.'+name,name:d.name??'Stranded traveler',position:p,site:site.id,role:person.role,faction:person.faction,source:structuredClone(person)}}
  if(d.selector==='mechanism'&&c.bindings[d.site]?.generatedObjective){const site=c.bindings[d.site],p=site.position.map(Math.floor);return {kind:'device',id:p.join('.'),name:'survey lever',position:p,cell:p.join(','),generatedObjective:true,site:site.id}}
  if(d.selector==='mechanism'){const r=places(at).find(r=>r.id===c.bindings[d.site]?.id),row=r?.design?.devices?.find(r=>['lever','button','bell','wooddoor','irondoor','portcullis'].includes(r.kind));if(!row)return null;const p=row.at.map((v,i)=>v+r.origin[i]);return {kind:'device',id:p.join('.').replace(/,/g,'.'),name:row.kind,position:p.slice(),cell:p.join(',')}}
  if(d.selector==='questCache'&&c.bindings[d.site]?.generatedObjective){const site=c.bindings[d.site],p=site.position.map(Math.floor);return {kind:'device',id:'cache:'+c.id,name:'contract cache',position:p,cache:true,generatedObjective:true,site:site.id}}
  if(d.selector==='questCache'){
   const r=places(at).find(r=>r.id===c.bindings[d.site]?.id),a=r?.caches?.find(n=>!c.used.has('cache:'+n.id)&&MaxxiaAetherstone.markerInfo(MaxxiaEngine.mxRead(n.p))?.kind==='storage');
   return a&&{kind:'device',id:'cache:'+a.id,name:'storage chest at '+r.name,position:a.p.slice(),cache:true,site:r.id}
  }
  if(d.selector==='recipient'){
   let best=null,bd=d.sameFaction?4000:720;const census=globalThis.iw07Network?.census;
   for(const [id,p] of Object.entries(census?.people||{})){if('iw:'+id===c.giver.id||d.role&&p.role!==d.role||d.sameFaction&&p.faction!==c.giver.faction)continue;const a=census.sites[p.work];if(!a)continue;const q=p.station?[p.station[0]+.5,p.stationY??a.y,p.station[1]+.5]:[a.x+.5,a.y,a.z+.5],dd=dist(at,q);if(dd>7&&dd<bd){bd=dd;best={kind:'person',id:'iw:'+id,name:p.name,position:q,role:p.role,faction:p.faction}}}return best
  }
  if(d.selector==='display'){
   const census=globalThis.iw07Network?.census;let best=null,bd=1200;
   for(const [id,a] of Object.entries(census?.sites||{}))for(const [x,z,item] of a.decor||[]){
    const key='display:'+id.replace(',','.')+':'+x+'.'+z,dd=dist(at,[x+.5,a.y+1,z+.5]);
    if(dd<12||dd>=bd||c.used.has(key)||s.flags['taken_'+x+'_'+z]||!CAT.templates[item])continue;
    const parcel=MaxxiaEngine.iw08Parcel(x,z);if(!parcel?.b||parcel.b.type.owner!=='household'||iw08Deed(parcel.n,parcel.b.lot,parcel.b.type).owned)continue;
    bd=dd;best={kind:'item',id:key,name:CAT.templates[item].displayName+' at '+a.name,template:item,position:[x+.5,a.y+1,z+.5]};
   }return best
  }
  if(d.selector==='parcel')return {kind:'item',id:'parcel:'+c.id,name:d.name??'Sealed dispatch',template:d.template};
  if(d.selector==='newsite'){const state=get().state,plan=MaxxiaEngine.questObjectivePlan(c.id,c.giver.position,'newsite',at[1]<-8,Object.values(state.sites));return plan&&{kind:'place',id:plan.site.id,name:plan.site.name,position:plan.site.entry,generatedObjective:true,plan}}
  return null
 }
 function commitBindings(bindings){
  const st=get().state;
  for(const b of Object.values(bindings)){if(b.plan){const plan=b.plan;if(!MaxxiaEngine.questSiteCommit(plan))return false;st.sites[b.id]=plan.site;if(plan.kind){const p=plan.site.entry.map(Math.floor);if(!UT.network().get(p))UT.network().place(p,plan.kind,{dir:0,mount:5},MaxxiaEngine.mxRead)}delete b.plan;dirty=true}}
  for(const b of Object.values(bindings))if(b.generatedObjective&&b.kind==='actor'&&b.id.startsWith('poi:quest.')){const site=st.sites[b.site];if(!site)return false;st.overlays[b.id]={spawn:{site:{id:site.id,box:site.box,wilderness:false,underworld:site.layer==='underground'},monster:{id:b.id.slice(4),template:b.template,p:b.position,hostile:true,loot:[['MX-D-scrap',1]],gold:8,leash:8}}};Wilds.questActors(st.overlays)}
  return true
 }
 function inventory(fn){const old=s.inventoryState,next=MI.clone(old);try{if(fn(next)===false)return false;next.revision++;next.inventories.bag.revision++;MI.validate(CAT,next);if(!MN.fits(next,s.mx?.stock??{})&&MI.weight(CAT,next,'bag')>MI.weight(CAT,old,'bag'))return false;s.inventoryState=next;dirty=true;try{spatialInvalidateInventory();EN.invalidate();updateHUD()}catch(e){console.warn('Quest presentation',e.message)}return true}catch(e){console.warn('Quest inventory',e.message);return false}}
 const bag=st=>st.inventories.bag.instanceIds.map(id=>st.instances[id]).filter(Boolean);
 const carried=(template,uid,stolen=false)=>bag(s.inventoryState).filter(v=>(!template||v.templateId===template)&&(!uid||v.uid===uid)&&!!v.stolen===stolen&&v.owner==='player'&&!Object.values(s.inventoryState.equipment).includes(v.uid)).reduce((n,v)=>n+v.quantity,0);
 function take(st,a){let n=a.quantity??1;const list=bag(st).filter(x=>!!x.stolen===!!a.stolen&&x.owner==='player'&&(!a.target||x.uid===a.target)&&(!a.template||x.templateId===a.template)&&!Object.values(st.equipment).includes(x.uid));if(list.reduce((n,x)=>n+x.quantity,0)<n)return false;for(const x of list){const k=Math.min(n,x.quantity);x.quantity-=k;n-=k;if(!x.quantity){delete st.instances[x.uid];st.inventories.bag.instanceIds=st.inventories.bag.instanceIds.filter(id=>id!==x.uid)}if(!n)break}return true}
 function effect(a,q,id,state){
  const b=Object.values(q.bindings).find(r=>r.id===a.target);
  switch(a.op){
   case 'initiateFaction':return GF.get().initiate(a.faction);
   case 'message':note(a.text||q.objective);return true;
   case 'reward':case 'pay':return inventory(st=>{const n=Math.floor(a.gold??a.amount??0)*(a.op==='pay'?-1:1);if(!Number.isFinite(n)||st.gold+n<0)return false;st.gold+=n;if(a.op==='reward'&&a.magic){const m=POI.reward('named',K.hash(q.id+':'+q.template),a.magic);MaxxiaItemCore.issue(CAT,st,'bag',m.base,{owner:'player',metadata:m.metadata})}if(a.op==='reward'&&a.template){const t=CAT.templates[a.template],qty=a.quantity??1;if(!t||!Number.isSafeInteger(qty)||qty<1||qty>100)return false;if(t.stackPolicy==='compatible')MaxxiaItemCore.issue(CAT,st,'bag',a.template,{owner:'player',quantity:qty});else for(let i=0;i<qty;i++)MaxxiaItemCore.issue(CAT,st,'bag',a.template,{owner:'player'})}return true});
   case 'give':{let uid;const ok=inventory(st=>{uid=MaxxiaItemCore.issue(CAT,st,'bag',a.template,{quantity:a.quantity??1,owner:'player',metadata:a.bound?{gq:q.id}:{}});return true});if(ok&&a.resource&&q.bindings[a.resource])q.bindings[a.resource].id=uid;return ok}
   case 'take':{const integrated=globalThis.LivingOrders?.retrofitSupply(templates.get(q.template),q,a);return integrated==null?inventory(st=>take(st,a)):integrated;}
   case 'worldUpdate':return globalThis.LivingOrders?.questEffect(a,q)===true;
   case 'transfer':{if(!a.recipient||!Object.values(q.bindings).some(r=>r.kind==='person'&&r.id===a.recipient))return false;const ok=inventory(st=>take(st,a));if(ok)q.flags['transfer.'+q.seq]={recipient:a.recipient,uid:a.target??null,template:a.template??null,quantity:a.quantity??1};return ok}
   case 'escrow':{const amount=Math.floor(a.gold??0);if(amount<1||!Number.isSafeInteger(amount))return false;const ok=inventory(st=>{if(st.gold<amount)return false;st.gold-=amount;return true});if(ok)q.flags.escrow=(q.flags.escrow??0)+amount;return ok}
   case 'returnEscrow':{const amount=q.flags.escrow??0;if(!amount)return false;const ok=inventory(st=>{st.gold+=amount;return true});if(ok)q.flags.escrow=0;return ok}
   case 'placeItem':{const loc=Object.values(q.bindings).find(r=>r.id===a.place);const t=CAT.templates[a.template];if(!loc?.position||!t||t.boundQuestId)return false;
    if(loc.cache){if(dist(pos(),loc.position)>18)return false;UT.townFixtures();const row=UT.network().get(loc.position);if(!row||row.kind!=='storage')return false;POI.stock(row);const st=s.inventoryState,box=UT04.id(row.p),old=new Set(st.inventories[box]?.instanceIds??[]);if(!UT04.seedDemo([[row,{},null,[[a.template,1]]]]))return false;const uid=s.inventoryState.inventories[box]?.instanceIds.find(k=>!old.has(k)&&s.inventoryState.instances[k]?.templateId===a.template);if(!uid)return false;if(a.resource&&q.bindings[a.resource])q.bindings[a.resource].id=uid;dirty=true;return true}
    if(!state.sites[loc.generatedObjective?loc.site:loc.id]&&!state.sites[loc.id])return false;const [x,y,z]=loc.generatedObjective&&loc.cache?[loc.position[0]+.5,loc.position[1]+.05,loc.position[2]+.5]:loc.position;let uid;const ok=inventory(st=>{const key='pile:'+st.nextPile++;MaxxiaItemCore.addInventory(st,key,'pile',null,'player');st.piles.push({inventoryId:key,mapId:'island',x,z,height:y,mode:'billboard',pose:null});uid=MaxxiaItemCore.issue(CAT,st,key,a.template,{owner:'player',quantity:1,metadata:{gq:q.id}});return true});if(ok&&a.resource&&q.bindings[a.resource])q.bindings[a.resource].id=uid;return ok}
   case 'child':if(!templates.has(a.template)||a.template===q.template||q.flags.childRequest||q.flags.childId)return false;q.flags.childRequest=a.template;dirty=true;return true;
   case 'disease':{const kind=a.kind??'disease';if(!['disease','wolf-curse','boar-curse','sanguine-curse'].includes(kind))return false;s.bestiary??=MB01.serializable(s).bestiary;const v=s.bestiary.playerEffects??(s.bestiary.playerEffects={version:1,clock:0,controlUntil:0,statuses:{}});if(kind!=='disease'&&Object.keys(v.statuses).some(k=>k.endsWith('-curse')))return false;v.statuses[kind]={worldUntil:s.hours+Math.min(720,Math.max(1,a.hours??24)),active:false,source:q.id};return true}
   case 'repute':return GF.adjust(a.faction??a.target,a.amount??1,q.id);
   case 'crime':return law(a.kind??'theft',a.amount??10,a.target);
   case 'legal':return legal(a.amount??0);
   case 'spawnNpc':{if(!b?.id.startsWith('iw:quest.')||!b.source||!state.sites[b.site])return false;const person={...b.source,name:b.name,wildernessSite:b.site,patrol:null,role:b.role};state.overlays[b.id]={person,position:b.position.slice(),follow:null};return true}
   case 'reserveSite':return !!state.sites[a.target];
   case 'addQuestor':case 'dropQuestor':if(!b||b.kind!=='person')return false;q.flags['questor.'+b.id]=a.op==='addQuestor';return true;
   case 'follow':{if(!b?.position||!b.id.startsWith('iw:'))return false;let person=null;iw11Nearby((id,r)=>{if('iw:'+id===b.id)person=r});if(!person)return false;const old=state.overlays[b.id];state.overlays[b.id]={person:structuredClone(person),position:old?.position?.slice()??b.position.slice(),follow:q.id,destination:a.destination};return true}
   case 'unfollow':if(state.overlays[a.target])state.overlays[a.target].follow=null;return true;
   case 'spawnFoe':{if(!b?.id.startsWith('poi:quest.')||!b.position||!MB01.catalogue.byId[b.template])return false;const site=state.sites[b.site];if(!site)return false;const spawn={site:{id:site.id,box:site.box,wilderness:false,underworld:site.layer==='underground'},monster:{id:b.id.slice(4),template:b.template,p:b.position,hostile:true,loot:[['MX-D-scrap',1]],gold:8,leash:4}};state.overlays[b.id]={spawn};Wilds.questActors(state.overlays);return true}
   case 'moveNpc':case 'hideNpc':case 'removeNpc':case 'restoreNpc':case 'muteNpc':{if(!b?.id.startsWith('iw:'))return false;let r=state.overlays[b.id];if(!r){let person=null;iw11Nearby((id,p)=>{if('iw:'+id===b.id)person=p});if(!person)return false;r=state.overlays[b.id]={person:structuredClone(person),position:b.position.slice(),follow:null}}if(a.op==='moveNpc'){if(!Array.isArray(a.position)||!MaxxiaEngine.validGround(a.position)||!MaxxiaEngine.clearAt(a.position,1.75))return false;r.position=a.position.slice()}else if(a.op==='muteNpc')r.muted=a.value!==false;else r.hidden=a.op==='hideNpc'||a.op==='removeNpc';return true}
   case 'cure':MB04Player.cure(s,a.kind??'purification');updateHUD();return true;
   case 'teleport':{if(!b?.position||!MaxxiaEngine.validGround(b.position)||!MaxxiaEngine.clearAt(b.position,1.75))return false;MaxxiaEngine.relocate(b.position,s.a,0);syncVoxelPlayer();return true}
   case 'useDevice':{if(!b?.position||!UT.network().get(b.position))return false;return UT.network().use(b.position)}
   case 'restrain':case 'release':case 'removeFoe':case 'team':{const actor=Wilds.actors.get(a.target);if(!actor&&!b)return false;const r=state.overlays[a.target]??(state.overlays[a.target]={});if(a.op==='restrain')r.restrained=true;if(a.op==='release')r.restrained=false;if(a.op==='removeFoe')r.hidden=true;if(a.op==='team')r.friendly=a.friendly!==false;return true}
   case 'dialog':case 'rumor':{q.flags['topic.'+(a.key||q.seq)]={person:a.target??q.bindings.giver?.id,text:a.text||'',label:a.label||'Contract information'};return true}
   case 'removeDialog':delete q.flags['topic.'+a.key];return true;
   case 'playSound':cue(a.sound||'learn');return true;
   case 'train':if(!LV.skills.includes(LV.canon(a.skill)))return false;LV.learned(a.skill,Math.max(1,Math.floor(a.amount??1)));return true;
   case 'protect':if(!b||b.kind!=='actor')return false;q.flags.protect={id:a.target,until:state.clock+Math.max(1,Math.floor(a.minutes??10))};return true;
   case 'permanent':return !!state.sites[a.target]; // native reserved sites remain permanent
   default:return false; // unsupported native actions cannot silently complete a task
  }
 }
 function terminal(){const m=get();for(const q of Object.values(m.state.instances)){if(q.status==='active'||q.flags.settled)continue;q.flags.settled=true;globalThis.LivingOrders?.refund(q);const parcel=q.bindings.parcel?.id;if(parcel&&carried(null,parcel))inventory(st=>take(st,{target:parcel,quantity:1}));for(const r of Object.values(m.state.overlays))if(r.follow===q.id)r.follow=null;const t=templates.get(q.template),f=t.faction??GF.forName(q.bindings.giver?.faction);if(f)GF.adjust(f,q.status==='success'?(t.reputation??5):-2,q.id);if(q.status==='success')note(templates.get(q.template).name+' · completed');for(const parent of Object.values(m.state.instances))if(parent.status==='active'&&parent.flags.childId===q.id)queued.push(['child',{id:q.id,template:q.template,status:q.status,quest:parent.id}]);dirty=true}}
 function event(type,data={}){if(!s)return false;const m=get();if(m.busy){queued.push([type,data]);return false}let result=false;if(type==='cast'){for(const q of active()){const b=q.bindings.site;if(b?.position&&dist(pos(),b.position)<8)result=m.emit(type,{...data,site:b.id,quest:q.id})||result;}result=m.emit(type,data)||result}else result=m.emit(type,data);if(result)dirty=true;terminal();return result}
 function accept(id,a,live){const c=personContext(a,live);if(!c)return null;const m=get();try{visitTiles();advance();const q=m.accept(id,c);dirty=true;checkpoint();return q}catch(e){note(e.message.replace('GQ: ','Quest: '));return null}}
 function advance(){const m=get(),minute=Math.floor(MaxxiaSolarClock.time(s)*60);if(Number.isFinite(minute)&&minute>m.state.clock)m.advance(minute);terminal()}
 function talk(a,live){const c=personContext(a,live);if(c&&event('talk',{id:c.giver.id}))checkpoint();}
 function offer(a,live){const c=personContext(a,live);if(!c)return;windowUI('questOffer','Contracts · '+a.name,()=>back()+get().offers(c).map(t=>'<h3>'+esc(t.name)+'</h3><p>'+esc(t.description)+'</p>'+button('Accept contract',()=>{const q=accept(t.id,a,live);if(q)windowUI('questAccepted',t.name,()=>'<p>'+esc(q.log[0].text)+'</p><p>'+esc(q.objective)+'</p>'+button('Quest book',()=>Meridian.open('quests'))+button('Return to conversation',()=>Voices.start(a))) })).join('')+'<p>Contracts bind actual residents, places and objects. Deadlines use world time.</p>')}
 function conversationOffers(a,live,ui){
  const c=personContext(a,live);if(!c)return;
  const offers=get().offers(c);
  ui.reply('Contracts & rumors',offers.length?'I have these commissions available. Ask for the particulars before accepting.':'I have no commission available to you at present.',offers.map(t=>[t.name,()=>{
   if(!live())return;
   ui.reply(t.name,t.description??t.name,[['Accept contract',()=>{const q=accept(t.id,a,live);if(q)ui.reply(t.name,q.log[0].text+' '+q.objective,[['Quest book',()=>Meridian.open('quests')],['Other contracts',()=>conversationOffers(a,live,ui)]])}],['Other contracts',()=>conversationOffers(a,live,ui)]])
  }]))
 }
 function dialogue(a,live,topic=button,ui=null){const c=personContext(a,live);if(!c)return '';let out=get().offers(c).length?topic('Contracts & rumors',()=>ui?conversationOffers(a,live,ui):offer(a,live)):'';
  for(const q of active()){
   const d=templates.get(q.template)?.delivery;
   if(d&&q.bindings[d.recipient]?.id===a.id&&(d.after??[]).every(k=>q.tasks[k]?.count)){
    const item=d.item?q.bindings[d.item]:null,uid=d.uidFlag?q.flags[d.uidFlag]:d.mode==='uid'?item?.id:null,template=d.mode==='template'?item?.id:null;
    const available=!!(uid||template)&&carried(template,uid,!!d.stolen)>=d.quantity;
    const label='Deliver '+(d.mode==='template'?d.quantity+' × '+item.name:(item?.name??'contract object'));
    out+=topic(label,()=>{if(!live()||carried(template,uid,!!d.stolen)<d.quantity)return;event('deliver',{id:a.id,uid:uid??null,template:template??null,quantity:d.quantity,quest:q.id});checkpoint();Voices.start(a)},!available);
   }
   if(!d&&q.bindings.recipient?.id===a.id&&q.bindings.parcel&&carried(null,q.bindings.parcel.id))out+=topic('Deliver sealed dispatch',()=>{if(live()&&carried(null,q.bindings.parcel.id)){event('deliver',{id:a.id,uid:q.bindings.parcel.id,quest:q.id});checkpoint();Voices.start(a)}});
   if(!d&&q.template==='gq.supplies'&&q.bindings.giver?.id===a.id)out+=topic('Deliver three loaves',()=>{if(live()&&carried(q.bindings.bread.id)>=3){event('deliver',{id:a.id,template:q.bindings.bread.id,quantity:3,quest:q.id});checkpoint();Voices.start(a)}},carried(q.bindings.bread.id)<3);
   for(const [key,r] of Object.entries(q.flags))if(key.startsWith('topic.')&&r.person===a.id)out+=topic(r.label,()=>{if(live()){if(ui)ui.reply(r.label,r.text);else note(r.text)}});
  }if(/guard|magistrate/i.test(a.role))out+=lawDialogue(a,live,topic);return out
 }
 function marker(q){const b=Object.values(q.bindings).find(r=>r.id===q.marker);if(!b)return null;const o=get().state.overlays[b.id];if(o?.position)return o.position;if(b.id?.startsWith('iw:')){const current=NPCSocial.current(b.id.slice(3))??globalThis.LivingOrders?.marker(b);if(current)return current}if(b.kind==='actor'){const a=Wilds.actors.get(b.id);if(a?.hp)return [a.x,a.y,a.z]}return b.position??null}
 function book(){const m=get(),qs=Object.values(m.state.instances).reverse(),now=m.state.clock;return (globalThis.MaxxiaMining?.questSummary()??'')+(globalThis.MaxxiaMaritime?.questSummary()??'')+(globalThis.MaxxiaRealms?.questSummary()??'')+'<p><b>Quest book</b> · '+qs.filter(q=>q.status==='active').length+' active · '+qs.filter(q=>q.status==='success').length+' completed</p>'+(!qs.length?'<p>Ask local residents about Contracts &amp; rumors.</p>':'')+qs.map(q=>'<div style="border:1px solid #806b3c;padding:7px;margin:6px 0"><b>'+esc(templates.get(q.template).name)+'</b> · '+esc(q.status)+'<p>'+esc(q.objective)+'</p>'+(q.status==='active'?'<small>'+Math.max(0,Math.ceil((q.due-now)/60))+' hours remaining</small><p>'+button(m.state.tracked===q.id?'Untrack':'Track on map & compass',()=>{m.track(m.state.tracked===q.id?null:q.id);Meridian.open('quests');checkpoint()})+button('Abandon',()=>windowUI('questAbandon','Abandon contract?',()=>button('Abandon permanently',()=>{m.abandon(q.id);terminal();checkpoint();Meridian.open('quests')})+button('Keep contract',()=>Meridian.open('quests'))))+'</p>':'')+(q.pending.length?'<p>'+esc(q.pending[0].action.op==='placeItem'?'Find the marked quest chest':dpDev()?'Awaiting action: '+q.pending[0].action.op:'Continue to the next objective.')+'</p>':'')+q.log.slice(-8).map(r=>'<small>'+esc(r.text)+'</small><br>').join('')+(q.choice?'<p>'+esc(q.choice.text)+'</p>'+q.choice.options.map(o=>button(o.label,()=>{m.choose(q.id,o.id);terminal();checkpoint();Meridian.open('quests')})).join(''):'')+'</div>').join('')}
 function map(g,span){const m=get(),draw=(p,label,color)=>{const x=256+(p[0]-s.x)*512/span,z=256+(p[2]-s.y)*512/span,X=Math.max(9,Math.min(503,x)),Z=Math.max(23,Math.min(490,z));g.fillStyle=color;g.strokeStyle='#24152a';g.lineWidth=2;g.beginPath();g.moveTo(X,Z-7);g.lineTo(X+7,Z);g.lineTo(X,Z+7);g.lineTo(X-7,Z);g.closePath();g.fill();g.stroke();g.font='bold 10px Georgia';g.strokeText(label,Math.min(X+9,420),Z+12);g.fillText(label,Math.min(X+9,420),Z+12)};g.save();for(const r of Object.values(m.state.sites))if(Math.hypot(r.entry[0]-s.x,r.entry[2]-s.y)<span*.7)draw(r.entry,r.name,'#f2d391');const q=m.state.instances[m.state.tracked],p=q&&marker(q);if(p)draw(p,templates.get(q.template)?.name||'Tracked quest','#f9a7ff');else {const r=GF.chapterTarget(s.gq.flags.chapter);if(r)draw(r.entry,'Chapter · '+r.name,'#90deff')}g.restore()}
 function paint(g,w,h){if(!s?.gq)return;const q=get().state.instances[s.gq.tracked],r=!q&&GF.chapterTarget(s.gq.flags.chapter),p=q?marker(q):r?.entry;if(!p)return;const {feet,yaw}=MaxxiaEngine.position(),angle=Math.atan2(p[2]-feet[2],p[0]-feet[0])-yaw,delta=Math.atan2(Math.sin(angle),Math.cos(angle)),x=w/2+Math.max(-1,Math.min(1,delta/(Math.PI/2)))*Math.min(w*.32,230);g.save();g.fillStyle='#241722bb';g.fillRect(w/2-Math.min(242,w*.39),9,Math.min(484,w*.78),31);g.fillStyle='#f4c9f4';g.font='bold 13px Georgia';g.textAlign='center';g.fillText((q?q.objective:r.name)+' · '+Math.round(dist(feet,p))+' m',w/2,34,Math.min(466,w*.76));g.beginPath();g.moveTo(x,13);g.lineTo(x+6,19);g.lineTo(x,25);g.lineTo(x-6,19);g.closePath();g.fill();g.restore()}
 function visitTiles(){if(!iwActive()||!s?.gq)return;const [x,,z]=pos(),i=Math.floor(x/64),j=Math.floor(z/64),k=i+','+j;if(k===lastTile)return;lastTile=k;if(Object.keys(s.gq.visited).length>110000){s.gq.flags.fresh=false;return}for(let a=i-4;a<=i+4;a++)for(let b=j-4;b<=j+4;b++)s.gq.visited[a+','+b]=true;dirty=true}
 function overlay(id){return s?.gq?.overlays['iw:'+id]}
 function overlayVisit(visit){for(const [id,r] of Object.entries(s?.gq?.overlays||{})){if(!r.person||r.hidden)continue;const p=pos(),d=dist(p,r.position);if(d<30)visit(id.slice(3),r.person,...r.position,Math.atan2(p[0]-r.position[0],p[2]-r.position[2]),d)}}
 function escort(dt){for(const [id,r] of Object.entries(s.gq.overlays)){if(!r.follow||!r.person)continue;const q=s.gq.instances[r.follow],dest=Object.values(q?.bindings||{}).find(b=>b.id===r.destination)?.position;if(!dest||q.status!=='active')continue;const p=pos(),d=dist(p,r.position);if(dist(dest,p)<5&&dist(dest,r.position)<5){event('escort',{id,destination:r.destination,quest:q.id});continue}if(d<2||d>25)continue;const from=r.position,dx=p[0]-from[0],dz=p[2]-from[2],n=Math.hypot(dx,dz);if(n<1)continue;let next=null;for(const turn of [0,.45,-.45,.9,-.9]){const ang=Math.atan2(dz,dx)+turn;next=MaxxiaEngine.groundRoute(from,[from[0]+Math.cos(ang)*dt*1.7,from[1],from[2]+Math.sin(ang)*dt*1.7],{mode:'ground',radius:.28,height:1.72});if(next)break}if(next){r.position=next;dirty=true}}}
 function scripted(){const m=get();for(const q of active()){
  for(const k of ['giver','recipient']){const b=q.bindings[k];if(!b?.id?.startsWith('iw:'))continue;const r=globalThis.MaxxiaRadiant?.resident(b.id.slice(3));if(!r?.a?.dead)continue;
   const nominee=MaxxiaRadiant.candidatesFor(r.town).find(n=>n.a?.job?.site===r.p.work&&!n.a.dead&&n.p.role===r.p.role);
   if(nominee){const oldId=b.id,oldName=b.name;b.id='iw:'+nominee.id;b.name=nominee.p.name;b.position=nominee.position;if(q.marker===oldId)q.marker=b.id;q.objective=q.objective.replaceAll(oldName,b.name);q.log.push({time:m.state.clock,text:b.name+' succeeded the late '+oldName+'.'});dirty=true;}
   else {m.finish(q,'failed','The contract contact died without a successor.');dirty=true;break;}
  }
  if(q.status!=='active')continue;
  const f=q.flags;if(f.childRequest){const id=f.childRequest;delete f.childRequest;try{const child=m.accept(id,{giver:q.bindings.giver});f.childId=child.id;dirty=true}catch(e){queued.push(['child',{id,template:id,status:'failed',quest:q.id}]);dirty=true}}
  if(f.protect){const r=f.protect,a=Wilds.actors.get(r.id);if(a&&(!a.hp||m.state.clock>=r.until)){delete f.protect;queued.push([a.hp?'protect':'death',{id:r.id,quest:q.id}]);dirty=true}}
 }}
 function tick(dt){if(!s)return;get();elapsed+=dt;if(elapsed<.25)return;const step=elapsed;elapsed=0;visitTiles();advance();if(iwActive()){const p=pos();for(const q of active()){if(q.pending[0]?.action.op==='placeItem'&&Object.values(q.bindings).some(b=>b.cache&&dist(p,b.position)<18)){const before=q.pending.length;get().flush(q);if(q.pending.length!==before)dirty=true}for(const b of Object.values(q.bindings))if(b.kind==='place'&&b.position&&dist(p,b.position)<5)event('visit',{id:b.id,quest:q.id})}escort(step)}scripted();for(let i=0;i<64&&queued.length;i++){const [t,v]=queued.shift();event(t,v)}lastCheck+=step;if(dirty&&lastCheck>8){lastCheck=0;dirty=false;checkpoint()}}
 function inventoryCommitted(before,command,result){if(!s?.gq)return;const old=before.instances,oldBag=new Set(before.inventories.bag.instanceIds);for(const x of bag(result.state)){const n=x.quantity-(oldBag.has(x.uid)?old[x.uid]?.quantity??0:0);if(n>0){event('acquire',{uid:x.uid,template:x.templateId,quantity:n,stolen:!!x.stolen,...(command.type==='iwDisplay'?{display:'display:'+command.site.replace(',','.')+':'+command.x+'.'+command.z}:{})});if(x.stolen&&!old[x.uid])law('theft',Math.max(5,n*5),x.uid)}}if(command.type?.toLowerCase().includes('harvest'))event('harvest',{id:command.sourceId??command.nodeId??'unknown'});}
 function law(kind,amount,target){const m=get(),r=m.state.flags.law??(m.state.flags.law={bounty:{},record:[]}),province=iwActive()?MaxxiaEngine.imperialInfo(s.x,s.y)?.province??'imperial':'heritage';let witnessed=false;if(iwActive()){if(kind==='pickpocket caught')witnessed=true;else if(Interaction.sneaking()||page==='desk'&&['theft','pickpocket'].includes(kind))witnessed=Interaction.witnessed();else iw11Nearby((id,p,x,y,z)=>{if(!p.radiantCorpse&&dist(pos(),[x,y,z])<12&&MaxxiaEngine.navigationRay([x,y+1.5,z],[s.x,pos()[1]+1,s.y]))witnessed=true})}event('crime',{kind,province,target:target??null,amount,witnessed});if(!witnessed)return true;r.bounty[province]=(r.bounty[province]??0)+Math.max(0,Math.floor(amount));r.record.push({kind,province,target:target??null,time:m.state.clock,amount});if(r.record.length>256)r.record.shift();GF.adjust('legion',-Math.max(1,Math.floor(amount/10)),'witnessed '+kind);dirty=true;return true}
 function legal(amount){const r=get().state.flags.law,province=iwActive()?MaxxiaEngine.imperialInfo(s.x,s.y)?.province??'imperial':'heritage';if(!r)return false;const due=r.bounty[province]??0;if(amount!==due||due<=0)return false;if(!inventory(st=>{if(st.gold<due)return false;st.gold-=due;return true}))return false;r.bounty[province]=0;event('legal',{province,amount:due,outcome:'fine paid'});return true}
 function lawDialogue(a,live,topic=button){const r=get().state.flags.law,province=MaxxiaEngine.imperialInfo(s.x,s.y)?.province??'imperial',due=r?.bounty[province]??0;return due?topic('Pay local bounty · '+due+' gold',()=>{if(live()&&legal(due)){checkpoint();Voices.start(a)}},s.gold<due):''}
 function propertyDamage(p,material){if(!iwActive())return;const q=MaxxiaEngine.iw08Parcel(p[0],p[2]);if(!q?.inside||!q.b||!q.n||p[1]<q.n.y+(q.architecture?.minY??0)||p[1]>q.n.y+(q.architecture?.maxY??8))return;const deed=iw08Deed(q.n,q.b.lot,q.b.type);if(!deed.owned&&q.b.type.owner==='household')law('property damage',5,p.join(','))}
 return {get,validate,reset,stageActors:v=>Wilds.questActors(v?.overlays??{}),propertyDamage,accept,talk,dialogue,book,map,paint,tick,event,inventoryCommitted,overlay,overlayVisit,actorState:id=>s?.gq?.overlays[id],law,active,carried,marker}
})();
Meridian.register({id:'quests',label:'Quest book',icon:'journal',rect:[32,10,53,76],render:()=>GQ.book(),hidden:true});
// GF01 faction service: existing staffed professions are joinable; reserved
// future institutions are explicitly marked as awaiting their individual hall.
const GF=(()=>{
 const F=MaxxiaFactionKernel,defs=MaxxiaData.GFFactions,by=new Map(defs.map(d=>[d.id,d])),expanded=new Map();let owner=null,engine=null;
 function get(){if(owner!==s||!engine){expanded.clear();owner=s;if(!s.gf)s.gf=F.createFactionState();engine=new F.FactionEngine(defs,s.gf)}return engine}
 const time=()=>Math.floor(MaxxiaSolarClock.time(s)*60);
 const forName=name=>defs.find(d=>d.aliases.includes(name)||d.name===name)?.id;
 const member=id=>get().member(id);
 function adjust(id,n,reason){if(!id)return false;const ok=get().adjust(id,n,time(),reason);if(ok&&s.gq)GQ.event('reputation',{id,value:get().rep(id),amount:n});return ok}
 function validate(v){return F.validateFactionState(v,by)}
 function legacyDialogue(a,live,topic=button){const id=forName(a.faction||a.b?.faction),d=by.get(id);if(!d?.enabled)return '';const e=get();return topic(d.name+' · membership',()=>{if(!live())return;windowUI('factionContact',d.name,()=>'<p>Reputation: '+e.rep(id)+'</p><p>Favored skills: '+esc(d.skills.join(', '))+'</p>'+(e.member(id)?'<p>Rank: '+esc(d.ranks[e.state.members[id].rank])+'</p>'+button('Request advancement',()=>{if(live()&&e.promote(id,s.skills,time())){GQ.event('rank',{id,rank:e.state.members[id].rank});checkpoint();Voices.start(a)}else note('Next rank requires reputation, permanent skills and one day in rank.')})+button('Resign',()=>windowUI('factionResign','Resign from '+d.name+'?',()=>button('Resign',()=>{if(live()&&e.leave(id,time())){GQ.event('leave',{id});checkpoint();Voices.start(a)}})+button('Cancel',()=>Voices.start(a)))):button('Join '+d.name,()=>{if(live()&&e.join(id,s.skills,time())){GQ.event('join',{id});checkpoint();Voices.start(a)}else note(d.initiation&&!e.state.initiations[id]?'Complete the private induction contract first.':'Requires standing and two favored skills (22 and 4).')},!e.canJoin(id,s.skills)))+(d.chapterBatch===2?button('Chapter directory',()=>chapterWindow(id)):'')+button('Faction register',()=>Meridian.open('factions'))+button('Back',()=>Voices.start(a)))})}
 function dialogue(a,live,topic=button,ui=null){
  if(!ui)return legacyDialogue(a,live,topic);
  const id=forName(a.faction||a.b?.faction),d=by.get(id);if(!d?.enabled)return '';const e=get();
  function membership(){
   if(!live())return;
   const m=e.state.members[id],member=e.member(id),lines=[d.name+'. Reputation: '+e.rep(id)+'. Favored skills: '+d.skills.join(', ')+'.'];
   const opts=[];
   if(member){
    lines.push('You are ranked '+d.ranks[m.rank]+'.');
    opts.push(['Request advancement',()=>{if(!live())return;if(e.promote(id,s.skills,time())){GQ.event('rank',{id,rank:e.state.members[id].rank});checkpoint();ui.reply('Advancement','You have earned the rank of '+d.ranks[e.state.members[id].rank]+'.',[['Membership',membership]])}else ui.reply('Advancement','The next rank requires higher reputation, permanent skills, and one day in the current rank.',[['Membership',membership]])},m.rank>=9]);
    opts.push(['Resign',()=>ui.reply('Resignation','Do you really wish to leave '+d.name+'?',[['Resign from '+d.name,()=>{if(live()&&e.leave(id,time())){GQ.event('leave',{id});checkpoint();membership()}}],['Remain a member',membership]])]);
   }else{
    const ready=e.canJoin(id,s.skills);
    lines.push(d.initiation&&!e.state.initiations[id]?'The private induction contract must be completed before membership.':ready?'You meet our entrance requirements.':'Admission requires nonnegative reputation and two favored permanent skills of at least 22 and 4.');
    opts.push(['Join '+d.name,()=>{if(live()&&e.join(id,s.skills,time())){GQ.event('join',{id});checkpoint();ui.reply('Membership','Welcome to '+d.name+'. Your rank is '+d.ranks[0]+'.',[['Membership',membership]])}else membership()},!ready]);
   }
   if(d.chapterBatch===2)opts.push(['Chapter directory',()=>chapterWindow(id)]);
   opts.push(['Faction register',()=>Meridian.open('factions')]);
   ui.reply(d.name+' · membership',lines.join(' '),opts)
  }
  return topic(d.name+' · membership',membership)
 }
 // Office data comes from the immutable saved census, so old GF02 archives
 // get the same directions and map markers without rebuilding their cities.
 function officeRows(id){const c=globalThis.iw07Network?.census,aff=by.get(id)?.name;return Object.entries(c?.sites||{}).filter(([k,a])=>/^-?\d+,-?\d+$/.test(k)&&a.staff.some(n=>c.people[n]?.faction===aff)).map(([k,a])=>({id:'office:'+k,name:a.name+' · '+a.town,front:a.name,town:a.town,faction:id,entry:[a.x+.5,a.y,a.z+.5],office:true}))}
 const officeTitle=r=>r.urbanHall?(r.faction==='academy'?'Grand Academy':r.faction==='mineralogy'?'Mineralogical Society':r.faction==='aethercorp'?'Aether Corporation':MaxxiaAmusements.BY_FACTION[r.faction]?.name??'Grand Arms Hall'):r.faction==='academy'?"Witches' Academy":r.faction==='arms'?'Arms Company':r.front;
 function publicOffices(){return [...(globalThis.LivingOrders?.templeOffices()??[]),...officeRows('academy'),...officeRows('arms'),...officeRows('mineralogy'),...['academy','arms','mineralogy','aethercorp',...MaxxiaAmusements.FACTIONS.map(f=>f.id)].flatMap(f=>chapterRows(f).filter(r=>r.urbanHall).map(r=>({...r,town:r.townName,faction:f,front:r.name})))]}
 function localOfficeDirections(){const rows=publicOffices();if(!rows.length)return [];const dist=r=>Math.hypot(r.entry[0]-s.x,r.entry[2]-s.y);rows.sort((a,b)=>dist(a)-dist(b));return rows.filter(r=>r.town===rows[0].town)}
 function markChapter(id,open=false){const target=chapterTarget(id);if(!target)return false;GQ.get().track(null);s.gq.flags.chapter=id;checkpoint();if(open)Meridian.map(false);return true}
 function mapOffices(g,span){if(!iwActive()||span>1024)return;const rows=publicOffices();for(const id of ['unseen','veiled'])if(member(id))rows.push(...officeRows(id));g.save();g.font='bold 10px Georgia';g.lineJoin='round';const used=[];
  for(const r of rows){const x=256+(r.entry[0]-s.x)*512/span,z=256+(r.entry[2]-s.y)*512/span;if(x<7||x>505||z<7||z>505)continue;
   g.fillStyle='#85e4ff';g.strokeStyle='#172329';g.lineWidth=2;g.fillRect(x-4,z-4,8,8);g.strokeRect(x-4,z-4,8,8);
   if(span>512)continue;
   const label=officeTitle(r),w=g.measureText(label).width,xx=Math.max(4,Math.min(508-w,x+8));let yy=Math.max(14,Math.min(502,z-8));
   while(used.some(b=>xx<b.x+b.w+3&&xx+w>b.x-3&&Math.abs(yy-b.y)<12)&&yy<490)yy+=13;
   used.push({x:xx,w,y:yy});g.lineWidth=3;g.strokeText(label,xx,yy);g.fillText(label,xx,yy)
  }g.restore()
 }
 function chapterTarget(id){if(!id)return null;if(id.startsWith('office:')){const a=globalThis.iw07Network?.census?.sites[id.slice(7)];return a&&{id,name:a.name+' · '+a.town,entry:[a.x+.5,a.y,a.z+.5]}}return (globalThis.iw07Network?.pois?.sites||[]).find(r=>r.id===id)}
 function chapterRows(id){return (globalThis.iw07Network?.pois?.sites||[]).filter(r=>r.category==='guild-'+id)}
 function chapterList(id){const publicHall=!!globalThis.LivingOrdersKernel?.BY_ID[id]||['academy','arms','mineralogy','aethercorp',...MaxxiaAmusements.FACTIONS.map(f=>f.id)].includes(id),visible=r=>publicHall||get().member(id)||!r.office&&POI.discovered(r),distance=r=>Math.hypot(r.entry[0]-s.x,r.entry[2]-s.y);
  const rows=rs=>rs.filter(visible).sort((a,b)=>distance(a)-distance(b)).map(r=>'<div style="margin:5px 0;padding:5px;border-bottom:1px solid #66552e"><b>'+esc(r.name)+'</b> · '+Math.round(distance(r))+' m<br><small>X '+Math.round(r.entry[0])+'　Z '+Math.round(r.entry[2])+'</small> '+button('Mark on map',()=>markChapter(r.id,true))+'</div>').join('');
  const offices=rows(officeRows(id)),grand=rows(chapterRows(id).filter(r=>r.urbanHall)),halls=rows(chapterRows(id).filter(r=>!r.urbanHall));
  return (grand?'<h3>'+(id==='aethercorp'?'City showrooms and headquarters':'Grand city halls')+'</h3>'+grand:'')+(offices?'<h3>Admissions and recruiting offices</h3>'+offices:'')+(halls?'<h3>Country halls and sanctuaries</h3>'+halls:'')||'<p>No revealed chapters. Ask local contacts in a Normal world containing the guilds.</p>'
 }
 function chapterWindow(id){windowUI('chapterRegister',by.get(id).name+' · chapter directory',()=>chapterList(id)+button('Back',()=>Meridian.open('factions')))}
 // The registry uses the existing faction IDs and regional metadata. This
 // classification is presentation-only; memberships, ranks, and save data are unchanged.
 const categories=[
  ['Imperial institutions',[
   ['Magic and scholarship','academy letters apothecaries'],
   ['Military, law and intelligence','arms legion secret writbound'],
   ['Craft, trade and civic services','coopers merchants smiths weavers innkeepers imperial-post chancery mineralogy aethercorp'],
   ['Clandestine guilds','unseen veiled']]],
  ['Faiths and religious orders',[
   ['Imperial Nine and Ascension',LivingOrdersKernel.FAITHS.filter(f=>f.kind!=='provincial').map(f=>f.id).join(' ')],
   ['Provincial religions',LivingOrdersKernel.FAITHS.filter(f=>f.kind==='provincial').map(f=>f.id).join(' ')],
   ['Temples, chantries and shrines','turning-hour last-door rose-window measured-word wandering-wind open-hand honest-measure'],
   ['Monastic communities','still-sky']]],
  ['Supernatural societies',[
   ['Bloodlines and night societies','chalcedon-line twin-tempest-line stillfang-line veilwraith-line wayfarer-revenants cinderfrost-line mercy-of-night swiftvein-line'],
   ['Esoteric circles','sable-lexicon quiet-dead returning-witness']]],
  ['Independent associations',[
   ['Games, competition and leisure',MaxxiaAmusements.FACTIONS.map(f=>f.id).join(' ')],
   ['Political and civic leagues','uncrowned open-road soldiers-oath provincial-banner veiled-gate remnant-crown aerie-concord forge-tide frontier-mutual provincial-advocate'],
   ['Adventurers and antiquarians','delvers antiquarians']]]
 ];
 function groups(){
  const used=new Set(),result=[];
  const add=(title,subs)=>{const rows=[];for(const [name,ids] of subs){const list=ids.map(id=>by.get(id)).filter(d=>d&&!used.has(d.id));for(const d of list)used.add(d.id);if(list.length)rows.push({name,list})}if(rows.length)result.push({title,rows})};
  for(const [title,subs] of categories.slice(0,2))add(title,subs.map(([name,ids])=>[name,ids.split(' ')]));
  const regions=[...new Set(defs.flatMap(d=>d.regions))].sort((a,b)=>a==='Malidor Heartlands'?-1:b==='Malidor Heartlands'?1:a.localeCompare(b));
  add('Provincial factions',regions.map(region=>[region,defs.filter(d=>d.regions.includes(region)).map(d=>d.id)]));
  for(const [title,subs] of categories.slice(2))add(title,subs.map(([name,ids])=>[name,ids.split(' ')]));
  add('Maritime institutions',[['Mariners and naval companies',['sea-fishers','sea-merchants','sea-patrol','sea-corsairs','sea-salvage']]]);
  add('Other institutions',[['Unclassified',defs.filter(d=>!used.has(d.id)).map(d=>d.id)]]);
  return result
 }
 function book(){
  const e=get(),member=d=>e.member(d.id),count=list=>list.filter(member).length;
  const label=(name,n,m)=>esc(name)+' <small style="color:#cbb99a">('+n+(m?' · '+m+' joined':'')+')</small>';
  const section=(key,title,content,defaultOpen,level)=>'<details class="gfGroup gfLevel'+level+'" data-faction-group="'+esc(key)+'" '+((expanded.has(key)?expanded.get(key):defaultOpen)?'open':'')+'><summary>'+title+'</summary><div class="gfGroupBody">'+content+'</div></details>';
  const row=d=>{const m=e.state.members[d.id];return '<div class="gfEntry" data-faction-id="'+esc(d.id)+'"><b>'+esc(d.name)+'</b> · '+(member(d)?'<strong style="color:#acdb8b">'+esc(d.ranks[m.rank])+'</strong>':d.enabled?'Contact a member':'Future chapter')+' · standing '+e.rep(d.id)+'<br><small>'+esc(d.skills.join(', '))+(d.regions.length?' · '+esc(d.regions.join(', ')):'')+'</small> '+((d.chapterBatch===2)?button('Chapter directory',()=>chapterWindow(d.id)):'')+'</div>'};
  const sorted=list=>list.slice().sort((a,b)=>Number(member(b))-Number(member(a))||Number(b.enabled)-Number(a.enabled)||a.name.localeCompare(b.name));
  return button('Realm allegiance and titles',()=>MaxxiaRealms.register())+button('Faith and devotion',()=>LivingOrders.faithBook())+'<p>Membership and rank register · '+defs.length+' institutions · '+count(defs)+' joined.<br><small>Expand a category or province to see its factions, ranks and chapter directories.</small></p>'+groups().map(g=>{
   const all=g.rows.flatMap(a=>a.list),joined=count(all),category='category:'+g.title;
   return section(category,label(g.title,all.length,joined),g.rows.map(r=>section(category+'/'+r.name,label(r.name,r.list.length,count(r.list)),sorted(r.list).map(row).join(''),count(r.list)>0,2)).join(''),joined>0||g.title==='Imperial institutions',1)
  }).join('')
 }
 function bind(root){root.querySelectorAll('[data-faction-group]').forEach(el=>el.addEventListener('toggle',()=>expanded.set(el.dataset.factionGroup,el.open)))}

 function trainingFee(a){const id=forName(a?.faction||a?.b?.faction),m=id&&get().state.members[id];return m?.status==='active'?(m.rank>=5?5:10):15}
 function fence(a,live){const id=forName(a.faction);if(id!=='unseen'||!get().member(id)||get().state.members[id].rank<1||!live())return;const day=Math.floor(time()/1440),key='fence.'+a.id,ledger=GQ.get().state.flags[key]??{day,purse:150};if(ledger.day!==day){ledger.day=day;ledger.purse=150}GQ.get().state.flags[key]=ledger;
  const sale=x=>Math.max(1,Math.floor(MI.price(CAT,x,false,s.skills.Mercantile)*.6));
  windowUI('guildFence','Unseen Hand · private exchange',()=>'<p>Today’s purse: '+ledger.purse+' gold. Stolen goods only; one unit per transaction.</p>'+s.inventoryState.inventories.bag.instanceIds.map(uid=>s.inventoryState.instances[uid]).filter(x=>x.stolen&&!x.boundQuestId&&!Object.values(s.inventoryState.equipment).includes(x.uid)).map(x=>button(esc(CAT.templates[x.templateId].displayName)+' · '+sale(x)+' gold',()=>{if(!live()||!get().member(id))return;const st=MI.clone(s.inventoryState),r=st.instances[x.uid];if(!r)return;const n=sale(r);if(!r.stolen||r.boundQuestId||n>ledger.purse||!st.inventories.bag.instanceIds.includes(r.uid))return;if(--r.quantity===0){delete st.instances[r.uid];st.inventories.bag.instanceIds=st.inventories.bag.instanceIds.filter(k=>k!==r.uid)}st.gold+=n;st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);s.inventoryState=st;ledger.purse-=n;spatialInvalidateInventory();EN.invalidate();updateHUD();checkpoint();fence(a,live)},sale(x)>ledger.purse)).join('')+button('Back',()=>Voices.start(a)))
 }
 function service(a,k,rank=0){const id=forName(a?.faction);return !!id&&!!by.get(id)?.chapterBatch&&get().member(id)&&k in (by.get(id).serviceRanks??{})&&get().state.members[id].rank>=Math.max(rank,by.get(id).serviceRanks[k])}
 return {get,validate,forName,member,adjust,dialogue,book,groups,bind,trainingFee,service,fence,chapterRows,officeRows,chapterTarget,localOfficeDirections,markChapter,mapOffices,permitted:(id,rank=0)=>member(id)&&get().state.members[id].rank>=rank}
})();
Meridian.register({id:'factions',label:'Factions',icon:'character',rect:[33,10,48,78],render:()=>GF.book(),hidden:true});
