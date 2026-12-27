// AL11 • Bedrock and exposed formations. Drawn with the oriented prism pass.
const AL11=(()=>{
 const types=['Volcanic seam','Mineral vein','Spirit geode','Frost crystal','Prismatic cluster','Floating fulgurite']
 const provinces=[4,5,8,9,11,12]
 const pigments=[
 [0xff622a,0xf3a147,0xc69885,0xe36f48,0xfc344e],
 [0xffdd81,0x90a9ce,0x7682a0,0xd78153,0xd4e2df],
 [0x8bf4bf,0xbdfafa,0x84fddf,0xe9e4c8,0x97c260],
 [0xb3faff,0x7fb7ed,0x517fff,0xd7eafa,0x82eacf],
 [0xe0b3ff,0xff7bc1,0x8aefeb,0x9570ef,0xffbbec],
 [0xffdf67,0x9af9ff,0xe2edff,0x65afea,0xff9bb3]]
 const rock=[0x50383a,0x595969,0x393451,0x496385,0x503c6c,0x364967]
 const rows=[]
 for(let b=0;b<5;b++)for(let k=0;k<6;k++){
  const id='AL-F'+String(provinces[k]).padStart(2,'0')+'-'+(12*(b+1))
  const row=MaxxiaData.AL01.ingredients.find(n=>n.id===id)
  rows.push({id,displayName:row.name,alias:id,b,k,kind:types[k],province:row.province,
   weightGrams:55+k*5,respawnHours:[96,120,168,96,144,192][k],seasons:[0,1,2,3],color:pigments[k][b]})
 }
 function install(templates){
  const {reagent,...base}=templates['MX-I068']
  for(const r of rows){
   templates[r.id]={...base,id:r.id,displayName:r.displayName,fieldCrop:true,tags:['AL11'],baseValue:12+r.k*3+r.b,weightGrams:r.weightGrams,provenance:{source:'AL11',legacyAlias:r.id}}
   uiArt[r.id]=mineralFrame(r,rock[r.k])
  }
 }
 function scatter(cx,cz,anchor,out){
  const X=cx*16,Z=cz*16,H=PP.hash,trail=cx===133&&cz===73
  for(let k=0;k<6;k++){
   const x=trail?[2132.5,2136,2141][k%3]:X+2+(k%3)*5.5+H(X+k,Z)*1.6
   const z=trail?1176+6*Math.floor(k/3):Z+4+8*Math.floor(k/3)+H(Z+k,X)*2
   if(Array.isArray(out)&&out.some(r=>r.id&&Math.hypot(x-r.x,z-r.z)<1.35))continue
   if(!anchor(x,z))continue
   const y=PP.height(x,z)
   if(y<1.3||y>46)continue
   const slope=Math.max(Math.abs(PP.height(x+.7,z)-y),Math.abs(PP.height(x,z+.7)-y))
   const fav=[x>2250&&y<13,y>14||slope>.18,x<2150&&z<1200,y>20,x>2220&&z>1200,y>24][k]
   if(!trail&&(slope>.59||H(cx*19+k,cz-73)>(fav?.36:.058)))continue
   const i=k+6*(trail?0:Math.floor(H(X+13*k,Z-33)*5))
   out.push({id:cx+':'+cz+':'+(21+k),tile:128+i,deposit:rows[i],x,y,z,w:1.46,h:[.83,.94,1.22,1.64,1.5,1.65][k],angle:H(X-k,Z+31)*6.28})
  }
 }
 function mesh(r,phase=0){
  const a=[],{k,b,color}=r.deposit,A=r.angle,base=rock[k]
  const point=(t,d,h)=>[r.x+Math.cos(t)*d,r.y+h,r.z+Math.sin(t)*d]
  function prism(p,q,w,v,c,f=1,kind=4){
   a.push(...p,w,...q,v,...[c>>16,c>>8&255,c&255].map(u=>u*f/255),kind)
  }
  const center=point(0,0,.14)
  prism(point(0,0,-.32),center,.69,.54,base)
  for(let j=0;j<6;j++){
   const t=A+j*Math.PI/3
   prism(point(t,.53,-.19),point(t,.48,.16+.14*Math.sin(j+1)),.24,.17,base,.8+j*.08)
  }
  if(phase===3)return a
  const q=phase===2?.35:1,glow=k===0||k===2||k>=4?3:4
  if(k<2){
   for(let j=0;j<4;j++){
    const t=A+j*1.57,p=point(t,.27,.14+q*(.37+.13*Math.sin(j+b)))
    prism(center,p,.28,.21,base,1.3)
    for(const d of [-1,1])prism(point(t+d*.56,.57,.21),[p[0],p[1]+.06,p[2]],.035,.078,color,1,glow)
   }
  }else if(k===2){
   const ring=(t,d)=>[r.x+d*Math.cos(A)*Math.cos(t),r.y+.7*q+d*(1-b*.08)*Math.sin(t),r.z+d*Math.sin(A)*Math.cos(t)]
   for(let j=0;j<12;j++){
    const t=j*Math.PI/6
    prism(ring(t,.57*q),ring(t+.53,.57*q),.176,.17,base,1.35)
    prism(ring(t,.48*q),ring(t,.24*q),.113,.018,color,1,3)
   }
   prism(point(0,0,.56*q),point(0,0,.78*q),.13,.05,color,1.1,5)
  }else{
   for(let j=0;j<6;j++){
    const t=A+j*2.4,d=j===0?0:.34,h=(j===0?r.h:r.h*(.44+.27*Math.sin(j+b+1))+.24)*q
    const foot=point(t,d,.12+(k===5?.33*q:0)),tip=point(t,d*1.65,.15+h),mid=tip.map((v,i)=>v*.68+foot[i]*.32)
    const w=j===0?.225:.135,kind=k===5?5:glow
    prism(foot,mid,k===5?.018:w*.76,w,color,.84+j*.03,kind)
    prism(mid,tip,w,.012,color,1.24,kind)
   }
  }
  return a
 }
 function inspect(r,phase,rev){
  const n=r.deposit,stock=MX.state().stock
  const collect=mine=>()=>{
   if(commitItem({type:'al06Gather',site:r.id,mine,expectedRevision:rev})){
    play();cue('confirm');note('Collected '+n.displayName)
   }
  }
  windowUI('mineral',n.displayName,()=>uiImage(n.id)+'<p>'+n.kind+' · '+n.province+'</p><p>'+AL01.visible(s,n.id).map(e=>e?.name||'???').join(' · ')+'</p><p>'+
   (phase?'Reforms in '+Math.ceil(s.inventoryState.al06Cuts[r.id]-s.hours)+' hours':'One sample · reforms after '+n.respawnHours+' hours')+'</p>'+
   button('Gather by hand',collect(false),!!phase)+button('Mine · +1 grade (max 3) · 1 durability',collect(true),!!phase||!stock.pickaxe)+
   '<p>Pickaxe durability '+(stock.pickaxe||0)+'</p>'+exitButton())
  return true
 }
 return {rows,install,scatter,mesh,inspect}
})()
