/* DP06: a lightweight, non-blocking tutorial. No teleport, kit or quest grant. */
;(()=>{
 let owner=null,start=null,stage=0,shown='',last=0,element=null;
 const cfg=()=>globalThis.MaxxiaDemo.settings();
 const exists=()=>s&&s.flags&&typeof page==='string';
 function toggle(){
  if(!exists())return;
  if(!cfg().hints){MaxxiaDemo.set({hints:true});s.flags.dpGuideStarted=true;s.flags.dpGuideDismissed=false;owner=null;note('Beginner hints enabled.')}
  else if(s.flags.dpGuideStarted&&!s.flags.dpGuideDismissed){s.flags.dpGuideDismissed=true;note('Beginner hints dismissed. Press H to show them again.')}
  else{s.flags.dpGuideStarted=true;s.flags.dpGuideDismissed=false;owner=null;note('Beginner hints enabled.')}
 }
 function frame(time){
  if(!element){element=document.createElement('aside');element.id='dpGuide';element.hidden=true;element.setAttribute('role','status');document.body.append(element)}
  if(!exists()||dpDev()||!cfg().hints||!s.flags.dpGuideStarted||s.flags.dpGuideDismissed){element.hidden=true;return}
  if(owner!==s){owner=s;start=[s.x,s.y];stage=0;shown=''}
  if(stage===0&&Math.hypot(s.x-start[0],s.y-start[1])>=3)stage=1;
  if(stage<=1&&page==='desk')stage=2;
  if(stage===2&&(page==='audience'||page==='exchange'||page==='barter'||page==='hearthBook'||page==='imperialBook'||page==='utSign'))stage=3;
  if(stage===3&&(page==='journalHome'||page==='folio'))stage=4;
  if(page!=='play'||!$('vxDev').hidden){element.hidden=true;return}
  if(time-last<140&&shown)return;last=time;if(Traits.danger()){element.hidden=true;return}
  const tips=[
   ['Welcome to Maxxia','Move with WASD. Look with the mouse, or use arrow keys. Shift runs; Space jumps.'],
   ['Your explorer','Press Tab to open your pack and character windows. Drag items onto the belt.'],
   ['Explore and interact','Aim at a door, plant or person and press E. The world is yours to discover.'],
   ['Keep track of your travels','V opens the local map; M opens the world map. J opens your journal.'],
   ['You are ready','Carry torches into dungeons, use T to rest safely, and visit an inn or guild.']
  ];
  const [title,body]=tips[stage];const key=title+body;
  if(shown!==key){element.innerHTML='<strong>'+esc(title)+'</strong><span>'+esc(body)+'</span><small>F1 · All controls　 H · Dismiss</small>';shown=key}
  element.hidden=false;
 }
 hotkeys.KeyH=toggle;
 const interact=hotkeys.KeyE;
 hotkeys.KeyE=()=>{const out=interact?.();if(owner===s&&stage===2)stage=3;return out};
 globalThis.MaxxiaGuide=Object.freeze({toggle,frame});
})();
