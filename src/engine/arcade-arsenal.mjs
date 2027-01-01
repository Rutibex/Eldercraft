// AR06: purely fictional RPG weapon profiles. Values are game pacing units;
// no real ballistic, mechanical, manufacturing or weapon engineering data.
import {definitions} from '../actors/equipment-index.mjs?v=IT17';
export const roster=Object.freeze(Object.entries(definitions).filter(([,d])=>d.master==='W30').map(([id,d])=>Object.freeze({id,...d})));
const groups={
 pistol:[5,330,850,0,'spark','#ffcf87'],revolver:[4,490,1050,0,'spark','#ffd4a0'],
 rifle:[5,510,1250,0,'spark','#ffd4a0'],shotgun:[3,720,1330,0,'burst','#ffc586'],
 smg:[10,175,990,1,'spark','#ffda91'],heavy:[12,245,1560,1,'burst','#ffaf7e'],
 laser:[8,290,1030,0,'beam','#ff536c'],plasma:[4,690,1250,0,'orb','#7ef6aa'],
 energy:[6,475,1170,0,'wave','#87dafa']
};
const sub={
 pulse:['beam','#a685fb','arPulse'],sonic:['wave','#e4a8ff','arSonic'],electrical:['arc','#8fcfff','arArc'],arc:['arc','#8fcfff','arArc'],particle:['beam','#fff1a6','arParticle'],disintegrator:['wave','#ed84dc','arDisintegrate']
};
function make(row){
 const f=row.opts.form,n=row.name.toLowerCase(),g=groups[f],style=row.opts.style??0;
 const [base,interval,change,auto,fx,color]=g,rapid=/auto|repeater|rotary|machine|support/.test(n);
 const s=Object.entries(sub).find(([k])=>n.startsWith(k))?.[1];
 const action=s?.[0]??fx;
 return Object.freeze({id:row.id,name:row.name,form:f,capacity:Math.max(2,base+(style%3)-1+(rapid?2:0)),cycle:Math.round(interval*(rapid&&!auto ? .7 : 1)*(1+.06*(style%3))),reloadMs:change,
  repeat:!!auto||rapid,effect:action,color:s?.[1]??color,sound:s?.[2]??(f==='laser'?'arLaser':f==='plasma'?'arPlasma':f==='energy'?'arPulse':fx==='burst'?'arBoom':'modernshot'),
  instant:action==='spark'||action==='burst'||action==='beam'||action==='arc',two:row.hands===2});
}
export const profiles=Object.freeze(Object.fromEntries(roster.map(r=>[r.id,make(r)])));
export const profile=x=>profiles[typeof x==='string'?x:x?.templateId??x?.id]??null;
export function readyCount(x){const p=profile(x);return p?x?.metadata?.arReady??p.capacity:0}
export function validItem(x){const p=profile(x),n=x?.metadata?.arReady;return n===undefined||!!p&&Number.isInteger(n)&&n>=0&&n<=p.capacity}
export function spend(x){if(!profile(x)||readyCount(x)<1)return false;x.metadata.arReady=readyCount(x)-1;return true}
export function refill(x){const p=profile(x);if(!p)return false;x.metadata.arReady=p.capacity;return true}
export const effectiveCount=(x,reserve)=>Math.min(readyCount(x),Math.max(0,reserve));
export function gameStats(w,skill=0,focus=false){const p=profile(w);if(!p)return w;return {...w,drawMs:0,fatigueCost:0,attackRecoveryMs:Math.max(100,Math.round(p.cycle*(1-Math.min(.22,Math.max(0,skill)*.0022))/(1+(w.lvPerk?.speed??0)))),mc04:{...w.mc04,spread:(focus?.006:.017)*(1-Math.min(.65,Math.max(0,skill)*.0065))}}}
