// RA08 – the census remains the sole source of named citizens. Near-field
// movement is collision-certified; town records persist across save/reload.
const Radiant=(()=>{
 const K=globalThis.RadiantKernel,L=globalThis.LivingOrdersKernel,body={mode:'ground',radius:.24,height:1.68},flat=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
 let graph=null,world=null,defs=new Map(),ids=new Map(),byChest=new Map(),byCrop=new Map(),active=[],clock=0,frameAt=-1,lastCrime=new Map(),candidates=[],scanAt=0,lastTownTick=0,round=0,job=null;
 const state=()=>s.radiant??={version:1,towns:{},salvage:{},convoys:[]};
 const hour=()=>Math.floor(MaxxiaSolarClock.time(s));
 const key=p=>p.join(','),siteFor=(d,id)=>d?.siteById.get(id);
 function sync(){
  const g=globalThis.iw07Network;
  if(g===graph&&world===s)return;
  graph=g;world=s;defs=new Map();ids=new Map();byChest=new Map();byCrop=new Map();lastCrime=new Map();active=[];candidates=[];job=null;clock=scanAt=lastTownTick=round=0;frameAt=-1;
  if(!g?.census||!g?.districts)return;
  const c=g.census,siteByNode=new Map(),lotById=new Map(g.districts.lots.map(l=>[l.x+','+l.z,l]));
  for(const [id,a] of Object.entries(c.sites)){
   const l=lotById.get(id);if(!l)continue;const t=g.districts.types[l.type];if(!t)continue;
   const plan=l.ba?.layout??t,[vx,vz]=[a.vx,a.vz],front=Math.floor((plan.plan.length+1)/2),w=Math.floor(plan.plan[0].length/2);
   const toWorld=(i,j)=>[l.x+(i-w)*vz+(j+1-front)*vx+.5,a.y,l.z-(i-w)*vx+(j+1-front)*vz+.5];
   const station=(plan.stations??[]).map(([i,j])=>toWorld(i,j));
   const entrance=[a.x+.5,a.y,a.z+.5],inside=[a.x+2*vx+.5,a.y,a.z+2*vz+.5];
   const point=station[0]??inside;
   const keeper=c.people[a.keeper]??c.people[a.staff[0]],activity=K.activityFor(t,keeper),goods=(c.kits[keeper?.role]?.goods??[]).filter(id=>CAT.templates[id]&&!CAT.templates[id].artifact&&!CAT.templates[id].transport);
   const storage=(plan.machines??[]).filter(m=>m[2]==='storage').at(-1);
   const chest=t.raActivity&&storage?toWorld(storage[0],storage[1]).map(Math.floor):null,crops=t.raActivity?(plan.machines??[]).filter(m=>m[2]==='cropBed').map(m=>toWorld(m[0],m[1]).map(Math.floor)):[];
   const oldFaith=L.FAITHS.find(f=>f.name===keeper?.faction&&/chapel|temple|shrine|monastery/i.test(t.name))?.id??null,faith=t.loFaith??oldFaith;const altar=faith?(plan.display??[]).map(([i,j])=>toWorld(i,j).map(Math.floor))[0]:null;
   const data={id,...a,type:t.id,activity,goods,faith,altar,order:t.loOrder??null,entrance,inside,point,stations:station,beds:plan.plan.flatMap((row,j)=>[...row].flatMap((c,i)=>c==='b'?[toWorld(Math.min(w*2,i+1),j)]:[])),chest,crops,healing:/hospital|infirmary|healer|chapel/i.test(t.name),ra:!!t.raActivity};
   let rows=siteByNode.get(a.node);if(!rows)siteByNode.set(a.node,rows=[]);rows.push(data);
  }
  for(const town of g.districts.towns){
   const n=g.nodes[town.index],sites=siteByNode.get(n.id);if(!sites?.length||!['capital','town','village'].includes(n.kind))continue;
   const d={id:n.id,n,town,sites,siteById:new Map(sites.map(q=>[q.id,q])),people:{},grid:null,expeditions:null};
   defs.set(n.id,d);
   for(const q of sites){if(q.chest)byChest.set(key(q.chest),{d,q});for(const p of q.crops)byCrop.set(key(p),{d,q});}
  }
  for(const [id,p] of Object.entries(c.people)){
   const a=c.sites[p.home],b=c.sites[p.work],d=defs.get(b?.node);
   // Authored story actors and guard patrols retain their exact established duties.
   if(!d||p.authored||p.patrol||a?.node!==b.node||!siteFor(d,p.home)||!siteFor(d,p.work))continue;
   d.people[id]={...p,loProfile:p.loProfile??L.profile(id,p,a.province??b.province)};ids.set(id,d);
  }
 }
 function ledger(d,create=true){
  let t=s.radiant?.towns[d.id];if(!t&&create){t=state().towns[d.id]=K.emptyTown(Math.max(0,hour()-12));for(const q of d.sites)K.siteStock(t,q.id,q.activity,q.goods);}
  return t;
 }
 function stockOf(d,q){return K.siteStock(ledger(d),q.id,q.activity,q.goods)}
 function physicalCounts(st,q){
  const v=st.inventories[UT04.id(q.chest)],stock={};for(const uid of v?.instanceIds??[]){const x=st.instances[uid];if(!x||!CAT.templates[x.templateId]||x.boundQuestId||x.affixes?.length||Object.keys(x.metadata??{}).length)continue;stock[x.templateId]=(stock[x.templateId]??0)+x.quantity;}return stock;
 }
 // Deployed warehouse inventory is authoritative: synchronize the actual
 // native item instances before a scheduled transaction; never reseed it.
 function pull(t,d,st=s.inventoryState){
  for(const q of d.sites){const row=t.sites[q.id];if(!row?.materialized||!q.chest)continue;row.stock=physicalCounts(st,q);}
 }
 function adjustPhysical(st,q,desired){
  if(!q.chest)return;
  const inv=st.inventories[UT04.id(q.chest)];if(!inv)return;
  const actual=physicalCounts(st,q),all=new Set([...Object.keys(actual),...Object.keys(desired)]);
  for(const id of all){const diff=(desired[id]??0)-(actual[id]??0);if(!diff)continue;
   if(diff>0){const t=CAT.templates[id];if(!t)continue;if(t.stackPolicy==='compatible')MaxxiaItemCore.issue(CAT,st,inv.inventoryId,id,{owner:'player',quantity:diff});else for(let i=0;i<diff;i++)MaxxiaItemCore.issue(CAT,st,inv.inventoryId,id,{owner:'player'});}
   else{let n=-diff;for(const uid of inv.instanceIds.slice()){const x=st.instances[uid];if(x.templateId!==id||x.boundQuestId||x.affixes?.length||Object.keys(x.metadata??{}).length)continue;let k=Math.min(n,x.quantity);x.quantity-=k;n-=k;if(x.quantity===0){inv.instanceIds=inv.instanceIds.filter(x=>x!==uid);delete st.instances[uid]}if(!n)break;}if(n)throw Error('Warehouse quantity changed');}
  }inv.revision++;
 }
 function reconcile(t,d,before){
  const sites=d.sites.filter(q=>q.chest&&t.sites[q.id]?.materialized&&JSON.stringify(t.sites[q.id].stock)!==JSON.stringify(before.sites[q.id]?.stock));
  if(!sites.length)return true;
  const old=s.inventoryState,st=MI.clone(old);
  try{for(const q of sites)adjustPhysical(st,q,t.sites[q.id].stock);st.revision++;MI.validate(CAT,st);s.inventoryState=st;spatialInvalidateInventory();return true;}catch(e){console.warn('Living warehouse transaction:',e.message);return false;}
 }
 function seedCrop(r){
  if(!s||r?.kind!=='cropBed')return false;const row=byCrop.get(key(r.p));if(!row)return false;const k='ra.crop.'+key(r.p);if(s.flags[k])return false;
  if(s.inventoryState.inventories[UT04.id(r.p)]?.instanceIds.length){s.flags[k]=true;return false;}
  const seed='AL-F01-01';if(!MaxxiaHearthHome.CROP_PROFILES[seed])return false;
  if(UT04.seedDemo([[r,{},null,[[seed,1]]]])){s.flags[k]=true;return true;}return false;
 }
 function materialize(r){
  sync();if(r?.kind!=='storage')return false;const binding=byChest.get(key(r.p));if(!binding)return false;const {d,q}=binding,t=ledger(d),row=stockOf(d,q);if(s.flags['estate_'+q.id.replace(',','_')])return false;if(row.materialized){pull(t,d);return true;}
  const old=s.inventoryState,st=MI.clone(old);
  try{UT04.record(st,r,true);const existing=physicalCounts(st,q),desired={...existing};for(const [id,n] of Object.entries(row.stock))if(CAT.templates[id])desired[id]=(desired[id]??0)+n;
   adjustPhysical(st,q,desired);st.revision++;MI.validate(CAT,st);s.inventoryState=st;row.materialized=true;row.stock=physicalCounts(st,q);t.serial++;spatialInvalidateInventory();checkpoint();return true;
  }catch(e){console.warn('Living stock admission:',e.message);return false;}
 }
 function expeditionSites(d){
  if(d.expeditions)return d.expeditions;
  const rows=(graph.pois?.sites??[]).filter(r=>!r.urbanHall&&!r.npcs?.length&&r.caches?.length&&/ruin|wreck|vault|cave|abandon|mine|crypt|lair|camp/i.test(r.category+' '+r.name)&&Math.hypot(r.entry[0]-d.n.x,r.entry[2]-d.n.z)<900);
  d.expeditions=rows.sort((a,b)=>Math.hypot(a.entry[0]-d.n.x,a.entry[2]-d.n.z)-Math.hypot(b.entry[0]-d.n.x,b.entry[2]-d.n.z)).slice(0,12);return d.expeditions;
 }
 function expeditionTick(d,t,from,to){
  if(to<=from)return;
  const salvage=state().salvage??=( {} ),sites=expeditionSites(d);if(!sites.length)return;
  for(const [id,p] of Object.entries(d.people)){
   const a=t.actors[id];if(!a||a.dead)continue;const traits=K.traits(id);
   if(a.expedition){
    const ex=a.expedition;if(to<ex.due)continue;delete a.expedition;
    const site=sites.find(q=>q.id===ex.site),c=site?.caches.find(x=>x.id===ex.cache);
    if(!c||site.design?.caches?.find(x=>site.id+':'+x.id===c.id)?.magic||salvage[c.id]||s.flags['poi.stocked.'+c.id]){K.log(t,to,id,'expedition empty',p.home,'Someone reached the cache first');continue;}
    const pair=c.items.find(([id,n])=>CAT.templates[id]&&n>0&&!CAT.templates[id].artifact&&!CAT.templates[id].transport&&!CAT.templates[id].reading&&!CAT.templates[id].tags?.includes('quest'));
    if(!pair)continue;
    // Use an item actually present in the authored cache. Native stock()
    // checks the same receipt, so it cannot generate a second copy.
    const success=K.hash(id+ex.cache+ex.due)%11;
    if(success===0){a.health=Math.max(5,a.health-35);K.log(t,to,id,'expedition injury',p.home,site.name);continue;}
    salvage[c.id]={item:pair[0],qty:1,by:id,site:site.id};a.bag??={};a.bag[pair[0]]=(a.bag[pair[0]]??0)+1;
    K.log(t,to,id,'salvage',p.home,site.name+' · '+CAT.templates[pair[0]].displayName);
   }else if(Math.floor(to/24)>Math.floor((from-1)/24)&&p.role==='Resident'&&traits.courage>70&&traits.ambition>65&&K.hash(id+Math.floor(to/24))%12===0&&a.health>60&&Object.keys(a.bag??{}).length<8){
    const available=sites.flatMap(site=>site.caches.filter(c=>!c.magic&&!site.design?.caches?.find(x=>site.id+':'+x.id===c.id)?.magic&&!salvage[c.id]&&!s.flags['poi.stocked.'+c.id]&&c.items.some(([id,n])=>CAT.templates[id]&&n>0&&!CAT.templates[id].artifact&&!CAT.templates[id].transport&&!CAT.templates[id].reading)).map(c=>({site,c})));
    if(available.length){const {site,c}=available[K.hash(id+to)%available.length];a.expedition={site:site.id,cache:c.id,due:to+6+Math.ceil(Math.hypot(site.entry[0]-d.n.x,site.entry[2]-d.n.z)/200)};K.log(t,to,id,'expedition departed',p.home,site.name);}
   }
  }
 }
 function salvageRemaining(id,rows){const r=s?.radiant?.salvage?.[id];if(!r)return rows;let left=r.qty;return rows.flatMap(([id,n])=>{if(id!==r.item||!left)return [[id,n]];const take=Math.min(left,n);left-=take;return n>take?[[id,n-take]]:[]});}
 function spoils(id){const r=detail(id);return r?Object.entries(r.a.bag??{}).filter(([id,n])=>CAT.templates[id]&&n>0).map(([id,n])=>({key:id,item:id,n,cost:Math.max(1,CAT.templates[id].baseValue)})):[];}
 function buySpoils(id,live){const r=detail(id);if(!r||!live())return;return Interaction.openLoot({title:r.p.name+' · Recovered curiosities',reach:live,noAll:true,rows:()=>spoils(id),take(row){const b=r.a.bag,current=b?.[row.item];if(!current||!live()||!Interaction.issue({...row,n:1},false))return false;if(--b[row.item]===0)delete b[row.item];r.a.gold+=row.cost;ledger(r.d).serial++;checkpoint();return true;}});}
 function convoys(d,t,h){
  if(graph?.realms)return; // RL08 uses persistent visible route journeys instead of abstract civic shipments.

  const v=state(),shipments=v.convoys??=( []);
  // The shared route graph, not a teleporting merchant, determines travel
  // time. A convoy carries reserved goods until it arrives at a visited town.
  for(let i=shipments.length-1;i>=0;i--){const c=shipments[i];if(c.to!==d.id||h<c.due)continue;
   const q=siteFor(d,c.destination),row=t.sites[c.destination];if(!q||!row)continue;pull(t,d);
   if((row.stock[c.item]??0)+c.qty>128||Object.values(row.stock).reduce((n,v)=>n+v,0)+c.qty>480)continue;const before=MI.clone(t);
   K.add(row.stock,c.item,c.qty);if(!reconcile(t,d,before)){Object.assign(t,before);continue;}
   shipments.splice(i,1);globalThis.LivingOrders?.notifyFreight(c,'arrived');K.log(t,h,q.keeper??'merchant','convoy arrived',q.id,c.item+' ×'+c.qty);
  }
  if(h%6!==0||shipments.length>=128)return;
  const neighbors=graph.edges.flatMap(e=>{const a=graph.nodes[e.i],b=graph.nodes[e.j];return a?.id===d.id?[{n:b,e}]:b?.id===d.id?[{n:a,e}]:[]}).filter(x=>x.n&&v.towns[x.n.id]);
  for(const {n,e} of neighbors.slice(0,6)){
   const dest=defs.get(n.id),other=dest&&ledger(dest,false);if(!other||shipments.some(c=>c.from===d.id&&c.to===dest.id))continue;
   pull(t,d);pull(other,dest);
   const source=d.sites.find(q=>['farm','mill','bake','market'].includes(q.activity)&&[K.BREAD,K.CABBAGE,K.FLOUR,K.WHEAT].some(id=>(t.sites[q.id]?.stock[id]??0)>12));
   if(!source)continue;const src=t.sites[source.id],item=[K.BREAD,K.CABBAGE,K.FLOUR,K.WHEAT].find(id=>(src.stock[id]??0)>12);
   const target=dest.sites.find(q=>['market','bake','mill'].includes(q.activity)&&(other.sites[q.id]?.stock[item]??0)<3&&other.sites[q.id]?.gold>=6*(K.FOOD_PRICE[item]??2));
   if(!target)continue;const dst=other.sites[target.id],before=MI.clone(t),qty=6,price=qty*(K.FOOD_PRICE[item]??2);
   src.stock[item]-=qty;src.gold+=price;dst.gold-=price;
   if(!reconcile(t,d,before)){Object.assign(t,before);dst.gold+=price;continue;}
   const path=e.path??[],meters=path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-path[i][0],p[2]-path[i][2]),0),due=h+Math.max(2,Math.ceil(meters/250));
   shipments.push({from:d.id,to:dest.id,source:source.id,destination:target.id,item,qty,due});K.log(t,h,source.keeper??'merchant','convoy departed',source.id,item+' to '+dest.n.name);other.serial++;break;
  }
 }
 function update(dt){
  if(!s||!iwActive()||!graph&& !globalThis.iw07Network)return;sync();if(!graph?.census)return;
  clock+=Math.min(.25,Math.max(0,dt));
  if(job){
   const end=performance.now()+3.2;let result=null;
   do{result=job.task.next();}while(!result.done&&performance.now()<end);
   if(result.done){const j=job;job=null;const current=ledger(j.d);pull(current,j.d);
    const changed=current.serial!==j.before.serial||j.d.sites.some(q=>current.sites[q.id]?.materialized&&JSON.stringify(current.sites[q.id].stock)!==JSON.stringify(j.before.sites[q.id]?.stock));
    if(!changed&&reconcile(j.stage,j.d,j.before)){for(const [id,a] of Object.entries(j.stage.actors))if(a.dead&&!j.before.actors[id]?.dead){const pos=NPCSocial.radiantPosition?.(id);if(pos)a.deathPos=pos;makeCorpse(a,j.d.people[id]);}s.radiant.towns[j.d.id]=j.stage;for(const [id,a] of Object.entries(j.stage.actors))if(a.dead&&!j.before.actors[id]?.dead)GQ.event('death',{id:'iw:'+id,source:'world'});expeditionTick(j.d,j.stage,j.before.hour,j.stage.hour);convoys(j.d,j.stage,j.stage.hour);}
   }
  }
  if(clock<scanAt)return;scanAt=clock+.6;
  const feet=MaxxiaEngine.position().feet;
  active=[...defs.values()].filter(d=>Math.max(Math.abs(feet[0]-d.n.x),Math.abs(feet[2]-d.n.z))<d.town.radius+45&&Math.abs(feet[1]-d.n.y)<35);
  for(const d of active)ledger(d);
  for(const r of UT.network().nearby(feet,24,'cropBed').slice(0,8))seedCrop(r);
  candidates=[];const h=hour();
  for(const d of active){const t=ledger(d);for(const [id,p] of Object.entries(d.people)){
   const old=NPCSocial.radiantPosition?.(id),a=t.actors[id];if(GQ.overlay(id))continue;if(a?.dead){const pos=a.deathPos??siteFor(d,a.lastSite)?.point;if(pos&&flat(feet,pos)<41)candidates.push({id,p,row:{a,goal:{activity:'dead',target:a.lastSite}},target:pos});continue;}
   const addr=siteFor(d,a?.target??(h%24<6||h%24>21?p.home:p.work));
   // Home and work both influence admission. A moving actor is never duplicated.
   if(!old&&addr&&flat(feet,addr.entrance)>48&&flat(feet,siteFor(d,p.home).entrance)>48)continue;
   const row=detail(id),target=destination(d,id,row.p,row.goal);if(row.a.expedition&&(!old||flat(old,target)<1.1))continue;if(target)candidates.push({id,p:row.p,row,target});
  }}
  // Only previously visited towns are persisted and simulated; the most
  // overdue town advances at most three hours per update.
  const pending=Object.keys(s.radiant?.towns??{}).map(id=>defs.get(id)).filter(d=>d&&ledger(d,false).hour<hour()).sort((a,b)=>ledger(a,false).hour-ledger(b,false).hour);
  if(job||!pending.length||clock<lastTownTick)return;lastTownTick=clock+.65;
  const d=pending[0],t=ledger(d);pull(t,d);const before=MI.clone(t),stage=MI.clone(t);
  const task=K.advanceSteps(stage,d.people,d.sites,hour(),{maxHours:1,arrived:(id,goal,h)=>{if(h<hour()-1)return true;
   // Far actors follow event time. Near actors must physically arrive to work;
   // a barricade can therefore cause a genuine missed shift and shortage.
   const p=NPCSocial.radiantPosition?.(id),q=siteFor(d,goal.target);if(p&&q&&goal.activity==='work'&&q.activity==='farm'&&q.crops.length&&flat(p,q.point)<7&&q.crops.every(v=>s.flags['ra.crop.'+key(v)]&&!UT.network().get(v)))return false;return !p||!q||flat(p,q.point)<7;
  }});
  job={d,before,stage,task};
 }
 function managed(id){return ids.has(id);}
 function identity(id){const d=ids.get(id),p=d?.people[id];if(!p)return null;const job=ledger(d,false)?.actors[id]?.job;return job?{...p,work:job.site,role:job.role,service:graph.census.kits[job.role]?.service??p.service,faction:graph.census.kits[job.role]?.faction??p.faction}:p;}
 function detail(id){
  const d=ids.get(id);if(!d)return null;const t=ledger(d,false);if(!t)return null;const p=identity(id),a=K.actor(t,id,p);
  return {d,p,a,goal:a.expedition?{activity:'expedition',target:p.home}:globalThis.LivingOrders?.fieldGoal(id,a,p)??K.plan(t,id,p,d.sites,hour()),traits:K.traits(id)};
 }
 function destination(d,id,p,goal){
  const q=siteFor(d,goal.target),a=siteFor(d,p.home);if(goal.activity==='gather'&&goal.point)return goal.point.slice();if(goal.activity==='expedition')return [d.n.x+.5,d.n.y,d.n.z+.5];if(!q)return a?.point??null;
  const stations=goal.activity==='sleep'&&q.beds.length?q.beds:q.stations;
  let point=goal.activity==='work'&&p.station&&goal.target===p.work?[p.station[0]+.5,q.y,p.station[1]+.5]:stations.length?stations[K.hash(id+goal.activity)%stations.length]:q.point;
  return point.slice();
 }
 function nearby(visit,raw,feet){
  if(!graph||!active.length)return;
  for(const {id,p,row,target} of candidates){
   const old=NPCSocial.radiantPosition?.(id),position=old??target;
   if(row.a.dead){if(!raw&&flat(feet,target)<35)visit(id,{...p,radiantCorpse:true},...target,0,Math.hypot(...feet.map((x,i)=>x-target[i])));continue;}
   if(GQ.overlay(id)||flat(feet,position)>41||Math.abs(feet[1]-position[1])>20||!raw&&!old)continue;
   const yaw=Math.atan2(feet[0]-position[0],feet[2]-position[2]);
   visit(id,{...p,radiant:true,raGoal:row.goal,raTarget:target},...position,yaw,Math.hypot(...feet.map((x,i)=>x-position[i])));
  }
 }
 function openDoor(r,e){const d=ids.get(r.id);if(!d)return;
  for(const q of [siteFor(d,r.person.home),siteFor(d,r.person.work),siteFor(d,r.person.raGoal?.target),siteFor(d,r.raFrom)]){if(!q)continue;
   for(const k of [0,1,2]){const p=[Math.floor(q.entrance[0])+k*q.vx,q.y,Math.floor(q.entrance[2])+k*q.vz];if(flat(r.p,p)>2.1)continue;const door=UT.network().get(p);if(door?.kind==='wooddoor'&&door.control==='either'&&!door.toggle&&!door.value){UT.network().use(p);return true;}}
  }return false;
 }
 function chooseWaypoint(r,target){
  const d=ids.get(r.id),q=siteFor(d,r.person.raGoal?.target);if(!d||!q||r.person.raGoal?.activity==='expedition')return target;
  const current=MaxxiaEngine.iw08Parcel(Math.floor(r.p[0]),Math.floor(r.p[2]));
  const l=current?.inside&&current?.b?.lot,from=l&&siteFor(d,l.x+','+l.z);
  if(from&&(from.id!==q.id||r.person.raGoal?.activity==='gather')&&flat(r.p,from.entrance)>1.1){r.raFrom=from.id;return from.entrance}
  if(r.person.raGoal?.activity==='gather'||flat(r.p,q.entrance)<=2.5||from?.id===q.id)return target;
  // Route through the existing paving grid. Small local route searches
  // still certify edges against live terrain and player alterations.
  if(!d.grid)d.grid=StreetLife.walkGrid(graph,d.town,d.n);
  const grid=d.grid,closest=(p,rad)=>{let best=null,score=Infinity;for(let x=-rad;x<=rad;x++)for(let z=-rad;z<=rad;z++){const a=Math.floor(p[0])+x,b=Math.floor(p[2])+z,n=x*x+z*z;if(n<score&&grid.has(a+','+b)){best=[a,b];score=n}}return best};
  const start=closest(r.p,5),end=closest(q.entrance,7);
  if(!start||!end)return q.entrance;
  if(flat(r.p,[start[0]+.5,q.y,start[1]+.5])>1.25)return [start[0]+.5,q.y,start[1]+.5];
  if(Math.hypot(start[0]-end[0],start[1]-end[1])<2)return q.entrance;
  const k=start.join(','),ek=end.join(','),queue=[start],prev=new Map([[k,null]]);let goal=start,score=Infinity;
  for(let i=0;i<queue.length&&i<2200;i++){const n=queue[i],nk=n.join(','),dist=Math.hypot(n[0]-end[0],n[1]-end[1]);if(dist<score){score=dist;goal=n}if(nk===ek)break;
   // A bounded breadth-first expansion over the real paved cells.
   for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=[n[0]+x,n[1]+z],ak=a.join(',');if(grid.has(ak)&&!prev.has(ak)){prev.set(ak,n);queue.push(a);}}
  }
  const route=[];for(let q=goal;q;q=prev.get(q.join(',')))route.unshift(q);
  const next=route[Math.min(4,route.length-1)];return next?[next[0]+.5,r.p[1],next[1]+.5]:q.entrance;
 }
 function step(r,e,delta,actors,player,now,walk){
  const target=r.person.raTarget;if(!target)return false;
  if(flat(r.p,target)<.55||flat(r.p,target)<1.4&&actors.some(a=>a!==r&&flat(a.p,target)<.7)){r.walking=false;r.raPath=null;r.raSearch=null;return true;}
  if(r.raKey!==r.person.raGoal.target||!r.raTarget||flat(r.raTarget,target)>.5){r.raKey=r.person.raGoal.target;r.raTarget=target.slice();r.raPath=null;r.raSearch=null;r.raRetry=0;}
  if(r.raRetry>now){r.walking=false;return true;}
  if(!r.raPath?.length){
   if(!r.raSearch){const waypoint=chooseWaypoint(r,target),dist=flat(r.p,waypoint),f=Math.min(1,5/Math.max(.001,dist)),w=[r.p[0]+(waypoint[0]-r.p[0])*f,r.p[1],r.p[2]+(waypoint[2]-r.p[2])*f];
    if(dist<.25||openDoor(r,e)){r.raRetry=now+.3;r.walking=false;return true;}
    const direct=e.groundRoute(r.p,w,body);
    if(direct)r.raPath=[direct];else r.raSearch=new CBNav.Search(r.p,w,(a,b)=>e.groundRoute(a,b,body),{step:.75,radius:8,limit:50,tolerance:.62});
   }
   if(r.raSearch){const status=r.raSearch.advance(2);if(status==='pending'){r.walking=false;return true;}r.raPath=r.raSearch.path;r.raSearch=null;if(!r.raPath.length){r.raRetry=now+1.5;r.walking=false;return true;}}
  }
  const next=r.raPath[0],d=flat(r.p,next);if(d<.12){r.raPath.shift();r.walking=false;return true;}
  const f=Math.min(1,delta*(r.person.raGoal?.activity==='flee'?2.65:1.5)/d),w=r.p.map((x,i)=>x+(next[i]-x)*f);
  if(flat(w,player)<.65&&Math.abs(w[1]-player[1])<1.4||actors.some(a=>a!==r&&flat(a.p,w)<.53&&Math.abs(a.p[1]-w[1])<1.4)){r.raPath=null;r.raRetry=now+.6;r.walking=false;return true;}
  const good=e.groundRoute(r.p,w,body);if(!good){r.raPath=null;r.raRetry=now+.5;openDoor(r,e);r.walking=false;return true;}walk(r,good,delta);return true;
 }
 // Merchant's existing barter panel is backed by a persistent civic
 // inventory, with shortages and purchases debited only on successful trade.
 function merchant(a){sync();const id=a.id?.replace(/^iw:/,''),d=ids.get(id);if(!d)return null;const p=identity(id),q=siteFor(d,p.work),t=ledger(d,false);if(!q||!t)return null;pull(t,d);return {d,q,t,row:stockOf(d,q)};}
 function takeFromWarehouse(st,q,id,n){
  const inv=st.inventories[UT04.id(q.chest)],bag=st.inventories.bag;if(!inv)return false;
  for(const uid of inv.instanceIds.slice()){const x=st.instances[uid];if(x.templateId!==id||x.boundQuestId||x.affixes?.length||Object.keys(x.metadata??{}).length)continue;
   const k=Math.min(n,x.quantity);if(k===x.quantity){inv.instanceIds=inv.instanceIds.filter(v=>v!==uid);bag.instanceIds.push(uid);}else{x.quantity-=k;MaxxiaItemCore.issue(CAT,st,'bag',id,{...x,quantity:k});}n-=k;if(!n)break;
  }inv.revision++;bag.revision++;return n===0;
 }
 function tradeCommit(m,buy,due,st){
  if(!m)return true;const row=m.row,next=MI.clone(row);
  for(const [id,n] of buy){if((next.stock[id]??0)<n)return false;next.stock[id]-=n;if(!next.stock[id])delete next.stock[id];}
  next.gold+=due;if(next.gold<0)return false;
  if(row.materialized&&m.q.chest){for(const [id,n] of buy)if(!takeFromWarehouse(st,m.q,id,n))return false;adjustPhysical(st,m.q,next.stock);}
  return ()=>{Object.assign(row,next);m.t.serial++;};
 }
 function makeCorpse(a,p){if(a.corpseLoot)return;const loot={...a.bag};for(const id of p.wear??[])if(CAT.templates[id]&&!CAT.templates[id].artifact&&!CAT.templates[id].transport)loot[id]=(loot[id]??0)+1;a.corpseLoot=loot;delete a.bag;}
 function combatBodies(x,z,range){if(!s||!iwActive())return [];return (NPCSocial.inspect().residents??[]).filter(r=>{const d=ids.get(r.id);return d&&Math.hypot(r.p[0]-x,r.p[2]-z)<range+.5&&!ledger(d,false)?.actors[r.id]?.dead&&!GQ.overlay(r.id)}).map(r=>({id:'ra:'+r.id,group:'radiant',x:r.p[0],y:r.p[1],z:r.p[2],radius:.31,height:1.68})).concat(globalThis.MaxxiaRealms?.bodies(x,z,range)??[]);}
 function isTarget(id){if(globalThis.MaxxiaRealms?.isTarget(id))return true;return typeof id==='string'&&id.startsWith('ra:')&&ids.has(id.slice(3));}
 function hurt(id,n){if(globalThis.MaxxiaRealms?.isTarget(id))return MaxxiaRealms.hurt(id,n);if(!isTarget(id)||!Number.isFinite(n)||n<=0)return 0;id=id.slice(3);const r=detail(id);if(!r||r.a.dead)return 0;const a=r.a,t=ledger(r.d),p=NPCSocial.radiantPosition?.(id);const amount=Math.min(a.health,Math.max(1,Math.round(n)));if(!amount)return 0;
  if(a.health<=amount||clock-(lastCrime.get(id)??-100)>1.3){GQ.law(a.health<=amount?'murder':'assault',a.health<=amount?100:15,id);lastCrime.set(id,clock);}a.health-=amount;a.fearUntil=hour()+2;a.mood=Math.max(0,a.mood-15);K.log(t,hour(),id,a.health?'assault':'death',a.lastSite,'Attacked by the player');
  if(!a.health){a.dead=true;if(p)a.deathPos=p;makeCorpse(a,r.p);note(r.p.name+' has fallen.');cue('fall');GQ.event('death',{id:'iw:'+id,source:'player'});}else{NPCSocial.rebuke(id,'Help! Guards!');note(r.p.name+' is fleeing.');}
  return amount;
 }
 function heal(id,n){if(globalThis.MaxxiaRealms?.isTarget(id))return MaxxiaRealms.heal(id,n);if(!isTarget(id)||!Number.isFinite(n)||n<=0)return 0;const r=detail(id.slice(3));if(!r||r.a.dead)return 0;const old=r.a.health;r.a.health=Math.min(100,old+Math.round(n));ledger(r.d).serial++;const healed=r.a.health-old;if(healed>0&&r.a.health>=85)GQ.event('interact',{id:'iw:'+id.slice(3),kind:'loHeal'});return healed;}
 function corpse(id){
  const d=ids.get(id),p=d?.people[id],t=d&&ledger(d,false),a=t?.actors[id];if(!a?.dead)return false;makeCorpse(a,p);
  const pos=a.deathPos??siteFor(d,a.lastSite)?.point,reach=()=>pos&&Math.hypot(...MaxxiaEngine.position().feet.map((v,i)=>v-pos[i]))<3.5;
  return Interaction.openLoot({title:p.name+' · Belongings',reach,rows:()=>[...(a.gold?[{key:'gold',gold:a.gold}]:[]),...Object.entries(a.corpseLoot).filter(([id,n])=>CAT.templates[id]&&n>0).map(([id,n])=>({key:id,item:id,n}))],take(row,all){if(!reach())return false;const n=all?row.n??1:1;if(!Interaction.issue({...row,n},false))return false;if(row.gold)a.gold=0;else{a.corpseLoot[row.item]-=n;if(!a.corpseLoot[row.item])delete a.corpseLoot[row.item];}t.serial++;checkpoint();return true;}});
 }
 function purse(id){const r=detail(id);return r?r.a.gold:null;}
 function debit(id,n){const r=detail(id);if(!r||!Number.isSafeInteger(n)||n<0||r.a.gold<n)return false;r.a.gold-=n;ledger(r.d).serial++;return true;}
 function gossip(id,other){const r=detail(id);if(!r)return null;const t=ledger(r.d),event=t.events.filter(e=>e.kind==='theft'||e.kind==='caught'||e.kind==='delivery'||e.kind==='death').at(-1);
  if(event&&event.h>=hour()-8){const q=siteFor(r.d,event.target)?.name??'town',who=r.d.people[event.id]?.name??'Someone';
   if(event.kind==='theft'||event.kind==='caught')return ['Did you hear about the theft at '+q+'?','The watch will have something to say about it.','Keep an eye on your own pantry.'];
   if(event.kind==='death')return ['Have you heard? '+who+' has died.','That is dreadful news.','Their household will need help.'];
   if(event.kind==='delivery')return ['Supplies came in from '+q+'.','Good. We were running a little short.'];
  }
  if(r.a.hunger>55)return ['I should find something to eat.','Try the nearest market.'];
  if(r.a.energy<30)return ['I can hardly keep my eyes open.','Go home and rest awhile.'];
  return null;
 }
 // RL05: exact civic goods receipts. Native materialized chests remain
 // authoritative, and the same reconciliation stages and validates each change.
 function realmWithdraw(node,item,n,price=0,kind='tax'){
  sync();const d=defs.get(node);if(!d||!CAT.templates[item]||!Number.isSafeInteger(n)||n<1)return null;const t=ledger(d);pull(t,d);
  const q=d.sites.filter(q=>['farm','mill','bake','market','craft','social'].includes(q.activity)&&(t.sites[q.id]?.stock[item]??0)>=n).sort((a,b)=>(t.sites[b.id].stock[item]??0)-(t.sites[a.id].stock[item]??0))[0];if(!q)return null;
  const before=MI.clone(t),row=t.sites[q.id];if(row.stock[item]===n)delete row.stock[item];else row.stock[item]-=n;
  const gold=kind==='tax'?Math.min(row.gold,Math.max(1,Math.floor(n/3))):0;row.gold+=price-gold;
  if(!reconcile(t,d,before)){Object.assign(t,before);return null}K.log(t,hour(),q.keeper??'collector','realm shipment',q.id,item+' ×'+n);return {town:node,site:q.id,quantity:n,gold};
 }
 function realmDeposit(node,item,n,price=0){sync();const d=defs.get(node);if(!d||!CAT.templates[item]||!Number.isSafeInteger(n)||n<1)return false;const t=ledger(d);pull(t,d);
  const q=d.sites.filter(q=>['market','bake','mill','craft','farm','social'].includes(q.activity)&&(t.sites[q.id]?.stock[item]??0)+n<=128&&Object.values(t.sites[q.id]?.stock??{}).reduce((s,v)=>s+v,0)+n<=480&&(t.sites[q.id]?.gold??0)>=price).sort((a,b)=>(t.sites[a.id].stock[item]??0)-(t.sites[b.id].stock[item]??0))[0];if(!q)return false;
  const before=MI.clone(t),row=t.sites[q.id];K.add(row.stock,item,n);row.gold-=price;if(!reconcile(t,d,before)){Object.assign(t,before);return false}K.log(t,hour(),q.keeper??'merchant','realm delivery',q.id,item+' ×'+n);return true;
 }
 function address(id){sync();const c=graph?.census,person=c?.people[id],d=ids.get(id)??defs.get(c?.sites[person?.work]?.node);if(!d||!person)return null;const p=identity(id)??person,q=siteFor(d,p.work);if(!q)return null;const t=ledger(d);pull(t,d);return {d,q,t,row:stockOf(d,q),p};}
 function temples(){sync();return [...defs.values()].flatMap(d=>d.sites.filter(q=>q.faith).map(q=>({id:q.id,name:q.name,faith:q.faith,altar:q.altar,point:q.point,entrance:q.entrance,town:q.town,node:d.id}))); }
 function siteContext(id){sync();const d=[...defs.values()].find(v=>v.siteById.has(id));if(!d)return null;const q=siteFor(d,id),t=ledger(d);pull(t,d);return {d,q,t,row:stockOf(d,q)};}
 function chestContext(pos){sync();const b=byChest.get(key(pos));return b?siteContext(b.q.id):null;}
 function altarAt(pos){sync();for(const d of active)for(const q of d.sites)if(q.altar&&key(q.altar)===key(pos))return {d,q,t:ledger(d),row:stockOf(d,q)};return null;}
 function transaction(ctx,fn){if(!ctx)return false;pull(ctx.t,ctx.d);const old=s.inventoryState,st=MI.clone(old),next=MI.clone(ctx.row);
  try{if(fn(next,st)===false)return false;if(next.materialized&&ctx.q.chest)adjustPhysical(st,ctx.q,next.stock);st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);if(!MN.fits(st,s.mx?.stock??{},s.mn?.parts??{},old)&&MI.weight(CAT,st,'bag')>MI.weight(CAT,old,'bag'))return false;s.inventoryState=st;Object.assign(ctx.row,next);ctx.t.serial++;spatialInvalidateInventory();EN.invalidate();updateHUD();return true;}catch(e){console.warn('Living Order transaction:',e.message);return false;}}
 function resident(id){const d=ids.get(id);if(!d)return null;const r=detail(id),a=r?.a,p=r?.p??d.people[id],q=siteFor(d,a?.target??p.work)??siteFor(d,p.home);return {id,p,a,position:NPCSocial.radiantPosition?.(id)??q?.point,site:q?.id,province:d.n.province,town:d.id};}
 function candidatesFor(node){sync();const d=defs.get(node);if(!d)return [];const t=ledger(d);return Object.entries(d.people).map(([id,p])=>{const a=t.actors[id],effective=identity(id)??p,q=siteFor(d,a?.target??effective.work)??siteFor(d,effective.home);return {id,p:effective,a,position:NPCSocial.radiantPosition?.(id)??q?.point,site:q?.id,province:d.n.province,town:d.id};});}
 function describe(id){const d=detail(id);if(!d)return null;const q=siteFor(d.d,d.goal.target);return {activity:d.goal.activity,place:q?.name??'home',hunger:d.a.hunger,energy:d.a.energy,gold:d.a.gold,mood:d.a.mood,crime:d.a.crime,traits:d.traits,faiths:d.a.faiths??d.p.loProfile?.faiths??[],emperor:d.a.emperor??d.p.loProfile?.emperor,guildRank:d.a.guildRank??d.p.loProfile?.rank??0,events:(ledger(d.d).events.filter(e=>e.id===id).slice(-3))};}
 function menu(){
  if(!dpDev())return;sync();
  const p=MaxxiaEngine.position().feet,nearest=[...defs.values()].sort((a,b)=>flat(p,[a.n.x,a.n.y,a.n.z])-flat(p,[b.n.x,b.n.y,b.n.z]))[0];
  const d=active[0]??nearest,t=d&&ledger(d,false);
  windowUI('radiantObserver','Living towns · observer',()=>'<p>NPC schedules, needs, supplies and consequences. Ordinary play has no extra menu.</p>'+(!d?'<p>Start a Normal world to generate the civic network.</p>':button('Visit '+d.n.name,()=>{MaxxiaEngine.relocate([d.n.x+.5,d.n.y,d.n.z+.5],0,0);syncVoxelPlayer();play();checkpoint()})+d.sites.filter(q=>q.ra&&['farm','mill','bake','market','social'].includes(q.activity)).sort((a,b)=>flat(p,a.entrance)-flat(p,b.entrance)).slice(0,6).map(q=>button('Visit '+q.name,()=>{MaxxiaEngine.relocate(q.entrance,0,0);syncVoxelPlayer();play();checkpoint()})).join('')+button('Advance 6 hours',()=>{s.hours+=6;play();note('Town routines will catch up in bounded steps.')})+button('Advance 24 hours',()=>{s.hours+=24;play();note('Town routines will catch up in bounded steps.')})+'<h3>'+esc(d.n.name)+'</h3><p>'+Object.keys(d.people).length+' autonomous census residents · '+d.sites.length+' workplaces and homes · '+(t?'Hour '+t.hour:'Not yet visited')+'</p><h4>Recent activity</h4>'+((t?.events??[]).slice(-24).reverse().map(e=>'<p>'+esc('Day '+(Math.floor(e.h/24)+1)+' '+e.h%24+':00 · '+(d.people[e.id]?.name??e.id)+' · '+e.kind+' · '+(siteFor(d,e.target)?.name??e.target)+' · '+e.detail)+'</p>').join('')||'No recorded events yet.')+'<h4>Residents near you</h4>'+NPCSocial.inspect().residents.filter(a=>ids.has(a.id)).slice(0,20).map(a=>{const r=describe(a.id);return '<p>'+esc(d.people[a.id]?.name??a.id)+' · '+esc(r.activity+' at '+r.place+' · Hunger '+r.hunger+' · Energy '+r.energy+' · '+r.gold+' gold')+'</p>'}).join(''))+button('Back',closeWindow), 'wide');
 }
 return {sync,tick:update,realmWithdraw,realmDeposit,recover(){job=null;graph=null;},managed,nearby,step,materialize,merchant,tradeCommit,describe,address,temples,siteContext,chestContext,altarAt,transaction,resident,candidatesFor,identity,purse,debit,gossip,combatBodies,isTarget,hurt,heal,corpse,salvageRemaining,spoils,buySpoils,menu,validate:w=>K.validate(w?.radiant),inspect:()=>({families:K.FAMILIES.length,active:active.map(d=>d.id),towns:s?.radiant?.towns??{},managed:ids.size,definitions:[...defs.values()].map(d=>({id:d.id,name:d.n.name,n:d.n,sites:d.sites.length,people:Object.keys(d.people).length})),positions:NPCSocial.inspect().residents.filter(a=>ids.has(a.id))})};
})();
globalThis.MaxxiaRadiant=Radiant;
