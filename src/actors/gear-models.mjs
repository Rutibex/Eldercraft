// FA03: reusable purely visual item masters for the seven existing intelligent
// creature gear templates. No gameplay, collision, ownership, or item issuance.
const rgb=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16)/255);
const palette=Object.freeze({
 'MX-M00':['343436','747679','b3b5b7'],'MX-M01':['434951','88949f','d2d9dd'],'MX-M02':['676a83','b1b5cf','e8eaf4'],'MX-M03':['536044','a4b895','dbe6bc'],'MX-M04':['674624','aa793c','e8bc74'],'MX-M05':['37616d','82bdcd','d9f1f3'],'MX-M06':['374d64','718caa','bac9d7'],'MX-M07':['171720','37343d','77717f'],'MX-M08':['26382c','536c4e','8b9b70'],'MX-M09':['2e141c','78323a','dc6351']
});
export const gearMasters=Object.freeze({
 'MX-I113':{master:'W01',kind:'blade',slots:['weapon','offhand'],length:.28,width:.045},
 'MX-I116':{master:'W01',kind:'blade',slots:['weapon','offhand'],length:.46,width:.055},
 'MX-I118':{master:'W01',kind:'blade',slots:['weapon','offhand'],length:.67,width:.085},
 'MX-I115':{master:'W03',kind:'staff',slots:['weapon'],twoHand:true},
 'MX-I124':{master:'W04',kind:'mace',slots:['weapon','offhand']},
 'MX-I109':{master:'W10',kind:'shield',slots:['offhand']},
 'MX-D-ironcuirass':{master:'C03',kind:'cuirass',slots:['chest']}
});
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s),sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const wood=rgb('88613c'),grip=rgb('45332b'),brass=rgb('a58b53');
const clamp=x=>Math.max(0,Math.min(1,x));
export function normalizeGear(template,rows){
 // undefined means a visual template kit (Wilds, gallery, legacy actors).
 // Explicit empty or unequipped authoritative records must render NO gear.
 const fallback=rows===undefined,source=fallback?template?.equipment??[]:rows;
 if(!Array.isArray(source))return [];
 const used=new Set(),out=[];let twoHand=false;
 for(const row of source){
  if(!row||!fallback&&row.equipped!==true)continue;
  const x=fallback?row:row.item??row,templateId=x.templateId??x.itemId,def=gearMasters[templateId];
  if(!def)continue;
  const slot=fallback?def.slots.find(k=>!used.has(k)&&!(twoHand&&k==='offhand')):row.slot;
  if(!def.slots.includes(slot)||used.has(slot)||twoHand&&slot==='offhand')continue;
  if(def.twoHand&&used.has('offhand'))continue;
  const mat=palette[x.materialId]?x.materialId:null;
  const condition=Number.isFinite(x.currentCondition)&&x.maxCondition>0?Math.round(clamp(x.currentCondition/x.maxCondition)*4)/4:1;
  out.push({templateId,materialId:mat,condition,slot,uid:fallback?null:x.uid??null,source:fallback?'template-kit':'authoritative'});
  used.add(slot);if(def.twoHand)twoHand=true
 }
 return out.sort((a,b)=>a.slot.localeCompare(b.slot))
}
export function corpseGear(template,items){
 // Corpse receipts do not preserve equipment slots. Only unclaimed, actual
 // item records matching that NPC template's equipment list may depict gear.
 const allowed=new Set((template?.equipment??[]).map(e=>e.itemId)),used=new Set();let twoHand=false;
 return (items??[]).filter(q=>!q.claimed&&q.item&&allowed.has(q.item.templateId)).flatMap(q=>{
  const d=gearMasters[q.item.templateId];if(!d)return [];
  const slot=d.slots.find(k=>!used.has(k)&&!(twoHand&&k==='offhand'));if(!slot||d.twoHand&&used.has('offhand'))return [];
  used.add(slot);if(d.twoHand)twoHand=true;return [{item:q.item,equipped:true,slot}]
 })
}
export const gearSignature=gear=>gear.map(g=>[g.slot,g.templateId,g.materialId,g.condition].join('/')).join('|');
const metal=g=>{const p=palette[g.materialId]??palette['MX-M00'],condition=.73+g.condition*.27;return p.map(h=>rgb(h).map(c=>c*condition))};
function ring(m,center,axis,rad,len,col,n=8){const d=unit(axis);m.tube(add(center,mul(d,-len/2)),add(center,mul(d,len/2)),rad,rad,col,n)}
function frame(axis){
 const z=unit(axis),x=unit(cross(Math.abs(z[1])>.94?[1,0,0]:[0,1,0],z)),y=cross(z,x);return {z,x,y};
}
function facetedBlade(m,g,hand,axis,scale){
 const {z,x,y}=frame(axis),d=gearMasters[g.templateId], [shade,mid,high]=metal(g);
 const p=(a,b=0,c=0)=>add(hand,add(mul(z,a*scale),add(mul(x,b*scale),mul(y,c*scale))));
 m.tube(p(-.10),p(.08),.032*scale,.028*scale,grip,6);ring(m,p(-.115),z,.044*scale,.044*scale,brass,6);
 m.tube(p(.078,-.13),p(.078,.13),.027*scale,.027*scale,mid,6);ring(m,p(.08),z,.054*scale,.023*scale,high,6);
 const L=d.length,w=d.width,pts=[p(.10,w),p(.10,0,w*.37),p(.10,-w),p(.10,0,-w*.37)],upper=[p(.10+L*.82,w*.67),p(.10+L*.82,0,w*.22),p(.10+L*.82,-w*.67),p(.10+L*.82,0,-w*.22)],tip=p(.10+L);
 for(let i=0;i<4;i++){const j=(i+1)%4,col=[high,mid,shade,mid][i];m.quad(pts[i],pts[j],upper[j],upper[i],col);m.tri(upper[i],upper[j],tip,col)}
}
function staff(m,g,hand,axis,s){
 const d=unit(axis),p=(t)=>add(hand,mul(d,t*s));m.tube(p(-.56),p(.69),.038*s,.026*s,wood,7);ring(m,p(-.55),d,.045*s,.055*s,brass,6);ring(m,p(.51),d,.046*s,.08*s,brass,6);ring(m,p(0),d,.046*s,.20*s,grip,7);m.ell(p(.70),[.075*s,.082*s,.075*s],brass,0,7,3);
}
function mace(m,g,hand,axis,s){
 const {z,x,y}=frame(axis),[shade,mid,high]=metal(g),p=(t)=>add(hand,mul(z,t*s));m.tube(p(-.11),p(.47),.035*s,.03*s,wood,7);ring(m,p(-.11),z,.047*s,.048*s,mid,7);ring(m,p(.03),z,.04*s,.14*s,grip,6);m.ell(p(.48),[.095*s,.095*s,.095*s],mid,0,8,4);
 for(let j=0;j<6;j++){const a=j*Math.PI/3,u=add(mul(x,Math.cos(a)*.12*s),mul(y,Math.sin(a)*.12*s));m.tube(p(.40),add(p(.48),u),.05*s,.014*s,high,5);m.tube(add(p(.48),u),p(.56),.014*s,.037*s,shade,5)}
}
function shield(m,g,hand,axis,s){
 const [shade,mid,high]=metal(g),dir=unit(axis),center=add(hand,mul(dir,.07*s)),back=add(center,mul(dir,-.039*s)),front=add(center,mul(dir,.034*s));
 m.tube(back,front,.205*s,.205*s,shade,10);m.tube(front,add(front,mul(dir,.026*s)),.199*s,.174*s,mid,10);ring(m,add(front,mul(dir,.035*s)),dir,.074*s,.07*s,high,8);
 const {x,y}=frame(dir);for(let j=0;j<8;j++){const t=j*Math.PI/4,q=add(front,add(mul(x,Math.cos(t)*.178*s),mul(y,Math.sin(t)*.178*s)));m.ell(q,[.023*s,.023*s,.023*s],high,0,6,2)}
}
function cuirass(m,g,fit){
 // Closed shoulder/neck opening not required: wrap torso with three rings
 // using the actual species' width, depth and animated chest/hip positions.
 const [shade,mid,high]=metal(g),{chest,hip,width,depth,length}=fit;
 const N=10,levels=[{y:hip[1]+.035,rx:depth*.85,rz:width*.82},{y:chest[1]-.10,rx:depth*1.18,rz:width*1.13},{y:chest[1]+length*.37,rx:depth*1.00,rz:width*.92},{y:chest[1]+length*.53,rx:depth*.67,rz:width*.66}];
 const rings=levels.map(({y,rx,rz},j)=>Array.from({length:N},(_,i)=>[chest[0]+Math.cos(i*2*Math.PI/N)*rx,y,Math.sin(i*2*Math.PI/N)*rz]));
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<N;k++){const n=(k+1)%N,col=k===0||k===N-1?high:k===4||k===5?shade:mid;m.quad(rings[j][k],rings[j][n],rings[j+1][n],rings[j+1][k],col)}
 const center=[chest[0]+depth*1.19,chest[1]-.10,0],top=[chest[0]+depth*.93,chest[1]+length*.32,0];m.tube(center,top,.023,.016,high,6);
 for(const side of [-1,1]){
  const q=[chest[0],chest[1]+length*.35,side*width*.80];m.ell(q,[depth*.87,.085,width*.37],shade,0,8,3);
  const rivet=[chest[0]+depth*.96,chest[1]+length*.13,side*width*.62];m.ell(rivet,[.021,.021,.021],high,0,6,2)
 }
}
export function appendEquipment(m,gear,fit){
 const {hands,handAxes,scale,guard}=fit;
 for(const g of gear){const d=gearMasters[g.templateId];if(!d)continue;
  if(d.kind==='cuirass'){cuirass(m,g,fit);continue}
  const side=g.slot==='offhand'?'left':'right',q=hands[side],axis=handAxes[side];if(!q||!axis)continue;
  if(d.kind==='blade')facetedBlade(m,g,q,axis,scale);
  if(d.kind==='staff')staff(m,g,q,axis,scale);
  if(d.kind==='mace')mace(m,g,q,axis,scale);
  if(d.kind==='shield')shield(m,g,q,axis,scale);
 }
}
// purely decorative club, no item identity or combat stats.
export function propClub(m,hand,axis,s,stone=false){
 const d=unit(axis),q=t=>add(hand,mul(d,t*s));m.tube(q(-.12),q(.54),.048*s,.07*s,wood,6);m.ell(q(.51),[.14*s,.16*s,.13*s],stone?rgb('858883'):wood,0,7,4)
}
