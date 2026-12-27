// Quick slots and the spellbook share one ordered list.
export const spells=Object.freeze([
 ['Ember',2,'Destruction','Heat a surface, kindle dry fuel or melt ice.','#ff833d'],
 ['Rime',2,'Alteration','Chill a target, freeze clear water or quench flames.','#86edff'],
 ['Raincall',2,'Restoration','Soak one target. Sudden cooling can shatter hot glass.','#609cff'],
 ['Gale',3,'Alteration','Push a loose object. Hold Shift while casting to pull.','#a5ffdb'],
 ['Unseen Hand',1,'Mysticism','Operate a visible lever, switch or timed button.','#ebaeff'],
 ['Fracture',4,'Destruction','Deal 24 integrity damage to a construction block.','#ffbe64'],
 ['Knit Stone',3,'Restoration','Restore half the integrity of a damaged block.','#bbef6d']
].map(([name,cost,skill,description,color],i)=>Object.freeze({name,cost,skill,description,color,index:i})));
export const lookup=name=>spells.find(x=>x.name===name);
export function impulse(kg,yaw,pull){
 if(!Number.isFinite(kg)||kg<=0||kg>80)return null;
 const v=Math.min(10,24/Math.sqrt(kg))*(pull?-1:1);
 return [v*Math.cos(yaw),Math.min(3,Math.abs(v)*.38),v*Math.sin(yaw)];
}
export function cast(spell,player,apply){
 if(!spell||!Number.isFinite(player.sp)||player.sp<spell.cost)throw Error('Not enough magicka.');
 // Nested world edits can checkpoint. Debit before the first edit.
 player.sp-=spell.cost;
 try{return apply(spell)}
 catch(err){player.sp+=spell.cost;throw err}
}
