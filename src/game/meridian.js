
// UI01. Only window preferences live outside the character save.
const Meridian=(()=>{
 const gates=['Old testing grounds','Kestrel Island','Interface Hall','Witness Court','Practice arena','Kestrel Academy','Foundry'],stations=['Supply chest','Merchant','Spell lectern']
 const pads=[[1188.5,5,1200.5],[2055.5,10,1191.5],[1632.5,10,1206.5],[1504.5,10,1206.5],[1504.5,10,1334.5],[1632.5,10,1334.5],[1504.5,10,1462.5],[1632.5,10,1456.5]]
 const area=()=>!s||s.loc!=='island'||utFlat()?-1:Math.abs(s.x-1632)<36&&Math.abs(s.y-1456)<28?7:Math.abs(s.x-1632)<21&&Math.abs(s.y-1328)<21?5:Math.abs(s.x-1504)<21&&Math.abs(s.y-1456)<21?6:Math.abs(s.x-1504)<21&&Math.abs(s.y-1328)<21?4:Math.abs(s.y-1200)>42?-1:Math.abs(s.x-1504)<40?3:Math.abs(s.x-1632)<21?2:Math.abs(s.x-1200)<40?0:-1
 const near=i=>area()===2&&Math.hypot(s.x-(1624.5+i*8),s.y-1191.5)<2.1
 function travelTo(i){if(!dpDev()&&utMode()==='normal'){note('Use the Mark & Recall book or an Imperial transit post.');return false}if(utFlat())return UT.destinations();Stage03.reset();
  MS.stop()
  if(grip||mi20ActiveKind()||globalThis.MaxxiaCapsules?.mounted()){note('Put down the held object or dismount first.');return}
  motionCourse=false;mi22Selected=null;mi18OpenId=null;selectedPileId=null;cancelArsenal(true)
  MaxxiaEngine.relocate([...pads[i]],i===0?0:-Math.PI/2,-.08);syncVoxelPlayer();meResolveSpawn();resetMovementSample();play();FieldBook.arrive();checkpoint()
  chapter(i===3?'The Meridian':gates[i>=4?i-1:i],i===3?'Test nexus':'Home · Return to nexus')
 }
 function interactGate(auto=false){
  if(globalThis.MaxxiaCapsules?.mounted())return false;
  if(!dpDev()&&utMode()==='normal')return false;
  if(area()===3){
   for(let i=0;i<7;i++)if(Math.abs(s.x-1504.5-8*(i===6?3:i>3?2-i:i-1))<1.5&&Math.abs(s.y-1191.5)<(auto?.8:2.4)){travelTo(i>=3?i+1:i);return true}
  }
  if(auto)return false
  const merchant=NexusMarket.near()
  if(merchant){NexusMarket.open(merchant.i);return true}
  if(area()===6&&Academy.near()){Academy.talk(Academy.near());return true}
  if(area()===7)return MX.station()
  if(area()>=5&&Math.abs(s.y-(area()===5?1319.5:1447.5))<2.4&&Math.abs(s.x-pads[area()][0])<10){
   s.fatigue=12;s.sp=s.maxSP;updateHUD()
   if(area()===6)Craft.hall();else note('Fatigue restored · F ready · Hold and release while moving to compare attacks.')
   return true
  }
  if(near(0)){inventory(true);return true}
  if(near(1)){talk(null,0,'Welcome to the proving counter. Buy a supply or sell something from your pack.');return true}
  if(near(2)){open(2);return true}
  return false
 }
 // UI-N01: the rail is a registry, not a fixed list of buttons. Legacy numeric indices remain stable.
 const key='ui01.layout.3',oldKey='ui01.layout.2',railWidth=72,railGap=6
 const icons={
  constellation:'<path d="M3 20l5-10 6 4 7-11 M8 10l-4-7M14 14l6 6"/><circle cx="3" cy="20" r="1.7"/><circle cx="8" cy="10" r="1.7"/><circle cx="14" cy="14" r="1.7"/><circle cx="21" cy="3" r="1.7"/>',
  character:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3Z"/>',
  inventory:'<path d="M5 8h14l2 13H3Z M8 8V5a4 4 0 0 1 8 0v3 M8 13h8"/>',
  magic:'<path d="M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z M19 2v5 M16.5 4.5h5"/>',
  map:'<path d="M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3Z M9 2v17 M15 5v17"/>',
  crafting:'<path d="M3 20l9-9 M10 8l4 4 M10 8l4-4 5 5-4 4 M14 4l1-1 6 6-1 1"/><path d="M2 21l3 1 8-8-3-3Z"/>',
  machines:'<path d="M3 4h18v5l-7 6v5l-4-2v-3L3 9z"/><path d="M3 9h18M10 15h4"/><circle cx="18" cy="18" r="3"/><path d="M18 14v1m0 6v1m-4-4h1m6 0h1"/>',
  recipes:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  recall:'<path d="M3 4h8a3 3 0 0 1 3 3v14H6a3 3 0 0 1-3-3Z M6 4v17 M18 3l4 5-4 5-4-5Z M10 9h2 M10 13h2"/>',
  journal:'<path d="M4 3h12a4 4 0 0 1 4 4v14H7a3 3 0 0 1-3-3Z M7 3v18 M10 9h7 M10 13h7"/>',
  devices:'<path d="M8 3h8v5h5v8h-5v5H8v-5H3V8h5Z M9 9h6v6H9Z"/>',
  options:'<path d="M3 6h18 M3 12h18 M3 18h18"/><circle cx="8" cy="6" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="10" cy="18" r="2.5"/>',
  reset:'<path d="M5 8a8 8 0 1 1-1 7 M5 8V3 M5 8h5"/>',
  resume:'<path d="M9 4l11 8-11 8Z M3 4v16"/>',
  window:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18"/>'
 }
 const registry=[
  {id:'character',label:'Character',icon:'character',rect:[1,1,27,42],title:()=>s.name,render:()=>stats()},
  {id:'inventory',label:'Inventory',icon:'inventory',rect:[1,44,48,55],title:()=>s.equipped?materialName(s.inventoryState.instances[slotUID('weapon')]):'Inventory',render:()=>bag()},
  {id:'magic',label:'Magic',icon:'magic',rect:[29,1,20,42],title:()=>s.spell,render:()=>spells()},
  {id:'map',label:'Map',icon:'map',rect:[50,1,49,98],title:()=>iwOutside(s.x,s.y)?(world?'Imperial Atlas':(MaxxiaEngine.imperialInfo(s.x,s.y)?.name??'Superflat')):world?'Kestrel Island':Depths.nowRoom()?.name||PP.region(s.x,s.y),render:()=>chart()}
 ]
 const glyph=(id)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+(icons[id]||icons.window)+'</svg>'
 function defaultRect(d){const [x,y,w,h]=d.rect;return {x,y,w,h,pin:false,hide:!!d.hidden}}
 function defaults(){return registry.map(defaultRect)}
 let pairLayout=null;let layout=defaults(),selected='',tab='All',bagQuery='',world=false,localSpan=192,worldSpan=8192,mapLayer='terrain',history=[],speaker,owner,order=registry.map((_,i)=>i),focused=null,prefs={}
 function validPref(v,d){return v&&[v.x,v.y,v.w,v.h].every(Number.isFinite)&&v.w>0&&v.h>0?{x:v.x,y:v.y,w:v.w,h:v.h,pin:v.pin===true,hide:v.hide===true}:defaultRect(d)}
 try{const a=JSON.parse(localStorage.getItem(key));if(a&&typeof a==='object'&&!Array.isArray(a)){prefs=a;layout=registry.map(d=>validPref(a[d.id],d))}
 else {const old=JSON.parse(localStorage.getItem(oldKey));if(old?.length===4)layout=registry.map((d,i)=>validPref(old[i],d))}}catch{}
 function saveLayout(){if(pairLayout)return;try{prefs={...prefs,...Object.fromEntries(registry.map((d,i)=>[d.id,layout[i]]))};localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
 function register(d){if(!d||!/^[-a-z0-9]+$/.test(d.id)||registry.some(x=>x.id===d.id)||typeof d.label!=='string'||typeof d.render!=='function')throw Error('Invalid or duplicate field window');const entry={...d,rect:d.rect||[25,12,48,70],title:typeof d.title==='function'?d.title:()=>d.label,hidden:d.hidden!==false};if(entry.rect.length!==4||!entry.rect.every(Number.isFinite)||entry.rect[2]<=0||entry.rect[3]<=0)throw Error('Invalid field window rectangle');registry.push(entry);const revKey='layoutVersion:'+d.id,refresh=d.layoutVersion!==undefined&&prefs[revKey]!==d.layoutVersion;layout.push(refresh?defaultRect(entry):validPref(prefs[d.id],entry));order.push(registry.length-1);if(refresh){prefs[revKey]=d.layoutVersion;saveLayout()}if(page==='desk')open();return entry.id}
 const indexOf=id=>typeof id==='number'?id:registry.findIndex(d=>d.id===id)
 function compactDesk(){if(pairLayout)return false;return globalThis.MaxxiaDemo?.settings().desk==='compact'||innerWidth<1150||innerHeight<590}
 function workspace(){const W=innerWidth||1280,H=innerHeight||720,left=railWidth+railGap;return {left,top:6,W:Math.max(1,W-left-6),H:Math.max(1,H-78)}}
 function style(el,i,playing=false){
  const v=layout[i],r=workspace()
  if(playing){r.W+=r.left-6;r.left=6} else if(compactDesk()){Object.assign(el.style,{left:r.left+'px',top:r.top+'px',width:r.W+'px',height:r.H+'px'});return}
  const w=Math.min(r.W,Math.max(210,r.W*v.w/100)),h=Math.min(r.H,Math.max(156,r.H*v.h/100,r.H*(registry[i].minHeight?.()??0)/100))
  Object.assign(el.style,{left:r.left+Math.max(0,Math.min(r.W-w,r.W*v.x/100))+'px',top:r.top+Math.max(0,Math.min(r.H-h,r.H*v.y/100))+'px',width:w+'px',height:h+'px'})
 }
 function updateFocus(){panel.querySelectorAll('[data-win]').forEach(el=>{const i=+el.dataset.win;el.style.zIndex=10+order.indexOf(i);el.classList.toggle('ufocused',i===focused)});panel.querySelectorAll('[data-rail-window]').forEach(el=>{const i=+el.dataset.railWindow;el.dataset.focused=String(i===focused&&!layout[i].hide);el.dataset.visible=String(!layout[i].hide&&(!compactDesk()||i===focused));el.setAttribute('aria-pressed',String(!layout[i].hide&&(!compactDesk()||i===focused)));el.title=registry[i].label+(layout[i].hide?' · Open':i===focused?' · Minimize':' · Bring to front');el.setAttribute('aria-label',registry[i].label)})}
 function focus(i){if(!registry[i]||layout[i].hide)return;order=order.filter(j=>j!==i);order.push(i);focused=i;updateFocus()}
 function railClick(i){if(compactDesk())return open(i);if(layout[i].hide)return open(i);if(focused===i){layout[i].hide=true;saveLayout();return open()}focus(i)}
 function rail(){const item=(icon,label,attributes='')=>'<button type="button" class="urailBtn" '+attributes+' title="'+esc(label)+'" aria-label="'+esc(label)+'">'+glyph(icon)+'<small>'+esc((label==='Factions'?'Factions':label==='Quest book'?'Quests':({character:'Character',inventory:'Pack',magic:'Magic',map:'Map',recipes:'Recipes',crafting:'Craft',machines:'Machines',recall:'Recall',journal:'Journal',options:'Options',reset:'Reset',resume:'Resume'})[icon]||label))+'</small></button>'
  return '<nav class="urail" aria-label="Window selection"><div class="urailBrand" title="Maxxia · Field windows"><span>✦</span></div><div class="urailWindows">'+registry.map((d,i)=>d.transient&&layout[i].hide?'':item(d.icon||d.id,d.label,'data-rail-window="'+i+'" aria-pressed="'+!layout[i].hide+'"')).join('')+'</div><div class="urailAux">'+item('constellation','Constellations','data-rail-action="constellation"')+item('journal','Journal / field archive','data-rail-action="journal"')+item('options','Options','data-rail-action="options"')+'</div><div class="urailBottom">'+item('reset','Reset layout','data-rail-action="reset"')+item('resume','Resume · Tab / Esc','data-rail-action="resume"')+'</div></nav>'
 }
 const row=(a,b,tip='')=>'<div class="urow" title="'+esc(tip)+'"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>'
 const bar=(a,b,c,d)=>'<div class="ubar" style="--fill:'+Math.min(100,Math.max(0,b/c*100))+'%;--ink:'+d+'">'+esc(a)+'　'+hpDisplay(b)+' / '+c+'</div>'
 function stats(){
  return '<div class="ustats"><div>'+bar('Health',s.hp,s.maxHP,'#92372a')+bar('Magicka',s.sp,s.maxSP,'#324f92')+bar('Fatigue',Traits.display(),Traits.max(),'#346647')+row('Career',s.career)+row('People',RH.race().name)+row('Heritage',RH.heritage()?.name??'Unawakened')+button('Equipment by anatomy',Field.worn)+(RH.body().arms===4?button('Assign lower hand spells',RH.lowerMagic):'')+Traits.rows(row)+row('Armour',armorRating(),'Total armour rating')+row('Protection',protection()+'%','Physical mitigation before other effects')+row('Gold',s.gold)+'</div><div>'+[...s.groups,skillNames.filter(k=>!s.groups.flat().includes(k))].map((group,i)=>'<strong>'+['Major','Minor','Other'][i]+'</strong>'+group.map(k=>row(k,s.skills[k],k==='Enchanting'?Soul.info():k+' · Practice '+(s.progress[k]||0)+' / '+LV.threshold(s,k))).join('')).join('')+'</div></div>'
 }
 function spells(){
  const list=[['Spark',3,'Arcane strike'],['Mend',4,'Restore five health'],['Still Step',2,'Muffle footsteps'],...MaxxiaArcana.spells.map(x=>[x.name,x.cost,x.description]),...MS.entries()]
  return '<strong>Spells <small> · chance / cost</small></strong>'+button('Spellbook',()=>Craft.book())+(RH.body().arms===4?button('Assign lower hand spells',RH.lowerMagic):'')+(dpDev()?button('Arcane register',magicIndex):'')+list.map(([n,c,d])=>(RH.powerNames()[0]===n?'<strong>Ancestral powers · Once per day</strong>':'')+'<div title="'+esc(MS.info(n)+' · '+d)+'" data-spell="'+esc(n)+'" class="uspell '+(s.spell===n?'uselected':'')+'">'+button(esc(n)+' <b>'+(RH.powerRecord(n)?esc(RH.powerStatus(n))+' / 1/day':MS.chance(n)+'% / '+MS.costText(n))+'</b>',()=>{s.spell=n;MX.manual();open(2)})+'</div>').join('')+EN.section()+'<strong>Active effects</strong>'+(MS.activeText()+mi13StatusText()+mi15Status()||'None')+'<p>Backspace · Spellbook · Drag to belt · R ready</p>'
 }
 function tip(x){
  if(!x)return '';
  const d=materialStats(x),t=CAT.templates[x.templateId],raw=AL01.ingredients[x.templateId],name=materialName(x),qty=x.quantity||1;
  const stock=t.tags.includes('craftMaterial')&&MaxxiaAgriculture.PROFILES.find(p=>p.seed===x.templateId);
  const category=raw?'Alchemy ingredient':stock?'Propagation stock':t.tags.includes('craftMaterial')?'Crafting material':mi23Category(x),quality=raw&&x.metadata.quality?'Grade: '+mi12Quality(x.metadata.quality):'';
  const slots=raw?'':Field.describe(x),description=(stock?'Cultivate '+stock.name+' · '+(stock.fish?'Use at a breeding pond.':stock.kind==='hive'?'Use with an apiary.':stock.exotic?'Use in its cultivation apparatus.':stock.kind==='aquatic'?'Use at a water garden.':'Use with a suitable growing bed.') :MaxxiaTip.flatten(materialDescription(x))).replace(/ \(reserved\)| \(future social use\)/g,''),enchantment=MaxxiaTip.flatten(EN.describe(x.uid));
  const rows=[name,category+' · '+(d.weightGrams/1000).toLocaleString('en-US',{maximumFractionDigits:3})+' kg · Base value: '+d.baseValue+' gold',qty>1?'Quantity: '+qty+' · Total '+(d.weightGrams*qty/1000).toLocaleString('en-US',{maximumFractionDigits:3})+' kg':'',quality,
   d.maxCondition!==null&&d.maxCondition!==undefined?'Condition '+d.condition+'/'+d.maxCondition:'',d.armor?'Armour '+d.armor:'',raw?'Known effects: '+AL01.visible(s,x.templateId).map(e=>e?.name||'???').join(' · '):'',
   slots&&!description.includes(MaxxiaTip.flatten(slots))?slots:'',enchantment,description];
  return MaxxiaTip.lines(rows.join('\n')).join('\n')
 }
 function bag(){
  const st=s.inventoryState,items=invIds('bag').map(k=>st.instances[k]),tabs=[...Field.tabs,"Kit"]
  if(!tabs.includes(tab))tab='All'
  const shown=items.filter(x=>(tab==='All'||Field.group(x)===tab)&&(!bagQuery||materialName(x).toLowerCase().includes(bagQuery.toLowerCase())))
  if(!shown.some(x=>x.uid===selected))selected=shown[0]?.uid
  const x=st.instances[selected],act=op=>inventory(false,{op,key:selected,n:amount(x)})
  return '<div class="ubag"><section data-wear>'+paperDoll(()=>open(1))+bar('kg',Math.round(invWeight('bag')/100)/10,st.inventories.bag.capacity/1000,'#394879')+'</section><div><div class="utabs">'+tabs.map(t=>button(esc(t),()=>{tab=t;open(1)},t===tab)).join('')+'</div><div class="dp-pack-search"><input id="dpPackQuery" aria-label="Find item in pack" placeholder="Find item…" value="'+esc(bagQuery)+'" maxlength="60">'+button('Find',()=>{bagQuery=$('dpPackQuery').value.trim();open(1)})+(bagQuery?button('Clear',()=>{bagQuery='';open(1)}):'')+'</div><div class="ugrid">'+shown.map(y=>'<button draggable="true" data-uid="'+esc(y.uid)+'" title="'+esc(tip(y))+'" class="'+(Object.values(st.equipment).includes(y.uid)?'uworn ':'')+(selected===y.uid?'uselected':'')+'">'+uiImage(materialIcon(y))+mi15Overlay(y)+'<small>'+(y.quantity>1?y.quantity:'')+'</small></button>').join('')+(['All','Kit'].includes(tab)&&!bagQuery?MX.supply():'')+(!shown.length&&bagQuery?'<p class="dp-empty">No matching items.</p>':'')+'</div><div class="ufoot">'+(x?'<div>'+esc(materialName(x))+'</div>'+button('Use / equip',()=>act('use'))+button('Details',()=>act('details'))+'<input id="ucount" type="number" min="1" max="'+x.quantity+'" value="1" title="Quantity to drop"><span data-ground>'+button('Drop',()=>act('drop'))+'</span>':'')+button('Worn',()=>Field.worn())+button('Mark book',()=>open('mark-recall'))+button('Alchemy',()=>AL03.open())+(mi20CartAccess()?button('Cart',()=>Field.container('cart','Cart',mi20CartAccess)):'')+'</div></div></div>'
 }
 function amount(x){return Math.max(1,Math.min(x.quantity,Math.floor(Number($('ucount')?.value)||1)))}
 function chart(){
  const imperial=iwActive()&&!utFlat(),under=UWMap.active()&&!world,span=world?worldSpan:localSpan;
  const change=n=>{if(world)worldSpan=n;else localSpan=n;open(3)};
  return '<div class="umap dp-map"><canvas width="512" height="512" id="uplan" aria-label="Map of surrounding lands"></canvas><div class="dp-map-actions">'+button('Local',()=>{world=false;open(3)},!world)+button('World',()=>{world=true;open(3)},world)+(imperial&&!under?button('−',()=>change(Math.min(world?16384:1024,span*2)),span>=(world?16384:1024))+button('+',()=>change(Math.max(world?1024:96,span/2)),span<=(world?1024:96))+button(mapLayer==='terrain'?'Provinces':'Terrain',()=>{mapLayer=mapLayer==='terrain'?'provinces':'terrain';open(3)})+(globalThis.iw07Network?.realms?button('Realms',()=>{mapLayer='realms';open(3)},mapLayer==='realms'):'')+(globalThis.iw07Network?.landscapeVersion===1?button('Biomes',()=>{mapLayer='biomes';open(3)},mapLayer==='biomes')+button('Waters',iwLakeDirectory):''):'')+button('Details',()=>under?UWMap.menu():imperial?iwMap(null,span,mapLayer):world?veyrMap():mapWindow())+(imperial&&!under?button('Dungeon gates',UWMap.directory):'')+button('Note',()=>FieldBook.newNote(true))+button('Journal',dpJournal)+'</div>'+(imperial&&!under?'<div class="dp-legend"><span><i class="dp-dot gold"></i> Site</span><span><i class="dp-dot violet"></i> Dungeon</span><span><i class="dp-dot blue"></i> Guild</span><span><i class="dp-dot cyan"></i> Mark</span><span>◇ Nearby · ◆ Discovered</span></div>':'')+UWMap.controls()+'</div>'
 }
 function draw(c){
  if(!c)return
  if(UWMap.active()&&!world)return UWMap.draw(c);
  if(utFlat()){let g=c.getContext('2d');g.fillStyle='#63874c';g.fillRect(0,0,512,512);g.fillStyle='#ffefb2';g.fillText('Superflat · '+Math.round(s.x)+', '+Math.round(s.y),12,22);MarkRecall.map(g,x=>256+(x-s.x)*512/192,z=>256+(z-s.y)*512/192);g.fillStyle='#ffefb2';g.fillRect(254,254,4,4);return;}if(iwOutside(s.x,s.y))return iwMap(c,world?worldSpan:localSpan,mapLayer);
  if(world)return veyrMap(c)
  const deep=Depths.nowRoom()
  if(deep){c.width=c.height=560;return Depths.chart(deep,c)}
  if(Math.abs(s.x-2055)<68&&Math.abs(s.y-1200)<41){c.width=840;c.height=510;return brackenfordChart(c)}
  const a=area(),g=c.getContext('2d'),cx=a<0?s.x:pads[a][0],cz=a<0?s.y:a>=6?1456.5:a>=4?1328.5:1200.5,q=a===7?6:a===2||a>=4?12:a<0?3:6,X=x=>256+(x-cx)*q,Y=y=>256+(y-cz)*q
  g.fillStyle='#142524';g.fillRect(0,0,512,512)
  if(a<0){
   for(let j=0;j<512;j+=4)for(let i=0;i<512;i+=4){
    const h=PP.vertex(cx+(i-256)/q,cz+(j-256)/q)
    g.fillStyle=h<1?'#285368':h<3?'#bda877':'hsl(93,22%,'+(23+h*.6)+'%)';g.fillRect(i,j,4,4)
   }
  }else{
   const r=(a===2||a>=4?17:a===3?35:32)*q
   g.fillStyle='#63543e';g.fillRect(256-r,256-r,2*r,2*r)
   g.strokeStyle='#948060';for(let i=-r;i<=r;i+=q*4){g.strokeRect(256+i,256-r,1,2*r);g.strokeRect(256-r,256+i,2*r,1)}
   g.textAlign='center';g.font='16px Georgia'
   if(a===7)MX.bays.forEach((name,j)=>{
    const [x,,z]=MX.origin(j),u=X(x+.5),v=Y(z+.5)
    g.fillStyle=j===MX.bay()?'#715535':'#302b26';g.fillRect(u-44,v-44,88,88)
    g.fillStyle='#ffe8ae';g.font='13px Georgia';g.fillText(name,u,v,84);g.fillStyle='#c1a3fa';g.fillRect(u-3,v+33,6,6)
   })
   if(a===4)for(const actor of Borough.all.filter(n=>n.b.court)){
    const [x,,z]=Borough.pos(actor);g.fillStyle=actor.store?'#fbc477':'#c2fff2';g.fillRect(X(x)-4,Y(z)-4,8,8);g.fillText(actor.name,X(x),Y(z)-10);g.fillText(actor.role,X(x),Y(z)+22)
   }
   if(a===3)for(const v of NexusMarket.people){
    g.fillStyle='#9ff4cd';g.fillRect(X(v.x)-3,Y(v.z)-3,6,6)
    g.fillText(v.i===16?"Bank":v.name,X(v.x),Y(v.z)-6,42)
   }
   const labels=a>=4?[]:a===0?['Objects','Course','Furniture']:a===3?gates:stations
   labels.forEach((label,i)=>{
    const x=a===0?[1191,1200,1210][i]:cx+(i===6?3:i>3?2-i:i-1)*8,y=a===0?1200:1191.5
    g.fillStyle=['#ff9975','#ffe29b','#91e1ee'][i];g.fillRect(X(x)-6,Y(y)-6,12,12)
    g.fillText((i+1)+'   '+label,256,365+i*22);g.fillText(i+1,X(x),Y(y)-13)
   })
  }
  g.fillStyle='#ffdf8d';g.fillText('N',252,22);FieldBook.marks(g,X,Y,'surface');MarkRecall.map(g,X,Y);g.translate(X(s.x),Y(s.y));g.rotate(s.a);g.beginPath();g.moveTo(13,0);g.lineTo(-8,7);g.lineTo(-4,0);g.lineTo(-8,-7);g.closePath();g.fill()
 }
 function restorePair(){if(!pairLayout)return;({layout,order,focused}=pairLayout);pairLayout=null}
 function openPair(id){
  const i=indexOf(id);if(i<0)return false;
  restorePair();pairLayout={layout,order,focused};layout=layout.map(v=>({...v,hide:true,pin:false}));order=order.slice();
  Object.assign(layout[1],{x:1,y:42,w:48,h:57,hide:false});Object.assign(layout[i],{x:51,y:42,w:48,h:57,hide:false});
  if(innerWidth<700){Object.assign(layout[1],{x:0,y:0,w:100,h:49});Object.assign(layout[i],{x:0,y:51,w:100,h:49})}else if(innerWidth<1000)for(const j of [1,i])Object.assign(layout[j],{y:16,h:83});
  open(i,['inventory']);return true
 }
 document.addEventListener('maxxia-modechange',()=>{if(page==='play'||page==='title'||page==='death')restorePair()});
 function open(front,also=[]){
  if(front!=null){front=indexOf(front);if(!registry[front])return false}
  if(owner!==s){owner=s;selected='';tab='All';bagQuery='';if(front!==3)world=false}
  const scroll=new Map([...panel.querySelectorAll('[data-win]')].map(el=>[el.dataset.win,{main:el.querySelector('main').scrollTop,grid:el.querySelector('.ugrid')?.scrollTop}]))
  for(const id of also){const i=indexOf(id);if(registry[i]&&i!==front){layout[i].hide=false;order=order.filter(j=>j!==i);order.push(i)}}
  if(front!=null){layout[front].hide=false;order=order.filter(i=>i!==front);order.push(front);focused=front;saveLayout()}
  if(focused===null||layout[focused]?.hide)focused=[...order].reverse().find(i=>!layout[i].hide)??null
  if(compactDesk()&&front==null&&page==='play'){focused=layout[1].hide?focused:1}
  windowUI('desk','Field windows',()=>rail()+layout.map((v,i)=>v.hide||compactDesk()&&focused!==i?'':'<section class="uw" data-win="'+i+'" data-window-id="'+esc(registry[i].id)+'" aria-label="'+esc(registry[i].label)+'"><header title="Drag to move · double-click to hide · Shift + double-click to enlarge"><button data-pin title="Keep visible in play" aria-label="Pin '+esc(registry[i].label)+'" aria-pressed="'+v.pin+'">'+(v.pin?'◆':'◇')+'</button><span>'+esc(registry[i].title())+'</span><button data-hide title="Minimize" aria-label="Minimize '+esc(registry[i].label)+'">×</button></header><main>'+registry[i].render()+'</main><i data-size></i></section>').join(''))
  panel.querySelectorAll('[data-rail-window]').forEach(el=>el.onclick=()=>railClick(+el.dataset.railWindow))
  const launch={constellation:()=>LVTree.open(),journal:()=>dpJournal(),options:()=>options(),reset:()=>{layout=defaults();order=registry.map((_,i)=>i);focused=null;saveLayout();open()},resume:play}
  panel.querySelectorAll('[data-rail-action]').forEach(el=>el.onclick=()=>launch[el.dataset.railAction]?.())
  panel.querySelectorAll('[data-win]').forEach(el=>{
   const i=+el.dataset.win,v=layout[i],h=el.querySelector('header')
   style(el,i)
   if(compactDesk()){el.querySelector('[data-size]').hidden=true;el.querySelector('[data-pin]').hidden=true;h.title='Click close to return to the game'}
   el.onpointerdown=()=>focus(i)
   el.querySelector('[data-pin]').onclick=()=>{v.pin=!v.pin;saveLayout();open(i)}
   const hide=()=>{if(compactDesk()||pairLayout&&registry[i].transient)return play();v.hide=true;saveLayout();open()}
   el.querySelector('[data-hide]').onclick=hide
   h.ondblclick=e=>{if(e.target.closest('button'))return;if(!e.shiftKey)return hide();if(v.old){const old=v.old;delete v.old;Object.assign(v,old)}else Object.assign(v,{old:{...v},x:0,y:0,w:100,h:100});saveLayout();open(i)}
   for(const handle of [h,el.querySelector('[data-size]')])handle.onpointerdown=e=>{
    if(compactDesk()||e.target.closest('button'))return
    const start=el.getBoundingClientRect(),r=workspace();handle.setPointerCapture(e.pointerId)
    handle.onpointermove=p=>{
     const dx=p.clientX-e.clientX,dy=p.clientY-e.clientY
     if(handle===h){v.x=100*(start.left-r.left+dx)/r.W;v.y=100*(start.top-r.top+dy)/r.H}
     else{v.w=100*Math.min(r.left+r.W-start.left,start.width+dx)/r.W;v.h=100*Math.min(r.top+r.H-start.top,start.height+dy)/r.H}
     style(el,i)
    }
    handle.onlostpointercapture=()=>{handle.onpointermove=null;const b=el.getBoundingClientRect();Object.assign(v,{x:(b.left-r.left)*100/r.W,y:(b.top-r.top)*100/r.H,w:b.width*100/r.W,h:b.height*100/r.H});saveLayout()}
   }
   const prev=scroll.get(el.dataset.win);if(prev){el.querySelector('main').scrollTop=prev.main;const grid=el.querySelector('.ugrid');if(grid&&prev.grid!=null)grid.scrollTop=prev.grid}
  })
  updateFocus()
  const packSearch=$('dpPackQuery');if(packSearch)packSearch.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();bagQuery=packSearch.value.trim();open(1)}}
  GF.bind(panel);MX.bind();draw(panel.querySelector('#uplan'));FieldBook.bind(panel.querySelector('#uplan'),world)
  panel.querySelectorAll('[data-uid]').forEach(el=>{
   const k=el.dataset.uid
   el.onclick=e=>{const x=s.inventoryState.instances[k];if(el.dataset.time&&performance.now()-Number(el.dataset.time)<400)return inventory(false,{key:k,op:'use'});if(selected===k){if(e.shiftKey)$('ucount').value=x.quantity;else if(e.ctrlKey)$('ucount').value=1;return;}selected=k;open(1);const next=Array.from(panel.querySelectorAll('[data-uid]')).find(b=>b.dataset.uid===k);if(next)next.dataset.time=performance.now();if(e.shiftKey)$('ucount').value=x.quantity}
   el.ondragstart=e=>{e.dataTransfer.setData('text/plain',k);e.dataTransfer.effectAllowed='move';const x=s.inventoryState.instances[k];if(x&&invIds('bag').includes(k)&&el.closest('[data-window-id=inventory]'))e.dataTransfer.setData('application/x-maxxia-pack-item',JSON.stringify({ref:'u:'+k,n:e.shiftKey?x.quantity:k===selected?amount(x):1,all:e.shiftKey}))}
  })
  globalThis.MaxxiaStackHand?.paint();
 }
 function talk(a,topic,line){Voices.start(a,line)}
 document.addEventListener('dragover',e=>{if(page==='desk')e.preventDefault()})
 document.addEventListener('drop',e=>{
  if(page!=='desk'||e.target.closest('#mxbar,.urail'))return
  e.preventDefault();const k=e.dataTransfer.getData('text/plain')
  const wear=e.target.closest('[data-wear]'),ground=e.target.closest('[data-ground]')||!e.target.closest('.uw,.urail')
  if(ground&&(e.dataTransfer.types.includes('application/x-maxxia-field-item')||e.dataTransfer.types.includes('application/x-maxxia-pack-item'))){try{const q=JSON.parse(e.dataTransfer.getData('application/x-maxxia-field-item')||e.dataTransfer.getData('application/x-maxxia-pack-item'));if(q.ref?.startsWith('m:')||q.ref?.startsWith('p:')){globalThis.MaxxiaFieldCarry?.drop(q.ref,q.n);return}}catch(err){note('Invalid physical drop.');return}}
  if(!invIds('bag').includes(k))return
  if(wear||ground)inventory(false,{key:k,op:wear?'wear':'drop',n:e.shiftKey?s.inventoryState.instances[k].quantity:k===selected?amount(s.inventoryState.instances[k]):1})
 })
 document.addEventListener('dblclick',e=>{const k=e.target.closest?.('[data-uid]')?.dataset.uid;if(page==='desk'&&k&&!e.target.closest('[data-uid]').dataset.time)inventory(false,{key:k,op:'use'})})
 function toggle(){if(page==='desk')play();else if(page==='play'&&!grip)open()}
 document.addEventListener('keydown',e=>{
  if(page==='desk'&&['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)&&e.code!=='Escape')return;
  if(!s||!['desk','play'].includes(page)||!$('vxDev').hidden||$('workDialog').open||e.repeat)return
  const k=e.code
  if(k==='Escape'&&page==='desk')play()
  else if(k==='Tab'||k==='F6'||k==='KeyI'&&(!e.shiftKey||!dpDev()))toggle()
  else if(k==='Home'&&dpDev()){if(utMode()==='normal')travelTo(3);else UT.destinations()}
  else if(page==='play'&&(!e.shiftKey||!dpDev())&&['KeyV','KeyM'].includes(k)){world=k==='KeyM';open(3)}
  // Capture-phase legacy shortcuts must not steal E from a mounted vehicle
  // or from an aimed deployed capsule in a testing district.
  else if(page==='play'&&['Enter','KeyE'].includes(k)&&(!grip||globalThis.MaxxiaCapsules?.mounted())&&globalThis.MaxxiaCapsules?.aimed()){}
  else if(dpDev()&&page==='play'&&area()===6&&e.shiftKey&&k==='KeyE'&&!grip){Academy.menu()}
  else if(page==='play'&&['Enter','KeyE'].includes(k)&&!grip&&interactGate()){}
  else return
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 document.addEventListener('contextmenu',e=>{if(s&&['desk','play'].includes(page))e.preventDefault()})
 window.addEventListener('resize',()=>{if(page==='desk')open()})
 let strip,pins,last=0,old='',miniTerrain=null,miniKey=null,miniOwner=null
 function frame(time){
  if(!document.body.appendChild)return
  if(!strip){
   strip=document.createElement('div');strip.id='ugates';pins=document.createElement('div');pins.id='upins';document.body.append(strip,pins)
  }
  pins.hidden=strip.hidden=page!=='play'||!s
  if(strip.hidden){old='';return}
  const a=!dpDev()&&utMode()==='normal'?-1:area()

  if(time-last<200)return
  last=time
  const inLab=a===2,i=stations.findIndex((_,j)=>near(j))
  const content=a===7?'ELEMENTAL FOUNDRY　·　'+MX.caption()+'　·　Shift + E · Magic / reset　·　Home':a===5?'PRACTICE ARENA　·　F weapon　·　Hold and release to test swings　·　E at counters to recover　·　Home':a===6?'KESTREL ACADEMY　·　E · Tutor / counter　·　Shift + E · Trials & library　·　Home':a===4?'<small>WITNESS COURT　 /　 E to talk · V for names · Home to return</small><div>'+esc(Voices.objective())+'</div>':a===3||inLab?'<small>'+(inLab?'INTERFACE HALL　 /　 E at a counter　 ·　 Home to return':'MERIDIAN MARKET　 /　 E at stalls · Banker ahead left · Esc for directory')+'</small><div>'+(inLab?[0,1,2]:[5,4,0,1,2,3,6]).map(j=>'<span class="'+((inLab?i:Math.round((s.x-1504.5)/8)+1)===(j===6?4:j>3?3-j:j)?'ulit':'')+'">'+['Left','Centre','Right','Far right','West','Far west','East'][j]+' · '+(inLab?stations:gates)[j]+'</span>').join('')+'</div>':''
  if(strip.innerHTML!==content)strip.innerHTML=content
  const compass=$('bearing')
  if(compass){
   let mini=$('mini01')
   if(!mini){mini=document.createElement('canvas');mini.width=mini.height=72;mini.id='mini01';mini.title='Local map · V';mini.dataset.key='map';compass.after(mini)}
   const g=mini.getContext('2d');g.save()
   g.fillStyle='#242a26';g.fillRect(0,0,72,72)
   if(BuriedPOI.mini(g)){}else if(a===3||inLab){
    const x=inLab?1632.5:1504.5
    for(let i=inLab?-1:-3;i<=(inLab?1:3);i++){g.fillStyle=['#e49570','#e8c773','#86dfee','#c6aaf0'][i+1]||'#fed';g.fillRect(32+(x+i*8-s.x)*2,34+(1191.5-s.y)*2,8,4)}
    }else if(a===7){g.fillStyle='#ceb2ff';MX.bays.forEach((_,i)=>{const [x,,z]=MX.origin(i);g.fillRect(34+x-s.x,40+z-s.y,4,4)})}else if(a>=5){g.fillStyle='#eac781';for(const dx of [-8,0,8])g.fillRect(33+(pads[a][0]+dx-s.x)*2,34+(pads[a][2]-15-s.y)*2,7,4)}else if(a===4){
    g.fillStyle='#efd49a';for(const person of Borough.all.filter(n=>n.b.court)){const [x,,z]=Borough.pos(person);g.fillRect(34+2*(x-s.x),34+2*(z-s.y),4,4)}
   }else if(Depths.nowRoom()){
    const b=Depths.nowRoom()
    g.fillStyle='#a0804f';for(const r of b.rooms)g.fillRect(36+b.X+r.u-s.x-r.w,36+b.Z-r.v-s.y-r.d,2*r.w,2*r.d)
   }else if(a===0){
    g.strokeStyle='#c5a26b';g.strokeRect(36+1168-s.x,36+1168-s.y,64,64)
   }else{
    // Terrain backing is independent of the arrow and lot markers.
    const terrainKey=[Math.round(s.x),Math.round(s.y),MaxxiaEngine.worldMode(),MaxxiaEngine.al06Revision?.()].join('|');
    if(miniOwner!==s||miniKey!==terrainKey||!miniTerrain){miniOwner=s;miniKey=terrainKey;miniTerrain??=document.createElement('canvas');miniTerrain.width=miniTerrain.height=72;const t=miniTerrain.getContext('2d');
     for(let y=0;y<72;y+=4)for(let x=0;x<72;x+=4){const h=PP.vertex(Math.round(s.x)+x-36,Math.round(s.y)+y-36);t.fillStyle=h<1?'#254765':h<3?'#bda877':h<16?'#445a39':'#81775d';t.fillRect(x,y,4,4)}
    }g.drawImage(miniTerrain,0,0);
    g.fillStyle='#b9935e';for(const b of PP.village.lots)g.fillRect(36+b.x-s.x-b.w,36+b.z-s.y-b.d,2*b.w,2*b.d)
   }
   g.translate(36,36);g.rotate(s.a);g.fillStyle='#fff1a7';g.beginPath();g.moveTo(8,0);g.lineTo(-5,4);g.lineTo(-3,0);g.lineTo(-5,-4);g.closePath();g.fill();g.restore()
  }
  const stamp=[s.inventoryState.revision,s.hp,s.sp,Math.round(s.fatigue),s.spell,layout.map(v=>v.pin&&!v.hide)].join()
  if(stamp!==old){
   old=stamp;const saved=actions;actions=[]
   try{pins.innerHTML=layout.map((v,j)=>v.pin&&!v.hide?'<section class="uw" data-win="'+j+'"><header>'+esc(registry[j].label)+'</header><main>'+registry[j].render()+'</main></section>':'').join('');pins.querySelectorAll('[data-win]').forEach(el=>style(el,+el.dataset.win,true));pins.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));pins.inert=true}finally{actions=saved}
  }
  const map=pins.querySelector('canvas');if(map){map.width=map.height=512;draw(map)}
 }
 return {open,openPair,restorePair,register,windows:()=>registry.map((d,i)=>({id:d.id,label:d.label,visible:!layout[i].hide,pinned:layout[i].pin,focused:focused===i&&!layout[i].hide})),tip,map(w){world=w;open(3)},talk,near,frame,travelTo,interactGate,area,draw}
})()
