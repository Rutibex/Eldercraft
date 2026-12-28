// IT17: a single native food transaction for pack, belt and serving platter.
// No new mandatory hunger gauge. Eating is optional and supplies small RPG recovery.
const FoodServices=(()=>{
 const H=globalThis.MaxxiaHearthHome;
 const meta=id=>H.FOOD_DATA[id]??null;
 function isFood(x){return H.HOME_FOODS.has(x?.templateId)}
 function describe(x){const d=meta(x?.templateId);if(!d)return null;if(!d.edible)return 'Cooking ingredient · Use in recipes at the cooking hearth.';const v=[];if(d.fatigue)v.push('Fatigue +'+d.fatigue);if(d.health)v.push('Health '+(d.health>0?'+':'')+d.health);if(d.magicka)v.push('Magicka +'+d.magicka);return (d.drink?'Drink':'Food')+' · '+(v.join(' · ')||'Consumable')+(d.hot?' · Served hot':'')+(d.curse?' · Cursed':'')}
 function eat(uid,from='bag',done=null){const x=s?.inventoryState?.instances[uid];if(!isFood(x)||!s||s.hp<=0)return false;const d=meta(x.templateId),gain=(H.HOME_FOOD_GAIN[x.templateId]??0)*(1+LVPerks.cap('food.fatigue',1)),hp=d?.health??0,mp=d?.magicka??0;
  const result=commitItem({type:'ut05Eat',uid,from,expectedRevision:s.inventoryState.revision},w=>{w.fatigue=Math.max(0,Math.min(12,w.fatigue+gain));w.hp=hpDisplay(Math.max(d?.curse?1:0,Math.min(s.maxHP,w.hp+hp)));w.sp=hpDisplay(Math.min(s.maxSP,w.sp+mp))});
  if(!result)return false;note((d?.drink||x.templateId===MaxxiaHusbandry.MILK?'Drank ':'Ate ')+CAT.templates[x.templateId].displayName+(d?.curse?' · A strange chill passes through you.':''));cue('confirm');updateHUD();if(done)done();return true
 }
 return {isFood,meta,describe,eat}
})();globalThis.MaxxiaFoodServices=FoodServices;
