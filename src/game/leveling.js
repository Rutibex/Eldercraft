// LV01–LV02: stable, canonical skill registry and permanent advancement ledger.
const LV=(()=>{
 const groups=Object.freeze({
 Combat:['Short Blade','Long Blade','Blunt Weapon','Axe','Spear','Archery','Guns','Energy Weapons','Throwing','Hand-to-Hand','Block'],
 Armor:['Light Armor','Medium Armor','Heavy Armor','Power Armor'],
 Magic:['Alteration','Conjuration','Destruction','Illusion','Mysticism','Restoration','Enchanting'],
 Adventuring:['Athletics','Acrobatics','Climbing','Sneak','Lockpick','Pickpocket','Perception','First Aid','Survival'],
 Industry:['Alchemy','Repair','Science','Mining','Smithing','Construction','Agriculture','Animal Handling'],
 Social:['Mercantile','Streetwise','Etiquette','Gambling'],
 Languages:['Music','Sylvan','Elder Tongue','Spirit Speech','Aetheric','Deep Speech']
 });
 const skills=Object.freeze(Object.values(groups).flat()),set=new Set(skills),aliases={Blades:'Long Blade',Security:'Lockpick',Sneaking:'Sneak',Scavenging:'Survival',Axes:'Axe',Blunt:'Blunt Weapon',Lockpicking:'Lockpick'};
 const canon=k=>aliases[k]??k;
 const attrs=['Strength','Intelligence','Willpower','Agility','Speed','Endurance','Personality','Luck'];
 const config={
 Warrior:{attribute:'Strength',major:['Long Blade','Axe','Blunt Weapon','Block','Medium Armor'],minor:['Athletics','Smithing','Repair','First Aid','Spear'],weapon:'sword',gear:'Warrior',profile:[55,35,35,40,40,45,35,35]},
 Artificer:{attribute:'Intelligence',major:['Science','Repair','Enchanting','Energy Weapons','Power Armor'],minor:['Mining','Smithing','Construction','Alchemy','Aetheric'],weapon:'staff',gear:'Merchant',profile:[35,55,40,35,35,40,40,40]},
 Witch:{attribute:'Willpower',major:['Destruction','Restoration','Mysticism','Alteration','Conjuration'],minor:['Illusion','Enchanting','Alchemy','Spirit Speech','First Aid'],weapon:'staff',gear:'Witch',profile:[30,50,55,35,35,35,40,40]},
 Thief:{attribute:'Agility',major:['Sneak','Lockpick','Pickpocket','Short Blade','Light Armor'],minor:['Acrobatics','Climbing','Streetwise','Throwing','Perception'],weapon:'knife',gear:'Thief',profile:[35,35,35,55,45,35,40,40]},
 Ranger:{attribute:'Speed',major:['Archery','Athletics','Acrobatics','Throwing','Survival'],minor:['Light Armor','Climbing','Animal Handling','Perception','Music'],weapon:'knife',gear:'Thief',profile:[40,35,35,45,55,40,35,35]},
 Sentinel:{attribute:'Endurance',major:['Heavy Armor','Spear','Block','Survival','First Aid'],minor:['Long Blade','Medium Armor','Mining','Repair','Athletics'],weapon:'sword',gear:'Warrior',profile:[45,35,40,40,35,55,35,35]},
 Bard:{attribute:'Personality',major:['Music','Etiquette','Mercantile','Sylvan','Elder Tongue'],minor:['Illusion','Streetwise','Deep Speech','Spirit Speech','Gambling'],weapon:'knife',gear:'Merchant',profile:[35,40,40,40,40,35,55,35]},
 'Fortune Seeker':{attribute:'Luck',major:['Gambling','Perception','Survival','Streetwise','Mercantile'],minor:['Lockpick','Guns','Sneak','Deep Speech','First Aid'],weapon:'knife',gear:'Merchant',profile:[35,40,35,40,40,35,40,55]}
 };
 const index=Object.fromEntries(attrs.map((x,i)=>[x,i]));
 const classFor=k=>config[k]??(k==='Merchant'?config.Bard:null);
 const startFor=(k,a)=>attrs.includes(a)?a:classFor(k)?.attribute??'Luck';
 const preset=k=>{const d=classFor(k)??config['Fortune Seeker'];return [d.major.slice(),d.minor.slice()]};
 function initial(g){return Object.fromEntries(skills.map(k=>[k,g[0].includes(k)?30:g[1].includes(k)?15:5]));}
 function normalizedGroups(g,career){const seen=new Set(),old=(Array.isArray(g)?g.flat():[]).map(canon).filter(k=>set.has(k)&&!seen.has(k)&&seen.add(k));for(const k of preset(career).flat().concat(skills))if(!seen.has(k)){old.push(k);seen.add(k)}return [old.slice(0,5),old.slice(5,10)]}
 function compat(sk){for(const [alias,k] of Object.entries(aliases))if(!Object.hasOwn(sk,alias))Object.defineProperty(sk,alias,{configurable:true,enumerable:false,get(){return alias==='Blades'?Math.max(this['Long Blade'],this['Short Blade']):this[k]},set(v){this[k]=v}});return sk}
 function migrate(w){
  if(!w.skills||typeof w.skills!=='object'||Array.isArray(w.skills))throw Error('Invalid skills');
  if(w.advancement?.schema===1){if(Object.keys(w.skills).length!==49||Object.keys(w.skills).some(k=>!set.has(k)))throw Error('Invalid canonical skills');compat(w.skills);return}
  const old=w.skills,g=w.groups,legacy=Object.fromEntries(Object.entries(old).filter(([k,v])=>Number.isFinite(v)&&v>=0&&v<=100&&set.has(canon(k))));
  const vals={};for(const k of skills){const candidates=[legacy[k],...Object.keys(aliases).filter(a=>canon(a)===k).map(a=>legacy[a])];if(k==='Short Blade')candidates.push(legacy.Blades);vals[k]=Math.round(Math.max(5,...candidates.filter(Number.isFinite)))}
  // Preserve every canonical legitimate value (including zero); fill only absent values.
  for(const k of skills){const vs=[legacy[k],...Object.keys(aliases).filter(a=>canon(a)===k).map(a=>legacy[a]),...(k==='Short Blade'?[legacy.Blades]:[])].filter(Number.isFinite);if(vs.length)vals[k]=Math.round(Math.max(...vs))}
  if(Number.isFinite(w.inventoryState?.alchemy?.skill))vals.Alchemy=Math.min(100,Math.max(vals.Alchemy,w.inventoryState.alchemy.skill));w.skills=compat(vals);w.groups=normalizedGroups(g,w.career);
  const p={};for(const [oldKey,n] of Object.entries(w.progress??{})){const k=canon(oldKey);if(set.has(k)&&Number.isSafeInteger(n)&&n>=0)p[k]=(p[k]||0)+n}w.progress=p;
  const v=w.advancement??{level:1,progress:0,points:0};w.advancement={schema:1,level:v.level??1,progress:v.progress??0,points:v.points??0,earned:v.points??0,misc:{},start:startFor(w.career,w.classOrigin),allocated:[],healthFraction:0,legacy:true,companions:{},parley:{},books:[]};
 }
 function initialize(w,origin){const a=w.advancement;a.start=startFor(w.career,origin);a.legacy=false;a.earned=0;a.points=0;a.progress=0;w.skills=compat(w.skills)}
 function threshold(w,k){const n=w.skills[k]??5;return Math.max(2,Math.ceil((3+n*.32)*(w.groups[0].includes(k)?.75:w.groups[1].includes(k)?.9:1.15)))}
 function forecast(v){const n=Object.values(v.misc).reduce((a,b)=>a+b,0),d=Object.keys(v.misc).length;return {misc:n,distinct:d,points:2+Math.min(2,Math.floor(n/3))+Math.min(2,Math.floor(d/2))}}
 function gain(w,k,n=1){k=canon(k);if(!set.has(k)||!Number.isSafeInteger(n)||n<=0)return 0;const old=w.skills[k],actual=Math.min(n,100-old);if(!(actual>0))return 0;w.skills[k]+=actual;const v=w.advancement;if(w.groups.some(g=>g.includes(k)))v.progress+=actual;else v.misc[k]=(v.misc[k]??0)+actual;return actual}
 function practice(w,k,n=1){k=canon(k);if(!set.has(k)||w.skills[k]>=100||!Number.isFinite(n)||n<=0)return 0;let p=(w.progress[k]??0)+(Math.floor(n*RH.learning(k,w))+(RH.learning(k,w)>1&&Math.random()<(n*RH.learning(k,w))%1?1:0)),g=0;while(p>=threshold(w,k)&&w.skills[k]<100){p-=threshold(w,k);g+=gain(w,k)}if(w.skills[k]>=100)p=0;if(p)w.progress[k]=p;else delete w.progress[k];return g}
 function rest(w){const v=w.advancement;if(v.progress<10)return null;const f=forecast(v);v.progress-=10;v.level++;v.points+=f.points;v.earned+=f.points;v.misc={};const total=((globalThis.MaxxiaConstellations?.attribute(w,'Endurance')??w.attributes.Endurance)/10)+(v.healthFraction??0);const hp=Math.floor(total+1e-8);v.healthFraction=Math.round((total-hp)*10)/10;w.maxHP+=hp;w.hp=Math.min(w.maxHP,w.hp+hp);return {...f,level:v.level,hp}}
 function valid(w){const v=w.advancement;if(!v||v.schema!==1||v.activities!==undefined&&(!v.activities||Object.keys(v.activities).length>512||Object.values(v.activities).some(n=>!Number.isFinite(n)||n<0))||!attrs.includes(v.start)||!['level','progress','points','earned'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0)||v.level<1||v.progress>1000||v.points>v.earned||!v.misc||Object.entries(v.misc).some(([k,n])=>!set.has(k)||!Number.isSafeInteger(n)||n<1||n>100)||!Array.isArray(v.allocated)||new Set(v.allocated).size!==v.allocated.length||!Number.isFinite(v.healthFraction)||v.healthFraction<0||v.healthFraction>=1||!w.groups||w.groups.length!==2||w.groups.some(g=>g.length!==5||g.some(k=>!set.has(k)))||new Set(w.groups.flat()).size!==10||!skills.every(k=>Number.isInteger(w.skills[k])&&w.skills[k]>=0&&w.skills[k]<=100))throw Error('Invalid advancement ledger');return true}
 function announce(k,n,was){if(!n)return;const v=s.advancement;note(k+' advanced to '+s.skills[k]+(was<10&&v.progress>=10?' · Rest to awaken a new level.':''));GQ.event('skill',{id:k,value:s.skills[k]})}
 function used(k,n=1){if(!s?.advancement)return 0;k=canon(k);const was=s.advancement.progress,g=practice(s,k,n);announce(k,g,was);return g}
 function learned(k,n=1){k=canon(k);const was=s.advancement.progress,g=gain(s,k,n);announce(k,g,was);return g}
 function revise(){if(!s?.advancement?.legacy||s.advancement.reclassed)return;const before=s.groups.flat();windowUI('lvRevise','Choose your Major and Minor skills',()=>'<p>This one-time conversion choice keeps all your existing skill values, levels, equipment, and pending progress. Choose five Major and five Minor skills.</p><div class="grid">'+before.map((k,i)=>'<label>'+(i<5?'Major':'Minor')+' '+(i%5+1)+'<select class="lvReviseSkill">'+skills.map(n=>'<option '+(n===k?'selected':'')+'>'+n+'</option>').join('')+'</select></label>').join('')+'</div><p id="lvReviseError"></p>'+button('Confirm permanently',()=>{const v=[...panel.querySelectorAll('.lvReviseSkill')].map(x=>x.value);if(new Set(v).size!==10){$('lvReviseError').textContent='Choose ten different skills.';return}s.groups=[v.slice(0,5),v.slice(5)];s.advancement.reclassed=true;checkpoint();Meridian.open(0)})+' '+exitButton())}
 return {groups,skills,attrs,index,config,canon,classFor,preset,startFor,initial,compat,migrate,initialize,threshold,forecast,gain,practice,rest,valid,used,learned,revise};
})();globalThis.MaxxiaLeveling=LV;
