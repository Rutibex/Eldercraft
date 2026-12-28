// LV05–08. Existing world interactions feed the canonical ledger.
const LVServices=(()=>{
 let context=null,walkOwner=null,metres=0,sneakMetres=0,climbMetres=0,lastY=null,airFrom=null;
 const role=a=>String(a?.role??'')+' '+String(a?.service??'')+' '+String(a?.faction??a?.b?.faction??'');
 const shop=a=>/smith|arms|weapon|outfitter|quartermaster|artificer|merchant|trader|trade|repair|engineer|provision|scholar|magister|academy|alchemist|apothecary|tailor|healer|priest|farmer|cook|baker|grocer|butcher|fish|market|book|librar|scribe/i.test(role(a));
 const tavern=a=>/innkeeper|lodging|tavern|bard/i.test(role(a));
 const languageTeacher=a=>/scholar|tutor|magister|academy|bard|innkeeper|priest|alchemist|healer/i.test(role(a));
 function training(a){
  const r=role(a),list=(a?.kit?.skills??[]).map(LV.canon);
  function pick(re,ks){if(re.test(r))list.push(...ks)}
  pick(/arms|watch|guard|soldier|knight|fighter|mercenary/i,['Long Blade','Blunt Weapon','Axe','Spear','Block','Heavy Armor','Medium Armor','Hand-to-Hand','Guns']);
  pick(/ranger|hunter|farmer|farming|stable|hunter|herbalist/i,['Archery','Survival','Athletics','Animal Handling','Agriculture','Light Armor','Music','Sylvan']);
  pick(/smith|artificer|engineer|repair|quartermaster/i,['Repair','Smithing','Construction','Mining','Science','Energy Weapons','Power Armor','Aetheric']);
  pick(/unseen|fence|thief|smuggl|rogue/i,['Short Blade','Sneak','Lockpick','Pickpocket','Streetwise','Climbing','Throwing','Acrobatics','Perception']);
  pick(/innkeeper|bard|lodging/i,['Music','Gambling','Mercantile','Etiquette','Streetwise']);
  pick(/alchemist|apothecary|healer|herbalist/i,['Alchemy','First Aid','Restoration','Survival']);
  pick(/scholar|tutor|magister|academy|priest|librar/i,LV.groups.Magic.concat(['Science','Sylvan','Elder Tongue','Spirit Speech','Aetheric','Deep Speech','Music','Perception']));
  pick(/merchant|trade|trader|courier|transport/i,['Mercantile','Etiquette','Athletics','Perception']);
  return [...new Set(list.filter(k=>LV.skills.includes(k)))];
 }
 function atTavern(){return !!context?.live?.()&&tavern(context.a)}
 function canBuy(id){return !!context?.live?.()&&(ITExpansion.phaseOf(id)?ITExpansion.allowed(context.a,id):id.startsWith('MX-LV-')&&(shop(context.a)||tavern(context.a)&&id==='MX-LV-lute'))}
 let stockFilter='',stockPhase='All',stockPage=0,stockNpc=null;
 function shopWindow(a,live){context={a,live};if(stockNpc!==a.id){stockNpc=a.id;stockFilter='';stockPhase='All';stockPage=0}
  function render(){const all=Object.values(CAT.templates).filter(t=>t.id.startsWith('MX-LV-')&&canBuy(t.id)).concat(ITExpansion.stock(a));
   const phases=['All','Legacy',...new Set(all.map(t=>ITExpansion.phaseOf(t.id)).filter(Boolean))],rows=all.filter(t=>(stockPhase==='All'||(stockPhase==='Legacy'?t.id.startsWith('MX-LV-'):ITExpansion.phaseOf(t.id)===stockPhase))&&(!stockFilter||t.displayName.toLowerCase().includes(stockFilter))),last=Math.max(0,Math.ceil(rows.length/24)-1);stockPage=Math.min(stockPage,last);
   return '<p>Regional equipment and household goods · '+rows.length+' matches</p><label>Search <input id="itStockSearch" type="search" value="'+esc(stockFilter)+'"></label> <label>Collection <select id="itStockPhase">'+phases.map(p=>'<option '+(p===stockPhase?'selected':'')+' value="'+p+'">'+esc(ITExpansion.titles[p]??p)+'</option>').join('')+'</select></label> '+button('Filter',()=>{stockFilter=$('itStockSearch').value.trim().toLowerCase();stockPhase=$('itStockPhase').value;stockPage=0;shopWindow(a,live)})+
   '<p>'+button('Previous',()=>{stockPage--;shopWindow(a,live)},stockPage===0)+' Page '+(stockPage+1)+' / '+(last+1)+' '+button('Next',()=>{stockPage++;shopWindow(a,live)},stockPage>=last)+'</p>'+rows.slice(stockPage*24,stockPage*24+24).map(t=>'<div class="trade-line"><div><strong>'+esc(t.displayName)+'</strong><br><small>'+t.baseValue+' gold · '+esc(t.weapon?.skillFamily??(t.tags.includes('powerArmor')?'Power Armor':t.family))+'</small></div>'+button('Buy one',()=>{if(commitItem({type:'lvBuy',template:t.id,quantity:1,expectedRevision:s.inventoryState.revision})){ITExpansion.ensureScrolls();checkpoint();note('Purchased '+t.displayName);shopWindow(a,live)}},s.gold<t.baseValue)+(t.family==='ammunition'?button('Buy 10',()=>{if(commitItem({type:'lvBuy',template:t.id,quantity:10,expectedRevision:s.inventoryState.revision}))shopWindow(a,live)},s.gold<t.baseValue*10):'')+'</div>').join('')+exitButton()}
  windowUI('lvStock','Adventurer provisions · '+esc(a.name),render)
 }

 function dice(a,live){context={a,live};windowUI('lvDice','A tavern game of dice',()=>'<p>Stake 5 gold. Win 10 gold on success, or lose your stake. Gambling and Luck affect your odds. Gold: '+s.gold+'</p>'+button('Roll dice · 5 gold',()=>{if(!atTavern())return;const old=s.gold;if(commitItem({type:'lvDice',expectedRevision:s.inventoryState.revision})){dice(a,live);note(s.gold>old?'Lucky roll! You win five gold.':'The dice turn against you.')}},s.gold<5)+exitButton())}
 const activity=w=>w.advancement.activities??={};
 function once(k,id,interval=1,n=1){const h=globalThis.MaxxiaSolarClock?.time(s)??s.hours,a=activity(s),key=k+':'+String(id).slice(0,120);if((a[key]??-1)>h)return false;if(Object.keys(a).length>=512&&!Object.hasOwn(a,key)){const old=Object.entries(a).sort((x,y)=>x[1]-y[1])[0];if(old)delete a[old[0]]}a[key]=h+interval;LV.used(k,n);return true}
 function perform(a,live){context={a,live};if(!atTavern())return false;if(!MI.ids(s.inventoryState,'bag').some(uid=>s.inventoryState.instances[uid].templateId==='MX-LV-lute'))return note('Carry a travelling lute to give a performance.');if(!once('Music','tavern:'+a.id,4,3))return note('The audience has heard your song recently.');if(commitItem({type:'lvPerformance',expectedRevision:s.inventoryState.revision})){cue('reveal');note('The audience applauds your performance.');checkpoint()}return true}
 function pick(a,live,adjust){context={a,live};if(!live()||!s)return false;if(!once('Pickpocket',a.id,12*(1-LVPerks.cap('pocket.cool',.75)),2))return note('They are watching their belongings closely.');const p=LVTree.effective(s,'Pickpocket')+Traits.bonus('Agility');if(Math.random()*100<Math.min(90,20+p*.65+100*(LVPerks.r('pocket')+(LVPerks.night()?LVPerks.r('pocket.night'):0)))){commitItem({type:'lvPocket',expectedRevision:s.inventoryState.revision});note('You slip a few coins into your purse.')}else{adjust(-18);GQ.event('crime',{id:'pickpocket',witness:a.id});note('You were caught! Disposition falls.')}checkpoint();return true}
 function armorSkill(x){const t=CAT.templates[x?.templateId];if(t?.tags?.includes('powerArmor'))return 'Power Armor';for(const k of ['Light Armor','Medium Armor','Heavy Armor'])if(t?.tags?.includes(k))return k;const id=(t?.displayName??'').toLowerCase();if(/leather|hide|cloth|fur/.test(id))return 'Light Armor';if(/mail|chain|scale|bronze/.test(id))return 'Medium Armor';if(/plate|iron|steel|cuirass|helm|gauntlet|sabatons/.test(id))return 'Heavy Armor';return (t?.weightGrams??0)>5000?'Heavy Armor':(t?.weightGrams??0)>1800?'Medium Armor':'Light Armor'}
 function committed(cmd,result){
  if(!s?.advancement||!result?.ok)return;
  const k=({repair:'Repair',utilityBandage:'First Aid',al03Brew:'Alchemy',alchemyBrew:'Alchemy',alchemyBatch:'Alchemy',al06Gather:cmd.mine?'Mining':'Survival',plantHarvest:'Survival',reagentHarvest:'Survival',lvDice:'Gambling',lvBuy:'Mercantile',mi13Coat:'Alchemy'})[cmd.type];
  if(k)LV.used(k);if(cmd.type==='crCraft')LV.used(/metal|iron|forge|sword|axe|blade|armor|steel/i.test(cmd.recipeId)?'Smithing':'Construction',Math.min(4,cmd.quantity??1));
 }
 function movement(dx,dz,y,dt){if(walkOwner!==s){walkOwner=s;metres=sneakMetres=climbMetres=0;lastY=y;airFrom=null}
  const d=Math.hypot(dx,dz);if(d>3){lastY=y;airFrom=null;return}const pos=MaxxiaEngine.position();if(pos.climbing&&lastY!==null){climbMetres+=Math.min(1,Math.abs(y-lastY));if(climbMetres>=8){climbMetres-=8;LV.used('Climbing')}}if(d<.002&&Math.abs(y-(lastY??y))<.002){lastY=y;return}
  if(exertion().running){metres+=d;if(metres>=24){metres-=24;LV.used('Athletics')}}
  if(Traits.sneak?.()||keys.has('ControlLeft')){sneakMetres+=d;if(sneakMetres>=24){sneakMetres-=24;if(Traits.danger())LV.used('Sneak')}}
  if(!pos.climbing&&lastY!==null&&Math.abs(y-lastY)>.04&&Math.abs(y-lastY)<.6&&d>.01){climbMetres+=Math.abs(y-lastY);if(climbMetres>=8){climbMetres-=8;LV.used('Climbing')}}
  const grounded=pos.grounded;if(!grounded&&airFrom===null)airFrom=[s.x,y,s.y];if(grounded&&airFrom){if(Math.hypot(s.x-airFrom[0],s.y-airFrom[2])>1.2)LV.used('Acrobatics');airFrom=null}lastY=y;
 }
 function starter(k){const kits={Artificer:[['MX-LV-aether',1,'weapon'],['MX-LV-aether-cell',18],['MX-LV-ironcuirass',1,'chest']],Sentinel:[['MX-LV-spear',1,'weapon']],Ranger:[['MX-I129',1,'weapon'],['MX-I131',24]],Bard:[['MX-LV-lute',1]],Thief:[['MX-LV-lockpick',1]],'Fortune Seeker':[['MX-LV-powder',1,'weapon'],['MX-LV-powder-charge',12]]};const kit=kits[k]??[];const st=s.inventoryState;for(const [id,n,slot] of kit){if(!CAT.templates[id])continue;let uid;if(CAT.templates[id].stackPolicy==='compatible')uid=MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player',quantity:n});else for(let i=0;i<n;i++)uid=MaxxiaItemCore.issue(CAT,st,'bag',id,{owner:'player'});if(slot&&uid){st.equipment[slot]=uid;if(slot==='weapon'&&CAT.templates[id].hands===2)st.equipment.offhand=null}}MI.validate(CAT,st)}
 function drawWeapon(g,w,h,pose,alias,weapon){const q=h/360,shift=pose.state==='draw'?-12:pose.state==='hold'?-8:0;g.save();g.translate(Math.round(w*.68),Math.round(h*.88+shift*q));g.scale(q,q);g.rotate(alias==='mi03_901'?.38:-.19);const box=(x,y,W,H,c)=>{g.fillStyle=c;g.fillRect(x,y,W,H)},poly=(v,c)=>{g.fillStyle=c;g.beginPath();v.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
 if(alias==='mi03_901'){box(-5,-122,10,160,'#493520');box(-2,-122,4,160,'#96734a');poly([[-15,-121],[0,-160],[15,-121],[0,-106]],'#c0ccd2');poly([[0,-160],[15,-121],[0,-106]],'#768a94')}
 else if(alias==='mi03_904'){box(-7,-6,14,38,'#533c2c');poly([[-10,-8],[0,-79],[14,-12],[5,1]],'#d2d6d5');poly([[0,-79],[14,-12],[5,1]],'#72848d')}
 else {box(-15,-15,30,40,'#59402d');box(-20,-48,40,42,'#323c48');box(-11,-98,22,58,alias==='mi03_903'?'#79a5b1':'#505963');box(-14,-98,28,10,'#a3a7a0');if(alias==='mi03_903'){poly([[-14,-67],[0,-83],[14,-67],[0,-51]],'#73e8f1');box(-7,-43,14,4,'#b7f5f7')}else box(-13,-90,26,5,'#8a6543')}
 box(-20,8,40,28,'#7a5237');box(-13,10,26,18,'#ac7652');g.restore()}
 return {training,shop,tavern,languageTeacher,canBuy,atTavern,shopWindow,dice,perform,pick,once,armorSkill,committed,movement,starter,drawWeapon};
})();globalThis.MaxxiaLevelServices=LVServices;
