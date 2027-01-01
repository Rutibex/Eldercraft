import fs from 'node:fs';import {bootVoxel} from '../src/engine/voxel.js?v=RL08B';import {compiledEstate,RealmStamp} from '../src/engine/realm-world.mjs?v=RL08B';import {RealmStamp as OldStamp} from '../../held_fix/src/engine/realm-world.mjs';
const g=JSON.parse(fs.readFileSync('../rl-full-graph.json')),K=bootVoxel.terrainKernel,site=g.realms.sites.find(s=>s.province==='aether'&&s.scale==='household'),c=compiledEstate(site),m=c.g.ms.find(q=>q.id==='wing2'),C=c.C,[ox,oy,oz]=site.origin;
const x0=ox+m.x*C,z0=oz+m.z*C,X=x0+m.w*C,Z=z0+m.d*C,Y=oy+4*m.levels+13,cam=[-1,.54,-1],out=[];
for(const [label,Class] of [['RL08A',OldStamp],['RL08B',RealmStamp]]){
 const S=new Class({sites:[site]},{vertex:()=>oy}),chunks=new Map(),read=(x,y,z)=>{if(x<x0||x>=X||z<z0||z>=Z||y<oy||y>=Y)return 0;const a=[x,y,z].map(v=>Math.floor(v/16)),k=a.join(',');let b=chunks.get(k);if(b===undefined){b=S.build(0,...a,K.ID);chunks.set(k,b)}return typeof b==='number'?b:b[x-a[0]*16+16*(z-a[2]*16)+256*(y-a[1]*16)]},faces=[];
 for(let x=x0;x<X;x++)for(let z=z0;z<Z;z++)for(let y=oy;y<Y;y++){
  const id=read(x,y,z);if(!id)continue;const st=K.state(id);if(!st.solid||st.utility)continue;
  for(const part of K.shapeOf(id).parts)for(const f of part.faces){
   const n=f.normal;if(n.reduce((a,v,i)=>a+v*cam[i],0)<=.0001)continue;
   if(f.points.every(p=>p.some((v,i)=>n[i]===1&&v===1||n[i]===-1&&v===0))&&K.state(read(x+Math.round(n[0]),y+Math.round(n[1]),z+Math.round(n[2]))).opaque)continue;
   const pts=f.points.map(p=>[p[0]+x-x0,p[1]+y-oy,p[2]+z-z0]),color=st.adMaterials?.[f.adRole]?.color??st.color??'#cccccc',depth=pts.reduce((a,p)=>a+p[0]*cam[0]+p[1]*cam[1]+p[2]*cam[2],0)/pts.length;
   faces.push({pts,color,depth,normal:n});
  }
 }
 faces.sort((a,b)=>a.depth-b.depth);out.push({label,faces});
}
fs.writeFileSync('../rl08b-facade-preview.json',JSON.stringify(out));console.log(out.map(x=>[x.label,x.faces.length]));
