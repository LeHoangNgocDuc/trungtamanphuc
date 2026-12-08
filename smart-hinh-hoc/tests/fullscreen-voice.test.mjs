import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {BASE_VIEWBOX,FullscreenController,SvgViewportZoom} from '../src/guide/fullscreen.js';
import {VoiceGuide,formatMathForSpeech,isVietnameseVoice,resolveStepSpeech} from '../src/guide/voice-guide.js';
import {ConstructionPlayer} from '../src/core/player.js';
import {createH610SegmentLesson} from '../src/data/grade6/H6-10.js';
import {demos} from '../src/data/demos.js';
import {renderGuidedScene} from '../src/guide/engine.js';

function createMockClassList(){
 const set=new Set();
 return {
  add:(...cls)=>cls.forEach(c=>set.add(c)),
  remove:(...cls)=>cls.forEach(c=>set.delete(c)),
  toggle:(c,force)=>{
   if(force===undefined){if(set.has(c)){set.delete(c);return false;}set.add(c);return true;}
   if(force){set.add(c);return true;}
   set.delete(c);return false;
  },
  contains:c=>set.has(c)
 };
}

function createMockEventTarget(){
 const listeners=new Map();
 return {
  addEventListener(type,fn){
   if(!listeners.has(type))listeners.set(type,new Set());
   listeners.get(type).add(fn);
  },
  removeEventListener(type,fn){
   listeners.get(type)?.delete(fn);
  },
  dispatch(type,event={}){
   for(const fn of [...(listeners.get(type)||[])])fn(event);
  }
 };
}

class MockUtterance {
 constructor(text){
  this.text=text;
  this.lang='';
  this.voice=null;
  this.rate=1;
  this.pitch=1;
  this.onstart=null;
  this.onend=null;
  this.onerror=null;
 }
}

function createMockSynth(initialVoices=[]){
 const target=createMockEventTarget();
 let voices=initialVoices;
 const synth={
  speaking:false,
  paused:false,
  cancelCount:0,
  spoken:[],
  active:null,
  getVoices(){return voices;},
  setVoices(next,{emit=true}={}){
   voices=next;
   if(emit)target.dispatch('voiceschanged');
  },
  speak(utt){
   this.speaking=true;
   this.paused=false;
   this.active=utt;
   this.spoken.push(utt);
   utt.onstart?.();
  },
  cancel(){
   this.cancelCount++;
   this.speaking=false;
   this.paused=false;
   this.active=null;
  },
  pause(){
   if(this.speaking)this.paused=true;
  },
  resume(){
   if(this.paused)this.paused=false;
  },
  finishActive(){
   const u=this.active;
   this.speaking=false;
   this.paused=false;
   this.active=null;
   u?.onend?.();
  },
  addEventListener:(t,fn)=>target.addEventListener(t,fn),
  removeEventListener:(t,fn)=>target.removeEventListener(t,fn)
 };
 return synth;
}

function createMemoryStorage(){
 const map=new Map();
 return {
  getItem:k=>map.has(k)?map.get(k):null,
  setItem:(k,v)=>map.set(k,String(v)),
  removeItem:k=>map.delete(k)
 };
}

function makeManualPlayer(extra={}){
 let rafId=0,timerId=0;
 const rafs=new Map(),timers=new Map();
 const player=new ConstructionPlayer({
  ...extra,
  requestFrame:cb=>{const id=++rafId;rafs.set(id,cb);return id;},
  cancelFrame:id=>rafs.delete(id),
  delay:(cb,ms)=>{const id=++timerId;timers.set(id,{cb,ms});return id;},
  cancelDelay:id=>timers.delete(id)
 });
 const flushStep=(stepMs=5000)=>{
  let t=0,guard=0;
  while(player.state.busy&&!player.state.paused&&rafs.size>0&&guard++<2000){
   const [[id,cb]]=[...rafs.entries()];
   rafs.delete(id);
   t+=50;
   cb(t);
   if(t>stepMs*5)break;
  }
 };
 const flushTimers=()=>{
  for(const [id,entry] of [...timers.entries()]){
   timers.delete(id);
   entry.cb();
  }
 };
 return {player,rafs,timers,flushStep,flushTimers};
}

test('Fullscreen: Native Fullscreen API bật/tắt và đồng bộ fullscreenchange',async()=>{
 const docTarget=createMockEventTarget();
 const winTarget=createMockEventTarget();
 const root={classList:createMockClassList(),dataset:{}};
 const doc={
  ...docTarget,
  fullscreenEnabled:true,
  fullscreenElement:null,
  exitFullscreen(){
   doc.fullscreenElement=null;
   docTarget.dispatch('fullscreenchange');
   return Promise.resolve();
  }
 };
 root.requestFullscreen=()=>{
  doc.fullscreenElement=root;
  docTarget.dispatch('fullscreenchange');
  return Promise.resolve();
 };
 const win={...winTarget,innerWidth:1440,innerHeight:900};

 const changes=[];
 const fsCtrl=new FullscreenController({target:root,appRoot:root,doc,win,onChange:s=>changes.push(s)});
 assert.equal(fsCtrl.state.nativeSupported,true);
 assert.equal(fsCtrl.state.active,false);
 assert.equal(fsCtrl.state.viewport.isLargeScreen,true);

 await fsCtrl.enter();
 assert.equal(fsCtrl.state.active,true);
 assert.equal(fsCtrl.state.mode,'native');
 assert.equal(root.classList.contains('is-fullscreen'),true);
 assert.equal(root.classList.contains('is-immersive-fallback'),false);

 // Simulate user pressing browser ESC (native fullscreenchange -> null)
 doc.fullscreenElement=null;
 docTarget.dispatch('fullscreenchange');
 assert.equal(fsCtrl.state.active,false);
 assert.equal(fsCtrl.state.mode,'none');
 assert.equal(root.classList.contains('is-fullscreen'),false);

 fsCtrl.dispose();
});

test('Fullscreen: Fallback CSS Immersive trung thực khi trình duyệt không hỗ trợ hoặc từ chối (iPhone/Safari)',async()=>{
 const docTarget=createMockEventTarget();
 const winTarget=createMockEventTarget();
 const root={classList:createMockClassList(),dataset:{}};
 const doc={...docTarget,fullscreenEnabled:false,fullscreenElement:null};
 const win={...winTarget,innerWidth:390,innerHeight:844};

 const notices=[];
 const fsCtrl=new FullscreenController({target:root,appRoot:root,doc,win,onNotice:m=>notices.push(m)});
 assert.equal(fsCtrl.state.nativeSupported,false);
 assert.equal(fsCtrl.state.viewport.isPortraitPhone,true);
 assert.equal(root.classList.contains('is-portrait-phone'),true);

 await fsCtrl.enter();
 assert.equal(fsCtrl.state.active,true);
 assert.equal(fsCtrl.state.mode,'immersive');
 assert.equal(root.classList.contains('is-fullscreen'),true);
 assert.equal(root.classList.contains('is-immersive-fallback'),true);
 assert.equal(notices.length,1);
 assert.match(notices[0],/mở rộng/i);

 // ESC key exits immersive fallback
 docTarget.dispatch('keydown',{key:'Escape'});
 assert.equal(fsCtrl.state.active,false);
 assert.equal(fsCtrl.state.mode,'none');

 // Rotate to mobile landscape -> collapsible guide panel works
 win.innerWidth=844;
 win.innerHeight=390;
 winTarget.dispatch('resize');
 assert.equal(fsCtrl.state.viewport.isLandscapePhone,true);
 assert.equal(root.classList.contains('is-landscape-phone'),true);

 fsCtrl.toggleGuideCollapsed();
 assert.equal(fsCtrl.state.guideCollapsed,true);
 assert.equal(root.classList.contains('guide-collapsed'),true);

 // Font scaling for projector/TV
 fsCtrl.setFontSize('xlarge');
 assert.equal(root.dataset.fontScale,'xlarge');
 fsCtrl.setFontSize('invalid-size');
 assert.equal(root.dataset.fontScale,'normal');

 fsCtrl.dispose();
});

test('SVG Zoom: Phóng to/thu nhỏ/khôi phục giữ đúng tỉ lệ 2 chiều và không sai tọa độ hình học H6-10',()=>{
 const attrs=new Map();
 const mockSvg={
  setAttribute:(k,v)=>attrs.set(k,v),
  getAttribute:k=>attrs.get(k)
 };
 const zoom=new SvgViewportZoom({svg:mockSvg,minScale:1,maxScale:2.5,step:0.25});
 assert.equal(attrs.get('viewBox'),'0 0 960 650');

 const baseRatio=BASE_VIEWBOX.width/BASE_VIEWBOX.height;
 for(let i=0;i<6;i++)zoom.zoomIn();
 assert.equal(zoom.state.scale,2.5);
 assert.equal(zoom.state.canZoomIn,false);
 assert.equal(zoom.state.canZoomOut,true);

 const vbMax=zoom.viewBox;
 assert.ok(Math.abs(vbMax.width/vbMax.height-baseRatio)<1e-3,'Tỉ lệ 2 chiều phải giữ nguyên khi phóng to');

 // Panning clamps strictly within [0, 960] x [0, 650]
 zoom.panBySvgDelta(5000,-5000);
 const vbClamped=zoom.viewBox;
 assert.ok(vbClamped.x>=0&&vbClamped.x+vbClamped.width<=BASE_VIEWBOX.width+1e-2);
 assert.ok(vbClamped.y>=0&&vbClamped.y+vbClamped.height<=BASE_VIEWBOX.height+1e-2);

 // Pinch gesture simulation
 const container=createMockEventTarget();
 zoom.attachGestures(container);
 zoom.reset();
 assert.equal(zoom.state.scale,1);
 container.dispatch('touchstart',{touches:[{clientX:0,clientY:0},{clientX:100,clientY:0}]});
 let prevented=false;
 container.dispatch('touchmove',{
  touches:[{clientX:0,clientY:0},{clientX:150,clientY:0}],
  preventDefault:()=>{prevented=true;}
 });
 container.dispatch('touchend',{touches:[]});
 assert.equal(prevented,true);
 assert.equal(zoom.state.scale,1.5);

 // H6-10 geometry inside zoomed SVG stays exact (AB = 300 SVG units, ruler ticks unchanged)
 const h610=createH610SegmentLesson({lengthCm:6});
 const [ax,ay]=h610.geometry.A;
 const [bx,by]=h610.geometry.B;
 const svgMarkup=renderGuidedScene(h610,{cursor:8,progress:1,movementProgress:1,strokeProgress:1,busy:true},{grid:'notebook',showAux:false,showTools:true});
 assert.ok(svgMarkup.includes(String(ax))&&svgMarkup.includes(String(bx)),`SVG phải giữ nguyên tọa độ A(${ax},${ay}) và B(${bx},${by}) khi phóng to`);
 assert.ok(!/\b(NaN|Infinity|undefined)\b/.test(svgMarkup));
 assert.equal(Math.hypot(bx-ax,by-ay),300);

 zoom.reset();
 assert.equal(attrs.get('viewBox'),'0 0 960 650');
 zoom.dispose();
});

test('Voice: Chuẩn hóa ký hiệu toán học và 13 bước H6-10 đều có lời thuyết minh tiếng Việt tự nhiên',()=>{
 assert.equal(formatMathForSpeech('Vẽ AB = 6 cm.'),'Vẽ đoạn A B dài 6 xăng-ti-mét.');
 assert.equal(formatMathForSpeech('Đo góc ∠xOy = 90° và lấy 1/2 đoạn AB.'),'Đo góc x O y bằng 90 độ và lấy một phần hai đoạn A B.');
 assert.match(formatMathForSpeech('Đặt vạch 0 tại A, kẻ CD ⊥ AB.'),/vạch không.*C D vuông góc với A B/);
 assert.match(formatMathForSpeech('M ∈ Ox và MN ∥ BC'),/M thuộc O x và M N song song với B C/);

 const H6_10=demos['H6-10'];
 assert.equal(H6_10.steps.length,13);
 for(let i=0;i<H6_10.steps.length;i++){
  const st=H6_10.steps[i];
  assert.equal(typeof st.speechText,'string',`Bước ${i+1} của H6-10 phải có speechText`);
  assert.ok(st.speechText.trim().length>=15,`Bước ${i+1} speechText quá ngắn`);
  assert.ok(!/\bcm\b/i.test(st.speechText),`Bước ${i+1} speechText phải đọc đầy đủ "xăng-ti-mét" thay vì "cm"`);
  assert.equal(resolveStepSpeech(st),st.speechText.trim());
 }
});

test('Voice: Lọc chặt giọng vi-VN, lắng nghe voiceschanged và tuyệt đối không đọc tiếng Việt bằng giọng tiếng Anh',()=>{
 assert.equal(isVietnameseVoice({lang:'vi-VN'}),true);
 assert.equal(isVietnameseVoice({lang:'vi'}),true);
 assert.equal(isVietnameseVoice({lang:'en-US'}),false);

 // Case 1: Only English voices -> refuse to speak & show clear Vietnamese notice
 const enSynth=createMockSynth([
  {name:'Google US English',lang:'en-US',voiceURI:'en-1',localService:false},
  {name:'Microsoft Zira',lang:'en-GB',voiceURI:'en-2',localService:true}
 ]);
 const vgNoVi=new VoiceGuide({synth:enSynth,UtteranceCtor:MockUtterance,storage:createMemoryStorage()});
 vgNoVi.setEnabled(true,{fromUserGesture:true});
 const resNoVi=vgNoVi.speak('Em chấm một điểm nhỏ trên giấy và gọi là A.');
 assert.equal(resNoVi.spoken,false);
 assert.equal(enSynth.spoken.length,0,'Không được gọi speechSynthesis.speak với giọng tiếng Anh');
 assert.equal(vgNoVi.state.status,'no-vietnamese-voice');
 assert.match(vgNoVi.state.missingVoiceMessage,/vi-VN/);

 // Case 2: voiceschanged loads Vietnamese voices later -> switches to idle and speaks with vi-VN
 enSynth.setVoices([
  {name:'Google US English',lang:'en-US',voiceURI:'en-1',localService:false},
  {name:'Microsoft An',lang:'vi-VN',voiceURI:'vi-an',localService:true},
  {name:'Google Tiếng Việt',lang:'vi-VN',voiceURI:'vi-google',localService:false}
 ]);
 assert.equal(vgNoVi.state.hasVietnameseVoice,true);
 assert.equal(vgNoVi.state.voices.length,2);
 assert.equal(vgNoVi.activeVoice.voiceURI,'vi-an','Ưu tiên giọng vi-VN localService');

 vgNoVi.setVoice('vi-google');
 vgNoVi.setRate(0.75);
 const resVi=vgNoVi.speak('Em chấm một điểm nhỏ trên giấy và gọi là A.');
 assert.equal(resVi.spoken,true);
 assert.equal(enSynth.spoken.length,1);
 assert.equal(enSynth.spoken[0].lang,'vi-VN');
 assert.equal(enSynth.spoken[0].voice.voiceURI,'vi-google');
 assert.equal(enSynth.spoken[0].rate,0.75);
 vgNoVi.dispose();

 // Case 3: Unsupported browser
 const vgUnsupported=new VoiceGuide({synth:null,UtteranceCtor:null,storage:null});
 assert.equal(vgUnsupported.state.supported,false);
 assert.equal(vgUnsupported.state.status,'unsupported');
 assert.match(vgUnsupported.state.missingVoiceMessage,/Web Speech API/);
});

test('Voice + Player Sync: Auto mode chờ CẢ hoạt ảnh VÀ giọng đọc xong mới sang bước tiếp; không chồng tiếng hay nhảy bước bởi onend cũ',()=>{
 const synth=createMockSynth([{name:'Microsoft An',lang:'vi-VN',voiceURI:'vi-an',localService:true}]);
 const voice=new VoiceGuide({synth,UtteranceCtor:MockUtterance,storage:createMemoryStorage()});
 voice.setEnabled(true,{fromUserGesture:true});

 const steps=[
  {duration:200,speechText:'Bước một đọc chậm hơn hoạt ảnh.'},
  {duration:200,speechText:'Bước hai bắt đầu sau khi bước một đọc xong.'},
  {duration:200,speechText:'Bước ba hoàn tất bài dựng.'}
 ];

 const {player,flushStep,flushTimers}=makeManualPlayer({
  isAudioBusy:()=>voice.enabled&&voice.isBusy,
  onStepStart:(idx,token)=>{
   if(voice.enabled){
    voice.speakStep(steps[idx],{onEnd:()=>player.notifyAudioDone(token)});
   }
  },
  onCancel:()=>voice.cancel(),
  onPause:()=>voice.pause(),
  onResume:token=>{
   if(voice.enabled)voice.resume({onEnd:()=>player.notifyAudioDone(token)});
  }
 });
 player.load(steps);

 // Start auto mode -> Step 1 animation & speech start together
 player.togglePlay();
 assert.equal(player.state.cursor,0);
 assert.equal(player.state.busy,true);
 assert.equal(synth.spoken.length,1);
 assert.equal(voice.state.status,'speaking');
 const firstUtt=synth.spoken[0];

 // Finish Step 1 animation while speech is STILL speaking
 flushStep();
 assert.equal(player.state.cursor,1);
 assert.equal(player.state.busy,false);
 assert.equal(player.state.waitingForAudio,true,'Phải chờ giọng đọc xong trước khi chuyển sang bước 2');
 assert.equal(synth.spoken.length,1,'Chưa được đọc bước 2 khi bước 1 chưa đọc xong');

 // Finish Step 1 speech -> schedules Step 2
 synth.finishActive();
 assert.equal(player.state.waitingForAudio,false);
 flushTimers();
 assert.equal(player.state.cursor,1);
 assert.equal(player.state.busy,true);
 assert.equal(synth.spoken.length,2);
 assert.equal(synth.spoken[1].text,steps[1].speechText);

 // Pause mid-Step 2 -> both player and speech pause
 player.togglePlay();
 assert.equal(player.state.paused,true);
 assert.equal(voice.state.status,'paused');
 assert.equal(synth.paused,true);

 // Resume -> both player and speech resume cleanly
 player.togglePlay();
 assert.equal(player.state.paused,false);
 assert.equal(voice.state.status,'speaking');
 assert.equal(synth.paused,false);

 // Stale onend from Step 1 utterance must NOT affect Step 2
 firstUtt.onend?.();
 assert.equal(player.state.cursor,1);
 assert.equal(player.state.busy,true);

 // Manual seek / reset cancels speech immediately
 const prevCancel=synth.cancelCount;
 player.reset();
 assert.ok(synth.cancelCount>prevCancel);
 assert.equal(voice.state.status,'idle');

 // Safe replay fallback on resume when browser drops paused speech cursor
 player.next(true);
 player.togglePlay(); // pause
 synth.paused=false; // simulate browser losing paused cursor
 player.togglePlay(); // resume -> replays current sentence cleanly
 assert.equal(voice.state.status,'speaking');
 assert.equal(synth.spoken.at(-1).text,steps[0].speechText);

 // Muted mode advances normally without waiting for audio
 voice.setEnabled(false,{fromUserGesture:true});
 player.reset();
 player.togglePlay();
 flushStep();
 assert.equal(player.state.waitingForAudio,false);
 flushTimers();
 assert.equal(player.state.cursor,1);
 assert.equal(player.state.busy,true);

 player.dispose();
 voice.dispose();
});

test('Giao diện & CSS: index.html và style.css có đủ điều khiển toàn màn hình, zoom SVG, giọng đọc và bố cục mobile',()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const css=fs.readFileSync(new URL('../src/guide/style.css',import.meta.url),'utf8');

 for(const id of ['fullscreenBtn','rotateHint','rotateHintClose','boardWrap','zoomIn','zoomOut','zoomReset','zoomLevel','guideCollapseBtn','voiceToggle','voiceNotice','teacherCard','speakingBadge','speakStep','voiceRate','voiceSelect','fontSizeSelect']){
  assert.ok(html.includes(`id="${id}"`),`Thiếu phần tử #${id} trong index.html`);
 }
 assert.ok(html.includes('viewport-fit=cover'),'Thiếu viewport-fit=cover cho tai thỏ điện thoại');

 for(const token of ['100dvh','env(safe-area-inset-','min-height:44px','.is-fullscreen','.is-landscape-phone','.teacher-card.is-speaking','overflow-x:hidden']){
  assert.ok(css.includes(token),`Thiếu quy tắc CSS ${token} trong style.css`);
 }
});

test('Tích hợp H6-10 UI: Bật giọng nói tiếng Việt, nghe lại, đổi tốc độ, phóng to SVG và toàn màn hình trên mock DOM',async()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 let raf=new Map(),timers=new Map(),seq=0,clock=1;
 const synth=createMockSynth([
  {name:'Google US English',lang:'en-US',voiceURI:'en-us',localService:false},
  {name:'Microsoft An',lang:'vi-VN',voiceURI:'vi-an',localService:true}
 ]);
 const storage=createMemoryStorage();

 class MockEl{
  constructor(tag='DIV'){
   this.tagName=tag.toUpperCase();
   this.dataset={};
   this.attrs={};
   this.handlers={};
   this.children=[];
   this.options=[];
   this.parentElement=null;
   this.hidden=false;
   this.disabled=false;
   this.checked=true;
   this.open=false;
   this.value='1';
   this.textContent='';
   this._html='';
   this.style={};
   this.classList=createMockClassList();
  }
  set innerHTML(v){this._html=String(v);}
  get innerHTML(){return this._html;}
  append(...nodes){
   for(const n of nodes){
    if(n&&typeof n==='object'){
     n.parentElement=this;
     this.children.push(n);
     if(this.tagName==='SELECT'&&n.tagName==='OPTION')this.options.push(n);
    }
   }
  }
  replaceChildren(...nodes){this.children=[];this.options=[];this.append(...nodes);}
  setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5)]=String(v);}
  getAttribute(k){return this.attrs[k]??null;}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
  removeEventListener(type,fn){if(this.handlers[type])this.handlers[type]=this.handlers[type].filter(x=>x!==fn);}
  closest(sel){
   if(sel==='[data-grade]'){
    let cur=this;
    while(cur){if('grade' in cur.dataset)return cur;cur=cur.parentElement;}
   }
   return null;
  }
  click(){
   if(this.disabled)return;
   const ev={target:this,preventDefault(){}};
   this.onclick?.(ev);
   (this.handlers.click||[]).forEach(fn=>fn(ev));
  }
  change(){
   const ev={target:this,preventDefault(){}};
   this.onchange?.(ev);
   (this.handlers.change||[]).forEach(fn=>fn(ev));
  }
 }

 const ids=new Map();
 for(const m of html.matchAll(/<(\w+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const [,tag,raw,id]=m;
  const el=new MockEl(tag);
  el.id=id;
  if(/\bhidden\b/.test(raw))el.hidden=true;
  if(id==='voiceRate')el.value='0.9';
  if(id==='fontSizeSelect')el.value='normal';
  ids.set(id,el);
 }
 const gradeBtns=[6,7,8,9].map(g=>{
  const b=new MockEl('BUTTON');
  b.dataset.grade=String(g);
  b.parentElement=ids.get('gradeTabs');
  return b;
 });

 const docEvents=createMockEventTarget();
 const winEvents=createMockEventTarget();
 const prev={
  document:globalThis.document,
  window:globalThis.window,
  history:globalThis.history,
  localStorage:globalThis.localStorage,
  requestAnimationFrame:globalThis.requestAnimationFrame,
  cancelAnimationFrame:globalThis.cancelAnimationFrame,
  setTimeout:globalThis.setTimeout,
  clearTimeout:globalThis.clearTimeout
 };

 globalThis.localStorage=storage;
 globalThis.document={
  hidden:false,
  fullscreenEnabled:false,
  fullscreenElement:null,
  getElementById:id=>ids.get(id)||null,
  querySelectorAll:sel=>sel==='[data-grade]'?gradeBtns:[],
  createElement:tag=>new MockEl(tag),
  addEventListener:(t,fn)=>docEvents.addEventListener(t,fn),
  removeEventListener:(t,fn)=>docEvents.removeEventListener(t,fn)
 };
 globalThis.window={
  innerWidth:1280,
  innerHeight:800,
  location:{hash:'#H6-10'},
  speechSynthesis:synth,
  SpeechSynthesisUtterance:MockUtterance,
  matchMedia:()=>({matches:false}),
  addEventListener:(t,fn)=>winEvents.addEventListener(t,fn),
  removeEventListener:(t,fn)=>winEvents.removeEventListener(t,fn)
 };
 globalThis.history={replaceState:(_,__,h)=>{globalThis.window.location.hash=h;}};
 globalThis.requestAnimationFrame=cb=>{const id=++seq;raf.set(id,cb);return id;};
 globalThis.cancelAnimationFrame=id=>raf.delete(id);
 globalThis.setTimeout=cb=>{const id=++seq;timers.set(id,cb);return id;};
 globalThis.clearTimeout=id=>timers.delete(id);

 try{
  await import(`../src/guide/app.js?fsVoiceTest=${Date.now()}`);
  assert.equal(ids.get('lessonCode').textContent,'H6-10');
  assert.equal(ids.get('stepCounter').textContent,'01/13');
  assert.equal(synth.spoken.length,0,'Không tự động đọc khi vừa tải trang');
  assert.match(ids.get('voiceToggle').textContent,/Bắt đầu học có giọng nói/);

  // 1. User clicks "Bắt đầu học có giọng nói" -> speaks Step 01 in vi-VN
  ids.get('voiceToggle').click();
  assert.equal(synth.spoken.length,1);
  assert.equal(synth.spoken[0].lang,'vi-VN');
  assert.equal(synth.spoken[0].text,demos['H6-10'].steps[0].speechText);
  assert.equal(ids.get('teacherCard').classList.contains('is-speaking'),true);
  synth.finishActive();
  assert.equal(ids.get('teacherCard').classList.contains('is-speaking'),false);

  // 2. Click "Nghe lại" multiple times -> replays Step 01 cleanly
  ids.get('speakStep').click();
  assert.equal(synth.spoken.length,2);
  synth.finishActive();

  // 3. Change voice rate -> next step uses new rate
  ids.get('voiceRate').value='0.75';
  ids.get('voiceRate').change();
  ids.get('next').click(); // start Step 01 animation & speech
  assert.equal(synth.spoken.at(-1).rate,0.75);

  // 4. Mid-step click Next -> cancels old speech, advances to Step 02 cleanly
  const prevCancel=synth.cancelCount;
  ids.get('next').click();
  assert.ok(synth.cancelCount>prevCancel);
  assert.equal(ids.get('stepCounter').textContent,'02/13');
  assert.equal(synth.spoken.at(-1).text,demos['H6-10'].steps[1].speechText);

  // 5. Independent SVG zoom controls
  ids.get('zoomIn').click();
  assert.equal(ids.get('zoomLevel').textContent,'125%');
  assert.notEqual(ids.get('drawing').getAttribute('viewBox'),'0 0 960 650');
  ids.get('zoomReset').click();
  assert.equal(ids.get('zoomLevel').textContent,'100%');
  assert.equal(ids.get('drawing').getAttribute('viewBox'),'0 0 960 650');

  // 6. Fullscreen toggle (falls back honestly to immersive when fullscreenEnabled=false)
  await ids.get('fullscreenBtn').click();
  assert.equal(ids.get('app').classList.contains('is-fullscreen'),true);
  assert.equal(ids.get('app').classList.contains('is-immersive-fallback'),true);

  // 7. Tab hidden cancels voice immediately
  globalThis.document.hidden=true;
  docEvents.dispatch('visibilitychange');
  assert.equal(ids.get('teacherCard').classList.contains('is-speaking'),false);
 }finally{
  Object.assign(globalThis,prev);
 }
});
