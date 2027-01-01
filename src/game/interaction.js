// IA01: one focused desktop for object exchange; permissions are evaluated
// before entering a paused window, not by a "steal" confirmation dialog.
const Interaction=(()=>{
 let ctrl=false,session=null,ownerWorld=null,displayOwner=null,displays=[],detectedAt=0,detected=false,pocketOwner=null;const pocketWait=new Map();
 document.addEventListener('keydown',e=>{if(e.code==='ControlLeft'||e.code==='ControlRight')ctrl=true},true);
 document.addEventListener('keyup',e=>{if(e.code==='ControlLeft'||e.code==='ControlRight')ctrl=e.ctrlKey},true);
 window.addEventListener('blur',()=>ctrl=false);
 const sneaking=()=>ctrl||!!(s&&Traits.sneak());
 const hash=k=>{let h=2166136261;for(const c of String(k))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 function owner(c){if(!c?.private)return null;if(c.house){const d=iw08Deed(c.house.n,c.house.b.lot,c.house.b.type);if(d.owned)return null;return {name:c.keeper?.name||d.holder,id:c.site?.keeper,person:c.keeper,site:c.site}}return {name:c.site?.name||'The owner',site:c.site}}
 function fixtureOwner(r){if(!r||!iwActive()||!s)return null;const claim=globalThis.MaxxiaRealms?.fixtureOwner(r);if(claim!==undefined)return claim;return owner(Clutter.get(r)?.context??Clutter.context(r))}
 function looseOwner(o){if(!o||o.kind!=='item'||o.holder==='bag')return null;const title=titleOf(o);if(title&&!title.taken)return {name:'Mara'};if(!s.flags['ia.owner.'+o.source])return null;const [x,y,z]=o.position;return owner(Clutter.context({p:[Math.floor(x),Math.floor(y),Math.floor(z)],kind:'table'}))??{name:'The owner'}}
 function beginDisplays(){displayOwner=s;displays=[]}
 function observeDisplay(r,item,centre,radius){if(displayOwner!==s||!item?.uid||!['bookcase','lectern','foodPlatter','itemFrame'].includes(r.kind))return;const eye=MaxxiaEngine.position().eye;if(Math.hypot(...centre.map((v,i)=>v-eye[i]))<=4.0){const q={r,item,centre,radius};displays.push(q);if(r.kind!=='itemFrame')globalThis.MaxxiaPhysics?.observe({id:'display:'+r.p.join(',')+':'+item.uid,centre,radius},()=>detachDisplay(q))}}
 function focusDisplay(){if(displayOwner!==s||!s||grip||!displays.length||page!=='play')return null;const {eye,yaw,pitch}=MaxxiaEngine.position(),d=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)],hit=MaxxiaEngine.aimSurface('selectable',3.2),limit=hit?.position?Math.hypot(...hit.position.map((v,i)=>v-eye[i])):3.2;let best=null;
  for(const q of displays){if(UT.network().get(q.r.p)!==q.r||!MI.ids(s.inventoryState,UT04.id(q.r.p)).includes(q.item.uid))continue;let lo=0,hi=Math.min(3.2,limit+.08);for(let k=0;k<3;k++){const a=q.centre[k]-q.radius[k]-.018,b=q.centre[k]+q.radius[k]+.018;if(Math.abs(d[k])<1e-7){if(eye[k]<a||eye[k]>b){lo=Infinity;break}}else{let x=(a-eye[k])/d[k],y=(b-eye[k])/d[k];if(x>y)[x,y]=[y,x];lo=Math.max(lo,x);hi=Math.min(hi,y)}if(lo>hi)break}if(lo<=hi&&(!best||lo<best.t))best={...q,t:lo}}
  return best
 }
 function detachDisplay(q){const {r,item,centre,radius}=q;if(UT.network().get(r.p)!==r||r.kind==='itemFrame')return null;const st=MI.clone(s.inventoryState),src=st.inventories[UT04.id(r.p)],x=st.instances[item.uid];if(!src?.instanceIds.includes(item.uid)||!x||x.boundQuestId)return null;
  try{const inv='pile:'+st.nextPile++,p=centre.slice();p[1]-=radius[1];if(!MaxxiaSpace.positionValid(p))return null;MaxxiaItemCore.addInventory(st,inv,'pile',null,'player');let uid=x.uid;if(x.quantity>1&&CAT.templates[x.templateId].stackPolicy==='compatible'){x.quantity--;uid=MaxxiaItemCore.issue(CAT,st,inv,x.templateId,{...x,quantity:1})}else{src.instanceIds=src.instanceIds.filter(k=>k!==uid);st.inventories[inv].instanceIds.push(uid)}st.piles.push({inventoryId:inv,mapId:'island',x:p[0],z:p[2],height:p[1]+.015,pose:[0,0,0],mode:'fixed'});src.revision++;st.revision++;MI.validate(CAT,st);if(fixtureOwner(r))s.flags['ia.owner.'+uid]=true;s.inventoryState=st;spatialInvalidateInventory();return dressing.itemId(uid)}catch(e){console.warn('Display physics admission failed',e);return null}
 }
 function aimedDisplay(){const a=focusDisplay();if(!a||Clutter.focus()?.t<a.t)return false;const {r,item}=a,uid=item.uid,claim=fixtureOwner(r),access=()=>UT.network().get(r.p)===r&&MI.ids(s.inventoryState,UT04.id(r.p)).includes(uid)&&Math.hypot(...r.p.map((n,i)=>n+.5-MaxxiaEngine.position().feet[i]))<4.2;
  const take=()=>{if(access())UT04.takeDisplayed(r,uid)};
  if(item.metadata?.cbMap||item.metadata?.poiDocument||CAT.templates[item.templateId]?.reading)return BookServices.instance(uid,UT04.id(r.p),play,{access,take,stolen:!!claim,source:'On display'});
  take();return true
 }
 function nearby(){const list=[];if(iwActive())iw11Nearby((id,p,x,y,z,yaw,d)=>{if(d<14&&!p.radiantCorpse)list.push({id,p,position:[x,y,z],yaw,d})});return list}
 function witness(id){const q=nearby(),eye=MaxxiaEngine.position().eye;return q.find(a=>a.id===id&&MaxxiaEngine.navigationRay([a.position[0],a.position[1]+1.45,a.position[2]],eye))??q.filter(a=>MaxxiaEngine.navigationRay([a.position[0],a.position[1]+1.45,a.position[2]],eye)).sort((a,b)=>a.d-b.d)[0]}
 function seesPlayer(a){const eye=MaxxiaEngine.position().eye,head=[a.position[0],a.position[1]+1.45,a.position[2]],dx=eye[0]-head[0],dz=eye[2]-head[2],dist=Math.hypot(dx,dz),facing=(Math.sin(a.yaw)*dx+Math.cos(a.yaw)*dz)/(dist||1);
  if(!MaxxiaEngine.navigationRay(head,eye))return false;
  const light=MaxxiaEngine.lightAt?.(...eye.map(Math.floor)),brightness=light?.brightness??.65,factor=Math.max(.25,Math.min(1,page==='desk'?(.92-Traits.get('Agility')*.006-LVTree.effective(s,'Sneak')*.003-LVTree.rule(s,'stealth')):Traits.stealth()));
  return dist<1.15||facing>.18&&dist<Math.max(2.2,12*factor*(.6+.4*Math.max(0,Math.min(1,brightness))));
 }
 function witnessed(){return nearby().some(seesPlayer)}
 function disposition(id,p,n){if(!id)return;Voices.changePerson('iw:'+id,p,n)}
 function refuse(claim){const w=witness(claim.id),p=claim.person??w?.p,id=claim.id??w?.id;disposition(id,p,-5);
  const name=p?.name||claim.name||'The owner';if(w)NPCSocial.rebuke(w.id,'Hands off! That belongs to me.');
  note(name+': “Hands off! That isn’t yours.” Hold Ctrl to sneak.');checkpoint();return false}
 function issue(row,stolen=false){const old=s.inventoryState,st=MI.clone(old);let uid=null,len=s.en01?.bindings?.length??0;try{if(row.cost){if(!Number.isSafeInteger(row.cost)||row.cost<0||st.gold<row.cost)return false;st.gold-=row.cost}if(row.gold)st.gold+=row.gold;
   else {const t=CAT.templates[row.item];if(!t)return false;const props={owner:'player',stolen,...row.props};if(t.stackPolicy==='compatible')uid=MaxxiaItemCore.issue(CAT,st,'bag',row.item,{...props,quantity:row.n||1});else for(let i=0;i<(row.n||1);i++)uid=MaxxiaItemCore.issue(CAT,st,'bag',row.item,props)}
   const fixed=MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),old);if(fixed.remap.has(uid))uid=fixed.remap.get(uid);st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);if(!MN.fits(st,s.mx?.stock??{},s.mn?.parts??{},old))return false;
   EN.reconcile(old,st);s.inventoryState=st;if(row.relic){if(!uid)throw Error('No relic host');CB.bindRelic(uid,row.relic);EN.validate(s)}try{spatialInvalidateInventory();GQ.inventoryCommitted(old,{type:'interactionLoot'},{state:st});FieldBook.items();updateHUD()}catch(e){console.warn('Loot presentation refresh',e)}return true
  }catch(e){s.inventoryState=old;if(s.en01?.bindings)s.en01.bindings.length=len;EN.invalidate();note(e.message);return false}}
 function openLoot(opts){session=opts;ownerWorld=s;return Meridian.openPair('contents')}
 function refresh(){if(page==='desk'&&session&&ownerWorld===s)Meridian.open('contents')}
 const valid=()=>session&&ownerWorld===s&&session.reach();
 function take(k,all=false){if(!valid()){note('Move closer.');return false}const a=session.rows().find(r=>String(r.key)===String(k));if(!a)return false;
  const ok=session.take(a,all);if(!ok)note('Could not transfer this item.');refresh();return ok}
 function takeAll(){if(!valid())return;const q=session;if(q.all){if(q.all()===false)note('Some belongings did not fit or are out of reach.');refresh();return}for(const a of q.rows())if(!q.take(a,true))break;refresh()}
 function render(){if(!valid())return '<p>Nothing within reach.</p>';const rows=session.rows();
  return '<div class="interaction-contents">'+(session.tabs?'<div>'+session.tabs.map(t=>button(esc(t.label),t.open,t.active)).join('')+'</div>':'')+'<div class="interaction-grid" data-ia-deposit>'+rows.map(a=>{const x=a.instance??(a.item?iwThing(a.item):null),name=a.name??(x?materialName(x):a.gold+' gold');return '<button class="interaction-card" draggable="true" data-ia-row="'+esc(a.key)+'" title="'+esc(name+(a.detail?' · '+a.detail:x?' · '+(CAT.templates[x.templateId].weightGrams/1000).toFixed(2)+' kg':''))+'" aria-label="Take '+esc(name)+'">'+(a.icon??(x?uiImage(materialIcon(x)):'<span class="interaction-coins">●</span>'))+'<small>'+esc(a.gold??a.n??x?.quantity??1)+'</small><span class="interaction-caption">'+esc(name)+'</span></button>'}).join('')+(rows.length?'':'<small>Empty</small>')+'</div>'+(session.controls?.()??'')+'<footer class="interaction-footer">'+(session.deposit?'<small>Drag items here from your pack.</small>':'')+(session.noAll?'':button('Take all',takeAll,!rows.length))+button('Close',play)+'</footer></div>'
 }
 function pickpocket(id,p){
  if(pocketOwner!==s){pocketOwner=s;pocketWait.clear()}if((pocketWait.get(id)??0)>performance.now()){note(p.name+' is watching their pockets.');return false}
  const initial=s,near=()=>s===initial&&nearby().some(a=>a.id===id&&a.d<3.3&&MaxxiaEngine.navigationRay(MaxxiaEngine.position().eye,[a.position[0],a.position[1]+1.25,a.position[2]]));
  if(!near())return false;const key='ia.pocket.'+id,seed=hash(id+'|'+MaxxiaEngine.imperialSeed()),gold=seed%7===0?0:3+seed%24+Math.max(0,Math.floor(LVPerks.r('pocket.gold')));
  const list=[...(gold?[{key:'gold',gold}]:[]),{key:'personal',item:['MX-D-tonic','MX-D-scrap','MX-D-silverring'][seed%3],n:1}].filter(a=>a.gold||CAT.templates[a.item]);
  const rows=()=>{const balance=globalThis.MaxxiaRadiant?.purse(id);if(balance==null)return list.filter(a=>!s.flags[key+'.'+a.key]);return [...(balance>0?[{key:'gold',gold:Math.min(balance,12+seed%14)}]:[]),...list.filter(a=>a.key!=='gold'&&!s.flags[key+'.'+a.key])];};
  let caught=false;return openLoot({title:p.name+' · Pickpocket',reach:near,rows,noAll:true,take(a){if(caught||!near()||s.flags[key+'.'+a.key]&&!(a.gold&&globalThis.MaxxiaRadiant?.purse(id)!=null))return false;
   const w=nearby().find(a=>a.id===id),eye=MaxxiaEngine.position().eye,dx=eye[0]-w.position[0],dz=eye[2]-w.position[2],facing=(Math.sin(w.yaw)*dx+Math.cos(w.yaw)*dz)/(Math.hypot(dx,dz)||1);
   const chance=Math.max(8,Math.min(95,35+LVTree.effective(s,'Pickpocket')*.58+LVTree.effective(s,'Sneak')*.20+Traits.bonus('Agility')+LVPerks.r('pocket')*100+(facing<-.2?15:-15)+(LVPerks.night()?LVPerks.r('pocket.night')*100:0)));
   if(Math.random()*100>=chance){caught=true;if(pocketWait.size>=256)pocketWait.delete(pocketWait.keys().next().value);pocketWait.set(id,performance.now()+6000*(1-LVPerks.cap('pocket.cool',.75)));disposition(id,p,-18);GQ.law('pickpocket caught',15,id);NPCSocial.rebuke(id,'Thief! Keep your hands to yourself!');play();note(p.name+' caught you!');checkpoint();return false}
   if(a.gold&&globalThis.MaxxiaRadiant?.purse(id)!=null&&globalThis.MaxxiaRadiant.purse(id)<a.gold)return false;if(!issue(a,true))return false;if(a.gold&&globalThis.MaxxiaRadiant?.purse(id)!=null)globalThis.MaxxiaRadiant.debit(id,a.gold);else s.flags[key+'.'+a.key]=true;LV.used('Pickpocket');LV.used('Sneak');if(a.gold)GQ.law('pickpocket',5,id);checkpoint();return true}})
 }
 document.addEventListener('click',e=>{const el=e.target.closest?.('[data-ia-row]');if(page==='desk'&&el){e.preventDefault();take(el.dataset.iaRow,e.shiftKey)}},true);
 document.addEventListener('dragstart',e=>{const el=e.target.closest?.('[data-ia-row]');if(page==='desk'&&el){e.dataTransfer.setData('application/x-maxxia-container-row',el.dataset.iaRow);e.dataTransfer.effectAllowed='move'}},true);
 document.addEventListener('drop',e=>{if(page!=='desk'||!valid())return;const t=e.dataTransfer;
  if(e.target.closest('[data-window-id=inventory]')&&t.types.includes('application/x-maxxia-container-row')){e.preventDefault();e.stopImmediatePropagation();take(t.getData('application/x-maxxia-container-row'),e.shiftKey)}
  else if(session.deposit&&e.target.closest('[data-ia-deposit]')&&(t.types.includes('application/x-maxxia-pack-item')||t.types.includes('application/x-maxxia-field-item'))){e.preventDefault();e.stopImmediatePropagation();try{const d=JSON.parse(t.getData('application/x-maxxia-pack-item')||t.getData('application/x-maxxia-field-item'));if(d.ref.startsWith('u:')){if(session.bulkDeposit)session.bulkDeposit(d.ref,d.n);else session.deposit(d.ref.slice(2),d.n);}else if(d.ref.startsWith('m:')||d.ref.startsWith('p:'))session.bulkDeposit?.(d.ref,d.n);refresh()}catch{}}
 },true);
 Meridian.register({id:'contents',label:'Contents',icon:'window',rect:[51,42,48,57],title:()=>session?.title??'Container',render,hidden:true,transient:true});
 document.addEventListener('maxxia-modechange',()=>{if(page==='play'||page==='title'||page==='death'){session=null;ownerWorld=null}});
 function indicator(){let el=document.getElementById('iaStealth');if(!el){el=document.createElement('div');el.id='iaStealth';document.body.append(el)}el.hidden=page!=='play'||!sneaking();if(el.hidden)return;const t=performance.now();if(t>=detectedAt){detectedAt=t+300;detected=iwActive()&&witnessed()}el.textContent=detected?'◉ Sneaking · noticed':'◈ Sneaking · hidden'}
 document.addEventListener('maxxia-modechange',()=>{const el=document.getElementById('iaStealth');if(el)el.hidden=true});
 function displayHint(){const a=focusDisplay();if(!a)return '';const t=CAT.templates[a.item.templateId],claim=fixtureOwner(a.r);return materialName(a.item)+'\n'+t.baseValue+' gold · '+(t.weightGrams/1000).toFixed(2)+' kg\nE '+(t.reading||a.item.metadata?.cbMap||a.item.metadata?.poiDocument?'Read':claim?'Owned · Ctrl + E to steal':'Take')}
 return {displayHint,beginDisplays,observeDisplay,aimedDisplay,focusDisplay,detachDisplay,witnessed,seesPlayer,indicator,currentId:()=>session?.id,currentTitle:()=>session?.title,sneaking,owner,fixtureOwner,looseOwner,refuse,openLoot,refresh,issue,pickpocket};
})();
globalThis.MaxxiaInteraction=Interaction;
