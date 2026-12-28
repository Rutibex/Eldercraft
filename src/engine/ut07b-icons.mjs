import {CIVIC_FURNITURE,HOME_KINDS,HOME_BEDS,markerId,utilityGeometry} from './aetherstone.mjs?v=BL09';
export const UT07B_ICONS=Object.freeze(Object.fromEntries([...HOME_KINDS,...CIVIC_FURNITURE].map(kind=>{
 const parts=[utilityGeometry({kind,p:[0,0,0],dir:2,mount:5,value:0,tint:0,text:''},0)];
 if(HOME_BEDS.has(kind)||['bookcase','armorStand'].includes(kind)){const g=utilityGeometry({kind,p:[0,0,0],dir:2,mount:5,value:0,tint:0,text:''},1);parts.push({faces:g.faces.map(f=>({...f,points:f.points.map(q=>[q[0],q[1]+(HOME_BEDS.has(kind)?0:1),q[2]+(HOME_BEDS.has(kind)?1:0)])}))});}
 const faces=parts.flatMap(g=>g.faces),tall=parts.length>1,scale=tall?6.1:9;const polygons=faces.map(f=>({p:f.points.map(([x,y,z])=>[12+(x-z)*scale+(HOME_BEDS.has(kind)?3:0),tall?17-y*scale+(x+z-1)*scale*.44:15-y*12+(x+z-1)*4.5]),depth:f.points.reduce((a,[x,y,z])=>a+(x+y+z)/f.points.length,0),c:f.color.map(v=>Math.round(v*255*(.73+.27*Math.max(0,f.normal[1]))))})).sort((a,b)=>a.depth-b.depth);
 return [markerId(kind),'<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">'+polygons.map(f=>'<polygon points="'+f.p.map(a=>a.map(v=>v.toFixed(2)).join(',')).join(' ')+'" fill="rgb('+f.c.join(',')+')"/>').join('')+'</svg>'];
})));
