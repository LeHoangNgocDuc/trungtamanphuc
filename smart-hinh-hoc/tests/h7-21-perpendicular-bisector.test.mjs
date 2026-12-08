import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {demos} from '../src/data/demos.js';
import {createH721PerpendicularBisectorLesson} from '../src/data/grade7/H7-21.js';
import {ConstructionPlayer} from '../src/core/player.js';
import {
 renderGuidedScene,
 validateDemo,
 activeCompassState,
 activeRulerState,
 activeStrokeEndpoint
} from '../src/guide/engine.js';
import {
 dist,
 cross2,
 dot2,
 unitVector,
 polar,
 easeInOutCubic,
 easeOutQuad
} from '../src/core/geometry.js';
import {resolveStepSpeech} from '../src/guide/voice-guide.js';

const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,`Kỳ vọng ${a} ≈ ${b} (sai số ${Math.abs(a-b)})`);

test('H7-21: Cấu trúc đủ đúng 24 bước đơn thao tác, chuẩn phong cách V4 lớp 6 và đầy đủ lời đọc tiếng Việt',()=>{
 const lesson=demos['H7-21'];
 assert.ok(lesson,'H7-21 phải được đăng ký trong demos');
 assert.ok(validateDemo(lesson));
 assert.equal(lesson.id,'H7-21');
 assert.equal(lesson.grade,7);
 assert.equal(lesson.template,'v4');
 assert.equal(lesson.status,'approved');
 assert.equal(lesson.reviewStatus,'Đã nghiệm thu');
 assert.equal(lesson.steps.length,24);
 assert.match(lesson.source,/Bài 16/);
 assert.deepEqual(lesson.tools,['Thước thẳng','Compa','Bút chì']);

 const expectedTitles=[
  'Chấm điểm A',
  'Chấm điểm B',
  'Đặt thước',
  'Kẻ đoạn AB',
  'Nhấc thước',
  'Đặt compa tại A',
  'Mở compa',
  'Vẽ cung phía trên từ A',
  'Vẽ cung phía dưới từ A',
  'Nhấc compa',
  'Dời compa sang B',
  'Vẽ cung phía trên từ B',
  'Vẽ cung phía dưới từ B',
  'Cất compa',
  'Đánh dấu M',
  'Đánh dấu N',
  'Đặt thước qua M và N',
  'Kẻ đường thẳng MN',
  'Nhấc thước',
  'Đánh dấu H',
  'Đánh dấu góc vuông',
  'Đánh dấu hai đoạn bằng nhau',
  'Ẩn nét phụ',
  'Kiểm tra kết quả'
 ];
 assert.deepEqual(lesson.steps.map(s=>s.title),expectedTitles);

 for(let i=0;i<lesson.steps.length;i++){
  const st=lesson.steps[i];
  const sp=resolveStepSpeech(st);
  assert.ok(sp.length>=12,`Bước ${i+1} cần lời đọc tiếng Việt rõ ràng`);
  assert.equal(typeof st.speechText,'string',`Bước ${i+1} phải có speechText`);
 }
});

test('H7-21: Chứng minh hình học M, N, H chính xác, bất biến qua phép quay và chặn dữ kiện sai',()=>{
 const lesson=createH721PerpendicularBisectorLesson();
 const {A,B,M,N,H,compassRadius:r}=lesson.geometry;

 assert.deepEqual(A,[290,340]);
 assert.deepEqual(B,[650,340]);
 assert.equal(r,225);
 close(dist(A,B),360);
 assert.ok(r>dist(A,B)/2);

 // M phía trên AB (y nhỏ hơn trong SVG), N phía dưới AB
 close(M[0],470);close(M[1],205);
 close(N[0],470);close(N[1],475);
 close(H[0],470);close(H[1],340);

 // Kiểm tra bằng số: MA=MB=NA=NB=r, AH=HB=AB/2, MN ⊥ AB, H thuộc AB
 close(dist(M,A),r);close(dist(M,B),r);
 close(dist(N,A),r);close(dist(N,B),r);
 close(dist(A,H),dist(H,B));
 close(dist(A,H),180);
 close(dot2(unitVector(A,B),unitVector(M,N)),0,1e-12);
 assert.equal(lesson.proof.verified,true);

 // Kiểm tra tổng quát với đoạn AB nghiêng (không hardcode tọa độ ngang)
 const tilted=createH721PerpendicularBisectorLesson({
  A:[240,420],
  B:[580,250],
  compassRadius:240
 });
 assert.equal(tilted.proof.verified,true);
 close(dot2(unitVector(tilted.geometry.A,tilted.geometry.B),unitVector(tilted.geometry.M,tilted.geometry.N)),0,1e-10);
 close(dist(tilted.geometry.A,tilted.geometry.H),dist(tilted.geometry.H,tilted.geometry.B),1e-8);

 // Chặn dữ kiện không hợp lệ: A trùng B, bán kính quá nhỏ hoặc NaN
 assert.throws(()=>createH721PerpendicularBisectorLesson({A:[300,300],B:[300,300],compassRadius:150}),/phân biệt/);
 assert.throws(()=>createH721PerpendicularBisectorLesson({A:[290,340],B:[650,340],compassRadius:180}),/một nửa/);
 assert.throws(()=>createH721PerpendicularBisectorLesson({A:[290,340],B:[650,340],compassRadius:120}),/một nửa/);
 assert.throws(()=>createH721PerpendicularBisectorLesson({A:[290,340],B:[650,340],compassRadius:NaN}),/Bán kính/);
});

test('H7-21: Compa giữ nguyên bán kính r = 225 trong pha nhấc/dời A → B và bốn cung đi qua M, N',()=>{
 const lesson=demos['H7-21'];
 const {A,B,M,N,compassRadius:r}=lesson.geometry;

 // Bốn cung (Bước 08, 09, 12, 13) đều dùng cùng bán kính r = 225 và quét qua M hoặc N
 const arcIndices=[7,8,11,12];
 const arcTargets=[M,N,M,N];
 const arcCenters=[A,A,B,B];
 for(let k=0;k<arcIndices.length;k++){
  const act=lesson.steps[arcIndices[k]].action;
  assert.equal(act.type,'arc');
  assert.equal(act.aux,true);
  close(act.radius,r);
  assert.deepEqual(act.center,arcCenters[k]);
  // Kiểm tra điểm giao nằm đúng trên khoảng góc quét của cung
  const midAng=(act.start+act.end)/2;
  close(dist(polar(act.center,act.radius,midAng),arcTargets[k]),0,1e-6);

  // Đầu chì compa luôn trùng khít điểm cuối cung đang vẽ
  for(const raw of [0,.2,.5,.8,1]){
   const m=easeInOutCubic(raw),u=easeOutQuad(raw);
   const cs=activeCompassState(act,raw,m,u);
   const ep=activeStrokeEndpoint(act,u);
   close(dist(cs.pencil,ep),0,1e-6);
   close(dist(cs.needle,act.center),0,1e-6);
   close(cs.radius,r,1e-6);
  }
 }

 // Bước 10 (Nhấc compa) & Bước 11 (Dời compa sang B): khẩu độ luôn không đổi = r = 225
 for(const idx of [9,10]){
  const act=lesson.steps[idx].action;
  for(const raw of [0,.25,.5,.75,1]){
   const m=easeInOutCubic(raw),u=easeOutQuad(raw);
   const cs=activeCompassState(act,raw,m,u);
   assert.ok(cs,`Bước ${idx+1} phải có trạng thái compa`);
   close(cs.radius,r,1e-6);
  }
 }
 // Kết thúc Bước 11, mũi kim hạ đúng vào B
 const endTransfer=activeCompassState(lesson.steps[10].action,1,1,1);
 close(dist(endTransfer.needle,B),0,1e-6);
 close(endTransfer.lift,0,1e-6);
});

test('H7-21: Thước đặt đúng phương AB và MN; đầu bút trùng nét vẽ; ẩn/hiện nét phụ và kiểm tra kết quả hoạt động chuẩn',()=>{
 const lesson=demos['H7-21'];
 const {A,B,M,N}=lesson.geometry;

 // Kiểm tra mép thước đi qua đúng A, B ở Bước 03-04 và qua đúng M, N ở Bước 17-18
 const checkCollinear=(p,origin,end)=>{
  const u=unitVector(origin,end);
  const perpDist=Math.abs(cross2(u,[p[0]-origin[0],p[1]-origin[1]]));
  close(perpDist,0,1e-6);
 };
 const rAB=activeRulerState(lesson.steps[2].action,1,1);
 checkCollinear(A,rAB.origin,rAB.end);
 checkCollinear(B,rAB.origin,rAB.end);

 const rMN=activeRulerState(lesson.steps[16].action,1,1);
 checkCollinear(M,rMN.origin,rMN.end);
 checkCollinear(N,rMN.origin,rMN.end);

 // Mọi khung hình của cả 24 bước đều hữu hạn, không NaN/Infinity/undefined
 for(let i=0;i<lesson.steps.length;i++){
  for(const raw of [0,.35,.7,1]){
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

 // Bước 23 (Ẩn nét phụ): khi showAux=false thì cung nét đứt biến mất, khi showAux=true thì hiện lại
 const afterFadeNoAux=renderGuidedScene(lesson,{cursor:23,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
 const afterFadeWithAux=renderGuidedScene(lesson,{cursor:23,busy:false,progress:0},{grid:'notebook',showAux:true,showTools:false});
 assert.doesNotMatch(afterFadeNoAux,/stroke-dasharray="6 5"/,'Sau Bước 23 khi tắt nét phụ không còn cung nét đứt');
 assert.match(afterFadeWithAux,/stroke-dasharray="6 5"/,'Khi bật Hiện nét phụ các cung compa phải hiện lại');

 // Bước 24 (Hoàn thành): hiển thị kết luận & ký hiệu góc vuông & highlight
 const finalSvg=renderGuidedScene(lesson,{cursor:24,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:false});
 assert.match(finalSvg,/MN là đường trung trực của AB/);
 assert.match(finalSvg,/data-shape="right-angle"/);
 assert.match(finalSvg,/data-highlight="segment"/);
 assert.match(finalSvg,/data-highlight="right-angle"/);
});

test('H7-21: Tua bước, xem lại bước, tốc độ, Tự động vẽ, Tạm dừng và Dựng lại không tạo nét trùng',()=>{
 const lesson=demos['H7-21'];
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
 // Chạy tự động qua 5 bước đầu, tạm dừng giữa Bước 6 rồi tiếp tục
 player.togglePlay();
 for(let i=0;i<5;i++){finishStep();flushTimers();}
 assert.equal(player.state.cursor,5);
 assert.equal(player.state.busy,true);
 tick(40);tick(40);
 const pausedProgress=player.state.progress;
 player.togglePlay(); // pause
 assert.equal(player.state.paused,true);
 tick(40);tick(40);
 assert.equal(player.state.progress,pausedProgress);
 player.togglePlay(); // resume
 finishStep();
 assert.equal(player.state.cursor,6);

 // Tua đến sau Bước 18 (Kẻ đường thẳng MN), lưu SVG, rồi xem lại Bước 18 -> SVG y hệt, không trùng nét
 player.seek(18);
 const svgAfter18=renderGuidedScene(lesson,player.state,{showTools:true});
 player.seek(17);
 player.next(true);
 finishStep();
 assert.equal(player.state.cursor,18);
 assert.equal(renderGuidedScene(lesson,player.state,{showTools:true}),svgAfter18);

 // Dựng lại trả về 0/24
 player.reset();
 assert.equal(player.state.cursor,0);
 assert.equal(player.state.busy,false);
});

test('H7-21 UI: Mở Lớp 7 -> H7-21 với Voice tiếng Việt, Fullscreen, Zoom SVG và bảo toàn Lớp 6 cùng trạng thái bài lớp 7 chưa dựng',async()=>{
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
  innerWidth:390,innerHeight:844,location:{hash:'#H7-21'},
  speechSynthesis:synth,SpeechSynthesisUtterance:MockUtt,
  matchMedia:()=>({matches:false}),addEventListener(){},removeEventListener(){}
 };
 globalThis.history={replaceState:(_,__,h)=>{globalThis.window.location.hash=h;}};
 globalThis.requestAnimationFrame=cb=>{const id=++seq;raf.set(id,cb);return id;};
 globalThis.cancelAnimationFrame=id=>raf.delete(id);
 globalThis.setTimeout=cb=>{const id=++seq;timers.set(id,cb);return id;};
 globalThis.clearTimeout=id=>timers.delete(id);

 try{
  await import(`../src/guide/app.js?h721Test=${Date.now()}`);
  assert.equal(ids.get('lessonCode').textContent,'H7-21');
  assert.equal(ids.get('stepCounter').textContent,'01/24');
  assert.equal(ids.get('app').dataset.template,'v4');
  assert.equal(ids.get('app').classList.contains('is-portrait-phone'),true);

  // Voice + Fullscreen + SVG Zoom work identically on H7-21 (reused from Grade 6)
  ids.get('voiceToggle').click();
  assert.equal(spoken.length,1);
  assert.equal(spoken[0].lang,'vi-VN');
  assert.equal(spoken[0].text,demos['H7-21'].steps[0].speechText);
  synth.finish();

  ids.get('zoomIn').click();
  assert.equal(ids.get('zoomLevel').textContent,'125%');
  ids.get('zoomReset').click();
  assert.equal(ids.get('zoomLevel').textContent,'100%');

  await ids.get('fullscreenBtn').click();
  assert.equal(ids.get('app').classList.contains('is-fullscreen'),true);

  // Lớp 6 bảo toàn nguyên vẹn 33 bài; H7-21 giữ trạng thái đã nghiệm thu
  assert.equal(demos['H7-21'].reviewStatus,'Đã nghiệm thu');
  assert.equal(Object.values(demos).filter(x=>x.grade===6).length,33);
 }finally{
  Object.assign(globalThis,prev);
 }
});
