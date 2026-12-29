import assert from 'node:assert/strict';
import {headingSteer,steeringRate,PROFILES} from '../../src/engine/aether-capsules.mjs';
const forward=a=>[Math.cos(a),0,Math.sin(a)];
assert.equal(headingSteer(0,forward(0)),0);
assert.equal(headingSteer(.01,forward(0)),0);
assert.equal(headingSteer(1,forward(0)),1);
assert.equal(headingSteer(-1,forward(0)),-1);
assert(headingSteer(-Math.PI+.1,forward(Math.PI-.1))>0);
assert(headingSteer(Math.PI-.1,forward(-Math.PI+.1))<0);
assert.equal(headingSteer(undefined,forward(0)),0);
assert.equal(headingSteer(1,[0,1,0]),0);
for(const p of PROFILES){if(!p.house)assert(steeringRate(p)>0&&steeringRate(p)<=1.4)}
console.log('AC09B steering: wraparound, direction, dead zone, saturation, invalid inputs and all 51 mobile profiles passed.');
