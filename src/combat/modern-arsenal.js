// AR06: virtual game controls, ready-shot count and stylized screen effects.
// No real-world firearm simulation; uses existing RPG inventory and world contact authority.
const AR06=(()=>{
 const K=globalThis.MaxxiaArcadeArsenal,profile=K.profile;
 let owner=null,focusUid=null,repeat=null,reload=null,flash=null,reserveCache=null;const trails=[];
 function sync(){if(owner!==s){owner=s;focusUid=null;repeat=null;reload=null;flash=null;trails.length=0}}
 function current(){return s&&materialItem('weapon')}
 function focused(){sync();return !!focusUid&&focusUid===current()?.uid&&s.ready&&!s.flags.magicReady}
 function focus(){sync();const x=current();if(!profile(x)||!s.ready)return false;focusUid=focused()?null:x.uid;note(focusUid?'Focused aim':'Normal aim');return true}
 function clear(){repeat=null;reload=null;focusUid=null}
 function reserve(w){if(!s||!w?.ammoId)return 0;const st=s.inventoryState;if(reserveCache?.st===st&&reserveCache.rev===st.revision&&reserveCache.ammo===w.ammoId)return reserveCache.n;const n=MI.ids(st,'bag').reduce((n,id)=>n+(MC12.usable(st.instances[id],w)?st.instances[id].quantity:0),0);reserveCache={st,rev:st.revision,ammo:w.ammoId,n};return n}
 function status(){sync();const x=current(),p=profile(x);if(!p)return null;const w=weaponDefinition();if(!w)return null;const n=reserve(w);return {item:x,p,w,total:n,ready:K.effectiveCount(x,n),focus:focused(),reload:reload?.uid===x.uid?reload:null}}
 function startReload(){
  if(!MC02.active()||!s.ready||s.flags.magicReady||grip)return false;
  const q=status();if(!q)return false;
  if(reload)return true;if(!q.total){cue('arEmpty');note('No compatible ammunition.');return true}
  if(q.ready===Math.min(q.p.capacity,q.total)){note('Ready count full.');return true}
  const now=performance.now();reload={owner:s,loc:s.loc,uid:q.item.uid,start:now,end:now+q.p.reloadMs};cue('arReload');note('Reloading '+q.p.name+'…');return true
 }
 function autoPress(source){sync();const x=current(),p=profile(x);if(p?.repeat&&s.ready&&!s.flags.magicReady)repeat={source,uid:x.uid,loc:s.loc}}
 function release(source){if(repeat?.source===source)repeat=null}
 function tick(){
  sync();if(!s||!MC02.active()||!s.ready||s.flags.magicReady||grip){clear();return}
  const x=current(),p=profile(x),now=performance.now();
  if(reload){if(reload.owner!==s||reload.loc!==s.loc||reload.uid!==x?.uid||!p||x.currentCondition<=0)reload=null;
   else if(now>=reload.end){const a=reload,held=repeat;reload=null;if(reserve(weaponDefinition())>0&&commitItem({type:'arReload',uid:a.uid})){if(held?.uid===a.uid&&held.loc===s.loc)repeat=held;cue('arReady');note('Ready');updateHUD()}}}
  if(repeat){if(repeat.uid!==x?.uid||repeat.loc!==s.loc||!p?.repeat||MC02.guard()||x.currentCondition<=0)repeat=null;
   else if(!reload&&now>=Math.max(hitUntil,arsenalReadyAt)){const q=status();if(q?.total)performAttack(false);else repeat=null}}
 }
 function ready(q){if(!q||reload)return false;if(!q.total){cue('arEmpty');note('No compatible ammunition.');return false}if(!q.ready){startReload();return false}return true}
 function reloadProgress(now){sync();return reload&&reload.uid===current()?.uid?Math.max(0,Math.min(1,(now-reload.start)/(reload.end-reload.start))):null}
 function fire(p){flash={uid:current()?.uid,p,until:performance.now()+115}}
 function flashLevel(now){return settings.reducedFX||!flash||flash.uid!==current()?.uid?0:Math.max(0,(flash.until-now)/115)}
 function trace(p,a,b,now){if(!p.modernProfile||settings.reducedFX)return;const e=p.modernProfile;trails.push({a,b,color:e.color,effect:e.effect,loc:s.loc,until:now+(e.effect==='beam'||e.effect==='arc'?190:120)});if(trails.length>24)trails.shift()}
 function paint(c,w,h,now){
  sync();const cam=presentationCamera();
  for(let i=trails.length-1;i>=0;i--){const t=trails[i];if(now>=t.until||t.loc!==s.loc){trails.splice(i,1);continue}if(t.effect==='orb'||t.effect==='wave')continue;
   const a=MC10.project(t.a,cam,w,h),b=MC10.project(t.b,cam,w,h);if(!b||b[2]<.2||!b.every(Number.isFinite)||b[0]<-30||b[0]>w+30||b[1]<-30||b[1]>h+30)continue;
   // Clip the visual to the screen; off-camera tails are just a small impact glyph.
   const start=a&&a[2]>.2&&Math.abs(a[0]-w/2)<w*2&&Math.abs(a[1]-h/2)<h*2?a:b;
   const alpha=Math.min(1,(t.until-now)/120);c.save();c.globalAlpha=alpha;
   if(t.effect==='arc'){let prev=start;for(let j=1;j<=6;j++){const f=j/6,q=[start[0]+(b[0]-start[0])*f,start[1]+(b[1]-start[1])*f+(j===6?0:Math.sin(j*5.3)*h*.012)];MC12.line(c,prev[0],prev[1],q[0],q[1],t.color,Math.max(2,h/240));prev=q}}else if(t.effect==='beam'){MC12.line(c,start[0],start[1],b[0],b[1],t.color,Math.max(2,h/200));MC12.line(c,start[0],start[1],b[0],b[1],'#fff3de',1)}
   else {const f=t.effect==='burst'?.16:.24;MC12.line(c,b[0]+(start[0]-b[0])*f,b[1]+(start[1]-b[1])*f,b[0],b[1],t.color,Math.max(1,h/370))}
   c.fillStyle=t.color;c.fillRect(b[0]-2,b[1]-2,5,5);c.restore()
  }
  if(!s?.ready||s.flags.magicReady)return;const q=status();if(!q)return;
  const scale=Math.max(1,Math.round(h/400));c.save();c.translate(w*.5,h*.80);c.scale(scale,scale);
  c.fillStyle='#131411de';c.fillRect(-74,0,148,26);c.strokeStyle='#b69a5d';c.strokeRect(-74.5,.5,149,26);
  c.textAlign='center';c.font='bold 10px monospace';c.fillStyle=q.ready?'#eed5a0':'#ff9b83';
  c.fillText(q.reload?'RELOADING':q.ready+' / '+q.p.capacity+' READY · '+q.total+' OWNED',0,10);
  c.font='8px monospace';c.fillStyle='#d9c8a0';c.fillText(q.reload?'':(q.focus?'FOCUSED':'Z AIM')+' · L RELOAD'+(q.p.repeat?' · HOLD FIRE':''),0,21);
  if(q.reload){c.fillStyle='#edbf72';c.fillRect(-70,17,Math.round(140*(reloadProgress(now)??0)),5)}
  c.restore()
 }
 function desc(x){const p=profile(x);if(!p)return '';const t=CAT.templates[x.templateId],w=t.weapon;return '<br><strong>'+esc(p.repeat?'Repeat fire':'Single fire')+'</strong> · '+p.capacity+' ready shots · '+esc(CAT.templates[w.ammoId]?.displayName??'Ammunition')+'<br>'+esc(p.effect==='orb'?'Glowing pulse':p.effect==='wave'?'Expanding energy wave':p.effect==='beam'?'Light beam':p.effect==='arc'?'Electric arc':'Immediate game impact')+' · No fatigue cost · L reload';}
 function workshop(){if(!dpDev()||!s)return;windowUI('arWorkshop','Arsenal of the Rustlands · test collection',()=>back()+'<p>83 physical weapons. Select one to equip a test copy with its matching ammunition. Your existing equipment remains in your pack.</p><div class="trade-line"><select id="arPick" style="max-width:100%">'+K.roster.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+'</option>').join('')+'</select>'+button('Equip test copy',()=>grant($('arPick').value))+'</div>'+button('Back',developerOptions))}
 function grant(id){
  if(!dpDev()||!profile(id))return false;
  const st=MI.clone(s.inventoryState),t=CAT.templates[id],ammo=t.weapon.ammoId;
  try {
   let uid=MI.ids(st,'bag').find(k=>st.instances[k].templateId===id&&st.instances[k].currentCondition>0);
   if(!uid)uid=MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player'});
   if(!MI.ids(st,'bag').some(k=>st.instances[k].templateId===ammo&&st.instances[k].quantity>=30))MaxxiaItemCore.issue(CAT,st,'bag',ammo,{owner:'player',quantity:60});
   st.inventories.bag.capacity=Math.max(st.inventories.bag.capacity,Math.ceil(MN.total(st,s.mx.stock))+10);
   st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);s.inventoryState=st;
   cancelArsenal(false);
   if(s.inventoryState.equipment.offhand)commitItem({type:'unequip',slot:'offhand',uid:s.inventoryState.equipment.offhand});
   if(!commitItem({type:'equip',uid,from:'bag',slot:'weapon'}))throw Error('Could not equip test item');
   s.ready=true;s.flags.magicReady=false;MX.manual();play();updateHUD();checkpoint();note(t.displayName+' ready');return true;
  }catch(e){note(e.message);return false}
 }
 return {profile,status,focused,focus,clear,autoPress,release,tick,ready,startReload,reloadProgress,fire,flashLevel,trace,paint,desc,workshop,grant};
})();globalThis.MaxxiaAR06=AR06;
