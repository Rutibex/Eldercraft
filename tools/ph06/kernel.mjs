import {loadJolt,JoltScene,box,identity} from '../../src/physics/jolt-scene.mjs';
const J=await loadJolt(), w=new JoltScene(J);
w.add('floor',[box([10,.5,10])],[0,-.5,0],identity,{static:true});
let a=w.add('A',[box([.4,.4,.4])],[0,4,0],identity,{mass:2,velocity:[0,0,0]}),b=w.add('B',[box([.4,.4,.4])],[0,2,0],identity,{mass:2});for(let i=0;i<240;i++)w.step();console.log(w.read(a),w.read(b),w.stats());w.close();
import {buildRag,removeRag} from '../../src/physics/ragdoll.mjs';
const z=new JoltScene(J);z.add('floor',[box([10,.5,10])],[0,-.5,0],identity,{static:true});
const nodes=[{a:[0,0,0],b:[0,.8,0],c:[0,.4,0],q:identity,radius:.15,half:.4,parent:-1,angle:.6},{a:[0,.8,0],b:[0,1.4,0],c:[0,1.1,0],q:identity,radius:.13,half:.3,parent:0,angle:.5}];
let rag=buildRag(z,'test',{nodes},[0,3,0],identity,45,null,[1,0,0]);for(let i=0;i<240;i++)z.step();console.log('rag',rag.rows.map(r=>z.read(r)),z.stats());removeRag(z,rag);z.close();
const t=new JoltScene(J);t.mesh('mesh',[[[-5,0,-5],[-5,0,5],[5,0,5]],[[-5,0,-5],[5,0,5],[5,0,-5]]],[0,0,0]);const d=t.add('ball',[{type:'sphere',radius:.25,half:[.25,.25,.25],offset:[0,0,0],q:identity}],[0,3,0],identity);for(let i=0;i<180;i++)t.step();console.log('mesh',t.read(d));t.close();
