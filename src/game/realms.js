// RL08: native realm actors, physical commodity ledgers and court services.
const Realms=(()=>{
 const K=globalThis.RealmMachine,W=globalThis.RealmWorld,M=globalThis.MaritimeMesh,E=()=>globalThis.MaxxiaEngine;
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),flat=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]),key=p=>p.join(','),body={mode:'ground',radius:.24,height:1.68},item=id=>CAT.templates[id]?.displayName??id;
 let graph=null,world=null,defs={},sites=[],byTitle={},people=new Map(),actors=new Map(),convoys=new Map(),stamp=null,timer=0,rt=0,round=0,mesh=new Map(),localSites=[],lastScan=null,selected=null,depots=new Map(),derived=null;
 function sync(){
  const g=globalThis.iw07Network;if(graph===g&&world===s)return !!g?.realms;
  graph=g;world=s;actors.clear();convoys.clear();people.clear();depots.clear();derived=null;defs={};sites=[];byTitle={};stamp=null;lastScan=null;localSites=[];timer=rt=round=0;
  if(!g?.realms||!s)return false;
  defs=K.defMap(g);sites=g.realms.sites;byTitle=Object.fromEntries(sites.map(q=>[q.title,q]));for(const d of Object.values(defs))for(const p of d.people)people.set(p.id,{d,p});
  stamp=new W.RealmStamp(g.realms,null);return true;
 }
 const active=()=>!!s&&s.loc==='island'&&iwActive()&&!utFlat()&&sync();
 function state(){if(!sync())return null;const v=s.realms??=K.emptyRealmState(graph,Math.max(0,MaxxiaSolarClock.time(s)));if(v.playerHouse&&!defs[v.playerHouse.id??'rl.player.house']){const h=v.playerHouse;h.id??='rl.player.house';const liege=defs[h.overlord];if(liege){const d={id:h.id,province:liege.province,rank:3,parent:h.overlord,name:h.name,house:h.name,title:'Knight',law:'Recognized landed household',custom:'Charter of recognition',children:[],settlements:[],rivals:[],claims:[],people:[],seat:'estate.'+h.id,center:[h.entry[0],h.entry[2]]};defs[d.id]=d;for(const [i,role] of ['Steward','Household guard','Cook','Retainer','Household guard','Household guard','Servant','Household guard','Archivist','Courtier','Household guard','Retainer'].entries()){const p={id:'rlp.'+d.id+'.'+i,name:role+' of '+h.name,role,slot:i+1,age:30,merit:60,claim:0};d.people.push(p);people.set(p.id,{d,p})}}}return v}
 function titleName(id){return defs[id]?.name??id}
 function personName(id){return id==='player'?'Wayfarer (you)':id?people.get(id)?.p.name??id:'Vacant'}
 function closeSites(x,z,r){return sites.filter(q=>x+r>=q.box[0]&&x-r<=q.box[3]&&z+r>=q.box[2]&&z-r<=q.box[5]);}
 function fixtures(x,y,z,r){return sync()?stamp.fixtures(x,y,z,r):[]}
 function ownerSite(r){if(!r||!sync())return null;const [x,y,z]=r.p;return closeSites(x,z,0).find(q=>y>=q.box[1]&&y<q.box[4]&&W.compiledEstate(q).fxCells.has(key(r.p)))??null}
 function fixtureOwner(r){const q=ownerSite(r);if(!q)return undefined;const t=state().titles[q.title];if(t.holder==='player'||K.standing(state(),q.title).member&&K.standing(state(),q.title).rank>=4&&['bed','chair','table','workbench','cookingFire','bookcase'].includes(r.kind))return null;return {name:personName(t.holder)==='Vacant'?titleName(q.title):personName(t.holder),id:t.holder,site:{name:q.name},person:null}}
 function physical(st,p){
  const q=st.inventories[UT04.id(p)],n={};for(const uid of q?.instanceIds??[]){const x=st.instances[uid];if(x&&K.GOODS.includes(x.templateId)&&!x.boundQuestId&&!x.affixes?.length&&!Object.keys(x.metadata??{}).length)n[x.templateId]=(n[x.templateId]??0)+x.quantity}return n;
 }
 function alter(st,p,id,n){
  const inv=st.inventories[UT04.id(p)];if(!inv)throw Error('Estate inventory missing');
  if(n>0){if(!CAT.templates[id])throw Error('Unknown commodity');if(CAT.templates[id].stackPolicy==='compatible')MaxxiaItemCore.issue(CAT,st,inv.inventoryId,id,{owner:'player',quantity:n});else for(let i=0;i<n;i++)MaxxiaItemCore.issue(CAT,st,inv.inventoryId,id,{owner:'player'})}
  else {let count=-n;for(const uid of inv.instanceIds.slice()){const x=st.instances[uid];if(!x||x.templateId!==id||x.boundQuestId||x.affixes?.length||Object.keys(x.metadata??{}).length)continue;const k=Math.min(count,x.quantity);x.quantity-=k;count-=k;if(!x.quantity){inv.instanceIds=inv.instanceIds.filter(q=>q!==uid);delete st.instances[uid]}if(!count)break;}if(count)throw Error('Insufficient estate cargo')}
  inv.revision++;
 }
 function commit(st){st.revision++;MI.validate(CAT,st);s.inventoryState=st;spatialInvalidateInventory();EN.invalidate();}
 function depot(d){if(state()?.playerHouse?.id===d)return state().playerHouse.depot??null;if(!depots.has(d))depots.set(d,byTitle[d]?W.compiledEstate(byTitle[d]).depot:null);return depots.get(d)}
 function simGraph(){
  const v=state(),h=v?.playerHouse;if(!h)return graph;if(derived)return derived;const d=defs[h.id];if(!d)return graph;
  const n={id:'realm-node.'+h.id,name:h.name,x:h.entry[0],y:h.entry[1],z:h.entry[2],province:d.province,kind:'estate',layer:'surface'},i=graph.nodes.length;
  const near=graph.nodes.filter(q=>q.province===n.province&&['town','village','capital','estate'].includes(q.kind)).sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0]??graph.nodes[0];
  const distance=Math.hypot(n.x-near.x,n.z-near.z),steps=Math.max(1,Math.ceil(distance/16)),path=[];
  for(let j=0;j<=steps;j++){const x=Math.round(near.x+(n.x-near.x)*j/steps),z=Math.round(near.z+(n.z-near.z)*j/steps),g=E().imperialInfo(x,z);path.push([x,Math.round((j===0?near.y:j===steps?n.y:g.height)*2),z,0])}
  const site={id:d.seat,title:d.id,node:n.id,entry:h.entry};
  derived={...graph,realms:{...graph.realms,titles:[...graph.realms.titles,d],sites:[...graph.realms.sites,site]},nodes:[...graph.nodes,n],edges:[...graph.edges,{i:graph.nodes.indexOf(near),j:i,rank:1,path,service:'Wagon',metres:Math.round(distance),hours:Math.max(1,Math.ceil(distance/600))}]};return derived;
 }
 function materialize(r){
  if(r?.kind!=='storage'||!active())return false;const site=ownerSite(r);if(!site)return false;const p=depot(site.title);if(!p||key(p)!==key(r.p))return false;const t=state().titles[site.title];
  if(t.materialized){const inv=s.inventoryState.inventories[UT04.id(p)];t.stock=inv?physical(s.inventoryState,p):{};return true;}
  const st=MI.clone(s.inventoryState);try{UT04.record(st,r,true);for(const [id,n] of Object.entries(t.stock))if(n&&CAT.templates[id])alter(st,p,id,n);commit(st);t.materialized=true;t.stock=physical(st,p);checkpoint();return true}catch(e){console.warn('Estate treasury admission',e.message);return false}
 }
 function stockEdit(id,item,n){
  const t=state()?.titles[id];if(!t)return false;if(!t.materialized)return n>0?K.addStock(t,item,n):K.takeStock(t,item,-n);
  const p=depot(id),inv=p&&s.inventoryState.inventories[UT04.id(p)];if(!inv)return false;
  t.stock=physical(s.inventoryState,p);const old={...t.stock};
  if(!(n>0?K.addStock(t,item,n):K.takeStock(t,item,-n)))return false;
  const st=MI.clone(s.inventoryState);try{alter(st,p,item,n);commit(st);return true}catch(e){t.stock=old;return false}
 }
 function reconcileStores(){const v=state();if(!v)return;for(const [id,t] of Object.entries(v.titles))if(t.materialized){const p=depot(id);t.stock=p?physical(s.inventoryState,p):{}}}
 function pose(j){
  let q=K.journeyPose(simGraph(),j);if(!q){const n=simGraph().nodes.find(n=>n.id===j.to);if(!n)return null;q={p:[n.x+.5,n.y,n.z+.5],yaw:0,service:simGraph().edges[j.legs.at(-1)?.edge]?.service??'Wagon',length:1,progress:1}}
  const p=q.p.slice(),i=E().imperialInfo?.(p[0],p[2]);if(q.service==='Airship'&&i){const end=Math.min(q.progress,1-q.progress)*5;p[1]=Math.max(p[1],i.height+Math.max(2,Math.min(30,end*30)));}
  else if(/Ferry|Packet ship/.test(q.service??'')&&i){if(i.water>i.height)p[1]=Math.max(i.water+.05,p[1]);else{p[1]=i.height+1;q.service='Wagon'}}
  return {...q,p};
 }
 function permit(j,a,b){
  if(!a||!b)return true;if(/Airship|Ferry|Packet ship/.test(b.service??''))return true;
  const f=E().position().feet,near=flat(a.p,f)<58||flat(b.p,f)<58;
  if(!near)return j.status!=='blocked'||j.returning||j.obstruction==='unloaded';
  const n=Math.max(1,Math.ceil(flat(a.p,b.p)/.65));if(n>96)return false;
  for(let i=1;i<=n;i++){const p=a.p.map((x,k)=>x+(b.p[k]-x)*i/n);if(E().backgroundTerrainReady&&!E().backgroundTerrainReady([Math.floor(p[0]-1),Math.floor(p[1]-2),Math.floor(p[2]-1)],[Math.floor(p[0]+1),Math.floor(p[1]+3),Math.floor(p[2]+1)])){j.obstruction='unloaded';return false}
   const h=E().routeHeight(p[0],p[2],p[1],{...body,radius:.43,height:1.8});if(h===null||!Number.isFinite(h)||!E().structureRead([Math.floor(p[0]),Math.floor(h-.1),Math.floor(p[2])]).solid){j.obstruction='geometry';return false;}
  }
  delete j.obstruction;return true;
 }
 const host={withdraw:(...a)=>MaxxiaRadiant.realmWithdraw(...a),deposit:(...a)=>MaxxiaRadiant.realmDeposit(...a),creditTitle:(id,it,n)=>stockEdit(id,it,n),debitTitle:(id,it,n)=>stockEdit(id,it,-n),permit};
 function costume(d,p){
  const armor=/guard|captain/i.test(p.role),mage=/mage|chaplain/i.test(p.role),royal=p.slot<3;
  const row=armor?['MX-I146','MX-I151','MX-D-ironcuirass','MX-D-irongreaves','MX-D-ironboots','MX-D-ironhelm','MX-D-sword']:mage?['MX-I163','MX-D-staff']:royal?['MX-I163','MX-D-silverring']:['MX-I146','MX-I151','MX-I149'];
  return row.filter(k=>CAT.templates[k]);
 }
 function goal(c,p,h){
  const role=p.role,cat=h<6||h>=22?'residential':h>=18?'court':/guard|captain/i.test(role)?'military':/mage|archivist/i.test(role)?'scholarship':/chaplain/i.test(role)?'sacred':/steward|treasurer/i.test(role)?'treasury':/servant|cook|kennel/i.test(role)?'service':'court';
  const all=c.preferred(cat,0),ground=all.filter(q=>q.level===0),r=ground.length?ground:all.length?all:c.preferred('circulation');if(!r.length)return null;
  const q=r[(p.slot*7)%r.length];return {p:c.station(q,p.slot),id:q.id,cat};
 }
 function legalSpawn(p){
  if(E().backgroundTerrainReady&&!E().backgroundTerrainReady(p.map(x=>Math.floor(x)-2),p.map(x=>Math.floor(x)+2)))return false;
  return E().navigationSegment(p,p,body);
 }
 function courtTick(v,f,dt){
  if(!lastScan||flat(lastScan,f)>12){lastScan=f.slice();localSites=closeSites(f[0],f[2],52)}
  const keep=new Set(),h=Math.floor(v.clock)%24,rows=[];
  for(const site of localSites){if(f[1]<site.box[1]-20||f[1]>site.box[4]+20)continue;const d=defs[site.title],c=W.compiledEstate(site);
   if(flat(f,[site.entry[0],f[1],site.entry[2]])<100)v.discovered[site.id]=true;
   const controller=v.titles[d.id].control,occupier=controller!==d.id?defs[controller]:null,roster=d.people.slice();
   if(occupier)for(let i=0;i<4;i++){const id='rlg.'+d.id+'.'+occupier.id+'.'+i,p={id,name:'Occupying guard of '+occupier.house+' '+(i+1),role:'Occupying guard',slot:i+12,age:30,merit:60,claim:0,occupier:occupier.id};roster.push(p);people.set(id,{d:occupier,p,garrison:true,site:d.id})}
   for(const p of roster){const st=v.people[p.id],baseGoal=goal(c,p,h),alert=v.titles[d.id].alertUntil>v.clock&&/guard|captain/i.test(p.role)&&f[1]>=site.box[1]&&f[1]<site.box[4]&&c.roomAt(f),g=alert?{p:f.slice(),id:'alert:'+Math.floor(f[0]/2)+','+Math.floor(f[1])+','+Math.floor(f[2]/2),cat:'alert'}:baseGoal;if(!g)continue;
    let a=actors.get(p.id);const start=st?.position&&(st.dead||v.clock-(st.lastAt??-100)<1)?st.position:(baseGoal?.p??g.p);
    if(!a){if(dist(start,f)>65||!legalSpawn(start))continue;a={id:p.id,p:start.slice(),draw:start.slice(),yaw:0,speed:0,goal:g.id,path:[],retry:0,person:{...p,wear:costume(p.occupier?defs[p.occupier]:d,p),look:p.slot%5,role:p.role,faction:p.occupier?titleName(p.occupier):d.name,rlActor:true,disposition:65,wildernessSite:site.id}};actors.set(p.id,a)}
    keep.add(p.id);a.person.radiantCorpse=!!st?.dead;a.person.rlSpeed=a.speed;
    if(st?.dead){a.speed=0;continue}
    if(dist(a.p,f)>85)continue;if(alert&&dist(a.p,f)<2.25&&E().navigationRay?.([a.p[0],a.p[1]+1.1,a.p[2]],[f[0],f[1]+1,f[2]])&&(a.strikeAt??0)<rt){a.strikeAt=rt+1.6;if(v.titles[d.id].holder!=='player'){const damage=Math.max(1,Math.round(4+d.rank));s.hp=MC01.incoming(a.id,s.hp,damage,'');cue('hurt');updateHUD()}}rows.push({a,g,c});
   }
  }
  if(v.playerHouse&&v.titles[v.playerHouse.id]?.force>0&&dist(f,v.playerHouse.entry)<35){const d=defs[v.playerHouse.id];for(const p of (d?.people??[]).slice(0,Math.min(d.people.length,v.titles[d.id].force))){const st=v.people[p.id],pos=st?.position??[v.playerHouse.entry[0]+.5+(p.slot%2?1:-1),v.playerHouse.entry[1],v.playerHouse.entry[2]+.5+Math.floor(p.slot/2)];if(!actors.has(p.id)&&legalSpawn(pos))actors.set(p.id,{id:p.id,p:pos,yaw:0,speed:0,path:[],person:{...p,wear:costume(d,p),look:p.slot%5,role:p.role,faction:d.name,rlActor:true,radiantCorpse:!!st?.dead,wildernessSite:d.id}});if(actors.has(p.id))keep.add(p.id)}}
  const network=UT.network();for(const r of network.nearby?.(f,35,'banner')??[]){const site=ownerSite(r);if(!site||r.kind!=='banner'||E().mxEdited?.(r.p))continue;const t=v.titles[site.title],controller=defs[t.control],tint=controller?.heraldry?.tint??(controller?.id??site.title).split('').reduce((a,b)=>a+b.charCodeAt(0),0)%6;if(t.control!==site.title){if(r.tint!==tint)network.edit(r.p,{tint},p=>E().mxRead(p));s.flags['rl.banner.'+key(r.p)]=true}else if(s.flags['rl.banner.'+key(r.p)]){if(r.tint!==tint)network.edit(r.p,{tint},p=>E().mxRead(p));delete s.flags['rl.banner.'+key(r.p)]}}
  for(const id of actors.keys())if(!keep.has(id))actors.delete(id);
  // Bound actual pathfinding work, even at a giant capital estate.
  for(let i=0;i<Math.min(6,rows.length);i++){const {a,g,c}=rows[(round+i)%rows.length];a.speed=0;
   if(a.goal!==g.id||(!a.path.length&&dist(a.p,g.p)>1&&rt>=a.retry)){a.goal=g.id;a.path=c.route(a.p,g.p,6000)??[];a.retry=rt+3}
   const p=a.path[0];if(!p)continue;const d=dist(p,a.p);if(d<.3){a.path.shift();continue}const step=Math.min(d,Math.max(.18,dt*1.4*Math.max(1,rows.length/6))),n=a.p.map((x,k)=>x+(p[k]-x)*step/d);
   if(flat(n,f)<.5&&Math.abs(n[1]-f[1])<1.6||rows.some(o=>o.a!==a&&flat(n,o.a.p)<.45&&Math.abs(n[1]-o.a.p[1])<1.4))continue;
   const from=a.p,network=UT.network();for(const door of network.nearby?.(from,1.7,'wooddoor')??[]){if(door.kind==='wooddoor'&&!door.toggle&&door.value<15&&ownerSite(door))network.use(door.p)}
   const next=E().groundRoute(from,n,body);if(next&&Math.abs(next[1]-n[1])<1.15){a.yaw=Math.atan2(next[2]-from[2],next[0]-from[0]);a.p=next;a.speed=1.4;const record=K.personState(v,a.id);record.position=next.slice();record.lastAt=v.clock;}
   else {a.path=[];a.retry=rt+2}
  }round+=6;
 }
 function crewPos(q,i){const a=q.yaw,C=Math.cos(a),S=Math.sin(a),air=q.service==='Airship',sea=/Ferry|Packet ship/.test(q.service??''),x=i===0?0:i===1?-1.55:i===2?1.55:(i%2?-1.0:1.0),z=i===0?1.2:i<=2?-.8:-2.6-Math.floor((i-3)/2)*1.25,y=air?.75:sea?.65:.08;return [q.p[0]+x*C+z*S,q.p[1]+y,q.p[2]-x*S+z*C]}
 function convoyTick(v,f,dt){
  convoys.clear();for(const j of v.journeys){const q=pose(j);if(!q||dist(q.p,f)>140)continue;const display={j,q};convoys.set(j.id,display);
   if(j.status!=='wreck'&&dist(q.p,f)<20)for(const c of Object.values(v.contracts))if(c.status==='active'&&c.journey===j.id&&c.kind==='escort'&&j.status==='travel')c.escortSeconds=(c.escortSeconds??0)+dt;
  }
 }
 function tick(dt){
  if(!active()||!s.hp||utFlat())return;const v=state();rt+=dt;timer+=dt;for(const a of actors.values()){a.draw??=a.p.slice();const length=dist(a.draw,a.p),step=Math.min(1,Math.max(0,dt)*3.0/Math.max(.001,length));a.draw=a.draw.map((x,i)=>x+(a.p[i]-x)*step)}
  const f=E().position().feet;if(timer<.20)return;const elapsed=Math.min(1,timer);timer=0;
  reconcileStores();K.advanceRealm(v,simGraph(),MaxxiaSolarClock.time(s),host,.12);
  courtTick(v,f,elapsed);convoyTick(v,f,elapsed);
 }
 function nearby(visit,raw,f){
  if(raw||!active())return;
  for(const a of actors.values()){const d=dist(f,a.p);if(d<40)visit(a.id,a.person,...(a.draw??a.p),a.yaw,d);}
  for(const {j,q} of convoys.values())for(let i=0;i<j.crew.length;i++){const p=crewPos(q,i),d=dist(f,p);if(d>36)continue;const def=defs[j.title],role=i===0?(j.kind.startsWith('tax')?'Tax collector':j.kind==='trade'?'Merchant':'Courier'):'Household guard',a={slot:i,role};visit(j.id+'.c'+i,{name:role+' of '+def.house,role,rlActor:true,rlSpeed:j.status==='travel'?1.4:0,radiantCorpse:j.crew[i]<=0,wear:costume(def,a),look:i,faction:def.name,wildernessSite:j.id},...p,Math.PI/2-q.yaw,d)}
 }
 function isTarget(id){return typeof id==='string'&&(people.has(id)||/^rlj\.\d+\.(c\d+|wagon)$/.test(id))}
 function getJourney(id){return state()?.journeys.find(j=>id.startsWith(j.id+'.'))}
 function bodies(x,z,r){
  if(!active())return [];const v=state(),out=[];const add=(id,p,radius=.32,height=1.68)=>{if(Math.hypot(x-p[0],z-p[2])<=r+radius)out.push({id,group:'radiant',x:p[0],y:p[1],z:p[2],radius,height})};
  for(const a of actors.values())if(!v.people[a.id]?.dead)add(a.id,a.draw??a.p);
  for(const {j,q} of convoys.values()){if(j.status!=='wreck')add(j.id+'.wagon',q.p,1.12,1.42);for(let i=0;i<j.crew.length;i++)if(j.crew[i]>0)add(j.id+'.c'+i,crewPos(q,i));}
  return out;
 }
 function hurt(id,n){
  const v=state();if(!v||!Number.isFinite(n)||n<=0)return 0;
  if(people.has(id)){const a=actors.get(id),row=people.get(id);let amount;if(row.garrison){const r=K.personState(v,id);amount=r.dead?0:Math.min(r.hp,Math.max(1,Math.round(n)));r.hp-=amount;if(!r.hp&&!r.dead){r.dead=true;r.deathHour=Math.floor(v.clock);K.playerRep(v,defs,row.d.id,-15,'Killed an occupying guard');K.event(v,'garrison death',row.d.id,row.p.name,row.site)}}else amount=K.hurtPerson(v,defs,id,n);if(amount){v.titles[row.d.id].alertUntil=v.clock+2;if(!v.people[id]?.dead&&v.clock-(v.people[id].assaultAt??-10)>.02){v.people[id].assaultAt=v.clock;GQ.law('assault',15,'iw:'+id)}}if(v.people[id]?.dead&&a){v.people[id].position=(a.draw??a.p).slice();a.person.radiantCorpse=true;GQ.law('murder',500,'iw:'+id);checkpoint()}return amount}
  const j=getJourney(id);if(!j)return 0;const i=Number(id.split('.c').at(-1)),vehicle=id.endsWith('.wagon'),before=vehicle?(j.hull??100):j.crew[i];if(!Number.isFinite(before)||before<=0)return 0;const damage=Math.min(before,Math.max(1,Math.round(n))),after=before-damage;if(vehicle)j.hull=after;else j.crew[i]=after;
  if(after===0){K.playerRep(v,defs,j.title,-15,vehicle?'Destroyed a convoy':'Killed a convoy officer');GQ.law(vehicle?'destruction':'murder',vehicle?100:500,id);}
  if(j.hull===0||j.crew.every(n=>n===0)){j.status='wreck';K.event(v,'convoy wreck',j.title,'Cargo remains at the wreck',j.id)}
  checkpoint();return damage;
 }
 function heal(id,n){const v=state();if(!v||!Number.isFinite(n)||n<=0)return 0;if(people.has(id)){const st=K.personState(v,id);if(st.dead)return 0;const b=st.hp;st.hp=Math.min(100,b+Math.round(n));return st.hp-b}const j=getJourney(id),i=Number(id.split('.c').at(-1));if(!j||!Number.isFinite(j.crew[i])||!j.crew[i])return 0;const old=j.crew[i];j.crew[i]=Math.min(100,old+Math.round(n));return j.crew[i]-old}
 function convoyMesh(q,j){
  const air=q.service==='Airship',sea=/Ferry|Packet ship/.test(q.service??''),wreck=j.status==='wreck',cargo=j.qty>0,k=[air?'air':sea?'sea':'land',wreck,cargo,j.kind].join(':');if(mesh.has(k))return mesh.get(k);
  const m=new M(),wood=wreck?[.19,.14,.11]:[.37,.23,.13],dark=[.15,.13,.12],metal=[.62,.53,.29],cloth=j.kind.startsWith('tax')?[.74,.52,.22]:j.kind==='muster'?[.65,.18,.16]:[.36,.54,.48];
  if(air){m.ell([0,3.45,0],[1.7,1.35,3.25],wreck?dark:cloth,10);m.box([0,.45,0],[1.3,.45,2.2],wood);for(const x of [-1,1])for(const z of [-1.7,1.7])m.tube([x,.8,z],[x,2.8,z],.045,.045,metal,5)}
  else if(sea){m.ell([0,.15,0],[1.6,.65,3.0],wood,10);m.box([0,.55,0],[1.2,.10,2.15],wood);m.tube([0,.55,0],[0,3.5,0],.07,.06,wood,6);m.quad([-.08,1,-1.8],[-.08,1,1.8],[-.08,3.2,1.8],[-.08,3.2,-1.8],cloth)}
  else{m.box([0,.55,0],[1.12,.26,1.85],wood);for(const x of [-1.20,1.20])for(const z of [-1.25,1.25])m.tube([x-.13,.50,z],[x+.13,.50,z],.50,.50,dark,10);m.box([0,1.1,1.40],[1,.14,.38],wood);if(!wreck){m.box([0,1.65,-.35],[1.14,.09,1.35],cloth);for(const x of [-1.08,1.08])for(const z of [-1.6,.9])m.tube([x,.75,z],[x,1.65,z],.045,.045,wood,5);m.tube([0,.75,1.8],[0,.5,2.8],.08,.08,wood,5);for(const x of [-.65,.65]){m.ell([x,.92,3.45],[.29,.38,.65],[.40,.29,.20],7);m.tube([x,1.02,3.76],[x,1.43,4.1],.22,.15,wood,6);m.ell([x,1.46,4.31],[.19,.22,.36],wood,6);for(const dx of [-.14,.14])for(const z of [3.04,3.8])m.tube([x+dx,.83,z],[x+dx,.08,z],.078,.05,dark,5);m.tube([x,1.4,3.1],[x,.65,1.7],.02,.02,metal,5)}}}
  if(cargo)for(const x of [-.55,.55])for(const z of [-.85,.15]){m.box([x,.96,z],[.44,.25,.40],wood);for(const z0 of [z-.3,z+.3])m.box([x,1.22,z0],[.45,.024,.04],metal)}
  const result=new Float32Array(m.v);mesh.set(k,result);return result;
 }
 function render(eq){if(!active())return;for(const {j,q} of convoys.values()){const a=-q.yaw,basis=[[Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)]];eq.offerMarine(j.id,'rl:'+q.service+':'+j.kind+':'+j.status+':'+(j.qty>0),()=>convoyMesh(q,j),q.p,basis,true)}}
 function reach(id){const f=E().position().feet;if(actors.has(id))return dist(f,actors.get(id).draw??actors.get(id).p)<4.1;const j=getJourney(id),q=j&&pose(j);if(!q)return false;return dist(f,q.p)<5.5}
 function corpse(id,p){const v=state(),a=K.personState(v,id);if(!a.dead)return false;const gear=(actors.get(id)?.person.wear??p.wear??[]).map((item,i)=>({item,n:1,key:'wear'+i}));return Interaction.openLoot({title:p.name+' · belongings',reach:()=>reach(id),rows:()=>[{key:'gold',gold:18},...gear].filter(q=>!(a.taken??[]).includes(q.key)),take(q){if(!reach(id)||!Interaction.issue(q,true))return false;(a.taken??=[]).push(q.key);checkpoint();return true}})}
 function convoyMenu(id){
  const v=state(),j=getJourney(id);if(!j||!reach(id))return false;const q=pose(j),canLoot=j.status==='wreck'||j.crew.every(n=>!n)||Interaction.sneaking(),buy=j.kind==='trade'&&!canLoot;
  const rows=()=>[...(j.qty?(buy?[...new Set([1,Math.min(4,j.qty),j.qty])].map(n=>({key:'cargo'+n,item:j.item,n,cost:(K.PRICES[j.item]??2)*n,detail:n+' units · '+((K.PRICES[j.item]??2)*n)+' gold'})):[{key:'cargo',item:j.item,n:j.qty,cost:0,detail:'Cargo'}]):[]),...(canLoot&&j.gold?[{key:'gold',gold:j.gold}]:[])];
  if(!buy&&!canLoot){windowUI('realmConvoy',titleName(j.title)+' · '+j.kind,()=>'<p>'+esc(j.kind)+' bound from '+esc(simGraph().nodes.find(n=>n.id===j.from)?.name??j.from)+' to '+esc(simGraph().nodes.find(n=>n.id===j.to)?.name??j.to)+'.</p><p>'+j.qty+' '+esc(item(j.item))+' · '+j.gold+' gold · '+esc(j.status)+'</p>'+button('Court and commissions',()=>court(j.title,id))+button('Continue',play));return true;}
  return Interaction.openLoot({title:titleName(j.title)+' · '+(buy?'Merchant cargo':'Convoy cargo'),reach:()=>reach(id),rows,take(a){if(!reach(id)||!rows().some(x=>x.key===a.key)||!Interaction.issue(a,!buy))return false;if(a.gold)j.gold=0;else{if(buy)v.titles[j.title].gold+=a.cost;j.qty-=a.n??j.qty}if(!buy){K.playerRep(v,defs,j.title,-12,'Seized convoy cargo');if(j.status!=='wreck')GQ.law('theft',Math.max(5,(a.cost??0)+12),j.id)}if(!j.qty&&!j.gold&&j.status==='wreck')K.seize(v,j,'salvaged');checkpoint();return true},noAll:buy});
 }
 function transactSupply(c){
  const v=state(),t=v.titles[c.title],st=MI.clone(s.inventoryState),bag=st.inventories.bag;
  if(t.gold<c.reward)return false;let n=c.qty;for(const uid of bag.instanceIds.slice()){const x=st.instances[uid];if(!x||x.templateId!==c.item||x.boundQuestId||Object.values(st.equipment).includes(uid))continue;const k=Math.min(n,x.quantity);n-=k;x.quantity-=k;if(!x.quantity){bag.instanceIds=bag.instanceIds.filter(q=>q!==uid);delete st.instances[uid]}if(!n)break}
  if(n)return false;try{st.gold+=c.reward;bag.revision++;st.revision++;MI.validate(CAT,st)}catch(e){return false}
  // Commit the player's transfer first, then add stock to the same native state.
  const old=s.inventoryState;s.inventoryState=st;if(!stockEdit(c.title,c.item,c.qty)){s.inventoryState=old;return false}
  if(!K.settleContract(v,defs,c))throw Error('Commission settlement invariant');spatialInvalidateInventory();EN.invalidate();checkpoint();return true;
 }
 function commission(c){
  const v=state();if(c.kind==='supply')return transactSupply(c);if(c.kind==='escort'&&((c.escortSeconds??0)<3||v.receipts[c.journey]?.status!=='arrived')||c.kind==='courier'&&!c.delivered)return false;
  const t=v.titles[c.title];if(t.gold<c.reward)return false;const st=MI.clone(s.inventoryState);st.gold+=c.reward;st.revision++;try{MI.validate(CAT,st)}catch(e){return false}
  if(!K.settleContract(v,defs,c))return false;s.inventoryState=st;spatialInvalidateInventory();checkpoint();return true;
 }
 function confirm(ok,success,fail='The court will not agree to this yet.'){if(ok){checkpoint();note(success)}else note(fail);return ok}
 function courtTraining(id,actor){
  const v=state(),t=v.titles[id],row=people.get(actor),role=row?.p.role??'Officer',list=/mage|archivist|chaplain/i.test(role)?['Alteration','Conjuration','Restoration','Enchanting','Alchemy','Spirit Speech']:/guard|captain/i.test(role)?['Long Blade','Block','Medium Armor','Marksman','Athletics']:['Etiquette','Mercantile','Streetwise','Perception','Science'],fee=K.standing(v,id).rank>=3?10:20;
  windowUI('realmTraining',titleName(id)+' · instruction',()=>back()+'<p>'+esc(role)+' · '+fee+' gold per lesson</p>'+list.filter(k=>Number.isFinite(s.skills[k])).map(k=>button(esc(k+' · '+s.skills[k]+' · '+fee+' gold'),()=>{if(!reach(actor)||v.people[actor]?.dead||s.skills[k]>=100||s.inventoryState.gold<fee)return;const st=MI.clone(s.inventoryState);st.gold-=fee;st.revision++;MI.validate(CAT,st);s.inventoryState=st;t.gold+=fee;LV.learned(k);spatialInvalidateInventory();checkpoint();courtTraining(id,actor)},s.skills[k]>=100||s.inventoryState.gold<fee)).join(''));
 }
 function courtTrade(id,actor){
  const v=state(),t=v.titles[id];if(!t||!reach(actor))return false;reconcileStores();const live=()=>reach(actor)&&!v.people[actor]?.dead;
  const rows=()=>Object.entries(t.stock).filter(([id,n])=>n>0&&CAT.templates[id]).map(([it,n])=>({key:it,item:it,n:1,cost:Math.max(1,(K.PRICES[it]??2)+1),detail:n+' in store · '+Math.max(1,(K.PRICES[it]??2)+1)+' gold per unit'}));
  return Interaction.openLoot({title:titleName(id)+' · household provisioning',reach:live,rows,noAll:true,take(a){
   if(!live()||(t.stock[a.item]??0)<1||s.inventoryState.gold<a.cost)return false;const old=s.inventoryState,st=MI.clone(old);
   try{st.gold-=a.cost;MaxxiaItemCore.issue(CAT,st,'bag',a.item,{owner:'player',quantity:1});st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);if(!MN.fits(st,s.mx?.stock??{},s.mn?.parts??{},old))return false;}catch(e){return false}
   s.inventoryState=st;if(!stockEdit(id,a.item,-1)){s.inventoryState=old;return false}t.gold+=a.cost;spatialInvalidateInventory();EN.invalidate();GQ.inventoryCommitted(old,{type:'realmPurchase'},{state:s.inventoryState});updateHUD();checkpoint();return true;
  }});
 }
 function court(id,actor=null){
  const v=state(),d=defs[id],t=v?.titles[id];if(!d||!t)return false;const a=K.standing(v,id),local=()=>actor?reach(actor)&&!v.people[actor]?.dead&&(!actor.startsWith('rlj.')||((getJourney(actor)?.crew[Number(actor.split('.c').at(-1))]??0)>0)):false,safe=fn=>()=>{if(!local()){note('Speak with a living officer at the estate.');return}fn();court(id,actor)};
  const title=titleName(id),site=byTitle[id],incoming=Object.values(v.contracts).filter(c=>c.status==='active'&&c.kind==='courier'&&c.destination===id&&!c.delivered),current=Object.values(v.contracts).find(x=>x.title===id&&x.status==='active'),roads=v.journeys.filter(j=>j.title===id&&j.status==='travel');
  windowUI('realmCourt',title,()=>back()+'<p><b>'+esc(d.title)+'</b> · '+esc(d.rank===0&&t.holder&&t.holder!=='player'?'Malichai '+(t.regnal??19)+' ('+personName(t.holder)+')':personName(t.holder))+' · '+esc(t.status)+'<br>'+esc(d.law)+' · '+esc(d.custom)+'</p><p>Legal title: '+esc(titleName(t.legal))+'<br>Control: '+esc(titleName(t.control))+'<br>Overlord: '+esc(t.overlord?titleName(t.overlord):'Independent')+' · Legitimacy '+t.legitimacy+' · Loyalty '+t.loyalty+'</p><p>Standing '+a.rep+' · '+esc(a.member?K.RANKS[a.rank]:'Not sworn')+' · '+a.served+' commissions served</p>'+
  (site?'<p>'+esc(site.name)+' · '+site.rooms+' rooms · '+esc(site.grammar)+'<br>'+esc('X '+site.entry[0]+' · Z '+site.entry[2])+'</p>':'<p>Seat not yet surveyed.</p>')+
  '<div class="row">'+(local()?(a.member?button('Resign allegiance',safe(()=>confirm(K.resign(v,id),'Allegiance resigned.')))+button('Petition for promotion',safe(()=>confirm(K.promote(v,id),'Rank increased.'))):button('Swear allegiance',safe(()=>confirm(K.join(v,defs,id),'Allegiance sworn.')))+(a.rep<0?button('Make amends · 100 gold',safe(()=>{const st=MI.clone(s.inventoryState);if(st.gold<100){note('You lack the payment.');return}st.gold-=100;st.revision++;MI.validate(CAT,st);s.inventoryState=st;t.gold+=100;K.playerRep(v,defs,id,10,'Restitution');spatialInvalidateInventory();checkpoint();note('The court accepts restitution.')})):'')):'')+button('Realm register',()=>register(d.province))+(site?button('Mark seat on map',()=>markSeat(site)):'')+'</div>'+
  '<h3>Domains</h3><p>'+d.children.map(titleName).map(esc).join(' · ')+'</p><p>'+d.settlements.map(k=>graph.nodes.find(n=>n.id===k)?.name??k).map(esc).join(' · ')+'</p><h3>Relations</h3>'+d.rivals.map(k=>button(esc(titleName(k)+' · '+K.relationship(v,defs,id,k)),()=>court(k))).join('')+
  '<h3>Charter and heraldry</h3><p>'+esc(d.charter??d.law)+' · '+esc(d.heraldry?.device??'Personal arms')+' · '+esc(d.heraldry?.trim??'')+'</p><p>Overlapping claims: '+(d.claims??[]).map(k=>esc(graph.nodes.find(n=>n.id===k)?.name??k)).join(' · ')+'</p><h3>Household</h3>'+d.people.map(p=>'<div>'+esc(p.name)+' · '+esc(p.role)+(p.parents?' · child of '+esc(p.parents.map(personName).join(' & ')):'')+((v.people[p.id]?.spouse??p.spouse)?' · spouse of '+esc(personName(v.people[p.id]?.spouse??p.spouse)):'')+(v.people[p.id]?.dead?' · deceased':t.holder===p.id?' · current holder':'')+'</div>').join('')+
  (local()?button('Purchase household provisions',()=>courtTrade(id,actor))+button('Court instruction',()=>courtTraining(id,actor)):'')+(t.holder==='player'?button('Administer this domain',()=>admin(id)):'')+(local()?incoming.map(q=>button('Deliver dispatch from '+esc(titleName(q.title)),safe(()=>{q.delivered=true;K.event(v,'dispatch delivered',id,'Sealed diplomatic dispatch received',q.id);checkpoint();note('Deliver report to the issuing court.')}))).join(''):'')+'<h3>Supply and commissions</h3><p>'+t.gold+' gold in treasury · '+Object.entries(t.stock).map(([k,n])=>esc(item(k)+' × '+n)).join(' · ')+'</p>'+
  (local()&&a.member?(current?'<p>'+esc(current.kind==='escort'?'Escort '+current.journey+' · '+Math.round(current.escortSeconds??0)+' seconds accompanied':current.kind==='courier'?'Carry sealed dispatch to '+titleName(current.destination)+(current.delivered?' · delivered':''):'Supply '+current.qty+' '+item(current.item))+' · reward '+current.reward+' gold</p>'+button('Report completion',safe(()=>confirm(commission(current),'Commission completed.','Required cargo or completed escort missing.'))):button('Accept supply commission',safe(()=>confirm(!!K.contract(v,defs,id,'supply',K.GRAIN,6),'Commission entered.')))+(t.overlord||d.children[0]?button('Accept diplomatic dispatch',safe(()=>{const q=K.contract(v,defs,id,'courier',K.GRAIN,1);if(q){q.destination=t.overlord??d.children[0];q.delivered=false}confirm(!!q,'Dispatch entered.')})):'')+roads.slice(0,3).map(j=>button('Escort '+esc(j.kind)+' · '+esc(j.id),safe(()=>confirm(!!K.contract(v,defs,id,'escort',j.item,j.qty,j.id),'Escort commission entered.')))).join('')):'')+
  (local()&&a.member?'<h3>Claims and recognition</h3>'+button('Petition for this title',safe(()=>confirm(K.petitionClaim(v,defs,id),'Claim entered.')))+button('Request lawful recognition',safe(()=>confirm(K.grantClaim(v,defs,id),'Title granted.')))+t.claimants.filter(p=>K.alive(v,p)).map(p=>button('Back '+esc(personName(p)),safe(()=>confirm(K.supportClaim(v,defs,id,p),'Claimant backed.')))).join('')+(d.rank===3?button('Purchase the landed charter · 5,000 gold',safe(()=>purchase(id))):'')+(d.rank===1?button('Seek provincial recognition of imperial claim',safe(()=>confirm(K.recognize(v,defs,id,'rl.imperial'),'Recognition recorded.'))):'')+(d.rank===0?button('Petition imperial accession',safe(()=>confirm(K.claimEmpire(v,defs),'You have been acclaimed Emperor.'))):''):'')+
  '<h3>Title history</h3>'+(t.history??[]).slice(-12).reverse().map(e=>'<div>'+esc('Day '+(Math.floor(e.hour/24)+1)+' · '+personName(e.holder)+' · '+e.reason)+'</div>').join('')+'<h3>Road traffic</h3>'+v.journeys.filter(j=>j.title===id||j.destTitle===id).map(j=>'<div>'+esc(j.kind+' · '+j.qty+' '+item(j.item)+' · '+j.status)+'</div>').join('')+'<h3>Recent record</h3>'+v.events.filter(q=>q.title===id||q.other===id).slice(-8).reverse().map(q=>'<div>'+esc('Day '+(Math.floor(q.hour/24)+1)+' · '+q.type+' · '+q.detail)+'</div>').join(''));
  return true;
 }
 function purchase(id){const v=state(),st=MI.clone(s.inventoryState),cost=5000;if(st.gold<cost){note('The charter costs 5,000 gold.');return false}st.gold-=cost;st.revision++;try{MI.validate(CAT,st)}catch(e){return false}if(!K.buyTitle(v,defs,id)){note('The charter requires high rank, standing and a stable household.');return false}s.inventoryState=st;v.titles[id].gold+=cost;spatialInvalidateInventory();checkpoint();note('The charter is yours.');return true}
 function admin(id){
  const v=state(),d=defs[id],t=v.titles[id];if(!d||!t||t.holder!=='player'){note('Only the recognized holder may administer the domain.');return}
  const act=fn=>()=>{confirm(fn(),'Domain record updated.','The necessary funds, authority or diplomatic standing are missing.');admin(id)};
  const fund=n=>{const st=MI.clone(s.inventoryState);if(st.gold<n)return false;st.gold-=n;st.revision++;try{MI.validate(CAT,st)}catch(e){return false}s.inventoryState=st;t.gold+=n;spatialInvalidateInventory();return true};
  windowUI('realmAdministration',d.name+' · administration',()=>back()+'<p>Treasury '+t.gold+' gold · Harvest levy '+t.tax+' units · Loyalty '+t.loyalty+' · Retainers '+t.force+'</p>'+button('Fund treasury · 100 gold',act(()=>fund(100)))+button('Recruit 4 retainers · 100 gold',act(()=>K.recruit(v,id,4)))+'<h3>Harvest levy</h3>'+[0,4,8,12,16,24].map(n=>button(String(n),act(()=>K.setLevy(v,id,n)),t.tax===n)).join('')+'<h3>Appoint officials</h3>'+['Steward','Marshal','Chancellor','Treasurer'].map((office,i)=>'<p>'+esc(office)+' · '+esc(personName(t.officers?.[office]))+'</p>'+d.people.filter(p=>K.alive(v,p.id)&&p.id!==t.holder).slice(0,8).map(p=>button(esc(p.name),act(()=>K.appoint(v,defs,id,p.id,office)))).join('')).join('')+'<h3>Diplomacy</h3>'+Object.values(defs).filter(p=>p.id!==id&&(p.province===d.province||p.rank===1)).map(p=>'<p>'+esc(p.name+' · '+K.relationship(v,defs,id,p.id))+'</p>'+['alliance','embargo','end embargo','war','peace'].map(k=>button(k,act(()=>K.diplomacy(v,defs,id,p.id,k)))).join('')).join(''));
 }
 function markSeat(site){selected=site.id;state().discovered[site.id]=true;checkpoint();note(site.name+' marked in the Realms atlas.');iwMap(null,8192,'realms')}
 function interact(id,p){if(!active())return false;if(id.startsWith('rlj.'))return convoyMenu(id);if(p.radiantCorpse)return corpse(id,p);const row=people.get(id);return row?court(row.d.id,id):false}
 function register(province=null){const v=state();if(!v){windowUI('realmRegister','Realm register',()=>back()+'<p>Begin a new Normal world to establish realm seats and their route network. Existing worlds are preserved.</p>');return}
  const roots=Object.values(defs).filter(d=>d.rank<=1),list=Object.values(defs).filter(d=>!province?d.rank<=1:d.province===province);
  windowUI('realmRegister','Lords of the Twelve Provinces',()=>back()+'<p>'+Object.keys(defs).length+' titles · '+sites.length+' seats · '+graph.realms.roomCount.toLocaleString()+' rooms · '+v.journeys.length+' journeys · '+Object.keys(v.war).length+' wars</p>'+button('All provinces',()=>register())+roots.filter(d=>d.rank===1).map(d=>button(esc(d.name),()=>register(d.province),province===d.province)).join('')+
   '<h3>Title register</h3>'+list.map(d=>{const t=v.titles[d.id],a=v.standing[d.id];return '<div style="margin:4px 0;padding-left:'+d.rank*12+'px">'+button(esc(d.name),()=>court(d.id))+' '+esc(personName(t.holder)+' · '+t.status)+(a?.member?' · sworn '+esc(K.RANKS[a.rank]):'')+'</div>'}).join('')+
   '<h3>Land grant</h3><p>Construct a roofed dwelling with a bed and storage on your own edited blocks, earn rank and standing with a liege, then seek recognition.</p>'+button('Register my new household',foundMenu,!!v.playerHouse)+(v.playerHouse?button('Administer '+esc(v.playerHouse.name),()=>admin(v.playerHouse.id))+'<p>'+esc(v.playerHouse.name)+' · '+esc(titleName(v.playerHouse.overlord))+' · X '+v.playerHouse.entry[0]+' · Z '+v.playerHouse.entry[2]+'</p>':'')+
   '<h3>Live road traffic</h3>'+v.journeys.slice(0,40).map(j=>'<div>'+esc(j.id+' · '+j.kind+' · '+j.qty+' '+item(j.item)+' · '+j.status)+' '+button('Track',()=>{selected=j.id;iwMap(null,8192,'realms')})+'</div>').join('')+
   '<h3>Imperial chronicle</h3>'+v.events.slice(-30).reverse().map(q=>'<div>'+esc('Day '+(Math.floor(q.hour/24)+1)+' · '+titleName(q.title)+' · '+q.type+' · '+q.detail)+'</div>').join(''));
 }
 function foundMenu(){
  const v=state(),f=E().position().feet.map(Math.floor);windowUI('realmFound','Recognize a landed household',()=>back()+'<p>Estate location: '+f.join(', ')+'</p><input id="rlHouseName" maxlength="60" value="Wayfarer House" aria-label="Household name"><p>Select a sworn liege.</p>'+Object.values(defs).filter(d=>v.standing[d.id]?.member&&v.standing[d.id].rank>=3).map(d=>button(esc(d.name),()=>{
   if(closeSites(f[0],f[2],30).length||!E().structureRead([f[0],f[1]-1,f[2]]).solid){note('Find a separate built dwelling.');return}let edited=0,walls=0,roof=0;for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++){const p=[f[0]+x,f[1]-1,f[2]+z];if(E().mxEdited(p)&&E().structureRead(p).solid)edited++;if(E().structureRead([p[0],f[1]+3,p[2]]).solid)roof++;if((Math.abs(x)===4||Math.abs(z)===4)&&E().structureRead([p[0],f[1]+1,p[2]]).solid)walls++}
   const has=kind=>{for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++){const b=[f[0]+x,f[1],f[2]+z],r=UT.network().get(b);if(r?.kind===kind&&E().mxEdited(b))return r}return null};
   const bed=has('bed'),storage=has('storage');if(edited<12||roof<12||walls<6||!bed||!storage){note('A roof, edited floor, walls, bed and storage are required.');return}
   const st=MI.clone(s.inventoryState);UT04.record(st,storage,true);MI.validate(CAT,st);if(K.foundHouse(v,defs,$('rlHouseName').value,f,d.id)){const h=v.playerHouse,t=v.titles[h.id];commit(st);h.depot=storage.p.slice();t.materialized=true;t.stock=physical(st,h.depot);derived=null;state();checkpoint();note('New household recognized.')}else note('The liege will not yet issue the charter.');register(d.province);
  })).join(''));
 }
 function questSummary(){const v=sync()&&s.realms;if(!v)return '';const a=Object.values(v.contracts);return a.length?'<h3>Realm commissions</h3>'+a.slice(-16).reverse().map(q=>'<p>'+esc(titleName(q.title)+' · '+q.kind+' · '+q.status)+' — '+q.reward+' gold</p>').join('')+button('Realm register',()=>register()):''}
 const colorCache=new Map();
 function color(province,x,z){const h=s?.realms?.playerHouse;if(h&&Math.hypot(h.entry[0]-x,h.entry[2]-z)<=h.radius)return '#52794b';let d=W.realmAt(graph?.realms,province,x,z);if(!d)return null;const control=s?.realms?.titles[d.id]?.control;if(control&&defs[control])d=defs[control];if(!colorCache.has(d.id))colorCache.set(d.id,'hsl('+((d.province.length*41+d.id.split('').reduce((a,b)=>a+b.charCodeAt(0),0)*17)%360)+',35%,42%)');return colorCache.get(d.id)}
 function map(ctx,span){if(!sync())return;const v=state(),X=x=>256+(x-s.x)*512/span,Z=z=>256+(z-s.y)*512/span;ctx.save();ctx.font='11px Georgia';
  for(const edge of graph.edges){const a=graph.nodes[edge.i],b=graph.nodes[edge.j];if(Math.max(Math.abs(a.x-s.x),Math.abs(b.x-s.x))>span&&Math.max(Math.abs(a.z-s.y),Math.abs(b.z-s.y))>span)continue;const path=edge.path?.length?edge.path.map(([x,,z])=>[x,z]):[[a.x,a.z],[b.x,b.z]];ctx.strokeStyle=edge.realmSpur?'#9e9675':'#777969';ctx.lineWidth=edge.realmSpur?1.1:.8;ctx.beginPath();for(let i=0;i<path.length;i++){const [x,z]=path[i];if(i===0)ctx.moveTo(X(x),Z(z));else ctx.lineTo(X(x),Z(z))}ctx.stroke()}
  for(const q of sites){const x=X(q.entry[0]),z=Z(q.entry[2]);if(x<0||x>512||z<0||z>512)continue;const t=v.titles[q.title],size=defs[q.title].rank<2?5:3;ctx.fillStyle=t.status==='stable'?'#f3d58b':'#f48872';ctx.fillRect(x-size,z-size,size*2,size*2);if(selected===q.id||span<=1500||defs[q.title].rank<2){ctx.fillText(q.name,x+7,z)}}
  for(const j of v.journeys){const q=K.journeyPose(simGraph(),j);if(!q)continue;const x=X(q.p[0]),z=Z(q.p[2]);if(x<0||x>512||z<0||z>512)continue;ctx.fillStyle=j.status==='blocked'||j.status==='wreck'?'#ff8067':'#85e2e0';ctx.beginPath();ctx.arc(x,z,3,0,Math.PI*2);ctx.fill();if(selected===j.id||span<=1500)ctx.fillText(j.kind+' '+j.id,x+5,z);if(selected===j.id){const gg=simGraph(),leg=j.legs[j.legIndex],e=leg&&gg.edges[leg.edge];if(e){const points=e.path?.length?e.path.map(([x,,z])=>[x,z]):[gg.nodes[leg.from],gg.nodes[leg.to]].map(a=>[a.x,a.z]);ctx.strokeStyle='#85e2e0';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<points.length;i++){const [X0,Z0]=points[i];if(i===0)ctx.moveTo(X(X0),Z(Z0));else ctx.lineTo(X(X0),Z(Z0))}ctx.stroke()}}}
  if(v.playerHouse){ctx.fillStyle='#a6ee8a';ctx.fillRect(X(v.playerHouse.entry[0])-3,Z(v.playerHouse.entry[2])-3,6,6)}ctx.restore()
 }
 function visit(site,where=site.entry){if(!dpDev())return;E().relocate([Math.floor(where[0])+.5,where[1],Math.floor(where[2])+.5],0,0);syncVoxelPlayer();resetMovementSample();actors.clear();lastScan=null;play();checkpoint();}
 async function advanceDays(days){if(!dpDev()||!state())return;const owner=s,v=state(),finish=Math.floor(MaxxiaSolarClock.time(s)+days*24);s.hours=finish;let batches=0;const start=performance.now();windowUI('rlAdvancing','Advancing realm history',()=>'<p id="rlAdvanceStatus">Simulating the political and trade ledgers…</p>');
  while(s===owner&&v.clock<finish-1e-5){K.advanceRealm(v,simGraph(),finish,host,.2);if(++batches%12===0){if($('rlAdvanceStatus'))$('rlAdvanceStatus').textContent='Day '+(Math.floor(v.clock/24)+1)+' · '+Math.max(0,Math.ceil((finish-v.clock)/24))+' days remaining';await new Promise(ok=>setTimeout(ok,0))}}
  if(s!==owner)return;checkpoint();proving();note('Advanced '+days+' days of realm history.')
 }
 function proving(){if(!dpDev())return;if(!sync()){register();return}const v=state();windowUI('realmProving','Realms · proving ground',()=>back()+'<p>Native current world · '+sites.length+' estates · '+graph.realms.roomCount+' rooms · '+v.journeys.length+' convoys</p>'+button('Advance 6 hours',()=>advanceDays(.25))+button('Advance one day',()=>advanceDays(1))+button('Advance 30 days',()=>advanceDays(30))+button('Realm register',()=>register())+button('Dispatch a real tax collector',()=>{const f=E().position().feet,d=Object.values(defs).filter(d=>d.rank===3&&d.settlements.length&&byTitle[d.id]?.routeService==='Wagon').sort((a,b)=>flat(f,byTitle[a.id].entry)-flat(f,byTitle[b.id].entry))[0];if(!d){note('No surveyed land estate with a taxable village.');return}const site=byTitle[d.id],j=K.dispatchCollection(v,simGraph(),d.id,site.node,d.settlements[0],12);if(j){checkpoint();note('Collector dispatched from '+site.name);proving()}else note('No route or convoy slots available.')})+'<h3>Visit any native estate</h3>'+sites.map(q=>button(esc(q.name+' · '+q.rooms+' rooms'),()=>visit(q))).join('')+'<h3>Current convoys</h3>'+v.journeys.map(j=>button(esc(j.id+' '+j.kind+' · '+j.status),()=>{const q=pose(j);if(q)visit({},q.p.map((x,i)=>i===0?x+3:x))})).join(''))}
 return {state,sync,tick,nearby,render,fixtures,fixtureOwner,materialize,bodies,isTarget,hurt,heal,interact,register,proving,questSummary,color,map,validate:data=>K.validateRealm(data?.realms),recover(){actors.clear();convoys.clear();lastScan=null;timer=0;},inspectPermit:(j,a,b)=>dpDev()&&permit(j,a,b),inspect:()=>({state:state(),actors:[...actors.values()],convoys:[...convoys.values()]})};
})();
globalThis.MaxxiaRealms=Realms;
