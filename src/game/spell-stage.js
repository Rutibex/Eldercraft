// Transient player spell presentation. Physics stays in RPG metres until GPU upload.
const Stage03=(()=>{
 const palettes={
  fire:['#ff5626','#ffba36','#fff8cb','kindle'],
  frost:['#20acfa','#75faff','#f1ffff','crystal'],
  storm:['#764cff','#a3c8ff','#ffffff','spark03'],
  life:['#18ba86','#94ffae','#fffee1','mend'],
  sun:['#ed932c','#ffdb72','#fffad9','weave'],
  void:['#ca39b6','#fb95ea','#fff2fc','weave'],
  venom:['#77aa17','#dfef38','#fcffcc','kindle']
 }
 const tint=r=>palettes[(/^(MX\.(create-lava|ignite|boil|liquefy))$/.test(r.def.id)?'fire':/^MX\.(create-water|spring|freeze|thaw|quench|suppress-flame)$/.test(r.def.id)?'frost':r.def.id==='MX.conduit'?'storm':null)||({'III.014':'fire','III.015':'storm','III.016':'frost','III.027':'venom','III.086':'void','field.heat':'fire','field.cold':'frost','field.rain':'frost'})[r.def.id]||({Restoration:'life',Alteration:'sun',Illusion:'void',Mysticism:'storm',Conjuration:'void'})[r.def.school]||'sun']
 const add=(p,d,n)=>p.map((v,i)=>v+d[i]*n),eye=()=>[s.x,cameraY(),s.y]
 const shots=[],effects=[],poses={},sounds={}
 let clock=0,owner,loc,last,layer
 function reset(){
  owner=s;loc=s?.loc;last=null;clock=0;shots.length=effects.length=0
  for(const k of ['main','off','linked','lower0','lower1']){delete poses[k];delete sounds[k]}
 }
 function selected(k){
  if(k==='off'&&offhandReserved())return null;
  const a=s?.mx
  if(!a||grip||mi20ActiveKind()||a.manual&&!s.ready&&!s.flags.magicReady)return
  if(k==='main'&&a.manual)return s.flags.magicReady?s.spell:null
  const id=a.slots[k==='off'?9:a.index]
  return id?.startsWith('s:')?id.slice(2):null
 }
 function sound(k,p,volume){
  if((sounds[k]??-1)>clock)return
  sounds[k]=clock+.31;MC11.sound(p[3],null,volume)
 }
 function start(k,sp){
  const p=tint(sp.rows[0])
  if(sp.mode!=='single')poses[k]={p,time:clock,active:true,charge:.1}
  sound(k,p,.47)
 }
 function fizzle(k){poses[k]={p:palettes.void,time:clock,fail:true};MC11.sound('spent03')}
 function fx(kind,p,pos,life,more={}){
  if(effects.length>=96)effects.shift()
  effects.push({kind,p,pos,time:clock,life,...more})
 }
 function contact(r,ctx,t){
  if(t.id===ctx.caster.id||!t.pos)return
  const p=tint(r)
  if(r.shape==='chain'){
   fx('arc',p,t.pos,.26,{from:ctx.previous,hand:ctx.hand})
   ctx.previous=t.pos
  }
  fx('hit',p,t.pos,.21)
 }
 function emit(sp,r,index,ctx,power,dt){
  if(r.shape==="chain")ctx.previous=null
  const p=tint(r),o=ctx.caster.pos,d=ctx.dir,hand=ctx.hand
  if(!index){
   poses[hand]={time:clock,p,push:true}
   sound(hand,p,sp.channel?.32:.61)
  }
  if(r.shape==='projectile'){
   shots.push({sp,index,power,dt,hand,p,pos:o,origin:o,d,left:r.range,speed:p===palettes.storm?24:15,caster:ctx.caster})
   return true
  }
  if(['beam','line','cone','touch'].includes(r.shape)){
   const cone=r.shape==='cone',rays=cone?(settings.reducedFX?5:15):1
   const side=[-d[2],0,d[0]],m=Math.hypot(...side)||1
   const u=side.map(x=>x/m),v=[-u[2]*d[1],m,u[0]*d[1]]
   for(let i=0;i<rays;i++){
    const a=Math.sqrt(i/rays)*r.angle*Math.PI/360,b=i*2.39996+clock*2
    const ray=cone?d.map((n,j)=>n*Math.cos(a)+(u[j]*Math.cos(b)+v[j]*Math.sin(b))*Math.sin(a)):d
    const len=MC03.wall(o,ray,r.range)??r.range
    fx(cone?'fan':'ray',p,add(o,ray,len),sp.channel?.115:.23,{hand,i,width:r.width,worldFrom:o.slice()})
   }
  }else if(r.shape!=='self'&&r.shape!=='chain')fx('ring',p,o,.46,{radius:r.radius})
  return false
 }
 function tick(dt,eng){
  if(owner!==s||loc!==s.loc||last&&Math.hypot(last[0]-s.x,last[1]-s.y)>10)reset()
  last=[s.x,s.y];clock+=dt
  for(let i=effects.length-1;i>=0;i--)if(clock-effects[i].time>=effects[i].life)effects.splice(i,1)
  for(const k of Object.keys(poses)){
   const h=eng.hands.get(k),a=poses[k]
   if(h){
    a.active=true;a.time=clock;a.charge=h.sp.channel?.8:Math.min(1,h.time/h.sp.wind);a.push=h.sp.channel
    if(!h.sp.channel&&h.sp.mode!=='reactive')sound(k,a.p,.24)
   }else if(a.active){a.active=false;a.time=clock}
   else if(clock-a.time>.4)delete poses[k]
  }
  for(let i=shots.length-1;i>=0;i--){
   const q=shots[i],r=q.sp.rows[q.index],len=Math.min(q.left,dt*q.speed)
   const bodies=(typeof Pact==='undefined'?MC03:Pact).bodies(q.pos[0],q.pos[2],len+r.width+3).filter(b=>typeof Pact==='undefined'||Pact.permits(r,b)&&(r.filter==='all'||Pact.target(b).team==='enemy'))
    .map(b=>({...b,radius:b.radius+r.width*.5,y:b.y-r.width*.5,height:b.height+r.width}))
   const actorHit=MC03.segment(q.pos,q.d,len,bodies,MC03.wall),vehicleHit=r.def.op==='damage'&&Capsule.ray(q.pos,q.d,len),hit=vehicleHit&&(!actorHit||vehicleHit.distance<=actorHit.distance+.015)?{...vehicleHit,kind:'actor'}:actorHit
   q.pos=add(q.pos,q.d,hit?.distance??len);q.left-=len
   if(!hit&&q.left>1e-6)continue
   shots.splice(i,1)
   if(hit?.kind==='actor'&&['enemy','all'].includes(r.filter)){
    const target={id:hit.id,group:hit.group,team:'enemy',pos:q.pos,resist:hit.id==='practice.0'?{fire:50}:undefined}
    eng.pulse(q.sp,{caster:q.caster,hand:q.hand,source:'player',impact:{index:q.index,target}},q.power,q.dt)
   }
   fx('hit',q.p,q.pos,.38)
   if(hit)MC11.sound('collapse03',q.pos,.68)
  }
 }
 function lights(local=false){
  if(!s||owner!==s||loc!==s.loc)return []
  const result=[]
  function lamp(pos,p,strength){
   const [x,y,z]=local?pos:voxelPoint(s.loc,...pos),n=parseInt(p[0].slice(1),16)
   result.push([x,local?y:y-.42,z,strength,(n>>16)/255,((n>>8)&255)/255,(n&255)/255])
  }
  for(const [k,a] of Object.entries(poses)){
   const offset=k==='linked'?0:k==='off'?-.45:.45
   lamp([s.x+.55*Math.cos(s.a)-offset*Math.sin(s.a),cameraY()-.28,s.y+.55*Math.sin(s.a)+offset*Math.cos(s.a)],a.p,(a.active?1:Math.max(0,1-(clock-a.time)/.4))*3.4)
  }
  for(let i=shots.length-1;i>=0&&result.length<3;i--)lamp(shots[i].pos,shots[i].p,4)
  for(let i=effects.length-1;i>=0&&result.length<3;i--){
   const q=effects[i]
   if(!q.i)lamp(q.pos,q.p,5*(1-(clock-q.time)/q.life))
  }
  return result.slice(0,3)
 }
 function halo(c,x,y,r,p){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,p[1]+'aa');g.addColorStop(.42,p[0]+'58');g.addColorStop(1,p[0]+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 function stroke(c,a,b,w,color){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()
 }
 function world(c,w,h){
  if(!c.createRadialGradient||!s||owner!==s||loc!==s.loc||(!effects.length&&!shots.length))return
  const cam=presentationCamera(),project=p=>MC10.project(p,cam,w,h)
  const small=settings.reducedFX,unit=h/216
  c.save();c.globalCompositeOperation='lighter'
  for(const q of effects){
   const b=project(q.pos),p=q.p,t=(clock-q.time)/q.life
   c.globalAlpha=(1-t*t)*(small?.62:.92)
   if(q.kind==='ring'){
    c.strokeStyle=p[1];c.lineWidth=unit;c.beginPath();if(cam.third){const radius=(q.radius??2)*t;let open=false;for(let j=0;j<=32;j++){const a=j*Math.PI/16,x=project([q.pos[0]+radius*Math.cos(a),q.pos[1]-.8,q.pos[2]+radius*Math.sin(a)]);if(!x){open=false;continue}if(open)c.lineTo(x[0],x[1]);else{c.moveTo(x[0],x[1]);open=true}}}else c.ellipse(w/2,h*.83,h*t,h*.31*t,0,0,7);c.stroke();continue
   }
   if(!b)continue
   const size=Math.min(14*unit,h*.062/b[2])
   if(q.kind==='hit'){
    halo(c,...b.slice(0,2),size*3,p)
    for(let j=0;j<(small?4:13);j++){
     const a=j*2.4,r=size*(1+j%4)*t,x=Math.cos(a)*r,y=Math.sin(a)*r
     stroke(c,[b[0]+x*.75,b[1]+y*.75],[b[0]+x,b[1]+y],unit,p[j%3])
    }
    continue
   }
   const side=q.hand==='off'?-1:1
   const a=q.from?project(q.from):cam.third&&q.worldFrom?project(q.worldFrom):[q.hand==='linked'?w*.5:w*(.5+side*.30)-side*34*unit,h*.665]
   if(!a)continue
   const fan=q.kind==='fan',jitter=p===palettes.storm&&!small?1.8:.12
   let prev=a
   for(let i=1;i<=14;i++){
    const f=i/14,amp=unit*jitter*Math.sin(Math.PI*f)
    const next=[a[0]+(b[0]-a[0])*f+amp*Math.sin(i*27+clock*64),a[1]+(b[1]-a[1])*f+amp*Math.cos(i*17+clock*58)]
    if(fan){
     const k=(f-clock*1.65+q.i*.13+Math.ceil(clock*1.65))%1
     const flare=unit*(2+7*f)*(1-k*.48)
     next[1]-=unit*f*(3+Math.sin(16*clock+q.i+i)*3)
     if(!small)stroke(c,prev,next,flare*2.6,p[0]+'16')
     if(k<.63){
      stroke(c,prev,next,flare,p[0]+'46')
      c.fillStyle=p[k<.22?1:0]+'6a'
      c.fillRect(next[0]-flare*.5,next[1]-flare*.5,flare,flare)
     }
    }else{
     const width=unit*Math.min(3,.68+(q.width||.5))
     stroke(c,prev,next,width*5,p[0]+'50');stroke(c,prev,next,width*2,p[0]);stroke(c,prev,next,width,p[2])
    }
    prev=next
   }
   if(!fan)halo(c,b[0],b[1],size*2,p)
  }
  for(const q of shots){
   const flight=Math.hypot(...q.pos.map((n,i)=>n-q.origin[i]))
   const muzzle=q.hand==='linked'?0:q.hand==='off'?-1:1
   function trailPoint(pos,dist){
    const a=project(pos)
    if(a){
     const blend=Math.max(0,1-dist/3)**2
     a[0]+=muzzle*w*.207*blend;a[1]+=h*.17*blend
    }
    return a
   }
   const b=trailPoint(q.pos,flight)
   if(!b||!MC03.clear(eye(),q.pos))continue
   const r=Math.min(10*unit,Math.max(unit*1.2,h*.085/b[2]))*Math.sqrt(q.power)
   const trail=Math.min(2,flight)
   for(let i=7;i>=0;i--){
    const a=trailPoint(add(q.pos,q.d,-trail*i/9),flight-trail*i/9);if(!a)continue
    const n=r*(1-i/9),lift=i*unit*Math.sin(clock*17+i)*.35
    c.globalAlpha=1-i/8;c.fillStyle=q.p[i?0:2];c.fillRect(a[0]-n,a[1]-n+lift,n*2,n*2)
   }
   halo(c,b[0],b[1],r*3,q.p)
  }
  c.restore()
 }
 // Hand model in a 216-line view. Joint positions are snapped only at rasterization.
 function drawHand(c,x,y,side,p,t,open,push,metal=false,small=false){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(side,1)
  const dark='#170f1d',skin=metal?['#313042','#545369','#9396ac','#e2dfd8']:['#683434','#a45234','#d78550','#ffcb87']
  const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),w,h)}
  const link=(a,b,w,k)=>{
   const n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])))||1
   for(let i=0;i<=n;i++)box(a[0]+(b[0]-a[0])*i/n-w/2,a[1]+(b[1]-a[1])*i/n-w/2,w,w,k)
  }
  const bone=(a,b,w)=>{
   link(a,b,w+2,dark);link(a,b,w,skin[0]);link(a,b,w-2,skin[2])
   link([a[0]-1,a[1]-1],[b[0]-1,b[1]-1],2,skin[3])
  }
  const ox=-17-6*push,oy=-23-9*push
  halo(c,ox,oy,22+open*13,p)
  // Tapered sleeve, leather binding, double chased borders.
  const cuff=(z,w,h,k)=>{for(let i=0;i<h;i++)box((z+i)*.62-w/2,z+i,w,1,k)}
  cuff(10,35,78,dark);cuff(11,31,77,'#252339');cuff(11,20,77,'#3d3954')
  for(let j=0;j<4;j++)link([j*6-3,22],[j*6+40,93],2,'#171625')
  cuff(6,30,27,dark);cuff(7,27,25,'#683523');cuff(7,20,25,'#9a5329');cuff(7,14,25,'#422035')
  for(const z of [7,26]){cuff(z,32,6,dark);cuff(z+1,30,4,'#b67337');cuff(z+1,27,1,'#ffdf8c')}
  for(let i=-6;i<=6;i++){
   const n=6-Math.abs(i)
   box(12-n,19+i,n*2+1,1,'#ffda81')
   if(n>1)box(14-n,19+i,n*2-3,1,i<0?p[1]:p[0])
  }
  for(let i=3;i>=0;i--){
   const a=[-10+i*6,-7+Math.abs(i-1)*2],spread=(i-1.45)*open
   const b=[a[0]-4+spread*3+3*(1-open),a[1]-7-open*3+i*.6]
   const d=[b[0]-6+spread*2,b[1]+3-11*open+Math.abs(i-1)*1.2]
   bone(a,b,i===3?5:6);bone(b,d,i===3?4:5)
   box(d[0]-2,d[1]-2,3,2,p[1])
   if(metal)box(b[0]-2,b[1],5,1,'#dbac5b')
  }
  for(let j=0;j<18;j++){
   const l=-14+Math.floor(j*.45),w=25-Math.floor(j*.32)
   box(l-1,j-9,w+2,2,dark);box(l,j-9,w,1,skin[0])
   box(l,j-9,w-4,1,skin[1]);box(l,j-9,9,1,skin[2]);box(l,j-9,2,1,skin[3])
  }
  for(let i=0;i<4;i++){box(-12+i*6,-8,4,3,skin[2]);box(-12+i*6,-8,3,1,skin[3])}
  bone([-7,4],[-16,1-open*3],7);bone([-16,1-open*3],[-21-open*4,-4-open*6],6)
  box(-23-open*4,-6-open*6,4,2,p[1])
  const r=3+Math.floor(open*4)
  if(!small){
   for(let i=0;i<12;i++){
    const a=t*2+i*2.4,d=r+4+(i%4)*2
    box(ox+Math.cos(a)*d,oy+Math.sin(a)*d*.77,1+i%2,1+i%2,p[i%2])
   }
  }
  for(let j=-r;j<=r;j++){
   const n=Math.round(Math.sqrt(r*r-j*j))
   box(ox-n,oy+j,n*2+1,1,p[0]);if(n>1)box(ox-n+1,oy+j,n*2-2,1,p[1])
  }
  if(p===palettes.fire){
   for(let i=-2;i<=2;i++){
    const len=r*(1.35+Math.sin(t*16+i*3)*.6)
    for(let j=0;j<len;j++)box(ox+i*r*.38+Math.sin(t*9+j*.4),oy-j-2,2,2,p[+!!(i%2)])
   }
  }else if(p===palettes.storm){
   for(const sign of [-1,1])for(let j=0;j<10;j++)box(ox+j*sign,oy+sign*(j*.7+2*Math.sin(j+Math.floor(t*12))),2,2,p[2])
  }else{
   for(let i=0;i<6;i++){const a=t+i*Math.PI/3;link([ox,oy],[ox+Math.cos(a)*(r+3),oy+Math.sin(a)*(r+3)],1,p[2])}
  }
  box(ox-1,oy-r+1,3,2*r-1,p[2]);box(ox-r+1,oy-1,r*2-1,3,p[2])
  c.restore()
 }
 function paint(c,w,h){
  if(!c.drawImage||!s||grip)return
  const width=Math.round(w/h*216),small=settings.reducedFX
  let drawn=false
  for(const k of ['off','main']){
   const name=selected(k)
   if(!name)continue
   const sp=MS.lookup(name)
   if(!sp)continue
   layer??=document.createElement('canvas')
   if(layer.width!==width||layer.height!==216){layer.width=width;layer.height=216}
   const g=layer.getContext('2d')
   if(!drawn)g.clearRect(0,0,width,216)
   drawn=true
   const a=poses.linked||poses[k],side=k==='off'?-1:1,t=clock+(side<0?1:0)
   const fade=a?Math.max(0,1-(clock-a.time)/.4):0
   const strength=fade*(a?.fail?-.25:a?.charge??1),push=a?.push?fade:0
   const bob=small||MC16.prefs.steady?0:Math.sin(t*2)*1.5
   const x=width*.5+side*((poses.linked?width*.132:width*.30)-push*11)
   const y=184+bob-14*strength-6*push
   const metal=!!slotUID(k==='off'?'handLeft':'hands')
   const p=a?.p||({Spark:palettes.storm,Mend:palettes.life,'Still Step':palettes.void})[name]||tint(sp.rows[0])
   drawHand(g,x,y,side,p,t,Math.max(0,.24+.72*strength),push,metal,small)
   if(side===1&&poses.linked){
    const n=width*.132-push*17-17
    for(const sign of [-1,1])stroke(g,[width/2+n*sign,y-23-9*push],[width/2,132],2,p[1])
    halo(g,width/2,132,22,p);g.fillStyle=p[2];g.fillRect(width/2-3,129,6,6)
   }
  }
  if(drawn){c.save();c.imageSmoothingEnabled=false;c.drawImage(layer,0,0,w,h);c.restore()}
 }
 function hostile(r,from){
  const p=tint(r)
  fx('arc',p,from,.29,{hand:'linked'})
  fx('hit',p,from,.35)
  MC11.sound(p[3],from,.68)
 }
 function terrain(r,pos,hand,rows){
  const p=tint(r)
  fx('ray',p,pos,.19,{hand,width:.5})
  fx('hit',p,pos,.32)
  if(!settings.reducedFX)for(const [x,y,z] of rows.slice(0,8))fx('hit',p,[x+.5,y+.5,z+.5],.22)
  MC11.sound(p[3],pos,.49)
 }
 function lesson(r,from,pos){const p=tint(r);fx('arc',p,pos,.45,{from,hand:'linked'});fx('hit',p,pos,.35);MC11.sound(p[3],from,.64)}
 return {tint,pose:k=>poses[k],lesson,terrain,hostile,paired:()=>!!selected("main")&&selected("main")===selected("off"),tick,emit,contact,reset,start,fizzle,lights,world,paint,selected,drawHand,palettes,counts:()=>[shots.length,effects.length]}
})();
