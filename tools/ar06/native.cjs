const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--single-process']});
const p=await browser.newPage({viewport:{width:1100,height:740}}),errs=[];
p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.stack)});p.on('console',m=>{if(m.type()==='error'){errs.push(m.text());console.log('CONSOLE',m.text())}});
await p.goto(process.env.MAXXIA_TEST_URL||'http://127.0.0.1:8033'); await p.locator('#panel button[data-action="9"]').click(); await p.locator('#panel button[data-action="4"]').click();
await p.waitForFunction(()=>typeof RH==='object'&&typeof page==='string'&&page==='originAtlas',{},{timeout:120000});
await p.evaluate(()=>{StartScenario.clear();creator(false,824719,'flat')});await p.getByRole('button',{name:'Warrior',exact:true}).click();await p.waitForFunction(()=>page==='play',{},{timeout:120000});
await p.evaluate(()=>{MaxxiaDemo.set({developer:true}); AR06.workshop()}); await p.selectOption('#arPick','MX-IT12-service-pistol');await p.getByRole('button',{name:'Equip test copy'}).click();
await p.waitForFunction(()=>page==='play');
const state=()=>p.evaluate(()=>{const q=AR06.status();return {uid:q?.item.uid,id:q?.item.templateId,total:q?.total,ready:q?.ready,capacity:q?.p.capacity,focus:q?.focus,condition:q?.item.currentCondition,fatigue:s.fatigue,valid:MI.validate(CAT,s.inventoryState),reload:!!q?.reload,last:MC01.api.history().slice(-5),notice:document.getElementById('notice')?.textContent}});
const initial=await state();console.log('INITIAL',initial);assert.equal(initial.id,'MX-IT12-service-pistol');
await p.evaluate(()=>{performAttack(false)});await p.waitForTimeout(400);const fired=await state();console.log('FIRED',fired);assert.equal(fired.total,initial.total-1);assert.equal(fired.ready,initial.ready-1);
await p.evaluate(()=>AR06.focus());assert((await state()).focus);await p.screenshot({path:'ar06-pistol.png'});
await p.evaluate(()=>{AR06.startReload()});await p.waitForTimeout(1600);const reloaded=await state();console.log('RELOADED',reloaded);assert.equal(reloaded.ready,initial.capacity);assert.equal(reloaded.total,fired.total);
await p.evaluate(()=>performAttack(false));await p.waitForTimeout(450);const before=await state();const load=await p.evaluate(()=>{save();return !!load(readCurrentSlot())});assert(load);const after=await state();assert.equal(after.ready,before.ready);assert.equal(after.total,before.total);
await p.evaluate(()=>{AR06.grant('MX-IT12-plasma-rifle')});console.log('PLASMA',await state());assert.equal((await state()).id,'MX-IT12-plasma-rifle');await p.evaluate(()=>performAttack(false));await p.waitForTimeout(800);await p.screenshot({path:'ar06-plasma.png'});
await p.evaluate(()=>{AR06.grant('MX-IT12-automatic-pistol')});const autoStart=await state();await p.evaluate(()=>{MC02.press(false,'keyboard')});await p.waitForTimeout(1000);await p.evaluate(()=>MC02.release('keyboard'));const autoEnd=await state();console.log('AUTO',autoStart.total,autoEnd.total);assert(autoEnd.total<autoStart.total-1);
const roster=await p.evaluate(()=>MaxxiaArcadeArsenal.roster.map(row=>({id:row.id,n:MaxxiaEquipment.itemMesh({templateId:row.id,metadata:{}})?.length??0,template:!!CAT.templates[row.id],w:!!CAT.templates[row.id]?.weapon,fx:MaxxiaArcadeArsenal.profile(row.id).effect})));assert(roster.every(x=>x.n>0&&x.template&&x.w));console.log('ROSTER',roster.length,'ERR',errs);
require('fs').writeFileSync('ar06-native-results.json',JSON.stringify({initial,fired,reloaded,before,after,autoStart,autoEnd,roster,errs},null,2));assert(!errs.length);await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
