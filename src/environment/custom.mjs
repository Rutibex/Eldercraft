import {hull,volume,sub,dot,cross,unit} from './geology.mjs';
function requireMesh(ok,msg){if(!ok)throw Error(msg)}
function edges(h){return h.faces.flatMap(({points:p})=>p.map((v,i)=>sub(v,p[(i+1)%p.length])))}
function separate(a,b){
 function gap(n){
  if(Math.hypot(...n)<1e-10)return false;
  const axis=unit(n),x=a.vertices.map(p=>dot(p,axis)),y=b.vertices.map(p=>dot(p,axis));
  return Math.max(...x)<=Math.min(...y)+1e-9||Math.max(...y)<=Math.min(...x)+1e-9;
 }
 if([...a.faces,...b.faces].some(f=>gap(f.normal)))return true;
 const other=edges(b);
 return edges(a).some(e=>other.some(f=>gap(cross(e,f))));
}
export function parseMesh(obj){
 requireMesh(typeof obj==='string'&&obj.length<=16384&&new TextEncoder().encode(obj).length<=16384,'OBJ limit is 16 KiB.');
 const vs=[],fs=[],links=new Set(),group=[];
 for(const line of obj.split(/[\r\n]/)){
  const [op,...args]=line.split('#')[0].trim().split(/\s+/);
  if(['','s','vt','vn','g','o','usemtl','mtllib'].includes(op))continue;
  if(op==='v'){
   requireMesh(vs.length<48&&args.length===3&&args.every(a=>/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(a)&&Math.abs(+a)<=1e7),'Use up to 48 finite XYZ positions.');
   group.push(vs.length);vs.push(args.map(Number));continue;
  }
  requireMesh(op==='f'&&args.length>=3&&args.length<=16&&fs.length<64,'Use polygon faces only, up to 64 faces.');
  const ids=args.map(t=>{
   const i=Number(t.split('/')[0]),n=i<0?vs.length+i:i-1;
   requireMesh(/^-?\d+(?:\/(?:-?\d+)?(?:\/-?\d+)?)?$/.test(t)&&n>=0&&n<vs.length,'Invalid vertex reference.');return n;
  });
  requireMesh(new Set(ids).size===ids.length,'Repeated vertex in a face.');
  ids.forEach((n,i)=>{
   const key=n+','+ids[(i+1)%ids.length];
   requireMesh(!links.has(key),'Check winding and shared edges.');links.add(key);
   const from=group[n];group.forEach((v,j)=>{if(v===from)group[j]=group[ids[0]]});
  });fs.push(ids);
 }
 requireMesh(fs.length>=4&&[...links].every(k=>links.has(k.split(',').reverse().join())),'Close all edges and weld each solid.');
 const axes=[0,1,2].map(i=>vs.map(p=>p[i])),min=axes.map(a=>Math.min(...a)),span=axes.map((a,i)=>Math.max(...a)-min[i]),scale=Math.max(...span);
 requireMesh(scale>1e-8&&new Set(group).size<=4,'Use one to four solids without unused vertices.');
 const points=vs.map(p=>p.map((x,i)=>(x-min[i])/scale+(i===1?0:(1-span[i]/scale)/2)));
 const parts=[];let amount=0;
 for(const g of new Set(group)){
  const vertices=points.filter((_,i)=>group[i]===g);
  requireMesh(vertices.length>=4&&vertices.length<=16&&new Set(vertices.map(String)).size===vertices.length,'Use 4–16 distinct positions per piece.');
  const h=hull(vertices),v=volume(h);
  const faces=fs.filter(f=>group[f[0]]===g).map(f=>({points:f.map(i=>points[i])}));
  requireMesh(v>1e-6&&faces.every(({points:p})=>h.faces.some(f=>p.every(q=>Math.abs(dot(f.normal,q)-f.plane)<1e-9)))&&Math.abs(Math.abs(volume({faces}))-v)<1e-7,'Split concave shapes into closed convex pieces. Triangulate twisted faces.');
  requireMesh(parts.every(other=>separate(h,other)),'Pieces may touch but must not overlap.');
  parts.push(h);amount+=v;
 }
 requireMesh(amount>=.025,'Mesh too thin for construction stock.');
 return {volume:amount,parts};
}
export function catalog(rows){
 requireMesh(Array.isArray(rows)&&rows.length<=8,'Eight mesh slots per save.');
 const used=new Set();
 return Array.from(rows,({name,obj},i)=>{
  requireMesh(typeof name==='string'&&/^[a-z0-9_]{1,24}$/.test(name)&&!used.has(name),'Choose a unique filename.');used.add(name);
  const {parts,volume}=parseMesh(obj);
  return Object.freeze({name:'mesh_'+name,code:79+i,count:4,volume,build:(_,r)=>parts.map(p=>hull(p.vertices.map(([x,y,z])=>{
   for(let j=0;j<r;j++) [x,z]=[1-z,x];return [x,y,z];
  })))});
 });
}
