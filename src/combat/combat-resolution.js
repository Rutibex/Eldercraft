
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
