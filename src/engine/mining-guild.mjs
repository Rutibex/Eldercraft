// MN07: original authored regional branch plans. This compact augmentation
// enters the normal placement/census pipeline, not a teleporting guild UI.
import {ORES} from './mining.mjs?v=BL09';
const rows=[
 ['heartlands','Malidor','Imperial Survey House','limestone','slate','timber',1],
 ['mycoria','Crowncap','Sporestone Conservatory','clay','shingles','timber',8],
 ['gloamweald','Silverveil','Root and Rock Archive','timber','shingles','limestone',7],
 ['rustlands','Wheelhold','Red Ore Works','brick','tile','granite',2],
 ['ironspine','Anvilgate','High Shaft Institute','granite','slate','limestone',1],
 ['saurath','Sunscale','Jade Strata Museum','sandstone','tile','limestone',3],
 ['amber','Resinheart','Amber Assay Chambers','sandstone','tile','timber',5],
 ['sepulchral','Lastlight','Hall of Ancient Strata','masonry','slate','limestone',10],
 ['pale','Hearthspire','Frost Core Station','granite','shingles','timber',11],
 ['isles','Concordhaven','Tidal Prospectors’ House','limestone','tile','planks',4],
 ['violet','Violet Bastion','Geode Observatory','brick','slate','limestone',9],
 ['aether','Aeriehold','Sky Ore Laboratory','plaster','tile','limestone',13]
];
const given=['Alda','Bram','Mira','Tovin','Nessa','Rovan','Ilyra','Soren','Irena','Tallis','Sable','Aven'];
export const MINERAL_FACTION=Object.freeze({id:'mineralogy',name:'Mineralogical Society',skills:['Mining','Science','Perception','Smithing','Construction','Repair'],enabled:true,aliases:['Mineralogical Society'],ranks:['Field Collector','Prospecting Apprentice','Surveyor','Assayer','Mine Foreman','Senior Mineralogist','Vein Warden','Master Geologist','Provincial Surveyor','Imperial Mineralogist'],regions:[],relations:{},chapterBatch:2,serviceRanks:{training:0,barter:0,repair:0}});
export function augmentMiningRecords(records){
 if(records['heartlands.guild.mineralogy'])return records;
 const rules=records['empire.census'];if(!rules)return records;
 if(!rules.factions.includes('Mineralogical Society'))rules.factions.push('Mineralogical Society');
 rules.roles.Mineralogist={faction:'Mineralogical Society',service:'training',goods:['MX-MN-sample-iron-1','MX-MN-find-ammonite','MX-MN-sample-quartz-2','MX-B002'],wear:['MX-D-witchrobe','MX-D-witchshoes'],skills:['Mining','Science','Perception'],work:'Every sample has a place, depth, grade and collector. Record the vein before you remove the specimen.'};
 rules.roles['Mine Engineer']={faction:'Mineralogical Society',service:'repair',goods:['MX-CR02-iron','MX-CR02-charcoal','MX-CR02-copper','MX-CR02-gear'],wear:['MX-D-leatherjerkin','MX-D-leatherleggings','MX-D-leatherboots'],skills:['Mining','Construction','Repair'],work:'Crush the ore, wash the concentrate, feed the smelter and haul the freight on a real cart.'};
 for(const [i,[province,capital,name,wall,roof,trim,oreIndex]] of rows.entries()){
  const id=province+'.guild.mineralogy',ore=ORES[oreIndex],w=19+2*(i%3),d=21+2*(i%2),mid=Math.floor(w/2),h=12,blocks=[],devices=[],props=[],documents=[],npcs=[];
  const put=(u,y,v,W,H,D,m)=>blocks.push([u,y,v,W,H,D,m]),dev=(kind,at,dir=0,config={},extra={})=>devices.push({kind,at,dir,config,...extra});
  put(0,0,0,w,1,d,'flagstone');put(mid-1,0,0,3,1,d,'tile');
  // Twin working wings, a walk-through open railway courtyard, and a
  // raised specimen portico. Regional materials and roof spans vary.
  for(const [a,b,j] of [[1,mid-2,0],[mid+2,w-2,1]]){
   const z0=1,z1=d-2;
   put(a,1,z0,b-a+1,4,1,wall);put(a,1,z1,b-a+1,4,1,wall);
   put(a,1,z0,1,4,z1-z0+1,wall);put(b,1,z0,1,4,z1-z0+1,wall);
   for(let u=a+1;u<b;u+=3){for(const v of [z0,z1]){put(u,2,v,1,1,1,'glass');put(u,3,v,1,1,1,trim)}}
   for(let v=z0+3;v<z1;v+=4){for(const u of [a,b]){put(u,2,v,1,1,1,'glass');put(u,3,v,1,1,1,trim)}}
   const front=Math.floor((a+b)/2);put(front,1,z0,1,2,1,'air');dev('wooddoor',[front,1,z0],3);
   const side=j===0?b:a;for(const v of [6,d-6]){put(side,1,v,1,2,1,'air');dev('wooddoor',[side,1,v],j===0?0:1)}
   // Sloping regional roofs, actual native voxel ramps; the occupied
   // rooms below remain clear and wall-mounted lights are functional.
   for(let u=a;u<=b;u++){const rise=Math.floor(Math.min(u-a,b-u)/2),y=5+rise,dir=u<front?0:2;
    for(let Y=5;Y<y;Y++)if(u===a||u===b)put(u,Y,z0,1,1,z1-z0+1,wall);
    put(u,y,z0,1,1,z1-z0+1,(u===front?roof+'_slab_0':roof+'_ramp_'+dir))
   }
   for(const u of [a,b])for(const v of [z0,z1]){put(u,1,v,1,1,1,trim+'_drum_0');put(u,2,v,1,1,1,trim+'_cylinder_0');put(u,3,v,1,1,1,trim+'_capital_0')}
   for(const v of [3,Math.floor(d/2),d-4]){const u=j===0?a+1:b-1;dev('walltorch',[u,3,v],j===0?0:1,{mount:j===0?1:0},{startsLit:true})}
  }
  // Museum: actual pedestal specimens, archive account and public
  // bookcases. Geometry, documents and devices remain destructible.
  for(let j=0;j<3;j++){const z=5+j*4,u=3;put(u,1,z,1,1,1,'limestone_slab_0');
   const mineral=ORES[(oreIndex+j)%ORES.length];props.push({id:'display-'+j,at:[u,2,z],item:'MX-MN-sample-'+mineral.key+'-'+(j+1)%4,quantity:1,label:mineral.name+' reference specimen'})
  }
  dev('lectern',[mid-4,1,3],3);documents.push({id:'charter',at:[mid-4,1,3],title:name+' — Field Register',text:'The Mineralogical Society records each discovery by place, depth, host rock and grade. Samples are not ownership titles.\n\nThe workshop demonstrates crushing, concentrating, smelting and freight. A member may undertake specimen commissions. Returned discoveries are entered in the provincial collection.'});
  dev('bookcase',[3,1,d-4],3);dev('bookcase',[mid-4,1,d-4],3);dev('chair',[5,1,9],0);
  // Industry wing: native mill, washer (composter frame), furnace,
  // assay bench, and bulk storage, using the same physical machine cells.
  const x=mid+4;for(const [j,k] of ['storage','mill','composter','furnace','workbench'].entries())dev(k,[x,1,3+j*3],0);
  dev('storage',[w-4,1,d-5],1);dev('anvil',[w-4,1,8],1);
  // A contained demonstration railway and cart; the rear hoist is native
  // elevator machinery with its swept platform reservation kept clear.
  for(let v=3;v<=d-11;v++)dev(v===5?'poweredRail':'rail',[mid,1,v],2,{},v===4?{cart:true}:{});
  dev('elevator',[mid,1,d-8],4,{heading:2,travel:4});
  dev('lever',[mid-1,1,d-8],0);dev('autocrafter',[mid,1,d-4],2);dev('lever',[mid-1,1,d-4],0);dev('hopper',[mid+1,1,5],1);dev('dropper',[mid-1,1,7],0);put(mid-1,1,d-3,1,1,1,'granite');put(mid,1,d-3,1,1,1,ore.id);put(mid+1,1,d-3,1,1,1,ore.id);
  dev('sign',[mid-1,1,1],3,{text:'Mineralogical Society'});
  // Actual staff on clear cells, distinct names/roles per province.
  const staff=[[id+'.curator',[mid-4,1,5],given[i]+' Stonequill','Mineralogist'],[id+'.engineer',[w-4,1,5],given[(i+5)%given.length]+' Flintwheel','Mine Engineer']];
  for(const [nid,at,n,role] of staff){npcs.push({id:nid,at});records[nid]={id:nid,kind:'npc',version:1,requires:{[id]:1},home:id,name:n,role,species:'Human',greeting:'Welcome to '+name+'. The specimens on display are the work of generations of prospectors.',topics:{'Mineralogical Society':'We record ore veins, conduct assays and teach safe underground work. Join us for field commissions and training.','Local geology':'Collectors in '+capital+' prize '+ore.name.toLowerCase()+' specimens.'}}}
  const story={family:'mineralogy-'+province,title:name,state:'operational',premise:'A staffed reference collection and functioning mineral-processing workshop.',documents,props,signature:true,thread:{id:'mineralogy-provincial',title:'Provincial mineralogical survey'}};
  records[id]={id,kind:'poi',version:1,requires:{},name:capital+' Mineralogical Society — '+name,province,layer:'surface',tier:'major',category:'guild-mineralogy',description:'Public mineralogical collection, native workshops, specimen archive, railway and hoist.',urbanHall:true,design:{size:[w,h,d],entry:[mid,1,0],foundation:'flagstone',maxRelief:6,blocks,devices,lootTables:{},caches:[],monsters:[],npcs,story}};
 }
 return records
}
