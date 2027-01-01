import {createRequire} from 'node:module';import fs from 'node:fs';const require=createRequire(import.meta.url);const {createCanvas,ImageData}=require('@napi-rs/canvas');
import {roster,profile} from '../../src/engine/arcade-arsenal.mjs';
import {rigidMesh} from '../../src/actors/equipment-mesh.mjs';
import {rasterRGBA} from '../../src/actors/equipment-runtime.mjs';
const names=['Service pistol','Heavy revolver','Compact pistol','Hunting rifle','Sniper rifle','Bullpup rifle','Combat shotgun','Double-barrel shotgun','Submachine gun','Rotary gun','Laser pistol','Laser rifle','Plasma pistol','Heavy plasma gun','Sonic rifle','Arc projector','Particle rifle','Disintegrator rifle'];
const W=1500,H=1255,canvas=createCanvas(W,H),g=canvas.getContext('2d');g.fillStyle='#151814';g.fillRect(0,0,W,H);g.fillStyle='#eddbac';g.font='bold 48px Georgia';g.fillText('THE ARSENAL OF THE RUSTLANDS',48,65);g.fillStyle='#a9a993';g.font='22px Georgia';g.fillText('MAXXIA  •  AR06  /  Native game mesh specimens  •  18 of 83',50,104);g.strokeStyle='#8a7548';g.lineWidth=2;g.beginPath();g.moveTo(48,126);g.lineTo(W-48,126);g.stroke();
for(let i=0;i<names.length;i++){
 const row=roster.find(x=>x.name===names[i]);if(!row)throw Error(names[i]);let v=new Float32Array(rigidMesh({templateId:row.id,metadata:{}}));for(let j=0;j<v.length;j+=8){const [x,y,z]=v.slice(j,j+3);v[j]=y;v[j+1]=z;v[j+2]=-x}
 const ix=i%3,iy=Math.floor(i/3),x=48+ix*478,y=145+iy*176;g.fillStyle='#252a24';g.fillRect(x,y,448,158);g.strokeStyle='#575c49';g.strokeRect(x+.5,y+.5,448,158);
 const p=profile(row.id),img=createCanvas(395,112),ctx=img.getContext('2d');ctx.putImageData(new ImageData(rasterRGBA(v,{width:395,height:112,yaw:.25,pitch:.31,pad:5}),395,112),0,0);g.drawImage(img,x+26,y+9);
 g.fillStyle='#efe0b5';g.font='bold 19px Georgia';g.fillText(row.name,x+20,y+137);g.textAlign='right';g.font='13px monospace';g.fillStyle=p.color;g.fillText(row.opts.form.toUpperCase(),x+429,y+135);g.textAlign='left';
}
g.fillStyle='#a5a598';g.font='17px Georgia';g.fillText('Decorative meshes shown from their actual in-engine triangles; no generated concept art.',49,1237);fs.writeFileSync('../AR06_NATIVE_ARMORY.png',canvas.toBuffer('image/png'));
