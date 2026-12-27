// AL13 • Province, habitat, growth form. Existing AL07–09 templates retain their art and sites.
const AL13=(()=>{
 const provinces=['Malidor Heartlands','Mycoria','Gloamweald']
 const forms=['bellwort','briar','plumcap','needlegrass','buckleroot','lichen','hazel','resin','cupmoss','thorn','puffball','salt']
 const fungi=['cap','gill','stinkhorn','threadmoss','shelf','puffball','truffle','jelly','cup','veil','morel','mold']
 const palettes=[
 [0xe68839,0xeccc56,0xc88b46,0xe7a88d,0x64bc94],
 [0xe65870,0x379fdf,0xe99329,0xb56afa,0x9bd860],
 [0x9488ff,0xf79bd0,0x9bdde9,0x63d8ae,0xc073ed]]
 const all=MaxxiaData.AL01.ingredients.filter(r=>/^AL-F0[123]-/.test(r.id))
 const rows=[]
 const low=new Set(['cupmoss','lichen','mold','threadmoss'])
 const mix=(c,m)=>[16,8,0].reduce((v,k)=>v|(Math.min(255,Math.round((c>>k&255)*m))<<k),0)
 function setup(){
  for(const r of all){
   const p=provinces.indexOf(r.province),j=Number(r.id.slice(-2))-1,b=Math.floor(j/12),f=j%12
   if(p===0&&j>1&&![2,5,10,11].includes(f)||p===1&&[0,1,5].includes(f)||p===2&&[0,13].includes(j))continue
   const kind=({'AL-F01-01':'wheat','AL-F01-02':'cress','AL-F03-02':'berry'})[r.id]||(p===1?fungi:forms)[f]
   const mat=low.has(kind),woody=['hazel','resin','thorn','berry','shelf'].includes(kind)
   const h=mat?.15:woody?1.35:kind==='wheat'?1.12:p===1?.78:.87
   const seasons=mat||['salt','resin','shelf'].includes(kind)?[0,1,2,3]:b===4?[0,2,3]:[0,1,2]
   rows.push({id:r.id,displayName:r.name,alias:r.id,p,b,kind,mat,h,w:woody?1.23:mat?1.05:.92,
    weightGrams:kind==='salt'?65:woody?50:25,respawnHours:kind==='salt'?96:woody?72:mat?36:24+b*6,seasons,
    verb:kind==='resin'?'Tap resin':kind==='salt'?'Gather crystals':kind==='truffle'?'Dig truffle':kind==='lichen'?'Scrape lichen':'Harvest'})
  }
  if(rows.length!==125)throw Error('AL13 regional registry mismatch')
 }
 setup()
 function cell(i,stage){
  return growVariant(rows[i],stage,baseCell(i,stage))
 }
 function baseCell(index,phase){
  const r=rows[index],{kind:k,b,p}=r,a=new Uint32Array(1024)
  const c=phase===1?0xa17e5c:palettes[p][b],hi=mix(c,1.46),lo=mix(c,.54),dark=mix(c,.3)
  const green=phase===1?0x846440:[0x6eaf43,0x589177,0x328e80][p],light=mix(green,1.48),shadow=mix(green,.46)
  const wood=p===2?0x624c75:0x905731,ivory=p===2?0xd3efff:0xffe5a3
  function dot(x,y,col){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[x+y*32]=col}
  function line(x,y,u,v,col){
   const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
   for(let j=0;j<=n;j++)dot(x+(u-x)*j/n,y+(v-y)*j/n,col)
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++)for(let u=-w;u<=w;u++)if(u*u/w/w+j*j/h/h<=1)dot(x+u,y+j,col)
  }
  function leaf(x,y,d,s){
   for(let j=0;j<=s;j++){
    const h=Math.round(Math.sin(j*Math.PI/s)*s*.35)
    for(let m=-h;m<=h;m++)dot(x+j*d,y-j*.65+m,m<0?light:m===h?shadow:green)
   }
   line(x,y,x+s*d,y-s*.65,green)
  }
  function mound(x,y,w,h,t=c){
   oval(x,y,w,h,dark);oval(x,y-1,w-1,h-1,t)
   line(x-w*.6,y-h*.5,x,y-h+1,mix(t,1.5))
  }
  function bead(x,y){oval(x,y,2,2,lo);oval(x,y-1,2,1,c);dot(x-1,y-1,ivory)}
  const seed=b+1
  if(r.mat){
   const size=[56,28,19,9][phase]
   for(let j=0;j<size;j++){
    const t=j*2.4+b,x=16+Math.cos(t)*Math.sqrt(j)*1.68,y=16+Math.sin(t)*Math.sqrt(j)*1.68
    if(k==='threadmoss'){
     line(x,y,x+Math.sin(t)*4,y-4,green);line(x,y,x-3,y+2,c);dot(x,y,hi)
    }else if(k==='mold'){
     oval(x,y,3,2,j%2?lo:dark);oval(x,y,1,1,j%3?c:hi);dot(x+2,y-2,ivory)
    }else if(k==='cupmoss'){
     oval(x,y,3,3,shadow);line(x,y,x+1,y-3,light);oval(x+1,y-3,2,1,c);dot(x+1,y-3,dark)
    }else{oval(x,y,3,2,lo);oval(x,y-1,2,2,c);dot(x-1,y-2,hi);dot(x,y,dark)}
   }
   return a
  }
  oval(16,30,10,1,shadow)
  if(phase>=2){
   for(let j=-2;j<=2;j++){
    const x=16+j*4,y=phase===3?25:18+j*j
    line(16,30,x,y,lo)
    if(phase===2){if(p===1)mound(x,y,3,3);else leaf(x,y,j<0?-1:1,5)}
   }
   return a
  }
  if(k==='wheat'||k==='needlegrass'){
   for(let j=-4;j<=4;j++){
    const x=16+3*j,y=7+(j*j*seed+12+j)%10
    line(16+j,30,x,y,green);leaf(16+j*2,24,j>0?1:-1,5)
    for(let u=0;u<6;u++)line(x,y-u,x+(u%2?1:-1)*(k==='wheat'?2:1),y-u-2,u%2?hi:c)
   }
  }else if(k==='thorn'){
   for(let j=-2;j<=2;j++){
    const x=16+6*j,y=5+j*j*3+b
    line(16,30,x,22,wood);line(x,22,x,y,lo)
    for(let v=22;v>y;v-=4){
     const d=(v+b)%8<4?-1:1
     line(x,v,x+d*3,v-3,ivory);dot(x,v-1,hi)
    }
    leaf(x,23,j>0?1:-1,4);bead(x,y)
   }
  }else if(['cress','buckleroot','bellwort','briar','berry','thorn','hazel'].includes(k)){
   if(k==='buckleroot')mound(16,25,6,6,wood)
   for(let j=-2;j<=2;j++){
    const x=16+j*5,y=6+Math.abs(j)*3+Math.sin(j+b)*2
    line(16,30,x,y,k==='briar'||k==='thorn'?wood:shadow)
    for(let u=1;u<5;u++){
     const v=x-j*u*.86,w=y+u*3.5,d=u%2?-1:1
     if(k==='thorn'||k==='briar')line(v,w,v+4*d,w-4,ivory)
     if(k==='cress')mound(v,w,4,3,green)
     else leaf(v,w,d,3+(b+u)%4)
    }
    if(k==='bellwort'){line(x,y,x+3,y-3,green);mound(x+3,y,3,4);line(x,y+3,x+6,y+3,hi)}
    else if(k==='hazel'){mound(x,y+4,4,5);oval(x,y,4,2,green)}
    else if(k==='berry'||k==='briar'||k==='thorn'){bead(x,y+2);if(k==='berry')bead(x-2,y+5)}
    else dot(x,y,ivory)
   }
  }else if(k==='shelf'||k==='resin'){
   for(let j=-4;j<=4;j++)line(14+j,31,17+j,4+Math.abs(j),mix(wood,.77+(j+4)%3*.19))
   for(let j=0;j<4;j++){
    const d=j%2?1:-1,x=16+d*6,y=8+j*6
    if(k==='shelf'){mound(x,y,8,4);line(x-6,y+1,x+6,y+1,hi);line(x-5,y+2,x+5,y+2,ivory)}
    else{line(16,y-2,x,y+2,lo);bead(x,y+3);dot(x,y+5,hi);leaf(x,y-2,d,5)}
   }
  }else if(k==='salt'){
   for(let j=-2;j<=2;j++){
    const x=16+5*j,y=4+Math.abs(j)*6+b
    for(let u=-3;u<=3;u++)line(16+j*3+u,30,x+u,y+Math.abs(u),u<0?lo:u===0?hi:c)
   }
  }else{
   for(const [x,y,w] of [[16,10,8],[7,21,5],[24,22,6]]){
    line(x,y,x-1,30,wood);line(x+1,y,x,30,ivory)
    if(k==='stinkhorn'||k==='morel'){
     mound(x,y,Math.ceil(w*.6),w)
     if(k==='morel')for(let j=-2;j<=2;j++)for(let d=-1;d<=1;d++)dot(x+d*2+j%2,y+j*2,dark)
     else{oval(x,y-w+1,3,2,lo);line(x-2,y+3,x-2,y+w,hi)}
    }else if(k==='cup'){mound(x,y+3,w,5);oval(x,y,w,3,hi);oval(x,y,w-2,2,dark)}
    else if(k==='truffle'){mound(x,y+7,w,6,mix(c,.58));for(let j=-3;j<=3;j++)dot(x+j,y+5+j%3,c);leaf(x,y+9,1,5)}
    else if(k==='veil'){
     for(let j=-w;j<=w;j++)line(x,y,x+j,y+10+j%3,j%2?c:lo)
     mound(x,y,w,4)
    }else if(k==='jelly'){
     for(let j=-1;j<=1;j++)mound(x+j*3,y+5+j*j,4,6)
    }else if(k==='puffball'){
     mound(x,y+2,w,w);oval(x,y-w+3,2,1,dark);dot(x+2,y-w,ivory)
    }else{
     mound(x,y,w,6);oval(x,y+3,w,2,lo)
     for(let j=-2;j<=2;j++)line(x+j,y+3,x+j*2,y+5,hi)
    }
   }
  }
  return a
 }
 function atlas(){
  const out=new Uint8Array(512*2048*4);out.set(AL10.atlas())
  for(let phase=0;phase<4;phase++)rows.forEach((r,i)=>cell(i,phase).forEach((c,j)=>{
   if(!c)return
   const slot=512+phase*128+i,n=((Math.floor(slot/16)*32+(j>>5))*512+slot%16*32+j%32)*4
   out.set([c>>16,c>>8&255,c&255,255],n)
  }))
  return out
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  rows.forEach((r,i)=>{
   if(templates[r.id])throw Error('Duplicate botanical record '+r.id)
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL13'],baseValue:6+r.b+r.p*3,weightGrams:r.weightGrams,provenance:{source:'AL13',legacyAlias:r.id}}
   const paths={}
   cell(i,0).forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
   uiArt[r.id]=iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
  })
 }
 const pools=provinces.map((_,p)=>rows.map((r,i)=>r.p===p?i:-1).filter(i=>i>=0))
 function scatter(cx,cz,anchor,out){
  const H=PP.hash,X=16*cx,Z=16*cz
  for(let slot=0;slot<4;slot++){
   const x=X+2+8*(slot%2)+4*H(cx+slot*31,cz+14),z=Z+2+8*Math.floor(slot/2)+4*H(cx+17,cz-slot*23)
   if(!anchor(x,z)||out.some(r=>r.id&&Math.hypot(x-r.x,z-r.z)<1.35))continue
   const y=PP.height(x,z)
   if(y<1.25||y>35||Math.abs(PP.height(x+.45,z)-y)>.35)continue
   const p=y<4||z>1280?1:x<2100||z<1120?2:0
   const pool=pools[p],i=pool[Math.floor(H(X-slot*7,Z+61)*pool.length)],n=rows[i]
   const angle=H(Z+slot,X)*6.28
   out.push({x,y,z,angle,h:n.h,w:n.w,tile:160+i,tint:n.mat?-1:1,id:cx+':'+cz+':'+(27+slot),flora:n})
  }
 }
 function guide(p=0,page=0){
  const names=provinces.concat(AL14.provinces,AL15.provinces,AL16.provinces),data=(p<3?all:p<6?AL14.all:p<9?AL15.all:AL16.all).filter(r=>r.province===names[p])
  windowUI('florilegium','Provincial flora',()=>{
   const nav=names.map((name,j)=>button(name,()=>guide(j,0),p===j)).join('')
   return nav+'<p>'+names[p]+' · '+(page*5+1)+'–'+(page*5+5)+' of 60 · Kestrel sample sites</p>'+
   button('Previous',()=>guide(p,page-1),page===0)+button('Next',()=>guide(p,page+1),page===11)+
   data.slice(page*5,page*5+5).map(r=>{
    const [x,z,action,seasons]=(p<3?sites:p<6?AL14.sites:p<9?AL15.sites:AL16.sites)[r.id]
    const traits=AL01.visible(s,r.id).map(e=>e?.name||'???').join(' · ')
    return '<div class="trade-line">'+uiImage(CAT.templates[r.id].provenance.legacyAlias)+'<div><strong>'+esc(r.name)+'</strong> · '+esc(r.habitat)+'<br>'+action+' · '+seasons+' · X '+x+' Z '+z+'<br>'+esc(traits)+'</div></div>'
   }).join('')+exitButton()
  })
 }
 const sites={"AL-F01-01":[2157,1197,"Harvest","Spring/Summer/Autumn"],"AL-F01-02":[2122.1,1173.5,"Harvest","Spring/Summer/Autumn"],"AL-F01-03":[2123.9,1197.9,"Harvest","Spring/Summer/Autumn"],"AL-F01-04":[2125.8,1186.7,"Harvest","Spring/Summer/Autumn"],"AL-F01-05":[2136.3,1186.5,"Harvest","Spring/Summer/Autumn"],"AL-F01-06":[2141.4,1154.4,"Scrape lichen","Year round"],"AL-F01-07":[2127.4,1203.4,"Pick fruit","Spring/Summer/Autumn"],"AL-F01-08":[2127.4,1203.4,"Tap sap","Year round"],"AL-F01-09":[2140.4,1210.1,"Harvest","Year round"],"AL-F01-10":[2131.4,1194.7,"Harvest","Spring/Summer/Autumn"],"AL-F01-11":[2133.9,1195.5,"Harvest","Spring/Summer/Autumn"],"AL-F01-12":[2122.2,1234.4,"Gather crystals","Year round"],"AL-F01-13":[2131.5,1219,"Harvest","Spring/Summer"],"AL-F01-14":[2122.9,1189.5,"Harvest","Spring/Summer"],"AL-F01-15":[2133.3,1162.1,"Harvest","Spring/Summer/Autumn"],"AL-F01-16":[2124.3,1202.2,"Harvest","Spring/Summer/Autumn"],"AL-F01-17":[2119.7,1202.6,"Harvest","Spring/Summer/Autumn"],"AL-F01-18":[2141.6,1180.1,"Scrape lichen","Year round"],"AL-F01-19":[2122.4,1189.5,"Pick fruit","Summer/Autumn"],"AL-F01-20":[2122.4,1189.5,"Tap sap","Year round"],"AL-F01-21":[2125.8,1197.9,"Harvest","Year round"],"AL-F01-22":[2130.9,1179,"Harvest","Spring/Summer/Autumn"],"AL-F01-23":[2132.3,1244.8,"Harvest","Spring/Summer/Autumn"],"AL-F01-24":[2133.2,1228.7,"Gather crystals","Year round"],"AL-F01-25":[2258.9,1155.8,"Harvest","Spring/Summer"],"AL-F01-26":[2266.7,1244.2,"Harvest","Spring/Summer"],"AL-F01-27":[2149.1,1245.7,"Harvest","Spring/Summer/Autumn"],"AL-F01-28":[2253.6,1155.2,"Harvest","Spring/Summer/Autumn"],"AL-F01-29":[2264.9,1156.9,"Harvest","Spring/Summer/Autumn"],"AL-F01-30":[2122.6,1212.3,"Scrape lichen","Year round"],"AL-F01-31":[2252.5,1243.4,"Pick fruit","Summer/Autumn"],"AL-F01-32":[2252.5,1243.4,"Tap sap","Year round"],"AL-F01-33":[2253.1,1242.1,"Harvest","Year round"],"AL-F01-34":[2259.6,1163.3,"Harvest","Spring/Summer/Autumn"],"AL-F01-35":[2148.6,1213.3,"Harvest","Spring/Summer/Autumn"],"AL-F01-36":[2138.5,1194.2,"Gather crystals","Year round"],"AL-F01-37":[2083.2,1125.4,"Harvest","Spring/Autumn/Winter"],"AL-F01-38":[2086.2,1123.2,"Harvest","Spring/Autumn/Winter"],"AL-F01-39":[2141,1226.3,"Harvest","Spring/Summer/Autumn"],"AL-F01-40":[2092.3,1122.3,"Harvest","Spring/Autumn/Winter"],"AL-F01-41":[2072.4,1124.2,"Harvest","Spring/Autumn/Winter"],"AL-F01-42":[2100.5,1259.1,"Scrape lichen","Year round"],"AL-F01-43":[2085.7,1123.2,"Pick fruit","Autumn/Winter"],"AL-F01-44":[2085.7,1123.2,"Tap sap","Year round"],"AL-F01-45":[2077.7,1131.5,"Harvest","Spring/Autumn/Winter"],"AL-F01-46":[2098.1,1117.6,"Harvest","Spring/Autumn/Winter"],"AL-F01-47":[2124.6,1187.4,"Harvest","Spring/Summer/Autumn"],"AL-F01-48":[2138.4,1187.6,"Gather crystals","Year round"],"AL-F01-49":[2163.9,1205.1,"Harvest","Spring/Summer"],"AL-F01-50":[2162.7,1202.6,"Harvest","Spring/Summer"],"AL-F01-51":[2116.8,1251.7,"Harvest","Spring/Autumn/Winter"],"AL-F01-52":[2172,1220.2,"Harvest","Spring/Summer/Autumn"],"AL-F01-53":[2167.1,1205.6,"Harvest","Spring/Summer/Autumn"],"AL-F01-54":[2162,1132.2,"Scrape lichen","Year round"],"AL-F01-55":[2162.2,1202.6,"Pick fruit","Spring/Summer"],"AL-F01-56":[2162.2,1202.6,"Tap sap","Year round"],"AL-F01-57":[2173.3,1181.3,"Harvest","Year round"],"AL-F01-58":[2162.7,1197.3,"Harvest","Spring/Summer/Autumn"],"AL-F01-59":[2130.9,1186.8,"Harvest","Spring/Autumn/Winter"],"AL-F01-60":[2149.6,1187.7,"Gather crystals","Year round"],"AL-F02-01":[2130.9,1190.7,"Pick mushroom","Spring/Summer/Autumn"],"AL-F02-02":[2136.6,1193.1,"Cut lower gills","Year round"],"AL-F02-03":[2043.8,1308.6,"Harvest","Spring/Summer/Autumn"],"AL-F02-04":[2138.4,1301.1,"Harvest","Year round"],"AL-F02-05":[2165.5,1283.4,"Harvest","Year round"],"AL-F02-06":[2132.7,1198.5,"Collect spores","Spring/Summer/Autumn"],"AL-F02-07":[2172.7,1218.4,"Dig truffle","Spring/Summer/Autumn"],"AL-F02-08":[2117.6,1292.7,"Harvest","Spring/Summer/Autumn"],"AL-F02-09":[2228.5,1290.8,"Harvest","Spring/Summer/Autumn"],"AL-F02-10":[2197.2,1259.6,"Harvest","Spring/Summer/Autumn"],"AL-F02-11":[2122.9,1298.3,"Harvest","Spring/Summer/Autumn"],"AL-F02-12":[2178.7,1228.1,"Harvest","Year round"],"AL-F02-13":[2130,1174.6,"Pick mushroom","Spring/Summer/Autumn"],"AL-F02-14":[2136.8,1241.8,"Cut lower gills","Year round"],"AL-F02-15":[2084.6,1308.2,"Harvest","Spring/Summer/Autumn"],"AL-F02-16":[2164.5,1203,"Harvest","Year round"],"AL-F02-17":[2180.2,1172.9,"Harvest","Year round"],"AL-F02-18":[2148.6,1198.7,"Collect spores","Spring/Summer/Autumn"],"AL-F02-19":[2109.2,1290.7,"Dig truffle","Spring/Summer/Autumn"],"AL-F02-20":[2171.2,1187.4,"Harvest","Spring/Summer/Autumn"],"AL-F02-21":[2213.3,1283.3,"Harvest","Spring/Summer/Autumn"],"AL-F02-22":[2108.3,1300.7,"Harvest","Spring/Summer/Autumn"],"AL-F02-23":[2122.6,1317.2,"Harvest","Spring/Summer/Autumn"],"AL-F02-24":[2164.2,1292,"Harvest","Year round"],"AL-F02-25":[2258.4,1158.5,"Pick mushroom","Spring/Summer/Autumn"],"AL-F02-26":[2281,1177.5,"Cut lower gills","Year round"],"AL-F02-27":[2059.2,1309.2,"Harvest","Spring/Summer/Autumn"],"AL-F02-28":[2099,1347.2,"Harvest","Year round"],"AL-F02-29":[2187.2,1236.2,"Harvest","Year round"],"AL-F02-30":[2260.5,1262.8,"Collect spores","Spring/Summer/Autumn"],"AL-F02-31":[2139.2,1282.7,"Dig truffle","Spring/Summer/Autumn"],"AL-F02-32":[2074.7,1285,"Harvest","Spring/Summer/Autumn"],"AL-F02-33":[2115,1309.9,"Harvest","Spring/Summer/Autumn"],"AL-F02-34":[2132.7,1285.1,"Harvest","Spring/Summer/Autumn"],"AL-F02-35":[2069.4,1291.1,"Harvest","Spring/Summer/Autumn"],"AL-F02-36":[2109,1363.5,"Harvest","Year round"],"AL-F02-37":[2114.2,1110.5,"Pick mushroom","Spring/Autumn/Winter"],"AL-F02-38":[2120.5,1097.2,"Cut lower gills","Year round"],"AL-F02-39":[2085.5,1290.6,"Harvest","Spring/Summer/Autumn"],"AL-F02-40":[2164.6,1187.6,"Harvest","Year round"],"AL-F02-41":[2123.2,1371.4,"Harvest","Year round"],"AL-F02-42":[2068.6,1134.4,"Collect spores","Spring/Autumn/Winter"],"AL-F02-43":[2164.9,1212.9,"Dig truffle","Spring/Summer/Autumn"],"AL-F02-44":[2092,1325.2,"Harvest","Spring/Summer/Autumn"],"AL-F02-45":[2053.2,1285.3,"Harvest","Spring/Summer/Autumn"],"AL-F02-46":[2173.3,1171.8,"Harvest","Spring/Summer/Autumn"],"AL-F02-47":[2099.3,1290.1,"Harvest","Spring/Summer/Autumn"],"AL-F02-48":[2196,1283.1,"Harvest","Year round"],"AL-F02-49":[2162.6,1190.7,"Pick mushroom","Spring/Summer/Autumn"],"AL-F02-50":[2232.5,1241.9,"Cut lower gills","Year round"],"AL-F02-51":[2058.9,1332.2,"Harvest","Spring/Autumn/Winter"],"AL-F02-52":[2245.2,1237.1,"Harvest","Year round"],"AL-F02-53":[2101.8,1298.3,"Harvest","Year round"],"AL-F02-54":[2164.4,1198.7,"Collect spores","Spring/Summer/Autumn"],"AL-F02-55":[2171.3,1181.2,"Dig truffle","Spring/Autumn/Winter"],"AL-F02-56":[2180.5,1234.1,"Harvest","Spring/Autumn/Winter"],"AL-F02-57":[2210.2,1242.6,"Harvest","Spring/Autumn/Winter"],"AL-F02-58":[2147.3,1302,"Harvest","Spring/Autumn/Winter"],"AL-F02-59":[2212.4,1156.8,"Harvest","Spring/Autumn/Winter"],"AL-F02-60":[2162.4,1195.1,"Harvest","Year round"],"AL-F03-01":[2132,1205.1,"Harvest","Spring/Summer"],"AL-F03-02":[2019.8,1139.2,"Harvest","Spring/Summer/Autumn"],"AL-F03-03":[2043.3,1274.9,"Harvest","Spring/Summer/Autumn"],"AL-F03-04":[2082.7,1155.6,"Harvest","Spring/Summer/Autumn"],"AL-F03-05":[2066.9,1154.1,"Harvest","Spring/Summer/Autumn"],"AL-F03-06":[2061.9,1244.5,"Scrape lichen","Year round"],"AL-F03-07":[2051.7,1149.6,"Harvest","Spring/Summer/Autumn"],"AL-F03-08":[1988.6,1130,"Tap resin","Year round"],"AL-F03-09":[2092.6,1251.3,"Harvest","Year round"],"AL-F03-10":[2075.6,1266.8,"Harvest","Spring/Summer/Autumn"],"AL-F03-11":[2021.3,1155.6,"Harvest","Spring/Summer/Autumn"],"AL-F03-12":[2195.8,1114.3,"Gather crystals","Year round"],"AL-F03-13":[2037.3,1090.2,"Harvest","Spring/Summer/Autumn"],"AL-F03-14":[2127.9,1203.4,"Harvest","Spring/Summer"],"AL-F03-15":[2171.3,1077,"Harvest","Spring/Summer/Autumn"],"AL-F03-16":[2050.4,1107,"Harvest","Spring/Summer/Autumn"],"AL-F03-17":[2074.7,1141.4,"Harvest","Spring/Summer/Autumn"],"AL-F03-18":[2060.3,1133,"Scrape lichen","Year round"],"AL-F03-19":[2101.5,1109.2,"Harvest","Spring/Summer/Autumn"],"AL-F03-20":[2261.8,1092.1,"Tap resin","Year round"],"AL-F03-21":[1989.7,1187.9,"Harvest","Year round"],"AL-F03-22":[2075.7,1122.9,"Harvest","Spring/Summer/Autumn"],"AL-F03-23":[2045.4,1130.7,"Harvest","Spring/Summer/Autumn"],"AL-F03-24":[2010.6,1077.1,"Gather crystals","Year round"],"AL-F03-25":[2165.8,1106.2,"Harvest","Spring/Summer/Autumn"],"AL-F03-26":[2075.4,1253.8,"Harvest","Spring/Summer/Autumn"],"AL-F03-27":[2300.6,1098.4,"Harvest","Spring/Summer/Autumn"],"AL-F03-28":[2053.7,1141.4,"Harvest","Spring/Summer/Autumn"],"AL-F03-29":[2058.5,1138.1,"Harvest","Spring/Summer/Autumn"],"AL-F03-30":[2045.4,1147.9,"Scrape lichen","Year round"],"AL-F03-31":[2035.7,1157.3,"Harvest","Spring/Summer/Autumn"],"AL-F03-32":[2068.9,1146.6,"Tap resin","Year round"],"AL-F03-33":[2058.5,1253,"Harvest","Year round"],"AL-F03-34":[2084.9,1259.2,"Harvest","Spring/Summer/Autumn"],"AL-F03-35":[2122.4,1117.9,"Harvest","Spring/Summer/Autumn"],"AL-F03-36":[2067.7,1244.6,"Gather crystals","Year round"],"AL-F03-37":[2138.5,1107.2,"Harvest","Spring/Summer/Autumn"],"AL-F03-38":[2067.5,1266,"Harvest","Spring/Summer/Autumn"],"AL-F03-39":[2092.9,1157.9,"Harvest","Spring/Summer/Autumn"],"AL-F03-40":[2054,1243.1,"Harvest","Spring/Summer/Autumn"],"AL-F03-41":[2154.6,1118,"Harvest","Spring/Summer/Autumn"],"AL-F03-42":[2172.8,1116.4,"Scrape lichen","Year round"],"AL-F03-43":[2133.6,1090.4,"Harvest","Spring/Summer/Autumn"],"AL-F03-44":[2068.9,1274.7,"Tap resin","Year round"],"AL-F03-45":[2011.7,1131.5,"Harvest","Year round"],"AL-F03-46":[2099.6,1274.6,"Harvest","Spring/Summer/Autumn"],"AL-F03-47":[1979.4,1218.4,"Harvest","Spring/Summer/Autumn"],"AL-F03-48":[2114.3,1106.3,"Gather crystals","Year round"],"AL-F03-49":[2165.8,1085.6,"Harvest","Spring/Autumn/Winter"],"AL-F03-50":[2090.6,1141.3,"Harvest","Spring/Autumn/Winter"],"AL-F03-51":[2148.8,1114.2,"Harvest","Spring/Autumn/Winter"],"AL-F03-52":[2220.2,1099.4,"Harvest","Spring/Autumn/Winter"],"AL-F03-53":[2090.7,1261.4,"Harvest","Spring/Autumn/Winter"],"AL-F03-54":[2130.5,1101.3,"Scrape lichen","Year round"],"AL-F03-55":[2140.7,1116.7,"Harvest","Spring/Autumn/Winter"],"AL-F03-56":[2002,1139.7,"Tap resin","Year round"],"AL-F03-57":[2125,1107.6,"Harvest","Year round"],"AL-F03-58":[2042.2,1116.3,"Harvest","Spring/Autumn/Winter"],"AL-F03-59":[1995.1,1250.9,"Harvest","Spring/Autumn/Winter"],"AL-F03-60":[2069.8,1116.7,"Gather crystals","Year round"]}
 return {all,rows,atlas,cell,install,scatter,guide,sites}
})()
