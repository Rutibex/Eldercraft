// UP01–UP07: independent 3D districts, original procedural infrastructure.
// Layouts are authored against the old rock and are subsequently overprinted
// by LivingDepths. No terrain reservation or quest preservation.
import {coordinateHash} from './imperial-terrain.mjs'
import {markersOf,DIRS} from './aetherstone.mjs?v=BL09'
import {biomeAt} from './living-depths.mjs?v=RL08A'
const U=4294967296,div=(v,n)=>Math.floor(v/n),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const hash=(s,i,j,k,n)=>coordinateHash(s,i,k,n^Math.imul(j,0x9e3779b1))
const overlap=(a,b)=>a[0]<b[3]&&a[3]>b[0]&&a[1]<b[4]&&a[4]>b[1]&&a[2]<b[5]&&a[5]>b[2]
const lru=(m,k,n,f)=>{if(m.has(k)){const v=m.get(k);m.delete(k);m.set(k,v);return v}const v=f();m.set(k,v);if(m.size>n)m.delete(m.keys().next().value);return v}
const pick=(a,r)=>a[Math.floor(r*a.length)]
const point=(r,x,y,z)=>[r.origin[0]+x,r.origin[1]+y,r.origin[2]+z]
export const UP_COMPLEXES=[
 ['mine','Mine','mine','granite','flagstone','The foreman falsified ore weights. Follow the separately marked working faces; the inspection cage was never retrieved.','MX-IT14-toolbox','MX-IT18-BK-s-mining-03',[97,98,38]],
 ['quarry','Crystal quarry','mine','limestone','flagstone','The upper cutting crews abandoned their hoist when the quarry floor began to ring like a bell.','MX-IT08-x20-0','MX-UG-66039',[35,38,167]],
 ['metro','Subway interchange','transit','brick','tile','The last train was held at the lower platform. The ticket office stayed open for three days after the tunnels fell silent.','MX-IT14-suitcase','MX-IT18-BK-l-rustlands-01',[167,121,85]],
 ['railworks','Railway repair depot','transit','masonry','flagstone','The maintenance crew tried to keep the evacuation line open. Their inventory lists two carts; one was never returned.','MX-IT14-wrench','MX-IT18-BK-l-ironspine-11',[167,97,85]],
 ['factory','Abandoned factory','industry','brick','tile','The shift clock was stopped by the workers, not a power failure. Three lunchboxes remained by the assembly floor.','MX-IT14-lunchbox','MX-IT18-BK-l-rustlands-09',[168,167,85]],
 ['powerhouse','Power station','industry','granite','flagstone','The switching room records a manual shutdown. Someone subsequently drew current from a circuit that had been disconnected.','MX-IT14-oil-can','MX-IT14-radio-parts',[167,168,164]],
 ['borough','Buried borough','town','masonry','flagstone','The council ordered every family to leave one meal on the table for those still travelling below. Many waited in vain.','MX-IT14-damaged-teddy-bear','MX-IT18-BK-l-malidor-03',[85,97,121]],
 ['sewer','Old sewer district','town','brick','masonry','The night inspectors discovered a new tributary without a street above it. The work ledger ends at the western junction.','MX-IT08-52-1','MX-D-tonic',[1,38,54]],
 ['reservoir','Underground reservoir','water','masonry','flagstone','Three gauges disagreed about the water level. The keeper marked the true line on the pillars and refused to open the spillway.','MX-I083','MX-IT08-x20-0',[54,35,38]],
 ['aqueduct','Aqueduct junction','water','limestone','flagstone','The eastern branch was diverted to a village during a drought. The imperial auditors called this theft of water.','MX-IT08-03-3','MX-IT18-BK-l-malidor-03',[38,54,97]],
 ['catacomb','Catacomb','sacred','slate','flagstone','Every grave on the outer arcade was opened from within. The innermost name tablets were turned to face the wall.','MX-I269','MX-D-silverring',[111,116,121]],
 ['temple','Buried temple','sacred','masonry','tile','The final ceremony was interrupted by a petition from the dead. The acolyte’s notes politely record their objections.','MX-I269','MX-IT18-BK-l-sepulchral-35',[111,121,164]],
 ['vault','Sealed treasury','sacred','wardstone','tile','The treasure was weighed against a witness’s memories. The empty niches were deliberately left in the register.','MX-IT14-gold-coin','MX-I274',[164,167,184]],
 ['fungal','Fungal village','living','limestone','timber','The mushroom growers maintain a second crop beneath their sleeping terraces. Their oldest cellar is no longer on the same level as the village.','MX-IT08-03-0','MX-IT18-BK-l-mycoria-01',[54,38,97]],
 ['market','Underdark bazaar','living','sandstone','flagstone','Merchants come to the lower court to trade things found in the dark. Never trust a vendor who casts no shadow.','MX-IT14-pocket-watch','MX-IT18-BK-s-mercantile-03',[97,98,85]],
 ['nest','Monstrous lair','living','slate','limestone','A traveller left an account of strange creatures arranging stolen objects into little households. The last entry describes being invited to dinner.','MX-IT08-03-2','MX-IT18-BK-s-survival-10',[54,97,38]]
].map(([id,title,family,wall,floor,story,prop,reward,foes])=>({id,title,family,wall,floor,story,prop,reward,foes}))
export const UP_SMALL=[
 ['survey','Abandoned survey camp','camp','timber','planks','The bearing on the last survey was correct; the passage it described was not.','MX-IT08-x20-0','MX-IT14-rope-coil',97],
 ['drill','Broken drilling station','mine','granite','flagstone','The drill struck an empty space. The operator left the wrench beside the feed pipe and ran.','MX-IT14-wrench','MX-IT14-toolbox',167],
 ['claim','Disputed mining claim','mine','granite','flagstone','Two rival claims were registered on the same vein, one of them by a man who had been dead for a century.','MX-IT14-clipboard','MX-UG-66036',98],
 ['cart','Lost ore cart','mine','timber','flagstone','A load of ore rolled away without its driver. The last written complaint was about the brake.','MX-IT14-oil-can','MX-UG-66039',38],
 ['signal','Signalman’s refuge','transit','brick','tile','The signalman kept setting the lamp to green despite the end of the railway.','MX-IT14-pocket-watch','MX-IT14-hand-radio',167],
 ['ticket','Forgotten ticket office','transit','brick','tile','A ticket for an impossible destination was clipped twice and filed under Departures.','MX-IT14-lottery-ticket','MX-IT14-gold-coin',85],
 ['shelter','Evacuation shelter','camp','masonry','flagstone','There were beds for six families, but seven sets of shoes at the door.','MX-IT14-damaged-teddy-bear','MX-D-tonic',1],
 ['smuggler','Smuggler’s cell','camp','slate','flagstone','The smugglers stored their payment in a teacup because no guard would think to count the cups.','MX-IT08-00-1','MX-D-silverring',85],
 ['cairn','Unmarked cairn','sacred','slate','flagstone','No name was carved on the headstone. The small silver ring was the only identification.','MX-I269','MX-D-silverring',111],
 ['choir','Chapel of the lost choir','sacred','limestone','tile','The choir ran out of verses, but still heard a voice answering from below the floor.','MX-I269','MX-I274',111],
 ['crystal','Crystal shrine','sacred','wardstone','tile','The pilgrims polished each crystal until their reflections no longer followed their movements.','MX-I083','MX-UG-66039',164],
 ['tomb','Sealed family tomb','sacred','masonry','flagstone','The inscription requests that the last descendant never be buried with the others.','MX-I269','MX-D-silverring',116],
 ['myco','Mooncap garden','living','limestone','timber','The gardener asked visitors to leave the pale mushrooms alone until the next full moon, although none could see the sky.','MX-IT08-03-0','MX-UG-66060',38],
 ['spore','Fungal hermitage','living','timber','planks','The hermit kept a guest bowl for a visitor who had not yet learned to speak.','MX-IT08-03-0','MX-IT18-BK-s-survival-10',54],
 ['egg','Egg nursery','living','limestone','flagstone','The explorer drew a scale diagram of the eggs, then added an estimate of how fast they were moving.','MX-IT14-clipboard','MX-IT08-x20-0',38],
 ['watch','Underdark watchpost','camp','sandstone','flagstone','The sentinel faithfully noted each stranger, including several who had not actually arrived.','MX-IT14-pocket-watch','MX-D-tonic',97],
 ['still','Abandoned still','industry','brick','tile','The brewer labelled a bottle “improved” and crossed it out with an extraordinarily shaky hand.','MX-I083','MX-D-tonic',85],
 ['laboratory','Collapsed laboratory','industry','wardstone','tile','The assistant had been instructed to measure only the colour of the sample, not to listen to it.','MX-IT14-medical-sample-container','MX-UG-66041',164],
 ['medic','Underground infirmary','camp','plaster','tile','The medic left the final patient’s bed made up. The patient’s name appears nowhere in the register.','MX-IT14-medical-instrument-case','MX-IT13-emergency-first-aid-kit',121],
 ['valve','Old valve chamber','water','brick','flagstone','The supervisor drew an arrow on the switchboard and annotated it: Never when the bell sounds.','MX-IT14-wrench','MX-IT14-oil-can',97],
 ['well','Well keeper’s refuge','water','masonry','flagstone','Water was free until a collector discovered that the well could answer questions.','MX-IT08-03-1','MX-I083',1],
 ['relic','Anachronistic cache','industry','granite','flagstone','The objects had been put in the ground before any of them had been invented.','MX-IT14-pocket-radio','MX-IT14-engraved-cigarette-lighter',167],
 ['library','Little buried library','sacred','masonry','flagstone','A librarian rejected every book offered by an unknown donor, then catalogued the empty shelf itself.','MX-IT08-21-1','MX-IT18-BK-s-music-01',111],
 ['picnic','The interrupted picnic','camp','limestone','flagstone','Two cups, one meal, and a little note asking the other guest to bring a ladder.','MX-IT08-00-3','MX-IT17-apple-cabbage-stew',1]
].map(([id,title,family,wall,floor,story,prop,reward,foe])=>({id,title,family,wall,floor,story,prop,reward,foes:[foe]}))
const names=['Ashbell','Nine Lanterns','Vespergate','Last Signal','Copper Moon','Hollow Crown','Blackwater','Gilt Root','Half-Mile','Silent Choir','Lost Meridian','Underbough','Mourning Star','Glass Echo','Moonwell','Kestrel’s Rest','Emberwatch','Pale Lantern','Last Toll','Fox’s Descent','Mothgate','Riven Crown','Deep Charter','Silver Spoke','Red Kiln','Graveglass','Crooked Key','Seventh Bell','Wyrmroot','Blind Compass','Old Treaty','Silt Lantern']
const regional={rustlands:['metro','railworks','factory','powerhouse','mine'],ironspine:['mine','quarry','railworks','factory','powerhouse'],aether:['metro','powerhouse','factory','vault'],mycoria:['fungal','market','nest'],sepulchral:['catacomb','temple','vault'],isles:['reservoir','aqueduct','sewer'],violet:['vault','temple','quarry','powerhouse'],amber:['mine','quarry','market'],gloamweald:['fungal','catacomb','nest'],saurath:['aqueduct','reservoir','temple'],pale:['mine','catacomb','vault'],heartlands:['borough','sewer','catacomb','reservoir','mine','metro']}
export function upDiscoveryAnchor(site,p,visible){
 // ONLY floor anchors near this actual elevation; no vertical cylinders.
 return site.anchors.find(a=>Math.abs(a.p[1]-p[1])<=4&&Math.hypot(a.p[0]-p[0],a.p[2]-p[2])<=Math.min(18,a.radius+5)&&visible(a))??null
}
class Layout {
 constructor(site,profile,rotation,rand){this.s=site;this.f=profile;this.rot=rotation;this.r=rand;this.ops=[];this.devices=new Map();this.used=new Set();this.lightPoints=[];this.wall=profile.wall;this.floor=profile.floor;}
 xyz(x,y,z){const [X,Y,Z]=this.s.origin;return this.rot===0?[X+x,Y+y,Z+z]:this.rot===1?[X-z,Y+y,Z+x]:this.rot===2?[X-x,Y+y,Z-z]:[X+z,Y+y,Z-x]}
 direction(d){if(d>3)return d;const [x,,z]=DIRS[d],p=this.xyz(x,0,z),o=this.s.origin;return DIRS.findIndex(a=>a[0]===p[0]-o[0]&&a[2]===p[2]-o[2]&&a[1]===0)}
 box(x,y,z,w,h,d,m){if(w<=0||h<=0||d<=0)return;const a=this.xyz(x,y,z),b=this.xyz(x+w-1,y+h-1,z+d-1);this.ops.push({b:a.map((v,i)=>Math.min(v,b[i])).concat(a.map((v,i)=>Math.max(v,b[i])+1)),m})}
 cell(x,y,z,m){this.box(x,y,z,1,1,1,m)}
 room(id,x,y,z,rx,rz,h,kind,shape='box'){
  // Octagonal, cross-shaped, and rectangular footprints have distinct shells.
  const row=(a,b)=>shape==='oct'?Math.abs(a)+Math.abs(b)<=rx+rz-3:shape==='cross'?Math.abs(a)<=Math.ceil(rx*.55)||Math.abs(b)<=Math.ceil(rz*.55):true;
  if(shape==='box'){this.box(x-rx-1,y-1,z-rz-1,2*rx+3,h+2,2*rz+3,this.wall);this.box(x-rx,y-1,z-rz,2*rx+1,1,2*rz+1,this.floor);this.box(x-rx,y,z-rz,2*rx+1,h,2*rz+1,'air')}
  else for(let dz=-rz-1;dz<=rz+1;dz++){let start=null;for(let dx=-rx-1;dx<=rx+2;dx++){const yes=dx<=rx+1&&row(clamp(dx,-rx,rx),clamp(dz,-rz,rz));if(yes&&start===null)start=dx;if(!yes&&start!==null){this.box(x+start,y-1,z+dz,dx-start,h+2,1,this.wall);start=null}}}
  if(shape!=='box')for(let dz=-rz;dz<=rz;dz++){let start=null;for(let dx=-rx;dx<=rx+1;dx++){const yes=dx<=rx&&row(dx,dz);if(yes&&start===null)start=dx;if(!yes&&start!==null){this.box(x+start,y-1,z+dz,dx-start,1,1,this.floor);this.box(x+start,y,z+dz,dx-start,h,1,'air');start=null}}}
  const p=this.xyz(x,y,z),[X,Y,Z]=p,a=this.rot%2?rz:rx,b=this.rot%2?rx:rz;
  this.s.rooms.push({id,x:X,y:Y,z:Z,rx:a,rz:b,h,kind});this.lightPoints.push({x,y,z,rx,rz,id});this.s.anchors.push({id,name:kind,p:[X+.5,Y,Z+.5],radius:Math.max(rx,rz)});
  return [x,y,z]
 }
 line(a,b,bend=false){let [x,y,z]=a;const out=[[x,y,z]];if(bend){while(z!==b[2]){z+=Math.sign(b[2]-z);out.push([x,y,z])}while(x!==b[0]){x+=Math.sign(b[0]-x);out.push([x,y,z])}}
  else{while(x!==b[0]){x+=Math.sign(b[0]-x);out.push([x,y,z])}while(z!==b[2]){z+=Math.sign(b[2]-z);out.push([x,y,z])}}return out
 }
 path(a,b,width=3,h=4,bend=false,rail=false){const pts=this.line(a,b,bend),r=Math.floor(width/2);
  for(let i=0;i<pts.length;i++){const [x,,z]=pts[i],yy=a[1]+(b[1]-a[1])*i/Math.max(1,pts.length-1),y=Math.floor(yy*2+.01)/2,base=Math.floor(y),half=y!==base;
   const prev=pts[Math.max(0,i-1)],next=pts[Math.min(pts.length-1,i+1)],slope=a[1]!==b[1],alongX=prev[0]!==next[0],alongZ=prev[2]!==next[2],wx=slope&&alongX&&!alongZ?1:width,wz=slope&&alongZ&&!alongX?1:width,X=wx===1?x:x-r,Z=wz===1?z:z-r;
   this.box(X,base-1,Z,wx,1,wz,this.floor);if(half)this.box(X,base,Z,wx,1,wz,'masonry_slab_0');this.box(X,base+(half?1:0),Z,wx,h,wz,'air');
   if(rail&&a[1]===b[1])this.device(x,base,z,'rail',0,{},false,i===Math.floor(pts.length*.65));
  }
  this.s.paths3.push(pts.filter((_,i)=>i%2===0||i===pts.length-1).map(([x,,z],i)=>{const t=pts.findIndex(q=>q[0]===x&&q[2]===z)/Math.max(1,pts.length-1);const p=this.xyz(x,Math.floor((a[1]+(b[1]-a[1])*t)*2)/2,z);return [p[0]+.5,p[1],p[2]+.5]}))
 }
 device(x,y,z,kind,dir=0,config={},lit=false,cart=false){const p=this.xyz(x,y,z),k=p.join(',');if(this.devices.has(k))return;const d=this.direction(dir);this.devices.set(k,{p,kind,dir:d,config,lit,cart});return p}
 lamp(x,y,z,tint=0){const p=this.xyz(x,y,z),at=p.map((v,i)=>v-this.s.origin[i]);if([...this.s.design.story.props,...this.s.design.story.documents].some(q=>q.at.join()===at.join()))return;this.device(x,y,z,'lantern',0,{tint},true)}
 cache(id,x,y,z,items){const p=this.device(x,y,z,'storage');if(!p)return;const c={id:this.s.id+':'+id,p,items};this.s.caches.push(c);this.s.design.caches.push({id});}
 doc(id,x,y,z,title,text){const p=this.xyz(x,y,z),author=pick(['Alda','Nessa','Tamsin','Venn','Runa','Maris','Iven','Seren','Della','Bren','Mara','Orren'],this.r(140+id.length)),day=1+Math.floor(this.r(151+id.length)*28),sig=pick(['foreman','last custodian','witness','surveyor','travelling clerk','registrar'],this.r(167+id.length));this.s.design.story.documents.push({id,at:p.map((v,i)=>v-this.s.origin[i]),title:title+' — '+this.s.shortName,text:text+'\n\nFiled under '+this.s.name+'. Day '+day+' of the last recorded watch. Entered by '+author+', '+sig+'. '+pick(['The southern wall was already cracking when I signed.','The upper route remains marked, but I cannot vouch for its condition.','I have left a second record with those who work below.','The lantern oil was divided among the remaining workers.','The supervisor insisted upon a new copy of the plan; none was available.','The survey marks and the actual rock no longer agree.'],this.r(183+id.length))})}
 prop(id,x,y,z,item){const p=this.xyz(x,y,z);this.s.design.story.props.push({id,at:p.map((v,i)=>v-this.s.origin[i]),item,quantity:1})}
 foe(id,x,y,z,n,dead=false){const p=this.xyz(x,y,z);this.s.monsters.push({id:this.s.id+':'+id,template:'MX-B'+String(n).padStart(3,'0'),p:[p[0]+.5,p[1],p[2]+.5],hostile:!dead,loot:dead?[[this.f.prop,1]]:[['MX-D-tonic',1]],gold:dead?0:4+Math.floor(this.r(93)*12),leash:12,dead})}
 citizen(id,x,y,z,role){const p=this.xyz(x,y,z);this.s.npcs.push({id:this.s.id+':'+id,p,role});}
 // RL08B: lights are ordinary salvageable Aetherstone fixtures,
 // on the final walls of rooms and passages, not imaginary point lights.
 sconces(){
  const bins=new Map(),key=p=>p.map(v=>Math.floor(v/16)).join(',');
  for(const r of this.ops){const b=r.b;for(let x=Math.floor(b[0]/16);x<=Math.floor((b[3]-1)/16);x++)for(let y=Math.floor(b[1]/16);y<=Math.floor((b[4]-1)/16);y++)for(let z=Math.floor(b[2]/16);z<=Math.floor((b[5]-1)/16);z++){const k=[x,y,z].join(',');if(!bins.has(k))bins.set(k,[]);bins.get(k).push(r)}}
  const read=p=>{const rows=bins.get(key(p))??[];for(let j=rows.length-1;j>=0;j--){const r=rows[j],b=r.b;if(p.every((v,i)=>v>=b[i]&&v<b[i+3]))return r.m}return null};
  const occupied=new Set([...this.devices.values()].flatMap(d=>markersOf({...d,value:d.lit?15:0,...d.config}).map(m=>m.slice(0,3).join(','))));
  const lamps=[],backing=m=>typeof m==='string'&&m!=='air'&&m!=='water'&&!m.includes('_');
  const tryAt=(p,mount,allowNatural=false)=>{
   const k=p.join(','),back=p.map((v,i)=>v+DIRS[mount][i]),b=read(back);
   if(occupied.has(k)||occupied.has(back.join(','))||read(p)!=='air'||!(backing(b)||allowNatural&&b===null)||lamps.some(a=>Math.hypot(...a.map((v,i)=>v-p[i]))<5))return false;
   if(b===null){const row={b:[...back,...back.map(v=>v+1)],m:this.wall},kk=key(back);this.ops.push(row);if(!bins.has(kk))bins.set(kk,[]);bins.get(kk).push(row)}
   this.devices.set(k,{p,kind:'walltorch',dir:mount^1,config:{mount},lit:true,cart:false});occupied.add(k);lamps.push(p);return true;
  };
  for(const r of this.s.rooms)for(let x=r.x-r.rx;x<=r.x+r.rx;x+=3)for(let z=r.z-r.rz;z<=r.z+r.rz;z+=3){
   if(Math.min(Math.abs(x-(r.x-r.rx)),Math.abs(x-(r.x+r.rx)),Math.abs(z-(r.z-r.rz)),Math.abs(z-(r.z+r.rz)))>3)continue;
   const p=[x,r.y+2,z];for(let m=0;m<4;m++)if(tryAt(p,m))break;
  }
  for(const route of this.s.paths3)for(let i=1;i<route.length;i+=3){const [x,y,z]=route[i];let found=false;
   for(let r=0;r<=2&&!found;r++)for(let m=0;m<4&&!found;m++){const d=DIRS[m],p=[Math.floor(x)+d[0]*r,Math.floor(y)+2,Math.floor(z)+d[2]*r];found=tryAt(p,m,true)}
  }
 }
 finish(){for(const [i,a] of this.lightPoints.entries()){if(this.r(220+i)>.72&&i!==0)continue;const side=this.r(241+i)<.5?-1:1;this.lamp(a.x+side*Math.max(1,a.rx-2),a.y,a.z+(a.rz>5?2:0),Math.floor(this.r(260+i)*5));if(a.rx>=10&&this.r(282+i)<.65)this.lamp(a.x-side*(a.rx-2),a.y,a.z-2,2)}this.sconces();for(const d of this.devices.values()){const {p,kind,dir,config,lit,cart}=d;for(const [x,y,z,m] of markersOf({p,kind,dir,mount:5,...config,value:lit?15:0})){this.ops.push({b:[x,y,z,x+1,y+1,z+1],m})}this.s.design.devices.push({at:p.map((v,i)=>v-this.s.origin[i]),kind,dir,config,startsLit:lit,cart});this.s.fixtures.push([...p,kind,dir,config,lit])}
  const b=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];for(const r of this.ops){for(let i=0;i<3;i++){b[i]=Math.min(b[i],r.b[i]);b[i+3]=Math.max(b[i+3],r.b[i+3])}}
  this.s.box=b;this.s.entry=this.s.anchors[0].p;this.s.ops=this.ops;this.s.design.size=b.slice(3).map((v,i)=>v-b[i]);return this.s
 }
}
// The six large families have separate grammars and actual room functions.
// All branches and changes of elevation are native, not teleports.
function mine(L,k){
 const R=L.r,main=L.room('head',0,0,0,6,5,5,'Mine head','oct'),len=24+Math.floor(R(16)*13),dir=R(17)<.5?-1:1,level=-6-Math.floor(R(18)*4),end=L.room('face',len,0,0,6,4,5,'Working face','cross'),lower=L.room('lower',-len,level,0,8,6,6,'Lower ore workings','oct');
 L.path(main,end,5,4,false,true);L.path(main,lower,3,4);
 const a=L.room('lode',len-7,0,dir*19,4+Math.floor(R(20)*4),5,5,'Lateral vein','oct'),b=L.room('adit',-len+7,level,-dir*18,6,4,5,'Abandoned adit','cross'),c=L.room('wash',-2,0,-dir*17,7,5,6,k==='quarry'?'Gem sorting hall':'Ore processing');L.path(end,a,3,4,true);L.path(lower,b,3,4,true);L.path(main,c,3,4,true);
 // A seeded lode graph adds one to three working faces at different heights.
 for(let i=0,n=1+Math.floor(R(82)*3);i<n;i++){const side=i%2?1:-1,z=side*(27+Math.floor(R(83+i)*8)),x=i===2?len-12:-len+8,y=i===1?level:level+4,p=L.room('exploration'+i,x,y,z,4+Math.floor(R(86+i)*3),4,5,'Exploration drift '+(i+1),'cross');L.path(i===2?a:lower,p,3,4,R(90+i)<.5);L.cell(x+2,y+1,z+3,66031+Math.floor(R(94+i)*8));if(i===0)L.cache('drift',x+2,y,z-2,[['MX-IT14-toolbox',1],['MX-UG-66038',1]])}
 // Multiple benches expose ore cells; native mining and rails are not scenery.
 const ores=[66030,66031,66032,66034,66035,66038,66039,66041],o=pick(ores,R(23));
 for(let i=0;i<6;i++){L.cell(len+5,1+i%2,-3+i,o);L.cell(-len-7,level+1,i-3,pick(ores,R(24+i)))}
 for(let x=8;x<len-4;x+=6)for(const z of [-2,2]){L.box(x,0,z,1,4,1,'timber');L.cell(x,4,0,'timber')}
 L.device(-5,0,-3,'sign',0,{text:'Head works\nLower workings west'});L.device(c[0]+3,0,c[2]-2,'furnace');L.device(c[0]-3,0,c[2]+2,'anvil');L.cache('assay',len+3,0,2,[[L.f.reward,1],['MX-D-tonic',2]]);L.cache('pay',-len+3,level,3,[['MX-IT14-gold-coin',4],['MX-UG-66036',2]]);L.lamp(2,0,-3,3);L.lamp(len-2,0,2,3);L.lamp(-len+2,level,2,2);L.prop('equipment',-3,0,2,L.f.prop);L.doc('shift',3,0,2,'Shift ledger',L.f.story);L.doc('lower-note',-len,level,-3,'Lower workings', 'The lower adit was entered by the inclined west haulage road. Someone marked the rich vein beyond the last timber support. The pay chest is still on the lower bench.');
 L.foe('watcher',a[0],0,a[2],pick(L.f.foes,R(38)));L.foe('deep',b[0],level,b[2],pick(L.f.foes,R(39)));L.foe('lost-miner',c[0],0,c[2]+1,97,true);
}
function transit(L,k){
 const R=L.r,len=26+Math.floor(R(19)*10),upper=L.room('platform',0,0,0,13,6,6,k==='metro'?'Upper passenger platform':'Engine shed'),east=L.room('east',len,0,0,9,5,6,'Eastern junction'),west=L.room('west',-len,0,0,7,5,6,'Western siding'),hall=L.room('ticket',0,6,-15,11,6,6,k==='metro'?'Ticket concourse':'Dispatch office','oct'),lower=L.room('lower',4,-8,19,16,7,6,k==='metro'?'Lower island platform':'Lower maintenance shed'),turn=L.room('service',-24,-8,19,7,6,5,'Service spur','cross');
 L.path(upper,east,5,4,false,true);L.path(upper,west,5,4,false,true);L.path(lower,turn,5,4,false,true);
 // Perpendicular line at a different elevation; upper and lower platform
 // circulation via ramps. The tracks are actual rail marker chains.
 const branch=L.room('branch',4,-8,34,6,5,5,'Branch line');L.path(lower,branch,5,4,true,true);
 if(R(81)<.58){const aux=L.room('crossover',-20,0,-22,9,5,5,'Abandoned branch platform','oct');L.path(west,aux,5,4,true,true);L.path(aux,[-12,6,-15],3,4,false);L.lamp(-21,0,-24,2);L.cache('left-luggage',-24,0,-20,[['MX-IT14-suitcase',1],['MX-IT14-pocket-watch',1]])}
 // Derelict carriage shell in the siding. Roof, windows, doors, bench
 // interior; it is ruin geometry, distinct from drivable native minecarts.
 const carX=len-3;for(const z of [2,5])for(let x=carX-4;x<=carX+4;x++){L.cell(x,0,z,'slate');L.cell(x,3,z,'slate');if(x!==carX){L.cell(x,1,z,'masonry');L.cell(x,2,z,x%2?'glass':'masonry')}}
 L.box(carX-4,3,2,9,1,4,'slate_slab_0');L.box(carX-4,0,3,9,1,2,'planks');L.box(carX-4,1,3,1,2,2,'masonry');L.box(carX+4,1,3,1,2,2,'masonry');L.device(carX-2,1,3,'chair',0);L.device(carX+2,1,3,'chair',1);

 L.path([9,0,-3],[9,6,-15],3,5,true);L.path([-10,0,4],[-10,-8,19],3,5,true);L.path([-10,-8,19],lower,3,4);
 // Island platforms are one block above the track bed; break platforms at exits.
 for(const z of [-4,4]){L.box(-11,-1,z-1,23,2,2,'tile');for(let x=-8;x<=8;x+=8){L.device(x,1,z,'chair',z<0?2:3);L.lamp(x+2,1,z,1)}}
 L.lamp(7,6,-14,1);L.lamp(-8,6,-16,3);L.device(0,6,-18,'table');L.device(3,6,-17,'sign',2,{text:'TICKETS\nEast / West / Lower'});L.device(-7,6,-17,'storage');L.cache('tickets',6,6,-17,[[L.f.reward,1],['MX-IT14-gold-coin',6]]);L.cache('maintenance',-26,-8,22,[['MX-IT14-toolbox',1],['MX-IT14-oil-can',1]]);
 L.device(6,0,-3,'sign',2,{text:'Line 1 · upper platform'});L.device(4,-8,24,'sign',3,{text:'Line 2 · lower platform'});L.lamp(8,-8,22,4);L.lamp(-27,-8,17,2);L.lamp(len+3,0,-2,1);L.prop('luggage',-3,6,-13,L.f.prop);L.prop('lost-watch',7,0,3,'MX-IT14-pocket-watch');
 L.doc('dispatch',1,6,-13,'Last departure',L.f.story);L.doc('maintenance-order',-23,-8,17,'Line inspection','The crossing lines do not share a track bed. The lower branch was closed after the second cave-in. The west spur contains emergency supplies; keep the lantern lit.');
 L.foe('platform',len,0,2,pick(L.f.foes,R(50)));L.foe('lower',4,-8,20,pick(L.f.foes,R(51)));L.foe('spur',-24,-8,16,pick(L.f.foes,R(52)));
}
function industry(L,k){
 const R=L.r,n=R(16)<.5?-1:1,main=L.room('works',0,0,0,15,10,9,k==='factory'?'Assembly floor':'Turbine hall'),store=L.room('store',29,0,0,9,9,7,'Warehouse'),control=L.room('control',0,7,-20,8,5,5,'Switching gallery','oct'),utility=L.room('utility',-27,-6,0,9,7,6,k==='powerhouse'?'Transformer vault':'Boiler chamber','cross'),canteen=L.room('canteen',0,0,21,8,5,5,'Workers’ canteen');L.path(main,store,5);L.path([9,0,-7],[9,7,-20],3,4,true);L.path(main,utility,4);L.path(main,canteen,3,4,true);
 if(R(84)<.67){const floor=R(85)<.5?-4:3,annex=L.room('annex',28,floor,22,7,6,6,'Auxiliary parts shop','cross');L.path(store,annex,3,4,true);L.device(26,floor,20,'anvil');L.device(31,floor,23,'storage');L.lamp(30,floor,20,3)}

 const kinds=k==='powerhouse'?['source','lever','lamp','repeater']:['furnace','autocrafter','dropper','storage'];
 for(let x=-10;x<=10;x+=5){L.box(x-1,0,-2,3,1,5,'masonry');L.device(x,1,-1,kinds[(x+10)/5%kinds.length],0,{},false);L.device(x,1,1,k==='factory'?'storage':'lever',0);for(const z of [-8,8])L.box(x,0,z,1,8,1,'timber')}
 // Rail loading lane and scaffold gallery, actual machine devices at floor.
 L.path([14,0,5],[32,0,5],3,4,false,true);
 for(let z=-6;z<=6;z+=4){L.device(25,0,z,'storage');L.device(32,0,z,'storage')}
 L.device(-30,-6,-3,'furnace');L.device(-23,-6,3,'source');L.device(-22,-6,3,'lantern',0,{tint:2},true);L.device(0,7,-22,'sign',0,{text:'MAINS\nAuxiliary switchboard'});L.device(3,7,-19,'lever');L.device(-3,7,-19,'lantern',0,{tint:4},true);L.device(-3,0,21,'table');L.device(-3,0,23,'chair');L.device(3,0,21,'table');L.device(3,0,23,'chair');L.cache('office',-5,7,-22,[[L.f.reward,1],['MX-IT14-wrench',1]]);L.cache('spares',29,0,-6,[['MX-IT14-radio-parts',2],['MX-IT14-oil-can',1]]);
 L.prop('lunch',1,0,19,'MX-IT14-lunchbox');L.prop('tool',-6,0,-6,L.f.prop);L.doc('shutdown',0,7,-17,'Shutdown report',L.f.story);L.doc('canteen-note',2,0,20,'Shift notice','All visitors to the works must report to the upper switch gallery. Do not ride the loading carts beyond the last lantern. The canteen shall remain open until all workers have been accounted for.');
 L.lamp(-13,0,5,3);L.lamp(13,0,-5,3);L.lamp(30,0,-3,1);L.foe('workshop',5,0,6,pick(L.f.foes,R(60)));L.foe('boiler',-27,-6,2,pick(L.f.foes,R(61)));L.foe('warehouse',29,0,1,pick(L.f.foes,R(62)));
}
function town(L,k){
 const R=L.r,wet=k==='sewer',square=L.room('court',0,0,0,12,10,9,wet?'Collector junction':'Buried market square','oct'),alleys=[];
 for(const [i,x,z] of [[0,-23,-16],[1,22,-16],[2,-25,14],[3,24,15],[4,-4,26]]){
  const y=i===4?-5-(Math.floor(R(75)*3)):i===1?3+Math.floor(R(76)*3):0,kind=wet?['Settling tank','Inspector’s office','West collector','Pump yard','Lower sluice'][i]:['Inn','Merchant house','Dwelling','Council hall','Lower cellar'][i],rx=5+Math.floor(R(21+i)*3),rz=5+Math.floor(R(31+i)*3),p=L.room('block'+i,x,y,z,rx,rz,5,kind,i===3?'oct':'box');alleys.push(p);L.path(square,p,3+(i===3?2:0),5,i%2===0);
  L.device(x-2,y,z-2,wet?'sign':'table',0,wet?{text:kind}:{});L.device(x+2,y,z+2,wet?'storage':'bed',0);if(!wet)L.device(x-2,y,z+2,'chair',2);L.lamp(x+rx-1,y,z-rz+1,i%4);
  if(i===0||i===3)L.cache('blockcache'+i,x+rx-2,y,z+rz-2,[[L.f.reward,1],['MX-D-tonic',1]]);L.prop('clutter'+i,x-1,y,z+1,i===2?'MX-IT14-teddy-bear':L.f.prop);
 }
 // Open civil court with distinct arcades and well. Sewer tank is native water.
 if(wet){L.box(-4,-4,-4,9,3,9,'air');L.box(-3,-4,-3,7,2,7,6800);for(const x of [-5,5])L.box(x,0,-5,1,1,11,'masonry');L.device(-5,0,-6,'irrigator',0);L.device(-6,0,-6,'lever',0)}
 else{L.box(-2,-3,-2,5,3,5,'air');L.box(-1,-3,-1,3,2,3,6800);for(const [x,z] of [[-3,-3],[3,-3],[-3,3],[3,3]])L.box(x,0,z,1,5,1,'masonry');L.box(-3,5,-3,7,1,7,'tile')}
 L.lamp(-8,0,6,0);L.lamp(8,0,-6,2);L.device(-8,0,-6,'sign',0,{text:wet?'Collector map\nSluice south':'Market square\nInn west / Council east'});L.doc('council',24,0,13,wet?'Inspector’s register':'Council minutes',L.f.story);L.doc('home',-25,0,12,'Private letter','The last route to the square was blocked. A new opening has appeared in the wall beneath the house. Please do not follow the sound of running water until I return.');
 L.foe('court',8,0,6,pick(L.f.foes,R(61)));L.foe('cellar',...alleys[4],pick(L.f.foes,R(62)));L.foe('inn',-23,0,-13,85,true);
}
function water(L,k){
 const R=L.r,len=18+Math.floor(R(18)*6),main=L.room('basin',0,0,0,len,13,13,k==='reservoir'?'Great cistern':'Distribution basin','oct'),gate=L.room('gate',-30,0,0,7,7,7,'Intake gates'),pump=L.room('pump',30,4,0,8,7,7,'Pump and gauge chamber'),spill=L.room('spill',0,-8,27,9,7,8,'Spillway vault','cross'),keeper=L.room('keeper',0,4,-24,7,5,5,'Keeper’s quarters');L.path([-len+2,0,0],gate,5,5);L.path([len-2,0,0],pump,4,5);L.path([0,0,11],spill,3,4,true);L.path([0,0,-11],keeper,3,5,true);
 L.box(-len+4,-6,-9,2*len-7,6,19,'air');L.box(-len+5,-6,-8,2*len-9,3,17,6800);L.box(-len+5,-1,-1,2*len-9,1,3,'flagstone');L.box(-2,-1,-8,5,1,17,'flagstone');
 for(const x of [-len+5,-7,7,len-5])for(const z of [-9,9])L.box(x,-4,z,1,15,1,'masonry');
 L.device(29,4,2,'irrigator',1);L.device(30,4,2,'lever');L.device(32,4,-3,'sign',0,{text:'Gauge hall\nFlood line below'});L.device(-28,0,2,'lever',0);L.device(-27,0,2,'irondoor',0,{control:'signal'});L.device(0,4,-25,'table');L.device(2,4,-25,'bed',2);L.cache('keeper',-4,4,-25,[[L.f.reward,1],['MX-D-tonic',2]]);L.cache('spill',3,-8,29,[['MX-I083',2],['MX-IT14-gold-coin',3]]);
 L.lamp(-len+2,0,3,4);L.lamp(len-2,0,-3,4);L.lamp(1,4,-22,2);L.lamp(-3,-8,29,3);L.prop('gauge',29,4,-2,L.f.prop);L.doc('water-register',1,4,-23,'Gauge book',L.f.story);L.doc('sluice',-2,-8,29,'Emergency memorandum','The waterway passes beneath the central catwalk. The spill vault may be flooded; the deeper inspection pit is not a dry route. Take the upper gallery if it survives.');
 L.foe('silt',-30,0,-2,pick(L.f.foes,R(65)));L.foe('overflow',3,-8,25,pick(L.f.foes,R(66)));
}
function sacred(L,k){
 const R=L.r,crypt=k==='catacomb',vault=k==='vault',sanct=L.room('sanctum',0,0,0,10,13,10,vault?'Treasury rotunda':crypt?'Ossuary nave':'Temple nave','oct'),vest=L.room('vestibule',0,0,-24,7,6,6,'Vestibule','cross'),rear=L.room('inner',0,5,25,8,7,8,vault?'Sealed treasury':'Inner sanctum','oct'),deep=L.room('deep',0,-8,-17,7,6,6,'Lower burial chamber','cross');L.path(vest,sanct,5);L.path([0,0,10],rear,4,5,true);L.path([-4,0,-3],[-4,-8,-17],3,4,true);L.path([-4,-8,-17],deep,3);
 for(const [i,x,z] of [[0,-21,-8],[1,21,-8],[2,-21,10],[3,21,10]]){const p=L.room('chapel'+i,x,0,z,5+Math.floor(R(16+i)*3),4+Math.floor(R(26+i)*2),6,crypt?'Family crypt':vault?'Ledger vault':'Side chapel',i%2?'cross':'oct');L.path([x<0?-7:7,0,z>0?7:-7],p,3,4,true);L.box(x-2,0,z-2,5,1,2,vault?'wardstone':'masonry');L.lamp(x,1,z-2,crypt?4:2);if(i===1||i===3)L.cache('niche'+i,x+3,0,z+2,[[L.f.reward,1],['MX-IT14-gold-coin',3]])}
 for(const x of [-6,6])for(const z of [-8,-2,4,10])L.box(x,0,z,1,8,1,'masonry');L.box(-4,0,8,9,2,4,vault?'wardstone':'flagstone');L.box(-2,2,9,5,1,2,'tile');L.lamp(-3,2,9,2);L.lamp(3,2,9,4);
 L.device(0,5,21,'irondoor',2,{control:'signal'});L.device(-2,5,21,'lever');
 // A real trapdoor and spike pit in a lateral crypt; the intact mechanism
 // may be bypassed by crawling around or mining through the walls.
 L.box(-20,-4,9,1,4,1,'air');L.cell(-20,-5,9,'masonry');L.device(-20,-4,9,'dripstone',0);L.device(-20,0,9,'irontrap',0,{control:'signal'});L.device(-20,0,8,'plate',0);L.cache('reliquary',3,5,28,[[L.f.reward,1],['MX-I274',1]]);L.cache('lower',3,-8,-19,[['MX-D-silverring',1],['MX-IT14-gold-coin',7]]);L.device(-4,5,26,'bookcase');L.lamp(4,5,25,4);L.lamp(2,0,-20,0);L.prop('votive',2,0,-22,L.f.prop);L.doc('register',-2,0,-22,'Register of the last rites',L.f.story);L.doc('inner-letter',-2,5,27,'An unanswered petition','Bring the register to the nave if the upper stair survives. The lower chamber is not listed on the publicly approved plan. I cannot attest to its contents.');
 L.foe('acolyte',0,0,3,pick(L.f.foes,R(70)));L.foe('tomb',0,-8,-18,pick(L.f.foes,R(71)));L.foe('guardian',0,5,27,pick(L.f.foes,R(72)));
}
function living(L,k){
 const R=L.r,nest=k==='nest',court=L.room('commons',0,0,0,12,10,10,nest?'Hoard cavern':k==='market'?'Trading court':'Fungal commons','oct'),garden=L.room('garden',0,-4,22,11,9,8,'Spore garden','cross'),look=L.room('lookout',0,6,-23,7,6,6,'Upper terrace','oct');L.path(court,garden,4,5,true);L.path(court,look,3,5,true);
 if(R(82)<.55){const annex=L.room('outer',-30,-5,-25,8,5,7,nest?'Outer hatchery':'Lower trading alcove','cross');L.path([-8,0,-7],annex,3,4,false);L.lamp(-30,-5,-27,4);L.prop('outer-offering',-29,-5,-23,L.f.prop)}

 for(const [i,x,z] of [[0,-22,-12],[1,22,-12],[2,-22,12],[3,22,12]]){const ry=i===1?3:i===3?-3:0,p=L.room('home'+i,x,ry,z,6+Math.floor(R(24+i)*3),5,6,nest?'Nest chamber':k==='market'?'Merchant alcove':'Fungal dwelling','oct');L.path([x<0?-7:7,0,z<0?-6:6],p,3,5,true);L.device(x-2,ry,z-2,'bedroll');L.device(x+2,ry,z+2,'table');L.prop('resident-prop'+i,x-1,ry,z+1,L.f.prop);L.lamp(x+3,ry,z-2,i%4);if(i===2)L.cache('house',x+3,ry,z+3,[[L.f.reward,1],['MX-D-tonic',1]]);
 // A few potentially friendly inhabitants; no artificial safety zone.
 if(!nest&&i<2)L.citizen('resident'+i,x,ry,z+2,i===0?(k==='market'?'Grocer':'Resident'):'Scholar')
 else L.foe('lair'+i,x,ry,z,pick(L.f.foes,R(70+i)));
 }
 for(let x=-8;x<=8;x+=4)for(let z=17;z<=27;z+=4){if(x===0)continue;L.cell(x,-4,z,66063);L.box(x-1,-3,z-1,3,1,3,66064);L.cell(x+2,-4,z+1,66060+(Math.floor(R(33+x+z)*3)))}
 L.cache('trade',-4,6,-24,[[L.f.reward,1],['MX-IT14-gold-coin',4]]);L.device(-5,0,-5,'table');L.device(5,0,-5,'table');L.device(0,0,6,'sign',0,{text:nest?'DO NOT DISTURB':'Welcome to the lower court'});L.lamp(-6,0,6,4);L.lamp(6,0,6,1);L.lamp(3,6,-24,2);L.doc('account',-3,0,-4,'A visitor’s account',L.f.story);L.doc('garden',-2,-4,24,'Garden directions','The brightest caps are not always the safest. The lower beds are fed by water falling from cracks overhead. Please do not cut the large stems.');
 L.foe('garden-visitor',2,-4,26,pick(L.f.foes,R(81)));
}
function small(L,k){
 const r=L.r,rx=3+Math.floor(r(12)*3),rz=3+Math.floor(r(13)*3),h=4+Math.floor(r(14)*3),kind=L.f.family;
 const footprint=['picnic','cairn','myco','crystal','egg','well'].includes(k)?'oct':['survey','drill','laboratory','valve','medic'].includes(k)?'cross':['signal','ticket','cart','shelter','library'].includes(k)?'box':r(15)<.5?'cross':'oct';
 L.room('find',0,0,0,rx,rz,h,L.f.title,footprint);
 if(kind==='mine'||kind==='transit'){const n=8+Math.floor(r(16)*7);L.path([0,0,0],[n,0,0],3,4,false,true);L.box(n-1,0,-2,1,4,1,'timber');L.box(n-1,0,2,1,4,1,'timber');L.cell(n+1,1,0,66034)}
 if(kind==='water'){L.box(-2,-3,0,5,3,3,'air');L.box(-1,-3,1,3,2,1,6800);L.device(-2,0,2,'lever');L.device(-3,0,1,'irrigator')}
 if(kind==='living'){for(const [x,z] of [[-2,-2],[2,2],[2,-2]])L.cell(x,0,z,66060+Math.floor(r(19+x+z)*3))}
 if(kind==='sacred'){L.box(-2,0,rz-1,5,1,2,'masonry');L.lamp(0,1,rz-1,4);if(k==='library')L.device(-rx+1,0,-2,'bookcase')}
 if(kind==='industry'){L.device(-rx+1,0,rz-1,k==='laboratory'?'table':'furnace');L.device(rx-1,0,-rz+1,'lever')}
 if(kind==='camp'){L.device(-rx+1,0,rz-1,'bedroll');L.device(rx-1,0,-rz+1,'table')}
 // Distinct little scenarios use the same native building toolkit without
 // treating all discoveries as rectangular containers.
 if(k==='survey'||k==='picnic'){for(const [x,z] of [[-2,-2],[2,-2],[-2,2],[2,2]])L.box(x,0,z,1,3,1,'timber');L.box(-2,3,-2,5,1,5,'planks_slab_0');if(k==='picnic'){L.prop('second-cup',2,0,0,'MX-IT08-00-3');L.prop('meal',0,0,2,'MX-IT17-apple-cabbage-stew')}}
 if(k==='drill'){L.cell(2,0,0,'masonry');L.device(2,1,0,'piston',0,{channel:1});L.device(1,1,0,'lever',0,{channel:1});L.path([rx,0,-1],[rx+9,-4,-1],3,4);L.cell(rx+8,-3,-1,66031)}
 if(k==='claim'){L.device(-2,0,0,'sign',0,{text:'Permit A\nNo trespassing'});L.device(2,0,0,'sign',1,{text:'Permit B\nNo trespassing'});for(let y=0;y<3;y++)L.cell(rx,y,2,66034)}
 if(k==='signal'){L.device(-2,0,-2,'sign',0,{text:'WEST SIGNAL\nKeep line clear'});L.device(2,0,2,'lever');L.lamp(2,0,1,4)}
 if(k==='ticket'){L.box(-rx+1,0,rz-2,rx,1,1,'planks');L.device(-rx+1,1,rz-2,'sign',2,{text:'Tickets\nExact change only'});L.prop('change',0,0,rz-2,'MX-IT14-gold-coin')}
 if(k==='shelter'||k==='medic'){L.room('annex',0,0,-rz-7,3,3,4,k==='shelter'?'Sleeping recess':'Patient ward');L.path([0,0,-rz+1],[0,0,-rz-7],2,3);L.device(-1,0,-rz-7,'bed',0);L.device(1,0,-rz-5,'bedroll')}
 if(k==='cairn'||k==='tomb'){L.box(-2,0,-1,5,1,3,'slate');L.box(-1,1,0,3,1,1,'slate_slab_0');L.lamp(-2,1,0,4)}
 if(k==='crystal'){for(const [x,z,n] of [[-2,-1,66068],[2,1,66069],[0,-2,66070]]){L.cell(x,0,z,n);L.cell(x,1,z,n)}}
 if(k==='myco'){for(const [x,z] of [[-2,-1],[2,1]]){L.cell(x,0,z,66063);L.box(x-1,1,z-1,3,1,3,66064)}}
 if(k==='library'){L.device(rx-1,0,-2,'bookcase');L.device(0,0,rz-2,'lectern');L.lamp(-1,0,-2,0)}
 if(k==='still'||k==='laboratory'){L.device(-1,0,-2,'table');L.prop('bottle',1,0,2,'MX-I083');L.device(rx-1,0,0,k==='still'?'furnace':'anvil')}
 if(k==='valve'||k==='well'){L.box(-1,-5,1,3,2,3,'air');L.box(0,-5,2,1,2,1,6800);L.device(2,0,-2,'sign',0,{text:'Lower waterline'});}
 if(k==='relic'){L.box(-2,0,-2,3,1,3,'wardstone');L.prop('anachronism',-1,1,-1,'MX-IT14-toy-train');L.lamp(2,0,-2,4)}

 L.cache('possessions',rx-1,0,rz-1,[[L.f.reward,1],['MX-D-tonic',1]]);L.lamp(-rx+1,0,-rz+1,Math.floor(r(25)*5));L.prop('trace',-1,0,1,L.f.prop);L.doc('account',1,0,-1,'Recovered note',L.f.story);
 if(r(26)<.45)L.foe('inhabitant',0,0,2,pick(L.f.foes,r(27)),r(28)<.25);
}
const generators={mine,transit,industry,town,water,sacred,living}
export class BuriedSites{
 constructor(seed,planner,depths){this.seed=seed;this.planner=planner;this.depths=depths;this.descriptors=new Map();this.layouts=new Map();}
 clear(){this.descriptors.clear();this.layouts.clear()}
 descriptor(t,i,j,k){const id='deep.'+t+'.'+i+'.'+j+'.'+k;return lru(this.descriptors,id,1024,()=>{
  if(j>=0||j< -4)return null;const R=n=>hash(this.seed,i,j,k,9200+n+(t==='L'?200:0))/U;let p,px=i,pz=k;
  if(t==='L'){
   if(R(0)>.68)return null;const choices=[];for(let dx=0;dx<3;dx++)for(let dz=0;dz<3;dz++){let q=this.depths.pocket(i*3+dx,j,k*3+dz);if(q)choices.push({q,px:i*3+dx,pz:k*3+dz})}
   if(!choices.length)return null;const c=pick(choices,R(1));p=c.q;px=c.px;pz=c.pz;
  }else{if(R(0)>.60)return null;p=this.depths.pocket(i,j,k);if(!p)return null;const l=this.descriptor('L',div(i,3),j,div(k,3));if(l?.px===i&&l?.pz===k)return null;}
  // Choose the edge of an actual natural pocket, facing its interior.
  // Large estates occupy the adjacent rock, not solely the pocket centre.
  const rot=Math.floor(R(2)*4),d=t==='L'?Math.min(20,p.rx+4):Math.min(19,p.rx+2),v=[[1,0],[0,1],[-1,0],[0,-1]][rot],x=Math.floor(p.x+v[0]*d),z=Math.floor(p.z+v[1]*d),y=Math.floor(clamp(p.y+(p.wet<.66?2:-p.ry*.42),-232,-18));
  if(this.planner.height(x,z)-y<17)return null;
  const province=this.planner.sample(x,z).province.id,biome=biomeAt(this.seed,x,y,z),region=regional[province]??regional.heartlands;
  const profiles=t==='L'?UP_COMPLEXES:UP_SMALL,preferred=t==='L'?profiles.filter(f=>region.includes(f.id)):profiles.filter(f=>biome===1||biome===7?f.family==='living'||f.family==='camp':biome===3?f.family==='water':biome===2?f.family==='mine'||f.family==='sacred':biome===4||biome===5?f.family==='industry'||f.family==='mine':f.family==='camp'||f.family==='sacred');
  const profile=pick(preferred.length&&R(3)<.55?preferred:profiles,R(4)),prefix=pick(names,R(5)),shortName=prefix+' '+String(1+Math.floor(R(6)*99)),name=profile.title+' of '+shortName;
  // Conservative bounds for the cheap culling pass. Real stamp uses exact box.
  const s=t==='L'?64:24;
  return {id,t,i,j,k,px,pz,rot,origin:[x,y,z],box:[x-s,y-16,z-s,x+s+1,y+19,z+s+1],pocket:p,profile,province,biome,name,shortName,R};
 })}
 get(t,i,j,k){const d=this.descriptor(t,i,j,k);if(!d)return null;return lru(this.layouts,d.id,128,()=>this.make(d))}
 byId(id){const m=/^deep\.([LS])\.(-?\d+)\.(-?\d+)\.(-?\d+)$/.exec(id);return m?this.get(m[1],+m[2],+m[3],+m[4]):null}
 make(d){
  const {id,t,rot,origin,profile:f,province,biome,name,shortName,R,pocket}=d,site={id,name,shortName,province,biome,layer:'underground',tier:t==='L'?'major':'minor',category:f.id,family:f.family,origin,box:d.box,entry:origin,deepLandmark:true,underworld:true,wilderness:true,level:origin[1]<-160?2:origin[1]<-80?1:0,rooms:[],anchors:[],paths3:[],monsters:[],npcs:[],fixtures:[],caches:[],design:{size:[0,0,0],devices:[],caches:[],story:{family:f.id,documents:[],props:[]}}};
  const L=new Layout(site,f,rot,R);
  if(t==='L')generators[f.family](L,f.id);else small(L,f.id);
  // A peripheral entrance facing the source pocket. It is built now, NOT
  // after the cave passes: subsequent collapse or flooding is intentional.
  const rx=Math.max(7,Math.floor(Math.hypot(pocket.x-origin[0],pocket.z-origin[2])));
  const a=t==='L'?[-6,0,-2]:[-2,0,0],b=[-rx,0,0];
  L.path(a,b,t==='L'?3:2,4,true);L.device(-Math.min(rx-1,9),0,1,'sign',0,{text:name.slice(0,42)});
  site.anchors.push({id:'approach',name:'Approach',p:L.xyz(-rx,0,0).map((v,i)=>i===1?v:v+.5),radius:6});
  return L.finish()
 }
 candidates(box){
  const out=[];for(const t of ['L','S']){const n=t==='L'?192:64,m=t==='L'?88:49;for(let j=Math.max(-4,div(box[1]-36,64));j<=Math.min(-1,div(box[4]+36,64));j++)for(let i=div(box[0]-m,n);i<=div(box[3]+m,n);i++)for(let k=div(box[2]-m,n);k<=div(box[5]+m,n);k++){
   const d=this.descriptor(t,i,j,k);if(d&&overlap(d.box,box))out.push(d);
  }}return out;
 }
 range(x,y,z,r=60,vertical=20){if(y>20||y< -256)return [];const b=[x-r,y-vertical,z-r,x+r+1,y+vertical+1,z+r+1];return this.candidates(b).map(d=>this.get(d.t,d.i,d.j,d.k)).filter(s=>overlap(s.box,b))}
 nearbyFixtures(x,y,z,r=55){return this.range(x,y,z,r,26).flatMap(s=>s.fixtures.filter(f=>Math.hypot(f[0]-x,f[2]-z)<=r&&Math.abs(f[1]-y)<=24))}
 build(base,cx,cy,cz,I,architecture=null){
  const x=cx*16,y=cy*16,z=cz*16;if(y>=0||y+16<=-248)return base;const b=[x,y,z,x+16,y+16,z+16];let out=base,cloned=false;
  for(const d of this.candidates(b)){const s=this.get(d.t,d.i,d.j,d.k);if(!overlap(s.box,b))continue;for(const row of s.ops){const q=row.b;if(!overlap(q,b))continue;const m=typeof row.m==='number'?row.m:I[row.m];if(m===undefined)throw Error('Unknown buried material '+row.m);
   if(!cloned){out=typeof base==='number'?new Uint32Array(4096).fill(base):Uint32Array.from(base);cloned=true}
   for(let Y=Math.max(y,q[1]);Y<Math.min(y+16,q[4]);Y++)for(let Z=Math.max(z,q[2]);Z<Math.min(z+16,q[5]);Z++)for(let X=Math.max(x,q[0]);X<Math.min(x+16,q[3]);X++){const i=X-x+16*(Z-z+16*(Y-y));out[i]=m;if(architecture)architecture[i]=1;}
  }}return out;
 }
}
