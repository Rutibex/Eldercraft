// Single-flight startup controller. No timers, RAF or engine work before world entry.
export function createStartupPolicy(onState=()=>{}){
 let state='title',pending=null;
 const set=v=>{state=v;onState(v)};
 return Object.freeze({state:()=>state,show(v){if(pending||state==='ready'||state==='failed')return false;if(!['title','worlds','continue','creator','options'].includes(v))throw Error('Unknown shell state');set(v);return true;},start(load){if(state==='loading'&&pending)return pending;if(state==='ready'||state==='failed')return Promise.reject(Error('Startup already '+state));set('loading');pending=Promise.resolve().then(load).then(v=>{set('ready');return v;},e=>{set('failed');throw e;});return pending;}});
}
