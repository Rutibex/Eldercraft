// Small authored point sets. Build supporting faces once, never during a physics tick.
const eps=1e-9;
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=a=>a.map(v=>v/Math.hypot(...a));
const neg=a=>a.map(v=>-v);
function rim(points,n){
 const u=unit(sub(points[1],points[0])),v=cross(n,u);
 const sorted=points.slice().sort((a,b)=>dot(sub(a,b),u)||dot(sub(a,b),v));
 function chain(list){
  const result=[];
  for(const p of list){
   while(result.length>1&&dot(n,cross(sub(result.at(-1),result.at(-2)),sub(p,result.at(-1))))<=eps)result.pop();
   result.push(p);
  }
  return result.slice(0,-1);
 }
 return [...chain(sorted),...chain(sorted.reverse())];
}
function hull(vertices){
 const faces=[],planes=[],sets=new Set(),N=vertices.length;
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)for(let k=j+1;k<N;k++){
  const a=vertices[i],axis=cross(sub(vertices[j],a),sub(vertices[k],a));
  if(Math.hypot(...axis)<eps)continue;
  let normal=unit(axis);
  const ds=vertices.map(p=>dot(normal,sub(p,a)));
  if(Math.max(...ds)>eps){
   if(Math.min(...ds)<-eps)continue;
   normal=neg(normal);
  }
  const indices=ds.flatMap((d,l)=>Math.abs(d)<eps?[l]:[]);
  if(sets.has(indices.join()))continue;
  sets.add(indices.join());
  const points=rim(indices.map(l=>vertices[l]),normal);
  faces.push({points,normal,plane:dot(normal,a)});
 }
 // Swept boxes require edge cross products as well as face normals.
 function add(n){
  if(Math.hypot(...n)<eps)return;
  const normal=unit(n);
  if(planes.some(p=>dot(p.normal,normal)>1-1e-12))return;
  planes.push({normal,plane:Math.max(...vertices.map(p=>dot(normal,p)))});
 }
 for(const f of faces)add(f.normal);
 for(const axis of [[1,0,0],[0,1,0],[0,0,1]]){
  add(axis);add(neg(axis));
  for(const {points} of faces)points.forEach((p,i)=>{
   const n=cross(axis,sub(points[(i+1)%points.length],p));add(n);add(neg(n));
  });
 }
 return {faces,planes,vertices};
}
function volume(part){
 let v=0;
 for(const {points:[a,...rest]} of part.faces)
  for(let i=1;i<rest.length;i++)v+=dot(a,cross(rest[i-1],rest[i]))/6;
 return v;
}
function stone(name,code,parts){
 const raw=parts.reduce((s,p)=>s+volume(hull(p)),0);
 // Keep authored heights and scale only the footprints to whole stock units.
 const amount=Math.floor(raw*20+eps)/20;
 if(!amount)throw Error(name);
 const scale=Math.sqrt(amount/raw);
 const fitted=parts.map(list=>list.map(([x,y,z])=>[.5+(x-.5)*scale,y,.5+(z-.5)*scale]));
 return [name,code,4,amount,(_,r)=>fitted.map(list=>hull(list.map(([x,y,z])=>{
  for(let i=0;i<r;i++)[x,z]=[1-z,x];
  return [x,y,z];
 })))];
}
const ring=(points,y)=>points.map(([x,z])=>[x,y,z]);
const base=[[0,.2],[.32,0],[.9,.04],[1,.56],[.72,1],[.12,.93]];
const bed=ring(base,0);
const foot=ring([[.08,.16],[.76,.04],[.96,.71],[.53,1],[.04,.81]],0);
const crag=[...bed,[0,.66,.27],[.24,.86,.04],[.76,.71,0],[1,.44,.68],[.61,.64,1],[.06,.54,.8],[.62,1,.44],[.34,.94,.63]];
const needle=[...foot,[.21,.46,.19],[.89,.29,.63],[.39,.66,.71],[.3,1,.32]];
const shelf=[...bed,...ring([[.06,.26],[.34,.06],[.86,.12],[.98,.7],[.46,.97],[.05,.77]],.5)];
const column=[...bed,...ring([[.02,.32],[.25,.03],[.85,0],[.96,.65],[.58,.97],[.06,.83]],1)];
function shard(x,z,w,d,h){
 return [[x,0,z],[x+w,0,z+.04],[x+w,0,z+d],[x,0,z+d],[x+w*.1,h*.64,z+d*.22],[x+w*.93,h*.7,z+d*.85],[x+w*.53,h,z+d*.56]];
}
// The two outcrops meet along an oblique fracture and leave half-metre steps.
const lower=[[0,.09],[.55,0],[.43,1],[0,.85]];
const upper=[[.55,0],[.93,.03],[1,.67],[.89,1],[.43,1]];
export const geology=[
 stone('boulder',66,[crag]),
 stone('split_rock',67,[shard(0,0,.46,.94,1),shard(.51,.15,.49,.85,.78)]),
 stone('scree',68,[shard(.02,.05,.51,.44,.29),shard(.58,.03,.4,.63,.24),shard(.06,.54,.48,.46,.38),shard(.6,.72,.38,.28,.25)]),
 stone('rock_shelf',69,[shelf]),
 stone('tilted_stratum',70,[[...bed,[0,.21,.2],[.2,.37,1],[1,.83,.79],[.86,.65,0]]]),
 stone('basalt_column',71,[column]),
 stone('rock_spire',72,[needle]),
 stone('stalactite',73,[needle.map(([x,y,z])=>[x,1-y,z])]),
 stone('ore_cluster',74,[shard(.02,.02,.51,.94,.76),shard(.55,.03,.45,.46,1),shard(.57,.52,.42,.45,.51)]),
 stone('fieldstone',75,[crag.map(([x,y,z])=>[x,y*.32,z])]),
 stone('fractured_cliff',76,[[...ring([[0,0],[1,0],[1,1],[0,1]],0),[0,1,0],[.4,1,.97],[.97,1,.76],[.85,.76,.06],[0,.75,1]]]),
 stone('overhang',77,[[...ring([[0,0],[1,0],[1,1],[0,1]],1),[0,0,.1],[0,.08,.9],[.78,.47,1],[.92,.67,0],[.6,.32,.4]]]),
 stone('broken_ledge',78,[[...ring(lower,0),...ring(lower,.5)],[...ring(upper,0),...ring(upper,1)]])
];
// A deterministic extension to the west quarry. The centre path uses flat
// footholds. All rock silhouettes outside it come from local coordinate hashes.
export function ravine(reg){
 const cells=[];
 function put(x,y,z,m,g,r=0){cells.push([x,y,z,reg.compose(m,g,r).id])}
 function hash(x,z){let n=Math.imul(x,374761393)^Math.imul(z,668265263);n=Math.imul(n^(n>>>13),1274126177);return (n^(n>>>16))>>>0}
 const cap=['boulder','tilted_stratum','rock_spire','boulder','split_rock','ore_cluster'];
 for(let x=1170;x<=1177;x++)for(let z=1207;z<=1219;z++){
  const h=hash(x,z),r=h%4;
  if(z>1217&&x!==1174&&x!==1175)continue;
  const baseY=z<1211&&x>=1171?11:5;
  if(x===1174||x===1175){
   if(z>=1211){
    const steps=1220-z,n=steps<=6?Math.floor(steps/2):steps-4;
    for(let j=0;j<n;j++){const cap=j===n-1&&steps%2===0&&steps<=6;put(x,5+j,z,'slate',cap?'basalt_column':'cube',cap?r:0)}
    if(steps>6)put(x,5+n,z,'sandstone','broken_ledge',3);
    else if(steps%2)put(x,5+n,z,'limestone','rock_shelf',r);
   }
   continue;
  }
  const buttress=(x===1173||x===1176)&&(z===1213||z===1214);
  const height=buttress?7:baseY===11?h%2:Math.max(0,Math.floor((1218-z)*.61)+(x===1173||x===1176?-2:0)+(h%3)-1);
  for(let j=0;j<height;j++){
   const m=['granite','ore_rock','sandstone','slate','limestone'][j%5];
   put(x,baseY+j,z,m,x<=1171?'basalt_column':'fractured_cliff',(r+j)%4);
  }
  put(x,baseY+height,z,h%5===0?'ore_rock':height?'granite':'gravel',height?cap[h%cap.length]:h%2?'fieldstone':'scree',r);
 }
 // Low stone canopy with hanging formations above the walking line.
 for(const x of [1174,1175]){
  put(x,12,1213,'granite','overhang',x===1174?0:2);
  put(x,13,1213,'limestone','boulder',x%4);
  put(x,12,1214,'granite','fractured_cliff',x===1174?0:2);
  put(x,11,1214,'limestone','stalactite',x%4);
 }
 return cells;
}

export {hull,volume,sub,dot,cross,unit};
