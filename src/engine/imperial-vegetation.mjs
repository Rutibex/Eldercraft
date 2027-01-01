// Native vegetation states occupy an authenticated free range after the
// optional custom geometry catalog and before the old height encodings.
// Shapes are immutable low-poly convex solids, not billboard objects.
import {wildLayer,WILD_TEXTURE_KEYS} from './living-wilds-textures.mjs?v=LW07A';
import {hull,volume} from '../environment/geology.mjs';
export const PLANT_START=6840;
const oct=(y,r,cx=.5,cz=.5)=>Array.from({length:8},(_,i)=>[cx+r*Math.cos(Math.PI*i/4),y,cz+r*Math.sin(Math.PI*i/4)]);
const form=(...rings)=>[hull(rings.flat())],vertical=r=>form(oct(0,r),oct(1,r));
const turn=(parts,axis)=>parts.map(p=>hull(p.vertices.map(([x,y,z])=>axis===0?[y,x,z]:[x,z,y])));
const bevel=(()=>{const v=[];for(const a of [0,1])for(const b of [0,1])for(const c of [0,1])for(let k=0;k<3;k++){const p=[a,b,c];p[k]=p[k]===0?.20:.80;v.push(p)}return [hull(v)]})();
const sprig=(dx=0)=>[hull([[.39,0,.42],[.61,0,.42],[.58,0,.61],[.5+dx,.88,.49],[.54+dx,.88,.53]]),hull([[.44,0,.38],[.56,0,.61],[.43,.56,.36],[.29,.67,.24],[.34,.61,.32]])];
const grass=[...sprig(-.16),...sprig(.18)],bush=form(oct(0,.26),oct(.33,.47),oct(.68,.40),oct(.83,.18));
const mushroom=form(oct(0,.14),oct(.42,.14)).concat(form(oct(.36,.19),oct(.57,.49),oct(.78,.28)));
const crystal=[hull([[.21,0,.33],[.73,0,.25],[.82,0,.65],[.3,0,.78],[.24,.67,.34],[.61,.87,.44],[.76,.58,.65]])];
const root=form(oct(0,.46),oct(.42,.42),oct(1,.31));
const trunk=vertical(.35),thick=vertical(.47),slim=vertical(.16),branch=vertical(.18),palm=vertical(.23);
const crown=form(oct(0,.33),oct(.22,.49),oct(.72,.49),oct(1,.32));
const cap=form(oct(0,.43),oct(.38,.49),oct(.82,.30),oct(1,.1));
const cone=form(oct(0,.49),oct(.52,.36),oct(1,.12));
const prism=vertical(.43),cactus=form(oct(0,.27),oct(.82,.31),oct(1,.21));
const names=['Oak','Sporewood','Gloam','Rust acacia','Iron pine','Saurath palm','Amber','Gravewood','Frost fir','Island palm','Crystal','Skywood'];
export const plantColors=[
 '#64452e','#77523a','#9c8561','#533c36','#836c4c','#86534b',
 '#5f8739','#b15cbb','#2c725f','#9aab50','#365f55','#23874c','#c6a33c','#756b63','#729aa0','#43a681','#9b55d8','#82b8b9',
 '#79a94d','#c987d4','#83b99e','#c6b267','#9db59c','#82b66d','#e3c15b','#ab8d91','#b4cbd0','#a1cf71','#d28bf1','#c0dfc0',
 '#e8c15c','#df8adb','#91b7df','#ef8e47','#d7b47c','#ed7770','#edc155','#b6a2d6','#d8edf1','#f3a9ad','#ce8bf4','#dcebb4'
];
export const vegetationStates=new Map(),Plant={};
const oldLeaves=['oak','fungal','gloam','acacia','pine','jungle','amber','ghost','frost','palm','violet','sky'];
function oldTexture(shape,layer,base){
 if(base===13)return ['oakbark','birchbark','deadbark'][Math.max(0,Math.min(2,Math.floor((layer-26)/2)))];
 if(shape==='wild_crystal')return null;if(shape==='wild_cactus')return 'cactus';
 const p=(layer-32+24)%12;
 if(shape.includes('mushroom'))return p===1?'redcap':'browncap';
 if(shape.includes('blossom'))return p===1?'blueflower':p===7||p===8?'ghostflower':p===10?'violetflower':'wildflower';
 if(shape.includes('grass'))return ['grass','sporegrass','grass','drygrass','grass','grass','goldgrass','frostgrass','frostgrass','grass','violetgrass','frostgrass'][p];
 if(shape.includes('fern'))return ['fern','bluefern','fern','dryfern','fern','fern','dryfern','bluefern','bluefern','fern','violetfern','bluefern'][p];
 return oldLeaves[p]??'oak'
} 
function add(name,parts,layer,base,{solid=true,opaque=true,work=.45,shape=name}={}){
 const id=PLANT_START+vegetationStates.size,v=parts.reduce((n,p)=>n+volume(p),0);
 const b=Object.freeze({id,name,baseId:base,material:base===13?'timber':'grass',color:plantColors[layer-26],renderLayer:layer,solid,opaque,render:opaque?'opaque':'transparent',shape,orientation:0,geometryId:100+vegetationStates.size,volume:v,work,parts,plant:true,plantTexture:oldTexture(shape,layer,base),resistance:work/Math.max(v,.01)});
 vegetationStates.set(id,b);return id
}
for(let i=0;i<3;i++){
 const layer=26+i*2;
 Plant['root'+i]=add('Wild root '+i,root,layer,13,{work:22,shape:'wild_root'});
 Plant['trunk'+i]=add('Wild trunk '+i,trunk,layer,13,{work:14,shape:'wild_trunk'});
 Plant['thick'+i]=add('Wild ancient trunk '+i,thick,layer,13,{work:25,shape:'wild_thick'});
 Plant['slim'+i]=add('Wild bough '+i,slim,layer,13,{work:6,shape:'wild_slim'});
 Plant['branchX'+i]=add('Wild east-west limb '+i,turn(branch,0),layer,13,{work:5,shape:'wild_branchX'});
 Plant['branchZ'+i]=add('Wild north-south limb '+i,turn(branch,2),layer,13,{work:5,shape:'wild_branchZ'});
 Plant['palm'+i]=add('Wild slender trunk '+i,palm,layer,13,{work:10,shape:'wild_palm'});
}
for(let i=0;i<12;i++){
 const layer=32+i,under=44+i;
 Plant['leaf'+i]=add(names[i]+' rounded foliage',bevel,layer,1,{work:.5,shape:'wild_leaf'});
 Plant['crown'+i]=add(names[i]+' crown',crown,layer,1,{work:.5,shape:'wild_crown'});
 Plant['cap'+i]=add(names[i]+' cap',cap,layer,1,{work:.5,shape:'wild_cap'});
 Plant['cone'+i]=add(names[i]+' pointed foliage',cone,layer,1,{work:.5,shape:'wild_cone'});
 Plant['bush'+i]=add(names[i]+' bush',bush,under,1,{solid:false,work:.25,shape:'wild_bush'});
 Plant['grass'+i]=add(names[i]+' ground tuft',grass,under,1,{solid:false,work:.08,shape:'wild_grass'});
 Plant['mush'+i]=add(names[i]+' ground fungus',mushroom,under,1,{solid:false,work:.08,shape:'wild_mushroom'});
}
Plant.cactus=add('Rustland cactus',cactus,35,1,{work:1.5,shape:'wild_cactus'});
Plant.crystal=add('Crystalline growth',crystal,42,1,{work:2,shape:'wild_crystal'});
// IW03D: append only; the existing 107 native IDs remain exactly unchanged.
// 53 free IDs before the elevation registry begins at 7000.
export const UNDERSTORY_START=PLANT_START+vegetationStates.size;
const lobe=(cx,cz,bottom,top,r)=>form(oct(bottom,r*.52,cx,cz),oct(bottom+(top-bottom)*.36,r,cx,cz),oct(bottom+(top-bottom)*.78,r*.85,cx,cz),oct(top,r*.25,cx,cz));
const lowBush=[...lobe(.37,.48,0,.84,.32),...lobe(.70,.55,.02,.67,.26),...form(oct(0,.075,.50,.50),oct(1,.075,.50,.50))];
const denseBush=form(oct(0,.35),oct(.25,.49),oct(.70,.47),oct(1,.34));
const flowerTop=[...form(oct(0,.10),oct(.27,.10)),...lobe(.38,.39,.05,.40,.25),...lobe(.62,.59,.05,.47,.26),...lobe(.61,.30,.02,.31,.18)];
const fern=Array.from({length:5},(_,i)=>{const a=i*Math.PI*2/5,dx=Math.cos(a),dz=Math.sin(a),px=-dz*.11,pz=dx*.11;
 return hull([[.5,.02,.5],[.5+dx*.24+px,.57,.5+dz*.24+pz],[.5+dx*.24-px,.57,.5+dz*.24-pz],[.5+dx*.43,.42,.5+dz*.43],[.5+dx*.28,.68,.5+dz*.28]])});
for(let i=0;i<12;i++){
 Plant['fern'+i]=add(names[i]+' broad understory fern',fern,44+i,1,{solid:false,work:.12,shape:'wild_under_fern'});
 Plant['youngBush'+i]=add(names[i]+' young rounded shrub',lowBush,32+i,1,{solid:false,work:.4,shape:'wild_under_shrub'});
 Plant['thicket'+i]=add(names[i]+' dense thorn thicket',denseBush,32+i,1,{solid:true,work:1,shape:'wild_under_thicket'});
 Plant['blossom'+i]=add(names[i]+' flowering crown',flowerTop,56+i,1,{solid:false,work:.18,shape:'wild_under_blossom'});
}
for(let i=0;i<3;i++)Plant['sapling'+i]=add(names[i]+' sapling stem',vertical(.11),26+i*2,13,{work:4,shape:'wild_under_sapling'});
const log=(axis)=>form(...[0,1].map(t=>Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,q=.5+.23*Math.cos(a),y=.24+.23*Math.sin(a);return axis===0?[t,y,q]:[q,y,t]})));
Plant.logX=add('Fallen rounded timber east-west',log(0),26,13,{work:8,shape:'wild_under_log_x'});
Plant.logZ=add('Fallen rounded timber north-south',log(2),26,13,{work:8,shape:'wild_under_log_z'});
if(PLANT_START+vegetationStates.size!==7000)throw Error('Understory registry overlaps elevation IDs');
export const isUnderstory=id=>id>=UNDERSTORY_START&&id<7000&&vegetationStates.has(id);
// LW01: immutable native variants use high IDs outside the AD range.
// A variant retains the original material, shape, breakability and voxel
// semantics. Only the new frond and irregular crown shapes are different.
const classes=['root','trunk','thick','slim','branchX','branchZ','palm','leaf','crown','cap','cone','bush','grass','mush','fern','youngBush','thicket','blossom','sapling','logX','logZ','frondX','frondZ'];
export const WILD_VARIANT_START=400000;
const frond=axis=>[hull([[.04,.45,.18],[.04,.55,.82],[.45,.82,.5],[.96,.34,.38],[.96,.30,.62],[.46,.70,.5]].map(([x,y,z])=>axis===0?[x,y,z]:[z,y,x]))];
const shapes={frondX:frond(0),frondZ:frond(1)};
const ring6=(y,r)=>Array.from({length:6},(_,j)=>[.5+Math.cos(j*Math.PI/3)*r,y,.5+Math.sin(j*Math.PI/3)*r]);
const softShapes={leaf:form(ring6(.04,.38),ring6(.50,.50),ring6(.95,.36)),crown:form(ring6(.04,.34),ring6(.36,.50),ring6(.78,.46),ring6(.99,.20)),cap:form(ring6(.06,.47),ring6(.52,.45),ring6(.94,.24)),cone:form(ring6(.03,.48),[[.5,.96,.5]])};
for(let k=0;k<classes.length;k++){
 const kind=classes[k],id=Plant[kind]??Plant[kind+'0']??Plant.crown0,b=vegetationStates.get(id),parts=shapes[kind]??b.parts,shape=shapes[kind]?'wild_'+kind:b.shape;
 for(let j=0;j<WILD_TEXTURE_KEYS.length;j++){const key=WILD_TEXTURE_KEYS[j],vid=WILD_VARIANT_START+k*128+j;
  // Natural leaf cells are traversable but remain selectable and harvestable.
  // Trunks, branches, thickets and solid fungal caps keep their physical body.
  const mask=!(key.endsWith('bark')||key.endsWith('cap')||['fungalstem','crystal','cactus','mycelialsoil','rainforestsoil','outbacksoil','digisoil'].includes(key));
  const solid=shapes[kind]?false:mask&&softShapes[kind]?false:b.solid,useSoft=!!(mask&&softShapes[kind]),geo=useSoft?softShapes[kind]:parts;
  vegetationStates.set(vid,Object.freeze({...b,id:vid,name:key.replace(/bark$/,' wood').replace(/cap$/,' fungus cap')+' '+kind,shape:useSoft?shape+'_lw':shape,parts:geo,geometryId:800+k+(useSoft?64:0),solid,opaque:true,render:'opaque',plantTexture:key,renderLayer:wildLayer(key),volume:useSoft||shapes[kind]?geo.reduce((n,p)=>n+volume(p),0):b.volume}));
 }
}
export function floraPart(kind,texture){
 const k=classes.indexOf(kind),j=WILD_TEXTURE_KEYS.indexOf(texture);return k<0||j<0?(Plant[kind]??Plant[kind+'0']??Plant.leaf0):WILD_VARIANT_START+k*128+j
}
// LW07A: a native wooden junction is a regular rounded timber voxel plus
// tapered limbs to every occupied face. The compact ID encodes the base
// form, six connections, and bark, so saves and workers can decode it
// without needing the original procedural tree record.
export const WILD_JUNCTION_START=404000;
const woodKinds=['root','trunk','thick','slim','branchX','branchZ','palm'];
const woodDirs=[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]];
const woodParts=[root,trunk,thick,slim,turn(branch,0),turn(branch,2),palm],jointParts=new Map();
const woodAxis=[12,12,12,12,3,48,12];
const limb=(d)=>{const axis=d.findIndex(Boolean),u=(axis+1)%3,v=(axis+2)%3,pts=[];for(const [t,r] of [[.5,.205],[d[axis]>0?1:0,.16]])for(let i=0;i<8;i++){const a=i*Math.PI/4,P=[.5,.5,.5];P[axis]=t;P[u]+=(r*Math.cos(a));P[v]+=(r*Math.sin(a));pts.push(P)}return hull(pts)};
const limbs=woodDirs.map(limb);
function junctionState(id){
 const i=id-WILD_JUNCTION_START,k=Math.floor(i/4096),mask=(i>>6)&63,tex=i&63,key=WILD_TEXTURE_KEYS[tex];
 if(k<0||k>=woodKinds.length||!(mask&~woodAxis[k])||!key||!(key.endsWith('bark')||key==='fungalstem'))return undefined;
 const b=vegetationStates.get(floraPart(woodKinds[k],key)),shape='wild_junction_'+k+'_'+mask,add=mask&~woodAxis[k],shared=k*64+add;
 let parts=jointParts.get(shared);if(!parts){parts=[...woodParts[k],...limbs.filter((_,i)=>add&(1<<i))];jointParts.set(shared,parts)}
 const row=Object.freeze({...b,id,name:key.replace(/bark$/,' wood')+' branch junction',shape,geometryId:1000+shared,parts,volume:Math.min(1,parts.reduce((n,p)=>n+volume(p),0)),solid:true,opaque:true,woodMask:mask});
 vegetationStates.set(id,row);return row
}
export const isWood=id=>vegetationState(id)?.baseId===13;
export function connectWood(rows){
 const cells=new Map(rows.filter(r=>isWood(r[3])).map(r=>[r.slice(0,3).join(','),r]));
 for(const r of cells.values()){
  const b=vegetationState(r[3]),kind=woodKinds.indexOf(b.shape.replace('wild_','')),tex=WILD_TEXTURE_KEYS.indexOf(b.plantTexture);if(kind<0||tex<0||!(b.plantTexture.endsWith('bark')||b.plantTexture==='fungalstem'))continue;
  let mask=0;for(let i=0;i<6;i++){const d=woodDirs[i];if(cells.has([r[0]+d[0],r[1]+d[1],r[2]+d[2]].join(',')))mask|=1<<i}
  if(mask&~woodAxis[kind])r[3]=WILD_JUNCTION_START+kind*4096+mask*64+tex;
 }
 return rows
}
export const isWildVariant=id=>id>=WILD_VARIANT_START&&isVegetation(id);
Object.freeze(Plant);
export function vegetationState(id){return vegetationStates.get(id)??(id>=WILD_JUNCTION_START&&id<WILD_JUNCTION_START+woodKinds.length*4096?junctionState(id):undefined)}
export function isVegetation(id){return !!vegetationState(id)}
