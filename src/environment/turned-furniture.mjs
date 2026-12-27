// MD06. Dimensions are metres. Profiles run from the floor to the work surface.
export const options=Object.freeze(Object.fromEntries(Object.entries({
 family:['Round table','Pedestal','Stool','Temple column'],
 size:['Compact','Standard','Grand'],
 support:['Tuscan','Baluster','Fluted','Tripod'],
 top:['Disc','Bevel','Drum'],
 trim:['Plain','Gadrooned','Scalloped']
}).map(([k,a])=>[k,Object.freeze(a)])));
const keys=Object.keys(options);
export const ids=Object.freeze(Array.from({length:432},(_,i)=>'turn1-'+[108,36,9,3,1].map((v,j)=>Math.floor(i/v)%[4,3,4,3,3][j]).join('')));
export function code(r){
 if(!r||Object.keys(r).length!==5||keys.some(k=>!Object.hasOwn(r,k)||!Number.isInteger(r[k])||!options[k][r[k]]))throw Error('Invalid turned design');
 return 'turn1-'+keys.map(k=>r[k]).join('');
}
export function decode(id){
 if(typeof id!=='string'||!/^turn1-[0-3][0-2][0-3][0-2][0-2]$/.test(id))throw Error('Unknown turned design');
 return Object.freeze(Object.fromEntries(keys.map((k,i)=>[k,+id[i+6]])));
}
export function roll(seed,family){
 if(!Number.isSafeInteger(seed))throw Error('Invalid seed');
 let x=seed|0;
 for(let i=0;i<3;i++)x=Math.imul(x^(x>>>16),0x45d9f3b);
 const r=decode(ids[(x>>>0)%ids.length]);
 return family===undefined?r:decode(code({...r,family}));
}
const dimensions=[
 [[1.24,.74],[1.6,.82],[2.04,.88]],
 [[.72,.83],[.9,1.08],[1.06,1.3]],
 [[.64,.42],[.74,.48],[.86,.54]],
 [[.82,1.46],[1,1.9],[1.18,2.24]]
];
const models=new Map();
export function build(id){
 if(models.has(id))return models.get(id);
 const recipe=decode(id),{family,size,support,top,trim}=recipe;
 const [width,height]=dimensions[family][size],R=width/2;
 const parts=[],surfaces=[];
 let volume=0;
 // Each band has a generating curve (height fraction, radius) and a conservative cylinder.
 function band(role,x,z,y,h,curve,texture='meWalnut',lobes=0,amount=0){
  const radius=Math.max(...curve.map(row=>row[1]));
  for(let i=1;i<curve.length;i++){
   const [s,a]=curve[i-1],[t,b]=curve[i];
   volume+=Math.PI*h*(t-s)*(a*a+a*b+b*b)/3*(1-amount+amount*amount*.375);
  }
  parts.push(Object.freeze({role,texture,lobes,amount,curve:Object.freeze(curve.map(Object.freeze)),
   box:Object.freeze(['cylinder',x,y+h/2,z,radius,h])}));
 }
 const thickness=[.062,.084,.136][top]*(family===2?.78:1);
 const collar=trim?Math.min(.063,height*.085):0,shaft=height-thickness-collar;
 const tripod=support===3;
 for(let j=0;j<(tripod?3:1);j++){
  const theta=(j/3)*2*Math.PI+Math.PI/2;
  const x=tripod?R*.62*Math.cos(theta):0,z=tripod?R*.62*Math.sin(theta):0;
  const r=R*(tripod?.21:[.54,.8,.77,.93][family]);
  const core=r*(tripod?.48:support===1?.29:family===0?.32:.48);
  const base=Math.min(shaft*.19,.155),cap=Math.min(shaft*.17,.14),body=shaft-base-cap;
  band('foot',x,z,0,base,[[0,r*.91],[.18,r],[.42,r],[.55,r*.82],[.82,core*1.15],[1,core]],'meRail');
  if(support===1||tripod){
   const split=base+body*.43;
   band('bulb',x,z,base,body*.43,[[0,core],[.13,core*.9],[.32,r*.68],[.57,r*.77],[.8,r*.65],[1,core]]);
   band('neck',x,z,split,body*.57,[[0,core],[.23,core*.68],[.69,core*.75],[.88,core*1.28],[1,core]]);
  }else band('shaft',x,z,base,body,[[0,core],[.1,core*1.05],[.82,core*.9],[1,core]],'meWalnut',support===2?10:0,support===2?.22:0);
  band('capital',x,z,shaft-cap,cap,[[0,core],[.23,core*1.25],[.4,core*1.08],[.84,r*.9],[1,r*.9]],'meCarved',trim===1?8:0,trim===1?.12:0);
 }
 if(trim)band('frieze',0,0,shaft,collar,[[0,R*.86],[.38,R*.96],[.75,R*.96],[1,R*.9]],'meCarved',trim===1?16:8,trim===1?.075:.135);
 const curves=[[[0,R],[1,R]],[[0,R*.82],[.62,R],[.84,R],[1,R*.94]],[[0,R*.92],[.12,R],[.23,R],[.32,R*.94],[.75,R*.94],[.83,R],[1,R]]];
 const radius=curves[top].at(-1)[1]*Math.cos(Math.PI/24)-.008;
 surfaces.push(Object.freeze({label:options.family[family]+' top',y:height,radius,width:radius*1.85,depth:radius*1.85,slots:family===0?size+1:1,part:parts.length}));
 band('top',0,0,height-thickness,thickness,curves[top],'meWalnut');
 const result=Object.freeze({id,recipe,name:options.size[size]+' '+options.family[family].toLowerCase(),width,depth:width,height,
  kg:Math.round(volume*2300)/10,parts:Object.freeze(parts),surfaces:Object.freeze(surfaces)});
 models.set(id,result);return result;
}
// A shared ring mesh for the world and the software preview. Cache only recently used designs.
const meshes=new Map();
export function mesh(id,distant=false,model=null){
 const key=id+(distant?':far':'');
 if(meshes.has(key))return meshes.get(key);
 const d=model||build(id),faces=[];
 const emit=(texture,points,shade,uv)=>faces.push({texture,points,shade,uv});
 for(const part of d.parts){
  const [,x,y,z,r,h]=part.box,board=part.role==='top';
  const N=d.round?(distant?12:24):distant?(board?12:8):part.lobes?part.lobes*3:board?24:d.recipe.support===3?8:12;
  const curve=distant?[part.curve[0],part.curve.at(-1)]:part.curve;
  const ring=curve.map(([v,radius])=>Array.from({length:N},(_,j)=>{
   const a=2*Math.PI*j/N,k=radius*(1-(distant?0:part.amount)*(1-Math.cos(a*part.lobes))/2);
   return [x+k*Math.cos(a),y+h*(v-.5),z+k*Math.sin(a)];
  }));
  for(let j=0;j<N;j++){
   const k=(j+1)%N,wrap=N>=24?6:2,u=(j%(N/wrap))/(N/wrap),v=u+wrap/N;
   for(let i=1;i<ring.length;i++){
    const A=ring[i],B=ring[i-1],dx=A[k][0]-A[j][0],dz=A[k][2]-A[j][2],dist=Math.hypot(dx,dz);
    const slope=Math.hypot(A[j][0]-x,A[j][2]-z)-Math.hypot(B[j][0]-x,B[j][2]-z);
    const light=.82+.21*(dx*.55+dz*.83)/dist-.14*Math.sign(slope);
    const hi=1-curve[i][0],lo=1-curve[i-1][0];
    emit(board?'meRail':part.texture,[A[j],A[k],B[k],B[j]],light,[[u,hi],[v,hi],[v,lo],[u,lo]]);
   }
   for(const high of [false,true]){
    if(d.group==='Baskets'&&high){
     if(part.role==='basket rim'){
      const rim=ring.at(-1),inside=p=>[p[0]*.88,p[1],p[2]*.88],bottom=p=>[p[0]*.59,d.height*.12,p[2]*.59];
      const a=rim[j],b=rim[k],c=inside(a),e=inside(b),f=bottom(a),g=bottom(b),mid=[0,d.height*.12,0];
      emit(part.texture,[a,b,e,c],1.16);
      emit('meWalnut',[e,c,f,g],.48);
      emit('meLid',[g,f,mid,mid],.38);
     }
     continue;
    }
    if(d.group==='Baskets'&&!high&&part.role!=='foot')continue;
    // Omit buried caps. Keep the underside of the capital and the tabletop.
    if(high&&['bulb','neck'].includes(part.role))continue;
    if(!high&&['bulb','neck','shaft'].includes(part.role))continue;
    const edge=high?ring.at(-1):ring[0],mid=[x,edge[j][1],z];
    const pts=[edge[j],edge[k],mid,mid];
    emit(part.texture,pts,high?1:.55,pts.map(p=>[.5+(p[0]-x)/(2*r),.5+(p[2]-z)/(2*r)]));
   }
  }
 }
 if(meshes.size>=16)meshes.delete(meshes.keys().next().value);
 meshes.set(key,faces);return faces;
}

// Orthographic z-buffer. Interpolate the same UV coordinates used by world-art.
export function preview(id,tile,angle=32,N=240){
 const d=build(id),out=new Uint8ClampedArray(N*N*4),depth=new Float32Array(N*N).fill(-Infinity);
 const s=Math.sin(angle*Math.PI/180),c=Math.cos(angle*Math.PI/180);
 const scale=.9*N/Math.max(d.width,d.height*.91+d.width*.41);
 function project([x,y,z]){
  const v=x*s+z*c;
  return [N/2+scale*(x*c-z*s),N/2+scale*(.41*v-.91*(y-d.height/2)),v*.91+.41*y];
 }
 for(const f of mesh(id)){
  const p=f.points.map(project);
  for(const [a,b,k] of [[0,1,2],[0,2,3]]){
   const [A,B,C]=[p[a],p[b],p[k]],X=B[0]-A[0],Y=B[1]-A[1],U=C[0]-A[0],V=C[1]-A[1],det=X*V-Y*U;
   if(Math.abs(det)<1e-8)continue;
   const lo=i=>Math.max(0,Math.floor(Math.min(A[i],B[i],C[i]))),hi=i=>Math.min(N,Math.ceil(Math.max(A[i],B[i],C[i])));
   const x1=hi(0),y1=hi(1),x0=lo(0);
   for(let y=lo(1);y<y1;y++)for(let x=x0;x<x1;x++){
    const dx=x+.5-A[0],dy=y+.5-A[1],u=(dx*V-dy*U)/det,v=(dy*X-dx*Y)/det,w=1-u-v;
    if(Math.min(u,v,w)<-1e-7)continue;
    const z=A[2]*w+B[2]*u+C[2]*v,t=y*N+x;
    if(z<=depth[t])continue;
    depth[t]=z;
    const uv=i=>Math.min(31,Math.max(0,Math.floor(32*(w*f.uv[a][i]+u*f.uv[b][i]+v*f.uv[k][i]))));
    const index=(uv(0)+uv(1)*32)*4;
    for(let j=0;j<3;j++)out[t*4+j]=tile[index+j]*f.shade;
    out[t*4+3]=255;
   }
  }
 }
 return out;
}
