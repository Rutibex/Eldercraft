// PH07B: model-derived, vertex-coloured 3D fallback for dense loose items.
// The original mesh still defines physics, inventory preview and close detail.
// A spatial cluster preserves the actual silhouette and material colours;
// no unrelated atlas image or generic grey square is ever substituted.
const cache=new Map(),LIMIT=192;
function clustered(v,n){
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(let i=0;i<v.length;i+=8)for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],v[i+a]);hi[a]=Math.max(hi[a],v[i+a])}
 const span=hi.map((h,a)=>Math.max(1e-8,h-lo[a])),cells=new Map(),indices=new Uint32Array(v.length/8),nodes=[];
 for(let i=0,j=0;i<v.length;i+=8,j++){
  const q=[0,1,2].map(a=>Math.min(n,Math.max(0,Math.round((v[i+a]-lo[a])/span[a]*n)))),key=(q[0]*(n+1)+q[1])*(n+1)+q[2];let k=cells.get(key);
  if(k===undefined){k=nodes.length;cells.set(key,k);nodes.push([0,0,0,0,0,0,0])}
  const r=nodes[k];for(let a=0;a<6;a++)r[a]+=v[i+a];r[6]++;indices[j]=k
 }
 for(const r of nodes)for(let a=0;a<6;a++)r[a]/=r[6];
 const found=new Set(),out=[];
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i],b=indices[i+1],c=indices[i+2];if(a===b||a===c||b===c)continue;
  const key=[a,b,c].sort((x,y)=>x-y).join(',');if(found.has(key))continue;found.add(key);
  // Keep colour at the actual clustered vertex, preserving full 3D rotation.
  for(const k of [a,b,c]){const r=nodes[k];out.push(r[0],r[1],r[2],r[3],r[4],r[5],0,0)}
 }
 return new Float32Array(out)
}
export function compactItemMesh(key,make){
 if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v}
 const full=make();if(!full?.length)return null;let compact=full;
 if(full.length>LIMIT*24){
  for(const n of [8,6,5,4,3,2,1]){const v=clustered(full,n);if(v.length){compact=v;if(v.length<=LIMIT*24)break}}
 }
 // Thin planar or unusually degenerate models can fail coarse clustering.
 // Keep their genuine mesh if it fits, never fabricate an unrelated object.
 if(compact.length<=LIMIT*24){if(cache.size>=256)cache.delete(cache.keys().next().value);cache.set(key,compact)}return compact
}
