// UI05. Combat adapters use a 12-unit fraction of the displayed reserve.
const Traits=(()=>{
 const tips={
  Strength:'Weapon damage, pack capacity, lifting, starting Health and Fatigue.',
  Intelligence:'Maximum Magicka, potion strength, brewing and enchanting.',
  Willpower:'Casting, resisting paralysis and silence, and maximum Fatigue.',
  Agility:'Accuracy, dodging, blocking, knockdown resistance, stealth, locks and Fatigue.',
  Speed:'Walking, running, swimming and levitation.',
  Endurance:'Starting Health, Health per level, maximum Fatigue and passive recovery.',
  Personality:'First impressions, persuasion and bargaining.',
  Luck:'A small bonus to skill checks across disciplines.'
 }
 const names=Object.keys(tips),profiles={
  Warrior:[50,30,30,40,40,50,40,40],Witch:[30,55,55,35,35,35,35,40],
  Thief:[35,35,30,55,55,35,35,40],Merchant:[35,45,35,35,35,35,60,40]
 }
 const get=(k,w=s)=>LVTree.attribute(w,k)+MagicCore.value(w?.magic01?.active??[],'fortify-attribute/'+k,'player')+EN.bonus(k,{},w)
 const max=(w=s)=>['Strength','Willpower','Agility','Endurance'].reduce((n,k)=>n+get(k,w),0)
 const display=(n=s.fatigue)=>Math.round(n*max()/12*10)/10
 const cost=n=>n*160/max()
 const pace=()=>LVPerks.r('pace')+(LVPerks.torso()==='Light Armor'?LVPerks.r('light.pace'):LVPerks.torso()==='Power Armor'?LVPerks.r('power.pace'):0)+(sneak()?LVPerks.r('sneak.pace'):0)+(shieldRaised()?LVPerks.r('shield.pace'):0)+LVTree.effective(s,'Athletics')*.0015+AL03.bonus(12)/100+EN.bonus('pace')*.01+.6+get('Speed')/100+(MS.value('transform')?.35:0)
 const luck=()=>.1*(get('Luck')-40)+LVTree.rule(s,'luck')*100
 const bonus=k=>(get(k)-40)*.45+luck()
 const roll=p=>Math.random()*100<Math.max(0,Math.min(100,p+luck()))
 const cast=()=>MS.chance(s.spell)
 const bind=()=>Math.min(100,Math.round(60+get('Intelligence')*.6+luck()))
 const hit=skill=>roll(63+RH.value('attack')+AL03.bonus(16)*.4+MS.value('fortify-attack')+get('Agility')*.38+skill*.48+s.fatigue*.45)
 const damage=n=>n>0?Math.max(1,Math.round(n*RH.value('melee')*(.5+get('Strength')*.01)*(1+LVTree.rule(s,'damage')+(s.hp<s.maxHP*.25?LVPerks.cap('rage',.8):0))+Pact.weapon()*.3+EN.bonus('damage')+(MS.value('transform')?4:0))):n
 const sneak=()=>keys.has('ControlLeft')||keys.has('ControlRight')||keys.has('KeyC')
 const stealth=()=>sneak()?Math.max(.1,1-AL03.bonus(19)/100)*Math.max(.25,.92-get('Agility')*.006-LVTree.effective(s,'Sneak')*.003-luck()*.01-LVTree.rule(s,'stealth')-(LVPerks.night()?LVPerks.r('night.stealth'):0)):1
 function init(w){
  LV.migrate(w);
  MS.validate(w)
  if(w.attributes===undefined){
   const profile=LV.classFor(w.career)?.profile||profiles[w.career]||names.map(()=>40)
   w.attributes=Object.fromEntries(names.map((k,i)=>[k,profile[i]]))

   const hp=Math.floor((get('Strength',w)+get('Endurance',w))/2)+(w.advance==='Hardy'?4:0)-(w.drawback==='Fragile'?4:0)
   const sp=get('Intelligence',w)+(w.advance==='Deep reserves'?6:0)-(w.drawback==='Limited magicka'?4:0)
   w.hp=hpDisplay(hp*w.hp/w.maxHP);w.sp=Math.round(sp*w.sp/Math.max(1,w.maxSP));w.maxHP=hp;w.maxSP=sp
   w.inventoryState.inventories.bag.capacity=Math.max(get('Strength',w)*5000,w.inventoryState.inventories.bag.capacity)
  }
  LVTree.migrate(w);validate(w)
 }
 function validate(w){
  const a=w.attributes,v=w.advancement
  if(!a||Object.keys(a).length!==8||!names.every(k=>Number.isInteger(a[k])&&a[k]>=1&&a[k]<=100)||!v||![v.level,v.progress,v.points].every(n=>Number.isSafeInteger(n)&&n>=0)||v.level<1)throw Error('Invalid attributes');LV.valid(w);LVTree.valid(w);LVParley.valid(w)
 }
 function grow(n,k){return k?LV.learned(k,n):0}
 function spend(k){return false}
 function rows(row){
  const v=s.advancement,f=LV.forecast(v);
  return row('Level',v.level,'Ten Major or Minor skill increases; sleep to level up')+row('Progress',v.progress+'/10','Ten Major or Minor skill increases; sleep to level up')+row('Passive points',v.points)+row('Next level',f.points+' points · '+f.misc+' misc. gains, '+f.distinct+' skills')+(v.progress>=10?'<strong class="lvReady">Ready to level up — rest safely.</strong>':'')+button('Imperial Constellations',()=>LVTree.open())+button('Companions',()=>LVParley.book())+(v.legacy&&!v.reclassed?button('Choose migrated class skills',LV.revise):'')+names.map(k=>'<div class="attribute5">'+row(k,get(k),tips[k])+'</div>').join('')
 }
 function danger(){
  const near=(x,z,y=s.feet)=>Math.hypot(x-s.x,z-s.y,(y??0)-(s.feet??0))<=15
  const rat=mapFixture('rat')
  if(rat&&present('rat')&&near(rat[1],rat[2])&&!mi13Pacified('rat'))return true
  if(s.loc==='island'){
   for(const a of Wilds.actors.values())if(a.hp&&a.power&&(!a.ec||a.alert||a.ec.kind==='hostile')&&!LVParley.friendly(a)&&!Pact.calm(a.id)&&near(a.x,a.z,a.y)&&!mi13Pacified(a.id))return true
   if(spatialReagents(s.x,s.y,15).some(n=>mi11Alive(n)&&near(n.x,n.z,islandGround(n.x,n.z))&&!mi13Pacified(n.id)))return true
  }
  return MB05.combat()?.nearEnemy(s.loc,15)??false
 }
 return {init,validate,get,max,display,cost,pace,luck,bonus,roll,cast,bind,hit,damage,sneak,stealth,grow,spend,rows,danger}
})();
