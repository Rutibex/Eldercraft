// AL16 • Three provincial floras. Each 32 px sprite has four independent stages.
const AL16=(()=>{
 const provinces=['Thousand Isles','Violet Crucible','Aether Principalities']
 const all=MaxxiaData.AL01.ingredients.filter(r=>/^AL-F1[012]-/.test(r.id))
 const forms=['bellwort','briar','plumcap','needlegrass','buckleroot','lichen','hazel','resin','cupmoss','thorn','puffball','salt']

 const rows=[]
 for(const v of all){
  const p=provinces.indexOf(v.province),j=Number(v.id.slice(-2))-1,b=Math.floor(j/12),k=j%12
  if(!p?k<6:k===11||p===1&&(k===0||k===5))continue
  const kind=!p?['mangrove','sponge','anemone','urchin','bladderwrack','salt'][k-6]:j<2?v.name:forms[k]
  const mat=k===5||p>0&&k===8,tall=['mangrove','hazel','Balloon Pear','Zephyr Silk','resin'].includes(kind)
  rows.push({id:v.id,displayName:v.name,alias:v.id,p,b,kind,mat,h:mat?.15:tall?1.45:p?.91:.61,w:mat||tall?1.23:.93,
   weightGrams:tall?45:25,respawnHours:tall?72:mat?36:24+b*6,
   seasons:!p||mat||k===7?[0,1,2,3]:p===2?[0,1,3]:[0,1,2],
   verb:!p?['Pick propagule','Cut sponge','Gather tendril','Take spine','Clip frond','Gather salt'][k-6]:mat?'Scrape sample':k===7?'Tap resin':k===4?'Dig root':j===1&&p===2?'Reel silk':'Harvest'})
 }
 function cell(i,stage){return growVariant(rows[i],stage,specimen(rows[i],stage))}
 function atlas(){
  const out=new Uint8Array(2048*2048*4),old=AL15.atlas()
  for(let y=0;y<2048;y++)out.set(old.subarray(6144*y,6144*y+6144),8192*y)
  for(let phase=0;phase<4;phase++)rows.forEach((r,i)=>cell(i,phase).forEach((c,j)=>{
   if(!c)return
   const slot=phase*192+i,n=((Math.floor(slot/16)*32+(j>>5))*2048+1536+slot%16*32+j%32)*4
   out.set([c>>16,c>>8&255,c&255,255],n)
  }))
  return out
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  rows.forEach((r,i)=>{
   if(templates[r.id])throw Error('Duplicate botanical record '+r.id)
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL16'],baseValue:6+r.b+r.p*3,weightGrams:r.weightGrams,provenance:{source:'AL16',legacyAlias:r.id}}
   const paths={}
   cell(i,0).forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
   uiArt[r.id]=iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
  })
 }
 const pools=provinces.map((_,p)=>rows.map((r,i)=>r.p===p?i:-1).filter(i=>i>=0))
 function scatter(cx,cz,anchor,out){
  const X=cx*16,Z=cz*16,H=PP.hash
  for(let slot=0;slot<5;slot++){
   const x=X+1+(slot%3)*5+3*H(X+slot*71,Z-397),z=Z+1+Math.floor(slot/3)*7+6*H(Z-slot*37,X-1729)
   if(!anchor(x,z)||out.some(r=>r.id&&Math.hypot(x-r.x,z-r.z)<1.28))continue
   const y=PP.height(x,z)

   if(y< -3.6||y>42||Math.abs(PP.height(x,z+.32)-y)>.37)continue
   const p=y<2.2?0:y>=16||z<1020?2:1
   const pool=pools[p].filter(i=>p||([6,11].includes(i%6+6)?y>=1.06:y<.55))
   if(!pool.length)continue
   const i=pool[Math.floor(H(X-slot*313,Z+599)*pool.length)],n=rows[i]
   out.push({x,y,z,angle:H(X+slot,Z-501)*6.28,h:n.h,w:n.w,tile:672+i,tint:n.mat?-1:1,id:cx+':'+cz+':'+(41+slot),sky:n,sea:y<1?n:null,depth:1-y})
  }
 }
 const sites={"AL-F10-01":[2174.5,1200.5,"Gather clam","Year round"],"AL-F10-02":[2175.5,1203,"Cut frond","Year round"],"AL-F10-03":[2178,1201,"Lift limpet","Year round"],"AL-F10-04":[2180,1205,"Clip blades","Year round"],"AL-F10-05":[2184,1202,"Collect coral sprig","Year round"],"AL-F10-06":[2189,1206,"Gather oyster","Year round"],"AL-F10-07":[2179.6,1270.8,"Pick propagule","Year round"],"AL-F10-08":[2179.7,1206.4,"Cut sponge","Year round"],"AL-F10-09":[2248.5,1174.2,"Gather tendril","Year round"],"AL-F10-10":[2195.4,1176.6,"Take spine","Year round"],"AL-F10-11":[2278.5,1221.5,"Clip frond","Year round"],"AL-F10-12":[2119.2,1419.1,"Gather salt","Year round"],"AL-F10-13":[2211.7,1171,"Gather clam","Year round"],"AL-F10-14":[2183.7,1211.1,"Cut frond","Year round"],"AL-F10-15":[2188,1218.5,"Lift limpet","Year round"],"AL-F10-16":[2179.6,1196.2,"Clip blades","Year round"],"AL-F10-17":[2200.8,1228.8,"Collect coral sprig","Year round"],"AL-F10-18":[2188.2,1180.9,"Gather oyster","Year round"],"AL-F10-19":[2182.6,1172.9,"Pick propagule","Year round"],"AL-F10-20":[2183.7,1190.9,"Cut sponge","Year round"],"AL-F10-21":[2182.4,1210.5,"Gather tendril","Year round"],"AL-F10-22":[2323,1201.7,"Take spine","Year round"],"AL-F10-23":[2243.2,1172,"Clip frond","Year round"],"AL-F10-24":[2248.5,1166,"Gather salt","Year round"],"AL-F10-25":[2195.7,1220.8,"Gather clam","Year round"],"AL-F10-26":[2215.2,1172.8,"Cut frond","Year round"],"AL-F10-27":[2188.1,1188.2,"Lift limpet","Year round"],"AL-F10-28":[2194.1,1178.9,"Clip blades","Year round"],"AL-F10-29":[2183.4,1195.1,"Collect coral sprig","Year round"],"AL-F10-30":[2188.8,1197,"Gather oyster","Year round"],"AL-F10-31":[2242,1164.5,"Pick propagule","Year round"],"AL-F10-32":[2177.3,1185.3,"Cut sponge","Year round"],"AL-F10-33":[2183.9,1192.8,"Gather tendril","Year round"],"AL-F10-34":[2235,1234.9,"Take spine","Year round"],"AL-F10-35":[2257.6,1208.3,"Clip frond","Year round"],"AL-F10-36":[2390.1,1196.5,"Gather salt","Year round"],"AL-F10-37":[2194.9,1204.4,"Gather clam","Year round"],"AL-F10-38":[2199.9,1186.6,"Cut frond","Year round"],"AL-F10-39":[2204.6,1219.1,"Lift limpet","Year round"],"AL-F10-40":[2194.8,1195.5,"Clip blades","Year round"],"AL-F10-41":[2215.1,1179.7,"Collect coral sprig","Year round"],"AL-F10-42":[2205.8,1180.8,"Gather oyster","Year round"],"AL-F10-43":[2183.6,1229.8,"Pick propagule","Year round"],"AL-F10-44":[2177.1,1211.4,"Cut sponge","Year round"],"AL-F10-45":[2258.2,1202.3,"Gather tendril","Year round"],"AL-F10-46":[2193.2,1174,"Take spine","Year round"],"AL-F10-47":[2198.7,1229.8,"Clip frond","Year round"],"AL-F10-48":[2177.5,1178,"Gather salt","Year round"],"AL-F10-49":[2210,1186.5,"Gather clam","Year round"],"AL-F10-50":[2200.6,1202.8,"Cut frond","Year round"],"AL-F10-51":[2205.9,1205,"Lift limpet","Year round"],"AL-F10-52":[2210.3,1196.4,"Clip blades","Year round"],"AL-F10-53":[2199.6,1196.1,"Collect coral sprig","Year round"],"AL-F10-54":[2205.8,1194.2,"Gather oyster","Year round"],"AL-F10-55":[2167.6,1285.5,"Pick propagule","Year round"],"AL-F10-56":[2177.3,1194.4,"Cut sponge","Year round"],"AL-F10-57":[2184.4,1221.4,"Gather tendril","Year round"],"AL-F10-58":[2300.8,1206.5,"Take spine","Year round"],"AL-F10-59":[2182.5,1206.1,"Clip frond","Year round"],"AL-F10-60":[2264.4,1233.4,"Gather salt","Year round"],"AL-F11-01":[2140.4,1198.8,"Gather bloom","Spring/Summer/Autumn"],"AL-F11-02":[2109.8,1314,"Harvest","Spring/Summer/Autumn"],"AL-F11-03":[2131.3,1158.3,"Harvest","Spring/Summer/Autumn"],"AL-F11-04":[2151.3,1236.8,"Harvest","Spring/Summer/Autumn"],"AL-F11-05":[2134.3,1240.3,"Dig root","Spring/Summer/Autumn"],"AL-F11-06":[2141.2,1207.2,"Scrape lichen","Year round"],"AL-F11-07":[2136.3,1169.4,"Harvest","Spring/Summer/Autumn"],"AL-F11-08":[2131.3,1201.3,"Tap resin","Year round"],"AL-F11-09":[2083.5,1245.2,"Scrape sample","Year round"],"AL-F11-10":[2098,1243.5,"Harvest","Spring/Summer/Autumn"],"AL-F11-11":[2091.1,1265.2,"Harvest","Spring/Summer/Autumn"],"AL-F11-12":[2136,1182,"Gather or mine","Year round"],"AL-F11-13":[2124.1,1182.7,"Gather bloom","Spring/Summer/Autumn"],"AL-F11-14":[2130,1189.1,"Harvest","Spring/Summer/Autumn"],"AL-F11-15":[2157.2,1217.6,"Harvest","Spring/Summer/Autumn"],"AL-F11-16":[2134.5,1160.3,"Harvest","Spring/Summer/Autumn"],"AL-F11-17":[2161.1,1196.2,"Dig root","Spring/Summer/Autumn"],"AL-F11-18":[2157.2,1191.4,"Scrape lichen","Year round"],"AL-F11-19":[2135.3,1234.1,"Harvest","Spring/Summer/Autumn"],"AL-F11-20":[2107.5,1156.4,"Tap resin","Year round"],"AL-F11-21":[2120.6,1225.7,"Scrape sample","Year round"],"AL-F11-22":[2152.3,1170.5,"Harvest","Spring/Summer/Autumn"],"AL-F11-23":[2104.7,1261.3,"Harvest","Spring/Summer/Autumn"],"AL-F11-24":[2183.7,1325.2,"Gather or mine","Year round"],"AL-F11-25":[2252.8,1246.1,"Gather bloom","Spring/Summer/Autumn"],"AL-F11-26":[2119.1,1244.5,"Harvest","Spring/Summer/Autumn"],"AL-F11-27":[2166.2,1208.5,"Harvest","Spring/Summer/Autumn"],"AL-F11-28":[2118.1,1278,"Harvest","Spring/Summer/Autumn"],"AL-F11-29":[2123.8,1237.7,"Dig root","Spring/Summer/Autumn"],"AL-F11-30":[2253.8,1159.4,"Scrape lichen","Year round"],"AL-F11-31":[2145.2,1210.8,"Harvest","Spring/Summer/Autumn"],"AL-F11-32":[2131.9,1160.2,"Tap resin","Year round"],"AL-F11-33":[2070.5,1154.4,"Scrape sample","Year round"],"AL-F11-34":[2134.3,1222.7,"Harvest","Spring/Summer/Autumn"],"AL-F11-35":[2166,1193.5,"Harvest","Spring/Summer/Autumn"],"AL-F11-36":[2119.6,1308.3,"Gather or mine","Year round"],"AL-F11-37":[2060.7,1134.4,"Gather bloom","Spring/Autumn/Winter"],"AL-F11-38":[2152.9,1192,"Harvest","Spring/Summer/Autumn"],"AL-F11-39":[2141.1,1158.7,"Harvest","Spring/Summer/Autumn"],"AL-F11-40":[2166.3,1187.6,"Harvest","Spring/Summer/Autumn"],"AL-F11-41":[2147,1177.2,"Dig root","Spring/Summer/Autumn"],"AL-F11-42":[2078,1128,"Scrape lichen","Year round"],"AL-F11-43":[2097.2,1154.9,"Harvest","Spring/Summer/Autumn"],"AL-F11-44":[2120.2,1149.4,"Tap resin","Year round"],"AL-F11-45":[2168.7,1217,"Scrape sample","Year round"],"AL-F11-46":[2124.9,1270.1,"Harvest","Spring/Summer/Autumn"],"AL-F11-47":[2155.7,1172.7,"Harvest","Spring/Summer/Autumn"],"AL-F11-48":[2248.8,1244.3,"Gather or mine","Year round"],"AL-F11-49":[2172,1214.4,"Gather bloom","Spring/Summer/Autumn"],"AL-F11-50":[2105,1242.1,"Harvest","Spring/Summer/Autumn"],"AL-F11-51":[2152.5,1160.1,"Harvest","Spring/Summer/Autumn"],"AL-F11-52":[2120.5,1169.8,"Harvest","Spring/Summer/Autumn"],"AL-F11-53":[2130.2,1145.8,"Dig root","Spring/Summer/Autumn"],"AL-F11-54":[2173.8,1175.8,"Scrape lichen","Year round"],"AL-F11-55":[2129.8,1194.2,"Harvest","Spring/Summer/Autumn"],"AL-F11-56":[2157.6,1189.8,"Tap resin","Year round"],"AL-F11-57":[2129.5,1224.2,"Scrape sample","Year round"],"AL-F11-58":[2129,1210.9,"Harvest","Spring/Summer/Autumn"],"AL-F11-59":[2125.8,1202.3,"Harvest","Spring/Summer/Autumn"],"AL-F11-60":[2168,1229.7,"Gather or mine","Year round"],"AL-F12-01":[2061.8,1123.3,"Harvest","Spring/Summer/Winter"],"AL-F12-02":[2134.8,1125.8,"Reel silk","Spring/Summer/Winter"],"AL-F12-03":[2205.6,1074.1,"Harvest","Spring/Summer/Winter"],"AL-F12-04":[2179.9,1101.5,"Harvest","Spring/Summer/Winter"],"AL-F12-05":[2184.7,1107.1,"Dig root","Spring/Summer/Winter"],"AL-F12-06":[2131.8,1124.1,"Scrape sample","Year round"],"AL-F12-07":[2195.2,1093.8,"Harvest","Spring/Summer/Winter"],"AL-F12-08":[2001.3,1267.9,"Tap resin","Year round"],"AL-F12-09":[2039.1,1139,"Scrape sample","Year round"],"AL-F12-10":[2083.3,1110,"Harvest","Spring/Summer/Winter"],"AL-F12-11":[2070.8,1329.3,"Harvest","Spring/Summer/Winter"],"AL-F12-12":[2141,1182,"Gather or mine","Year round"],"AL-F12-13":[2135.2,1091.1,"Harvest","Spring/Summer/Winter"],"AL-F12-14":[2161.3,1075.8,"Harvest","Spring/Summer/Winter"],"AL-F12-15":[2102.9,1114.5,"Harvest","Spring/Summer/Winter"],"AL-F12-16":[2060,1137.7,"Harvest","Spring/Summer/Winter"],"AL-F12-17":[2167.7,1116.5,"Dig root","Spring/Summer/Winter"],"AL-F12-18":[2038.8,1107.8,"Scrape sample","Year round"],"AL-F12-19":[2072.1,1140.2,"Harvest","Spring/Summer/Winter"],"AL-F12-20":[2145.2,1124.4,"Tap resin","Year round"],"AL-F12-21":[2019.3,1128.2,"Scrape sample","Year round"],"AL-F12-22":[2129.2,1129.5,"Harvest","Spring/Summer/Winter"],"AL-F12-23":[2022.2,1110.3,"Harvest","Spring/Summer/Winter"],"AL-F12-24":[1998.4,1133.6,"Gather or mine","Year round"],"AL-F12-25":[2210.3,1114.7,"Harvest","Spring/Summer/Winter"],"AL-F12-26":[1974.6,1209.1,"Harvest","Spring/Summer/Winter"],"AL-F12-27":[2086.4,1130.4,"Harvest","Spring/Summer/Winter"],"AL-F12-28":[2075.6,1143,"Harvest","Spring/Summer/Winter"],"AL-F12-29":[2051.7,1085.5,"Dig root","Spring/Summer/Winter"],"AL-F12-30":[2056.9,1130.6,"Scrape sample","Year round"],"AL-F12-31":[2187.1,1073.9,"Harvest","Spring/Summer/Winter"],"AL-F12-32":[2065.3,1131.5,"Tap resin","Year round"],"AL-F12-33":[2098.5,1112.4,"Scrape sample","Year round"],"AL-F12-34":[2045.9,1317.4,"Harvest","Spring/Summer/Winter"],"AL-F12-35":[2054.6,1112.7,"Harvest","Spring/Summer/Winter"],"AL-F12-36":[2045.6,1069.9,"Gather or mine","Year round"],"AL-F12-37":[2067.4,1125,"Harvest","Spring/Summer/Winter"],"AL-F12-38":[2087.9,1099.7,"Harvest","Spring/Summer/Winter"],"AL-F12-39":[2135.6,1116.9,"Harvest","Spring/Summer/Winter"],"AL-F12-40":[2216,1094.7,"Harvest","Spring/Summer/Winter"],"AL-F12-41":[2075.7,1110.4,"Dig root","Spring/Summer/Winter"],"AL-F12-42":[2184.1,1102,"Scrape sample","Year round"],"AL-F12-43":[2033,1067.9,"Harvest","Spring/Summer/Winter"],"AL-F12-44":[2022.6,1101.5,"Tap resin","Year round"],"AL-F12-45":[2018.5,1126.3,"Scrape sample","Year round"],"AL-F12-46":[2248.7,1308.6,"Harvest","Spring/Summer/Winter"],"AL-F12-47":[2145.5,1108.8,"Harvest","Spring/Summer/Winter"],"AL-F12-48":[2061.3,1149,"Gather or mine","Year round"],"AL-F12-49":[2102.7,1101.6,"Harvest","Spring/Summer/Winter"],"AL-F12-50":[2104.2,1105.8,"Harvest","Spring/Summer/Winter"],"AL-F12-51":[2018.3,1304.3,"Harvest","Spring/Summer/Winter"],"AL-F12-52":[2115.3,1128.1,"Harvest","Spring/Summer/Winter"],"AL-F12-53":[2007.8,1100.1,"Dig root","Spring/Summer/Winter"],"AL-F12-54":[2118.8,1113.9,"Scrape sample","Year round"],"AL-F12-55":[2091.2,1108.9,"Harvest","Spring/Summer/Winter"],"AL-F12-56":[2183.8,1112,"Tap resin","Year round"],"AL-F12-57":[2152.4,1098.8,"Scrape sample","Year round"],"AL-F12-58":[2035.1,1139.7,"Harvest","Spring/Summer/Winter"],"AL-F12-59":[2150.9,1105.1,"Harvest","Spring/Summer/Winter"],"AL-F12-60":[2157.9,1053,"Gather or mine","Year round"]}
 return {all,rows,atlas,cell,install,scatter,sites,provinces}
})()

// Integer drawing tools shared by the inventory and instanced world atlas.
function fieldBrush(a=new Uint32Array(1024)){
 function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[x+y*32]=c}
 function line(x,y,u,v,c){
  const n=Math.ceil(Math.hypot(u-x,v-y))||1
  for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c)
 }
 function egg(x,y,w,h,c){
  for(let i=-h;i<=h;i++){
   const r=Math.floor(w*Math.sqrt(1-i*i/h/h))
   line(x-r,y+i,x+r,y+i,c)
  }
 }
 function blade(x,y,u,v,w,c,h){
  const n=Math.hypot(u-x,v-y)||1
  for(let i=0;i<=n;i++){
   const t=i/n,r=w*Math.sin(t*Math.PI),X=x+(u-x)*t,Y=y+(v-y)*t
   line(X-r*(v-y)/n,Y+r*(u-x)/n,X+r*(v-y)/n,Y-r*(u-x)/n,c)
  }
  line(x,y,u,v,h)
 }
 return {a,dot,line,egg,blade}
}
function specimen({p,b,kind,id,mat},stage){
 const {a,line,dot,egg,blade}=fieldBrush()
 const {sin,cos,PI}=Math
 const c=stage===1?0x9c8060:[[0xff9458,0xf25580,0x68dfcd,0x9ca1ff,0xefce57],[0xaa7dfb,0xf974c8,0x76e2e2,0xf0578a,0xa09fff],[0x73b3f5,0xffae6c,0xd6a9ff,0x59dfc0,0xffdd87]][p][b]
 const D=[0x18394b,0x412550,0x243665][p],L=[0x46a789,0x875390,0x518aaa][p],H=[0xb6f5a3,0xffc5f9,0xc2f2ff][p],W=0xfff7da
 const j=+id.slice(-2),s=(j+p)%2?1:-1,m=2+b,x=15+s*(b-2),y=8+(j*7+p*3)%7
 function bud(u,v,r){
  egg(u,v,r,r+1,D);egg(u,v-1,r-1,r,c);dot(u-1,v-2,W)
 }
 function spray(X,Y,n,r,t,col){
  for(let i=0;i<n;i++){
   const q=t+i*2*PI/n,R=r-(i%2)*2
   blade(X,Y,X+R*cos(q),Y+R*sin(q),1+(b%3)*.5,col,i%2?H:W)
  }
 }
 if(mat){
  for(let i=0;i<4+m;i++){
   const t=i*2.4+j,R=4+i*.92,u=15+R*sin(t),v=16+R*cos(t)
   blade(16,16,u,v,3,L,H)
   if(kind==='lichen')spray(u,v,3+b,4,t,c)
   else {egg(u,v,2+b%2,3,c);egg(u,v-1,2,1,D);dot(u-2,v-2,W)}
  }
  bud(16,16,3)
 }else if(kind==='mangrove'){
  for(let i=0;i<m+2;i++){
   const u=2+i*27/(m+1)
   blade(16,18,u,26+i%3,1,D,L);line(u,25+i%3,u+s,30,D)
  }
  blade(16,23,x,7,3,D,L)
  for(let i=0;i<m;i++){
   const u=5+20*i/(m-1),v=6+4*sin(i*4+b)
   line(x,15,u,v,D);egg(u,v,5,3,L);blade(u-4,v,u+4,v-3,2,L,H);bud(u,v+4,2)
  }
 }else if(kind==='sponge'){
  for(let i=0;i<m;i++){
   const u=5+i*21/(m-1),v=6+(i*7+b*3)%14,r=5-b%3
   blade(16,30,u,v,r,D,c)
   for(let h=0;h<5;h++)line(u-r+1,v+h,u+r-1,v+h,c)
   egg(u,v,r,3,H);egg(u,v,r-1,2,D);dot(u+1,v+4,W)
  }
 }else if(kind==='urchin'||kind==='anemone'){
  const spine=kind==='urchin'
  for(let i=0;i<9+3*b;i++){
   const t=PI*(.93+i*1.14/(8+3*b)),u=16+cos(t)*(14-i%3),v=22+sin(t)*(20-i%4)
   if(spine)blade(16,23,u,v,1,D,c)
   else {line(16,27,u+s*3,v+6,L);line(u+s*3,v+6,u,v,H);bud(u,v,1+b%2)}
  }
  egg(16,24,8+b,5,D);egg(16,22,7,3,c);egg(16,21,4,1,W)
 }else if(kind==='bladderwrack'||kind==='Zephyr Silk'||kind==='needlegrass'){
  for(let i=0;i<m+2;i++){
   const u=3+i*25/(m+1),v=3+(i*5+j)%12
   for(let h=0;h<29-v;h++){
    const t=h/(29-v),q=16+(u-16)*t+sin(t*(5+b)+i)*2
    line(q,29-h,q+1,29-h,i%2?L:H)
    if(kind==='bladderwrack'&&h%7===4)bud(q,29-h,2)
   }
   blade(u+sin(5+b+i)*2,v+1,u+s*2,v-3,1,c,W)
  }
 }else if(kind==='salt'){
  for(let i=0;i<m+1;i++){
   const u=5+i*21/m,v=5+(i*11+b*7)%16
   blade(16,29,u,v,5-b%3,D,H);blade(u,v,u-s*3,24,2,c,W)
  }
 }else{
  const n=[1,3,2,4,5][b],root=16+s*3
  for(let i=0;i<n;i++){
   const u=n===1?x:6+i*19/(n-1),v=n===1?y:6+(i*7+j+p)%11,r=n===1?6:n<4?4:3
   const bend=u+sin(i+j)*4
   blade(root,30,bend,19,2,D,L);line(bend,19,u,v,H)
   if(kind==='thorn'||kind==='briar'||kind==='Forked Shadow'){
    for(let h=0;h<4;h++)blade(bend,20+h*2,bend+(h%2?1:-1)*(4+b),14+h*3,1,D,c)
    blade(u,v+6,u-4,v-4,2,L,c);blade(u,v+6,u+3,v-5,1,c,W)
   }else if(kind==='plumcap'){
    egg(u,v,r+2,r,c);egg(u,v+2,r+2,2,D);line(u-r,v+1,u+r,v+1,H)
    for(let h=0;h<r;h++)dot(u-r+h*2,v-1-h%3,W)
   }else if(kind==='puffball'){
    spray(u,v,8+b,r+3,p,c);bud(u,v,r-1)
   }else if(kind==='bellwort'){
    for(let h=0;h<6;h++)line(u-1-h*.55,v+h,u+1+h*.55,v+h,h===5?H:c)
    line(u,v+5,u,v+8,W)
   }else if(kind==='resin'||kind==='Balloon Pear'){
    blade(u,v-5,u,v+6,r,c,H);bud(u,v+2,r-1)
    if(kind==='Balloon Pear')for(let q of [-1,1])blade(u,v,u+q*10,v-6,2,L,W)
   }else if(kind==='buckleroot'){
    blade(root,30,u,18,4,c,W);spray(u,v,5+b,r+1,j,L)
   }else{
    egg(u,v,r+1,r,L);blade(u-r,v,u+r,v-3,2,L,H);bud(u,v+4,2)
   }
  }
  for(let i=0;i<m;i++){
   const q=i%2?1:-1
   blade(root,29,16+q*(13-i),27-(i*3+j)%13,1+j%3,L,i%2?H:c)
  }
 }
 if(stage>=2)for(let i=0;i<a.length;i++)if(mat?Math.hypot(i%32-16,(i>>5)-16)>(stage===3?5:10):(i>>5)<(stage===3?24:14))a[i]=0
 return a
}

const variantIds=new Set(['AL-F00-03','AL-F00-08','AL-F00-09','AL-F00-12','AL-F00-13','AL-F00-14','AL-F00-16','AL-F00-17','AL-F00-18',"AL-F01-21", "AL-F01-25", "AL-F01-33", "AL-F01-46", "AL-F01-45", "AL-F01-49", "AL-F01-52", "AL-F01-58", "AL-F01-57", "AL-F02-02", "AL-F02-13", "AL-F02-14", "AL-F11-18", "AL-F02-18", "AL-F02-25", "AL-F02-26", "AL-F11-30", "AL-F02-30", "AL-F02-37", "AL-F02-38", "AL-F11-42", "AL-F02-42", "AL-F02-49", "AL-F02-50", "AL-F11-54", "AL-F02-54", "AL-F11-49", "AL-F10-01", "AL-F10-06", "AL-F10-13", "AL-F10-15", "AL-F10-16", "AL-F10-17", "AL-F10-18", "AL-F10-25", "AL-F10-27", "AL-F10-29", "AL-F10-30", "AL-F10-37", "AL-F10-39", "AL-F10-40", "AL-F10-41", "AL-F10-42", "AL-F10-49", "AL-F10-51", "AL-F10-52", "AL-F10-53", "AL-F10-54", "AL-F01-06", "AL-F01-11", "AL-F01-12", "AL-F01-15", "AL-F01-18", "AL-F01-23", "AL-F01-24", "AL-F01-27", "AL-F01-30", "AL-F01-35", "AL-F01-36", "AL-F01-39", "AL-F01-42", "AL-F01-47", "AL-F01-48", "AL-F01-51", "AL-F01-54", "AL-F01-59", "AL-F01-60", "AL-F02-09", "AL-F02-11", "AL-F02-12", "AL-F02-15", "AL-F02-17", "AL-F02-19", "AL-F02-20", "AL-F02-21", "AL-F02-22", "AL-F02-23", "AL-F02-24", "AL-F02-27", "AL-F02-29", "AL-F02-31", "AL-F02-32", "AL-F02-33", "AL-F02-34", "AL-F02-35", "AL-F02-36", "AL-F02-39", "AL-F02-41", "AL-F02-43", "AL-F02-44", "AL-F02-45", "AL-F02-46", "AL-F02-47", "AL-F02-48", "AL-F02-51", "AL-F02-53", "AL-F02-55", "AL-F02-56", "AL-F02-57", "AL-F02-58", "AL-F02-59", "AL-F02-60", "AL-F03-02", "AL-F03-03", "AL-F03-04", "AL-F03-05", "AL-F03-06", "AL-F03-07", "AL-F03-09", "AL-F03-11", "AL-F03-12", "AL-F03-15", "AL-F03-18", "AL-F03-19", "AL-F03-20", "AL-F03-21", "AL-F03-22", "AL-F03-23", "AL-F03-24", "AL-F03-26", "AL-F03-27", "AL-F03-29", "AL-F03-30", "AL-F03-31", "AL-F03-32", "AL-F03-33", "AL-F03-35", "AL-F03-36", "AL-F03-39", "AL-F03-41", "AL-F03-42", "AL-F03-43", "AL-F03-44", "AL-F03-45", "AL-F03-46", "AL-F03-47", "AL-F03-48", "AL-F03-49", "AL-F03-51", "AL-F03-53", "AL-F03-54", "AL-F03-55", "AL-F03-56", "AL-F03-57", "AL-F03-58", "AL-F03-59", "AL-F03-60", "AL-F04-02", "AL-F04-03", "AL-F04-06", "AL-F04-09", "AL-F04-11", "AL-F04-14", "AL-F04-15", "AL-F04-17", "AL-F04-18", "AL-F04-19", "AL-F04-20", "AL-F04-21", "AL-F04-22", "AL-F04-23", "AL-F04-25", "AL-F04-26", "AL-F04-27", "AL-F04-29", "AL-F04-30", "AL-F04-31", "AL-F04-32", "AL-F04-33", "AL-F04-34", "AL-F04-35", "AL-F04-37", "AL-F04-38", "AL-F04-39", "AL-F04-41", "AL-F04-42", "AL-F04-43", "AL-F04-44", "AL-F04-45", "AL-F04-46", "AL-F04-47", "AL-F04-49", "AL-F04-50", "AL-F04-51", "AL-F04-52", "AL-F04-53", "AL-F04-54", "AL-F04-55", "AL-F04-56", "AL-F04-57", "AL-F04-58", "AL-F04-59", "AL-F05-03", "AL-F05-04", "AL-F05-06", "AL-F05-07", "AL-F05-08", "AL-F05-09", "AL-F05-11", "AL-F05-13", "AL-F05-14", "AL-F05-15", "AL-F05-16", "AL-F05-17", "AL-F05-18", "AL-F05-19", "AL-F05-20", "AL-F05-21", "AL-F05-22", "AL-F05-23", "AL-F05-25", "AL-F05-26", "AL-F05-27", "AL-F05-28", "AL-F05-29", "AL-F05-30", "AL-F05-31", "AL-F05-32", "AL-F05-33", "AL-F05-34", "AL-F05-35", "AL-F05-37", "AL-F05-38", "AL-F05-39", "AL-F05-40", "AL-F05-41", "AL-F05-42", "AL-F05-43", "AL-F05-44", "AL-F05-45", "AL-F05-46", "AL-F05-47", "AL-F05-49", "AL-F05-50", "AL-F05-51", "AL-F05-52", "AL-F05-53", "AL-F05-54", "AL-F05-55", "AL-F05-56", "AL-F05-57", "AL-F05-58", "AL-F05-59", "AL-F06-03", "AL-F06-04", "AL-F06-05", "AL-F06-06", "AL-F06-07", "AL-F06-08", "AL-F06-09", "AL-F06-10", "AL-F06-11", "AL-F06-13", "AL-F06-14", "AL-F06-15", "AL-F06-16", "AL-F06-17", "AL-F06-18", "AL-F06-19", "AL-F06-20", "AL-F06-21", "AL-F06-22", "AL-F06-23", "AL-F06-25", "AL-F06-26", "AL-F06-27", "AL-F06-28", "AL-F06-29", "AL-F06-30", "AL-F06-31", "AL-F06-32", "AL-F06-33", "AL-F06-34", "AL-F06-35", "AL-F06-36", "AL-F06-37", "AL-F06-38", "AL-F06-39", "AL-F06-40", "AL-F06-41", "AL-F06-42", "AL-F06-43", "AL-F06-44", "AL-F06-45", "AL-F06-46", "AL-F06-47", "AL-F06-48", "AL-F06-49", "AL-F06-50", "AL-F06-51", "AL-F06-52", "AL-F06-53", "AL-F06-54", "AL-F06-55", "AL-F06-56", "AL-F06-57", "AL-F06-58", "AL-F06-59", "AL-F06-60", "AL-F07-03", "AL-F07-06", "AL-F07-09", "AL-F07-11", "AL-F07-12", "AL-F07-13", "AL-F07-14", "AL-F07-15", "AL-F07-17", "AL-F07-18", "AL-F07-19", "AL-F07-20", "AL-F07-21", "AL-F07-22", "AL-F07-23", "AL-F07-24", "AL-F07-25", "AL-F07-26", "AL-F07-27", "AL-F07-29", "AL-F07-30", "AL-F07-31", "AL-F07-33", "AL-F07-34", "AL-F07-35", "AL-F07-36", "AL-F07-37", "AL-F07-38", "AL-F07-39", "AL-F07-41", "AL-F07-42", "AL-F07-45", "AL-F07-46", "AL-F07-47", "AL-F07-48", "AL-F07-49", "AL-F07-50", "AL-F07-51", "AL-F07-52", "AL-F07-53", "AL-F07-54", "AL-F07-55", "AL-F07-56", "AL-F07-57", "AL-F07-58", "AL-F07-59", "AL-F07-60", "AL-F08-03", "AL-F08-04", "AL-F08-06", "AL-F08-07", "AL-F08-09", "AL-F08-10", "AL-F08-11", "AL-F08-13", "AL-F08-14", "AL-F08-15", "AL-F08-16", "AL-F08-17", "AL-F08-18", "AL-F08-19", "AL-F08-20", "AL-F08-21", "AL-F08-22", "AL-F08-23", "AL-F08-25", "AL-F08-26", "AL-F08-27", "AL-F08-28", "AL-F08-29", "AL-F08-30", "AL-F08-31", "AL-F08-32", "AL-F08-33", "AL-F08-34", "AL-F08-35", "AL-F08-37", "AL-F08-38", "AL-F08-39", "AL-F08-40", "AL-F08-41", "AL-F08-42", "AL-F08-43", "AL-F08-45", "AL-F08-46", "AL-F08-47", "AL-F08-49", "AL-F08-50", "AL-F08-51", "AL-F08-52", "AL-F08-53", "AL-F08-54", "AL-F08-55", "AL-F08-56", "AL-F08-57", "AL-F08-58", "AL-F08-59", "AL-F09-02", "AL-F09-03", "AL-F09-04", "AL-F09-05", "AL-F09-06", "AL-F09-07", "AL-F09-08", "AL-F09-09", "AL-F09-10", "AL-F09-11", "AL-F09-13", "AL-F09-14", "AL-F09-15", "AL-F09-16", "AL-F09-17", "AL-F09-18", "AL-F09-19", "AL-F09-20", "AL-F09-21", "AL-F09-22", "AL-F09-23", "AL-F09-25", "AL-F09-26", "AL-F09-27", "AL-F09-28", "AL-F09-29", "AL-F09-30", "AL-F09-31", "AL-F09-32", "AL-F09-33", "AL-F09-34", "AL-F09-35", "AL-F09-37", "AL-F09-38", "AL-F09-39", "AL-F09-40", "AL-F09-41", "AL-F09-42", "AL-F09-43", "AL-F09-44", "AL-F09-45", "AL-F09-46", "AL-F09-47", "AL-F09-49", "AL-F09-50", "AL-F09-51", "AL-F09-52", "AL-F09-53", "AL-F09-54", "AL-F09-55", "AL-F09-56", "AL-F09-57", "AL-F09-58", "AL-F09-59", "AL-F10-24", "AL-F10-34", "AL-F10-44", "AL-F10-46", "AL-F10-48", "AL-F10-56", "AL-F10-58", "AL-F10-60", "AL-F11-20", "AL-F11-50", "AL-F11-53", "AL-F11-56", "AL-F11-58", "AL-F11-59", "AL-F12-04", "AL-F12-09", "AL-F12-14", "AL-F12-16", "AL-F12-19", "AL-F12-21", "AL-F12-22", "AL-F12-23", "AL-F12-26", "AL-F12-28", "AL-F12-29", "AL-F12-31", "AL-F12-32", "AL-F12-33", "AL-F12-34", "AL-F12-38", "AL-F12-40", "AL-F12-41", "AL-F12-43", "AL-F12-44", "AL-F12-45", "AL-F12-46", "AL-F12-47", "AL-F12-50", "AL-F12-51", "AL-F12-52", "AL-F12-53", "AL-F12-54", "AL-F12-55", "AL-F12-56", "AL-F12-57", "AL-F12-58", "AL-F12-59"])
function growVariant(row,stage,original){
 if(!variantIds.has(row.id)||stage===3)return original
 const {a,dot,line,blade,egg}=fieldBrush()
 const seed=(+row.id.slice(4,6)*60+ +row.id.slice(-2))*137
 const mode=seed%7,side=seed%2?1:-1,tilt=(seed%13-6)/22
 const colors=[...new Set(original)].filter(Boolean).sort((u,v)=>lum(u)-lum(v))
 function lum(c){return (c>>16)*2+(c>>8&255)*3+(c&255)}
 if(!colors.length)return original
 const lo=colors[0],mid=colors[Math.floor(colors.length/2)],hi=colors.at(-1)
 function shoot(cx,base,w,h,slope,flip){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const c=original[Math.floor(y*32/h)*32+Math.floor(x*32/w)]
   if(c)dot(cx+flip*(x-w/2)+(h-y)*slope,base-h+y,c)
  }
 }
 if(['Clam','Oyster','Limpet','urchin','salt','plumcap','Mushroom','Giant fungus','puffball','Spore sac','cap','gill','morel','truffle'].includes(row.kind)){
  // Clusters vary in age, lean, spacing and number of fruiting bodies.
  const size=18+seed%11
  shoot(16+side*3,31,size,21+(seed>>2)%11,tilt*.6,side)
  shoot(16-side*8,31,11+mode,11+(seed>>1)%12,-side*.11,-side)
  if(mode%3)shoot(16+side*9,32,10+mode,9+seed%8,side*.09,side)
 }else if(row.mat||row.kind==='lichen'||row.kind==='cupmoss'||row.kind==='Lichen'){
  for(let j=0;j<3+mode%3;j++){
   const t=j*(1.7+mode*.21)+seed,r=5+j*1.6
   shoot(16+r*Math.sin(t),23+r*Math.cos(t),9+(seed>>3)%8,10+j,0,j%2?1:-1)
  }
  shoot(16,22,10+mode,10+mode,tilt,side)
 }else{
  const H=20+(seed>>2)%12,W=15+(seed>>4)%15
  if(mode===0||mode===4)shoot(16-side*8,31,15,13+seed%7,-side*.16,-side)
  if(mode===1||mode===5)for(let d of [-1,1])shoot(16+d*7,31,13,14+seed%12,d*.19,d)
  shoot(16+(mode%2?0:side*3),32,W,H,tilt,side)
  const u=16+(mode%2?0:side*3)
  for(let j=0;j<1+(seed>>3)%4;j++){
   const q=j%2?side:-side,v=3+(seed+7*j)%21,x=16+q*(9+(seed+j)%6)
   if(mode===2||mode===5){
    line(u,28,x,v,mid)
    for(let i=0;i<4;i++)blade(x+(u-x)*i/6,v+(28-v)*i/6,x+(i%2?3:-3),v+i*2-2,1,mid,hi)
   }else if(mode===3||mode===6){
    line(u,27,x,v,lo);egg(x,v,2+j%2,3,mid);line(x-1,v-2,x-1,v,hi)
   }else blade(u,29,x,v+4,1+(seed+j)%3,mid,hi)
  }
 }
 return a
}

// Vessels for liquids, cut specimens for solids. Outlines vary with source and material.
function harvestIcon(r,m,color,rare){
 const id=Number(r.monster.slice(-3)),name=r.name.split(' · ').at(-1)
 const f=id%5,w=14+id%10,y=15+Math.floor(id/10)%8,h=5+Math.floor(id/80)*3
 const path=(d,c,stroke=2)=>'<path fill="'+c+'" stroke="#281d35" stroke-width="'+stroke+'" d="'+d+'"/>'
 let art=''
 if(/marrow|grit|powder|salt|dust|ash|residue/.test(name)){
  const n=3+id%5
  for(let j=0;j<n;j++){
   const x=10+44*j/(n-1),t=9+(id*13+j*(7+m))%29,b=44+(id+j*7)%12
   art+=path('M30 54L'+(x-7)+' '+(t+10)+'L'+x+' '+t+'L'+(x+6)+' '+(t+5)+'L'+(x+5)+' '+b+'Z',color)
   art+='<path fill="#fff" opacity=".55" d="M'+x+' '+(t+2)+'l-5 9 4 5Z"/>'
  }
 }else{
  const neck=5+id%7,left=32-w,right=32+w
  const sides=[
   'L'+left+' 33V46L21 56H43L'+right+' 46V33',
   'Q'+(left-8)+' 45 23 56H41Q'+(right+8)+' 45 '+(32+neck)+' '+y,
   'L'+left+' 49L16 56H48L'+right+' 49',
   'L'+left+' 27L26 57H38L'+right+' 27',
   'L'+left+' 40L32 59L'+right+' 40']
  art+=path('M'+(32-neck)+' '+(y-h)+'V'+y+sides[(Math.floor(id/5)+m)%5]+'L'+(32+neck)+' '+y+'V'+(y-h)+'Z',color)
  art+=path('M'+(29-neck)+' '+Math.max(2,y-h-3)+'h'+(6+2*neck)+'v'+(3+f)+'h-'+(6+2*neck)+'Z','#d8a460')
  art+='<path fill="#fff" opacity=".65" d="M29 26L23 40L27 44Z"/>'
  for(let i=0;i<=m%4;i++)art+='<circle cx="'+(32+i%2*5)+'" cy="'+(45-i*4)+'" r="1.8" fill="#412331"/>'
  const side=id%2?1:-1
  art+=path('M'+(32+side*neck)+' '+y+'l'+side*(5+id%9)+' '+(id%7+3)+' -3 7 -4 -2Z','#ffdd87',1)
 }
 return iconFrame(art+(rare?'<path fill="#ffdf80" stroke="#573344" d="M51 2L54 10L61 13L54 16L51 24L48 16L41 13L48 10Z"/>':''))
}
function sampleFrame(pixels){
 const paths={}
 pixels.forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
 return iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
}
function mineralFrame({b,k,color},rock){
 const {a,blade,egg,line}=fieldBrush()
 egg(16,24,14,5,rock)
 for(let i=0;i<b+3;i++){
  const x=4+i*23/(b+2),y=4+(i*(5+k)+k*3+b)%15
  if(k===2){egg(x,y+5,4,5,color);egg(x,y+5,2,3,rock)}
  else blade(16,26,x,y,3+k%3,rock,color)
  line(x,y+1,x+1,y+5,0xfff5e1)
 }
 return sampleFrame(a)
}
function treeFrame(id,sap){
 const b=Math.floor((+id.slice(-2)-1)/12)
 const {a,blade,egg,line}=fieldBrush()
 for(let j=0;j<=b;j++){
  const x=b?6+j*20/b:16,y=13+(j*7+b)%10
  line(17,5,x,y,0x79452a)
  if(sap)blade(x,y-6,x,y+6,4,0xbd4a15,0xffae36)
  else blade(x,y,x+(j%2?6:-6),y-9,3,0x497935,0xbfe25a)
  egg(x,y+2,5-b%3,5, sap?0xef9124:[0xe65730,0xc4db51,0xad5f99,0xe4af61,0xa75e43][b])
  line(x-2,y,x-1,y-1,0xffefb3)
 }
 return sampleFrame(a)
}
