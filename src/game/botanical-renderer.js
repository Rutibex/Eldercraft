
// AL06. Cutout foliage is depth-writing geometry. A single VAO draws two crossed planes per root.
const AL06Renderer=(()=>{
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec4 root;
 layout(location=1) in vec4 shape;
 uniform vec3 eye,rightAxis,upAxis,forwardAxis;
 uniform vec4 lens;
 uniform float clock;
 out vec2 uv;
 out float shade;
 out float glow;
 out float distanceToEye;
 layout(location=2) in vec2 corner;
 void main(){
   vec2 q=corner;
   float axis=shape.y+(gl_VertexID>=6?1.5707963:0.);
   vec3 p=root.xyz-eye;
   p.xz+=vec2(cos(axis),sin(axis))*(q.x-.5)*root.w;
   p.y+=q.y*shape.x;
   p.x+=.037*shape.x*q.y*q.y*sin(clock+root.x*.57+root.z*.39);
   if(shape.w<0.||(shape.z>=128.&&shape.z<256.&&mod(mod(shape.z,32.),6.)==5.)||(shape.z>=256.&&shape.z<384.&&mod(shape.z,32.)<25.&&mod(mod(shape.z,32.),5.)==2.)){
     // Low moss rosettes rise slightly across two intersecting planes.
     p=root.xyz-eye;
     vec2 side=vec2(cos(axis),sin(axis));
     p.xz+=(side*(q.x-.5)+vec2(-side.y,side.x)*(q.y-.5))*root.w;
     p.y+=.064+shape.x*q.y;
   }
   bool spores=shape.z>=281.&&shape.z<286.;
   if(spores){
    float cycle=fract(clock*.17+shape.y+float(gl_VertexID/6)*.5);
    p.y+=cycle*.68;
    p.x+=.18*sin(clock+shape.y+q.y);
   }
   if(shape.z>=384.&&shape.z<512.){
     float groupId=mod(mod(shape.z,32.),6.);
     if(groupId==1.||groupId==3.){
       p.xz+=vec2(.18,.085)*q.y*q.y*shape.x*sin(clock*.83+root.z*.4+q.y);
     }else if(groupId!=4.){
       // Tilt shell beds toward swimmers looking down.
       p.xz+=vec2(-sin(axis),cos(axis))*(q.y-.5)*root.w*.68;
     }
   }
   float z=dot(p,forwardAxis);
   gl_Position=vec4(dot(p,rightAxis)*lens.x,dot(p,upAxis)*lens.y,z*lens.z+lens.w,z);
   vec2 tile=vec2(mod(shape.z,16.),floor(mod(shape.z,1024.)/16.));
   tile.x+=16.*floor(shape.z/1024.);
   uv=(tile*32.+.5+vec2(q.x,1.-q.y)*31.)/vec2(2048.,2048.);
   glow=spores?.95:shape.z>=256.&&shape.z<281.&&mod(shape.z-256.,5.)==4.?.75+.2*sin(clock+root.x):0.;
   if(shape.z==385.)glow=.83;
   if(shape.z>=579.&&shape.z<637.)glow=.55+.14*sin(clock+root.x);
   if(shape.z==2048.||shape.z==2108.||shape.z==2163.)glow=.76+.16*sin(clock+root.z);
   shade=abs(shape.w)*(.68+.32*q.y);
   distanceToEye=length(p);
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec2 uv;
 in float shade;
 in float glow;
 in float distanceToEye;
 uniform sampler2D leaves;
 uniform vec3 fog;
 uniform float lightLevel,fogEnd;
 out vec4 color;
 void main(){
   vec4 c=texture(leaves,uv);
   if(c.a<.5)discard;
   float haze=smoothstep(fogEnd*.5,fogEnd,distanceToEye);
   color=vec4(mix(c.rgb*shade*max(lightLevel,glow),fog,haze),1.);
 }`
 const handles=new WeakMap()
 function compile(g){
  const program=g.createProgram()
  for(const [kind,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]){
   const shader=g.createShader(kind);g.shaderSource(shader,source);g.compileShader(shader)
   if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(shader))
   g.attachShader(program,shader);g.deleteShader(shader)
  }
  g.linkProgram(program)
  if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program))
  const vao=g.createVertexArray(),buffer=g.createBuffer(),texture=g.createTexture()
  g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffer)
  for(let i=0;i<2;i++){
   g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,32,i*16);g.vertexAttribDivisor(i,1)
  }
  // WebGL requires an active per-vertex attribute even in an instanced pass.
  const face=[0,0,1,0,1,1,0,0,1,1,0,1]
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER,new Float32Array([...face,...face]),g.STATIC_DRAW)
  g.enableVertexAttribArray(2);g.vertexAttribPointer(2,2,g.FLOAT,false,8,0)
  g.bindTexture(g.TEXTURE_2D,texture)
  for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,2048,2048,0,g.RGBA,g.UNSIGNED_BYTE,AL16.atlas())
  const u=Object.fromEntries('eye rightAxis upAxis forwardAxis lens clock leaves lightLevel fog fogEnd'.split(' ').map(k=>[k,g.getUniformLocation(program,k)]))
  const h={program,vao,buffer,texture,u}
  handles.set(g,h)
  g.canvas.addEventListener('webglcontextlost',()=>handles.delete(g),{once:true})
  return h
 }
 function draw(g,main,data,cam,basis,lens,env,range,time){
  if(!data.length)return 0
  const h=handles.get(g)||compile(g),u=h.u
  g.useProgram(h.program);g.bindVertexArray(h.vao);g.disable(g.CULL_FACE)
  g.bindTexture(g.TEXTURE_2D,h.texture)
  if(data!==h.previous){
   g.bindBuffer(g.ARRAY_BUFFER,h.buffer);g.bufferData(g.ARRAY_BUFFER,data,g.DYNAMIC_DRAW);h.previous=data
  }
  g.uniform1i(u.leaves,0);g.uniform1f(u.clock,time*.0017)
  g.uniform3fv(u.eye,cam.eye);g.uniform3fv(u.rightAxis,basis.right);g.uniform3fv(u.upAxis,basis.up);g.uniform3fv(u.forwardAxis,basis.forward)
  g.uniform4fv(u.lens,lens);g.uniform3fv(u.fog,env.fog);g.uniform1f(u.lightLevel,env.light);g.uniform1f(u.fogEnd,Math.min(58,range,env.fogRange))
  g.drawArraysInstanced(g.TRIANGLES,0,12,data.length/8)
  g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,null);g.bindTexture(g.TEXTURE_2D,null);g.useProgram(main)
  return data.length/8
 }
 return Object.freeze({vertex,fragment,draw})
})()
