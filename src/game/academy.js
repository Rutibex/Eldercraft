// Academy trials are local to one visit. All impacts use the live MS spell simulation.
const Academy=(()=>{
 const faculty=[
  ['Ilyra','Illusion',-10,-4,2,47,'Blind a caster before crossing open ground. Charm borrows goodwill, and it wears off.'],
  ['Sen Tal','Mysticism',-10,2,5,86,'Compare an ordinary strike with a siphon. You can only recover what your target actually loses.'],
  ['Rhea','Restoration',-10,8,8,75,'Test a healing beam on the patient in the east lane. A burst will also heal nearby foes.'],
  ['Oren','Alteration',10,-4,10,3,'Compare a ward with armour, then try the Foundry. A wall requires room for its entire footprint.'],
  ['Valla','Destruction',10,2,12,14,'The western sentinel resists half your fire. Try the same spell on the centre target.'],
  ['Merek','Conjuration',10,8,15,101,'The western sentinel is undead. Turn it, or call a companion and watch it attack the nearest sentinel.']
 ].map(([name,school,x,z,art,effect,lesson],i)=>({id:'tutor.'+i,name,school,x:x+1504.5,z:z+1456.5,art,effect,lesson}))
 const inside=()=>!!s&&Meridian.area()===6
 let owner,targets=[],time=0,trial=null,demo=null,summary='',feedback='',until=0
 function reset(){
  owner=s;time=0;trial=demo=null;feedback=summary='';until=0
  targets=['Ash Warden','Copper Sentinel','Wounded Scout'].map((name,i)=>({
   id:'practice.'+i,name,x:1500.5+i*4,y:10,z:1452.5,k:['MX-B116','MX-B166','MX-B005'][i],
   hp:i===2?35:150,maxhp:150,magicka:60,fatigue:60,h:1.65,yaw:Math.PI/2,hurt:-100,
   height:1.85,radius:.49,group:'practice',resist:i===0?{fire:50}:{}
  }))
  const active=s?.magic01?.active
  if(active)for(let i=active.length-1;i>=0;i--)if(active[i].target.startsWith('practice.')||active[i].source.startsWith('practice.'))active.splice(i,1)
 }
 function all(){
  if(!inside())return []
  if(owner!==s||!targets.length)reset()
  return targets
 }
 function get(id){return id?.startsWith('practice.')?all().find(t=>t.id===id):undefined}
 function near(){return inside()&&faculty.find(a=>Math.hypot(s.x-a.x,s.y-a.z)<2.65&&Math.abs(s.feet-10)<2)}
 function draw(add){
  if(!inside())return
  for(const a of faculty)add('villager'+a.art+'_0',a.x,a.z,0,{position:[a.x,10,a.z],size:[1.75,1.8],mode:'billboard',human:{id:'academy:'+a.name+':'+a.x+':'+a.z,height:1.8}})
 }
 function flash(text){feedback=text;until=time+2.2}
 function adjust(t,k,n){
  const b=get(t.id);if(!b)return 0
  const key=k==='health'?'hp':k,old=b[key]
  if(!Number.isFinite(old))return 0
  if(n<0&&key==='hp')n*=1-Math.min(.85,Pact.val(t.id,'shield')*.01)
  b[key]=Math.max(0,Math.min(key==='hp'?b.maxhp:60,old+n))
  const change=b[key]-old
  if(change){
   if(key==='hp'&&change<0){b.hurt=time;if(!b.hp)b.death=time}
   if(trial&&key==='hp'){trial.damage+=Math.max(0,-change);trial.healing+=Math.max(0,change)}
   flash(b.name+'  '+(change>0?'+':'')+change.toFixed(1)+' '+k)
  }
  return change
 }
 function start(mode){
  reset();MS.stop();Stage03.reset()
  s.sp=s.maxSP;s.fatigue=12
  trial={mode,damage:0,healing:0,spent:0,received:0,next:3,elapsed:0}
  if(mode==='Defense')s.hp=s.maxHP
  updateHUD();play();note(mode+' · 30 seconds · Shift + E for controls')
 }
 const result=t=>t.mode+' · '+t.damage.toFixed(1)+' damage · '+t.healing.toFixed(1)+' healing · '+t.spent.toFixed(1)+' Magicka · '+t.received.toFixed(1)+' taken'
 function finish(){
  if(!trial)return
  summary=result(trial);trial=null;note(summary)
 }
 function spent(n){if(trial&&inside())trial.spent+=n}
 function cast(a,t,eng){
  const key='III.'+String(a.effect).padStart(3,'0')
  const r={effect:key,shape:'beam',power:a.effect===75?30:12,duration:[3,47,101].includes(a.effect)?10:0}
  const sp=MagicCore.compile({id:'lesson.'+a.effect,rows:[r]})
  eng.pulse(sp,{caster:{id:a.id,team:'faculty',group:'faculty'},source:'actor',impact:{index:0,target:Pact.target(t)}})
  Stage03.lesson(sp.rows[0],[a.x,11.4,a.z],[t.x,11,t.z])
  flash(a.name+' · '+sp.rows[0].def.name+' → '+t.name)
 }
 function tick(dt,eng,player){
  if(!inside()){if(targets.length){reset();targets=[]}return}
  all();time+=dt
  if(demo){demo.left-=dt;if(demo.left<=0){const a=demo.a;demo=null;cast(a,targets[a.effect===75?2:a.effect===101?0:1],eng)}}
  const t=trial
  if(t){
   t.elapsed+=dt
   if(t.mode==='Moving target'&&!Pact.stopped(targets[1].id))targets[1].x=1504.5+2.55*Math.sin(time*1.9)
   if(t.mode==='Defense'&&time>=t.next){
    t.next+=3
    const a=faculty[4],from=[a.x,11.3,a.z],b=player()
    if(MC03.clear(from,b.pos)){
     const hp=s.hp,sp=MagicCore.compile({id:'lesson.duel',rows:[{effect:'III.014',power:Math.min(5,Math.max(0,hp-1)),shape:'beam'}]})
     engineHit(eng,sp,a,b)
     s.hp=Math.max(1,s.hp)
     t.received+=Math.max(0,hp-s.hp)
     Stage03.hostile(sp.rows[0],from)
     if(s.hp<=1)finish()
    }
   }
   if(time>=30)finish()
  }
  for(const b of targets){
   if(b.hp<=0||b===targets[2]&&b.hp===b.maxhp){
    b.delay=(b.delay??1.5)-dt
    if(b.delay<=0){b.hp=b===targets[2]?35:b.maxhp;delete b.delay}
   }else delete b.delay
  }
 }
 function engineHit(eng,sp,a,b){
  eng.trigger('hit','main');eng.trigger('hit','off');eng.trigger('hit','linked')
  eng.pulse(sp,{caster:{id:a.id,team:'faculty',group:'faculty'},source:'actor',impact:{index:0,target:b}})
 }
 function talk(a){
  if(!a||near()!==a)return
  const live=()=>near()===a
  windowUI('tutor',a.name+' · '+a.school,()=>'<div class="ms02"><p>'+a.lesson+'</p><p>My demonstration uses the north practice lanes. Turn towards the sentinels to see the result.</p><div class="msServices">'+
   button('Demonstrate '+MagicCore.effects['III.'+String(a.effect).padStart(3,'0')].name,()=>{if(live()){reset();demo={a,left:2};play();note('Look north · '+a.name+' is casting')}})+
   button('School spells',()=>{if(live()){Craft.visit(a.name,55,live,a.school);Craft.shop()}})+
   button('Spellmaking',()=>{if(live()){Craft.visit(a.name,55,live,a.school);Craft.maker(undefined,null,a.school)}})+
   button('Enchanting',()=>Inscription.open({label:a.name,d:55,live}))+button('Enchanted stock',()=>Armory.open({label:a.name,live,school:a.school,d:55}))+button('Practice trials',menu)+'</div>'+back()+'</div>')
 }
 function menu(){
  if(!inside())return
  all()
  windowUI('academy','Kestrel Academy',()=>'<div class="ms02"><p>North lanes · Ash Warden resists 50% fire. Copper Sentinel is unarmoured. Heal the Wounded Scout on the right.</p><p>West · Illusion, Mysticism, Restoration. East · Alteration, Destruction, Conjuration. Approach a teacher and press E.</p><p>'+esc(trial?result(trial):summary||'Each trial runs for 30 seconds. Defense refills Health and sends a fire bolt every three seconds. Stand in view of Valla.')+'</p><div class="msServices">'+
   ['Damage','Moving target','Healing','Defense'].map(n=>button(n,()=>start(n))).join('')+
   (trial?button('Finish early',()=>{finish();play()}):'')+
   button('Reset lanes and refill',()=>{reset();MS.stop();Stage03.reset();s.hp=s.maxHP;s.sp=s.maxSP;s.fatigue=12;updateHUD();play()})+
   button('Enchanting',()=>Inscription.open({label:'Academy',d:55,live:inside}))+button('Soul workshop',()=>Soul.open())+button('Legacies',()=>Legacies.open())+button('Enchanting academy',()=>Armory.lab())+button('EN04 · Equipment kit',()=>{Implements.kit();checkpoint();Craft.book()},s.flags.implements04)+button('EN01 · Issue / refill test kit',EN.install)+button('Academy library',()=>Craft.desk('Academy library',50,inside))+
   button('Visit Foundry',()=>Meridian.travelTo(7))+'</div>'+back()+'</div>')
 }
 function hud(c,w,h){
  if(!inside()||!c.fillText)return
  const cam={x:s.x,y:cameraY(),z:s.y,a:s.a,pitch}
  c.save();c.font='bold '+Math.max(12,Math.round(h/58))+'px Georgia';c.textAlign='center'
  function tag(text,x,y,color){
   const l=c.measureText(text).width+14
   c.fillStyle='#110e10dc';c.fillRect(x-l/2,y-15,l,21);c.fillStyle=color;c.fillText(text,x,y)
  }
  for(const a of [...faculty,...all()]){
   const q=MC10.project([a.x,12.22,a.z],cam,w,h)
   if(!q||q[2]<1||q[0]<0||q[0]>w)continue
   const first=s.magic01?.active.find(e=>e.target===a.id)
   const label=a.school?a.name+' · '+a.school:a.name+' '+Math.ceil(a.hp)+'/'+a.maxhp
   tag(label,q[0],q[1],a.school?'#ffda9b':'#acf3ec')
   if(first)tag(first.key+' '+Math.ceil(first.left)+'s',q[0],q[1]-22,'#e4bbff')
  }
  if(time<until)tag(feedback,w/2,h*.33,'#f7e3b6')
  if(trial)tag(Math.ceil(30-time)+'s · '+result(trial),w/2,h*.21,'#fff2c5')
  else if(summary)tag(summary,w/2,h*.21,'#fff2c5')
  c.restore()
 }
 return {animation:b=>({time:time*10,age:1000*(time-(b.hp?b.hurt:b.death)),dead:!b.hp,alt:false,beat:null}),all,get,near,talk,start,menu,reset,draw,hud,tick,adjust,spent,faculty,get summary(){return summary}}
})();
