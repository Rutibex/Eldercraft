// CB01–02: bounded incremental navigation over live shaped voxel queries.
// All edges are certified by the native swept motor; revision invalidation is lazy.
const CBNav=(()=>{
'use strict';
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),flat=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
const between=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t),valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
const dirs=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
function key(p,step){return [Math.round(p[0]/step),Math.round(p[1]*4),Math.round(p[2]/step)].join(',')}
class Search {
 constructor(start,goal,edge,opt={}){
  this.start=start.slice();this.goal=goal.slice();this.edge=edge;this.step=opt.step??.8;this.radius=opt.radius??15;this.limit=opt.limit??180;this.tolerance=opt.tolerance??1.25;this.flight=!!opt.flight;this.open=[];this.best=new Map();this.count=0;this.status='pending';this.path=[];this.serial=0;
  if(!valid(start)||!valid(goal))throw Error('CB navigation coordinate');this.first={p:start.slice(),g:0,parent:null,h:dist(start,goal),order:0};this.closest=this.first;this.push(this.first);
 }
 push(n){n.f=n.g+n.h*1.16;let i=this.open.length;this.open.push(n);while(i>0){const j=(i-1)>>1;if(this.less(this.open[j],n))break;this.open[i]=this.open[j];i=j}this.open[i]=n;this.best.set(key(n.p,this.step),n.g)}
 less(a,b){return a.f<b.f||a.f===b.f&&a.order<b.order}
 pop(){let n=this.open[0],last=this.open.pop();if(this.open.length){let i=0;while(i*2+1<this.open.length){let j=i*2+1;if(j+1<this.open.length&&this.less(this.open[j+1],this.open[j]))j++;if(this.less(last,this.open[j]))break;this.open[i]=this.open[j];i=j}this.open[i]=last}return n}
 finish(n,ok){const path=[];while(n?.parent){path.unshift(n.p);n=n.parent}this.path=path;this.status=ok?'found':path.length&&this.closest.h+1<this.first.h?'partial':'unreachable';return this.status}
 advance(budget=4){
  if(this.status!=='pending')return this.status;
  for(let i=0;i<budget&&this.open.length&&this.count<this.limit;i++){
   const n=this.pop();if(n.g>this.best.get(key(n.p,this.step))+1e-6)continue;
   this.count++;if(n.h<this.closest.h)this.closest=n;
   if(n.h<=this.tolerance)return this.finish(n,true);
   const v=dirs.map(([x,z])=>[n.p[0]+x*this.step,n.p[1],n.p[2]+z*this.step]);
   if(this.flight){v.push([n.p[0],n.p[1]+this.step,n.p[2]],[n.p[0],n.p[1]-this.step,n.p[2]])}
   for(const q of v){
    if(dist(q,this.start)>this.radius)continue;
    const r=this.edge(n.p,q);if(!r||!valid(r)||dist(r,n.p)<.05)continue;
    const g=n.g+dist(n.p,r),h=dist(r,this.goal),k=key(r,this.step);if(g>=(this.best.get(k)??Infinity)-1e-7)continue;
    const node={p:r,g,h,parent:n,order:++this.serial};this.push(node);if(h<this.closest.h)this.closest=node;
   }
  }
  if(!this.open.length||this.count>=this.limit)return this.finish(this.closest,false);
  return this.status;
 }
}
function arc(from,to,lift,edge){const n=Math.max(6,Math.ceil(dist(from,to)*5)),points=[],p=from.slice();let previous=p;for(let i=1;i<=n;i++){const t=i/n,q=between(from,to,t);q[1]+=4*lift*t*(1-t);if(!edge(previous,q))return null;points.push(q);previous=q}return points}
function segment(a,b,feet,r,h){const d=b.map((v,i)=>v-a[i]);let lo=0,hi=1;for(let i=0;i<3;i++){const min=feet[i]-(i===1?.04:r),max=feet[i]+(i===1?h:r);if(Math.abs(d[i])<1e-9){if(a[i]<min||a[i]>max)return null}else{let m=(min-a[i])/d[i],n=(max-a[i])/d[i];if(m>n)[m,n]=[n,m];lo=Math.max(lo,m);hi=Math.min(hi,n);if(lo>hi)return null}}return lo>=0&&lo<=1?lo:null}
return Object.freeze({dist,flat,between,valid,Search,arc,segment});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CBNav;
