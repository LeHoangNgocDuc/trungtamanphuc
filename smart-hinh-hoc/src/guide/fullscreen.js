import {clamp} from '../core/geometry.js';

export const BASE_VIEWBOX={width:960,height:650};

/**
 * Independent SVG viewport zoom & pan controller.
 * Adjusts SVG `viewBox` uniformly (same X/Y scale) so instruments and geometric
 * points remain mathematically coincident with zero aspect distortion while UI
 * controls and teacher text stay at normal size.
 */
export class SvgViewportZoom {
 constructor({svg=null,minScale=1,maxScale=2.5,step=0.25,onChange=()=>{}}={}){
  this.svg=svg;
  this.minScale=minScale;
  this.maxScale=maxScale;
  this.step=step;
  this.onChange=onChange;
  this.scale=1;
  this.cx=BASE_VIEWBOX.width/2;
  this.cy=BASE_VIEWBOX.height/2;
  this._pinchDist=null;
  this._pinchScale=1;
  this._dragStart=null;
  this._boundHandlers=[];
  this.apply();
 }

 get viewBox(){
  const vw=BASE_VIEWBOX.width/this.scale;
  const vh=BASE_VIEWBOX.height/this.scale;
  const halfW=vw/2,halfH=vh/2;
  const cx=clamp(this.cx,halfW,BASE_VIEWBOX.width-halfW);
  const cy=clamp(this.cy,halfH,BASE_VIEWBOX.height-halfH);
  const x=Number((cx-halfW).toFixed(3));
  const y=Number((cy-halfH).toFixed(3));
  return {x,y,width:Number(vw.toFixed(3)),height:Number(vh.toFixed(3)),scale:this.scale};
 }

 get state(){
  return {
   scale:this.scale,
   percent:Math.round(this.scale*100),
   canZoomIn:this.scale<this.maxScale-1e-6,
   canZoomOut:this.scale>this.minScale+1e-6,
   isZoomed:this.scale>this.minScale+1e-6,
   viewBox:this.viewBox
  };
 }

 setScale(nextScale,focusX=this.cx,focusY=this.cy){
  const clamped=clamp(Number(nextScale)||1,this.minScale,this.maxScale);
  const ratio=this.scale/clamped;
  this.cx=focusX+(this.cx-focusX)*ratio;
  this.cy=focusY+(this.cy-focusY)*ratio;
  this.scale=Number(clamped.toFixed(4));
  this.apply();
 }

 zoomIn(){this.setScale(this.scale+this.step);}
 zoomOut(){this.setScale(this.scale-this.step);}
 reset(){
  this.scale=1;
  this.cx=BASE_VIEWBOX.width/2;
  this.cy=BASE_VIEWBOX.height/2;
  this.apply();
 }

 panBySvgDelta(dx,dy){
  if(this.scale<=1+1e-6)return;
  this.cx+=dx;
  this.cy+=dy;
  this.apply();
 }

 apply(){
  const vb=this.viewBox;
  this.cx=vb.x+vb.width/2;
  this.cy=vb.y+vb.height/2;
  if(this.svg&&typeof this.svg.setAttribute==='function'){
   this.svg.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.width} ${vb.height}`);
  }
  this.onChange(this.state);
 }

 attachGestures(container){
  if(!container||typeof container.addEventListener!=='function')return;
  const dist2=(t0,t1)=>Math.hypot(t1.clientX-t0.clientX,t1.clientY-t0.clientY);

  const onTouchStart=e=>{
   if(e.touches?.length===2){
    this._pinchDist=dist2(e.touches[0],e.touches[1]);
    this._pinchScale=this.scale;
   }
  };
  const onTouchMove=e=>{
   if(e.touches?.length===2&&this._pinchDist&&this._pinchDist>8){
    e.preventDefault();
    const d=dist2(e.touches[0],e.touches[1]);
    this.setScale(this._pinchScale*(d/this._pinchDist));
   }
  };
  const onTouchEnd=e=>{
   if(!e.touches||e.touches.length<2)this._pinchDist=null;
  };
  const onPointerDown=e=>{
   if(this.scale<=1+1e-6||e.button!==0)return;
   if(e.target?.closest?.('.zoom-controls'))return;
   this._dragStart={x:e.clientX,y:e.clientY,cx:this.cx,cy:this.cy};
  };
  const onPointerMove=e=>{
   if(!this._dragStart||this.scale<=1+1e-6)return;
   const rect=this.svg?.getBoundingClientRect?.();
   if(!rect||!rect.width||!rect.height)return;
   const vb=this.viewBox;
   const dx=(e.clientX-this._dragStart.x)*(vb.width/rect.width);
   const dy=(e.clientY-this._dragStart.y)*(vb.height/rect.height);
   this.cx=this._dragStart.cx-dx;
   this.cy=this._dragStart.cy-dy;
   this.apply();
  };
  const onPointerUp=()=>{this._dragStart=null;};

  const pairs=[
   ['touchstart',onTouchStart,{passive:true}],
   ['touchmove',onTouchMove,{passive:false}],
   ['touchend',onTouchEnd,{passive:true}],
   ['pointerdown',onPointerDown,false],
   ['pointermove',onPointerMove,false],
   ['pointerup',onPointerUp,false],
   ['pointercancel',onPointerUp,false]
  ];
  for(const [ev,fn,opt] of pairs){
   container.addEventListener(ev,fn,opt);
   this._boundHandlers.push([container,ev,fn,opt]);
  }
 }

 dispose(){
  for(const [el,ev,fn,opt] of this._boundHandlers){
   el.removeEventListener?.(ev,fn,opt);
  }
  this._boundHandlers=[];
 }
}

/**
 * Fullscreen Learning Mode controller with native Fullscreen API and honest
 * CSS Immersive Layout fallback for iPhone/Safari or restricted browsers.
 */
export class FullscreenController {
 constructor({target=null,appRoot=null,doc=globalThis.document,win=globalThis.window,onChange=()=>{},onNotice=()=>{}}={}){
  this.target=target||appRoot;
  this.appRoot=appRoot||target;
  this.doc=doc;
  this.win=win;
  this.onChange=onChange;
  this.onNotice=onNotice;
  this.active=false;
  this.mode='none'; // 'none' | 'native' | 'immersive'
  this.guideCollapsed=false;
  this.fontSize='normal'; // 'normal' | 'large' | 'xlarge'
  this._handlers=[];
  this._bind();
  this._syncLayout();
 }

 canUseNativeFullscreen(){
  const d=this.doc,t=this.target;
  if(!d||!t)return false;
  const enabled=d.fullscreenEnabled??d.webkitFullscreenEnabled??false;
  const fn=t.requestFullscreen||t.webkitRequestFullscreen;
  return Boolean(enabled&&typeof fn==='function');
 }

 getNativeElement(){
  const d=this.doc;
  return d?(d.fullscreenElement||d.webkitFullscreenElement||null):null;
 }

 get viewport(){
  const w=this.win?.innerWidth??1280;
  const h=this.win?.innerHeight??800;
  const isPhoneWidth=w<=760;
  const isPortrait=h>w;
  const isLandscapePhone=h<=540&&w>h;
  const isPortraitPhone=isPhoneWidth&&isPortrait;
  const isLargeScreen=w>=1200&&h>=650;
  return {width:w,height:h,isPortraitPhone,isLandscapePhone,isLargeScreen};
 }

 get state(){
  return {
   active:this.active,
   mode:this.mode,
   nativeSupported:this.canUseNativeFullscreen(),
   guideCollapsed:this.guideCollapsed,
   fontSize:this.fontSize,
   viewport:this.viewport
  };
 }

 async enter(){
  if(this.active)return this.state;
  if(this.canUseNativeFullscreen()){
   try{
    const req=this.target.requestFullscreen||this.target.webkitRequestFullscreen;
    const res=req.call(this.target);
    if(res&&typeof res.then==='function')await res;
    if(this.getNativeElement()===this.target||this.getNativeElement()){
     this.active=true;
     this.mode='native';
     this._syncLayout();
     return this.state;
    }
   }catch{
    // Fall through cleanly to honest immersive CSS layout fallback
   }
  }
  this.active=true;
  this.mode='immersive';
  this._syncLayout();
  this.onNotice('Đang dùng chế độ học tập mở rộng (trình duyệt không bật toàn màn hình hệ thống).');
  return this.state;
 }

 async exit(){
  if(!this.active)return this.state;
  if(this.mode==='native'&&this.getNativeElement()){
   try{
    const ex=this.doc.exitFullscreen||this.doc.webkitExitFullscreen;
    if(typeof ex==='function'){
     const res=ex.call(this.doc);
     if(res&&typeof res.then==='function')await res;
    }
   }catch{
    // Proceed to reset state cleanly
   }
  }
  this.active=false;
  this.mode='none';
  this.guideCollapsed=false;
  this._syncLayout();
  return this.state;
 }

 toggle(){
  return this.active?this.exit():this.enter();
 }

 setGuideCollapsed(collapsed){
  this.guideCollapsed=Boolean(collapsed);
  this._syncLayout();
 }

 toggleGuideCollapsed(){
  this.setGuideCollapsed(!this.guideCollapsed);
 }

 setFontSize(size){
  this.fontSize=['normal','large','xlarge'].includes(size)?size:'normal';
  this._syncLayout();
 }

 _syncLayout(){
  const root=this.appRoot;
  const vp=this.viewport;
  if(root?.classList){
   root.classList.toggle('is-fullscreen',this.active);
   root.classList.toggle('is-immersive-fallback',this.active&&this.mode==='immersive');
   root.classList.toggle('is-landscape-phone',vp.isLandscapePhone);
   root.classList.toggle('is-portrait-phone',vp.isPortraitPhone);
   root.classList.toggle('guide-collapsed',this.guideCollapsed);
  }
  if(root?.dataset){
   root.dataset.fontScale=this.fontSize;
  }
  this.onChange(this.state);
 }

 _bind(){
  const onFsChange=()=>{
   const fsEl=this.getNativeElement();
   if(fsEl){
    this.active=true;
    this.mode='native';
   }else if(this.mode==='native'){
    this.active=false;
    this.mode='none';
    this.guideCollapsed=false;
   }
   this._syncLayout();
  };
  const onKeyDown=e=>{
   if(e.key==='Escape'&&this.active&&this.mode==='immersive'){
    this.exit();
   }
  };
  const onResize=()=>{
   if(!this.viewport.isLandscapePhone&&this.guideCollapsed){
    this.guideCollapsed=false;
   }
   this._syncLayout();
  };

  if(this.doc?.addEventListener){
   this.doc.addEventListener('fullscreenchange',onFsChange);
   this.doc.addEventListener('webkitfullscreenchange',onFsChange);
   this.doc.addEventListener('keydown',onKeyDown);
   this._handlers.push([this.doc,'fullscreenchange',onFsChange],[this.doc,'webkitfullscreenchange',onFsChange],[this.doc,'keydown',onKeyDown]);
  }
  if(this.win?.addEventListener){
   this.win.addEventListener('resize',onResize);
   this.win.addEventListener('orientationchange',onResize);
   this._handlers.push([this.win,'resize',onResize],[this.win,'orientationchange',onResize]);
  }
 }

 dispose(){
  for(const [el,ev,fn] of this._handlers){
   el.removeEventListener?.(ev,fn);
  }
  this._handlers=[];
 }
}
