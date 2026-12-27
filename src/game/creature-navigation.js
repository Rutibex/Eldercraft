


/* MB02 simulation modules */
/* MB02. Geometry-independent swept motor and bounded, height-aware local A*. */
const MB02Navigation=(()=>{
'use strict';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z), flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const copy=p=>({x:p.x,y:p.y,z:p.z}), valid=p=>p&&[p.x,p.y,p.z].every(Number.isFinite), modes=['ground','flight','spectral','amphibious','water-only'];
function sweep(g,map,a,b,body,{snap=true}={}){if(!valid(a)||!valid(b)||!modes.includes(body.mode)||!g.free(map,a,body))return null;if(snap&&g.shaped?.(map,a,body))return g.follow(map,a,b,body);let p=copy(a);const n=Math.max(1,Math.ceil(dist(a,b)/.085));if(n>1200)return null;for(let i=1;i<=n;i++){let q=lerp(a,b,i/n);if(snap){q=g.project(map,q,p,body);if(!q)return null;}if(!g.free(map,q,body)||!g.transition(map,p,q,body))return null;p=q;}return p;}
function ray(g,map,a,b){if(!valid(a)||!valid(b))return false;if(g.native?.()&&g.court?.(map,a))return g.line(map,a,b);const d=dist(a,b),n=Math.max(1,Math.ceil(d/.075));if(n>2000)return false;for(let i=0;i<=n;i++)if(g.opaque(map,lerp(a,b,i/n)))return false;return !g.line||g.line(map,a,b);}
// Stable priority heap, tie-break by insertion serial. Search is intentionally local and bounded.
function* search(g,map,start,goal,body,options={}){const step=options.step??(map==='vault'?.32:.65),budget=options.budget??1800,limit=options.limit??48;if(!valid(start)||!valid(goal)||!g.free(map,start,body)||dist(start,goal)>limit)return {ok:false,reason:'invalid-or-outside-local-range',points:[],expanded:0};let expanded=0,serial=0;const heap=[],best=new Map(),parents=new Map(),positions=new Map();const key=p=>[Math.round((p.x-start.x)/step),Math.round(p.y/(body.mode==='flight'||body.mode==='water-only'?.32:.06)),Math.round((p.z-start.z)/step)].join(',');const rank=(a,b)=>a.f-b.f||a.order-b.order;function push(v){heap.push(v);let i=heap.length-1;while(i){let j=(i-1)>>1;if(rank(heap[j],v)<=0)break;heap[i]=heap[j];i=j;}heap[i]=v;}function pop(){const v=heap[0],last=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&rank(heap[j+1],heap[j])<0)j++;if(rank(last,heap[j])<=0)break;heap[i]=heap[j];i=j;}heap[i]=last;}return v;}
const legal=(a,b)=>!options.native||!g.motion||g.motion(map,a,b,body);const direct=options.native&&dist(start,goal)>12?null:sweep(g,map,start,goal,body);if(direct&&dist(direct,goal)<.16&&legal(start,direct))return {ok:true,points:[direct],expanded:0};const k0=key(start);best.set(k0,0);positions.set(k0,copy(start));push({key:k0,p:start,g:0,f:dist(start,goal),order:serial++});const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];while(heap.length&&expanded<budget){const cur=pop();if(best.get(cur.key)!==cur.g)continue;expanded++;yield expanded;if(flat(cur.p,goal)<step*1.7&&Math.abs(cur.p.y-goal.y)<Math.max(.5,step*1.7)){const end=sweep(g,map,cur.p,goal,body);if(end&&dist(end,goal)<.16&&legal(cur.p,end)){const pts=[end];let k=cur.key;while(k!==k0){pts.unshift(positions.get(k));k=parents.get(k);}return {ok:true,points:pts,expanded};}}
let cand=dirs.map(([x,z])=>({x:cur.p.x+x*step,y:cur.p.y,z:cur.p.z+z*step}));if(['flight','water-only','amphibious'].includes(body.mode))for(const y of [-.32,.32])cand.push({...cur.p,y:cur.p.y+y});for(const q of cand){if(flat(q,start)>limit)continue;const p=sweep(g,map,cur.p,q,body);if(!p||dist(p,cur.p)<.015||!legal(cur.p,p))continue;const k=key(p),cost=cur.g+dist(p,cur.p);if(cost>=(best.get(k)??Infinity)-1e-8)continue;best.set(k,cost);parents.set(k,cur.key);positions.set(k,p);push({key:k,p,g:cost,f:cost+dist(p,goal),order:serial++});}}
return {ok:false,points:[],expanded,reason:heap.length?'budget':'disconnected'};}
function path(...args){const task=search(...args);let r;do{r=task.next()}while(!r.done);return r.value;}
function land(g,map,p,body){const ground={...body,mode:'ground'},q=g.project(map,p,p,ground,{landing:true});return q&&q.y<=p.y&&sweep(g,map,p,q,{...body,mode:'flight'},{snap:false})&&g.free(map,q,ground)?q:null;}
return Object.freeze({dist,flat,copy,sweep,ray,path,search,land,modes});})();

/* MB02 actual MI23 geometry adapter. Coordinate y = feet, z = legacy world.y. */
const MB02Geometry=(()=>{
'use strict';const N=MB02Navigation;
function create(world,{live=false}={}){const flags=()=>world.flags??{}, bodyOK=b=>b&&Number.isFinite(b.radius)&&b.radius>0&&b.radius<=3&&Number.isFinite(b.height)&&b.height>0&&b.height<=8;
const bounds=(x,z,r=0)=>x-r>=island.bounds.west&&x+r<island.bounds.east&&z-r>=island.bounds.north&&z+r<island.bounds.south;
const samples=(p,r)=>[[0,0],[-r,0],[r,0],[0,-r],[0,r],[-r,-r],[-r,r],[r,-r],[r,r]].map(([x,z])=>[p.x+x,p.z+z]);
const lowRoof=(x,z)=>z>=23&&x>=20||x>=29&&z>=15||x>=20&&x<23&&z>=21?2.13:6.4;
const isWater=(m,p)=>m==='island'&&mi12Wet(p.x,p.z)&&mi12ShoreValid(p.x,p.z);
function floor(m,p,ceiling=Infinity){return m==='vault'?vaultGround(p.x,p.z,ceiling):elevation(m,p.x,p.z);}
function furniture(m,p,b){if(!world.inventoryState||!mi20FurnitureRoom(m))return false;return spatialFurnitureAt(world.inventoryState,m,p.x,p.z,b.radius).some(q=>{if(q.mapId!==m)return false;const d=mi19Def(CAT,world.inventoryState.instances[q.uid]),r=mi19Rect(CAT,world.inventoryState,q);return d&&r&&d.solid&&p.x+b.radius>r.a&&p.x-b.radius<r.b&&p.z+b.radius>r.c&&p.z-b.radius<r.e&&p.y<q.height+(d.h??1)&&p.y+b.height>q.height;});}
function vaultFree(p,b){if(!samples(p,b.radius).every(([x,z])=>vault.inside(x,z))||p.y<-.005||p.y+b.height>lowRoof(p.x,p.z)+.001)return false;const supported=['ground','spectral','amphibious'].includes(b.mode);if(supported&&Math.abs(vaultGround(p.x,p.z,p.y+.012)-p.y)>.015)return false;const step=supported?.195:.008;const hit=o=>covers(o,p.x,p.z,b.radius)&&o.base<p.y+b.height-.015&&o.top>p.y+(o.type==='tread'||o.type==='landing'||o.type==='deck'||o.type==='bridge'||o.type==='water'?step:.008);return !vault.solids.some(hit)&&!( !flags().open&&hit(vault.gate));}
function islandFree(p,b){if(!bounds(p.x,p.z,b.radius))return false;const mode=b.mode,wet=isWater('island',p),bottom=islandGround(p.x,p.z);if(mode==='water-only'){if(!samples(p,b.radius).every(([x,z])=>isWater('island',{x,z})&&p.y>=islandGround(x,z)-.04)||p.y+b.height> -1.2)return false;}else if(mode==='amphibious'){if(!samples(p,b.radius).every(([x,z])=>mi12ShoreValid(x,z))||p.y<bottom-.03||p.y>Math.max(bottom,-1.2-b.height)+.03)return false;}else if(mode==='flight'){if(samples(p,b.radius).some(([x,z])=>p.y<islandGround(x,z)-.02)||p.y>bottom+12||b.lowFlight&&(p.y<bottom+.5-1e-6||p.y>bottom+3+1e-6))return false;}else {if(samples(p,b.radius).some(([x,z])=>islandLand(x,z)<8)||Math.abs(p.y-bottom)>.03)return false;}
const r=b.radius;for(let z=Math.floor((p.z-r)/64);z<=Math.floor((p.z+r)/64);z++)for(let x=Math.floor((p.x-r)/64);x<=Math.floor((p.x+r)/64);x++)for(const o of island.chunks.get(x+','+z)||[]){if(p.x+r>o.x&&p.x-r<o.x+o.w&&p.z+r>o.z&&p.z-r<o.z+o.d&&p.y<islandGround(o.x+o.w/2,o.z+o.d/2)+o.h+.5&&p.y+b.height>islandGround(o.x+o.w/2,o.z+o.d/2))return false;}return true;}
function court(m,p){return m==='island'&&Math.abs(p.x-1200)<=34&&Math.abs(p.z-1200)<=34}
function shaped(m,a,b){return !!bridge()&&court(m,a)&&['ground','spectral','amphibious'].includes(b.mode)}
function follow(m,a,b,body){
 const end=bridge().groundRoute([a.x,a.y,a.z],[b.x,b.y,b.z],body);
 return end?{x:end[0],y:end[1],z:end[2]}:null;
}
function cover(m,a,b){
 const result=bridge().coverSamples(voxelPoint(m,a.x,a.y,a.z),voxelPoint(m,b.position.x,b.position.y,b.position.z),b.height);
 const o=voxelOrigin(m),v=result.aim;
 return {...result,aim:v?{x:v[0]-o[0],y:v[1]-o[1],z:v[2]-o[2]}:null};
}
function free(m,p,b){if(!Object.hasOwn(maps,m)||!bodyOK(b)||![p.x,p.y,p.z].every(Number.isFinite))return false;
 // The authored terrain has no record of built platforms. Native sweeps enforce occupancy in play.
 if(court(m,p)&&['ground','spectral','amphibious'].includes(b.mode) )return p.y>=-5&&p.y<=32;
 if(m==='island')return islandFree(p,b);if(b.mode==='water-only')return false;if(m==='vault')return vaultFree(p,b);if(samples(p,b.radius).some(([x,z])=>blocked(m,x,z,flags())))return false;const h=floor(m,p);return p.y>=h-.02&&(b.mode==='flight'||Math.abs(p.y-h)<.025)&&p.y+b.height<=h+(maps[m].ceilingHeight??2.4)&& !furniture(m,p,b);}
function project(m,q,p,b,opt={}){if(!Object.hasOwn(maps,m))return null;let y=q.y;
 if(shaped(m,p,b)&&!opt.landing){
  const top=bridge().routeHeight(q.x,q.z,p.y,b);
  return top==null?null:{...q,y:top};
 }
 if(b.mode==='flight'){if(!b.lowFlight||m!=='island')return {...q};const f=islandGround(q.x,q.z),y=Math.max(f+.5,Math.min(f+3,q.y));return Math.abs(y-q.y)<=.22?{...q,y}:null;}if(m==='island'&&(b.mode==='water-only'||b.mode==='amphibious'&&isWater(m,q))){if(!isWater(m,q))return null;const lo=islandGround(q.x,q.z),hi=-1.2-b.height;if(lo>hi&&b.mode==='water-only')return null;y=Math.max(lo,Math.min(Math.max(lo,hi),q.y));}else if(b.mode==='water-only')return null;else {y=floor(m,q,opt.landing?p.y+.012:p.y+.195);if(!opt.landing&&Math.abs(y-p.y)>.201&&m!=='island')return null;if(m==='island'&&!opt.landing&&Math.abs(y-p.y)>.20)return null;}return {...q,y};}
function transition(m,a,b,body){if(body.mode==='flight')return true;if(m==='island'){const w1=isWater(m,a),w2=isWater(m,b);if(body.mode==='water-only'&&(!w1||!w2))return false;if(w1!==w2&&body.mode==='amphibious')return Math.abs(a.y-b.y)<=.22;return Math.abs(a.y-b.y)<=.22||w1&&w2;}return Math.abs(a.y-b.y)<=.201;}
function opaque(m,p){if(!Object.hasOwn(maps,m))return true;if(m==='vault')return !vault.inside(p.x,p.z)||p.y<0||p.y>lowRoof(p.x,p.z)||vault.solids.some(o=>covers(o,p.x,p.z)&&p.y>o.base+.002&&p.y<o.top-.002)||!flags().open&&covers(vault.gate,p.x,p.z)&&p.y>=vault.gate.base&&p.y<=vault.gate.top;if(m==='island'){if(!bounds(p.x,p.z)||p.y<islandGround(p.x,p.z)-.01)return true;const o=islandBuilding(p.x,p.z);return !!o&&p.y<islandGround(o.x+o.w/2,o.z+o.d/2)+o.h+.5;}return blocked(m,p.x,p.z,flags())||p.y<floor(m,p)-.01||p.y>floor(m,p)+(maps[m].ceilingHeight??2.4)||furniture(m,p,{radius:.01,height:.01});}
function layer(m,p){if(m==='island')return isWater(m,p)?'island:water':'island:land';return m==='vault'?'vault:'+Math.round(p.y*1000):m+':floor';}
// Existing ordinary mounted exterior/interior portals, never quest gates or service ladders.
function door(actor,doorId){if(!['fighter','leader','caster','guard','ranged'].includes(actor.role)||!actor.intelligent||actor.mode==='water-only')return null;const m=actor.mapId,o=(maps[m]?.things??[]).find(t=>t[0]===doorId);if(!o||!o[4]||!Object.hasOwn(maps,o[4])||!((m==='island'&&(doorId.startsWith('house:')||['inn','shop','office'].includes(doorId)))||(o[4]==='island'&&['frontExit','leaveInn','leaveShop','leaveOffice'].includes(doorId))))return null;if(Math.hypot(actor.position.x-o[1],actor.position.z-o[2])>1.65)return null;const entry={x:o[1],y:actor.position.y+actor.height*.55,z:o[2]},eye={...actor.position,y:actor.position.y+actor.height*.55};const near=N.copy(eye);const d=N.dist(eye,entry);if(d>.25){const t=(d-.25)/d;near.x+=(entry.x-eye.x)*t;near.z+=(entry.z-eye.z)*t;if(!N.ray(api,m,eye,near))return null;}const to={x:o[5],z:o[6],y:elevation(o[4],o[5],o[6])},body={mode:actor.mode,radius:actor.radius,height:actor.height};return free(o[4],to,body)&&motion(m,actor.position,actor.position,body)&&motion(o[4],to,to,body)?{mapId:o[4],position:to,navLayer:layer(o[4],to)}:null;}
const bridge=()=>live&&typeof s!=='undefined'&&world===s&&window.MaxxiaEngine?.isVeyr?.()?window.MaxxiaEngine:null;
// Legacy positions remain the canonical save coordinates. The integration adapter maps
// the same authored room and quantized terrain heights to native XYZ, never room-local XYZ directly.
function physical(m,p){const y=m==='island'?Math.round(islandGround(Math.floor(p.x)+.5,Math.floor(p.z)+.5))+(p.y-islandGround(p.x,p.z)):m==='vault'?Math.round(p.y*2)/2:p.y;return voxelPoint(m,p.x,y,p.z);}
function motion(m,a,b,body){if(shaped(m,a,body)){const end=follow(m,a,b,body);return !!end&&Math.abs(end.y-b.y)<.001}const e=bridge();return !e||e.navigationSegment(physical(m,a),physical(m,b),body);}
function combatLine(m,a,b){
 const e=bridge();
 if(!e?.combatTrace)return line(m,a,b);
 const start=voxelPoint(m,a.x,a.y,a.z),d=[b.x-a.x,b.y-a.y,b.z-a.z],n=Math.hypot(...d);
 return n<1e-7||e.combatTrace(start,d.map(v=>v/n),n)===null;
}
function line(m,a,b){const e=bridge();return !e||e.navigationRay(physical(m,a),physical(m,b));}
function revision(){const e=bridge(),q=world.inventoryState;return e?[e.navigationRevision(),q?.revision??0,!!flags().open].join(':'):[q?.revision??0,!!flags().open].join(':');}
function railContact(m,a,b,body,id,dt){
 if(!bridge()||m!=='island'||!globalThis.MaxxiaRailways)return b;
 const factor=typeof UT!=='undefined'?UT.physicalPace([a.x,a.y,a.z],body.height):1;
 const q=UT06.walk([a.x,a.y,a.z],[a.x+(b.x-a.x)*factor,b.y,a.z+(b.z-a.z)*factor],body.radius,body.height,dt,Math.max(24,Math.min(360,72*body.radius**2/.16*body.height/1.6)),id);
 const p={x:q[0],y:q[1],z:q[2]};
 return motion(m,a,p,body)&&free(m,p,body)?p:a;
}
const api={railContact,court,shaped,follow,cover,free,project,transition,opaque,layer,door,isWater,floor,motion,line,combatLine,revision,native:()=>!!bridge(),connected:(a,b)=>a===b,player:()=>({id:'player',mapId:world.loc,position:{x:world.x,y:world.loc==='island'&&typeof s!=='undefined'&&world===s&&window.MaxxiaEngine?.isVeyr?.()?MaxxiaEngine.position().feet[1]:world.loc==='vault'?world.feet:elevation(world.loc,world.x,world.y),z:world.y},height:1.24,health:world.hp,faction:'player'})};return Object.freeze(api);}
return Object.freeze({create});})();

/* MB02 isolated deterministic simulation. No reward, damage or public spawn API. MB03 supplies combat dispatcher. */
// MC14. All decisions derive from live positions and the saved action queue.
const MC14=(()=>{
 const flat=MB02Navigation.flat;
 function lane(a,t,others){
  const p=a.position,dx=t.position.x-p.x,dz=t.position.z-p.z;
  return others.some(b=>{
   if(b.id===a.id||b.id===t.id||b.health<=0||b.mapId!==a.mapId||b.faction!==a.faction)return false;
   const x=b.position.x-p.x,z=b.position.z-p.z,u=(x*dx+z*dz)/(dx*dx+dz*dz||1);
   return u>0&&u<1&&Math.abs(b.position.y-p.y-u*(t.position.y-p.y))<1.1&&Math.hypot(x-u*dx,z-u*dz)<(b.radius||.32)+.18;
  });
 }
 function steer(a,q,others){
  const p=a.position,dx=q.x-p.x,dz=q.z-p.z;
  const clear=r=>others.every(b=>{
   if(b.health<=0||b.id===a.id||b.mapId!==a.mapId||Math.abs(r.y-b.position.y)>.8)return true;
   const gap=(a.radius||.3)+(b.radius||.3)+.09;
   const limit=b.id===a.targetId?Math.min(gap,a.reach*.77):gap;
   return flat(r,b.position)>=Math.min(limit,flat(p,b.position))-1e-7;
  });
  if(clear(q))return q;
  const side=MaxxiaBestiaryCore.hash32(a.id)%2?1:-1;
  for(const angle of [1,-1,1.65,-1.65]){
   const c=Math.cos(angle),s=Math.sin(angle)*side,r={x:p.x+c*dx-s*dz,y:q.y,z:p.z+s*dx+c*dz};
   if(clear(r))return r;
  }
  return null;
 }
 function pressure(actions,tick){
  const pending=actions.filter(q=>q.target==='debug:player'&&!['guard','heal','burst','summon','illusion'].includes(q.key));
  let open=pending.length<2&&!pending.some(q=>tick-q.start<3);
  return (a,t,k,others,commit)=>{
   if(t.id!=='debug:player'||['guard','heal','burst','summon','illusion'].includes(k))return commit();
   if(!open||(['caster','ranged','controller'].includes(a.role)&&flat(a.position,t.position)>a.reach&&lane(a,t,others)))return false;
   const result=commit();
   if(result.ok)open=false;
   return result;
  };
 }
 return {steer,lane,pressure};
})();

const MB02Simulation=(()=>{
'use strict';const N=MB02Navigation,clone=x=>JSON.parse(JSON.stringify(x)),cmp=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),angles=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const states=['dormant','idle','patrol','investigate','alert','pursuit','reposition','windup','impact','recover','guard','flee','return-home','stunned','dead'];const roles=['prey','skirmisher','pack','ambusher','charger','brute','controller','ranged','caster','fighter','leader','guard'];
const eye=a=>({...a.position,y:a.position.y+a.height*.8}),body=a=>({mode:a.mode,radius:a.radius,height:a.height,lowFlight:!!a.publicFauna&&a.mode==='flight'});
function create({geometry:g,relations=()=>false,stealth=()=>1,clock=()=>0,action=()=>null,admit=raw=>/^debug:[A-Za-z0-9_-]+$/.test(raw.id),limit=32,optimized=false,required=()=>false}={}){if(!g)throw Error('MB02 geometry required');limit=clamp(Math.trunc(limit),1,32);let tick=0,acc=0,actors=new Map(),noise=[],events=[],stats={steps:0,motorSteps:0,pathSearches:0,pathExpanded:0,pathFailures:0,rayChecks:0,active:0,peakActive:0,droppedSeconds:0,elapsedMs:0,peakStepMs:0,doorActions:0};let active=new Set();
const index=new RoomSpatialIndex(16,32),pending=new Set(),tiers=new Map(),jobs=new Map();let serial=0,lastRevision=g.revision?.()??null;
const counters={candidates:0,legacyCandidates:0,nearDecisions:0,farDecisions:0,farSkipped:0,jobExpansions:0,jobCancelled:0,jobPeak:0};
function put(a){if(optimized){const old=index.layer('motor').records.get(a.id);index.put('motor',a.id,a.mapId,a.position.x,a.position.z,a,old?.order??serial++);}}
function remove(a){if(optimized){index.remove('motor',a.id);pending.delete(a.id);tiers.delete(a.id);cancel(a.id);}}
function cancel(id){if(jobs.delete(id))counters.jobCancelled++;}
function finishPlan(a,r){stats.pathExpanded+=r.expanded;a.route=r.points;if(!r.ok){stats.pathFailures++;emit('route-failed',a,{reason:r.reason});}return r.ok;}
function pump(){let budget=24;while(budget>0&&jobs.size){const [id,job]=jobs.entries().next().value,a=actors.get(id);if(!a||!active.has(id)||a.health<=0||a.stunUntil>tick||a.committedAction||a.mapId!==job.map||!a.goal||N.dist(a.goal,job.goal)>.6||N.dist(a.position,job.start)>.015){cancel(id);continue;}const r=job.task.next();budget--;counters.jobExpansions++;jobs.delete(id);if(r.done)finishPlan(a,r.value);else jobs.set(id,job);}}
function runtimeStats(){return {...counters,pendingJobs:jobs.size,active:active.size,records:actors.size,far:[...tiers.values()].filter(x=>x==='far').length};}
function emit(type,a,extra={}){events.push({tick,type,id:a.id,...extra});if(events.length>512)events.shift();}
function add(raw){if(actors.size>=512||!admit(raw)||actors.has(raw.id)||!N.modes.includes(raw.mode)||!roles.includes(raw.role)||!g.free(raw.mapId,raw.position,body(raw)))throw Error('MB02 invalid fixture');const a={health:10,maxHP:10,faction:'fixture',intelligent:false,sight:12,hearing:8,fov:180,speed:2,reach:1.2,leash:24,morale:100,fleePercent:25,yaw:0,aggression:0,threat:0,state:'idle',targetId:null,lastKnownTarget:null,patrol:[],patrolIndex:0,route:[],nextPathTick:0,goal:null,stunUntil:0,committedAction:null,recoverUntil:0,actionSerial:0,active:false,...clone(raw),home:clone(raw.home??raw.position),homeMap:raw.homeMap??raw.mapId};a.navLayer=g.layer(a.mapId,a.position);actors.set(a.id,a);put(a);if(optimized)pending.add(a.id);return clone(a);}
function spatial(list){const grid=new Map(),cell=16,key=(m,x,z)=>`${m}:${x}:${z}`;for(const a of list){const k=key(a.mapId,Math.floor(a.position.x/cell),Math.floor(a.position.z/cell));if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);}return (a,r)=>{const out=[];for(let x=Math.floor((a.position.x-r)/cell);x<=Math.floor((a.position.x+r)/cell);x++)for(let z=Math.floor((a.position.z-r)/cell);z<=Math.floor((a.position.z+r)/cell);z++)for(const b of grid.get(key(a.mapId,x,z))??[])if(b.id!==a.id&&N.dist(a.position,b.position)<=r)out.push(b);return out;};}
function canSee(a,b){if(a.mapId!==b.mapId||b.health<=0)return false;const d=N.dist(eye(a),eye(b));if(d>a.sight*clamp(stealth(a,b,'sight'),0,1)||Math.abs(angles(Math.atan2(b.position.z-a.position.z,b.position.x-a.position.x),a.yaw))>a.fov*Math.PI/360&&N.flat(a.position,b.position)>.2)return false;stats.rayChecks++;if(g.native?.()&&g.court?.(a.mapId,a.position))return g.cover(a.mapId,eye(a),b).visible>0;return N.ray(g,a.mapId,eye(a),eye(b));}
function state(a,s){if(a.state!==s){a.state=s;emit('state',a,{state:s});}}
function alert(a,b,shared=false){a.targetId=b.id;a.lastKnownTarget=clone(b.position);a.aggression=Math.max(a.aggression,1);if(shared)emit('shared-alert',a,{target:b.id});}
function hostile(a,b){return b.health>0&&a.id!==b.id&&(b.id===a.attackerId||relations(a,b));}
function noiseEvent(n){if(!n||typeof n.mapId!=='string'||!n.position||!Number.isFinite(n.loudness)||n.loudness<0||n.loudness>64)return false;noise.push({...clone(n),expires:tick+10});if(noise.length>128)noise.shift();return true;}
function plan(a,p){if(!p)return false;if(a.publicFauna&&a.mode==='flight'&&a.mapId==='island'){const floor=g.floor(a.mapId,p);p={...p,y:clamp(p.y,floor+.65,floor+2.85)};}if(a.goal&&N.dist(a.goal,p)<.6&&(a.route.length||jobs.has(a.id))){if(jobs.has(a.id))jobs.get(a.id).requested=tick;return true;}if(optimized&&jobs.has(a.id))cancel(a.id);if(tick<a.nextPathTick)return a.route.length>0;a.nextPathTick=tick+5+(MaxxiaBestiaryCore.hash32(a.id)%3);stats.pathSearches++;a.goal=clone(p);if(!optimized)return finishPlan(a,N.path(g,a.mapId,a.position,p,body(a)));cancel(a.id);const task=N.search(g,a.mapId,a.position,p,body(a),{native:g.native?.()??!!g.motion}),r=task.next();if(r.done)return finishPlan(a,r.value);a.route=[];jobs.set(a.id,{task,start:clone(a.position),goal:clone(p),map:a.mapId,requested:tick});counters.jobPeak=Math.max(counters.jobPeak,jobs.size);return true;}
function motor(a,near){if(!a.route.length||a.speed<=0)return;
const peers=a.targetId&&a.mode!=='spectral'?near(a,3):[];for(let i=0;i<3;i++){const p=a.route[0];if(!p)return;const d=g.shaped?.(a.mapId,a.position,body(a))?N.flat(a.position,p):N.dist(a.position,p),travel=Math.min(d,a.speed/30),t=d?travel/d:1,q={x:a.position.x+(p.x-a.position.x)*t,y:a.position.y+(p.y-a.position.y)*t,z:a.position.z+(p.z-a.position.z)*t};const step=peers.length?MC14.steer(a,q,peers):q;
if(!step)return;
let next=N.sweep(g,a.mapId,a.position,step,body(a));if(next&&g.railContact)next=g.railContact(a.mapId,a.position,next,body(a),a.id,1/30);stats.motorSteps++;if(!next||N.dist(a.position,next)<.0001&&travel>.0001||g.motion&&!g.motion(a.mapId,a.position,next,body(a))){a.route=[];a.goal=null;emit('motor-blocked',a);return;}if(N.flat(a.position,next)>.001)a.yaw=Math.atan2(next.z-a.position.z,next.x-a.position.x);a.position=next;a.navLayer=g.layer(a.mapId,next);if(N.dist(next,p)<.10)a.route.shift();}}
function decide(a,near,player){
 const magic=typeof Pact!=='undefined'&&a.id!=='debug:player'&&a.health>0
 if(magic&&Pact.stopped(a.id)){a.route=[];a.committedAction=null;a.targetId=null;a.lastKnownTarget=null;state(a,'idle');return}
 if(a.health<=0){state(a,'dead');a.route=[];return;}if(a.stunUntil>tick){if(a.committedAction){emit('cancel',a,{token:a.committedAction.token,reason:'stun'});a.committedAction=null;}state(a,'stunned');a.route=[];return;}if(a.committedAction){const c=a.committedAction,b=near(a,Math.max(a.reach,2)).find(x=>x.id===c.targetId);if(tick<c.impactTick){state(a,'windup');return;}a.committedAction=null;a.recoverUntil=tick+c.recoveryTicks;if(b&&hostile(a,b)&&N.dist(a.position,b.position)<=a.reach&&canSee(a,b)){state(a,'impact');emit('impact',a,{token:c.token,target:b.id});action(clone(a),clone(b),tick,{kind:'impact',token:c.token});}else{state(a,'recover');emit('cancel',a,{token:c.token,reason:'invalid-target'});}return;}if(tick<a.recoverUntil){state(a,'recover');return;}const candidates=near(a,Math.max(a.sight,a.hearing,12)).filter(b=>(!magic||b.id!=='debug:player'||Pact.conceal())&&hostile(a,b)&&(canSee(a,b)||a.publicFauna&&b.id===a.attackerId&&N.ray(g,a.mapId,eye(a),eye(b))||a.publicFauna&&(a.role==='prey'||a.avoidPlayer)&&b.id==='debug:player'&&N.dist(a.position,b.position)<5&&N.ray(g,a.mapId,eye(a),eye(b)))).sort((x,y)=>(y.id===a.targetId)-(x.id===a.targetId)||(y.threat??0)-(x.threat??0)||N.dist(a.position,x.position)-N.dist(a.position,y.position)||cmp(x,y));const target=candidates[0];if(target){alert(a,target);for(const ally of near(a,8).sort(cmp))if(ally.id!=='player'&&ally.faction===a.faction&&hostile(ally,target)&&!ally.targetId&&ally.health>0){alert(ally,target,true);}}
if(!target&&!a.lastKnownTarget){const heard=noise.filter(n=>n.mapId===a.mapId&&n.sourceId!==a.id&&N.dist(a.position,n.position)<=Math.min(a.hearing,n.loudness)*clamp(stealth(a,n,'hearing'),0,1)).sort((x,y)=>N.dist(a.position,x.position)-N.dist(a.position,y.position))[0];if(heard){a.lastKnownTarget=clone(heard.position);state(a,'investigate');}}
const flee=magic&&(Pact.val(a.id,'turn-undead')||Pact.mind(a.id,'demoralize')&&!Pact.mind(a.id,'rally'))||a.morale<=a.fleePercent||a.health/a.maxHP*100<=a.fleePercent||a.role==='prey'&&!!target;if(a.publicFauna&&target&&(flee||a.avoidPlayer&&target.id==='debug:player'&&!a.attackerId)){const dx=a.position.x-target.position.x,dz=a.position.z-target.position.z,len=Math.max(.01,Math.hypot(dx,dz));let best=null;for(const distance of [4,2,1,.65]){for(const rot of [0,.7,-.7,1.4,-1.4,2.1,-2.1]){const x=(dx*Math.cos(rot)-dz*Math.sin(rot))/len,z=(dx*Math.sin(rot)+dz*Math.cos(rot))/len,q=g.project(a.mapId,{x:a.position.x+distance*x,y:a.position.y,z:a.position.z+distance*z},a.position,body(a));if(q&&g.free(a.mapId,q,body(a))&&N.dist(q,a.home)<=a.leash&&N.dist(q,target.position)>N.dist(a.position,target.position)+.2){best=q;break;}}if(best)break;}if(best){state(a,'flee');plan(a,best);return;}if(a.role==='prey'&&!a.attackerId){state(a,'guard');a.route=[];return;}}if(a.mapId!==a.homeMap){a.route=[];state(a,'idle');return;}if(flee||N.dist(a.position,a.home)>a.leash||a.state==='return-home'){state(a,flee?'flee':'return-home');if(N.dist(a.position,a.home)<.16){a.route=[];a.targetId=null;a.lastKnownTarget=null;a.aggression=0;state(a,flee?'guard':'idle');}else if(!plan(a,a.home))a.route=[];return;}
if(target){
 const d=N.dist(a.position,target.position),band={controller:[3,5],ranged:[5,10],caster:[4,8]}[a.role];
 if(target.id==='debug:player'&&d>a.reach&&d<11){
  const peers=near(a,d+1),blocked=MC14.lane(a,target,peers);
  if(blocked||band&&d<band[0]){
   const side=MaxxiaBestiaryCore.hash32(a.id)%2?1:-1;
   const angle=Math.atan2(a.position.z-target.position.z,a.position.x-target.position.x);
   const radius=band?clamp(d,band[0]+.45,band[1]-.3):Math.max(.4,a.reach*.84);
   for(const offset of (blocked?[1,-1,1.65,-1.65]:[0,.65,-.65])){
    const theta=angle+offset*side*(band?.42:1);
    const q=g.project(a.mapId,{x:target.position.x+radius*Math.cos(theta),y:a.position.y,z:target.position.z+radius*Math.sin(theta)},a.position,body(a));
    if(!q||!g.free(a.mapId,q,body(a))||peers.some(b=>b.id!==target.id&&b.health>0&&N.dist(q,b.position)<(a.radius||.3)+(b.radius||.3)))continue;
    if(plan(a,q)){state(a,'reposition');return;}
   }
  }
 }
 if(d<=a.reach){a.route=[];state(a,'alert');const command=action(clone(a),clone(target),tick,{kind:'request'});if(command?.windupTicks>0&&Number.isSafeInteger(command.windupTicks)&&command.windupTicks<=100&&Number.isSafeInteger(command.recoveryTicks)&&command.recoveryTicks>0&&command.recoveryTicks<=100){const token=a.id+':'+(++a.actionSerial);a.committedAction={token,targetId:target.id,impactTick:tick+command.windupTicks,recoveryTicks:command.recoveryTicks};state(a,'windup');emit('windup',a,{token,target:target.id});}return;}if(band&&d>=band[0]&&d<=band[1]){a.route=[];a.yaw=Math.atan2(target.position.z-a.position.z,target.position.x-a.position.x);state(a,'reposition');return;}if(band&&d<band[0]){const dx=a.position.x-target.position.x,dz=a.position.z-target.position.z,k=1.5/Math.max(.01,Math.hypot(dx,dz)),goal=g.project(a.mapId,{x:a.position.x+dx*k,y:a.position.y,z:a.position.z+dz*k},a.position,body(a));state(a,'reposition');if(goal)plan(a,goal);return;}state(a,'pursuit');if((jobs.has(a.id)||tick>=a.nextPathTick)&&!plan(a,target.position)&&!a.route.length)state(a,'return-home');return;}
if(a.lastKnownTarget){if(N.dist(a.position,a.lastKnownTarget)<.2){a.lastKnownTarget=null;a.targetId=null;state(a,'return-home');}else{state(a,'investigate');if(!plan(a,a.lastKnownTarget)&&!a.route.length)state(a,'return-home');}return;}
if(a.patrol.length){state(a,'patrol');let p=a.patrol[a.patrolIndex%a.patrol.length];if(N.dist(a.position,p)<.15){a.patrolIndex=(a.patrolIndex+1)%a.patrol.length;p=a.patrol[a.patrolIndex];}if(!plan(a,p)&&!a.route.length)state(a,'idle');}else state(a,'idle');}
function referenceStep(player){const start=clock();tick++;stats.steps++;noise=noise.filter(n=>n.expires>=tick);const list=[...actors.values()].sort(cmp),near=spatial(player?[...list,player]:list);const eligible=list.filter(a=>!a.ecologySleep&&a.health>0&&player&&a.mapId===player.mapId&&(a.forceWake||a.mapId!=='island'&&g.connected(a.mapId,player.mapId)||N.dist(a.position,player.position)<=(active.has(a.id)?64:48))).sort((a,b)=>N.dist(a.position,player.position)-N.dist(b.position,player.position)||cmp(a,b));active=new Set(eligible.slice(0,limit).map(a=>a.id));stats.active=active.size;stats.peakActive=Math.max(stats.peakActive,active.size);for(const a of list){a.active=active.has(a.id);if(a.health<=0){state(a,'dead');a.route=[];continue;}if(!a.active){if(a.committedAction){emit('cancel',a,{token:a.committedAction.token,reason:'sleep'});a.committedAction=null;}state(a,'dormant');a.route=[];continue;}if(a.state==='dormant')state(a,'idle');a.forceWake=false;decide(a,near,player);if(!['stunned','dead','alert','windup','impact','recover','guard'].includes(a.state))motor(a,near);
if(a.state==='reposition'&&a.targetId===player?.id)a.yaw=Math.atan2(player.position.z-a.position.z,player.position.x-a.position.x);}const elapsed=Math.max(0,clock()-start);stats.elapsedMs+=elapsed;stats.peakStepMs=Math.max(stats.peakStepMs,elapsed);}
function step(player){if(!optimized)return referenceStep(player);const start=clock();tick++;stats.steps++;noise=noise.filter(n=>n.expires>=tick);
 const rev=g.revision?.()??null;if(rev!==lastRevision){for(const id of jobs.keys())cancel(id);for(const id of active){const a=actors.get(id);if(a){a.route=[];a.goal=null;a.nextPathTick=0;}}lastRevision=rev;}
 const candidates=player?index.query('motor',player.mapId,player.position.x,player.position.z,player.mapId==='island'?64:Infinity):[];
 // Include previously active / explicitly woken actors for exact deactivation and hysteresis.
 const relevant=new Map(candidates.map(a=>[a.id,a]));for(const id of [...active,...pending]){const a=actors.get(id);if(a)relevant.set(id,a);}counters.candidates+=relevant.size;counters.legacyCandidates+=actors.size;
 const eligible=[...relevant.values()].filter(a=>!a.ecologySleep&&a.health>0&&player&&a.mapId===player.mapId&&(a.forceWake||required(a.id)||a.mapId!=='island'&&g.connected(a.mapId,player.mapId)||N.dist(a.position,player.position)<=(active.has(a.id)?64:48))).sort((a,b)=>Number(required(b.id))-Number(required(a.id))||N.dist(a.position,player.position)-N.dist(b.position,player.position)||cmp(a,b));
 const prior=active;active=new Set(eligible.slice(0,limit).map(a=>a.id));stats.active=active.size;stats.peakActive=Math.max(stats.peakActive,active.size);
 const visit=new Set([...prior,...pending,...active]);pending.clear();
 // Candidate membership is fixed at start of tick as in the original grid; live positions
 // and exact 3D ranges are evaluated on demand. Refresh changed positions after decisions.
 const near=(a,r)=>{const rows=[],room=index.layer('motor').rooms.get(a.mapId),px=player&&Math.floor(player.position.x/16),pz=player&&Math.floor(player.position.z/16);for(let x=Math.floor((a.position.x-r)/16);x<=Math.floor((a.position.x+r)/16);x++)for(let z=Math.floor((a.position.z-r)/16);z<=Math.floor((a.position.z+r)/16);z++){const cell=room?.cells.get(x+','+z);if(cell){const ordered=[...cell].map(r=>r.value).sort(cmp);for(const b of ordered)if(b.id!==a.id&&N.dist(a.position,b.position)<=r)rows.push(b);}if(player&&player.id!==a.id&&player.mapId===a.mapId&&px===x&&pz===z&&N.dist(a.position,player.position)<=r)rows.push(player);}return rows;};
 pump();for(const id of [...visit].sort()){const a=actors.get(id);if(!a)continue;a.active=active.has(id);if(a.health<=0){state(a,'dead');a.route=[];cancel(id);tiers.delete(id);continue;}if(!a.active){if(a.committedAction){emit('cancel',a,{token:a.committedAction.token,reason:'sleep'});a.committedAction=null;}state(a,'dormant');a.route=[];cancel(id);tiers.delete(id);continue;}if(a.state==='dormant')state(a,'idle');a.forceWake=false;
 const d=N.dist(a.position,player.position),quiet=['idle','patrol'].includes(a.state)&&!a.targetId&&!a.lastKnownTarget&&!a.attackerId&&!a.committedAction&&a.stunUntil<=tick&&a.recoverUntil<=tick&&!required(id)&&!noise.length;
 // Only non-interacting outdoor actors beyond their full perception envelope can
 // reduce decision cadence. Their motor still advances every 100 ms.
 const boundary=Math.max(32,a.sight+8,a.hearing+8,a.reach+8),far=quiet&&a.mapId==='island'&&d>(tiers.get(id)==='far'?boundary:boundary+8)&&near(a,Math.max(a.sight,a.hearing,12)).length===0;
 tiers.set(id,far?'far':'near');if(!far||tick%5===MaxxiaBestiaryCore.hash32(id)%5){if(far)counters.farDecisions++;else counters.nearDecisions++;decide(a,near,player);if(jobs.has(id)&&jobs.get(id).requested!==tick)cancel(id);}else counters.farSkipped++;
 if(!['stunned','dead','alert','windup','impact','recover','guard'].includes(a.state))motor(a,near);
if(a.state==='reposition'&&a.targetId===player?.id)a.yaw=Math.atan2(player.position.z-a.position.z,player.position.x-a.position.x);
 }for(const id of visit){const a=actors.get(id);if(a)put(a);}const elapsed=Math.max(0,clock()-start);stats.elapsedMs+=elapsed;stats.peakStepMs=Math.max(stats.peakStepMs,elapsed);}

function advance(dt,player,paused=false){if(paused||!Number.isFinite(dt)||dt<=0)return 0;const total=acc+dt;acc=Math.min(total,.5);stats.droppedSeconds+=Math.max(0,total-acc);let n=0;while(acc>=.1-1e-9&&n<5){acc=Math.max(0,acc-.1);step(player);n++;}return n;}
function hurt(id,amount,sourceId){const a=actors.get(id);if(!a||!Number.isFinite(amount)||amount<=0||a.health<=0)return false;a.health=Math.max(0,a.health-amount);a.attackerId=sourceId;a.forceWake=true;if(optimized)pending.add(id);if(!a.health){a.committedAction=null;state(a,'dead');a.route=[];}return true;}
function useDoor(id,key){const a=actors.get(id);if(!a||a.health<=0)return false;const d=g.door(a,key);if(!d)return false;Object.assign(a,d,{route:[],goal:null});cancel(id);put(a);if(optimized)pending.add(id);stats.doorActions++;emit('door',a,{doorId:key});return true;}
return Object.freeze({retire:id=>{const a=actors.get(id);if(!a||a.health>0)return false;actors.delete(id);active.delete(id);remove(a);return true;},add,advance,runtimeStats,actor:id=>actors.has(id)?clone(actors.get(id)):null,activeActors:()=>[...active].sort().map(id=>clone(actors.get(id))),actorsFor:ids=>[...ids].sort().filter(id=>actors.has(id)).map(id=>clone(actors.get(id))),noise:noiseEvent,hurt,useDoor,syncCombat:(id,v)=>{const a=actors.get(id);if(!a)return false;if(v.position&&(!optimized||N.dist(a.position,v.position)>0)&&!g.free(a.mapId,v.position,body(a)))return false;if(optimized&&(v.health!==undefined&&v.health!==a.health||v.sleep!==undefined&&!!v.sleep!==!!a.ecologySleep))pending.add(id);if(v.health!==undefined)a.health=Math.max(0,v.health);if(v.position&&N.dist(a.position,v.position)>0){a.position=clone(v.position);cancel(id);put(a);}if(v.speed!==undefined)a.speed=Math.max(0,v.speed);if(v.stunTicks)a.stunUntil=Math.max(a.stunUntil,tick+v.stunTicks);if(v.attackerId!==undefined)a.attackerId=v.attackerId;if(v.sleep!==undefined)a.ecologySleep=!!v.sleep;if(!a.health){a.state='dead';a.route=[];a.committedAction=null;}return true;},stun:(id,seconds)=>{const a=actors.get(id);if(!a||a.health<=0||!Number.isFinite(seconds)||seconds<=0||a.stunUntil>tick)return false;a.stunUntil=tick+Math.ceil(Math.min(seconds,10)*10);return true;},exportState:()=>clone({version:1,tick,acc,actors:[...actors.values()].sort(cmp),noise,events,stats,active:[...active].sort()}),restore:d=>{if(d?.version!==1||!Number.isSafeInteger(d.tick)||d.tick<0||!Number.isFinite(d.acc)||d.acc<0||d.acc>.5||!Array.isArray(d.actors)||d.actors.length>512||new Set(d.actors.map(a=>a.id)).size!==d.actors.length||d.actors.some(a=>!admit(a)||!states.includes(a.state)||!g.free(a.mapId,a.position,body(a))))throw Error('invalid motor snapshot');const q=clone(d);({tick,acc,noise,events,stats}=q);actors=new Map(q.actors.map(a=>[a.id,a]));active=new Set(q.active);index.clear('motor');pending.clear();tiers.clear();jobs.clear();lastRevision=g.revision?.()??null;serial=0;for(const a of actors.values()){put(a);if(optimized)pending.add(a.id);}return true;},snapshot:()=>clone({tick,actors:[...actors.values()].sort(cmp),events,stats}),canSee:(id,b)=>actors.has(id)&&canSee(actors.get(id),b)});}
return Object.freeze({create,states,roles});})();

/* MB02 runtime bridge: live registry remains empty until content phases. Fixture sessions are explicitly isolated. */
const MB02=(()=>{
 let owner=null,live=null,previous=null,noiseWait=0;
 const create=(world,opt={})=>MB02Simulation.create({geometry:MB02Geometry.create(world),clock:()=>performance.now(),relations:(a,b)=>b.id==='player'?a.hostileToPlayer===true:MB01.catalogue.factions.relations.some(r=>r.relation==='hostile'&&(r.a===a.faction&&r.b===b.faction||r.b===a.faction&&r.a===b.faction)),stealth:(a,b,kind)=>{if(b.id!=='player'&&b.sourceId!=='player')return 1;const range=kind==='sight'?a.sight:a.hearing;const sneaking=keys.has('AltLeft')||keys.has('KeyC'),base=range*(s?.quiet>0 ? .22 : sneaking ? .45 : 1);return range>0?mi12Sense(base)/range:0;},...opt});
 function frame(dt){if(!s||page!=='play')return;if(owner!==s){owner=s;live=create(s,{admit:raw=>MB01.activation.activeTemplateIds.includes(raw.templateId)&&/^MX-B[EG]\d{3}:[A-Za-z0-9_-]+:\d+$/.test(raw.id)});previous=null;noiseWait=0;}const g=MB02Geometry.create(s),player=g.player();noiseWait=Math.max(0,noiseWait-dt);if(previous&&previous.mapId===player.mapId&&MB02Navigation.flat(previous.position,player.position)>.001&&!noiseWait){live.noise({sourceId:'player',mapId:player.mapId,position:player.position,loudness:keys.has('AltLeft')||keys.has('KeyC')?2:keys.has('ShiftLeft')?10:6});noiseWait=.35;}previous=player;live.advance(dt,player);}
 return Object.freeze({frame,geometry:MB02Geometry.create,navigation:MB02Navigation,createFixtureSession:create,profile:()=>live?live.snapshot():null});
})();