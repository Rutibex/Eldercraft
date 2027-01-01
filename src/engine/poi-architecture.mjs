import {cellsOf} from './aetherstone.mjs?v=BL09';
// AD05–06. Regional architecture over the authored story plan. Lower
// rooms, doors, evidence, NPCs, devices and caches retain their coordinates.
// No protection from the later natural geology pass or persistent edits.
import {adId,adStyle,AD_NATIVE} from './architecture-detail.mjs?v=BL09';
import {BA_PROFILES,baMaterial,baRoofId} from './architect.mjs?v=RL08B';
const key=(u,v)=>u+','+v, dirs=[[1,0],[0,1],[-1,0],[0,-1]];
const pt=k=>k.split(',').map(Number);
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const choose=(a,h)=>a[h%a.length];
const roofShape=m=>typeof m==='string'&&/^(slate|tile|shingles|thatch|ice|timber|planks|clay|limestone|sandstone|granite|brick|wardstone|masonry)_((half_)?ramp|slab|roof_pitch|ridge_cap)_/.test(m);
const solid=m=>m!==undefined&&m!=='air'&&m!=='water';
const wall=m=>typeof m==='string'&&AD_NATIVE.includes(m)&&!['grass','dirt','sand','gravel','glass','water','ice','rubble','flagstone','tile','thatch','shingles','slate'].includes(m);
const mat=m=>typeof m==='number'?baMaterial(m):m;
const edge=(mask,u,v)=>dirs.map(([a,b],i)=>!mask.has(key(u+a,v+b))?i:-1).filter(i=>i>=0);
const dist=(mask)=>{const out=new Map(),q=[];for(const k of mask){const [u,v]=pt(k);if(edge(mask,u,v).length){out.set(k,0);q.push(k)}}for(let i=0;i<q.length;i++){const k=q[i],[u,v]=pt(k),d=out.get(k)+1;for(const [a,b] of dirs){const n=key(u+a,v+b);if(mask.has(n)&&!out.has(n)){out.set(n,d);q.push(n)}}}return out};
const categoryRoofs={industry:['saw','barrel','gable','flat'],fort:['battlement','terrace'],sanctum:['spire','vault','dome'],farm:['gable','hip','swept'],camp:['gable','hip','cone'],rest:['gable','hip','mushroom'],service:['hip','cross','mansard','gable'],travel:['gable','arcade','hip']};
function roofFor(profile,category,h){const regional=profile.roofs,preferences=categoryRoofs[category]??regional,match=regional.filter(a=>preferences.includes(a));return choose(match.length?match:regional,h)}
function roof(mask,baseY,style,material,put,detailTrim,seed){
 if(!mask.size)return;const a=[...mask].map(pt),d=dist(mask),loU=Math.min(...a.map(p=>p[0])),hiU=Math.max(...a.map(p=>p[0])),loV=Math.min(...a.map(p=>p[1])),hiV=Math.max(...a.map(p=>p[1])),midU=(loU+hiU+1)/2,midV=(loV+hiV+1)/2,rx=Math.max(1,(hiU-loU+1)/2),rz=Math.max(1,(hiV-loV+1)/2),flat=['flat','battlement','terrace'].includes(style),maxD=Math.max(...d.values()),corners=new Map();
 const height=(u,v)=>{
  const k=key(u,v);if(corners.has(k))return corners.get(k);
  const vals=[[u-1,v-1],[u,v-1],[u-1,v],[u,v]].map(p=>d.get(key(...p))),boundary=vals.some(x=>x===undefined),depth=boundary?0:Math.max(0,vals.reduce((s,x)=>s+x,0)/4+.5),x=Math.abs(u-midU)/rx,z=Math.abs(v-midV)/rz;
  let h=depth*.72;
  if(style==='gable'||style==='steep')h=Math.min(depth+.34,Math.max(0,rx-Math.abs(u-midU))*(style==='steep'?1.15:.68));
  if(style==='barrel'||style==='vault')h=boundary?0:Math.min(Math.sqrt(Math.max(0,1-x*x))*rx*.64,depth*1.4);
  if(style==='saw')h=boundary?0:Math.min(depth*1.3,((u-loU)%4)*.65);
  if(style==='dome'||style==='mushroom')h=boundary?0:Math.min(Math.sqrt(Math.max(0,1-(x*x+z*z)*.48))*Math.min(rx,rz)*.8,Math.sqrt(depth)*1.45);
  if(style==='cone'||style==='spire'||style==='crystal'||style==='pyramid')h=depth*(style==='spire'?1.6:style==='crystal'?1.35:1.08);
  if(style==='mansard')h=depth<1.25?depth*1.42:1.77+(depth-1.25)*.30;
  if(style==='leaf'||style==='swept')h=depth*(.58+.32*(1-z));
  if(style==='cross')h=Math.max(0,depth*.52+Math.min(Math.max(0,1-x*2),Math.max(0,1-z*2))*depth*.4);
  if(boundary)h=0;
  const q=Math.round((baseY+.5+Math.min(7,h))*4);corners.set(k,q);return q
 };
 let high=null;
 for(const [u,v] of a){if(flat){const tier=style==='terrace'?Math.min(3,Math.floor(d.get(key(u,v))/2)):0;for(let y=baseY;y<=baseY+tier;y++)put(u,y,v,mat(material));if(edge(mask,u,v).length&&style!=='flat'&&(style!=='battlement'||(u+v)%2===0))put(u,baseY+tier+1,v,mat(detailTrim));continue}
  const H=[height(u,v),height(u+1,v),height(u+1,v+1),height(u,v+1)],top=Math.ceil(Math.max(...H)/4);
  // A continuous native cap, with genuine sloping collision. The volume
  // underneath is an attic; on steep profiles eaves do not become steps.
  for(let y=Math.max(baseY,Math.floor(Math.min(...H)/4)-1);y<top;y++){const h=H.map(a=>Math.max(0,Math.min(4,a-y*4)));if(h.some(Boolean))put(u,y,v,h.every(v=>v===4)?mat(material):baRoofId(material,h))}
  if(H.every(v=>v===top*4)&&(!high||top>high[2]))high=[u,v,top];
 }
 if(!flat&&mask.size>=25&&high&&high[2]>=baseY+2){
  const [u,v,y]=high;if(['gable','hip','mansard','steep','barrel','saw'].includes(style)&&seed%3!==1){put(u,y,v,'brick');put(u,y+1,v,'brick_chimney_pot_0')}
  else if(['spire','crystal','dome','cone','pyramid'].includes(style))put(u,y,v,'limestone_finial_0');
 }
}
function maskShape(u,v,rx,rz,f){
 const m=new Set();for(let Z=v-rz;Z<=v+rz;Z++)for(let X=u-rx;X<=u+rx;X++){
  const x=Math.abs(X-u)/rx,z=Math.abs(Z-v)/rz;let keep=true;
  if(['round','bulb','mushroom','grove','root','treehouse','lobe','apse'].includes(f))keep=x*x+z*z<=1.28;
  else if(['hex','hive','diagonal','crystal','tower'].includes(f))keep=x+z*.56<=1.24;
  else if(['cross','temple'].includes(f))keep=x<.7||z<.7;
  else if(['winged','jettied','arcade','gantry','sky','terrace'].includes(f))keep=x<.7||z<.70||X<u&&Z>v;
  if(keep)m.add(key(X,Z))
 }return m
}
export function compilePOIArchitecture(r,resolveName=(r,row)=>row[6]){
 const result={columns:new Map(),style:r.province,profile:'unchanged',roof:null,stair:null,facade:0,additions:0,fixtures:[],bevels:0};
 if(r.layer==='underground'||r.category==='guild-aethercorp'||r.design?.story?.family==='grand-amusements')return result;
 const d=r.design,[w,h,depth]=d.size,seed=hash(r.id),profile=BA_PROFILES[r.province]??BA_PROFILES.heartlands,style=adStyle(r.province),grid=new Map(),roofCells=[],roofMask=new Set(),occupied=new Set();
 const setGrid=(u,y,v,m)=>{let c=grid.get(key(u,v));if(!c)grid.set(key(u,v),c=new Map());c.set(y,m)};
 const get=(u,y,v)=>grid.get(key(u,v))?.get(y),put=(u,y,v,m)=>{if(u<0||u>=w||v<0||v>=depth||y<1||r.origin[1]+y>=r.box[4])return;const k=key(u,v);let c=result.columns.get(k);if(!c)result.columns.set(k,c=new Map());c.set(y,m);setGrid(u,y,v,m)};
 for(const row of d.blocks){const [u,y,v,W,H,D]=row,name=resolveName(r,row);for(let z=v;z<v+D;z++)for(let x=u;x<u+W;x++)for(let Y=y;Y<y+H;Y++)setGrid(x,Y,z,name)}
 const protect=q=>{const a=q?.at??q;if(!Array.isArray(a)||a.length!==3)return;for(let du=-1;du<=1;du++)for(let dv=-1;dv<=1;dv++)occupied.add(key(a[0]+du,a[2]+dv))};
 for(const q of [...(d.devices??[]),...(d.caches??[]),...(d.npcs??[]),...(d.monsters??[]),...(d.story?.documents??[]),...(d.story?.props??[]),d.entry])protect(q);
 for(const [k,c] of grid)for(const [y,m] of c)if(y>=3&&roofShape(m)){roofCells.push([...pt(k),y,m]);roofMask.add(k)}
 const baseY=roofCells.length?Math.min(...roofCells.map(p=>p[2])):0,upperDevice=(d.devices??[]).some(q=>q.at[1]>=baseY),complex=r.category?.startsWith('guild-')||r.category==='library';
 const blocksAbove=baseY&&[...grid].some(([k,c])=>[...c].some(([y,m])=>y>=baseY&&solid(m)&&!roofShape(m)&&roofMask.has(k)));
 const canRoof=roofMask.size>=3&&baseY>=3&&!upperDevice&&!complex&&!blocksAbove;
 const sparse=roofMask.size<18||['farm','camp','rest'].includes(r.category)&&baseY===3;
 const material=choose(profile.roof,seed>>>4),main=choose(profile.wall,seed>>>8);
 // Replace existing shaped roof runs rather than cover them with floating props.
 if(canRoof){
  for(const [u,v,y] of roofCells)put(u,y,v,'air');
  const kind=roofFor(profile,r.category,seed>>>12);result.roof=kind;result.profile=sparse?'canopy':'regional roof';
  let stair=null,upper=null,upperFamily=null;
  // Only newly generated sites receive additional rooms. A real stair
  // must fit the old interior, with headroom and clear story fixtures.
  if(r.adVersion&&baseY>=4&&!sparse&&roofMask.size>=65&&seed%5!==0){
   const centers=[...roofMask].map(pt).filter(([u,v])=>u>=3&&u<w-3&&v>=4&&v<depth-4).sort((a,b)=>hash(r.id+':'+a)-hash(r.id+':'+b));
   const family=choose(profile.families,seed>>>16);
   for(const [u,v] of centers){const rx=2+seed%2,rz=Math.max(3,Math.ceil((baseY+1)/2)),candidate=maskShape(u,v,rx,rz,family);
    if([...candidate].some(k=>!roofMask.has(k)))continue;
    const begin=v-Math.floor(baseY/2),end=begin+baseY;
    if(!candidate.has(key(u,begin-1))||!candidate.has(key(u,end))||edge(candidate,u,end).length)continue;
    const route=Array.from({length:baseY+2},(_,i)=>[u,begin-1+i]);
    if(route.some(([x,z])=>occupied.has(key(x,z))||!roofMask.has(key(x,z))||!solid(get(x,0,z))||[1,2,3].some(y=>solid(get(x,y,z)))))continue;
    stair={u,from:begin,to:end,steps:baseY};upper=candidate;upperFamily=family;break
   }
  }
  if(upper){
   result.profile='terrace + '+upperFamily;result.stair=stair;
   // A supported terrace gives access to a new, walkable upper module.
   const deckMat={heartlands:'tile',mycoria:6,gloamweald:'planks',rustlands:11,ironspine:'flagstone',saurath:'sandstone',amber:13,sepulchral:'flagstone',pale:'planks',isles:'planks',violet:18,aether:17}[r.province]??'planks';
   for(const k of roofMask){const [u,v]=pt(k);put(u,baseY,v,mat(deckMat));if(edge(roofMask,u,v).length)put(u,baseY+1,v,adId('baluster',main,style.trim,edge(roofMask,u,v)[0]-1))}
   const portals=[...upper].map(pt).flatMap(([u,v])=>edge(upper,u,v).map(dir=>{const [du,dv]=dirs[dir];return {u,v,dir,out:[u+du,v+dv]}})).filter(q=>edge(upper,q.u,q.v).length===1&&roofMask.has(key(...q.out))&&!edge(roofMask,...q.out).length&&!(q.u===stair.u&&q.v>=stair.from-1&&q.v<=stair.to+1)).sort((a,b)=>hash(r.id+':door:'+a.u+','+a.v)-hash(r.id+':door:'+b.u+','+b.v));
   const portal=portals[0];result.portal=portal??null;const arced=['arcade','sky','gantry','stilt'].includes(upperFamily);
   for(const k of upper){const [u,v]=pt(k),E=edge(upper,u,v),dir=E[0]??0,rot=dir-1;
    for(let y=1;y<=3;y++){if(!E.length)put(u,baseY+y,v,'air');else{
      const entry=v===stair.from-1&&u===stair.u||portal?.u===u&&portal?.v===v,arc=arced&&E.length===1&&(u+v)%4===0;
      if((entry||arc)&&y<3)put(u,baseY+y,v,'air');
      else if(E.length===2&&['round','bulb','mushroom','grove','root','treehouse','lobe','apse','hex','hive','crystal','diagonal'].includes(upperFamily)&&(E[0]+2)%4!==E[1]){
       const R=E.includes(0)&&E.includes(1)?0:E.includes(1)&&E.includes(2)?1:E.includes(2)&&E.includes(3)?2:3;put(u,baseY+y,v,typeof main==='number'?baMaterial(main,'diagonal',R):main+'_rounded_corner_'+R)
      }else put(u,baseY+y,v,y===2&&E.length===1&&(u+v)%3!==0?adId(style.window,main,style.trim,rot):E.length===1?adId(y===1?style.upright:style.motif,main,style.trim,rot):mat(main))
    }}
   }
   // Regional alternatives to the fully exposed terrace: low roof wings
   // on distant deck cells. The stair and actual upper door keep a full
   // walkable promenade; no additional fixture locations are changed.
   if(portal&&seed%3!==0&&r.category!=='fort'&&roofMask.size>=90){
    const wing=new Set([...roofMask].filter(k=>{const [u,v]=pt(k);return !upper.has(k)&&![...upper].some(q=>{const [X,Z]=pt(q);return Math.max(Math.abs(X-u),Math.abs(Z-v))<=2})&&!(u===stair.u&&v>=stair.from-2&&v<=stair.to+2)}));
    if(wing.size>=16){for(const k of wing){const [u,v]=pt(k);put(u,baseY+1,v,'air')}roof(wing,baseY+1,kind,material,put,style.trim,seed+1);result.profile+=' + roof wings'}
   }
   for(let j=0;j<stair.steps;j++){const v=stair.from+j;put(stair.u,j+1,v,'planks_stair_1');for(let y=j+2;y<=j+3;y++)put(stair.u,y,v,'air');if(j<stair.steps-1)put(stair.u,baseY,v,'air')}
   // Inhabited upper room: ordinary native fixtures, never virtual loot.
   const free=[...upper].map(pt).filter(([u,v])=>!edge(upper,u,v).length&&!(u===stair.u&&v>=stair.from-1&&v<=stair.to+1)&&get(u,baseY+1,v)==='air'&&get(u,baseY+2,v)==='air').sort((a,b)=>hash(r.id+':fixture:'+a)-hash(r.id+':fixture:'+b));
   const program=r.category==='industry'?['workbench','storage','lantern']:r.category==='sanctum'||r.category==='ruin'?['bookcase','lantern','storage']:r.category==='fort'?['armorStand','storage','lantern']:['bedroll','storage','lantern'];
   const used=new Set(),freeKeys=new Set(free.map(p=>key(...p)));
   for(let kind of program){
    let chosen=null;
    for(const k of kind==='bedroll'?['bedroll','chair']:[kind]){
     for(const [u,v] of free){
      if(!dirs.some(([du,dv])=>edge(upper,u+du,v+dv).length&&upper.has(key(u+du,v+dv))))continue;
      for(let j=0;j<4;j++){
       const dir=(seed+j)%4,at=[u,baseY+1,v],f={at,kind:k,dir,config:{},...(k==='lantern'?{startsLit:true}:{})};
       const cells=cellsOf({p:at,kind:k,dir,value:k==='lantern'?15:0});
       if(cells.every(([X,Y,Z])=>freeKeys.has(key(X,Z))&&!used.has(key(X,Z))&&get(X,Y,Z)==='air')){chosen={f,cells};break}
      }
      if(chosen)break;
     }
     if(chosen)break;
    }
    if(chosen){for(const [X,Y,Z] of chosen.cells)used.add(key(X,Z));result.fixtures.push(chosen.f)}
   }
   const cap=new Set(upper);if(['mycoria','amber','gloamweald'].includes(r.province))for(const k of upper){const [u,v]=pt(k);for(const [du,dv] of dirs){const q=key(u+du,v+dv);if(roofMask.has(q))cap.add(q)}}
   roof(cap,baseY+4,kind,material,put,style.trim,seed);
  }else roof(roofMask,baseY,kind,material,put,style.trim,seed);
 }
 // AD06 special open-air categories: a real differentiated watch
 // platform / ruin crown, not generic houses around graves or nests.
 if(r.adVersion&&!complex&&!canRoof&&['fort','ruin','sanctum'].includes(r.category)&&w>=9&&depth>=9){
  const candidates=[...grid].filter(([k,c])=>{const [u,v]=pt(k);return u>1&&v>1&&u<w-2&&v<depth-2&&wall(c.get(1))&&wall(c.get(2))&&wall(c.get(3))&&!occupied.has(k)}).map(([k])=>pt(k)).sort((a,b)=>hash(r.id+a)-hash(r.id+b));
  const mode=r.category==='fort'?'watch crown':r.category==='ruin'?'broken crown':'shrine spire';let count=0;
  for(const [u,v] of candidates){if(count>=2+seed%3)break;const col=grid.get(key(u,v));if([...col].some(([y,m])=>y>=4&&solid(m)&&!String(m).includes('corner_post')))continue;
   const y=4+(hash(r.id+u+','+v)%3),E=dirs.findIndex(([a,b])=>!solid(get(u+a,2,v+b))),rot=(E<0?0:E)-1;
   for(let j=4;j<=y;j++)put(u,j,v,j===y?mat(main):adId(style.upright,main,style.trim,rot));
   put(u,y+1,v,r.category==='ruin'?'limestone_broken_ledge_0':r.category==='fort'?'limestone_capital_0':'limestone_finial_0');count++;
  }
  if(count){result.profile=mode;result.additions=count}
 }
 // Additional freestanding native structures where the authored
 // courtyard actually has vacant solid ground. No new obstacle across
 // an occupied clue, planting bed, water channel or original doorway.
 if(r.adVersion&&(['fort','ruin','industry','service','farm','sanctum'].includes(r.category)||complex)){
  const choices=[],watch=r.category==='fort'||r.category==='ruin'&&seed%3===0;
  for(let u=2;u<w-2;u++)for(let v=3;v<depth-3;v++){
   let ok=true;for(let X=u-1;X<=u+1&&ok;X++)for(let Z=v-2;Z<=v+2;Z++){
    const col=grid.get(key(X,Z));if(occupied.has(key(X,Z))||!solid(get(X,0,Z))||get(X,0,Z)==='water'||[...(col??[])].some(([y,m])=>y>=1&&solid(m))){ok=false;break}
   }
   if(ok&&watch){const Z=v-3;ok=Z>=0&&!occupied.has(key(u,Z))&&(wall(get(u,0,Z))||['flagstone','tile','planks','slate','dirt','grass','gravel'].includes(get(u,0,Z)))&&![1,2,3].some(y=>solid(get(u,y,Z)))}
   if(ok)choices.push([u,v]);
  }
  choices.sort((a,b)=>hash(r.id+':annex:'+a)-hash(r.id+':annex:'+b));
  if(choices.length){
   const [u,v]=choices[0],mask=new Set();for(let X=u-1;X<=u+1;X++)for(let Z=v-2;Z<=v+2;Z++)mask.add(key(X,Z));
   const cover=roofFor(profile,r.category,seed>>>7);
   const post=typeof main==='number'?baMaterial(main,'pillar'):main+'_pillar_0';
   if(watch){
    // Climb a working four-metre staircase into an elevated lookout.
    for(const k of mask){const [X,Z]=pt(k);if(X!==u||Z===v+2)put(X,4,Z,'planks');
     if(X!==u){const e=edge(mask,X,Z);if(e.length&&!(r.category==='ruin'&&(X+Z)%3===0))put(X,5,Z,adId('baluster',main,style.trim,e[0]-1))}
    }
    for(const X of [u-1,u+1])for(const Z of [v-2,v+2])for(let y=1;y<4;y++)put(X,y,Z,post);
    for(let j=0;j<4;j++)put(u,1+j,v-2+j,'planks_stair_1');
    if(seed%2===0){for(const X of [u-1,u+1])for(const Z of [v-2,v+2])for(let y=5;y<=7;y++)put(X,y,Z,post);roof(mask,8,cover,material,put,style.trim,seed)}
    result.fixtures.push({at:[u,5,v+2],kind:'lantern',dir:0,config:{},startsLit:true});
    result.lookout={u,from:v-2,to:v+2};result.profile+=' + lookout';result.additions++;
   }else{
    // Market/forge/study pavilions have true open sides and four
    // regional supporting posts instead of a second generic house.
    for(const X of [u-1,u+1])for(const Z of [v-2,v+2])for(let y=1;y<=3;y++)put(X,y,Z,post);
    roof(mask,4,cover,material,put,style.trim,seed);
    const kind=r.category==='industry'?'workbench':r.category==='farm'?'barrel':complex?'chair':r.category==='sanctum'?'candle':'bench';
    // bench is not a machine in every version; use a native chair.
    result.fixtures.push({at:[u-1,1,v],kind:kind==='bench'?'chair':kind,dir:seed%4,config:{}});
    result.profile+=' + pavilion';result.additions++;
   }
  }
 }
 // New organic/diagonal POIs acquire truly beveled shell corners.
 if(r.adVersion&&canRoof&&!sparse&&['mycoria','gloamweald','amber','saurath','violet','isles','aether'].includes(r.province)){
  for(const k of roofMask){const [u,v]=pt(k),E=edge(roofMask,u,v);if(E.length!==2||(E[0]+2)%4===E[1])continue;
   const rot=E.includes(0)&&E.includes(1)?0:E.includes(1)&&E.includes(2)?1:E.includes(2)&&E.includes(3)?2:3;
   if(occupied.has(k)||![1,2,3].every(y=>wall(get(u,y,v))))continue;
   for(let y=1;y<=3;y++)put(u,y,v,typeof main==='number'?baMaterial(main,'diagonal',rot):main+'_rounded_corner_'+rot);result.bevels++;
  }
 }
 // Small discoveries remain small. Some receive a different native
 // silhouette, selected by actual scene type, rather than another house.
 if(r.adVersion&&!canRoof&&!complex&&['altar','fragment','well','cache','nest','scenic','vignette','ambush'].includes(r.category)&&seed%4!==0){
  const exact=new Set();for(const q of [...(d.devices??[]),...(d.story?.props??[]),...(d.story?.documents??[]),...(d.caches??[]),...(d.monsters??[]),...(d.npcs??[])])if(q.at)exact.add(key(q.at[0],q.at[2]));
  const candidates=[...grid].map(([k,c])=>{const a=[...c].filter(([y,m])=>y>=1&&y<=4&&solid(m)&&typeof m==='string'&&/_(boulder|broken_ledge|drum|capital|cylinder|fieldstone|slab|pointed_arch|round_arch)_/.test(m)).sort((a,b)=>b[0]-a[0])[0];return a?[...pt(k),...a]:null}).filter(q=>q&&!exact.has(key(q[0],q[1]))&&!solid(get(q[0],q[2]+1,q[1]))).sort((a,b)=>hash(r.id+':small:'+a)-hash(r.id+':small:'+b));
  if(candidates.length){const [u,v,y,old]=candidates[0],native=AD_NATIVE.includes(old.split('_')[0])?old.split('_')[0]:'limestone',forms=r.category==='altar'?['finial','capital','drum']:r.category==='fragment'?['broken_ledge','capital','corner_post']:r.category==='well'?['drum','capital','finial']:r.category==='nest'||r.category==='cache'?['boulder','broken_ledge','fieldstone']:['boulder','fieldstone','broken_ledge','finial'];
   let form=choose(forms,seed>>>9),rot=['finial','drum','capital','cylinder','boulder'].includes(form)?0:seed%4;
   if(native+'_'+form+'_'+rot===old){form=forms[(forms.indexOf(form)+1)%forms.length];rot=['finial','drum','capital','cylinder','boulder'].includes(form)?0:seed%4}
   // Replace the source sculpted cell itself: no floating cap over a
   // partial boulder, and no displacement of a story fixture.
   put(u,y,v,native+'_'+form+'_'+rot);result.profile='small '+r.category+' '+form;result.additions++;
  }
 }
 // Sculpt existing exterior wall courses, including prior-world sites and
 // historical guild halls. Do not replace actual door or apparatus cells.
 for(const [k,c] of grid){const [u,v]=pt(k);
  for(const [y,old] of [...c]){if(y<1||y>Math.min(15,baseY?baseY-1:6)||!wall(old)&&old!=='glass')continue;
   if(result.columns.get(k)?.has(y))continue;
   const outward=dirs.map(([a,b],i)=>{if(solid(get(u+a,y,v+b)))return -1;if(roofMask.size&&roofMask.has(key(u+a,v+b)))return -1;for(let j=1;j<=Math.max(w,depth);j++){const x=u+a*j,z=v+b*j;if(x<0||x>=w||z<0||z>=depth)return i;if(solid(get(x,y,z)))return -1}return -1}).filter(i=>i>=0);
   if(outward.length!==1)continue;
   const dir=outward[0],rot=dir-1,run=dir%2?u:v,mode=hash(r.id+':'+run+':'+dir)%7,base=old==='glass'||r.adVersion&&['mycoria','gloamweald','amber','violet','aether'].includes(r.province)?main:old;
   let form=null;
   if(old==='glass')form=style.window;
   else if(get(u,y+1,v)==='glass')form='sill';
   else if(get(u,y-1,v)==='glass')form='lintel';
   else if(y===1&&mode<3)form='plinth';
   else if((run%3+3)%3===0)form=style.upright;
   else if(y%3===0)form=style.band;
   else if(mode<3)form=style.motif;
   if(form){put(u,y,v,adId(form,base,style.trim,rot));result.facade++}else if(base!==old&&old!=='glass')put(u,y,v,mat(base));
  }
 }
 return result
}
