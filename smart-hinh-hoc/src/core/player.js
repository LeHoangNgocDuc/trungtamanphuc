import {clamp,easeInOutCubic,easeOutQuad} from './geometry.js';
/**
 * Deterministic requestAnimationFrame timeline with optional voice-guidance
 * synchronization barrier. A step runs once per click; in auto mode, the
 * player waits for BOTH the animation and active speech to finish before
 * advancing to the next step.
 */
export class ConstructionPlayer {
 constructor({
  onChange=()=>{},
  onStepStart=()=>{},
  onCancel=()=>{},
  onPause=()=>{},
  onResume=()=>{},
  isAudioBusy=()=>false,
  requestFrame=cb=>requestAnimationFrame(cb),
  cancelFrame=id=>cancelAnimationFrame(id),
  delay=(cb,ms)=>setTimeout(cb,ms),
  cancelDelay=id=>clearTimeout(id)
 }={}){
  Object.assign(this,{onChange,onStepStart,onCancel,onPause,onResume,isAudioBusy,requestFrame,cancelFrame,delay,cancelDelay});
  this.speed=1;this.reducedMotion=false;this.steps=[];this.generation=0;this.resetState();
 }
 resetState(){
  this.cursor=0;this.progress=0;this.busy=false;this.paused=false;
  this.auto=false;this.waitingForAudio=false;
  this.lastTime=null;this.frame=null;this.timer=null;
 }
 get state(){
  return {
   cursor:this.cursor,progress:this.progress,
   movementProgress:easeInOutCubic(this.progress),strokeProgress:easeOutQuad(this.progress),
   busy:this.busy,paused:this.paused,auto:this.auto,waitingForAudio:this.waitingForAudio,
   generation:this.generation,total:this.steps.length
  };
 }
 emit(){this.onChange(this.state);}
 cancel(){
  ++this.generation;
  if(this.frame!==null)this.cancelFrame(this.frame);
  if(this.timer!==null)this.cancelDelay(this.timer);
  this.frame=null;this.timer=null;this.lastTime=null;this.waitingForAudio=false;
  this.onCancel(this.generation);
 }
 load(steps){this.cancel();this.steps=Array.isArray(steps)?steps:[];this.resetState();this.emit();}
 reset(){this.load(this.steps);}
 seek(n){this.cancel();this.cursor=Math.max(0,Math.min(this.steps.length,Math.trunc(n)));this.progress=0;this.busy=false;this.paused=false;this.auto=false;this.emit();}
 previous(){this.seek(this.busy?this.cursor:Math.max(0,this.cursor-1));}
 scheduleFrame(){const generation=this.generation;this.frame=this.requestFrame(now=>this.tick(now,generation));}
 _scheduleAutoNext(token){
  if(token!==this.generation||!this.auto||this.paused||this.cursor>=this.steps.length)return;
  if(this.timer!==null)this.cancelDelay(this.timer);
  this.timer=this.delay(()=>{
   if(token!==this.generation||!this.auto||this.paused)return;
   this.timer=null;
   this.next(false);
  },550);
 }
 notifyAudioDone(token=this.generation){
  if(token!==this.generation)return;
  if(this.waitingForAudio&&this.auto&&!this.busy&&!this.paused&&this.cursor<this.steps.length){
   this.waitingForAudio=false;
   this.emit();
   this._scheduleAutoNext(token);
  }
 }
 next(manual=true){
  if(this.busy||this.cursor>=this.steps.length)return;
  if(manual)this.auto=false;
  this.cancel();
  const token=this.generation;
  this.busy=true;this.paused=false;this.progress=0;this.waitingForAudio=false;
  this.onStepStart(this.cursor,token);
  this.emit();
  this.scheduleFrame();
 }
 tick(now,generation=this.generation){
  if(generation!==this.generation||!this.busy||this.paused)return;
  const duration=this.reducedMotion?160:Math.max(100,this.steps[this.cursor]?.duration||1700);
  if(this.lastTime!==null){
   // Clamp long inactive-frame gaps (such as browser tab switching).
   const delta=clamp(now-this.lastTime,0,64);
   this.progress=clamp(this.progress+delta*Math.max(.1,this.speed)/duration,0,1);
  }
  this.lastTime=now;
  if(this.progress>=1){
   this.cursor++;this.busy=false;this.progress=0;this.lastTime=null;this.frame=null;
   if(this.cursor>=this.steps.length)this.auto=false;
   if(this.auto&&this.isAudioBusy()){
    this.waitingForAudio=true;
    this.emit();
   }else{
    this.waitingForAudio=false;
    this.emit();
    if(this.auto)this._scheduleAutoNext(generation);
   }
  }else{this.emit();this.scheduleFrame();}
 }
 togglePlay(){
  if(this.busy||this.waitingForAudio){
   this.paused=!this.paused;
   if(this.paused){
    if(this.frame!==null)this.cancelFrame(this.frame);
    if(this.timer!==null)this.cancelDelay(this.timer);
    this.frame=null;this.timer=null;
    this.onPause(this.generation);
   }else{
    this.lastTime=null;
    this.onResume(this.generation);
    if(this.busy)this.scheduleFrame();
    else if(this.waitingForAudio&&!this.isAudioBusy())this.notifyAudioDone(this.generation);
   }
   this.emit();return;
  }
  if(this.auto){this.auto=false;this.cancel();this.emit();return;}
  if(this.cursor>=this.steps.length)this.cursor=0;
  this.auto=true;this.next(false);
 }
 pause(){
  if((this.busy||this.waitingForAudio)&&!this.paused){
   this.paused=true;this.auto=false;
   if(this.frame!==null)this.cancelFrame(this.frame);
   if(this.timer!==null)this.cancelDelay(this.timer);
   this.frame=null;this.timer=null;this.lastTime=null;
   this.onPause(this.generation);
  }else if(!this.busy){
   this.auto=false;this.cancel();
  }
  this.emit();
 }
 dispose(){this.cancel();this.onChange=()=>{};}
}
