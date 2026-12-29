// PH01: single-threaded, self-hosted Jolt 1.1.2. All body handles are owned
// by this scene. Local origin prevents large-world float precision loss.
import init from './vendor/jolt-physics.wasm.js';
let loading;
export const loadJolt=()=>loading??=init();
export const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)};
export const plus=(a,b)=>a.map((x,i)=>x+b[i]),minus=(a,b)=>a.map((x,i)=>x-b[i]),scale=(a,n)=>a.map(x=>x*n);
export const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
export const identity=[0,0,0,1];
export function qmul(a,b){const v=plus(plus(scale(a.slice(0,3),b[3]),scale(b.slice(0,3),a[3])),cross(a,b));return [...v,a[3]*b[3]-dot(a.slice(0,3),b.slice(0,3))]}
export const qinv=([x,y,z,w])=>[-x,-y,-z,w];
export function rotate(q,v){const a=q.slice(0,3),t=scale(cross(a,v),2);return plus(v,plus(scale(t,q[3]),cross(a,t)))}
const axis=(v,a)=>[...scale(v,Math.sin(a/2)),Math.cos(a/2)];
export function fromEuler(e=[0,0,0]){const [y,p,r]=e.map(x=>x*Math.PI/180);return qmul(qmul(axis([0,1,0],y),axis([1,0,0],p)),axis([0,0,1],r))}
export const basis=q=>[[1,0,0],[0,1,0],[0,0,1]].map(v=>rotate(q,v));
export function toEuler(q){const [a,b,c]=basis(q),p=Math.asin(Math.max(-1,Math.min(1,-c[1]))),y=Math.abs(Math.cos(p))>.0001?Math.atan2(c[0],c[2]):Math.atan2(-a[2],a[0]),r=Math.abs(Math.cos(p))>.0001?Math.atan2(a[1],b[1]):0;return [y,p,r].map(v=>v*180/Math.PI)}
export function fromBasis([a,b,c]){const tr=a[0]+b[1]+c[2];let q;if(tr>0){const s=Math.sqrt(tr+1)*2;q=[(b[2]-c[1])/s,(c[0]-a[2])/s,(a[1]-b[0])/s,s*.25]}else if(a[0]>b[1]&&a[0]>c[2]){const s=Math.sqrt(1+a[0]-b[1]-c[2])*2;q=[s*.25,(b[0]+a[1])/s,(c[0]+a[2])/s,(b[2]-c[1])/s]}else if(b[1]>c[2]){const s=Math.sqrt(1+b[1]-a[0]-c[2])*2;q=[(b[0]+a[1])/s,s*.25,(c[1]+b[2])/s,(c[0]-a[2])/s]}else{const s=Math.sqrt(1+c[2]-a[0]-b[1])*2;q=[(c[0]+a[2])/s,(c[1]+b[2])/s,s*.25,(a[1]-b[0])/s]}return unit(q)}
export function alignY(d){const u=unit(d),r=unit(cross(Math.abs(u[2])<.9?[0,0,1]:[1,0,0],u));return fromBasis([r,u,cross(r,u)])}
const arr=v=>[v.GetX(),v.GetY(),v.GetZ()],qa=v=>[v.GetX(),v.GetY(),v.GetZ(),v.GetW()];
export class JoltScene{
 constructor(J,origin=[0,0,0]){this.J=J;this.origin=origin.slice();this.rows=new Map();this.joints=new Set();this.contact=[];this.byID=new Map();this.steps=0;
  const settings=new J.JoltSettings();settings.mMaxBodies=4096;settings.mMaxBodyPairs=16384;settings.mMaxContactConstraints=16384;settings.mMaxWorkerThreads=0;
  const pair=new J.ObjectLayerPairFilterTable(2);pair.EnableCollision(0,1);pair.EnableCollision(1,1);
  const broad=new J.BroadPhaseLayerInterfaceTable(2,2),l0=new J.BroadPhaseLayer(0),l1=new J.BroadPhaseLayer(1);broad.MapObjectToBroadPhaseLayer(0,l0);broad.MapObjectToBroadPhaseLayer(1,l1);J.destroy(l0);J.destroy(l1);
  settings.mObjectLayerPairFilter=pair;settings.mBroadPhaseLayerInterface=broad;settings.mObjectVsBroadPhaseLayerFilter=new J.ObjectVsBroadPhaseLayerFilterTable(broad,2,pair,2);
  this.w=new J.JoltInterface(settings);J.destroy(settings);this.ps=this.w.GetPhysicsSystem();this.bi=this.ps.GetBodyInterface();
  const listener=new J.ContactListenerJS();listener.OnContactValidate=()=>J.ValidateResult_AcceptAllContactsForThisBodyPair;listener.OnContactAdded=(a,b,manifold)=>{const A=J.wrapPointer(a,J.Body),B=J.wrapPointer(b,J.Body),r=this.byID.get(A.GetID().GetIndexAndSequenceNumber()),t=this.byID.get(B.GetID().GetIndexAndSequenceNumber());if(!r||!t||this.contact.length>=256)return;const v=arr(A.GetLinearVelocity()),w=arr(B.GetLinearVelocity()),relative=minus(v,w),m=J.wrapPointer(manifold,J.ContactManifold),normal=arr(m.mWorldSpaceNormal);const speed=Math.hypot(...relative),normalSpeed=Math.abs(dot(relative,normal)),hit={a:r.key,b:t.key,speed,normalSpeed};if(speed>=7&&(r.key.startsWith('terrain:')||t.key.startsWith('terrain:'))){hit.normal=normal;hit.point=plus(this.origin,arr(r.key.startsWith('terrain:')?m.GetWorldSpaceContactPointOn1(0):m.GetWorldSpaceContactPointOn2(0)))}this.contact.push(hit)};listener.OnContactPersisted=()=>{};listener.OnContactRemoved=()=>{};this.ps.SetContactListener(listener);this.listener=listener;
 }
 vec(p){return new this.J.Vec3(...p)}
 pos(p){return new this.J.RVec3(...minus(p,this.origin))}
 quat(q){return new this.J.Quat(...q)}
 temporary(fn,...objs){try{return fn(...objs)}finally{for(const o of objs)this.J.destroy(o)}}
 simple(p){const J=this.J;switch(p.type){case 'sphere':return new J.SphereShape(Math.max(.018,p.radius));case 'cylinder':{const h=Math.max(.018,p.half[1]),r=Math.max(.018,p.radius);return new J.CylinderShape(h,r,Math.min(.012,h*.25,r*.25))}case 'capsule':return new J.CapsuleShape(Math.max(.002,p.half[1]-p.radius),Math.max(.018,p.radius));default:{const h=p.half.map(v=>Math.max(.012,v));return this.temporary(v=>new J.BoxShape(v,Math.min(.012,...h.map(x=>x*.25))),this.vec(h))}}}
 compound(parts){const J=this.J;if(parts.length===1&&Math.hypot(...parts[0].offset)<1e-6&&parts[0].q.every((v,i)=>Math.abs(v-identity[i])<1e-5))return this.simple(parts[0]);const set=new J.StaticCompoundShapeSettings();for(const p of parts){const shape=this.simple(p);this.temporary((v,q)=>set.AddShapeShape(v,q,shape,0),this.vec(p.offset),this.quat(p.q??identity))}const result=set.Create();if(!result.IsValid()){J.destroy(set);throw Error('Invalid compound shape')}const shape=result.Get();shape.AddRef();J.destroy(set);return shape}
 add(key,parts,p,q=identity,opts={}){const shape=this.compound(parts);return this.addShape(key,shape,p,q,opts,shape.GetRefCount()>0)}
 addShape(key,shape,p,q,opts={},owned=false){if(this.rows.has(key))throw Error('Duplicate physics body '+key);const J=this.J,kin=opts.kinematic,dyn=!opts.static&&!kin,setting=this.temporary((v,r)=>new J.BodyCreationSettings(shape,v,r,opts.static?J.EMotionType_Static:kin?J.EMotionType_Kinematic:J.EMotionType_Dynamic,opts.static?0:1),this.pos(p),this.quat(q));setting.mFriction=opts.friction??.6;setting.mRestitution=opts.restitution??.12;setting.mLinearDamping=.12;setting.mAngularDamping=.18;
  if(dyn){setting.mOverrideMassProperties=J.EOverrideMassProperties_CalculateInertia;setting.mMassPropertiesOverride.mMass=Math.max(.02,Math.min(50000,opts.mass??1));setting.mMotionQuality=J.EMotionQuality_LinearCast;setting.mMaxLinearVelocity=36;setting.mMaxAngularVelocity=24;setting.mEnhancedInternalEdgeRemoval=true}
  if(opts.group)setting.mCollisionGroup=opts.group;
  const body=this.bi.CreateBody(setting);J.destroy(setting);if(owned)shape.Release();if(!body||!body.GetID)throw Error('Jolt capacity');const id=body.GetID();const row={key,body,id,opts,dyn};this.rows.set(key,row);this.byID.set(id.GetIndexAndSequenceNumber(),row);this.bi.AddBody(id,dyn&&!opts.sleep?J.EActivation_Activate:J.EActivation_DontActivate);
  if(dyn&&opts.velocity)this.velocity(row,opts.velocity,opts.angular??[0,0,0]);return row;
 }
 mesh(key,triangles,origin){if(!triangles.length)return null;const J=this.J,list=new J.TriangleList();list.reserve(triangles.length);for(const a of triangles){this.temporary((v1,v2,v3)=>{const t=new J.Triangle(v1,v2,v3,0);list.push_back(t);J.destroy(t)},...a.map(p=>this.vec(p)))}const settings=new J.MeshShapeSettings(list);J.destroy(list);const result=settings.Create();if(!result.IsValid()){J.destroy(settings);return null}const shape=result.Get();shape.AddRef();J.destroy(settings);return this.addShape(key,shape,origin,identity,{static:true,friction:.7},true)}
 velocity(r,v,w=[0,0,0]){this.temporary((a,b)=>this.bi.SetLinearAndAngularVelocity(r.id,a,b),this.vec(v),this.vec(w))}
 transform(r,p,q,activate=true){this.temporary((a,b)=>this.bi.SetPositionAndRotationWhenChanged(r.id,a,b,activate?this.J.EActivation_Activate:this.J.EActivation_DontActivate),this.pos(p),this.quat(q))}
 kinematic(r,p,q,dt){this.temporary((a,b)=>this.bi.MoveKinematic(r.id,a,b,dt),this.pos(p),this.quat(q))}
 read(r){return {p:plus(arr(r.body.GetPosition()),this.origin),q:qa(r.body.GetRotation()),v:arr(r.body.GetLinearVelocity()),w:arr(r.body.GetAngularVelocity()),awake:this.bi.IsActive(r.id)}}
 impulse(r,v,p=null){if(!r?.dyn)return;this.bi.ActivateBody(r.id);if(p)this.temporary((a,b)=>this.bi.AddImpulse(r.id,a,b),this.vec(v),this.pos(p));else this.temporary(a=>this.bi.AddImpulse(r.id,a),this.vec(v))}
 buoyancy(r,y,ratio,dt){this.temporary((p,n,f,g)=>this.bi.ApplyBuoyancyImpulse(r.id,p,n,Math.max(.05,Math.min(8,ratio)),1.5,.8,f,g,dt),this.pos([0,y,0]),this.vec([0,1,0]),this.vec([0,0,0]),this.vec([0,-9.81,0]))}
 joint(a,b,p,dir=[0,1,0],kind='swing',angle=.7){const J=this.J,d=unit(dir),n=unit(cross(d,Math.abs(d[2])<.9?[0,0,1]:[1,0,0]));let set;if(kind==='hinge'){set=new J.HingeConstraintSettings();set.mSpace=J.EConstraintSpace_WorldSpace;this.temporary(v=>{set.mPoint1=v;set.mPoint2=v},this.pos(p));this.temporary((v,w)=>{set.mHingeAxis1=v;set.mHingeAxis2=v;set.mNormalAxis1=w;set.mNormalAxis2=w},this.vec(d),this.vec(n));set.mLimitsMin=-angle;set.mLimitsMax=angle}else{set=new J.SwingTwistConstraintSettings();set.mSpace=J.EConstraintSpace_WorldSpace;this.temporary(v=>{set.mPosition1=v;set.mPosition2=v},this.pos(p));this.temporary((v,w)=>{set.mTwistAxis1=v;set.mTwistAxis2=v;set.mPlaneAxis1=w;set.mPlaneAxis2=w},this.vec(d),this.vec(n));set.mNormalHalfConeAngle=angle;set.mPlaneHalfConeAngle=angle;set.mTwistMinAngle=-angle*.5;set.mTwistMaxAngle=angle*.5}
  const c=set.Create(a.body,b.body);J.destroy(set);c.AddRef();this.ps.AddConstraint(c);this.joints.add(c);return c;}
 unjoint(c){if(this.joints.delete(c)){this.ps.RemoveConstraint(c);c.Release()}}
 remove(r){if(typeof r==='string')r=this.rows.get(r);if(!r||!this.rows.delete(r.key))return;this.byID.delete(r.id.GetIndexAndSequenceNumber());this.bi.RemoveBody(r.id);this.bi.DestroyBody(r.id)}
 step(dt=1/60){this.contact=[];this.w.Step(dt,1);this.steps++;return this.contact}
 stats(){return {bodies:this.rows.size,active:this.ps.GetNumActiveBodies(this.J.EBodyType_RigidBody),constraints:this.joints.size,steps:this.steps}}
 close(){for(const c of [...this.joints])this.unjoint(c);for(const r of [...this.rows.values()])this.remove(r);this.ps.SetContactListener(null);this.J.destroy(this.listener);this.J.destroy(this.w)}
}
export const box=(half,offset=[0,0,0],q=identity)=>({type:'box',half,offset,q});
