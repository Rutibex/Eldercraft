import {scenarios} from './engine/placement.mjs?v=RL08A'

export function review(seed,call,active){
 const dialog=document.createElement('dialog')
 dialog.id='iw06';const publicMode=globalThis.MaxxiaDemo?.developer()===false;dialog.classList.toggle('dp-world-create',publicMode)
 dialog.innerHTML=`<style>
 #iw06{font:16px/1.4 Georgia;color:#efe4c8;background:#142425;border:1px solid #bfa274;width:min(940px,93vw);max-height:91vh;padding:20px;box-sizing:border-box}
 #iw06::backdrop{background:#061112e8}#iw06 h2{color:#ffda90;font-size:25px;margin:0}
 #iw06 label,#iw06 small{color:#ceba93;font:14px system-ui}
 #iw06 footer,#iw06 section,#iw06 header{display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between}
 #iw06 header{margin:14px 0}#iw06 section{align-items:flex-start}
 #iw06 select,#iw06 button{background:#213837;color:#ffebbe;padding:8px;border:1px solid #917856;font:15px Georgia;cursor:pointer}
 #iw06 select{display:block;max-width:100%}#iw06 button:hover{background:#38504b}
 #iw06 button:disabled{opacity:.45;cursor:default}#iw06 canvas{width:100%;display:block;cursor:crosshair}
 #iw06 .map{flex:1 1 300px}#iw06 aside{flex:1 1 340px;min-width:0}
 #iw06 .scroll{max-height:33vh;overflow:auto;margin:8px 0}#iw06 .scroll button{display:block;width:100%;text-align:left}
 #iw06 .scroll p{color:#ffbb9f;margin:0 0 10px}#iw06 footer{margin-top:14px}
 #iw06 output{display:block;color:#fde2a2;min-height:56px}#iw06 [data-commit]{background:#465c3c}
 </style><h2>Imperial land office　·　Seed ${seed}</h2>
 <small>Plan only · Districts stream when visited. Scenario starts remain reserved. The world is saved only when you confirm.</small>
 <header><label>Prisoner scenario<select id="route"></select></label>
 <label>Per province, plus capital<select id="density"><option value="1">1 town</option><option value="3" selected>1 town + 2 villages</option><option value="5">1 town + 4 villages</option></select></label>
 <label>Minimum spacing<select id="gap">${[300,600,1000,1500,2500,5000].map(x=>'<option '+(x===600?'selected':'')+'>'+x+'</option>').join('')}</select>metres</label>
 <button data-run>Survey</button></header>
 <section><div class="map"><canvas width="480" height="480" aria-label="Reservation grid, north up"></canvas>
 <small>Gold capitals · ivory towns · teal villages · violet prison · coral POIs. Gold roads · dashed service links · 2 km grid.</small></div>
 <aside><strong role="status"></strong><div class="scroll"></div><output></output></aside></section>
 <footer><button data-back>Back to character</button><button data-commit disabled>Confirm and create world</button></footer>`
 if(publicMode){dialog.querySelector('h2').textContent='Preparing your world';dialog.querySelector('small').textContent='Creating a living world of towns, wilderness, ruins and secrets.';dialog.querySelector('header').hidden=true;dialog.querySelector('section .map').hidden=true;dialog.querySelector('section aside .scroll').hidden=true;dialog.querySelector('[data-commit]').textContent='Enter Maxxia';dialog.querySelector('[data-back]').textContent='Back to character';dialog.querySelector('footer').prepend(dialog.querySelector('[data-run]'));dialog.querySelector('[data-run]').textContent='Retry';dialog.querySelector('[data-run]').hidden=true;}
 document.body.append(dialog)
 const get=k=>dialog.querySelector(k),status=get('strong'),list=get('.scroll'),detail=get('output'),map=get('canvas'),ctx=map.getContext('2d'),commit=get('[data-commit]'),run=get('[data-run]'),back=get('[data-back]')
 for(const [id,v] of Object.entries(scenarios))get('#route').add(new Option(v.name+' · '+v.layer,id))
 let worker,plan,source,busy=false,revision=0
 const draw=(selected=null)=>{
  ctx.fillStyle='#0d1c20';ctx.fillRect(0,0,480,480)
  ctx.fillStyle='#294242'
  for(let i=0;i<=480;i+=60){ctx.fillRect(i,0,1,480);ctx.fillRect(0,i,480,1)}
  ctx.fillStyle='#ece2c0';ctx.font='15px Georgia';ctx.fillText('↑ NORTH  −Z',12,22)
  for(const edge of plan?.routes?.edges||[]){
   if(edge.service==='Guild portal')continue
   const nodes=plan.routes.nodes
   const path=edge.path.length?edge.path:[nodes[edge.i],nodes[edge.j]].map(n=>[n.x,0,n.z])
   ctx.strokeStyle=edge.path.length?'#c19758':'#69c9df';ctx.lineWidth=edge.rank===3?2:1
   ctx.setLineDash(edge.path.length?[]:[4,4]);ctx.beginPath()
   for(const [x,,z] of path)ctx.lineTo(240+x*.03,240+z*.03)
   ctx.stroke();ctx.setLineDash([])
  }
  for(const s of plan?.sites||[]){
   const x=240+s.x*.03,y=240+s.z*.03
   ctx.fillStyle={capital:'#ffd061',town:'#fff7dc',village:'#60c8bc',prison:'#cf9aff',poi:'#ff846c'}[s.kind]
   ctx.beginPath();ctx.arc(x,y,s.kind==='capital'?6:s.kind==='village'?3:4,0,Math.PI*2);ctx.fill()
   if(s.kind==='capital')ctx.fillText(s.name,x+7,y-4)
   if(s===selected){ctx.strokeStyle='white';ctx.beginPath();ctx.arc(x,y,11,0,Math.PI*2);ctx.stroke()}
  }
  for(const r of plan?.routes?.pois?.sites||[]){const x=240+r.entry[0]*.03,y=240+r.entry[2]*.03;ctx.fillStyle='#e7adf2';ctx.fillRect(x-3,y-3,6,6)}
 }
 function select(s){
  draw(s)
  detail.textContent=s.name+' · '+s.layer+' · '+s.province+' · XYZ ['+s.box.slice(0,3).join(', ')+'] to ['+s.box.slice(3).join(', ')+'] · '+s.wet+'/'+s.total+' wet samples'
 }
 map.onclick=e=>{
  if(!plan?.sites.length)return
  const b=map.getBoundingClientRect(),dist=s=>Math.hypot((e.clientX-b.left)/b.width*480-240-s.x*.03,(e.clientY-b.top)/b.height*480-240-s.z*.03)
  select([...plan.sites].sort((a,b)=>dist(a)-dist(b))[0])
 }
 function reset(){
  revision++;worker?.terminate();plan=null;list.replaceChildren();detail.textContent='';commit.disabled=true;draw()
  status.textContent='Settings changed. Survey again.'
 }
 function show(result){
  worker.terminate();plan=result;if(publicMode){status.textContent=plan.issues.length?'The world could not be prepared with this seed. Try another seed.':'Your world is ready.';detail.textContent=plan.issues.length?plan.issues[0]:'Your adventure in '+(globalThis.MaxxiaOriginCatalogue?.ORIGIN_PROVINCES.find(p=>p.id===globalThis.MaxxiaStartScenario?.selection()?.province)?.name??'the Malidor Heartlands')+' awaits. Select Enter Maxxia to begin.';commit.disabled=!!plan.issues.length;run.hidden=!plan.issues.length;return;}draw()
  status.textContent=plan.issues.length?plan.issues.length+' unmet requirements · creation blocked':plan.sites.length+' reservations · '+(plan.routes?.edges.length||0)+' links · '+(plan.routes?.districts?.lots.length||0)+' buildings'
  for(const reason of plan.issues){const p=document.createElement('p');p.textContent=reason;list.append(p)}
  for(const s of plan.sites){
   const b=document.createElement('button');b.textContent=s.name+' · '+s.x+', '+s.z;b.onclick=()=>select(s);list.append(b)
  }
  if(plan.routes?.pois){
   const P=plan.routes.pois,region=Object.values(P.regions),target=region.reduce((n,r)=>n+r.majorTarget+r.minorTarget,0),actual=P.sites.length;
   status.textContent+=' · '+actual+' authored POIs / '+target+' planned wilderness locations'
   for(const s of P.sites){const b=document.createElement('button');b.textContent='◆ '+s.name+' · '+s.entry[0]+', '+s.entry[2];b.onclick=()=>{detail.textContent=s.description||s.name+' · '+s.province+' · '+s.layer+' · entry '+s.entry.join(', ')};list.append(b)}
   const summary=document.createElement('p');summary.textContent='Future slots are planning capacity, not repeated copy-paste locations. Only authored sites enter the playable world.';list.append(summary)
  }
  const start=plan.sites.find(s=>s.kind==='prison')
  if(start)select(start)
  commit.disabled=!!plan.issues.length
 }
 async function survey(){
  reset()
  const rev=revision
  status.textContent=publicMode?'Preparing the lands of the Malicite Empire…':'Checking installed content…';if(publicMode)run.hidden=true
  try{
   const data=await call('preview',{seed})
   if(rev!==revision)return
   source=data
   worker=new Worker(new URL('./engine/placement-worker.mjs?v=RL08A',import.meta.url),{type:'module'})
   worker.onerror=()=>{if(rev===revision){status.textContent='World preparation failed. Retry or refresh the page.';if(publicMode)run.hidden=false}}
   worker.onmessage=({data})=>{
    if(rev!==revision)return
    if(data.plan)show(data.plan)
    else {status.textContent=data.error||data.message;if(publicMode)run.hidden=false}
   }
   worker.postMessage({seed,records:data.records,scenario:get('#route').value,density:+get('#density').value,spacing:+get('#gap').value})
  }catch(e){if(rev===revision){status.textContent=e.message;if(publicMode)run.hidden=false}}
 }
 dialog.onchange=reset
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.showModal()
 run.onclick=survey
 survey()
 return new Promise(resolve=>{
  function finish(id){revision++;worker?.terminate();dialog.close();dialog.remove();resolve(id)}
  dialog.oncancel=e=>{e.preventDefault();if(!busy)finish(null)}
  back.onclick=()=>finish(null)
  commit.onclick=async()=>{
   if(!plan||plan.issues.length||busy||!active())return
   busy=true;if(publicMode)status.textContent='Writing your world archive…';
   const controls=dialog.querySelectorAll('select,header button,footer button')
   controls.forEach(c=>c.disabled=true)
   try{const {id,census}=await call('compile',{seed,withPeople:true,placement:plan,fingerprint:source.fingerprint});plan.routes.census=census;globalThis.iw07Network=plan.routes;finish(id)}
   catch(e){busy=false;controls.forEach(c=>c.disabled=false);reset();status.textContent=e.message;if(publicMode)run.hidden=false}
  }
 })
}
