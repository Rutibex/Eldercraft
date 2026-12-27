import {key} from './fire.mjs';
export const gates=[1182,1191,1200,1209,1218],hearth=[1200,14,1196],ice=[1200,14,1205],glass=[1200,14,1214];
export const names=['The toll house','The bell choir','The last kiln','The drowned spring','The glass archive','The lantern shrine'];
export const clues=[
 'Leave 10 kg on the brass plate. Or stand on it and cast Unseen Hand at the lever.',
 'Ring the numbered switches in order. The inscription reads “twins, solitary, trinity”.',
 'Light the lone timber with F8. Then douse it with Shift + F8.',
 'Melt the blue ice on the central plinth with Ember (1 then Q).',
 'Break the two central glass blocks. Aim and press period repeatedly. K packs debris.',
 'Use E on the golden lantern to collect the keeper’s stipend.'
];
export const entry=[1200.5,14,1176.5],pad=[1200.5,14,1179.5];
export function architecture(r){
 const out=new Map();
 function put(x,y,z,m,form='cube',angle=0){
  out.set([x,y,z].join(),[x,y,z,r.compose(m,form,angle).id])
 }
 for(let z=1174;z<=1226;z++)for(let x=1194;x<=1206;x++){
  const d=Math.abs(x-1200),room=gates.filter(n=>n<z).length;
  const wall=['sandstone','brick','slate','limestone','granite','masonry'][room];
  const pool=z>=1203&&z<=1206&&d>=2&&d<=4;
  if(pool)put(x,12,z,'slate');
  put(x,13,z,pool?'water':d===0?'tile':d===1?'slate':wall);
  put(x,18,z,d===0||d===4?'glass':'masonry');
  for(let y=14;y<=17;y++){
   if(d===6||z===1174||z===1226)put(x,y,z,y===16&&z%3===0?'glass':wall);
   else if(gates.includes(z)&&(d>=3||y===17))put(x,y,z,'wardstone');
  }
 }
 for(const [i,z] of [1178,1186,1195,1204,1213,1222].entries()){
  for(const side of [-1,1]){
   const x=1200+side*5;
   for(let y=14;y<=16;y++)put(x,y,z,i===3?'ice':'limestone',i===4?'basalt_column':'pillar');
   put(x,17,z,'sandstone','capital');
   put(x,17,z+1,'limestone','vault_rib',0);
   if(i===4)put(x,14,z+2,'granite','boulder');
   if(i===5){put(x-side,14,z,'tile','stair',side===1?0:2);put(x,14,z+1,'tile','slab')}
  }
 }
 put(...hearth,'timber');put(...ice,'ice');
 for(let y=14;y<=15;y++)for(let x=1199;x<=1201;x++)put(x,y,1214,x===1200?'glass':'brick');
 put(1200,16,1214,'sandstone','round_arch');
 return [...out.values()]
}
export function plan(e){
 const rows=architecture(e.registry);
 for(let z=1174;z<=1226;z++)for(let x=1194;x<=1206;x++)for(let y=13;y<=18;y++)
  if(e.structureRead([x,y,z]).id)throw Error('Existing construction at '+[x,y,z].join(', ')+'. Clear it or use a fresh game.');
 for(const [x,y,z,id] of rows)if(y===12&&e.structureRead([x,y,z]).id||e.structureBlocked([x,y,z],id))throw Error('Occupied build site at '+[x,y,z].join(', '));
 return rows
}
export function furnish(scene){
 for(const [type,mode,x,y,z] of [
  ['barrel','mesh',1198.5,14,1177.5],['chest','directional',1203,14,1178],
  ['bench','fixed',1197,14,1185],['shelf','fixed',1204,14,1185],
  ['barrel','mesh',1197.5,14.1,1204.5],['reed','cross',1204.5,14,1207.5],
  ['table','composite',1197,14,1223],['book','horizontal',1197,14.78,1223],
  ['lantern','animated',1204,14,1223]
 ]){
  const o=scene.spawn(type,x,y,z);scene.transform(o.seq,o.position,[0,0,0],mode)
 }
}
export class Pilgrimage{
 constructor(data={version:1,stage:0,notes:0,kindled:false,claimed:false}){
  const {version,stage,notes,kindled,claimed}=data;
  if(version!==1||!Number.isInteger(stage)||stage<0||stage>5||!Number.isInteger(notes)||notes<0||notes>2||notes&&stage!==1||typeof kindled!=='boolean'||typeof claimed!=='boolean'||claimed&&stage!==5||stage<2&&kindled)throw Error('Invalid lantern pilgrimage');
  Object.assign(this,{stage,notes,kindled,claimed});this.kg=0
 }
 save(){const {stage,notes,kindled,claimed}=this;return {version:1,stage,notes,kindled,claimed}}
 get hint(){
  if(this.claimed)return 'Stipend collected · 9 to return to the grounds';
  if(this.stage===0)return 'Plate '+this.kg.toFixed(1)+'/10 kg · G move weight · 9 help';
  if(this.stage===1)return 'Choir '+this.notes+'/3 · twins, solitary, trinity · E ring';
  if(this.stage===2&&this.kindled)return 'Quench the timber · Shift + F8 or Raincall';
  return clues[this.stage]
 }
 advance(){this.stage++;this.notes=0;return 'Gate '+this.stage+' opens · '+names[this.stage]}
 use(source,feet,remote=false){
  if(this.stage===0&&source==='deepLever'){
   if(remote&&Math.hypot(feet[0]-pad[0],feet[2]-pad[2])<.9&&Math.abs(feet[1]-14)<.1)return this.advance();
   return 'Stand on the plate. Cast 5 then Q at the lever.'
  }
  if(this.stage===1&&/^deepBell[123]$/.test(source)){
   const n=+source.at(-1);
   if(n!==[2,1,3][this.notes]){this.notes=0;return 'Discord · Begin again'}
   return ++this.notes===3?this.advance():'The choir answers · '+this.notes+'/3'
  }
  return this.hint
 }
 sample(bodies,loads,read,fire){
  if(this.stage===0){
   this.kg=0;
   const share=(d,r)=>Math.max(0,Math.min(d+r,.94)-Math.max(d-r,-.94))/(2*r);
   for(const b of bodies){
    if(b.state==='held'||Math.abs(b.p[1]+b.low-14)>.026)continue;
    this.kg+=(loads.get(b.id)?.groundKg||0)*share(b.p[0]-pad[0],Math.max(.01,b.radius[0]))*share(b.p[2]-pad[2],Math.max(.01,b.radius[1]))
   }
   if(this.kg>=10)return this.advance()
  }else if(this.stage===2){
   const f=fire.get(key(hearth));
   if(f?.lit)this.kindled=true;
   if(!read(hearth).id||this.kindled&&f?.wet&&!f.lit)return this.advance()
  }else if(this.stage===3&&read(ice).material!=='ice')return this.advance();
  else if(this.stage===4&&[14,15].every(y=>!read([glass[0],y,glass[2]]).solid))return this.advance()
 }
 *records(base){
  const fixed={...base,mode:'fixed',template:'control',size:[.88,1.55],actions:['use']};
  for(const [i,z] of gates.entries()){
   const open=this.stage>i;
   yield {...base,mode:'fixed',template:'gate',name:names[i],source:'deepGate'+i,position:[1200.5,14,z+.5],size:[5.2,3.2],open,sprite:open?'meRaised':'meShut'}
  }
  yield {...base,template:'pad',mode:'horizontal',name:'Toll plate',source:'deepPlate',position:[...pad],size:[1.88,1.88],sprite:this.stage?'meOn':'meOff'};
  yield {...fixed,name:'Counterweight',source:'deepLever',position:[1203.5,14,1181.4],sprite:this.stage?'meLeverOn':'meLeverOff'};
  for(const i of [1,2,3])yield {...fixed,name:'Choir '+i,source:'deepBell'+i,position:[1196.5+i*2,14,1187.5],sprite:'meSeal'+i+(this.stage>1||[2,1,3].indexOf(i)<this.notes?'On':'Off')};
  yield {...fixed,name:'Lantern of the Deep',source:'deepPrize',position:[1200.5,14,1223.5],sprite:this.claimed?'meChalice':'meBeacon'}
 }
}

export const lore=[
 'The keeper left his scales behind. A loaded cask paid the same toll as a chest of silver.',
 'The choir had three voices. In the ledger the keeper drew two bars, then one, then three.',
 'A single billet burned here on the night of the flood. The keeper swore to leave no embers.',
 'The spring rose through the tiles and froze in the shape of a blue altar. A cask still floats in the west channel.',
 'The last page is sealed between two panes. Clear both, from the floor to the arch.',
 'The golden light belongs to the keeper. The wages beneath it belong to whoever reopened the way.'
];
export function map(d,feet){
 const mark=feet&&feet[1]>=12&&feet[0]>1194&&feet[0]<1207&&feet[2]>1174&&feet[2]<1227;
 let svg='<svg viewBox="0 0 530 88" style="width:100%;max-height:105px;background:#141c20" role="img" aria-label="Dungeon route from north to south">';
 const cuts=[1174,...gates,1226];
 for(let i=0;i<6;i++){
  const x=5+(cuts[i]-1174)*10,w=(cuts[i+1]-cuts[i])*10;
  const col=d.claimed||i<d.stage?'#65c7aa':i===d.stage?'#f0c067':'#8a8581';
  svg+='<rect x="'+(x+2)+'" y="9" width="'+(w-4)+'" height="58" fill="#2d2928" stroke="'+col+'"/>';
  if(i===3)for(const y of [14,51])svg+='<rect x="'+(x+27)+'" y="'+y+'" width="38" height="10" fill="#347899"/>';
  svg+='<text x="'+(x+w/2)+'" y="44" font-size="18" text-anchor="middle" fill="'+col+'">'+(i+1)+'</text>';
  if(i<5)svg+='<rect x="'+(x+w-4)+'" y="28" width="8" height="19" fill="'+(i<d.stage?'#65c7aa':'#a54f3b')+'"/>';
 }
 if(mark)svg+='<circle cx="'+(5+(feet[2]-1174)*10)+'" cy="'+(38-(feet[0]-1200.5)*4.5)+'" r="5" stroke="#151a20" fill="#fff"/>';
 return svg+'<text x="6" y="83" font-size="12" fill="#d7bb84">Entrance</text><text x="482" y="83" font-size="12" fill="#d7bb84">Shrine</text></svg>'
}
