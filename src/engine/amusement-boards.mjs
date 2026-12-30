// Additional strategy tables. Imperially themed chess variant and draughts,
// a simplified one-die race on a backgammon board, and tile solitaire.
const value={p:1,n:3,b:3,r:5,q:9,k:100,h:8};
const sign=p=>p?.[0]??'',kind=p=>p?.[1]??'',other=k=>k==='w'?'b':'w';
export const symbols={wp:'♙',wn:'♘',wb:'♗',wr:'♖',wq:'♕',wk:'♔',wh:'✶',bp:'♟',bn:'♞',bb:'♝',br:'♜',bq:'♛',bk:'♚',bh:'✷'};
function rays(b,i,side,directions,one=false){const x=i%8,y=i/8|0,out=[];for(const [dx,dy] of directions){for(let n=1;n<8;n++){const a=x+dx*n,z=y+dy*n;if(a<0||a>=8||z<0||z>=8)break;const j=z*8+a;if(sign(b[j])===side)break;out.push(j);if(b[j]||one)break}}return out}
const R=[[1,0],[-1,0],[0,1],[0,-1]],B=[[1,1],[1,-1],[-1,1],[-1,-1]],N=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
function pseudo(b,i,attacks=false){const p=b[i],s=sign(p),k=kind(p),y=i/8|0,x=i%8;if(!p)return [];
 if(k==='p'){const dy=s==='w'?-1:1,out=[];for(const dx of [-1,1]){const a=x+dx,z=y+dy;if(a>=0&&a<8&&z>=0&&z<8&&(attacks||b[z*8+a]&&sign(b[z*8+a])!==s))out.push(z*8+a)}if(attacks)return out;const j=i+dy*8;if(j>=0&&j<64&&!b[j]){out.push(j);if(y===(s==='w'?6:1)&&!b[i+dy*16])out.push(i+dy*16)}return out}
 if(k==='n')return rays(b,i,s,N,true);if(k==='b')return rays(b,i,s,B);if(k==='r')return rays(b,i,s,R);if(k==='q')return rays(b,i,s,[...R,...B]);if(k==='h')return [...new Set([...rays(b,i,s,R),...rays(b,i,s,N,true)])];return rays(b,i,s,[...R,...B],true)}
function checked(b,s){const k=b.indexOf(s+'k');return k<0||b.some((p,i)=>sign(p)===other(s)&&pseudo(b,i,true).includes(k))}
function moves(b,s){const out=[];b.forEach((p,i)=>{if(sign(p)!==s)return;for(const j of pseudo(b,i)){if(kind(b[j])==='k')continue;const n=b.slice();n[j]=n[i];n[i]=null;if(kind(n[j])==='p'&&(j<8||j>=56))n[j]=s+'q';if(!checked(n,s))out.push([i,j,n])}});return out}
function chess(g,finish,r,good){const variant=g.id==='hexmaster',back=variant?'rnbhkbnr':'rnbqkbnr';g.pieces=[...back].map(k=>'b'+k).concat(Array(8).fill('bp'),Array(32).fill(null),Array(8).fill('wp'),[...back].map(k=>'w'+k));g.selected=null;g.legal=[];g.turn=0;
 const checkEnd=s=>{if(moves(g.pieces,s).length)return false;finish(checked(g.pieces,s)?s==='b'?3:0:1,checked(g.pieces,s)?'Checkmate.':'Stalemate.');return true};
 g.act=(a,i)=>{if(g.done||a!=='square'||!Number.isInteger(i)||i<0||i>63)return false;const ms=moves(g.pieces,'w');
  if(sign(g.pieces[i])==='w'){g.selected=i;g.legal=ms.filter(q=>q[0]===i).map(q=>q[1]);return true}
  const q=ms.find(q=>q[0]===g.selected&&q[1]===i);if(!q)return false;g.pieces=q[2];g.selected=null;g.legal=[];if(checkEnd('b'))return true;
  const options=moves(g.pieces,'b');let m=options[Math.floor(r()*options.length)];if(!good())m=options.sort((a,b)=>((value[kind(g.pieces[b[1]])]??0)- (value[kind(g.pieces[a[1]])]??0))*10+r()-.5)[0];g.pieces=m[2];g.turn++;if(!checkEnd('w')&&g.turn>=100)finish(1,'The hundred-move limit is reached.');else g.text=checked(g.pieces,'w')?'Your king is in check.':'Your turn.';return true}
}
function draughtMoves(b,side,only=null){const capture=[],simple=[];b.forEach((p,i)=>{if(sign(p)!==side||only!==null&&i!==only)return;const x=i%8,y=i/8|0;for(const dy of kind(p)==='k'?[-1,1]:[side==='w'?-1:1])for(const dx of [-1,1]){const a=x+dx,z=y+dy,j=z*8+a;if(a<0||a>7||z<0||z>7)continue;if(!b[j])simple.push([i,j,null]);else if(sign(b[j])!==side){const u=a+dx,v=z+dy,k=v*8+u;if(u>=0&&u<8&&v>=0&&v<8&&!b[k])capture.push([i,k,j])}}});return capture.length?capture:only!==null?[]:simple}
function draughts(g,finish,r,good){g.pieces=Array.from({length:64},(_,i)=>(i%8+(i/8|0))%2===1?(i<24?'bp':i>=40?'wp':null):null);g.selected=null;g.legal=[];g.chain=null;
 const play=(m)=>{const [i,j,k]=m;g.pieces[j]=g.pieces[i];g.pieces[i]=null;if(k!==null)g.pieces[k]=null;const s=sign(g.pieces[j]);const crowned=kind(g.pieces[j])==='p'&&(s==='w'?j<8:j>=56);if(crowned)g.pieces[j]=s+'k';return !crowned&&k!==null&&draughtMoves(g.pieces,s,j).length>0};
 g.act=(a,i)=>{if(g.done||a!=='square'||!Number.isInteger(i)||i<0||i>63)return false;const ms=draughtMoves(g.pieces,'w',g.chain);if(sign(g.pieces[i])==='w'&&(g.chain===null||g.chain===i)){g.selected=i;g.legal=ms.filter(q=>q[0]===i).map(q=>q[1]);return true}
 const m=ms.find(q=>q[0]===g.selected&&q[1]===i);if(!m)return false;if(play(m)){g.chain=g.selected=i;g.legal=draughtMoves(g.pieces,'w',i).map(q=>q[1]);return true}g.selected=g.chain=null;g.legal=[];let opts=draughtMoves(g.pieces,'b');if(!opts.length){finish(3,'No rival move remains.');return true}let b=good()?opts[Math.floor(r()*opts.length)]:opts.sort((a,b)=>(b[2]!==null)-(a[2]!==null)||b[1]-a[1])[0];while(play(b)){opts=draughtMoves(g.pieces,'b',b[1]);b=opts[Math.floor(r()*opts.length)]}if(!draughtMoves(g.pieces,'w').length)finish(0,'No moves remain.');else if(++g.turn>=100)finish(1,'Draw after 100 turns.');return true}
}
function raceboard(g,finish,r,good){g.points=Array(24).fill(0);g.points[0]=5;g.points[11]=3;g.points[23]=-5;g.points[12]=-3;g.off=[0,0];g.bar=[0,0];const roll=()=>1+Math.floor(r()*6);g.die=roll();
 function legal(s,d){const idx=s===1?0:1,bar=g.bar[idx];if(bar){const j=s===1?d-1:24-d;return g.points[j]*s>=-1?[[-1,j]]:[]}const out=[];for(let i=0;i<24;i++)if(g.points[i]*s>0){const j=i+d*s;if(j<0||j>=24){if(!g.points.some((v,k)=>v*s>0&&(s===1?k<18:k>=6)))out.push([i,-1])}else if(g.points[j]*s>=-1)out.push([i,j])}return out}
 function move([i,j],s){const idx=s===1?0:1;if(i<0)g.bar[idx]--;else g.points[i]-=s;if(j<0)g.off[idx]++;else{if(g.points[j]===-s){g.points[j]=0;g.bar[1-idx]++}g.points[j]+=s}}
 g.act=(a,i)=>{if(g.done)return false;const ms=legal(1,g.die);if(a==='pass'&&!ms.length){}else if(a==='point'&&ms.some(q=>q[0]===i))move(ms.find(q=>q[0]===i),1);else return false;if(g.off[0]>=8){finish(3,'All your counters home!');return true}
 const d=roll(),opts=legal(-1,d);if(opts.length)move(good()?opts[Math.floor(r()*opts.length)]:opts.sort((a,b)=>(a[1]===-1?-100:a[1])-(b[1]===-1?-100:b[1]))[0],-1);g.text='Rival rolled '+d+(opts.length?' and moved.':' and passed.');if(g.off[1]>=8)finish(0,'Rival bears off all counters.');else if(++g.turn>=200)finish(1,'Draw at the move limit.');g.die=roll();return true};
 g.legal=()=>legal(1,g.die).map(q=>q[0])
}
function tiles(g,finish,r){g.tiles=Array(24).fill(null);g.selected=null;const pairs=Array.from({length:12},(_,i)=>i%6);for(let i=pairs.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]]}for(let row=0;row<4;row++)for(let j=0;j<3;j++){const v=pairs[row*3+j];g.tiles[row*6+j]=g.tiles[row*6+5-j]=v}
 const free=i=>g.tiles[i]!==null&&(i%6===0||i%6===5||g.tiles[i-1]===null||g.tiles[i+1]===null);
 g.free=free;g.act=(a,i)=>{if(g.done||a!=='tile'||!free(i))return false;if(g.selected===null||g.tiles[i]!==g.tiles[g.selected]||i===g.selected){g.selected=i;return true}g.tiles[i]=g.tiles[g.selected]=null;g.selected=null;if(g.tiles.every(x=>x===null))finish(2,'All matching tiles cleared!');else if(!g.tiles.some((v,i)=>free(i)&&g.tiles.some((w,j)=>i!==j&&free(j)&&v===w)))finish(0,'No open matching pairs.');return true}
}
export function advancedBoard(g,finish,r,good){if(g.id==='chess'||g.id==='hexmaster')chess(g,finish,r,good);else if(g.id==='draughts')draughts(g,finish,r,good);else if(g.id==='backgammon')raceboard(g,finish,r,good);else if(g.id==='mahjong')tiles(g,finish,r);else return false;return true}
