from PIL import Image
import zipfile,io,base64,json,random,math
from pathlib import Path

assets=Path('assets/wilds')
png={p.name:p.read_bytes() for p in assets.glob('*.png')}
# Declared CC0 textures in the supplied archive, no code or schematics.

def load(name):
 im=Image.open(io.BytesIO(png[name])).convert('RGBA')
 return im.resize((16,16),Image.Resampling.NEAREST)
leaf=load('awuuwa_biomes_tropical_rainforest_leaves.png')
blue=load('awuuwa_biomes_blue_leaves.png')
red=load('awuuwa_biomes_red_maple_leaves.png')
fungal=load('awuuwa_biomes_fungi_forest_leaves.png')
ground=load('awuuwa_biomes_pasture_grass.png')
tall=load('awuuwa_biomes_tallgrass_light.png')
textures={}; rng=random.Random(22111)
def color(hex):return tuple(int(hex[i:i+2],16) for i in (0,2,4))
def raster(name,cb):
 im=Image.new('RGBA',(16,16));im.putdata([cb(x,y) for y in range(16) for x in range(16)])
 textures[name]=im
def leaftex(name,hex,src=leaf,style='broad'):
 base=color(hex)
 def px(x,y):
  R,G,B,A=src.getpixel((x,y))
  # leaf textures are genuinely cut out, not translucent polygons.
  if style=='needle':
   # staggered forked needle fans, with irregular holes and dark branch lines
   xx=(x+((y//4)*3))%8; yy=y%8
   on=(abs(xx-3.5)<=max(.45,(7-yy)*.52) and (xx+yy)%3!=1) or (xx in (3,4) and yy<7)
   A=255 if on or (A and (x*11+y*7)%5<3) else 0
  elif style=='frond':
   # diagonal paired leaflets along the rachis
   a=(x-y*0.55)%8; on=(a<1.2 or (a<6.6 and (y+int(a*1.65))%5<3))
   A=255 if on else 0
  elif style=='sparse': A=255 if A and (x*17+y*31)%7>1 else 0
  elif style=='fern':
   dx=abs(x-7.5);on=(dx<1 or (dx<7-y*.32 and (y+int(dx*1.1))%4<2))
   A=255 if on else 0
  elif style=='hanging': A=255 if A and ((x//2+y//6)%4!=0) else 0
  tone=.76+(max(R,G,B)/255)*.44+((x*13+y*19)%7-3)*.025
  return (*[max(0,min(255,round(v*tone))) for v in base],255 if A>127 else 0)
 raster(name,px)
for name,hex,src,style in [
 ('oak','76984a',leaf,'broad'),('maple','bd6333',red,'broad'),('birch','a9bd55',leaf,'sparse'),('willow','82a75e',leaf,'hanging'),
 ('pine','365c45',leaf,'needle'),('spruce','285f55',leaf,'needle'),('frost','8aa7ae',blue,'needle'),('redwood','466c49',leaf,'needle'),
 ('jungle','258747',leaf,'broad'),('palm','78a948',leaf,'frond'),('bamboo','a4b75d',leaf,'frond'),('mangrove','487d55',leaf,'hanging'),
 ('acacia','a3ad56',leaf,'sparse'),('amber','d7ac42',leaf,'broad'),('gloam','326a64',fungal,'hanging'),('fungal','418f91',fungal,'broad'),
 ('ghost','9fabb6',blue,'sparse'),('sky','75bbcb',blue,'broad'),('violet','a76cc7',blue,'broad'),('cypress','42736a',leaf,'needle'),('resin','c97e48',red,'broad'),
 ('gold','d5bc55',leaf,'broad'),('fern','5b9846',leaf,'fern'),('dryfern','ac9a52',leaf,'fern'),('bluefern','7facb3',blue,'fern'),('violetfern','9b7cd0',blue,'fern')]:
 leaftex(name,hex,src,style)
# Grass retains the shaped blade geometry; texture is the CC0 cutout grass mask.
for name,hex in [('grass','86ad55'),('drygrass','baa465'),('frostgrass','a1b9b4'),('sporegrass','65a69b'),('goldgrass','c3a951'),('violetgrass','af78ca')]:
 leaftex(name,hex,ground,'broad')
# Bark, fungal caps and crystal surfaces are opaque, with native pixel relief.
for name,hex,form in [('oakbark','6d5036','bark'),('birchbark','c7c2a5','birch'),('pinebark','554236','bark'),('redwoodbark','8d5233','bark'),('palmbark','9a8057','palm'),('bamboobark','9ba65a','bamboo'),('mangrovebark','5e6350','bark'),('fungalstem','c3b2aa','stem'),('amberbark','a16d31','bark'),('deadbark','77716c','bark'),('skybark','af9e8c','birch'),('violetbark','7970a0','bark'),('cactus','92a04a','bark'),('crystal','a67ad4','crystal')]:
 base=color(hex)
 def px(x,y,base=base,form=form):
  n=(x*7+y*11+x*y*3)%19-9
  if form=='bark': n+=(-38 if (x+((y//5)%2))%5==0 else 13 if x%5==1 else 0)
  if form=='birch': n+=(-70 if y%6==0 and (x+y)%7<3 else 10)
  if form in ('palm','bamboo'): n+=(-42 if y%5==0 else 8)
  if form=='stem': n+=(-19 if x%4==0 else 7)
  if form=='crystal':n+=32 if (x+y*2)%9==0 else -18 if x%6==0 else 0
  return (*[max(0,min(255,v+n)) for v in base],255)
 raster(name,px)
for name,src, tint in [('redcap','awuuwa_biomes_red_mushroom.png',None),('browncap','awuuwa_biomes_brown_mushroom.png',None),('bluecap','awuuwa_biomes_red_mushroom.png',(80,142,199)),('purplecap','awuuwa_biomes_red_mushroom.png',(164,87,190)),('goldcap','awuuwa_biomes_brown_mushroom.png',(215,169,67))]:
 im=load(src)
 if tint:
  def change(pixel):
   r,g,b,a=pixel
   if max(r,g,b)-min(r,g,b)<22 and max(r,g,b)>155:return pixel
   f=.55+max(r,g,b)/255*.6;return (*[min(255,round(v*f)) for v in tint],255)
  im.putdata([change(p) for p in im.getdata()])
 textures[name]=im
for name,hex in [('wildflower','e8ca71'),('ghostflower','c1d8e6'),('redflower','e17777'),('violetflower','ce93e7'),('blueflower','82b8dd')]:
 leaftex(name,hex,load('awuuwa_biomes_fungi_forest_flower_1.png'),'broad')
# Soil-only microtexture from the mod, tinted by the world province.
for name,src in [('mycelialsoil','awuuwa_biomes_dirt_with_fungi_forest_grass.png'),('rainforestsoil','awuuwa_biomes_dirt_with_tropical_rainforest_grass.png'),('outbacksoil','awuuwa_biomes_outback_grass.png'),('digisoil','awuuwa_biomes_scifi_biome_digisoil.png')]:
 textures[name]=load(src)
keys=list(textures);data=b''.join(im.tobytes() for im in textures.values())
Path('src/engine/living-wilds-textures.mjs').write_text('// Native RGBA texture array; source textures from Awuuwa Biomes 0.4.4 (CC0); palette derivatives and bark are original.\nexport const WILD_TEXTURE_START=256;\nexport const WILD_TEXTURE_KEYS=Object.freeze('+json.dumps(keys)+');\nexport const WILD_TEXTURE_LOOKUP=Object.freeze(Object.fromEntries(WILD_TEXTURE_KEYS.map((k,i)=>[k,WILD_TEXTURE_START+i])));\nexport const wildLayer=key=>WILD_TEXTURE_LOOKUP[key]??WILD_TEXTURE_LOOKUP.oak;\nconst PACKED='+json.dumps(base64.b64encode(data).decode())+';\nexport function wildTextureData(){return {size:16,layers:WILD_TEXTURE_KEYS.length,data:Uint8Array.from(atob(PACKED),c=>c.charCodeAt(0))}}\n')
# contact sheet for inspection
sheet=Image.new('RGBA',(16*8*6,24*8*math.ceil(len(keys)/6)),(51,62,65,255))
from PIL import ImageDraw, ImageFont
d=ImageDraw.Draw(sheet)
for i,(name,im) in enumerate(textures.items()):
 x=i%6*128;y=i//6*192
 sheet.alpha_composite(im.resize((128,128),Image.Resampling.NEAREST),(x,y))
 d.text((x+3,y+132),name,fill=(255,255,255,255))
sheet.convert('RGB').save('../wilds_texture_sheet.png')
print(len(keys),'texture layers',len(data),'bytes')
