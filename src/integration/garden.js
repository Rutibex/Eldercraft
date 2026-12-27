let garden;
function gardenVisit(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1181.6,5,1203.65],Math.PI/2,-.54);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('Aim · Plant details     E · Harvest     Shift + R · Garden management');
}
function nearGarden(){return !!s&&s.loc==='island'&&s.x>=1177&&s.x<=1186&&s.y>=1202&&s.y<=1217}
function plantReach(o){
 if(o?.kind!=='plant'||s.loc!=='island')return false;
 const [x,y,z]=o.position;
 return Math.hypot(x-s.x,z-s.y)<=2.35&&voxelVisiblePoint(x,y+o.size[1]*.54,z,2.98,o.id);
}
function plantSoil(o){
 const [x,y,z]=o.position;
 const hit=MaxxiaEngine.floorSurface([x,y+.09,z],.13,o.id);
 return MaxxiaPlants.soil(hit)&&Math.abs(hit.position[1]-y)<.028;
}
function gardenTerrain(near=()=>true){
 let changed=false;
 for(const o of meObjects.list())if(o.kind==='plant'&&o.rooted&&near(o.position)&&!plantSoil(o)){
  garden.uproot(o.source);changed=true;
 }
 if(changed){meLastProps=-1;meRefresh();checkpoint()}
}
function plantState(o){
 if(!o.rooted)return 'Uprooted · growth paused';
 return o.remaining>0?o.stage+' · '+Math.ceil(o.remaining)+' h to regrow':o.stage==='Dormant'?'Out of season':'Ready to harvest';
}
function plantHint(o){
 const n=MI10ByNode[o.source];
 return [n.displayName,(o.rooted?'Rooted':'Uprooted')+' · '+n.quantity+' portions · '+harvestWeight(n.weightGrams)+' each','Effects: '+(harvestTraits(n.id)||'Unknown'),plantState(o),'In season: '+harvestSeason(n)+' · Regrowth '+n.respawnHours+' h',plantReach(o)?(o.rooted?(o.stage==='Ready'?'E harvest':'Not ready to harvest'):'E replant · G grab'):'Move closer'].join('\n');
}
function changeRoots(id){
 const o=meObjects.get(id);if(!plantReach(o)){note('Move closer.');return}
 const cost=o.rooted ? .35+.11*o.massKg:.25;
 if(!actionAllowed(cost))return;
 if(o.rooted){
  if(o.massKg>strengthNow().lift){note('Too heavy to uproot.');return}
  garden.uproot(o.source);
 }else{
  const b=motionOf(o);
  if(!b?.contacts.includes(null)||!plantSoil(o)){note('Set it on level grass, dirt or clay first.');return}
  if(meObjects.list().some(q=>q.rooted&&Math.hypot(q.position[0]-o.position[0],q.position[2]-o.position[2])<.68)){
   note('Leave more room between roots.');return
  }
  garden.plant(o.source,s.inventoryState);
 }
 spendPhysical(cost);s.inventoryState.revision++;meRefresh();checkpoint();play();
 note(o.rooted?'Uprooted · G to carry':'Planted · growth resumed');
}
function gardenHarvest(id){
 const o=meObjects.get(id);
 if(!plantReach(o)){note('Move closer to the plant.');return}if(!o.rooted||o.stage!=='Ready'){note(o.name+' · '+plantState(o));return}
 const n=MI10ByNode[o.source];
 if(invWeight('bag')+n.quantity*n.weightGrams>s.inventoryState.inventories.bag.capacity){note('Make room in your pack first.');return}
 if(!actionAllowed(.15))return;
 if(mi10Harvest(n)){spendPhysical(.15);meRefresh();checkpoint();if(page!=='play')play();else updateHUD()}
}
function plantWindow(o){
 if(!plantReach(o)){note('Move closer to the plant.');return}
 const n=MI10ByNode[o.source],count=s.inventoryState.plantNodes?.[o.source]?.harvests||0;
 windowUI('objects',o.name,()=>'<div class="plant-sheet">'+uiImage(n.alias)+'<div><strong>'+plantState(o)+'</strong><p>'+MI10Seasons[mi10Season(s.hours)]+' · Day '+(Math.floor(s.hours/24)+1)+' · '+massLabel(o.massKg)+'</p></div></div>'+
 '<p>Harvest '+n.quantity+' × '+esc(n.displayName)+' · '+massLabel(n.weightGrams/1000)+' each · '+n.respawnHours+' hours to regrow</p>'+
 '<p>In season · '+n.seasons.map(i=>MI10Seasons[i]).join(', ')+'<br>Previous harvests · '+count+'</p>'+
 '<p>'+(o.rooted?'Harvest leaves the roots intact. Uproot to move this plant with G.':'Place on level grass, dirt or clay. Release it, then use E to replant.')+'</p>'+
 button('Harvest',()=>gardenHarvest(o.id),!o.rooted||o.stage!=='Ready')+' '+button(o.rooted?'Uproot':'Replant',()=>changeRoots(o.id))+' '+button('Garden clock',gardenClock)+' '+back());
}
function gardenClock(){
 function advance(h){
  s.hours+=h;remains.hour=garden.hour=s.hours;mi12TravelTime(h);meLastProps=-1;meRefresh();checkpoint();
  if(s.hp>0)gardenClock();
 }
 const ready=meObjects.list().filter(q=>q.kind==='plant'&&q.rooted&&q.stage==='Ready').length;
 windowUI('objects','Garden clock',()=>'<p>'+MI10Seasons[mi10Season(s.hours)]+' · Day '+(1+Math.floor(s.hours/24))+' · '+ready+' of '+garden.rows.size+' plants ready</p>'+
 '<p>Advance world time. Fuel burns and timed effects expire. Loose plants cannot regrow.</p>'+
 button('Wait 24 hours',()=>advance(24))+' '+button('Next season',()=>advance(720-s.hours%720))+' '+back()+
 '<div class="garden-list">'+[...garden.rows].map(([id,{n}])=>{
  const o=meObjects.get('wo:plant:'+id);
  return '<div>'+uiImage(n.alias)+'<span>'+esc(o.name)+'<br><small>'+plantState(o)+'</small></span>'+button('Manage',()=>plantWindow(o),!plantReach(o))+'</div>';
 }).join('')+'</div>');
}
