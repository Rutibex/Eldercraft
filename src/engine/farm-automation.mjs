// UT07C7 — bounded directional automation. Targets are local cells only;
// no full world scans or implicit global farms.
export const FARM_AUTOMATION_BUDGET=4;
export const FARM_AUTOMATION_SOFT_MS=8;
export const FARM_AUTOMATION_PERIOD=4; // Aetherstone ticks
export const FARM_LOCAL_RANGE=36;
const directions=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
export function fieldTargets(p,dir,length=4){
 const d=directions[dir];if(!d)return [];
 const side=[d[2],0,-d[0]],out=[];
 for(let step=1;step<=length;step++)for(const lateral of [0,-1,1])out.push([p[0]+d[0]*step+side[0]*lateral,p[1]-1,p[2]+d[2]*step+side[2]*lateral]);
 return out;
}
export function intakeCells(p,dir){const d=directions[dir];return d?[[p[0]-d[0],p[1],p[2]-d[2]],[p[0]-d[0],p[1]-1,p[2]-d[2]]]:[]}
export const sourceWater=id=>id===21||id===6800;
export function irrigationAvailable(p,dir,read){return intakeCells(p,dir).some(q=>sourceWater(read(q)))}
export function frontCenter(p,dir,distance=2){const d=directions[dir];return d?[p[0]+.5+d[0]*distance,p[1],p[2]+.5+d[2]*distance]:null}
export function localBatch(list,cursor,budget=FARM_AUTOMATION_BUDGET){if(!list.length)return {rows:[],next:0};const start=cursor%list.length,n=Math.min(budget,list.length);return {rows:Array.from({length:n},(_,j)=>list[(start+j)%list.length]),next:(start+n)%list.length}}
export function incubationStep(progress,previous,now,duration,powered){
 const dt=Number.isFinite(previous)&&Number.isFinite(now)?now-previous:0;
 return Math.min(duration,progress+(powered&&dt>0&&dt<=.35?dt:0));
}
