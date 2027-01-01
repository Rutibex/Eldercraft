// MX01. Terrain state is stored in voxel deltas. Pending work uses game ticks.
const MX=(()=>{
 const dirs=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]],up=[0,1,0],down=[0,-1,0],around=[...dirs,up,down]
 const add=(p,d)=>[p[0]+d[0],p[1]+d[1],p[2]+d[2]],key=p=>p.join(','),point=k=>k.split(',').map(Number)
 const newLiquids=MaxxiaDepths.UG_LIQUIDS,fluidNames={6800:'water',6810:'lava',...Object.fromEntries(Object.entries(newLiquids).map(([k,v])=>[v,k]))},liquidIds={water:6800,lava:6810,...newLiquids},liquidKeys=Object.keys(liquidIds),pailKeys=['bucket',...liquidKeys]
 const fluid=id=>id===21||id>=6800&&id<=6808?6800:id>=6810&&id<=6818?6810:id>=66000&&id<=66028&&id%10<=8?Math.floor(id/10)*10:0
 const level=id=>id===21?0:id%10,fall=id=>id===3||id===4
 const names=['Air','Grass','Dirt','Sand','Gravel','Clay','Granite','Limestone','Sandstone','Ore rock','Brick','Masonry','Plaster','Timber','Planks','Flagstone','Tile','Thatch','Shingles','Slate','Glass','Water','Ice','Wardstone','Rubble']
 for(const kind of MaxxiaAetherstone.KINDS)names[MaxxiaAetherstone.markerId(kind)]=MaxxiaAetherstone.DEVICES[kind].name;
 names[MaxxiaAgriculture.TRELLIS]='Wooden trellis';
 Object.assign(names,MaxxiaAetherstone.STICKY_NAMES,{6820:'Stone',6821:'Cobblestone',6822:'Obsidian',6823:'Bedrock',6824:'Mud'})
 for(const shape of MaxxiaCrafting.CR02_SHAPES)names[shape.id]=shape.label;
 for(const r of MaxxiaDepths.UG_BY_ID.values())names[r.id]=r.name;
 const shapes=MaxxiaCrafting.CR02_SHAPE_BY_ID,shapeKinds=MaxxiaCrafting.CR02_SHAPE_BY_KIND;let shapeRotation={};
 const basicTools={pickaxe:240,axe:180,shovel:160,hammer:200,hoe:180,bucket:1},tools={...Object.fromEntries(Object.entries(MaxxiaMiningKernel.TOOLS).map(([k,t])=>[k,t.durability])),bucket:1}
 const bays=['Material gallery','Tool workshop','Quarry','Gravity columns','Water channel','Cascade tower','Lava pool','Mixing chamber','Sluice','Flood basin','Building yard','Stress basin']
 const title=k=>MaxxiaMiningKernel.TOOLS[k]?.name||names[k]||(newLiquids[k]?k[0].toUpperCase()+k.slice(1)+' bucket':null)||({pickaxe:'Pickaxe',axe:'Axe',shovel:'Shovel',hammer:'Hammer',hoe:'Iron hoe',bucket:'Bucket',water:'Water bucket',lava:'Lava bucket'})[k]||k
 const read=p=>MaxxiaEngine.mxRead(p)
 let owner,job,toolSwing=null,elapsed=0,pauseUntil=0,change=null,busy=false,bar,last='',hover=null,fx=[],clock=0
 const idOf=k=>'i:'+k
 const torchKey=String(MaxxiaAetherstone.markerId('walltorch'));
 // Equipment/stock toolbar is the authoritative carried source. No separate
 // rechargeable or permanently luminous inventory item is created.
 function torchHands(){
  const a=s?.mx;
  if(!a||a.manual||grip||s.hp<=0||AH.mounted()||mi20ActiveKind()||!(a.stock[torchKey]>0))return [];
  const hands=[];
  if(a.slots[a.index]===torchKey)hands.push('main');
  const twoHanded=offhandReserved();
  if(a.slots[9]===torchKey&&!twoHanded&&a.stock[torchKey]>hands.length)hands.push('off');
  return hands;
 }
 function torchLight(){
  if(!torchHands().length||!MaxxiaEngine?.isVeyr())return [];
  const {feet}=MaxxiaEngine.position();
  // Keep the source inside the player's occupied cell, not across an adjacent
  // solid wall. The native dynamic-light worker attenuates RGB through voxels.
  return [[feet[0],feet[1]+1.25,feet[2],14,1,.73,.40]];
 }
 // Reuse the lit native floor torch's facets, projected into the existing
 // first-person overlay. Generate the sorted polygons once, not each frame.
 let torchFacets=null;
 function paintTorches(c,w,h){
  const hands=torchHands();if(!hands.length)return;
  if(!torchFacets){
   const g=MaxxiaAetherstone.utilityGeometry({p:[0,0,0],kind:'walltorch',dir:0,mount:5,value:15,tint:0},0);
   const view=([x,y,z])=>[(x-.5)*.87-(z-.5)*.5,-y+.23*(x+z-1),.5*(x-.5)+.87*(z-.5)+.12*y];
   torchFacets=g.faces.map(f=>{const points=f.points.map(view),shade=f.emissive?1:.72+.28*Math.max(0,f.normal[1]+.4*f.normal[2]);return {points,depth:points.reduce((n,p)=>n+p[2],0)/points.length,color:'rgb('+f.color.map(v=>Math.round(Math.min(1,v*shade)*255)).join(',')+')'}}).sort((a,b)=>a.depth-b.depth);
  }
  for(const hand of hands){
   c.save();c.scale(w/320,h/180);c.translate(hand==='main'?268:52,188);c.rotate(hand==='main'?.23:-.23);
   for(const f of torchFacets){c.fillStyle=f.color;c.beginPath();f.points.forEach((p,i)=>i?c.lineTo(p[0]*102,p[1]*102):c.moveTo(p[0]*102,p[1]*102));c.closePath();c.fill()}
   c.restore();
  }
 }
 function state(){
  if(owner!==s){owner=s;shapeRotation={};job=null;toolSwing=null;change=null;elapsed=0;last='';pauseUntil=0;fx=[];clock=0}
  if(!s.mx){
   const w=slotUID('weapon'),shield=slotUID('offhand')
   s.mx={tick:0,queue:{},stock:{...basicTools,water:1,lava:1,2:16,14:16,6820:16,[torchKey]:32},slots:[w?idOf(w):null,'pickaxe','axe','shovel','hammer','bucket','water','lava',torchKey,shield?idOf(shield):'s:Spark'],index:0,manual:false,hot:{}}
  }
  if(!s.en01)EN.migrate(s)
  if(!s.en01.buckets.length)EN.sync()
  return s.mx
 }
 function validate(w){
  const a=w.mx;if(a===undefined)return
  Matter.validate(a)
  if(!a||!Number.isSafeInteger(a.tick)||a.tick<0||!Number.isInteger(a.index)||a.index<0||a.index>8||!Array.isArray(a.slots)||a.slots.length!==10||a.slots.some(k=>k!==null&&(typeof k!=='string'||k.length>160))||typeof a.manual!=='boolean')throw Error('Invalid toolbar')
  for(const b of [a.queue,a.stock,a.hot])if(!b||Array.isArray(b)||typeof b!=='object'||Object.values(b).some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Invalid field supplies')
  for(const k of [...Object.keys(a.queue),...Object.keys(a.hot)])if(!/^-?\d{1,7},-?\d{1,7},-?\d{1,7}$/.test(k))throw Error('Invalid flow position')
  for(const k of Object.keys(a.stock))if(!Object.hasOwn(tools,k)&&!liquidKeys.includes(k)&&!Object.hasOwn(names,k))throw Error('Invalid material')
 }
 const delay=id=>id===66050?35:({6800:5,6810:30,66000:40,66010:12,66020:19})[fluid(id)]??2
 function schedule(p,seen){
  if(seen){const pos=key(p);if(seen.has(pos))return;seen.add(pos)}
  const a=state(),v=read(p)
  if(v!==66050&&v!==66084&&v!==66085&&!fluid(v)&&!fall(v))return
  const k=key(p),t=a.tick+delay(v)
  if(Object.hasOwn(a.queue,k)||Object.keys(a.queue).length<4096)a.queue[k]=Math.min(a.queue[k]??t,t)
 }
 function wake(p,seen){
  schedule(p,seen);for(const d of around)schedule(add(p,d),seen)
 }
 function write(rows){
  if(!rows.length)return true
  const a=state()
  try{busy=true;if(!MaxxiaEngine.mxWrite(rows))return false}
  catch(e){note(e.message);return false}finally{busy=false}
  Runes.changed(rows)
  const seen=new Set()
  for(const [x,y,z,id] of rows){
   const p=[x,y,z],k=key(p)
   if(fluid(id)===6810)a.hot[k]=1;else delete a.hot[k]
   wake(p,seen)
   if(fluid(id)===6800&&typeof fireWorld!=='undefined'&&fireWorld?.rows?.size)waterBurst(p.map(n=>n+.5))
  }
  return true
 }
 function edited(rows){
  if(!s||busy||page!=='play')return
  Runes.changed(rows)
  for(const row of rows){const p=row.slice(0,3);if(s.mx&&fluid(row[3])!==6810)delete s.mx.hot[key(p)];wake(p)}
 }
 const open=(id,f)=>!id||fluid(id)===f&&level(id)!==0
 // A bounded breadth-first search ranks open exits by distance to a drop.
 function slope(p,f,from,get){
  const seen=new Set([key(from),key(p)]),q=[[p,0]]
  for(let i=0;i<q.length;i++){
   const [x,n]=q[i],under=get(add(x,down))
   if(!under||fluid(under)===f&&level(under)>0)return n
   if(n>=(f===6810?2:4))continue
   for(const d of dirs){const b=add(x,d),k=key(b);if(!seen.has(k)&&open(get(b),f)){seen.add(k);q.push([b,n+1])}}
  }
  return 99
 }
 const randCorrode=(tick,p)=>(tick+Math.abs(p[0]*31+p[1]*7+p[2]*17))%13===0
 function step(){
  const a=state();if(MaxxiaEngine.structureBusy())return
  a.tick++;Matter.close(a);if(a.tick%20===0)Runes.pulse()
  const writes=new Map(),cache=new Map(),done=[]
  const get=p=>{const k=key(p);if(!cache.has(k))cache.set(k,read(p));return cache.get(k)}
  const put=(p,id)=>{const k=key(p),old=writes.get(k)?.[3]
   if(old!==undefined&&old&&(!fluid(old)||fluid(id)===fluid(old)&&level(old)<=level(id)))return
   if(old&&fluid(old)&&fluid(id)&&fluid(old)!==fluid(id))return
   if(get(p)!==id)writes.set(k,[...p,id])
  }
  for(const k in a.queue){
   if(done.length>=100)break
   if(a.queue[k]>a.tick)continue
   const p=point(k)
   if(Math.abs(p[0]-s.x)>96||Math.abs(p[2]-s.y)>96||Math.abs(p[1]-MaxxiaEngine.position().feet[1])>48)continue
   done.push(k)
   const id=get(p),below=add(p,down),bottom=get(below),f=fluid(id)
   if(fall(id)){
    if(!bottom||fluid(bottom)){
     if(MaxxiaEngine.structureBlocked(below,id)){
      if(Math.hypot(s.x-below[0]-.5,s.y-below[2]-.5)<.85&&Math.abs(s.feet-below[1])<2)s.hp=Math.max(0,s.hp-1)
      a.queue[k]=a.tick+10;done.pop();continue
     }
     put(p,fluid(bottom)?bottom:0);put(below,id)
    }
    continue
   }
   if(id===66050){for(const q of dirs.map(d=>add(p,d)).filter(q=>fluid(get(q))===66010).slice(0,2))put(q,66050);put(p,0);continue}
   if(id===66084||id===66085){if(fluid(bottom)!==6800)put(p,0);continue}
   if(!f)continue
   const l=level(id),above=get(add(p,up)),neighbors=dirs.map(d=>add(p,d)),ids=neighbors.map(get),cost=f===6800||f===66010?1:f===66000?3:2
   if(f===6810&&[above,...ids].some(n=>fluid(n)===6800)){put(p,l?6821:6822);continue}
   if(f===66010&&[above,bottom,...ids].some(n=>fluid(n)===6810||n===66050)){put(p,66050);continue}
   if(f===66020&&[above,bottom,...ids].some(n=>fluid(n)===6800)){put(p,0);continue}
   if(f===66020&&randCorrode(a.tick,p)){const q=neighbors.find((v,i)=>[2,5,12,13,14,17,18].includes(ids[i]));if(q){put(q,0);put(p,0);continue}}
   if(f===6810&&fluid(bottom)===6800){put(below,6820);continue}
   const sources=ids.filter(n=>fluid(n)===f&&!level(n)).length,renewable=ids.filter(n=>n===6800).length
   if(l){
    let best=9
    if(f===6800&&renewable>=2&&bottom&&(!fluid(bottom)||fluid(bottom)===f&&!level(bottom)))best=0
    else if(fluid(above)===f)best=8
    else for(let i=0;i<ids.length;i++){const v=ids[i];if(fluid(v)!==f)continue;const l=level(v);if(l===8&&fluid(get(add(neighbors[i],up)))!==f)continue;if(l===8||l+cost<=7)best=Math.min(best,(l===8?0:l)+cost)}
    if(best!==l){put(p,best>8?0:f+best);continue}
   }
   if(!bottom||fluid(bottom)===f&&level(bottom)>0){
    if(!bottom||level(bottom)!==8)put(below,f+8)
    if(sources<3)continue
   }
   const n=(l===8?0:l)+cost
   if(n>7)continue
   const choices=neighbors.filter((x,i)=>!ids[i]||fluid(ids[i])===f&&level(ids[i])>=n&&level(ids[i])!==8)
   if(!choices.length||choices.every(x=>get(x)===f+n))continue
   if(choices.length===1){put(choices[0],f+n);continue}
   const scores=choices.map(x=>slope(x,f,p,get)),min=Math.min(...scores)
   choices.forEach((x,i)=>{if(scores[i]===min)put(x,f+n)})
  }
  for(const k of done)delete a.queue[k]
  if(!write([...writes.values()]))for(const k of done)a.queue[k]=a.tick+20
 }
 function bay(){
  const i=Math.floor((s.x-1600)/16),j=Math.floor((s.y-1432)/16)
  return i<0||i>3||j<0||j>2?-1:4*j+i
 }
 const origin=i=>[1608+16*(i%4),10,1440+16*Math.floor(i/4)]
 function reset(i){
  if(!Number.isInteger(i)||!bays[i]||Meridian.area()!==7)return
  const [x,y,z]=origin(i),a=state(),rows=[]
  if(a.phase05)a.phase05=a.phase05.filter(q=>Math.abs(q[0]-x)>6||Math.abs(q[2]-z)>6||q[1]<6||q[1]>=24)
  MaxxiaEngine.relocate([x+.5,10,z+7.5],-Math.PI/2,-.25);syncVoxelPlayer()
  for(let u=-6;u<=6;u++)for(let v=-6;v<=6;v++)for(let h=6;h<24;h++){
   const p=[x+u,h,z+v],b=MaxxiaEngine.mxBase(p)
   if(read(p)!==b)rows.push([...p,b])
   delete a.queue[key(p)];delete a.hot[key(p)]
  }
  for(let n=0;n<rows.length;n+=96)if(!write(rows.slice(n,n+96)))return
  const seeds={4:[[-4,9,0,6800]],5:[[0,17,-4,6800]],6:[[0,9,0,6810]],7:[[-5,9,0,6800],[4,9,0,6810]],8:[[0,9,-4,6800]],9:[[-3,9,-3,6800]],11:[[-4,9,-4,6800],[4,9,4,6800],[-4,9,4,6800],[4,9,-4,6800]]}
  if(seeds[i])write(seeds[i].map(([u,h,v,id])=>[x+u,h,z+v,id]))
  Runes.restock(a.stock,tools)
  EN.sync()
  for(const k of Object.keys(names))if(![0,21,23,6823].includes(+k))a.stock[k]=64;if(s.mn)s.mn.migrated=false
  play();note(bays[i]+' · Reset and restocked')
 }
 function station(){
  const i=bay();if(i<0)return false
  const [x,,z]=origin(i)
  if(!keys.has('ShiftLeft')&&!keys.has('ShiftRight')&&Math.hypot(s.x-x-.5,s.y-z-6.5)>2.7)return false
  windowUI('foundry','Elemental Foundry',()=>'<p>Reset a bay and replenish supplies. Shift + E opens this panel anywhere inside the testing grid.</p>'+button('Runework',()=>Runes.open())+' '+button('Learn 46 voxel spells free',()=>Craft.foundry(true))+' '+button('Voxel spellmaking',()=>Craft.foundry())+' '+button('Refill Magicka',()=>{s.sp=s.maxSP;updateHUD();play();note('Magicka restored')})+'<hr>'+bays.map((n,j)=>button((j+1)+' · '+n,()=>reset(j))).join(' ')+back())
  return true
 }
 const color=['#222','#72943c','#935c35','#edcb8b','#85888a','#c49474','#777783','#ded7be','#d5a66e','#ae8477','#bd5847','#989084','#dfd2bd','#865430','#be9252','#aaa390','#b25e44','#c69950','#9b6740','#58607a','#7cbec8','#3571d1','#8fdefb','#986daa','#87817a']
 const paint=id=>MaxxiaDepths.UG_BY_ID.get(Number(id))?.color||(MaxxiaAetherstone.markerInfo(Number(id))?MaxxiaAetherstone.DEVICES[MaxxiaAetherstone.markerInfo(Number(id)).kind].on:color[id]||({64764:'#72b94e',64773:'#d6a32e',6820:'#99989a',6821:'#777572',6822:'#503465',6823:'#241e22',6824:'#64412d'})[id]||'#9a7648')
 const symbols={steelPickaxe:'M2 7L18 2L19 8Z',chisel:'M9 2H12V19H9Z',drill:'M8 0H12V8H17V16H4V8H8Z',hoe:'M4 2H17V5H10V8H7V5H4Z',pickaxe:'M2 7V5H5V3H12V4H15V6H17V9H19V15H17V12H15V10H13V8H10V6H6V7Z',axe:'M6 3H13V5H17V7H19V14H15V12H11V9H8V7H6Z',shovel:'M9 2H17V4H19V11H12V9H10V7H9Z',hammer:'M6 4L9 1L20 12L16 16L5 5Z'}
 function icon(k){
  if(!k)return '';const native=globalThis.MaxxiaMining?.icon(k);if(native)return native;if(+k===MaxxiaAgriculture.TRELLIS)return '<svg viewBox="0 0 20 20"><path stroke="#8c6038" stroke-width="2" d="M3 1v18M8 1v18M13 1v18M18 1v18M1 5h18M1 10h18M1 15h18"/></svg>';if(shapes[k])return shapes[k].svg;if(MaxxiaCrafting.UT07B_ICONS[k])return MaxxiaCrafting.UT07B_ICONS[k];if(MaxxiaCrafting.UT07A_ICONS[k])return MaxxiaCrafting.UT07A_ICONS[k];if(MaxxiaCrafting.UT06_ICONS[k])return MaxxiaCrafting.UT06_ICONS[k];if(MaxxiaCrafting.UT04_ICONS[k])return MaxxiaCrafting.UT04_ICONS[k];if(MaxxiaCrafting.CR02_DEVICE_ICONS[k])return MaxxiaCrafting.CR02_DEVICE_ICONS[k]
  if(MaxxiaAetherstone.markerInfo(Number(k))?.kind==='workbench')return '<svg viewBox="0 0 24 24" shape-rendering="crispEdges"><path fill="#704b2d" d="M4 10h3v13H4zm13 0h3v13h-3zM5 17h14v2H5z"/><path fill="#cb9c61" d="M1 6l11-5 11 5v5l-11 5-11-5z"/><path fill="#795334" d="M1 6l11 5v5L1 11zM12 11l11-5v5l-11 5z"/><path stroke="#9b6b3f" d="M5 4l11 5M9 2l11 5M6 8l11-5M9 10l11-5"/></svg>'
  if(k.startsWith('e:')){const p=EN.get(k);return p?(p.x?uiImage(materialIcon(p.x)):icon(p.kind))+'<em>✦</em>':'–'}
  const x=item(k)
  if(x)return uiImage(materialIcon(x))
  if(k.startsWith('s:')){
   const sp=MS.lookup(k.slice(2)),school=sp?.rows[0].def.school,i=MagicCore.schools.indexOf(school)
   return '<span class="sigil sig'+i+'">'+(['◇','✴','◐','✧','✚','⬡'][i]||'✧')+'</span><em>'+esc(k.slice(2,4))+'</em>'
  }
  if(k.startsWith('i:'))return '–'
  const art=symbols[k]?'<path stroke="#87542c" stroke-width="3" d="M3 18L14 6"/><path fill="#c7d7dc" d="'+symbols[k]+'"/>':+k?'<path fill="'+paint(k)+'" d="M1 5L10 1L19 5V15L10 19L1 15Z"/><path fill="#fff4" d="M1 5L10 1L19 5L10 9Z"/><path fill="#0005" d="M19 5L10 9V19L19 15Z"/>':'<path fill="#849295" stroke="#dcd6bc" d="M2 5H18L16 18H5Z"/><path fill="'+(k==='lava'?'#ff7130':k==='water'?'#399ee4':'#253037')+'" d="M3 5H17V9H3Z"/>'
  return '<svg viewBox="0 0 20 20" shape-rendering="crispEdges">'+art+'</svg>'
 }
 function item(k){return k?.startsWith('i:')&&invIds('bag').includes(k.slice(2))?s.inventoryState.instances[k.slice(2)]:null}
 function label(k){return !k?'Empty':k.startsWith('e:')?EN.get(k)?.label||'Missing power':item(k)?materialName(item(k)):k.startsWith('s:')?k.slice(2):k.startsWith('i:')?'Missing item':title(k)}
 function assign(i,k){
  const a=state(),x=item(k),slots=CAT.templates[x?.templateId]?.slots||[]
  if(!Number.isInteger(i)||i<0||i>9)return false
  if(k!==null&&!x&&!EN.get(k)&&!Object.hasOwn(a.stock,k)&&!globalThis.MaxxiaMining?.hasBlock(k,MaxxiaEngine.position().feet)&&!(k.startsWith('s:')&&Craft.names().includes(k.slice(2))))return false
  if(i===9&&x&&twoHandTemplate(CAT.templates[x.templateId])){note('A two-handed weapon belongs in a main belt slot.');return false}
  if(i===9&&k&&(x?!slots.includes('weapon')&&!slots.includes('offhand'):+k>0&&k!==torchKey)){note('Off hand · weapon, shield, tool, torch, bucket or spell');return false}
  if(i===9||i===a.index)MS.stop(i===9?'off':'main')
  a.slots[i]=k
  if(i===a.index){a.manual=false;if(k&&(!k.includes(':')||k.startsWith('e:')||k.startsWith('s:'))){s.ready=false;s.flags.magicReady=false}}
  drawBar();return true
 }
 function supply(){
  const a=state()
  return Object.keys(a.stock).filter(k=>a.stock[k]>0||globalThis.MaxxiaFieldCarry?.count('m:'+k)>0).map(k=>'<button draggable="true" data-mx="'+k+'" title="'+esc(title(k)+'\n'+(symbols[k]?'Durability: ':'Carried: ')+a.stock[k]+(+k>0?'\n'+MN.kg(MN.weightFor(k,1,MN.factor()))+' effective / '+MN.kg(MN.rawMass(k))+' physical':''))+'">'+icon(k)+'<small>'+a.stock[k]+'</small></button>').join('')+(globalThis.MaxxiaMining?.packPanel()??'')
 }
 function bind(){
  panel.querySelectorAll('[data-mx],.uspell').forEach((el,i)=>{
   const k=el.dataset.mx||'s:'+el.dataset.spell
   el.draggable=true;if(el.dataset.spell||k.startsWith('e:'))el.querySelector('button').draggable=true
   el.ondragstart=e=>{e.dataTransfer.setData('text/plain',k);e.dataTransfer.effectAllowed='copy';if(el.closest('[data-window-id=inventory]')&&globalThis.MaxxiaFieldCarry?.count('m:'+k)>0){const n=globalThis.MaxxiaFieldCarry.count('m:'+k);const payload=JSON.stringify({ref:'m:'+k,n:e.shiftKey?n:1,all:e.shiftKey});e.dataTransfer.setData('application/x-maxxia-field-item',payload);if(/^\d+$/.test(k))e.dataTransfer.setData('application/x-maxxia-pack-item',payload);e.dataTransfer.effectAllowed='copyMove'}}
   if(el.dataset.mx&&!k.startsWith('e:'))el.onclick=()=>{assign(state().index,k);note(label(k)+' assigned')}
  })
  drawBar()
 }
 function drawBar(){
  if(!document.body.appendChild)return
  if(!s||!['desk','play','msBook'].includes(page)){if(bar)bar.hidden=true;return}
  const a=state()
  if(!bar){
   bar=document.createElement('div');bar.id='mxbar';document.body.append(bar)
   const slot=e=>e.target.closest('[data-slot]')
   bar.ondragover=e=>{e.preventDefault();e.stopPropagation()}
   bar.ondrop=e=>{
    e.preventDefault();e.stopPropagation()
    const b=slot(e);if(!b||!['desk','msBook'].includes(page))return
    const k=e.dataTransfer.getData('text/plain')
    assign(+b.dataset.slot,invIds('bag').includes(k)?idOf(k):k)
   }
   bar.oncontextmenu=e=>{e.preventDefault();const b=slot(e);if(b&&['desk','msBook'].includes(page))assign(+b.dataset.slot,null)}
   bar.onclick=e=>{const b=slot(e);if(b&&+b.dataset.slot<9)select(+b.dataset.slot)}
   bar.ondragstart=e=>{const b=slot(e);if(b)e.dataTransfer.setData('text/plain',state().slots[+b.dataset.slot]||'')}
  }
  bar.hidden=false
  for(let i=0;i<10;i++)if(a.slots[i]?.startsWith('i:')&&!item(a.slots[i]))a.slots[i]=null
  const blockedOff=offhandReserved()||twoHandTemplate(CAT.templates[item(a.slots[9])?.templateId]);
  const stamp=[page,a.index,a.manual,blockedOff,s.inventoryState.revision,a.slots.join('|'),...a.slots.map(k=>k?.startsWith('s:')?RH.powerStatus(k.slice(2)):''),...a.slots.map(k=>Math.ceil(EN.get(k)?.charge??a.stock[k]))].join('/')
  if(last===stamp)return
  last=stamp;bar.className=page!=='play'?'editing':''
  bar.innerHTML=a.slots.map((k,i)=>{
   const daily=k?.startsWith('s:')?RH.powerRecord(k.slice(2)):null,count=daily?daily.remaining?0:1:k?.startsWith('e:')?Math.ceil(EN.get(k)?.charge||0):item(k)?.quantity??a.stock[k]
   return '<button draggable="true" data-slot="'+i+'" title="'+esc(i===9&&blockedOff?'Both hands occupied · '+label(k):label(k)+(daily?' · '+RH.powerStatus(daily.name):''))+'" class="'+(a.index===i?'chosen':'')+(i===9&&blockedOff?' reserved':'')+'"><b>'+(i===9?(blockedOff?'2H':'RMB'):i+1)+'</b>'+icon(k)+'<small>'+(count>1||count===0||k?.startsWith('e:')||+k?count??'':'')+'</small>'+(symbols[k]?'<i style="width:'+Math.round(90*a.stock[k]/tools[k])+'%"></i>':'')+'</button>'
  }).join('')
 }
 function select(i){
  if(change||grip)return
  MS.stop('main');const a=state();job=null;toolSwing=null;MC02.interrupt();a.index=(i+9)%9;a.manual=false
  const k=a.slots[a.index],x=item(k)
  if(page==='play'){
   if(k?.startsWith('s:')){s.spell=k.slice(2);s.flags.magicReady=true;s.ready=false}
   else{if(x&&CAT.templates[x.templateId].slots.includes('weapon'))Field.equip(x.uid,true)
    s.flags.magicReady=false;s.ready=!!x&&slotUID('weapon')===x.uid;if(offhandReserved())MS.stop('off')}
   updateHUD()
  }
  drawBar();note(label(k))
 }
 function target(mode='solid'){const h=MaxxiaEngine.aimSurface(mode,4.6);return h?.kind==='voxel'&&h.cell?h:null}
 function facing(h){
  if(!h)return null
  const n=h.normal.map(Math.abs),axis=n.indexOf(Math.max(...n)),p=h.cell.slice()
  if(n[axis]<.1)return null
  p[axis]+=Math.sign(h.normal[axis]);return p
 }
 function placementId(k){if(+k===MaxxiaAgriculture.TRELLIS)return shapeRotation[k]%2?MaxxiaAgriculture.TRELLIS_Z:MaxxiaAgriculture.TRELLIS;const q=shapes[k];if(!q)return +k;const r=(shapeRotation[k]??0)%q.count;return MaxxiaEngine.registry.compose(q.material,q.shape,r).id}
 function rotateShape(){const k=state().slots[state().index];if(+k===MaxxiaAgriculture.TRELLIS){shapeRotation[k]=((shapeRotation[k]??0)+1)%2;note('Trellis axis '+(shapeRotation[k]?'Z':'X'));return true}const q=shapes[k];if(!q)return false;shapeRotation[k]=((shapeRotation[k]??0)+1)%q.count;note(q.label+' · orientation '+shapeRotation[k]+'/'+(q.count-1));return true}
 function validPlace(p,id){return p&&MaxxiaEngine.utContains(p)&&(!read(p)||fluid(read(p)))&&!MaxxiaEngine.structureBlocked(p,id)}
 // For construction, the ray can select water itself. A submerged player
 // may start inside a fluid voxel, so fall through to the solid backing
 // face if the direct target would intersect the player.
 function placementPoint(id){
   const h=target('selectable');
   if(h&&fluid(read(h.cell))===6800&&validPlace(h.cell,id))return h.cell.slice();
   const p=facing(target('solid'));return p;
 }
 function bucket(k,i){
  const a=state(),stock=a.stock
  if(!stock[k])return note('No '+title(k)+' left')
  const h=target(k==='bucket'||MaxxiaAetherstone.markerInfo(Number(k))?'selectable':'solid')
  if(!h)return note('Aim at a source or solid surface.')
  let p=h.cell,id=read(p),out='bucket',v=0
  if(k==='bucket'){
   if(!fluid(id)||level(id))return note('Only sources can be collected.')
   out=fluidNames[fluid(id)]
  }else{
   p=facing(h);v=liquidIds[k]
   if(!p||read(p)&&(!fluid(read(p))||!level(read(p))))return note('Choose an empty space.')
  }
  const proposed={...stock,[k]:stock[k]-1,[out]:(stock[out]??0)+1};if(!MN.fits(s.inventoryState,proposed))return note('That filled bucket would overload your pack.');
  if(write([[...p,v]])){const uid=EN.changeBucket(k,out);stock[k]--;stock[out]=(stock[out]||0)+1;a.slots[i]=out;EN.emit(k==='bucket'?'fill':'pour',{uid,material:v||id});note(title(out));cue('confirm')}
 }
 function timeFor(id,k){
  const selected=k;k=MaxxiaMiningKernel.TOOLS[k]?.family??k;
  if(shapes[id])id=shapes[id].base;
  const ug=MaxxiaDepths.UG_BY_ID.get(id);if(ug?.key)return k==='pickaxe'||selected==='chisel'?4+Math.max(0,(id-66030)*.20):Infinity;
  if(MaxxiaAetherstone.markerInfo(Number(id))||!Object.hasOwn(names,id)||[0,21,23,6823].includes(id)||fluid(id))return Infinity
  if([1,2,3,4,5,6824].includes(id))return k==='shovel'?(id===3?.65:1.1):k==='pickaxe'?2.0:2.5
  if([13,14,17,18].includes(id))return k==='axe'?1.7:k==='pickaxe'?6:k==='shovel'?9:12
  if(id===20||id===22)return .9
  if(k==='hammer'&&[10,11,12,15,16,24,6821].includes(id))return 1.5; if(selected==='chisel'&&[6,7,8,9,6820].includes(id))return 8
  if(k==='pickaxe')return id===6822?18:id===6?6:4.2
  return k==='shovel'&&id!==6822?(id===6?25:12):Infinity
 }
 function mineTarget(){
  const a=target('selectable');if(a&&MaxxiaEngine.structureRead(a.cell).plant)return a;
  return target()
 }
 function mine(k,right){
  if(AG.mine(k)||UT.tryMine())return;
  if(k&&(AL07.destroy?.(k)||AL06.destroy?.(k)))return;
  const h=mineTarget();if(!h)return k&&symbols[k]?startToolSwing(k,right):note('Aim at a block within reach.')
  const b=MaxxiaEngine.structureRead(h.cell),id=b.ba?b.baseId:b.mx?b.id:b.baseId??b.id
  if(k&&!actionAllowed(.15))return;if(k&&!state().stock[k])return note('Tool worn out · repair at the Mineralogical Society or craft a replacement.')
  if(Runes.shutter(h.cell))return note('Temporary shutter · Approach to open.')
  const family=MaxxiaMiningKernel.TOOLS[k]?.family??k;const time=b.plant?Math.max(.08,b.work/(b.baseId===13?(family==='axe'?18:4):(family==='axe'||family==='shovel'?4:2))):timeFor(id,k)
  if(!Number.isFinite(time))return note([23,6823].includes(id)?'Protected block':'Use a pickaxe.')
  job={k,right,p:h.cell,raw:b.id,id,shapeStock:!b.profile&&shapeKinds[b.material+':'+b.shape]?.id,t:0,time:MaxxiaMiningKernel.toolTime(time,k,LVTree.effective(s,'Mining'),LVPerks.cap('mine',1.5),Traits.get('Strength'),Math.min(1,s.fatigue/Traits.max()),EN.bonus('mining',{material:id,tool:k})),beat:-1}
 }
 function work(dt){
  if(!job)return
  const j=job,h=mineTarget()
  if(!h||key(h.cell)!==key(j.p)||read(j.p)!==j.raw){job=null;return}
  j.t+=dt
  if(Math.floor(j.t/.35)!==j.beat){j.beat=Math.floor(j.t/.35);cue(j.k==='drill'?'hit':'swing')}
  if(j.t<j.time)return
  job=null
  const family=MaxxiaMiningKernel.TOOLS[j.k]?.family??j.k,legacy=Object.hasOwn(basicTools,j.k),wear=()=>{if(j.k&&(!legacy||!Runes.hard(j.k)))state().stock[j.k]=Math.max(0,(state().stock[j.k]||0)-1)};
  if(MaxxiaDepths.UG_BY_ID.get(j.raw)?.form){if(UGServices.harvest(j.p,j.raw,j.k==='chisel'?'pickaxe':family)){wear();LV.used(family==='pickaxe'?'Mining':'Survival');checkpoint()}return}
  const b=MaxxiaEngine.structureRead(j.p);if(!b.plant&&!MN.harvestAllowed(b,j)){note('No space to store excavation debris.');return}
  if(!write([[...j.p,0]]))return;GQ.event('break',{id:j.p.join('.'),material:j.id,position:j.p});GQ.propertyDamage(j.p,j.id);
  wear();const natural=MN.extraction(j,b);if(natural&&['pickaxe','hammer'].includes(family))LV.used('Mining',MaxxiaDepths.UG_BY_ID.get(j.raw)?.key?2:1);else if(natural&&['axe','shovel'].includes(family)){LV.used('Survival');LV.used('Mining')}
  spendPhysical(Math.max(.10,(j.k==='drill'?.35:.75)/(1+LVTree.effective(s,'Mining')/70)));cue('hit')
  for(let i=0;i<15;i++)fx.push([Math.random()-.5,Math.random()-.8,performance.now(),paint(j.id)])
  if(j.k&&legacy)EN.emit('mine',{uid:j.k,material:j.id});checkpoint()
 }
 // Tools also use the normal combat contact sweep. Mining and combat remain
 // mutually exclusive; one click starts one timed, interruptible melee stroke.
 const toolCombat={
  axe:{skill:'Axe',damage:5,reach:1.85,ms:560,cost:.60},
  pickaxe:{skill:'Blunt Weapon',damage:4,reach:1.85,ms:660,cost:.70},
  steelPickaxe:{skill:'Blunt Weapon',damage:6,reach:1.85,ms:640,cost:.72},
  hammer:{skill:'Blunt Weapon',damage:5,reach:1.70,ms:560,cost:.65},
  shovel:{skill:'Blunt Weapon',damage:3,reach:1.95,ms:600,cost:.55},
  hoe:{skill:'Axe',damage:3,reach:1.95,ms:610,cost:.60},
  chisel:{skill:'Blunt Weapon',damage:3,reach:1.35,ms:480,cost:.42},
  drill:{skill:'Blunt Weapon',damage:7,reach:1.55,ms:850,cost:.90}
 };
 function toolContact(k){
  const w=toolCombat[k];if(!w)return null;
  const actor=MC03.pick(w.reach,'chop'),surface=MaxxiaEngine.aimSurface('selectable',w.reach);
  const o=surface?.objectId&&meObjects.get(surface.objectId),d=surface?.distance??(surface?.position?Math.hypot(...surface.position.map((x,i)=>x-MaxxiaEngine.position().eye[i])):Infinity);
  if(o&&( !actor?.id||actor.blocked||d<=actor.distance+.05))return {object:o};
  if(actor?.id&&!actor.blocked&&['beast','rat','reagent'].includes(actor.group))return {actor};
  return null
 }
 function startToolSwing(k,right){
  const a=state(),w=toolCombat[k],now=performance.now();if(!w||toolSwing||now<hitUntil||now<arsenalReadyAt)return;
  if(!a.stock[k])return note('Tool worn out · repair at the Mineralogical Society or craft a replacement.');
  if(MB04Player.modifiers(s).stunned||shieldRaised())return note('Your condition prevents that attack.');
  if(!actionAllowed(w.cost))return;mi12BreakVeil();
  const ms=w.ms,impact=now+Math.round(ms*.43);toolSwing={k,right,started:now,impact,end:now+ms,w,done:false,owner:s,loc:s.loc};
  hitUntil=now+ms;arsenalReadyAt=hitUntil;spendPhysical(w.cost);cue('swing');
  MC01.publish('strike-profile',{source:'player',weapon:k,direction:'chop',reach:w.reach,rawDamage:w.damage});
  return true
 }
 function tickToolSwing(now=performance.now()){
  const t=toolSwing;if(!t)return;const a=state();
  if(t.owner!==s||t.loc!==s.loc||page!=='play'||s.hp<=0||MB04Player.modifiers(s).stunned||a.slots[t.right?9:a.index]!==t.k||grip){toolSwing=null;return}
  if(!t.done&&now>=t.impact){
   t.done=true;const w=t.w,k=t.k,q=toolContact(k);
   if(!a.stock[k]){toolSwing=null;return}
   if(!q){note('Your swing hits air.');MC01.publish('result',{source:'player',target:null,damage:0,outcome:'miss'});}
   else{
    if(!Object.hasOwn(basicTools,k)||!Runes.hard(k))a.stock[k]=Math.max(0,a.stock[k]-1);
    const actor=q.actor,o=q.object;
    const damage=Traits.damage(w.damage),level=mi15Skill(w.skill);
    if(o){
     const body=motionOf(o);if(body){const speed=Math.min(5,Math.max(.25,damage/Math.max(.6,Math.sqrt(body.massKg))));motionWorld.kick(body.key,[Math.cos(s.a)*speed,.32,Math.sin(s.a)*speed]);}
     if(o.acVehicle)Capsule.damageVehicle(o.source,damage,'Tool strike');else if(MaxxiaDamage.profile(o))damageObject(o.id,Math.max(1,Math.round(damage)));
     cue('hit');note('Struck '+o.name+'.');
    }else if(actor){
     if(!Traits.hit(level)){note('Miss');MC01.publish('result',{source:'player',target:actor.id,damage:0,outcome:'miss'});}
     else{
      const n=LVPerks.melee(s,w.skill,actor,damage),dealt=actor.group==='beast'?MB03.damage(actor.id,n,'physical',null,null,true,0):actor.group==='rat'?(strikeCrawler(n,w.skill,'normal')?n:0):mi11Strike(MI11BySource[actor.id],n,w.skill,'normal')?n:0;
      if(actor.group==='beast'&&dealt){mark(w.skill);LVPerks.kill(actor.id);cue('hit');note(MC04.label('normal',dealt));}
      if(dealt)EN.hit(k,actor.id,dealt,false,false,!mi15TargetAlive(s.inventoryState,s.flags,actor.id));
     }
    }
   }
   updateHUD();checkpoint()
  }
  if(now>=t.end)toolSwing=null
 }
 function restore(){
  if(!change)return
  const c=change;change=null
  if(owner!==s)return
  const eq=s.inventoryState.equipment
  for(const key of ['weapon','offhand'])eq[key]=c[key]&&invIds('bag').includes(c[key])?c[key]:null
  s.ready=c.ready;s.flags.magicReady=c.magic;s.inventoryState.revision++;updateHUD()
 }
 function cancel(){job=null;toolSwing=null;MC02.interrupt();restore()}
 function press(right=false,src=right?'right':'mouse',at){
  if(AH.mounted()||globalThis.MaxxiaCapsules?.mounted()){note('Dismount before using tools or weapons.');return}
  if(right&&offhandReserved())return offhandDenied();
  if(right&&arsenalDraw){MC02.interrupt();restore();return}
  if(!MC02.active()||grip||change||job||toolSwing||arsenalDraw||arsenalPending||Field.holding)return
  const a=state(),i=right?9:a.index,k=a.slots[i]
  if(free())return // A focus click must never activate a nearby object or NPC.
  if(!right&&a.manual)return Field.press(src,at)
  if(symbols[k]&&(s.loc!=='island'||toolContact(k)))return startToolSwing(k,right);
  if(AH.tool(k,i)||(k!=='hoe'||mineTarget())&&AG.tool(k,i))return
  if(k?.startsWith('e:'))return EN.use(k,right?'off':'main')
  if(!k)return right?note('Drag a weapon, shield, tool or spell to RMB.'):mine(null,false)
  if(k.startsWith('s:')){
   if(MS.cast(k.slice(2),right?'off':'main'))return
   const old=s.spell
   s.spell=k.slice(2);performAttack(true)
   if(right)s.spell=old
   updateHUD();return
  }
  if(k.startsWith('i:')){
   const x=item(k);if(!x)return note('That item is no longer carried.');if(globalThis.MaxxiaCapsules?.profile(x))return MaxxiaCapsules.throwCapsule(x.uid);
   const slots=CAT.templates[x.templateId].slots
   if(right&&twoHandTemplate(CAT.templates[x.templateId]))return offhandDenied();
   if(Implements.paper(x.uid))return note(EN.describe(x.uid)||'Blank parchment · Open Enchanting')
   if(slots.includes('offhand')&&!slots.includes('weapon')){
    Field.equip(x.uid,true);s.ready=true;s.flags.magicReady=false
    MC02.defend(true,true);updateHUD();return
   }
   if(slots.length&&!slots.includes('weapon'))return Field.equip(x.uid)
   if(!slots.includes('weapon')&&FoodServices.isFood(x)){FoodServices.eat(x.uid);return}
   if(!slots.includes('weapon'))return inventory(false,{op:'use',key:x.uid,n:1,belt:true})
   if(right)change={weapon:slotUID('weapon'),offhand:slotUID('offhand'),ready:s.ready,magic:!!s.flags.magicReady}
   if(slotUID('weapon')!==x.uid)Field.equip(x.uid,true)
   if(slotUID('weapon')!==x.uid)return restore()
   s.ready=true;s.flags.magicReady=false;Field.press(src,at);updateHUD();return
  }
  if(pailKeys.includes(k))return bucket(k,i)
  if(symbols[k])return mine(k,right)
  if(right&&k===torchKey&&!torchHands().includes('off'))return note('Ready your free hand to use the torch.');
  if(MaxxiaAetherstone.markerInfo(Number(k)))return UT.placeAimed(MaxxiaAetherstone.markerInfo(Number(k)).kind);
  if(+k){
   const id=placementId(k),p=placementPoint(id);
   if(!MN.hasBlock(k,p))return note('No material left in your pack or nearby stockpile.')
   if(!validPlace(p,id))return note('Placement obstructed.')
   if(write([[...p,id]])){GQ.event('place',{id:p.join('.'),material:id,position:p});LV.used('Construction');MN.placed(k,p);EN.emit('place',{material:id});cue('confirm')}
  }
 }
 function stateGuardMain(){if(!s?.mx)return false;const x=item(s.mx.slots[s.mx.index]);return !!x&&CAT.templates[x.templateId].slots.includes('offhand')}
 function release(right=false,src=right?'right':'mouse',at){
  if(right&&offhandReserved()&&!change){MS.stop('off');return}
  MS.release(right?'off':'main');if(job?.right===right)job=null
  Field.release(src,at)
  if(right||!change&&stateGuardMain())MC02.defend(true,false)
  if(right&&!arsenalPending&&!arsenalDraw)restore()
 }
 function lights(){
  if(!s?.mx||s.loc!=='island')return []
  return Object.keys(s.mx.hot).map(point).filter(p=>Math.hypot(p[0]-s.x,p[2]-s.y)<15).slice(0,4).map(p=>[...p.map(v=>v+.5),3.6])
 }
 function environment(dt){
  const feet=MaxxiaEngine.position().feet,p=[Math.floor(feet[0]),Math.floor(feet[1]+.05),Math.floor(feet[2])],id=read(p)
  if(fluid(id)===6800&&level(id)&&level(id)!==8){
   const v=[0,0,0]
   for(const d of dirs){
    const n=read(add(p,d))
    if(fluid(n)!==6800)continue
    const slope=(level(n)===8?0:level(n))-level(id)
    for(const i of [0,2])v[i]+=slope*d[i]
   }
   const len=Math.hypot(...v)
   if(len)MaxxiaEngine.mxCurrent?.(v.map(n=>n/len*dt*1.35))
  }
  if(fluid(id)===66000&&typeof MaxxiaEngine.mxCurrent==='function'){/* wet slime is viscous; speed applied by motion environment */}
  clock+=dt;if(clock<.5)return;clock=0
  if(fluid(id)===66020){s.hp=Math.max(0,s.hp-2);damageUntil=performance.now()+200;note('Acid burns you.');updateHUD();}
  if(fluid(id)===66000){s.fatigue=Math.max(0,s.fatigue-1);}
  if(id===66050||fluid(id)===66010&&around.some(d=>fluid(read(add(p,d)))===6810)){s.hp=Math.max(0,s.hp-3);damageUntil=performance.now()+200;note('Burning oil!');updateHUD();}
  // Natural fluid wakes only exposed nearby source boundaries; no full lake scan.
  if(feet[1]< -5&&Object.keys(state().queue).length<512){for(let a=-2;a<=2;a++)for(let b=-1;b<=1;b++)for(let c=-2;c<=2;c++){const q=add(p,[a,b,c]),v=read(q);if(fluid(v)&&!level(v)&&around.some(d=>!read(add(q,d))))schedule(q);}}
  if(fluid(id)===6810&&!Runes.ward()){s.hp=Math.max(0,s.hp-RH.defend(4,'fire'));damageUntil=performance.now()+260;note('Lava burns you.');updateHUD()}
  for(const light of lights()){
   const cell=light.slice(0,3).map(Math.floor)
   if(fluid(read(cell))!==6810){delete s.mx.hot[key(cell)];continue}
   for(const d of around){
    const q=add(cell,d)
    if([13,14,17,18].includes(read(q))&&Math.random()<.15){
     try{const t=fireTarget(MaxxiaFire.key(q));if(t)fireWorld.light(t)}catch{}
    }
   }
  }
 }
 function tick(dt){
  if(!s||!MaxxiaEngine.mxRead)return
  state();tickToolSwing();if(s.loc!=='island')return;work(dt)
  if(change&&!Field.holding&&!arsenalPending&&!arsenalDraw)restore()
  elapsed=Math.min(.25,elapsed+dt)
  while(elapsed>=.05){elapsed-=.05;step()}
  environment(dt)
 }
 function preview(){
  if(!s||page!=='play'||!MaxxiaEngine.mxRead)return
  const a=state(),k=a.slots[a.index]
  if(job){setRpgText($('hint'),(MaxxiaEngine.structureRead(job.p).plant?MaxxiaEngine.structureRead(job.p).name:title(job.id))+' · '+Math.floor(100*job.t/job.time)+'%');return}
  if(a.manual||grip||!k||k.includes(':'))return
  const h=k==='bucket'||+k?target('selectable'):mineTarget()
  if(!h)return
  if(+k){
   const device=MaxxiaAetherstone.markerInfo(+k),p=device?null:placementPoint(placementId(k)),ok=(device?!!UT.aimPlacement(device.kind):validPlace(p,placementId(k)))&&MN.hasBlock(k,p)
   setRpgText($('hint'),title(k)+' · '+(ok?'Place':'Blocked'))
  }else{
   const b=MaxxiaEngine.structureRead(h.cell),id=b.ba?b.baseId:b.mx?b.id:b.baseId??b.id
   setRpgText($('hint'),label(k)+' · '+(fluid(id)?(level(id)?'Flowing ':'Source ')+fluidNames[fluid(id)]:(b.plant||b.ba?b.name:title(id))))
  }
 }
 function paintView(c,w,h,geometryOnly=false){
  if(!s||!MaxxiaEngine.mxRead)return
  const a=state(),swing=toolSwing,k=job?.k||swing?.k||a.slots[a.index]
  if(grip||a.manual&&!job||!k||k.includes(':'))return
  c.save()
  if(MaxxiaAetherstone.markerInfo(Number(k))){c.restore();return;}
  if(+k){
   const p=placementPoint(placementId(k))
   if(p){
    const {eye,yaw,pitch}=MaxxiaEngine.position(),ok=validPlace(p,placementId(k))&&MN.hasBlock(k,p)
    const pts=Array.from({length:8},(_,i)=>{
     const [x,y,z]=p.map((v,j)=>v+((i>>j)&1)-eye[j]),f=x*Math.cos(yaw)+z*Math.sin(yaw),d=f*Math.cos(pitch)+y*Math.sin(pitch)
     return d<=.05?null:[w/2+(-x*Math.sin(yaw)+z*Math.cos(yaw))*h*.866/d,h/2-(y*Math.cos(pitch)-f*Math.sin(pitch))*h*.866/d]
    })
    c.strokeStyle=ok?'#a0f6c8':'#ff5849';c.fillStyle=ok?'#76ffad2c':'#ed392940'
    for(const face of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]]){
     if(face.some(i=>!pts[i]))continue
     c.beginPath();face.forEach((i,j)=>j?c.lineTo(...pts[i]):c.moveTo(...pts[i]));c.closePath();c.fill();c.stroke()
    }
   }
  }
  if(geometryOnly){c.restore();return;}
  c.scale(w/320,h/180)
  if(job){
   c.strokeStyle='#291c12';c.lineWidth=1.25
   for(let i=0;i<job.t/job.time*12;i++){c.beginPath();c.moveTo(160,90);c.lineTo(160+7*Math.sin(i*2),90+8*Math.cos(i*2));c.lineTo(160+15*Math.sin(i*2+.4),90+15*Math.cos(i*2+.4));c.stroke()}
  }
  fx=fx.filter(([x,y,t,color])=>{const d=(performance.now()-t)/450;c.fillStyle=color;c.fillRect(160+x*110*d,90+y*75*d+70*d*d,3,3);return d<1})
  const off=job?.right||swing?.right;c.translate(off?49:271,186);if(off)c.scale(-1,1)
  const progress=swing?Math.min(1,Math.max(0,(performance.now()-swing.started)/(swing.end-swing.started))):0;
  c.rotate(job?-.18-.95*Math.sin(job.t*9)**2:swing?-.25-1.12*Math.sin(progress*Math.PI)+.45*Math.sin(progress*2*Math.PI):-.25)
  if(globalThis.MaxxiaMining?.paintHeld(c,k,+k?placementId(k):NaN,job?job.t/job.time:progress)){c.restore();return}
  if(symbols[k]){
   c.fillStyle='#4b2f1b';c.fillRect(-7,-69,12,80);c.fillStyle='#aa743d';c.fillRect(-5,-69,5,80)
   c.translate(-32,-100);c.scale(3,3);c.rotate(.38);c.fillStyle='#b9c6c7'
   if(typeof Path2D!=='undefined')c.fill(new Path2D(symbols[k]))
  }else{
   c.fillStyle=+k?paint(k):'#859398';c.fillRect(-24,-56,44,44);c.fillStyle='#0004';c.fillRect(6,-56,14,44)
   c.fillStyle=+k?'#fff4':k==='water'?'#358ad4':k==='lava'?'#fc672a':k==='oil'?'#40404a':k==='acid'?'#a5ec4b':k==='slime'?'#6fae51':'#262732';c.fillRect(-24,-56,44,12)
  }
  c.restore()
 }
 function free(){
  const a=s?.mx
  return !!a&&!s.ready&&!s.flags.magicReady&&(a.manual||!a.slots[a.index]&&!a.slots[9])
 }
 function manual(){cancel();MS.stop('main');state().manual=true;job=null}
 function overlay(){drawBar();preview()}
 for(let i=0;i<9;i++)hotkeys['Digit'+(i+1)]=()=>select(i)
 hotkeys.KeyX=()=>press(false,'keyboard')
 view.addEventListener('wheel',e=>{if(!grip&&MC02.active()&&e.deltaY){e.preventDefault();select(state().index+Math.sign(e.deltaY))}},{passive:false})
 window.addEventListener('blur',cancel)
 document.addEventListener('maxxia-modechange',()=>{if(page!=='play')cancel();drawBar()})
 return {torchHands,torchLight,paintTorches,icon,rotateShape,placementId,stockNames:()=>Object.fromEntries(Object.entries(names).filter(([id])=>+id>0).concat([...Object.keys(tools),...liquidKeys].map(k=>[k,title(k)]),[['water','Water bucket'],['lava','Lava bucket']])),free,fluid,level,facing,title:id=>id===66050?'Burning oil':fluid(id)?fluidNames[fluid(id)]:names[id]||"Protected material",bays,origin,label,transient:()=>!!change,state,validate,write,step,wake,edited,lights,bind,supply,assign,select,press,release,tick,manual,overlay,paintView,station,reset,bay,caption:()=>bays[bay()]||'Central walk',timeFor,held:()=>!!job,miningPose:()=>job?{k:job.k,right:!!job.right,started:performance.now()-job.t*1000,duration:350,intent:{kind:'chop'},mining:true}:null,toolAttack:()=>toolSwing?{k:toolSwing.k,right:!!toolSwing.right,started:toolSwing.started,impact:toolSwing.impact,end:toolSwing.end,done:toolSwing.done}:null}
})();
