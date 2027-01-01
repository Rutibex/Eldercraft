import {augmentOrders,profile as loProfile} from './living-orders.mjs?v=LO07';
import {augmentRadiant} from './radiant.mjs?v=RA08';
import {augmentCensus} from './amusements.mjs?v=QA01';
import {augmentAetherCensus} from './aether-corporation.mjs';
import {augmentMiningRecords} from './mining-guild.mjs?v=BL09';
import {baType} from './architect.mjs?v=RL08B';
// Browser port of tools/people.py and interiors.py. Same seed, same cast.
const IV=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
const SIG=['0123456789abcdef','ea489fd61c02b753','b8c052fdae367194','7931dcbe265a40f8','905724afe1bc683d','2c6a0b834d75fe19','c51fed4a0763928b','db7ec13950f4862a','6fe9b308c2d714a5','a2847615fb9e3cd0'].map(s=>[...s].map(c=>parseInt(c,16)));
const encoder=new TextEncoder(),rotr=(x,n)=>(x>>>n)|(x<<(32-n));
export function roll8(str,n){
 const bytes=encoder.encode(str),h=new Uint32Array(IV);h[0]^=0x01010008;
 for(let offset=0;;offset+=64){
  const size=Math.min(64,bytes.length-offset),block=new Uint8Array(64);block.set(bytes.subarray(offset,offset+size));const view=new DataView(block.buffer),m=Array.from({length:16},(_,i)=>view.getUint32(i*4,true)),v=new Uint32Array([...h,...IV]);
  v[12]^=offset+size; if(offset+size===bytes.length)v[14]^=0xffffffff;
  const g=(a,b,c,d,x,y)=>{v[a]=(v[a]+v[b]+x)>>>0;v[d]=rotr(v[d]^v[a],16);v[c]=(v[c]+v[d])>>>0;v[b]=rotr(v[b]^v[c],12);v[a]=(v[a]+v[b]+y)>>>0;v[d]=rotr(v[d]^v[a],8);v[c]=(v[c]+v[d])>>>0;v[b]=rotr(v[b]^v[c],7)};
  for(const s of SIG){g(0,4,8,12,m[s[0]],m[s[1]]);g(1,5,9,13,m[s[2]],m[s[3]]);g(2,6,10,14,m[s[4]],m[s[5]]);g(3,7,11,15,m[s[6]],m[s[7]]);g(0,5,10,15,m[s[8]],m[s[9]]);g(1,6,11,12,m[s[10]],m[s[11]]);g(2,7,8,13,m[s[12]],m[s[13]]);g(3,4,9,14,m[s[14]],m[s[15]])}
  for(let i=0;i<8;i++)h[i]^=v[i]^v[i+8];if(offset+size===bytes.length)break;
 }
 let mod=0;for(let i=0;i<8;i++)mod=(mod*256+((h[i>>2]>>>(8*(i&3)))&255))%n;return mod;
}
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const cmp=(a,b)=>a<b?-1:a>b?1:0;
export async function chooseVariants(records,seed){
 const out={}; await Promise.all(Object.entries(records).map(async ([key,r])=>{
  const v=r.variants||['default'];if(v.length===1){out[key]=v[0];return}
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(JSON.stringify([seed,key,'variant']))));
  let i=0;for(const b of bytes)i=(i*256+b)%v.length;out[key]=v[i];
 }));return out;
}
export async function bakeCensus(records,seed,g){
 augmentRadiant(records);augmentOrders(records);augmentMiningRecords(records);augmentAetherCensus(records,g);augmentCensus(records,g);
 const rules=records['empire.census'], d=g.districts, choices=await chooseVariants(records,seed);
 const people={},houses={},sites={},rosters={},pending=[],poi={},pools={};
 const roll=(key,tag,n)=>roll8(seed+'|'+key+'|'+tag,n),part=(key,field)=>rules[field][roll(key,field,rules[field].length)];
 const species=[...new Set(Object.values(rules.regions))].sort();
 const origin=(key,region)=>roll(key,'local',5)?rules.regions[region]:species[roll(key,'visitor',species.length)];
 const link=(a,b,kind)=>{if(a!==b){people[a].ties[b]??=kind;people[b].ties[a]??=kind}};
 function person(key,home,work,role,src){
  check(!people[key]&&houses[home]&&sites[work],key+' invalid address');const h=houses[home],loc=sites[work],job=rules.roles[role];
  const p={name:src?src.name:part(key,'given')+part(key,'endings')+' '+h.family,home,work,role,faction:job.faction,service:job.service,species:src?.species??h.species,disposition:30+roll(key,'disposition',46),look:roll(key,'face',16),ties:{}};
  if(src)Object.assign(p,{authored:true,topics:src.topics??{},greeting:src.greeting??'',variant:choices[key]});
  people[key]=p;h.members.push(key);loc.staff.push(key);(rosters[p.faction]??=[]).push(key);
 }
 function address(key,n,name,x,z,beds){sites[key]={name,town:n.name,node:n.id,province:n.province,x,y:n.y,z,vx:0,vz:1,staff:[]};if(beds)houses[key]={family:part(key,'roots')+part(key,'tails'),species:origin(key,n.province),beds,members:[]}}
 const lots=t=>d.lots.slice(t.first,t.first+t.count);
 for(const t of d.towns){const n=g.nodes[t.index];for(const l of lots(t)){const b=baType(l,records[l.type]??d.types[l.type]);if(b.role==='ruin')continue;const key=l.x+','+l.z,[vx,vz]=[[0,1],[1,0],[0,-1],[-1,0]][l.turn],front=Math.floor((b.plan.length+1)/2)+1,beds=[...b.plan.join('')].filter(x=>x==='b').length;address(key,n,b.name,l.x-vx*front,l.z-vz*front,beds);Object.assign(sites[key],{vx,vz,...(l.ba?{architecture:l.ba.style,buildingFamily:l.ba.family,storeys:l.ba.levels}: {})});if(l.ba&&n.name==='Malidor'&&houses[key])houses[key].species=origin(key,l.ba.style);if(beds)(pools[n.province]??=[]).push(key);if(b.site)poi[b.site]=key;if(b.post)pending.push([key,b]);}}
 const authored=Object.entries(records).filter(([,r])=>r.kind==='npc'),homeCount={};for(const [,r] of authored)homeCount[r.home]=(homeCount[r.home]||0)+1;
 for(const n of g.nodes){if(n.kind!=='poi')continue;const ref=n.id.replace(/^content:/,'');if(!poi[ref]){poi[ref]=n.id;address(n.id,n,n.name,n.x,n.z,homeCount[ref]||0)}}
 for(const r of g.pois?.sites??[]){const key='content:'+r.id;poi[r.id]=key;const [x,y,z]=r.origin;address(key,{name:r.townName??r.name,id:r.townNode??key,province:r.province,y:y+1},r.name,r.urbanHall?r.entry[0]:x,r.urbanHall?r.entry[2]:z,homeCount[r.id]||0)}
 for(const [k,r] of [...authored].sort(([a],[b])=>cmp(a,b)))person(k,poi[r.home],poi[r.work??r.home],r.role,r);
 for(const [key,b] of pending){const site=sites[key],matched=site.staff.filter(k=>people[k].role===b.post);check(matched.length<=1,key+' duplicate post');if(matched.length)continue;
  const cost=h=>{const a=sites[h];return [+(a.node!==site.node),(a.x-site.x)**2+(a.z-site.z)**2,h]};const compare=(a,b)=>{const A=cost(a),B=cost(b);return A[0]-B[0]||A[1]-B[1]||cmp(A[2],B[2])};
  let home=null;for(const h of pools[site.province]??[])if(houses[h].members.length<houses[h].beds&&(!home||compare(h,home)<0))home=h;check(home,site.town+' lacks beds');person('post.'+key,home,key,b.post)}
 for(const [key,h] of Object.entries(houses)){check(h.members.length<=h.beds,key+' too many residents');const target=1+roll(key,'family',Math.min(3,h.beds));while(h.members.length<target)person('home.'+key+'.'+h.members.length,key,key,'Resident')}
 for(const [k,r] of authored)for(const [other,tie] of Object.entries(r.ties??{}))link(k,other,tie);
 for(const h of Object.values(houses))for(const a of h.members)for(const b of h.members)link(a,b,'housemate');
 const towns={};for(const [k,p] of Object.entries(people))(towns[sites[p.work].node]??=[]).push(k);
 for(const group of Object.values(towns)){group.sort((a,b)=>roll(a,'social',2**32)-roll(b,'social',2**32));group.forEach((k,i)=>link(k,group[(i+group.length-1)%group.length],roll(k,'tie',5)?'friend':'rival'))}
 for(const [f,group] of Object.entries(rosters)){if(f==='Unaffiliated')continue;group.sort();group.forEach((k,i)=>link(k,group[(i+group.length-1)%group.length],'colleague'))}
 const used=new Set();for(const r of Object.values(records).sort((a,b)=>cmp(a.id,b.id))){if(r.kind!=='portrait')continue;const target=Object.keys(people).find(k=>k.startsWith('post.')&&!used.has(k)&&people[k].role===r.role&&sites[people[k].work].town===r.town);if(target){used.add(target);Object.assign(people[target],{name:r.name,authored:true,portrait:r.id,greeting:r.greeting,topics:r.topics})}}
 const names=new Set();for(const [k,p] of Object.entries(people).sort(([,a],[,b])=>Number(!a.authored)-Number(!b.authored))){const stem=p.name;let i=2;while(names.has(p.name))p.name=stem+' '+i++;names.add(p.name);p.wear=rules.roles[p.role].wear.slice();if(p.role==='Resident')p.wear[0]=['MX-I165','MX-I146','MX-I158','MX-I166'][roll(k,'shirt',4)];p.voice=roll(k,'voice',5)}
 const counts={};for(const town of d.towns){const n=g.nodes[town.index];for(const l of lots(town)){const key=l.x+','+l.z,a=sites[key];if(!a)continue;const b=baType(l,records[l.type]??d.types[l.type]),plan=b.plan,{vx,vz}=a,world=(i,j)=>{const u=i-Math.floor(plan[0].length/2),v=j+1-Math.floor((plan.length+1)/2);return [l.x+u*vz+v*vx,l.z-u*vx+v*vz]};
  const slots=b.stations?.length?b.stations:plan.flatMap((row,j)=>[...row].flatMap((c,i)=>c==='.'&&i!==Math.floor(row.length/2)?[[i,j]]:[]));for(const [i,j] of slots)check(plan[j]?.[i]==='.',b.id+' blocked station');
  a.staff.forEach((k,i)=>{const p=people[k];if(p.role==='Guard'){const ix=counts[n.id]??0;counts[n.id]=ix+1;p.patrol=[n.x+(ix%2?-18:0),n.z+(ix%4>=2?-18:0),ix*13]}else if(i<slots.length)p.station=world(...slots[i])});
  const keeper=a.staff[0]??houses[key]?.members[0];if(!keeper)continue;a.keeper=keeper;const items=rules.roles[people[keeper].role].goods;a.decor=[];for(const [i,j] of b.display??[]){check(plan[j]?.[i]==='t',b.id+' missing table');a.decor.push([...world(i,j),b.loFaith?'MX-I265':items[(a.decor.length+people[keeper].look)%items.length]])}
 }}
 for(const r of g.pois?.sites??[])for(const q of r.npcs){const p=people[q.id],[x,y,z]=q.p;p.station=[x,z];p.stationY=y}
 for(const [k,p] of Object.entries(people))for(const [o,t] of Object.entries(p.ties))check(people[o].ties[k]===t,k+' asymmetric tie');
 for(const [id,p] of Object.entries(people))p.loProfile=loProfile(id,p,sites[p.home]?.province??sites[p.work]?.province);
 return {kits:rules.roles,people,households:houses,sites,factions:rosters};
}
