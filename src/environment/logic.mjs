export const operations=['AND','OR','XOR','FIRST','SECOND'];
export function combine(a,b,op){
 switch(op){
  case 'AND':return a&&b;
  case 'OR':return a||b;
  case 'XOR':return a!==b;
  case 'FIRST':return a;
  case 'SECOND':return b;
  default:throw Error('Unknown mechanism operation');
 }
}
export const controls=[
 ['lever','Brass lever',1226.3,'meLever'],
 ['toggle','Watch switch',1225.35,'meSwitch'],
 ['pulse','Timed button',1224.4,'meButton']
];
export class Logic{
 constructor(data={lever:true,toggle:false,remaining:0,seconds:5,first:'AND',second:'OR',invert:false}){
  if(!data||!['lever','toggle','invert'].every(k=>typeof data[k]==='boolean')||
   !operations.includes(data.first)||!operations.includes(data.second)||
   !Number.isInteger(data.seconds)||data.seconds<1||data.seconds>30||!Number.isFinite(data.remaining)||data.remaining<0||data.remaining>data.seconds)throw Error('Invalid gate logic');
  for(const k of ['lever','toggle','invert','seconds','remaining','first','second'])this[k]=data[k];
 }
 save(){return {...this}}
 get pulse(){return this.remaining>0}
 use(id){
  if(id==='pulse')this.remaining=this.seconds;
  else if(id==='lever'||id==='toggle')this[id]=!this[id];
  else throw Error('Unknown control');
 }
 tick(dt){
  const was=this.pulse;
  this.remaining=Math.max(0,this.remaining-dt);
  return was!==this.pulse;
 }
 output(plates){
  const a=combine(plates,this.lever,this.first);
  return this.pulse||combine(a,this.toggle,this.second)!==this.invert;
 }
 *records(base){
  for(const [source,name,x,tile] of controls)yield {...base,source,name,template:'control',position:[x,5,1217.65],size:[.88,1.55],mode:'fixed',sprite:tile+(this[source]?'On':'Off'),actions:['use']};
 }
}
