// MN01–07. Material stock is still the same construction ledger. Five-litre
// fragments, bulk piles, loaded carts and ore stations are persistent adjuncts
// with real transfers, not a second source of free construction blocks.
const MN=(()=>{
 const K=MaxxiaMiningKernel,U=K.UNITS,A=MaxxiaAetherstone,TOOLS=K.TOOLS;
 const modes={storage:'Bulk stockyard',mill:'Ore crusher',composter:'Ore washing table',furnace:'Concentrate smelter',workbench:'Assay bench',autocrafter:'Powered rock boring machine',hopper:'Freight loading chute',dropper:'Freight unloading chute',elevator:'Ore hoist freight deck'};
 const limits={storage:50000000,mill:8000000,composter:5000000,furnace:5000000,workbench:1000000,autocrafter:12000000,hopper:4000000,dropper:4000000,elevator:4000000,cart:4000000};
 const deviceMass={walltorch:650,lantern:2500,sign:3000,wire:500,rail:18000,poweredRail:22000,detectorRail:22000,minecart:90000,storage:35000,hopper:45000,mill:160000,composter:35000,workbench:50000,furnace:220000,anvil:95000,elevator:240000,scaffold:8500,wooddoor:28000,irondoor:65000,table:18000,chair:5000,bedroll:1600,bed:38000,bookcase:45000,barrel:20000};
 const fluids={bucket:1200,water:11200,lava:28000,slime:13300,oil:9700,acid:14000};
 const ledger=()=>({blocks:{},parts:{},goods:{}});
 const empty=q=>!Object.keys(q.blocks).length&&!Object.keys(q.parts).length&&!Object.keys(q.goods).length;
 const key=p=>p.join(','),add=(o,k,n)=>{if(n){o[k]=(o[k]??0)+n;if(o[k]<=0)delete o[k]}};
 const totalCount=o=>Object.values(o).reduce((a,n)=>a+n,0);
 const block=k=>MaxxiaEngine.mnBlock(+k);
 const numeric=k=>/^\d+$/.test(String(k))&&+k>0;
 const stockKey=k=>numeric(k)&&!!MX.stockNames()[k];
 const materialKey=k=>numeric(k)&&Object.hasOwn(K.DENSITY,k)&&![21,23,6823].includes(+k);
 const goodsKey=k=>!!CAT.templates[k]&&(!!K.ITEMS[k]||k.startsWith('MX-CR02-')||k.startsWith('MX-UG-')||['MX-ME45-stone','MX-ME45-wood','MX-ME45-brick','MX-ME45-glass','MX-ME45-straw'].includes(k));
 const nativeMaterial=k=>{const b=block(k);return K.ORE_BY_ID[+k]?String(k):Object.hasOwn(K.DENSITY,k)?String(k):String(b?.baseId??6)};
 const volumeUnits=k=>{const b=block(k);return b?K.volumeUnits(b):U};
 const rawMass=k=>{if(TOOLS[k])return TOOLS[k].mass;if(fluids[k])return fluids[k];if(!numeric(k))return 0;const a=A.markerInfo(+k);if(a)return deviceMass[a.kind]??10000;
  const b=block(k);return b?(K.blockMass(b)||(b.plant||MaxxiaDepths.UG_BY_ID.get(+k)?.form?250:0)):2500000};
 const reduces=k=>numeric(k)&&!A.markerInfo(+k)&&!MaxxiaDepths.UG_BY_ID.get(+k)?.form&&rawMass(k)>0;
 const weightFor=(k,n,f=1)=>Math.round(rawMass(k)*(TOOLS[k]?Number(n>0):n)*(reduces(k)?f:1));
 const rawPartsMass=(k,n)=>K.chunkMass(+k,n);
 const skill=w=>w?.skills?.Mining??0,perk=w=>w?.advancement?.allocated?LVTree.rule(w,'mine.mass'):0,factor=(w=s)=>K.massFactor(skill(w),perk(w));
 const stamp=()=>{const a=state();a.rev++;motionWeightCache=null};
 let clock=0,owner=null,cache=null,storePage=null;
 function state(w=s){
  if(!w)return null;
  if(!w.mn)w.mn={version:1,next:1,migrated:false,rev:0,parts:{},piles:[],machines:{},cargo:{},surveys:{},contract:null,completed:0,mined:{},discovered:{},depleted:{}};
  if(!w.mn.depleted)w.mn.depleted={};if(w===s&&owner!==w){owner=w;clock=0;cache=null;storePage=null}
  return w.mn
 }
 function validCounts(o,pred){return o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length<2048&&Object.entries(o).every(([k,n])=>pred(k)&&Number.isSafeInteger(n)&&n>0&&n<=100000000)}
 const validP=p=>Array.isArray(p)&&p.length===3&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=10000000);
 function validLedger(q){return q&&validCounts(q.blocks,stockKey)&&validCounts(q.parts,materialKey)&&validCounts(q.goods,goodsKey)}
 function validate(w){const a=w.mn;if(a===undefined)return true;
  if(!a||a.version!==1||!Number.isSafeInteger(a.next)||a.next<1||!Number.isSafeInteger(a.rev)||a.rev<0||typeof a.migrated!=='boolean'||!validCounts(a.parts,materialKey)||!Array.isArray(a.piles)||a.piles.length>4096||new Set(a.piles.map(p=>p.id)).size!==a.piles.length||a.piles.some(p=>!Number.isSafeInteger(p.id)||p.id<1||p.id>=a.next||!validP(p.p)||typeof p.name!=='string'||p.name.length>100||!validLedger(p)))throw Error('Invalid mineral bulk ledger');
  if(!a.machines||Object.keys(a.machines).length>4096||Object.entries(a.machines).some(([k,m])=>!validP(m.p)||key(m.p)!==k||!modes[m.kind]||!validLedger(m)||physical(m)>limits[m.kind]||typeof m.run!=='boolean'||!Number.isFinite(m.progress)||m.progress<0||m.progress>60||!Number.isSafeInteger(m.water)||m.water<0||m.water>1000||!Number.isSafeInteger(m.fuel)||m.fuel<0||m.fuel>10000))throw Error('Invalid mining machinery');
  if(!a.cargo||Object.keys(a.cargo).length>192||Object.entries(a.cargo).some(([k,c])=>!/^\d+$/.test(k)||!validLedger(c)||physical(c)>limits.cart))throw Error('Invalid minecart freight');
  if(!validCounts(a.mined,materialKey)||!a.surveys||Object.keys(a.surveys).length>4096||Object.values(a.surveys).some(r=>!r||!validP(r.p)||!K.ITEMS[r.item]||typeof r.region!=='string'||r.region.length>80||!Number.isFinite(r.hour))||!a.discovered||Object.keys(a.discovered).length>4096||Object.values(a.discovered).some(n=>n!==true)||!Number.isSafeInteger(a.completed)||a.completed<0)throw Error('Invalid mineral survey');
  if(a.depleted!==undefined&&(!a.depleted||Array.isArray(a.depleted)||Object.keys(a.depleted).length>100000||Object.entries(a.depleted).some(([k,v])=>!/^[-\d]+,[-\d]+,[-\d]+$/.test(k)||v!==true)))throw Error('Invalid excavation history');
  if(a.contract!==null){const c=a.contract;if(!c||!['sample','bulk','survey'].includes(c.kind)||!Number.isInteger(c.reward)||c.reward<1||c.reward>10000||!Number.isInteger(c.reputation)||c.reputation<1||c.reputation>50||!Number.isInteger(c.n)||c.n<1||c.n>2000||c.kind==='sample'&&!K.ITEMS[c.item]||c.kind==='bulk'&&(!materialKey(c.material)||!Number.isSafeInteger(c.start)||c.start<0)||c.kind==='survey'&&(!Number.isSafeInteger(c.start)||c.start<0))throw Error('Invalid mineral contract')}
  return true
 }
 function physical(q){return Object.entries(q.blocks).reduce((v,[k,n])=>v+weightFor(k,n,1),0)+Object.entries(q.parts).reduce((v,[k,n])=>v+rawPartsMass(k,n),0)+Object.entries(q.goods).reduce((v,[k,n])=>v+(CAT.templates[k]?.weightGrams??0)*n,0)}
 function mass(stock=s?.mx?.stock??{},parts=s?.mn?.parts??{},w=s){
  if(!w)return 0;const f=factor(w);return Object.entries(stock).reduce((v,[k,n])=>v+weightFor(k,n,f),0)+Object.entries(parts).reduce((v,[k,n])=>v+Math.round(rawPartsMass(k,n)*f),0)
 }
 function weight(w=s){if(!w)return 0;const a=w.mn?.parts??{},o=w.mx?.stock??{},sig=Object.entries(o).map(([k,n])=>k+':'+n).join(',')+'|'+Object.entries(a).map(([k,n])=>k+':'+n).join(',')+'|'+factor(w);if(w===s&&cache?.sig===sig)return cache.n;const n=mass(o,a,w);if(w===s)cache={sig,n};return n}
 const bagRaw=st=>MI.weight(CAT,st,'bag');
 const total=(st=s.inventoryState,stock=s.mx?.stock??{},parts=s.mn?.parts??{})=>bagRaw(st)+mass(stock,parts);
 const fits=(st,stock,parts=s.mn?.parts??{},old=s.inventoryState,oldStock=s.mx?.stock??{})=>{const n=total(st,stock,parts);return n<=st.inventories.bag.capacity||n<=total(old,oldStock)};
 const free=()=>Math.max(0,s.inventoryState.inventories.bag.capacity-total());
 const kg=n=>(n/1000).toLocaleString(undefined,{maximumFractionDigits:2})+' kg';
 function normalizeParts(){const a=state(),o=s.mx.stock;for(const [k,n] of Object.entries(a.parts)){const whole=Math.floor(n/U);if(whole){add(a.parts,k,-whole*U);add(o,k,whole)}}}
 function addParts(k,n){add(state().parts,k,n);normalizeParts();stamp()}
 function maxFit(n,gram){if(gram<=0)return n;return Math.min(n,Math.floor((free()+.001)/gram))}
 function maxStock(k,n){return maxFit(n,rawMass(k)*(reduces(k)?factor():1))}
 function maxParts(k,n){return maxFit(n,rawPartsMass(k,1)*factor())}
 function collectGoods(k,n){const t=CAT.templates[k];if(!t||n<=0)return 0;n=Math.min(n,maxFit(n,t.weightGrams));if(!n)return 0;return Interaction.issue({item:k,n},false)?n:0}
 function position(prefer=null){
  const p=MaxxiaEngine.position().feet;
  let q=prefer&&prefer.every(Number.isFinite)?prefer:[p[0]+Math.cos(s.a??0)*.75,p[1],p[2]+Math.sin(s.a??0)*.75];if(!prefer&&MaxxiaEngine.structureRead(q.map(Math.floor)).solid)q=p;
  const hit=MaxxiaEngine.floorSurface([q[0],q[1]+.25,q[2]],2.8);if(hit?.support&&Math.abs(hit.position[1]-q[1])<=2)return [q[0],hit.position[1]+.015,q[2]];
  return prefer?[q[0],q[1]+.02,q[2]]:[p[0],p[1]+.02,p[2]]
 }
 function pile(prefer=null,name='Excavated rubble'){
  const a=state(),p=position(prefer);let q=a.piles.find(v=>Math.hypot(...v.p.map((v,i)=>v-p[i]))<1.15);
  if(!q){if(a.piles.length>=4096)return null;q={id:a.next++,p,name,...ledger()};a.piles.push(q)}return q
 }
 function addPile(prefer,q,name){const x=pile(prefer,name);if(!x)return false;for(const side of ['blocks','parts','goods'])for(const [k,n] of Object.entries(q[side]??{}))add(x[side],k,n);stamp();return true}
 function tidy(){const a=state();a.piles=a.piles.filter(q=>!empty(q));stamp()}
 function migratePack(){
  const a=state();if(a.migrated||!s.mx||s.loc!=='island')return;
  // Keep legacy equipment and all resources. Excess construction stock
  // moves to the player's physical recovery stockpile, never deleted.
  a.migrated=true;if(total()<=s.inventoryState.inventories.bag.capacity)return;
  const overflow=ledger(),stock=s.mx.stock;
  for(const [k,n] of Object.entries(stock).filter(([k,n])=>numeric(k)&&n>0).sort((a,b)=>rawMass(b[0])-rawMass(a[0]))){
   if(total()<=s.inventoryState.inventories.bag.capacity)break;
   const unit=rawMass(k)*(reduces(k)?factor():1);if(unit<=0)continue;
   const move=Math.min(n,Math.ceil((total()-s.inventoryState.inventories.bag.capacity)/unit));if(move>0){add(stock,k,-move);add(overflow.blocks,k,move)}
  }
  if(!empty(overflow)){if(!addPile(null,overflow,'Recovered construction supplies')){for(const [k,n] of Object.entries(overflow.blocks))add(stock,k,n);a.migrated=false;return}
   note('Heavy construction supplies were placed beside you, intact.');checkpoint()}
 }
 function harvestAllowed(b,j){if(!b?.solid||b.baseId===23||b.id===6823)return false;return !!(s.mn?.piles?.length<4096||state().piles.some(q=>near(q.p,1.4))||free()>=rawMass(j.shapeStock??j.id)*factor())}
 function extraction(j,b){
  const a=state(),raw=j.shapeStock??Runes.harvest(j.k&&TOOLS[j.k]?.family===j.k?j.k:null,j.id),base=nativeMaterial(raw),u=K.volumeUnits(b),natural=MaxxiaEngine.ugBase(j.p)===j.raw&&!a.depleted[key(j.p)]&&Object.keys(a.depleted).length<100000;
  if(!u)return;
  if(natural){if(Object.keys(a.depleted).length<100000)a.depleted[key(j.p)]=true;add(a.mined,base,u)}
  const spec=K.findSpecimen(MaxxiaEngine.imperialSeed(),j.p,j.raw,natural),vol=Math.max(0,u-(spec?1:0)),out=ledger(),fullStock=!spec&&(j.shapeStock||vol===U);
  if(fullStock&&maxStock(raw,1)>=1){add(s.mx.stock,String(raw),1);stamp();note('+1 '+MX.title(raw)+' · '+kg(weightFor(raw,1,factor())))}
  else if(fullStock&&!j.shapeStock&&vol===U&&maxParts(base,U)>=U){addParts(base,U);note('+1 '+MX.title(base))}
  else{
   if(fullStock&&j.shapeStock)add(out.blocks,String(raw),1);else if(vol)add(out.parts,base,vol);
   if(spec){add(out.goods,spec.id,1);const p=j.p.slice(),id=p.join('.');if(Object.keys(a.surveys).length<4096&&!a.surveys[id]){a.surveys[id]={p,item:spec.id,region:MaxxiaEngine.imperialInfo?.(p[0],p[2])?.province??'Heartlands',hour:s.hours};a.discovered[spec.id]=true;LVServices.once('Perception','mn:'+id,.25)}}
   if(!addPile(null,out,spec?'Ore and geological specimen':'Excavated rubble')){
    // No material silently vanishes if the bounded pile ledger is full.
    if(vol)addParts(base,vol);if(spec)collectGoods(spec.id,1);note('Rubble retained in pack. Empty your supplies.');
   }else note(spec?'Discovered '+spec.name+' · rubble on the ground':'Excavated '+(vol*5)+' L · rubble on the ground');
  }
  stamp();return natural
 }
 function near(p,r=4.2){return s?.loc==='island'&&Math.hypot(...MaxxiaEngine.position().feet.map((v,i)=>v-p[i]))<=r}
 const title=k=>MX.stockNames()[k]??MX.title(k);
 function rows(q){
  return [...Object.entries(q.blocks).map(([k,n])=>({key:'B:'+k,name:title(k),n,icon:MX.icon(k),detail:kg(weightFor(k,1,1))+' / block'})),
   ...Object.entries(q.parts).map(([k,n])=>({key:'P:'+k,name:title(k)+' fragments',n,icon:MX.icon(k),detail:kg(rawPartsMass(k,1))+' / 5 L'})),
   ...Object.entries(q.goods).map(([k,n])=>({key:'G:'+k,item:k,name:CAT.templates[k]?.displayName??k,n}))];
 }
 function consumeBlock(q,k){
  if(q.blocks[k]>0){add(q.blocks,k,-1);return true}
  if(q.parts[k]>=U){add(q.parts,k,-U);return true}return false
 }
 function takeRow(q,row,all=false){
  const [type,k]=row.key.split(':'),n=all?row.n:1;let got=0;
  if(type==='B'){
   got=maxStock(k,n);
   if(got){add(q.blocks,k,-got);add(s.mx.stock,k,got)}
   else if(reduces(k)&&q.blocks[k]>0){const base=nativeMaterial(k),u=volumeUnits(k);if(!u||!maxParts(base,1))return false;add(q.blocks,k,-1);add(q.parts,base,u);got=maxParts(base,all?u:1);add(q.parts,base,-got);addParts(base,got)}
  }else if(type==='P'){got=maxParts(k,n);if(got){add(q.parts,k,-got);addParts(k,got)}}
  else{got=collectGoods(k,n);if(got)add(q.goods,k,-got)}
  if(!got){note('Too heavy for your pack. Use a cart or take another fragment.');return false}
  tidy();checkpoint();updateHUD();return true
 }
 function goodsFromPack(q,id,n){
  if(!goodsKey(id)||n<1||physical(q)+CAT.templates[id].weightGrams*n>(q.id?Infinity:q.kind?limits[q.kind]:limits.cart))return false;
  const old=s.inventoryState,st=MI.clone(old),bag=st.inventories.bag;let left=n;
  for(const uid of bag.instanceIds.slice()){const x=st.instances[uid];if(x.templateId!==id||x.boundQuestId||x.stolen||Object.values(st.equipment).includes(uid))continue;const take=Math.min(left,x.quantity);x.quantity-=take;left-=take;if(!x.quantity){delete st.instances[uid];bag.instanceIds=bag.instanceIds.filter(k=>k!==uid)}if(!left)break}
  if(left)return false;st.revision++;bag.revision++;MI.validate(CAT,st);EN.reconcile(old,st);s.inventoryState=st;add(q.goods,id,n);stamp();checkpoint();updateHUD();return true
 }
 function deposit(q,ref,n,limit=Infinity){
  if(!Number.isSafeInteger(n)||n<1)return false;
  if(ref.startsWith('m:')){const k=ref.slice(2);if(!stockKey(k)||!(s.mx.stock[k]>=n)||physical(q)+weightFor(k,n,1)>limit)return false;add(s.mx.stock,k,-n);add(q.blocks,k,n)}
  else if(ref.startsWith('p:')){const k=ref.slice(2);if(!(state().parts[k]>=n)||physical(q)+rawPartsMass(k,n)>limit)return false;add(state().parts,k,-n);add(q.parts,k,n)}
  else if(ref.startsWith('u:')){const x=s.inventoryState.instances[ref.slice(2)];if(!x||!MI.ids(s.inventoryState,'bag').includes(x.uid))return false;return goodsFromPack(q,x.templateId,n)}
  else return false;stamp();checkpoint();updateHUD();return true
 }
 function takeAll(q){for(const r of rows(q))takeRow(q,r,true);return true}
 function interactPile(q){
  const live=()=>state().piles.includes(q)&&near(q.p,4);return Interaction.openLoot({title:q.name+' · '+kg(physical(q)),reach:live,rows:()=>rows(q),take:(r,all)=>live()&&takeRow(q,r,all),all:()=>live()&&takeAll(q),deposit:(ref,n)=>live()&&deposit(q,ref,n),bulkDeposit:(ref,n)=>live()&&deposit(q,ref,n),controls:()=>button('Load nearby cart',()=>{if(live())transferCart(q,true,q.p);Interaction.refresh()})})
 }
 function aimedPile(){
  if(!s?.mn||s.loc!=='island'||grip||page!=='play')return null;const {eye,yaw,pitch}=MaxxiaEngine.position(),d=[Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)];
  let best=null;for(const q of state().piles){if(!near(q.p,4.2))continue;const c=[q.p[0],q.p[1]+.19,q.p[2]],v=c.map((n,i)=>n-eye[i]),t=v.reduce((a,n,i)=>a+n*d[i],0);
   if(t<=0||t>4.2||Math.hypot(...v.map((x,i)=>x-t*d[i]))>.56||!MaxxiaEngine.ray(eye,c))continue;if(!best||t<best.t)best={q,t}}
  return best?.q??null
 }
 function aimed(){const q=aimedPile();if(!q)return false;interactPile(q);return true}
 function findSource(k,p){if(!reduces(k)||!p)return null;return state().piles.find(q=>near(q.p,4)&&Math.hypot(...q.p.map((v,i)=>v-p[i]))<5&&(q.blocks[k]>0||q.parts[k]>=U))}
 function hasBlock(k,p){return s.mx.stock[k]>0||!!findSource(k,p)}
 function placed(k,p){if(s.mx.stock[k]>0){add(s.mx.stock,k,-1);stamp();return true}const q=findSource(k,p);if(q&&consumeBlock(q,k)){tidy();return true}return false}
 function refund(k,n,p){const fit=maxStock(String(k),n);if(fit)add(s.mx.stock,String(k),fit);if(n>fit){const out=ledger();out.blocks[String(k)]=n-fit;if(!addPile(p,out,'Recovered heavy equipment'))add(s.mx.stock,String(k),n-fit)}stamp()}
 function drop(ref,n){const q=pile(null,'Construction stockpile');if(!q)return false;if(!deposit(q,ref,n))return false;play();note('Bulk supplies set down. Aim at the rubble and press E.');return true}
 function cargo(id){const a=state(),q=(a.cargo[id]??=ledger()),c=UT06.carts().get(id);if(c)q.p=UT06.position(c).slice();return q}
 function cargoMass(id){return s?.mn?.cargo[id]?physical(s.mn.cargo[id])/1000:0}
 function closestCart(p){return UT06.nearby(p,4).filter(c=>c.speed<.2).sort((a,b)=>Math.hypot(...UT06.position(a).map((v,i)=>v-p[i]))-Math.hypot(...UT06.position(b).map((v,i)=>v-p[i])))[0]}
 function moveBulk(from,to,limit){
  let moved=0;for(const side of ['blocks','parts','goods'])for(const [k,n] of Object.entries(from[side])){
   const g=side==='blocks'?weightFor(k,1,1):side==='parts'?rawPartsMass(k,1):CAT.templates[k]?.weightGrams??Infinity;const count=Math.min(n,Math.max(0,Math.floor((limit-physical(to))/Math.max(1,g))));if(count){add(from[side],k,-count);add(to[side],k,count);moved+=count}}
  if(moved){tidy();checkpoint();note('Transferred '+moved+' bulk units.');}return moved
 }
 function transferCart(q,toCart,p){
  const c=closestCart(p);if(!c)return note('Bring a stopped minecart within four metres.');
  const dest=cargo(c.id);return toCart?moveBulk(q,dest,limits.cart):moveBulk(dest,q,q.kind?limits[q.kind]:Infinity)
 }
 function openCart(c){if(!c||c.speed>.2)return false;const q=cargo(c.id),live=()=>UT06.carts().get(c.id)===c&&c.speed<.2&&near(UT06.position(c),4.2);
  return Interaction.openLoot({title:'Minecart freight · '+kg(physical(q))+' / 4,000 kg',reach:live,rows:()=>rows(q),take:(r,a)=>live()&&takeRow(q,r,a),all:()=>live()&&takeAll(q),deposit:(ref,n)=>live()&&deposit(q,ref,n,limits.cart),bulkDeposit:(ref,n)=>live()&&deposit(q,ref,n,limits.cart),controls:()=>button('Unload on ground',()=>{if(live()){const p=pile(UT06.position(c),'Unloaded minecart freight');if(p)moveBulk(q,p,Infinity);Interaction.refresh()}})+button('Board',()=>{if(live()){play();UT06.mount(c)}})})
 }
 function spillCart(c){const q=s?.mn?.cargo[c.id];if(!q)return true;if(!empty(q)&&!addPile(UT06.position(c),q,'Recovered minecart freight'))return false;delete state().cargo[c.id];return true}
 function guildAt(p){return iw07Network?.pois?.sites?.find(r=>r.category==='guild-mineralogy'&&p[0]>=r.box[0]&&p[0]<r.box[3]&&p[1]>=r.box[1]&&p[1]<r.box[4]&&p[2]>=r.box[2]&&p[2]<r.box[5])??null}
 function machine(r,create=false){const a=state(),k=key(r.p);if(!a.machines[k]&&create)a.machines[k]={p:r.p.slice(),kind:r.kind,run:false,progress:0,water:0,fuel:0,...ledger()};return a.machines[k]}
 function permitted(r){return !!guildAt(r.p)||!Interaction.fixtureOwner(r)||Interaction.sneaking()}
 function configured(r){return !!r&&!!modes[r.kind]&&(!!state().machines[key(r.p)]||!!guildAt(r.p))}
 function machinePosition(r){if(r.kind==='elevator'){const b=A.deckBounds(r,r.progress??0);return [(b.lo[0]+b.hi[0])/2,b.hi[1],(b.lo[2]+b.hi[2])/2]}return r.p.map(v=>v+.5)}
 function stationReach(r){return !!r&&UT.network().get(r.p)===r&&(near(r.p.map(v=>v+.5),4.2)||r.kind==='elevator'&&near(machinePosition(r),4.2))&&permitted(r)}
 function ensureParts(q,k,n){if((q.parts[k]??0)>=n)return true;const needed=Math.ceil((n-(q.parts[k]??0))/U);if((q.blocks[k]??0)<needed)return false;add(q.blocks,k,-needed);add(q.parts,k,needed*U);return true}
 function workPlan(q,r){
  if(q.kind==='mill'){
   const ore=K.ORES.find(o=>(q.parts[o.id]??0)+(q.blocks[o.id]??0)*U>=20);if(!ore)return null;const sample=Object.keys(q.goods).filter(id=>K.ITEMS[id]?.kind==='sample'&&K.ITEMS[id].key===ore.key).sort((a,b)=>K.ITEMS[b].grade-K.ITEMS[a].grade)[0],plan=K.crushPlan(ore.id,20);if(sample)plan.n=2+Math.max(0,K.ITEMS[sample].grade-1);return {kind:'crush',ore:String(ore.id),sample,...plan}
  }
  if(q.kind==='composter'){
   const id=Object.keys(q.goods).find(k=>K.ITEMS[k]?.kind==='crushed');if(!id)return null;
   const water=A.DIRS?.slice(0,6).some(dir=>{const p=r.p.map((v,i)=>v+dir[i]);return MX.fluid(MaxxiaEngine.mxRead(p))===6800})??false;if(!water&&q.water<=0)return null;return {kind:'wash',input:id,source:water,...K.washPlan(id,q.goods[id])}
  }
  if(q.kind==='furnace'){const id=Object.keys(q.goods).find(k=>K.ITEMS[k]?.kind==='washed');if(!id||q.fuel<1)return null;return {kind:'smelt',input:id,...K.smeltPlan(id,q.goods[id])}}
  if(q.kind==='autocrafter'){
   if(!r.value&&!r.toggle)return null;const dir=A.DIRS[r.dir%4],feet=MaxxiaEngine.position().feet;
   for(let i=1;i<=6;i++){const p=r.p.map((v,j)=>v+dir[j]*i),raw=MaxxiaEngine.mxRead(p);if(!raw)continue;
    const b=MaxxiaEngine.structureRead(p),k=nativeMaterial(K.ORE_BY_ID[raw]?raw:b.baseId??raw),units=K.volumeUnits(b);
    if(A.markerInfo(raw)||MX.fluid(raw)||raw===6823||raw===23||b.plant||!b.solid||!materialKey(k)||!units||physical(q)+rawPartsMass(k,units)>limits.autocrafter||Math.hypot(...p.map((v,j)=>v+.5-feet[j]))<1.8)return null;
    return {kind:'bore',p,raw,k,units}
   }return null
  }
  if(q.kind==='hopper'||q.kind==='dropper'){const cart=closestCart(r.p.map(v=>v+.5));if(!cart)return null;const c=cargo(cart.id),from=q.kind==='hopper'?q:c,to=q.kind==='hopper'?c:q,limit=q.kind==='hopper'?limits.cart:limits.dropper;if(empty(from)||physical(to)>=limit)return null;return {kind:'freight',from,to,limit}}
  return null
 }
 function runPlan(q,plan){
  if(!plan)return false;
  if(plan.kind==='freight')return !!moveBulk(plan.from,plan.to,plan.limit);
  if(plan.kind==='bore'){
   if(MaxxiaEngine.mxRead(plan.p)!==plan.raw||!MX.write([[...plan.p,0]]))return false;
   const a=state(),natural=MaxxiaEngine.ugBase(plan.p)===plan.raw&&!a.depleted[key(plan.p)]&&Object.keys(a.depleted).length<100000,spec=K.findSpecimen(MaxxiaEngine.imperialSeed(),plan.p,plan.raw,natural);
   if(natural){a.depleted[key(plan.p)]=true;add(a.mined,plan.k,plan.units)}
   add(q.parts,plan.k,Math.max(0,plan.units-(spec?1:0)));if(spec){add(q.goods,spec.id,1);if(Object.keys(a.surveys).length<4096){a.surveys[key(plan.p)]={p:plan.p.slice(),item:spec.id,region:MaxxiaEngine.imperialInfo?.(plan.p[0],plan.p[2])?.province??'Heartlands',hour:s.hours};a.discovered[spec.id]=true}}
   GQ.event('break',{id:plan.p.join('.'),material:+plan.k,position:plan.p});GQ.propertyDamage(plan.p,+plan.k);stamp();return true
  }
  if(!CAT.templates[plan.product])return false;
  if(plan.kind==='crush'){if(!ensureParts(q,plan.ore,plan.take))return false;add(q.parts,plan.ore,-plan.take);add(q.parts,'6821',plan.tailings);if(plan.sample)add(q.goods,plan.sample,-1)}
  else{if(!q.goods[plan.input])return false;add(q.goods,plan.input,-plan.take);if(plan.kind==='wash'&&!plan.source)q.water--;if(plan.kind==='smelt')q.fuel-=plan.fuel}
  add(q.goods,plan.product,plan.n);stamp();return true
 }
 function loadWater(q){if(!s.mx.stock.water)return note('Bring a water bucket or place the table beside water.');add(s.mx.stock,'water',-1);add(s.mx.stock,'bucket',1);q.water+=10;EN.changeBucket('water','bucket');EN.sync();stamp();checkpoint();Interaction.refresh()}
 function loadFuel(q){const id='MX-CR02-charcoal';if(!goodsFromPack(q,id,1))return note('Bring a portion of charcoal.');add(q.goods,id,-1);q.fuel+=4;stamp();checkpoint();Interaction.refresh()}
 function depositCarried(q,r){
  for(const [k,n] of Object.entries(s.mn.parts))deposit(q,'p:'+k,Math.min(n,Math.floor(Math.max(0,limits[r.kind]-physical(q))/Math.max(1,rawPartsMass(k,1)))),limits[r.kind]);
  for(const [k,n] of Object.entries(s.mx.stock))if(reduces(k))deposit(q,'m:'+k,Math.min(n,Math.floor(Math.max(0,limits[r.kind]-physical(q))/Math.max(1,rawMass(k)))),limits[r.kind]);
  Interaction.refresh()
 }
 function assay(){const rows=MI.ids(s.inventoryState,'bag').map(uid=>s.inventoryState.instances[uid]).filter(x=>K.ITEMS[x.templateId]?.kind==='sample'||K.ITEMS[x.templateId]?.kind==='fossil'||K.ITEMS[x.templateId]?.kind==='gem');return rows.map(x=>{const d=K.ITEMS[x.templateId],o=K.ORE_BY_KEY[d.key];return '<p>'+esc(d.name)+' · '+(o?esc(K.GRADES[d.grade])+' grade · '+o.name+' bearing ore':'Catalogued geological discovery')+' · '+kg(d.weight)+'</p>'}).join('')||'<p>No geological specimens in your pack.</p>'}
 function machineUI(r,create=true){
  if(!stationReach(r))return false;const q=machine(r,create),live=()=>stationReach(r)&&machine(r)===q;
  const controls=()=>'<p>'+esc(modes[r.kind])+' · '+kg(physical(q))+' / '+kg(limits[r.kind])+(q.kind==='composter'?' · water '+q.water:q.kind==='furnace'?' · fuel '+q.fuel:q.kind==='autocrafter'?' · '+(r.value||r.toggle?'powered':'requires lever or power signal'):'')+'</p>'+
   (['mill','composter','furnace','autocrafter','hopper','dropper'].includes(q.kind)?button(q.run?'Stop machine':'Start machine',()=>{if(live()){q.run=!q.run;stamp();checkpoint();Interaction.refresh()}})+' '+button('Process one batch',()=>{if(live()){const p=workPlan(q,r);if(!runPlan(q,p))note('Missing feed, water or fuel.');else checkpoint();Interaction.refresh()}}):'')+
   (q.kind==='composter'?button('Fill wash tank',()=>{if(live())loadWater(q)}):'')+(q.kind==='furnace'?button('Load charcoal',()=>{if(live())loadFuel(q)}):'')+
   (q.kind==='workbench'?button('Assay pack specimens',()=>{if(live())windowUI('mnAssay','Mineralogical assay',()=>assay()+button('Back',()=>machineUI(r)))}):'')+
   button('Deposit all bulk stone / ore',()=>{if(live())depositCarried(q,r)})+' '+button('Unload nearest cart',()=>{if(live()){transferCart(q,false,machinePosition(r));Interaction.refresh()}})+' '+button('Load nearest cart',()=>{if(live()){transferCart(q,true,machinePosition(r));Interaction.refresh()}})+' '+button('Mining register',()=>register())+' '+button('Load nearest ground stockpile',()=>{if(live()){const p=machinePosition(r),src=state().piles.filter(a=>Math.hypot(...a.p.map((v,i)=>v-p[i]))<4).sort((a,b)=>Math.hypot(...a.p.map((v,i)=>v-p[i]))-Math.hypot(...b.p.map((v,i)=>v-p[i])))[0];if(src)moveBulk(src,q,limits[r.kind]);else note('No stockpile near this machine.');Interaction.refresh()}})+(r.kind==='elevator'?' '+button('Raise / lower freight deck',()=>{if(live()){UT.network().use(r.p);play();checkpoint()}}):'')+(A.ITEM_MACHINES.has(r.kind)?' '+button('Recover conventional stock',()=>{if(live())drainOrdinary(q,r)})+' '+[...new Set([...Object.keys(q.blocks),...Object.keys(q.parts)])].filter(k=>consumeBlockAvailable(q,k)).slice(0,8).map(k=>button('Feed '+esc(title(k))+' to conventional input',()=>{if(live())feedOrdinary(q,r,k)})).join(' '):'')+
   (['mill','composter','furnace','workbench','autocrafter','hopper','dropper'].includes(q.kind)?' '+button('Ordinary machine interface',()=>{if(live()){play();if(r.kind==='workbench')CR01.openWorkbench(r.p);else UT04.open(r)}}):'');
  return Interaction.openLoot({title:modes[r.kind],reach:live,rows:()=>rows(q),take:(row,all)=>live()&&takeRow(q,row,all),all:()=>live()&&takeAll(q),deposit:(ref,n)=>live()&&deposit(q,ref,n,limits[r.kind]),bulkDeposit:(ref,n)=>live()&&deposit(q,ref,n,limits[r.kind]),controls})
 }
 function interactMachine(r){if(!r||!modes[r.kind])return false;if(!configured(r)&&!keys.has('ShiftLeft')&&!keys.has('ShiftRight'))return false;if(!permitted(r)){Interaction.refuse(Interaction.fixtureOwner(r));return true}machineUI(r);return true}
 function spillMachine(r){const q=s?.mn?.machines[key(r.p)];if(!q)return true;if(!empty(q)&&!addPile(machinePosition(r),q,'Recovered mining machinery supplies'))return false;delete state().machines[key(r.p)];stamp();return true}
 function tick(dt){
  if(!s?.mx||s.loc!=='island')return;state();migratePack();clock+=dt;if(clock<1)return;const t=Math.min(clock,2);clock=0;
  for(const q of state().piles)if(near(q.p,32)){const h=MaxxiaEngine.floorSurface([q.p[0],q.p[1]+.16,q.p[2]],3);if(h?.support&&Math.abs(h.position[1]+.015-q.p[1])>.08){q.p[1]=h.position[1]+.015;stamp()}else if(!h?.support&&q.p[1]>-250&&MaxxiaEngine.mxRead([Math.floor(q.p[0]),Math.floor(q.p[1]-.05),Math.floor(q.p[2])])===0){q.p[1]-=Math.min(2,t*1.5);stamp()}}
  for(const [id,q] of Object.entries(state().cargo))if(!UT06.carts().has(+id)&&q.p&&near(q.p,80)){if(empty(q)||addPile(q.p,q,'Recovered railway freight'))delete state().cargo[id]}
  for(const q of Object.values(state().machines)){if(!near(q.p,80))continue;const r=UT.network().get(q.p);if(!r||r.kind!==q.kind){if(A.markerInfo(MaxxiaEngine.mxRead(q.p))?.kind!==q.kind)spillMachine(q);continue}if(!(q.run||r.value>0))continue;const p=workPlan(q,r);if(!p){q.progress=0;continue}q.progress+=t*(1+Math.min(1,LVTree.rule(s,'mine.machine')));if(q.progress>=5){q.progress=0;if(runPlan(q,p))checkpoint()}}
 }
 function nearestSites(){return (iw07Network?.pois?.sites??[]).filter(r=>r.category==='guild-mineralogy').sort((a,b)=>Math.hypot(a.entry[0]-s.x,a.entry[2]-s.y)-Math.hypot(b.entry[0]-s.x,b.entry[2]-s.y))}
 function onGuildContact(a){return a?.faction==='Mineralogical Society'||/miner|assayer|geologist|quarry|smith/i.test(a?.role??'')}
 function join(){const e=GF.get(),id='mineralogy';if(e.member(id))return true;if(!e.join(id,s.skills,Math.floor(s.hours*60))){note('Requires two favored permanent skills and good standing.');return false}GQ.event('join',{id});checkpoint();return true}
 function contract(){const a=state();if(a.contract)return a.contract;if(!GF.member('mineralogy'))return null;
  const n=a.completed,common=['coal','iron','copper','tin','quartz','sulfur'],pick=common[n%common.length],ore=K.ORE_BY_KEY[pick];
  if(n%3===0){const p=K.ITEMS['MX-MN-sample-'+pick+'-'+(n%2)];a.contract={kind:'sample',item:p.id,n:1,reward:p.value*3+25,reputation:12}}
  else if(n%3===1){const material=String(n<4?6:ore.id),units=n<4?20:40+Math.min(160,n*4);a.contract={kind:'bulk',material,n:units,start:a.mined[material]??0,reward:40+units*2,reputation:14}}
  else a.contract={kind:'survey',n:3+Math.min(5,Math.floor(n/6)),start:Object.keys(a.surveys).length,reward:65+n*4,reputation:15};
  FieldBook.miningCommission('accepted-'+n,'Mineralogical Society commission',contractLabel(a.contract));checkpoint();return a.contract
 }
 function contractLabel(q){if(!q)return '';if(q.kind==='sample')return q.n+' × '+CAT.templates[q.item].displayName;if(q.kind==='bulk')return 'Extract and deliver '+q.n*5+' L of '+title(q.material)+' · extracted '+Math.min(q.n,Math.max(0,(state().mined[q.material]??0)-q.start))*5+' L';return 'Survey '+q.n+' new geological deposits · recorded '+Math.max(0,Object.keys(state().surveys).length-q.start)}
 function deliver(){const a=state(),q=a.contract;if(!q||!GF.member('mineralogy'))return false;const old=s.inventoryState,st=MI.clone(old),bag=st.inventories.bag;
  if(q.kind==='sample'){let left=q.n;for(const uid of bag.instanceIds.slice()){const x=st.instances[uid];if(x.templateId!==q.item||x.stolen||x.boundQuestId||Object.values(st.equipment).includes(uid))continue;const n=Math.min(left,x.quantity);x.quantity-=n;left-=n;if(!x.quantity){delete st.instances[uid];bag.instanceIds=bag.instanceIds.filter(v=>v!==uid)}if(!left)break}if(left)return note('Bring the requested genuine specimen(s).')}
  if(q.kind==='survey'&&Object.keys(a.surveys).length-q.start<q.n)return note('Visit and record additional natural mineral deposits.');
  if(q.kind==='bulk'){
   const k=q.material;if((a.mined[k]??0)-q.start<q.n)return note('Excavate the contract amount from natural material first.');
   const here=MaxxiaEngine.position().feet,sources=[{blocks:s.mx.stock,parts:a.parts},...UT06.nearby(here,8).filter(c=>c.speed<.2&&a.cargo[c.id]).map(c=>a.cargo[c.id]),...Object.values(a.machines).filter(m=>m.kind==='storage'&&guildAt(m.p)&&near(m.p,10))];
   if(sources.reduce((n,x)=>n+(x.parts[k]??0)+(x.blocks[k]??0)*U,0)<q.n)return note('Deliver the excavated material in your pack, stopped minecart or nearby Society stockyard.');
   let left=q.n;for(const x of sources){let n=Math.min(left,x.parts[k]??0);add(x.parts,k,-n);left-=n;if(left>0&&x.blocks[k]){const w=Math.min(x.blocks[k],Math.ceil(left/U));add(x.blocks,k,-w);n=Math.min(left,w*U);left-=n;add(x.parts,k,w*U-n)}if(!left)break}normalizeParts();stamp()
  }
  st.gold+=q.reward;st.revision++;bag.revision++;MI.validate(CAT,st);EN.reconcile(old,st);s.inventoryState=st;GF.adjust('mineralogy',q.reputation,'Mineralogical field commission');a.completed++;a.contract=null;checkpoint();FieldBook.miningCommission('completed-'+a.completed,'Mineralogical Society commission','The Society paid '+q.reward+' gold for the completed field commission.');note('Mineralogical Society paid '+q.reward+' gold.');return true
 }
 function train(){if(s.skills.Mining>=75)return note('This instructor cannot teach beyond 75 Mining.');const cost=10+Math.floor(s.skills.Mining/3);if(s.gold<cost)return note('Not enough gold for instruction.');const st=MI.clone(s.inventoryState);st.gold-=cost;st.revision++;MI.validate(CAT,st);s.inventoryState=st;LV.learned('Mining');checkpoint();note('Mining lesson complete · +1 Mining.')}
 function buyTool(k){const t=TOOLS[k];if(!t)return false;const a=s.mx.stock,repair=(a[k]??0)>0,cost=repair?Math.max(1,Math.ceil(t.price*(1-(a[k]??0)/t.durability)*.6)):t.price;if((a[k]??0)>=t.durability)return note('Tool is already at full condition.');if(s.gold<cost)return note('Not enough gold.');const stock={...a,[k]:t.durability};if(!fits(s.inventoryState,stock))return note('Make room for the tool.');const st=MI.clone(s.inventoryState);st.gold-=cost;st.revision++;MI.validate(CAT,st);s.inventoryState=st;s.mx.stock=stock;stamp();checkpoint();note(t.name+' restored.');return true}
 function society(live=()=>false){
  const allowed=()=>live()||nearestSites().some(r=>near(r.entry,15)),member=()=>GF.member('mineralogy');
  if(!allowed())return register();
  const body=()=>{
   const e=GF.get(),m=e.state.members.mineralogy,q=state().contract;
   return '<p>Imperial Mineralogical Society · '+(m?.status==='active'?esc(MaxxiaData.GFFactions.find(d=>d.id==='mineralogy')?.ranks?.[m.rank]??('Rank '+(m.rank+1))):'Visitor')+' · Standing '+e.rep('mineralogy')+'</p><p>Assay minerals, train in extraction and commission samples. Geological records belong to the visitor.</p>'+
    (!member()?button('Join the Society',()=>{if(allowed()){join();society(live)}}):button('Request advancement',()=>{if(allowed()){if(e.promote('mineralogy',s.skills,Math.floor(s.hours*60))){checkpoint();note('Promoted by the Society.')}else note('More standing, permanent skill or time in rank required.');society(live)}}))+
    (member()?(q?'<p>Current commission: '+esc(contractLabel(q))+' · '+q.reward+' gold</p>'+button('Deliver specimens',()=>{if(allowed()){deliver();society(live)}}):button('Accept specimen commission',()=>{if(allowed()){contract();society(live)}})):'')+
    button('Train Mining · '+(10+Math.floor(s.skills.Mining/3))+' gold',()=>{if(allowed()){train();society(live)}})+'<h3>Tools and restoration</h3>'+Object.entries(TOOLS).map(([k,t])=>button(t.name+' · '+(s.mx.stock[k]??0)+' / '+t.durability+' · '+((s.mx.stock[k]??0)>0?'Repair':'Buy')+' ('+t.price+'g new)',()=>{if(allowed()){buyTool(k);society(live)}})).join(' ')+
    '<h3>Specimens</h3>'+assay()+button('Regional chapter map',()=>register())+button('Close',play);
  };windowUI('mnSociety','Mineralogical Society',body)
 }
 function dress(k){
  if(!(state().parts[k]>0))return false;const b=+k,item=[13,14,18].includes(b)?'MX-ME45-wood':b===17?'MX-ME45-straw':b===10?'MX-ME45-brick':b===20?'MX-ME45-glass':[6,7,8,9,15,19,24,6820,6821,6822].includes(b)?'MX-ME45-stone':null;
  if(!item)return note('This material is best kept as bulk aggregate.');const n=Math.floor(rawPartsMass(k,1)/CAT.templates[item].weightGrams);if(!n)return note('Five litres is insufficient for a portable piece.');
  add(state().parts,k,-1);if(!Interaction.issue({item,n})){add(state().parts,k,1);note('Not enough carrying capacity for the dressed pieces.');return false}stamp();checkpoint();note('Dressed '+n+' portable material pieces from five litres.');register();return true
 }
 function feedOrdinary(q,r,k){
  if(!stationReach(r)||!consumeBlockAvailable(q,k))return false;
  if(!UT04.miningTransfer(r,k,1,false,'in'))return note('Ordinary machine input has no compatible free space.');
  consumeBlock(q,k);stamp();checkpoint();Interaction.refresh();return true
 }
 function consumeBlockAvailable(q,k){return (q.blocks[k]??0)>0||(q.parts[k]??0)>=U}
 function drainOrdinary(q,r){
  if(!stationReach(r))return false;const d=UT04.record(s.inventoryState,r);if(!d)return note('No ordinary stock to recover.');
  for(const side of ['out','in'])for(const [k,n] of Object.entries(d[side]??{})){if(!stockKey(k))continue;const count=Math.min(n,Math.max(0,Math.floor((limits[r.kind]-physical(q))/Math.max(1,rawMass(k)))));if(count&&UT04.miningTransfer(r,k,count,true,side))add(q.blocks,k,count)}
  stamp();checkpoint();Interaction.refresh();return true
 }
 function questSummary(){const a=s?.mn;if(!a?.contract)return '';return '<div style="border:1px solid #806b3c;padding:7px;margin:6px 0"><b>Mineralogical Society commission</b> · Active<p>'+esc(contractLabel(a.contract))+'</p><small>Return to a Society contact for '+a.contract.reward+' gold.</small> '+button('Mining register',register)+'</div>'}
 function questJobs(){const a=s?.mn,rows=[];if(a?.contract)rows.push({name:'Mineralogical Society commission',done:false,detail:contractLabel(a.contract)+' · Return to the Society.'});if(a?.completed)rows.push({name:'Mineralogical Society completed commissions',done:true,detail:a.completed+' successfully delivered.'});return rows}
 function register(){
  const a=state(),sites=nearestSites(),w=weight();
  windowUI('mnRegister','Mining & Mineralogical Register',()=>'<p>Mining '+skill(s)+' · '+K.speedFactor(skill(s),LVTree.rule(s,'mine')).toFixed(2)+'× speed · '+((1-factor())*100).toFixed(2)+'% bulk-weight reduction</p><p>Carried supplies: '+kg(w)+' effective / '+kg(mass(s.mx.stock,a.parts,{skills:{Mining:0}}))+' physical.</p><h3>Carried construction blocks</h3>'+Object.entries(s.mx.stock).filter(([k,n])=>numeric(k)&&n>0).map(([k,n])=>'<div>'+esc(title(k))+' × '+n+' · '+kg(weightFor(k,1,1))+' each '+button('Set down 1',()=>drop('m:'+k,1))+' '+button('Set down all',()=>drop('m:'+k,n))+'</div>').join('')+
  '<h3>Portable fragments (5 L)</h3>'+Object.entries(a.parts).map(([k,n])=>'<div>'+esc(title(k))+' × '+n+' · '+kg(rawPartsMass(k,n))+' physical '+button('Set down 1',()=>drop('p:'+k,1))+' '+button('Set down all',()=>drop('p:'+k,n))+' '+button('Dress 5 L into tool materials',()=>dress(k))+'</div>').join('')+
  '<h3>Regional Society halls</h3>'+(sites.slice(0,12).map(r=>'<p>'+esc(r.name)+' · '+Math.round(Math.hypot(r.entry[0]-s.x,r.entry[2]-s.y))+' m '+button('Mark on map',()=>GF.markChapter(r.id,true))+'</p>').join('')||'<p>New worlds have staffed Society halls. In an existing world, speak to an ore worker at a settlement.</p>')+
  '<h3>Nearby stockpiles</h3>'+a.piles.filter(q=>near(q.p,5)).map(q=>'<p>'+esc(q.name)+' · '+kg(physical(q))+' '+button('Open',()=>interactPile(q))+' '+Object.keys(q.blocks).filter(k=>reduces(k)).map(k=>button('Build '+esc(title(k)),()=>{if(near(q.p,5)){MX.assign(MX.state().index,k);play()}})).join(' ')+'</p>').join('')+'<h3>Nearby industrial equipment</h3>'+UT.network().nearby(MaxxiaEngine.position().feet,4.2).filter(r=>modes[r.kind]).map(r=>button(modes[r.kind]+' · '+r.p.join(','),()=>machineUI(r))).join(' ')+
  '<h3>Survey catalogue</h3>'+Object.values(a.surveys).slice(-20).reverse().map(r=>'<p>'+esc(K.ITEMS[r.item].name)+' · '+esc(r.region)+' · X '+r.p[0]+' Y '+r.p[1]+' Z '+r.p[2]+'</p>').join('')+button('Close',play))
 }
 function packPanel(){return '<div class="mnPack">'+button('Mining and bulk register',register)+Object.entries(s.mn?.parts??{}).map(([k,n])=>'<button draggable="true" data-mn-part="'+k+'" title="'+esc(title(k)+' · '+kg(rawPartsMass(k,1)*factor())+' per 5 L')+'">'+MX.icon(k)+'<small>'+n+'×5L</small></button>').join('')+'</div>'}
 document.addEventListener('dragstart',e=>{const el=e.target.closest?.('[data-mn-part]');if(!el)return;const k=el.dataset.mnPart,n=e.shiftKey?state().parts[k]:1;e.dataTransfer.setData('application/x-maxxia-pack-item',JSON.stringify({ref:'p:'+k,n}));e.dataTransfer.effectAllowed='copyMove'},true)
 const M=MaxxiaMiningModels,modelCache=new Map(),iconCache=new Map();
 const rgb=c=>typeof c==='string'&&/^#[a-f\d]{6}$/i.test(c)?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):[.55,.55,.55];
 function model(k,id=Number(k)){
  if(TOOLS[k])return M.toolMesh(k);
  if(Object.hasOwn(fluids,k))return M.bucketMesh(k);
  const cacheKey=String(id);if(modelCache.has(cacheKey))return modelCache.get(cacheKey);
  const b=block(id),g=MaxxiaEngine.mnShape(id);if(!b||!g)return [];
  const f=g.faces.map(f=>({normal:f.normal,points:f.points.map(p=>p.map(v=>v-.5)),color:rgb(f.adRole?b.adMaterials?.[f.adRole]?.color:b.color)}));
  modelCache.set(cacheKey,f);if(modelCache.size>512)modelCache.delete(modelCache.keys().next().value);return f
 }
 function icon(k){if(!k||!TOOLS[k]&&!Object.hasOwn(fluids,k)&&(!numeric(k)||A.markerInfo(+k)))return null;
  if(iconCache.has(k))return iconCache.get(k);const f=model(k);if(!f.length)return null;
  const rows=M.project(f,{scale:TOOLS[k]?18:23,x:18,y:18,centerY:TOOLS[k]?.18:0}),svg='<svg viewBox="0 0 36 36">'+rows.map(r=>'<polygon fill="'+r.color+'" points="'+r.points.map(p=>p.slice(0,2).map(v=>v.toFixed(2)).join(',')).join(' ')+'"/>').join('')+'</svg>';iconCache.set(k,svg);if(iconCache.size>512)iconCache.delete(iconCache.keys().next().value);return svg
 }
 function paintHeld(c,k,id,progress=0){const f=model(k,id);if(!f.length)return false;const t=TOOLS[k],yaw=t?.family==='shovel'?-.38:t?.family==='hammer'?-.75:-.55;
  M.toCanvas(c,f,{scale:t?67:48,x:t?-4:0,y:t?-42:-32,yaw:k==='drill'?yaw+Math.sin(progress*40)*.12:yaw,pitch:.22,centerY:t?.05:0});return true
 }
 function massAt(p){if(!s?.mn)return 0;let n=0;for(const a of s.mn.piles)if(Math.abs(a.p[0]-p[0]-.5)<.75&&Math.abs(a.p[2]-p[2]-.5)<.75&&Math.abs(a.p[1]-p[1])<.7)n+=physical(a)/1000;for(const c of UT06.nearby(p,2)){const q=UT06.position(c);if(Math.abs(q[0]-p[0]-.5)<.55&&Math.abs(q[2]-p[2]-.5)<.55&&Math.abs(q[1]-p[1])<.7)n+=A.CART_MASS+cargoMass(c.id)}return n}
 function render(d){
  if(!s?.mn||s.loc!=='island'){d.geometry.remove('mnBulk');return}
  const a=state(),p=MaxxiaEngine.position().feet,carts=UT06.nearby(p,60).filter(c=>a.cargo[c.id]&&!empty(a.cargo[c.id])),sig=a.rev+'|'+p.map(n=>Math.floor(n/16)).join(',')+'|'+carts.map(c=>UT06.position(c).map(v=>Math.round(v*8)).join(',')).join('|')+'|'+Object.values(a.machines).filter(q=>q.kind==='elevator'&&!empty(q)).map(q=>Math.round((UT.network().get(q.p)?.progress??0)/50)).join(',');
  d.geometry.draw(d,'mnBulk',sig,()=>{const f=[],v=[];
   const rockPile=(q,pos,scale=1)=>{const mass=physical(q),k=Object.keys(q.parts)[0]??Object.keys(q.blocks)[0]??'6820',b=block(k),color=rgb(b?.color??'#77716b'),count=Math.max(2,Math.min(12,Math.ceil(Math.log2(1+mass/3000)))),r=Math.min(.24,.10+Math.log2(1+mass/5000)*.014)*scale;
    for(let j=0;j<count;j++){const a=j*2.399963,rad=r*Math.sqrt(j)*.60;M.rock(f,[pos[0]+Math.cos(a)*rad,pos[1]+(j>5?.09*scale:0),pos[2]+Math.sin(a)*rad],r*(.85+j%3*.12),color,j)}};
   for(const q of a.piles)if(near(q.p,60)&&!empty(q))rockPile(q,q.p);
   for(const c of carts){const q=UT06.position(c);rockPile(a.cargo[c.id],[q[0],q[1]+.31,q[2]],.65)}
   for(const q of Object.values(a.machines)){if(!near(q.p,60)||UT.network().get(q.p)?.kind!==q.kind)continue;const [x,y,z]=q.p,B=M.colors.brass,G=M.colors.steel,D=M.colors.dark;
    if(q.kind==='mill'){M.box(f,x+.18,y+.61,z+.16,x+.82,y+.90,z+.84,G);M.box(f,x+.23,y+.87,z+.22,x+.77,y+.98,z+.78,D);M.box(f,x+.29,y+.90,z+.28,x+.71,y+.97,z+.72,B)}
    else if(q.kind==='composter'){M.box(f,x+.15,y+.58,z+.16,x+.85,y+.72,z+.84,G);M.box(f,x+.22,y+.71,z+.23,x+.78,y+.74,z+.77,q.water?M.colors.blue:D);for(let i=0;i<4;i++)M.box(f,x+.23+i*.13,y+.74,z+.24,x+.27+i*.13,y+.79,z+.76,B)}
    else if(q.kind==='furnace'){M.box(f,x+.18,y+.70,z+.18,x+.40,y+.96,z+.40,G);M.box(f,x+.12,y+.93,z+.12,x+.46,y+.99,z+.46,D)}
    else if(q.kind==='autocrafter'){M.box(f,x+.12,y+.55,z+.12,x+.88,y+.78,z+.88,G);M.cylinder(f,x+.5,z+.5,[[y+.75,.19],[y+.92,.14],[y+.99,.06]],B);M.box(f,x+.13,y+.82,z+.14,x+.26,y+.98,z+.28,D)}
    else if(q.kind==='hopper'||q.kind==='dropper'){M.box(f,x+.12,y+.63,z+.12,x+.88,y+.74,z+.88,B);M.box(f,x+.25,y+.74,z+.25,x+.75,y+.92,z+.75,G)}
    else if(q.kind==='workbench'){M.box(f,x+.15,y+.78,z+.25,x+.43,y+.91,z+.60,B);M.box(f,x+.54,y+.78,z+.23,x+.82,y+.96,z+.49,G)}
    else if(q.kind==='elevator'&&!empty(q)){const r=UT.network().get(q.p);if(r)rockPile(q,machinePosition(r),1.0)}
    else if(q.kind==='storage'&&!empty(q))rockPile(q,[x+.5,y+.85,z+.5],.40)
   }
   for(const a of f){const shade=.70+.3*Math.max(0,a.normal[1]),c=a.color.map(v=>v*shade);for(let i=1;i<a.points.length-1;i++)for(const p of [a.points[0],a.points[i],a.points[i+1]])v.push(...p,...c,0,0)}return new Float32Array(v);
  })
 }
 return {questJobs,questSummary,icon,model,paintHeld,massAt,render,state,validate,mass,weight,total,fits,factor,rawMass,weightFor,kg,skill,harvestAllowed,extraction,migratePack,hasBlock,placed,aimed,aimedPile,interactMachine,machineUI,spillMachine,spillCart,openCart,cargoMass,tick,register,packPanel,society,onGuildContact,near,guildAt,tool:K.TOOLS,drop,refund,physical,pile,rows,takeRow,deposit,moveBulk,runPlan,workPlan,machine,feedOrdinary,drainOrdinary,dress}
})();globalThis.MaxxiaMining=MN;
