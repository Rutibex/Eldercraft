import {baType,compileArchitecture,architectureColumn,stampArchitectColumn} from './architect.mjs?v=RL08B';
import {joinery} from './joinery.mjs'
import {markerId,markersOf,DIRS} from './aetherstone.mjs?v=BL09'
import {gallery,ruin,roofRise} from './provincial.mjs'
// The floor plan looks inward from the street. Local +V always points indoors.
const dirs=[[1,0],[0,-1],[-1,0],[0,1]]
const material={b:'planks_slab_0',c:'timber',t:'planks_slab_1',s:'planks_stair_0',k:'planks',h:'brick',r:'timber'}
const colors={homes:'planks',market:'tile',craft:'flagstone',civic:'limestone'}
const sq=(x,z)=>Math.max(Math.abs(x),Math.abs(z))
// Native centred panel 4 spans Z (thin along X); panel 5 spans X
// (thin along Z). Align the long axis with the floor-plan wall run.
export function partitionMaterial(plan,i,j,turn){
 const horizontal=plan[j]?.[i-1]==='#'||plan[j]?.[i+1]==='#'
 const vertical=plan[j-1]?.[i]==='#'||plan[j+1]?.[i]==='#'
 // A junction needs a solid joining cell; a panel with only one axis
 // cannot reach both arms. Only this otherwise rare joint is full-depth.
 if(horizontal&&vertical)return 'planks'
 // A single pier at the end of a row, separated by a doorway, still
 // belongs to that row. A lone mark in a column is longitudinal.
 const across=horizontal||!vertical&&(plan[j]?.split('#').length??0)>2
 return 'planks_panel_'+(4+((turn+(across?1:0))%2))
}
function previousPartitionMaterial(plan,i,j,turn){
 const across=plan[j]?.[i-1]==='#'||plan[j]?.[i+1]==='#'
 return 'planks_panel_'+(4+((turn+(across?0:1))%2))
}

export function localLot(lot,type){
 type=baType(lot,type);
 const [ux,uz]=dirs[lot.turn],vx=-uz,vz=ux
 const width=(type.plan[0].length+1)/2,front=Math.floor((type.plan.length+1)/2),back=type.plan.length+1-front
 return {lot,type,width,front,back,ux,uz,vx,vz,wings:lot.wings||[],door:[lot.x-vx*front,lot.z-vz*front]}
}
export function fittings(graph,progress=()=>{}){
 const d=graph.districts,rows=d.fixtures=[]
 function install(n,l){
  if(l.ba){const bp=compileArchitecture(l,d.types[l.type],n);rows.push(...bp.fixtures);return}
  const b=localLot(l,d.types[l.type]),dir=[2,0,3,1][l.turn]
  rows.push([b.door[0],n.y,b.door[1],'wooddoor',dir])
  if(b.type.guildOffice){const labels={academy:"Witches' Academy\nAdmissions Office",arms:'Imperial Arms Company\nRecruiting Hall',unseen:'Quiet Exchange',veiled:'Candle Registry'};const label=labels[b.type.guildOffice];
   if(label)rows.push([b.door[0]+2*b.ux-2*b.vx,n.y,b.door[1]+2*b.uz-2*b.vz,'sign',dir,{text:label}])
  }
  if(d.interiorVersion&& !['gallery','ruin'].includes(l.special)){
   const kinds={c:'storage',t:'table',s:'chair',k:'bookcase',h:'cookingFire',r:'barrel'}
   const plan=b.type.plan,at=(i,j)=>{const u=i+1-b.width,v=j+1-b.front;return [l.x+u*b.ux+v*b.vx,n.y,l.z+u*b.uz+v*b.vz]}
   const reserved=new Set((b.type.machines||[]).map(([i,j])=>i+','+j)),stations=new Set((b.type.stations||[]).map(a=>a.join(',')))
   for(let j=0;j<plan.length;j++)for(let i=0;i<plan[j].length;i++){
    const c=plan[j][i],k=i+','+j;if(reserved.has(k))continue;
    if(kinds[c])rows.push([...at(i,j),kinds[c],dir]);
    // Only use adjacent bed symbols, not an aisle or a resident station.
    if(c==='b'){
     const pair=[[i+1,j,b.ux,b.uz],[i,j+1,b.vx,b.vz]].find(([I,J])=>plan[J]?.[I]==='b'&&!reserved.has(I+','+J)&&!stations.has(I+','+J));
     if(pair){const [I,J,dx,dz]=pair,facing=DIRS.findIndex(a=>a[0]===dx&&a[2]===dz);rows.push([...at(i,j),'bed',facing]);reserved.add(I+','+J)}
    }
   }
   // Wall-bound sconces above empty cells (no obstruction at foot height).
   for(const i of [1,plan[0].length-2]){
    const j=0;if(plan[j]?.[i]==='.'&&!reserved.has(i+','+j)&&!stations.has(i+','+j)){
     const mount=DIRS.findIndex(a=>a[0]===-b.vx&&a[2]===-b.vz),p=at(i,j);p[1]+=2;rows.push([...p,'walltorch',dir,{mount},true])
    }
   }
  }
  if(d.urbanVersion===1)for(const w of l.wings||[]){
   const v=[w.from+1,w.to-1].find(v=>v!==w.door);if(v===undefined)continue;
   const u=w.side*(b.width+2),x=l.x+u*b.ux+v*b.vx,z=l.z+u*b.uz+v*b.vz;
   rows.push([x,n.y,z,b.type.district==='market'?'barrel':b.type.district==='civic'?'bookcase':'table',dir])
  }
  for(const [i,j,kind] of b.type.machines||[]){
   const u=i+1-b.width,v=j+1-b.front
   rows.push([l.x+u*b.ux+v*b.vx,n.y,l.z+u*b.uz+v*b.vz,kind,dir])
  }
 }
 for(const t of d.towns){const n=graph.nodes[t.index];if(n.kind==='capital')progress('Furnishing '+n.name);for(const l of d.lots.slice(t.first,t.first+t.count))install(n,l)}
 for(const n of d.remnants||[])install(n,n.lot)
 return graph
}
export class Streets{
 constructor(graph){
  this.tiles=new Map();this.retrofitCache=new WeakMap();this.architectCache=new Map();this.bridgeTiles=new Map();for(const r of graph.districts.baBridges??[]){const [x,z]=r.a,[X,Z]=r.b;for(let cx=Math.floor((Math.min(x,X)-1)/16);cx<=Math.floor((Math.max(x,X)+1)/16);cx++)for(let cz=Math.floor((Math.min(z,Z)-1)/16);cz<=Math.floor((Math.max(z,Z)+1)/16);cz++){const k=cx+','+cz;if(!this.bridgeTiles.has(k))this.bridgeTiles.set(k,[]);this.bridgeTiles.get(k).push(r)}}
  this.sculpt=!!graph.districts.fixtures
  this.rich=graph.terrainVersion===6
  this.devices=new Map();this.parts=new Map();this.interior=graph.districts.interiorVersion>=1;this.previousPanels=graph.districts.interiorVersion===1
  for(const row of graph.districts.fixtures||[]){
   if(row[7]==='BA')continue; // new architecture stamps these from its bounded blueprint cache
   const [x,y,z]=row
   this.devices.set(x+','+z,row)
   if(this.interior){const [,,,kind,dir,cfg,lit]=row;for(const [X,Y,Z,id] of markersOf({p:[x,y,z],kind,dir,mount:5,value:lit?15:0,...cfg})){const k=X+','+Z;if(!this.parts.has(k))this.parts.set(k,[]);this.parts.get(k).push([Y,id,kind])}}
  }
  const {types,lots,towns}=graph.districts
  for(const n of graph.districts.remnants||[]){
   const single=localLot(n.lot,types[n.lot.type])
   for(let x=Math.floor((n.x-8)/16);x<=Math.floor((n.x+8)/16);x++)
    for(let z=Math.floor((n.z-8)/16);z<=Math.floor((n.z+8)/16);z++){
     const key=x+','+z
     if(!this.tiles.has(key))this.tiles.set(key,[])
     this.tiles.get(key).push({n,r:8,single})
    }
  }
  for(const t of towns){
   const n=graph.nodes[t.index],plots=new Map()
   for(const l of lots.slice(t.first,t.first+t.count))plots.set(l.x+','+l.z,localLot(l,types[l.type]))
   const town={n,plots,r:t.radius,style:t.style,urban:t.urban===true,reservations:(graph.districts.guildReservations||[]).filter(q=>q.node===n.id).map(q=>q.area)}
   if(town.urban){
    town.lotTiles=new Map();town.paving=new Map();
    for(const [z,x0,x1,kind] of t.paving||[]){const k=n.z+z;if(!town.paving.has(k))town.paving.set(k,[]);town.paving.get(k).push([n.x+x0,n.x+x1,kind])}
    for(const b of plots.values()){
     const l=b.lot,reach=Math.max(b.width+1,...b.wings.map(w=>b.width+w.depth+1),b.front+2,b.back+1,l.special==='gallery'||l.special==='estate'?9:0)
     for(let x=Math.floor((l.x-reach)/16);x<=Math.floor((l.x+reach)/16);x++)for(let z=Math.floor((l.z-reach)/16);z<=Math.floor((l.z+reach)/16);z++){
      const k=x+','+z;if(!town.lotTiles.has(k))town.lotTiles.set(k,[]);town.lotTiles.get(k).push(b)
     }
    }
   }
   for(let x=Math.floor((n.x-t.radius)/16);x<=Math.floor((n.x+t.radius)/16);x++)
    for(let z=Math.floor((n.z-t.radius)/16);z<=Math.floor((n.z+t.radius)/16);z++){
     const key=x+','+z
     if(!this.tiles.has(key))this.tiles.set(key,[])
     this.tiles.get(key).push(town)
    }
  }
 }
 architecture(l,t,n){if(!l.ba)return null;let bp=this.architectCache.get(l);if(bp){this.architectCache.delete(l);this.architectCache.set(l,bp);return bp}bp=compileArchitecture(l,t,n);this.architectCache.set(l,bp);while(this.architectCache.size>48)this.architectCache.delete(this.architectCache.keys().next().value);return bp}
 // Saved district plans predate the lighting retrofit. Query the
 // same compiled, lazily generated blueprint used to stamp terrain rather
 // than rebuilding the whole city or relying on stale fixture lists.
 retrofitLights(x,y,z,r=45){
  const seen=new Set(),out=[];
  for(let i=Math.floor((x-r)/16);i<=Math.floor((x+r)/16);i++)for(let j=Math.floor((z-r)/16);j<=Math.floor((z+r)/16);j++){
   const k=i+','+j;for(const t of this.tiles.get(k)??[]){
    const lots=t.single?[t.single]:t.urban?t.lotTiles.get(k)??[]:[...t.plots.values()];
    for(const b of lots){if(seen.has(b.lot)||!b.lot.ba||Math.hypot(b.lot.x-x,b.lot.z-z)>r+32)continue;seen.add(b.lot);
     let rows=this.retrofitCache.get(b.lot);if(!rows){rows=this.architecture(b.lot,b.type,t.n).fixtures.filter(f=>f[8]==='RL08B');this.retrofitCache.set(b.lot,rows)}for(const f of rows)if(Math.hypot(f[0]-x,f[1]-y,f[2]-z)<r)out.push(f);
    }
   }
  }
  return out;
 }
 at(x,z){
  const towns=this.tiles.get(Math.floor(x/16)+','+Math.floor(z/16))
  if(!towns)return
  for(const {n,r,plots,style,single,reservations,urban,lotTiles,paving} of towns){
   const dx=x-n.x,dz=z-n.z
   if(sq(dx,dz)>r)continue
   const surface=urban?paving.get(z)?.find(([a,b])=>x>=a&&x<=b)?.[2]:undefined,reserved=reservations?.some(a=>x>=a[0]&&z>=a[1]&&x<a[2]&&z<a[3]);
   let b,u,v,wing,main,opening
   if(urban){
    const candidates=lotTiles.get(Math.floor(x/16)+','+Math.floor(z/16))||[];
    let best=null,score=Infinity;
    for(const a of candidates){
     const U=(x-a.lot.x)*a.ux+(z-a.lot.z)*a.uz,V=(x-a.lot.x)*a.vx+(z-a.lot.z)*a.vz,
       side=Math.abs(U),core=side<=a.width&&V>=-a.front&&V<=a.back,
       annex=a.wings.find(w=>U*w.side>a.width&&U*w.side<=a.width+w.depth+1&&V>=w.from-1&&V<=w.to+1),
       special=a.lot.special==='gallery'&&side<=9&&Math.abs(V)<=7||a.lot.special==='estate'&&side<=7&&Math.abs(V)<=4,
       near=side<=a.width+1&&V>=-a.front-(a.type.guildOffice?2:1)&&V<=a.back+1;
     if(!core&&!annex&&!special&&!near)continue;
     const rank=core?0:annex&&side<=a.width+annex.depth&&V>=annex.from&&V<=annex.to?1:2;
     const d=rank*100+Math.hypot(U,V);if(d<score){score=d;best=[a,U,V,annex,core]}
    }
    if(best)[b,u,v,wing,main]=best;
   }else{
    const X=single?n.x:n.x+Math.floor(dx/18)*18+9,Z=single?n.z:n.z+Math.floor(dz/18)*18+9;b=single||plots.get(X+','+Z);
    if(b){u=(x-X)*b.ux+(z-Z)*b.uz;v=(x-X)*b.vx+(z-Z)*b.vz;main=Math.abs(u)<=b.width&&v>=-b.front&&v<=b.back}
   }
   if(!b)return {n,dx,dz,reserved,urban,surface}
   const {front,back,width,type,lot}=b
   const architecture=lot.ba?this.architecture(lot,type,n):null;const inside=architecture?!!architectureColumn(architecture,u,v):main||!!(wing&&Math.abs(u)<=width+wing.depth&&v>=wing.from&&v<=wing.to)
   const door=u===0&&v===-front
   const entry=u===0&&v<=1-front
   const item=main&&!entry?type.plan[v+front-1]?.[u+width-1]:null
   opening=main&&b.wings.some(w=>u===w.side*width&&v===w.door);
   return {n,dx,dz,b,u,v,inside,door,entry,item,style:lot.roofStyle??style,urban,surface,wing,opening,architecture}
  }
 }
 // A narrowly scoped compatibility record for a GF02C archive. Player
 // deltas are applied after this generated layout, so edits are preserved.
 panelMigration(x,y,z,I){
  if(!this.previousPanels)return null;
  const q=this.at(x,z);if(!q?.inside||q.item!=='#'||!q.b)return null;
  const {n,b,u,v}=q,{type,lot,width,front,back}=b,height=type.district==='civic'?5:4;
  if(['gallery','ruin'].includes(lot.special)||Math.abs(u)===width||v===-front||v===back||y<n.y||y>=n.y+height-1)return null;
  if(lot.special==='estate'&&Math.abs(u)>=5&&Math.abs(u)<=7&&Math.abs(v)<=4)return null;
  if((this.parts.get(x+','+z)||[]).some(([Y])=>Y===y))return null;
  const i=u+width-1,j=v+front-1,before=I[previousPartitionMaterial(type.plan,i,j,lot.turn)],after=I[partitionMaterial(type.plan,i,j,lot.turn)];
  return before===after?null:{before,after};
 }
 graded(q,road){
  if(!q)return false;if(!this.rich||q.b||q.reserved||road)return true;
  if(q.urban)return q.surface===1||q.surface===2||sq(q.dx,q.dz)<=3;
  const {dx,dz,n}=q,lane=Math.min(Math.abs(dx-18*Math.round(dx/18)),Math.abs(dz-18*Math.round(dz/18)));
  const ax=Math.abs(Math.abs(dx)%18-9),az=Math.abs(Math.abs(dz)%18-9);
  // Leave unused blocks as real parks with their terrain and vegetation;
  // retain street lanes, station plaza and the little paved courts.
  return lane<=2||(!n.lot&&sq(dx,dz)<=3)||Math.max(ax,az)<=4
 }
 build(base,cx,cy,cz,I,tile,roads){
  const y0=cy*16
  let out=base
  for(let i=0;i<256;i++){
   const x=cx*16+i%16,z=cz*16+(i>>4),q=this.at(x,z)
   if(!q||!this.graded(q,roads?.get(i)))continue
   const {n,dx,dz,b,u,v,item,door,inside,entry}=q
   const bed=Math.floor(tile.v[i%16+17*(i>>4)]/8)
   const floor=n.y,lower=Math.min(floor+(q.architecture?.minY??-3)-1,bed-2),upper=Math.max(floor+(q.architecture?.maxY??22)+1,bed+26)
   if(y0>upper||y0+15<lower)continue
   if(typeof out==='number')out=(base>65535?new Uint32Array(4096):new Uint16Array(4096)).fill(base)
   const set=(h,id)=>{const j=floor+h-y0;if(j>=0&&j<16){if(id>65535&&out instanceof Uint16Array)out=new Uint32Array(out);out[i+256*j]=id}}
   for(let h=Math.max(y0,lower);h<=Math.min(y0+15,upper);h++)set(h-floor,h<floor?I.masonry:I.air)
   const road=roads?.get(i),lane=Math.min(Math.abs(dx-18*Math.round(dx/18)),Math.abs(dz-18*Math.round(dz/18)))
   const plaza=!inside&&!n.lot&&sq(dx,dz)<=3
   set(-1,q.urban?(plaza||road?I.flagstone:q.surface===2?I.tile:q.surface===1?I.gravel:I.grass):n.lot?I.grass:plaza||road||lane<=1?I.flagstone:entry||lane<=2?I.gravel:I.grass)
   if(plaza){
    if(dx===2&&!dz){set(0,I.timber);set(1,I.timber);set(2,I.brick)}
    continue
   }
   if(q.reserved){set(-1,I.flagstone);continue}
   if(q.architecture){stampArchitectColumn(q.architecture,u,v,I,set,y0-floor,y0+15-floor);continue}
   if(!b){
    if(q.urban)continue;
    // The centre of an unused block becomes a small paved court with seating.
    const ax=Math.abs(Math.abs(dx)%18-9),az=Math.abs(Math.abs(dz)%18-9)
    if(!road&&Math.max(ax,az)<=4){
     set(-1,I.limestone)
     if(ax===3&&az<=1)set(0,I.planks_slab_0)
     if(Math.max(ax,az)===1)set(0,I.masonry_slab_0)
     if(!ax&&!az){set(0,I.brick);set(1,I.planks_post_0);set(2,I.slate_slab_0)}
    }
    continue
   }
   try{
   const {front,back,width,type,lot}=b
   const side=Math.abs(u),outer=side===width||v===-front||v===back
   if(lot.special==='gallery'){gallery(q,I,set,this.sculpt);continue}
   if(lot.special==='ruin'){ruin(q,I,set);continue}
   if(lot.special==='estate'&&side>=5&&side<=7&&Math.abs(v)<=4){
    set(-1,side===6?I.water:side===5?I.dirt:I.masonry)
    if(side===7&&v%2===0)set(0,I.planks_post_0)
    continue
   }
   const height=lot.height??(type.district==='civic'?5:4)
   const roof=this.sculpt?height:height+roofRise(q.style,u,v,width,front,back)
   // An actual connected side wing with a lower roof, usable floor, glazing
   // and an arch passage cut through the main wall (not a decorative mesh).
   if(q.wing){
    const w=q.wing,k=Math.abs(u)-width,d=Math.min(w.depth,k),h=3+Math.floor((w.depth-d)/2),pitch=((4-lot.turn)+(w.side>0?2:0))%4
    set(h,I[type.roof+'_half_ramp_'+((w.depth-d)%2?'high':'low')+'_'+pitch]??I[type.roof])
    if(inside){
     set(-1,I[colors[type.district]]);
     const edge=k===w.depth||v===w.from||v===w.to;
     if(edge)for(let j=0;j<h;j++){
      const corner=k===w.depth&&(v===w.from||v===w.to),r=((4-lot.turn)+(w.side>0?(v===w.from?0:1):(v===w.from?3:2)))%4;
      set(j,corner&&w.rounded?(I[type.wall+'_rounded_corner_'+r]??I[type.wall]):j===h-1||corner?I.timber:j===1&&k===w.depth&&(v-w.from)%2===0?I.glass:I[type.wall])
     }
     else if(v%2===0)set(h-1,I['timber_joist_'+(2+lot.turn%2)]??I.timber_slab_1)
    }continue
   }

   if(!this.sculpt&&side<=width+1&&v>=-front-1&&v<=back+1){
    set(roof,I[type.roof])
    if(side<=width){
     set(roof-1,I.timber)
     if(q.style&&roof>height)for(let j=height-1;j<roof-1;j++)set(j,j===height-1?I.planks:I.timber)
    }
   }
   if(!inside){
    if(v===-front-1&&side<=2){
     if(type.district==='market')set(2,side%2?I.tile_slab_0:I.plaster_slab_0??I.limestone_slab_0)
     if(type.district==='civic'&&side===2)for(let h=0;h<height;h++)set(h,I.limestone)
     if(type.district==='homes'&&side===2)set(0,I.planks_slab_0)
    }
    continue
   }
   set(-1,I[colors[type.district]])
   if(outer){
    const frame=side===width&&(v===-front||v===back)||side===1&&v===-front
    const pane=side===width?(v+front)%3===2:side%3===2
    for(let h=0;h<roof;h++){
     const wall=frame||h===height-1||h===roof-1?I.timber:pane&&(h===1||h===2)?I.glass:I[type.wall]
     set(h,q.opening&&h<2?I.air:q.opening&&h===2?I[type.wall+'_pointed_arch_'+(lot.turn%2)]??wall:door&&h<2?I['planks_thin_wall_'+lot.turn]:wall)
    }
    continue
   }
   if(this.interior){
    if(type.district!=='homes'&&(side===width-1||v===back-1||v===1-front))set(-1,I[type.district==='market'?'flagstone':'tile']);
    if(v%3===0)set(height-2,I['timber_joist_'+(2+(lot.turn%2))]??I.timber_slab_1);
    if(item==='#'){const name=partitionMaterial(type.plan,u+width-1,v+front-1,lot.turn);for(let h=0;h<height-1;h++)set(h,I[name]);continue}
    if(this.parts.has(x+','+z)&&this.parts.get(x+','+z).some(([Y])=>Y===floor))continue;
   }
   if(item==='#'){for(let h=0;h<height;h++)set(h,I.planks);continue}
   if(!material[item])continue
   set(0,item==='s'?I['planks_stair_'+lot.turn]:I[material[item]])
   if(item==='k'){set(1,I.timber);set(2,I.planks_slab_0)}
   if(item==='c')set(1,I.planks_quarter_slab_0)
   if(item==='h'){for(let h=1;h<=roof+1;h++)set(h,h===1?I.masonry:I.brick)}
   if(item==='r')set(1,I.timber_slab_0??I.planks_slab_0)
   }finally{
   if(this.sculpt){
    const device=this.devices.get(x+','+z)
    if(this.interior){
     const parts=this.parts.get(x+','+z)||[];
     if(parts.some(([Y,,kind])=>Y===floor&&kind==='wooddoor')){
      set(-1,I.flagstone);set(0,I.air);set(1,I.air);
      const base=b.lot.special==='gallery'?b.type.levels*4:b.lot.height??(b.type.district==='civic'?5:4);
      for(let j=2;j<base;j++)set(j,j===2||j%4===3?I.timber:I[b.type.wall])
     }
     if(!q.wing)joinery(q,I,set);
     for(const [Y,id,kind] of parts)set(Y-floor,id);
     // A shallow stone fire surround above the native hearth.
     if(item==='h'&&parts.some(([Y])=>Y===floor))set(1,I.brick_cornice_0??I.brick_slab_1)
    }else if(device){
     const [,,,kind]=device
     for(let j=0;j<3;j++)set(j,I.air)
     set(-1,kind==='wooddoor'?I.flagstone:I.masonry)
     set(0,markerId(kind))
     if(kind==='wooddoor'){
      set(1,markerId(kind,0,1))
      if(b.lot.special!=='ruin'){
       const base=b.lot.special==='gallery'?b.type.levels*4:b.type.district==='civic'?5:4
       for(let j=2;j<base;j++)set(j,j===2||j%4===3?I.timber:I[b.type.wall])
      }else set(2,I.timber)
     }
    }
    if(!this.interior)joinery(q,I,set)
   }
   }
  }
  for(const r of this.bridgeTiles.get(cx+','+cz)??[]){
   if(y0>r.y+4||y0+15<r.y-3)continue;
   const [x,z]=r.a,[X,Z]=r.b,len=Math.abs(X-x)+Math.abs(Z-z);
   if(typeof out==='number')out=(out>65535?new Uint32Array(4096):new Uint16Array(4096)).fill(out);
   const set=(X,Y,Z,id)=>{if(Math.floor(X/16)!==cx||Math.floor(Z/16)!==cz||Y<y0||Y>=y0+16)return;out[(X-cx*16)+16*((Z-cz*16)+16*(Y-y0))]=id};
   for(let i=1;i<len;i++)for(let s=-1;s<=1;s++){const X=x+r.dx*i-r.dz*s,Z=z+r.dz*i+r.dx*s;
    set(X,r.y-1,Z,I.planks);for(let h=0;h<3;h++)set(X,r.y+h,Z,Math.abs(s)===1&&h===0?I['planks_panel_'+(r.dx?5:4)]:I.air);
    if(Math.abs(s)===1&&(i%5===0||i===1||i===len-1)){set(X,r.y-2,Z,I.timber_corbel_0);set(X,r.y+1,Z,I.timber_post_0);set(X,r.y+2,Z,I.timber_beam_5)}
   }
  }
  return out
 }
}
