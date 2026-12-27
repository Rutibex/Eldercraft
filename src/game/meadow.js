// AL08. Rows are habitat bands, columns are growth habits.
const AL08=(()=>{
 const kinds=['Flower','Herb','Grass','Bush','Vine','Ground cover']
 const palettes=[[0x295133,0x62a54a,0xb9db64,0xe85145],[0x163e39,0x378565,0x89c472,0xffc83f],[0x505027,0x879543,0xd2cf68,0xf48939],[0x19384d,0x367580,0x7cc5c6,0xc19afb],[0x133949,0x26796b,0x70cd92,0x6ac9ff]]
 const rows=[]
 for(let band=0;band<5;band++)for(let k=0;k<6;k++){
  const num=12*band+[1,5,4,10,2,9][k]
  const id=num===1?'AL-F03-01':num===2?'AL-F03-14':'AL-F01-'+String(num).padStart(2,'0')
  const displayName=MaxxiaData.AL01.ingredients.find(v=>v.id===id).name
  rows.push({id,alias:id,displayName,band,k,weightGrams:[20,40,25,65,35,15][k],respawnHours:[32,40,24,60,48,36][k],
   seasons:band===3?[0,2,3]:[[0,1],[0,1,2],[0,1,2],[0,1,2],[0,1],[0,1,2,3]][k]})
 }
 function cell(i,stage){
  return growVariant(rows[i],stage,baseCell(i,stage))
 }
 function baseCell(index,stage){
  const {k,band:b}=rows[index],a=new Uint32Array(1024)
  const [dark,mid,lime,pop]=stage===1?[0x49342c,0x956443,0xc69b60,0x795745]:palettes[b]
  function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[x+32*y]=c}
  function line(x,y,u,v,c){
   const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
   for(let i=0;i<=steps;i++)dot(x+(u-x)*i/steps,y+(v-y)*i/steps,c)
  }
  function leaf(x,y,d,size=4){
   for(let i=0;i<=size;i++){
    const h=Math.round(Math.sin(i/size*Math.PI)*size*.39)
    for(let j=-h;j<=h;j++)dot(x+d*i,y-i*.67+j,j===h?dark:j<0?lime:mid)
   }
   line(x,y,x+d*size,y-size*.67,mid)
  }
  function bloom(x,y,r){
   for(let i=0;i<4+b%3;i++){
    const t=i*6.283/(4+b%3),u=x+Math.cos(t)*r,v=y+Math.sin(t)*r
    for(let j=-1;j<2;j++)for(let h=-1;h<2;h++)dot(u+j,v+h,h===-1?0xffecd2:pop)
   }
   dot(x,y,0xffdb52);dot(x,y+1,0xa86523)
  }
  if(stage>=2){
   for(let i=-3;i<=3;i++){line(16+i,31,16+3*i,20+i*i,mid);if(stage===2)leaf(16+3*i,20+i*i,i<0?-1:1)}
  }else if(k===0){
   for(let i=-1;i<=1;i++){
    const x=16+i*(8+b%2),y=5+Math.abs(i)*(6+b)+i*2
    line(16,31,x,y,dark);line(17,31,x+1,y,mid)
    for(let j=0;j<3;j++)leaf((16+x)/2,20+4*j,j%2?-1:1,4+b%3)
    if(!stage)bloom(x,y,i?2:3)
   }
  }else if(k===1){
   for(let i=-2;i<=2;i++){
    const x=16+4*i,y=6+3*Math.abs(i)+b
    line(16,31,x,y,dark)
    for(let j=0;j<5;j++)leaf(x-i*j*.7,y+j*3,j%2?-1:1,3+(j+b)%4)
    if(!stage){dot(x,y-1,pop);dot(x+1,y-2,pop)}
   }
  }else if(k===2){
   for(let i=-7;i<=7;i++){
    const x=16+i*2,y=6+(i*i+3*b+17*i+160)%13
    line(16+i,31,x,y,dark);line(16+i+1,31,x,y+1,i%2?mid:lime)
    if(!stage&&i%3===0)for(let j=0;j<6;j++)line(x,y-j,x+(j%2?1:-1),y-j-1,j%2?pop:0xf8db88)
   }
  }else if(k===3){
   for(let i=-2;i<=2;i++)line(16,31,16+i*6,6+i*i*3,0x654234)
   for(let j=0;j<7;j++)for(let i=-3;i<=3;i++){
    if(i*i+(j-3)**2>13)continue
    const x=16+i*4+(j%2),y=7+j*3+(i*i+b)%3
    leaf(x,y,i%2?-1:1,4)
    if(!stage&&(3*i+j+b)%4===0){dot(x,y,pop);dot(x+1,y,pop);dot(x,y+1,0xffc67b)}
   }
  }else if(k===4){
   for(let i=0;i<31;i++){
    const x=16+6*Math.sin(i*.36+b)
    line(x,i,16+6*Math.sin((i+1)*.36+b),i+1,dark)
    dot(x+1,i,mid)
    if(i%4===0)leaf(x,i,i%8?1:-1,6)
    if(!stage&&i%11===5)bloom(x-2,i,1)
   }
  }else{
   for(let i=0;i<62;i++){
    const x=16+Math.sin(i*2.4)*Math.sqrt(i)*1.6,y=16+Math.cos(i*2.4)*Math.sqrt(i)*1.6
    leaf(x,y,i%2?1:-1,3)
    if(!stage&&i%7===0){line(x,y,x,y-3,dark);dot(x,y-4,pop);dot(x+1,y-4,lime)}
   }
  }
  return a
 }
 function atlas(){
  const out=new Uint8Array(512*512*4);out.set(AL06Art.generate())
  for(let stage=0;stage<4;stage++)rows.forEach((r,i)=>{
   const slot=128+stage*32+i
   cell(i,stage).forEach((c,j)=>{
    if(!c)return
    const p=4*((Math.floor(slot/16)*32+(j>>5))*512+slot%16*32+j%32)
    out[p]=c>>16;out[p+1]=c>>8;out[p+2]=c;out[p+3]=255
   })
  })
  return out
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I063']
  rows.forEach((r,i)=>{
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL08'],baseValue:5+r.k+r.band,weightGrams:r.weightGrams,provenance:{source:'AL08',legacyAlias:r.id}}
   const paths={}
   cell(i,0).forEach((c,j)=>{if(c)paths[c]=(paths[c]||'')+'M'+(j%32*2)+' '+((j>>5)*2)+'h2v2h-2Z'})
   uiArt[r.id]=iconFrame(Object.entries(paths).map(([c,d])=>'<path fill="#'+Number(c).toString(16).padStart(6,'0')+'" d="'+d+'"/>').join(''))
  })
 }
 function scatter(cx,cz,anchor,out){
  const X=cx*16,Z=cz*16
  for(let k=0;k<6;k++){
   let x=X+2+(k%3)*5+PP.hash(X+k,Z)*2,z=Z+2+Math.floor(k/3)*8+PP.hash(Z-k,X)*4
   let tree
   if(k===4){
    tree=AL07.site(Math.floor((X+8)/13),Math.floor((Z+8)/13))
    if(!tree)continue
    x=tree.x+.49;z=tree.z
   }
   if(!anchor(x,z))continue
   const y=PP.height(x,z)
   if(y<1.15||y>39||Math.abs(PP.height(x+.4,z)-y)>.32)continue
   const band=tree?.i??(y<4?4:y>21?3:x>2250?2:PP.hash(X+k,Z+81)<.48?1:0)
   const w=[.82,.73,.75,1.52,.88,1.1][k],h=[.91,.66,.84,1.24,2.45,.14][k]
   const clump=[]
   out.push({x,y,z,w,h,clump,tile:32+band*6+k,id:cx+':'+cz+':'+(4+k),angle:tree?Math.PI/2:PP.hash(X,Z+k)*6.28,tint:1,tree})
   // Satellite shoots share one harvest and never create extra inventory entries.
   for(let j=0;j<[4,2,6,1,0,5][k];j++){
    const angle=j*2.4+PP.hash(Z+k,X)*6.28,radius=.32+.44*PP.hash(X+j,Z+k)
    const u=x+Math.cos(angle)*radius,v=z+Math.sin(angle)*radius,bottom=PP.height(u,v)
    if(!anchor(u,v)||bottom<1.1||Math.abs(bottom-y)>.21)continue
    const f=.48+.33*PP.hash(Z+j,X-k)
    clump.push({x:u,y:bottom,z:v,w:w*f,h:h*f,tile:32+band*6+k,angle,tint:.84+.15*f})
   }
  }
 }
 return {kinds,rows,install,atlas,scatter}
})()
