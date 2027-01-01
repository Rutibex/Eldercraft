
// MC02. Input owns only transient intentions. The arsenal owns costs and damage.
function meleeDeadline(start, duration, impact) {
  return Math.max(impact, start + duration);
}
const MC02 = (() => {
  const bufferMs = 150;
  let queued = null, mouseGuard = false, drawingWith = null;
  const active = () => !!s && s.hp > 0 && page === 'play' &&
    $('vxDev').hidden && !$('workDialog').open && !$('rpgDialog').open && !document.hidden;
  const guard = () => mouseGuard || keys.has('KeyB');
  const deadline = () => Math.max(hitUntil, arsenalReadyAt, arsenalPending?.readyAt ?? 0);
  function clear() {
    Field.clear();AR06.clear();
    MC07.release();
    queued = null;
    mouseGuard = false;
    drawingWith = null;
  }
  function interrupt() {
    clear();
    keys.delete('KeyB');
    if (arsenalDraw) cancelArsenal(false);
  }
  function defend(mouse, down) {
    if (mouse) mouseGuard = down;
    if (!down){MC07.edge(guard());return}
    queued = null;
    if (arsenalDraw) {
      cancelArsenal(false);
      note('Draw cancelled.');return;
    }
    MC07.edge(true);
  }
  function execute(spell, source) {
    if (arsenalDraw && !spell) return;
    performAttack(spell);
    if (arsenalDraw) drawingWith = source;
  }
  function press(spell = false, source = 'keyboard') {
    if (!active()) return;
    if(!spell)AR06.autoPress(source);
    if (!spell && guard()) {
      MC07.bash();
      return;
    }
    const now = Math.floor(performance.now()), ready = deadline();
    if (now < ready || arsenalPending) {
      if (ready - now > bufferMs) return;
      queued = {spell,source,ready,uid:slotUID('weapon'),loc:s.loc,
        selected:s.spell,readied:s.ready,bow:!spell && !!weaponDefinition()?.ammoId && !AR06.profile(weaponDefinition())};
      MC01.publish('buffer',{source:'player',kind:spell?'spell':'attack',weapon:queued.uid});
      return;
    }
    queued = null;
    execute(spell,source);
  }
  function release(source) {
    AR06.release(source);
    if (queued?.bow && queued.source === source) queued = null;
    if (!arsenalDraw || drawingWith !== source) return;
    const a = arsenalDraw, w = weaponDefinition();
    if (!active() || !s.ready || !w?.ammoId || a.uid !== slotUID('weapon') ||
        a.loc !== s.loc || a.revision !== s.inventoryState.revision ||
        Math.floor(performance.now()) - a.started < w.drawMs) {
      cancelArsenal(false);
      if (active()) note('Draw cancelled.');
      return;
    }
    drawingWith = null;
    performAttack(false);
    if (arsenalDraw) cancelArsenal(false);
  }
  function tick() {
    AR06.tick();
    if (!queued) return;
    const q = queued, now = Math.floor(performance.now());
    if (!active() || now > q.ready + bufferMs || q.loc !== s.loc ||
        q.uid !== slotUID('weapon') || q.readied !== s.ready ||
        (q.spell ? q.selected !== s.spell : guard())) {
      queued = null;
      return;
    }
    if (arsenalPending || now < deadline() || now < q.ready) return;
    queued = null;
    execute(q.spell,q.source);
  }
  return Object.freeze({press,release,guard,defend,tick,active,clear,interrupt});
})();

// Direct calls from fixtures and scripted actions share the same weapon rules.
function attack(spell=false) { return performAttack(spell); }
