// CR03: official Maxxia template/variant identities and original grid recipes.
// All glyphs represent abstract in-game materials, never real-world manufacture.
import {CR03_TEMPLATES,CR03_VARIANTS,CR03_FORMULAE} from './cr03-item-data.mjs';
const i=k=>'i:'+k,m=k=>'m:'+k,c=k=>i('MX-CR02-'+k),d=k=>i('MX-CR03-'+k);
const V=Object.freeze({'MX-M00':c('iron'),'MX-M01':c('steel'),'MX-M02':c('silver'),'MX-M03':c('sylvan'),'MX-M04':c('bronze'),'MX-M05':c('moonsteel'),'MX-M06':c('adamantium'),'MX-M07':c('ebony'),'MX-M08':c('blackforge'),'MX-M09':c('abyssal'),'MX-M10':c('leather'),'MX-M11':c('chain')});
export const CR03_MATERIAL_INPUTS=V;
export function appendCR03({shaped:S,loose:L,rows}){
 const P=m(14),H=c('hardtack'),R='g:rod',E=c('leather'),T=c('thread'),W=c('cloth'),Z=c('rope'),Q=c('pigment'),B=c('brass'),G=c('gear'),K=c('plate'),N=c('lens'),A=c('aether-core'),X=c('resin'),I=c('iron'),F=c('fiber'),J=c('charcoal'),C=c('chain'),U=m(20),paper=c('paper'),ink=d('ink'),blank=d('binding'),gem=d('rough-gem'),focus=d('focusing-crystal'),wool=d('wool-cloth'),silk=d('silk-cloth'),S0='g:stone';
 L('cr03-wool-cloth',wool,2,[d('wool'),d('wool'),T],'Spin and weave fleece into two lengths of wool cloth.');
 L('cr03-silk-cloth',silk,2,[i('AL-F12-02'),i('AL-F12-02'),T],'Weave two lengths of Aether silk.');
 L('cr03-gem-matrix',gem,1,[m(9),c('silica')],'Sort a rough gemstone matrix from mixed ore and grit.');
 L('cr03-ink',ink,2,[Q,J,X],'Mix mineral pigment, charcoal and resin into ink.');
 L('cr03-binding',blank,1,[paper,E,T],'Prepare a leather-bound book block.');
 L('cr03-focus',focus,1,[gem,N,A],'Assemble a cut focusing crystal, lens and aether core.');
 const patterns={
  '113':['M','H'],'114':[' M','MH'],'116':['M','M','H'],'117':[' M',' M','H '],
  '118':['MM','MM',' H'],'119':[' M','MH','H '],'120':[' M ','MMM',' H '],
  '121':['  M',' M ','H  '],'122':['MMM','MMM',' H '],'123':[' MM',' MM','HH '],
  '124':['MM','HM','H '],'125':['MM',' C',' H'],'126':['MMM','MHM',' H '],
  '127':['MM','MH',' H'],'128':['MMM','MMH',' H '],
  '102':['M M','MMM','MMM'],'103':['MM',' T'],'104':['MMM','M M','M M'],
  '105':['MM','MT'],'106':['MM','TM'],'107':['MMM','M M'],'108':['M T','M M','MM '],
  '109':[' M ','MPM',' T '],'110':['MMM','MPM',' T '],'111':['MMM','MPM',' M '],'112':['MPM','MPM','MTM']
 };
 for(const variant of CR03_VARIANTS){
  const code=variant.templateId.slice(-3),pattern=patterns[code],mat=V[variant.materialId];if(!pattern||!mat)throw Error('Unmapped variant '+variant.id);
  S('gear-'+variant.id,{key:'v:'+variant.id,base:i(variant.templateId)},1,pattern,{M:mat,H,T,P,C},'Make '+variant.displayName+' with its corresponding workshop material, fit and finish.',!['105','106'].includes(code));
 }
 // Legacy starter identities are real distinct templates, rather than aliases
 // that silently issue the modern material-flexible item.
 const legacy=[
  ['MX-D-sword',[' I ','IIH',' H '],{I,H}],
  ['MX-D-staff',['R','R','H'],{R,H}],
  ['MX-I115',['H','R','R'],{H,R}],
  ['MX-I130',[' RR','R T',' RR'],{R,T}],
  ['MX-D-ironhelm',['III','I I',' T '],{I,T}],
  ['MX-D-ironcuirass',['I I','ITI','III'],{I,T}],
  ['MX-D-irongauntlets',['II','TI'],{I,T}],
  ['MX-D-irongreaves',['ITI','I I','I I'],{I,T}],
  ['MX-D-ironboots',['I I','ITI','II '],{I,T}],
  ['MX-D-witchhood',['SSS','S S',' Q '],{S:silk,Q}],
  ['MX-D-witchrobe',['S S','SSS','SQS'],{S:silk,Q}],
  ['MX-D-witchgloves',['S S',' T '],{S:silk,T}],
  ['MX-D-witchleggings',['SSS','S S','S S'],{S:silk}],
  ['MX-D-witchshoes',['S S','T T',' E '],{S:silk,T,E}],
  ['MX-D-leatherhood',['EEE','E E',' T '],{E,T}],
  ['MX-D-leatherjerkin',['E E','ETE','EEE'],{E,T}],
  ['MX-D-leathergloves',['EE',' T'],{E,T}],
  ['MX-D-leatherleggings',['EEE','E E','E E'],{E}],
  ['MX-D-leatherboots',['E E','ETT','E E'],{E,T}],
  ['MX-D-merchantcap',['WWW','W W',' B '],{W,B}],
  ['MX-D-merchanttunic',['W W','WBW','WWW'],{W,B}],
  ['MX-D-merchantgloves',['S S',' B '],{S:silk,B}],
  ['MX-D-merchanttrousers',['WWW','W W','T T'],{W,T}],
  ['MX-D-merchantboots',['E E','EBE','E E'],{E,B}]
 ];
 const names=Object.fromEntries(CR03_TEMPLATES.map(x=>[x.id,x.displayName]));
 for(const [id,pattern,symbols] of legacy)S('gear-'+id,i(id),1,pattern,symbols,'Make the '+names[id]+' starter pattern.');
 // Tailoring designs. Repeated cuts between body rigs intentionally share
 // a physical pattern; the recipe chooser selects the exact authored identity.
 const tailoring=t=>{
  const n=t.displayName.toLowerCase(),f={leather:E,linen:W,wool,silk}[t.fabric]||W;
  let pat;
  if(/tall boots/.test(n))pat=['F F','F F','FTF'];
  else if(/boots/.test(n))pat=['F F','FTF'];
  else if(/shoes/.test(n))pat=['FF','TT'];
  else if(/sandals/.test(n))pat=['F F','T T'];
  else if(/pants|trousers|tights|leggings/.test(n))pat=['FFF','F F','F F'];
  else if(/breeches/.test(n))pat=['FFF','F F'];
  else if(/long skirt/.test(n))pat=[' F ','FFF','FFF'];
  else if(/skirt/.test(n))pat=[' F ','FFF'];
  else if(/loincloth/.test(n))pat=['FF',' F'];
  else if(/suit/.test(n))pat=['FTF','FFF','F F'];
  else if(/cloak/.test(n))pat=[' T ','FFF','FFF'];
  else if(/robe|gown|wrapcoat|kimono|dress|toga/.test(n))pat=['F F','FFF','FFF'];
  else if(/armbands/.test(n))pat=['FTF'];
  else if(/sash/.test(n))pat=['FFF'];
  else if(/straps/.test(n))pat=['F F',' T '];
  else if(/brassier/.test(n))pat=['FTF',' T '];
  else if(/vest/.test(n))pat=['F F','FFF'];
  else if(/wrap/.test(n))pat=[' FF','FF '];
  else if(/long shirt|surcoat|long tunic/.test(n))pat=['F F','FFF','F F'];
  else pat=['F F','FFF',' F '];
  // Decorative finishes distinguish cut families. Identical mirrored body
  // templates deliberately remain alternative choices, rather than requiring
  // random additional ingredients for the same garment.
  if(/formal|fancy|champion|evening|priest/.test(n))pat=pat.map((z,y)=>y===0?z.replace('F','Q'):z);
  if(/belt|challenger|reversible/.test(n))pat=pat.map((z,y)=>y===pat.length-1?z.replace('F','B'):z);
  if(/closed|unchangeable|strapless/.test(n))pat=pat.map((z,y)=>y===0?z.replace(' ','T'):z);
  return {pat,f};
 };
 for(const t of CR03_TEMPLATES.filter(t=>t.family==='clothing')){
  const {pat,f}=tailoring(t);
  S('tailor-'+t.id,i(t.id),1,pat,{F:f,T,Q,B},'Tailor '+t.displayName+' from '+t.fabric+' using its existing garment slot and appearance. Where cuts coincide, choose the design in the output selector.');
 }
 // Cut gems and ordinary jewellery. Gem colours are fantasy-workshop inputs.
 for(const [id,raw] of [['000',i('MX-I010')],['001',i('MX-I009')],['002',i('AL-F09-01')],['003',c('silica')],['004',i('AL-F06-01')],['005',c('copper')],['006',i('MX-I072')],['007',X]])
  L('cut-gem-'+id,i('MX-I'+id),1,[gem,raw],'Cut and finish the gem matrix into '+names['MX-I'+id]+'.');
 const jewelry=[
 ['MX-D-amberamulet',[i('MX-I007'),Z,B]],['MX-D-copperbracelet',[c('copper'),T]],
 ['MX-D-silverring',[c('silver'),c('silver')]],['MX-D-leatherbracer',[E,E,T]],
 ['MX-D-wardmark',[paper,A,Q]],['MX-D-quartzcrystal',[gem,c('silica'),N]],
 ['MX-I133',[c('gold'),Z,i('MX-I004')]],['MX-I134',[E,B,T]],
 ['MX-I135',[c('gold'),i('MX-I000')]],['MX-I136',[c('silver'),T]],
 ['MX-I137',[paper,B,Q]],['MX-I138',[c('gold'),c('bronze'),G]],
 ['MX-I139',[W,Z,Q]],['MX-I140',[H,focus,c('silver')]]
 ];
 for(const [id,inputs] of jewelry)L('jewel-'+id,i(id),1,inputs,'Create the ordinary '+names[id]+' fitting.');
 L('soul-vessel',i('MX-I274'),1,[N,c('silver'),focus],'Make an empty soul vessel. Capturing a soul still requires the existing soul system.');
 // Books: copy a legitimate existing title, never conjure its knowledge or a
 // unique quest record. Masters remain in the pack while paper/ink are spent.
 L('blank-book',i('MX-I277'),1,[blank,paper,ink],'Bind a blank-leaf travel book.');
 L('spellbook',i('MX-I132'),1,[i('MX-I277'),ink,A],'Bind an ordinary spellbook; it does not grant spells automatically.');
 L('travel-map',i('MX-I287'),1,[paper,paper,ink,Q],'Prepare a standard travel map.');
 for(const t of CR03_TEMPLATES.filter(t=>t.family==='book'&&t.id!=='MX-I277'&&!t.boundQuestId)){
  L('copy-'+t.id,i(t.id),1,[i(t.id),blank,paper,ink],'Copy an existing '+t.displayName+'. The owned original is kept in the pack.');
  rows.at(-1).keep=[i(t.id)];
 }
 L('spell-parchment',i('MX-EN04-scroll'),1,[i('MX-I279'),ink,focus],'Prepare a blank spell parchment; actual inscription is still performed in Enchanting.');
 for(const p of CR03_FORMULAE){
  const key='f:'+p.id;L('formula-copy-'+p.id,{key,base:i('MX-I278')},1,[key,paper,ink],'Copy the existing '+p.name+' formula, without consuming its master or learning it automatically.');rows.at(-1).keep=[key]
 }
 // All 64 apparatus: eight grade-1 forms; upgrade the actual prior apparatus
 // with progressively refined components instead of spawning an upgraded copy.
 const basics=[
  [S0,H],[U,N,c("copper")],
  [U,U,B],[K,S0,J],[U,N,E],[N,U,G],[N,N,K],[S0,K,A]
 ];
 const tiers=[null,c('copper'),B,c('bronze'),c('steel'),c('moonsteel'),c('adamantium'),c('abyssal')];
 for(let kind=0;kind<8;kind++)for(let tier=1;tier<=8;tier++){
  const id='MX-AL02-'+kind+'-'+tier;
  if(tier===1)L('apparatus-'+kind+'-'+tier,i(id),1,basics[kind],'Make an improvised apparatus using its basic components.');
  else L('apparatus-'+kind+'-'+tier,i(id),1,[i('MX-AL02-'+kind+'-'+(tier-1)),tiers[tier-1],tier>=6?focus:tier>=4?N:H],'Upgrade the earlier tool. The previous apparatus is consumed and the original grade mechanics apply.');
 }
 L('restorative-tonic',i('MX-D-tonic'),1,[i('MX-I030'),i('MX-I059'),U],'Prepare a mundane restorative tonic; specialized potions still use Alchemy.');
 L('holy-candle',i('MX-I269'),1,[i('MX-I253'),i('MX-I262')],'Consecrate a candle using already-blessed water.');
 L('holy-dagger',i('MX-I270'),1,[i('MX-D-knife'),i('MX-I262')],'Prepare a ceremonial blade using previously blessed water.');
 L('rare-symbol',i('MX-I259'),1,[i('MX-I260'),c('blackforge'),i('MX-I262')],'Prepare a rare devotional seal from a common symbol and consecrated material.');
 L('talisman',i('MX-I263'),1,[Z,N,c('gold'),i('MX-I262')],'Make the ordinary meridian-knot talisman with consecrated water.');
 L('religious-votive',i('MX-I264'),1,[S0,Q,i('MX-I262')],'Prepare a votive fragment using consecrated water.');
}
