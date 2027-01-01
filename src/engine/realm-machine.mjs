// RL04–RL08. Persistent fictional political simulation and journey ledger.
// Each title has a legal dynasty, a current holder, and a controller. No
// operation restamps terrain. Cargo is reserved once, delivered once.
import {itinerary} from './routes.mjs?v=LW07A';
import {estateHash as hash} from './estate-layout.mjs';
export const GRAIN='AL-F01-01',CABBAGE='MX-UT07C2-cabbage',BREAD='MX-UT05-bread',FLOUR='MX-UT05-flour',IRON='MX-CR02-iron',CLOTH='MX-CR02-cloth',HONEY='MX-UT07C4-honey',WOOD='MX-CR02-plank';
export const GOODS=[GRAIN,CABBAGE,BREAD,FLOUR,IRON,CLOTH,HONEY];
export const PRICES={[GRAIN]:2,[CABBAGE]:2,[BREAD]:4,[FLOUR]:3,[IRON]:12,[CLOTH]:8,[HONEY]:6};
export const RANKS=['Petitioner','Retainer','Sworn officer','Landed retainer','Claimant','Great lord'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),int=v=>Number.isSafeInteger(v)&&v>=0,object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const pair=(a,b)=>[a,b].sort().join('|');
export const defMap=g=>Object.fromEntries((g?.realms?.titles??g?.titles??[]).map(d=>[d.id,d]));
export const alive=(v,id)=>id==='player'||!v.people[id]?.dead;
export function personState(v,id){return v.people[id]??=( {hp:100,dead:false} )}
export function emptyRealmState(graph,time=0){
 const v={version:1,clock:Math.max(0,Number(time)||0),day:Math.floor(Math.max(0,Number(time)||0)/24),lastHour:Math.floor(Math.max(0,Number(time)||0)),next:1,titles:{},people:{},relations:{},standing:{},journeys:[],receipts:{},events:[],contracts:{},recognition:{},playerClaims:{},playerHouse:null,war:{},taxed:{},discovered:{}};
 for(const d of graph.realms.titles){
  const scale=[8,4,2,1][d.rank],seed=hash(d.id+graph.seed);
  v.titles[d.id]={holder:d.people[0].id,legal:d.id,control:d.id,overlord:d.parent,legitimacy:80+seed%21,loyalty:65+(seed>>>7)%36,gold:scale*180+seed%170,stock:{[GRAIN]:scale*18,[BREAD]:scale*10,[CLOTH]:scale*3},force:scale*8+seed%11,status:'stable',vacantAt:null,claimants:d.people.slice(1,3).map(p=>p.id),lastSuccession:0,tax:12,materialized:false,...(d.rank===0?{regnal:19}:{}),officers:{},history:[{hour:Math.floor(Math.max(0,time)),holder:d.people[0].id,control:d.id,reason:'founding charter'}],alliances:[],embargoes:[]};
 }
 return v;
}
export function event(v,type,title,detail,other=null){const row={hour:Math.floor(v.clock),type,title,detail:String(detail).slice(0,220),other};v.events.push(row);if(v.events.length>180)v.events.splice(0,v.events.length-180);return row}
export function relationship(v,defs,a,b){
 if(a===b)return 100;if(!a||!b||!defs[a]||!defs[b])return 0;
 const k=pair(a,b);if(Object.hasOwn(v.relations,k))return v.relations[k];
 const A=defs[a],B=defs[b],h=hash(k)%31-15;
 if(v.titles[a]?.overlord===b||v.titles[b]?.overlord===a)return 65+h;
 if(A.rivals?.includes(b)||B.rivals?.includes(a))return -35+h;
 if(A.province===B.province)return 18+h;return h;
}
export function adjustRelation(v,defs,a,b,n,reason){
 if(a===b||!defs[a]||!defs[b]||!Number.isFinite(n))return false;
 const k=pair(a,b),old=relationship(v,defs,a,b),next=clamp(Math.round(old+n),-100,100);v.relations[k]=next;
 if((old<0)!==(next<0)||Math.abs(n)>=15)event(v,'diplomacy',a,reason+': '+next,b);
 return true;
}
export function standing(v,id){return v.standing[id]??=( {rep:0,member:false,rank:0,served:0,joined:null} )}
export function playerRep(v,defs,id,amount,reason){
 if(!defs[id]||!Number.isFinite(amount))return false;
 const a=standing(v,id);a.rep=clamp(a.rep+Math.round(amount),-100,100);
 // Only materially related factions react. A sworn enemy penalizes service.
 for(const d of Object.values(defs))if(d.id!==id&&relationship(v,defs,id,d.id)<=-45){const b=standing(v,d.id);b.rep=clamp(b.rep+(amount<0?1:-1)*Math.ceil(Math.abs(amount)*.40),-100,100);if(b.member&&b.rep<-45){b.member=false;b.rank=0;event(v,'expulsion',d.id,'Player expelled for aiding a blood enemy',id)}}
 event(v,'player reputation',id,reason+' ('+a.rep+')');return true;
}
export function join(v,defs,id){if(!defs[id])return false;const a=standing(v,id);if(a.member||a.rep<0)return false;a.member=true;a.joined=Math.floor(v.clock);a.rank=1;event(v,'allegiance',id,'Player sworn into the household');return true}
export function resign(v,id){const a=standing(v,id);if(!a.member)return false;a.member=false;a.rank=0;event(v,'allegiance',id,'Player resigned');return true}
export function promote(v,id){const a=standing(v,id);if(!a.member||a.rank>=5||a.rep<[0,12,28,48,70,100][a.rank]||a.served<a.rank)return false;a.rank++;event(v,'promotion',id,'Player elevated to '+RANKS[a.rank]);return true}
export function addStock(t,item,n){if(!t||!GOODS.includes(item)||!int(n))return false;const a=t.stock[item]??0;if(a+n>800||Object.values(t.stock).reduce((s,q)=>s+q,0)+n>2400)return false;t.stock[item]=a+n;return true}
export function takeStock(t,item,n){if(!t||!int(n)||(t.stock[item]??0)<n)return false;t.stock[item]-=n;if(!t.stock[item])delete t.stock[item];return true}
export function hurtPerson(v,defs,id,amount,source='player'){
 const d=Object.values(defs).find(q=>q.people.some(p=>p.id===id));if(!d||!Number.isFinite(amount)||amount<=0)return 0;
 const p=personState(v,id);if(p.dead)return 0;const n=Math.min(p.hp,Math.max(1,Math.round(amount)));p.hp-=n;
 if(p.hp===0){
  p.dead=true;p.deathHour=Math.floor(v.clock);event(v,'death',d.id,d.people.find(q=>q.id===id)?.name+' died',source);
  const t=v.titles[d.id];t.claimants=t.claimants.filter(q=>q!==id);
  if(t.holder===id){t.holder=null;t.status='vacant';t.vacantAt=v.clock;t.legitimacy=Math.max(0,t.legitimacy-25);t.loyalty=Math.max(0,t.loyalty-8);recordTitle(v,t,'death');event(v,'vacancy',d.id,'The title is vacant; the estate and treasury remain.');}
  if(source==='player')playerRep(v,defs,d.id,-35,'Killing a household member');
 }return n;
}
export function succession(v,defs,id,force=false){
 const d=defs[id],t=v.titles[id];if(!d||t.holder!==null||!force&&v.clock-(t.vacantAt??v.clock)<6)return false;
 const candidates=d.people.filter(p=>alive(v,p.id)&&p.slot!==0&&p.slot<=5);
 const score=p=>d.mode==='hereditary'?p.claim*10+p.merit:d.mode==='seniority'?p.age*2+p.claim*.2:d.mode==='merit'?p.merit*3+p.claim*.15:d.mode==='hive'?p.claim*3+p.merit:hash(id+'|'+p.id+'|'+Math.floor(v.clock/24))%65+p.merit*.8+p.claim*.4;
 candidates.sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
 if(!candidates.length){t.status='contested';t.claimants=d.rivals.map(r=>v.titles[r]?.holder).filter(id=>id&&alive(v,id));event(v,'extinct dynasty',id,'No living household successor; rival rights are contested');t.vacantAt=v.clock;return false}
 const winner=candidates[0],runner=candidates[1],narrow=runner&&score(winner)-score(runner)<(d.mode==='hereditary'?18:14);
 t.holder=winner.id;t.status=narrow||t.legitimacy<55||t.control!==t.legal?'contested':'stable';t.claimants=candidates.slice(1,4).map(q=>q.id);t.legitimacy=clamp(t.legitimacy+(narrow?5:18),0,100);t.lastSuccession=Math.floor(v.clock);t.vacantAt=null;
 if(d.rank===0)t.regnal=(t.regnal??19)+1;recordTitle(v,t,'succession');event(v,'succession',id,winner.name+' recognized by '+d.custom+' · '+t.status);return true;
}
export function recognize(v,defs,province,title){
 const d=defs[province],a=standing(v,province);if(!d||d.rank!==1||!defs[title]||!a.member||a.rep<65)return false;
 v.recognition[province]=title;event(v,'recognition',province,'Recognized the player’s claim',title);return true;
}
export function petitionClaim(v,defs,id){
 const d=defs[id],a=standing(v,id),t=v.titles[id];if(!d||d.rank===0||!a.member||a.rank<3||a.rep<46||!['vacant','contested'].includes(t.status))return false;
 v.playerClaims[id]={at:Math.floor(v.clock),recognized:false};event(v,'claim filed',id,'Player filed a formal title claim');return true;
}
export function grantClaim(v,defs,id){
 const d=defs[id],t=v.titles[id],a=standing(v,id);if(!d||!t||a.rank<4||a.rep<65||!v.playerClaims[id]||!['vacant','contested'].includes(t.status))return false;
 const parent=d.parent?standing(v,d.parent):null;if(parent&&(!parent.member||parent.rep<50))return false;
 t.holder='player';t.control=d.id;t.status='stable';t.legitimacy=70;t.vacantAt=null;v.playerClaims[id].recognized=true;a.rank=5;
 recordTitle(v,t,'lawful grant');event(v,'title granted',id,'The player was recognized as lawful holder');return true;
}
export function claimEmpire(v,defs){
 const d=Object.values(defs).find(q=>q.rank===0),t=d&&v.titles[d.id];if(!t||!['vacant','contested'].includes(t.status)||!Object.values(defs).some(q=>q.rank===1&&v.titles[q.id]?.holder==='player'))return false;
 const votes=Object.values(v.recognition).filter(q=>q===d.id).length;if(votes<7)return false;
 t.holder='player';t.control=d.id;t.status='stable';t.vacantAt=null;t.legitimacy=75;t.regnal=(t.regnal??19)+1;recordTitle(v,t,'imperial accession');event(v,'imperial accession',d.id,'Recognized by '+votes+' provinces');return true;
}
export function foundHouse(v,defs,name,entry,overlord){
 const d=defs[overlord],a=standing(v,overlord);if(v.playerHouse||!d||a.rank<3||a.rep<40||!Array.isArray(entry)||entry.length!==3||!entry.every(Number.isFinite)||!String(name).trim())return false;
 const id='rl.player.house',name0=String(name).trim().slice(0,60);v.playerHouse={id,name:name0,entry:entry.slice(),overlord,rank:3,radius:90,gold:0,stock:{},created:Math.floor(v.clock),recognized:true};
 v.titles[id]={holder:'player',legal:id,control:id,overlord,legitimacy:60,loyalty:80,gold:0,stock:{},force:0,status:'stable',vacantAt:null,claimants:[],lastSuccession:Math.floor(v.clock),tax:0,materialized:false,officers:{},history:[{hour:Math.floor(v.clock),holder:'player',control:id,reason:'new charter'}],alliances:[],embargoes:[]};
 v.standing[id]={rep:100,member:true,rank:5,served:0,joined:Math.floor(v.clock)};
 event(v,'house founded',overlord,v.playerHouse.name+' recognized as a new knightly household');return true;
}
// The title ledger keeps past occupants even after a war or a new accession.
function recordTitle(v,t,reason){const h=t.history??=[];h.push({hour:Math.floor(v.clock),holder:t.holder,control:t.control,reason});if(h.length>100)h.shift()}
export function setLevy(v,id,n){const t=v.titles[id];if(!t||t.holder!=='player'||!int(n)||n>24)return false;t.tax=n;t.loyalty=clamp(t.loyalty+(n>12?-6:3),0,100);event(v,'levy',id,'Harvest levy set to '+n);return true}
export function appoint(v,defs,id,person,office){const t=v.titles[id],d=defs[id];if(!t||t.holder!=='player'||!d?.people.some(q=>q.id===person)||!alive(v,person)||!['Steward','Marshal','Chancellor','Treasurer'].includes(office))return false;(t.officers??={})[office]=person;event(v,'appointment',id,office+' appointed',person);return true}
export function buyTitle(v,defs,id){const t=v.titles[id],d=defs[id],p=standing(v,id);if(!t||d?.rank!==3||p.rank<4||p.rep<75||t.status!=='stable'||t.holder==='player')return false;t.holder='player';t.legitimacy=70;t.status='stable';p.rank=5;recordTitle(v,t,'purchased charter');event(v,'charter purchase',id,'Household transferred by charter');return true}
export function diplomacy(v,defs,id,other,kind){const t=v.titles[id];if(!t||t.holder!=='player'||!defs[other]||id===other)return false;
 const a=t.alliances??=[],b=t.embargoes??=[],relation=relationship(v,defs,id,other);
 if(kind==='alliance'){if(relation<25||a.includes(other)||t.gold<70)return false;a.push(other);t.gold-=70;adjustRelation(v,defs,id,other,15,'Formal alliance');}
 else if(kind==='embargo'){if(b.includes(other))return false;b.push(other);adjustRelation(v,defs,id,other,-18,'Trade embargo');}
 else if(kind==='end embargo'){if(!b.includes(other))return false;b.splice(b.indexOf(other),1);adjustRelation(v,defs,id,other,8,'Embargo lifted');}
 else if(kind==='war'){if(v.war[pair(id,other)])return false;v.war[pair(id,other)]={a:id,b:other,since:Math.floor(v.clock)};adjustRelation(v,defs,id,other,-50,'Declared war');}
 else if(kind==='peace'){if(!v.war[pair(id,other)]||t.gold<35)return false;t.gold-=35;delete v.war[pair(id,other)];adjustRelation(v,defs,id,other,25,'Peace negotiated');}
 else return false;event(v,'diplomacy',id,kind,other);return true;
}
export function supportClaim(v,defs,id,person){const t=v.titles[id],d=defs[id],p=standing(v,id);if(!t||!d||!p.member||p.rank<2||!t.claimants.includes(person)||!alive(v,person)||t.status==='stable')return false;
 t.holder=person;t.status='contested';t.legitimacy=clamp(t.legitimacy+8,0,100);t.vacantAt=null;recordTitle(v,t,'recognized pretender');playerRep(v,defs,id,8,'Backed a claimant');event(v,'claim backed',id,person);return true}
export function recruit(v,id,n){const t=v.titles[id];if(!t||t.holder!=='player'||!int(n)||n<1||n>10||t.gold<n*25||t.force+n>120)return false;t.gold-=n*25;t.force+=n;event(v,'muster',id,'Recruited '+n+' retainers');return true}
function travelGraph(graph,from,to,exclude=-1){
 const src=graph.nodes.findIndex(n=>n.id===from),dst=graph.nodes.findIndex(n=>n.id===to);if(src<0||dst<0||src===dst)return [];
 // Dijkstra over real roads/air/ferry connections; no instant guild portal.
 const cost=graph.nodes.map(()=>Infinity),prev=[],open=new Set();cost[src]=0;open.add(src);
 while(open.size){let u=[...open].sort((a,b)=>cost[a]-cost[b])[0];open.delete(u);if(u===dst)break;
  for(let i=0;i<graph.edges.length;i++){const e=graph.edges[i];if(i===exclude||e.service==='Guild portal')continue;const w=e.i===u?e.j:e.j===u?e.i:-1;if(w<0)continue;const n=cost[u]+Math.max(1,e.hours);if(n<cost[w]){cost[w]=n;prev[w]={edge:i,from:u,to:w};open.add(w)}}
 }
 if(!prev[dst])return [];const legs=[];for(let u=dst;u!==src;u=prev[u].from)legs.unshift(prev[u]);return legs;
}
const pathCache=new WeakMap();
function legPath(graph,leg){
 let memo=pathCache.get(graph);if(!memo)pathCache.set(graph,memo=new Map());const k=leg.edge+':'+leg.from;if(memo.has(k))return memo.get(k);
 const e=graph.edges[leg.edge],a=graph.nodes[leg.from],b=graph.nodes[leg.to];
 const pts=e.path?.length?(leg.from===e.i?e.path:e.path.slice().reverse()).map(([x,y,z])=>[x+.5,y/2,z+.5]):[[a.x+.5,a.y,a.z+.5],[b.x+.5,b.y,b.z+.5]];
 const lens=[0];for(let i=1;i<pts.length;i++)lens.push(lens[i-1]+Math.max(.001,Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2])));
 const out={pts,lens,length:Math.max(1,lens.at(-1)),service:e.service};memo.set(k,out);return out;
}
export function journeyPose(graph,j){
 const leg=j.legs[j.legIndex];if(!leg)return null;const p=legPath(graph,leg),target=clamp(j.progress,0,1)*p.length;
 let i=1;while(i<p.lens.length-1&&p.lens[i]<target)i++;const a=p.pts[i-1],b=p.pts[i],r=clamp((target-p.lens[i-1])/(p.lens[i]-p.lens[i-1]||1),0,1),pos=a.map((x,k)=>x+(b[k]-x)*r);
 const yaw=Math.atan2(b[0]-a[0],b[2]-a[2]);return {p:pos,yaw,service:p.service,edge:leg.edge,length:p.length,progress:j.progress};
}
const speed=service=>service==='Airship'?1600:/Ferry|Packet ship/.test(service)?600:service==='Imperial coach'?420:240;
export function dispatch(v,graph,request,host={}){
 if(v.journeys.length>=96||!request?.from||!request?.to||request.from===request.to||!request.kind||!GOODS.includes(request.item)||!int(request.qty)||request.qty<1||request.qty>48)return null;
 const legs=travelGraph(graph,request.from,request.to);if(!legs.length)return null;const defs=defMap(graph),title=v.titles[request.title];if(!title)return null;
 // The source is withdrawn exactly once, after route admission. On a failed
 // source transaction no journey ID or cargo exists.
 const price=request.kind==='trade'?(PRICES[request.item]??2)*request.qty:0;if(price>title.gold)return null;
 let receipt;if(request.sourceTitle){const t=v.titles[request.sourceTitle];if(!(host.debitTitle?host.debitTitle(request.sourceTitle,request.item,request.qty):takeStock(t,request.item,request.qty)))return null;receipt={sourceTitle:request.sourceTitle};}
 else{receipt=host.withdraw?.(request.from,request.item,request.qty,price,request.kind);if(!receipt)return null;}
 if(price)title.gold-=price;
 const j={id:'rlj.'+v.next++,kind:request.kind,title:request.title,source:receipt,from:request.from,to:request.to,destTitle:request.destTitle??null,item:request.item,qty:request.qty,gold:Math.max(0,receipt.gold??0),legs,legIndex:0,progress:0,status:'travel',blockedAt:null,returning:false,reroute:null,departed:v.clock,crew:Array.from({length:request.kind==='muster'?8:3},()=>100),material:'cargo'};
 v.journeys.push(j);event(v,'departed',j.title,j.kind+' · '+j.item+' × '+j.qty,j.id);return j;
}
export function dispatchCollection(v,graph,title,home,town,qty){
 const t=v.titles[title];if(!t||!int(qty)||qty<1||qty>24||v.journeys.length>=96)return null;const legs=travelGraph(graph,home,town);if(!legs.length)return null;
 const j={id:'rlj.'+v.next++,kind:'tax collection',title,source:{outbound:true},from:home,to:town,destTitle:title,item:GRAIN,qty:0,gold:0,legs,legIndex:0,progress:0,status:'travel',blockedAt:null,returning:false,reroute:null,departed:v.clock,crew:[100,100,100],material:'cargo',collection:{home,town,qty}};
 v.journeys.push(j);event(v,'collector departed',title,'Collector travels to '+town+' to receive the harvest',j.id);return j;
}
function finish(v,j,reason){
 if(v.receipts[j.id])return false;v.receipts[j.id]={status:reason,kind:j.kind,title:j.title,qty:j.qty,gold:j.gold,hour:Math.floor(v.clock),to:j.to,destTitle:j.destTitle};event(v,reason,j.title,j.kind+' · '+j.item+' × '+j.qty,j.id);v.journeys=v.journeys.filter(x=>x!==j);
 if(Object.keys(v.receipts).length>2048){const keep=new Set(Object.values(v.contracts).filter(c=>c.status==='active').map(c=>c.journey));const old=Object.keys(v.receipts).find(k=>!keep.has(k));if(old)delete v.receipts[old]}return true;
}
export function seize(v,j,reason='seized'){
 if(!v.journeys.includes(j)||v.receipts[j.id])return false;return finish(v,j,reason);
}
function arrive(v,graph,j,host){
 if(v.receipts[j.id]){v.journeys=v.journeys.filter(q=>q!==j);return false}
 if(j.collection&&j.kind==='tax collection'){
  const q=j.collection,legs=travelGraph(graph,q.town,q.home);if(!legs.length){j.status='waiting store';return false}
  // This is the one authoritative collection transaction, at the village,
  // not a remote withdrawal before the collector has arrived.
  let it=GRAIN,qty=q.qty,receipt=host.withdraw?.(q.town,it,qty,0,'tax');
  if(!receipt){it=BREAD;qty=Math.min(4,q.qty);receipt=host.withdraw?.(q.town,it,qty,0,'tax')}
  j.source=receipt??{town:q.town,empty:true};j.kind='tax';j.from=q.town;j.to=q.home;j.item=it;j.qty=receipt?qty:0;j.gold=Math.max(0,receipt?.gold??0);j.legs=legs;j.legIndex=0;j.progress=0;j.status='travel';j.blockedAt=null;j.returning=false;j.reroute=null;delete j.collection;
  event(v,receipt?'harvest collected':'tax shortage',j.title,receipt?qty+' '+it+' collected; same wagon returns':'No harvest; collector returns empty-handed',j.id);return true;
 }
 if(j.qty>0){
  if(j.destTitle){const target=v.titles[j.destTitle];if(!target||!(host.creditTitle?host.creditTitle(j.destTitle,j.item,j.qty):addStock(target,j.item,j.qty))){j.status='waiting store';return false}
   // Lawful claim and actual receiving authority are separate. The estate
   // receives the shipment even during a contested vacancy, in escrow.
   if(target.status==='vacant'||target.status==='contested')event(v,'escrow',j.destTitle,'Cargo held at the estate pending recognized authority',j.id);
   if(j.kind==='muster'){const src=v.titles[j.title];if(src&&target.force>0){const win=src.force+hash(j.id)%12>target.force;src.force=Math.max(0,src.force-4);target.force=Math.max(0,target.force-(win?8:3));if(win&&target.force<8){target.control=j.title;target.status='contested';target.loyalty=Math.max(0,target.loyalty-25);recordTitle(v,target,'occupation');event(v,'occupation',j.destTitle,'Estate occupied by '+j.title+'; legal dynasty survives',j.title)}}}
  }else{const value=j.kind==='trade'?(PRICES[j.item]??2)*j.qty+Math.max(1,Math.floor(j.qty/2)):0;const ok=host.deposit?.(j.to,j.item,j.qty,value);if(!ok){j.status='waiting store';return false}if(j.kind==='trade')v.titles[j.title].gold+=value;}
 }
 if(j.gold&&v.titles[j.destTitle??j.title])v.titles[j.destTitle??j.title].gold+=j.gold;
 return finish(v,j,'arrived');
}
export function advanceJourneys(v,graph,hours,host={}){
 for(const j of v.journeys.slice()){
  if(j.status==='wreck')continue;
  if(j.status==='waiting store'){arrive(v,graph,j,host);continue}
  if(!j.legs[j.legIndex]){arrive(v,graph,j,host);continue}
  let budget=Math.max(0,Math.min(6,hours));
  for(let pass=0;pass<5&&budget>1e-7;pass++){
   const leg=j.legs[j.legIndex];if(!leg){arrive(v,graph,j,host);break}
   const path=legPath(graph,leg),rate=speed(path.service)/path.length;
   if(j.status==='blocked'&&!j.returning&&v.clock-(j.blockedAt??v.clock)>=6){
    const alt=travelGraph(graph,graph.nodes[leg.from].id,j.to,leg.edge);
    if(alt.length){j.returning=true;j.reroute=alt;event(v,'rerouting',j.title,'Convoy returns to the last junction with the same cargo',j.id)}
   }
   const direction=j.returning?-1:1,old=j.progress,next=clamp(old+direction*rate*budget,0,1),p0=journeyPose(graph,j);j.progress=next;const p1=journeyPose(graph,j);
   if(host.permit?.(j,p0,p1)===false){j.progress=old;if(j.status!=='blocked'){j.status='blocked';j.blockedAt=v.clock;event(v,'blocked',j.title,'Route obstructed; cargo retained',j.id)}break}
   const used=Math.abs(next-old)/rate;budget=Math.max(0,budget-used);
   if(j.status==='blocked'&&!j.returning){j.status='travel';j.blockedAt=null;event(v,'resumed',j.title,'Road reopened',j.id)}
   if(j.returning&&next<=0){j.legs=j.reroute;j.legIndex=0;j.reroute=null;j.returning=false;j.status='travel';j.blockedAt=null;continue}
   if(!j.returning&&next>=1){j.legIndex++;j.progress=0;if(j.legIndex>=j.legs.length){arrive(v,graph,j,host);break}continue}break;
  }
 }
}
export function advanceDay(v,graph,defs,host={}){
 v.day=Math.floor(v.clock/24);
 for(const d of Object.values(defs)){
  const t=v.titles[d.id];if(d.rank>0){
   const n=d.rank===1?3:d.rank===2?2:1;
   if((host.debitTitle?host.debitTitle(d.id,GRAIN,n):takeStock(t,GRAIN,n))||(host.debitTitle?host.debitTitle(d.id,BREAD,n):takeStock(t,BREAD,n))){t.loyalty=Math.min(100,t.loyalty+1);t.force=Math.min(120,t.force+1)}
   else{t.loyalty=Math.max(0,t.loyalty-3);t.force=Math.max(0,t.force-1);if(t.loyalty<30)event(v,'shortage',d.id,'Household hungry; vassals losing loyalty')}
   if(t.overlord&&t.loyalty<25&&hash(d.id+v.day)%7===0){const old=t.overlord;t.overlord=null;t.status='contested';adjustRelation(v,defs,d.id,old,-25,'Withdrew fealty');event(v,'secession',d.id,'Vassal renounced allegiance',old)}
  }
  for(const rival of d.rivals??[]){if(rival<d.id)continue;const n=hash(d.id+rival+v.day)%19;
   if(n===0)adjustRelation(v,defs,d.id,rival,8,'Negotiated treaty');
   else if(n===1){const other=defs[rival],a=d.people.find(p=>[1,3].includes(p.slot)&&alive(v,p.id)&&!v.people[p.id]?.spouse),b=other?.people.find(p=>[1,3].includes(p.slot)&&alive(v,p.id)&&!v.people[p.id]?.spouse);if(a&&b){personState(v,a.id).spouse=b.id;personState(v,b.id).spouse=a.id;adjustRelation(v,defs,d.id,rival,12,'Dynastic marriage');event(v,'marriage',d.id,a.name+' married '+b.name,rival)}else adjustRelation(v,defs,d.id,rival,4,'Renewed dynastic treaty')}
   else if(n===2||n===3)adjustRelation(v,defs,d.id,rival,-12,'Disputed tolls and old claims');
   const rel=relationship(v,defs,d.id,rival),k=pair(d.id,rival);
   if(rel<=-65&&!v.war[k]){v.war[k]={a:d.id,b:rival,since:Math.floor(v.clock)};event(v,'war',d.id,'Declared realm war',rival)}
   if(rel>=15&&v.war[k]){delete v.war[k];event(v,'peace',d.id,'Peace treaty',rival)}
  }
 }
}
function schedule(v,graph,defs,host){
 const hour=Math.floor(v.clock),slot=hour%24;let n=0;const bySeat=Object.fromEntries(graph.realms.sites.map(s=>[s.title,s]));
 for(const d of Object.values(defs)){
  if(n>=4||v.journeys.length>=96)break;if(!d.seat)continue;
  const t=v.titles[d.id],seat=bySeat[d.id],due=hash(d.id)%24;
  if(slot!==due||v.taxed[d.id]===Math.floor(hour/24))continue;v.taxed[d.id]=Math.floor(hour/24);
  if(d.rank===3&&d.settlements.length){const town=d.settlements[(v.day+hash(d.id))%d.settlements.length];
   // Harvest physically leaves the native city stock ledger.
   const qty=Math.min(24,t.tax);if(qty>0&&dispatchCollection(v,graph,d.id,seat.node,town,qty)){n++;continue}
   if(qty>0)event(v,'tax shortage',d.id,'No reachable road to '+town);continue;
  }
  // Profitable trade between towns in the same province, carrying normal
  // catalogue items. Destination stock and purse settle atomically on arrival.
  if(d.rank<=2&&(v.day+hash(d.id))%3===0){const towns=graph.nodes.filter(q=>q.province===d.province&&['capital','town','village'].includes(q.kind));if(towns.length>=2){const a=towns[hash(d.id+hour)%towns.length],b=towns[(towns.indexOf(a)+1)%towns.length],owner=Object.values(defs).find(q=>q.settlements.includes(b.id)),item=GOODS[hash(d.id+'trade'+hour)%GOODS.length];if(!(t.embargoes??[]).includes(owner?.id)&&!(v.titles[owner?.id]?.embargoes??[]).includes(d.id)&&dispatch(v,graph,{kind:'trade',title:d.id,from:a.id,to:b.id,item,qty:6},host)){n++;continue}}}
  const enemy=Object.values(v.war).find(q=>q.a===d.id||q.b===d.id),rival=enemy&&(enemy.a===d.id?enemy.b:enemy.a);
  if(rival&&bySeat[rival]&&t.force>6&&(t.stock[GRAIN]??0)>8){if(dispatch(v,graph,{kind:'muster',title:d.id,sourceTitle:d.id,from:seat.node,to:bySeat[rival].node,destTitle:rival,item:GRAIN,qty:6},host)){n++;continue}}
  if(t.overlord&&bySeat[t.overlord]&&t.loyalty>=25&&relationship(v,defs,d.id,t.overlord)>-35&&(t.stock[GRAIN]??0)>14){
   if(dispatch(v,graph,{kind:'tribute',title:d.id,sourceTitle:d.id,from:seat.node,to:bySeat[t.overlord].node,destTitle:t.overlord,item:GRAIN,qty:6},host)){n++;continue}
  }
  if(d.rank<=2&&(t.stock[BREAD]??0)>10&&t.overlord&&bySeat[t.overlord]){if(dispatch(v,graph,{kind:'dispatch',title:d.id,sourceTitle:d.id,from:seat.node,to:bySeat[t.overlord].node,destTitle:t.overlord,item:BREAD,qty:1},host))n++;}
 }
}
export function advanceRealm(v,graph,target,host={},maxHours=.25){
 if(!Number.isFinite(target)||target<=v.clock)return false;const defs=defMap(graph),finish=Math.min(target,v.clock+maxHours);
 // Advance in one-hour or smaller slices; save/reload never dispatches a
 // second levy for the same daily marker.
 let changed=false;while(v.clock<finish-1e-7){const end=Math.min(finish,Math.floor(v.clock)+1),delta=end-v.clock;v.clock=end;advanceJourneys(v,graph,delta,host);
  for(const d of Object.values(defs))if(v.titles[d.id].holder===null&&v.titles[d.id].status!=='contested')succession(v,defs,d.id);
  const hour=Math.floor(v.clock);if(hour>v.lastHour){v.lastHour=hour;if(Math.floor(hour/24)>v.day)advanceDay(v,graph,defs,host);schedule(v,graph,defs,host)}changed=true;
 }return changed;
}
export function contract(v,defs,id,kind,item=GRAIN,qty=4,journey=null){
 const a=standing(v,id);if(!a.member||Object.values(v.contracts).some(q=>q.title===id&&q.status==='active'))return null;
 const q={id:'rlc.'+v.next++,title:id,kind,item,qty,journey,reward:kind==='escort'?95:kind==='courier'?65:kind==='recover'?110:qty*6+20,start:Math.floor(v.clock),status:'active'};v.contracts[q.id]=q;event(v,'commission',id,kind,q.id);return q;
}
export function settleContract(v,defs,q){
 if(!q||q.status!=='active')return false;const t=v.titles[q.title];if(!t||t.gold<q.reward)return false;
 if(q.kind==='escort'&&v.receipts[q.journey]?.status!=='arrived'||q.kind==='courier'&&!q.delivered||q.kind==='recover'&&!q.recovered)return false;
 t.gold-=q.reward;q.status='complete';const a=standing(v,q.title);a.served++;playerRep(v,defs,q.title,12,'Completed '+q.kind+' commission');return true;
}
export function validateRealm(v){
 if(v===undefined)return true;if(!object(v)||v.version!==1||!Number.isFinite(v.clock)||v.clock<0||!int(v.next)||!Array.isArray(v.journeys)||v.journeys.length>96||!Array.isArray(v.events)||v.events.length>180)throw Error('Invalid realm state');
 for(const k of ['titles','people','relations','standing','receipts','contracts','recognition','playerClaims','war','taxed','discovered'])if(!object(v[k])||Object.keys(v[k]).length>20000)throw Error('Invalid realm '+k);
 for(const t of Object.values(v.titles)){if(t.holder!==null&&typeof t.holder!=='string'||typeof t.control!=='string'||typeof t.legal!=='string'||!['stable','vacant','contested'].includes(t.status)||![t.gold,t.force,t.tax,t.legitimacy,t.loyalty].every(int)||!object(t.stock)||Object.entries(t.stock).some(([k,n])=>!GOODS.includes(k)||!int(n)||n>(t.materialized?1000000:800)))throw Error('Invalid title ledger')}
 for(const q of Object.values(v.people))if(!object(q)||!int(q.hp)||q.hp>100||typeof q.dead!=='boolean'||q.dead!==!q.hp||q.position!==undefined&&(!Array.isArray(q.position)||q.position.length!==3||!q.position.every(Number.isFinite)))throw Error('Invalid realm person');
 const ids=new Set();for(const j of v.journeys){if(ids.has(j.id)||v.receipts[j.id]||!GOODS.includes(j.item)||!int(j.qty)||j.qty>48||!Array.isArray(j.legs)||!j.legs.length||!j.legs.every(l=>int(l.edge)&&int(l.from)&&int(l.to))||!Number.isFinite(j.progress)||j.progress<0||j.progress>1||!int(j.legIndex)||j.legIndex>j.legs.length||!Array.isArray(j.crew)||(j.crew.length<3||j.crew.length>12)||j.hull!==undefined&&(!int(j.hull)||j.hull>100)||j.crew.some(n=>!int(n)||n>100))throw Error('Invalid convoy ledger');ids.add(j.id)}
 if(v.playerHouse&&(!Array.isArray(v.playerHouse.entry)||v.playerHouse.entry.length!==3||!v.playerHouse.entry.every(Number.isFinite)||!object(v.playerHouse.stock)))throw Error('Invalid player estate');
 return true;
}
