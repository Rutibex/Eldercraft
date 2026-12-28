// Rebuild the default world using the same browser-authoritative modules.
// Run with a recent Node.js: node tools/verify-artisan.mjs
import fs from 'node:fs';import zlib from 'node:zlib';import assert from 'node:assert/strict';
import {bootVoxel} from '../src/engine/voxel.js?v=AD07';
import {AD_FORMS,adId,adRecord} from '../src/engine/architecture-detail.mjs?v=AD07';
import {compileArchitecture} from '../src/engine/architect.mjs?v=AD07';
import {compilePOIArchitecture} from '../src/engine/poi-architecture.mjs?v=AD07';
import {guildPanelName,POIStamp} from '../src/engine/poi-system.mjs?v=AD07';
import {markersOf} from '../src/engine/aetherstone.mjs';
import {planWorld} from '../src/engine/placement.mjs';
import {routes} from '../src/engine/routes.mjs';
import {districts} from '../src/engine/districts.mjs?v=AD07';
const K=bootVoxel.terrainKernel;
for(const form of AD_FORMS)for(let r=0;r<4;r++){
 const id=adId(form,0,'timber',r),s=K.state(id),shape=K.shapeOf(id);
 assert.equal(adRecord(id).form,form);assert(s.volume>0&&s.volume<=1.01&&shape.faces.length);assert(K.workMaterial(id).workable);
 assert(shape.faces.every(f=>f.points.length>=3&&f.normal.every(Number.isFinite)));
}
const records=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../data/world-records.bin',import.meta.url))));
const plan=planWorld({seed:824719,records,scenario:'writ',density:3,spacing:600});assert.deepEqual(plan.issues,[]);
const g=routes(plan);districts(g,records);assert.equal(g.pois.adVersion,1);assert.equal(g.pois.sites.length,2307);
let details=0,windows=0,upper=0,newFixtures=0,markers=0,changed=0;
for(const t of g.districts.towns)for(const l of g.districts.lots.slice(t.first,t.first+t.count)){
 if(!l.ba)continue;const b=compileArchitecture(l,g.districts.types[l.type],g.nodes[t.index]);
 for(const col of b.columns.values())for(const [y,id] of col)if(adRecord(id)){details++;if(adRecord(id).window)windows++}
}
for(const r of g.pois.sites){if(r.layer==='underground')continue;const a=compilePOIArchitecture(r,guildPanelName);if(a.columns.size)changed++;if(a.stair)upper++;assert.deepEqual(a.fixtures,r.adFixtures??[]);newFixtures+=a.fixtures.length;
 const stamp=new POIStamp({sites:[r]}),chunks=new Map();
 for(const f of [...(r.design.devices??[]),...(r.adFixtures??[])])for(const [x,y,z,id] of markersOf({p:f.at.map((v,i)=>v+r.origin[i]),kind:f.kind,dir:f.dir??0,value:f.startsLit?15:0,...f.config})){
  const q=[x,y,z].map(v=>Math.floor(v/16)),key=q.join(',');if(!chunks.has(key))chunks.set(key,stamp.build(0,...q,K.ID));const c=chunks.get(key);assert.equal(typeof c==='number'?c:c[(x&15)+16*(z&15)+256*(y&15)],id,r.id+' '+f.kind);markers++;
 }
}
assert(details>100000&&windows>10000&&changed>1000&&upper>100&&newFixtures>400);
console.log({details,windows,changed,upper,newFixtures,markers,sites:g.pois.sites.length,forms:AD_FORMS.length});
