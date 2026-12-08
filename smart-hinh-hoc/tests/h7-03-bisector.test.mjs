import test from 'node:test';
import assert from 'node:assert/strict';
import {
 dist,
 polar,
 circleIntersections,
 easeInOutCubic,
 easeOutQuad,
 angleBetweenRaysDeg,
 isStrictlyInsideConvexAngle,
 selectBisectorIntersection,
 verifyAngleBisector
} from '../src/core/geometry.js';
import {ConstructionPlayer} from '../src/core/player.js';
import {demos} from '../src/data/demos.js';
import {createH703BisectorLesson} from '../src/data/lessons/H7-03.js';
import {
 renderGuidedScene,
 validateDemo,
 activeStrokeEndpoint,
 activeCompassState
} from '../src/guide/engine.js';

const close=(a,b,eps=1e-7)=>assert.ok(Math.abs(a-b)<eps,`Expected ${a} ~= ${b} (diff=${Math.abs(a-b)})`);
const samePoint=(p,q,eps=1e-6)=>{close(p[0],q[0],eps);close(p[1],q[1],eps);};

test('H7-03: Cấu trúc đủ đúng 31 bước đơn thao tác, nguồn kiến thức và lời hướng dẫn chuẩn',()=>{
 const lesson=demos['H7-03'];
 assert.ok(validateDemo(lesson));
 assert.equal(lesson.id,'H7-03');
 assert.equal(lesson.grade,7);
 assert.equal(lesson.steps.length,31);
 assert.match(lesson.source,/Bài 8.*Tia phân giác của một góc/);
 assert.match(lesson.sourceNote,/bổ trợ.*không phải.*nguyên văn SGK/i);
 assert.equal(lesson.problem,'Cho góc xOy có số đo 60°. Dùng thước thẳng và compa dựng tia phân giác OP.');

 const expectedTitles=[
  'Chấm điểm O','Đặt thước qua O','Kẻ tia Ox','Đánh dấu X','Xoay thước',
  'Kẻ tia Oy','Đánh dấu Y','Nhấc thước ra','Đặt compa tại O','Mở compa',
  'Quay cung tâm O','Đánh dấu M','Đánh dấu N','Nhấc compa khỏi O','Đặt compa tại M',
  'Chỉnh độ mở mới','Vẽ cung tâm M','Nhấc compa khỏi M','Dời compa sang N','Vẽ cung tâm N',
  'Đánh dấu P','Cất compa','Đặt thước qua O và P','Kẻ tia OP','Đánh dấu góc xOP',
  'Đánh dấu góc POy','Đặt thước đo góc tại O','Căn vạch 0°','Kiểm tra góc xOP','Kiểm tra góc POy',
  'Hoàn thành bài dựng'
 ];
 assert.deepEqual(lesson.steps.map(s=>s.title),expectedTitles);

 // Nguyên tắc: không gộp đặt dụng cụ, chỉnh dụng cụ và kẻ nét vào cùng một bước
 const actionTypes=lesson.steps.map(s=>s.action.type);
 for(let i=0;i<actionTypes.length;i++){
  if(actionTypes[i]==='line'){
   assert.ok(['rulerPlace','rulerRotate'].includes(actionTypes[i-1]),`Bước kẻ thẳng ${i+1} phải sau bước đặt/xoay thước`);
  }
 }
 assert.equal(actionTypes[30],'finishSummary','Bước 31 chỉ dùng để kết luận và kiểm tra');
});

test('H7-03: Chứng minh hình học OM = ON, MP = NP, s > MN/2, P trong góc xOy và hai góc 30°',()=>{
 const lesson=createH703BisectorLesson();
 const {O,X,Y,M,N,P,r,s}=lesson.geometry;

 assert.deepEqual(O,[310,405]);
 assert.equal(r,160);
 assert.equal(s,157);

 // 1. OM = ON = 160
 close(dist(O,M),160);
 close(dist(O,N),160);
 close(dist(O,M),dist(O,N));

 // 2. Điều kiện cắt nhau s > MN/2 và MP = NP = 157
 const mn=dist(M,N);
 assert.ok(s>mn/2,`s=${s} phải lớn hơn MN/2=${mn/2}`);
 close(dist(M,P),157);
 close(dist(N,P),157);
 close(dist(M,P),dist(N,P));

 // 3. Điểm P nằm hoàn toàn trong góc xOy và không trùng O
 assert.ok(dist(O,P)>10,'P không được trùng O');
 assert.equal(isStrictlyInsideConvexAngle(P,O,X,Y),true,'P phải nằm trong góc xOy');

 // 4. Hai góc bằng nhau = 30° và tổng bằng 60°
 close(angleBetweenRaysDeg(O,X,Y),60,1e-7);
 close(angleBetweenRaysDeg(O,X,P),30,1e-7);
 close(angleBetweenRaysDeg(O,P,Y),30,1e-7);
 close(angleBetweenRaysDeg(O,X,P),angleBetweenRaysDeg(O,P,Y),1e-8);
 assert.equal(lesson.proof.verified,true);
});

test('H7-03: Chọn giao điểm P độc lập với hướng tọa độ màn hình (bất biến qua phép quay)',()=>{
 // Xoay toàn bộ bài toán quanh gốc bất kỳ qua nhiều góc khác nhau trên mặt phẳng
 for(let deg=0;deg<360;deg+=29){
  const base=(deg*Math.PI)/180;
  const O=[150+deg,500-deg*.5];
  const r=160,s=157;
  const X=polar(O,320,base);
  const Y=polar(O,320,base-Math.PI/3);
  const M=polar(O,r,base);
  const N=polar(O,r,base-Math.PI/3);
  const cuts=circleIntersections(M,s,N,s);
  assert.equal(cuts.length,2);
  const P=selectBisectorIntersection(cuts,O,X,Y);
  assert.ok(P,`Phải chọn được P ở góc quay ${deg}°`);
  const proof=verifyAngleBisector({O,X,Y,M,N,P,r,s});
  assert.equal(proof.verified,true,`Sai lệch ở góc quay ${deg}°`);
  close(proof.angleXOP,30,1e-6);
  close(proof.anglePOY,30,1e-6);
 }
});

test('H7-03: Mọi khung hình của cả 31 bước hữu hạn, không có NaN, undefined hoặc Infinity',()=>{
 const lesson=demos['H7-03'];
 const samples=[0,.05,.18,.35,.5,.68,.85,.99,1];
 for(let i=0;i<lesson.steps.length;i++){
  for(const p of samples){
   for(const showAux of [false,true]){
    for(const showTools of [true,false]){
     const state={
      cursor:i,
      busy:true,
      progress:p,
      movementProgress:easeInOutCubic(p),
      strokeProgress:easeOutQuad(p)
     };
     const svg=renderGuidedScene(lesson,state,{grid:'notebook',showAux,showTools});
     assert.doesNotMatch(svg,/\b(?:NaN|undefined|Infinity)\b/,`Bước ${i+1} progress=${p}`);
    }
   }
  }
  const idleSvg=renderGuidedScene(lesson,{cursor:i+1,busy:false,progress:0},{grid:'notebook',showAux:false,showTools:true});
  assert.doesNotMatch(idleSvg,/\b(?:NaN|undefined|Infinity)\b/,`Idle sau bước ${i+1}`);
 }
 const finalClean=renderGuidedScene(lesson,{cursor:31,busy:false,progress:0},{grid:'white',showAux:false,showTools:false});
 assert.match(finalClean,/Đã hoàn thành bài dựng/);
 assert.match(finalClean,/∠xOP = 30°/);
 assert.match(finalClean,/∠POy = 30°/);
 assert.match(finalClean,/∠xOy = 60°/);
 assert.match(finalClean,/OP là tia phân giác của góc xOy/);
 // Khi tắt nét phụ ở cuối bài, nét đứt phụ đã được ẩn; khi bật Nét phụ thì hiện lại rõ ràng
 assert.doesNotMatch(finalClean,/stroke-dasharray="6 5"/);
 const finalWithAux=renderGuidedScene(lesson,{cursor:31,busy:false,progress:0},{grid:'white',showAux:true,showTools:false});
 assert.match(finalWithAux,/stroke-dasharray="6 5"/);
});

test('H7-03: Compa giữ nguyên bán kính s = 157 trong suốt pha nhấc khỏi M và dời M → N',()=>{
 const lesson=demos['H7-03'];
 const liftStep=lesson.steps[17]; // Bước 18 – Nhấc compa khỏi M
 const transferStep=lesson.steps[18]; // Bước 19 – Dời compa sang N
 assert.equal(liftStep.title,'Nhấc compa khỏi M');
 assert.equal(transferStep.title,'Dời compa sang N');

 for(let k=0;k<=20;k++){
  const raw=k/20,m=easeInOutCubic(raw),u=easeOutQuad(raw);
  const liftState=activeCompassState(liftStep.action,raw,m,u);
  close(liftState.radius,157,1e-9);

  const moveState=activeCompassState(transferStep.action,raw,m,u);
  close(moveState.radius,157,1e-9);
  if(k===0)samePoint(moveState.groundNeedle,lesson.geometry.M);
  if(k===20){
   samePoint(moveState.groundNeedle,lesson.geometry.N);
   close(moveState.lift,0,1e-9);
  }
 }
});

test('H7-03: Vị trí đầu chì luôn trùng khít điểm cuối nét đang vẽ ở mọi bước kẻ tia và quay cung',()=>{
 const lesson=demos['H7-03'];
 const strokeStepIndices=[2,5,10,16,19,23,24,25]; // Bước 3, 6, 11, 17, 20, 24, 25, 26
 for(const idx of strokeStepIndices){
  const st=lesson.steps[idx];
  for(const raw of [0,.15,.37,.62,.88,1]){
   const u=easeOutQuad(raw),m=easeInOutCubic(raw);
   const endPt=activeStrokeEndpoint(st.action,u);
   assert.ok(endPt,`Phải xác định được điểm cuối nét ở bước ${idx+1}`);
   const svg=renderGuidedScene(lesson,{cursor:idx,busy:true,progress:raw,movementProgress:m,strokeProgress:u},{showTools:true});

   if(st.action.type==='arc'){
    const comp=activeCompassState(st.action,raw,m,u);
    samePoint(comp.pencil,endPt,1e-8);
    close(comp.radius,st.action.radius,1e-8);
   }else{
    // Đầu bút chì được đặt bằng translate(x,y) đúng tại endPt
    const expected=`translate(${Number(endPt[0].toFixed(3))},${Number(endPt[1].toFixed(3))})`;
    assert.ok(svg.includes(expected),`Bước ${idx+1} (raw=${raw}): đầu bút phải ở ${expected}`);
   }
  }
 }
});

test('H7-03: Phát tự động, tạm dừng giữa bước, xem lại bước, tua bước và dựng lại không tạo nét trùng',()=>{
 const lesson=demos['H7-03'];
 let frames=new Map(),timers=new Map(),seq=0,now=0;
 const player=new ConstructionPlayer({
  requestFrame:cb=>{const id=++seq;frames.set(id,cb);return id;},
  cancelFrame:id=>frames.delete(id),
  delay:cb=>{const id=++seq;timers.set(id,cb);return id;},
  cancelDelay:id=>timers.delete(id)
 });
 const tick=(dt=50)=>{now+=dt;const fns=[...frames.values()];frames.clear();fns.forEach(fn=>fn(now));};
 const finishStep=()=>{let guard=0;while(player.busy&&!player.paused){tick(60);assert.ok(guard++<100);}};

 player.load(lesson.steps);
 assert.equal(player.state.total,31);

 // Chạy qua Bước 01..03 (Chấm O, Đặt thước, Kẻ Ox)
 for(let i=0;i<3;i++){player.next();finishStep();}
 assert.equal(player.state.cursor,3);
 const svgAfterStep3=renderGuidedScene(lesson,player.state,{showTools:true});

 // Bắt đầu Bước 04, tạm dừng giữa chừng: các nét đã vẽ từ Bước 01..03 không bị mất/biến đổi
 player.next();
 tick(45);
 tick(45);
 player.togglePlay(); // tạm dừng
 assert.equal(player.state.paused,true);
 const pausedProgress=player.state.progress;
 const pausedSvg=renderGuidedScene(lesson,player.state,{showTools:true});
 tick(60);
 assert.equal(player.state.progress,pausedProgress,'Tạm dừng phải giữ nguyên tiến độ');
 assert.equal(renderGuidedScene(lesson,player.state,{showTools:true}),pausedSvg,'Tạm dừng không làm đổi hình');

 // Xem lại Bước 03 (Kẻ tia Ox): quay về đầu Bước 03, không nhân đôi nét Ox sau khi chạy lại
 player.seek(2);
 const startStep3Svg=renderGuidedScene(lesson,{...player.state,busy:true,progress:0,movementProgress:0,strokeProgress:0},{showTools:true});
 assert.ok(startStep3Svg.includes('translate(310,405)'),'Đầu bước 03 bút chì phải quay về đúng điểm O');
 player.next();
 finishStep();
 assert.equal(player.state.cursor,3);
 const svgAfterReplayStep3=renderGuidedScene(lesson,player.state,{showTools:true});
 assert.equal(svgAfterReplayStep3,svgAfterStep3,'Xem lại bước kẻ nét không được tạo thêm nét trùng hoặc điểm trùng');

 // Tua bước tới Bước 24 (Kẻ tia OP), chạy xong rồi Dựng lại từ đầu
 player.seek(23);
 player.next();
 finishStep();
 assert.equal(player.state.cursor,24);
 player.reset();
 assert.equal(player.state.cursor,0);
 assert.equal(player.state.busy,false);
});

test('H7-03 UI: Chọn Lớp 7 -> H7-03, hiển thị 01/31..31/31 và hoạt động đầy đủ mọi nút điều khiển',async()=>{
 const {readFile}=await import('node:fs/promises');
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 let raf=new Map(),timers=new Map(),seq=0,clock=1;

 class MockElement{
  constructor(tag='DIV'){
   this.tagName=tag.toUpperCase();
   this.dataset={};
   this.attrs={};
   this.handlers={};
   this.children=[];
   this.parentElement=null;
   this.hidden=false;
   this.disabled=false;
   this.checked=true;
   this.open=false;
   this.value='1';
   this.textContent='';
   this._html='';
   this.className='';
   this.style={};
   const classes=new Set();
   this.classList={
    add:(...xs)=>xs.forEach(x=>classes.add(x)),
    remove:(...xs)=>xs.forEach(x=>classes.delete(x)),
    toggle:(x,force)=>{const on=force===undefined?!classes.has(x):Boolean(force);on?classes.add(x):classes.delete(x);return on;},
    contains:x=>classes.has(x)
   };
  }
  set innerHTML(v){this._html=String(v);}
  get innerHTML(){return this._html;}
  append(...nodes){for(const n of nodes)if(n&&typeof n==='object'){n.parentElement=this;this.children.push(n);}}
  replaceChildren(...nodes){this.children=[];this.append(...nodes);}
  setAttribute(k,v){this.attrs[k]=String(v);if(k.startsWith('data-'))this.dataset[k.slice(5)]=String(v);}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);}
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
   let p=this.parentElement;
   while(p){(p.handlers.click||[]).forEach(fn=>fn(ev));p=p.parentElement;}
  }
  change(){
   const ev={target:this,preventDefault(){}};
   this.onchange?.(ev);
   (this.handlers.change||[]).forEach(fn=>fn(ev));
  }
 }

 const parseAttrs=(raw,el)=>{
  for(const m of raw.matchAll(/([\w-]+)(?:="([^"]*)")?/g)){
   const [,k,v='']=m;
   if(k.startsWith('data-'))el.dataset[k.slice(5)]=v;
   else if(k==='hidden')el.hidden=true;
   else if(k==='disabled')el.disabled=true;
   else if(k==='checked')el.checked=true;
   else if(k==='value')el.value=v;
  }
  if(!raw.includes('checked')&&raw.includes('type="checkbox"'))el.checked=false;
 };

 const ids=new Map();
 for(const m of html.matchAll(/<(\w+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const el=new MockElement(m[1]);
  parseAttrs(m[2],el);
  ids.set(m[3],el);
 }
 const gradeButtons=[...html.matchAll(/<button\b([^>]*data-grade="[^"]+"[^>]*)>/g)].map(m=>{
  const b=new MockElement('BUTTON');
  parseAttrs(m[1],b);
  ids.get('gradeTabs').append(b);
  return b;
 });

 const prevDoc=globalThis.document,prevWin=globalThis.window,prevHist=globalThis.history;
 const prevRaf=globalThis.requestAnimationFrame,prevCaf=globalThis.cancelAnimationFrame;
 const prevSet=globalThis.setTimeout,prevClear=globalThis.clearTimeout;

 globalThis.document={
  hidden:false,
  getElementById:id=>ids.get(id)||null,
  querySelectorAll:sel=>sel==='[data-grade]'?gradeButtons:[],
  createElement:tag=>new MockElement(tag),
  addEventListener(){}
 };
 globalThis.window={matchMedia:()=>({matches:false}),location:{hash:''}};
 globalThis.history={replaceState(){}};
 globalThis.requestAnimationFrame=fn=>{const id=++seq;raf.set(id,fn);return id;};
 globalThis.cancelAnimationFrame=id=>raf.delete(id);
 globalThis.setTimeout=fn=>{const id=++seq;timers.set(id,fn);return id;};
 globalThis.clearTimeout=id=>timers.delete(id);

 const runStepToEnd=()=>{
  let guard=0;
  while(raf.size&&guard++<120){
   clock+=60;
   const batch=[...raf.values()];
   raf.clear();
   batch.forEach(fn=>fn(clock));
  }
 };

 try{
  await import(`../src/guide/app.js?test=${Date.now()}`);
  assert.equal(ids.get('lessonCode').textContent,'H6-13');

  // Bấm chọn Lớp 7 -> tự động vào bài H7-03
  gradeButtons.find(b=>b.dataset.grade==='7').click();
  assert.equal(ids.get('lessonCode').textContent,'H7-03');
  assert.equal(ids.get('stepCounter').textContent,'01/31');
  assert.equal(ids.get('problemBanner').hidden,false);
  assert.equal(ids.get('problemText').textContent,'Cho góc xOy có số đo 60°. Dùng thước thẳng và compa dựng tia phân giác OP.');
  assert.equal(ids.get('stepJump').children.length,31);

  // Bấm qua toàn bộ 31 bước và xác nhận hiển thị đúng định dạng 01/31 .. 31/31
  for(let stepNo=1;stepNo<=31;stepNo++){
   ids.get('next').click();
   const expected=`${String(stepNo).padStart(2,'0')}/31`;
   assert.equal(ids.get('stepCounter').textContent,expected);
   runStepToEnd();
   assert.equal(ids.get('stepCounter').textContent,expected);
  }
  assert.equal(ids.get('finishCard').hidden,false);
  assert.equal(ids.get('checkList').children.length,4);

  // Kiểm tra bật/tắt Nét phụ ở cuối bài
  assert.doesNotMatch(ids.get('drawing').innerHTML,/stroke-dasharray="6 5"/);
  ids.get('auxToggle').checked=true;
  ids.get('auxToggle').change();
  assert.match(ids.get('drawing').innerHTML,/stroke-dasharray="6 5"/);
  ids.get('auxToggle').checked=false;
  ids.get('auxToggle').change();

  // Kiểm tra Bước trước, Xem lại bước này, Tự động vẽ, Tạm dừng, Tốc độ và Dựng lại từ đầu
  ids.get('prev').click();
  assert.equal(ids.get('stepCounter').textContent,'30/31');
  ids.get('toolToggle').checked=false;
  ids.get('toolToggle').change();
  assert.doesNotMatch(ids.get('drawing').innerHTML,/data-tool="protractor"/);
  ids.get('toolToggle').checked=true;
  ids.get('toolToggle').change();
  assert.match(ids.get('drawing').innerHTML,/data-tool="protractor"/);

  ids.get('replay').click();
  runStepToEnd();
  assert.equal(ids.get('stepCounter').textContent,'30/31');

  ids.get('reset').click();
  assert.equal(ids.get('stepCounter').textContent,'01/31');

  ids.get('speed').value='1.8';
  ids.get('speed').change();
  ids.get('play').click();
  clock+=40;
  const fns=[...raf.values()];raf.clear();fns.forEach(fn=>fn(clock));
  assert.equal(ids.get('pause').disabled,false);
  ids.get('pause').click();
  assert.equal(ids.get('pause').disabled,true);
 }finally{
  globalThis.document=prevDoc;
  globalThis.window=prevWin;
  globalThis.history=prevHist;
  globalThis.requestAnimationFrame=prevRaf;
  globalThis.cancelAnimationFrame=prevCaf;
  globalThis.setTimeout=prevSet;
  globalThis.clearTimeout=prevClear;
 }
});
