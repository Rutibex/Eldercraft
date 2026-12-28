// AD02–04. Reusable native, collision-bearing facade profiles. Each state
// contains wall, trim and (where appropriate) separate transparent glazing.
// IDs encode components; saves and workers require no custom mesh files.
export const AD_NATIVE=['grass','dirt','sand','gravel','clay','granite','limestone','sandstone','ore_rock','brick','masonry','plaster','timber','planks','flagstone','tile','thatch','shingles','slate','glass','ice','rubble'];
const N=48,START=120000;
export const AD_FORMS=['post','brace','rib','resin','rivet','buttress','inlay','panel','cornice','plinth','sill','lintel','crossWindow','gothicWindow','roundWindow','hiveWindow','petalWindow','industrialWindow','slitWindow','shutterWindow','louverWindow','eave','bracket','baluster'];
const slot=m=>typeof m==='number'?m+24:AD_NATIVE.indexOf(m);
const value=m=>m>=24?m-24:AD_NATIVE[m];
export function adId(form,wall,trim,rot=0){const f=AD_FORMS.indexOf(form),a=slot(wall),b=slot(trim);if(f<0||a<0||b<0||a>=N||b>=N)throw Error('Unknown AD material or form '+[form,wall,trim]);return START+((f*N+a)*N+b)*4+((rot%4+4)%4)}
export function adRecord(id){if(!Number.isInteger(id)||id<START||id>=START+AD_FORMS.length*N*N*4)return null;let k=id-START,r=k%4;k=Math.floor(k/4);const b=k%N,a=Math.floor(k/N)%N,f=Math.floor(k/(N*N));if(a>=AD_NATIVE.length&&a<24||b>=AD_NATIVE.length&&b<24)return null;return {form:AD_FORMS[f],wall:value(a),trim:value(b),r,window:AD_FORMS[f].endsWith('Window')}}
export const AD_STYLES=Object.freeze({
 heartlands:{trim:'timber',window:'crossWindow',upright:'post',motif:'brace',band:'cornice'},
 mycoria:{trim:7,window:'petalWindow',upright:'rib',motif:'resin',band:'sill'},
 gloamweald:{trim:8,window:'roundWindow',upright:'rib',motif:'brace',band:'cornice'},
 rustlands:{trim:23,window:'industrialWindow',upright:'rivet',motif:'panel',band:'cornice'},
 ironspine:{trim:'limestone',window:'slitWindow',upright:'buttress',motif:'inlay',band:'plinth'},
 saurath:{trim:22,window:'louverWindow',upright:'buttress',motif:'inlay',band:'cornice'},
 amber:{trim:13,window:'hiveWindow',upright:'resin',motif:'rib',band:'sill'},
 sepulchral:{trim:'limestone',window:'gothicWindow',upright:'buttress',motif:'inlay',band:'cornice'},
 pale:{trim:'timber',window:'shutterWindow',upright:'post',motif:'brace',band:'cornice'},
 isles:{trim:20,window:'louverWindow',upright:'post',motif:'panel',band:'sill'},
 violet:{trim:16,window:'hiveWindow',upright:'inlay',motif:'rib',band:'cornice'},
 aether:{trim:19,window:'gothicWindow',upright:'rib',motif:'inlay',band:'cornice'}
});
export const adStyle=p=>AD_STYLES[p]??AD_STYLES.heartlands;
export function adSpecs(form){
 const out=[],p=(poly,z0,z1,role='trim')=>{const a=[];for(const v of poly)if(!a.length||v[0]!==a.at(-1)[0]||v[1]!==a.at(-1)[1])a.push(v);if(a.length>1&&a[0][0]===a.at(-1)[0]&&a[0][1]===a.at(-1)[1])a.pop();if(a.length>=3&&Math.abs(a.reduce((s,v,i)=>s+v[0]*a[(i+1)%a.length][1]-v[1]*a[(i+1)%a.length][0],0))>1e-6)out.push({poly:a,z0,z1,role})},b=(x,y,X,Y,z0=.76,z1=1,role='trim')=>p([[x,y],[X,y],[X,Y],[x,Y]],z0,z1,role);
 const profiles={crossWindow:[[0,0],[.13,0],[.13,.35],[.87,.35],[.87,0],[1,0]],gothicWindow:[[0,0],[.12,0],[.12,.32],[.62,.32],[.94,0],[1,0]],roundWindow:[[0,0],[.12,0],[.12,.15],[.30,.36],[.70,.36],[.88,.15],[.88,0],[1,0]],hiveWindow:[[0,0],[.10,0],[.29,.37],[.71,.37],[.90,0],[1,0]],petalWindow:[[0,0],[.10,0],[.25,.25],[.43,.38],[.64,.30],[.90,0],[1,0]],industrialWindow:[[0,0],[.16,0],[.16,.40],[.84,.40],[.84,0],[1,0]],slitWindow:[[0,0],[.14,0],[.14,.16],[.80,.16],[.93,0],[1,0]],shutterWindow:[[0,0],[.13,0],[.13,.25],[.87,.25],[.87,0],[1,0]],louverWindow:[[0,0],[.15,0],[.15,.37],[.85,.37],[.85,0],[1,0]]};
 if(profiles[form]){
  const a=profiles[form];for(let i=1;i<a.length;i++){const [y,l]=a[i-1],[Y,L]=a[i];if(Y===y)continue;
   if(!l&&!L){b(0,y,1,Y,0,.76,'wall');b(0,y,1,Y,.76,.90);continue}
   p([[0,y],[.5-l,y],[.5-L,Y],[0,Y]],0,.76,'wall');p([[.5+l,y],[1,y],[1,Y],[.5+L,Y]],0,.76,'wall');
   p([[.5-l,y],[.5+l,y],[.5+L,Y],[.5-L,Y]],.42,.48,'glass');
   const r=Math.min(.075,l),R=Math.min(.075,L);
   p([[.5-l-r,y],[.5-l+r,y],[.5-L+R,Y],[.5-L-R,Y]],.76,.96);
   p([[.5+l-r,y],[.5+l+r,y],[.5+L+R,Y],[.5+L-R,Y]],.76,.96)
  }
  if(['crossWindow','industrialWindow','gothicWindow','shutterWindow'].includes(form)){b(.475,.16,.525,form==='gothicWindow'?.78:.84,.76,.94);if(form!=='gothicWindow')b(.22,.47,.78,.53,.60,.75)}
  if(form==='louverWindow')for(let y=.29;y<.8;y+=.16)b(.18,y,.82,y+.045,.60,.74);
  if(form==='shutterWindow'){b(.03,.13,.20,.87,.76,1);b(.80,.13,.97,.87,.76,1)}
  return out
 }
 if(!['eave','bracket','baluster'].includes(form))b(0,0,1,1,0,.76,'wall');
 switch(form){
  case 'post':b(.08,0,.25,1);b(.75,0,.92,1);break;
  case 'brace':p([[.03,0],[.20,0],[.97,.80],[.97,1],[.80,1],[.03,.20]],.76,1);break;
  case 'rib':p([[.06,0],[.34,0],[.24,.50],[.03,.50]],.76,1);p([[.03,.50],[.24,.50],[.42,1],[.13,1]],.76,1);p([[.66,0],[.94,0],[.97,.50],[.76,.50]],.76,1);p([[.76,.50],[.97,.50],[.87,1],[.58,1]],.76,1);break;
  case 'resin':p([[.08,.25],[.5,.04],[.92,.25],[.92,.75],[.5,.96],[.08,.75]],.76,.96);break;
  case 'rivet':b(.10,0,.90,1,.76,.85);for(const x of [.15,.79])for(const y of [.12,.76])b(x,y,x+.06,y+.10,.85,1);break;
  case 'buttress':p([[.14,0],[.86,0],[.72,.78],[.65,1],[.35,1],[.28,.78]],.76,1);break;
  case 'inlay':p([[.50,.05],[.88,.5],[.50,.95],[.12,.5]],.76,.94);break;
  case 'panel':b(.07,.08,.93,.15);b(.07,.85,.93,.92);b(.07,.15,.15,.85);b(.85,.15,.93,.85);break;
  case 'cornice':b(0,.12,1,.28,.76,.90);b(0,.28,1,.56,.76,1);b(0,.56,1,.70,.76,.90);break;
  case 'plinth':b(0,0,1,.53,.76,1);b(0,.53,1,.67,.76,.90);break;
  case 'sill':b(0,.66,1,.84,.76,1);b(.10,.84,.90,.94,.76,.90);break;
  case 'lintel':b(0,.05,1,.24,.76,1);b(.06,.24,.94,.35,.76,.90);break;
  case 'eave':b(0,.05,1,.20,0,1);b(0,.20,1,.32,.45,1);break;
  case 'bracket':p([[.12,.1],[.88,.1],[.88,.9],[.12,.9]],.0,.30);p([[.24,.1],[.76,.1],[.76,.9],[.24,.9]],.30,.62);break;
  case 'baluster':b(0,.78,1,.94,.28,.72);b(.15,.10,.30,.78,.37,.63);b(.70,.10,.85,.78,.37,.63);break;
 }
 return out
}
