import {resolve} from './materials.mjs';
const waterDensity=resolve('water').density;
const sealed={barrel:Math.PI*.22**2*.59,chest:.69*.49*.46};
export function displacement(o){
 const shell=o.sceneryType||o.template;if(o.acVehicle)return o.acVehicle.water?(o.massKg||o.acVehicle.mass)/1000*(o.acVehicle.style==='sub'?1.01:2.1):o.acVehicle.flight?(o.massKg||o.acVehicle.mass)/1000*.2:0;
 if(!o.material)return 0;
 if(Object.hasOwn(sealed,shell))return sealed[shell];
 return Math.max(0,(o.massKg||0)-(o.contentsKg||0))/resolve(o.material).density;
}
export function sample(b,water){
 if(!water||!b.volume||!b.massKg)return null;
 const bottom=b.p[1]+b.low,top=b.p[1]+b.high;
 const column=water(b.p[0],b.p[2],bottom,top);
 if(!column||column.surface<=bottom||column.bed>=top)return null;
 const height=Math.max(.01,top-bottom);
 const fraction=Math.max(0,Math.min(1,(Math.min(top,column.surface)-Math.max(bottom,column.bed))/height));
 if(!fraction)return null;
 const capacity=waterDensity*b.volume,ratio=capacity/b.massKg;
 return {surface:column.surface,fraction,ratio,capacity,height,lift:fraction*ratio,draft:height/ratio};
}
// Semi-implicit vertical drag. Near equilibrium, the restoring acceleration
// has slope g * ratio / height, so damping accounts for hull size.
export function immerse(b,env,dt){
 const prev=b.fluid,f=sample(b,env.water);b.fluid=f;
 if(!f)return;
 if(!prev)env.splash?.(b,f.surface,Math.max(0,-b.v[1]));
 const drag=Math.exp(-dt*3.3*f.fraction);
 b.v[0]*=drag;b.v[2]*=drag;
 const damping=Math.min(32,1.45*Math.sqrt(9.81*f.ratio/f.height));
 const k=3.2*f.fraction+damping*Math.min(1,f.lift*1.5);
 b.v[1]=(b.v[1]+9.81*dt*Math.min(4,f.lift))/(1+dt*k)+9.81*dt*(dt*k)/(1+dt*k);
}
