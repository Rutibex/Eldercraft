// EN04. A quiver is one reservoir. Only its physical arrow is spent on a miss.
const Implements=(()=>{
 uiArt.en04_scroll='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" shape-rendering="crispEdges"><g transform="rotate(24 16 16)"><path fill="#6c432a" d="M6 2h20v6h-2v16h2v6H6v-6h2V8H6Z"/><path fill="#efd399" d="M9 6h13v20H9Z"/><path stroke="#ffa742" stroke-width="3" d="M7 5h18M7 27h18"/><path stroke="#8d542b" d="M11 10h9m-9 3h8m-8 3h7m-7 3h9"/><path fill="#9a252d" d="M17 17h6v6h-6Z"/><path fill="#ffd861" d="M19 18h2v3h-2Z"/></g></svg>')
 const scroll='MX-EN04-scroll',arrow='MX-I131'
 const isScroll=x=>x?.templateId===scroll||CAT.templates[x?.templateId]?.family==='scroll'
 const paper=uid=>isScroll(s.inventoryState.instances[uid])
 const eligible=x=>x.virtual||!!mi18Def(CAT,x)?.capacity||x.templateId===arrow||x.quantity===1&&CAT.templates[x.templateId].stackPolicy==='individual'&&['weapon','armor','clothing','accessory','wand','scroll'].includes(CAT.templates[x.templateId].family)
 const strikes=x=>x.virtual?!x.uid.startsWith('pail.'):x.templateId===arrow||CAT.templates[x.templateId].family==='weapon'
 const space=x=>x.virtual?100:mi18Def(CAT,x)?.capacity?55:isScroll(x)?90:x.templateId===arrow?35:mi06Wand(x)?70:/staff/i.test(CAT.templates[x.templateId].displayName)?75:mi05Stats(CAT,x).enchantCapacity
 function rule(x,p,count){
  if(isScroll(x)&&(count!==1||p.trigger!=='use'||EN.spell(p).mode!=='single'))return 'Scrolls hold one single-cast activation.'
  if(x.templateId===arrow&&p.trigger!=='strike')return 'Choose strike for ammunition.'
  if(mi06Wand(x)&&p.trigger!=='use'&&p.trigger!=='wear')return 'Wands accept activation and constant effects.'
  return ''
 }
 function locked(c){
  const b=s?.en01?.bindings.find(t=>t.base===arrow&&(t.uid===c.uid||t.uid===c.target))
  if(!b)return false
  return ['split','merge'].includes(c.type)||['drop','move','sell','buy'].includes(c.type)&&(c.quantity??1)!==s.inventoryState.instances[b.uid]?.quantity
 }
 function forget(uid){
  s.en01.bindings=s.en01.bindings.filter(b=>b.uid!==uid)
  if(s.mx)s.mx.slots=s.mx.slots.map(k=>k==='i:'+uid||k?.startsWith('e:'+uid+'#')?null:k)
 }
 function consume(uid){
  const st=s.inventoryState,bag=st.inventories.bag
  if(!paper(uid)||!bag.instanceIds.includes(uid))throw Error('Missing scroll')
  bag.instanceIds=bag.instanceIds.filter(k=>k!==uid);delete st.instances[uid]
  bag.revision++;st.revision++;forget(uid)
 }
 function nock(uid){
  const b=s.en01.bindings.find(t=>t.uid===uid&&t.base===arrow)
  if(!s.inventoryState.instances[uid])forget(uid)
  return b&&!b.sealed?b:null
 }
 function impact(p,id){
  const b=p.runes
  p.runes=null
  if(!b)return
  const body=Pact.bodies(s.x,s.y,46).find(t=>t.id===id)
  const target=body?Pact.target(body):Pact.resolve(id)
  for(const prop of b.properties){
   const sp=EN.spell(prop),cost=Soul.cost(prop.cost)
   if((!target&&sp.rows.some(r=>r.shape!=='self'))||!EN.test(prop.when,{target},b)||b.charge<cost)continue
   b.charge-=cost;Soul.practice(1);MS.enchantPulse(sp,target,b.uid)
  }
 }
 function buy(){
  if(s.gold<3)throw Error('Parchment costs 3 gold.')
  const st=MI.clone(s.inventoryState)
  MaxxiaItemCore.issue(CAT,st,'bag',scroll,{owner:'player'})
  st.gold-=3;st.revision++;st.inventories.bag.revision++
  MI.validate(CAT,st);s.inventoryState=st
 }
 function kit(){
  if(s.flags.implements04)return
  const old=s.inventoryState,st=MI.clone(old),len=s.en01.bindings.length
  const give=(id,quantity=1)=>MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player',identified:true,quantity})
  const use=(name,effect,power,shape='self',mode='single',cost=5)=>({name,id:'invoke',trigger:'use',mode,cost,rows:[{effect,power,shape,range:shape==='self'?0:16,width:.55}]})
  const wear=(mod,value)=>({id:'grace',trigger:'wear',mod,value})
  const strike=(name,effect)=>({...use(name,effect,8,'touch','single',2),trigger:'strike',id:'edge'})
  function add(id,title,properties,qty=1){
   const uid=give(id,qty),b=EN.bind(uid,id===scroll?1:160,properties)
   b.title=title
  }
  try{
   s.inventoryState=st
   add('MX-D-sword','Hearthsteel',[strike('Kindle','III.014'),use('Cinder Lance','III.014',15,'projectile')])
   add('MX-D-ironcuirass','Iron Vigil',[wear('protection',8),{...use('Second Wind','III.077',4),trigger:'hurt'}])
   add('MX-I163','Roadweave',[wear('Speed',6),use('Refresh','III.077',25)])
   add('MX-D-silverring','North Star',[wear('Luck',4),use('Restore','III.075',12)])
   add('MX-D-staff','Rimewood',[use('Winter Spear','III.016',14,'projectile','charged',7)])
   add('MX-I140','Storm Needle',[use('Arc','III.015',12,'beam','continuous',6)])
   add('MX-I129','Hailstring',[strike('Rime','III.016')])
   add(arrow,'Thunderheads',[strike('Forked Spark','III.015')],16)
   add(scroll,'Sunrise',[use('Heal','III.075',30,'self','single',1)])
   add(scroll,'Firebrand',[use('Firebolt','III.014',24,'projectile','single',1)])
   give(scroll);give(arrow,12);give('MX-I140')
   st.revision++;st.inventories.bag.revision++;MI.validate(CAT,st);EN.validate(s)
   s.flags.implements04=true
  }catch(e){s.inventoryState=old;s.en01.bindings.length=len;throw e}
 }
 let now=0,owner,casts={}
 function tick(dt){if(owner!==s){owner=s;casts={};now=0}now+=dt}
 function cast(hand,a){tick(0);casts[hand]={a,start:now}}
 const icons=new Map()
 function render(c,w,h,hand){
  if(hand==='off'&&offhandReserved())return;
  if(!s?.mx||grip||owner&&owner!==s)return
  const last=casts[hand],age=last?now-last.start:10
  const current=EN.current(hand)
  const ash=!current&&!s.mx.manual&&age<.48&&last?.a.x?.templateId===scroll
  const a=current||(ash?last.a:null)
  if(!a?.x)return
  const side=hand==='off'?-1:1,unit=h/216,t=now+(side<0?1.76:0)
  const def=CAT.templates[a.x.templateId],staff=/staff/i.test(def.displayName),wand=def.family==='wand',page=def.id===scroll
  const small=settings.reducedFX||MC16.prefs.steady
  const pose=last?.a.key===a.key?Stage03.pose(hand):null
  const pulse=last?.a.key===a.key?Math.max(0,1-age/.38):0
  const force=pose?.active?pose.charge:Math.sin(pulse*Math.PI)
  const p=a.sp?Stage03.tint(a.sp.rows[0]):Stage03.palettes.life
  const bob=small?0:Math.sin(t*2.8)*1.6,fade=ash?Math.max(0,1-age/.48):1
  const power=small?0:force
  c.save();c.imageSmoothingEnabled=false
  c.translate(w*.5+side*(w*.30-34*unit),h*.665+unit*bob)
  c.scale(unit*side,unit);c.rotate(-.10*power)
  function box(color,x,y,b,d){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),b,d)}
  const ink='#211923',gold='#c9903f',shine='#ffe497'
  const metal=!!slotUID(hand==='main'?'hands':'handLeft')
  function gripArt(y){
   box(ink,7,y+3,23,75);box('#48344a',10,y+6,17,74)
   box(gold,8,y+10,21,4);box(shine,10,y+10,12,1)
   box(ink,1,y-7,19,19)
   for(let i=0;i<4;i++){
    box(metal?'#586077':'#8a4f37',2,y-6+i*4,15-i,3)
    box(metal?'#c6d2da':'#e3a374',3,y-6+i*4,10-i,2)
   }
   box(ink,13,y-10,7,14);box(metal?'#c6d2da':'#e3a374',14,y-9,5,10)
  }
  if(staff||wand){
   c.rotate(-.27+.07*power)
   const thick=staff?8:5,len=staff?105:58
   box(ink,-thick/2,0,thick,len);box(staff?'#8c5232':'#4c4c73',-thick/2+1,0,thick-2,len-2)
   box(staff?'#efb971':'#a2b6e7',-thick/2+1,4,1,len-7)
   for(const y of [7,11,31,52]){box(gold,-thick/2-1,y,thick+2,3);box(shine,-thick/2,y,thick,1)}
   const r=staff?7:4
   for(let j=-r;j<=r;j++){
    const l=Math.round((r-Math.abs(j))*.72)
    box(ink,-l-2,j,2*l+5,1);box(p[0],-l,j,2*l+1,1);box(p[1],-l,j,l+1,1)
   }
   if(staff)for(const sign of [-1,1])for(let j=0;j<8;j++)box(j%2?gold:shine,sign*(4+Math.min(j,4))-1,7-2*j,3,3)
   c.save();c.translate(-7,0);gripArt(40-power*3);c.restore()
  }else if(page){
   gripArt(46);c.globalAlpha=fade
   box(ink,-19,0,38,43);box('#d9b574',-17,1,34,40);box('#f8dea2',-15,3,29,35)
   for(const y of [0,38]){box(ink,-23,y,46,6);box(gold,-21,y+1,42,4);box(shine,-19,y+1,36,2)}
   for(let i=0;i<5;i++)for(let j=0;j<6;j++)box(i===2?p[0]:'#754131',-12+j*4,9+i*5,2,1+(i*j+2)%4)
   c.globalAlpha=1
  }else{
   const ring=def.slots.includes('ring1'),size=ring?26:49
   gripArt(size-2)
   const art=uiArt[materialIcon(a.x)]||uiArt.other
   if(!icons.has(art)){const img=document.createElement('img');img.src=art;icons.set(art,img)}
   const img=icons.get(art)
   if(img.complete&&img.naturalWidth)c.drawImage(img,-size/2,0,size,size)
  }
  if(a.charge>0){
   for(let i=0;i<3;i++){
    const r=2+(2-i)*(3+force*4)
    c.globalAlpha=[.15,.35,1][i]
    for(let y=-Math.floor(r);y<=r;y+=2){
     const span=Math.round(Math.sqrt(Math.max(0,r*r-y*y)))
     box(p[i],-span,y,span*2,2)
    }
   }
   c.globalAlpha=1
   if(!small)for(let i=0;i<7;i++){
    const r=6+force*10+i%3*2,z=i*2.4+t*3*side
    box(p[i%3],Math.cos(z)*r,Math.sin(z)*r-(ash?age*40:0),2,2)
   }
  }
  c.restore()
 }
 function paint(c,w,h){for(const hand of ['main','off'])render(c,w,h,hand)}
 return {paper,eligible,strikes,space,rule,locked,consume,nock,impact,buy,kit,tick,cast,paint}
})()
