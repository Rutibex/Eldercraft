// MC12. Distances use the game's world units. Range bounds flight time,
// independent of vertical movement. No additional combat RNG draws.
const MC12=(()=>{
 const gravity=5.4,landed=[];
 let owner,location;
 function reset(){previous=null;landed.length=0;owner=s;location=s?.loc}
 function sync(){if(owner!==s||location!==s?.loc)reset()}
 function advance(p,dt,trace){
  if(!Number.isFinite(dt)||!Number.isFinite(p.speed)||p.speed<=0||!Number.isFinite(p.remaining)||p.remaining<0)return {ok:false};
  let left=Math.min(Math.max(0,dt),.5,p.remaining/p.speed);
  const g=p.magic||p.modernShot?0:gravity;
  if(p.modernProfile?.instant){const length=p.remaining,hit=trace(p,length),d=hit?Math.max(0,Math.min(length,hit.distance)):length,origin=[p.x,p.y,p.z];p.x+=p.dx*d;p.y+=p.dy*d;p.z+=p.dz*d;p.remaining=0;return {ok:true,finished:true,origin,wall:hit?.kind==='wall',hit:hit?.id??null,damage:hit?p.damage:0}}
  while(left>1e-9){
   const h=Math.min(left,1/60),dy=p.dy-g*h/(2*p.speed);
   const scale=Math.hypot(p.dx,dy,p.dz);
   if(!Number.isFinite(scale)||scale<1e-8)return {ok:false};
   const ray={x:p.x,y:p.y,z:p.z,dx:p.dx/scale,dy:dy/scale,dz:p.dz/scale};
   const length=scale*p.speed*h,contact=trace(ray,length);
   const d=contact?Math.min(length,Math.max(0,contact.distance)):length;
   const elapsed=h*d/length;
   p.x+=ray.dx*d;p.y+=ray.dy*d;p.z+=ray.dz*d;
   p.dy-=g*elapsed/p.speed;
   p.remaining=Math.max(0,p.remaining-p.speed*elapsed);
   if(contact)return {ok:true,finished:true,...(contact.kind==='wall'?{origin:[ray.x,ray.y,ray.z]}:{}),wall:contact.kind==='wall',hit:contact.id??null,damage:p.damage};
   left-=h;
  }
  return {ok:true,finished:p.remaining<1e-7,hit:null,damage:0};
 }
 function enemy(q,p,v,d,speed){
  if(!['bow','throw','sling','tailshot'].includes(q.key))return {};
  // Aim at the committed point once. Movement after launch can evade the shot.
  return {flight:q.key,vertical:(v.y-p.y)/d+gravity*d/(2*speed*speed)};
 }
 function substep(p,distance){
  const g=p.flight?gravity:0,h=distance/p.speed;
  const q={x:p.p.x+p.dir.x*distance,y:p.p.y+p.dir.y*distance-g*h*h/2,z:p.p.z+p.dir.z*distance};
  if(g)p.dir.y-=g*h/p.speed;
  return q;
 }
 function embed(p,now){
  sync();
  if(landed.length>=18)landed.shift();
  landed.push({...p,until:now+4400});
 }
 function line(c,x,y,u,v,color,size=1){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
  c.fillStyle=color;
  for(let i=0;i<=n;i++)c.fillRect(Math.round(x+(u-x)*i/n-size/2),Math.round(y+(v-y)*i/n-size/2),size,size);
 }
 function paintShot(c,w,h,cam,p,check){
  const head=[p.x,p.y,p.z],origin=[cam.x,cam.y,cam.z],a=MC10.project(head,cam,w,h);
  if(!a||a[2]<.18||a[0]<-30||a[0]>w+30||a[1]<-30||a[1]>h+30)return;
  const dist=Math.hypot(...origin.map((n,i)=>head[i]-n));
  if(!check(origin,head.map((n,i)=>n+(origin[i]-n)*.09/dist)))return;
  if(p.modernProfile){const q=p.modernProfile;if(q.instant)return;const size=Math.max(2,Math.min(14,Math.round(h*.023/a[2])));c.save();c.fillStyle=q.color;c.globalAlpha=.7;if(['spark','burst','beam','arc'].includes(q.effect)){const b=MC10.project([p.x-p.dx*.28,p.y-p.dy*.28,p.z-p.dz*.28],cam,w,h);if(b&&b[2]>.2&&Math.abs(b[0]-a[0])<w&&Math.abs(b[1]-a[1])<h)line(c,a[0],a[1],b[0],b[1],q.color,Math.max(1,size*.35));c.fillRect(a[0]-1,a[1]-1,3,3)}else if(q.effect==='wave'){c.strokeStyle=q.color;c.lineWidth=Math.max(1,size*.28);c.beginPath();c.arc(a[0],a[1],size*1.45,0,Math.PI*2);c.stroke();c.beginPath();c.arc(a[0],a[1],size*.8,0,Math.PI*2);c.stroke()}else{c.beginPath();c.arc(a[0],a[1],size,0,Math.PI*2);c.fill();c.fillStyle='#fff3df';c.fillRect(a[0]-size*.45,a[1]-size*.45,size*.9,size*.9)}c.restore();return}
  const size=Math.max(1,Math.round(h/270)),rock=p.flight==='throw'||p.flight==='sling';
  const len=Math.min(rock?.2:.63,a[2]*.62)/Math.hypot(p.dx,p.dy,p.dz);
  const tail=[p.x-p.dx*len,p.y-p.dy*len,p.z-p.dz*len];
  const b=MC10.project(tail,cam,w,h);if(!b)return;
  // The first-person shaft emerges from the hand, then converges on the sim.
  const near=!cam.third&&p.player&&!p.until?Math.max(0,1-a[2]/5)**2:0;
  b[0]+=near*h*.105;b[1]+=near*h*.21;
  let dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
  const max=h*.35;if(length>max){dx*=max/length;dy*=max/length}
  const x=a[0],y=a[1],color=p.player?'#8edbdd':'#ff9456';
  if(!p.until&&!settings.reducedFX){
   c.save();c.globalAlpha=.38;line(c,x,y,x+dx*1.55,y+dy*1.55,color,size);c.restore();
  }
  if(!rock){
   line(c,x,y,x+dx,y+dy,'#261c22',size*2);
   line(c,x,y,x+dx,y+dy,'#e7b372',size);
   line(c,x+.78*dx,y+.78*dy,x+dx,y+dy,color,size*2);
  }
  const r=rock?size*2:size;
  c.fillStyle='#261c22';c.fillRect(x-r-1,y-r-1,2*r+2,2*r+2);
  c.fillStyle=p.until?'#b9c7c5':rock?'#edb681':'#fff1c6';c.fillRect(x-r,y-r,2*r,2*r);
 }
 function paint(c,w,h,now){
  sync();
  const cam=presentationCamera();
  for(let i=landed.length-1;i>=0;i--){
   const p=landed[i];
   if(now>=p.until){landed.splice(i,1);continue}
   paintShot(c,w,h,cam,p,MC03.clear);
  }
  for(const p of arsenalProjectiles)if(!p.magic&&p.loc===s.loc)paintShot(c,w,h,cam,p,MC03.clear);
  for(const p of CB.flights())paintShot(c,w,h,cam,p,MC03.clear);
  const sim=MB05.combat();
  if(sim)for(const p of sim.flights(s.loc))paintShot(c,w,h,cam,p,MC03.clear);
 }
 function usable(x,w){
  return x?.templateId===w.ammoId&&x.owner==='player'&&!x.boundQuestId&&x.quantity>0;
 }
 let previous;
 function count(w){
  const st=s.inventoryState,q=st.equipment.quiver,src=q&&st.instances[q]?.currentCondition>0?mi18Child(q):null;
  if(previous?.st===st&&previous.rev===st.revision&&previous.id===w.ammoId)return previous.n;
  let n=0;
  for(const id of [src,'bag'])if(id)for(const uid of MI.ids(st,id)){
   const x=st.instances[uid];if(usable(x,w))n+=x.quantity;
  }
  previous={st,rev:st.revision,id:w.ammoId,n};return n;
 }
 function meter(c,w,h,v,n){
  const f=Math.max(1,Math.round(h/300)),r=Math.round(w/2),y=Math.round(h*.78);
  const full=v.state==='hold',draw=v.state==='draw',p=full?1:draw?v.p:0;
  c.save();c.translate(r,y);c.scale(f,f);
  c.fillStyle='#15121ce6';c.fillRect(-36,0,72,15);
  c.font='bold 9px monospace';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle=!n?'#ffad83':full?'#a2f2d7':'#f7d598';
  c.fillText(!n?'NO ARROWS':(full?'READY ':draw?'DRAW ':'ARROWS ')+n,0,6);
  c.fillRect(-33,12,Math.round(66*p),2);c.restore();
 }
 return {usable,advance,enemy,substep,reset,embed,paint,paintShot,count,meter,line,gravity};
})();
