// BK01. One reader for owned books, bookshelves, loose books, and property displays.
// The title ID, not an individual copy's UID, is the reading ledger key.
const BookServices=(()=>{
 let session=null;
 const definition=id=>CAT.templates[id]?.reading,edition=id=>id?.startsWith('MX-IT18-BK-');
 function authorized(cmd){return !!session&&session.owner===s&&session.id===cmd.template&&session.access()&&Number.isInteger(cmd.page)&&Number.isInteger(cmd.last)&&cmd.last>=cmd.page&&cmd.last-cmd.page<=1}
 function read(first){const q=session,d=definition(q.id);if(!d||!q.access())return false;first=Math.max(0,Math.min(d.pages.length-1,first));first-=first%2;const last=Math.min(first+1,d.pages.length-1),prior=s.inventoryState.knowledge?.[q.id],already=!!prior;
  if(!commitItem({type:'readEdition',template:q.id,page:first,last,expectedRevision:s.inventoryState.revision}))return false;
  const wasComplete=!!prior?.complete,now=mi09Entry(q.id);
  if(d.skill&&LV.skills.includes(LV.canon(d.skill))&&(edition(q.id)?!already:!wasComplete&&now.complete)){const n=LV.learned(d.skill);q.reward=n?d.skill+' increased by '+n:'You have already mastered '+d.skill;}checkpoint();
  return true
 }
 function close(){const q=session;session=null;play();if(q?.back&&q.back!==play)q.back()}
 function render(){const q=session;if(!q)return;const d=definition(q.id),k=mi09Entry(q.id),p=k.page-k.page%2,n=d.pages.length,b=d.binding||{},label=d.author||d.subtitle||'Anonymous manuscript',known=k.complete?'Read in full':(edition(q.id)&&d.skill?'Study recorded':'Reading in progress');
  function turn(i){if(read(i))render();else note('This volume is no longer within reach.')}
  function leaf(i){return '<section class="bkLeaf '+(i%2?'bkRight':'bkLeft')+'"><div class="bkRunning">'+esc(i===0?'':d.displayName)+'</div>'+ (i===0?'<header><h3>'+esc(d.displayName)+'</h3><p class="bkByline">'+esc(label)+'</p><div class="bkFlourish">◆</div></header>':'')+'<div class="bkText">'+(i<n?d.pages[i].split('\n').map(t=>'<p>'+esc(t)+'</p>').join(''):'<p class="bkEnd">❧</p>')+'</div><span class="bkFolio">'+(i<n?i+1:'')+'</span></section>'}
  windowUI('imperialBook',esc(d.displayName),()=>'<div class="bkOpen" style="--binding:#'+(b.cover||'6c4030')+';--metal:#'+(b.metal||'b4985b')+'"><div class="bkSpread">'+leaf(p)+leaf(p+1)+'</div><div class="bkBookControls">'+button('‹ Previous',()=>turn(p-2),p===0)+'<span>'+Math.min(p+1,n)+'–'+Math.min(p+2,n)+' of '+n+'</span>'+button('Next ›',()=>turn(p+2),p+2>=n)+'</div></div><div class="bkFooter"><span>'+esc(q.reward||known)+(q.source?' · '+esc(q.source):'')+'</span><div>'+(q.take?button(q.stolen?'Take (theft)':'Take',()=>{const take=q.take;session=null;play();take()}):'')+' '+button('Close',close)+'</div></div>');
 }
 function open(id,{access,back=play,take=null,stolen=false,source='',start=null}={}){
  if(!definition(id)||typeof access!=='function'||!access())return false;
  session={id,owner:s,access,back,take,stolen,source,reward:''};const p=start??mi09Entry(id).page;if(!read(p)){session=null;return false}render();return true
 }
 function instance(uid,from='bag',back=play,options={}){const x=s.inventoryState.instances[uid];if(!x||!definition(x.templateId))return false;
  const access=()=>!!s.inventoryState.instances[uid]&&MI.ids(s.inventoryState,from).includes(uid)&&(options.access?.()??true);
  return open(x.templateId,{...options,access,back,source:options.source??(from==='bag'?'Your pack':'In place')})
 }
 function loose(o){if(!o||o.kind!=='item'||s.inventoryState.instances[o.source]?.metadata?.poiDocument||!definition(s.inventoryState.instances[o.source]?.templateId)||!packReach(o)||!pileReach(getPile(o.holder)))return false;
  const uid=o.source,from=o.holder;const live=()=>{const p=getPile(from);return !!p&&pileReach(p)&&!!s.inventoryState.instances[uid]&&MI.ids(s.inventoryState,from).includes(uid)};
  return instance(uid,from,play,{access:live,source:'Read in place',stolen:!!titleOf(o)&&!titleOf(o).taken,take:()=>{play();meIndex();const body=meObjects.list().find(v=>v.source===uid&&v.kind==='item');if(!body)return;if(titleOf(body))propertyWindow(body);else packObject(body)}})
 }
 function aimed(){if(!MaxxiaEngine?.isVeyr?.()||grip)return false;meIndex();const o=meObjects.get(MaxxiaEngine.aimSurface('selectable',2.75)?.objectId);return loose(o)}
 function onKey(e){if(page!=='imperialBook'||!session)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape')close();else{const k=mi09Entry(session.id),p=k.page-k.page%2+(e.key==='ArrowRight'?2:-2),n=definition(session.id).pages.length;if(p>=0&&p<n&&read(p))render()}}}
 document.addEventListener('keydown',onKey,true);
 return {open,instance,loose,aimed,authorized,definition,edition,close};
})();globalThis.MaxxiaBooks=BookServices;
