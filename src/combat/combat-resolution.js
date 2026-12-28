// WA02: original Maxxian directional damage profiles. Pure game statistics,
// no collision or inventory side effects. Values are relative to the item's
// material-adjusted maximum/minimum, so existing variants and wear still count.
const MeleeRules=(()=>{
 const kinds=Object.freeze(['chop','slash','thrust']),names=['Chop','Slash','Thrust'];
 const clamp=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
 // [minimum multiplier, maximum multiplier, reach multiplier], base reach in RPG metres.
 const profiles=Object.freeze({
  dagger:{reach:.93,rows:[[.6,.38,.87],[.85,.69,.90],[1,1,1]]},
  tanto:{reach:1.02,rows:[[.7,.52,.89],[.85,.73,.93],[1,1,1]]},
  short:{reach:1.30,rows:[[.80,.75,.92],[.90,.90,.97],[1,1,1]]},
  wakizashi:{reach:1.32,rows:[[.75,.81,.92],[1,1,.98],[.85,.76,1]]},
  broad:{reach:1.61,rows:[[.95,1,.97],[.90,.94,1],[.75,.70,.94]]},
  sword:{reach:1.72,rows:[[.78,.80,.94],[.92,1,.98],[1,.94,1]]},
  curve:{reach:1.67,rows:[[.75,.82,.93],[1,1,1],[.60,.62,.90]]},
  katana:{reach:1.82,rows:[[.78,.88,.94],[1,1,1],[.8,.76,.95]]},
  great:{reach:2.10,rows:[[.50,1,.97],[.65,.92,1],[.55,.66,.93]]},
  dai:{reach:2.20,rows:[[.60,.94,.96],[.65,1,1],[.52,.64,.94]]},
  mace:{reach:1.30,rows:[[.70,1,.97],[.62,.88,1],[.40,.31,.85]]},
  club:{reach:1.42,rows:[[.72,1,.94],[.65,.91,1],[.45,.42,.89]]},
  baton:{reach:1.18,rows:[[.84,.89,.95],[1,1,1],[.6,.61,.95]]},
  flail:{reach:1.92,rows:[[.46,1,.93],[.58,.91,1],[.35,.25,.78]]},
  hammer:{reach:1.93,rows:[[.36,1,.97],[.46,.73,1],[.36,.28,.86]]},
  axe:{reach:1.48,rows:[[.54,1,.96],[.6,.78,1],[.38,.25,.79]]},
  greataxe:{reach:2.03,rows:[[.40,1,.97],[.50,.80,1],[.32,.20,.82]]},
  cleaver:{reach:1.12,rows:[[.85,1,.94],[.75,.84,1],[.5,.39,.80]]},
  spear:{reach:2.90,rows:[[.40,.33,.76],[.50,.47,.86],[1,1,1]]},
  pole:{reach:2.75,rows:[[.70,.86,.94],[.76,1,1],[.85,.80,1]]},
  staff:{reach:2.16,rows:[[.65,.79,.94],[.82,1,.97],[.85,.87,1]]},
  fist:{reach:.82,rows:[[.75,.79,.90],[.85,.86,.94],[1,1,1]]},
  unarmed:{reach:.76,rows:[[.70,.72,.91],[.85,.83,.95],[1,1,1]]}
 });
 function family(w){
  if(!w||w.ammoId||w.family==='ammunition')return null;
  if(w.directionFamily&&profiles[w.directionFamily])return w.directionFamily;
  const n=(w.displayName??'').toLowerCase(),id=w.id??'',k=w.skillFamily;
  if(k==='Spear')return /polearm|halberd|glaive|hooked/.test(n)||id.endsWith('-pole')?'pole':'spear';
  if(k==='Hand-to-Hand')return 'fist';
  if(k==='Axe')return w.hands===2?'greataxe':'axe';
  if(k==='Short Blade'){
   if(/cleaver/.test(n))return 'cleaver';
   if(/tanto/.test(n))return 'tanto';
   if(/wakizashi/.test(n))return 'wakizashi';
   return /shortsword|short sword|leaf short/.test(n)||id.endsWith('-leaf')?'short':'dagger';
  }
  if(k==='Long Blade'){
   if(/dai[- ]?katana/.test(n))return 'dai';
   if(w.hands===2)return 'great';
   if(/katana/.test(n))return 'katana';
   if(/saber|sabre|machete|dueling/.test(n))return 'curve';
   if(/broadsword/.test(n))return 'broad';
   return 'sword';
  }
  if(k==='Blunt Weapon'){
   if(/staff|sceptre|scepter/.test(n))return 'staff';
   if(/flail/.test(n))return 'flail';
   if(w.hands===2)return 'hammer';
   if(/baton|crowbar|tire iron/.test(n))return 'baton';
   if(/club|cudgel|baseball|golf/.test(n))return 'club';
   return 'mace';
  }
  return null
 }
 function forItem(t){
  if(t?.weapon)return t.weapon.ammoId?null:t.weapon;
  if(t?.id==='MX-D-knife')return {id:t.id,displayName:t.displayName,skillFamily:'Short Blade',hands:1,damageMin:1,damageMax:3,attackRecoveryMs:420,fatigueCost:.65,directionFamily:'dagger'};
  if(t?.id==='MX-D-sword')return {id:t.id,displayName:t.displayName,skillFamily:'Long Blade',hands:1,damageMin:2,damageMax:5,attackRecoveryMs:660,fatigueCost:1.15,directionFamily:'sword'};
  if(t?.id==='MX-D-staff')return {id:t.id,displayName:t.displayName,skillFamily:'Blunt Weapon',hands:2,damageMin:1,damageMax:4,attackRecoveryMs:650,fatigueCost:.85,directionFamily:'staff'};
  return null
 }
 const unarmed=Object.freeze({id:'unarmed',displayName:'Unarmed',skillFamily:'Hand-to-Hand',hands:1,damageMin:1,damageMax:2,attackRecoveryMs:390,fatigueCost:.55,directionFamily:'unarmed'});
 function withStats(w,d){
  const f=family(w);if(!f)return w;
  const min=d?.damageMin??w.damageMin,max=d?.damageMax??w.damageMax;
  return {...w,directionFamily:f,damageMin:min,damageMax:max,reachMeters:profiles[f].reach}
 }
 function range(w,variant){
  const f=family(w);if(!f)return null;
  const i=Number.isInteger(variant)&&variant>=0&&variant<3?variant:0;
  const p=profiles[f],r=p.rows[i],baseMax=Math.max(0,w.damageMax??0),baseMin=Math.max(0,w.damageMin??0);
  // Keep the best charged attack at the original balancing scale. Heavy blows
  // have a low tap floor; poorly matched motions never get a second power bonus.
  const max=baseMax?Math.max(1,Math.round(baseMax*r[1])):0;
  const min=max?Math.min(max,Math.max(1,Math.round(baseMin*r[0]))):0;
  const reach=Math.round((w.directionFamily?(w.reachMeters??p.reach):p.reach)*r[2]*100)/100;
  return {variant:i,kind:kinds[i],min,max,reach}
 }
 function chargeMs(w){return Math.max(240,Math.min(1100,Math.round((w?.attackRecoveryMs??420)*.72)))}
 function best(w){return [0,1,2].map(i=>range(w,i)).filter(Boolean).sort((a,b)=>b.max-a.max||b.min-a.min||b.reach-a.reach||a.variant-b.variant)[0]?.variant??0}
 function choose(x,z,auto,w){return auto?best(w):x&&z?0:x?1:z?2:0}
 function strike(w,intent={variant:0,prepared:1}){
  const r=range(w,intent.variant);if(!r)return null;
  const charge=clamp(intent.prepared??intent.power??1);
  return {...r,charge,damage:Math.round(r.min+(r.max-r.min)*charge)}
 }
 function summary(w){return family(w)?[0,1,2].map(i=>{const a=range(w,i);return names[i]+' '+a.min+'–'+a.max+' ('+a.reach.toFixed(2)+' m)'}).join(' · '):''}
 return Object.freeze({kinds,names,profiles,family,forItem,unarmed,withStats,range,chargeMs,best,choose,strike,summary})
})();


// MC04. Pure skill curves and deterministic damage. No state or random draws here.
const MC04 = (() => {
  const clamp=n=>Math.max(0,Math.min(100,Number.isFinite(n)?n:0));
  const round=n=>Math.round(n*100)/100;
  function tuning(skill) {
    const level=clamp(skill), delta=level-25;
    return {
      level, recovery:1-delta*.0024, cost:1-delta*.0032,
      power:.9+.004*level, pierce:.35*level/100,
      glance:.27-.0025*level, critical:.02+.0013*level,
      spread:.006+.035*(1-level/100), parry:.30+.002*level
    };
  }
  function technique(w,skill){
    if(!w||w.mc04)return w;
    const t=tuning(skill);
    return {...w,mc04:t,attackRecoveryMs:Math.round(w.attackRecoveryMs*t.recovery),
      fatigueCost:round(w.fatigueCost*t.cost)};
  }
  function strike(base,skill,fatigue,roll,perk={}) {
    const t=tuning(skill), tired=Math.max(0,1-fatigue/3);
    const quality=roll<t.glance+tired*.15?'glancing':
      roll>=1-Math.min(.65,t.critical+(perk.crit??0))*(1-tired)?'critical':'normal';
    const factor=quality==='critical'?1.55*(1+(perk.critMult??0)):quality==='glancing'?.55:1;
    return {quality,damage:Math.max(1,Math.round(base*t.power*factor*(1+(perk.damage??0)))),
      pierce:Math.min(.9,t.pierce+(perk.pierce??0)),level:t.level};
  }
  function legacy(alias){
    return alias==='staff'?'Blunt Weapon':alias==='knife'?'Short Blade':
      !alias?'Hand-to-Hand':'Long Blade';
  }
  function label(quality,n){
    if(n<=0)return 'Damage prevented';
    return (quality==='critical'?'Critical hit':quality==='glancing'?'Glancing hit':'Hit')+' · '+n+' damage';
  }
  function describe(k){
    const t=tuning(mi15Skill(k));
    return k+' '+t.level+' · '+Math.round(100*t.power)+'% power · '+
      Math.round(100*t.pierce)+'% armor bypass · '+round(100*t.critical)+'% critical at full fatigue';
  }
  return Object.freeze({tuning,technique,strike,legacy,label,describe});
})();

// Recover a small emergency reserve. Full recovery still requires rest or supplies.
let mc04ReserveOwner=null,mc04ReserveTime=0;
function recoverCombatReserve(dt,now){
  if(mc04ReserveOwner!==s){
    mc04ReserveOwner=s;
    mc04ReserveTime=0;
  }
  if(!s||s.hp<=0||s.fatigue>=3||arsenalPending||arsenalDraw||MC02.guard()||
      keys.has('ShiftLeft')||keys.has('ShiftRight')||now<hitUntil||
      (s.loc==='island'&&mi12Wet(s.x,s.y))){
    mc04ReserveTime=0;
    return;
  }
  mc04ReserveTime+=Math.min(.25,Math.max(0,dt));
  if(mc04ReserveTime>=1.5){
    s.fatigue=Math.min(3,hpDisplay(s.fatigue+.5));
    mc04ReserveTime-=.5;
    updateHUD();
  }
}
