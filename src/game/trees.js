// Height, reach, bark, crown, fruit, lowest bough angle and fruit season.
const AL07=(()=>{
 const forms=[
  [5,2.1,0x855039,0x729d40,0xef5735,.32,[0,1,2]],
  [7,1.5,0x92694e,0xafbd45,0xffc440,.72,[1,2]],
  [4,2.35,0x684638,0x8eb352,0xe49342,.23,[1,2]],
  [8,1.75,0x5b413b,0x32715c,0xc676da,.9,[2,3]],
  [5.7,2.6,0x57423a,0x499676,0x76cef1,-.22,[0,1]]
 ]
 const id=(i,k)=>'AL-F01-'+String(7+12*i+k).padStart(2,'0')
 const name=t=>AL01.ingredients[id(t.i,0)].name
 const {cos,sin,floor,hypot}=Math
 const cache=new Map(),stats={trees:0,parts:0}
 let nearby=[],last,owner,stream,failed=false,ledgerOwner,ledgerRevision,ledgerKey=""
 function treeSignature(st){if(ledgerOwner!==st||ledgerRevision!==st.revision){ledgerOwner=st;ledgerRevision=st.revision;ledgerKey=Object.entries(st.al07Trees??{}).sort(([a],[b])=>a.localeCompare(b)).map(([id,h])=>id+"="+h).join(";")}return ledgerKey}
 function site(a,b){
  const key=a+':'+b
  if(cache.has(key))return cache.get(key)
  const x=a*13+3+PP.hash(a,b)*7,z=b*13+3+PP.hash(b,a+33)*7
  if(hypot(x-2200,z-1200)>498||PP.village.inside(x,z)||PP.deeps.entrance(x,z))return
  const y=PP.height(x,z)
  if(y<1.3||y>35||Math.abs(PP.height(x+1,z)-y)>.58||Math.abs(PP.height(x,z+1)-y)>.58)return
  const i=y<4?4:y>21?3:x>2250?2:PP.hash(b+22,a)<.48?1:0
  const t={key,x,y,z,i,seed:PP.hash(a+72,b-11)}
  cache.set(key,t);if(cache.size>420)cache.delete(cache.keys().next().value)
  return t
 }
 function wait(t,k,st=s.inventoryState,h=s.hours){return Math.max(0,Math.ceil((st.al07Trees?.[t.key+'/'+k]||0)-h))}
 function ripe(t,season){return forms[t.i][6].includes(season)}
 function shape(t,season,fruit,sap,coarse=false){
  const out=[],[height,spread,bark,green,red,angle]=forms[t.i]
  const H=height*(.84+.32*t.seed),A=t.seed*6.28
  const leaf=season===2&&t.i!==3?[0xce6a35,0xe7ae37,0xbc6230,green,0x9d983a][t.i]:green
  const move=([x,y,z],a,r,h)=>[x+cos(a)*r,y+h,z+sin(a)*r]
  function part(p,q,w,v,c,kind=0,shade=1){
   out.push(...p,w,...q,v,...[c>>16,c>>8&255,c&255].map(n=>n*shade/255),kind)
  }
  const root=[t.x,t.y,t.z],elbow=move(root,A,.21,H*.39),top=move(elbow,A+2,.32,H*.61)
  part(move(root,A,0,-.24),elbow,.36,.21,bark);part(elbow,top,.23,.08,bark)
  if(!coarse)for(let j=0;j<6;j++){
   const a=A+j*1.047,r=.85+.54*Math.abs(sin(a*3.6)),p=move(root,a,r,0)
   p[1]=PP.height(p[0],p[2])-.08
   part(move(root,a,0,.46),p,.18,.045,bark)
   part(p,move(p,a+.5,.47,-.15),.06,.018,bark)
  }
  function tuft(p,r,shade){
   if(season===3&&t.i!==3)return
   part(move(p,A,0,-r*.46),move(p,A,0,r*.77),r,r*.82,leaf,1,shade)
  }
  tuft(top,1.02,1.14)
  for(let j=0;j<9;j++){
   const a=A+j*2.39996,u=j/10,L=spread*(1-u*.48)*(.93+.17*sin(a*7))
   const p=elbow.map((v,k)=>v+(top[k]-v)*u)
   const q=move(p,a,L*.56,L*.39),end=move(q,a+.19,L*.44,angle*L*.5)
   part(p,q,.13-.05*u,.084,bark);part(q,end,.09,.039,bark)
   tuft(end,coarse?1.15:.86+.14*cos(a),.84+.28*u)
   if(!coarse){
    for(const d of [-1,1]){
     const tip=move(q,a+d*.95,L*.49,.47+d*.23)
     part(q,tip,.057,.024,bark)
     tuft(tip,.65,.96+.15*d)
     if(t.i===4)part(tip,move(tip,a,.12,-1.4),.23,.12,leaf,1)
    }
    if(fruit)for(let k=0;k<3;k++){
     const f=move(end,a+k*2,.46,-.63-.13*sin(k+a))
     part(end,f,.019,.015,bark);part(f,move(f,a,0,-.23),.124,.089,red,2)
    }
   }
  }
  if(sap&&!coarse)for(let j=0;j<4;j++){
   const p=move(move(root,A,.12,1.32),A+j*1.57,.306,-j*.11)
   part(p,move(p,A,0,-.26),.071,.032,0xffae36,2)
  }
  return out
 }
 const felled=t=>s?.inventoryState?.al07Trees?.[t.key+'/0']===Number.MAX_SAFE_INTEGER&&s?.inventoryState?.al07Trees?.[t.key+'/1']===Number.MAX_SAFE_INTEGER;
 function build(eye,streaming=false){
  const [x,y,z]=eye,season=mi10Season(s.hours),quality=globalThis.MaxxiaGraphics?.visual,treeRange=quality?.tree??61,treeDetail=quality?.treeDetail??31,plantRange=quality?.plant??54
  const key=[floor(x/5),floor(z/5),floor(s.hours),treeSignature(s.inventoryState),AL06.cutSignature(s.inventoryState),MaxxiaEngine.al06Revision?.(),y>=0,quality?.id??"balanced",streaming?AL06.sourceEpoch():0].join('/')
  if(owner===s&&last===key)return stream
  owner=s;last=key;nearby=[]
  const buf=[]
  if(y>=0&&hypot(x-2200,z-1200)<570)
  for(let a=floor(x/13)-5;a<=floor(x/13)+5;a++)for(let b=floor(z/13)-5;b<=floor(z/13)+5;b++){
   const t=site(a,b);if(!t)continue
   const d=hypot(t.x-x,t.z-z)
   if(d>treeRange||felled(t)||MaxxiaEngine.al06Patched?.(t.x,t.y,t.z))continue
   nearby.push(t)
   const fruit=ripe(t,season)&&!wait(t,0),sap=!wait(t,1),far=d>treeDetail
   const sig=[season,fruit,sap,far].join()
   if(t.sig!==sig){t.mesh=shape(t,season,fruit,sap,far);t.sig=sig}
   buf.push(...t.mesh)
  }
  if(y>=0&&hypot(x-2200,z-1200)<570)
   for(let i=floor(x/16)-4;i<=floor(x/16)+4;i++)for(let j=floor(z/16)-4;j<=floor(z/16)+4;j++){
    for(const r of (streaming?AL06.peekPatch(i,j)??[]:AL06.patch(i,j))){
     if(r.id&&s.inventoryState.al06Cuts?.[r.id]===Number.MAX_SAFE_INTEGER)continue;
     if(r.deposit){
      if(hypot(r.x-x,r.z-z)<plantRange&&!MaxxiaEngine.al06Patched?.(r.x,r.y,r.z)){
       const phase=AL06.stage(r,s.inventoryState,s.hours)
       if(r.meshPhase!==phase){r.geometry=AL11.mesh(r,phase);r.meshPhase=phase}
       buf.push(...r.geometry)
      }
      continue
     }
     if(r.fungus?.k!==1)continue
     const d=hypot(r.x-x,r.z-z)
     if(d<Math.min(57,treeRange)&&!MaxxiaEngine.al06Patched?.(r.x,r.y,r.z))AL09.giant(r,buf,d<Math.min(34,treeDetail+3),AL06.stage(r,s.inventoryState,s.hours))
    }
   }
  stats.trees=nearby.length;stats.parts=buf.length/12
  return stream=new Float32Array(buf)
 }
 function draw(g,main,cam,basis,lens,env,range){
  stats.lastBuildMs=0;stats.lastUploadBytes=0;stats.lastDrawParts=0;
  if(failed||!s||s.loc!=='island'||!window.MaxxiaEngine?.isVeyr()||!$('vxDev').hidden)return 0
  try{const start=performance.now(),data=build(cam.eye,true);stats.lastBuildMs=performance.now()-start;stats.lastUploadBytes=AL07Renderer.uploaded(g,data);stats.lastDrawParts=AL07Renderer.draw(g,main,data,cam,basis,lens,env,range);return stats.lastDrawParts}
  catch(e){failed=true;console.error('AL07',e);return 0}
 }
 function target(){
  if(failed||!s||s.loc!=='island'||s.x<1680||!MaxxiaEngine.isVeyr())return
  const {eye,yaw,pitch}=MaxxiaEngine.position()
  if(eye[1]<0||hypot(eye[0]-2200,eye[2]-1200)>=570)return
  const a=floor(eye[0]/13),b=floor(eye[2]/13)
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
   const t=site(i,j);if(!t||felled(t)||MaxxiaEngine.al06Patched?.(t.x,t.y,t.z))continue
   const x=t.x-eye[0],z=t.z-eye[2],d=x*cos(yaw)+z*sin(yaw)
   if(d<=0||d>2.7||Math.abs(x*sin(yaw)-z*cos(yaw))>.52)continue
   const y=eye[1]+d*Math.tan(pitch)
   if(y>t.y&&y<t.y+2.5&&voxelVisiblePoint(t.x,y,t.z,3))return t
  }
 }
 function gather(cat,st,cmd,issue,ok){
  const t=target(),k=cmd.crop
  ok(t&&cmd.site===t.key&&(k===0||k===1)&&!wait(t,k,st)&&(k||ripe(t,mi10Season(s.hours))),'Tree unavailable')
  const item=id(t.i,k)
  ok(MI.weight(cat,st,'bag')+cat.templates[item].weightGrams<=st.inventories.bag.capacity,'Pack full')
  const ledger=st.al07Trees??={}
  for(const n in ledger)if(ledger[n]<=s.hours)delete ledger[n]
  ledger[t.key+'/'+k]=Math.ceil(s.hours)+(k?72:48)
  const quality=Math.min(3,1+floor((s.skills.Scavenging+t.seed*70+(mi10Herbal(st)?25:0))/60))
  return issue(cat,st,'bag',item,{owner:'player',metadata:{quality}})
 }
 function tooltip(t){
  const st=s.inventoryState,season=mi10Season(s.hours),rows=[name(t),'Fruit season: '+forms[t.i][6].map(n=>MI10Seasons[n]).join(', ')];
  for(const k of [0,1]){const key=id(t.i,k),left=wait(t,k,st),status=left?'Regrows in '+left+' h':k===0&&!ripe(t,season)?'Out of season':'Ready';rows.push(AL01.ingredients[key].name+' · '+status,'Effects: '+harvestTraits(key))}
  const next=[0,1].find(k=>!wait(t,k,st)&&(k!==0||ripe(t,season)));rows.push(next===undefined?'No crop available':'E collect '+AL01.ingredients[id(t.i,next)].name);if(next!==undefined){const stock=MaxxiaAgriculture.PROFILE_BY_PRODUCE[id(t.i,next)];if(stock)rows.push('Propagation: '+stock.seedName)}
  return rows.join('\n')
 }
 function quick(){
  const t=target();if(!t)return false;
  const st=s.inventoryState,k=[0,1].find(k=>!wait(t,k,st)&&(k!==0||ripe(t,mi10Season(s.hours))));
  if(k===undefined){note(name(t)+' · No ripe fruit or sap available.');return true}
  const item=id(t.i,k);if(commitItem({type:'al07Harvest',site:t.key,crop:k,expectedRevision:st.revision})){updateHUD();cue('confirm');note('Collected '+AL01.ingredients[item].name)}
  return true
 }
 function destroy(k){
  if(k!=='axe'||!s?.mx?.stock[k])return false;
  const t=target();if(!t)return false;
  const st=MI.clone(s.inventoryState),ledger=st.al07Trees??={};
  ledger[t.key+'/0']=ledger[t.key+'/1']=Number.MAX_SAFE_INTEGER;st.revision++;
  try{MI.validate(CAT,st)}catch(e){note(e.message);return true}
  s.inventoryState=st;if(!Runes.hard(k))s.mx.stock[k]--;s.mx.stock[13]=(s.mx.stock[13]||0)+3;last='';ledgerOwner=null;spatialInvalidateInventory();updateHUD();cue('hit');note('Felled '+name(t));checkpoint();return true
 }
 function inspect(){
  const t=target();if(!t)return false
  const rev=s.inventoryState.revision
  windowUI('tree',name(t),()=>'<p>Fruits in '+forms[t.i][6].map(n=>MI10Seasons[n]).join(', ')+'. Sap sets into resin.</p>'+[0,1].map(k=>{
   const item=id(t.i,k),left=wait(t,k),off=!k&&!ripe(t,mi10Season(s.hours))
   return '<p>'+uiImage(item)+AL01.ingredients[item].name+' · '+(left?left+' h remaining':off?'Out of season':'Ready')+'</p>'+button(k?'Tap sap':'Pick fruit',()=>{
    if(commitItem({type:'al07Harvest',site:t.key,crop:k,expectedRevision:rev})){play();note('Collected '+AL01.ingredients[item].name)}
   },!!left||off)
  }).join('')+exitButton())
  return true
 }
 return {site,shape,build,draw,quick,tooltip,destroy,inspect,target,gather,wait,stats,name,id,ripe}
})()
globalThis.MaxxiaTrees=AL07
