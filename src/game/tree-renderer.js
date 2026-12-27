// AL07. One oriented prism per limb, leaf clump or fruit.
const AL07Renderer=(()=>{
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 corner;
 layout(location=1) in vec4 base;
 layout(location=2) in vec4 tip;
 layout(location=3) in vec4 pigment;
 uniform vec3 eye,rightAxis,upAxis,forwardAxis;
 uniform vec4 lens;
 uniform float clock;
 out vec3 local;
 out vec3 tint;
 out float dist;
 flat out float kind;
 void main(){
  vec3 axis=tip.xyz-base.xyz;
  vec3 v=normalize(axis);
  vec3 u=normalize(cross(v,abs(v.y)>.94?vec3(0,0,1):vec3(0,1,0)));
  vec3 w=cross(u,v);
  kind=pigment.w;
  vec3 p=base.xyz+axis*corner.y+mix(base.w,tip.w,corner.y)*(corner.x*u+corner.z*w);
  if(kind==1.)p.x+=.055*corner.y*sin(clock+base.x+base.z*.6);
  if(kind==5.)p.y+=.08*sin(clock*1.5+floor(base.x*.25));
  p-=eye;
  float z=dot(p,forwardAxis);
  gl_Position=vec4(dot(p,rightAxis)*lens.x,dot(p,upAxis)*lens.y,z*lens.z+lens.w,z);
  local=corner*vec3(base.w,length(axis),base.w);
  tint=pigment.xyz*(.84+.16*corner.y);
  dist=length(p);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec3 local;
 in vec3 tint;
 in float dist;
 flat in float kind;
 uniform vec3 fog;
 uniform float lightLevel,fogEnd;
 out vec4 color;
 void main(){
  vec3 cell=floor(local*(kind==0.?vec3(15,3,15):vec3(10)));
  float n=fract(dot(fract(cell*.1031+vec3(.41,.73,.13)),cell.yzx+33.33));
  if(kind==1.&&n<.14)discard;
  vec3 normal=normalize(cross(dFdx(local),dFdy(local)));
  float sun=.72+.25*normal.y+.13*normal.x;
  vec3 rgb=tint*sun*(.75+floor(n*5.)*.12)*max(lightLevel,(kind==3.||kind==5.)?.9:0.);
  color=vec4(mix(rgb,fog,smoothstep(.58*fogEnd,fogEnd,dist)),1);
 }`
 const cache=new WeakMap()
 function create(g){
  const program=g.createProgram(),vao=g.createVertexArray()
  for(const [k,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
   const sh=g.createShader(k);g.shaderSource(sh,src);g.compileShader(sh)
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh))
   g.attachShader(program,sh);g.deleteShader(sh)
  }
  g.linkProgram(program)
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
  g.bindVertexArray(vao)
  const points=[]
  for(let i=0;i<3;i++)for(const side of [-1,1])for(const j of [0,1,3,0,3,2]){
   const p=[];p[i]=side;p[(i+1)%3]=(j&1)?1:-1;p[(i+2)%3]=(j&2)?1:-1
   points.push(p[0],(p[1]+1)/2,p[2])
  }
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(points),g.STATIC_DRAW)
  g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,12,0)
  const buffer=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buffer)
  for(let i=1;i<=3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,48,(i-1)*16);g.vertexAttribDivisor(i,1)}
  const u=Object.fromEntries('eye rightAxis upAxis forwardAxis lens clock fog lightLevel fogEnd'.split(' ').map(n=>[n,g.getUniformLocation(program,n)]))
  const h={program,vao,buffer,u};cache.set(g,h)
  g.canvas.addEventListener('webglcontextlost',()=>cache.delete(g),{once:true});return h
 }
 function draw(g,main,data,cam,basis,lens,env,range){
  if(!data.length)return 0
  try{
   const h=cache.get(g)||create(g),u=h.u
   g.useProgram(h.program);g.bindVertexArray(h.vao);g.disable(g.CULL_FACE)
   if(h.previous!==data){
    g.bindBuffer(g.ARRAY_BUFFER,h.buffer);g.bufferData(g.ARRAY_BUFFER,data,g.DYNAMIC_DRAW);h.previous=data
   }
   g.uniform3fv(u.eye,cam.eye);g.uniform3fv(u.rightAxis,basis.right);g.uniform3fv(u.upAxis,basis.up);g.uniform3fv(u.forwardAxis,basis.forward)
   g.uniform4fv(u.lens,lens);g.uniform1f(u.clock,performance.now()*.0014)
   g.uniform3fv(u.fog,env.fog);g.uniform1f(u.lightLevel,env.light);g.uniform1f(u.fogEnd,Math.min(58,range,env.fogRange))
   g.drawArraysInstanced(g.TRIANGLES,0,36,data.length/12);return data.length/12
  }finally{g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,null);g.useProgram(main)}
 }
 return {draw,vertex,fragment,uploaded:(g,data)=>cache.get(g)?.previous===data?0:data.byteLength}
})()
