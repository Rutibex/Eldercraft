// AD01: exactly one physical reader for catalogue editions and local documents.
// Edition learning remains per title; local account receipts remain per site/document.
const BookServices=(()=>{
 let session=null;
 const definition=id=>CAT.templates[id]?.reading,edition=id=>id?.startsWith('MX-IT18-BK-');
 const current=q=>q?.document??definition(q?.id);
 const position=q=>q.document?q.page:mi09Entry(q.id).page;
 function authorized(cmd){return !!session&&!session.document&&session.owner===s&&session.id===cmd.template&&session.access()&&Number.isInteger(cmd.page)&&Number.isInteger(cmd.last)&&cmd.last>=cmd.page&&cmd.last-cmd.page<=1}
 function read(first){const q=session,d=current(q);if(!d||q.owner!==s||!q.access())return false;first=Math.max(0,Math.min(d.pages.length-1,first));first-=first%2;
  if(q.document){q.page=first;return true}
  const last=Math.min(first+1,d.pages.length-1),prior=s.inventoryState.knowledge?.[q.id],already=!!prior;
  if(!commitItem({type:'readEdition',template:q.id,page:first,last,expectedRevision:s.inventoryState.revision}))return false;
  const wasComplete=!!prior?.complete,now=mi09Entry(q.id);
  if(d.skill&&LV.skills.includes(LV.canon(d.skill))&&(edition(q.id)?!already:!wasComplete&&now.complete)){const n=LV.learned(d.skill);q.reward=n?d.skill+' increased by '+n:'You have already mastered '+d.skill;}checkpoint();return true
 }
 function close(){const q=session;session=null;play();if(q?.back&&q.back!==play)q.back()}
 function render(){const q=session;if(!q)return;const d=current(q);if(!d||q.owner!==s||!q.access()){close();return}
  const p=position(q)-position(q)%2,n=d.pages.length,b=d.binding||{},label=d.author||d.subtitle||'Anonymous manuscript',known=q.document?(q.document.status||'Document recorded'):mi09Entry(q.id).complete?'Read in full':(edition(q.id)&&d.skill?'Study recorded':'Reading in progress');
  function turn(i){if(read(i))render();else note('This volume is no longer within reach.')}
  function leaf(i){return '<section class="bkLeaf '+(i%2?'bkRight':'bkLeft')+'"><div class="bkRunning">'+esc(i===0?'':d.displayName)+'</div>'+ (i===0?'<header><h3>'+esc(d.displayName)+'</h3><p class="bkByline">'+esc(label)+'</p><div class="bkFlourish">◆</div></header>':'')+'<div class="bkText">'+(i<n?d.pages[i].split('\n').map(t=>'<p>'+esc(t)+'</p>').join(''):'<p class="bkEnd">❧</p>')+'</div><span class="bkFolio">'+(i<n?i+1:'')+'</span></section>'}
  windowUI('imperialBook',esc(d.displayName),()=>'<div class="bkOpen" style="--binding:#'+(b.cover||'6c4030')+';--metal:#'+(b.metal||'b4985b')+'"><div class="bkSpread">'+leaf(p)+leaf(p+1)+'</div><div class="bkBookControls">'+button('‹ Previous',()=>turn(p-2),p===0)+'<span>'+(p+2<=n?(p+1)+'–'+(p+2):String(Math.min(p+1,n)))+' of '+n+'</span>'+button('Next ›',()=>turn(p+2),p+2>=n)+'</div></div><div class="bkFooter"><span>'+esc(q.reward||known)+(q.source?' · '+esc(q.source):'')+'</span><div>'+(q.extra?.(render)??'')+(q.take?button(q.stolen?'Take (theft)':'Take',()=>{if(!q.access())return close();const take=q.take;session=null;play();take()}):'')+' '+button('Close',close)+'</div></div>');
 }
 function open(id,{access,back=play,take=null,stolen=false,source='',start=null}={}){
  if(!definition(id)||typeof access!=='function'||!access())return false;
  session={id,owner:s,access,back,take,stolen,source,reward:''};const p=start??mi09Entry(id).page;if(!read(p)){session=null;return false}render();return true
 }
 // Keep local text intact and selectable. Break at paragraph/word boundaries
 // so even the longest 1,800-character POI account fits multiple leaves.
 function paginate(text){
  const paragraphs=String(text??'').split(/\n\s*\n|\n/).filter(Boolean),pages=[];let leaf='';
  for(let p of paragraphs){while(p.length>440){let cut=p.lastIndexOf(' ',440);if(cut<80)cut=440;const a=p.slice(0,cut).trim();if(leaf){pages.push(leaf);leaf=''}pages.push(a);p=p.slice(cut).trim()}if(!p)continue;if(leaf.length+p.length>440){pages.push(leaf);leaf=''}leaf+=(leaf?'\n':'')+p}
  if(leaf)pages.push(leaf);if(!pages.length)pages.push('');return pages
 }
 function document(d,{access=()=>true,back=play,take=null,stolen=false,source='',onRead=null,extra=null}={}){
  if(!d||typeof d.title!=='string'||!access())return false;
  const data={displayName:d.title,pages:d.pages??paginate(d.text),author:d.author||d.location||'Local account',binding:d.binding||{cover:'684332',metal:'b49b60'},status:d.status||'Document recorded'};
  if(!data.pages.length)return false;
  const q={document:data,page:0,owner:s,access,back,take,stolen,source:source||d.location||'',extra,reward:''};session=q;onRead?.();if(!read(0)){session=null;return false}render();return true
 }
 function instance(uid,from='bag',back=play,options={}){const x=s.inventoryState.instances[uid];if(!x)return false;
  const access=()=>!!s.inventoryState.instances[uid]&&MI.ids(s.inventoryState,from).includes(uid)&&(options.access?.()??true);
  if(x.metadata?.cbMap)return CB.readMap(uid,from,back,{...options,access});
  if(x.metadata?.poiDocument)return POI.readItem(uid,back,options.take,{...options,access});
  if(!definition(x.templateId))return false;
  return open(x.templateId,{...options,access,back,source:options.source??(from==='bag'?'Your pack':'In place')})
 }
 function loose(o){if(!o||o.kind!=='item'||!packReach(o)||!pileReach(getPile(o.holder)))return false;
  const x=s.inventoryState.instances[o.source];if(!x||!x.metadata?.cbMap&&!x.metadata?.poiDocument&&!definition(x.templateId))return false;
  const uid=o.source,from=o.holder;const live=()=>{const p=getPile(from);return !!p&&pileReach(p)&&!!s.inventoryState.instances[uid]&&MI.ids(s.inventoryState,from).includes(uid)};
  return instance(uid,from,play,{access:live,source:'Read in place',stolen:!!Interaction.looseOwner(o),take:()=>{play();meIndex();const body=meObjects.list().find(v=>v.source===uid&&v.kind==='item');if(!body)return;if(titleOf(body))propertyWindow(body);else packObject(body)}})
 }
 function aimed(){if(!MaxxiaEngine?.isVeyr?.()||grip)return false;meIndex();const o=meObjects.get(MaxxiaEngine.aimSurface('selectable',2.75)?.objectId);return loose(o)}
 function onKey(e){if(page!=='imperialBook'||!session)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')close();else{const p=position(session)-position(session)%2+(e.key==='ArrowRight'?2:-2),n=current(session).pages.length;if(p>=0&&p<n&&read(p))render()}}}
 documentGlobal().addEventListener('keydown',onKey,true);
 function documentGlobal(){return globalThis.document}
 return {open,document,instance,loose,aimed,authorized,definition,edition,close,paginate};
})();globalThis.MaxxiaBooks=BookServices;
