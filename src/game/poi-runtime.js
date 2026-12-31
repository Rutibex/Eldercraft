// IW14: discovery is per character; terrain, residents and reward rolls belong
// to the baked world. Native machine storage supplies the existing inventory UI.
const POI=(()=>{
 let graph=null,cacheIndex=new Map(),cartIndex=new Map(),entries=new Map(),leadCache=new Map(),elapsed=0,lastInventory=null
 const key=p=>p.join(','),flag=(kind,id)=>'poi.'+kind+'.'+id
 function sync(){
  const g=globalThis.iw07Network?.pois??null
  if(g===graph)return
  graph=g;cacheIndex=new Map();cartIndex=new Map();entries=new Map();leadCache=new Map();elapsed=0
  for(const r of g?.sites||[]){
   for(const d of r.design.devices||[])if(d.cart){const p=d.at.map((v,i)=>v+r.origin[i]);cartIndex.set(key(p),r.id+':cart:'+d.at.join('.'))}
   for(const d of r.design.devices||[])if(d.seed){const p=d.at.map((v,i)=>v+r.origin[i]);cacheIndex.set(key(p),{p,id:r.id+':crop:'+d.at.join('.'),items:[[d.seed,1]],kind:'cropBed'})}
   for(const a of r.caches){const spec=(r.design.caches??[]).find(c=>r.id+':'+c.id===a.id);cacheIndex.set(key(a.p),{...a,magic:spec?.magic??null,site:spec?.artifact||r.name})}
   const a=r.entry,k=(a[0]>>7)+','+(a[2]>>7);if(!entries.has(k))entries.set(k,[]);entries.get(k).push(r)
  }
 }
 const discovered=r=>!!s?.flags?.[flag('discovered',r.id)]
 function remembered(x=0,z=0,radius=Infinity){
  if(!globalThis.iw07Network?.pois?.wildernessVersion||!s?.flags)return [];
  const rows=[];
  for(const [k,v] of Object.entries(s.flags)){
   if(!v||!k.startsWith('poi.discovered.wild.'))continue;
   const id=k.slice('poi.discovered.'.length),[,i,j]=id.split('.');
   if(Math.abs(Number(i)*80+40-x)>radius+60||Math.abs(Number(j)*80+40-z)>radius+60)continue;
   const r=MaxxiaEngine.imperialPOIId?.(id);if(r)rows.push(r)
  }
  return rows
 }
 function dynamicCache(p){
  for(const r of [...(p[1]<0?(MaxxiaEngine.deepPOIs?.(...p,40,16)||[]):[]),...(p[1]<-65?(MaxxiaEngine.underworldSites?.(p[0],p[1],p[2],64)||[]):(MaxxiaEngine.imperialPOIs?.(p[0],p[2],64)||[]))]){
   for(const d of r.design.devices||[])if(d.seed&&key(d.at.map((v,i)=>v+r.origin[i]))===key(p))return {p,id:r.id+':crop:'+d.at.join('.'),items:[[d.seed,1]],kind:'cropBed'}
   for(const a of r.caches)if(key(a.p)===key(p)){
    const spec=(r.design.caches??[]).find(c=>r.id+':'+c.id===a.id);return {...a,magic:spec?.magic??null,site:r.name}
   }
  }
  return null
 }
 function ancestralUnlock(){const hit=MaxxiaEngine.aimSurface('selectable',4.5),r=hit?.cell&&UT.network().get(hit.cell);if(!r||r.kind!=='storage'||!iwActive())return false;sync();const c=cacheIndex.get(key(r.p))??dynamicCache(r.p);if(!c||c.magic||hash(c.id)%4!==0||s.flags[flag('stocked',c.id)]||s.flags['lv.unlocked.'+c.id])return false;s.flags['lv.unlocked.'+c.id]=true;stock(r);return true}
 function lock(r){if(!s||!iwActive()||r.kind!=='storage'||r.p[1]>=-7||r.p[1]>=-65&&!(MaxxiaEngine.deepPOIs?.(...r.p,16,10)||[]).some(a=>a.caches.some(c=>key(c.p)===key(r.p))))return false;sync();const c=cacheIndex.get(key(r.p))??dynamicCache(r.p);if(!c||c.magic||hash(c.id)%4!==0||s.flags[flag('stocked',c.id)]||s.flags['lv.unlocked.'+c.id])return false;const has=LVPerks.r('lock.kit')>0||MI.ids(s.inventoryState,'bag').some(uid=>s.inventoryState.instances[uid].templateId==='MX-LV-lockpick');const difficulty=20+hash(c.id)%40,n=LVTree.effective(s,'Lockpick'),chance=Math.max(8,Math.min(95,45+n-difficulty+Traits.bonus('Agility')+LVPerks.r('lock')*100));windowUI('lvLock','Locked treasure chest',()=>'<p>Lock difficulty '+difficulty+' · '+chance+'% chance with your Lockpick skill.</p>'+(!has?'<p>Carry a lockpick kit, available from adventurer provisioners.</p>':button('Pick lock',()=>{if(UT.network().get(r.p)!==r||Math.hypot(...r.p.map((v,i)=>v-MaxxiaEngine.position().feet[i]))>4.5)return play();if(!LVServices.once('Lockpick',c.id,.3*(1-LVPerks.cap('lock.cool',.75)),2)){note('The tumblers need a moment before another attempt.');return}if(Math.random()*100<chance){s.flags['lv.unlocked.'+c.id]=true;stock(r);checkpoint();UT04.open(r)}else{checkpoint();note('The lock resists. Try again after a short rest.');play()}}))+exitButton());return true}
 function stock(r){
  sync();if(r.p[1]<-65&&Math.hypot(...r.p.map((v,i)=>v-MaxxiaEngine.position().feet[i]))>4.5)return false;const c=cacheIndex.get(key(r.p))??(r.p[1]>=-7&&MaxxiaEngine.iw08Parcel?.(r.p[0],r.p[2])?null:dynamicCache(r.p));if(!c||!s||s.flags[flag('stocked',c.id)]||r.kind!==(c.kind||'storage')||!iwActive())return false
  let roll=hash((c.magic==='random'?MaxxiaEngine.imperialSeed():'artifact')+':'+c.id);if(c.uwLevel>0){const tier=c.uwLevel===2?85+roll%15:55+roll%45;roll=(Math.floor(roll/100)*100+tier)>>>0}const magic=c.magic?reward(c.magic,roll,c.site):null
  const stock=globalThis.MaxxiaRadiant?.salvageRemaining(c.id,c.items.slice())??c.items.slice();if(!c.magic&&r.kind==='storage')stock.push(...ITExpansion.extraLoot(c,r),...BookDistribution.loot(c,r));if(!c.magic&&r.kind==='storage'&&r.p[1]<-65&&(hash(c.id)%1000)<(1000/13+LVPerks.cap('cache.rare',.35)*1000)){const rare=['MX-LV-aether','MX-LV-powder','MX-LV-ironcuirass','MX-LV-ironhelm','MX-LV-spear','MX-LV-aether-cell','MX-LV-powder-charge'];const id=rare[hash(c.id+':LV08')%rare.length];if(CAT.templates[id])stock.push([id,id.endsWith('cell')||id.endsWith('charge')?6:1])}if(!c.magic&&r.kind==='storage'&&r.p[1]<-65&&LVPerks.r('cache.ammo')>0){const id=hash(c.id)%2?'MX-LV-aether-cell':'MX-LV-powder-charge';stock.push([id,Math.min(12,LVPerks.r('cache.ammo'))])}if(!UT04.seedDemo([[r,{},null,stock,magic?[magic]:[]]]))return false
  s.flags[flag('stocked',c.id)]=true;checkpoint();return true
 }
 function seedCart(r){
  sync();let id=cartIndex.get(key(r.p));if(!id)for(const site of [...(r.p[1]<0?(MaxxiaEngine.deepPOIs?.(...r.p,32,12)||[]):[]),...((r.p[1]<-65?MaxxiaEngine.underworldSites?.(r.p[0],r.p[1],r.p[2],64):MaxxiaEngine.imperialPOIs?.(r.p[0],r.p[2],64))||[])])for(const d of site.design.devices||[])if(d.cart&&key(d.at.map((v,i)=>v+site.origin[i]))===key(r.p))id=site.id+':cart:'+d.at.join('.');if(!id||!s||!iwActive()||s.flags[flag('stocked',id)])return false
  const f=flag('stocked',id);s.flags[f]=true
  if(!UT06.spawn(r.p,r.dir,true)){delete s.flags[f];return false}
  checkpoint();return true
 }
 const sceneKey=(r,d)=>'poi.scene.'+r.id+':'+d.id;
 const safeText=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n&&!/[<>\x00-\x08\x0b-\x1f\x7f]/.test(v);
 function validStoryItem(x){
  const d=x.metadata.poiDocument,l=x.metadata.poiLabel;
  return (l===undefined||safeText(l,64))&&(d===undefined||x.templateId==='MX-B001'&&x.quantity===1&&Object.keys(d).length===5&&safeText(d.site,100)&&safeText(d.id,40)&&safeText(d.title,88)&&safeText(d.text,1800)&&safeText(d.location,100));
 }
 function documentMeta(r,d){return {poiDocument:{site:r.id,id:d.id,title:d.title,text:d.text,location:r.name}}}
 function sceneRows(x,y,z,radius=36){
  sync();const rows=[...(y<0?(MaxxiaEngine.deepPOIs?.(x,y,z,radius,18)||[]):[]),...(y<-65?[]:(MaxxiaEngine.imperialPOIs?.(x,z,radius)||[]))];
  for(let i=Math.floor((x-radius-20)/128);i<=Math.floor((x+radius+20)/128);i++)for(let j=Math.floor((z-radius-20)/128);j<=Math.floor((z+radius+20)/128);j++)rows.push(...(entries.get(i+','+j)||[]));
  return [...new Map(rows.filter(r=>(r.design.story||ITExpansion.modernSite(r))&&Math.hypot(x-r.origin[0],z-r.origin[2])<radius+55&&Math.abs(y-r.origin[1])<35).map(r=>[r.id,r])).values()]
 }
 function documentAt(r){
  for(const site of sceneRows(...r.p,12))for(const d of site.design.story?.documents||[])if(d.at.every((v,i)=>v+site.origin[i]===r.p[i]))return {site,d}
  return null
 }
 function stockDocument(r){
  const q=documentAt(r);if(!q||s.flags[sceneKey(q.site,q.d)]||r.kind!=='lectern'||(s.inventoryState.inventories[UT04.id(r.p)]?.instanceIds.length??0)>0)return false;
  if(!UT04.seedDemo([[r,{},null,[],[{base:'MX-B001',metadata:documentMeta(q.site,q.d)}]]]))return false;
  s.flags[sceneKey(q.site,q.d)]=true;checkpoint();return true
 }
 function readLectern(r){
  stockDocument(r);const uid=s.inventoryState.inventories[UT04.id(r.p)]?.instanceIds.find(k=>s.inventoryState.instances[k]?.metadata?.poiDocument);
  return uid?BookServices.instance(uid,UT04.id(r.p),play,{access:()=>UT.network().get(r.p)===r&&Math.hypot(...r.p.map((v,i)=>v+.5-MaxxiaEngine.position().feet[i]))<4.2,stolen:!!Interaction.fixtureOwner(r),source:'On lectern',take:()=>UT04.takeDisplayed(r,uid)}):false
 }
 function storySite(id){sync();return StartScenario.siteForId(id)??graph?.sites.find(r=>r.id===id)??(id.startsWith('deep.')?MaxxiaEngine.deepPOIId?.(id):null)??MaxxiaEngine.imperialPOIId?.(id)??null}
 function related(site){
  const t=site?.design?.story?.thread;if(!t)return null;if(leadCache.has(site.id))return leadCache.get(site.id);
  const [x,,z]=site.entry,rows=[...(MaxxiaEngine.imperialPOIs?.(x,z,180)||[]),...(graph?.sites||[])];
  const match=rows.filter(r=>r.id!==site.id&&r.province===site.province&&r.design.story?.thread?.id===t.id&&r.design.story.family!==site.design.story.family)
   .sort((a,b)=>Math.hypot(a.entry[0]-x,a.entry[2]-z)-Math.hypot(b.entry[0]-x,b.entry[2]-z))[0]??null;leadCache.set(site.id,match);if(leadCache.size>128)leadCache.delete(leadCache.keys().next().value);return match
 }
 function readyConclusion(site){const v=site?.design?.story?.resolution;return !!v&&v.clues.every(id=>s.flags['poi.read.'+site.id+':'+id])}
 function conclude(site){
  if(!readyConclusion(site)||s.flags['poi.resolved.'+site.id])return false;
  s.flags['poi.resolved.'+site.id]=true;const text=site.design.story.resolution.text;FieldBook.story({site:site.id,id:'conclusion',title:'Conclusion - '+site.name,text,location:site.name});mark('Perception');GQ.event('read',{id:site.id+':conclusion',site:site.id});checkpoint();note('Local history recorded');return true
 }
 function markLead(site,lead){
  if(!lead||related(site)?.id!==lead.id)return false;
  s.flags[flag('discovered',lead.id)]=true;
  FieldBook.story({site:site.id,id:'lead',title:'Related lead - '+lead.name,text:'The provincial dossier '+site.design.story.thread.title+' also contains an account from '+lead.name+'. Its location has been added to the map.',location:site.name});
  checkpoint();note('Map updated: '+lead.name);return true
 }
 function readItem(uid,backTo=play,take=null,options={}){
  const x=s.inventoryState.instances[uid],d=x?.metadata?.poiDocument;if(!d||!validStoryItem(x))return false;
  const access=()=>s.inventoryState.instances[uid]?.metadata?.poiDocument?.site===d.site&&(options.access?.()??true);
  const key='poi.read.'+d.site+':'+d.id,site=d.site.startsWith('lo.site:')?null:storySite(d.site);
  return BookServices.document({title:d.title,text:d.text,location:d.location,status:'Account recorded'},{access,back:backTo,take,stolen:!!options.stolen,source:options.source??d.location,
   onRead:()=>{if(!s.flags[key]){s.flags[key]=true;FieldBook.story(d);GQ.event('read',{id:d.site+':'+d.id,site:d.site,document:d.id});checkpoint()}},
   extra:refresh=>{const lead=related(site);return (readyConclusion(site)?s.flags['poi.resolved.'+site.id]?'<p>'+esc(site.design.story.resolution.text)+'</p>':button('Record conclusion',()=>{if(access()){conclude(site);refresh()}}):'')+
   (lead&&!s.flags[flag('discovered',lead.id)]?button('Mark related lead: '+esc(lead.name),()=>{if(access()){markLead(site,lead);refresh()}}):'')}
  })
 }
 function seedScenes(rows,feet){
  if(!MaxxiaEngine.mxRead||!MaxxiaEngine.floorSurface)return 0;
  let st=null,seeded=[],privateUIDs=[],jobs=0;
  for(const r of rows){
   const story=r.design.story??{};if(!r.underworld&&!r.design.story&&!ITExpansion.modernSite(r))continue;
   for(const d of [...(r.deepLandmark?[...(story.documents||[]).map(v=>({...v,doc:true})),...(story.props||[]),...Clutter.deepProps(r)]:r.underworld?Clutter.deepProps(r):[...(story.documents||[]).map(v=>({...v,doc:true})),...(story.props||[]),...ITExpansion.extraProps(r),...BookDistribution.props(r),...Clutter.storyProps(r)])]){
    if(jobs>=8)break;const k=sceneKey(r,d),p=d.at.map((v,i)=>v+r.origin[i]);if(s.flags[k]||Math.hypot(p[0]+.5-feet[0],p[1]-feet[1],p[2]+.5-feet[2])>24)continue;
    const fixture=r.design.devices?.find(a=>a.kind==='lectern'&&a.at.join()===d.at.join());
    if(d.doc&&fixture){if(st)continue;const row=UT.network().get(p);if(row?.kind==='lectern'&&stockDocument(row))jobs++;continue}
    if(MaxxiaEngine.mxRead(p)!==0)continue;if(d.wall&&(![[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>{const q=[p[0]+dx,p[1],p[2]+dz],m=MaxxiaAetherstone.markerInfo(MaxxiaEngine.mxRead(q));return m?['storage','bookcase','barrel'].includes(m.kind):MaxxiaEngine.structureRead(q)?.solid})))continue;const f=MaxxiaEngine.floorSurface([p[0]+.5,p[1]+.65,p[2]+.5],1.7);
    if(!f?.support||f.position[1]<p[1]-.9||f.position[1]>p[1]+.25)continue;
    // Clone only once per admission, use ordinary physical piles, not scripted pickups.
    st??=MI.clone(s.inventoryState);const inv='pile:'+st.nextPile++,item=d.doc?'MX-B001':d.item,t=CAT.templates[item];if(!t)continue;
    MaxxiaItemCore.addInventory(st,inv,'pile',null,'player');st.piles.push({inventoryId:inv,mapId:'island',x:p[0]+.5,z:p[2]+.5,height:f.position[1]+.025,pose:null,mode:'billboard'});
    const meta=d.doc?documentMeta(r,d):d.label?{poiLabel:d.label}:{};
    try{const n=d.quantity??1;if(t.stackPolicy==='compatible')MaxxiaItemCore.issue(CAT,st,inv,item,{owner:'player',quantity:n,metadata:meta});else for(let i=0;i<n;i++)MaxxiaItemCore.issue(CAT,st,inv,item,{owner:'player',metadata:meta})}catch(e){console.warn('Story object failed admission',r.id,d.id,e);return 0}
    if(r.category?.startsWith('guild-')||r.npcs?.length&&/inn|market|shop|settlement|house|academy|guild|farm|temple/i.test([r.category,r.name,r.design.story?.family].join(' ')))privateUIDs.push(...st.inventories[inv].instanceIds);
    seeded.push(k);jobs++;
   }
  }
  if(st){try{st.revision++;MI.validate(CAT,st)}catch(e){console.warn('Story inventory invalid',e);return 0}for(const k of seeded)s.flags[k]=true;for(const uid of privateUIDs)s.flags['ia.owner.'+uid]=true;s.inventoryState=st;spatialInvalidateInventory();checkpoint()}
  return jobs;
 }
 function tick(dt){
  if(!s||!iwActive()||s.loc!=='island')return
  sync();if(!graph)return
  claimMagic();elapsed+=dt;if(elapsed<.6)return;elapsed=0
  const [x,y,z]=MaxxiaEngine.position().feet
  const sight=38+Math.floor(LVTree.effective(s,'Perception')*.12)+Math.min(45,LVPerks.r('discover')),rows=MaxxiaEngine.imperialPOIs?.(x,z,sight+7)||[];if(y>=-65)seedScenes(sceneRows(x,y,z),[x,y,z]);else seedScenes([...MaxxiaEngine.underworldSites(x,y,z,30),...(MaxxiaEngine.deepPOIs?.(x,y,z,30,20)||[])],[x,y,z])
  for(let i=Math.floor((x-sight)/128);i<=Math.floor((x+sight)/128);i++)for(let j=Math.floor((z-sight)/128);j<=Math.floor((z+sight)/128);j++)rows.push(...(entries.get(i+','+j)||[]))
  for(const r of rows){
   if(discovered(r)||Math.hypot(x-r.entry[0],z-r.entry[2])>sight||Math.abs(y-r.entry[1])>20)continue
   s.flags[flag('discovered',r.id)]=true;LV.used('Perception');note('Discovered '+r.name);checkpoint()
  }
 }
 // Stable seed-based equipment rewards. Metadata stores only the recipe identity;
 // the normal EN01 binding is attached to the very same physical UID when carried.
 const hash=text=>{let h=2166136261;for(const c of text)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
 const bases=['MX-D-sword','MX-D-staff','MX-D-silverring','MX-D-ironcuirass','MX-I163']
 const nouns=['Blade','Sceptre','Signet','Cuirass','Mantle']
 const mods=['Strength','Agility','Willpower','Intelligence','Luck','Speed','protection','resist-fire','resist-frost','resist-shock','manaRate','healthRate']
 // Regional masterworks have fixed host, title and concrete enchantment effects.
 const signature={
 'Crownward Signet':[2,'protection',10,'III.003','Imperial Aegis',24,'self',60],
 'Sporekeeper Mantle':[4,'healthRate',3,'III.075','Symbiotic Renewal',38,'self',0],
 'Kestrelflight Sceptre':[1,'Speed',12,'III.011','Featherfall',25,'self',60],
 'Nine-Rivet Blade':[0,'resist-fire',30,'III.014','Forge Spark',30,'touch',0],
 'Deepforge Cuirass':[3,'Strength',15,'III.003','Mountain Ward',32,'self',60],
 'Floodwalker Signet':[2,'water-breathing',1,'III.002','Walk the Flood',20,'self',90],
 'Amberheart Mantle':[4,'fatigueRate',4,'III.077','Living Nectar',38,'self',0],
 'Last Toll Sceptre':[1,'Willpower',15,'III.101','Turn the Restless',30,'projectile',25],
 'Winterward Cuirass':[3,'resist-frost',40,'III.014','Winter Hearth',26,'projectile',0],
 'Tideglass Signet':[2,'water-breathing',1,'III.043','Deep Sight',25,'self',90],
 'Prismheart Sceptre':[1,'manaRate',4,'III.016','Prismatic Arc',35,'projectile',0],
 'Windward Mantle':[4,'Speed',10,'III.010','Lift of the Wind',20,'self',35]}
 const title=t=>t.replace(/[^a-zA-Z0-9 ._-]/g,'').slice(0,40)
 function reward(kind,seed,site){
  const idx=kind==='lantern'?1:kind==='named'&&signature[title(site)]?signature[title(site)][0]:seed%bases.length
  const m={kind,seed,site:title(site)}
  return {base:bases[idx],metadata:{poiMagic:m}}
 }
 function validMagic(x){
  const m=x.metadata?.poiMagic
  return !m||m&&Object.keys(m).length===3&&['lantern','named','random'].includes(m.kind)&&Number.isInteger(m.seed)&&m.seed>=0&&m.seed<=4294967295&&typeof m.site==='string'&&m.site.length<=40&&title(m.site)===m.site&&x.quantity===1&&reward(m.kind,m.seed,m.site).base===x.templateId
 }
 function planMagic(m){
  const h=m.seed,idx=m.kind==='lantern'?1:h%bases.length
  const tier=m.kind==='named'?3:h%100<55?0:h%100<85?1:h%100<97?2:3
  const wear=(id,mod,value)=>({id,trigger:'wear',mod,value})
  const cast=(id,name,effect,power,cost,shape='self',duration=30)=>({id,name,trigger:'use',cost,mode:'single',rows:[{effect,power,shape,range:shape==='self'?0:16,width:.55,duration}]})
  if(m.kind==='named'&&signature[m.site]){
   const [host,mod,value,effect,powerName,power,shape,duration]=signature[m.site]
   const pulse=cast('arm07signature',powerName,effect,power,12,shape,duration)
   if(shape==='touch'&&host===0)pulse.trigger='strike'
   return {title:m.site,capacity:300,props:[wear('arm07gift',mod,value),pulse,wear('arm07grace','Luck',7)]}
  }
  if(m.kind==='named'&&m.site.startsWith('Relic of ')){
   const spellOptions=[['III.003','Sheltering Ward',26,45],['III.075','Restoring Grace',32,0],['III.041','Archivists Light',28,90],['III.002','Water Breath',20,60],['III.011','Featherfall',24,40]];
   const baseMod=mods[(h>>>8)%mods.length],other=mods.filter(v=>v!==baseMod)[(h>>>19)%(mods.length-1)],element=['III.014','III.015','III.016'][(h>>>5)%3],v=spellOptions[(h>>>12)%spellOptions.length];
   const pulse=idx===0?{...cast('pr-relic-strike','Relic Edge',element,23+h%8,6,'touch',0),trigger:'strike'}:idx===1?cast('pr-relic-bolt','Relic Bolt',element,25+h%10,8,'projectile',0):cast('pr-relic-spell',v[1],v[0],v[2],10,'self',v[3]);
   return {title:m.site,capacity:230+(h%5)*25,props:[wear('pr-relic-gift',baseMod,10+h%8),wear('pr-relic-second',other,4+(h>>>20)%5),pulse]}
  }
  if(m.kind==='lantern')return {title:'Archivists Lantern',capacity:360,props:[wear('arm07wisdom','Intelligence',15),wear('arm07well','manaRate',3),cast('arm07survey','Archivists Light','III.041',25,8,'self',90),cast('arm07mend','Keeper’s Mercy'.replace('’',"'"),'III.075',35,12)]}
  const element=['III.014','III.015','III.016'][(h>>>5)%3],power=9+tier*5;
  const prop=[wear('arm07gift',mods[(h>>>10)%mods.length],4+tier*4),idx===0?{...cast('arm07edge','Runic Edge',element,power,4,'touch'),trigger:'strike'}:cast('arm07pulse',idx===1?'Runic Bolt':'Restoring Grace',idx===1?element:'III.075',power,5,idx===1?'projectile':'self')]
  if(tier>=2)prop.push(wear('arm07grace','Luck',3+tier))
  const name=m.kind==='named'?title(m.site.slice(0,25)+' '+nouns[idx]):['Ash','Frost','Amber','Silver','Moon','Ember','Verdant','Violet'][(h>>>17)%8]+' '+nouns[idx]+' of '+['Warding','Wisdom','Dawn','the Deep','Fortune','Shadows'][(h>>>21)%6]
  return {title:name,capacity:90+tier*55,props:prop}
 }
 function magicName(x){const m=x?.metadata?.poiMagic;return m?planMagic(m).title:null}
 function claimMagic(){
  if(!s?.inventoryState||!s.en01)return
  const st=s.inventoryState;if(lastInventory===st)return;lastInventory=st
  let changed=false
  for(const uid of st.inventories.bag.instanceIds){const x=st.instances[uid],m=x?.metadata?.poiMagic;if(!m||!validMagic(x)||EN.lookup(uid))continue
   const p=planMagic(m),length=s.en01.bindings.length;try{const b=EN.bind(uid,p.capacity,p.props);b.title=p.title;b.sealed=false;EN.validate(s);delete x.metadata.poiMagic;changed=true;note('Found '+p.title)}catch(e){s.en01.bindings.length=length;EN.invalidate();console.warn('POI reward could not bind',e)}
  }
  if(changed){EN.invalidate();checkpoint()}
 }
 function reveal(){
  sync();const [x,y,z]=MaxxiaEngine.position().feet,near=[...(graph?.sites||[]),...(MaxxiaEngine.imperialPOIs?.(x,z,400)||[])].filter(r=>r.tier==='major'&&!discovered(r)&&Math.hypot(x-r.entry[0],z-r.entry[2])<=400).sort((a,b)=>Math.hypot(x-a.entry[0],z-a.entry[2])-Math.hypot(x-b.entry[0],z-b.entry[2]))[0]
  if(!near){note('The lantern finds no undiscovered site within 400 metres.');return false}
  s.flags[flag('discovered',near.id)]=true;note('The lantern reveals '+near.name);checkpoint();return true
 }
 function survey(reveal=false){
  reveal=dpDev()&&reveal;sync();if(!graph)return false
  const [x,y,z]=MaxxiaEngine.position().feet,deep=BuriedPOI.underground([x,y,z]),rows=[...new Map((deep?[...BuriedPOI.known([x,y,z],180,true),...(reveal?BuriedPOI.local([x,y,z],80,45):[])]:[...graph.sites,...remembered(),...(MaxxiaEngine.imperialPOIs?.(x,z,400)||[])]).map(r=>[r.id,r])).values()].sort((a,b)=>Math.hypot(x-a.entry[0],z-a.entry[2])-Math.hypot(x-b.entry[0],z-b.entry[2]))
  windowUI('poi-survey','Points of interest',()=>{
   let out=back()+'<p>'+(deep?'Underground discoveries · ':'')+rows.filter(discovered).length+' discovered locations'+(dpDev()?' / '+rows.length+' surveyed':'')+'.</p>'
   if(dpDev())out+=button(reveal?'Hide authoring coordinates':'Show authoring survey',()=>survey(!reveal))
   for(const r of rows){if(!reveal&&!discovered(r))continue;out+='<h3>'+esc(r.name)+'</h3><p>'+esc(r.category+' · '+r.province+' · '+r.layer)+' · '+Math.round(Math.hypot(x-r.entry[0],r.deepLandmark?y-r.entry[1]:0,z-r.entry[2]))+' m'+(r.deepLandmark?' · elevation '+r.entry[1]+' m':'')+(reveal?' · X '+r.entry[0]+' Y '+r.entry[1]+' Z '+r.entry[2]:'')+'</p>'}
   if(reveal){out+='<h3>Regional density budget</h3>';for(const [id,r] of Object.entries(graph.regions))out+='<p>'+esc(id)+' · '+r.landKm2+' km² · major '+r.majorPlaced+'/'+r.majorTarget+' ['+r.majorCapacity+' capacity], minor '+r.minorPlaced+'/'+r.minorTarget+' ['+r.minorCapacity+' capacity]</p>'}
   return out
  });return true
 }
 return {ancestralUnlock,lock,sync,stock,seedCart,seedScenes,sceneRows,storySite,related,readyConclusion,conclude,markLead,validStoryItem,readItem,readLectern,stockDocument,tick,discovered,remembered,survey,reward,validMagic,planMagic,magicName,claimMagic,reveal,sites:()=>{sync();return graph?.sites||[]}}
})();globalThis.MaxxiaPOI=POI
