// MD21. Native 32-pixel drawings with separate document and display state.
export const finishes=['Oxblood','Midnight','Moss','Chestnut','Indigo','Amber','Plum','Teal'];
export const bands=['Plain','Gilded','Diamond','Sun','Cross stitch'];
const titles=['Tide ledger','Illuminated psalter','Field journal','Herbal codex','Chained grimoire','Guild accounts','Pocket diary','Court histories',
 'Harbour writ','Sealed pardon','Letter from home','Market notice','Temple hymn','Guild charter','Cipher strip','Last testament',
 'The Salt Road','Veyr soundings','Abbey grounds','Greywatch vaults','Pilgrim trail','Orchard survey','Smuggler chart','Star atlas',
 'Swan quill','Raven quill','Ink bottle','Pen cup','Wax seal','Wax sticks','Writing slate','Desk set'];
const texts=[
 'Third tide. Four barrels landed from the White Gull. The fifth came ashore on its own, dry inside, with my name painted on the lid.',
 'Keep a lamp for those at sea. Keep a second for those who come home changed. Leave the third unlit until the door is barred.',
 'The deer have stopped crossing the old causeway. Today I found their tracks on the far bank. All the prints led out of the water.',
 'Silverleaf folds at sunrise. Gather only the open leaves. The women of the upper valley sew them into the hems of travelling cloaks.',
 'The chain runs through the cover and down into the stone. Someone has added a warning in a newer hand. “If the pages turn by themselves, step back.”',
 'Paid to the cooper, six crowns. Paid to the diver, nine. Paid to the widow of the diver, the remaining balance.',
 'I remember the orchard gate being blue. Father remembers it red. The painter swears he has never worked here. Tomorrow I will ask the trees.',
 'At the winter court the empty chair received the first cup. By the time the queen rose to speak, the cup was dry.',
 'Admit the bearer and one laden cart through the river gate before the evening bell. Record the colour of the horse.',
 'By order of the court, the ferryman may return to his house. The prohibition against crossing the river remains in force.',
 'Mara, the roof is sound again. I left your boots by the stove. Come before the pears fall or your little brother will eat every one.',
 'Saturday at the lower square. Bread, wool and lamp oil. The bellmaker seeks a hearing apprentice. Apply in person.',
 'From the dark a single oar, from the foam a silver thread. Draw the little boat to shore, bring us news of those who fled.',
 'Every master shall teach one child of the harbour each winter. The guild shall furnish ink, paper and one warm meal a day.',
 'Read the first word of every line.\nUnder the bridge lie the stones.\nThird among them bears a rose.\nArch your back to pass beneath.',
 'To my daughter I leave the mill. To my son I leave the key. I trust the two of you can manage a conversation.',
 'The red route follows the salt wagons. The eastern cross marks the last well before the pass.',
 'Blue channels mark the deep water. The red cross records the loss of the White Gull.',
 'The cloister surrounds a dry courtyard. The archivist marked the eastern gate in red.',
 'The narrow passage connects the two vaults. A red cross marks the walled stair.',
 'Follow the red path between the hills. The shrine stands beyond the last ridge.',
 'The numbered plots were erased after the flood. The red cross marks the surviving gate.',
 'Land on the western shore. Cross the reeds to the mark before the tide turns.',
 'The seven bright stars form the Ferryman. The red star is his lantern.'
];
export const designs=Object.freeze(Object.fromEntries(titles.flatMap((title,n)=>[.8,1,1.22].map((scale,s)=>{
 const id='scribe'+String(n).padStart(2,'0')+'-'+s;
 const [width,height]=n<8?[[21,21],[28,23],[17,19],[24,24],[27,22],[26,19],[13,16],[29,24]][n]:n<16?[n===14?13:24,19]:n<24?[29,22]:[[16,25],[16,24],[10,12],[15,24],[11,15],[17,12],[22,19],[24,22]][n-24];
 const w=+(width*scale/100).toFixed(3),h=+(height*scale/100).toFixed(3);
 return [id,Object.freeze({id,n,s,title,name:title+' · '+['Small','Standard','Grand'][s],family:['Books','Scrolls and letters','Maps','Writing supplies'][n>>3],tableware:true,scribe:true,document:n<24,mode:'billboard',w,h,r:w*.43,material:n<8?'leather':n<24?'paper':n===26?'glass':n===28?'brass':n===30?'slate':'oak',kg:+(width*height*scale*scale*(n<8?.0014:n<24?.00026:.0008)).toFixed(3)})]
}))));
export function defaults(d){return {finish:[0,1,3,2,6,7,4,5][d.n%8],band:d.n%5,open:[1,3,10,11,16,18,19,21,23].includes(d.n),text:texts[d.n]??''}}
export function check(d,v){
 if(!v||Object.keys(v).length!==4||typeof v.open!=='boolean'||typeof v.text!=='string'||v.text.length>2000||(!d.document&&(v.open||v.text))||!Number.isInteger(v.finish)||!finishes[v.finish]||!Number.isInteger(v.band)||!bands[v.band])throw Error('Invalid manuscript');
 return Object.freeze({...v});
}
export function paint(d,v,hues,cat,weather,skin){
 const n=d.n,a=[],out=new Uint8ClampedArray(65536);
 const dye=(k,c)=>cat[hues[k]]?.rgb?.reduce((x,y)=>256*x+y,0)??c;
 const cover=dye('primary',[0xa0373b,0x344770,0x48734b,0x925537,0x5652ab,0xc78034,0x853d71,0x277877][v.finish]),gold=dye('trim',0xf3bf5b),paper=dye('secondary',0xf5d590),ink=0x211a27,brown=0x845139,white=0xfff2bf,red=0xb72d39,blue=0x478ba0,green=0x708846;
 function p(x,y,c,m=1){x=Math.round(x);y=Math.round(y);if(x>=0&&x<32&&y>=0&&y<32)a[y*32+x]=[c,m]}
 function line(x,y,X,Y,c,m=1){const l=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let j=0;j<=l;j++)p(x+(X-x)*j/l,y+(Y-y)*j/l,c,m)}
 function box(x,y,w,h,c,m=1){for(let j=0;j<h;j++)line(x,y+j,x+w-1,y+j,c,m)}
 function oval(x,y,w,h,c,m=1){for(let j=-h;j<=h;j++){const r=Math.round(w*Math.sqrt(1-j*j/h/h));line(x-r,y+j,x+r,y+j,c,m)}}
 function gem(x,y,c){for(let j=-3;j<=3;j++)line(x-3+Math.abs(j),y+j,x+3-Math.abs(j),y+j,c);p(x-1,y-1,white)}
 function motif(x,y){
  if(v.band===0)box(x-3,y,7,1,gold);
  if(v.band===1){box(x-4,y-2,9,5,gold);box(x-3,y-1,7,3,cover,.6)}
  if(v.band===2)gem(x,y,gold);
  if(v.band===3){oval(x,y,3,3,gold);for(let i=0;i<8;i++)p(x+5*Math.cos(i*.785),y+5*Math.sin(i*.785),gold)}
  if(v.band===4){line(x-3,y-3,x+3,y+3,gold);line(x-3,y+3,x+3,y-3,gold)}
 }
 function script(x,y,w,count){for(let j=0;j<count;j++){
  const end=w-1-(j*7+n)%4;
  for(let i=0;i<end;i++)if((i+j*3+n)%7)p(x+i,y+2*j,j?brown:cover)
 }}
 function roll(x,y,w,h){
  box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,paper);box(x+1,y+2,w-2,2,white);box(x+1,y+h-3,w-2,2,brown);
  for(const k of [x,x+w-3]){box(k,y+1,3,h-2,ink);box(k+1,y+2,1,h-4,gold)}
 }
 if(n<8&&!v.open){
  const left=[4,2,6,3,2,2,6,2][n],w=32-2*left,y=n===7?2:4;
  box(left-1,y+1,w+2,29-y,ink);box(left,y+2,w,27-y,cover,.65);
  box(left+2,23,w-2,5,paper);line(left+3,25,30-left,25,brown);
  box(left,y,w,24-y,cover);box(left+1,y,2,24-y,cover,.54);line(left+3,y,left+3,23,cover,1.45);
  for(const j of [y+3,20])line(left+5,j,29-left,j,gold);
  for(const j of [y+2,y+6,18,22])line(left,j,left+2,j,gold);
  motif(17,13);
  if(n%2===0)box(21,24,3,7,red);
  if(n===4)for(let j=0;j<8;j++){oval(6+j*3,18-j,2,1,ink);p(6+j*3,17-j,white)}
  if(n===3||n===7)for(const x of [left+5,28-left])box(x,7,2,14,gold);
 }else if(n<8){
  box(0,7,32,23,ink);box(1,6,30,23,cover);
  for(const x of [2,16]){
   box(x,5,14,22,brown);box(x,4,13,21,paper);box(x+1,3,11,1,white);
   line(x+12,6,x+12,24,paper,.8);script(x+2,8,10,8)
  }
  box(14,5,3,26,cover);p(15,29,gold);
  if(n%2){box(3,6,6,7,cover);gem(6,9,gold)}
  if(n===3){box(18,8,10,11,paper);line(22,18,22,8,green);for(let j=0;j<3;j++)line(19,10+j*3,25,8+j*3,green)}
  if(n===4||n===7)motif(22,15);
 }else if(n<24&&!v.open){
  if([9,10,15].includes(n)){
   box(2,6,28,23,ink);box(3,7,26,21,paper);
   for(const x of [3,28]){line(x,7,15,19,brown);line(x,27,15,16,brown)}
   box(13,8,5,20,cover);oval(15,18,5,5,red);motif(15,18)
  }else{
   for(let j=0;j<1+n%3;j++)roll(1+j,20-j*7,30-j*2,10);
   box(13,20-n%3*7,6,10+n%3*7,cover);
   if(n>=16){box(4,21,6,7,green);line(5,21,9,27,blue)}
   motif(16,24-n%3*4)
  }
 }else if(n<24){
  box(3,4,26,25,brown);box(4,4,24,24,paper);
  roll(1,1,30,6);roll(1,25,30,6);
  if(n<16){
   script(6,8,20,8);box(6,8,4,5,cover);p(7,9,gold);
   if(n%2){oval(22,21,4,4,red);gem(22,21,gold)}
  }else{
   if(n===23){
    box(4,7,24,18,0x253152);for(let j=0;j<30;j++)p(5+j*7%22,8+j*j%16,white);
    const stars=[[7,20],[10,15],[14,16],[15,10],[19,12],[24,9],[23,18]];
    stars.forEach(([x,y],i)=>{if(i)line(...stars[i-1],x,y,blue);p(x,y,gold)});oval(23,18,1,1,red)
   }else{
    if([17,22].includes(n)){box(4,7,24,18,blue);for(let j=0;j<5;j++)oval(7+j*4,10+(j*7+n)%12,3,2,green)}
    else if(n===18){
     box(7,9,18,14,brown);box(8,10,16,12,paper);box(11,12,10,8,green);box(14,14,4,4,blue);
     for(const x of [6,22])for(const y of [8,20])box(x,y,4,4,cover)
    }else if(n===19){
     box(5,8,21,15,ink);box(6,9,8,7,paper);box(17,13,8,9,paper);box(13,13,6,2,paper);
     for(let j=0;j<4;j++)line(18+j,18-j,23,18-j,brown)
    }else if(n===21){
     for(let j=0;j<6;j++){const x=6+j%3*7,y=9+Math.floor(j/3)*8;box(x,y,6,6,brown);box(x+1,y+1,4,4,n===21?green:paper)}
     line(7,15,25,15,cover)
    }else for(let x=5;x<27;x++){const y=12+Math.sin(x*.4+n)*4;line(x,y,x,y+1,blue);if(x%5===0)oval(x,19+x%4,2,2,green)}
    for(let j=0;j<8;j++)p(7+j*2,19-j+(j+n)%3,red);
    line(21,10,25,14,red);line(25,10,21,14,red);line(6,10,10,10,cover);line(8,8,8,12,cover)
   }
   if(n===20)for(const x of [7,12,17])for(let j=0;j<4;j++)line(x-j,10+j,x+j,10+j,brown);
   if(n===22)for(let j=0;j<5;j++)line(5,9+j*3,10+j%3,9+j*3,green);
   line(5,24,26,24,cover)
  }
 }else{
  function quill(x,y,c){
   for(let j=0;j<17;j++){const r=Math.round(4*Math.sin(j*.18));line(x+j-r,y-j,x+j+r,y-j,c,j%4===0?.7:1)}
   line(x-5,y+6,x+16,y-17,gold);line(x,y,x+15,y-16,white)
  }
  function bottle(x,y,w){
   box(x-w,y,w*2,10,ink);box(x-w+1,y+1,w*2-2,8,cover);box(x-w+2,y+2,2,6,white);
   box(x-4,y-3,8,4,ink);line(x-4,y-3,x+3,y-3,gold);box(x+1,y+2,3,6,ink,.9)
  }
  if(n===24||n===25){quill(10,18,n===24?white:0x555677);bottle(10,20,9)}
  if(n===26){bottle(16,17,12);box(10,9,12,5,brown);box(10,9,12,1,gold);motif(17,22)}
  if(n===27){for(let j=0;j<5;j++)line(6+j*5,j%3+2,14+j,25,j%2?gold:paper);quill(10,18,white);box(5,15,22,15,cover);box(5,15,22,2,gold);motif(16,23)}
  if(n===28){oval(15,9,7,8,cover);box(11,10,9,14,cover);box(8,20,15,4,gold);oval(15,25,11,5,red);motif(15,25)}
  if(n===29){for(let j=0;j<3;j++){const y=6+j*8;box(2,y,27,7,ink);box(3,y,25,5,[red,cover,gold][j]);line(4,y+1,27,y+1,white);oval(27,y+2,3,3,brown)}box(12,5,5,24,cover);motif(14,17)}
  if(n===30){box(1,3,30,27,cover);box(4,6,24,21,0x2d4040);for(let j=0;j<5;j++)line(7,10+j*3,21-j%3*3,10+j*3,white);line(17,26,28,16,gold)}
  if(n===31){box(1,11,29,19,cover);box(2,12,18,15,paper);script(4,15,13,5);quill(13,18,white);bottle(24,20,6)}
 }
 for(let k=0;k<1024;k++){
  if(!a[k]?.[0])continue;
  const [c,t]=a[k],noise=(k*71+(weather.seed||0)*43)%103;
  if(noise<(weather.cracks||0))continue;
  const f=t*(1-.09*(weather.char||0)-.045*(weather.dirt||0)+.02*(weather.finish||0))*(skin?.length ? .82+skin[k*4]/650:1)*(noise<4*(weather.wear||0)?1.35:1);
  const rgba=[(c>>16)*f,(c>>8&255)*f,(c&255)*f,255];
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)out.set(rgba,((k>>5)*512+y*128+(k%32)*4+x)*4)
 }
 return out
}
