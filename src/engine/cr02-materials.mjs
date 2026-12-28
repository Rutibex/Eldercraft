import {MATERIALS as HERD_MATERIALS} from './husbandry.mjs';
import {SEED_ITEMS,PRODUCE_ITEMS} from './agriculture.mjs?v=IT17';
import {UT05_MATERIALS} from './ut05-recipes.mjs?v=IT17';
import {CR03_MATERIALS,CR03_BY_ID} from './cr03-materials.mjs';
// CR02 shared original craft-material identities. Masses are per portable unit.
const rows=[
 ['iron','Iron billet',900,14,'ingot','85898d'],
 ['copper','Copper billet',850,14,'ingot','b8794c'],
 ['tin','Tin billet',700,12,'ingot','a5afb1'],
 ['silver','Silver billet',1000,32,'ingot','b9c5d3'],
 ['gold','Gold billet',1400,60,'ingot','e3bb54'],
 ['platinum','Platinum billet',1400,88,'ingot','d8d5ca'],
 ['lead','Lead billet',1000,10,'ingot','666d88'],
 ['steel','Steel billet',900,23,'ingot','718798'],
 ['bronze','Bronze billet',900,24,'ingot','ab7541'],
 ['brass','Brass billet',850,20,'ingot','bd9861'],
 ['charcoal','Charcoal',250,2,'coal','363b41'],
 ['hide','Raw hide',1100,5,'hide','b69675'],
 ['leather','Tanned leather',700,9,'hide','8d553a'],
 ['fiber','Plant fibre',100,2,'fiber','bdba79'],
 ['thread','Spun thread',100,3,'spool','e0ce9e'],
 ['cloth','Woven cloth',250,5,'cloth','d1c7a0'],
 ['rope','Braided rope',300,7,'rope','b39a5d'],
 ['resin','Binding resin',200,5,'gem','cf9341'],
 ['wax','Candle wax',200,4,'wax','e0cb87'],
 ['tallow','Rendered tallow',150,3,'wax','f1ddaf'],
 ['pigment','Ground pigment',120,5,'gem','a44743'],
 ['cherry-board','Cherry-stained board',800,5,'board','b16c56'],
 ['mahogany-board','Dark-stained board',800,5,'board','674439'],
 ['teak-board','Oil-finished board',800,5,'board','bf965f'],
 ['plate','Iron plate',600,10,'plate','9daab0'],
 ['gear','Brass gear',240,8,'gear','c29c52'],
 ['spring','Steel spring',180,8,'spring','8394ac'],
 ['lens','Polished lens',180,7,'lens','9ed4dc'],
 ['aether-core','Aether core',180,18,'gem','efba65'],
 ['relay-core','Relay core',360,28,'relay','65a4af'],
 ['chain','Chain links',400,7,'chain','929a9f'],
 ['paper','Pulp paper',75,2,'cloth','eee3c4'],
 ['silica','Silica grit',350,2,'gem','c9b48a'],
 ['mortar','Lime mortar',500,3,'wax','c9c5ac'],
 ['hardtack','Hardwood fitting',300,4,'board','84613d'],
 ['sylvan','Sylvan silversteel billet',850,44,'ingot','b0bac0'],
 ['moonsteel','Moonsteel billet',900,48,'ingot','a3a3e4'],
 ['adamantium','Adamantium billet',1000,65,'ingot','9dbbd4'],
 ['ebony','Ebony billet',1000,54,'ingot','383747'],
 ['blackforge','Blackforge iron billet',1100,70,'ingot','51505a'],
 ['abyssal','Abyssal alloy billet',1000,85,'ingot','713d83']
];
export const CR02_MATERIALS=Object.freeze(rows.map(([key,name,weight,value,model,color])=>Object.freeze({id:'MX-CR02-'+key,key,name,weight,value,model,color})));
export const CR02_BY_ID=Object.freeze(Object.fromEntries(CR02_MATERIALS.map(x=>[x.id,x])));
export const CR02_TOOL_CAPS=Object.freeze({pickaxe:240,axe:180,shovel:160,hammer:200,hoe:180});
// Only ordinary terrestrial hide-bearing beasts; no humanoid or legendary rewards.
export const CR02_HIDE_BEASTS=Object.freeze(new Set([2,3,5,6,7,8,9,10,11,12,14,15,16,19,20,21,22,23,25,27,28,29,30].map(n=>'MX-B'+String(n).padStart(3,'0'))));

export const WORKSHOP_MATERIALS=Object.freeze([...CR02_MATERIALS,...CR03_MATERIALS,...UT05_MATERIALS,...SEED_ITEMS,...PRODUCE_ITEMS,...HERD_MATERIALS]);
export const WORKSHOP_BY_ID=Object.freeze({...CR02_BY_ID,...CR03_BY_ID,...Object.fromEntries([...UT05_MATERIALS,...SEED_ITEMS,...PRODUCE_ITEMS,...HERD_MATERIALS].map(x=>[x.id,x]))});
