// PX05: shared per-display-frame soft byte/time budget. One rotating escape
// hatch admits an indivisible oversized upload when its turn arrives. A page
// table is charged with its brick and can always publish completed pages.
export class FrameUploadBudget{
 constructor(){this.frame=0;this.bytes=0;this.ms=0;this.by={};this.priority='terrain';this.active=false;}
 begin(bytes=1024*1024,ms=4){this.priority=['terrain','light','growth'][this.frame++%3];this.limit=bytes;this.msLimit=ms;this.bytes=0;this.ms=0;this.by={terrain:0,light:0,growth:0};this.active=true;}
 allow(kind,bytes){if(!this.active||!bytes)return true;const reserve=kind==='terrain'?.25:kind==='light'?.13:0,allowance=this.priority===kind?this.limit:this.limit*(1-reserve);
  if(this.priority==='growth'&&kind!=='growth'&&this.bytes+bytes>this.limit*.40)return false;
  if(this.priority==='light'&&kind==='terrain'&&this.bytes+bytes>this.limit*.60)return false;
  if(this.bytes+bytes<=allowance&&this.ms<this.msLimit)return true;
  // Prevent starvation with occasional whole-resource admission. Other
  // stages cannot overshoot until their own turn. Existing resources stay live.
  return this.priority===kind&&!this.by[kind]&&(this.bytes===0||this.bytes<=this.limit*.4||bytes<=this.limit*.5);
 }
 charge(kind,bytes,ms=0){if(!this.active)return;this.bytes+=bytes;this.ms+=Math.max(0,ms);this.by[kind]=(this.by[kind]??0)+bytes;}
 end(){this.active=false;}
}
