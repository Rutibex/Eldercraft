// UT05C: cursor stack handling. The cursor is a reversible reservation of
// real items, not another inventory. Only successful ledger transactions
// move quantities; closing the desk or cancelling never loses an item.
const StackHand=(()=>{
 let hand=null,icon=null,px=0,py=0,masked=null,refreshing=false,suppressDoubleUntil=0;
 const bagSelector='[data-window-id="inventory"] .ugrid';
 const machineSelector='[data-window-id="machines"]';
 const packItem='[data-uid],[data-mx]';
 const machineItem='[data-ut05-cell],[data-ut04-ref]';
 const q=(e,sel)=>e?.closest?.(sel);
 function packSource(el){
  if(!el||!q(el,bagSelector))return null;
  const uid=el.dataset.uid,k=el.dataset.mx;
  if(uid){const x=s.inventoryState.instances[uid];if(!x||!invIds('bag').includes(uid)||x.boundQuestId||x.metadata.al05||Object.values(s.inventoryState.equipment).includes(uid)||titles?.rows.has(uid)||s.en01?.bindings?.some(b=>b.uid===uid))return null;
   if(x.quantity>1&&CAT.templates[x.templateId].stackPolicy!=='compatible')return null;
   return {origin:'pack',ref:'u:'+uid,key:CR01.typeOf(x),count:x.quantity,html:uiImage(materialIcon(x))}}
  if(k&&/^\d+$/.test(k)&&!['0','21','23','6823'].includes(k)&&MX.state().stock[k]>0)return {origin:'pack',ref:'m:'+k,key:'m:'+k,count:MX.state().stock[k],html:MX.icon(k)};
  return null;
 }
 function source(el){return packSource(q(el,packItem))||(q(el,machineSelector)&&q(el,machineItem)?UT04.cursorSource(q(el,machineItem)):null)}
 function same(a,b){return a&&b&&a.origin===b.origin&&a.ref===b.ref&&a.cell===b.cell&&a.machine===b.machine&&a.side===b.side}
 function sourceElement(h){
  if(h.origin==='pack')return Array.from(panel.querySelectorAll(bagSelector+' button')).find(el=>h.ref==='u:'+el.dataset.uid||h.ref==='m:'+el.dataset.mx);
  if(UT04.cursorMachine()!==h.machine)return null;
  return Array.from(panel.querySelectorAll(machineSelector+' '+machineItem.split(',').join(','+machineSelector+' '))).find(el=>h.origin==='cell'?+el.dataset.ut05Cell===h.cell:el.dataset.ut04Ref===h.ref&&el.dataset.ut04Side===h.side)
 }
 function unmask(){if(masked){const {el,text,small}=masked;if(small)small.textContent=text;el.classList.remove('stackHandReserved','stackHandEmpty');masked=null}}
 function clear(){hand=null;unmask();panel.querySelector('[data-stackhand-empty]')?.remove();if(icon)icon.hidden=true}
 function sync(){if(!hand)return false;if(page!=='desk'||hand.owner!==s||hand.revision!==s.inventoryState.revision||hand.origin!=='pack'&&UT04.cursorMachine()!==hand.machine){clear();return false}return true}
 function paint(){
  unmask();if(!sync())return;
  const el=sourceElement(hand);if(el){const row=source(el);if(!same(hand,row)||row.count<hand.n){clear();return}const small=el.querySelector('small');masked={el,small,text:small?.textContent};const left=row.count-hand.n;el.classList.add('stackHandReserved');el.classList.toggle('stackHandEmpty',left===0);if(small)small.textContent=left>0?String(left):''}
  const foot=panel.querySelector('[data-window-id="inventory"] .ufoot');if(foot&&!foot.querySelector('[data-stackhand-empty]')){
   const b=document.createElement('button');b.type='button';b.dataset.stackhandEmpty='';b.textContent='＋';b.title='Place held items in a new pack stack';b.setAttribute('aria-label','Place held items in a new pack stack');foot.append(b)
  }
  if(!icon){icon=document.createElement('div');icon.id='stackHandCursor';icon.setAttribute('aria-live','polite');document.body.append(icon)}
  icon.hidden=false;icon.style.left=(px+13)+'px';icon.style.top=(py+13)+'px';icon.innerHTML=hand.html+'<b>'+hand.n+'</b>';icon.setAttribute('aria-label',hand.n+' × '+CR01.displayKey(hand.key)+' held');icon.title='Held stack · left click places all, right click places one';
 }
 function pick(el){const row=source(el);if(!row||row.count<1)return false;
  hand={...row,n:Math.ceil(row.count/2),html:row.html||CR01.iconKey(row.key),owner:s,revision:s.inventoryState.revision};paint();return true
 }
 function repaint(focus=null){refreshing=true;try{Meridian.open(focus??undefined)}finally{refreshing=false}paint()}
 function placed(n,focus=null){hand.n-=n;hand.revision=s.inventoryState.revision;if(hand.n<=0)clear();repaint(focus)}
 function place(el,one){
  if(!sync())return false;const h=hand,n=one?1:h.n,src=source(el);
  if(same(h,src)){hand.n-=n;if(!hand.n)clear();paint();return true}
  const cell=q(el,'[data-ut05-cell]'),storage=q(el,'[data-ut04-drop="in"]'),craft=q(el,'[data-cr-cell]'),bag=q(el,bagSelector)||q(el,'[data-stackhand-empty]');
  if(h.origin==='pack'){
   if(q(el,machineSelector)&&(cell||storage)){
    if(!UT04.cursorDeposit(h.ref,n,cell?+cell.dataset.ut05Cell:null))return false;placed(n,'machines');return true
   }
   if(craft){const j=+craft.dataset.crCell;if(CR01.grid()[j]!==null||!CR01.cellSet(j,h.ref))return false;placed(1,'crafting');return true}
   if(bag){
    if(h.ref.startsWith('m:')){if(src)return false;hand.n-=n;if(!hand.n)clear();paint();return true}
    const uid=h.ref.slice(2),x=s.inventoryState.instances[uid];if(!x)return false;
    if(src){if(src.origin!=='pack'||!src.ref.startsWith('u:'))return false;const target=src.ref.slice(2);if(!MI.compatible(CAT,x,s.inventoryState.instances[target]))return false;
     if(!commitItem({type:'merge',uid,target,from:'bag',quantity:n}))return false
    }else if(n===x.quantity){clear();paint();return true}
    else if(!commitItem({type:'split',uid,from:'bag',quantity:n}))return false;
    placed(n,'inventory');return true
   }
  }else if(h.origin==='cell'&&cell&&q(el,machineSelector)){
   if(!UT04.cursorMove(h,n,+cell.dataset.ut05Cell))return false;placed(n,'machines');return true
  }else if(bag){
   if(!UT04.cursorMove(h,n))return false;placed(n,'machines');return true
  }
  return false;
 }
 function stop(e){e.preventDefault();e.stopImmediatePropagation()}
 function point(e){px=e.clientX;py=e.clientY}
 // Window capture precedes the recipe guide's document-level context menu.
 window.addEventListener('contextmenu',e=>{if(page!=='desk')return;point(e);
  if(sync()){stop(e);if(!place(e.target,true))note('Choose a compatible slot or press Escape to return the held stack.');return}
  if(q(e.target,bagSelector)&&q(e.target,packItem)||q(e.target,machineSelector)&&q(e.target,machineItem)){stop(e);pick(e.target)}
 },true);
 window.addEventListener('click',e=>{if(page!=='desk'||!sync())return;point(e);
  if(q(e.target,'[data-hide],[data-rail-action="resume"],[data-rail-window]')){clear();return}
  if(q(e.target,'button,.ugrid,[data-ut04-drop],[data-cr-cell]')){stop(e);suppressDoubleUntil=performance.now()+400;if(!place(e.target,false))note('Choose a compatible slot or press Escape to return the held stack.')}
 },true);
 window.addEventListener('dblclick',e=>{if(sync()||performance.now()<suppressDoubleUntil)stop(e)},true);
 window.addEventListener('dragstart',e=>{if(sync())stop(e)},true);
 window.addEventListener('keydown',e=>{if(page!=='desk'||!sync())return;if(e.code==='Escape'){stop(e);clear()}else if(!['Tab','F6','KeyI'].includes(e.code)&&!['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))stop(e)},true);
 document.addEventListener('pointermove',e=>{point(e);if(hand&&icon&&!icon.hidden){icon.style.left=(px+13)+'px';icon.style.top=(py+13)+'px'}},true);
 document.addEventListener('maxxia-modechange',()=>{if(!refreshing&&page!=='desk')clear()});
 return {paint,clear,held:()=>sync()?{n:hand.n,ref:hand.ref,origin:hand.origin,key:hand.key,cell:hand.cell}:null};
})();
globalThis.MaxxiaStackHand=StackHand;
