// IW22. Infinite, independently owned wilderness sites. No global allocation,
// no random state, no saved copies of unvisited repeats. Every component is a
// normal native authored voxel layout, with deterministic loot and fixtures.
import {coordinateHash,contains} from './imperial-terrain.mjs'
export const WILD_SITE_CELL=80
const C=WILD_SITE_CELL,U=4294967296,cacheLimit=512
const storyCategories=['camp','farm','rest','fort','service','ruin','sanctum','cave','mine','landmark','industry','travel','well','nest','vignette','ambush','cache','scenic','fragment','altar'];
const majorCategories=new Set(['camp','farm','fort','service','ruin','sanctum','cave','mine','landmark','industry','travel']);
const compactCategories=['rest','cache','fragment','well','scenic','altar','vignette','nest','ambush'];
const categories=['camp','farm','rest','fort','service','ruin','sanctum','camp','farm','cave','mine','landmark','industry','rest','ruin','fort']
const names=['Fern','Moon','Fox','Willow','Ash','Silver','Oak','Briar','Moss','Sedge','Amber','Flint','Rook','Thorn','Hazel','Mallow','Rose','Dawn','Star','Ivy','Dusk','Cinder','Raven','Birch']
const endings=['brook','watch','hollow','ridge','vale','ford','crest','reach','mill','mere','wood','cross','stone','bridge','heath','fell']
const suffix={camp:'Camp',farm:'Holding',rest:'Hedge Cottage',fort:'Redoubt',service:'Homestead',ruin:'Ruins',sanctum:'Shrine',landmark:'Monument',industry:'Workshop',cave:'Cavern',mine:'Mine',fragment:'Broken Arch',altar:'Offering Stone',vignette:'Abandoned Camp'}
const intersect=(a,b)=>a[0]<b[3]&&b[0]<a[3]&&a[2]<b[5]&&b[2]<a[5]
export class WildernessPOIs{
 constructor(planner,pois,staticTiles,bake){
  this.p=planner;this.adVersion=pois.adVersion;this.seed=planner.seed;this.staticTiles=staticTiles;this.bake=bake;this.cache=new Map();this.pools=new Map()
  this.renaissance=pois.storyVersion===1&&Array.isArray(pois.repeats)&&pois.repeats.length>0;this.families=new Map();this.categoryOrder=storyCategories.slice().sort((a,b)=>coordinateHash(this.seed,a.charCodeAt(0),a.length,a.charCodeAt(a.length-1))-coordinateHash(this.seed,b.charCodeAt(0),b.length,b.charCodeAt(b.length-1))||a.localeCompare(b));this.cottage=!this.renaissance&&pois.sites.find(r=>r.id==='heartlands.atlas.rest-008')
  // All reusable designs are drawn from the existing, independently validated
  // authored catalogue, but never clone a named artifact or a unique resident.
  for(const r of (this.renaissance?[...pois.sites.filter(r=>r.design.story&&!r.design.story.signature),...pois.repeats]:pois.sites)){
   if(!r.id.includes('.atlas.')&&!r.id.includes('.repeat.')||!r.design||r.design.size[0]>26||r.design.size[2]>28||r.design.depth>25)continue
   const k=r.province+':'+r.category+':'+r.layer
   if(!this.pools.has(k))this.pools.set(k,[])
   this.pools.get(k).push(r)
  }
  for(const [k,pool] of this.pools){pool.sort((a,b)=>a.id.localeCompare(b.id));if(this.renaissance){const groups=new Map();for(const t of pool){const id=t.design.story?.family??t.id;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(t)}this.families.set(k,[...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0])).map(a=>a[1]))}}
 } 
 preferred(i,j){const local=((i%5+5)%5)+5*((j%4+4)%4);return this.categoryOrder[local]}
 choose(key,i,j,attempt,roll){
  const pool=this.pools.get(key);if(!pool?.length)return null;
  if(!this.renaissance)return pool[Math.floor(roll*pool.length)];
  const gs=this.families.get(key),n=gs.length,offset=coordinateHash(this.seed,key.length,5313,key.charCodeAt(0))%n;
  // A deterministic checkerboard favors different story families for
  // adjacent owner cells, independent of visitation order and cache state.
  const index=((i+j+offset+attempt)%n+n)%n,g=gs[index];return g[Math.floor(roll*g.length)]

 }
 random(i,j,k){return coordinateHash(this.seed,i,j,k)/U}
 blocked(b){
  const p=this.p
  for(let cx=Math.floor((b[0]-5)/16);cx<=Math.floor((b[3]+4)/16);cx++)for(let cz=Math.floor((b[2]-5)/16);cz<=Math.floor((b[5]+4)/16);cz++){
   const k=cx+','+cz
   if(p.streets?.tiles.has(k)||p.roadbed?.tiles.has(k))return true
   if((this.staticTiles.get(k)||[]).some(r=>intersect([b[0]-7,b[1],b[2]-7,b[3]+7,b[4],b[5]+7],r.box)))return true
  }
  if(this.renaissance&&p.underworld){
   const u=p.underworld;for(let x=Math.floor((b[0]-20)/128);x<=Math.floor((b[3]+20)/128);x++)for(let z=Math.floor((b[2]-20)/128);z<=Math.floor((b[5]+20)/128);z++)
    if([u.entrance(x,z),u.cave(x,z),u.access(x,z)].some(v=>v&&intersect(b,v.box)))return true;
  }
  return false
 }
 at(i,j){
  if(!Number.isSafeInteger(i)||!Number.isSafeInteger(j))return null
  const key=i+','+j;if(this.cache.has(key)){const a=this.cache.get(key);this.cache.delete(key);this.cache.set(key,a);return a}
  const r=this.make(i,j);this.cache.set(key,r);if(this.cache.size>cacheLimit)this.cache.delete(this.cache.keys().next().value);return r
 }
 id(id){
  const m=/^wild\.(-?\d+)\.(-?\d+)$/.exec(id);return m?this.at(Number(m[1]),Number(m[2])):null
 }
 make(i,j){
  const p=this.p,X=i*C,Z=j*C,r=k=>this.random(i,j,k)
  if(!contains(X+4,0,Z+4)||!contains(X+C-4,0,Z+C-4))return null
  // Keep the original glade/caves and existing named structures. Everywhere
  // else a cell has its own independent candidate circuit (156 cells/km²).
  if(Math.hypot(X+C/2-p.startX,Z+C/2-p.startZ)<125)return null
  const desired=this.renaissance?this.preferred(i,j):categories[Math.floor(r(5000)*categories.length)],angle=r(5001)*Math.PI*2;
  const offsets=[[0,0],[17,0],[-17,0],[0,17],[0,-17],[17,17],[-17,17],[17,-17],[-17,-17],[0,26],[26,0],[-26,0],[0,-26]]
  const u=Math.cos(angle),v=Math.sin(angle),jitterX=(r(5002)-.5)*12,jitterZ=(r(5003)-.5)*12
  const probes=[]
  for(const [dx,dz] of offsets){
   const x=Math.round(X+C/2+dx*u-dz*v+jitterX),z=Math.round(Z+C/2+dx*v+dz*u+jitterZ)
   if(p.isHeritage(x,z)||p.startDistance(x,z)<115)continue
   const q=p.geography(x,z)
   if(q.height-p.waterSurface(x,z,q.height)<1)continue
   probes.push({x,z,q})
  }
  // Prefer a meaningful building, falling back to compact landmarks in
  // terrain where a full holding or dungeon footprint cannot safely fit.
  const nearKinds=new Set();if(this.renaissance)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a||b)nearKinds.add(this.preferred(i+a,j+b));
  const fallback=this.renaissance?compactCategories.slice().sort((a,b)=>Number(nearKinds.has(a))-Number(nearKinds.has(b))||coordinateHash(this.seed,i,a.charCodeAt(0)*131+a.length,j)-coordinateHash(this.seed,i,b.charCodeAt(0)*131+b.length,j)):null;
  const urbanFallback=this.renaissance&&majorCategories.has(desired)?[...majorCategories].filter(k=>k!==desired&&k!=='cave'&&k!=='mine').sort((a,b)=>Number(nearKinds.has(a))-Number(nearKinds.has(b))||coordinateHash(this.seed,i,a.charCodeAt(0)*193+a.length,j)-coordinateHash(this.seed,i,b.charCodeAt(0)*193+b.length,j)).slice(0,2):[];
  const group=this.renaissance?[...new Set([desired,...urbanFallback,...fallback.slice(0,6),'camp','rest'])]:[desired,...(desired==='cave'||desired==='mine'?['camp','rest','ruin']:['camp','rest','fort']), 'fragment','altar','vignette']
  for(let k=0;k<group.length;k++){
   const category=group[k],layer=category==='cave'||category==='mine'?'underground':'surface'
   for(let h=0;h<probes.length;h++){
    const c=probes[h],pool=this.pools.get(c.q.province+':'+category+':'+layer)
    if(!pool?.length)continue
    // Reuse the real cottage for a fraction of shelters, with regional loot.
    const template=this.choose(c.q.province+':'+category+':'+layer,i,j,k+h,r(5100+k*23+h)),cottage=category==='rest'&&this.cottage&&r(5201)<.62
    const source=cottage?this.cottage:template,d=source.design,[w,H,D]=d.size,drop=layer==='underground'?d.depth:0
    const x=c.x-Math.floor(w/2),z=c.z-Math.floor(D/2),ex=x+d.entry[0],mouth=z-2*drop-2
    const box=[x-1,-128,mouth-1,x+w+1,384,z+D+1]
    // Fully inside a unique owner cell. Neighboring cells cannot collide.
    if(box[0]<X+4||box[2]<Z+4||box[3]>X+C-4||box[5]>Z+C-4||this.blocked(box))continue
    let low=Infinity,high=-Infinity,ok=true
    const samples=[[ex,mouth],[ex,mouth-2],[x,z],[x+w,z],[x,z+D],[x+w,z+D],[c.x,c.z]]
    for(let a=x+3;a<x+w;a+=5)for(let b=z+3;b<z+D;b+=5)samples.push([a,b])
    if(drop)for(let b=mouth+3;b<z;b+=4)samples.push([ex,b])
    for(const [a,b] of samples){
     if(p.isHeritage(a,b)){ok=false;break}
     const q=p.geography(a,b)
     if(q.province!==c.q.province||q.height-p.waterSurface(a,b,q.height)<.75){ok=false;break}
     low=Math.min(low,q.height);high=Math.max(high,q.height)
     if(high-low>Math.min(d.maxRelief??5,drop?9:6)){ok=false;break}
    }
    const ey=Math.ceil(p.vertex(ex,mouth)),y=ey-drop-1
    if(!ok||Math.abs(p.vertex(ex,mouth-1)-ey)>1.4||Math.abs(p.vertex(ex,mouth-2)-ey)>1.8||drop&&y+H>low-2||y-5< -128||y+H>=384)continue
    const locale=names[Math.floor(r(5260)*names.length)]+endings[Math.floor(r(5261)*endings.length)],name=this.renaissance&&d.story?d.story.title+' at '+locale:locale+' '+(category==='rest'&&!cottage?'Shelter':suffix[category]||'Site')
    // Named unique residents/artifacts remain in the authored atlas. Repeat
    // sites have fresh loot identities and independent state.
    const residents=(d.npcs||[]).map((a,k)=>({id:'wildnpc.'+i+'.'+j+'.'+k,source:a.id,at:a.at}));
    if(d.story?.resident){const q=d.story.resident;residents.push({id:'wildnpc.'+i+'.'+j+'.r',role:q.role,at:q.at})}
    const design={...d,npcs:residents.map(a=>({id:a.id,at:a.at})),caches:(d.caches||[]).map(a=>({...a,magic:a.magic?'random':null,artifact:undefined})),devices:(d.devices||[]).map(a=>a.kind==='sign'?{...a,config:{...a.config,text:name.slice(0,45)}}:a)}
    if(this.renaissance&&d.story){const {signature,resident,...story}=d.story;const alias=story.witness?story.witness.split(' of ')[0]+' of '+locale:null;
     const localText=v=>{let text=v.replaceAll(source.name,name);if(story.witness&&alias)text=text.replaceAll(story.witness,alias);return text};
     design.story={...story,...(alias?{witness:alias}:{}),documents:(story.documents||[]).map(a=>({...a,text:localText(a.text)})),props:(story.props||[]).map(a=>({...a,...(a.label?{label:localText(a.label).slice(0,64)}:{})}))}}
    if(cottage)design.lootTables=template.design.lootTables,design.caches=design.caches.map(a=>({...a,table:Object.keys(design.lootTables)[0]}))
    const site={adVersion:this.adVersion,id:'wild.'+i+'.'+j,name,province:c.q.province,biome:c.q.biome,layer,tier:template.tier,category,origin:[x,y,z],entry:[ex,ey,mouth],box:[x-1,y-5,mouth-1,x+w+1,drop?Math.max(y+H,Math.ceil(high)+5):Math.max(y+H,Math.ceil(high)+23),z+D+1],design,portal:!!drop,localApproach:true,wilderness:true,formula:source.id,residents:residents.map(({id,source,role})=>({id,...(source?{source}:{}),...(role?{role}:{})}))}
    return this.bake(this.seed,site)
   }
  }
  return null
 }
 range(x,z,radius){
  const rows=[]
  for(let i=Math.floor((x-radius)/C);i<=Math.floor((x+radius)/C);i++)for(let j=Math.floor((z-radius)/C);j<=Math.floor((z+radius)/C);j++){
   const s=this.at(i,j);if(s&&Math.hypot(s.entry[0]-x,s.entry[2]-z)<=radius+Math.max(s.design.size[0],s.design.size[2],2*(s.design.depth||0)))rows.push(s)
  }
  return rows
 }
 chunk(cx,cz){const s=this.at(Math.floor(cx*16/C),Math.floor(cz*16/C));return s&&s.box[0]<(cx+1)*16&&s.box[3]>cx*16&&s.box[2]<(cz+1)*16&&s.box[5]>cz*16?s:null}
}
