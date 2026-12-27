// IW24. Per-character, world-bound instant travel bookmarks. No inventory
// item, spell charge, or separate global save database is required.
const MarkRecall=(()=>{
 const MAX=256,PAGE=8;let owner,pageNo=0,feedback='';
 const empty=()=>({version:1,next:1,marks:[]});
 const keys=(o,list)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).sort().join(',')===list.split(',').sort().join(',');
 const safeName=n=>typeof n==='string'&&n.length>=1&&n.length<=60&&n===n.trim()&&!/[\x00-\x1f\x7f]/.test(n);
 const coords=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&Math.abs(p[0])<2**40&&Math.abs(p[2])<2**40&&p[1]>=-256&&p[1]<384;
 function validate(book){
  if(book===undefined)return true;
  if(!keys(book,'version,next,marks')||book.version!==1||!Number.isSafeInteger(book.next)||book.next<1||!Array.isArray(book.marks)||book.marks.length>MAX)throw Error('Invalid Mark/Recall book');
  const ids=new Set();
  for(const m of book.marks){
   if(!keys(m,'id,name,world,seed,p,yaw,pitch')||!Number.isSafeInteger(m.id)||m.id<1||m.id>=book.next||ids.has(m.id)||!safeName(m.name)||typeof m.world!=='string'||!/^[-a-z0-9]{1,80}$/.test(m.world)||!Number.isSafeInteger(m.seed)||m.seed<0||m.seed>4294967295||!coords(m.p)||!Number.isFinite(m.yaw)||Math.abs(m.yaw)>Math.PI+1e-8||!Number.isFinite(m.pitch)||Math.abs(m.pitch)>1.52)throw Error('Invalid Mark/Recall entry');
   ids.add(m.id)
  }return true
 }
 function state(){if(owner!==s){owner=s;pageNo=0;feedback=''}if(!s.markRecall)s.markRecall=empty();return s.markRecall}
 function identity(){const w=MaxxiaEngine.debug?.().world;return w?{world:w.generator,seed:w.seed}:null}
 function same(m){const q=identity();return q&&m.world===q.world&&m.seed===q.seed}
 function onFoot(){return !AH.mounted()&&UT06.rider()===null&&!UT06.climber()&&!mi20ActiveKind()}
 function stand(p){return coords(p)&&MaxxiaEngine.clearAt(p,1.75)&&MaxxiaEngine.validGround(p)}
 function inform(message,refresh=true){feedback=message;note(message);if(refresh&&page==='desk')Meridian.open('mark-recall');return false}
 function label(){let n='Waymark';try{n=iwOutside(s.x,s.y)?(MaxxiaEngine.imperialInfo?.(s.x,s.y)?.name||'Waymark'):Depths.nowRoom()?.name||PP.region(s.x,s.y)||'Waymark'}catch{}return String(n).replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,42)||'Waymark'}
 function create(){
  if(!s||s.loc!=='island'||!MaxxiaEngine.isVeyr())return inform('Stand in the world before marking a location.');
  const q=identity(),p=MaxxiaEngine.position(),book=state();
  if(!q||!p.grounded||!onFoot()||!stand(p.feet))return inform('Mark a clear, supported location while standing on foot.');
  if(book.marks.length>=MAX)return inform('The book is full. Remove a mark first.');
  const id=book.next++,name=(label()+' '+id).slice(0,60),yaw=angle(p.yaw);
  book.marks.push({id,name,world:q.world,seed:q.seed,p:p.feet.slice(),yaw,pitch:Math.max(-1.52,Math.min(1.52,p.pitch??0))});
  validate(book);pageNo=Math.floor((book.marks.length-1)/PAGE);checkpoint();
  feedback='Marked '+name+'. Rename it below.';note(feedback);if(page==='desk')Meridian.open('mark-recall');return true
 }
 function rename(id,name){
  const m=state().marks.find(x=>x.id===id);name=String(name??'').trim();
  if(!m||!safeName(name))return inform('Enter a name between 1 and 60 characters.',false);
  m.name=name;validate(state());checkpoint();feedback='Renamed to '+name+'.';note(feedback);if(page==='desk')Meridian.open('mark-recall');return true
 }
 function remove(id){
  const b=state(),i=b.marks.findIndex(x=>x.id===id);if(i<0)return false;
  const [m]=b.marks.splice(i,1);pageNo=Math.min(pageNo,Math.max(0,Math.ceil(b.marks.length/PAGE)-1));checkpoint();feedback='Removed '+m.name+'.';if(page==='desk')Meridian.open('mark-recall');return true
 }
 function landing(p){
  if(stand(p))return {p:p.slice(),nearby:false};
  // Do not carve a hole into a player's construction. If the exact mark
  // is occupied, try the closest naturally supported square at its height.
  const choices=[];for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)if(x||z){const d=Math.hypot(x,z);if(d<=4.01)choices.push([x,z,d])}
  choices.sort((a,b)=>a[2]-b[2]||a[0]-b[0]||a[1]-b[1]);
  for(const [x,z] of choices){const q=[p[0]+x*.5,p[1],p[2]+z*.5];if(stand(q))return {p:q,nearby:true}}return null
 }
 function recall(id){
  const m=state().marks.find(q=>q.id===id);if(!m||!same(m))return inform('This mark belongs to a different world.');
  if(!s||s.hp<=0||s.loc!=='island'||!MaxxiaEngine.isVeyr())return inform('Return to the world before recalling.');
  if(UT06.rider()!==null||UT06.climber()||mi20ActiveKind()&&mi20ActiveKind()!=='livestock'||grip)return inform('Dismount or set down what you are holding before recalling.');
  const target=landing(m.p);if(!target)return inform('The mark is obstructed or unsupported. No safe landing nearby.');
  const e=MaxxiaEngine,prior=e.position();
  if(AH.mounted())AH.detachForTravel();cancelArsenal(true);
  if(!e.relocate(target.p,m.yaw,m.pitch)||Math.hypot(...e.position().feet.map((x,i)=>x-target.p[i]))>.15){e.relocate(prior.feet,prior.yaw,prior.pitch);syncVoxelPlayer();return inform('Unable to reach this mark. Your position was preserved.')}
  syncVoxelPlayer();resetMovementSample();NPCSocial.resetLocal();play();discover();FieldBook.arrive();updateHUD();checkpoint();
  note('Recalled to '+m.name+(target.nearby?' · nearby clear ground':'')+'.');return true
 }
 function render(){
  const b=state(),pages=Math.max(1,Math.ceil(b.marks.length/PAGE));pageNo=Math.max(0,Math.min(pageNo,pages-1));const list=b.marks.slice(pageNo*PAGE,(pageNo+1)*PAGE);
  return '<div class="uMarkBook"><p>Record the ground beneath your feet. Recall instantly to any marked location without magicka or travel time.</p>'+button('✦ Mark current location',create)+'<p class="muted">'+esc(feedback||'Cyan diamonds identify your marks on the map.')+'</p>'+
   '<div class="row">'+button('Previous page',()=>{pageNo--;Meridian.open('mark-recall')},pageNo===0)+'<b>Page '+(pageNo+1)+' / '+pages+'</b>'+button('Next page',()=>{pageNo++;Meridian.open('mark-recall')},pageNo>=pages-1)+'</div>'+
   (list.length?list.map(m=>'<div style="border:1px solid #796344;padding:6px;margin:6px 0"><div class="row"><input type="text" id="recall-name-'+m.id+'" aria-label="Mark name '+m.id+'" maxlength="60" value="'+esc(m.name)+'" style="width:min(100%,220px)">'+button('Rename',()=>rename(m.id,$('recall-name-'+m.id)?.value))+'</div><small>X '+m.p[0].toFixed(1)+' · Y '+m.p[1].toFixed(1)+' · Z '+m.p[2].toFixed(1)+'</small><div class="row">'+button('Recall here',()=>recall(m.id),!same(m))+button('Remove',()=>remove(m.id))+'</div></div>').join(''):'<p>No marks yet. Make your first mark from a clear floor.</p>')+
   '<small>'+b.marks.length+' / '+MAX+' marks</small></div>'
 }
 // Shared overlay for local, regional and world maps. Coordinates are native
 // X/Z; never revise the world map's projection to accommodate markers.
 function map(g,X,Z,w=512,h=512){
  if(!s?.markRecall?.marks?.length)return;
  g.save();g.font='bold 11px Georgia';g.textAlign='left';g.lineJoin='round';const used=[];
  for(const m of s.markRecall.marks){if(!same(m))continue;const x=X(m.p[0]),z=Z(m.p[2]);if(!Number.isFinite(x)||!Number.isFinite(z)||x<5||z<5||x>w-5||z>h-5)continue;
   g.fillStyle='#84fff0';g.strokeStyle='#143f42';g.lineWidth=2;g.beginPath();g.moveTo(x,z-6);g.lineTo(x+5,z);g.lineTo(x,z+6);g.lineTo(x-5,z);g.closePath();g.fill();g.stroke();
   const tw=g.measureText(m.name).width,tx=Math.max(4,Math.min(w-tw-5,x+7)),ty=Math.max(13,Math.min(h-5,z-6));
   if(used.some(b=>tx<b.x+b.w+2&&tx+tw>b.x-2&&Math.abs(ty-b.y)<12))continue;used.push({x:tx,w:tw,y:ty});g.lineWidth=3;g.strokeStyle='#193135';g.strokeText(m.name,tx,ty);g.fillText(m.name,tx,ty)
  }
  g.restore()
 }
 return {validate,create,rename,remove,recall,render,map,state,landing}
})();
Meridian.register({id:'mark-recall',label:'Mark / Recall',icon:'recall',rect:[38,8,38,80],render:MarkRecall.render,hidden:true});
globalThis.MaxxiaMarkRecall=MarkRecall;
