// GF02C — local, bounded town life. The immutable census supplies homes/roles;
// the transient simulation owns only currently nearby residents, never edits
// quest bindings, and uses the same walking coordinates for render and dialogue.
const NPCSocial=(()=>{
 const hash=k=>{let h=2166136261;for(const c of String(k))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 const body={mode:'ground',radius:.24,height:1.68},flat=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
 const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
 const records=new Map(),pairs=new Map(),cooldown=new Map(),greetCooldown=new Map(),patrolPauses=new Map();let owner,census,elapsed=0,clock=0,lastBark=0,turn=0,streetTurn=0,serial=0,greeting=null,nextGreeting=0;
 const sayings={
  academy:[['Did you finish the reagent ledger?','Almost. The last samples need labeling.','Excellent. I will check the register.'],['I saw a strange light beyond the road.','Tell the Magister before you investigate.','I shall bring my lantern.'],['The apprentice left the lectern untidy again.','I will remind them at the next lesson.','Thank you.'],['A good ward is worth more than an expensive robe.','Only if you remember to cast it.','Fair point.']],
  arms:[['How was the last watch?','Quiet enough. I will not complain.','Keep your blade sharp anyway.'],['The recruits need more practice.','I heard the drill bell this morning.','Then they have no excuse.'],['Any trouble on the northern road?','Nothing that a good escort cannot handle.','Let us inform the Captain.']],
  trade:[['Have the new supplies arrived?','Not yet. The roads have been busy.','I had better count our stock.'],['What do you make of the market today?','People have gold but little patience.','The usual, then.'],['I am hoping for fresh bread later.','Try the ovens before sunset.','That sounds sensible.']],
  hidden:[['Anything worth noting?','Nothing I would discuss in the street.','Understood.'],['Are the records in order?','The important ones are safe.','Good. Leave them there.']],
  common:[['Good day to you.','And to you. May your road be easy.','Until next time.'],['Any news from the next settlement?','A caravan passed this morning. They looked tired.','I wonder what they saw.'],['The sky has been rather lovely.','It makes a pleasant change from dusty boots.','Indeed.'],['Have you seen the wildflowers by the road?','A herbalist was gathering them earlier.','I should have a look.'],['They say there are old ruins beyond the hills.','There always seem to be more than the maps show.','Best bring a torch.'],['I could use a quiet evening.','Then stay close to the hearth tonight.','That is good advice.'],['A traveler asked me for directions earlier.','There is always someone looking for a road.','At least the signs are useful.'],['How is your work coming along?','Steady. A little more to do before I rest.','Do not wear yourself out.'],['Someone left the gate open again.','Perhaps they were carrying too much.','That is what I shall tell myself.'],['It is a fine place to live, is it not?','Most days, yes.','Long may it remain so.']],
  night:[['The streets are quiet tonight.','Keep a lantern close all the same.','I will.'],['Not much longer until I retire.','Rest well when you do.','You too.']],
  morning:[['A good morning to you.','And a productive one, I hope.','Let us see what the day brings.'],['The first light is already coming through.','Time to get back to work then.','After breakfast, perhaps.']]
 };
 function dialogue(a,b,h,seed){
  const r=(a.role+' '+b.role+' '+a.faction+' '+b.faction).toLowerCase(),hour=((h%24)+24)%24;
  const group=/academy|magister|tutor/.test(r)?'academy':/guard|arms |captain|quartermaster/.test(r)?'arms':/unseen|covenant/.test(r)?'hidden':/merchant|smith|trader|vendor|shop/.test(r)?'trade':'common';
  const pool=hash(seed)%5===0?(hour<6||hour>=18.5?sayings.night:hour<10?sayings.morning:sayings.common):sayings[group];
  return pool[hash(seed+':line')%pool.length].slice(0,2+hash(seed+':reply')%2);
 }
 function routine(id,hour){
  const h=((hour%24)+24)%24,roll=hash(id+':'+Math.floor(hour))%100;
  if(h<6||h>=22)return {name:'rest',radius:1.6,duty:roll<20};
  if(h>=11&&h<14)return {name:'midday stroll',radius:5.5,duty:roll<80};
  if(h>=18)return {name:'evening stroll',radius:4.5,duty:roll<70};
  return {name:'at work',radius:3.2,duty:roll<65};
 }
 function reset(){records.clear();pairs.clear();cooldown.clear();greetCooldown.clear();patrolPauses.clear();greeting=null;elapsed=clock=lastBark=turn=streetTurn=serial=nextGreeting=0}
 const hour=()=>globalThis.MaxxiaSolarClock?.time(s)??s?.hours??12;
 function resolve(id,X,Y,Z,yaw){const r=records.get(id);return r&&!r.patrol&&(!r.street||StreetLife.daylight(hour()))?[...r.p,r.yaw]:[X,Y,Z,greeting?.id===id&&r?r.yaw:yaw]}
 // Display follows a certified, already-traversed native segment at render
 // rate rather than jumping between the 0.16s collision updates.
 function visual(id){const r=records.get(id);if(!r||r.street&&!StreetLife.daylight(hour()))return null;
  if(r.patrol)return {p:null,yaw:greeting?.id===id?r.yaw:undefined,speed:busy(id)?0:1.35};
  const m=r.motion;if(!m)return {p:r.p.slice(),yaw:r.yaw,speed:0};
  const f=Math.max(0,Math.min(1,(clock-m.at)/m.duration));
  const yaw=busy(id)?r.yaw:m.yaw+Math.atan2(Math.sin(r.yaw-m.yaw),Math.cos(r.yaw-m.yaw))*Math.min(1,f*2);
  return {p:m.from.map((x,i)=>x+(r.p[i]-x)*f),yaw,speed:f<1?m.speed:r.walking?m.speed:0};
 }
 function walked(r,next,delta){const from=r.p.slice(),speed=flat(from,next)/Math.max(.01,delta);r.motion={from,yaw:r.yaw,at:clock,duration:Math.max(.10,Math.min(.42,delta)),speed};r.yaw=Math.atan2(next[0]-from[0],next[2]-from[2]);r.p=next;r.walking=true}
 function patrolClock(id,time){const p=patrolPauses.get(id);return p?(p.at??time)-p.offset:time}
 function stopGreeting(){if(!greeting)return;const p=patrolPauses.get(greeting.id);if(p?.at!=null){p.offset+=iwPatrolTime-p.at;p.at=null}greeting=null}
 function beginGreeting(r){if(r.patrol){let p=patrolPauses.get(r.id);if(!p){if(patrolPauses.size>=256)patrolPauses.delete(patrolPauses.keys().next().value);p={offset:0,at:null};patrolPauses.set(r.id,p)}p.at=iwPatrolTime}}
 function walking(id){return !!records.get(id)?.walking}
 function head(r){return [r.p[0],r.p[1]+1.58,r.p[2]]}
 function busy(id){if(greeting?.id===id)return true;for(const a of pairs.values())if(a.ids.includes(id))return true;return false}
 function greetingLine(r,h){
  const hour=((h%24)+24)%24,role=(r.person.role+' '+r.person.faction).toLowerCase();
  const lines=hour<6||hour>=18.5?['Good evening, traveller.','Walk with a lantern tonight.','A quiet night to you.']:hour<11?['Good morning, traveller!','May the day treat you well.','A fine day to be out and about.']:
   /academy|magister|tutor/.test(role)?['Welcome, scholar.','May your studies bear fruit.','Good day, seeker of knowledge.']:
   /guard|arms |captain|quartermaster/.test(role)?['Safe travels, citizen.','Keep to the marked roads.','The watch wishes you well.']:
   ['Greetings, traveller.','Good day to you!','May your journey be pleasant.','Welcome to our town.','Well met, friend.','A pleasure to see a new face.','Mind the road beyond the gate.','Fine weather for a stroll, is it not?'];
  return lines[hash(r.id+':greeting:'+Math.floor(h)+serial++)%lines.length]
 }
 function startStreet(v,e,player,stepActors){
  const route=v.p.streetRoute,sample=v.p.streetSample,L=route.points.length,candidates=[{p:v.home,index:sample.index,next:sample.next}];
  for(let k=0;k<6;k++)for(const sign of [-1,1]){const i=(sample.index+L+sign*k)%L;candidates.push({p:route.points[i],index:i,next:(i+1)%L})}
  for(const a of candidates){
   if(flat(a.p,player)<.72||stepActors.some(r=>r.id!==v.id&&dist(r.p,a.p)<.7))continue;
   const good=e.groundRoute(a.p,a.p,body);if(good&&Math.abs(good[1]-route.points[0][1])<1)return {p:good,yaw:v.yaw,street:{route,last:a.index,next:a.next,dir:1,fails:0,wait:0}}
  }
  return null
 }
 function stepStreet(r,e,delta,actors,player){
  const t=r.street,pts=t.route.points,L=pts.length;
  if(t.wait>clock){r.walking=false;return}
  let goal=pts[t.next],d=flat(r.p,goal);
  if(d<.10){t.last=t.next;t.next=(t.next+t.dir+L)%L;goal=pts[t.next];d=flat(r.p,goal);}
  if(d<.001){r.walking=false;return}
  const f=Math.min(1,delta*t.route.speed/d),target=r.p.map((v,i)=>v+(goal[i]-v)*f);
  const occupied=flat(target,player)<.68&&Math.abs(target[1]-player[1])<1.5||actors.some(q=>q!==r&&flat(target,q.p)<.58&&Math.abs(target[1]-q.p[1])<1.5);
  const next=occupied?null:e.groundRoute(r.p,target,body);
  if(!next){r.walking=false;t.fails++;t.wait=clock+.30;if(t.fails>=5){t.dir=-t.dir;t.next=t.last;t.fails=0;t.wait=clock+.7}return}
  t.fails=0;walked(r,next,delta);
 }
 function tick(dt){
  if(owner!==s||census!==globalThis.iw07Network?.census){reset();owner=s;census=globalThis.iw07Network?.census}
  if(!s||page!=='play'||!iwActive()||s.loc!=='island'||!census)return;
  clock+=Math.min(.25,Math.max(0,dt));elapsed+=dt;if(elapsed<.16)return;
  const step=Math.min(.3,elapsed);elapsed=0;
  const e=MaxxiaEngine,player=e.position().feet,near=[];
  iw11Nearby((id,p,x,y,z,yaw,d)=>{if(d<(p.streetRoute?38:29)&&!GQ.overlay(id))near.push({id,p,home:[x,y,z],yaw,d})},null,true);
  near.sort((a,b)=>a.d-b.d||a.id.localeCompare(b.id));const live=new Set();
  const visible=[...near.filter(v=>v.p.streetRoute).slice(0,36),...near.filter(v=>!v.p.streetRoute).slice(0,36)];
  for(const v of visible){
   live.add(v.id);let r=records.get(v.id);
   if(r&&!!r.street!==!!v.p.streetRoute){if(greeting?.id===r.id)stopGreeting();records.delete(v.id);r=null}
   if(!r){
    if(v.p.radiant){let chosen=null;for(const [dx,dz] of [[0,0],[.7,0],[-.7,0],[0,.7],[0,-.7],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]]){const q=[v.home[0]+dx,v.home[1],v.home[2]+dz];if(flat(q,player)<.65||[...records.values()].some(a=>flat(q,a.p)<.58&&Math.abs(q[1]-a.p[1])<1.4))continue;const good=e.groundRoute(q,q,body);if(good){chosen=good;break;}}if(!chosen)continue;v.home=chosen;}
    let street=null;
    if(v.p.streetRoute){street=startStreet(v,e,player,[...records.values()]);if(!street)continue}
    r={id:v.id,person:v.p,home:street?v.p.streetRoute.points[0].slice():v.home.slice(),p:street?street.p:v.home.slice(),yaw:street?street.yaw:v.yaw,street:street?.street,patrol:!!v.p.patrol,next:clock+.4+(hash(v.id)%40)/10,walking:false,goal:null,lastMove:clock};records.set(v.id,r)
   }
   r.person=v.p;if(r.patrol){r.p=v.home;r.yaw=v.yaw}
  }
  for(const [id,r] of records)if(!live.has(id)){records.delete(id);cooldown.delete(id);if(greeting?.id===id)stopGreeting()}
  for(const [k,a] of pairs){const x=records.get(a.ids[0]),y=records.get(a.ids[1]);if(!x||!y||dist(x.p,y.p)>4.6||clock>=a.end)pairs.delete(k)}
  const actors=[...records.values()],streetActors=actors.filter(r=>r.street),localActors=actors.filter(r=>!r.street);
  if(greeting){const r=records.get(greeting.id);if(!r||clock>=greeting.end||dist(player,r.p)>4.8)stopGreeting();else{r.yaw=Math.atan2(player[0]-r.p[0],player[2]-r.p[2]);r.walking=false}}
  for(const [id,t] of greetCooldown)if(t<=clock&&!records.has(id))greetCooldown.delete(id);
  // A separate round-robin budget keeps street citizens moving even when
  // several tightly packed shops contain ordinary station-based NPCs.
  for(let j=0;j<Math.min(16,streetActors.length);j++){
   const r=streetActors[(streetTurn+j)%streetActors.length];if(busy(r.id)){r.walking=false;r.lastMove=clock;continue}
   const delta=Math.min(.5,Math.max(step,clock-r.lastMove));r.lastMove=clock;stepStreet(r,e,delta,actors,player)
  }
  streetTurn=(streetTurn+16)%Math.max(1,streetActors.length);
  // Existing station-bound residents retain their small local routines.
  if(localActors.length)for(let j=0;j<Math.min(8,localActors.length);j++){
   const r=localActors[(turn+j)%localActors.length];if(r.patrol||busy(r.id)){r.walking=false;r.lastMove=clock;continue}
   if(r.person.radiant){const delta=Math.min(.42,Math.max(step,clock-r.lastMove));r.lastMove=clock;if(r.raFaultUntil>clock){r.walking=false;continue;}try{globalThis.MaxxiaRadiant?.step(r,e,delta,actors,player,clock,walked);}catch(error){r.raPath=null;r.raSearch=null;r.raFaultUntil=clock+5;r.raRetry=clock+5;r.walking=false;CityFrameSafety.report('resident route',error,r.id);}continue;}
   if(!StreetLife.daylight(hour())){r.p=r.home.slice();r.motion=null;r.walking=false;r.goal=null;r.lastMove=clock;continue}
   const delta=Math.min(.42,Math.max(step,clock-r.lastMove));r.lastMove=clock;
   const plan=routine(r.id,hour()),radius=plan.radius;
   if(!r.goal&&clock>=r.next){
    const seed=hash(r.id+':'+Math.floor(s.hours)+':'+r.next.toFixed(2));
    let target=r.home.slice();
    const a=seed/4294967296*Math.PI*2,l=1.2+(seed%100)/100*Math.max(0,radius-1.2),place=census.sites[r.person.work];
    let doorway=null;
    // At lunch and after work, some townsfolk step into their own doorstep
    // or the adjacent street, returning to their duty station shortly after.
    if(plan.duty){
     target=[r.home[0]+Math.cos(a)*l,r.home[1],r.home[2]+Math.sin(a)*l];
     if(plan.name!=='at work'&&plan.name!=='rest'&&/^[-0-9]+,[-0-9]+$/.test(r.person.work||'')&&place&&seed%3===0){
      const outside=[place.x+.5,place.y,place.z+.5];
      if(flat(outside,r.home)<=5.8){
       target=outside;doorway=[place.x+place.vx,place.y,place.z+place.vz];
      }
     }
    }else if(place&&/^[-0-9]+,[-0-9]+$/.test(r.person.work||''))doorway=[place.x+place.vx,place.y,place.z+place.vz];
    r.next=clock+3+(seed%50)/10;
    if(flat(target,r.p)>.45){
     const good=e.groundRoute(r.p,target,body);
     if(good&&Math.abs(good[1]-r.home[1])<1.25)r.goal=good;
     else if(doorway&&flat(r.p,[doorway[0]+.5,doorway[1],doorway[2]+.5])<4&&e.mxRead){
      const net=UT.network(),door=net.get(doorway);
      // Only ordinary wooden doors at this resident's own place of work;
      // never operate a dungeon lock or a quest mechanism.
      if(door?.kind==='wooddoor'&&door.control==='either'&&!door.toggle&&!door.value){net.use(doorway);r.next=clock+.8;}
     }
    }
   }
   if(!r.goal){r.walking=false;continue}
   const d=flat(r.p,r.goal);
   if(d<.13){r.goal=null;r.walking=false;continue}
   const f=Math.min(1,delta*.95/d),target=r.p.map((x,i)=>x+(r.goal[i]-x)*f);
   if(flat(target,r.home)>6||flat(target,player)<.62&&Math.abs(target[1]-player[1])<1.4||actors.some(q=>q!==r&&flat(q.p,target)<.58&&Math.abs(q.p[1]-target[1])<1.4)){
    r.goal=null;r.walking=false;continue;
   }
   const next=e.groundRoute(r.p,target,body);
   if(!next){r.goal=null;r.walking=false;continue}
   walked(r,next,delta);
  }
  turn=(turn+8)%Math.max(1,localActors.length);
  // Greet the actual player once per encounter. Pause the walk and face
  // the player; short, local speech is occluded by the same native ray.
  if(!greeting&&clock>=nextGreeting){
   const eye=e.position().eye,candidate=actors.filter(r=>dist(player,r.p)<3.45&&dist(player,r.p)>.72&&!busy(r.id)&&(greetCooldown.get(r.id)||0)<=clock)
    .sort((a,b)=>dist(player,a.p)-dist(player,b.p)).find(r=>e.navigationRay(head(r),eye)&&(!Traits.sneak()||Interaction.seesPlayer({position:r.p,yaw:r.yaw})));
   if(candidate){
    const line=greetingLine(candidate,hour());greeting={id:candidate.id,ids:[candidate.id],lines:[line],start:clock,end:clock+2.15};beginGreeting(candidate);
    candidate.yaw=Math.atan2(player[0]-candidate.p[0],player[2]-candidate.p[2]);candidate.walking=false;candidate.goal=null;
    greetCooldown.set(candidate.id,greeting.end+3);nextGreeting=greeting.end+.35
   }
  }
  // Ambient, local conversations, one speaker at a time. Never talk through
  // walls, never consume quest dialogue, and avoid crowds of overlapping text.
  if(clock-lastBark>=1.4&&pairs.size<2){lastBark=clock;
   outer:for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){
    const a=actors[i],b=actors[j],d=dist(a.p,b.p);if(a.patrol||b.patrol||d<.65||d>3.7||dist(player,a.p)>18||busy(a.id)||busy(b.id)||(cooldown.get(a.id)||0)>clock||(cooldown.get(b.id)||0)>clock)continue;
    if(hash(a.id+':'+b.id+':'+Math.floor(clock/1.4))%4!==0||!e.navigationRay(head(a),head(b)))continue;
    const lines=globalThis.MaxxiaRadiant?.gossip(a.id,b.id)??dialogue(a.person,b.person,s.hours,a.id+b.id+serial++),key=a.id+'|'+b.id;
    pairs.set(key,{ids:[a.id,b.id],lines,start:clock,end:clock+lines.length*3.8});
    a.goal=b.goal=null;a.walking=b.walking=false;a.yaw=Math.atan2(b.p[0]-a.p[0],b.p[2]-a.p[2]);b.yaw=a.yaw+Math.PI;
    cooldown.set(a.id,clock+30+hash(a.id)%35);cooldown.set(b.id,clock+30+hash(b.id)%35);break outer
   }
  }
 }
 function bubbles(c,w,h){
  if(!s||!pairs.size&&!greeting||page!=='play'||!iwActive())return;
  const e=MaxxiaEngine,eye=e.position().eye,cam=presentationCamera(),used=[];
  c.save();const font=Math.max(11,Math.round(h/46));c.font=font+'px Georgia';c.textBaseline='middle';
  for(const q of [...(greeting?[greeting]:[]),...pairs.values()]){
   const i=Math.floor((clock-q.start)/3.8),r=records.get(q.ids[i%q.ids.length]);if(!r||!q.lines[i])continue;
   const v=visual(r.id)?.p??r.p,p=[v[0],v[1]+1.96,v[2]],a=MC10.project(p,cam,w,h);if(!a||a[2]>19||a[0]<20||a[0]>w-20||a[1]<20||a[1]>h-30||!e.navigationRay(eye,head(r)))continue;
   const lines=[''];for(const word of q.lines[i].split(' ')){const n=lines.length-1,t=(lines[n]+' '+word).trim();if(c.measureText(t).width>Math.min(190,w*.28)&&lines[n])lines.push(word);else lines[n]=t}
   const bw=Math.max(...lines.map(t=>c.measureText(t).width))+18,bh=lines.length*(font+4)+12,x=Math.max(5,Math.min(w-bw-5,a[0]-bw/2)),y=Math.max(5,a[1]-bh-17);
   if(used.some(b=>x<b.x+b.w&&x+bw>b.x&&y<b.y+b.h&&y+bh>b.y))continue;used.push({x,y,w:bw,h:bh});
   c.fillStyle='#fff1cc';c.strokeStyle='#35281b';c.lineWidth=2;c.beginPath();c.roundRect(x,y,bw,bh,6);c.fill();c.stroke();
   const tail=Math.max(x+8,Math.min(x+bw-8,a[0]));c.beginPath();c.moveTo(tail-6,y+bh-1);c.lineTo(a[0],a[1]-1);c.lineTo(tail+6,y+bh-1);c.closePath();c.fill();c.stroke();
   c.fillStyle='#372a1c';c.textAlign='center';for(let j=0;j<lines.length;j++)c.fillText(lines[j],x+bw/2,y+8+(j+.5)*(font+4));
  }
  c.restore()
 }
 function rebuke(id,line){const r=records.get(id);if(!r)return;stopGreeting();greeting={id,ids:[id],lines:[line],start:clock,end:clock+3.8};r.yaw=Math.atan2(s.x-r.p[0],s.y-r.p[2]);greetCooldown.set(id,clock+4)}
 return {radiantPosition:id=>{const r=records.get(id);return r?.person?.radiant?r.p.slice():null},rebuke,tick,resolve,visual,patrolClock,walking,bubbles,routine,dialogue,resetLocal:reset,streetPose:id=>{const r=records.get(id);return r?.street?{p:r.p.slice(),yaw:r.yaw}:null},current:id=>records.get(id)?.p.slice()??StreetLife.position(id,iwPatrolTime,hour()),bodies:(p,range=5)=>[...records.values()].filter(r=>flat(r.p,p)<range&&Math.abs(r.p[1]-p[1])<3).map(r=>({feet:r.p.slice(),height:1.72})),inspect:()=>({clock,residents:[...records.values()].map(r=>({id:r.id,p:r.p.slice(),home:r.home.slice(),walking:r.walking,goal:r.goal?.slice(),activity:r.person.radiant?r.person.raGoal?.activity:r.street?'street walk':routine(r.id,s?.hours??0).name,street:!!r.street,routeLength:r.street?.route.points.length||0,yaw:r.yaw})),conversations:[...pairs.values()].map(q=>({...q})),greeting:greeting?{...greeting}:null})}
})();
globalThis.MaxxiaNPCSocial=NPCSocial;
