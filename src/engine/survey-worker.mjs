import {survey} from './survey.mjs?v=OC06'
self.onmessage=({data})=>postMessage(survey(data,160,row=>{if(row%4===0)postMessage(row)}))
