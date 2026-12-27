// MC16. Presentation consumes committed events only. No combat RNG or save data.
const MC16=(()=>{
 const defaults={hud:true,target:true,captions:true,contrast:false,steady:false,announce:false,log:false,scale:100,duration:3};
 const labels={hud:'Recent combat results',target:'Last target and health',captions:'Visible attack captions',contrast:'High contrast and bold crosshair',steady:'Suppress red damage flashes',announce:'Screen reader combat announcements',log:'Enable combat log'};
 const prefs={...defaults},rows=[],feed=[],targets=new Set();
 let owner,location,focus,live,epoch=0;
 function configure(v){
  for(const k in labels)prefs[k]=typeof v?.[k]==='boolean'?v[k]:defaults[k];
  for(const k of ['scale','duration'])prefs[k]=Number.isFinite(v?.[k])?Math.min(k==='scale'?160:8,Math.max(k==='scale'?85:1,v[k])):defaults[k];
  if(!prefs.log)rows.length=0;
  if(!prefs.announce&&live)live.textContent='';
 }
 try{configure(JSON.parse(localStorage.getItem('maxxia-combat-display')))}catch{}
 function reset(){
  owner=s;location=s?.loc;focus=null;targets.clear();feed.length=rows.length=0;epoch=performance.now();
  if(live)live.textContent='';
 }
 function sync(){
  if(owner!==s)reset();
  if(location!==s?.loc){location=s?.loc;focus=null;feed.length=0;targets.clear()}
 }
 function name(id){
  if(id==='player')return 'You';
  if(!id)return 'Unknown';
  const st=MB05.state(),a=st?.instances?.[id]??st?.corpses?.[id];
  const t=MB01.catalogue.byId[a?.templateId??MB01.legacyDefinitions.find(x=>x.alias===id)?.templateId];
  return t?.name??(id==='rat'?'Bilge crawler':'Enemy');
 }
 const words=k=>String(k||'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').toLowerCase();
 function describe(e,get=name){
  const out=e.source==='player',incoming=e.target==='player',who=out?e.target:e.source;
  if(e.type==='death')return e.target==='player'?'You fell':get(e.target)+' defeated';
  if(!out&&!incoming)return '';
  if(e.type==='recovery')return 'Collected '+e.outcome;
  if(e.type==='cast')return 'Cast '+words(e.kind);
  if(e.type==='defense')return ({perfect:'Perfect parry',timed:'Timed block',break:'Guard broken',shatter:'Equipment broken',guardCrush:'Enemy guard broken',parry:'Parried',block:'Blocked',deflect:'Timed parry',bash:'Shield bash'})[e.outcome]||'';
  if(e.type!=='result')return '';
  const n=get(who);
  if(e.damage>0){
   const tag=e.reaction==='braced'?' · Impact':e.reaction?' · Stagger':e.quality==='glancing'?' · Glance':'';
   return (out?n:'You')+' −'+Number(e.damage.toFixed(1))+' HP'+tag+(!out&&who?' · '+n:'');
  }
  if(e.outcome==='blocked')return 'Stopped by cover';
  if(e.blocked)return 'Guard absorbed the hit';
  if(e.outcome==='miss'||!who)return out?'You missed':'Attack missed';
  return (out?n:'You')+' · No damage';
 }
 function receive(e){
  if(!s||e.location!==s.loc)return;
  sync();
  if(e.type==='death'&&e.target!=='player'&&e.source!=='player'&&!targets.has(e.target))return;
  const text=describe(e);if(!text)return;
  const now=performance.now(),category=e.type==='recovery'?'Loot':e.type==='death'?'Defeat':e.type==='cast'?'Magic':e.type==='defense'?'Defense':e.source==='player'?'Outgoing':'Incoming';
  if(e.type==='result'&&e.source==='player'&&e.target&&e.target!=='player'){
   targets.add(e.target);if(targets.size>32)targets.delete(targets.values().next().value);
   const a=MB03.actor(e.target);
   focus=a&&a.health>0?{name:name(e.target),hp:a.health,max:a.maxHP,id:e.target,now}:null;
  }
  if(e.type==='death'){targets.delete(e.target);if(focus?.id===e.target)focus=null}
  feed.unshift({text,category,now});feed.length=Math.min(2,feed.length);
  if(prefs.log){
   rows.unshift({text,category,loc:e.location,seconds:Math.floor((now-epoch)/1000)});
   if(rows.length>150)rows.pop();
  }
  if(prefs.announce){
   if(!live){
    live=document.createElement('div');live.setAttribute('role','status');live.setAttribute('aria-live','polite');
    live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';document.body.appendChild(live);
   }
   live.textContent=feed.filter(x=>now-x.now<120).reverse().map(x=>x.text).join('. ');
  }
 }
 function paint(c,w,h,now,warning){
  sync();
  const span=prefs.duration*1000,show=prefs.target&&focus&&now-focus.now<span;
  const list=prefs.hud?feed.filter(x=>now-x.now<span):[];
  if(!show&&!list.length&&!(prefs.captions&&warning))return;
  c.save();
  const u=Math.min(w/34,h/14,Math.max(11,h/38)*prefs.scale/100),x=Math.round(u*.7),width=Math.min(w*.48,18*u);
  const bg=prefs.contrast?'#000':'#101520ed',gold=prefs.contrast?'#ffff72':'#efc480';
  c.font='bold '+Math.round(u)+'px monospace';c.textBaseline='middle';c.textAlign='left';
  function line(left,y,size,text,color){
   c.fillStyle=bg;c.fillRect(left,y,size,u*1.6);c.fillStyle=color;c.fillRect(left,y,3,u*1.6);
   c.fillText(text,left+u*.55,y+u*.83,size-u);
  }
  let y=width>w*.34?Math.max(x,h*.165):x;
  if(show){
   const value=Math.ceil(focus.hp)+' / '+Math.ceil(focus.max);
   line(x,y,width,focus.name+'  '+value,gold);y+=1.6*u;
   c.fillStyle='#432d36';c.fillRect(x,y,width,.24*u);
   c.fillStyle=prefs.contrast?'#fff':'#ee876a';c.fillRect(x,y,width*Math.min(1,focus.hp/Math.max(1,focus.max)),.24*u);y+=.52*u;
  }
  for(const r of list){
   line(x,y,width,r.text,prefs.contrast?'#fff':r.category==='Incoming'?'#ffb298':r.category==='Defense'?'#92e9ed':'#fff4da');y+=1.68*u;
  }
  if(prefs.captions&&warning){
   const size=Math.min(w*.43,13*u);
   line(w-size-x,x,size,warning,gold);
  }
  c.restore();
 }
 function options(){
  windowUI('combatDisplay','Combat display',()=>'<dl class="keys">'+Object.entries(labels).map(([k,v])=>'<dt><label for="mc16'+k+'">'+v+'</label></dt><dd><input id="mc16'+k+'" type="checkbox" '+(prefs[k]?'checked':'')+'></dd>').join('')+
   '<dt><label for="mc16scale">Text size (%)</label></dt><dd><input id="mc16scale" type="number" min="85" max="160" value="'+prefs.scale+'"></dd><dt><label for="mc16duration">Display seconds (1–8)</label></dt><dd><input id="mc16duration" type="number" min="1" max="8" value="'+prefs.duration+'"></dd></dl><p>Logging keeps the latest 150 entries until you disable it, reload or start a new game. Only preferences are saved.</p>'+
   button('Apply',()=>{
    const v={};for(const k in labels)v[k]=$('mc16'+k).checked;
    for(const k of ['scale','duration'])v[k]=Number($('mc16'+k).value)||defaults[k];
    configure(v);try{localStorage.setItem('maxxia-combat-display',JSON.stringify(prefs))}catch{}
    closeWindow();
   })+' '+back());
 }
 function log(filter='All'){
  sync();
  windowUI('combatLog','Combat log',()=>{
   const items=rows.filter(r=>filter==='All'||r.category===filter);
   return '<div class="row">'+back()+button('Combat display',options)+button('Clear log',()=>{rows.length=0;log()},!rows.length)+'</div>'+
    (!prefs.log?'<p>Logging is off. Choose Combat display to enable it.</p>':'<p>Newest first · elapsed minutes and seconds</p><div class="row">'+['All','Incoming','Outgoing','Defense','Magic','Defeat','Loot'].map(k=>button(k,()=>log(k),k===filter)).join('')+'</div>'+
    (items.length?'<ol style="padding:0;list-style:none;line-height:1.65;font-size:'+prefs.scale+'%;'+(prefs.contrast?'background:black;color:white;':'')+'">'+items.map(r=>'<li><strong>'+Math.floor(r.seconds/60)+':'+String(r.seconds%60).padStart(2,'0')+' · '+r.category+'</strong> &nbsp; '+esc(r.text)+' <small>('+esc(r.loc)+')</small></li>').join('')+'</ol>':'<p>No matching events yet.</p>'));
  });
 }
 MC01.api.subscribe(receive);
 return {paint,options,log,prefs,reset,configure,describe,receive,entries:()=>rows.map(r=>({...r}))};
})();
