import {resolve} from './materials.mjs';
import {inside} from './structure.mjs';
import {cell,key} from './fire.mjs';
export function profile(block){
 if(!block?.solid||block.corners||!block.volume)return null;
 const m=resolve(block.material);
 if(!m.breakable||['water','ice','soil','air'].includes(m.family))return null;
 const kind=m.family==='wood'?'wood':m.family==='glass'?'glass':m.family==='fibre'?'straw':['brick','tile','shingles'].includes(m.id)?'brick':'stone';
 const max=Math.max(5,Math.ceil((4+m.hardness*(.8+m.toughness))*Math.sqrt(block.volume)));
 return {kind,max,part:'MX-ME45-'+kind,pieces:block.volume>=.5?3:1};
}
export class Masonry{
 rows=new Map();
 constructor(data){
  if(data===undefined)return;
  if(data?.version!==1||!Array.isArray(data.rows)||data.rows.length>256)throw Error('Invalid architectural damage');
  for(const a of data.rows){
   if(!Array.isArray(a)||a.length!==5)throw Error('Invalid damaged cell');
   const [id,tag,wear,max,face]=a,p=cell(id);
   if(!p||!inside(p)||p[1]<5||this.rows.has(id)||!Number.isSafeInteger(tag)||tag<1||tag>65535||
    !Number.isInteger(max)||max<5||max>500||!Number.isInteger(wear)||wear<=0||wear>=max||!Number.isInteger(face)||face<0||face>5)throw Error('Invalid fracture');
   this.rows.set(id,{id,tag,wear,max,face});
  }
 }
 save(){return {version:1,rows:[...this.rows.values()].map(r=>[r.id,r.tag,r.wear,r.max,r.face])}}
 get(p,b){
  const id=key(p),r=this.rows.get(id);
  if(r&&(r.tag!==b.id||r.max!==profile(b)?.max)){this.rows.delete(id);return}
  return r;
 }
 strike(p,b,n,face){
  const a=profile(b);
  if(!inside(p)||p[1]<5||!a||!Number.isInteger(n)||n<=0)throw Error('Choose a construction block.');
  const id=key(p),last=this.get(p,b),wear=(last?.wear||0)+n;
  if(wear>=a.max)return 0;
  if(!last&&this.rows.size>=256)throw Error('Repair or finish another damaged block first.');
  this.rows.set(id,{id,tag:b.id,wear,max:a.max,face});
  return a.max-wear;
 }
 move(from,to,tag){
  const r=this.rows.get(from);this.rows.delete(from);this.rows.delete(to);
  if(r?.tag===tag){r.id=to;this.rows.set(to,r)}
 }
}
// Gameplay scale. Only fast impacts delivered by the motion solver qualify.
export function impact(kg,speed){
 return Number.isFinite(kg)&&kg>0&&Number.isFinite(speed)&&speed>5?
  Math.min(80,Math.floor(kg*(speed*speed-25)/18)):0;
}
