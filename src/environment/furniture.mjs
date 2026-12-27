import * as Casework from "./casework.mjs";export {Casework};
import * as Turnery from "./turned-furniture.mjs";export {Turnery};
import * as Joinery from "./modular-furniture.mjs";export {Joinery};
// Local X runs along a board. Positive local Z points out of the open front.
// Dimensions in metres. Each horizontal surface references its collision part.
function design(name,kg,width,depth){
 const parts=[],surfaces=[];
 function timber(x,y,z,w,h,d,shade=1,texture='meWalnut'){
  parts.push({box:['box',x,y,z,w,h,d],shade,texture});
 }
 function board(label,y,usable,slots,thickness=.065){
  surfaces.push({label,y,width:usable,depth:depth-.1,slots,part:parts.length});
  timber(0,y-thickness/2,0,width,thickness,depth,.92);
 }
 return {name,kg,width,depth,parts,surfaces,timber,board};
}
const shelf=design('Bookcase',32,2.18,.76);
for(const [label,y] of [['Lower shelf',.19],['Middle shelf',.84],['Upper shelf',1.49],['Crown',2.14]])shelf.board(label,y,1.96,3);
for(const side of [-1,1]){
 shelf.timber(side*1.04,1.035,0,.1,2.07,.75,.83);
 shelf.timber(side*1.04,1.04,.38,.065,2.05,.035,1.05,'meCarved');
 for(const h of [.12,1.98])shelf.timber(side*1.04,h,.404,.103,.105,.02,1.15,'meStave');
}
shelf.timber(0,1.08,-.354,1.98,2,.042,.54);
shelf.timber(0,.07,0,2,.14,.68,.68);
const bench=design('Workbench',24,1.94,.9);
bench.board('Lower rack',.21,1.31,2,.055);
bench.board("Worktop",.93,1.88,3,.1);
for(const i of [-1,1])for(const j of [-1,1])bench.timber(i*.78,.415,j*.32,.14,.83,.14,.83);
bench.timber(0,.755,0,1.58,.15,.12,.65);
const stand=design('Display stand',14,.86,.86);
stand.board('Display top',1.11,.8,1,.09);
stand.timber(0,.07,0,.78,.14,.78,.8);
stand.timber(0,.57,0,.44,.86,.44,.9);
for(const y of [.18,.98])stand.timber(0,y,0,.56,.08,.56,1.1,'meStave');
const library={shelf,bench,stand};
for(const id of Joinery.ids)Object.defineProperty(library,id,{enumerable:true,get:()=>Joinery.build(id)});
for(const id of Turnery.ids)Object.defineProperty(library,id,{enumerable:true,get:()=>Turnery.build(id)});
for(const id of Casework.ids)library[id]=Casework.build(id);
export const designs=Object.freeze(library);
export function furniture(o){return o?.kind==='prop'&&Object.hasOwn(designs,o.template)?designs[o.template]:null}
export function local(o,p){
 const a=(o.rotation?.[0]||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),x=p[0]-o.position[0],z=p[2]-o.position[2];
 return [x*c-z*s,p[1]-o.position[1],x*s+z*c];
}
export function world(o,x,y,z){
 const a=(o.rotation?.[0]||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 return [o.position[0]+x*c+z*s,o.position[1]+y,o.position[2]-x*s+z*c];
}
export function select(o,hit){
 const d=furniture(o),[x,y]=local(o,hit.position);
 const surface=d.surfaces.find(r=>r.part===hit.part)??d.surfaces.filter(r=>r.y<=y+.035).at(-1)??d.surfaces[0];
 const slot=Math.min(surface.slots-1,Math.max(0,Math.floor((x/surface.width+.5)*surface.slots)));
 return {surface,slot};
}
export function placement(o,surface,slot,b){
 const rows=furniture(o).surfaces,index=rows.indexOf(surface);
 if(index<0||!Number.isInteger(slot)||slot<0||slot>=surface.slots)throw Error('Unknown surface');
 if(rows[index+1]&&!(surface.z!==undefined&&rows[index+1].z!==undefined&&Math.abs(surface.z-rows[index+1].z)>=(surface.depth+rows[index+1].depth)/2-.001)){
  const next=rows[index+1],ceiling=next.y-furniture(o).parts[next.part].box[5];
  if(surface.y+b.high-b.low+.01>ceiling)throw Error('Too tall for this shelf');
 }
 const x=surface.width*((slot+.5)/surface.slots-.5);
 const a=o.rotation[0]*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
 const [rx,rz]=b.radius;
 if(surface.radius){
  const p=world(o,x,surface.y-b.low+.004,0);
  if(Math.hypot(Math.abs(p[0]-o.position[0])+rx,Math.abs(p[2]-o.position[2])+rz)>surface.radius+.001)throw Error('Base too wide for the round top');
  return p;
 }
 if(Math.abs(x)+rx*c+rz*s>surface.width/2+.001||rx*s+rz*c>surface.depth/2+.001)throw Error('Base too wide');
 return world(o,x,surface.y-b.low+.004,surface.z??.02);
}
export function draw(d,face,distant=false){
 if(d.round||d.id?.startsWith('turn1-')){
  for(const f of Turnery.mesh(d.id,distant,d))face(f.texture,f.points,f.shade,f.uv);
  return;
 }
 for(const {box:[_,x,y,z,w,h,l],shade,texture} of d.parts){
  const edge=texture==='meWalnut'&&h<.15?'meRail':texture;
  const p=(a,b,c)=>[x+a*w/2,y+b*h/2,z+c*l/2];
  for(const i of [-1,1]){
   face(edge,[p(-1,1,i),p(1,1,i),p(1,-1,i),p(-1,-1,i)],shade*(i>0?.94:.73));
   face(edge,[p(i,1,-1),p(i,1,1),p(i,-1,1),p(i,-1,-1)],shade*.76);
   face(texture,[p(-1,i,-1),p(1,i,-1),p(1,i,1),p(-1,i,1)],shade*(i>0?1:.6));
  }
 }
}
