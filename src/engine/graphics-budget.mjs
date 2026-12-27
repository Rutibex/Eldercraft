// PX04: presentation settings only; never imported by simulation or save serialization.
export const PRESETS=Object.freeze([
 Object.freeze({id:'high',label:'High',pixels:1440,plant:54,sea:39,clump:29,cover:34,tree:61,treeDetail:31,sourceMs:2,sourceJobs:3,compileMs:2,compileRows:24,upload:786432,farCadence:1}),
 Object.freeze({id:'balanced',label:'Balanced',pixels:1000,plant:54,sea:39,clump:29,cover:34,tree:61,treeDetail:31,sourceMs:2,sourceJobs:3,compileMs:2,compileRows:24,upload:786432,farCadence:1}),
 Object.freeze({id:'economy',label:'Economy',pixels:800,plant:44,sea:34,clump:22,cover:26,tree:52,treeDetail:24,sourceMs:1.5,sourceJobs:2,compileMs:1.5,compileRows:16,upload:524288,farCadence:1.5}),
 Object.freeze({id:'low',label:'Low',pixels:640,plant:34,sea:28,clump:16,cover:18,tree:44,treeDetail:18,sourceMs:1,sourceJobs:1,compileMs:1,compileRows:10,upload:393216,farCadence:2})
]);
export const GRAPHICS_KEY='maxxia-px04-graphics-v1';
export const DRAW_DISTANCES=Object.freeze([32,48,64,96,128,160,192]);
export function horizonBudget(distance){const range=DRAW_DISTANCES.includes(distance)?distance:64;const scale=Math.pow(range/64,2.55);return {range,desired:Math.ceil(640*scale),gpuRecords:Math.ceil(704*scale),gpuBytes:Math.round(Math.max(24,Math.min(320,64*(range/64)**1.8)))*1024*1024}}
const defaults={preset:'balanced',adaptive:false,target:60,diagnostics:false,distance:64,horizon:true};
export function normalizeGraphics(raw){return {preset:PRESETS.some(p=>p.id===raw?.preset)?raw.preset:defaults.preset,adaptive:raw?.adaptive===true,target:raw?.target===30?30:60,diagnostics:raw?.diagnostics===true,distance:DRAW_DISTANCES.includes(raw?.distance)?raw.distance:defaults.distance,horizon:raw?.horizon!==false}}
export function viewportSize(w,h,cap=1000){w=Math.max(1,Number(w)||1);h=Math.max(1,Number(h)||1);const scale=Math.min(1,cap/Math.max(w,h));return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))]}
export class GraphicsBudget{
 constructor(storage=null){this.storage=storage;let saved;try{saved=JSON.parse(storage?.getItem(GRAPHICS_KEY))}catch{}this.prefs=normalizeGraphics(saved);this.level=this.base();this.reason='manual';this.resetSample()}
 base(){return PRESETS.findIndex(p=>p.id===this.prefs.preset)}
 get visual(){return PRESETS[this.level]}
 get config(){return {...this.prefs}}
 set(raw){this.prefs=normalizeGraphics({...this.prefs,...raw});this.level=this.base();this.reason='manual';this.resetSample();try{this.storage?.setItem(GRAPHICS_KEY,JSON.stringify(this.prefs))}catch{}return this.config}
 resetSample(){this.windowMs=0;this.samples=0;this.slow=0;this.good=0;this.badWindows=0;this.goodWindows=0;this.lastMean=null;this.lastSlowFraction=null}
 // Ignore menus/hidden/long interruptions, and measure completed display intervals,
 // not just the CPU. Minimum 1 second and 12 samples per window.
 observe(ms,mode='play'){if(!this.prefs.adaptive||mode!=='play'||!Number.isFinite(ms)||ms<=0||ms>1000){this.resetSample();return false}
  const target=1000/this.prefs.target;this.windowMs+=ms;this.samples++;this.slow+=Number(ms>target*1.25);this.good+=Number(ms<=target*1.08);
  if(this.windowMs<1000||this.samples<12)return false;
  const avg=this.windowMs/this.samples,slow=this.slow/this.samples,good=this.good/this.samples;this.lastMean=avg;this.lastSlowFraction=slow;
  this.windowMs=this.samples=this.slow=this.good=0;
  if(avg>target*1.2&&slow>.35){this.badWindows++;this.goodWindows=0}
  else if(avg<=target*1.05&&good>=.90){this.goodWindows++;this.badWindows=0}
  else{this.badWindows=this.goodWindows=0}
  if(this.badWindows>=2&&this.level<PRESETS.length-1){this.level++;this.reason='sustained load';this.badWindows=this.goodWindows=0;return true}
  if(this.goodWindows>=8&&this.level>this.base()){this.level--;this.reason='sustained recovery';this.badWindows=this.goodWindows=0;return true}
  return false
 }
 snapshot(){return {...this.config,effective:this.visual.id,level:this.level,pixels:this.visual.pixels,reason:this.reason,meanMs:this.lastMean,slowFraction:this.lastSlowFraction}}
 // Scale only distant cosmetic pose samples, never close combat state changes.
 cadence(base,distance){return distance<18?base:base*this.visual.farCadence}
}
export function installGraphics(storage){const g=new GraphicsBudget(storage);globalThis.MaxxiaGraphics=g;return g}
// Nonblocking timer query ring; at most four pending and no synchronous GPU waits.
// Disjoint or unavailable samples are absent, not reported as zero.
export class GpuTimer{
 constructor(gl){this.gl=gl;this.ext=null;this.pending=[];this.active=null;this.last=null;this.frame=0;try{this.ext=gl.getExtension?.('EXT_disjoint_timer_query_webgl2')??null}catch{}}
 get supported(){return !!this.ext}
 poll(){if(!this.ext)return null;const g=this.gl,e=this.ext;this.frame++;if(g.getParameter(e.GPU_DISJOINT_EXT)){this.clear();return null}
  // Only query RESULT after availability. Return each completed sample once, with age.
  let result=null;while(this.pending.length&&g.getQueryParameter(this.pending[0].q,g.QUERY_RESULT_AVAILABLE)){const {q,frame}=this.pending.shift(),ns=g.getQueryParameter(q,g.QUERY_RESULT);g.deleteQuery(q);if(Number.isFinite(ns)&&ns>=0)result={ms:ns/1e6,age:this.frame-frame}}
  return result
 }
 begin(){if(!this.ext||this.active||this.pending.length>=4)return false;const q=this.gl.createQuery();if(!q)return false;this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT,q);this.active=q;return true}
 end(){if(!this.active)return;this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);this.pending.push({q:this.active,frame:this.frame});this.active=null}
 clear(lost=false){if(this.active&&!lost){this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);this.gl.deleteQuery(this.active)}if(!lost)for(const {q} of this.pending)this.gl.deleteQuery(q);this.pending=[];this.active=null}
}
