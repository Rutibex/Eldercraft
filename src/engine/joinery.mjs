// +u is the local facade axis, +v points into the hall.
// All geometry is native sculpted material, including the collision surfaces.
export function joinery(q,I,set){
 const {u,v,b,inside,item,style}=q,{width:w,front:f,back:r,type:t,lot}=b
 const side=Math.abs(u),along=(-lot.turn+4)%4,axis=along%2
 if(side>w+1||v< -f-1||v>r+1||lot.special==='ruin')return
 const gallery=lot.special==='gallery',base=gallery?t.levels*4:lot.height??(t.district==='civic'?5:4)
 const end=v===-f||v===r,face=v===-f-1||v===r+1
 const onSide=side===w+1,hip=lot.roofStyle==='hip',sideDepth=w+1-side,endDepth=Math.min(v+f+1,r+1-v),endSlope=hip&&endDepth<sideDepth,depth=endSlope?endDepth:sideDepth
 const pitch=(along+(endSlope?(v<0?1:3):(u>0?2:0)))%4
 const block=(m,shape,rot)=>I[m+'_'+shape+'_'+rot]
 const low=['cap','swept','hip','dome'].includes(style)
 const rise=low?Math.floor(depth/2):depth
 const roof=base+rise
 const trim=t.style==='battlement'?'masonry':'timber'
 // A continuous pair of planes, a capped seam and a closed attic floor.
 if(inside){
  set(base-1,I.timber)
  for(let y=base;y<roof;y++){
   const gable=end||side===w
   const frame=u===0||y===base||side===w||side===3
   set(y,gable?(frame?I[trim]:I[t.wall]):I.air)
   if(end&&side===1&&y===base+1)set(y,I.glass)
  }
 }
 if(u===0&&!endSlope){
  if(low&&depth%2){set(roof,block(t.roof,'slab',0));set(roof+1,block(t.roof,'ridge_cap',axis))}
  else set(roof,block(t.roof,'ridge',axis))
  if(face&&gallery)set(roof+1,I.timber_finial_0)
 }else set(roof,block(t.roof,low?(depth%2?'half_ramp_high':'half_ramp_low'):'ramp',pitch))
 if(item==='h'){
  for(let j=2;j<=roof+1;j++)set(j,I.brick)
  set(roof+2,I.brick_chimney_pot_0)
 }
 if(!face&&!onSide)return
 if(face&&onSide)return
 const out=(along+(face?(v<0?3:1):(u<0?2:0)))%4
 const cross=face?axis:1-axis
 const a=face?u:v
 const south=face&&v===-f-1
 const corner=face?side===w:v===-f||v===r
 const post=gallery?(corner||a%3===0):(corner||end||south&&side===1)
 const span=gallery&&onSide&&u*lot.span>0&&Math.abs(v)<=2
 if(span)return
 const window=gallery?!post:face?side%3===2:(v+f)%3===2
 for(let h=0;h<base;h+=gallery?4:base){
  const top=gallery?h+3:base-1
  set(top,block(trim,'cornice',out))
  if(post){
   for(let y=h;y<top;y++)set(y,block(trim,'post',0))
   if(!h)set(0,I.masonry_post_0)
  }else if(window){
   set(h,block('limestone','sill',out))
   set(h+1,block(trim,'cross_window',cross))
   if(!gallery||t.style==='lantern')set(h+2,block(trim,'cross_window',cross))
  }else if(!(south&&a===0)){
   if(h===0&&lot.special!=='estate')set(h,block('masonry','plinth_trim',out))
   set(top-1,block(trim,'corbel',out))
  }
 }
 if(south){
  if(side===0)set(2,block('limestone','diamond_boss',out))
  if(side===1)set(2,block('timber','corbel',out))
 }
 if(face){
  for(let j=0;j<rise;j++){
   if(j===0)set(base+j,block(trim,'beam',4+axis))
   else if(side===0||side===3)set(base+j,I.timber_post_0)
   else if(side===1&&j===1)set(base+j,block(trim,'cross_window',axis))
   else if(!low&&j===rise-1)set(base+j,block(trim,'roof_pitch',pitch))
  }
 }
}
