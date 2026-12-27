// MD05 • Recipe numbers are persistent. Never reorder these dimensions.
export const options=Object.freeze(Object.fromEntries(Object.entries({
 family:['Hall table','Display stand','Long bench','Open bookcase'],
 size:['Compact','Standard','Grand'],
 support:['Square posts','Trestles','Panel ends','Stepped posts'],
 top:['Plain board','Thick slab','Layered cornice'],
 trim:['Plain','Carved rails','Banded']
}).map(([k,v])=>[k,Object.freeze(v)])));
const shapes=[
 [[1.34,.8,.78],[1.84,.94,.82],[2.45,1.1,.88]],
 [[.7,.68,.86],[.88,.78,1.04],[1.08,.96,1.22]],
 [[1.22,.57,.46],[1.68,.6,.49],[2.25,.66,.52]],
 [[1.24,.7,1.48],[1.76,.76,1.9],[2.24,.82,2.24]]
];
const keys=Object.keys(options);
export function code(recipe){
 if(!recipe||Object.keys(recipe).length!==keys.length||keys.some(k=>!Object.hasOwn(recipe,k)||!Number.isInteger(recipe[k])||!options[k][recipe[k]]))throw Error('Invalid joinery recipe');
 return 'join1-'+keys.map(k=>recipe[k]).join('');
}
export function decode(id){
 if(typeof id!=='string'||!/^join1-[0-3][0-2][0-3][0-2][0-2]$/.test(id))throw Error('Unknown joinery design');
 return Object.freeze(Object.fromEntries(keys.map((k,i)=>[k,+id[i+6]])));
}
export function roll(seed,family){
 if(!Number.isSafeInteger(seed))throw Error('Invalid furniture seed');
 let n=seed|0;
 const r={};
 for(const k of keys){
  n=(Math.imul(n,1664525)+1013904223)|0;
  let v=Math.imul(n^(n>>>16),0x7feb352d);
  r[k]=((v^(v>>>15))>>>0)%options[k].length;
 }
 if(family!==undefined)r.family=family;
 code(r);return Object.freeze(r);
}
export const ids=Object.freeze(Array.from({length:432},(_,i)=>'join1-'+[108,36,9,3,1].map((d,j)=>Math.floor(i/d)%[4,3,4,3,3][j]).join('')));
const cache=new Map();
export function build(id){
 if(cache.has(id))return cache.get(id);
 const recipe=decode(id),{family,size,support,top,trim}=recipe;
 const [width,depth,height]=shapes[family][size],parts=[],surfaces=[];
 let volume=0;
 function piece(role,x,y,z,w,h,d,texture='meWalnut',shade=1){
  // Y denotes the underside. Parts have no independent object identities.
  const box=Object.freeze(['box',x,y+h/2,z,w,h,d]);
  parts.push(Object.freeze({role,box,texture,shade}));
  volume+=w*h*d;
 }
 const thick=[.052,.11,.072][top],under=height-thick,span=width/2-.125,reach=depth/2-.117;
 function board(label,y,w,t,usable,slots){
  surfaces.push(Object.freeze({label,y,width:usable,depth:depth-.12,slots,part:parts.length}));
  piece('board',0,y-t,0,w,t,depth,'meWalnut',1);
 }
 const rack=family===3;
 if(rack){
  const count=size===0?2:3;
  for(let j=0;j<count;j++)board('Shelf '+(j+1),.16+j*(under-.16)/count,width-(support===0?.356:support===3?.334:.38),.052,width-.42,size+1);
 }
 const slots=family===1?1:size+1;
 board(['Dining top','Display top','Seat','Crown'][family],height,width,thick,width-.12,slots);
 const cap=top===2?.045:0,leg=under-cap;
 if(cap)piece('cornice',0,leg,0,width-.055,cap,depth-.055,'meCarved',1.14);
 for(const sign of [-1,1]){
  const x=sign*span;
  if(support===0||support===3){
   for(const z of [-reach,reach]){
    if(support===0)piece('leg',x,0,z,.106,leg,.106,'meWalnut',.84);
    else {
     const foot=.08,collar=.057;
     piece('foot',x,0,z,.15,foot,.15,'meStave',.9);
     piece('post',x,foot,z,.084,leg-foot-collar,.084,'meWalnut',.93);
     piece('capital',x,leg-collar,z,.146,collar,.146,'meCarved',1.09);
    }
   }
  }else if(support===1){
   piece('runner',x,0,0,.156,.07,depth-.05,'meWalnut',.76);
   piece('pier',x,.07,0,.13,leg-.14,depth*.34,'meWalnut',.86);
   piece('shoulder',x,leg-.07,0,.13,.07,depth-.07,'meRail',1.05);
  }else piece('panel',x,0,0,.13,leg,depth-.1,'meWalnut',.81);
  if(trim){
   const z=sign*(depth/2-.02),h=trim===1?.072:.048;
   piece('apron',0,leg-h,z,width-.09,h,.024,trim===1?'meCarved':'meStave',1.05);
   if(trim===2)for(const side of [-1,1])
    piece('stud',side*span,leg-.043,z+sign*.016,.038,.038,.008,'meCarved',1.17);
  }
 }
 if(!rack&&(support===1||support===2))piece('stretcher',0,.105,0,2*span-.13,.085,.087,'meRail',.76);
 const name=options.size[size]+' '+options.family[family].toLowerCase();
 const result=Object.freeze({id,name,recipe,width,height,depth,kg:Math.round(volume*2300)/10,
  parts:Object.freeze(parts),surfaces:Object.freeze(surfaces)});
 cache.set(id,result);return result;
}

// Orthographic part preview. Rasterise visible planes into a small depth buffer.
// Uses the same component boxes as the physical model. No DOM required.
export function preview(id,tile,angle=32,N=240){
 const d=build(id),pixels=new Uint8ClampedArray(N*N*4),depth=new Float32Array(N*N).fill(-Infinity);
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const across=Math.abs(c)*d.width+Math.abs(s)*d.depth,back=Math.abs(s)*d.width+Math.abs(c)*d.depth;
 const scale=N*.88/Math.max(across,d.height*.91+.41*back);
 function proj([x,y,z]){
  const u=x*c-z*s,v=x*s+z*c;
  return [N/2+scale*u,N/2+scale*(.41*v-.91*(y-d.height/2)),v*.91+.41*y];
 }
 for(const part of d.parts){
  const center=part.box.slice(1,4),dims=part.box.slice(4);
  for(const [normal,u,v,sign,light] of [[1,0,2,1,1.18],[0,2,1,Math.sign(s),.71],[2,0,1,Math.sign(c),.94]]){
   const start=center.slice();start[normal]+=sign*dims[normal]/2;start[u]-=dims[u]/2;start[v]-=dims[v]/2;
   const p=proj(start),vec=k=>proj(start.map((q,i)=>q+(i===k?dims[k]:0))).map((q,i)=>q-p[i]);
   const U=vec(u),V=vec(v),det=U[0]*V[1]-U[1]*V[0];
   if(Math.abs(det)<1e-6)continue;
   const range=i=>[Math.max(0,Math.floor(p[i]+Math.min(0,U[i])+Math.min(0,V[i]))),Math.min(N,Math.ceil(p[i]+Math.max(0,U[i])+Math.max(0,V[i])))];
   const [left,right]=range(0),[top,bottom]=range(1);
   for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
    const dx=x+.5-p[0],dy=y+.5-p[1],r=(dx*V[1]-dy*V[0])/det,t=(dy*U[0]-dx*U[1])/det;
    if(r<0||t<0||r>=1||t>=1)continue;
    const o=x+y*N,z=p[2]+r*U[2]+t*V[2];
    if(z<=depth[o])continue;
    depth[o]=z;
    const tx=Math.floor(r*32),ty=Math.floor(t*32),i=(tx+32*ty)*4;
    const band=part.texture==='meStave'&&((ty>=3&&ty<=7)||(ty>=24&&ty<=28));
    const lit=light*part.shade*(Math.min(r,1-r)*dims[u]<.008||Math.min(t,1-t)*dims[v]<.008?.67:1);
    for(let j=0;j<3;j++)pixels[o*4+j]=(band?[106,93,75][j]:tile[i+j])*lit;
    pixels[o*4+3]=255;
   }
  }
 }
 return pixels;
}
