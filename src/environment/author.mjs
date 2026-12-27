import {Scenery,props} from './objects.mjs';
import {primitives} from './collision.mjs';
import {inside} from './structure.mjs';
import {measure,resolve} from './materials.mjs';
export const modes={barrel:'mesh',reed:'cross',shelf:'fixed',bench:'fixed',stand:'fixed',table:'composite',book:'horizontal',lantern:'animated',chest:'directional'};
const fail=m=>{throw Error(m)},integer=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h;
export const materials=r=>r.states.filter(b=>b.shape==='cube'&&b.solid&&resolve(b.material).breakable).map(b=>b.material);
export function validate(data,r){
 if(data?.format!=='maxxia-plan-1'||!Array.isArray(data.cells)||data.cells.length>392)fail('Expected a Maxxia plan with at most 392 cells.');
 const used=new Set(),allowed=materials(r);
 return data.cells.map(row=>{
  if(!Array.isArray(row))fail('Malformed row.');
  const [x,y,z,k,a,b,c,d]=row,key=[x,y,z].join();
  if(!integer(x,-3,3)||!integer(y,0,7)||!integer(z,-3,3)||used.has(key))fail('Duplicate or invalid cell '+key);
  used.add(key);
  if(k==='block'&&row.length===7&&allowed.includes(a)&&typeof b==='string'&&integer(c,0,255))r.compose(a,b,c);
  else if(k==='prop'&&row.length===8&&typeof a==='string'&&Object.hasOwn(modes,a)&&[b,c,d].every(Number.isFinite)&&Math.abs(b)<=.49&&Math.abs(c)<=.49&&Math.abs(d)<=360){}
  else fail('Unsupported brush at '+key);
  return [...row]
 })
}
export const encode=cells=>({format:'maxxia-plan-1',cells});
export class Draft{
 cells=[];past=[];future=[];
 edit(rows,r){
  const next=validate(encode(rows),r);
  this.past.push(this.cells);if(this.past.length>64)this.past.shift();
  this.cells=next;this.future=[];
 }
 step(redo=false){
  const [a,b]=redo?[this.future,this.past]:[this.past,this.future];
  if(a.length){b.push(this.cells);this.cells=a.pop()}
 }
}
export function sample(){
 const rows=[];
 for(const x of [-2,2])for(const z of [-2,2])for(let y=0;y<3;y++)rows.push([x,y,z,'block','limestone','pillar',0]);
 for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(Math.abs(x)===2||Math.abs(z)===2)rows.push([x,3,z,'block','planks','cube',0]);
 return [...rows,[0,0,1,'prop','bench',0,0,0],[-2,0,0,'prop','barrel',.2,0,0],[2,0,0,'prop','chest',-.2,0,0]];
}
const overlap=(a,b)=>a.lo.every((v,i)=>v<b.hi[i]-.001&&b.lo[i]<a.hi[i]-.001);
export function prepare(cells,anchor,e,scene,occupied){
 if(!cells.length)fail('Paint a cell first.');
 if(anchor.length!==3||!anchor.every(Number.isInteger))fail('Use whole coordinates.');
 const next=new Scenery(scene.seed,scene.save()),blocks=[],shapes=[],issues=[],bad=new Set();
 let mass=0,count=0;
 const at=p=>p.map((n,i)=>n+anchor[i]);
 for(const row of validate(encode(cells),e.registry)){
  const p=at(row.slice(0,3)),[x,y,z]=p,[,,,kind,a,b,c,d]=row;
  const problem=m=>{bad.add(row.slice(0,3).join());issues.push(p.join(', ')+' · '+m)};
  if(!inside(p)||y<5){problem('Outside build area');continue}
  if(kind==='block'){
   const state=e.registry.compose(a,b,c);
   if(e.structureRead(p).id||e.structureBlocked(p,state.id))problem('Occupied cell');
   mass+=measure(a,state.volume).massKg;
   blocks.push([...p,state.id]);continue
  }
  const o=next.spawn(a,x+.5+b,y,z+.5+c);
  const placed=next.transform(o.seq,o.position,[d,0,0],modes[a]);
  mass+=props[a].massKg;count++;
  for(const box of primitives({...placed,kind:'prop',id:String(o.seq)})){
   if(occupied(box.lo,box.hi)||shapes.some(q=>q.id!==o.seq&&overlap(q.box,box)))problem('Object overlap');
   shapes.push({box,id:o.seq,problem});
  }
 }
 const planned=new Set(blocks.map(b=>b.slice(0,3).join()));
 for(const {box:{lo,hi},problem} of shapes){
  for(let x=Math.floor(lo[0]+.001);x<hi[0]-.001;x++)
   for(let y=Math.floor(lo[1]+.001);y<hi[1]-.001;y++)
    for(let z=Math.floor(lo[2]+.001);z<hi[2]-.001;z++){
     const p=[x,y,z];
     if(!inside(p)||planned.has(p.join())||e.structureRead(p).solid)problem('Prop intersects architecture');
    }
 }
 return {next,blocks,count,mass,bad,issues:[...new Set(issues)]}
}
