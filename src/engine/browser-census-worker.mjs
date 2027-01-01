import {bakeCensus} from './browser-census.mjs?v=RL08B';
self.onmessage=async({data:{records,seed,graph}})=>{try{self.postMessage({census:await bakeCensus(records,seed,graph)})}catch(e){self.postMessage({error:e.message})}};
