import {districts} from './districts.mjs'
import {routes} from './routes.mjs'
import {planWorld} from './placement.mjs'
self.onmessage=({data})=>{
 try{const notify=message=>self.postMessage({message}),plan=planWorld(data,notify);if(!plan.issues.length)plan.routes=districts(routes(plan,notify),data.records);self.postMessage({plan})}
 catch(e){self.postMessage({error:e.message})}
}
