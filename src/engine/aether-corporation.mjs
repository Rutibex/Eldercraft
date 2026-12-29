// AC09. Original modular civic domes. Each reservation owns a single
// settlement-specific site and exactly one paid capsule dealer.
export const AETHER_FACTION=Object.freeze({
 id:'aethercorp',name:'Aether Corporation',enabled:true,aliases:['Aether Corporation'],
 skills:['Science','Repair','Construction','Mercantile','Enchanting','Aetheric'],
 ranks:['Service Associate','Capsule Technician','Field Engineer','Licensed Factor','Senior Designer','Works Supervisor','Regional Director','Chief Engineer','Executive Architect','Corporation President'],
 regions:[],relations:{},chapterBatch:2,serviceRanks:{training:0,repair:1,barter:0}
});
export const AETHER_CATEGORY='guild-aethercorp',AETHER_DEALER='Capsule Dealer';
export const aetherSiteId=n=>n.province+'.guild.aethercorp.'+n.id.replace(/[^a-z0-9.-]/gi,'-').toLowerCase();
export const aetherHQ=n=>n.kind==='capital'&&n.province==='aether';
export function aetherSize(n){return aetherHQ(n)?[31,20,31]:[13,10,13]}
const stems=['Mira','Soren','Alda','Tallis','Ilyra','Rovan','Nessa','Tovin','Irena','Aven','Sable','Bram'];
const surnames=['Voss','Farrow','Glass','Lumen','Quill','Dane','Kestrel','Venn','Keel','Arden','Cross','Vale'];
const hash=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
function roles(records){
 const rules=records['empire.census'];if(!rules)return;
 if(!rules.factions.includes(AETHER_FACTION.name))rules.factions.push(AETHER_FACTION.name);
 rules.roles[AETHER_DEALER]={faction:AETHER_FACTION.name,service:'capsuleTrade',goods:['MX-AC-cycle','MX-AC-motorcycle','MX-AC-cottage'],wear:['MX-D-witchrobe','MX-D-witchshoes'],skills:['Mercantile','Science','Repair'],work:'Every capsule is an individually registered reusable vehicle or estate. Our shell holds its contents in compressed space. You can buy all of our designs here.'};
 rules.roles['Corporation Director']={faction:AETHER_FACTION.name,service:'training',goods:['MX-CR02-gear','MX-CR02-copper'],wear:['MX-D-witchrobe','MX-D-witchshoes'],skills:['Science','Construction','Enchanting'],work:'Aether Corporation maintains the compression network, certifies its engineers, and trains new associates at our headquarters.'};
}
// Radial native voxel geometry, a clear walk-in floor, real operational door,
// glazed roof sectors and radial structural ribs. No copied art or flat mesh.
export function domeDesign(n){
 const hq=aetherHQ(n),[w,h,d]=aetherSize(n),m=(w-1)/2,R=m-.7,height=hq?13:5,base=hq?5:3,blocks=[],devices=[],npcs=[];
 const put=(x,y,z,W,H,D,k)=>blocks.push([x,y,z,W,H,D,k]);
 const dev=(kind,at,dir=0,config={},extra={})=>devices.push({kind,at,dir,config,...extra});
 const disk=(x,z)=>Math.hypot(x-m,z-m)<=R;
 const roofY=(x,z)=>base+Math.floor(height*Math.sqrt(Math.max(0,1-(Math.hypot(x-m,z-m)/R)**2)));
 put(0,0,0,w,1,d,'flagstone');
 // Circular trim colours repeat around a sculpted stepped shell.
 for(let x=0;x<w;x++)for(let z=0;z<d;z++){
  const rad=Math.hypot(x-m,z-m);if(!disk(x,z))continue;
  const angle=Math.atan2(z-m,x-m),rib=Math.abs(Math.sin(angle*(hq?8:4)))<.15;
  const edge=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>!disk(x+dx,z+dz));
  if(edge){
   const door=x===m&&z<m;
   for(let y=1;y<base;y++){
    if(door&&y<=2)continue;
    put(x,y,z,1,1,1,y===1?'limestone':rib?'wardstone':y===base-1?'tile':'glass');
   }
  }
  const top=roofY(x,z),neighbors=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>disk(x+a,z+b)?roofY(x+a,z+b):base);
  const low=Math.min(top,...neighbors);
  const material=rib?'wardstone':rad<R*.35?'glass':((Math.floor((angle+Math.PI)*8/Math.PI)%4===1)?'glass':'plaster');
  put(x,low,z,1,top-low+1,1,material);
  if(rad>R-1.5&&rad<R-.15)put(x,0,z,1,1,1,'tile');
 }
 // One genuine door in the front shell. For integer radius, the facade
 // intersects the central axis at z=1; the rest of the interior is open.
 dev('wooddoor',[m,1,1],3);
 dev('sign',[m+3,1,0],3,{text:hq?'Aether Corporation HQ':'Aether Corporation'});
 dev('table',[m,1,m+1],0);dev('chair',[m-1,1,m+2],0);dev('storage',[m+3,1,m+3],0);
 for(const [x,z] of [[m-3,m-1],[m+3,m-1]])dev('lantern',[x,1,z],0,{}, {startsLit:true});
 const id=aetherSiteId(n);
 npcs.push({id:id+'.dealer',at:[m,1,m+3]});
 if(hq){
  // Central illuminated rotunda with a ceremonial column and a ring of
  // desk/work stations. The entire dome remains one connected interior.
  for(const [x,z] of [[m-8,m+5],[m+8,m+5],[m-8,m-5],[m+8,m-5]]){
   put(x,1,z,1,2,1,'limestone_cylinder_0');put(x,3,z,1,1,1,'wardstone');dev('lantern',[x,4,z],0,{}, {startsLit:true})
  }
  dev('lectern',[m-6,1,m+5],0);dev('workbench',[m+6,1,m+5],0);
  dev('table',[m-5,1,m-4],0);dev('chair',[m-6,1,m-4],0);dev('bed',[m+7,1,m+4],1);dev('storage',[m+6,1,m+7],0);
  npcs.push({id:id+'.director',at:[m-5,1,m+5]});
 }
 const documents=hq?[{id:'charter',at:[m-6,1,m+5],title:'Aether Corporation — Founding Charter',text:'The Corporation of Aeriehold builds compression vessels for the benefit of all peoples of the Empire. Each cargo remains the property of its licensed holder. No shell shall be made brittle by the act of expansion. The Directorate maintains the works, certifies new associates and preserves the records of every field trial. Ask the Director about membership and advancement.'}]:[];
 return {size:[w,h,d],entry:[m,1,0],foundation:'flagstone',maxRelief:6,blocks,devices,npcs,caches:[],monsters:[],lootTables:{},story:{family:'aether-corporation',title:hq?'Aether Corporation Headquarters':'Aether Corporation Showroom',state:'operational',premise:hq?'The great glazed compression rotunda and headquarters of Aether Corporation.':'An ivory and violet-domed capsule dealership.',documents,props:[],signature:hq,thread:{id:'aethercorp',title:'The compression network'}}}
}
export function registerAetherSite(records,n){
 roles(records);
 const id=aetherSiteId(n);if(records[id])return records[id];const hq=aetherHQ(n),design=domeDesign(n),name=hq?'Aether Corporation Headquarters — Aeriehold':'Aether Corporation — '+n.name+' Showroom';
 const r={id,kind:'poi',version:1,requires:{},name,province:n.province,layer:'surface',tier:'major',category:AETHER_CATEGORY,description:hq?'The great dome housing Aether Corporation’s headquarters, training and registered capsule sales.':'A staffed dome showroom selling registered reusable capsules.',urbanHall:true,design};
 records[id]=r;
 for(const q of design.npcs){
  const director=q.id.endsWith('.director'),key=hash(q.id);
  records[q.id]={id:q.id,kind:'npc',version:1,requires:{[id]:1},home:id,name:stems[key%stems.length]+' '+surnames[(key>>>10)%surnames.length],role:director?'Corporation Director':AETHER_DEALER,species:'Human',greeting:director?'Welcome to the Directorate. Our engineers build the impossible, and our records make it reliable.':'Welcome to Aether Corporation. Our entire capsule catalogue is available here.',topics:{'Aether Corporation':'Aether Corporation builds reusable compressed vehicles and homes. Our headquarters is at Aeriehold, in the Aether Principalities.','Capsules':'Purchase a registered capsule. Throw it to deploy, then compress the asset again with its cargo.'}};
 }
 return r;
}
// The placement worker adds dynamic sites; census runs in a separate worker
// with pristine content. Rehydrate the identical authored staff by actual
// reserved POIs, without adding people to older saved worlds.
export function augmentAetherCensus(records,g){
 const sites=(g.pois?.sites??[]).filter(r=>r.category===AETHER_CATEGORY);
 if(!sites.length)return records;
 for(const s of sites){const n=g.nodes.find(n=>n.id===s.townNode);if(!n||aetherSiteId(n)!==s.id)throw Error('Aether showroom lost its settlement');registerAetherSite(records,n)}
 return records
}

// Native guild commissions provide a repeatable reputation path rather than
// asking the player to buy expensive capsules merely to earn rank.
const commission=(key,name,description,item,label,quantity,gold,minRank=0)=>({
 id:'ac09.corporation.'+key,name,version:1,faction:'aethercorp',minRank,description,accept:description,
 resources:{giver:{kind:'person',selector:'giver'},stock:{kind:'item',id:item,name:label}},
 tasks:[
  {id:'start',on:'accept',do:[{op:'objective',text:'Deliver '+quantity+' × '+label,marker:{ref:'giver'}}]},
  {id:'delivery',on:'deliver',where:{id:{ref:'giver'},template:{ref:'stock'},quantity},
   do:[{op:'take',template:{ref:'stock'},quantity},{op:'reward',gold},{op:'end',status:'success',text:'Your delivery has been entered in the Corporation’s receiving register.'}]}
 ],repeatable:true,cooldown:240,deadline:4320,reputation:5,
 delivery:{recipient:'giver',item:'stock',quantity,mode:'template',after:[]}
});
export const AETHER_CONTRACTS=Object.freeze([
 commission('copper','Copper for the compression rings','Bring four copper ingots for the next compression-ring casting. Unfinished rings must be kept in lot-number order.','MX-CR02-copper','Copper ingot',4,110),
 commission('gears','The transmission order','The vehicle works need three replacement gears. Deliver them to the showroom for inspection.','MX-CR02-gear','Gear',3,135),
 commission('lens','The surveyor’s optical bench','Supply two polished lenses for the Directorate’s terrain-survey instruments.','MX-CR02-lens','Polished lens',2,150,1),
 {id:'ac09.corporation.survey',name:'Survey a landing site',version:1,faction:'aethercorp',minRank:0,
 description:'Investigate a nearby site as a candidate for portable estates. Return and file the survey.',accept:'Inspect the site’s entrance and return to file your survey.',
 resources:{giver:{kind:'person',selector:'giver'},site:{kind:'place',selector:'nearby',categories:['ruin','rest','farm','camp'],exclusive:true}},
 tasks:[{id:'start',on:'accept',do:[{op:'objective',text:'Survey {site}',marker:{ref:'site'}}]},{id:'visit',on:'visit',where:{id:{ref:'site'}},do:[{op:'objective',text:'Report to {giver}',marker:{ref:'giver'}}]},{id:'report',on:'talk',after:['visit'],where:{id:{ref:'giver'}},do:[{op:'reward',gold:90},{op:'end',status:'success',text:'The Corporation files your record of the site.'}]}],
 repeatable:true,cooldown:240,deadline:4320,reputation:5}
]);
