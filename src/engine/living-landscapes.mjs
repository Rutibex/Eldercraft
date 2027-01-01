// BL01/04–08: original data-driven province-local biomes.
// Terrain, flora and aquatic habitat share one deterministic field; no borrowed assets.
import {coordinateHash,noise,SEA} from './imperial-terrain.mjs';
import {ECO_VARIANTS,speciesFor} from './living-wilds-flora.mjs?v=LW07A';
import {PROVINCES} from './imperial-provinces.mjs?v=BL09';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,U=4294967296;
const row=(name,shape,amp,flatten,soil,rock,tint,form,trees,habitat,cover,life,foliage=null)=>({name,shape,amp,flatten,soil,rock,tint,form,trees,habitat,cover,life,foliage});
// surface materials 1–8 are all native sculptable elevation materials.
const data=[
[
row('Golden meadows','meadow',5,.50,1,7,[1.12,1.08,.76],'oak',.10,'meadow',.95,1.25),
row('Oak parkland','rolling',9,.13,1,7,[.95,1.12,.88],'oak',.70,'woodland',.80,1.15),
row('Rolling downs','downs',14,.27,1,7,[1.08,1.05,.83],'broad',.19,'meadow',.80,1.16),
row('Flowered chalk hills','chalk',17,.13,1,7,[1.12,1.13,1.04],'broad',.23,'meadow',1.22,1.10),
row('Willow floodplains','wetland',4,.57,1,7,[.83,1.12,.75],'willow',.45,'wet',1.1,1.24),
row('Great lake country','lake',10,.22,1,6,[.86,1.02,1.02],'pine',.49,'woodland',.92,1.2)],
[
row('Colossal mushroom forests','hummock',9,.12,2,7,[1.1,.77,1.20],'giantfungus',.81,'fungal',1.2,1.12),
row('Luminous blue fungal groves','pinnacles',10,.16,5,6,[.76,.92,1.4],'giantfungus',.60,'fungal',1.3,1.0,11),
row('Puffball steppes','meadow',6,.49,2,7,[.98,1.07,.83],'puffball',.43,'fungal',1.3,1.12),
row('Spore marshes','wetland',5,.50,5,7,[.75,.98,.78],'mushroom',.43,'wet',1.22,1.18),
row('Shelf-fungus hills','terrace',18,.10,2,7,[1.15,.82,.90],'shelf fungus',.68,'fungal',1.03,.94),
row('Crimson mycelial wilds','fracture',14,.14,2,6,[1.38,.66,.76],'giantfungus',.51,'fungal',1.10,.9,1)],
[
row('Ancient redwood forest','rolling',9,.08,1,6,[.67,.90,.75],'redwood',.94,'woodland',1.02,1.08),
row('Silver birch groves','downs',10,.13,1,7,[1.03,1.16,1.08],'birch',.71,'woodland',.95,1.16),
row('Twilight thickets','hummock',7,.12,1,6,[.60,.85,.76],'weeping',.91,'woodland',1.2,1.1),
row('Mossy ravines','fracture',25,.03,1,6,[.72,1.12,.76],'redwood',.54,'woodland',1.1,.92),
row('Spirit pools','wetland',6,.39,5,6,[.82,1.02,1.24],'willow',.39,'wet',1.23,1.15),
row('Petrified woodland','pinnacles',17,.08,4,7,[.85,.87,.9],'petrified',.49,'rock',.45,.65)],
[
row('Red mesas','terrace',32,.06,8,8,[1.35,.73,.56],'acacia',.13,'arid',.27,.60),
row('Salt pans','salt',4,.67,3,7,[1.42,1.32,1.17],'none',.0,'arid',.13,.31),
row('Ochre badlands','fracture',24,.09,3,8,[1.19,.90,.62],'cactus',.22,'arid',.51,.64),
row('Industrial ash wastes','ash',11,.26,4,6,[.63,.62,.66],'dead',.11,'rock',.25,.45),
row('Oil marshes','wetland',5,.47,5,8,[.72,.65,.58],'dead',.22,'wet',.55,.6),
row('Ironstone canyons','canyon',32,.04,8,8,[1.12,.74,.65],'cactus',.13,'rock',.28,.49)],
[
row('Alpine pine valleys','rolling',12,.16,1,6,[.79,.97,.90],'pine',.68,'woodland',.78,1.16),
row('Basalt highlands','pinnacles',27,.05,6,6,[.71,.75,.82],'pine',.19,'rock',.22,.68),
row('Scree slopes','ridge',25,.03,4,6,[.94,.94,1.02],'none',.0,'rock',.23,.56),
row('Volcanic calderas','caldera',35,.06,6,6,[.64,.56,.56],'dead',.05,'rock',.13,.40),
row('Obsidian wastes','fracture',21,.16,6,6,[.51,.49,.62],'petrified',.12,'rock',.21,.45),
row('Geothermal basins','wetland',9,.32,5,6,[1.05,1.08,.70],'pine',.23,'wet',.84,.82)],
[
row('Towering tropical rainforest','hummock',13,.11,1,7,[.70,1.17,.65],'jungle giant',.92,'woodland',1.30,1.2),
row('Bamboo jungle','rolling',6,.30,1,7,[1.01,1.13,.57],'bamboo',.98,'woodland',1.15,1.1),
row('Mangrove delta','wetland',4,.62,5,7,[.78,.98,.65],'mangrove',.59,'wet',1.24,1.3),
row('Giant fern savanna','meadow',9,.44,1,7,[1.16,1.14,.66],'acacia',.18,'meadow',1.32,1.12),
row('Flooded lotus forest','lake',5,.47,5,7,[.72,1.18,.84],'willow',.50,'wet',1.33,1.20),
row('Limestone karst','pinnacles',33,.05,7,7,[1.12,1.16,.85],'jungle',.46,'rock',.76,.95)],
[
row('Golden grasslands','meadow',6,.43,1,8,[1.42,1.12,.53],'acacia',.15,'meadow',1.28,1.14),
row('Resin forests','hummock',10,.12,3,8,[1.39,.90,.48],'hivewood',.75,'woodland',.97,1.15),
row('Honeycomb escarpments','terrace',22,.12,8,8,[1.33,.92,.56],'hivewood',.25,'rock',.42,.73),
row('Termite spires','pinnacles',35,.06,3,8,[1.26,.83,.51],'spire',.52,'arid',.38,1.03),
row('Amber wetlands','wetland',4,.52,5,8,[1.15,1.03,.55],'hivewood',.36,'wet',1.18,1.08),
row('Flowering insect prairie','downs',10,.40,1,8,[1.43,1.18,.71],'broad',.13,'meadow',1.42,1.3)],
[
row('Grey moors','meadow',8,.40,4,7,[.78,.77,.82],'dead',.07,'scrub',.65,.77),
row('Deadwood forest','rolling',11,.17,2,6,[.68,.69,.73],'dead',.82,'woodland',.53,.85),
row('Bone-white dunes','dunes',16,.29,3,7,[1.30,1.24,1.25],'none',.0,'arid',.23,.56),
row('Burial marshes','wetland',4,.53,5,6,[.65,.72,.83],'willow',.22,'wet',.90,.89),
row('Black cypress swamp','lake',6,.32,5,6,[.54,.72,.69],'cypress',.65,'wet',1.09,.93),
row('Ghostflower fields','downs',10,.42,1,7,[.98,.91,1.17],'dead',.07,'meadow',1.35,.95)],
[
row('Snowy taiga','rolling',12,.14,4,6,[1.03,1.17,1.37],'pine',.77,'woodland',.80,1.04),
row('Glacial valleys','canyon',26,.12,4,6,[1.16,1.28,1.46],'pine',.16,'alpine',.34,.65),
row('Windswept tundra','meadow',7,.47,4,6,[.88,1.05,1.14],'none',.0,'alpine',.59,.79),
row('Frozen lake country','lake',8,.29,4,6,[1.08,1.25,1.44],'pine',.21,'wet',.57,.85),
row('Ice-spire fields','pinnacles',31,.08,7,6,[1.25,1.44,1.57],'ice spire',.45,'alpine',.28,.6,8),
row('Auroral peaks','ridge',35,.05,7,6,[.93,1.17,1.45],'none',.0,'alpine',.20,.44)],
[
row('Palm beaches','meadow',6,.34,3,7,[1.23,1.18,.77],'palm',.48,'meadow',.9,1.12),
row('Coral shallows','reef',8,.26,3,7,[1.09,1.11,.83],'palm',.20,'wet',1.05,1.16),
row('Turquoise lagoons','lake',6,.34,3,7,[.88,1.19,1.17],'palm',.35,'wet',1.16,1.26),
row('Volcanic islands','caldera',25,.06,6,6,[.63,.79,.79],'palm',.32,'rock',.54,.81),
row('Tidal mangroves','wetland',4,.53,5,7,[.72,1.12,.79],'mangrove',.68,'wet',1.35,1.25),
row('Ocean trenches','trench',22,.12,4,6,[.72,.92,1.18],'none',.0,'rock',.20,.5)],
[
row('Amethyst deserts','dunes',14,.25,3,6,[1.36,.76,1.52],'crystal',.17,'arid',.43,.69),
row('Levitation fields','pinnacles',23,.10,4,6,[.91,.74,1.43],'crystal',.46,'rock',.56,.84),
row('Crystalline forests','hummock',14,.13,5,6,[1.09,.80,1.58],'giant crystal',.78,'rock',.98,1.14),
row('Acid calderas','caldera',30,.07,5,6,[.91,1.20,.60],'crystal',.16,'wet',.42,.61),
row('Violet heath','meadow',8,.45,1,7,[1.21,.80,1.47],'broad',.19,'meadow',1.25,1.14),
row('Warped badlands','fracture',31,.05,6,6,[.89,.64,1.26],'giant crystal',.38,'rock',.57,.76)],
[
row('Cloud meadows','meadow',8,.48,1,7,[1.04,1.27,1.50],'sky',.13,'meadow',1.28,1.15),
row('Floating forests','hummock',14,.14,1,7,[.78,1.13,1.32],'redwood',.78,'woodland',1.02,1.10),
row('Hanging gardens','terrace',16,.14,1,7,[.91,1.25,1.22],'willow',.62,'woodland',1.35,1.18),
row('Wind-carved sky mesas','terrace',29,.10,7,7,[1.22,1.25,1.42],'sky',.20,'rock',.39,.72),
row('Crystal archipelagos','pinnacles',28,.06,7,6,[1.11,1.34,1.6],'giant crystal',.44,'rock',.66,.84),
row('Cascading heights','canyon',36,.04,7,7,[.92,1.14,1.44],'sky',.32,'alpine',.68,.88)]
];
export const LANDSCAPE_VERSION=1;
const decorate=(r,p,i)=>Object.freeze({...r,id:PROVINCES[p].id+'-'+i,province:PROVINCES[p].id,index:i,pi:p});
export const MACRO_BIOMES=Object.freeze(data.flatMap((a,p)=>a.map((r,i)=>decorate({...r,baseName:r.name},p,i))));
export const BIOMES=Object.freeze(data.flatMap((a,p)=>[...a.map((r,i)=>decorate({...r,baseName:r.name},p,i)),...a.map((r,i)=>{const e=ECO_VARIANTS[p][i];return decorate({...r,...e,soil:e.soil??r.soil,baseName:r.name,life:r.life*(e.cover>1.2?1.12:.90)},p,i+6)})]));
export const BY_PROVINCE=Object.freeze(Object.fromEntries(PROVINCES.map(p=>[p.id,Object.freeze(BIOMES.filter(b=>b.province===p.id))])));
export const byBiome=Object.freeze(Object.fromEntries(BIOMES.map(b=>[b.id,b])));
const cache=(m,k,n,f)=>{let v=m.get(k);if(v){m.delete(k);m.set(k,v);return v}v=f();m.set(k,v);if(m.size>n)m.delete(m.keys().next().value);return v};
export class LandscapeField{
 constructor(seed){this.seed=seed;this.nodes=new Map();this.centers=new Map()}
 clear(){this.nodes.clear();this.centers.clear()}
 // Jittered patches span 160–460 m, with a continuous edge blend.
 center(i,j){return cache(this.centers,i+','+j,512,()=>{const r=k=>coordinateHash(this.seed,i,j,k)/U;return [(i+.18+.64*r(7101))*272,(j+.18+.64*r(7102))*272,Math.floor(r(7103)*6)]})}
 grid(i,j){return cache(this.nodes,i+','+j,8192,()=>{let x=i*16,z=j*16;x+=56*noise(this.seed,x,z,136,7110);z+=56*noise(this.seed,x,z,136,7111);const X=Math.floor(x/272),Z=Math.floor(z/272),a=[];let d0=Infinity;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const c=this.center(X+u,Z+v),d=Math.hypot(x-c[0],z-c[1]);d0=Math.min(d0,d);a.push([c[2],d])}
 const w=new Float32Array(6);let sum=0;for(const [k,d] of a){const v=1-smooth((d-d0)/82);w[k]+=v;sum+=v}for(let k=0;k<6;k++)w[k]/=sum;return w})}
 weights(x,z){const i=Math.floor(x/16),j=Math.floor(z/16),u=x/16-i,v=z/16-j,a=this.grid(i,j),b=this.grid(i+1,j),c=this.grid(i+1,j+1),d=this.grid(i,j+1);return Array.from(a,(n,k)=>mix(mix(n,b[k],u),mix(d[k],c[k],u),v))}
 macro(x,z,p){const w=this.weights(x,z),k=w.indexOf(Math.max(...w));return BY_PROVINCE[p.id][k]}
 // Secondary coherent forest districts: independent noise, smoothly blended
 // colours and a dominant habitat label. Never change macro elevation.
 variant(x,z){return smooth((noise(this.seed,x,z,180,7191)+.30*noise(this.seed,x,z,66,7192)+.30)/.60)}
 choose(x,z,p){const w=this.weights(x,z),k=w.indexOf(Math.max(...w));return BY_PROVINCE[p.id][k+(this.variant(x,z)>.5?6:0)]}
 tint(x,z,m){const w=this.weights(x,z),v=this.variant(x,z),rgb=[0,0,0];for(let i=0;i<12;i++){const a=m.weights[i];if(!a)continue;for(let k=0;k<6;k++){const q=w[k]*a,t=BIOMES[i*12+k].tint,b=BIOMES[i*12+k+6].tint;for(let j=0;j<3;j++)rgb[j]+=q*mix(t[j],b[j],v)}}return rgb}
 atmosphere(x,z,m){const w=this.weights(x,z),blend=this.variant(x,z),out=[0,0,0,0],pal=[[.61,.80,.96,.04],[.66,.56,.93,.24],[.35,.67,.70,.18],[.92,.64,.39,.20],[.62,.66,.76,.12],[.53,.83,.78,.13],[.99,.81,.43,.19],[.52,.49,.62,.37],[.68,.85,.99,.17],[.48,.82,.95,.11],[.66,.42,.90,.33],[.71,.83,1,.18]];
 const color=q=>{const a=q.baseName==='Industrial ash wastes'?[.49,.48,.52,.66]:q.baseName==='Obsidian wastes'?[.51,.49,.57,.42]:q.baseName==='Luminous blue fungal groves'?[.42,.58,.91,.35]:q.baseName==='Crimson mycelial wilds'?[.86,.48,.62,.34]:pal[q.pi];const h=q.habitat==='wet'?.09:q.habitat==='woodland'&&q.trees>.7?.07:q.habitat==='arid'?-.05:q.habitat==='fungal'?.09:0;return [a[0],a[1],a[2],clamp(a[3]+h,0,.75)]};
 for(let i=0;i<12;i++)if(m.weights[i])for(let k=0;k<6;k++){const a=color(BIOMES[i*12+k]),b=color(BIOMES[i*12+k+6]),v=m.weights[i]*w[k];for(let j=0;j<4;j++)out[j]+=v*mix(a[j],b[j],blend)}return out}
 relief(x,z,m,h){const w=this.weights(x,z),n=(a,b)=>noise(this.seed,x,z,a,b),a=n(118,7120),b=n(53,7121),c=n(22,7122),r=1-Math.abs(n(91,7123)),f=Math.abs(n(105,7124)+.20*b),d=Math.abs(n(140,7125)),rounded=Math.round(h/5)*5;
 const modes={meadow:a*.55+b*.16,rolling:a*.7+b*.4,downs:a*.9+b*.17,chalk:r*r*.8+b*.3,wetland:-.36+a*.23+b*.16,hummock:a*.42+b*.7+c*.22,lake:a*.45+b*.22,terrace:(rounded-h)/5*.7+r*r*.63+b*.30,salt:a*.08+b*.045-.38,ash:a*.4+b*.48,canyon:r*r*.35-(1-smooth(f/.23))*.98,fracture:(1-smooth(f/.15))*-.83+r**4*.70,pinnacles:r**6*1.3+b*.25,caldera:(1-smooth(d/.42))*-.84+Math.exp(-((d-.51)**2)/.018)*.56,barrens:a*.7, ridge:r**3*1.2+b*.22,dunes:Math.sin((x*.044+z*.019)+a*3)*.57+b*.22,reef:a*.55+b*.30,trench:-r*r*.95};
 let out=0;for(let p=0;p<12;p++)if(m.weights[p]>.0001)for(let i=0;i<6;i++)if(w[i]>.0001){const q=MACRO_BIOMES[p*6+i],target=m.base+7;out+=m.weights[p]*w[i]*((target-h)*q.flatten+(modes[q.shape]??a)*q.amp)}
 return out
 }
}
