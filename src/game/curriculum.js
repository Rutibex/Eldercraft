// Append-only academy catalogue. The first 157 lesson numbers belong to MS02–05.
function curriculum(stock,line){
 const id=n=>typeof n==='string'?n:'III.'+String(n).padStart(3,'0')
 const r=(n,p=1,d=0,shape,param,extra={})=>({...line(id(n),p,d,shape,param),...extra})
 function add(name,mode,description,...rows){
  stock.push({id:'academy.'+stock.length,name,mode,description,rows})
 }
 const schools=MagicCore.schools
 for(const [n,title,p] of [[14,'Cinder',1],[15,'Squall',1],[16,'Glacier',1],[27,'Hemlock',.8],[23,'Aether',.85],[86,'Hunger',.65]]){
  const strike=(v,shape,d=0,extra)=>r(n,Math.round(v*p),d,shape,'',extra)
  add(title+' Pin','single','A low-cost shot for a distant target.',strike(5,'projectile',0,{range:18,width:.5}))
  add(title+' Brand','single','A close mark that hurts for three seconds.',strike(4,'touch',3))
  add(title+' Spindle','continuous','Hold a narrow stream along the sight line.',strike(10,'beam',0,{width:.5,range:16}))
  add(title+' Bell','charged','Hold to strengthen a pulse around your feet.',strike(8,'burst',0,{radius:4}))
  add(title+' Tangle','single','Jump between up to three visible opponents.',strike(7,'chain',0,{limit:3,radius:5}))
  add(title+' Mantle','sustained','Toggle a close aura that follows you.',strike(4,'cloak',0,{radius:2}))
  add(title+' Reprisal','reactive','Prepare a short-range counterpulse for the next blow.',strike(10,'burst'))
  add(title+' Procession','ritual','Stand through the invocation to scour a wide arc.',strike(12,'cone',1,{angle:105,range:9}))
 }
 const aspects=['Ox','Owl','Yew','Fox','Kestrel','Oak','Laurel','Star']
 for(const [i,k] of ['Strength','Intelligence','Willpower','Agility','Speed','Endurance','Personality','Luck'].entries()){
  const a=aspects[i],focus=r(79,12,20,'self',k)
  add(a+' Sign','single','Fortify '+k+' while restoring Fatigue.',focus,r(77,14))
  add(a+' Exchange','single','Borrow '+k+' from a target within reach.',r(85,8,14,'touch',k),r(77,9))
  add(a+' Vigil','ritual','Invoke '+k+' with a long protective blessing.',r(79,16,40,'self',k),r(3,12,40))
 }
 for(const [i,k] of schools.entries()){
  const title=['Architect','Binder','Tempest','Mirror','Seer','Mercy'][i]
  add(title+' Study','single','Improve '+k+' casting and steady your hands.',r(83,10,25,'self',k),r(77,10))
  add(title+' Reversal','single','Steal '+k+' aptitude while disrupting a caster.',r(89,8,15,'beam',k),r(48,10,8,'beam'))
 }
 const orders=['Coal Finch','Night Hound','Gutter King','Gatekeeper','Old Friend','Hollow Guard','Quiver','Marshal','Bell Keeper','Dusk Bride','Ash Maw','Gold Envoy','Forge Heart','Blue Lantern','Sky Drum','Wheel','Patchwork','Pack Brother','Honey Thief','Moon Fang']
 for(const [i,n] of [...Array.from({length:15},(_,j)=>102+j),134,137,138,139,140].entries()){
  const effect=MagicCore.effects[id(n)]
  add('Oath of the '+orders[i],'ritual',effect.name+' for 24 seconds. Gain a matching defensive blessing.',r(n,2,24),r([90,91,92,93,98][i%5],15,18))
 }
 for(const [k,name,material,w,h] of [
  ['raise-wall','Crystal Screen','Glass',5,2],['raise-wall','Citadel','Granite',5,4],['raise-wall','Palisade','Timber',7,2],
  ['bridge','Frost Road','Ice',8,2],['bridge','Thread the Gorge','Obsidian',10,1],['bridge','Caravan Way','Brick',6,4],
  ['pillar','Glass Beacon','Glass',7],['pillar','Old Oak','Timber',5],['sculpt','Gilded Dunes','Sand',9],
  ['sculpt','Winter Palace','Ice',8],['sculpt','Crown of Glass','Glass',10],['sculpt','Black Quarry','Obsidian',5]]){
  add(name,'single','Shape '+material.toLowerCase()+' and brace against retaliation.',{...r('MX.'+k),parameter:material,width:w,height:h||1},r(3,8,6))
 }
 const single=(name,text,...rows)=>add(name,'single',text,...rows)
 single('Orchard Balm','Cleanse poison and heal yourself.',r(72),r(75,9))
 single('Raise the Fallen','Purge paralysis and restore a nearby patient.',r(73,1,0,'touch'),r(75,18,0,'touch'))
 single('White Hospice','Heal everyone around you, including foes.',r(75,10,0,'burst'),r(72,1,0,'burst'))
 single('Second Sunrise','Cleanse a curse and restore your strength.',r(100),r(75,10),r(77,20))
 single('Salt and Silver','Turn undead and strike them with a burst of sunlight.',r(101,10,10,'burst'),r(135,9,0,'burst'))
 single('Empty Abbey','Repel nearby undead and shield yourself.',r(101,15,16,'burst'),r(3,16,16))
 single('Ash Cloister','Ward against flame and strike back with a fire shield.',r(90,35,18),r(4,14,18))
 single('Hoarfrost Chapel','Resist cold beneath a frost shield.',r(91,35,18),r(6,14,18))
 single('Lightning Rod','Harden against lightning and return sparks.',r(92,35,18),r(5,14,18))
 single('Velvet Audience','Charm a listener and raise your Personality.',r(44,18,18,'touch'),r(79,10,18,'self','Personality'))
 single('Lantern Thief','Hide your movements and sharpen night vision.',r(40,40,20),r(43,1,20),r('core.muffle',1,20))
 single('No Witness','Vanish and silence footsteps.',r(39,1,10),r('core.muffle',1,10))
 single('Keeper of Hounds','Calm beasts and detect their neighbours.',r(50,8,12,'cone'),r(64,1,18))
 single('Treaty of Glass','Quiet humanoids and creatures in one sweep.',r(49,8,10,'cone'),r(50,8,10,'cone'))
 single('Panic at Dusk','Scatter nearby beasts and humanoids.',r(53,12,8,'burst'),r(54,12,8,'burst'))
 single('Closed Mouth','Silence and disrupt an enemy caster.',r(46,1,5,'beam'),r(48,20,8,'beam'))
 single('Black Mirror','Chance to absorb or reflect incoming spells.',r(67,18,12),r(68,18,12))
 single('Tithe of Souls','Mark a creature before a follow-up strike.',r(58,1,14,'beam'),r(23,5,0,'beam'))
 single('Blood Debt','Drain both life and stamina at close range.',r(86,7,0,'touch'),r(88,8,0,'touch'))
 single('Cut the Thread','Dispel the target’s magic and drain Magicka.',r(57,1,0,'beam'),r(24,12,0,'beam'))
 single('Oxide','Erode weapon and armour bonuses.',r(37,15,20,'beam'),r(38,15,20,'beam'))
 single('Borrowed Armour','Bind a cuirass and helm.',r(127,8,16),r(128,6,16))
 single('Moon Hunt','Track nearby prey in wolf aspect.',r('core.transform',1,24),r(64,1,24))
 add('Last Lantern','reactive','Recover Health and Fatigue on the next hit.',r(75,8),r(77,24))
 add('Shoreline','continuous','Channel a healing beam while shielding yourself.',r(75,8,0,'beam'),r('core.ward',2))
 add('Heartwood','sustained','Sustain a mild healing aura on yourself.',r(75,3),r(3,10))
 add('North Wind','charged','Release a fan of frost and fatigue damage.',r(16,8,0,'cone'),r(25,10,0,'cone'))
}
