import assert from 'node:assert/strict';import {GAMES} from '../../src/engine/amusements.mjs';import {arcade} from '../../src/engine/amusement-arcade.mjs';
let next,now=0;const handlers={};globalThis.performance={now:()=>now};globalThis.requestAnimationFrame=f=>(next=f,1);globalThis.cancelAnimationFrame=()=>{next=null};
globalThis.document={hidden:false,addEventListener:(n,f)=>handlers[n]=f,removeEventListener:(n,f)=>{if(handlers[n]===f)delete handlers[n]}};globalThis.window={addEventListener(){},removeEventListener(){}};
const mock=new Proxy({}, {get:(_,n)=>n==='measureText'?()=>({width:1}):()=>{},set:()=>true});
const results=[];for(const g of GAMES.filter(g=>g.type==='arcade')){
 const ev={},canvas={isConnected:true,getContext:()=>mock,focus(){},addEventListener:(n,f)=>ev[n]=f,removeEventListener:(n,f)=>{if(ev[n]===f)delete ev[n]},getBoundingClientRect:()=>({left:0,top:0,width:640,height:360})};let result=null,count=0;now=0;
 const a=arcade(canvas,g,321,.14,(won,score,time)=>{assert(!result);result={id:g.id,won,score,time};count++});const key=(code,down)=>handlers[down?'keydown':'keyup']?.({code,preventDefault(){},stopPropagation(){}});
 for(let i=0;i<5000&&!result;i++){now+=1000/60;const f=next;next=null;assert(f,g.id+' no animation');f(now);const s=a.state;
  if(g.mode==='aim'){const speed=1.7+(g.id==='knife'?1.1:g.id==='archery'?.5:0);ev.pointerdown?.({clientX:320+Math.sin(s.time*speed+s.phase)*230,clientY:180+Math.sin(s.time*speed*.67+s.phase)*85})}
  if(g.mode==='timing'&&Math.abs(60+520*(Math.sin(s.time*(g.id==='joust'?4:3)+s.phase)+1)/2-320)<15)ev.pointerdown?.({clientX:320,clientY:180});
  if(g.mode==='catch'){const q=s.objects.find(q=>!q.bad);if(q)ev.pointermove?.({clientX:q.x,clientY:300})}
  if(['breakout','pinball','pong'].includes(g.mode)){ev.pointermove?.({clientX:s.bx,clientY:300});if(g.mode==='pinball')key('ArrowLeft',true)}
  if(g.mode==='invaders'){const q=s.objects.find(q=>q.alive);if(q)ev.pointermove?.({clientX:q.x+(q.dx??0),clientY:300});key('Space',true)}
  if(g.mode==='rhythm'){for(const q of s.objects)if(Math.abs(q.y-285)<18)ev.pointerdown?.({clientX:q.lane*160+80,clientY:285})}
 }
 assert(result,g.id+' never settled');assert.equal(count,1);a.destroy();results.push(result);
}
console.log(JSON.stringify(results,null,2));
