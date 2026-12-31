import assert from 'node:assert/strict';
import {WorldItemStream,itemTransform} from '../../src/actors/world-item-stream.mjs';
const mk=(n,color)=>{const v=new Float32Array(n*24);for(let i=0;i<v.length;i+=8){v.set([(i%31)*.01,Math.sin(i)*.2,Math.cos(i)*.1,...color,0,0],i)}return v};
const model=mk(180,[.3,.7,.2]),variant=mk(180,[.6,.2,.2]),unique=mk(1,[.4,.4,.4]);
const s=new WorldItemStream({maxItems:1100,maxTriangles:200000,recordLimit:16*1024*1024});
const owner={};const rows=[];for(let i=0;i<1000;i++){const a=i*.21,b=i*.17,c=i*.31,C=Math.cos,S=Math.sin;const basis=[[C(a)*C(b),S(a)*C(b),-S(b)],[C(a)*S(b)*S(c)-S(a)*C(c),S(a)*S(b)*S(c)+C(a)*C(c),C(b)*S(c)],[C(a)*S(b)*C(c)+S(a)*S(c),S(a)*S(b)*C(c)-C(a)*S(c),C(b)*C(c)]];rows.push({id:'c'+i,visual:i%7?'cabbage':'red',make:()=>i%7?model:variant,p:[1500+i*.4,10+S(i),1200+i*.13],b:basis,forceDynamic:true})}
rows.push({id:'tool',visual:'tool',make:()=>unique,p:[1,2,3],forceDynamic:true});
function feed(){s.begin({owner,loc:'island'});for(const r of rows)assert(s.offer(r));}
feed();const legacy=s.finish();assert.equal(legacy.stats.items,1001);assert.equal(legacy.instanced.length,0);
feed();const fast=s.finish({instance:true});
assert.equal(fast.instanced.length,2);assert.equal(fast.stats.instancedItems,1000);assert.equal(fast.stats.instanceBytes,48000);assert.equal(fast.dynamic.length,unique.length);
let maxError=0;const lookup=new Map(rows.map(r=>[r.p.map(Math.fround).join(','),r]));for(const q of fast.instanced){assert(q.local===model||q.local===variant);for(let j=0;j<q.count;j++){const d=q.data,k=j*12,r=lookup.get([...d.slice(k,k+3)].join(','));assert(r);const expect=new Float32Array(q.local.length),out=new Float32Array(q.local.length);itemTransform(expect,0,q.local,r.p,r.b);itemTransform(out,0,q.local,[...d.slice(k,k+3)],[[...d.slice(k+3,k+6)],[...d.slice(k+6,k+9)],[...d.slice(k+9,k+12)]]);for(let m=0;m<out.length;m++)maxError=Math.max(maxError,Math.abs(out[m]-expect[m]));}}
assert(maxError<.001);assert.equal(fast.stats.triangles,legacy.stats.triangles);assert(fast.stats.transformedVertices<legacy.stats.transformedVertices);
console.log(JSON.stringify({instances:fast.stats.instancedItems,groups:fast.instanced.length,legacyUploadBytes:legacy.dynamic.byteLength,newMovingUploadBytes:fast.dynamic.byteLength+fast.stats.instanceBytes,maxTransformError:maxError,uniqueFallbackTriangles:fast.dynamic.length/24},null,2));
