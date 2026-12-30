const {chromium}=require('playwright'),assert=require('assert');(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||process.cwd()+'/browser-test/chromium',headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--single-process']});
 const p=await browser.newPage({viewport:{width:1200,height:800}}),errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.stack)});p.on('console',m=>{if(m.type()==='error'){errs.push(m.text());console.log('CONSOLE',m.text())}});
 await p.goto(process.env.MAXXIA_TEST_URL||'http://127.0.0.1:8770');await p.locator('#panel button[data-action="9"]').click();await p.locator('#panel button[data-action="4"]').click();await p.waitForFunction(()=>typeof GA==='object'&&typeof page==='string'&&page==='originAtlas',{},{timeout:120000});
 await p.evaluate(()=>{StartScenario.clear();creator(false,824719,'flat')});await p.selectOption('#rhRace','floridians');await p.selectOption('#rhHeritage','the-hollow-star');await p.getByRole('button',{name:'Warrior',exact:true}).click();await p.waitForFunction(()=>page==='play',{},{timeout:90000});
 await p.evaluate(()=>{MaxxiaDemo.set({developer:true});developerOptions()});
 await p.getByRole('button',{name:'Grand Amusements · all games'}).click();
 console.log('WORKSHOP',await p.evaluate(()=>({rows:document.querySelectorAll('.ga-list').length,title:document.querySelector('#heading').innerText,defs:MaxxiaAmusements.FACTIONS.length,valid:validateWorld(MB01.serializable(s))})));
 assert.equal(await p.locator('.ga-list').count(),45);
 await p.locator('.ga-list').filter({hasText:'Five-card draw'}).getByRole('button',{name:'Play'}).click();await p.getByRole('button',{name:'Free developer practice'}).click();
 assert.equal(await p.locator('.ga-card').count(),10);
 await p.getByRole('button',{name:'Marked cards · reveal one'}).click();assert.equal(await p.locator('.ga-card.back').count(),4);
 await p.getByRole('button',{name:'Draw and reveal'}).click();assert(await p.locator('.ga-result').count());
 await p.screenshot({path:'ga-poker.png'});console.log('POKER',await p.locator('.ga-result').innerText());
 await p.evaluate(()=>{play();const a={name:'Test host',faction:'The Gilded Hand',id:'ga-test'};GA.host(a,()=>true);s.inventoryState.gold=1000});
 await p.locator('.ga-list').filter({hasText:'Blackjack'}).getByRole('button',{name:'Play'}).click();await p.getByRole('button',{name:'Enter · 5 gold'}).click();
 const before=await p.evaluate(()=>({gold:s.gold,serial:s.ga.serial,progress:s.progress.Gambling||0}));assert.equal(before.gold,995);
 await p.getByRole('button',{name:'Stand',exact:true}).click();
 const after=await p.evaluate(()=>({gold:s.gold,ledger:s.ga,progress:s.progress.Gambling||0,valid:validateWorld(MB01.serializable(s))}));console.log('BLACKJACK',before,after);assert.equal(after.ledger.played,1);assert(after.valid&&after.progress>before.progress);
 const saved=await p.evaluate(()=>{save();const data=readCurrentSlot();return {loaded:load(data),valid:validateWorld(MB01.serializable(s)),ledger:s.ga}});console.log('SAVE',saved);assert(saved.loaded&&saved.valid&&saved.ledger.played===1);
 await p.evaluate(()=>{play();GA.workshop()});await p.locator('.ga-list').filter({hasText:'Ring toss'}).getByRole('button',{name:'Play'}).click();await p.getByRole('button',{name:'Free developer practice'}).click();await p.waitForTimeout(700);assert(await p.locator('#gaCanvas').isVisible());await p.screenshot({path:'ga-ring.png'});
 await p.getByRole('button',{name:'Forfeit game'}).click();console.log('ARCADE',await p.evaluate(()=>({page,active:!!GA.debug().arc})));
 await p.locator('.ga-list').filter({hasText:'Motorcycle Grand Prix'}).getByRole('button',{name:'Play'}).click();await p.getByRole('button',{name:'Free developer practice'}).click();await p.waitForTimeout(1500);
 console.log('RACE',await p.evaluate(()=>({page,vehicle:GA.vehicleKind(),race:GA.debug().race&&{points:GA.debug().race.points,index:GA.debug().race.index},pos:MaxxiaEngine.position(),notice:$('notice').textContent})));
 await p.screenshot({path:'ga-race.png'});assert(await p.evaluate(()=>!!GA.debug().race));
 await p.locator('#view').click({position:{x:600,y:400}});await p.keyboard.down('KeyW');await p.waitForTimeout(1800);await p.keyboard.up('KeyW');await p.waitForTimeout(250);
 const motion=await p.evaluate(()=>({vehicle:GA.vehicleKind(),race:GA.debug().race&&{started:GA.debug().race.started,index:GA.debug().race.index,points:GA.debug().race.points},pos:MaxxiaEngine.position().feet,notice:$('notice').textContent}));console.log('DRIVE',JSON.stringify(motion));assert(motion.race?.started);
 await p.evaluate(()=>{Capsule.dismount();GA.workshop()});await p.locator('.ga-list').filter({hasText:'Pearl Regatta'}).getByRole('button',{name:'Play'}).click();await p.getByRole('button',{name:'Free developer practice'}).click();await p.waitForTimeout(1600);
 const boat=await p.evaluate(()=>({vehicle:GA.vehicleKind(),race:GA.debug().race&&{started:GA.debug().race.started,index:GA.debug().race.index,points:GA.debug().race.points},pos:MaxxiaEngine.position().feet,water:MaxxiaEngine.waterColumn(...[MaxxiaEngine.position().feet[0],MaxxiaEngine.position().feet[2],MaxxiaEngine.position().feet[1]-8,MaxxiaEngine.position().feet[1]+8]),notice:$('notice').textContent}));console.log('BOAT',JSON.stringify(boat));assert(boat.vehicle.type==='water'&&boat.water);await p.screenshot({path:'ga-boat.png'});
 // Home cabinet attached to actual issued item inventory; native free practice.
 await p.evaluate(()=>{Capsule.dismount();GA.workshop();play();const st=MI.clone(s.inventoryState),uid=MaxxiaItemCore.issue(CAT,st,'bag','MX-IT15-arcade-machine',{owner:'player'});st.inventories.bag.capacity+=100000;st.revision++;MI.validate(CAT,st);s.inventoryState=st;GA.cabinet(uid,()=>true)});
 console.log('CABINET',await p.evaluate(()=>({title:document.getElementById('heading').textContent,games:document.querySelectorAll('.ga-list').length})));assert.equal(await p.locator('.ga-list').count(),16);
 console.log('ERRORS',errs);assert(!errs.length);await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
