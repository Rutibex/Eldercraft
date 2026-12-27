// Local dungeon coordinates: east u, north v; world x=X+u, z=Z-v.
// A seeded spanning tree plus one bypass joins the nine lower halls.
export const floorY=-6;
const specs=[
 ['The Amber Warrens',2110,1350,711,'sandstone','brick',49,'The Wax Mother',43,85,'amber'],
 ['The Salt Archive',1960,1110,819,'limestone','slate',139,'The Last Curator',115,121,'ivory'],
 ['The Cinder Foundry',2410,1110,932,'masonry','tile',163,'The Furnace King',157,235,'crimson']
];
function plan([name,X,Z,seed,wall,trim,boss,title,minor,guard,color],id){
 const rand=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)%n;
 const rooms=Array.from({length:9},(_,i)=>({i,u:(i%3-1)*16,v:41+16*Math.floor(i/3),w:4+rand(3),d:4+rand(2)}));
 rooms.push({i:9,u:0,v:92,w:8,d:7});
 const edges=[],used=new Set([1]),adj=[];
 for(let i=0;i<9;i++){if(i%3!==2)adj.push([i,i+1]);if(i<6)adj.push([i,i+3])}
 while(used.size<9){
  const choices=adj.filter(([a,b])=>used.has(a)!==used.has(b)),e=choices[rand(choices.length)];
  edges.push(e);used.add(e[0]);used.add(e[1]);
 }
 const extra=adj.filter(e=>!edges.includes(e));edges.push(extra[rand(extra.length)],[7,9]);
 const pool=[0,2,3,5,6,8],pick=()=>pool.splice(rand(pool.length),1)[0];
 const clues=[pick(),pick(),pick()],treasure=pick();
 const stations=clues.map((i,j)=>({...rooms[i],kind:'clue',j}));
 stations.push({...rooms[treasure],kind:'cache'},{...rooms[7],kind:'lock'},{...rooms[9],kind:'vault'},{...rooms[1],kind:'guide'});
 for(const p of stations){p.u+=p.kind==='vault'?5:2;p.v+=2}
 const traps=edges.slice(0,9).filter(([a,b])=>!([a,b].includes(1)&&id===0)).slice(0,4+id).map(([a,b],j)=>{
  const r=rooms[a],s=rooms[b];return {j,u:(r.u+s.u)/2,v:(r.v+s.v)/2,axis:r.u===s.u?'v':'u',type:(id+j)%3}
 });
 const spawns=[...pool,4,...clues.slice(0,id+1)].map((i,j)=>({i,n:j%2?guard:minor,u:rooms[i].u-2,v:rooms[i].v+1}));
 spawns.push({i:9,n:boss,u:0,v:94,boss:true});
 const gate=[];for(let u=-1;u<=1;u++)for(let y=-6;y<=-3;y++)gate.push([X+u,y,Z-82,0]);
 return {id,name,X,Z,wall,trim,boss,title,color,rooms,edges,stations,traps,spawns,gate};
}
export const plans=specs.map(plan);
export const entrance=(x,z)=>plans.find(b=>Math.abs(x-b.X)<7&&Math.abs(z-b.Z)<9);
export const at=(x,z,y)=>plans.find(b=>Math.abs(x-b.X-.5)<24&&z<=b.Z+3&&z>=b.Z-101&&(y<1||Math.abs(x-b.X-.5)<3&&z>b.Z-33&&y<=10.1));
export function grade(x,z,h){
 for(const b of plans){
  const r=Math.max(Math.abs(x-b.X),Math.abs(z-b.Z));
  if(r<19)return Math.round((10+(h-10)*Math.max(0,r-7)/12)*4)/4;
 }
 return h;
}
let byChunk;
function compile(reg){
 const chunks=new Map(),ids=new Map();
 for(const b of plans){
  const {X,Z,wall,trim}=b;
  function put(u,y,v,m,g='cube',r=0){
   const x=X+u,z=Z-v,key=[x>>4,y>>4,z>>4].join(',');
   if(!chunks.has(key))chunks.set(key,new Map());
   const k=m+':'+g+r;
   if(!ids.has(k))ids.set(k,m==='air'?0:reg.compose(m,g,r).id);
   chunks.get(key).set((x&15)+16*((z&15)+16*(y&15)),ids.get(k));
  }
  const open=new Map();
  function carve(u,v,h=4){const k=u+','+v;if(!open.has(k)||open.get(k).h<h)open.set(k,{u,v,h})}
  for(const r of b.rooms)for(let u=-r.w;u<=r.w;u++)for(let v=-r.d;v<=r.d;v++){
   if(b.id===0&&Math.abs(u)+Math.abs(v)>r.w+r.d-2)continue;
   carve(r.u+u,r.v+v,r.i===9?7:5)
  }
  for(const [a,c] of b.edges){
   const p=b.rooms[a],q=b.rooms[c];
   for(let u=p.u;u<=q.u;u++)for(let v=p.v;v<=q.v;v++)for(let j=-1;j<=1;j++)carve(u+(q.u===p.u?j:0),v+(q.v===p.v?j:0))
  }
  for(let v=33;v<=41;v++)for(let u=-1;u<=1;u++)carve(u,v);
  for(const {u,v,h} of open.values()){
   put(u,-7,v,(u+v)%4===0?trim:'flagstone');
   for(let y=-6;y<h-6;y++)put(u,y,v,'air');
   put(u,h-6,v,wall);
   for(const [x,z] of [[0,1],[0,-1],[1,0],[-1,0]])if(!open.has((u+x)+','+(v+z)))
    for(let y=-6;y<h-6;y++)put(u+x,y,v+z,y===-3?trim:wall);
  }
  for(const r of b.rooms){
   for(const x of [-1,1])for(const z of [-1,1]){
    const u=r.u+x*(r.w-1),v=r.v+z*(r.d-1),top=r.i===9?0:-2;
    for(let y=-6;y<=top;y++)put(u,y,v,y===top?trim:wall,y===-6?'round_base':b.id===2?'post':'pillar');
   }
   for(let u=-1;u<=1;u++)put(r.u+u,-3,r.v-r.d,trim,u?'great_arch_shoulder':'great_arch_crown',u>0?2:0);
  }
  // Keep the centre line and all door approaches clear.
  for(const r of b.rooms){
   for(let side of [-1,1])for(let k=-2;k<=2;k++){
    const u=r.u+side*r.w,v=r.v+k;
    if(Math.abs(k)<2)continue;
    if(b.id===0){
     put(u,-6,v,'sandstone','cylinder');put(u,-5,v,'brick','capital');
     put(u,-4,v,'sandstone','drum');
    }else if(b.id===1){
     for(let j=0;j<3;j++)put(u,-6+j,v,'planks','quarter_slab');
     put(u,-3,v,'limestone','cornice',side===1?0:2);
    }else{
     for(let j=0;j<3;j++)put(u,-6+j,v,'ore_rock','slim_pillar');
     put(u,-3,v,'brick','chimney_pot');
    }
   }
   if(b.id===2)for(let v=-r.d;v<=r.d;v+=3)for(let u=-r.w;u<=r.w;u++)put(r.u+u,-2,r.v+v,'timber','beam',4);
  }
  for(const p of b.stations){
   put(p.u,-6,p.v,p.kind==='cache'?'timber':trim,'round_base');
   put(p.u,-5,p.v,p.kind==='lock'?'wardstone':p.kind==='vault'?'ore_rock':'limestone',p.kind==='cache'?'quarter_slab':'finial');
  }
  for(const t of b.traps)put(t.u,-7,t.v,['tile','ice','ore_rock'][t.type]);
  for(const [x,y,z] of b.gate)put(x-X,y,Z-z,'wardstone');
  // A three-metre-wide cut descends sixteen metres in 32 shallow steps.
  for(let v=1;v<=32;v++){
   const h=10-Math.ceil(v/2);
   for(let u=-2;u<=2;u++){
    if(Math.abs(u)===2){for(let y=h-1;y<h+5;y++)put(u,y,v,wall);continue}
    put(u,h-1,v,wall);put(u,h,v,trim,v%2?'shallow_stair_high':'shallow_stair_low',1);
    for(let y=h+1;y<=(v>=10?h+4:10);y++)put(u,y,v,'air');
    if(v>=10)put(u,h+5,v,wall);
   }
  }
  for(let u=-4;u<=4;u++)for(let v=-3;v<=0;v++)put(u,9,v,'flagstone');
  for(let u=-3;u<=3;u++){
   if(Math.abs(u)>=2)for(let y=10;y<=15;y++)put(u,y,0,wall,Math.abs(u)===3?'pillar':'cube');
   else put(u,13,0,trim,u?'great_arch_shoulder':'great_arch_crown',u>0?2:0);
   put(u,14,0,trim);put(u,15,0,wall);
   if(u%2===0)put(u,16,0,trim,'finial');
  }
 }
 return chunks;
}
export function overlay(a,cx,cy,cz,reg){
 if(cy< -1||cy>1||!plans.some(b=>Math.abs(cx*16+8-b.X)<34&&cz*16<=b.Z+5&&cz*16+15>=b.Z-102))return a;
 byChunk??=compile(reg);
 const edits=byChunk.get([cx,cy,cz].join());if(!edits)return a;
 if(typeof a==='number')a=new Uint16Array(4096).fill(a);
 for(const [i,id] of edits)a[i]=id;
 return a;
}
