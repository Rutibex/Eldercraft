// MC10. Only immutable combat events feed the effects. No simulation RNG or hit tests.
const MC10=(()=>{
 const colors={
  blood:['#560f25','#a31a2d','#e93836','#ff8964'],ichor:['#42401c','#7b922e','#bade52','#f7ffa8'],
  spark:['#bb521e','#fa942d','#ffdb75','#fffbdc'],stone:['#594f4a','#ab8f72','#e8cf9b','#ffefce'],
  magic:['#6644b7','#ac70eb','#d8bcff','#fff8ff'],ice:['#337ba6','#5bd8fb','#bcffff','#ffffff'],
  fire:['#b52615','#ff671e','#ffb93b','#fffdb4'],dust:['#655343','#a6947c','#dfc697','#fff4cd']
 };
 const bursts=[],hits=new Map();
 let owner,loc,injury=null,kick=null;
 function reset(){bursts.length=0;hits.clear();injury=kick=null;owner=s;loc=s?.loc}
 function check(){if(owner!==s||loc!==s?.loc)reset()}
 function surface(t){
  if(!t)return 'blood';
  if(t.locomotion==='spectral'||/ghost|wraith|specter|apparition|shade/i.test(t.name))return 'magic';
  if(/bone|stone|clay|marble|gargoyle|ossuary/i.test(t.name))return 'stone';
  if(t.family==='constructs'&&!/fleshwork/i.test(t.name))return 'spark';
  if(t.family==='giant insects and vermin')return 'ichor';
  if(t.family==='undead'&&!/sanguine/i.test(t.name))return 'dust';
  return 'blood';
 }
 function effect(e,t,blood=true){
  if(e.type==='defense')return ['perfect','parry','block','timed','deflect','guardCrush','break','shatter'].includes(e.outcome)?'spark':null;
  if(e.type!=='result'||e.target==='player'||['miss','invalid','spectral-floor'].includes(e.outcome))return null;
  if(e.outcome==='blocked')return 'stone';
  if(!(e.damage>0))return e.outcome==='prevented'?'spark':null;
  const element=e.element||(['magic','spell'].includes(e.kind)?'arcane':'physical');
  const k=({fire:'fire',frost:'ice',shock:'ice',arcane:'magic',toxin:'ichor'})[element]||surface(t);
  return !blood&&(k==='blood'||k==='ichor')?'dust':k;
 }
 function lookup(id){
  if(!id||id==='player')return {};
  const state=MB05.state(),a=state?.instances[id]??state?.corpses[id];
  const legacy=a?null:MB01.legacyDefinitions.find(d=>d.alias===id);
  const t=MB01.catalogue.byId[a?.templateId??legacy?.templateId];
  const p=a?.position??(legacy?MB01.project(s,id)?.position:null);
  return {t,p:p?[p.x,p.y+(t?.stats.heightM??1)*.6,p.z]:null};
 }
 function spawn(kind,p,now,seed,power=1,hud=null){
  if(bursts.length>=24)bursts.shift();
  bursts.push({kind,p,now,seed,power,hud});
 }
 function debris(p,kind,label){
  check();spawn(kind,p,performance.now(),bursts.length+17,1.2);
  bursts.at(-1).label=label;
 }
 function receive(e){
  if(!s||page!=='play'||e.location!==s.loc||!['result','defense'].includes(e.type))return;
  check();
  const now=performance.now();
  if(e.type==='result'&&e.target==='player'){
   if(e.damage>0){
    const {p}=lookup(e.source);
    injury={now,angle:p?Math.atan2(p[2]-s.y,p[0]-s.x):null,power:Math.min(1.5,.65+e.damage*.1)};
   }
   return;
  }
  if(e.reaction){
   const pos=e.point??lookup(e.target).p;
   if(pos)debris(pos,'dust',e.reaction==='braced'?'IMPACT':'STAGGER');
  }
  const guard=e.type==='defense'&&e.outcome!=='guardCrush';
  const {t,p}=guard?{}:lookup(e.target);
  const kind=effect(e,t,settings.blood!==false);
  if(!kind)return;
  const power=e.quality==='critical'||e.outcome==='perfect'?1.45:e.quality==='glancing'?.62:1;
  if(e.type==='result'&&e.damage>0&&e.target){
   const id=e.target==='rat'||e.target.startsWith('reagent:')?'legacy:'+e.target:e.target;
   if(hits.size>=48)hits.delete(hits.keys().next().value);
   hits.set(id,{now,power,side:e.sequence%2?1:-1});
  }
  if(e.source==='player'&&['melee','legacy','bash'].includes(e.kind))kick={now,power};
  if(guard){
   spawn(kind,null,now,e.sequence,power,e.kind==='shield'?[.29,.65]:[.52,.54]);
  }else{
   const point=e.point??p;
   if(!point||!point.every(Number.isFinite))return;
   spawn(kind,point,now,e.sequence,power);
  }
 }
 function recoil(id,now){
  const hit=hits.get(id);
  if(!hit||settings.reducedFX)return 0;
  const u=(now-hit.now)/240;
  if(u>=1||u<0){hits.delete(id);return 0}
  return hit.side*hit.power*.075*Math.sin(Math.PI*u)*(1-u);
 }
 function hands(view,now){
  check();if(settings.reducedFX)return;
  for(const a of [kick,injury]){
   if(!a)continue;
   const u=(now-a.now)/180;
   if(u>=0&&u<1){
    const k=Math.sin(u*Math.PI)*(1-u)*a.power;
    view.x+=Math.round(5*k);view.y+=Math.round((a===kick?4:9)*k);
   }
  }
 }
 function project(p,cam,w,h){
  const dx=p[0]-cam.x,dy=p[1]-cam.y,dz=p[2]-cam.z;
  const d=dx*Math.cos(cam.a)+dz*Math.sin(cam.a),z=d*Math.cos(cam.pitch)+dy*Math.sin(cam.pitch);
  if(z<.055)return null;
  const k=h*.8660254/z;
  return [w/2+(dz*Math.cos(cam.a)-dx*Math.sin(cam.a))*k,h/2-(dy*Math.cos(cam.pitch)-d*Math.sin(cam.pitch))*k,z];
 }
 function burst(c,b,t,x,y,u,reduced=false){
  const ink=colors[b.kind],wet=['blood','ichor'].includes(b.kind),bright=['ice','magic','fire','spark'].includes(b.kind);
  let seed=b.seed|0;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const power=b.power*(reduced?.58:1),r=u*power;
  c.save();c.globalAlpha=Math.min(1,(1-t)*3);
  const count=reduced?5:Math.round((bright?22:16)*power);
  for(let i=0;i<count;i++){
   const angle=rand()*6.283185,speed=(17+rand()*48)*(wet?.94:1);
   const vx=Math.cos(angle)*speed,vy=Math.sin(angle)*speed-10;
   const gravity=wet?51:bright?15:35;
   const size=(.85+rand()*(wet?2.6:1.55))*(1-.5*t);
   const life=.48+rand()*.52;
   if(t>life)continue;
   for(let j=bright?5:wet?2:0;j>=0;j--){
    const q=Math.max(0,t-j*.026),travel=q*(1.58-.58*q),s=Math.max(1,Math.round(r*size*(1-j*.11)));
    c.fillStyle=ink[j?j>3?0:1:bright?3:i%3+1];
    const px=Math.round(x+r*vx*travel),py=Math.round(y+r*(vy*travel+gravity*q*q));
    if(wet&&!j){c.fillStyle=ink[0];c.fillRect(px-1,py,s+2,s+1);c.fillStyle=ink[1+i%2]}
    c.fillRect(px,py,s,s);
   }
  }
  if(t<.23&&!reduced){
   const d=Math.ceil(r*7*(1-t/.23));c.fillStyle=ink[3];
   c.fillRect(x-d,y-u/2,d*2,u);c.fillRect(x-u/2,y-d,u,d*2);
  }
  c.restore();
 }
 function paint(c,w,h,now,hud){
  check();if(!bursts.length&&!injury)return;
  const cam={x:s.x,y:cameraY(),z:s.y,a:s.a,pitch};
  for(let i=bursts.length-1;i>=0;i--){
   const b=bursts[i],t=(now-b.now)/(settings.reducedFX?220:b.kind==='spark'?330:460);
   if(t>=1||t<0){bursts.splice(i,1);continue}
   if(!!b.hud!==hud)continue;
   const a=hud?[b.hud[0]*w,b.hud[1]*h,1.8]:project(b.p,cam,w,h);
   if(!a||a[0]<-w*.1||a[0]>w*1.1||a[1]<-h*.1||a[1]>h*1.1)continue;
   if(!hud){
    const eye=[cam.x,cam.y,cam.z],dist=Math.hypot(...b.p.map((v,j)=>v-eye[j]));
    if(dist>.15&&!MC03.clear(eye,b.p.map((v,j)=>v+(eye[j]-v)*.075/dist)))continue;
   }
   if(b.label){
    c.save();c.textAlign='center';c.font='bold '+Math.max(10,Math.round(h/44))+'px monospace';
    c.fillStyle='#181320';c.fillText(b.label,a[0]+1,a[1]-h*.09+1);
    c.fillStyle='#ffdf92';c.fillText(b.label,a[0],a[1]-h*.09);c.restore();
   }
   burst(c,b,t,Math.round(a[0]),Math.round(a[1]),h/180*Math.min(1,1.45/a[2]),settings.reducedFX);
  }
  if(hud&&injury){
   const t=(now-injury.now)/510;
   if(t>=1){injury=null;return}
   if(injury.angle===null||t<0)return;
   c.save();c.translate(w/2,h/2);c.rotate(injury.angle-s.a);
   c.globalAlpha=Math.min(1,2*(1-t));c.fillStyle='#ff7954';
   const u=Math.max(1,Math.round(h/240));
   for(let j=-6;j<=6;j++)c.fillRect((j-.5)*u,-h*.16+Math.abs(j)*u,u,u*2);
   c.restore();
  }
 }
 // Sample the actual MC06 grip, including backhands and shortened thrusts.
 function arc(c,w,h,m,v,variant){
  if(!['windup','contact','recover'].includes(v.state))return;
  const t=v.state==='windup'?v.p-1:v.p*1.6;
  if(t<-.28||t>.59)return;
  const scale=Math.min(w/320,h/180);
  c.save();c.translate(Math.round((w-320*scale)/2),h-180*scale);c.scale(scale,scale);
  let last;
  for(let i=0;i<=16;i++){
   const q=t-.23*(1-i/16);
   const g=MC06.pose(m,{...v,state:q<0?'windup':'contact',p:q<0?1+q:q/1.6},variant);
   const L=m.family==='fist'?10:18+(m.length-18)*g.depth;
   const x=g.x+Math.sin(g.angle)*L,y=g.y-Math.cos(g.angle)*L;
   if(last){
    const dx=x-last.x,dy=y-last.y,n=Math.ceil(Math.hypot(dx,dy));
    for(let j=0;j<n;j++){
     const px=Math.round(last.x+dx*j/n),py=Math.round(last.y+dy*j/n);
     c.fillStyle=m.gem?'#'+m.gem:'#a1d7ed';c.globalAlpha=i*.018;c.fillRect(px-2,py-2,5,5);
     c.fillStyle='#fff2cd';c.globalAlpha=i*.048;c.fillRect(px,py,1,1);
    }
   }
   last={x,y};
  }
  c.restore();
 }
 MC01.api.subscribe(receive);
 return {debris,arc,hands,paint,reset,recoil,project,effect,burst,receive};
})();
