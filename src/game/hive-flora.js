// AL15 • Three provincial floras. Each 32 px sprite has four independent stages.
const AL15=(()=>{
 const provinces=['Amber Hives','Sepulchral Marches','Pale Crown']
 const all=MaxxiaData.AL01.ingredients.filter(r=>/^AL-F0[789]-/.test(r.id))
 const forms=['bellwort','briar','plumcap','needlegrass','buckleroot','lichen','hazel','resin','cupmoss','thorn','puffball','salt']
 const icons=[['wax candle','dronebread'],['wakebell','mourning veil'],['thawstar','hearth moss']]
 const pigments=[[0xffbb38,0xff8e1f,0xffd84b,0xf26126,0xec9934],[0xb790f2,0x63dbbb,0xed748f,0xe5cedb,0xa2b27a],[0x82ddff,0xa396f3,0x408ef1,0x72f6dd,0xd3edfc]]
 const rows=[]
 for(const v of all){
  const p=provinces.indexOf(v.province),j=Number(v.id.slice(-2))-1,b=Math.floor(j/12),k=j%12
  if(p&&k===11)continue
  const kind=j<2?icons[p][k]:forms[k],mat=['lichen','cupmoss','hearth moss'].includes(kind)
  const tall=['wax candle','briar','hazel','resin','thorn','mourning veil'].includes(kind)
  rows.push({id:v.id,displayName:v.name,alias:v.id,p,b,kind,mat,h:mat?.15:tall?1.35:p===2?.69:.9,w:tall?1.26:mat?1.15:.93,
   weightGrams:kind==='salt'?60:tall?45:25,respawnHours:kind==='salt'?96:tall?72:mat?36:24+b*6,
   seasons:mat||['salt','resin'].includes(kind)?[0,1,2,3]:p===2?[0,2,3]:p===1&&b>=2?[1,2,3]:[0,1,2],
   verb:kind==='resin'?'Tap resin':mat?'Scrape sample':kind==='dronebread'?'Lift comb':kind==='buckleroot'?'Dig root':'Harvest'})
 }
 const shade=(c,f)=>[16,8,0].reduce((v,n)=>v|(Math.min(255,Math.round((c>>n&255)*f))<<n),0)
 function cell(i,stage){
  return growVariant(rows[i],stage,baseCell(i,stage))
 }
 function baseCell(i,stage){
  const {p,b,kind:k,mat}=rows[i],a=new Uint32Array(1024)
  const c=stage===1?0x887368:pigments[p][b],lo=shade(c,.49),hi=shade(c,1.45)
  const g=stage===1?0x836544:[0x9caa38,0x567d72,0x36849c][p],d=shade(g,.5),l=shade(g,1.47)
  const white=[0xfff4ba,0xf8ebde,0xf1ffff][p],wood=[0x924719,0x5a435c,0x476084][p]
  function dot(x,y,col){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=col}
  function line(x,y,u,v,col){
   const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
   for(let j=0;j<=n;j++)dot(x+(u-x)*j/n,y+(v-y)*j/n,col)
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++)for(let m=-w;m<=w;m++)if(m*m/w/w+j*j/h/h<=1)dot(x+m,y+j,col)
  }
  function comb(x,y,r){
   for(let j=-r;j<=r;j++){
    const w=Math.min(r,Math.floor(1.5*r-Math.abs(j)))
    line(x-w,y+j,x+w,y+j,j===-r?hi:j===r?lo:c)
    if(Math.abs(j)<r-1)line(x-w+1,y+j,x+w-1,y+j,lo)
   }
   dot(x-1,y-1,white)
  }
  function ice(x,y,r){
   for(let j=0;j<6;j++){
    const t=Math.PI*j/3+b*.18
    line(x,y,x+Math.sin(t)*r,y+Math.cos(t)*r,j%2?c:hi)
   }
   dot(x,y,white)
  }
  function bell(x,y,r){
   for(let j=0;j<=r;j++){
    const w=1+Math.floor(j*j/r)
    line(x-w,y+j,x+w,y+j,c);dot(x-w,y+j,hi);dot(x+w,y+j,lo)
   }
   for(let j=-1;j<=1;j++)line(x+j*2,y+r,x+j*2,y+r+2-j%2,white)
  }
  function jewel(x,y,r){
   if(!p)comb(x,y,r)
   else if(p===1)bell(x,y-r,r)
   else ice(x,y,r+1)
  }
  function leaf(x,y,s,r){
   for(let j=0;j<r;j++){
    const h=Math.round(Math.sin(j*Math.PI/r)*r*(p===2?.17:.32)),v=y+(p===1?.45:-.66)*j
    line(x+s*j,v-h,x+s*j,v+h,g);dot(x+s*j,v+h,d);dot(x+s*j,v-h,p===2?white:l)
   }
  }
  if(mat){
   for(let j=0;j<[54,30,20,8][stage];j++){
    const r=1.74*Math.sqrt(j),t=2.4*j+b,x=16+r*Math.sin(t),y=16+r*Math.cos(t)
    oval(x,y,3,2,j%2?g:d)
    if(k==='lichen'){oval(x,y-1,2,1,c);dot(x,y-2,hi);dot(x,y,lo)}
    else if(k==='hearth moss'){ice(x,y,2);if(j%5===0)oval(x,y,1,1,0xff9532)}
    else{line(x,y,x+1,y-3,l);oval(x+1,y-3,2,1,c);dot(x+1,y-3,lo)}
   }
   return a
  }
  oval(16,30,10,1,d)
  if(stage>=2){
   for(let j=-2;j<=2;j++){
    const x=16+j*3,y=(stage===2?19:26)+j*j
    line(16+j,31,x,y,g);if(stage===2)leaf(x,y,j<0?-1:1,5)
   }
   return a
  }
  if(k==='wax candle'){
   for(const [x,y] of [[16,8],[7,19],[25,16]]){
    for(let u=-3;u<=3;u++)line(x+u,y,x+u,30,u<0?hi:u===3?lo:c)
    for(let j=y+3;j<29;j+=5)comb(x,j,2)
    oval(x,y-3,2,4,c);line(x,y-4,x,y,white)
   }
  }else if(k==='dronebread'){
   for(let j=0;j<4;j++)for(let u=0;u<2+j%2;u++)comb(16+(u-.5-j%2*.5)*9,7+j*7,4)
  }else if(k==='mourning veil'){
   for(let j=-8;j<=8;j++){
    const x=16+j*1.4,y=4+Math.round(j*j*.1)
    line(x,y,x+j*.28,24+Math.abs(j*3)%7,j%2?lo:c)
    dot(x,y,white)
   }
   bell(16,3,5)
  }else if(k==='thawstar'){
   for(let j=-2;j<=2;j++)leaf(16,30,j<0?-1:1,13-Math.abs(j)*3)
   line(16,29,16,12,l);ice(16,12,11);oval(16,12,4,4,hi);ice(16,12,4)
  }else if(k==='plumcap'||k==='puffball'){
   for(const [x,y,w] of [[16,11,9],[7,22,6],[25,22,6]]){
    for(let m=-2;m<=2;m++)line(x+m,y,x+m,30,m<0?white:wood)
    oval(x,y,w,k==='plumcap'?6:w,lo);oval(x,y-1,w-1,k==='plumcap'?5:w-1,c)
    if(k==='plumcap'){oval(x,y+3,w,2,lo);for(let j=-2;j<=2;j++)line(x+j*3,y+2,x+j,y+5,white)}
    else oval(x,y-w+2,2,1,lo)
    for(let j=-1;j<=1;j++)dot(x+j*3,y-3+(j+b)%3,white)
    if(!p)comb(x,y-1,2)
    if(p===2)ice(x,y-2,3)
   }
  }else if(k==='needlegrass'||k==='salt'){
   for(let j=-5;j<=5;j++){
    const x=16+j*2.6,y=6+(j*j+b*3+18+j)%13
    if(k==='salt')for(let m=-2;m<=2;m++)line(16+j*2+m,30,x+m,y+Math.abs(m),m<0?lo:m===0?hi:c)
    else{line(16+j,30,x,y,g);line(15+j,30,x,y,d);line(x,y,x+1,y-5,c);if(j%2===0)jewel(x,y-2,2)}
   }
  }else if(k==='hazel'||k==='resin'){
   for(let j=-2;j<=2;j++)line(16+j,31,13+j,6,shade(wood,1+j*.15))
   for(let j=0;j<6;j++){
    const s=j%2?1:-1,x=16+s*(6+(b+j)%4),y=5+j*3
    line(16,y+4,x,y,wood);leaf(x,y,s,5);leaf(x,y,-s,5)
    if(k==='resin'){line(15,y,16+s*3,y+6,c);oval(16+s*3,y+6,2,2,hi);dot(16+s*3,y+6,white)}
    else{oval(x,y+4,3,4,c);oval(x,y+2,3,1,l);dot(x-1,y+4,white)}
   }
  }else{
   for(let j=-2;j<=2;j++){
    const x=16+5*j,y=5+Math.abs(j)*4+b
    line(16,30,x,y,d);line(17,30,x+1,y,g)
    for(let u=1;u<4;u++){
     const v=x-j*u,w=13+u*4,s=u%2?1:-1
     if(k==='thorn'||k==='briar')line(v,w,v+4*s,w-5,hi)
     if(k!=='thorn')leaf(v,w,-s,6)
    }
    if(k==='wakebell'){line(x,y,x+2,y-2,white);bell(x+2,y-1,4)}
    else if(k==='buckleroot'){oval(16,25,6,4,lo);oval(15,24,4,2,c);leaf(x,y+5,j<0?-1:1,5)}
    else if(k==='thorn')line(x,y,x+1,y-4,c)
    else if(k==='briar'){oval(x,y,3,3,c);dot(x,y-1,white)}
    else jewel(x,y,3)
   }
  }
  return a
 }
 function atlas(){
  const out=new Uint8Array(1536*2048*4),old=AL14.atlas()
  for(let y=0;y<2048;y++)out.set(old.subarray(4096*y,4096*y+4096),6144*y)
  for(let phase=0;phase<4;phase++)rows.forEach((r,i)=>cell(i,phase).forEach((c,j)=>{
   if(!c)return
   const slot=phase*192+i,n=((Math.floor(slot/16)*32+(j>>5))*1536+1024+slot%16*32+j%32)*4
   out.set([c>>16,c>>8&255,c&255,255],n)
  }))
  return out
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  rows.forEach((r,i)=>{
   if(templates[r.id])throw Error('Duplicate botanical record '+r.id)
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL15'],baseValue:6+r.b+r.p*3,weightGrams:r.weightGrams,provenance:{source:'AL15',legacyAlias:r.id}}
   const paths={}
   cell(i,0).forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
   uiArt[r.id]=iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
  })
 }
 const pools=provinces.map((_,p)=>rows.map((r,i)=>r.p===p?i:-1).filter(i=>i>=0))
 function scatter(cx,cz,anchor,out){
  const X=cx*16,Z=cz*16,H=PP.hash
  for(let slot=0;slot<5;slot++){
   const x=X+1+(slot%3)*5+3*H(X+slot*71,Z-743),z=Z+1+Math.floor(slot/3)*7+6*H(Z-slot*37,X-1123)
   if(!anchor(x,z)||out.some(r=>r.id&&Math.hypot(x-r.x,z-r.z)<1.28))continue
   const y=PP.height(x,z)
   if(y<1.22||y>42||Math.abs(PP.height(x,z+.32)-y)>.37)continue
   const p=y>=17||z<1040?2:x<2120||z>1320?1:0
   const pool=pools[p],i=pool[Math.floor(H(X-slot*173,Z+1197)*pool.length)],n=rows[i]
   out.push({x,y,z,angle:H(X+slot,Z-201)*6.28,h:n.h,w:n.w,tile:480+i,tint:n.mat?-1:1,id:cx+':'+cz+':'+(36+slot),hive:n})
  }
 }
 const sites={"AL-F07-01":[2150.6,1304.5,"Harvest","Spring/Summer/Autumn"],"AL-F07-02":[2166.4,1224.3,"Lift comb","Spring/Summer/Autumn"],"AL-F07-03":[2163.1,1186.6,"Harvest","Spring/Summer/Autumn"],"AL-F07-04":[2177.7,1266.5,"Harvest","Spring/Summer/Autumn"],"AL-F07-05":[2161.9,1162,"Dig root","Spring/Summer/Autumn"],"AL-F07-06":[2157.2,1205.7,"Scrape sample","Year round"],"AL-F07-07":[2155.2,1141.1,"Harvest","Spring/Summer/Autumn"],"AL-F07-08":[2203.7,1142.8,"Tap resin","Year round"],"AL-F07-09":[2145.2,1235.6,"Scrape sample","Year round"],"AL-F07-10":[2140.5,1205.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-11":[2168.9,1175,"Harvest","Spring/Summer/Autumn"],"AL-F07-12":[2155.2,1169.4,"Harvest","Year round"],"AL-F07-13":[2157.4,1185.4,"Harvest","Spring/Summer/Autumn"],"AL-F07-14":[2146.6,1240.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-15":[2161.2,1266.3,"Harvest","Spring/Summer/Autumn"],"AL-F07-16":[2120.7,1132.5,"Harvest","Spring/Summer/Autumn"],"AL-F07-17":[2167.5,1266.7,"Dig root","Spring/Summer/Autumn"],"AL-F07-18":[2212,1242.5,"Scrape sample","Year round"],"AL-F07-19":[2124.3,1185.6,"Harvest","Spring/Summer/Autumn"],"AL-F07-20":[2156.6,1155.6,"Tap resin","Year round"],"AL-F07-21":[2135,1193.5,"Scrape sample","Year round"],"AL-F07-22":[2147.8,1186.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-23":[2151.1,1197.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-24":[2183.6,1147.4,"Harvest","Year round"],"AL-F07-25":[2146.2,1126.2,"Harvest","Spring/Summer/Autumn"],"AL-F07-26":[2134.7,1276.4,"Harvest","Spring/Summer/Autumn"],"AL-F07-27":[2193.6,1154.9,"Harvest","Spring/Summer/Autumn"],"AL-F07-28":[2220.4,1265.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-29":[2140.3,1157.5,"Dig root","Spring/Summer/Autumn"],"AL-F07-30":[2120.4,1181.5,"Scrape sample","Year round"],"AL-F07-31":[2157.9,1250.5,"Harvest","Spring/Summer/Autumn"],"AL-F07-32":[2139.5,1249.4,"Tap resin","Year round"],"AL-F07-33":[2134.4,1221,"Scrape sample","Year round"],"AL-F07-34":[2134.9,1154.1,"Harvest","Spring/Summer/Autumn"],"AL-F07-35":[2147.4,1291.1,"Harvest","Spring/Summer/Autumn"],"AL-F07-36":[2171.9,1174.5,"Harvest","Year round"],"AL-F07-37":[2152.9,1228,"Harvest","Spring/Summer/Autumn"],"AL-F07-38":[2171.4,1254.9,"Harvest","Spring/Summer/Autumn"],"AL-F07-39":[2168.4,1180.5,"Harvest","Spring/Summer/Autumn"],"AL-F07-40":[2139,1222.5,"Harvest","Spring/Summer/Autumn"],"AL-F07-41":[2163.8,1192.8,"Dig root","Spring/Summer/Autumn"],"AL-F07-42":[2151.4,1265.6,"Scrape sample","Year round"],"AL-F07-43":[2166.5,1197.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-44":[2173.4,1153.3,"Tap resin","Year round"],"AL-F07-45":[2129.9,1154.9,"Scrape sample","Year round"],"AL-F07-46":[2130,1165.3,"Harvest","Spring/Summer/Autumn"],"AL-F07-47":[2184,1275.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-48":[2194,1268.9,"Harvest","Year round"],"AL-F07-49":[2168.1,1202.9,"Harvest","Spring/Summer/Autumn"],"AL-F07-50":[2262.3,1158.9,"Harvest","Spring/Summer/Autumn"],"AL-F07-51":[2125.3,1206.6,"Harvest","Spring/Summer/Autumn"],"AL-F07-52":[2145.3,1158.8,"Harvest","Spring/Summer/Autumn"],"AL-F07-53":[2135.8,1210.2,"Dig root","Spring/Summer/Autumn"],"AL-F07-54":[2136.2,1132.3,"Scrape sample","Year round"],"AL-F07-55":[2161.1,1173,"Harvest","Spring/Summer/Autumn"],"AL-F07-56":[2150.2,1318.2,"Tap resin","Year round"],"AL-F07-57":[2151.8,1169.2,"Scrape sample","Year round"],"AL-F07-58":[2130,1180.7,"Harvest","Spring/Summer/Autumn"],"AL-F07-59":[2204.8,1301.7,"Harvest","Spring/Summer/Autumn"],"AL-F07-60":[2151.4,1208.4,"Harvest","Year round"],"AL-F08-01":[1974.7,1194.9,"Harvest","Spring/Summer/Autumn"],"AL-F08-02":[2071.6,1149.2,"Harvest","Spring/Summer/Autumn"],"AL-F08-03":[2109.3,1267,"Harvest","Spring/Summer/Autumn"],"AL-F08-04":[1990.9,1221.2,"Harvest","Spring/Summer/Autumn"],"AL-F08-05":[2103,1253.2,"Dig root","Spring/Summer/Autumn"],"AL-F08-06":[2089,1297.2,"Scrape sample","Year round"],"AL-F08-07":[2081.4,1302.8,"Harvest","Spring/Summer/Autumn"],"AL-F08-08":[2086.5,1258,"Tap resin","Year round"],"AL-F08-09":[2077,1154.5,"Scrape sample","Year round"],"AL-F08-10":[2107,1158.5,"Harvest","Spring/Summer/Autumn"],"AL-F08-11":[2061.8,1285.5,"Harvest","Spring/Summer/Autumn"],"AL-F08-12":[2141,1176,"Gather or mine","Year round"],"AL-F08-13":[2099.1,1253.9,"Harvest","Spring/Summer/Autumn"],"AL-F08-14":[2119.9,1227.6,"Harvest","Spring/Summer/Autumn"],"AL-F08-15":[2086.5,1255,"Harvest","Spring/Summer/Autumn"],"AL-F08-16":[2113.9,1270.8,"Harvest","Spring/Summer/Autumn"],"AL-F08-17":[2098.1,1133.3,"Dig root","Spring/Summer/Autumn"],"AL-F08-18":[2099.3,1153.6,"Scrape sample","Year round"],"AL-F08-19":[2087.8,1274.4,"Harvest","Spring/Summer/Autumn"],"AL-F08-20":[2082,1240.4,"Tap resin","Year round"],"AL-F08-21":[2034.6,1273.7,"Scrape sample","Year round"],"AL-F08-22":[2102.8,1140.9,"Harvest","Spring/Summer/Autumn"],"AL-F08-23":[2098.2,1307.8,"Harvest","Spring/Summer/Autumn"],"AL-F08-24":[2125.6,1124.9,"Gather or mine","Year round"],"AL-F08-25":[2115.9,1146.1,"Harvest","Summer/Autumn/Winter"],"AL-F08-26":[2099.8,1139.3,"Harvest","Summer/Autumn/Winter"],"AL-F08-27":[2115.7,1124.8,"Harvest","Summer/Autumn/Winter"],"AL-F08-28":[2097.3,1144.3,"Harvest","Summer/Autumn/Winter"],"AL-F08-29":[2118.8,1144.1,"Dig root","Summer/Autumn/Winter"],"AL-F08-30":[2119.3,1192.6,"Scrape sample","Year round"],"AL-F08-31":[2043.5,1254.9,"Harvest","Summer/Autumn/Winter"],"AL-F08-32":[2092.5,1316.7,"Tap resin","Year round"],"AL-F08-33":[2054.2,1281.9,"Scrape sample","Year round"],"AL-F08-34":[2087,1157.6,"Harvest","Summer/Autumn/Winter"],"AL-F08-35":[2055.9,1270.9,"Harvest","Summer/Autumn/Winter"],"AL-F08-36":[2029.4,1141.9,"Gather or mine","Year round"],"AL-F08-37":[2087.4,1291.4,"Harvest","Summer/Autumn/Winter"],"AL-F08-38":[2113.1,1249.2,"Harvest","Summer/Autumn/Winter"],"AL-F08-39":[2120,1251.9,"Harvest","Summer/Autumn/Winter"],"AL-F08-40":[2083,1256.7,"Harvest","Summer/Autumn/Winter"],"AL-F08-41":[2107.5,1137.6,"Dig root","Summer/Autumn/Winter"],"AL-F08-42":[2118.1,1261.1,"Scrape sample","Year round"],"AL-F08-43":[2119.7,1185.6,"Harvest","Summer/Autumn/Winter"],"AL-F08-44":[2119.2,1218.5,"Tap resin","Year round"],"AL-F08-45":[2118.7,1246,"Scrape sample","Year round"],"AL-F08-46":[2086.5,1286.6,"Harvest","Summer/Autumn/Winter"],"AL-F08-47":[2023.3,1139.9,"Harvest","Summer/Autumn/Winter"],"AL-F08-48":[2062.1,1076.3,"Gather or mine","Year round"],"AL-F08-49":[2119.8,1292.9,"Harvest","Summer/Autumn/Winter"],"AL-F08-50":[2118.8,1125.2,"Harvest","Summer/Autumn/Winter"],"AL-F08-51":[2119.2,1137.9,"Harvest","Summer/Autumn/Winter"],"AL-F08-52":[1981.4,1206.5,"Harvest","Summer/Autumn/Winter"],"AL-F08-53":[2072,1265.7,"Dig root","Summer/Autumn/Winter"],"AL-F08-54":[2072.9,1240.5,"Scrape sample","Year round"],"AL-F08-55":[2113.1,1317.6,"Harvest","Summer/Autumn/Winter"],"AL-F08-56":[1987.4,1158.4,"Tap resin","Year round"],"AL-F08-57":[1985.5,1250.4,"Scrape sample","Year round"],"AL-F08-58":[2039,1155.1,"Harvest","Summer/Autumn/Winter"],"AL-F08-59":[2034.8,1265.3,"Harvest","Summer/Autumn/Winter"],"AL-F08-60":[2142.2,1253.7,"Gather or mine","Year round"],"AL-F09-01":[2150.8,1101.1,"Harvest","Spring/Autumn/Winter"],"AL-F09-02":[2039.6,1129.6,"Scrape sample","Year round"],"AL-F09-03":[2070.1,1091.7,"Harvest","Spring/Autumn/Winter"],"AL-F09-04":[2076.1,1137.2,"Harvest","Spring/Autumn/Winter"],"AL-F09-05":[1996.7,1302.8,"Dig root","Spring/Autumn/Winter"],"AL-F09-06":[2227.9,1107.5,"Scrape sample","Year round"],"AL-F09-07":[2070.4,1331.1,"Harvest","Spring/Autumn/Winter"],"AL-F09-08":[2115.9,1097.6,"Tap resin","Year round"],"AL-F09-09":[2166,1078.3,"Scrape sample","Year round"],"AL-F09-10":[2135.2,1083.2,"Harvest","Spring/Autumn/Winter"],"AL-F09-11":[2060.2,1092.5,"Harvest","Spring/Autumn/Winter"],"AL-F09-12":[2132.5,1182,"Gather or mine","Year round"],"AL-F09-13":[2102.4,1110.2,"Harvest","Spring/Autumn/Winter"],"AL-F09-14":[2166,1066.5,"Harvest","Spring/Autumn/Winter"],"AL-F09-15":[2083.8,1132.9,"Harvest","Spring/Autumn/Winter"],"AL-F09-16":[2049.9,1121.3,"Harvest","Spring/Autumn/Winter"],"AL-F09-17":[2119,1085.2,"Dig root","Spring/Autumn/Winter"],"AL-F09-18":[2051.9,1101.8,"Scrape sample","Year round"],"AL-F09-19":[2108.3,1121,"Harvest","Spring/Autumn/Winter"],"AL-F09-20":[2130.8,1117.5,"Tap resin","Year round"],"AL-F09-21":[2109,1091.1,"Scrape sample","Year round"],"AL-F09-22":[2179.2,1091.8,"Harvest","Spring/Autumn/Winter"],"AL-F09-23":[2059.2,1140.7,"Harvest","Spring/Autumn/Winter"],"AL-F09-24":[2083,1117.7,"Gather or mine","Year round"],"AL-F09-25":[2034,1308.5,"Harvest","Spring/Autumn/Winter"],"AL-F09-26":[2070.5,1115.2,"Harvest","Spring/Autumn/Winter"],"AL-F09-27":[2140.8,1089.1,"Harvest","Spring/Autumn/Winter"],"AL-F09-28":[2055.1,1131,"Harvest","Spring/Autumn/Winter"],"AL-F09-29":[2035.8,1067.7,"Dig root","Spring/Autumn/Winter"],"AL-F09-30":[2130.2,1121.7,"Scrape sample","Year round"],"AL-F09-31":[2051.5,1305.8,"Harvest","Spring/Autumn/Winter"],"AL-F09-32":[2099.4,1110.4,"Tap resin","Year round"],"AL-F09-33":[2103.6,1123.3,"Scrape sample","Year round"],"AL-F09-34":[2184.7,1053.6,"Harvest","Spring/Autumn/Winter"],"AL-F09-35":[2038.9,1091.2,"Harvest","Spring/Autumn/Winter"],"AL-F09-36":[2194.3,1245.7,"Gather or mine","Year round"],"AL-F09-37":[2054,1096.8,"Harvest","Spring/Autumn/Winter"],"AL-F09-38":[2072.2,1129.8,"Harvest","Spring/Autumn/Winter"],"AL-F09-39":[2089,1121.6,"Harvest","Spring/Autumn/Winter"],"AL-F09-40":[2151.9,1115.2,"Harvest","Spring/Autumn/Winter"],"AL-F09-41":[2147.9,1112.5,"Dig root","Spring/Autumn/Winter"],"AL-F09-42":[2065.2,1130,"Scrape sample","Year round"],"AL-F09-43":[2054.3,1123.7,"Harvest","Spring/Autumn/Winter"],"AL-F09-44":[2088.4,1128.2,"Tap resin","Year round"],"AL-F09-45":[2033.7,1126.2,"Scrape sample","Year round"],"AL-F09-46":[2043.8,1139.6,"Harvest","Spring/Autumn/Winter"],"AL-F09-47":[2088.5,1114.9,"Harvest","Spring/Autumn/Winter"],"AL-F09-48":[2147.6,1245.2,"Gather or mine","Year round"],"AL-F09-49":[2120.5,1112.6,"Harvest","Spring/Autumn/Winter"],"AL-F09-50":[2204.3,1074.6,"Harvest","Spring/Autumn/Winter"],"AL-F09-51":[2065.5,1112.6,"Harvest","Spring/Autumn/Winter"],"AL-F09-52":[2136.4,1112.9,"Harvest","Spring/Autumn/Winter"],"AL-F09-53":[1986,1273.4,"Dig root","Spring/Autumn/Winter"],"AL-F09-54":[2054.5,1092.6,"Scrape sample","Year round"],"AL-F09-55":[2108.3,1110.4,"Harvest","Spring/Autumn/Winter"],"AL-F09-56":[2168.4,1090.8,"Tap resin","Year round"],"AL-F09-57":[1970.7,1227.1,"Scrape sample","Year round"],"AL-F09-58":[2086.5,1100.4,"Harvest","Spring/Autumn/Winter"],"AL-F09-59":[2081.1,1124.1,"Harvest","Spring/Autumn/Winter"],"AL-F09-60":[2067.3,1293.5,"Gather or mine","Year round"]}
 return {all,rows,atlas,cell,install,scatter,sites,provinces}
})()
