// Actual anatomical mesh and equipped NPC pose pipeline. No DOM/WebGL needed.
import assert from 'node:assert/strict';
import {ancestry,body,defaultRace} from '../src/engine/ancestry.mjs';
import {anatomyMesh,bipedGait,bipedStride} from '../src/actors/ancestry-mesh.mjs';
import {beginProfessions,offerProfession,endProfessionModels,rasterRGBA,itemMesh} from '../src/actors/equipment-runtime.mjs';
const TAU=2*Math.PI,dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));let samples=0,oldWrong=0,maxBoneError=0,minimumBend=Infinity,stanceSamples=0,swingSamples=0,meshes=0,triangles=0,nonBipeds=0;
for(const intensity of [0,.1,.25,.5,.75,1])for(const width of [.73,1,1.25])for(let i=0;i<720;i++){
 const t=i/720*TAU;
 for(const leg of bipedGait(t,intensity,width)){
  const {hip:h,knee:k,ankle:a,foot:f,lift,stance}=leg;
  const dy=a[1]-h[1],dz=a[2]-h[2],ky=k[1]-h[1],kz=k[2]-h[2];
  // Signed forward displacement from the hip-to-ankle chord, normalized.
  const bend=(dz*ky-dy*kz)/Math.hypot(dy,dz);minimumBend=Math.min(minimumBend,bend);
  assert(bend>=-1e-8,'Backward knee');
  const err=Math.max(Math.abs(dist(h,k)-.405),Math.abs(dist(k,a)-.350));maxBoneError=Math.max(maxBoneError,err);assert(err<1e-8,'Bone length stretched');
  assert(Math.abs(f[1]-.065-lift)<1e-10);assert(lift>=0);if(stance){stanceSamples++;assert.equal(lift,0);}else swingSamples++;
  samples++;
  if(intensity===1&&width===1){const w=Math.sin(t)*leg.side,oldKZ=.15*w,oldAZ=-.22*w;const oldBend=oldAZ*(.45-.86)-(.105-.86)*oldKZ;if(oldBend<-1e-6)oldWrong++;}
 }
 if(intensity>0){const legs=bipedGait(t,intensity,width);assert(legs.some(l=>l.stance),'No supporting foot');}
}
assert(oldWrong>0);
for(const s of [0,.09,.5,1.5,2.8])for(const h of [1.02,1.75,2.72]){const x=bipedStride(s,h);assert(x.walk>=0&&x.walk<=1&&Number.isFinite(x.radiansPerSecond)&&x.radiansPerSecond<=TAU*2.4);}
const gear=[['head','MX-D-ironhelm'],['weapon','MX-D-sword'],['offhand','MX-IT02-07-shield'],['legs','MX-D-irongreaves']].map(([slot,templateId])=>({slot,item:{templateId}}));
for(const r of ancestry){
 if(body(r).legs!==2)nonBipeds++;
 let count=0;for(let i=0;i<16;i++){
  const v=anatomyMesh(r,gear,{walk:1,time:i*TAU/16},itemMesh);assert(v.length%24===0&&v.every(Number.isFinite));if(i===0)count=v.length;else assert.equal(v.length,count,'Topology changed during cycle: '+r.id);meshes++;triangles+=v.length/24;
 }
 const idle=anatomyMesh(r,[],{},itemMesh);assert(idle.every(Number.isFinite));
}
// The native equipped NPC renderer generates actual animated ancestry meshes;
// advance the same NPC through its realistic walking speed and verify change.
const owner={},poses=new Set();let accepted=0;
for(let i=0;i<24;i++){
 const now=1000+i*100;beginProfessions({owner,loc:'island',now});
 if(offerProfession({template:{id:'NPC-206',stats:{heightM:1.72}},id:'walking:guard',position:[i*.15,0,0],gear,options:{race:defaultRace,walkSpeed:1.5},distance:3})){
  const models=endProfessionModels();assert.equal(models.length,1);assert(models[0].vertices.every(Number.isFinite));
  const v=models[0].vertices;poses.add(Buffer.from(v.buffer).toString('base64'));accepted++;
  assert(rasterRGBA(v,{width:80,height:96,yaw:1.26,pitch:.055}).some(x=>x!==0));
 }
}
assert(accepted>=20);assert(poses.size>=12);
console.log(JSON.stringify({signedKneeSamples:samples,oldWrongHalfCycles:oldWrong,minForwardKneeOffset:minimumBend,maxBoneLengthError:maxBoneError,stanceSamples,swingSamples,races:ancestry.length,nonBipeds,generatedMovingMeshes:meshes,triangles,nativeEquippedNpcFrames:accepted,uniqueNpcPoses:poses.size},null,2));
