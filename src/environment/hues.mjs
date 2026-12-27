import {channels,recipes,plan,populate} from './decoration.mjs';
// Ten named hue anchors per family, ten values per anchor.
const families=[
 ['Natural woods',13,45,47,'Rosewood Mahogany Cedar Cherry Teak Walnut Oak Pine Birch Ash'],
 ['Earth and stone',12,84,23,'Clay Sandstone Ochre Flint Chalk Limestone Shale Slate Granite Mossstone'],
 ['Metals',15,240,26,'Copper Bronze Brass Electrum Pewter Verdigris Zinc Steel Silver Titanium'],
 ['Red and orange',347,386,72,'Ruby Carmine Crimson Scarlet Poppy Vermilion Ember Rust Tangerine Apricot'],
 ['Yellow and gold',30,64,78,'Amber Marigold Honey Saffron Gold Butter Sunflower Lemon Primrose Citron'],
 ['Greens',70,165,56,'Olive Lime Fern Apple Meadow Leaf Forest Emerald Jade Mint'],
 ['Blues',178,246,69,'Lagoon Cyan Glacier Sky Azure Cobalt Ocean Sapphire Royal Indigo'],
 ['Violet and pink',252,344,62,'Iris Lilac Violet Amethyst Plum Orchid Magenta Fuchsia Peony Rose'],
 ['Neutrals',20,342,7,'Smoke Linen Dust Mist Fog Cloud Charcoal Graphite Flint Pearl'],
 ['Leather and cloth',7,52,37,'Oxblood Hide Saddle Buckskin Leather Felt Canvas Burlap Linen Wool'],
 ['Pastels',5,330,61,'Blush Peach Cream Lime Pistachio Mint Ice Periwinkle Lilac Petal'],
 ['Gothic',342,600,42,'Blood Cinder Umber Tarnish Bog Pine Abyss Midnight Raven Mourning'],
 ['Precious',350,650,85,'Garnet Carnelian Topaz Peridot Beryl Malachite Turquoise Aquamarine Lapis Tanzanite'],
 ['Arcane',155,355,88,'Mana Ether Frost Aether Storm Rune Portal Dream Charm Hex'],
 ['Corrupted',57,302,38,'Bile Mould Rot Blight Spectre Wraith Corpse Tomb Bruise Decay'],
 ['Infernal',310,412,91,'Curse Torment Wrath Ruin Gore Hellfire Furnace Cinder Sulphur Brimstone'],
 ['Celestial',39,245,72,'Halo Dawn Sunbeam Grace Hope Spirit Heaven Starlight Seraph Moon'],
 ['Fey',79,345,79,'Sprout Clover Dryad Dew Sprite Naiad Pixie Faerie Bloom Nectar'],
 ['Exotic',8,334,53,'Spice Desert Oasis Jungle Reef Abyssal Chitin Alien Lotus Mirage'],
 ['Special effects',0,324,98,'Flare Spark Radiance Venom Pulse Aurora Lightning Comet Warp Nova']
];
export const groups=Object.freeze(families.map(f=>f[0]));
const seen=new Set();
function entry(id){
 if(id===2000)return Object.freeze({id,family:groups[19],name:"Starfire",hex:"#fff4dc",rgb:Object.freeze([255,244,220])});
 const group=Math.floor(id/100)%20,i=Math.floor(id%100/10),j=id%10;
 const [family,start,end,s,names]=families[group];
 const h=((start+(end-start)*i/9)%360)/30;
 const [lo,hi]=({10:[.66,.93],11:[.075,.32],14:[.15,.64],16:[.55,.92],19:[.35,.79]})[group]||[.14,.83];
 const l=lo+(hi-lo)*j/9,a=s*.01*Math.min(l,1-l);
 const rgb=[0,8,4].map(n=>{const k=(n+h)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))});
 const hex='#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('');
 if(seen.has(hex))throw Error('Duplicate hue '+id+' '+hex);
 seen.add(hex);
 return Object.freeze({id,family,name:names.split(' ')[i]+' '+(j+1),hex,rgb:Object.freeze(rgb)});
}
export const catalogue=Object.freeze([Object.freeze({id:0,name:'Original',hex:null}),...Array.from({length:2000},(_,i)=>entry(i+1))]);
export function palette(){
 const bytes=new Uint8Array(256*8*4);
 for(const c of catalogue.slice(1))bytes.set([...c.rgb,255],c.id*4);
 return bytes;
}
export function validate(data){
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid hue channels');
 for(const [key,id] of Object.entries(data))
  if(!channels.includes(key)||!Number.isInteger(id)||id<0||id>2000)throw Error('Invalid hue '+key);
 return Object.freeze({...data});
}
export function restore(rows=[]){
 if(!Array.isArray(rows)||rows.length>65536)throw Error('Invalid dye records');
 const map=new Map();
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||!row[0]||map.has(row[0]))throw Error('Invalid dye identity');
  map.set(row[0],validate(row[1]));
 }
 return map;
}
// Bind surface regions to semantic channels. Mask numbers correspond to the shader.
export function binding(tile){
 if(tile==='meStave')return ['primary','metal',1];
 if(tile.startsWith('meFlame'))return ['metal','emissive',2];
 if(tile==='meUnlit')return ['metal','secondary',2];
 if(tile.startsWith('meChest')||tile==='meBench')return ['primary','metal',3];
 if(tile==='meCarved')return ['trim','accent',4];
 if(tile==='meRail')return ['trim'];
 if(tile==='meLid'||tile==='mePages')return ['secondary'];
 if(tile==='book')return ["fabric","accent",4];
 if(tile==='reed')return ['primary','accent',4];
 return ['primary'];
}
export function encode(tile,hues,shade){
 const [main,detail,mask=0]=binding(tile);
 const a=hues[main]??hues.primary??0,b=hues[detail]??a;
 return a||b?[-1-a,mask*2048+b,shade]:[shade,shade,shade];
}

// Keys are recipe sockets, never array indices. Optional omissions cannot shift a dye.
export function furnish(scene,current,requests,catalog=recipes){
 const next=populate(scene,requests,catalog),hues=new Map(current);
 const start=scene.save().next;
 const added=[...next.values()].filter(o=>o.seq>=start);
 let i=0;
 for(const q of requests){
  const style=q.style??{};
  for(const [key,values] of Object.entries(style)){
   if(key!=='$root'&&!catalog[q.id].slots.some(s=>s.key===key))throw Error('Unknown dye socket');
   validate(values);
  }
  for(const row of plan(scene.seed,q,catalog).rows){
   const object=added[i++],v=style[row.socket??'$root'];
   if(v)hues.set('wo:prop:'+object.source,validate(v));
  }
 }
 return {scene:next,hues};
}
