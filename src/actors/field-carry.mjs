// Physical geometry for the field ledger and the formerly sprite-only
// underground inventory samples. All dimensions are metres, Y up.
import {toolMesh,bucketMesh,box,cylinder,rock} from '../engine/mining-models.mjs';
const descriptors=new Map(),cache=new Map(),color=v=>Array.isArray(v)?v.slice(0,3).map(n=>n>1?n/255:n):typeof v==='string'&&/^#?[0-9a-f]{6}$/i.test(v)?[0,2,4].map(i=>parseInt(v.replace('#','').slice(i,i+2),16)/255):[.56,.53,.49];
export function register(id,d){descriptors.set(id,Object.freeze({...d}));}
export function descriptor(id){return descriptors.get(id)}
export function physicalDescriptor(x){const id=typeof x==='string'?x:x?.templateId;if(id==='MX-UT04-parcel'&&typeof x!=='string'){const k=x.metadata?.ut04Stock;if(k)return descriptors.get('MX-PH-stock-'+k)??{kind:'stock',key:k,name:k}}return descriptors.get(id)}
export const hasFieldModel=id=>id==='MX-UT04-parcel'||descriptors.has(id);
export function fieldSignature(x){const d=physicalDescriptor(x);return d?'field:'+d.kind+':'+d.key+(d.key==='lantern'?'|'+!!x.metadata?.utility18?.lit:''):null}
function normalize(faces,scale=1,maxSize=null,anchor=null){const points=faces.flatMap(f=>f.points??[]);if(points.length<3)return null;const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);for(const p of points)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}if(!lo.every(Number.isFinite)||!hi.every(Number.isFinite))return null;let span=Math.max(...hi.map((x,i)=>x-lo[i]));if(maxSize)scale=maxSize/Math.max(.001,span);const off=anchor??[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2],v=[];
 for(const f of faces){const ps=f.points;if(!ps||ps.length<3)continue;const c=color(f.color),n=f.normal??[0,1,0],shade=.72+.28*Math.max(0,n[1])+.06*Math.abs(n[0]);const rgb=c.map(x=>Math.min(1,x*shade));for(let i=1;i+1<ps.length;i++)for(const p of [ps[0],ps[i],ps[i+1]])v.push(...p.map((v,j)=>(v-off[j])*scale),...rgb,0,0)}
 return v.length?new Float32Array(v):null}
function lamp(){const f=[],iron=[.31,.34,.36],brass=[.68,.52,.29],glass=[.78,.67,.37];
 box(f,-.10,0,-.10,.10,.047,.10,iron);box(f,-.085,.047,-.085,.085,.24,.085,glass);for(const x of [-.091,.076])for(const z of [-.091,.076])box(f,x,.04,z,x+.015,.25,z+.015,iron);
 box(f,-.10,.24,-.10,.10,.275,.10,brass);box(f,-.077,.275,-.077,.077,.305,.077,iron);cylinder(f,0,0,[[.305,.045],[.33,.045]],brass,8);
 for(let i=0;i<10;i++){let a=i*Math.PI/10,b=(i+1)*Math.PI/10;const x=.065*Math.cos(a),y=.33+.07*Math.sin(a),u=.065*Math.cos(b),v=.33+.07*Math.sin(b);box(f,Math.min(x,u)-.007,Math.min(y,v)-.007,-.008,Math.max(x,u)+.007,Math.max(y,v)+.007,.008,iron)}return f}
function diving(){const f=[],brass=[.63,.47,.24],steel=[.27,.32,.34],glass=[.19,.56,.66],leather=[.22,.14,.09];for(const x of [-.13,.13]){cylinder(f,x,0,[[0,.105],[.06,.12],[.49,.12],[.55,.095],[.59,.04]],brass,10);cylinder(f,x,0,[[.12,.124],[.16,.124]],steel,10);cylinder(f,x,0,[[.40,.124],[.44,.124]],steel,10);cylinder(f,x,0,[[.59,.036],[.64,.036]],steel,8)}box(f,-.25,.24,-.16,.25,.32,-.09,leather);box(f,-.13,.58,-.02,.13,.63,.02,steel);cylinder(f,0,0,[[.63,.06],[.67,.06]],glass,8);return f}
function torch(){const f=[],wood=[.50,.32,.16],iron=[.23,.24,.26],cloth=[.68,.49,.28];cylinder(f,0,0,[[0,.022],[.48,.025]],wood,8);cylinder(f,0,0,[[.43,.039],[.50,.05],[.57,.033]],iron,8);cylinder(f,0,0,[[.49,.042],[.56,.044],[.61,.023]],cloth,8);return f}
function blockFaces(k){const E=globalThis.MaxxiaEngine,b=E?.mnBlock?.(+k),g=E?.mnShape?.(+k),col=color(b?.color??globalThis.MaxxiaDepths?.UG_BY_ID.get(+k)?.color);if(g?.faces?.length)return g.faces.map(f=>({...f,color:f.color??col}));const f=[];box(f,0,0,0,1,1,1,col);return f}
function gemSample(k,form,name){const f=[],col=color(globalThis.MaxxiaDepths?.UG_BY_ID.get(+k)?.color??'#9d9da9');if(/crystal|specimen|sapphire|amethyst|geode|sulfur|glowstone/.test(name.toLowerCase())){for(let i=0;i<3;i++)cylinder(f,(i-1)*.06,(i%2)*.035,[[0,.055],[.06+i*.03,.062],[.16+i*.035,.045],[.22+i*.035,.002]],col,5);return f}
 if(/mushroom|fungus|sporecap/.test(name.toLowerCase())){cylinder(f,0,0,[[0,.025],[.10,.02],[.15,.03]],[.64,.56,.42],7);cylinder(f,0,0,[[.13,.03],[.15,.12],[.19,.105],[.22,.02]],col,9);return f}
 return blockFaces(k)}
export function fieldMesh(x,held=false){const d=physicalDescriptor(x);if(!d)return null;const key=fieldSignature(x)+(held?"|held":"");if(cache.has(key)){const v=cache.get(key);cache.delete(key);cache.set(key,v);return v}let faces=[],sc=1,max=null,anchor=null;
 if(d.kind==='diving'){faces=diving()}
 else if(d.kind==='sample'){faces=gemSample(d.key,d.form,d.name);max=.31}
 else if(d.kind==='part'){const col=color(globalThis.MaxxiaEngine?.mnBlock?.(+d.key)?.color);rock(faces,[0,0,0],.10,col,+d.key%9);rock(faces,[.08,0,.03],.06,col,2)}
 else if(d.tool){faces=toolMesh(d.key);sc=.78;if(held)anchor=[0,-.32,0]}
 else if(d.bucket){faces=bucketMesh(d.key);sc=.60;if(held)anchor=[0,.50,0]}
 else if(globalThis.MaxxiaAetherstone?.markerInfo(+d.key)?.kind==='lantern'){faces=lamp();if(held)anchor=[0,.40,0]}
 else if(globalThis.MaxxiaAetherstone?.markerInfo(+d.key)?.kind==='walltorch'){faces=torch();if(held){anchor=[0,.16,0];cylinder(faces,0,0,[[.59,.033],[.66,.045],[.78,.019],[.85,.001]],[1,.48,.12],7);cylinder(faces,0,0,[[.60,.023],[.67,.027],[.76,.001]],[1,.92,.40],6)}}
 else {faces=blockFaces(d.key);if(held){max=.32;anchor=[.5,.5,.5]}}
 const v=normalize(faces,sc,max,anchor);if(!v)return null;if(cache.size>=400)cache.delete(cache.keys().next().value);cache.set(key,v);return v}

export const fieldHeldMesh=x=>fieldMesh(x,true);
