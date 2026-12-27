// Permanent shape codes and offsets. The first 57 state IDs predate this registry.
// Volume is measured in cubic metres for a one-metre cell.
// Box axes follow the world grid. A beam's low bit selects X or Z.
function beam(width,height){
 return ({box},r)=>{
  const y=[0,(1-height)/2,1-height][r>>1];
  return [box(0,y,1,y+height,(1-width)/2,(1+width)/2,r%2)];
 };
}
import {geology} from './geology.mjs';
import {details} from './details.mjs';
import {arches} from './arches.mjs';
import {rounds} from './rounds.mjs';
import {grades} from './grades.mjs';
const definitions=[
 ['empty',0,1,0,()=>[]],
 ['cube',1,1,1,({cube})=>[cube]],
 ['slab',2,2,.5,({box},r)=>[box(0,r*.5,1,.5+r*.5)]],
 ['ramp',3,4,.5,({prism},r)=>[prism([[0,0],[1,0],[1,1]],0,1,r)]],
 ['stair',4,4,.75,({box},r)=>[box(0,0,1,.5,0,1,r),box(.5,.5,1,1,0,1,r)]],
 ['thin_wall',5,4,.2,({box},r)=>[box(0,0,.2,1,0,1,r)]],
 ['post',6,1,.25,({box})=>[box(.25,0,.75,1,.25,.75)]],
 ['quarter_slab',7,4,.25,({box},r)=>[box(0,r/4,1,(r+1)/4)]],
 ['thick_slab',8,2,.75,({box},r)=>[box(0,r/4,1,r/4+.75)]],
 ['beam',9,6,.15,beam(.5,.3)],
 ['joist',10,6,.05,beam(.25,.2)],
 ['slim_post',11,1,.1,({box})=>{const h=Math.sqrt(.1)/2;return [box(.5-h,0,.5+h,1,.5-h,.5+h)]}],
 ['corner_post',12,4,.25,({box},r)=>[box(0,0,.5,1,0,.5,r)]],
 ['panel',13,6,.1,({box},r)=>[r<4?box(0,0,.1,1,0,1,r):box(.45,0,.55,1,0,1,r-4)]],
 ['plate',14,3,.1,({box},r)=>[box(0,.45*r,1,.45*r+.1)]],
 ...grades,...rounds,...arches,...details,...geology
];
export const geometry=Object.freeze(Object.fromEntries(definitions.map(([name,code,count,volume,build])=>
 [name,Object.freeze({name,code,count,volume,build})])));
export function bindGeometry(base,extra=[]){
 const states=[],lookup=new Map();
 function add(b,g,r){
  const id=states.length,key=b.name+':'+g.name+':'+r;
  if(lookup.has(key))throw Error('Duplicate geometry binding');
  const name=id===b.id?b.name:b.name+'_'+g.name+'_'+r;
  const row=Object.freeze({...b,id,name,baseId:b.id,geometryId:g.code,shape:g.name,orientation:r,volume:g.volume,work:b.resistance*g.volume});
  states.push(row);lookup.set(key,row);
 }
 function append(b,g){for(let r=0;r<g.count;r++)add(b,g,r)}
 for(const b of base)append(b,b.id?geometry.cube:geometry.empty);
 for(const i of [11,14])for(const name of ['slab','ramp','stair','thin_wall'])append(base[i],geometry[name]);
 append(base[20],geometry.thin_wall);
 // Append new families after these ranges to preserve serialized IDs.
 for(const name of ['slab','ramp','stair','thin_wall','post','quarter_slab','thick_slab','beam','joist','slim_post','corner_post','panel','plate',...grades.map(g=>g[0]),...rounds.map(g=>g[0]),...arches.map(g=>g[0]),...details.map(g=>g[0]),...geology.map(g=>g[0])])
  for(const b of base.slice(0,25))if(b.solid&&!lookup.has(b.name+':'+name+':0'))append(b,geometry[name]);
 for(const g of extra)for(const b of base)if(b.solid)append(b,g);
 function compose(material,shape,orientation=0){
  const row=lookup.get(material+':'+shape+':'+orientation);
  if(!row||row.material!==material||row.shape!==shape||row.orientation!==orientation)throw RangeError('Invalid material, geometry or orientation');
  return row;
 }
 return Object.freeze({states:Object.freeze(states),geometry:Object.freeze({...geometry,...Object.fromEntries(extra.map(g=>[g.name,g]))}),compose});
}
