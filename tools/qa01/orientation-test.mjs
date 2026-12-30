import fs from 'node:fs';
import zlib from 'node:zlib';
import assert from 'node:assert/strict';
import {shelfFacing,SHELF_DIRECTIONS,alignPOIPanel} from '../../src/engine/poi-orientation.mjs';
import {POIStamp,guildPanelName} from '../../src/engine/poi-system.mjs';
const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../../data/world-records.bin',import.meta.url))));
const all=Object.values(raw).filter(r=>r.kind==='poi'&&r.design);
const data={designs:all.length,wallRows:0,correctedRows:0,correctedVoxels:0,spanningRows:0,shelves:0,orientedShelves:0,backedShelves:0,correctedExamples:[],shelfExamples:[]};
const solid=x=>x!==undefined&&x!==0&&x!==6800&&x!=='air'&&x!=='water';
for(const r of all){
 const d=r.design,rowmap=new Map();
 for(const row of d.blocks){const [x,y,z,w,h,D,m]=row;for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)for(let k=z;k<z+D;k++)rowmap.set([i,j,k].join(','),m);
  if(typeof m==='string'&&/_panel_[45]$/.test(m)){
   data.wallRows++;const fixed=guildPanelName(r,row);assert(/^.+_panel_[45]$/.test(fixed));
   if(w!==D){data.spanningRows++;assert(fixed.endsWith(w>D?'_5':'_4'),r.id+' span '+row)}
   if(fixed!==m){data.correctedRows++;data.correctedVoxels+=w*h*D;if(data.correctedExamples.length<7)data.correctedExamples.push({site:r.id,row,fixed})}
  }
 }
 const occupancy=p=>solid(rowmap.get(p.join(',')));
 for(const f of d.devices??[]){if(f.kind!=='bookcase')continue;data.shelves++;const fixed=shelfFacing(f.at,f.dir??0,occupancy),back=SHELF_DIRECTIONS[fixed^1],front=SHELF_DIRECTIONS[fixed];if(!back||!front)continue;
  const add=(v,dy=0)=>f.at.map((x,i)=>x+v[i]+(i===1?dy:0));
  if(occupancy(add(back))||occupancy(add(back,1)))data.backedShelves++;
  if(fixed!==(f.dir??0)){data.orientedShelves++;assert(!occupancy(add(front))&&!occupancy(add(front,1)));assert(occupancy(add(back))||occupancy(add(back,1)));if(data.shelfExamples.length<7)data.shelfExamples.push({site:r.id,at:f.at,old:f.dir,fixed})}
 }
}
const d=raw['isles.repeat.03'].design;assert.equal(alignPOIPanel(d,d.blocks.find(q=>q[6]==='planks_panel_4')),'planks_panel_5');
const chapel=raw['isles.atlas.ruin-003'];assert(chapel.design.blocks.filter(x=>x[6]==='planks_panel_4').every(x=>guildPanelName(chapel,x)==='planks_panel_5'));
for(let dir=0;dir<4;dir++){const back=SHELF_DIRECTIONS[dir^1],p=[10,12,10],q=[10+back[0],12,10+back[2]];assert.equal(shelfFacing(p,dir^1,a=>a[0]===q[0]&&a[2]===q[2]&&Math.abs(a[1]-q[1])<=1),dir);assert.equal(shelfFacing(p,dir,()=>false),dir)}
// Exact migration identifies the changed procedural panel itself, not adjoining player blocks.
const rr={...chapel,origin:[0,10,0],box:[0,6,0,13,28,17],entry:[5,11,-2],layer:'surface'},stamp=new POIStamp({sites:[rr]});
const hit=stamp.panelMigration(9,11,8,{planks_panel_4:1,planks_panel_5:2});assert.deepEqual(hit,{before:1,after:2});assert.equal(stamp.panelMigration(2,11,8,{planks_panel_4:1,planks_panel_5:2}),null);
assert(data.correctedRows>100&&data.orientedShelves>50,JSON.stringify(data));console.log(JSON.stringify(data,null,2));
