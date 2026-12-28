// MC01. Runtime only. No game state references are retained by the journal.
function createCombatDirector(location = () => null, capacity = 256) {
  if (!Number.isSafeInteger(capacity) || capacity < 1) throw RangeError('capacity');
  const listeners = new Set(), history = [];
  let serial = 0, sequence = 0, failures = 0, session = 0, current = null;
  let objects = new WeakMap(), pending = [];
  const actor = id => id === 'debug:player' ? 'player' : id ?? null;
  function reset() {
    session++; serial = sequence = failures = 0;
    history.length = pending.length = 0;
    current = null;
    objects = new WeakMap();
  }
  function publish(type, data = {}) {
    const e = Object.freeze({
      version: 1, session, sequence: ++sequence, location: location(), type,
      action: data.action ?? current?.action ?? null,
      kind: data.kind ?? current?.kind ?? null,
      source: actor(data.source), target: actor(data.target),
      token: data.token ?? null, tick: data.tick ?? null,
      outcome: data.outcome ?? null, element: data.element ?? null,
      quality: data.quality ?? (type==="result" ? current?.quality : null) ?? null,
      damage: data.damage ?? null, raw: data.raw ?? null,
      ...(data.reaction?{reaction:data.reaction,displacement:data.displacement}:{}),
      region: data.region ?? null, blocked: data.blocked ?? null,
      ...(current?.point&&(!current.aimId||!data.target||current.aimId===data.target)?{point:current.point}:{}),
      weapon: data.weapon ?? current?.weapon ?? null,
      ...(type==='strike-profile'?{direction:data.direction,charge:data.charge,rawDamage:data.rawDamage,range:data.range,reach:data.reach}:{})
    });
    history.push(e);
    if (history.length > capacity) history.shift();
    if (listeners.size) {
      pending.push(e);
      if (pending.length === 1) Promise.resolve().then(() => {
        const batch = pending;
        pending = [];
        for (const item of batch) for (const fn of [...listeners]) {
          try { fn(item); } catch { failures++; }
        }
      });
    }
    return e;
  }
  function begin(kind, weapon = null, object = null) {
    const ctx = {action:'player:'+ ++serial, kind, weapon};
    if (object) objects.set(object,ctx);
    publish('start',{...ctx,source:'player'});
    return ctx;
  }
  function run(ctx, fn) {
    const previous = current;
    current = ctx;
    try { return fn(); } finally { current = previous; }
  }
  function cancel(object) {
    const ctx = objects.get(object);
    if (!ctx) return;
    objects.delete(object);
    publish('cancel',{...ctx,source:'player'});
  }
  function launch(p) {
    const ctx = current ?? begin(p.magic ? 'magic' : 'bow',p.source);
    objects.set(p,ctx);
    publish('launch',{...ctx,source:'player'});
    return p;
  }
  function aim(hit,ctx=current){
    if(!ctx||!Array.isArray(hit?.point)||hit.point.length!==3||!hit.point.every(Number.isFinite))return;
    ctx.point=Object.freeze(hit.point.slice());ctx.aimId=hit.id;
  }
  function contact(p,target,wall=false) {
    const ctx = objects.get(p);
    objects.delete(p);
    aim({id:target,point:[p.x,p.y,p.z]},ctx);
    if(wall&&ctx)run(ctx,()=>publish('result',{source:'player',outcome:'blocked',damage:0}));
    publish('impact',{...ctx,source:'player',target,outcome:target?'contact':'miss'});
    return ctx;
  }
  function result(source,target,damage,dead,details={}) {
    publish('result',{source,target,damage,outcome:damage?'hit':'prevented',...details});
    if (dead) publish('death',{source,target});
  }
  function incoming(source,hp,damage,defense) {
    damage=MS.protect(damage);const remaining = Math.max(0,hpDisplay(hp-damage));
    result(source,'player',Math.max(0,hp-remaining),hp>0&&!remaining,
      {region:defense?.region,blocked:!!(defense?.blocked||defense?.parried),raw:defense?.raw});
    return remaining;
  }
  function group(token) {
    return current?.action ?? token?.match(/^(.+:action:\d+)/)?.[1] ?? token;
  }
  function quality(value) { if(current)current.quality=value; }
  function receipt(r) {
    publish('result',{...r,action:group(r.token),outcome:r.reason});
  }
  function observe(e) {
    if (!['tell','impact','cancel','death','status'].includes(e.type)) return;
    const subject = e.type==='death'||e.type==='status';
    publish(e.type==='tell'?'start':e.type,{
      action:group(e.token),token:e.token,tick:e.tick,kind:e.key,
      source:subject?null:e.id,target:subject?e.id:e.target
    });
  }
  const api = Object.freeze({
    history:()=>history.slice(), errors:()=>failures,
    subscribe(fn) {
      if(typeof fn!=='function') throw TypeError('listener');
      listeners.add(fn);
      return ()=>listeners.delete(fn);
    }
  });
  return Object.freeze({api,reset,publish,begin,run,cancel,launch,contact,result,
    aim,incoming,receipt,observe,quality,context:object=>objects.get(object)});
}
const MC01 = createCombatDirector(()=>s?.loc??null);
globalThis.MaxxiaCombat = MC01.api;
