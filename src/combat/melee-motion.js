
// MC06. Each model has its own blade or head dimensions in the 320 x 180 hand layer.
// Each grip is the origin for the weapon, hand, shaft and second-hand socket.
const MC06=(()=>{
 const models={};
 function add(alias,family,length,width,style,two=false,gem=null,metal=null){
   models[alias]=Object.freeze({alias,family,length,width,style,two,gem,metal});
 }
 add('knife','knife',48,5,'dirk');
 add('sword','sword',101,8,'knight');
 add('staff','staff',106,4,'oak',true);
 add('mi03_113','knife',58,6,'leaf');
 add('mi03_114','knife',56,5,'tanto');
 add('mi03_115','staff',110,4,'banded',true);
 add('mi03_116','short',73,6,'short');
 add('mi03_117','short',76,5,'wakizashi');
 add('mi03_118','sword',98,10,'broad');
 add('mi03_119','curve',105,6,'saber');
 add('mi03_120','sword',115,7,'long');
 add('mi03_121','curve',110,5,'katana');
 add('mi03_122','great',134,9,'claymore',true);
 add('mi03_123','great',133,6,'dai',true);
 add('mi03_124','mace',85,14,'flanged');
 add('mi03_125','flail',73,12,'chain',true);
 add('mi03_126','hammer',98,23,'maul',true);
 add('mi03_127','axe',86,22,'beard');
 add('mi03_128','greataxe',106,24,'double',true);
 add('mi17_001','knife',62,7,'razor',false,'ff5161',7);
 add('mi17_002','mace',89,16,'crown',false,'e289ff',8);
 add('mi17_006','staff',97,5,'discord',true,'f857b4',7);
 add('mi17_010','hammer',99,26,'storm',true,'69ecff',5);
 add('mi17_014','great',132,11,'mercy',true,'ffcd66',1);
 add('mi17_016','staff',102,4,'meridian',true,'65ffe7',4);
 add('mi17_022','sword',112,8,'accord',false,'a389ff',7);
 add('unarmed','fist',0,0,'fist');
 // Rest, preparation, extended grip, follow-through. Angles measure clockwise
 // rotation from the upright axis. The fourth coordinate controls depth projection.
 const tracks={
  knife:[[256,143,-39,1],[294,161,-12,.94],[195,110,-61,.72],[174,112,-82,.68]],
  short:[[256,143,-34,1],[283,131,27,.91],[209,119,-57,.87],[144,136,-105,.8]],
  sword:[[254,145,-28,1],[275,108,38,.86],[222,124,-60,.88],[138,142,-111,.84]],
  curve:[[252,145,-34,1],[276,154,45,.84],[228,117,-68,.92],[135,103,-99,.92]],
  great:[[213,125,-24,.92],[250,100,35,.84],[222,133,-56,.85],[120,156,-118,.79]],
  axe:[[255,142,-30,1],[286,96,22,.85],[220,132,-53,.86],[168,160,-89,.78]],
  greataxe:[[216,123,-26,1],[247,82,37,.84],[220,138,-51,.8],[139,161,-103,.77]],
  mace:[[257,143,-26,1],[274,89,18,.8],[213,136,-50,.86],[185,165,-74,.82]],
  hammer:[[218,119,-28,.96],[234,70,22,.78],[208,141,-42,.78],[178,171,-69,.77]],
  spear:[[231,146,-43,.84],[271,163,-34,.68],[160,100,-53,.34],[188,116,-49,.53]],
  pole:[[224,133,-26,1],[266,110,45,.88],[192,113,-67,.85],[106,145,-105,.8]],
  staff:[[219,120,-36,1],[249,148,-20,.92],[194,110,-59,.38],[177,97,-65,.35]],
  flail:[[218,125,-25,1],[261,100,48,.9],[258,139,-65,.91],[131,149,-114,.8]],
  fist:[[258,154,-32,1],[290,166,-18,1],[167,96,-55,.74],[161,93,-66,.72]]
 };
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const smooth=t=>t*t*(3-2*t);
 function pose(model,view,variant=0){
   const f=model.family;
   const [idle,prep,hit,end]=tracks[f];
   const heavy=['great','hammer','greataxe','mace'].includes(f);
   let back=prep,contact=hit,finish=end;
   if(variant===0){
    back=[188,heavy?40:54,7,.91];contact=[175,142,-12,.86];finish=[162,189,-26,.8]
   }else if(variant===1){
    back=[300,116,68,.98];contact=[205,109,-64,.84];finish=[85,131,-114,.82]
   }else{
    back=[267,161,-46,.85];contact=[172,100,-52,.36];finish=[188,118,-49,.54]
   }
   // Each weapon keeps its own weight and reach in the three directional
   // motions. Light blade and fist strikes have shorter, tighter arcs.
   if(f==='knife'||f==='short'){
    if(variant===0){back=[267,88,10,.83];contact=[214,135,-20,.81];finish=[199,161,-40,.74]}
    else if(variant===1){back=[291,135,54,.90];contact=[213,124,-55,.85];finish=[149,145,-100,.76]}
    else{back=[282,160,-30,.92];contact=[177,108,-48,.39];finish=[196,121,-43,.60]}
   }else if(f==='fist'){
    if(variant===0){back=[252,78,7,.95];contact=[189,111,-18,.77];finish=[192,162,-25,.80]}
    else if(variant===1){back=[294,142,38,1];contact=[184,100,-64,.78];finish=[122,123,-94,.77]}
    else{back=prep;contact=hit;finish=end}
   }else if(!['spear','pole','staff'].includes(f)){
    back=mix(back,prep,.21);contact=mix(contact,hit,.18);finish=mix(finish,end,.22);
   }
   if(f==='spear'){
    if(variant===2){back=prep;contact=hit;finish=end}
    else if(variant===0){back=[235,76,14,.76];contact=[180,138,-18,.72];finish=[151,171,-37,.68]}
    else{back=[282,132,62,.78];contact=[188,116,-69,.78];finish=[112,146,-102,.72]}
   }
   else if(f==='pole'&&variant===1){back=prep;contact=hit;finish=end}
   else if(f==='staff'&&variant===2){back=prep;contact=hit;finish=end}
   let grip=idle,lag=0,extension=0;
   const p=view.p??0;
   if(view.state==='windup'){
     const split=heavy?.66:f==='knife'?.42:.57;
     const t=view.preparing?p:split*(view.prepared??0)+(1-split*(view.prepared??0))*p;
     grip=view.preparing?mix(idle,back,smooth(t)):
       t<split?mix(idle,back,smooth(t/split)):mix(back,contact,((t-split)/(1-split))**1.8);
     extension=p*p;lag=Math.sin(p*Math.PI)*(variant===1?-1:1);
   }else if(view.state==='contact'||view.state==='recover'){
     const split=heavy?.36:f==='knife'?.18:.26;
     grip=p<split?mix(contact,finish,1-(1-p/split)**2):mix(finish,idle,smooth((p-split)/(1-split)));
     extension=(1-p)**2;lag=-Math.sin(p*2*Math.PI)*(variant===1?-1:1);
   }else if(view.state==='parry'){
     grip=mix(idle,[212,118,-63,.96],view.parry??1);
   }
   const [x,y,angle,depth]=grip;
   return {x:Math.round(x+(view.x??0)*1.35),y:Math.round(y+(view.y??0)*1.9),
      angle:angle*Math.PI/180,depth,lag,extension,variant,state:view.state};
 }
 return Object.freeze({models:Object.freeze(models),pose});
})();
