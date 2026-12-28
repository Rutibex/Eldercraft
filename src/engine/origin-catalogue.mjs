// ST01–ST08. Independent scenario, class, and province choices.
import {PROVINCES} from './imperial-provinces.mjs?v=BL09'
const F='MX-IT17-',M='MX-IT14-',B='MX-IT18-BK-',D='MX-D-',E='MX-IT08-';
const item=(id,n=1,slot=null)=>({id,n,slot});
const b=(id,n=1)=>item(F+id,n),m=(id,n=1)=>item(M+id,n),book=id=>item(B+id);
const A=(id,name,site,risk,kit,gold,description,items=[],options={})=>Object.freeze({id,name,site,risk,kit,gold,description,items,...options})
const classic=[
A('imperial-depths','The forgotten prisoner','dungeon',3,'rags',0,'Awaken at the bottom of a forgotten imperial prison. The gaoler vanished long ago; you must find your own route into the daylight.',[],{goal:'Find tools or a route out of the subterranean cells.',escape:true}),
A('privateer','Wrecked on the coast','wreck',3,'castaway',6,'A storm scatters the ship. You awaken in a coastal cavern beside the wreckage of its provisions.',[b('fresh-water-jug')],{goal:'Escape the sea cave and seek a settlement.',escape:true}),
A('pardoned','A sealed letter of pardon','ship',1,'civil',38,'A prison vessel delivers you to a modest provincial port. Your freedom awaits at the registry office.',[item(D+'knife'),b('braided-bread')],{intro:'ship',goal:'Step ashore, meet the registry clerk, and choose your own path.'}),
A('capital-cell','Beneath the governor’s keep','prison',3,'rags',0,'Locked in the provincial capital’s deepest gaol, you wake during a commotion in the passage outside. A forgotten stair may lead out.',[],{capital:true,escape:true,bounty:18,goal:'Escape the gaol or find another route through the stone.'}),
A('condemned','The condemned wagon','cart',3,'rags',0,'Hands bound, you awaken in a wagon travelling toward the execution yard. Something is very wrong with the convoy’s destination.',[],{intro:'cart',escape:true,bounty:28,goal:'Survive the chaos at the execution yard.'}),
A('academy-siege','The last apprentice','academy',3,'arcane',12,'The provincial academy has been overrun during a summoning accident. The upper laboratory is silent.',[item(D+'staff',1,'weapon'),item('MX-I274')],{intro:'disaster',escape:true,goal:'Escape the academy or investigate the failed summoning.'}),
A('missing-person','A voyage for a missing friend','ship',1,'traveller',45,'You arrive by boat with a letter asking you to find a lost companion. What you do next is entirely up to you.',[m('pocket-watch'),b('braided-bread')],{intro:'ship',goal:'Ask around the port and look for work.'}),
A('soul-prison','The stolen shadow','supernatural',4,'rags',0,'You awaken inside a wardstone gaol built by beings who collect the shadows of mortals. The old gates are failing.',[item('MX-I274')],{intro:'disaster',escape:true,goal:'Escape the otherworldly prison.'})
]
const ordinary=[
A('wayfarer','A free wayfarer','camp',1,'standard',75,'You carry a respectable set of class equipment and a little money. Nothing binds you to a particular destiny.',[b('braided-bread')]),
A('innkeeper','Inherited inn','inn',1,'civil',125,'An uncle left you the keys to a modest inn. The account book is yours, and so are the unpaid bills.',[b('ale',4),b('braided-bread',2)],{property:'market',goal:'Inspect your inherited premises.'}),
A('farmer','A little farm','farm',1,'farmer',38,'You inherited a kitchen garden, a few tools and a quiet patch of provincial land.',[b('cabbage-soup'),b('braided-bread')],{goal:'Cultivate the field and make a living.'}),
A('librarian','The provincial librarian','library',1,'civil',52,'Your predecessor catalogued everything except the whereabouts of the key to the book cupboard.',[book('s-etiquette-01'),book('s-perception-04'),m('clipboard')],{property:'civic',goal:'Explore your collection and the nearby town.'}),
A('bard','A wandering musician','inn',1,'traveller',30,'Your last audience paid in bread rather than gold. The road holds another performance.',[item('MX-LV-lute'),b('sweet-roll')]),
A('banker','A junior banker','market',1,'civil',180,'You have been posted to a small branch of an imperial counting-house. The ledgers travel with you.',[m('finance-clipboard'),m('gold-coin',2)],{property:'market',reputation:['chancery',8]}),
A('mercenary','A soldier of fortune','watch',2,'standard',55,'You have finished your latest contract and are waiting at an isolated watch station.',[item(D+'tonic',2)],{reputation:['arms',6]}),
A('pilgrim','A pilgrim’s road','temple',1,'traveller',22,'You slept near a rural shrine. The province’s holy places beckon.',[item('MX-I269'),b('braided-bread')]),
A('burglar','The unlucky burglar','house',3,'rogue',18,'You slipped into a deserted house; the old owner’s dog was not as deserted as advertised.',[item('MX-LV-lockpick'),item(D+'knife',1,'weapon')],{bounty:25,reputation:['unseen',6]}),
A('caravan','Caravan escort','camp',2,'standard',65,'The merchants paid you to guard a wagon. Its next departure is your choice.',[m('rope-coil'),b('braided-bread',2)]),
A('doctor','The rural physician','clinic',1,'civil',80,'You have an infirmary, a battered instrument case and very little patience for miraculous remedies.',[m('medical-instrument-case'),item('MX-IT13-emergency-first-aid-kit')],{property:'civic'}),
A('veteran','Discharged veteran','watch',1,'standard',90,'The Imperial Legion discharged you honourably. The war is elsewhere now.',[item(D+'tonic')],{reputation:['legion',15]}),
A('prospector','The wandering prospector','mine',2,'miner',32,'You filed a claim nobody else wanted, and it has yielded a promising vein.',[m('rope-coil'),m('toolbox')]),
A('machinist','A machinist’s shop','forge',1,'mechanic',85,'A spark of aetherstone and a workbench are all you need to make a beginning.',[m('wrench'),m('oil-can')],{property:'craft'}),
A('student','Academy enrolment','academy',1,'arcane',32,'Your first assignment is to find a place to live before the next lecture.',[item(D+'staff',1,'weapon'),book('s-alchemy-02')],{reputation:['academy',8]}),
A('merchant','An independent merchant','market',1,'civil',150,'You have a parcel of trading stock and a rented market stall.',[b('blue-cheese-wedge',3),m('gold-coin',2)],{property:'market'}),
A('noble','The minor landed noble','estate',1,'civil',350,'A family deed grants you a small provincial house and a comfortable purse. You still have to make a name for yourself.',[item(D+'silverring',1,'ring1'),b('apple-pie')],{property:'homes'}),
A('beggar','No name, no coin','camp',3,'rags',0,'You spent the previous night beneath the stars with only the clothes on your back.',[]),
A('runaway','Runaway apprentice','camp',2,'traveller',9,'An apprenticeship was not everything you had hoped for. Your old master is unlikely to miss the tools.',[m('toolbox')]),
A('fisher','A fisherman’s hut','dock',1,'fisher',35,'A small landing, a net, and the day’s catch are your livelihood.',[b('cooked-reedfish',2),m('rope-coil')]),
A('druid','The woodland caretaker','forest',1,'traveller',20,'You maintain a little shelter beneath ancient roots and collect plants for the nearby village.',[item('MX-UG-66060',2),book('s-survival-10')]),
A('hunter','An isolated hunter','camp',2,'traveller',25,'A trail winds into the wilderness from your camp. You have enough provisions to follow it.',[item('MX-I129',1,'weapon'),item('MX-I131',18),b('braided-bread')]),
A('herbalist','An herbalist’s garden','farm',1,'farmer',44,'The old herb beds need tending. You have a notebook and a little dried fungus.',[item('MX-UG-66066',2),book('s-alchemy-02')]),
A('smith','A smith’s bench','forge',1,'mechanic',72,'You rented a forge and took delivery of scrap from a travelling caravan.',[m('hammer'),m('scrap-metal',3)],{property:'craft'}),
A('tailor','The travelling tailor','shop',1,'civil',46,'Your sewing kit and cloth stock are enough to open a shop in any town.',[m('scissors'),b('braided-bread')],{property:'craft'}),
A('scribe','The humble scribe','library',1,'civil',48,'You copy letters for anyone who can pay. The blank ledger waits for its first patron.',[item(E+'21-1'),item(E+'22-0')],{property:'civic'}),
A('courier','Imperial post courier','watch',2,'traveller',56,'A post station gives you a new satchel of ordinary letters and a map of the roads.',[m('clipboard'),m('pocket-compass')],{reputation:['post',8]}),
A('cook','A provincial cook','inn',1,'civil',55,'Your stove is warm and the pantry is stocked. You need customers, or an adventure.',[b('apple-cabbage-stew',2),b('braided-bread',2)],{property:'market'}),
A('gardener','The cabbage gardener','farm',1,'farmer',28,'The imperial market claims one cabbage is as good as another. You intend to prove it wrong.',[b('cabbage-potato-soup',2),book('s-agriculture-01')]),
A('monk','A mendicant monk','temple',1,'traveller',15,'You were given a bed, a meal, and the blessing of a humble provincial shrine.',[item('MX-I269'),b('braided-bread')]),
A('guard','A newly posted guard','watch',1,'standard',60,'The watch has assigned you the quietest post in the province. That is unlikely to last.',[item(D+'tonic')],{reputation:['legion',10]}),
A('alchemist','A backroom alchemist','laboratory',1,'arcane',64,'You set up a tiny laboratory. The former occupant left some suspiciously useful ingredients.',[item('MX-IT08-x11-0'),item('MX-UG-66038'),book('s-alchemy-02')]),
A('engineer','The itinerant engineer','forge',1,'mechanic',90,'A portable toolkit and stubborn curiosity await their next project.',[m('wrench'),m('screwdriver'),m('toolbox')]),
A('gambler','A gambler’s last stake','inn',2,'civil',12,'The previous evening ended with your pockets considerably lighter than they began.',[m('gold-coin'),book('s-gambling-01')]),
A('scout','Border scout','watch',2,'traveller',48,'A ruined watchtower overlooks the roads you were sent to survey.',[m('pocket-compass'),item(D+'knife',1,'weapon')],{reputation:['legion',5]}),
A('diver','Pearl diver','dock',2,'fisher',42,'You keep a little dry hut by the water and dream of finding the ruins below it.',[b('fresh-water-jug'),m('rope-coil')]),
A('undertaker','A village undertaker','tomb',1,'civil',40,'Your duties are plain, unless the clients begin objecting.',[item('MX-I269'),book('s-spirit-speech-07')]),
A('miner','A mine shift worker','mine',2,'miner',50,'A shift foreman has left you in the mine office with your own pick and a small pay envelope.',[m('lunchbox'),item('MX-UG-66036')]),
A('refugee','A refugee family’s shelter','camp',2,'traveller',14,'Everything you have fits in a small travel pack. A new province is your chance to begin again.',[b('braided-bread',2),b('fresh-water-jug')]),
A('retired-sailor','A retired sailor','dock',1,'civil',90,'Your sea legs need some rest. You rented a house by a landing.',[m('pocket-watch'),b('ale',2)],{property:'homes'}),
A('collector','A collector of curios','house',1,'civil',110,'Your modest room contains a small and very eccentric collection.',[m('railway-snow-globe'),m('toy-train'),item('MX-I254')],{property:'homes'}),
A('archaeologist','An archaeological expedition','ruin',2,'miner',45,'A tiny dig site surrounds the entrance of a ruin whose age nobody can agree upon.',[m('clipboard'),m('pocket-compass'),book('s-perception-01')]),
A('hunter-of-beasts','A monster naturalist','forest',2,'traveller',36,'Your camp contains notes on creatures most reasonable travellers avoid.',[book('s-survival-10'),b('fresh-water-jug')]),
A('beginners-guard','A caravan recruit','camp',1,'standard',25,'An experienced guard loaned you a few supplies and pointed toward the next town.',[item(D+'tonic'),b('braided-bread')]),
A('witch-in-the-woods','Witch in the woods','forest',1,'arcane',20,'A little woodland cottage is your home while you study the mysteries of the wild.',[item(D+'staff',1,'weapon'),item('MX-UG-66060',2)]),
A('fugitive','The wandering fugitive','camp',3,'rogue',8,'The authorities know your face in this province. You slept beyond the road patrols.',[item('MX-LV-lockpick')],{bounty:45}),
A('freed-worker','A freed indentured worker','shop',2,'civil',20,'Your last employer has released you from a long contract. You possess a tool, clothes, and your freedom.',[m('hammer'),b('braided-bread')]),
A('surveyor','A provincial land surveyor','camp',1,'traveller',48,'The official atlas is not nearly as precise as its publisher claims. You have come to investigate.',[item('MX-I254'),m('pocket-compass'),m('clipboard')])
]
const regional=[
A('malidor-clerk','The census clerk of Malidor','library',1,'civil',75,'Your paperwork has finally been approved, and the Imperial Registry assigned you a small office.',[m('finance-clipboard'),item(E+'21-1')],{province:'heartlands',property:'civic',reputation:['chancery',8]}),
A('malidor-exile','Banished from the imperial court','estate',2,'civil',180,'A court intrigue has cost you your position. Your remote family house is the last asset left to you.',[item(D+'silverring',1,'ring1'),m('gold-coin',3)],{province:'heartlands',property:'homes'}),
A('mycoria-farm','The talking mushroom crop','farm',2,'farmer',30,'The mushroom bed has started addressing you by your full name. Your neighbors insist that this is normal.',[item('MX-UG-66060',3),book('l-mycoria-01')],{province:'mycoria'}),
A('mycoria-spores','The fungal quarantine','laboratory',3,'castaway',15,'You awake beside a quarantined research hut, with spores spreading beneath the door.',[item('MX-IT16-gas-mask',1,'head'),item('MX-UG-66066')],{province:'mycoria',injury:.8}),
A('gloom-herb','Lost in the twilight wood','forest',2,'traveller',18,'The herbalist’s path has disappeared beneath roots and fog. Your shelter is all you recognize.',[item('MX-UG-66066'),book('s-survival-10')],{province:'gloamweald'}),
A('gloom-wood','The oathbound grove','temple',2,'arcane',25,'You spent the night among carved trees and awoke to a note from somebody who knew your dreams.',[item('MX-I269'),item('MX-I274')],{province:'gloamweald'}),
A('rust-bunker','The sealed bunker','bunker',3,'mechanic',45,'An ancient bunker opens after years of isolation. Your supplies are serviceable; the world outside is not what the manuals predicted.',[m('pocket-radio'),m('toolbox'),item('MX-IT13-emergency-first-aid-kit')],{province:'rustlands',escape:true}),
A('rust-scrap','The scrap magnate','forge',1,'mechanic',110,'You inherited a tiny workshop and a mountain of industrial salvage.',[m('scrap-metal',8),m('radio-parts',3)],{province:'rustlands',property:'craft'}),
A('iron-collapse','Buried alive in an Ironspine mine','mine',4,'miner',12,'A collapse separated your crew from the shaft. Your pick, torch and a narrow seam are all you have.',[item('MX-UG-66038'),b('fresh-water-jug')],{province:'ironspine',escape:true,injury:.7}),
A('iron-forge','The forge apprentice','forge',1,'mechanic',65,'You own your tools and have permission to use an Ironspine workshop.',[m('hammer'),m('wrench'),book('s-mining-03')],{province:'ironspine',property:'craft'}),
A('saurath-dig','The lost jungle excavation','ruin',3,'miner',30,'A vine-entangled temple has swallowed your expedition camp. Your colleagues are nowhere to be seen.',[m('pocket-compass'),m('rope-coil')],{province:'saurath',escape:true}),
A('saurath-pyre','The river shrine attendant','temple',1,'traveller',40,'A shrine on a riverbank provides work, food and a place to sleep.',[b('cooked-reedfish'),item('MX-I269')],{province:'saurath'}),
A('amber-hive','A courier in a silent hive','hive',3,'traveller',18,'You entered an abandoned honey vault to deliver a parcel. The entrance has shifted since yesterday.',[m('pocket-compass'),b('fresh-water-jug')],{province:'amber',escape:true}),
A('amber-apiary','The beekeeper’s inheritance','farm',1,'farmer',60,'A tiny apiary and a honey merchant’s ledger are yours to manage.',[b('sweet-roll',3),item(E+'03-0')],{province:'amber'}),
A('lastlight-dead','Awaken in your own tomb','tomb',4,'rags',0,'A recently engraved plaque bears your own name. You cannot recall having commissioned it.',[item('MX-D-silverring',1,'ring1')],{province:'sepulchral',escape:true}),
A('lastlight-keeper','Keeper of the necropolis','temple',1,'civil',52,'You have a modest cottage near the tomb district and a long list of names to remember.',[item('MX-I269'),book('s-spirit-speech-07')],{province:'sepulchral',property:'homes'}),
A('pale-avalanche','The avalanche survivor','camp',3,'castaway',12,'A snowslide buried the path to your little mountain refuge. Your belongings are in the remains of the shelter.',[b('hot-beef-stew'),m('rope-coil')],{province:'pale',injury:.65}),
A('pale-hunter','The aurora hunter','forest',2,'traveller',25,'You camp beneath the northern lights, with a sturdy bow and a few provisions.',[item('MX-I129',1,'weapon'),item('MX-I131',20)],{province:'pale'}),
A('isles-castaway','Alone on a distant shore','wreck',3,'castaway',0,'A smashed boat and a handful of provisions are all that survived the storm.',[b('fresh-water-jug')],{province:'isles',escape:true,injury:.75}),
A('isles-pearl','Pearl coast cottage','dock',1,'fisher',90,'You bought a small home at a landing and a collection of shells and sea charts.',[b('cooked-pearlfish',2),m('pocket-compass')],{province:'isles',property:'homes'}),
A('violet-teleport','A teleportation experiment','laboratory',3,'arcane',10,'You volunteered for an experimental spell. The new laboratory was not the intended destination.',[item(D+'staff',1,'weapon'),item('MX-I274')],{province:'violet',intro:'disaster',injury:.8}),
A('violet-talisman','The crystallographer','quarry',2,'miner',70,'Your expedition seeks crystals whose colors fluctuate with the local magicka field.',[item('MX-UG-66039',2),book('s-mining-03')],{province:'violet'}),
A('aether-crash','The broken skyship','airship',3,'mechanic',12,'A damaged skyship has come down in the wild highlands. A few tools remain in its cabin.',[m('wrench'),m('rope-coil'),b('fresh-water-jug')],{province:'aether',intro:'disaster',injury:.7}),
A('aether-astronomer','The mountaintop astronomer','watch',1,'civil',62,'Your highland station records strange movements of lights above the empire.',[item('MX-I254'),m('clipboard')],{province:'aether'})
]
const challenges=[
A('naked','Absolutely nothing','camp',4,'naked',0,'Start alone with no money, weapon, tools or outfit. The world owes you nothing.',[]),
A('flooded','Trapped below the waterline','sewer',4,'castaway',0,'Wake in a partially flooded passage. The air pocket is small and the way forward is uncertain.',[],{escape:true,injury:.65}),
A('rat-cellar','The rat-infested cellar','dungeon',4,'rags',0,'You awake in a cell whose previous occupant left a surprisingly large nest.',[],{escape:true}),
A('drunk','A spectacular night out','inn',2,'rags',0,'Your pockets are empty and you have absolutely no memory of the previous evening.',[b('ale')],{injury:.8,hour:4}),
A('debt','The collector’s debtor','house',3,'civil',0,'You’ve lost most of your possessions and the province has issued a collection warrant.',[m('clipboard')],{bounty:100}),
A('quarantine','Patient zero','clinic',4,'rags',0,'An abandoned infirmary contains a locked supply cupboard and your medical record.',[item('MX-IT13-medical-dressing')],{injury:.35,escape:true}),
A('clockwork','A haunted maintenance shed','factory',3,'mechanic',10,'The machinery started operating on its own last night. You were the only one on shift.',[m('wrench'),m('oil-can')],{escape:true}),
A('trainwreck','A derailed train','metro',3,'castaway',12,'You slept on the last train. When you awoke, its carriage was lying in an old subterranean station.',[m('suitcase'),b('fresh-water-jug')],{escape:true,injury:.6}),
A('vault','Last sleeper in the vault','bunker',4,'rags',0,'The other bunks are empty. Your only instruction says to inspect the upper door.',[],{escape:true}),
A('inversion','The upside-down tower','academy',4,'arcane',8,'The old tower is broken in impossible ways. Its guardian still insists the exam is in progress.',[item(D+'staff',1,'weapon')],{escape:true}),
A('cursed-book','The book that summoned you','library',3,'rags',6,'A stranger’s summoning has left you in a neglected archive; a rather apologetic note lies nearby.',[book('s-spirit-speech-07')],{intro:'disaster'}),
A('strange-lab','An unwilling experiment','laboratory',4,'rags',0,'You awaken on the floor of a derelict experiment chamber amid abandoned instruments.',[],{escape:true,injury:.55}),
A('golden-cage','The gilded prisoner','prison',3,'civil',220,'A noble paid for your captivity to be comfortable. You would trade all the gold for the key.',[item(D+'silverring',1,'ring1')],{escape:true}),
A('beast-camp','Captured by creatures','hive',4,'rags',0,'The inhabitants have left you in a chamber full of stolen objects. Whether they are hostile is for you to discover.',[],{escape:true}),
A('kestrel','The kestrel’s peculiar errand','forest',2,'traveller',12,'A beautiful little kestrel left a scrap of paper on your shelter’s doorstep. It contains your name.',[book('s-survival-10'),b('sweet-roll')]),
A('cabbage','The cabbage king','farm',2,'farmer',0,'Your entire fortune is a plot of ground and an unreasonable quantity of cabbage soup.',[b('cabbage-soup',12),book('s-agriculture-01')])
]
export const ORIGIN_PROVINCES=PROVINCES.map((p,i)=>({...p,marker:[[44.4,40.2],[24.7,56.4],[18.8,38.3],[64.3,37.1],[41.4,23.8],[36.2,60.1],[65.4,56.5],[26.5,22.4],[40.4,12.4],[52.0,76.8],[52.9,60.3],[62.3,21.5]][i]}))
export const ORIGINS=Object.freeze([['classic',classic],['ordinary',ordinary],['regional',regional],['challenge',challenges]].flatMap(([category,rows])=>rows.map(r=>Object.freeze({...r,category}))))
export const ORIGIN_BY_ID=new Map(ORIGINS.map(r=>[r.id,r]))
export const ORIGIN_RISKS=['','Relaxed','Adventurous','Harsh','Extreme']
export const ORIGIN_KITS={
 standard:{name:'Class kit',tools:{pickaxe:240,axe:180,shovel:160,hammer:200,hoe:180,bucket:1,water:1,2:16,14:16,6820:16,6800:0},torches:20},
 civil:{name:'Ordinary clothing and supplies',tools:{bucket:1,water:1},torches:4},
 traveller:{name:'Travel clothes, knife and provisions',tools:{axe:90,shovel:80,bucket:1,water:1},torches:12},
 farmer:{name:'Farm clothing, hoe, shovel and water',tools:{hoe:180,shovel:160,axe:90,bucket:1,water:2},torches:6},
 mechanic:{name:'Work clothes and construction tools',tools:{hammer:200,pickaxe:120,axe:90,14:12,6820:12},torches:12},
 miner:{name:'Work clothes, pick and lanterns',tools:{pickaxe:240,shovel:120,hammer:100},torches:24},
 fisher:{name:'Travel clothing, water and axe',tools:{bucket:1,water:1,axe:90},torches:8},
 arcane:{name:'Robe and a little magical equipment',tools:{},torches:8},
 rogue:{name:'Rough clothing and lockpicks',tools:{},torches:4},
 castaway:{name:'Damaged clothing, poor supplies',tools:{},torches:2},
 rags:{name:'Threadbare clothes, no tools',tools:{},torches:0},
 naked:{name:'No clothes, tools or supplies',tools:{},torches:0}
}
export function eligibleOrigins(province){return ORIGINS.filter(r=>!r.province||r.province===province)}
