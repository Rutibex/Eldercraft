let circuit;
function initCircuit(scene,data){
 const c=new MaxxiaSensors.Circuit(data);
 if(data===undefined)for(const [key,x,z,mode] of [['barrel',1219,1215.5,'mesh'],['chest',1221.5,1215.5,'directional'],['book',1220.23,1215.5,'horizontal']]){
  const o=scene.spawn(key,x,5,z);scene.transform(o.seq,o.position,[0,0,0],mode);
 }
 return c;
}
function nearSensors(){return s?.loc==='island'&&Math.hypot(s.x-1221.5,s.y-1216)<7}
function visitSensors(i=0){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([MaxxiaSensors.pads[i],5,1213.6],Math.PI/2,-.58);
 syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('G · Move load     Shift + T · Set thresholds     J · Return');
}
// Reuse candidates only while the support ledger is unchanged and no body is moving.
// Includes the gate sweep as well as both plate banks and the upper dungeon.
let lastLedger,nearbyLoads;
function sensorBodies(ledger){
 const moving=motionWorld.active.size||!!grip;
 if(!moving&&ledger===lastLedger)return nearbyLoads;
 const rows=[];
 for(const b of motionWorld.bodies.values()){
  if(b.p[2]+b.radius[1]<1178||b.p[2]-b.radius[1]>1227)continue;
  if(b.p[1]<10){
   if(b.p[0]+b.radius[0]<1218||b.p[2]+b.radius[1]<1214)continue;
  }else if(b.p[0]-b.radius[0]>1202||b.p[0]+b.radius[0]<1199||b.p[2]-b.radius[1]>1181)continue;
  rows.push(b)
 }
 lastLedger=moving?null:ledger;nearbyLoads=rows;return rows
}
function sense(dt){
 if(!circuit||!motionWorld||!s)return;
 // Away from the gate, poll idle loads less often. A moving body still
 // updates each simulation frame and changing settings forces a sample.
 circuit.elapsed=(circuit.elapsed||0)+dt;
 const near=nearSensors()||!!(circuit.vault&&s.loc==='island'&&Math.hypot(s.x-1224.5,s.y-1226)<8);
 if(dt&&!near&&!grip&&!motionWorld.active.size&&circuit.elapsed<.2)return;
 dt=circuit.elapsed;circuit.elapsed=0;
 const pos=MaxxiaEngine.position();
 const held=grip&&!grip.drag?motionWorld.bodies.get(grip.key)?.massKg||0:0;
 const player=near?{feet:pos.feet,grounded:pos.grounded,kg:70+invWeight('bag')/1000+held}:null;
 const before=circuit.open;
 const loads=motionWorld.loads(),bodies=sensorBodies(loads),v=circuit.vault,changed=v?.sample(bodies,loads,player);
 if(v?.message){note(v.message);v.message=null}
 const opened=circuit.deep?.sample(bodies,loads,p=>MaxxiaEngine.structureRead(p),fireWorld.rows);
 if(opened){note(opened);cue("confirm")}
 if(circuit.sample(bodies,loads,player,dt)||changed||opened){
  meLastProps=-1;meRefresh();
  if(opened)checkpoint();
  if(nearSensors()&&before!==circuit.open){cue('confirm');note(circuit.open?'Weigh gate rises':'Weigh gate closes')}
 }
}
function plateReadout(){
 return '\nWEIGH GATE   ·   '+(circuit.blocked?'HELD CLEAR':circuit.open?'OPEN':'SHUT')+'   /   '+(circuit.all?'ALL':'ANY')+
 circuit.kg.map((n,i)=>'\n'+'ABC'[i]+'   '+(circuit.active[i]?'ON   ':'off   ')+massLabel(n)+' / '+massLabel(circuit.limits[i])).join('') +controlReadout()+'\nShift + T   Settings     J   Leave';
}
function plateWindow(){
 windowUI('objects','Weigh gate · Pressure plates',()=>'<p>Set each threshold in kilograms (0.01–500). The gate waits for the doorway to clear before closing.</p>'+
 circuit.limits.map((n,i)=>'<div class="trade-line">'+button('Visit '+'ABC'[i],()=>visitSensors(i))+' <strong>'+massLabel(circuit.kg[i])+' · '+(circuit.active[i]?'Active':'Idle')+'</strong> <label>Threshold <input style="width:90px" type="number" id="limit'+i+'" step=".01" min=".01" max="500" value="'+n+'"></label></div>').join('')+
 '<p><label><input type="checkbox" id="requireAll" '+(circuit.all?'checked':'')+'> Require all three plates together</label></p><p>Lift the barrel on A. Add at least 250 g to the chest on B. Stand on C. Player load includes 70 kg body mass, pack and lifted objects.</p><p id="plateError"></p>'+
 button('Mechanism logic',logicWindow)+' '+button('Apply',()=>{
  const limits=circuit.limits.map((_,i)=>$('limit'+i).valueAsNumber);
  if(limits.some(n=>!Number.isFinite(n)||n<.01||n>500)){ $('plateError').textContent='Enter a value from 0.01 to 500 for each plate.';return }
  circuit.limits=limits;circuit.all=$('requireAll').checked;sense(0);play();checkpoint();
 })+' '+back());
}

function visitControls(i=0){
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([MaxxiaLogic.controls[i][2],5,1215.92],Math.PI/2,-.32);
 syncVoxelPlayer();meResolveSpawn();play();checkpoint();
 note('E · Use control     Shift + M · Gate logic     J · Leave');
}
function useControl(o){
 if(o.source.startsWith('deep'))return deepInteract(o);
 if(o.source.startsWith('vault')){
  if(o.template!=='control')return vaultWindow();
  if(!voxelVisiblePoint(o.position[0],6.03,o.position[2],2.95,o.id))return note('Move closer');
  if(o.source==='vaultCup'){s.sp=s.maxSP;note('Magicka restored')}else note(vaultCast(o,'Unseen Hand'));checkpoint();return
 }
 if(o.template!=='control'){plateWindow();return}
 if(!voxelVisiblePoint(o.position[0],6.03,o.position[2],2.95,o.id)){note('Move closer to the control.');return}
 const m=circuit.logic;
 m.use(o.source);meLastProps=-1;meRefresh();sense(0);cue('confirm');checkpoint();
 note(o.name+' · '+(o.source==='pulse'?m.seconds+' s':m[o.source]?'On':'Off'));
}
function controlReadout(){
 const m=circuit.logic;
 return '\nLever '+(m.lever?'ON':'off')+'    Switch '+(m.toggle?'ON':'off')+'    Timer '+(m.pulse?Math.ceil(m.remaining)+' s':'off')+'\nShift + M   Gate logic';
}
function logicWindow(){
 const m=circuit.logic;
 const select=(id,v)=>'<select style="font:inherit;background:#231c18;color:#f4daa4;padding:4px" id="'+id+'">'+MaxxiaLogic.operations.map(k=>'<option '+(k===v?'selected':'')+'>'+k+'</option>').join('')+'</select>';
 const refresh=()=>{meLastProps=-1;meRefresh();sense(0);checkpoint();play()};
 windowUI('objects','Weigh gate · Mechanism logic',()=>'<p>Gate '+(circuit.open?'open':'shut')+' · Plates '+(circuit.all?'ALL':'ANY')+' · Lever '+(m.lever?'on':'off')+' · Switch '+(m.toggle?'on':'off')+' · Timer '+Math.ceil(m.remaining)+' s</p>'+
 '<p>1. Plate signal '+select('logicFirst',m.first)+' brass lever</p><p>2. Step 1 '+select('logicSecond',m.second)+' watch switch</p>'+
 '<p>AND needs both inputs, OR needs either, XOR needs exactly one. FIRST and SECOND use only the selected side.</p>'+
 '<p><label><input id="logicInvert" type="checkbox" '+(m.invert?'checked':'')+'> Invert step 2</label></p>'+
 '<p>Timed button forces the gate open for <input type="number" style="width:58px" min="1" max="30" id="logicSeconds" value="'+m.seconds+'"> seconds. Press again to restart.</p><p id="logicError"></p>'+
 button('Apply wiring',()=>{
  const seconds=$('logicSeconds').valueAsNumber;
  if(!Number.isInteger(seconds)||seconds<1||seconds>30){$('logicError').textContent='Use whole seconds from 1 to 30.';return}
  Object.assign(m,{seconds,remaining:Math.min(m.remaining,seconds),first:$('logicFirst').value,second:$('logicSecond').value,invert:$('logicInvert').checked});refresh()
 })+' '+button('Reset wiring',()=>{circuit.logic=new MaxxiaLogic.Logic();refresh()})+' '+button('Plate settings',plateWindow)+' '+back()+
 '<p>Apply changes before travelling. Aim at a control and press E.</p>'+MaxxiaLogic.controls.map(([,name],i)=>button('Visit '+name,()=>visitControls(i))).join(' '));
}

function vaultLabel(){
 const v=circuit?.vault;
 return v&&s?.loc==='island'&&Math.hypot(s.x-1224.5,s.y-1226)<8?'\n8 · '+(v.active||'Vault')+' '+v.stage+'/3 · '+v.describe():'';
}
function vaultCast(o,name){
 const v=circuit.vault,i=['Ember','Rime','Raincall'].indexOf(name);
 let msg;
 if(o.source==='vaultCup'&&i>=0&&v.active==='Chalice')msg=v.input('Chalice',i);
 else if(o.source.startsWith('vaultKey')&&name==='Unseen Hand'){
  if(v.active!=='Lanterns')return 'Follow the active seal';
  msg=v.input('Lanterns',Number(o.source.slice(-1)));
 }else throw Error('Check the active seal with 8.');
 meLastProps=-1;meRefresh();return msg
}
function vaultVisit(overview=false){
 const v=circuit.vault;
 const [x,z,pitch]=(!overview&&{Footfalls:[1224.5,1222.7,-.55],Lanterns:[1228.95,1227,-.35],Chalice:[1220,1227,-.35]}[v.active])||[1224.5,1221.4,-.17];
 cancelArsenal(false);s.ready=false;motionCourse=false;$('chapter').hidden=true;
 MaxxiaEngine.relocate([x,5,z],Math.PI/2,pitch);syncVoxelPlayer();meResolveSpawn();play();checkpoint();note('Vault '+v.seed+' · 8 journal · J return')
}
function vaultWindow(){
 const v=circuit.vault;
 function create(){
  try{circuit.vault=new MaxxiaSensors.Vault({seed:$('vaultSeed').valueAsNumber,level:+$('vaultLevel').value})}
  catch(e){$('vaultError').textContent=e.message;return}
  meLastProps=-1;meRefresh();vaultVisit(true)
 }
 windowUI('objects','The Keeper’s Vault',()=>'<p>Seed <input id="vaultSeed" type="number" min="1" max="999999" style="width:100px" value="'+(v?.seed||47)+'"> <select id="vaultLevel">'+['Apprentice','Adept','Master'].map((t,i)=>'<option value="'+(i+1)+'" '+((v?.level||2)===i+1?'selected':'')+'>'+t+'</option>').join('')+'</select> '+button('Random seed',()=>{$('vaultSeed').value=1+Math.floor(Math.random()*999999)})+button('Generate vault',create)+'</p><p id="vaultError">Generating or clearing replaces progress.</p>'+
 (v?'<p>#'+v.seed+' · '+v.plan.order.join(' → ')+' · '+v.stage+'/3 · Errors '+v.errors+' · Hints '+v.hints+'</p><p>'+v.describe()+'</p>'+button('Visit active seal',()=>vaultVisit())+button('View gate',()=>vaultVisit(true))+button('Hint',()=>{v.hints++;$('vaultError').textContent=v.describe(true);checkpoint()})+button('Clear vault',()=>{circuit.vault=null;meLastProps=-1;meRefresh();play();checkpoint()}):'')+
 '<p>Footfalls · Match the bar counts in order. Step off between presses or place heavy objects.</p><p>Lanterns · E toggles groups. Match the teal lights to the target. Use 5 then Q from afar.</p><p>Chalice · Aim at the blue cup. Choose 1 Ember, 2 Rime or 3 Raincall and cast with Q. E refills magicka.</p>'+back());
 panel.scrollTop=0;
}

// A continuous set of chambers in an unused vertical band of the grounds.
function deepLabel(){
 const d=circuit?.deep;
 if(!d||s?.loc!=='island'||s.x<1194||s.x>1207||s.y<1174||s.y>1227||MaxxiaEngine.position().feet[1]<12)return '';
 return '\n'+MaxxiaSensors.Deep.names[d.stage]+' · '+d.stage+'/5 · 9 journal\n'+d.hint;
}
function deepOperate(o,remote){
 const message=circuit.deep.use(o.source,MaxxiaEngine.position().feet,remote);
 meLastProps=-1;meRefresh();cue('confirm');return message
}
function deepInteract(o){
 const d=circuit.deep;
 if(o.template!=='control')return deepWindow();
 if(!voxelVisiblePoint(o.position[0],15.02,o.position[2],2.95,o.id))return note('Move closer.');
 if(o.source==='deepPrize'){
  if(d.stage!==5||d.claimed)return deepWindow();
  const st=MI.clone(s.inventoryState);st.gold+=75;st.revision++;MI.validate(CAT,st);
  s.inventoryState=st;spatialInvalidateInventory();d.claimed=true;
  meLastProps=-1;meRefresh();cue('confirm');checkpoint();deepWindow();return
 }
 note(deepOperate(o,false));checkpoint()
}
function deepHome(){
 motionCourse=false;MaxxiaEngine.relocate([1188.5,5,1200.5],.09,-.27);
 syncVoxelPlayer();meResolveSpawn();play();checkpoint()
}
function deepEnter(){
 const D=MaxxiaSensors.Deep,e=MaxxiaEngine;
 if(!circuit.deep){
  if(e.structureBusy()||collapseWorld.pending.size||collapseWorld.falling.length)throw Error('Wait for active work to finish.');
  meIndex();
  const rows=D.plan(e),scene=new MaxxiaScenery(meScene.seed,meScene.save());
  D.furnish(scene);
  const next=new MaxxiaSensors.Circuit(circuit.save());next.deep=new D.Pilgrimage();
  const objects=meBuild(meObjects.save(),s.inventoryState,undefined,scene,dressing,garden,remains,next);
  e.structureWrite(rows,true);
  circuit=next;meScene=scene;meObjects=objects;meRefresh();motionWorld.terrainChanged();
 }
 const p=[0,-1,1,-2,2].map(dx=>[D.entry[0]+dx,14,D.entry[2]]).find(q=>e.structureRead([Math.floor(q[0]),13,1176]).solid&&e.clearAt(q,1.8));
 if(!p)throw Error('The entrance is obstructed. Clear the landing before returning.');
 cancelArsenal(false);s.ready=false;s.flags.magicReady=false;motionCourse=false;$('chapter').hidden=true;
 e.relocate(p,Math.PI/2,-.22);syncVoxelPlayer();meResolveSpawn();play();checkpoint();note('The Lantern Below · 9 journal · J return')
}
function deepWindow(){
 const d=circuit.deep,D=MaxxiaSensors.Deep;
 function enter(){try{deepEnter()}catch(err){$('deepStatus').textContent=err.message}}
 windowUI('objects','The Lantern Below',()=>'<p style="color:#ffda83">'+(d?.claimed?'The lantern burns again. You received 75 gold.':'The keeper has gone silent. Open five gates and recover 75 gold at the shrine.')+'</p>'+
 (d?D.map(d,MaxxiaEngine.position().feet)+D.names.map((name,i)=>'<div style="padding:4px 9px;border-left:3px solid '+(d.claimed||i<d.stage?'#6ab597':i===d.stage?'#ffc765':'#655246')+'">'+(i+1)+' · '+name+(d.claimed||i<d.stage?'  ✓':i===d.stage?'  ◀':'')+'</div>').join('')+'<p><i>'+D.lore[d.stage]+'</i></p><p>'+d.hint+'</p>':'<p>Follow the tiled path through six connected rooms. Bring nothing. The keeper left weights, instruments and a spring. Construction is permanent in this save.</p>')+
 '<p id="deepStatus">G lift · E place or use · 1–7 select spell · Q cast · J leave</p>'+
 button(d?'Return to entrance':'Build and enter',enter)+
 (d&&!d.claimed?button('Show solution',()=>{$('deepStatus').textContent=[
 'Move the barrel onto the central plate with G and E. Or stand there and use 5 then Q at the right lever.',
 'Use switches 2, 1, 3. Count horizontal bars from top to bottom.',
 'Aim at the central wooden block. F8 lights it. Wait for flames, then Shift + F8.',
 'Cast Ember or use the equals key at the centre ice block. The side pools are optional.',
 'Aim at the central glass wall. Break both pieces with period or 6 then Q. Collect loose pieces with K.',
 'Face the gold lantern at the far end. Press E within reach.'
 ][d.stage]}):'')+
 (deepLabel()?button('Refill magicka',()=>{s.sp=s.maxSP;play();checkpoint();note('Practice magicka restored')})+button('Leave dungeon',deepHome):'')+back());
 panel.scrollTop=0;
}
