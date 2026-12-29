// Gameplay approximations. Density kg/m³, resistance work/m³. Other coefficients normalized.
const profiles={
 // friction, restitution, ignition tendency, heat transfer, electrical conduction, absorption, toughness, impact, salvage
 soil:[.82,.03,0,.12,.04,.62,.18,'thud','earth'],
 stone:[.71,.13,0,.29,.01,.08,.56,'clack','stone chips'],
 wood:[.49,.29,.72,.05,0,.35,.48,'knock','splinters'],
 glass:[.36,.22,0,.15,0,0,.05,'chime','shards'],
 metal:[.42,.34,0,.86,.9,0,.88,'ring','scrap'],
 fibre:[.68,.06,.86,.02,0,.74,.32,'rustle','scraps'],
 air:[0,0,0,.01,0,0,0,'silent',null],
 water:[0,0,0,.19,.3,0,0,'splash',null],
 ice:[.04,.12,0,.27,.01,0,.13,'crack','ice chips']
};
const definitions=[
 ['air',1.2,0,'air'],['grass',1350,4,'soil',.25],['dirt',1500,4,'soil'],['sand',1600,2,'soil'],['gravel',1700,12,'soil'],['clay',1800,10,'soil'],
 ['granite',2700,80],['limestone',2400,50],['sandstone',2200,42],['ore_rock',3400,70],['brick',1900,35],['masonry',2350,35],['plaster',950,15],
 ['timber',670,25,'wood'],['planks',550,22,'wood'],['flagstone',2550,40],['tile',2000,30],['thatch',115,6,'fibre'],['shingles',520,16,'wood'],['slate',2750,45],
 ['glass',2500,7,'glass'],['water',1000,0,'water'],['ice',917,12,'ice'],['wardstone',3200,250],['rubble',1650,16],
 ['pine',510,19,'wood'],['oak',740,30,'wood'],['marble',2700,55],['cloth',230,2,'fibre'],['paper',800,1,'fibre'],['brass',8500,52,'metal'],['gold',19300,32,'metal'],
 ['iron',7870,90,'metal'],['steel',7850,115,'metal'],['silver',10490,45,'metal'],['sylvan_silversteel',5200,108,'metal'],['deepforge_bronze',8800,120,'metal'],['moonsteel',5700,135,'metal'],['adamantium',9300,170,'metal'],['ebony',8200,160,'metal'],['blackforge_iron',9800,186,'metal'],['abyssal_alloy',10300,215,'metal'],['leather',860,14,'fibre',.32],['chain',7850,83,'metal'],
 ['mixed',1000,10,'soil']
];
const aliases=Object.freeze(Object.fromEntries('iron steel silver sylvan_silversteel deepforge_bronze moonsteel adamantium ebony blackforge_iron abyssal_alloy leather chain chain'.split(' ').map((id,i)=>['MX-M'+String(i).padStart(2,'0'),id])));
export const materials=Object.freeze(Object.fromEntries(definitions.map(([id,density,hardness,family='stone',burn])=>{
 const [friction,restitution,fire,thermal,electrical,absorption,toughness,impact,salvage]=profiles[family];
 return [id,Object.freeze({id,family,density,hardness,friction,restitution,flammability:burn??fire,thermal,electrical,absorption,toughness,impact,salvage,footstep:family,texture:id,opacity:({glass:.3,air:0,ice:.65,water:.55})[id]??1,breakable:!['air','water','wardstone'].includes(id)})];
})));
export function resolve(id){
 if(typeof id!=='string')throw TypeError('Material ID required');
 const key=Object.hasOwn(aliases,id)?aliases[id]:id;
 if(!Object.hasOwn(materials,key))throw RangeError('Unknown material '+id);
 return materials[key];
}
export function measure(id,volume){
 const material=resolve(id);
 if(!Number.isFinite(volume)||volume<0||!Number.isFinite(volume*material.density))throw RangeError('Invalid volume');
 return {material,volume,massKg:material.density*volume,work:material.breakable?volume*material.hardness:null};
}
export function item(x,template,grams){
 if(!Number.isFinite(grams)||grams<0)throw RangeError('Invalid item weight');
 if(template.carriedMaterial)return {material:resolve(template.carriedMaterial),massKg:grams/1000,inferred:false};
 if(template.debrisMaterial)return {material:resolve(template.debrisMaterial),massKg:grams/1000,inferred:false};
 const name=(template.displayName||'').toLowerCase();
 const inferred=Object.keys(materials).find(k=>name.split(/[^a-z]+/).includes(k))||({book:'paper',clothing:'cloth'})[template.family]||'mixed';
 return {material:resolve(x.materialId??inferred),massKg:grams/1000,inferred:x.materialId==null};
}
