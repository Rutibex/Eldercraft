// OPT02: policy decisions independent of browser/WebGL for deterministic tests.
export function executionMode({hidden=false,freezing=false,nativeModal=false,developer=false,playing=false,veyr=false}={}){
 return hidden?'hidden':freezing||nativeModal?'frozen':developer?'developer':playing&&veyr?'play':'menu';
}
export class ExecutionPolicy{
 constructor({paintInterval=160}={}){this.mode=null;this.paintInterval=paintInterval;this.nextPaint=-Infinity;this.dirty=true;this.snapshot=false;this.transitions=0;}
 transition(mode){if(mode===this.mode)return false;this.mode=mode;this.transitions++;this.nextPaint=-Infinity;this.invalidate();return true;}
 invalidate(){this.dirty=true;}
 diagnosticDue(now,visible=this.mode==='developer'){if(!visible||this.mode==='hidden'||this.mode==='frozen'||now<this.nextPaint)return false;this.nextPaint=now+this.paintInterval;return true;}
 plan({activeWork=false,magicPending=false,busy=false,streamPending=false,contextLost=false,changed=false}={}){
 const frozen=this.mode==='hidden'||this.mode==='frozen',live=this.mode==='play'||this.mode==='developer';
 // Native work and expiring temporary geometry keep progressing in RPG menus.
 const simulate=!frozen&&(live||activeWork||magicPending);
 const render=!frozen&&!contextLost&&(live||simulate||busy||streamPending||changed||this.dirty||!this.snapshot);
 return {frozen,simulate,render,stream:!frozen&&(render||contextLost||busy),capture:!live&&render,diagnostics:this.mode==='developer'};
 }
 presented(captured){this.snapshot=!!captured;this.dirty=false;}
}
export function writeText(node,value){const text=String(value);if(node.textContent===text)return false;node.textContent=text;return true;}
export function writeProp(node,key,value){if(node[key]===value)return false;node[key]=value;return true;}
