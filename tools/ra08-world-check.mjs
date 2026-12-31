import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {planWorld} from '../src/engine/placement.mjs';
import {routes} from '../src/engine/routes.mjs';
import {districts} from '../src/engine/districts.mjs';
import {bakeCensus} from '../src/engine/browser-census.mjs';
import * as K from '../src/engine/radiant.mjs';
const seed=824719,raw=JSON.parse(zlib.gunzipSync(fs.readFileSync('data/world-records.bin'))),records=structuredClone(raw);
const plan=planWorld({seed,records,scenario:'writ',density:3,spacing:600});assert.deepEqual(plan.issues,[]);console.log('placement');
const graph=districts(routes(plan),records,s=>{if(s.includes('Designing architecture'))console.log(s)});console.log('districts',graph.districts.lots.length,plan.issues);
const census=await bakeCensus(structuredClone(raw),seed,graph);console.log('census',Object.keys(census.people).length);
const types=graph.districts.types,installed=new Set(graph.districts.lots.filter(l=>types[l.type]?.raActivity).map(l=>l.type)),total=graph.districts.lots.filter(l=>types[l.type]?.raActivity).length;
const count={};for(const l of graph.districts.lots){if(!types[l.type]?.raActivity)continue;const c=census.sites[l.x+','+l.z];assert(c);if(types[l.type].post)assert(c.staff.length);count[types[l.type].raActivity]=(count[types[l.type].raActivity]??0)+1;}
assert.equal(K.FAMILIES.length,new Set(K.FAMILIES.map(a=>a.id)).size);assert(installed.size>80);const result={families:K.FAMILIES.length,installed:installed.size,total,census:Object.keys(census.people).length,count};console.log(result);fs.writeFileSync('../ra-world-results.json',JSON.stringify(result,null,2));
graph.census=census;fs.writeFileSync('../ra-graph.json',JSON.stringify(graph,(k,v)=>k==='__plan'?undefined:v));
