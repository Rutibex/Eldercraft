import fs from 'node:fs';import assert from 'node:assert/strict';import {planRealms} from '../src/engine/realm-world.mjs';import {planner} from '../src/engine/survey.mjs';
const g=JSON.parse(fs.readFileSync('../lo-graph.json')),p=planner(g.seed,true,true);console.time('planRealms');planRealms(g,p,msg=>console.log(msg));console.timeEnd('planRealms');
console.log('seats',g.realms.sites.length,'unplaced',g.realms.unplaced,'rooms',g.realms.roomCount,'nodes',g.nodes.length,'edges',g.edges.length);
assert.equal(g.realms.sites.length,85);assert.equal(g.realms.unplaced.length,0);fs.writeFileSync('../rl-final-graph.json',JSON.stringify(g));
