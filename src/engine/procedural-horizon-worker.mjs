import {makeHorizonTerrain,horizonTile} from './procedural-horizon-mesh.mjs?v=LW07A';
let terrain=null,seed=null;
self.onmessage=({data:m})=>{try{if(m.type==='init'){seed=m.seed;terrain=makeHorizonTerrain(seed,m.routes);return}if(seed!==m.seed){seed=m.seed;terrain=makeHorizonTerrain(seed)}const q=horizonTile(terrain,m.cx,m.cz,m.step);self.postMessage({epoch:m.epoch,key:m.key,q},q.native?[]:[q.opaque.vertices.buffer,q.opaque.indices.buffer,q.transparent.vertices.buffer,q.transparent.indices.buffer]);}catch(e){self.postMessage({epoch:m.epoch,key:m.key,error:String(e.message??e)})}};
