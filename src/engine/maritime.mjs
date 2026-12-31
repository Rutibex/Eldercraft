// OC01–03: deterministic, seed-owned ocean basins and submerged sites.
// Native terrain remains the authority; this module only proposes ocean geometry.
import {coordinateHash,noise,SEA} from './imperial-terrain.mjs';
const U=4294967296,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
export const oceanUnit=(seed,x,z,salt)=>coordinateHash(seed,x,z,salt)/U;
export const OCEAN_BIOMES=Object.freeze([
 {id:'sunlit',name:'Sunlit sandbanks',range:[2,8],fish:[186,189,195],plants:['eelgrass','clam'],fog:[.12,.40,.48],rangeFog:28,bed:3},
 {id:'kelp',name:'Emerald kelp forest',range:[4,17],fish:[186,187,190,197],plants:['kelp','eelgrass'],fog:[.08,.31,.28],rangeFog:23,bed:3},
 {id:'coral',name:'Crown coral labyrinth',range:[4,17],fish:[189,190,192,197],plants:['coral','fan','clam'],fog:[.11,.38,.49],rangeFog:30,bed:3},
 {id:'shell',name:'Giant-shell reef',range:[8,25],fish:[190,195,196,197],plants:['shell','coral'],fog:[.12,.32,.40],rangeFog:25,bed:7},
 {id:'glass',name:'Sea-glass gardens',range:[10,30],fish:[187,192,203,204],plants:['crystal','fan'],fog:[.10,.29,.48],rangeFog:25,bed:7},
 {id:'drowned',name:'Drowned woodlands',range:[8,24],fish:[187,190,197],plants:['dead','kelp','shell'],fog:[.065,.25,.24],rangeFog:20,bed:5},
 {id:'silt',name:'Silt and sponge plains',range:[15,38],fish:[187,191,197],plants:['sponge','shell'],fog:[.075,.18,.21],rangeFog:17,bed:5},
 {id:'vent',name:'Volcanic vent fields',range:[23,52],fish:[191,203,204],plants:['vent','crystal'],fog:[.22,.12,.17],rangeFog:17,bed:6},
 {id:'luminous',name:'Luminous blue gardens',range:[21,48],fish:[191,192,203],plants:['fan','crystal','sponge'],fog:[.045,.18,.37],rangeFog:22,bed:6},
 {id:'graveyard',name:'Leviathan graveyard',range:[27,52],fish:[190,197,202,203],plants:['bone','sponge'],fog:[.055,.17,.23],rangeFog:19,bed:6},
 {id:'trench',name:'Blackwater trenches',range:[45,66],fish:[191,197,202,203],plants:['bone','crystal'],fog:[.025,.06,.115],rangeFog:13,bed:6},
 {id:'brine',name:'Violet brine caverns',range:[36,65],fish:[191,192,203,204],plants:['crystal','vent','fan'],fog:[.075,.035,.14],rangeFog:16,bed:6}
].map(Object.freeze));
export function oceanBed(seed,x,z,base,macro,protection=1){
 if(base>=-2||macro.coast>=.015||protection<=0)return base;
 const n=(scale,salt)=>noise(seed,x,z,scale,salt),off=smooth((-base-2)/11)*smooth((.015-macro.coast)/.20)*protection;
 const broad=smooth((n(460,8411)+.72)/1.42),rift=Math.pow(Math.max(0,1-Math.abs(n(185,8412))-.55)/.45,2);
 const shelf=-9-36*broad-24*rift+6*n(78,8413)+2.4*n(21,8414);
 return Math.round(clamp(lerp(base,shelf,off),-65,-1)*4)/4;
}
export function oceanProfile(seed,x,z,bed,macro){
 if(!Number.isFinite(bed)||bed>=SEA-1.6||!macro||macro.coast>=.08)return null;
 const d=SEA-bed,v=noise(seed,x,z,92,8420),m=noise(seed,x,z,180,8421),c=macro.province?.id;
 let indices=d<8?[0,0,1,2]:d<17?[1,2,2,3,5]:d<25?[3,4,5,6]:d<36?[4,6,7,8,9]:d<45?[6,7,8,9,11]:[7,9,10,10,11];
 if(c==='violet')indices=[...indices,4,8,11];if(c==='ironspine')indices=[...indices,7];if(c==='pale'&&d<20)indices=[0,3,5];if(c==='isles'&&d<20)indices=[1,2,2,3];
 const i=indices[Math.min(indices.length-1,Math.floor(clamp((v+.75)/1.5+.08*m,0,.999999)*indices.length))],p=OCEAN_BIOMES[i];
 const angle=noise(seed,x,z,340,8422)*Math.PI*2,speed=.10+.44*smooth((noise(seed,x,z,155,8423)+1)/2);
 return {...p,depth:d,current:[Math.cos(angle)*speed,0,Math.sin(angle)*speed]};
}
export const MARINE_SITES=Object.freeze([
 {id:'merchant-wreck',name:'The Broken Merchantman',type:'wreck',w:7,l:17,loot:['MX-I003','MX-IT17-fresh-water-jug','MX-IT17-blue-cheese-wheel'],risk:'reef shark'},
 {id:'corsair-wreck',name:'The Fallen Corsair',type:'wreck',w:9,l:21,loot:['MX-I129','MX-IT14-deluxe-playing-card-deck'],risk:'wreck octopus'},
 {id:'fishing-wreck',name:'The Last Fishing Boat',type:'wreck',w:5,l:11,loot:['MX-IT17-fangfish','MX-IT17-anglerfish'],risk:'needle fish'},
 {id:'imperial-wreck',name:'The Imperial Treasure Ship',type:'wreck',w:9,l:25,loot:['MX-I254','MX-IT14-miniature-trophy'],risk:'reefkin'},
 {id:'pearl-grotto',name:'The Pearl Widow Grotto',type:'cave',w:11,l:20,loot:['MX-I003','MX-I254'],risk:'giant squid'},
 {id:'kelp-maze',name:'The Kelp-Curtained Caverns',type:'cave',w:9,l:17,loot:['MX-IT17-reedfish','MX-IT17-spindlefish'],risk:'reef shark'},
 {id:'vent-cave',name:'The Chimney of the Drowned Sun',type:'cave',w:11,l:20,loot:['MX-UG-66065','MX-I003'],risk:'cinder ray'},
 {id:'glass-cave',name:'The Glass Lung',type:'cave',w:9,l:19,loot:['MX-UG-66069','MX-UG-66068'],risk:'lantern angler'},
 {id:'tidal-temple',name:'The Temple of the Last Tide',type:'ruin',w:13,l:15,loot:['MX-I003','MX-I254'],risk:'reefkin'},
 {id:'drowned-village',name:'The Drowned Village',type:'ruin',w:13,l:19,loot:['MX-IT17-fresh-water-jug','MX-IT14-miniature-trophy'],risk:'eel'},
 {id:'shell-sanctum',name:'The Great Shell Sanctuary',type:'ruin',w:11,l:13,loot:['MX-IT14-miniature-trophy','MX-I003'],risk:'coral wyrm'},
 {id:'salvage-cache',name:'The Lost Salvage Station',type:'ruin',w:7,l:11,loot:['MX-I254','MX-IT17-blue-cheese-wheel'],risk:'wreck octopus'}
].map(Object.freeze));
export const MARINE_SIZE=128;
export const rotateXZ=(x,z,yaw)=>[x*Math.cos(yaw)-z*Math.sin(yaw),x*Math.sin(yaw)+z*Math.cos(yaw)];
export function toWorld(ship,local){const [x,z]=rotateXZ(local[0],local[2],ship.yaw);return [ship.p[0]+x,ship.p[1]+local[1],ship.p[2]+z]}
export function toLocal(ship,p){const [x,z]=rotateXZ(p[0]-ship.p[0],p[2]-ship.p[2],-ship.yaw);return [x,p[1]-ship.p[1],z]}
function rotate90(u,v,r){return r===0?[u,v]:r===1?[-v,u]:r===2?[-u,-v]:[v,-u]}
export function makeMarineSite(seed,cx,cz,planner,forced=null){
 const r=k=>oceanUnit(seed,cx,cz,8500+k),x=forced?.x??Math.floor((cx+.30+.40*r(1))*MARINE_SIZE),z=forced?.z??Math.floor((cz+.30+.40*r(2))*MARINE_SIZE),macro=planner.sample(x,z),h=planner.height(x,z);
 if(!forced&&(r(0)>.78||planner.isHeritage(x,z)||planner.protection(x,z)<.97||macro.coast>=.035||h>-4||h<-62))return null;
 const p=oceanProfile(seed,x,z,h,macro);
 const candidates=MARINE_SITES.filter(a=>a.type!=='cave'||h>-53);
 const spec=forced?.spec??candidates[Math.floor(r(3)*candidates.length)],rot=forced?.rot??Math.floor(r(4)*4),len=spec.l,wide=spec.w;
 const samples=[];for(const u of [-len/2,0,len/2])for(const v of [-wide/2,0,wide/2]){const [dx,dz]=rotate90(u,v,rot);samples.push(planner.height(x+dx,z+dz))}
 if(!forced&&(Math.max(...samples)>-2.8||Math.max(...samples)-Math.min(...samples)>10))return null;
 const y=forced?.y??Math.floor(spec.type==='cave'?h:Math.max(...samples)),id=forced?.id??'oc:'+seed+':'+cx+':'+cz;
 const m=Math.ceil(Math.max(len,wide)/2)+4,lo=[x-m,y-(spec.type==='cave'?13:5),z-m],hi=[x+m,y+(spec.type==='wreck'?9:7),z+m];
 if(!forced&&(hi[1]>=SEA-1||lo[1]<-71))return null;
 const xy=(u,Y,v)=>{const [a,b]=rotate90(u,v,rot);return [x+a,Y,z+b]};
 const entry=spec.type==='cave'?xy(-Math.floor(len/2)+1,y+1,0):xy(-Math.floor(len/2)+1,y+2,0),loot=spec.type==='cave'?xy(Math.floor(len/2)-3,y-Math.min(7,Math.floor((2*Math.floor(len/2)-3)/2)),0):xy(Math.floor(len/2)-3,y+1,0);
 return {id,seed,cx,cz,x,z,y,rot,surface:forced?.surface??SEA,spec:spec.id,type:spec.type,name:spec.name+' of '+(p?.name??'the proving sea'),biome:p?.id??'sunlit',box:[...lo,...hi],entry,loot};
}
export function marineSiteRows(site,I){
 const spec=MARINE_SITES.find(x=>x.id===site.spec),rows=new Map(),h=Math.floor(spec.l/2),w=Math.floor(spec.w/2),y=site.y,water=I.water,wood=I.planks??I.plank??I.wood??14,rock=I.limestone??7,stone=I.granite??6,glass=I.glass??20;
 const put=(u,Y,v,id)=>{const [x,z]=rotate90(u,v,site.rot),p=[site.x+x,Y,site.z+z];rows.set(p.join(','),[...p,id])};
 if(spec.type==='wreck'){
  for(let u=-h;u<=h;u++){const width=Math.max(1,Math.min(w,Math.floor(w*(1-.62*Math.pow(Math.abs(u)/h,3)))));for(let v=-width;v<=width;v++){
   put(u,y,v,wood);for(let Y=y+1;Y<=y+3;Y++){const wall=(Math.abs(v)===width||Math.abs(u)===h)&&!(u<=-h+2&&v>=0&&Y<=y+2);put(u,Y,v,wall?wood:water)}
   // Open midship hatch and fractured aft deck, with walkable hold underneath.
   if(!(u>=-3&&u<=1&&Math.abs(v)<=1)&&!(u<=-h+2&&v>=0))put(u,y+4,v,wood);
  }}
  for(let v=-w+1;v<=w-1;v++)for(let Y=y+1;Y<=y+3;Y++)if(Math.abs(v)>1||Y===y+3)put(2,Y,v,wood);
  for(let Y=y+5;Y<=Math.min(y+8,(site.surface??SEA)-2);Y++)put(1,Y,0,wood);
  for(let u=2;u<5;u++)put(u,y+7,0,wood);
 }else if(spec.type==='ruin'){
  // A real flooded three-room complex with breach, pillars and two open portals.
  for(let u=-h;u<=h;u++)for(let v=-w;v<=w;v++){put(u,y,v,rock);for(let Y=y+1;Y<=y+4;Y++){
    const edge=Math.abs(u)===h||Math.abs(v)===w,wall=edge&&!(u===-h&&Math.abs(v)<=1)&&!(Math.abs(v)===w&&u>0&&u<3);
    put(u,Y,v,wall?stone:water);
  }if((u+v+32)%5!==0&&u>0)put(u,y+5,v,rock)}
  for(const u of [-2,2])for(let v=-w+1;v<=w-1;v++)for(let Y=y+1;Y<=y+3;Y++)if(Math.abs(v)>1)put(u,Y,v,rock);
  for(const u of [-h+2,h-2])for(const v of [-w+2,w-2])for(let Y=y+1;Y<=y+5;Y++)put(u,Y,v,stone);
  put(h-3,y+1,1,glass)
 }else{
  // Descending connected flooded tunnel with three broad chambers. The
  // entrance opens on the sea floor and the return route is always connected.
  for(let u=-h;u<=h;u++){const f=y-Math.min(7,Math.max(0,Math.floor((u+h)/2))),radius=u>-1&&u<h-2?w:Math.min(2,w);for(let v=-radius;v<=radius;v++){put(u,f-1,v,stone);for(let Y=f;Y<=f+3+(radius>2?2:0);Y++)put(u,Y,v,water)}}
  // Vent through the seabed over the mouth (never under an inaccessible roof).
  for(let u=-h;u<=-h+2;u++)for(let v=-2;v<=2;v++)for(let Y=y;Y<=Math.min((site.surface??SEA)-1,y+5);Y++)put(u,Y,v,water);
  put(h-3,y-8,0,rock);
 }
 return [...rows.values()];
}
export class MaritimeSites{
 constructor(seed,planner){this.seed=seed;this.planner=planner;this.cache=new Map();this.rowCache=new Map()}
 clear(){this.cache.clear();this.rowCache.clear()}
 site(cx,cz){const k=cx+','+cz;if(this.cache.has(k))return this.cache.get(k);const s=makeMarineSite(this.seed,cx,cz,this.planner);if(this.cache.size>=1024)this.cache.delete(this.cache.keys().next().value);this.cache.set(k,s);return s}
 near(x,z,radius=160){const q=Math.min(640,Math.max(0,radius)),out=[];for(let i=Math.floor((x-q)/MARINE_SIZE);i<=Math.floor((x+q)/MARINE_SIZE);i++)for(let j=Math.floor((z-q)/MARINE_SIZE);j<=Math.floor((z+q)/MARINE_SIZE);j++){const s=this.site(i,j);if(s&&Math.hypot(x-s.x,z-s.z)<=q)out.push(s)}return out.sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z))}
 stamp(base,cx,cy,cz,I){
  const X=cx*16,Y=cy*16,Z=cz*16;if(Y>=0||Y<-80||this.planner.sample(X+8,Z+8).coast>.10)return base;
  const list=this.near(X+8,Z+8,44);let out=null;
  for(const s of list){const b=s.box;if(b[0]>=X+16||b[3]<X||b[1]>=Y+16||b[4]<Y||b[2]>=Z+16||b[5]<Z)continue;
   let rows=this.rowCache.get(s.id);if(!rows){rows=marineSiteRows(s,I);if(this.rowCache.size>=96)this.rowCache.delete(this.rowCache.keys().next().value);this.rowCache.set(s.id,rows)}
   for(const [x,y,z,id] of rows){if(x<X||x>=X+16||y<Y||y>=Y+16||z<Z||z>=Z+16)continue;out??=typeof base==='number'?new Uint32Array(4096).fill(base):Uint32Array.from(base);out[x-X+16*((z-Z)+16*(y-Y))]=id}
  }return out??base;
 }
}
export const SHIP_TYPES=Object.freeze([
 {id:'fisher',name:'Fishing smack',kind:'fishing',l:12,w:5,speed:1.7,crew:2,colors:['#72533b','#ddd2a5'],cargo:['MX-IT17-fangfish','MX-IT17-reedfish','MX-IT17-spindlefish']},
 {id:'trader',name:'Coastal trader',kind:'merchant',l:18,w:7,speed:2.25,crew:4,colors:['#85573b','#e2c9ad'],cargo:['MX-IT17-blue-cheese-wheel','MX-IT17-fresh-water-jug','MX-I254']},
 {id:'merchant',name:'Imperial carrack',kind:'merchant',l:23,w:9,speed:1.8,crew:5,colors:['#604731','#d0b487'],cargo:['MX-I003','MX-IT14-miniature-trophy','MX-IT17-blue-cheese-wheel']},
 {id:'pirate',name:'Corsair brig',kind:'pirate',l:19,w:7,speed:2.9,crew:5,colors:['#433b3c','#6a3238'],cargo:['MX-I129','MX-IT14-deluxe-playing-card-deck','MX-I003']},
 {id:'raider',name:'Black-sail raider',kind:'pirate',l:15,w:5,speed:3.1,crew:4,colors:['#343439','#812d30'],cargo:['MX-I254','MX-IT17-anglerfish','MX-I003']},
 {id:'patrol',name:'Imperial patrol cutter',kind:'navy',l:16,w:6,speed:2.7,crew:4,colors:['#655340','#ad404a'],cargo:['MX-I003','MX-IT17-fresh-water-jug']},
 {id:'survey',name:'Salvage survey schooner',kind:'salvage',l:19,w:7,speed:1.9,crew:4,colors:['#436466','#bbc7c5'],cargo:['MX-I254','MX-UG-66069','MX-IT17-fresh-water-jug']},
 {id:'barge',name:'Drifting market barge',kind:'merchant',l:18,w:9,speed:1.2,crew:5,colors:['#6b4c35','#c6a26a'],cargo:['MX-IT17-blue-cheese-wheel','MX-IT14-miniature-trophy','MX-IT17-fresh-water-jug']},
 {id:'whaler',name:'Leviathan watch',kind:'fishing',l:20,w:8,speed:1.65,crew:5,colors:['#373f43','#e0d8c4'],cargo:['MX-IT17-fangfish','MX-IT17-anglerfish','MX-I003']},
 {id:'aether',name:'Aether cargo packet',kind:'salvage',l:21,w:8,speed:2.4,crew:4,colors:['#69757f','#b4a586'],cargo:['MX-I254','MX-IT14-miniature-trophy','MX-UG-66069']}
].map(Object.freeze));
export const FLEET_SIZE=192;
export function makeShip(seed,cx,cz,info,forced=null){
 const r=k=>oceanUnit(seed,cx,cz,8600+k),x=forced?.x??(cx+.5+(r(1)-.5)*.08)*FLEET_SIZE,z=forced?.z??(cz+.5+(r(2)-.5)*.08)*FLEET_SIZE,type=forced?.type??SHIP_TYPES[Math.floor(r(3)*SHIP_TYPES.length)],radius=forced?.radius??22+12*r(4);
 if(!forced&&r(0)>.76)return null;
 const surface=forced?.surface??SEA;
 if(!forced){const centre=info(x,z);if(!centre||centre.fluid!==21||Math.abs(centre.water-surface)>.25||centre.height>surface-3.5)return null;for(let i=0;i<16;i++){const a=i*Math.PI/8;for(const inset of [0,type.l*.6]){const q=info(x+Math.cos(a)*(radius+inset),z+Math.sin(a)*(radius+inset));if(!q||q.fluid!==21||Math.abs(q.water-surface)>.25||q.height>surface-3.5)return null}}}
 return {id:forced?.id??'fleet:'+seed+':'+cx+':'+cz,cx,cz,x,z,type:type.id,radius,surface,phase:r(5)*Math.PI*2,dir:r(6)>.5?1:-1};
}
export function shipPose(def,t,anchor=null){
 const type=SHIP_TYPES.find(q=>q.id===def.type),a=anchor??def.phase+def.dir*t*type.speed/def.radius;
 return {id:def.id,type,p:[def.x+def.radius*Math.cos(a),def.surface-.35+.12*Math.sin(t*.83+def.phase),def.z+def.radius*Math.sin(a)],yaw:a+def.dir*Math.PI/2,angle:a};
}
export const DECK=1.7,HOLD=-.65;
export function deckWidth(type,x){const h=type.l/2;return Math.max(.65,type.w/2*(1-.68*Math.pow(Math.min(1,Math.abs(x)/h),4)))}
export function deckInside(type,x,z,margin=0){return Math.abs(x)<type.l/2-margin&&Math.abs(z)<deckWidth(type,x)-margin}
export function cabinBlocked(type,x,z,px,pz){
 // Stern cabin has solid sides, a fore wall with a central doorway and a
 // generous open floor. A mast is a genuine obstacle, not a sprite.
 if(Math.hypot(x,z)<.26)return true;
 const back=-type.l*.38,front=-type.l*.15,w=type.w*.30;
 if(x>back-.19&&x<back+.19&&Math.abs(z)<w+.2)return true;
 if(x>back&&x<front&&Math.abs(Math.abs(z)-w)<.19)return true;
 if(Math.abs(x-front)<.19&&Math.abs(z)>.63&&Math.abs(z)<w+.2)return true;
 return false;
}
export function walkLocal(type,local,delta,level='deck'){
 const q=[local[0]+delta[0],local[1],local[2]+delta[2]];
 const inside=deckInside(type,q[0],q[2],level==='hold'?.42:0);
 if(!inside)return {p:level==='hold'?local.slice():q,overboard:level!=='hold'};
 if(level==='deck'&&cabinBlocked(type,q[0],q[2],local[0],local[2]))return {p:local.slice(),blocked:true};
 return {p:[q[0],level==='hold'?HOLD:DECK,q[2]],overboard:false};
}
// Institutions share the persistent imperial faction engine.
const navalFaction=(id,name,skills,ranks)=>({id,name,aliases:[name],enabled:true,skills,ranks,regions:[],relations:{},chapterBatch:0,serviceRanks:{}});
export const SEA_FACTIONS=Object.freeze([
 navalFaction('sea-fishers','The Blue Net Cooperative',['Survival','Agriculture','Mercantile'],['Deckhand','Net tender','Fisher','Skipper','Fleet keeper','Harbormaster','Tide warden','Net master','Elder','Grand skipper']),
 navalFaction('sea-merchants','The Saltroad League',['Mercantile','Etiquette','Survival'],['Deckhand','Factor','Purser','Navigator','Captain','Commodore','Senior factor','Fleet master','League master','High factor']),
 navalFaction('sea-patrol','Imperial Maritime Guard',['Long Blade','Block','Athletics'],['Marine','Watchman','Quartermaster','Lieutenant','Captain','Commodore','Rear admiral','Vice admiral','Admiral','Grand admiral']),
 navalFaction('sea-corsairs','The Black Pennant Brotherhood',['Streetwise','Sneak','Short Blade'],['Swab','Cutpurse','Boarder','Corsair','Captain','Fleet captain','Sea wolf','Pennant lord','Pirate prince','Pirate king']),
 navalFaction('sea-salvage','The Tidebound Expedition',['Perception','Survival','Mining'],['Tender','Diver','Surveyor','Salvager','Expedition leader','Master diver','Deep surveyor','Master salvager','Keeper of the Deep','Grand expeditioneer'])
]);
export const SEA_FACTION_KIND={fishing:'sea-fishers',merchant:'sea-merchants',navy:'sea-patrol',pirate:'sea-corsairs',salvage:'sea-salvage'};
