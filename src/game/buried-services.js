// UP01, UP07: per-character discovery from actual world height and sight.
// The underlying layout is deterministic; knowledge is not.
const BuriedPOI=(()=>{
 let owner=null,token=null,lastTile='',near=[],elapsed=0
 const E=()=>globalThis.MaxxiaEngine,feet=()=>E()?.position()?.feet??[0,0,0],type=id=>String(id).startsWith('deep.'),key=(r,a)=>'up.anchor.'+r.id+'.'+a.id
 function underground(p=feet()){return !!(s&&iwActive()&&!utFlat()&&s.loc==='island'&&p[1]<-7&&E().imperialHeight(p[0],p[2])-p[1]>=12)}
 function local(p=feet(),radius=64,vertical=24){
  if(!underground(p))return [];
  const g=globalThis.iw07Network,k=p.map(v=>Math.floor(v/16)).join(',');
  if(token!==g||owner!==s||lastTile!==k){token=g;owner=s;lastTile=k;near=E().deepPOIs(...p,Math.max(80,radius+24),Math.max(32,vertical+8))}
  return near.filter(r=>r.box[0]<=p[0]+radius&&r.box[3]>=p[0]-radius&&r.box[2]<=p[2]+radius&&r.box[5]>=p[2]-radius&&r.box[1]<=p[1]+vertical&&r.box[4]>=p[1]-vertical)
 }
 function discovered(r){return !!s?.flags?.['poi.discovered.'+r.id]}
 function visited(r,a){return !!s?.flags?.[key(r,a)]}
 function tick(dt){
  if(!s||page!=='play'||!underground())return;elapsed+=dt;if(elapsed<.65)return;elapsed=0;
  const p=feet(),eye=E().position().eye??[p[0],p[1]+1.55,p[2]],rows=local(p,25,10);let dirty=false,jobs=0;
  for(const r of rows){const a=MaxxiaUPDiscoveryAnchor({...r,anchors:r.anchors.filter(a=>!visited(r,a))},p,a=>{
    const t=[a.p[0],a.p[1]+1.1,a.p[2]],lo=t.map(Math.floor);
    return E().backgroundTerrainReady?.(lo,lo)!==false&&E().ray(eye,t)===true
   });if(!a)continue;s.flags[key(r,a)]=true;dirty=true;if(!discovered(r)){s.flags['poi.discovered.'+r.id]=true;LV.used('Perception');GQ.event('visit',{id:r.id,site:r.id});note('Discovered '+r.name);jobs++}}
  if(dirty)checkpoint()
 }
 function known(p=feet(),radius=180,all=false){
  if(!underground(p)&&!all)return [];
  // A local bounded lookup keeps the minimap independent of the length of
  // the save. The explicit journal can enumerate remembered site IDs.
  if(!all)return local(p,Math.min(radius,64),32).filter(discovered);
  const rows=[];for(const [k,v] of Object.entries(s.flags)){if(!v||!k.startsWith('poi.discovered.deep.'))continue;const id=k.slice('poi.discovered.'.length),r=E().deepPOIId(id);if(r)rows.push(r)}return rows;
 }
 function markers(p,lo,hi,radius=180){
  if(!underground(p))return [];
  const rows=hi-lo>120?known(p,radius,true).filter(r=>Math.hypot(r.entry[0]-p[0],r.entry[2]-p[2])<radius):E().deepPOIs(...p,Math.min(200,radius),Math.min(60,Math.max(20,Math.abs(p[1]-lo),Math.abs(hi-p[1])))).filter(discovered);
  return rows.flatMap(r=>{const a=r.anchors.filter(a=>visited(r,a)&&a.p[1]>=lo&&a.p[1]<=hi).sort((a,b)=>Math.hypot(a.p[0]-p[0],a.p[1]-p[1],a.p[2]-p[2])-Math.hypot(b.p[0]-p[0],b.p[1]-p[1],b.p[2]-p[2]))[0];return a?[{p:a.p,name:r.name,anchor:a.name,id:r.id}]:[]})
 }
 function mini(g,p=feet()){
  if(!underground(p))return false;
  g.fillStyle='#16151d';g.fillRect(0,0,72,72);const x=p[0],z=p[2],y=p[1];
  // Display only explored current-altitude cells, not surface terrain.
  const base=p.map(v=>Math.floor(v/4));g.fillStyle='#5d5249';for(let dz=-9;dz<=9;dz++)for(let dx=-9;dx<=9;dx++)if(s.flags['uw.survey.'+[base[0]+dx,base[1],base[2]+dz].join(',')])g.fillRect(36+(base[0]+dx)*4-x,36+(base[2]+dz)*4-z,4,4);
  for(const r of known(p,35))for(const a of r.anchors)if(visited(r,a)&&Math.abs(a.p[1]-y)<=4&&Math.abs(a.p[0]-x)<35&&Math.abs(a.p[2]-z)<35){const u=36+a.p[0]-x,v=36+a.p[2]-z;g.fillStyle='#e1a5ff';g.beginPath();g.moveTo(u,v-3);g.lineTo(u+3,v);g.lineTo(u,v+3);g.lineTo(u-3,v);g.closePath();g.fill()}
  return true
 }
 return {type,underground,local,known,markers,visited,discovered,tick,mini}
})();globalThis.MaxxiaBuriedPOI=BuriedPOI
