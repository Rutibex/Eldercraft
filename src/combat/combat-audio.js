// MC11. Procedural mono voices and authored creature samples share a stereo bus.
const MC11=(()=>{
 const rate=24000,TAU=2*Math.PI;
 // seconds, noise band, noise gain, attack, resonances [Hz, amplitude, decay, final ratio, delay]
 const patches={
  kindle:[.48,950,.47,.025,[[95,.33,.18,.47],[180,.13,.1,.62]]],
  crystal:[.67,4100,.12,.013,[[988,.15,.21,1],[1480,.09,.18,1,.034],[1976,.08,.24,1,.07]]],
  spark03:[.29,6100,.31,.003,[[165,.21,.12,.25],[688,.09,.07,.22]]],
  weave:[.54,1300,.07,.08,[[220,.22,.24,1.5],[329,.17,.21,1.5,.028]]],
  collapse03:[.39,820,.34,.006,[[152,.38,.14,.21],[80,.32,.16,.5]]],
  spent03:[.3,3400,.09,.01,[[310,.18,.14,.32]]],
  mend:[.72,2300,.055,.11,[[392,.24,.18,1],[493.88,.2,.18,1,.084],[587.33,.21,.19,1,.159],[784,.12,.15,1,.22]]],
  veil:[.63,980,.28,.09,[[330,.19,.2,.5],[495,.11,.24,.5,.076]]],
  spark:[.31,6800,.5,.003,[[685,.19,.085,.26],[1170,.14,.038,.55,.04],[2320,.1,.05,.39,.08]]],
  light:[.18,4600,.38,.052,[[760,.065,.06,.23,.03]]],
  swing:[.28,2200,.53,.086,[[405,.085,.095,.21,.036]]],
  heavy:[.39,1000,.66,.126,[[178,.19,.116,.26,.055],[74,.11,.09,.55,.12]]],
  fist:[.16,880,.45,.04,[[205,.16,.05,.28]]],
  arEmpty:[.12,3200,.15,.003,[[790,.15,.035,.8]]],
  arReload:[.36,2600,.16,.008,[[610,.15,.08,.7],[880,.18,.05,.65,.18]]],
  arReady:[.14,3900,.10,.004,[[880,.15,.05,1.1]]],
  arBoom:[.30,3400,.56,.006,[[95,.40,.14,.45],[240,.18,.10,.28]]],
  arLaser:[.23,3500,.10,.003,[[1560,.32,.12,.22],[720,.16,.06,.4]]],
  arPlasma:[.38,1200,.21,.012,[[255,.32,.12,2.1],[410,.14,.11,.4]]],
  arPulse:[.22,2400,.12,.004,[[740,.26,.08,.5],[480,.21,.13,1.2]]],
  arSonic:[.37,1400,.09,.014,[[540,.21,.13,.73],[640,.18,.12,1.18]]],
  arArc:[.28,7600,.27,.004,[[2150,.12,.06,.5],[1180,.14,.09,1.3]]],
  arParticle:[.20,5200,.15,.003,[[2200,.23,.07,.38],[330,.19,.10,.7]]],
  arDisintegrate:[.48,1400,.20,.009,[[800,.22,.17,.3],[400,.16,.17,.4]]],
  modernshot:[.21,6100,.85,.001,[[131,.54,.05,.40],[63,.35,.08,.5]]],
  modernpulse:[.28,2300,.30,.004,[[430,.43,.10,.25],[720,.16,.084,.20]]],
  modernburst:[.51,1160,.82,.003,[[77,.48,.20,.40],[145,.18,.12,.47]]],
  bow:[.43,5000,.27,.006,[[212,.31,.072,.63],[426,.16,.074,.65],[637,.08,.045,.66],[112,.3,.045,.42]]],
  flesh:[.27,2700,.48,.002,[[148,.6,.056,.23],[76,.26,.08,.64],[280,.18,.024,.22,.018]]],
  stone:[.34,4800,.62,.001,[[186,.41,.052,.57],[1250,.18,.03,.94],[1860,.13,.029,.93,.046],[1330,.11,.028,.91,.091]]],
  metal:[.58,6400,.37,.002,[[155,.4,.045,.42],[726,.22,.145,.99],[1791,.16,.116,.997],[3082,.09,.087,.98]]],
  magic:[.66,3700,.18,.024,[[378,.27,.18,1.97],[569,.18,.16,1.98],[1129,.12,.13,1.51,.08]]],
  fire:[.47,1300,.71,.017,[[114,.5,.093,.36],[62,.18,.14,.65]]],
  ice:[.6,6900,.32,.001,[[1500,.17,.125,.93],[2380,.16,.098,.99,.014],[3390,.12,.111,.96,.041],[180,.29,.055,.42]]],
  windup:[.32,1350,.37,.105,[[185,.23,.115,2.1],[361,.12,.084,1.9,.05]]],
  hurt:[.29,740,.42,.004,[[109,.66,.078,.37],[67,.27,.07,.7]]],
  block:[.32,1750,.56,.001,[[106,.62,.069,.63],[282,.29,.048,.91],[690,.14,.065,.98]]],
  parry:[.49,6200,.31,.001,[[1190,.26,.108,.99],[1930,.19,.096,.99],[2650,.12,.102,1],[167,.4,.036,.28]]],
  perfect:[.83,6400,.28,.001,[[157,.51,.061,.29],[984,.24,.21,1],[1480,.23,.18,1,.028],[2472,.14,.124,1,.054]]],
  guardBreak:[.62,2100,.68,.004,[[205,.43,.15,.21],[90,.46,.119,.45,.061],[708,.19,.1,.46,.034],[382,.2,.08,.36,.13]]],
  bash:[.33,930,.73,.008,[[145,.6,.058,.29],[72,.42,.082,.56],[313,.18,.039,.81]]],
  fall:[.46,850,.58,.014,[[95,.41,.086,.4],[65,.24,.12,.68,.09]]],
  step:[.14,830,.36,.009,[[90,.26,.038,.53]]]
 };
 function synth(key){
  const [length,hz,amount,rise,modes]=patches[key],out=new Float32Array(Math.ceil(rate*length));
  let seed=3521+hz,low=0,base=0;
  const phases=modes.map(()=>0),sweep=['light','heavy','swing','windup','fist'].includes(key);
  for(let i=0;i<out.length;i++){
   const t=i/rate,u=t/length;
   seed=(Math.imul(1664525,seed)+1013904223)>>>0;
   const noise=seed/2147483648-1,band=hz*(sweep?1.3-u:.98);
   low+=(noise-low)*(1-Math.exp(-TAU*band/rate));base+=(low-base)*.052;
   const env=Math.min(1,t/rise)*Math.exp(-Math.max(0,t-rise)*(sweep?6:10)/length);
   let v=(low-base)*amount*env*1.8;
   for(let j=0;j<modes.length;j++){
    const [freq,gain,decay,to,delay=0]=modes[j],a=t-delay;
    if(a<0)continue;
    phases[j]+=TAU*freq*(to+(1-to)*Math.exp(-a/(decay*.7)))/rate;
    v+=Math.sin(phases[j])*gain*Math.exp(-a/decay)*Math.min(1,a/.002);
   }
   out[i]=Math.tanh(v*1.3)*Math.min(1,(length-t)*70);
  }
  return out;
 }
 function spatial(ear,p,blocked=false,stereo=true){
  if(!p)return {pan:0,gain:1,hz:16000};
  const x=p[0]-ear.x,y=p[1]-ear.y,z=p[2]-ear.z,d=Math.hypot(x,y,z);
  const side=(z*Math.cos(ear.a)-x*Math.sin(ear.a))/Math.max(.01,Math.hypot(x,z));
  const rear=Math.max(0,-(x*Math.cos(ear.a)+z*Math.sin(ear.a))/Math.max(.01,d));
  return {pan:stereo?.9*side:0,gain:Math.max(0,1-d/24)/(1+.14*Math.max(0,d-1))*(blocked?.35:1)*(1-.13*rear),
   hz:blocked?940:Math.max(2400,15500/(1+.095*d+1.6*rear))};
 }
 function family(f){
  return ['hammer','great','greataxe','axe','mace','flail'].includes(f)?'heavy':
   ['knife','short'].includes(f)?'light':f==='fist'?'fist':'swing';
 }
 function route(e,t){
  if(e.type==='start'&&e.source!=='player')return 'windup';
  if(e.type==='impact'&&e.source!=='player'){
   if(['bow','sling','throw','tailshot'].includes(e.kind))return 'bow';
   if(['firebolt','breath_fire'].includes(e.kind))return 'fire';
   if(['frostbolt','shockbolt','breath_frost'].includes(e.kind))return 'ice';
   if(['cloud','beam','root','drain','gaze','venom','web'].includes(e.kind))return 'magic';
   if(['maul','maul-second','shieldbash','pounce'].includes(e.kind))return 'heavy';
   if(e.kind==='basic')return 'light';
  }
  if(e.type==='defense')return ({perfect:'perfect',parry:'parry',deflect:'parry',block:'block',timed:'block',break:'guardBreak',shatter:'guardBreak',bash:'bash',guardCrush:'guardBreak'})[e.outcome]??null;
  if(e.type!=='result'||e.target==='player'||['miss','invalid','spectral-floor'].includes(e.outcome))return null;
  const fx=MC10.effect(e,t,true);
  return ({blood:'flesh',ichor:'flesh',dust:'stone',stone:'stone',spark:'metal',fire:'fire',magic:'magic',ice:'ice'})[fx]??null;
 }
 const voices=new Set(),cache=new Map(),recent=new Map();
 let bus,world,loc,serial=0,last=0;
 function stop(v){voices.delete(v);try{v.src.stop()}catch{}}
 function silence(){for(const v of voices)stop(v);recent.clear();serial++}
 function sync(){
  if(s!==world||s?.loc!==loc){silence();world=s;loc=s?.loc}
 }
 function enable(){
  if(!settings.sound)return false;
  try{
   const C=window.AudioContext||window.webkitAudioContext;
   if(!C)return false;
   audio??=new C();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   if(!audio.createStereoPanner||!audio.createDynamicsCompressor)return false;
   if(!bus){
    bus=audio.createGain();const limit=audio.createDynamicsCompressor();
    limit.threshold.value=-12;limit.ratio.value=5;limit.attack.value=.003;limit.release.value=.13;
    bus.connect(limit);limit.connect(audio.destination);
   }
   bus.gain.value=(settings.combatVolume??75)/100;
   return audio.state!=='closed';
  }catch{return false}
 }
 function place(v,first){
  const p=v.p,ear=p?{x:s.x,y:cameraY(),z:s.y,a:s.a}:null;
  if(p&&first){
   const o=[ear.x,ear.y,ear.z],d=Math.hypot(...p.map((x,i)=>x-o[i]));
   if(d>=24)return false;
   v.blocked=d>.2&&!MC03.clear(o,p.map((x,i)=>x+(o[i]-x)*.1/d));
  }
  const m=spatial(ear,p,v.blocked,settings.stereo!==false);
  for(const [a,value] of [[v.vol.gain,v.level*m.gain],[v.pan.pan,m.pan],[v.filter.frequency,m.hz]]){
   if(first)a.value=value;else a.setTargetAtTime(value,audio.currentTime,.024);
  }
  return true;
 }
 function play(buffer,p,level,priority){
  if(!buffer||!settings.sound||document.hidden||audio.state!=='running')return;
  if(voices.size>=16){
   const victim=[...voices].reduce((a,b)=>a.priority<=b.priority?a:b);
   if(victim.priority>priority)return;
   stop(victim);
  }
  const src=audio.createBufferSource(),v={src,p,priority,level,filter:audio.createBiquadFilter(),pan:audio.createStereoPanner(),vol:audio.createGain()};
  if(!place(v,true))return;
  src.buffer=buffer;src.playbackRate.value=1+((++play.count%7)-3)*.012;
  src.connect(v.filter);v.filter.connect(v.pan);v.pan.connect(v.vol);v.vol.connect(bus);
  src.onended=()=>{voices.delete(v);v.vol.disconnect()};
  src.start();voices.add(v);
 }
 play.count=0;
 function allowed(k,ms){
  const now=performance.now();if(now-(recent.get(k)??-Infinity)<ms)return false;
  if(recent.size>128)recent.delete(recent.keys().next().value);
  recent.set(k,now);return true;
 }
 function sound(key,p=null,level=.64,priority=2){
  if(!settings.sound||!patches[key]||settings.combatVolume===0)return;
  sync();if(!allowed(key+(p?':'+Math.round(p[0])+':'+Math.round(p[2]):''),42)||!enable())return;
  let b=cache.get(key);
  if(!b){const pcm=synth(key);b=audio.createBuffer(1,pcm.length,rate);b.getChannelData(0).set(pcm);cache.set(key,b)}
  play(b,p,level,priority);
 }
 function locate(id){
  if(!id||id==='player')return {};
  const state=MB05.state(),a=state?.instances[id]??state?.corpses[id];
  const d=a?null:MB01.legacyDefinitions.find(x=>x.alias===id);
  const t=MB01.catalogue.byId[a?.templateId??d?.templateId];
  const pos=a?.position??(d?MB01.project(s,id)?.position:null);
  return {t,p:pos?[pos.x,pos.y+(t?.stats.heightM??1)*.55,pos.z]:null};
 }
 async function creature(id,key,url){
  if(!settings.sound||!url||!s||settings.combatVolume===0||document.hidden)return;
  sync();
  const {p}=locate(id);
  if(!p||!allowed(id+key,key==='move'?395:230)||!enable())return;
  const stamp=serial,at=performance.now();
  try{
   let b=cache.get(url);
   if(!b){
    if(cache.size>=96){const old=[...cache.keys()].find(k=>!patches[k]);if(old)cache.delete(old)}
    b=fetch(url).then(r=>r.arrayBuffer()).then(bytes=>audio.decodeAudioData(bytes));
    cache.set(url,b);
   }
   const decoded=await b;
   if(stamp!==serial||s!==world||s?.loc!==loc||page!=='play'||performance.now()-at>350)return;
   play(decoded,p,key==='move'?.24:.54,key==='move'?0:1);
  }catch{cache.delete(url)}
 }
 function event(e){
  if(!settings.sound||!s||e.location!==s.loc||page!=='play')return;
  const legacy=e.type==='start'?e.source:e.target;
  if((legacy==='rat'||legacy?.startsWith('reagent:'))&&
     (e.type==='start'||e.type==='death'||e.type==='result'&&e.damage>0)){
   const def=MB01.legacyDefinitions.find(d=>d.alias===legacy);
   if(def)MB05.playCue(legacy,e.type==='start'?'attack':e.type==='death'?'death':'hurt',def.templateId);
  }
  if(!['result','defense','start','impact'].includes(e.type))return;
  const source=e.type==='impact'||e.type==='start'||e.type==='defense'&&e.source!=='player';
  const {p,t}=locate(source?e.source:e.target);
  const key=route(e,t);if(!key)return;
  const priority=e.type==='defense'||e.target==='player'?3:2;
  if((e.type==='start'||e.type==='impact')&&(!p||e.target!=='player'))return;
  const point=e.type==='defense'&&e.outcome!=='guardCrush'?null:e.point??p;
  sound(key,point,e.type==='impact'?.41:e.quality==='critical'?.9:e.quality==='glancing'?.4:key==='windup'?.53:.68,priority);
 }
 function tick(now){
  sync();
  if(!settings.sound||document.hidden){if(voices.size)silence();return}
  if(!voices.size||now-last<32)return;
  last=now;for(const v of voices)if(v.p)place(v,false);
 }
 function cue(key){
  if(['hit','windup','parry','block','perfect','bash','guardBreak'].includes(key))return;
  if(key==='swing')key=family(MC06.models[s.equipped]?.family??(slotUID('weapon')?'sword':'fist'));
  sound(({spell:'magic',footstep:'step'})[key]??key,null,key==='footstep'?.31:.62);
 }
 MC01.api.subscribe(event);
 return {sound,tick,enable,silence,creature,cue,synth,rate,spatial,route,family,keys:Object.keys(patches)};
})();
