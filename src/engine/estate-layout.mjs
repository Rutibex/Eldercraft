const PROVINCES=[
 ['Malidor Heartlands','Imperial stone court','#c2b394','#786c61','#916440','#6e8752','gabled','Duke','House','lion','Great hall|Equerry chamber|Heraldic gallery'],
 ['Mycoria','Living fungal palace','#b2a8aa','#76666d','#a05078','#71935b','mushroom','Spore Sovereign','Grove','mushroom','Mycelial archive|Spore conservatory|Root shrine'],
 ['Gloamweald','Twilight keep','#6d6f79','#414352','#56436e','#536b54','spire','Night Count','Court','moon','Moonlit gallery|Blood cellar|Coven chamber'],
 ['Rustlands','Scrap-walled bastion','#a18b70','#624f46','#a45237','#a68b61','flat','Wasteland Baron','Stronghold','gear','Generator hall|Scrap workshop|Caravan depot'],
 ['Ironspine Dominion','Dwarven hold','#8c8981','#4c5055','#a27648','#73776c','stepped','Thane','Hall','hammer','Assay room|Ore vault|Forge council'],
 ['Saurath','Serpent temple palace','#bcad7c','#776945','#32927c','#648f52','stepped','Scaled King','Dynasty','sun','Sun sanctuary|Venom laboratory|Bathing pool'],
 ['Amber Hives','Amber hive citadel','#d2ad54','#8e632b','#b2743b','#a2a558','stepped','Hive Queen','Brood','bee','Brood nursery|Wax foundry|Royal chambers'],
 ['Sepulchral Marches','Ancestral necropolis','#ada59c','#6a656c','#777076','#827e6d','spire','Deathless Regent','Lineage','skull','Ancestor court|Ossuary|Soul archive'],
 ['Pale Crown','Timber and frost-stone stronghold','#94785e','#605141','#bfd3df','#a4bdc2','gabled','Jarl','Clan','snow','Mead hall|Frost shrine|Hunting lodge'],
 ['Thousand Isles','Sea-lord palace','#d5c4a5','#8c8274','#388488','#728b71','gabled','Sea Prince','Admiralty','anchor','Chart room|Admiral suite|Customs office'],
 ['Violet Crucible','Arcane citadel','#b1a0c1','#695878','#6f4c9f','#928baf','spire','Archmagister','Conclave','star','Spell laboratory|Astral observatory|Runic archive'],
 ['Aether Principalities','Aetherstone sky palace','#c4c8cf','#858c9c','#7185bb','#8eaaa2','dome','Sky Prince','Principality','wing','Engine chamber|Aether observatory|Sky dock']
].map(([name,style,stone,shadow,roof,ground,roofType,title,house,emblem,unique])=>({name,style,stone,shadow,roof,ground,roofType,title,house,emblem,unique:unique.split('|')}));
const SCALES={household:{w:11,d:11,levels:1,tower:2,keep:2},manor:{w:13,d:11,levels:2,tower:3,keep:3},castle:{w:17,d:15,levels:3,tower:5,keep:5},citadel:{w:21,d:19,levels:4,tower:7,keep:6}};
const TYPES={
 court:{color:'#b89861',role:'Courtier',use:'Audience, petitions, feasts and diplomatic business',names:['Audience hall','Council chamber','Feasting room','Heraldic gallery','Court antechamber','Guest salon','Petition chamber','Music gallery']},
 residential:{color:'#9a7897',role:'Household servant',use:'Sleep, privacy, domestic schedules and guest accommodation',names:['Noble apartment','Guest bedchamber','Household suite','Servants’ dormitory','Family sitting room','Dressing chamber','Guest quarters','Retainer’s room']},
 military:{color:'#a8655b',role:'Household knight',use:'Guard shifts, weapons, training and defensive musters',names:['Armoury','Guardroom','Barracks','Training hall','Watch chamber','Squire’s quarters','Banner room','Quartermaster']},
 service:{color:'#779968',role:'Steward',use:'Stores, food production, household income and daily labour',names:['Kitchen','Pantry','Bakery','Wine store','Laundry','Servants’ hall','Workshop','Granary','Scullery','Dry goods store','Stable office']},
 scholarship:{color:'#6596ab',role:'Court scholar',use:'Research, magical services, books and specialist training',names:['Library','Scribe’s office','Alchemy laboratory','Map archive','Study','Enchantment workshop','Observatory','Instrument room']},
 sacred:{color:'#bd9dba',role:'Chaplain',use:'Worship, funerary rites and family remembrance',names:['Chapel','Votive shrine','Family crypt','Reliquary','Ancestral sanctuary','Prayer chamber']},
 treasury:{color:'#b4a851',role:'Treasurer',use:'Royal records, taxes, wealth, equipment and secured holdings',names:['Treasury','Strongroom','Title archive','Tax office','Coin store','Deed registry','Heirloom vault']},
 subterranean:{color:'#687582',role:'Keeper',use:'Underground storage, hidden routes and prisoners',names:['Cellar','Cistern','Dungeon cell','Crypt passage','Supply vault','Escape gallery','Undercroft','Old foundations']},
 circulation:{color:'#525953',role:'Patrol',use:'Passage and vertical stairs',names:['Gallery']},
 outdoor:{color:'#66864f',role:'Groundskeeper',use:'Guard muster, public assemblies and estate gardens',names:['Courtyard']}
};
const h32=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const rng=seed=>{let n=h32(seed);return ()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}};
const pick=(r,arr)=>arr[Math.floor(r()*arr.length)];
const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const key=(x,z)=>x+','+z;
const rect=(x,z,w,d)=>Array.from({length:w*d},(_,i)=>[x+i%w,z+Math.floor(i/w)]);
const range=(n)=>Array.from({length:n},(_,i)=>i);
// The provincial grammar picks different topology, foundations, elevations,
// building shapes, isolation/bridge rules, functions and massing.
const REGIONAL=[
 {grammar:'Imperial landed household',topology:'longhouse',terrain:'grass',root:[5,7,'rect','gabled',2],units:[[3,5,'rect','gabled','service',1],[3,7,'rect','gabled','residential',2],[3,3,'rect','gate','military',2],[5,5,'rect','gabled','court',2]],gap:[0,1],label:['Service lodge','Knight’s hall','Watchtower','Retainer wing']},
 {grammar:'Branching mycelial root-palace',topology:'branch',terrain:'forest',root:[7,7,'pod','mushroom',4],units:[[5,5,'pod','mushroom','residential',3],[7,7,'pod','mushroom','sacred',4],[5,7,'pod','mushroom','service',3]],gap:[1,3],label:['Root pavilion','Mycelial chamber cluster','Spore lodge','Rootbridge sanctuary']},
 {grammar:'Gothic cathedral and coven spires',topology:'axial',terrain:'gloom',root:[7,11,'cross','gothic',4],units:[[5,7,'cross','gothic','sacred',3],[3,3,'pod','spire','military',6],[5,5,'pod','spire','scholarship',6],[5,9,'rect','gothic','residential',3]],gap:[0,2],label:['Witch coven tower','Midnight cloister','Black chapel','Night court residence']},
 {grammar:'Industrial fortress, depots and refinery yards',topology:'industrial',terrain:'dust',root:[9,7,'rect','factory',3],units:[[5,11,'rect','factory','service',2],[9,5,'cross','factory','treasury',2],[3,3,'rect','stack','military',5],[7,7,'rect','flat','residential',3]],gap:[0,2],label:['Factory shed','Foundry block','Scrap yard office','Watch silo']},
 {grammar:'Underground halls and deep mine-gate network',topology:'tunnel',terrain:'rock',root:[9,7,'cross','bunker',1],units:[[5,11,'rect','bunker','service',1],[7,7,'cross','bunker','treasury',1],[3,9,'rect','bunker','military',1],[7,5,'rect','bunker','residential',1]],gap:[2,5],label:['Deep forge gallery','Ore vault complex','Clanhall under the mountain','Lifthouse']},
 {grammar:'Terraced temple-pyramids and causeways',topology:'terrace',terrain:'jungle',root:[11,11,'taper','temple',5],units:[[7,7,'taper','temple','sacred',4],[5,9,'rect','stepped','court',2],[5,5,'taper','temple','scholarship',4],[7,5,'rect','flat','service',2]],gap:[1,2],label:['Sun pyramid','Royal terrace','Scaled sanctuary','Processional pavilion']},
 {grammar:'Wax-cell hive aggregation',topology:'hive',terrain:'amber',root:[7,7,'pod','hive',5],units:[[5,5,'pod','hive','residential',4],[7,7,'pod','hive','service',3],[3,3,'pod','hive','military',5],[5,5,'pod','hive','sacred',4]],gap:[1,2],label:['Brood cell cluster','Nectar chamber','Wax court','Honeycomb tower']},
 {grammar:'Processional necropolis over layered crypts',topology:'necropolis',terrain:'ash',root:[9,9,'taper','tomb',3],units:[[5,7,'cross','tomb','sacred',2],[5,5,'pod','tomb','treasury',3],[3,9,'rect','gothic','subterranean',1],[7,5,'rect','tomb','residential',2]],gap:[1,4],label:['Ancestor mausoleum','Sepulchral gallery','Ossuary pavilion','Mortuary chapel']},
 {grammar:'Timber longhouse assembly and hill forts',topology:'longhouse',terrain:'snow',root:[5,13,'rect','nordic',3],units:[[3,11,'rect','nordic','residential',2],[5,9,'rect','nordic','court',2],[3,3,'rect','nordic','military',4],[5,7,'rect','nordic','service',2]],gap:[0,2],label:['Clan longhouse','Hearth hall','Hill watchtower','Hunting lodge']},
 {grammar:'Island strongholds and harbour bridges',topology:'islands',terrain:'water',root:[7,9,'pod','naval',5],units:[[5,9,'rect','naval','service',3],[5,5,'pod','lighthouse','military',6],[7,5,'rect','naval','court',2],[5,7,'pod','naval','residential',3]],gap:[3,6],label:['Harbour island','Merchant’s wharf','Lighthouse tower','Admiralty pavilion']},
 {grammar:'Needle towers and elevated arcane bridges',topology:'spires',terrain:'arcane',root:[5,5,'pod','arcane',10],units:[[3,5,'pod','arcane','scholarship',8],[5,5,'pod','arcane','scholarship',7],[3,3,'pod','spire','military',9],[5,7,'pod','arcane','residential',6]],gap:[3,5],label:['Leyline spire','Astral laboratory','Sorcerer’s needle','Astronomical tower']},
 {grammar:'Floating citadels and levitating skybridges',topology:'sky',terrain:'sky',root:[7,7,'pod','dome',7],units:[[5,5,'pod','dome','scholarship',6],[7,5,'pod','dome','court',4],[5,9,'rect','naval','service',4],[3,3,'pod','arcane','military',7]],gap:[3,7],label:['Aether dome','Floating estate','Sky dock platform','Levitation engine tower']}
];
function layoutForLevel(m,f){
 let w=m.w,d=m.d,x=m.x,z=m.z;
 if(m.shape==='taper'&&f>=0){
  const inset=Math.min(Math.floor((Math.min(w,d)-3)/2),Math.floor(f/Math.max(1,m.taperEvery??1)));
  x+=inset;z+=inset;w-=2*inset;d-=2*inset;
 }
 return {...m,x,z,w,d};
}
function footprint(m){
 const corners=m.shape==='pod'&&m.w>=5&&m.d>=5,cross=m.shape==='cross'&&m.w>=5&&m.d>=5,cx=m.x+Math.floor(m.w/2),cz=m.z+Math.floor(m.d/2);
 return rect(m.x,m.z,m.w,m.d).filter(([x,z])=>(!corners||!((x===m.x||x===m.x+m.w-1)&&(z===m.z||z===m.z+m.d-1)))&&(!cross||Math.abs(x-cx)<=1||Math.abs(z-cz)<=1));
}
function outline(m){
 const {x,z,w,d}=m;
 if(m.shape==='round'||m.shape==='hex'){const n=m.shape==='hex'?6:14;return range(n).map(i=>[x+w/2+Math.cos(i*2*Math.PI/n)*w/2,z+d/2+Math.sin(i*2*Math.PI/n)*d/2])}
 if(m.shape==='cross'&&w>=5&&d>=5){const a=x+Math.floor(w/2)-1,b=z+Math.floor(d/2)-1;return [[a,z],[a+3,z],[a+3,b],[x+w,b],[x+w,b+3],[a+3,b+3],[a+3,z+d],[a,z+d],[a,b+3],[x,b+3],[x,b],[a,b]]}
 if(m.shape==='pod'&&w>=5&&d>=5)return [[x+1,z],[x+w-1,z],[x+w-1,z+1],[x+w,z+1],[x+w,z+d-1],[x+w-1,z+d-1],[x+w-1,z+d],[x+1,z+d],[x+1,z+d-1],[x,z+d-1],[x,z+1],[x+1,z+1]];
 return [[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
}
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.z<b.z+b.d&&a.z+a.d>b.z;
const shuffle=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function regionalPlan(seed,province,scale,family){
 const R=REGIONAL[province],r=rng('regional:'+seed+'|'+province+'|'+scale+'|'+family),rank=['manor','castle','citadel'].indexOf(scale),ms=[],nodes=[],form=family==='native'?pick(r,['radial','axial','branch','dense']):({citadel:'dense',palace:'axial',wizard:'radial',march:'axial',compound:'branch'})[family]??'branch';
 const T=R.topology,depth=T==='tunnel'?-3-rank:T==='necropolis'?-2-rank:0,variation=()=>Math.floor(r()*2),roofBase=R.root;
 const levelsFor=n=>T==='tunnel'?1:Math.max(1,n+rank-1+(family==='wizard'?1:0)+variation());
 function make(id,name,x,z,w,d,shape,roof,role,levels,base=depth,kind='wing'){
  return {id,name,x,z,w,d,shape,roof,role,levels,base,axis:w>d?'x':d>w?'z':'cross',kind,taperEvery:rank===2?2:1};
 }
 // Province zero uses a new compact set of imperial halls when the user
 // chooses native; the old manually defined Malidor families remain.
 const root=make('keep',R.rootName??(T==='tunnel'?'Deep Thane’s hall':T==='sky'?'Sky prince’s dome':T==='spires'?'Archmagister’s needle':T==='hive'?'Queen’s royal cell':T==='necropolis'?'Ancestor citadel':T==='industrial'?'Warlord’s foundry':T==='terrace'?'Royal sun temple':T==='longhouse'?'Great jarl’s hall':T==='islands'?'Sea prince’s island':province===2?'Night count’s cathedral':'Living root palace'),0,0,roofBase[0]+(rank===2?2:0),roofBase[1]+(rank===2?2:0),roofBase[2],roofBase[3],'court',levelsFor(roofBase[4]),depth,'keep');
 root.axis=['pod','cross'].includes(root.shape)?'cross':root.w>root.d?'x':'z';ms.push(root);nodes.push(root);
 let gate=make('gate',T==='sky'?'Arrival platform':T==='islands'?'Landing pier':T==='tunnel'?'Mountain gate':T==='branch'?'Root gate':'Outer entrance',Math.floor(root.w/2)-1,root.d,3,3,'rect',T==='tunnel'?'bunker':T==='industrial'?'flat':T==='longhouse'?'nordic':'gate','military',Math.max(1,Math.min(3,root.levels)),depth,'gate');gate.axis='z';ms.push(gate);nodes.push(gate);
 let serial=0;
 const forecourtReserve={x:gate.x-1,z:gate.z+gate.d,w:gate.w+2,d:3};
 const blocks=(m)=>overlap(m,forecourtReserve)||ms.some(o=>overlap(m,o));
 const formSides=form==='axial'?[0,2,1,3]:form==='radial'?[1,3,0,2]:[0,1,2,3],primary=Math.floor(r()*4);
 function attach(parent,spec,id,name){
  let [w,d,shape,roof,role,height]=spec;
  // Aspect ratio, orientation, wing length and height vary at each seed.
  if(shape!=='pod'&&shape!=='taper'&&r()<.5)[w,d]=[d,w];
  if(rank===2&&r()<.55){if(w>=d)w+=2;else d+=2}
  if(rank===0&&Math.max(w,d)>9){if(w>d)w-=2;else d-=2}
  const lv=levelsFor(height),base=T==='tunnel'?depth-(r()<.45?1:0):T==='necropolis'?depth-(r()<.25?1:0):0;
  let nGap=R.gap[0]+Math.floor(r()*(R.gap[1]-R.gap[0]+1));if(form==='dense'&& !['islands','sky','spires','tunnel'].includes(T))nGap=Math.max(0,nGap-1);
  const dirs=shuffle(r,formSides.map(x=>(x+primary)%4));
  for(const dir of dirs)for(const gap of [...new Set([nGap,R.gap[0],0])]){
   if(['islands','sky','spires'].includes(T)&&gap<2)continue;
   const horiz=dir===0||dir===2,shifts=shuffle(r,[0,0,-1,1,-2,2,-3,3]);
   for(const delta of shifts){
    let x,z;if(horiz){x=dir===0?parent.x+parent.w+gap:parent.x-w-gap;z=Math.round(parent.z+(parent.d-d)/2)+delta}
    else{z=dir===1?parent.z+parent.d+gap:parent.z-d-gap;x=Math.round(parent.x+(parent.w-w)/2)+delta}
    const a=make(id,name,x,z,w,d,shape,roof,role,lv,base,shape==='pod'?'pod':shape==='taper'?'terrace':'wing');if(['pod','cross'].includes(shape))a.axis='cross';if(blocks(a))continue;
    const lo=horiz?Math.max(parent.z,a.z):Math.max(parent.x,a.x),hi=horiz?Math.min(parent.z+parent.d,a.z+d):Math.min(parent.x+parent.w,a.x+w);
    if(hi-lo<2)continue;
    let bridge=null;const f=Math.max(parent.base,a.base);
    if(gap){
     const mid=Math.floor((lo+hi-1)/2),bridgeBase=['spires','sky'].includes(T)?Math.min(parent.levels-1,a.levels-1,1+variation()):f;
     const bx=horiz?(dir===0?parent.x+parent.w:a.x+a.w):mid,bz=horiz?mid:(dir===1?parent.z+parent.d:a.z+a.d);
     bridge=make('link'+id,T==='tunnel'?'Carved connector':T==='sky'||T==='spires'?'Elevated skybridge':T==='islands'?'Harbour causeway':T==='branch'?'Living rootbridge':'Covered passage',bx,bz,horiz?gap:1,horiz?1:gap,'rect',T==='tunnel'?'bunker':T==='sky'||T==='spires'?'skybridge':T==='islands'?'dock':'connector','circulation',bridgeBase+1,bridgeBase,'bridge');bridge.axis=horiz?'x':'z';
     if(blocks(bridge))continue;
    }else if(!footprint(layoutForLevel(parent,f)).some(([X,Z])=>footprint(layoutForLevel(a,f)).some(([u,v])=>Math.abs(X-u)+Math.abs(Z-v)===1)))continue;
    // Physical attachment at the connector’s actual floor, including clipped
    // corners and shrinking upper floors. No fictional graph-only edges.
    if(bridge){const bf=bridge.base,fc=footprint(bridge),touch=m=>footprint(layoutForLevel(m,bf)).some(([X,Z])=>fc.some(([u,v])=>Math.abs(X-u)+Math.abs(Z-v)===1));if(!touch(parent)||!touch(a))continue;ms.push(bridge)}
    ms.push(a);nodes.push(a);return a;
   }
  }
  return null;
 }
 const n=(scale==='household'?3:[7,12,17][rank])+(form==='branch'?2:form==='dense'?1:0),mainAxis=['axial','longhouse','industrial','tunnel','necropolis','terrace'].includes(T);
 let last=root;
 for(let i=0;i<n;i++){
  const spec=pick(r,R.units).slice(),label=pick(r,R.label),num=++serial,name=label+' '+num;
  let parents=form==='radial'?[root,...shuffle(r,nodes.filter(v=>v!==gate&&v!==root))]:form==='axial'?[last,...shuffle(r,nodes.filter(v=>v!==last&&v!==gate))]:form==='branch'?[...shuffle(r,nodes.slice(Math.max(0,nodes.length-5)).filter(v=>v!==gate)),...shuffle(r,nodes.filter(v=>v!==gate))]:shuffle(r,nodes.filter(v=>v!==gate)).sort((a,b)=>Math.hypot(a.x+a.w/2-root.w/2,a.z+a.d/2-root.d/2)-Math.hypot(b.x+b.w/2-root.w/2,b.z+b.d/2-root.d/2));
  let a=null;for(const parent of parents){a=attach(parent,spec,'wing'+num,name);if(a)break}if(a)last=a;
 }
 // Standardize coordinate origin, apply seeded mirror/quarter turn, thus preserve
 // all room adjacencies while varying global orientation and approach.
 const rot=Math.floor(r()*4),flip=r()<.5;
 for(const m of ms){if(flip)m.x=-m.x-m.w;for(let k=0;k<rot;k++){const x=m.x;m.x=-m.z-m.d;m.z=x;[m.w,m.d]=[m.d,m.w];if(m.axis!=='cross')m.axis=m.axis==='x'?'z':'x'}}
 const minX=Math.min(...ms.map(m=>m.x)),minZ=Math.min(...ms.map(m=>m.z));
 for(const m of ms){m.x-=minX-1;m.z-=minZ-1}
 const W=Math.max(...ms.map(m=>m.x+m.w))+2,D=Math.max(...ms.map(m=>m.z+m.d))+2;
 return {ms,W,D,grammar:R.grammar+' · '+form+' plan',terrain:R.terrain,regional:true};
}

function generate(seed=824719,province=0,scale='castle',family='citadel'){
 const requestedFamily=family;if(province===0&&family==='native')family=pick(rng(seed+'|malidor'),['citadel','palace','wizard','march','compound']);
 const P=PROVINCES[province],s=SCALES[scale],r=rng(seed+'|'+province+'|'+scale+'|'+family);
 let W=s.w,D=s.d,L=s.levels,T=s.tower,K=s.keep;
 if(family==='palace'){W+=4;D+=2;L=Math.max(2,L);T=Math.max(3,T-1);K=Math.max(L+1,K-1)}
 if(family==='wizard'){W-=2;D+=2;T+=1;K+=3;L=Math.max(2,L-1)}
 if(family==='march'){W+=2;T+=1;K+=1}
 const ms=[],add=(id,name,x,z,w,d,levels,axis,kind,role,base=-1)=>ms.push({id,name,x,z,w,d,levels,axis,kind,role,base});
 let v=()=>r()<.42?1:0;
 add('nw','Northwest tower',0,0,3,3,T+v(),'cross','tower','military');
 add('ne','Northeast tower',W-3,0,3,3,T+v(),'cross','tower','scholarship');
 add('sw','Southwest tower',0,D-3,3,3,T-1+v(),'cross','tower','military');
 add('se','Southeast tower',W-3,D-3,3,3,T-1+v(),'cross','tower','treasury');
 add('north','High court wing',3,0,W-6,3,L+v(),'x','wing','court');
 add('south','Gatehouse & barracks',3,D-3,W-6,3,L,'x','wing','military');
 add('west','Household wing',0,3,3,D-6,L,'z','wing','residential');
 add('east','Service & temple wing',W-3,3,3,D-6,L+v(),'z','wing','service');
 let kw=family==='palace'?7:5,kd=family==='wizard'?5:family==='palace'?5:4;kw=Math.min(kw,W-6);kd=Math.min(kd,D-7);
 add('keep',family==='wizard'?'Archmage’s tower':family==='palace'?'Grand palace':'High keep',Math.floor((W-kw)/2),3,kw,kd,K,'z','keep','court');
 const gx=Math.floor((W-3)/2);
 add('gate','Grand gatehouse',gx,D,3,3,Math.max(2,L),'z','gate','military',0);
 if(family==='march'||scale==='citadel'){
  add('gatewest','Outer gate tower',gx-3,D,3,3,Math.max(3,T-2),'cross','tower','military',0);
  add('gateeast','Outer gate tower',gx+3,D,3,3,Math.max(3,T-2),'cross','tower','military',0);
 }
 if(family==='wizard')add('observatory','Astral observatory',Math.floor((W-3)/2),3+kd,3,Math.min(3,D-6-kd),K-1,'cross','tower','scholarship',0);
 if(family==='palace')add('gardenwing','Garden pavilion',-3,3,3,5,2,'z','annex','court',0);
 if(scale!=='manor'||family==='palace'){
   const z=Math.floor(D/2)-2;
   add('annex','Chapel & archives',W,z,3,5,Math.max(2,L-1),'z','annex','sacred',0);
   if((scale==='citadel'&&family!=='palace')||family==='march')add('outer','Retainers’ court',-3,z-1,3,7,L,'z','annex','residential',0)
 }
 // A separate asymmetrical grammar for manors and sprawling households:
 // the modules grow off a central hall rather than enclosing a rectangle.
 if(family==='compound'){
  ms.length=0;const q=Math.floor(W/2),z=D-8;
  add('gate','Forecourt gate',q,D,3,3,2,'z','gate','military',0);
  add('south','Retainers’ hall',q-3,D-3,9,3,L,'x','wing','military');
  add('keep','Great household',q-2,z,5,5,K,'z','keep','court');
  add('nw','Ancestral tower',q-2,z-3,3,3,T,'cross','tower','sacred');
  add('ne','Wizard’s lodge',q+1,z-3,3,3,T+1,'cross','tower','scholarship');
  add('west','Domestic wing',q-8,z,6,3,L,'x','wing','residential');
  add('outer','Retainers’ court',q-11,z-1,3,5,L,'z','annex','residential',0);
  add('east','Service wing',q+3,z+2,6,3,L,'x','wing','service');
  add('se','Treasury tower',q+9,z+2,3,3,T,'cross','tower','treasury');
  add('annex','Chapel & archives',q-8,z-3,3,3,Math.max(2,L),'cross','annex','sacred',0);
  if(scale!=='manor')add('extension','Long household gallery',q-8,z-6,5,3,L,'x','annex','residential',0);
 }
 let grammar='Malidori courtyard and household tradition',terrain='grass',regional=false;
 if(province!==0||scale==='household'){const plan=regionalPlan(seed,province,scale,requestedFamily);ms.splice(0,ms.length,...plan.ms);W=plan.W;D=plan.D;grammar=plan.grammar;terrain=plan.terrain;regional=true;}
 const labels=['Alder','Ash','Black','Golden','High','Kestrel','Ivory','Iron','Moon','Rose','Silver','Storm','Thorn','Violet','Winter','Wolf'];
 const suffix=['watch','fall','spire','gate','hold','mere','hall','crest','march','reach','crown','bridge','stone','ward','keep','haven'];
 const house=pick(r,labels)+pick(r,suffix),seat=pick(r,['Citadel','Fortress','Palace','Hold','Seat'])+' of '+house,holder=pick(r,['Aldren','Cerys','Dorian','Elys','Fenric','Isolde','Keth','Maelis','Nara','Orren','Ravena','Tamsin','Varen'])+' '+house;
 const rooms=[],doors=[],byId={},gridByLevel=new Map(),poolCounts={};
 function make(m,level,cells,category,forced=null){
   const id=m.id+':'+level+':'+rooms.length,kind=TYPES[category],countKey=m.id+':'+category,idx=poolCounts[countKey]??0;poolCounts[countKey]=idx+1;
   let label=forced??(category==='scholarship'&&r()<.25?pick(r,P.unique):pick(r,kind.names));
   const q={id,module:m.id,level,cells,category,label,role:kind.role,use:kind.use,ordinal:idx+1,near:[],floorArea:cells.length*36};
   rooms.push(q);byId[id]=q;if(!gridByLevel.has(level))gridByLevel.set(level,new Map());const g=gridByLevel.get(level);for(const [x,z] of cells){if(g.has(key(x,z)))throw Error('Overlapping rooms');g.set(key(x,z),id)}return q;
 }
 const edges=new Set();
 function connect(a,b,at=null,vertical=false){if(!a||!b||a.id===b.id)return;const k=[a.id,b.id].sort().join('|');if(edges.has(k))return;edges.add(k);a.near.push(b.id);b.near.push(a.id);doors.push({a:a.id,b:b.id,at,vertical,level:a.level})}
 function category(m,f,i){
   if(f<0)return pick(r,['subterranean','subterranean',m.role,'treasury','sacred','service']);
   if(m.id==='keep'){if(f===0)return pick(r,['court','court','military']);if(f===1)return pick(r,['court','residential','treasury']);if(f>=m.levels-2)return pick(r,['scholarship','residential','treasury','sacred']);return pick(r,['court','residential','scholarship']);}
   if(m.id==='gate')return pick(r,['military','military','service']);
   if(regional)return pick(r,[m.role,m.role,m.role,'residential','service','scholarship','treasury']);
   if(m.id==='south')return pick(r,f===0?['military','military','service']:['military','military','residential']);
   if(m.id==='north')return pick(r,f===0?['court','court','treasury','military']:['court','residential','scholarship']);
   if(m.id==='east')return pick(r,f===0?['service','service','service','sacred']:['service','scholarship','residential','sacred']);
   if(m.id==='west')return pick(r,f===0?['service','residential','residential']:['residential','residential','residential','court']);
   return pick(r,[m.role,m.role,m.role,'residential','treasury','scholarship']);
 }
 const halls=new Map(),hkey=(m,f)=>m.id+':'+f;
 const adj=(g,q,filter)=>{const out=[];for(const [x,z] of q.cells)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=byId[g.get(key(x+dx,z+dz))];if(!n||n===q||!filter(n))continue;out.push({a:q,b:n,at:[x+.5+dx*.5,z+.5+dz*.5]})}return out};
 for(const m of ms)for(let f=m.base;f<m.levels;f++){
  const mp=layoutForLevel(m,f),cells=footprint(mp),cx=mp.x+Math.floor(mp.w/2),cz=mp.z+Math.floor(mp.d/2);
  let hc=cells.filter(([x,z])=>m.kind==='bridge'||mp.axis==='cross'?(m.kind==='bridge'||x===cx||z===cz):mp.axis==='x'?z===cz:x===cx);
  const hall=make(m,f,hc,'circulation',m.kind==='bridge'?m.name:m.kind==='tower'||m.kind==='pod'?'Tower stair & landing':f<0?'Undercroft passage':'Gallery & stair');if(m.kind!=='bridge')hall.stair=[cx,cz];if(m.id==='gate'&&f===0){hall.label='Grand entrance passage';hall.role='Gate warden';}halls.set(hkey(m,f),hall);
  const other=cells.filter(([x,z])=>!hc.some(([a,b])=>a===x&&b===z));
  if(m.kind==='bridge'){}
  else if(mp.axis==='cross'){for(const sx of [-1,1])for(const sz of [-1,1]){const q=other.filter(([x,z])=>Math.sign(x-cx)===sx&&Math.sign(z-cz)===sz);if(q.length)make(m,f,q,category(m,f,0),m.id==='keep'&&f===0&&sx===-1&&sz===-1?P.title+'’s throne room':null)}}
  else {
   const long=mp.axis==='x'?mp.w:mp.d,c0=mp.axis==='x'?mp.x:mp.z,short=mp.axis==='x'?mp.d:mp.w,short0=mp.axis==='x'?mp.z:mp.x,mid=short0+Math.floor(short/2);
   for(const side of [-1,1]){const a=side<0?short0:mid+1,n=side<0?mid-short0:short0+short-mid-1;if(n<=0)continue;let i=0;while(i<long){const remaining=long-i,span=remaining>=3&&r()<.34?2:remaining===2&&r()<.5?2:1;
     const q=(mp.axis==='x'?rect(c0+i,a,span,n):rect(a,c0+i,n,span)).filter(([x,z])=>cells.some(([a,b])=>x===a&&z===b));if(!q.length){i+=span;continue}let forced=null,cat=category(m,f,i);
     if(m.id==='keep'&&f===0&&side<0&&i===0){cat='court';forced=P.title+'’s throne room'}
     if(m.id==='keep'&&f===1&&side===1&&i===0){cat='residential';forced='Private royal apartments'}
     if(m.id==='keep'&&f===m.levels-1&&i===0){cat='scholarship';forced=P.unique[side<0?0:1]}
     if(m.id==='east'&&f===0&&i===0&&side===1){cat='service';forced=P.unique[2]}
     if(m.id==='south'&&f===0&&side===1&&i===0){cat='military';forced='Main gate guardroom'}
     make(m,f,q,cat,forced);i+=span;
   }}
  }
  const g=gridByLevel.get(f);for(const q of rooms.filter(q=>q.module===m.id&&q.level===f&&q.category!=='circulation')){const a=adj(g,q,n=>n===hall)[0];if(!a)throw Error('Room without hall '+q.id);connect(a.a,a.b,a.at);}
  const prev=halls.get(hkey(m,f-1));if(prev)connect(prev,hall,hall.stair,true);
 }
 // Each neighboring building shares one physical doorway on each common level.
 for(const [f,g] of gridByLevel){const pairs=new Map();for(const q of rooms.filter(q=>q.level===f)){for(const a of adj(g,q,n=>n.module!==q.module)){const k=[q.module,a.b.module].sort().join('|'),score=+(q.category==='circulation')+ +(a.b.category==='circulation');if(!pairs.has(k)||pairs.get(k).score<score)pairs.set(k,{...a,score})}}for(const a of pairs.values())connect(a.a,a.b,a.at);}
 const groundMap=gridByLevel.get(0);
 let courtCells;
 if(!regional)courtCells=(family==='compound'?rect(Math.floor(W/2)-8,D-5,5,2):rect(3,3,W-6,D-6)).filter(([x,z])=>!groundMap.has(key(x,z)));
 else{const gate=ms.find(m=>m.id==='gate'),root=ms.find(m=>m.id==='keep'),center=[gate.x+gate.w/2,gate.z+gate.d/2],rc=[root.x+root.w/2,root.z+root.d/2],candidates=footprint(gate).flatMap(([x,z])=>[[x+1,z],[x-1,z],[x,z+1],[x,z-1]]).filter(([x,z])=>!groundMap.has(key(x,z))).sort((a,b)=>Math.hypot(b[0]-rc[0],b[1]-rc[1])-Math.hypot(a[0]-rc[0],a[1]-rc[1]));
 const first=candidates[0],seen=new Set([key(...first)]),queue=[first],limit=Math.max(0,['manor','castle','citadel'].indexOf(scale))*12+24;
 for(let i=0;i<queue.length&&queue.length<limit;i++){const [x,z]=queue[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=[x+dx,z+dz],k=key(...a);if(seen.has(k)||groundMap.has(k)||Math.hypot(a[0]-center[0],a[1]-center[1])>9||queue.length>=limit)continue;seen.add(k);queue.push(a)}}courtCells=queue}
 const court=make({id:'court'},0,courtCells,'outdoor',terrain==='sky'?'Arrival terrace':terrain==='water'?'Harbour landing':terrain==='rock'?'Gate forecourt':'Estate forecourt & gardens');
 const ground=gridByLevel.get(0),chosen=new Set();for(const a of adj(ground,court,n=>n.module!=='court')){if(chosen.has(a.b.module))continue;chosen.add(a.b.module);connect(a.a,a.b,a.at)}
 const entry=halls.get('gate:0');const visited=new Set([entry.id]),queue=[entry];for(let i=0;i<queue.length;i++)for(const id of queue[i].near)if(!visited.has(id)){visited.add(id);queue.push(byId[id])}
 if(visited.size!==rooms.length)throw Error('Unreachable room count '+(rooms.length-visited.size));
 const interior=rooms.filter(x=>!['circulation','outdoor'].includes(x.category)),counts=Object.fromEntries(Object.keys(TYPES).map(k=>[k,interior.filter(x=>x.category===k).length]));
 return {schema:'maxxia-estate-prototype-2',seed,province,scale,family:requestedFamily,grammar,terrain,regional,P,W,D,ms,rooms,doors,byId,entry:entry.id,seat,holder,house,interior:interior.length,counts,maxFloor:Math.max(...ms.map(m=>m.levels-1)),minFloor:Math.min(...ms.map(m=>m.base)),reachable:visited.size,area:interior.reduce((s,q)=>s+q.floorArea,0),residentCapacity:interior.filter(q=>q.category==='residential').reduce((s,q)=>s+Math.max(2,q.cells.length*2),0)};
}

export { generate as estateLayout, PROVINCES as ESTATE_PROVINCES, TYPES as ROOM_TYPES, layoutForLevel,footprint,outline,h32 as estateHash };
