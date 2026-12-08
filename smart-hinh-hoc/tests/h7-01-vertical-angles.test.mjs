import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {demos} from '../src/data/demos.js';
import {createH701VerticalAnglesLesson} from '../src/data/grade7/H7-01.js';
import {ConstructionPlayer} from '../src/core/player.js';
import {
 renderGuidedScene,
 validateDemo,
 activeRulerState,
 activeStrokeEndpoint
} from '../src/guide/engine.js';
import {
 dist,
 cross2,
 dot2,
 unitVector,
 angleBetweenRaysDeg,
 easeInOutCubic,
 easeOutQuad
} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`Kỳ vọng ${a} ≈ ${b} (sai số ${Math.abs(a-b)})`);

test('H7-01: Cấu trúc đủ 19 bước đơn thao tác, chuẩn phong cách lớp 6 V4, nguồn SGK Bài 8 và đủ speechText tiếng Việt',()=>{
 const lesson=demos['H7-01'];
 assert.ok(lesson,'H7-01 phải được đăng ký trong demos');
 assert.ok(validateDemo(lesson));
 assert.equal(lesson.id,'H7-01');
 assert.equal(lesson.grade,7);
 assert.equal(lesson.template,'v4');
 assert.equal(lesson.status,'approved');
 assert.equal(lesson.reviewStatus,'Đã nghiệm thu');
 assert.equal(lesson.steps.length,19);
 assert.match(lesson.source,/Bài 8/);
 assert.deepEqual(lesson.tools,['Thước thẳng','Thước đo góc','Bút chì']);

 for(let i=0;i<lesson.steps.length;i++){
  const st=lesson.steps[i];
  assert.equal(typeof st.speechText,'string',`Bước ${i+1} phải có speechText`);
  assert.ok(resolveStepSpeech(st).length>=15,`Bước ${i+1} lời đọc quá ngắn`);
  assert.doesNotMatch(st.speechText,/[°=]/,`Bước ${i+1} speechText không để ký hiệu ° hoặc = chưa đọc thành lời`);
 }
});

test('H7-01: Chứng minh hình học hai cặp tia đối nhau, ∠xOy = ∠x\'Oy\' = 50°, góc kề bù 130° và kiểm tra dữ kiện tổng quát/lỗi',()=>{
 const lesson=createH701VerticalAnglesLesson();
 const {O,X,Xp,Y,Yp,markD,angleDeg}=lesson.geometry;

 assert.equal(angleDeg,50);
 // Ox và Ox' là hai tia đối nhau (dot = -1, O nằm trên X-Xp)
 close(dot2(unitVector(O,X),unitVector(O,Xp)),-1,1e-9);
 // Oy và Oy' là hai tia đối nhau (dot = -1, O nằm trên Y-Yp)
 close(dot2(unitVector(O,Y),unitVector(O,Yp)),-1,1e-9);
 // Điểm đánh dấu vạch 50° nằm đúng trên tia Oy và trên vành bán kính 215 của thước đo góc
 close(dist(O,markD),215,1e-6);
 close(angleBetweenRaysDeg(O,X,markD),50,1e-6);
 close(angleBetweenRaysDeg(O,X,Y),50,1e-6);
 close(angleBetweenRaysDeg(O,Xp,Yp),50,1e-6);
 // Hai góc kề bù bằng 130°
 close(angleBetweenRaysDeg(O,X,Yp),130,1e-6);
 close(angleBetweenRaysDeg(O,Xp,Y),130,1e-6);
 assert.equal(lesson.proof.verified,true);

 // Kiểm thử tổng quát với số đo góc khác (35°, 72°, 120°)
 for(const deg of [35,72,120]){
  const alt=createH701VerticalAnglesLesson({angleDeg:deg});
  assert.equal(alt.proof.verified,true);
  close(alt.proof.angleXOY,deg,1e-6);
  close(alt.proof.angleXpOYp,deg,1e-6);
  close(alt.proof.angleXOY+alt.proof.angleXOYp,180,1e-6);
 }

 // Chặn góc không hợp lệ (<= 0°, >= 180°, NaN) và tọa độ O sai
 assert.throws(()=>createH701VerticalAnglesLesson({angleDeg:0}),/0° < α < 180°/);
 assert.throws(()=>createH701VerticalAnglesLesson({angleDeg:180}),/0° < α < 180°/);
 assert.throws(()=>createH701VerticalAnglesLesson({angleDeg:-30}),/0° < α < 180°/);
 assert.throws(()=>createH701VerticalAnglesLesson({angleDeg:NaN}),/0° < α < 180°/);
 assert.throws(()=>createH701VerticalAnglesLesson({O:[NaN,300]}),/đỉnh chung O/);
});

test('H7-01: Thước thẳng đặt đúng phương xx\' và yy\'; thước đo góc xoay 180° kiểm tra ∠x\'Oy\'; đầu bút trùng nét vẽ và mọi khung hữu hạn',()=>{
 const lesson=demos['H7-01'];
 const {O,X,Xp,Y,Yp,markD}=lesson.geometry;

 const checkOnLine=(p,origin,end)=>{
  const u=unitVector(origin,end);
  close(Math.abs(cross2(u,[p[0]-origin[0],p[1]-origin[1]])),0,1e-6);
 };

 // Thước thẳng đi qua Xp, O, X ở Bước 02 và qua Yp, O, markD, Y ở Bước 10
 const rXX=activeRulerState(lesson.steps[1].action,1,1);
 checkOnLine(Xp,rXX.origin,rXX.end);
 checkOnLine(O,rXX.origin,rXX.end);
 checkOnLine(X,rXX.origin,rXX.end);

 const rYY=activeRulerState(lesson.steps[9].action,1,1);
 checkOnLine(Yp,rYY.origin,rYY.end);
 checkOnLine(O,rYY.origin,rYY.end);
 checkOnLine(markD,rYY.origin,rYY.end);
 checkOnLine(Y,rYY.origin,rYY.end);

 // Kiểm tra đầu bút chì luôn khớp điểm cuối tia đang kẻ ở Bước 03, 04, 11, 12
 for(const idx of [2,3,10,11]){
  const act=lesson.steps[idx].action;
  assert.equal(act.type,'line');
  close(dist(activeStrokeEndpoint(act,0),act.a),0,1e-9);
  close(dist(activeStrokeEndpoint(act,1),act.b),0,1e-9);
 }

 // Kiểm tra Bước 17 đo góc đối đỉnh ∠x'Oy' dùng thước đo góc đặt tại O xoay 180° đo đúng 50°
 const measureAct=lesson.steps[16].action;
 assert.equal(measureAct.type,'protractorMeasure');
 assert.deepEqual(measureAct.center,O);
 assert.equal(measureAct.rotation,180);
 assert.equal(measureAct.fromDeg,0);
 assert.equal(measureAct.toDeg,50);

 // Mọi khung trung gian của cả 19 bước đều hữu hạn, không NaN/Infinity/undefined và không có compa
 for(let i=0;i<lesson.steps.length;i++){
  for(const raw of [0,.35,.75,1]){
   const svg=renderGuidedScene(lesson,{
    cursor:i,busy:true,progress:raw,
    movementProgress:easeInOutCubic(raw),
    strokeProgress:easeOutQuad(raw)
   },{grid:'notebook',showAux:false,showTools:true});
   assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`Bước ${i+1} raw=${raw}`);
  }
  const idle=renderGuidedScene(lesson,{cursor:i+1,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:true});
  assert.doesNotMatch(idle,/\b(?:NaN|undefined|Infinity)\b/,`Idle sau bước ${i+1}`);
 }

 // Trạng thái hoàn thành có kết luận hai góc đối đỉnh và hai ký hiệu góc bằng nhau
 const finalSvg=renderGuidedScene(lesson,{cursor:19,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
 assert.match(finalSvg,/hai góc đối đỉnh/);
 assert.equal((finalSvg.match(/data-shape="angle-mark"/g)||[]).length,2,'Phải có đúng 2 cung ký hiệu cho cặp góc đối đỉnh');
});

test('H7-01: Tua bước, xem lại bước, Tự động vẽ, Tạm dừng và Dựng lại không tạo nét trùng',()=>{
 const lesson=demos['H7-01'];
 let frames=new Map(),timers=new Map(),seq=0,now=0;
 const player=new ConstructionPlayer({
  requestFrame:cb=>{const id=++seq;frames.set(id,cb);return id;},
  cancelFrame:id=>frames.delete(id),
  delay:cb=>{const id=++seq;timers.set(id,cb);return id;},
  cancelDelay:id=>timers.delete(id)
 });
 const tick=(dt=50)=>{now+=dt;const fns=[...frames.values()];frames.clear();fns.forEach(fn=>fn(now));};
 const finishStep=()=>{let guard=0;while(player.busy&&!player.paused){tick(50);assert.ok(guard++<150);}};
 const flushTimers=()=>{const fns=[...timers.values()];timers.clear();fns.forEach(fn=>fn());};

 player.load(lesson.steps);
 player.togglePlay();
 for(let i=0;i<6;i++){finishStep();flushTimers();}
 assert.equal(player.state.cursor,6);
 tick(40);tick(40);
 const pMid=player.state.progress;
 player.togglePlay(); // pause
 assert.equal(player.state.paused,true);
 tick(40);tick(40);
 assert.equal(player.state.progress,pMid);
 player.togglePlay(); // resume
 finishStep();
 assert.equal(player.state.cursor,7);

 // Xem lại Bước 12 (Kẻ tia đối Oy'): SVG trùng khớp 100%, không tạo nét trùng
 player.seek(12);
 const svgAfter12=renderGuidedScene(lesson,player.state,{showTools:true});
 player.seek(11);
 player.next(true);
 finishStep();
 assert.equal(player.state.cursor,12);
 assert.equal(renderGuidedScene(lesson,player.state,{showTools:true}),svgAfter12);

 player.reset();
 assert.equal(player.state.cursor,0);
});

test('H7-01 UI: Tích hợp H7-01 với Voice tiếng Việt, Fullscreen, Zoom SVG; bảo toàn H7-21 (đã nghiệm thu), Lớp 6 và không dựng thêm bài lớp 7 khác',async()=>{
 const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 let raf=new Map(),timers=new Map(),seq=0;
 const spoken=[];
 const synth={
  speaking:false,paused:false,cancelCount:0,active:null,
  getVoices:()=>[{name:'Microsoft An',lang:'vi-VN',voiceURI:'vi-an',localService:true}],
  speak(utt){this.speaking=true;this.paused=false;this.active=utt;spoken.push(utt);utt.onstart?.();},
  cancel(){this.cancelCount++;this.speaking=false;this.paused=false;this.active=null;},
  pause(){if(this.speaking)this.paused=true;},
  resume(){if(this.paused)this.paused=false;},
  finish(){const u=this.active;this.speaking=false;this.paused=false;this.active=null;u?.onend?.();},
  addEventListener(){},removeEventListener(){}
 };
 class MockUtt{constructor(t){this.text=t;this.lang='';this.voice=null;this.rate=1;this.pitch=1;}}
 class MockEl{
  constructor(tag='DIV'){
   this.tagName=tag.toUpperCase();this.dataset={};this.attrs={};this.handlers={};
   this.children=[];this.options=[];this.parentElement=null;
   this.hidden=false;this.disabled=false;this.checked=true;this.open=false;
   this.value='1';this.textContent='';this._html='';this.style={};
   const set=new Set();
   this.classList={
    add:(...xs)=>xs.forEach(x=>set.add(x)),
    remove:(...xs)=>xs.forEach(x=>set.delete(x)),
    toggle:(x,f)=>{const on=f===undefined?!set.has(x):Boolean(f);on?set.add(x):set.delete(x);return on;},
    contains:x=>set.has(x)
   };
  }
  set innerHTML(v){this._html=String(v);}
  get innerHTML(){return this._html;}
  append(...ns){for(const n of ns)if(n&&typeof n==='object'){n.parentElement=this;this.children.push(n);if(this.tagName==='SELECT'&&n.tagName==='OPTION')this.options.push(n);}}
  replaceChildren(...ns){this.children=[];this.options=[];this.append(...ns);}
  setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5)]=String(v);}
  getAttribute(k){return this.attrs[k]??null;}
  addEventListener(t,fn){(this.handlers[t]??=[]).push(fn);}
  removeEventListener(t,fn){if(this.handlers[t])this.handlers[t]=this.handlers[t].filter(x=>x!==fn);}
  closest(sel){if(sel==='[data-grade]'){let c=this;while(c){if('grade' in c.dataset)return c;c=c.parentElement;}}return null;}
  click(){if(this.disabled)return;const ev={target:this,preventDefault(){}};this.onclick?.(ev);(this.handlers.click||[]).forEach(fn=>fn(ev));}
  change(){const ev={target:this,preventDefault(){}};this.onchange?.(ev);(this.handlers.change||[]).forEach(fn=>fn(ev));}
 }

 const ids=new Map();
 for(const m of html.matchAll(/<(\w+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const [,tag,raw,id]=m;const el=new MockEl(tag);el.id=id;
  if(/\bhidden\b/.test(raw))el.hidden=true;
  if(id==='voiceRate')el.value='0.9';
  if(id==='fontSizeSelect')el.value='normal';
  ids.set(id,el);
 }
 const gradeBtns=[6,7,8,9].map(g=>{const b=new MockEl('BUTTON');b.dataset.grade=String(g);b.parentElement=ids.get('gradeTabs');return b;});
 const storageMap=new Map();

 const prev={
  document:globalThis.document,window:globalThis.window,history:globalThis.history,
  localStorage:globalThis.localStorage,requestAnimationFrame:globalThis.requestAnimationFrame,
  cancelAnimationFrame:globalThis.cancelAnimationFrame,setTimeout:globalThis.setTimeout,clearTimeout:globalThis.clearTimeout
 };
 globalThis.localStorage={getItem:k=>storageMap.get(k)??null,setItem:(k,v)=>storageMap.set(k,String(v))};
 globalThis.document={
  hidden:false,fullscreenEnabled:false,fullscreenElement:null,
  getElementById:id=>ids.get(id)||null,
  querySelectorAll:sel=>sel==='[data-grade]'?gradeBtns:[],
  createElement:tag=>new MockEl(tag),
  addEventListener(){},removeEventListener(){}
 };
 globalThis.window={
  innerWidth:1440,innerHeight:900,location:{hash:'#H7-01'},
  speechSynthesis:synth,SpeechSynthesisUtterance:MockUtt,
  matchMedia:()=>({matches:false}),addEventListener(){},removeEventListener(){}
 };
 globalThis.history={replaceState:(_,__,h)=>{globalThis.window.location.hash=h;}};
 globalThis.requestAnimationFrame=cb=>{const id=++seq;raf.set(id,cb);return id;};
 globalThis.cancelAnimationFrame=id=>raf.delete(id);
 globalThis.setTimeout=cb=>{const id=++seq;timers.set(id,cb);return id;};
 globalThis.clearTimeout=id=>timers.delete(id);

 try{
  await import(`../src/guide/app.js?h701Test=${Date.now()}`);
  assert.equal(ids.get('lessonCode').textContent,'H7-01');
  assert.equal(ids.get('stepCounter').textContent,'01/19');
  assert.equal(ids.get('app').dataset.template,'v4');

  // Voice tiếng Việt + Zoom SVG + Fullscreen
  ids.get('voiceToggle').click();
  assert.equal(spoken.length,1);
  assert.equal(spoken[0].lang,'vi-VN');
  assert.equal(spoken[0].text,demos['H7-01'].steps[0].speechText);
  synth.finish();

  ids.get('zoomIn').click();
  assert.equal(ids.get('zoomLevel').textContent,'125%');
  ids.get('zoomReset').click();
  assert.equal(ids.get('zoomLevel').textContent,'100%');

  await ids.get('fullscreenBtn').click();
  assert.equal(ids.get('app').classList.contains('is-fullscreen'),true);

  // Bảo toàn H7-21 (đã nghiệm thu) và Lớp 6 (33 bài)
  assert.equal(demos['H7-21'].reviewStatus,'Đã nghiệm thu');
  assert.equal(Object.values(demos).filter(x=>x.grade===6).length,33);
 }finally{
  Object.assign(globalThis,prev);
 }
});
