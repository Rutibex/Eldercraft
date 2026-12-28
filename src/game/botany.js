
// Inventory-equivalent knowledge rules: unknown effects remain ???.
function harvestTraits(id){return AL01.ingredients[id]?AL01.visible(s,id).map(e=>e?.name||'???').join(' · '):''}
function harvestWeight(g){return Number.isFinite(g)?(g>=1000?(g/1000).toFixed(2)+' kg':g+' g'):'Unknown weight'}
function harvestSeason(n){return Array.isArray(n?.seasons)?n.seasons.map(i=>MI10Seasons[i]).join(', '):'Any season'}
// AL06 • Kestrel understory. Map coordinates are in metres, with y up.
const AL06=(()=>{
 const cache=new Map(),species=MI10Nodes.slice().sort((a,b)=>a.referenceId-b.referenceId)
 AL16.rows.forEach((n,i)=>species[672+i]=n)
 AL15.rows.forEach((n,i)=>species[480+i]=n)
 AL14.rows.forEach((n,i)=>species[288+i]=n)
 AL13.rows.forEach((n,i)=>species[160+i]=n)
 AL11.rows.forEach((n,i)=>species[128+i]=n)
 AL10.rows.forEach((n,i)=>species[96+i]=n)
 AL09.rows.forEach((n,i)=>species[64+i]=n)
 AL08.rows.forEach((n,i)=>species[32+i]=n)
 const {floor,abs,hypot}=Math
 let last='',data=new Float32Array(),stream=null,owner,ready=false,failed=false,growthFailed=false,plants=[],density=1,ledgerOwner,ledgerRevision,ledgerKey=''
 const rowDescriptors=new WeakMap(),lodHistory=new WeakMap();let sourceEpoch=0,wantedKey='',wantedPatches=[]
 const stats={instances:0,wild:0,builds:0,draws:0}
 const anchor=(x,z)=>x>=1690&&x<=2700&&z>=690&&z<=1710&&hypot(x-2200,z-1200)<510&&!PP.village.inside(x,z)&&!PP.deeps.entrance(x,z)
 const pools=[[4,5,9,10,20,21,22],[1,2,3,7,8,10,11,12,13,14,15,16,17,18,19,23],[0,1,4,6,7,8,15,18,19],[0,6,14,18],[5,12,17,22,24]]
 const wildMode=()=>window.MaxxiaEngine?.imperialVersion?.()===4
 const wildTile=(cx,cz)=>wildMode()&&!MaxxiaEngine.imperialHeritage(cx*16+8,cz*16+8)
 let cachedWorldGraph=null
 const patchKey=(cx,cz)=>{
  if(cachedWorldGraph!==globalThis.iw07Network){cachedWorldGraph=globalThis.iw07Network;cache.clear();sourceEpoch++;wantedKey='';last=''}
  return wildTile(cx,cz)?'W:'+MaxxiaEngine.imperialSeed()+':'+cx+':'+cz:cx+':'+cz
 }
 let wildPools=null,aquaticPools=new Map();
 function provincePool(province){if(!wildPools){wildPools=new Map();for(let i=0;i<species.length;i++){
   const n=species[i],r=n&&AL01.ingredients[n.id];if(!r?.province||!n.seasons?.length||!n.respawnHours||!n.weightGrams||!globalThis.MaxxiaGrowth?.growthDefinitions[n.id])continue;
   // Terrestrial vegetation only: deep aquatic life and mineral deposits have their own habitat pass.
   if(/clam|coral|anemone|sponge|urchin|kelp|oyster|sea cucumber|bladderwrack|abalone|pearl|ore|crystal deposit/i.test(n.kind||n.displayName))continue;
   let a=wildPools.get(r.province);if(!a)wildPools.set(r.province,a=[]);a.push(i)
  }}return wildPools.get(province)??wildPools.get('Malidor Heartlands')??[0,1,2,3,4,5,6]}
 // Match existing actual 3D growth families to microhabitats. The province
 // catalogue remains authoritative; fallback retains regional species if needed.
 const habitatMasters={wet:['R02','R03','R04','R09','R10','R07'],woodland:['R09','R10','R05','R01','R07','R06'],fungal:['R09','R10','R02','R05'],scrub:['R01','R05','R04','R07','R08'],meadow:['R03','R04','R02','R07','R05'],rock:['R10','R08','R11','R12','R13','R24'],arid:['R08','R03','R07','R10','R24'],alpine:['R10','R03','R07','R04','R09']};
 const habitatPools=new Map();
 function habitatPool(province,habitat){
  const key=province+'|'+habitat;if(habitatPools.has(key))return habitatPools.get(key);const source=provincePool(province),masters=habitatMasters[habitat],defs=globalThis.MaxxiaGrowth?.growthDefinitions;
  if(!masters||!defs)return source;
  const rows=source.filter(i=>masters.includes(defs[species[i].id]?.master));const pool=rows.length>=3?rows:source;habitatPools.set(key,pool);return pool
 }
 function aquaticPool(q){
  const k=q.province+'|'+q.habitat;if(aquaticPools.has(k))return aquaticPools.get(k);let out=[];
  if(q.marine){out=Array.from({length:AL10.rows.length},(_,i)=>96+i);}
  else{const pattern=q.habitat==='littoral'?/lotus|lily|reed|rush|watercress|cattail|marsh|sedge|pond/i:/eelgrass|waterweed|pond|river|lake|freshwater|lotus|lily|reed/i;
   for(let i=0;i<species.length;i++){const n=species[i],r=n&&AL01.ingredients[n.id];if(n&&r?.province===q.province&&pattern.test(n.displayName+' '+n.kind)&&globalThis.MaxxiaGrowth?.growthDefinitions[n.id])out.push(i)}
   if(!out.length)out=[...Array.from({length:5},(_,i)=>96+i*6+3)]; // Eelgrass / submerged reed forms.
  }aquaticPools.set(k,out);return out;
 }
 function wildRows(cx,cz,prepared=null){const out=[],dominant=new Map();const rows=prepared??MaxxiaEngine.imperialPlants(cx,cz);
  for(const q of rows){
   const pool=q.aquatic?aquaticPool(q):q.habitat?habitatPool(q.province,q.habitat):provincePool(q.province);
   let tile=pool[Math.min(pool.length-1,Math.floor(q.kind*pool.length))];
   if(q.colony){if(q.companion){const main=dominant.get(q.colony);if(tile===main&&pool.length>1)tile=pool[(pool.indexOf(tile)+1)%pool.length]}else dominant.set(q.colony,tile)}
   const n=species[tile];if(!n)continue;
   let [w,h]=MaxxiaPlants.plantSize(n);if(q.aquatic)h=Math.min(h,Math.max(.18,q.depth-.08));const id='W:'+cx+':'+cz+':'+(typeof q.slot==='number'?'p'+q.slot:q.slot);
   out.push({x:q.x,y:q.y,z:q.z,w,h,tile,id,angle:q.angle,tint:q.tint,flora:tile>=160&&tile<288,frontier:tile>=288&&tile<480,hive:tile>=480&&tile<672,sky:tile>=672,wild:true,sea:q.aquatic?true:undefined,depth:q.depth,habitat:q.habitat,colony:q.colony,companion:!!q.companion})
  }return out
 }
 function patch(cx,cz,prepared=null){
  const key=patchKey(cx,cz)
  if(cache.has(key)){const c=cache.get(key);cache.delete(key);cache.set(key,c);return c}
  if(wildTile(cx,cz)){const rows=wildRows(cx,cz,prepared);cache.set(key,rows);sourceEpoch++;if(cache.size>150)cache.delete(cache.keys().next().value);return rows}
  const rows=[],X=cx*16,Z=cz*16
  function add(x,z,r,slot=-1,cluster=0){
   if(!anchor(x,z))return
   const y=PP.height(x,z)
   if(y<1.05||y>41||abs(PP.height(x+.28,z)-y)>.31||abs(PP.height(x,z+.28)-y)>.31)return
   const wet=y<2.8,high=y>=26,dry=!wet&&y<8&&x>2250
   const zone=wet?0:high?3:dry?4:y>13?2:1
   let tile,w,h,id
   if(slot>=0){
    const pool=pools[zone];tile=pool[floor(r*pool.length)]
    ;[w,h]=MaxxiaPlants.plantSize(species[tile])
    id=key+':'+slot
   }else{
    tile=wet?(cluster<.5?27:31):high?29:dry?30:cluster<.18?28:cluster<.38?26:cluster<.55?30:25
    h=(tile===27?1.22:tile===26?.82:.57)*(.56+.72*r)
    w=h*(tile===26?1.35:1.1)
   }
   rows.push({x,y,z,w,h,tile,id,angle:6.28*PP.hash(floor(x*25),floor(z*31)),tint:.82+.28*r})
  }
  if(hypot(X-2200,Z-1200)<535){
   for(let i=0;i<4;i++)add(X+i%2*8+1+PP.hash(X+i,Z)*6,Z+floor(i/2)*8+1+PP.hash(Z,X-i)*6,PP.hash(X-i*71,Z+19),i)
   AL10.scatter(cx,cz,anchor,rows)
   AL09.scatter(cx,cz,anchor,rows)
   AL08.scatter(cx,cz,anchor,rows)
   AL11.scatter(cx,cz,anchor,rows)
   AL13.scatter(cx,cz,anchor,rows)
   AL14.scatter(cx,cz,anchor,rows)
   AL15.scatter(cx,cz,anchor,rows)
   AL16.scatter(cx,cz,anchor,rows)
   for(let j=0;j<10;j++){
    const a=X+2+PP.hash(X+15,j+Z)*12,b=Z+2+PP.hash(Z+27,X-j)*12,cl=PP.hash(X+j*53,Z-42)
    for(let k=0;k<10;k++){
     const t=j*10+k,r=PP.hash(Z+t,X+321),theta=t*2.39996
     add(a+Math.sin(theta)*r*2,b+Math.cos(theta)*r*2,PP.hash(X-t,Z+111),-1,cl)
    }
   }
  }
  cache.set(key,rows);sourceEpoch++
  if(cache.size>150)cache.delete(cache.keys().next().value)
  return rows
 }
 function stage(row,st,hour){
  const n=species[row.tile],left=(st.al06Cuts?.[row.id]||0)-hour
  return left>0?(left>n.respawnHours/2?3:2):n.seasons.includes(mi10Season(hour))?0:1
 }
 const scale=[1,.69,.59,.32]
 function disturbed(r){return s?.inventoryState?.al06Cuts?.[r.id]===Number.MAX_SAFE_INTEGER||window.MaxxiaEngine?.al06Patched?.(r.x,r.y,r.z)}
 // Render-source generation is also incremental on cold travel. Gameplay
 // queries still call patch() synchronously for the few authoritative nearby tiles.
 function peekPatch(cx,cz){return cache.get(patchKey(cx,cz))}
 function sourceList(eye){
  const quality=globalThis.MaxxiaGraphics?.visual,reach=(quality?.plant??54)+6
  const [x,y,z]=eye,k=[floor(x/4),floor(z/4),y>=-10,reach,wildMode()?MaxxiaEngine.imperialSeed():'legacy'].join(':')
  if(k===wantedKey)return wantedPatches
  wantedKey=k;wantedPatches=[]
  if(y>=-10&&(wildMode()||x>1630&&hypot(x-2200,z-1200)<570)){
   const cx=floor(x/16),cz=floor(z/16)
   for(let i=cx-4;i<=cx+4;i++)for(let j=cz-4;j<=cz+4;j++){
    const dx=Math.max(0,i*16-4-x,x-((i+1)*16+4)),dz=Math.max(0,j*16-4-z,z-((j+1)*16+4));if(dx*dx+dz*dz>reach**2)continue
    wantedPatches.push({i,j,d:(i*16+8-x)**2+(j*16+8-z)**2})
   }
   wantedPatches.sort((a,b)=>a.d-b.d)
  }
  return wantedPatches
 }
 function pumpSources(eye,maxMs=2,maxNew=3){
  const t=performance.now(),list=sourceList(eye);let n=0
  let requests=0;for(const {i,j} of list){if(peekPatch(i,j))continue;
   const prepared=wildTile(i,j)&&MaxxiaEngine.backgroundPlants?MaxxiaEngine.backgroundPlants(i,j):false;
   if(prepared===null){if(++requests>=8||performance.now()-t>=maxMs)break;continue}
   patch(i,j,Array.isArray(prepared)?prepared:null);if(++n>=maxNew||performance.now()-t>=maxMs)break
  }
  stats.sourcePending=list.reduce((n,p)=>n+Number(!peekPatch(p.i,p.j)),0);stats.lastSourceMs=performance.now()-t
 }
 // Only growth-relevant ledger contents invalidate the presentation. MI transactions
 // replace inventory snapshots, so memoize on identity AND revision, not identity alone.
 function cutSignature(st){
  if(ledgerOwner!==st||ledgerRevision!==st.revision){ledgerOwner=st;ledgerRevision=st.revision;ledgerKey=Object.entries(st.al06Cuts??{}).sort(([a],[b])=>a.localeCompare(b)).map(([id,h])=>id+'='+h).join(';')}
  return ledgerKey
 }
 function select(eye,revision,streaming=false){
  const [x,y,z]=eye,st=s.inventoryState,hour=floor(s.hours),growth=growthFailed?null:globalThis.MaxxiaGrowth,quality=globalThis.MaxxiaGraphics?.visual,plantRange=quality?.plant??54,seaRange=quality?.sea??39,clumpRange=quality?.clump??29,coverRange=quality?.cover??34,reach=plantRange+6
  const sig=[floor(x/4),floor(z/4),y<0,y>=-10,hour,revision,cutSignature(st),density,!!growth,growthFailed,quality?.id??"balanced",streaming?sourceEpoch:0].join('|')
  if(owner===s&&sig===last){stats.lastSelectMs=0;return data}
  const t0=performance.now()
  if(owner!==s){stream=null;owner=s}
  if(growth&&!stream)stream=new growth.GrowthStream()
  last=sig;stats.builds++
  const values=[],groups=new Map();plants=[]
  function push(r,phase=0){
   const q=scale[phase]
   values.push(r.x,r.y-.025,r.z,r.w*Math.sqrt(q),r.h*q,r.angle,r.sky?3072+r.tile-672+phase*192:r.hive?2048+r.tile-480+phase*192:r.frontier?1024+r.tile-288+phase*192:r.flora?512+r.tile-160+phase*128:(r.tile>=96?r.tile+288:r.tile>=64?r.tile+192:r.tile>=32?r.tile+96:r.tile)+phase*32,r.tint)
  }
  // A render cell is independent of the player-facing selection. Stable source
  // coordinates and phases make unchanged cells reusable across camera movement.
  function descriptor(r,tile){
   let a=rowDescriptors.get(r);if(!a){const cx=floor(r.x/8),cz=floor(r.z/8),id=species[tile].id;
    a={id,x:r.x,y:r.y,z:r.z,w:r.w,h:r.h,angle:r.angle,tint:r.tint,cx,cz,key:cx+':'+cz,base:[id,r.x,r.y,r.z,r.w,r.h,r.angle,r.tint].join(',')};rowDescriptors.set(r,a)}
   return a
  }
  function cellDistance(a){return (a.cx*8+4-x)**2+(a.cz*8+4-z)**2}
  function queue(r,phase,clump=false,tile=r.tile){
   const a=descriptor(r,tile),d=cellDistance(a)
   // A cell enters/leaves as a unit. Stable membership prevents distant cells
   // thrashing as individual plants cross the radius or clump cutoff.
   if(d>(clump?clumpRange:r.sea?seaRange:plantRange)**2)return
   const key=a.key+(clump?':c':':p');let c=groups.get(key);
   if(!c){c={key,rows:[],distance:d,clump,visualParts:[]};groups.set(key,c)}
   const dist=Math.hypot(a.x-x,a.z-z),old=lodHistory.get(r)
   // Keep the original per-plant near/mid/far thresholds, with small
   // hysteresis to avoid repeatedly swapping details at a boundary.
   const lod=clump?-1:old===1&&dist<14?1:dist<13?1:old===0&&dist<24?0:dist<23?0:-1
   lodHistory.set(r,lod)
   c.rows.push({...a,phase,lod});c.visualParts.push(a.base+','+phase)
  }
  if(y>=-10){
   const cx=floor(x/16),cz=floor(z/16)
   if(wildMode()||x>1630&&hypot(x-2200,z-1200)<570)for(let i=cx-4;i<=cx+4;i++)for(let j=cz-4;j<=cz+4;j++){
    // Source patches may extend slightly beyond their nominal tile due to vines/clumps.
    const dx=Math.max(0,i*16-4-x,x-((i+1)*16+4)),dz=Math.max(0,j*16-4-z,z-((j+1)*16+4));if(dx*dx+dz*dz>reach**2)continue
    for(const r of (streaming?peekPatch(i,j)??[]:patch(i,j))){
     const d=(r.x-x)**2+(r.z-z)**2
     if(y<0&&!r.sea)continue
     const model=r.id&&!r.deposit&&growth?.growthDefinitions[species[r.tile].id],inside=d<=(r.sea?seaRange:plantRange)**2
     if(!(model?cellDistance(descriptor(r,r.tile))<=(r.sea?seaRange+6:reach)**2:inside)||(!r.id&&(density===0||d>coverRange**2||d>23**2&&r.tint<.98||density===.5&&r.tint<.96))||disturbed(r)||r.tree&&disturbed(r.tree))continue
     if(r.id){
      if(inside)plants.push(r)
      const phase=stage(r,st,hour)
      if(!r.deposit){if(model)queue(r,phase);else if(inside)push(r,phase)}
      if(!growth&&!phase&&r.fungus&&[1,3].includes(r.fungus.k)&&d<24**2){
       const tall=r.fungus.k===1;values.push(r.x,r.y+r.h*.7,r.z,tall?3.6:1.42,tall?3:1.1,r.angle,281+r.fungus.b,1)
      }
      if(r.clump&&density&&d<(model?clumpRange+8:clumpRange)**2)for(let m=0;m<r.clump.length*density;m++)if(!disturbed(r.clump[m])){
       const q=r.clump[m];if(model)queue(q,phase,true,r.tile);else push(q,phase)
      }
     }
    }
   }
  }
  if(stream){
   for(const c of groups.values()){
    // All fields that affect geometry are included. Deterministic order is patch order.
    c.visualSignature=c.visualParts.join(';');delete c.visualParts
    c.signature=c.key+'|'+c.visualSignature+'|'+c.rows.map(r=>r.lod).join(',')
   }
   stream.select([...groups.values()])
  }
  stats.wild=plants.length;stats.instances=values.length/8;data=new Float32Array(values);stats.lastSelectMs=performance.now()-t0
  return data
 }
 function measureStream(){
  const q=stream?.ready()??{cells:[],triangles:0,models:0,skipped:0}
  stats.modelTriangles=q.triangles;stats.models=q.models;stats.modelFallback=q.skipped
  if(stream)Object.assign(stats,stream.stats)
  return q
 }
 function build(eye,revision){const v=select(eye,revision);stream?.step();measureStream();return v}
 function modelStream(){const v=stream?.modelStream()??new Float32Array();measureStream();return v}
 function draw(g,main,cam,basis,lens,env,range){
  stats.lastDrawTriangles=stats.lastDrawCalls=stats.lastUploadBytes=stats.gpuPending=0
  if(failed||!s||s.loc!=='island'||!window.MaxxiaEngine?.isVeyr()||!$('vxDev').hidden)return 0
  try{
   const quality=globalThis.MaxxiaGraphics?.visual; pumpSources(cam.eye,quality?.sourceMs??2,quality?.sourceJobs??3);let sprites=select(cam.eye,MaxxiaEngine.al06Revision?.(),true)
   if(!growthFailed&&stream)try{
    stream.step(quality?.compileMs??2,quality?.compileRows??24);const q=measureStream()
    const d=globalThis.MaxxiaGrowth.drawCells(g,main,q.cells,cam,basis,lens,env,range,{uploadLimit:quality?.upload??786432})
    Object.assign(stats,{lastDrawTriangles:d.triangles,lastDrawCalls:d.draws,lastUploadBytes:d.uploadBytes,gpuPending:d.pending,gpuBytes:d.gpuBytes})
   }catch(e){growthFailed=true;stream=null;last='';console.warn('Growth pass fallback',e);sprites=select(cam.eye,MaxxiaEngine.al06Revision?.(),true)}
   const n=AL06Renderer.draw(g,main,sprites,cam,basis,lens,env,range,performance.now())
   ready=true;if(n)stats.draws++;return n
  }catch(err){failed=true;ready=false;g.bindVertexArray(null);g.useProgram(main);console.error('AL06 botanical pass',err);return 0}
 }
 function target(vinesOnly=false){
  if(!s||s.loc!=='island'||!window.MaxxiaEngine?.isVeyr()||!wildMode()&&s.x<1685||failed)return null
  const {eye,yaw,pitch}=MaxxiaEngine.position(),[x,y,z]=eye
  if(y<-10&&!wildMode()||!wildMode()&&(x<=1630||hypot(x-2200,z-1200)>=570))return null
  const c=Math.cos(pitch),dir=[Math.cos(yaw)*c,Math.sin(pitch),Math.sin(yaw)*c]
  let best=null,near=Infinity
  // Interaction queries the local authoritative source, never the rendering queue.
  const cx=floor(x/16),cz=floor(z/16)
  for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){
   const px=Math.max(0,i*16-4-x,x-((i+1)*16+4)),pz=Math.max(0,j*16-4-z,z-((j+1)*16+4));if(px*px+pz*pz>6.25)continue
   for(const r of patch(i,j)){
   if(!r.id||y<0&&!r.sea||vinesOnly&&!r.tree||r.tree&&x<r.tree.x)continue
   const dx=r.x-x,dz=r.z-z
   if(dx*dx+dz*dz>6.25||disturbed(r)||r.tree&&disturbed(r.tree))continue
   if(r.sea&&r.depth>2.6&&!AL10.submerged())continue
   const dy=r.y+.5*r.h*scale[stage(r,s.inventoryState,s.hours)]-y
   const along=dir[0]*dx+dir[1]*dy+dir[2]*dz
   if(along<=0||along>2.95||along>=near)continue
   if(hypot(dx-dir[0]*along,dz-dir[2]*along)>.42||abs(dy-dir[1]*along)>Math.max(.3,r.h*.42))continue
   if(!voxelVisiblePoint(r.x,dy+y,r.z,3))continue
   best=r;near=along
  }}
  return best
 }
 function mineChoice(r){const m=s?.mx;return !!(r.deposit&&m?.slots?.[m.index]==='pickaxe'&&m.stock?.pickaxe>0)}
 function tooltip(r){
  const n=species[r.tile],phase=stage(r,s.inventoryState,s.hours),left=Math.max(0,Math.ceil((s.inventoryState.al06Cuts?.[r.id]||0)-s.hours)),mine=mineChoice(r);
  const location=r.habitat?r.habitat+' colony':r.sea?r.depth.toFixed(1)+' m depth':n.habitat||AL01.ingredients[n.id]?.habitat||'Wild specimen';
  const stock=(MaxxiaAgriculture.BOTANICAL_BY_PRODUCE[n.id]||MaxxiaAgriculture.AQUA_BY_PRODUCE[n.id])&&MaxxiaAgriculture.PROFILE_BY_PRODUCE[n.id];
  return [n.displayName,location+' · '+harvestWeight(n.weightGrams)+' per portion','Effects: '+(harvestTraits(n.id)||'Unknown'),left?'Regrows in '+left+' h':phase?'Out of season':'Ready · 1 portion','In season: '+harvestSeason(n)+' · Regrowth '+n.respawnHours+' h',...(stock?['Propagation: '+stock.seedName]:[]),phase?'Not ready to harvest':r.deposit?(mine?'E mine · pickaxe selected':'E gather · select pickaxe to mine'):'E harvest'].join('\n')
 }
 function hint(r){return species[r.tile].displayName+' · '+['Ready','Dormant','Growing','Cut'][stage(r,s.inventoryState,s.hours)]+' · E harvest'}
 // Quick interaction uses the same authoritative target and transaction as
 // the inspection panel; never bypass reach, weight, season or regrowth checks.
 function quick(vinesOnly=false){
  const r=target(vinesOnly);if(!r)return false;
  const n=species[r.tile],st=s.inventoryState,phase=stage(r,st,s.hours);
  if(phase){const hours=Math.max(0,Math.ceil((st.al06Cuts?.[r.id]||0)-s.hours));note(n.displayName+' · '+(hours?'Regrows in '+hours+' h':'Out of season'));return true}
  if(commitItem({type:'al06Gather',site:r.id,expectedRevision:st.revision,mine:mineChoice(r)})){updateHUD();cue('confirm');note((r.deposit?'Collected ':'Gathered ')+n.displayName)}
  return true
 }
 function destroy(k){
  if(!['axe','shovel','pickaxe','hammer'].includes(k)||!s?.mx?.stock[k])return false;
  const r=target();if(!r)return false;
  const st=MI.clone(s.inventoryState);(st.al06Cuts??={})[r.id]=Number.MAX_SAFE_INTEGER;st.revision++;
  try{MI.validate(CAT,st)}catch(e){note(e.message);return true}
  s.inventoryState=st;if(!Runes.hard(k))s.mx.stock[k]--;last='';ledgerOwner=null;spatialInvalidateInventory();updateHUD();cue('hit');note('Removed '+species[r.tile].displayName);checkpoint();return true
 }
 function inspect(vinesOnly=false){
  const r=target(vinesOnly)
  if(!r)return false
  const n=species[r.tile],st=s.inventoryState,phase=stage(r,st,s.hours),rev=st.revision
  if(r.deposit)return AL11.inspect(r,phase,rev)
  const traits=AL01.visible(s,n.id).map(e=>e?.name||'???').join(' · ')
  const remaining=Math.ceil((st.al06Cuts?.[r.id]||0)-s.hours)
  windowUI('wildPlant',esc(n.displayName),()=>uiImage(n.alias)+'<p>'+(n.kind?n.kind+' · ':n.k===undefined?'':AL08.kinds[n.k]+' · ')+esc(r.wild?MaxxiaEngine.imperialLabel(r.x,r.z):PP.region(r.x,r.z))+(r.habitat?' · '+esc(r.habitat)+' colony':'')+(r.sea?' · Depth '+r.depth.toFixed(1)+' m':'')+' · '+MI10Seasons[mi10Season(s.hours)]+'</p><p>'+esc(traits)+'</p><p>'+
   (remaining>0?remaining+' hours to regrow':phase?'Dormant':'Ready · 1 portion')+' · In season '+n.seasons.map(i=>MI10Seasons[i]).join(', ')+'</p>'+
   button(n.verb||'Harvest',()=>{if(commitItem({type:'al06Gather',site:r.id,expectedRevision:rev})){play();cue('confirm');note('Gathered '+n.displayName)}},phase!==0)+exitButton())
  return true
 }
 function gather(cat,st,cmd,issue,ok){
  const r=target(cmd.site?.endsWith?.(':8')),hour=floor(s.hours)
  ok(r&&r.id===cmd.site&&!stage(r,st,hour),'Move closer to an available gathering site.')
  const n=species[r.tile]
  if(cmd.mine)ok(r.deposit&&s.mx?.stock.pickaxe>=1,'A working pickaxe is required.')
  ok(MI.weight(cat,st,'bag')+n.weightGrams<=st.inventories.bag.capacity,'Make room in your pack.')
  const cuts=st.al06Cuts??={}
  for(const id in cuts)if(cuts[id]<=hour)delete cuts[id]
  cuts[r.id]=hour+n.respawnHours
  const score=PP.hash(floor(r.x*10)+hour,floor(r.z*10))*100+s.skills.Survival+(mi10Herbal(st)?25:0)
  return issue(cat,st,'bag',n.id,{owner:'player',metadata:{quality:Math.min(3,1+floor(score/65)+(cmd.mine?1:0))}})
 }
 function valid(cuts){
  return cuts===undefined||!!(cuts&&typeof cuts==='object'&&!Array.isArray(cuts)&&Object.entries(cuts).every(([id,h])=>(/^\d{3}:\d{2,3}:(?:[0-9]|[12][0-9]|3[0-9]|4[0-5])$/.test(id)||/^W:-?\d{1,11}:-?\d{1,11}:(?:p(?:[0-9]|1[0-9]|2[0-4])|c[01]m(?:[0-9]|1[0-9]|2[0-3])|a(?:[0-9]|1[01]))$/.test(id)&&id.split(':').slice(1,3).every(x=>Math.abs(Number(x))<2**36))&&Number.isSafeInteger(h)&&h>=0))
 }
 function menu(){
  windowUI('botanical','Kestrel · Botanical survey',()=>'<p>Shift + U visits the 25-species garden. Aim at a plant to see its details and press E to harvest. Garden roots can be moved. Aim at a hazel trunk and press E to pick fruit or tap sap. Walk east out of Brackenford toward Mirror Lake to find the new wild plants. Mineral trail · Start at X 2132.5, Z 1176. Press E near a formation to gather or mine.</p><p>Mirror Lake · Start at X 2175, Z 1201. Gather Bellmouth Clam and Lantern Kelp to brew Breathe Water. Dive with C and rise with Space. Aim at the centre and press E. Deep beds require submersion.</p><p>Find the giant parasol northeast of Brackenford near X 2136, Z 1193. Aim low for gills. Spores are collected from puffballs. Aim at the tallest stem in each patch. Look for briars on the east side of hazels and cupmoss at your feet. Approach from the west to tap the trunk. In the wild, gather one portion and leave the roots to regrow.</p><p>Ground cover · '+(density===1?'Full':density?'Sparse':'Harvestable plants only')+' · '+stats.instances+' nearby instances · '+stats.wild+' wild gathering sites</p>'+
  button('Provincial flora',()=>AL13.guide())+button('Visit Kestrel Island',()=>Meridian.travelTo(1))+button('Visit garden',gardenVisit)+button('Garden clock',gardenClock)+button('Field guide',()=>al01Guide())+button('Freeform brewing',()=>AL03.open())+
  '<p>Decorative ground cover</p>'+[1,.5,0].map((v,i)=>button(['Full','Sparse','Off'][i],()=>{density=v;menu()},density===v)).join('')+exitButton())
 }
 return Object.freeze({species,patch,peekPatch,sourceEpoch:()=>sourceEpoch,build,modelStream,cutSignature,stage,target,quick,destroy,inspect,menu,hint,tooltip,gather,valid,stats,draw,get active(){return ready&&!failed}})
})()
globalThis.MaxxiaBotany=AL06
