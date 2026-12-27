// IW03C: texture-free fullscreen sky. Camera-relative, no terrain meshes or uploads.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function skyState(hours=8){
 hours=Number.isFinite(hours)?hours:8;
 const hour=((hours%24)+24)%24,angle=(hour-6)*Math.PI/12,s=Math.sin(angle),c=Math.cos(angle);
 // Sun rises east (+X) and sets west; a slightly tilted daily orbit.
 const sun=[c,s*.9701425,s*.2425356],day=smooth(-.16,.22,s),twilight=(1-smooth(.02,.30,Math.abs(s)))*.77;
 const horizon=blend([.033,.063,.14],[.61,.80,.96],day),zenith=blend([.008,.018,.065],[.19,.48,.93],day);
 const fog=blend(horizon,[.94,.48,.25],twilight*.55);
 return {hour,sun,moon:sun.map(x=>-x),day,twilight,horizon,zenith,fog,light:.33+.67*day,drift:((hours*17)%4096+4096)%4096};
}
// Smooth presentation time while advancing the existing RPG whole-hour clock.
// Paused frames do not call advance; resting/travel/reload establishes a new anchor.
export class SolarClock{
 constructor(secondsPerHour=60){this.rate=secondsPerHour;this.owner=null;this.mark=null;this.elapsed=0}
 sync(owner){if(this.owner!==owner||this.mark!==owner?.hours){this.owner=owner;this.mark=owner?.hours;this.elapsed=0}}
 time(owner){this.sync(owner);return (Number.isFinite(owner?.hours)?owner.hours:8)+this.elapsed/this.rate}
 advance(owner,dt){if(!owner||!Number.isFinite(owner.hours)||!Number.isFinite(dt)||dt<=0)return this.time(owner);this.sync(owner);this.elapsed+=Math.min(dt,.25);if(this.elapsed>=this.rate){const h=Math.floor(this.elapsed/this.rate);this.elapsed-=h*this.rate;owner.hours+=h;this.mark=owner.hours}return this.time(owner)}
}
export const SKY_VERTEX=`#version 300 es
out vec2 vNdc;
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vNdc=p;gl_Position=vec4(p,1.,1.);}`;
export const SKY_FRAGMENT=`#version 300 es
precision highp float;
in vec2 vNdc;
uniform vec3 uRight,uUp,uForward,uSun,uMoon,uHorizon,uZenith,uFog;
uniform vec2 uLens,uCloudOrigin;
uniform float uDay,uTwilight,uCloudHeight,uCloudDrift;
out vec4 outColor;
float hash(vec2 p){p=mod(p,256.);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
void main(){
 vec3 ray=normalize(uForward+uRight*vNdc.x*uLens.x+uUp*vNdc.y*uLens.y);
 float y=ray.y;
 vec3 color=mix(uFog,uZenith,smoothstep(0.,.82,y));
 float sunDot=dot(ray,uSun),moonDot=dot(ray,uMoon);
 float sunset=uTwilight*pow(max(0.,sunDot),7.)*(1.-smoothstep(.05,.6,y));
 color=mix(color,vec3(1.,.53,.28),sunset*.62);
 // Stable stars on a quantized angular lattice; no high frequency animation.
 if(y>.04 && uDay<.99){
   vec2 star=vec2(atan(ray.z,ray.x)*62.,asin(clamp(y,-1.,1.))*62.);
   vec2 cell=floor(star),f=fract(star)-.5;
   float h=hash(cell);
   float shine=step(.975,h)*(1.-smoothstep(.035,.13,length(f)))*(1.-uDay)*smoothstep(.04,.25,y);
   color+=shine*vec3(.85,.88,1.);
 }
 // A small, crisp stylized solar disc, with restrained halo. Moon opposite sun.
 if(uSun.y>-.04){float halo=smoothstep(.987,.9995,sunDot)*.18;float sun=smoothstep(.99865,.99890,sunDot);
   color=mix(color,mix(vec3(1.,.59,.25),vec3(1.,.97,.72),uDay),halo+sun*(1.-halo));}
 if(uMoon.y>-.03){float moon=smoothstep(.99855,.9988,moonDot);vec3 mc=vec3(.80,.89,1.);
   float mare=step(.9976,dot(ray,normalize(uMoon+vec3(.018,.008,-.012))))*.13;
   color=mix(color,mc-mare,moon*(1.-.55*uDay));}
 // Low, chunky clouds on a repeating world-space plane. Quantized footprints
 // stay fixed as the player turns; only the cloud layer drifts with world time.
 if(y>.035 && uCloudHeight>0.){
   float t=uCloudHeight/y;
   vec2 p=mod(uCloudOrigin + ray.xz*t + vec2(uCloudDrift,uCloudDrift*.29),4096.);
   vec2 block=floor(p/12.)*12.;
   float n=.72*noise2(block/108.)+.28*noise2(block/46.);
   float cloud=step(.55,n)*smoothstep(.035,.14,y)*(1.-smoothstep(950.,1800.,t));
   float shade=step(.67,n)*.07;
   vec3 cloudColor=mix(vec3(.145,.185,.29),vec3(.95,.97,1.),uDay)-shade;
   cloudColor=mix(cloudColor,vec3(.97,.69,.52),uTwilight*.55);
   // Allow a bright sun or moon to glow through thin atmospheric cloud.
   float celestial=max(smoothstep(.996,.999,sunDot)*step(-.04,uSun.y),smoothstep(.996,.999,moonDot)*step(-.03,uMoon.y));
   color=mix(color,cloudColor,cloud*mix(.96,.22,celestial));
 }
 outColor=vec4(clamp(color,0.,1.),1.);
}`;
export class SkyRenderer{
 constructor(gl){this.gl=gl;const g=gl;
  const compile=(type,source)=>{const s=g.createShader(type);g.shaderSource(s,source);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS)){const err=g.getShaderInfoLog(s);g.deleteShader(s);throw Error(err)}return s};
  const v=compile(g.VERTEX_SHADER,SKY_VERTEX),f=compile(g.FRAGMENT_SHADER,SKY_FRAGMENT),p=g.createProgram();g.attachShader(p,v);g.attachShader(p,f);g.linkProgram(p);g.deleteShader(v);g.deleteShader(f);if(!g.getProgramParameter(p,g.LINK_STATUS)){const e=g.getProgramInfoLog(p);g.deleteProgram(p);throw Error(e)}this.program=p;
  this.vao=g.createVertexArray();this.u=Object.fromEntries(['uRight','uUp','uForward','uSun','uMoon','uHorizon','uZenith','uFog','uLens','uCloudOrigin','uDay','uTwilight','uCloudHeight','uCloudDrift'].map(n=>[n,g.getUniformLocation(p,n)]))
 }
 draw(camera,basis,aspect,sky){const g=this.gl,u=this.u;
  g.disable(g.BLEND);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.depthMask(false);
  g.useProgram(this.program);g.bindVertexArray(this.vao);
  for(const [n,v] of [['uRight',basis.right],['uUp',basis.up],['uForward',basis.forward],['uSun',sky.sun],['uMoon',sky.moon],['uHorizon',sky.horizon],['uZenith',sky.zenith],['uFog',sky.fog]])g.uniform3fv(u[n],v);
  const tan=Math.tan(Math.PI/6);g.uniform2f(u.uLens,tan*aspect,tan);
  const wrap=v=>((v%4096)+4096)%4096;g.uniform2f(u.uCloudOrigin,wrap(camera.eye[0]),wrap(camera.eye[2]));
  g.uniform1f(u.uDay,sky.day);g.uniform1f(u.uTwilight,sky.twilight);g.uniform1f(u.uCloudHeight,Math.max(0,220-camera.eye[1]));g.uniform1f(u.uCloudDrift,sky.drift);
  g.drawArrays(g.TRIANGLES,0,3);g.bindVertexArray(null);
  g.depthMask(true);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
 }
}
