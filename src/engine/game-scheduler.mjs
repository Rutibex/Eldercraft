// OPT01: display scheduling and CPU profiling. No browser globals at import time.
export const RPG_STEP=1/60, MAX_RPG_STEPS=3, MAX_CAPTURE_FRAMES=18000;
export const PHASES=Object.freeze(['physics','worldWork','rpgSimulation','raycast','nativeAgents','magic','streaming','sceneSync','lighting','voxelRender','rpgRender','menuPresentation','stats','persistence','devPaint','overlay']);
const MODES=['play','menu','developer','frozen','hidden'];
const round=n=>Math.round(n*1000)/1000;
export function summarize(values){
 const a=values.filter(Number.isFinite).sort((a,b)=>a-b),n=a.length;
 if(!n)return {samples:0,mean:null,p50:null,p95:null,p99:null,max:null};
 const q=p=>round(a[Math.max(0,Math.ceil(n*p)-1)]);
 return {samples:n,mean:round(a.reduce((s,v)=>s+v,0)/n),p50:q(.5),p95:q(.95),p99:q(.99),max:q(1)};
}
export function summarizeFrames(rows){
 const result={};for(const mode of MODES){const r=rows.filter(f=>f.mode===mode);if(!r.length)continue;
 const intervals=r.map(f=>f.intervalMs).filter(v=>v>0),tail=intervals.slice().sort((a,b)=>b-a).slice(0,Math.ceil(intervals.length*.01));
 result[mode]={frames:r.length,intervalMs:summarize(intervals),cpuMs:summarize(r.map(f=>f.cpuMs)),fps:intervals.length?round(1000*intervals.length/intervals.reduce((a,b)=>a+b,0)):null,onePercentLow:tail.length?round(1000*tail.length/tail.reduce((a,b)=>a+b,0)):null,over16_7ms:intervals.filter(v=>v>1000/60).length,over33_3ms:intervals.filter(v=>v>1000/30).length,rpgSteps:r.reduce((a,f)=>a+f.rpgSteps,0),droppedRpgMs:round(r.reduce((a,f)=>a+f.droppedRpgMs,0)),phases:{},counters:{}};
 for(const p of PHASES)result[mode].phases[p]=summarize(r.map(f=>f.phases[p]).filter(Number.isFinite));
 for(const k of new Set(r.flatMap(f=>Object.keys(f.counters))))result[mode].counters[k]=summarize(r.map(f=>f.counters[k]).filter(Number.isFinite));
 }return result;
}
export class FixedStepClock{
 constructor(){this.acc=0;this.dropped=0;}
 reset(){this.acc=0;}
 advance(seconds,step,active=()=>true){
 if(!Number.isFinite(seconds)||seconds<0)throw Error('invalid simulation elapsed time');
 if(!active()){this.reset();return {steps:0,droppedMs:0};}
 this.acc+=seconds;const due=Math.floor((this.acc+1e-10)/RPG_STEP);const lost=Math.max(0,due-MAX_RPG_STEPS)*RPG_STEP;this.acc=Math.max(0,this.acc-lost);this.dropped+=lost;
 let steps=0;while(this.acc+1e-10>=RPG_STEP&&steps<MAX_RPG_STEPS&&active()){this.acc=Math.max(0,this.acc-RPG_STEP);step(RPG_STEP);steps++;}
 if(!active())this.reset();return {steps,droppedMs:lost*1000};
 }
}
export class GameScheduler{
 constructor({request,cancel,now,frame,mode=()=> 'play',history=600,onError=e=>{throw e}}){
 this.request=request;this.cancel=cancel;this.now=now;this.frame=frame;this.mode=mode;this.onError=onError;this.historyLimit=history;this.rows=[];this.cursor=0;this.clock=new FixedStepClock();this.running=false;this.handle=null;this.previous=null;this.capture=null;this.lastCapture=null;this.sequence=0;this.tick=this.tick.bind(this);
 }
 start(){if(this.running)return false;this.running=true;this.previous=null;this.clock.reset();this.handle=this.request(this.tick);return true;}
 stop(){this.running=false;if(this.handle!==null)this.cancel(this.handle);this.handle=null;this.reset();}
 reset(){this.previous=null;this.clock.reset();}
 tick(time){if(!this.running)return;this.handle=null;const mode=this.mode(),intervalMs=this.previous===null?0:Math.max(0,time-this.previous);this.previous=time;
 const row={sequence:++this.sequence,mode,intervalMs,cpuMs:0,rpgSteps:0,droppedRpgMs:0,phases:{},counters:{}};const start=this.now();let mark=start;
 const ctx={deltaMs:intervalMs,mode,phase:(name)=>{const t=this.now();row.phases[name]=(row.phases[name]??0)+Math.max(0,t-mark);mark=t;},measure:(name,fn)=>{const t=this.now();try{return fn()}finally{const end=this.now();row.phases[name]=(row.phases[name]??0)+Math.max(0,end-t);mark=end;}},advance:(fn,active)=>{const r=this.clock.advance(intervalMs/1000,fn,active);row.rpgSteps+=r.steps;row.droppedRpgMs+=r.droppedMs;return r;},resetSimulation:()=>this.clock.reset(),counter:(name,value)=>{if(Number.isFinite(value))row.counters[name]=value;}};
 try{this.frame(time,ctx);}catch(e){this.stop();this.onError(e);return;}finally{row.cpuMs=Math.max(0,this.now()-start);if(this.rows.length<this.historyLimit)this.rows.push(row);else{this.rows[this.cursor]=row;this.cursor=(this.cursor+1)%this.historyLimit;}if(this.capture){this.capture.rows.push(row);if(this.capture.rows.length>=this.capture.maxFrames)this.finishCapture();}}
 if(this.running)this.handle=this.request(this.tick);
 }
 history(){return this.rows.length<this.historyLimit?this.rows.slice():[...this.rows.slice(this.cursor),...this.rows.slice(0,this.cursor)];}
 summary(){return summarizeFrames(this.history());}
 startCapture(label='manual',maxFrames=3600,metadata={}){if(this.capture)throw Error('Capture already active');if(!Number.isInteger(maxFrames)||maxFrames<1||maxFrames>MAX_CAPTURE_FRAMES)throw Error('Invalid capture length');this.capture={label:String(label).slice(0,120),maxFrames,metadata,rows:[],started:new Date().toISOString()};this.lastCapture=null;return true;}
 finishCapture(){if(!this.capture)return this.lastCapture;const c=this.capture;this.capture=null;this.lastCapture={format:'maxxia-opt01-frame-capture-1',label:c.label,started:c.started,finished:new Date().toISOString(),metadata:c.metadata,summary:summarizeFrames(c.rows),frames:c.rows};return this.lastCapture;}
}
