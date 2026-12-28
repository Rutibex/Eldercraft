// MS05. A spell builds a bounded change set. MX owns persistence, gravity and flow.
const Matter=(()=>{
 const materials={Stone:6820,Timber:13,Planks:14,Brick:10,Glass:20,Ice:22,Sand:3,Gravel:4,Clay:5,Dirt:2,Granite:6,Limestone:7,Sandstone:8,Obsidian:6822}
 const stable=Object.keys(materials).filter(k=>!['Sand','Gravel'].includes(k))
 const rock=[6,7,8,9,10,11,15,16,19,24,6820,6821,6822,...MaxxiaDepths.UG_ORES.map(r=>r.id)],wood=[13,14,17,18],soil=[1,2,3,4,5,6824]
 const specs={}
 function add(k,name,tip,form='patch',size=1,material='',modes='single ritual',price=2){
  specs['MX.'+k]={k,name,tip,form,size,material,modes:modes.split(' '),price}
 }
 const stream='single ritual continuous'
 add('quarry','Quarry Lance','Cut a straight bore through stone. Stops at another material.','bore',3,'',stream)
 add('fell','Woodsplitter','Remove connected timber, planks, shingles or thatch.','patch',4,'',stream)
 add('sift','Earth Scoop','Excavate loose soil, gravel, sand or clay.','patch',5,'',stream)
 add('compact','Rammer','Compress sand to sandstone, gravel to cobble and soft earth to brick.','patch',4)
 add('liquefy','Molten Heart','Melt rock into lava sources. Obsidian resists.','patch',1,'','single ritual',8)
 add('sculpt','Shape Matter','Change a connected patch of the same solid into the chosen material.','patch',3,'Clay')
 add('raise-wall','Battlement','Raise a rectangular wall against the aimed face.','wall',3,'Stone')
 add('bridge','Causeway','Extend a horizontal deck away from you at the height of the targeted block.','bridge',5,'Planks')
 add('seal','Mason’s Seal','Place a single solid against the aimed face.','place',1,'Brick')
 add('stone-to-sand','Crumbling Vault','Turn stone to falling sand.','patch',4,'',stream)
 add('vitrify','Glassmaker','Fuse sand or sandstone into glass.','patch',4)
 add('mud','Mire','Turn soil into mud.','patch',4)
 add('create-water','Wellspring','Place a water source against a solid.','place',1)
 add('spring','Spring Line','Place a row of water sources across a surface.','row',3)
 add('create-lava','Heart of the Forge','Place a lava source. Stand clear of the flow.','place',1,'','single ritual',9)
 add('drain','Thirst','Remove connected liquid. Nearby sources can refill the space.','patch',6,'',stream)
 add('freeze','Winter Crossing','Freeze connected water into solid ice.','patch',8,'',stream)
 add('thaw','Snowmelt','Turn ice into water sources.','patch',4)
 add('boil','Flash Steam','Evaporate water and scald nearby actors.','patch',4,'',stream,4)
 add('quench','Basalt Bloom','Cool lava into obsidian or cobblestone.','patch',6)
 add('gust','Gale Hammer','Push a loose object. Hold Shift to pull it.','force',5,'',stream)
 add('anchor','Still Point','Stop a loose object’s momentum or bind sand and gravel into rock.','patch',3)
 add('survey','Stone Reader','Identify a voxel, its coordinates, liquid level or mining hardness.','inspect')
 add('mend-structure','Mortar Song','Repair a cracked structure using the masonry system.','object')
 add('phase-passage','Hollow Way','Temporarily open a two-high tunnel. Occupants delay closure.','tunnel',3)
 add('conduit','Storm Circuit','Conduct shock through connected water to nearby creatures and residents.','patch',10,'',stream,4)
 add('suppress-flame','Rain Mantle','Douse fuel and cool nearby burning surfaces.','object')
 add('ignite','Kindling Touch','Set exposed dry fuel alight.','object')
 add('lift','Updraft','Launch a loose object upwards.','force',4)
 add('hurl','Kinetic Spear','Hurl a loose object in the direction of your aim.','force',7)
 add('pillar','Pillar of Earth','Build a column against a face, starting at its base.','column',4,'Granite')
 add('dig','Delver’s Path','Excavate a two-high tunnel through ordinary solid material.','tunnel',3)
 add('rain-sand','Dune Fall','Place falling sand in a line against the aimed face.','row',3)
 add('rain-gravel','Scree Fall','Place falling gravel in a line against the aimed face.','row',3)
 const spec=id=>specs[id]
 const options=d=>d.k==='sculpt'?Object.keys(materials):stable
 function fields(d){
  const f={range:['Reach · m',1,24]}
  if(['bore','tunnel','patch','row','wall','bridge','column','force'].includes(d.form))f.width=[({force:'Impulse',tunnel:'Depth',patch:'Block limit',row:'Span',wall:'Span',column:'Height',bridge:'Length',bore:'Depth'})[d.form],1,d.form==='patch'?24:d.form==='wall'?7:10]
  if(d.form==='wall'||d.form==='bridge')f.height=[d.form==='bridge'?'Deck width':'Height',1,d.form==='bridge'?4:6]
  if(d.k==='phase-passage')f.duration=['Open · s',2,90]
  return f
 }
 function defaults(d){return {width:d.size,height:d.form==='bridge'?2:3,range:12,parameter:d.material,duration:d.k==='phase-passage'?15:0}}
 function clean(d,r,mode){
  if(!d.modes.includes(mode))throw Error('Choose '+d.modes.join(' or ')+'.')
  const out={effect:r.effect,shape:'self',parameter:'',duration:0}
  if(d.material){
   if(!options(d).includes(r.parameter))throw Error('Choose a valid building material.')
   out.parameter=r.parameter
  }
  for(const [k,[label,lo,hi]] of Object.entries(fields(d))){
   if(!Number.isInteger(r[k])||r[k]<lo||r[k]>hi)throw Error('Check '+label)
   out[k]=r[k]
  }
  const volume=(out.width||1)*(out.height||1)*(d.form==='tunnel'?2:1)
  out.power=d.price+volume*(d.form==='patch'?.5:1)+(r.parameter==='Obsidian'?4:0)
  return out
 }
 function teach(stock,line,tips){
  for(const [key,d] of Object.entries(specs)){
   tips[key]=d.tip+' '+d.modes.join(' / ')+'.'
   stock.push({id:'academy.'+stock.length,name:d.name,mode:'single',rows:[line(key,1)],description:d.tip})
  }
 }
 function describe(d,r){return [d.name,r.parameter,...Object.entries(fields(d)).map(([key,[label]])=>label+' '+r[key])].filter(Boolean).join(' · ')}
 const plus=(p,v,n=1)=>p.map((a,i)=>a+v[i]*n),key=p=>p.join(','),up=[0,1,0]
 const around=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],up,[0,-1,0]]
 const centre=p=>p.map(v=>v+.5),read=p=>MaxxiaEngine.mxRead(p),fluid=v=>MX.fluid(v)
 const editable=v=>Number.isFinite(MX.timeFor(v,'pickaxe'))
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 const phaseKey='phase05'
 function validate(a){
  const list=a?.[phaseKey]??[]
  check(Array.isArray(list)&&list.length<=160,'Invalid temporary terrain')
  const seen=new Set()
  for(const q of list){
   check(Array.isArray(q)&&q.length===5&&q.every(Number.isSafeInteger)&&editable(q[3])&&q[4]>=0&&q.slice(0,3).every(n=>Math.abs(n)<1e6)&&!seen.has(key(q.slice(0,3))),'Invalid passage')
   seen.add(key(q.slice(0,3)))
  }
 }
 function occupants(p,r){
  return Pact.bodies(p[0],p[2],r+3)
 }
 function blocked(p,id,actors){
  return MaxxiaEngine.structureBlocked(p,fluid(id)?6820:id)||actors.some(b=>p[1]<b.y+b.height&&p[1]+1>b.y&&Math.abs(p[0]+.5-b.x)<.5+b.radius&&Math.abs(p[2]+.5-b.z)<.5+b.radius)
 }
 function close(a){
  const list=a[phaseKey]
  if(!list?.length||a.tick%5||!list.some(q=>q[4]<=a.tick))return
  const rows=[],keep=[],actors=occupants([s.x,0,s.y],50)
  for(const q of list){
   if(q[4]>a.tick||rows.length>=32){keep.push(q);continue}
   const p=q.slice(0,3)
   if(Math.hypot(s.x-p[0],s.y-p[2])>40){keep.push(q);continue}
   if(read(p))continue
   if(blocked(p,q[3],actors)){keep.push(q);continue}
   rows.push(q.slice(0,4))
  }
  if(!rows.length||MX.write(rows))a[phaseKey]=keep
 }
 function convert(k,v,material){
  const f=fluid(v)
  switch(k){
   case 'fell':if(wood.includes(v))return 0;break
   case 'sift':if(soil.includes(v))return 0;break
   case 'compact':if(soil.includes(v))return v===3?8:v===4?6821:10;break
   case 'liquefy':if(rock.includes(v)&&v!==6822)return 6810;break
   case 'sculpt':if(editable(v))return material;break
   case 'stone-to-sand':if(rock.includes(v))return 3;break
   case 'vitrify':if(v===3||v===8)return 20;break
   case 'mud':if(soil.includes(v)&&v!==6824)return 6824;break
   case 'drain':if(f)return 0;break
   case 'freeze':if(f===6800)return 22;break
   case 'thaw':if(v===22)return 6800;break
   case 'boil':if(f===6800)return 0;break
   case 'quench':if(f===6810)return v%10?6821:6822;break
   case 'anchor':if(v===3||v===4)return v===3?8:6821;break
   case 'conduit':if(f===6800)return v;break
  }
 }
 function plan(r,hit=null){
  const d=spec(r.def.id),k=d.k,e=MaxxiaEngine
  check(s.loc==='island'&&e.isVeyr()&&!e.structureBusy(),'Choose clear ground in a testing hall or on the island.')
  const build=['wall','column','row','place','bridge'].includes(d.form)
  const h=hit||e.aimSurface(build?'solid':'selectable',r.range)
  check(h,'No surface in reach.')
  const p=h.cell,at=h.position||(p&&centre(p)),rows=[],points=[]
  const job={d,h,at,r,rows,points}
  if(d.form==='object'||d.form==='force'||k==='anchor'&&h.objectId){
   if(!hit&&h.objectId&&!meObjects?.has(h.objectId))meIndex()
   const o=h.objectId&&meObjects.get(h.objectId)
   if(o)check(!titleOf(o)||titleOf(o).taken,'Private property is warded.')
   if(d.form==='force'||k==='anchor'){
    const b=o&&motionOf(o)
    check(b&&!o.rooted&&!grip,'Aim at a loose object.')
    const kg=(motionWorld.loads().get(b.id)?.totalKg??b.massKg)*Runes.mass(b.id)
    check(kg<=r.width*20,'Object exceeds '+r.width*20+' kg.')
    job.body=b;job.kg=kg
   }
   return job
  }
  check(h.kind==='voxel'&&p&&p.every(Number.isInteger),'Aim at a voxel face.')
  const initial=read(p),w=r.width,H=r.height,mat=materials[r.parameter]
  if(k==='survey'){
   job.message=MX.title(initial)+' · '+key(p)+' · '+(fluid(initial)?(MX.level(initial)?'flow '+MX.level(initial):'source'):editable(initial)?MX.timeFor(initial,'pickaxe')+' s with pickaxe':'protected')
   return job
  }
  const actors=occupants(p,26),forward=Math.abs(Math.cos(s.a))>=Math.abs(Math.sin(s.a))?[Math.sign(Math.cos(s.a)),0,0]:[0,0,Math.sign(Math.sin(s.a))]
  function put(q,v){
   if(v&&blocked(q,v,actors))return false
   rows.push([...q,v]);return true
  }
  if(build){
   const face=MX.facing(h);check(face,'Aim at a flat face.')
   const normal=face.map((n,i)=>n-p[i]),side=normal[1]?[-forward[2],0,forward[0]]:[-normal[2],0,normal[0]]
   const value=mat||({'create-water':6800,'create-lava':6810,spring:6800,'rain-sand':3,'rain-gravel':4})[k]
   const deck=d.form==='bridge',across=deck?H:d.form==='column'?1:w,high=d.form==='wall'?H:d.form==='column'||deck?w:1
   const start=deck?plus(p,forward):face
   for(let j=0;j<high;j++)for(let i=0;i<across;i++){
    const q=plus(plus(start,deck?forward:up,j),deck?[-forward[2],0,forward[0]]:side,i-Math.floor((across-1)/2))
    const old=read(q)
    check((!old||fluid(old)&&!fluid(value))&&put(q,value),'Construction obstructed. Clear the full footprint.')
   }
  }else if(d.form==='tunnel'||d.form==='bore'){
   const face=MX.facing(h);check(face,'Aim at a flat face.')
   const axis=d.form==='bore'?p.map((v,i)=>v-face[i]):forward
   const start=d.form==='tunnel'&&p[1]===Math.floor(s.feet)+1?plus(p,up,-1):p
   for(let i=0;i<w;i++){
    const slice=[plus(start,axis,i)]
    if(d.form==='tunnel')slice.push(plus(slice[0],up))
    if(slice.some(q=>read(q)&&(!editable(read(q))||k==='quarry'&&!rock.includes(read(q)))))break
    for(const q of slice)if(read(q))put(q,0)
   }
   if(k==='phase-passage')check((MX.state()[phaseKey]?.length||0)+rows.length<=160,'Too many open passages.')
  }else{
   const todo=[p],seen=new Set([key(p)])
   for(let i=0;i<todo.length&&points.length<w;i++){
    const q=todo[i],v=read(q),out=convert(k,v,mat)
    if(out===undefined||k==='sculpt'&&v!==initial||k==='drain'&&fluid(v)!==fluid(initial))continue
    if(out!==v&&!put(q,out))continue
    points.push(q)
    for(const dir of around){
     const next=plus(q,dir),id=key(next)
     if(!seen.has(id)){seen.add(id);todo.push(next)}
    }
   }
  }
  check(rows.length||k==='conduit'&&points.length,'No compatible material. '+d.tip)
  return job
 }
 function commit(job,engine,hand){
  const {d,h,r,at,rows,points,body,kg}=job,k=d.k,a=MX.state()
  let msg=job.message
  if(body){
   const dir=MaxxiaEngine.position().eye.map((x,i)=>at[i]-x),len=Math.hypot(...dir)||1
   const force=r.width*(k==='hurl'?2:1.15)/Math.max(1,kg/30)
   const pull=keys.has('ShiftLeft')||keys.has('ShiftRight')
   motionWorld.kick(body.key,k==='anchor'?[0,0,0]:k==='lift'?[0,force,0]:dir.map(n=>n/len*force*(pull?-1:1)))
   msg=d.name+' · '+massLabel(kg)
  }else if(d.form==='object'){
   if(k==='mend-structure')msg=arcApply(Craft.field['field.repair'],h,false)
   else{
    const t=h.objectId||h.cell?fireTarget(h.objectId||MaxxiaFire.key(h.cell)):null
    if(k==='ignite'){if(h.cell&&MX.fluid(read(h.cell))===66010){check(MX.write([[...h.cell,66050]]),'Oil source busy.');msg='Ignited oil'}else{check(t,'Aim at exposed fuel.');fireWorld.light(t);msg='Ignited '+t.material}}
    else msg='Doused '+waterBurst(at,t)+' targets'
   }
  }else if(rows.length){
   const restore=k==='phase-passage'?rows.map(([x,y,z])=>[x,y,z,read([x,y,z]),a.tick+r.duration*20]):[]
   check(MX.write(rows),'Terrain busy. Try again.')
   if(restore.length)(a[phaseKey]??=[]).push(...restore)
   msg=d.name+' · '+rows.length+' blocks'
  }
  if(k==='conduit'||k==='boil'){
   const electric=k==='conduit'
   const sp=MagicCore.compile({id:'matter.'+k,rows:[{effect:electric?'III.015':'III.014',shape:'touch',power:electric?6:4}]})
   let n=0
   for(const b of occupants(h.cell,28)){
    const t=Pact.target(b)
    if(t.team!=='enemy'||!points.some(p=>Math.hypot(b.x-p[0]-.5,b.y-p[1]-.5,b.z-p[2]-.5)<(electric?1.5:2.5)&&MC03.clear(centre(p),t.pos)))continue
    engine.pulse(sp,{caster:{id:'player',team:'party'},source:'player',impact:{index:0,target:t}})
    Stage03.contact(sp.rows[0],{caster:{id:'player'}},t);n++
   }
   msg=d.name+' · '+points.length+' water cells · '+n+' struck'
  }
  Stage03.terrain(r,at,hand,rows)
  note(msg)
 }
 function prepare(sp,ctx){
  const r=sp.rows.find(x=>spec(x.def.id))
  if(!r)return true
  try{ctx.matter=plan(r);return true}catch(err){note(err.message);return false}
 }
 function run(sp,ctx,engine,dt){
  const r=sp.rows.find(x=>spec(x.def.id))
  if(!r)return
  if(sp.channel){
   const meter=ctx.meter
   meter.elapsed+=dt
   if(meter.elapsed<.4-1e-8)return
   meter.elapsed-=.4
  }
  try{commit(ctx.matter||plan(r),engine,ctx.hand)}catch(err){note(err.message)}
 }
 let last=0,ghost=null
 function preview(c,w,h){
  if(!s||s.loc!=='island'||!c.measureText||grip)return
  const selected=k=>{const item=EN.current(k);if(item)return item.sp?.rows.find(r=>spec(r.def.id));const n=Stage03.selected(k);return n&&MS.lookup(n)?.rows.find(x=>spec(x.def.id))}
  const r=selected('main')||selected('off')
  if(!r)return
  const now=performance.now()
  if(now>=last||ghost?.r!==r){
   last=now+125
   try{ghost=plan(r)}catch(err){ghost={r,error:err.message}}
  }
  const f=ghost
  c.save();c.textAlign='center';c.font='bold 13px Georgia'
  const label=(f.error||f.message||f.d.name+(f.rows.length?' · '+f.rows.length+' blocks':'')).slice(0,80)
  const y=h*.619,L=c.measureText(label).width+16
  c.fillStyle='#0c0d13dc';c.fillRect((w-L)/2,y-15,L,22)
  c.fillStyle=f.error?'#ffb18f':'#f5daa1';c.fillText(label,w/2,y)
  if(f.rows){
   const cam={x:s.x,y:cameraY(),z:s.y,a:s.a,pitch}
   for(const row of f.rows){
    const v=MC10.project(centre(row.slice(0,3)),cam,w,h);if(!v)continue
    c.strokeStyle=row[3]?'#94fce0c0':'#ffab68ca'
    const size=Math.max(3,Math.min(24,h*.15/v[2]))
    c.strokeRect(v[0]-size/2,v[1]-size/2,size,size)
   }
  }
  c.restore()
 }
 return {editable,blocked,occupants,teach,spec,options,fields,defaults,clean,describe,validate,close,plan,prepare,run,preview,convert}
})();
