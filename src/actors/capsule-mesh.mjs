import {BY_ID} from '../engine/aether-capsules.mjs?v=AC09D';
import {Mesh} from './equipment-mesh.mjs?v=IT17';
const cache=new Map(),C=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255),dark=C('282c31'),rubber=C('191b21'),metal=C('a9b1b6'),glass=C('78b0c4'),wood=C('9a6d42'),gold=C('dbaf50'),white=C('e9e3d0');
const sh=(c,k)=>c.map(v=>Math.min(1,v*k));
export const capsuleProfile=x=>BY_ID[typeof x==='string'?x:x?.templateId];
export const capsuleDeployed=x=>!!x?.metadata?.ac?.deployed;
export const capsuleVisual=x=>capsuleProfile(x)?x.templateId+'|'+(capsuleDeployed(x)?(!capsuleProfile(x).house&&(x.metadata.ac.condition??100)<=0?'wreck':!capsuleProfile(x).house&&(x.metadata.ac.condition??100)<40?'damaged':'deployed'):'packed'):null;
export function capsuleMesh(x){
 const d=capsuleProfile(x);if(!d)return null;const key=capsuleVisual(x);if(cache.has(key))return cache.get(key);
 const m=new Mesh(),c=C(d.color),l=d.l,w=d.w,h=d.h;
 const B=(a,b,z,s,t,u,col=c)=>m.box([a,b,z],[s/2,t/2,u/2],col),T=(a,b,r,s,col=c,n=10)=>m.tube(a,b,r,s,col,n),E=(a,b,z,s,t,u,col=c,n=10)=>m.ell([a,b,z],[s/2,t/2,u/2],col,n);
 if(!capsuleDeployed(x)){
  T([0,.018,0],[0,.21,0],.058,.058,c,10);E(0,.018,0,.116,.036,.116,white);E(0,.21,0,.116,.042,.116,white);
  T([0,.224,0],[0,.26,0],.047,.047,dark,10);T([0,.26,0],[0,.277,0],.028,.028,gold,8);
  B(0,.125,.058,.059,.065,.007,white);B(0,.137,.064,.032,.022,.006,c);
 }else if(d.house){
  B(0,.06,0,.45,.12,.45,metal);T([0,.06,0],[0,.52,0],.11,.11,dark);B(0,.54,0,.33,.12,.27,c);B(0,.62,0,.19,.05,.16,gold);E(0,.68,0,.10,.10,.10,glass,8);
 }else{
  const L=l/2,W=w/2,H=h,style=d.style;
  const wheel=(x,y,z,r,th=.18)=>{T([x,y,z-th/2],[x,y,z+th/2],r,r,rubber,12);T([x,y,z-th*.52],[x,y,z+th*.52],r*.55,r*.55,metal,10);T([x,y,z-th*.56],[x,y,z+th*.56],r*.22,r*.22,dark,8)};
  const cab=(x,y,ls,ws,hs,col=c)=>{B(x,y+hs*.5,0,ls,hs,ws,col);B(x+ls*.51,y+hs*.58,0,.025,hs*.55,ws*.85,glass);B(x,y+hs*.58,ws*.505,ls*.68,hs*.52,.025,glass);B(x,y+hs*.58,-ws*.505,ls*.68,hs*.52,.025,glass);B(x,y+hs+.025,0,ls*1.05,.06,ws*1.04,sh(col,1.15))};
  const lamps=(x,y)=>{for(let z of [-W*.67,W*.67])B(x,y,z,.075,.13,.17,white)};
  if(['bicycle','scooter','bike','sidecar'].includes(style)){
   const r=H*.29,th=style==='bicycle'?.07:.18;
   wheel(-L+r*.9,r,0,r,th);wheel(L-r*.9,r,0,r,th);
   T([-L+r,r,0],[0,H*.65,0],.045,.06,c);T([0,H*.65,0],[L-r,H*.68,0],.045,.05,c);T([L-r,r,0],[L-r*.65,H*.85,0],.035,.035,metal);
   B(-L*.16,H*.69,0,l*.23,.105,w*.44,dark);T([L-r*.65,H*.85,-w*.43],[L-r*.65,H*.85,w*.43],.028,.028,metal);
   if(style!=='bicycle'){E(.05,H*.46,0,l*.40,H*.45,w*.57,c);B(L*.6,H*.66,0,.12,.17,.19,white);if(style==='scooter')B(-l*.1,H*.33,0,l*.53,.09,w*.55,c)}
   if(style==='sidecar'){const z=W*.56;B(-L*.14,H*.31,z,l*.57,H*.45,w*.38,c);B(-L*.24,H*.56,z,l*.32,.08,w*.32,dark);wheel(-L*.24,r,W*.88,r,th)}
  }else if(d.water){
   const hullH=Math.min(H*.40,w*.40),y=hullH*.5;
   if(['canoe','rowboat','speedboat','fishing','sail','brig','yacht','sub'].includes(style)){
    const stations=[[-L,0.04],[-L*.83,W*.62],[-L*.49,W*.92],[L*.28,W],[L*.75,W*.54],[L,.035]];
    for(let i=0;i<stations.length-1;i++){const [a,wa]=stations[i],[b,wb]=stations[i+1];for(let sign of [-1,1])m.quad([a,hullH,sign*wa],[b,hullH,sign*wb],[b,.03,sign*wb*.42],[a,.03,sign*wa*.42],c);m.quad([a,.03,-wa*.42],[b,.03,-wb*.42],[b,.03,wb*.42],[a,.03,wa*.42],sh(c,.65));m.quad([a,hullH,-wa],[b,hullH,-wb],[b,hullH,wb],[a,hullH,wa],wood)}
   }else B(0,y,0,l,hullH,w,c);
   if(style==='canoe'||style==='rowboat'){for(let a of [-l*.22,0,l*.22])B(a,hullH+.09,0,.16,.09,w*.70,wood)}
   if(['fishing','yacht','houseboat','steamer','barge'].includes(style))cab(-l*.19,hullH,l*.34,w*.72,Math.max(.65,H*.46),white);
   if(style==='speedboat')E(-l*.13,hullH+.22,0,l*.40,.55,w*.74,glass);
   if(style==='sail'||style==='brig'){for(let a of style==='brig'?[-l*.24,l*.14]:[0]){T([a,hullH,0],[a,H,0],.055,.028,wood);m.tri([a,H-.15,0],[a,hullH+.35,0],[a-l*.36,hullH+.38,0],white);m.tri([a,H-.50,0],[a,hullH+.50,0],[a+l*.21,hullH+.55,0],C('d2b790'))}}
   if(style==='steamer'){for(let sign of [-1,1])wheel(-L*.08,hullH*.55,sign*W*.88,H*.25,.28);T([0,hullH,0],[0,H,0],.25,.18,dark)}
   if(style==='sub'){E(0,H*.45,0,l,H*.83,w,c,12);B(-l*.10,H*.82,0,l*.16,H*.22,w*.42,dark);T([0,H*.80,0],[0,H,0],.08,.08,metal)}
   if(style==='barge'){for(let a of [-l*.08,l*.23])B(a,hullH+.15,0,l*.25,.3,w*.8,sh(c,.62))}
  }else if(d.flight){
   if(['balloon','dirigible','airPalace'].includes(style)){E(0,H*.69,0,l,H*.62,w,c,14);const gondola=style==='balloon'?l*.38:l*.65;B(0,H*.115,0,gondola,H*.23,w*.38,wood);for(let a of [-gondola*.41,gondola*.41])for(let z of [-w*.14,w*.14])T([a,H*.24,z],[a,H*.58,z*1.8],.028,.028,metal,6);if(style!=='balloon'){cab(-l*.10,H*.22,l*.42,w*.32,H*.16,white);T([-L*.82,H*.23,0],[-L*.98,H*.23,0],.16,.16,metal);B(-L*.98,H*.23,0,.07,H*.29,.12,dark)}if(style==='airPalace'){B(0,H*.20,0,l*.70,H*.08,w*.48,gold);for(let a of [-l*.22,l*.22]){B(a,H*.32,0,l*.13,H*.20,w*.34,white);E(a,H*.45,0,l*.17,H*.15,w*.41,gold)}}}
   else if(style==='hover'){E(0,H*.28,0,l,H*.50,w,c);cab(-l*.10,H*.40,l*.40,w*.65,H*.39,c);for(let a of [-L*.62,L*.62])for(let z of [-W*.66,W*.66]){T([a,.04,z],[a,.16,z],.26,.31,glass,10)}}
   else if(['gyro','heli','heavyHeli'].includes(style)){E(l*.08,H*.40,0,l*.62,H*.64,w*.34,c,12);E(l*.30,H*.49,0,l*.27,H*.33,w*.29,glass);T([-l*.16,H*.42,0],[-L,H*.46,0],w*.085,w*.027,c);B(-L,H*.58,0,l*.12,H*.19,.06,c);T([l*.08,H*.63,0],[l*.08,H,0],.075,.065,metal);B(l*.08,H,0,.16,.04,w,dark);B(l*.08,H,0,w*.72,.04,.18,dark);for(let z of [-w*.13,w*.13]){T([-l*.24,.07,z],[l*.29,.07,z],.05,.05,metal);T([-l*.13,.07,z],[-l*.13,H*.22,z],.035,.035,metal);T([l*.15,.07,z],[l*.15,H*.23,z],.035,.035,metal)}}
   else{E(0,H*.43,0,l,H*.65,w*.22,c,12);E(l*.14,H*.63,0,l*.25,H*.35,w*.20,glass);B(0,H*.38,0,l*.24,.10,w,c);B(-L*.77,H*.55,0,l*.18,.085,w*.36,c);B(-L*.78,H*.69,0,l*.20,H*.42,.10,c);if(style==='biplane'){B(0,H*.82,0,l*.22,.08,w*.94,c);for(let z of [-W*.7,W*.7])T([0,H*.4,z],[0,H*.80,z],.04,.04,wood,6)}if(style==='floatplane'){for(let z of [-w*.17,w*.17])E(0,H*.09,z,l*.66,H*.18,w*.09,white)}else{for(let z of [-w*.12,w*.12])wheel(l*.08,H*.10,z,H*.10,.15)}T([L*.8,H*.45,0],[L,H*.45,0],.09,.09,metal);B(L,H*.45,0,.06,H*.74,.10,dark)}
  }else if(['mushroom','spider','beetle','walkingHouse'].includes(style)){
   const legs=style==='spider'?4:3;E(0,H*.49,0,l*.78,H*.48,w*.58,c);for(let i=0;i<legs;i++)for(let side of [-1,1]){const a=-L*.65+i*l*1.3/(legs-1),z=side*W*.30;T([a,H*.42,z],[a-.13,H*.59,side*W*.86],.11,.09,style==='spider'?metal:c);T([a-.13,H*.59,side*W*.86],[a+.20,.10,side*W],.09,.065,style==='spider'?metal:c);E(a+.2,.08,side*W,.25,.14,.18,dark,6)}
   if(style==='mushroom'){T([0,H*.50,0],[0,H*.82,0],.23,.18,wood);E(0,H*.85,0,l*.62,H*.24,w*.85,c)}
   else if(style==='walkingHouse'){cab(0,H*.48,l*.65,w*.55,H*.33,wood);E(0,H*.90,0,l*.75,H*.23,w*.68,C('9f6241'))}
   else{E(L*.35,H*.47,0,l*.29,H*.32,w*.38,c);for(let z of [-w*.13,w*.13])E(L*.47,H*.60,z,.17,.17,.17,glass,6)}
  }else{
   const tracked=['tracked','tank','dozer','excavator','borer'].includes(style),r=Math.min(H*.24,w*.27),deck=r*1.5;
   const wheelCount=style==='semi'?6:style==='truck'||style==='dump'?3:2;
   if(tracked){for(let sign of [-1,1]){B(0,r,sign*W*.79,l*.86,r*1.62,w*.22,rubber);for(let i=0;i<5;i++)wheel(-L*.68+i*l*.34,r,sign*W*.84,r*.77,w*.15)}}
   else for(let i=0;i<wheelCount;i++)for(let side of [-1,1])wheel(-L*.70+i*l*.70/(wheelCount-1),r,side*W*.86,r,w*.18);
   B(0,deck+.16,0,l*.91,.32,w*.84,dark);
   if(style==='wagon'){B(0,deck+.36,0,l*.85,.38,w*.92,wood);for(let z of [-W*.87,W*.87])B(0,deck+.64,z,l*.83,.40,.10,wood)}
   else if(['pickup','truck','dump','semi','tractor','harvester','excavator','crane','dozer','borer','mill','bus','van','halftrack'].includes(style)){
    cab(style==='excavator'?-L*.12:L*.52,deck+.20,l*.29,w*.87,Math.min(H-deck-.23,H*.48),c);lamps(L*.90,deck+.48);
    if(['van','bus','semi','mill'].includes(style)){B(-L*.20,deck+(H-deck)*.42,0,l*.58,(H-deck)*.78,w*.90,style==='mill'?metal:c);if(style==='bus')for(let i=0;i<5;i++)for(let z of [-W*.455,W*.455])B(-L*.68+i*l*.12,deck+(H-deck)*.58,z,l*.088,.42,.025,glass)}
    else if(!['dozer','excavator','crane','borer'].includes(style)){B(-L*.22,deck+.36,0,l*.51,.32,w*.91,c);for(let z of [-W*.43,W*.43])B(-L*.22,deck+.65,z,l*.51,.52,.10,c);B(-L*.72,deck+.65,0,.10,.52,w*.89,c)}
    if(style==='dump'){for(let z of [-W*.44,W*.44])B(-L*.24,deck+.92,z,l*.54,H*.42,.13,c);B(-L*.75,deck+.92,0,.16,H*.42,w*.88,c)}
    if(style==='dozer'||style==='harvester'){B(L*.96,deck+.13,0,.20,H*.40,w,metal)}
    if(style==='excavator'||style==='crane'){T([-l*.08,deck+.5,0],[l*.15,H*.93,0],.17,.13,c);T([l*.15,H*.93,0],[L*.85,H*.51,0],.11,.075,c);T([L*.85,H*.51,0],[L*.94,deck+.10,0],.08,.08,metal);B(L*.91,deck+.15,0,.22,.25,w*.35,metal)}
    if(style==='borer'){T([L*.62,H*.46,0],[L,H*.46,0],w*.44,w*.42,metal,14);for(let i=0;i<8;i++){let a=i*Math.PI/4;E(L+.02,H*.46+Math.cos(a)*w*.30,Math.sin(a)*w*.30,.17,.17,.17,dark,6)}}
    if(style==='mill'){for(let x of [-L*.50,-L*.20])T([x,deck+.40,0],[x,H*.96,0],.35,.27,metal)}
   }else if(['tank','tracked'].includes(style)){B(0,deck+.55,0,l*.78,H*.38,w*.87,c);B(-L*.10,H*.78,0,l*.37,H*.27,w*.52,sh(c,.75));if(style==='tank'){B(L*.17,H*.78,0,l*.26,.19,w*.22,metal);B(-L*.26,H*.93,0,l*.19,.06,w*.25,glass)}}
   else{B(0,deck+.27,0,l*.94,H*.37,w*.91,c);if(style!=='roadster'&&style!=='buggy')cab(-L*.12,deck+H*.34,l*.48,w*.72,H*.29,c);else{B(-L*.12,deck+H*.34,0,l*.35,.19,w*.70,dark);B(L*.16,deck+H*.52,0,.07,.43,w*.69,glass);if(style==='buggy')for(let z of [-w*.33,w*.33]){T([-L*.49,deck+.15,z],[-L*.24,H,z],.04,.04,metal);T([-L*.24,H,z],[L*.23,H*.92,z],.04,.04,metal)}}lamps(L*.93,deck+.27);if(style==='jalopy')for(let i=0;i<4;i++)B(-L*.65+i*l*.15,deck+.26,W*.46,.17,.14,.012,wood)}
  }
 }
 const v=new Float32Array(m.v);if(key.endsWith('|wreck')||key.endsWith('|damaged')){const k=key.endsWith('|wreck')?.30:.65;for(let i=0;i<v.length;i+=8){v[i+3]*=k;v[i+4]*=k*.83;v[i+5]*=k*.72}}cache.set(key,v);return v
}
// Show the deployed form in the dealer catalogue, including a thumbnail of
// the actual initial voxel building (the in-world control pedestal is small).
import {houseBlueprint} from '../engine/aether-capsules.mjs?v=AC09D';
const previewCache=new Map();
export function capsulePreviewMesh(id){
 const d=BY_ID[id];if(!d)return null;if(!d.house)return capsuleMesh({templateId:id,metadata:{ac:{deployed:true}}});if(previewCache.has(id))return previewCache.get(id);
 const m=new Mesh(),rows=houseBlueprint(d),set=new Set(rows.map(r=>r.slice(0,3).join(','))),palette={2:'765332',10:'9b7864',11:'9c9890',12:'d4c6a3',13:'806344',14:'ac8559',15:'9e9d8e',17:'b18c49',18:'8b5d39',19:'555a65',20:'7eb4cb',31:'9c9890'},dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],faces=[[1,5,7,3],[0,2,6,4],[2,3,7,6],[0,4,5,1],[4,6,7,5],[0,1,3,2]];
 for(const [x,y,z,k] of rows){const pts=Array.from({length:8},(_,i)=>[x+(i&1),y+((i>>1)&1),z+((i>>2)&1)]);for(let i=0;i<6;i++){const q=[x,y,z].map((n,j)=>n+dirs[i][j]);if(!set.has(q.join(',')))m.quad(...faces[i].map(j=>pts[j]),C(palette[k]??d.color))}}
 const a=new Float32Array(m.v);previewCache.set(id,a);return a
}
