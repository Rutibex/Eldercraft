import assert from 'node:assert/strict';
import {PROFILES,vehicleChaseCandidate,outsideVehicle,vehicleFlightIntent} from '../../src/engine/aether-capsules.mjs';
const base=[100,30,100];
let cameraCases=0,flightCases=0;
for(const d of PROFILES){if(d.house)continue;
 for(const body of [0,Math.PI/4,Math.PI/2,Math.PI])for(const look of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const pitch of [-1.48,-.7,0,.7,1.48]){
  const q=vehicleChaseCandidate(d,base,look,pitch);assert(outsideVehicle(d,base,body,q.eye),d.key);assert(q.eye.every(Number.isFinite));cameraCases++
 }
 const up=vehicleFlightIntent(d,.7,.6),down=vehicleFlightIntent(d,.7,-.6),idle=vehicleFlightIntent(d,0,.6);
 if(d.flight||d.style==='sub'){assert(up.vertical>0&&down.vertical<0&&idle.vertical===0);assert(vehicleFlightIntent(d,0,0,false,true).vertical>0);assert(vehicleFlightIntent(d,0,0,false,false,true).vertical<0);flightCases++}
 else assert.equal(up.vertical,0);
}
console.log({cameraCases,flightCases,ok:true})
