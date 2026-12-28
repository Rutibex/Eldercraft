// AL10 • Thousand Isles beds on the Kestrel bathymetry.
const AL10=(()=>{
 const labels=['Clam','Kelp','Limpet','Eelgrass','Fan coral','Oyster']
 const verbs=['Gather clam','Cut frond','Lift limpet','Clip blades','Collect coral sprig','Gather oyster']
 const palettes=[
  [0x242849,0x565197,0xb77db3,0xf7bd97,0xfff2d9],
  [0x412039,0x912f51,0xe6535b,0xffa066,0xffebba],
  [0x183e59,0x247693,0x62cad4,0xc7faf7,0xfffaf2],
  [0x252752,0x4a4990,0x999be4,0xe5cef8,0xfff1fc],
  [0x252e4a,0x236569,0x48a485,0xb0df7b,0xffdf85]]
 const rows=[]
 for(let b=0;b<5;b++)for(let k=0;k<6;k++){
  const id='AL-F10-'+String(12*b+k+1).padStart(2,'0')
  const displayName=MaxxiaData.AL01.ingredients.find(n=>n.id===id).name
  rows.push({id,displayName,alias:id,b,k,kind:labels[k],verb:verbs[k],weightGrams:[110,40,45,20,65,125][k],respawnHours:[72,32,60,24,120,96][k],seasons:[0,1,2,3]})
 }
 function cell(i,stage){
  return growVariant(rows[i],stage,baseCell(i,stage))
 }
 function baseCell(i,stage){
  const a=new Uint32Array(1024),{b,k}=rows[i],p=palettes[b]
  const dot=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=c}
  function line(x,y,u,v,c){
   const m=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
   for(let j=0;j<=m;j++)dot(x+(u-x)*j/m,y+(v-y)*j/m,c)
  }
  function oval(x,y,w,h,c){
   for(let j=-h;j<=h;j++)for(let l=-w;l<=w;l++)if(l*l/w/w+j*j/h/h<=1)dot(x+l,y+j,c)
  }
  oval(16,29,13,2,0x23394b)
  for(let j=0;j<11;j++)oval(4+j*2.3,28+(j%3),2,1,[0x547177,0x9d927d,0x3b5057][j%3])
  if(stage===3)return a
  if(k===0){
   for(let j=-5;j<=5;j++){
    const x=16+j*2.4,y=5+Math.round(j*j*.42)+b%2
    for(let l=-2;l<=2;l++)line(16+j,27,x+l,y+Math.abs(l),p[3-Math.abs(l)])
    dot(x,y,p[4])
   }
   oval(16,22,13,5,p[0]);oval(16,22,11,3,p[1])
   if(!stage){oval(16,20,4,4,p[2]);oval(15,19,3,3,p[4])}
   for(let j=-10;j<=10;j++)line(16+j,24-j*j*.02,16+j*.7,29,p[j%3?2:3])
  }else if(k===1||k===3){
   const grass=k===3
   for(let j=-(grass?6:2);j<=(grass?6:2);j++){
    const length=27-((j*j*3+b+j+8)%10)
    for(let l=0;l<length;l++){
     const x=16+j*(grass?1.9:5)*(.32+.68*l/length)+Math.sin(l*.36+j+b)*(grass?1:2)
     const y=29-l
     dot(x-1,y,0x163d42);dot(x,y,grass?0x70ba77:0x2d916f)
     if(!grass&&l%5===2){
      const d=l%10===2?1:-1
      for(let m=0;m<4;m++)line(x,y,x+d*4,y-m-1,m===3?0x99d36e:0x53a75f)
     }
     if(l===length-1&&!stage)oval(x,y,grass?1:2,2,p[3])
    }
   }
  }else if(k===2){
   for(const [x,y,w] of [[10,14,8],[22,19,8],[11,25,6]]){
    oval(x,y,w,5,p[0]);oval(x,y-1,w-1,4,p[2])
    for(let j=-w+1;j<w;j++)line(x+1,y-7,x+j,y+2-Math.abs(j)*.5,p[j%3?2:1])
    oval(x+1,y-7,2,1,p[4])
   }
  }else if(k===4){
   function fan(x,y,t,n){
    const u=x+Math.sin(t)*(n+2),v=y-Math.cos(t)*(n+2)
    for(let j=-1;j<=1;j++)line(x+j,y,u+j,v,p[j+2])
    if(!n){dot(u,v,p[4]);return}
    fan(u,v,t*.73-.57-b*.04,n-1);fan(u,v,t*.73+.57+b*.04,n-1)
   }
   fan(16,30,0,4);fan(16,29,-1,3);fan(16,29,1,3)
  }else{
   for(const [x,y,r] of [[11,15,8],[22,20,8],[10,25,5]]){
    for(let j=r;j>1;j--)oval(x,y,j,j+2,p[[0,1,3,2][j%4]])
    oval(x,y,r-3,r-1,p[0]);oval(x,y+1,r-4,r-3,p[2])
    if(!stage)oval(x-1,y-1,2,2,p[4])
   }
  }
  return a
 }
 function atlas(){
  const out=new Uint8Array(512*1024*4);out.set(AL09.atlas())
  for(let phase=0;phase<4;phase++)rows.forEach((r,i)=>cell(i,phase).forEach((c,j)=>{
   if(!c)return
   const slot=384+phase*32+i,n=((Math.floor(slot/16)*32+(j>>5))*512+slot%16*32+j%32)*4
   out.set([c>>16,c>>8&255,c&255,255],n)
  }))
  return out
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  rows.forEach((r,i)=>{
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL10'],baseValue:9+r.k*2+r.b,weightGrams:r.weightGrams,provenance:{source:'AL10',legacyAlias:r.id}}
   const paths={}
   cell(i,0).forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
   uiArt[r.id]=iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
  })
 }
 function scatter(cx,cz,anchor,out){
  const X=cx*16,Z=cz*16,hash=PP.hash
  for(let k=0;k<6;k++){
   let x=X+2+k%3*5+hash(X+k,Z)*2,z=Z+2+Math.floor(k/3)*8+hash(Z-k,X)*3
   const lesson=(cx===135&&cz===75&&k<2)||(cx===136&&cz===75&&k>=2)
   if(cx===136&&cz===75&&k<2)z+=9 // Keep the dive route clear of neighbouring beds.
   if(lesson){
    x=[2174.5,2175.5,2178,2180,2184,2189][k]
    z=[1200.5,1203,1201,1205,1202,1206][k]
   }
   if(!anchor(x,z))continue
   const y=PP.height(x,z),depth=1-y
   if(y>-.3||depth>10||Math.abs(PP.height(x+.35,z)-y)>.38)continue
   const band=lesson?0:depth<2.5?0:depth<4?1:depth<6?2:depth<8?3:4
   const w=[.86,.93,.84,.95,1.46,.95][k],h=Math.min(depth-.24,[.52,2.32,.54,1.22,1.51,.68][k])
   const r={x,y,z,w,h,depth,tile:96+6*band+k,id:cx+':'+cz+':'+(15+k),angle:hash(Z+k,X-k)*6.28,tint:1,sea:rows[6*band+k],clump:[]}
   out.push(r)
   for(let j=0;j<[1,4,2,6,2,2][k];j++){
    const t=j*2.4+r.angle,u=x+Math.cos(t)*.69,v=z+Math.sin(t)*.69,bottom=PP.height(u,v)
    if(bottom>-.24||Math.abs(bottom-y)>.34)continue
    const q=.42+.32*hash(X+j,Z-k)
    r.clump.push({x:u,y:bottom,z:v,w:w*q,h:h*q,tile:r.tile,angle:t,tint:.84})
   }
  }
 }
 function submerged(){
  const pos=MaxxiaEngine.position()
  return pos.submerged??(pos.eye[1]<.95&&PP.height(pos.eye[0],pos.eye[2])<0)
 }
 function air(){
  if(!s||s.loc!=='island'||(!globalThis.iw07Network?.landscapeVersion&&s.x<1690)||!submerged())return ''
  return mi12Active(3)||mi12Active(10)?'Water breathing':'Air '+Math.ceil(s.potionState?.air??8)+' s · Space rise'
 }
 return {rows,atlas,install,scatter,submerged,air}
})()
