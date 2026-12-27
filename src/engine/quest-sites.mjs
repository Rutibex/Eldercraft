// GQ04 deterministic, fail-closed planning. No writes happen during selection.
export function planQuestSite(id,at,visited,existing,adapter,seed=824719){
 const hash=v=>{let h=seed>>>0;for(const c of String(v))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
 const occupied=(x,z)=>existing.some(r=>Math.hypot(r.entry[0]-x,r.entry[2]-z)<34);
 for(let i=0;i<100;i++){
  const a=hash(id+':angle:'+i)/4294967296*2*Math.PI,d=400+(hash(id+':distance:'+i)%280),x=Math.floor(at[0]+Math.cos(a)*d),z=Math.floor(at[2]+Math.sin(a)*d);
  if(occupied(x,z)||adapter.reserved(x,z))continue;
  let blocked=false;for(let X=x-12;X<=x+12;X++)for(let Z=z-12;Z<=z+12;Z++){if(visited[Math.floor(X/64)+','+Math.floor(Z/64)]||adapter.edited(X,Z)){blocked=true;break}}if(blocked)continue;
  const hs=[];for(let X=x-4;X<=x+4;X+=2)for(let Z=z-4;Z<=z+4;Z+=2){const p=adapter.info(X,Z);if(!p||!Number.isFinite(p.height)||p.height<3||p.water>=p.height-.4){blocked=true;break}hs.push(p.height)}if(blocked||!hs.length||Math.max(...hs)-Math.min(...hs)>2.4)continue;
  const y=Math.ceil(Math.max(...hs));return {id:'questsite.'+id,name:'Lost Survey Station '+(hash(id)%10000).toString().padStart(4,'0'),entry:[x+.5,y,z-3.5],origin:[x-3,y,z-3],box:[x-5,y-4,z-5,x+6,y+6,z+6],category:'ruin',layer:'surface',tier:'minor',monsters:[]};
 }return null
}
export function surveyWrites(site,ids,read){const [X,Y,Z]=site.origin,x=X+3,z=Z+3,y=Y,rows=[],set=(X,Y,Z,v)=>{if(read(X,Y,Z)!==v)rows.push([X,Y,Z,v])};
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  for(let h=-3;h<-1;h++){if(read(x+i,y+h,z+j)===ids.air)set(x+i,y+h,z+j,ids.flagstone)}
  set(x+i,y-1,z+j,ids.flagstone);
  for(let h=0;h<5;h++){
   let material=ids.air;
   if(Math.abs(i)===3&&Math.abs(j)<=3||Math.abs(j)===3&&Math.abs(i)<=3){if(!(j===-3&&Math.abs(i)<=1&&h<3)&&h<3)material=ids.flagstone;if(h===3&&Math.abs(i)<=3&&Math.abs(j)<=3)material=ids.masonry_slab_0??ids.flagstone}
   if(h===4&&Math.abs(i)===3&&Math.abs(j)===3)material=ids.flagstone;
   if(h===3&&j===-3&&Math.abs(i)===1)material=ids.flagstone;
   set(x+i,y+h,z+j,material);
  }
 }
 return rows
}
