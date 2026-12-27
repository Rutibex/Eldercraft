/** MU01: offline SoundFont-backed musical director. All files are local.
 User interaction starts WebAudio; a failed synth never delays game startup. */
import {MusicDirector} from './director.mjs';
const here=new URL('../../assets/music/',import.meta.url),key='maxxia-music-v1';
let pref={enabled:true,volume:65};
try{const v=JSON.parse(localStorage.getItem(key)||'null');if(v)pref={enabled:v.enabled!==false,volume:Number.isFinite(v.volume)?Math.max(0,Math.min(100,v.volume)):65}}catch{}
let audio=null,gain=null,synth=null,sequencer=null,director=null,init=null,requested={mode:'title',region:'any'},status='Waiting to start',playing=null,playingMood=null,loading=null,error=null,token=0,timer=null,gestureSeen=false,previousMood='title';
const time=()=>performance.now(),url=n=>new URL(n,here);
function fade(to,seconds=.5){if(!audio||!gain)return;to=Math.max(0,Math.min(1,to));const now=audio.currentTime;try{gain.gain.cancelAndHoldAtTime(now)}catch{gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now)}gain.gain.linearRampToValueAtTime(to,now+seconds)}
const level=()=>pref.enabled&&!document.hidden?(pref.volume/100)*(playingMood==='combat'?.58:playingMood==='title'?.85:1):0;
async function get(name){const r=await fetch(url(name));if(!r.ok)throw Error('Soundtrack resource unavailable: '+name);return r}
function report(e){error=String(e?.message||e);status='Music unavailable';fade(0,.15);console.warn('Maxxia music:',error);}
async function ensure(){
 if(init)return init;if(!pref.enabled||!gestureSeen)return null;
 init=(async()=>{
  const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)throw Error('Web Audio is not supported.');
  audio=new C();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination);
  // Called synchronously from a trusted click/key event before any network wait.
  await audio.resume();
  const [mod,score,bank]=await Promise.all([import('./vendor/lib.mjs'),get('score.json').then(r=>r.json()),get('FluidR3Mono_GM.sf3').then(r=>r.arrayBuffer())]);
  if(!audio.audioWorklet)throw Error('AudioWorklet is unavailable. Run the included local server.');
  await audio.audioWorklet.addModule(new URL('./vendor/spessasynth_processor.min.js',import.meta.url));
  synth=new mod.WorkletSynthesizer(audio,{eventsEnabled:false,decodedSampleBudget:64*1024*1024});
  synth.connect(gain);await synth.isReady;
  await synth.soundBankManager.addSoundBank(bank,'fluidr3mono');
  synth.setSystemParameter('voiceCap',96);synth.setSystemParameter('gain',1.8);
  sequencer=new mod.Sequencer(synth);sequencer.loopCount=0;sequencer.autoNextSong=false;
  director=new MusicDirector(score.tracks);
  previousMood=director.update(requested,time());
  sequencer.eventHandler.addEvent('songChange','maxxia-start',event=>{
   if(!loading||loading.token!==token||(event.midiData?.fileName&&event.midiData.fileName!==loading.track.file))return;
   playing=loading.track;playingMood=loading.mood;loading=null;status='Playing';
   if(!pref.enabled||document.hidden){sequencer.pause();fade(0,.08);return}
   sequencer.loopCount=0;sequencer.autoNextSong=false;sequencer.play();fade(level(),playingMood==='combat'?.18:1.4);
  });
  sequencer.eventHandler.addEvent('songEnded','maxxia-next',()=>{if(!loading&&pref.enabled){playing=null;playingMood=null;schedule(false,true)}});
  sequencer.eventHandler.addEvent('midiError','maxxia-error',e=>{loading=null;report(e?.message||'MIDI could not be decoded')});
  status='Ready';
  if(pref.enabled)schedule(true);return true;
 })().catch(e=>{report(e);return false});
 return init;
}
function schedule(immediate=false,force=false){
 if(!director||!sequencer||!pref.enabled||document.hidden)return;
 const mood=director.mood;
 if(mood==='death'){token++;loading=null;clearTimeout(timer);fade(0,.6);setTimeout(()=>{if(director.mood==='death'){sequencer.pause();synth.stopAll(false);playing=null;playingMood=null}},650);return}
 if(loading&&loading.mood===mood&&!force)return;
 if(playing&&playingMood===mood&&!force&&!immediate)return;
 const next=director.choose();if(!next)return;
 const id=++token;clearTimeout(timer);loading={track:next,mood,token:id};status='Loading '+next.title;
 const switchDelay=playing?(mood==='combat'?150:650):0;
 fade(0,switchDelay/1000);
 // Start fetching immediately; wait only for the audible fade.
 const file=get('tracks/'+next.file).then(r=>r.arrayBuffer());
 timer=setTimeout(async()=>{
  try{
   const binary=await file;if(id!==token||!pref.enabled||document.hidden)return;
   sequencer.pause();synth.stopAll(true);playing=null;playingMood=null;
   sequencer.loadNewSongList([{binary,fileName:next.file}]);
  }catch(e){if(id===token){loading=null;report(e)}}
 },switchDelay);
 file.catch(()=>{}); // a later cancelled fetch must not be unhandled.
}
function scene(input){
 if(!input||input.mode==='menu')return;
 requested=input;
 if(!director)return;
 const next=director.update(input,time()),old=previousMood;previousMood=next;
 if(next==='death'){if(old!==next)schedule(true);return}
 if(director.interrupt(old,next)){schedule(true);return}
 if(!playing&&!loading&&pref.enabled&&!error)schedule(false);
}
function gesture(){gestureSeen=true;if(!pref.enabled)return;if(audio?.state==='suspended')audio.resume().catch(()=>{});ensure()}
function configure(p){
 const old=pref.enabled;pref={enabled:p.enabled===undefined?pref.enabled:!!p.enabled,volume:Number.isFinite(p.volume)?Math.max(0,Math.min(100,p.volume)):pref.volume};
 try{localStorage.setItem(key,JSON.stringify(pref))}catch{}
 if(!pref.enabled){token++;loading=null;clearTimeout(timer);fade(0,.15);sequencer?.pause();status='Music off'}
 else if(!old){gestureSeen=true;if(sequencer){audio.resume().catch(()=>{});if(playing&&playingMood===director.mood){sequencer.play();fade(level(),.6);status='Playing'}else schedule(true,true)}else ensure()}
 else fade(level(),.2);
 return {...pref};
}
document.addEventListener('pointerdown',gesture,true);
document.addEventListener('keydown',gesture,true);
document.addEventListener('visibilitychange',()=>{
 if(!sequencer)return;
 if(document.hidden){token++;loading=null;clearTimeout(timer);fade(0,.08);sequencer.pause()}
 else if(pref.enabled){audio.resume().catch(()=>{});if(playing&&playingMood===director.mood){sequencer.play();fade(level(),.65)}else schedule(true,true)}
});
window.MaxxiaMusic=Object.freeze({settings:()=>({...pref}),configure,scene,skip:()=>schedule(true,true),state:()=>({status,error,track:playing?.title||null,mood:director?.mood||requested.mode}),start:gesture});
