// RL01–RL03: Immutable territorial seats and streaming native architecture.
// No save-specific ownership is baked into geometry.
import {estateLayout, estateHash, ESTATE_PROVINCES, footprint, layoutForLevel} from './estate-layout.mjs';
import {baMaterial,baRoofId} from './architect.mjs?v=RL08B';
import {adId,adStyle} from './architecture-detail.mjs?v=BL09';
import {markerId,markersOf,DIRS} from './aetherstone.mjs?v=BL09';
export const REALM_PROVINCES=['heartlands','mycoria','gloamweald','rustlands','ironspine','saurath','amber','sepulchral','pale','isles','violet','aether'];
export const TRADITIONS=[
 ['Imperial feudal law','Duke','Baron','Knight','hereditary','primogeniture'],
 ['Living grove congress','Grove Sovereign','Rootkeeper','Spore Steward','elective','consensus'],
 ['Night courts & covens','Night Count','Court Lord','Coven Warden','seniority','council'],
 ['Wasteland charter','Warlord','Industrial Baron','Stronghold Captain','merit','council'],
 ['Ironspine clan covenant','High Thane','Mine Lord','Hearth Knight','seniority','clan council'],
 ['Sun dynasty','Temple Sovereign','Scaled Baron','Sun Warden','hereditary','temple council'],
 ['Hive succession','Hive Queen','Brood Regent','Cell Warden','hive','brood election'],
 ['Ancestral testament','Deathless Regent','Crypt Lord','Grave Warden','seniority','ancestral will'],
 ['Oath of the clans','High Jarl','Jarl','Huscarl','elective','thing assembly'],
 ['Maritime charter','Sea Prince','Admiral','Harbour Master','elective','merchant council'],
 ['Arcane synod','Archmagister','Sorcerer Lord','Tower Keeper','merit','magical conclave'],
 ['Aether corporate charter','Sky Prince','Director','Sky Warden','merit','shareholder council']
].map(([law,high,mid,low,mode,custom],i)=>({id:REALM_PROVINCES[i],law,high,mid,low,mode,custom}));
const H=estateHash,random=(seed,...p)=>H([seed,...p].join('|')),clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const TITLES=['Alder','Ash','Black','Bright','Cinder','Cloud','Coral','Dawn','Deep','Ember','Frost','Gold','Iron','Ivory','Kestrel','Moon','Reed','Rose','Silver','Star','Stone','Storm','Thorn','Violet','Wolf'];
const ENDS=['briar','brooke','cairn','crest','fall','gate','haven','hall','hold','marsh','mere','reach','spire','stone','vale','watch','ward','wick'];
const GIVEN=['Alda','Aldren','Bren','Cerys','Dorian','Elys','Fenric','Iona','Isolde','Keth','Maelis','Nara','Orren','Ravena','Tamsin','Varen','Ysolde','Zerin'];
const pick=(a,n)=>a[n%a.length];
const coords=g=>g.rooms.flatMap(q=>q.cells);
export function layoutExtent(g){const cells=coords(g);return [Math.min(...cells.map(q=>q[0])),Math.min(...cells.map(q=>q[1])),Math.max(...cells.map(q=>q[0]))+1,Math.max(...cells.map(q=>q[1]))+1]}
export function getEstateLayout(site){return estateLayout(site.layoutSeed,site.provinceIndex,site.scale,site.family)}
const HERALDRY=['kestrel','crown','torch','tower','crescent','wave','oak','star','key','sun','wheel','mountain','serpent','hammer','mushroom','shell','hive','lantern'];
const heraldColors=['#d9c6a2','#964952','#477e84','#6c5792','#cf9a47','#587e4d'];
const roleNames=['Sovereign','Heir','Consort','Cadet heir','Steward','Guard captain','Court mage','Chaplain','Courtier','Kennel keeper','Retainer','Household guard','Servant','Cook','Archivist','Retainer','Treasurer'];
function namedCourt(seed,d){
 const n=d.rank===0?36:d.rank===1?24:d.rank===2?16:12;
 const people=Array.from({length:n},(_,i)=>roleNames[i]??['Household guard','Servant','Courtier','Retainer','Archivist'][i%5]).map((role,i)=>({id:'rlp.'+d.id+'.'+i,name:i===0&&d.rank===0?'Malichai XIX':pick(GIVEN,random(seed,d.id,'person',i))+' '+d.house+(i>2?' '+(i-2):''),role,age:19+random(seed,d.id,'age',i)%61,merit:30+random(seed,d.id,'merit',i)%71,claim:i<=2?100-i*26:Math.max(0,48-i*2),kin:i<=3?'dynasty':'household',slot:i}));
 people[0].spouse=people[2].id;people[2].spouse=people[0].id;people[0].children=[people[1].id,people[3].id];people[2].children=people[0].children.slice();people[1].parents=[people[0].id,people[2].id];people[3].parents=people[1].parents.slice();return people;
}
function blocker(){
 const bins=new Map(),s=128;
 const keys=b=>{let a=[];for(let x=Math.floor(b[0]/s);x<=Math.floor(b[2]/s);x++)for(let z=Math.floor(b[1]/s);z<=Math.floor(b[3]/s);z++)a.push(x+','+z);return a};
 const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
 return {add(b){for(const k of keys(b)){if(!bins.has(k))bins.set(k,[]);bins.get(k).push(b)}},hit(b){return keys(b).some(k=>(bins.get(k)??[]).some(a=>hit(a,b)))}};
}
function entryCell(g){
 const yard=g.rooms.find(q=>q.category==='outdoor'),gate=g.ms.find(m=>m.id==='gate');
 const a=yard.cells.slice().sort((u,v)=>Math.hypot(v[0]-gate.x-gate.w/2,v[1]-gate.z-gate.d/2)-Math.hypot(u[0]-gate.x-gate.w/2,u[1]-gate.z-gate.d/2));
 return a[Math.floor(a.length*.25)]??a[0];
}
// The forecourt graph leads to an exterior gate, not just a decorative
// wall. Find a clear lane from a ground-floor gate hall or its courtyard
// to the outside of the occupied footprint.
function gateAccess(g){
 const extent=layoutExtent(g),ground=new Map();for(const q of g.rooms.filter(q=>q.level===0))for(const a of q.cells)ground.set(k2(...a),q);
 const hall=g.rooms.find(q=>q.level===0&&q.module==='gate'&&q.category==='circulation'),yard=g.rooms.find(q=>q.category==='outdoor'),dirs=[[1,0],[-1,0],[0,1],[0,-1]],seeds=[];
 for(const [x,z] of hall?.cells??[])for(const [dx,dz] of dirs){const n=ground.get(k2(x+dx,z+dz));if(!n||n===yard)seeds.push({from:[x,z],to:[x+dx,z+dz],delta:[dx,dz]})}
 const queue=[],prev=new Map(),start=new Map();
 for(const q of seeds){const k=k2(...q.to);if(!prev.has(k)){queue.push(q.to);prev.set(k,null);start.set(k,q)}}
 let end=null;for(let i=0;i<queue.length;i++){const a=queue[i],k=k2(...a);if(a[0]<extent[0]||a[0]>=extent[2]||a[1]<extent[1]||a[1]>=extent[3]){end=k;break}
  for(const [dx,dz] of dirs){const b=[a[0]+dx,a[1]+dz],kk=k2(...b),q=ground.get(kk);if(prev.has(kk)||q&&q!==yard)continue;prev.set(kk,k);queue.push(b)}
 }
 if(!end)return null;const path=[];let k=end;while(k){path.unshift(k.split(',').map(Number));const before=prev.get(k);if(!before)break;k=before}const gate=start.get(k);return {gate,path};
}
function layoutSpec(seed,d,attempt=0){
 const layoutSeed=random(seed,d.id,'estate',attempt),scale=d.rank===0?'citadel':d.rank===1?'castle':d.rank===2?'manor':'household';
 const family=d.rank===0?'palace':d.rank===1?'native':d.rank===2?pick(['native','march','wizard','compound'],random(seed,d.id,'family')):'native';
 const provinceIndex=REALM_PROVINCES.indexOf(d.province),g=estateLayout(layoutSeed,provinceIndex,scale,family),e=layoutExtent(g),cell=5;
 return {layoutSeed,scale,family,provinceIndex,g,e,cell};
}
function chooseSite(graph,d,p,blocks,anchor,roads,progress){
 const {seed}=graph;let spec=layoutSpec(seed,d),found=null,near=[];
 const limit=8000;
 for(let pass=0;pass<5&&!found;pass++){
  // Sample near the actual settlements first, then expand in neutral country;
  // use new seed footprints if a sprawling layout cannot fit this geography.
  if(pass>0)spec=layoutSpec(seed,d,pass);
  const {g,e,cell}=spec,ww=(e[2]-e[0])*cell,dd=(e[3]-e[1])*cell,entry=entryCell(g),access=gateAccess(g);
  const n=pass===4?2400:pass===3?1300:pass===2?580:pass===1?440:300;
  for(let k=0;k<n;k++){
   const i=k+pass*1000,angle=(random(seed,d.id,'bearing',i)%62832)/10000,
     radius=(d.rank===0?600:d.rank===1?360:d.rank===2?250:170)+Math.max(ww,dd)*.7+(random(seed,d.id,'radius',i)%(pass===0?900:pass===1?1800:pass===2?3200:5000));
   const x=Math.round(anchor.x+Math.cos(angle)*radius),z=Math.round(anchor.z+Math.sin(angle)*radius),
     x0=Math.round(x-ww/2),z0=Math.round(z-dd/2),box=[x0-8,z0-8,x0+ww+8,z0+dd+8];
   if(box.some(v=>Math.abs(v)>limit)||blocks.hit(box)||p.isHeritage(x,z))continue;
   const center=p.geography(x,z);if(center.province!==d.province)continue;
   const heights=[],wet=[];let bad=false,border=0;
   for(let j=0;j<=4&&!bad;j++)for(let i=0;i<=4;i++){
    const X=Math.round(x0+ww*i/4),Z=Math.round(z0+dd*j/4),q=p.geography(X,Z),water=p.waterSurface(X,Z,q.height);
    if(p.isHeritage(X,Z)||q.province!==d.province&&(pass<4||++border>5)){bad=true;break}heights.push(q.height);wet.push(water>=q.height-.4);
   }
   if(bad)continue;
   const underwater=wet.filter(Boolean).length,highest=Math.max(...heights),lowest=Math.min(...heights),sky=d.province==='aether',isle=d.province==='isles';
   if(!sky&&!isle&&underwater>0)continue;if(isle&&underwater>22&&pass<2)continue;
   const relief=highest-lowest;if(!sky&&!isle&&relief>(pass===0?18:pass===1?30:pass===2?45:pass===3?70:100))continue;
   const median=heights.slice().sort((a,b)=>a-b)[12],y=sky?Math.ceil(Math.max(30,highest)+22+random(seed,d.id,'float')%19):isle?Math.max(3,Math.ceil(median+1)):Math.ceil(median);
   if(y+g.maxFloor*4+16>376||y+g.minFloor*4-10< -250)continue;
   const ox=x0-e[0]*cell,oz=z0-e[1]*cell,ep=[ox+entry[0]*cell+Math.floor(cell/2),y,oz+entry[1]*cell+Math.floor(cell/2)];
   const ap=access?.path.at(-1),arrival=ap?[ox+ap[0]*cell+Math.floor(cell/2),y,oz+ap[1]*cell+Math.floor(cell/2)]:ep.slice();
   found={arrival,access,id:'estate.'+d.id,title:d.id,node:'realm-node.'+d.id,name:d.name+' Seat',province:d.province,provinceIndex:spec.provinceIndex,layoutSeed:spec.layoutSeed,scale:spec.scale,family:spec.family,cell,origin:[ox,y,oz],entry:ep,box:[box[0],Math.floor(Math.min(lowest,y+g.minFloor*4)-10),box[1],box[2],Math.ceil(Math.max(highest,y+g.maxFloor*4+18)),box[3]],rooms:g.interior,levels:[g.minFloor,g.maxFloor],buildings:g.ms.length,terrain:g.terrain,grammar:g.grammar,anchor:anchor.id,low:Math.floor(lowest),high:Math.ceil(highest),sky,water:isle&&underwater>0};
   blocks.add(box);break;
  }
 }
 return found;
}
function spur(graph,p,site,anchor,originalEdges,blocker0){
 const n={id:site.node,name:site.name,x:(site.arrival??site.entry)[0],y:(site.arrival??site.entry)[1],z:(site.arrival??site.entry)[2],province:site.province,kind:'estate',layer:site.sky?'sky':site.water?'surface':'surface'};
 let best=null;
 const near=graph.nodes.filter(q=>['capital','town','village'].includes(q.kind)&&q.province===site.province).sort((a,b)=>dist(a,n)-dist(b,n))[0]??anchor;
 const root=graph.nodes.indexOf(near);
 if(!site.sky&&!site.water){
  for(const edge of originalEdges){if(edge.path.length<2)continue;const a=graph.nodes[edge.i],b=graph.nodes[edge.j];if(a.province!==n.province&&b.province!==n.province)continue;
   for(let j=0;j<edge.path.length;j+=2){const v=edge.path[j];if(v[3])continue;const r=Math.hypot(v[0]-n.x,v[2]-n.z);if(!best||r<best.r){const endpoint=(j<edge.path.length/2?edge.i:edge.j);best={r,v,endpoint,path:endpoint===edge.i?edge.path.slice(0,j+1).map(x=>x.slice()):edge.path.slice(j).reverse().map(x=>x.slice())}}}
  }
 }
 let path=[],from=root,service=site.sky?'Airship':site.water?'Ferry':'Wagon';
 if(service==='Wagon'){
  let a=best&&best.r<800?best.v:[near.x,near.y*2,near.z,0];path=best&&best.r<800?best.path:[[near.x,near.y*2,near.z,0]];from=best&&best.r<800?best.endpoint:root;
  const start=[a[0],a[2]],finish=[n.x,n.z],b=site.box,pad=6,inner=[b[0]+8,b[2]+8,b[3]-8,b[5]-8],corners=[[inner[0]-pad,inner[1]-pad],[inner[2]+pad,inner[1]-pad],[inner[2]+pad,inner[3]+pad],[inner[0]-pad,inner[3]+pad]];
  const hits=(u,v)=>{const l=Math.hypot(v[0]-u[0],v[1]-u[1]),steps=Math.max(1,Math.ceil(l/3));for(let i=1;i<steps;i++){const x=u[0]+(v[0]-u[0])*i/steps,z=u[1]+(v[1]-u[1])*i/steps;if(x>inner[0]&&x<inner[2]&&z>inner[1]&&z<inner[3])return true}return false};
  let choices=[[start,finish]];for(let i=0;i<4;i++){choices.push([start,corners[i],finish]);for(let j=0;j<4;j++)if(j!==i)choices.push([start,corners[i],corners[j],finish])}
  const length=ps=>ps.slice(1).reduce((sum,v,i)=>sum+Math.hypot(v[0]-ps[i][0],v[1]-ps[i][1]),0);
  const poly=choices.filter(ps=>ps.slice(1).every((v,i)=>!hits(ps[i],v))).sort((a,b)=>length(a)-length(b))[0];let wet=0,invalid=!poly;
  for(let k=1;poly&&k<poly.length&&!invalid;k++){const u=poly[k-1],v=poly[k],len=Math.hypot(v[0]-u[0],v[1]-u[1]),steps=Math.max(1,Math.ceil(len/16));for(let j=1;j<=steps;j++){const x=Math.round(u[0]+(v[0]-u[0])*j/steps),z=Math.round(u[1]+(v[1]-u[1])*j/steps),h=p.vertex(x,z),water=p.waterSurface(x,z,h),onWater=h<=water+.25;wet=onWater?wet+len/steps:0;
   const inSeat=x>=site.box[0]&&x<site.box[3]&&z>=site.box[2]&&z<site.box[5];
   if(wet>90||p.isHeritage(x,z)&&!inSeat){invalid=true;break}path.push([x,Math.round(Math.max(h,water+1.5)*2),z,onWater?1:0]);}
  }
  if(invalid){service='Airship';path=[];from=root}
  else{path.at(-1)[1]=n.y*2;path.at(-1)[3]=0;for(let j=path.length-2;j>=0;j--){const u=path[j+1],v=path[j],cap=Math.floor(.55*Math.hypot(u[0]-v[0],u[2]-v[2]));v[1]=clamp(v[1],u[1]-cap,u[1]+cap)}const begin=graph.nodes[from];if(path[0][1]!==begin.y*2){service='Airship';path=[];from=root}}
 }
 const i=graph.nodes.length;graph.nodes.push(n);const metres=Math.round(path.length?path.slice(1).reduce((sum,v,j)=>sum+Math.hypot(v[0]-path[j][0],v[2]-path[j][2]),0):dist(graph.nodes[from],n));
 graph.edges.push({i:from,j:i,rank:1,path,bridges:path.filter((v,i)=>v[3]&&!path[i-1]?.[3]).length,service,metres,gold:Math.max(1,Math.ceil(metres/300)),hours:Math.max(1,Math.ceil(metres/(service==='Airship'?6000:service==='Ferry'?3000:1500))),realmSpur:true});
 site.nodeIndex=i;site.routeService=service;site.routeFrom=graph.nodes[from].id;
}
export function planRealms(graph,planner,progress=()=>{}){
 if(graph.realms)return graph.realms;const seed=graph.seed,originalEdges=graph.edges.slice(),caps=graph.nodes.filter(n=>n.kind==='capital'),settled=graph.nodes.filter(n=>['capital','town','village'].includes(n.kind)),defs=[],sites=[],unplaced=[],usedNames=new Set(),blocks=blocker();
 for(const t of graph.districts.towns){const n=graph.nodes[t.index],r=t.radius+20;blocks.add([n.x-r,n.z-r,n.x+r,n.z+r])}
 for(const r of graph.pois?.sites??[]){const b=r.box;blocks.add([b[0]-5,b[2]-5,b[3]+5,b[5]+5])}
 for(const r of graph.districts.remnants??[])blocks.add([r.x-45,r.z-45,r.x+45,r.z+45]);
 for(const e of originalEdges)for(const [x,,z] of e.path)blocks.add([x-8,z-8,x+8,z+8]);
 function make(id,province,rank,parent,anchor){
  const t=TRADITIONS[REALM_PROVINCES.indexOf(province)],base=pick(TITLES,random(seed,id,'root'))+pick(ENDS,random(seed,id,'tail'));let house=base,j=2;while(usedNames.has(house))house=base+' '+j++;usedNames.add(house);
  const title=rank===0?'Emperor':rank===1?t.high:rank===2?t.mid:t.low,domains=['Duchy','Grove Sovereignty','Night Court','Free Territory','High Clan','Solar Dynasty','Great Hive','Regency','High Jarldom','Maritime Republic','Arcane Synod','Aether Principality'],name=rank===0?'Imperial Throne of Malidor':rank===1?domains[REALM_PROVINCES.indexOf(province)]+' of '+anchor.name:title+' House '+house;
  const d={id,province,rank,parent,name,house,title,heraldry:{device:pick(HERALDRY,random(seed,id,'device')),field:heraldColors[H(id)%6],tint:H(id)%6,trim:pick(['gold','silver','copper','ivory'],random(seed,id,'trim'))},charter:rank===0?'The Imperial Charter of Malichai':t.law+' · Charter of '+house,law:rank===0?'Imperial succession council':t.law,mode:rank===0?'elective':t.mode,custom:rank===0?'provincial recognition':t.custom,anchor:anchor.id,children:[],settlements:[],claimants:[],rivals:[]};
  d.people=namedCourt(seed,d);defs.push(d);return d;
 }
 const capital=caps.find(n=>n.province==='heartlands')??caps[0];const emperor=make('rl.imperial','heartlands',0,null,capital);
 for(const cap of caps){
  const p=cap.province,root=make('rl.'+p,p,1,emperor.id,cap),towns=settled.filter(n=>n.province===p&&n!==cap).sort((a,b)=>a.kind==='town'?-1:b.kind==='town'?1:dist(a,cap)-dist(b,cap));
  // Two regional magnates each govern a pair of knightly households.
  for(let i=0;i<2;i++){const a=towns[i]??cap,baron=make(root.id+'.m'+i,p,2,root.id,a);
   for(let j=0;j<2;j++){const anchor=j===0?a:towns[(i+j+1)%Math.max(1,towns.length)]??a;make(baron.id+'.h'+j,p,3,baron.id,anchor)}
  }
 }
 const by=Object.fromEntries(defs.map(d=>[d.id,d]));for(const d of defs){if(d.parent)by[d.parent].children.push(d.id);
  const siblings=defs.filter(q=>q.id!==d.id&&q.province===d.province&&q.rank===d.rank&&q.parent===d.parent).map(q=>q.id);
  const local=defs.filter(q=>q.id!==d.id&&q.province===d.province&&q.rank===d.rank&&!siblings.includes(q.id)).sort((a,b)=>random(seed,d.id,a.id)-random(seed,d.id,b.id)).slice(0,1).map(q=>q.id);
  const foreign=d.rank===1?defs.filter(q=>q.rank===1&&q.id!==d.id).sort((a,b)=>dist(settled.find(n=>n.id===a.anchor),settled.find(n=>n.id===d.anchor))-dist(settled.find(n=>n.id===b.anchor),settled.find(n=>n.id===d.anchor))).slice(0,2).map(q=>q.id):[];
  d.rivals=[...siblings,...local,...foreign];d.claimants=d.rivals.slice(0,2)
 }
 for(const d of defs)for(const r of d.rivals)if(!by[r].rivals.includes(d.id))by[r].rivals.push(d.id);
 for(const [i,d] of defs.entries()){
  const anchor=settled.find(n=>n.id===d.anchor)??capital;progress('Surveying noble estate '+(i+1)+' / '+defs.length+' · '+d.name);
  const seat=chooseSite(graph,d,planner,blocks,anchor,originalEdges,progress);
  if(!seat){unplaced.push(d.id);d.seat=null;continue}
  d.seat=seat.id;d.center=[seat.entry[0],seat.entry[2]];sites.push(seat);spur(graph,planner,seat,anchor,originalEdges,blocks);
 }
 for(const n of settled){const lord=realmAt({titles:defs},n.province,n.x,n.z);if(lord)lord.settlements.push(n.id)}
 for(const d of defs){d.claims=d.rivals.flatMap(id=>by[id]?.settlements??[]).slice(0,3);d.claimHistory=[{at:0,holder:d.people[0].id,legal:d.id,control:d.id}];}
 graph.realms={version:1,titles:defs,sites,unplaced,roomCount:sites.reduce((sum,q)=>sum+q.rooms,0)};
 return graph.realms;
}
export function realmAt(realms,province,x,z){
 const rows=realms?.titles?.filter(d=>d.province===province&&d.seat&&d.rank===3)??[];
 // Warp boundary distance at several spatial scales, using the native estate
 // and market-road anchors. Borders meander rather than forming square grids.
 const X=x+Math.sin(z/221)*120+Math.sin((x+z)/89)*35,Z=z+Math.cos(x/241)*115+Math.sin((z-x)/103)*40;
 const score=d=>Math.hypot(d.center[0]-X,d.center[1]-Z)*(0.90+(H(d.id)%21)/100);
 return rows.reduce((best,d)=>!best||score(d)<score(best)?d:best,null)??realms?.titles?.find(d=>d.province===province&&d.rank===1)??null;
}

// Native estate geometry: one 4–5m planning cell, four-metre storeys, real
// one-metre blocks, two-high doors, alternating stair flights. The archived
// seed is the sole layout recipe; no random work during chunk generation.
const k2=(x,z)=>x+','+z,k3=(x,y,z)=>x+','+y+','+z,cache=new Map();
const palettes=[
 ['limestone','slate','flagstone'],[baMaterial(6),baMaterial(7),baMaterial(8)],[baMaterial(18),'slate','flagstone'],[baMaterial(10),baMaterial(11),'masonry'],['granite','slate','flagstone'],[baMaterial(0),baMaterial(22),'sandstone'],[baMaterial(12),baMaterial(13),baMaterial(12)],[baMaterial(18),'slate','flagstone'],['timber',baMaterial(21),'planks'],[baMaterial(14),baMaterial(19),'flagstone'],[baMaterial(15),baMaterial(19),'wardstone'],[baMaterial(17),baMaterial(16),'flagstone']
];
const adMaterial=m=>typeof m==='number'?Math.floor((m-67100)/96):m==='wardstone'?'masonry':m;
const material=(m,I)=>typeof m==='number'?m:I[m]??I.masonry;
const categoryRoom=(g,category,score=()=>0)=>g.rooms.filter(r=>r.category===category).sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
const kindFor={court:['table','chair','banner'],residential:['bed','storage','candle'],military:['armorStand','storage','lantern'],service:['workbench','barrel','cookingFire'],scholarship:['bookcase','lectern','lantern'],sacred:['table','candle','bookcase'],treasury:['storage','table','lantern'],subterranean:['barrel','storage','lantern']};
export function compiledEstate(site){
 const cacheKey=site.id+'|'+site.layoutSeed+'|'+site.origin.join(',');
 if(cache.has(cacheKey)){const q=cache.get(cacheKey);cache.delete(cacheKey);cache.set(cacheKey,q);return q}
 const g=getEstateLayout(site),C=site.cell,[ox,oy,oz]=site.origin,by=new Map(),roomsById=new Map(),column=new Map(),doors=new Map(),doorRows=[],fixtures=[],fxIndex=new Map(),fxCells=new Map(),stairs=new Map(),qCells=new Map(),moduleBy=new Map(g.ms.map(m=>[m.id,m]));
 const world=(x,z,f=0)=>[ox+x*C,oy+f*4,oz+z*C],center=(x,z,f)=>{const a=world(x,z,f);return [a[0]+Math.floor(C/2)+.5,a[1],a[2]+Math.floor(C/2)+.5]};
 for(const q of g.rooms){
  roomsById.set(q.id,q);qCells.set(q.id,q.cells);
  for(const [x,z] of q.cells){const k=k3(x,q.level,z);by.set(k,q);const k0=k2(x,z);if(!column.has(k0))column.set(k0,[]);column.get(k0).push(q)}
 }
 const rowAt=(x,f,z)=>by.get(k3(x,f,z)),localPoint=(x,z,f)=>center(x,z,f);
 function addFixture(p,kind,dir=0,config={},lit=false){
  const r={p,kind,dir,value:lit?15:0,...config};
  const rows=markersOf(r);if(rows.some(([x,y,z])=>fxCells.has(k3(x,y,z))))return false;
  for(const [x,y,z,id] of rows)fxCells.set(k3(x,y,z),id);
  const row=[...p,kind,dir,config,lit],k=k2(Math.floor(p[0]/16),Math.floor(p[2]/16));if(!fxIndex.has(k))fxIndex.set(k,[]);fxIndex.get(k).push(row);fixtures.push(row);return true;
 }
 // Doorways are exactly the shared edges in the prototype graph. Rooms
 // without an explicit physical link keep their party wall.
 for(const d of g.doors){
  if(d.vertical)continue;const [x,z]=d.at,f=d.level,vertical=Number.isInteger(x);
  let X=ox+Math.floor(x*C),Z=oz+Math.floor(z*C);
  if(!vertical)X=ox+Math.floor(x)*C+Math.floor(C/2);else Z=oz+Math.floor(z)*C+Math.floor(C/2);
  const a=roomsById.get(d.a),b=roomsById.get(d.b),outdoor=a.category==='outdoor'||b.category==='outdoor',door={x:X,z:Z,y:oy+f*4,vertical,from:d.a,to:d.b,outdoor};
  // A doorway uses the shared first column. If the western/southern side is
  // outdoors we also open its adjacent interior edge to maintain a true passage.
  for(const off of [-1,0]){const k=k3(X+(vertical?off:0),f,Z+(vertical?0:off));doors.set(k,door)}
  doorRows.push(door);
  const highTraffic=a.category==='circulation'&&b.category==='circulation'||outdoor;
  if(!highTraffic&&(H(site.id+d.a+d.b)%4===0))addFixture([X,door.y,Z],'wooddoor',vertical?0:2,{control:'either'});
 }
 const access=site.access??gateAccess(g),approach=new Set();
 if(access){const {from,to,delta}=access.gate,[x,z]=from,[dx,dz]=delta,[X,Y,Z]=world(x,z,0),mid=Math.floor(C/2);
  // Native double-width opening facing the actual exterior passage.
  const bx=X+(dx<0?0:dx>0?C-1:mid),bz=Z+(dz<0?0:dz>0?C-1:mid);for(const a of [-1,0,1])doors.set(k3(bx+(dz?a:0),0,bz+(dx?a:0)),{outdoor:true});
  const points=[center(x,z,0),...access.path.map(([u,v])=>center(u,v,0))];
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2]));for(let j=0;j<=n;j++){const u=Math.floor(a[0]+(b[0]-a[0])*j/Math.max(n,1)),v=Math.floor(a[2]+(b[2]-a[2])*j/Math.max(n,1));for(let X=u-1;X<=u+1;X++)for(let Z=v-1;Z<=v+1;Z++){const q=rowAt(Math.floor((X-ox)/C),0,Math.floor((Z-oz)/C));if(!q||q.category==='outdoor')approach.add(k2(X,Z));}}}
 }
 for(const d of g.doors.filter(q=>q.vertical)){
  const a=roomsById.get(d.a),b=roomsById.get(d.b),lo=a.level<b.level?a:b,hi=a.level<b.level?b:a;
  if(!lo.stair||!hi.stair)continue;const [x,z]=lo.stair,[X,Y,Z]=world(x,z,lo.level),odd=((lo.level%2+2)%2)===1;
  // Alternate lateral lanes on successive floors. Four rising steps and
  // a side-access landing; the incoming shaft never intersects next flight.
  const lane=odd?C-2:1,aisle=Math.floor(C/2),run=[],first=odd?3.75:.25,last=odd?.25:3.75;
  // At each landing, move along the clear central aisle to the low
  // tread of the stair, never approach through the high vertical riser.
  run.push([X+aisle+.5,Y,Z+first]);
  for(let h=0;h<3;h++){stairs.set(k3(X+aisle,Y+h,Z+Math.floor(first)),{name:'air'});stairs.set(k3(X+aisle,Y+4+h,Z+Math.floor(last)),{name:'air'})}
  for(let j=0;j<4;j++){const zz=odd?3-j:j,py=Y+j,px=X+lane,pz=Z+zz;
   run.push([px+.5,py+.5,pz+(odd?.75:.25)],[px+.5,py+1,pz+(odd?.25:.75)]);
   stairs.set(k3(px,py,pz),{name:'planks_stair_'+(odd?3:1)});
   for(let h=1;h<=3;h++)stairs.set(k3(px,py+h,pz),{name:'air'});
  }
  run.push([X+aisle+.5,Y+4,Z+last]);
  lo.rlStair={to:hi.id,run};hi.rlDown={to:lo.id,run:run.slice().reverse()};
 }
 let depot=null;
 const treasury=categoryRoom(g,'treasury',r=>-Math.abs(r.level));
 const treasuryId=treasury[0]?.id??categoryRoom(g,'service')[0]?.id??g.rooms.find(r=>r.category!=='circulation'&&r.category!=='outdoor')?.id;
 for(const q of g.rooms){
  if(q.category==='circulation'||q.category==='outdoor')continue;const [x,z]=q.cells[0],[X,Y,Z]=world(x,z,q.level),furn=kindFor[q.category]??['table','lantern'];
  // The central two metres remain a clear room entry/waypoint. Real native
  // furniture populates the perimeter, not the door openings.
  const mid=Math.floor(C/2),corners=[[1,1],[C-2,C-2],[1,C-2],[C-2,1]];
  const canFurnish=(p,kind,dir,lit)=>markersOf({p,kind,dir,value:lit?15:0}).every(([X,Y,Z])=>{
   const tx=Math.floor((X-ox)/C),tz=Math.floor((Z-oz)/C),u=((X-ox)%C+C)%C,v=((Z-oz)%C+C)%C,f=Math.floor((Y-oy)/4),here=rowAt(tx,f,tz);
   if(here?.id!==q.id||u===0||u===C-1||v===0||v===C-1||u===mid&&v===mid)return false;
   const open=(dx,dz)=>{const adj=rowAt(tx+dx,f,tz+dz);if(adj?.id===q.id)return true;const [x,,z]=world(tx,tz,f);return doors.has(k3(x+(dx<0?0:dx>0?C-1:mid),f,z+(dz<0?0:dz>0?C-1:mid)))};
   if(u===mid&&((v<mid&&open(0,-1))||(v>mid&&open(0,1))))return false;
   if(v===mid&&((u<mid&&open(-1,0))||(u>mid&&open(1,0))))return false;
   return true;
  });
  const put=(kind,start,lit=false)=>{for(let j=0;j<q.cells.length;j++){const [tx,tz]=q.cells[j],[A,B,D]=world(tx,tz,q.level);for(let k=0;k<4;k++){const [u,v]=corners[(start+k)%4],p=[A+u,B,D+v];for(let dir=0;dir<4;dir++)if(canFurnish(p,kind,dir,lit)&&addFixture(p,kind,dir,kind==='banner'?{tint:H(site.title)%6}:{},lit))return p;}}return null};
  const isDepot=q.id===treasuryId;
  if(isDepot)depot=put('storage',0)??depot;else put(furn[0],0);
  if(C>=5&&H(site.id+q.id)%3!==0)put(furn[1]??'lantern',1);
  if(q.category==='court'&&(/throne/i.test(q.label)||H(q.id+site.id)%3===0))put('banner',3);else if(H(q.id+site.id)%2===0)put('lantern',2,true);
  if(q.cells.length>=2){const extra={court:['chair','table','banner'],residential:['chair','storage','table'],military:['armorStand','barrel'],service:['table','storage','barrel'],scholarship:['lectern','bookcase','chair'],sacred:['lectern','banner','candle'],treasury:['storage','barrel'],subterranean:['storage','workbench']}[q.category]??[];
   for(let j=0;j<Math.min(extra.length,q.cells.length);j++)put(extra[j],(j+2)%4,extra[j]==='candle');
  }
 }
 // RL08B: room-by-room native sconces. Keep existing furniture and IDs.
 // Test the same asymmetrical native party-wall rules used by the stamper.
 const lamps=new Map(),torchedBack=new Set(),sideDirs=[[1,0],[-1,0],[0,1],[0,-1]];
 function solidWallAt(x,y,z){
  const tx=Math.floor((x-ox)/C),tz=Math.floor((z-oz)/C),f=Math.floor((y-oy)/4),u=((x-ox)%C+C)%C,v=((z-oz)%C+C)%C,q=rowAt(tx,f,tz);
  if(!q||q.category==='outdoor'||moduleBy.get(q.module)?.kind==='bridge'||stairs.has(k3(x,y,z))||fxCells.has(k3(x,y,z)))return false;
  return (u===0&&rowAt(tx-1,f,tz)?.id!==q.id)||(v===0&&rowAt(tx,f,tz-1)?.id!==q.id)||(u===C-1&&(!rowAt(tx+1,f,tz)||rowAt(tx+1,f,tz)?.category==='outdoor'))||(v===C-1&&(!rowAt(tx,f,tz+1)||rowAt(tx,f,tz+1)?.category==='outdoor'));
 }
 for(const q of g.rooms){
  if(q.category==='outdoor')continue;
  if(moduleBy.get(q.module)?.kind==='bridge'){
   // Open skybridges have no wall to mount a torch to. Native floor lanterns
   // at the edges illuminate their lanes without narrowing the central path.
   for(let i=0;i<q.cells.length;i+=2){const [tx,tz]=q.cells[i],[X,Y,Z]=world(tx,tz,q.level);
    const p=[X+1,Y,Z+1];if(!stairs.has(k3(...p))&&!doors.has(k3(X+1,q.level,Z+1)))addFixture(p,'lantern',0,{tint:0},true);
   }
   continue;
  }
  for(const [tx,tz] of q.cells){
   const [X,Y,Z]=world(tx,tz,q.level),mid=Math.floor(C/2),candidates=[];
   for(let u=0;u<C;u++)for(let v=0;v<C;v++){
    const p=[X+u,Y+2,Z+v],key=k3(...p);
    if(solidWallAt(...p)||stairs.has(key)||fxCells.has(key)||doors.has(k3(p[0],q.level,p[2])))continue;
    for(let mount=0;mount<4;mount++){const [dx,dz]=sideDirs[mount],back=[p[0]+dx,p[1],p[2]+dz];if(!solidWallAt(...back)||doors.has(k3(back[0],q.level,back[2])))continue;
     // Fit closer to the center of a wall bay, not into the stair throat.
     const score=Math.abs((dx?v:u)-mid)+H(site.id+'lamp'+p.join(',')+mount)%100/200;
     candidates.push({p,mount,back,score});
    }
   }
   const key=q.level+'|'+q.id,prior=lamps.get(key)??[];
   // One light per five-metre wall bay; opposite rooms cannot borrow each
   // other's light. An open hall can use several widely spaced wall bays.
   candidates.sort((a,b)=>a.score-b.score);
   const z=candidates.find(a=>prior.every(p=>Math.hypot(p[0]-a.p[0],p[2]-a.p[2])>=4));
   if(z&&addFixture(z.p,'walltorch',z.mount^1,{mount:z.mount},true)){
    prior.push(z.p);lamps.set(key,prior);torchedBack.add(k3(...z.back));
    // Heraldic cloth on prestigious interior walls, not in doorways.
    if(['court','sacred','circulation'].includes(q.category)&&H(site.id+q.id+tx+','+tz)%4===0&&!q.stair){
     const b=[z.p[0],z.p[1]-1,z.p[2]],back=[z.back[0],z.back[1]-1,z.back[2]];
     if(!solidWallAt(...b)&&solidWallAt(...back)&&!fxCells.has(k3(...b))&&!stairs.has(k3(...b))&&!doors.has(k3(b[0],q.level,b[2]))&&addFixture(b,'banner',z.mount^1,{mount:z.mount,tint:H(site.title)%6}))torchedBack.add(k3(...back))
    }
   }
  }
 }
 // The courtyard is a real entry paving; no fake roof over outdoors.
 const yard=g.rooms.find(r=>r.category==='outdoor');
 const stations={};
 function station(room,offset=0){const c=room.cells[Math.abs(offset)%room.cells.length],p=center(c[0],c[1],room.level);p[0]=Math.floor(p[0])+.5;p[2]=Math.floor(p[2])+.5;return p}
 const preferredCache=new Map();function preferred(cat,level=0){const k=cat+'|'+level;if(!preferredCache.has(k))preferredCache.set(k,g.rooms.filter(q=>q.category===cat).sort((a,b)=>Math.abs(a.level-level)-Math.abs(b.level-level)||a.id.localeCompare(b.id)));return preferredCache.get(k)}
 function roomAt(p){return rowAt(Math.floor((p[0]-ox)/C),Math.floor((p[1]-oy+.05)/4),Math.floor((p[2]-oz)/C))}
 function stairPosition(q){return q.stair?center(q.stair[0],q.stair[1],q.level):station(q)}
 // Walkable path between actual room cells (never a straight line through a
 // different room). Horizontal edges require actual doorways; vertical ones
 // are admitted only through the paired stair cell.
 const horizontal=new Map();
 for(const d of g.doors.filter(d=>!d.vertical)){
  const [x,z]=d.at,f=d.level;
  const a=Number.isInteger(x)?[x-1,Math.floor(z)]:[Math.floor(x),z-1],b=Number.isInteger(x)?[x,Math.floor(z)]:[Math.floor(x),z];
  const A=k3(a[0],f,a[1]),B=k3(b[0],f,b[1]);horizontal.set(A+'|'+B,true);horizontal.set(B+'|'+A,true);
 }
 function route(from,to,limit=12000){
  const F=[Math.floor((from[0]-ox)/C),Math.floor((from[1]-oy+.05)/4),Math.floor((from[2]-oz)/C)],T=[Math.floor((to[0]-ox)/C),Math.floor((to[1]-oy+.05)/4),Math.floor((to[2]-oz)/C)];
  const a=k3(...F),b=k3(...T);if(!by.has(a)||!by.has(b))return null;
  const queue=[F],prev=new Map([[a,null]]),edges=new Map();
  for(let i=0;i<queue.length&&i<limit;i++){const cur=queue[i],k=k3(...cur);if(k===b)break;const [x,f,z]=cur,q=by.get(k);
   const adj=[[x+1,f,z],[x-1,f,z],[x,f,z+1],[x,f,z-1]];
   if(q.stair&&q.stair[0]===x&&q.stair[1]===z){if(q.rlStair)adj.push([x,f+1,z]);if(q.rlDown)adj.push([x,f-1,z])}
   for(const at of adj){const kk=k3(...at),r=by.get(kk);if(!r||prev.has(kk))continue;
    if(at[1]===f&&q.id!==r.id&&!horizontal.has(k+'|'+kk))continue;
    if(at[1]!==f){const ex=at[1]>f?q.rlStair:q.rlDown;if(!ex||ex.to!==r.id)continue;edges.set(kk,ex.run)}
    prev.set(kk,k);queue.push(at);
   }
  }
  if(!prev.has(b))return null;const cells=[];for(let k=b;k!==a;k=prev.get(k))cells.unshift(k);const result=[];let old=a;
  const detour=(cell,side)=>{const [x,f,z]=cell,room=rowAt(x,f,z);if(!room?.stair||room.stair[0]!==x||room.stair[1]!==z)return [];const [X,Y,Z]=world(x,z,f),lane=side>0?C-.5:.5,mid=Math.floor(C/2)+.5;return [[X+mid,Y,Z+C-.5],[X+lane,Y,Z+C-.5],[X+lane,Y,Z+mid]]};
  for(const k of cells){const at=k.split(',').map(Number),before=old.split(',').map(Number),[x,f,z]=at,run=edges.get(k);if(run)result.push(...run.map(p=>p.slice()));
   else if(x!==before[0]){const sign=Math.sign(x-before[0]);result.push(...detour(before,sign),...detour(at,-sign).reverse())}
   result.push(center(x,z,f));old=k;
  }result.push(to.slice());return result;
 }
 const result={g,C,by,column,approach,doors,doorRows,fixtures,fxIndex,fxCells,stairs,roomsById,depot,station,preferred,roomAt,route,localPoint,stairPosition,moduleBy,torchedBack,origin:site.origin};
 cache.set(cacheKey,result);while(cache.size>10)cache.delete(cache.keys().next().value);return result;
}
export function estateFixtures(site,x,y,z,r=44){
 const c=compiledEstate(site),out=[];for(let cx=Math.floor((x-r)/16);cx<=Math.floor((x+r)/16);cx++)for(let cz=Math.floor((z-r)/16);cz<=Math.floor((z+r)/16);cz++)for(const f of c.fxIndex.get(k2(cx,cz))??[])if(Math.hypot(f[0]-x,f[1]-y,f[2]-z)<r)out.push(f);return out;
}
export class RealmStamp{
 constructor(realms,planner){this.planner=planner;this.tiles=new Map();for(const site of realms?.sites??[]){const b=site.box;for(let x=Math.floor(b[0]/16);x<=Math.floor(b[3]/16);x++)for(let z=Math.floor(b[2]/16);z<=Math.floor(b[5]/16);z++){const k=k2(x,z);if(!this.tiles.has(k))this.tiles.set(k,[]);this.tiles.get(k).push(site)}}}
 near(x,z,pad=0){for(let i=Math.floor((x-pad)/16);i<=Math.floor((x+pad)/16);i++)for(let j=Math.floor((z-pad)/16);j<=Math.floor((z+pad)/16);j++)if((this.tiles.get(k2(i,j))??[]).some(s=>x+pad>=s.box[0]&&x-pad<=s.box[3]&&z+pad>=s.box[2]&&z-pad<=s.box[5]))return true;return false}
 fixtures(x,y,z,r=44){const sites=new Set();for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++)for(const s of this.tiles.get(k2(i,j))??[])sites.add(s);return [...sites].flatMap(s=>estateFixtures(s,x,y,z,r))}
 build(base,cx,cy,cz,I){
  const rows=this.tiles.get(k2(cx,cz));if(!rows?.length)return base;const X=cx*16,Y=cy*16,Z=cz*16;
  let out=base,write=false;const set=(x,y,z,n)=>{if(y<Y||y>=Y+16)return;if(!Number.isInteger(n))throw Error('Invalid estate voxel '+n);if(!write){out=typeof base==='number'?new Uint32Array(4096).fill(base):Uint32Array.from(base);write=true}out[x-X+16*(z-Z)+256*(y-Y)]=n};
  for(const site of rows){if(Y>=site.box[4]||Y+16<=site.box[1])continue;const c=compiledEstate(site),C=c.C,[ox,oy,oz]=site.origin,[wall0,roof0,floor0]=palettes[site.provinceIndex],wall=material(wall0,I),roof=material(roof0,I),floor=material(floor0,I),trim=I.planks??I.masonry,style=adStyle(site.province),baseMat=adMaterial(wall0),roofMat=adMaterial(roof0);
   for(let x=X;x<X+16;x++)for(let z=Z;z<Z+16;z++){
    const tx=Math.floor((x-ox)/C),tz=Math.floor((z-oz)/C),lx=((x-ox)%C+C)%C,lz=((z-oz)%C+C)%C,qs=c.column.get(k2(tx,tz));if(c.approach.has(k2(x,z))){const ground=Math.floor(this.planner?.vertex?.(x,z)??site.low);for(let y=Math.max(Y,site.sky?oy-4:Math.min(oy-2,ground-1));y<Math.min(Y+16,oy+3);y++)if(!(site.arrival&&x===site.arrival[0]+2&&z===site.arrival[2]&&y>=oy))set(x,y,z,y===oy-1?I.flagstone:y<oy-1?wall:I.air);if(!qs?.length)continue}if(!qs?.length)continue;
    const minF=Math.min(...qs.map(q=>q.level)),maxF=Math.max(...qs.map(q=>q.level)),bottom=oy+minF*4,top=oy+(maxF+1)*4,hasGround=qs.some(q=>q.level===0),natural=hasGround&&!site.sky&&!site.water?Math.floor(this.planner?.vertex?.(x,z)??site.low):site.low;
    const get=(f,a=tx,b=tz)=>c.by.get(k3(a,f,b));
    for(let y=Math.max(Y,site.sky?bottom-7:Math.min(bottom-5,natural-2));y<Math.min(Y+16,Math.max(top+10,site.high+3));y++){
     const step=c.stairs.get(k3(x,y,z)),fx=c.fxCells.get(k3(x,y,z));if(step){set(x,y,z,material(step.name,I));continue}if(fx!==undefined){set(x,y,z,fx);continue}
     const f=Math.floor((y-oy)/4),ry=((y-oy)%4+4)%4,q=get(f),above=get(f+1),door=c.doors.get(k3(x,f,z));
     if(q){
      if(q.category==='outdoor'){if(ry===3){if(above&&above.category!=='outdoor')set(x,y,z,floor);else if(f===0&&y>=natural)set(x,y,z,I.air)}else if(f===0)set(x,y,z,I.air);continue}
      const m=c.moduleBy.get(q.module);
      if(ry===3){
       const faces=[lx===0&&(!get(f,tx-1,tz)||get(f,tx-1,tz)?.category==='outdoor')?1:-1,lx===C-1&&(!get(f,tx+1,tz)||get(f,tx+1,tz)?.category==='outdoor')?3:-1,lz===0&&(!get(f,tx,tz-1)||get(f,tx,tz-1)?.category==='outdoor')?2:-1,lz===C-1&&(!get(f,tx,tz+1)||get(f,tx,tz+1)?.category==='outdoor')?0:-1].filter(r=>r>=0);
       set(x,y,z,faces.length===1&&m?.kind!=='bridge'?adId(style.band,adMaterial(above?floor0:roof0),style.trim,faces[0]):above?floor:roof);continue
      }
      if(m?.kind==='bridge'){set(x,y,z,I.air);continue}
      // West/north shared walls; east/south exterior boundaries only. The
      // second column of a doorway opens an outside edge into a courtyard.
      const a=lx===0?get(f,tx-1,tz):null,b=lz===0?get(f,tx,tz-1):null,
        east=lx===C-1?get(f,tx+1,tz):null,south=lz===C-1?get(f,tx,tz+1):null;
      const boundary=(lx===0&&a?.id!==q.id)||(lz===0&&b?.id!==q.id)||(lx===C-1&&(!east||east.category==='outdoor'))||(lz===C-1&&(!south||south.category==='outdoor'));
      const exterior=lx===0&&(!a||a.category==='outdoor')||lz===0&&(!b||b.category==='outdoor')||lx===C-1&&(!east||east.category==='outdoor')||lz===C-1&&(!south||south.category==='outdoor');
      if(door&&ry<=1){set(x,y,z,I.air);continue}
      if(q.stair&&q.stair[0]===tx&&q.stair[1]===tz&&lz===C-1&&lx>0&&lx<C-1&&ry<=1){set(x,y,z,I.air);continue}
      if(!boundary){set(x,y,z,I.air);continue}
      const window=exterior&&ry===1&&(lx===Math.floor(C/2)||lz===Math.floor(C/2))&&H(site.id+tx+','+tz+','+f)%3!==0;
      // Native sculpted profiles, oriented to the outer face. Keep a
      // full-depth solid backing at torch mounts and preserve all doors.
      const faces=[lx===0&&(!a||a.category==='outdoor')?1:-1,lx===C-1&&(!east||east.category==='outdoor')?3:-1,lz===0&&(!b||b.category==='outdoor')?2:-1,lz===C-1&&(!south||south.category==='outdoor')?0:-1].filter(r=>r>=0);
      if(c.torchedBack.has(k3(x,y,z))){set(x,y,z,wall);continue}
      if(faces.length===1){
       const r=faces[0],along=r%2?lz:lx,pattern=H(site.id+tx+','+tz+','+f)%3;
       const form=window?style.window:along===0||along===C-1?style.upright:along===Math.floor(C/2)&&pattern!==0?(ry===0?'sill':ry===2?'lintel':style.motif):ry===0?(f===0?'plinth':style.band):ry===2?'lintel':along%2===1?style.motif:style.upright;
       set(x,y,z,adId(form,baseMat,style.trim,r));continue
      }
      if(boundary&&!exterior&&ry<2&&!door){
       const r=lx===0?3:lz===0?0:0,along=lx===0?lz:lx;
       if(along!==Math.floor(C/2)&&(along%2===1||ry===0)){set(x,y,z,adId(ry===0?'plinth':style.motif,baseMat,style.trim,r));continue}
      }
      set(x,y,z,window?I.glass:wall);continue;
     }
     // Foundation for an occupied floor or a genuine floating island deck;
     // do not fill the void below elevated corridors or ordinary upper storeys.
     if(above&&ry===3){set(x,y,z,above.category==='outdoor'?I.flagstone:floor);continue}
     const bottomQ=get(minF);
     if(y<bottom&&y>=bottom-6&&bottomQ&&c.moduleBy.get(bottomQ.module)?.kind!=='bridge'&&(minF<=0||site.sky)){
      set(x,y,z,site.sky?I.granite:wall);continue;
     }
     if(hasGround&&y<oy&&y>=Math.min(natural,oy-5)&&y>=oy-24&&minF>=0){set(x,y,z,wall);continue}
     // Trim trees/cliffs only inside each actual occupied column, not
     // throughout the bounding rectangle. Native roof silhouette above it.
     if(y>=top&&(maxF>=0||natural<top)){
      const qTop=get(maxF),m=qTop&&c.moduleBy.get(qTop.module),deck=qTop?.category==='outdoor';
      if(deck){if(y>=top-1)set(x,y,z,I.air);continue}
      if(m&&m.kind!=='bridge'){
       const q=layoutForLevel(m,maxF),u=(x-ox)/C-(q.x+q.w/2),v=(z-oz)/C-(q.z+q.d/2),roofKind=m.roof??(m.kind==='tower'||m.kind==='keep'?'flat':'gabled');
       const rounded=['mushroom','dome','hive','tomb','spire','arcane','temple','stepped'].includes(roofKind),pitched=['gabled','gothic','nordic','naval','factory'].includes(roofKind);
       const rise=(X,Z)=>{
        const u=(X-ox)/C-(q.x+q.w/2),v=(Z-oz)/C-(q.z+q.d/2);
        if(rounded){const a=Math.abs(u)/(q.w/2),b=Math.abs(v)/(q.d/2),r=Math.max(0,1-(['mushroom','dome','hive'].includes(roofKind)?Math.hypot(a,b):Math.max(a,b)));return (['mushroom','dome','hive'].includes(roofKind)?Math.sqrt(r):r)*(['spire','arcane'].includes(roofKind)?Math.min(12,C*2):['mushroom','dome','hive'].includes(roofKind)?4:6)}
        if(pitched){const r=q.w>q.d?1-Math.abs(v)/(q.d/2):1-Math.abs(u)/(q.w/2);return Math.max(0,r*(roofKind==='nordic'?5:3))}
        return 0
       };
       if(rounded||pitched){
        const hs=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>Math.round(rise(x+a,z+b)*4)),h=hs.map(v=>clamp(v-(y-top)*4,0,4));
        if(h.every(v=>v===4))set(x,y,z,roof);
        else if(h.some(v=>v>0))set(x,y,z,baRoofId(roofMat,h));
        else if(y<=Math.max(top+Math.ceil(Math.max(...hs)/4)+2,natural+1))set(x,y,z,I.air);
       }else{const lift=((lx===0||lz===0||lx===C-1||lz===C-1)&&((!get(maxF,tx-1,tz)&&lx===0)||(!get(maxF,tx+1,tz)&&lx===C-1)||(!get(maxF,tx,tz-1)&&lz===0)||(!get(maxF,tx,tz+1)&&lz===C-1)))&&(x+z)%2===0?1:0;
        if(y<top+lift)set(x,y,z,roof);else if(y<=Math.max(top+lift+2,natural+1))set(x,y,z,I.air);
       }
      }
     }
    }
   }
  }
  return out;
 }
}
