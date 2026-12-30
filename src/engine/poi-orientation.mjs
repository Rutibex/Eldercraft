// QA01: common orientation semantics. Bookcase local +Z is the open
// front; centre panel orientation 4 spans Z, 5 spans X.
export const SHELF_DIRECTIONS=Object.freeze([[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].map(Object.freeze));
const plus=(p,d,n=1,dy=0)=>[p[0]+d[0]*n,p[1]+dy,p[2]+d[2]*n];
export function shelfFacing(p,authored,solid){
 if(!Number.isInteger(authored)||authored<0||authored>3)return authored;
 const candidates=[];
 for(let dir=0;dir<4;dir++){
  const v=SHELF_DIRECTIONS[dir],back=SHELF_DIRECTIONS[dir^1],back0=solid(plus(p,back)),back1=solid(plus(p,back,1,1));
  const front0=solid(plus(p,v)),front1=solid(plus(p,v,1,1));
  if(front0||front1||!back0&&!back1)continue;
  const frontDepth=Number(!solid(plus(p,v,2)))+Number(!solid(plus(p,v,2,1)));
  candidates.push({dir,score:3*Number(back0)+2*Number(back1)+frontDepth+(dir===authored?.25:0)});
 }
 candidates.sort((a,b)=>b.score-a.score||a.dir-b.dir);
 return candidates[0]?.dir??authored;
}
const panel=/^(.+)_panel_([45])$/;
const cache=new WeakMap();
const wall=m=>typeof m==='number'?m!==0&&m!==6800&&m!==6801:typeof m==='string'&&!/^air$|^water$|^lava$|^(?:grass|dirt|sand|gravel|ice|rubble|flagstone|tile|slate|shingles|thatch)(?:_|$)/.test(m);
// Construct only the authored courses needed by panel rows, and preserve
// intentional isolated screens unless an axial wall run is clearly implied.
export function alignPOIPanel(design,row,fallback=row[6]){
 const match=typeof row[6]==='string'&&row[6].match(panel);if(!match)return fallback;
 const [u,y,v,w,h,d]=row;
 if(w>d)return match[1]+'_panel_5';
 if(d>w)return match[1]+'_panel_4';
 if(w!==1||d!==1)return fallback;
 let index=cache.get(design);if(!index){index=new Map();cache.set(design,index)}
 let rows=index.get(y);if(!rows){rows=new Map();for(const b of design.blocks){if(y<b[1]||y>=b[1]+b[4])continue;for(let z=b[2];z<b[2]+b[5];z++)for(let x=b[0];x<b[0]+b[3];x++)rows.set(x+','+z,b[6])}index.set(y,rows)}
 const along=(dx,dz)=>{let score=0,hits=0;for(const sign of [-1,1])for(let dist=1;dist<=3;dist++){const b=rows.get((u+dx*dist*sign)+','+(v+dz*dist*sign));if(wall(b)){hits++;score+=(dist===1?5:dist===2?2:1)+(typeof b==='string'&&panel.test(b)?2:0);break}}return score+(hits===2?2:0)};
 const X=along(1,0),Z=along(0,1);
 if(X>=4&&X>Z+1)return match[1]+'_panel_5';
 if(Z>=4&&Z>X+1)return match[1]+'_panel_4';
 return fallback;
}
