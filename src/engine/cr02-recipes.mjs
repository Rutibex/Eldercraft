// CR02 original workbench recipes. These are deliberately abstract workshop
// processes; later furnace infrastructure can attach heat/fuel requirements.
import {CR02_SHAPES} from './cr02-shapes.mjs';
import {CR02_HIDE_BEASTS} from './cr02-materials.mjs?v=IT17';
const m=k=>'m:'+k,i=k=>'i:'+k,c=k=>i('MX-CR02-'+k);
export const CR02_GROUPS={
 'g:fibre-raw':[i('MX-ME45-straw'),i('MX-I028'),i('AL-F01-04'),i('AL-F02-04'),i('AL-F12-02')],
 'g:resin-raw':[i('AL-F01-08'),i('AL-F01-20'),i('AL-F01-32'),i('AL-F03-08'),i('AL-F05-44'),i('AL-F07-08'),i('AL-F07-20')],
 'g:marrow':[...CR02_HIDE_BEASTS].map(k=>i('AL-'+k.slice(3)+'-2')),
 'g:pigment-raw':[i('MX-I010'),i('MX-I011'),i('MX-I019'),i('MX-I020'),i('MX-I023'),i('MX-I025')],
 'g:flower-raw':[i('MX-I010'),i('MX-I011'),i('MX-I019'),i('MX-I020'),i('MX-I021'),i('MX-I022'),i('AL-F11-01')],
 'g:greenery':[i('MX-I009'),i('MX-I014'),i('AL-F01-07'),i('AL-F03-07')],
 'g:brass-raw':[i('MX-I067'),i('MX-D-scrap')],
 'g:iron-raw':[i('MX-I071'),c('iron')],
 'g:cloth':[c('cloth'),i('MX-I049')],
};
export const CR02_GROUP_NAMES={
 'g:fibre-raw':'Straw, bamboo or fibrous plant','g:resin-raw':'Tree resin','g:marrow':'Animal marrow',
 'g:pigment-raw':'Pigment-bearing flowers','g:flower-raw':'Fresh flowers','g:greenery':'Leaves or branches',
 'g:brass-raw':'Brass rubble or reagent','g:iron-raw':'Iron ore or billet','g:cloth':'Cloth or recovered wrappings'
};
export function appendCR02({shaped:S,loose:L,device:u}){
 const P=m(14),R='g:rod',I=c('iron'),B=c('brass'),G=c('gear'),F=c('fiber'),T=c('thread'),W=c('cloth'),K=c('plate'),H=c('spring'),A=c('aether-core'),D=c('relay-core'),N=c('lens'),C=c('chain'),Z=c('rope'),E=c('leather'),Q=c('pigment'),X=c('resin'),J=c('charcoal'),U=m(20),S0='g:stone',M=c('mortar');
 // Gathering and material conversion.
 for(const [id,key,out] of [[66030,'coal','MX-CR02-charcoal'],[66031,'iron','MX-I071'],[66032,'copper','MX-I072'],[66033,'tin','MX-I066'],[66034,'silver','MX-I073'],[66035,'gold','MX-I074'],[66036,'sulfur','MX-UG-66036'],[66037,'quartz','MX-UG-66037'],[66038,'amethyst','MX-UG-66038'],[66039,'aetherium','MX-UG-66039'],[66040,'lead','MX-I070'],[66041,'cobalt','MX-UG-66041'],[66042,'uraninite','MX-UG-66042'],[66043,'adamantine','MX-CR02-adamantium']])L('ug-sort-'+key,i(out),1,[m(id)],'Sort '+key+' ore into a useful mineral specimen.');
 L('sort-ironstone',i('MX-I071'),2,[m(9)],'Sort an iron-bearing ore block into two mineral specimens.');
 for(const [key,id] of [['iron','MX-I071'],['copper','MX-I072'],['tin','MX-I066'],['silver','MX-I073'],['gold','MX-I074'],['platinum','MX-I075'],['lead','MX-I070']])
  L('billet-'+key,c(key),1,[i(id),i(id)],'Consolidate two mined metal specimens into one usable '+key+' billet at the workshop.');
 L('billet-brass',B,1,['g:brass-raw','g:brass-raw'],'Rework two units of salvaged brass.');
 L('brass-scrap',i('MX-D-scrap'),2,[B],'Cut brass stock into two wiring blanks.');
 L('charcoal',J,2,[m(13),m(13),R],'Prepare two charcoal fuel units from timber and kindling.');
 L('steel',c('steel'),1,[I,J],'Carbon and iron; workshop alloying abstraction before furnace processing.');
 L('bronze',c('bronze'),2,[c('copper'),c('tin')],'Combine copper and tin in a bronze alloy batch.');
 S('iron-plate',K,2,['I','I'],{I},'Flatten two iron billets into two structural plates.');
 S('brass-gear',G,2,[' B ','BBB',' B '],{B:B},'Machine two brass gears from five billet units.');
 S('steel-spring',H,2,[' S','S '],{S:c('steel')},'Wind a pair of steel springs.');
 S('chain-links',C,2,['II'],{I:I},'Forge two lengths of iron chain.');
 L('silica-grit',c('silica'),2,[m(3),m(4)],'Screen silica grit from mixed sediment.');
 L('polished-lens',N,1,[U,c('silica')],'Grind and polish a lens from glass.');
 L('aether-core',A,1,[i('MX-I068'),c('copper'),X],'Bind a lodestone with copper and resin.');
 L('relay-core',D,1,[A,N,G,K],'Assemble a calibrated switching core.');
 L('plant-fibre',F,2,['g:fibre-raw','g:fibre-raw'],'Strip useful fibres from two gathered plants.');
 S('spin-thread',T,2,['F','F'],{F},'Spin plant fibre into thread.');
 S('weave-cloth',W,2,['TT','TT'],{T},'Weave thread into cloth.');
 S('braid-rope',Z,2,['T','T','T'],{T},'Braid three units of thread into two rope coils.');
 L('binding-resin',X,1,['g:resin-raw'],'Collect and strain tree resin.');
 L('render-tallow',c('tallow'),1,['g:marrow'],'Render fat from a harvested animal marrow specimen.');
 L('wax',c('wax'),2,[X,c('tallow')],'Blend resin and rendered fat into mouldable wax.');
 L('tanned-leather',E,1,[c('hide'),X],'Cure a harvested raw hide with plant tannins.');
 L('pigment',Q,2,['g:pigment-raw','g:pigment-raw'],'Grind two pigment-bearing flowers.');
 L('pulp-paper',c('paper'),2,[F,F,F],'Press three units of plant fibre into two sheets of pulp paper.');
 L('lime-mortar',M,2,[m(7),m(5)],'Mix limestone and clay into building mortar.');
 L('cherry-boards',c('cherry-board'),2,[P,i('MX-I016')],'Stain boards cherry red with berries.');
 L('dark-boards',c('mahogany-board'),2,[P,J],'Prepare dark mahogany-style boards.');
 L('oil-boards',c('teak-board'),2,[P,i('MX-I252')],'Oil-finish boards with a warm teak appearance.');
 L('hardwood-fitting',c('hardtack'),2,[P,X],'Laminate resin-bonded timber for handles and fittings.');
 L('sylvan-billet',c('sylvan'),1,[c('silver'),i('AL-F03-08')],'Silver alloy tempered with Gloamweald resin.');
 L('moonsteel-billet',c('moonsteel'),1,[c('steel'),i('AL-F09-08')],'Steel tempered with Pale Crown rime resin.');
 L('adamantium-billet',c('adamantium'),1,[c('steel'),c('platinum'),i('AL-F05-44')],'Ironspine reinforced alloy.');
 L('ebony-billet',c('ebony'),1,[c('steel'),J,i('AL-F05-32')],'Carbon-rich dark alloy tempered with coal resin.');
 L('blackforge-billet',c('blackforge'),1,[c('ebony'),c('steel'),i('AL-B185-1')],'Rework construct salvage into blackforge iron.');
 L('abyssal-billet',c('abyssal'),1,[c('blackforge'),i('MX-I053'),i('AL-F11-01')],'Fuse fiend essence and prism rose with blackforge metal.');
 // Basic manufactured full blocks, with fuel material accounted for. The
 // dedicated furnace will replace these abstraction recipes in UT05.
 L('brick-fired',m(10),2,[m(5),J],'Shape and fire clay with charcoal (workshop processing).');
 L('tile-fired',m(16),2,[m(5),m(5),J],'Fire a batch of ceramic roof/floor tiles.');
 L('glass-fired',U,2,[m(3),m(3),J],'Prepare glass with sand and a fuel unit.');
 L('plaster',m(12),2,[M,m(7),m(3)],'Mix lime mortar and fine mineral aggregate.');
 L('packed-stone',m(6820),1,[m(6821),M],'Bind cobblestone into a solid stone block.');
 L('cobble-break',m(6821),1,[m(6820)],'Break a stone block into cobblestone.');
 L('gravel-crush',m(4),1,[m(6821)],'Crush cobblestone into gravel.');
 L('sand-crush',m(3),1,[m(4),m(4)],'Sift two gravel units down to sand.');
 L('thatch-reed',m(17),1,[F,F,F,F],'Bind four fibre units into a thatch bundle.');
 L('slime-block',m(64764),1,[X,i('MX-I042'),F],'Elastic resin bonded with troll blood.');
 L('honey-block',m(64773),1,[i('AL-F07-20'),i('MX-I063'),c('wax')],'Set honey resin and nectar into adhesive wax.');
 // Explicit shape IDs are authenticated against the native geometry registry.
 const patterns={
  slab:['SS'],stair:['S  ','SS ','SSS'],ramp:['S  ',' S ','  S'],pillar:['S','S','S'],
  thin_wall:['SS',' S','SS'],round_arch:['SSS','S S'],pointed_arch:[' S ','S S','S S'],
  window_frame:['S S','   ','S S'],beam:['S S','SSS'],post:['S','S'],
  rounded_corner:['SS','S '],sill:['SSS',' S '],barrel_vault:['SSS','S S','S S'],
  round_beam:['SSS','  S'],panel:['SS','SS'],roof_pitch:['SS ',' SS'],ridge_cap:[' S ','SSS']
 };
 for(const q of CR02_SHAPES){let pattern=patterns[q.shape];
  if(q.material==='granite'&&q.shape==='pillar')pattern=['S ','SS','S '];
  if(q.material==='planks'&&q.shape==='round_arch')pattern=['SSS','S  '];
  if(q.material==='planks'&&q.shape==='rounded_corner')pattern=['S ','SS'];
  const n=pattern.join('').replaceAll(' ','').length;
  S('shape-'+q.material+'-'+q.shape,m(q.id),q.shape==='slab'?4:Math.max(1,n),pattern,{S:m(q.base)},'Cut and shape '+q.label.toLowerCase()+'. Rotate the native geometry with F3 before placing.');
 }
 // Tools, not separate inventory copies: one durable field tool per kind.
 S('tool-pickaxe',m('pickaxe'),1,['SSS',' R ',' R '],{S:'g:tool-stone',R},'Make or restore the field pickaxe to full durability.');
 S('tool-axe',m('axe'),1,['SS','SR',' R'],{S:'g:tool-stone',R},'Make or restore the field axe.');
 S('tool-shovel',m('shovel'),1,['S','R','R'],{S:'g:tool-stone',R},'Make or restore the field shovel.');
 S('tool-hammer',m('hammer'),1,['SSS',' R '],{S:'g:tool-stone',R},'Make or restore the field hammer.');
 S('tool-bucket',m('bucket'),1,['K K',' K '],{K},'Make an empty bucket with a new individual bucket identity.');
 // Circuits and all already deployed UT01–UT03 machinery.
 L('aether-crystal',u('source'),1,[A,m(6)],'Set an aether core on a granite pedestal.');
 L('inverting-torch',u('torch'),1,[A,R],'Mount an inverting core on a wooden shaft.');
 S('weighing-plate',u('weighted'),1,['KK'],{K},'Join two iron plates into a weight sensor.');
 S('repeater',u('repeater'),1,['WDW',' K '],{W:u('wire'),D,K},'An adjustable timed relay.');
 L('comparator',u('comparator'),1,[u('repeater'),N,A],'Assemble a signal comparator from a repeater and lens.');
 L('observer',u('observer'),1,[D,N,K],'A lens watches the rear-facing surface.');
 S('daylight',u('daylight'),1,['NNN','WKW'],{N,W:u('wire'),K},'Three lenses on a wired light-sensitive plate.');
 L('tripwire',u('tripwire'),2,[Z,H,G],'A matched pair of spring-loaded tripwire hooks.');
 S('target',u('target'),1,['PPP','PQP','PPP'],{P,Q},'Paint a practice target on a thick timber face.');
 L('vibration',u('vibration'),1,[A,H,K],'Mount a spring sensor on an iron resonator.');
 S('storm-rod',u('lightning'),1,['C','C','C'],{C:c('copper')},'A three-piece copper storm rod.');
 L('logic-gate',u('gate'),1,[D,u('wire'),K],'Mount a relay core and conductor on a plate.');
 L('signal-indicator',u('lamp'),1,[A,U,K],'A small signal-driven glass indicator.');
 S('iron-door',u('irondoor'),2,['KK','KK','KK'],{K},'Rivet six metal plates into two powered doors.');
 S('iron-hatch',u('irontrap'),2,['KK','KK'],{K},'An iron trapdoor pair.');
 S('portcullis',u('portcullis'),1,['KCK','KCK','KCK'],{K,C},'Iron grille with chain drive.');
 S('iron-fence',u('ironfence'),3,['KCK','KCK'],{K,C},'Three iron railing sections.');
 L('aether-lantern',u('lantern'),1,[A,N,G],'A powered lantern with a coloured glass lens.');
 S('bronze-bell',u('bell'),1,[' BR','BK '],{B:c('bronze'),R,K},'Cast a bronze bell and wooden hanger.');
 S('piston',u('piston'),1,['KKK','GHG','PPP'],{K,G,H,P},'Build an axial piston from structural plates, gears and spring.');
 L('sticky-piston',u('stickyPiston'),1,[u('piston'),m(64764)],'Bond an adhesive face to a piston.');
 S('rail-shuttle',u('platform'),1,['PPP','GKG','WWW'],{P,G,K,W:u('wire')},'A rideable rail shuttle assembly.');
 S('sliding-bridge',u('bridge'),1,['PPP','CGC','KKK'],{P,C,G,K},'A retracting bridge mechanism.');
 S('aether-elevator',u('elevator'),1,['KCK','GAG','PPP'],{K,C,G,A,P},'A vertically moving lift with chain drive.');
 // All ordinary containers and utility articles use their existing RPG identities.
 S('decanter',i('MX-I084'),1,[' U ','U U','UUU'],{U},'Shape a wide-bottom glass decanter.');
 S('clay-jar',i('MX-I085'),1,['L L','LLL'],{L:m(5)},'Shape a ceramic storage jar.');
 S('small-sack',i('MX-I086'),1,['W W',' W '],{W},'Sew a small cloth sack.');
 S('large-sack',i('MX-I087'),1,['W W','W W','WWW'],{W},'Sew a large sack.');
 S('quiver',i('MX-I088'),1,['E E','ETE',' E '],{E,T},'A leather arrow quiver.');
 S('backpack',i('MX-I089'),1,['EEE','Z Z','EEE'],{E,Z},'A leather pack and rope straps.');
 L('lamp-oil',i('MX-I252'),1,[c('tallow'),F],'Filter rendered fat into lamp oil.');
 L('hand-torch',i('MX-I247'),1,[R,W,i('MX-I252')],'Bind oiled cloth to a torch handle.');
 S('hand-lantern',i('MX-I248'),1,[' B ','UIU','BBB'],{B,U,I:i('MX-I252')},'A portable brass-and-glass lantern, furnished with lamp oil.');
 L('bandage',i('MX-I249'),2,[W,W],'Cut woven cloth into two bandages.');
 L('candle',i('MX-I253'),1,[c('wax'),T],'Mould wax around a thread wick.');
 L('parchment',i('MX-I279'),2,[c('paper'),E],'Prepare two writing sheets supported by thin leather.');
 L('handbell',i('MX-I261'),1,[c('bronze'),c('bronze'),R],'A handheld bronze bell.');
 S('telescope',i('MX-I254'),1,['BNB','  N'],{B,N},'A brass tube with polished lenses.');
 S('scales',i('MX-I255'),1,['ZBZ','K K',' B '],{Z,B,K},'Build a small beam balance.');
 L('beads',i('MX-I258'),1,[R,R,T],'Thread wooden prayer beads.');
 L('common-symbol',i('MX-I260'),1,[B,Q],'A mundane stamped metal symbol.');
 L('scarab',i('MX-I268'),1,[c('bronze'),Q],'A bronze scarab charm.');
 // All existing furniture templates; alternate finishes use finished boards.
 for(const [board,small,large,chair] of [[P,225,221,229],[c('cherry-board'),226,222,230],[c('mahogany-board'),227,223,231],[c('teak-board'),228,224,232]]){
  S('table-small-'+small,i('MX-I'+small),1,['PP','RR'],{P:board,R},'A small table with two sturdy supports.');
  S('table-large-'+large,i('MX-I'+large),1,['PPP','R R','R R'],{P:board,R},'A large table with braced legs.');
  S('chair-'+chair,i('MX-I'+chair),1,['P ','PP','RR'],{P:board,R},'A chair with backrest and frame.');
 }
 S('single-bed',i('MX-I217'),1,['WWW','PPP'],{W,P},'A simple single bed.');
 S('fancy-single-bed',i('MX-I218'),1,['QWQ','PPP'],{W,P,Q},'A dressed single bed with decorative fabric.');
 S('double-bed',i('MX-I219'),1,['WWW','WWW','PPP'],{W,P},'A plain double bed.');
 S('fancy-double-bed',i('MX-I220'),1,['QWQ','WWW','PPP'],{W,P,Q},'A fine double bed with decorated bedding.');
 S('curtains',i('MX-I233'),1,['TTT','WWW'],{T,W},'Sew curtains with a thread suspension.');
 S('fine-curtains',i('MX-I234'),1,['TQT','WWW'],{T,W,Q},'Sew and decorate fine curtains.');
 S('small-pillow',i('MX-I236'),1,['W W',' F '],{W,F},'Sew a filled pillow.');
 S('large-pillow',i('MX-I235'),1,['WWW','FFF','WWW'],{W,F},'Sew a larger stuffed pillow.');
 S('small-rug',i('MX-I237'),1,['WWW'],{W},'Weave a small plain rug.');
 S('large-rug',i('MX-I238'),1,['WWW','WWW'],{W},'Weave a large plain rug.');
 S('small-fine-rug',i('MX-I239'),1,['WQW'],{W,Q},'Weave a small dyed rug.');
 S('large-fine-rug',i('MX-I240'),1,['WWW','WQW'],{W,Q},'Weave a large dyed rug.');
 S('small-tapestry',i('MX-I243'),1,['ZZZ','WQW'],{Z,W,Q},'A small woven hanging.');
 S('medium-tapestry',i('MX-I242'),1,[' Z ','WWW','WQW'],{Z,W,Q},'A medium woven tapestry.');
 S('large-tapestry',i('MX-I241'),1,['ZZZ','WWW','WQW'],{Z,W,Q},'A large tapestry with suspension braid.');
 S('small-skins',i('MX-I245'),1,['HH'],{H:c('hide')},'Lay two cured skins together.');
 S('large-skins',i('MX-I244'),1,['HH','HH'],{H:c('hide')},'Join four skins into a large wall or floor covering.');
 S('candelabra',i('MX-I246'),1,[' B ','BBB',' K '],{B:c('bronze'),K},'A bronze candle stand with three branches.');
 L('shrubbery',i('MX-I250'),1,['g:greenery','g:greenery',m(5)],'Compose a potted shrub from greenery and clay.');
 L('flowers',i('MX-I251'),1,['g:flower-raw','g:flower-raw',m(5)],'Arrange flowers in a clay planter.');
 S('painting',i('MX-I284'),1,['PPP','QWQ','PPP'],{P,W,Q},'Paint and frame a canvas.');
 S('globe',i('MX-I256'),1,[' Q ','PBP',' K '],{Q,P:c('paper'),B,K},'A hand-painted globe on an iron base.');
 S('small-statue',i('MX-I265'),1,[' S ','SSS',' M '],{S:S0,M},'Carve and mount a small ornamental statue.');
 S('large-statue',i('MX-I266'),1,['SSS','SSS','M M'],{S:S0,M},'Carve a substantial ornamental statue.');
 S('icon',i('MX-I267'),1,['PPP','QBQ','PPP'],{P,Q,B},'Frame a painted devotional icon.');
 S('altar',i('MX-I272'),1,['SSS','S S','MMM'],{S:S0,M},'A stone altar with a mortar base.');
 S('font',i('MX-I273'),1,['S S','SSS',' M '],{S:S0,M},'An empty carved stone font.');
}
