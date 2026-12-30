import assert from 'node:assert/strict';import {GAMES,FACTIONS,CONTRACTS} from '../../src/engine/amusements.mjs';import {makeGame,poker,random} from '../../src/engine/amusement-games.mjs';import {validateTemplate,QuestMachine,createState} from '../../src/engine/quest-machine.mjs';
assert.equal(GAMES.length,45);assert.equal(new Set(GAMES.map(g=>g.id)).size,45);assert.equal(FACTIONS.length,8);
assert(poker([0,9,10,11,12]).value>poker([0,13,26,39,5]).value);
const play=(g,r)=>{
 if(g.id==='blackjack')g.act('stand');
 if(g.id==='poker'){g.act('hold',0);g.act('draw')}
 if(g.id==='baccarat')g.act('banker');
 if(g.id==='roulette')g.act('red');
 if(g.id==='dice')g.act('roll');
 if(g.id==='slots')g.act('spin');
 if(g.id==='highlow')g.act('higher');
 if(g.id==='war')g.act('card',0);
 if(g.id==='liar')g.bid[0]?g.act('call'):g.act('bid',[2,2]);
 if(g.id==='keno'){for(const i of [1,2,3,4])if(!g.picks.includes(i))g.act('pick',i);g.act('draw')}
 if(g.id==='nim'){const i=g.heaps.findIndex(n=>n>0);g.act('take',[i,1])}
 if(g.id==='ttt')g.act('place',g.board.findIndex(x=>!x));
 if(g.id==='connect')g.act('place',g.board.slice(0,7).findIndex(x=>!x));
 if(g.id==='reversi'){for(let i=0;i<36;i++)if(g.act('place',i))break;}
 if(g.id==='memory'){if(g.open.length===1){const j=g.tiles.findIndex((n,i)=>n===g.tiles[g.open[0]]&&i!==g.open[0]);g.act('tile',j)}else g.act('tile',g.tiles.findIndex((n,i)=>!g.matched.includes(i)&&!g.open.includes(i)))}
 if(g.id==='code'){for(const n of g.secret)g.act('color',n);g.act('submit')}
 if(['chess','hexmaster','draughts'].includes(g.id)){let i=g.selected;if(i===null||!g.legal.length){const ids=g.pieces.flatMap((v,i)=>v?.[0]==='w'?[i]:[]);for(const idx of ids.sort(()=>r()-.5)){g.act('square',idx);if(g.legal.length)break}}if(g.legal.length)g.act('square',g.legal[Math.floor(r()*g.legal.length)])}
 if(g.id==='backgammon'){const l=g.legal();g.act(l.length?'point':'pass',l[0])}
 if(g.id==='mahjong'){let found=false;for(let i=0;i<24&&!found;i++)if(g.free(i))for(let j=i+1;j<24;j++)if(g.free(j)&&g.tiles[i]===g.tiles[j]){g.act('tile',i);g.act('tile',j);found=true;break}}
};
let count=0;const coverage={};for(const d of GAMES.filter(d=>d.type==='table')){for(let seed=1;seed<=35;seed++){const g=makeGame(d.id,seed,.15),r=random(seed+99);let n=0;while(!g.done&&n++<500)play(g,r);assert(g.done,d.id+' did not finish seed '+seed);assert(Number.isFinite(g.ratio)&&g.ratio>=0&&g.ratio<=35);const old=g.ratio;assert(!g.act('roll'));assert.equal(g.ratio,old);count++;coverage[d.id]=(coverage[d.id]??0)+1}}
const giver={id:'iw:test.host',name:'Host',kind:'person',position:[0,1,0]};
for(const t of CONTRACTS){validateTemplate(t);const effects=[],m=new QuestMachine([t],createState('ga.test'),{bind:()=>giver,effect:a=>(effects.push(a.op),true)});const q=m.accept(t.id,{giver});assert(q);m.emit('talk',{id:giver.id});assert.equal(q.status,'active');m.emit('interact',{id:'ga.'+(t.id.endsWith('.championship')?'champion.':'win.')+t.faction});m.emit('talk',{id:giver.id});assert.equal(q.status,'success');assert(effects.includes('reward'))}
console.log(JSON.stringify({games:GAMES.length,table:GAMES.filter(g=>g.type==='table').length,arcade:GAMES.filter(g=>g.type==='arcade').length,race:GAMES.filter(g=>g.type==='race').length,rounds:count,coverage,contracts:CONTRACTS.length},null,2))
