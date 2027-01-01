// Native opaque foliage: persistent cell buffers share terrain depth, fog and camera.
import {appendGrowth,growthMesh,growthDefinitions,phaseIndex} from './growth-mesh.mjs?v=LW07A';
import {wildTextureData,WILD_TEXTURE_KEYS} from '../engine/living-wilds-textures.mjs?v=LW07A';
import {GrowthStream,CELL_SIZE} from './growth-stream.mjs?v=LW07A';
const vertex='#version 300 es\nprecision highp float;layout(location=0) in vec3 pos;layout(location=1) in vec3 color;layout(location=2) in vec2 texCoord;out vec2 leafUV;uniform vec3 eye,rightAxis,upAxis,forwardAxis;uniform vec4 lens;out vec3 rgb;out float dist;void main(){vec3 p=pos-eye;float z=dot(p,forwardAxis);gl_Position=vec4(dot(p,rightAxis)*lens.x,dot(p,upAxis)*lens.y,z*lens.z+lens.w,z);rgb=color;leafUV=texCoord;dist=length(p);}';
const frag='#version 300 es\nprecision highp float;in vec3 rgb;in float dist;in vec2 leafUV;uniform sampler2D leafTex;uniform vec3 fog;uniform float lightLevel,fogEnd;out vec4 color;void main(){vec3 c=rgb;if(leafUV.x>.5){vec4 leaf=texture(leafTex,leafUV-1.);if(leaf.a<.5)discard;c*=.82+.32*leaf.g;}color=vec4(mix(c*lightLevel,fog,smoothstep(.58*fogEnd,fogEnd,dist)),1.);}';
export const growthVertexShader=vertex,growthFragmentShader=frag;
const cache=new WeakMap(),GPU_LIMIT=24*1024*1024,UPLOAD_LIMIT=768*1024;
function create(g){const program=g.createProgram();for(const [k,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,frag]]){let s=g.createShader(k);g.shaderSource(s,source);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(program,s);g.deleteShader(s)}g.linkProgram(program);if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));const u=Object.fromEntries('eye rightAxis upAxis forwardAxis lens fog lightLevel fogEnd leafTex'.split(' ').map(n=>[n,g.getUniformLocation(program,n)]));const t=wildTextureData(),layer=WILD_TEXTURE_KEYS.indexOf('oak'),leafTex=g.createTexture();g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,leafTex);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,16,16,0,g.RGBA,g.UNSIGNED_BYTE,t.data.subarray(layer*1024,(layer+1)*1024));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.activeTexture(g.TEXTURE0);const h={program,u,leafTex,entries:new Map(),bytes:0};cache.set(g,h);g.canvas.addEventListener('webglcontextlost',()=>cache.delete(g),{once:true});return h}
function visible(b,cam,basis,lens,range){
 if(!b)return true;const p=b.center.map((x,i)=>x-cam.eye[i]),r=b.radius+1, dot=a=>a[0]*p[0]+a[1]*p[1]+a[2]*p[2],z=dot(basis.forward);
 if(Math.hypot(...p)>range+r||z<-r)return false;
 // Conservative sphere vs each camera side plane, not a center-only cull.
 const a=1/Math.abs(lens[0]),f=1/Math.abs(lens[1]);return Math.abs(dot(basis.right))<=z*a+r*Math.hypot(1,a)&&Math.abs(dot(basis.up))<=z*f+r*Math.hypot(1,f)
}
export function drawCells(g,main,cells,cam,basis,lens,env,range,{uploadLimit=UPLOAD_LIMIT,cull=true}={}){
 let h=cache.get(g);if(!cells.length)return {triangles:0,draws:0,uploadBytes:0,pending:0,gpuBytes:h?.bytes??0};h??=create(g);
 let triangles=0,draws=0,uploadBytes=0,pending=0;const pacing=globalThis.MaxxiaUploadBudget;
 try{
  g.useProgram(h.program);g.disable(g.CULL_FACE);g.enable(g.DEPTH_TEST);g.disable(g.BLEND);g.depthMask(true);
  const u=h.u;g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,h.leafTex);g.uniform1i(u.leafTex,7);g.activeTexture(g.TEXTURE0);for(const [k,x] of [['eye',cam.eye],['rightAxis',basis.right],['upAxis',basis.up],['forwardAxis',basis.forward],['fog',env.fog]])g.uniform3fv(u[k],x);g.uniform4fv(u.lens,lens);g.uniform1f(u.lightLevel,env.light);g.uniform1f(u.fogEnd,Math.min(58,range,env.fogRange));
  const wanted=cells.filter(c=>!cull||visible(c.bounds,cam,basis,lens,Math.min(58,range,env.fogRange))),protect=new Set(wanted.map(c=>c.vertices))
  const alternates=new Map();for(const [vertices,e] of h.entries)if(e.key!==undefined)alternates.set(e.key+'|'+e.visualSignature,{vertices,e})
  for(const c of wanted){let v=c.vertices;if(!v.length)continue;let e=h.entries.get(v)
   const alternate=c.key===undefined?null:alternates.get(c.key+'|'+c.visualSignature)
   if(!e&&(v.byteLength+uploadBytes>uploadLimit&&uploadBytes>0||pacing&&!pacing.allow('growth',v.byteLength))){pending++;if(!alternate||!h.entries.has(alternate.vertices))continue;v=alternate.vertices;e=alternate.e}
   if(!e){
    while(h.entries.size&&h.bytes+v.byteLength>GPU_LIMIT){let victim;for(const [key,value] of h.entries){if(!protect.has(key)){victim=[key,value];break}}if(!victim)break;const [key,value]=victim;g.deleteBuffer(value.buffer);g.deleteVertexArray(value.vao);h.entries.delete(key);h.bytes-=key.byteLength}
    if(h.bytes+v.byteLength>GPU_LIMIT){pending++;if(!alternate||!h.entries.has(alternate.vertices))continue;v=alternate.vertices;e=alternate.e}
    if(!e){const start=performance.now(),vao=g.createVertexArray(),buffer=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);for(let i=0;i<2;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,32,i*12)}g.enableVertexAttribArray(2);g.vertexAttribPointer(2,2,g.FLOAT,false,32,24);e={vao,buffer,key:c.key,visualSignature:c.visualSignature};h.bytes+=v.byteLength;uploadBytes+=v.byteLength;pacing?.charge('growth',v.byteLength,performance.now()-start);}
   }
   h.entries.delete(v);
   h.entries.set(v,e);g.bindVertexArray(e.vao);g.drawArrays(g.TRIANGLES,0,v.length/8);triangles+=v.length/24;draws++;
  }
  return {triangles,draws,uploadBytes,pending,gpuBytes:h.bytes}
 }finally{g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,null);g.useProgram(main)}
}
// Compatibility for the workshop and legacy single-stream callers.
export function draw(g,main,v,cam,basis,lens,env,range){return drawCells(g,main,[{vertices:v}],cam,basis,lens,env,range,{uploadLimit:Infinity,cull:false}).triangles}
export const api={growthDefinitions,growthMesh,appendGrowth,phaseIndex,draw,drawCells,GrowthStream,CELL_SIZE};
