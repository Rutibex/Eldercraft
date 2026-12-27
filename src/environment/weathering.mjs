// MD04. A look is authored state. Physical condition is evaluated separately.
export const finishes=Object.freeze(['Natural','Matte','Oiled','Polished','Lacquer','Wet']);
export const layers=Object.freeze(['wear','cracks','dirt','moss','rust','char']);
export const presets=Object.freeze({
 'Newly waxed':{finish:2,wear:1},'Court lacquer':{finish:4},'Polished':{finish:3},
 'Dusty loft':{finish:1,dirt:2,wear:1},'Tavern':{finish:2,dirt:2,wear:3,cracks:1},
 'Cellar':{dirt:3,moss:2,rust:2},'Overgrown':{moss:4,wear:2,dirt:2,cracks:2},
 'Corroded':{rust:4,wear:2,dirt:1},'Fire scarred':{char:3,wear:1,cracks:3},
 'Flooded':{finish:5,dirt:2,moss:1},'Ruined':{wear:4,cracks:4,moss:2,rust:3,dirt:3}
});
Object.values(presets).forEach(Object.freeze);
export function validate(o){
 if(!o||typeof o!=='object'||Array.isArray(o))throw Error('Invalid finish');
 const result={};
 for(const [k,v] of Object.entries(o)){
  const limit=k==='seed'?15:k==='finish'?5:layers.includes(k)?4:-1;
  if(!Number.isInteger(v)||v<0||v>limit)throw Error('Invalid weather layer '+k);
  if(v||k==='seed')result[k]=v;
 }
 return Object.freeze(result);
}
export function restore(rows=[]){
 if(!Array.isArray(rows)||rows.length>65536)throw Error('Invalid surface conditions');
 const map=new Map();
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||!/^wo:prop:[a-f0-9]+:[a-z0-9]+$/.test(row[0])||map.has(row[0]))throw Error('Invalid condition identity');
  map.set(row[0],validate(row[1]));
 }
 return map;
}
export function furnish(scene,current,requests,{recipes,plan}){
 const out=new Map(current);
 let seq=scene.save().next;
 for(const q of requests){
  const style=q.weather??{};
  for(const [k,v] of Object.entries(style)){
   if(k!=='$root'&&!recipes[q.id].slots.some(s=>s.key===k))throw Error('Unknown weather socket');
   validate(v);
  }
  for(const row of plan(scene.seed,q,recipes).rows){
   const v=style[row.socket??'$root'];
   if(v)out.set('wo:prop:'+scene.seed.toString(16)+':'+seq.toString(36),validate(v));
   seq++;
  }
 }
 return out;
}
export function variant(id){
 let n=17;
 for(const c of id)n=Math.imul(n,31)+c.charCodeAt(0);
 return n&15;
}
// Pack two exact integer fields into unused high bits of the flat tint payload.
export function pack(id,look={},loss=0,fire=null,immersed=false){
 const finish=immersed||fire?.wet?5:look.finish||0;
 const wear=Math.max(look.wear||0,Math.ceil(loss*4));
 const cracks=Math.max(look.cracks||0,Math.max(0,Math.ceil((loss-.2)*5)));
 const char=Math.max(look.char||0,fire?Math.ceil(4*(fire.total-fire.left)/fire.total):0);
 const b=(look.dirt||0)+5*((look.moss||0)+5*((look.rust||0)+5*char));
 if(!finish&&!wear&&!cracks&&!b)return null;
 const a=1+finish+6*(wear+5*(cracks+5*(look.seed??variant(id))));
 return [2048*a,16384*b];
}
// 16 deterministic 32px masks. R = clustered coverage, G = grain,
// B = paired scratches and exposed lips, A = branching fracture lines.
export function masks(){
 const pixels=new Uint8Array(128*128*4);
 for(let k=0;k<16;k++){
  let seed=92821+k*423;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const index=(x,y)=>4*((k%4)*32+(x&31)+128*((k>>2)*32+(y&31)));
  for(const size of [8,4,2]){
   const field=Array.from({length:1024},random);
   for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const i=x-x%size,j=y-y%size,u=x%size/size,v=y%size/size;
    const line=t=>field[(t&31)*32+i]*(1-u)+field[(t&31)*32+((i+size)&31)]*u;
    const p=index(x,y);
    pixels[p]+=Math.floor((line(j)*(1-v)+line(j+size)*v)*(size===8?130:size===4?78:47));
    pixels[p+1]=random()*256;
   }
  }
  function mark(x,y,ch,value){
   const p=index(x,y)+ch;
   pixels[p]=Math.max(pixels[p],value);
  }
  for(let i=0;i<28;i++){
   const x=random()*32|0,y=random()*32|0,dy=random()-.5;
   const length=3+Math.floor(random()*10);
   for(let j=0;j<length;j++){
    const h=y+Math.round(j*dy);
    mark(x+j,h,2,120-i*3);mark(x+j,h+1,2,250-i*3);
   }
  }
  function fracture(x,y,len,dx,rank,fork){
   for(let j=0;j<len;j++){
    mark(x-1,y,3,rank);mark(x,y,3,rank+128);
    if(fork&&j===6)fracture(x,y,8,-dx,rank-12,false);
    x+=random()<.54?dx:random()<.75?0:-dx;
    y++;
   }
  }
  for(let i=0;i<4;i++)fracture(random()*32|0,random()*32|0,22-i*3,i%2?1:-1,120-28*i,true);
 }
 return pixels;
}
