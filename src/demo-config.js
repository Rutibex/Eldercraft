/* DP01: public mode, UI preferences and explicit development switch. */
;(()=> {
 const key='maxxia-demo-ui-v1';
 let data={developer:false,scale:100,hints:true,desk:'classic'};
 try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved && typeof saved==='object'){
  data={developer:saved.developer===true,scale:[85,100,115,130].includes(saved.scale)?saved.scale:100,hints:saved.hints!==false,desk:saved.desk==='compact'?'compact':'classic'};
 }}catch{}
 function apply(){document.body.dataset.developer=String(data.developer);document.body.dataset.desk=data.desk;
  document.documentElement.style.setProperty('--dp-scale',String(data.scale/100));
  const toggle=document.getElementById('devToggle'), dashboard=document.getElementById('vxDev');
  if(toggle)toggle.hidden=!(data.developer&&document.body.dataset.ready==='true');
  if(!data.developer&&dashboard){dashboard.hidden=true;if(toggle)toggle.textContent='DEV';}
  try{localStorage.setItem(key,JSON.stringify(data))}catch{}
 }
 function set(patch){data={...data,...patch};apply();document.dispatchEvent(new Event('maxxia-developerchange'));return {...data}}
 globalThis.MaxxiaDemo=Object.freeze({developer:()=>data.developer,settings:()=>({...data}),set,apply});
 apply();
})();
