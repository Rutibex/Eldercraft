import ctypes as C, os, json, math, sys
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
root=Path(__file__).resolve().parents[1];os.chdir(root.parent)
os.environ['EGL_PLATFORM']='surfaceless';os.environ['LIBGL_ALWAYS_SOFTWARE']='1'
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2')
I=C.c_int;U=C.c_uint;F=C.c_float;P=C.c_void_p
def defn(lib,name,restype,*args):
 f=getattr(lib,name);f.restype=restype;f.argtypes=list(args);return f
get=defn(E,'eglGetDisplay',P,P)
init=defn(E,'eglInitialize',U,P,C.POINTER(I),C.POINTER(I))
choose=defn(E,'eglChooseConfig',U,P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I))
ctx=defn(E,'eglCreateContext',P,P,P,P,C.POINTER(I))
surface=defn(E,'eglCreatePbufferSurface',P,P,P,C.POINTER(I))
make=defn(E,'eglMakeCurrent',U,P,P,P,P)
bind=defn(E,'eglBindAPI',U,U);err=defn(E,'eglGetError',U)
d=get(None);a=I();b=I();assert init(d,C.byref(a),C.byref(b)),hex(err());assert bind(0x30A0)
cf=P();n=I();attrs=(I*15)(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3025,24,0x3038,0x3038,0x3038)
assert choose(d,attrs,C.byref(cf),1,C.byref(n)) and n.value
W,H=1400,800
su=surface(d,cf,(I*5)(0x3057,W,0x3056,H,0x3038));co=ctx(d,cf,None,(I*3)(0x3098,3,0x3038));assert su and co and make(d,su,su,co),hex(err())
getstr=defn(G,'glGetString',C.c_char_p,U);print('GLES',getstr(0x1F02),getstr(0x1F01))
def gl(name,rt,*args):return defn(G,'gl'+name,rt,*args)
create=gl('CreateShader',U,U);source=gl('ShaderSource',None,U,I,C.POINTER(C.c_char_p),C.POINTER(I));compile=gl('CompileShader',None,U);getsh=gl('GetShaderiv',None,U,U,C.POINTER(I));shlog=gl('GetShaderInfoLog',None,U,I,C.POINTER(I),C.c_char_p)
cp=gl('CreateProgram',U);attach=gl('AttachShader',None,U,U);link=gl('LinkProgram',None,U);getpr=gl('GetProgramiv',None,U,U,C.POINTER(I));plog=gl('GetProgramInfoLog',None,U,I,C.POINTER(I),C.c_char_p)
def program(vert,frag):
 p=cp()
 for kind,n in [(0x8B31,vert),(0x8B30,frag)]:
  sh=create(kind);s=Path('lw07-'+n+'.glsl').read_bytes();sp=C.c_char_p(s);source(sh,1,C.byref(sp),None);compile(sh);ok=I();getsh(sh,0x8B81,C.byref(ok))
  if not ok.value:
   log=C.create_string_buffer(16000);shlog(sh,16000,None,log);raise RuntimeError(n+' '+str(log.value))
  attach(p,sh)
 link(p);ok=I();getpr(p,0x8B82,C.byref(ok))
 if not ok.value:
  log=C.create_string_buffer(16000);plog(p,16000,None,log);raise RuntimeError(str(log.value))
 print('compiled + linked',vert,frag)
 return p
p=program('baseVert','baseFrag');program('lightVert','lightFrag');program('growthVert','growthFrag')
use=gl('UseProgram',None,U);use(p)
loc=gl('GetUniformLocation',I,U,C.c_char_p)
u1i=gl('Uniform1i',None,I,I);u1f=gl('Uniform1f',None,I,F);u2f=gl('Uniform2f',None,I,F,F);u3f=gl('Uniform3f',None,I,F,F,F)
def ui(n,v):u1i(loc(p,n.encode()),v)
def uf(n,v):u1f(loc(p,n.encode()),v)
def u2(n,v):u2f(loc(p,n.encode()),*v)
def u3(n,v):u3f(loc(p,n.encode()),*v)
genTex=gl('GenTextures',None,I,C.POINTER(U));active=gl('ActiveTexture',None,U);bindTex=gl('BindTexture',None,U,U);tex3=gl('TexImage3D',None,U,I,I,I,I,I,I,U,U,P);param=gl('TexParameteri',None,U,U,I)
preview=json.load(open('lw07-preview-data.json'))
for unit,name,layers in [(0,'base',preview['base']),(7,'flora',preview['flora'])]:
 active(0x84C0+unit);tex=U();genTex(1,C.byref(tex));bindTex(0x8C1A,tex);raw=Path('lw07-'+name+'.rgba').read_bytes();buf=C.create_string_buffer(raw);tex3(0x8C1A,0,0x8058,16,16,layers,0,0x1908,0x1401,C.cast(buf,P))
 for opt in [0x2800,0x2801]:param(0x8C1A,opt,0x2600)
 for opt in [0x2802,0x2803]:param(0x8C1A,opt,0x2901)
ui('uTex',0);ui('uWildTex',7);uf('uWildGround',-1);ui('uRelativeEnabled',0);ui('uProvinceEnabled',0);ui('uFlameCount',0);uf('uLight',1.05);uf('uRange',120);u3('uFog',(.58,.77,.91))
clear=gl('Clear',None,U);clearcol=gl('ClearColor',None,F,F,F,F);view=gl('Viewport',None,I,I,I,I);enable=gl('Enable',None,U);disable=gl('Disable',None,U)
genVA=gl('GenVertexArrays',None,I,C.POINTER(U));bindVA=gl('BindVertexArray',None,U);gen=gl('GenBuffers',None,I,C.POINTER(U));bb=gl('BindBuffer',None,U,U);bd=gl('BufferData',None,U,C.c_ssize_t,P,U);ena=gl('EnableVertexAttribArray',None,U);vap=gl('VertexAttribPointer',None,U,I,U,U,I,P);draw=gl('DrawElements',None,U,I,U,P)
view(0,0,W,H);clearcol(.58,.77,.91,1);enable(0x0B71);enable(0x0B44);clear(0x4100)
eye=(-15,12,-12);target=(0,19,8);dx,dy,dz=[target[i]-eye[i] for i in range(3)];yaw=math.atan2(dz,dx);pitch=math.atan2(dy,math.hypot(dx,dz));c=math.cos(pitch);s=math.sin(pitch);a=math.cos(yaw);b=math.sin(yaw)
u3('uEye',eye);u3('uForward',(a*c,s,b*c));u3('uRight',(-b,0,a));u3('uUp',(-a*s,c,-b*s));u2('uScale',(1/(math.tan(math.pi/6)*W/H),1/math.tan(math.pi/6)));near=.06;far=150;u2('uDepth',((far+near)/(far-near),-2*far*near/(far-near)))
for m in preview['meshes']:
 v=Path(m['name']+'.v').read_bytes();i=Path(m['name']+'.i').read_bytes();vbuf=C.create_string_buffer(v);ibuf=C.create_string_buffer(i)
 va=U();genVA(1,C.byref(va));bindVA(va);bs=(U*2)();gen(2,bs);bb(0x8892,bs[0]);bd(0x8892,len(v),C.cast(vbuf,P),0x88E4);bb(0x8893,bs[1]);bd(0x8893,len(i),C.cast(ibuf,P),0x88E4)
 for a,n,offset in [(0,3,0),(1,3,12),(2,2,24),(3,1,32)]:ena(a);vap(a,n,0x1406,0,36,P(offset))
 u3('uOrigin',m['origin']);draw(4,m['indices'],0x1405,None)
read=gl('ReadPixels',None,I,I,I,I,U,U,P);buf=C.create_string_buffer(W*H*4);read(0,0,W,H,0x1908,0x1401,C.cast(buf,P));im=Image.frombytes('RGBA',(W,H),buf.raw).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB')
print('gl error',hex(gl('GetError',U)()));im.save(root/'LW07_NATIVE_FOLIAGE_CLOSEUP.png')
