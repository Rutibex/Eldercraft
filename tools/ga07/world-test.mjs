import assert from 'node:assert/strict';
import fs from 'node:fs';import zlib from 'node:zlib';import {webcrypto} from 'node:crypto';globalThis.crypto??=webcrypto;
import {planWorld} from '../../src/engine/placement.mjs';
import {routes} from '../../src/engine/routes.mjs';
import {districts} from '../../src/engine/districts.mjs';
import {bakeCensus} from '../../src/engine/browser-census.mjs';
import {FACTIONS,BY_FACTION,GAMES,venueId,venueDesign} from '../../src/engine/amusements.mjs';
import {FactionEngine} from '../../src/engine/faction-engine.mjs';
const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../../data/world-records.bin',import.meta.url))));const seed=824719,records=structuredClone(raw);
const plan=planWorld({seed,records,scenario:'writ',density:3,spacing:600});assert.deepEqual(plan.issues,[]);console.log('placement initial');
const graph=districts(routes(plan),records,s=>{if(s.includes('imperial quarters'))console.log(s)});console.log('districts complete',plan.issues);
const venues=graph.pois.sites.filter(r=>BY_FACTION[r.category?.slice(6)]);
console.log('venues',venues.map(v=>[v.name,v.design.size,v.origin]));assert.equal(new Set(venues.map(v=>v.category)).size,8);assert.equal(venues.length,12);assert.deepEqual(plan.issues,[]);
for(const s of venues){const res=graph.districts.guildReservations.find(q=>q.id===s.id);assert(res);assert(s.box[0]>=res.area[0]&&s.box[2]>=res.area[1]&&s.box[3]<=res.area[2]&&s.box[5]<=res.area[3],s.name+' reservation');const [w,h,d]=s.design.size;assert(s.design.blocks.every(([x,y,z,a,b,c])=>x>=0&&y>=-4&&z>=0&&x+a<=w&&y+b<=h&&z+c<=d));assert.equal(s.npcs.length,2)}
const census=await bakeCensus(structuredClone(raw),seed,graph);for(const v of venues){const p=census.sites['content:'+v.id];assert.equal(p.staff.length,2);for(const id of p.staff){const a=census.people[id];assert(a.station&&a.stationY);assert.equal(a.service,'amusements')}}
const F=new FactionEngine(FACTIONS);for(const f of FACTIONS){assert(F.join(f.id,{Gambling:30,[f.skills[1]]:10},1));F.adjust(f.id,10,2,'test');assert(F.promote(f.id,{Gambling:30,[f.skills[1]]:10},1442))}
console.log(JSON.stringify({seed,venues:venues.length,factions:new Set(venues.map(v=>v.category)).size,staff:venues.length*2,allNPCs:Object.keys(census.people).length,allPOIs:graph.pois.sites.length,issues:plan.issues},null,2))
