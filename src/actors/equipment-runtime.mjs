import {nativeRace,body as ancestryBody,hash as ancestryHash} from '../engine/ancestry.mjs?v=RH07';import {anatomyMesh,bipedStride} from './ancestry-mesh.mjs?v=RL08A';
import {capsuleProfile,capsuleVisual,capsuleMesh,capsulePreviewMesh} from './capsule-mesh.mjs?v=AC09D';
import {compactItemMesh} from './item-lod.mjs';
import {hasFieldModel,fieldMesh,fieldSignature} from './field-carry.mjs?v=RL08A';
// EQ01: one shared humanoid presentation path for player and professions.
// Uses HU01 rig, authoritative item records and EQ01 analytic equipment meshes.
// No inventory mutation, no new gameplay items, no separate faction/profession body.
import {buildRig,sample,meshVertices,dispose,semanticSocket} from './humanoids.mjs?v=RL08A';
import {definitions,slots,order,signature,appearance,wornMesh,looseMesh,rigidMesh,Mesh} from './equipment-mesh.mjs?v=IT17';
import {propDefinitions,propMesh,propSignature,placedMesh} from './prop-mesh.mjs?v=BK05';
import {plantDefinitions,plantMesh,plantSignature} from './plant-mesh.mjs';
export {plantDefinitions,plantMesh};
import {reagentDefinitions,reagentMesh,reagentSignature} from './reagent-mesh.mjs?v=BL09';
export {reagentDefinitions,reagentMesh};
import {farmPlantMesh,farmCreatureMesh} from './farm-mesh.mjs?v=IT17';
import {growthMesh,growthDefinitions} from './growth-mesh.mjs?v=LW07A';
import {WorldItemStream} from './world-item-stream.mjs?v=QA02';
export {definitions,slots,looseMesh,wornMesh,rigidMesh,signature,propDefinitions,propMesh,placedMesh};
export const hasModel=id=>!!(capsuleProfile(id)||hasFieldModel(id)||definitions[id]||propDefinitions[id]||plantDefinitions[id]||reagentDefinitions[id]);
export const itemVisualSignature=x=>capsuleVisual(x)??fieldSignature(x)??(definitions[x?.templateId]?signature(x):propDefinitions[x?.templateId]?propSignature(x):plantDefinitions[x?.templateId]?plantSignature(x):reagentSignature(x));
export const itemMesh=x=>capsuleMesh(x)??fieldMesh(x)??(definitions[x?.templateId]?looseMesh(x):propDefinitions[x?.templateId]?propMesh(x):plantDefinitions[x?.templateId]?plantMesh(x):reagentMesh(x));
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,s)=>a.map(v=>v*s),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function playerGear(st){const rows=Object.entries(st?.equipment??{}).filter(([slot,uid])=>st.instances[uid]&&definitions[st.instances[uid].templateId]?.slots.includes(slot)).map(([slot,uid])=>({slot,item:st.instances[uid]}));const w=rows.find(q=>q.slot==='weapon')?.item,def=definitions[w?.templateId];if(def?.ammo&&!rows.some(q=>q.slot==='ammo')){const id=st.inventories?.bag?.instanceIds?.find(uid=>st.instances[uid]?.templateId===def.ammo&&st.instances[uid]?.quantity>0);if(id)rows.push({slot:'ammo',item:st.instances[id]})}return rows}
export function npcGear(rows){return (rows??[]).filter(q=>q.equipped===true&&q.item&&definitions[q.item.templateId]?.slots.includes(q.slot)).map(q=>({slot:q.slot,item:q.item}))}
export function corpseGear(template,items){const ids=new Set((template.equipment??[]).map(x=>x.itemId)),taken=new Set(),rows=[];for(const q of items??[]){if(q.claimed||!q.item||!ids.has(q.item.templateId))continue;const d=definitions[q.item.templateId],slot=d?.slots.find(k=>!taken.has(k));if(slot){taken.add(slot);rows.push({slot,item:q.item})}}return rows}
function validRows(rows){const out=[],used=new Set();const weapon=rows.find(q=>q.slot==='weapon'),def=definitions[weapon?.item?.templateId];for(const q of rows){if(!definitions[q.item?.templateId]?.slots.includes(q.slot)||used.has(q.slot)||q.slot==='offhand'&&def?.hands===2)continue;out.push(q);used.add(q.slot)}return out.sort((a,b)=>order.indexOf(a.slot)-order.indexOf(b.slot))}
function pos(actor,name){return Array.from(actor.rig.bones[name].matrixWorld.elements.slice(12,15))}
function palm(actor,side){return semanticSocket(actor,side==='Left'?'handLeft':'handRight').slice(12,15)}
function aimBone(actor,name,target,side){const b=actor.rig.bones[name],dir=b.position.clone().set(...sub(target,pos(actor,name))).normalize(),q=b.quaternion.clone();b.parent.getWorldQuaternion(q);dir.applyQuaternion(q.invert());const x=b.position.clone().set(side==='Left'?1:-1,0,0);b.quaternion.setFromUnitVectors(x,dir);actor.rig.object.updateMatrixWorld(true)}
function armIK(actor,side,target){const a=pos(actor,side+'Arm'),upper=actor.rig.bones[side+'ForeArm'].position.length(),lower=actor.rig.bones[side+'Hand'].position.length(),delta=sub(target,a),L=Math.min(upper+lower-.008,Math.max(.055,Math.hypot(...delta))),axis=unit(delta),s=side==='Left'?1:-1;const along=(upper*upper-lower*lower+L*L)/(2*L),h=Math.sqrt(Math.max(.0001,upper*upper-along*along)),bend=unit(cross(axis,cross([s,-.55,-.10],axis))),elbow=add(add(a,mul(axis,along)),mul(bend,h)),end=add(a,mul(axis,L));aimBone(actor,side+'Arm',elbow,side);aimBone(actor,side+'ForeArm',end,side)}
function reskin(a){a.rig.object.updateMatrixWorld(true);a.rig.skeleton.update();const v=a.rig.bones.Head.position.clone();for(let i=0;i<a.position.count;i++){a.rig.mesh.getVertexPosition(i,v);a.local[i*3]=v.x;a.local[i*3+1]=v.y;a.local[i*3+2]=v.z}a.baked=null}
function axisFrame(origin,y){const up=unit(y),x=unit(cross(up,Math.abs(up[2])>.95?[0,1,0]:[0,0,1])),z=cross(x,up);return (a,b,c)=>add(origin,add(mul(x,a),add(mul(up,b),mul(z,c))))}
function equipPose(actor,rows,attack=0){
 const weapon=rows.find(q=>q.slot==='weapon'),d=definitions[weapon?.item?.templateId],H=actor.description.height,C=pos(actor,'Chest');
 const two=d?.hands===2,bow=d?.master==='W08',shield=rows.some(q=>q.slot==='offhand');if(two){const center=add(C,[0,.035*H,.20*H]);if(bow){armIK(actor,'Left',add(center,[.17*H,.065*H,.06*H]));armIK(actor,'Right',add(center,[-.09*H,.07*H,-.08*H]));}else{armIK(actor,'Right',add(center,[-.035*H,.04*H+attack*.075,.025*H]));armIK(actor,'Left',add(center,[.035*H,-.045*H,.012*H]));}}
 else if(weapon||shield){if(weapon)armIK(actor,'Right',add(C,[-.13*H,-.11*H+attack*.14,.18*H+attack*.06]));if(shield)armIK(actor,'Left',add(C,[.15*H,-.07*H,.18*H]));}
 // Skin exactly once, after animation and all weapon/shield IK adjustments.
 reskin(actor);
 const right=palm(actor,'Right'),left=palm(actor,'Left');let handGrip={shield:(x,y,z)=>add(left,[x,y,z+.035])};
 if(bow){handGrip.weapon=axisFrame(left,[0,1,0]);if(rows.some(q=>q.slot==='ammo'&&q.item.templateId===d.ammo)){const axis=unit(sub(left,right));handGrip.arrow=axisFrame(add(right,mul(axis,.29)),axis)}}
 else if(two){const axis=unit(sub(right,left));handGrip.weapon=axisFrame(right,axis)}
 else if(weapon)handGrip.weapon=axisFrame(right,[0,.79+attack*.1,.42+attack*.7]);
 return handGrip
}
const outfit={top:'shirt',bottom:'pants',sleeves:'short',belt:false,collar:false},palette={skin:[0xe8b58c,0xd29b6e,0xb87f54,0x8f5f3f,0xf0c8a0],hair:[0x3a2a1e,0x5d4030,0x8a6642,0x1e1a16],eyes:[0x3a2f26,0x2e4a6b,0x24211e],shirt:[0x6c6858],pants:[0x494842],boots:[0x41382d]};
export function makeActor(id,opts={}){return buildRig(id,{height:opts.height??1.72,bodyType:opts.bodyType??'neutral',palette,outfit})}
export function actorMesh(actor,rows,{dt=0,speed=0,attack=0,dead=false,age=420}={}){
 rows=validRows(rows);actor.loco.update(Math.max(0,Math.min(.25,dt)),Math.max(0,Math.min(5,speed)));actor.rig.object.updateMatrixWorld(true);const grips=equipPose(actor,rows,attack);const v=meshVertices(actor);for(const q of rows){const g=wornMesh(q.item,q.slot,actor,{handGrip:grips});if(g)for(const a of g)v.push(a)}
 if(dead){const angle=Math.min(1,Math.max(0,Number.isFinite(age)?age/420:1))*Math.PI*.48,c=Math.cos(angle),s=Math.sin(angle);let floor=Infinity;for(let i=0;i<v.length;i+=8){let y=v[i+1],z=v[i+2];v[i+1]=y*c-z*s;v[i+2]=y*s+z*c;floor=Math.min(floor,v[i+1])}for(let i=1;i<v.length;i+=8)v[i]-=floor}
 return new Float32Array(v)
}
// Projection of the real triangles for inventory icons and player paper doll.
// No pre-baked sprite files. Keep a bounded cache and generate only on demand.
export function previewSVG(v,{width=96,height=96,yaw=.55,pitch=.28,pad=5}={}){
 if(!v?.length)return null;const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);let pts=[],xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;for(let i=0;i<v.length;i+=8){let x=v[i]*c-v[i+2]*s,z=v[i]*s+v[i+2]*c,y=v[i+1]*cp-z*sp;let p=[x,-y,v[i+1]*sp+z*cp];pts.push(p);xmin=Math.min(xmin,p[0]);xmax=Math.max(xmax,p[0]);ymin=Math.min(ymin,p[1]);ymax=Math.max(ymax,p[1]);}
 const sc=Math.min((width-pad*2)/Math.max(.001,xmax-xmin),(height-pad*2)/Math.max(.001,ymax-ymin));const q=p=>[(p[0]-(xmin+xmax)/2)*sc+width/2,(p[1]-(ymin+ymax)/2)*sc+height/2];const faces=[];for(let i=0;i<pts.length;i+=3){const rgb=Array.from(v.slice(i*8+3,i*8+6)).map(x=>Math.round(Math.max(0,Math.min(1,x))*255));faces.push({z:pts[i][2]+pts[i+1][2]+pts[i+2][2],p:[pts[i],pts[i+1],pts[i+2]].map(a=>q(a).map(x=>x.toFixed(1)).join(',')).join(' '),color:'#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('')})}
 faces.sort((a,b)=>a.z-b.z);return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+height+'">'+faces.map(f=>'<polygon points="'+f.p+'" fill="'+f.color+'" stroke="'+f.color+'" stroke-width=".22"/>').join('')+'</svg>'
}
// Depth-buffered orthographic raster generated directly from the triangles.
// Browser UI emits compact PNG; headless environment falls back to SVG.
export function rasterRGBA(v,{width=96,height=96,yaw=.55,pitch=.28,pad=5}={}){
 const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),pts=new Float32Array(v.length/8*3),rgba=new Uint8ClampedArray(width*height*4),depth=new Float32Array(width*height).fill(-Infinity);
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
 for(let i=0,j=0;i<v.length;i+=8,j+=3){let x=v[i]*c-v[i+2]*s,z=v[i]*s+v[i+2]*c,y=-(v[i+1]*cp-z*sp);pts[j]=x;pts[j+1]=y;pts[j+2]=v[i+1]*sp+z*cp;xmin=Math.min(xmin,x);xmax=Math.max(xmax,x);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)}
 const sc=Math.min((width-pad*2)/Math.max(.001,xmax-xmin),(height-pad*2)/Math.max(.001,ymax-ymin));for(let j=0;j<pts.length;j+=3){pts[j]=(pts[j]-(xmin+xmax)/2)*sc+width/2;pts[j+1]=(pts[j+1]-(ymin+ymax)/2)*sc+height/2}
 for(let j=0,i=0;j<pts.length;j+=9,i+=24){const ax=pts[j],ay=pts[j+1],az=pts[j+2],bx=pts[j+3],by=pts[j+4],bz=pts[j+5],cx=pts[j+6],cy=pts[j+7],cz=pts[j+8],den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<1e-7)continue;
 const lx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),hx=Math.min(width-1,Math.ceil(Math.max(ax,bx,cx))),ly=Math.max(0,Math.floor(Math.min(ay,by,cy))),hy=Math.min(height-1,Math.ceil(Math.max(ay,by,cy)));
 for(let y=ly;y<=hy;y++)for(let x=lx;x<=hx;x++){const u=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/den,w=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/den,t=1-u-w;if(u<-.00001||w<-.00001||t<-.00001)continue;const z=u*az+w*bz+t*cz,k=y*width+x;if(z<=depth[k])continue;depth[k]=z;rgba[k*4]=v[i+3]*255;rgba[k*4+1]=v[i+4]*255;rgba[k*4+2]=v[i+5]*255;rgba[k*4+3]=255}
 }return rgba
}
const uri=s=>'data:image/svg+xml,'+encodeURIComponent(s),icons=new Map();let lastPlayer=null,iconBytes=0,iconCanvas=null;
export function previewImage(v,options={}){try{if(typeof document!=='undefined'){const width=options.width??96,height=options.height??96,c=iconCanvas??(iconCanvas=document.createElement('canvas'));if(c.width!==width)c.width=width;if(c.height!==height)c.height=height;const ctx=c.getContext('2d'),img=ctx.createImageData(width,height);img.data.set(rasterRGBA(v,{...options,width,height}));ctx.putImageData(img,0,0);return c.toDataURL('image/png')}}catch{}return uri(previewSVG(v,options))}
export function icon(x){if(!hasModel(x?.templateId))return null;const key=itemVisualSignature(x);if(icons.has(key)){const result=icons.get(key);icons.delete(key);icons.set(key,result);return result}const v=itemMesh(x);if(!v?.length)return null;const out=previewImage(v,{yaw:.64,pitch:.45}),bytes=out.length*2;while(icons.size&&(icons.size>=150||iconBytes+bytes>8*1024*1024)){const k=icons.keys().next().value;iconBytes-=icons.get(k).length*2;icons.delete(k)}if(bytes<=8*1024*1024){icons.set(key,out);iconBytes+=bytes}return out}
const capsulePreviews=new Map();
export function capsuleIcon(id){if(capsulePreviews.has(id))return capsulePreviews.get(id);const v=capsulePreviewMesh(id);if(!v?.length)return null;const icon=previewImage(v,{width:112,height:94,yaw:.66,pitch:.36,pad:3});capsulePreviews.set(id,icon);return icon}
export function playerPreview(st,name,bodyRig){const rows=playerGear(st),key=[name,bodyRig,...rows.map(q=>q.slot+signature(q.item))].join('|');if(lastPlayer?.key===key)return lastPlayer.image;const actor=makeActor('player:'+name,{bodyType:bodyRig==='alternate'?'feminine':'masculine'});try{const image=previewImage(actorMesh(actor,rows),{width:180,height:300,yaw:.35,pitch:.15,pad:10});lastPlayer={key,image};return image}finally{dispose(actor)}}
// Ground items: keep engine position/rotation, collision, pickup and ownership.
// Render one real opaque mesh per nearby visible physical item, with budgets.
const worldStream=new WorldItemStream();
// Loose inventory objects cannot lose their visual identity because vegetation
// or other detailed possessions consumed a shared triangle budget.
const looseStream=new WorldItemStream({maxItems:128,maxTriangles:24000,recordLimit:8*1024*1024,cellLimit:6*1024*1024});
const overflowStream=new WorldItemStream({maxItems:384,maxTriangles:74000,recordLimit:12*1024*1024,cellLimit:9*1024*1024});
// QA02: dense repeated loose models share one compact local mesh, and a
// separate bounded stream admits the full developer 1,000-object field.
const denseStream=new WorldItemStream({maxItems:1024,maxTriangles:196608,recordLimit:24*1024*1024,cellLimit:12*1024*1024});
const looseVisualCounts=new Map();
const marineStream=new WorldItemStream({maxItems:256,maxTriangles:160000,recordLimit:12*1024*1024,cellLimit:8*1024*1024});
export function offerMarine(id,visual,make,p,b,forceDynamic=true){return marineStream.offer({id,visual,make,p,b,forceDynamic})}
const clutterStream=new WorldItemStream({maxItems:96,maxTriangles:24000,recordLimit:8*1024*1024,cellLimit:6*1024*1024});
// Cultivated fields have their own admission budget; otherwise an old field
// can consume the loose-item cap before the orchard enters the view.
const farmStream=new WorldItemStream({maxItems:512,maxTriangles:80000,recordLimit:24*1024*1024,cellLimit:12*1024*1024});
export function beginWorld(context){looseVisualCounts.clear();marineStream.begin(context);worldStream.begin(context);looseStream.begin(context);overflowStream.begin(context);denseStream.begin(context);farmStream.begin(context);clutterStream.begin(context)}
export function offerWorld(x,position,basis=null,id=null,forceDynamic=false){
 if(!hasModel(x?.templateId))return false;
 const visual=itemVisualSignature(x),make=()=>itemMesh(x),row={id:id??x.uid,visual,make,p:position,b:basis,forceDynamic};
 const seen=looseVisualCounts.get(visual)??0;
 if(looseStream.offer(row)){looseVisualCounts.set(visual,seen+1);return true}
 const compact={...row,visual:visual+'|compact',make:()=>compactItemMesh(visual,make)};
 if(overflowStream.offer(compact)){looseVisualCounts.set(visual,seen+1);return true}
 // Preserve the old unique-item admission budget. Only repeated models may
 // use the extra densely instanced field capacity.
 return seen>=3&&denseStream.offer(compact)
}
export function offerClutter(x,position,basis,id){if(!hasModel(x?.templateId))return false;return clutterStream.offer({id,visual:itemVisualSignature(x),make:()=>itemMesh(x),p:position,b:basis})}
export function offerGarden(id,phase,position,w,h,yaw,key=null,lod=1){return worldStream.offer({id:key,visual:'growth:'+id+':'+phase+':'+lod,make:()=>growthMesh(id,phase,lod),p:position,kind:'garden',w,h,yaw})}
export function offerFarmLegacy(id,phase,position,w,h,yaw,key,lod=0){return farmStream.offer({id:key,visual:'growth:'+id+':'+phase+':'+lod,make:()=>growthMesh(id,phase,lod),p:position,kind:'garden',w,h,yaw})}
export function offerFarmCreature(kind,color,phase,size,position,yaw,id){const c=Math.cos(yaw),s=Math.sin(yaw);return farmStream.offer({id,visual:['fishery',kind,color,phase,size].join(':'),make:()=>farmCreatureMesh(kind,color,phase,size),p:position,b:[[c,0,s],[0,1,0],[-s,0,c]],forceDynamic:true})}
export function offerFarm(key,stage,established,position,yaw,id){const c=Math.cos(yaw),s=Math.sin(yaw);return farmStream.offer({id,visual:'farm:'+key+':'+stage+':'+established,make:()=>farmPlantMesh(key,stage,established),p:position,b:[[c,0,s],[0,1,0],[-s,0,c]]})}
// Display stand uses the same worn-equipment transforms as the player,
// but only clothing/equipment triangles, not a humanoid body.
const standCache=new Map();
export function standRows(items){const rows=[],used=new Set();for(const item of items){const d=definitions[item?.templateId],slot=d?.slots.find(s=>!used.has(s));if(!slot)continue;used.add(slot);rows.push({slot,item})}return validRows(rows)}
export function standMesh(items){
 const rows=standRows(items),key=rows.map(q=>q.slot+':'+signature(q.item)).join('|');
 if(standCache.has(key))return standCache.get(key);
 const actor=makeActor('hearth-stand',{height:1.72,bodyType:'neutral'});let v=[];
 try{actor.loco.update(0,0);actor.rig.object.updateMatrixWorld(true);const grips=equipPose(actor,validRows(rows));for(const q of validRows(rows)){const g=wornMesh(q.item,q.slot,actor,{handGrip:grips});if(g)for(const a of g)v.push(a)}}finally{dispose(actor)}
 const data=new Float32Array(v);if(standCache.size>=32)standCache.delete(standCache.keys().next().value);standCache.set(key,data);return data;
}
export function offerStand(items,p,yaw,id){
 const rows=standRows(items);if(!rows.length)return false;const c=Math.cos(yaw),s=Math.sin(yaw);
 return worldStream.offer({id,visual:'stand:'+rows.map(q=>q.slot+':'+signature(q.item)).join('|'),make:()=>standMesh(items),p,b:[[c,0,s],[0,1,0],[-s,0,c]]});
}
export function offerClutterStand(items,p,yaw,id){
 const rows=standRows(items);if(!rows.length)return false;const c=Math.cos(yaw),s=Math.sin(yaw);
 return clutterStream.offer({id,visual:'stand:'+rows.map(q=>q.slot+':'+signature(q.item)).join('|'),make:()=>standMesh(items),p,b:[[c,0,s],[0,1,0],[-s,0,c]]});
}
export function endWorld(){const rows=[worldStream.flat(),looseStream.flat(),overflowStream.flat(),denseStream.flat()];const out=new Float32Array(rows.reduce((n,v)=>n+v.length,0));let p=0;for(const v of rows){out.set(v,p);p+=v.length}return out}
export function endWorldBatches(instance=false){const extra=clutterStream.finish();const all=[worldStream.finish(),looseStream.finish({instance}),overflowStream.finish({instance}),denseStream.finish({instance}),farmStream.finish(),marineStream.finish({instance}),extra],stats={},statics=[],parts=[],instanced=[];let size=0;
 for(const a of all){for(const [k,v] of Object.entries(a.stats))stats[k]=(stats[k]??0)+v;statics.push(...a.statics);instanced.push(...a.instanced);if(a.dynamic.length){parts.push(a.dynamic);size+=a.dynamic.length}}let dynamic=parts[0]??new Float32Array();if(parts.length>1){dynamic=new Float32Array(size);let offset=0;for(const a of parts){dynamic.set(a,offset);offset+=a.length}}return {statics,dynamic,instanced,stats}}
export function worldDiagnostics(){return {...worldStream.stats,loose:{...looseStream.stats},compact:{...overflowStream.stats},dense:{...denseStream.stats},farm:{...farmStream.stats},iconEntries:icons.size,iconBytes}}
const actors=new Map();let ctx=null,batch=[],counts={};let poseMs=0;
export function beginProfessions(input){if(ctx?.owner!==input.owner||ctx?.loc!==input.loc){for(const a of actors.values())dispose(a.actor);actors.clear()}ctx=input;batch=[];poseMs=0;counts={rigs:0,triangles:0,created:0,updated:0,fallback:0,deferred:0,urgent:0,poseMs:0}}
export function offerProfession({template,id,position,yaw=0,gear,options={},distance=0}){
 if(!ctx||+template.id.slice(4)<206||+template.id.slice(4)>235||!position.every(Number.isFinite)||distance>40||counts.rigs>=12){counts.fallback++;return false}
 let record=actors.get(id);if(!record){if(counts.created>=1||poseMs>3.5){counts.fallback++;return false}if(actors.size>=24){const old=[...actors.entries()].filter(([k])=>!batch.some(x=>x.id===k)).sort((a,b)=>a[1].seen-b[1].seen)[0];if(!old)return false;dispose(old[1].actor);actors.delete(old[0])}const started=performance.now();record={actor:makeActor(id,{height:template.stats.heightM,bodyType:'neutral'}),seen:ctx.now,last:position.slice(),stamp:-Infinity};poseMs+=performance.now()-started;actors.set(id,record);counts.created++}
 try{const now=ctx.now,dt=Math.max(.016,Math.min(.25,(now-record.seen)/1000)),travel=Math.hypot(position[0]-record.last[0],position[2]-record.last[2]),speed=Number.isFinite(options.walkSpeed)?Math.max(0,Math.min(2.8,options.walkSpeed)):travel<2?Math.min(2.8,travel/dt):0,beat=options.beat?.phase==='contact'?1:options.beat?.phase==='windup'?.55:0,rows=validRows(gear),key=rows.map(q=>q.slot+signature(q.item)).join('|')+'|'+!!options.dead+'|'+beat+'|'+!!(options.dead&&options.age<420);
 const change=key!==record.key,moving=speed>.08,motionChange=record.moving!==moving;
 const interval=options.dead?(options.age<420?65:1000):moving?(distance<12?65:distance<23?115:190):(distance<10?450:850);
 const due=now-record.stamp>=(globalThis.MaxxiaGraphics?.cadence(interval,distance)??interval),urgent=!!record.vertices&&(change||motionChange)&&distance<16;
 if(!record.vertices||change||motionChange||due){
  const budget=Number.isFinite(options.walkSpeed)?3:2;
  if((counts.updated<budget&&(counts.updated===0||poseMs<3.5))||urgent&&counts.urgent<1&&poseMs<6){if(urgent&&counts.updated>=budget)counts.urgent++;const started=performance.now();const poseDt=Number.isFinite(record.stamp)?Math.max(.016,Math.min(.25,(now-record.stamp)/1000)):dt;
   if(options.race&&!options.dead){const body=ancestryBody(options.race),gait=body.legs===2?bipedStride(moving?speed:0,body.height):null;
    if(gait)record.gaitPhase=((record.gaitPhase??(ancestryHash(id)%1024/1024*Math.PI*2))+gait.radiansPerSecond*poseDt)%(Math.PI*2);
    record.vertices=anatomyMesh(options.race,rows,{walk:gait?gait.walk:Number(moving),time:gait?record.gaitPhase:now*.006,active:beat?[0]:[],swing:beat},itemMesh);
   }else record.vertices=actorMesh(record.actor,rows,{dt:poseDt,speed:options.dead?0:speed,attack:beat,dead:options.dead,age:options.age});record.key=key;record.moving=moving;record.stamp=now;counts.updated++;poseMs+=performance.now()-started;counts.poseMs=poseMs
  }else if(!record.vertices){counts.fallback++;return false}else counts.deferred++
 }record.seen=now;record.last=position.slice();if(counts.triangles+record.vertices.length/24>36000){counts.fallback++;return false}
 batch.push({id,v:record.vertices,p:position,yaw});counts.rigs++;counts.triangles+=record.vertices.length/24;return true
 }catch(e){console.warn('EQ01 profession fallback',id,e);dispose(record.actor);actors.delete(id);counts.fallback++;return false}
}
export function endProfessions(){let out=[];for(const {v,p,yaw} of batch){const c=Math.cos(yaw),s=Math.sin(yaw);for(let i=0;i<v.length;i+=8)out.push(p[0]+v[i]*c+v[i+2]*s,p[1]+v[i+1],p[2]-v[i]*s+v[i+2]*c,v[i+3],v[i+4],v[i+5],0,0)}batch=[];return new Float32Array(out)}
export function endProfessionModels(){const out=batch.map(({v,p,yaw})=>({vertices:v,p,yaw:-yaw,tint:null}));batch=[];return out}
export const diagnostics=()=>({...counts});
export const heldPreview=x=>previewImage(rigidMesh(x)??itemMesh(x),{width:256,height:256,pitch:.08,yaw:.25,pad:10});
// A hand-local projection of the actual equipped mesh, not an inventory icon.
const gripPreviews=new Map();
export function heldGripPreview(x){
 const key=itemVisualSignature(x);if(gripPreviews.has(key)){const q=gripPreviews.get(key);gripPreviews.delete(key);gripPreviews.set(key,q);return q}
 const v=rigidMesh(x);if(!v?.length||typeof document==='undefined')return null;
 const width=256,height=256,yaw=.30,pitch=.10,pad=8,c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
 for(let i=0;i<v.length;i+=8){const a=v[i]*c-v[i+2]*s,z=v[i]*s+v[i+2]*c,b=-(v[i+1]*cp-z*sp);xmin=Math.min(xmin,a);xmax=Math.max(xmax,a);ymin=Math.min(ymin,b);ymax=Math.max(ymax,b)}
 const sc=Math.min((width-pad*2)/Math.max(.001,xmax-xmin),(height-pad*2)/Math.max(.001,ymax-ymin));
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d'),img=ctx.createImageData(width,height);
 img.data.set(rasterRGBA(v,{width,height,pitch,yaw,pad}));ctx.putImageData(img,0,0);
 const q={canvas,x:width/2-(xmin+xmax)/2*sc,y:height/2-(ymin+ymax)/2*sc,scale:sc,span:Math.max(xmax-xmin,ymax-ymin)};
 if(gripPreviews.size>=24)gripPreviews.delete(gripPreviews.keys().next().value);gripPreviews.set(key,q);return q
}
export const api={capsuleIcon,heldGripPreview,heldPreview,definitions,propDefinitions,plantDefinitions,growthDefinitions,reagentDefinitions,hasModel,itemMesh,placedMesh,standRows,standMesh,offerStand,propSignature,itemVisualSignature,slots,icon,playerPreview,playerGear,npcGear,corpseGear,beginWorld,offerMarine,offerWorld,offerClutter,offerClutterStand,offerGarden,offerFarmLegacy,offerFarm,offerFarmCreature,endWorld,endWorldBatches,worldDiagnostics,beginProfessions,offerProfession,endProfessions,endProfessionModels,diagnostics};
