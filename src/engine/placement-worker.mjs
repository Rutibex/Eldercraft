import {districts} from './districts.mjs?v=GA07'
import {routes} from './routes.mjs?v=BL09'
import {planWorld} from './placement.mjs?v=BL09'
self.onmessage=({data})=>{
 try{let last=0;const notify=message=>{const now=performance.now();if(now-last>200){last=now;self.postMessage({message})}},plan=planWorld(data,notify);if(!plan.issues.length)plan.routes=districts(routes(plan,notify),data.records,notify);self.postMessage({plan})}
 catch(e){self.postMessage({error:e.message})}
}
