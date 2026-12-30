// LV09: deliberately planar constellation atlas. Skills are earned only by use,
// books and training. Reaching a star and having a point are the only gates.
const LVTree=(()=>{
 const centers={
 Strength:['Long Blade','Blunt Weapon','Axe','Smithing','Construction','Mining'],
 Intelligence:['Science','Repair','Energy Weapons','Power Armor','Enchanting','Alchemy'],
 Willpower:['Destruction','Restoration','Mysticism','Alteration','Conjuration','Illusion'],
 Agility:['Short Blade','Sneak','Lockpick','Pickpocket','Light Armor','Hand-to-Hand'],
 Speed:['Archery','Throwing','Athletics','Acrobatics','Climbing','Guns'],
 Endurance:['Heavy Armor','Medium Armor','Block','Spear','First Aid','Survival','Agriculture'],
 Personality:['Music','Sylvan','Elder Tongue','Mercantile','Etiquette','Animal Handling'],
 Luck:['Spirit Speech','Deep Speech','Aetheric','Streetwise','Gambling','Perception']
 };
 const colors=['#c77d58','#65a8d0','#ba92dc','#8ab77a','#79c6bd','#c4a45b','#d58ca9','#d5cba5'];
 const sigils=['⚔','⚙','✧','◇','➶','⛨','♫','✦'];
 const AX=1.8,nodes=[],by=new Map(),links=[],neighbors=new Map(),roots={},districts=[],tau=Math.PI*2;
 const add=(id,label,pos,region,type,effects,desc,theme='')=>{if(by.has(id))throw Error('Duplicate star '+id);const n={id,label,x:pos[0]*AX,y:pos[1],region,type,effects,desc,theme};nodes.push(n);by.set(id,n);neighbors.set(id,[]);return id};
 function link(a,b){if(a===b||neighbors.get(a).includes(b))return;links.push([a,b]);neighbors.get(a).push(b);neighbors.get(b).push(a)}
 const polar=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r],theta=i=>-Math.PI/2+i*tau/8;
 const local=(i,r,t)=>{const a=theta(i);return [Math.cos(a)*r-Math.sin(a)*t,Math.sin(a)*r+Math.cos(a)*t]};
 const R=(label,key,value,desc)=>[label,[['rule',key,value]],desc];
 const D=(label,effects,desc)=>[label,effects.map(([k,v])=>['rule',k,v]),desc];
 const percent=(n)=>Math.round(n*100)+'%';
 const weapon=(k,names)=>[
  R(names[0],'weapon.damage/'+k,.10,'+10% '+k+' damage'),
  R(names[1],'weapon.speed/'+k,.12,'12% faster '+k+' attack recovery and draw'),
  R(names[2],'weapon.crit/'+k,.08,'+8 percentage points to '+k+' critical chance'),
  R(names[3],'weapon.cost/'+k,.18,'18% less '+k+' attack fatigue'),
  R(names[4],'weapon.pierce/'+k,.12,'+12 percentage points of '+k+' armor penetration'),
  D(names[5],[['weapon.damage/'+k,.15],['weapon.crit/'+k,.06]],'+15% '+k+' damage; +6 points critical chance'),
  R(names[6], 'weapon.trick/'+k,1, ({
   'Long Blade':'Critical blade strikes restore 1 Fatigue.','Short Blade':'Unnoticed opening strikes deal 75% extra damage.','Blunt Weapon':'Critical impacts interrupt enemy attacks.','Axe':'Critical axe blows inflict an additional 35% damage.','Spear':'Spear reach increases by 0.6 metres.','Archery':'Arrows fly 25% farther and spread 30% less.','Guns':'Powder weapons have 30% less spread.','Energy Weapons':'Energy bolts deal 25% bonus damage on a critical hit.','Throwing':'Thrown weapons fly 50% farther.','Hand-to-Hand':'Unarmed attacks recover 15% faster and deal 25% more damage.'
  })[k])
 ];
 const school=(k,names,notable)=>[
  R(names[0],'magic.cost/'+k,.10,'10% less Magicka for '+k+' spells'),
  R(names[1],'magic.power/'+k,.12,'12% greater '+k+' effect magnitude'),
  R(names[2],'magic.duration/'+k,.20,'20% longer timed '+k+' effects'),
  R(names[3],'magic.range/'+k,.15,'15% greater non-self '+k+' spell range'),
  R(names[4],'magic.chance/'+k,.08,'+8 percentage points to '+k+' casting success'),
  D(names[5],[['magic.cost/'+k,.18],['magic.power/'+k,.15]],'18% cheaper and 15% stronger '+k+' spells'),
  notable
 ];
 const armor=(k,names,notable)=>[
  R(names[0],'armor/'+k,.12,'12% more protection from worn '+k),
  R(names[1],'armor.full/'+k,.15,'15% more protection from '+k+' while wearing that type in four principal slots'),
  R(names[2],'armor.wear/'+k,.20,'20% less condition wear to '+k+' on incoming hits'),
  R(names[3],'armor.recover/'+k,.15,'15% faster Fatigue recovery with '+k+' torso armor'),
  R(names[4],'armor.resist/'+k,.12,'12% less hostile magical damage while wearing '+k+' torso armor'),
  D(names[5],[['armor/'+k,.18],['armor.full/'+k,.15]],'18% stronger '+k+' protection; an additional 15% with a matching suit'),
  notable
 ];
 const language=(k,names,notable)=>[
  R(names[0],'speech.chance/'+k,.08,'+8 points to peaceful approach chance with '+k),
  R(names[1],'speech.duration/'+k,.50,'Peace negotiated using '+k+' lasts 50% longer'),
  R(names[2],'speech.combat/'+k,.12,'Companions recruited through '+k+' deal 12% more damage'),
  R(names[3],'speech.guard/'+k,.15,'Companions recruited through '+k+' suffer 15% less damage'),
  R(names[4],'speech.cool/'+k,.25,'25% shorter negotiation cooldown with '+k),
  D(names[5],[['speech.chance/'+k,.12],['speech.duration/'+k,.50]],'+12 points to approach chance; negotiated peace lasts 50% longer'),
  notable
 ];
 const P={
 'Long Blade':weapon('Long Blade',['Sword Edge','Flowing Guard','Perfect Cut','Measured Stance','Split the Mail','Master of Steel','Renewing Blade']),
 'Short Blade':weapon('Short Blade',['Swift Edge','Knife Dance','Viper Point','Light Grip','Between Plates','Hidden Fang','First Blood']),
 'Blunt Weapon':weapon('Blunt Weapon',['Hammerfall','Balanced Haft','Bell Ringer','Economical Swing','Shatter Plate','Siege Hammer','Bell of Silence']),
 Axe:weapon('Axe',['Honed Crescent','Reaping Strike','Red Crescent','Chopping Rhythm','Riven Shield','Felling Blow','Blood Hew']),
 Spear:weapon('Spear',['Iron Point','Quick Thrust','Pinpoint','Braced Shaft','Mail Piercer','Pike Master','Long Arm']),
 Archery:weapon('Archery',['Bowstring','Swift Nock','True Flight','Easy Draw','Needle Arrow','Kestrel Eye','Far Shot']),
 Guns:weapon('Guns',['Powder Mastery','Rapid Cycle','Fortunate Shot','Steady Grip','Tempered Shot','Deadeye','Unwavering Aim']),
 'Energy Weapons':weapon('Energy Weapons',['Prismatic Focus','Quick Pulse','Bright Flash','Stable Field','Arc Penetration','Starfire','Critical Cascade']),
 Throwing:weapon('Throwing',['Weighted Blade','Quick Cast','Spinning Edge','Wrist Flick','Piercing Flight','Whirlwind','Long Arc']),
 'Hand-to-Hand':weapon('Hand-to-Hand',['Heavy Knuckles','Boxer Rhythm','Precision Fist','Open Palm','Pressure Point','Iron Hands','Unarmed Master']),
 'Light Armor':armor('Light Armor',['Supple Hide','Tailored Leathers','Flexible Seams','Dancing Feet','Warded Hide','Second Skin'],R('Featherstep','light.pace',.12,'12% faster movement in light torso armor')),
 'Medium Armor':armor('Medium Armor',['Riveted Links','Complete Harness','Resilient Rings','Balanced Stance','Insulated Mail','Linked Defense'],R('Marching Mail','run.cost',.18,'18% less Fatigue spent running')),
 'Heavy Armor':armor('Heavy Armor',['Reinforced Plate','Complete Plate','Hardened Rivets','Breathing Harness','Spellbreaker Plate','Iron Bastion'],R('Stoneblood','heavy.guard',.15,'15% less physical harm while wearing heavy torso armor')),
 'Power Armor':armor('Power Armor',['Aether Plating','Powered Suit','Self-bracing Frame','Regenerative Servo','Grounded Circuit','Living Engine'],R('Overcharged Servos','power.pace',.15,'15% faster movement in powered torso armor')),
 Alteration:school('Alteration',['Matter Sense','Harden Matter','Stable Shape','Long Reach','Woven Formula','Architect of Matter'],R('Anchored Flesh','magic.guard',.16,'16% less incoming magical harm')),
 Conjuration:school('Conjuration',['Spirit Toll','Potent Binding','Enduring Pact','Far Summons','True Names','Gate Keeper'],R('Court of Spirits','summon.hp',.35,'Summoned allies have 35% more maximum Health')),
 Destruction:school('Destruction',['Sparing Flame','Elemental Fury','Lingering Ember','Far Thunder','Arcane Aim','Storm Herald'],R('Elemental Dominion','elemental',.20,'20% more fire, frost and shock spell magnitude')),
 Illusion:school('Illusion',['Veiled Mind','Deep Suggestion','Lasting Dream','Far Whisper','Silver Thought','Dreamweaver'],R('Silent Sorcerer','quiet.cast',1,'Casting no longer breaks your invisibility')),
 Mysticism:school('Mysticism',['Mana Thread','Deep Current','Lasting Ward','Far Current','Soul Sense','Veil Walker'],R('Soul Wellspring','magickaFlat',8,'+8 maximum Magicka')),
 Restoration:school('Restoration',['Merciful Hand','Lifebloom','Lasting Grace','Far Blessing','Clear Prayer','Lifeweaver'],R('Blessed Recovery','rest',.25,'25% more recovery per hour of rest')),
 Enchanting:[
 R('Sparing Rune','charge',.10,'10% less enchanted item charge consumed'),R('Resonance','charge',.10,'10% less enchanted item charge consumed'),R('Soul Vessel Artisan','enchant.chance',.08,'+8 points to enchanting success'),R('Binding Circle','enchant.chance',.08,'+8 points to enchanting success'),R('Stored Lightning','magickaFlat',5,'+5 maximum Magicka'),D('Runesmith',[['charge',.20],['enchant.chance',.12]],'20% cheaper charges; +12 points enchanting success'),R('Eternal Ember','charge',.25,'25% less enchanted item charge consumed')],
 Alchemy:[R('Potent Infusion','brew.good',.12,'12% greater beneficial brew power'),R('Toxicologist','brew.bad',.15,'15% greater harmful extract power'),R('Healing Distillate','drink.heal',.20,'20% greater restorative potion healing'),R('Long Draught','drink.duration',.25,'25% longer drink effects'),R('Concentrated Venom','poison.hits',1,'One additional coated blade hit per dose'),D('Perfect Infusion',[['brew.good',.20],['brew.bad',.20]],'20% stronger beneficial and harmful brewing'),R('Serpent Blood','poison.guard',.40,'40% less poison damage')],
 Block:[R('Shield Wall','block',.15,'15% stronger blocking'),R('Defender Stance','block',.15,'15% stronger blocking'),R('Shield Runner','shield.pace',.12,'Move 12% faster with shield raised'),R('Sparing Guard','block.cost',.18,'18% less block fatigue cost'),R('Elemental Screen','shield.magic',.30,'30% less incoming magic while shield is raised'),D('Living Fortress',[['block',.20],['block.cost',.15]],'20% stronger blocking; 15% cheaper block fatigue'),R('Guardian Oath','companion.guard',.25,'Companions suffer 25% less damage while near your raised shield')],
 Athletics:[R('Long Stride','pace',.045,'+4.5% walking pace'),R('Sustained Run','run.cost',.15,'15% less Fatigue spent running'),R('Second Wind','recover',.15,'15% greater Fatigue recovery'),R('Distance Runner','run.cost',.15,'15% less Fatigue spent running'),R('Strong Lungs','breath',.50,'50% longer underwater breath'),D('Endless Road',[['pace',.06],['recover',.20]],'+6% pace and 20% more Fatigue recovery'),R('Wind Walker','run.cost',.25,'25% less Fatigue spent running')],
 Acrobatics:[R('Spring Heel','jump',.08,'8% higher jump'),R('Easy Landing','jump.cost',.15,'15% less Fatigue to jump'),R('Fleet Landing','pace',.04,'+4% movement pace'),R('Elastic Step','jump',.08,'8% higher jump'),R('Vaulting','jump.cost',.15,'15% less Fatigue to jump'),D('Cat Leap',[['jump',.12],['jump.cost',.20]],'12% higher jump; 20% less jump fatigue'),R('Effortless Vault','jump.cost',.30,'30% less Fatigue to jump')],
 Climbing:[R('Sure Grip','climb',.10,'10% faster ladder climbing'),R('Ropewalker','climb',.10,'10% faster ladder climbing'),R('Pack Harness','pack',10000,'+10 kg carrying capacity'),R('Mountain Breath','recover',.12,'12% faster Fatigue recovery'),R('Cliff Step','jump',.07,'7% higher jump'),D('Cliffwalker',[['climb',.20],['jump',.06]],'20% faster climbing; 6% higher jumping'),R('Summit Runner','climb',.30,'30% faster ladder climbing')],
 Sneak:[R('Muffled Steps','stealth',.06,'6 points less detection factor while sneaking'),R('Quiet Clothes','stealth',.06,'6 points less detection factor while sneaking'),R('Silent Runner','sneak.pace',.15,'15% faster sneaking movement'),R('Night Walker','night.stealth',.12,'12 additional points less detection at night while sneaking'),R('Ambush','sneak.damage',.20,'20% more weapon damage from an unnoticed melee opening'),D('Shadow Dancer',[['stealth',.10],['sneak.pace',.17]],'10 points less detection; 17% faster sneaking'),R('Pressure Ghost','plate',1,'Player body mass does not trigger ordinary contact plates; weighted plates still work')],
 Lockpick:[R('Tumblers','lock',.06,'+6 points lockpicking success'),R('Quiet Hands','lock',.06,'+6 points lockpicking success'),R('Quick Retry','lock.cool',.25,'25% shorter chest lock retry delay'),R('Golden Latch','cache.rare',.04,'+4 points of advanced loot chance in ordinary Underworld caches'),R('Fine Picks','lock',.10,'+10 points lockpicking success'),D('Locksmith',[['lock',.16],['lock.cool',.25]],'+16 points lock success; 25% shorter retries'),R('Skeleton Keycraft','lock.kit',1,'Pick ordinary Underworld chest locks without a lockpick kit')],
 Pickpocket:[R('Light Fingers','pocket',.06,'+6 points pickpocket success'),R('Cut Purse','pocket.gold',2,'+2 gold per successful pickpocket'),R('Quick Fingers','pocket.cool',.20,'20% shorter pickpocket retry delay'),R('Night Thief','pocket.night',.12,'+12 points pickpocket success at night'),R('Extra Pockets','pack',12000,'+12 kg carrying capacity'),D('Master Cutpurse',[['pocket',.12],['pocket.gold',3]],'+12 points pickpocket success and +3 gold'),R('Ghost Palm','pocket.cool',.40,'40% shorter pickpocket retry delay')],
 Perception:[R('Keen Eye','discover',5,'Discover sites 5 metres farther away'),R('Trail Signs','discover',5,'Discover sites 5 metres farther away'),R('Watchfulness','night.light',1,'+1 personal night-light strength'),R('Sharp Sight','discover',8,'Discover sites 8 metres farther away'),R('Treasure Sense','cache.rare',.05,'+5 points advanced loot chance in ordinary Underworld caches'),D('Surveyor',[['discover',14],['night.light',1]],'14 metres more discovery range; +1 night-light strength'),R('Eyes of the Night','night.light',3,'+3 personal night-light strength in darkness')],
 'First Aid':[R('Clean Bandages','drink.heal',.12,'12% greater restorative potion healing'),R('Field Dressing','rest',.10,'10% more recovery per hour of rest'),R('Vital Signs','healthFlat',4,'+4 maximum Health'),R('Antidote Lore','poison.guard',.15,'15% less poison damage'),R('Recovery Ward','drink.heal',.15,'15% greater healing from restorative potions'),D('Field Surgeon',[['healthFlat',7],['rest',.20]],'+7 Health; 20% more rest recovery'),R('Unbroken Pulse','healthFlat',12,'+12 maximum Health')],
 Survival:[R('Wilderness Lore','rest',.10,'10% more rest recovery'),R('Forager','gather',1,'One extra portion from harvested wild plant sources'),R('Deep Breath','breath',.50,'50% longer underwater breath'),R('Trail Pack','pack',12000,'+12 kg carrying capacity'),R('Bitter Root','poison.guard',.15,'15% less poison damage'),D('Wilderness Cook',[['drink.heal',.15],['recover',.15]],'15% stronger restorative potions; 15% faster Fatigue recovery'),R('Light Traveller','light.pace',.15,'15% faster movement in light torso armor')],
 Mining:[R('Stone Sense','mine',.12,'12% faster mining'),D('Digger Grip',[['mine',.12],['mine.mass',.2]],'12% faster mining; 20% less remaining block mass'),D('Ore Cart',[['pack',12000],['mine.mass',.15]],'+12 kg carrying capacity; 15% less remaining block mass'),R('Deep Lantern','night.light',1,'+1 night-light strength'),D('Efficient Extraction',[['mine',.18],['mine.machine',.25]],'18% faster mining; 25% faster mineral machines'),D('Deep Delver',[['mine',.20],['mine.mass',.20]],'20% faster mining; 20% less remaining block mass'),D('Stone Whisper',[['mine',.30],['mine.mass',.35]],'30% faster mining; 35% less remaining block mass')],
 Smithing:[R('Hammer Rhythm','forge',.12,'12% faster forge, smelter and anvil processing'),R('Annealing','forge',.12,'12% faster forge, smelter and anvil processing'),R('Economical Overhaul','repair',.12,'12% cheaper gear repairs'),R('Tool Master','wear',.12,'12% less item condition wear'),R('Crucible Heat','forge',.20,'20% faster forge, smelter and anvil processing'),D('Metalworker',[['forge',.25],['repair',.15]],'25% faster smithing machines; 15% cheaper gear repairs'),R('Eversteel','wear',.25,'25% less item condition wear')],
 Construction:[R('Builder Rhythm','build',.12,'12% faster construction machinery'),R('Square and Level','build',.12,'12% faster construction machinery'),R('Material Carrier','pack',10000,'+10 kg carrying capacity'),R('Reliable Fittings','wear',.10,'10% less item condition wear'),R('Assembly Line','build',.20,'20% faster construction machinery'),D('Master Architect',[['build',.25],['pack',15000]],'25% faster construction machines; +15 kg carrying capacity'),R('Guild Engineer','build',.30,'30% faster construction machinery')],
 Science:[R('Analytical Mind','science',.12,'12% faster other processing machinery'),R('Aether Optics','weapon.damage/Energy Weapons',.10,'10% more Energy Weapons damage'),R('Machine Logic','science',.15,'15% faster other processing machinery'),R('Power Circuit','charge',.10,'10% less enchanted item charge consumed'),R('Ancient Controls','speech.chance/Aetheric',.12,'+12 points peaceful approach with Aetheric'),D('Mechanical Familiar',[['science',.25],['party',1]],'25% faster other processing; one additional companion slot'),R('Resonance Field','magic.guard',.18,'18% less incoming magical harm')],
 Repair:[R('Patchwork','repair',.10,'10% cheaper gear repairs'),R('Fine Tolerances','wear',.10,'10% less item condition wear'),R('Spare Parts','repair',.10,'10% cheaper gear repairs'),R('Service Manual','wear',.15,'15% less item condition wear'),R('Journeyman Mechanic','repair',.15,'15% cheaper gear repairs'),D('Jury Mechanic',[['repair',.20],['wear',.20]],'20% cheaper repairs and less condition wear'),R('Field Maintenance','wear',.30,'30% less item condition wear')],
 Agriculture:[R('Seed Keeper','seed',1,'+1 starter from each ordinary cultivated harvest'),R('Market Garden','crop',1,'+1 produce from each ordinary cultivated harvest'),R('Green Fingers','gather',1,'+1 portion from wild botanical gatherings'),R('Preserved Seed','seed',1,'+1 starter from each ordinary cultivated harvest'),R('Bountiful Bed','crop',1,'+1 produce from ordinary cultivated harvests'),D('Green Thumb',[['crop',2],['seed',1]],'+2 produce and +1 starter from ordinary cultivated harvests'),R('Harvest Festival','crop',2,'+2 produce from ordinary cultivated harvests')],
 'Animal Handling':[R('Stablehand','herd',.12,'Add 12% of a product cycle when feeding livestock'),R('Shepherd','herd',.12,'Add 12% of a product cycle when feeding livestock'),R('Gentle Voice','parley',.05,'+5 points to peaceful approach for all creature languages'),R('Pack Mule','pack',12000,'+12 kg carrying capacity'),R('Flock Guardian','companion.guard',.15,'Companions with your raised shield nearby suffer 15% less damage'),D('Herd Keeper',[['herd',.20],['party',1]],'Add 20% of a product cycle on feeding; +1 companion slot'),R('Beast Speaker','parley',.12,'+12 points to all creature peaceful approach chances')],
 Mercantile:[R('Haggler','trade',.03,'3% better conventional item prices'),R('Close Deal','trade',.03,'3% better conventional item prices'),R('Trader Pack','pack',12000,'+12 kg carrying capacity'),R('Trade Route','trade',.04,'4% better conventional item prices'),R('Bargain Hunter','repair',.12,'12% cheaper gear repairs'),D('Master Trader',[['trade',.07],['pack',15000]],'7% better conventional item prices and +15 kg capacity'),R('Caravan Prince','trade',.10,'10% better conventional item prices')],
 Streetwise:[R('Local Contacts','social',.05,'+5 points to persuasion chance'),R('Fence Talk','trade',.03,'3% better conventional item prices'),R('Nimble Escape','sneak.pace',.10,'10% faster sneaking movement'),R('Underworld Routes','discover',8,'Discover sites 8 metres farther away'),R('Hard Bargain','social',.08,'+8 points to persuasion chance'),D('Shadow Broker',[['social',.12],['pocket',.08]],'+12 points persuasion and +8 points pickpocket chance'),R('Silver Shadow','lock.cool',.35,'35% shorter chest lock retry delay')],
 Etiquette:[R('Polite Address','social',.06,'+6 points to persuasion chance'),R('Courtly Grace','social',.06,'+6 points to persuasion chance'),R('Diplomatic Hand','parley',.05,'+5 points to creature peaceful approach chance'),R('Measured Words','social',.08,'+8 points to persuasion chance'),R('Generous Host','trade',.03,'3% better conventional item prices'),D('Silver Tongue',[['social',.15],['parley',.08]],'+15 points persuasion; +8 points creature approach'),R('Emissary','party',1,'One additional companion slot')],
 Gambling:[D('Lucky Cast',[['dice',.03],['ga.reroll',1]],'+3 points dice chance; reroll a dice throw once per game'),D('Marked Cards',[['dice',.03],['ga.peek',1]],'+3 points dice win chance; reveal a rival card'),D('Hidden Fortune',[['cache.rare',.04],['ga.edge',.04]],'+4 points advanced loot and game edge'),D('Loaded Fortune',[['dice',.05],['ga.edge',.05]],'+5 points dice chance and game edge'),D('Pinball Wizard',[['crit',.04],['ga.slow',1]],'+4 points weapon critical chance; slow arcade time'),D('High Roller',[['dice',.08],['crit',.05],['ga.tourney',1]],'+8 dice chance, +5 weapon crit; unlock professional tournaments'),D('Fortune Smiles',[['crit.mult',.25],['ga.edge',.08],['ga.fate',1]],'Critical damage +25%; once per day recover a lost game stake')],
 Music:language('Music',['Gentle Tune','Lullaby','Marching Song','Shield Song','Familiar Melody','Voice of the Wild'],R('Tavern Maestro','music.gold',3,'+3 gold per successful tavern performance')),
 Sylvan:language('Sylvan',['Leaf Whisper','Grove Treaty','Thorn Chorus','Bark Ward','Forest Etiquette','Friend of the Grove'],R('Wild Accord','party',1,'One additional companion slot')),
 'Elder Tongue':language('Elder Tongue',['Old Greeting','Ancestral Truce','Ancient Valor','Oathbound','Ancient Courtesy','Keeper of Oaths'],R('Oathkeeper','party',1,'One additional companion slot')),
 'Spirit Speech':language('Spirit Speech',['Veil Greeting','Ghost Truce','Grave Chant','Spirit Ward','Patient Séance','Beyond the Veil'],R('Grave Lantern','night.light',2,'+2 personal night-light strength')),
 Aetheric:language('Aetheric',['Ancient Protocol','Joint Circuit','Machine Valor','Insulated Ally','Handshake','Awakened Protocol'],R('Machine Accord','party',1,'One additional companion slot')),
 'Deep Speech':language('Deep Speech',['Echo Greeting','Deep Truce','Abyssal Courage','Dark Chitin','Listening Below','Whispers Below'],R('Dweller Below','night.light',2,'+2 personal night-light strength'))
 };
 // Specialist techniques: individually authored mechanics, not training multipliers.
 P.Destruction[1]=R('Ember Adept','element/fire',.25,'25% greater fire spell magnitude');
 P.Destruction[2]=R('Glacier Adept','element/frost',.25,'25% greater frost spell magnitude');
 P.Destruction[3]=R('Storm Adept','element/shock',.25,'25% greater shock spell magnitude');
 P.Destruction[4]=R('Thunderclap','spell.stagger',.25,'25% chance to interrupt creatures hit by fire, frost or shock spells');
 P.Restoration[2]=R('Renewing Breath','respite',.08,'Restore 0.08 of 12 Fatigue reserve per point of successful self-healing spell');
 P.Illusion[3]=R('Mind Beyond Form','mind.all',1,'Creature and humanoid control spells can affect either type of mind');
 P.Block[1]=R('Arrow Screen','shield.arrow',1,'Successful shield blocks prevent all incoming physical projectile damage');
 P.Alchemy[2]=R('Field Experimenter','sample',1,'Analyze a carried reagent to consume a portion and permanently reveal its first three effects');
 P['Heavy Armor'][6]=D('Reflecting Bastion',[['heavy.guard',.12],['heavy.reflect',.10]],'12% less physical harm with heavy torso armor; 10% chance to reflect melee damage in a complete heavy suit');
 const keystones=[
 D('Titan’s Burden',[['damage',.16],['pace',-.08]],'16% more weapon damage; 8% slower movement'),
 D('Glass Soul',[['magicka',.25],['health',-.12]],'25% more maximum Magicka; 12% less maximum Health'),
 D('Still Mind',[['cast',.12],['damage',-.08]],'+12 points spell success; 8% less weapon damage'),
 D('Phantom Step',[['stealth',.18],['health',-.08]],'18 points less sneaking detection; 8% less maximum Health'),
 D('Windrunner',[['pace',.13],['armor',-.08]],'13% faster movement; 8% less armor protection'),
 D('Stone Oath',[['armor',.18],['pace',-.08]],'18% more armor protection; 8% slower movement'),
 D('Companion’s Covenant',[['parley',.14],['damage',-.08],['party',1]],'+14 points creature approach and one more companion; 8% less weapon damage'),
 D('Fortune’s Debt',[['crit',.12],['armor',-.06]],'+12 points weapon critical chance; 6% less armor protection')
 ];
 const attrRoad=(id,i,pos,attr=LV.attrs[i])=>add(id,attr+' passage',pos,i,'travel',[['attribute',attr,2]],'+2 '+attr);
 const perk=(id,i,pos,def,type,theme='')=>add(id,def[0],pos,i,type,def[1],def[2],theme);
 // Radial avenues, three concentric roads and paired local lozenges.
 // Every sector uses its own nonoverlapping angular wedge. No random geometry.
 const rings=[340,820,1600], junctions=new Map();
 LV.attrs.forEach((attr,i)=>{
  const root=add('root-'+attr,attr+' origin',local(i,340,0),i,'origin',[['attribute',attr,2]],'+2 '+attr); roots[attr]=root;
  junctions.set(i+':340',root);
  const rs=[430,535,665,740,820,905,1000,1105,1225,1320,1440,1515,1600,1695,1780];
  let prev=root;rs.forEach((r,j)=>{const id=attrRoad('avenue-'+i+'-'+r,i,local(i,r,0));link(prev,id);prev=id;junctions.set(i+':'+r,id)});
  const k=perk('keystone-'+i,i,local(i,1880,0),keystones[i],'keystone');link(prev,k);
  centers[attr].forEach((theme,j)=>{
   const tier=Math.floor(j/2),side=j%2?1:-1,r=[535,1000,1320,1780][tier],t=[112,198,251,230][tier],size=[47,74,80,77][tier],base='p-'+LV.skills.indexOf(theme),cfg=P[theme],junction=junctions.get(i+':'+r);
   const point=(u,v)=>local(i,r+u*size,side*(t+v*size));
   // Split loop: choice of two routes, then one capstone and an offshoot.
   const coords=j%3===0?[[0,-1],[-.87,-.5],[-.87,.5],[.87,-.5],[.87,.5],[0,1],[0,1.8]]:j%3===1?[[0,-1],[-.95,-.56],[-.56,.63],[.95,-.56],[.56,.63],[0,1],[.9,1.46]]:[[0,-1],[-.84,-.6],[-1,.45],[.84,-.6],[1,.45],[0,.95],[-.65,1.65]];
   const entry=perk(base+'-0',i,point(...coords[0]),cfg[0],'minor',theme);link(junction,entry);
   for(let q=1;q<7;q++)perk(base+'-'+q,i,point(...coords[q]),cfg[q],q===5?'notable':q===6?'mastery':'minor',theme);
   for(const [a,b] of [[0,1],[1,2],[2,5],[0,3],[3,4],[4,5],[5,6]])link(base+'-'+a,base+'-'+b);
   districts.push({i,theme,center:point(0,0).map((x,k)=>k?x:x*AX),nodes:cfg.map((_,q)=>base+'-'+q)});
  });
 });
 for(let ri=0;ri<rings.length;ri++){const r=rings[ri];for(let i=0;i<8;i++){const j=(i+1)%8,steps=[3,6,8][ri],start=theta(i);let prev=junctions.get(i+':'+r);
  for(let t=1;t<steps;t++){const attr=t<steps/2?LV.attrs[i]:LV.attrs[j],id=attrRoad('ring-'+ri+'-'+i+'-'+t,i,polar(r,start+t*tau/(8*steps)),attr);link(prev,id);prev=id}
  link(prev,junctions.get(j+':'+r));
 }}
 // Short off-road branches between the class districts: hybrid builds.
 const hybrids=[
  [
   ['Iron Brawler',R('Iron Gauntlet','fists',1,'Unarmed damage gains half the worn hand armor rating'),R('Sundering Bash','bash',.75,'75% stronger shield bash'),R('Warrior’s Charge','charge.attack',.30,'30% extra melee damage while sprinting')],
   ['Blade Dance',R('Whirling Steel','sweep',.30,'Two-handed melee hits also deal 30% damage to up to two nearby enemies in the forward arc'),R('Blood Rush','kill.fatigue',.8,'Restore 0.8 of 12 Fatigue reserve on defeating a creature'),R('Last Stand','rage',.25,'25% more weapon damage below 25% Health')],
   ['Aether Salvager',R('Scavenged Charges','cache.ammo',3,'Ordinary Underworld chests contain three additional Aether cells or powder charges'),R('Construct Bane','construct',.20,'20% additional weapon damage against constructs'),R('Tireless Engine','charge',.15,'15% less enchantment charge consumed')],
   ['Arcane Virtuoso',R('Linked Weave','dual',.20,'20% stronger linked two-hand spellcasting'),R('Mage’s Mantle','robe.ward',.20,'20% less hostile magical damage when no torso armor is worn'),R('Soul Absorber','absorb',.18,'18% chance to absorb incoming hostile nonphysical magic into Magicka')],
   ['Night Runner',R('Quiet Shot','sneak.range',.25,'25% additional projectile damage against unsuspecting creatures while sneaking'),R('Night Sight','night.light',2,'+2 night-light strength'),R('Vanishing Step','evade',.12,'+12 points chance to dodge melee attacks when wearing a complete light armor suit')],
   ['Wilderness Hunter',R('Beast Hunter','hunt',.25,'25% more weapon damage against natural animals and insects'),R('Ranger’s Pack','pack',16000,'+16 kg carrying capacity'),R('Scrounger','cache.ammo',4,'Four additional advanced ammunition rounds in ordinary Underworld chests')],
   ['Stalwart Heart',R('Life Giver','healthFlat',10,'+10 maximum Health'),R('Rapid Recovery','recover',.25,'25% faster Fatigue recovery'),R('Sunwarmed','solar',.12,'Recover 0.12 Health per second in direct sunlight while out of combat')],
   ['Lucky Wanderer',R('Swift Rest','rest',.25,'25% more restorative rest per hour'),R('Fortune Finder','cache.rare',.07,'+7 points chance of advanced treasure in ordinary Underworld caches'),R('Lucky Escape','crit.mult',.30,'Critical weapon damage increased by 30%')]
  ],[
   ['Ironblood',R('Crushing Crit','crit.mult',.20,'Critical weapon damage increased by 20%'),R('Hardy Traveller','pack',18000,'+18 kg carrying capacity'),R('Resilient Forge','wear',.20,'20% less condition wear')],
   ['Artisan’s Republic',R('Mechanical Efficiency','science',.20,'20% faster other processing machinery'),R('Field Mechanic','repair',.15,'15% cheaper gear repair'),R('Collector of Relics','cache.rare',.08,'+8 points chance of advanced gear in ordinary Underworld chests')],
   ['Archmage’s Court',R('Herald of Spirits','summon.hp',.20,'20% more summoned ally Health'),R('Twinned Summons','summon.slots',1,'Maintain a third summoned familiar instead of two'),R('Mercy’s Refuge','avoidDeath',1,'Once per world day, surviving below 10% Health restores 35% of maximum Health')],
   ['Master of Shadows',R('Hidden Palm','pocket',.10,'+10 points pickpocket chance'),R('Silent Crossing','plate',1,'Ignore ordinary contact plates; not weighted plates'),R('Shadow Ambush','sneak.damage',.35,'35% more damage from unnoticed melee openings')],
   ['Eagle’s Eye',R('Kestrel’s Wing','weapon.speed/Archery',.15,'15% faster bow draw and recovery'),R('Staggering Shot','arrow.stagger',.30,'30% chance to interrupt a struck creature with a bow'),R('Far Sight','discover',16,'Discover nearby sites 16 metres farther away')],
   ['Heart of the Wild',R('Hardy Physique','healthFlat',10,'+10 maximum Health'),R('Gourmand','food.fatigue',.40,'40% more Fatigue recovered from food'),R('Shield of Flesh','low.guard',.25,'25% less physical harm below 25% Health')],
   ['Court of Companions',R('Ferocious Loyalty','loyal',.35,'Companions take 35% less damage while you are below half Health'),R('Wide Fellowship','party',1,'One additional companion slot'),R('Guardian’s Voice','parley',.12,'+12 points peaceful creature approach chance')],
   ['Fortunate Stars',R('Nimble Fate','crit',.07,'+7 points weapon critical chance'),R('Reaper’s Breath','kill.fatigue',1.2,'Restore 1.2 of 12 Fatigue reserve on defeating a creature'),R('Fortune Unbound','dice',.10,'+10 points dice win chance')]
  ]
 ];
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
  const ri=j+1,r=rings[ri],steps=[3,6,8][ri],t=Math.floor(steps/2),a=theta(i)+t*tau/(8*steps),dir=j?1:-1,[name,...cfg]=hybrids[j][i],ids=[];
  let prev='ring-'+ri+'-'+i+'-'+t;for(let q=0;q<cfg.length;q++){const id=perk('hybrid-'+j+'-'+i+'-'+q,i,polar(r+dir*(j?80+q*72:55+q*63),a),cfg[q],q===2?'mastery':'notable',name);link(prev,id);prev=id;ids.push(id)}
  districts.push({i,theme:name,center:polar(r+dir*(j?152:118),a+(j?.035:-.035)).map((x,k)=>k?x:x*AX),nodes:ids,hybrid:true})
 }
 // Bypass an avenue by travelling through side pockets; every route is
 // geometrically contained within the wedge and joins existing perk loops.
 for(let i=0;i<8;i++)for(let side=0;side<2;side++){
  const a='p-'+LV.skills.indexOf(centers[LV.attrs[i]][2+side])+'-4',b='p-'+LV.skills.indexOf(centers[LV.attrs[i]][4+side])+'-2',A=by.get(a),B=by.get(b);
  const mid=attrRoad('bypass-'+i+'-'+side,i,[(A.x+B.x)/(2*AX),(A.y+B.y)/2]);link(a,mid);link(mid,b);
 }
 const own=w=>new Set([roots[w.advancement.start],...w.advancement.allocated]);
 const cache=new WeakMap(),empty=()=>({attribute:{},skill:{},rule:{},special:{}});
 function stats(w){const v=w?.advancement;if(!v)return empty();const old=cache.get(v);if(old&&old.ids===v.allocated)return old.data;const data=empty();for(const id of v.allocated)for(const [type,key,value] of by.get(id)?.effects??[])data[type][key]=(data[type][key]??0)+value;cache.set(v,{ids:v.allocated,data});return data}
 const attribute=(w,k)=>Math.min(100,(w?.attributes?.[k]??40)+(stats(w).attribute[k]??0));
 const effective=(w,k)=>Math.min(100,w?.skills?.[LV.canon(k)]??0);
 const rule=(w,k)=>stats(w).rule[k]??0,special=()=>0;
 const limit=(w,k,max=.8)=>Math.min(max,Math.max(0,rule(w,k)));
 const has=(w,k)=>rule(w,k)>0;
 const check=(w,id)=>by.has(id)&&!own(w).has(id)&&w.advancement.points>0&&neighbors.get(id).some(p=>own(w).has(p));
 function connected(w,ids){const seen=new Set([roots[w.advancement.start]]),ok=new Set(ids);ok.add(roots[w.advancement.start]);const q=[...seen];for(let i=0;i<q.length;i++)for(const n of neighbors.get(q[i])??[])if(ok.has(n)&&!seen.has(n)){seen.add(n);q.push(n)}return seen.size===ok.size}
 function valid(w){const v=w.advancement;if(v.treeVersion!==2||v.treeRefund!==undefined&&(!Number.isSafeInteger(v.treeRefund)||v.treeRefund<0||v.treeRefund>880)||v.savingGraceDay!==undefined&&(!Number.isSafeInteger(v.savingGraceDay)||v.savingGraceDay<0)||['spRemainder','hpRemainder'].some(k=>v[k]!==undefined&&(!Number.isFinite(v[k])||Math.abs(v[k])>.500001))||v.allocated.some(id=>!by.has(id)||id===roots[v.start])||v.earned!==v.points+v.allocated.length||!connected(w,v.allocated))throw Error('Invalid constellation allocation');return true}
 function snapshot(w){return {int:attribute(w,'Intelligence'),str:attribute(w,'Strength'),mp:rule(w,'magicka')+RH.value('magicka',w),hp:rule(w,'health'),flatHP:rule(w,'healthFlat'),flatMP:rule(w,'magickaFlat'),pack:rule(w,'pack')+Math.round(attribute(w,'Strength')*5000*(RH.value('carry',w)-1))}}
 function resourceSync(w,old){const now=snapshot(w),sp=w.maxSP,hp=w.maxHP;
  const v=w.advancement,trueSP=((sp+(v.spRemainder??0))/(1+old.mp)+(now.int-old.int)+(now.flatMP-old.flatMP))*(1+now.mp),trueHP=((hp+(v.hpRemainder??0))/(1+old.hp)+(now.flatHP-old.flatHP))*(1+now.hp);
  w.maxSP=Math.max(1,Math.round(trueSP));w.maxHP=Math.max(1,Math.round(trueHP));v.spRemainder=Math.max(-.5,Math.min(.5,trueSP-w.maxSP));v.hpRemainder=Math.max(-.5,Math.min(.5,trueHP-w.maxHP));
  w.sp=Math.min(w.maxSP,w.sp+Math.max(0,w.maxSP-sp));w.hp=Math.min(w.maxHP,w.hp+Math.max(0,w.maxHP-hp));
  const bag=w.inventoryState?.inventories?.bag;if(bag){const delta=(now.str-old.str)*5000+now.pack-old.pack;let carried=0;try{carried=MI.weight(CAT,w.inventoryState,'bag')}catch{}bag.capacity=Math.max(carried,now.str*5000+now.pack,bag.capacity+delta)}
 }
 function migrate(w){const v=w.advancement;if(v.treeVersion===2)return;if(v.treeVersion!==undefined)throw Error('Unknown constellation version');if(!Array.isArray(v.allocated)||v.allocated.length>880||v.earned!==v.points+v.allocated.length||new Set(v.allocated).size!==v.allocated.length)throw Error('Invalid legacy constellation');
  const old={int:w.attributes.Intelligence,str:w.attributes.Strength,mp:0,hp:0,flatHP:0,flatMP:0,pack:0};
  for(const id of v.allocated){let a; if(id.startsWith('root-'))a=id.slice(5);else if(/^road-[0-7]-[1-7]$/.test(id))a=LV.attrs[+id.split('-')[1]];else if(/^bridge-[0-7]-[0-2]$/.test(id)){const [,i,t]=id.split('-');a=LV.attrs[(+i+(+t===2?1:0))%8]}else if(/^skill-\d+-t[0-3]$/.test(id)){const k=LV.skills[+id.split('-')[1]];a=Object.keys(centers).find(x=>centers[x].includes(k))}else if(id==='keystone-1'){old.mp=.25;old.hp=-.12}else if(id==='keystone-3')old.hp=(old.hp||0)-.08;
   if(a==='Intelligence')old.int+=2;if(a==='Strength')old.str+=2}
  old.int=Math.min(100,old.int);old.str=Math.min(100,old.str);
  const n=v.allocated.length;v.allocated=[];v.points=v.earned;v.treeVersion=2;if(n){v.treeRefund=n;resourceSync(w,old)}
 }
 function allocate(w,id){if(!check(w,id))return false;const old=snapshot(w),v=w.advancement;v.allocated=[...v.allocated,id];v.points--;resourceSync(w,old);return true}
 function canRefund(w,id){return w.advancement.allocated.includes(id)&&connected(w,w.advancement.allocated.filter(x=>x!==id))}
 function refund(w,id){if(!canRefund(w,id))return false;const old=snapshot(w),v=w.advancement;v.allocated=v.allocated.filter(x=>x!==id);v.points++;resourceSync(w,old);return true}
 function path(w,id){if(!by.has(id))return [];const start=[...own(w)],prev=new Map(start.map(x=>[x,null]));for(let i=0;i<start.length;i++){if(start[i]===id){const route=[];for(let n=id;prev.get(n)!==null;n=prev.get(n))route.unshift(n);return route}for(const n of neighbors.get(start[i])??[])if(!prev.has(n)){prev.set(n,start[i]);start.push(n)}}return []}
 // UI is kept separate from graph generation.
 let zoom=.42,pan=[0,0],chosen=null,query='',drag=null,view=null,hover=null,resize=null;
 const find=n=>(n.label+' '+n.theme+' '+n.desc+' '+LV.attrs[n.region]).toLowerCase().includes(query);
 function fit(){if(!view)return;const r=view.getBoundingClientRect();zoom=Math.min(r.width/(4000*AX),r.height/4000);pan=[0,0];draw()}
 function focus(id,z=.65){const n=by.get(id);if(!n)return;chosen=id;zoom=z;pan=[-n.x*z,-n.y*z];refresh()}
 const extent=()=>view.getBoundingClientRect();
 function zoomAt(f,x,y){const old=zoom,r=extent(),nx=x-r.width/2,ny=y-r.height/2;zoom=Math.max(.075,Math.min(2.4,old*f));pan=[nx-(nx-pan[0])*zoom/old,ny-(ny-pan[1])*zoom/old];draw()}
 function hit(e){const r=extent(),x=(e.clientX-r.left-r.width/2-pan[0])/zoom,y=(e.clientY-r.top-r.height/2-pan[1])/zoom;let best=null,d=Math.max(10,7/zoom);for(const n of nodes){const v=Math.hypot(n.x-x,n.y-y);if(v<d){best=n;d=v}}return best}
 function open(){if(resize)resize.disconnect();query='';hover=null;windowUI('constellations','Imperial Constellations',()=>'<div class="lvTree"><div class="lvTool"><input id="lvSearch" type="search" placeholder="Search perks and effects…" aria-label="Search constellations"><select id="lvRegion" aria-label="Jump to region"><option value="">Regions</option>'+LV.attrs.map(k=>'<option>'+k+'</option>').join('')+'</select><button id="lvFit">Whole sky</button><button id="lvHome">My origin</button><button id="lvZoomIn" aria-label="Zoom in">+</button><button id="lvZoomOut" aria-label="Zoom out">−</button><span id="lvPoints"></span></div><div class="lvAtlas"><div class="lvMapWrap"><canvas id="lvCanvas" tabindex="0" aria-label="Connected passive map. Use arrow keys to pan, plus/minus to zoom."></canvas><div id="lvHover" hidden></div></div><aside id="lvDetail"></aside></div><div class="lvBottom"><span><b class="lvLegend">◆</b> Origin &nbsp; <b>○</b> Attribute path &nbsp; <b>◉</b> Perk &nbsp; <b>✦</b> Notable &nbsp; Gold = allocated</span><span>Drag · scroll to zoom · click a star</span>'+exitButton()+'</div></div>');
  view=$('lvCanvas');view.addEventListener('pointerdown',e=>{view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,p:[...pan],m:false};$('lvHover').hidden=true});
  view.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)drag.m=true;if(drag.m){pan=[drag.p[0]+dx,drag.p[1]+dy];draw()}return}const n=hit(e),tip=$('lvHover');if(n){const r=extent();tip.textContent=n.label+' · '+n.desc;tip.style.left=Math.min(r.width-230,Math.max(4,e.clientX-r.left+13))+'px';tip.style.top=Math.min(r.height-65,Math.max(4,e.clientY-r.top+15))+'px';tip.hidden=false}else tip.hidden=true;if(hover!==n?.id){hover=n?.id;draw()}});
  view.addEventListener('pointerleave',()=>{hover=null;if($('lvHover'))$('lvHover').hidden=true;draw()});
  view.addEventListener('pointerup',e=>{if(drag&&!drag.m){const n=hit(e);if(n){chosen=n.id;refresh()}}drag=null});view.addEventListener('pointercancel',()=>drag=null);
  view.addEventListener('wheel',e=>{e.preventDefault();const r=extent();zoomAt(Math.exp(-e.deltaY*.0014),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  view.addEventListener('keydown',e=>{const r=extent();if(['+','=','-','_'].includes(e.key)){e.preventDefault();zoomAt(e.key==='-'||e.key==='_'?.8:1.25,r.width/2,r.height/2)}else if(e.key.startsWith('Arrow')){e.preventDefault();pan[0]+=e.key==='ArrowLeft'?70:e.key==='ArrowRight'?-70:0;pan[1]+=e.key==='ArrowUp'?70:e.key==='ArrowDown'?-70:0;draw()}});
  $('lvSearch').oninput=e=>{query=e.target.value.trim().toLowerCase();const found=query&&(nodes.find(n=>n.type!=='travel'&&n.type!=='origin'&&find(n))||nodes.find(find));if(found)focus(found.id,.65);else refresh()};
  $('lvRegion').onchange=e=>{if(e.target.value)focus(roots[e.target.value],.48)};
  $('lvFit').onclick=fit;$('lvHome').onclick=()=>focus(roots[s.advancement.start],.48);
  $('lvZoomIn').onclick=()=>{const r=extent();zoomAt(1.25,r.width/2,r.height/2)};$('lvZoomOut').onclick=()=>{const r=extent();zoomAt(.8,r.width/2,r.height/2)};
  if(typeof ResizeObserver!=='undefined'){resize=new ResizeObserver(()=>draw());resize.observe(view)}
  focus(roots[s.advancement.start],.48)
 }
 function refresh(){if(!$('lvDetail'))return; const n=by.get(chosen),v=s.advancement,o=own(s),route=path(s,chosen),home=n.id===roots[v.start],results=query?nodes.filter(find).filter(x=>x.type!=='travel'&&x.type!=='origin'):[];$('lvPoints').textContent=v.points+' available · '+v.allocated.length+' allocated';
  $('lvDetail').innerHTML='<span class="lvRegionTag" style="color:'+colors[n.region]+'">'+LV.attrs[n.region]+' / '+(n.theme||n.type)+'</span><div class="lvGlyph" style="color:'+colors[n.region]+'">'+(n.type==='travel'?'○':n.type==='origin'?sigils[n.region]:n.type==='keystone'?'✷':n.type==='mastery'?'✧':n.type==='notable'?'✦':'◉')+'</div><h3>'+esc(n.label)+'</h3><p>'+esc(home?'Your free class origin.':n.desc)+'</p><div class="lvAction">'+(!o.has(n.id)?'<button id="lvBuy" '+(check(s,n.id)?'':'disabled')+'>Allocate · 1 point</button><p class="lvHint">'+(route.length===1?'Adjacent to your path':route.length+' points along shortest path')+'</p>':home?'<p class="lvHint">Your free origin</p>':'<button id="lvRefund" '+(canRefund(s,n.id)&&s.gold>=25?'':'disabled')+'>Refund · 25 gold</button><p class="lvHint">'+(canRefund(s,n.id)?'Return one point':'Keeps other allocated stars connected')+'</p>')+'</div><p class="lvHint">No skill or level requirements. Reach the star from your allocated path.</p>'+(v.treeRefund?'<p class="lvNotice">Your '+v.treeRefund+' original stars were refunded in the new atlas.</p>':'')+(query?'<div class="lvSearchList"><b>'+results.length+(results.length===1?' perk found':' perks found')+'</b>'+results.slice(0,40).map(x=>'<button data-lv-go="'+x.id+'">'+esc(x.label)+' <small>'+esc(x.theme)+'</small></button>').join('')+'</div>':'');
  if($('lvBuy'))$('lvBuy').onclick=()=>{if(allocate(s,n.id)){checkpoint();refresh()}};if($('lvRefund'))$('lvRefund').onclick=()=>{if(canRefund(s,n.id)&&commitItem({type:'courtFee',cost:25,expectedRevision:s.inventoryState.revision})&&refund(s,n.id)){checkpoint();refresh()}};
  for(const el of $('lvDetail').querySelectorAll('[data-lv-go]'))el.onclick=()=>focus(el.dataset.lvGo,.75);
  draw()
 }
 function draw(){if(!view?.isConnected||!chosen)return;const r=extent(),dpr=Math.min(2,devicePixelRatio||1),W=Math.max(1,r.width),H=Math.max(1,r.height);if(view.width!==Math.round(W*dpr)||view.height!==Math.round(H*dpr)){view.width=Math.round(W*dpr);view.height=Math.round(H*dpr)}const g=view.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#0b0d12';g.fillRect(0,0,W,H);
  const px=W/2+pan[0],py=H/2+pan[1],o=own(s),road=new Set(path(s,chosen)),search=!!query;
  g.save();g.translate(px,py);g.scale(zoom,zoom);
  // Ancient cartographic ornament in the unoccupied heart, not extra game nodes.
  g.strokeStyle='#403727';g.lineWidth=1/zoom;for(const rr of [235,264,287]){g.beginPath();g.ellipse(0,0,rr*AX,rr,0,0,tau);g.stroke()}g.textAlign='center';g.fillStyle='#b3a17a';g.font='29px Georgia';if(zoom>.24){g.fillText('IMPERIAL',0,-8);g.font='22px Georgia';g.fillText('CONSTELLATIONS',0,24);}
  for(let i=0;i<8;i++){const a=theta(i),a0=a-tau/16,a1=a+tau/16;g.beginPath();g.ellipse(0,0,1570*AX,1570,0,a0,a1);g.ellipse(0,0,365*AX,365,0,a1,a0,true);g.closePath();g.fillStyle=colors[i]+'09';g.fill();}
  const onscreen=n=>Math.abs(n.x*zoom+pan[0])<=W/2+120&&Math.abs(n.y*zoom+pan[1])<=H/2+100;
  for(const [a,b] of links){const x=by.get(a),y=by.get(b);if(!onscreen(x)&&!onscreen(y))continue;const owned=o.has(a)&&o.has(b),route=road.has(a)&&road.has(b)||o.has(a)&&road.has(b)||o.has(b)&&road.has(a);g.strokeStyle=owned?'#f3d596':route?'#ead09b':search?'#3a3327':'#72644a';g.lineWidth=(owned?2.8:route?2:1.1)/zoom;g.beginPath();g.moveTo(x.x,x.y);g.lineTo(y.x,y.y);g.stroke()}
  for(const n of nodes){if(!onscreen(n))continue;const owned=o.has(n.id),adj=!owned&&neighbors.get(n.id).some(x=>o.has(x)),match=search&&find(n),focused=n.id===chosen||n.id===hover,isMajor=['notable','mastery','keystone','origin'].includes(n.type),rad=n.type==='origin'?24:n.type==='keystone'?20:n.type==='mastery'?15:n.type==='notable'?13:n.type==='minor'?8:5.5,sz=Math.max(n.type==='travel'?2.15:isMajor?3.4:2.65,rad*zoom)/zoom,col=owned?'#ffdc8d':match?'#fff4cd':colors[n.region];
   g.globalAlpha=search&&!match&&!owned&&!focused?.30:1;g.lineWidth=(owned||focused?2:1)/zoom;g.strokeStyle=owned?'#fff0ba':adj?'#eac780':isMajor?col:'#918266';g.fillStyle=owned?'#c78e3c':isMajor?'#201e21':n.type==='travel'?'#171719':'#352a25';g.beginPath();
   if(n.type==='origin'||n.type==='keystone'){for(let k=0;k<8;k++){const angle=k*tau/8-Math.PI/2,s=sz*(k%2?.65:1.2),xx=n.x+Math.cos(angle)*s,yy=n.y+Math.sin(angle)*s;k?g.lineTo(xx,yy):g.moveTo(xx,yy)}g.closePath()}else g.arc(n.x,n.y,sz,0,tau);g.fill();g.stroke();
   if(isMajor&&zoom>.28){g.fillStyle=col;g.font=(sz*(n.type==='origin'?1.05:1.35))+'px Georgia';g.textBaseline='middle';g.textAlign='center';g.fillText(n.type==='origin'?sigils[n.region]:n.type==='keystone'?'✷':n.type==='mastery'?'✧':'✦',n.x,n.y+.4/zoom)}
   if(focused){g.globalAlpha=1;g.strokeStyle='#fff5d8';g.lineWidth=1.6/zoom;g.beginPath();g.arc(n.x,n.y,sz+4/zoom,0,tau);g.stroke()}g.globalAlpha=1;
  }
  g.textBaseline='alphabetic';
  for(let i=0;i<8;i++){const [x,y]=zoom>.24?local(i,260,0):local(i,1910,0);g.fillStyle=colors[i];g.font=Math.max(29,9/zoom)+'px Georgia';g.textAlign='center';g.fillText(LV.attrs[i].toUpperCase(),x*AX,y)}
  if(zoom>=.38)for(const d of districts){if(d.hybrid&&zoom<.75)continue;const [x,y]=d.center;if(!onscreen({x,y}))continue;g.fillStyle=colors[d.i];g.font=(Math.min(15,Math.max(10,zoom*24))/zoom)+'px Georgia';g.textAlign='center';g.fillText(d.theme,x,y+4/zoom)}
  g.restore();
 }
 function levelUp(r){windowUI('levelUp','Level '+r.level+' — A new constellation awakens',()=>'<div class="lvLevel"><div class="lvSymbol">✧</div><p>You reflect upon your travels.</p><p><strong>+'+r.hp+' Health · +'+r.points+' passive points</strong></p><p>'+r.misc+' miscellaneous increases across '+r.distinct+' different skills.</p>'+button('Open Imperial Constellations',open)+' '+button('Continue exploring',play)+'</div>')}
 return {nodes,links,by,roots,districts,stats,attribute,effective,rule,limit,has,special,allocate,refund,canRefund,valid,path,check,open,levelUp,migrate};
})();globalThis.MaxxiaConstellations=LVTree;

// Pure effect helpers used by authoritative combat, casting and economy paths.
const LVPerks=(()=>{
 const r=(k,w=typeof s==='undefined'?null:s)=>LVTree.rule(w,k), cap=(k,max=.8,w=typeof s==='undefined'?null:s)=>LVTree.limit(w,k,max);
 const night=(w=s)=>{const h=((globalThis.MaxxiaSolarClock?.time(w)??w.hours)%24+24)%24;return h<6||h>=20};
 function torso(w=s){const st=w?.inventoryState,x=st?.instances[st.equipment.chest];return x&&CAT.templates[x.templateId]?.family==='armor'&&x.currentCondition!==0?LVServices.armorSkill(x):null}
 function full(k,w=s){const st=w.inventoryState;return ['head','chest','hands','feet'].every(slot=>{const x=st.instances[st.equipment[slot]];return x&&CAT.templates[x.templateId]?.family==='armor'&&x.currentCondition!==0&&LVServices.armorSkill(x)===k})}
 const armor=(k,w=s)=>r('armor/'+k,w)+(full(k,w)?r('armor.full/'+k,w):0);
 const armorRecovery=w=>r('armor.recover/'+torso(w),w);
 const magicGuard=(w=s,shield=false)=>Math.min(.75,cap('magic.guard',.75,w)+(!torso(w)?cap('robe.ward',.6,w):0)+cap('armor.resist/'+torso(w),.75,w)+(shield?cap('shield.magic',.75,w):0));
 function weapon(w,k){const trick=r('weapon.trick/'+k,w)>0;return {damage:cap('weapon.damage/'+k,.85,w)+(k==='Hand-to-Hand'&&trick?.25:0),speed:cap('weapon.speed/'+k,.6,w)+(k==='Hand-to-Hand'&&trick?.15:0),cost:cap('weapon.cost/'+k,.65,w),crit:Math.min(.5,cap('weapon.crit/'+k,.5,w)+cap('crit',.5,w)),critMult:cap('crit.mult',1,w)+(trick&&k==='Axe'?.35:trick&&k==='Energy Weapons'?.25:0),pierce:cap('weapon.pierce/'+k,.6,w),reach:trick&&k==='Spear'?.6:0,range:trick&&k==='Throwing'?1.5:trick&&k==='Archery'?1.25:1,spread:trick&&['Archery','Guns'].includes(k)?.7:1,trick}}
 function derived(w,k,base){const p=weapon(w,k);return {...base,lvPerk:p,attackRecoveryMs:Math.max(120,Math.round(base.attackRecoveryMs/(1+p.speed))),fatigueCost:Math.max(.05,base.fatigueCost*(1-p.cost)),...(base.drawMs?{drawMs:Math.max(100,Math.round(base.drawMs/(1+p.speed)))}:{}),...(base.reachMeters?{reachMeters:base.reachMeters*p.range+p.reach}:{})}}
 function unaware(c){const a=c&&Wilds.actors.get(c.id);return !!(a&&a.hp&&!a.alert&&(keys.has('ControlLeft')||keys.has('ControlRight')||keys.has('KeyC')))}
 function targetBonus(id,w=s){if(!id)return 0;const a=Wilds.actors.get(id),native=a?null:MB03.actor(id),t=MB01.catalogue.byId[a?.k??native?.templateId],family=t?.family;return (family==='constructs'?cap('construct',.8,w):0)+(['natural animals','giant insects and vermin'].includes(family)?cap('hunt',.8,w):0)}
 function melee(w,k,c,n){if(n<=0)return n;let b=targetBonus(c?.id,w);if(unaware(c))b+=cap('sneak.damage',1,w)+(k==='Short Blade'&&r('weapon.trick/'+k,w)>.5?.75:0);if(exertion().running)b+=cap('charge.attack',.6,w);if(k==='Hand-to-Hand'&&r('fists',w)){const x=materialItem('hands');if(x)n+=Math.floor((materialStats(x)?.armor??0)*.5)}return Math.max(1,Math.round(n*(1+b)))}
 function ranged(w,k,id,n,hidden){const a=Wilds.actors.get(id);return Math.round(n*(1+targetBonus(id,w)+(hidden&&a&&!a.alert?cap('sneak.range',.8,w):0)))}
 function kill(id){if(!mi15TargetAlive(s.inventoryState,s.flags,id))s.fatigue=Math.min(12,s.fatigue+cap('kill.fatigue',3))}
 function finishMelee(w,k,id,n,quality,impact=null){if(n<=0)return;hitAfter(k,id,n,quality);kill(id);if(!w||w.hands!==2||w.ammoId||!r('sweep')||impact?.kind==='thrust')return;const list=Wilds.nearActors?.(s.x,s.y,4)??Wilds.actors.values();let count=0;for(const a of list){if(count>=2)break;if(a.id===id||!a.hp||!a.alert||LVParley.friendly(a)||Math.hypot(a.x-s.x,a.z-s.y,a.y-s.feet)>(impact?.reach??w.reachMeters)+.35||Math.cos(Math.atan2(a.z-s.y,a.x-s.x)-s.a)<.6||!MC03.clear([s.x,cameraY(),s.y],[a.x,a.y+.5,a.z]))continue;MB03.damage(a.id,Math.max(1,Math.round(n*cap('sweep',.6))),'physical',materialItem('weapon')?.materialId,null,true,0);count++}}
 let sunOwner=null,sunClock=0;
 function tick(dt){if(!s||s.hp<=0)return;if(sunOwner!==s){sunOwner=s;sunClock=0}if(r('avoidDeath')&&s.hp<s.maxHP*.1){const h=globalThis.MaxxiaSolarClock?.time(s)??s.hours,day=Math.floor(h/24);if(s.advancement.savingGraceDay!==day){s.advancement.savingGraceDay=day;s.hp=Math.min(s.maxHP,s.hp+Math.max(1,Math.round(s.maxHP*.35)));note('Mercy’s Refuge restores your life.');checkpoint()}}
 if(!r('solar')||s.hp>=s.maxHP||night()||s.loc!=='island')return;sunClock+=dt;if(sunClock<1)return;const n=sunClock;sunClock=0;const p=MaxxiaEngine.position().feet;if(p[1]<0||Traits.danger()||!(MaxxiaEngine.lightForGrowth(p[0],p[1]+1,p[2])?.sun>=12))return;s.hp=Math.min(s.maxHP,s.hp+n*r('solar'))}

 function cast(w,sp,hand){if(!sp?.rows?.length)return sp;const school=sp.rows[0].def.school,scale=1-cap('magic.cost/'+school,.65,w);return {...sp,cost:Math.max(0,Math.round(sp.cost*scale*100)/100),lvChance:Math.min(40,(r('cast',w)+r('magic.chance/'+school,w))*100),rows:sp.rows.map(x=>{const k=x.def.school,element=x.def.element,bonus=cap('magic.power/'+k,.85,w)+cap('element/'+element,.5,w)+(hand==='linked'?cap('dual',.5,w):0)+(['fire','frost','shock'].includes(element)?cap('elemental',.5,w):0);return {...x,min:x.min*(1+bonus),max:x.max*(1+bonus),duration:Math.min(86400,x.duration*(1+cap('magic.duration/'+k,1.5,w))),range:Math.min(128,x.range*(1+cap('magic.range/'+k,.75,w)))}})}}
 function price(n,buy,w=typeof s==='undefined'?null:s){const b=cap('trade',.35,w);return Math.max(1,buy?Math.ceil(n*(1-b)):Math.floor(n*(1+b)))}
 function wear(st,x,n){if(!x||x.owner!=='player'||typeof s==='undefined'||!s?.advancement)return n;const k=CAT.templates[x.templateId]?.family==='armor'?LVServices.armorSkill(x):null,b=Math.min(.85,cap('wear',.85)+cap('armor.wear/'+k,.85));if(!b||x?.owner!=='player')return n;const seed=(st.rngState^Math.imul(st.revision+1,2654435761)^String(x.uid).split('').reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261))>>>0;return Math.max(0,Math.floor(n*(1-b)+(seed%10000)/10000))}
 function hitAfter(k,id,n,quality){if(n>0&&quality==='critical'&&k==='Blunt Weapon'&&r('weapon.trick/'+k)>0){Wilds.disrupt(id);MB05.combat()?.disrupt(id,true)}}
 function guard(w=s){return Math.min(.7,(torso(w)==='Heavy Armor'?cap('heavy.guard',.5,w):0)+(w.hp<w.maxHP*.25?cap('low.guard',.5,w):0))}
 return {r,cap,night,torso,full,armor,armorRecovery,magicGuard,weapon,derived,unaware,melee,ranged,kill,finishMelee,tick,cast,price,wear,hitAfter,guard}
})();globalThis.MaxxiaPerks=LVPerks;
