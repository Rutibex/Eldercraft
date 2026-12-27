let titles;
function initTitles(st,data,flat=false){
 const {Titles,stock}=MaxxiaLaw;
 if(flat&&data===undefined)return new Titles([],true);
 if(data===undefined){
  const rows=stock.map(([a,x,z],slot)=>{
   const k='pile:'+st.nextPile++;
   MaxxiaItemCore.addInventory(st,k,'pile',null,'player');
   const uid=MaxxiaItemCore.issue(CAT,st,k,'MX-D-'+a,{owner:'player'});
   st.piles.push({inventoryId:k,mapId:'island',x,z,height:5,pose:null,mode:'billboard'});
   return {uid,slot,taken:false,count:0,seen:[],fine:0};
  });
  st.revision++;MI.validate(CAT,st);return new Titles(rows);
 }
 if(data?.version!==1)throw Error('Invalid title ledger');
 const book=new Titles(data.rows,flat);
 for(const [uid,r] of book.rows)if(st.instances[uid]?.templateId!=='MX-D-'+stock[r.slot][0])throw Error('Missing private property');
 return book;
}
function* witnesses(){
 for(const w of MaxxiaLaw.staff)yield {source:w.id,template:'observer',name:w.name,position:w.p,location:'ground',map:'island',massKg:70,quantity:1,material:'cloth',mode:'billboard',sprite:w.sprite,size:[.93,1.72],actions:['talk']};
}
function visitMarket(rear=false){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate(rear?[1199.2,5,1184.95]:[1201,5,1189.56],rear?0:-Math.PI/2,rear?-.65:-.57);
 syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('E · Inspect    K · Take    Shift + L · Property ledger    J · Return');
}
function titleOf(o){return o?.kind==='item'?titles?.rows.get(o.source):null}
function reportTake(uid){
 if(!titles?.rows.has(uid))return;
 const r=titles.take(uid,MaxxiaEngine.position().eye,(a,b,id)=>MaxxiaEngine.ray(a,b,id));
 if(!r)return;
 const msg=r.seen.includes('orrin')?'Orrin: “Stop! Return that to Mara.”':r.seen.length?'Mara: “Thief! I’m calling the watch!”':'Taken unseen · still belongs to Mara';
 note(msg+(r.seen.length?'  ·  '+titles.due+' gold due':'')+'  ·  Shift + L');
}
function propertyWindow(o){
 const r=titleOf(o);
 windowUI('objects',esc(o.name),()=>'<p>Mara’s property · '+massLabel(o.massKg)+'</p><p>'+(r.taken?'Already taken. Picking it up again adds no charge.':'Taking or moving this item without permission is theft. Witnesses can report you for '+MaxxiaLaw.stock[r.slot][3]+' gold.')+'</p>'+button(r.taken?'Recover':'Steal',()=>{play();packObject(o)})+' '+back());
}
function returnProperty(uid){
 const o=meRefresh().get('wo:item:'+uid),r=titles.rows.get(uid);
 if(!r?.taken||!o||!(o.holder==='bag'||packReach(o)))return;
 const [,x,z]=MaxxiaLaw.stock[r.slot],p=[x,5,z];
 if(!MaxxiaEngine.floorSurface([x,5.08,z],.12,o.id)||meIndex().near('island',p,.52).some(q=>q.id!==o.id&&q.location==='ground')){note('Clear or restore the original display spot.');return}
 if(o.holder==='bag'){
  if(!commitItem({type:'drop',uid,from:'bag',quantity:1,location:{mapId:'island',x,z,height:5,pose:null,mode:'billboard'},expectedRevision:s.inventoryState.revision}))return;
 }else meTransform(o.id,p,null,'billboard');
 titles.returnItem(uid);note("Returned to Mara.");meRefresh();checkpoint();ledgerWindow();
}
function ledgerWindow(who){
 const st=s.inventoryState;
 const speaker=MaxxiaLaw.staff.find(x=>x.id===who);
 const warned=[...titles.rows.values()].some(r=>r.taken&&r.seen.includes(who));
 windowUI('objects',speaker?.name||'Market · Property ledger',()=>{
  const due=titles.due;
  return '<p>'+(speaker?(warned?'“I saw what you took. Give it back.”':due?'“There is a report against you.”':'“Mara owns the goods on display.”'):'Mara’s goods · '+st.gold+' gold in purse')+'</p><p>Watch fines · '+due+' gold. Returning goods restores the display. Fines are separate.</p>'+
  button('Pay fines',()=>{st.gold=titles.settle(st.gold);note("Watch fines paid.");st.revision++;updateHUD();checkpoint();ledgerWindow(who)},!due||st.gold<due)+' '+button('Front stall',()=>visitMarket())+' '+button('Rear stall',()=>visitMarket(true))+' '+back()+
  [...titles.rows.values()].map(r=>{
   const o=meRefresh().get('wo:item:'+r.uid);
   const people=r.seen.map(id=>MaxxiaLaw.staff.find(w=>w.id===id).name.split(' ·')[0]).join(', ');
   return '<div class="trade-line">'+uiImage(MI.alias(CAT,st.instances[r.uid]))+'<div><strong>'+esc(o.name)+'</strong> · '+(r.taken?'Stolen · '+esc(o.location):r.count?'Returned':'Private')+'<br><small>'+(r.count?'Last taking · '+(people||'unseen')+' · '+r.fine+' gold due':'No reports')+'</small></div>'+(r.taken?button('Return',()=>returnProperty(r.uid),o.holder!=='bag'&&!packReach(o)):'')+'</div>';
  }).join('')+'<p>Return from your bag or within reach on the ground. The two witnesses face the front stall.</p>';
 });
}
