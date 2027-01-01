// CB01–13: live combat, social and loot extension. World state stays with its save.
const CB=(()=>{
'use strict';
const N=CBNav,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),hash=k=>MaxxiaBestiaryCore.hash32(String(k)),roll=(id,k)=>hash(id+'|'+k)/4294967296;
const pos=a=>[a.x,a.y,a.z],eye=a=>[a.x,a.y+a.h*.72,a.z],life=a=>a.id+'|'+(a.cycle??0),tpl=a=>MB01.catalogue.byId[a.k],clock=()=>globalThis.MaxxiaSolarClock?.time(s)??s?.hours??0;
const human=a=>tpl(a)?.family==='humanoid professions',intelligent=a=>human(a)||tpl(a)?.family==='intelligent monstrous species'||['caster','leader','ranged','guard'].includes(tpl(a)?.role);
const player=()=>({id:'player',p:MaxxiaEngine.position().feet,eye:MaxxiaEngine.position().eye,h:1.72,radius:.30});
let stockPool=null;let owner=null,brains=new Map(),shots=[],budget=0,pathDeadline=0,geometryRev='',now=0,lastCleanup=0,metrics={};
const count=k=>metrics[k]=(metrics[k]??0)+1;
function state(w=s){return w.advancement.cb??={version:1,people:{},terrain:[],unique:{},maps:{}}}
function validate(w){
 const q=w.advancement?.cb;if(q===undefined)return true;
 const check=x=>{if(!x)throw Error('Invalid Living Bestiary save')};
 check(q&&q.version===1&&q.people&&q.unique&&q.maps&&Array.isArray(q.terrain)&&q.terrain.length<=192&&Object.keys(q.people).length<=16000&&Object.keys(q.unique).length<=300&&Object.keys(q.maps).length<=2048);
 for(const [id,r] of Object.entries(q.people)){check(id.length<=200&&r&&Number.isFinite(r.disposition)&&r.disposition>=0&&r.disposition<=100&&Number.isFinite(r.mana)&&r.mana>=0&&r.mana<=100&&Number.isInteger(r.potions)&&r.potions>=0&&r.potions<=4&&Number.isInteger(r.arrows)&&r.arrows>=0&&r.arrows<=32&&Number.isFinite(r.purse)&&r.purse>=0&&r.purse<=100000&&Array.isArray(r.stock)&&r.stock.length<=32&&r.stock.every(x=>Array.isArray(x)&&[2,3].includes(x.length)&&CAT.templates[x[0]]&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<=64&&(!x[2]||Object.keys(x[2]).every(k=>['materialId','variantId','currentCondition','maxCondition','identified','charges','metadata','stolen'].includes(k))))&&typeof r.surrender==='boolean'&&Number.isFinite(r.bribe)&&r.bribe>=0&&r.bribe<=10);}
 for(const r of q.terrain)check(Array.isArray(r)&&r.length===6&&r.every(Number.isFinite)&&r.slice(0,5).every(Number.isSafeInteger)&&r.slice(0,3).every(n=>Math.abs(n)<2**40)&&r[5]>=0);
 for(const [k,v] of Object.entries(q.unique))check(/^CB\d{3}$/.test(k)&&v===true);
 for(const [k,v] of Object.entries(q.maps))check(typeof k==='string'&&k.length<=200&&typeof v==='string'&&v.length<=160);
 return true;
}
const styles=['Bold','Calculating','Cautious','Mercenary','Honorable','Vengeful','Curious','Opportunist','Devout','Talkative','Patient','Defiant'];
const traits={
 'Bold':[.20,.86], 'Calculating':[.36,.80], 'Cautious':[.56,.65], 'Mercenary':[.39,.63], 'Honorable':[.27,.89], 'Vengeful':[.16,.95], 'Curious':[.35,.68], 'Opportunist':[.43,.7], 'Devout':[.24,.88], 'Talkative':[.42,.62], 'Patient':[.46,.78], 'Defiant':[.14,.94]
};
const effect={
 infect:'III.027',bleed:'III.023',burst:'III.015',venom:'III.027',grapple:'III.045',paralyze:'III.045',web:'III.007',drain:'III.086',corrode:'III.037',firebolt:'III.014',root:'III.045',gaze:'III.045',illusion:'III.039',frostbolt:'III.016',sleep:'III.045',shockbolt:'III.015',breath_fire:'III.014',breath_frost:'III.016',cloud:'III.027',tailshot:'III.027',beam:'III.015',silence:'III.046',banish:'III.057',vampire:'III.086',roar:'III.053',rally:'III.055',ward:'III.003',heal:'III.075'
};
const profileCache=new Map();
function profile(a){
 const t=tpl(a);if(!t)return null;const racial=human(a)?RH.npcRace(a):null,cacheKey=t.id+(racial?':'+racial.id+':'+MaxxiaAncestry.hash(a.id+'|heritage')%MaxxiaAncestry.heritage.length:'');if(profileCache.has(cacheKey))return profileCache.get(cacheKey);
 const name=t.name.toLowerCase(),keys=t.abilityKeys||[],hi=human(a),smart=intelligent(a),caster=t.role==='caster'||keys.some(k=>['firebolt','frostbolt','shockbolt','beam','heal','summon','silence'].includes(k)),ranged=t.role==='ranged'||keys.some(k=>['bow','sling','throw','tailshot'].includes(k)),projectile=keys.some(k=>['bow','sling','throw'].includes(k))||hi&&t.role==='ranged', climbing=/webspin|widow|broodmother|centipede|crawler|mantis|roof runner|kobold scout/.test(name),burrow=keys.includes('burrow')||/dustbone serpent|burrower|rift termite|stonebreaker/.test(name),golem=/golem|automaton|demolition|breaker|siege frame/.test(name),jump=keys.includes('pounce')||keys.includes('charge')||/frog|werewolf|roof runner|cat|lynx|panther|beetle/.test(name),spectral=t.locomotion==='spectral';
 const list=keys.filter(k=>effect[k]&&MagicCore.effects[effect[k]]&&MagicCore.effects[effect[k]].op!=='adapter');
 const p={id:t.id,role:t.role,mode:t.locomotion,human:hi,smart,caster,ranged,projectile,climbing,burrow,golem,jump,spectral,fly:t.locomotion==='flight'||spectral,swim:['amphibious','water-only'].includes(t.locomotion),spellKeys:list,abilities:keys,level:t.stats.level,magicka:clamp(Math.max(0,t.stats.magicka??0)+(caster?7:0),0,100),flee:smart||keys.includes('flee'),reach:clamp(t.stats.reachM??1.4,.75,3.4),element:/cinder|ember|fire|ash|furnace/.test(name)?'III.014':/frost|rime|winter|pale|ice/.test(name)?'III.016':'III.015',
  terrain:/eclipse|lantern eater/.test(name)?'dark':/tide|drown|water|kelpie|fathom|mire|brine|silt/.test(name)?'water':/fire|ember|cinder|furnace|molten/.test(name)?'lava':burrow||golem?'dig':spectral?'phase':caster&&smart?'wall':null,personality:styles[hash(t.id)%styles.length]};
 if(racial){const tr=racial.traits,b=MaxxiaAncestry.body(racial);p.climbing||=!!tr.climb;p.burrow||=!!tr.dig;p.fly||=!!tr.flight;p.swim||=!!tr.water;if(tr.water)p.mode='amphibious';if(tr.flight)p.mode='flight';p.reach=Math.max(.65,Math.min(3.6,p.reach*b.height/1.75));p.race=racial.id;p.heritage=MaxxiaAncestry.heritage[MaxxiaAncestry.hash(a.id+'|heritage')%MaxxiaAncestry.heritage.length].id;}if(profileCache.size>=2048)profileCache.delete(profileCache.keys().next().value);profileCache.set(cacheKey,p);return p;
}
function personality(a){return styles[hash(a.id+'|personality')%styles.length]}
function person(a,create=true){
 if(a.summoned){if(!a.cbPerson&&create)a.cbPerson={disposition:0,mana:profile(a).magicka,potions:0,arrows:0,purse:0,stock:[],surrender:false,bribe:0};return a.cbPerson??null}
 const q=state(),k=life(a);if(q.people[k]||!create)return q.people[k]??null;
 if(Object.keys(q.people).length>=16000)return null;
 const p=profile(a),t=tpl(a),v=personality(a),neutral=t?.disposition!=='hostile'&&!a.power;
 // Stable possessions: stock, supplies and purse are not rerolled by combat or dialogue.
 const stock=[];const add=(id,n)=>{if(CAT.templates[id]&&!CAT.templates[id].boundQuestId&&id!=='MX-D-tonic'&&id!=='MX-I131'&&n>0&&!stock.some(x=>x[0]===id)&&stock.length<32)stock.push([id,Math.min(64,Math.floor(n))])};
 if(p.smart){for(const [id,n] of a.loot??[])add(id,n);const ids=stockPool??=(Object.values(CAT.templates).filter(x=>x.availability==='active'&&!x.boundQuestId&&!x.tags?.includes('fieldStock')&&x.family==='misc'&&x.baseValue>=3&&x.baseValue<=90&&!x.transport&&!x.utility&&!x.furniture&&x.stackPolicy==='individual'));if(ids.length){const n=hash(k+'|stock');add(ids[n%ids.length].id,1)}}
 if(p.human&&p.projectile&&['rustlands','aether'].includes(MaxxiaEngine.imperialInfo?.(a.X??a.x,a.Z??a.z)?.province)&&hash(k+'|ar06')%3!==0){const pool=MaxxiaArcadeArsenal.roster.filter(row=>row.hands===2&&CAT.templates[row.id]?.weapon&&(MaxxiaEngine.imperialInfo?.(a.X??a.x,a.Z??a.z)?.province==='aether'?CAT.templates[row.id].weapon.skillFamily==='Energy Weapons':CAT.templates[row.id].weapon.skillFamily==='Guns'));if(pool.length){const id=pool[hash(k+'|weapon')%pool.length].id;add(id,1);add(CAT.templates[id].weapon.ammoId,12+hash(k+'|charge')%12)}}
 if(p.human){const candidate=p.caster?['MX-P04','MX-P12','MX-P18']:p.projectile?['MX-P11','MX-P18','MX-IT06-09-0']:['MX-P01','MX-P11','MX-IT06-03-0'];add(candidate[hash(k+'|supplies')%candidate.length],1);if(p.caster&&hash(k+'|scroll')%3===0)add('MX-IT06-21-0',1)}
 const potions=clamp((p.human?1+hash(k+'|potion')%3:p.smart&&p.caster?1:0)+(a.loot??[]).filter(x=>x[0]==='MX-D-tonic').reduce((n,x)=>n+x[1],0),0,4),arrows=clamp((p.projectile&&p.smart?8+hash(k+'|ammo')%17:0)+(a.loot??[]).filter(x=>x[0]==='MX-I131').reduce((n,x)=>n+x[1],0),0,32);
 const r={disposition:clamp((neutral?48:20)+hash(k+'|disp')%23+(['Honorable','Talkative','Curious'].includes(v)?5:0),0,100),mana:p.magicka,potions,arrows,purse:Math.max(0,Math.floor(a.gold??0))+(p.smart?3+hash(k+'|cash')%14:0),stock,surrender:false,bribe:0};
 q.people[k]=r;return r;
}
function arcadeStock(a,r=person(a,false)){const w=r?.stock.find(q=>q[1]>0&&MaxxiaArcadeArsenal.profile(q[0]));if(!w)return null;const d=MaxxiaArcadeArsenal.profile(w[0]),ammo=r.stock.find(q=>q[0]===CAT.templates[w[0]]?.weapon?.ammoId);return {d,w,ammo,ready:!!ammo?.[1]}}
function hasRanged(a,r=person(a,false)){return !!(arcadeStock(a,r)?.ready||r?.arrows>0)}
function brain(a){let b=brains.get(life(a));if(!b||b.actor!==a){b={actor:a,key:life(a),id:a.id,route:[],job:null,rev:geometryRev,learned:null,lastSeen:0,until:0,next:0,lastMove:0,blocked:0,nextSpecial:0,nextTerrain:0,nextJump:0,nextDoor:0,mode:'idle',morale:100,cast:null,air:null,cover:null,regain:0,acted:0};brains.set(b.key,b)}return b}
function begin(t,dt,local,wound){
 if(owner!==s){owner=s;brains.clear();shots=[];lastCleanup=0;metrics={};geometryRev=''}
 now=t;budget=6;pathDeadline=performance.now()+3.2;geometryRev=MaxxiaEngine.navigationRevision?.()??'';
 // bounded transient state; never serialize a route or unfinished attack
 if(brains.size>800){const keep=new Set(local.map(life));for(const [k] of brains)if(!keep.has(k))brains.delete(k)}
 if(now-lastCleanup>.5){lastCleanup=now;cleanup(local)}
 tickShots(dt,local,wound)
}
function legal(a,p,{companion=false,air=false}={}){
 if(!N.valid(p))return false;
 if(!companion){if(!a.underworld&&Math.abs(p[0]-2055)<68&&Math.abs(p[2]-1200)<44)return false;if(N.flat(p,[a.X,a.Y,a.Z])>(a.leash??30)-.02)return false;
  if(a.bounds&&(p[0]<a.bounds[0]+.04||p[0]>=a.bounds[3]-.04||p[1]<a.bounds[1]||p[1]+a.h>=a.bounds[4]||p[2]<a.bounds[2]+.04||p[2]>=a.bounds[5]-.04))return false}
 const id=MaxxiaEngine.mxRead(p.map(Math.floor)),f=MX.fluid(id);return f!==6810&&f!==66020&&(air||profile(a)?.swim||!f)
}
function body(a,mode='ground'){return {radius:clamp(a.radius??.34,.13,2.5),height:clamp(a.h??1.65,.25,7.9),mode}}
function isWet(p,a){return MaxxiaAgriculture.waterId(MaxxiaEngine.mxRead(p.map(Math.floor)))&&MaxxiaAgriculture.waterId(MaxxiaEngine.mxRead([Math.floor(p[0]),Math.floor(p[1]+Math.min(.8,(a.h??1)*.55)),Math.floor(p[2])]))}
function edge(a,from,to,flight=false,companion=false){
 if(!legal(a,to,{companion,air:flight}))return null;
 const p=profile(a),E=MaxxiaEngine;
 if(flight||p.mode==='water-only'||p.mode==='amphibious'&&isWet(to,a)){
  if(p.mode==='water-only'&&!isWet(to,a))return null;
  if(!E.navigationSegment(from,to,body(a,'flight')))return null;return to.slice()
 }
 const q=E.groundRoute(from,to,body(a));
 return q&&legal(a,q,{companion})?q:null
}
function clearSegment(a,p,q){return MaxxiaEngine.navigationSegment(p,q,body(a,'flight'))}
function occupied(a,q,local){const r=a.radius??.34;return local.some(x=>x!==a&&x.hp&&Math.abs(x.y-q[1])<Math.min(x.h,a.h)*.8&&N.flat(pos(x),q)<Math.min(r+(x.radius??.34)+.07,N.flat(pos(a),pos(x))-.015))||N.flat(q,player().p)<Math.min(.53+r,N.flat(pos(a),player().p)-.015)&&Math.abs(q[1]-player().p[1])<1.4}
function setPos(a,q,dt,local,air=false,companion=false){
 if(!legal(a,q,{companion,air})||occupied(a,q,local))return false;
 const old=pos(a);
 a.renderFrom=old;a.renderAt=now;a.renderDuration=clamp(dt,.035,.24);a.walkSpeed=N.flat(old,q)/Math.max(dt,.001);a.walkAt=now;
 if(N.flat(old,q)>.005)a.yaw=Math.atan2(q[2]-old[2],q[0]-old[0]);[a.x,a.y,a.z]=q;
 return true
}
function door(a,b,goal){if(!profile(a).smart||now<b.nextDoor)return false;b.nextDoor=now+1.5;
 const net=UT.network(),p=pos(a),rows=net.nearby(p,1.65).filter(r=>r.kind==='wooddoor'&&!r.value&&!r.toggle&&['manual','either'].includes(r.control));
 for(const r of rows){const q=r.p.map(n=>n+.5);if(N.flat(q,goal)>N.flat(p,goal)+.7)continue;
  if(net.use(r.p)){count('doors');b.job=null;b.route=[];b.mode='opening door';return true}}
 return false
}
function floor(a,q,drop=3,companion=false){
 const f=MaxxiaEngine.floorSurface?.(q,drop);if(!f?.support||f.objectId&&f.entityId)return null;const out=[q[0],f.position[1],q[2]];
 return legal(a,out,{companion})&&MaxxiaEngine.navigationSegment(out,out,body(a))?out:null
}
function launchJump(a,b,goal,local,magic=false,companion=false){
 const p=pos(a),d=N.flat(p,goal);if(d<.3)return false;
 const max=magic?5.8:profile(a).jump?3.2:1.6,span=Math.min(max,d),u=[(goal[0]-p[0])/d,0,(goal[2]-p[2])/d],rise=magic?3.3:profile(a).jump?1.55:1.0;
 for(const k of [1,.72,.48]){
  const q=[p[0]+u[0]*span*k,p[1]+rise,p[2]+u[2]*span*k],end=floor(a,q,rise+2.5,companion);if(!end||end[1]<p[1]-2.2||end[1]>p[1]+rise-.12||occupied(a,end,local))continue;
  const points=N.arc(p,end,Math.max(.65,rise*.65),(x,y)=>legal(a,y,{air:true,companion})&&clearSegment(a,x,y));if(!points)continue;
  b.air={points,i:0,carry:0,rate:Math.max(8,points.length/(magic?.95:.72)),kind:magic?'jump spell':'leap'};b.route=[];b.job=null;b.mode=b.air.kind;count(magic?'magicJumps':'jumps');return true
 }
 return false
}
function advanceJump(a,b,dt,local,companion=false){
 const flight=b.air;if(!flight)return false;flight.carry+=dt*flight.rate;let n=Math.min(4,Math.floor(flight.carry));flight.carry-=n;
 while(n--&&flight.i<flight.points.length){
  const p=flight.points[flight.i++];if(!clearSegment(a,pos(a),p)||!setPos(a,p,dt,local,true,companion)){b.air=null;b.falling=true;return true}
 }
 if(flight.i>=flight.points.length){b.air=null;b.falling=true}
 return true
}
function fall(a,b,dt,local,companion=false){
 const p=pos(a);if(MaxxiaEngine.navigationSegment(p,p,body(a))){b.falling=false;return false}
 b.falling=true;const q=p.slice();q[1]-=Math.min(.65,dt*5);
 const f=floor(a,[p[0],p[1]+.02,p[2]],Math.min(.71,dt*5+.1),companion);
 if(f&&f[1]<=p[1]+.01&&clearSegment(a,p,f)){setPos(a,f,dt,local,true,companion);b.falling=false;return true}
 if(clearSegment(a,p,q))setPos(a,q,dt,local,true,companion);
 return true
}
function climb(a,b,goal,dt,local,companion=false){
 const p=pos(a),E=MaxxiaEngine;let surface=false;const r=(a.radius??.34)+.30;
 const block=q=>E.structureRead(q.map(Math.floor))?.solid;
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(block([p[0]+dx*r,p[1]+Math.min(.65,a.h*.5),p[2]+dz*r]))surface=true;
 const scaffold=profile(a).smart&&(UT.network().nearby(p,1.15,'scaffold').length>0||E.actorLadder?.(p));
 if(!(surface&&profile(a).climbing||scaffold))return false;
 if(goal[1]<=p[1]+.45&&b.blocked<4)return false;
 const q=[p[0],p[1]+Math.min(1.8*dt,Math.max(.25,goal[1]-p[1])),p[2]];
 if(!clearSegment(a,p,q)||!setPos(a,q,dt,local,true,companion))return false;
 b.mode='climb';b.clingUntil=now+.5;count('climbSteps');return true
}
function move(a,b,goal,speed,dt,local,companion=false){
 if(!N.valid(goal))return false;
 const p=profile(a),from=pos(a),E=MaxxiaEngine;
 if(b.rev!==geometryRev){b.rev=geometryRev;/* Every traversed edge is re-certified below. A failed edge invalidates the route; far edits do not starve ongoing searches. */}
 if(advanceJump(a,b,dt,local,companion))return true;
 const magicLev=Pact.val(a.id,'levitate')>0,flight=p.fly||p.mode==='water-only'||magicLev||p.mode==='amphibious'&&isWet(from,a);
 if(!flight&&(b.falling||b.wasLev)&&fall(a,b,dt,local,companion))return true;b.wasLev=magicLev;
 if(!flight&&climb(a,b,goal,dt,local,companion))return true;
 if(!flight&&b.clingUntil&&b.clingUntil>now-.3&&!MaxxiaEngine.navigationSegment(from,from,body(a))){
  const d=N.flat(from,goal),v=d?[Math.cos(Math.atan2(goal[2]-from[2],goal[0]-from[0])),0,Math.sin(Math.atan2(goal[2]-from[2],goal[0]-from[0]))]:[1,0,0],at=[from[0]+v[0]*.9,from[1]+.6,from[2]+v[2]*.9],land=floor(a,at,1.4,companion);
  if(land&&clearSegment(a,from,land)&&setPos(a,land,dt,local,true,companion)){b.clingUntil=0;b.mode='climb exit';return true}
  b.clingUntil=0;b.falling=true;return fall(a,b,dt,local,companion)
 }
 let desired=goal.slice();if(p.fly&&goal[1]-from[1]<3)desired[1]+=p.spectral?.7:p.ranged?2.2:.7;
 const d=N.dist(from,desired);if(d<.15)return false;
 speed*=AL05.move(a.id)*(1+clamp(Pact.val(a.id,'fortify-attribute/Speed')/100,0,.5));const pace=Math.min(.46,Math.max(.04,speed*dt));
 // In flight use all three axes; on land step on actual shaped floors.
 const aim=q=>{const n=flight?N.dist(from,q):N.flat(from,q);if(n<.015)return null;const to=N.between(from,q,Math.min(1,pace/n));if(!flight)to[1]=from[1];return edge(a,from,to,flight,companion)};
 if(b.route.length&&N.dist(b.pathGoal??desired,desired)>3.5){b.route=[];b.job=null}
 while(b.route.length&&N.dist(from,b.route[0])<.22)b.route.shift();
 let q=b.route.length?aim(b.route[0]):b.job?null:aim(desired);
 if(q&&setPos(a,q,dt,local,flight,companion)){b.blocked=0;b.lastMove=now;return true}
 if(b.route.length){b.route=[];b.job=null}
 b.blocked++;
 if(door(a,b,desired))return true;
 if(!flight&&now>=b.nextJump&&b.blocked>=3){b.nextJump=now+2.8;if((p.jump||p.smart||Pact.val(a.id,'jump')>0)&&launchJump(a,b,desired,local,Pact.val(a.id,'jump')>0,companion))return true}
 if(!b.job&&now>=(b.retry??0)){
  let dest=desired;const len=N.dist(from,dest);if(len>14)dest=N.between(from,dest,14/len);
  b.pathGoal=desired.slice();b.job=new N.Search(from,dest,(x,y)=>edge(a,x,y,flight,companion),{step:flight?.9:.8,flight,radius:16,limit:150,tolerance:flight?.9:1.2});count('searches')
 }
 if(b.job&&budget>0&&(performance.now()<pathDeadline||budget===6)){const n=Math.min(2,budget);budget-=n;const result=b.job.advance(n);if(result!=='pending'){const job=b.job;b.job=null;b.route=job.path;if(result!=='unreachable')count(result==='found'?'routes':'partialRoutes');else count('unreachable');b.retry=now+(result==='unreachable'?1.8:.38)}}
 if(!flight&&b.blocked>6&&now>b.nextTerrain&&(p.burrow||p.golem||p.caster)&&!companion){if(terrain(a,b,p.burrow||p.golem?'dig':'phase',desired,local))return true}
 if(p.spectral&&b.blocked>6&&now>b.nextTerrain&&!companion&&terrain(a,b,'phase',desired,local))return true
 // Cheap local avoidance while the search runs. Do not reset or cancel the job every frame.
 if(!b.job&&!b.route.length){const ang=Math.atan2(desired[2]-from[2],desired[0]-from[0]);for(const k of [.85,-.85,1.55,-1.55]){const t=[from[0]+Math.cos(ang+k)*pace,from[1],from[2]+Math.sin(ang+k)*pace],r=edge(a,from,t,flight,companion);if(r&&setPos(a,r,dt,local,flight,companion)){b.mode='detour';return true}}}
 return false
}
function reserve(a){return person(a)?.mana??0}
function adjustResource(a,n){const r=person(a);if(!r)return 0;const before=r.mana;r.mana=clamp(before+n,0,profile(a).magicka);return r.mana-before}
function terrain(a,b,kind,goal,local){
 const E=MaxxiaEngine,p=pos(a),r=person(a),prof=profile(a),q=state(),spell={wall:'MX.raise-wall',water:'MX.create-water',lava:'MX.create-lava',dig:'MX.dig',phase:'MX.phase-passage',dark:'MX.suppress-flame'}[kind];
 if(!spell||!MagicCore.effects[spell]||!iwActive()||a.quest||a.summoned||q.terrain.length>176||now<b.nextTerrain||E.structureBusy())return false;
 b.nextTerrain=now+8+roll(life(a),'terrain')*7;
 if(kind==='dark'){if(E.iw08Parcel?.(a.x,a.z))return false;const light=UT.network().nearby(p,6).find(v=>['lantern','walltorch','candle','campfire'].includes(v.kind)&&v.value&&v.toggle);if(!light||!UT.network().use(light.p))return false;b.nextTerrain=now+7;count('extinguished');Stage03.hostile({def:MagicCore.effects['MX.suppress-flame']},eye(a));return true}
 const natural=kind==='dig'||kind==='phase';
 if(natural&&!(prof.burrow||prof.golem||prof.spectral||prof.caster))return false;
 const cost=natural&&(prof.burrow||prof.golem)?0:kind==='lava'?8:5;if((r?.mana??0)<cost)return false;
 const dx=goal[0]-p[0],dz=goal[2]-p[2],d=Math.hypot(dx,dz);if(d<.35)return false;
 const dir=Math.abs(dx)>Math.abs(dz)?[Math.sign(dx),0,0]:[0,0,Math.sign(dz)],side=[-dir[2],0,dir[0]],base=[Math.floor(p[0]+dir[0]*1.2),Math.floor(p[1]),Math.floor(p[2]+dir[2]*1.2)];
 const entries=[],put=(v,id,replace=false)=>{
  const old=E.mxRead(v);if(!E.utContains(v)||MaxxiaAetherstone.markerInfo(old)||old===6823||old===id||q.terrain.some(x=>x.slice(0,3).every((n,i)=>n===v[i])))return false;
  if(replace){if(!old||MX.fluid(old)||![1,2,3,4,5,6,7,8,10,11,12,15,16,19,24,6820,6821,6824].includes(old)||!Matter.editable(old)||E.structureRead(v)?.utility)return false;
   // Never excavate player-built, municipal, quest or utility block edits. Native
   // compact dungeon walls may admit a short temporary phase, not a permanent breach.
   if(!a.underworld&&!a.dark&&!a.ec&&!a.wilderness&&a.poi)return false;
   if(E.mxOriginalAt&&E.mxOriginalAt(v)!==old)return false
  }else{
   if(old||Matter.blocked(v,id,local.map(b=>({x:b.x,y:b.y,z:b.z,height:b.h,radius:b.radius??.34})).concat([{x:s.x,y:player().p[1],z:s.y,height:1.72,radius:.3}])))return false;
   if(MX.fluid(id)){for(const off of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,-1,0]])if(MX.fluid(E.mxRead(v.map((n,i)=>n+off[i]))))return false}
  }
  entries.push({v,id,old});return true
 };
 if(kind==='wall'){if(d<3.4||d>15)return false;for(let y=0;y<2;y++)for(let x=-1;x<=1;x++)put(base.map((n,i)=>n+side[i]*x+(i===1?y:0)),6820)}
 else if(kind==='water'||kind==='lava'){
  if(d<3.6||d>11)return false;const at=p.map((n,i)=>Math.floor(n+(i===0?dx/d: i===2?dz/d:0)*Math.min(3.4,d*.55)));
  at[1]=Math.floor(p[1]);if(!E.structureRead([at[0],at[1]-1,at[2]])?.solid)return false;
  // Do not allow summoned fluids in inhabited districts, heritage settlements or farms.
  const parcel=E.iw08Parcel?.(at[0],at[2]);if(parcel||E.imperialHeritage?.(at[0],at[2]))return false;
  put(at,kind==='water'?6800:6810)
 }else if(kind==='dig'||kind==='phase'){
  const h=Math.min(3,Math.ceil(a.h));for(let y=0;y<h;y++)put([base[0],base[1]+y,base[2]],0,true)
 }
 if(!entries.length||!MX.write(entries.map(x=>[...x.v,x.id])))return false;
 if(cost)adjustResource(a,-cost);
 for(const x of entries)q.terrain.push([...x.v,x.old,x.id,now+(kind==='water'||kind==='lava'?13:natural?30:20)]);
 b.route=[];b.job=null;b.mode=kind==='wall'?'stone wall':kind==='dig'?'burrow':kind==='phase'?'phase passage':kind+' source';count('terrain.'+kind);
 if(!natural||!prof.burrow){Stage03.terrain({def:MagicCore.effects[spell]},base.map(v=>v+.5),'linked',entries.map(x=>[...x.v,x.id]));note(a.name+' · '+MagicCore.effects[spell].name)}
 return true
}
function cleanup(local){
 const q=state(),E=MaxxiaEngine;if(!q.terrain.length)return;
 const keep=[],rows=[],P=player().p;
 for(const v of q.terrain){const at=v.slice(0,3),old=v[3],created=v[4],deadline=v[5];if(deadline>now||rows.length>=10||N.dist(P,at)>48){keep.push(v);continue}
  const current=E.mxRead(at);if(current!==created)continue; // player edits are authoritative
  if(old&&Matter.blocked(at,old,local.filter(b=>b.hp).map(b=>({x:b.x,y:b.y,z:b.z,height:b.h,radius:b.radius??.34})).concat([{x:s.x,y:P[1],z:s.y,height:1.72,radius:.3}]))){keep.push(v);continue}
  rows.push([...at,old])
 }
 if(!rows.length||MX.write(rows))q.terrain=keep
}
function chooseCover(a,target,local,retreat=false){
 const p=pos(a),o=target.eye,b=brain(a),r=retreat?5:4,angle=Math.atan2(p[2]-target.p[2],p[0]-target.p[0]);let best=null,score=-Infinity;
 // Short local environmental query: test native floor and clear firing lanes from actual cover.
 for(const k of [0,.78,-.78,1.57,-1.57,2.35,-2.35]){
  const t=angle+k,at=[p[0]+Math.cos(t)*r,p[1]+1.2,p[2]+Math.sin(t)*r],q=floor(a,at,2.8);
  if(!q||occupied(a,q,local))continue;
  const e=[q[0],q[1]+a.h*.65,q[2]],covered=!MC03.clear(o,e),firing=MC03.clear(e,o),d=N.dist(q,target.p),c=retreat?(covered?8:0)+Math.min(7,d)*.35:(firing?6:0)-Math.abs(d-8)*.25;
  // Prefer directly reachable candidate, but leave longer obstacle routing to the motor.
  const v=c+(edge(a,p,q)?2:0)-N.dist(p,q)*.12;
  if(v>score){score=v;best=q}
 }
 if(best)count(retreat?'coverQueries':'flankQueries');return best
}
function actorTarget(a){return {id:a.id,p:pos(a),eye:eye(a),h:a.h,radius:a.radius??.34,actor:a}}
function hostility(a,b){if(!a||!b||a===b||!b.hp||b.initialDead||a.summoned&&b.id===a.summoner||b.summoned&&a.id===b.summoner||a.summoned&&b.summoned&&a.summoner===b.summoner)return false;
 const same=tpl(a).factionId===tpl(b).factionId;
 if(LVParley.contract(b))return !!a.power&&!LVParley.friendly(a);
 if(LVParley.contract(a))return !!b.power&&b.alert&&!LVParley.friendly(b);
 if(same||a.storyActor||b.storyActor)return false;
 return MB01.catalogue.factions.relations.some(r=>r.relation==='hostile'&&(r.a===tpl(a).factionId&&r.b===tpl(b).factionId||r.b===tpl(a).factionId&&r.a===tpl(b).factionId))
}
function visible(a,t){return N.dist(eye(a),t.eye)<40&&MC03.clear(eye(a),t.eye)}
function targetFor(a,local,canSee){
 const b=brain(a),p=profile(a),P=player(),choices=[];
 const seenAngle=Math.atan2(P.p[2]-a.z,P.p[0]-a.x),fov=(tpl(a).stats.fovDegrees??160)*Math.PI/360;const aware=canSee&&(a.alert||a.angry>now||N.dist(P.p,pos(a))<4.5||Math.abs(Math.atan2(Math.sin(seenAngle-a.yaw),Math.cos(seenAngle-a.yaw)))<fov);if(aware)choices.push({...P,priority:N.dist(pos(a),P.p)-(a.angry>now?5:0)});
 if((p.smart||p.caster||a.summoned)&&now>=(b.nextScan??0)){b.nextScan=now+.34;b.otherTarget=null;for(const z of local){if(!hostility(a,z)||N.dist(pos(a),pos(z))>Math.min(a.notice??16,18)||!visible(a,actorTarget(z)))continue;choices.push({...actorTarget(z),priority:N.dist(pos(a),pos(z))+2})}b.otherTarget=choices.filter(x=>x.id!=='player').sort((x,y)=>x.priority-y.priority)[0]?.id??null}else if(b.otherTarget){const z=Wilds.actors.get(b.otherTarget);if(z?.hp&&hostility(a,z)&&visible(a,actorTarget(z)))choices.push({...actorTarget(z),priority:N.dist(pos(a),pos(z))+2})}
 // A summon follows the caster's selected target, not a fabricated enemy team.
 if(a.summoned){const parent=Wilds.actors.get(a.summoner);if(!parent?.hp)return null;const t=brains.get(life(parent))?.target;if(t==='player'&&visible(a,P))return P;const enemy=Wilds.actors.get(t);if(enemy?.hp&&visible(a,actorTarget(enemy)))return actorTarget(enemy)}
 return choices.sort((x,y)=>x.priority-y.priority||x.id.localeCompare(y.id))[0]??null
}
function spellAction(a,b,key,target,power,duration,cost,shape='beam'){
 const p=profile(a),r=person(a);
 if(!r||r.mana<cost||Pact.val(a.id,'silence')||AL05.value(a.id,34)||!MagicCore.effects[key]||MagicCore.effects[key].op==='adapter')return false;
 b.cast={key,target:target.id,power,duration,cost,shape,ends:now+(p.human?.64:.48)};b.mode=MagicCore.effects[key].name;a.wind=b.cast.ends;a.duration=b.cast.ends-now;a.yaw=Math.atan2(target.p[2]-a.z,target.p[0]-a.x);
 Stage03.hostile({def:MagicCore.effects[key]},eye(a));count('spellWindups');return true
}
function executeSpell(a,b,target,local){
 const v=b.cast;if(!v)return false;
 if(now<v.ends)return true;b.cast=null;a.wind=0;
 if(Pact.val(a.id,'silence')||AL05.stop(a.id)||!a.hp){a.cool=now+.7;return true}
 const t=v.target==='player'?player():v.target===a.id?actorTarget(a):Wilds.actors.get(v.target)?.hp?actorTarget(Wilds.actors.get(v.target)):null;
 if(!t||t.id!==a.id&&!visible(a,t)){a.cool=now+.6;return true}
 if(reserve(a)<v.cost){a.cool=now+.7;return true}
 if(v.key!=='III.039')for(const e of s.magic01?.active??[])if(e.target===a.id&&e.key==='invisibility')e.left=0;adjustResource(a,-v.cost);a.cool=now+1.6+v.cost*.12;
 Pact.tacticalCast(a,t,v.key,v.power,v.duration,v.shape);count('spell.'+v.key);
 if(v.key==='III.009'&&target){launchJump(a,b,target.p,local,true)}
 return true
}
function hit(a,t,amount,wound,element='physical'){
 if(t.id!=='player'){const target=t.actor??Wilds.actors.get(t.id);if(target?.hp)wound(target,Math.max(1,amount),false);return}
 if(!s.hp)return;
 const n=mi13PlayerDamage(defendPhysical(Math.max(1,Math.round(amount)),[a.id,a.x,a.z]));
 s.hp=MC01.incoming(a.id,s.hp,n,lastDefense);
 if(n>0){Pact.counter(a.id);damageUntil=performance.now()+250;cue('hurt')}
 note(a.name+(n>0?' hits for '+n+'.':' · Blocked.'));updateHUD();
}
function shoot(a,b,t,local){
 const p=profile(a),r=person(a),from=eye(a),end=t.eye,d=N.dist(from,end);
 if(d<2||d>24||!visible(a,t)||shots.length>=36)return false;
 const modern=arcadeStock(a,r),usingModern=!!modern?.ready;if(p.smart&&!hasRanged(a,r))return false;
 // Avoid firing through allies. Dynamic projectile traces still honor moving cover.
 if(local.some(x=>x!==a&&x.id!==t.id&&x.hp&&tpl(x).factionId===tpl(a).factionId&&N.segment(from,end,pos(x),(x.radius??.34)+.08,x.h)!=null))return false;
 if(p.smart){if(modern?.ready)modern.ammo[1]--;else r.arrows--;}for(const e of s.magic01?.active??[])if(e.target===a.id&&e.key==='invisibility')e.left=0;
 const v=end.map((x,i)=>(x-from[i])/d);
 shots.push({id:a.id,target:t.id,p:from,v,life:Math.min(2.4,d/15+.6),speed:15+(p.human?6:0),power:Math.max(2,Pact.force(a)),magic:null,modernProfile:usingModern?modern.d:null});
 a.cool=now+1.55;count(usingModern?'modernShots':'arrows');cue(usingModern?modern.d.sound:'bow');return true
}
function tickShots(dt,local,wound){
 for(let i=shots.length-1;i>=0;i--){const v=shots[i],a=Wilds.actors.get(v.id);v.life-=dt;if(v.life<=0||!a?.hp){shots.splice(i,1);continue}
  const from=v.p,to=from.map((x,j)=>x+v.v[j]*v.speed*dt),len=N.dist(from,to);const wall=MC03.wall(from,v.v,len);let best=wall==null?1:wall/len,target=null;
  const p=player(),candidates=[p,...local.filter(x=>x!==a&&x.hp).map(actorTarget)];
  for(const t of candidates){const u=N.segment(from,to,t.p,(t.radius??.34)+.09,t.h);if(u!=null&&u<best){target=t;best=u}}
  v.p=N.between(from,to,best);
  if(target||wall!=null){shots.splice(i,1);if(target){hit(a,target,v.power,wound);count('projectileHits')}else count('projectileCover')}
 }
}
function flights(){return shots.map(q=>({x:q.p[0],y:q.p[1],z:q.p[2],dx:q.v[0],dy:q.v[1],dz:q.v[2],flight:'arrow',modernProfile:q.modernProfile&&{...q.modernProfile,instant:false}}))}
function physicalAttack(a,b,target,local,wound){
 if(b.strike){
  if(now<b.strike.ends)return true;const q=b.strike;b.strike=null;a.wind=0;a.cool=now+(a.boss?1.7:1.05);
  const t=q.target==='player'?player():Wilds.actors.get(q.target)?.hp?actorTarget(Wilds.actors.get(q.target)):null;
  if(!t)return true;
  if(q.kind==='ranged'){shoot(a,b,t,local);return true}
  if(N.flat(pos(a),t.p)<=profile(a).reach+.32&&Math.abs(a.y-t.p[1])<Math.max(1.4,a.h*.8)&&visible(a,t)){
   for(const e of s.magic01?.active??[])if(e.target===a.id&&e.key==='invisibility')e.left=0;hit(a,t,Math.max(1,Pact.force(a))*(q.kind==='heavy'?1.35:1),wound);
   const p=profile(a);if(t.id==='player'&&p.abilities.includes('vampire'))a.hp=Math.min(a.maxhp,a.hp+2);
   if(t.id==='player'||t.actor?.hp){
    const k=p.abilities,proc=roll(life(a),Math.floor(now*2));
    if(k.includes('infect')&&proc<.2)Pact.tacticalCast(a,t,'III.027',1,3,'touch');
    else if(k.includes('bleed')&&proc<.45)Pact.tacticalCast(a,t,'III.023',1,3,'touch');
    else if(k.includes('grapple')&&proc<.3)Pact.tacticalCast(a,t,'III.045',1,1.2,'touch');
    else if(k.includes('corrode')&&proc<.45)Pact.tacticalCast(a,t,'III.037',6,8,'touch');
    if(t.id==='player'&&k.includes('knockback')&&q.kind==='heavy'){const dx=t.p[0]-a.x,dz=t.p[2]-a.z,d=Math.hypot(dx,dz)||1;MaxxiaEngine.mxCurrent([dx/d*.48,0,dz/d*.48]);count('knockbacks')}
   }
  }
  return true
 }
 const p=profile(a),d=N.flat(pos(a),target.p);
 if(now<a.cool)return false;
 const ranged=p.projectile&&(!p.smart||hasRanged(a,person(a)))&&d>2.4&&d<=20&&visible(a,target);
 if(!ranged&&(d>p.reach||Math.abs(a.y-target.p[1])>Math.max(1.2,a.h*.75)||!visible(a,target)))return false;
 const kind=ranged?'ranged':p.abilities.includes('maul')&&roll(life(a),Math.floor(now))<.34?'heavy':'melee';
 const length=ranged?.65:kind==='heavy'?1.08:.58;
 b.strike={kind,target:target.id,ends:now+length};b.mode=kind;a.yaw=Math.atan2(target.p[2]-a.z,target.p[0]-a.x);a.wind=now+length;a.duration=length;
 if(target.id==='player')note(a.name+(ranged?' · Aims a shot':kind==='heavy'?' · Heavy strike!':' · Guard or dodge!'));return true
}
function useStock(a,b,target){
 const r=person(a,false),p=profile(a);if(!r||!p.human||now<a.cool||now<(b.itemAt??0))return false;
 const ratio=a.hp/a.maxhp,d=N.dist(pos(a),target.p),height=target.p[1]-a.y;
 for(const row of r.stock){if(row[1]<1)continue;const t=CAT.templates[row[0]],potion=t?.alchemy?.kind==='potion'?t.alchemy:null,spell=t?.itSpell?.rows?.[0];let ef=null,power=1,duration=0,parameter='',to=actorTarget(a);
  if(potion)switch(potion.referenceId){
   case 1:if(d<4&&Pact.val(a.id,'fortify-attribute/Strength')===0){ef='III.079';power=12;duration=24;parameter='Strength'}break;
   case 2:case 11:if(ratio<.40){ef='III.075';power=potion.power*[.8,1,1.2][(row[2]?.metadata?.quality??2)-1]}break;
   case 4:if(p.caster&&r.mana<Math.max(3,p.magicka*.22)){ef='III.076';power=potion.power}break;
   case 12:if(height>2&&!Pact.val(a.id,'levitate')){ef='III.010';power=25;duration=12}break;
   case 18:if(ratio<.5&&!Pact.val(a.id,'invisibility')){ef='III.039';duration=7}break;
   case 15:if(Pact.val(a.id,'poison')){ef='III.072'}break;
   case 19:if(Pact.val(a.id,'silence')||Pact.val(a.id,'paralyze')||Pact.val(a.id,'blind')){ef='III.057'}break;
  }
  if(spell&&MagicCore.effects[spell.effect]&&MagicCore.effects[spell.effect].op!=='adapter'){
   const def=MagicCore.effects[spell.effect];
   if((def.hostile&&d>2&&d<=12&&visible(a,target))||(spell.effect==='III.075'&&ratio<.55)||(spell.effect==='III.003'&&!Pact.val(a.id,'shield')&&ratio<.9)||(spell.effect==='III.009'&&height>1.3)||(spell.effect==='III.039'&&ratio<.45)){
    ef=spell.effect;power=spell.power;duration=spell.duration;to=def.hostile?target:actorTarget(a)
   }
  }
  if(ef&&Pact.tacticalCast(a,to,ef,power,duration,to.id===a.id?'self':'beam',parameter)){
   row[1]--;a.cool=now+1.25;b.itemAt=now+4;b.mode='use '+t.displayName;note(a.name+' uses '+t.displayName+'.');count(spell?'scrolls':'otherPotions');return true
  }
 }
 return false
}
function combat(a,local,dt,canSee,wound,refuge=false){
 if(!a.poi||!iwActive()||a.initialDead)return false;
 const p=profile(a),b=brain(a);
 if(!p)return false;
 if(advanceJump(a,b,dt,local))return true;
 const lift=Pact.val(a.id,'levitate')>0;if(b.wasLev&&!lift&&!p.fly)b.falling=true;
 if(b.falling&&!p.fly&&!lift&&!p.swim&&fall(a,b,dt,local))return true;
 const target=targetFor(a,local,canSee&&!refuge&&(a.power>0||a.angry>now||a.summoned));
 if(!target){
  if(p.smart&&!refuge&&Pact.conceal()>0&&N.dist(pos(a),player().p)<Math.min(5,(tpl(a).stats.hearingM??4))&&keys.has('ShiftLeft')&&!Traits.sneak()){const at=player().p.map((v,i)=>i===1?v:Math.round(v));b.learned=at;b.until=now+2.2;a.yaw=Math.atan2(at[2]-a.z,at[0]-a.x);count('heard') }
  if(b.cast){executeSpell(a,b,null,local);return true}
  if(b.strike){physicalAttack(a,b,player(),local,wound);return true}
  if(b.learned&&now<b.until&&!refuge){a.alert=true;b.mode='investigate';if(N.dist(pos(a),b.learned)>1.1)move(a,b,b.learned,a.speed*.83,dt,local);else{b.learned=null;a.alert=false}return true}
  a.alert=false;b.target=null;b.mode='idle';b.learned=null;
  if(b.manaDirty&&now>b.regain){const r=person(a,false);if(r){r.mana=Math.min(p.magicka,r.mana+1);b.regain=now+2.5;if(r.mana>=p.magicka)b.manaDirty=false}}
  if(a.summoned){const parent=Wilds.actors.get(a.summoner);if(parent?.hp&&N.dist(pos(a),pos(parent))>2.5)move(a,b,pos(parent),a.speed,dt,local);return true}
  return false
 }
 const d=N.dist(pos(a),target.p),flat=N.flat(pos(a),target.p),ratio=a.hp/a.maxhp,sty=personality(a),r=p.smart||p.caster||p.burrow||p.golem?person(a):null;
 if(r?.surrender){a.alert=false;a.wind=0;b.cast=b.strike=null;return true}
 a.alert=true;b.target=target.id;b.learned=target.p.slice();b.until=now+(p.smart?8:4);b.lastSeen=now;b.manaDirty=true;a.angry=Math.max(a.angry,now+2);
 if(p.abilities.includes('pack')&&now>(b.packAt??0)){b.packAt=now+2;for(const z of local.filter(x=>x!==a&&x.hp&&tpl(x).factionId===tpl(a).factionId&&N.dist(pos(a),pos(x))<8).slice(0,3)){const ally=brain(z);if(!ally.learned){ally.learned=target.p.slice();ally.until=now+3;z.yaw=Math.atan2(target.p[2]-z.z,target.p[0]-z.x)}}}
 if(executeSpell(a,b,target,local))return true;
 if(b.strike){physicalAttack(a,b,target,local,wound);return true}
 if(lift&&!p.fly&&a.y<target.p[1]+.85){b.mode='levitate to high ground';const up=[a.x,target.p[1]+1.2,a.z];if(!move(a,b,up,a.speed*1.15,dt,local))move(a,b,[target.p[0],target.p[1]+1.2,target.p[2]],a.speed,dt,local);b.wasLev=true;return true}
 if(useStock(a,b,target))return true;
 if(p.race&&a.cool<=now&&r){const rr=MaxxiaAncestry.raceById[p.race],hh=MaxxiaAncestry.heritageById[p.heritage];b.ancestral??={};for(const [kind,source] of [['race',rr],['heritage',hh]]){if(!source?.power||(b.ancestral[kind]??-24)+24>s.hours)continue;const row=RH.spells[source.power]?.find(e=>MagicCore.effects[e.effect]&&MagicCore.effects[e.effect].op!=='adapter');if(!row)continue;const self=row.shape==='self',def=MagicCore.effects[row.effect],healing=def.op==='restore';if(healing&&ratio>.63||!self&&(!visible(a,target)||d>(row.range??5)+1)||self&&!healing&&d>12)continue;if(spellAction(a,b,row.effect,self?actorTarget(a):target,row.power,row.duration??0,0,self?'self':'beam')){b.ancestral[kind]=s.hours;count('ancestralPower');return true}}}

 const threshold=traits[sty][0],bravery=traits[sty][1];
 if(p.smart&&r&&ratio<.18&&target.id==='player'&&r.disposition>=12&&!a.boss&&sty!=='Defiant'&&sty!=='Vengeful'&&roll(life(a),'surrender')<.64){
  r.surrender=true;a.wind=0;a.alert=false;b.mode='surrender';note(a.name+' surrenders. Sheathe your weapon to speak.');count('surrenders');return true
 }
 if(p.abilities.includes('regen')&&ratio<.9&&now>b.regain){b.regain=now+4;a.hp=Math.min(a.maxhp,a.hp+1)}
 if(p.smart&&ratio<threshold&&r&&(r.potions||p.caster&&r.mana>=4)&&!b.recovering){b.recovering=true;b.cover=null}
 if(b.recovering&&r){
  if(ratio>.78||!r.potions&&(!p.caster||r.mana<4)){b.recovering=false;b.cover=null}
  else{
   if(now>=b.next||!b.cover){b.next=now+1.8;b.cover=chooseCover(a,target,local,true)}
   const safe=!visible(a,target)||flat>4.5;
   if(safe&&now>=a.cool){if(r.potions){r.potions--;a.hp=Math.min(a.maxhp,a.hp+Math.max(5,Math.ceil(a.maxhp*.35)));a.cool=now+1.55;b.mode='drink potion';Stage03.hostile({def:MagicCore.effects['III.075']},eye(a));note(a.name+' drinks a restorative tonic.');count('potions');return true}
    if(spellAction(a,b,'III.075',actorTarget(a),Math.max(6,a.maxhp*.25),0,4,'self'))return true}
   if(b.cover&&N.dist(pos(a),b.cover)>1){b.mode='seek cover';move(a,b,b.cover,a.speed*1.22,dt,local);return true}
   if(!safe&&p.caster&&p.terrain==='wall'&&terrain(a,b,'wall',target.p,local))return true;
   const away=[a.x+(a.x-target.p[0])/(flat||1)*5,a.y,a.z+(a.z-target.p[2])/(flat||1)*5];move(a,b,away,a.speed*1.15,dt,local);return true
  }
 }
 if(p.flee&&ratio<Math.min(.24,threshold)&&!a.boss&&(!r||!r.potions&&r.mana<4)&&bravery<.9){b.mode='retreat';move(a,b,[a.x+(a.x-target.p[0])/(flat||1)*5,a.y,a.z+(a.z-target.p[2])/(flat||1)*5],a.speed*1.2,dt,local);return true}
 if(a.hurt>now-.13)return true;
 if(b.guardUntil>now){b.mode='guard';a.yaw=Math.atan2(target.p[2]-a.z,target.p[0]-a.x);return true}
 if(p.abilities.includes('guard')&&flat<3.1&&now>=a.cool&&now>b.nextSpecial&&roll(life(a),Math.floor(now))<.24){b.guardUntil=now+.65;b.nextSpecial=now+3;a.cool=now+.7;b.mode='guard';count('guards');return true}
 if(p.jump&&flat>2.3&&flat<5.4&&now>=a.cool&&now>b.nextJump&&roll(life(a),Math.floor(now))<.45){b.nextJump=now+3;if(launchJump(a,b,target.p,local,false)){a.cool=now+.5;return true}}
 if(p.caster&&r&&r.mana>=4&&ratio<.45&&p.abilities.includes('illusion')&&!Pact.val(a.id,'invisibility')&&now>=a.cool&&spellAction(a,b,'III.039',actorTarget(a),1,6,4,'self'))return true;
 if(p.caster&&r&&r.mana>=4&&p.abilities.includes('heal')&&now>=a.cool){const friend=local.find(x=>x!==a&&x.hp&&x.hp<x.maxhp*.55&&tpl(x).factionId===tpl(a).factionId&&N.dist(pos(a),pos(x))<7&&visible(a,actorTarget(x)));if(friend&&spellAction(a,b,'III.075',actorTarget(friend),Math.max(4,friend.maxhp*.24),0,4))return true}
 if(p.smart&&p.abilities.includes('rally')&&r?.mana>=3&&now>b.nextSpecial&&now>=a.cool){b.nextSpecial=now+12;const friend=local.find(x=>x!==a&&x.hp&&x.alert&&tpl(x).factionId===tpl(a).factionId&&N.dist(pos(a),pos(x))<6&&visible(a,actorTarget(x)));if(friend&&spellAction(a,b,'III.055',actorTarget(friend),15,8,3))return true}

 if(p.smart&&p.caster&&r.mana>=4&&now>=a.cool){
  if(target.p[1]>a.y+1.5&&flat<12&&!p.fly&&Pact.val(a.id,'levitate')<=0&&Pact.val(a.id,'jump')<=0){
   const k=target.p[1]-a.y>3.2?'III.010':'III.009';if(spellAction(a,b,k,actorTarget(a),k==='III.010'?30:36,9,5,'self'))return true
  }
  if(ratio<.72&&!Pact.val(a.id,'shield')&&p.abilities.includes('ward')&&spellAction(a,b,'III.003',actorTarget(a),22,12,4,'self'))return true;
  if(p.terrain&&flat>=3.6&&flat<10&&now>=b.nextTerrain&&roll(life(a),Math.floor(now/5))<.26&&terrain(a,b,p.terrain,target.p,local))return true;
  if(p.abilities.includes('summon')&&r.mana>=7&&!Wilds.hasSummon?.(a.id)&&flat>3&&now>b.nextSpecial){b.nextSpecial=now+18;if(spellAction(a,b,Pact.enemySummonEffect(a),actorTarget(a),1,16,7,'self'))return true}
  if(tpl(a).role==='caster'&&target.id==='player'&&r.mana>=6&&Pact.val('player','shield')>8&&spellAction(a,b,'III.057',target,1,0,6))return true;
  const choices=p.spellKeys.filter(k=>!['heal','ward','illusion','rally','roar','infect','bleed','corrode','vampire'].includes(k)&&effect[k]);
  if(d<15&&d>1.6&&visible(a,target)&&(choices.length||p.caster)){
   const k=choices[hash(life(a)+'|'+Math.floor(now/2.9))%Math.max(1,choices.length)],ef=effect[k]||p.element,def=MagicCore.effects[ef],duration=def.op==='status'?3.4:k==='venom'||k==='cloud'?3:0,power=def.op==='status'?Math.max(1,Math.min(20,p.level*2)):Math.max(2,Pact.force(a)*1.35);
   if(ef==='III.057'||ef==='III.039'){}else if(spellAction(a,b,ef,target,power,duration,def.op==='status'?4:3))return true
  }
 }
 if(!p.caster&&p.spellKeys.length&&now>=a.cool&&now>b.nextSpecial&&d<8&&d>1.5){
  const k=p.spellKeys.find(k=>['venom','web','paralyze','breath_fire','breath_frost','tailshot','beam','cloud','gaze','drain','shockbolt','firebolt','frostbolt'].includes(k));if(k){b.nextSpecial=now+4.2;const ef=effect[k],def=MagicCore.effects[ef];if(spellAction(a,b,ef,target,def.op==='status'?1:Math.max(2,Pact.force(a)),def.op==='status'?2.6:0,0))return true}
 }
 if(physicalAttack(a,b,target,local,wound))return true;
 if(p.smart&&p.ranged&&hasRanged(a,r)||p.caster&&r?.mana>=3){
  if(flat<4||!visible(a,target)||now>b.next&&flat<12&&roll(life(a),Math.floor(now/2))<.45){if(now>b.next||!b.cover){b.next=now+1.6;b.cover=chooseCover(a,target,local,flat<4)}
   if(b.cover){b.mode=flat<4?'kite':'flank';move(a,b,b.cover,a.speed*1.1,dt,local);return true}}
  if(flat>=5&&flat<=14&&visible(a,target)){b.mode='aim';a.yaw=Math.atan2(target.p[2]-a.z,target.p[0]-a.x);return true}
 }
 b.mode='pursuit';move(a,b,target.p,a.speed,dt,local);return true
}
function interrupt(a){const b=brains.get(life(a));if(b){b.cast=null;b.strike=null;b.air=null;b.falling=true;b.mode='staggered'}a.wind=0}
function companion(a,c,local,dt,wound){
 if(c.cycle!==(a.cycle??0)||!a.hp){delete s.advancement.companions[a.id];return false}
 const b=brain(a),p=profile(a),r=person(a),P=player();a.alert=false;if(!b.cast&&!b.strike)a.wind=0;
 // Contracts are paid for one day; expired hires remain friendly only until the agreed time.
 if(c.unpaid)return true;
 if(c.until!==undefined&&clock()>c.until){if(s.gold>=c.wage&&r.disposition>=45&&commitItem({type:'spellFee',cost:c.wage})){c.until=clock()+24;r.purse+=c.wage;checkpoint()}else{c.unpaid=true;c.mode='wait';a.wind=0;note(a.name+' awaits the next payment.');checkpoint();return true}}
 // Transport/fast travel can leave the hire hundreds of metres away. Only
 // companions, never enemies, may catch up offscreen on a certified surface.
 if(c.mode==='follow'&&p.mode!=='water-only'&&(N.dist(pos(a),P.p)>56||Math.abs(a.y-P.p[1])>22)){
  if(now>=(b.catchAt??0)){b.catchAt=now+1.5;const angle=MaxxiaEngine.position().yaw+Math.PI;for(const v of [0,.7,-.7,1.4,-1.4]){const q=[P.p[0]+Math.cos(angle+v)*4.5,P.p[1]+1.4,P.p[2]+Math.sin(angle+v)*4.5],f=floor(a,q,3,true);if(f&&(!MC03.clear(P.eye,[f[0],f[1]+a.h*.7,f[2]])||Math.abs(v)<.8)&&!occupied(a,f,local)){[a.x,a.y,a.z]=f;b.job=null;b.route=[];c.p=pos(a);count('companionCatchup');break}}}
  return true
 }
 const enemy=local.filter(x=>hostility(a,x)&&N.dist(pos(a),pos(x))<12&&visible(a,actorTarget(x))).sort((x,y)=>N.dist(pos(a),pos(x))-N.dist(pos(a),pos(y)))[0],target=enemy?actorTarget(enemy):null;
 if(b.cast){executeSpell(a,b,target,local);c.p=pos(a);return true}
 if(b.strike){physicalAttack(a,b,target??P,local,wound);c.p=pos(a);return true}
 if(target){if(p.caster&&r.mana>=3&&now>=a.cool&&N.dist(pos(a),target.p)<10)spellAction(a,b,p.element,target,Math.max(2,Pact.force(a)),0,3);
  else if(!physicalAttack(a,b,target,local,wound))move(a,b,target.p,a.speed,dt,local,true)}
 else if(c.mode==='follow'&&N.dist(pos(a),P.p)>2.7)move(a,b,P.p,a.speed*1.25,dt,local,true)
 c.p=pos(a);return true
}
const relicHosts=['MX-D-sword','MX-D-staff','MX-D-silverring','MX-D-ironcuirass','MX-I163','MX-I113','MX-I116','MX-I120','MX-I124','MX-I126','MX-I127','MX-I128','MX-I102','MX-I103','MX-I104','MX-I105','MX-I106','MX-I107','MX-I108','MX-I133','MX-I134','MX-I136','MX-I138','MX-I154','MX-I155','MX-I146','MX-D-wardmark'];
const modifiers=['Strength','Intelligence','Willpower','Agility','Speed','Endurance','Personality','Luck','damage','protection','healthRate','fatigueRate','manaRate','resist-fire','resist-frost','resist-shock','resist-magicka','muffle','night-eye','water-breathing'];
const spellOptions=['III.014','III.015','III.016','III.075','III.003','III.009','III.010','III.039','III.041','III.057','III.068','III.000','III.027','III.086'];
const adjectives=['Ashen','Beryl','Cinder','Drowned','Ebon','Frosted','Gilded','Hollow','Ivory','Jade','Kestrel','Luminous','Mossbound','Night','Onyx','Pearl','Quartz','Rime','Sable','Tideglass','Umbral','Violet','Winter','Yew','Zenith'];
const suffixes=['Embers','Storms','Mercy','Wards','Flight','Silence','Wayfinding','Dawn','Dusk','Depths','Rain','Echoes','Hunger','Fortune','Grace','The Watch','Old Roads','Wandering Stars','Cold Iron','Ancient Oaths'];
const whenOptions=['always','day','night','injured','healthy','wet','moving','still'];
const safeName=x=>String(x).replace(/[^a-zA-Z0-9 ._-]/g,'').slice(0,40);
function makePower(id,name,key,power,trigger){
 const d=MagicCore.effects[key],status=d.op==='status',shape=trigger==='strike'?'touch':d.hostile?'projectile':'self';
 return {id,name:safeName(name),trigger,mode:'single',cost:trigger==='strike'?3:6,rows:[{effect:key,power:status?(key==='III.039'||key==='III.000'?1:Math.min(30,power)):power,shape,duration:status?20:0,range:shape==='self'?0:16,width:.5}]}
}
const wear=(id,mod,value,when='always')=>({id,trigger:'wear',mod,value,when});
function planRelic(seed,authored=null){
 const n=seed>>>0,rr=k=>hash(n+'|'+k),rank=authored?.rank??(rr('rarity')%100<63?1:rr('rank')%100<75?2:rr('rare')%100<90?3:4);
 const host=authored?.role[0]??(rr('arsenal')%8===0?MaxxiaArcadeArsenal.roster[rr('modern')%MaxxiaArcadeArsenal.roster.length].id:relicHosts[rr('host')%relicHosts.length]),tag=host==='MX-D-sword'?'Blade':host==='MX-D-staff'?'Staff':host==='MX-D-silverring'?'Ring':host==='MX-I163'?'Mantle':host==='MX-D-ironcuirass'?'Cuirass':(CAT.templates[host]?.displayName??'Relic').split(' ').slice(-2).join(' ');
 const title=authored?.title??adjectives[rr('name')%adjectives.length]+' '+tag+' of '+suffixes[rr('suffix')%suffixes.length],mod=authored?.mod??modifiers[rr('mod')%modifiers.length],ef=authored?.spell??spellOptions[rr('spell')%spellOptions.length],v=mod==='water-breathing'||mod==='night-eye'?1:mod.endsWith('Rate')?1+rank*.6:4+rank*3;
 const props=[wear('cb-gift',mod,v,authored?'always':whenOptions[rr('when')%whenOptions.length])];
 const hostile=MagicCore.effects[ef]?.hostile,trigger=CAT.templates[host]?.family==='weapon'&&hostile&&rr('trigger')%2?'strike':'use';
 props.push(makePower('cb-power',authored?'Invoke '+title:'Awaken '+tag,ef,5+rank*5,trigger));
 if(rank>=2)props.push(wear('cb-grace',authored?.role[1]??modifiers[rr('extra')%modifiers.length],rank+2,whenOptions[rr('when2')%whenOptions.length]));
 if(rank>=3&&rr('curse')%3===0)props.push(wear('cb-price',['Speed','Luck','Personality','Endurance'][rr('price')%4],-rank,'day'));
 if(authored&&rank===4){let x=authored.role[2];if(x==='III.044')x='III.075';props.push(makePower('cb-signature','Signature power',x,15,authored.role[3]==='strike'&&MagicCore.effects[x]?.hostile&&host==='MX-D-sword'?'strike':'use'))}
 const mats=CAT.templates[host]?.allowedMaterials??[],materialId=mats.length?mats[rr('material')%mats.length]:null;return {title:safeName(title),base:host,materialId,capacity:65+rank*35,props,rank,authored:authored?.id??null,seed:n};
}
const provinceIndex=()=>new Map(CBArtifactData.map(x=>[x.id,x]));
function bindRelic(uid,plan){const b=EN.bind(uid,plan.capacity,plan.props);b.title=plan.title;b.sealed=false;return b}
function relicName(x){const b=x&&EN.lookup(x.uid);return b?.properties?.[0]?.id==='cb-gift'?b.title:null}
function relicLore(x){const b=x&&EN.lookup(x.uid);if(b?.properties?.[0]?.id!=='cb-gift')return null;const d=CBArtifactData.find(a=>a.title===b.title);return d?d.province+' · Relic of the '+d.theme+' tradition. Its power is drawn from the binding, not a copy of an ordinary spell.':'An uncommon binding, crafted for one particular bearer. Its charge and conditional gifts follow the same rules as other enchanted gear.'}
function region(a){const E=MaxxiaEngine,i=E.imperialInfo?.(a.X,a.Z);let n=i?.province?.name??i?.provinceName??E.imperialLabel?.(a.X,a.Z);return CBArtifactData.find(d=>String(n).includes(d.province))?.province??CBArtifactData[hash(a.id)%300].province}
let clutterPool,bookPool;
function pools(){if(!clutterPool){const usable=t=>t.availability==='active'&&!t.boundQuestId&&!t.transport&&!t.utility&&!t.furniture&&!t.alchemy&&!t.reagent&&!t.plant&&!t.reading;clutterPool=Object.values(CAT.templates).filter(t=>usable(t)&&(/^(MX-IT0[89]|MX-IT10|MX-IT14|MX-IT15)/.test(t.id))&&t.weightGrams<3500&&t.baseValue>0&&t.baseValue<500);bookPool=Object.values(CAT.templates).filter(t=>t.reading&&t.id.startsWith('MX-IT18-BK-'))}return [clutterPool,bookPool]}
function siteById(id){return POI.storySite(id)??(id.startsWith('uw.')?MaxxiaEngine.underworldSiteId?.(id):null)}
function lead(a){
 const q=state(),k=life(a);if(q.maps[k])return siteById(q.maps[k]);
 const rows=[...POI.sites(),...(MaxxiaEngine.imperialPOIs?.(a.X,a.Z,550)??[])].filter(x=>x.id!==a.poi&&x.entry&&N.flat(x.entry,[a.X,a.Y,a.Z])<1600).sort((x,y)=>Number(POI.discovered(x))-Number(POI.discovered(y))||N.flat(x.entry,[a.X,a.Y,a.Z])-N.flat(y.entry,[a.X,a.Y,a.Z])||x.id.localeCompare(y.id));
 const candidates=rows.slice(0,Math.min(12,rows.length));if(!candidates.length)return null;const target=candidates[hash(k+'|map')%candidates.length];if(Object.keys(q.maps).length<2048)q.maps[k]=target.id;return target
}
function reveal(site,source){if(!site)return false;s.flags['poi.discovered.'+site.id]=true;
 FieldBook.story({site:site.id,id:'cb-directions',title:'Directions to '+site.name,text:'A lead from '+source+'. Follow the map to '+site.name+' at X '+Math.round(site.entry[0])+' Z '+Math.round(site.entry[2])+'.',location:site.name});note('Map updated: '+site.name);checkpoint();return true}
const mapHost='MX-IT14-survey-map';
function validItem(x){const q=x.metadata?.cbMap;if(q===undefined)return true;return x.templateId===mapHost&&q&&typeof q.site==='string'&&q.site.length<=160&&typeof q.name==='string'&&q.name.length<=150&&typeof q.source==='string'&&q.source.length<=150&&Object.keys(q).length===3&&x.quantity===1}
function readMap(uid,from,back,options={}){const item=s.inventoryState.instances[uid],m=item?.metadata?.cbMap;if(!m||!validItem(item))return false;
 const access=()=>MI.ids(s.inventoryState,from).includes(uid)&&(options.access?.()??true),site=siteById(m.site);
 return BookServices.document({title:'Survey of '+m.name,author:m.source,text:site?'An annotated survey traces a path to '+site.name+'.\nCoordinates: X '+Math.round(site.entry[0])+', Z '+Math.round(site.entry[2])+'. Use the mark to find your way there.':'The named site is not mapped in this world.',status:'Treasure map',binding:{cover:'775d36',metal:'a68d48'}},{...options,access,back,source:'Recovered survey',extra:refresh=>site?button('Mark location',()=>{if(access()){reveal(site,m.source);refresh()}}):''})
}
function lootRows(a,oldRows){
 if(a.summoned)return [];
 const p=profile(a),k=life(a),r=p?.smart||p?.human?person(a):person(a,false),h=hash(s.inventoryState.seed+'|'+k),rows=oldRows.slice();
 // Preserve original claim indices for all predecessor saves. The separate CB
 // namespace makes new receipts stable even when a consumable was spent.
 if(s.flags['cb.legacy.'+k]||!s.flags['cb.corpse.'+k]&&Object.keys(s.flags).some(x=>x.startsWith('ia.corpse.'+k.replace('|','.')+'.'))){s.flags['cb.legacy.'+k]=true;return rows}
 if(!p)return rows;
 const add=(key,item,n=1,props={},relic=null)=>{if(CAT.templates[item]&&n>0)rows.push({key:'cb.'+key,item,n,props,...(relic?{relic,name:relic.title,detail:relic.rank+' · Enchanted'}:{})})};
 const sentient=p.smart||p.human,maw=/dragon|wyrm|serpent|ogre|troll|chimera|manticore|leviathan|widow|broodmother|lich|regent|tyrant|magister|admiral/.test(tpl(a).name.toLowerCase());
 if(r&&(p.human||p.smart)){
  // Gold, stock and real ammunition/potions remaining at death.
  for(let i=rows.length-1;i>=0;i--){const x=rows[i];if(x.gold||x.item==='MX-D-tonic'||x.item==='MX-I131'||r.stock.some(v=>v[0]===x.item)&&!a.gear?.some(g=>g.item.templateId===x.item))rows.splice(i,1)}
  for(const [i,v] of r.stock.entries())if(v[2]||!a.gear?.some(g=>g.item.templateId===v[0]))add('stock'+i,v[0],v[1],v[2]??{});
  if(r.purse)rows.push({key:'cb.purse',gold:r.purse});
  add('tonic','MX-D-tonic',r.potions);add('arrows','MX-I131',r.arrows)
 }
 if(sentient||maw||a.boss){
  const [clutter,books]=pools();if(clutter.length&&h%3!==0){const t=clutter[hash(k+'|clutter')%clutter.length];add('curio',t.id,1);if(maw&&h%2===0)add('hoard',clutter[hash(k+'|hoard')%clutter.length].id,1)}
  if(books.length&&(p.caster||h%5===0)){const b=books[hash(k+'|book')%books.length];add('book',b.id)}
  if((a.boss||h%17===0)&&CAT.templates[mapHost]){
   const target=lead(a);if(target)add('map',mapHost,1,{metadata:{cbMap:{site:target.id,name:target.name.slice(0,150),source:a.name.slice(0,150)}}});if(target&&rows.at(-1)?.key==='cb.map')rows.at(-1).name='Map to '+target.name
  }
  if(a.boss||h%100<(p.caster?19:10)){
   const provincial=CBArtifactData.filter(x=>x.province===region(a)),wantNamed=a.boss||h%100<5,available=provincial.filter(x=>!state().unique[x.id]);
   const pick=provincial[hash(k+'|unique')%provincial.length],authored=wantNamed&&pick&&!state().unique[pick.id]?pick:null,plan=planRelic(h,authored);add('relic',plan.base,1,{identified:true,...(plan.materialId?{materialId:plan.materialId}:{})},plan)
  }
 }
 return rows
}
function claim(a,row){if(!row.relic?.authored)return true;if(state().unique[row.relic.authored])return false;return true}
function claimed(row){if(row.relic?.authored)state().unique[row.relic.authored]=true}
function speechSkill(a){const t=tpl(a);if(human(a))return ['criminal','wreck','cult','crag'].includes(t.factionId)?['Streetwise']:['Etiquette'];return LVLanguages[a.n]??[]}
function parleyFriendly(a){return !!(a?.poi&&person(a,false)?.surrender)}
function canSpeak(a){return a?.poi&&!a.summoned&&speechSkill(a).length>0}
function socialChance(a,k){const r=person(a),d=r?.disposition??30;return clamp(Math.round(LVParley.chance(a,k)+(d-35)*.55+(r?.surrender?30:0)),5,98)}
function pay(cost){return cost<=0||!!commitItem({type:'spellFee',cost,expectedRevision:s.inventoryState.revision})}
function connected(a){return LVParley.live(a)&&MC03.clear(eye(a),player().eye)}
function calm(a,k){
 if(!connected(a)||s.ready||!speechSkill(a).includes(k))return false;
 const r=person(a),n=LVParley.get(a),h=clock();if(!r||!n||n.next>h&&!r.surrender)return false;
 const win=r.surrender||Math.random()*100<socialChance(a,k);n.next=h+.8*(1-LVPerks.cap('speech.cool/'+k,.75));LV.used(k,2);
 if(win){n.calmUntil=h+6*(1+LVPerks.cap('speech.duration/'+k,2));r.disposition=clamp(r.disposition+9,0,100);a.alert=false;interrupt(a);note(a.name+' hears you out.');checkpoint();return open(a)}
 r.disposition=clamp(r.disposition-4,0,100);note(a.name+' refuses your approach.');checkpoint();play();return false
}
function taught(a){const p=profile(a),keys=new Set([p.element,'III.075','III.003']);for(const k of p.spellKeys)if(effect[k])keys.add(effect[k]);if(p.smart&&p.caster){keys.add('III.009');keys.add('III.010');keys.add('III.057')}const t={wall:'MX.raise-wall',water:'MX.create-water',lava:'MX.create-lava',dig:'MX.dig',phase:'MX.phase-passage',dark:'MX.suppress-flame'}[p.terrain];if(t)keys.add(t);if(p.abilities.includes('summon'))keys.add('III.102');return [...keys]}
function serviceSkills(a){
 const p=profile(a),list=[...speechSkill(a)];if(p.human||p.smart){list.push('Athletics','Block');if(p.ranged)list.push('Archery','Perception');if(p.caster)list.push('Destruction','Alteration','Restoration','Illusion');if(p.human&&speechSkill(a)[0]==='Streetwise')list.push('Sneak','Lockpick','Short Blade');else list.push('Long Blade','Etiquette');if(p.burrow||p.golem)list.push('Mining');if(p.climbing)list.push('Climbing')}
 return [...new Set(list)].filter(x=>LV.skills.includes(x));
}
function limitSkill(a,k){return clamp(25+profile(a).level*5+hash(a.id+k)%22,25,95)}
function train(a,k){if(!connected(a)||!LVParley.friendly(a)||!serviceSkills(a).includes(k)||s.skills[k]>=limitSkill(a,k)||person(a).disposition<28)return false;
 const cost=8+Math.floor(s.skills[k]*.66);if(!pay(cost))return false;person(a).purse+=cost;LV.learned(k);note(a.name+' trains you in '+k);checkpoint();return open(a,'train')}
function prices(a,id,buy){const t=CAT.templates[id],d=person(a).disposition,m=LVTree.effective(s,'Mercantile');return Math.max(1,Math.round(t.baseValue*(buy?1.35-d*.004-m*.002:.38+d*.003+m*.0015)))}
function buy(a,key){if(!connected(a)||!LVParley.friendly(a)||person(a).disposition<25)return false;const r=person(a),stock=key==='tonic'?['MX-D-tonic',r.potions]:key==='arrows'?['MX-I131',r.arrows]:r.stock[Number(key)];
 if(!stock||stock[1]<=0)return false;const cost=prices(a,stock[0],true);
 if(!Interaction.issue({item:stock[0],n:1,cost,props:stock[2]??{}}))return false;
 if(key==='tonic')r.potions--;else if(key==='arrows')r.arrows--;else stock[1]--;r.purse+=cost;LV.used('Mercantile');checkpoint();return open(a,'barter')
}
function sale(a,uid){
 if(!connected(a)||!LVParley.friendly(a))return false;const r=person(a),st=MI.clone(s.inventoryState),x=st.instances[uid],t=x&&CAT.templates[x.templateId];
 if(!x||!MI.ids(st,'bag').includes(uid)||x.boundQuestId||x.stolen&&speechSkill(a)[0]==='Etiquette'||Object.values(st.equipment).includes(uid)||EN.lookup(uid)||x.affixes?.length||t.utility||t.furniture||t.transport||x.metadata?.cbMap||x.metadata?.poiDocument||x.metadata?.poiMagic)return false;
 const cost=prices(a,x.templateId,false);if(r.purse<cost)return false;const special=x.templateId==='MX-D-tonic'?'potions':x.templateId==='MX-I131'?'arrows':null;if(special&&r[special]>=(special==='potions'?4:32))return false;const props={materialId:x.materialId,variantId:x.variantId,currentCondition:x.currentCondition,maxCondition:x.maxCondition,identified:x.identified,charges:x.charges,metadata:x.metadata,stolen:x.stolen};const row=r.stock.find(v=>v[0]===x.templateId&&JSON.stringify(v[2]??{})===JSON.stringify(props));if(!special&&(row?row[1]>=64:r.stock.length>=32))return false;
 if(x.quantity>1)x.quantity--;else{st.inventories.bag.instanceIds=st.inventories.bag.instanceIds.filter(k=>k!==uid);delete st.instances[uid]}
 st.gold+=cost;st.revision++;st.inventories.bag.revision++;
 try{MI.validate(CAT,st)}catch(e){note(e.message);return false}EN.reconcile(s.inventoryState,st);s.inventoryState=st;spatialInvalidateInventory();
 if(special)r[special]++;else if(row)row[1]++;else r.stock.push([t.id,1,props]);r.purse-=cost;LV.used('Mercantile');updateHUD();checkpoint();return open(a,'barter')
}
function hire(a,k){
 const r=person(a),c=LVParley.contract(a),cap=Math.max(1,Math.min(8,1+Math.floor((Traits.get('Personality')-35)/20)+LVPerks.r('party'))),fee=wage(a);
 if(c||!connected(a)||!LVParley.friendly(a)||a.quest||a.summoned||a.boss||tpl(a).unique||r.disposition<65||s.skills[k]<30||Object.keys(s.advancement.companions).length>=cap||!pay(fee))return false;
 r.purse+=fee;r.surrender=false;s.advancement.companions[a.id]={cycle:a.cycle??0,skill:k,mode:'follow',p:pos(a),wage:fee,until:clock()+24};a.alert=false;interrupt(a);LV.used(k,3);checkpoint();note(a.name+' joins you for one day.');return open(a)
}
function wage(a){return 15+profile(a).level*3+hash(a.id+'|wage')%10}
function gift(a){const r=person(a);if(!connected(a)||!LVParley.friendly(a)||r.bribe>=10||r.disposition>=95||!pay(15))return false;r.bribe+=1;r.purse+=15;r.disposition=Math.min(100,r.disposition+9);LV.used('Mercantile');checkpoint();return open(a)}
function persuade(a,k){const r=person(a);if(!connected(a)||!LVParley.friendly(a)||!LVServices.once(k,'cb.persuade:'+life(a),.7,1))return false;
 const chance=socialChance(a,k);r.disposition=clamp(r.disposition+(Math.random()*100<chance?7:-3),0,100);checkpoint();return open(a)}
function directions(a){const site=lead(a);if(!site){note(a.name+' knows no mapped place nearby.');return open(a)}reveal(site,a.name);return open(a,'directions')}
function people(a){const c=globalThis.iw07Network?.census,rows=[];if(!c)return rows;for(const p of Object.values(c.people??{})){const place=c.sites[p.work];if(!place)continue;const d=N.flat([a.X,a.Y,a.Z],[place.x,place.y,place.z]);if(d<800)rows.push({p,place,d})}return rows.sort((x,y)=>x.d-y.d||x.p.name.localeCompare(y.p.name)).slice(0,8)}
function open(a,section='topics'){
 if(!canSpeak(a)||!connected(a))return false;
 const p=profile(a),r=person(a),ls=speechSkill(a),k=[...ls].sort((x,y)=>LVTree.effective(s,y)-LVTree.effective(s,x))[0],c=LVParley.contract(a),friendly=LVParley.friendly(a),canService=friendly&&r.disposition>=25,smart=p.smart;
 if(!r)return false;
 const service=()=>[
 ...(smart?[button('Barter',()=>open(a,'barter'),!canService),button('Train',()=>open(a,'train'),!canService)]:[]),
 ...(p.caster?[button('Buy spells',()=>{Craft.visit(a.name,r.disposition,()=>connected(a)&&LVParley.friendly(a)&&r.disposition>=25,taught(a));Craft.shop()},!canService)]:[]),
 button('Persuade',()=>open(a,'persuade'),!friendly)
 ].join(' ');
 function contents(){
  if(!friendly)return '<p>Sheathe your weapon first. A hostile creature may refuse your approach.</p>'+ls.map(l=>button(l==='Music'?'Play a soothing tune':'Speak '+esc(l)+' ('+socialChance(a,l)+'%)',()=>calm(a,l),s.ready)).join(' ');
  if(section==='train')return '<h3>Training</h3>'+serviceSkills(a).map(x=>button(esc(x)+' · '+s.skills[x]+'/'+limitSkill(a,x)+' · '+(8+Math.floor(s.skills[x]*.66))+'g',()=>train(a,x),!canService||s.skills[x]>=limitSkill(a,x)||s.gold<8+Math.floor(s.skills[x]*.66))).join('<br>');
  if(section==='barter'){
   const goods=[...r.stock.map((v,i)=>[String(i),v]),['tonic',['MX-D-tonic',r.potions]],['arrows',['MX-I131',r.arrows]]].filter(([,v])=>v[1]>0&&CAT.templates[v[0]]);
   const saleList=MI.ids(s.inventoryState,'bag').map(uid=>s.inventoryState.instances[uid]).filter(x=>!x.boundQuestId&&!Object.values(s.inventoryState.equipment).includes(x.uid)&&!EN.lookup(x.uid)&&!x.affixes?.length&&!CAT.templates[x.templateId].utility&&!CAT.templates[x.templateId].furniture&&!CAT.templates[x.templateId].transport&&!x.metadata?.cbMap&&!x.metadata?.poiDocument&&(!x.stolen||k==='Streetwise')).slice(0,18);
   return '<h3>Barter · '+r.purse+' gold available</h3>'+goods.map(([key,[id,n]])=>'<div class="trade-line">'+uiImage(materialIcon(iwThing(id)))+'<span>'+esc(CAT.templates[id].displayName)+' × '+n+'</span>'+button('Buy · '+prices(a,id,true)+'g',()=>buy(a,key),s.gold<prices(a,id,true))+'</div>').join('')+'<h3>Sell from pack</h3>'+saleList.map(x=>button(esc(materialName(x))+' · '+prices(a,x.templateId,false)+'g',()=>sale(a,x.uid),r.purse<prices(a,x.templateId,false))).join('<br>');
  }
  if(section==='persuade')return '<p>Show respect or bargain for their friendship. Disposition is a single value.</p>'+button('Admire / reason',()=>persuade(a,k))+button('Offer a gift · 15g',()=>gift(a),s.gold<15||r.bribe>=10);
  if(section==='directions'){const site=lead(a);return '<p>'+esc(site?site.name+' · X '+Math.round(site.entry[0])+' Z '+Math.round(site.entry[2])+' · marked on your map.':'No local lead.')+'</p>'}
  if(section==='people')return '<h3>People and buildings</h3>'+people(a).map(({p,place,d})=>'<p><strong>'+esc(p.name)+'</strong> · '+esc(p.role)+'<br>'+esc(place.name??place.role??'Workplace')+' · X '+Math.round(place.x)+' Z '+Math.round(place.z)+' · '+Math.round(d)+'m</p>').join('');
  return '<p>'+esc(tpl(a).lore)+'</p><div class="vtopics">'+[button('Ask about nearby places',()=>directions(a),!canService||!smart),button('People and buildings',()=>open(a,'people'),!canService||!smart),button('Ask about their profession',()=>open(a,'train'),!canService||!smart),
    ...(c?[button(c.mode==='follow'?'Wait here':'Follow me',()=>{c.mode=c.mode==='follow'?'wait':'follow';checkpoint();open(a)}),button('Pay another day · '+wage(a)+'g',()=>{if(pay(wage(a))){c.until=Math.max(c.until??clock(),clock())+24;c.unpaid=false;c.mode='follow';r.purse+=wage(a);checkpoint();open(a)}},s.gold<wage(a)),button('Release companion',()=>LVParley.release(a))]:[button('Hire for one day · '+wage(a)+'g',()=>hire(a,k),r.disposition<65||s.skills[k]<30||s.gold<wage(a)||a.boss||a.quest||tpl(a).unique)])].join('<br>')+'</div>'
 }
 windowUI('monsterTalk',esc(a.name)+' · '+esc(p.role),()=>'<div class="uaudience voices"><section><strong>'+esc(personality(a))+' · '+esc(k)+' '+s.skills[k]+' · '+a.hp+'/'+a.maxhp+' health</strong>'+contents()+(section!=='topics'?button('Topics',()=>open(a)):'')+'</section><aside><div class="ubar" style="--ink:#324a89;--fill:'+r.disposition+'%">Disposition '+Math.round(r.disposition)+' / 100</div><small>'+esc(tpl(a).factionId)+' · '+s.gold+' gold</small>'+(friendly?'<div class="vactions" aria-label="Services">'+service()+'</div>':'')+'<div class="vgoodbye">'+button('Goodbye',play)+'</div></aside></div>');return true
}
function harm(a){const r=person(a,false);if(r){r.disposition=Math.max(0,r.disposition-25);r.surrender=false}interrupt(a)}
function prepareGear(a){const p=profile(a);if(p?.human&&a.gear){const r=MaxxiaAncestry.raceById[p.race];if(r){for(const g of a.gear)if(!MaxxiaAncestry.allows(r,g.slot))g.equipped=false;if(!a.rhFitted){const b=MaxxiaAncestry.body(r);if(MaxxiaEngine.clearAt([a.x,a.y,a.z],b.height)){a.h=b.height;a.radius=b.radius;}a.rhFitted=true;}}}if(!p?.human||!p.projectile||!a.gear)return a;
 const add=id=>{if(!CAT.templates[id]||a.gear.some(g=>g.item.templateId===id))return;try{a.gear.push({item:MaxxiaItemCore.makeInstance(CAT,id,'uid:cb-preview:'+a.gear.length,{owner:'world'}),slot:'weapon',equipped:false})}catch{}};
 add('MX-I129');add('MX-D-sword');const r=person(a,false),modern=arcadeStock(a,r);a.gear=a.gear.filter(g=>!MaxxiaArcadeArsenal.profile(g.item)||g.item.templateId===modern?.d.id);if(modern)add(modern.d.id);const wanted=modern?.ready?modern.d.id:(r?.arrows??1)>0?'MX-I129':'MX-D-sword';for(const g of a.gear)if(g.slot==='weapon')g.equipped=g.item.templateId===wanted;return a
}
function status(a){return brains.get(life(a))?.mode??'idle'}
function animation(a){const b=brains.get(life(a));return {guard:b?.guardUntil>now,kind:b?.cast?'magic':b?.strike?.kind==='ranged'?'bow':b?.strike?.kind==='heavy'?'heavy':'strike',key:b?.cast?b.cast.key:b?.strike?.kind==='ranged'?'bow':b?.strike?.kind==='heavy'?'maul':'basic'}}
return Object.freeze({profile,person,personality,brain,state,validate,begin,combat,move,companion,interrupt,harm,adjustResource,reserve,flights,terrain,cleanup,canSpeak,parleyFriendly,speechSkill,open,calm,hire,train,buy,sale,lootRows,claim,claimed,bindRelic,planRelic,relicName,relicLore,validItem,readMap,lead,reveal,prepareGear,status,animation,profileStats:()=>({...metrics,brains:brains.size,shots:shots.length}),summonSpot(a){const b=brain(a);for(const v of [0,1.57,-1.57,3.14]){const q=[a.x+Math.cos(a.yaw+v)*2.1,a.y+1.2,a.z+Math.sin(a.yaw+v)*2.1],f=floor(a,q,3);if(f&&N.dist(f,player().p)>1.3)return f}return null}});
})();
globalThis.MaxxiaLivingBestiary=CB;
