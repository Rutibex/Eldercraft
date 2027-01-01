// Original decorative low-poly game props. Solid stylized shells, no functional internals.
import {profile} from '../engine/arcade-arsenal.mjs?v=AR06';
const color=h=>[0,2,4].map(i=>parseInt(h.replace('#','').slice(i,i+2),16)/255),mix=(c,k)=>c.map(x=>Math.max(0,Math.min(1,x*k)));
function bevel(m,q,s,c,b=.25){
 const [x,y,z]=q,[w,h,d]=s; const ring=(dy,k)=>[[-1,-1+b],[-1+b,-1],[1-b,-1],[1,-1+b],[1,1-b],[1-b,1],[-1+b,1],[-1,1-b]].map(([a,v])=>[x+a*w*k,y+dy,z+v*d*k]);
 const rr=[ring(-h,.82),ring(-h+Math.min(h*.25,.025),1),ring(h-Math.min(h*.25,.025),1),ring(h,.82)];
 for(let j=0;j<3;j++)for(let i=0;i<8;i++)m.quad(rr[j][i],rr[j][(i+1)%8],rr[j+1][(i+1)%8],rr[j+1][i],mix(c,j===1?1:1.16));
 for(let i=0;i<8;i++){m.tri([x,y-h,z],rr[0][(i+1)%8],rr[0][i],mix(c,.75));m.tri([x,y+h,z],rr[3][i],rr[3][(i+1)%8],mix(c,1.12))}
}
const hash=s=>Array.from(s).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261)>>>0;
export function modernMesh(m,d){
 const p=profile(Object.keys(d).includes('id')?d.id:'MX-IT12-'+d.name.toLowerCase().replace(/[^a-z0-9]+/g,'-'));
 if(!p)return false;
 const n=d.name.toLowerCase(),f=p.form,v=hash(n),j=d.opts.style??0,short=!p.two,energy=['laser','plasma','energy'].includes(f),
 shell=energy?color(['697b8a','65765f','806e8e','a6a49d'][v%4]):color(['575c60','6e7470','796d62','464e57','747b7a'][v%5]),
 edge=mix(shell,1.27),shadow=mix(shell,.56),trim=color(energy?p.color: ['a58d6b','7c8d92','8b9d99','b69465'][v%4]),
 grip=color(n.includes('old')||n.includes('hunting')||f==='revolver'?'72543c':'34393d'),wood=color('926643');
 const b=(q,s,c,bv)=>bevel(m,q,s,c,bv);
 const length=short?.29+(v%5)*.024:f==='smg'?.42:f==='heavy'?.68:/sniper|precision/.test(n)?.95:/carbine|bullpup/.test(n)?.52:.65+(v%7)*.025;
 const wide=f==='heavy'?.102:energy?.081:f==='shotgun'?.062:.05+(v%3)*.004;
 // Main sculpted exterior body, accent panels, seams and distinctive profile.
 b([0,.15,0],[wide,.18,energy?.073:.056],shell);
 b([0,.02,-.105],[.044,.074,.11],grip);b([0,-.036,-.197],[.05,.055,.024],shadow);
 for(let i=0;i<4;i++)for(const side of [-1,1])m.box([side*.046,.01-i*.02,-.15],[.005,.008,.031],mix(grip,1.26));
 m.torus([0,.092,-.056],.051,.009,shadow,'x',.76,8);
 b([0,.24,.047],[wide*.88,.105,.022],edge);
 if(!short){const stock=n.includes('hunting')||f==='shotgun'||n.includes('old')?wood:shadow;
  b([0,-.052,-.026],[wide*.66,.064,.052],stock);
  if(/bullpup|carbine|compact|smg/.test(n)||f==='smg'){b([0,-.145,-.022],[wide*.79,.096,.058],stock);b([0,-.25,-.028],[wide*.83,.020,.075],edge)}
  else if(energy){b([0,-.20,-.025],[wide*.75,.135,.058],stock,.45);b([0,-.338,-.025],[wide*.82,.027,.069],edge);for(const side of [-1,1])b([side*wide*.76,-.20,-.03],[.012,.092,.031],trim)}
  else {b([0,-.20,-.045],[wide*.86,.142,.069],stock,.4);b([0,-.34,-.046],[wide,.025,.082],edge);b([0,-.12,.014],[wide*.74,.071,.018],mix(stock,1.2));}
 }
 if(f==='revolver'){m.ell([0,.165,0],[.087,.087,.078],edge,10);for(const side of [-1,1]){m.tube([side*.055,.157,0],[side*.091,.157,0],.065,.057,shadow,10);m.torus([side*.091,.157,0],.044,.006,edge,'x',1,10);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;m.ell([side*.096,.157+Math.cos(a)*.034,Math.sin(a)*.038],[.007,.012,.012],trim,6)}}}
 if(energy){
  b([0,length*.63,0],[wide*.60,length*.36,.046],shadow);
  if(f==='laser')b([0,length*.57,0],[wide*1.05,length*.21,.067],shell,.40);
  else if(f==='plasma')m.ell([0,length*.60,0],[wide*1.32,length*.24,.096],shell,10);
  else if(p.effect==='wave'){b([0,length*.60,0],[wide*.85,length*.22,.07],shell,.45);for(let i=0;i<3;i++)m.torus([0,length*(.72+i*.07),0],wide*(.75+i*.17),.017,trim,'y',1,10)}
  else if(p.effect==='arc'){b([0,length*.59,0],[wide*.90,length*.22,.070],shell,.4);for(const s of [-1,1])m.tube([s*wide*.7,length*.69,0],[s*wide*1.12,length*.92,0],.032,.028,edge,8)}
  else{b([0,length*.58,0],[wide*1.05,length*.22,.065],shell,.45);m.ell([0,length*.64,.071],[wide*.59,.063,.033],trim,8)}

  const hue=color(p.color);for(const s of [-1,1]){
   b([s*wide*1.14,length*.58,0],[.023,length*.178,.052],shadow);
   b([s*wide*1.18,length*.58,.004],[.015,length*.133,.038],hue);
   for(let i=0;i<4+(v%4);i++)m.box([s*wide*1.29,length*.43+i*length*.045,.005],[.004,.009,.044],edge);
  }
  if(f==='plasma')for(let i=0;i<3;i++)m.ell([0,length*.39+i*.088,.088],[wide*.72,.036,.052],hue,10);
  if(p.effect==='wave'){m.ell([0,length*.96,0],[wide*1.17,.052,.085],trim,9)}else if(p.effect==='arc'){for(const s of [-1,1])m.ell([s*wide*1.12,length*.95,0],[.037,.062,.040],hue,8);}
  else {b([0,length*.94,0],[wide*.85,.054,.058],edge);m.ell([0,length+.014,0],[wide*.49,.024,.036],hue,8);}
  b([0,.064,.078],[.033,.044,.009],trim);
 }else{
  b([0,length*.66,0],[wide*.56,length*.29,.037],shadow);
  b([0,length*.94,0],[wide*.62,.045,.043],edge);
  // Closed dark accent medallion; the models have no bores or internal mechanisms.
  b([0,length+.001,0],[wide*.38,.008,.025],shadow);
  if(f==='shotgun')b([0,length*.47,-.023],[wide*1.03,.104,.048],wood);
  else if(!short)b([0,length*.48,-.017],[wide*.91,.102,.052],grip);
  if(f==='smg'||f==='heavy'||/auto|assault|military|combat/.test(n)){b([0,.20,-.12],[wide*.76,.072,.096],edge);for(let i=0;i<3;i++)b([0,.20,-.09-i*.04],[wide*.77,.060,.009],shadow);}
  if(f==='heavy'){m.ell([0,length*.63,0],[wide*1.08,length*.21,.083],shell,9);for(const side of [-1,1])b([side*wide*.91,length*.56,0],[.027,.13,.05],edge);if(n.includes('rotary'))for(let i=0;i<5;i++){const a=i*Math.PI*2/5;m.ell([Math.cos(a)*wide*.72,length*.91,Math.sin(a)*wide*.72],[.027,.06,.027],mix(shell,1.3),8)}}

  if(n.includes('double'))for(const s of [-1,1])b([s*.038,length*.73,0],[.03,length*.20,.036],edge);
  if(/sniper|marksman|precision|target|hunting/.test(n)){b([0,.19,.098],[.029,.112,.024],shadow);b([0,.29,.098],[.039,.044,.033],edge);}
  if(/compact|silenced|pocket/.test(n))b([0,length*.86,0],[wide*.77,.079,.054],shadow,.4);
 }
 for(const s of [-1,1]){
  if(f!=='revolver')b([s*wide*.99,.145,.014],[.009,.095,.032],trim);
  if(f!=='revolver')for(let i=0;i<3+(v%3);i++)m.box([s*(wide+.009),.087+i*.029,.014],[.004,.007,.029],shadow);
  for(let i=0;i<2;i++)m.ell([s*(wide+.005),.045+i*.19,.038],[.008,.012,.012],edge,6);
 }
 b([0,length*.86,.055],[.015,.022,.021],energy?trim:edge);
 return true;
}
