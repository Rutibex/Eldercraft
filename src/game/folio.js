// UI03. Stored observations are independent of the rolling dialogue history.
// All indexes and quest summaries are derived when the book opens.
const FieldBook=(()=>{
 const sections=['Chronicle','Quests','Topics','People','Places','Factions','Rumours','Bestiary','Artifacts','Books','Recipes','Maps','Notes','Bookmarks']
 const roles=['Imperial Registry','Carters Guild','Free Quay']
 const quests=['Missing freight','Split seal','Ferry ledger','The diversion','Commission','Case closed','Evidence']
 const slot=()=>s.archive
 let owner,seen,delay=0,rev=-1,tab='Chronicle',filter='',selected='',offset=0,trail=[],focusKey='',state='All',leaf=0
 const date=h=>h===null?'Earlier record':'Day '+(1+Math.floor(h/24))+' · '+String(Math.floor(h%24)).padStart(2,'0')+':'+String(Math.floor(h*60)%60).padStart(2,'0')
 const place=()=>Depths.nowRoom()?.name||PP.region(s.x,s.y)
 const here=()=>({x:Math.round(s.x*10)/10,z:Math.round(s.y*10)/10,layer:Depths.nowRoom()?.name||'surface'})
 function validate(v){
  const fail=()=>{throw Error('Invalid field archive')}
  if(!v||v.version!==1||!Number.isSafeInteger(v.next)||v.next<1||!Array.isArray(v.rows)||!Array.isArray(v.stars)||!v.stars.every(Number.isSafeInteger))fail()
  const ids=new Set()
  for(const r of v.rows){
   if(!r||!Number.isSafeInteger(r.id)||r.id<1||r.id>=v.next||ids.has(r.id)||![r.title,r.key,r.kind,r.text,r.source,r.where].every(x=>typeof x==='string')||!Array.isArray(r.tags)||!r.tags.every(t=>typeof t==='string')||r.time!==null&&!Number.isFinite(r.time))fail()
   if(r.pin&&(!Number.isFinite(r.pin.x)||!Number.isFinite(r.pin.z)||typeof r.pin.layer!=='string'))fail()
   ids.add(r.id)
  }
 }
 function ensure(){
  if(owner===s&&s.archive)return
  owner=s;rev=-1;delay=0;trail=[];selected='';tab='Chronicle';filter=focusKey='';state='All';offset=leaf=0
  if(s.archive){seen=new Set(s.archive.rows.map(r=>r.key));return}
  s.archive={version:1,next:1,rows:[],stars:[]};seen=new Set()
  for(const e of s.voices?.events||[])heard(e,null,'',true)
  if(s.notes)add('legacy','Notes','Earlier notebook',s.notes,s.name,[],null,null,'')
  for(const b of Depths.plans)for(const k of ['read0','read1','read2','open','cache','vault'])if(Depths.has(b,k))dungeon(b,k,true)
 }
 function add(key,kind,title,text,source,tags=[],pin=null,time=s.hours,where=place()){
  ensure()
  if(seen.has(key))return
  const v=slot(),r={id:v.next++,key,kind,title,text,source,tags:[...new Set(tags.filter(Boolean))],where,time,pin}
  seen.add(key);v.rows.push(r);return r
 }
 function heard(e,group,raw='',legacy=false){
  ensure()
  const n=Borough.all[e.speaker],t=e.topic
  const subjects=Object.values(Voices.names).filter(k=>e.text.toLowerCase().includes(k.toLowerCase())||k===t)
  const tags=[...subjects,group||(n?Voices.faction(n):''),n?.role,n?.b.name,quests.includes(t)?'Missing freight':'']
  const kind=t==='Local news'?'Rumours':quests.includes(t)?'Evidence':'Testimony'
  add('voice:'+JSON.stringify([e.speaker,t,e.text]),kind,t,e.text,e.source,tags,null,e.time,legacy?'':place())
 }
 function dungeon(b,k,legacy=false){
  const j=Number(k.at(-1)),clue=k.startsWith('read'),trap=k.startsWith('trap')
  const text=clue?Depths.clues[b.id][j]:trap?'The plate is no longer active.':({open:'The north seal opened.',cache:'I recovered the supply cache.',vault:'I claimed the treasure at the victory shrine.',entry:Depths.legends[b.id]})[k]
  if(text)add('deep:'+b.id+':'+k,'Expedition',b.name+' · '+(clue?'Clue '+(j+1):trap?'Trap '+(j+1):({open:'North seal',cache:'Supply cache',vault:'Victory shrine',entry:'First descent'})[k]),text,clue?'Inscription':'Field observation',[b.name],null,legacy?null:s.hours,b.name)
 }
 function treasure(b,k,ids,gold){
  for(const id of ids)add('find:'+b.id+':'+k+id,'Artifacts',CAT.templates[id].displayName,'Recovered from the '+(k==='vault'?'victory shrine':'supply cache')+' with '+gold+' gold in the lot. Catalogue '+id+'.',b.name,[b.name,'Recovered objects'])
 }
 function beast(a,dead=false,loot=false){
  const where=a.dungeon?.name||Wilds.sites[a.site]?.[0]||place()
  const key=loot?'loot:'+a.id:dead?'kill:'+a.name:'seen:'+a.name
  const text=loot?'Recovered '+CAT.templates[a.item].displayName+' and '+a.gold+' gold.':dead?'I defeated '+a.name+'.':'Observed '+a.name+'. Estimated height '+a.h.toFixed(1)+' m.'
  add(key,'Bestiary',a.name,text,loot?'Remains':dead?'Combat':'Direct sighting',[where,a.dungeon?.name],null,s.hours,where)
 }
 function items(){
  ensure()
  const st=s.inventoryState
  if(st.revision===rev)return
  rev=st.revision
  for(const id of st.alchemy?.learned||[]){
   const d=MI12ById[id];if(d)add('formula:'+id,'Recipes',d.displayName,d.description+'\n\nOne portion each · '+d.ingredients.map(i=>CAT.templates[i].displayName).join(', '),'Formula book',d.ingredients.map(i=>CAT.templates[i].displayName))
  }
  for(const [id,k] of Object.entries(st.knowledge||{})){
   const d=CAT.templates[id]?.reading;if(!d||k.furthest<0)continue
   add('book:'+id,'Books',d.displayName,d.subtitle||'Reading record',d.series?.name||'Personal library',[d.skill,d.series?.name])
  }
  for(const uid of invIds('bag')){
   const x=st.instances[uid]
   if(mi17Def(x)||CAT.templates[x.templateId].artifact)add('artifact:'+uid,'Artifacts',materialName(x),materialDescription(x)+'\n\nObject '+uid+' · '+x.templateId,'Pack inspection',['Artifact'])
  }
 }
 function arrive(){
  if(!s||s.loc!=='island')return
  ensure();items()
  const b=Depths.nowRoom()
  if(b){dungeon(b,'entry');return}
  const name=place()
  add('visit:'+name,'Places',name,'First recorded position · '+Math.round(s.x)+', '+Math.round(s.y)+'.','Field survey',[name],here())
 }
 function tick(dt){
  if((delay-=dt)>0||s.loc!=='island')return
  delay=.8;arrive()
  const eye=MaxxiaEngine.position().eye
  for(const a of Wilds.visible()){
   if(!a.hp||seen.has('seen:'+a.name))continue
   const x=a.x-s.x,z=a.z-s.y,d=Math.hypot(x,z)
   if(d<18&&x*Math.cos(s.a)+z*Math.sin(s.a)>.72*d&&MaxxiaEngine.ray(eye,[a.x,a.y+a.h*.55,a.z]))beast(a)
  }
 }
 function marks(g,X,Z,layer){
  if(!s?.archive)return
  g.save();g.font='bold 13px Georgia';g.textAlign='left';g.lineWidth=3;g.strokeStyle='#241b14'
  for(const r of slot().rows){
   if(!r.pin||r.kind!=='Notes'||r.pin.layer!==(layer==='world'?'surface':layer))continue
   const x=X(r.pin.x),y=Z(r.pin.z)
   g.fillStyle='#fff0af';g.fillRect(x-3,y-3,7,7);const label=r.title.slice(0,20)
   g.strokeText(label,x+6,y-5);g.fillText(label,x+6,y-5)
  }
  g.restore()
 }
 function bind(c,world){
  if(!c)return
  c.title=world?'Double-click to annotate this point':'Double-click to mark this position on the local plan'
  const room=Depths.nowRoom(),area=Meridian.area(),cx=s.x,cz=s.y
  c.ondblclick=e=>{
   const r=c.getBoundingClientRect(),scale=Math.min(r.width/c.width,r.height/c.height)
   const u=(e.clientX-r.left-r.width/2)/scale+c.width/2,v=(e.clientY-r.top-r.height/2)/scale+c.height/2
   if(u<0||v<0||u>c.width||v>c.height)return
   let x,z,layer='surface'
   if(world){x=1688+2*u;z=688+2*v}
   else if(room){x=room.X+.5+(u-280)/8;z=room.Z+.5-35-(510-v)/7;layer=room.name}
   else if(c.width===840){x=2055.5+(u-420)/6;z=1200.5+(v-255)/6}
   else{const q=area<0?3:area===2||area===4?12:6;x=(area<0?cx:[1188.5,0,1632.5,1504.5,1504.5][area])+(u-256)/q;z=(area<0?cz:area===4?1328.5:1200.5)+(v-256)/q}
   newNote({x:Math.round(x*10)/10,z:Math.round(z*10)/10,layer})
  }
 }
 const b=(t,f,d=false)=>button(esc(t),f,d)
 const sorted=a=>[...new Set(a)].sort((x,y)=>x.localeCompare(y))
 const includes=(r,k)=>[r.title,r.source,r.where,...r.tags].includes(k)
 function jobs(){
  const v=s.voices,list=[]
  if(v?.stage)list.push({name:'Missing freight',done:v.stage===2,detail:Voices.objective()+'\n\nEvidence · '+(v.evidence.map(k=>Voices.names[k]).join(', ')||'None yet')})
  for(const d of Depths.plans){
   if(!slot().rows.some(r=>r.kind==='Expedition'&&r.tags.includes(d.name)))continue
   const has=k=>Depths.has(d,k),done=has('vault'),count=[0,1,2].filter(j=>has('read'+j)).length
   list.push({name:d.name,done,detail:done?'Treasure recovered.':!has('open')?'Inscriptions read · '+count+' / 3. '+(count===3?'Open the north seal.':'Find the remaining clues.'):Depths.boss(d)?.hp?'Defeat '+d.title+'.':'Claim the victory shrine.'})
  }
  return list.concat(globalThis.MaxxiaMining?.questJobs()??[])
 }
 function listFor(section){
  const v=slot(),rows=v.rows.slice().reverse(),entries=[]
  const group=(name,record,desc='')=>entries.push({key:'g:'+name,title:name,rows:record,desc,sub:record.length+' records'})
  if(section==='Quests')for(const j of jobs()){
   if(state==='Active'&&j.done||state==='Completed'&&!j.done)continue
   group(j.name,rows.filter(r=>includes(r,j.name)),(j.done?'Completed':'Active')+' · '+j.detail)
  }
  else if(section==='Topics'||section==='Factions'||section==='People'||section==='Places'){
   const people=[...Borough.all,{name:'Tallis',role:'Quartermaster',id:99,b:{name:'Interface Hall'}}]
   const keys=section==='Factions'?roles:section==='People'?people.filter(n=>s.voices?.people[n.id]?.visits>0).map(n=>n.name):section==='Places'?[...rows.map(r=>r.where),...Depths.plans.map(d=>d.name),'Witness Court','Brackenford','Mirror Lake','Kestrel Island','Interface Hall',...PP.village.lots.map(l=>l.name)]:[...rows.flatMap(r=>r.tags),...rows.map(r=>r.title),...(s.voices?.known||[]).map(k=>Voices.names[k])]
   for(const k of sorted(keys.filter(Boolean))){
    const rr=rows.filter(r=>includes(r,k)),n=section==='People'&&people.find(n=>n.name===k)
    if(!rr.length&&!n&&section!=='Topics')continue
    const p=n&&s.voices.people[n.id]
    group(k,rr,n?n.role+' · '+Voices.faction(n)+'\nDisposition '+p.d+'/100 · '+p.visits+' conversations':section==='Places'?(rr.some(r=>r.kind==='Places'&&r.title===k||r.kind==='Expedition'&&r.where===k)?'Visited':'Mentioned in the record'):'')
   }
  }else for(const r of rows){
   if(section==='Chronicle'||section==='Maps'&&r.pin||section==='Bookmarks'&&v.stars.includes(r.id)||section===r.kind)entries.push({key:'r:'+r.id,title:r.title,sub:r.source+' · '+date(r.time),rows:[r]})
  }
  return entries
 }
 function go(t,key='',q='',back=true){
  if(back)trail.push({tab,selected,offset,filter,state,leaf})
  if(trail.length>40)trail.shift()
  tab=t;selected=key;filter=q;offset=leaf=0;state='All';render()
 }
 function previous(){
  const last=trail.pop();if(!last)return closeWindow()
  ;({tab,selected,offset,filter,state,leaf}=last);render()
 }
 function star(r){
  const v=slot()
  if(v.stars.includes(r.id))v.stars=v.stars.filter(n=>n!==r.id)
  else v.stars.push(r.id)
  checkpoint();render()
 }
 function saveNote(title,text,pin=null,r=null){
  ensure()
  title=title.trim().slice(0,72);text=text.trim().slice(0,4000)
  if(!title&&!text)return false
  title=title||text.slice(0,45)
  const where=pin?(pin.layer==='surface'?PP.region(pin.x,pin.z):pin.layer):place()
  if(r){if(r.kind!=='Notes'||!slot().rows.includes(r))return false;Object.assign(r,{title,text,pin,where,time:s.hours})}
  else r=add('note:'+slot().next,'Notes',title,text,s.name,[],pin,s.hours,where)
  checkpoint();return r
 }
 function erase(r){
  if(r.kind!=='Notes')return
  const v=slot();v.rows=v.rows.filter(t=>t!==r);v.stars=v.stars.filter(id=>id!==r.id)
  checkpoint();go('Notes','','',false)
 }
 function newNote(point=false,r=null){
  ensure()
  if(page!=='folio'){trail=[];tab='Notes';selected=filter='';offset=leaf=0}
  let pin=point===true?here():point||null
  windowUI('folio','Field notes',()=>'<div class="fbEditor"><h3>'+(r?'Revise note':'New field note')+'</h3><input id="fbName" aria-label="Note title" maxlength="72" placeholder="Title" value="'+esc(r?.title||'')+'"><textarea id="fbText" aria-label="Field note" maxlength="4000" placeholder="What did you find?">'+esc(r?.text||'')+'</textarea><label><input type="checkbox" id="fbPin" '+(pin?'checked':'')+'> '+(pin?'Keep map pin · '+esc(pin.layer)+' · '+pin.x+', '+pin.z:'Mark my current position')+'</label><div>'+b('Keep note',()=>{
   const row=saveNote($('fbName').value,$('fbText').value,$('fbPin').checked?pin||here():null,r)
   if(row)go('Notes','r:'+row.id,'',false);else $('fbName').placeholder='Enter a title or a note'
  })+b('Cancel',render)+(r?b('Delete…',()=>{const el=$('fbConfirm');el.hidden=false}):'')+'</div><div hidden id="fbConfirm">Remove this note permanently? '+b('Delete note',()=>erase(r))+'</div></div>')
 }
 function recordView(r){
  const v=slot(),person=['Testimony','Rumours','Evidence'].includes(r.kind)
  const source=person?b(r.source,()=>go('People','g:'+r.source)):esc(r.source)
  let text=esc(r.text)
  if(person){
   const words=Object.values(Voices.names).filter(n=>r.tags.includes(n)).sort((a,b)=>b.length-a.length)
   if(words.length)text=text.replace(new RegExp(words.join('|'),'gi'),w=>b(w,()=>go('Topics','g:'+words.find(k=>k.toLowerCase()===w.toLowerCase()))))
  }
  let more=''
  if(r.kind==='Books'){
   const id=r.key.slice(5),d=CAT.templates[id]?.reading,k=mi09Entry(id)
   if(d)more='<details><summary>Read pages · '+(k.furthest+1)+' / '+d.pages.length+'</summary>'+d.pages.slice(0,k.furthest+1).map(t=>'<p>'+esc(t)+'</p>').join('')+'</details>'
  }
  const links=r.tags.filter(t=>t!==r.title).map(t=>b(t,()=>go(roles.includes(t)?'Factions':'Topics','g:'+t))).join(' ')
  return '<div class="fbRecord"><small>'+esc(date(r.time))+' · № '+r.id+' · '+esc(r.kind)+'</small><h4>'+b(r.title,()=>go('Chronicle','r:'+r.id))+'</h4><div class="fbSource">'+source+(r.where?' · '+b(r.where,()=>go('Places','g:'+r.where)):'')+'</div><p>'+text+'</p>'+more+
  (r.pin?'<div class="fbCoords">✧ '+esc(r.pin.layer)+' · '+r.pin.x+', '+r.pin.z+'</div>':'')+
  '<div class="fbRefs">'+links+'</div><div class="fbTools">'+b(v.stars.includes(r.id)?'★ Saved':'☆ Bookmark',()=>star(r))+(r.kind==='Notes'?b('Edit',()=>newNote(r.pin,r)):'')+(person?b('Compare sources',()=>go('Topics','g:'+(r.tags.includes('Missing freight')?'Missing freight':r.title))):'')+'</div></div>'
 }
 const art='<svg viewBox="0 0 300 66" aria-hidden="true" class="fbArt"><g fill="none" stroke="currentColor"><path d="M1 57H299 M16 61H284 M20 52L65 21 89 39 134 8 175 45 202 27 252 52 M41 44L65 29 80 42 M94 44L134 16 151 34 M112 43L134 23 146 40 M147 52L202 34 221 48 M7 52Q55 42 100 51T213 50T293 52"/><circle cx="167" cy="18" r="10"/><path d="M242 55V22L254 8 266 22V55 M237 22H271L254 5Z M250 55V39Q254 32 258 39V55 M251 25H257V31H251Z M254 5V1H271L262 4H254 M38 54V21L30 39H46L38 21 M28 48H48L38 30 M278 54V30L270 46H286L278 30"/></g></svg>'
 function render(){
  ensure()
  const q=filter.trim().toLowerCase()
  const all=listFor(tab).filter(e=>!q||[e.title,e.desc,e.sub,...e.rows.flatMap(r=>[r.text,r.title,r.source,r.where,...r.tags])].some(t=>t?.toLowerCase().includes(q)))
  let i=all.findIndex(e=>e.key===selected)
  if(i<0)i=0
  const entry=all[i],n=9
  selected=entry?.key||'';offset=Math.floor(i/n)*n
  const choose=j=>{selected=all[j].key;leaf=0;render()}
  const cards=entry?.rows||[],group=entry?.key.startsWith('g:')
  const empty={Quests:'Accept a commission or descend into a dungeon.',Artifacts:'Claim a dungeon cache or acquire an artifact.',Recipes:'Study a formula to keep the ingredients here.',Books:'Open a book to preserve the pages you have read.',Bestiary:'Watch a creature at close range, or inspect its remains.',Rumours:'Ask a resident for local news.',People:'Speak to a resident in any town.',Notes:'Write a note or double-click a map in the four windows.',Bookmarks:'Choose Bookmark on a record to keep it here.'}
  windowUI('folio','Field archive',()=>'<div class="fbCover"><nav>'+sections.map(k=>b(k,()=>go(k),k===tab)).join('')+'</nav><div class="fbSpread"><section class="fbLeft"><small>'+esc(s.name)+'　 /　 '+esc(date(s.hours))+'</small><h3>'+tab+'</h3><div class="fbSearch"><input id="fbQuery" aria-label="Search current index" placeholder="Search this index…" maxlength="100" value="'+esc(filter)+'">'+b('Find',search)+b('Clear',()=>go(tab))+'</div>'+
  (tab==='Quests'?'<div class="fbTools">'+['All','Active','Completed'].map(k=>b(k,()=>{state=k;selected='';render()},state===k)).join('')+'</div>':'')+
  '<div class="fbIndex">'+all.slice(offset,offset+n).map((e,j)=>'<div class="'+(e===entry?'fbSelected':'')+'">'+button(esc(e.title)+'<small>'+esc(e.sub)+'</small>',()=>choose(j+offset))+'</div>').join('')+'</div><div class="fbTools">'+b('‹ Index',()=>choose(offset-n),offset===0)+' '+(all.length?offset+1+'–'+Math.min(offset+n,all.length)+' / '+all.length:'0 records')+' '+b('Index ›',()=>choose(offset+n),offset+n>=all.length)+'</div></section><section class="fbRight">'+art+
  (entry?(group?'<h3>'+esc(entry.title)+'</h3><p>'+esc(entry.desc||'')+'</p>':'')+(cards.length?cards.slice(leaf,leaf+5).map(recordView).join(''):'<p>Known by name. No recorded testimony yet.</p>')+(cards.length>5?'<div class="fbTools">'+b('Newer',()=>{leaf-=5;render()},leaf===0)+b('Older',()=>{leaf+=5;render()},leaf+5>=cards.length)+'</div>':''):'<h3>No entries</h3><p>'+esc(q?'Try another search.':empty[tab]||'Explore the world or speak to a resident to add records.')+'</p>')+
  '</section></div><footer>'+b('Back',previous)+b('‹ Previous',()=>choose(i-1),i===0)+b('Next ›',()=>choose(i+1),i+1>=all.length)+b('Write note',()=>newNote())+b('Mark here',()=>newNote(true))+b('World map',()=>Meridian.map(true))+b('Enchantments',()=>Inscription.open(null,'Archive'))+ (dpDev()?b('Legacy notebook tools',oldNotebookMenu):'')+b('Close',play)+'</footer></div>')
  const input=panel.querySelector('#fbQuery')
  if(input)input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}else if(e.key==='Escape'){e.preventDefault();input.blur()}}
 }
 function search(){go(tab,'',$('fbQuery').value)}
 function open(){arrive();trail=[];go('Chronicle','','',false)}
 function miningCommission(id,title,text){return add('mn:commission:'+id,'Quests',title,text,'Mineralogical Society',['Mineralogical Society commission','Mining'],null,s.hours,'Mineralogical Society')}
 function story(doc){return add('story:'+doc.site+':'+doc.id,'Books',doc.title,doc.text,'Recovered document',[doc.location,'Local history'],null,s.hours,doc.location)}
 function origin(o,row,escaped=false){const p=o.entry,desc=escaped?'I left the starting site and the circumstances of my former life behind. I can return if I choose.':row.description+' '+(row.goal??'Find your own way.')+' Entrance: X '+Math.round(p[0])+', elevation '+Math.round(p[1])+', Z '+Math.round(p[2])+'.';return add('origin:'+row.id+':'+(escaped?'escaped':'arrival'),'Places',escaped?'A new life':o.name,desc,'My beginnings',['Starting scenario',o.province],{x:p[0],z:p[2],layer:p[1]<-8?'underground':'surface'},s.hours,o.name)}
 function originRegistered(o){return add('origin:'+o.id+':registered','Places','Freedom registered','The registry official entered my release in the provincial register. I am free to go.','Imperial registry',['Pardon',o.province],{x:o.entry[0],z:o.entry[2],layer:'surface'},s.hours,o.name)}
 return {originRegistered,origin,story,miningCommission,open,validate,items,arrive,tick,heard,beast,dungeon,treasure,marks,bind,newNote,saveNote,erase,listFor,go}
})()
