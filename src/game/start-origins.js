// ST01–08: real province selection and one-time persistent starting locations.
const StartScenario=(()=>{
 const C=globalThis.MaxxiaOriginCatalogue,K=globalThis.MaxxiaOriginSites,A=globalThis.MaxxiaAetherstone,I=globalThis.MaxxiaItemCore;
 let province='heartlands',selected='wayfarer',category='all',query='',choice=null,cinema=null,worldOwner=null,last=0,mesh=null;
 const profile=()=>C.ORIGIN_PROVINCES.find(r=>r.id===province),def=()=>choice&&C.ORIGIN_BY_ID.get(choice.id),risk=r=>C.ORIGIN_RISKS[r.risk],labels={classic:'Classic adventures',ordinary:'Everyday lives',regional:'Provincial origins',challenge:'Hard and unusual'};
 const atlasURL='assets/origins/province-atlas.webp';
 function clear(){choice=null;cinema=null;hideSkip()}
 function open(reset=false){if(reset){clear();province='heartlands';selected='wayfarer';category='all';query=''}const P=profile();windowUI('originAtlas','Choose your province',()=>'<div class="st-atlas-layout"><div class="st-atlas-map"><img alt="Illustrated atlas of the twelve provinces of the Malicite Empire" src="'+atlasURL+'">'+C.ORIGIN_PROVINCES.map(p=>'<div class="st-atlas-marker '+(p.id===province?'selected':'')+'" style="left:'+p.marker[0]+'%;top:'+p.marker[1]+'%">'+button('<span aria-label="'+esc(p.name)+'" title="'+esc(p.name)+'">◆</span>',()=>{province=p.id;selected='wayfarer';open()})+'</div>').join('')+'</div><section class="st-atlas-panel"><small>THE MALICITE EMPIRE</small><h3>'+esc(P.name)+'</h3><p>Capital: <b>'+esc(P.capital)+'</b></p><p>'+esc(P.biomes.join(' · '))+'</p><label>Choose a province<select id="stProvince">'+C.ORIGIN_PROVINCES.map(p=>'<option value="'+p.id+'" '+(p.id===province?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select></label><p>Every province is part of the same continuous world. Your origin determines where you begin, not where you can travel.</p>'+button('Choose a scenario',()=>{category='all';query='';scenarios()})+button('Random province & scenario',()=>random())+button('Back to title',()=>{clear();title()})+'</section></div>');
  $('stProvince').onchange=e=>{province=e.target.value;selected='wayfarer';open()};
 }
 function scenarioRows(){return C.eligibleOrigins(province).filter(r=>(category==='all'||r.category===category)&&(!query||[r.name,r.description,r.site].join(' ').toLowerCase().includes(query.toLowerCase())))}
 function scenarios(){
  const P=profile(),rows=scenarioRows(),sel=rows.find(r=>r.id===selected)??rows[0];if(sel)selected=sel.id;
  windowUI('originScenarios','Choose how your journey begins',()=>'<div class="st-tabs">'+button('All',()=>{category='all';scenarios()},category==='all')+Object.entries(labels).map(([k,v])=>button(v,()=>{category=k;scenarios()},category===k)).join('')+'</div><div class="st-search"><input id="stQuery" type="search" placeholder="Search scenarios" value="'+esc(query)+'">'+button('Search',()=>{query=$('stQuery').value;scenarios()})+'<span>'+esc(P.name)+' · '+rows.length+' origins</span></div><div class="st-scenario-layout"><div class="st-options" role="list">'+rows.map(r=>'<div class="'+(r.id===selected?'selected':'')+'">'+button('<b>'+esc(r.name)+'</b><small class="risk risk'+r.risk+'">'+esc(risk(r))+' · '+esc(labels[r.category])+'</small>',()=>{selected=r.id;scenarios()})+'</div>').join('')+'</div><section class="st-detail">'+(sel?'<small>'+esc(labels[sel.category])+'</small><h3>'+esc(sel.name)+'</h3><span class="risk risk'+sel.risk+'">'+esc(risk(sel))+'</span><p>'+esc(sel.description)+'</p><dl><dt>Location</dt><dd>'+esc(P.name)+'</dd><dt>Starting kit</dt><dd>'+esc(C.ORIGIN_KITS[sel.kit].name)+'</dd><dt>Gold</dt><dd>'+sel.gold+'</dd><dt>Condition</dt><dd>'+(sel.injury?Math.round(sel.injury*100)+'% starting health':'Healthy')+'</dd>'+(sel.bounty?'<dt>Local bounty</dt><dd>'+sel.bounty+' gold</dd>':'')+(sel.property?'<dt>Property</dt><dd>Provincial deed</dd>':'')+(sel.intro?'<dt>Introduction</dt><dd>Short, skippable in-engine scene</dd>':'')+'</dl><p><b>First objective:</b> '+esc(sel.goal??'Find your own way in the world.')+'</p>'+button('Choose '+esc(sel.name),()=>choose(sel)): '<p>No matching origins. Change the search or category.</p>')+'</section></div><div class="row">'+button('Random in '+esc(P.name),()=>{const r=C.eligibleOrigins(province);selected=r[crypto.getRandomValues(new Uint32Array(1))[0]%r.length].id;category='all';query='';scenarios()})+button('Change province',()=>open())+'</div>');
  $('stQuery').onkeydown=e=>{if(e.key==='Enter'){query=e.currentTarget.value;scenarios();e.preventDefault();e.stopPropagation()}};
  const el=panel.querySelector('.st-options .selected');if(el)el.scrollIntoView({block:'nearest'});
 }
 function random(){const p=C.ORIGIN_PROVINCES,r=crypto.getRandomValues(new Uint32Array(2));province=p[r[0]%p.length].id;const rows=C.eligibleOrigins(province);selected=rows[r[1]%rows.length].id;category='all';query='';scenarios()}
 function choose(row){choice={id:row.id,province};utFreshWorld=true;creator(true,824719,'normal')}
 function chosen(){return !!choice&&C.eligibleOrigins(choice.province).some(r=>r.id===choice.id)}
 function caption(){const r=def(),p=C.ORIGIN_PROVINCES.find(q=>q.id===choice?.province);return r&&p?'<div class="st-origin-summary"><b>'+esc(p.name)+'</b> · '+esc(r.name)+' · '+esc(risk(r))+'</div>':''}
 function classKit(){return !chosen()||def().kit==='standard'}
 function legacyLoadout(k,weapon,normal){if(!chosen()||classKit())return {...normal,weapon};const r=def(),type=r.kit;let worn=type==='naked'?{}:type==='arcane'?{chest:'witchrobe',legs:'witchleggings',feet:'witchshoes'}:type==='traveller'||type==='rogue'?{chest:'leatherjerkin',legs:'leatherleggings',feet:'leatherboots'}:type==='rags'||type==='castaway'?{chest:'merchanttunic',legs:'merchanttrousers'}:{chest:'merchanttunic',legs:'merchanttrousers',feet:'merchantboots'};const bag={};for(const v of Object.values(worn))bag[v]=(bag[v]??0)+1;const knife=type==='traveller'?'knife':null;if(knife)bag[knife]=1;return {worn,bag,weapon:knife}}
 function issue(st,row){const t=CAT.templates[row.id];if(!t)throw Error('Origin item unavailable: '+row.id);let uid;if(t.stackPolicy==='compatible')uid=I.issue(CAT,st,'bag',row.id,{owner:'player',quantity:row.n});else for(let i=0;i<row.n;i++)uid=I.issue(CAT,st,'bag',row.id,{owner:'player'});if(row.slot&&uid&&t.slots.includes(row.slot)){st.equipment[row.slot]=uid;if(row.slot==='weapon'&&t.hands===2)st.equipment.offhand=null}return uid}
 function supply(row){const st=s.inventoryState;for(const item of row.items)issue(st,item);st.gold=row.gold;st.revision++;MI.validate(CAT,st);
  const a=MX.state(),kit=C.ORIGIN_KITS[row.kit],tools={...kit.tools},torch=String(A.markerId('walltorch'));if(kit.torches>0)tools[torch]=kit.torches;a.stock=Object.fromEntries(Object.entries(tools).filter(([k,v])=>v>0));if(s.mn)s.mn.migrated=false;EN.sync();const w=st.equipment.weapon,sh=st.equipment.offhand,keys=['pickaxe','axe','shovel','hammer','hoe','bucket','water','lava',torch].filter(k=>a.stock[k]>0).slice(0,8);a.slots=[w?'i:'+w:null,...keys,...Array(8-keys.length).fill(null),sh?'i:'+sh:'s:Spark'];a.index=0;MX.select(0);
  s.hp=Math.max(1,Math.floor(s.maxHP*(row.injury??1)));s.hours=row.hour!==undefined&&row.hour<8?row.hour+24:row.hour??8;s.fatigue=row.injury?7:12
 }
 // Existing parcel deeds are real property entries, not an unconnected
 // background bonus. Choose a matching native building near a known town.
 function existingProperty(row,prov){
  if(!row.property)return null;const E=MaxxiaEngine,g=globalThis.iw07Network,d=g?.districts;if(!d)return null;
  const towns=d.towns.filter(t=>g.nodes[t.index]?.province===prov&&['capital','town','village'].includes(g.nodes[t.index].kind)).sort((a,b)=>Number(g.nodes[b.index].kind==='capital')-Number(g.nodes[a.index].kind==='capital'));
  const preferred={inn:['inn','tavern'],library:['library','archive'],forge:['smith','forge','workshop'],market:['shop','market','merchant'],clinic:['healer','apothecary'],estate:['house','manor'],shop:['shop','store']}[row.site]??[];
  let options=[];for(const t of towns){const n=g.nodes[t.index];for(const lot of d.lots.slice(t.first,t.first+t.count)){const type=d.types[lot.type];if(!type||type.guildOffice||lot.special==='ruin'||!(type.price>0)||type.district!==row.property&&row.property!=='homes')continue;const name=type.name.toLowerCase(),match=preferred.some(k=>name.includes(k));options.push({n,lot,type,match})}}
  options.sort((a,b)=>Number(b.match)-Number(a.match));for(const {n,lot,type} of options.slice(0,45)){const door=globalThis.iw08Lot(lot,type).door;
   for(const [dx,dz] of [[0,-2],[0,2],[-2,0],[2,0],[-3,-3],[3,3]]){let x=door[0]+dx+.5,z=door[1]+dz+.5;const h=E.floorSurface([x,n.y+2.5,z],5);if(!h?.support||Math.abs(h.position[1]-n.y)>2||!E.clearAt(h.position,1.75)||!E.validGround(h.position,true))continue;
    const p=h.position,name=type.name+' · '+n.name;s.flags['estate_'+lot.x+'_'+lot.z]=true;
    return {rows:[],devices:[],caches:[],props:[],spawn:p,entry:p,yaw:0,box:[lot.x-10,n.y-4,lot.z-10,lot.x+11,n.y+10,lot.z+11],intro:null,monsters:[],npcs:[],name,province:prov,property:{x:lot.x,z:lot.z,key:'estate_'+lot.x+'_'+lot.z}};
   }
  }return null
 }
 function physicalPlan(row,pv){const E=MaxxiaEngine,g=globalThis.iw07Network;
  const env={info:(x,z)=>E.imperialInfo(x,z),height:(x,z)=>E.imperialHeight(x,z),heritage:(x,z)=>E.imperialHeritage(x,z),torchKey:A.markerId('walltorch'),blocked:(x,z,size)=>(E.imperialPOIs(x,z,size+20)||[]).some(r=>Math.hypot(x-r.entry[0],z-r.entry[2])<size+12)||(g.pois?.sites??[]).some(r=>Math.hypot(x-r.entry[0],z-r.entry[2])<size+12)};
  return K.buildOriginSite(K.selectOriginLocation(E.imperialSeed(),pv,row,g,env),row,env)
 }
 function register(plan){
  const E=MaxxiaEngine,net=UT.network(),rows=plan.rows;
  if(rows.length&&!E.mxWrite(rows))throw Error('Could not write the starting district');
  for(const d of plan.devices){const r=net.place(d.p,d.kind,{dir:d.dir,mount:5,...d.config},p=>E.mxRead(p));if(d.lit){r.toggle=true;r.value=15;}}
  net.validateWorld(p=>E.mxRead(p));
  const stores=plan.caches.map(c=>{const r=net.get(c.p);return r?[r,c.stock,null,c.items.filter(([id])=>CAT.templates[id])]:null}).filter(Boolean);
  if(stores.length&&!UT04.seedDemo(stores))throw Error('Could not create starting supplies');
  if(!E.validGround(plan.spawn,true)||!E.clearAt(plan.spawn,1.75)){
   let found=null;for(let i=0;i<3&&!found;i++)for(const [dx,dz] of [[i,0],[-i,0],[0,i],[0,-i],[i,i],[-i,-i]]){const p=[plan.spawn[0]+dx,plan.spawn[1],plan.spawn[2]+dz];if(E.validGround(p,true)&&E.clearAt(p,1.75)){found=p;break}}
   if(!found)throw Error('The intended starting floor is obstructed. Choose another origin/seed.');plan.spawn=found;
  }
 }
 function seedProps(plan,row){
  const st=s.inventoryState,E=MaxxiaEngine;let n=0;for(const prop of plan.props){const p=prop.p,x=p[0]+.5,z=p[2]+.5,y=p[1];if(!CAT.templates[prop.item]||E.mxRead(p)!==0||!E.structureRead([p[0],y-1,p[2]]).solid)continue;
   const inv='pile:'+st.nextPile++;I.addInventory(st,inv,'pile',null,'player');const meta=prop.title?{poiDocument:{site:'origin.'+row.id,id:'note'+n++,title:prop.title.slice(0,88),text:prop.text.slice(0,1800),location:plan.name.slice(0,100)}}:{};
   I.issue(CAT,st,inv,prop.item,{owner:'player',metadata:meta});st.piles.push({inventoryId:inv,mapId:'island',x,z,height:y+.025,pose:null,mode:'billboard'})
  }st.revision++;MI.validate(CAT,st);spatialInvalidateInventory()
 }
 function install(){
  if(!chosen()||!iwActive())return null;const row=def(),pv=choice.province;let plan=existingProperty(row,pv)||physicalPlan(row,pv);
  supply(row);register(plan);seedProps(plan,row);
  const siteId='origin.'+row.id,site={id:siteId,name:plan.name,entry:plan.entry,origin:plan.spawn,box:plan.box,province:pv,monsters:plan.monsters.map((m,i)=>({...m,id:siteId+':'+i})),npcs:plan.npcs.map((m,i)=>({...m,id:siteId+':resident:'+i})),underworld:true,wilderness:true,deepLandmark:true,design:{story:{family:row.id},devices:[],caches:[]},caches:[],rooms:[]};
  s.startOrigin={version:1,id:row.id,province:pv,name:plan.name,spawn:plan.spawn,yaw:plan.yaw,entry:plan.entry,box:plan.box,property:plan.property??null,site,done:!row.escape,introDone:!plan.intro};
  validate(s.startOrigin);Wilds.stageOrigin(s.startOrigin);
  const E=MaxxiaEngine;E.relocate(plan.spawn,plan.yaw,0);syncVoxelPlayer();resetMovementSample();meRefresh();if(!plan.intro)MN.migratePack();
  if(row.reputation){const [id,n]=row.reputation;GF.adjust(id==='post'?'imperial-post':id,n,'Starting circumstances')}
  if(row.bounty){const law=GQ.get().state.flags.law??(GQ.get().state.flags.law={bounty:{},record:[]});law.bounty[pv]=row.bounty;law.record.push({kind:'origin warrant',province:pv,target:row.id,time:GQ.get().state.clock,amount:row.bounty});GF.adjust('legion',-Math.max(1,Math.floor(row.bounty/10)),'Standing warrant')}
  FieldBook.origin(s.startOrigin,row,false);return plan.intro
 }
 function validate(v){if(v===undefined)return true;const pos=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)&&Math.abs(p[0])<10000000&&Math.abs(p[2])<10000000&&p[1]>=-256&&p[1]<384,site=v?.site,row=C.ORIGIN_BY_ID.get(v?.id);
  if(!v||v.version!==1||!row||!C.ORIGIN_PROVINCES.some(p=>p.id===v.province)||row.province&&row.province!==v.province||typeof v.name!=='string'||v.name.length>105||!pos(v.spawn)||!pos(v.entry)||!Number.isFinite(v.yaw)||!Array.isArray(v.box)||v.box.length!==6||!v.box.every(Number.isFinite)||v.box.slice(0,3).some((n,i)=>n>=v.box[i+3])||typeof v.done!=='boolean'||typeof v.introDone!=='boolean'||!site||site.id!=='origin.'+v.id||!Array.isArray(site.monsters)||site.monsters.length>12||!Array.isArray(site.npcs)||site.npcs.length>12||!site.box.every((n,i)=>n===v.box[i])||site.monsters.some(m=>!m.id.startsWith(site.id+':')||!pos(m.p)||!MB01.catalogue.byId[m.template]||!Array.isArray(m.loot)||m.loot.some(a=>!CAT.templates[a[0]]))||site.npcs.some(m=>!m.id.startsWith(site.id+':resident:')||!pos(m.p)||typeof m.role!=='string'||typeof m.name!=='string'))throw Error('Invalid starting scenario state');return true
 }
 const siteForId=id=>s?.startOrigin?.site.id===id?s.startOrigin.site:null
 function originGreeting(person){const o=s?.startOrigin;if(!o||!person?.wildernessSite?.startsWith('origin.'))return null;const row=C.ORIGIN_BY_ID.get(o.id);if(o.id==='pardoned'&&person.name==='Registry official'){if(!s.flags.originRegistered){s.flags.originRegistered=true;FieldBook.originRegistered(o);checkpoint()}return 'Your release was entered in the provincial register. The warrant has been cancelled. You are free to go; speak to people in the nearby settlement.'}if(o.id==='condemned'&&person.role==='Guard')return 'The wardstone malfunctioned! The apparition tore through the yard. I cannot hold the gate. Get out while you can.';return row?.description??'You have arrived. The road beyond is yours.'}

 function siteRows(x,y,z,radius=45){const s0=s?.startOrigin?.site;if(!s0||Math.hypot(s0.entry[0]-x,s0.entry[2]-z)>radius+65||y<s0.box[1]-14||y>s0.box[4]+14)return [];return [s0]}
 function tick(dt){if(!s?.startOrigin||s.startOrigin.done||cinema)return;last+=dt;if(last<.8)return;last=0;const o=s.startOrigin,p=MaxxiaEngine.position().feet,b=o.box;if(p[0]<b[0]-2||p[0]>b[3]+2||p[1]>b[4]+3||p[1]<b[1]-3||p[2]<b[2]-2||p[2]>b[5]+2){o.done=true;FieldBook.origin(o,C.ORIGIN_BY_ID.get(o.id),true);note('Your old life is behind you.');checkpoint()}}
 function map(g,span){const r=s?.startOrigin;if(!r)return;const x=256+(r.entry[0]-s.x)*512/span,z=256+(r.entry[2]-s.y)*512/span;if(x<4||x>508||z<4||z>508)return;g.save();g.fillStyle='#f3d69b';g.strokeStyle='#301c14';g.lineWidth=2;g.beginPath();g.moveTo(x,z-6);g.lineTo(x+5,z+4);g.lineTo(x-5,z+4);g.closePath();g.fill();g.stroke();if(span<=1024){g.font='bold 11px Georgia';g.strokeText('Your beginning',x+7,z);g.fillText('Your beginning',x+7,z)}g.restore()}
 function marker(){const o=s?.startOrigin;return o?{p:o.spawn,name:'Your beginning'}:null}
 function active(){return !!cinema&&cinema.owner===s}
 function hideSkip(){document.body.classList.remove('st-cinematic');const e=$('stSkip');if(e)e.hidden=true}
 function startIntro(intro){if(!intro||MaxxiaDemo.settings().skipOrigins){if(s?.startOrigin)s.startOrigin.introDone=true;return}
  cinema={...intro,owner:s,began:performance.now(),elapsed:0,last:performance.now(),waiting:true,p:intro.from.slice()};document.body.classList.add('st-cinematic');grip&&letGo();keys.clear();if(document.pointerLockElement)document.exitPointerLock();
  let e=$('stSkip');if(!e){e=document.createElement('button');e.id='stSkip';e.type='button';e.textContent='Skip introduction  ↵';e.onclick=()=>finish();document.body.append(e)}e.hidden=false;Epose(intro.from,intro);hud.hidden=true
 }
 function Epose(p,intro,t=0){const q=intro.focus??intro.to,dx=q[0]-p[0],dz=q[2]-p[2],yaw=intro.type==='cart'?Math.sin(t*1.4)*.13:Math.atan2(dz,dx),pitch=intro.type==='cart'?-.09+Math.sin(t*2.2)*.025:-.06;MaxxiaEngine.scenarioPose(p,yaw,pitch);syncVoxelPlayer()}
 function cineTick(dt,now){if(!active())return false;const c=cinema,ms=now-c.last;c.last=now;
  // The engine has to stream native ground at the new province first. Hold
  // the fade until the nearby floor meshes really exist, not just base data.
  if(c.waiting){Epose(c.from,c);if(MaxxiaEngine.scenarioReady(c.from)||now-c.began>18000){c.waiting=false;c.elapsed=0;}return true}
  const next=Math.min(c.duration,c.elapsed+clamp(ms/1000,0,.16)),f=clamp(next/c.duration,0,1),eased=c.type==='cart'?f:f*f*(3-2*f),p=c.from.map((v,i)=>v+(c.to[i]-v)*eased);
  if(c.type==='cart'&&!MaxxiaEngine.scenarioReady(p)&&now-c.began<50000){Epose(c.p,c,c.elapsed);return true}
  c.elapsed=next;if(f>=1){finish();return true}c.p=p;c.p[1]+=Math.sin(next*7)*(c.type==='cart'?.045:.015);Epose(c.p,c,next);return true}
 function clamp(n,a,b){return Math.max(a,Math.min(b,n))}
 function finish(){if(!active()){cinema=null;hideSkip();return}const o=s.startOrigin,was=cinema;cinema=null;hideSkip();o.introDone=true;MaxxiaEngine.relocate(o.spawn,o.yaw,0);syncVoxelPlayer();resetMovementSample();play();MN.migratePack();chapter(o.name,'Your story begins');checkpoint()}
 function overlay(g,w,h){if(!active())return false;if(cinema.waiting){g.save();g.fillStyle='#100e0a';g.fillRect(0,0,w,h);g.fillStyle='#f0d7ab';g.textAlign='center';g.font='bold '+Math.max(20,Math.round(h*.035))+'px Georgia';g.fillText('Preparing your arrival…',w/2,h*.52);g.restore();return true}const t=cinema.elapsed,type=cinema.type,lines=type==='cart'?[[0,'Your senses return. The wheels roll over uneven stone.'],[4,'Mara, fellow prisoner: “Three provinces I have crossed, and it ends here.”'],[9,'Prisoner: “That is not the usual road to the yard.”'],[14,'Driver: “The wardstone is glowing. Hold on!”'],[19,'Guard: “The apparition! Get away from the gate!”']]:type==='ship'?[[0,'The vessel slows against the quay.'],[3,'Registry clerk: “Your name was on the release list. Welcome ashore.”'],[7,'Your papers are in order. The province is yours to explore.']]:[[0,'The air seems to turn inside out.'],[2,'A voice calls from the other side of the shattered wardstone.'],[5,'The spell breaks. You are free to move.']];const line=lines.filter(q=>t>=q[0]).at(-1)?.[1]??'';
  g.save();g.fillStyle='#0b0806';g.fillRect(0,0,w,h*.105);g.fillRect(0,h*.86,w,h*.14);g.font='bold '+Math.max(16,Math.round(h*.032))+'px Georgia';g.fillStyle='#e9d3a2';g.textAlign='center';g.fillText(line,w/2,h*.92,w*.94);
  if(type==='cart'){// Original bound wrists, small enough to leave the passengers visible.
   const sx=w/2,sy=h*.83;g.save();g.translate(sx,sy);g.scale(.46,.46);
   const poly=(points,color)=>{g.fillStyle=color;g.beginPath();points.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fill()};
   poly([[-130,70],[-64,3],[-29,-20],[-8,-6],[-16,38],[-68,85]],'#4e4335');poly([[130,70],[64,3],[29,-20],[8,-6],[16,38],[68,85]],'#4e4335');
   poly([[-68,14],[-39,-23],[-28,-35],[-9,-31],[8,-16],[0,14],[-35,29]],'#b97e51');poly([[68,14],[39,-23],[28,-35],[9,-31],[-8,-16],[0,14],[35,29]],'#a76a43');
   poly([[-43,-13],[-29,-30],[-14,-25],[-4,-13],[-13,-2]],'#d39965');poly([[43,-13],[29,-30],[14,-25],[4,-13],[13,-2]],'#d39965');
   g.strokeStyle='#b9a06d';g.lineWidth=7;for(let i=0;i<3;i++){g.beginPath();g.moveTo(-39,9+i*7);g.lineTo(39,11+i*7);g.stroke()}g.restore()}
  if(type==='disaster'&&t<1.5){g.fillStyle='rgba(181,123,255,'+(.35*(1-t/1.5))+')';g.fillRect(0,0,w,h)}
  g.fillStyle='#0b0806';g.fillRect(0,h*.86,w,h*.14);g.fillStyle='#e9d3a2';g.font='bold '+Math.max(15,Math.round(h*.029))+'px Georgia';g.textAlign='center';g.fillText(line,w/2,h*.92,w*.94);g.restore();return true
 }
 // Native low-poly carriage, two seated fellow prisoners, driver and horse.
 // Rendered in the world depth buffer with the same 8-float actor mesh format.
 function wagonMesh(){if(mesh)return mesh;const v=[],rgb=(r,g,b)=>[r/255,g/255,b/255];const wood=rgb(111,74,43),edge=rgb(74,48,30),iron=rgb(68,71,76),skin=rgb(183,134,99);
  function face(a,b,c,d,col){for(const p of [a,b,c,a,c,d])v.push(...p,...col,0,0)}
  function box(x,y,z,w,h,d,col){const a=[x,y,z],b=[x+w,y,z],c=[x+w,y+h,z],q=[x,y+h,z],e=[x,y,z+d],f=[x+w,y,z+d],g=[x+w,y+h,z+d],k=[x,y+h,z+d];face(a,b,c,q,col);face(f,e,k,g,col);face(e,a,q,k,col);face(b,f,g,c,col);face(q,c,g,k,col.map(n=>n*1.1));face(e,f,b,a,col.map(n=>n*.75))}
  function wheel(x,z){const n=12,R=.46,y=.38;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,pt=(r,a,z)=>[x+Math.cos(a)*r,y+Math.sin(a)*r,z];face(pt(R,a,z),pt(R,b,z),pt(R,b,z+.14),pt(R,a,z+.14),edge);face(pt(R,a,z),pt(R,b,z),pt(.34,b,z),pt(.34,a,z),iron)}box(x-.11,y-.1,z-.04,.22,.2,.22,iron);for(const dx of [-.32,.02])box(x+dx,y-.035,z+.025,.31,.07,.07,wood);box(x-.035,y-.32,z+.025,.07,.64,.07,wood)}
  box(-1.7,.65,-.85,3.8,.18,1.7,wood);for(const z of [-.85,.75]){box(-1.7,.83,z,3.8,.12,.1,edge);box(-1.7,1.31,z,3.8,.12,.1,wood);for(let x=-1.65;x<2.1;x+=.75)box(x,.8,z,.1,.63,.1,wood)}
  for(const x of [-1.18,1.28])for(const z of [-1,.86])wheel(x,z);
  box(.7,.91,-.7,.4,.12,1.4,edge);box(-1.4,.91,-.7,.4,.12,1.4,edge);box(2,.85,-.6,.45,.2,1.2,edge);
  function seated(x,z,col,look){box(x-.25,1.01,z-.2,.5,.59,.4,col);box(x-.15,1.62,z-.15,.3,.31,.3,skin);box(x-.17,1.84,z-.17,.34,.14,.32,edge);box(x+.04,1.66,z-.165,.13,.22,.04,edge);box(x+.04,1.66,z+.125,.13,.22,.04,edge);
   if(look<0){const faceX=x-.154,white=rgb(225,210,183),eye=rgb(54,46,37);for(const dz of [-.096,.046]){box(faceX,1.745,z+dz,.012,.04,.047,white);box(faceX-.003,1.751,z+dz+.016,.009,.03,.022,eye);box(faceX-.002,1.795,z+dz-.006,.015,.018,.06,edge)}box(faceX-.045,1.676,z-.022,.055,.066,.048,skin.map(v=>v*.88));box(faceX-.005,1.65,z-.048,.012,.018,.096,rgb(95,53,43));box(faceX+.02,1.61,z-.1,.07,.035,.2,skin.map(v=>v*.7))}
   for(const dz of [-.16,.08]){box(x+(look<0?-.42:.22),.98,z+dz,.43,.18,.13,col);box(x+(look<0?-.42:.52),.67,z+dz,.14,.36,.13,col);box(x-.32,1.12,z+dz,.38,.12,.13,skin)}box(x-.19,1.12,z-.13,.4,.07,.26,edge)}
  seated(1.05,-.49,rgb(75,102,85),-1);seated(1.05,.49,rgb(120,82,65),-1);seated(2.16,0,rgb(95,69,45),1);
  for(const z of [-.46,.46])box(2.2,.8,z,1.6,.1,.09,wood);box(3.5,.95,-.32,1.4,.6,.64,rgb(107,77,50));for(const x of [3.6,4.6])for(const z of [-.25,.1])box(x,.08,z,.18,.9,.17,edge);box(4.64,1.39,-.2,.32,.6,.4,wood);box(4.89,1.7,-.2,.46,.27,.4,wood);mesh=new Float32Array(v);return mesh
 }
 function models(){if(!active()||cinema.type!=='cart')return [];return [{vertices:wagonMesh(),p:[cinema.p[0]+.65,cinema.p[1]-.45,cinema.p[2]],yaw:0,tint:null}]}
 document.addEventListener('keydown',e=>{if(active()){e.preventDefault();e.stopImmediatePropagation();if(['Enter','Space','Escape'].includes(e.code))finish()}},true);
 document.addEventListener('mousedown',e=>{if(active()&&e.target.id!=='stSkip'){e.preventDefault();e.stopImmediatePropagation()}},true);
 return {originGreeting,open,scenarios,chosen,clear,caption,classKit,legacyLoadout,install,validate,siteForId,siteRows,tick,map,marker,startIntro,active,cineTick,finish,overlay,models,def,selection:()=>choice,physicalPlan,existingProperty}
})();globalThis.MaxxiaStartScenario=StartScenario;
