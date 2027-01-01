import {bootVoxel} from './voxel.js?v=RL08A';
const {processMeshJob,meshTransfers}=bootVoxel.terrainKernel;
self.onmessage=e=>{if(e.data?.type==='mesh-catalog')return bootVoxel.terrainKernel.setCatalog(e.data.rows);const r=processMeshJob(e.data);self.postMessage(r,meshTransfers(r.mesh))};
