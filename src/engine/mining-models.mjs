// Shared low-poly tool geometry, used for carried icons and both hands.
// No textures or flat billboard tool silhouettes; each face has volume.
const hex=s=>[0,2,4].map(i=>parseInt(s.replace('#','').slice(i,i+2),16)/255),C={wood:hex('8a6037'),light:hex('ba8450'),dark:hex('594023'),iron:hex('89949c'),edge:hex('c9d3d9'),steel:hex('a6b4c1'),brass:hex('c5a45d'),black:hex('333941'),blue:hex('547f9e')};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],normal=(a,b,c)=>{const n=cross(sub(b,a),sub(c,a));return n.map(v=>v/(Math.hypot(...n)||1))};
const face=(out,points,color)=>{if(points.length>=3)out.push({points,color,normal:normal(...points)})};
export function xyPrism(out,poly,z0,z1,color){if(poly.reduce((n,p,i)=>n+p[0]*poly[(i+1)%poly.length][1]-p[1]*poly[(i+1)%poly.length][0],0)<0)poly=poly.slice().reverse();const a=poly.map(([x,y])=>[x,y,z0]),b=poly.map(([x,y])=>[x,y,z1]);face(out,a.slice().reverse(),color);face(out,b,color);for(let i=0;i<a.length;i++){const j=(i+1)%a.length;face(out,[a[i],a[j],b[j],b[i]],color)}}
export function box(out,x0,y0,z0,x1,y1,z1,color){xyPrism(out,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z1,color)}
export function cylinder(out,x,z,rows,color,sides=8,cap=true){
 const rings=rows.map(([y,r])=>Array.from({length:sides},(_,i)=>[x+r*Math.cos(i*Math.PI*2/sides),y,z+r*Math.sin(i*Math.PI*2/sides)]));
 for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){let n=(j+1)%sides;face(out,[rings[i-1][j],rings[i][j],rings[i][n],rings[i-1][n]],color)}
 if(cap){face(out,rings[0],color);face(out,rings.at(-1).slice().reverse(),color)}
}
const all=new Map();
export function toolMesh(key){
 if(all.has(key))return all.get(key);const f=[],metal=key==='steelPickaxe'||key==='drill'?C.steel:C.iron;
 if(key==='drill'){
  cylinder(f,0,0,[[-.48,.065],[-.32,.08],[-.15,.065]],C.dark);box(f,-.12,-.17,-.10,.12,.16,.10,C.blue);box(f,-.22,-.26,-.08,-.12,.12,.08,C.dark);
  cylinder(f,0,0,[[.16,.12],[.35,.12],[.39,.09]],C.brass);cylinder(f,0,0,[[.39,.055],[.80,.035],[.91,.007]],C.steel);
  for(let j=0;j<9;j++){const y=.42+j*.046,a=j*.8,b=a+.8;face(f,[[.04*Math.cos(a),y,.04*Math.sin(a)],[.09*Math.cos(a),y,.09*Math.sin(a)],[.09*Math.cos(b),y+.045,.09*Math.sin(b)],[.04*Math.cos(b),y+.045,.04*Math.sin(b)]],C.edge)}
 }else if(key==='chisel'){
  cylinder(f,0,0,[[-.5,.04],[-.32,.06],[.12,.04]],C.wood);xyPrism(f,[[-.045,.12],[.045,.12],[.034,.6],[.08,.77],[-.08,.77],[-.034,.6]],-.03,.03,C.steel);
  cylinder(f,.16,.03,[[-.5,.035],[.00,.035]],C.wood);box(f,.07,.0,-.04,.26,.16,.10,C.iron);
 }else{
  cylinder(f,0,0,[[-.54,.033],[-.46,.045],[.53,.035],[.65,.048]],C.wood);
  for(const y of [-.45,-.36,.50])cylinder(f,0,0,[[y,.047],[y+.055,.047]],C.light);
  if(key==='pickaxe'||key==='steelPickaxe'){
   // Three solid tapered steel prisms with forged, pointed ends.
   box(f,-.105,.54,-.075,.105,.77,.075,metal);
   xyPrism(f,[[-.10,.58],[-.35,.50],[-.46,.57],[-.34,.71],[-.10,.77]],-.058,.058,metal);
   xyPrism(f,[[-.48,.43],[-.35,.50],[-.34,.71],[-.46,.57]],-.042,.042,C.edge);
   xyPrism(f,[[.10,.55],[.33,.48],[.47,.58],[.34,.72],[.10,.77]],-.058,.058,metal);
   xyPrism(f,[[.33,.48],[.52,.34],[.47,.58],[.34,.72]],-.038,.038,C.edge);
   box(f,-.065,.51,-.081,.065,.77,.081,C.iron);
  }else if(key==='axe'){
   xyPrism(f,[[-.10,.43],[.16,.40],[.36,.30],[.41,.38],[.41,.76],[.30,.84],[.12,.72],[-.12,.68]],-.055,.055,metal);
   xyPrism(f,[[.35,.30],[.41,.38],[.41,.76],[.35,.81]],-.058,.058,C.edge);box(f,-.12,.47,-.067,.10,.71,.067,C.dark)
  }else if(key==='shovel'){
   xyPrism(f,[[-.13,.49],[.13,.49],[.23,.62],[.18,.91],[.0,1.04],[-.18,.91],[-.23,.62]],-.038,.038,metal);
   xyPrism(f,[[-.18,.91],[.0,1.04],[.18,.91],[.13,.87],[0,.96],[-.13,.87]],-.04,.04,C.edge);box(f,-.04,.50,-.06,.04,.92,.06,C.steel);
  }else if(key==='hoe'){
   box(f,-.19,.57,-.07,.19,.72,.07,metal);xyPrism(f,[[-.19,.59],[.19,.59],[.22,.39],[-.22,.39]],-.035,.035,C.edge);
  }else{box(f,-.27,.54,-.095,.28,.75,.095,metal);box(f,-.29,.51,-.10,-.19,.78,.10,C.edge);box(f,.19,.51,-.10,.30,.78,.10,C.edge)}
 }
 all.set(key,f);return f
}
export function bucketMesh(liquid){const f=[];
 cylinder(f,0,0,[[-.21,.21],[.19,.27]],C.iron,10,false);
 cylinder(f,0,0,[[.15,.28],[.20,.28]],C.edge,10,false);
 cylinder(f,0,0,[[-.19,.19],[.15,.247]],C.dark,10,false);
 cylinder(f,0,0,[[-.21,.21],[-.18,.21]],C.iron,10);
 if(liquid&&liquid!=='bucket'){const pal={water:'5290d5',lava:'fc7028',slime:'75b059',oil:'3f3944',acid:'c8e34e'};cylinder(f,0,0,[[.09,.243],[.105,.243]],hex(pal[liquid]??'888888'),10)}
 for(let i=0;i<12;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12;face(f,[[.29*Math.cos(a),.16+.34*Math.sin(a),-.02],[.29*Math.cos(b),.16+.34*Math.sin(b),-.02],[.29*Math.cos(b),.16+.34*Math.sin(b),.02],[.29*Math.cos(a),.16+.34*Math.sin(a),.02]],C.dark)}
 return f
}
export function rock(out,p,r,color,seed=0){
 const ring=Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+seed*.61;return [p[0]+Math.cos(a)*r*(.8+((i+seed)%3)*.10),p[1]+r*.32,p[2]+Math.sin(a)*r]});
 const top=[p[0]+r*.12,p[1]+r*.88,p[2]-r*.09],bottom=[p[0],p[1],p[2]];
 for(let i=0;i<6;i++){const j=(i+1)%6;face(out,[ring[i],top,ring[j]],color);face(out,[ring[i],ring[j],bottom],color)}
}
export const colors=C;
export function project(faces,{yaw=-.58,pitch=.29,scale=1,x=0,y=0,centerY=0}={}){
 const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const p=([a,b,c])=>{const u=a*co-c*si,z=a*si+c*co,v=(b-centerY)*cp-z*sp,d=(b-centerY)*sp+z*cp;return [x+u*scale,y-v*scale,d]};
 const result=[];for(const f of faces){const n=f.normal;if(n[0]*si*cp+n[1]*sp+n[2]*co*cp<=0)continue;const a=f.points.map(p),light=.63+.37*Math.max(0,n[1]*.8+n[0]*.4+n[2]*.22),color=f.color.map(v=>Math.floor(Math.min(1,v*light)*255));result.push({points:a,d:a.reduce((v,q)=>v+q[2],0)/a.length,color:'rgb('+color.join(',')+')'})}
 result.sort((a,b)=>a.d-b.d);return result
}
export function toSVG(faces,size=36){const rows=project(faces,{scale:24,x:size/2,y:size/2,centerY:.18});return '<svg viewBox="0 0 '+size+' '+size+'">'+rows.map(r=>'<polygon fill="'+r.color+'" points="'+r.points.map(p=>p.slice(0,2).map(v=>v.toFixed(2)).join(',')).join(' ')+'"/>').join('')+'</svg>'}
export function toCanvas(c,faces,opts){for(const r of project(faces,opts)){c.fillStyle=r.color;c.beginPath();r.points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}}
