import {coordinateHash} from './imperial-terrain.mjs'
// Assign landmarks after the street grid. No new reservations or placement failures.
export function provincial(g,types){
 const d=g.districts
 for(const town of d.towns){
  const n=g.nodes[town.index]
  if(n.kind==='poi')continue
  const local=types.filter(t=>!t.provinces||t.provinces.includes(n.province))
  const styles=local.filter(t=>t.role==='gallery')
  const lots=d.lots.slice(town.first,town.first+town.count)
  const hash=l=>coordinateHash(g.seed,l.x,9,l.z,990)
  const ordered=lots.slice().sort((a,b)=>hash(a)-hash(b))
  const look=styles[0]
  if(look)town.style=look.style
  const free=l=>!l.special&&!d.types[l.type].maxCopies&&!d.types[l.type].site&&!d.types[l.type].guildOffice
  // Paired galleries always share their local U axis. +U is east or south.
  let pairs=n.kind==='capital'?3:n.kind==='town'?1:0
  if(look)for(const a of ordered){
   if(!pairs||!free(a))continue
   const b=lots.find(l=>free(l)&&((l.x===a.x+18&&l.z===a.z)||(l.z===a.z+18&&l.x===a.x)))
   if(!b)continue
   const t=styles[hash(a)%styles.length]
   for(const l of [a,b])Object.assign(l,{type:t.id,special:'gallery',turn:a.x===b.x?3:0,span:l===a?1:-1})
   pairs--
  }
  for(const role of ['estate','ruin']){
   const options=local.filter(t=>t.role===role)
   if(!options.length)continue
   const l=ordered.filter(free).sort((a,b)=>Math.hypot(b.x-n.x,b.z-n.z)-Math.hypot(a.x-n.x,a.z-n.z))[0]
   if(l)Object.assign(l,{type:options[hash(l)%options.length].id,special:role,weather:hash(l)%997})
  }
 }
 return g
}
export function roofRise(style,u,v,w,f,b){
 const a=w+1-Math.abs(u),d=Math.min(v+f+1,b+1-v),m=Math.min(a,d)
 switch(style){
  case 'cap':return m<2?0:2+Math.floor(m/3)
  case 'swept':return Math.max(0,Math.floor(a*.75))+(m===0?1:0)
  case 'battlement':return m===0&&(u+v)%2===0?1:0
  case 'saw':return ((u+w+1)%4)
  case 'pyramid':return m
  case 'dome':return Math.floor(Math.sqrt(Math.max(0,(w+1)**2-u*u-v*v))*.7)
  case 'spire':return Math.max(0,2*m-w)
  case 'steep':return a
  case 'hip':return Math.floor(m*.7)
  case 'crystal':return Math.max(0,Math.floor((w+1-Math.abs(u)-Math.abs(v))*.9))
  case 'lantern':return m>=3?4:m===2?1:0
  default:return Math.floor(a/2)
 }
}
export function gallery(q,I,set,sculpt=false){
 const {b,u,v}=q,{type,lot}=b
 const side=Math.abs(u),depth=Math.abs(v),outer=Math.max(side,depth),levels=type.levels
 const wall=I[type.wall],trim=I[type.style==='battlement'?'brick':'timber'],roof=levels*4
 const walk=u*lot.span>=6&&depth<=2
 if(!sculpt&&outer<=7){
  const h=roof+roofRise(type.style,u,v,6,6,6)
  for(let k=roof-1;k<h;k++)set(k,k===roof-1?I.planks:trim)
  set(h,I[type.roof])
 }
 if(outer<=6){
  set(-1,I.flagstone)
  for(let f=0;f<levels;f++){
   const floor=f*4
   const stair=(f===0?-3:3)
   const hole=f>0&&u===(f===1?-3:3)&&v>=-4&&v<=3
   if(f&&!hole)set(floor-1,I.planks)
   if(outer===6){
    const opening=(!f&&u===0&&v===-6)||(f===1&&walk&&depth<2)
    for(let j=0;j<3;j++){
     const post=side===depth||(side===6?v:u)%3===0
     const id=opening&&j<2?f?I.air:I['planks_thin_wall_'+lot.turn]:post?trim:j===1||j===2&&type.style==='lantern'?I.glass:wall
     set(floor+j,id)
    }
    set(floor+3,trim)
   }else if(f<levels-1&&u===stair&&v>=-4&&v<=3){
    const rise=(v+5)/2
    for(let j=0;j<Math.floor(rise);j++)set(floor+j,I.planks)
    if(rise%1)set(floor+Math.floor(rise),I.planks_slab_0)
   }else if(!hole){
    if(!f){
     if(q.item==='k'){set(0,I.planks);set(1,I.timber)}
     if(q.item==='c')set(0,I.timber)
     if(q.item==='t')set(0,I.planks_slab_1)
     if(q.item==='s')set(0,I.planks_stair_0)
    }else if(side===5&&depth===4){set(floor,I.timber);set(floor+1,I.planks)}
    else if(u===0&&depth===3)set(floor,I.planks_slab_1)
   }
  }
 }
 if(walk){
  set(3,I.planks)
  if(outer>6&&depth===2)set(4,I.planks_slab_0)
 }
}
export function ruin(q,I,set){
 const {b,u,v,inside,item}=q
 if(!inside)return
 const {front,back,width,lot,type}=b,side=Math.abs(u)
 const dice=coordinateHash(lot.weather,u,0,v,3)
 set(-1,dice%6?I.flagstone:I.gravel)
 if(q.door){for(let y=0;y<2;y++)set(y,I['planks_thin_wall_'+lot.turn]);return}
 if(side===1&&v===-front){for(let y=0;y<3;y++)set(y,I.timber);return}
 if(q.entry||u===0)return
 const wall=side===width||v===-front||v===back||item==='#'
 if(wall){
  const broken=(u>0)===(lot.weather%2===0)
  const h=broken?dice%3:2+dice%3
  for(let j=0;j<h;j++)set(j,j===h-1?I.rubble:I[type.wall])
  if(!broken&&h===4)set(4,I[type.roof])
 }else if(item==='c')set(0,I.timber)
 else if(item==='t')set(0,I.planks_slab_1)
 else if(dice%5===0)set(0,I.rubble)
 else if(item==='b')set(0,I.planks_slab_0)
}
