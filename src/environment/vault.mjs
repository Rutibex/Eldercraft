export function solve(masks,d){
 const queue=[[d,[]]], seen=new Set([d]);
 for(const [x,p] of queue){
  if(!x)return p;
  masks.forEach((m,i)=>{if(!seen.has(x^m)){seen.add(x^m);queue.push([x^m,[...p,i]])}})
 }
}
export function generate(seed,level){
 if(!Number.isInteger(seed)||seed<1||seed>999999||![1,2,3].includes(level))throw Error('Choose a whole seed from 1 to 999999.');
 let x=seed;
 const pick=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x*n/4294967296)};
 for(let j=0;j<10;j++)pick(1);
 function mix(a){for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const order=mix(['Chalice','Lanterns','Footfalls']),layout=mix([0,1,2]),path=mix([0,1,2]);
 for(let i=1;i<level;i++)path.push((path.at(-1)+1+pick(2))%3);
 const masks=mix([1,2,4]);
 // Invertible column additions keep all eight light patterns reachable.
 for(let k=0;k<10;k++){const i=pick(3);masks[i]^=masks[(i+1+pick(2))%3]}
 const target=1+pick(7),initial=mix(masks.slice()).slice(0,level).reduce((a,b)=>a^b,target);
 return {order,layout,path,masks,target,initial,well:mix([0,1,2]).slice(0,level),limit:3+pick(10),z:1225+pick(3)*.35}
}
const spells=['Ember','Rime','Raincall'],riddles=['Cold iron begs for a forge','Still water longs to harden','Parched roots await the clouds'];
const nums=a=>a.map(i=>i+1).join(' → '),pattern=x=>[1,2,3].filter(i=>x&(1<<(i-1))).join('+')||'none';
export class Vault{
 constructor({seed,level,stage=0,index=0,pressed=0,errors=0,hints=0,lights}){
  this.plan=generate(seed,level);
  if(lights===undefined)lights=this.plan.initial;
  Object.assign(this,{seed,level,stage,index,pressed,errors,hints,lights});
  if(![stage,index,pressed,errors,hints,lights].every(n=>Number.isSafeInteger(n)&&n>=0)||stage>3||pressed>7||lights>7||index>=(this.active==='Footfalls'?this.plan.path.length:this.active==='Chalice'?level:1))throw Error('Invalid vault progress');
 }
 save(){const {seed,level,stage,index,pressed,errors,hints,lights}=this;return {seed,level,stage,index,pressed,errors,hints,lights}}
 get active(){return this.plan.order[this.stage]}
 get open(){return this.stage===3}
 describe(hint=false){
  const p=this.plan;
  switch(this.active){
   case 'Footfalls':return 'Plates ≥ '+p.limit+' kg · '+nums(hint?[p.path[this.index]]:p.path)+' · '+this.index+'/'+p.path.length;
   case 'Lanterns':return hint?'Press '+nums(solve(p.masks,this.lights^p.target)):'Light '+pattern(p.target)+' · Now '+pattern(this.lights)+' · '+p.masks.map((m,i)=>(i+1)+' flips '+pattern(m)).join(', ');
   case 'Chalice':return hint?spells[p.well[this.index]]:riddles[p.well[this.index]]+' · '+this.index+'/'+this.level;
   default:return 'The vault is open';
  }
 }
 input(kind,i){
  if(kind!==this.active||![0,1,2].includes(i))return 'Follow the active seal';
  const p=this.plan;
  if(kind==='Lanterns'){
   this.lights^=p.masks[i];if(this.lights!==p.target)return this.describe();
  }else{
   const seq=kind==='Footfalls'?p.path:p.well;
   if(seq[this.index]!==i){this.errors++;this.index=0;return 'Wrong order · sequence restarted'}
   if(++this.index<seq.length)return 'The rune answers';
  }
  this.index=0;this.stage++;return this.open?'The vault opens':'Seal broken · '+this.active;
 }
 sample(bodies,loads,player){
  const sums=[0,0,0],p=this.plan;
  function add([x,y,z],rx,rz,m){
   if(!m||Math.abs(y-5)>.025)return;
   const share=(d,r)=>Math.max(0,Math.min(d+r,.94)-Math.max(d-r,-.94))/(2*r);
   sums.forEach((_,i)=>sums[i]+=m*share(z-p.z,rz)*share(x-(1221.95+i*2.55),rx))
  }
  if(player?.grounded)add(player.feet,.23,.23,player.kg);
  for(const b of bodies)if(b.state!=='held')add([b.p[0],b.p[1]+b.low,b.p[2]],Math.max(.01,b.radius[0]),Math.max(.01,b.radius[1]),loads.get(b.id)?.groundKg);
  const mask=sums.reduce((m,v,i)=>v>=p.limit?m|1<<i:m,0),fresh=mask&~this.pressed;
  if(mask===this.pressed)return false;
  this.pressed=mask;
  if(this.active==='Footfalls')for(let i=0;i<3;i++)if(fresh&1<<i)this.message=this.input('Footfalls',p.layout[i]);
  return true
 }
 *records(base){
  const tile=(i,on)=>'meSeal'+(i+1)+(on?'On':'Off');
  for(const [i,n] of this.plan.layout.entries()){
   yield {...base,source:'vaultPad'+i,name:'Footfall '+(n+1),template:'pad',position:[1221.95+i*2.55,5,this.plan.z],size:[1.88,1.88],mode:'horizontal',sprite:tile(n,this.pressed&1<<i)};
   yield {...base,source:'vaultKey'+i,name:'Lantern '+(i+1),template:'control',position:[1227.8+i*1.15,5,1228.85],size:[.88,1.55],mode:'fixed',sprite:tile(i,this.lights&1<<i),actions:['use']};
  }
  yield {...base,source:'vaultCup',name:'Chalice',template:'control',position:[1220,5,1228.85],size:[.88,1.55],mode:'fixed',sprite:'meChalice',actions:['use']};
  yield {...base,source:'vaultGate',name:'Keeper’s gate',template:'gate',position:[1224.5,5,1229.5],size:[5.2,3.2],mode:'fixed',open:this.open,sprite:this.open?'meRaised':'meShut'}
 }
}
