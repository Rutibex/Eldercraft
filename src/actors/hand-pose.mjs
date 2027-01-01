// RL08A. Visual hand sockets. Native equipment is authored with +Y along
// the handle/blade. Use a continuous angular frame, not cross(up, arbitrary
// axis) with a threshold at the vertical/forward direction.
import {appearance,rigidMesh} from './equipment-mesh.mjs?v=AR06';
import {physicalDescriptor,fieldHeldMesh} from './field-carry.mjs?v=RL08A';
const rad=Math.PI/180,clamp=x=>Math.max(0,Math.min(1,Number(x)||0)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function frame(yaw,elev,roll=0){yaw*=rad;elev*=rad;roll*=rad;const y=[Math.sin(yaw)*Math.cos(elev),Math.sin(elev),Math.cos(yaw)*Math.cos(elev)],x=[Math.cos(yaw),0,-Math.sin(yaw)],z=cross(x,y);return [add(mul(x,Math.cos(roll)),mul(z,Math.sin(roll))),y,add(mul(z,Math.cos(roll)),mul(x,-Math.sin(roll)))];}
export function gripProfile(item){
 if(!item)return null;const d=appearance(item),f=physicalDescriptor(item),k=d?.master;
 if(f){const marker=globalThis.MaxxiaAetherstone?.markerInfo(+f.key)?.kind;return {kind:f.bucket||marker==='lantern'?'hang':marker==='walltorch'?'torch':f.tool?'tool':'carry',two:false,anchor:[0,0,0],field:true}}
 const two=d?.hands===2||/staff/.test(d?.name?.toLowerCase()??'');
 if(k==='W10'||k==='W11')return {kind:'shield',two:false,anchor:[0,0,-.065]};
 if(k==='P09')return {kind:'hang',two:false,anchor:[0,.23,0]};
 if(k==='P08')return {kind:'torch',two:false,anchor:[0,-.07,0]};
 if(k==='W08')return {kind:'bow',two:true,anchor:[0,0,0]};
 if(k==='W30')return {kind:'aim',modern:true,two,anchor:[0,-.025,-.12]};
 if(['W13','W14','W20'].includes(k))return {kind:'aim',two,anchor:[0,0,0]};
 if(['W12','W19','W03'].includes(k)&&two)return {kind:'long',two:true,anchor:[0,0,0]};
 if(k==='W25')return {kind:'fist',two:false,anchor:[0,.055,0]};
 if(k==='W33'&&['knuckles','gloves','glove'].includes(d.opts.form))return {kind:'fist',two:false,anchor:[0,.06,0]};
 if(['W15','W21','W31'].includes(k))return {kind:'throw',two:false,anchor:[0,.035,0]};
 if(d&&/^W|^P/.test(k))return {kind:'melee',two,anchor:[0,-.035,0]};
 return {kind:'carry',two:false,anchor:[0,0,0],loose:true};
}
export function heldGeometry(item,fetch){const p=gripProfile(item);if(!p)return null;const v=p.field?fieldHeldMesh(item):rigidMesh(item)??fetch(item);return v?.length?v:null}
const mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
// A pose consists of [hand dx,dy,dz, yaw,elevation,roll]; a strike begins at
// the charged pose, reaches the same contact time used by combat, then
// smoothly goes back to idle. The blade never reverses end-for-end.
export function motion(kind,side,phase='idle',progress=0,prepared=1,contact=.43){const zero=[0,0,0,0,0,0],wind=kind==='slash'?[side*.10,.045,-.09,side*47,3,side*20]:kind==='thrust'?[side*.025,-.015,-.14,0,-13,0]:[side*.04,.14,-.07,side*9,25,side*9],hit=kind==='slash'?[-side*.19,-.055,.18,-side*51,-17,-side*20]:kind==='thrust'?[-side*.055,.04,.32,-side*6,-40,0]:[-side*.055,-.13,.20,-side*6,-48,-side*6];
 if(phase==='windup')return mix(zero,wind,ease(progress));
 if(phase==='npc')return progress>=.98?hit:mix(zero,wind,ease(progress));
 if(phase==='mining')return mix(zero,hit,Math.sin(clamp(progress)*Math.PI)**2);
 if(phase!=='strike')return zero;
 const p=clamp(progress),at=Math.max(.16,Math.min(.75,contact));
 return p<at?mix(mix(zero,wind,ease(prepared)),hit,ease(p/at)):mix(hit,zero,ease((p-at)/(1-at)));
}
export function handLayout({front,second,side,wide,walk,profile,cast,stance,guard,phase,progress,prepared,contact,kind,draw=0,recoil=0,arsenalFocus=false,arsenalReload=null}){
 const yShift=second?.23:0;
 let shoulder=[side*(second?.25:.245)*wide,1.37-(second?.31:0),0],elbow=[side*(second?.48:.30)*wide,1.10-(second?.26:0),.035-walk*side*.08],hand=[side*(second?.52:.33)*wide,.88-(second?.20:0),.12+walk*side*.10];
 let yaw=side*12,elev=57,roll=side*12;
 if(front){shoulder=[side*.26,1.10-yShift,.10];elbow=[side*(second?.40:.35),1.12-yShift,.33];hand=[side*(second?.40:.32),1.28-yShift,.68];}
 else if(profile||cast||stance||guard){elbow=[side*(second?.40:.32),1.12-yShift,.20];hand=[side*(second?.42:.30),1.19-yShift,.44];}
 const pk=profile?.kind;
 if(pk==='long'){yaw=side*10;elev=37;roll=0;hand[2]+=front?.17:.12;hand[1]-=.04}
 if(profile?.two&&pk==='melee'){yaw=side*7;hand[0]*=.68;hand[2]+=.07}
 if(pk==='torch'){yaw=side*7;elev=66;roll=0;hand[1]+=.005;if(front)hand[2]+=.10}
 if(pk==='hang'||pk==='carry'){elev=90;yaw=0;roll=0;hand[1]+=pk==='hang'&&front?.23:.02;hand[2]+=pk==='hang'&&front?.31:.06}
 if(pk==='tool'&&front){hand[2]+=.12;hand[1]-=.02}
 if(pk==='shield'){hand[0]*=guard?.55:.85;hand[1]+=guard?.15:.025;hand[2]+=.045;}
 if(pk==='aim'){yaw=side*2;elev=6;roll=180;hand[0]*=profile.two?.45:.75;hand[1]+=.12;hand[2]+=.17;hand[2]-=.11*recoil;elev+=12*recoil;if(profile.modern&&arsenalFocus){hand[0]*=.34;hand[1]+=.085;hand[2]+=.075;yaw=0}if(profile.modern&&arsenalReload!==null){const q=Math.sin(Math.PI*arsenalReload);hand[1]-=.26*q;hand[2]-=.11*q;roll+=35*q;elev+=28*q;}}
 if(pk==='bow'){yaw=0;elev=90;roll=0;shoulder[0]=-Math.abs(shoulder[0]);elbow[0]=-Math.abs(elbow[0]);hand[0]=front?-.19:-.17;hand[1]+=front?.11:.10;hand[2]+=front?.22:.18;}
 if(pk==='fist'||pk==='throw'){elev=65;yaw=side*12;}
 if(cast){hand[1]+=.12;hand[2]+=.035;}
 if(stance&&!['aim','bow','hang','shield','carry'].includes(pk)){const a=motion(kind,side,phase,progress,prepared,contact);hand=add(hand,a.slice(0,3));yaw+=a[3];elev+=a[4];roll+=a[5];if(pk==='long'&&kind==='thrust')elev=Math.max(-8,elev)}
 // Keep the elbow following the palm through the attack, while anchored
 // at its shoulder. This avoids the previous disconnected forearms.
 if(stance){elbow[0]=lerp(elbow[0],hand[0]+side*.06,.3);elbow[2]=lerp(elbow[2],hand[2]-.17,.3);elbow[1]=lerp(elbow[1],hand[1]-.16,.22);}
 let basis=frame(yaw,elev,roll);if(pk==='bow')basis=[[0,0,1],[0,1,0],[-1,0,0]];if(pk==='shield'||pk==='hang'||pk==='carry')basis=[[1,0,0],[0,1,0],[0,0,1]];
 return {shoulder,elbow,hand,basis,profile};
}
export function supportLayout(layout,opts){const p=layout.profile,side=p.kind==='bow'?1:-1,second=opts.second,yShift=second?.23:0;let h;
 const {hand,basis}=layout;
 if(p.kind==='bow')h=add(hand,[.15,.015,-(.24+.13*clamp(opts.draw))]);
 else if(p.kind==='aim')h=add(hand,add(mul(basis[1],.27),mul(basis[2],-.035)));
 else h=add(hand,mul(basis[1],p.kind==='long'?-.29:-.13));
 return {shoulder:[side*.25,opts.front?1.10-yShift:1.37-(second?.31:0),opts.front?.10:0],elbow:[side>0?Math.max(.18,h[0]+.16):Math.min(-.18,h[0]-.16),h[1]-.17,Math.max(.12,h[2]-.24)],hand:h,basis,profile:null};
}
export function attachHeld(m,v,layout,scale=1){const p=layout.profile,anchor=p.anchor,origin=mul(layout.hand,scale),basis=layout.basis;let localScale=p.loose?.8:1;if(p.kind==='carry'&&p.field)localScale=1;
 m.addVertices(v,(x,y,z)=>add(origin,add(mul(basis[0],(x-anchor[0])*localScale),add(mul(basis[1],(y-anchor[1])*localScale),mul(basis[2],(z-anchor[2])*localScale)))));
}
