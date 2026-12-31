// EC01: deterministic habitat-owned slots, carrying capacity and replenishment.
// Pure planner, no eager actor allocation or global RNG. One 128m cell owns
// each slot; untouched distant cells are represented by their seed.
const EC=(()=>{
 const SIZE=128,MAX_ACTIVE=84,MAX_RECORDS=80000;
 const profiles={
  heartlands:[12,[3,8,8,11,6,2,17,18],[5,7,9]],
  mycoria:[12,[3,26,26,61,69,77,65,68],[9,5,59]],
  gloamweald:[12,[3,8,11,26,65,61,14,27],[5,21,7]],
  rustlands:[6,[3,19,14,23,24,6],[23,28,13]],
  ironspine:[6,[19,19,11,24,25,14],[9,29,5]],
  saurath:[12,[3,6,22,27,26,195,15],[21,15,13]],
  amber:[9,[3,19,26,61,75,6],[23,13,9]],
  sepulchral:[8,[3,18,26,14,65,8],[5,9,23]],
  pale:[6,[11,25,25,19,62,17],[5,30,29]],
  isles:[10,[17,17,16,27,195,6,70],[15,22,12]],
  violet:[8,[61,65,77,26,75,68,62],[9,21,59]],
  aether:[7,[24,26,70,19,62,61,77],[29,9,5]]
 };
 // EC03: rare regional encounter parties, with a separate dusk/night roster.
 const encounters={
  heartlands:[[206,209,85,97],[111,121,93]],
  mycoria:[[52,54,85,97],[112,113,39]],
  gloamweald:[[206,85,97,54],[111,93,122]],
  rustlands:[[209,231,33,97],[120,142,148]],
  ironspine:[[81,97,231,209],[145,116,144]],
  saurath:[[105,106,34,85],[112,115,113]],
  amber:[[33,34,36,97],[39,45,142]],
  sepulchral:[[206,115,121,116],[111,122,134]],
  pale:[[81,231,97,93],[145,132,135]],
  isles:[[233,212,209,105],[119,112,123]],
  violet:[[221,223,97,209],[153,143,134]],
  aether:[[231,209,221,81],[143,147,135]]
 };
 const hostile=new Set(Object.values(encounters).flat(2));
 const birds=new Set([17,18,24,26,70]),predators=new Set([2,5,7,9,10,12,13,15,21,22,23,28,29,30,59]),grazer=new Set([3,6,8,11,14,16,19,25,27,61,62,65,68,69,75,77,195]);
 const aquatic=new Set([186,187,189,190,191,192,197,203,204]);
 const wildlife=new Set(Object.values(profiles).flatMap(v=>[...v[1],...v[2]]));
 const hash=(...parts)=>{let h=2166136261;for(const c of parts.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return (h^(h>>>16))>>>0};
 const unit=(...a)=>hash(...a)/4294967296,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const tile=(x,z)=>[Math.floor(x/SIZE),Math.floor(z/SIZE)];
 const key=(x,z)=>x+','+z;
 const kind=n=>aquatic.has(n)?'aquatic':hostile.has(n)?'hostile':birds.has(n)?'bird':predators.has(n)?'predator':wildlife.has(n)?'grazer':null;
 const dry=q=>q&&Number.isFinite(q.height)&&q.height>1.15&&q.biome!=='Open water'&&q.biome!=='Lake basin'&&q.biome!=='River channel'&&(!Number.isFinite(q.water)||q.height>=q.water-.04);
 const night=hours=>{const h=((hours%24)+24)%24;return h<6||h>=18.5};
 const id=(seed,cx,cz,slot,n,group)=>['ec',seed,cx,cz,slot,n,group].join(':');
 function parse(k){if(typeof k!=='string'||!/^ec:\d+:-?\d+:-?\d+:\d+:\d+:\d+$/.test(k))return null;const [seed,cx,cz,slot,n,group]=k.split(':').slice(1).map(Number);if(![seed,cx,cz,slot,n,group].every(Number.isSafeInteger)||seed>4294967295||Math.abs(cx)>2**32||Math.abs(cz)>2**32||slot>23||(slot>=16&&slot<20)!==aquatic.has(n)||group>23||!kind(n)||(slot>=20)!==(kind(n)==='hostile')||id(seed,cx,cz,slot,n,group)!==k)return null;return {seed,cx,cz,slot,n,group,kind:kind(n),nocturnal:slot>=22,key:key(cx,cz)}}
 function plan(seed,cx,cz,info){
  const ox=cx*SIZE,oz=cz*SIZE,points=[[64,64],[24,24],[104,24],[24,104],[104,104]],raw=points.map(([x,z])=>info(ox+x,oz+z));
  const water=raw.map((v,i)=>({...v,i})).filter(v=>v.biomeId&&v.fluid===21&&v.water-v.height>=3);
  const land=raw.filter(dry),q=dry(raw[0])?raw[0]:land[0]??water[0];if(!q)return {cx,cz,capacity:0,threshold:0,hostileCapacity:0,slots:[],province:null};
  const province=profiles[q.province]?q.province:'heartlands',p=profiles[province],r=(...a)=>unit(seed,cx,cz,...a);
  const barren=/peak|cliff|glacial|canyon|barren|escarpment|ridge|dune/i.test(q.biome||'');
  const capacity=clamp(Math.round((p[0]+Math.floor(r('cap')*5))*(land.length/5)*(q.life??(barren?.62:1))),land.length?1:0,16),slots=[];
  let group=0;
  while(slots.length<capacity){
   const pred=group>0&&r('pred',group)<.19,basePool=pred?p[2]:p[1],adapt=q.habitat==='meadow'?basePool.filter(n=>grazer.has(n)||birds.has(n)):q.habitat==='wet'?basePool.filter(n=>birds.has(n)||[3,6,22,27,195,15].includes(n)):q.habitat==='rock'||q.habitat==='alpine'?basePool.filter(n=>[19,24,25,62,70,81,29,30,231].includes(n)):basePool,pool=adapt.length>=2?adapt:basePool,n=pool[Math.floor(r('species',group)*pool.length)],role=kind(n);
   const count=Math.min(capacity-slots.length,role==='predator'?(n===5||n===23||n===28?2:1):role==='bird'?2+Math.floor(r('flock',group)*2):2+Math.floor(r('herd',group)*3));
   const X=ox+15+r('x',group)*98,Z=oz+15+r('z',group)*98,rot=r('turn',group)*Math.PI*2;
   for(let j=0;j<count;j++){const slot=slots.length,angle=rot+j*2.39996,d=j?2.3+1.15*j:0;
    slots.push({id:id(seed,cx,cz,slot,n,group),seed,cx,cz,slot,n,group,kind:role,x:clamp(X+Math.cos(angle)*d,ox+3,ox+125),z:clamp(Z+Math.sin(angle)*d,oz+3,oz+125),nocturnal:false})}
   group++;
  }
  // Dedicated aquatic slots are disjoint from land/hostile slots. A wet tile
  // has at most four real swimmers, replenished by the existing ledger.
  if(water.length){const n=Math.min(4,water.length+1),salt=water[0].water<=1.01,pool=(water[0].oceanFish??(salt?[189,190,192,197,203,204]:[186,187,189])).filter(n=>aquatic.has(n));for(let j=0;j<n;j++){
   const a=water[j%water.length],pos=points[a.i],species=pool[Math.floor(r('fish',j)*pool.length)],slot=16+j,group=16;
   slots.push({id:id(seed,cx,cz,slot,species,group),seed,cx,cz,slot,n:species,group,kind:'aquatic',x:ox+pos[0]+r('fishx',j)*4-2,z:oz+pos[1]+r('fishz',j)*4-2,nocturnal:false})
  }}
  let hostileCapacity=0;
  for(const dark of [false,true]){
   const chance=dark?.30:.39;if(r('encounter',dark)>chance*(land.length/5))continue;
   const pool=encounters[province][dark?1:0],n=pool[Math.floor(r('foe',dark)*pool.length)],count=1+Number(r('party',dark)<.44),start=dark?22:20;
   const X=ox+12+r('ambushX',dark)*104,Z=oz+12+r('ambushZ',dark)*104,theta=r('ambushYaw',dark)*Math.PI*2;
   for(let j=0;j<count;j++){const slot=start+j,group=start;
    slots.push({id:id(seed,cx,cz,slot,n,group),seed,cx,cz,slot,n,group,kind:'hostile',x:clamp(X+Math.cos(theta)*j*3.6,ox+3,ox+125),z:clamp(Z+Math.sin(theta)*j*3.6,oz+3,oz+125),nocturnal:dark});hostileCapacity++;
   }
  }
  return {cx,cz,capacity,threshold:Math.ceil(capacity*.78),hostileCapacity,slots,province,biome:q.biome};
 }
 function candidate(slot,attempt=0){const a=unit(slot.id,attempt,'angle')*Math.PI*2,r=attempt?2+unit(slot.id,attempt,'distance')*9:0;return [clamp(slot.x+Math.cos(a)*r,slot.cx*SIZE+2,slot.cx*SIZE+126),clamp(slot.z+Math.sin(a)*r,slot.cz*SIZE+2,slot.cz*SIZE+126)]}
 const delay=role=>role==='hostile'?720:role==='predator'||role==='aquatic'?420:240;
 function mayRefill(role,alive,cap,now,death){if(!cap||alive>=cap||now<death+delay(role))return false;return alive<Math.ceil(cap*.78)||now>=death+2*delay(role)}
 function outsideView(p,eye,yaw,ray){const dx=p[0]-eye[0],dz=p[2]-eye[2],d=Math.hypot(dx,dz);if(d<17||d>112)return false;if(d>43)return true;const forward=(dx*Math.cos(yaw)+dz*Math.sin(yaw))/d;if(forward<-.15)return true;return !ray(eye,[p[0],p[1]+.6,p[2]])}
 // EC02. Species roles share a deterministic, local flock/herd behavior.
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),toward=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
 function sameGroup(a,b){return a.ec&&b.ec&&a.ec.key===b.ec.key&&a.ec.group===b.ec.group}
 function behavior(a,others,player,threat,now){
  const role=a.ec.kind,home={x:a.X,z:a.Z},members=others.filter(b=>b!==a&&b.hp&&sameGroup(a,b)),isPrey=b=>b.ec&&['grazer','bird'].includes(b.ec.kind);
  if(role==='grazer'||role==='bird'){
   const predator=others.filter(b=>b!==a&&b.hp&&b.ec?.kind==='predator'&&distance(a,b)<8).sort((x,y)=>distance(a,x)-distance(a,y))[0];
   const alarm=members.find(b=>b.ecFearUntil>now&&distance(a,b)<12);
   if(threat||predator||alarm||a.angry>now){a.ecFearUntil=now+2.2;const danger=threat||a.angry>now?player:predator??(alarm?.ecThreat??player);a.ecThreat={x:danger.x,z:danger.z};return {dir:toward(a,danger)+Math.PI,speed:a.speed*.90,state:'flee'}}
   if(a.ecFearUntil>now&&a.ecThreat)return {dir:toward(a,a.ecThreat)+Math.PI,speed:a.speed*.76,state:'flee'}
  }
  if(role==='predator'&&now>=(a.ecFedUntil??0)){
   const prey=others.filter(b=>b!==a&&b.hp&&isPrey(b)&&b.ec.kind!=='bird'&&distance(a,b)<12).sort((x,y)=>distance(a,x)-distance(a,y))[0];
   if(prey&&distance(a,home)<a.leash-3)return {dir:toward(a,prey),speed:a.speed*.83,state:'hunt',prey}
  }
  const leader=members.filter(b=>b.ec.slot<a.ec.slot).sort((x,y)=>x.ec.slot-y.ec.slot)[0];
  if(distance(a,home)>a.leash*.65)return {dir:toward(a,home),speed:Math.min(1.55,a.speed),state:'return'};
  if(leader&&distance(a,leader)>4.5&&distance(a,leader)<16)return {dir:toward(a,leader),speed:Math.min(a.speed*.6,1.5),state:'cohere'};
  const epoch=Math.floor(now/7),u=unit(a.id,epoch,'wander'),v=unit(a.id,epoch,'heading');
  if(role!=='bird'&&role!=='aquatic'&&u<.42)return {dir:a.yaw,speed:0,state:role==='grazer'?'graze':'rest'};
  return {dir:v*Math.PI*2,speed:Math.min(role==='bird'?2.2:.83,a.speed*.45),state:role==='bird'?'flock':role==='hostile'?'patrol':'wander'};
 }
 return {SIZE,MAX_ACTIVE,MAX_RECORDS,profiles,encounters,hostile,wildlife,aquatic,birds,predators,grazer,hash,unit,tile,key,kind,dry,night,id,parse,plan,candidate,delay,mayRefill,outsideView,behavior,sameGroup};
})();globalThis.MaxxiaEcology=EC;
