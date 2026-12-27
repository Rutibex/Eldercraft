// FA04: visual-only geometric ornaments. These are reusable art primitives,
// never new item records, attacks, inventory or collectible rewards.
const add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,s)=>a.map(v=>v*s);
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
const brass=rgb('a28445'),dark=rgb('3d3e3b'),bone=rgb('ddcfad'),wood=rgb('765942'),ivory=rgb('eee0bd');
const PI=Math.PI;
export function lantern(m,hand,col){
 const top=add(hand,[.05,-.08,0]),bottom=add(top,[0,-.32,0]);m.tube(top,add(top,[0,.067,0]),.102,.058,brass,6);
 m.tube(bottom,add(bottom,[0,.05,0]),.103,.102,brass,6);
 m.ell(add(top,[0,-.16,0]),[.083,.126,.083],col,0,7,4);
 for(let i=0;i<6;i++){const a=i*PI/3,q=[Math.cos(a)*.093,0,Math.sin(a)*.093];m.tube(add(top,q),add(bottom,q),.013,.013,dark,4)}
 m.chain([add(top,[-.058,.045,0]),add(hand,[-.068,.025,0]),add(hand,[0,.065,0]),add(hand,[.068,.025,0]),add(top,[.058,.045,0])],[.013,.013,.013,.013,.013],brass,5)
}
export function bell(m,hand,col=brass){
 const top=add(hand,[0,-.08,0]),lip=add(top,[0,-.28,0]);m.tube(top,add(top,[0,-.15,0]),.055,.095,col,8);m.tube(add(top,[0,-.15,0]),lip,.095,.17,col,8);
 m.tube(lip,add(lip,[0,-.035,0]),.17,.185,dark,8);m.tube(top,add(hand,[0,.02,0]),.023,.025,dark,6);m.tube(add(top,[0,-.15,0]),add(lip,[0,-.075,0]),.022,.022,dark,6);m.ell(add(lip,[0,-.077,0]),[.045,.042,.045],col,0,6,3)
}
export function censer(m,hand,col=brass){
 const q=add(hand,[.025,-.37,0]);m.ell(q,[.11,.087,.11],col,0,8,4);m.tube(add(q,[0,.065,0]),add(q,[0,.13,0]),.105,.045,col,7);
 for(let i=0;i<4;i++){const t=i*PI/2,pt=add(q,[Math.cos(t)*.09,.02,Math.sin(t)*.09]);m.tube(hand,pt,.010,.007,dark,4)}
 for(let i=0;i<3;i++)m.ell(add(q,[.02*i,.13+i*.075,-.02*i]),[.035,.045,.035],rgb('9faea0'),0,6,3)
}
export function candle(m,point,s=.9){
 m.tube(point,add(point,[0,.14*s,0]),.034*s,.031*s,ivory,7);m.tube(add(point,[0,.14*s,0]),add(point,[0,.17*s,0]),.009*s,.005*s,dark,5);
 m.ell(add(point,[0,.208*s,0]),[.031*s,.055*s,.031*s],rgb('e5ac55'),-.12,6,3);m.ell(add(point,[.001,.198*s,0]),[.013*s,.034*s,.013*s],rgb('ffdf86'),0,6,3)
}
export function banner(m,hand,col,phase){
 const top=add(hand,[0,.75,0]),bottom=add(hand,[0,-.38,0]);m.tube(bottom,top,.027,.019,wood,6);
 m.tube(top,add(top,[0,.13,0]),.055,.003,brass,5);
 const a=add(top,[0,-.05,0]),b=add(a,[-.44,.0,.06*Math.sin(phase)]),c=add(b,[.05,-.48,.05*Math.sin(phase+.9)]),d=add(a,[0,-.55,0]);
 m.wing([a,b,c,add(c,[.11,-.09,0]),d],[col,col,dark,col]);m.tube(a,b,.025,.014,brass,6);
 const crest=add(a,[-.22,-.22,.035*Math.sin(phase)]);m.ell(crest,[.072,.095,.023],bone,0,7,3)
}
export function keyring(m,hand){
 const q=add(hand,[0,-.10,0]),pts=[];
 for(let i=0;i<=10;i++){const t=i*2*PI/10;pts.push(add(q,[.005,.07*Math.cos(t),.07*Math.sin(t)]))}
 m.chain(pts,pts.map(()=>.012),brass,5);
 for(let j=0;j<3;j++){const p=add(q,[.02,-.06,-.04+j*.04]),v=add(p,[.02,-.13-j*.025,0]);m.tube(p,v,.014,.015,brass,5);m.tube(v,add(v,[.048,.007,0]),.019,.015,brass,4)}
}
export function chainLoop(m,a,b,r=.04,col=dark){
 const pts=[];for(let i=0;i<=12;i++){const t=i/12*2*PI;pts.push(add(a,[Math.cos(t)*r,Math.sin(t)*r,0]))}m.chain(pts,pts.map(()=>r*.24),col,5);
 if(b)m.tube(a,b,.009,.009,col,4)
}
export function folio(m,p,col,turn=0){
 // Open book, no actual text or texture: faceted covers and pages.
 const c=Math.cos(turn),s=Math.sin(turn),q=(x,y,z)=>add(p,[x*c-z*s,y,x*s+z*c]);
 const left=[q(-.13,0,-.17),q(-.13,0,.17),q(0,.04,.16),q(0,.04,-.16)],right=[q(0,.04,-.16),q(0,.04,.16),q(.13,.0,.17),q(.13,0,-.17)];
 m.wing(left,[col,col,col,col]);m.wing(right,[col,col,col,col]);const A=left.map(v=>add(v,[0,.018,0])),B=right.map(v=>add(v,[0,.018,0]));m.wing(A,[ivory,bone,ivory,bone]);m.wing(B,[ivory,bone,ivory,bone]);
 m.tube(q(0,.02,-.16),q(0,.02,.16),.022,.022,col,6)
}
export function arbalistProp(m,hand,other,col=wood){
 // Abstract fantasy arbalist art only, no dimensions or firing mechanism.
 const end=add(hand,[.30,.05,0]),back=add(hand,[-.16,-.02,0]);m.ell(hand,[.22,.045,.046],col,.08,7,3);m.tube(back,end,.028,.023,col,6);
 const l=add(end,[-.07,.04,-.23]),r=add(end,[-.07,.04,.23]);m.chain([l,end,r],[.016,.045,.016],dark,6);m.tube(l,r,.004,.004,bone,4);
 if(other)m.ell(other,[.043,.04,.04],bone,0,6,3)
}
