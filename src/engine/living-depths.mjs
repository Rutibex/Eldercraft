// RL08A: deterministic compact natural caves with rare localized wall breaches.
// Exact authored voxels, including air, survive later natural generation.
// Player edits remain the final world layer.
import {mask as caveMask} from '../environment/cave.mjs'
import {coordinateHash as hash} from './imperial-terrain.mjs'
const U=4294967296,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t,fade=t=>t*t*(3-2*t)
const rand=(s,x,y,z,salt)=>hash(s,x,z,salt^Math.imul(y,0x9e3779b1))/U
export const UG_BIOMES=['Limestone hollows','Fungal forests','Crystal grottoes','Drowned caverns','Volcanic depths','Black reservoirs','Caustic wastes','The Underdark']
export const UG_LIQUIDS={slime:66000,oil:66010,acid:66020}
export const UG_ORES=[
 ['Coal ore','#343735','coal'],['Iron ore','#ab7460','iron'],['Copper ore','#6eac95','copper'],['Tin ore','#b5b9b8','tin'],['Silver ore','#dde3ef','silver'],['Gold ore','#e1b645','gold'],['Sulfur ore','#c9c453','sulfur'],['Quartz ore','#e8dce5','quartz'],['Amethyst ore','#9461b5','amethyst'],['Aetherium ore','#71dce3','aetherium'],
 ['Lead ore','#687182','lead'],['Cobalt ore','#4a71b2','cobalt'],['Uraninite ore','#92a453','uraninite'],['Adamantine ore','#825e87','adamantine']
].map(([name,color,key],i)=>({id:66030+i,name,color,key,palette:i<10?i:[3,7,6,8][i-10]}))
export const UG_DECOS=[
 ['Mooncap mushroom','fungus',55,[3,11,12]],['Cave button','fungus',39],['Violet glow fungus','fungus',49,[10,3,13]],['Giant sporecap stem','stem',27],['Giant sporecap crown','cap',33,[5,8,10]],['Cave fern','fern',46],['Glow moss','moss',54,[4,10,5]],['Hanging cave vine','vine',48],['Calcite crystal','crystal',55,[10,9,5]],['Azure crystal','crystal',42,[2,9,15]],['Amethyst cluster','crystal',47,[12,3,14]],['Sulfur bloom','fern',57,[8,7,1]],['Acid reed','fern',54],['Oil shelf fungus','fungus',51],['Deep root','vine',26],['Geode shard','crystal',58,[6,12,15]],['Ceiling crystal','ceiling',58,[5,9,14]],['Forgotten miner’s cache','cache',26],['Broken mine support','support',27],['Miner’s glowstone','lamp',57,[13,10,4]],['Wall sapphire','wallX',42,[2,9,15]],['Wall sapphire','wallNX',42,[2,9,15]],['Wall amethyst','wallZ',47,[12,3,14]],['Wall amethyst','wallNZ',47,[12,3,14]],['Heartleaf water lily','lilypad',37],['Moonblossom lotus','lotus',57]
].map(([name,form,layer,light],i)=>({id:66060+i,name,form,layer,light}))
export const UG_BY_ID=new Map([...UG_ORES,...UG_DECOS].map(r=>[r.id,r]))
const N=18
// Two independent smoothly interpolated 3D fields plus broad chamber,
// detail, temperature, moisture and magic. Chunk includes one-cell halo.
function grid(seed,X,Y,Z,sx,sy,sz,salt){
 const axes=[[X,sx],[Y,sy],[Z,sz]].map(([o,s])=>Array.from({length:N},(_,i)=>{let v=(o+i-1+.5)/s,b=Math.floor(v);return [b,fade(v-b)]}))
 const [xx,yy,zz]=axes, starts=axes.map(a=>a[0][0]),ns=axes.map(a=>a[N-1][0]-a[0][0]+2),[nx,ny,nz]=ns,a=new Float32Array(nx*ny*nz)
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)a[i+nx*(j+ny*k)]=rand(seed,starts[0]+i,starts[1]+j,starts[2]+k,salt)*2-1
 const r=new Float32Array(N**3)
 for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const [i,u]=xx[x],[j,v]=yy[y],[k,w]=zz[z],b=i-starts[0]+nx*(j-starts[1]+ny*(k-starts[2]))
  const e=mix(a[b],a[b+1],u),f=mix(a[b+nx],a[b+nx+1],u),g=mix(a[b+nx*ny],a[b+nx*ny+1],u),h=mix(a[b+nx*(ny+1)],a[b+nx*(ny+1)+1],u)
  r[x+N*(y+N*z)]=mix(mix(e,f,v),mix(g,h,v),w)
 }return r
}
const idx=(x,y,z)=>x+1+N*(y+1+N*(z+1))
function profile(temp,wet,magic,y){
 if(wet>.42&&magic<.18)return 3
 if(magic>.46&&wet>-.25)return 2
 if(y< -48&&temp>.34)return 4
 if(y< -30&&temp<-.30&&wet<-.12)return 5
 if(y< -44&&magic<-.37&&wet>.05)return 6
 if(wet>.10&&temp>-.48)return 1
 if(y< -72&&magic>-.05)return 7
 return 0
}
export function biomeAt(seed,x,y,z){
 function value(sx,sy,sz,k){const [X,Y,Z]=[x/sx,y/sy,z/sz],i=Math.floor(X),j=Math.floor(Y),l=Math.floor(Z),u=fade(X-i),v=fade(Y-j),w=fade(Z-l),a=(i,j,l)=>rand(seed,i,j,l,k)*2-1;return mix(mix(mix(a(i,j,l),a(i+1,j,l),u),mix(a(i,j+1,l),a(i+1,j+1,l),u),v),mix(mix(a(i,j,l+1),a(i+1,j,l+1),u),mix(a(i,j+1,l+1),a(i+1,j+1,l+1),u),v),w)}
 return profile(value(120,78,120,8421),value(100,70,100,8422),value(128,64,128,8423),y)
}
export class LivingDepths{
 constructor(seed){this.seed=seed;this.plans=new Map()}
 clear(){this.plans.clear()}
 fields(cx,cy,cz){
  const X=cx*16,Y=cy*16,Z=cz*16,S=this.seed
  const g=(x,y,z,k)=>grid(S,X,Y,Z,x,y,z,k)
  const a=g(31,24,33,8411),b=g(36,27,30,8412),big=g(50,25,48,8413),rough=g(9,7,9,8414),t=g(120,78,120,8421),w=g(100,70,100,8422),m=g(128,64,128,8423)
  return {a,b,big,rough,t,w,m}
 }
 // Each independent cavern is anchored in one 64m XYZ district. Neighbor
 // ownership is canonical, no dependence on which chunk generates first.
 pocket(i,j,k){
  const S=this.seed,r=n=>rand(S,i,j,k,8500+n)
  if(r(0)>.52)return null
  const great=r(10)<.09&&j<=-2;
  return {x:i*64+16+r(1)*32,y:j*64+20+r(2)*24,z:k*64+16+r(3)*32,rx:great?15+r(4)*5:5.5+r(4)*6.5,ry:great?6+r(5)*4:3+r(5)*3.8,rz:great?15+r(6)*5:5.5+r(6)*6.5,wet:r(7),seed:r(8),shift:r(9)}
 }
 pocketList(cx,cy,cz){
  const X=cx*16,Y=cy*16,Z=cz*16,a=[]
  for(let i=Math.floor((X-40)/64);i<=Math.floor((X+56)/64);i++)for(let j=Math.floor((Y-24)/64);j<=Math.floor((Y+40)/64);j++)for(let k=Math.floor((Z-40)/64);k<=Math.floor((Z+56)/64);k++){
   const p=this.pocket(i,j,k);if(!p||p.y>-5||p.y< -243)continue
   if(p.x+p.rx+2<X-1||p.x-p.rx-2>X+17||p.y+p.ry+2<Y-1||p.y-p.ry-2>Y+17||p.z+p.rz+2<Z-1||p.z-p.rz-2>Z+17)continue
   a.push(p)
  }return a
 }
 passages(cx,cy,cz){
  const X=cx*16,Y=cy*16,Z=cz*16,IX=Math.floor(X/64),IY=Math.floor(Y/64),IZ=Math.floor(Z/64),out=[]
  for(let k=IZ-1;k<=IZ+1;k++)for(let j=IY-1;j<=IY+1;j++)for(let i=IX-1;i<=IX+1;i++){
   const a=this.pocket(i,j,k);if(!a||a.y> -5||a.y< -243)continue
   for(const [dx,dy,dz] of [[1,0,0],[0,0,1],[0,1,0]]){
    if(rand(this.seed,i,j,k,8591+dx+2*dz+3*dy)>(dy?.35:.72))continue
    const b=this.pocket(i+dx,j+dy,k+dz);if(!b||b.y> -5||b.y< -243)continue
    const r=1.45+rand(this.seed,i,j,k,8599)*.9,
     v=[(a.x+b.x)/2+(dy?6:dz?9:0),(a.y+b.y)/2+5*Math.sin(a.seed*6.28),(a.z+b.z)/2+(dy?7:dx?9:0)]
    for(const [p,q] of [[[a.x,a.y,a.z],v],[v,[b.x,b.y,b.z]]]){
     if(p.every((n,index)=>Math.min(n,q[index])-r>[X+17,Y+17,Z+17][index]||Math.max(n,q[index])+r<[X-1,Y-1,Z-1][index]))continue
     if([0,1,2].some(index=>Math.min(p[index],q[index])-r>[X+17,Y+17,Z+17][index]||Math.max(p[index],q[index])+r<[X-1,Y-1,Z-1][index]))continue
     const delta=q.map((n,i)=>n-p[i]),length=delta.reduce((n,x)=>n+x*x,0);out.push({p,delta,length,r:r*r,box:[...p.map((n,i)=>Math.min(n,q[i])-r),...p.map((n,i)=>Math.max(n,q[i])+r)]})
    }
   }
  }return out
 }
 // UG05: deposits are clustered in 12m XYZ ownership cells, with a
 // depth progression and several extended seam/blob patterns.
 ore(x,y,z,biome){
  const S=this.seed,i=Math.floor(x/12),j=Math.floor(y/10),k=Math.floor(z/12),r=n=>rand(S,i,j,k,8700+n)
  if(r(0)>.72)return 0
  const dx=x-(i*12+2+Math.floor(r(1)*8)),dy=y-(j*10+2+Math.floor(r(2)*6)),dz=z-(k*12+2+Math.floor(r(3)*8))
  const roll=r(4),depth=Math.max(0,-y)
  const options=depth<20?[0,1,2,3,7]:depth<64?[0,1,2,3,4,5,7,10]:depth<120?[1,2,4,5,6,7,8,10,11]:[4,5,6,8,9,10,11,12,13]
  let n=options[Math.floor(roll*options.length)]
  if(biome===2&&r(8)<.7)n=[7,8,9][Math.floor(r(9)*3)]
  if(biome===4&&r(8)<.65)n=6
  if(biome===7&&depth>90&&r(8)<.18)n=9
  const vein=r(5)<.25,blob=r(5)>.72
  const v=vein?((dx+.6*dz)**2/2+dy*dy/2+dz*dz/20):blob?(dx*dx+dy*dy+dz*dz)/5:(dx*dx/5+dy*dy/2+dz*dz/5)
  return v<(1+rand(S,x,y,z,8790)*.3)?UG_ORES[n].id:0
 }
 // One candidate weathering aperture per canonical 20m XYZ cell, at
 // most 5–7m wide, applied only to an actual intersecting cave wall.
 // The lattice is absolute so seams and chunk loading order are unchanged.
 apertures(cx,cy,cz){
  const X=cx*16,Y=cy*16,Z=cz*16,S=this.seed,out=[];
  for(let i=Math.floor((X-4)/20);i<=Math.floor((X+20)/20);i++)for(let j=Math.floor((Y-4)/20);j<=Math.floor((Y+20)/20);j++)for(let k=Math.floor((Z-4)/20);k<=Math.floor((Z+20)/20);k++){
   const r=n=>rand(S,i,j,k,8920+n);if(r(0)>.78)continue;
   const p=[i*20+4+r(1)*12,j*20+4+r(2)*12,k*20+4+r(3)*12],radius=2.1+r(4)*1.4;
   if(p[0]+radius<X||p[0]-radius>X+16||p[1]+radius<Y||p[1]-radius>Y+16||p[2]+radius<Z||p[2]-radius>Z+16)continue;
   out.push({p,r2:radius*radius});
  }return out;
 }
 // Base is the already stamped dungeon. A mask records every authored
 // voxel irrespective of material equality, including air and stairs.
 apply(base,cx,cy,cz,tile,heritage=false,natural=base,architecture=null){
  const X=cx*16,Y=cy*16,Z=cz*16,S=this.seed
  if(Y>=Math.min(100,(tile?.hi??10)-6)||Y+16<=-248||heritage&&Y>=-16)return base
  const {a,b,big,rough,t,w,m}=this.fields(cx,cy,cz),pockets=this.pocketList(cx,cy,cz),links=this.passages(cx,cy,cz),mask=new Uint8Array(N**3),bio=new Uint8Array(N**3),liquids=new Int32Array(N**3)
  for(let z=-1;z<=16;z++)for(let y=-1;y<=16;y++)for(let x=-1;x<=16;x++){
   const q=idx(x,y,z),wx=X+x+.5,wy=Y+y+.5,wz=Z+z+.5,top=tile?tile.v[clamp(x,0,16)+17*clamp(z,0,16)]/8:10,d=top-wy
   if(d<7||wy< -248)continue
   const biome=bio[q]=profile(t[q],w[q],m[q],wy),depth=clamp((d-7)/16,.15,1)
   const width=(.12+.035*Math.max(0,big[q]))*depth
   const tunnel=Math.abs(a[q]+rough[q]*.12)<width&&Math.abs(b[q]-rough[q]*.10)<width
   const cavern=Math.abs(big[q]+rough[q]*.08)>(.91-.035*clamp((d-30)/90,0,1))&&d>16
   let carved=tunnel||cavern,chosen=null
   if(!carved)for(const l of links){if(wx<l.box[0]||wy<l.box[1]||wz<l.box[2]||wx>l.box[3]||wy>l.box[4]||wz>l.box[5])continue;const dx=wx-l.p[0],dy=wy-l.p[1],dz=wz-l.p[2],t=clamp((dx*l.delta[0]+dy*l.delta[1]+dz*l.delta[2])/l.length,0,1);if((dx-l.delta[0]*t)**2+(dy-l.delta[1]*t)**2+(dz-l.delta[2]*t)**2<l.r){carved=true;break}}
   for(const p of pockets){
    const dx=(wx-p.x)/p.rx,dy=(wy-p.y)/p.ry,dz=(wz-p.z)/p.rz
    if(dx*dx+dy*dy+dz*dz<1+rough[q]*.14){carved=true;chosen=p;break}
   }
   if(carved){mask[q]=1
    if(chosen&&chosen.wet<.66&&d>12&&(wy<chosen.y-chosen.ry*.18||chosen.shift<.65&&Math.floor(wx)===Math.floor(chosen.x)&&Math.floor(wz)===Math.floor(chosen.z)&&Math.floor(wy)===Math.floor(chosen.y+chosen.ry*.68))){
     
     // A pocket chooses one liquid using its canonical anchor hash, not
     // local biome gradients, so a basin does not become a patchwork.
     const v=chosen.seed,deep=chosen.y
     liquids[q]=deep< -85&&v<.20?6810:deep< -45&&v<.34?UG_LIQUIDS.acid:deep< -35&&v<.50?UG_LIQUIDS.oil:v<.64?UG_LIQUIDS.slime:6800
    }
   }
  }
  let arr=null
  const get=i=>arr?arr[i]:typeof base==='number'?base:base[i]
  const set=(i,v)=>{if(get(i)===v)return;arr??=typeof base==='number'?new Uint32Array(4096).fill(base):Uint32Array.from(base);arr[i]=v}
  const isrock=v=>[6,7,8,9,19,6820].includes(v)||v>=66030&&v<=66043
  const baseAt=i=>typeof base==='number'?base:base[i],naturalAt=i=>typeof natural==='number'?natural:natural[i],auth=i=>architecture?.[i]===1;
  const hasArchitecture=architecture?.some(v=>v===1),aps=hasArchitecture?this.apertures(cx,cy,cz):[];
  const interior=i=>auth(i)&&baseAt(i)===0;
  const backing=(x,y,z,i)=>hasArchitecture&&isrock(baseAt(i))&&((y>0&&interior(i-256))||(y<15&&interior(i+256))||(x>0&&interior(i-1))||(x<15&&interior(i+1))||(z>0&&interior(i-16))||(z<15&&interior(i+16)));
  // Restrict erosion to a coarse side wall facing real dungeon air and
  // natural void. Never cut floors, ceilings, stairs, utility markers,
  // door frames, or flood an authored room. The cavity outside the wall
  // retains its complete liquid/biome state.
  const wall=v=>[6,7,8,10,11,12,13,14,15,16,19,6820,6821].includes(v);
  const breach=(x,y,z,i,q,prior)=>{
   if(!wall(baseAt(i))||!aps.length||y===0||y===15)return false;
   if(auth(i-256)&&baseAt(i-256)===0||auth(i+256)&&baseAt(i+256)===0)return false;
   if(!aps.some(a=>(X+x+.5-a.p[0])**2+(Y+y+.5-a.p[1])**2+(Z+z+.5-a.p[2])**2<a.r2))return false;
   // Both sides known in this chunk. Refusing an unknown boundary avoids
   // making an unsupported floor or a hole in a doorway at a seam.
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(x+dx<0||x+dx>15||x-dx<0||x-dx>15||z+dz<0||z+dz>15||z-dz<0||z-dz>15)continue;
    const a=i+dx+16*dz,b=i-dx-16*dz,nb=q-dx-dz*N*N;
    if(auth(a)&&baseAt(a)===0&&!auth(b)&&(mask[nb]&&!liquids[nb]||naturalAt(b)===0||caveMask(naturalAt(b))))return true;
   }return false;
  };
  for(let z=0;z<16;z++)for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   const q=idx(x,y,z),i=x+16*(z+16*y),wy=Y+y
   const prior=naturalAt(i),h=tile?tile.v[x+17*z]/8:10
   if(auth(i)){if(breach(x,y,z,i,q,prior))set(i,0);continue}
   if(backing(x,y,z,i)){if(mask[q]&&breach(x,y,z,i,q,prior))set(i,0);continue}
   if(mask[q]){set(i,liquids[q]);continue}
   if(!heritage&&wy<h-7&&(prior===0||caveMask(prior))&&prior!==get(i)){set(i,prior);continue}

   // Replace only native rock with finite deposits, never architecture.
   if([6,7,8,9,19,6820].includes(get(i))&&wy< -4){const id=this.ore(X+x,wy,Z+z,bio[q]);if(id)set(i,id)}
  }
  // UG06/07. Surface decoration after excavation; only real empty cells
  // with actual floor/ceiling support. Border supports use halo field;
  // boundary decoration is restricted to fully evaluated local support.
  let cachePlaced=false;const campChunk=rand(S,cx,cy,cz,8888)<.055;
  for(let z=0;z<16;z++)for(let y=1;y<15;y++)for(let x=0;x<16;x++){
   const q=idx(x,y,z),i=x+16*(z+16*y),wy=Y+y
   if(auth(i)||!mask[q]||get(i)!==0||wy>-5)continue
   const biome=bio[q],r=rand(S,X+x,wy,Z+z,8801)
   const colony=rand(S,Math.floor((X+x)/6),Math.floor(wy/5),Math.floor((Z+z)/6),8802)
   if(!mask[q-N]&&isrock(get(i-256))){
    if(campChunk&&!cachePlaced&&wy< -12&&x>0&&x<15&&z>0&&z<15&&r<.16&&!auth(i+1)&&!auth(i-1)&&!auth(i+256)&&get(i+1)===0&&get(i-1)===0&&get(i+256)===0&&isrock(get(i-256+1))&&isrock(get(i-256-1))){
     set(i,66077);set(i+1,66079);set(i-1,66078);cachePlaced=true;continue
    }
    const camp=pockets.find(p=>p.shift>.69&&p.wet>.66&&Math.abs(wy-p.y+p.ry)<4&&Math.abs(X+x-Math.floor(p.x))<=2&&Math.abs(Z+z-Math.floor(p.z))<=2)
    if(camp){const dx=X+x-Math.floor(camp.x),dz=Z+z-Math.floor(camp.z);if(dx===0&&dz===0){set(i,66077);continue}if(dx===1&&dz===0){set(i,66079);continue}if(dx===-1&&dz===0){set(i,66078);continue}if(dx===0&&dz===1){set(i,24);continue}}

    if(r<(biome===1?.16:biome===2?.13:biome===7?.10:.035)*(colony>.55?1.6:.6)){
     const sets=[[1,5,8,6],[0,1,2,6],[8,9,10,15],[5,6,9],[11,8,9],[13,1,14],[12,11,9],[0,2,6,10,15]]
     const choices=sets[biome],n=choices[Math.floor(rand(S,X+x,wy,Z+z,8803)*choices.length)]
     set(i,UG_DECOS[n].id)
    }else if(biome===1&&r>.94&&colony>.72&&y<13&&!auth(i+256)&&!auth(i+512)&&get(i+256)===0&&get(i+512)===0){
     set(i,UG_DECOS[3].id);set(i+256,UG_DECOS[3].id);set(i+512,UG_DECOS[4].id);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(x+dx>=0&&x+dx<16&&z+dz>=0&&z+dz<16&&!auth(i+512+dx+16*dz)&&get(i+512+dx+16*dz)===0)set(i+512+dx+16*dz,UG_DECOS[4].id)
    }
   }else if(!mask[q+N]&&isrock(get(i+256))&&r<.021){set(i,UG_DECOS[biome===2?16:biome===1?7:14].id)}
   else if(biome===2&&r<.08){for(const [dx,dz,id] of [[-1,0,66080],[1,0,66081],[0,-1,66082],[0,1,66083]])if(x+dx>=0&&x+dx<16&&z+dz>=0&&z+dz<16&&!mask[q+dx+dz*N*N]&&isrock(get(i+dx+16*dz))){set(i,id);break}}

  }
  return arr??base
 }
}
