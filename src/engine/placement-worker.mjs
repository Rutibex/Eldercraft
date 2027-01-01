import {districts} from './districts.mjs?v=LW07A'
import {routes} from './routes.mjs?v=LW07A'
import {planWorld} from './placement.mjs?v=LW07A'
self.onmessage=({data})=>{
 try{let last=0;const notify=message=>{const now=performance.now();if(now-last>200){last=now;self.postMessage({message})}},plan=planWorld(data,notify);if(!plan.issues.length)plan.routes=districts(routes(plan,notify),data.records,notify);self.postMessage({plan})}
 catch(e){self.postMessage({error:e.message})}
}
