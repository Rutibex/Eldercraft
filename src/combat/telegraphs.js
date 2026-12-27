// Transient presentation. Modern attacks use simulation ticks, legacy ones use play time.
const MC08=(()=>{
 const groups={
  strike:['basic','shieldbash','paralyze','grapple'],
  heavy:['maul','maul-second','charge','pounce','rush-step'],
  shot:['bow','sling','throw','tailshot','web','venom'],
  area:['cloud','roar','breath_fire','breath_frost','burst'],
  utility:['heal','guard','ward','summon','teleport','illusion','transform','burrow','rally']
 };
 const styles={
  strike:['STRIKE','#ffbf69'],heavy:['HEAVY','#ff785c'],shot:['SHOT','#ffeb86'],
  area:['AREA','#91ef98'],spell:['CAST','#c4a0ff'],utility:['PREPARE','#8edcff']
 };
 function sample(q,t){
  if(!q)return null;
  const type=Object.keys(groups).find(k=>groups[k].includes(q.key))||'spell';
  const span=Math.max(1,q.at-q.start),left=q.at-t;
  if(left>span||left<=-4)return null;
  const phase=left>0?'windup':left>-1.4?'contact':'recover';
  const progress=Math.max(0,Math.min(1,1-left/span));
  // Reserve the last frame for contact. Heavy attacks hold a loaded pose.
  const split={heavy:.79,shot:.72,strike:.61,area:.55,spell:.68,utility:.5}[type];
  const load=type==='heavy'?.53:type==='shot'?.72:.59;
  const wind=progress<split?load*progress/split:load+(1-load)*(progress-split)/(1-split);
  const frame=q.key==='maul-second'&&t-q.start<1?1:left>0?Math.min(.999,wind):left>=-1.4?1:Math.max(0,(4+left)/2.6);
  const [label,color]=styles[type];
  return {type,label:q.key==='maul-second'?'AGAIN':q.key==='rush-step'?'RUSH':label,
    color,progress,phase,frame,left,urgent:left>0&&left<=1.5,
    action:{start:0,at:1,key:q.key}};
 }
 let owner,loc,clock=0,pending=null,follow=null,checked=false;
 const warnings=[];
 function reset(){owner=s;loc=s?.loc;clock=0;pending=follow=null;warnings.length=0}
 function begin(dt){
  if(owner!==s||loc!==s.loc)reset();
  checked=false;clock+=Math.min(.1,Math.max(0,dt))*10;
  if(follow&&clock>=follow.at+4)follow=null;
 }
 function cancel(id){
  if(pending&&(!id||pending.actor===id)){
   MC01.publish('cancel',{source:pending.actor,target:'player',kind:'basic'});
   pending=null;
  }
 }
 function finish(){if(!checked)cancel()}
 function due(id,position){
  checked=true;
  if(pending?.actor!==id){
   cancel();pending={position,actor:id,start:clock,at:clock+(id==='rat'?5:6),key:'basic',target:'debug:player'};
   MC01.publish('start',{source:id,target:'player',kind:'basic'});
   cue('windup');return false;
  }
  if(clock+1e-7<pending.at)return false;
  follow=pending;pending=null;
  MC01.publish('impact',{source:id,target:'player',kind:'basic'});return true;
 }
 function legacyWarning(cam){
  if(!pending)return;
  const [x,y,z,h]=pending.position;
  collect(pending,clock,{x,y,z},h,cam);
 }
 function legacy(id){return pending?.actor===id?pending:follow?.actor===id?follow:null}
 function collect(q,t,p,height,cam){
  const v=sample(q,t);
  if(!v||v.phase!=='windup'||v.type==='utility'||q.target!=='debug:player')return v;
  const x=p.x-cam.x,z=p.z-cam.z,y=p.y+height*.86-cam.y;
  const d=x*Math.cos(s.a)+z*Math.sin(s.a),side=z*Math.cos(s.a)-x*Math.sin(s.a);
  const depth=d*Math.cos(pitch)+y*Math.sin(pitch);
  if(depth>.04&&MC03.clear([cam.x,cam.y,cam.z],[p.x,p.y+height*.65,p.z])){
   warnings.push({v,depth,x:side/depth,y:(y*Math.cos(pitch)-d*Math.sin(pitch))/depth});
  }
  return v;
 }
 function marker(c,x,y,u,v){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(u,u);
  const color=v.urgent?'#fff8db':v.color;
  c.fillStyle='#100e19ed';c.fillRect(-32,-10,64,19);
  c.fillStyle=color;c.font='bold 10px monospace';c.textAlign='center';c.textBaseline='middle';
  c.fillText(v.label,0,-3);
  c.fillStyle='#514652';c.fillRect(-29,4,58,3);
  c.fillStyle=color;
  const n=Math.round(29*v.progress);
  c.fillRect(-29,4,n,3);c.fillRect(29-n,4,n,3);
  c.fillRect(-1,3,2,5);
  if(v.urgent){c.fillRect(-35,-9,3,18);c.fillRect(32,-9,3,18)}
  c.restore();
 }
 function caption(w,h){
  let best;
  for(const a of warnings){
   const x=w/2+a.x*h*.8660254,y=h/2-a.y*h*.8660254;
   if(x<0||x>w||y<0||y>h||best&&a.v.left>=best.v.left)continue;
   best=a;
  }
  if(!best)return '';
  const x=.5+best.x*h*.8660254/w;
  return best.v.label+' · '+(x<.38?'LEFT':x>.62?'RIGHT':'AHEAD');
 }
 function paint(c,w,h){
  const u=Math.max(1,h/360),lens=h*.8660254,used=[];
  for(const a of warnings.sort((a,b)=>a.v.left-b.v.left||a.depth-b.depth)){
   let x=w/2+a.x*lens,y=h/2-a.y*lens;
   if(x<0||x>w)continue;
   x=Math.max(36*u,Math.min(w-36*u,x));y=Math.max(21*u,Math.min(h*.78,y));
   while(used.some(b=>Math.abs(b.x-x)<72*u&&Math.abs(b.y-y)<21*u))y+=22*u;
   if(y>h*.85)continue;
   marker(c,x,y,u,a.v);used.push({x,y});if(used.length>=3)break;
  }
  warnings.length=0;
 }
 return {sample,reset,begin,finish,due,cancel,legacyWarning,legacy,collect,marker,paint,caption,clear:()=>warnings.length=0,time:()=>clock};
})();
