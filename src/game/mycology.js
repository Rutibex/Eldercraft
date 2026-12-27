// AL09. Mycorian fruiting bodies and Violet Crucible flora.
const AL09=(()=>{
 const labels=['Mushroom','Giant fungus','Lichen','Spore sac','Arcane bloom']
 const verbs=['Pick mushroom','Cut lower gills','Scrape lichen','Collect spores','Gather bloom']
 const colors=[
  [0x522344,0xb53460,0xef655a,0xffca7b,0xfff5d4],
  [0x1f365b,0x265ba2,0x35a5d7,0x6bffed,0xe1ffff],
  [0x593041,0xaf4935,0xe88729,0xffdf58,0xfffbb8],
  [0x41216b,0x7432a4,0xb871f1,0xffaefa,0xfffffc],
  [0x1c3c41,0x206258,0x68b457,0xc9fb73,0xffffdb]]
 const rows=[]
 for(let b=0;b<5;b++)for(let k=0;k<5;k++){
  const id='AL-F'+(k===2||k===4?'11':'02')+'-'+String(b*12+[1,2,6,6,1][k]).padStart(2,'0')
  const displayName=MaxxiaData.AL01.ingredients.find(n=>n.id===id).name
  rows.push({id,displayName,alias:id,b,k,kind:labels[k],verb:verbs[k],weightGrams:[45,80,15,10,25][k],respawnHours:[36,96,72,48,60][k],seasons:k===2||k===1?[0,1,2,3]:b===3?[0,2,3]:[0,1,2]})
 }
 function cell(i,stage){
  return growVariant(rows[i],stage,baseCell(i,stage))
 }
 function baseCell(i,stage){
  const a=new Uint32Array(1024),{b,k}=rows[i]
  const p=stage===1?[0x402c44,0x6a4846,0x986c4c,0xb8905a,0xd8b892]:colors[b]
  function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=c}
  function line(x,y,u,v,c){
   const m=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
   for(let j=0;j<=m;j++)dot(x+(u-x)*j/m,y+(v-y)*j/m,c)
  }
  function oval(x,y,w,h,c){
   for(let j=-h;j<=h;j++)for(let l=-w;l<=w;l++)if(l*l/w/w+j*j/h/h<=1)dot(x+l,y+j,c)
  }
  function cap(x,y,r,h){
   for(let j=-2;j<=2;j++)line(x+j,y,x+j-1,y+h,[p[0],0xb98883,0xffecbc,0xffecc6,0x986778][j+2])
   oval(x,y,r,3,p[0]);oval(x,y,r-1,2,p[3])
   for(let j=-r+1;j<r;j+=3)line(x+j,y-1,x+j*.5,y+2,p[1])
   for(let j=-r;j<=r;j++){
    const d=1-(j/r)**2,t=Math.round((r*.6+b%3)*d**(.4+b*.16))
    line(x+j,y-1,x+j,y-1-t,p[j<-r*.6?1:2])
    dot(x+j,y-1-t,p[3]);dot(x+j,y-1,p[0])
    if(t>3&&(j+15+b)%4===0)oval(x+j,y-1-t*.64,1,1,p[4])
   }
  }
  if(k===2){
   for(let j=0;j<(stage===3?8:stage===2?20:54);j++){
    const t=j*2.4+b,r=1.7*Math.sqrt(j),x=16+r*Math.cos(t),y=16+r*Math.sin(t)
    oval(x,y,3,3,p[0]);oval(x,y-1,2,2,p[j%2+1]);dot(x-1,y-2,p[3])
    if(j%4===0){oval(x,y,1,1,p[3]);dot(x,y,p[0])}
   }
  }else if(stage===3){
   for(let j=-2;j<=2;j++)line(16+j,31,16+j*4,23+j*j,p[2])
  }else if(k===0||k===1){
   cap(16,13,11,17);cap(7,23,6,8);cap(25,21,6,10)
   if(k===1)for(let j=0;j<3;j++)cap(15+j*2,17+j*4,5,4)
  }else if(k===3){
   for(const [x,y,r] of [[15,16,9],[7,25,6],[24,24,7]]){
    oval(x,y,r,r,p[0]);oval(x,y-1,r-1,r-1,p[2]);oval(x-2,y-2,r-4,r-4,p[3])
    oval(x,y-r+1,3,1,p[0])
    for(let j=0;j<6;j++)dot(x+Math.cos(j*5)*(r-2),y+Math.sin(j*5)*(r-2),p[4])
   }
  }else{
   line(15,31,15,10,p[1]);line(16,31,16,10,p[3])
   for(const d of [-1,1])for(let j=0;j<3;j++){
    const x=16+d*(12-j*3),y=19+j
    for(let f=-2;f<=2;f++)line(16,31,x+f,y+Math.abs(f)*2,f<0?0x287171:0x6adcab)
   }
   for(let j=0;j<5+b;j++){
    const t=j*6.283/(5+b)+b,x=16+Math.sin(t)*8,y=10+Math.cos(t)*8
    for(let f=-2;f<=2;f++)line(16,10,x+f,y+Math.abs(f),p[f+2])
   }
   oval(16,10,3,3,p[3]);oval(16,10,1,2,p[4])
  }
  return a
 }
 function atlas(){
  const out=new Uint8Array(512*768*4);out.set(AL08.atlas())
  function pixel(slot,j,c){
   const a=((Math.floor(slot/16)*32+(j>>5))*512+slot%16*32+j%32)*4
   out.set([c>>16,c>>8&255,c&255,255],a)
  }
  for(let phase=0;phase<4;phase++)rows.forEach((r,i)=>cell(i,phase).forEach((c,j)=>{if(c)pixel(256+phase*32+i,j,c)}))
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){
   const x=4+(j*13+i*7)%24,y=3+(j*7+i)%25
   pixel(281+i,x+32*y,colors[i][4]);pixel(281+i,x+32*y+1,colors[i][3])
  }
  return out
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  rows.forEach((r,i)=>{
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL09'],baseValue:9+r.k*2+r.b,weightGrams:r.weightGrams,provenance:{source:'AL09',legacyAlias:r.id}}
   const paths={}
   cell(i,0).forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
   uiArt[r.id]=iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
  })
 }
 function scatter(cx,cz,anchor,out){
  const X=cx*16,Z=cz*16,h=PP.hash,show=cx===133&&cz===74
  for(let k=0;k<5;k++){
   if(!show&&h(cx*7+k,cz+41)>[.68,.115,.51,.42,.26][k])continue
   const x=X+[2,8,13,4,12][k]+h(X+k,Z),z=Z+[6,9,7,14,14][k]+h(Z+k,X)
   if(!anchor(x,z))continue
   const y=PP.height(x,z)
   if(y<1.2||y>38||Math.abs(PP.height(x+.5,z)-y)>.4)continue
   const b=show?0:y<4?4:y>21?3:x>2250?2:h(X,Z)<.48?1:0
   const r={x,y,z,tile:64+5*b+k,w:[.85,1.22,1.16,.84,.93][k],h:[.68,1.32,.12,.62,1.09][k],angle:6.28*h(cx,cz+k),tint:1,id:cx+':'+cz+':'+(10+k),fungus:rows[5*b+k]}
   out.push(r)
  }
 }
 // A persistent stalk and cap shelter renewable gills at ground level.
 function giant(r,buf,near,phase=0){
  const {x,y,z,angle:a}=r,p=colors[r.fungus.b],H=4.4+2.4*Math.abs(Math.sin(a)),R=H*.41
  function prism(u,v,w,t,c,kind=0){buf.push(...u,w,...v,t,(c>>16)/255,(c>>8&255)/255,(c&255)/255,kind)}
  const m=[x+.26*Math.cos(a),y+H*.52,z+.26*Math.sin(a)],q=[x,y+H,z]
  prism([x,y-.2,z],m,.53,.26,0xcc9a86);prism(m,q,.3,.44,0xffdfad)
  for(let i=0;i<4;i++){
   const d=i*.32
   prism([x,y+H+d,z],[x,y+H+d+.33,z],R*(1-i*.2),R*(.9-i*.2),p[[1,2,2,3][i]])
  }
  if(near)for(let j=0;j<16;j++){
   const t=j*Math.PI/8,u=Math.cos(t),v=Math.sin(t),l=R*.88/Math.max(Math.abs(u),Math.abs(v))
   if(phase===0)prism([x,y+H-.48,z],[x+l*u,y+H,z+l*v],.07,.12,p[3],3);else if(phase===2)prism([x,y+H-.48,z],[x+l*u*.35,y+H,z+l*v*.35],.045,.065,p[3],3)
   const f=R*(j%2?.6:.82)
   prism([x+u*f,y+H+.27,z+v*f],[x+u*f,y+H+.63,z+v*f],.17,.11,p[4])
  }
 }
 return {atlas,install,rows,scatter,giant}
})()
