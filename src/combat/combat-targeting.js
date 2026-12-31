
// MC03. RPG-local metres in X,Y (height),Z. Only the voxel bridge adds offsets.
const MC03 = (() => {
  const eps=1e-7;
  const profiles={
    chop:[10,37,52],slash:[42,10,52],thrust:[6,6,22],dagger:[16,12,42], sword:[32,16,48], heavy:[39,18,51],
    blunt:[22,29,54], staff:[28,18,47], spell:[6,6,6]
  };
  function profile(w) {
    const name=w?.displayName??s.equipped??'';
    if(w?.skillFamily==='Short Blade'||/dagger|knife|tanto/i.test(name))return 'dagger';
    if(/staff/i.test(name))return 'staff';
    if(w?.skillFamily==='Blunt Weapon'||/hammer|mace/i.test(name))return 'blunt';
    return w?.hands===2?'heavy':'sword';
  }
  // Exact entry interval of a finite vertical cylinder, including its two caps.
  function entry(o,d,length,b) {
    const x=o[0]-b.x,z=o[2]-b.z,a=d[0]**2+d[2]**2;
    const h=x*d[0]+z*d[2],c=x*x+z*z-b.radius*b.radius;
    let lo=0,hi=length;
    if(a<1e-14){if(c>eps)return null}
    else {
      const det=h*h-a*c;
      if(det< -eps)return null;
      const root=Math.sqrt(Math.max(0,det));
      lo=Math.max(lo,(-h-root)/a);
      hi=Math.min(hi,(-h+root)/a);
    }
    const base=b.y-o[1],top=base+b.height;
    if(Math.abs(d[1])<eps){if(base>eps||top< -eps)return null}
    else {
      const p=base/d[1],q=top/d[1];
      lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q));
    }
    return lo<=hi+eps?Math.min(length,lo):null;
  }
  function nearer(a,b) {
    return !b||a.distance<b.distance-eps||
      (Math.abs(a.distance-b.distance)<=eps&&a.id<b.id);
  }
  function segment(o,d,length,bodies,wall) {
    let best=null;
    for(const b of bodies){
      const distance=entry(o,d,length,b);
      if(distance===null)continue;
      const hit={kind:'actor',id:b.id,group:b.group,distance};
      if(nearer(hit,best))best=hit;
    }
    const stop=wall(o,d,length);
    return stop!==null&&(!best||stop<=best.distance+eps)?{kind:'wall',distance:stop}:best;
  }
  const point=(o,d,t)=>o.map((v,i)=>v+d[i]*t);
  function wall(o,d,length) {
    if(length<=0)return null;
    const engine=window.MaxxiaEngine;
    if(engine?.isVeyr?.()&&engine.combatTrace)
      return engine.combatTrace(voxelPoint(s.loc,...o),d,length);
    // Offline fixtures without a live voxel world retain legacy map collision.
    const n=Math.ceil(length/.035);
    for(let i=1;i<=n;i++){
      const t=length*i/n;
      if(projectileWall(s,...point(o,d,t)))return t;
    }
    return null;
  }
  function clear(a,b) {
    const delta=a.map((v,i)=>b[i]-v),len=Math.hypot(...delta);
    return len<eps||wall(a,delta.map(v=>v/len),len)===null;
  }
  function bodies(x,z,r) {
    const list=MB03.bodies(s.loc,x,z,r);list.push(...Wilds.bodies(x,z,r),...(globalThis.MaxxiaRadiant?.combatBodies(x,z,r)??[]));
    const rat=mapFixture('rat');
    if(rat&&present('rat'))list.push({id:'rat',group:'rat',x:rat[1],z:rat[2],
      y:s.loc==='vault'?(vault.heights.rat??0):elevation(s.loc,rat[1],rat[2]),radius:.34,height:.52});
    if(s.loc==='island')for(const n of spatialReagents(x,z,r+.48)){
      if(mi11Alive(n))list.push({id:n.id,group:'reagent',x:n.x,z:n.z,y:islandGround(n.x,n.z),radius:.48,height:1.25});
    }
    return list;
  }
  // Sample a swept sector at impact. Test the centre line first and then
  // progressively wider angles. Rank close contacts by distance on equal aim.
  const samples={};
  for(const [key,[width,up,down]] of Object.entries(profiles)){
    const rays=[];
    const axis=n=>Array.from({length:Math.ceil(n/5)},(_,i)=>Math.min(n,5*(i+1)));
    for(const y of [0,...axis(width),...axis(width).map(v=>-v)]){
      for(const p of [0,...axis(up),...axis(down).map(v=>-v)]){
        if((y/width)**2+(p/(p>0?up:down))**2>1+eps)continue;
        rays.push([y*Math.PI/180,p*Math.PI/180,y*y+p*p]);
      }
    }
    samples[key]=rays.sort((a,b)=>a[2]-b[2]);
  }
  function sweep(eye,yaw,pitch,reach,key,list,trace) {
    // A centre-line wall still gives feedback if there was no actor to test.
    const centre=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)];
    const obstacle=trace(eye,centre,reach);
    const cover=obstacle===null?null:{blocked:true,point:point(eye,centre,obstacle)};
    if(!list.length)return cover;
    let best=null,score=Infinity,blocked=false;
    const origins=[eye];
    if(key!=='spell'&&trace(eye,[0,-1,0],.53)===null)origins.push([eye[0],eye[1]-.53,eye[2]]);
    for(const [dy,dp,cost] of samples[key]){
      if(cost>score)break;
      const aim=pitch+dp;
      if(Math.abs(aim)>Math.PI/2)continue;
      const c=Math.cos(aim),d=[Math.cos(yaw+dy)*c,Math.sin(aim),Math.sin(yaw+dy)*c];
      for(let i=0;i<origins.length;i++){
        const rank=cost+i*36;
        if(rank>score)continue;
        const o=origins[i];
        let hit=null;
        for(const body of list){
          if((body.x-o[0])*Math.cos(yaw)+(body.z-o[2])*Math.sin(yaw)<0)continue;
          const distance=entry(o,d,reach,body);
          if(distance===null)continue;
          const candidate={id:body.id,group:body.group,distance};
          if(nearer(candidate,hit))hit=candidate;
        }
        if(!hit)continue;
        if(trace(o,d,hit.distance)!==null){blocked=true;continue}
        if(rank<score||nearer(hit,best)){
          best={...hit,point:point(o,d,hit.distance),sameSurface:true,lineOfSight:true,inArc:true};
          score=rank;
        }
      }
    }
    return best??cover??(blocked?{blocked:true}:null);
  }
  function pick(reach,key){
    const o=[s.x,cameraY(),s.y],d=[Math.cos(s.a)*Math.cos(pitch),Math.sin(pitch),Math.sin(s.a)*Math.cos(pitch)],a=sweep(o,s.a,pitch,reach,key,bodies(s.x,s.y,reach),wall),v=globalThis.MaxxiaCapsules?.ray(o,d,reach);
    return v&&(!a?.id||v.distance<=a.distance)?v:a;
  }
  function projectile(p,len){
    const o=[p.x,p.y,p.z],d=[p.dx,p.dy,p.dz];
    const a=segment(o,d,len,bodies(p.x+p.dx*len/2,p.z+p.dz*len/2,len/2),wall),v=globalThis.MaxxiaCapsules?.ray(o,d,len);
    return v&&(!a||v.distance<=a.distance+.015)?{...v,kind:'actor'}:a;
  }
  return Object.freeze({wall,bodies,pick,profile,projectile,clear,entry,segment,sweep});
})();
