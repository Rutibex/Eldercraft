function geometryHall(message=''){
 const reg=MaxxiaEngine.registry,hit=MaxxiaEngine.aimSurface('solid',12);
 const target=hit?.kind==='voxel'&&MaxxiaEngine.blockState(hit.id);
 windowUI('objects','The mason’s yard',()=>button('Lantern dungeon',deepWindow)+button('Environment editor',authorWindow)+button('Puzzle vault',vaultWindow)+'<p>23 solid materials &nbsp; · &nbsp; 78 base forms &nbsp; · &nbsp; '+(reg.states.length-2).toLocaleString('en-CA')+' solid states</p>'+
  '<p>'+(message||(target?'In sight &nbsp; · &nbsp; '+geometryInfo(target):'Aim at a block to inspect its shape and weight.'))+'</p>'+
  '<p>Visit the burn court to test fire and water.</p>'+
  button('Field magic',magicTrials)+button('Demolition',demolitionPanel)+button('Support bridge',bridgePanel)+button('Thermal court',thermalPanel)+button('Buoyancy',buoyancyPanel)+button('Fire',firePanel)+button('Earthworks',earthPanel)+button('Caves',cavePanel)+button('Mountains',ridgePanel)+button('Shore',shorePanel)+button('Roads',roadsPanel)+button('Terrain',terrainPanel)+button('Mesh audit',meshAuditPanel)+button('Build range',()=>{try{MaxxiaEngine.buildJoinery('range');viewRange()}catch(e){geometryHall(e.message.replace(/[<>&]/g,''))}})+button('Visit range',()=>viewRange())+button('Check routes and cover',rangeReport)+'<br>'+
  button('Mesh workshop',()=>meshWorkshop())+button('Build ravine',()=>{try{MaxxiaEngine.buildJoinery('ravine');viewRavine()}catch(e){geometryHall(e.message.replace(/[<>&]/g,''))}})+button('Visit ravine',viewRavine)+'<br>'+
  button('Build guildhall',()=>{try{MaxxiaEngine.buildJoinery('guildhall');viewGuildhall()}catch(e){geometryHall(e.message.replace(/[<>&]/g,''))}})+button('Visit guildhall',viewGuildhall)+'<br>'+
  button('Build arcade',()=>{try{MaxxiaEngine.buildJoinery('arcade');viewArcade()}catch(e){geometryHall(e.message.replace(/[<>&]/g,''))}})+button('Visit arcade',viewArcade)+'<br>'+
  button('Build colonnade',()=>{try{MaxxiaEngine.buildJoinery('columns');viewColumns()}catch(e){geometryHall(e.message.replace(/[<>&]/g,''))}})+button('Visit colonnade',viewColumns)+'<br>'+
  button('Build slopes',()=>{try{MaxxiaEngine.buildJoinery(true);viewGrades()}catch(e){geometryHall(e.message.replace(/[<>&]/g,''))}})+
  button('Visit slopes',viewGrades)+button('Barrel test',gradeTrial)+'<br>'+
  button('Build hall',()=>{try{MaxxiaEngine.buildJoinery();viewHall()}catch(e){geometryHall(e.message.replace(/[<>&]/g,''))}})+
  button('Visit hall',viewHall)+'<br>'+
  button('Build exhibit',()=>{try{MaxxiaEngine.buildExhibit();viewExhibit()}catch(e){geometryHall('Keep the exhibit area clear. Existing samples are preserved.')}})+
  button('Visit yard',viewExhibit)+button('World work',()=>{play();openPlayerWork()})+back());
}
function viewRavine(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1174.5,5,1223.5],-Math.PI/2,.26);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
}
function viewGuildhall(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1181.5,5,1199.3],-1.33,.18);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
}
function viewArcade(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1209.5,5,1222],Math.PI,.22);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
}
function viewColumns(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1205.5,11,1183.55],-Math.PI/2,.22);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
}
function viewGrades(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1213,5,1226],0,.028);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
}
function viewHall(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1174.5,5,1185.3],-Math.PI/2,.048);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
}
function viewExhibit(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1225.5,5,1179.5],-Math.PI/2,-.14);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('F7 · Inspect geometry     J · Return');
}
function geometryInfo(row){
 const m=MaxxiaMaterials.measure(row.material,row.volume);
 return row.material+' '+row.shape.replaceAll('_',' ')+' · '+Number(row.volume.toFixed(4))+' m³ · '+Number(m.massKg.toFixed(2))+' kg · '+(m.work==null?'protected':Number(m.work.toFixed(2))+' work');
}
function constructionPicker(list){
 const engine=MaxxiaEngine,reg=engine.registry,current=reg.states[Number(engine.workOption('placeState'))];
 function select(title,items,selected){
  const label=document.createElement('label'),node=document.createElement('select');node.setAttribute('aria-label',title);
  label.textContent=title+' ';label.append(node);list.append(label);
  const groups=new Map();
  for(const k of items){
   const option=new Option(k.replaceAll('_',' '),k);
   if(title!=='Form'){node.add(option);continue}
   const id=reg.geometry[k].code;
   const name=id>=79?'Custom meshes':id>=66?'Geology':id<=14?'Building blocks':id<=27?'Slopes and stairs':id<=38?'Pillars and curves':
    id<=48?'Arches and vaults':id<=52||id>=64?'Roofs and gables':id<=55?'Windows':id<=60?'Mouldings':'Ornaments';
   if(!groups.has(name)){
    const group=document.createElement('optgroup');group.label=name;node.append(group);groups.set(name,group);
   }
   groups.get(name).append(option);
  }
  node.value=selected;return node;
 }
 const material=select('Material',reg.states.filter(b=>b.shape==='cube'&&b.solid&&MaxxiaMaterials.resolve(b.material).breakable).map(b=>b.material),current.material);
 const form=select('Form',Object.keys(reg.geometry).filter(k=>k!=='empty'),current.shape);
 const angle=select('Orientation',[],0),info=document.createElement('p');list.append(info);
 function apply(){
  const b=reg.compose(material.value,form.value,Number(angle.value));
  engine.setWorkOption('placeState',b.id);info.textContent=geometryInfo(b);
  if(b.geometryId>=39&&b.geometryId<=47)info.textContent+=b.shape.startsWith('great_arch')?' · Four cells wide. Stack shoulders on feet and fill the inner pair with crowns.':' · Pair opposing halves at the same height.';
  if(b.shape==='curved_wall')info.textContent+=' · Choose the centre corner. Four sections form a hollow ring.';
  if(b.geometryId>=49&&b.geometryId<=51)info.textContent+=' · Face uphill. Pair lower and upper pieces for a shallow roof.';
  if(b.geometryId>=64&&b.geometryId<=65)info.textContent+=' · Close a shallow roof end with a matched lower and upper pair.';
  if(b.geometryId>=66&&b.geometryId<=78)info.textContent+=b.shape==='stalactite'?' · Attach the wide end beneath a ceiling.':' · Rotate the rock to change its exposed faces.';
  if(b.geometryId>=53&&b.geometryId<=55)info.textContent+=' · Open frame. Add a glass panel in the next cell for glazing.';
  if(b.geometryId>=56&&b.geometryId<=61)info.textContent+=' · Face outward from the wall.';
  paintPlayerWork(performance.now(),true);
 }
 function rotateOptions(r){
  const g=reg.geometry[form.value];angle.replaceChildren();
  for(let i=0;i<g.count;i++)angle.add(new Option(authorFacing(g,i),i));
  angle.selectedIndex=r;angle.disabled=g.count===1;apply();
 }
 form.onchange=()=>rotateOptions(0);material.onchange=angle.onchange=apply;rotateOptions(current.orientation);
}
function viewRange(x=1174.5,z=1183.5,pitch=-.03){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([x,5,z],-Math.PI/2,pitch);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('F7 · Check routes and cover     J · Return');
}
function rangeReport(){
 const g=MB02.geometry(s,{live:true}),body={mode:'ground',radius:.27,height:1.7};
 const route=(x,z,y)=>{
  const a={x,y:5,z:1179.5},b={x,y,z};
  const path=MB02.navigation.path(g,'island',a,b,body,{native:true,budget:160,step:.5});
  return !path.ok?'No route within budget':path.expanded?'Detour · '+path.points.length+' waypoints':'Direct';
 };
 const lines=[['West ramp',route(1170.5,1175.5,6)],['East stairs',route(1178.5,1175.5,6)],['Centre wall',route(1174.5,1173.5,5)]];
 const cover=[['Open frame',1172.5],['Crossbars',1174.5],['Glass lane',1176.5]].map(([label,x])=>{
  const scoutHeight=1.48;
  const c=MaxxiaEngine.coverSamples([x,5+.65*scoutHeight,1178.5],[x,5,1173.5],1.8);
  // Exercise actual combat commitment without spawning enemies or spending player resources.
  const sim=MB03.createFixture(s,{geometry:g});
  sim.add({id:'debug:scout',mapId:'island',position:{x,y:5,z:1178.5},height:scoutHeight,abilities:['bow'],faction:'scout'});
  sim.add({id:'debug:mark',mapId:'island',position:{x,y:5,z:1173.5},height:1.8,faction:'mark'});
  const shot=sim.commit('debug:scout','bow','debug:mark');
  return [label,c.visible+'/3 visible · '+c.open+'/3 clear · '+(shot.ok?(c.aim?.[1]>6.4?'High shot ready':'Shot ready'):'Shot blocked'),x];
 });
 windowUI('objects','Northwest range',()=>'<p>Live routes for a 1.70 m tall creature with a 0.54 m footprint.</p>'+
 lines.map(([name,value])=>'<div>'+name+' &nbsp; · &nbsp; '+value+'</div>').join('')+
 '<p>A short scout checks three heights on a standing target. Glass allows sight but stops shots until broken.</p>'+
 cover.map(([label,result,x])=>'<div>'+button(label,()=>viewRange(x,1178.5,-.04))+' '+result+'</div>').join('')+
 '<p>Break or place blocks and run the check again.</p>'+button('West ramp',()=>viewRange(1170.5,1180.5,-.19))+button('East stairs',()=>viewRange(1178.5,1180.5,-.19))+button('Back to yard',()=>geometryHall()));
}

// Metrics are snapshots. Benchmark one isolated exhibit per frame so that
// switching screens cancels the job without touching the player's world.
function meshAuditPanel(){
 const engine=MaxxiaEngine,names=['Guildhall','Arcade','Colonnade','Slopes','Ravine','Range'];
 const ms=n=>n==null?'—':n.toFixed(2)+' ms',mib=n=>(n/1048576).toFixed(1),fmt=n=>n.toLocaleString('en-CA');
 const snap=engine.meshAudit();
 windowUI('objects','Architecture · Mesh audit',()=>
  '<p>Last view · '+fmt(snap.triangles)+' triangles · '+fmt(snap.draws)+' draw calls<br>'+
  'Terrain buffers · '+mib(snap.terrainBytes)+' / '+mib(snap.budget)+' MiB · Doors and ladders · '+Math.round(snap.architectureBytes/1024)+' KiB</p>'+
  '<div style="border-block:1px solid #947446;padding:8px 0">'+snap.count+' recent shaped jobs · '+snap.mode+' · Median '+ms(snap.median)+' · P95 '+ms(snap.p95)+
  '<br>Queued '+snap.queued+' · In flight '+snap.inflight+' · Ready '+snap.ready+' · Blocked '+snap.blocked+' · Errors '+snap.errors+'</div>'+
  '<p>Isolated exhibits · Median of five builds after warm-up</p>'+
  '<table style="width:100%;text-align:right;font-variant-numeric:tabular-nums"><thead><tr><th style="text-align:left">Site</th><th>Cells</th><th>Chunks</th><th>Triangles</th><th>KiB</th><th>Build</th></tr></thead><tbody id="meshAuditTable"></tbody></table>'+
  '<p id="meshAuditStatus" role="status">Preparing samples…</p>'+button('Refresh',meshAuditPanel)+button('Back to yard',()=>geometryHall())+back());
 const table=$('meshAuditTable'),status=$('meshAuditStatus');
 let i=0,samples=[];
 function step(){
  if(!table.isConnected||page!=='objects')return;
  try{
   const r=engine.measureExhibit(i);samples.push(r.ms);
   if(samples.length===6){
    const row=table.insertRow();
    for(const value of [names[i],r.cells,r.chunks,fmt(r.triangles),Math.round(r.bytes/1024),ms(samples.slice(1).sort((a,b)=>a-b)[2])])row.insertCell().textContent=value;
    row.cells[0].style.textAlign='left';i++;samples=[];
   }
   if(i===names.length){status.textContent='Complete · CPU mesh time excludes generation, upload and drawing.';return}
   status.textContent='Measuring '+names[i]+'…';requestAnimationFrame(step);
  }catch(error){status.textContent='Stopped · '+error.message}
 }
 requestAnimationFrame(step);
}

function visitMeadow(){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([1200.4,5,1214.8],Math.PI,-.19);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('F7 · Terrain     J · Return');
}
function terrainPanel(){
 const engine=MaxxiaEngine;
 let data;
 try{data=engine.meadow()}catch(e){geometryHall(e.message);return}
 let grid=data.grid??engine.meadowPreset('Summit'),selected=[5,3];
 let high=grid.some(r=>r.some(v=>v>8));
 const materials=engine.registry.states.slice(1,9);
 windowUI('objects','Continuous terrain',()=>'<div style="display:flex;gap:15px;flex-wrap:wrap;align-items:center"><div><canvas id="terrainView" width="380" height="162" style="display:block;width:min(380px,72vw);height:auto;background:#18191a;border:1px solid #93805b"></canvas>'+
 '<div id="terrainGrid" style="display:grid;grid-template-columns:repeat(10,1fr);gap:2px;margin-top:6px"></div></div>'+
 '<div style="flex:1;min-width:180px">11 × 7 metres · 2 chunks<p>Gold marks the chunk boundary. Select a corner to change its height.</p>'+
 '<div id="cornerRead"></div>'+button('Lower',()=>adjust(-1))+button('Raise',()=>adjust(1))+
 '<p><select id="terrainBase" aria-label="Surface material">'+materials.map(b=>'<option value="'+b.id+'">'+b.name+'</option>').join('')+'</select></p>'+
 ['Summit','Saddle','Spine','Rolling','Ridge','Level'].map(name=>button(name,()=>{grid=engine.meadowPreset(name);high=grid.some(r=>r.some(v=>v>8));draw()})).join('')+'</div></div>'+
 '<p id="terrainMessage" role="status"></p>'+button('Apply terrain',apply)+button('Visit meadow',visitMeadow)+button('Back to yard',()=>geometryHall()));
 const root=$('terrainGrid'),canvas=$('terrainView'),ctx=canvas.getContext('2d'),material=$('terrainBase'),msg=$('terrainMessage');
 material.value=data.base;material.onchange=draw;
 for(let j=1;j<=6;j++)for(let i=1;i<=10;i++){
  const el=document.createElement('button');
  el.style.cssText='margin:0;padding:1px;min-width:0;height:25px;font-size:14px;color:white';
  el.onclick=()=>{selected=[i,j];draw()};root.append(el);
 }
 function adjust(step){
  const [i,j]=selected;if(high)grid=engine.sculpt(grid,i,j,step);else grid[j][i]=Math.max(1,Math.min(8,grid[j][i]+step));draw();
 }
 function draw(){
  const [sx,sz]=selected;
  msg.textContent=high?'25 cm steps · Adjacent heights adjust to keep slopes connected.':'12.5 cm steps · Select Summit, Saddle or Spine to build higher.';
  $('cornerRead').textContent='X '+(1188+sx)+' · Z '+(1211+sz)+' · '+(grid[sz][sx]*12.5)+' cm';
  for(const [k,b] of Array.from(root.children).entries()){
   const i=k%10+1,j=Math.floor(k/10)+1,h=grid[j][i];
   b.textContent=high?h/2:h;b.setAttribute('aria-label','Corner '+i+' '+j+' level '+h);
   b.style.background='hsl('+(115-h*4)+' 33% '+(15+h*1.7)+'%)';
   b.style.border='1px solid '+(j===5?'#e2bc69':'#59503b');
   b.style.outline=i===sx&&j===sz?'2px solid white':'none';
  }
  ctx.clearRect(0,0,380,162);
  const point=(x,z)=>[94+24*x-11*z,36+10*z+4*x-3.6*grid[z][x]];
  const color=materials[+material.value-1].color;
  for(let z=0;z<7;z++)for(let x=0;x<11;x++){
   const p=[point(x,z),point(x+1,z),point(x+1,z+1),point(x,z+1)];
   const h=[grid[z][x],grid[z][x+1],grid[z+1][x+1],grid[z+1][x]];
   for(const [a,b,c] of h[0]+h[2]>=h[1]+h[3]?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]){
    ctx.beginPath();for(const k of [a,b,c])ctx.lineTo(...p[k]);ctx.closePath();
    ctx.fillStyle=color;ctx.fill();ctx.fillStyle='rgba(0,0,0,'+Math.max(0,Math.min(.72,.34+.05*(h[a]-h[c])))+')';ctx.fill();
    ctx.strokeStyle='#ffffff37';ctx.stroke();
   }
  }
  ctx.beginPath();for(let x=0;x<=11;x++)ctx.lineTo(...point(x,5));ctx.strokeStyle='#ffce68';ctx.stroke();
  ctx.beginPath();ctx.arc(...point(sx,sz),4,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();
 }
 function apply(){
  try{const n=engine.editMeadow(grid,+material.value);checkpoint();msg.textContent=n+' cells updated · Visit meadow to walk the surface.'}
  catch(e){msg.textContent=e.message}
 }
 draw();panel.scrollTop=0;
}

function roadsPanel(){
 const engine=MaxxiaEngine,info=engine.roadInfo();
 let current=info.current,choice=current>=0&&current!==null?current:0;
 windowUI('objects','North terrace · Roads',()=>'<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center"><canvas width="360" height="240" id="roadMap" style="width:min(360px,72vw);height:auto;border:2px solid #987644"></canvas><div style="flex:1;min-width:190px">'+
 '<p>Choose a route</p>'+info.plans.map((v,i)=>button(v.name,()=>{choice=i;draw()})).join('')+
 '<p id="roadDetails"></p><p>Level limestone pad<br>4 × 3 m · Elevation 12 m</p></div></div>'+
 '<p id="roadStatus" role="status"></p>'+button('Grade route',()=>build(false))+button('Build shelter',()=>build(true))+
 '<br>'+button('Walk road',()=>visit(0))+button('Walk path',()=>visit(1))+button('Visit pad',()=>visit(2))+button('Back to yard',()=>geometryHall()));
 const canvas=$('roadMap'),ctx=canvas.getContext('2d'),status=$('roadStatus');
 function draw(){
  const plan=info.plans[choice];
  $('roadDetails').textContent=plan.width+' m wide · '+plan.finish+' · branch to the south';
  status.textContent=current===null?'Unbuilt · Grade a route first.':current===-1?'Site altered · Existing edits protected.':'Installed · '+info.plans[current].name+' · Stand on the pad or outside the plot to regrade.';
  ctx.fillStyle='#435130';ctx.fillRect(0,0,360,240);
  for(let i=0;i<96;i++){ctx.fillStyle='rgba(12,21,10,'+(.06*(i%4))+')';ctx.fillRect((i%12)*30,Math.floor(i/12)*30,30,30)}
  function line(points,width,color){
   ctx.beginPath();for(const [x,z] of points)ctx.lineTo(30*x,30*z);
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  const route=plan.curve.map((v,i)=>[i,v]);
  line([[6,4],[6,5],[6.35,6],[7.06,7],[7.95,8]],37,'#b59865');
  line(route,plan.width*30+8,'#695744');line(route,plan.width*30,['#b9b6a9','#b18960','#979182'][choice]);
  ctx.fillStyle='#dfcfab';ctx.fillRect(120,30,120,90);
  ctx.fillStyle='#41311e';ctx.font='bold 17px Georgia';ctx.fillText('4 × 3 m',151,80);
  ctx.fillStyle='#f1deac';ctx.fillText('N ↑',12,25);
 }
 function build(shelter){
  try{
   const n=engine.buildRoad(choice,shelter);current=engine.roadInfo().current;checkpoint();draw();
   status.textContent=shelter?'Shelter built · 36 blocks.':info.plans[current].name+' · '+n+' cells updated. Walk road to visit.';
  }catch(e){status.textContent=e.message}
 }
 function visit(index){
  if(current===null||current<0){status.textContent='Build an intact route before visiting.';return}
  const plan=info.plans[current];
  const [pos,yaw,pitch]=[
   [[1185.55,12,1171+plan.curve[0]],.15,-.2],
   [[1192.68,12,1178.5],-2.02,-.12],
   [[1190.9,12,1173.2],1.32,-.34]
  ][index];
  cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
  engine.relocate(pos,yaw,pitch);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
  note('F7 · Roads     J · Return');
 }
 draw();panel.scrollTop=0;
}

function shorePanel(){
 const e=MaxxiaEngine,site=e.shoreInfo();
 function visit(x,z,yaw){
  try{
   if(!site.installed)e.buildShore();
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate([1210+x*21/32,5,1220+z],yaw,-.36);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
   note('F7 · Shore     J · Return');
  }catch(err){$('shoreState').textContent=err.message}
 }
 windowUI('objects','South cove · Shore',()=>'<div style="text-align:center"><canvas id="shoreMap" width="640" height="220" style="width:min(640px,70vw);height:auto;margin:auto;border:2px solid #987644"></canvas>'+
 '<p>Sand beach &nbsp; · &nbsp; Deep pool &nbsp; · &nbsp; Gravel banks &nbsp; · &nbsp; Shallow ford</p>'+
 '<p id="shoreState">'+(site.installed?'Cove ready.':'Choose a landing to shape the cove.')+' Walk forward to enter the water.</p>'+
 button('Beach',()=>visit(.55,5.5,0))+button('Riverbank',()=>visit(16,.45,1.35))+button('Ford',()=>visit(22,.45,Math.PI/2))+button('Back to yard',()=>geometryHall())+'</div>');
 const ctx=$('shoreMap').getContext('2d'),g=site.grid;
 for(let j=0;j<220;j++)for(let i=0;i<640;i++){
  const x=i*21/640|0,z=j/20|0,u=i*21/640-x,v=j/20-z,a=g[z][x],b=g[z][x+1],c=g[z+1][x+1],d=g[z+1][x];
  const h=(a+c>=b+d?(u>=v?a*(1-u)+b*(u-v)+c*v:a*(1-v)+c*u+d*(v-u)):u+v<=1?a*(1-u-v)+b*u+d*v:b*(1-v)+c*(u+v-1)+d*(1-u))/8+2;
  ctx.fillStyle=h<site.level-1.55?'#234965':h<site.level-.6?'#38768a':h<site.level?'#67a6a0':h<site.level+.35?(x<10?'#e2c88f':'#a59678'):'#667544';ctx.fillRect(i,j,1,1);
 }
 ctx.font='bold 19px Georgia';ctx.textAlign='center';ctx.shadowColor='#111';ctx.shadowBlur=4;ctx.fillStyle='#fff2c8';
 for(const [name,x,z] of [['Beach',55,115],['Deep pool',165,115],['Riverbank',326,32],['Ford',440,105]])ctx.fillText(name,x,z);
 panel.scrollTop=0;
}

function ridgePanel(){
 const e=MaxxiaEngine,{installed,grid,route}=e.ridgeInfo();
 const stops=[
  ['Trailhead',[1217.5,5,1189.5],0,.22],
  ['Cliff foot',[1210.5,5,1187.5],-.2,.31],
  ['Ore seam',[1216.3,5,1186],-.24,.58],
  ['High pass',[1228.5,11.5,1184.5],Math.PI,.27],
  ['Lookout',[1222.5,14,1184.5],.93,-.64]
 ];
 function visit([label,feet,yaw,pitch]){
  try{
   if(!installed)e.buildRidge();
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate(feet,yaw,pitch);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
   note(label+' · East ridge     J · Return');
  }catch(err){$('ridgeState').textContent=err.message}
 }
 windowUI('objects','East ridge · Mountains',()=>'<div style="display:flex;align-items:center;justify-content:center;gap:18px;flex-wrap:wrap"><canvas id="ridgeMap" width="312" height="288" style="width:min(312px,63vw);height:auto;border:2px solid #987644"></canvas><div style="max-width:300px"><p>Peak 16.5 m &nbsp; · &nbsp; Lookout 14 m</p><p>Follow the gravel east. Turn left at each bend to reach the lookout.</p><p>Look for a rusty ore seam between the pale limestone and dark slate.</p><p id="ridgeState">'+(installed?'The trail is open.':'Choose a visit to raise the ridge.')+'</p></div></div><p>'+stops.map(t=>button(t[0],()=>visit(t))).join('')+button('Back to yard',()=>geometryHall())+'</p>');
 const ctx=$('ridgeMap').getContext('2d');
 for(let j=0;j<288;j++)for(let i=0;i<312;i++){
  const x=i/24|0,z=j/24|0,u=i/24-x,v=j/24-z,a=grid[z][x],b=grid[z][x+1],c=grid[z+1][x+1],d=grid[z+1][x];
  const h=(a+c>=b+d?(u>=v?a*(1-u)+b*(u-v)+c*v:a*(1-v)+c*u+d*(v-u)):u+v<=1?a*(1-u-v)+b*u+d*v:b*(1-v)+c*(u+v-1)+d*(1-u));
  ctx.fillStyle=['#52653f','#727c4e','#8b8256','#9b734e','#966346','#7e5244','#606071','#777783','#97959a','#b4ab9a','#d8cdb3','#fff2cc'][h/8|0];ctx.fillRect(i,j,1,1);
 }
 ctx.lineWidth=4;ctx.strokeStyle='#ffe08d';ctx.beginPath();for(const [x,z] of route)ctx.lineTo(x*24,z*24);ctx.stroke();
 ctx.font='bold 16px Georgia';ctx.shadowBlur=5;ctx.shadowColor='#000';ctx.fillStyle='#fff3cc';
 for(const [s,x,y] of [['Trailhead',8,251],['Pass',239,115],['Lookout',53,98],['N ↑',274,23]])ctx.fillText(s,x,y);
 panel.scrollTop=0;
}

function cavePanel(){
 const e=MaxxiaEngine,site=e.caveInfo();
 function visit([label,feet,yaw,pitch]){
  try{
   if(!site.open)e.buildCave();
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate(feet,yaw,pitch);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
   note(label+' · Hollow Hill     J · Return');
  }catch(err){$('caveState').textContent=err.message}
 }
 windowUI('objects','Hollow Hill · Caves',()=>'<div style="text-align:center"><canvas id="caveMap" width="620" height="248" style="width:min(620px,70vw);height:auto;margin:auto;border:2px solid #987644"></canvas>'+
 '<p>Descend the limestone ramp. Turn left for ore or right for the stone pillar.</p>'+
 '<p id="caveState">'+(site.open?'The passage is open.':'Choose a stop to open the hillside.')+'</p>'+
 site.stops.map(t=>button(t[0],()=>visit(t))).join('')+button('Back to yard',()=>geometryHall())+'</div>');
 const ctx=$('caveMap').getContext('2d');
 ctx.fillStyle='#29231e';ctx.fillRect(0,0,620,248);
 ctx.beginPath();ctx.moveTo(255,248);ctx.lineTo(255,136);
 ctx.bezierCurveTo(204,113,192,150,149,166);ctx.bezierCurveTo(13,190,9,42,112,49);ctx.bezierCurveTo(185,37,196,103,244,71);
 ctx.bezierCurveTo(297,43,316,103,369,67);ctx.bezierCurveTo(475,-19,636,71,551,158);ctx.bezierCurveTo(467,214,389,161,344,141);ctx.lineTo(300,143);ctx.lineTo(300,248);
 ctx.closePath();ctx.moveTo(480,112);ctx.arc(461,112,19,0,Math.PI*2);
 ctx.fillStyle='#806c50';ctx.fill('evenodd');ctx.strokeStyle='#caac71';ctx.lineWidth=3;ctx.stroke();
 ctx.font='bold 19px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff0c5';ctx.shadowColor='#000';ctx.shadowBlur=5;
 for(const [name,x,z] of [['West grotto',121,112],['Fork',277,109],['Pillar hall',465,77],['Entrance',366,220],['N ↑',584,29]])ctx.fillText(name,x,z);
 panel.scrollTop=0;
}

const earthTool={x:1175,z:1176,radius:3,steps:3,mode:'dig'};
function soilReport(r){
 return r.count+' cells · Cut '+r.cut.toFixed(2)+' m³ · Fill '+r.fill.toFixed(2)+' m³';
}
function fieldEarth(mode){
 const e=MaxxiaEngine,h=e.aimSurface('solid',12);
 if(h?.kind!=='voxel'||h.normal[1]<.25)return note('Aim at open ground within 12 m.');
 try{
  const result=e.editEarth({...earthTool,mode,x:Math.round(h.position[0]),z:Math.round(h.position[2])});
  checkpoint();note(soilReport(result));
 }catch(err){note(err.message)}
}
function earthPanel(){
 const t=earthTool,e=MaxxiaEngine;
 const modes=[['dig','Dig'],['fill','Fill'],['smooth','Smooth'],['level','Level'],['trench','Trench']];
 windowUI('objects','Northwest field · Earthworks',()=>'<div style="display:flex;justify-content:center;gap:15px;align-items:center;flex-wrap:wrap">'+
 '<canvas id="soilMap" width="288" height="360" style="width:min(288px,60vw);height:auto;cursor:crosshair;border:2px solid #ac8a50"></canvas>'+
 '<div style="width:355px;max-width:100%"><div id="soilTools">'+modes.map(([m,label])=>button(label,()=>{t.mode=m;draw()})).join('')+'</div>'+
 '<p><label>Radius <select id="soilRadius">'+[1,2,3,4].map(i=>'<option value="'+i+'">'+i+' m</option>').join('')+'</select></label> &nbsp; <label>Depth <select id="soilDepth">'+[1,2,3,4].map(i=>'<option value="'+i+'">'+i*25+' cm</option>').join('')+'</select></label></p>'+
 '<p id="soilPoint"></p><p id="soilPreview"></p>'+button('Apply brush',()=>edit(t))+button('Undo',()=>edit('undo'))+button('Redo',()=>edit('redo'))+
 '<p id="soilStatus" role="status">Select a point. Each unit is 25 cm.</p>'+button('Walk field',visit)+button('Back to yard',()=>geometryHall())+
 '<p>Map units = 25 cm · × protected<br>While walking, aim at grass. [ digs, ] fills and backslash smooths.</p></div></div>');
 const map=$('soilMap'),ctx=map.getContext('2d');
 for(const [key,id] of [['radius','soilRadius'],['steps','soilDepth']]){
  const select=$(id);select.value=t[key];select.onchange=()=>{t[key]=+select.value;draw()};
 }
 map.onclick=ev=>{
  const b=map.getBoundingClientRect();
  t.x=1169+Math.min(11,Math.max(0,Math.floor((ev.clientX-b.left)*12/b.width)));
  t.z=1169+Math.min(14,Math.max(0,Math.floor((ev.clientY-b.top)*15/b.height)));draw();
 };
 function edit(op){
  try{const result=e.editEarth(op);checkpoint();$('soilStatus').textContent='Applied · '+soilReport(result)}
  catch(err){$('soilStatus').textContent=err.message}
  draw();
 }
 function draw(){
  const g=e.earthGrid(),h=g[t.z-1169][t.x-1169];
  Array.from($('soilTools').querySelectorAll('button')).forEach((b,i)=>b.style.outline=modes[i][0]===t.mode?'2px solid #ffc653':'');
  $('soilPoint').textContent='X '+t.x+' · Z '+t.z+' · '+(h===null?'Protected':(h>0?'+':'')+(h/4).toFixed(2)+' m from grade');
  let points=[];try{const preview=e.previewEarth(t);points=preview.points;$('soilPreview').textContent='Preview · '+soilReport(preview)}
  catch(err){$('soilPreview').textContent=err.message}
  ctx.textAlign='center';ctx.font='bold 12px Georgia';
  g.forEach((row,j)=>row.forEach((v,i)=>{
   ctx.fillStyle=v===null?'#393534':v<0?'hsl(26 42% '+(53+4*v)+'%)':'hsl(85 29% '+(31+4*v)+'%)';
   ctx.fillRect(i*24,j*24,24,24);ctx.fillStyle='#fff2cd';
   ctx.fillText(v===null?'×':v===0?'·':(v>0?'+':'')+v,i*24+12,j*24+16);
  }));
  const a=12+24*(t.x-1169),b=12+24*(t.z-1169);
  ctx.strokeStyle='#ffdf82';ctx.lineWidth=2;ctx.beginPath();
  ctx.lineWidth=1;
  for(const [x,z] of points)ctx.strokeRect((x-1169)*24+1,(z-1169)*24+1,22,22);
  ctx.lineWidth=2;ctx.strokeStyle='white';ctx.strokeRect(a-10,b-10,20,20);
 }
 function visit(){
  const x=1178.5,z=1183.5,hit=e.floorSurface([x,8,z],6);
  if(!hit?.support||!e.clearAt(hit.position,1.75)){$('soilStatus').textContent='Clear the south approach first.';return}
  cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
  e.relocate(hit.position,-2.04,-.39);syncVoxelPlayer();meResolveSpawn();play();checkpoint();note('[ Dig   ] Fill   Backslash smooth   F7 Earthworks   J Return');
 }
 draw();panel.scrollTop=0;
}

let collapseWorld;
function recordLoss(rows){
 const e=MaxxiaEngine;
 if(!collapseWorld||!e.isVeyr()||e.structureBusy())return;
 for(const [x,y,z] of rows)masonryWorld?.rows.delete(MaxxiaFire.key([x,y,z]));
 collapseWorld.note(rows.filter(([,y,,id,old])=>old&&e.blockState(old).solid&&!e.blockState(old).corners&&(!id||!e.blockState(id).solid)));
}
function tickStructure(dt){
 const c=collapseWorld,e=MaxxiaEngine;
 if(!c||s.loc!=='island'||!e.isVeyr())return;
 e.structureBind(recordLoss);
 if((!c.pending.size&&!c.falling.length)||e.structureBusy())return;
 c.delay=Math.max(0,c.delay-dt);if(c.delay>0)return;
 try{
  if(c.pending.size){
   const before=[...c.pending.values()].map(([x,y,z,id])=>[x,y,z,e.blockState(id)]);
   const lost=MaxxiaStructure.lost(before,e.structureRead,e.structureTouch);
   c.pending.clear();
   const all=new Map([...c.falling,...lost].map(row=>[String(row.slice(0,3)),row]));
   c.falling=[...all.values()].slice(0,256);
   if(lost.length){c.count=lost.length;c.delay=.44;note('Support lost · '+lost.length+' blocks giving way');return}
  }
  const step=MaxxiaStructure.fall(c.falling,e.structureRead,e.structureTouch,e.structureBlocked);
  if(step.writes.length){
   e.structureWrite(step.writes,true);
   // Move fire and temperature ownership in the same bottom-up order as the voxels.
   for(const [x,y,z,id] of step.next){
    const from=MaxxiaFire.key([x,y+1,z]),to=MaxxiaFire.key([x,y,z]);
    masonryWorld.move(from,to,id);
    for(const map of [thermalWorld.rows,fireWorld.rows]){
     const row=map.get(from);map.delete(to);map.delete(from);
     if(row?.tag===String(id)){row.id=to;map.set(to,row)}
    }
   }
   for(const [x,y,z] of step.next.slice(0,6))MC10.debris([x+.5,y+.2,z+.5],'dust','');
   motionWorld.terrainChanged();
  }
  const wasBlocked=c.blocked;
  c.blocked=step.stopped.length>0;
  c.falling=step.next.concat(step.stopped);
  c.delay=step.next.length?.27:c.blocked?.5:0;
  if(c.blocked&&!wasBlocked)note('Move clear · occupied landing');
  if(!wasBlocked||!c.blocked||step.next.length)checkpoint();
 }catch(err){c.falling=[];c.blocked=false;c.pending.clear();note('Collapse cancelled · '+err.message)}
}
function bridgeCells(){
 const reg=MaxxiaEngine.registry,rows=[];
 for(let x=1220;x<=1228;x++){
  if(x%4===0)for(let y=5;y<=7;y++)rows.push([x,y,1176,reg.compose(x===1224?'timber':'limestone',x===1224?'post':'pillar').id]);
  rows.push([x,8,1176,reg.compose('planks','cube').id]);
  if(x%2===0)rows.push([x,9,1176,reg.compose('brick','cube').id]);
 }
 return rows;
}
function bridgeReset(){
 const e=MaxxiaEngine,c=collapseWorld,plan=bridgeCells(),changes=[];
 if(c.falling.length||c.pending.size)throw Error(c.blocked?'Clear the occupied landing first.':'Wait for the current support check to finish.');
 for(let x=1220;x<=1228;x++)for(let y=5;y<=9;y++){
  const p=[x,y,1176],id=plan.find(r=>r[0]===x&&r[1]===y)?.[3]||0,old=e.structureRead(p).id;
  if(fireWorld.rows.get(MaxxiaFire.key(p))?.lit)throw Error('Douse the bridge before rebuilding.');
  if(old===id)continue;
  if(old&&(!c.court||!plan.some(r=>r[0]===x&&r[1]>=y&&r[3]===old)))throw Error('Clear other blocks from the bridge first.');
  if(id&&e.structureBlocked(p,id))throw Error('Clear the bridge before rebuilding.');
  changes.push([...p,id]);
 }
 if(changes.length)e.structureWrite(changes,true);
 for(const [x,y,z] of changes){const k=MaxxiaFire.key([x,y,z]);thermalWorld.rows.delete(k);fireWorld.rows.delete(k)}
 c.court=true;c.count=0;motionWorld.terrainChanged();
}
function bridgeTrial(){
 const e=MaxxiaEngine,posts=bridgeCells().filter(([x,y])=>x===1224&&y<8);
 if(!collapseWorld.court||posts.some(r=>e.structureRead(r.slice(0,3)).id!==r[3]))throw Error('Rebuild the bridge first.');
 e.structureBind(recordLoss);e.structureWrite(posts.map(([x,y,z])=>[x,y,z,0]));
}
function bridgePanel(){
 function run(mode){
  try{
   const e=MaxxiaEngine;
   if(mode==='reset'||!collapseWorld.court)bridgeReset();
   if(mode==='drop')bridgeTrial();
   cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
   e.relocate([1224.5,5,1169.9],Math.PI/2,.11);syncVoxelPlayer();meResolveSpawn();play();checkpoint();
   note('Comma · Release centre post     Shift + period · Inspect     J · Return');
  }catch(err){$('bridgeError').textContent=err.message}
 }
 windowUI('objects','Support bridge',()=>'<p>Two stone piers and a timber post carry a nine-metre span. Planks can reach two cells beyond a bearing. Release the middle post and watch the central deck drop with its brick load.</p><p>Press Comma beside the bridge to release the post or use period to damage one construction block within reach. Shift + period inspects support. Rebuild clears fallen bridge pieces in the test bay.</p><p id="bridgeError"></p>'+button('Visit bridge',()=>run('visit'))+button('Release post',()=>run('drop'))+button('Rebuild bridge',()=>run('reset'))+button('Back',()=>geometryHall()));
 panel.scrollTop=0;
}
function nearBridge(){return collapseWorld?.court&&s.loc==='island'&&Math.hypot(s.x-1224.5,s.y-1176.5)<8}
function structuralAction(trial){
 const e=MaxxiaEngine;
 if(s.loc!=='island'||!e.isVeyr())return;
 try{
  if(trial){if(!nearBridge())return note('Visit the support bridge first.');bridgeTrial()}
  else{
   const h=e.aimSurface('solid',8);
   if(h?.kind!=='voxel'||!MaxxiaStructure.inside(h.cell)||h.cell[1]<5)throw Error('Aim at an above-ground construction block.');
   const b=e.blockState(h.id);
   if(keys.has('ShiftLeft')||keys.has('ShiftRight')){
    const graph=MaxxiaStructure.survey([h.cell],e.structureRead,e.structureTouch);
    if(!graph)return note('Outside local survey limits.');
    const node=graph.get(String(h.cell));
    return note(b.material+' · '+(!node||!Number.isFinite(node.span)?'No bearing found':node.span?'Supported across '+node.span+' cell(s)':'Direct bearing')+' · '+graph.size+' cells checked');
   }
   if(b.corners||!b.solid||b.material==='wardstone')throw Error('Protected terrain or material.');
   return strikeBlock(h);
  }
  checkpoint();
 }catch(err){note(err.message)}
}
function bridgeLabel(){
 if(!nearBridge())return '';
 const c=collapseWorld;
 return '\nSUPPORT BRIDGE · Comma release\n'+(c.blocked?'Clear the landing':c.pending.size?'Checking load paths':c.falling.length?c.falling.length+' unsupported blocks':c.count?c.count+' blocks lost support':'Plank reach · 2 cells');
}

// ME48 keeps the working plan separate from the live simulation.
let authorDraft,authorOrigin,authorLayer=0,authorBackup;
function authorWindow(){
 if(page!=='play'&&page!=='objects'||s?.loc!=='island'){note('Enter the grounds first.');return}
 const A=MaxxiaAuthor,e=MaxxiaEngine,r=e.registry,key='maxxia-plan-1';
 const hit=e.aimSurface('selectable',12),aim=hit?.objectId&&meObjects.get(hit.objectId);
 const clamp=n=>Math.min(1231,Math.max(1169,Math.floor(n)));
 const origin=()=>[clamp(s.x+5*Math.cos(s.a)),5,clamp(s.y+5*Math.sin(s.a))];
 authorOrigin??=origin();
 let initial='';
 if(!authorDraft){
  authorDraft=new A.Draft();
  try{const raw=localStorage.getItem(key);if(raw)authorDraft.cells=A.validate(JSON.parse(raw),r)}
  catch{initial='Saved draft unavailable. Import a compatible plan.'}
 }
 const draft=authorDraft;
 const opts=a=>a.map(x=>'<option>'+esc(x)+'</option>').join('');
 const field=(id,n,step=1)=>'<input type="number" id="ed'+id+'" step="'+step+'" value="'+n+'">';
 const act=(label,f)=>button(label,()=>safe(f));
 const target=aim?aim.name+' · '+aim.id+' · '+aim.massKg+' kg · '+aim.position.join(', '):
 hit?.kind==='voxel'?hit.cell.join(', ')+' · '+geometryInfo(e.blockState(hit.id)):'No target in reach';
 windowUI('objects','Environment editor',()=>`
 <style>
 #ed48{font:15px/1.35 Georgia,serif;color:#efd6a0}
 #ed48 select,#ed48 input{background:#201e1b;color:#ffdf9a;border:1px solid #957248;padding:4px;font:inherit;max-width:148px}
 #ed48 input{width:67px}#ed48 button{font:inherit;padding:4px 7px;min-width:0;margin:2px}
 #ed48 .tools{display:flex;flex-wrap:wrap;gap:12px;align-items:start;margin:8px 0}
 #ed48 label{display:block;margin:5px 0}#ed48 small{color:#c9b891}
 #edGrid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;width:min(295px,75vw);background:#110f10;padding:4px}
 #edGrid button{border:1px solid #504435;margin:0;padding:0;background:#282521;color:#b5a583;height:32px;font:bold 13px monospace}
 #edGrid button.block{background:#715035;color:#ffe0a6}
 #edGrid button.prop{background:#235451;color:#b4fff0}
 #edGrid button.live{background:#454047;color:#c7c1d1}
 #edGrid button.bad{background:#802e28;color:white}
 #edGrid button:hover,#edGrid button:focus{outline:2px solid #ffd370;z-index:1}
 #edStatus{white-space:pre-line;color:#ffe8b0;min-height:24px}
 </style><section id="ed48">
 <small>Crosshair · ${esc(target)}</small><br>
 Centre X ${field('X',authorOrigin[0])} Y ${field('Y',authorOrigin[1])} Z ${field('Z',authorOrigin[2])}
 ${act('Ahead',()=>move(origin()))}${act('Find site',findSite)}${act('Above target',()=>{if(!hit?.cell)throw Error('Aim at a voxel.');const [x,y,z]=hit.cell;move([x,y+1,z])})}
 <div class="tools"><div>North ↑ · layer <select id="edLayer">${opts([0,1,2,3,4,5,6,7])}</select>
 <div id="edGrid"></div><small>× existing · gold blocks · teal props · red conflict</small></div>
 <div>Brush <select id="edMode">${opts(['Block','Prop','Erase','Inspect'])}</select>
 <div id="edBlock"><label>Material <select id="edMat">${opts(A.materials(r))}</select></label>
 <label>Form <select id="edShape">${opts(Object.keys(r.geometry).filter(k=>k!=='empty'))}</select></label>
 <label>Orientation <select id="edRot"></select></label></div>
 <div id="edProp" hidden><label>Object <select id="edType">${opts(Object.keys(A.modes))}</select></label>
 <label>Offset X ${field('DX',0,.05)} Z ${field('DZ',0,.05)}</label>
 <label>Yaw ° ${field('Yaw',0,15)}</label><small>Offsets within ±0.49 m</small></div>
 ${act('Undo',()=>step(false))}${act('Redo',()=>step(true))}<br>
 ${act('Pavilion',()=>edit(A.sample()))}${act('Clear draft',()=>edit([]))}<br>
 ${act('Copy blocks here',capture)}<br>${act('Export plan',download)}${act('Import plan',()=>el('File').click())}
 <input hidden id="edFile" type="file" accept=".json">
 </div></div>
 <div id="edStats"></div><div id="edStatus" role="status"></div>
 ${act('Check site',()=>check())}${act('Build in world',build)}${act('Restore before build',restore)}
 ${act('Save audit',()=>status(verifyEnvironment()))}${button('Object register',()=>meRegister())}${button('Back',()=>geometryHall())}
 <br><small>Undo edits the draft. Restore rewinds the entire session to the last build. F9 saves the world.</small></section>`);
 const el=id=>$('ed'+id),val=id=>el(id).value,num=id=>el(id).valueAsNumber,status=t=>el('Status').textContent=t;
 function safe(f){try{f()}catch(err){status(err.message)}}
 function anchor(){
  const a=['X','Y','Z'].map(num);
  if(!a.every(Number.isInteger)||!MaxxiaStructure.inside(a)||a[1]<5)throw Error('Centre must be inside the grounds, Y 5–18.');
  return authorOrigin=a
 }
 function move(a){['X','Y','Z'].forEach((k,i)=>el(k).value=a[i]);paint()}
 function rotations(){
  const g=r.geometry[val('Shape')];
  el('Rot').innerHTML=Array.from({length:g.count},(_,i)=>'<option value="'+i+'">'+esc(authorFacing(g,i)??i)+'</option>').join('');
  el('Rot').value=0
 }
 function paint(bad=new Set()){
  const a=anchor(),grid=el('Grid');grid.replaceChildren();status('');
  let count=0;
  for(let z=-3;z<=3;z++)for(let x=-3;x<=3;x++){
   const loc=[x,authorLayer,z],p=loc.map((n,i)=>n+a[i]),id=loc.join();
   const row=draft.cells.find(q=>q.slice(0,3).join()===id),b=document.createElement('button');
   const old=MaxxiaStructure.inside(p)?e.structureRead(p):null;
   b.type='button';b.className=bad.has(id)?'bad':row?.[3]||(old?.id===0?'':'live');
   b.textContent=row?(row[3]==='prop'?row[4]:row[5]).slice(0,2).toUpperCase():old?.id===0?(x||z?'·':'+'):'×';
   b.title=p.join(', ')+' · '+(row?row.slice(4).join(' '):old?.id?old.name:'Empty');
   b.onclick=()=>safe(()=>{
    const mode=val('Mode');
    if(mode==='Inspect'){status((b.title||b.dataset.mxTip||'')+' · World '+(old?.id?geometryInfo(old):'empty'));return}
    const rows=draft.cells.filter(q=>q!==row);
    if(mode==='Block')rows.push([...loc,'block',val('Mat'),val('Shape'),+val('Rot')]);
    if(mode==='Prop')rows.push([...loc,'prop',val('Type'),num('DX'),num('DZ'),num('Yaw')]);
    edit(rows)
   });
   grid.append(b);if(row)count++
  }
  el('Stats').textContent='Y '+(a[1]+authorLayer)+' · '+count+' on layer · '+draft.cells.length+' total · '+draft.past.length+' undo steps';
 }
 function persist(){
  paint();try{localStorage.setItem(key,JSON.stringify(A.encode(draft.cells)))}catch{status('Draft only in memory. Export a copy.')}
 }
 function edit(rows){anchor();draft.edit(rows,r);persist()}
 function step(redo){anchor();draft.step(redo);persist()}
 function capture(){
  const a=anchor(),rows=[],allowed=A.materials(r);
  for(let y=0;y<8;y++)for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++){
   const p=[x+a[0],y+a[1],z+a[2]];
   if(!MaxxiaStructure.inside(p))continue;
   const b=e.structureRead(p);
   if(b.solid&&!b.corners&&allowed.includes(b.material))rows.push([x,y,z,'block',b.material,b.shape,b.orientation])
  }
  if(!rows.length)throw Error('No eligible blocks here.');
  edit(rows);status('Copied '+rows.length+' blocks. Change the centre to place a copy.')
 }
 function download(){
  const a=document.createElement('a');a.download='Maxxia-plan.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(A.encode(draft.cells),null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 function findSite(){
  if(!draft.cells.length)throw Error('Choose a plan first.');
  const start=anchor();
  for(let distance=1;distance<=12;distance++){
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
    const a=[start[0]+distance*dx,5,start[2]+distance*dz];
    if(a[0]<1172||a[0]>1228||a[2]<1172||a[2]>1228)continue;
    if(!draft.cells.every(([x,y,z])=>y||e.structureRead([a[0]+x,4,a[2]+z]).solid))continue;
    const plan=inspect(a);
    if(!plan.issues.length){move(a);check();return}
   }
  }
  throw Error('No clear nearby site found. Try another centre.');
 }
 function inspect(a){
  if(e.structureBusy()||collapseWorld.pending.size||collapseWorld.falling.length)throw Error('Wait for active work or collapse to finish.');
  meIndex();
  const [l,h]=e.bodyBox();
  return A.prepare(draft.cells,a,e,meScene,(lo,hi)=>lo.every((n,i)=>n<h[i]&&hi[i]>l[i])||meCollisions.region(lo,hi).length);
 }
 function check(){
  const plan=inspect(anchor());
  paint(plan.bad);
  status(plan.issues.length?plan.issues.slice(0,4).join('\n'):'Clear · '+plan.blocks.length+' blocks · '+plan.count+' props · '+plan.mass.toFixed(1)+' kg');
  return plan
 }
 function build(){
  const plan=check();if(plan.issues.length)return;
  const before=JSON.stringify(combinedSave(MB01.serializable(s)));
  const objects=meBuild(meObjects.save(),s.inventoryState,undefined,plan.next);
  if(plan.blocks.length)e.structureWrite(plan.blocks);
  authorBackup={before,scene:plan.next};meScene=plan.next;meObjects=objects;meRefresh();checkpoint();play();note('Built '+draft.cells.length+' pieces · F7 to edit')
 }
 function restore(){
  if(authorBackup?.scene!==meScene)throw Error('No matching build in this session.');
  if(!confirm('Rewind all game progress since the last build?'))return;
  if(!load(authorBackup.before))throw Error('Restore rejected.');
  authorBackup=null;checkpoint()
 }
 el('File').onchange=async event=>{
  const file=event.target.files[0];event.target.value='';if(!file)return;
  if(file.size>131072)return status('Plan exceeds 128 KiB.');
  try{const data=JSON.parse(await file.text());if(event.target.isConnected)edit(A.validate(data,r))}
  catch(err){if(event.target.isConnected)status(err.message)}
 };
 el('Mat').value='limestone';el('Shape').value='cube';rotations();el('Shape').onchange=rotations;
 el('Mode').onchange=()=>{el('Prop').hidden=val('Mode')!=='Prop';el('Block').hidden=val('Mode')!=='Block'};
 el('Layer').value=authorLayer;el('Layer').onchange=()=>safe(()=>{authorLayer=+val('Layer');paint()});
 for(const id of ['X','Y','Z'])el(id).onchange=()=>safe(()=>paint());
 panel.scrollTop=0;safe(()=>{paint();status(initial)})
}
function authorFacing(g,i){
  const levels=['Lower','Upper'],spans=['Low X','Low Z','Middle X','Middle Z','High X','High Z'];
  const facing=['East','South','West','North'];
  const centred=['Centre'],axis=['North–south','East–west'];
  const labels={ridge_cap:axis,window_frame:['East–west','North–south'],cross_window:['East–west','North–south'],oculus:['East–west','North–south'],finial:centred,chimney_pot:centred,curved_wall:['NW','NE','SE','SW'],cylinder:centred,pillar:centred,slim_pillar:centred,round_base:centred,capital:centred,drum:levels,
   half_column:['South','West','North','East'],quarter_column:['SW','NW','NE','SE'],rounded_corner:['NE','SE','SW','NW'],
   round_beam:axis,round_coping:axis,ridge:['North–south','East–west'],valley:['North–south','East–west'],slab:levels,thick_slab:levels,quarter_slab:['Bottom','Lower middle','Upper middle','Top'],
   beam:spans,joist:spans,slim_post:['Centre'],post:['Centre'],corner_post:['NW','NE','SE','SW'],
   panel:['West','North','East','South','Centre Z','Centre X'],plate:['Bottom','Middle','Top']};
  return g.code===78?facing[i]:g.code>=66?i*90+"°":labels[g.name]?.[i]??(g.code>=15||['ramp','stair'].includes(g.name)?facing[i]:i*90+'°');
}
