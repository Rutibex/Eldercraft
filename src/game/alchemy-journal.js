
// AL04. Recipe identity is independent of instance IDs, skill and apparatus.
const AL04=(()=>{
 const limit=50
 const assert=(v,m)=>{if(!v)throw Error(m)}
 const clean=(v,n)=>typeof v==='string'&&v.length<=n&&!/[\x00-\x1f<>]/.test(v)
 const idOf=(ids,kind)=>[kind,...ids.slice().sort()].join('|')
 const ingredient=id=>AL01.ingredients[id].name
 const effects=ids=>ids.map(k=>AL01.effects[k].name).join(' + ')
 const kinds={potion:'Potion',extract:'Extract',failed:'No match'}
 const outcome=x=>!x?'failed':x.templateId===AL03.extract?'extract':'potion'
 const title=r=>r.title|| (r.kind==='failed'?'No match · '+r.ids.map(ingredient).join(' + '):kinds[r.kind]+' of '+effects(r.effects))
 function label(x){
  return s?.fieldAlchemy?.journal?.find(r=>r.title&&r.key===idOf(x.metadata.ingredients,outcome(x)))?.title
 }
 function valid(j){
  if(!Array.isArray(j)||j.length>500||new Set(j.map(r=>r?.key)).size!==j.length)return false
  return j.every(r=>{
   if(!r||!Array.isArray(r.ids)||r.ids.length<2||r.ids.length>4||new Set(r.ids).size!==r.ids.length||
    !r.ids.every(id=>typeof id==='string'&&CAT.templates[id]&&AL01.ingredients[id])||!Object.hasOwn(kinds,r.kind)||
    r.key!==idOf(r.ids,r.kind)||!clean(r.title,40)||!clean(r.notes,160)||typeof r.star!=='boolean'||
    !Number.isSafeInteger(r.count)||r.count<1||!Array.isArray(r.effects)||!Number.isInteger(r.power)||r.power<0||r.power>250||
    !Number.isInteger(r.last)||r.last<1||r.last>limit||!Array.isArray(r.grades)||r.grades.length!==r.ids.length||
    !r.grades.every(q=>[1,2,3].includes(q))||Object.keys(r).length!==11)return false
   const matched=AL01.shared(r.ids).map(t=>t.id)
   const kept=matched.filter(k=>!matched.includes(AL01.effects[k].opposite))
   const expected=kept.filter(k=>AL01.effects[k].polarity===(r.kind==='extract'?'harmful':'beneficial'))
   return (r.kind==='failed'?!kept.length&&!r.power:expected.length&&r.power>0)&&JSON.stringify(expected)===JSON.stringify(r.effects)
  })
 }
 function record(a,ids,grades,x,count){
  const kind=outcome(x),key=idOf(ids,kind),list=a.journal??=[]
  const i=list.findIndex(r=>r.key===key)
  const prev=i<0?null:list.splice(i,1)[0]
  const rows=x?.metadata.rows||[]
  list.unshift({key,ids,grades,kind,effects:rows.map(r=>r.id),power:Math.max(0,...rows.map(r=>r.power)),
   count:(prev?.count||0)+count,last:count,star:prev?.star||false,title:prev?.title||'',notes:prev?.notes||''})
  if(list.length>500){
   let j=list.length-1
   while(j>0&&list[j].star)j--
   list.splice(j,1)
  }
 }
 function migrate(w){
  const a=w.fieldAlchemy
  if(Object.hasOwn(a,'journal'))return
  a.journal=[]
  for(const x of Object.values(w.inventoryState?.instances||{})){
   if(AL03.isBatch(x)&&x.owner==='player'&&AL03.valid(x)){
    const ids=x.metadata.ingredients
    record(a,ids,ids.map(()=>2),x,1)
   }
  }
 }
 function saveEntry(key,fields){
  const r=s.fieldAlchemy.journal.find(r=>r.key===key)
  if(!r)return false
  if(typeof fields.star==='boolean')r.star=fields.star
  else{
   if(!clean(fields.title,40)||!clean(fields.notes,160))return false
   r.title=fields.title.trim();r.notes=fields.notes.trim()
  }
  checkpoint();return true
 }
 function groups(st){
  const out=new Map()
  for(const x of AL01.held({inventoryState:st})){
   if(x.owner!=='player'||x.boundQuestId||x.quantity<1)continue
   const key=x.templateId+'/'+x.metadata.quality
   if(!out.has(key))out.set(key,[])
   out.get(key).push(x)
  }
  return out
 }
 const portionsCount=v=>(v??[]).reduce((n,x)=>n+x.quantity,0);
 function portions(st,picks,count){
  assert(Number.isInteger(count)&&count>=1&&count<=limit,'Invalid batch size.')
  assert(Array.isArray(picks)&&picks.length>=2&&picks.length<=4,'Select two to four materials.')
  const g=groups(st)
  const sets=picks.map(k=>{
   const x=st.instances[k],arr=x&&g.get(x.templateId+'/'+x.metadata.quality)
   assert(arr?.some(y=>y.uid===k)&&portionsCount(arr)>=count,'Selected grade is no longer available.')
   const ordered=[x,...arr.filter(y=>y.uid!==k)],out=[];
   for(const q of ordered){const take=Math.min(q.quantity,count-out.length);for(let j=0;j<take;j++)out.push(q.uid);if(out.length===count)break}
   return out
  })
  return Array.from({length:count},(_,i)=>sets.map(v=>v[i]))
 }
 function batch(cat,st,cmd,remove,issue){
  const sets=portions(st,cmd.portions,cmd.count===undefined?1:cmd.count)
  const plan=AL03.evaluate(st,sets[0])
  let uid=null
  for(const portions of sets)uid=AL03.brew(cat,st,{...cmd,portions},remove,issue,plan)
  return uid
 }
 function stage(st,a,cmd,result){
  const plan=AL03.evaluate(st,cmd.portions)
  AL03.discover({fieldAlchemy:a},plan)
  record(a,plan.ids,cmd.portions.map(k=>st.instances[k].metadata.quality),result.state.instances[result.uid],cmd.count??1)
 }
 function supplies(r,g){
  return r.ids.map((id,i)=>[...g.values()].filter(v=>v[0].templateId===id).sort((a,b)=>{
   const score=v=>v[0].metadata.quality===r.grades[i]?4:v[0].metadata.quality
   return score(b)-score(a)
  })[0]?.[0])
 }
 function open(picks=[],offset=0,mode='potion',opts={}){
  const st=s.inventoryState,rev=st.revision,g=groups(st),book=s.fieldAlchemy.journal
  const bag=[...g.values()].sort(([a],[b])=>ingredient(a.templateId).localeCompare(ingredient(b.templateId))||b.metadata.quality-a.metadata.quality)
  const chosen=picks.map(k=>st.instances[k]).filter(x=>x&&st.inventories.bag.instanceIds.includes(x.uid))
  const ids=chosen.map(x=>x.templateId),uids=chosen.map(x=>x.uid)
  const cap=chosen.length>=2?Math.min(limit,...chosen.map(x=>portionsCount(g.get(x.templateId+'/'+x.metadata.quality)))):0
  const count=Math.min(opts.count||1,cap)||1
  const preview=cap&&AL02.kit(st)[0]?AL03.evaluate(st,uids,true):null
  const tab=opts.tab||'Mix',filter=opts.filter||'All',q=opts.q||''
  const redraw=(diff={},sel=uids,prefer=mode)=>open(sel,0,prefer,{...opts,count,report:'',last:null,...diff})
  const btn=(str,fn,off=false)=>button(esc(str),fn,off)
  const known=id=>AL01.visible(s,id).map(e=>e?.name||'???')
  const available=r=>supplies(r,g).every(Boolean)
  const search=text=>text.toLowerCase().includes(q.trim().toLowerCase())
  const rows=tab==='Mix'?bag.filter(([x])=>{
   const traits=known(x.templateId)
   return search([ingredient(x.templateId),...traits].join(' '))&&(filter==='All'||(filter==='Unknown'?traits.includes('???'):traits.some(t=>t!=='???'&&ids.some(id=>id!==x.templateId&&known(id).includes(t)))))
  }):book.filter(r=>search([title(r),r.notes,...r.ids.map(ingredient),effects(r.effects)].join(' '))&&
   (filter==='All'||(filter==='Favourites'?r.star:filter==='In pack'?available(r):filter===kinds[r.kind])))
  const size=6,start=Math.min(offset,Math.max(0,Math.floor((rows.length-1)/size)*size))
  const pageTo=i=>open(uids,i,mode,opts)
  function experiment(){
   const set=[...new Map(bag.map(([x])=>[x.templateId,x])).values()]
   let best=-1,choice
   const tried=new Set(book.map(r=>r.ids.slice().sort().join('|')))
   for(const [i,a] of set.entries())for(const b of set.slice(i+1)){
    if(tried.has([a.templateId,b.templateId].sort().join('|')))continue
    const left=known(a.templateId),right=known(b.templateId)
    const score=(left.some(k=>k!=='???'&&right.includes(k))?10:0)+[...left,...right].filter(t=>t==='???').length
    if(score>best){best=score;choice=[a.uid,b.uid]}
   }
   redraw({count:1,filter:'All',q:'',report:choice?'Untried pair selected from visible traits. Review before brewing.':'No untried pairs remain in your pack.'},choice||uids)
  }
  function make(){
   if(!preview||st!==s.inventoryState||rev!==st.revision)return open()
   const plan=AL03.evaluate(st,uids)
   const discoveries=ids.map(id=>{
    const names=AL01.visible(s,id).flatMap((e,i)=>!e&&(plan.learned[id]&(1<<i))?[AL01.effects[AL01.ingredients[id].traits[i]].name]:[])
    return names.length?ingredient(id)+' → '+names.join(', '):''
   }).filter(Boolean)
   const res=commitItem({type:'al03Brew',portions:uids,count,mode,expectedRevision:rev})
   if(!res)return
   const x=s.inventoryState.instances[res.uid]
   const report=[x?count+' × '+AL03.name(x)+' · '+AL03.describe(x.metadata.rows):'No stable match. Portions consumed.',
    plan.cancelled.length?'Cancelled · '+effects(plan.cancelled):'',...discoveries].filter(Boolean).join(' / ')
   cue(x?'confirm':'hurt')
   open([],0,mode,{report,last:res.uid})
  }
  function repeat(r){
   const items=supplies(r,g)
   const changed=items.some((x,i)=>x?.metadata.quality!==r.grades[i])
   open(items.filter(Boolean).map(x=>x.uid),0,r.kind==='extract'?'extract':'potion',{report:changed?'Some grades changed. Check your selection.':'Loaded from journal. Check potency before brewing.'})
  }
  function mix(){
   const chosenList=chosen.map((x,i)=>'<div class="a4line">'+btn('− '+ingredient(x.templateId),()=>redraw({count:1},uids.filter(k=>k!==x.uid)))+'<small>'+mi12Quality(x.metadata.quality)+'</small></div>').join('')
   const forecast=preview?'<p>'+esc(AL03.describe(preview.rows)||'No known matches')+'</p>'+(preview.cancelled.length?'<p>Cancelled · '+esc(effects(preview.cancelled))+'</p>':'')+(preview.unknown?'<small>Hidden traits may add or cancel effects.</small>':''):'<p>'+(AL02.kit(st)[0]?'Select 2–4 different materials.':'Carry a mortar. See Apparatus for the practice kit.')+'</p>'
   const adjust=n=>()=>redraw({count:n})
   return '<h3>Mortar · '+ids.length+' / 4</h3>'+chosenList+forecast+'<div class="a4bar">'+['potion','extract'].map(k=>btn('Prefer '+k,()=>redraw({},uids,k),mode===k)).join('')+'</div><small>Mixed results retain the preferred polarity. Single results keep theirs.</small><div class="a4bar">'+btn('−',adjust(count-1),count<=1)+'<strong>'+count+' / '+cap+'</strong>'+btn('+',adjust(count+1),count>=cap)+btn('Max',adjust(cap),count>=cap)+btn('Brew ×'+count,make,!preview)+'</div><small>Uses '+(count*ids.length)+' portions, even if nothing matches. Maximum 50 per batch.</small>'
  }
  function details(r){
   if(!r)return '<h3>Recipe journal</h3><p>Your attempts will appear here, including unsuccessful experiments.</p>'
   const missing=r.ids.filter((id,i)=>!supplies(r,g)[i])
   function write(){
    if(!saveEntry(r.key,{title:$('a4title').value.trim(),notes:$('a4note').value.trim()}))return note('Use plain text without angle brackets.')
    redraw({key:r.key,report:'Saved journal entry.'})
   }
   return '<h3>'+esc(title(r))+'</h3><p>'+esc(r.ids.map((k,i)=>ingredient(k)+' ('+mi12Quality(r.grades[i])+')').join(' + '))+'</p><p>'+esc(effects(r.effects)||'No surviving match')+' · '+r.power+'% peak</p><small>'+r.count+' attempts · Last batch '+r.last+'</small><label>Recipe name<input id="a4title" maxlength="40" value="'+esc(r.title)+'"></label><label>Field notes<input id="a4note" maxlength="160" value="'+esc(r.notes)+'"></label><div class="a4bar">'+btn('Save entry',write)+btn(r.star?'Unfavourite':'Favourite',()=>{saveEntry(r.key,{star:!r.star});redraw({key:r.key})})+btn('Load recipe',()=>repeat(r),!!missing.length)+'</div>'+(missing.length?'<small>Missing · '+esc(missing.map(ingredient).join(', '))+'</small>':'')
  }
  const current=rows.slice(start,start+size)
  function row(v){
   if(tab==='Journal')return '<div class="a4line">'+btn((v.star?'★ ':'')+title(v),()=>open(uids,start,mode,{...opts,key:v.key,report:''}))+'<small>'+v.count+'×</small></div>'
   const x=v[0],id=x.templateId
   return '<div class="a4line">'+uiImage(CAT.templates[id].provenance.legacyAlias)+'<div>'+btn(ingredient(id)+' ×'+portionsCount(v),()=>redraw({count:1},[...uids,x.uid]),ids.includes(id)||ids.length>=4)+' · '+mi12Quality(x.metadata.quality)+'<br><small>'+esc(known(id).join(' · '))+'</small></div></div>'
  }
  windowUI('freeBrew','Alchemy · '+mi12Study().skill+' / 100',()=>{
   const nav=dpAlchemyNav(tab==='Mix'?'Mix':'Recipe journal',{'Mix':()=>redraw({tab:'Mix',q:'',filter:'All',key:null}),'Recipe journal':()=>redraw({tab:'Journal',q:'',filter:'All',key:null})})
   const filters=tab==='Mix'?['All','Unknown','Matches']:['All','Favourites','In pack','Potion','Extract','No match']
   const controls='<input id="a4query" placeholder="Ingredient or effect" aria-label="Search" maxlength="70" value="'+esc(q)+'">'+btn('Search',()=>redraw({q:$('a4query').value}))+btn('Clear',()=>redraw({filter:'All',q:''}))
   const pager=btn('Prev',()=>pageTo(start-size),!start)+' '+(rows.length?start+1:0)+'–'+(start+current.length)+' / '+rows.length+' '+btn('Next',()=>pageTo(start+size),start+size>=rows.length)
   return '<div class="a4bar">'+nav+'</div>'+(opts.report?'<p role="status">'+esc(opts.report)+(opts.last?btn('Inspect bottle',()=>AL03.inspect(opts.last)):'')+'</p>':'')+'<div class="a4desk"><section><div class="a4bar">'+controls+'</div><div class="a4bar">'+filters.map(f=>btn(f,()=>redraw({filter:f}),f===filter)).join('')+'</div>'+(current.map(row).join('')||'<p>No entries in this view.</p>')+'<div class="a4bar">'+pager+'</div></section><section>'+(tab==='Mix'?'<div class="a4bar">'+btn('Try untested pair',experiment)+btn('Empty mortar',()=>open(),!uids.length)+'</div>'+mix():details(current.find(r=>r.key===opts.key)||current[0]))+'</section></div>'
  })
  const input=$('a4query')
  if(input)input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();redraw({q:input.value})}}
 }
 return Object.freeze({open,valid,migrate,saveEntry,batch,stage,label})
})()
