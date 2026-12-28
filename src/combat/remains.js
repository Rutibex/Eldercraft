// MC17. Only the persistent ecology owns rewards. Animation records expire with the corpse.
const MC17=(()=>{
 const falls=new WeakMap();
 const groups={loot:'Loot',harvest:'Harvest',salvage:'Salvage'};
 function profile(t){
  const flight=t.locomotion==='flight',spirit=t.locomotion==='spectral',water=t.locomotion==='water-only';
  const size=Math.max(.5,Math.min(3,t.stats.heightM));
  return {flight,spirit,water,duration:spirit?1050:flight?900:Math.round(545+155*size),
   noise:spirit?2:Math.min(10,Math.round(3+size*2)),kind:water?'ice':spirit?'magic':'dust'};
 }
 function start(c,a,t,tick,motor){
  if(falls.has(c))return;
  const style=profile(t);
  falls.set(c,{style,tick,height:Math.max(0,a.position.y-c.position.y),landed:false});
  motor.noise({sourceId:c.id,mapId:c.mapId,position:c.position,loudness:style.noise});
 }
 function sample(c,time){
  const f=falls.get(c);
  if(!f)return {age:Infinity,lift:0};
  const elapsed=Math.max(0,(time-f.tick)*100),u=Math.min(1,elapsed/f.style.duration);
  const {flight,spirit,kind}=f.style;
  const lift=flight?f.height*Math.max(0,1-(u/.78)**2):spirit?.16*Math.sin(Math.PI*u):0;
  const impact=!f.landed&&u>=.78&&u<1?kind:null;
  if(u>=.78)f.landed=true;
  if(u>=1)falls.delete(c);
  return {age:u*800,lift,impact};
 }
 function reachable(g,p,c){
  if(c?.items&&globalThis.physicalLife?.(c.id))return storageReach(meObjects.get('wo:corpse:mob:'+c.id));
  if(!p||!c||p.mapId!==c.mapId||MB02Navigation.dist(p.position,c.position)>2)return false;
  const eye={...p.position,y:p.position.y+.5},end={...c.position,y:c.position.y+.35};
  return g.native?.()?g.combatLine(p.mapId,eye,end):MB02Navigation.ray(g,p.mapId,eye,end);
 }
 function remaining(c,method='all',uid=null){
  const items=c.items.filter(q=>!q.claimed&&(uid===null||q.item.uid===uid)&&(method==='all'||q.method===method));
  const gold=uid===null&&(method==='all'||method==='loot'||method==='gold')&&!c.goldClaimed?c.gold:0;
  return {items,gold,count:items.reduce((n,q)=>n+q.item.quantity,0),empty:!items.length&&!gold};
 }
 function hint(c){
  const r=remaining(c);
  if(r.empty)return ' · searched';
  return ' · '+Object.keys(groups).filter(k=>!remaining(c,k).empty).map(k=>groups[k]).join(' / ');
 }
 function settle(v,c,f,cam){
  v.p.y+=f.lift;
  if(f.impact&&!settings.reducedFX&&Math.hypot(cam.x-v.p.x,cam.z-v.p.z)<14)
   MC10.debris([v.p.x,v.p.y+.12,v.p.z],f.impact,'');
  if(f.age>=800&&MC16.prefs.hud&&Math.hypot(cam.x-v.p.x,cam.z-v.p.z)<2.5&&!remaining(c).empty)
   v.tint=[1.18,1.08,.91];
 }
 function menu(c,t,take,discard){
  const rows=()=>{const r=remaining(c);return [...r.items.map(q=>({key:q.item.uid,instance:q.item,n:q.item.quantity,method:q.method})),...(r.gold?[{key:'gold',gold:r.gold}]:[])]};
  return Interaction.openLoot({title:t.name+' · Remains',reach:()=>!c.abandoned,rows,take:a=>take(a.gold?'gold':a.method,a.gold?null:a.key),all:()=>take('all')})
 }
 return {reachable,profile,start,sample,settle,remaining,hint,menu};
})();
