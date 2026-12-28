// CR01: recipe definitions and deterministic, renderer-independent grid matching.
// A type key is m:<voxel stock id> or i:<stable item template>. Actual references
// are supplied independently from the inventory/automation adapter.
import {FEED as HERD_FEED,SHEARS,LEAD,KNIFE,EGG,MILK,PREFIX as HERD_PREFIX} from "./husbandry.mjs";
import {PROFILES as FARM_PROFILES,NEW_PROFILES,TRELLIS,BOTANICAL_PROFILES,ROOTSTOCK,AQUA_PROFILES,SEA_PROFILES,CORAL_PROFILE,HIVE_PROFILE,QUEEN,FEED,NET,HONEY,COMB,CORAL,EXOTIC_PROFILES,APPARATUS,MEDIA,EXOTIC_PREFIX} from './agriculture.mjs?v=IT17';
import {markerId} from './aetherstone.mjs?v=BL09';
import {appendCR02,CR02_GROUPS,CR02_GROUP_NAMES} from './cr02-recipes.mjs?v=BL09';
import {appendCR03} from './cr03-recipes.mjs';export {CR03_MATERIAL_INPUTS} from './cr03-recipes.mjs';
import {FOOD_RECIPES} from './food-data.mjs?v=IT17';
import {appendUT05,stationFor,stationAllows} from './ut05-recipes.mjs?v=IT17';export * from './ut05-recipes.mjs?v=IT17';
export * from './cr03-item-data.mjs';
export * from './cr03-materials.mjs';
export * from './cr02-materials.mjs?v=IT17';
export * from './cr02-shapes.mjs';
export * from './cr02-device-icons.mjs';
export * from './ut04-icons.mjs';
export * from './ut06-icons.mjs';
export * from './ut07a-icons.mjs';
export * from './ut07b-icons.mjs';
const m=k=>'m:'+k,i=k=>'i:'+k,u=k=>m(markerId(k));
export const GROUPS=Object.freeze({
 'g:rod':Object.freeze([i('MX-ME45-wood'),i('MX-I008')]),
 'g:stone':Object.freeze([m(6),m(7),m(8),m(6820),m(6821)]),
 'g:tool-stone':Object.freeze([i('MX-ME45-stone'),m(6),m(7),m(8),m(6820),m(6821)]),
 'g:grit':Object.freeze([m(4),i('MX-ME45-stone')]),
 'g:thatch':Object.freeze([i('MX-ME45-straw'),i('MX-I009')]),...Object.fromEntries(Object.entries(CR02_GROUPS).map(([k,v])=>[k,Object.freeze(v)]))
});
export const GROUP_NAMES=Object.freeze({'g:rod':'Wooden offcut / twig','g:stone':'Building stone','g:tool-stone':'Portable stone fragment or building stone','g:grit':'Gravel / stone fragment','g:thatch':'Straw / leaves',...CR02_GROUP_NAMES});
const rows=[];
const outputOf=(output,n)=>typeof output==='string'?{key:output,n}:{...output,n};
const shaped=(id,output,n,pattern,symbols,description,mirror=true)=>rows.push({id,output:outputOf(output,n),kind:'shaped',shape:pattern.map(s=>[...s].map(c=>c===' '?null:symbols[c])),description,mirror});
const loose=(id,output,n,ingredients,description)=>rows.push({id,output:outputOf(output,n),kind:'shapeless',ingredients,description});
loose('planks',m(14),1,[m(13)],'Saw one cubic metre of timber into one construction block of boards.');
shaped('offcuts',i('MX-ME45-wood'),4,['P','P'],{P:m(14)},'Split two planks into four wooden rods.');
shaped('workbench',u('workbench'),1,['PP','PP'],{P:m(14)},'A sturdy table, usable for nine-slot recipes.');
shaped('masonry',m(11),4,['SS','SS'],{S:'g:stone'},'Dress four stone blocks into masonry.');
shaped('flagstone',m(15),3,['SSS'],{S:'g:stone'},'Cut flat stone paving.');
shaped('shingles',m(18),3,['PPP'],{P:m(14)},'Split planks into wooden roof shingles.');
shaped('slate',m(19),3,['S','S','S'],{S:m(8)},'Split sandstone roofing slabs.');
loose('cobble-salvage',m(6821),1,[m(24),m(4)],'Dress a bulk load of rubble and gravel into cobblestone.');
loose('brick-salvage',m(10),1,[m(5),m(5)],'Form a masonry block from two bulk clay lots.');
loose('glass-salvage',m(20),1,[m(3),m(4)],'Fuse bulk silica-rich aggregate into a full glass block.');
shaped('thatch',m(17),1,['TT','TT'],{T:'g:thatch'},'Weave thatch from four handfuls of leaves or straw.');
loose('mud',m(6824),2,[m(2),m(5)],'Mix soil and clay into two muddy building blocks.');
loose('rubble',m(24),2,[m(6821),m(4)],'Break up cobblestone with gravel.');
shaped('oak-door',u('wooddoor'),2,['PP','PP','PP'],{P:m(14)},'Join six planks into two tall wooden doors.');
shaped('oak-hatch',u('trapdoor'),2,['PPP','PPP'],{P:m(14)},'Join planks into a pair of hinged hatches.');
shaped('oak-fence',u('fence'),3,['PRP','PRP'],{P:m(14),R:'g:rod'},'Build three fence sections.');
shaped('fence-gate',u('fencegate'),1,['RPR','RPR'],{R:'g:rod',P:m(14)},'Build one hinged fence gate.');
shaped('sign',u('sign'),2,['PPP','PPP',' R '],{P:m(14),R:'g:rod'},'A plank sign with its support post.');
loose('lever',u('lever'),1,['g:rod',i('MX-D-scrap')],'An offcut handle on a brass mechanism.');
loose('button',u('button'),1,[i('MX-D-scrap'),'g:stone'],'Mount a brass push switch on a stone base.');
shaped('contact-plate',u('plate'),1,['SS'],{S:'g:stone'},'A stone floor contact plate.');
loose('conduit',u('wire'),4,[i('MX-D-scrap')],'Draw one unit of Imperial brass into four conduits.');
shaped('small-chest',i('MX-I090'),1,['PPP','P P','PPP'],{P:m(14)},'A real, empty portable chest with its own storage.');
shaped('large-chest',i('MX-I092'),1,['PPP','PBP','PPP'],{P:m(14),B:i('MX-D-scrap')},'A reinforced storage chest.');
shaped('glass-jar',i('MX-I082'),1,['G G','GGG'],{G:m(20)},'A small glass container.');
shaped('glass-bottle',i('MX-I083'),1,['G G',' G '],{G:m(20)},'A glass bottle.');
shaped('wine-rack',i('MX-I091'),1,['PRP','PRP','PPP'],{P:m(14),R:'g:rod'},'A rack for bottles.');
shaped('arrows',i('MX-I131'),4,['G','R','T'],{G:'g:grit',R:'g:rod',T:'g:thatch'},'Four simple stone-headed arrows.');
shaped('short-bow',i('MX-I129'),1,[' RG','R G',' RG'],{R:'g:rod',G:i('MX-ME45-straw')},'A basic short bow, strung with twisted recovered fibres.');
// Braced blade made from reclaimed Imperial metal; weapon recipes will expand in CR03.
shaped('dock-knife',i('MX-D-knife'),1,['B','B','R'],{B:i('MX-D-scrap'),R:'g:rod'},'A simple utility knife with a wooden handle.');
appendCR02({shaped,loose,device:u});
appendCR03({shaped,loose,rows});
shaped('ut04-storage',u('storage'),1,['PPP','PBP','PRP'],{P:m(14),B:i('MX-CR02-brass'),R:i('MX-CR02-iron')},'A fixed workshop chest for machine networks.');
shaped('ut04-hopper',u('hopper'),1,['I I','ICI',' I '],{I:i('MX-CR02-iron'),C:u('storage')},'A brass funnel with a directional outlet.');
shaped('ut04-dropper',u('dropper'),1,['SSS','SCS','SWS'],{S:m(11),C:u('storage'),W:u('wire')},'A signal-operated item ejector.');
shaped('ut04-dispenser',u('dispenser'),1,['SSS','SDS','SAS'],{S:m(11),D:u('dropper'),A:i('MX-CR02-aether-core')},'A powered block placing and item ejection device.');
shaped('ut04-autocrafter',u('autocrafter'),1,['III','CBC','WGW'],{I:i('MX-CR02-iron'),C:u('storage'),B:u('workbench'),W:u('wire'),G:i('MX-CR02-gear')},'A preset recipe machine with separate output storage.');
appendUT05({shaped,loose,device:u});
for(const r of FOOD_RECIPES)loose(r.id,i(r.output),r.quantity,r.inputs.map(i),r.description);
shaped('ut06-rail',u('rail'),12,['I I','IPI','I I'],{I:i('MX-CR02-iron'),P:m(14)},'Six iron billets and a plank produce twelve railway sections.');
shaped('ut06-powered-rail',u('poweredRail'),6,['B B','BWB','BRB'],{B:i('MX-CR02-brass'),W:u('wire'),R:u('rail')},'Brass conductors accelerate a cart when energized.');
loose('ut06-detector-rail',u('detectorRail'),2,[u('rail'),u('rail'),u('plate'),u('wire')],'Contact rails produce a signal when occupied.');
shaped('ut06-scaffold',u('scaffold'),6,['R R','RTR','R R'],{R:'g:rod',T:i('MX-CR02-thread')},'Lash six rods into six lightweight scaffold frames.');
shaped('ut06-minecart',u('minecart'),1,['I I','III'],{I:i('MX-CR02-iron')},'An open iron cart; place on a railway.');

// UT07A game-only items. Recipes use Maxxia's existing abstract inventory tokens.
loose('ut07a-tnt',u('tnt'),1,[i('MX-CR02-paper'),i('MX-CR02-pigment'),i('MX-I042')],'Assemble a TNT block from fantasy game crafting tokens.');
loose('ut07a-web',u('web'),2,[i('MX-CR02-thread'),i('MX-CR02-thread'),i('MX-CR02-fiber')],'Weave two clingy webs.');
loose('ut07a-powder-snow',u('powderSnow'),2,[m(22),m(22)],'Crush ice into loose snow.');
loose('ut07a-sponge',u('sponge'),1,[i('MX-CR02-fiber'),i('MX-CR02-fiber'),i('MX-CR02-cloth')],'Make an absorbent sponge.');
loose('ut07a-dry-sponge',u('sponge'),1,[u('wetSponge')],'Dry a soaked sponge using furnace heat.');
loose('ut07a-magma',u('magma'),1,[m(6822),m(6820)],'A hot volcanic surface.');
loose('ut07a-soul-sand',u('soulSand'),2,[m(3),m(6824)],'Heavy porous sand; a water column above it rises.');
loose('ut07a-dripstone',u('dripstone'),2,[m(7),m(6821)],'Shape two pointed limestone formations.');
loose('ut07a-falling-rock',u('fallingRock'),1,[m(24),m(6821)],'Loose stone, unstable without support.');
shaped('ut07b-bed',u('bed'),1,['WWW','PPP'],{W:i('MX-CR02-cloth'),P:m(14)},'A timber bed with a woven mattress.');
shaped('ut07b-bedroll',u('bedroll'),1,['WW','WR'],{W:i('MX-CR02-cloth'),R:i('MX-CR02-rope')},'A portable rolled bed.');
loose('ut07b-campfire',u('campfire'),1,[m(13),m(4),m(4)],'A ring of stones and logs.');
shaped('ut07b-cooking-fire',u('cookingFire'),1,['III','SCS','SSS'],{I:i('MX-CR02-iron'),S:m(11),C:u('campfire')},'A grate over a cooking fire.');
loose('ut07b-candle',u('candle'),2,[i('MX-CR02-wax'),i('MX-CR02-thread')],'Wax candles with thread wicks.');
loose('ut07b-walltorch',u('walltorch'),2,['g:rod',i('MX-CR02-cloth')],'Wall or floor mounted torch.');
shaped('ut07b-flowerpot',u('flowerpot'),1,['T T',' T '],{T:m(10)},'A fired clay flowerpot.');
shaped('ut07b-planter',u('planter'),1,['P P','PDP','PPP'],{P:m(14),D:m(2)},'A soil-filled window box.');
shaped('ut07b-barrel',u('barrel'),1,['PIP','P P','PIP'],{P:m(14),I:i('MX-CR02-iron')},'A banded storage barrel.');
shaped('ut07b-bookcase',u('bookcase'),1,['PPP','P P','PPP'],{P:m(14)},'A two-metre bookcase.');
shaped('ut07b-lectern',u('lectern'),1,['PPP',' R ','PPP'],{P:m(14),R:'g:rod'},'A reading lectern.');
shaped('ut07b-item-frame',u('itemFrame'),1,['RRR','RLR','RRR'],{R:'g:rod',L:i('MX-CR02-leather')},'An item display frame.');
shaped('ut07b-armor-stand',u('armorStand'),1,[' R ','RRR',' R '],{R:'g:rod'},'A wooden equipment stand.');
shaped('ut07b-banner',u('banner'),1,['WWW','WWW',' R '],{W:i('MX-CR02-cloth'),R:'g:rod'},'A hanging cloth banner.');
loose('ut07b-hanging-sign',u('hangingSign'),1,[u('sign'),i('MX-CR02-chain')],'Suspend a sign from a beam.');
shaped('ut07b-serving-platter',u('foodPlatter'),1,['TTT'],{T:m(16)},'A placeable ceramic serving platter.');
loose('ut07b-hearth-bread',i('MX-UT05-bread'),2,[i('MX-UT05-flour'),i('MX-UT05-flour')],'Bake hearth bread on a cooking fire.');
loose('ut07b-berry-tart',i('MX-UT07B-tart'),1,[i('MX-UT05-flour'),i('MX-I019')],'Bake a berry tart at the hearth.');
loose('ut07b-herb-stew',i('MX-UT07B-stew'),1,[i('AL-F01-02'),i('MX-UT05-flour')],'Simmer an herb stew at the hearth.');
shaped('lt03-crop-bed',u('cropBed'),1,['PDP','PPP'],{P:m(14),D:m(2)},'A separate cultivating seedbed for light-sensitive crops.');
shaped('ut07c1-hoe',m('hoe'),1,['II',' R',' R'],{I:i('MX-CR02-iron'),R:'g:rod'},'An iron hoe. Use on exposed grass or dirt to till soil.');
for(const p of FARM_PROFILES.filter(p=>p.model==='legacy'))loose('ut07c1-seeds-'+p.key,i(p.seed),2,[i(p.produce)],'Prepare two '+(p.method==='bulb'?'planting bulbs':'planting seeds')+' from one gathered '+p.name+' portion.');
for(const p of NEW_PROFILES)loose('ut07c2-starter-'+p.key,i(p.seed),2,[i(p.produce)],'Prepare '+p.seedName+' from harvested '+p.name+'.');
shaped('ut07c2-trellis',m(TRELLIS),3,['R R','RRR','R R'],{R:'g:rod'},'Lash a lattice of rods. Stack two beside a vine; F3 rotates placement.');
for(const key of ['barley','rye','oats','maize'])loose('ut07c2-mill-'+key,i('MX-UT05-flour'),2,[i('MX-UT07C2-'+key),i('MX-UT07C2-'+key)],'Mill two grain portions into flour.');
loose('ut07c2-sugar',i('MX-UT07C2-sugar'),2,[i('MX-UT07C2-sugarcane')],'Mill sugarcane and recover cane sugar.');
loose('ut07c2-bamboo-rods',i('MX-ME45-wood'),4,[i('MX-UT07C2-bamboo')],'Split bamboo stalks into four useful rods.');
loose('ut07c2-cactus-dye',i('MX-CR02-pigment'),1,[i('MX-UT07C2-cactus')],'Mill cactus pads into green pigment.');
loose('ut07c2-vegetable-compost',i('MX-UT05-compost'),2,[i('MX-UT07C2-cabbage'),i('MX-UT07C2-potato')],'Compost spare vegetables.');
loose('ut07c2-root-stew',i('MX-UT07B-stew'),2,[i('MX-UT07C2-carrot'),i('MX-UT07C2-potato'),i('MX-UT07C2-onion')],'Cook a hearty root vegetable stew.');
loose('ut07c2-fruit-tart',i('MX-UT07B-tart'),2,[i('MX-UT07C2-apple'),i('MX-UT07C2-sugar'),i('MX-UT05-flour')],'Bake orchard fruit tarts.');
for(const p of BOTANICAL_PROFILES)loose('ut07c3-propagate-'+p.produce,i(p.seed),p.method==='seed'||p.method==='spore'?2:1,p.method==='graft'?[i(p.sourceInput),'g:rod']:[i(p.sourceInput)],'Prepare '+p.seedName+'. '+(p.method==='graft'?'Apply to a ripe nursery rootstock.':'Plant in its required substrate.'));
loose('ut07c3-rootstock',i(ROOTSTOCK.seed),1,['g:rod','g:rod',i('MX-UT05-compost')],'Raise nursery rootstock in moist tilled soil. Graft a scion onto the ripe juvenile.');
// UT07C4: wild collected whole specimens provide living propagation stock.
for(const p of SEA_PROFILES)loose('ut07c4-culture-'+p.produce,i(p.seed),1,[i(p.produce)],'Sort living '+p.method+' from a gathered '+p.name+' specimen. Establish in a submerged bed.');
loose('ut07c4-coral-fragment',i(CORAL_PROFILE.seed),2,[i(CORAL)],'Divide a living coral colony into two reef fragments.');
loose('ut07c4-hive',i(HIVE_PROFILE.seed),1,[i(QUEEN),m(14),m(14),'g:rod'],'Build a stocked hive around a living queen. Set on exposed timber beside flowers.');
loose('ut07c4-net',i(NET),1,[i('MX-CR02-thread'),i('MX-CR02-rope'),'g:rod'],'Knot a reusable net. Aim into deep open water and use with fish feed as bait.');
loose('ut07c4-fish-feed',i(FEED),4,[i('AL-F01-01'),i('MX-UT07C2-barley')],'Prepare feed for a breeding pond.');
loose('ut07c4-honey',i(HONEY),1,[i(COMB)],'Press honey from a gathered comb.');
loose('ut07c4-wax',i('MX-CR02-wax'),2,[i(COMB)],'Render beeswax from the comb.');
loose('ut07c4-honey-block',m(64773),1,[i(HONEY),i(HONEY),i('MX-CR02-wax')],'Make a sticky honey block from harvested honey and wax.');
loose('ut07c4-fish-stew',i('MX-UT07B-stew'),2,[i('MX-UT07C4-trout'),i('MX-UT07C2-potato')],'Cook trout and potatoes into a hearty stew.');
shaped('ut07c5-shears',i(SHEARS),1,[' I','I '],{I:i('MX-CR02-iron')},'Forge reusable livestock shears.');
loose('ut07c5-feed',i(HERD_FEED),4,[i('AL-F01-01'),i('MX-UT07C2-cabbage')],'Mix grain and greens to feed every farm animal.');
loose('ut07c5-lead',i(LEAD),1,[i('MX-CR02-rope'),i('MX-CR02-thread'),i('MX-CR02-iron')],'Braid a livestock lead with a metal clasp.');
loose('ut07c5-butcher',i(KNIFE),1,[i('MX-CR02-iron'),'g:rod'],'A dedicated utility blade for harvesting owned mature meat animals.');
loose('ut07c5-egg-tart',i('MX-UT07B-tart'),2,[i(EGG),i('MX-UT05-flour'),i('MX-UT07C2-sugar')],'Bake eggs, flour and sugar into two custard tarts.');
loose('ut07c5-meat-stew',i('MX-UT07B-stew'),2,[i(HERD_PREFIX+'beef'),i('MX-UT07C2-potato'),i('MX-UT07C2-carrot')],'Prepare beef and root vegetables.');
loose('ut07c5-poultry-stew',i('MX-UT07B-stew'),2,[i(HERD_PREFIX+'poultry'),i('MX-UT07C2-onion')],'Prepare chicken or duck stew.');
// UT07C6. Every culture consumes an authentic sample and a reusable-format
// apparatus; each later harvest needs one fresh fictional culture charge.
for(const [type,a] of Object.entries(APPARATUS))loose('ut07c6-apparatus-'+type,i(EXOTIC_PREFIX+type),1,[i('MX-CR02-'+(type==='crystal'?'lens':type==='precipitate'?'plate':type==='vat'?'copper':'aether-core')),m(type==='reliquary'?11:20),i('MX-CR02-brass')],a.name+'. Combine with a sample using the catalogue recipe.');
loose('ut07c6-mineral-medium',i(MEDIA.mineral),3,[i('MX-CR02-silica'),m(5)],'Prepare mineral growth medium.');
loose('ut07c6-aether-medium',i(MEDIA.essence),3,[i('MX-CR02-aether-core'),i('MX-CR02-silica')],'Prepare fictional aetheric charges.');
loose('ut07c6-vital-medium',i(MEDIA.tissue),3,[i('MX-UT05-compost'),i('MX-UT07C2-sugar')],'Prepare fictional vital culture gel.');
for(const p of EXOTIC_PROFILES)loose('ut07c6-culture-'+p.produce,i(p.seed),1,[i(p.produce),i(p.apparatusId)],'Install '+p.name+' in a '+APPARATUS[p.apparatus].name.toLowerCase()+'. Place on stone, supply the appropriate culture medium, then E to harvest.');
// UT07C7. Powered farm utility blocks use the common machine inventory and
// Aetherstone components; the NEI guide exposes all construction recipes.
shaped('ut07c7-irrigator',u('irrigator'),1,[' L ','BRB','PAP'],{L:i('MX-CR02-lens'),B:i('MX-CR02-brass'),R:i('MX-CR02-gear'),P:i('MX-CR02-plate'),A:i('MX-CR02-aether-core')},'Powered irrigation pump. Real water source behind; moistens tilled soil in an eight-metre work strip.');
shaped('ut07c7-planter',u('seedPlanter'),1,[' H ','WBW','RAR'],{H:u('hopper'),W:m(14),B:i('MX-CR02-brass'),R:i('MX-CR02-gear'),A:i('MX-CR02-aether-core')},'Powered planter. Add any valid planting stock; automatically tills level soil when necessary.');
shaped('ut07c7-harvester',u('cropHarvester'),1,['III','CBC','RAR'],{I:i('MX-CR02-iron'),C:u('storage'),B:i('MX-CR02-brass'),R:i('MX-CR02-gear'),A:i('MX-CR02-aether-core')},'Powered crop harvester. Collects actual mature yields; hopper under the output.');
shaped('ut07c7-tender',u('farmTender'),1,[' H ','CBC','PAP'],{H:u('hopper'),C:m(14),B:i('MX-CR02-brass'),P:i('MX-CR02-plate'),A:i('MX-CR02-aether-core')},'Powered farm tender. Applies compost, fish feed and exotic growth charges to suitable cultures.');
shaped('ut07c7-feeder',u('herdFeeder'),1,[' H ','WCW','BAB'],{H:u('hopper'),W:m(14),C:u('storage'),B:i('MX-CR02-brass'),A:i('MX-CR02-aether-core')},'Powered livestock feeder. Supply livestock feed or specific crops.');
shaped('ut07c7-collector',u('animalCollector'),1,['ISI','CBC','RAR'],{I:i('MX-CR02-iron'),S:i(SHEARS),C:u('storage'),B:i('MX-CR02-brass'),R:i('MX-CR02-gear'),A:i('MX-CR02-aether-core')},'Powered livestock collector. Stores eggs and fertile eggs; supply shears or empty buckets for fleece and milk.');
shaped('ut07c7-incubator',u('incubator'),1,['GLG','WCW','BAB'],{G:m(20),L:i('MX-CR02-lens'),W:m(14),C:u('storage'),B:i('MX-CR02-brass'),A:i('MX-CR02-aether-core')},'Powered poultry incubator. Supply a fertile egg recovered from a breeding hen, and leave the outlet clear.');
shaped('civic-table',u('table'),1,['PPP','S S','S S'],{P:m(14),S:m(13)},'Carved timber table.');
shaped('civic-chair',u('chair'),1,['P  ','PP ','S S'],{P:m(14),S:m(13)},'Carved timber chair.');
export const RECIPES=Object.freeze(rows.map(r=>Object.freeze({...r,output:Object.freeze(r.output),...(r.keep?{keep:Object.freeze(r.keep)}:{}),...(r.shape?{shape:Object.freeze(r.shape.map(Object.freeze))}:{ingredients:Object.freeze(r.ingredients)})})));
export const BY_ID=Object.freeze(Object.fromEntries(RECIPES.map(r=>[r.id,r])));
export const typesFor=spec=>GROUPS[spec]??[spec];
export const fits=(spec,key)=>!!spec&&typesFor(spec).includes(key);
export const ingredients=r=>r.kind==='shaped'?r.shape.flat().filter(Boolean):r.ingredients;
export const gridSize=r=>r.kind==='shaped'?Math.max(r.shape.length,r.shape[0].length):Math.ceil(Math.sqrt(r.ingredients.length));
// PX06: pre-index immutable recipe lists. Arbitrary/mutable caller lists retain
// the original scan, preserving ordering, groups, mirroring and duplicates.
export const HAND_RECIPES=Object.freeze(RECIPES.filter(r=>!stationFor(r)));
const stationLists=new Map();
export const recipesAt=kind=>{if(kind==='autocrafter')return HAND_RECIPES;let r=stationLists.get(kind);if(!r){r=Object.freeze(RECIPES.filter(v=>stationAllows(kind,v.id)));stationLists.set(kind,r)}return r};
const recipeIndexes=new WeakMap();
function countIndex(recipes){let idx=recipeIndexes.get(recipes);if(!idx){idx=new Map();for(const r of recipes){const n=ingredients(r).length;if(!idx.has(n))idx.set(n,[]);idx.get(n).push(r)}recipeIndexes.set(recipes,idx)}return idx}
const outputIndex=new Map(),usesIndex=new Map();
function appendIndex(m,k,r){if(k===undefined||k===null)return;let a=m.get(k);if(!a)m.set(k,a=[]);if(a.at(-1)!==r)a.push(r)}
for(const r of RECIPES){for(const k of new Set([r.output.key,r.output.base,...(r.output.key==='i:MX-I131'?['v:MX-V131']:[])]))appendIndex(outputIndex,k,r);for(const spec of ingredients(r))for(const k of [...typesFor(spec),...(spec.startsWith('f:')?['i:MX-I278']:[])])appendIndex(usesIndex,k,r)}

export function pattern(r,size,mirrored=false){
 if(gridSize(r)>size)return null;
 const out=Array(size*size).fill(null);
 if(r.kind==='shapeless'){r.ingredients.forEach((k,j)=>out[j]=k);return out}
 for(let y=0;y<r.shape.length;y++)for(let x=0;x<r.shape[y].length;x++)out[y*size+x]=r.shape[y][mirrored?r.shape[y].length-1-x:x];
 return out;
}
export function matchRecipes(grid,size,getType,recipes=RECIPES){
 if(![2,3].includes(size)||!Array.isArray(grid)||grid.length!==size*size)return [];const found=[];
 const cells=grid.map(ref=>ref==null?null:getType(ref));if(cells.some((k,j)=>grid[j]!=null&&!k))return [];
 const nonempty=cells.map((k,j)=>k?j:-1).filter(j=>j>=0);if(!nonempty.length)return [];
 const minX=Math.min(...nonempty.map(j=>j%size)),maxX=Math.max(...nonempty.map(j=>j%size)),minY=Math.min(...nonempty.map(j=>Math.floor(j/size))),maxY=Math.max(...nonempty.map(j=>Math.floor(j/size)));
 for(const r of (Object.isFrozen(recipes)?countIndex(recipes).get(nonempty.length)??[]:recipes)){
  if(gridSize(r)>size||ingredients(r).length!==nonempty.length)continue;
  if(r.kind==='shapeless'){
   const types=nonempty.map(j=>cells[j]),used=new Set();const solve=a=>{if(a===types.length)return true;for(let j=0;j<r.ingredients.length;j++){if(used.has(j)||!fits(r.ingredients[j],types[a]))continue;used.add(j);if(solve(a+1))return true;used.delete(j)}return false;};
   if(solve(0))found.push(r);
  }else{
   if(maxX-minX+1!==r.shape[0].length||maxY-minY+1!==r.shape.length)continue;
   for(const mirror of r.mirror?[false,true]:[false]){let ok=true;for(let y=0;y<r.shape.length;y++)for(let x=0;x<r.shape[y].length;x++){const spec=r.shape[y][mirror?r.shape[y].length-1-x:x],k=cells[(y+minY)*size+x+minX];if(spec?!fits(spec,k):k!==null)ok=false;}if(ok){found.push(r);break;}}
  }
 }
 return found;
}
export const matchRecipe=(grid,size,getType,recipes=RECIPES)=>matchRecipes(grid,size,getType,recipes)[0]??null;
// Find actual ingredient references with quantity accounting; constrained-first
// assignment backtracks over alternatives. If impossible, supply partial ghost fill.
export function autofill(r,size,supplies){
 const specs=pattern(r,size);if(!specs)return null;
 const byType=new Map();for(const row of supplies){if(!row||!Number.isSafeInteger(row.count)||row.count<=0)continue;if(!byType.has(row.key))byType.set(row.key,[]);byType.get(row.key).push(row);}
 const count=new Map(supplies.map(a=>[a.ref,a.count])),grid=Array(size*size).fill(null);
 const slots=specs.flatMap((spec,j)=>spec?[{spec,j,rows:typesFor(spec).flatMap(key=>byType.get(key)??[])}]:[]).sort((a,b)=>a.rows.length-b.rows.length||a.j-b.j);
 let budget=10000;
 const solve=k=>{if(k===slots.length)return true;if(--budget<=0)return false;const {j,rows}=slots[k];for(const a of rows){const n=count.get(a.ref);if(n<1)continue;count.set(a.ref,n-1);grid[j]=a.ref;if(solve(k+1))return true;count.set(a.ref,n);grid[j]=null;}return false;};
 const complete=solve(0);if(!complete){grid.fill(null);for(const {j,rows} of slots){const a=rows.find(q=>count.get(q.ref)>0);if(a){grid[j]=a.ref;count.set(a.ref,count.get(a.ref)-1)}}}
 return {grid,specs,complete};
}
export function allocation(grid,size,supplies,expected=null,requested=1){
 const map=new Map(supplies.map(r=>[r.ref,r])),recipe=expected?BY_ID[expected]&&matchRecipe(grid,size,ref=>map.get(ref)?.key,[BY_ID[expected]]):matchRecipe(grid,size,ref=>map.get(ref)?.key);
 if(!recipe||!Number.isSafeInteger(requested)||requested<1||requested>64)return null;
 const consume=new Map(),retained=new Map();
 for(const ref of grid)if(ref!=null){const m=recipe.keep?.includes(map.get(ref).key)?retained:consume;m.set(ref,(m.get(ref)||0)+1)}
 if(!consume.size||[...retained].some(([ref,n])=>map.get(ref).count<n))return null;
 const limit=Math.min(64,...[...consume].map(([ref,n])=>Math.floor((map.get(ref).count-(retained.get(ref)||0))/n)));
 if(limit<requested)return null;
 return {recipe,limit,consume:[...consume].map(([ref,n])=>({ref,key:map.get(ref).key,n:n*requested})),retained:[...retained].map(([ref,n])=>({ref,key:map.get(ref).key,n})),output:{...recipe.output,n:recipe.output.n*requested}};
}
export function usesOf(key,recipes=RECIPES){if(recipes===RECIPES)return (usesIndex.get(key)??[]).slice();return recipes.filter(r=>ingredients(r).some(spec=>fits(spec,key)||key==='i:MX-I278'&&spec.startsWith('f:')))}
export function recipesFor(key,recipes=RECIPES){if(recipes===RECIPES)return (outputIndex.get(key)??[]).slice();return recipes.filter(r=>r.output.key===key||r.output.base===key||key==='v:MX-V131'&&r.output.key==='i:MX-I131')}

// Representative gathered inputs for isolated Demo/Superflat practice only.
export const CR02_TEST_INPUTS=Object.freeze([...new Set(RECIPES.flatMap(r=>ingredients(r).map(spec=>typesFor(spec)[0])))].filter(k=>!RECIPES.some(r=>r.output.key===k)));
