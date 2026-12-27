// UW09–UW12: native multi-room Atlas complexes, volumetric reservations,
// canonical sector sockets, walkable connector runs, and themed occupation.
import {UW_ATLAS} from './uw-atlas-data.mjs';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),key=(x,y,z)=>x+','+y+','+z;
const hash=(...a)=>{let h=2166136261;for(const c of a.join(':'))h=Math.imul(h^c.charCodeAt(0),16777619);return (h^(h>>>16))>>>0};
const dist=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const rot=(x,z,r)=>r===0?[x,z]:r===1?[-z,x]:r===2?[-x,-z]:[z,-x];
const rectOverlap=(a,b,p=0)=>a[0]-p<=b[2]&&a[2]+p>=b[0]&&a[1]-p<=b[3]&&a[3]+p>=b[1];
const themes={
 heartlands:['temple','crypt','settlement','palace','library','archive'],mycoria:['cavern','botanical','lair','settlement','organic'],gloamweald:['crypt','cavern','temple','botanical'],rustlands:['mine','industry','prison','military'],ironspine:['fortress','mine','industry','technology'],saurath:['lair','cavern','temple','geology'],amber:['settlement','botanical','lair','technology'],sepulchral:['crypt','temple','prison','planar'],pale:['fortress','crypt','mine','geology'],isles:['cavern','settlement','temple','waterway'],violet:['technology','planar','industry','temple'],aether:['planar','temple','palace','technology']
};
export const UW_ATLAS_COUNTS=Object.freeze({total:UW_ATLAS.length,cores:UW_ATLAS.filter(t=>t.kind==='core').length,wings:UW_ATLAS.filter(t=>t.kind!=='core').length});
// Atlas +V points north; input native shapes already use world -Z convention.
// Rotate positions and the actual shape orientation together.
export function transformTemplate(t,r,x,z,y){
 const corners=[rot(t.bounds[0][0],-t.bounds[0][2],r),rot(t.bounds[0][0],-t.bounds[1][2],r),rot(t.bounds[1][0],-t.bounds[0][2],r),rot(t.bounds[1][0],-t.bounds[1][2],r)];
 const lo=[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1]))],hi=[Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))];
 const point=([u,h,v])=>{const p=rot(u,-v,r);return [x+p[0]-lo[0],y+h-t.entry[1],z+p[1]-lo[1]]};
 return {t,r,x,z,y,point,box:[x,z,x+hi[0]-lo[0],z+hi[1]-lo[1]],height:[y+t.bounds[0][1]-t.entry[1],y+t.bounds[1][1]-t.entry[1]],entry:point(t.entry)};
}
function shaftBox(c){return [c.x-10,c.z-10,c.x+10,c.z+10]}
export function chooseCores(X,Z,reserved,seed,province,level){
 const options=[[14,14],[113,113],[14,113],[113,14],[14,64],[113,64],[64,14],[64,113],[25,25],[102,102]].map(([x,z])=>({x:X+x,z:Z+z}));
 const picked=[];for(let i=0;i<2;i++){const viable=options.filter(c=>![...reserved,...picked].some(p=>Math.hypot(c.x-p.x,c.z-p.z)<25));viable.sort((a,b)=>hash(seed,X,Z,i,a.x,a.z)-hash(seed,X,Z,i,b.x,b.z));picked.push(viable[0]??{x:X+(i?113:14),z:Z+64})}return picked;
}
function place(t,X,Z,y,occupied,seed,preferCentre){
 let best=null,bestScore=Infinity;
 for(let r=0;r<4;r++){const bare=transformTemplate(t,r,0,0,y),w=bare.box[2],d=bare.box[3];if(w>111||d>111||bare.height[0]<y-22||bare.height[1]>y+21)continue;
  for(let x=X+7;x+w<=X+120;x+=4)for(let z=Z+7;z+d<=Z+120;z+=4){const b=[x,z,x+w,z+d];if(occupied.some(o=>rectOverlap(o,b,6)))continue;
   const centre=Math.hypot(x+w/2-X-64,z+d/2-Z-64),score=(preferCentre?centre*.7:-centre*.08)+(hash(seed,t.id,r,x,z)%1000)/140;
   if(score<bestScore){bestScore=score;best=transformTemplate(t,r,x,z,y)}
  }
 }return best
}
// Route over a compressed rectilinear visibility graph around all reserved
// volumes. No per-voxel path search and no carving through borrowed rooms.
export function exteriorRoute(a,b,obstacles,X,Z,seed){
 if(a[0]===b[0]&&a[1]===b[1])return [a];
 const clear=(x,z)=>!obstacles.some(o=>x>=o[0]&&x<=o[2]&&z>=o[1]&&z<=o[3]);
 const segment=(p,q)=>!obstacles.some(o=>p[0]===q[0]?p[0]>=o[0]&&p[0]<=o[2]&&Math.max(p[1],q[1])>=o[1]&&Math.min(p[1],q[1])<=o[3]:p[1]>=o[1]&&p[1]<=o[3]&&Math.max(p[0],q[0])>=o[0]&&Math.min(p[0],q[0])<=o[2]);
 if(!clear(...a)||!clear(...b))return null;
 const xs=[a[0],b[0],X+2,X+125],zs=[a[1],b[1],Z+2,Z+125];
 for(const q of obstacles){xs.push(q[0]-2,q[2]+2);zs.push(q[1]-2,q[3]+2)}
 // A seed-specific set of doglegs adds variation instead of office-grid axes.
 xs.push(X+17+hash(seed,'x')%94);zs.push(Z+17+hash(seed,'z')%94);
 const Xs=[...new Set(xs.filter(x=>x>=X&&x<X+128))].sort((x,y)=>x-y),Zs=[...new Set(zs.filter(z=>z>=Z&&z<Z+128))].sort((x,y)=>x-y),W=Xs.length,H=Zs.length,N=W*H;
 const idx=(x,z)=>Xs.indexOf(x)+W*Zs.indexOf(z),start=idx(...a),goal=idx(...b);if(start<0||goal<0)return null;
 const g=new Float64Array(N).fill(Infinity),from=new Int32Array(N).fill(-1),done=new Uint8Array(N),open=[start];g[start]=0;
 const at=k=>[Xs[k%W],Zs[Math.floor(k/W)]];
 while(open.length){let j=0,score=Infinity;for(let i=0;i<open.length;i++){const v=open[i],s=g[v]+dist(at(v),b);if(s<score){j=i;score=s}}const u=open.splice(j,1)[0];if(done[u])continue;if(u===goal){const out=[];for(let p=u;p!==-1;p=from[p])out.push(at(p));out.reverse();return out.filter((p,i)=>i===0||i===out.length-1||out[i-1][0]!==out[i+1][0]&&out[i-1][1]!==out[i+1][1])}done[u]=1;
  const p=at(u),ix=u%W,iz=Math.floor(u/W);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=ix+dx,j=iz+dz;if(i<0||i>=W||j<0||j>=H)continue;const v=i+W*j,q=at(v);if(done[v]||!clear(...q)||!segment(p,q))continue;const cost=g[u]+dist(p,q)*(1+(hash(seed,p,q)%19)/100)+1;if(cost<g[v]){g[v]=cost;from[v]=u;open.push(v)}}
 }return null
}
const expand=p=>{const rows=[p[0].slice()];for(const b of p.slice(1)){let [x,z]=rows.at(-1);while(x!==b[0]){x+=Math.sign(b[0]-x);rows.push([x,z])}while(z!==b[1]){z+=Math.sign(b[1]-z);rows.push([x,z])}}return rows};
// True half-height stairs on straight runs only. Corners get a flat pad.
export function corridor(o,points,fromY,toY,mat='flagstone',width=3){
 if(!points?.length)return null;const p=expand(points),halfSteps=Math.round(Math.abs(toY-fromY)*2),sign=Math.sign(toY-fromY),eligible=[];
 const dir=i=>i>=0&&i<p.length-1?[p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]]:null;
 for(let i=3;i<p.length-3;i++){const d=dir(i);if([i-2,i-1,i+1,i+2].every(k=>dir(k)?.join()===d.join()))eligible.push(i)}
 if(halfSteps>eligible.length)return null;
 // Grade close to the raised wing, leaving all later shared corridors level.
 const climbs=new Set(halfSteps?(fromY===toY?[]:fromY===Math.round(fromY)&&fromY!==toY?eligible.slice(0,halfSteps):eligible.slice(-halfSteps)):[]);
 let h=fromY;const out=[],r=Math.floor(width/2);
 for(let i=0;i<p.length;i++){if(climbs.has(i))h+=sign*.5;const [x,z]=p[i],y=Math.floor(h),half=h!==y,d=dir(i)??dir(i-1)??[1,0],prev=dir(i-1),corner=!!(prev&&dir(i)&&prev.join()!==d.join());const cells=[];
  if(corner||i===0||i===p.length-1){for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)cells.push([x+dx,z+dz])}else for(let a=-r;a<=r;a++)cells.push([x+d[1]*a,z+d[0]*a]);
  for(const [X,Z] of cells){o.cell(X,half?y:y-1,Z,half?'masonry_slab_0':mat);o.box(X,half?y+1:y,Z,1,4,1,'air')}
  out.push([x+.5,h,z+.5]);
 }
 return out
}
function orientation(shape,r,turn){
 // slab offsets and axial-symmetric parts are not yaw rotations.
 if(['cube','slab','quarter_slab','thick_slab','post','slim_post','pillar','slim_pillar','round_base','capital'].includes(shape))return r;
 if(shape==='beam'||shape==='joist')return (r&~1)|((r+turn)&1);
 if(shape==='panel'&&r>=4)return 4+((r-4+turn)%2);
 return (r+turn)%4
}
function installModule(o,m){
 const t=m.t,closed=new Set(t.gates.flatMap(g=>g[2].map(p=>p.join()))),raw=new Map(),gateValues=new Map();
 const b=Uint8Array.from(atob(t.runs),c=>c.charCodeAt(0)),view=new DataView(b.buffer);
 for(let offset=0;offset<b.length;offset+=10){const [u,h,v,i,n]=[0,2,4,6,8].map(j=>view.getInt16(offset+j,true));
  const [mat,shape,r]=t.palette[i],first=m.point([u,h,v]),last=m.point([u+n-1,h,v]),a=[Math.min(first[0],last[0]),first[1],Math.min(first[2],last[2])],value=mat==='air'?'air':shape==='cube'?mat:{material:mat,shape,rot:orientation(shape,r,m.r)};
  o.box(a[0],a[1],a[2],Math.abs(last[0]-first[0])+1,1,Math.abs(last[2]-first[2])+1,value);
  for(let j=0;j<n;j++){const p=m.point([u+j,h,v]);const isGate=closed.has([u+j,h,v].join());if(isGate){o.cell(...p,'air');gateValues.set(key(...p),value)}raw.set(key(...p),isGate?'air':mat==='air'?'air':shape==='cube'?'solid':'shape')}
 }
 m.raw=raw;m.gateValues=gateValues;m.anchors=t.anchors.map(([id,kind,p])=>({id,kind,p:m.point(p)}));m.routes=t.routes.map(([id,kind,points,requires])=>({id,kind,points:points.map(p=>m.point(p).map((v,i)=>i===1?v:v+.5)),requires}));
 const ports=t.ports.length?t.ports:[];m.ports=[];
 for(const [id,at,normal,anchor] of ports){const a=m.anchors.find(q=>q.id===anchor);if(!a)continue;const p=m.point(at),n=rot(normal[0],-normal[2],m.r);const outer=[p[0]+n[0]*4,p[2]+n[1]*4],root=[a.p[0],a.p[2]];m.ports.push({id,p:outer,y:a.p[1],normal:n,anchor:a,stub:[root,outer]})}
 if(!m.ports.length){const [x,y,z]=m.entry,b=m.box,sides=[[x-b[0],-1,0],[b[2]-x,1,0],[z-b[1],0,-1],[b[3]-z,0,1]].sort((a,b)=>a[0]-b[0]);const [d,dx,dz]=sides[0];m.ports.push({id:'entry',p:[x+dx*(d+4),z+dz*(d+4)],y,normal:[dx,dz],anchor:{id:'entry',p:m.entry},stub:[[x,z],[x+dx*(d+4),z+dz*(d+4)]]})}
 return m
}
function nearRoute(m,p,margin=1.65){for(const r of m.routes)for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((p[0]+.5-a[0])*dx+(p[2]+.5-a[2])*dz)/(dx*dx+dz*dz||1),0,1);if(Math.abs(p[1]-(a[1]+(b[1]-a[1])*t))<1.6&&Math.hypot(p[0]+.5-a[0]-dx*t,p[2]+.5-a[2]-dz*t)<margin)return true}return false}
function stand(m,p,h=2){const [x,y,z]=p;if(!Number.isInteger(y)||m.raw.get(key(x,y-1,z))!=='solid')return false;for(let a=0;a<h;a++)if(m.raw.get(key(x,y+a,z))!=='air')return false;return true}
function spot(m,p,used,seed,h=2,margin=1.65){const rows=[];for(let r=1;r<=6;r++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){if(Math.max(Math.abs(x),Math.abs(z))!==r)continue;const a=[p[0]+x,p[1],p[2]+z];if(stand(m,a,h)&&!used.has(key(...a))&&!nearRoute(m,a,margin))rows.push(a)}rows.sort((a,b)=>hash(seed,...a)-hash(seed,...b));return rows[0]??null}
const themeKind=c=>({crypt:'crypt',temple:'shrine',prison:'prison',mine:'mine',fortress:'barracks',military:'barracks',industry:'forge',technology:'machine hall',library:'library',archive:'library',arcane:'laboratory',settlement:'buried borough',palace:'palace',botanical:'fungal vault',planar:'sanctum',geology:'cavern',cavern:'cavern',waterway:'cistern',lair:'lair'})[c]||'gallery';
export function buildPrecinct({o,site,X,Z,seed,province,level,y,shafts,edgePorts,addDevice,foePool,deepPool}){
 const occupied=shafts.map(shaftBox),seedKey=hash(seed,X,Z,level),themed=themes[province]??themes.heartlands,modules=[],connectors=[],primary=UW_ATLAS.filter(t=>t.kind==='core');
 const score=t=>hash(seedKey,t.id)/4294967296+(themed.includes(t.category)?0:.19);
 primary.sort((a,b)=>score(a)-score(b));const alternatives=UW_ATLAS.filter(t=>t.kind!=='core'&&t.ports.length).sort((a,b)=>score(a)-score(b));
 let chosen=null;for(const t of [...primary,...alternatives]){const m=place(t,X,Z,y,occupied,seedKey,true);if(m){chosen=m;break}}
 if(!chosen)return null;
 modules.push(chosen);occupied.push(chosen.box);
 // Smaller self-contained complexes grow around the core, with distinct
 // programmes and physical elevation changes through their own interior.
 for(let i=0;i<2;i++){
  const pool=UW_ATLAS.filter(t=>!modules.some(m=>m.t.id===t.id)&&t.kind!=='core').sort((a,b)=>hash(seedKey,i,a.id)-hash(seedKey,i,b.id));
  let pick=null;
  for(const t of pool){const m=place(t,X,Z,y,occupied,hash(seedKey,i),false);if(m){pick=m;break}}
  if(!pick)break;modules.push(pick);occupied.push(pick.box);
 }
 for(const m of modules)installModule(o,m);
 const obstacles=occupied.map((b,i)=>i<shafts.length?b:[b[0]-1,b[1]-1,b[2]+1,b[3]+1]);
 const allports=modules.flatMap(m=>m.ports.map(p=>({...p,module:m}))),coreports=allports.filter(p=>p.module===chosen&&p.y===y);
 const opened=new Set();
 function open(p){const k=p.module.t.id+':'+p.id;if(opened.has(k))return true;const pts=corridor(o,p.stub,p.y,p.y);if(!pts)return false;opened.add(k);connectors.push(pts);return true}
 function connect(a,fromY,ports,prefer=null){
  const order=ports.slice().sort((p,q)=>dist(a,p.p)-dist(a,q.p)+(prefer?(p.normal[0]!==prefer[0]||p.normal[1]!==prefer[1]?25:0)-(q.normal[0]!==prefer[0]||q.normal[1]!==prefer[1]?25:0):0));
  for(const p of order){const route=exteriorRoute(a,p.p,obstacles,X,Z,hash(seedKey,a,p.p));if(!route)continue;const pts=corridor(o,route,fromY,p.y);if(!pts)continue;if(!open(p))continue;connectors.push(pts);return [...pts,...expand(p.stub).reverse().map(([x,z])=>[x+.5,p.y,z+.5])].filter((p,i,a)=>!i||p.join()!==a[i-1].join())}
  return null
 }
 for(const edge of edgePorts){const pts=connect(edge.p,y,coreports,edge.normal);if(!pts)throw Error('UW10 sector socket route failed '+X+','+Z+' '+edge.p);edge.route=pts}
 const joined=[chosen];
 for(const m of modules.slice(1)){const own=allports.filter(p=>p.module===m).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));let ok=false;for(const p of own){const pts=connect(p.p,p.y,coreports);if(pts){open(p);ok=true;break}}if(ok)joined.push(m)}
 site.entry=[...chosen.entry.map((v,i)=>i===1?v:v+.5)];site.atlas=chosen.t.id;site.name=chosen.t.name;site.layoutVersion=2;site.modules=joined.map(m=>({id:m.t.id,name:m.t.name,category:m.t.category,box:m.box,levels:m.height,entry:m.entry,routeCount:m.routes.length,crossings:m.t.crossings.length}));
 site.routes3=joined.flatMap(m=>m.routes);site.paths3=connectors;site.edgeConnections=edgePorts.map(e=>({p:e.p,normal:e.normal,route:e.route}));
 site.box=[X,y-24,Z,X+128,y+24,Z+128];
 const used=new Set();
 const device=(m,p,k,dir=0,config={},lit=false)=>{used.add(key(...p));return addDevice(site,...p,k,dir,config,lit)};
 // UW15: real mounted torches in inhabited halls, spaced by actual wall geometry.
 const torches=[],normals=[[1,0],[-1,0],[0,1],[0,-1]];
 function roomTorch(m,p,seed){
  const options=[];for(let dx=-8;dx<=8;dx++)for(let dz=-8;dz<=8;dz++){
   const x=p[0]+dx,z=p[2]+dz,Y=p[1]+2;if(!Number.isInteger(Y)||!stand(m,[x,Y-2,z],3)||used.has(key(x,Y,z)))continue;
   if(torches.some(t=>Math.hypot(t[0]-x,t[1]-Y,t[2]-z)<6))continue;
   for(let mount=0;mount<4;mount++){const [u,v]=normals[mount];if(m.raw.get(key(x+u,Y,z+v))==='solid')options.push({p:[x,Y,z],mount,score:Math.hypot(dx,dz)+hash(seed,x,z,mount)%100/65})}
  }options.sort((a,b)=>a.score-b.score);
  const v=options[0];if(v){device(m,v.p,'walltorch',v.mount^1,{mount:v.mount},true);torches.push(v.p)}
 }
 let rindex=0;site.mechanisms=[];
 for(const m of joined){
  // Convert a source Atlas optional reliquary shutter into a real, native
  // powered secret door. Leave any gate on a mandatory route released.
  for(const [gid,release,cells] of m.t.gates){
   const affected=m.t.routes.filter(r=>r[3].includes(gid));if(!affected.length||affected.some(r=>r[1]!=='secret'&&r[1]!=='shortcut'))continue;
   const gs=cells.map(m.point),set=new Set(gs.map(p=>key(...p))),xs=gs.map(p=>p[0]),zs=gs.map(p=>p[2]),normal=Math.max(...xs)-Math.min(...xs)>=Math.max(...zs)-Math.min(...zs)?[0,1]:[1,0];
   const choices=gs.filter(p=>set.has(key(p[0],p[1]+1,p[2]))&&stand(m,p)&&[-1,1].every(k=>stand(m,[p[0]+normal[0]*k,p[1],p[2]+normal[1]*k])));
   const mid=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2];choices.sort((a,b)=>dist([a[0],a[2]],mid)-dist([b[0],b[2]],mid));
   const p=choices[0];if(!p)continue;const q=[p[0],p[1]+1,p[2]],controls=[-1,1].map(k=>[p[0]+normal[0]*k,p[1],p[2]+normal[1]*k]);
   for(const a of gs)if(key(...a)!==key(...p)&&key(...a)!==key(...q)){o.cell(...a,m.gateValues.get(key(...a))??'masonry');m.raw.set(key(...a),'solid')}
   const dir=normal[0]?0:2;device(m,p,'irondoor',dir,{channel:1,control:'signal'});used.add(key(...q));for(const a of controls)device(m,a,'lever',dir,{channel:1});
   site.mechanisms.push({kind:'secret',p,controls,source:gid});break
  }
  const kind=themeKind(m.t.category),anchors=m.anchors.filter(a=>a.kind!=='switch'&&a.kind!=='spawn');const list=anchors.length?anchors:[{id:'entry',kind:'landing',p:m.entry}];
  for(let i=0;i<list.length;i++){
   const a=list[i],p=a.p,id='a'+rindex++,label=a.id.replaceAll('-',' ');site.rooms.push({id,x:p[0],y:p[1],z:p[2],rx:4,rz:4,h:5,kind:a.kind==='objective'?m.t.name:label,module:m.t.id});
   const light=spot(m,p,used,hash(seedKey,id,'light'),2,.85);if(light)device(m,light,'lantern',0,{tint:(level+i+hash(seedKey,m.t.id)%4)%6},true);
   const valuable=a.kind==='treasure'||a.kind==='objective'||i===0;
   if(i===0||valuable||hash(seedKey,id,'lit-hall')%5<3){roomTorch(m,p,hash(seedKey,id,'torch'));if(valuable&&hash(seedKey,id,'second')%3!==0)roomTorch(m,p,hash(seedKey,id,'torch2'))}
   if(valuable){const c=spot(m,p,used,hash(seedKey,id,'cache'));if(c){device(m,c,'storage');site.caches.push({id:site.id+':cache:'+id,p:c,items:[['MX-D-tonic',1+level],['MX-D-scrap',2+level*2]]});site.design.caches.push({id:'cache:'+id,magic:a.kind==='objective'||hash(seedKey,id)%5===0?'random':null})}}
   const safe=i===0&&hash(seedKey,m.t.id,'refuge')%6===0;
   if(safe){const pos=spot(m,p,used,hash(seedKey,id,'npc'),3);if(pos){used.add(key(...pos));site.npcs.push({id:site.id+':resident:'+id,p:pos,role:'Scholar'});const bed=spot(m,p,used,hash(seedKey,id,'bed'));if(bed&&stand(m,[bed[0]+1,bed[1],bed[2]])&&!nearRoute(m,[bed[0]+1,bed[1],bed[2]])&&!used.has(key(bed[0]+1,bed[1],bed[2]))){device(m,bed,'bed');used.add(key(bed[0]+1,bed[1],bed[2]))}}}
   else if(i%2===0||valuable){const pos=spot(m,p,used,hash(seedKey,id,'foe'),3,.75)??spot(m,p,used,hash(seedKey,id,'foe2'),2,.55);if(pos){used.add(key(...pos));const boss=level===2&&a.kind==='objective',pool=level===2?deepPool:foePool,n=boss?[239,244,246][hash(seedKey,id)%3]:pool[hash(seedKey,id)%pool.length];site.monsters.push({id:site.id+':'+id+':0',template:'MX-B'+String(n).padStart(3,'0'),p:[pos[0]+.5,pos[1],pos[2]+.5],hostile:true,leash:16,boss,loot:boss?[['MX-D-silverring',1]]:[],gold:boss?100:3+level*4})}}
   if(i%3===0){const pos=spot(m,p,used,hash(seedKey,id,'furnish'));if(pos){const k=kind==='library'?'bookcase':kind==='forge'||kind==='machine hall'?(i%2?'anvil':'furnace'):kind==='buried borough'?'barrel':kind==='crypt'?'candle':kind==='shrine'?'lectern':'bookcase';device(m,pos,k,0,{},k==='candle')}}
   // Side hazard on the actual floor. The signal plate is adjacent, not on a
   // mandatory route, and all of the original route witnesses remain intact.
   if(i%4===1){const trap=spot(m,p,used,hash(seedKey,id,'trap'),2,2.5);if(trap){const [x,Y,z]=trap,plate=[x-1,Y,z];if(stand(m,plate)&&!used.has(key(...plate))&&!nearRoute(m,plate,2)){o.box(x,Y-4,z,1,4,1,'air');o.cell(x,Y-5,z,'flagstone');device(m,[x,Y-4,z],'dripstone',0,{mount:5});device(m,trap,'irontrap',0,{channel:0,mount:5,control:'signal'});device(m,plate,'plate',0,{channel:0});site.rooms.at(-1).trap=true}}}
  }
  delete m.raw;delete m.gateValues;
 }
 // All actual corridors (including future access links) are arrays of exact
 // native feet coordinates, while large halls retain their source mesh cells.
 function linkStair(st,end){const [x,Y,z]=end.map((v,i)=>i===1?v:Math.floor(v)),dx=x-st.cx,dz=z-st.cz,start=[x,z],axes=Math.abs(dx)>=Math.abs(dz)?[0,1]:[1,0];
  for(const axis of axes){if(Math.abs(axis===0?dx:dz)!==7)continue;for(const length of [4,5,6]){const out=start.slice();out[axis]+=Math.sign(axis===0?dx:dz)*length;if(out[0]<X||out[0]>=X+128||out[1]<Z||out[1]>=Z+128)continue;const route=connect(out,Y,coreports);if(!route)continue;const approach=corridor(o,[start,out],Y,Y);connectors.push(approach);return [...approach,...route].filter((p,i,a)=>!i||p.join()!==a[i-1].join())}}
  // A near-border core can have an obstructed exterior mouth. Follow its
  // own outer ring at the landing height before connecting to the network.
  for(const axis of axes){if(Math.abs(axis===0?dx:dz)!==7)continue;const mid=start.slice();mid[axis]+=Math.sign(axis===0?dx:dz)*4;for(const shift of [-6,-4,4,6]){const out=mid.slice();out[1-axis]+=shift;if(out[0]<X||out[0]>=X+128||out[1]<Z||out[1]>=Z+128)continue;const route=connect(out,Y,coreports);if(!route)continue;const approach=corridor(o,[start,mid,out],Y,Y);connectors.push(approach);return [...approach,...route].filter((p,i,a)=>!i||p.join()!==a[i-1].join())}}
  return null
 }
 // Install real themed machinery in optional side chambers after every
 // connector has been routed, so no later tunnel can erase a native device.
 function finalize(){
  const trail=connectors.flat(),taken=new Set(used),flat=[];
  for(const path of connectors)for(let i=3;i<path.length-3;i++){
   const a=path[i-1],p=path[i],b=path[i+1];if(p[1]!==y||a[1]!==y||b[1]!==y||a[0]+b[0]!==p[0]*2||a[2]+b[2]!==p[2]*2)continue;
   const dx=Math.sign(b[0]-a[0]),dz=Math.sign(b[2]-a[2]);if(Math.abs(dx)+Math.abs(dz)!==1)continue;flat.push({p:[Math.floor(p[0]),y,Math.floor(p[2])],dx,dz})
  }
  const seen=new Set();
  // Wayfinding lamps and architectural ribs on straight, isolated corridors.
  for(const {p,dx,dz} of flat){const [x,Y,z]=p,k=key(...p);if(seen.has(k))continue;seen.add(k);if(hash(seedKey,x,z)%17!==0)continue;
   const a=[x+dz,Y,z+dx];if(!taken.has(key(...a))&&!obstacles.some(b=>a[0]>=b[0]&&a[0]<=b[2]&&a[2]>=b[1]&&a[2]<=b[3])){device(null,a,'lantern',0,{tint:level===0?0:level===1?1:4},true);taken.add(key(...a))}
  }
  // Mark stretches rather than lighting every cell: torches alternate sides,
  // and some complete sections remain dark. Final stamp pass checks backing.
  site.torchCandidates??=[];
  for(const {p,dx,dz} of flat){const [x,Y,z]=p;if(hash(seedKey,Math.floor(x/24),Math.floor(z/24),'dark-stretch')%5===0)continue;
   if(hash(seedKey,x,z,'sconce')%7!==0)continue;
   const side=hash(seedKey,x,z,'side')%2?1:-1,u=dz*side,v=dx*side,a=[x+u,Y+2,z+v];
   if(obstacles.some(b=>x+2*u>=b[0]&&x+2*u<=b[2]&&z+2*v>=b[1]&&z+2*v<=b[3]))continue;
   const mount=normals.findIndex(n=>n[0]===u&&n[1]===v);site.torchCandidates.push({p:a,mount})
  }
  flat.sort((a,b)=>hash(seedKey,a.p,'niche')-hash(seedKey,b.p,'niche'));site.mechanisms??=[];
  for(const {p,dx,dz} of flat){
   let made=false;
   for(const side of [-1,1]){
    const vx=dz*side,vz=dx*side,[x,Y,z]=p,at=(n,s=0,h=0)=>[x+vx*n+dx*s,Y+h,z+vz*n+dz*s],c=at(8),b=[c[0]-4,c[2]-4,c[0]+4,c[2]+4];
    if(b[0]<X+3||b[2]>X+124||b[1]<Z+3||b[3]>Z+124||occupied.some(q=>rectOverlap(q,b,2)))continue;
    const gate=at(3),near=at(2),far=at(4);
    if([gate,near,far].some(q=>taken.has(key(...q))))continue;
    if(trail.some(q=>Math.abs(q[1]-Y)<9&&q[0]>=b[0]-1&&q[0]<=b[2]+2&&q[2]>=b[1]-1&&q[2]<=b[3]+2))continue;
    const stem=[Math.min(gate[0],c[0])-2,Math.min(gate[2],c[2])-2,Math.max(gate[0],c[0])+2,Math.max(gate[2],c[2])+2];
    if(occupied.some(q=>rectOverlap(q,stem,1)))continue;
    // Octagonal stone alcove, tall enough for a physical lift or forge.
    for(let q=-4;q<=4;q++){const span=4-(Math.abs(q)===4?2:Math.abs(q)===3?1:0);o.box(c[0]-span,Y-1,c[2]+q,span*2+1,1,1,'flagstone');o.box(c[0]-span,Y,c[2]+q,span*2+1,8,1,'air')}
    corridor(o,[[x,z],[c[0],c[2]]],Y,Y,'flagstone');
    // Gate frame with powered iron door and a real switch on each side.
    for(const n of [-1,1]){const a=at(3,n);o.box(a[0],Y,a[2],1,3,1,'masonry')}
    o.cell(...at(3,0,2),'masonry_round_arch_1');
    const dir=vx?0:2;device(null,gate,'irondoor',dir,{channel:3,control:'signal'});device(null,near,'lever',dir,{channel:3});device(null,far,'lever',dir,{channel:3});
    const chest=at(10,-2);device(null,chest,'storage');site.caches.push({id:site.id+':cache:mechanism',p:chest,items:[['MX-D-tonic',2+level],['MX-D-scrap',4+level]]});site.design.caches.push({id:'cache:mechanism',magic:'random'});
    device(null,at(9,2),'lantern',0,{tint:4},true);
    const sign=at(6,2);device(null,sign,'sign',dir,{text:'ANCIENT RELAY\nSwitches open the gate'});
    // Different industrial fittings occupy different side chambers.
    const type=hash(seedKey,'machine')%3;
    if(type===0){const a=at(7,-3);device(null,a,'elevator',4,{travel:4,speed:1,heading:0,channel:2});const b=[a[0]-1,Y,a[2]];o.box(b[0],Y-1,b[2],1,1,1,'flagstone');device(null,b,'lever',0,{channel:2});o.box(a[0]+1,Y+3,a[2]+2,2,1,2,'masonry');site.mechanisms.push({kind:'lift',p:a})}
    else if(type===1){const a=at(8,-2);for(let q=-2;q<=2;q++){const v=at(8,q);if(!taken.has(key(...v))){device(null,v,'rail',dx?0:2);if(q===0)site.design.devices.at(-1).cart=true}}site.mechanisms.push({kind:'rail',p:a})}
    else {const a=at(8,-2),b=at(8,2);device(null,a,'anvil');device(null,b,'furnace');site.mechanisms.push({kind:'forge',p:a})}
    site.mechanisms.push({kind:'gate',p:gate,controls:[near,far]});site.rooms.push({id:'mechanism',x:c[0],y:Y,z:c[2],rx:4,rz:4,h:8,kind:'Ancient relay vault'});made=true;break
   }if(made)break
  }
 }
 // Keep compact world positions rather than retaining the source cell map.
 site.paths=connectors.map(p=>p.map(q=>[Math.floor(q[0]),Math.floor(q[2])]));
 return {linkStair,finalize,modules:joined.length,edgePorts,connectors,core:chosen.t.id}
}
