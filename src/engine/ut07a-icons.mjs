import {PHYSICAL_KINDS,markerId,utilityGeometry} from './aetherstone.mjs?v=BL09';
export const UT07A_ICONS=Object.freeze(Object.fromEntries([...PHYSICAL_KINDS].map(kind=>{
 const shape=utilityGeometry({kind,p:[0,0,0],dir:2,mount:5,value:0,tint:0,text:''});
 const points=shape.faces.map(f=>({p:f.points.map(([x,y,z])=>[12+(x-z)*9,15-y*12+(x+z-1)*4.5]),depth:f.points.reduce((a,[x,y,z])=>a+(x+y+z)/f.points.length,0),c:f.color.map(v=>Math.round(v*255*(.73+.27*Math.max(0,f.normal[1]))))})).sort((a,b)=>a.depth-b.depth);
 return [markerId(kind),'<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'+points.map(f=>'<polygon points="'+f.p.map(a=>a.map(v=>v.toFixed(2)).join(',')).join(' ')+'" fill="rgb('+f.c.join(',')+')"/>').join('')+'</svg>'];
})));
