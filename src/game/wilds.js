
// PP04. Stable home sites, with simulation and atlas work restricted to nearby cells.
const Wilds=(()=>{
 const {hypot,sin,cos,atan2,min,max,floor}=Math,{height,hash}=PP;
 const sites=[
  ['East road',2135,1200,85,1,'A lone goblin watches the trail between town and Mirror Lake.'],
  ['Wolf run',2148,1260,5,3,'A hunting pack ranges south of the lake.'],
  ['Old burial field',1900,1200,121,3,'Husks rise in the western fields.'],
  ['Flint camp',2350,1090,97,3,'Scouts defend the northeast bank.'],
  ['Briar Hollow',2200,1400,73,1,'The silverback hits hard. Step back when it raises its arms.'],
  ['Bronze crossing',2250,1340,109,1,'A minotaur guards a ruby in the hills.'],
  ['Icewatch',2090,1010,169,1,'The golem of the Grey Teeth carries a diamond.']
 ];
 // health, attack, speed, notice distance, salvage, coins
 const stats={
  49:[18,3,1.65,15,'001',32],115:[9,2,1.6,10,'249',4],139:[23,4,1.9,16,'002',44],
  157:[11,3,2,10,'071',7],235:[8,3,2.2,10,'073',6],163:[29,5,2.2,18,'000',60],
  3:[2,0,3.8,6,'009',0],8:[5,0,4.5,9,'015',0],5:[6,2,2.75,12,'249',2],
  6:[8,3,2.3,4,'012',1],7:[16,4,2,7,'249',6],43:[5,2,1.9,9,'071',2],
  85:[6,2,2,11,'249',5],97:[8,2,2.4,12,'072',6],121:[10,3,1.35,10,'073',4],
  73:[22,5,1.85,15,'001',18],109:[26,6,2.1,15,'000',24],169:[32,7,1.65,16,'003',35]
 };
 const actors=new Map(),grid=new Map(),ecActive=new Map(),ecArchive=new Map(),ecPlans=new Map(),ecAttempts=new Map(),ecWait=new Map();
 let ecToken=null,ecSeed=null,ecSites=[],ecRoads=new Map(),ecRestored=false,ecCreated=0,ecRefilled=0;
 // UW15: bounded underground population, separate from authored encounters
 // and surface ecology. The serial guarantees a corpse and soul have one life.
 const darkActive=new Map(),darkHistory=new Set(),darkPending=new Map();
 let darkToken=null,darkSeed=null,darkSerial=0,darkNext=0,darkAttempt=0,darkTile=null,darkRoutes=[],darkSpawns=0;
 const DARK_CAP=18,DARK_THRESHOLD=7;
 let now=0,local=[],nextScan=0,lastX=-1,lastZ=-1,lastY=Infinity;
 const cell=(x,z)=>floor(x/32)+','+floor(z/32);
 const safe=(x,z)=>Math.abs(x-2055)<68&&Math.abs(z-1200)<44;
 function spawn(id,n,x,z,site=-1,dungeon=null,chief=false){
  const y=dungeon?-6:height(x,z);if(!dungeon&&(y<2||safe(x,z)||PP.deeps.entrance(x,z)))return;
  const k='MX-B'+String(n).padStart(3,'0'),t=MB01.catalogue.byId[k];
  const [maxhp,power,speed,notice,item,gold]=stats[n];
  const a={id:'pp4-'+id,k,n,site,X:x,Z:z,Y:y,h:max(.65,t.stats.heightM),name:t.name,maxhp,power,speed,notice,item:'MX-I'+item,gold,dungeon,boss:chief||site>=4};
  if(chief)a.name=dungeon.title;else if(a.boss)a.name=['Briarback','The Brass Warden','Icewatch Sentinel'][site-4]+' · '+a.name;
  actors.set(a.id,a);const c=cell(x,z);if(!grid.has(c))grid.set(c,[]);grid.get(c).push(a);reset(a);
 }
 // Herds on the lake margin and prey patches near wolf territories.
 for(const [j,x,z,n] of [[0,2161,1202,8],[1,2157,1198,3],[2,2164,1206,8],[3,2155,1266,3]])
  spawn('lake'+j,n,x+.5,z+.5);
 for(const a of [...actors.values()])if(a.n===5&&a.site<0&&hash(a.X,a.Z)<.65)spawn('trail'+a.X+'-'+a.Z,3,a.X+6,a.Z-3);
 function reset(a){delete a.phKnock;Object.assign(a,{x:a.X,y:a.Y,z:a.Z,hp:a.initialDead?0:a.maxhp,pulse:0,claimed:false,harvested:false,death:0,hurt:-100,wind:0,cool:0,angry:0,yaw:a.heading===undefined?hash(a.X,a.Z)*6.28:a.heading*Math.PI/180,turn:0,alert:false,cycle:a.cycle||0})}
 for(const [i,[name,x,z,n,count]] of sites.entries())for(let j=0;j<count;j++)spawn('s'+i+'-'+j,n,x+.5+j*2,z+.5+(j===1?3:j===2?-3:0),i);
 for(let x=1730;x<2690;x+=28)for(let z=730;z<1690;z+=28){
  const X=x+floor(hash(x,z)*22)+.5,Z=z+floor(hash(z,x)*22)+.5,h=height(X,Z);
  if(h<2||hash(x+71,z)>.61||sites.some(q=>hypot(X-q[1],Z-q[2])<27))continue;
  const pool=h>30?[7,97,8,5]:h<5?[43,43,3,6]:Z>1300?[6,8,5,3,73,8]:[3,8,5,6,7,85,3,8];
  spawn('w'+x+'-'+z,pool[floor(hash(z+22,x)*pool.length)],X,Z);
 }
 for(const b of PP.deeps.plans)for(const p of b.spawns)spawn('d'+b.id+'-'+p.i,p.n,b.X+p.u+.5,b.Z-p.v+.5,-1,b,!!p.boss);
 function removeSummon(a){actors.delete(a.id);const k=cell(a.X,a.Z),rows=grid.get(k);if(rows){const i=rows.indexOf(a);if(i>=0)rows.splice(i,1);if(!rows.length)grid.delete(k)}local=local.filter(x=>x!==a)}
 function hasSummon(id){return [...actors.values()].some(a=>a.summoned&&a.summoner===id&&a.hp&&a.summonEnd>now)}
 function addSummon(parent,n,p,duration){if(!parent?.hp||hasSummon(parent.id)||[...actors.values()].filter(a=>a.summoned).length>=8||!p)return false;
 const t=MB01.catalogue.byId['MX-B'+String(n).padStart(3,'0')];if(!t)return false;const id='cb-summon:'+parent.id,st=t.stats,[X,Y,Z]=p,a={id,k:t.id,n,site:-1,X,Y,Z,h:Math.max(.45,st.heightM),radius:Math.max(.15,st.radiusM),name:t.name+' (summoned)',maxhp:Math.min(25,Math.round(st.healthMin)),power:Math.max(2,Math.round(st.damageMin)),speed:st.movementMps,notice:st.sightM,item:'MX-D-scrap',gold:0,poi:parent.poi??'cb-summon',summoned:true,summoner:parent.id,summonEnd:now+Math.min(20,duration),mode:t.locomotion,loot:[],bounds:parent.bounds??[X-18,Y-12,Z-18,X+18,Y+18,Z+18],leash:20,underworld:parent.underworld,boss:false,dungeon:null};reset(a);actors.set(id,a);const k=cell(X,Z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);local.push(a);return true}
 function scan(force=false){
  syncPOI();
  for(const a of actors.values())if(a.summoned&&(!a.hp||a.summonEnd<=now||!actors.get(a.summoner)?.hp))removeSummon(a);
  const y=MaxxiaEngine.position()?.feet?.[1]??0;if(!force&&now<nextScan&&hypot(s.x-lastX,s.y-lastZ)<5&&Math.abs(y-lastY)<5)return;lastY=y;
  lastX=s.x;lastZ=s.y;nextScan=now+.4;local=[];syncWilderness(s.x,s.y);ecSync();darkSync();
  for(let x=floor(s.x/32)-3;x<=floor(s.x/32)+3;x++)for(let z=floor(s.y/32)-3;z<=floor(s.y/32)+3;z++)
   for(const a of grid.get(x+','+z)||[])if(hypot(a.x-s.x,a.z-s.y)<52&&(!a.underworld||Math.abs(a.y-(MaxxiaEngine.position()?.feet?.[1]??0))<20))local.push(a);
  if(s.ph01)for(const a of actors.values())if(!a.hp&&hypot(a.x-s.x,a.z-s.y)<52&&Math.abs(a.y-y)<20&&!local.includes(a))local.push(a);
  for(const [key,r] of Object.entries(s.ph01?.rags??{})){const pos=r.parts?.[0]?.p;if(!pos||Math.hypot(pos[0]-s.x,pos[2]-s.y)>52||Math.abs(pos[1]-y)>20)continue;const cut=key.lastIndexOf('|'),id=key.slice(0,cut),cycle=Number(key.slice(cut+1));let a=actors.get(id);if(!a&&ecArchive.has(id)){const v=ecArchive.get(id);a=ecRestore(ecActor(id,v.home.slice(1)),v.row);if(ecAdd(a))ecArchive.delete(id);else a=null}if(a&&!a.hp&&cycle===(a.cycle??0)&&!local.includes(a))local.push(a)}
  for(const [id,c] of Object.entries(s.advancement?.companions??{})){let a=actors.get(id);if(!a&&ecArchive.has(id)){const v=ecArchive.get(id);a=ecRestore(ecActor(id,v.home.slice(1)),v.row);if(ecAdd(a))ecArchive.delete(id);else a=null}if(!a)a=materializeSaved(id);if(a?.hp&&c.cycle===(a.cycle??0)){if(!local.includes(a)){if(c.p){[a.x,a.y,a.z]=c.p}local.push(a)}}else if(a&&!a.hp)delete s.advancement.companions[id]}
 }
 // IW14: the identities, spawn positions and loot are already baked into the
 // immutable world. This only indexes them; no procedural spawning at travel time.
 let poiGraph=null;const poiCache=new WeakMap()
 function syncPOI(){
  const g=globalThis.iw07Network?.pois??null;if(g===poiGraph)return
  for(const [id,a] of actors)if(a.poi&&!a.ec&&!a.dark){actors.delete(id);const k=cell(a.X,a.Z),set=grid.get(k);if(set){const i=set.indexOf(a);if(i>=0)set.splice(i,1);if(!set.length)grid.delete(k)}}
  poiGraph=g;wildTile=null;local=[];nextScan=0;lastX=lastZ=Infinity
  if(darkToken&&darkToken!==globalThis.iw07Network)darkClear();
  if(!g)return
  let rows=poiCache.get(g)
  if(!rows){
   rows=[]
   for(const r of g.sites)for(const m of r.monsters)rows.push(poiActor(r,m))
   poiCache.set(g,rows)
  }
  for(const a of rows){actors.set(a.id,a);const k=cell(a.X,a.Z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a)}
 }
 function poiActor(r,m){
   const t=MB01.catalogue.byId[m.template],st=t.stats,[X,Y,Z]=m.p,n=Number(t.id.slice(4)),maxhp=Math.round((st.healthMin+st.healthMax)/2)
   const storyActor=!!r.design?.story,human=t.family==='humanoid professions';
   const a={id:'poi:'+m.id,k:t.id,n,site:-1,X,Y,Z,storyActor,h:Math.max(storyActor&&human?1.7:.65,st.heightM),radius:st.radiusM,name:m.name||t.name,initialDead:!!m.dead,heading:m.heading,maxhp,power:m.hostile?Math.max(1,Math.round((st.damageMin+st.damageMax)/2)):0,speed:st.movementMps,notice:st.sightM,item:m.loot[0]?.[0]||'MX-D-scrap',gold:m.gold,poi:r.id,bounds:r.layer==='surface'&&!m.boss&&!m.dead&&!r.quest?r.box.map((v,i)=>v+(i<3?-1:1)*(i%3===1?2:7)):r.box,leash:r.layer==='surface'&&!m.boss&&!m.dead&&!r.quest?Math.max(13,m.leash??10):m.leash,mode:t.locomotion,loot:m.loot,boss:!!m.boss,dungeon:null,wilderness:!!r.wilderness,underworld:!!r.underworld}
   reset(a);return a
 }
 function addWild(r,m){
  const id='poi:'+m.id;if(actors.has(id))return actors.get(id)
  const a=poiActor(r,m),k=cell(a.X,a.Z);actors.set(id,a);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);return a
 }
 function questActors(overlays={}){
  const wanted=new Set(Object.entries(overlays).filter(([id,r])=>id.startsWith('poi:quest.')&&r.spawn).map(([id])=>id));
  for(const [id,a] of actors)if(a.quest&&!wanted.has(id)){actors.delete(id);const k=cell(a.X,a.Z),rows=grid.get(k);if(rows){const i=rows.indexOf(a);if(i>=0)rows.splice(i,1);if(!rows.length)grid.delete(k)}}
  for(const id of wanted){const r=overlays[id].spawn;if(!MB01.catalogue.byId[r.monster.template])throw Error('Invalid quest actor template');const a=addWild(r.site,r.monster);a.quest=true}
  local=[];nextScan=0;
 }
 let wildTile=null,deepAdmission=0,originSite=null;
 function stageOrigin(v){const next=v?.site??null;if(next===originSite)return;for(const [id,a] of actors)if(id.startsWith('poi:origin.')){actors.delete(id);const k=cell(a.X,a.Z),rows=grid.get(k);if(rows){const i=rows.indexOf(a);if(i>=0)rows.splice(i,1);if(!rows.length)grid.delete(k)}}originSite=next;wildTile=null;nextScan=0}
 function admitOrigin(x,y,z){if(!originSite)return;for(const m of originSite.monsters){if(actors.has('poi:'+m.id)||Math.hypot(x-m.p[0],y-m.p[1],z-m.p[2])>45||Math.abs(y-m.p[1])>20)continue;const p=m.p.map(Math.floor);if(MaxxiaEngine.backgroundTerrainReady?.([p[0],p[1]-1,p[2]],[p[0],p[1]+2,p[2]])===false)continue;if(MaxxiaEngine.mxRead(p)===0&&MaxxiaEngine.mxRead([p[0],p[1]+1,p[2]])===0&&MaxxiaEngine.structureRead([p[0],p[1]-1,p[2]]).solid)addWild(originSite,m)}}

 function admitBuried(x,y,z){
  if(y>=0||!BuriedPOI.underground([x,y,z]))return;
  let jobs=0;for(const r of BuriedPOI.local([x,y,z],52,18))for(const m of r.monsters){
   if(jobs>=3||actors.has('poi:'+m.id)||Math.hypot(m.p[0]-x,m.p[1]-y,m.p[2]-z)>35||Math.abs(m.p[1]-y)>14)continue;
   const p=m.p.map(Math.floor);if(MaxxiaEngine.backgroundTerrainReady?.([p[0]-1,p[1]-1,p[2]-1],[p[0]+1,p[1]+2,p[2]+1])===false)continue;
   jobs++;if(MaxxiaEngine.mxRead(p)!==0||MaxxiaEngine.mxRead([p[0],p[1]+1,p[2]])!==0||!MaxxiaEngine.structureRead([p[0],p[1]-1,p[2]]).solid)continue;addWild(r,m)
  }
 }
 function syncWilderness(x,z){
  if(!poiGraph?.wildernessVersion)return
  const y=MaxxiaEngine.position().feet[1];admitOrigin(x,y,z);const k=Math.floor(x/32)+','+Math.floor(y/16)+','+Math.floor(z/32);if(k===wildTile){if(y<0&&now>=deepAdmission){deepAdmission=now+1.1;admitBuried(x,y,z)}return}wildTile=k;deepAdmission=now+1.1;if(y<0)admitBuried(x,y,z)
  const sites=y<-65?(MaxxiaEngine.underworldSites?.(x,y,z,84)||[]):(MaxxiaEngine.imperialPOIs?.(x,z,110)||[]);for(const r of sites)for(const m of r.monsters)addWild(r,m)
  // Only visited/changed encounters persist; untouched far actors are cheap
  // to regenerate. Claimed corpses and wounded monsters retain their identity.
  for(const [id,a] of actors)if(!LVParley.contract(a)&&a.wilderness&&(a.hp===a.maxhp||a.initialDead&&!a.harvested)&&(!a.alert||a.underworld)&&!a.claimed&&(hypot(a.X-x,a.Z-z)>210||a.underworld&&Math.abs(a.Y-y)>50)){
   actors.delete(id);const k=cell(a.X,a.Z),rows=grid.get(k);if(rows){const i=rows.indexOf(a);if(i>=0)rows.splice(i,1);if(!rows.length)grid.delete(k)}
  }
 }
 // EC01 native population streaming. Existing authored encounters and
 // heritage mobs retain their original identities, placement and behavior.
 function ecRemove(a){actors.delete(a.id);ecActive.delete(a.id);const k=cell(a.X,a.Z),rows=grid.get(k);if(rows){const i=rows.indexOf(a);if(i>=0)rows.splice(i,1);if(!rows.length)grid.delete(k)}}
 function ecRoadIndex(graph){const out=new Map();for(const e of graph?.edges||[]){const path=e.path||[];for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],seg=[a[0],a[2],b[0],b[2],e.rank];
   for(let x=Math.floor((Math.min(a[0],b[0])-16)/EC.SIZE);x<=Math.floor((Math.max(a[0],b[0])+16)/EC.SIZE);x++)for(let z=Math.floor((Math.min(a[2],b[2])-16)/EC.SIZE);z<=Math.floor((Math.max(a[2],b[2])+16)/EC.SIZE);z++){const k=EC.key(x,z);if(!out.has(k))out.set(k,[]);out.get(k).push(seg)}
  }}return out}
 function ecRoadDistance(q,x,z){const [ax,az,bx,bz]=q,dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-ax-t*dx,z-az-t*dz)}
 function ecRoadNear(x,z){return ecRoads.get(EC.key(...EC.tile(x,z)))||[]}
 function ecClear(token,seed){for(const a of ecActive.values())ecRemove(a);ecArchive.clear();ecPlans.clear();ecAttempts.clear();ecWait.clear();ecToken=token;ecSeed=seed;ecSites=[];ecRoads=ecRoadIndex(token);ecRestored=false;ecCreated=ecRefilled=0}
 function ecEnsure(){const E=globalThis.MaxxiaEngine,seed=E?.imperialSeed?.(),token=globalThis.iw07Network??null;if(seed==null||!iwActive()||!token){if(ecSeed!==null)ecClear(null,null);return false}if(ecToken!==token||ecSeed!==seed)ecClear(token,seed);return true}
 function ecHome(a){return [a.id,a.X,a.Y,a.Z]}
 function ecRow(a){const p=LVParley.contract(a)?[a.X,a.Y,a.Z]:[a.x,a.y,a.z];return [a.id,...p,a.hp,a.death,a.claimed,a.cycle,Math.max(0,a.cool-now),a.harvested]}
 function ecRemember(a){if(a.hp!==a.maxhp||a.cycle||a.claimed||a.harvested)ecArchive.set(a.id,{home:ecHome(a),row:ecRow(a)});else ecArchive.delete(a.id)}
 function ecActor(k,p){const slot=EC.parse(k),t=slot&&MB01.catalogue.byId['MX-B'+String(slot.n).padStart(3,'0')];if(!slot||!t)throw Error('Invalid ecology slot');
  const st=t.stats,[X,Y,Z]=p,role=slot.kind,human=t.family==='humanoid professions',maxhp=Math.max(1,Math.round((st.healthMin+st.healthMax)/2)),power=(role==='predator'||role==='hostile'||role==='aquatic')?Math.max(1,Math.round((st.damageMin+st.damageMax)/2)):0;
  const a={id:k,k:t.id,n:slot.n,site:-1,X,Y,Z,h:human?Math.max(1.7,st.heightM):Math.max(.25,st.heightM),radius:Math.max(.12,st.radiusM),name:t.name,maxhp,power,speed:st.movementMps,notice:st.sightM,item:'MX-D-scrap',gold:0,poi:'ecology:'+slot.key,ec:slot,mode:t.locomotion,loot:[],bounds:[slot.cx*EC.SIZE,-128,slot.cz*EC.SIZE,(slot.cx+1)*EC.SIZE,384,(slot.cz+1)*EC.SIZE],leash:role==='hostile'?29:role==='predator'?27:23,boss:false,dungeon:null,wilderness:false};
  if(role==='hostile'){a.gold=human?2+EC.hash(k,'gold')%11:0;
   for(const [i,e] of (t.equipment||[]).entries())if(CAT.templates[e.itemId]&&EC.unit(k,'loot',i)<(e.dropChance??.18))a.loot.push([e.itemId,1]);
   if(human){a.gear=[];const used=new Set(),equipment=[{itemId:'MX-I165'},{itemId:'MX-I166'},...(t.equipment||[])];
    for(const e of equipment){const def=CAT.templates[e.itemId],slot=def?.slots?.find(k=>!used.has(k));if(!slot)continue;used.add(slot);const item=MaxxiaItemCore.makeInstance(CAT,e.itemId,'uid:ec-preview:'+a.gear.length,{...(e.materialId?{materialId:e.materialId}:{}),owner:'world'});a.gear.push({item,slot,equipped:true})}
   }
  }
  if(role!=='hostile'){
   const title=t.name.toLowerCase(),id=role==='aquatic'?({186:'MX-IT17-fangfish',187:'MX-IT17-reedfish',189:'MX-IT17-spindlefish',191:'MX-IT17-anglerfish'})[slot.n]:/deer|elk|stag/.test(title)?'MX-IT17-venison':/boar|wild pig/.test(title)?'MX-IT17-boar-meat':/rabbit|hare/.test(title)?'MX-UT07C5-rabbit-meat':/pheasant/.test(title)?'MX-IT17-pheasant-breast':/goat/.test(title)?'MX-IT17-goat-leg':/bird|duck|quail|hen/.test(title)?'MX-UT07C5-poultry':null;
   if(id&&CAT.templates[id])a.loot.push([id,1+EC.hash(k,'food')%2])
  }
  reset(a);return a;
 }
 function ecAdd(a){if(ecActive.size>=EC.MAX_ACTIVE||actors.has(a.id))return false;actors.set(a.id,a);ecActive.set(a.id,a);const k=cell(a.X,a.Z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);return true}
 function ecRestore(a,r){const [,x,y,z,hp,death,claimed,cycle,cool,harvested=claimed]=r;Object.assign(a,{x,y,z,hp,death,claimed,cycle,harvested,cool:now+cool});return a}
 function ecPlan(cx,cz){const key=EC.key(cx,cz);if(ecPlans.has(key)){const p=ecPlans.get(key);ecPlans.delete(key);ecPlans.set(key,p);return p}const p=EC.plan(ecSeed,cx,cz,(x,z)=>MaxxiaEngine.imperialInfo(x,z));ecPlans.set(key,p);if(ecPlans.size>64)ecPlans.delete(ecPlans.keys().next().value);return p}
 function ecProtected(x,z,role){
  const E=MaxxiaEngine,g=ecToken;if(E.imperialHeritage?.(x,z))return true;
  for(const t of g?.districts?.towns||[]){const n=g.nodes[t.index];if(n&&Math.max(Math.abs(n.x-x),Math.abs(n.z-z))<t.radius+8)return true}
  for(const r of ecSites){if(r.layer==='underground'){if(Math.hypot(x-r.entry[0],z-r.entry[2])<10)return true;continue}const b=r.box;if(b&&x>b[0]-5&&x<b[3]+5&&z>b[2]-5&&z<b[5]+5)return true}
  if(role==='hostile'&&ecRoadNear(x,z).some(r=>r[4]>=2&&ecRoadDistance(r,x,z)<5.5))return true;
  return false
 }
 function ecSpawnPoint(slot,attempt,feet,eye,yaw){
  const E=MaxxiaEngine;let [x,z]=EC.candidate(slot,attempt);
  // Bandits sometimes roam along verges, but never materialize in the road.
  if(slot.kind==='hostile'&&slot.n>=206&&slot.n<=235&&attempt%4!==3){const roads=ecRoads.get(EC.key(slot.cx,slot.cz))||[];if(roads.length){const q=roads[EC.hash(slot.id,attempt,'verge')%roads.length],dx=q[2]-q[0],dz=q[3]-q[1],len=Math.hypot(dx,dz)||1,f=EC.unit(slot.id,attempt,'verge-f'),side=EC.hash(slot.id,attempt,'side')%2?1:-1,r=9+EC.unit(slot.id,attempt,'setback')*8;x=q[0]+dx*f-dz/len*r*side;z=q[1]+dz*f+dx/len*r*side;if(Math.floor(x/EC.SIZE)!==slot.cx||Math.floor(z/EC.SIZE)!==slot.cz)[x,z]=EC.candidate(slot,attempt)}}
  const d=Math.hypot(x-feet[0],z-feet[2]);if(d<17||d>106||ecProtected(x,z,slot.kind))return null;
  const info=E.imperialInfo(x,z);
  if(slot.kind==='aquatic'){if(info?.fluid!==21||info.water-info.height<2.6)return null;
   const t=MB01.catalogue.byId['MX-B'+String(slot.n).padStart(3,'0')],body={radius:Math.max(.12,t.stats.radiusM),height:Math.max(.25,t.stats.heightM),mode:'water-only'},y=Math.max(info.height+.6,Math.min(info.water-1.7-body.height,info.ocean?feet[1]+(EC.unit(slot.id,'depth')-.5)*8:info.water-1.7-body.height-EC.unit(slot.id,'depth')*2.4)),p=[x,y,z],m=body.radius+.4;
   if(y+body.height>=info.water-.08)return null;
   if(E.backgroundTerrainReady&&!E.backgroundTerrainReady([x-m,y-1,z-m],[x+m,y+body.height+1,z+m]))return undefined;
   if(!MaxxiaAgriculture.waterId(E.mxRead(p.map(Math.floor)))||!MaxxiaAgriculture.waterId(E.mxRead([Math.floor(x),Math.floor(y+body.height*.65),Math.floor(z)]))||!E.navigationSegment(p,p,body)||!EC.outsideView(p,eye,yaw,(a,b)=>(E.backgroundRay??E.navigationRay).call(E,a,b)))return null;
   return p
  }
  if(!EC.dry(info))return null;
  const t=MB01.catalogue.byId['MX-B'+String(slot.n).padStart(3,'0')],margin=Math.max(.5,t.stats.radiusM+.2);if(E.backgroundTerrainReady&&!E.backgroundTerrainReady([x-margin,info.height-4,z-margin],[x+margin,info.height+Math.max(4,t.stats.heightM+4),z+margin]))return undefined;
  const f=E.floorSurface([x,info.height+3,z],6);if(!f?.support||f.objectId||f.entityId||Math.abs(f.position[1]-info.height)>1.25)return null;
  const flying=t.locomotion==='flight'||t.locomotion==='spectral';
  const p=[x,f.position[1]+(t.locomotion==='spectral'?1.1:flying?2.8+EC.unit(slot.id,'altitude')*1.8:0),z],body={radius:Math.max(.12,t.stats.radiusM),height:Math.max(.25,t.stats.heightM),mode:flying?'flight':'ground'};
  if(MaxxiaAgriculture.waterId(E.mxRead(p.map(Math.floor)))||!E.navigationSegment(p,p,body)||!EC.outsideView(p,eye,yaw,(a,b)=>(E.backgroundRay??E.navigationRay).call(E,a,b)))return null;
  for(const a of ecActive.values())if(a.hp&&Math.hypot(a.x-x,a.y-p[1],a.z-z)<a.radius+body.radius+.25)return null;
  if(AH.bodies(x,z,3).some(a=>Math.hypot(a.x-x,a.z-z)<body.radius+(a.radius??.5)))return null;
  return p
 }
 function ecSync(){
  if(!ecEnsure()||!s||s.loc!=='island')return;
  const E=MaxxiaEngine,player=E.position(),feet=player.feet,eye=player.eye,yaw=player.yaw??s.a;
  const dark=EC.night(globalThis.MaxxiaSolarClock?.time(s)??s.hours);
  for(const a of [...ecActive.values()])if(!LVParley.contract(a)&&(Math.hypot(a.x-feet[0],a.z-feet[2])>142||!a.alert&&(a.ec.nocturnal&&!dark&&a.hp&&EC.outsideView([a.x,a.y,a.z],eye,yaw,(x,y)=>(E.backgroundRay??E.navigationRay).call(E,x,y))))){ecRemember(a);ecRemove(a)}
  if(E.imperialHeritage?.(feet[0],feet[2])||feet[1]<E.imperialHeight(feet[0],feet[2])-5)return;
  const nearby=(ecToken.pois?.sites||[]).filter(r=>Math.hypot(r.entry[0]-feet[0],r.entry[2]-feet[2])<220);
  ecSites=[...nearby,...(E.imperialPOIs?.(feet[0],feet[2],145)||[])];
  const [cx,cz]=EC.tile(feet[0],feet[2]),plans=[];
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)plans.push(ecPlan(cx+i,cz+j));
  let jobs=0,attempts=0;
  const candidates=[];
  for(const plan of plans){
   const slots=plan.slots;
   for(const slot of slots){
    const a=ecActive.get(slot.id),saved=ecArchive.get(slot.id),row=a?ecRow(a):saved?.row;
    if(a?.hp||slot.nocturnal&&!dark&&(!row||row[4]>0)||(ecWait.get(slot.id)??0)>now)continue;
    const cohort=slots.filter(q=>slot.kind==='hostile'?q.kind==='hostile'&&q.nocturnal===slot.nocturnal:slot.kind==='aquatic'?q.kind==='aquatic':q.kind!=='hostile'&&q.kind!=='aquatic'),alive=cohort.filter(q=>{const a=ecActive.get(q.id),r=ecArchive.get(q.id)?.row;return a?a.hp>0:r?r[4]>0:true}).length;
    const refill=row&&row[4]===0&&(!slot.nocturnal||dark)&&EC.mayRefill(slot.kind,alive,cohort.length,now,row[5]);
    if(a&&!refill)continue;
    const x=row&&!refill?row[1]:slot.x,z=row&&!refill?row[3]:slot.z,d=Math.hypot(x-feet[0],z-feet[2]);if(d>112||(!row&&(d<16||ecProtected(slot.x,slot.z,slot.kind))))continue;
    candidates.push({slot,a,saved,row,refill,d})
   }
  }
  candidates.sort((a,b)=>(ecAttempts.get(a.slot.id)??0)-(ecAttempts.get(b.slot.id)??0)||a.d-b.d||a.slot.id.localeCompare(b.slot.id));
  const started=performance.now();for(const c of candidates){if(jobs>=5||attempts>=8||ecActive.size>=EC.MAX_ACTIVE||attempts>0&&performance.now()-started>4)break;
   const {slot,a,saved,row,refill}=c;
   if(ecArchive.size>=EC.MAX_RECORDS&&!row)break;
   if(saved&&!a&&!refill){const q=ecRestore(ecActor(slot.id,saved.home.slice(1)),row);if(ecProtected(q.x,q.z,slot.kind)&&q.hp)continue;
    if(ecRestored||!q.hp||EC.outsideView([q.x,q.y,q.z],eye,yaw,(x,y)=>(E.backgroundRay??E.navigationRay).call(E,x,y))){if(ecAdd(q)){ecArchive.delete(slot.id);jobs++}}continue}
   if(refill&&row&&!EC.outsideView([row[1],row[2],row[3]],eye,yaw,(x,y)=>(E.backgroundRay??E.navigationRay).call(E,x,y)))continue;
   const count=ecAttempts.get(slot.id)??0;attempts++;const p=ecSpawnPoint(slot,count,feet,eye,yaw);if(p===undefined){if(ecWait.size>=512)ecWait.delete(ecWait.keys().next().value);ecWait.set(slot.id,now+.65);continue}ecWait.delete(slot.id);if(ecAttempts.size>=512)ecAttempts.delete(ecAttempts.keys().next().value);ecAttempts.set(slot.id,count+1);if(!p)continue;
   const fresh=ecActor(slot.id,p);if(refill){fresh.cycle=row[7]+1;ecRefilled++;if(a)ecRemove(a)}else ecCreated++;
   if(ecAdd(fresh)){ecArchive.delete(slot.id);ecAttempts.delete(slot.id);jobs++}
  }
  ecRestored=false
 }
 function ecStats(){return {active:ecActive.size,archive:ecArchive.size,cachedPlans:ecPlans.size,created:ecCreated,refilled:ecRefilled,counts:[...ecActive.values()].reduce((o,a)=>(o[a.ec.kind]=(o[a.ec.kind]||0)+Number(a.hp>0),o),{})}}
 // Darkness is a property of the actual world, not the time of day.
 // Use raw sky and colored artificial light; unknown cells are never dark.
 function darkParse(id){
  const m=/^dark:(\d+):(\d+):(\d{3})$/.exec(id||'');if(!m)return null;
  const seed=+m[1],serial=+m[2],n=+m[3],t=MB01.catalogue.byId['MX-B'+m[3]];
  if(!Number.isSafeInteger(seed)||seed>4294967295||String(seed)!==m[1]||!Number.isSafeInteger(serial)||serial<1||String(serial)!==m[2]||!t||t.unique||t.disposition==='lawful')return null;
  return {seed,serial,n,t}
 }
 function darkRemove(a,remember=true){
  if(remember&&!a.hp&&s?.inventoryState?.soul14?.claimed?.includes('wild|'+a.id+'|0'))darkHistory.add(a.id);
  darkActive.delete(a.id);actors.delete(a.id);const k=cell(a.X,a.Z),rows=grid.get(k);
  if(rows){const i=rows.indexOf(a);if(i>=0)rows.splice(i,1);if(!rows.length)grid.delete(k)}
 }
 function darkClear(){for(const a of darkActive.values())darkRemove(a,false);darkActive.clear();darkHistory.clear();darkPending.clear();darkToken=null;darkSeed=null;darkSerial=0;darkNext=0;darkAttempt=0;darkTile=null;darkRoutes=[];darkSpawns=0}
 function darkAdd(a){if(darkActive.size>=DARK_CAP||actors.has(a.id))return false;darkActive.set(a.id,a);actors.set(a.id,a);const k=cell(a.X,a.Z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);return true}
 const darkHeight=t=>Math.max(t.family==='humanoid professions'?1.7:.25,t.stats.heightM);
 function darkActor(id,p){
  const d=darkParse(id);if(!d)throw Error('Invalid underground actor');
  const t=d.t,st=t.stats,[X,Y,Z]=p,hostile=t.disposition==='hostile'||t.disposition==='territorial';
  const a={id,k:t.id,n:d.n,site:-1,X,Y,Z,h:darkHeight(t),radius:Math.max(.12,st.radiusM),name:t.name,maxhp:Math.max(1,Math.round((st.healthMin+st.healthMax)/2)),power:hostile?Math.max(1,Math.round((st.damageMin+st.damageMax)/2)):0,speed:st.movementMps,notice:st.sightM,item:'MX-D-scrap',gold:hostile?Math.max(0,st.level-1):0,poi:'dark:'+id,underworld:true,dark:true,mode:t.locomotion,loot:[],bounds:[X-25,Y-12,Z-25,X+25,Y+12,Z+25],leash:24,boss:!!t.boss,dungeon:null,wilderness:false};
  if(t.family==='humanoid professions'){
   a.gear=[];const used=new Set();for(const e of [{itemId:'MX-I165'},{itemId:'MX-I166'},...(t.equipment||[])]){
    const def=CAT.templates[e.itemId],slot=def?.slots?.find(k=>!used.has(k));if(!slot)continue;used.add(slot);a.gear.push({item:MaxxiaItemCore.makeInstance(CAT,e.itemId,'uid:dark-preview:'+a.gear.length,{...(e.materialId?{materialId:e.materialId}:{}),owner:'world'}),slot,equipped:true});
   }
  }
  if(hostile)for(const [i,e] of (t.equipment||[]).entries())if(CAT.templates[e.itemId]&&EC.unit(id,'loot',i)<(e.dropChance??.18))a.loot.push([e.itemId,1]);
  reset(a);return a
 }
 const darkCatalog=Object.values(MB01.catalogue.byId).filter(t=>!t.unique&&t.disposition!=='lawful');
 function darkWeight(t,depth,wet){
  if(wet?t.locomotion!=='water-only'&&t.locomotion!=='amphibious':t.locomotion==='water-only')return 0;
  // All ordinary bestiary monsters can occur at suitable depths; tougher
  // ones enter the pool gradually. Neutral wildlife is uncommon, bosses rare.
  const target=depth<32?2.5:depth<105?4.5:depth<155?6.5:8.5,level=t.stats.level;
  if(level>Math.ceil(target)+2)return 0;
  return Math.max(1,10-Math.abs(level-target)*2)*(t.disposition==='hostile'?3:t.disposition==='territorial'?1.5:.22)*(t.boss ? .08 : 1)
 }
 function darkChoice(depth,wet,nonce,biome=0){
  const pool=darkCatalog.map(t=>[t,darkWeight(t,depth,wet)*(biome===1&&/spore|fung|moth/i.test(t.name)?9:biome===4&&/fire|flame|salamander|ember/i.test(t.name)?8:biome===3&&/water|marsh|cave/i.test(t.habitat)?4:biome===7&&/undead|planar/i.test(t.family)?3:t.habitat==='cave'?2:1)]).filter(r=>r[1]>0);
  let roll=EC.unit(darkSeed,nonce,'species')*pool.reduce((n,r)=>n+r[1],0);for(const [t,w] of pool){roll-=w;if(roll<0)return t}return pool.at(-1)?.[0]??null
 }
 function darkLight(E,p){const l=E.lightAt?.(...p);return !!l&&Number.isFinite(l.sky)&&Number.isFinite(l.artificial)&&l.sky<=1&&l.artificial<DARK_THRESHOLD&&(l.occlusion??0)<12}
 function darkDepth(E,p){const H=E.imperialHeight?.(p[0],p[2]);return Number.isFinite(H)?H-p[1]:-Infinity}
 function darkCheck(E,p,t,player){
  const depth=darkDepth(E,p);if(depth<12||!darkLight(E,[p[0],p[1]+.35,p[2]])||!darkLight(E,[p[0],p[1]+Math.min(1.45,Math.max(.35,darkHeight(t)*.75)),p[2]]))return false;
  const d=Math.hypot(p[0]-player.feet[0],p[1]-player.feet[1],p[2]-player.feet[2]);
  if(d<17||d>40||Math.abs(p[1]-player.feet[1])>13||!EC.outsideView(p,player.eye,player.yaw??s.a,(a,b)=>(E.backgroundRay??E.navigationRay).call(E,a,b)))return false;
  const margin=Math.max(.5,t.stats.radiusM+.2);if(E.backgroundTerrainReady&&!E.backgroundTerrainReady([p[0]-margin,p[1]-2,p[2]-margin],[p[0]+margin,p[1]+darkHeight(t)+2,p[2]+margin]))return false;
  const wet=MaxxiaAgriculture.waterId(E.mxRead(p.map(Math.floor))),mode=t.locomotion;
  if(wet?mode!=='water-only'&&mode!=='amphibious':mode==='water-only')return false;
  if(mode==='water-only'&&!MaxxiaAgriculture.waterId(E.mxRead([Math.floor(p[0]),Math.floor(p[1]+darkHeight(t)*.7),Math.floor(p[2])])))return false;
  const body={mode:mode==='spectral'?'flight':mode,radius:Math.max(.12,t.stats.radiusM),height:darkHeight(t)};
  if(!E.navigationSegment(p,p,body))return false;
  const near=[];for(let x=floor((p[0]-3)/32);x<=floor((p[0]+3)/32);x++)for(let z=floor((p[2]-3)/32);z<=floor((p[2]+3)/32);z++)near.push(...(grid.get(x+','+z)||[]));
  if(near.some(a=>a.hp&&Math.hypot(a.x-p[0],a.y-p[1],a.z-p[2])<Math.max(2,body.radius+(a.radius??.4)+.3)))return false;
  if([...darkActive.values()].some(a=>Math.hypot(a.x-p[0],a.y-p[1],a.z-p[2])<4))return false;
  // An authored refuge or NPC retains a safe berth, even when unlit.
  if(darkRoutes.refuges?.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<9))return false;
  return true
 }
 function darkSync(clock=now){
  const E=MaxxiaEngine,token=globalThis.iw07Network,seed=E.imperialSeed?.();
  if(!iwActive()||!token||seed==null||!E.lightAt||s.loc!=='island'){if(darkToken)darkClear();return}
  if(darkToken!==token||darkSeed!==seed){darkClear();darkToken=token;darkSeed=seed}
  if(clock<darkNext)return;darkNext=clock+.85;
  const player=E.position(),feet=player.feet,depth=darkDepth(E,feet);
  for(const a of [...darkActive.values()]){
   const d=Math.hypot(a.x-feet[0],a.y-feet[1],a.z-feet[2]);
   // Claimed corpses and old remains vacate a slot; living monsters stay
   // until distant. Light prevents new births but doesn't kill existing mobs.
   if(!LVParley.contract(a)&&(d>66||Math.abs(a.y-feet[1])>30||!a.hp&&(a.claimed&&now-a.death>18||now-a.death>135&&d>12)))darkRemove(a)
  }
  if(depth<12){darkPending.clear();return}
  const target=depth<32?5:depth<105?8:depth<155?10:12;
  const living=[...darkActive.values()].filter(a=>a.hp&&Math.hypot(a.x-feet[0],a.y-feet[1],a.z-feet[2])<42).length;
  if(living>=target||darkActive.size>=DARK_CAP){darkPending.clear();return}
  const tile=feet.map(v=>Math.floor(v/16)).join(',');
  if(tile!==darkTile){
   darkTile=tile;darkRoutes=[];darkRoutes.refuges=[];
   if(feet[1]>=-65){const nearby=[...(E.imperialPOIs?.(feet[0],feet[2],55)||[]),...(token.pois?.sites||[]).filter(r=>r.layer==='underground'&&Math.hypot(r.origin[0]-feet[0],r.origin[2]-feet[2])<75)];for(const r of nearby)for(const n of r.npcs||[])darkRoutes.refuges.push(n.p)}
   if(feet[1]<-65)for(const r of E.underworldSites?.(...feet,55)||[]){
    for(const npc of r.npcs||[])darkRoutes.refuges.push(npc.p);
    for(const route of [...(r.paths3||[]),...(r.routes3||[]).map(r=>r.points)])for(let i=0;i<route.length;i+=3){const q=route[i];if(Math.abs(q[1]-feet[1])<11&&Math.hypot(q[0]-feet[0],q[2]-feet[2])<44)darkRoutes.push(q)}
    for(const q of r.rooms||[])if(Math.abs(q.y-feet[1])<11)darkRoutes.push([q.x+.5,q.y,q.z+.5])
   }
  }
  // Recheck the same position with a fresh propagated field before admitting.
  let births=0;
  for(const [k,c] of darkPending){darkPending.delete(k);if(births>=2||living+births>=target||darkActive.size>=DARK_CAP)break;
   if(clock-c.at<.5||clock-c.at>5||!darkCheck(E,c.p,c.t,player))continue;
   const id='dark:'+seed+':'+(++darkSerial)+':'+c.t.id.slice(4);
   if(darkAdd(darkActor(id,c.p))){darkSpawns++;births++}
  }
  if(births+living>=target||darkActive.size>=DARK_CAP)return;
  // At most six native floor queries and two admissions per 850ms tick.
  // Sample both authored route witnesses and arbitrary dug/natural caves.
  let queries=0;for(let j=0;j<26&&queries<6&&darkPending.size<4;j++){
   const serial=++darkAttempt,angle=EC.unit(seed,serial,'angle')*Math.PI*2,r=18+EC.unit(seed,serial,'range')*18;
   let p=[Math.floor(feet[0]+Math.cos(angle)*r)+.5,feet[1]+[0,0,0,-3,3,-7,7][serial%7],Math.floor(feet[2]+Math.sin(angle)*r)+.5];
   if(j%2===0&&darkRoutes.length){const q=darkRoutes[EC.hash(seed,serial,'route')%darkRoutes.length];p=[Math.floor(q[0]+(EC.hash(serial,'x')%3-1))+.5,q[1],Math.floor(q[2]+(EC.hash(serial,'z')%3-1))+.5]}
   const d=Math.hypot(p[0]-feet[0],p[2]-feet[2]);if(d<17||d>39||darkDepth(E,p)<12||!darkLight(E,[p[0],p[1]+.6,p[2]]))continue;
   queries++;if(E.backgroundTerrainReady&&!E.backgroundTerrainReady([p[0]-1,p[1]-3,p[2]-1],[p[0]+1,p[1]+3,p[2]+1]))continue;
   const water=MaxxiaAgriculture.waterId(E.mxRead([Math.floor(p[0]),Math.floor(p[1]+.35),Math.floor(p[2])]));
   const t=darkChoice(darkDepth(E,p),water,serial,MaxxiaDepths.biomeAt(seed,...p));if(!t)continue;
   if(!water){
    const f=E.floorSurface([p[0],p[1]+1.4,p[2]],3.8);
    if(!f?.support||f.objectId||f.entityId)continue;p[1]=f.position[1];
    if(t.locomotion==='flight'||t.locomotion==='spectral')p[1]+=Math.min(1.2,Math.max(.45,t.stats.heightM*.55))
   }
   if(!darkCheck(E,p,t,player))continue;darkPending.set(p.map(Math.floor).join(','),{p,t,at:clock})
  }
 }
 function darkStats(){return {active:darkActive.size,living:[...darkActive.values()].filter(a=>a.hp).length,pending:darkPending.size,created:darkSpawns,serial:darkSerial,history:darkHistory.size}}
 function materializeSaved(id){
  if(actors.has(id))return actors.get(id)
  if(id.startsWith('poi:origin.')){const m=originSite?.monsters.find(a=>'poi:'+a.id===id);return m?addWild(originSite,m):null}
  const m=/^poi:((?:wild\.-?\d+\.-?\d+)|(?:uw\.-?\d+\.-?\d+\.[012])|(?:deep\.[LS]\.-?\d+\.-?\d+\.-?\d+)):/.exec(id)
  if(!m)return null
  const r=m[1].startsWith('deep.')?MaxxiaEngine.deepPOIId?.(m[1]):m[1].startsWith('uw.')?MaxxiaEngine.underworldSiteId?.(m[1]):MaxxiaEngine.imperialPOIId?.(m[1]),row=r?.monsters.find(a=>'poi:'+a.id===id)
  return row?addWild(r,row):null
 }
 const dist=a=>hypot(a.x-s.x,a.z-s.y);
 const sees=a=>MC03.clear([a.x,a.y+a.h*.73,a.z],[s.x,cameraY()-.24,s.y]);
 function storyGear(a){
  if(a.gear||MB01.catalogue.byId[a.k]?.family!=='humanoid professions')return CB.prepareGear(a);
  const t=MB01.catalogue.byId[a.k],used=new Set();a.gear=[];
  for(const e of [{itemId:'MX-I165'},{itemId:'MX-I166'},...(t.equipment||[])]){
   const def=CAT.templates[e.itemId],slot=def?.slots?.find(k=>!used.has(k));if(!slot)continue;
   try{const item=MaxxiaItemCore.makeInstance(CAT,e.itemId,'uid:pr-preview:'+a.gear.length,{...(e.materialId?{materialId:e.materialId}:{}),owner:'world'});used.add(slot);a.gear.push({item,slot,equipped:true})}catch(e){console.warn('Authored actor equipment fallback',a.k)}
  }return CB.prepareGear(a)
 }
 const visible=()=>{scan();return local.filter(a=>!GQ.actorState(a.id)?.hidden&&(!Pact.val(a.id,'invisibility')||Pact.val('player','detect-animal')||dist(a)<1.3)&&dist(a)<42&&Math.abs(a.y-(a.poi?cameraY()-1.5:groundHeight()))<17).map(storyGear)};
 function bodies(x,z,r){
  if(!s||s.loc!=='island')return [];
  scan();return local.filter(a=>a.hp&&!GQ.actorState(a.id)?.hidden&&hypot(x-a.x,z-a.z)<r+.8).map(a=>({group:'beast',id:a.id,x:a.x,y:a.y,z:a.z,radius:a.radius??(a.boss?.61:.41),height:a.h*1.18}));
 }
 function wound(a,n,player=true,inventory=s.inventoryState){
  if(!a?.hp||!Number.isFinite(n)||n<=0)return 0;if(player&&LVParley.friendly(a)){LVParley.harm(a);CB.harm(a)}
  const loss=min(a.hp,Math.max(1,Math.round(n)));a.hp-=loss;a.hurt=now;
  if(player){
   a.angry=now+9;MC01.result('player',a.id,loss,!a.hp);
   for(const b of local)if(b.n===a.n&&b.hp&&hypot(b.x-a.x,b.z-a.z)<10)b.angry=now+7;
  }
  if(!a.hp){if(a.summoned){a.death=now;a.wind=0;a.alert=false;return loss}if(player)Soul.capture(a,inventory);Pact.struck(a.id);a.death=now;a.wind=0;a.alert=false;if((a.ec||a.dark)&&['flight','spectral'].includes(a.mode)){const f=MaxxiaEngine.floorSurface?.([a.x,a.y+.15,a.z],18);if(f?.support&&!f.objectId&&f.position[1]>=a.bounds[1])a.y=f.position[1]}if(player){FieldBook.beast(a,true);cue('fall')}globalThis.MaxxiaPhysics?.death(a,loss)}
  if(player){if(a.hp)globalThis.MaxxiaPhysics?.knock(a,loss);GQ.event('injure',{id:a.id,hp:a.hp,template:a.k});if(!a.hp)GQ.event('kill',{id:a.id,template:a.k})}
  return loss;
 }
 function railPush(id,dx,dz){
  const a=actors.get(id);if(!a?.hp||!Number.isFinite(dx)||!Number.isFinite(dz)||Math.hypot(dx,dz)>.36)return null;
  const from=[a.x,a.y,a.z],x=a.x+dx,z=a.z+dz,rad=a.boss?.61:.41,f=MaxxiaEngine.floorSurface([x,a.y+.60,z],1.6);
  if(!f?.support||f.objectId||Math.abs(f.position[1]-a.y)>.58)return null;
  const p=[x,f.position[1],z];
  if(local.some(b=>b!==a&&b.hp&&Math.abs(b.y-a.y)<.8&&hypot(b.x-x,b.z-z)<Math.min(rad+(b.boss?.61:.41),hypot(a.x-b.x,a.z-b.z))))return null;
  if(!MaxxiaEngine.navigationSegment(from,p,{mode:'ground',radius:rad,height:a.h}))return null;
  a.x=p[0];a.y=p[1];a.z=p[2];return p;
 }
 function step(a,angle,speed,dt){
  a.yaw=angle;const d=speed*dt*AL05.move(a.id)*(typeof UT!=='undefined'?UT.physicalPace([a.x,a.y,a.z],a.h):1),x=a.x+cos(angle)*d,z=a.z+sin(angle)*d;
  if(!a.underworld&&safe(x,z)||a.ec&&ecProtected(x,z,a.ec.kind)||hypot(x-a.X,z-a.Z)>(a.leash??30)||local.some(b=>b!==a&&b.hp&&Math.abs(a.y-b.y)<2&&hypot(x-b.x,z-b.z)<.73))return false;
  if(a.poi){
   const E=MaxxiaEngine,from=[a.x,a.y,a.z],body={radius:a.radius,height:a.h,mode:a.mode==='spectral'?'flight':a.mode}
   let p=[x,a.y,z]
   if(a.mode==='ground'||a.mode==='amphibious'&&!MaxxiaAgriculture.waterId(E.mxRead(p.map(Math.floor)))){
    p=E.groundRoute(from,p,{...body,mode:'ground'});if(!p||a.ec&&MaxxiaAgriculture.waterId(E.mxRead(p.map(Math.floor))))return false
   }else{
    if(a.ec&&['flight','spectral'].includes(a.mode)){if(now>=(a.flyAt??0)){a.flyAt=now+.6;a.flyGoal=E.imperialHeight(x,z)+(a.mode==='spectral'?1.0:3.2+EC.unit(a.id,'altitude')*1.8)}if(Number.isFinite(a.flyGoal))p[1]=a.y+Math.max(-d*.65,Math.min(d*.65,a.flyGoal-a.y))}
    if(a.mode==='water-only'){
     if(a.ec?.kind==='aquatic'){const g=E.imperialInfo(x,z);if(g?.fluid!==21||g.water-g.height<a.h+.7)return false;const target=Math.max(g.height+.4,Math.min(g.water-a.h-.3,a.Y));p[1]+=Math.max(-d*.55,Math.min(d*.55,target-p[1]))}
     if(!MaxxiaAgriculture.waterId(E.mxRead(p.map(Math.floor)))||!MaxxiaAgriculture.waterId(E.mxRead([Math.floor(p[0]),Math.floor(p[1]+a.h*.6),Math.floor(p[2])])))return false;
    }
    if(!E.navigationSegment(from,p,body))return false
   }
   if(p[0]<a.bounds[0]||p[0]>=a.bounds[3]||p[1]<a.bounds[1]||p[1]+a.h>=a.bounds[4]||p[2]<a.bounds[2]||p[2]>=a.bounds[5])return false
   if(a.ec||a.dark){a.renderFrom=[a.x,a.y,a.z];a.renderAt=now;a.renderDuration=Math.max(.08,Math.min(.24,dt));a.walkSpeed=Math.hypot(p[0]-a.x,p[2]-a.z)/Math.max(.001,dt);a.walkAt=now}a.x=p[0];a.y=p[1];a.z=p[2];return true
  }
  if(!a.dungeon&&PP.deeps.entrance(x,z))return false;
  if(a.dungeon){
   if(a.boss&&z>a.dungeon.Z-85||!a.boss&&z<a.dungeon.Z-80)return false;
   if(!MaxxiaEngine.clearAt([x,-6,z],Math.max(1.5,a.h))||!MaxxiaEngine.validGround([x,-6,z]))return false;
   const p=UT06.walk([a.x,a.y,a.z],[x,a.y,z],a.boss?.61:.41,a.h,dt,a.boss?180:65,a.id);a.x=p[0];a.z=p[2];return true;
  }
  let y=height(x,z);
  if(y<1.3||Math.abs(y-a.y)>.55)return false;
  if(dist(a)<20&&MaxxiaEngine.floorSurface){
   const f=MaxxiaEngine.floorSurface([x,a.y+.6,z],1.25);
   if(!f?.support||f.objectId||Math.abs(f.position[1]-a.y)>.55||Math.abs(f.position[1]-y)>.95)return false;
   y=f.position[1];if(!MaxxiaEngine.clearAt([x,y+.24,z],a.h))return false;
  }
  const p=UT06.walk([a.x,a.y,a.z],[x,y,z],a.boss?.61:.41,a.h,dt,a.boss?180:65,a.id);a.x=p[0];a.z=p[2];a.y=p[1];return true;
 }
 function tick(dt){
  if(s.loc!=='island'||s.hp<=0||utFlat())return;
  dt=min(.1,dt);now+=dt;scan();CB.begin(now,dt,local,wound);
  const eye=cameraY(),refuge=eye>=-65&&safe(s.x,s.y)&&(!iwActive()||darkDepth(MaxxiaEngine,[s.x,eye-1.5,s.y])<12);
  for(const a of local){
   const quest=GQ.actorState(a.id);if(quest?.hidden||quest?.restrained){a.wind=0;a.alert=false;continue}
   if(!a.hp){
    if(!a.poi&&!a.boss&&!a.dungeon&&now-a.death>480&&dist(a)>24&&hypot(a.X-s.x,a.Z-s.y)>24){a.cycle++;reset(a)}
    continue;
   }
   if(globalThis.MaxxiaPhysics?.knockStep(a,dt))continue;
   if(a.summoned&&(!actors.get(a.summoner)?.hp||now>=a.summonEnd)){removeSummon(a);continue}
   if(LVParley.follow(a,local,dt,now,wound))continue;
   const d=dist(a);if(d>38||a.dungeon&&eye>1){a.alert=false;continue}
   let adt=dt;if(a.ec||a.dark){if(a.ecNext===undefined){a.ecNext=now+EC.unit(a.id,'turnBudget')*.10;a.ecLast=now-dt}if(now<a.ecNext)continue;adt=Math.min(.20,Math.max(dt,now-a.ecLast));a.ecLast=now;a.ecNext=now+.10;}

   const yaw=atan2(s.y-a.z,s.x-a.x),home=hypot(a.X-a.x,a.Z-a.z),back=atan2(a.Z-a.z,a.X-a.x);
   if(AL05.stop(a.id)){a.wind=0;a.alert=false;if(AL05.value(a.id,39))step(a,yaw+Math.PI,a.speed,adt);continue}
   if(Pact.wild(a,local,adt,step,yaw,now))continue
   const reach=a.boss?2.25:1.53,aggro=!refuge&&home<26&&Math.abs(a.y-eye+1.5)<(a.poi&&CB.profile(a)?.smart?14:a.poi&&CB.profile(a)?.fly?13:6)&&d<AL05.sight(a.id)*Pact.conceal()*Math.max(.1,1-Pact.val(a.id,'blind')/100)*(a.angry>now||Pact.mind(a.id,'frenzy')?19:a.notice*Traits.stealth()*(s.quiet>0?.42:1))&&sees(a);
   const wildThreat=a.ec?.kind==='predator'?(a.angry>now||d<3.4||EC.night(globalThis.MaxxiaSolarClock?.time(s)??s.hours)&&d<5.5):true;
   if(CB.combat(a,local,adt,aggro&&wildThreat&&!quest?.friendly,wound,refuge||!!quest?.friendly))continue;
   a.alert=!!(a.power&&aggro&&wildThreat&&!quest?.friendly);if(a.poi&&iwActive())a.alert=false;else if(Pact.enemyCast(a,now,d))continue;
   if(a.wind){
    if(now>=a.wind){
     a.wind=0;a.cool=now+AL05.delay(a.id)*(a.boss?1.8:1.25);
     if(aggro&&d<reach+.18&&Math.abs(eye-a.y-1.5)<1.65&&cos(yaw-a.yaw)>.3){
      const n=mi13PlayerDamage(defendPhysical(Pact.force(a),[a.id,a.x,a.z]));
      s.hp=MC01.incoming(a.id,s.hp,n,lastDefense);if(n>0)Pact.counter(a.id);if(n>0){damageUntil=performance.now()+250;cue('hurt')}
      note(a.name+(n>0?' hits for '+n+'.':' · Blocked.'));updateHUD();if(!s.hp)return;
     }
    }
    continue;
   }
   if(a.hurt>now-.18)continue;
   let dir=back,speed=a.speed;
   if(a.alert){
    a.angry=now+2;
    if(d<=reach){
     a.yaw=yaw;
     if(now>=a.cool){a.duration=a.boss?1.15:.78;a.wind=now+a.duration;note(a.name+' · Guard or dodge!')}
     continue;
    }
    dir=yaw;
   }else if(a.ec){
    const b=EC.behavior(a,local,{x:s.x,z:s.y},aggro&&!a.power,now);a.ecBehavior=b.state;
    if(b.prey&&hypot(b.prey.x-a.x,b.prey.z-a.z)<Math.max(1,a.radius+b.prey.radius+.3)&&Math.abs(b.prey.y-a.y)<1.4&&now>a.cool&&MC03.clear([a.x,a.y+.5,a.z],[b.prey.x,b.prey.y+.5,b.prey.z])){
     wound(b.prey,Math.max(1,Math.round(a.power*.6)),false);a.cool=now+1.8;if(!b.prey.hp)a.ecFedUntil=now+85;continue
    }
    if(!b.speed)continue;dir=b.dir;speed=b.speed;
   }else if(!a.power&&aggro&&home<23)dir=yaw+Math.PI;
   else if(!a.power&&home<22&&local.some(b=>b.hp&&b.n===5&&hypot(b.x-a.x,b.z-a.z)<5)){
    const wolf=local.find(b=>b.hp&&b.n===5&&hypot(b.x-a.x,b.z-a.z)<5);
    dir=atan2(a.z-wolf.z,a.x-wolf.x);
   }
   else{
    const prey=a.n===5&&local.find(b=>!b.power&&b.hp&&hypot(b.x-a.x,b.z-a.z)<9);
    if(prey&&home<20){
     dir=atan2(prey.z-a.z,prey.x-a.x);
     if(hypot(prey.x-a.x,prey.z-a.z)<1.3&&now>a.cool&&MC03.clear([a.x,a.y+.5,a.z],[prey.x,prey.y+.5,prey.z])){wound(prey,2,false);a.cool=now+1.6;continue}
    }else if(home>(a.site>=0?3:9))speed=1.5;
    else{
     if(now>=a.turn){a.turn=now+2+hash(a.X,now*10)*4;a.yaw=hash(a.Z,now*10)*6.28}
     if(a.turn-now<1.6)continue;dir=a.yaw;speed=.52;
    }
   }
   if(a.poi&&iwActive()){if(!step(a,dir,speed,adt)&&!step(a,dir+.78,speed,adt)){const p=[a.x+cos(dir)*3,a.y,a.z+sin(dir)*3];CB.move(a,CB.brain(a),p,speed,adt,local)}}else if(!step(a,dir,speed,adt)&&!step(a,dir+.78,speed,adt))step(a,dir-.78,speed,adt);
  }
 }
 function visual(a){if(!(a.poi)||!a.renderFrom||!a.hp)return a;const f=Math.max(0,Math.min(1,(now-a.renderAt)/a.renderDuration));return {...a,x:a.renderFrom[0]+(a.x-a.renderFrom[0])*f,y:a.renderFrom[1]+(a.y-a.renderFrom[1])*f,z:a.renderFrom[2]+(a.z-a.renderFrom[2])*f}}
 function animation(a){
  const f=a.wind?max(0,min(1,1-(a.wind-now)/a.duration)):0,cb=a.poi?CB.animation(a):null;
  return {...(a.poi?{walkSpeed:a.hp&&now-(a.walkAt??-100)<.18?a.walkSpeed??0:0}:{}),time:now*10,age:1000*(now-(a.hp?a.hurt:a.death)),dead:!a.hp,alt:false,guard:cb?.guard??false,beat:a.wind?{action:{key:cb?.key??'basic'},phase:'windup',type:cb?.kind??(a.boss?'heavy':'strike'),progress:f,frame:f}:null};
 }
 function corpse(includeEmpty=false){
  scan();return local.find(a=>!a.hp&&(includeEmpty||!a.claimed)&&dist(a)<2.65&&Math.abs((a.poi?cameraY()-1.5:groundHeight())-a.y)<1.9&&cos(atan2(a.z-s.y,a.x-s.x)-s.a)>.25&&sees(a));
 }
 function harvest(a){
  if(!a||a.harvested||corpse()!==a||Object.keys(s.flags).some(k=>k.startsWith('ia.corpse.'+a.id+'.'+a.cycle+'.')))return false
  const st=MI.clone(s.inventoryState)
  try{
   AL12.give(st,AL12.wild(a,st));MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),s.inventoryState);st.revision++;st.inventories.bag.revision++
   MI.validate(CAT,st)
  }catch(e){note('Make room for the specimens.');return false}
  s.inventoryState=st;a.harvested=true;GQ.event('harvest',{id:a.id,template:a.k});spatialInvalidateInventory();updateHUD();checkpoint();return true
 }
 function take(a){
  if(a?.poi&&iwActive()&&corpse(true)===a)return loot();
  if(!a||corpse()!==a||Object.keys(s.flags).some(k=>k.startsWith('ia.corpse.'+a.id+'.'+a.cycle+'.')))return false;
  const st=MI.clone(s.inventoryState);
  try{
   if(a.poi){for(const [id,n] of a.loot){const t=CAT.templates[id];if(t.stackPolicy==='compatible')MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player',quantity:n});else for(let i=0;i<n;i++)MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player'})}}
   else {MaxxiaItemCore.issue(CAT,st,'bag',a.item,{owner:'player'});const tool=AL02.spoils(a);if(tool)MaxxiaItemCore.issue(CAT,st,'bag',tool.id,{owner:'player'})}if(!a.harvested)AL12.give(st,AL12.wild(a,st));MI.consolidateResources(CAT,st,['bag'],resourcePinned(s),s.inventoryState);st.gold+=a.gold;st.revision++;st.inventories.bag.revision++;
   MI.validate(CAT,st);
  }catch(e){note('Make room in your pack before collecting the spoils.');return false}
  s.inventoryState=st;a.claimed=true;a.harvested=true;GQ.event('loot',{id:a.id,template:a.k});const relic=a.poi?null:Legacies.loot(a);FieldBook.beast(a,false,true);spatialInvalidateInventory();updateHUD();checkpoint();
  note((a.poi?a.loot.map(([id,n])=>CAT.templates[id].displayName+' ×'+n).join(', ')||'Specimens':CAT.templates[a.item].displayName)+' · '+a.gold+' gold'+(relic?' · Sealed equipment':'')+(!a.poi&&AL02.spoils(a)?' · '+AL02.spoils(a).name:''));return true;
 }
 function parley(){scan();const a=LVParley.target(local);return a?LVParley.open(a):false}
 function loot(){
  const a=corpse(true);if(!a||a.summoned)return false;
  if(a.claimed)return Interaction.openLoot({title:a.name+' · Remains',reach:()=>corpse(true)===a,rows:()=>[],take:()=>false});
  storyGear(a);const human=MB01.catalogue.byId[a.k]?.family==='humanoid professions',key='ia.corpse.'+a.id+'.'+a.cycle+'.',items=[];
  const add=(item,n=1,props={})=>{if(CAT.templates[item])items.push({key:'item'+items.length,item,n,props})};
  if(a.poi){for(const [id,n] of a.loot)add(id,n)}
  else {add(a.item);const tool=AL02.spoils(a);if(tool)add(tool.id)}
  if(human){for(const {item} of a.gear??[]){const props={materialId:item.materialId,variantId:item.variantId,currentCondition:item.currentCondition,maxCondition:item.maxCondition,metadata:item.metadata,affixes:item.affixes,charges:item.charges,identified:item.identified},existing=items.find(q=>q.item===item.templateId);if(existing)existing.props=props;else add(item.templateId,item.quantity,props)}}
  if(!a.harvested)for(const d of AL12.wild(a))add(d.id,1,{metadata:['MX-CR02-hide','MX-CR03-wool'].includes(d.id)?{}:{quality:d.quality}});
  const gold=a.gold||(human?3+Math.floor(hash(a.X,a.Z)*15):0);if(gold)items.push({key:'gold',gold});
  const expanded=a.poi?CB.lootRows(a,items):items;
  const reach=()=>!a.hp&&corpse(true)===a,rows=()=>expanded.filter(q=>!s.flags[key+q.key]);
  function claim(q){if(!reach()||s.flags[key+q.key]||!CB.claim(a,q)||!Interaction.issue(q))return false;CB.claimed(q);s.flags[key+q.key]=true;if(q.item)s.flags['ph.loot.'+a.id+'|'+a.cycle+'|'+q.item]=true;if(a.poi)s.flags['cb.corpse.'+a.id+'|'+(a.cycle??0)]=true;
   if(!rows().length){a.claimed=true;a.harvested=true;GQ.event('loot',{id:a.id,template:a.k});if(!a.poi)Legacies.loot(a);FieldBook.beast(a,false,true)}
   checkpoint();return true}
  return Interaction.openLoot({title:a.name+' · Remains',reach:()=>!a.hp&&Math.hypot(a.x-s.x,a.z-s.y)<3,rows,take:claim});
 }
 function hint(){
  if(s.loc!=='island'||safe(s.x,s.y)&&(!iwActive()||darkDepth(MaxxiaEngine,[s.x,cameraY()-1.5,s.y])<12))return '';
  const c=corpse(true);if(c)return c.name+(c.claimed?' · Empty':' · E to search');const spoken=LVParley.target(local);if(spoken)return spoken.name+' · E speak ('+LVParley.language(spoken).join(' / ')+')';
  const a=local.filter(a=>a.hp&&(a.alert||dist(a)<8&&Math.abs(a.y-(a.poi?cameraY()-1.5:groundHeight()))<3&&cos(atan2(a.z-s.y,a.x-s.x)-s.a)>.85&&sees(a))).sort((a,b)=>(!!b.wind-!!a.wind)||dist(a)-dist(b))[0];
  return a?a.name+' · '+a.hp+'/'+a.maxhp+' HP'+(a.wind?' · '+(a.poi?CB.status(a).toUpperCase():'GUARD NOW'):a.alert?' · '+Math.ceil(dist(a))+' m · '+(a.poi?CB.status(a):'Alerted'):''):'';
 }
 function disrupt(id){
  const a=actors.get(id);if(!a?.wind)return false;
  CB.interrupt(a);a.wind=0;a.cool=now+1.1;return true;
 }
 function area(id,r){
  const a=actors.get(id);return local.filter(b=>b!==a&&b.hp&&hypot(a.x-b.x,a.z-b.z)<=r&&MC03.clear([a.x,a.y+.5,a.z],[b.x,b.y+.5,b.z])).map(b=>b.id);
 }
 function save(){
  syncPOI();ecEnsure();
  const rows=Array.from(actors.values()).filter(a=>!a.ec&&!a.dark&&!a.summoned&&(LVParley.contract(a)||a.hp!==(a.initialDead?0:a.maxhp)||a.claimed||a.harvested||a.cycle||a.alert||dist(a)<45)).map(ecRow);
  const homes=[],saved=new Map(ecArchive);for(const a of ecActive.values())saved.set(a.id,{home:ecHome(a),row:ecRow(a)});
  for(const {home,row} of saved.values()){homes.push(home);rows.push(row)}
  const darkHomes=[];for(const a of darkActive.values()){darkHomes.push(ecHome(a));rows.push(ecRow(a))}
  return {time:now,rows,...(ecSeed!==null?{ecology:{version:1,seed:ecSeed,homes}}:{}),...(darkSeed!==null?{dark:{version:1,seed:darkSeed,serial:darkSerial,homes:darkHomes,history:[...darkHistory]}}:{})};
 }
 function stage(data,worldSeed=null,physics=null){
  syncPOI();const seen=new Set(),homes=new Map(),staged=new Map(),dh=new Map(),ds=new Map();let seed=null,dk=null;
  if(data?.dark!==undefined){const v=data.dark;
   if(v?.version!==1||!Number.isSafeInteger(v.seed)||v.seed<0||v.seed>4294967295||Number.isSafeInteger(worldSeed)&&v.seed!==worldSeed||!Number.isSafeInteger(v.serial)||v.serial<0||!Array.isArray(v.homes)||v.homes.length>DARK_CAP||!Array.isArray(v.history)||v.history.length>250000)throw Error('Invalid underground archive');
   const ids=new Set(),nums=new Set();
   for(const row of v.homes){if(!Array.isArray(row)||row.length!==4)throw Error('Invalid underground home');const [id,X,Y,Z]=row,q=darkParse(id);if(!q||q.seed!==v.seed||q.serial>v.serial||nums.has(q.serial)||![X,Y,Z].every(Number.isFinite)||Math.abs(X)>2**40||Math.abs(Z)>2**40||Y<-256||Y>372)throw Error('Invalid underground home');nums.add(q.serial);dh.set(id,row)}
   for(const id of v.history){const q=darkParse(id);if(!q||q.seed!==v.seed||q.serial>v.serial||nums.has(q.serial)||ids.has(id))throw Error('Invalid underground death');ids.add(id);nums.add(q.serial)}dk=v
  }
  if(data?.ecology!==undefined){const v=data.ecology;if(!v||v.version!==1||!Number.isSafeInteger(v.seed)||v.seed<0||v.seed>4294967295||Number.isSafeInteger(worldSeed)&&v.seed!==worldSeed||!Array.isArray(v.homes)||v.homes.length>EC.MAX_RECORDS+EC.MAX_ACTIVE)throw Error('Invalid ecology archive');seed=v.seed;const slots=new Set();
   for(const h of v.homes){if(!Array.isArray(h)||h.length!==4)throw Error('Bad ecology home');const [id,X,Y,Z]=h,q=EC.parse(id),k=q&&[q.cx,q.cz,q.slot].join(',');if(!q||q.seed!==seed||slots.has(k)||homes.has(id)||![X,Y,Z].every(Number.isFinite)||X<q.cx*EC.SIZE||X>=(q.cx+1)*EC.SIZE||Z<q.cz*EC.SIZE||Z>=(q.cz+1)*EC.SIZE||Y< -128||Y>=384)throw Error('Invalid ecology home');homes.set(id,h);slots.add(k)}
  }
  if(data!==undefined){
   if(!Number.isFinite(data?.time)||data.time<0||!Array.isArray(data.rows)||data.rows.length>250000)throw Error('Invalid wilderness');
   for(const r of data.rows){
    if(!Array.isArray(r)||![9,10].includes(r.length))throw Error('Bad wilderness record');
    const [id,x,y,z,hp,death,claimed,cycle,cool,harvested=claimed]=r,h=homes.get(id),d=dh.get(id),a=d?darkActor(id,d.slice(1)):h?ecActor(id,h.slice(1)):materializeSaved(id);
    const rag=hp===0&&physics?.rags?.[id+'|'+cycle],ragged=!!(hp===0&&physics?.version===1&&a&&(!rag||rag.k===a.k&&rag.parts?.[0]?.p&&Math.hypot(x-rag.parts[0].p[0],y+.18-rag.parts[0].p[1],z-rag.parts[0].p[2])<.5)&&Math.abs(x)<2**40&&Math.abs(z)<2**40&&y>=-256&&y<384);
    if(!a||a.ec&&!h||a.dark&&!d||seen.has(id)||![x,y,z,hp,death,cycle,cool].every(Number.isFinite)||!ragged&&(hypot(a.X-x,a.Z-z)>(a.leash??30)+.01||(a.poi?y<a.bounds[1]||y+a.h>a.bounds[4]||x<a.bounds[0]||x>=a.bounds[3]||z<a.bounds[2]||z>=a.bounds[5]||!a.ec&&cycle!==0:a.dungeon?y!==-6:Math.abs(height(x,z)-y)>1)||!a.underworld&&safe(x,z))||hp<0||hp>a.maxhp||death<0||death>data.time||typeof claimed!=='boolean'||typeof harvested!=='boolean'||(claimed&&!harvested)||(harvested&&hp>0)||!Number.isSafeInteger(cycle)||cycle<0||cool<0||cool>3)throw Error('Bad wilderness state');
    if(h)staged.set(id,{home:h,row:r});if(d)ds.set(id,{home:d,row:r});seen.add(id);
   }
   if(ds.size!==dh.size)throw Error('Underground home without population record');
   if(staged.size!==homes.size)throw Error('Ecology home without population record');
  }
  return ()=>{
   now=data?.time??0;local=[];nextScan=0;darkClear();
   ecClear(globalThis.iw07Network??null,seed);for(const [id,r] of staged)ecArchive.set(id,r);ecRestored=seed!==null;
   for(const a of [...actors.values()]){if(a.summoned){removeSummon(a);continue}reset(a);a.cycle=0}
   for(const r of data?.rows||[])if(!homes.has(r[0])&&!dh.has(r[0]))ecRestore(actors.get(r[0]),r);
   if(dk){darkToken=globalThis.iw07Network??null;darkSeed=dk.seed;darkSerial=dk.serial;for(const id of dk.history)darkHistory.add(id);for(const [id,v] of ds)darkAdd(ecRestore(darkActor(id,v.home.slice(1)),v.row))}

  };
 }
 return {addSummon,hasSummon,stageOrigin,syncPOI,ecStats,ecSync,darkStats,darkSync,darkParse,darkWeight,darkCheck,questActors,railPush,actors,sites,area,disrupt,bodies,tick,visible,visual,animation,corpse,harvest,take,loot,parley,hint,stage,save,wound};
})();
