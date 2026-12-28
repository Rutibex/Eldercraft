import {ITEM_MACHINES,markerId,utilityGeometry} from './aetherstone.mjs?v=BL09';
const project=([x,y,z])=>[12+(x-z)*9.4,12+(x+z-1)*4.4+(0.5-y)*12];
function art(kind){const g=utilityGeometry({p:[0,0,0],kind,value:0,dir:2,mount:5,text:''});
 const faces=g.faces.filter(f=>f.normal[0]+f.normal[1]+f.normal[2]>0.01).sort((a,b)=>a.points.reduce((n,p)=>n+p[0]+p[1]+p[2],0)/a.points.length-b.points.reduce((n,p)=>n+p[0]+p[1]+p[2],0)/b.points.length);
 return '<svg viewBox="0 0 24 24">'+faces.map(f=>'<polygon points="'+f.points.map(p=>project(p).map(n=>n.toFixed(1)).join(',')).join(' ')+'" fill="#'+f.color.map(c=>Math.min(255,Math.round(c*(.68+.32*Math.max(0,f.normal[1]))*255)).toString(16).padStart(2,'0')).join('')+'"/>').join('')+'</svg>';
}
export const UT04_ICONS=Object.freeze(Object.fromEntries([...ITEM_MACHINES].map(k=>[markerId(k),art(k)])));
