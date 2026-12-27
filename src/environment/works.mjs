export const X=1178.5, Z=1222, LIFT='wo:works:lift', LAND='wo:works:landing';
export const order=[0,2,1];
export function pose(t){return [X,5+Math.min(3,t),Z+Math.max(0,t-3)]}
export function onDeck(p,deck){
 return Math.abs(p[0]-deck[0])<1.82&&Math.abs(p[2]-deck[2])<1.52&&Math.abs(p[1]-deck[1]-.2)<.035;
}
export function cargo(bodies,ledger){
 const ids=new Set(),todo=[LIFT];
 while(todo.length){
  const id=todo.pop();
  for(const b of bodies)if(!ids.has(b.id)&&ledger.get(b.id)?.contacts.includes(id)){ids.add(b.id);todo.push(b.id)}
 }
 return {ids,kg:ledger.get(LIFT)?.aboveKg||0};
}
export class Works{
 constructor(data={version:1,t:0,goal:0,code:0,gate:0,won:false}){
  if(data?.version!==1||![0,6].includes(data.goal)||!Number.isFinite(data.t)||data.t<0||data.t>6||!Number.isInteger(data.code)||data.code<0||data.code>3||!Number.isFinite(data.gate)||data.gate<0||data.gate>2.9||typeof data.won!=='boolean')throw Error('Invalid freight works');
  const {t,goal,code,gate,won}=data;Object.assign(this,{t,goal,code,gate,won,kg:0,stop:''});
 }
 save(){const {t,goal,code,gate,won}=this;return {version:1,t,goal,code,gate,won}}
 get balanced(){return this.kg>=12.4-1e-6&&this.kg<=13.5+1e-6}
 get ready(){return this.t===6&&this.balanced}
 press(i){
  if(!this.ready||this.code===3)return false;
  if(i!==order[this.code]){this.code=0;return false}
  this.code++;return true;
 }
 next(dt){
  const dir=Math.sign(this.goal-this.t);
  const end=(this.t-3)*dir<0?3:this.goal;
  return this.t+dir*Math.min(Math.abs(end-this.t),1.65*dt);
 }
 *records(){
  const base={map:'island',location:'ground',material:'oak',actions:['inspect'],massKg:0,quantity:1,rotation:[0,0,0],mode:'fixed'};
  function make(source,name,position,size,sprite,template=source){return {...base,source,name,position,size,sprite,template}}
  yield make('lift','Freight lift',pose(this.t),[3.6,3],'meDeck');
  yield make('landing','Upper landing',[X,8,1229],[9,5],'meDeck');
  for(const dx of [-4,0,4])for(const dz of [-1.98,1.98]){
   yield make('pier'+(dx+4)+(dz<0?'n':'s'),'Dock pier',[X+dx,5,1229+dz],[.62,3],'meBrick','pier');
  }
  yield make('lintel','Gate housing',[X,11.1,1228.83],[3.4,3.1],'meBrick','wing');
  yield make('grille','Counterweight gate',[X,8.2+this.gate,1229],[2.6,2.9],'meBars');
  for(const s of [-1,1])yield make('wall'+(s+1),'Gatehouse',[X+s*2.9,8.2,1229],[3.2,3.3],'meBrick','wing');
  for(let i=0;i<3;i++)yield make('key'+i,'Seal '+(i+1),[X+1.85+i*.91,8.2,1228.7],[.84,1.48],'meSeal'+(order.indexOf(i)+1)+(order.slice(0,this.code).includes(i)?'On':'Off'),'seal');
  yield make('bell','Arrival bell',[X,8.2,1230.85],[.94,1.65],this.won?'meRinging':'meBell','bell');
 }
}
