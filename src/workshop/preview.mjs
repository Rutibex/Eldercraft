// Software proof of the game's UVs and surface layers. Shading is fixed for comparison.
import {raw} from './tiles.mjs';
import {index,contents,accessory44,bindingHues,Textiles,Lamps} from './core.mjs';
import {spriteFaces} from '../environment/spatial.mjs';
import * as M from '../environment/material-art.mjs';
import * as H from '../environment/hues.mjs';
import * as W from '../environment/weathering.mjs';
const originals=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,Uint8Array.from(atob(v),c=>c.charCodeAt(0))]));
const masks=W.masks(),cache=new Map(),clamp=x=>Math.min(1,Math.max(0,x));
function tint(name,d,skin){
 const key=JSON.stringify([name,d.skin,d.hues,d.weather]);
 if(cache.has(key))return cache.get(key);
 const base=name.startsWith('lamp')?Lamps.pixels(name):originals[name];
 if(!base)throw Error('Missing artwork '+name);
 const [main,sub,mask]=H.binding(name),primary=d.hues[main]??d.hues.primary??0;
 const w=d.weather,seed=w.seed??0,buf=new Uint8ClampedArray(base);
 for(let i=0;i<4096;i+=4){
  if(!base[i+3])continue;
  const x=(i>>2)%32,y=i>>7;
  let lum=(.299*base[i]+.587*base[i+1]+.114*base[i+2])/255;
  const detail=mask===1?(y>=3&&y<8)||(y>=24&&y<29):mask===2?x>=9&&x<23&&y>=11&&y<27:mask===3?(base[i]===66&&base[i+1]===64||base[i]===230&&base[i+1]===182):mask===4&&lum>.52;
  const hue=H.catalogue[detail?d.hues[sub]??primary:primary].rgb;
  const use=skin&&!(detail&&mask<4)&&lum>=.145,mul=.73+.56*lum;
  if(use)lum=(.299*Math.min(255,skin[i]*mul)+.587*Math.min(255,skin[i+1]*mul)+.114*Math.min(255,skin[i+2]*mul))/255;
  const m=4*((seed%4)*32+x+128*((seed>>2)*32+y)),g=masks[m+1]/255,cloud=masks[m]/255*.8+g*.2;
  const edge=Math.min(x,y,31-x,31-y),glow=Math.max(0,1-Math.abs((x+y+seed*5)%32-16)/5);
  for(let j=0;j<3;j++){
   let v=hue?(lum<.5?2*lum*hue[j]/255:1-(2-2*lum)*(1-hue[j]/255)):use?clamp(skin[i+j]*mul/255):base[i+j]/255;
   if(!(mask===2&&detail)){
    if(w.finish===1)v=(v*.68+lum*.32)*.83+.06;
    if(w.finish===2)v=v*[.95,.79,.62][j]+[.1,.06,.02][j]*(glow+.3);
    if(w.finish===3)v=v*1.08+.23*glow*glow+(edge<=1?.09:0);
    if(w.finish===4)v=v*[.9,.64,.64][j]+[.1,.01,.01][j]+(glow>.72?.32:0);
    if(w.finish===5)v=v*[.52,.62,.74][j]+(cloud+glow*.26>.8?.25:0)+glow*.12;
    if(w.wear){
     if(edge<2&&g<w.wear*.16)v=v*.52+[.87,.72,.48][j]*.48;
     const line=masks[m+2];
     if(line>=256-23*w.wear)v*=.43;else if(line<130&&line>=126-23*w.wear)v+=.19;
    }
    if(w.dirt)v+=([.24,.175,.105][j]+g*.14-v)*clamp((cloud+.12*y/31+.12*w.dirt-.74)*4)*.73;
    if(w.rust)v+=([.24,.09,.04][j]+g*[.58,.3,.055][j]-v)*clamp((cloud+.094*w.rust-.82)/.15)*(detail||mask===2?.96:skin&&M.resolve(d.skin).family==='Metal'?.8:.34);
    if(w.moss)v+=([.08,.16,.065][j]+[.45,.46,.155][j]*Math.floor(g*4)*.28-v)*clamp((1-cloud+.11*w.moss+.08*y/31-.84)/.15)*.86;
    if(w.char)v+=([.047,.036,.033][j]+g*.071-v)*clamp((cloud+.13*w.char-.81)/.18);
    if(w.cracks){const l=masks[m+3];if(l>=256-28*w.cracks)v*=.18;else if(l<128&&l>=128-28*w.cracks)v+=.13}
   }
   buf[i+j]=v*255;
  }
 }
 if(cache.size>=96)cache.delete(cache.keys().next().value);
 cache.set(key,buf);return buf;
}
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function render(d,angle=24,N=320,zoom=1,pitch=23,lit=false,ms=0,scene=null){
 const r=index.get(d.id),[width,depth,baseHeight]=r.dims;
 const dressing=contents(d),height=Math.max(baseHeight,...dressing.map(o=>o.position[1]+index.get(o.asset.slice(3)).dims[2]));
 if(r.textile?.floor)pitch=Math.max(64,pitch);
 const rad=Math.PI/180,cos=Math.cos(angle*rad),sin=Math.sin(angle*rad),up=Math.sin(pitch*rad),front=Math.cos(pitch*rad);
 const scale=N*.86*zoom/Math.max(width*Math.abs(cos)+depth*Math.abs(sin),height*front+(width*Math.abs(sin)+depth*Math.abs(cos))*up);
 const project=scene?.project??(([x,y,z])=>[N/2+scale*(x*cos-z*sin),N/2+scale*(up*(x*sin+z*cos)-front*(y-height/2)),(x*sin+z*cos)*front+up*y]);
 const faces=spriteFaces(r.object);
 if(r.textile)for(const f of faces){f.loose=true;f.ink=Textiles.pixels(r.textile,d.weave,d.hues,H.catalogue,d.weather,d.skin?M.tile(d.skin):null,d.skin)}
 if(r.textile?.tableware)faces[0].points=faces[0].points.map(([x,y])=>[x*cos,y,-x*sin]);
 if(r.lamp){
  const tile=Lamps.frame(r.lamp,ms,d.unlit);
  for(const f of faces)f.id=tile;
  if(r.lamp.mode==='billboard'){
   faces[0].points=faces[0].points.map(([x,y])=>[x*cos,y,-x*sin]);
  }
 }
 if(lit&&r.special?.hearth){
  const [,y,z]=r.special.hearth;
  for(let j=-1;j<=1;j++){
   const x=j*width*.128,h=(r.family==='Ovens'?.29:.53)*(j===0?1.08:.91);
   faces.push({id:'meBurn'+(2+j*2),loose:true,tint:1,points:[[-.175,h],[.175,h],[.175,0],[-.175,0]].map(([u,v])=>[x+u*cos,y-.05+v,z-u*sin])});
  }
 }
 if(d.id==='chest'||d.id==='lantern'){
  const w=width/2,h=height;
  faces[0]={id:d.id==='chest'?'meChest'+((Math.round(angle/45)%8+8)%8):'meFlame0',points:[[-w,h,0],[w,h,0],[w,0,0],[-w,0,0]].map(([x,y])=>[x*cos,y,-x*sin]),tint:1};
 }
 for(const child of dressing){
  const obj=index.get(child.asset.slice(3)).object;
  const pose={...obj,position:child.position};
  if(obj.template==='lantern'){pose.sprite='meFlame0';pose.rotation=[angle,0,0]}
  const ware=Textiles.Ware.designs[obj.template]??Textiles.Vessels.designs[obj.template]??Textiles.Food.designs[obj.template]??Textiles.Scribe.designs[obj.template]??Textiles.Effects.designs[obj.template]??Textiles.Music.designs[obj.template]??Textiles.Smith.designs[obj.template]??Textiles.Craft.designs[obj.template]??Textiles.Lab.designs[obj.template]??Textiles.Inn.designs[obj.template]??Textiles.Market.designs[obj.template]??Textiles.Field.designs[obj.template]??Textiles.Jail.designs[obj.template]??Textiles.Crypt.designs[obj.template]??Textiles.Temple.designs[obj.template]??Textiles.Fort.designs[obj.template]??Textiles.Loot.designs[obj.template]??Textiles.Ruin.designs[obj.template]??Textiles.Camp.designs[obj.template]??Textiles.Arcane.designs[obj.template]??Textiles.Charnel.designs[obj.template]??Textiles.Machine.designs[obj.template]??Textiles.Botany.designs[obj.template];
  if(ware){
   const ink=Textiles.pixels(ware,Textiles.defaults(ware),accessory44(d,obj.template)??{},H.catalogue);
   for(const part of spriteFaces({...pose,rotation:[angle,0,0]}))faces.push({...part,loose:true,ink});
   continue;
  }
  const hues=bindingHues(obj.template);
  for(const part of spriteFaces(pose))faces.push({...part,loose:true,ink:hues?tint(part.id,{skin:0,hues,weather:{}},null):null});
 }
 const skin=d.skin?M.tile(d.skin):null,tiles={},pixels=scene?.pixels??new Uint8ClampedArray(N*N*4),zbuf=scene?.zbuf??new Float32Array(N*N).fill(-Infinity);
 for(const f of faces){
  const tex=f.loose?(f.ink||originals[f.id]):(tiles[f.id]??=tint(f.id,d,skin)),p=f.points.map(project),coords=f.uv||uv;
  for(const [a,b,c] of [[0,1,2],[0,2,3]]){
   const A=p[a],B=p[b],C=p[c],X=B[0]-A[0],Y=B[1]-A[1],U=C[0]-A[0],V=C[1]-A[1],det=X*V-Y*U;
   if(Math.abs(det)<1e-8)continue;
   const lo=i=>Math.max(0,Math.floor(Math.min(A[i],B[i],C[i]))),hi=i=>Math.min(N,Math.ceil(Math.max(A[i],B[i],C[i])));
   const x1=hi(0),y1=hi(1),x0=lo(0);
   for(let y=lo(1);y<y1;y++)for(let x=x0;x<x1;x++){
    const dx=x+.5-A[0],dy=y+.5-A[1],u=(dx*V-dy*U)/det,v=(dy*X-dx*Y)/det,w=1-u-v;
    if(Math.min(u,v,w)<-1e-7)continue;
    const z=A[2]*w+B[2]*u+C[2]*v,t=y*N+x;
    if(z<=zbuf[t])continue;
    const side=tex.length===65536?128:32;const at=k=>Math.min(side-1,Math.max(0,Math.floor(side*(w*coords[a][k]+u*coords[b][k]+v*coords[c][k]))));
    const i=(at(0)+at(1)*side)*4;
    if(tex[i+3]<128)continue;
    zbuf[t]=z;
    for(let j=0;j<3;j++)pixels[4*t+j]=tex[i+j]*f.tint;
    pixels[t*4+3]=255;
   }
  }
 }
 return {pixels,project};
}
export function overlay(ctx,r,project,collision,surfaces){
 const line=(points,color)=>{ctx.beginPath();points.forEach((p,i)=>{const [x,y]=project(p);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.strokeStyle=color;ctx.stroke()};
 function loop(x,y,z,a,b,circle,color){
  const pts=circle?Array.from({length:32},(_,i)=>[x+a*Math.cos(i*Math.PI/16),y,z+b*Math.sin(i*Math.PI/16)]):[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*a,y,z+j*b]);
  line([...pts,pts[0]],color);return pts;
 }
 if(collision)for(const [type,x,y,z,w,h,t] of r.parts){
  const round=type!=='box',a=round?w:w/2,b=round?w:t/2,col='#ffb46bd9';
  const half=type==='capsule'?Math.max(0,h/2-a):h/2;
  if(type==='capsule')for(const sign of [-1,1])for(const axis of [0,1]){
   line(Array.from({length:17},(_,k)=>{
    const arc=k*Math.PI/16,r=a*Math.cos(arc);
    return [x+(axis?r:0),y+sign*(half+a*Math.sin(arc)),z+(axis?0:r)];
   }),col);
  }
  const q=loop(x,y-half,z,a,b,round,col),p=loop(x,y+half,z,a,b,round,col);
  for(let j=0;j<p.length;j+=round?8:1)line([p[j],q[j]],col);
 }
 if(surfaces)for(const s of r.surfaces){
  loop(0,s.y,s.z??0,s.radius||s.width/2,s.radius||s.depth/2,!!s.radius,'#67ffe6');
  for(let i=0;i<s.slots;i++){
   const [x,y]=project([s.width*((i+.5)/s.slots-.5),s.y,s.radius?0:(s.z??.02)]);
   ctx.fillStyle='#67ffe6';ctx.fillRect(x-3,y-3,6,6);
  }
 }
}

export function renderGroup(plan,angle=24,N=420,zoom=1,pitch=35){
 const rad=Math.PI/180,c=Math.cos(angle*rad),s=Math.sin(angle*rad),v=Math.cos(pitch*rad),u=Math.sin(pitch*rad);
 const h=Math.max(0,...plan.members.map(p=>index.get(p.spec.id).dims[2]+(p.count?.32:0)));
 const scale=N*.91*zoom/Math.max(plan.width*Math.abs(c)+plan.depth*Math.abs(s),v*h+u*(plan.width*Math.abs(s)+plan.depth*Math.abs(c)));
 const pixels=new Uint8ClampedArray(N*N*4),zbuf=new Float32Array(N*N).fill(-Infinity),views=[];
 if(plan.route){
  const path=new Set(plan.route.map(([x,z])=>Math.round(x*4)*128+Math.round(z*4)));
  const inside=(b,x,z)=>Math.abs(b.x-x)<b.w/2&&Math.abs(b.z-z)<b.h/2;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const X=(i-N/2)/scale,Z=((j-N/2)/scale-v*h/2)/u,x=X*c+Z*s,z=Z*c-X*s;
   const dx=plan.width/2-Math.abs(x),dz=plan.depth/2-Math.abs(z);
   if(dx<0||dz<0)continue;
   let color=Math.min(dx,dz)<.055?0x96a6ad:Math.abs(x-Math.round(x))<.014||Math.abs(z-Math.round(z))<.014?0x52606a:0x34404b;
   if(plan.doors.some(b=>inside(b,x,z)))color=0xb18442;
   if(plan.blocks.some(b=>inside(b,x,z)))color=(Math.floor(8*(x+z))&1)?0x925459:0x713a41;
   if(path.has(Math.round(x*4)*128+Math.round(z*4)))color=0x56cbbb;
   const k=(j*N+i)*4;pixels[k]=color>>16;pixels[k+1]=color>>8&255;pixels[k+2]=color&255;pixels[k+3]=255
  }
 }
 for(const p of plan.members){
  const a=Math.cos(p.yaw*rad),b=Math.sin(p.yaw*rad);
  const project=([x,y,z])=>{
   const X=p.x+a*x+b*z,Z=p.z-b*x+a*z,F=X*s+Z*c;
   return [N/2+scale*(X*c-Z*s),N/2+scale*(F*u-(y-h/2)*v),F*v+y*u]
  };
  render(p.spec,angle-p.yaw,N,zoom,pitch,false,0,{project,pixels,zbuf});
  views.push({row:index.get(p.spec.id),project})
 }
 return {pixels,views}
}
