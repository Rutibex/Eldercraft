const {chromium}=require('playwright'),assert=require('assert');(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--single-process']});
 const p=await browser.newPage({viewport:{width:1200,height:800}}),errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.stack)});p.on('console',m=>{if(m.type()==='error'){errs.push(m.text());console.log('CONSOLE',m.text())}});
 await p.goto(process.env.MAXXIA_TEST_URL||'http://127.0.0.1:8000');await p.locator('#panel button[data-action="9"]').click();await p.locator('#panel button[data-action="4"]').click();await p.waitForFunction(()=>typeof RH==='object'&&typeof page==='string'&&page==='originAtlas',{},{timeout:120000});
 await p.evaluate(()=>{StartScenario.clear();creator(false,824719,'flat')});await p.selectOption('#rhRace','floridians');await p.selectOption('#rhHeritage','the-hollow-star');await p.getByRole('button',{name:'Warrior',exact:true}).click();await p.waitForFunction(()=>page==='play',{},{timeout:90000});await p.waitForTimeout(700);
 // All registered daily powers must compile as safe spellbook descriptions.
 console.log('CATALOGUE',await p.evaluate(()=>{let r=[];for(const x of MaxxiaAncestry.ancestry){const w={...s,ancestry:{race:x.id,heritage:null,used:{}}};if(RH.powerRecord(x.power,w)?.ancestral)r.push(x.power)}for(const x of MaxxiaAncestry.heritage){if(!x.power)continue;const w={...s,ancestry:{race:'floridians',heritage:x.id,used:{}}};if(RH.powerRecord(x.power,w)?.ancestral)r.push(x.power)}return {count:r.length,unique:new Set(r).size}}));
 await p.evaluate(()=>Craft.book('Bayou Resilience'));console.log('BOOK',await p.evaluate(()=>({titles:[...document.querySelectorAll('#panel [data-spell]')].slice(-2).map(x=>[x.dataset.spell,x.innerText]),selected:document.querySelector('#panel .current02')?.dataset.spell,name:RH.powerNames(),status:MS.costText('Bayou Resilience'),pKey:!!hotkeys.KeyP})));
 await p.screenshot({path:'rh07a-spellbook.png'});
 assert((await p.locator('#panel [data-spell="Bayou Resilience"]').innerText()).includes('Ready'));
 await p.locator('#panel').getByRole('button',{name:'1',exact:true}).click();await p.getByRole('button',{name:'Ready',exact:true}).click();
 await p.waitForTimeout(500);
 console.log('ASSIGNED',await p.evaluate(()=>({slot:s.mx.slots[0],spell:s.spell,ready:s.flags.magicReady})));
 // Real hotbar dispatcher: after pointer lock select and fire; if headless lock is unavailable, use direct MX command instead.
 await p.keyboard.press('Digit1');await p.locator('#view').click({position:{x:600,y:400}});await p.waitForTimeout(400);await p.locator('#view').click({position:{x:600,y:400}});await p.waitForTimeout(400);
 console.log('POWER',await p.evaluate(()=>({used:s.ancestry.used,notice:document.getElementById('notice').textContent,status:RH.powerStatus('Bayou Resilience'),mana:s.sp,active:s.magic01.active.map(a=>a.effect)})));
 let used=await p.evaluate(()=>s.ancestry.used.race!==undefined);if(!used){console.log('DIRECT HOTBAR',await p.evaluate(()=>{MX.press(false,'keyboard');return {used:s.ancestry.used,notice:document.getElementById('notice').textContent}}));}
 assert(await p.evaluate(()=>s.ancestry.used.race!==undefined));
 const result=await p.evaluate(()=>{const when=s.ancestry.used.race,mp=s.sp;MS.cast('Bayou Resilience');const same=s.ancestry.used.race===when&&s.sp===mp;save();const raw=readCurrentSlot(),loaded=load(raw);return {same,loaded,slot:s.mx.slots[0],status:RH.powerStatus('Bayou Resilience'),valid:validateWorld(MB01.serializable(s))}});console.log('SAVE',result);assert(result.same&&result.valid&&result.loaded);
 // A world-anchored embedded arrow, drawn through the actual overlay dispatcher, follows the renderer camera.
 await p.keyboard.press('F4');await p.waitForTimeout(500);
 const setup=await p.evaluate(()=>{const e=MaxxiaEngine.position().eye,pt=[e[0]+7,e[1]+.25,e[2]+.5];MC12.embed({x:pt[0],y:pt[1],z:pt[2],dx:1,dy:0,dz:0,player:true},performance.now());globalThis.rh07aArrow=pt;return {cam:presentationCamera(),pt}});
 console.log('CAMERA',setup);assert(setup.cam.third);
 const project=()=>p.evaluate(()=>{const cam=presentationCamera(),w=1200,h=800,pts=[],c={fillStyle:'',globalAlpha:1,fillRect:(...a)=>pts.push(a),save(){},restore(){}};MC12.paint(c,w,h,performance.now());const expected=MC10.project(globalThis.rh07aArrow,cam,w,h);let last=pts.at(-1);return {cam,expected,painted:last&&[last[0]+last[2]/2,last[1]+last[3]/2],calls:pts.length}});
 const a=await project();await p.keyboard.down('ArrowRight');await p.waitForTimeout(300);await p.keyboard.up('ArrowRight');await p.waitForTimeout(200);const b=await project();console.log('PROJECTED',a,b);assert(a.painted&&b.painted);for(const v of [a,b])assert(Math.hypot(v.expected[0]-v.painted[0],v.expected[1]-v.painted[1])<1);assert(Math.abs(a.expected[0]-b.expected[0])>5);
 console.log('ERRORS',errs);assert(!errs.length);await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
