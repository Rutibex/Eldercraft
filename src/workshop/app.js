const $=id=>document.getElementById(id);
const make=(type,text)=>{const el=document.createElement(type);if(text!==undefined)el.textContent=text;return el};
function button(text,fn,active=false){
 const b=make('button',text);b.onclick=fn;if(active)b.className='on';return b;
}
function select(el,items,value,fn){
 el.replaceChildren(...items.map(([k,label])=>new Option(label,k)));el.value=String(value);el.onchange=()=>fn(el.value);
 return el;
}
const options=arr=>arr.map((s,i)=>[i,s]);
const statusText=(text,bad=false)=>{$('notice').textContent=text;$('notice').className=bad?'bad':''};
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const key='maxxia.md07.';
function get(k,def){try{return JSON.parse(localStorage.getItem(key+k)??'null')??def}catch{return def}}
function store(k,v){
 try{localStorage.setItem(key+k,JSON.stringify(v));return true}
 catch{statusText('Storage unavailable. Export JSON to keep your design.',true);return false}
}
const favorites=new Set(),saved=new Map(),locks=new Set(['family']);
try{
 for(const id of get('favorites',[]))if(C.index.has(id))favorites.add(id);
 for(const [k,d] of get('presets',[]))if(typeof k==='string')saved.set(k,d?.format==='Maxxia.MD43'?C.exportRoom(C.readRoom(d)):d?.format==='Maxxia.MD42'?C.exportGroup(C.readGroup(d)):C.validate(d));
}catch{statusText('Some older entries could not be read.',true)}
let showFire=false;
let sound23,existingId,placeExisting;
let design=C.validate({...C.preset('work1-farm-1'),layout:87,layoutSeed:23,scatter:{board:1}}),angle=18,zoom=1,pitch=22,spin=false,collision=false,slots=false;
try{design=C.validate(get('draft',design))}catch{}
let palette44={culture:1,wealth:2,harmony:0};
let group=C.groupSettings(),plan42=null;
try{group=C.groupSettings(get('group42',group))}catch{}
let room=C.roomSettings();
try{room=C.roomSettings(get('room43',room))}catch{}
const furnishing=()=>current==='Rooms',grouping=()=>current==='Groups'||furnishing();
function showRoom(input){
 room=C.roomSettings(input);current='Rooms';store('room43',room);refresh()
}
function showGroup(settings){
 group=C.groupSettings(settings);current='Groups';store('group42',group);refresh()
}
let current='Shape',page=0,stars=false,channel='primary',paletteGroup=0,matGroup=0,seed=0;
const undo=[],redo=[],tabs=['Shape','Material','Hue','Finish','Damage','Groups','Rooms','Inspect'];
if(design.skin){matGroup=Math.floor(((design.skin-1)%200)/20);seed=Math.floor((design.skin-1)/200)}
const row=()=>C.index.get(design.id);
function commit(d,log=true){
 if(grouping())current="Shape";
 d=C.validate(d);
 if(log){undo.push(design);if(undo.length>60)undo.shift();redo.length=0}
 design=d;if(d.skin){matGroup=Math.floor(((d.skin-1)%200)/20);seed=Math.floor((d.skin-1)/200)}
 store('draft',d);refresh();
}
function patch(diff){
 const next={...design,...diff};
 if(!C.index.get(next.id).lamp)delete next.unlit;
 if(!C.index.get(next.id).special?.container)delete next.stock;
 if(next.scatter&&next.id!==design.id)next.scatter={...next.scatter,board:-1};
 if(!C.index.get(next.id).surfaces.length||!C.index.get(next.id).special&&next.layout<6){delete next.layout;delete next.layoutSeed;delete next.scatter}
 if(next.layout<6)delete next.scatter;
 commit(next)
}
function appearance(diff){patch({weather:{...design.weather,...diff}})}
function drawImage(el,buf,n){
 const ctx=el.getContext('2d'),im=ctx.createImageData(n,n);
 im.data.set(buf);ctx.putImageData(im,0,0);
}
function paint(){
 if(grouping()){
  const p=P.renderGroup(plan42,angle,420,zoom,pitch);
  drawImage($('view'),p.pixels,420);
  if(collision||slots)for(const q of p.views)P.overlay($('view').getContext('2d'),q.row,q.project,collision,slots);
  return
 }
 const canvas=$('view'),p=P.render(design,angle,420,zoom,pitch,showFire,globalThis.performance?.now()||0);
 drawImage(canvas,p.pixels,420);
 P.overlay(canvas.getContext('2d'),row(),p.project,collision,slots);
}
if(typeof window.setInterval==='function')window.setInterval(()=>{
 if(!document.hidden&&!spin&&row().lamp&&!design.unlit)queue();
},140);
let pending=false;
function queue(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;paint()})}}
let then=0;
function animate(now){
 if(!spin)return;
 if(now-then>=65){angle=(angle+3)%360;then=now;paint()}
 requestAnimationFrame(animate);
}
function stop(){spin=false;pressed('spin',false)}
$('spin').onclick=()=>{if(spin)stop();else{spin=true;pressed('spin',true);requestAnimationFrame(animate)}};
$('left').onclick=()=>{stop();angle-=45;queue()};
$('right').onclick=()=>{stop();angle+=45;queue()};
$('resetView').onclick=()=>{stop();angle=18;pitch=22;zoom=1;queue()};
$('collision').onclick=()=>{collision=!collision;pressed('collision',collision);queue()};
$('slots').onclick=()=>{slots=!slots;pressed('slots',slots);queue()};
const canvas=$('view');let drag;
canvas.onpointerdown=e=>{stop();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,pitch]};
canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null;
canvas.onpointermove=e=>{if(!drag)return;angle=drag[2]+(e.clientX-drag[0])*.8;pitch=Math.max(3,Math.min(80,drag[3]+(e.clientY-drag[1])*.45));queue()};
canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(2.6,Math.max(.5,zoom*Math.exp(-e.deltaY*.001)));queue()};
const families=[...new Set(C.records.map(r=>r.family))];
select($('filter'),[['','All families'],...families.map(k=>[k,k])],'',()=>{page=0;library()});
$('query').oninput=()=>{page=0;library()};
$('prev').onclick=()=>{page--;library()};$('next').onclick=()=>{page++;library()};
$('stars').onclick=()=>{stars=!stars;pressed('stars',stars);page=0;library()};
$('fav').onclick=()=>{
 const id=design.id;if(!favorites.delete(id))favorites.add(id);
 store('favorites',[...favorites]);library();refresh();
};
function library(){
 const found=C.search($('query').value,$('filter').value,stars?favorites:null),count=found.length;
 page=Math.min(Math.max(0,page),Math.max(0,Math.ceil(count/12)-1));
 $('prev').disabled=!page;$('next').disabled=page*12+12>=count;
 $('page').textContent=count?(page*12+1)+'–'+Math.min(page*12+12,count)+' of '+count:'No results';
 const grid=$('grid');grid.replaceChildren();
 for(const r of found.slice(page*12,page*12+12)){
  const b=button('',()=>{commit(C.preset(r.id));statusText('Loaded original design. Undo restores the previous one.')});
  b.className='card';b.dataset.asset=r.id;b.title=r.id+' · '+r.desc;
  const image=make('canvas');image.width=image.height=94;
  drawImage(image,P.render(C.preset(r.id),16,94).pixels,94);
  b.append(image,make('strong',(favorites.has(r.id)?'★ ':'')+r.name),make('span',r.J||r.special||r.lamp||r.textile?r.desc:r.id));
  grid.append(b);
 }
 highlight();
}
function highlight(){for(const b of $('grid').children)b.setAttribute('aria-pressed',String(b.dataset.asset===design.id))}
function stats(){
 const r=row(),box=$('stats');box.replaceChildren();
 for(const text of [...(r.special?.capacity?['Storage · '+r.special.capacity+' kg']:[]),r.material+' · '+r.kg+' kg',r.parts.length+' collision primitives',...r.surfaces.map(s=>s.label+' · '+s.y.toFixed(2)+' m · '+s.slots+' slots'),...r.parts.map(([type,x,y,z,a,b,c],i)=>(i+1)+' · '+type+' · '+[a,b,c].filter(Number.isFinite).map(n=>n.toFixed(3)).join(' × ')+' m')])box.append(make('div',text));
}
function editor(){
 const e=$('editor'),r=row();e.replaceChildren();
 $('tabs').replaceChildren(...tabs.map(t=>button(t,()=>{current=t;if(grouping())pitch=36;refresh()},t===current)));
 function field(name,items,v,fn){
  const label=make('label',name);label.className='field';label.append(select(make('select'),items,v,fn));e.append(label);
 }
 function heading(t){e.append(make('h3',t))}
 function note(t){e.append(make('p',t))}
 function styles(settings,change,single=false){
  heading('Cultural style');
  field('Culture',options(C.traditions.map(t=>t[0])).slice(single?1:0),settings.culture??0,n=>change({culture:+n}));
  const style=C.style44(settings);
  if(!style)return;
  field('Wealth',options(C.wealthNames),settings.wealth??2,n=>change({wealth:+n}));
  field('Palette variation',options(C.harmonies),settings.harmony??0,n=>change({harmony:+n}));
  const swatches=make('div');swatches.style.cssText='display:flex;gap:3px;margin:8px 0';
  for(const [label,n] of Object.entries({Wood:style.palette.primary,Stone:style.stone,Cloth:style.palette.secondary,Trim:style.palette.trim,Detail:style.palette.accent,Metal:style.palette.metal})){
   const el=make('span',label);
   el.style.cssText='flex:1;padding-top:4px;text-align:center;font-size:11px;border-top:23px solid '+H.catalogue[n].hex;
   el.title=label+' · '+H.catalogue[n].name+' · #'+n;swatches.append(el)
  }
  e.append(swatches);note(style.condition+' finish · '+(settings.trim?'Custom trim':'Coordinated trim'));
  if(!single)e.append(button('Use style in '+(furnishing()?'Groups':'Rooms'),()=>{
   const shared={culture:settings.culture,wealth:settings.wealth,harmony:settings.harmony,trim:settings.trim};
   if(furnishing())showGroup({...group,...shared});else showRoom({...room,...shared})
  }))
 }
 if(furnishing()){
  const change=diff=>showRoom({...room,...diff});
  function number(k,label,min,max){
   const el=make('label',label),v=make('input');el.className='field';v.type='number';v.min=min;v.max=max;v.value=room[k];
   v.onchange=()=>{const n=Number(v.value);if(Number.isInteger(n)&&n>=min&&n<=max)change({[k]:n});else v.value=room[k]};
   el.append(v);e.append(el)
  }
  function choice(k,name,list){field(name,options(list),room[k],n=>change({[k]:+n}))}
  choice('recipe','Room',C.roomNames);
  number('width','Width (m)',4,14);number('depth','Depth (m)',4,14);
  choice('entry','Front door',['Left','Centre','Right']);
  choice('exit','Other door',['None','Rear','Left','Right']);
  choice('reserve','Keep clear',['None','Centre pillar','Back left','Back right']);
  choice('passage','Walkway',['0.75 m','1 m','1.25 m']);
  choice('fill','Furniture',['Essential','Standard','Full']);
  choice('density','Clutter',['Bare','Sparse','Lived in','Packed']);
  styles(room,change);
  number('trim','Trim hue',0,2000);number('seed','Seed',0,9999);
  e.append(button('Shuffle room',()=>change({seed:(room.seed+1)%10000})),button('Floor plan',()=>{stop();pitch=89;angle=0;zoom=1;queue()}),button('Perspective',()=>{pitch=38;angle=22;zoom=1;queue()}));
  note('Teal paths · gold doors · red reserved space. Face the front door from 1.15 m outside. Places furniture only.');
  if(!plan42.members.length)note('No accessible layout. Enlarge the room or reduce clearance.');
  if(plan42.skipped.length)note('Omitted for fit: '+plan42.skipped.map(id=>C.index.get(id).name.split(' · ')[0]).join(', '));
  for(const p of plan42.members)note(C.index.get(p.spec.id).name+' · '+p.count+' loose');
  return
 }
 if(grouping()){
  const change=diff=>showGroup({...group,...diff});
  field('Recipe',options(C.groupRecipes.map(r=>r[0])),group.recipe,n=>change({recipe:+n}));
  field('Spacing',options(['Compact','Standard','Wide']),group.spacing,n=>change({spacing:+n}));
  field('Clutter',options(['Bare','Sparse','Lived in','Packed']),group.density,n=>change({density:+n}));
  field('Turn',options(['0°','90°','180°','270°']),group.turn,n=>change({turn:+n}));
  field('Handedness',options(['Original','Mirrored']),+group.mirror,n=>change({mirror:!!+n}));
  function numeric(label,key,max){
   const el=make('label',label),v=make('input');el.className='field';v.type='number';v.min=0;v.max=max;v.value=group[key];
   v.onchange=()=>{const n=Number(v.value);if(Number.isInteger(n)&&n>=0&&n<=max)change({[key]:n});else v.value=group[key]};
   el.append(v);e.append(el)
  }
  styles(group,change);
  numeric('Trim hue', 'trim',2000);numeric('Seed','seed',9999);
  e.append(button('Shuffle group',()=>change({seed:(group.seed+1)%10000})));
  note('Trim 0 uses the selected style. Place on level ground. The nearest edge starts 1.15 m ahead.');
  heading('Furniture');
  for(const p of plan42.members)note(C.index.get(p.spec.id).name+' · '+p.count+' loose');
  return
 }
 if(current==='Shape'){
  heading('Construction');
  field('Family',families.map(x=>[x,x]),r.family,v=>{
   const a=C.records.find(o=>o.family===v);
   if(a.textile||r.textile){
    const next=C.preset(a.textile?a.id.slice(0,-1)+'1':a.id);
    if(a.textile?.tableware||r.textile?.tableware){
     if(a.textile?.tableware&&r.textile?.tableware&&!!a.textile.vessel===!!r.textile.vessel)next.weave={...next.weave,finish:design.weave.finish,band:design.weave.band};
     commit(next);return
    }
    if(next.weave&&design.weave)next.weave=a.textile.wallArt||r.textile.wallArt?{...next.weave,crest:design.weave.crest}:{...design.weave,open:next.weave.open};
    commit(next);return
   }
   if(a.lamp||r.lamp){commit(C.preset(a.lamp?a.id.slice(0,-1)+'1':a.id));return}
   patch({id:a.J&&r.J?a.J.code({...r.recipe,family:a.recipe.family}):a.id});
  });
  if(r.textile?.tableware){
   const d=r.textile,T=C.Textiles,v=design.weave,set=(k,n)=>patch({weave:{...design.weave,[k]:n}});
   field('Piece',C.records.filter(o=>o.family===r.family&&o.textile.s===d.s).sort((a,b)=>a.textile.n-b.textile.n).map(o=>[o.id,o.textile.title]),r.id,id=>patch({id,weave:d.scribe||d.effect||d.music||d.smith||d.artisan||d.lab||d.inn||d.market||d.field||d.jail||d.crypt||d.temple||d.fort||d.loot||d.ruin||d.camp||d.arcane||d.charnel||d.machine||d.botany?{...T.defaults(T.designs[id]),finish:v.finish,band:v.band}:{...v,open:false}}));
   field('Size',options(T.sizes),d.s,n=>patch({id:r.id.slice(0,-1)+n}));
   if(d.scribe){
    if(d.document){
     field('Display',options(['Closed','Open']),+v.open,n=>set('open',!!+n));
     const input=make('textarea');input.value=v.text;input.rows=6;input.maxLength=2000;input.style.width='100%';input.setAttribute('aria-label','Document text');
     input.oninput=()=>{design={...design,weave:{...design.weave,text:input.value}};store('draft',design)};
     heading('Document text');e.append(input);note('Up to 2,000 characters. E reads this text in the world.');
    }else note('Press E in the world to write in your notebook.');
   }
   if(d.states)field('Display',options(d.states),+v.open,n=>set('open',!!+n));
   if(d.die)field('Face',[1,2,3,4,5,6].map(n=>[n,String(n)]),v.face,n=>set('face',+n));
   if(d.music&&!d.states){
    field('Tune',options(T.Music.tunes),v.tune,n=>set('tune',+n));
    e.append(button('Play tune',()=>{
     try{
      sound23??=new (window.AudioContext||window.webkitAudioContext)();
      if(sound23.state==='suspended')sound23.resume().catch(()=>note('Audio unavailable.'));
      T.Music.play(sound23,d.n,v.tune)
     }catch{note('Audio unavailable.')}
    }))
   }
   const collection=d.botany?T.Botany:d.machine?T.Machine:d.charnel?T.Charnel:d.arcane?T.Arcane:d.camp?T.Camp:d.ruin?T.Ruin:d.loot?T.Loot:d.fort?T.Fort:d.temple?T.Temple:d.crypt?T.Crypt:d.jail?T.Jail:d.field?T.Field:d.market?T.Market:d.inn?T.Inn:d.lab?T.Lab:d.artisan?T.Craft:d.smith?T.Smith:d.music?T.Music:d.effect?T.Effects:d.scribe?T.Scribe:d.meal?T.Food:d.vessel?T.Vessels:T.Ware;
   if(d.glass&&d.vessel){
    field('Fill level',options(collection.levels),v.level,n=>set('level',+n));
    field('Liquid colour',options(collection.liquids),v.liquid,n=>set('liquid',+n));
    note('Visual contents only. Secondary dye overrides liquid colour.');
   }
   field('Finish',options(collection.finishes),v.finish,n=>set('finish',+n));
   field(d.botany||d.machine||d.charnel||d.arcane||d.camp||d.ruin||d.loot||d.fort||d.temple||d.crypt||d.jail||d.field||d.market||d.inn||d.lab||d.artisan?'Trim':d.smith?'Handle':d.effect||d.music?'Trim':'Band',options(collection.bands),v.band,n=>set('band',+n));
   if(d.meal){
    field(d.pantry?'Container':'Serving',options(d.pantry?['Closed','Open']:['Full','Empty']),+v.open,n=>set('open',!!+n));
    note(d.pantry?'E opens or closes this supply.':('E to '+(d.drink?'drink':'eat')+' · restores up to '+d.recovery+' stamina. The empty dish stays in place.'));
   }else if(d.lid)field(d.cap===1?'Cork':d.cap===2?'Stopper':'Lid',options(['Closed','Open']),+v.open,n=>set('open',!!+n));
   e.append(button('Next finish',()=>set('finish',(v.finish+1)%8)),button('Sprite PNG',()=>{
    const el=make('canvas');el.width=el.height=32;
    const src=T.pixels(d,v,design.hues,H.catalogue,design.weather,design.skin?M.tile(design.skin):null,design.skin);
    const dst=new Uint8ClampedArray(4096);
    for(let i=0;i<1024;i++){const j=((i>>5)*128+i%32)*16;dst.set(src.subarray(j,j+4),i*4)}
    drawImage(el,dst,32);download(el.toDataURL(),'-sprite.png')
   }));
   note(r.desc+' · Aim at a table, counter or shelf before opening the workshop. G moves the piece.');
   note('Choose another piece here to keep the finish and trim. Select a catalogue thumbnail for its original colours.');
  }else if(r.textile?.wallArt){
   const d=r.textile,T=C.Textiles,v=design.weave,set=(k,n)=>patch({weave:{...design.weave,[k]:n}});
   field('Subject',C.records.filter(o=>o.family===r.family&&o.textile.s===d.s).sort((a,b)=>a.textile.n-b.textile.n).map(o=>[o.id,o.textile.title]),r.id,id=>patch({id,weave:{...T.defaults(T.designs[id]),crest:v.crest}}));
   field('Size',options(T.sizes),d.s,n=>patch({id:r.id.slice(0,-1)+n}));
   field('Frame / mount',options(T.Wall.frames),v.frame,n=>set('frame',+n));
   for(const k of d.n===24?['seed','crest']:['seed']){
    const label=make('label',k==='crest'?'Emblem seed':'Art seed'),el=make('input');label.className='field';
    el.type='number';el.min=0;el.max=999999;el.value=v[k];el.onchange=()=>set(k,Math.min(999999,Math.max(0,Math.floor(+el.value||0))));
    label.append(el);e.append(label,button(k==='crest'?'New emblem':'New variation',()=>set(k,(v[k]+1+Math.floor(Math.random()*999999))%1000000)));
   }
   e.append(button('Wall art PNG',()=>{
    const el=make('canvas');el.width=el.height=128;
    drawImage(el,T.pixels(d,v,design.hues,H.catalogue,design.weather,design.skin?M.tile(design.skin):null,design.skin),128);download(el.toDataURL(),'-art.png')
   }));
   note(r.desc+' · Aim at a solid wall before opening the workshop. G detaches the piece.');
   if(d.g===6)note('Press E to see your equipped character in the glass.');
   if(d.n===24)note('Enter a banner emblem seed to match your guild colours.');
  }else if(r.textile){
   const d=r.textile,T=C.Textiles,v=design.weave,set=(k,n)=>patch({weave:{...design.weave,[k]:n}});
   field('Design',C.records.filter(o=>o.family===r.family&&o.textile.s===d.s).sort((a,b)=>a.textile.n-b.textile.n).map(o=>[o.id,o.textile.title]),r.id,id=>patch({id,weave:{...T.defaults(T.designs[id]),crest:v.crest}}));
   field('Size',options(T.sizes),d.s,n=>patch({id:r.id.slice(0,-1)+n}));
   if(d.g===2)field('Curtain',options(['Closed','Open']),+v.open,n=>set('open',!!+n));
   for(const k of ['pattern','border','palette','seal'])field(k[0].toUpperCase()+k.slice(1),options(T[k+'s']),v[k],n=>set(k,+n));
   for(const [k,title] of [['seed','pattern'],['crest','emblem']]){
    const label=make('label',title+' seed'),el=make('input');label.className='field';
    el.type='number';el.min=0;el.max=999999;el.value=v[k];el.onchange=()=>set(k,Math.min(999999,Math.max(0,Math.floor(+el.value||0))));
    label.append(el);e.append(label,button('New '+title,()=>patch({weave:{...v,[k]:Math.floor(Math.random()*1e6),seal:k==='crest'?v.seal||1:v.seal}})));
   }
   e.append(button('Emblem PNG',()=>{const el=make('canvas');el.width=el.height=33;drawImage(el,T.logo(v.crest),33);download(el.toDataURL(),'-'+v.crest+'-emblem.png')}));
   e.append(button('Fabric PNG',()=>{
    const el=make('canvas');el.width=el.height=128;
    drawImage(el,T.pixels(d,v,design.hues,H.catalogue,design.weather,design.skin?M.tile(design.skin):null,design.skin),128);download(el.toDataURL(),'-cloth.png')
   }));
   heading('Matching set');
   for(let g=0;g<5;g++){
    const target=T.designs['weave'+String(g*8+d.i).padStart(2,'0')+'-'+d.s];
    e.append(button(target.family,()=>patch({id:target.id,weave:{...v,open:g===2&&v.open}}),d.g===g))
   }
   note(r.desc+(d.floor?' · Face level ground.':' · Aim at a wall before opening the workshop.'));
  }else if(r.lamp){
   const d=r.lamp;
   field('Design',C.records.filter(v=>v.family===r.family&&v.lamp.size===d.size).sort((a,b)=>a.lamp.n-b.lamp.n).map(v=>[v.id,v.lamp.title]),r.id,id=>patch({id}));
   field('Size',options(C.Lamps.sizes),d.size,v=>patch({id:r.id.slice(0,-1)+v}));
   field('Start',options(['Lit','Unlit']),+!!design.unlit,v=>patch({unlit:!!+v}));
   note(r.desc+' · 32 × 32 pixel art');
   note(d.hanging?'Stand beneath a ceiling. Use G to detach.':d.portable?'Aim at a shelf or table before opening the workshop, or place on clear ground.':'Place on level ground. Use G to move.');
  }else if(r.special){
   const d=r.special;
   const types=C.records.filter(o=>o.family===r.family&&o.special.size===d.size).sort((a,b)=>a.special.variant-b.special.variant);
   field('Design',types.map(o=>[o.id,o.name.split(' · ')[0]]),r.id,id=>patch({id}));
   field('Size',options(['Compact','Standard','Grand']),d.size,v=>patch({id:r.id.slice(0,-1)+v}));
   e.append(button('Use signature texture',()=>patch({skin:d.skin})));
   if(d.container){
    if(d.hearth)e.append(button(showFire?'Preview unlit':'Preview fire',()=>{showFire=!showFire;editor();queue()}));
    if(d.botany)note('Choose a layout to fill the planting surfaces. E gathers ripe plants or switches luminous fungi.');else if(d.machine)note('Use Signal station to arrange controls. The master lever switches nearby industrial lamps.');else if(d.charnel)note('Try Bone scatter on the shelves. Use E on the skull lantern to kindle it.');else if(d.arcane)note('Arrange relics, then use E on a dormant focus to awaken its light.');else if(d.camp)note('Shift-click Place for four stations and a brazier on clear ground (9 × 10 m). The layout seed varies the supplies.');else if(d.ruin)note('Use Shift + F to inspect salvage.');else if(d.loot)note('Use E to collect loose treasure. Keep strongbox lids clear.');else if(d.fort)note('Use E for storage and station actions.');else if(d.temple)note('Use E to pray or consecrate carried water.');else if(d.crypt)note(d.casket?'Clear the lid before opening. Use E to access the contents.':'Choose Funerary offerings for storage.');else if(d.jail)note('Use E to interact. Keep gate openings and bunks clear.');else if(d.field)note('Choose Field supplies for crafting or leave the cot clear for rest.');else if(d.market)note('Use E to trade. Stock adds personal storage items only.');else if(d.inn)note(d.sleep?'Leave the bed clear for rest.':d.variant%8>=5?'Play for one gold per round.':'Select Inn provisions for food and drink.');else if(d.lab)note('Use E to brew learned formulas with reagents from your pack.');else if(d.artisan)note('Select Artisan supplies and press E at the station to craft.');else if(d.smith)note(d.hearth?'Select Smith supplies and press E at the forge to craft.':'Choose a layout for loose tools and metal stock.');else if(d.hearth)note('Choose Kitchen provisions for twigs, water and cooking ingredients. Use E to light the fire.');
    heading('Contents');
    field('Stock',options(C.stockNames),design.stock||0,v=>patch({stock:+v}));
    note(d.capacity+' kg · '+(d.compartments?'Two equal compartments. ':'One compartment. ')+(design.stock?C.stock(design).length+' inventory items on placement.':'Starts empty.'));
    if(!d.surfaces.length){note('Use E for storage and fixture actions.');return}
   }else if(d.display)note(d.library?'Each upright volume can be packed and read. Use the top for larger items.':'Each level has independent placement slots.');else if(d.compartments)note(d.compartments.length+' compartments · '+d.compartments[0].kg+' kg each. Rows start at A from the top.');else if(d.palette)note('Hue • Primary frame, Secondary linen, Trim cover.');if(d.sleep)note('Clear loose props before sleeping.');if(d.seats)note(d.seats+' sitting position(s). Leave a slot clear to sit.');  }else if(r.J){
   for(const k of ['size','support','top','trim'])field(k,options(r.J.options[k]),r.recipe[k],v=>patch({id:r.J.code({...r.recipe,[k]:+v})}));
   note('Sizes use tested dimensions. Material and condition stay with the design.');
  }else{
   field('Object',C.records.filter(o=>!o.J&&!o.special&&!o.lamp&&!o.textile).map(o=>[o.id,o.name]),r.id,id=>patch({id}));
   note('Original props have fixed geometry. Change their materials and condition in the other tabs.');
  }
  if(r.surfaces.length){
   heading('Arrangement');
   const v=design.scatter;
   const change=diff=>patch({scatter:{...v,...diff}});
   field('Layout',options(C.layouts).filter(([i])=>r.special||!i||i>=6),design.layout||0,n=>patch({layout:+n,layoutSeed:design.layoutSeed??0}));
   if(design.layout>=6&&design.layout<87&&r.special)field('Placement',options(['Fixed slots','Free placement']),+!!v,n=>patch({scatter:+n?{}:undefined}));
   if(v){
    field('Surface',[[-1,'All surfaces'],...r.surfaces.map((q,i)=>[i,(i+1)+' · '+q.label])],v.board,n=>change({board:+n}));
    field('Pattern',options(['Scattered','Clustered','Rows','Back edge','Ring']),v.pattern,n=>change({pattern:+n}));
    field('Density',options(['Sparse','Lived in','Packed']),v.density,n=>change({density:+n}));
    field('Keep clear',options(['None','Front third','Centre strip']),v.clear,n=>change({clear:+n}));
    if(existingId===design.id){
     e.append(button('Add to existing piece',placeExisting));
     note('Only loose objects will be added. Occupied positions are skipped. Place creates a new copy.')
    }
    const seedField=make('label','Seed'),number=make('input');
    seedField.className='field';number.type='number';number.min='0';number.max='9999';number.value=String(design.layoutSeed);
    number.onchange=()=>{
     const n=Number(number.value);
     if(!number.value||!Number.isInteger(n)||n<0||n>9999){number.value=String(design.layoutSeed);statusText('Use a seed from 0 to 9999.',true);return}
     patch({layoutSeed:n})
    };
    seedField.append(number);e.append(seedField);
    const count=C.contents(design).length;
    note(count?count+' loose objects · move each individually.':'No items fit. Try another surface or clear the reserved area.');
   }
   if(design.layout)e.append(button('Shuffle · '+design.layoutSeed,()=>patch({layoutSeed:(design.layoutSeed+1)%10000})));
  }
 }else if(current==='Material'){
  heading(design.skin?'#'+design.skin+' · '+M.resolve(design.skin).name:'Original texture');
  field('Family',options(M.groups),matGroup,v=>{matGroup=+v;editor()});
  field('Seed',options([0,1,2,3]),seed,v=>{seed=+v;if(design.skin)patch({skin:1+(design.skin-1)%200+seed*200});else editor()});
  const grid=make('div');grid.className='tiles';
  for(const c of M.catalogue.slice(matGroup*20,matGroup*20+20)){
   const n=c.id+200*seed,el=button('',()=>patch({skin:n}),n===design.skin),im=make('canvas');
   im.width=im.height=32;drawImage(im,M.tile(n),32);el.append(im,c.name);el.title='#'+n;grid.append(el);
  }
  e.append(grid,button('Original texture',()=>patch({skin:0})));
  note('Texture changes appearance. The physical material stays '+r.material+'.');
 }else if(current==='Hue'){
  if(r.special||r.J){
   styles(palette44,diff=>{palette44={...palette44,...diff};editor()},true);
   e.append(button('Apply colours and finish',()=>commit(C.dress44(design,palette44))));
   if(design.coordinated)e.append(button('Unlink accessory colours',()=>patch({coordinated:false})));
  }
  const h=design.hues,id=h[channel]??h.primary??0;
  const assign=n=>{const hues={...h};if(n<0)delete hues[channel];else hues[channel]=n;patch({hues})};
  heading('#'+String(id).padStart(4,'0')+' · '+H.catalogue[id].name);
  field('Channel',D.channels.map(k=>[k,k+(h[k]!=null?' · '+h[k]:'')]),channel,v=>{channel=v;editor()});
  field('Palette',options(H.groups),paletteGroup,v=>{paletteGroup=+v;editor()});
  const grid=make('div');grid.className='swatches';
  for(const c of H.catalogue.slice(Math.max(1,paletteGroup*100),paletteGroup===19?2001:paletteGroup*100+100)){
   const b=button('',()=>assign(c.id),id===c.id);b.style.background=c.hex;b.title=c.id+' · '+c.name+' '+c.hex;b.setAttribute('aria-label',b.title);grid.append(b);
  }
  e.append(grid,button('Original',()=>assign(0)),button('Inherit',()=>assign(-1)));
  note('Primary is the default. Other channels override only matching regions. Inherit removes an override.');
 }else if(current==='Finish'){
  heading('Surface finish');
  field('Finish',options(W.finishes),design.weather.finish||0,v=>appearance({finish:+v}));
  heading('Condition presets');
  const presets=make('div');presets.className='row';
  for(const [name,value] of Object.entries(W.presets))presets.append(button(name,()=>patch({weather:{...value,seed:design.weather.seed??0}})));
  e.append(presets);
  note('A preset replaces the finish and visible wear. Fine-tune each layer in Damage.');
 }else if(current==='Damage'){
  heading('Cosmetic wear');
  for(const k of W.layers)field(k,options(['Off','Light','Medium','Heavy','Severe']),design.weather[k]||0,v=>appearance({[k]:+v}));
  field('Pattern',options(Array.from({length:16},(_,i)=>i+1)),design.weather.seed??0,v=>appearance({seed:+v}));
  e.append(button('Clear finish and wear',()=>patch({weather:{}})));
  note('These layers do not remove hit points. Fire, water and impacts can add damage in the world.');
 }else{
  heading('Placement');
  note('Amber outlines show collision. Turquoise outlines show placement surfaces and their slot centres.');
  e.append(button('Toggle collision',$('collision').onclick),button('Toggle surfaces',$('slots').onclick));
  note(r.surfaces.length?'Surface heights are measured from the base.':'This prop has no named placement slots.');
  const info=make('p');info.textContent=r.desc;e.append(info);
  $('stats').parentElement.open=true;
 }
}
function refresh(){
 for(const id of ['clean','fav'])$(id).disabled=grouping();
 $('place').textContent=furnishing()?'Furnish room':grouping()?'Place group':'Place';
 if(grouping()){
  plan42=furnishing()?C.roomPlan(room):C.groupPlan(group);$('title').textContent=plan42.title;
  $('meta').textContent=plan42.width.toFixed(2)+' × '+plan42.depth.toFixed(2)+' m · '+plan42.members.length+' furnishings · '+plan42.count+' loose objects'+(plan42.settings.culture?' · '+C.traditions[plan42.settings.culture][0]:'');
  $('idtag').textContent=furnishing()?'MD43  /  '+(plan42.passage+' m passage · Seed '+room.seed):'MD42  /  GROUP '+(group.recipe+1)+'  /  SEED '+group.seed;
  $('stats').replaceChildren(...plan42.members.map(p=>make('div',p.spec.id+' · '+p.x.toFixed(2)+', '+p.z.toFixed(2)+' m')));
  $('undo').disabled=$('redo').disabled=true;editor();queue();return
 }
 const r=row();$('title').textContent=r.name;
 $('idtag').textContent=r.id+'   /   '+(design.skin?'Texture '+design.skin:'Original texture');
 $('meta').textContent=r.dims.map(n=>n.toFixed(2)).join(' × ')+' m  ·  '+r.kg+' kg  ·  '+r.surfaces.reduce((n,s)=>n+s.slots,0)+' slots';
 $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
 $('fav').textContent=favorites.has(r.id)?'★ Favourite':'☆ Favourite';highlight();stats();editor();queue();
}
for(const k of ['family','size','support','top','trim','skin','hues','weather']){
 const label=make('label'),box=make('input');box.type='checkbox';box.checked=locks.has(k);
 box.onchange=()=>box.checked?locks.add(k):locks.delete(k);label.append(box,k==='skin'?'texture':k);$('locks').append(label);
}
$('roll').onclick=()=>furnishing()?showRoom({...room,seed:(room.seed+1)%10000}):grouping()?showGroup({...group,seed:(group.seed+1)%10000}):commit(C.randomize(design,locks));
$('clean').onclick=()=>commit(C.preset(design.id));
$('undo').onclick=()=>{if(undo.length){redo.push(design);commit(undo.pop(),false)}};
$('redo').onclick=()=>{if(redo.length){undo.push(design);commit(redo.pop(),false)}};
function presets(name=''){
 select($('list'),[['','Select preset'],...[...saved.keys()].map(k=>[k,k])],name,v=>{$('name').value=v});
}
$('save').onclick=()=>{
 const name=$('name').value.trim();
 if(!name)return statusText('Enter a preset name first.',true);
 if(saved.has(name)&&!confirm('Replace '+name+'?'))return;
 saved.set(name,furnishing()?C.exportRoom(room):grouping()?C.exportGroup(group):design);presets(name);if(store('presets',[...saved]))statusText('Saved '+name);
};
$('load').onclick=()=>{const d=saved.get($('list').value);if(d?.format==='Maxxia.MD43')showRoom(C.readRoom(d));else if(d?.format)showGroup(C.readGroup(d));else if(d)commit(d)};
$('delete').onclick=()=>{
 const name=$('list').value;if(!name||!confirm('Delete '+name+'?'))return;
 saved.delete(name);presets();$('name').value='';store('presets',[...saved]);
};
function download(url,ext){
 const a=make('a');a.href=url;a.download='Maxxia_'+(furnishing()?'Room_'+room.recipe+'_'+room.seed:grouping()?'Group_'+group.recipe+'_'+group.seed:design.id)+ext;a.click();
}
$('export').onclick=()=>download('data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(furnishing()?C.exportRoom(room):grouping()?C.exportGroup(group):C.exportDesign(design),null,2)),'.json');
$('png').onclick=()=>{
 const el=make('canvas');el.width=el.height=768;
 drawImage(el,(grouping()?P.renderGroup(plan42,angle,768,zoom,pitch):P.render(design,angle,768,zoom,pitch,showFire)).pixels,768);download(el.toDataURL(),'.png');
};
$('import').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 try{
  const f=$('file').files[0];if(!f)return;if(f.size>65536)throw Error('Recipe too large');
  const data=JSON.parse(await f.text());if(data.format==='Maxxia.MD43')showRoom(C.readRoom(data));else if(data.format==='Maxxia.MD42')showGroup(C.readGroup(data));else commit(C.readDesign(data));statusText('Recipe loaded');
 }catch(err){statusText('Cannot load recipe · '+err.message,true)}
 finally{$('file').value=''}
};
window.connectGame=(initial,place,exit)=>{
 if(initial){
  if(C.index.get(initial.id)?.surfaces.length){
   existingId=initial.id;
   placeExisting=()=>{try{stop();place(design,'existing')}catch(err){statusText(err.message,true)}};
   initial={...initial,layout:87,layoutSeed:0}
  }
  commit(initial)
 }
 $('place').hidden=$('close').hidden=false;
 $('close').onclick=()=>{stop();exit()};
 $('place').onclick=event=>{try{stop();if(furnishing())return place(room,'room43');if(grouping())return place(group,'group42');place(design,!!(event?.shiftKey&&row().special?.camp))}catch(err){statusText(err.message,true)}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){stop();exit()}});
 statusText('Place a copy 1.8 m ahead on level ground.');
};
library();presets();refresh();
