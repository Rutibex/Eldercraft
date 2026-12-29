// ME08. A grip is transient. The body and its world record remain authoritative.
var grip=null;
function handlingLimits(strength,kg,friction){
 const lift=.55*strength,drag=lift/Math.max(.24,friction);
 return {lift,drag,canLift:kg<=lift,canDrag:kg<=drag,
  speed:Math.min(13,Math.sqrt(38*lift/Math.max(.25,kg)))};
}
function handlingStats(b){
 const under=MaxxiaEngine.stackSurface([b.p[0],b.p[1]+b.low+.05,b.p[2]],.12,b.id);
 const friction=Math.sqrt(MaxxiaMaterials.resolve(b.material).friction*MaxxiaMaterials.resolve(!under||under.material==='mixed'?'flagstone':under.material).friction);
 const kg=motionWorld.loads().get(b.id).totalKg*Runes.mass(b.id);
 const {str,effective}=strengthNow();
 return {...handlingLimits(effective,kg,friction),kg,str};
}
function holdBody(b){
 motionWorld.kick(b.key,[0,0,0]);
 motionWorld.active.delete(b.key);b.state='held';
}
// PH07: release derives velocity from the displacement that actually passed
// collision sweeps, not the requested mouse aim. Exponential smoothing and
// freshness prevent stale movement, teleport or wall-clipping impulses.
function recordGripMotion(g,from,to,dt,now=performance.now()){
 if(!g||!(dt>0)||dt>.25||!from||!to){if(g){g.releaseV=[0,0,0];g.releaseAt=now}return [0,0,0]}
 const d=to.map((v,i)=>(v-from[i])/dt),speed=Math.hypot(...d),max=10;
 const v=d.map(n=>n*Math.min(1,max/Math.max(.001,speed))),old=g.releaseV??[0,0,0],alpha=1-Math.exp(-dt*28);
 g.releaseV=old.map((n,i)=>n+(v[i]-n)*alpha);g.releaseAt=now;return g.releaseV
}
function gripReleaseVelocity(g,now=performance.now()){
 if(!g||g.releaseAt===undefined||now-g.releaseAt>180)return [0,0,0];
 const v=g.releaseV??[0,0,0],speed=Math.hypot(...v);return speed<.12?[0,0,0]:v.map(n=>n*Math.min(1,(g.drag?3:10)/Math.max(.001,speed)))
}
function letGo(v=[0,0,0]){
 if(!grip)return;
 const g=grip;grip=null;
 if(g.world===motionWorld&&motionWorld.bodies.get(g.key)?.id===g.id){
  motionWorld.kick(g.key,v);checkpoint();
 }
}
function grabObject(drag){
 if(globalThis.MaxxiaPhysics?.gripActive()){globalThis.MaxxiaPhysics.gripCorpse();return}
 meIndex();
 const hit=MaxxiaEngine.aimSurface('selectable',2.75);let o=hit&&meObjects.get(hit.objectId);if(!o){const id=globalThis.MaxxiaPhysics?.grabDisplay();if(id)o=meObjects.get(id);else if(globalThis.MaxxiaPhysics?.gripCorpse())return}
 if(o?.kind==='item'&&globalThis.MaxxiaCapsules?.deployed(s.inventoryState.instances[o.source])){MaxxiaCapsules.itemMenu(o.source);return}const claim=Interaction.looseOwner(o);if(claim&&!Interaction.sneaking()){Interaction.refuse(claim);return}
 const heat=o&&thermalWorld.rows.get(o.id);
 if(heat&&(heat.temp>=65||heat.temp<=-25)){note('Unsafe to handle · '+Math.round(heat.temp)+' °C');return}
 if(o?.rooted&&o.kind==='prop'&&MaxxiaWorkshop.Textiles.designs[o.template]){
  dressing.loose.add(o.seq);meRefresh();checkpoint();note('Detached. Use G to move.');return
 }
 if(o?.rooted&&dressing.hung.has(o.seq)&&o.kind==='prop'){
  dressing.hung.delete(o.seq);meRefresh();checkpoint();note('Detached from ceiling.');return;
 }
 if(o?.rooted){note('Rooted · E to uproot before moving.');return}
 let b=o&&motionOf(o);
 if(!b){note(o?'This object is anchored.':'Aim at a loose object within 2.75 m.');return}
 const stats=handlingStats(b);
 drag=drag||!stats.canLift;
 if(drag&&(!stats.canDrag||!b.contacts.length)){
  note(!stats.canDrag?'Too heavy · '+massLabel(stats.kg)+' · drag limit '+massLabel(stats.drag):'Drag requires ground contact.');return
 }
 const cost=MaxxiaEffort.actionCost(drag?'drag':'lift',strain(stats,drag));
 if(!actionAllowed(cost))return;
 if(o.kind==='item'&&s.inventoryState.inventories[o.holder].instanceIds.length>1){
  meTransform(o.id,o.position,o.rotation,MaxxiaSpace.spriteMode(o));b=motionOf(meObjects.get(o.id));
 }
 const {eye}=MaxxiaEngine.position();
 const range=Math.hypot(...b.p.map((x,i)=>x+(i===1?(b.low+b.high)/2:0)-eye[i]));
 grip={world:motionWorld,id:b.id,key:b.key,drag,range:Math.max(1.1,Math.min(2.55,range)),stats,name:o.name};
 spendPhysical(cost);cancelArsenal(false);s.ready=false;
 if(!drag)holdBody(b);if(titleOf(o)){reportTake(o.source);checkpoint()}
}
function gripPoint(eye,yaw,pitch,range){
 return [eye[0]+range*Math.cos(yaw)*Math.cos(pitch),eye[1]+range*Math.sin(pitch),eye[2]+range*Math.sin(yaw)*Math.cos(pitch)];
}
// Test a swept envelope against other props and sample the leading faces against terrain.
function gripClear(o,p,delta=[0,0,0]){
 if(!MaxxiaSpace.positionValid(p))return false;
 const [lo,hi]=MaxxiaEngine.bodyBox();
 for(const part of MEPhysics.primitives({...o,position:p})){
  if(part.lo.every((x,i)=>x<hi[i]&&part.hi[i]>lo[i]))return false;
  const start=part.center.map((v,i)=>v-delta[i]);
  const half=part.hi.map((v,i)=>Math.max(.001,v-part.center[i]-.002));
  const min=start.map((v,i)=>v-half[i]+Math.min(0,delta[i]));
  const max=start.map((v,i)=>v+half[i]+Math.max(0,delta[i]));
  for(const other of meCollisions.region(min,max)){
   if(other.object.id===o.id||(!other.solid&&!MaxxiaSupport.canBear(other.object)))continue;
   if(MEPhysics.sweep(other,start,half,delta)!==null)return false;
  }
  const travel=Math.hypot(...delta);
  if(travel>.00001){
   const dir=delta.map(v=>v/travel);
   for(const y of [-1,0,1]){
    const from=[start[0],start[1]+y*half[1],start[2]];
    if(MaxxiaEngine.surface(from,dir,travel,'solid',o.id))return false;
   }
  }
  for(const x of [-1,0,1])for(const z of [-1,0,1]){
   const top=[part.center[0]+x*half[0],part.hi[1]-.002,part.center[2]+z*half[2]];
   const ray=MaxxiaEngine.surface(top,[0,-1,0],half[1]*2,'solid',o.id);
   if(ray)return false;
  }
 }
 return true;
}
function handleStep(dt){
 if(!grip)return;
 const g=grip,b=motionWorld.bodies.get(g.key);
 if(g.world!==motionWorld||b?.id!==g.id){grip=null;return}
 const {eye,yaw,pitch}=MaxxiaEngine.position(),o=meObjects.get(g.id);
 const target=gripPoint(eye,yaw,pitch,g.range);
 target[1]-=(b.low+b.high)/2;
 const diff=target.map((x,i)=>x-b.p[i]);
 const dist=Math.hypot(...b.p.map((v,i)=>v-eye[i]));
 const toward=b.p.map((x,i)=>x+(i===1?(b.high+b.low)/2:0)-eye[i]);
 const reach=Math.hypot(...toward);
 if(dist>3.6||MaxxiaEngine.surface(eye,toward.map(v=>v/reach),reach,'solid',b.id)){letGo();note('Out of reach.');return}
 if(g.drag){
  const stats=g.stats;
  if(!stats.canDrag){letGo();note('Too much resistance.');return}
  const speed=Math.min(3,stats.drag/Math.max(1,stats.kg)*1.25);
  const k=Math.min(6,speed/Math.max(.001,Math.hypot(diff[0],diff[2])));
  if(b.contacts.length)motionWorld.kick(b.key,[diff[0]*k,0,diff[2]*k]);
  recordGripMotion(g,[0,0,0],b.v.map(v=>v*dt),dt);return;
 }
 if(b.state!=='held')holdBody(b);
 const before=b.p.slice(),length=Math.hypot(...diff);
 if(length<.0001){recordGripMotion(g,before,before,dt);return;}
 const scale=Math.min(1,dt*8/length,.45/length);
 const steps=Math.ceil(length*scale/.08),delta=diff.map(v=>v*scale/steps);
 for(let j=0;j<steps;j++){
  const next=b.p.map((v,i)=>v+delta[i]);
  if(!gripClear(o,next,delta)){
   const slide=[delta[0],0,delta[2]],rise=[0,delta[1],0];
   const free=[slide,rise].find(d=>Math.hypot(...d)>.00001&&gripClear(o,b.p.map((v,i)=>v+d[i]),d));
   if(!free)break;
   for(let i=0;i<3;i++)next[i]=b.p[i]+free[i];
  }
  b.p=next;updatePlacement(b);
 }
 recordGripMotion(g,before,b.p,dt);
}
function turnGrip(sign){
 const o=meObjects.get(grip.id),rotation=[...(o.rotation||[0,0,0])];
 rotation[0]+=sign*15;
 const mode=MaxxiaSpace.spriteMode(o)==='billboard'?'fixed':MaxxiaSpace.spriteMode(o);
 if(!gripClear({...o,rotation,mode},o.position)){note('No room to turn.');return}
 const cost=MaxxiaEffort.actionCost('turn',strain(grip.stats,grip.drag));
 if(!actionAllowed(cost))return;
 meTransform(o.id,o.position,rotation,mode);spendPhysical(cost);
 if(!grip.drag)holdBody(motionOf(meObjects.get(o.id)));
}
function placeGrip(){
 if(placeOnBoard())return;
 if(grip.drag){letGo();return}
 const b=motionWorld.bodies.get(grip.key),o=meObjects.get(grip.id);
 const h=MaxxiaEngine.stackSurface([b.p[0],b.p[1]+b.low+.045,b.p[2]],3.25,b.id);
 if(!h||h.normal[1]<.7){note('No surface below. Press G to drop.');return}
 const p=[b.p[0],h.position[1]-b.low+.003,b.p[2]];
 if(!gripClear(o,p,[0,p[1]-b.p[1],0])){note('Placement blocked.');return}
 b.p=p;updatePlacement(b);letGo();
}
function throwGrip(){
 if(grip.drag){note('Lift the object before throwing.');return}
 const {yaw,pitch}=MaxxiaEngine.position();
 const a=gripReleaseVelocity(grip),v=gripPoint([0,0,0],yaw,pitch,grip.stats.speed).map((n,i)=>n+a[i]);const l=Math.hypot(...v);letGo(v.map(n=>n*Math.min(1,18/Math.max(.001,l))));
}
function gripKey(e){
 if(page!=='play'||!$('vxDev').hidden||$('workDialog').open||$('rpgDialog').open||e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(!grip&&k!=='KeyG')return;
 if(grip&&['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight','Tab','KeyC','Insert','Delete','Home'].includes(k)||k.startsWith('Arrow'))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 if(!grip)grabObject(e.shiftKey);
 else if(k==='KeyG')letGo(gripReleaseVelocity(grip));
 else if(k==='Escape')letGo();
 else if(k==='KeyK')packAimed();
 else if(k==='KeyR')turnGrip(e.shiftKey?-1:1);
 else if(k==='KeyX')tryThrow();
 else if(k==='KeyE'||k==='Enter')placeGrip();
 else if(k==='BracketLeft'||k==='BracketRight')grip.range=Math.max(1,Math.min(2.65,grip.range+(k==='BracketLeft'?-.2:.2)));
 else note('Place with E or release with G first.');
}
document.addEventListener('keydown',gripKey,true);
view.addEventListener('wheel',e=>{
 if(!grip||page!=='play')return;
 e.preventDefault();grip.range=Math.max(1,Math.min(2.65,grip.range-Math.sign(e.deltaY)*.15));
},{passive:false});
function gripLabel(){
 const {stats:t,name,drag,range}=grip;
 return (drag?'DRAGGING':'CARRYING')+'   ·   '+name+'   '+massLabel(t.kg)+'   ·   '+range.toFixed(1)+' m\nSTR '+t.str+'   ·   Lift '+massLabel(t.lift)+'   ·   Drag '+massLabel(t.drag)+'\nR turn   ·   Wheel reach   ·   G release / sling'+(drag?'':'\nE place   ·   X throw')+'\n'+staminaReadout();
}
