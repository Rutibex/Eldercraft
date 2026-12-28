// UT06. Track topology is native sparse voxel devices; carts are separately
// persisted moving entities, not blocks that churn the chunk mesh each frame.
const UT06=(()=>{
 const A=MaxxiaAetherstone,cell=A.cellKey,track=r=>A.RAILS.has(r?.kind),stockKey=String(A.markerId('minecart'));
 let carts=new Map(),serial=1,rider=null,climber=null,throttle=0,reversing=false,revision=0,railLab=false,dirty=0,detectors=new Set(),contacts=new Set(),lastContacts=new Set(),actorImpulses=new Map(),contactStats={pairs:0,actorHits:0,actorPushes:0};
 const network=()=>UT.network(),read=p=>MaxxiaEngine.mxRead(p),centre=p=>[p[0]+.5,p[1]+.11,p[2]+.5];
 const finite=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
 const keyeq=(a,b)=>!!a&&!!b&&cell(a)===cell(b);
 const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 function position(c,live=true){const a=centre(c.p);if(!c.next)return a;const b=centre(c.next);const dy=b[1]-a[1],upper=dy>0?c.next:c.p;let lift=c.t;
  if(live&&dy&&globalThis.MaxxiaEngine?.structureRead){const b0=MaxxiaEngine.structureRead([upper[0],upper[1]-1,upper[2]]);if(b0.shape==='cube')lift=dy>0?Math.min(1,c.t*5):Math.max(0,(c.t-.8)*5)}
  return a.map((v,i)=>v+(b[i]-v)*(i===1?lift:c.t))}
 function feet(c){const p=position(c);return [p[0],p[1]+.25,p[2]]}
 function direction(c){return c.next?Math.atan2(c.next[2]-c.p[2],c.next[0]-c.p[0]):Math.atan2(A.DIRS[c.dir][2],A.DIRS[c.dir][0])}
 // Pitch is sampled over the wheelbase, blending the incoming and outgoing
 // grades at a joint. A cart at a crest doesn't keep its level world pose.
 function pose(c){
  const yaw=direction(c),w=.28,grade=(a,b)=>a&&b?Math.atan2(b[1]-a[1],Math.hypot(b[0]-a[0],b[2]-a[2])):0,heading=(a,b)=>Math.atan2(b[2]-a[2],b[0]-a[0]),blend=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  let pitch=c.next?grade(c.p,c.next):grade(c.prev,c.p),angle=yaw;
  if(c.next){
   if(c.prev&&c.t<w){const k=(c.t+w)/(2*w);pitch=grade(c.prev,c.p)*(1-k)+pitch*k;angle=blend(heading(c.prev,c.p),yaw,k)}
   if(c.t>1-w){const n=A.railNext(network(),network().get(c.next),c.p,c.dir);if(n){const k=(c.t-(1-w))/(2*w);pitch=pitch*(1-k)+grade(c.next,n.p)*k;angle=blend(angle,heading(c.next,n.p),k)}}
  }
  return {p:position(c),yaw:angle,pitch}
 }
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1],tangent=c=>[Math.cos(direction(c)),Math.sin(direction(c))],hull=c=>{const q=pose(c);return A.cartHull(q.p,q.yaw,q.pitch)};
 const mass=c=>A.CART_MASS+(globalThis.MaxxiaMining?.cargoMass(c.id)??0)+(rider===c.id?70+invWeight('bag')/1000:0);
 // A negative scalar impulse reverses the current segment without teleporting
 // the cart; at a node pick the correct outbound rail instead of the turn preference.
 function setSpeed(c,v){
  if(!Number.isFinite(v))return;
  if(v<-.002){if(c.next){const old=c.p;c.p=c.next;c.next=old;c.t=1-c.t;c.prev=null;c.dir=A.opposite(c.dir)}
   else{const r=network().get(c.p),d=A.opposite(c.dir),l=A.railLinks(network(),r).find(l=>l.d===d)||A.railLinks(network(),r).find(l=>keyeq(l.p,c.prev));if(l){c.next=l.p.slice();c.dir=l.d;c.t=0;c.prev=null}else{c.speed=0;return}}v=-v;
  }c.speed=Math.min(7,Math.max(0,v));revision++;
 }
 function orientPush(c,v){
  if(c.speed>.08||c.next&&c.t>.0001&&c.t<.9999)return;
  if(c.next&&c.t>=.9999){c.prev=c.p;c.p=c.next;c.next=null;c.t=0}
  const r=network().get(c.p),links=A.railLinks(network(),r).sort((a,b)=>dot([A.DIRS[b.d][0],A.DIRS[b.d][2]],v)-dot([A.DIRS[a.d][0],A.DIRS[a.d][2]],v)),l=links[0];
  if(l&&dot([A.DIRS[l.d][0],A.DIRS[l.d][2]],v)>.10){c.next=l.p.slice();c.dir=l.d;c.t=0;c.prev=null}
 }
 function pushFromActor(c,velocity,normal,kg){
  const closing=-dot(velocity,normal);if(closing<=.035)return;
  orientPush(c,velocity);const t=tangent(c),project=dot(velocity,t),rel=project-c.speed;
  if(Math.abs(project)<.08||Math.abs(rel)<.04)return;
  // Transfer mass-weighted momentum only in the travel direction. A sideways
  // shove against the constrained axle does not make a cart leave its tracks.
  const impulse=rel*Math.min(.8,kg/(mass(c)+kg)*1.08);
  setSpeed(c,c.speed+impulse);contactStats.actorPushes++;
 }
 function walk(from,to,radius=.30,height=1.75,dt=.033,kg=75,id='player',impart=true,ignore=null){
  if(!s||page!=='play'||s.loc!=='island'||!carts.size||id==='player'&&(rider!==null||climber))return to;
  if(!from?.every(Number.isFinite)||!to?.every(Number.isFinite))return to;
  const delta=to.map((n,i)=>n-from[i]),length=Math.hypot(delta[0],delta[2]);if(length<.00001||length>2)return to;
  const list=nearby(from,Math.max(4,radius+length+1.4)).filter(c=>c!==ignore&&(id!=='player'||c.id!==rider));
  if(!list.length)return to;
  const velocity=[delta[0]/Math.max(.012,dt),delta[2]/Math.max(.012,dt)].map(n=>Math.max(-9,Math.min(9,n))),pushed=new Set(),n=Math.min(35,Math.max(1,Math.ceil(length/.055)));let at=from.slice();
  const allowed=(a,b)=>{
   for(const c of list){const h=hull(c),hit=A.cartActorContact(h,b,radius,height);if(!hit)continue;const old=A.cartActorContact(h,a,radius,height);
    if(old&&hit.depth<old.depth-1e-5)continue;
    if(impart&&!pushed.has(c.id)){pushFromActor(c,velocity,hit.normal,kg);pushed.add(c.id)}
    return false
   }return true
  };
  for(let k=0;k<n;k++){const b=at.map((v,j)=>v+delta[j]/n);if(allowed(at,b)){at=b;continue}
   // Slide past side contact on each axis while retaining native terrain's
   // original swept movement correction in the engine callback.
   const x=[b[0],b[1],at[2]],z=[at[0],b[1],b[2]];
   if(allowed(at,x))at=x;if(allowed(at,[at[0],b[1],z[2]]))at=[at[0],b[1],z[2]];
  }
  return at;
 }
 function actorMass(b){return Math.max(24,Math.min(360,72*Math.max(.32,b.radius)**2/.16*Math.max(.65,b.height)/1.6))}
 function actorList(p){
  let out=[];try{out.push(...MB03.bodies('island',p[0],p[2],54),...Wilds.bodies(p[0],p[2],54),...AH.bodies(p[0],p[2],54))}catch{}
  try{for(const a of Borough.all){if(!Pact.health(a))continue;const q=Borough.pos(a);if(dist(q,p)<54)out.push({id:'resident:'+a.id,group:'resident',x:q[0],y:q[1],z:q[2],radius:.35,height:1.75})}}catch{}
  const result=new Map();for(const a of out)if(a.id!=='debug:player'&&[a.x,a.y,a.z,a.radius,a.height].every(Number.isFinite))result.set(a.id,a);
  return [...result.values()];
 }
 function pushActor(a,hit,c,dt){
  const key=c.id+':'+a.id,kg=a.id==='player'?70+invWeight('bag')/1000:actorMass(a),first=!lastContacts.has(key)&&!contacts.has(key);
  const from=[a.x,a.y,a.z],step=Math.min(.28,hit.depth+.017),want=[from[0]+hit.normal[0]*step,from[1],from[2]+hit.normal[1]*step],target=walk(from,want,a.radius,a.height,dt,kg,a.id,false,c);
  let p=null;
  const dx=target[0]-from[0],dz=target[2]-from[2];
  if(Math.hypot(dx,dz)>.001){
   if(a.id==='player')p=MaxxiaEngine.utRailPushPlayer(dx,dz);
   else if(a.group==='livestock')p=AH.railPush(a.id,dx,dz);
   else if(Wilds.actors.has(a.id))p=Wilds.railPush(a.id,dx,dz);
   else if(a.group==='resident')p=Borough.railPush?.(+a.id.split(':')[1],dx,dz);
   else p=MB03.railPush(a.id,dx,dz);
  }
  if(p){a.x=p[0];a.y=p[1];a.z=p[2];if(a.id==='player')syncVoxelPlayer()}
  contacts.add(key);
  const remaining=A.cartActorContact(hull(c),[a.x,a.y,a.z],a.radius,a.height);
  if(remaining&&remaining.depth>.005)return false;
  if(first){
   const along=Math.max(0,dot(tangent(c),hit.normal)),v=Math.min(2.5,c.speed*along*mass(c)/(mass(c)+kg));
   if(v>.13)actorImpulses.set(a.id,{vx:hit.normal[0]*v,vz:hit.normal[1]*v});
   c.speed*=mass(c)/(mass(c)+kg*.78);contactStats.actorHits++
  }
  else c.speed=Math.max(0,c.speed-Math.min(2,kg/mass(c)*.8)*dt);
  return true;
 }
 function coastActors(actors,dt){
  if(!actorImpulses.size)return;
  const byId=new Map(actors.map(a=>[a.id,a]));
  for(const [id,v] of actorImpulses){
   let a=byId.get(id);if(id==='player'&&rider===null&&!climber&&!AH.mounted()){const p=MaxxiaEngine.position().feet,b=MaxxiaEngine.bodyBox();a={id,x:p[0],y:p[1],z:p[2],radius:.30,height:b[1][1]-b[0][1]}}
   if(!a){actorImpulses.delete(id);continue}
   const from=[a.x,a.y,a.z],target=walk(from,[from[0]+v.vx*dt,from[1],from[2]+v.vz*dt],a.radius,a.height,dt,72,id,false),dx=target[0]-from[0],dz=target[2]-from[2];let p=null;
   if(Math.hypot(dx,dz)>.001){
    if(id==='player')p=MaxxiaEngine.utRailPushPlayer(dx,dz);
    else if(a.group==='livestock')p=AH.railPush(id,dx,dz);
    else if(Wilds.actors.has(id))p=Wilds.railPush(id,dx,dz);
    else if(a.group==='resident')p=Borough.railPush(+id.split(':')[1],dx,dz);
    else p=MB03.railPush(id,dx,dz);
   }
   if(p){a.x=p[0];a.y=p[1];a.z=p[2];if(id==='player')syncVoxelPlayer()}
   if(!p||Math.hypot(p[0]-from[0],p[2]-from[2])<.001){actorImpulses.delete(id);continue}
   const drag=Math.exp(-5.5*dt);v.vx*=drag;v.vz*=drag;if(Math.hypot(v.vx,v.vz)<.09)actorImpulses.delete(id);
  }
 }
 // Within a cart simulation step, maintain a live bucket index. Update each
 // moving cart immediately after its own swept advance, so following carts
 // collide against the just-published position, exactly as before.
 let railIndex=null;
 const railBucket=p=>Math.floor(p[0]/8)+','+Math.floor(p[2]/8);
 function railIndexPut(c){const p=position(c),k=railBucket(p),old=railIndex.pos.get(c.id);if(old?.k!==k){railIndex.buckets.get(old?.k)?.delete(c);let a=railIndex.buckets.get(k);if(!a)railIndex.buckets.set(k,a=new Set());a.add(c)}railIndex.pos.set(c.id,{p,k});}
 function railIndexStart(){railIndex={buckets:new Map(),pos:new Map(),order:new Map()};let j=0;for(const c of carts.values()){railIndex.order.set(c.id,j++);railIndexPut(c)}}
 function nearby(p,range=32){if(!railIndex)return [...carts.values()].filter(c=>dist(position(c),p)<range);
  const out=[],loX=Math.floor((p[0]-range)/8),hiX=Math.floor((p[0]+range)/8),loZ=Math.floor((p[2]-range)/8),hiZ=Math.floor((p[2]+range)/8),rr=range*range;
  const test=c=>{const q=railIndex.pos.get(c.id)?.p;if(!q||!carts.has(c.id))return;const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2];if(x*x+y*y+z*z<rr)out.push(c)};
  if((hiX-loX+1)*(hiZ-loZ+1)>railIndex.buckets.size*2){for(const c of carts.values())test(c)}
  else for(let x=loX;x<=hiX;x++)for(let z=loZ;z<=hiZ;z++)for(const c of railIndex.buckets.get(x+','+z)??[])test(c);
  out.sort((a,b)=>railIndex.order.get(a.id)-railIndex.order.get(b.id));return out;
 }
 function cartAt(p,ignore=null){return [...carts.values()].find(c=>c!==ignore&&dist(position(c),centre(p))<.85)}
 function make(p,dir=0){if(!track(network().get(p))||cartAt(p)||carts.size>=192||!A.isCell(p)||!Number.isInteger(dir)||dir<0||dir>3)return null;
  const links=A.railLinks(network(),network().get(p));if(links.length&&!links.some(l=>l.d===dir))dir=links[0].d;const c={id:serial++,p:p.slice(),next:null,prev:null,t:0,speed:0,dir};if(nearby(centre(p),2).some(other=>A.cartContact(hull(c),hull(other))))return null;carts.set(c.id,c);revision++;return c
 }
 function spawn(p,dir=0,free=false){if(!free&&!(MX.state().stock[stockKey]>0))return false;const c=make(p,dir);if(!c)return false;if(!free&&A.cartActorContact(hull(c),MaxxiaEngine.position().feet,.30,1.75)){carts.delete(c.id);return false}if(!free)MX.state().stock[stockKey]--;checkpoint();return c}
 function save(){
  return {version:1,serial,lab:railLab,carts:[...carts.values()].map(c=>({...c,p:[...c.p],next:c.next&&[...c.next],prev:c.prev&&[...c.prev]}))}
 }
 function stage(v,net){
  if(v===undefined||v===null)return {version:1,serial:1,lab:false,carts:[]};
  if(v.version!==1||!Number.isSafeInteger(v.serial)||v.serial<1||typeof v.lab!=='boolean'||!Array.isArray(v.carts)||v.carts.length>192||Object.keys(v).sort().join(',')!=='carts,lab,serial,version')throw Error('Invalid railway envelope');
  const ids=new Set(),positions=[];
  for(const c of v.carts){
   if(!c||Object.keys(c).sort().join(',')!=='dir,id,next,p,prev,speed,t'||!Number.isSafeInteger(c.id)||c.id<1||c.id>=v.serial||ids.has(c.id)||!A.isCell(c.p)||!track(net.get(c.p))||!finite(c.t,0,1)||!finite(c.speed,0,8)||!Number.isInteger(c.dir)||c.dir<0||c.dir>3||c.prev!==null&&!A.isCell(c.prev)||c.next!==null&&(!A.isCell(c.next)||!A.railLinks(net,net.get(c.p)).some(l=>keyeq(l.p,c.next)))||!c.next&&c.t!==0)throw Error('Invalid minecart state');
   const p=position(c,false);if(positions.some(q=>dist(p,q)<.65))throw Error('Overlapping minecarts');positions.push(p);ids.add(c.id);
  }
  return structuredClone(v)
 }
 function reset(){carts.clear();serial=1;rider=null;climber=null;railLab=false;throttle=0;reversing=false;detectors.clear();contacts.clear();lastContacts.clear();actorImpulses.clear();contactStats={pairs:0,actorHits:0,actorPushes:0};dirty=0;revision++}
 function restore(v){reset();serial=v.serial;railLab=v.lab;for(const c of v.carts)carts.set(c.id,c);revision++}
 function createAimed(h){if(!h||h.kind!=='voxel')return false;const r=network().get(h.cell);if(!track(r)){note('Aim at an existing railway to place a minecart.');return true}
  if(!spawn(r.p,[0,2,1,3][((Math.round(s.a/(Math.PI/2))%4)+4)%4]))note('No cart stock, or the track is already occupied.');else{cue('confirm');note('Minecart placed · E to board.')}return true}
 function aimedCart(){
  if(!s||s.loc!=='island')return null;
  const {eye,yaw,pitch}=MaxxiaEngine.position(),d=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)];
  let best=null,near=3.7;for(const c of nearby(eye,4.5)){
   const p=position(c);p[1]+=.32;const v=p.map((n,i)=>n-eye[i]),along=v.reduce((a,n,i)=>a+n*d[i],0);
   if(along<=0||along>=near||Math.hypot(...v.map((n,i)=>n-d[i]*along))>.53||!MaxxiaEngine.ray(eye,p))continue;best=c;near=along;
  }return best
 }
 function dismount(){
  if(climber){const p=MaxxiaEngine.position().feet;climber=null;throttle=0;note('Released scaffold.');return true}
  const c=carts.get(rider);if(!c){rider=null;return false}
  const a=position(c),d=A.DIRS[c.dir],candidates=[[-d[2],0,d[0]],[d[2],0,-d[0]],[-d[0],0,-d[2]]];
  for(const v of candidates){const p=[a[0]+v[0]*.86,a[1]+.04,a[2]+v[2]*.86],floor=MaxxiaEngine.support(p);if(floor===null||Math.abs(floor-a[1])>1.1)continue;p[1]=floor+.005;if(![...carts.values()].some(k=>k!==c&&A.cartActorContact(hull(k),p,.30,1.75))&&MaxxiaEngine.utRailPosition(p,true)){rider=null;throttle=0;syncVoxelPlayer();note('Dismounted minecart.');checkpoint();return true}}
  note('No clear place to dismount.');return true
 }
 function mount(c){if(!c||dist(position(c),MaxxiaEngine.position().feet)>3.4||!MaxxiaEngine.utRailPosition(feet(c),true))return false;rider=c.id;climber=null;throttle=0;reversing=false;syncVoxelPlayer();note('Minecart · W accelerate · S brake / reverse · E dismount');return true}
 function startClimb(r){const p=MaxxiaEngine.position().feet,base=[r.p[0]+.5,Math.max(r.p[1]+.02,Math.min(p[1],r.p[1]+.8)),r.p[2]+.5];if(dist(p,base)>2.7||!MaxxiaEngine.utRailPosition(base,true))return false;climber={x:r.p[0],z:r.p[2],y:base[1]};rider=null;throttle=0;syncVoxelPlayer();note('Scaffold · W climb · S descend · E release');return true}
 function interact(r=null){if(rider!==null||climber)return dismount();const c=aimedCart()||(track(r)&&cartAt(r.p));if(c){if((keys.has('ShiftLeft')||keys.has('ShiftRight'))&&MN.openCart(c))return true;if(!mount(c))note('Move closer or clear the track before boarding.');return true}
  if(r?.kind==='scaffold'){if(!startClimb(r))note('Approach the open centre of the scaffold.');return true}
  if(track(r)){note(A.DEVICES[r.kind].name+' · '+A.railLinks(network(),r).length+' connections · F3 set junction direction');return true}return false
 }
 function mine(){const c=aimedCart();if(!c)return false;if(rider===c.id){note('Dismount before recovering a cart.');return true}if(!MN.spillCart(c)){note('Unload the freight first.');return true}carts.delete(c.id);MN.refund(stockKey,1,position(c));revision++;checkpoint();cue('hit');note('Minecart recovered.');return true}
 function removeRail(p){
  if(climber&&climber.x===p[0]&&climber.z===p[2]&&Math.abs(climber.y-p[1])<1.1)climber=null;
  for(const c of carts.values())if(keyeq(c.p,p)||keyeq(c.next,p)){
   const other=keyeq(c.p,p)?c.next:c.p;if(rider===c.id){rider=null;throttle=0}
   if(other&&track(network().get(other))&&!keyeq(other,p)&&!cartAt(other,c)){c.p=other.slice();c.next=null;c.prev=null;c.t=0;c.speed=0}
   else{MN.spillCart(c);carts.delete(c.id);if(s)MN.refund(stockKey,1,position(c))}revision++;
  }
 }
 function choose(c,reverse=false){
  const r=network().get(c.p);if(!track(r))return false;let link=null;
  if(reverse){link=A.railLinks(network(),r).find(l=>keyeq(l.p,c.prev))||A.railLinks(network(),r).find(l=>l.d===A.opposite(c.dir))}
  else link=(!c.prev?A.railLinks(network(),r).find(l=>l.d===c.dir):null)||A.railNext(network(),r,c.prev,c.dir);
  if(!link)return false;c.next=link.p.slice();c.dir=link.d;c.t=0;return true
 }
 function advance(c,dt,actors){
  const r=network().get(c.p);if(!track(r)){removeRail(c.p);return false}
  const occupied=carts.get(rider)===c,command=occupied?throttle:0;
  if(command<0&&!reversing&&c.speed<.06){if(c.next){const old=c.p;c.p=c.next;c.next=old;c.prev=null;c.t=1-c.t;c.dir=A.opposite(c.dir);c.speed=.9;reversing=true}
   else if(choose(c,true)){c.speed=.9;reversing=true}}
  else if(command<0&&!reversing)c.speed=Math.max(0,c.speed-7*dt);
  else{
   const active=c.next&&c.t>=.5?network().get(c.next):r;
   if(active?.kind==='poweredRail')c.speed=Math.max(0,Math.min(7,c.speed+(active.value?3.4:-9)*dt));
   else c.speed=Math.max(0,c.speed-(.12+.035*c.speed)*dt);
   if(command>0||command<0&&reversing)c.speed=Math.min(5.5,c.speed+2.7*dt/Math.max(1,1+(globalThis.MaxxiaMining?.cargoMass(c.id)??0)/850));
   if(c.next)c.speed=Math.max(0,Math.min(7,c.speed+(c.p[1]-c.next[1])*1.4*dt));
  }
  if(c.next&&!A.railLinks(network(),network().get(c.p)).some(l=>keyeq(l.p,c.next))){c.next=null;c.t=0;c.speed=0;revision++;return false}
  if(c.speed<=.005){c.speed=0;return false}
  if(!c.next&&!choose(c)){c.speed=0;return false}
  const len=dist(c.p,c.next),before=position(c),oldHull=hull(c),t0=c.t,t=Math.min(1,t0+c.speed*dt/len);
  c.t=t;
  const at=position(c),ride=feet(c);
  const currentHull=hull(c);
  for(const other of nearby(at,2.1))if(other!==c){
   const h=hull(other),hit=A.cartContact(currentHull,h),old=A.cartContact(oldHull,h);
   if(!hit||old&&hit.depth<old.depth-1e-5)continue;
   c.t=t0;const imp=A.railImpulse({va:c.speed,vb:other.speed,ta:tangent(c),tb:tangent(other),ma:mass(c),mb:mass(other),normal:hit.normal});
   if(imp.impulse>0){setSpeed(c,imp.a);setSpeed(other,imp.b);contactStats.pairs++}
   else if(!old||hit.depth>old.depth+.00001)c.speed=0;
   return false
  }
  // Validate the candidate against native geometry BEFORE moving contacts.
  if(!MaxxiaEngine.utRailPosition(occupied?ride:at,false,occupied?(MaxxiaEngine.bodyBox()[1][1]-MaxxiaEngine.bodyBox()[0][1]):.66)){
   c.t=t0;c.speed=0;return false
  }
  // Include the current player once per candidate; the seated rider is part of
  // its own cart's mass, never a separate colliding body.
  const player=MaxxiaEngine.position().feet,box=MaxxiaEngine.bodyBox(),nearActors=actors.filter(a=>Math.hypot(a.x-at[0],a.z-at[2])<a.radius+1.25);
  if(rider===null&&!AH.mounted()&&Math.hypot(player[0]-at[0],player[2]-at[2])<1.6)nearActors.push({id:'player',x:player[0],y:player[1],z:player[2],radius:.30,height:box[1][1]-box[0][1]});
  for(const a of nearActors){const p=[a.x,a.y,a.z],hit=A.cartActorContact(currentHull,p,a.radius,a.height),old=A.cartActorContact(oldHull,p,a.radius,a.height);
   if(!hit||old&&hit.depth<old.depth-1e-5)continue;
   if(!pushActor(a,hit,c,dt)){c.t=t0;c.speed=0;return false}
  }
  if(occupied&&!MaxxiaEngine.utRailPosition(ride,true)){c.t=t0;c.speed=0;return false}
  if(occupied)syncVoxelPlayer();
  if(t>=1-1e-8){c.prev=c.p;c.p=c.next;c.next=null;c.t=0;if(!choose(c))c.speed=0}
  return dist(at,before)>1e-6
 }
 function tick(dt){
  if(!s||page!=='play'||s.loc!=='island'||!(dt>0))return;
  const step=Math.min(.10,dt);let moved=false;railIndexStart();try{
  const player=MaxxiaEngine.position().feet,list=nearby(player,96),actors=list.length||actorImpulses.size?actorList(player):[],count=Math.max(1,Math.ceil(step/.03)),sub=step/count;contacts.clear();
  // Legacy UT06 saves allowed .65m centre spacing. Gently separate any
  // initial overlapped resting carts along their rail axes, rather than
  // invalidating the old save or deleting a cart.
  const localOrder=new Map(list.map((c,i)=>[c.id,i]));for(let i=0;i<list.length;i++){const a=list[i];if(a.speed>.025)continue;for(const b of nearby(position(a),1.300000001)){if((localOrder.get(b.id)??-1)<=i||b.speed>.025||dist(position(a),position(b))>1.3)continue;const hit=A.cartContact(hull(a),hull(b));if(!hit||hit.depth<.012)continue;const av=-dot(tangent(a),hit.normal),bv=dot(tangent(b),hit.normal);if(Math.abs(av)>.18)setSpeed(a,av*.28);if(Math.abs(bv)>.18)setSpeed(b,bv*.28)}}
  for(let i=0;i<count;i++)for(const c of list){if(carts.has(c.id)){if(advance(c,sub,actors))moved=true;if(carts.has(c.id))railIndexPut(c)}}
  lastContacts=new Set(contacts);coastActors(actors,step);
  if(climber){const {x,z,y}=climber,target=y+throttle*step*2.1,at=[x+.5,target,z+.5],here=network().get([x,Math.floor(target),z]);
   if(throttle&&here?.kind==='scaffold'&&MaxxiaEngine.utRailPosition(at,true)){climber.y=target;syncVoxelPlayer()}else if(throttle>0&&network().get([x,Math.floor(y),z])?.kind==='scaffold'&&target>=Math.floor(y)+.96){
    const top=Math.floor(y)+1.02;for(const dir of A.DIRS.slice(0,4)){const p=[x+.5+dir[0],top,z+.5+dir[2]];if(MaxxiaEngine.structureRead([Math.floor(p[0]),Math.floor(top)-1,Math.floor(p[2])]).solid&&MaxxiaEngine.utRailPosition(p,true)){climber=null;syncVoxelPlayer();note('Scaffold landing.');break}}
   }
  }
  const now=new Set();for(const c of carts.values()){const a=c.next&&c.t>=.5?c.next:c.p,r=network().get(a);if(r?.kind==='detectorRail'){now.add(cell(a));network().sample(a,15)}}
  for(const k of detectors)if(!now.has(k))network().sample(k.split(',').map(Number),0);detectors=now;
  if(moved){revision++;dirty+=dt;if(dirty>5){dirty=0;checkpoint()}}
  }finally{railIndex=null;}
 }
 function control(f,jump){if(rider&&(!carts.has(rider)||dist(feet(carts.get(rider)),MaxxiaEngine.position().feet)>2)){rider=null;throttle=0}if(climber&&dist([climber.x+.5,climber.y,climber.z+.5],MaxxiaEngine.position().feet)>2){climber=null;throttle=0}if(!rider&&!climber)return false;if(jump){dismount();return rider!==null||!!climber}if(f>=0)reversing=false;throttle=Math.max(-1,Math.min(1,f));return true}
 function render(d){
  if(!s||s.loc!=='island'||!carts.size){d.geometry.remove('ut06carts');return}
  const p=MaxxiaEngine.position().feet;kRender(p,d)
 }
 function kRender(p,d){const k=revision+'|'+p.map(n=>Math.floor(n/16)).join(',');d.geometry.draw(d,'ut06carts',k,()=>{
  const v=[];for(const c of nearby(p,52)){const q=pose(c),shape=A.cartGeometry(q.p,q.yaw,q.pitch);for(const f of shape.faces){const shade=.72+.28*Math.max(0,f.normal[1])-.04*Math.max(0,f.normal[2]),col=f.color.map(n=>n*shade);for(let i=1;i<f.points.length-1;i++)for(const q of [f.points[0],f.points[i],f.points[i+1]])v.push(...q,...col,0,0)}}return new Float32Array(v)
 })}
 function demoFlag(v){if(v!==undefined)railLab=!!v;return railLab}
 return {pose,walk,contactStats:()=>({...contactStats}),save,stage,restore,reset,spawn,createAimed,interact,mine,removeRail,tick,control,render,demoFlag,position,nearby,aimedCart,mount,dismount,climb:startClimb,carts:()=>carts,rider:()=>rider,climber:()=>climber}
})();

globalThis.MaxxiaRailways=UT06;
