/** Music selection only; no browser APIs. Tests exercise transitions and shuffles. */
export class MusicDirector {
 constructor(tracks,random=Math.random){
  if(!Array.isArray(tracks)||!tracks.length)throw Error('Music catalogue missing');
  this.tracks=tracks;this.byId=new Map(tracks.map(t=>[t.id,t]));this.random=random;
  this.recent=[];this.bags=new Map;this.scene={mode:'title',region:'any'};this.combatUntil=0;
  this.mood='title';this.active=null;this.lastRegion='';this.regionFirst=true;
 }
 update(input,now){
  if(input.mode==='menu')return this.mood;
  if(input.mode==='title'){this.scene={mode:'title',region:'any'};this.combatUntil=0;this.mood='title';return this.mood}
  if(input.mode==='death'){this.scene={mode:'death',region:input.region||'any'};this.combatUntil=0;this.mood='death';return this.mood}
  if(input.engaged)this.combatUntil=now+7000;
  if(this.scene.mode!=='play'||input.region!==this.scene.region)this.regionFirst=true;
  this.scene={...input,mode:'play'};
  this.mood=input.engaged||now<this.combatUntil?'combat':input.dungeon?'dungeon':input.town?'town':input.night?'night':'explore';
  return this.mood;
 }
 pool(mood=this.mood){
  const exact=this.tracks.filter(t=>t.kind===mood);
  if(mood==='title'||mood==='combat'||mood==='explore')return exact;
  if(mood==='death')return [];
  const extras={town:['malidor-road','amber-hives','silver-reeds'],night:['gloamweald','rain','pale-crown','vesper','aether'],dungeon:['sepulchral','violet-crucible','gloamweald']}[mood]||[];
  return [...new Map([...exact,...extras.map(k=>this.byId.get(k)).filter(Boolean)].map(t=>[t.id,t])).values()];
 }
 choose(){
  const mood=this.mood,pool=this.pool();if(!pool.length)return null;
  const region=this.scene.region||'any';
  // Whenever the player enters another province, offer its theme once if it
  // hasn't just been heard; the shared shuffled exploration bank then resumes.
  if(mood==='explore'&&this.regionFirst){
   this.regionFirst=false;const local=pool.find(t=>t.region===region);
   if(local&&!this.recent.slice(-5).includes(local.id)){this.removeFromBags(local.id);return this.remember(local)}
  }
  const key=mood;
  let bag=this.bags.get(key)||[];
  if(!bag.length){
   bag=pool.map(t=>t.id);
   for(let i=bag.length-1;i>0;i--){const j=Math.floor(Math.max(0,Math.min(.999999,this.random()))*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
   this.bags.set(key,bag);
  }
  let i=bag.findIndex(id=>!this.recent.slice(-Math.min(5,pool.length-1)).includes(id));
  if(i<0)i=bag.findIndex(id=>id!==this.recent.at(-1));
  if(i<0)i=0;
  const id=bag.splice(i,1)[0],t=this.byId.get(id);return this.remember(t);
 }
 removeFromBags(id){for(const bag of this.bags.values()){const i=bag.indexOf(id);if(i>=0)bag.splice(i,1)}}
 remember(t){this.recent.push(t.id);if(this.recent.length>24)this.recent.shift();this.active=t;return t}
 /** Exploration mood changes wait until the current piece ends, except entering
  * underground, title/death, or genuine combat transitions. */
 interrupt(previous,next){
  if(previous===next)return false;
  return previous==='title'||next==='title'||next==='death'||previous==='death'||previous==='combat'||next==='combat'||previous==='dungeon'||next==='dungeon';
 }
}
