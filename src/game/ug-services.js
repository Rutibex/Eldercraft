// UG07: actual in-world native vegetation, harvested as a real ingredient.
// Sparse scheduled regrowth is per character and only affects unchanged empty cells.
const UGServices=(()=>{
 let pending=null,elapsed=0,lastBiome=null,lastBiomeNotice=-Infinity
 const key=(p,id,due)=>'ug.regrow.'+p.join('.')+'.'+id+'.'+due
 function authorized(cmd){return pending&&cmd.id===pending.id&&cmd.p?.join()===pending.p.join()&&MaxxiaEngine.mxRead(cmd.p)===0}
 function harvest(p,id,tool=null){
  const r=MaxxiaDepths.UG_BY_ID.get(id);if(!r?.form||MaxxiaEngine.mxRead(p)!==id)return false
  if((['crystal','ceiling'].includes(r.form)||r.form.startsWith('wall'))&&tool!=='pickaxe'){note('Use a pickaxe to collect the crystal.');return false}
  if(r.form==='stem'&&tool!=='axe'){note('Use an axe to cut the giant fungus.');return false}
  const template=CAT.templates['MX-UG-'+id];if(!template)return false
  if(invWeight('bag')+template.weightGrams>s.inventoryState.inventories.bag.capacity){note('Make room in your pack.');return false}
  pending={p:p.slice(),id};try{
   if(!MX.write([[...p,0]]))return false
   const renewable=['fungus','fern','moss','vine','lilypad','lotus'].includes(r.form),natural=MaxxiaEngine.ugBase(p)===id
   const result=commitItem({type:r.form==='cache'?'ugCache':'ugGather',id,p:p.slice()},staged=>{if(renewable&&natural)staged.flags[key(p,id,Math.ceil(s.hours+72))]=true});
   if(!result){MX.write([[...p,id]]);return false}
   if(!tool)LV.used('Survival');note('Gathered '+r.name);cue('confirm');checkpoint();return true
  }finally{pending=null}
 }
 function aimed(){
  if(!s||s.loc!=='island'||grip||!MaxxiaEngine?.aimSurface)return false
  const h=MaxxiaEngine.aimSurface('selectable',3.8),r=MaxxiaDepths.UG_BY_ID.get(h?.cell&&MaxxiaEngine.mxRead(h.cell));
  if(!r?.form)return false
  harvest(h.cell,r.id,null);return true
 }
 function tick(dt){
  if(!s||s.loc!=='island')return
  elapsed+=dt;if(elapsed<4)return;elapsed=0
  const feet=MaxxiaEngine.position().feet,h=MaxxiaEngine.imperialHeight(feet[0],feet[2]),biome=feet[1]<h-12&&feet[1]<-5?MaxxiaDepths.biomeAt(MaxxiaEngine.imperialSeed(),...feet):null;
  if(biome!==null&&biome!==lastBiome&&performance.now()-lastBiomeNotice>16000){note(MaxxiaDepths.UG_BIOMES[biome]+' · '+Math.floor(feet[1])+' m');lastBiomeNotice=performance.now()}lastBiome=biome
  let count=0
  for(const k of Object.keys(s.flags)){
   if(!k.startsWith('ug.regrow.'))continue;
   const parts=k.slice(10).split('.').map(Number),p=parts.slice(0,3),id=parts[3],due=parts[4],r=MaxxiaDepths.UG_BY_ID.get(id);if(due>s.hours)continue
   if(!r||!Number.isSafeInteger(due)||p.some(v=>!Number.isSafeInteger(v))){delete s.flags[k];continue}
   if(Math.hypot(p[0]-feet[0],p[1]-feet[1],p[2]-feet[2])>32)continue
   const support=[p[0],p[1]+(['vine'].includes(r.form)?1:-1),p[2]]
   if(MaxxiaEngine.mxRead(p)!==0||MaxxiaEngine.ugBase(p)!==id||(!['lilypad','lotus'].includes(r.form)?!MaxxiaEngine.structureRead(support).solid:!MaxxiaAgriculture.waterId(MaxxiaEngine.mxRead(support)))){delete s.flags[k];continue}
   if(MX.write([[...p,id]])){delete s.flags[k];if(++count>=3)break}
  }
 }
 return {authorized,harvest,aimed,tick}
})()
