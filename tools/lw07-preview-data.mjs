import fs from 'node:fs';import {bootVoxel} from '../src/engine/voxel.js?v=LW07';import {growthVertexShader,growthFragmentShader} from '../src/actors/growth-renderer.mjs?v=LW07';import {floraPart} from '../src/engine/imperial-vegetation.mjs?v=LW07';
const K=bootVoxel.terrainKernel;for(const [n,s] of Object.entries({baseVert:K.VX02_VERTEX_SHADER,baseFrag:K.VX02_FRAGMENT_SHADER,lightVert:K.LT01_VERTEX_SHADER,lightFrag:K.LT01_FRAGMENT_SHADER,growthVert:growthVertexShader,growthFrag:growthFragmentShader}))fs.writeFileSync('../lw07-'+n+'.glsl',s);
const base=K.makeTextures(),flora=K.wildTextureData();fs.writeFileSync('../lw07-base.rgba',base.data);fs.writeFileSync('../lw07-flora.rgba',flora.data);
import {WildsPlanner,TREE_GRID} from '../src/engine/imperial-wilds.mjs?v=LW07';
const P=new WildsPlanner(824719,{rich:true,landscapes:true,ocean:true});
const samples=JSON.parse(fs.readFileSync('../lw07-trees.json'));
const w=new K.VoxelWorld({generator:K.FLAT_GENERATOR,seed:824719,cacheLimit:96});
const rows=[];const pick=(name)=>samples.find(s=>s.species===name&&s.stage==='mature')??samples.find(s=>s.species===name);
for(const [name,X,Z] of [['maple',-8,0],['spruce',0,3],['jungle',8,0],['tallfungal',-9,14],['palm',2,14],['sky',11,14]]){const old=pick(name);if(!old)continue;const t=P.site(Math.floor(old.x/TREE_GRID),Math.floor(old.z/TREE_GRID))??old;for(const [x,y,z,id,root] of t.cells){if(root)continue;rows.push([x-t.x+X,y-t.y+10,z-t.z+Z,id])}}
for(let x=-13;x<=15;x+=2)for(let z=-3;z<=19;z+=3){const idx=((x*17+z*31)%5+5)%5,kind=['fern','grass','blossom','youngBush','mush'][idx],tex=['fern','grass','redflower','oak','redcap'][idx];rows.push([x,10,z,floraPart(kind,tex)])}
for(let i=0;i<rows.length;i+=1500)w.applyEdits(rows.slice(i,i+1500));
const keys=new Set(rows.map(r=>r.slice(0,3).map(v=>Math.floor(v/16)).join(',')));for(let x=-1;x<=0;x++)for(let z=-1;z<=1;z++)keys.add([x,0,z].join(','));
const out=[];for(const k of keys){const p=k.split(',').map(Number),m=K.meshChunk(w.getMeshHalo(...p));if(!m.opaque.vertices.length)continue;const name='lw07-mesh-'+out.length;fs.writeFileSync('../'+name+'.v',Buffer.from(m.opaque.vertices.buffer));fs.writeFileSync('../'+name+'.i',Buffer.from(m.opaque.indices.buffer));out.push({name,origin:p.map(v=>16*v),indices:m.opaque.indices.length})}
fs.writeFileSync('../lw07-preview-data.json',JSON.stringify({base:base.layers,flora:flora.layers,meshes:out}));console.log('preview mesh',out.length,rows.length);
