// GA01–GA07. All stakes and rewards are fictional Maxxian gold.
const F=(id,name,region,skills,venue,style)=>({id,name,region,venue,style,enabled:true,aliases:[name],skills:['Gambling',...skills],ranks:['Guest of the House','Apprentice','Club Member','Proven Player','Contender','Professional','Master','Champion','Grand Champion','Patron of the Games'],regions:[],relations:{},chapterBatch:2,serviceRanks:{training:0}});
export const FACTIONS=[
 F('gilded-hand','The Gilded Hand','heartlands',['Mercantile','Etiquette'],'Imperial Grand Casino','casino'),
 F('carnival','Carnival of Wonders','mycoria',['Music','Throwing','Acrobatics'],'Carnival Gardens','circus'),
 F('turf-club','Grand Imperial Turf Club','pale',['Animal Handling','Athletics'],'Crown Hippodrome','turf'),
 F('grand-prix','Aether Grand Prix','aether',['Repair','Science'],'Cloudwheel Raceway','race'),
 F('neon-syndicate','Neon Syndicate','rustlands',['Science','Streetwise'],'Neon Palace Arcade','arcade'),
 F('royal-games','Royal Society of Games','ironspine',['Science','Etiquette'],'Royal Games Pavilion','board'),
 F('pearl-sport','Pearl Coast Sporting Club','isles',['Survival','Athletics'],'Pearl Regatta Gardens','water'),
 F('champions','League of Champions','saurath',['Archery','Block','Throwing'],'Grand Champions Stadium','sport')
];
export const BY_FACTION=Object.fromEntries(FACTIONS.map(f=>[f.id,f]));
export const REGION_CLUB={heartlands:'gilded-hand',mycoria:'carnival',gloamweald:'royal-games',rustlands:'neon-syndicate',ironspine:'royal-games',saurath:'champions',amber:'carnival',sepulchral:'gilded-hand',pale:'turf-club',isles:'pearl-sport',violet:'grand-prix',aether:'grand-prix'};
const game=(id,club,name,type,rule,extra={})=>({id,club,name,type,rule,...extra});
export const GAMES=[
 game('blackjack','gilded-hand','Blackjack','table','Draw cards to reach 21 without going over. Dealer draws to 17.'),
 game('poker','gilded-hand','Five-card draw','table','Choose cards to hold, draw replacements, then compare poker hands against the dealer.'),
 game('baccarat','gilded-hand','Baccarat','table','Choose Player, Banker or Tie; two hands play the baccarat draw rules.'),
 game('roulette','gilded-hand','Roulette','table','Choose red, black, odd, even, or the green zero.'),
 game('dice','gilded-hand','Imperial craps','table','Roll two dice: 7 or 11 wins, 2, 3 or 12 loses; otherwise establish a point and repeat it before seven.'),
 game('slots','gilded-hand','Brass Fortune','table','Three spinning symbol reels; matching symbols return a prize.'),
 game('highlow','neon-syndicate','High or Low','table','Predict whether the next card is higher or lower. Three correct guesses wins.'),
 game('war','neon-syndicate','War of Crowns','table','Choose one of three cards to contest the rival’s visible card; best of five.'),
 game('liar','neon-syndicate','Liar’s Dice','table','Bid total dice showing a chosen face, raise the rival’s bid or call a bluff.'),
 game('keno','gilded-hand','Imperial Lottery','table','Choose four numbers from twelve; four numbered balls are drawn.'),
 game('nim','royal-games','The Three Heaps','table','Remove any number from one heap per turn. Take the final token to win.'),
 game('ttt','royal-games','Three Crowns','table','Three in a row against a rival.'),
 game('connect','royal-games','Four Towers','table','Drop counters in columns; connect four in a row.'),
 game('reversi','royal-games','Black and Ivory','table','Flank rival counters; most counters wins.'),
 game('memory','royal-games','The Archivist’s Memory','table','Reveal pairs of tiles; find all six within ten attempts.'),
 game('code','royal-games','Cryptographer','table','Guess a secret four-colour sequence in eight attempts.'),
 game('chess','royal-games','Imperial Chess','table','Checkmate the opposing king. Imperial variant: no castling or en passant; pawns promote to queens.'),
 game('hexmaster','royal-games','Hexmaster Court','table','A chess variant with a spell-knight that moves as a rook or knight; checkmate the king.'),
 game('draughts','royal-games','Crown Draughts','table','Capture rival counters; jumps are mandatory and reaching the last rank crowns a king.'),
 game('backgammon','royal-games','Backgammon: Caravan Trial','table','One-die backgammon variant. Bear off all eight counters; hit solitary rival counters and re-enter from the bar.'),
 game('mahjong','royal-games','Mahjong Tile Solitaire','table','Match exposed tiles; clear the four rows.'),
 game('ring','carnival','Ring toss','arcade','Time your throw to land the ring over a moving peg.',{mode:'aim',target:7,seconds:25}),
 game('knife','carnival','Knife throw','arcade','Hit rotating targets, avoiding the red spaces.',{mode:'aim',target:8,seconds:22}),
 game('gallery','carnival','Duck gallery','arcade','Click the moving ducks as they cross the shooting gallery.',{mode:'aim',target:9,seconds:25}),
 game('balance','carnival','High wire','arcade','Use left/right or A/D to keep the performer balanced.',{mode:'balance',target:15,seconds:20}),
 game('catch','carnival','Cabbage juggling','arcade','Catch the falling cabbages with the basket; move left/right.',{mode:'catch',target:10,seconds:28}),
 game('breakout','neon-syndicate','Crystal Breaker','arcade','Move a paddle to reflect the ball and break the crystals.',{mode:'breakout',target:18,seconds:45}),
 game('pinball','neon-syndicate','Clockwork Pinball','arcade','Left/right flippers keep the ball in play and strike bumpers.',{mode:'pinball',target:12,seconds:40}),
 game('snake','neon-syndicate','The Hungry Wyrm','arcade','Guide the serpent with arrow keys to eat gems; avoid your tail.',{mode:'snake',target:8,seconds:45}),
 game('invaders','neon-syndicate','Sky Invaders','arcade','Move and shoot with Space to destroy the descending fleet.',{mode:'invaders',target:12,seconds:45}),
 game('maze','neon-syndicate','The Lost Archive','arcade','Guide the explorer through the labyrinth to the golden exit.',{mode:'maze',target:1,seconds:45}),
 game('pong','neon-syndicate','Aether Tennis','arcade','Reflect the ball past the rival paddle. First to five.',{mode:'pong',target:5,seconds:60}),
 game('rhythm','carnival','Bellmaster','arcade','Press the lit arrow or click its bell as it reaches the strike line.',{mode:'rhythm',target:12,seconds:30}),
 game('fish','pearl-sport','Pearl fishing derby','arcade','Click when the moving float is inside its catch zone.',{mode:'timing',target:8,seconds:30}),
 game('dive','pearl-sport','Pearl diver','arcade','Swim left/right to collect pearls and avoid urchins.',{mode:'catch',target:12,seconds:30}),
 game('archery','champions','Archers’ Tournament','arcade','Time and click the moving bullseye.',{mode:'aim',target:9,seconds:25}),
 game('joust','champions','Jousting Practice','arcade','Strike inside the golden timing window.',{mode:'timing',target:7,seconds:25}),
 game('sprint','champions','Stadium footrace','race','Run through the native circuit checkpoints in order.',{vehicle:'foot',laps:2,limit:65}),
 game('steeple','turf-club','Crown steeplechase','race','Ride a mount through the circuit checkpoints.',{vehicle:'animal',laps:2,limit:70}),
 game('chariot','turf-club','Chariot trial','race','Drive a land vehicle round the hippodrome.',{vehicle:'land',laps:2,limit:65}),
 game('motor','grand-prix','Motorcycle Grand Prix','race','Ride a land capsule round the checkpoint circuit.',{vehicle:'land',laps:3,limit:70}),
 game('rally','grand-prix','Rustland Rally','race','Drive two fast laps of the circuit.',{vehicle:'land',laps:2,limit:48}),
 game('air','grand-prix','Cloudwheel Air Trial','race','Fly through the airborne gates in your aircraft.',{vehicle:'air',laps:2,limit:80}),
 game('boat','pearl-sport','Pearl Regatta','race','Pilot a native boat through the water gates.',{vehicle:'water',laps:3,limit:95}),
 game('launch','pearl-sport','Racing Launch Cup','race','Pilot a native boat through the shorter speed course.',{vehicle:'water',laps:2,limit:50})
];
export const BY_GAME=Object.fromEntries(GAMES.map(g=>[g.id,g]));
export function clubFor(n){return BY_FACTION[REGION_CLUB[n.province]]}
export function venueId(n){return n.province+'.guild.'+clubFor(n).id+'.'+n.id.replace(/[^a-z0-9.-]/gi,'-').toLowerCase()}
export function venueSize(n,span=2){return [span*18-5,12,span*18-5]}
export function venueDesign(n,span=2){
 const f=clubFor(n),[w,h,d]=venueSize(n,span),m=Math.floor(w/2),blocks=[],devices=[],npcs=[],put=(x,y,z,W,H,D,k)=>blocks.push([x,y,z,W,H,D,k]),dev=(kind,at,dir=0,config={},extra={})=>devices.push({kind,at,dir,config,...extra});
 const race=['water','race','turf','sport'].includes(f.style),water=f.style==='water';
 const colors={casino:['limestone','wardstone','tile'],circus:['plaster','redbrick','paintedwood'],turf:['wood','limestone','tile'],race:['masonry','glass','wardstone'],arcade:['slate','glass','wardstone'],board:['limestone','wood','tile'],water:['sandstone','glass','tile'],sport:['granite','limestone','tile']};
 // All names below are native registry materials; fallback to simple palette.
 const [wall,trim,roof]=(colors[f.style]||colors.casino).map(v=>({redbrick:'brick',paintedwood:'tile',wood:'timber'}[v]??v));
 put(0,0,0,w,1,d,'flagstone');
 for(let x=0;x<w;x++){if(x===m||x===m-1||x===m+1)continue;put(x,1,0,1,1,1,trim);put(x,1,d-1,1,1,1,trim)}
 put(0,1,1,1,1,d-2,trim);put(w-1,1,1,1,1,d-2,trim);
 // Front pavilion: three wide entrances, colonnade, open floor, staffed desks.
 const depth=race?8:Math.min(22,d-6);
 put(2,1,2,1,4,depth-2,wall);put(w-3,1,2,1,4,depth-2,wall);put(3,5,2,w-6,1,depth-1,roof);
 for(let x=3;x<w-3;x+=5){put(x,1,2,1,4,1,wall);put(x,4,depth,1,1,1,trim)}
 if(!race){put(3,1,depth,w-6,1,1,wall);for(let x=4;x<w-4;x+=3)put(x,2,depth,2,2,1,'glass');
  // Tiered roof silhouette; circus has a tall peaked striped canopy.
  if(f.style==='circus')for(let i=0;i<4;i++)put(3+i,6+i,2+i,w-6-2*i,1,depth-1-2*i,i%2?'plaster':'brick');
  else for(let i=0;i<3;i++)put(2+i,6+i,1+i,w-4-2*i,1,depth-2*i,roof);
  for(let z=6;z<depth-1;z+=5)for(let x=5;x<w-5;x+=7){dev('table',[x,1,z]);dev('chair',[x-1,1,z]);dev('chair',[x+1,1,z]);}
  // A walkable outdoor promenade with separate garden courts, lounge
  // tables and shaded gazebos; never just a single casino box.
  if(d-depth>=7){for(const x of [3,w-9]){put(x,0,depth+3,6,1,d-depth-5,'grass');for(const z of [depth+3,d-4]){put(x,1,z,1,2,1,wall);put(x+5,1,z,1,2,1,wall)}put(x,3,depth+3,6,1,d-depth-6,roof);dev('table',[x+2,1,depth+4]);dev('chair',[x+3,1,depth+4]);dev('lantern',[x+4,1,d-4],0,{}, {startsLit:true})}}
  if(f.style==='casino'){// The crown rotunda gives the casino a recognisable skyline.
   for(let y=0;y<3;y++){const rr=Math.max(2,5-y);for(let x=-rr;x<=rr;x++)for(let z=-rr;z<=rr;z++)if(x*x+z*z<=rr*rr)put(m+x,9+y,Math.floor(depth/2)+z,1,1,1,y===2?'wardstone':'limestone')}
  }else if(f.style==='arcade'){for(let x=5;x<w-5;x+=4){put(x,6,2,1,3,1,'wardstone');put(x+1,7,2,2,1,1,'glass')}}
  else if(f.style==='board'){for(let x=4;x<w-4;x+=6){put(x,6,depth-1,2,1,2,'limestone');dev('lantern',[x,1,depth+2],0,{}, {startsLit:true})}}
 }else{
  // Open-air oval, coloured lane and actual deep water in the regatta pool.
  if(water){put(3,-2,10,w-6,1,d-13,'masonry');put(3,-1,10,w-6,2,d-13,6800)}
  else{put(3,0,10,w-6,1,d-13,'tile');put(8,0,15,w-16,1,d-23,'grass');for(let i=4;i<w-4;i+=4){put(i,0,11,1,1,1,'flagstone');put(i,0,d-5,1,1,1,'flagstone')}}
  for(let z=10;z<d-2;z+=3){put(0,1,z,2,1,2,wall);put(w-2,1,z,2,1,2,wall);put(0,2,z,1,1,2,trim);put(w-1,2,z,1,1,2,trim)}
 }
 dev('sign',[m+3,1,1],3,{text:f.name});dev('table',[m+3,1,4]);dev('chair',[m+4,1,4]);
 for(const x of [4,w-5])dev('lantern',[x,1,3],0,{}, {startsLit:true});
 const props=[];
 const add=(item,x,z,i)=>props.push({id:'game-'+i,at:[x,1,z],item,quantity:1,label:'Amusement equipment'});
 const items=f.style==='casino'?['MX-IT15-roulette-table','MX-IT15-poker-table','MX-IT15-slot-machine','MX-IT15-poker-chip-rack']:f.style==='arcade'?['MX-IT15-pinball-machine','MX-IT15-arcade-machine','MX-IT15-slot-machine','MX-IT15-arcade-machine']:f.style==='board'?['MX-IT08-35-1','MX-IT08-33-1','MX-IT15-poker-table','MX-IT14-casino-playing-card-deck']:f.style==='circus'?['MX-IT15-pinball-machine','MX-IT15-arcade-machine','MX-IT14-miniature-trophy','MX-IT14-arcade-token']:['MX-IT14-miniature-trophy','MX-IT15-arcade-machine'];
 for(let i=0;i<items.length;i++)add(items[i],race?4+i*3:4+i*6,race?4:Math.min(depth-2,9),i);
 const id=venueId(n);npcs.push({id:id+'.host',at:[m,1,5]},{id:id+'.marshal',at:[m-3,1,5]});
 return {size:[w,h,d],entry:[m,1,0],foundation:'flagstone',maxRelief:12,blocks,devices,npcs,caches:[],monsters:[],lootTables:{},story:{family:'grand-amusements',title:f.venue,state:'operational',premise:f.name+' welcomes travellers.',documents:[],props,signature:true,thread:{id:f.id,title:f.name}}};
}
export function registerVenue(records,n,span=2){
 const f=clubFor(n),id=venueId(n);if(records[id])return records[id];
 const rules=records['empire.census'],role=f.name+' Host',marshal=f.name+' Marshal';
 if(rules){if(!rules.factions.includes(f.name))rules.factions.push(f.name);for(const r of [role,marshal])rules.roles[r]={faction:f.name,service:'amusements',goods:['MX-D-scrap'],wear:['MX-D-witchrobe','MX-D-witchshoes'],skills:f.skills,work:'Play the games, enter competitions, earn rank and prizes.'}}
 const design=venueDesign(n,span),name=f.venue+' — '+n.name,r={id,kind:'poi',version:1,requires:{},name,province:n.province,layer:'surface',tier:'major',category:'guild-'+f.id,urbanHall:true,design,description:'A public amusement complex with staffed games and competition grounds.'};records[id]=r;
 for(const [i,q] of design.npcs.entries())records[q.id]={id:q.id,kind:'npc',version:1,requires:{[id]:1},home:id,name:(i?'Sable':'Ari')+' '+n.name+' '+(i?'Marshal':'Host'),role:i?marshal:role,species:'Human',greeting:'Welcome to '+name+'. All games use Imperial gold and prizes.',topics:{'Games and prizes':'Ask me about the games. Members may enter championships and earn prizes.'}};
 return r
}
export function augmentCensus(records,g){for(const r of g.pois?.sites??[]){if(!BY_FACTION[r.category?.slice(6)])continue;const n=g.nodes.find(n=>n.id===r.townNode);if(n&&venueId(n)===r.id)registerVenue(records,n,Math.round((r.design.size[0]+5)/18))}return records}

// Native quest contracts: a completed paid game emits an authenticated
// competition event. The host files the result on return, using the same
// journal/quest system as the other guilds.
export const CONTRACTS=FACTIONS.flatMap(f=>[false,true].map(champ=>({
 id:'ga07.'+f.id+(champ?'.championship':'.victory'),name:champ?'The champion’s register':'A victory for the club',version:1,faction:f.id,minRank:champ?1:0,
 description:champ?'Win a paid championship of '+f.name+' and return with your result.':'Win any paid game at '+f.name+' and report to the host.',
 accept:'The host will record a verified competition victory.',
 resources:{giver:{kind:'person',selector:'giver'}},tasks:[
  {id:'start',on:'accept',do:[{op:'objective',text:champ?'Win a championship':'Win a paid game'}]},
  {id:'victory',on:'interact',where:{id:'ga.'+(champ?'champion.':'win.')+f.id},do:[{op:'objective',text:'Report to {giver}',marker:{ref:'giver'}}]},
  {id:'report',on:'talk',after:['victory'],where:{id:{ref:'giver'}},do:[{op:'reward',gold:champ?250:35},{op:'end',status:'success',text:'Your victory has been certified in the club’s register.'}]}
 ],repeatable:true,cooldown:480,deadline:4320,reputation:champ?8:4
})));
