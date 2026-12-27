// MD03. Coordinates wrap after 32 texels. Append families to preserve numeric IDs.
const definitions=[
 ['Wood','Oak Walnut Pine Rosewood','ad7039 75402d d79f54 983f34','Grain|Boards|Burl|Parquet|Staves'],
 ['Stone','Granite Limestone Basalt Jade','858495 ccb994 535468 418477','Flecked|Ashlar|Marble|Flagstones|Strata'],
 ['Metal','Steel Bronze Copper Gold','8799aa b17d43 b35d3c e7b547','Brushed|Riveted|Hammered|Chequer|Filigree'],
 ['Cloth','Crimson Indigo Moss Linen','a52844 43559a 69834d cbb78c','Weave|Plaid|Brocade|Herringbone|Velvet'],
 ['Leather','Saddle Hide Oxblood Midnight','a45932 c79257 7e2830 41425b','Pebbled|Stitched|Quilted|Embossed|Straps'],
 ['Bone','Ivory Antler Fossil Horn','e2ca99 b18d66 897868 c5ab84','Porous|Ribs|Inlay|Scutes|Lamellae'],
 ['Ceramic','Cobalt Celadon Ochre Porcelain','345788 78ab96 c48038 d9d9d5','Glaze|Mosaic|Rosette|Diamond|Border'],
 ['Glass','Sea Amber Amethyst Ice','399895 d69334 9565ba 8bc8ec','Ripple|Leadlight|Prism|Lattice|Frost'],
 ['Organic','Dragon Chitin Bark Spore','4d9054 714473 805033 b34b5d','Scales|Carapace|Fibres|Cells|Eyes'],
 ['Arcane','Aether Ember Void Venom','438cdc d74b20 7643b8 69be53','Veins|Sigils|Stars|Circuit|Vortex']
];
export const catalogue=Object.freeze(definitions.flatMap(([family,names,colors,patterns],f)=>
 names.split(' ').flatMap((name,n)=>patterns.split('|').map((pattern,k)=>Object.freeze({
 id:1+f*20+n*5+k,family,name:name+' · '+pattern,color:colors.split(' ')[n],pattern:5*f+k
 })))));
export const groups=Object.freeze(definitions.map(d=>d[0]));
export function check(id){
 if(!Number.isInteger(id)||id<1||id>800)throw Error('Invalid texture');
 return id;
}
export function resolve(id){return catalogue[(check(id)-1)%200]}
export function restore(rows=[]){
 if(!Array.isArray(rows)||rows.length>65536)throw Error('Invalid textures');
 const map=new Map();
 for(const r of rows){
  if(!Array.isArray(r)||r.length!==2||typeof r[0]!=='string'||!r[0].startsWith('wo:prop:')||map.has(r[0]))throw Error('Invalid surface');
  map.set(r[0],check(r[1]));
 }
 return map;
}
const mod=(n,m)=>((n%m)+m)%m;
function noise(x,y,s){
 let v=Math.imul(x,1597334677)^Math.imul(y,3812015801)^Math.imul(s,2798796415);
 v=Math.imul(v^(v>>>16),2246822507);v=Math.imul(v^(v>>>13),3266489909);
 return ((v^(v>>>16))>>>0)/4294967296;
}
function field(x,y,size,s){
 const n=32/size,i=Math.floor(x/size),j=Math.floor(y/size),u=x/size-i,v=y/size-j;
 const row=b=>noise(i%n,b%n,s)*(1-u)+noise((i+1)%n,b%n,s)*u;
 return row(j)*(1-v)+row(j+1)*v;
}
const wave=t=>Math.sin(t*Math.PI/16);
const edge=(a,n=8)=>mod(a,n)===0?-3:mod(a,n)===1?1.5:0;
function relief(k,x,y,s){
 const a=noise(x,y,s),n=field(x,y,4,s),m=field(x,y,8,s+1),t=a-.5;
 const u=x%8,v=y%8,i=x%16-8,j=y%16-8,r=Math.hypot(i,j);
 const d=Math.abs(i)+Math.abs(j),z=(x+4*Math.floor(y/8))%8;
 const grain=wave(y*5+9*n+5*m)+.7*wave(11*y+13*m)+.65*t;
 const marble=wave(2*x+y+22*m+9*n),shine=wave(x+y+s);
 const stud=(u===2||u===3)&&(v===2||v===3)?u+v===4?3:-2:0;
 const stripe=wave(4*x+6*n);
 switch(k){
 case 0:return grain;
 case 1:return grain*.8+edge(y)+(v===2&&x===2? -3:0);
 case 2:return wave(5*r+11*n)+wave(12*r+7*m)+t;
 case 3:return edge(x,16)+edge(y,16)+((i*j<0)?stripe:grain);
 case 4:return stripe+t+edge(x);
 case 5:return 3*t+2*n-1+(a>.95?2:0);
 case 6:return edge(y)+edge(x+8*Math.floor(y/8),16)+t+2*m-1;
 case 7:return marble>.93?2.6:marble<-.84?-1.9:marble+t*.4;
 case 8:return edge(y,16)+edge(x+8*Math.floor(y/16),16)+2*t+2*n-1;
 case 9:return wave(y*4+6*m)+wave(y*9+10*n)+t;
 case 10:return 2*shine+noise(0,y,s)*2-1+t;
 case 11:return edge(x,16)+edge(y,16)+stud+shine+t;
 case 12:return (field(x,y,2,s)-.5)*5+shine;
 case 13:return (mod(x+(u<4?y:-y),8)<2?2:-.7)+shine+t;
 case 14:return Math.abs(r-5)<.7||d===8?3:shine-1+t;
 case 15:return ((u+v)%2?1:-1)+t+wave(4*x)*.5;
 case 16:return (u<3?1:-1)+(v<3?1:-1)+t;
 case 17:return d===7||r<2?3:wave(x*4)*wave(y*4)+t-1;
 case 18:return mod(x+(u<4?y:-y),4)<2?1+t:-1+t;
 case 19:return 2*wave(2*x+7*m)+t;
 case 20:return (a>.78?1.4:-.6)+2*n-1;
 case 21:return edge(y,16)+(Math.abs(j)===6&&u<5?2:0)+t;
 case 22:return .6*(edge(x+y)+edge(x-y))+2*m-1+t;
 case 23:return (d===6?2:d===7?-2:0)+t+stripe*.5;
 case 24:return edge(x)+stud+wave(4*x)+t;
 case 25:return (a<.1?-2:0)+m+n-1+t;
 case 26:return wave(4*y+6*m)*2+t;
 case 27:return edge(x+y,16)+edge(x-y,16)+grain*.5;
 case 28:return edge(y)+edge(z)+wave(4*y)+t;
 case 29:return stripe+wave(10*x+8*m)+t;
 case 30:return 1.6*shine+2*n-1+t*.4;
 case 31:return edge(x)+edge(y)+3*noise(x>>3,y>>3,s)-1.5+t*.3;
 case 32:return (Math.abs(r-5-2*wave(4*x)*wave(4*y))<1||r<2?3:-1)+shine;
 case 33:return edge(x+y,16)+edge(x-y,16)+shine;
 case 34:return Math.abs(j)>5?edge(x)+2:edge(y,16)+shine;
 case 35:return 2*wave(x+y+12*m)+n;
 case 36:return d===8||d===9?-3:shine+2*m-1;
 case 37:return mod(x+2*y,16)/3-2+shine;
 case 38:return edge(x-y)+edge(x+y)+shine;
 case 39:return t*2+3*n-1+marble;
 case 40:return edge(y+Math.round((z-4)**2/5))+wave(4*y)+t;
 case 41:return edge(x+Math.abs(j),16)+shine+2*m-1;
 case 42:return 1.6*stripe+wave(9*x+5*n)+t;
 case 43:return Math.abs(n-.5)<.08?2.4:3*n-2+t;
 case 44:return r<2?-3:r<4?2.5:2*n-2+t;
 case 45:return Math.abs(marble)<.19?3:2*m-2;
 case 46:return (d===6||(!i&&Math.abs(j)<4)||(!j&&Math.abs(i)<4))?3:n+t-2;
 case 47:return a>.965?3:stud+2*m-2;
 case 48:return (u===2&&v<=5||v===5&&u>=2)?2.8:stud+n-2;
 case 49:return 2*wave(4*r+Math.atan2(j,i)*32/Math.PI+6*m)+t;
 }
}
export function generate(base,seed=0){
 if(!Number.isInteger(base)||base<1||base>200||!Number.isSafeInteger(seed))throw Error('Invalid material recipe');
 const spec=catalogue[base-1],s=seed*201+base;
 const rgb=spec.color.match(/../g).map(v=>parseInt(v,16));
 const ramp=Array.from({length:7},(_,k)=>rgb.map((c,j)=>Math.round(k<3?c*(.28+.24*k):c+(255-c)*(k-3)*[.26,.23,.19][j])));
 const data=new Uint8Array(4096);
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const h=relief(spec.pattern,x,y,s)+.45*(noise(x,y,s+81)-.5);
  const col=ramp[Math.min(6,Math.max(0,3+Math.round(h)))],o=(y*32+x)*4;
  data[o]=col[0];data[o+1]=col[1];data[o+2]=col[2];data[o+3]=255;
 }
 return data;
}
export function tile(id){return generate(resolve(id).id,Math.floor((id-1)/200))}

// Material artwork is cosmetic. Physics and ownership stay with the original prop.
export function furnish(scene,overrides,requests,recipes,makePlan){
 const result=new Map(overrides);
 let seq=scene.save().next;
 for(const q of requests){
  const sockets=q.textures??{};
  for(const [key,id] of Object.entries(sockets)){
   if(key!=='$root'&&!recipes[q.id].slots.some(s=>s.key===key))throw Error('Unknown texture socket');
   check(id);
  }
  for(const row of makePlan(scene.seed,q,recipes).rows){
   const id=sockets[row.socket??'$root'];
   if(id)result.set('wo:prop:'+scene.seed.toString(16)+':'+seq.toString(36),id);
   seq++;
  }
 }
 return result;
}
