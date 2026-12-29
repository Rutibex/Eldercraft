// AC01–AC08: immutable capsule catalogue, bounded expansion and voxel homes.
// X is forward; Y is up; Z is width. All dimensions are metres.
const rows=[
['cycle','land','bicycle','Roadster bicycle',1.9,.65,1.4,18,18,2200,8,'426b68'],
['scooter','land','scooter','Meridian scooter',2.0,.8,1.45,95,35,3900,13,'cb6945'],
['motorcycle','land','bike','Aether Scout motorcycle',2.5,.95,1.5,210,65,7200,20,'335da2'],
['sidecar','land','sidecar','Courier sidecar motorcycle',2.7,1.7,1.5,310,180,9500,17,'b59342'],
['wagon','land','wagon','Timber freight wagon',3.8,2.0,2.1,370,1200,5500,6,'88633d'],
['roadster','land','roadster','Imperial open roadster',3.6,1.75,1.5,780,180,15000,21,'9a353d'],
['sedan','land','car','Aether city sedan',4.2,1.95,1.65,1200,400,19000,23,'4875a0'],
['buggy','land','buggy','Rustland dune buggy',3.2,2.0,1.8,800,230,14500,18,'bb9c66'],
['jalopy','land','jalopy','Rustlands salvage car',4.3,2.0,1.8,1400,550,11500,15,'915f38'],
['pickup','land','pickup','Ironspine pickup',4.8,2.2,2.0,2050,1650,26000,18,'657e4c'],
['van','land','van','Parcel delivery van',5.0,2.3,2.6,2300,2400,32000,16,'b4aa89'],
['bus','land','bus','Malidor omnibus',7.5,2.6,3.0,6000,3200,48000,13,'b86738'],
['lorry','land','truck','Heavy freight lorry',6.9,2.6,3.3,6800,9000,48000,14,'54746c'],
['semi','land','semi','Articulated road freighter',10.8,2.7,3.6,13500,22000,85000,15,'52657c'],
['dump','industry','dump','Quarry dump truck',7.0,3.1,3.1,9000,18000,65000,11,'c6a43f'],
['tractor','industry','tractor','Field cultivator tractor',3.8,2.3,2.7,3600,1600,18000,9,'698f48'],
['crawler','land','tracked','Armoured expedition crawler',5.4,2.8,2.6,12000,3500,46000,11,'73775c'],
['tank','land','tank','Ironspine armoured tank',6.7,3.3,2.8,24000,5000,90000,10,'596d4a'],
['halftrack','land','halftrack','Half-track caravan',5.0,2.4,2.5,4800,2400,29000,12,'8a7e63'],
['dozer','industry','dozer','Earthmover bulldozer',5.5,3.1,3.0,9700,9000,64000,7,'c29635'],
['excavator','industry','excavator','Mineral excavator',6.8,3.3,4.4,14000,11000,79000,6,'cfaa40'],
['crane','industry','crane','Mobile hoist crane',7.8,2.9,5.0,13000,10000,90000,8,'c0a149'],
['borer','industry','borer','Underworld tunnel borer',7.4,3.6,3.8,21000,26000,145000,5,'c47f36'],
['harvester','industry','harvester','Agricultural harvester',6.2,3.7,3.1,9500,12000,58000,7,'bd9747'],
['mill','industry','mill','Mobile ore refinery',8.0,3.2,4.1,16000,22000,120000,7,'536b70'],
['canoe','water','canoe','Thousand Isles canoe',3.5,1.2,.75,70,160,2600,5,'976d40'],
['rowboat','water','rowboat','Harbour rowing boat',4.0,1.7,1.0,240,350,4500,5,'ad793e'],
['fishing','water','fishing','Coastal fishing launch',5.0,2.0,2.2,1000,1000,8500,9,'4d8093'],
['speedboat','water','speedboat','Aether racing launch',4.9,2.0,1.4,850,300,15000,18,'c14c42'],
['sailboat','water','sail','Pearl-sail sloop',6.0,2.2,5.1,1800,2200,21000,9,'895f42'],
['brig','water','brig','Imperial merchant brig',9.0,3.2,7.1,6500,9500,56000,9,'78553e'],
['barge','water','barge','Bulk freight barge',9.0,3.7,2.2,5500,22000,42000,7,'6b6b62'],
['steamer','water','steamer','Paddle steamer',9.5,4.5,4.0,8600,16000,70000,9,'c2a06c'],
['yacht','water','yacht','Gilded private yacht',9.0,3.1,3.0,5300,6500,85000,13,'ece1bd'],
['submarine','water','sub','Deepwater survey submarine',7.5,2.8,2.8,8500,8000,92000,10,'41656f'],
['houseboat','water','houseboat','Travelling houseboat',8.5,3.5,3.4,6700,14000,78000,7,'b49a72'],
['biplane','air','biplane','Aether Mail biplane',4.9,6.8,2.7,750,270,24000,22,'b17940'],
['seaplane','air','floatplane','Island floatplane',6.0,7.2,3.0,1250,850,38000,23,'9caba9'],
['plane','air','plane','Continental touring monoplane',6.5,8.0,2.5,1800,1250,45000,26,'536f92'],
['cargo-plane','air','cargoPlane','Aether freight aeroplane',9.0,10.0,3.5,5700,7500,95000,25,'6e827d'],
['gyrocopter','air','gyro','Personal gyrocopter',3.2,4.5,2.6,420,120,18000,16,'c3933e'],
['helicopter','air','heli','Survey helicopter',5.6,7.0,2.8,1700,750,42000,19,'477a6e'],
['heavy-heli','air','heavyHeli','Heavy lift helicopter',7.8,9.0,3.5,5000,5200,98000,16,'7d8865'],
['balloon','air','balloon','Silken sky balloon',4.4,4.4,7.0,500,450,18000,7,'ac5543'],
['dirigible','air','dirigible','Aether passenger dirigible',11.0,4.8,5.6,4200,8500,125000,13,'b8a36f'],
['air-palace','air','airPalace','Cloudborne imperial yacht',13.0,6.2,6.6,9500,18000,250000,12,'d4b06e'],
['skiff','exotic','hover','Aether levitation skiff',4.0,2.4,1.8,600,900,30000,17,'5ac0cf'],
['shroom','exotic','mushroom','Mycorian sporewalker',4.7,3.3,3.5,1800,2400,33000,9,'946d8e'],
['spider','exotic','spider','Brass eight-legged walker',5.0,4.4,3.2,2400,2500,45000,10,'b08442'],
['beetle','exotic','beetle','Amber beetle carriage',5.2,3.1,2.9,1700,2200,28000,10,'aa783c'],
['walkhouse','exotic','walkingHouse','Walking cottage',6.5,4.5,5.0,4800,6500,105000,7,'856747'],
['hut','house','hut','Traveller’s circular hut',7,7,5,0,2200,4500,'0','a38a5a'],
['cottage','house','cottage','Heartlands cottage',9,7,6,0,6000,14000,0,'947f60'],
['cabin','house','cabin','Pale Crown log cabin',8,7,6,0,5500,12500,0,'875f3c'],
['manor','house','manor','Imperial manor',15,11,9,0,30000,85000,0,'d4b688'],
['tower','house','tower','Witch’s observatory tower',9,9,14,0,15000,49000,0,'877d9c'],
['workshop','house','workshop','Mineralogical workshop',12,9,6,0,40000,54000,0,'89705b'],
['farm','house','farm','Foldable farmstead',17,13,6,0,50000,70000,0,'848b54'],
['fungal','house','fungal','Mycorian living house',10,10,8,0,10000,38000,0,'9b7a95'],
['castle','house','castle','Pocket castle',19,17,12,0,90000,240000,0,'b2a18a'],
['palace','house','palace','Imperial pocket palace',25,21,14,0,160000,450000,0,'d4ba83'],
['worldfold','house','worldfold','Worldfold Observatory',11,9,9,0,18000,350000,0,'4c7094']
];
export const PROFILES=Object.freeze(rows.map(([key,group,style,name,l,w,h,mass,capacity,price,speed,color])=>Object.freeze({key,id:'MX-AC-'+key,group,style,name,l,w,h,mass,capacity:capacity*1000,price,speed:+speed,color,house:group==='house',flight:group==='air'||style==='hover',water:group==='water'})));
export const BY_ID=Object.freeze(Object.fromEntries(PROFILES.map(p=>[p.id,p]))),BY_KEY=Object.freeze(Object.fromEntries(PROFILES.map(p=>[p.key,p])));
export const MAX_DISPLACE=512,MAX_EDITS=48000;
export const rotationPoint=(p,yaw)=>{const q=((Math.round(yaw/90)%4)+4)%4;return q===0?p.slice():q===1?[p[2],p[1],-p[0]]:q===2?[-p[0],p[1],-p[2]]:[-p[2],p[1],p[0]]};
export function houseBlueprint(d){
 const L=Math.floor(d.l/2),W=Math.floor(d.w/2),H=Math.floor(d.h),map=new Map(),put=(x,y,z,id)=>map.set([x,y,z].join(','),[x,y,z,id]);const radial=['hut','tower','fungal','worldfold'].includes(d.style);
 const wall=d.style==='cabin'?13:d.style==='fungal'?17:d.style==='tower'||d.style==='castle'?11:d.style==='cottage'?12:d.style==='hut'?13:10;
 const floor=d.style==='cabin'||d.style==='hut'?14:15,roof=d.style==='hut'?17:d.style==='fungal'?18:d.style==='cabin'?18:19;
 const inside=(x,z)=>!radial||x*x/(L+.25)**2+z*z/(W+.25)**2<=1;
 const boundary=(x,z)=>!inside(x-1,z)||!inside(x+1,z)||!inside(x,z-1)||!inside(x,z+1)||Math.abs(x)===L||Math.abs(z)===W;
 const doorX=radial?L:L;
 const storeys=d.style==='tower'?3:d.style==='castle'||d.style==='palace'||d.style==='manor'?2:1;
 const top=Math.min(H-2,storeys*3+1);
 for(let x=-L;x<=L;x++)for(let z=-W;z<=W;z++){if(!inside(x,z))continue;put(x,0,z,floor);const edge=boundary(x,z);if(edge){
  for(let y=1;y<=top;y++){const door=x>=doorX-1&&Math.abs(z)<=0&&y<=2;if(door)continue;const win=(y%3===2)&&((x+z+L+W+12)%3===0)&&!(x>=L-1&&Math.abs(z)<2);put(x,y,z,win?20:wall)}
 }else for(let y=3;y<top;y+=3)if(!(z<=-W+3&&z>=-W+2&&x>=-L+1&&x<=-L+3))put(x,y,z,floor);
 }
 for(let x=-L;x<=L;x++)for(let z=-W;z<=W;z++)if(inside(x,z)){
  if(['castle','worldfold','workshop','farm'].includes(d.style)){put(x,top+1,z,roof);if(boundary(x,z)&&(x+z)%2===0&&top+2<H)put(x,top+2,z,wall)}
  else{const rise=radial?Math.floor((1-Math.sqrt((x/(L+.5))**2+(z/(W+.5))**2))*Math.min(H-top-1,4)):Math.floor((W-Math.abs(z))*Math.max(0,H-top-2)/Math.max(1,W));put(x,top+1+Math.max(0,rise),z,roof)}
 }
 // Native stairs use stepped voxel treads and a central stairwell.
 for(let s=1;s<storeys;s++)for(let i=0;i<3;i++){const x=-L+1+i,y=(s-1)*3+i+1;for(let z=-W+2;z<=-W+3;z++){if(!inside(x,z))continue;put(x,y,z,31);for(let u=y+1;u<=y+2;u++)if(u<=top)map.delete([x,u,z].join(','));}}
 if(['manor','castle','palace'].includes(d.style)){for(let z=-W+2;z<=W-2;z++)if(Math.abs(z)>1)for(let y=1;y<=2;y++)put(0,y,z,wall)}
 if(d.style==='farm'){for(let x=-L+1;x<=-1;x++)for(let z=1;z<W;z++)put(x,0,z,2)}
 return [...map.values()].sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[2]-b[2])
}
export function region(profile,origin,yaw=0){
 const swap=Math.abs(Math.round(yaw/90)%2)===1,pad=profile.house?0:.6,
 x=Math.ceil((swap?profile.w:profile.l)/2+pad),z=Math.ceil((swap?profile.l:profile.w)/2+pad);
 return {lo:[origin[0]-x,origin[1],origin[2]-z],hi:[origin[0]+x,origin[1]+Math.ceil(profile.h)+1,origin[2]+z]}
}
export const inRegion=(p,r)=>p.every((v,i)=>v>=r.lo[i]&&v<=r.hi[i]);
export function expansionPlan(read,inside,profile,origin,yaw=0,blocks=null,extraBlocked=()=>false,rotateId=(id)=>id,canMove=()=>true){
 const r=region(profile,origin,yaw),edits=new Map(),claimed=new Set();let moved=0,crushed=0,cleared=0;
 // Only portable buildings may reshape terrain. Vehicles never write voxels.
 if(!profile.house)return {r,rows:[],cleared:0,moved:0,crushed:0};
 const k=p=>p.join(','),set=(p,id)=>edits.set(k(p),[...p,id]),readAt=p=>edits.get(k(p))?.[3]??read(p);
 const cells=[];for(let x=r.lo[0];x<=r.hi[0];x++)for(let y=r.lo[1];y<=r.hi[1];y++)for(let z=r.lo[2];z<=r.hi[2];z++){const p=[x,y,z];if(!inside(p))throw Error('Expansion reaches the world boundary');const id=read(p);if(id){cells.push({p,id});set(p,0);cleared++}}
 const dirs=[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
 // Each displaced voxel gets at most a fixed shell search. Nothing already
 // present outside the bounds is recursively displaced.
 for(const {p,id} of cells){let success=false;if(moved<MAX_DISPLACE&&id!==6823&&id!==23&&canMove(id)){const options=dirs.map(d=>{const a=d.findIndex(v=>v),sign=d[a];const q=p.slice();q[a]=sign>0?r.hi[a]+1:r.lo[a]-1;return {q,d,dist:Math.abs(q[a]-p[a])}}).sort((a,b)=>a.dist-b.dist);
  loop:for(const {q,d} of options)for(let i=0;i<3;i++){const t=q.map((x,j)=>x+i*d[j]),key=k(t);if(!inside(t)||inRegion(t,r)||extraBlocked(t)||claimed.has(key)||readAt(t)!==0)continue;set(t,id);claimed.add(key);moved++;success=true;break loop}
 }if(!success)crushed++}
 if(profile.house)for(const [x,y,z,id] of blocks??houseBlueprint(profile)){const rel=rotationPoint([x,y,z],yaw),p=rel.map((v,i)=>v+origin[i]);if(!inRegion(p,r)||!inside(p))throw Error('House blueprint exceeds its plot');set(p,rotateId(id,yaw))}
 if(edits.size>MAX_EDITS)throw Error('Expansion exceeds certified edit budget');
 return {r,rows:[...edits.values()],cleared,moved,crushed};
}

// AC09B: use the shortest horizontal angular path from the chassis to
// the look direction. This is independent of camera pitch and frame rate.
export function headingSteer(lookYaw,forward,deadzone=.025){
 if(!Number.isFinite(lookYaw)||!Array.isArray(forward)||!Number.isFinite(forward[0])||!Number.isFinite(forward[2])||Math.hypot(forward[0],forward[2])<1e-6)return 0;
 const delta=lookYaw-Math.atan2(forward[2],forward[0]),error=Math.atan2(Math.sin(delta),Math.cos(delta));
 return Math.abs(error)<=deadzone?0:Math.max(-1,Math.min(1,error/.65));
}
export const steeringRate=d=>d.flight?1:d.water?.65:1.4;

// AC09C: flight intent is derived from the player's actual look pitch,
// not the third-person camera's presentation angle. Pitch uses radians.
export function vehicleFlightIntent(d,throttle,lookPitch,boost=false,up=false,down=false){
 const f=Math.max(-1,Math.min(1,Number(throttle)||0)),p=Math.max(-1.48,Math.min(1.48,Number(lookPitch)||0));
 const max=d.speed*(boost?1.18:1),reverse=f<0?.34:1,threeD=d.flight||d.style==='sub';
 if(!threeD)return {horizontal:max*reverse*f,vertical:0};
 const bound=d.style==='sub'?2.8:Math.min(12,max*.72),manual=d.style==='sub'?2:Math.min(7,max*.48);
 const lift=Math.max(-bound,Math.min(bound,max*reverse*f*Math.sin(p)));
 return {horizontal:max*reverse*f*Math.cos(p),vertical:up?manual:down?-manual:Math.abs(p)<.025?0:lift};
}
// All offsets are from the vehicle's rendered base. Size-scaled chase
// framing keeps the imperial yacht as well as a bicycle in front of the eye.
export function vehicleChaseCandidate(d,base,yaw,inputPitch,orbitOffset=0){
 const a=yaw+orbitOffset,scope=Math.max(4.7,Math.hypot(d.l,d.w)*.86+2.0,d.h*1.65+2);
 const focus=[base[0],base[1]+d.h*.54,base[2]];
 const rise=Math.max(.9,d.h*.68+1.4-Math.sin(Math.max(-1.35,Math.min(1.35,inputPitch)))*scope*.27);
 const eye=[focus[0]-Math.cos(a)*scope,focus[1]+rise,focus[2]-Math.sin(a)*scope];
 return {focus,eye};
}
export function outsideVehicle(d,base,heading,eye,pad=.30){
 const dx=eye[0]-base[0],dz=eye[2]-base[2],x=Math.cos(heading)*dx+Math.sin(heading)*dz,z=-Math.sin(heading)*dx+Math.cos(heading)*dz,y=eye[1]-base[1];
 return Math.abs(x)>d.l/2+pad||Math.abs(z)>d.w/2+pad||y>d.h+pad||y<-pad;
}

// AC09D. Deployment checks the occupied envelope, not the old padded excavation box.
// Positive-volume solid intersections only; touching the ground is not an overlap.
export function vehicleObstruction(d,base,yaw,solid){
 const swap=Math.abs(Math.round(yaw/90)%2)===1,half=[(swap?d.w:d.l)*.47,d.h*.94,(swap?d.l:d.w)*.47],lo=[base[0]-half[0],base[1]+.04,base[2]-half[2]],hi=[base[0]+half[0],base[1]+half[1],base[2]+half[2]];
 let volume=0,blocked=0,cells=0;
 for(let x=Math.floor(lo[0]);x<Math.ceil(hi[0]);x++)for(let y=Math.floor(lo[1]);y<Math.ceil(hi[1]);y++)for(let z=Math.floor(lo[2]);z<Math.ceil(hi[2]);z++){
  const p=[x,y,z],v=p.reduce((n,k,i)=>n*Math.max(0,Math.min(k+1,hi[i])-Math.max(k,lo[i])),1);if(v<=1e-7)continue;volume+=v;if(solid(p)){blocked+=v;cells++}
 }
 const fraction=volume?blocked/volume:0;
 // A wall crossing or substantial overlap ruptures the unfolded shell.
 const damage=blocked<.035?0:Math.min(100,Math.ceil(12+180*fraction+Math.min(35,blocked*8)));
 return {blocked,cells,fraction,damage};
}
export function collisionWear(d,speed,otherMass=Infinity){
 if(!Number.isFinite(speed)||speed<3)return 0;
 const ratio=Number.isFinite(otherMass)?Math.min(1,Math.max(0,otherMass)/(d.mass*.32)):1;
 // Minor bumps below 3 m/s are harmless; severe impacts can wreck any chassis.
 return Math.min(100,Math.max(0,Math.round((speed-2.7)**2*.68*ratio)));
}
export function attackWear(d,amount,element='physical'){
 if(!Number.isFinite(amount)||amount<=0)return 0;
 const hullHP=45+Math.sqrt(d.mass)*2.8,armor=['tank','tracked','halftrack'].includes(d.style)&&element==='physical'?.42:1;
 return Math.min(100,Math.max(.1,Math.round(amount*armor/hullHP*1000)/10));
}
