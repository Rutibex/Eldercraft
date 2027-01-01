import {adId,adStyle} from './architecture-detail.mjs?v=BL09';
// BA01–BA11. Seeded architectural programs, not a catalogue of whole buildings.
// Local U,V are integer metres; +V points indoors. Only compact parameters and
// ground-floor semantic layouts are archived. Upper blueprints are rebuilt on demand.
import {coordinateHash} from './imperial-terrain.mjs';
import {markersOf,markerInfo,DIRS} from './aetherstone.mjs?v=BL09';
const K=(u,v)=>u+','+v, dirs=[[1,0],[0,1],[-1,0],[0,-1]], axes=[[1,0],[0,-1],[-1,0],[0,1]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(seed,...a)=>{let h=seed>>>0;for(const t of a)h=coordinateHash(h,typeof t==='number'?t:([...String(t)].reduce((s,c)=>Math.imul(s^c.charCodeAt(0),16777619),2166136261)>>>0),17,431);return h>>>0};
const choose=(a,h)=>a[h%a.length];
// Fixed uint32 IDs outside legacy registry and custom-mesh ranges. Variant
// geometry shares native shapes or an actual triangular prism.
export const BA_PALETTE=Object.freeze([
 ['cream plaster','#e5c784',12],['coral plaster','#cb7161',12],['turquoise plaster','#5baaa2',12],['sage plaster','#90b877',12],['periwinkle plaster','#8f9ac4',12],['rose plaster','#ca91a4',12],
 ['fungal tissue','#bc967d',13],['fungal cap','#a5698a',17],['living bark','#786849',13],['leaf roof','#537853',18],
 ['rusted metal','#9e5b40',11],['industrial grey','#747b84',11],['golden resin','#dba64b',13],['dark resin','#ad7432',13],
 ['coral stone','#b6afa2',7],['violet crystal','#955ac3',6],['azure crystal','#83b8d3',7],['aether ivory','#c6d7d8',7],
 ['tomb stone','#575464',6],['cerulean glaze','#446c92',16],['terracotta','#bd633e',16],['snow lime','#e1e3dc',7],
 ['deep jade','#46796a',7],['bronze patina','#70928a',11]
]);
export const BA_FORMS=Object.freeze([['cube',1],['diagonal',4],['rounded_corner',4],['ramp',4],['half_ramp_low',4],['half_ramp_high',4],['ridge_cap',2],['post',1],['pillar',1],['panel',6],['roof_pitch',4],['slab',2]]);
export const BA_STATES=Object.freeze(BA_PALETTE.flatMap(([name,color,base],p)=>BA_FORMS.flatMap(([shape,n],f)=>Array.from({length:n},(_,rot)=>Object.freeze({id:67100+p*96+f*6+rot,name,color,base,shape,rot,p})))));
// Palette variants use a stride of 96, to avoid collisions between form slots.
export function baMaterial(p,shape='cube',rot=0){const f=BA_FORMS.findIndex(a=>a[0]===shape);return 67100+p*96+f*6+(rot%BA_FORMS[f][1]+BA_FORMS[f][1])%BA_FORMS[f][1]}
export const BA_BLOCKS=Object.freeze(BA_STATES.map(r=>({...r,id:baMaterial(r.p,r.shape,r.rot)})));
// Permanent roof slices: four quarter-metre corner heights. Each adjacent
// column samples the SAME vertex, so hips, ridges and valleys remain watertight.
const ROOF_START=72000,ROOF_STRIDE=625,ROOF_NATIVE=['grass','dirt','sand','gravel','clay','granite','limestone','sandstone','ore_rock','brick','masonry','plaster','timber','planks','flagstone','tile','thatch','shingles','slate','glass','ice','rubble'];
export function baRoofId(mat,h){const p=typeof mat==='number'?mat:BA_PALETTE.length+ROOF_NATIVE.indexOf(mat);if(p<0||p>=BA_PALETTE.length+ROOF_NATIVE.length||h.length!==4||h.some(v=>!Number.isInteger(v)||v<0||v>4))throw Error('Bad roof corner');const code=h.reduce((n,v,i)=>n+v*5**i,0);return code?ROOF_START+p*ROOF_STRIDE+code:0}
export function baRoofRecord(id){if(!Number.isInteger(id)||id<ROOF_START||id>=ROOF_START+(BA_PALETTE.length+ROOF_NATIVE.length)*ROOF_STRIDE)return null;const p=Math.floor((id-ROOF_START)/ROOF_STRIDE),code=(id-ROOF_START)%ROOF_STRIDE;if(!code)return null;return {p,code,h:[0,1,2,3].map(i=>Math.floor(code/5**i)%5),material:p<BA_PALETTE.length?BA_PALETTE[p][2]:ROOF_NATIVE[p-BA_PALETTE.length],palette:p<BA_PALETTE.length?p:null}}

export const BA_PROFILES=Object.freeze({
 heartlands:{name:'Imperial',families:['cottage','jettied','winged','courtyard','tower','arcade','townhouse'],roofs:['gable','hip','cross','pyramid','mansard'],wall:[0,1,2,3,4,5],roof:[20,20,19],trim:'timber',floors:[1,1,1,2,2,3],theme:'imperial'},
 mycoria:{name:'Living Kingdom',families:['round','bulb','mushroom','lobe','grove'],roofs:['mushroom','dome','cone'],wall:[6,6,7],roof:[7,5,15],trim:'timber',floors:[1,1,2,2,3],theme:'fungal'},
 gloamweald:{name:'Rooted Woodland',families:['round','lobe','root','treehouse','winged'],roofs:['leaf','cone','hip','swept'],wall:[8,8,9],roof:[9,3],trim:'timber',floors:[1,1,2,3],theme:'woodland'},
 rustlands:{name:'Machine Age',families:['rect','factory','saw','gantry','slab','tower'],roofs:['saw','flat','barrel','gable'],wall:[10,11,10,11],roof:[11,10,23],trim:'granite',floors:[1,1,2,3,4],theme:'industrial'},
 ironspine:{name:'Mountain Halls',families:['keep','tower','forge','terrace','winged'],roofs:['battlement','steep','flat','gable'],wall:['granite','masonry',11],roof:[19,'slate'],trim:'granite',floors:[1,2,2,3,4],theme:'mountain'},
 saurath:{name:'Jungle Kingdom',families:['pyramid','terrace','courtyard','temple','round'],roofs:['terrace','hip','pyramid','cone'],wall:['sandstone',22,'limestone'],roof:['sandstone',9],trim:'masonry',floors:[1,2,2,3],theme:'jungle'},
 amber:{name:'Hive Cities',families:['hex','hive','lobe','bulb','tower'],roofs:['cone','dome','pyramid','mushroom'],wall:[12,13,12],roof:[13,12],trim:'timber',floors:[1,2,2,3,4],theme:'resin'},
 sepulchral:{name:'Necropolis',families:['apse','cross','keep','tower','cloister'],roofs:['steep','spire','vault','battlement'],wall:[18,'masonry',18],roof:['slate',18,19],trim:'masonry',floors:[1,1,2,3],theme:'gothic'},
 pale:{name:'Northern Halls',families:['longhouse','hall','jettied','keep','round'],roofs:['steep','gable','hip','cone'],wall:['timber',21,8],roof:['slate',21,19],trim:'timber',floors:[1,1,1,2],theme:'northern'},
 isles:{name:'Tidal Architecture',families:['stilt','arcade','round','courtyard','terrace'],roofs:['hip','cone','swept','dome'],wall:[14,2,0,'planks'],roof:[20,19,'thatch'],trim:'timber',floors:[1,1,2,2,3],theme:'tidal'},
 violet:{name:'Transmuted Architecture',families:['diagonal','crystal','lobe','tower','hex'],roofs:['spire','crystal','pyramid','dome'],wall:[15,4,18],roof:[15,16,19],trim:'masonry',floors:[1,2,2,3,4],theme:'crystalline'},
 aether:{name:'Sky Realms',families:['sky','arcade','gantry','tower','terrace'],roofs:['dome','spire','swept','pyramid'],wall:[17,16,4,21],roof:[16,19,17],trim:'limestone',floors:[1,2,3,3,4],theme:'sky'}
});
export const BA_REGIONS=Object.keys(BA_PROFILES);
export const baType=(l,t)=>l.ba?.layout?{...t,...l.ba.layout}:t;
export function dimensions(t){return {w:(t.plan[0].length+1)/2,f:Math.floor((t.plan.length+1)/2),b:t.plan.length+1-Math.floor((t.plan.length+1)/2)}}
export function districtStyle(n,l){if(n.name!=='Malidor')return n.province;
 const dx=l.x-n.x,dz=l.z-n.z,r=Math.hypot(dx,dz);
 if(r<114)return 'heartlands';
 const angle=(Math.atan2(dz,dx)+Math.PI*2+Math.PI/11)%(Math.PI*2);
 return BA_REGIONS[1+Math.floor(angle/(2*Math.PI/11))];
}
const roundFamilies=new Set(['round','bulb','mushroom','lobe','grove','root','treehouse','hex','hive','crystal','apse']);
function boundsMask(w,f,b,family,level,seed,{palace=false}={}){
 const cells=new Set(),mid=(b-f)/2,rad=(b+f)/2,side=hash(seed,'side')%2?1:-1;
 for(let v=-f;v<=b;v++)for(let u=-w;u<=w;u++){
  const x=Math.abs(u)/Math.max(1,w),z=Math.abs(v-mid)/Math.max(1,rad);let yes=true;
  if(['round','mushroom','bulb','grove','treehouse','root'].includes(family))yes=(x*x+z*z<=1.17)||Math.abs(u)<=1;
  if(['hex','hive','crystal'].includes(family))yes=x+z*.58<=1.18;
  if(family==='diagonal')yes=x+z*.66<=1.19;
  if(family==='lobe')yes=(x*x+z*z<=1.15)||((u*side)>0&&Math.abs(v-mid)<rad*.58);
  if(family==='apse')yes=v<mid||x*x+z*z<=1.16;
  if(['cross','temple'].includes(family))yes=x<.56||z<.5;
  if(family==='tower')yes=x+z*.46<=1.36;
  if(family==='townhouse'&&level>0)yes=!(u*side>Math.max(2,w*.65)&&v<mid-1&&level%3===2);
  if(['winged','forge'].includes(family))yes=!(u*side< -Math.max(2,w*.45)&&v>mid+1);
  if(['courtyard','cloister'].includes(family)&&w>=5&&rad>=4)yes=!(Math.abs(u-side*2)<2&&Math.abs(v-mid)<2);
  if(palace){
   const court=Math.abs(u)<=5&&Math.abs(v-mid)<=5,corner=Math.abs(u)>w-3&&Math.abs(v-mid)>rad-3,
    recess=Math.abs(u)>w-4&&Math.abs(v-mid)<rad*.32,frontOffset=Math.abs(u)>w-7&&v<-f+3;
   yes=!court&&!corner&&!recess&&!frontOffset;
  }
  if(family==='jettied'&&level===0&&w>=4)yes=Math.abs(u)<=w-1||v>=b-2;
  if(family==='terrace'||family==='pyramid')yes=x<=1&&z<=1;
  if(level===0&&Math.abs(u)<=1&&v<=-f+2)yes=true; // always keep the street threshold
  if(yes)cells.add(K(u,v));
 }
 return cells
}
const edgeOf=(mask,u,v)=>dirs.map(([a,b],i)=>!mask.has(K(u+a,v+b))?i:-1).filter(i=>i>=0);
const points=mask=>[...mask].map(k=>k.split(',').map(Number));
const inside=(mask,u,v)=>mask.has(K(u,v))&&!edgeOf(mask,u,v).length;
function flood(mask,blocked,start){const got=new Set(),q=[start];if(!mask.has(start)||blocked.has(start))return got;got.add(start);for(let i=0;i<q.length;i++){const [u,v]=q[i].split(',').map(Number);for(const [a,b] of dirs){const k=K(u+a,v+b);if(mask.has(k)&&!blocked.has(k)&&!got.has(k)){got.add(k);q.push(k)}}}return got}
function safeWFC(sequence,seed,theme){
 // Bounded tiled constraint solve; P (pier) must flank openings, paired
 // opening motifs can extend only once. Both endpoints are structural piers.
 const allowed=[[0,1,2,3],[0,2],[0,1],[0,3]], weights=theme==='industrial'?[3,5,2,1]:theme==='gothic'?[5,2,2,5]:[4,4,3,1];
 const cells=sequence.map((_,i)=>new Set(i===0||i===sequence.length-1?[0]:[0,1,2,3]));
 function propagate(){let change=true;while(change){change=false;for(let i=0;i<cells.length;i++)for(const j of [i-1,i+1])if(j>=0&&j<cells.length)for(const a of [...cells[i]])if(![...cells[j]].some(b=>allowed[a].includes(b)&&allowed[b].includes(a))){cells[i].delete(a);change=true}}return cells.every(x=>x.size)}
 propagate();let ctr=0;while(cells.some(c=>c.size>1)){let index=-1,best=Infinity;for(let i=0;i<cells.length;i++)if(cells[i].size>1&&cells[i].size<best){index=i;best=cells[i].size}const d=cells[index],bag=[...d].flatMap(v=>Array(weights[v]).fill(v));cells[index]=new Set([choose(bag,hash(seed,ctr++))]);if(!propagate())return sequence.map(()=>0)}
 return cells.map(d=>[...d][0])
}
export {safeWFC};
function stairsFor(w,f,b,levels,seed,palace){
 if(levels<2)return null;
 // Continuous 4m stairs in a reserved lane, with a separate return aisle.
 const u=palace?-10:(w>=5?-2:-1),v=-f+2;
 if(w<3||v+4>=b-1)return null;
 return {u,v,dir:1,run:4}
}
function baseMasks(l,t,onlyGround=false){
 const dim=dimensions(t),a=l.ba,{w,f,b}=dim,st=stairsFor(w,f,b,a.levels,a.seed,a.palace),levels=[];
 for(let i=0;i<(onlyGround?1:a.levels);i++){
  // Building envelope tapers or shifts within its surveyed parcel; balconies
  // and projecting floors never extend outside the reserved lot.
  let W=w,F=f,B=b,family=a.family;
  if(i>0&&['pyramid','terrace','crystal','keep','sky','tower'].includes(family)){const loss=Math.min(Math.max(0,w-3),['pyramid','terrace'].includes(family)?i:Math.floor((i+1)/3));W-=loss;F=Math.max(3,F-loss);B=Math.max(4,B-loss)}
  if(i===0&&a.levels>1&&['mushroom','treehouse','bulb'].includes(family)&&w>=5)W=w-1;
  if(i>0&&a.metro&&i%4===3&&!a.palace){W=Math.max(3,W-1);B=Math.max(4,B-1)}
  if(a.palace){const setBack=Math.max(0,i-1)*3;W=Math.max(12,w-setBack);F=Math.max(10,f-setBack);B=Math.max(10,b-setBack);family='courtyard'}
  let mass=family;
  if(a.metro&&i>=2&&i%5===2&&!a.palace)mass='tower';
  if(a.metro&&i>=3&&i%5===3&&!a.palace)mass='jettied';
  const mask=boundsMask(W,F,B,i===0&&a.groundRect?'rect':mass,i,a.seed,{palace:a.palace});
  if(a.palace&&i===1)for(let u=-5;u<=5;u++)for(let v=-f+3;v<=-f+8;v++)mask.delete(K(u,v));
  if(l.span&&i===1)for(let u=Math.max(1,w-3);u<=w;u++)for(let v=-2;v<=2;v++)mask.add(K(u*l.span,v));

  // Real side wings, each independent storey count and usable connection.
  if(!a.palace&&i<(a.annexFloors??1))for(const wing of l.wings||[])for(let k=1;k<=wing.depth;k++)for(let v=wing.from;v<=wing.to;v++)mask.add(K(wing.side*(w+k),v));
  if(st)for(let u=st.u-1;u<=st.u+2;u++)for(let v=st.v-2;v<=st.v+st.run+2;v++)if(u>=-w&&u<=w&&v>=-f&&v<=b)mask.add(K(u,v));
  // Ensure landing, entrance and central hall are not clipped by curvature.
  const inner=new Set(points(mask).filter(([u,v])=>inside(mask,u,v)).map(([u,v])=>K(u,v)));
  levels.push({i,mask,inner,st,rooms:[],walls:new Map(),fixtures:[],space:new Map(),facade:new Map(),roof:new Map()})
 }
 return {dim,st,levels}
}
// Weighted floor-program allocation: reserve spine, stairs, and required machines.
// Fit original furniture purposes into a newly generated shape; bounded fallback
// retains the original plan on exceptionally cramped plots.
const symbols={c:'storage',t:'table',s:'chair',k:'bookcase',h:'cookingFire',r:'barrel'};
function groundLayout(l,t,level,dim){
 const {w,f,b}=dim,cols=t.plan[0].length,rows=t.plan.length,at=(i,j)=>[i+1-w,j+1-f],ij=(u,v)=>[u+w-1,v+f-1],old=t.plan;
 const s=level.st,used=new Set(),solid=new Set(),doors=new Set(),data=Array.from({length:rows},()=>Array(cols).fill('.'));
 const space=points(level.inner).filter(([u,v])=>u>=1-w&&u<=w-1&&v>=1-f&&v<=b-1),enter=K(0,-f+1),all=new Set(space.map(p=>K(...p)));
 if(!all.has(enter))return null;
 const key=p=>K(...p),corridor=(u,v)=>u===0||s&&u===s.u&&v>=s.v-1&&v<=s.v+s.run||s&&u===s.u+1&&v>=s.v-1&&v<=s.v+s.run;
 const open=space.filter(([u,v])=>!corridor(u,v));
 const adjacent=(k,reach)=>{const [u,v]=k.split(',').map(Number);return dirs.some(([du,dv])=>reach.has(K(u+du,v+dv)))};
 const reachable=(blocked=solid)=>flood(all,blocked,enter);
 function valid(p){const k=key(p),blocked=new Set(solid);blocked.add(k);const got=reachable(blocked);
  return got.size===all.size-blocked.size&&adjacent(k,got)&&[...solid].every(x=>adjacent(x,got))
 }
 function select(prefer,tag,kind='solid'){
  const pool=(kind==='station'?space:open).filter(p=>!used.has(key(p))&&(!s||!isStair(s,...p)));
  const ordered=pool.map(p=>[p,Math.hypot(p[0]-prefer[0],p[1]-prefer[1])+(hash(l.ba.seed,tag,...p)%100)*.023]).sort((a,b)=>a[1]-b[1]);
  return ordered.find(([p])=>kind==='station'?reachable().has(key(p)):valid(p))?.[0]
 }
 function write(p,c,blocking=true){const [i,j]=ij(...p);if(!data[j]||i<0||i>=cols)throw Error('BA layout');
  used.add(key(p));if(blocking)solid.add(key(p));data[j][i]=c;return [i,j]}
 let machines=[],display=[],stations=[];
 const srcMachines=new Set((t.machines||[]).map(a=>K(a[0],a[1]))),srcDisplay=new Set((t.display||[]).map(a=>K(...a)));
 for(const [i,j,kind] of t.machines||[]){const p=select(at(i,j),'machine'+kind);if(!p)return null;machines.push([...write(p,'.'),kind])}
 for(const [i,j] of t.display||[]){const p=select(at(i,j),'display'+i);if(!p)return null;display.push(write(p,'t'))}
 let beds=0;const furniture=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const c=old[j][i];if(srcMachines.has(K(i,j))||srcDisplay.has(K(i,j)))continue;if(c==='b')beds++;else if(symbols[c])furniture.push([i,j,c])}
 for(let k=0;k<beds;k++){const p=select([-w+2,b-2],'bed'+k);if(!p)return null;write(p,'b')}
 // Required station points consume no space physically, so allow circulation
 // cells while keeping doors and the flight itself unobstructed.
 for(const [i,j] of t.stations||[]){const p=select(at(i,j),'station'+i,'station');if(p)stations.push(write(p,'.',false))}
 if(t.stations?.length&&!stations.length)return null;
 // Secondary decorative furniture is intentionally allowed to vary with
 // the floor plan, rather than forcing every cottage to have the same goods.
 for(const [i,j,c] of furniture){const p=select(at(i,j),'furniture'+i+':'+j);if(p)write(p,c)}
 const split=hash(l.ba.seed,'split')%3!==0&&rows>=6?clamp(Math.floor(rows*(.44+(hash(l.ba.seed,'depth')%25)/100)),2,rows-3):null;
 if(split!==null)for(let i=0;i<cols;i++){const [u,v]=at(i,split),k=K(u,v);if(!all.has(k)||corridor(u,v)||used.has(k)||Math.abs(u)<=1||!valid([u,v]))continue;write([u,v],'#');}
 return {plan:data.map(a=>a.join('')),machines,display,stations};
}
function chooseConfig(g,n,l,t,force){
 const h=hash(g.seed,l.x,l.z,t.id),style=force?.style??districtStyle(n,l),p=BA_PROFILES[style]??BA_PROFILES.heartlands,{w,f,b}=dimensions(t),metro=n.name==='Malidor'&&Math.hypot(l.x-n.x,l.z-n.z)<112;
 const palace=l.special==='palace',gallery=l.special==='gallery';
 let family=force?.family??choose(p.families,h),floors=force?.levels??choose(p.floors,h>>>5);
 if(t.district==='homes'&&n.kind==='village'&&h%3!==0)floors=1;
 if(gallery){floors=Math.max(2,t.levels||2);family=style==='heartlands'?'arcade':choose(p.families,h>>>3)}
 if(metro&&w>=4&&f+b>=7){floors=h%9===0?12+(h>>>16)%9:h%4===0?6+(h>>>11)%5:2+(h>>>13)%4;family=choose(['tower','jettied','townhouse','arcade','sky','winged','round','diagonal'],h)}
 if(palace){floors=5;family='courtyard'}else if(l.special==='citadel'){floors=3+(h>>>14)%2;family=choose(p.families,h>>>2)}
 floors=clamp(floors,1,24);
 if(!stairsFor(w,f,b,floors,h,palace))floors=1;
 if(w<=3&&n.kind==='village'&&h%2===0)family=style==='heartlands'?'cottage':family;
 let roof=force?.roof??choose(p.roofs,h>>>12);
 if(palace)roof='battlement';else if(!force?.roof&&family==='mushroom')roof='mushroom';else if(!force?.roof&&family==='bulb')roof='dome';
 const wall=palace?0:choose(p.wall,h>>>16),cover=palace?20:choose(p.roof,h>>>21);
 return {version:1,seed:h,style,family,roof,wall,cover,trim:palace?'limestone':p.trim,levels:floors,palace,metro,annexFloors:Math.min(floors,1+(h>>>25)%2),cellar:palace||floors>2&&h%7===0,history:palace?['original fortified court','buried gaol and cellars','east archive wing','royal apartments','new crown towers']:[...((floors>2&&h%7===0)?['earlier cellar']:[]),'original hall',...((l.wings??[]).length?['later side annex']:[]),...(floors>1?['upper rooms added']:[]),...(metro&&floors>5?['successive tower extensions']:[]),'roof finished in regional materials']}
}
export function assignArchitecture(g,n,l,t,force){
 if(!force&&['estate','ruin'].includes(l.special)||!force&&(t.site||t.guildOffice))return null;
 l.ba=chooseConfig(g,n,l,t,force);let bp=baseMasks(l,t),layout=groundLayout(l,t,bp.levels[0],bp.dim);
 // The tightest workshops retain their semantic original layout; still acquire
 // a genuinely generated upper silhouette, roof, exterior and material grammar.
 if(!layout){l.ba.groundRect=true;bp=baseMasks(l,t);const all=bp.levels[0];all.mask=boundsMask(bp.dim.w,bp.dim.f,bp.dim.b,'rect',0,l.ba.seed);all.inner=new Set(points(all.mask).filter(([u,v])=>inside(all.mask,u,v)).map(([u,v])=>K(u,v)));layout=groundLayout(l,t,all,bp.dim)}
 if(!layout&&l.ba.levels>1){l.ba.levels=1;l.ba.cellar=false;bp=baseMasks(l,t);const all=bp.levels[0];all.mask=boundsMask(bp.dim.w,bp.dim.f,bp.dim.b,'rect',0,l.ba.seed);all.inner=new Set(points(all.mask).filter(([u,v])=>inside(all.mask,u,v)).map(([u,v])=>K(u,v)));layout=groundLayout(l,t,all,bp.dim)}
 if(!layout){l.ba.original=true;l.ba.groundRect=true;layout={plan:t.plan,machines:t.machines??[],display:t.display??[],stations:t.stations??[]}}
 l.ba.layout=layout;return l.ba
}
export function planArchitecture(g,progress=()=>{}){const d=g.districts;d.architectureVersion=1;let counts={};for(const town of d.towns){const n=g.nodes[town.index];if(n.kind==='capital')progress('Designing architecture in '+n.name);if(n.name==='Malidor'){town.baQuarters=BA_REGIONS.map((id,i)=>({id,name:BA_PROFILES[id].name,angle:i?(i-1)*2*Math.PI/11:0}));town.metropolis=true}
 for(const l of d.lots.slice(town.first,town.first+town.count)){const t=d.types[l.type],a=assignArchitecture(g,n,l,t,t.loFaith?{style:n.province,levels:t.loFaith==='communion'||t.loFaith==='malichai-cult'?3:1+(hash(g.seed,l.x,l.z)%2)}:undefined);if(a)counts[a.style]=(counts[a.style]||0)+1}}
 d.architectureCounts=counts;planSkybridges(g);return g}
function planSkybridges(g){
 const d=g.districts,t=d.towns.find(t=>t.metropolis);d.baBridges=[];if(!t)return;
 const n=g.nodes[t.index],lots=d.lots.slice(t.first,t.first+t.count),eligible=lots.filter(l=>l.ba?.levels>=3&&!l.ba.palace&&!l.span),used=new Set();
 const outer=(l,dx,dz,floor)=>{
  const bp=baseMasks(l,d.types[l.type]),m=bp.levels[floor];if(!m)return null;
  const [u,v]=worldToLocal(l,l.x+dx,l.z+dz),dir=dirs.findIndex(a=>a[0]===u&&a[1]===v);if(dir<0)return null;
  for(let k=14;k>=2;k--){const U=k*u,V=k*v;if(m.mask.has(K(U,V))&&m.inner.has(K(U-u,V-v))&&edgeOf(m.mask,U,V).includes(dir))return {entrance:[U,V,dir],p:localToWorld(l,U,V)}}
  return null
 };
 // Pairs on a shared coordinate form bridges over streets. Reject crossings
 // of any third building's surveyed footprint.
 for(const l of eligible.sort((a,b)=>b.ba.levels-a.ba.levels||a.x-b.x||a.z-b.z)){if(used.has(l)||d.baBridges.length>=28)continue;
  const candidates=eligible.filter(q=>q!==l&&!used.has(q)&&(q.x===l.x||q.z===l.z)&&Math.hypot(q.x-l.x,q.z-l.z)>=10&&Math.hypot(q.x-l.x,q.z-l.z)<=36).sort((a,b)=>Math.hypot(a.x-l.x,a.z-l.z)-Math.hypot(b.x-l.x,b.z-l.z));
  for(const q of candidates){const dx=Math.sign(q.x-l.x),dz=Math.sign(q.z-l.z),floor=2,A=outer(l,dx,dz,floor),B=outer(q,-dx,-dz,floor);if(!A||!B)continue;const len=(B.p[0]-A.p[0])*dx+(B.p[1]-A.p[1])*dz;if(len<2||len>21)continue;
   const [x,z]=A.p,[X,Z]=B.p;if(lots.some(o=>{if(o===l||o===q)return false;const b=dimensions(d.types[o.type]),r=Math.max(b.w,b.f,b.b,...(o.wings??[]).map(w=>b.w+w.depth));if(o.ba&&o.ba.levels*4+r<4*floor-1)return false;return o.x>=Math.min(x,X)-r&&o.x<=Math.max(x,X)+r&&o.z>=Math.min(z,Z)-r&&o.z<=Math.max(z,Z)+r}))continue;
   (l.ba.links??=[]).push({floor,entrance:A.entrance});(q.ba.links??=[]).push({floor,entrance:B.entrance});
   d.baBridges.push({a:A.p,b:B.p,y:n.y+4*floor,dx,dz,style:l.ba.style});used.add(l);used.add(q);break
  }
 }
}

const material=(m,shape='cube',rot=0)=>typeof m==='number'?baMaterial(m,BA_FORMS.some(x=>x[0]===shape)?shape:'cube',rot):shape==='cube'?m:m+'_'+shape+'_'+(['post','pillar','finial','chimney_pot'].includes(shape)?0:['ridge_cap','round_arch','pointed_arch','oculus','cross_window','window_frame'].includes(shape)?rot%2:rot);
const localToWorld=(l,u,v)=>{const [a,b]=axes[l.turn];return [l.x+a*u-b*v,l.z+b*u+a*v]};
const worldToLocal=(l,x,z)=>{const [a,b]=axes[l.turn],X=x-l.x,Z=z-l.z;return [X*a+Z*b,-X*b+Z*a]};
const rotation=(l,r)=>(r-l.turn+4)%4;
const worldDir=(l,r)=>{const [a,b]=dirs[r],p=localToWorld(l,a,b);return DIRS.findIndex(d=>d[0]===p[0]-l.x&&d[2]===p[1]-l.z)};
const roofDistance=mask=>{const d=new Map(),q=[];for(const [u,v] of points(mask)){const k=K(u,v);if(edgeOf(mask,u,v).length){d.set(k,0);q.push([u,v])}}for(let i=0;i<q.length;i++){const [u,v]=q[i],n=d.get(K(u,v))+1;for(const [a,b] of dirs){const k=K(u+a,v+b);if(mask.has(k)&&!d.has(k)){d.set(k,n);q.push([u+a,v+b])}}}return d};
function upperProgram(level,l,t,dim){
 const {i,mask,inner,st}=level,a=l.ba,{w,f,b}=dim,used=new Set(),blocked=new Set(),s=st;
 const corridor=(u,v)=>Math.abs(u)<=1||s&&u>=s.u-1&&u<=s.u+1&&v>=s.v-1&&v<=s.v+s.run+1;
 const purpose=i<0?(a.palace?['palace crypt','old prison','wine cellar'][(i+3)%3]:'cellar stores'):a.palace?choose(['royal apartments','archive','guards','banquet hall','imperial council'],Math.max(0,i)):t.district==='market'?i%2?'residential rooms':'merchant stock':t.district==='civic'?i%2?'archive':'council chamber':t.district==='craft'?'workshop stores':i%2?'bedchamber':'domestic hall';
 level.purpose=purpose;
 // Partition with openings where the room's circulation spine crosses.
 if(inner.size>30&&i!==-1){
  const r=hash(a.seed,i,'part'),v=clamp(Math.round((b-f)/2)+(r%3)-1,-f+2,b-2);
  for(const [u,V] of points(inner))if(V===v&&!corridor(u,V)&&Math.abs(u)>1){level.walls.set(K(u,V),'panel');blocked.add(K(u,V))}
  if(a.palace||l.special==='citadel')for(const [u,V] of points(inner)){
   const boundary=((u===-8||u===8)&&Math.abs(V)>7&&V%7!==0)||((V===-9||V===9)&&Math.abs(u)>5&&u%7!==0);
   if(boundary&&!corridor(u,V)){level.walls.set(K(u,V),V===-9||V===9?'panel':'panel2');blocked.add(K(u,V))}
  }
 }
 const start=s?K(s.u+1,s.v+s.run):K(0,Math.min(b-1,1-f)),reachable=flood(inner,blocked,start);
 // If a genuine room is trapped by a speculative divider, remove only the
 // divider, not any important world geometry.
 if(reachable.size<inner.size-blocked.size){level.walls.clear();blocked.clear()}
 const pool=points(inner).filter(([u,v])=>!corridor(u,v)&&!blocked.has(K(u,v))&&dirs.some(([du,dv])=>edgeOf(mask,u+du,v+dv).length&&mask.has(K(u+du,v+dv))));
 pool.sort((A,B)=>hash(a.seed,i,...A)-hash(a.seed,i,...B));
 const count=Math.min(a.palace?22:7,Math.max(2,Math.floor(inner.size/11)));
 const themes=purpose.includes('archive')?['bookcase','table','chair','lectern','storage']:purpose.includes('guard')?['armorStand','bed','storage','table','chair']:purpose.includes('banquet')?['table','chair','barrel','foodPlatter']:purpose.includes('workshop')||purpose.includes('stock')?['storage','barrel','workbench','table']:['bed','table','chair','bookcase','storage'];
 for(const p of pool){if(level.fixtures.length>=count)break;const k=K(...p);if(used.has(k))continue;const kind=themes[level.fixtures.length%themes.length],r=hash(a.seed,i,...p,'fixture')%4;
  if(kind==='bed'){const q=dirs.map(([u,v],d)=>[p[0]+u,p[1]+v,d]).find(([u,v])=>inner.has(K(u,v))&&!corridor(u,v)&&!blocked.has(K(u,v))&&!used.has(K(u,v)));if(!q)continue;used.add(K(q[0],q[1]));level.fixtures.push({u:p[0],v:p[1],kind,dir:q[2]})}
  else level.fixtures.push({u:p[0],v:p[1],kind,dir:r});used.add(k)
 }
 // Keep real light on walls, not floating on a room centre.
 for(const [u,v] of points(inner)){const d=dirs.findIndex(([a,b])=>mask.has(K(u+a,v+b))&&edgeOf(mask,u+a,v+b).length);
  if(d>=0&&!used.has(K(u,v))&&!blocked.has(K(u,v))&&hash(a.seed,i,u,v,'light')%13===0)level.fixtures.push({u,v,y:2,kind:'walltorch',dir:d,mount:d,lit:true})
 }
 return level;
}
function groundFixtures(l,t,level,dim){
 const {w,f}=dim,plan=t.plan,used=new Set(),machines=new Set((t.machines||[]).map(([i,j])=>K(i,j))),stations=new Set((t.stations||[]).map(a=>K(...a)));
 const at=(i,j)=>[i+1-w,j+1-f];
 for(let j=0;j<plan.length;j++)for(let i=0;i<plan[j].length;i++){
  const c=plan[j][i],[u,v]=at(i,j),k=K(i,j);if(!level.inner.has(K(u,v))||used.has(k)||machines.has(k))continue;
  if(c==='#'){level.walls.set(K(u,v),plan[j]?.[i-1]==='#'||plan[j]?.[i+1]==='#'?'panel':'panel2');continue}
  if(c==='b'){const q=[[i+1,j,0],[i,j+1,1],[i-1,j,2],[i,j-1,3]].find(([x,z])=>plan[z]?.[x]==='b'&&!used.has(K(x,z))&&!machines.has(K(x,z))&&!stations.has(K(x,z))&&level.inner.has(K(...at(x,z))));
   if(q){used.add(K(q[0],q[1]));level.fixtures.push({u,v,kind:'bed',dir:q[2]})}else level.fixtures.push({u,v,kind:'bedroll',dir:1})
  }else if(symbols[c])level.fixtures.push({u,v,kind:symbols[c],dir:1});
 }
 for(const [i,j,kind] of t.machines||[]){const [u,v]=at(i,j);if(level.inner.has(K(u,v)))level.fixtures.push({u,v,kind,dir:1})}
 for(const [u,v] of points(level.inner)){const d=dirs.findIndex(([du,dv])=>level.mask.has(K(u+du,v+dv))&&edgeOf(level.mask,u+du,v+dv).length);
  if(d>=0&&!level.walls.has(K(u,v))&&!level.fixtures.some(a=>a.u===u&&a.v===v)&&hash(l.ba.seed,u,v,'lamp')%13===0)level.fixtures.push({u,v,y:2,kind:'walltorch',dir:d,mount:d,lit:true})
 }
 level.purpose=t.name;return level
}
function makeFacade(level,l){
 const {mask,i}=level,a=l.ba;
 // Ordered straight runs; each run gets a local constraint-solved pattern.
 for(let dir=0;dir<4;dir++){
  const groups=new Map();for(const [u,v] of points(mask))if(edgeOf(mask,u,v).includes(dir)){
   const axis=dir%2? v:u,k=axis;if(!groups.has(k))groups.set(k,[]);groups.get(k).push([u,v]);
  }
  for(const [k,group] of groups){group.sort((a,b)=>a[dir%2?0:1]-b[dir%2?0:1]);let run=[];function flush(){if(!run.length)return;const modes=safeWFC(run,hash(a.seed,i,dir,k,run[0][0],run[0][1]),BA_PROFILES[a.style].theme);run.forEach((p,j)=>level.facade.set(K(...p),{dir,mode:modes[j]}));run=[]}
   for(const p of group){const prev=run.at(-1);if(prev&&Math.abs(prev[0]-p[0])+Math.abs(prev[1]-p[1])>1)flush();run.push(p)}flush();
  }
 }
}
function roomSubdivisions(level,l,t,dim){
 const {inner,st,i}=level,large=l.ba.palace||l.special==='citadel'||inner.size>=90;
 if(!large&&inner.size<26)return;
 const occupied=new Set(level.fixtures.map(r=>K(r.u,r.v)));for(const q of level.fixtures)if(q.kind==='bed'){const [du,dv]=dirs[q.dir];occupied.add(K(q.u+du,q.v+dv))}const station=new Set(i===0?(t.stations??[]).map(([u,v])=>K(u+1-dim.w,v+1-dim.f)):[]),doors=new Set();
 const reserved=(u,v)=>occupied.has(K(u,v))||station.has(K(u,v))||st&&u>=st.u-1&&u<=st.u+1&&v>=st.v-1&&v<=st.v+st.run+1;
 const lines=large?[[0,-Math.floor(dim.w*.42)],[0,Math.floor(dim.w*.42)],[1,-Math.floor(dim.f*.45)],[1,Math.floor(dim.b*.45)]]:[[1,Math.max(-dim.f+2,Math.min(dim.b-2,st?st.v+st.run+1:Math.floor((dim.b-dim.f)/2)))]];
 for(const [axis,value]of lines){
  const fresh=new Map(),newDoors=new Set(),groups=[];let group=[];const pts=points(inner).filter(p=>p[axis]===value).sort((a,b)=>a[1-axis]-b[1-axis]);
  for(const p of pts){if(group.length&&p[1-axis]-group.at(-1)[1-axis]>1){groups.push(group);group=[]}group.push(p)}if(group.length)groups.push(group);
  for(const g of groups){if(g.length<4)continue;const c=g.filter(p=>!reserved(...p)).sort((a,b)=>Math.abs(a[1-axis])-Math.abs(b[1-axis]))[0];if(!c)continue;
   const k=K(...c);newDoors.add(k);for(const p of g)if(!reserved(...p)&&K(...p)!==k&&!level.walls.has(K(...p)))fresh.set(K(...p),axis===1?'panel':'panel2')
  }
  const before=new Set([...level.walls.keys(),...occupied]),blocked=new Set([...before,...fresh.keys()]);const start=i===0?K(0,-dim.f+1):st?K(st.u+1,st.v+st.run):[...inner].find(k=>!before.has(k));const old=flood(inner,before,start),next=flood(inner,blocked,start);
  if(old.size&&[...old].every(k=>fresh.has(k)||next.has(k))){for(const [k,v] of fresh)level.walls.set(k,v);for(const k of newDoors){level.walls.delete(k);doors.add(k)}}
 }
 level.portals=doors;
}
function roomRecords(level,dim,t){
 const pending=new Set([...level.inner].filter(k=>!level.walls.has(k)&&!level.portals?.has(k))),out=[],by=new Map();
 const roles=level.purpose.includes('crypt')?['crypt','ossuary','memorial hall']:level.purpose.includes('prison')?['guard room','cell block','interrogation room']:level.purpose.includes('archive')?['reading room','archive stacks','scribe room','restricted collection']:level.purpose.includes('banquet')?['banquet hall','serving room','pantry','kitchen']:t.district==='market'?['sales hall','stockroom','private office','lodging']:t.district==='craft'?['workroom','material store','rear office']:t.district==='civic'?['great hall','council room','library','antechamber']:['common room','bedchamber','pantry','private study'];
 while(pending.size){const first=pending.values().next().value,region=flood(pending,new Set(),first);for(const k of region){pending.delete(k);by.set(k,out.length)}const pos=points(region);
  if(pos.length<2)continue;const u=Math.round(pos.reduce((a,p)=>a+p[0],0)/pos.length),v=Math.round(pos.reduce((a,p)=>a+p[1],0)/pos.length);out.push({name:roles[out.length%roles.length],floor:level.i,area:pos.length,centre:[u,v]})
 }
 level.rooms=out;level.connections=[];for(const k of level.portals??[]){const [u,v]=k.split(',').map(Number),ids=[...new Set(dirs.map(([du,dv])=>by.get(K(u+du,v+dv))).filter(i=>i!==undefined&&i<out.length))];if(ids.length>1)level.connections.push({at:[u,v],rooms:ids})}
 return out
}
const isStair=(st,u,v)=>st&&u===st.u&&v>=st.v&&v<st.v+st.run;
const stairIndex=(st,u,v)=>isStair(st,u,v)?v-st.v:-1;
const roofH=(style,u,v,d,level,dim)=>{
 const {w,f,b}=dim,rad=Math.max(1,(f+b)/2),mid=(b-f)/2,edge=typeof d==='number'?d:d.get(K(u,v))??0;
 switch(style){
 case 'flat':case 'battlement':return 0;
 case 'terrace':return Math.floor(edge/2);
 case 'gable':return Math.max(0,w-Math.abs(u))*.55;
 case 'steep':return Math.max(0,w-Math.abs(u))*.95;
 case 'cross':return Math.max(0,Math.max(edge,Math.min(w-Math.abs(u),Math.max(0,rad-Math.abs(v-mid)))))*.75;
 case 'saw':return ((u+w)%4+4)%4*.5;
 case 'barrel':case 'vault':return Math.sqrt(Math.max(0,w*w-u*u))*.62;
 case 'dome':return Math.sqrt(Math.max(0,1-(u/w)**2-((v-mid)/rad)**2))*Math.min(w,rad)*.64;
 case 'mushroom':return Math.sqrt(Math.max(0,1-(u/w)**2-((v-mid)/rad)**2))*Math.min(w,rad)*.9;
 case 'cone':case 'crystal':case 'spire':return edge*(style==='spire'?1.4:style==='crystal'?1.15:.9);
 case 'leaf':case 'swept':return edge*.6+(Math.abs(u)<1?.5:0);
 case 'mansard':return Math.min(edge,2)*.9+Math.max(0,edge-2)*.3;
 default:return edge*.65
 }
};
export function compileArchitecture(l,t,n){
 if(!l.ba)return null;t=baType(l,t);const a=l.ba,{dim,levels,st}=baseMasks(l,t),p=BA_PROFILES[a.style]??BA_PROFILES.heartlands,columns=new Map(),fixtures=[],floors=a.cellar&&st?[...Array.from({length:a.palace?3:1},(_,j)=>({i:j-(a.palace?3:1),mask:new Set(levels[0].mask),inner:new Set(levels[0].inner),st,rooms:[],walls:new Map(),fixtures:[],space:new Map(),facade:new Map(),roof:new Map()})),...levels]:levels;
 const put=(u,y,v,id)=>{const k=K(u,v);let c=columns.get(k);if(!c)columns.set(k,c=new Map());c.set(y,id)};
 const get=(u,y,v)=>columns.get(K(u,v))?.get(y);
 const m=(shape='cube',rot=0)=>material(a.wall,shape,rotation(l,rot));
 const roof=(shape='cube',rot=0)=>material(a.cover,shape,rotation(l,rot));
 const trim=(shape='cube',rot=0)=>material(a.trim,shape,rotation(l,rot));
 const wallBase=i=>i<0?'masonry':m();const organic=['mycoria','gloamweald','amber'].includes(a.style),band=organic?material(a.style==='amber'?13:a.style==='gloamweald'?8:6):a.style==='aether'?material(17):a.style==='rustlands'?material(11):trim();
 let minY=0,maxY=0;
 function device(u,y,v,kind,dir=1,config={},lit=false){const [x,z]=localToWorld(l,u,v),worldY=n.y+y,D=worldDir(l,dir);fixtures.push([x,worldY,z,kind,D,config,lit,'BA']);for(const [X,Y,Z,id] of markersOf({p:[x,worldY,z],kind,dir:D,mount:5,value:lit?15:0,...config})){const [U,V]=worldToLocal(l,X,Z);put(U,Y-n.y,V,id)}}
 for(const level of floors){
  const i=level.i,y=i*4,prev=floors.find(q=>q.i===i-1),next=floors.find(q=>q.i===i+1),{mask,inner}=level;
  if(i===0)groundFixtures(l,t,level,dim);else upperProgram(level,l,t,dim);
  roomSubdivisions(level,l,t,dim);makeFacade(level,l);
  // Floor surfaces, closed shell, timber/stone bands. Upper expansion
  // over lower floors receives visible corbels and actual projecting floor.
  for(const [u,v] of points(mask)){
   const k=K(u,v),edge=edgeOf(mask,u,v),isHole=prev&&isStair(st,u,v);
   if(!isHole)put(u,y-1,v,i<0?'flagstone':t.district==='civic'||a.palace?'tile':'planks');
   else if(stairIndex(st,u,v)!==st.run-1)put(u,y-1,v,'air');
   if(i===0&&a.family==='stilt'&&Math.abs(u)%3===0&&Math.abs(v)%3===0){for(let h=-3;h<-1;h++)put(u,h,v,trim('post'))}
   if(prev&&!prev.mask.has(k)&&i>0){put(u,y-2,v,trim('corbel',edge[0]??0));}
   if(!edge.length){for(let h=0;h<3;h++)put(u,y+h,v,'air');
    if(level.walls.has(k)){const o=level.walls.get(k)==='panel'?5:4;for(let h=0;h<3;h++)put(u,y+h,v,'planks_panel_'+(4+(o-4+l.turn)%2))}
   }else{
    const corner=edge.length===2&&((edge[0]+2)%4!==edge[1]),facade=level.facade.get(k),dir=facade?.dir??edge[0],mode=facade?.mode??0;
    let wall=wallBase(i);
    if(i>=0&&corner&&roundFamilies.has(a.family)||i>=0&&corner&&['diagonal','crystal','hex'].includes(a.family)){
     // Fill the inward triangular half of a corner. All rotations are true
     // collision geometry, not a diagonal texture on a cube.
     const d=edge.includes(0)&&edge.includes(1)?0:edge.includes(1)&&edge.includes(2)?1:edge.includes(2)&&edge.includes(3)?2:3;
     wall=typeof a.wall==='number'?m('diagonal',d):m('rounded_corner',d);
    }
    const entry=i===0&&u===0&&v===-dim.f,bridge=i===1&&l.span&&u===l.span*dim.w&&Math.abs(v)<=1;
    const skyLink=(a.links??[]).some(r=>r.floor===i&&r.entrance[0]===u&&r.entrance[1]===v);
    const courtyard=a.palace&&i===0&&u===0&&(v===Math.round((dim.b-dim.f)/2)-6||v===Math.round((dim.b-dim.f)/2)+6);
    const atriumRail=a.palace&&i===1&&edge.some(d=>{const [du,dv]=dirs[d],U=u+du,V=v+dv;return Math.abs(U)<=5&&V>=-dim.f+3&&V<=-dim.f+8});

    const arc=(a.family==='arcade'||a.family==='gantry'||a.family==='sky'||a.family==='stilt')&&i===0&&!corner&&Math.abs(u+v)%4!==0&&mode!==0;
    const gothic=BA_PROFILES[a.style].theme==='gothic',industrial=a.style==='rustlands';
    for(let h=0;h<3;h++){let id=wall;
     if(i<0)id='masonry';else if(atriumRail)id=h===0?trim('panel',dir):'air';else if(entry&&h<2||bridge&&h<2||skyLink&&h<2||courtyard&&h<2||arc&&h<2)id='air';
     else if(arc&&h===2)id=trim('round_arch',dir%2);
     else if(!corner&&mode!==0&&h===1)id=organic&&mode===3?trim('oculus',dir%2):'glass';
     else if(!corner&&mode===3&&gothic&&h===2)id=trim('pointed_arch',dir%2);
     else if(!corner&&mode===2&&h===2)id='glass';
     else if(mode===0&&!corner&&(industrial&&['gantry','factory'].includes(a.family)||['treehouse','sky','stilt'].includes(a.family)))id=trim('post');
     put(u,y+h,v,id)
    }
   }
   // Slab separating floors; stair shaft is open through its entire run.
   const atrium=a.palace&&i===0&&Math.abs(u)<=5&&v>=-dim.f+3&&v<=-dim.f+8;const opens=next&&(isStair(st,u,v)||atrium);
   if(!opens)put(u,y+3,v,edge.length?band:i===floors.at(-1).i&&a.palace?'flagstone':'planks');
   else put(u,y+3,v,'air');
  }
  // Real four-block stair run. Native stair cells each rise in two half steps.
  if(st&&next)for(let j=0;j<st.run;j++){
   const u=st.u,v=st.v+j;put(u,y+j,v,'planks_stair_'+rotation(l,1));for(let h=j+1;h<=j+2;h++)put(u,y+h,v,'air');
   if(i<=0&&!prev)for(let h=0;h<j;h++)put(u,y+h,v,'planks');
  }
  // Lower roofs exposed by independent upper footprint form walkable terraces.
  if(next){let exit=false;
   for(const [u,v] of points(mask))if(!next.mask.has(K(u,v))&&!isStair(st,u,v)&&!(a.palace&&i===0&&Math.abs(u)<=5&&v>=-dim.f+3&&v<=-dim.f+8)){
    put(u,y+3,v,roof());const outside=edgeOf(mask,u,v);
    if(outside.length)put(u,y+4,v,trim('panel',outside[0]));
    else if(!exit){const d=dirs.findIndex(([a,b])=>next.mask.has(K(u+a,v+b))&&edgeOf(next.mask,u+a,v+b).length===1);
     if(d>=0){const [du,dv]=dirs[d],U=u+du,V=v+dv;if(U!==st?.u){next.terraceDoor=[U,V,(d+2)%4];exit=true}}
    }
   }
  }
  if(level.terraceDoor){const [u,v,d]=level.terraceDoor;put(u,y,v,'air');put(u,y+1,v,'air');device(u,y,v,'wooddoor',d)}
  if(i===0){put(0,y-1,-dim.f,'flagstone');device(0,y,-dim.f,'wooddoor',3);if(a.palace){for(let u=-5;u<=5;u++){put(u,-1,-dim.f-1,'flagstone');put(u,3,-dim.f-1,'limestone');if(Math.abs(u)===5||Math.abs(u)===3)for(let h=0;h<3;h++)put(u,h,-dim.f-1,'limestone_pillar_0')}device(2,y,-dim.f-1,'sign',3,{text:'Imperial Palace · Throne court'});const v=-dim.f+8;if(!level.fixtures.some(q=>q.u===0&&q.v===v))device(0,y,v,'chair',3)}}
  for(const link of a.links??[])if(link.floor===i){const [u,v,d]=link.entrance;put(u,y,v,'air');put(u,y+1,v,'air');device(u,y,v,'wooddoor',d)}

  for(const q of level.fixtures){
   if(isStair(st,q.u,q.v)||level.walls.has(K(q.u,q.v)))continue;
   if(q.kind==='walltorch'){device(q.u,y+(q.y||0),q.v,q.kind,q.dir,{mount:worldDir(l,q.mount)},true)}
   else device(q.u,y+(q.y||0),q.v,q.kind,q.dir)
  }
  roomRecords(level,dim,t);
  minY=Math.min(minY,y-1);maxY=Math.max(maxY,y+4)
 }
 // Gallery bridges span the existing pair's six-metre gap, with actual
 // balustrades, a continuous floor, and two openings at the inhabited level.
 if(l.span&&a.levels>=2){
  const y=4,side=l.span,W=dim.w;
  for(let u=W;u<=9;u++)for(let v=-1;v<=1;v++){
   put(side*u,y-1,v,'planks');put(side*u,y,v,Math.abs(v)===1?'planks_panel_'+(4+(l.turn+1)%2):'air');if(u===W){put(side*u,y+1,v,'air');put(side*u,y+2,v,'air')}
  }
 }
 // A distance-front roof solver supplies ridges and valleys from the actual
 // irregular top footprint. For rounded roofs use radial height instead.
 const top=levels.at(-1),topY=(top.i+1)*4,cap=new Set(top.mask),wideCap=['mushroom','bulb','treehouse','hive'].includes(a.family);
 if(wideCap)for(const [u,v] of points(top.mask))for(const [du,dv] of dirs){const U=u+du,V=v+dv;if(Math.abs(U)<=dim.w+1&&V>=-dim.f-1&&V<=dim.b+1)cap.add(K(U,V))}
 const roofDim=wideCap?{w:dim.w+1,f:dim.f+1,b:dim.b+1}:dim,dist=roofDistance(cap),verts=new Map(),simple=['flat','battlement','terrace'].includes(a.roof);
 function vertex(U,V){const k=K(U,V);if(verts.has(k))return verts.get(k);
  const d=[[U-1,V-1],[U,V-1],[U-1,V],[U,V]].map(([u,v])=>dist.get(K(u,v))),front=d.some(x=>x===undefined)?0:(d.reduce((s,x)=>s+x,0)/4+.5);
  // The ridge is a scalar function over the footprint. Smooth hip/valley
  // fronts on irregular polygons are shared by neighboring cells.
  let h=roofH(a.roof,U-.5,V-.5,front,top,roofDim);
  if(['mushroom','dome','cone','crystal','spire','hip','cross','leaf','swept','pyramid','mansard'].includes(a.roof)&&front===0)h=0;
  const value=Math.round((topY+(simple?0:.5)+h)*4);verts.set(k,value);return value
 }
 for(const [u,v] of points(cap)){
  const edge=edgeOf(cap,u,v);
  if(simple){
   const r=a.roof==='terrace'?Math.floor((dist.get(K(u,v))??0)/2):0,y=topY+r;
   for(let h=topY-1;h<y;h++)put(u,h,v,roof());
   if(edge.length&&(a.roof==='battlement'?(u+v)%2===0:true))put(u,y,v,m());maxY=Math.max(maxY,y+2);
  }else{
   const corners=[vertex(u,v),vertex(u+1,v),vertex(u+1,v+1),vertex(u,v+1)],lo=Math.floor(Math.min(...corners)/4),hi=Math.ceil(Math.max(...corners)/4);
   // Leave a real attic void below the pitched shell; use a full course
   // under the lowest point and shape the upper courses on the exact vertex field.
   for(let y=lo-1;y<hi;y++){const h=corners.map(v=>clamp(v-y*4,0,4));if(h.every(v=>v===4))put(u,y,v,roof());else if(h.some(v=>v>0))put(u,y,v,baRoofId(a.cover,h.map((_,i)=>h[(i+l.turn)%4])))}
   if(edge.length)for(let y=topY;y<lo-1;y++)put(u,y,v,m());
   maxY=Math.max(maxY,hi+1)
  }
 }
 if(a.palace){
  // Monumental rooftop watch pavilions. Each sits on the uppermost
  // accessible terrace, has its own doorway, and a crenellated crown.
  const mpts=points(top.mask),Umax=Math.max(...mpts.map(p=>Math.abs(p[0]))),Vmin=Math.min(...mpts.map(p=>p[1])),Vmax=Math.max(...mpts.map(p=>p[1])),chosen=[];
  for(const targetU of [-Umax+3,Umax-3])for(const targetV of [Vmin+3,Vmax-3]){
   let selected=null,radius=2;
   for(const r of [2,1]){const pool=mpts.filter(([U,V])=>Math.hypot(U-targetU,V-targetV)<12&&chosen.every(([a,b])=>Math.max(Math.abs(U-a),Math.abs(V-b))>=5)&&(!st||Math.abs(U-st.u)>r+1||V<st.v-r-1||V>st.v+st.run+r+1)&&Array.from({length:(2*r+1)**2},(_,i)=>top.mask.has(K(U+i%(2*r+1)-r,V+Math.floor(i/(2*r+1))-r))).every(Boolean));
    pool.sort((a,b)=>Math.hypot(a[0]-targetU,a[1]-targetV)-Math.hypot(b[0]-targetU,b[1]-targetV));if(pool.length){selected=pool[0];radius=r;break}}
   if(!selected)continue;const [U,V]=selected;chosen.push(selected);
   for(let u=U-radius;u<=U+radius;u++)for(let v=V-radius;v<=V+radius;v++){const edge=Math.max(Math.abs(u-U),Math.abs(v-V))===radius,gate=u===U&&v===V+(Math.sign(-V)||1)*radius;
    if(edge)for(let h=0;h<4;h++)put(u,topY+h,v,gate&&h<2?'air':h===1&&(u+v)%2===0?'glass':m());
    put(u,topY+4,v,roof());if(edge&&(u+v)%2===0)put(u,topY+5,v,m());
   }
  }maxY=Math.max(maxY,topY+6)
 }
 // A functioning roof-access stair at the final terrace for flat/battlement
 // forms, without adding an artificial teleport.
 if(st&&['flat','battlement','terrace'].includes(a.roof)){
  const y=(a.levels-1)*4;
  for(let j=0;j<4;j++){const u=st.u,v=st.v+j;if(j<3)put(u,y+3,v,'air');put(u,y+j,v,'planks_stair_'+rotation(l,1));for(let h=j+1;h<=j+2;h++)put(u,y+h,v,'air');}
 }
 // AD02–04. Detail the architectural shell only, never door markers,
 // circulation, player edits, internal walls or diagonal corner geometry.
 const artisan=adStyle(a.style),base=a.wall,contrast=artisan.trim;
 for(const f of floors.filter(f=>f.i>=0)){
  const y=f.i*4;
  for(const [u,v] of points(f.mask)){
   const edges=edgeOf(f.mask,u,v);
   if(f!==top&&edges.length===2&&(edges[0]+2)%4!==edges[1]&&(roundFamilies.has(a.family)||['diagonal','crystal','hex'].includes(a.family))&&get(u,y+3,v)===band){
    const R=edges.includes(0)&&edges.includes(1)?0:edges.includes(1)&&edges.includes(2)?1:edges.includes(2)&&edges.includes(3)?2:3;
    const M=typeof band==='number'?Math.floor((band-67100)/96):a.trim;
    put(u,y+3,v,material(M,typeof M==='number'?'diagonal':'rounded_corner',rotation(l,R)));
   }
   if(edges.length!==1)continue;
   const dir=edges[0],r=(dir-1-l.turn+8)%4,along=dir%2?u:v,pattern=hash(a.seed,'artisan',f.i,dir,along)%8;
   const face=f.facade.get(K(u,v)),window=get(u,y+1,v)==='glass'||get(u,y+2,v)==='glass';
   for(let j=0;j<3;j++){
    const old=get(u,y+j,v);
    if(old==='glass'||organic&&old===trim('oculus',dir%2)){put(u,y+j,v,adId(artisan.window,base,contrast,r));continue}
    if(old!==m())continue;
    let form=null;
    if(window&&j===0)form='sill';else if(window&&j===2)form='lintel';
    else if(j===0&&f.i===0&&pattern%3===0)form='plinth';
    else if((along%3+3)%3===0||face?.mode===0&&pattern<5)form=artisan.upright;
    else if(j===1&&pattern<4)form=artisan.motif;
    else if(j===2&&pattern===6)form='lintel';
    if(form)put(u,y+j,v,adId(form,base,contrast,r));
   }
   const old=get(u,y+3,v);
   if(old===band||old===m()||old===roof())put(u,y+3,v,adId(artisan.band,base,contrast,r));
   const next=floors.find(q=>q.i===f.i+1);
   if(next&&!next.mask.has(K(u,v))&&get(u,y+4,v)===trim('panel',dir))put(u,y+4,v,adId('baluster',base,contrast,r));
   const prev=floors.find(q=>q.i===f.i-1);
   if(prev&&!prev.mask.has(K(u,v))&&get(u,y-2,v)===trim('corbel',dir))put(u,y-2,v,adId('bracket',base,contrast,r));
   // Projecting eaves, only beyond the top footprint in the reserved
   // one-metre lot margin, high above street and door traffic.
   if(f===top&&!simple&&artisan.band!=='sill'&&hash(a.seed,'eave',dir,along)%5!==0){
    const [du,dv]=dirs[dir],U=u+du,V=v+dv;
    if(Math.abs(U)<=dim.w+1&&V>=-dim.f-1&&V<=dim.b+1&&!cap.has(K(U,V))&&!get(U,y+3,V))put(U,y+3,V,adId('eave',base,contrast,r));
   }

  }
 }
 // Distinct silhouette accessories sit above a pitched roof, not on
 // accessible battlements or a roof-access stair. They remain native voxels.
 if(!simple){
  const roofPts=points(cap).filter(([u,v])=>Math.abs(u)<=dim.w-1&&v>=-dim.f+1&&v<=dim.b-1);
  const byHeight=roofPts.map(([u,v])=>{const col=columns.get(K(u,v));return [u,v,Math.max(...[...col].filter(([y,id])=>y>=topY-1&&id!=='air').map(([y])=>y))]}).filter(q=>Number.isFinite(q[2])&&get(q[0],q[2],q[1])===roof()).sort((a,b)=>b[2]-a[2]||a[0]-b[0]||a[1]-b[1]);
  if(byHeight.length){const [u,v,y]=byHeight[Math.min(byHeight.length-1,hash(a.seed,'roof detail')%Math.min(5,byHeight.length))];
   if(!['mycoria','amber','violet','aether','gloamweald'].includes(a.style)){
    put(u,y+1,v,'brick');put(u,y+2,v,'brick_chimney_pot_0');maxY=Math.max(maxY,y+3);
   }else{put(u,y+1,v,typeof contrast==='number'?material(contrast,'pillar'):'limestone_finial_0');maxY=Math.max(maxY,y+2);}
  }
 }
 const authoritative=[],claimed=new Set(),allMarkerCells=new Map();
 // Doors have priority over portable contents. No half-bed/door is left
 // behind if a later stair, roof, or more important fixture overlaps it.
 const ranked=fixtures.slice().sort((a,b)=>Number(b[3]==='wooddoor')-Number(a[3]==='wooddoor'));
 for(const r of ranked){const marks=markersOf({p:r.slice(0,3),kind:r[3],dir:r[4],mount:5,value:r[6]?15:0,...r[5]});let valid=true;
  for(const [X,Y,Z,id] of marks){const [u,v]=worldToLocal(l,X,Z),k=K(u,v)+'|'+(Y-n.y);allMarkerCells.set(k,{u,v,y:Y-n.y,id});if(claimed.has(k)||get(u,Y-n.y,v)!==id)valid=false;}
  if(valid){authoritative.push(r);for(const [X,Y,Z] of marks){const [u,v]=worldToLocal(l,X,Z);claimed.add(K(u,v)+'|'+(Y-n.y))}}
 }
 for(const [k,{u,v,y,id}] of allMarkerCells)if(!claimed.has(k)&&get(u,y,v)===id)put(u,y,v,'air');
 // RL08B: fill dark gaps in the final built geometry, including
 // upper-floor halls, basements and interior partitions. Existing placements
 // retain their coordinates so private possessions and save edits survive.
 const wallForLight=id=>typeof id==='number'?id>=67100&&!markerInfo(id):typeof id==='string'&&!['air','glass','water'].includes(id)&&!id.includes('stair')&&!id.includes('slab')&&!id.includes('window')&&!id.includes('arch');
 for(const f of floors){
  const y=f.i*4,emitters=authoritative.filter(r=>r[6]&&Math.floor((r[1]-n.y)/4)===f.i).map(r=>worldToLocal(l,r[0],r[2]));
  const candidates=[];
  for(const [u,v] of points(f.inner)){
   if(get(u,y+2,v)!=='air'||isStair(st,u,v))continue;
   for(let d=0;d<4;d++){const [du,dv]=dirs[d];if(!wallForLight(get(u+du,y+2,v+dv)))continue;
    candidates.push({u,v,d,score:hash(a.seed,'RL08B',f.i,u,v,d)});
   }
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const {u,v,d} of candidates){
   if(get(u,y+2,v)!=='air'||emitters.some(([U,V])=>Math.hypot(U-u,V-v)<4.5))continue;
   const mount=worldDir(l,d),[x,z]=localToWorld(l,u,v);
   device(u,y+2,v,'walltorch',(d+2)%4,{mount},true);
   const row=fixtures.at(-1);row[8]='RL08B';authoritative.push(row);emitters.push([u,v]);
  }
 }
 return {columns,fixtures:authoritative,levels:floors.map(f=>({floor:f.i,mask:f.mask,rooms:f.rooms,connections:f.connections,purpose:f.purpose,walls:f.walls,fixtures:f.fixtures})),dim,st,minY,maxY,config:a,world:(u,v)=>localToWorld(l,u,v)};
}
export const architectureColumn=(bp,u,v)=>bp?.columns.get(K(u,v));
export function stampArchitectColumn(bp,u,v,I,set,y0=-Infinity,y1=Infinity){const cells=architectureColumn(bp,u,v);if(!cells)return false;for(const [y,mat] of cells)if(y>=y0&&y<=y1){const id=typeof mat==='number'?mat:I[mat]??I[mat.split('_')[0]]??I.masonry;set(y,id)}return true}

export function architectureRegionAt(x,z,graph){if(!graph?.districts?.architectureVersion)return null;const t=graph.districts.towns.find(q=>q.metropolis);if(!t)return null;const n=graph.nodes[t.index];return Math.max(Math.abs(x-n.x),Math.abs(z-n.z))<=t.radius?districtStyle(n,{x,z}):null}
export function architectureFootprint(l,t){if(!l.ba)return null;const {dim,levels}=baseMasks(l,t,true);return points(levels[0].mask).map(([u,v])=>localToWorld(l,u,v))}
