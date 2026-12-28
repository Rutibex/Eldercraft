// UW06. Depth-aware map and persistent discoveries, using the same native
// world coordinates as quests and Mark/Recall.
const UWMap=(()=>{
 const floors=[-88,-136,-184],names=['Upper Underworld','Middle Underworld','Deep Underworld'];let chosen=null,last=null,elapsed=0,yaw=.66,tilt=.70,zoom=1,pan=[0,0],cut=null,allLevels=false,surveyCache=null,drag=null;
 const engine=()=>globalThis.MaxxiaEngine,feet=()=>engine()?.position()?.feet??[0,0,0],active=()=>!!(iwActive()&&engine()?.underworldSector&&(feet()[1]<-65||BuriedPOI.underground())),deck=()=>floors.reduce((best,y,i)=>Math.abs(y-feet()[1])<Math.abs(floors[best]-feet()[1])?i:best,0);
 const flag=k=>'uw.discovered.'+k;
 // Preserve touched UW01–08 sectors, not the entire previous world.
 // Save data within those sectors keeps exact old terrain, device and actor IDs.
 function migrate(envelope){const g=envelope?.iw07;if(!g||g.terrainVersion!==6||g.underworldVersion===2)return;const old=new Set(),mark=(x,z)=>{if(Number.isFinite(x)&&Number.isFinite(z))old.add(Math.floor(x/128)+','+Math.floor(z/128))},point=p=>{if(Array.isArray(p)&&p.length===3&&p[1]<-60)mark(p[0],p[2])};
  const c=envelope.character??{};point(envelope.voxel?.player?.position);for(const r of c.markRecall?.marks??[])point(r.p);for(const r of envelope.ut?.network?.rows??[])point(r.p);
  for(const e of envelope.wilderness?.rows??[])if(typeof e[0]==='string'&&e[0].startsWith('poi:uw.'))point(e.slice(1,4));
  const ref=JSON.stringify([c.flags??{},c.gq??{},envelope.wilderness?.rows??[]]);for(const m of ref.matchAll(/uw\.(-?\d+)\.(-?\d+)\.[012]/g))old.add(m[1]+','+m[2]);
  for(let v=envelope.voxel,i=0;v&&i<10;i++,v=v.previous??v.voxel){for(const row of v.chunks??[]){const [x,y,z]=String(row[0]).split(',').map(Number);if(y*16< -64)mark(x*16,z*16)}}
  g.underworldVersion=2;g.underworldLegacy=[...old].sort();return g.underworldLegacy
 }
 const surveyKey=p=>'uw.survey.'+p.join(','),tile=p=>p.map(v=>Math.floor(v/4));
 function scan(){if(!s?.flags||!active())return false;const p=feet(),base=tile(p),eye=[p[0],p[1]+1.55,p[2]];let dirty=false;
  const reveal=q=>{const k=surveyKey(q);if(!s.flags[k]){s.flags[k]=true;dirty=true}};
  reveal(base);reveal(tile([p[0],p[1]-.5,p[2]]));
  for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){if(x*x+z*z>10||!x&&!z)continue;const q=[base[0]+x,base[1],base[2]+z];if(s.flags[surveyKey(q)])continue;const target=[q[0]*4+2,eye[1],q[2]*4+2];if(engine()?.ray?.(eye,target)===true){reveal(q);reveal([q[0],Math.floor((p[1]-.5)/4),q[2]])}}
  if(dirty)surveyCache=null;return dirty
 }
 function tick(dt){if(!active()||!s||page!=='play')return;elapsed+=dt;if(elapsed<.65)return;elapsed=0;let dirty=scan();const [x,y,z]=feet();
  // Existing Underworld precincts also need actual room membership, not
  // discovery by walking above one at an unrelated height.
  if(y<-65){const sector=engine().underworldSector(x,z),site=sector?.sites[deck()];if(site&&Math.abs(y-site.entry[1])<25){
   const r=site.rooms.find(r=>Math.abs(y-(r.y??site.entry[1]))<=Math.min(6,Math.max(3,r.h??4))&&Math.abs(x-r.x)<=r.rx&&Math.abs(z-r.z)<=r.rz);
   if(r){const id=site.id+'.'+r.id;if(!s.flags[flag(id)]){s.flags[flag(id)]=true;dirty=true}
    if(!s.flags['poi.discovered.'+site.id]){s.flags['poi.discovered.'+site.id]=true;GQ.event('visit',{id:site.id,site:site.id});note(site.name+' · '+names[site.level]);dirty=true}
   }
  }}if(dirty)checkpoint()}
 function set(n){chosen=n;cut=null;Meridian.open(3)}
 function controls(){return active()?'<div class="row">'+button('Current elevation',()=>set(null),chosen===null)+names.map((n,i)=>button(n,()=>set(i),chosen===i)).join('')+button('3D automap',menu)+'</div>':''}
 function tileRows(level,span,full,lo,hi){const p=feet(),out=[];for(const k of Object.keys(s.flags)){if(!k.startsWith('uw.survey.')||!s.flags[k])continue;const a=k.slice(10).split(',').map(Number);if(a.length!==3||!a.every(Number.isSafeInteger))continue;const [x,y,z]=a.map(v=>v*4);if(Math.abs(x+2-p[0])>span*.68||Math.abs(z+2-p[2])>span*.68||y+4<lo||y-1>hi)continue;out.push(a)}
  if(!out.length&&full===false)out.push(tile(p));
  return out.sort((a,b)=>Math.hypot(a[0]*4-p[0],a[2]*4-p[2],(a[1]*4-p[1])*.35)-Math.hypot(b[0]*4-p[0],b[2]*4-p[2],(b[1]*4-p[1])*.35)).slice(0,160)
 }
 function faces(rows,lo,hi){const rev=engine()?.debug?.().world?.revision??0,k=rows.map(a=>a.join()).join(';')+'|'+lo+'|'+hi+'|'+rev;
  if(surveyCache?.key===k)return surveyCache.faces;const f=engine()?.underworldMapFaces?.(rows,lo,hi)??[];surveyCache={key:k,faces:f};return f
 }
 function markers(g,project,lo,hi){const mark=(p,label,color)=>{if(!p||p[1]<lo-2||p[1]>hi+2)return;const [x,y]=project(p);if(x<8||x>g.canvas.width-8||y<12||y>g.canvas.height-8)return;g.fillStyle=color;g.strokeStyle='#211821';g.lineWidth=2;g.beginPath();g.moveTo(x,y-5);g.lineTo(x+5,y);g.lineTo(x,y+5);g.lineTo(x-5,y);g.closePath();g.fill();g.stroke();if(label){g.font='10px Georgia';g.strokeText(label,x+7,y-3);g.fillText(label,x+7,y-3)}};
  const origin=StartScenario.marker();if(origin)mark(origin.p,origin.name,'#f3d69b');
  for(const m of BuriedPOI.markers(feet(),lo,hi,180))mark(m.p,m.name,'#e2a7ff');
  for(const m of s.markRecall?.marks??[])if(m.seed===engine().imperialSeed())mark(m.p,m.name,'#84fff0');
  try{const terms=GQ.get().state,q=terms.instances[terms.tracked],p=q&&GQ.marker(q);if(p)mark(p,'Quest','#f9a7ff')}catch{}
  const p=feet();if(p[1]>=lo-2&&p[1]<=hi+2){const [x,y]=project(p),f=project([p[0]+Math.cos(s.a)*2,p[1],p[2]+Math.sin(s.a)*2]),a=Math.atan2(f[1]-y,f[0]-x);g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#fff3ab';g.strokeStyle='#412b19';g.beginPath();g.moveTo(9,0);g.lineTo(-6,5);g.lineTo(-6,-5);g.closePath();g.fill();g.stroke();g.restore()}
 }
 function paint(canvas,view3=false){if(!canvas?.getContext)return;scan();const g=canvas.getContext('2d');canvas.width=view3?640:512;canvas.height=view3?540:512;const [x,y,z]=feet(),level=chosen??deck(),mid=chosen===null?y:floors[level],span=view3?160/zoom:144,lo=Math.floor(view3?(allLevels?-248:mid-23):mid-5),hi=Math.ceil(view3?(cut??(allLevels?-7:mid+22)):mid+5);
  const f=faces(tileRows(level,span,view3,lo,hi),lo,hi);g.fillStyle='#151318';g.fillRect(0,0,canvas.width,canvas.height);
  const w=canvas.width,h=canvas.height,scale=Math.min(w,h)/span,cy=view3?(allLevels?y:mid):mid,A=view3?yaw:0,T=view3?tilt:Math.PI/2;
  const project=p=>{const dx=p[0]-x-pan[0],dy=p[1]-cy,dz=p[2]-z-pan[1],u=dx*Math.cos(A)-dz*Math.sin(A),v=dx*Math.sin(A)+dz*Math.cos(A);return [w/2+u*scale,h/2+(v*Math.sin(T)-dy*Math.cos(T))*scale,v*Math.cos(T)+dy*Math.sin(T)]};
  const sorted=f.filter(f=>view3||!f.side).map(f=>{const ps=f.p.map(project);return {f,ps,depth:ps.reduce((v,p)=>v+p[2],0)/ps.length}}).sort((a,b)=>a.depth-b.depth);
  for(const {f,ps} of sorted){if(ps.every(p=>p[0]<0)||ps.every(p=>p[0]>w)||ps.every(p=>p[1]<0)||ps.every(p=>p[1]>h))continue;g.beginPath();g.moveTo(ps[0][0],ps[0][1]);for(const p of ps.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.globalAlpha=f.side?.62:.91;g.fillStyle=f.color??'#8c8270';g.fill();g.globalAlpha=1;if(view3&&f.side){g.strokeStyle='#2e2521';g.lineWidth=.35;g.stroke()}}
  markers(g,project,lo,hi);
  const sector=y<-65?engine().underworldSector(x,z):null,site=sector?.sites[level],label=site&&s.flags['poi.discovered.'+site.id]?site.name:'Underground survey';g.fillStyle='#efd39c';g.font='bold 13px Georgia';g.fillText(label+' · '+(view3?'cutaway':'Elevation '+Math.round(mid)+' m'),10,18);
  g.font='11px Georgia';g.fillText(view3?'Explored native geometry · Cut Y '+hi+' · drag to orbit':'Explored floor geometry · 3D automap for other elevations',10,h-10);g.strokeStyle='#b79b66';g.strokeRect(1,1,w-2,h-2)
 }
 function draw(canvas){return paint(canvas,false)}
 function menu(){const level=chosen??deck(),mid=chosen===null?feet()[1]:floors[level];if(cut===null||!allLevels&&(cut<mid-22||cut>mid+22))cut=allLevels?-7:mid+22;windowUI('uwMap','Underworld · three-dimensional automap',()=>back()+'<canvas id="uwcanvas" width="640" height="540" style="display:block;width:min(100%,70vh);margin:auto;touch-action:none"></canvas><div class="row">'+names.map((n,i)=>button(n,()=>{chosen=i;cut=null;allLevels=false;menu()},chosen===i&&!allLevels)).join('')+button('All explored depths',()=>{allLevels=!allLevels;cut=null;menu()})+button('Current floor',()=>{chosen=null;allLevels=false;cut=null;menu()})+'</div><div class="row">'+button('Rotate left',()=>{yaw-=.35;paint($('uwcanvas'),true)})+button('Rotate right',()=>{yaw+=.35;paint($('uwcanvas'),true)})+button('Top',()=>{tilt=Math.PI/2;paint($('uwcanvas'),true)})+button('Perspective',()=>{tilt=.70;paint($('uwcanvas'),true)})+button('Zoom +',()=>{zoom=Math.min(3,zoom*1.25);surveyCache=null;paint($('uwcanvas'),true)})+button('Zoom −',()=>{zoom=Math.max(.6,zoom/1.25);surveyCache=null;paint($('uwcanvas'),true)})+'</div><div class="row"><label>Height cut <input id="uwclip" type="range" min="'+(allLevels?-248:mid-22)+'" max="'+(allLevels?-7:mid+22)+'" value="'+cut+'"></label>'+button('Reset view',()=>{yaw=.66;tilt=.70;zoom=1;pan=[0,0];cut=null;menu()})+'</div>');
  const c=$('uwcanvas'),clip=$('uwclip');if(clip)clip.oninput=()=>{cut=Number(clip.value);surveyCache=null;paint(c,true)};
  if(c){c.onpointerdown=e=>{drag=[e.clientX,e.clientY,e.shiftKey||e.button===2];c.setPointerCapture?.(e.pointerId)};c.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(drag[2]){pan[0]-=dx*.25;pan[1]-=dy*.25}else{yaw+=dx*.009;tilt=Math.max(.25,Math.min(Math.PI/2,tilt+dy*.007))}drag=[e.clientX,e.clientY,drag[2]];paint(c,true)};c.onpointerup=c.onpointercancel=()=>{drag=null};c.oncontextmenu=e=>e.preventDefault();c.onwheel=e=>{e.preventDefault();zoom=Math.max(.6,Math.min(3,zoom*Math.exp(-e.deltaY*.001)));surveyCache=null;paint(c,true)};paint(c,true)}
 }
 function gates(radius=512){const [x,,z]=feet();return [...(engine()?.underworldEntrances?.(x,z,radius)||[]),...(engine()?.underworldCaveEntrances?.(x,z,Math.min(radius,256))||[])].map(e=>({...e,distance:Math.hypot(e.entry[0]-x,e.entry[2]-z),bearing:(Math.atan2(e.entry[0]-x,z-e.entry[2])*180/Math.PI+360)%360})).sort((a,b)=>Number(!!a.cave)-Number(!!b.cave)||Number(!!a.legacy)-Number(!!b.legacy)||a.distance-b.distance)}
 const compass=e=>['N','NE','E','SE','S','SW','W','NW'][Math.round(e.bearing/45)%8];
 function directory(){const found=gates(512);const list=found.length?found:gates(1024);windowUI('uwGates','Underworld entrances',()=>back()+'<p>Ancient stairs lead continuously into the Upper Underworld. Purple lanterns and masonry gateways mark surface entrances. Some natural caves also connect by lit ancient stairs at their deepest chambers. Follow the bearing or the purple triangle on your map.</p>'+ (list.length?list.slice(0,8).map(e=>'<p><b>'+esc(e.name)+(e.legacy?' (archived)':'')+'</b> · '+Math.round(e.distance)+' m '+compass(e)+(dpDev()?'<br>X '+e.entry[0]+' · Y '+e.entry[1]+' · Z '+e.entry[2]:'')+'</p>').join(''):'<p>No surveyed gates within 1024 m. Continue toward dry land.</p>')+'<div class="row">'+button('Regional map (1024 m)',()=>iwMap(null,1024))+button('Local map',()=>Meridian.map(false))+'</div>')}
 function surface(g,span){if(!iwActive()||span>1024||!engine()?.underworldEntrances)return;const [x,,z]=feet(),X=v=>256+(v-x)*512/span,Z=v=>256+(v-z)*512/span;g.save();g.font='bold 11px Georgia';const list=gates(Math.max(320,span*.72));for(const e of list){const a=X(e.entry[0]),b=Z(e.entry[2]);if(a<6||a>506||b<6||b>506)continue;g.fillStyle='#e0a1ff';g.beginPath();g.moveTo(a-6,b-4);g.lineTo(a+6,b-4);g.lineTo(a,b+6);g.closePath();g.fill();g.strokeStyle='#1c1427';g.stroke();if(span<=256||e===list[0]){g.strokeStyle='#281932';g.lineWidth=3;const label=(e.cave?'Underworld cave':e.legacy?'Archived gate':'Labyrinth gate')+' · '+Math.round(e.distance)+'m';g.strokeText(label,a+8,b);g.fillText(label,a+8,b)}}
 const nearest=list.find(e=>!e.cave&&!e.legacy)??list.find(e=>!e.cave)??list[0];if(nearest&&span<=256){const a=X(nearest.entry[0]),b=Z(nearest.entry[2]);if(a<6||a>506||b<6||b>506){const dx=a-256,dz=b-256,t=231/Math.max(Math.abs(dx),Math.abs(dz));g.fillStyle='#e0a1ff';g.beginPath();g.arc(256+dx*t,256+dz*t,6,0,Math.PI*2);g.fill();g.strokeStyle='#281932';g.stroke();}g.fillStyle='#e0a1ff';g.strokeStyle='#281932';g.lineWidth=3;const label='Nearest '+(nearest.cave?'cave stair':nearest.legacy?'archived gate':'labyrinth gate')+' '+Math.round(nearest.distance)+'m '+compass(nearest);g.strokeText(label,10,478);g.fillText(label,10,478)}g.restore()}
 return {active,deck,controls,draw,paint3:c=>paint(c,true),menu,surface,tick,directory,gates,migrate,scan}
})();globalThis.MaxxiaUWMap=UWMap;
