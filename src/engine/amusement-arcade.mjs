// A self-contained, bounded canvas arcade. Fixed-size logical coordinates
// make keyboard, mouse and touch equally usable. No external assets.
import {random} from './amusement-games.mjs?v=QA01';
const W=640,H=360,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function arcade(canvas,game,seed,edge,complete,slow=false){
 const ctx=canvas.getContext('2d'),r=random(seed),held=new Set(),mode=game.mode;
 const st={score:0,time:0,life:3,ended:false,x:320,y:300,bx:320,by:210,vx:150,vy:-145,spawn:0,objects:[],shot:0,shots:[],last:0,opponent:0,dir:[1,0],nextDir:[1,0],snake:[[5,7],[4,7],[3,7]],food:[12,7],acc:0,tilt:0,tiltVel:0,phase:r()*6.28,miss:0};
 const gain=n=>st.score+=n,flush=()=>{held.clear()},set=(e,down)=>{if(!canvas.isConnected)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','KeyA','KeyD','KeyW','KeyS'].includes(e.code)){e.preventDefault();e.stopPropagation();if(down&&!held.has(e.code)&&mode==='rhythm'){const k=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.code);if(k>=0)strike(k)}down?held.add(e.code):held.delete(e.code)}};
 const kd=e=>set(e,true),ku=e=>set(e,false),focus=()=>canvas.focus({preventScroll:true});
 document.addEventListener('keydown',kd,true);document.addEventListener('keyup',ku,true);window.addEventListener('blur',flush);
 const left=()=>held.has('ArrowLeft')||held.has('KeyA'),right=()=>held.has('ArrowRight')||held.has('KeyD'),up=()=>held.has('ArrowUp')||held.has('KeyW'),down=()=>held.has('ArrowDown')||held.has('KeyS');
 const target=()=>{const speed=1.7+(game.id==='knife'?1.1:game.id==='archery'?.5:0);return [320+Math.sin(st.time*speed+st.phase)*230,180+Math.sin(st.time*speed*.67+st.phase)*85]};
 const zone=()=>{const p=(Math.sin(st.time*(game.id==='joust'?4:3)+st.phase)+1)/2;return 60+520*p};
 const strike=k=>{const q=st.objects.find(q=>q.lane===k&&Math.abs(q.y-285)<35+edge*85);if(q){st.objects.splice(st.objects.indexOf(q),1);gain(1)}};
 function click(e){if(st.ended)return;focus();const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*W,y=(e.clientY-b.top)/b.height*H;
  if(mode==='aim'){if(st.time-st.last<.22)return;st.last=st.time;const [a,c]=target();if(Math.hypot(x-a,y-c)<36+edge*60){gain(1);st.phase+=1.8+r()*2}else st.miss++}
  if(mode==='timing'){if(st.time-st.last<.35)return;st.last=st.time;if(Math.abs(zone()-320)<38+edge*95){gain(1);st.phase+=1.2+r()*2}else st.miss++}
  if(mode==='rhythm')strike(clamp(Math.floor(x/160),0,3));
  if(['catch','breakout','pinball','invaders','pong'].includes(mode))st.x=clamp(x,20,W-20);
 }
 canvas.addEventListener('pointerdown',click);
 canvas.addEventListener('pointermove',e=>{if(['catch','breakout','pinball','invaders','pong'].includes(mode)){const b=canvas.getBoundingClientRect();st.x=clamp((e.clientX-b.left)/b.width*W,20,W-20)}});
 if(mode==='breakout')for(let i=0;i<30;i++)st.objects.push({x:28+(i%10)*60,y:55+Math.floor(i/10)*24,w:53,h:17});
 if(mode==='pinball')for(let i=0;i<7;i++)st.objects.push({x:110+(i%4)*135,y:95+Math.floor(i/4)*76,r:23});
 if(mode==='invaders')for(let i=0;i<24;i++)st.objects.push({x:70+(i%8)*65,y:48+Math.floor(i/8)*34,alive:true});
 const maze=Array.from({length:11},(_,y)=>Array.from({length:19},(_,x)=>x===0||y===0||x===18||y===10||x%4===0&&y!==((x/4)%2===0?2:8)?1:0));
 let cell=[1,1],lastCell=0;const exit=[17,9];
 function resetBall(){st.bx=st.x;st.by=230;st.vx=(r()>.5?1:-1)*(100+r()*85);st.vy=-160}
 function update(dt){
  st.time+=dt;const delta=(right()?1:0)-(left()?1:0),speed=280+edge*140;
  if(['catch','breakout','pinball','invaders','pong'].includes(mode))st.x=clamp(st.x+delta*dt*speed,35,W-35);
  if(mode==='balance'){st.tiltVel+=(Math.sin(st.time*1.1)*1.35+Math.cos(st.time*2.5)*.65+delta*2.3-st.tiltVel*.65)*dt;st.tilt+=st.tiltVel*dt;if(Math.abs(st.tilt)>1.05+edge){st.life--;st.tilt=0;st.tiltVel=0}st.score=Math.floor(st.time)-3*(3-st.life)}
  if(mode==='catch'){st.spawn+=dt;if(st.spawn>.72){st.spawn=0;st.objects.push({x:30+r()*580,y:-12,bad:r()<.15})}for(const q of [...st.objects]){q.y+=dt*(130+st.time*3);if(q.y>300){if(Math.abs(q.x-st.x)<44+edge*55){if(q.bad)st.life--;else gain(1)}st.objects.splice(st.objects.indexOf(q),1)}}}
  if(mode==='breakout'||mode==='pinball'){
   st.bx+=st.vx*dt;st.by+=st.vy*dt;
   if(st.bx<10||st.bx>W-10){st.bx=clamp(st.bx,10,W-10);st.vx*=-1}
   if(st.by<30){st.by=30;st.vy=Math.abs(st.vy)}
   if(mode==='pinball')st.vy+=dt*75;
   const paddle=mode==='pinball'?true:Math.abs(st.bx-st.x)<51+edge*45;
   if(st.by>=303&&st.by<325&&st.vy>0&&paddle&&(mode!=='pinball'||((left()||right())&&Math.abs(st.bx-(left()?st.x-25:st.x+25))<60+edge*45))){st.by=302;st.vy=-Math.min(320,Math.abs(st.vy)*1.05+10);st.vx+=(st.bx-st.x)*2}
   for(const q of [...st.objects]){if(mode==='breakout'?Math.abs(st.bx-q.x-q.w/2)<q.w/2+6&&Math.abs(st.by-q.y-q.h/2)<q.h/2+6:Math.hypot(st.bx-q.x,st.by-q.y)<q.r+8){if(mode==='breakout'){st.objects.splice(st.objects.indexOf(q),1);st.vy*=-1;gain(1)}else if(st.time-(q.hit??-1)>.25){q.hit=st.time;const a=Math.atan2(st.by-q.y,st.bx-q.x);st.vx=Math.cos(a)*255;st.vy=Math.sin(a)*255;gain(1)}break}}
   if(st.by>H+10){st.life--;resetBall()}
  }
  if(mode==='pong'){st.bx+=st.vx*dt;st.by+=st.vy*dt;st.opX=clamp((st.opX??320)+clamp(st.bx-(st.opX??320),-130*dt,130*dt),40,600);
   if(st.bx<8||st.bx>W-8){st.bx=clamp(st.bx,8,W-8);st.vx*=-1}
   if(st.by<42&&st.by>17&&st.vy<0&&Math.abs(st.bx-st.opX)<45){st.vy=Math.abs(st.vy)*1.06;st.by=42}
   if(st.by>302&&st.by<325&&st.vy>0&&Math.abs(st.bx-st.x)<48+edge*55){st.vy=-Math.abs(st.vy)*1.08;st.vx+=(st.bx-st.x)*2;st.by=301}
   if(st.by<0){gain(1);resetBall()}if(st.by>H){st.opponent++;resetBall();if(st.opponent>=5)st.life=0}
  }
  if(mode==='snake'){if(left()&&st.dir[0]!==1)st.nextDir=[-1,0];else if(right()&&st.dir[0]!==-1)st.nextDir=[1,0];else if(up()&&st.dir[1]!==1)st.nextDir=[0,-1];else if(down()&&st.dir[1]!==-1)st.nextDir=[0,1];st.acc+=dt;if(st.acc>.18+edge*.15){st.acc=0;st.dir=st.nextDir;const a=st.snake[0],b=[a[0]+st.dir[0],a[1]+st.dir[1]],eats=b.join()===st.food.join();if(b[0]<0||b[0]>=24||b[1]<0||b[1]>=12||st.snake.slice(0,eats?undefined:-1).some(q=>q.join()===b.join()))st.life=0;else{st.snake.unshift(b);if(eats){gain(1);do st.food=[Math.floor(r()*24),Math.floor(r()*12)];while(st.snake.some(q=>q.join()===st.food.join()))}else st.snake.pop()}}}
  if(mode==='invaders'){st.shot-=dt;if((held.has('Space')||held.has('ArrowUp'))&&st.shot<=0){st.shot=.23-edge*.25;st.shots.push({x:st.x,y:300})};const a=Math.sin(st.time*.8)*40;for(const q of st.objects){q.dx=a;q.dy=st.time*3;if(q.y+q.dy>285&&q.alive)st.life=0}for(const shot of [...st.shots]){shot.y-=dt*360;const hit=st.objects.find(q=>q.alive&&Math.abs(q.x+q.dx-shot.x)<21&&Math.abs(q.y+q.dy-shot.y)<15);if(hit){hit.alive=false;gain(1)}if(hit||shot.y<25)st.shots.splice(st.shots.indexOf(shot),1)}}
  if(mode==='maze'){lastCell+=dt;if(lastCell>.105){lastCell=0;const b=[cell[0]+delta,cell[1]+(down()?1:0)-(up()?1:0)];if(maze[b[1]]?.[b[0]]===0)cell=b;if(cell.join()===exit.join())gain(1)}}
  if(mode==='rhythm'){st.spawn+=dt;if(st.spawn>.62){st.spawn=0;st.objects.push({lane:Math.floor(r()*4),y:20})}for(const q of [...st.objects]){q.y+=dt*190;if(q.y>340){st.objects.splice(st.objects.indexOf(q),1);st.miss++}}}
  if(st.life<=0||st.score>=game.target||st.time>=game.seconds)end(st.score>=game.target)
 }
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)},circ=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()},label=(x,y,t,size=16,c='#ffe3a0')=>{ctx.fillStyle=c;ctx.font='bold '+size+'px Georgia';ctx.fillText(t,x,y)};
 function paint(){
  rect(0,0,W,H,'#101c24');for(let y=40;y<H;y+=30)rect(0,y,W,1,'#263c45');
  rect(0,0,W,30,'#332c1c');label(12,21,game.name+'   '+Math.max(0,st.score)+' / '+game.target,17);label(455,21,Math.max(0,game.seconds-st.time).toFixed(1)+'s • '+Math.max(0,st.life)+' lives',15);
  if(mode==='aim'){const [x,y]=target();
   if(game.id==='gallery'){rect(0,270,W,60,'#294e69');for(let i=0;i<12;i++)rect(i*58,284+(i%2)*12,32,2,'#5085a0');circ(x-8,y+4,25,'#d4bc79');circ(x+13,y-17,17,'#7eac88');rect(x+23,y-17,15,7,'#e2a256');circ(x+18,y-23,3,'#1b2225');circ(x-14,y+4,11,'#b29e63')}
   else if(game.id==='ring'){rect(x-12,y+5,24,26,'#875b37');circ(x,y+5,12,'#e0be80');circ(x,y,34+edge*60,'#c79857');circ(x,y,24+edge*45,'#17262b');rect(x-5,y-18,10,38,'#d1ae70');circ(x,y-18,5,'#f6dfa9')}
   else if(game.id==='knife'){circ(x,y,42,'#725139');circ(x,y,34,'#aa8052');for(let i=0;i<8;i++){const a=st.time*1.7+i*Math.PI/4;ctx.strokeStyle=i%2?'#c0484a':'#f0d598';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,y,30,a,a+.48);ctx.stroke()}circ(x,y,12,'#ffe1a1')}
   else {circ(x,y,36+edge*60,'#b96755');circ(x,y,28,'#ecd394');circ(x,y,18,'#294c64');circ(x,y,8,'#f9cd57')}
   label(18,340,(game.id==='gallery'?'Click the ducks':game.id==='ring'?'Toss rings onto the peg':game.id==='knife'?'Throw at the wheel':'Click the bullseye')+'. Misses '+st.miss)}
  if(mode==='timing'){rect(0,102,W,165,game.id==='fish'?'#224b63':'#503e32');rect(60,160,520,42,'#384b55');rect(282-edge*95,160,76+edge*190,42,'#bda158');if(game.id==='fish'){circ(zone(),181,13,'#d9e1d6');rect(zone()-4,156,8,25,'#cf755c');rect(zone()-12,188,24,2,'#8ec4d4')}else{rect(zone()-6,151,12,60,'#e4e7dd');rect(zone()-25,182,50,4,'#b9a16e')}label(18,340,'Click when the '+(game.id==='fish'?'float':'lance')+' enters gold.')}
  if(mode==='balance'){rect(70,287,500,7,'#e4c08b');ctx.save();ctx.translate(320,285);ctx.rotate(st.tilt);rect(-10,-95,20,60,'#e2ab63');circ(0,-107,13,'#ceaa89');rect(-70,-70,140,6,'#b4ddda');rect(-10,-35,7,35,'#9f553f');rect(4,-35,7,35,'#9f553f');ctx.restore();label(18,340,'Hold left/right; keep upright.')}
  if(mode==='catch'){for(const q of st.objects){circ(q.x,q.y,13,q.bad?'#a5424b':game.id==='dive'?'#f1e1c2':'#6d9a45');circ(q.x-4,q.y-4,5,q.bad?'#d47b72':'#a6c47d')}rect(st.x-44,306,88,11,'#ae8b54');rect(st.x-36,317,72,15,'#88623b');label(18,350,'Move basket with arrows or mouse.')}
  if(mode==='breakout'||mode==='pinball'||mode==='pong'){for(const q of st.objects)mode==='breakout'?rect(q.x,q.y,q.w,q.h,['#cf8557','#78a5af','#9273ad'][Math.floor(q.y/24)%3]):circ(q.x,q.y,q.r,st.time-(q.hit??-10)<.25?'#ffd46f':'#468da0');circ(st.bx,st.by,8,'#ebf0c4');rect(st.x-50,307,100,9,'#ddac65');if(mode==='pinball'){rect(st.x-55,301,49,8,left()?'#fff0a0':'#bf6352');rect(st.x+6,301,49,8,right()?'#fff0a0':'#bf6352')}if(mode==='pong'){rect((st.opX??320)-45,32,90,9,'#d97e78');label(14,50,'Rival '+st.opponent)}}
  if(mode==='snake'){for(const [i,q] of st.snake.entries())rect(32+q[0]*24,40+q[1]*24,22,22,i?'#6fa05b':'#b9d992');circ(44+st.food[0]*24,52+st.food[1]*24,9,'#ffbd59')}
  if(mode==='invaders'){for(const q of st.objects)if(q.alive){rect(q.x+q.dx-17,q.y+q.dy-9,34,14,'#aa77cb');rect(q.x+q.dx-10,q.y+q.dy-15,20,7,'#e3aeed')}for(const p of st.shots)rect(p.x-2,p.y,4,12,'#ffde8e');rect(st.x-18,309,36,9,'#7fd7cb');rect(st.x-6,296,12,13,'#7fd7cb')}
  if(mode==='maze'){for(let y=0;y<11;y++)for(let x=0;x<19;x++)rect(35+x*30,32+y*29,29,28,maze[y][x]?'#585548':'#203940');rect(35+exit[0]*30,32+exit[1]*29,29,28,'#b9a256');circ(50+cell[0]*30,46+cell[1]*29,10,'#ffe6b3')}
  if(mode==='rhythm'){for(let i=0;i<4;i++){rect(i*160+5,36,150,300,'#253b46');label(i*160+65,321,['←','↑','↓','→'][i],27);rect(i*160+8,280,144,6,'#e1b566')}for(const q of st.objects)circ(q.lane*160+80,q.y,19,'#88bac5')}
 }
 let raf=0,last=performance.now();
 function destroy(){cancelAnimationFrame(raf);document.removeEventListener('keydown',kd,true);document.removeEventListener('keyup',ku,true);window.removeEventListener('blur',flush);canvas.removeEventListener('pointerdown',click)}
 function end(won){if(st.ended)return;st.ended=true;destroy();complete(won,Math.max(0,st.score),st.time)}
 function loop(now){if(!canvas.isConnected){destroy();return}if(st.ended)return;const dt=Math.min(.045,(now-last)/1000)*(slow?.8:1);last=now;if(!document.hidden){update(dt);paint()}if(!st.ended)raf=requestAnimationFrame(loop)}
 focus();raf=requestAnimationFrame(loop);return {destroy,state:st,end}
}
