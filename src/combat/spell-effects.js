// MC13. Presentation consumes confirmed casts and combat receipts only.
const MC13=(()=>{
 const palettes={
  storm:['#292365','#6968e9','#86dfff','#f4ffff'],
  fire:['#6e172a','#e44b21','#ffb72c','#fff8bb'],
  frost:['#153e76','#348dca','#87eaff','#f4ffff'],
  life:['#105053','#28b988','#86f8b4','#fcffcd'],
  veil:['#3d235d','#9856d1','#d7aaff','#fff2ff'],
  venom:['#354424','#88ad25','#d1f354','#ffffc6'],
  rune:['#663a19','#c78732','#ffcf69','#fff9cf']
 };
 function school(k){
  if(['Spark','shock','shockbolt','lightning','beam'].includes(k))return 'storm';
  if(['fire','firebolt','fireball','wildfire','wizardfire','breath_fire'].includes(k))return 'fire';
  if(['iceStorm','frost','frostbolt','breath_frost'].includes(k))return 'frost';
  if(['Mend','wand','heal','stamina','antidote','freedom'].includes(k))return 'life';
  if(['venom','cloud','toxin','root','web'].includes(k))return 'venom';
  if(['seal','unlock','ward','protect','relic'].includes(k))return 'rune';
  return 'veil';
 }
 const shots=new Set(['bolt','fireball','firebolt','shockbolt','frostbolt','venom','web']);
 const hostile=new Set([...shots,'breath_frost','breath_fire','cloud','beam','gaze','root','silence','banish','drain','sleep','paralyze','heal','ward','summon','teleport','illusion']);
 const effects=[],charging=[];
 let owner,area,clock=0,hand=null,message=null;
 function reset(){charging.length=effects.length=0;hand=message=null;owner=s;area=s?.loc;clock=0}
 function sync(){if(owner!==s||area!==s?.loc)reset()}
 function tick(dt){
  sync();clock+=Math.max(0,Math.min(250,dt*1000));
  for(let i=effects.length-1;i>=0;i--)if(clock-effects[i].at>=effects[i].duration)effects.splice(i,1);
  if(hand&&clock-hand.at>=620)hand=null;
  if(message&&clock-message.at>=760)message=null;
 }
 function point(id){
  if(!id||id==='player')return null;
  const st=MB05.state(),a=st?.instances[id]??st?.corpses[id];
  const l=a?null:MB01.legacyDefinitions.find(d=>d.alias===id);
  const pos=a?.position??(l?MB01.project(s,id)?.position:null);
  const t=MB01.catalogue.byId[a?.templateId??l?.templateId];
  return pos?[pos.x,pos.y+(t?.stats.heightM??1)*.58,pos.z]:null;
 }
 function add(key,p,kind='burst',duration=520){
  if(!p||!p.every(Number.isFinite))return;
  if(effects.length>=28)effects.shift();
  effects.push({key,p:p.slice(),kind,at:clock,duration});
 }
 function label(text,key){message={text,key,at:clock}}
 function cast(key,targets=[],text='',hit=null){
  sync();hand={key,at:clock};
  if(text)label(text,key);
  if(key==='Spark'){
   const d=5*Math.cos(pitch);
   const p=hit?.point??[s.x+Math.cos(s.a)*d,cameraY()+5*Math.sin(pitch),s.y+Math.sin(s.a)*d];
   add(key,p,'bolt',225);
   if(hit?.id||hit?.blocked)add(key,p);
  }else if(!shots.has(key)){
   for(const id of targets.slice(0,6)){
    const p=point(id);
    if(school(key)==='storm')add(key,p,'bolt',245);
    add(key,p,['cloud','iceStorm'].includes(key)?'area':'burst',680);
   }
  }
  MC01.publish('cast',{source:'player',target:targets[0]??'player',kind:key,element:school(key)});
 }
 function impact(p,step){
  sync();add(p.magic,[p.x,p.y,p.z],step.hit&&p.magic==='fireball'?'area':'burst',step.hit?580:310);
  if(!step.hit)label(step.wall?'BLOCKED':'DISSIPATED',p.magic);
 }
 function receive(e){
  if(!s||s.loc!==e.location)return;
  sync();
  if(e.type==='result'&&e.source==='player'&&e.target&&e.target!=='player'&&
    (e.kind==='spell'||e.kind==='magic'||e.element&&e.element!=='physical')){
   const key=e.element??'arcane';
   if(e.outcome==='prevented')label('RESISTED',key);
   else if(e.damage>0&&e.raw>e.damage+.51)label('PARTLY RESISTED',key);
   if(e.damage>0&&!e.point&&e.element)add(key,point(e.target));
  }
  if(e.type==='impact'&&e.source!=='player'&&hostile.has(e.kind)){
   const p=point(e.source);add(e.kind,p,shots.has(e.kind)?'burst':e.kind.startsWith('breath_')?'breath':'area',420);
  }
 }
 const tau=2*Math.PI;
 function dot(c,x,y,size,color){
  c.fillStyle=color;c.fillRect(Math.round(x-size/2),Math.round(y-size/2),size,size);
 }
 function ring(c,x,y,r,col,t,flat=1){
  const n=32;
  for(let i=0;i<n;i++){
   const a=t+i*tau/n,b=a+tau/n;
   if(i%8!==7)MC12.line(c,x+r*Math.cos(a),y+r*flat*Math.sin(a),x+r*Math.cos(b),y+r*flat*Math.sin(b),col);
  }
 }
 function star(c,x,y,r,pal,t){
  for(let j=0;j<6;j++){
   const a=t+j*tau/6,b=a+tau/3;
   MC12.line(c,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,pal[2]);
   dot(c,x+Math.cos(a)*r,y+Math.sin(a)*r,2,pal[3]);
  }
 }
 function orb(c,x,y,r,pal,t,low){
  if(!low){c.save();c.globalAlpha*=.3;dot(c,x,y,r*3,pal[0]);c.restore()}
  for(let j=-r;j<=r;j++){
   const n=Math.floor(Math.sqrt(r*r-j*j));
   c.fillStyle=pal[Math.abs(j)>r*.72?1:2];c.fillRect(Math.round(x)-n,Math.round(y)+j,2*n+1,1);
  }
  dot(c,x,y,Math.max(1,r),pal[3]);
  if(!low)for(let i=0;i<5;i++)dot(c,x+1.65*r*Math.cos(i*1.26+t),y+1.65*r*Math.sin(i*1.26+t),1,pal[2]);
 }
 function palm(c,x,y,pal,open){
  const line=MC12.line,ink='#191526';
  function link(a,b,width,hue,lit){
   const [u,v]=a,[r,s]=b;
   line(c,u,v,r,s,ink,width+2);line(c,u,v,r,s,hue,width);line(c,u-1,v-1,r-1,s-1,lit,Math.max(1,width-3));
  }
  link([x-36,y+79],[x-9,y+29],23,'#342137','#663e46');
  for(let i=0;i<3;i++)link([x-23-i*4,y+26+i*7],[x+3-i*4,y+38+i*7],4,'#9b5734','#eeb560');
  for(let i=0;i<4;i++){
   const a=[x-11+i*6,y+10],b=[a[0]+(i-2)*open*4,a[1]-10-Math.sin(i)*4],d=[b[0]+(i-2)*open*2+2,b[1]-open*10];
   link(a,b,5,'#6e3a2a','#bf7951');link(b,d,4,'#955339','#eda475');dot(c,...d,3,pal[2]);
  }
  link([x-8,y+27],[x-3,y+10],19,'#7a402e','#be7752');
  link([x+4,y+21],[x+14,y+13],6,'#85412e','#d58a5c');
  link([x+14,y+13],[x+15,y+5],5,'#994a34','#f5af73');
  line(c,x-9,y+6,x+4,y+8,pal[2],2);
 }
 function bolt(c,from,to,pal,t){
  let last=from;
  for(let j=1;j<=14;j++){
   const a=j/14,off=j===14?0:Math.sin(j*45+Math.floor(t*7)*3)*4;
   const next=[from[0]+(to[0]-from[0])*a+off,from[1]+(to[1]-from[1])*a+Math.sin(j*17)*off];
   MC12.line(c,...last,...next,pal[1],3);MC12.line(c,...last,...next,pal[3]);last=next;
  }
 }
 function drawCast(c,key,t,low,wand=false){
  const pal=palettes[school(key)],open=Math.min(1,t*5,(1-t)*3);
  const x=wand?229:66+open*15,y=wand?86:176-55*open;
  if(!wand)palm(c,x,y,pal,open);
  const cy=y-(wand?0:22),r=(low?10:19)*open;
  c.save();c.globalAlpha=Math.min(1,(1-t)*4);
  ring(c,x,cy,r,pal[1],t*2);star(c,x,cy,r*.8,pal,-t*1.8);
  orb(c,x,cy,Math.max(2,Math.round(r*.26)),pal,t*9,low);
  if(!low)for(let j=0;j<12;j++){
   const u=(t+j*.173)%1;
   dot(c,x+Math.sin(j*8+t*2)*(10+u*16),cy+13-u*45,1+j%2,pal[1+j%3]);
  }
  c.restore();
 }
 function project(p,cam,w,h){
  const a=MC10.project(p,cam,w,h);
  if(!a||a[0]<-60||a[0]>w+60||a[1]<-60||a[1]>h+60)return null;
  const o=[cam.x,cam.y,cam.z],d=Math.hypot(...p.map((v,i)=>v-o[i]));
  if(d>.15&&!MC03.clear(o,p.map((v,i)=>v+(o[i]-v)*.09/d)))return null;
  return [a[0]*180/h,a[1]*180/h,a[2]];
 }
 function gather(beat,p,height){
  if(beat?.phase!=='windup'||!hostile.has(beat.action.key)||charging.length>=12)return;
  charging.push({key:beat.action.key,p:[p.x,p.y+height*.62,p.z],stage:beat.progress});
 }
 function world(c,w,h,low){
  const cam=presentationCamera(),mid=w*90/h;
  for(const fx of charging){
   const a=project(fx.p,cam,w,h);if(!a)continue;
   const pal=palettes[school(fx.key)],r=Math.min(15,26/a[2])*(.3+.7*fx.stage);
   if(!low)ring(c,a[0],a[1],r,pal[2],fx.stage*3);
   orb(c,a[0],a[1],Math.max(1,Math.round(r*.34)),pal,fx.stage*5,low);
  }
  charging.length=0;
  const missiles=MB05.combat()?.spells(s.loc)??[];
  for(const p of arsenalProjectiles)if(p.magic&&p.loc===s.loc)missiles.push(p);
  for(const p of missiles){
   const pal=palettes[school(p.magic)],a=project([p.x,p.y,p.z],cam,w,h);
   if(!a)continue;
   const r=Math.max(2,Math.min(8,Math.round(16/a[2])));
   // Blend out a short cosmetic offset as the orb leaves the palm.
   const offset=z=>p.loc&&!low&&!cam.third?Math.max(0,1-z/3)**2:0;
   a[0]-=offset(a[2])*78;a[1]+=offset(a[2])*36;
   for(let i=low?1:6;i>0;i--){
    const u=i*.115,b=MC10.project([p.x-p.dx*u,p.y-p.dy*u,p.z-p.dz*u],cam,w,h);
    if(b&&b[2]>.15)dot(c,b[0]*180/h-offset(b[2])*78+Math.sin(clock*.02+i)*i*.6,b[1]*180/h+offset(b[2])*36-i*.5,Math.max(1,r-i),pal[i%2+1]);
   }
   orb(c,a[0],a[1],r,pal,clock*.012,low);
  }
  for(const e of effects){
   const a=project(e.p,cam,w,h);if(!a)continue;
   const [x,y,d]=a,t=(clock-e.at)/e.duration,pal=palettes[school(e.key)];
   c.save();c.globalAlpha=Math.min(1,2*(1-t));
   if(e.kind==='bolt'){
    if(!low&&!cam.third)bolt(c,[mid-80,133-30*Math.min(1,t*3)],[x,y],pal,t);
    orb(c,x,y,4,pal,t*6,low);
   }else{
    const r=Math.min(e.kind==='area'?54:28,78/d)*(.25+Math.sqrt(t));
    ring(c,x,y,r,pal[2],t,e.kind==='area'?.52:1);
    if(!low)for(let j=0;j<24;j++){
     const rad=r*(.55+.45*Math.sin(j*23)**2),u=j*2.4+t*.6;
     const px=x+Math.cos(u)*rad,py=y+Math.sin(u)*rad;
     dot(c,px,py+(e.kind==='breath'?t*23:0),1+j%3,pal[1+j%3]);
    }
   }
   c.restore();
  }
 }
 function paint(c,w,h,front){
  sync();const low=settings.reducedFX;
  c.save();c.scale(h/180,h/180);
  try{
   if(!front){world(c,w,h,low);return}
   const mid=w*90/h;
   if(hand){c.save();c.translate(mid-160,0);drawCast(c,hand.key,(clock-hand.at)/620,low,hand.key==='wand');c.restore()}
   if(message){
    const text=message.text,x=mid,y=137;
    c.font='bold 8px monospace';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#110e1ded';c.fillRect(x-text.length*2.6-4,y-6,text.length*5.2+8,12);
    c.fillStyle=palettes[school(message.key)][2];c.fillText(text,x,y);
   }
  }finally{c.restore()}
 }
 MC01.api.subscribe(receive);
 function sound(k){return ({life:'mend',fire:'fire',frost:'ice',storm:'spark',veil:'veil'})[school(k)]??'magic'}
 return {school,sound,cast,impact,tick,paint,drawCast,reset,point,gather,clear:()=>{charging.length=0},
  casting:()=>hand&&hand.key!=='wand'&&clock-hand.at<395};
})();
