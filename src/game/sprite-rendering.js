
let gl=null;
const ink=$('overlay').getContext('2d');
let inventoryTab='All', itemDetails='';
let pitch=0, lift=0, velocity=0, autorun=false, drawing=null;
const settings={fov:75,sensitivity:3,invert:false,sound:true,blood:true,reducedFX:false,stereo:true,combatVolume:75};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function elevation(loc,x,z){
 if(loc==='stairs')return -Math.floor(clamp(z-1,0,8)*2)*.19;
 if(loc==='island')return islandGround(x,z);
 if(loc==='coast')return 1.5*Math.sin((x-2)*.14)+.12*Math.sin(z*.82);
 if(loc==='town')return x>19?-.09*(x-19):0;
 if(loc==='upper'&&x>=10&&x<14&&z>=1&&z<4)return clamp(Math.floor((4-z)*2)*.19,0,.95);
 return 0;
}
function cameraY(){if(window.MaxxiaEngine?.isVeyr()&&s)return window.MaxxiaEngine.position().eye[1]-voxelOrigin(s.loc)[1];const kind=mi20ActiveKind();if(kind==='boat')return .75;if(kind==='horse')return elevation(s.loc,s.x,s.y)+1.8;if(s?.furnitureSeat19)return .98;const wet=mi12WaterEye();if(wet!==null)return wet;if(s.loc==='vault')return vaultEyeGround()+eyeLag+(keys.has('KeyC')?.63:1.14);return elevation(s.loc,s.x,s.y)+(keys.has('KeyC')?.54:.91)+lift}
const aimHeight={frontExit:1.08,leaveInn:1.08,leaveShop:1.08,leaveOffice:1.08,exit:1.08,shelter:1.08,rat:.22,chest:.38,cargo:.32,key:.16,ledger:.8,bed:.42,pile:.22};
function projection(o){if(o[0].startsWith('furniture:')){const p=mi19Record(s.inventoryState,o[0].slice(10)),dd=mi19Def(CAT,s.inventoryState.instances[p.uid]),x=p.x-s.x,z=p.z-s.y,y=p.height+dd.h*.5-cameraY(),d=x*Math.cos(s.a)+z*Math.sin(s.a);return [z*Math.cos(s.a)-x*Math.sin(s.a),y*Math.cos(pitch)-d*Math.sin(pitch),y*Math.sin(pitch)+d*Math.cos(pitch)]}
 const oid=(o[0].startsWith?.('beast:'))?'beast':(o[0].startsWith?.('legend:')||o[0].startsWith?.('religion:'))?'legend':o[0].startsWith?.('pile:')?'pile':o[0].startsWith?.('plant:')?'plant':o[0].startsWith?.('reagent:')?'reagent':o[0];
 const threshold=s.loc==='island'?island.departures[o[4]]:null;
 const x=o[1]-s.x,z=o[2]-s.y,y=(oid==='pile'||oid==='legend'&&s.loc==='vault'?o[7]:s.loc==='vault'?vault.heights[oid]??0:threshold?islandGround(threshold[0],threshold[1]):elevation(s.loc,o[1],o[2]))+(threshold?1.12:aimHeight[oid]??(oid==='legend'?.27:oid==='plant'?.48:oid==='reagent'?.55:oid==='beast'?.4:.84))-cameraY();
 const d=x*Math.cos(s.a)+z*Math.sin(s.a);
 return [z*Math.cos(s.a)-x*Math.sin(s.a),y*Math.cos(pitch)-d*Math.sin(pitch),y*Math.sin(pitch)+d*Math.cos(pitch)];
}


function init3D(){
 if(!gl){note('This build requires WebGL. Enable hardware acceleration or try another desktop browser.');return null}
 const vs=`#version 300 es
 in vec3 p;in vec3 c;in vec2 uv;
 in vec3 iCenter;in vec2 iSize;in vec4 iUV;in vec3 iTint;in vec2 iQuad;in vec3 iItemB0;in vec3 iItemB1;in vec3 iItemB2;uniform bool instanced;uniform bool posed;uniform bool itemPosed;
 uniform vec3 eye;uniform vec4 basis;uniform vec2 lens;uniform vec2 depthTerms;
 flat out vec3 dyeCode;out vec3 color;out vec2 tex;out float distanceToEye;out vec3 worldPosition;out highp vec3 vertexLight;
 ${globalThis.MaxxiaWorldLightGLSL??'vec3 worldLightAt(vec3 p){return vec3(1.);}'}

 void main(){
  vec3 pos=p;vec3 tint=c;vec2 sampleUV=uv;
  if(itemPosed){
   // Full rigid transform (including pitch and roll), not the humanoid yaw-only path.
   pos=iCenter+(iItemB0*p.x+(iItemB1*p.y+iItemB2*p.z));sampleUV=vec2(0.);
  }else if(posed){
   pos=iCenter+vec3(p.x*iSize.x-p.z*iSize.y,p.y,p.x*iSize.y+p.z*iSize.x);
   tint=iTint.x<0.?c:clamp(c*iTint,0.,1.);
  }else if(instanced){
   // Triangle order 0,1,2,0,2,3: exactly the reference CPU billboard.
   float side=iQuad.x;
   float top=iQuad.y;
   vec2 offset=vec2(-basis.y,basis.x)*(iSize.x*.5*(side*2.-1.));
   pos=iCenter+vec3(offset.x,iSize.y*top,offset.y);
   tint=iTint;sampleUV=vec2(mix(iUV.x,iUV.y,side),mix(iUV.w,iUV.z,top));
  }
  vec3 d=pos-eye;
  float forward=dot(d.xz,basis.xy);
  float depth=d.y*basis.w+forward*basis.z;
  float up=d.y*basis.z-forward*basis.w;
  float right=dot(d.xz,vec2(-basis.y,basis.x));
  gl_Position=vec4(right*lens.x,up*lens.y,depthTerms.x*depth+depthTerms.y,depth);
  dyeCode=tint;color=tint;tex=sampleUV;distanceToEye=length(d);worldPosition=pos;vertexLight=worldLightAt(pos-eye+vec3(0.,.12,0.));
 }`;
 const fs=`#version 300 es
 precision highp int;
 #ifdef GL_FRAGMENT_PRECISION_HIGH
 precision highp float;
 #else
 precision mediump float;
 #endif
 uniform vec3 fog;uniform float nightDarkness;uniform float haze;uniform float arcaneLight;uniform vec4 utilityLights[8];uniform vec3 lampTint[8];uniform bool vaulted;uniform bool textured;uniform sampler2D atlas;
 flat in vec3 dyeCode;uniform highp sampler2D dyePalette;uniform highp sampler2D materialAtlas;in vec3 color;in vec2 tex;in float distanceToEye;in vec3 worldPosition;out vec4 fragColor;
uniform highp sampler2D weatherAtlas;
 uniform vec3 eye;
 in highp vec3 vertexLight;
 ${globalThis.MaxxiaWorldLightGLSL??'vec3 worldLightAt(vec3 p){return vec3(1.);} uniform bool uLightEnabled;'}
vec3 finishArt(vec3 c,ivec2 p,int a,int b,bool fitting,bool metal){
 int f=a%6,wear=(a/6)%5,crack=(a/30)%5,seed=a/150;
 int dirt=b%5,moss=(b/5)%5,rust=(b/25)%5,burn=b/125;
 vec4 m=texelFetch(weatherAtlas,ivec2(seed%4,seed/4)*32+p,0);
 float cloud=m.r*.8+m.g*.2;
 float band=float((p.x+p.y+seed*5)%32);
 float gleam=max(0.,1.-abs(band-16.)/5.);
 float edge=float(min(min(p.x,p.y),min(31-p.x,31-p.y)));
 if(f==1)c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.32)*.83+.06;
 if(f==2)c=c*vec3(.95,.79,.62)+vec3(.10,.06,.02)*(gleam+.3);
 if(f==3)c=c*1.08+.23*gleam*gleam+.09*step(edge,1.);
 if(f==4)c=c*vec3(.9,.64,.64)+vec3(.1,.01,.01)+.32*step(.72,gleam);
 if(f==5)c=c*vec3(.52,.62,.74)+.25*step(.8,cloud+gleam*.26)+.12*gleam;
 if(wear>0){
  int scratch=int(m.b*255.+.5);
  if(edge<2.&&m.g<float(wear)*.16)c=mix(c,vec3(.87,.72,.48),.48);
  if(scratch>=130&&scratch>=256-23*wear)c=c*.43;
  else if(scratch<130&&scratch>=126-23*wear)c+=.19;
 }
 if(dirt>0){
  float dust=clamp((cloud+.12*float(p.y)/31.+.12*float(dirt)-.74)*4.,0.,1.);
  c=mix(c,vec3(.24,.175,.105)+m.g*.14,dust*.73);
 }
 if(rust>0){
  float oxide=smoothstep(.82,.97,cloud+.094*float(rust));
  c=mix(c,mix(vec3(.24,.09,.04),vec3(.82,.39,.095),m.g),oxide*(fitting?.96:metal?.80:.34));
 }
 if(moss>0){
  float growth=smoothstep(.84,.99,1.-cloud+.094*float(moss)+.08*float(p.y)/31.);
  c=mix(c,mix(vec3(.08,.16,.065),vec3(.53,.62,.22),floor(m.g*4.)*.28),growth*.86);
 }
 if(burn>0){
  float heat=smoothstep(.81,.99,cloud+.13*float(burn));
  c=mix(c,vec3(.047,.036,.033)+m.g*.071,heat);
 }
 if(crack>0){
  int line=int(m.a*255.+.5);
  if(line>=256-28*crack)c*=.18;
  else if(line<128&&line>=128-28*crack)c+=.13;
 }
 return clamp(c,0.,1.);
}
 void main(){
  vec3 fieldLight=uLightEnabled?mix(vertexLight,worldLightAt(worldPosition-eye+vec3(0.,.12,0.)),.55):vec3(1.-nightDarkness);
  vec3 utilityColor=vec3(0.);
  for(int i=0;i<8;i++){
   vec4 u=utilityLights[i];
   if(u.w>0.) utilityColor+=lampTint[i]*pow(max(0.,1.-distance(worldPosition,u.xyz)/u.w),2.);
  }
  utilityColor=min(utilityColor,vec3(1.6));
  if(textured){
   vec4 pixel=texture(atlas,tex);
   if(pixel.a<.5)discard;
   vec3 painted=pixel.rgb*color;
   if(dyeCode.x<0.){
    int code=int(dyeCode.y),mask=code/2048%8,raw=int(-1.-dyeCode.x);
    ivec2 p=ivec2(tex*vec2(textureSize(atlas,0)))%64/2;
    float lum=dot(pixel.rgb,vec3(.299,.587,.114));
    bool detail=false;
    if(mask==1)detail=(p.y>=3&&p.y<8)||(p.y>=24&&p.y<29);
    if(mask==2)detail=p.x>=9&&p.x<23&&p.y>=11&&p.y<27;
    if(mask==3)detail=distance(pixel.rgb,vec3(.259,.251,.282))<.02||distance(pixel.rgb,vec3(.902,.714,.325))<.02;
    if(mask==4)detail=lum>.52;
    int id=detail?code%2048:raw%2048;
    int surface=int(dyeCode.z*.25);
    float brightness=dyeCode.z-float(surface)*4.;
    if(surface>0){
     int n=surface-1;
     vec3 grain=texelFetch(materialAtlas,ivec2(n%32,n/32)*32+p,0).rgb;
     bool reserve=(mask==2&&detail)||((mask==1||mask==3)&&detail)||lum<.145;
     if(!reserve){
      pixel.rgb=clamp(grain*(.73+.56*lum),0.,1.);
      lum=dot(pixel.rgb,vec3(.299,.587,.114));
     }
    }
    vec3 dye=texelFetch(dyePalette,ivec2(id%256,id/256),0).rgb;
    vec3 ramp=mix(dye*min(1.,lum*2.),vec3(1.),max(0.,lum*2.-1.));
    painted=id==0?pixel.rgb:ramp;
    if(raw>=2048&&!(mask==2&&detail))painted=finishArt(painted,p,raw/2048-1,code/16384,(detail&&(mask==1||mask==3))||mask==2,surface>0&&((surface-1)%200)/20==2);
    painted*=brightness;
   }
   fragColor=vec4(mix(painted*(fieldLight+utilityColor),fog,clamp(distanceToEye*haze,.02,.82)),1.);
   return;
  }
  vec2 px=floor(mod(tex,128.)*22.);
  float noise=fract(sin(dot(mod(px,128.),vec2(17.31,63.57)))*941.17);
  vec2 tile=fract(vec2(tex.x+mod(floor(tex.y*3.),2.)*.25,tex.y)*vec2(2.,3.));
  float mortar=tex.x<0.?1.:step(.026,min(tile.x,tile.y));
  vec3 stone=color*(.79+noise*.25)*mix(.66,1.,mortar);stone*=1.+(uLightEnabled?0.:arcaneLight)*max(0.,1.-distanceToEye/12.)*.6;
  if(vaulted&&!uLightEnabled){
   float warm=exp(-.23*distance(worldPosition,vec3(7.,4.8,8.)))+exp(-.3*distance(worldPosition,vec3(25.,4.6,7.)))+exp(-.35*distance(worldPosition,vec3(3.4,1.5,17.4)));
   float cold=exp(-.15*distance(worldPosition,vec3(16.8,2.5,21.5)));
   stone*=vec3(.73,.78,.83)+warm*vec3(1.35,.74,.32)+cold*vec3(.32,.92,.91);
  }
  vec3 litStone=tex.x< -1.5?color*1.18:stone*(fieldLight+utilityColor);
  fragColor=vec4(mix(litStone,fog,clamp(distanceToEye*haze,.02,.82)),1.);
 }`;
 function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
 const program=gl.createProgram(),vertex=shader(gl.VERTEX_SHADER,vs),fragment=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(program,vertex);gl.attachShader(program,fragment);gl.linkProgram(program);gl.deleteShader(vertex);gl.deleteShader(fragment);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const uniform=Object.fromEntries(['eye','basis','lens','depthTerms','fog','nightDarkness','haze','textured','atlas','vaulted','arcaneLight','utilityLights[0]','lampTint[0]','instanced','posed','itemPosed','uWorldLight','uLightPages','uLightOcclusion','uLightEye','uLightSolar','uLightEnabled'].map(n=>[n,gl.getUniformLocation(program,n)]));
 const attrs=['p','c','uv'].map(n=>gl.getAttribLocation(program,n));
 const poseAttrs=['iCenter','iSize','iTint'].map(n=>gl.getAttribLocation(program,n)),itemAttrs=['iCenter','iItemB0','iItemB1','iItemB2'].map(n=>gl.getAttribLocation(program,n));gl.uniform1i(uniform.posed,0);gl.uniform1i(uniform.itemPosed,0);
 const d={program,uniform,attrs,poseAttrs,itemAttrs,cache:new Map(),texture:makeAtlas(),spriteBuffer:gl.createBuffer(),vao:gl.createVertexArray(),geometry:new RpgGeometryCache(gl),stats:newRpgDrawStats()};
 gl.activeTexture(gl.TEXTURE1);
 d.palette=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,d.palette);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,8,0,gl.RGBA,gl.UNSIGNED_BYTE,MaxxiaHues.palette());
 gl.uniform1i(gl.getUniformLocation(program,'dyePalette'),1);
 gl.activeTexture(gl.TEXTURE0);
 d.materialTiles=new Set();
 gl.activeTexture(gl.TEXTURE2);d.materialAtlas=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,d.materialAtlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,800,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.uniform1i(gl.getUniformLocation(program,'materialAtlas'),2);
 gl.activeTexture(gl.TEXTURE0);
 gl.activeTexture(gl.TEXTURE3);
 d.weatherAtlas=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,d.weatherAtlas);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,MaxxiaWeatherArt.masks());
 gl.uniform1i(gl.getUniformLocation(program,'weatherAtlas'),3);
 gl.activeTexture(gl.TEXTURE0);
 d.instances=globalThis.MaxxiaLegacySprites?null:createRpgInstances(gl,program);
 return d;
}
function meshRoom(loc,region){
 const m=maps[loc], data=[];
 const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
 function quad(a,b,c,d,hex,light=1,terrain=false){
  const col=rgb(hex).map(v=>v*light), length=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
  const u=length(a,b),v=length(a,d);
  for(const i of [0,1,2,0,2,3])data.push(...[a,b,c,d][i],...col,...(terrain?[-1-Math.abs([a,b,c,d][i][0]),[a,b,c,d][i][2]]:[[0,0],[u,0],[u,v],[0,v]][i]));
 }
 function box(x,y,z,w,h,l,c){
  const a=[x,y,z],b=[x+w,y,z],d=[x,y,z+l],e=[x+w,y,z+l],t=[x,y+h,z],u=[x+w,y+h,z],v=[x,y+h,z+l],q=[x+w,y+h,z+l];
  quad(t,u,q,v,c,1.12);quad(a,b,u,t,c,.86);quad(b,e,q,u,c,.72);quad(e,d,v,q,c,.95);quad(d,a,t,v,c,.79);quad(d,e,b,a,c,.62);
 }
 // Wall-mounted door relief. u runs along the wall and n points into
 // the accessible space, so the same joinery works on any of four faces.
 function mountedDoor(x,y,z,nx,nz,width=1.48,height=2.25,kind='house'){
  const panel=kind==='warehouse'?'#564b3c':kind==='tower'?'#5c5551':kind==='vault'?'#505950':'#684e38';
  const timber=kind==='vault'||kind==='tower'?'#928471':'#ad9268',iron='#404342', brass='#c7a068';
  const part=(u,v,start,w,h,depth,c)=>{
   const ax=x+nz*u+nx*start,az=z-nx*u+nz*start;
   const bx=ax+nz*w+nx*depth,bz=az-nx*w+nz*depth;
   box(Math.min(ax,bx),y+v,Math.min(az,bz),Math.abs(ax-bx),h,Math.abs(az-bz),c);
  };
  const half=width*.5;
  part(-half-.10,0,.016,width+.20,height+.12,.045,'#40392f');
  for(let i=0;i<6;i++){
   const w=width/6;
   part(-half+i*w+.013,.065,.061,w-.025,height-.14,.045,i%3===0?panel:kind==='vault'?'#62675a':i%2?'#7a5d43':'#72563e');
  }
  for(const u of [-half-.12,half-.035])part(u,0,.056,.155,height+.12,.115,timber);
  part(-half-.12,height-.01,.053,width+.24,.19,.12,timber);
  part(-half-.07,0,.057,width+.14,.067,.15,'#746957');
  for(const v of [.43,height-.52]){
   part(-half+.09,v,.109,width-.18,.075,.036,iron);
   for(const u of [-half+.16,half-.22])part(u,v+.018,.147,.035,.036,.014,'#a79573');
  }
  part(half-.36,1.04,.116,.145,.26,.040,iron);
  part(half-.34,1.16,.156,.109,.057,.06,brass);
 }
 function roof(x,z,w,d,y,c,rise=.7){
  const a=[x,y,z],b=[x+w,y,z],e=[x+w,y,z+d],f=[x,y,z+d],p=[x,y+rise,z+d*.5],q=[x+w,y+rise,z+d*.5];
  quad(a,b,q,p,c,.88);quad(p,q,e,f,c,1.1);quad(a,p,f,f,c,.8);quad(b,e,q,q,c,.8);
 }
 if(loc==='island'){
  const {x:ax,z:az,size,detail,build}=region;
  const spacing=size/detail,samples=[];
  for(let j=0;j<=detail;j++){
   samples[j]=[];
   for(let i=0;i<=detail;i++){const x=ax+i*spacing,z=az+j*spacing;samples[j][i]=[x,islandGround(x,z),z]}
  }
  for(let j=0;j<detail;j++)for(let i=0;i<detail;i++){
   const a=samples[j][i],b=samples[j][i+1],c=samples[j+1][i+1],d=samples[j+1][i],x=(a[0]+c[0])/2,z=(a[2]+c[2])/2;
   const shore=islandLand(x,z),city=cityAt(x,z),dist=roadDistance(x,z);
   const field=x<-1450&&x>-2950&&z<-1050&&z>-2100;
   const hue=city&&x>176&&x<264&&z>-44&&z<0?'#a5987f':shore<0?'#415554':shore<26?'#aaa084':city?(streetAt(x,z)?'#8c867a':'#777966'):dist<6?'#9e8c71':field?'#848259':(a[1]>106?'#626a62':'#617655');
   const shade=.90+.07*Math.sin(x*.036)*Math.cos(z*.036)+.002*(a[1]-b[1]+a[1]-d[1]);
   quad(a,b,c,d,hue,shade,true);
  }
  // Drop edge skirts behind coarser neighbours so changing detail levels cannot expose the void.
  for(let i=0;i<detail;i++)for(const [a,b] of [[samples[0][i],samples[0][i+1]],[samples[detail][i],samples[detail][i+1]],[samples[i][0],samples[i+1][0]],[samples[i][detail],samples[i+1][detail]]]){
   const drop=Math.min(56,spacing*.48+2);
   quad(a,b,[b[0],b[1]-drop,b[2]],[a[0],a[1]-drop,a[2]],'#596956',.88,true);
  }
  // Any tile can contain a north, east, south or west beach.
  if(samples.some(row=>row.some(p=>p[1]<-1.2))){
   quad([ax,-1.2,az],[ax+size,-1.2,az],[ax+size,-1.2,az+size],[ax,-1.2,az+size],'#47676c',1,true);
  }
  if(build){
   // Market Square straddles the crossroads and leaves the avenues open.
   if(ax<=206&&ax+size>206&&az<=-24&&az+size>-24){
    for(const [x,z,tint] of [[199,-26,'#8a5c4b'],[204,-26,'#b29365'],[199,-35,'#5f7770'],[204,-35,'#9c8167'],[230,-26,'#8a5c4b'],[236,-26,'#5f7770']]){
     const y=islandGround(x,z);
     for(const d of [0,2.4])for(const t of [0,1.55])box(x+d,y,z+t,.11,2.15,.11,'#695841');
     box(x,y+.72,z,2.5,.1,1.65,'#806747');
     roof(x-.22,z-.25,2.95,2.15,y+2.08,tint,.37);
    }
   }
   // Quays sit against the water and a cluster of sheds lines the fleet road.
   if(az<256&&az+size>204&&ax<441&&ax+size>300){
    const left=Math.max(ax,303),right=Math.min(ax+size,440);
    if(right>left){
     const quay=islandGround(left,211);
     box(left,quay-.33,211,right-left,.36,3,'#7d7267');
     for(let i=0;i<7;i++){const px=308+i*20;if(px<ax||px>=ax+size)continue;
      const y=islandGround(px,224)+.28;
      box(px,y-.16,213,4,.2,58,'#77634b');
      for(let j=0;j<8;j++){const zz=214+j*7.7;box(px,-1.65,zz,.23,y+1.75,.24,'#5c5146');box(px+3.72,-1.65,zz,.23,y+1.75,.24,'#5c5146')}
     }
    }
   }
   for(let cz=Math.floor(az/64);cz<Math.ceil((az+size)/64);cz++)for(let cx=Math.floor(ax/64);cx<Math.ceil((ax+size)/64);cx++){
    for(const b of island.chunks.get(cx+','+cz)||[]){
     if(b.x<ax||b.z<az||b.x>=ax+size||b.z>=az+size||Math.floor(b.x/64)!==cx||Math.floor(b.z/64)!==cz)continue;
     if(b.kind==='ruin'){const {x,z,w,d,h}=b,y=islandGround(x+w/2,z+d/2);box(x,y-3.8,z,w,h+3.8,d,b.color);continue;}const {x,z,w,d,h}=b,y=islandGround(...island.departures[b.service??'home-'+b.id].slice(0,2)),top=y+h;
     box(x,y-3.8,z,w,h+3.8,d,b.color);
     box(x-.12,top-.25,z-.13,w+.24,.26,d+.26,'#6a5c50');
     roof(x-.24,z-.24,w+.48,d+.48,top,b.roof,b.kind==='tower'?3.2:1.65+(h%1.6));
     const front=b.facing>0?z+d:z,outer=front+(b.facing>0?.021:-.081);
     mountedDoor(x+w/2,y,front,0,b.facing,b.kind==='warehouse'?1.82:1.44,2.32,b.kind);
     for(let i=0;i<Math.floor(w/3.3);i++)for(let story=1;story<=Math.min(4,Math.floor((h-.65)/2.55));story++){
      const xx=x+1.2+i*3.25,yy=y+story*2.19+.33;
      box(xx,yy,outer,.72,.96,.052,'#554a41');
      box(xx+.1,yy+.11,outer-.022,.52,.68,.092,b.kind==='tower'?'#ecd3a0':'#707f7c');
      box(xx-.08,yy-.11,outer-.03,.89,.12,.14,'#ad9a7f');
     }
     if(b.kind==='shopfront'||b.service)box(x+w/2-1.25,y+2.47,outer+(b.facing>0?0:-.52),2.5,.18,.65,b.service?'#846b43':'#5e7370');
     if(b.kind==='tower')for(let i=0;i<6;i++)box(x+i*w/6,top,z,w/12,.76,.42,'#a29884');
    }
   }
   if(ax<=-932&&ax+size>-932&&az<=15&&az+size>15){
    const g=islandGround(-932,15);
    box(-937,g-.42,11,4.6,4,8,'#77796d');
    box(-933,g+2.1,12,1.1,1.35,6,'#939387');
    box(-933,g-.2,12,1.05,2.31,1.8,'#92907e');
    box(-933,g-.2,16.35,1.05,2.31,1.65,'#92907e');
    box(-932.38,g-.32,13.75,.43,2.45,2.65,'#787b6d');
    mountedDoor(-931.95,g,15,1,0,1.72,2.25,'vault');
   }
   // Rounded sandstone headlands read in silhouette even from the road.
   if(ax<=-901&&ax+size>-901&&az<=106&&az+size>106){
    for(let i=0;i<11;i++){
     const x=-949+i*7.5,z=85+i*2.1+11*Math.sin(i*.85),y=islandGround(x,z);
     const h=5.4+i%4*1.8,w=6.8;
     box(x,y-1,z,w,h,w,'#78786d');
     roof(x,z,w,w,y+h-1,'#7c7d6b',1.8);
    }
   }
   for(let i=0;i<6;i++){
    const x=ax+((i*37+Math.abs(ax*5+az*3))%61)+1.5,z=az+((i*19+Math.abs(az*7+ax*3))%61)+1.5;
    if(cityAt(x,z)||roadDistance(x,z)<10||z>shoreline(x)-40||islandBuilding(x,z,4)||Math.hypot(x+932,z-15)<25)continue;
    const y=islandGround(x,z),h=3.1+((i+ax*az)%7+7)%7*.35;
    box(x-.14,y-.17,z-.14,.28,h*.54,.28,'#635646');
    for(let tier=0;tier<3;tier++){
     const r=1.35-tier*.26,base=y+h*(.29+tier*.18),tip=base+h*.55;
     for(let j=0;j<6;j++){
      const a=j*Math.PI/3,b=(j+1)*Math.PI/3;
      quad([x+r*Math.cos(a),base,z+r*Math.sin(a)],[x+r*Math.cos(b),base,z+r*Math.sin(b)],[x,tip,z],[x,tip,z],j%2?'#415d4d':'#4d6950',.89,true);
     }
    }
   }
  }
  return new Float32Array(data);
 }
 if(loc==='vault'){
  const brick=['#6e7166','#737467','#77786c','#727567'];
  // The cross section is a shallow elliptical barrel vault along the nave.
  const crown=x=>5.7+2.45*Math.sqrt(Math.max(0,1-((x-16)/13.4)**2));
  const tunnel=(x,z)=>z>=23&&x>=20||x>=29&&z>=15||x>=20&&x<23&&z>=21;
  const peak=z=>z>21?.24:0;
  for(let z=0;z<m.layout.length;z++)for(let x=0;x<m.layout[z].length;x++){
   if(!vault.inside(x+.5,z+.5))continue;
   const floor=(x>=12&&x<20&&z>=16&&z<20)?'#4d6966':brick[(x*13+z*3)%4];
   quad([x,-.013,z],[x+1,-.013,z],[x+1,-.013,z+1],[x,-.013,z+1],floor,.86);
   const low=tunnel(x+.5,z+.5);const a=low?2.13:crown(x)-peak(z),b=low?2.13:crown(x+1)-peak(z);
   quad([x,a,z],[x+1,b,z],[x+1,b,z+1],[x,a,z+1],'#5e625c',.83);
   for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]){
    const xx=x+.5+dx,zz=z+.5+dz;
    if(vault.inside(xx,zz)){
     if(!low&&tunnel(xx,zz)){
      const X=x+(dx===1?1:0),Z=z+(dz===1?1:0),U=X+(dx===0?1:0),V=Z+(dz===0?1:0);
      quad([X,2.13,Z],[U,2.13,V],[U,crown(U),V],[X,crown(X),Z],'#656c65');
     }
     continue
    }
    let X=x+(dx===1?1:0),Z=z+(dz===1?1:0),U=X+(dx===0?1:0),V=Z+(dz===0?1:0);
    quad([X,-.08,Z],[U,-.08,V],[U,crown(U),V],[X,crown(X),Z],brick[(x+z)%4],.9);
   }
  }
  for(const o of [...vault.solids,...vault.trim]){
   if(o.type==='railing'){
    box(o.x,o.top-.1,o.z,o.w,.1,o.d,'#b2956a');
    if(o.w>1){for(let q=.12;q<o.w;q+=1.2)box(o.x+q,o.base,o.z,.06,.51,o.d,'#766349')}
    else box(o.x,o.base,o.z,o.w,.51,.065,'#766349');
   }else{
    box(o.x,o.base,o.z,o.w,o.top-o.base,o.d,o.color);
    if(o.type==='tread')box(o.x,o.top-.045,o.z+o.d-.045,o.w,.05,.045,'#c2aa82');
    if(o.type==='bridge'){
     for(let i=0;i<o.w;i+=.52)box(o.x+i,o.top+.004,o.z,.035,.006,o.d,'#493e33');
    }
   }
  }
  mountedDoor(33,3.6,6.52,-1,0,1.56,2.23,'vault');
  if(!s.flags.open){const g=vault.gate;box(g.x,g.base,g.z,g.w,g.top-g.base,g.d,'#6e5040');for(const dy of [.3,1.22])box(g.x-.02,g.base+dy,g.z,g.w+.04,.085,g.d,'#a58c62')}
  // Stone lintels and a brick throat give each service passage a readable mouth.
  for(const [x,z,w] of [[20,22.8,3],[1,15,4],[10,3.6,7]]){
   const y=x===10?3.6:0, spring=x===10?1.57:1.25,rise=x===10?.92:.65;
   for(let i=0;i<14;i++){
    const arc=(t,r,h,d)=>[x+w*.5+Math.cos(t)*r,y+spring+Math.sin(t)*h,z+d];
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14;
    quad(arc(a,w*.5, rise,0),arc(b,w*.5,rise,0),arc(b,w*.5+.15,rise+.15,0),arc(a,w*.5+.15,rise+.15,0),'#ac9377');
    quad(arc(a,w*.5,rise,0),arc(b,w*.5,rise,0),arc(b,w*.5,rise,.25),arc(a,w*.5,rise,.25),'#786955');
   }
  }
  for(let x=21;x<32;x+=2.35){
   box(x,1.75,23,.16,.2,3,'#796746');
   box(x,0,23,.16,1.75,.12,'#796746');box(x,0,25.88,.16,1.75,.12,'#796746');
  }
  // Block-built transverse ribs spring from the pier capitals.
  for(const z of [8.3,15.9,19.75]){
   for(let i=0;i<28;i++){
    const ang=i*Math.PI/28,next=(i+1)*Math.PI/28;
    const at=(a,outer,d)=>[15.75+(11.5+(outer?.24:0))*Math.cos(a),5.55+(2+(outer?.24:0))*Math.sin(a),z+d];
    const tone=i%2?'#978775':'#8d806d';
    quad(at(ang,false,-.22),at(next,false,-.22),at(next,true,-.22),at(ang,true,-.22),tone);
    quad(at(ang,false,.22),at(next,false,.22),at(next,true,.22),at(ang,true,.22),tone,.85);
    quad(at(ang,false,-.22),at(next,false,-.22),at(next,false,.22),at(ang,false,.22),tone,.69);
   }
  }
  // Iron wheel embedded in the tailrace wall, visible from the top landing.
  const cx=16.8,cy=2.17,cz=21.42;
  for(let i=0;i<24;i++){
   const a=i*TAU/24,b=(i+1)*TAU/24;
   const ring=(t,r,d)=>[cx+Math.cos(t)*r,cy+Math.sin(t)*r,cz+d];
   quad(ring(a,1.94,0),ring(b,1.94,0),ring(b,1.62,0),ring(a,1.62,0),'#a77d4e');
   quad(ring(a,1.94,0),ring(b,1.94,0),ring(b,1.94,.5),ring(a,1.94,.5),'#765b42');
   if(i%2===0)quad(ring(a,1.8,-.12),ring(a,2.04,-.12),ring(a,2.04,.56),ring(a,1.8,.56),'#657777');
   if(i%3===0)quad(ring(a,.18,0),ring(a,1.72,0),ring(a+.10,1.72,0),ring(a+.21,.18,0),'#89806a');
  }
  box(cx-.19,cy-.19,cz-.17,.38,.38,.39,'#b38c58');
  for(let i=0;i<7;i++)box(15.25+i*.48,.3,24.8,.14,3.85,.22,'#526661');
  return new Float32Array(data);
 }

 for(let z=0;z<m.layout.length;z++)for(let x=0;x<m.layout[z].length;x++){
  const e=elevation(loc,x+.5,z+.5);
  if(m.layout[z][x]==='#'){
   if(loc==='coast'&&z===0)continue;
   const height=m.out?(z===0||z===m.layout.length-1?1:1.7+(x%3)*.17):(m.ceilingHeight??2.4)+.05;
   box(x,e-.5,z,1,height+.5,1,m.palette[(x+z)%2]);
   continue;
  }
  const color=m.out?(loc==='coast'&&z!==5?'#525d45':'#847966'):m.palette[0];
  if(loc==='stairs'||loc==='upper'&&x>=10&&x<14&&z>=1&&z<4){
   for(let j=0;j<2;j++){const zz=z+j*.5, h=elevation(loc,x+.5,zz+.25);box(x,h-.38,zz,1,.38,.5,color)}
  }else{
   const corner=(xx,zz)=>[xx,elevation(loc,xx,zz),zz];
   quad(corner(x,z),corner(x+1,z),corner(x+1,z+1),corner(x,z+1),color,.82+((x*13+z*3)%5)*.05);
  }
  if(!m.out){const h=loc==='stairs'?1.8:(m.ceilingHeight??2.4);quad([x,e+h,z],[x+1,e+h,z],[x+1,e+h,z+1],[x,e+h,z+1],'#4e534b',.72)}
 }
 if(loc==='coast'){
  const cliff='#524e50', masonry='#78665d';
  for(let i=0;i<12;i++){
   const x=2+i*2.55,h=1.9+Math.sin(i*1.3)*.73+i*.13;
   box(x,-.3,8.94,2.7,h,1.4,cliff);
   if(i%3!==0)box(x+.12,-.27,8.7,1.45,h*.59,.55,'#61595a');
  }
  for(let i=0;i<6;i++){
   const x=12.5+i*3.28,z=9.84,base=1.7;
   box(x,base,z,.42,3.45,1.06,masonry);
   if(i===5)break;
   const cx=x+1.85,radius=1.43,top=4.33;
   for(let segment=0;segment<8;segment++){
    const arc=t=>[cx+Math.cos(t)*radius,top-1.09+Math.sin(t)*1.09];
    const [xa,ya]=arc(segment*Math.PI/8),[xb,yb]=arc((segment+1)*Math.PI/8);
    quad([xa,ya,z],[xb,yb,z],[xb,5.15,z],[xa,5.15,z],masonry,.92+(segment%2)*.07);
    quad([xa,ya,z+1.06],[xb,yb,z+1.06],[xb,5.15,z+1.06],[xa,5.15,z+1.06],masonry,.75);
    quad([xa,ya,z],[xb,yb,z],[xb,yb,z+1.06],[xa,ya,z+1.06],masonry,.62);
   }
   box(x,5.15,z-.09,3.28,.21,1.24,'#8e7762');
  }
  quad([-30,-2.0,-60],[65,-2.0,-60],[65,-2.0,1],[-30,-2.0,1],'#385965',1.03);
  for(let i=0;i<7;i++){const x=29+i*.72;box(x,.2,4.3-(i%3),.62,2+(i%4)*.31,1.05,'#746a57');roof(x-.08,4.2-(i%3),.79,1.23,2.2+(i%4)*.31,'#693d37')}
  box(30,-.2,2.55,1.1,4.4,1.2,'#655b54');
  roof(29.9,2.44,1.3,1.42,4.2,'#493a39');
  box(29.985,3.5,2.46,.29,.43,.19,'#e5b26d');
  for(let i=0;i<10;i++)box(3+i*2.6,elevation(loc,3+i*2.6,1.2)-.1,1,.65,.35,.28,'#7b806f');
 }
 if(loc==='town'){
  for(const [x,w,c] of [[3,4,'#784440'],[8,4,'#54655b'],[13,6,'#524b62']]){
   box(x,0,2,w,2.18,2,'#7f7161');roof(x-.12,1.86,w+.24,2.38,2.18,c);
   for(let j=0;j<w-1;j+=2)box(x+j+.35,1.27,4.01,.39,.43,.035,'#dbad66');
  }
  box(19,0,8.15,4,.22,.32,'#745a3a');
  box(20,-.5,8.32,2.8,.14,2.3,'#465957');
  box(22.8,-.6,7.2,.22,.28,1.25,'#7c6248');for(let i=0;i<5;i++)box(19+i*.8,-.37,8.15,.13,1,.13,'#594630');
 }
 if(loc==='stairs'){
  for(let i=0;i<8;i++){
   const z=1.6+i,e=elevation(loc,2.5,z);
   box(1.04,e,z,.17,1.79,.2,'#817357');box(3.77,e,z,.17,1.79,.2,'#817357');
  }
 }
 if(loc==='upper'){
  box(10.05,.95,1.03,.12,.65,2.18,'#70654f');
  box(10.05,1.54,1.03,.13,.08,2.18,'#a98e60');
  for(let i=0;i<4;i++)box(10.05,.95,1.18+i*.58,.1,.64,.095,'#8a7351');
 }
 if(mi20FurnitureRoom(loc)){mountedDoor(7.5,0,11,0,-1,1.30,2.18,'house');if(m.things.some(o=>o[0]==='mi20RoomNext'))mountedDoor(7.5,0,1,0,1,1.30,2.18,'house');}
 if(loc==='inn')mountedDoor(7,0,3.70,-1,0,1.24,2.15,'house');
 if(m.generated){
  const o=m.things.find(t=>t[0]==='frontExit');
  mountedDoor(o[1],0,m.layout.length-1,0,-1,1.36,2.17,'house');
 }else if(['inn','shop','office'].includes(loc)){
  const o=m.things.find(t=>t[4]==='island');
  mountedDoor(1,0,o[2],1,0,1.39,2.17,'house');
 }
 return new Float32Array(data);
}
// OPT08: one reusable explicit quad, a fixed 48-byte instance record,
// one bounded streaming VBO/CPU staging plane shared by world and creature atlases.
const RPG_INSTANCE_FLOATS=12,RPG_INSTANCE_CAPACITY=1024,RPG_GEOMETRY_BYTES=8*1024*1024;
function newRpgDrawStats(){return {rpgInstances:0,rpgInstanceBytes:0,rpgLegacyBytes:0,rpgSpriteDraws:0,rpgFurnitureDraws:0,rpgFurnitureUploads:0,rpgFurnitureUploadBytes:0,rpgFurnitureHits:0,rpgFurnitureMisses:0,rpgFurnitureFallbacks:0,rpgHumanoidDraws:0,rpgHumanoidNear:0,rpgHumanoidProxy:0,rpgHumanoidTriangles:0,rpgHumanoidUploadBytes:0,rpgHumanoidFallback:0,rpgEquipmentTriangles:0,rpgEquipmentDraws:0,rpgEquipmentInstanceDraws:0,rpgEquipmentInstancedItems:0,rpgEquipmentInstanceUploadBytes:0,rpgEquipmentSharedMeshUploadBytes:0,rpgEquipmentStaticUploads:0,rpgEquipmentDynamicUploads:0,rpgEquipmentUploadBytes:0,rpgEquipmentStaticUploadBytes:0,rpgEquipmentDynamicUploadBytes:0,rpgEquipmentGpuBytes:0,rpgEquipmentItems:0,rpgEquipmentStaticItems:0,rpgEquipmentDynamicItems:0,rpgEquipmentTransformedVertices:0,rpgEquipmentCellHits:0,rpgEquipmentCellBuilds:0,rpgEquipmentRecordBytes:0,rpgEquipmentCellBytes:0,rpgActorPoseUploadBytes:0,rpgActorInstanceUploadBytes:0,rpgActorPoseCacheHits:0,rpgActorPoseDraws:0,rpgActorPoseGpuBytes:0,rpgActorPoseInstances:0,rpgActorProxyUploadBytes:0,rpgActorProxyDraws:0};}
function createRpgInstances(g,program){
 if(typeof g.drawArraysInstanced!=='function'||typeof g.vertexAttribDivisor!=='function')return null;
 const attrs=['iCenter','iSize','iUV','iTint'].map(n=>g.getAttribLocation(program,n)),corner=g.getAttribLocation(program,'iQuad');if(corner<0||attrs.some(a=>a<0))return null;
 const vao=g.createVertexArray(),buffer=g.createBuffer(),quad=g.createBuffer();if(!vao||!buffer||!quad){if(vao)g.deleteVertexArray(vao);if(buffer)g.deleteBuffer(buffer);if(quad)g.deleteBuffer(quad);return null;}
 const staging=new Float32Array(RPG_INSTANCE_CAPACITY*RPG_INSTANCE_FLOATS);
 g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,staging.byteLength,g.DYNAMIC_DRAW);
 attrs.forEach((a,i)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,[3,2,4,3][i],g.FLOAT,false,48,[0,12,20,36][i]);g.vertexAttribDivisor(a,1);});
 // A divisor-zero attribute is required for portable WebGL instancing.
 g.bindBuffer(g.ARRAY_BUFFER,quad);g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,1,1,1,1,0,0,1,1,0,0,0]),g.STATIC_DRAW);g.enableVertexAttribArray(corner);g.vertexAttribPointer(corner,2,g.FLOAT,false,8,0);g.vertexAttribDivisor(corner,0);g.bindVertexArray(null);
 return {vao,buffer,quad,staging};
}
function bindRpgLegacy(g,d,buffer){g.bindVertexArray(d.vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);d.attrs.forEach((a,i)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,i===2?2:3,g.FLOAT,false,32,[0,12,24][i]);});g.uniform1i(d.uniform.instanced,0);}
// PX08: immutable model buffers own a VAO; mocks/older adapters retain the
// original attribute binding. Array buffer binding remains explicit for uploads.
function bindRpgResident(g,d,e,create=false){if(create&&typeof g.createVertexArray==='function'&&typeof g.deleteVertexArray==='function'){
 e.vao=g.createVertexArray();if(e.vao){g.bindVertexArray(e.vao);g.bindBuffer(g.ARRAY_BUFFER,e.buffer);d.attrs.forEach((a,i)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,i===2?2:3,g.FLOAT,false,32,[0,12,24][i])});g.uniform1i(d.uniform.instanced,0);return;}}
 if(e.vao){g.bindVertexArray(e.vao);g.bindBuffer(g.ARRAY_BUFFER,e.buffer);g.uniform1i(d.uniform.instanced,0)}else bindRpgLegacy(g,d,e.buffer);
}
function deleteRpgResident(g,e,lost=false){if(!lost){if(e.buffer)g.deleteBuffer?.(e.buffer);if(e.vao)g.deleteVertexArray?.(e.vao)}}
function bindRpgAtlas(g,d,texture){if(d.weatherAtlas){g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,d.weatherAtlas)}if(d.materialAtlas){g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,d.materialAtlas)}if(d.palette){g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,d.palette)}g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,texture);g.uniform1i(d.uniform.atlas,0);g.uniform1i(d.uniform.textured,1);}
function drawRpgInstancePage(g,d,texture,count){
 if(!count)return;const i=d.instances;g.bindVertexArray(i.vao);g.bindBuffer(g.ARRAY_BUFFER,i.buffer);
 try{g.uniform1i(d.uniform.instanced,1);bindRpgAtlas(g,d,texture);g.bufferSubData(g.ARRAY_BUFFER,0,i.staging,0,count*RPG_INSTANCE_FLOATS);g.drawArraysInstanced(g.TRIANGLES,0,6,count);d.stats.rpgInstances+=count;d.stats.rpgInstanceBytes+=count*48;d.stats.rpgSpriteDraws++;}
 finally{g.uniform1i(d.uniform.instanced,0);g.bindVertexArray(d.vao);}
}
function rpgInstanceEmitter(g,d,texture){let count=0;const a=d.instances.staging;
 const flush=()=>{if(count){drawRpgInstancePage(g,d,texture,count);count=0;}};
 function emit(x,y,z,w,h,u,v,t,b,r,green,blue){const o=count*12;a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=w;a[o+4]=h;a[o+5]=u;a[o+6]=v;a[o+7]=t;a[o+8]=b;a[o+9]=r;a[o+10]=green;a[o+11]=blue;if(++count===RPG_INSTANCE_CAPACITY)flush();}emit.flush=flush;return emit;
}
function drawRpgInstanceArray(g,d,texture,records){if(records.length%12)throw Error('Invalid sprite instance record');const a=d.instances.staging;for(let offset=0;offset<records.length;offset+=a.length){const n=Math.min(a.length,records.length-offset);for(let j=0;j<n;j++)a[j]=records[offset+j];drawRpgInstancePage(g,d,texture,n/12);}}
function drawRpgLegacy(g,d,vertices,texture){if(!vertices.length)return;bindRpgLegacy(g,d,d.spriteBuffer);g.bufferData(g.ARRAY_BUFFER,vertices,g.DYNAMIC_DRAW);bindRpgAtlas(g,d,texture);g.drawArrays(g.TRIANGLES,0,vertices.length/8);d.stats.rpgLegacyBytes+=vertices.byteLength;d.stats.rpgSpriteDraws++;}

// Only the current room, selected authored dock set, and selected boat set may be
// retained. Signatures encode actual geometry dependencies (not the whole save).
// No CPU mesh copy retained; previews and oversize batches use the old transient path.
class RpgGeometryCache{
 constructor(g,budget=RPG_GEOMETRY_BYTES){this.gl=g;this.budget=budget;this.bytes=0;this.entries=new Map();this.owner=null;this.loc=null;}
 remove(slot,lost=false){const e=this.entries.get(slot);if(!e)return;deleteRpgResident(this.gl,e,lost);this.bytes-=e.bytes;this.entries.delete(slot);}
 clear(lost=false){for(const k of this.entries.keys())this.remove(k,lost);this.owner=null;this.loc=null;}
 begin(owner,loc){if(owner!==this.owner||loc!==this.loc){this.clear();this.owner=owner;this.loc=loc;}}
 draw(d,slot,key,build,transient=false,texture=null){const g=this.gl;let e=transient?null:this.entries.get(slot);if(e?.key===key){d.stats.rpgFurnitureHits++;if(e.count){bindRpgResident(g,d,e);if(texture)bindRpgAtlas(g,d,texture);else g.uniform1i(d.uniform.textured,0);g.drawArrays(g.TRIANGLES,0,e.count);d.stats.rpgFurnitureDraws++;}return;}
  if(!transient)this.remove(slot);d.stats.rpgFurnitureMisses++;const mesh=build();if(!mesh.length){if(!transient)this.entries.set(slot,{key,buffer:null,count:0,bytes:0});return;}
  const count=mesh.length/8,bytes=mesh.byteLength;let buffer=!transient&&bytes<=this.budget-this.bytes?g.createBuffer():null;const retain=!!buffer;if(!retain){buffer=d.spriteBuffer;d.stats.rpgFurnitureFallbacks++;}
  e=retain?{key,buffer,count,bytes}:null;if(e)bindRpgResident(g,d,e,true);else bindRpgLegacy(g,d,buffer);g.bufferData(g.ARRAY_BUFFER,mesh,retain?g.STATIC_DRAW:g.DYNAMIC_DRAW);d.stats.rpgFurnitureUploads++;d.stats.rpgFurnitureUploadBytes+=bytes;
  if(retain){this.entries.set(slot,e);this.bytes+=bytes;}
  if(texture)bindRpgAtlas(g,d,texture);else g.uniform1i(d.uniform.textured,0);g.drawArrays(g.TRIANGLES,0,count);d.stats.rpgFurnitureDraws++;
 }
}
// PX02: independent persistent cell VBOs for settled loose items, with a
// bounded dynamic upload ring for grabbed/falling/rotating items. No pointers
// into the dynamic staging buffer are retained after this draw.
class RpgWorldModelCache{
 constructor(g){this.gl=g;this.entries=new Map();this.bytes=0;this.frame=0;this.ring=[];this.owner=null;this.loc=null;this.limit=14*1024*1024;this.instanceModels=new Map();this.instanceBytes=0;this.instanceBuffer=null;this.instanceCapacity=0;this.instanceLimit=8*1024*1024}
 clear(lost=false){if(!lost){for(const e of this.entries.values())deleteRpgResident(this.gl,e);for(const e of this.ring)if(e)this.gl.deleteBuffer?.(e.buffer)}this.entries.clear();this.ring=[];this.bytes=0;for(const e of this.instanceModels.values())deleteRpgResident(this.gl,e,lost);this.instanceModels.clear();if(!lost&&this.instanceBuffer)this.gl.deleteBuffer(this.instanceBuffer);this.instanceBuffer=null;this.instanceBytes=0;this.instanceCapacity=0;this.owner=null;this.loc=null}
 begin(owner,loc){if(owner!==this.owner||loc!==this.loc){this.clear();this.owner=owner;this.loc=loc}this.frame++}
 draw(d,batch){
  const g=this.gl,q=d.stats,protect=new Set(batch.statics);
  g.uniform1i(d.uniform.textured,0);g.disable(g.BLEND);g.depthMask(true);
  for(const [v,e] of this.entries)if(!protect.has(v)&&this.frame-e.seen>180){deleteRpgResident(g,e);this.entries.delete(v);this.bytes-=v.byteLength}
  for(const v of batch.statics){if(!v.length)continue;let e=this.entries.get(v);
   if(!e){
    while(this.entries.size&&this.bytes+v.byteLength>this.limit){let victim;for(const [k,value] of this.entries)if(!protect.has(k)){victim=[k,value];break}if(!victim)break;const [k,value]=victim;deleteRpgResident(g,value);this.entries.delete(k);this.bytes-=k.byteLength}
    // At most 2.31 MB active geometry; this branch is defensive for external callers.
    if(this.bytes+v.byteLength>this.limit){this.dynamicDraw(d,v);continue}
    e={buffer:g.createBuffer(),seen:this.frame};bindRpgResident(g,d,e,true);g.bufferData(g.ARRAY_BUFFER,v,g.STATIC_DRAW);this.bytes+=v.byteLength;q.rpgEquipmentStaticUploads++;q.rpgEquipmentStaticUploadBytes+=v.byteLength
   }else bindRpgResident(g,d,e);
   e.seen=this.frame;this.entries.delete(v);this.entries.set(v,e);g.drawArrays(g.TRIANGLES,0,v.length/8);q.rpgEquipmentDraws++;
  }
  if(batch.dynamic.length)this.dynamicDraw(d,batch.dynamic);
  this.drawInstances(d,batch.instanced??[]);
  q.rpgEquipmentUploadBytes=q.rpgEquipmentStaticUploadBytes+q.rpgEquipmentDynamicUploadBytes+q.rpgEquipmentInstanceUploadBytes+q.rpgEquipmentSharedMeshUploadBytes;
  q.rpgEquipmentGpuBytes=this.bytes+this.ring.reduce((n,e)=>n+(e?.capacity??0),0)+this.instanceBytes+this.instanceCapacity;
  const s=batch.stats;Object.assign(q,{rpgEquipmentTriangles:s.triangles,rpgEquipmentItems:s.items,rpgEquipmentStaticItems:s.staticItems,rpgEquipmentDynamicItems:s.dynamicItems,rpgEquipmentTransformedVertices:s.transformedVertices,rpgEquipmentCellHits:s.cellHits,rpgEquipmentCellBuilds:s.cellBuilds,rpgEquipmentRecordBytes:s.recordBytes,rpgEquipmentCellBytes:s.cellBytes})
 }
 // QA02: shared local model VBOs are immutable. Each visible object supplies
 // exactly twelve floats (position plus all three orientation basis columns).
 // Unique models keep the existing cell/dynamic stream to avoid draw-call inflation.
 drawInstances(d,groups){
  const g=this.gl,q=d.stats,protect=new Set(groups.map(x=>x.local));
  for(const [v,e] of this.instanceModels)if(!protect.has(v)&&this.frame-e.seen>180){deleteRpgResident(g,e);this.instanceModels.delete(v);this.instanceBytes-=e.bytes}
  if(!groups.length)return;
  if(!canRpgItemInstances(g,d)){for(const a of groups)this.fallbackInstances(d,a);return}
  this.instanceBuffer??=g.createBuffer();
  if(!this.instanceBuffer){for(const a of groups)this.fallbackInstances(d,a);return}
  g.uniform1i(d.uniform.instanced,0);g.uniform1i(d.uniform.posed,0);g.uniform1i(d.uniform.textured,0);
  try{
   for(const group of groups){
    const {local,data,count}=group;let e=this.instanceModels.get(local);
    if(!e){
     const bytes=local.byteLength;
     while(this.instanceModels.size&&this.instanceBytes+bytes>this.instanceLimit){let victim;for(const [v,a] of this.instanceModels)if(!protect.has(v)){victim=[v,a];break}if(!victim)break;deleteRpgResident(g,victim[1]);this.instanceModels.delete(victim[0]);this.instanceBytes-=victim[1].bytes}
     if(bytes>this.instanceLimit-this.instanceBytes){g.uniform1i(d.uniform.itemPosed,0);this.fallbackInstances(d,group);continue}
     const buffer=g.createBuffer(),vao=g.createVertexArray();
     if(!buffer||!vao){if(buffer)g.deleteBuffer(buffer);if(vao)g.deleteVertexArray(vao);g.uniform1i(d.uniform.itemPosed,0);this.fallbackInstances(d,group);continue}
     e={buffer,vao,bytes,seen:this.frame};
     g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buffer);g.bufferData(g.ARRAY_BUFFER,local,g.STATIC_DRAW);
     d.attrs.forEach((a,i)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,i===2?2:3,g.FLOAT,false,32,[0,12,24][i]);g.vertexAttribDivisor(a,0)});
     this.instanceModels.set(local,e);this.instanceBytes+=bytes;q.rpgEquipmentSharedMeshUploadBytes+=bytes;
    }else{g.bindVertexArray(e.vao);this.instanceModels.delete(local);this.instanceModels.set(local,e);e.seen=this.frame}
    g.bindBuffer(g.ARRAY_BUFFER,this.instanceBuffer);
    // Orphan the modest transform buffer between groups to avoid a sync stall.
    g.bufferData(g.ARRAY_BUFFER,data,g.DYNAMIC_DRAW);this.instanceCapacity=data.byteLength;
    d.itemAttrs.forEach((a,i)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,3,g.FLOAT,false,48,i*12);g.vertexAttribDivisor(a,1)});
    g.uniform1i(d.uniform.itemPosed,1);g.drawArraysInstanced(g.TRIANGLES,0,local.length/8,count);
    q.rpgEquipmentDraws++;q.rpgEquipmentInstanceDraws++;q.rpgEquipmentInstancedItems+=count;q.rpgEquipmentInstanceUploadBytes+=data.byteLength;
   }
  }finally{g.uniform1i(d.uniform.itemPosed,0);g.bindVertexArray(d.vao)}
 }
 fallbackInstances(d,{local,data,count}){
  // Allocation failure or an unavailable instancing path never changes an
  // item's appearance: reconstruct the exact former CPU geometry.
  const out=new Float32Array(local.length*count);let o=0;
  for(let j=0;j<count;j++){const k=j*12;for(let i=0;i<local.length;i+=8){const x=local[i],y=local[i+1],z=local[i+2];for(let a=0;a<3;a++)out[o++]=data[k+a]+(data[k+3+a]*x+(data[k+6+a]*y+data[k+9+a]*z));out[o++]=local[i+3];out[o++]=local[i+4];out[o++]=local[i+5];out[o++]=0;out[o++]=0}}
  this.gl.uniform1i(d.uniform.itemPosed,0);this.dynamicDraw(d,out)
 }
 dynamicDraw(d,v){
  const g=this.gl,q=d.stats,i=this.frame%3;let e=this.ring[i];if(!e)e=this.ring[i]={buffer:g.createBuffer(),capacity:0};
  bindRpgLegacy(g,d,e.buffer);
  // One dynamic batch in normal operation. If a defensive overflow path made an
  // earlier draw this frame, orphan before reusing to avoid overwriting queued data.
  if(typeof g.bufferSubData==='function'){
   if(e.capacity<v.byteLength||e.lastFrame===this.frame){e.capacity=Math.max(e.capacity,Math.max(v.byteLength,2**Math.ceil(Math.log2(v.byteLength))));g.bufferData(g.ARRAY_BUFFER,e.capacity,g.DYNAMIC_DRAW)}
   g.bufferSubData(g.ARRAY_BUFFER,0,v)
  }else{g.bufferData(g.ARRAY_BUFFER,v,g.DYNAMIC_DRAW);e.capacity=v.byteLength}
  e.lastFrame=this.frame;g.drawArrays(g.TRIANGLES,0,v.length/8);q.rpgEquipmentDynamicUploads++;q.rpgEquipmentDynamicUploadBytes+=v.byteLength;q.rpgEquipmentDraws++
 }
}
function canRpgItemInstances(g,d){return !!d.itemAttrs?.every(a=>a>=0)&&d.itemAttrs.length===4&&d.uniform.itemPosed!=null&&typeof g.drawArraysInstanced==='function'&&typeof g.vertexAttribDivisor==='function'}
function drawRpgWorldModels(g,d,batch,owner,loc){if(!d.worldModels)d.worldModels=new RpgWorldModelCache(g);d.worldModels.begin(owner,loc);d.worldModels.draw(d,batch)}
// PX03 poses remain in model coordinates (wolf poses have baked world coordinates
// and a root delta). Only the pose delta and tint are per-instance inputs.
function canRpgActorPoses(g,d,indexed=false){return !!d.poseAttrs?.every(a=>a>=0)&&d.poseAttrs.length===3&&typeof g.drawArraysInstanced==='function'&&typeof g.vertexAttribDivisor==='function'&&(!indexed||typeof g.drawElementsInstanced==='function')}
class RpgActorPoseCache{
 constructor(g){this.gl=g;this.entries=new Map();this.bytes=0;this.limit=24*1024*1024;this.owner=null;this.loc=null;this.frame=0;this.instanceBuffer=null;this.staging=new Float32Array(0)}
 release(v,e,lost=false){if(!lost){this.gl.deleteBuffer(e.buffer);if(e.index)this.gl.deleteBuffer(e.index);this.gl.deleteVertexArray(e.vao)}this.entries.delete(v);this.bytes-=e.bytes}
 clear(lost=false){for(const [v,e] of this.entries)this.release(v,e,lost);if(this.instanceBuffer&&!lost)this.gl.deleteBuffer(this.instanceBuffer);this.instanceBuffer=null;this.owner=null;this.loc=null;this.bytes=0}
 begin(owner,loc){if(owner!==this.owner||loc!==this.loc){this.clear();this.owner=owner;this.loc=loc}this.frame++;for(const [v,e] of this.entries)if(this.frame-e.seen>180)this.release(v,e)}
 draw(d,rows){
  const g=this.gl,stats={poseBytes:0,instanceBytes:0,draws:0,hits:0,instances:0,triangles:0};
  if(!rows.length)return stats;
  const groups=new Map();
  for(const r of rows){if(!r.vertices?.length)continue;let q=groups.get(r.vertices);if(!q)groups.set(r.vertices,q={v:r.vertices,idx:r.indices??null,revision:r.revision??0,rows:[]});q.rows.push(r)}
  const protect=new Set(groups.keys()),count=[...groups.values()].reduce((n,q)=>n+q.rows.length,0),len=count*8;
  if(this.staging.length<len)this.staging=new Float32Array(2**Math.ceil(Math.log2(Math.max(1,len))));
  let o=0;for(const q of groups.values()){q.start=o*4;for(const r of q.rows){const [x,y,z]=r.p,t=r.tint??[-1,-1,-1];this.staging[o++]=x;this.staging[o++]=y;this.staging[o++]=z;this.staging[o++]=Math.cos(r.yaw);this.staging[o++]=Math.sin(r.yaw);this.staging[o++]=t[0];this.staging[o++]=t[1];this.staging[o++]=t[2]}}
  this.instanceBuffer??=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.instanceBuffer);g.bufferData(g.ARRAY_BUFFER,this.staging.subarray(0,len),g.DYNAMIC_DRAW);stats.instanceBytes=len*4;
  g.uniform1i(d.uniform.instanced,0);g.uniform1i(d.uniform.posed,1);g.uniform1i(d.uniform.textured,0);g.disable(g.BLEND);g.depthMask(true);
  try{
   for(const q of groups.values()){const {v,idx,revision}=q;let e=this.entries.get(v),retain=true;
    if(!e){
     const bytes=v.byteLength+(idx?.byteLength??0);
     while(this.entries.size&&this.bytes+bytes>this.limit){let victim;for(const [k,a] of this.entries)if(!protect.has(k)){victim=[k,a];break}if(!victim)break;this.release(...victim)}
     retain=this.bytes+bytes<=this.limit;
     e={vao:g.createVertexArray(),buffer:g.createBuffer(),index:idx?g.createBuffer():null,bytes,revision,seen:this.frame};
     g.bindVertexArray(e.vao);g.bindBuffer(g.ARRAY_BUFFER,e.buffer);g.bufferData(g.ARRAY_BUFFER,v,idx?g.DYNAMIC_DRAW:g.STATIC_DRAW);stats.poseBytes+=v.byteLength;
     d.attrs.forEach((a,i)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,i===2?2:3,g.FLOAT,false,32,[0,12,24][i]);g.vertexAttribDivisor(a,0)});
     if(idx){g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e.index);g.bufferData(g.ELEMENT_ARRAY_BUFFER,idx,g.STATIC_DRAW);stats.poseBytes+=idx.byteLength}
     if(retain){this.entries.set(v,e);this.bytes+=bytes}
    }else{
     g.bindVertexArray(e.vao);
     if(e.revision!==revision){g.bindBuffer(g.ARRAY_BUFFER,e.buffer);if(typeof g.bufferSubData==='function')g.bufferSubData(g.ARRAY_BUFFER,0,v);else g.bufferData(g.ARRAY_BUFFER,v,g.DYNAMIC_DRAW);stats.poseBytes+=v.byteLength;e.revision=revision}
     else stats.hits++;
     e.seen=this.frame;this.entries.delete(v);this.entries.set(v,e)
    }
    g.bindBuffer(g.ARRAY_BUFFER,this.instanceBuffer);d.poseAttrs.forEach((a,i)=>{g.enableVertexAttribArray(a);g.vertexAttribPointer(a,[3,2,3][i],g.FLOAT,false,32,q.start+[0,12,20][i]);g.vertexAttribDivisor(a,1)});
    if(idx)g.drawElementsInstanced(g.TRIANGLES,idx.length,g.UNSIGNED_INT,0,q.rows.length);else g.drawArraysInstanced(g.TRIANGLES,0,v.length/8,q.rows.length);
    stats.draws++;stats.instances+=q.rows.length;stats.triangles+=(idx?idx.length/3:v.length/24)*q.rows.length;
    if(!retain){g.deleteBuffer(e.buffer);if(e.index)g.deleteBuffer(e.index);g.deleteVertexArray(e.vao)}
   }
  }finally{g.uniform1i(d.uniform.posed,0);g.uniform1i(d.uniform.instanced,0);g.bindVertexArray(d.vao)}
  Object.assign(d.stats,{rpgActorPoseUploadBytes:(d.stats.rpgActorPoseUploadBytes??0)+stats.poseBytes,rpgActorInstanceUploadBytes:(d.stats.rpgActorInstanceUploadBytes??0)+stats.instanceBytes,rpgActorPoseCacheHits:(d.stats.rpgActorPoseCacheHits??0)+stats.hits,rpgActorPoseDraws:(d.stats.rpgActorPoseDraws??0)+stats.draws,rpgActorPoseGpuBytes:this.bytes,rpgActorPoseInstances:(d.stats.rpgActorPoseInstances??0)+stats.instances});
  return stats
 }
}
function beginRpgActorFrame(g,d,owner,loc){if(!canRpgActorPoses(g,d))return;if(!d.actorPoses)d.actorPoses=new RpgActorPoseCache(g);d.actorPoses.begin(owner,loc)}
function drawRpgActorPoses(g,d,models){if(!d.actorPoses){d.actorPoses=new RpgActorPoseCache(g);d.actorPoses.begin(s,s.loc)}return d.actorPoses.draw(d,models)}
// Many distant civilian proxies are cheap, differently coloured 108-triangle
// bodies. Avoid 192 separate draws by using one scalar dynamic batch once the
// number of unique proxies exceeds the pose-instancing sweet spot.
function drawRpgActorProxyBatch(g,d,models){
 const total=models.reduce((n,r)=>n+r.vertices.length,0);if(!total)return {bytes:0,draws:0};
 if(!d.actorProxyStaging||d.actorProxyStaging.length<total)d.actorProxyStaging=new Float32Array(2**Math.ceil(Math.log2(total)));
 const out=d.actorProxyStaging;let o=0;
 for(const {vertices:v,p,yaw} of models){const c=Math.cos(yaw),s=Math.sin(yaw);for(let i=0;i<v.length;i+=8){const x=v[i],z=v[i+2];out[o++]=p[0]+x*c-z*s;out[o++]=p[1]+v[i+1];out[o++]=p[2]+x*s+z*c;out[o++]=v[i+3];out[o++]=v[i+4];out[o++]=v[i+5];out[o++]=v[i+6];out[o++]=v[i+7]}}
 d.actorProxyBuffer??=g.createBuffer();bindRpgLegacy(g,d,d.actorProxyBuffer);g.uniform1i(d.uniform.posed,0);g.uniform1i(d.uniform.textured,0);g.disable(g.BLEND);g.depthMask(true);g.bufferData(g.ARRAY_BUFFER,out.subarray(0,total),g.DYNAMIC_DRAW);g.drawArrays(g.TRIANGLES,0,total/8);
 d.stats.rpgActorProxyUploadBytes=total*4;d.stats.rpgActorProxyDraws=1;return {bytes:total*4,draws:1}
}
function drawRpgFurnishings(g,d){
 const cache=d.geometry;cache.begin(s,s.loc);
 if(mi20FurnitureRoom(s.loc)){
  const st=s.inventoryState,preview=page==='mi19Place'&&!!mi19Preview,records=mi20RoomRecords(st);
  // Immutable template definitions determine dimensions/wood/cloth. Geometry is
  // room-local and does not sample voxel support, so native terrain edits do not
  // alter these meshes. Preview validity is live and intentionally not cached.
  const key=JSON.stringify(records.map(p=>{const x=st.instances[p.uid];return [p.uid,p.mapId,p.x,p.z,p.height,p.rot,p.parent,x?.templateId,x?.materialId,!!x?.metadata?.furniture19?.lit,globalThis.MaxxiaEquipment?.propDefinitions?.[x?.templateId]?globalThis.MaxxiaEquipment.propSignature(x,true):null];}));
  cache.draw(d,'room',key,()=>mi19Mesh(records));
  if(preview)cache.draw(d,'roomPreview','preview',()=>mi19Mesh([mi19Preview]),true);
 }
 if(s.loc==='island'&&!utFlat()){
  const {docks,boats}=mi20MeshSelection();
  cache.draw(d,'docks',docks.map(q=>q.id).join(','),()=>mi20Mesh(docks,[]));
  const key=JSON.stringify(boats.map(({a,x,rot})=>[a.uid,a.x,a.z,x.templateId,x.materialId,rot]));
  cache.draw(d,'boats',key,()=>mi20Mesh([],boats));
 }else{cache.remove('docks');cache.remove('boats')}
}
function drawRpgFurnitureSprites(g,d,texture){
 if(!mi20FurnitureRoom(s.loc))return;
 const st=s.inventoryState,preview=page==='mi19Place'&&!!mi19Preview;
 const records=mi20RoomRecords(st).filter(p=>{const def=mi19Def(CAT,st.instances[p.uid]);return def&&!['bed','table','chair','pillow','altar','font'].includes(def.kind)&&!globalThis.MaxxiaEquipment?.propDefinitions?.[st.instances[p.uid]?.templateId];});
 // Fixed rugs/wall art never depend on camera yaw. The remaining legacy
 // textured furniture tail is cached until a relevant yaw or visual change.
 let facing=false;
 const key=JSON.stringify([records.map(p=>{const x=st.instances[p.uid],def=mi19Def(CAT,x);if(def.kind!=='rug'&&def.kind!=='skin'&&def.anchor!=='wall')facing=true;return [p.uid,p.x,p.z,p.height,p.rot,MI.alias(CAT,x),!!x.metadata.furniture19?.lit,x.templateId];}),facing?s.a:null]);
 d.geometry.draw(d,'roomSprites',key,()=>{const result=[];mi19SpriteMesh(result,records);return new Float32Array(result);},false,texture);
 if(preview)d.geometry.draw(d,'roomSpritePreview','preview',()=>{const result=[];mi19SpriteMesh(result,[mi19Preview]);return new Float32Array(result);},true,texture);
}
function disposeRpgDrawing(g,d,lost=false){if(!d||d.disposed)return;d.disposed=true;lost=lost||!g||!!g.isContextLost?.();d.geometry?.clear(lost);d.worldModels?.clear(lost);d.actorPoses?.clear(lost);if(lost)return;
 if(d.instances){g.deleteBuffer(d.instances.buffer);g.deleteBuffer(d.instances.quad);g.deleteVertexArray(d.instances.vao);}if(d.wolfIndexBuffer)g.deleteBuffer(d.wolfIndexBuffer);if(d.actorProxyBuffer)g.deleteBuffer(d.actorProxyBuffer);g.deleteBuffer(d.spriteBuffer);g.deleteVertexArray(d.vao);g.deleteTexture(d.texture);if(d.utWebTexture)g.deleteTexture(d.utWebTexture);if(d.weatherAtlas)g.deleteTexture(d.weatherAtlas);if(d.materialAtlas)g.deleteTexture(d.materialAtlas);if(d.palette)g.deleteTexture(d.palette);g.deleteProgram(d.program);for(const e of d.cache.values())g.deleteBuffer(e[0]);d.cache.clear();
}
