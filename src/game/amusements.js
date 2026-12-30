// GA07 native amusement runtime. All money is ordinary local-save gold.
// Stakes are committed before play; closing or reloading forfeits an unfinished
// game. Only completion can settle, and each round has one owner and serial.
const GA=(()=>{
 const K=MaxxiaAmusements,G=MaxxiaAmusementGames,allowed=new Set(K.GAMES.map(g=>g.id));
 let round=null,arc=null,race=null,ctx=null,filter='all',devGround=null,devOwner=null;
 const safe=n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000;
 const state=(w=s)=>w.ga??={version:1,serial:0,wins:0,played:0,earned:0,tickets:0,records:{},fateDay:-1,champions:{},bans:{}};
 function validate(w){if(w.ga===undefined)return true;const a=w.ga;if(!a||a.version!==1||!['serial','wins','played','earned','tickets'].every(k=>safe(a[k]))||a.wins>a.played||a.played>a.serial||!Number.isSafeInteger(a.fateDay)||a.fateDay< -1||a.fateDay>1e9||!a.records||!a.champions||!a.bans||Object.keys(a.records).some(k=>!allowed.has(k))||Object.entries(a.champions).some(([k,n])=>!K.BY_FACTION[k]||!safe(n))||Object.entries(a.bans).some(([k,n])=>!K.BY_FACTION[k]||!Number.isFinite(n)||n<0))throw Error('Invalid amusements ledger');for(const r of Object.values(a.records))if(!r||!['played','wins','best','net'].every(k=>Number.isSafeInteger(r[k])&&Math.abs(r[k])<=1e9)||r.played<0||r.wins<0||r.wins>r.played||r.best<0)throw Error('Invalid game record');return true}
 const club=a=>K.FACTIONS.find(f=>f.name===(a?.faction??a?.b?.faction));
 const now=()=>globalThis.MaxxiaSolarClock?.time(s)??s.hours;
 const perk=k=>LVPerks.r('ga.'+k)>0;
 const ability=()=>Math.min(.28,.005+LVTree.effective(s,'Gambling')*.0018+Math.max(0,Traits.get('Luck')-30)*.0008+LVPerks.cap('ga.edge',.2));
 const permitted=c=>!!s&&c?.owner===s&&(c.dev?dpDev():c.live?.())&&(c.dev||c.home||(state().bans[c.f.id]??0)<=now());
 const actualSite=a=>{const c=globalThis.iw07Network?.census,p=c?.people[a.id?.replace(/^iw:/,'')],id=p?.work?.replace(/^content:/,'');return globalThis.iw07Network?.pois?.sites?.find(q=>q.id===id)??null};
 const record=g=>state().records[g.id]??{played:0,wins:0,best:0,net:0};
 const winRatio=(g,won)=>won?(g.type==='race'?3:2):0;
 function money(n){const st=MI.clone(s.inventoryState);if(!Number.isSafeInteger(n)||st.gold+n<0||!Number.isSafeInteger(st.gold+n))return false;st.gold+=n;st.revision++;MI.validate(CAT,st);s.inventoryState=st;spatialInvalidateInventory();updateHUD();return true}
 function closeActive(){arc?.destroy();arc=null;if(round&&!round.done){round.done=true;round=null}}
 function settle(q,ratio,score=0,msg=''){
  if(!q||q.done||q.owner!==s)return false;q.done=true;arc?.destroy();arc=null;const g=q.g,win=ratio>1;let reward=Math.floor(q.stake*ratio),ticket=0;
  if(!q.dev){const a=state(),r=a.records[g.id]??={played:0,wins:0,best:0,net:0};a.played++;r.played++;if(win){a.wins++;r.wins++;ticket=q.context.home?0:q.tourney?5:1;a.tickets+=ticket;a.earned+=Math.max(0,reward-q.stake);if(!q.context.home){GF.adjust(q.club, q.tourney?5:1,'Competition victory');GQ.event('interact',{id:'ga.win.'+q.club});if(q.tourney)GQ.event('interact',{id:'ga.champion.'+q.club})}if(q.tourney)a.champions[q.club]=(a.champions[q.club]??0)+1}
   const day=Math.floor(now()/24);if(ratio===0&&perk('fate')&&a.fateDay!==day){a.fateDay=day;reward=q.stake;msg+=' · Fortune Smiles recovers the stake.'}
   r.net+=reward-q.stake;r.best=Math.max(r.best,Math.round(score));money(reward);LV.used('Gambling',q.context.home?1:g.type==='race'?8:g.type==='arcade'?5:3);checkpoint()
  }
  q.result={win,ratio,reward,ticket,msg,score};cue(win?'reveal':'confirm');return true
 }
 function newRound(g,stake,tourney=false,practice=false){
  if(!permitted(ctx)||race||!allowed.has(g.id)||(!ctx.dev&&!ctx.home&&!ctx.games&&g.club!==ctx.f.id)||ctx.games&&!ctx.games.includes(g.id))return null;
  if(!ctx.dev&&!ctx.home&&tourney&&!(GF.member(g.club)&&(s.skills.Gambling>=45||perk('tourney'))))return null;
  if(!ctx.dev&&!ctx.home&&!([5,25,100,250].includes(stake))||(ctx.dev||ctx.home)&&stake!==0)return null;
  if(stake===100&&!ctx.dev&&!ctx.home&&s.skills.Gambling<25)return null;
  if(stake>100&&(!tourney||(!ctx.dev&&s.skills.Gambling<45&&!perk('tourney'))))return null;
  if(!money(-stake))return null;closeActive();const a=state(),serial=ctx.dev?Math.floor(Math.random()*2**31):++a.serial;
  const seed=((s.inventoryState.seed??1)^Math.imul(serial,0x9e3779b9)^Math.floor(now()*997))>>>0;
  const q={g,serial,owner:s,stake,dev:ctx.dev,tourney,club:g.club,context:ctx,seed,edge:ctx.dev?Math.max(.12,ability()):ability(),done:false};round=q;if(!q.dev)checkpoint();return q
 }
 const pc=c=>'<span class="ga-card '+(/[♥♦]/.test(G.card(c))?'red':'')+'">'+esc(G.card(c))+'</span>';
 const cards=a=>(a??[]).map(pc).join('');
 const concealed=a=>(a??[]).map(()=>'<span class="ga-card back">✦</span>').join('');
 const b=(label,fn,disabled=false)=>button(esc(label),fn,disabled);
 const hues=['#d97567','#86bf8c','#8bb4db','#e2c160','#b38ad0'];
 const gem=n=>'<span class="ga-gem" style="background:'+hues[n]+'"></span>';
 const symbols=['♛','♠','♦','✦','♣','♥'];
 const tiles=['♛','♜','✦','⚑','◆','☼'];
 const board=(a,cols,fn,extra)=>'<div class="ga-board" style="grid-template-columns:repeat('+cols+',1fr)">'+a.map((n,i)=>b(n===1?'●':n===2?'○':'·',()=>fn(i),extra?extra(i,n):!!n)).join('')+'</div>';
 function resultHTML(q){const r=q.result;if(!r)return '';return '<div class="ga-result"><h3>'+esc(r.win?'Victory!':r.ratio===1?'Draw / stake returned':'Round over')+'</h3><p>'+esc(r.msg)+'</p><b>'+(!q.dev?(r.reward+' gold returned · '+r.ticket+' prize tickets · Gambling practice earned'):'Developer practice · no gold or progression')+'</b></div>'+b('Play again',()=>{ctx=q.context;choose(q.g)})+b('All games',()=>menu(q.context))}
 function table(q){
  if(q!==round||!q.owner||q.owner!==s)return;
  const g=q.table,id=q.g.id,run=(a,v)=>{if(q.done||q!==round||!permitted(q.context)||!g.act(a,v))return;if(g.done)settle(q,g.ratio,g.ratio>1?1:0,g.text);table(q)};
  const rival=q.rival,show=g.done||g.peek,btn=(label,a,v,dis=false)=>b(label,()=>run(a,v),dis||q.done);
  const layout=()=>{
   let html='<p class="ga-rule">'+esc(q.g.rule)+'</p><p>Opponent: <b>'+esc(rival.name)+'</b> · Gambling '+rival.skill+' · Stake '+q.stake+' gold</p>'+(!q.done?'<p>Gold '+s.gold+' · Skill '+s.skills.Gambling+' · Edge '+Math.round(q.edge*100)+'%</p>':'');
   if(['blackjack','poker','baccarat','highlow','war'].includes(id)){
    if(g.npc)html+='<div class="ga-felt"><small>Rival</small><div>'+((g.done||id==='war'||id==='baccarat')?cards(g.npc):g.peek?pc(g.npc[0])+concealed(g.npc.slice(1)):id==='blackjack'?pc(g.npc[0])+concealed(g.npc.slice(1)):concealed(g.npc))+'</div></div>';
    if(g.player)html+='<div class="ga-felt"><small>Your cards</small><div>'+cards(g.player)+'</div>'+(id==='poker'?g.player.map((c,i)=>btn((g.hold[i]?'Held ':'Hold ')+G.card(c),'hold',i)).join(''):id==='war'?g.player.map((c,i)=>btn('Play '+G.card(c),'card',i)).join(''):'')+'</div>';
    if(id==='blackjack')html+=btn('Hit','hit')+btn('Stand','stand');
    if(id==='poker')html+=btn('Draw and reveal','draw')+'<p class="muted">Hold any cards you want to keep.</p>';
    if(id==='baccarat')html+=btn('Player','player')+btn('Banker','banker')+btn('Tie','tie');
    if(id==='highlow')html+=btn('Higher','higher')+btn('Lower','lower');
    if(!q.done&&!g.used&&(perk('peek')||q.dev||s.skills.Gambling>=75)&&g.npc&&['poker','blackjack'].includes(id))html+=b('Marked cards · reveal one',()=>{if(!permitted(q.context))return;if(!q.dev&&Math.random()<Math.max(.03,.24-s.skills.Gambling*.002)){const a=state();a.bans[q.club]=now()+12;GF.adjust(q.club,-5,'Caught cheating at the tables');settle(q,0,0,'Caught by the dealer. Barred for twelve in-world hours.');table(q)}else run('peek')});
   }
   if(id==='roulette')html+='<div class="ga-wheel">'+(g.number===undefined?'♛':g.number)+'</div>'+['red','black','odd','even','zero'].map(k=>btn(k,k)).join('');
   if(id==='dice')html+='<div class="ga-dice">'+(g.roll??[1,1]).map(n=>'<span>'+('⚀⚁⚂⚃⚄⚅'[n-1])+'</span>').join('')+'</div>'+btn('Roll dice','roll')+(!q.done&&g.point&&perk('reroll')&&!q.rerolled?b('Lucky Cast · invoke fortune',()=>{q.rerolled=true;g.edge=Math.min(.55,g.edge+.25);run('roll')}):'');
   if(id==='slots')html+='<div class="ga-reels">'+(g.reels??[0,1,2]).map(n=>'<span>'+symbols[n]+'</span>').join('')+'</div>'+btn('Spin reels','spin');
   if(id==='liar')html+='<div class="ga-felt"><b>Your dice: '+g.player.join(' · ')+'</b><p>Rival bid: '+g.bid.join(' × ')+'</p>'+(show?'Rival dice: '+g.npc.join(' · '):'Rival dice hidden')+'</div><label>Count <input type="number" id="gaCount" min="1" max="10" value="'+Math.min(10,g.bid[0]+1)+'"></label> <label>Face <select id="gaFace">'+[1,2,3,4,5,6].map(n=>'<option>'+n+'</option>').join('')+'</select></label>'+b('Raise bid',()=>run('bid',[+$('gaCount').value,+$('gaFace').value]),q.done)+btn('Call bluff','call',null,!g.bid[0]);
   if(id==='keno')html+='<div class="ga-board" style="grid-template-columns:repeat(6,1fr)">'+Array.from({length:12},(_,i)=>btn((g.picks.includes(i+1)?'✓ ':'')+(i+1),'pick',i+1)).join('')+'</div>'+btn('Draw balls','draw',null,g.picks.length!==4)+(g.balls?'<p>Draw: '+g.balls.join(' · ')+'</p>':'');
   if(id==='nim')html+=g.heaps.map((n,i)=>'<div class="ga-felt"><b>Heap '+(i+1)+' · '+n+' tokens</b><p>'+('◆ '.repeat(n))+'</p>'+Array.from({length:n},(_,j)=>btn('Take '+(j+1),'take',[i,j+1])).join('')+'</div>').join('');
   if(['chess','hexmaster','draughts'].includes(id))html+='<div class="ga-chess">'+g.pieces.map((n,i)=>button('<span style="color:'+(n?.[0]==='w'?'#f4ecd2':'#292524')+'">'+(n?(id==='draughts'?n[1]==='k'?'♛':'●':G.boardSymbols[n]):'&nbsp;')+'</span>',()=>run('square',i),q.done)).join('')+'</div><p>Click a piece, then a destination. '+(g.selected!==null?'Selected '+(g.selected%8+1)+', '+(Math.floor(g.selected/8)+1)+' · '+g.legal.length+' legal moves.':'Your move.')+'</p>';
   if(['chess','hexmaster','draughts'].includes(id)&&g.selected!==null)queueMicrotask(()=>{const cells=panel.querySelectorAll('.ga-chess button');cells[g.selected]?.classList.add('ga-selected');for(const i of g.legal)cells[i]?.classList.add('ga-legal')});
   if(id==='backgammon')html+='<p>Die '+g.die+' · Home '+g.off[0]+'/8 · Rival '+g.off[1]+'/8 · Bar '+g.bar.join(' / ')+'</p><div class="ga-board" style="grid-template-columns:repeat(12,1fr)">'+g.points.map((n,i)=>btn((i+1)+': '+(n>0?'●'+n:n<0?'○'+(-n):'·'),'point',i,!g.legal().includes(i))).join('')+'</div>'+btn('Re-enter from bar','point',-1,!g.legal().includes(-1))+btn('Pass','pass',null,g.legal().length>0);
   if(id==='mahjong')html+='<div class="ga-board" style="grid-template-columns:repeat(6,1fr)">'+g.tiles.map((n,i)=>btn(n===null?'·':(g.selected===i?'✓ ':'')+tiles[n],'tile',i,!g.free(i))).join('')+'</div>';
   if(id==='ttt')html+=board(g.board,3,i=>run('place',i),(i,n)=>q.done||n);
   if(id==='connect')html+='<div class="ga-board" style="grid-template-columns:repeat(7,1fr)">'+Array.from({length:7},(_,i)=>btn('▼','place',i,!!g.board[i])).join('')+g.board.map(n=>'<span class="ga-cell">'+(n===1?'●':n===2?'○':'·')+'</span>').join('')+'</div>';
   if(id==='reversi')html+=board(g.board,6,i=>run('place',i),(i,n)=>q.done||n);
   if(id==='memory')html+='<div class="ga-board" style="grid-template-columns:repeat(4,1fr)">'+g.tiles.map((n,i)=>btn(g.matched.includes(i)||g.open.includes(i)?tiles[n]:'?', 'tile',i,g.matched.includes(i))).join('')+'</div><p>'+g.attempts+' of 10 attempts · '+g.matched.length/2+' pairs</p>';
   if(id==='code')html+=g.history.map(([seq,a,b])=>'<div>'+seq.map(gem).join('')+' · '+a+' exact, '+b+' correct colour</div>').join('')+'<div class="ga-felt">'+g.guess.map(gem).join('')+'</div>'+hues.map((c,i)=>button(gem(i),()=>run('color',i),q.done)).join('')+btn('Erase','erase')+btn('Submit','submit',null,g.guess.length!==4);
   if(g.text&&!q.done)html+='<p class="ga-message">'+esc(g.text)+'</p>';
   return html+(q.done?resultHTML(q):b('Forfeit round',()=>{closeActive();menu(q.context)}))
  };
  windowUI('gaTable',q.g.name,layout)
 }
 function startArcade(q){windowUI('gaArcade',q.g.name,()=>'<p class="ga-rule">'+esc(q.g.rule)+'</p><canvas id="gaCanvas" width="640" height="360" tabindex="0" aria-label="'+esc(q.g.name)+' arcade playfield"></canvas><p>'+b('Forfeit game',()=>{closeActive();menu(q.context)})+'</p>');arc=MaxxiaArcade($('gaCanvas'),q.g,q.seed,q.edge,(won,score,time)=>{if(q!==round||q.done||q.owner!==s||!permitted(q.context))return;settle(q,winRatio(q.g,won),score,'Score '+score+' · '+time.toFixed(1)+' seconds');windowUI('gaArcade',q.g.name,()=>resultHTML(q))},perk('slow')||q.dev)}
 const styleFor=g=>g.vehicle==='water'?'water':g.vehicle==='air'?'air':'land';
 function course(site,g){
  const [x,y,z]=site.origin,[w,,d]=site.design.size,a=5,b=w-6,front=13,back=d-6;
  const h=g.vehicle==='air'?y+10:g.vehicle==='water'?y+.2:y+1.3;
  return [[x+a+.5,h,z+front+.5],[x+b+.5,h+(g.vehicle==='air'?3:0),z+front+.5],[x+b+.5,h+(g.vehicle==='air'?5:0),z+back+.5],[x+a+.5,h+(g.vehicle==='air'?3:0),z+back+.5],[x+a+.5,h,z+front+.5]]
 }
 function vehicleKind(){const uid=Capsule.mounted(),d=uid&&Capsule.profile(s.inventoryState.instances[uid]);return d?{type:d.group==='water'?'water':d.flight?'air':'land',uid}:AH.mounted()?{type:'animal',uid:'animal'}:{type:'foot',uid:'foot'}}
 function registerRace(q,site){
  if(!site||!q.dev&&site.category!=='guild-'+q.g.club){settle(q,1,0,'No usable competition ground.');return false}
  race={q,site,points:course(site,q.g),index:0,lap:0,elapsed:0,wait:0,started:false,last:null,uid:null};round=null;play();note('Find the first golden gate. '+q.g.rule+' Mount the required vehicle first.');return true
 }
 function raceEnd(won,msg){const r=race;if(!r)return;race=null;if(r.q.owner!==s)return;settle(r.q,winRatio(r.q.g,won),won?Math.max(1,Math.floor(1000-r.elapsed*10)):0,msg);note((won?'Race complete! ':'Race ended. ')+msg+(r.q.dev?'':' · '+r.q.result.reward+' gold'));if(won)cue('reveal')}
 const distance=(a,b,g)=>g.vehicle==='air'?Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]):Math.hypot(a[0]-b[0],a[2]-b[2]);
 function tick(dt){if(round&&!round.done&&round.owner!==s)closeActive();const r=race;if(!r)return;if(r.q.owner!==s){race=null;return}if(s.loc!=='island'||s.hp<=0){raceEnd(false,'Abandoned course.');return}const g=r.q.g,p=MaxxiaEngine.position().feet,k=vehicleKind();
  if(!r.started){r.wait+=dt;if(r.wait>180){raceEnd(false,'Did not reach starting gate.');return}if(k.type!==g.vehicle||distance(p,r.points[0],g)>3.6)return;r.started=true;r.uid=k.uid;r.index=1;r.last=p.slice();note('GO! '+g.laps+' laps.');return}
  if(k.type!==g.vehicle||k.uid!==r.uid){raceEnd(false,'You left your competition vehicle.');return}
  if(r.last&&Math.hypot(...p.map((n,i)=>n-r.last[i]))>Math.max(12,dt*60+4)){raceEnd(false,'Course abandoned by teleport.');return}
  r.last=p.slice();r.elapsed+=dt;if(r.elapsed>g.limit*(r.q.tourney?.80:1)*(1+r.q.edge*.4)){raceEnd(false,'Time expired.');return}
  if(distance(p,r.points[r.index],g)<=3.8){r.index++;if(r.index>=r.points.length){r.lap++;if(r.lap>=g.laps){raceEnd(true,r.elapsed.toFixed(2)+' seconds · '+g.laps+' laps · '+(r.elapsed<g.limit*.55?'Gold':r.elapsed<g.limit*.78?'Silver':'Bronze')+' medal');return}r.index=1;cue('confirm');note('Lap '+r.lap+' of '+g.laps)}else cue('confirm')}
 }
 function paint(c,w,h){const r=race;if(!r||r.q.owner!==s)return;const p=MaxxiaEngine.position().feet,goal=r.points[r.index],o=voxelOrigin(s.loc),cam=presentationCamera(),a=goal.map((v,i)=>v-o[i]);const dx=a[0]-cam.x,dy=a[1]-cam.y,dz=a[2]-cam.z,forward=dx*Math.cos(cam.a)+dz*Math.sin(cam.a),depth=forward*Math.cos(cam.pitch)+dy*Math.sin(cam.pitch);c.save();const bw=Math.min(w*.85,330);c.font='bold 11px Georgia';c.textAlign='center';c.fillStyle='#101916dd';c.fillRect(w/2-bw/2,32,bw,38);c.strokeStyle='#bd9252';c.lineWidth=.5;c.strokeRect(w/2-bw/2,32,bw,38);c.fillStyle='#ffdc92';c.fillText(r.q.g.name+'   •   '+(r.started?'Lap '+(r.lap+1)+'/'+r.q.g.laps+'   '+r.elapsed.toFixed(1)+' / '+(r.q.g.limit*(r.q.tourney?.80:1)*(1+r.q.edge*.4)).toFixed(0)+'s':'Approach start on correct mount'),w/2,45);c.fillText('Gate '+(r.index+1)+'/'+r.points.length+' · '+Math.round(distance(p,goal,r.q.g))+' m · '+r.q.g.vehicle,w/2,60);
  if(depth>.1){const k=h*.8660254/depth,x=w/2+(dz*Math.cos(cam.a)-dx*Math.sin(cam.a))*k,y=h/2-(dy*Math.cos(cam.pitch)-forward*Math.sin(cam.pitch))*k,rad=Math.max(12,Math.min(100,2.2*k));c.strokeStyle='#ffdd71';c.lineWidth=3;c.beginPath();c.ellipse(x,y,rad,rad*.7,0,0,Math.PI*2);c.stroke();c.fillStyle='#ffdd71';c.fillText('◆',x,y+5)}const bear=Math.atan2(goal[2]-p[2],goal[0]-p[0])-MaxxiaEngine.position().yaw,xx=w/2+Math.sin(bear)*Math.min(145,w*.25);c.fillText(Math.cos(bear)<0?'▼':'▲',xx,81);
  // Compact plan: actual ordered gates, next gate in gold, player in ivory.
  const m=70,mx=w-m-12,my=38,[sx,,sz]=r.site.origin,[sw,,sd]=r.site.design.size;
  const plot=q=>[mx+5+(q[0]-sx)/sw*(m-10),my+5+(q[2]-sz)/sd*(m-10)];
  c.fillStyle='#101916db';c.fillRect(mx,my,m,m);c.strokeStyle='#b18e51';c.strokeRect(mx,my,m,m);c.strokeStyle='#b0a27c';c.lineWidth=1;c.beginPath();r.points.forEach((q,i)=>{const v=plot(q);i?c.lineTo(...v):c.moveTo(...v)});c.stroke();
  for(const [i,q] of r.points.entries()){const v=plot(q);c.fillStyle=i===r.index?'#ffdc77':'#6e987e';c.fillRect(v[0]-2,v[1]-2,4,4)}const v=plot(p);c.fillStyle='#f1ead9';c.fillRect(Math.max(mx+1,Math.min(mx+m-4,v[0]))-1,Math.max(my+1,Math.min(my+m-4,v[1]))-1,3,3);c.restore()
 }
 function createDevGround(kind){
  const E=MaxxiaEngine,here=E.position().feet,world=E.imperialSeed()??0,k=kind==='water'?'water':'land';
  if(devOwner!==s){devGround={};devOwner=s}if(devGround[k])return devGround[k];
  const x=Math.floor(here[0])+75,z=Math.floor(here[2])+(k==='water'?130:75),y=Math.min(95,Math.floor(here[1])+5),w=45,d=45,rows=new Map(),put=(a,b,c,id)=>rows.set([a,b,c].join(','),[a,b,c,id]);
  for(let u=0;u<w;u++)for(let v=0;v<d;v++){
   const wet=k==='water'&&u>=3&&u<w-3&&v>=10&&v<d-3;
   put(x+u,y-2,z+v,11);put(x+u,y-1,z+v,wet?6800:15);put(x+u,y,z+v,wet?6800:15);
   for(let h=1;h<=4;h++)if(E.mxRead([x+u,y+h,z+v]))put(x+u,y+h,z+v,0);
   if(!wet&&(u===5||u===w-6||v===13||v===d-6)&&((u+v)%3===0))put(x+u,y,z+v,16)
  }
  if(!E.mxWrite([...rows.values()]))return null;
  const site={id:'ga.dev.'+k,category:'dev',origin:[x,y,z],design:{size:[w,12,d]},world};devGround[k]=site;checkpoint();return site
 }
 function devRace(q){round=null;if(Capsule.mounted())Capsule.dismount();const g=q.g,k=styleFor(g),site=createDevGround(k);if(!site)return note('Could not create race workshop.'),false;const [x,y,z]=site.origin;MaxxiaEngine.relocate([x+5.5,y+1,z+5.5],Math.PI/2,0);syncVoxelPlayer();play();if(['land','water','air'].includes(g.vehicle)){const d=MaxxiaCapsuleKernel.BY_KEY[g.vehicle==='water'?'speedboat':g.vehicle==='air'?'gyrocopter':'motorcycle'];const uid=Capsule.issue(d,true);if(uid){const at=[x+5,y+1,z+(g.vehicle==='water'?14:9)];if(Capsule.deploy(uid,{origin:at,yaw:-90})){MaxxiaEngine.relocate([x+5.5,y+1,z+(g.vehicle==='water'?11:7)],Math.PI/2,0);syncVoxelPlayer();Capsule.mount(uid)}}}return registerRace(q,site)}
 function start(g,stake,tourney){const q=newRound(g,stake,tourney);if(!q)return note('Cannot enter this game.');if(g.type==='race')return q.dev?devRace(q):registerRace(q,q.context.site);if(g.type==='arcade')return startArcade(q);
  const rng=G.random(q.seed^0xaa1234);q.rival={name:['Cautious Mara','Bold Sable','Professor Venn','Silent Rook','Captain Ember'][Math.floor(rng()*5)],skill:Math.min(100,Math.floor(15+rng()*70)+(q.tourney?20:0))};q.edge=Math.max(0,q.edge-q.rival.skill*.0005);q.table=G.makeGame(g.id,q.seed,q.edge);table(q)
 }
 function choose(g){if(!permitted(ctx))return;const c=ctx;windowUI('gaEntry',g.name,()=>'<p>'+esc(g.rule)+'</p><p>Gambling '+s.skills.Gambling+' · skill edge '+Math.round(ability()*100)+'% · purse '+s.gold+' gold.</p>'+(g.type==='race'?'<p>Use your own '+esc(g.vehicle)+' mount or vehicle. This is a timed checkpoint competition; no auto steering. Reach the start gate within 180 seconds. Ordinary races may be attempted with spells and equipment, but teleporting or switching vehicles forfeits the race.</p>':'')+(c.dev?b('Free developer practice',()=>start(g,0,false)):c.home?b('Play at home · free',()=>start(g,0,false)):[5,25,100].map(n=>b('Enter · '+n+' gold',()=>start(g,n,false),s.gold<n||n===100&&s.skills.Gambling<25)).join('')+b('Championship · 250 gold',()=>start(g,250,true),s.gold<250||!GF.member(g.club)||s.skills.Gambling<45&&!perk('tourney')))+b('Back to games',()=>menu(c)))}
 function prizes(){const c=ctx;if(!permitted(c)||c.dev)return;const a=state(),rows=[['MX-IT14-miniature-trophy',3],['MX-IT08-01-1',4],['MX-IT14-deluxe-playing-card-deck',6],['MX-I003',15],['MX-IT15-poker-table',30],['MX-IT15-roulette-table',40],['MX-IT15-slot-machine',45],['MX-IT15-pinball-machine',55],['MX-IT15-arcade-machine',60]].map(([id,cost])=>({t:CAT.templates[id],cost})).filter(x=>x.t);
  windowUI('gaPrize','Prize counter',()=>'<p>Tickets: '+a.tickets+' · physical prizes go into your ordinary inventory.</p>'+rows.map(({t,cost})=>'<div class="trade-line"><b>'+esc(t.displayName)+'</b> · '+cost+' tickets '+b('Redeem',()=>{if(!permitted(c)||a.tickets<cost)return;const st=MI.clone(s.inventoryState);try{MaxxiaItemCore.issue(CAT,st,'bag',t.id,{owner:'player'});if(!MN.fits(st,s.mx.stock))return note('Your pack is full.');st.revision++;MI.validate(CAT,st);s.inventoryState=st;a.tickets-=cost;spatialInvalidateInventory();updateHUD();checkpoint();prizes()}catch(e){note(e.message)}},a.tickets<cost)+'</div>').join('')+b('Back',()=>menu(c)))
 }
 function records(){const c=ctx,a=state();windowUI('gaRecords','Imperial competition register',()=>'<p>'+a.played+' rounds · '+a.wins+' victories · '+a.earned+' gold earned · '+a.tickets+' tickets.</p>'+K.GAMES.filter(g=>a.records[g.id]).map(g=>{const r=a.records[g.id];return '<div class="trade-line"><b>'+esc(g.name)+'</b> · '+r.wins+'/'+r.played+' wins · best '+r.best+' · net '+r.net+' gold</div>'}).join('')+K.FACTIONS.filter(f=>a.champions[f.id]).map(f=>'<p>'+esc(f.name)+' championships: '+a.champions[f.id]+'</p>').join('')+b('Back',()=>menu(c)))}
 function menu(c){if(!permitted(c))return note('The host is not available.');ctx=c;closeActive();const a=state();windowUI('gaMenu',c.dev?'Grand Amusements · developer workshop':c.home?'Private games cabinet':c.f.name,()=>'<p class="ga-rule">'+(c.dev?'All '+K.GAMES.length+' games · test rounds do not award gold, tickets, reputation or skill. Native race tests issue real test capsules.':c.home?'Free home practice. No prizes or reputation; modest Gambling practice.':'Try the games, win Imperial gold and prize tickets, build reputation and enter tournaments.')+'</p><p>Gambling '+s.skills.Gambling+' · '+s.gold+' gold · '+a.tickets+' tickets</p><div class="ga-tabs">'+['all','table','arcade','race'].map(k=>b(k==='all'?'All':k,()=>{filter=k;menu(c)},filter===k)).join('')+'</div>'+K.GAMES.filter(g=>(c.games?c.games.includes(g.id):c.dev||g.club===c.f.id)&&(filter==='all'||g.type===filter)).map(g=>'<div class="ga-list"><div><b>'+esc(g.name)+'</b><small>'+esc(g.rule)+'</small></div>'+b('Play',()=>choose(g))+'</div>').join('')+b('Competition records',records)+(c.dev||c.home?'':b('Prize counter',prizes))+b('Leave',play))}
 function host(a,live){const f=club(a);if(!f||!live())return false;if((state().bans[f.id]??0)>now())return note('The house has temporarily barred you.'),false;filter='all';return menu({owner:s,f,live,site:actualSite(a),dev:false})}
 function workshop(){if(!dpDev()||!s)return false;if(race)raceEnd(false,'Developer reset.');filter='all';return menu({owner:s,dev:true})}
 document.addEventListener('maxxia-modechange',()=>{if(arc&&page!=='gaArcade'){arc.destroy();arc=null;if(round&&!round.done)closeActive()}if(round&&!round.done&&page==='play')closeActive()})

 const cabinets={'MX-IT15-roulette-table':['roulette'],'MX-IT15-poker-table':['poker','blackjack','baccarat','highlow'],'MX-IT15-slot-machine':['slots'],'MX-IT15-pinball-machine':['pinball'],'MX-IT15-arcade-machine':K.GAMES.filter(g=>g.type==='arcade').map(g=>g.id),'MX-IT08-33-1':['dice','liar'],'MX-IT08-35-1':['nim','ttt','connect','reversi','memory','code','chess','hexmaster','draughts','backgammon','mahjong']};
 function cabinet(uid,live,position=null){const x=s.inventoryState.instances[uid],games=cabinets[x?.templateId];if(!games||!live())return false;
  const site=position&&globalThis.iw07Network?.pois?.sites?.find(q=>K.BY_FACTION[q.category?.slice(6)]&&q.box[0]<=position[0]&&q.box[3]>position[0]&&q.box[2]<=position[2]&&q.box[5]>position[2]),f=site&&K.BY_FACTION[site.category.slice(6)],home=!s.flags['ia.owner.'+uid];
  if(!home&&!f)return false;filter='all';const c={owner:s,home,dev:false,games:home?games:games.filter(id=>K.BY_GAME[id].club===f.id),f:f??K.BY_FACTION[K.BY_GAME[games[0]].club],live,site};if(!c.games.length){c.games=games;c.home=true;}
  return menu(c)
 }
 function aimed(details=false){if(!s||grip||Capsule.mounted()||Interaction.sneaking())return false;const hit=MaxxiaEngine.aimSurface('selectable',2.75),o=hit?.objectId&&meObjects.get(hit.objectId);if(!o||o.kind!=='item'||!cabinets[s.inventoryState.instances[o.source]?.templateId]||!packReach(o))return false;const uid=o.source,owner=s,live=()=>{const p=meObjects.get(dressing.itemId(uid));return owner===s&&!!p&&packReach(p)};
  if(details)return false;return cabinet(uid,live,o.position)
 }
 function hint(){if(!s||grip||Interaction.sneaking())return '';const h=MaxxiaEngine.aimSurface('selectable',2.75),o=h?.objectId&&meObjects.get(h.objectId);return o?.kind==='item'&&cabinets[s.inventoryState.instances[o.source]?.templateId]&&packReach(o)?'E · Play '+o.name+' · G grab · Ctrl+E take':''}
 return {validate,club,host,workshop,cabinet,aimed,hint,tick,paint,record,state,course,vehicleKind,records,debug:()=>({round,race,arc,ctx}),start,choose,menu};
})();globalThis.MaxxiaGrandAmusements=GA;
