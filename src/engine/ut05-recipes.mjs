// Station routing is orthogonal to the original grid recipe records.
// Old recipe IDs and exact inputs/outputs remain stable.
export const UT05_STATIONS=Object.freeze({
 furnace:{name:'Furnace / kiln',ticks:24,heat:24},
 anvil:{name:'Smithing anvil',ticks:12,heat:0},
 loom:{name:'Weaving loom',ticks:16,heat:0},
 mill:{name:'Grinding mill',ticks:16,heat:0},
 composter:{name:'Composter',ticks:40,heat:0},
 cookingFire:{name:'Cooking hearth',ticks:16,heat:16}
});
import {FOOD_RECIPES} from './food-data.mjs?v=IT17';
const required={};
const route=(kind,names)=>names.forEach(id=>required[id]=kind);
route('furnace',['ut07a-dry-sponge','billet-iron','billet-copper','billet-tin','billet-silver','billet-gold','billet-platinum','billet-lead','billet-brass','steel','bronze','sylvan-billet','moonsteel-billet','adamantium-billet','ebony-billet','blackforge-billet','abyssal-billet','brick-fired','tile-fired','glass-fired','ut05-bread','ut05-charcoal','render-tallow']);
route('anvil',['iron-plate','brass-gear','steel-spring','chain-links']);
route('loom',['spin-thread','weave-cloth','braid-rope','cr03-wool-cloth','cr03-silk-cloth']);
route('mill',['ut07c2-mill-barley','ut07c2-mill-rye','ut07c2-mill-oats','ut07c2-mill-maize','ut07c2-sugar','ut07c2-cactus-dye','gravel-crush','sand-crush','silica-grit','polished-lens','pigment','pulp-paper','ut05-flour','ut05-flour-paste']);
route('cookingFire',['ut07c2-root-stew','ut07c2-fruit-tart','ut07b-hearth-bread','ut07b-berry-tart','ut07b-herb-stew']);
route('composter',['ut07c2-vegetable-compost','ut05-compost','ut05-compost-fibre']);
route('cookingFire',FOOD_RECIPES.map(r=>r.id));
export const UT05_REQUIRED=Object.freeze(required);
export const stationFor=id=>UT05_REQUIRED[typeof id==='string'?id:id?.id]??null;
export const stationAllows=(kind,recipe)=>{
 const r=typeof recipe==='string'?recipe:recipe?.id;if(!r)return false;const required=stationFor(r);if(required)return kind===required;
 // Optional stations also work as an assembly surface; old equipment / apparel
 // crafting patterns keep their hand/bench/autocrafter route.
 if(kind==='anvil')return /^gear-MX-V|^jewel-|^gear-MX-D-iron|^gear-MX-D-sword|^apparatus-|^cut-gem-/.test(r)||['arrows','dock-knife','tool-hammer','tool-pickaxe','tool-axe','tool-shovel','tool-bucket'].includes(r);
 if(kind==='loom')return /^tailor-|^gear-MX-D-(witch|leather|merchant)/.test(r)||['tanned-leather','bandage','small-sack','large-sack','quiver','backpack','curtains'].includes(r);
 if(kind==='mill')return ['planks','offcuts','sort-ironstone','cobble-break','cr03-gem-matrix','lime-mortar','cr03-ink'].includes(r)||/^cut-gem-/.test(r);
 return false;
};
export const UT05_MATERIALS=Object.freeze([
 {id:'MX-UT05-flour',key:'flour',name:'Grain flour',weight:180,value:3,model:'sack',color:'e4d5ad'},
 {id:'MX-UT05-bread',key:'bread',name:'Hearth bread',weight:240,value:5,model:'bread',color:'c49250'},
 {id:'MX-UT05-compost',key:'compost',name:'Garden compost',weight:450,value:3,model:'compost',color:'654936'},
 {id:'MX-UT07B-tart',key:'home-tart',name:'Berry tart',weight:200,value:7,model:'tart',color:'b77948'},
 {id:'MX-UT07B-stew',key:'home-stew',name:'Garden herb stew',weight:350,value:8,model:'stew',color:'849358'}
].map(Object.freeze));
export const UT05_FUELS=Object.freeze({'i:MX-CR02-charcoal':64,'m:13':32,'m:14':16});
export function fuelPlan(plan,supplies,heat,cost){
 if(!plan||!Number.isSafeInteger(heat)||heat<0||heat>128||cost<0)return null;
 if(!cost)return {heat,fuel:[]};
 const taken=new Map(plan.consume.map(a=>[a.ref,a.n])),retained=new Map(plan.retained.map(a=>[a.ref,a.n]));const fuel=[];
 // Recipes which already include a charcoal unit do not charge a second fuel.
 const explicit=plan.consume.filter(a=>a.key==='i:MX-CR02-charcoal').reduce((n,a)=>n+a.n,0);
 // Charcoal is a component of steel and ebony, not their heat source.
 if(['brick-fired','tile-fired','glass-fired'].includes(plan.recipe.id))heat+=explicit*64;
 for(const kind of Object.keys(UT05_FUELS)){
  for(const row of supplies.filter(a=>a.key===kind)){
   const available=row.count-(taken.get(row.ref)||0)-(retained.get(row.ref)||0),need=Math.max(0,Math.ceil((cost-heat)/UT05_FUELS[kind])),n=Math.min(available,need);
   if(n>0){fuel.push({ref:row.ref,key:row.key,n});heat+=n*UT05_FUELS[kind]}
  }
 }
 if(heat<cost)return null;return {heat:Math.min(128,heat-cost),fuel};
}
export function appendUT05({shaped:S,loose:L,device:u}){
 const m=k=>'m:'+k,i=k=>'i:'+k,c=k=>i('MX-CR02-'+k),d=k=>i('MX-UT05-'+k);
 S('ut05-furnace',u('furnace'),1,['MMM','M M','MMM'],{M:m(11)},'Build a native heat-processing furnace. It also fires pottery and glass.');
 S('ut05-anvil',u('anvil'),1,['III',' I ','SSS'],{I:c('iron'),S:m(11)},'Mount a smithing anvil on stone.');
 S('ut05-loom',u('loom'),1,['PPP','PFP','PRP'],{P:m(14),F:'g:fibre-raw',R:'g:rod'},'A wooden loom for spinning and weaving.');
 S('ut05-mill',u('mill'),1,['PSP','SRS','PPP'],{P:m(14),S:'g:stone',R:'g:rod'},'Rotating millstones for grain, grit and pigment.');
 S('ut05-composter',u('composter'),1,['P P','PRP','PPP'],{P:m(14),R:'g:rod'},'A ventilated wooden compost bin.');
 L('ut05-charcoal',c('charcoal'),3,[m(13),m(13)],'Slowly char timber in the furnace using a separate fuel supply.');
 L('ut05-flour',d('flour'),2,[i('AL-F01-01'),i('AL-F01-01')],'Grind two Crown Wheat portions into flour.');
 L('ut05-bread',d('bread'),2,[d('flour'),d('flour')],'Bake two simple hearth breads. Eat one to recover a little fatigue.');
 L('ut05-flour-paste',c('mortar'),2,[d('flour'),m(5)],'Mill flour and clay into a coarse building binder.');
 L('ut05-compost',d('compost'),2,['g:greenery','g:greenery','g:thatch'],'Decompose gathered vegetation into compost.');
 L('ut05-compost-fibre',d('compost'),1,[c('fiber'),c('fiber'),i('MX-I009')],'Compost discarded plant fibre and leaves.');
 L('ut05-enrich-soil',m(1),2,[d('compost'),m(2),m(2)],'Enrich two dirt blocks with compost to make grassy topsoil.');
}
