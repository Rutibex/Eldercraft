// AL14. Additional provincial collections use the right half of the plant texture.
const AL14=(()=>{
 const provinces=['Rustlands','Ironspine Dominion','Saurath']
 const all=MaxxiaData.AL01.ingredients.filter(r=>/^AL-F0[456]-/.test(r.id))
 const forms=['bellwort','briar','plumcap','needlegrass','buckleroot','lichen','hazel','resin','cupmoss','thorn','puffball','salt']
 const signature=[['rivet thorn','blister'],['pear','slag lace'],['orchid','scalefern']]
 const palette=[[0xff5530,0xe69144,0xcd9381,0xd75958,0xffb124],[0x86dfff,0x90a5fc,0xabc0b5,0xcfafe8,0x4feada],[0xffcf32,0xf25693,0xfc7c42,0xb994ff,0x41efba]]
 const rows=[]
 for(const v of all){
  const p=provinces.indexOf(v.province),j=Number(v.id.slice(-2))-1,b=Math.floor(j/12),k=j%12
  if(p<2&&k===11)continue
  const kind=j<2?signature[p][k]:forms[k],mat=['lichen','cupmoss','slag lace'].includes(kind)
  const tall=['pear','resin','briar','hazel','thorn'].includes(kind)
  rows.push({id:v.id,displayName:v.name,alias:v.id,p,b,kind,mat,h:mat?.15:tall?1.48:p===2?1.02:.84,w:tall?1.34:mat?1.14:.96,
   weightGrams:kind==='salt'?65:tall?50:25,respawnHours:kind==='salt'?96:tall?72:mat?36:24+6*b,
   seasons:mat||['salt','resin'].includes(kind)?[0,1,2,3]:p===1?[0,2,3]:p===2?[0,1,2]:b===3?[1,2]:[0,1,2],
   verb:kind==='resin'?'Tap resin':mat?'Scrape sample':kind==='buckleroot'?'Dig root':kind==='pear'?'Pick pear':'Harvest'})
 }
 const shade=(c,f)=>[16,8,0].reduce((s,n)=>s|Math.min(255,Math.round((c>>n&255)*f))<<n,0)
 function cell(i,stage){
  return growVariant(rows[i],stage,baseCell(i,stage))
 }
 function baseCell(i,phase){
  const {p,b,kind:k,mat}=rows[i],a=new Uint32Array(1024)
  const c=phase===1?0xa2765b:palette[p][b],lo=shade(c,.52),hi=shade(c,1.46)
  const g=phase===1?0x896640:[0xaca14a,0x659698,0x45b85e][p],d=shade(g,.46),l=shade(g,1.43),wood=[0x995238,0x665168,0x80552c][p]
  function pix(x,y,col){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[32*y+x]=col}
  function line(x,y,u,v,col){
   const n=Math.max(1,Math.ceil(Math.hypot(x-u,y-v)))
   for(let t=0;t<=n;t++)pix(x+(u-x)*t/n,y+(v-y)*t/n,col)
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++)for(let u=-w;u<=w;u++)if(u*u/w/w+j*j/h/h<=1)pix(x+u,y+j,col)
  }
  function gem(x,y,r){
   oval(x,y,r,r,lo);oval(x,y-1,r-1,r-1,c);pix(x-1,y-2,0xfff4cf)
  }
  function leaf(x,y,s,len){
   for(let j=0;j<len;j++){
    const h=Math.round(Math.sin(Math.PI*j/len)*[.15,.26,.41][p]*len)
    const u=x+s*j,v=y-j*[1.07,.75,.45][p]
    line(u,v-h,u,v,l);line(u,v,u,v+h,g);pix(u,v+h,d)
    if(p===1&&j%3===0)pix(u,v-h,0xd2faff)
   }
  }
  function flower(x,y,r){
   const m=4+p+b%2
   for(let h=0;h<m;h++){
    const t=6.283*h/m+b,u=x+r*Math.cos(t),v=y+r*Math.sin(t)
    oval(u,v,2,p===2?3:2,c);pix(u,v-1,hi)
   }
   oval(x,y,2,2,lo);pix(x,y,0xffffab)
  }
  if(mat){
   for(let t=0;t<[58,32,20,7][phase];t++){
    const h=t*2.4+b,r=Math.sqrt(t)*1.74,x=16+r*Math.sin(h),y=16+r*Math.cos(h)
    if(k==='slag lace'){line(x,y,16+Math.cos(h)*r,16-Math.sin(h)*r,t%2?lo:g);pix(x,y,hi)}
    else if(k==='cupmoss'){oval(x,y,2,3,d);line(x,y,x+1,y-3,g);oval(x,y-3,2,1,c);pix(x,y-3,lo)}
    else{oval(x,y,3,2,t%3?g:lo);oval(x,y-1,2,1,c);pix(x-1,y-2,hi)}
   }
   return a
  }
  oval(16,30,11,1,d)
  if(phase>=2){
   for(let j=-2;j<=2;j++){
    const x=16+j*3,y=phase===3?26+j*j:17+j*j
    line(16+j,31,x,y,d);if(phase===2)leaf(x,y,j<0?-1:1,4)
   }
   return a
  }
  if(k==='scalefern'){
   for(let j=-2;j<=2;j++){
    const x=16+j*6,y=3+j*j*3
    line(16,31,x,y,g)
    for(let q=1;q<8;q++){
     const u=16+(x-16)*q/8,v=31+(y-31)*q/8
     for(const s of [-1,1])leaf(u,v,s,8-q)
     pix(u,v,hi)
    }
   }
  }else if(k==='orchid'){
   for(let j=-2;j<=2;j++)leaf(16,30,j<0?-1:1,13-Math.abs(j)*2)
   for(const [x,y,r] of [[16,8,5],[7,17,3],[25,16,3]]){
    line(16,29,x,y,g);flower(x,y,r);oval(x,y+3,2,3,0xde3657);pix(x,y+2,0xffffff)
   }
  }else if(k==='rivet thorn'||k==='thorn'||k==='briar'){
   for(let j=-2;j<=2;j++){
    const x=16+j*6,y=4+j*j*3+b
    line(16,30,x,21,wood);line(x,21,x,y,wood)
    for(let u=20;u>y;u-=4){
     const s=(u+j+6)%8<4?-1:1
     line(x,u,x+4*s,u-4,hi);leaf(x,u,-s,4+p)
    }
    if(k==='rivet thorn'){oval(x,y,3,3,lo);oval(x,y,2,2,hi);pix(x,y,wood)}
    if(k==='briar')flower(x,y,2)
    if(k==='thorn')line(x,y,x+1,y-3,hi)
   }
  }else if(k==='pear'||k==='hazel'||k==='resin'){
   for(let j=-1;j<=1;j++)line(16+j,31,15+j,5,shade(wood,1+j*.25))
   for(let j=0;j<6;j++){
    const s=j%2?1:-1,x=16+s*(6+j%3),y=5+j*3
    line(16,y+4,x,y,wood);leaf(x,y,-s,5+b%2);leaf(x,y,s,5)
    if(k==='resin'){line(16,y,16+s*3,y+5,lo);gem(16+s*3,y+6,2)}
    else if(k==='pear'){oval(x,y+4,2,4,c);gem(x,y+7,4)}
    else{gem(x,y+3,3);oval(x,y+1,3,1,g)}
   }
  }else if(k==='blister'||k==='puffball'||k==='plumcap'){
   for(const [x,y,w] of [[16,11,9],[8,22,6],[24,23,6]]){
    for(let j=-1;j<=1;j++)line(x+j,y,x+j,30,j?wood:hi)
    if(k==='plumcap'){
     oval(x,y,w,6,lo);oval(x,y-2,w-1,4,c);oval(x,y+2,w,2,d)
     for(let j=-2;j<=2;j++)line(x+j*3,y+1,x+j,y+4,hi)
    }else{
     gem(x,y,w);oval(x,y-w+2,2,1,lo)
     for(let j=0;j<9;j++)pix(x+Math.sin(j*3+b)*(w-2),y+Math.cos(j*2)*(w-3),hi)
     if(k==='blister')for(let j=0;j<6;j++)gem(x+Math.sin(j)*w,y+Math.cos(j)*w,2)
    }
   }
  }else if(k==='needlegrass'||k==='salt'){
   for(let j=-5;j<=5;j++){
    const x=16+j*2.7,y=6+(j*j+3*b+18+j)%13
    if(k==='salt')for(let m=-2;m<=2;m++)line(16+j*1.8+m,30,x+m,y+Math.abs(m),m===0?hi:m<0?lo:c)
    else{line(16+j,30,x,y,g);line(15+j,30,x,y,d);line(x,y,x+1,y-5,c);pix(x,y-4,hi)}
   }
  }else{
   for(let j=-2;j<=2;j++){
    const x=16+5*j,y=6+3*Math.abs(j)+b
    line(16,30,x,y,g)
    for(let u=1;u<4;u++)leaf(x-j*u,13+u*4,u%2?1:-1,4+p)
    if(k==='bellwort')flower(x,y,2)
    else{leaf(x,y+6,j<0?-1:1,5);oval(16,26,6,4,lo);oval(15,24,4,2,c)}
   }
  }
  return a
 }
 function atlas(){
  const out=new Uint8Array(1024*2048*4),old=AL13.atlas()
  for(let y=0;y<2048;y++)out.set(old.subarray(2048*y,2048*y+2048),4096*y)
  for(let phase=0;phase<4;phase++)rows.forEach((r,i)=>cell(i,phase).forEach((c,j)=>{
   if(!c)return
   const slot=phase*192+i,n=((Math.floor(slot/16)*32+(j>>5))*1024+512+slot%16*32+j%32)*4
   out.set([c>>16,c>>8&255,c&255,255],n)
  }))
  return out
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  rows.forEach((r,i)=>{
   if(templates[r.id])throw Error('Duplicate botanical record '+r.id)
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL14'],baseValue:6+r.b+r.p*3,weightGrams:r.weightGrams,provenance:{source:'AL14',legacyAlias:r.id}}
   const paths={}
   cell(i,0).forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
   uiArt[r.id]=iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
  })
 }
 const pools=provinces.map((_,p)=>rows.map((r,i)=>r.p===p?i:-1).filter(i=>i>=0))
 function scatter(cx,cz,anchor,out){
  const X=cx*16,Z=cz*16,H=PP.hash
  for(let slot=0;slot<5;slot++){
   const x=X+1+(slot%3)*5+3*H(X+slot*29,Z+373),z=Z+1+Math.floor(slot/3)*7+6*H(Z-slot*47,X+937)
   if(!anchor(x,z)||out.some(r=>r.id&&Math.hypot(x-r.x,z-r.z)<1.28))continue
   const y=PP.height(x,z)
   if(y<1.22||y>42||Math.abs(PP.height(x,z+.32)-y)>.37)continue
   const p=y>=14||z<1050?1:y<4||z>1300?2:0
   const pool=pools[p],i=pool[Math.floor(H(X+slot*137,Z-591)*pool.length)],n=rows[i]
   out.push({x,y,z,angle:H(X+slot,Z-201)*6.28,h:n.h,w:n.w,tile:288+i,tint:n.mat?-1:1,id:cx+':'+cz+':'+(31+slot),frontier:n})
  }
 }
 const sites={"AL-F04-01":[2171.9,1157,"Harvest","Spring/Summer/Autumn"],"AL-F04-02":[2125.8,1203.9,"Harvest","Spring/Summer/Autumn"],"AL-F04-03":[2086.9,1260.3,"Harvest","Spring/Summer/Autumn"],"AL-F04-04":[2129.4,1205.1,"Harvest","Spring/Summer/Autumn"],"AL-F04-05":[2131.2,1210.7,"Dig root","Spring/Summer/Autumn"],"AL-F04-06":[2091.3,1254.7,"Scrape sample","Year round"],"AL-F04-07":[2131,1224.6,"Harvest","Spring/Summer/Autumn"],"AL-F04-08":[2119.3,1208.7,"Tap resin","Year round"],"AL-F04-09":[2119.6,1171.3,"Scrape sample","Year round"],"AL-F04-10":[2135.5,1211.9,"Harvest","Spring/Summer/Autumn"],"AL-F04-11":[2139.3,1203,"Harvest","Spring/Summer/Autumn"],"AL-F04-12":[2132.5,1176,"Gather or mine","Year round"],"AL-F04-13":[2130,1176.3,"Harvest","Spring/Summer/Autumn"],"AL-F04-14":[2157.3,1202.1,"Harvest","Spring/Summer/Autumn"],"AL-F04-15":[2136.6,1222.2,"Harvest","Spring/Summer/Autumn"],"AL-F04-16":[2070.4,1241.3,"Harvest","Spring/Summer/Autumn"],"AL-F04-17":[2171.4,1171.9,"Dig root","Spring/Summer/Autumn"],"AL-F04-18":[2088.4,1245,"Scrape sample","Year round"],"AL-F04-19":[2135,1179.6,"Harvest","Spring/Summer/Autumn"],"AL-F04-20":[2120.9,1187.1,"Tap resin","Year round"],"AL-F04-21":[2139.1,1190.2,"Scrape sample","Year round"],"AL-F04-22":[2123.6,1158.2,"Harvest","Spring/Summer/Autumn"],"AL-F04-23":[2113.3,1250.7,"Harvest","Spring/Summer/Autumn"],"AL-F04-24":[2066.9,1252.5,"Gather or mine","Year round"],"AL-F04-25":[2134,1265.4,"Harvest","Spring/Summer/Autumn"],"AL-F04-26":[2205.1,1253.1,"Harvest","Spring/Summer/Autumn"],"AL-F04-27":[2099.4,1241.2,"Harvest","Spring/Summer/Autumn"],"AL-F04-28":[2139.6,1174.9,"Harvest","Spring/Summer/Autumn"],"AL-F04-29":[2134.1,1245.9,"Dig root","Spring/Summer/Autumn"],"AL-F04-30":[2152.2,1193.7,"Scrape sample","Year round"],"AL-F04-31":[2130.8,1221.7,"Harvest","Spring/Summer/Autumn"],"AL-F04-32":[2119.6,1161,"Tap resin","Year round"],"AL-F04-33":[2134.6,1149.2,"Scrape sample","Year round"],"AL-F04-34":[2152.1,1213.5,"Harvest","Spring/Summer/Autumn"],"AL-F04-35":[2102.8,1148.1,"Harvest","Spring/Summer/Autumn"],"AL-F04-36":[2050.7,1268,"Gather or mine","Year round"],"AL-F04-37":[2076,1156.7,"Harvest","Summer/Autumn"],"AL-F04-38":[2140.5,1233.3,"Harvest","Summer/Autumn"],"AL-F04-39":[2179.7,1153.5,"Harvest","Summer/Autumn"],"AL-F04-40":[2151.6,1222.7,"Harvest","Summer/Autumn"],"AL-F04-41":[2087.1,1147.3,"Dig root","Summer/Autumn"],"AL-F04-42":[2123.1,1172.6,"Scrape sample","Year round"],"AL-F04-43":[2163.6,1145,"Harvest","Summer/Autumn"],"AL-F04-44":[2136.8,1237.1,"Tap resin","Year round"],"AL-F04-45":[2123.6,1217.3,"Scrape sample","Year round"],"AL-F04-46":[2235.1,1283.1,"Harvest","Summer/Autumn"],"AL-F04-47":[2136.6,1190.5,"Harvest","Summer/Autumn"],"AL-F04-48":[2194.6,1156.1,"Gather or mine","Year round"],"AL-F04-49":[2130.9,1250.4,"Harvest","Spring/Summer/Autumn"],"AL-F04-50":[2114,1240.9,"Harvest","Spring/Summer/Autumn"],"AL-F04-51":[2120.4,1204.4,"Harvest","Spring/Summer/Autumn"],"AL-F04-52":[2097.7,1140.2,"Harvest","Spring/Summer/Autumn"],"AL-F04-53":[2166.5,1222.2,"Dig root","Spring/Summer/Autumn"],"AL-F04-54":[2166.7,1238.4,"Scrape sample","Year round"],"AL-F04-55":[2129.3,1185.3,"Harvest","Spring/Summer/Autumn"],"AL-F04-56":[2012.9,1249.6,"Tap resin","Year round"],"AL-F04-57":[2081.3,1241.7,"Scrape sample","Year round"],"AL-F04-58":[2113.2,1148.6,"Harvest","Spring/Summer/Autumn"],"AL-F04-59":[2134.3,1226.5,"Harvest","Spring/Summer/Autumn"],"AL-F04-60":[1970.8,1332.3,"Gather or mine","Year round"],"AL-F05-01":[2070.1,1130.9,"Pick pear","Spring/Autumn/Winter"],"AL-F05-02":[2040.4,1314.6,"Scrape sample","Year round"],"AL-F05-03":[2125.6,1138.2,"Harvest","Spring/Autumn/Winter"],"AL-F05-04":[2194.9,1128.8,"Harvest","Spring/Autumn/Winter"],"AL-F05-05":[2040.9,1130,"Dig root","Spring/Autumn/Winter"],"AL-F05-06":[2055.7,1107.2,"Scrape sample","Year round"],"AL-F05-07":[2210.3,1084.3,"Harvest","Spring/Autumn/Winter"],"AL-F05-08":[2054.1,1093.9,"Tap resin","Year round"],"AL-F05-09":[2136,1122.5,"Scrape sample","Year round"],"AL-F05-10":[2088,1338.9,"Harvest","Spring/Autumn/Winter"],"AL-F05-11":[2114.1,1100.4,"Harvest","Spring/Autumn/Winter"],"AL-F05-12":[2136,1176,"Gather or mine","Year round"],"AL-F05-13":[2024.9,1123.7,"Harvest","Spring/Autumn/Winter"],"AL-F05-14":[2103,1133.1,"Harvest","Spring/Autumn/Winter"],"AL-F05-15":[2114.2,1138.9,"Harvest","Spring/Autumn/Winter"],"AL-F05-16":[2131.4,1082.5,"Harvest","Spring/Autumn/Winter"],"AL-F05-17":[2156.1,1105.2,"Dig root","Spring/Autumn/Winter"],"AL-F05-18":[2071.6,1314,"Scrape sample","Year round"],"AL-F05-19":[2152.3,1112.5,"Harvest","Spring/Autumn/Winter"],"AL-F05-20":[2152.2,1106.5,"Tap resin","Year round"],"AL-F05-21":[2071.1,1145.8,"Scrape sample","Year round"],"AL-F05-22":[2098.2,1128.1,"Harvest","Spring/Autumn/Winter"],"AL-F05-23":[2177.1,1092.3,"Harvest","Spring/Autumn/Winter"],"AL-F05-24":[2169,1237.4,"Gather or mine","Year round"],"AL-F05-25":[2226.4,1106.8,"Harvest","Spring/Autumn/Winter"],"AL-F05-26":[2114.1,1121.2,"Harvest","Spring/Autumn/Winter"],"AL-F05-27":[2082,1265.1,"Harvest","Spring/Autumn/Winter"],"AL-F05-28":[2163,1116.9,"Harvest","Spring/Autumn/Winter"],"AL-F05-29":[2134.2,1106.5,"Dig root","Spring/Autumn/Winter"],"AL-F05-30":[2068,1109.8,"Scrape sample","Year round"],"AL-F05-31":[2123.8,1105.5,"Harvest","Spring/Autumn/Winter"],"AL-F05-32":[2087.1,1108,"Tap resin","Year round"],"AL-F05-33":[2135.2,1131.1,"Scrape sample","Year round"],"AL-F05-34":[2172,1121.4,"Harvest","Spring/Autumn/Winter"],"AL-F05-35":[2152.3,1089.6,"Harvest","Spring/Autumn/Winter"],"AL-F05-36":[2184.5,1093.6,"Gather or mine","Year round"],"AL-F05-37":[2099.8,1124.9,"Harvest","Spring/Autumn/Winter"],"AL-F05-38":[2136.3,1098.3,"Harvest","Spring/Autumn/Winter"],"AL-F05-39":[2028.3,1123.1,"Harvest","Spring/Autumn/Winter"],"AL-F05-40":[2120.4,1126.6,"Harvest","Spring/Autumn/Winter"],"AL-F05-41":[2065.4,1141.1,"Dig root","Spring/Autumn/Winter"],"AL-F05-42":[2050.6,1144.5,"Scrape sample","Year round"],"AL-F05-43":[2123.4,1094.1,"Harvest","Spring/Autumn/Winter"],"AL-F05-44":[2083,1144.4,"Tap resin","Year round"],"AL-F05-45":[2113.3,1114.2,"Scrape sample","Year round"],"AL-F05-46":[2043.7,1123.4,"Harvest","Spring/Autumn/Winter"],"AL-F05-47":[2102.2,1137.4,"Harvest","Spring/Autumn/Winter"],"AL-F05-48":[2153,1221,"Gather or mine","Year round"],"AL-F05-49":[2055.2,1144.1,"Harvest","Spring/Autumn/Winter"],"AL-F05-50":[2119,1131.5,"Harvest","Spring/Autumn/Winter"],"AL-F05-51":[2051.4,1082.6,"Harvest","Spring/Autumn/Winter"],"AL-F05-52":[2038.3,1114.3,"Harvest","Spring/Autumn/Winter"],"AL-F05-53":[2163.7,1123,"Dig root","Spring/Autumn/Winter"],"AL-F05-54":[2007.4,1125.6,"Scrape sample","Year round"],"AL-F05-55":[2145,1092.6,"Harvest","Spring/Autumn/Winter"],"AL-F05-56":[2093.1,1137.1,"Tap resin","Year round"],"AL-F05-57":[2049.1,1140.2,"Scrape sample","Year round"],"AL-F05-58":[2082.2,1123.1,"Harvest","Spring/Autumn/Winter"],"AL-F05-59":[2044.6,1137.4,"Harvest","Spring/Autumn/Winter"],"AL-F05-60":[2120.5,1237.7,"Gather or mine","Year round"],"AL-F06-01":[2072.1,1301.8,"Harvest","Spring/Summer/Autumn"],"AL-F06-02":[2168.3,1281.4,"Harvest","Spring/Summer/Autumn"],"AL-F06-03":[2264.2,1238.8,"Harvest","Spring/Summer/Autumn"],"AL-F06-04":[2177.4,1172.5,"Harvest","Spring/Summer/Autumn"],"AL-F06-05":[2168.7,1176.9,"Dig root","Spring/Summer/Autumn"],"AL-F06-06":[2198.9,1302.3,"Scrape sample","Year round"],"AL-F06-07":[2029.9,1377.4,"Harvest","Spring/Summer/Autumn"],"AL-F06-08":[2134.2,1410.3,"Tap resin","Year round"],"AL-F06-09":[2193.7,1276.4,"Scrape sample","Year round"],"AL-F06-10":[2166.4,1201.5,"Harvest","Spring/Summer/Autumn"],"AL-F06-11":[2161.1,1289.6,"Harvest","Spring/Summer/Autumn"],"AL-F06-12":[2118.6,1320.3,"Harvest","Year round"],"AL-F06-13":[2134.9,1300.7,"Harvest","Spring/Summer/Autumn"],"AL-F06-14":[2179.9,1226.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-15":[2214.1,1243.5,"Harvest","Spring/Summer/Autumn"],"AL-F06-16":[2209.5,1401,"Harvest","Spring/Summer/Autumn"],"AL-F06-17":[2199,1158.6,"Dig root","Spring/Summer/Autumn"],"AL-F06-18":[2195.7,1164.7,"Scrape sample","Year round"],"AL-F06-19":[2157.5,1350.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-20":[2168.5,1306.8,"Tap resin","Year round"],"AL-F06-21":[2135.6,1388,"Scrape sample","Year round"],"AL-F06-22":[2168.7,1298.1,"Harvest","Spring/Summer/Autumn"],"AL-F06-23":[2177.3,1300.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-24":[2103.9,1339.8,"Harvest","Year round"],"AL-F06-25":[2129.2,1307.8,"Harvest","Spring/Summer/Autumn"],"AL-F06-26":[2102.5,1346.8,"Harvest","Spring/Summer/Autumn"],"AL-F06-27":[2081.2,1398.6,"Harvest","Spring/Summer/Autumn"],"AL-F06-28":[2134.6,1341.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-29":[2136.6,1349,"Dig root","Spring/Summer/Autumn"],"AL-F06-30":[2120.9,1304.3,"Scrape sample","Year round"],"AL-F06-31":[2167.8,1197.1,"Harvest","Spring/Summer/Autumn"],"AL-F06-32":[2184.6,1228.7,"Tap resin","Year round"],"AL-F06-33":[2099.7,1306.3,"Scrape sample","Year round"],"AL-F06-34":[2312,1132.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-35":[2163.1,1283.3,"Harvest","Spring/Summer/Autumn"],"AL-F06-36":[2199.2,1236.3,"Harvest","Year round"],"AL-F06-37":[2171.4,1351,"Harvest","Spring/Summer/Autumn"],"AL-F06-38":[2157.8,1297.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-39":[2168.2,1185.2,"Harvest","Spring/Summer/Autumn"],"AL-F06-40":[2134,1364.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-41":[2263.6,1172.5,"Dig root","Spring/Summer/Autumn"],"AL-F06-42":[2155.2,1318.5,"Scrape sample","Year round"],"AL-F06-43":[2167.2,1276,"Harvest","Spring/Summer/Autumn"],"AL-F06-44":[2145.2,1318.9,"Tap resin","Year round"],"AL-F06-45":[2019.3,1372.5,"Scrape sample","Year round"],"AL-F06-46":[2285.7,1235.8,"Harvest","Spring/Summer/Autumn"],"AL-F06-47":[2179.8,1268,"Harvest","Spring/Summer/Autumn"],"AL-F06-48":[2235.5,1238.7,"Harvest","Year round"],"AL-F06-49":[2091.6,1313.5,"Harvest","Spring/Summer/Autumn"],"AL-F06-50":[2183.3,1258.8,"Harvest","Spring/Summer/Autumn"],"AL-F06-51":[2189.5,1366.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-52":[2193.5,1158.9,"Harvest","Spring/Summer/Autumn"],"AL-F06-53":[2166.6,1211.4,"Dig root","Spring/Summer/Autumn"],"AL-F06-54":[2119,1313.1,"Scrape sample","Year round"],"AL-F06-55":[2183,1373.4,"Harvest","Spring/Summer/Autumn"],"AL-F06-56":[2166.9,1321.1,"Tap resin","Year round"],"AL-F06-57":[2141.7,1301.6,"Scrape sample","Year round"],"AL-F06-58":[2312.1,1147.6,"Harvest","Spring/Summer/Autumn"],"AL-F06-59":[2173.3,1270.7,"Harvest","Spring/Summer/Autumn"],"AL-F06-60":[2168.7,1291.8,"Harvest","Year round"]}
 return {all,rows,atlas,cell,install,scatter,sites,provinces}
})()
