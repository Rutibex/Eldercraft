// BK01 — native vertex-coloured bookbindings, varying footprint, thickness, paper,
// cloth/leather/metal, ornamental motif, corners, spine ribs, clasps and bookmarks.
import {BOOK_BINDINGS} from './book-bindings.mjs?v=BK05';
export {BOOK_BINDINGS};
const rgb=s=>[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255),shade=(c,k)=>c.map(x=>Math.min(1,x*k)),TAU=Math.PI*2;
export function buildBook(m,b){
 const w=b.width,l=b.length,t=b.thickness,c=rgb(b.cover),edge=rgb(b.metal),dark=shade(c,.60),hi=shade(c,1.25),page=rgb(b.edge===1?'c9ad72':b.edge===2?'b5a487':'e3d4ad'),gilt=shade(edge,1.08),form=b.form;
 const B=(x,y,z,a,h,q,col)=>m.box([x,y,z],[a/2,h/2,q/2],col),tube=(a,b,r,s,c,n=7)=>m.tube(a,b,r,s,c,n),line=(a,b,col=gilt,r=.0017)=>tube(a,b,r,r,col,5),disk=(x,y,z,r,c,n=10)=>tube([x,y-.0005,z],[x,y+.002,z],r,r,c,n);
 const cover=form===0?.0026:form===6?.008:.0055,top=t+cover*2;
 // Octagonal / bevelled cover corners on half of bindings, square on ledgers.
 function board(y,color){const x=w/2,z=l/2,cut=form===4||form===5?.12*w:form===0?.022*w:.035*w;const q=[[-x+cut,-z],[x-cut,-z],[x,-z+cut],[x,z-cut],[x-cut,z],[-x+cut,z],[-x,z-cut],[-x,-z+cut]];
 for(let i=0;i<q.length;i++){const j=(i+1)%q.length,a=q[i],b=q[j];m.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+cover,b[1]],[a[0],y+cover,a[1]],dark);m.tri([0,y+cover,0],[a[0],y+cover,a[1]],[b[0],y+cover,b[1]],color);m.tri([0,y,0],[b[0],y,b[1]],[a[0],y,a[1]],color)}}
 board(0,c);B(w*.012,cover+t/2,0,w*.92,t,l*.93,page);board(t+cover,c);
 // individually visible paper edges, rounded leather spine and raised joints
 for(let i=1;i<=Math.max(3,Math.min(16,Math.round(t/.003)));i++){let y=cover+t*i/(Math.max(3,Math.min(16,Math.round(t/.003)))+1);line([w*.473,y,-l*.455],[w*.473,y,l*.455],shade(page,.84+(i%3)*.05),.00048)}
 if(form!==0){tube([-w*.475,top/2,-l*.49],[-w*.475,top/2,l*.49],Math.max(.005,top*.24),Math.max(.005,top*.24),dark,10);for(let i=0;i<b.bands;i++){let z=-l*.38+(i+.5)*l*.76/b.bands;B(-w*.473,top/2,z,.014,top*1.02,l*.035,hi)}}
 const y=top+.0018,xx=w*.37,zz=l*.40;
 if(form!==0&&b.motif%3!==0){for(let side of [-1,1]){line([side*xx,y,-zz],[side*xx,y,zz],edge);line([-xx,y,side*zz],[xx,y,side*zz],edge)}}
 if(form===3||form===6||b.motif%4===1){for(let a of [-1,1])for(let s of [-1,1]){B(a*w*.415,y,s*l*.435,w*.14,.003,l*.13,edge);disk(a*w*.415,y+.002,s*l*.435,.003,dark,6)}}
 const rr=Math.min(w,l)*.22,motif=b.motif;
 if(motif===0||motif===7){B(0,y,0,w*.44,.001,l*.22,shade(c,1.5));for(let j=0;j<3;j++)line([-w*.19,y+.003,(-1+j)*l*.055],[w*(j===1?.17:.11),y+.003,(-1+j)*l*.055],edge,.0012)}
 else if(motif===1||motif===8){let n=motif===1?6:8;for(let j=0;j<n;j++){const a=j*TAU/n,bb=(j+2)*TAU/n;line([rr*Math.cos(a),y,rr*Math.sin(a)],[rr*Math.cos(bb),y,rr*Math.sin(bb)],gilt)}disk(0,y,0,rr*.12,hi,6)}
 else if(motif===2||motif===9){m.torus([0,y,0],rr,rr*.08,edge,'y',1,12);m.torus([0,y+.002,0],rr*.58,rr*.045,gilt,'y',1,10);B(0,y+.001,0,rr*.15,.003,rr*1.4,edge)}
 else if(motif===3||motif===10){line([-rr,y,0],[rr,y,0],gilt);line([0,y,-rr],[0,y,rr],gilt);for(let a of [-1,1])for(let s of [-1,1])disk(a*rr*.62,y,s*rr*.62,rr*.16,edge,4)}
 else if(motif===4||motif===11){for(let j=0;j<4;j++){const z=(j-1.5)*rr*.48;line([-rr*.75,y,z],[rr*.75,y,z],edge);disk((j%2?1:-1)*rr*.78,y,z,rr*.11,edge,5)}}
 else if(motif===5||motif===12){for(let j=0;j<5;j++){let a=j*TAU/5;disk(rr*.73*Math.cos(a),y,rr*.73*Math.sin(a),rr*.28,hi,7)}disk(0,y+.002,0,rr*.24,gilt,7)}
 else {let n=motif===6?4:5;disk(0,y,0,rr*1.03,edge,n);disk(0,y+.003,0,rr*.76,dark,n);disk(0,y+.005,0,rr*.38,hi,n)}
 if(b.clasp&&form!==0)for(let j=0;j<(b.clasp===3?2:1);j++){const z=(j===0?-.21:.21)*l;B(w*.46,top*.51,z,w*.07,top+.010,l*.09,dark);B(w*.40,y,z,w*.22,.004,l*.09,edge);disk(w*.32,y+.003,z,.005,gilt,6)}
 if(b.ribbon){const col=rgb(['7e3830','9b4035','365479','646d36'][b.ribbon]);B(w*.21,cover+t*.55,l*.5,w*.045,.002,l*.16,col);m.tri([w*.185,cover+t*.55,l*.58],[w*.235,cover+t*.55,l*.58],[w*.21,cover+t*.55,l*.64],col)}
 if(b.wear===2){for(let j=0;j<3;j++){let x=w*.24-(j*.03),z=-l*.34+j*.015;line([x,y+.001,z],[x+.014,y+.001,z+.012],shade(c,.71),.0008)}}
}
