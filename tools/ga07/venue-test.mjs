import assert from 'node:assert/strict';import fs from 'node:fs';import {venueDesign,REGION_CLUB,clubFor} from '../../src/engine/amusements.mjs';import {POIStamp,bakePOISite} from '../../src/engine/poi-system.mjs';
const all=new Set(JSON.parse(fs.readFileSync(new URL('../../data/MI01CatalogueInput.json',import.meta.url))).templates.map(t=>t.id));
const IDs={air:0,grass:1,granite:6,limestone:7,sandstone:8,brick:10,masonry:11,plaster:12,timber:13,flagstone:15,tile:16,slate:19,glass:20,wardstone:23,masonry_slab_0:99};
let tests=0,water=0;for(const province of Object.keys(REGION_CLUB))for(const span of [2,3]){const n={province,id:'test.'+province,name:'Test'},d=venueDesign(n,span),[w,h,z]=d.size,origin=[0,12,0];assert(d.blocks.every(([x,y,k,a,b,c,m])=>x>=0&&y>=-4&&k>=0&&x+a<=w&&y+b<=h&&k+c<=z&&a>0&&b>0&&c>0&&(Number.isInteger(m)||Object.hasOwn(IDs,m))));assert(d.story.props.every(q=>all.has(q.item)));
 const r=bakePOISite(1,{id:province+'.guild.'+clubFor(n).id,origin,entry:[d.entry[0],13,-2],box:[-1,7,-3,w+1,36,z+1],design:d,category:'guild-'+clubFor(n).id,urbanHall:true,layer:'surface',adVersion:1});
 const stamp=new POIStamp({sites:[r]}),chunks=new Map(),read=(x,y,z)=>{const c=[Math.floor(x/16),Math.floor(y/16),Math.floor(z/16)],k=c.join();if(!chunks.has(k))chunks.set(k,stamp.build(0,...c,IDs));const out=chunks.get(k);return typeof out==='number'?out:out[(x&15)+16*(z&15)+256*(y&15)]};
 // Walkable entrances and both staffed stations, excluding physical furniture
 // marker blocks (a path can step around tables).
 const start=[d.entry[0],0],queue=[start],seen=new Set(),solid=id=>id!==0&&id<1000;
 while(queue.length){const [x,k]=queue.shift(),key=x+','+k;if(seen.has(key)||x<0||x>=w||k<0||k>=z||solid(read(x,13,k))||solid(read(x,14,k))||!solid(read(x,12,k)))continue;seen.add(key);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])queue.push([x+dx,k+dz])}
 assert(r.npcs.every(q=>seen.has(q.p[0]+','+q.p[2])),province+' inaccessible host');
 if(clubFor(n).style==='water'){for(let x=5;x<w-5;x++)for(let k=13;k<z-5;k++)if(read(x,12,k)===6800&&read(x,11,k)===6800)water++;assert(water>0)}
 tests++}
console.log({venueDesigns:tests,waterColumns:water,valid:true})
