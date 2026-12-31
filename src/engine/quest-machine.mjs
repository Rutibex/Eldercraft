// GQ01. Declarative, bounded, saveable quest interpreter. No executable content.
// The host substantiates observations and implements effects through durable receipts.
const clone=x=>structuredClone(x), own=(o,k)=>Object.hasOwn(o,k), plain=x=>x&&typeof x==='object'&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===null||Object.getPrototypeOf(Object.getPrototypeOf(x))===null);
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_.,:-]{1,150}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const finite=x=>typeof x==='number'&&Number.isFinite(x), bounded=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const check=(b,m)=>{if(!b)throw Error('GQ: '+m)};
export const EVENTS=Object.freeze(['accept','pulse','timer','visit','talk','choose','inspect','interact','kill','injure','loot','acquire','lose','deliver','use','cast','effect','craft','produce','harvest','place','break','device','enter','exit','escort','rescue','surrender','crime','legal','rank','join','leave','reputation','skill','attribute','level','weather','season','time','child','arrival','read','pay','drop','protect','death','feed','trade']);
export const LOCAL=Object.freeze(['set','inc','clear','enable','disable','reset','timer','stopTimer','random','log','removeLog','reveal','hideMarker','objective','prompt','end','branch','global','setResource']);
export const NATIVE=Object.freeze(['message','reward','pay','give','take','transfer','spawnFoe','removeFoe','restrain','release','team','spawnNpc','moveNpc','hideNpc','restoreNpc','removeNpc','muteNpc','dialog','removeDialog','rumor','playSound','playSong','playVideo','cast','disease','cure','teleport','repute','legal','crime','guards','train','child','placeItem','permanent','worldUpdate','addQuestor','dropQuestor','face','dropFace','escrow','returnEscrow','protect','follow','unfollow','useDevice','reserveSite','initiateFaction']);
const validOp=new Set([...LOCAL,...NATIVE]), events=new Set(EVENTS);
function json(v,depth=0){
 check(depth<22,'object depth');
 if(v===null||typeof v==='boolean'||finite(v)||typeof v==='string'&&v.length<=8192)return;
 if(Array.isArray(v)){check(v.length<=150000,'array capacity');for(const x of v)json(x,depth+1);return;}
 check(plain(v),'plain JSON value');check(Object.keys(v).length<=150000,'object capacity');for(const [k,x] of Object.entries(v)){check(k.length<=180&&!['__proto__','constructor','prototype'].includes(k),'invalid key');json(x,depth+1)}
}
function refWalk(v,refs){
 if(Array.isArray(v)){v.forEach(x=>refWalk(x,refs));return}
 if(!plain(v))return;
 if(own(v,'ref')){check(Object.keys(v).length===1&&refs.has(v.ref),'unknown resource '+v.ref);return}
 for(const x of Object.values(v))refWalk(x,refs)
}
const primitive=x=>x===null||['string','number','boolean'].includes(typeof x);
export const hash=(value,seed=2166136261)=>{let h=seed>>>0;for(const c of String(value))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h}
function conditionValid(c,refs,depth=0){
 check(depth<14&&plain(c),'condition tree');
 const keys=Object.keys(c);check(keys.length===1,'condition must have one operator');
 const k=keys[0],v=c[k];
 if(['all','any'].includes(k)){check(Array.isArray(v)&&v.length>0&&v.length<=32,'Boolean operands');v.forEach(x=>conditionValid(x,refs,depth+1));return}
 if(k==='not'){conditionValid(v,refs,depth+1);return}
 if(k==='flag'||k==='task'||k==='global'||k==='bound'){check(key(v),'condition symbol');if(k==='bound')check(refs.has(v),'unbound resource');return}
 if(['eq','ne','lt','lte','gt','gte','contains'].includes(k)){check(Array.isArray(v)&&v.length===2,'comparison operands');v.forEach(x=>refWalk(x,refs));return}
 check(false,'unknown condition '+k);
}
export function validateTemplate(t){
 json(t);check(plain(t)&&key(t.id)&&bounded(t.version??1,1,999)&&typeof t.name==='string'&&t.name.length>0&&t.name.length<=120,'template identity');
 const resources=t.resources||{};check(plain(resources)&&Object.keys(resources).length<=64,'resource table');
 const refs=new Set(Object.keys(resources));for(const [k,r] of Object.entries(resources)){check(key(k)&&plain(r)&&key(r.kind),'resource declaration');check(['person','place','item','actor','device','faction','clock','number','text','voxel'].includes(r.kind),'resource kind');refWalk(r,refs)}
 const tasks=t.tasks;check(Array.isArray(tasks)&&tasks.length>0&&tasks.length<=128,'task list');const ids=new Set(tasks.map(x=>x.id));check(ids.size===tasks.length,'duplicate task');
 for(const q of tasks){check(key(q.id)&&events.has(q.on??'pulse'),'task/event');check(Array.isArray(q.do)&&q.do.length<=64,'action list');
  if(q.where){check(plain(q.where),'where map');refWalk(q.where,refs)}
  if(q.when)conditionValid(q.when,refs);if(q.after){check(Array.isArray(q.after)&&q.after.every(x=>ids.has(x)&&x!==q.id),'task prerequisites')}
  if(q.repeat!==undefined)check(q.repeat===true||bounded(q.repeat,1,10000),'repeat bound');
  if(q.disabled!==undefined)check(typeof q.disabled==='boolean','disabled flag');
  for(const a of q.do){check(plain(a)&&validOp.has(a.op),'unknown action');refWalk(a,refs);if(['enable','disable','reset'].includes(a.op))check(ids.has(a.task),'unknown task '+a.task);if(a.op==='end')check(['success','failed','abandoned','expired'].includes(a.status),'terminal outcome');if(a.op==='random')check(Array.isArray(a.choices)&&a.choices.length>0&&a.choices.length<=64,'choice pool');if(a.op==='timer')check(key(a.name)&&finite(a.minutes)&&a.minutes>=0&&a.minutes<=525600,'timer bounds')}
 }
 if(t.deadline!==undefined)check(finite(t.deadline)&&t.deadline>0&&t.deadline<=525600,'deadline');
 if(t.reward!==undefined)json(t.reward);
 if(t.repeatable!==undefined)check(typeof t.repeatable==='boolean','repeatable');
 if(t.cooldown!==undefined)check(bounded(t.cooldown,0,525600),'cooldown');
 return t
}
export function createState(world='world'){check(key(world),'world identity');return {version:1,world,clock:0,next:1,instances:{},globals:{},receipts:{},tracked:null,history:[],flags:{},visited:{},sites:{},overlays:{}}}
export function validateState(s,templates=null){
 json(s);check(plain(s)&&s.version===1&&key(s.world)&&finite(s.clock)&&s.clock>=0&&bounded(s.next,1,1000000000),'state');
 for(const k of ['instances','globals','receipts','flags','visited','sites','overlays'])check(plain(s[k]),'missing '+k);
 check(Array.isArray(s.history)&&s.history.length<=4096&&Object.keys(s.instances).length<=4096&&Object.keys(s.receipts).length<=150000&&Object.keys(s.sites).length<=512,'state capacity');
 check(s.tracked===null||own(s.instances,s.tracked),'tracking');
 const resources=new Set();let active=0;
 for(const [k,q] of Object.entries(s.instances)){
  check(key(k)&&q.id===k&&key(q.template)&&bounded(q.version,1,999)&&['active','success','failed','abandoned','expired'].includes(q.status),'quest record');
  check(plain(q.bindings)&&plain(q.flags)&&plain(q.tasks)&&plain(q.timers)&&Array.isArray(q.log)&&q.log.length<=512&&Array.isArray(q.pending)&&q.pending.length<=128,'quest runtime');
  check(finite(q.started)&&q.started>=0&&q.started<=s.clock&&finite(q.due)&&q.due>=q.started&&bounded(q.seq,0,100000000),'quest clock');
  if(q.status==='active'){active++;for(const r of Object.values(q.bindings)){if(r?.exclusive&&r.id){check(!resources.has(r.id),'duplicate exclusive resource');resources.add(r.id)}}}
  else check(finite(q.ended)&&q.ended>=q.started&&q.ended<=s.clock,'terminal time');
  for(const a of Object.values(q.tasks))check(plain(a)&&bounded(a.count,0,1000000)&&typeof a.enabled==='boolean','task state');
  for(const a of Object.values(q.timers))check(plain(a)&&finite(a.at)&&a.at>=0&&finite(a.interval)&&a.interval>=0&&bounded(a.left,0,10000),'timer');
  if(templates){const t=templates.get(q.template);check(t&&q.version===(t.version??1),'quest content revision');check(Object.keys(q.tasks).length===t.tasks.length&&t.tasks.every(x=>own(q.tasks,x.id)),'task identity');check(Object.keys(q.bindings).length===Object.keys(t.resources||{}).length,'resource count');for(const [r,d] of Object.entries(t.resources||{}))check(plain(q.bindings[r])&&q.bindings[r].kind===d.kind&&typeof q.bindings[r].id==='string','binding identity')}
 }
 check(active<=96,'active quest limit');return true
}
function same(a,b){if(primitive(a)&&primitive(b))return a===b;return JSON.stringify(a)===JSON.stringify(b)}
function get(v,path){let x=v;for(const k of String(path).split('.')){if(!key(k)||x===null||typeof x!=='object'||!own(x,k))return null;x=x[k]}return x??null}
function value(v,q,s,e){
 if(!plain(v))return Array.isArray(v)?v.map(x=>value(x,q,s,e)):v
 if(own(v,'ref'))return q.bindings[v.ref]?.id??null;
 if(Object.keys(v).length===1&&own(v,'resource'))return get(q.bindings,v.resource);
 if(Object.keys(v).length===1&&own(v,'flag'))return get(q.flags,v.flag);
 if(Object.keys(v).length===1&&own(v,'global'))return get(s.globals,v.global);
 if(Object.keys(v).length===1&&own(v,'event'))return get(e,v.event);
 return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,value(x,q,s,e)]))
}
function evaluate(c,q,s,e){
 if(!c)return true;const [k,v]=Object.entries(c)[0],val=x=>value(x,q,s,e)
 if(k==='all')return v.every(x=>evaluate(x,q,s,e));if(k==='any')return v.some(x=>evaluate(x,q,s,e));if(k==='not')return !evaluate(v,q,s,e);
 if(k==='flag')return !!q.flags[v];if(k==='task')return !!q.tasks[v]?.count;if(k==='global')return !!s.globals[v];if(k==='bound')return !!q.bindings[v]?.id;
 const [a,b]=v.map(val);return k==='eq'?same(a,b):k==='ne'?!same(a,b):k==='lt'?a<b:k==='lte'?a<=b:k==='gt'?a>b:k==='gte'?a>=b:k==='contains'&&(Array.isArray(a)||typeof a==='string')?a.includes(b):false;
}
const interpolate=(t,q)=>String(t??'').replace(/\{([\w.:-]+)\}/g,(a,k)=>{const r=q.bindings[k];return r?.name??r?.id??(own(q.flags,k)?String(q.flags[k]):a)});
const log=(q,s,text)=>{q.log.push({time:s.clock,text:interpolate(text,q)});if(q.log.length>512)q.log.shift()}
export class QuestMachine{
 constructor(definitions,state=createState(),host={}){
  this.templates=new Map();for(const d of definitions){validateTemplate(d);check(!this.templates.has(d.id),'duplicate template');this.templates.set(d.id,clone(d))}
  this.state=state;validateState(state,this.templates);this.host=host;this.busy=false;
 }
 eligibility(id,context={}){
  const t=this.templates.get(id);if(!t)return false;
  const list=Object.values(this.state.instances).filter(q=>q.template===id);
  if(list.some(q=>q.status==='active'&&(!t.concurrent||same(q.bindings.giver?.id,context.giver?.id))))return false;
  if(t.repeatable!==true&&list.length)return false;
  if(list.some(q=>q.ended!==undefined&&this.state.clock-q.ended<(t.cooldown??0)&&same(q.bindings.giver?.id,context.giver?.id)))return false;
  if(t.requires?.length&&!t.requires.every(k=>Object.values(this.state.instances).some(q=>q.template===k&&q.status==='success')))return false;
  return this.host.eligible?.(t,context)!==false
 }
 offers(context={}){return [...this.templates.values()].filter(t=>this.eligibility(t.id,context))}
 accept(id,context={}){
  if(!this.eligibility(id,context))throw Error('GQ: offer unavailable');
  const t=this.templates.get(id),s=this.state;
  check(Object.values(s.instances).filter(q=>q.status==='active').length<96,'active limit');check(Object.keys(s.instances).length<4096,'history limit');
  const used=new Set(Object.values(s.instances).filter(q=>q.status==='active').flatMap(q=>Object.values(q.bindings).filter(r=>r.exclusive).map(r=>r.id)));
  const qid='q'+s.next, bindings={};
  // Binding must be deterministic and may fail without starting the quest.
  for(const [name,d] of Object.entries(t.resources||{})){
   const r=this.host.bind?.(name,d,{...context,id:qid,bindings,used,template:t})??(d.id?{id:d.id,name:d.name||d.id,kind:d.kind}:null);
   check(plain(r)&&key(r.id)&&r.kind===d.kind,'no suitable '+name);
   const b={...r,exclusive:d.exclusive===true};if(b.exclusive){check(!used.has(b.id),'resource reserved');used.add(b.id)}
   json(b);bindings[name]=b
  }
  check(this.host.commitBindings?.(bindings,{id:qid,template:t,context})!==false,'resource placement refused');
  s.next++;const q={id:qid,template:id,version:t.version??1,status:'active',started:s.clock,due:s.clock+(t.deadline??525600),seq:0,bindings,flags:{},tasks:Object.fromEntries(t.tasks.map(a=>[a.id,{enabled:!a.disabled,count:0}])),timers:{},log:[],pending:[],marker:null,objective:'',choice:null,seed:hash(id+':'+qid+':'+s.world)};
  s.instances[qid]=q;log(q,s,t.accept||t.name);if(!s.tracked)s.tracked=qid;this.dispatch({type:'accept',quest:qid});return q
 }
 emit(type,payload={}){check(events.has(type),'unknown event '+type);json(payload);return this.dispatch({...payload,type})}
 advance(minute){
  check(finite(minute)&&minute>=0,'invalid game clock');const s=this.state;if(minute<s.clock)return false;s.clock=minute;
  for(const q of Object.values(s.instances)){
   if(q.status!=='active')continue;
   if(minute>=q.due){this.finish(q,'expired','The deadline passed.');continue}
   for(const [name,t] of Object.entries(q.timers)){
    if(!t.left||t.at>minute)continue;
    let n=0;while(t.left&&t.at<=minute&&n++<32&&q.status==='active'){
     const at=t.at;t.left--;if(t.interval>0)t.at+=t.interval;else t.left=0;
     this.dispatch({type:'timer',quest:q.id,name,at});
     if(q.timers[name]!==t)break
    }
   }
  }
  this.dispatch({type:'pulse'});return true
 }
 finish(q,status,text){
  if(q.status!=='active')return false;q.status=status;q.ended=this.state.clock;q.choice=null;q.marker=null;
  log(q,this.state,text||status);
  this.state.history.push({id:q.id,template:q.template,status,time:q.ended});if(this.state.history.length>4096)this.state.history.shift();
  if(this.state.tracked===q.id)this.state.tracked=null;return true
 }
 abandon(id){const q=this.state.instances[id];return q?this.finish(q,'abandoned','Contract abandoned.'):false}
 choose(id,choice){const q=this.state.instances[id];if(q?.status!=='active'||!q.choice?.options.some(r=>r.id===choice))return false;q.choice=null;this.dispatch({type:'choose',quest:id,choice});return true}
 track(id){if(id!==null&&this.state.instances[id]?.status!=='active')return false;this.state.tracked=id;return true}
 dispatch(event){
  if(this.busy)return false;this.busy=true;
  let changed=false;
  try{
   const s=this.state;
   for(const q of Object.values(s.instances)){
    if(q.status!=='active'||event.quest&&event.quest!==q.id)continue;
    if(s.clock>=q.due){changed=this.finish(q,'expired','The deadline passed.')||changed;continue}
    if(q.pending.length){const n=q.pending.length;if(!this.flush(q)){if(q.pending.length<n)changed=true;continue}changed=true}
    const template=this.templates.get(q.template);let queue=[event];let rounds=0;
    while(queue.length&&q.status==='active'&&rounds++<64){
     const e=queue.shift();let fired=false;
     for(const task of template.tasks){
      const st=q.tasks[task.id];if(!st.enabled||st.count>= (task.repeat===true?1000000:task.repeat??1)|| (task.on??'pulse')!==e.type||!task.after?.every?.(id=>q.tasks[id]?.count) && task.after)continue;
      if(task.where&&!Object.entries(task.where).every(([k,v])=>same(get(e,k),value(v,q,s,e))))continue;
      if(!evaluate(task.when,q,s,e))continue;
      st.count++;fired=true;changed=true;
      // Ordered outbox: local state and native actions share receipt order. A
      // blocked action is retained, not erased or retried as a fresh payment.
      for(const a of task.do){q.pending.push({id:q.id+':'+(++q.seq),action:value(a,q,s,e)});}
      check(q.pending.length<=128,'outbox capacity');if(!this.flush(q))break;
      if(q.status!=='active')break;
     }
     if(q.pending.length)break;
     if(fired&&e.type!=='pulse')queue.push({type:'pulse'});
     else if(fired&&e.type==='pulse'&&template.tasks.some(t=>t.on==='pulse'&&!t.repeat&&q.tasks[t.id].count===0))queue.push({type:'pulse'})
    }
   }
  }finally{this.busy=false}
  return changed
 }
 flush(q){
  const s=this.state;
  while(q.pending.length){
   const {id,action:a}=q.pending[0];
   if(!own(s.receipts,id)){
    if(LOCAL.includes(a.op)){this.local(q,a);s.receipts[id]=true}
    else {const ok=this.host.effect?.(a,q,id,s);if(ok!==true)return false;s.receipts[id]=true}
   }
   q.pending.shift();
  }
  return true
 }
 local(q,a){
  const s=this.state,x=a.name??a.flag;
  switch(a.op){
   case 'set':case 'branch':check(key(x),'flag');q.flags[x]=a.value??true;break;
   case 'inc':check(key(x)&&finite(a.amount??1),'increment');q.flags[x]=(finite(q.flags[x])?q.flags[x]:0)+(a.amount??1);break;
   case 'clear':check(key(x),'flag');delete q.flags[x];break;
   case 'enable':case 'disable':q.tasks[a.task].enabled=a.op==='enable';break;
   case 'reset':q.tasks[a.task].count=0;q.tasks[a.task].enabled=true;break;
   case 'timer':q.timers[a.name]={at:s.clock+a.minutes,interval:Math.max(0,a.interval??0),left:Math.min(10000,Math.max(1,a.count??1))};break;
   case 'stopTimer':delete q.timers[a.name];break;
   case 'random':check(key(x),'random target');q.seed=hash(q.seq,q.seed);q.flags[x]=a.choices[q.seed%a.choices.length];break;
   case 'global':check(key(x),'global flag');s.globals[x]=a.value??true;break;
   case 'setResource':check(own(q.bindings,x)&&plain(a.value)&&key(a.value.id)&&q.bindings[x].kind===a.value.kind,'binding update');q.bindings[x]=a.value;break;
   case 'log':log(q,s,a.text);break;
   case 'removeLog':q.log=q.log.filter(r=>r.text!==a.text);break;
   case 'objective':q.objective=interpolate(a.text,q);if(a.marker!==undefined)q.marker=a.marker;break;
   case 'reveal':q.marker=a.target;break;
   case 'hideMarker':q.marker=null;break;
   case 'prompt':check(Array.isArray(a.options)&&a.options.length>0&&a.options.length<=12&&a.options.every(x=>key(x.id)&&typeof x.label==='string'),'prompt');q.choice={text:interpolate(a.text,q),options:a.options};break;
   case 'end':this.finish(q,a.status,a.text);break;
   default:throw Error('unknown local action')
  }
 }
}
