import {resolve} from './materials.mjs';
export const key=p=>'v:'+p.join(',');
export function cell(id){
 if(typeof id!=='string'||!/^v:\d{4},-?\d{1,2},\d{4}$/.test(id))return null;
 const p=id.slice(2).split(',').map(Number);
 return key(p)===id&&Math.max(Math.abs(p[0]-1200),Math.abs(p[2]-1200))<=32&&p[1]>=-5&&p[1]<=32?p:null;
}
export const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
export function fuel(material,size=1){
 const m=resolve(material);
 if(!m.flammability)return null;
 return {threshold:Math.ceil(15-10*m.flammability),duration:Math.round((m.family==='wood'?86:42)*Math.max(.45,Math.min(1.5,size))),wet:Math.round(30+36*m.absorption)};
}
export const stage=r=>r.wet?'wet':r.lit?r.left<=6?'embers':'burning':r.heat?'warming':'charred';
const cap=128;
export class Fire{
 rows=new Map();clock=0;
 constructor(data){
  if(data===undefined)return;
  if(data?.version!==1||!Array.isArray(data.rows)||data.rows.length>cap)throw Error('Invalid combustion data');
  for(const row of data.rows){
   if(!Array.isArray(row)||row.length!==8)throw Error('Invalid combustion record');
   const [id,tag,material,total,left,lit,heat,wet]=row;
   if(typeof id!=='string'||(!cell(id)&&!/^wo:(prop|item):[a-zA-Z0-9:_-]{1,120}$/.test(id))||this.rows.has(id)||
    typeof tag!=='string'||tag.length>150||!fuel(material)||![total,left,heat,wet].every(Number.isSafeInteger)||total<1||total>129||left<1||left>total||
    typeof lit!=='boolean'||heat<0||heat>15||wet<0||wet>66||wet&&(lit||heat)||lit&&heat)throw Error('Invalid combustion state');
   this.rows.set(id,{id,tag,material,total,left,lit,heat,wet});
  }
 }
 save(){return {version:1,rows:[...this.rows.values()].map(r=>[r.id,r.tag,r.material,r.total,r.left,r.lit,r.heat,r.wet])}}
 track(t){
  if(!t)return;
  const f=fuel(t.material,t.size);if(!f)return;
  const old=this.rows.get(t.id);
  if(old?.tag===t.tag)return old;
  if(this.rows.size>=cap){
   const stale=[...this.rows.values()].find(r=>!r.lit&&!r.wet&&!r.heat);
   if(!stale)return;
   this.rows.delete(stale.id);
  }
  const r={id:t.id,tag:t.tag,material:t.material,total:f.duration,left:f.duration,lit:false,heat:0,wet:0};
  this.rows.set(t.id,r);return r;
 }
 light(t){
  if(!t||!fuel(t.material,t.size))throw Error('Choose combustible scenery, wood, thatch or grass.');
  if(t.water)throw Error('Submerged fuel cannot catch fire.');
  const r=this.track(t);if(!r)throw Error('Fire limit reached.');
  if(t.water||r.wet)throw Error('Too wet to catch fire.');
  r.lit=true;r.heat=0;
 }
 soak(t){
  const r=this.track(t);if(!r)return false;
  r.lit=false;r.heat=0;r.wet=fuel(t.material).wet;return true;
 }
 advance(dt,io){
  if(!this.rows.size)return;
  this.clock+=Math.min(.5,Math.max(0,dt));
  while(this.clock>=.2-1e-8){this.clock-=.2;this.step(io)}
 }
 step(io){
  const heating=new Map(),active=[],spent=[];
  for(const [id,r] of this.rows){
   const t=io.get(id);
   if(!t||t.tag!==r.tag||t.material!==r.material){this.rows.delete(id);continue}
   if(t.water){this.soak(t);continue}
   if(r.wet){r.wet--;if(!r.wet&&r.left===r.total)this.rows.delete(id);continue}
   if(!r.lit)continue;
   if(--r.left<=0){spent.push(t);this.rows.delete(id);continue}
   if(r.left>6)active.push(t);
  }
  for(const t of active)for(const n of io.near(t)){
   if(!n||n.id===t.id||n.water||n.material==='grass'&&cell(n.id)||!fuel(n.material,n.size))continue;
   const r=this.track(n);
   if(r&&!r.wet&&!r.lit)heating.set(n.id,(heating.get(n.id)||0)+1);
  }
  for(const [id,r] of this.rows){
   if(r.wet||r.lit)continue;
   r.heat=Math.max(0,r.heat+(heating.get(id)||-1));
   if(r.heat>=fuel(r.material).threshold){r.lit=true;r.heat=0}
   if(!r.lit&&!r.heat&&r.left===r.total)this.rows.delete(id);
  }
  io.effects(active,spent);
 }
}
export const bed=[13,14,17,14,13,7,17].map((id,i)=>[1171+i,5,1185,id]);
export function range(){
 const rows=bed.map(p=>p.slice());
 for(let x=1170;x<=1178;x++)for(let z=1184;z<=1186;z++)rows.push([x,4,z,15]);
 return rows;
}
