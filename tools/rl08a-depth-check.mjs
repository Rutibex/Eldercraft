import assert from 'node:assert/strict';
import fs from 'node:fs';
import {LivingDepths} from '../src/engine/living-depths.mjs?v=RL08A';
import {ImperialWildsTerrain} from '../src/engine/imperial-wilds.mjs?v=RL08A';
import {bootVoxel} from '../src/engine/voxel.js';
import {LivingDepths as OldDepths} from '../../realms/src/engine/living-depths.mjs';
const K=bootVoxel.terrainKernel,g=JSON.parse(fs.readFileSync('../rl-full-graph.json')),seed=g.seed,I=K.ID,reg=K.registry,depth=new LivingDepths(seed),old=new OldDepths(seed);
const val=(x,i)=>typeof x==='number'?x:x[i],open=v=>v===0||v===21||v>=66000&&v<=66028||v===6800||v===6810||v>=66060&&v<=66085;
let ov=0,nv=0,samples=0,largestOld=0,largestNew=0;const tile={hi:20,v:new Float32Array(289).fill(160)};
for(let i=-6;i<=6;i+=2)for(let j=-13;j<=-2;j++)for(let k=-6;k<=6;k+=2){
 const a=old.apply(6,i,j,k,tile),b=depth.apply(6,i,j,k,tile);let co=0,cn=0;for(let q=0;q<4096;q++){co+=Number(open(val(a,q)));cn+=Number(open(val(b,q)))}ov+=co;nv+=cn;largestOld=Math.max(largestOld,co);largestNew=Math.max(largestNew,cn);samples++;
}
assert(nv<ov*.6);assert(nv>ov*.1);
console.log('Natural cave comparison', {samples,oldVoid:ov,newVoid:nv,ratio:nv/ov,largestOld,largestNew});
const world=new ImperialWildsTerrain(seed,{routes:g,rich:true,landscapes:true,ocean:true});
const authored={chunks:0,authoredCells:0,air:0,solids:0,modified:0,holes:0,supported:0,bad:[],naturallyOpen:0,rooms:0,fixtureCells:0};
const visited=new Set();
function check(cx,cy,cz){
 const key=[cx,cy,cz].join(',');if(visited.has(key))return;visited.add(key);
 const natural=world.wildChunk(cx,cy,cz,I,reg),mask=new Uint8Array(4096);
 const st=world.stampedChunk(cx,cy,cz,I,reg,natural,mask); const base=world.planner.buriedSites.build(st,cx,cy,cz,I,mask);
 if(!mask.some(Boolean))return;
 const a=depth.apply(base,cx,cy,cz,world.tile(cx,cz),world.planner.isHeritage(cx*16,cz*16),natural,mask);authored.chunks++;
 for(let i=0;i<4096;i++){
  if(!mask[i]){authored.naturallyOpen+=Number(open(val(a,i)));continue;}
  authored.authoredCells++;const before=val(base,i),after=val(a,i);
  if(before===0)authored.air++;else authored.solids++;
  if(K.state(before)?.utility){authored.fixtureCells++;assert.equal(after,before);}
  if(after!==before){authored.modified++;if(after===0&&before!==0){authored.holes++;const y=i>>8;if(y>0&&y<15&&!(mask[i-256]&&val(base,i-256)===0)&&!(mask[i+256]&&val(base,i+256)===0))authored.supported++;else authored.bad.push([key,i,before,after]);}else authored.bad.push([key,i,before,after]);}
 }
 const b=world.chunk(cx,cy,cz,I,reg); // true native pipeline; compare pre-marine/realm at depths
 if(cy< -4)for(let i=0;i<4096;i++)assert.equal(val(a,i),val(b,i),'native depth mismatch '+key+' '+i);
}
// Sample actual authored dungeon chunks at multiple sectors and all three decks.
for(const [sx,sz] of [[-4,-3],[3,4],[6,-6],[-7,8]]){
 const p=world.planner.underworld.get(sx,sz); authored.rooms+=p.sites.reduce((n,s)=>n+s.rooms.length,0);
 const keys=[...p.chunks.keys()].map(k=>k.split(',').map(Number)).filter(([x,y,z])=>y<=-5);
 for(const [x,y,z] of keys.filter((k,i)=>i%5===0))check(x,y,z);
 console.log('sector',sx,sz,'chunks checked',authored.chunks,'breaches',authored.holes)
}
// Check actual dynamic buried sites. Select a few authored descriptors via planner.
for(const [x,z] of [[384,512],[-512,-384],[896,-768]])for(const d of world.planner.buriedSites.candidates([x-65,-248,z-65,x+65,-5,z+65]).slice(0,3)){
 const p=world.planner.buriedSites.get(d.t,d.i,d.j,d.k);const b=p.box;for(let cx=Math.floor(b[0]/16);cx<Math.ceil(b[3]/16);cx++)for(let cy=Math.floor(b[1]/16);cy<Math.ceil(b[4]/16);cy++)for(let cz=Math.floor(b[2]/16);cz<Math.ceil(b[5]/16);cz++)if((cx+cy+cz)%3===0)check(cx,cy,cz);
}
console.log('Authored geometry',authored);
assert(authored.authoredCells>100000);assert.equal(authored.bad.length,0);assert(authored.holes>0,'want occasional real wall breaches');assert(authored.modified/authored.solids<.01);assert(authored.fixtureCells>50);
fs.writeFileSync('../rl08a-depth-results.json',JSON.stringify({samples,oldVoid:ov,newVoid:nv,ratio:nv/ov,largestOld,largestNew,authored},null,2))
